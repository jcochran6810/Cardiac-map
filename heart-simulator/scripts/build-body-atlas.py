#!/usr/bin/env python3
"""Build the layered full-body atlas (public/models/body/*.glb) from two open datasets.

1. BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0
   (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html). One adult male. Download and unpack from
   https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/ :
     isa_BP3D_4.0_obj_99.zip  -> <bp3d>/isa/      partof_BP3D_4.0_obj_99.zip -> <bp3d>/partof/
     isa_element_parts.txt, partof_element_parts.txt
2. Human Reference Atlas 3D Reference Object Library, "united-male" (Visible Human Male, NLM), HuBMAP Consortium,
   CC BY 4.0: https://cdn.humanatlas.io/digital-objects/ref-organ/united-male/latest/assets/3d-vh-m-united.glb
   Used only for what BodyParts3D lacks: the lungs (lobes) and the spinal cord. They come from a second donor and are
   fitted into the BodyParts3D body (scripts/atlas_fit.py); the manifest records each fit and its measurements.

Usage:
  pip install trimesh fast-simplification pyfqmr numpy scipy scikit-image
  python3 scripts/build-body-atlas.py <bp3d dir> <3d-vh-m-united.glb> <out dir> [--audit]
  # then compress each file:  npx @gltf-transform/cli meshopt <out>/<layer>.raw.glb public/models/body/<layer>.glb
  # and copy <out>/manifest.json to docs/full-body/atlas-manifest.json; src/platform/atlas/manifest.json is the same
  # file without the per-element name lists (see the end of main()).

What it does to BodyParts3D (nothing is sculpted or invented):
  1. assigns each element to one layer and one named part from its FMA *type* (the IS-A tree: artery, vein, bone
     organ, muscle organ ...) and its own name. The PART-OF tree is not used to classify: it lists what a structure
     belongs to (the right atrium is "part of the systemic venous system"), which is how valves and atrial walls were
     once painted as veins;
  2. merges the elements of a part and simplifies the mesh to a triangle budget (quadric decimation);
  3. converts millimetres (Z up) to metres (Y up), feet on the floor, body centred, facing +Z, anatomical left +X;
  4. writes one GLB per layer and manifest.json (parts, sizes, centres, element provenance, what was left out).

--audit prints the full assignment table (every element name per part) and exits without writing models.
--fit-only builds only the fitted parts (development).
"""
import collections
import csv
import hashlib
import json
import os
import re
import sys

import numpy as np
import trimesh
import fast_simplification
import pyfqmr

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
AUDIT = '--audit' in sys.argv
FIT_ONLY = '--fit-only' in sys.argv      # development: build only the fitted parts (lungs, spinal cord)
ONLY = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--only=')), None)   # development: one layer
FULL = '--full' in sys.argv              # development: no simplification, to compare with the source detail
SRC, HRA, OUT = ARGS[0], ARGS[1], ARGS[2]

# (layer file, part id, label, triangle budget)
PARTS = [
    ('integumentary', 'skin', 'Skin', 70000),
    ('integumentary', 'hair', 'Hair', 20000),
    ('muscular', 'muscles', 'Skeletal muscles', 380000),
    ('muscular', 'tendons', 'Tendons, aponeuroses and fascia', 28000),
    ('skeletal', 'skeleton', 'Bones', 212000),
    ('skeletal', 'cartilage', 'Costal cartilages and intervertebral discs', 12000),
    ('skeletal', 'ligaments', 'Ligaments and interosseous membranes', 20000),
    ('skeletal', 'teeth', 'Teeth', 8000),
    ('cardiovascular', 'heart', 'Heart (walls of the atria and ventricles)', 20000),
    ('cardiovascular', 'heart-valves', 'Heart valves and papillary muscles', 8000),
    ('cardiovascular', 'arteries', 'Systemic arteries', 110000),
    ('cardiovascular', 'veins', 'Systemic veins', 90000),
    ('cardiovascular', 'pulmonary-arteries', 'Pulmonary arteries (blood low in oxygen)', 24000),
    ('cardiovascular', 'pulmonary-veins', 'Pulmonary veins (blood rich in oxygen)', 20000),
    ('cardiovascular', 'portal-veins', 'Portal venous system', 12000),
    ('nervous', 'brain', 'Cerebrum and deep nuclei', 50000),
    ('nervous', 'cerebellum', 'Cerebellum', 12000),
    ('nervous', 'brainstem', 'Brainstem', 8000),
    ('nervous', 'ventricles', 'Ventricles of the brain', 8000),
    ('nervous', 'dura', 'Tentorium cerebelli (dura mater)', 2000),
    ('nervous', 'eyes', 'Eyes and lacrimal apparatus', 12000),
    ('nervous', 'nerves', 'Optic pathway and nerves of the orbit', 8000),
    ('respiratory', 'larynx', 'Cartilages of the nose and larynx', 10000),
    ('respiratory', 'airway', 'Trachea and bronchial tree', 30000),
    ('respiratory', 'diaphragm', 'Diaphragm', 10000),
    ('digestive', 'mouth', 'Tongue, lips and gums', 5000),
    ('digestive', 'salivary-glands', 'Salivary glands (submandibular and sublingual)', 2000),
    ('digestive', 'esophagus', 'Esophagus', 2500),
    ('digestive', 'stomach', 'Stomach', 5000),
    ('digestive', 'liver', 'Liver', 14000),
    ('digestive', 'biliary', 'Gallbladder and bile ducts', 5000),
    ('digestive', 'pancreas', 'Pancreas', 4000),
    ('digestive', 'small-intestine', 'Small intestine', 20000),
    ('digestive', 'large-intestine', 'Large intestine', 14000),
    ('digestive', 'mesentery', 'Mesentery and mesocolon', 6000),
    ('renal', 'kidneys', 'Kidneys', 5000),
    ('renal', 'ureters', 'Ureters', 2500),
    ('renal', 'bladder', 'Bladder and urethra', 2500),
    ('endocrine', 'adrenals', 'Adrenal glands', 3000),
    ('endocrine', 'pituitary', 'Pituitary gland', 800),
    ('endocrine', 'pineal', 'Pineal gland', 500),
    ('lymphatic-immune', 'spleen', 'Spleen', 2500),
    ('lymphatic-immune', 'thymus', 'Thymus', 2000),
    ('reproductive', 'male-organs', 'Male reproductive organs', 7000),
]
# cavities are spaces, not tissue: they sit inside the walls and are not drawn
NOT_DRAWN = 'not drawn'


def read_tree(name):
    out = collections.defaultdict(set)
    with open(os.path.join(SRC, name), encoding='utf-8', errors='replace') as fh:
        for row in csv.reader(fh, delimiter='\t'):
            if len(row) >= 3 and row[0] != 'concept id':
                out[row[2]].add(row[1].lower())
    return out


_OBJ_INDEX = {}


def find_obj(fid):
    if not _OBJ_INDEX:
        for root, _dirs, files in os.walk(SRC, followlinks=True):
            for name in files:
                if name.endswith('.obj'):
                    _OBJ_INDEX.setdefault(name[:-4], os.path.join(root, name))
    return _OBJ_INDEX.get(fid)


def english_name(path):
    with open(path, encoding='utf-8', errors='replace') as fh:
        for i, line in enumerate(fh):
            if line.startswith('# English name'):
                return line.split(':', 1)[1].strip().lower()
            if i > 25:
                break
    return ''


MUSCLE_NAMES = re.compile(
    r'vastus|rectus femoris|pectoralis|deltoid|trapezius|coccygeus|puborectalis|latissimus|serratus|gluteus|'
    r'iliocostalis|longissimus|spinalis|psoas|iliacus|quadratus|soleus|digitorum|pollicis|hallucis|brachii|carpi|'
    r'teres|scapulae|rhomboid|longus colli|cricothyroid|aryepiglotticus|intertransversar|interspinal')
TENDON_NAMES = re.compile(r'tendon|aponeurosis|fascia|retinaculum|linea alba|raphe|tendinous')
BRAINSTEM = re.compile(r'midbrain|pons|medulla oblongata|colliculus|peduncle of midbrain|interpeduncular')
EYE_NAMES = re.compile(r'\bretina\b|\blens\b|cornea|sclera|\biris\b|choroid$|left choroid|right choroid|vitreous|'
                       r'corona ciliaris|chamber of|lacrimal|tarsal plate|suspensory ligament of')


def classify(n, t):
    """(layer, part) for one element. n = its English name; t = the names of its FMA types (IS-A ancestors)."""
    def typ(*keys):
        return any(any(k in a for a in t) for k in keys)

    def name(*keys):
        return any(k in n for k in keys)

    # ── skin and its appendages
    if n in ('skin', 'external ear'):
        return 'integumentary', 'skin'
    if typ('hair') or name('eyebrow'):
        return 'integumentary', 'hair'
    if 'tooth' in t:
        return 'skeletal', 'teeth'

    # ── liver and bile ducts first: the liver is delivered as its hepatovenous (Couinaud) segments, typed as vessel regions
    if name('biliary', 'hepatic duct', 'cystic duct', 'gallbladder', 'duct of caudate lobe'):
        return 'digestive', 'biliary'
    if name('hepatovenous segment', 'caudate lobe of liver'):
        return 'digestive', 'liver'

    # ── blood vessels, by what they are (never by what they belong to)
    if typ('pulmonary artery', 'pulmonary arterial') or n in ('pulmonary trunk', 'left pulmonary artery', 'right pulmonary artery'):
        return 'cardiovascular', 'pulmonary-arteries'
    if typ('pulmonary vein', 'pulmonary venous'):
        return 'cardiovascular', 'pulmonary-veins'
    if 'portal vein' in t:
        return 'cardiovascular', 'portal-veins'
    if typ('artery', 'arterial', 'aorta', 'set of arteries'):
        return 'cardiovascular', 'arteries'
    if 'vein' in t or typ('venous', 'vena cava', 'cardiac vein') or n == 'coronary sinus' or re.search(r'\bveins?\b', n):
        return 'cardiovascular', 'veins'

    # ── the heart itself
    if typ('wall of cardiac chamber', 'region of wall of heart'):
        return 'cardiovascular', 'heart'
    if typ('cardiac valve', 'leaflet of', 'cusp of') or name('papillary muscle'):
        return 'cardiovascular', 'heart-valves'
    if typ('cavity of cardiac chamber'):
        return NOT_DRAWN, 'cavities of the heart (spaces inside the walls)'

    # ── skeleton
    if 'bone organ' in t or name('body of sternum', 'manubrium', 'xiphoid process'):
        return 'skeletal', 'skeleton'
    if typ('costal cartilage', 'intervertebral dis', 'articular disk'):
        return 'skeletal', 'cartilage'

    # ── nose, larynx, trachea and bronchi (before "cartilage" and "ligament" in general)
    if typ('laryngeal cartilage', 'nasal cartilage') or name('epiglottis', 'conus elasticus', 'thyrohyoid membrane',
                                                             'thyrohyoid ligament', 'cricothyroid ligament',
                                                             'vocal ligament', 'epiglottic ligament'):
        return 'respiratory', 'larynx'
    if typ('trachea', 'bronch') and 'muscle organ' not in t:
        return 'respiratory', 'airway'
    if n == 'diaphragm':
        return 'respiratory', 'diaphragm'

    # ── the eye and the orbit's nerves (before muscles: "suspensory ligament of lens" is part of the eye)
    if 'nerve' in t or typ('nerve trunk') or name('ciliary ganglion', 'optic chiasm') or re.search(r'\bnerve\b', n):
        return 'nervous', 'nerves'
    if EYE_NAMES.search(n):
        return 'nervous', 'eyes'

    # ── muscles and their tendons
    if 'muscle organ' in t and not name('tendon'):
        return 'muscular', 'muscles'
    if TENDON_NAMES.search(n) or name('iliotibial tract') or typ('tendon', 'aponeurosis', 'fascia', 'retinaculum'):
        return 'muscular', 'tendons'
    if typ('musculature', 'head of muscle organ', 'zone of muscle organ') or MUSCLE_NAMES.search(n):
        return 'muscular', 'muscles'
    if typ('ligament', 'interosseous membrane') or name('ligament', 'interosseous membrane'):
        return 'skeletal', 'ligaments'

    # ── brain
    if name('tentorium'):
        return 'nervous', 'dura'
    if typ('ventricular system') or name('lateral ventricle', 'third ventricle', 'fourth ventricle', 'cerebral aqueduct',
                                        'central canal', 'interventricular foramen', 'choroid plexus'):
        return 'nervous', 'ventricles'
    if name('cerebellum'):
        return 'nervous', 'cerebellum'
    if BRAINSTEM.search(n):
        return 'nervous', 'brainstem'
    if name('pituitary'):
        return 'endocrine', 'pituitary'
    if name('pineal'):
        return 'endocrine', 'pineal'
    if typ('segment of brain', 'neuraxis', 'gyrus', 'segment of cerebral hemisphere', 'segment of forebrain') or name(
            'commissure', 'septum of tel', 'choroid plexus', 'hypothalamus', 'thalamus', 'mammillary', 'tuber cinereum',
            'lamina terminalis', 'habenula', 'stria ', 'fornix', 'corpus callosum', 'geniculate', 'amygdala', 'insula',
            'hippocampus', 'capsule', 'nucleus', 'putamen', 'pallidus', 'gyrus', 'lobule', 'occipital lobe',
            'white matter'):
        return 'nervous', 'brain'

    # ── organs by name
    if name('adrenal'):
        return 'endocrine', 'adrenals'
    if name('kidney'):
        return 'renal', 'kidneys'
    if name('ureter'):
        return 'renal', 'ureters'
    if name('urinary bladder', 'urethra'):
        return 'renal', 'bladder'
    if name('testis', 'epididym', 'seminal', 'prostate', 'penis', 'deferent'):
        return 'reproductive', 'male-organs'
    if name('spleen'):
        return 'lymphatic-immune', 'spleen'
    if name('thymus'):
        return 'lymphatic-immune', 'thymus'
    if name('pancrea'):
        return 'digestive', 'pancreas'
    if name('stomach'):
        return 'digestive', 'stomach'
    if name('esophag'):
        return 'digestive', 'esophagus'
    if name('mesentery', 'mesocolon', 'mesoappendix'):
        return 'digestive', 'mesentery'
    if name('duoden', 'jejun', 'ileum', 'ileocecal'):
        return 'digestive', 'small-intestine'
    if name('colon', 'appendix', 'rectum', 'taenia', 'cecum'):
        return 'digestive', 'large-intestine'
    if name('sublingual gland', 'submandibular gland', 'parotid'):
        return 'digestive', 'salivary-glands'
    if name('tongue', 'gingiva', 'lip'):
        return 'digestive', 'mouth'
    if typ('cartilage'):
        return 'skeletal', 'cartilage'
    return None, None


# ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
def simplify(v, f, budget):
    if len(f) > budget:
        v, f = fast_simplification.simplify(np.asarray(v, dtype=np.float32), np.asarray(f, dtype=np.int32),
                                            target_reduction=1.0 - budget / len(f), agg=5)
    return np.asarray(v, dtype=np.float64), np.asarray(f, dtype=np.int64)


# The head is where a reader looks closest, and where one budget for a whole part does the most harm: the face is a
# seventh of the skin's triangles, and the thin bones of the orbits and nose tear when they are simplified as hard as
# a femur. These parts are therefore simplified in two pieces, above and below the neck, each to its own budget.
HEAD_ABOVE = 1.47                        # metres above the floor: just under the chin and the skull base
HEAD_BUDGET = {                          # (layer, part) -> triangles kept above HEAD_ABOVE; the rest of the part's
    ('integumentary', 'skin'): 28100,    #   budget goes to the body below it
    ('skeletal', 'skeleton'): 92000,
    ('skeletal', 'ligaments'): 3000,     #   small ligaments of the orbit; the thin membranes of forearm and leg get the rest
}


def simplify_piece(v, f, budget):
    """quadric simplification that leaves the open edge of a cut piece untouched, so two pieces still meet"""
    used = np.unique(f)
    remap = np.full(len(v), -1, np.int64)
    remap[used] = np.arange(len(used))
    v, f = v[used], remap[f]
    if len(f) <= budget:
        return v, f
    s = pyfqmr.Simplify()
    s.setMesh(np.asarray(v, dtype=np.float64), np.asarray(f, dtype=np.int32))
    s.simplify_mesh(target_count=int(budget), aggressiveness=5, preserve_border=True, verbose=False)
    v, f, _n = s.getMesh()
    return np.asarray(v, dtype=np.float64), np.asarray(f, dtype=np.int64)


def simplify_head_and_body(v, f, budget, head_budget):
    head = v[f].mean(axis=1)[:, 1] > HEAD_ABOVE
    hv, hf = simplify_piece(v, f[head], head_budget)
    bv, bf = simplify_piece(v, f[~head], max(budget - min(head_budget, int(head.sum())), 1000))
    return np.vstack([hv, bv]), np.vstack([hf, bf + len(hv)])       # make_mesh() welds the two along the cut


def make_mesh(v, f, name):
    mesh = trimesh.Trimesh(vertices=v, faces=f, process=False)
    mesh.merge_vertices()
    mesh.remove_unreferenced_vertices()
    _ = mesh.vertex_normals
    mesh.visual = trimesh.visual.TextureVisuals(material=trimesh.visual.material.PBRMaterial(
        name=name, baseColorFactor=[200, 200, 200, 255], roughnessFactor=0.7, metallicFactor=0.0))
    return mesh


def part_entry(part, label, mesh, elements, raw, names, source, extra=None):
    b = mesh.bounds
    entry = {
        'id': part, 'label': label, 'source': source, 'elements': elements, 'sourceTriangles': int(raw),
        'triangles': int(len(mesh.faces)),
        'center': [round(float(x), 4) for x in (b[0] + b[1]) / 2],
        'min': [round(float(x), 4) for x in b[0]], 'max': [round(float(x), 4) for x in b[1]],
        'elementNames': sorted(set(names)),
    }
    if extra:
        entry.update(extra)
    return entry


def main():
    os.makedirs(OUT, exist_ok=True)
    isa = read_tree('isa_element_parts.txt')
    # how many elements each concept covers: the most specific concept names an element whose file has no name
    cover = collections.Counter()
    for fid in isa:
        for a in isa[fid]:
            cover[a] += 1
    groups = collections.defaultdict(list)
    skipped, not_drawn = [], collections.defaultdict(list)
    for fid in sorted(isa):
        path = find_obj(fid)
        if not path:
            continue
        n = english_name(path) or min(isa[fid], key=lambda a: (cover[a], -len(a)))
        system, part = classify(n, isa[fid])
        if system == NOT_DRAWN:
            not_drawn[part].append(n)
        elif not system:
            skipped.append(n)
        else:
            groups[(system, part)].append((fid, n, path))

    known = set((s, p) for s, p, _l, _b in PARTS)
    for key in groups:
        assert key in known, f'classify() returned an unknown part {key}'
    if AUDIT:
        for system, part, label, _budget in PARTS:
            names = sorted(set(n for _f, n, _p in groups.get((system, part), [])))
            print(f'\n## {system}/{part} — {label}: {len(groups.get((system, part), []))} elements, {len(names)} names')
            print('   ' + '; '.join(names))
        print('\n## not drawn:', dict((k, sorted(set(v))) for k, v in not_drawn.items()))
        print('\n## unassigned:', sorted(set(skipped)))
        return

    # one transform for the whole body: mm, Z up  ->  m, Y up, centred, feet on the floor, facing +Z
    skin = trimesh.load([p for _f, n, p in groups[('integumentary', 'skin')] if n == 'skin'][0], force='mesh', process=False)
    lo, hi = skin.bounds
    cx, cy, z0 = (lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]

    def to_scene(v):
        out = np.empty_like(v)
        out[:, 0] = (v[:, 0] - cx) / 1000.0
        out[:, 1] = (v[:, 2] - z0) / 1000.0
        out[:, 2] = -(v[:, 1] - cy) / 1000.0
        return out

    def load_elements(items):
        vs, fs, off = [], [], 0
        for _fid, _n, path in items:
            m = trimesh.load(path, force='mesh', process=False)
            vs.append(np.asarray(m.vertices, dtype=np.float64))
            fs.append(np.asarray(m.faces, dtype=np.int64) + off)
            off += len(m.vertices)
        return to_scene(np.vstack(vs)), np.vstack(fs)

    manifest = {
        'source': 'BodyParts3D 4.0; lungs and spinal cord from the Human Reference Atlas (Visible Human Male)',
        'attribution': 'BodyParts3D, (c) The Database Center for Life Science licensed under CC Attribution 4.0 '
                       'International. Lungs and spinal cord: Browne K, Schlehlein H. 3D Reference Organ Set for Male, '
                       'v1.10 (HuBMAP CCF 3D Reference Object Library, doi:10.48539/HBM833.WZWN.425), CC BY 4.0, built '
                       'from the Visible Human Male (U.S. National Library of Medicine); reshaped to fit this body.',
        'license': 'CC BY 4.0',
        'units': 'metres, Y up, the body faces +Z, anatomical left is +X',
        'height': round(float(hi[2] - lo[2]) / 1000.0, 4),
        'layers': {},
        'notDrawn': dict((k, sorted(set(v))) for k, v in not_drawn.items()),
        'unassigned': sorted(set(skipped)),
    }
    scenes = collections.defaultdict(trimesh.Scene)

    def add(system, part, label, mesh, elements, raw, names, source, extra=None):
        scenes[system].add_geometry(mesh, node_name=part, geom_name=part)
        layer = manifest['layers'].setdefault(system, {'file': system + '.glb', 'parts': []})
        layer['parts'].append(part_entry(part, label, mesh, elements, raw, names, source, extra))
        print(f'{system:18s} {part:20s} {elements:5d} elements {raw:8d} -> {len(mesh.faces):7d} triangles')

    for system, part, label, budget in ([] if FIT_ONLY else PARTS):
        if ONLY and system != ONLY:
            continue
        items = groups.get((system, part), [])
        if not items:
            print('!! no elements for', system, part)
            continue
        v, f = load_elements(items)
        raw = len(f)
        if FULL:
            pass
        elif (system, part) in HEAD_BUDGET:
            v, f = simplify_head_and_body(v, f, budget, HEAD_BUDGET[(system, part)])
        else:
            v, f = simplify(v, f, budget)
        add(system, part, label, make_mesh(v, f, part), len(items), raw, [n for _f, n, _p in items], 'BodyParts3D 4.0')

    # ── what BodyParts3D lacks, from the Visible Human Male (Human Reference Atlas)
    import importlib.util
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location('atlas_fit', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'atlas_fit.py'))
    fit = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(fit)
    for system, part, label, mesh, names, extra in ([] if ONLY else fit.fitted_parts(HRA, groups, load_elements)):
        add(system, part, label, make_mesh(mesh.vertices, mesh.faces, part), len(names), extra.pop('sourceTriangles'), names,
            'Human Reference Atlas, Visible Human Male (fitted to this body)', extra)

    # a version for the model files: the app asks for <layer>.glb?v=<version>, so a device that cached an older
    # build (the service worker keeps models across releases) fetches the new one
    digest = hashlib.sha1()
    for system in sorted(scenes):
        data = scenes[system].export(file_type='glb')
        with open(os.path.join(OUT, system + '.raw.glb'), 'wb') as fh:
            fh.write(data)
        digest.update(data)
    manifest['version'] = digest.hexdigest()[:8]
    with open(os.path.join(OUT, 'manifest.json'), 'w') as fh:
        json.dump(manifest, fh, indent=1)
    # the app's copy: the same manifest without the long per-element name lists
    slim = json.loads(json.dumps(manifest))
    for layer in slim['layers'].values():
        for p in layer['parts']:
            p.pop('elementNames', None)
    slim.pop('notDrawn', None)
    slim.pop('unassigned', None)
    with open(os.path.join(OUT, 'manifest.app.json'), 'w') as fh:
        json.dump(slim, fh, separators=(',', ':'))
    print('unassigned elements:', len(skipped), sorted(set(skipped)))


if __name__ == '__main__':
    main()

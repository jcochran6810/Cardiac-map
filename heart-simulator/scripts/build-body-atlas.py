#!/usr/bin/env python3
"""Build the layered full-body atlas (public/models/body/*.glb) from BodyParts3D.

Source: BodyParts3D 4.0, (c) The Database Center for Life Science, licensed under CC Attribution 4.0
International (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html). Download and unpack both
archives from https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/ :

  isa_BP3D_4.0_obj_99.zip, partof_BP3D_4.0_obj_99.zip           (the element OBJ files)
  isa_element_parts.txt, partof_element_parts.txt               (concept -> element file ids)

Usage:
  pip install trimesh fast-simplification numpy
  python3 scripts/build-body-atlas.py <dir with the two unpacked archives and the two .txt> <out dir>
  # then compress each file:  npx @gltf-transform/cli meshopt in.glb out.glb

What it does (nothing is sculpted, invented or re-shaped):
  1. assigns each element to one body system and one named part, from its FMA name and ancestors;
  2. merges the elements of a part, simplifies the mesh to a triangle budget (quadric decimation);
  3. converts millimetres (Z up) to metres (Y up), feet on the floor, body centred, facing +Z;
  4. writes one GLB per system and manifest.json (parts, sizes, centres, element provenance).

Known gaps of the dataset (recorded in docs/full-body/ANATOMY_ASSET_REGISTER.md): one adult male body; no
lung surface (the airway and pulmonary vessel trees are present), no ventricular wall surface, no thyroid,
spinal cord, peripheral nerves outside the orbit, lymph nodes or female reproductive organs.
"""
import collections
import csv
import json
import os
import re
import sys

import numpy as np
import trimesh
import fast_simplification

SRC, OUT = sys.argv[1], sys.argv[2]

# (system file, part id, label, triangle budget)
PARTS = [
    ('integumentary', 'skin', 'Skin', 40000),
    ('muscular', 'muscles', 'Skeletal muscles', 150000),
    ('skeletal', 'skeleton', 'Bones, cartilage and ligaments', 120000),
    ('skeletal', 'teeth', 'Teeth', 6000),
    ('cardiovascular', 'heart', 'Heart', 16000),
    ('cardiovascular', 'arteries', 'Arteries', 80000),
    ('cardiovascular', 'veins', 'Veins', 70000),
    ('nervous', 'brain', 'Brain', 45000),
    ('nervous', 'eyes', 'Eyes', 8000),
    ('nervous', 'nerves', 'Cranial nerves of the orbit', 6000),
    ('respiratory', 'airway', 'Larynx, trachea and bronchial tree', 26000),
    ('respiratory', 'diaphragm', 'Diaphragm', 6000),
    ('digestive', 'mouth', 'Tongue and salivary glands', 5000),
    ('digestive', 'esophagus', 'Esophagus', 2500),
    ('digestive', 'stomach', 'Stomach', 5000),
    ('digestive', 'liver', 'Liver', 9000),
    ('digestive', 'biliary', 'Gallbladder and bile ducts', 4000),
    ('digestive', 'pancreas', 'Pancreas', 3000),
    ('digestive', 'small-intestine', 'Small intestine', 14000),
    ('digestive', 'large-intestine', 'Large intestine', 9000),
    ('renal', 'kidneys', 'Kidneys', 5000),
    ('renal', 'ureters', 'Ureters', 1500),
    ('renal', 'bladder', 'Bladder and urethra', 2500),
    ('endocrine', 'adrenals', 'Adrenal glands', 2000),
    ('endocrine', 'pituitary', 'Pituitary gland', 600),
    ('endocrine', 'pineal', 'Pineal gland', 400),
    ('lymphatic-immune', 'spleen', 'Spleen', 2500),
    ('lymphatic-immune', 'thymus', 'Thymus', 1500),
    ('reproductive', 'male-organs', 'Male reproductive organs', 6000),
]


def load_ancestors():
    anc = collections.defaultdict(set)
    for name in ('isa_element_parts.txt', 'partof_element_parts.txt'):
        with open(os.path.join(SRC, name), encoding='utf-8', errors='replace') as fh:
            for row in csv.reader(fh, delimiter='\t'):
                if len(row) >= 3 and row[0] != 'concept id':
                    anc[row[2]].add(row[1].lower())
    return anc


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
    r'teres|scapulae|rhomboid|tendinous ring|raphe')


def classify(n, c):
    """Return (system, part) for one element; n = its English name, c = names of its FMA ancestors."""
    def has(*keys):
        return any(any(k in a for a in c) for k in keys)

    def name(*keys):
        return any(k in n for k in keys)

    if n == 'skin' or has('hair', 'eyebrow'):
        return 'integumentary', 'skin'
    if has('tooth'):
        return 'skeletal', 'teeth'
    # the liver is delivered as its hepatovenous (Couinaud) segments
    if name('hepatovenous segment', 'caudate lobe of liver'):
        return 'digestive', 'liver'
    if name('biliary', 'hepatic duct', 'cystic duct', 'gallbladder', 'duct of caudate lobe'):
        return 'digestive', 'biliary'
    if has('interosseous membrane') or name('body of sternum', 'manubrium'):
        return 'skeletal', 'skeleton'
    if has('artery', 'arterial', 'aorta', 'set of arteries'):
        return 'cardiovascular', 'arteries'
    if has('vein', 'venous', 'vena cava') and not name('coronary sinus'):
        return 'cardiovascular', 'veins'
    if 'bone organ' in c or has('intervertebral dis', 'costal cartilage', 'skeletal ligament', 'tarsal ligament'):
        return 'skeletal', 'skeleton'
    if n == 'diaphragm':
        return 'respiratory', 'diaphragm'
    if n == 'epiglottis' or name('conus elasticus', 'thyrohyoid membrane'):
        return 'respiratory', 'airway'
    if has('laryngeal cartilage', 'nasal cartilage', 'trachea', 'bronch') and 'muscle organ' not in c:
        return 'respiratory', 'airway'
    if 'muscle organ' in c or has('tendon', 'fascia', 'aponeurosis', 'retinaculum', 'head of muscle organ',
                                  'musculature', 'linea alba') or MUSCLE_NAMES.search(n):
        if has('papillary'):
            return 'cardiovascular', 'heart'
        return 'muscular', 'muscles'
    if has('heart', 'atrium', 'cardiac', 'mitral', 'tricuspid', 'aortic valve', 'pulmonary valve', 'papillary',
           'coronary sinus') or name('cavity of', 'interventricular foramen') and has('heart'):
        return 'cardiovascular', 'heart'
    if name('adrenal'):
        return 'endocrine', 'adrenals'
    if name('pituitary'):
        return 'endocrine', 'pituitary'
    if name('pineal'):
        return 'endocrine', 'pineal'
    if has('eyeball', 'lacrimal', 'eyelid') or name('retina', 'lens', 'cornea', 'sclera', 'iris', 'choroid',
                                                     'vitreous', 'corona ciliaris', 'chamber of'):
        if not name('choroid plexus'):
            return 'nervous', 'eyes'
    if has('nerve', 'ganglion') and not has('optic chiasm', 'segment of brain'):
        return 'nervous', 'nerves'
    if has('brain', 'cerebell', 'cerebr', 'neuraxis', 'thalam', 'ventricular system', 'gyrus', 'nucleus',
           'white matter', 'gray matter', 'spinal cord') or name('interpeduncular', 'commissure', 'septum of tel',
                                                                 'optic'):
        return 'nervous', 'brain'
    if name('external ear'):
        return 'integumentary', 'skin'
    if has('kidney'):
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
    if name('duoden', 'jejun', 'ileum', 'mesentery of small', 'ileocecal'):
        return 'digestive', 'small-intestine'
    if name('colon', 'append', 'rectum', 'taenia', 'cecum'):
        return 'digestive', 'large-intestine'
    if name('tongue', 'gland', 'gingiva', 'lip'):
        return 'digestive', 'mouth'
    if has('cartilage', 'ligament'):
        return 'skeletal', 'skeleton'
    return None, None


def main():
    os.makedirs(OUT, exist_ok=True)
    anc = load_ancestors()
    groups = collections.defaultdict(list)
    skipped = []
    for fid in sorted(anc):
        path = find_obj(fid)
        if not path:
            continue
        n = english_name(path)
        system, part = classify(n, anc[fid])
        if not system:
            skipped.append((fid, n))
            continue
        groups[(system, part)].append((fid, n, path))

    # one transform for the whole body: mm, Z up  ->  m, Y up, centred, feet on the floor, facing +Z
    skin = trimesh.load(groups[('integumentary', 'skin')][0][2], force='mesh', process=False)
    lo, hi = skin.bounds
    cx, cy, z0 = (lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]

    def to_scene(v):
        out = np.empty_like(v)
        out[:, 0] = (v[:, 0] - cx) / 1000.0
        out[:, 1] = (v[:, 2] - z0) / 1000.0
        out[:, 2] = -(v[:, 1] - cy) / 1000.0
        return out

    manifest = {
        'source': 'BodyParts3D 4.0',
        'attribution': 'BodyParts3D, (c) The Database Center for Life Science licensed under CC Attribution 4.0 '
                       'International',
        'license': 'CC BY 4.0',
        'units': 'metres, Y up, the body faces +Z, anatomical left is +X',
        'height': round(float(hi[2] - lo[2]) / 1000.0, 4),
        'layers': {},
        'unassigned': [n for _f, n in skipped],
    }
    scenes = collections.defaultdict(trimesh.Scene)
    for system, part, label, budget in PARTS:
        items = groups.get((system, part), [])
        if not items:
            print('!! no elements for', system, part)
            continue
        vs, fs, off, raw = [], [], 0, 0
        for _fid, _n, path in items:
            m = trimesh.load(path, force='mesh', process=False)
            vs.append(np.asarray(m.vertices, dtype=np.float64))
            fs.append(np.asarray(m.faces, dtype=np.int64) + off)
            off += len(m.vertices)
            raw += len(m.faces)
        v, f = np.vstack(vs), np.vstack(fs)
        if raw > budget:
            v, f = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32),
                                                target_reduction=1.0 - budget / raw, agg=5)
        v = to_scene(np.asarray(v, dtype=np.float64))
        mesh = trimesh.Trimesh(vertices=v, faces=f, process=False)
        mesh.merge_vertices()
        mesh.remove_unreferenced_vertices()
        _ = mesh.vertex_normals
        mesh.visual = trimesh.visual.TextureVisuals(material=trimesh.visual.material.PBRMaterial(
            name=part, baseColorFactor=[200, 200, 200, 255], roughnessFactor=0.7, metallicFactor=0.0))
        scenes[system].add_geometry(mesh, node_name=part, geom_name=part)
        b = mesh.bounds
        layer = manifest['layers'].setdefault(system, {'file': system + '.glb', 'parts': []})
        layer['parts'].append({
            'id': part, 'label': label, 'elements': len(items), 'sourceTriangles': int(raw),
            'triangles': int(len(mesh.faces)),
            'center': [round(float(x), 4) for x in (b[0] + b[1]) / 2],
            'min': [round(float(x), 4) for x in b[0]], 'max': [round(float(x), 4) for x in b[1]],
            'elementNames': sorted(set(n for _f, n, _p in items)),
        })
        print(f'{system:18s} {part:16s} {len(items):5d} elements {raw:8d} -> {len(mesh.faces):7d} triangles')
    for system, scene in scenes.items():
        scene.export(os.path.join(OUT, system + '.raw.glb'))
    with open(os.path.join(OUT, 'manifest.json'), 'w') as fh:
        json.dump(manifest, fh, indent=1)
    print('unassigned elements:', len(skipped), sorted(set(n for _f, n in skipped)))


if __name__ == '__main__':
    main()

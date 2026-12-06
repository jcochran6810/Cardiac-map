#!/usr/bin/env python3
"""Build the female layered body atlas (public/models/body-female/*.glb) from the HuBMAP Human Reference Atlas.

Source: Human Reference Atlas 3D Reference Object Library, "united-female" (Visible Human Female), HuBMAP
Consortium (NIH), licensed CC BY 4.0. Download:
  https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/latest/assets/3d-vh-f-united.glb

Usage:
  pip install trimesh fast-simplification numpy
  python3 scripts/build-female-atlas.py <3d-vh-f-united.glb> <out dir>
  # then compress each file:  npx @gltf-transform/cli meshopt in.glb out.glb --level medium

What it does (nothing is sculpted, invented or re-shaped): assigns each organ of the source to one layer and one
named part, merges and simplifies it to a triangle budget, puts the feet on the floor with the body facing +Z, and
writes one GLB per layer and manifest.json, with a label anchor point for every body system.

Known gaps of this dataset (docs/full-body/ANATOMY_ASSET_REGISTER.md): no skeleton beyond the spine, pelvis, sternum
and leg bones; no skeletal muscles; no stomach or esophagus; no thyroid, adrenal or pituitary gland. The placenta in
the source (a pregnancy reference organ) is left out of the body.
"""
import collections
import json
import os
import sys

import numpy as np
import trimesh
import fast_simplification

SRC, OUT = sys.argv[1], sys.argv[2]

# (layer, part id, label, triangle budget, path fragments that select it, path fragments that exclude)
PARTS = [
    ('integumentary', 'skin', 'Skin', 40000, ['integumentary_system/VH_F_skin'], []),
    ('integumentary', 'breast', 'Breast (mammary glands)', 16000, ['mammary_gland'], []),
    ('cardiovascular', 'heart', 'Heart', 20000, ['circulatory_system/VH_F_heart'], []),
    ('cardiovascular', 'veins', 'Veins', 30000, ['blood_vasculature'], []),      # split by name below
    ('cardiovascular', 'arteries', 'Arteries', 30000, ['blood_vasculature'], []),
    ('respiratory', 'lungs', 'Lungs', 20000, ['respiratory_system/VH_F_lungs'], []),
    ('respiratory', 'airway', 'Larynx, trachea and bronchi', 40000, ['VH_F_larynx', 'tracheobronchial_tree'], []),
    ('digestive', 'mouth', 'Mouth, tongue and teeth', 15000, ['digestive_system/VH_F_mouth'], []),
    ('digestive', 'tonsils', 'Palatine tonsils', 2000, ['palatine_tonsil'], []),
    ('digestive', 'liver', 'Liver', 14000, ['digestive_system/VH_F_liver'], []),
    ('digestive', 'biliary', 'Gallbladder and bile ducts', 5000, ['biliary_tree', 'gallbladder'], []),
    ('digestive', 'pancreas', 'Pancreas', 5000, ['VH_F_pancreas'], []),
    ('digestive', 'small-intestine', 'Small intestine', 20000, ['small_intestine'], []),
    ('digestive', 'large-intestine', 'Large intestine', 15000, ['digestive_system/VH_F_colon'], []),
    ('renal', 'kidneys', 'Kidneys and ureters', 30000, ['upper_urinary_tract'], []),
    ('renal', 'bladder', 'Bladder', 8000, ['urinary_bladder'], []),
    ('lymphatic-immune', 'spleen', 'Spleen', 5000, ['VH_F_spleen'], []),
    ('lymphatic-immune', 'thymus', 'Thymus', 3000, ['VH_F_thymus'], []),
    ('lymphatic-immune', 'lymph-nodes', 'Lymph node (one reference node, shown in the abdomen)', 15000, ['lymph_node'], []),
    ('nervous', 'brain', 'Brain', 45000, ['Allen_brain'], []),
    ('nervous', 'eyes', 'Eyes', 12000, ['nervous_system/VH_F_eyes', 'nerves_of_eye', 'muscles_of_eye'], []),
    ('nervous', 'spinal-cord', 'Spinal cord', 25000, ['spinal_cord'], []),
    ('reproductive', 'uterus', 'Uterus, vagina and ligaments', 20000, ['VH_F_uterus', 'VH_F_vagina', 'ligaments_of_uterus'], []),
    ('reproductive', 'ovaries', 'Ovaries and fallopian tubes', 8000, ['VH_F_ovary', 'fallopian_tube'], []),
    ('skeletal', 'spine', 'Vertebral column', 60000, ['vertebral_column'], []),
    ('skeletal', 'pelvis', 'Pelvis', 15000, ['skeletal_system/VH_F_pelvis'], []),
    ('skeletal', 'sternum', 'Sternum', 4000, ['VH_F_manubrium', 'skeletal_system/VH_F_sternum'], []),
    ('skeletal', 'knees', 'Leg bones and knee joints', 14000, ['VH_F_lower_limb', 'muscles_of_knee'], []),
]
VEIN_WORDS = ('vein', 'vena', 'venous', 'sinus')
ALL_SYSTEMS = ['cardiovascular', 'nervous', 'respiratory', 'renal', 'digestive', 'muscular', 'skeletal', 'integumentary',
               'endocrine', 'lymphatic-immune', 'reproductive', 'hematology-labs']
# where a label points when the dataset has no organ of that system: a point on the skin, as a share of body height
# and half-width (x: + is the body's left), snapped to the nearest skin vertex on the front
SKIN_FALLBACK = {'muscular': (0.16, 0.42), 'endocrine': (0.0, 0.855), 'skeletal': (-0.07, 0.29)}
MAIN_PART = {'cardiovascular': 'heart', 'nervous': 'brain', 'respiratory': 'lungs', 'renal': 'kidneys', 'digestive': 'liver',
             'integumentary': 'skin', 'lymphatic-immune': 'spleen', 'reproductive': 'uterus', 'skeletal': 'pelvis'}


def main():
    os.makedirs(OUT, exist_ok=True)
    scene = trimesh.load(SRC, force='scene', process=False)
    graph = scene.graph
    groups = collections.defaultdict(list)
    skipped = collections.Counter()
    for node in graph.nodes_geometry:
        transform, geom_name = graph[node]
        path, n = [node], node
        while n in graph.transforms.parents:
            n = graph.transforms.parents[n]
            path.append(n)
        full = '/'.join(reversed(path))
        mesh = scene.geometry[geom_name]
        if not hasattr(mesh, 'faces') or len(mesh.faces) == 0:
            continue
        hit = None
        for layer, part, _label, _budget, include, exclude in PARTS:
            if any(f in full for f in include) and not any(f in full for f in exclude):
                if 'blood_vasculature' in include:
                    vein = any(w in node.lower() for w in VEIN_WORDS)
                    if vein != (part == 'veins'):
                        continue
                hit = (layer, part)
                break
        if not hit:
            skipped[full.split('/')[3] if full.count('/') > 2 else full] += 1
            continue
        v = trimesh.transformations.transform_points(np.asarray(mesh.vertices, dtype=np.float64), transform)
        groups[hit].append((node, v, np.asarray(mesh.faces)))

    def merged(key):
        vs, fs, off = [], [], 0
        for _n, v, f in groups[key]:
            vs.append(v)
            fs.append(f + off)
            off += len(v)
        return np.vstack(vs), np.vstack(fs)

    # one transform for the whole body: feet on the floor, centred, facing +Z (sternum in front of the spine)
    skin_v, _ = merged(('integumentary', 'skin'))
    lo, hi = skin_v.min(axis=0), skin_v.max(axis=0)
    cx, cz, y0 = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2, lo[1]
    stern = merged(('skeletal', 'sternum'))[0].mean(axis=0)
    spine = merged(('skeletal', 'spine'))[0].mean(axis=0)
    flip = -1.0 if stern[2] < spine[2] else 1.0   # a half turn about the vertical axis keeps left and right true

    def to_scene(v):
        out = np.empty_like(v)
        out[:, 0] = (v[:, 0] - cx) * flip
        out[:, 1] = v[:, 1] - y0
        out[:, 2] = (v[:, 2] - cz) * flip
        return out

    height = float(hi[1] - lo[1])
    manifest = {
        'source': 'Human Reference Atlas 3D Reference Object Library, united-female (Visible Human Female)',
        'attribution': 'Human Reference Atlas 3D Reference Objects, (c) HuBMAP Consortium, licensed under CC Attribution 4.0 '
                       'International',
        'license': 'CC BY 4.0',
        'units': 'metres, Y up, the body faces +Z, anatomical left is +X',
        'height': round(height, 4),
        'layers': {},
        'anchors': {},
    }
    built = {}
    scenes = collections.defaultdict(trimesh.Scene)
    for layer, part, label, budget, _inc, _exc in PARTS:
        key = (layer, part)
        if key not in groups:
            print('MISSING', key)
            continue
        v, f = merged(key)
        v = to_scene(v)
        src_tris = len(f)
        # the source stores every triangle with its own corners: weld them first, or simplifying tears holes
        welded = trimesh.Trimesh(vertices=v, faces=f, process=False)
        welded.merge_vertices(merge_tex=True, merge_norm=True, digits_vertex=5)
        welded.update_faces(welded.nondegenerate_faces())
        v, f = np.asarray(welded.vertices), np.asarray(welded.faces)
        if len(f) > budget:
            v, f = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int64), target_count=budget)
        mesh = trimesh.Trimesh(vertices=v, faces=f, process=False)
        mesh.merge_vertices()
        mesh.remove_unreferenced_vertices()
        built[key] = mesh
        scenes[layer].add_geometry(mesh, node_name=part, geom_name=part)
        b = mesh.bounds
        manifest['layers'].setdefault(layer, {'file': f'{layer}.glb', 'parts': []})['parts'].append({
            'id': part, 'label': label, 'elements': len(groups[key]), 'sourceTriangles': int(src_tris),
            'triangles': int(len(mesh.faces)),
            'center': [round(float(x), 4) for x in (b[0] + b[1]) / 2],
            'min': [round(float(x), 4) for x in b[0]], 'max': [round(float(x), 4) for x in b[1]],
        })
        print(f'{layer}/{part}: {len(groups[key])} organs, {src_tris} -> {len(mesh.faces)} triangles')

    heart = built[('cardiovascular', 'heart')].vertices.mean(axis=0)
    print('check: heart x', round(float(heart[0]), 4), '(positive = the body\'s left, as expected)')

    # label anchors: the most forward point of each system's main organ near its middle; skin points where there is none
    skin = built[('integumentary', 'skin')].vertices
    half = float(skin[:, 0].max())

    def front_point(vs, target):
        d = np.linalg.norm(vs[:, :2] - target[:2], axis=1)
        near = vs[d <= max(0.012, np.partition(d, min(len(d) - 1, 40))[min(len(d) - 1, 40)])]
        return near[np.argmax(near[:, 2])]

    for system in ALL_SYSTEMS:
        if system in MAIN_PART and (system, MAIN_PART[system]) in built and system != 'integumentary':
            vs = built[(system, MAIN_PART[system])].vertices
            p = front_point(vs, vs.mean(axis=0))
        elif system == 'integumentary':
            p = front_point(skin, np.array([-0.62 * half, 0.80 * height, 0.0]))
        elif system == 'hematology-labs':
            vs = built[('cardiovascular', 'arteries')].vertices
            p = vs[np.argmax(vs[:, 0] - 0.3 * np.abs(vs[:, 1] - 0.62 * height))]
        else:
            sx, sy = SKIN_FALLBACK[system]
            p = front_point(skin, np.array([sx * height, sy * height, 0.0]))
        manifest['anchors'][system] = [round(float(x), 4) for x in p]

    for layer, sc in scenes.items():
        sc.export(os.path.join(OUT, f'{layer}.glb'))
    with open(os.path.join(OUT, 'manifest.json'), 'w') as fh:
        json.dump(manifest, fh, indent=1)
    print('skipped groups:', dict(skipped))


if __name__ == '__main__':
    main()

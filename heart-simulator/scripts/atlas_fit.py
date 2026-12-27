#!/usr/bin/env python3
"""The parts BodyParts3D lacks — the lungs and the spinal cord — taken from the Human Reference Atlas
"united-male" model (Visible Human Male) and fitted into the BodyParts3D body. Used by build-body-atlas.py.

These two organs come from a different person than the rest of the atlas. Nothing is sculpted: each is the
second donor's own anatomy, moved into this body by a fit that is described here and measured in the manifest.

LUNGS (five lobes)
  1. The reference lungs are surface patches (one per bronchopulmonary segment, plus the hilum). Each whole lung is
     filled to a solid at 1 mm and divided into lobes along the reference fissures.
  2. The space the lungs occupy in this body is measured: everything enclosed by the ribs, costal cartilages,
     sternum, thoracic spine, the three intercostal muscle layers and the diaphragm, below the plane of the first
     ribs, outside the heart, great vessels, oesophagus, trachea, main bronchi and thymus.
  3. Each reference lung is placed in its side of that space by an affine fit (move, rotate, scale along three
     axes) that maximises the overlap with the space and puts this body's own segmental bronchi in the lobe they
     belong to.
  4. The fitted lung is then made to conform to this body: it may grow by at most GROW metres to meet the chest
     wall, diaphragm and mediastinum, it is cut wherever it would pass through them, and it is extended (4 mm
     around them) to enclose this body's own segmental bronchi where they run through free space. The lobe
     boundaries (fissures) stay where the fit put them.
SPINAL CORD
  The reference cord is carried from the reference vertebral canal into this body's canal level by level (C1 … L3):
  the centre of each vertebral foramen is found in both bodies, and every cord vertex keeps its position along and
  across the canal. Its upper end is tied to the lower end of this body's medulla oblongata.

fitted_parts() yields (layer, part id, label, mesh, element names, extra); extra carries the measurements.
"""
import collections
import re

import numpy as np
import trimesh
import fast_simplification
from scipy import ndimage as ndi, optimize
from scipy.interpolate import PchipInterpolator
from skimage import measure
from skimage.segmentation import watershed

GROW = 0.008          # the fitted lung may grow this far to meet the chest wall (metres)
FINE = 0.001          # voxel size of the lobe volumes
COARSE = 0.002        # voxel size of the chest-wall volume
MED_CLOSE = 5         # gaps up to 2 x this many coarse voxels between mediastinal structures count as mediastinum

# label, part id, label, reference side, reference lobe, this body's segmental bronchi, triangle budget
LOBES = [
    (1, 'lung-right-upper', 'Right lung — upper lobe', 'VH_M_lungs_R', 'upper_lobe',
     ['right apical', 'right posterior', 'right anterior'], 7000),
    (2, 'lung-right-middle', 'Right lung — middle lobe', 'VH_M_lungs_R', 'middle_lobe', ['lateral', 'medial'], 5000),
    (3, 'lung-right-lower', 'Right lung — lower lobe', 'VH_M_lungs_R', 'lower_lobe',
     ['right superior', 'right anterior basal', 'right lateral basal', 'right medial basal', 'right posterior basal'], 8000),
    (4, 'lung-left-upper', 'Left lung — upper lobe (with the lingula)', 'VH_M_lungs_L', 'upper_lobe',
     ['left apical', 'left posterior', 'left anterior', 'superior lingular', 'inferior lingular'], 8500),
    (5, 'lung-left-lower', 'Left lung — lower lobe', 'VH_M_lungs_L', 'lower_lobe',
     ['left superior', 'left anterior basal', 'left lateral basal', 'left medial basal', 'left posterior basal'], 8000),
]
WALL = re.compile(r'^(left|right) \w+ rib$|costal cartilage$|^body of sternum$|^manubrium$|^xiphoid process$|'
                  r'thoracic vertebra$|^seventh cervical vertebra$|^(first|second) lumbar vertebra$|'
                  r'intercostal muscle$|^diaphragm$|^intervertebral disk')
MEDIASTINUM = re.compile(r'^wall of (ventricle|left atrium|right atrium)$|aorta$|^pulmonary trunk$|'
                         r'^(left|right) pulmonary artery$|^(superior|inferior) vena cava$|^esophagus$|^trachea$|'
                         r'main bronchus|^(left|right) lobe of thymus$')
ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth']
# vertebral levels used to carry the cord: C1 … L3 (name in this body, name in the reference)
LEVELS = ([('atlas', 'cervical_vertebra_1'), ('axis', 'cervical_vertebra_2')]
          + [(f'{ORDINAL[i]} cervical vertebra', f'cervical_vertebra_{i + 1}') for i in range(2, 7)]
          + [(f'{ORDINAL[i]} thoracic vertebra', f'thoracic_vertebra_{i + 1}') for i in range(12)]
          + [(f'{ORDINAL[i]} lumbar vertebra', f'lumbar_vertebra_{i + 1}') for i in range(3)])
LEVEL_NAME = [f'C{i}' for i in range(1, 8)] + [f'T{i}' for i in range(1, 13)] + [f'L{i}' for i in range(1, 4)]


# ── voxel helpers ───────────────────────────────────────────────────────────────────────────────────────────────
class Grid:
    def __init__(self, lo, hi, h):
        self.lo = np.asarray(lo, float)
        self.h = float(h)
        self.shape = tuple(int(np.ceil((b - a) / h)) + 1 for a, b in zip(lo, hi))

    def index(self, p):
        return np.floor((np.asarray(p) - self.lo) / self.h).astype(int)

    def inside(self, ijk):
        return np.all((ijk >= 0) & (ijk < np.array(self.shape)), axis=1)

    def mesh(self):
        ax = [self.lo[i] + (np.arange(self.shape[i]) + 0.5) * self.h for i in range(3)]
        return np.meshgrid(*ax, indexing='ij')


def surface_points(v, f, spacing):
    m = trimesh.Trimesh(v, f, process=False)
    n = max(200, int(m.area / (spacing * spacing) * 2.5))
    pts, _ = trimesh.sample.sample_surface(m, n, seed=7)
    return np.vstack([pts, v])


def rasterize(grid, meshes, spacing=None):
    vol = np.zeros(grid.shape, bool)
    for v, f in meshes:
        ijk = grid.index(surface_points(v, f, spacing or grid.h * 0.6))
        ijk = ijk[grid.inside(ijk)]
        vol[ijk[:, 0], ijk[:, 1], ijk[:, 2]] = True
    return vol


def solid(shell, close):
    """fill a nearly closed voxel shell"""
    s = ndi.binary_dilation(shell, iterations=close)
    s = ndi.binary_fill_holes(s)
    return ndi.binary_erosion(s, iterations=close, border_value=0) | shell


def ball(r):
    g = np.ogrid[-r:r + 1, -r:r + 1, -r:r + 1]
    return (g[0] ** 2 + g[1] ** 2 + g[2] ** 2) <= r * r


def largest(mask):
    lab, n = ndi.label(mask)
    if n <= 1:
        return mask
    sizes = ndi.sum(mask, lab, range(1, n + 1))
    return lab == (1 + int(np.argmax(sizes)))


def simplify(v, f, budget):
    if len(f) > budget:
        v, f = fast_simplification.simplify(np.asarray(v, dtype=np.float32), np.asarray(f, dtype=np.int32),
                                            target_reduction=1.0 - budget / len(f), agg=5)
    return np.asarray(v, dtype=np.float64), np.asarray(f, dtype=np.int64)


# ── sources ─────────────────────────────────────────────────────────────────────────────────────────────────────
def load_reference(path, keys):
    """world-space meshes of the reference model whose node path contains one of the keys"""
    scene = trimesh.load(path, force='scene', process=False)
    g = scene.graph

    def node_path(node):
        p = [node]
        while True:
            try:
                parent = g.transforms.parents[p[-1]]
            except KeyError:
                break
            if parent is None or parent == g.base_frame:
                break
            p.append(parent)
        return '/'.join(reversed(p))

    out = {}
    for node in g.nodes_geometry:
        p = node_path(node)
        if any(k in p for k in keys):
            T, name = g[node]
            m = scene.geometry[name]
            out[p] = (np.asarray(trimesh.transformations.transform_points(m.vertices, T), dtype=np.float64), np.asarray(m.faces))
    return out


class Body:
    """this body's elements by name, in atlas coordinates"""

    def __init__(self, groups, load_elements):
        self.items = collections.defaultdict(list)
        for items in groups.values():
            for it in items:
                self.items[it[1]].append(it)
        self.load = load_elements
        self.cache = {}

    def names(self, pattern):
        return sorted(n for n in self.items if pattern.search(n))

    def mesh(self, name):
        if name not in self.cache:
            assert name in self.items, f'BodyParts3D has no element named "{name}"'
            self.cache[name] = self.load(self.items[name])
        return self.cache[name]


# ── lungs ───────────────────────────────────────────────────────────────────────────────────────────────────────
def reference_lobes(ref):
    """1 mm label volume of the reference lungs: 1 RUL, 2 RML, 3 RLL, 4 LUL, 5 LLL"""
    lung = {p: m for p, m in ref.items() if 'VH_M_lungs' in p}
    allv = np.vstack([v for v, _f in lung.values()])
    g = Grid(allv.min(0) - 0.01, allv.max(0) + 0.01, FINE)
    label = np.zeros(g.shape, np.uint8)
    for side in ('VH_M_lungs_R', 'VH_M_lungs_L'):
        # the segment patches close into a solid only together with the hilum patches
        shell = rasterize(g, [m for p, m in lung.items() if side in p])
        sol = solid(shell, 3)
        near_out = ndi.binary_dilation(~sol, iterations=2)
        seeds = np.zeros(g.shape, np.int32)
        for lab, _id, _label, sk, lk, _b, _n in LOBES:
            if sk != side:
                continue
            patch = rasterize(g, [m for p, m in lung.items() if sk in p and lk in p and 'hilum' not in p])
            seeds[patch & near_out & (seeds == 0)] = lab          # the outer surface of each lobe
        fissure = ndi.binary_dilation(shell & ~near_out, iterations=1)   # patches inside the lung = fissures
        ws = watershed(np.zeros(g.shape, np.uint8), markers=seeds, mask=(sol & ~fissure) | (seeds > 0))
        idx = ndi.distance_transform_edt(ws == 0, return_distances=False, return_indices=True)
        full = ws[idx[0], idx[1], idx[2]]
        label[sol] = full[sol]
    return label, g


def pleural_space(body):
    """the space enclosed by this body's chest wall and diaphragm, minus the mediastinum; split left / right"""
    g = Grid([-0.17, 1.02, -0.14], [0.17, 1.50, 0.14], COARSE)
    wall_names, med_names = body.names(WALL), body.names(MEDIASTINUM)
    W = rasterize(g, [body.mesh(n) for n in wall_names], spacing=0.0009)
    M = solid(rasterize(g, [body.mesh(n) for n in med_names], spacing=0.0009), 1)
    X, Y, Z = g.mesh()
    # the thoracic inlet: the plane of the two first ribs closes the top
    pts = np.vstack([body.mesh('left first rib')[0], body.mesh('right first rib')[0]])
    c = pts.mean(0)
    n = np.linalg.svd(pts - c)[2][2]
    n = n if n[1] > 0 else -n
    above = ((X - c[0]) * n[0] + (Y - c[1]) * n[1] + (Z - c[2]) * n[2]) > 0.004
    hard = ndi.binary_dilation(W | M, iterations=1)             # tissue: chest wall, diaphragm, mediastinum
    block = hard | above
    # the upper surface of the diaphragm over each (x, z) column: nothing of a lung lies below it
    D = rasterize(g, [body.mesh('diaphragm')], spacing=0.0009)
    ys = g.lo[1] + (np.arange(g.shape[1]) + 0.5) * g.h
    dome = np.where(D.any(axis=1), ys[g.shape[1] - 1 - np.argmax(D[:, ::-1, :], axis=1)], -np.inf)
    # enclosure test (robust to the small gaps between ribs, unlike a flood fill): a free voxel is inside the chest
    # when a ray from it meets the wall along all six axes and in at least 24 of the 26 grid directions
    count = np.zeros(g.shape, np.uint8)
    axes_ok = np.ones(g.shape, bool)
    for d in [(i, j, k) for i in (-1, 0, 1) for j in (-1, 0, 1) for k in (-1, 0, 1) if (i, j, k) != (0, 0, 0)]:
        hit = np.zeros(g.shape, bool)
        cur = block
        for _ in range(150):
            cur = np.roll(cur, shift=[-d[0], -d[1], -d[2]], axis=(0, 1, 2))
            for a, s in enumerate(d):                 # what np.roll wraps round is not real
                sl = [slice(None)] * 3
                if s > 0:
                    sl[a] = slice(-1, None)
                    cur[tuple(sl)] = False
                elif s < 0:
                    sl[a] = slice(0, 1)
                    cur[tuple(sl)] = False
            hit |= cur
        count += hit
        if sum(abs(x) for x in d) == 1:
            axes_ok &= hit
    cav = largest(~block & axes_ok & (count >= 24))
    # fat, pericardium and lymph nodes are not modelled: close the gaps between the mediastinal structures
    Mc = ndi.binary_closing(np.pad(M, 8), structure=ball(MED_CLOSE))[8:-8, 8:-8, 8:-8] if MED_CLOSE else M
    cav &= ~Mc
    return g, {'R': cav & (X < 0), 'L': cav & (X > 0)}, {'block': block, 'hard': hard, 'dome': dome}, len(wall_names), len(med_names)


def rotation(r):
    cx, cy, cz = np.cos(r)
    sx, sy, sz = np.sin(r)
    return (np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
            @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]))


def fit_lungs(ref, body, log=print):
    HL, hg = reference_lobes(ref)
    log('reference lobes (cm3):', {LOBES[i - 1][1]: int((HL == i).sum() * FINE ** 3 * 1e6) for i in range(1, 6)})
    bg, side, tissue, n_wall, n_med = pleural_space(body)
    block = tissue['block']
    log(f'chest wall: {n_wall} elements; mediastinum: {n_med} elements; pleural space (cm3):',
        {s: int(m.sum() * COARSE ** 3 * 1e6) for s, m in side.items()})
    # this body's own segmental bronchi, by lobe. BodyParts3D is not fully consistent with itself: the first
    # centimetres of each segmental bronchus lie in the hilum, and part of the right lateral basal bronchus runs
    # below its own diaphragm. Only the points inside the pleural space steer the fit; all are counted in the report.
    near_space = ndi.binary_dilation(side['R'] | side['L'], iterations=2)

    def in_space(P):
        ijk = np.clip(bg.index(P), 0, np.array(bg.shape) - 1)
        return near_space[ijk[:, 0], ijk[:, 1], ijk[:, 2]]

    bron, bron_fit = {}, {}
    for lab, _id, _label, _sk, _lk, segs, _n in LOBES:
        names = [s + (' bronchial tree' if 'lingular' in s else ' segmental bronchial tree') for s in segs]
        bron[lab] = np.vstack([body.mesh(n)[0] for n in names])
        bron_fit[lab] = bron[lab][in_space(bron[lab])]

    def ref_label_at(P, A, t):
        q = (np.linalg.inv(A) @ (P - t).T).T
        ijk = np.floor((q - hg.lo) / hg.h).astype(int)
        ok = np.all((ijk >= 0) & (ijk < np.array(hg.shape)), axis=1)
        out = np.zeros(len(P), np.uint8)
        out[ok] = HL[ijk[ok, 0], ijk[ok, 1], ijk[ok, 2]]
        return out

    # ── 3. affine fit of each lung (on 4 mm grids) ──
    fits = {}
    for s, labs in (('R', (1, 2, 3)), ('L', (4, 5))):
        tgt = side[s][::2, ::2, ::2].astype(np.float32)
        hm = np.isin(HL, labs)
        hmf = ndi.zoom(hm.astype(np.float32), 0.5, order=1)
        ii, jj = np.argwhere(hm), np.argwhere(side[s])
        hc, hs = hg.lo + (ii.mean(0) + 0.5) * hg.h, ii.std(0) * hg.h
        bc, bs = bg.lo + (jj.mean(0) + 0.5) * bg.h, jj.std(0) * bg.h

        def transform(p):
            A = rotation(p[6:9]) @ np.diag(p[3:6])
            return A, hc + p[0:3] - A @ hc                       # q = A (x - hc) + hc + t

        def score(p):
            A, t = transform(p)
            Ai = np.linalg.inv(A)
            L = ndi.affine_transform(hmf, Ai * (2 * bg.h) / (2 * hg.h),
                                     offset=(Ai @ (bg.lo + bg.h - t) - hg.lo) / (2 * hg.h) - 0.5,
                                     output_shape=tgt.shape, order=1, mode='constant', cval=0)
            dice = 2 * float((L * tgt).sum()) / (float(L.sum() + tgt.sum()) + 1e-9)
            good = float(np.mean([np.mean(ref_label_at(bron_fit[l], A, t) == l) for l in labs]))
            return dice, good

        def cost(p):
            if np.any(p[3:6] < 0.7) or np.any(p[3:6] > 1.5) or np.any(np.abs(p[6:9]) > 0.35):
                return 10.0
            dice, good = score(p)
            return -(dice + 0.5 * good)

        p = np.concatenate([bc - hc, np.clip(bs / hs, 0.75, 1.45), [0, 0, 0]])   # start: same centre and spread
        for _ in range(2):
            p = optimize.minimize(cost, p, method='Powell', options={'xtol': 1e-3, 'ftol': 1e-4, 'maxfev': 3000}).x
        A, t = transform(p)
        dice, good = score(p)
        fits[s] = {'A': A, 't': t, 'dice': dice, 'scale': p[3:6], 'rotationDeg': np.degrees(p[6:9])}
        log(f'{s} lung fit: overlap (Dice) {dice:.3f}, scale x/y/z {np.round(p[3:6], 3)}, rotation deg {np.round(np.degrees(p[6:9]), 1)}')

    # ── 4. conform to this body at 1 mm ──
    both = side['R'] | side['L']
    jj = np.argwhere(both)
    lo_i, hi_i = np.maximum(jj.min(0) - 3, 0), np.minimum(jj.max(0) + 4, np.array(bg.shape))
    crop = tuple(slice(a, b) for a, b in zip(lo_i, hi_i))
    flo = bg.lo + lo_i * bg.h
    fshape = tuple(int(2 * (b - a)) for a, b in zip(lo_i, hi_i))

    def upsample(mask):
        m = mask[crop].astype(np.float32).repeat(2, 0).repeat(2, 1).repeat(2, 2)
        return ndi.gaussian_filter(m, 1.0) > 0.5

    wall_fine = upsample(block)
    hard_fine = upsample(tissue['hard'])

    def own_airways(labs):
        """this body's segmental bronchi of one lung where they run through free space above the diaphragm: the
        lung must enclose them (a few tips reach past the fitted lung, mostly at the apex)"""
        P = np.vstack([bron[l] for l in labs])
        cx = np.clip(np.floor((P[:, [0, 2]] - bg.lo[[0, 2]]) / bg.h).astype(int), 0, [bg.shape[0] - 1, bg.shape[2] - 1])
        P = P[P[:, 1] > tissue['dome'][cx[:, 0], cx[:, 1]] + 0.004]
        ijk = np.floor((P - flo) / FINE).astype(int)
        ijk = ijk[np.all((ijk >= 0) & (ijk < np.array(fshape)), axis=1)]
        m = np.zeros(fshape, bool)
        m[ijk[:, 0], ijk[:, 1], ijk[:, 2]] = True
        return ndi.binary_dilation(m, structure=ball(4)) & ~hard_fine

    labels = np.zeros(fshape, np.uint8)
    report = {}
    for s, labs in (('R', (1, 2, 3)), ('L', (4, 5))):
        A, t = fits[s]['A'], fits[s]['t']
        Ai = np.linalg.inv(A)
        aff = ndi.affine_transform(np.where(np.isin(HL, labs), HL, 0), Ai * FINE / hg.h,
                                   offset=(Ai @ (flo + 0.5 * FINE - t) - hg.lo) / hg.h - 0.5,
                                   output_shape=fshape, order=0, mode='constant', cval=0)
        space = upsample(side[s])
        dist, idx = ndi.distance_transform_edt(aff == 0, sampling=FINE, return_indices=True)
        lung = space & (dist <= GROW)
        lung = ndi.binary_opening(lung, structure=ball(2))               # no sheets thinner than ~4 mm
        sleeves = own_airways(labs) & ~lung
        lung = largest(ndi.binary_closing(lung | sleeves, structure=ball(2)) & ~hard_fine)
        lab = aff[idx[0], idx[1], idx[2]]
        lab[~lung] = 0
        for l in labs:                                                   # one piece per lobe
            m = lab == l
            lab[m & ~largest(m)] = 0
        idx = ndi.distance_transform_edt(lab == 0, return_distances=False, return_indices=True)
        lab = np.where(lung, lab[idx[0], idx[1], idx[2]], 0).astype(np.uint8)
        labels[lung] = lab[lung]
        fitted = aff > 0
        report[s] = {
            'fittedCm3': round(float(fitted.sum()) * FINE ** 3 * 1e6),
            'cutCm3': round(float((fitted & ~lung).sum()) * FINE ** 3 * 1e6),      # passed through wall / heart: removed
            'grownCm3': round(float((lung & ~fitted).sum()) * FINE ** 3 * 1e6),    # added to meet the wall
            'addedAroundOwnBronchiCm3': round(float((sleeves & lung).sum()) * FINE ** 3 * 1e6, 1),
            'finalCm3': round(float(lung.sum()) * FINE ** 3 * 1e6),
        }
        log(f'{s} lung conformed:', report[s])
    assert not (labels > 0)[hard_fine].any(), 'a lung voxel lies in the chest wall, the diaphragm or the mediastinum'

    def label_at(P):
        ijk = np.floor((P - flo) / FINE).astype(int)
        ok = np.all((ijk >= 0) & (ijk < np.array(fshape)), axis=1)
        out = np.zeros(len(P), np.uint8)
        out[ok] = labels[ijk[ok, 0], ijk[ok, 1], ijk[ok, 2]]
        return out

    # where the lower border of each lung lies against this body's ribs (a check against the textbook surface
    # markings: about the 6th rib in the midclavicular line, the 8th in the midaxillary line, the 10th at the back)
    def rib_heights(side_name, pick):
        out = {}
        for i, o in enumerate(ORDINAL, 1):
            names = [n for n in (f'{side_name} {o} rib', f'{side_name} {o} costal cartilage') if n in body.items]
            v = np.vstack([body.mesh(n)[0] for n in names])
            if pick(v).sum() > 3:
                out[i] = float(v[pick(v)][:, 1].mean())
        return out

    for s, side_name, sgn, labs in (('R', 'right', -1, (1, 2, 3)), ('L', 'left', 1, (4, 5))):
        P = flo + (np.argwhere(np.isin(labels, labs)) + 0.5) * FINE
        border = {}
        for line, lung_sel, rib_sel in (
                ('midclavicular', (np.abs(P[:, 0] - sgn * 0.085) < 0.004) & (P[:, 2] > 0.02),
                 lambda v: (np.abs(v[:, 0] - sgn * 0.085) < 0.008) & (v[:, 2] > 0.02)),
                ('midaxillary', (np.abs(P[:, 2]) < 0.004) & (sgn * P[:, 0] > 0.09),
                 lambda v: (np.abs(v[:, 2]) < 0.008) & (sgn * v[:, 0] > 0.09)),
                ('scapular', (np.abs(P[:, 0] - sgn * 0.07) < 0.004) & (P[:, 2] < -0.04),
                 lambda v: (np.abs(v[:, 0] - sgn * 0.07) < 0.008) & (v[:, 2] < -0.04))):
            y = float(P[lung_sel][:, 1].min())
            ribs = rib_heights(side_name, rib_sel)
            above = [k for k, ry in ribs.items() if ry >= y]
            border[line] = max(above) if above else 0          # the lowest rib above the border: the border lies just below it
        report[s]['lowerBorderBelowRib'] = border
        log(f'{s} lung lower border lies below rib:', border)

    parts = []
    for lab, pid, label, sk, lk, segs, budget in LOBES:
        s = 'R' if lab <= 3 else 'L'
        others = (labels > 0) & (labels != lab)
        m = (labels == lab) & ~ndi.binary_dilation(others, iterations=1)          # a 2 mm fissure between lobes
        vol = ndi.gaussian_filter(np.pad(m, 3).astype(np.float32), 1.2)
        v, f, _n, _val = measure.marching_cubes(vol, 0.5)
        v = flo + (v - 3 + 0.5) * FINE
        raw = len(f)
        v, f = simplify(v, f[:, ::-1], budget)
        mesh = trimesh.Trimesh(v, f, process=False)
        if mesh.volume < 0:
            mesh.invert()
        got = label_at(bron[lab])
        fit = fits[s]
        extra = {
            'sourceTriangles': raw,
            'volumeCm3': round(float((labels == lab).sum()) * FINE ** 3 * 1e6),
            'fit': {
                'method': 'affine fit into this body\'s pleural space, then conformed to the chest wall, diaphragm and mediastinum',
                'overlapDice': round(fit['dice'], 3),
                'scale': [round(float(x), 3) for x in fit['scale']],
                'rotationDeg': [round(float(x), 1) for x in fit['rotationDeg']],
                'ownSegmentalBronchiInThisLobe': round(float(np.mean(got == lab)), 3),
                'ownSegmentalBronchiInAnotherLobe': round(float(np.mean((got != lab) & (got > 0))), 3),
                'ownSegmentalBronchiOutsidePleuralSpace': round(float(np.mean(~in_space(bron[lab]))), 3),
                'lung': report[s],
            },
        }
        log(f'{pid:18s} {extra["volumeCm3"]:5d} cm3, own segmental bronchi inside {extra["fit"]["ownSegmentalBronchiInThisLobe"]:.3f},'
            f' in another lobe {extra["fit"]["ownSegmentalBronchiInAnotherLobe"]:.3f},'
            f' outside the pleural space (hilum / below the diaphragm) {extra["fit"]["ownSegmentalBronchiOutsidePleuralSpace"]:.3f}')
        names = sorted(p.split('/')[-1] for p in ref if sk in p and lk in p)
        parts.append(('respiratory', pid, label, mesh, names, extra))
    return parts, {'labels': labels, 'lo': flo, 'h': FINE}


# ── spinal cord ─────────────────────────────────────────────────────────────────────────────────────────────────
def foramen(v, f, axis):
    """centre and equivalent diameter of the vertebral foramen: the hole seen when looking along the spine"""
    c = v.mean(0)
    best = None
    ex = np.array([1.0, 0, 0])
    for tilt in (0, -10, 10, -20, 20, -30, 30):               # degrees about the left-right axis, if the hole is hidden
        a = np.radians(tilt)
        R = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
        T = R @ axis
        e1 = ex - (ex @ T) * T
        e1 /= np.linalg.norm(e1)
        e2 = np.cross(T, e1)
        P = surface_points(v, f, 0.0005) - c
        q = np.stack([P @ e1, P @ e2, P @ T], axis=1)
        lo = q[:, :2].min(0) - 0.004
        ij = np.floor((q[:, :2] - lo) / 0.001).astype(int)
        occ = np.zeros(tuple(ij.max(0) + 5), bool)
        occ[ij[:, 0], ij[:, 1]] = True
        occ = ndi.binary_closing(occ, iterations=1)
        holes, n = ndi.label(ndi.binary_fill_holes(occ) & ~occ)
        for k in range(1, n + 1):
            h = np.argwhere(holes == k)
            cen = lo + (h.mean(0) + 0.5) * 0.001
            if abs(cen[0]) > 0.012:                            # transverse foramina are off the midline
                continue
            if best is None or len(h) > best[0]:
                ring = np.linalg.norm(q[:, :2] - cen, axis=1) < np.sqrt(len(h) * 1e-6 / np.pi) + 0.004
                best = (len(h), c + cen[0] * e1 + cen[1] * e2 + np.median(q[ring, 2]) * T, 2 * np.sqrt(len(h) * 1e-6 / np.pi))
        if best is not None and best[0] > 60:
            break
    assert best is not None, 'no vertebral foramen found'
    return best[1], best[2]


def canal(meshes):
    cents = np.array([v.mean(0) for v, _f in meshes])
    centres, diam = [], []
    for k, (v, f) in enumerate(meshes):
        up = cents[max(k - 1, 0)] - cents[min(k + 1, len(meshes) - 1)]
        c, d = foramen(v, f, up / np.linalg.norm(up))
        centres.append(c)
        diam.append(d)
    return np.array(centres), np.array(diam)


class Centreline:
    """a smooth curve through the canal centres, parameterised by vertebral level (0 = top landmark)"""

    def __init__(self, pts):
        self.n = len(pts)
        self.f = PchipInterpolator(np.arange(self.n), pts, axis=0)
        self.df = self.f.derivative()
        self.us = np.linspace(-0.5, self.n - 0.5, 40 * self.n + 1)
        self.samples = self.at(self.us)

    def at(self, u):
        u = np.asarray(u, float)
        uc = np.clip(u, 0, self.n - 1)
        return self.f(uc) + (u - uc)[..., None] * self.df(uc)             # straight beyond the ends

    def frame(self, u):
        T = self.df(np.clip(u, 0, self.n - 1))
        T /= np.linalg.norm(T, axis=1, keepdims=True)
        ex = np.array([1.0, 0, 0])
        N1 = ex - (T @ ex)[:, None] * T
        N1 /= np.linalg.norm(N1, axis=1, keepdims=True)
        return T, N1, np.cross(T, N1)

    def project(self, P):
        from scipy.spatial import cKDTree
        _d, i = cKDTree(self.samples).query(P)
        return self.us[i]


def fit_spinal_cord(ref, body, log=print):
    segs = sorted((p, m) for p, m in ref.items() if 'VH_M_spinal_cord/' in p)
    V = np.vstack([v for _p, (v, _f) in segs])
    off, F = 0, []
    for _p, (v, f) in segs:
        F.append(f + off)
        off += len(v)
    F = np.vstack(F)
    ref_vert = [next(m for p, m in ref.items() if p.endswith('VH_M_' + r)) for _b, r in LEVELS]
    own_vert = [body.mesh(b) for b, _r in LEVELS]
    rc, rd = canal(ref_vert)
    oc, od = canal(own_vert)
    # The landmarks along the canal: the upper end of the cord, then the foramen centres C2 … L3. C1 is not used:
    # its ring also holds the dens, so its centre is not where the cord runs. In this body the model of the medulla
    # oblongata reaches down into the atlas; the cord's upper end is placed just inside its lower end (so the two
    # join without a gap), at the height the cervical proportions give.
    top_ref = V[V[:, 1] > V[:, 1].max() - 0.0015].mean(0)
    med = body.mesh('medulla oblongata')[0]
    cervical = (oc[1, 1] - oc[6, 1]) / (rc[1, 1] - rc[6, 1])
    y_top = max(oc[1, 1] + cervical * (top_ref[1] - rc[1, 1]), med[:, 1].min() + 0.003)
    top_own = med[np.abs(med[:, 1] - y_top) < 0.002].mean(0)
    top_own[1] = y_top
    ref_pts, own_pts = np.vstack([top_ref, rc[1:]]), np.vstack([top_own, oc[1:]])
    # distance to this body's vertebrae (1 mm): used to centre the cord front-to-back and to check it afterwards
    allv = np.vstack([v for v, _f in own_vert])
    g = Grid(allv.min(0) - 0.01, allv.max(0) + 0.01, 0.001)
    bone = rasterize(g, own_vert, spacing=0.0005)
    dist = ndi.distance_transform_edt(~bone, sampling=g.h)

    def clearance_at(P):
        ijk = np.clip(g.index(P), 0, np.array(g.shape) - 1)
        return dist[ijk[:, 0], ijk[:, 1], ijk[:, 2]]

    _T, _N1, N2 = Centreline(own_pts).frame(np.arange(len(own_pts), dtype=float))
    for k in range(1, len(own_pts)):                 # the point of the canal farthest from bone, within 4 mm
        steps = np.arange(-0.004, 0.0041, 0.0005)
        cl = clearance_at(own_pts[k] + steps[:, None] * N2[k])
        own_pts[k] = own_pts[k] + steps[int(np.argmax(cl - 0.05 * np.abs(steps)))] * N2[k]
    assert np.all(np.diff(ref_pts[:, 1]) < 0) and np.all(np.diff(own_pts[:, 1]) < 0), 'canal landmarks are not in order'
    cr, co = Centreline(ref_pts), Centreline(own_pts)
    u = cr.project(V)
    Tr, N1r, N2r = cr.frame(u)
    To, N1o, N2o = co.frame(u)
    d = V - cr.at(u)
    a, b, c = np.sum(d * N1r, 1), np.sum(d * N2r, 1), np.sum(d * Tr, 1)
    # the reference cord lies against the wall of its own canal in places; here it is centred in this body's canal:
    # each cross-section keeps its shape, and its centre is put on the line through the foramen centres
    ks = np.arange(len(ref_pts))
    ca = np.array([a[np.abs(u - k) < 0.3].mean() if (np.abs(u - k) < 0.3).any() else 0.0 for k in ks])
    cb = np.array([b[np.abs(u - k) < 0.3].mean() if (np.abs(u - k) < 0.3).any() else 0.0 for k in ks])
    ca[0] = cb[0] = 0.0
    a, b = a - np.interp(u, ks, ca), b - np.interp(u, ks, cb)
    # landmark k is vertebra k + 1 (k = 1 is C2); the cross-section is scaled by the width of the canal
    ratio = np.concatenate([[1.0], np.clip(ndi.uniform_filter1d((od / rd)[1:], 3, mode='nearest'), 0.85, 1.15)])
    base = co.at(u) + c[:, None] * To
    for _ in range(12):                              # where the cord would still touch bone, narrow it there (5 % a step)
        s = np.interp(u, ks, ratio)[:, None]
        out = base + s * (a[:, None] * N1o + b[:, None] * N2o)
        clearance = clearance_at(out)
        tight = [k for k in ks if (np.abs(u - k) < 0.75).any() and clearance[np.abs(u - k) < 0.75].min() < 0.0008]
        if not tight:
            break
        ratio[tight] *= 0.95

    # how far the cord's centre sits from the canal centre at each level, and the level of its lower end
    offs = []
    for k in range(1, len(own_pts)):
        sel = np.abs(u - k) < 0.25
        if sel.any():
            offs.append(float(np.linalg.norm((out[sel].mean(0) - own_pts[k])[[0, 2]])))
    u_end = float(u.max())                                       # landmark index of the lower end; index k = LEVEL k + 1
    lo_k = int(np.floor(u_end))
    conus = (LEVEL_NAME[int(round(u_end))] if abs(u_end - round(u_end)) < 0.3 else f'{LEVEL_NAME[lo_k]}–{LEVEL_NAME[lo_k + 1]}')
    overlap_top = float(y_top - med[:, 1].min())
    raw = int(len(F))
    out, F = simplify(out, F, 9000)
    mesh = trimesh.Trimesh(out, F, process=False)
    extra = {
        'sourceTriangles': raw,
        'lengthCm': round(float(np.linalg.norm(np.diff(co.at(np.linspace(u.min(), u.max(), 400)), axis=0), axis=1).sum()) * 100, 1),
        'fit': {
            'method': 'carried level by level (C2–L3) from the reference vertebral canal into this body\'s canal and '
                      'centred in it; upper end placed inside the lower end of this body\'s medulla oblongata',
            'lowerEndAtVertebra': conus,
            'upperEndInsideMedullaMm': round(overlap_top * 1000, 1),
            'minClearanceFromBoneMm': round(float(clearance.min()) * 1000, 1),
            'verticesTouchingBone': int((clearance < 0.0005).sum()),
            'maxOffsetFromCanalCentreMm': round(max(offs) * 1000, 1),
            'crossSectionScaleByLevel': [round(float(x), 2) for x in ratio],
        },
    }
    log('spinal cord:', {k: v for k, v in extra['fit'].items() if k != 'method'}, 'length cm', extra['lengthCm'],
        'y', round(float(out[:, 1].min()), 3), '–', round(float(out[:, 1].max()), 3))
    names = [p.split('/')[-1] for p, _m in segs]
    return ('nervous', 'spinal-cord', 'Spinal cord', mesh, names, extra)


def fitted_parts(reference_path, groups, load_elements, log=print):
    ref = load_reference(reference_path, ('VH_M_lungs', 'VH_M_spinal_cord', 'VH_M_vertebral_column/VH_M_vertebra/'))
    body = Body(groups, load_elements)
    lobes, _vol = fit_lungs(ref, body, log)
    for part in lobes:
        yield part
    yield fit_spinal_cord(ref, body, log)

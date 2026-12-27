import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AHA17, WALL_LEADS, wallOf } from '@/lib/anatomy/aha17';
import { CONDUCTION_IDS, CORONARY_IDS, structureCategory } from '@/lib/anatomy/categories';
import { LABEL_SETS } from '@/lib/anatomy/labelSets';
import { LANDMARKS, LANDMARK_BY_ID, PROFILE_TERRITORY, TERRITORY_STRUCTURES, type V3 } from '@/lib/anatomy/landmarks';
import { VENT_PATTERNS, ventPatternKey } from '@/lib/anatomy/activation';
import { ECG_PROFILES, QRS_TEMPLATES } from '@/lib/ecg/profiles';

describe('AHA 17-segment model', () => {
  it('numbers segments 1–17 exactly once', () => {
    expect(AHA17.map((s) => s.n).sort((a, b) => a - b)).toEqual(Array.from({ length: 17 }, (_, i) => i + 1));
  });

  it('assigns 7 segments to the LAD, 5 to the RCA and 5 to the LCx (Cerqueira 2002)', () => {
    const count = (t: string) => AHA17.filter((s) => s.territory === t).length;
    expect([count('LAD'), count('RCA'), count('LCx')]).toEqual([7, 5, 5]);
  });

  it('covers a full 360° in each ring', () => {
    for (const level of ['basal', 'mid', 'apical'] as const) {
      const span = AHA17.filter((s) => s.level === level).reduce((sum, s) => sum + (s.a1 - s.a0), 0);
      expect(span).toBe(360);
    }
  });

  it('links every segment to the ECG leads facing its wall', () => {
    for (const seg of AHA17) expect(WALL_LEADS[wallOf(seg)], seg.name).toBeDefined();
  });
});

describe('structure catalogue', () => {
  it('keeps coronary and conduction structures separate and categorised', () => {
    expect(CORONARY_IDS.filter((id) => CONDUCTION_IDS.includes(id))).toEqual([]);
    for (const id of CORONARY_IDS) expect(structureCategory(id)).toBe('coronary');
    for (const id of CONDUCTION_IDS) expect(structureCategory(id)).toBe('conduction');
    expect(structureCategory('left-ventricle')).toBe('anatomy');
  });

  it('has a unique 3D landmark for every coronary and conduction structure', () => {
    expect(new Set(LANDMARKS.map((l) => l.id)).size).toBe(LANDMARKS.length);
    for (const id of [...CORONARY_IDS, ...CONDUCTION_IDS]) expect(LANDMARK_BY_ID[id], id).toBeDefined();
  });

  it('only uses coronary structures for perfusion territories, and real rhythms for culprit lesions', () => {
    for (const ids of Object.values(TERRITORY_STRUCTURES)) for (const id of ids) expect(CORONARY_IDS).toContain(id);
    for (const profile of Object.keys(PROFILE_TERRITORY)) expect(ECG_PROFILES[profile], profile).toBeDefined();
  });
});

/**
 * The cut specimen (public/models/heart_open.glb), in the model frame: +x patient's left, −y anterior, +z superior.
 * It shows two semilunar valves. The one seen from the front sits in the root of the pulmonary trunk, above the opened
 * right ventricular outflow tract: the pulmonary valve. The aortic valve is behind it, beside the anterior mitral
 * leaflet (Gray's Anatomy; Moore, Clinically Oriented Anatomy: the pulmonary valve is the most anterior valve, and the
 * aortic valve is in fibrous continuity with the mitral valve).
 */
describe('sectioned view: semilunar valves and atrial septum', () => {
  const section = (id: string): V3 => {
    const p = LANDMARK_BY_ID[id]?.section;
    if (!p) throw new Error(`${id} has no sectioned-view anchor`);
    return p;
  };
  const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  /** Shortest distance from a point to a path of straight pieces */
  const distToPath = (p: V3, pts: V3[]) => {
    let best = Infinity;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ab: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const len2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / len2));
      best = Math.min(best, dist(p, [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t]));
    }
    return best;
  };

  it('puts the pulmonary valve in front of the aortic valve, and the aortic valve next to the mitral valve', () => {
    const pv = section('pulmonary-valve'), av = section('aortic-valve'), mv = section('mitral-valve');
    // −y is anterior: the pulmonary valve is the most anterior valve of the heart
    expect(pv[1]).toBeLessThan(av[1] - 0.1);
    // the valve at the root of the pulmonary trunk, not a point further up the trunk's wall
    expect(pv[2]).toBeLessThan(section('pulmonary-trunk')[2] - 0.2);
    expect(dist(av, mv)).toBeLessThan(dist(pv, mv));
    expect(dist(av, mv)).toBeLessThan(0.3);
    expect(dist(av, pv)).toBeGreaterThan(0.15);
  });

  it('tags both semilunar valves in the sectioned view', () => {
    expect(LABEL_SETS.sectioned).toContain('pulmonary-valve');
    expect(LABEL_SETS.sectioned).toContain('aortic-valve');
  });

  it('puts the atrial septum and the fossa ovalis on the septal wall of the right atrium, behind the aortic root', () => {
    const ao = section('ascending-aorta'), ra = section('right-atrium'), la = section('left-atrium');
    for (const id of ['interatrial-septum', 'fossa-ovalis']) {
      const p = section(id);
      expect(p[1], id).toBeGreaterThan(ao[1] + 0.3); // well behind the front of the aorta
      expect(p[0], id).toBeGreaterThan(ra[0]); // between the two atria, on the right atrium's side
      expect(p[0], id).toBeLessThan(la[0]);
      expect(p[0], id).toBeLessThan(0);
    }
    // the fossa ovalis is the lower part of the septum
    expect(section('fossa-ovalis')[2]).toBeLessThan(section('interatrial-septum')[2]);
  });

  it('sends ejected blood through the right valve: red through the aortic valve, blue past the pulmonary valve', () => {
    const source = readFileSync(join(__dirname, '../src/components/scene/FlowParticles.tsx'), 'utf8');
    const streams = Array.from(source.matchAll(/\{ pts: (\[\[.*?\]\]), color: (OXY|DEOXY), valve: 'semilunar'/g))
      .map((m) => ({ pts: JSON.parse(m[1]) as V3[], color: m[2] }));
    expect(streams.map((s) => s.color).sort()).toEqual(['DEOXY', 'OXY']);
    const red = streams.find((s) => s.color === 'OXY')!.pts;
    const blue = streams.find((s) => s.color === 'DEOXY')!.pts;
    const pv = section('pulmonary-valve'), av = section('aortic-valve');

    // left ventricle → aortic valve → aorta, never through the pulmonary valve at the front
    expect(dist(red[0], section('left-ventricle'))).toBeLessThan(0.25);
    expect(distToPath(av, red)).toBeLessThan(0.03);
    expect(distToPath(pv, red)).toBeGreaterThan(0.1);
    expect(dist(red[red.length - 1], section('aortic-arch'))).toBeLessThan(dist(red[red.length - 1], section('pulmonary-trunk')));

    // right ventricle → pulmonary valve → pulmonary trunk
    expect(dist(blue[0], section('right-ventricle'))).toBeLessThan(0.25);
    expect(distToPath(pv, blue)).toBeLessThan(distToPath(av, blue));
    expect(dist(blue[blue.length - 1], section('pulmonary-trunk'))).toBeLessThan(dist(blue[blue.length - 1], section('aortic-arch')));
  });
});

describe('activation map patterns', () => {
  it('has an activation pattern for every conducted QRS type', () => {
    const conductions = Object.values(QRS_TEMPLATES).map((q) => q.conduction ?? 'normal');
    for (const c of conductions) if (c !== 'ectopic') expect(ventPatternKey(c, 'conducted')).toBe(c);
  });

  it('falls back sensibly: torsades has no map, unknown ectopy maps as a PVC, unknown conduction as normal', () => {
    expect(ventPatternKey('ectopic', 'torsades')).toBeNull();
    expect(ventPatternKey('ectopic', 'mystery')).toBe('pvc');
    expect(ventPatternKey('mystery', 'conducted')).toBe('normal');
    expect(VENT_PATTERNS.normal).toBeDefined();
  });
});

import { describe, expect, it } from 'vitest';
import {
  ANGULATION_STEP_DEG, ANGULATION_VISIBLE_DEG, BONE_GEOMETRY, DEFAULT_PARAMS, DESCRIPTION_FIELDS, DISPLACEMENTS, DISPLACEMENT_FRACTION,
  FRACTURE_CASES, FRACTURE_SOURCES, GREENSTICK_MIN_ANGLE_DEG, HANDOVER_ADDS, MAX_ANGULATION_DEG, MODEL_LIMITS, PATTERNS, PATTERNS_BY_SITE,
  PATTERN_CONFUSIONS, PATTERN_INFO, RELATED_PAGES, SHORTENING_UNITS, SITES, SITE_INFO, SITE_LEVEL, SKIN_INFO, TEACHING_BANNER,
  caseHandover, caseTruth, centroid, confusionHint, drawFracture, drawingBounds, geometryDescription, halfWidth, handoverSentence,
  normalizeFracture, obliqueAngleToLongAxisDeg, scoreDescription, shorteningPossible, trueDescription,
  type BoneEnd, type FractureDescription, type FractureParams,
} from '@/systems/skeletal/lib/fractureDescription';
import { PLAN } from '@/systems/skeletal/plan';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const P = (over: Partial<FractureParams>): FractureParams => ({ ...DEFAULT_PARAMS, ...over });
const frag = (p: FractureParams, id: string) => {
  const f = drawFracture(p).fragments.filter((x) => x.id === id)[0];
  if (!f) throw new Error(`no fragment ${id}`);
  return f;
};
const height = (p: FractureParams) => { const b = drawingBounds(drawFracture(p).fragments); return b.maxY - b.minY; };

/** every parameter combination the explore mode can ask for */
function sweep(): FractureParams[] {
  const out: FractureParams[] = [];
  const ends: BoneEnd[] = ['proximal', 'distal'];
  for (const site of SITES) for (const pattern of PATTERNS) for (const displacement of DISPLACEMENTS)
    for (let angulationDeg = 0; angulationDeg <= MAX_ANGULATION_DEG; angulationDeg += ANGULATION_STEP_DEG * 2)
      for (const shortening of [false, true]) for (const articularEnd of ends) out.push({ site, pattern, displacement, angulationDeg, shortening, articularEnd });
  return out;
}

const planIds: Record<string, true> = {};
for (const group of [PLAN.articles, PLAN.tools] as { id: string }[][]) for (const e of group ?? []) planIds[e.id] = true;
const allTexts = (): string[] => [
  HANDOVER_ADDS,
  ...SITES.map((s) => SITE_INFO[s].meaning),
  ...PATTERNS.map((p) => PATTERN_INFO[p].meaning), ...PATTERNS.map((p) => PATTERN_INFO[p].mechanism),
  SKIN_INFO.open.meaning, SKIN_INFO.closed.meaning,
  ...FRACTURE_CASES.map((c) => c.teaching),
];

describe('bone outline', () => {
  it('is a straight shaft that widens smoothly and symmetrically into both ends', () => {
    const g = BONE_GEOMETRY;
    expect(halfWidth(170)).toBe(g.shaftHalfWidth);
    expect(halfWidth(g.top)).toBeCloseTo(g.endHalfWidth, 6);
    expect(halfWidth(g.bottom)).toBeCloseTo(g.endHalfWidth, 6);
    expect(halfWidth(g.top + 12)).toBeCloseTo(halfWidth(g.bottom - 12), 6);
    for (let y = g.top; y < g.top + g.flareLength; y += 4) expect(halfWidth(y)).toBeGreaterThanOrEqual(halfWidth(y + 4));
  });
});

describe('normalizeFracture', () => {
  it('leaves a supported combination alone and reports nothing', () => {
    const p = P({ pattern: 'oblique', displacement: 'partial', angulationDeg: 15, shortening: true });
    expect(normalizeFracture(p)).toEqual({ params: p, notes: [] });
  });
  it('is idempotent over every combination, and always lands on a supported pattern', () => {
    for (const p of sweep()) {
      const once = normalizeFracture(p).params;
      expect(normalizeFracture(once), JSON.stringify(p)).toEqual({ params: once, notes: [] });
      expect(PATTERNS_BY_SITE[once.site]).toContain(once.pattern);
    }
  });
  it('explains every change it makes', () => {
    for (const p of sweep()) {
      const { params, notes } = normalizeFracture(p);
      const changed = JSON.stringify({ ...params, articularEnd: p.articularEnd }) !== JSON.stringify(p);
      expect(notes.length > 0, JSON.stringify(p)).toBe(changed);
    }
  });
  it('keeps a greenstick fracture incomplete: bent, never displaced or shortened', () => {
    const { params, notes } = normalizeFracture(P({ pattern: 'greenstick', displacement: 'complete', angulationDeg: 0, shortening: true }));
    expect(params.displacement).toBe('none');
    expect(params.shortening).toBe(false);
    expect(params.angulationDeg).toBe(GREENSTICK_MIN_ANGLE_DEG);
    expect(notes.length).toBe(3);
  });
  it('allows shortening only when the ends can pass each other', () => {
    expect(shorteningPossible('transverse', 'none', 'shaft')).toBe(false);
    expect(shorteningPossible('transverse', 'partial', 'shaft')).toBe(false);
    expect(shorteningPossible('transverse', 'complete', 'shaft')).toBe(true);
    expect(shorteningPossible('oblique', 'partial', 'shaft')).toBe(true);
    expect(shorteningPossible('spiral', 'none', 'shaft')).toBe(false);
    expect(shorteningPossible('comminuted', 'complete', 'intra-articular')).toBe(false);
    expect(normalizeFracture(P({ displacement: 'partial', shortening: true })).params.shortening).toBe(false);
  });
  it('clamps angulation and removes it where the drawing cannot show it', () => {
    expect(normalizeFracture(P({ angulationDeg: 90 })).params.angulationDeg).toBe(MAX_ANGULATION_DEG);
    expect(normalizeFracture(P({ angulationDeg: -10 })).params.angulationDeg).toBe(0);
    expect(normalizeFracture(P({ angulationDeg: NaN })).params.angulationDeg).toBe(0);
    expect(normalizeFracture(P({ site: 'distal', pattern: 'avulsion', angulationDeg: 20 })).params.angulationDeg).toBe(0);
    expect(normalizeFracture(P({ site: 'intra-articular', pattern: 'oblique', angulationDeg: 20 })).params.angulationDeg).toBe(0);
  });
  it('replaces a pattern the site cannot show', () => {
    expect(normalizeFracture(P({ site: 'proximal', pattern: 'segmental' })).params.pattern).toBe('transverse');
    expect(normalizeFracture(P({ site: 'intra-articular', pattern: 'spiral' })).params.pattern).toBe('oblique');
  });
});

describe('drawFracture', () => {
  it('draws the expected number of fragments for each pattern', () => {
    const count = (o: Partial<FractureParams>) => drawFracture(P(o)).fragments.length;
    expect(count({ pattern: 'transverse' })).toBe(2);
    expect(count({ pattern: 'oblique' })).toBe(2);
    expect(count({ pattern: 'spiral' })).toBe(2);
    expect(count({ pattern: 'comminuted' })).toBe(5);
    expect(count({ pattern: 'segmental' })).toBe(3);
    expect(count({ pattern: 'greenstick', angulationDeg: 15 })).toBe(2);
    expect(count({ site: 'distal', pattern: 'avulsion' })).toBe(2);
    expect(count({ site: 'intra-articular', pattern: 'oblique' })).toBe(2);
    expect(count({ site: 'intra-articular', pattern: 'comminuted' })).toBe(4);
  });
  it('produces finite paths inside its view box for every combination', () => {
    for (const p of sweep()) {
      const d = drawFracture(p);
      const b = drawingBounds(d.fragments);
      const label = JSON.stringify(p);
      for (const f of d.fragments) {
        expect(f.points.length, label).toBeGreaterThanOrEqual(3);
        expect(/^M[-\d. L]+Z$/.test(f.d), `${label} ${f.id}`).toBe(true);
      }
      expect(b.minX, label).toBeGreaterThanOrEqual(d.viewBox.x);
      expect(b.minY, label).toBeGreaterThanOrEqual(d.viewBox.y);
      expect(b.maxX, label).toBeLessThanOrEqual(d.viewBox.x + d.viewBox.width);
      expect(b.maxY, label).toBeLessThanOrEqual(d.viewBox.y + d.viewBox.height);
    }
  });
  it('keeps an undisplaced fracture inside the outline of the intact bone', () => {
    for (const pattern of ['transverse', 'oblique', 'spiral', 'comminuted', 'segmental'] as const) {
      for (const f of drawFracture(P({ pattern })).fragments) for (const pt of f.points) {
        expect(Math.abs(pt.x - BONE_GEOMETRY.centerX), `${pattern} ${f.id}`).toBeLessThanOrEqual(halfWidth(pt.y) + 0.11);
      }
    }
  });
  it('puts the break at the level of the chosen site', () => {
    for (const site of ['proximal', 'shaft', 'distal'] as const) {
      const d = drawFracture(P({ site }));
      expect(d.level).toBe(SITE_LEVEL[site]);
      expect(drawingBounds([frag(P({ site }), 'proximal')]).maxY).toBeCloseTo(SITE_LEVEL[site], -1);
    }
    expect(SITE_LEVEL.proximal).toBeLessThan(SITE_LEVEL.shaft);
    expect(SITE_LEVEL.shaft).toBeLessThan(SITE_LEVEL.distal);
  });
  it('shifts the distal fragment sideways by the displacement step and never moves the proximal one', () => {
    const base = centroid(frag(P({}), 'distal').points);
    const width = BONE_GEOMETRY.shaftHalfWidth * 2;
    for (const displacement of DISPLACEMENTS) {
      const p = P({ displacement });
      expect(centroid(frag(p, 'distal').points).x - base.x).toBeCloseTo(DISPLACEMENT_FRACTION[displacement] * width, 0);
      expect(frag(p, 'proximal').points).toEqual(frag(P({}), 'proximal').points);
    }
    // complete displacement: the broken surfaces no longer meet
    expect(DISPLACEMENT_FRACTION.complete).toBeGreaterThan(1);
    expect(DISPLACEMENT_FRACTION.partial).toBeLessThan(0.5);
  });
  it('makes the bone shorter overall when the fracture is shortened', () => {
    const open = P({ displacement: 'complete' });
    expect(height(open) - height({ ...open, shortening: true })).toBeCloseTo(SHORTENING_UNITS, 0);
    const slanted = P({ pattern: 'oblique', displacement: 'partial' });
    expect(height({ ...slanted, shortening: true })).toBeLessThan(height(slanted));
  });
  it('tilts the distal fragment by the angulation asked for', () => {
    const tilt = (p: FractureParams) => {
      // the direction from the break to the middle of the distal fragment
      const end = centroid(frag(p, 'distal').points), pivot = { x: BONE_GEOMETRY.centerX, y: SITE_LEVEL.shaft };
      return Math.atan2(pivot.x - end.x, end.y - pivot.y) * 180 / Math.PI;
    };
    expect(Math.abs(tilt(P({})))).toBeLessThan(1);
    expect(tilt(P({ angulationDeg: 20 }))).toBeGreaterThan(18);
    expect(tilt(P({ angulationDeg: 20 }))).toBeLessThan(22);
    expect(tilt(P({ angulationDeg: 40 }))).toBeGreaterThan(tilt(P({ angulationDeg: 20 })));
  });
  it('keeps one side of a greenstick fracture joined at the hinge', () => {
    const p = P({ pattern: 'greenstick', angulationDeg: 20 });
    const d = drawFracture(p);
    expect(d.hinge).not.toBeNull();
    const hinge = d.hinge as { x: number; y: number };
    const near = (id: string) => Math.min(...frag(p, id).points.map((pt) => Math.hypot(pt.x - hinge.x, pt.y - hinge.y)));
    expect(near('proximal')).toBeLessThan(0.2);
    expect(near('distal')).toBeLessThan(0.2);
    // the far side opens: the distal fragment's corner there has dropped away from the proximal fragment
    const farCorner = (id: string) => frag(p, id).points.filter((pt) => pt.x > BONE_GEOMETRY.centerX + 8);
    const gap = Math.min(...farCorner('distal').map((pt) => pt.y)) - Math.max(...farCorner('proximal').map((pt) => pt.y));
    expect(gap).toBeGreaterThan(3);
    expect(drawFracture(P({ pattern: 'transverse' })).hinge).toBeNull();
  });
  it('draws an avulsed chip at the chosen end and pulls it away with displacement', () => {
    const at = (site: 'proximal' | 'distal', displacement: FractureParams['displacement']) => centroid(frag(P({ site, pattern: 'avulsion', displacement }), 'chip').points);
    expect(at('distal', 'none').y).toBeGreaterThan(SITE_LEVEL.distal);
    expect(at('proximal', 'none').y).toBeLessThan(SITE_LEVEL.proximal);
    expect(at('distal', 'complete').x).toBeGreaterThan(at('distal', 'partial').x);
    expect(at('distal', 'partial').x).toBeGreaterThan(at('distal', 'none').x);
    // the chip is small next to the bone
    const chip = drawingBounds([frag(P({ site: 'distal', pattern: 'avulsion' }), 'chip')]);
    expect(chip.maxY - chip.minY).toBeLessThan(40);
  });
  it('makes a step in the joint surface for a displaced intra-articular fragment, at the chosen end', () => {
    const y = (end: BoneEnd, displacement: FractureParams['displacement']) => centroid(frag(P({ site: 'intra-articular', pattern: 'oblique', displacement, articularEnd: end }), 'articular-1').points).y;
    expect(y('distal', 'partial')).toBeGreaterThan(y('distal', 'none'));
    expect(y('distal', 'complete')).toBeGreaterThan(y('distal', 'partial'));
    expect(y('proximal', 'complete')).toBeLessThan(y('proximal', 'none'));
    expect(y('proximal', 'none')).toBeLessThan(SITE_LEVEL.proximal);
    expect(y('distal', 'none')).toBeGreaterThan(SITE_LEVEL.distal);
  });
  it('draws a spiral line much longer than an oblique one, and an oblique longer than a transverse', () => {
    const rise = (pattern: FractureParams['pattern']) => {
      const prox = drawingBounds([frag(P({ pattern }), 'proximal')]), dist = drawingBounds([frag(P({ pattern }), 'distal')]);
      return prox.maxY - dist.minY;
    };
    expect(rise('oblique')).toBeGreaterThan(rise('transverse') * 4);
    expect(rise('spiral')).toBeGreaterThan(rise('oblique') * 2);
  });
});

describe('words', () => {
  it('states the slant of the drawn oblique line correctly', () => {
    // measured on the drawing itself: the line climbs `rise` while it crosses the width of the shaft
    const oblique = P({ pattern: 'oblique' });
    const prox = drawingBounds([frag(oblique, 'proximal')]), dist = drawingBounds([frag(oblique, 'distal')]);
    const rise = prox.maxY - dist.minY, width = BONE_GEOMETRY.shaftHalfWidth * 2;
    const toLongAxis = (Math.atan2(width, rise) * 180) / Math.PI;
    expect(obliqueAngleToLongAxisDeg()).toBeCloseTo(toLongAxis, 1);
    expect(toLongAxis).toBeGreaterThan(35);
    expect(toLongAxis).toBeLessThan(45);
    // an oblique line lies 30 degrees or more from the transverse plane (AO/OTA); under 30 it is transverse
    expect(90 - toLongAxis).toBeGreaterThanOrEqual(30);
    expect(geometryDescription(oblique)).toMatch(/about 40 degrees to the long axis/);
    expect(geometryDescription(oblique)).not.toMatch(/50 degrees/);
  });
  it('describes the shapes without giving the answer away', () => {
    const giveaways = /transverse|oblique|spiral|comminut|segmental|greenstick|avuls|intra-articular|displaced|angulat|shortened|\bopen\b|closed/i;
    const seen: Record<string, string> = {};
    for (const p of sweep()) {
      const n = normalizeFracture(p).params;
      const text = geometryDescription(p);
      expect(giveaways.test(text), text).toBe(false);
      expect(text.length).toBeGreaterThan(80);
      // two different drawings never share a description
      const key = JSON.stringify(n);
      if (seen[text]) expect(seen[text], text).toBe(key);
      seen[text] = key;
    }
  });
  it('writes the handover in a fixed order: skin, pattern, place, position', () => {
    const d: FractureDescription = { site: 'shaft', pattern: 'comminuted', displacement: 'complete', angulated: true, shortened: true, skin: 'open' };
    expect(handoverSentence('tibia', d)).toBe('Open comminuted fracture of the shaft of the tibia, completely displaced, angulated, shortened.');
    expect(handoverSentence('tibia', { ...d, pattern: 'transverse', displacement: 'none', angulated: false, shortened: false, skin: 'closed' }))
      .toBe('Closed transverse fracture of the shaft of the tibia, undisplaced.');
    expect(handoverSentence('radius', { ...d, site: 'distal', pattern: 'greenstick', displacement: 'none', shortened: false, skin: 'closed' }))
      .toBe('Closed greenstick fracture of the distal radius, undisplaced, angulated, not shortened.');
    expect(handoverSentence('tibia', { ...d, site: 'intra-articular', pattern: 'oblique', displacement: 'partial', angulated: false, shortened: false, skin: 'closed' }, 'proximal'))
      .toBe('Closed oblique, intra-articular fracture of the proximal tibia, partly displaced, not angulated, not shortened.');
  });
  it('calls a fracture angulated only from the visible threshold up', () => {
    expect(trueDescription(P({ angulationDeg: ANGULATION_VISIBLE_DEG - 1 }), 'closed').angulated).toBe(false);
    expect(trueDescription(P({ angulationDeg: ANGULATION_VISIBLE_DEG }), 'closed').angulated).toBe(true);
    expect(trueDescription(P({ displacement: 'partial', shortening: true }), 'open')).toEqual(
      { site: 'shaft', pattern: 'transverse', displacement: 'partial', angulated: false, shortened: false, skin: 'open' });
  });
  it('has complete, well-formed explanations with links that exist in the module plan', () => {
    for (const p of PATTERNS) {
      const info = PATTERN_INFO[p];
      for (const t of [info.label, info.meaning, info.looks, info.mechanism]) expect(t.trim().length, p).toBeGreaterThan(5);
    }
    for (const t of allTexts()) {
      expect(markupErrors(t), t).toEqual([]);
      expect(refsIn(t).map((r) => r.targetId).filter((id) => !planIds[id]), t).toEqual([]);
    }
    expect(RELATED_PAGES.filter((id) => !planIds[id])).toEqual([]);
    expect(FRACTURE_SOURCES.filter((s) => !SOURCE_BY_ID[s])).toEqual([]);
    expect(TEACHING_BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
    expect(MODEL_LIMITS.length).toBeGreaterThanOrEqual(5);
  });
  it('never gives a drug dose or a treatment instruction', () => {
    const all = allTexts().concat(MODEL_LIMITS).join(' ');
    expect(/\b\d+(\.\d+)?\s?(mg|mcg|micrograms?|g\/kg|mg\/kg|ml|units)\b/i.test(all)).toBe(false);
  });
});

describe('scoreDescription', () => {
  const truth: FractureDescription = { site: 'shaft', pattern: 'spiral', displacement: 'partial', angulated: false, shortened: true, skin: 'closed' };
  it('gives one point per element and full marks for the true description', () => {
    const s = scoreDescription(truth, truth);
    expect(s.total).toBe(DESCRIPTION_FIELDS.length);
    expect(s.correct).toBe(6);
    expect(s.complete).toBe(true);
    expect(s.fields.map((f) => f.field)).toEqual(DESCRIPTION_FIELDS);
  });
  it('marks wrong and missing elements separately, and never counts a missing one as right', () => {
    const s = scoreDescription({ site: 'shaft', pattern: 'oblique', angulated: false, skin: 'open' }, truth);
    expect(s.correct).toBe(2);
    expect(s.complete).toBe(false);
    const by = (f: string) => s.fields.filter((x) => x.field === f)[0];
    expect(by('displacement').answered).toBe(false);
    expect(by('displacement').correct).toBe(false);
    expect(by('displacement').chosenLabel).toBeNull();
    expect(by('shortened').correct).toBe(false);
    expect(by('skin')).toMatchObject({ answered: true, correct: false, chosenLabel: 'Open', correctLabel: 'Closed' });
    expect(by('angulated')).toMatchObject({ correct: true, chosenLabel: 'Not angulated' });
    expect(scoreDescription({}, truth).correct).toBe(0);
  });
  it('adds the separating feature when two similar patterns are mixed up', () => {
    const hint = confusionHint('oblique', 'spiral') as string;
    expect(hint).toBeTruthy();
    expect(confusionHint('spiral', 'oblique')).toBe(hint);
    expect(confusionHint('spiral', 'avulsion')).toBeNull();
    const wrong = scoreDescription({ ...truth, pattern: 'oblique' }, truth).fields[1];
    expect(wrong.explanation).toContain(hint);
    expect(scoreDescription(truth, truth).fields[1].explanation).not.toContain(hint);
    for (const c of PATTERN_CONFUSIONS) expect(c.pair[0]).not.toBe(c.pair[1]);
  });
});

describe('practice cases', () => {
  it('have unique ids and parameters the drawing supports unchanged', () => {
    const ids = FRACTURE_CASES.map((c) => c.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(FRACTURE_CASES.length).toBeGreaterThanOrEqual(10);
    for (const c of FRACTURE_CASES) {
      expect(normalizeFracture(c.params), c.id).toEqual({ params: c.params, notes: [] });
      expect(c.story.length, c.id).toBeGreaterThan(20);
      expect(c.teaching.length, c.id).toBeGreaterThan(40);
    }
  });
  it('cover every site, every pattern, every displacement and both skin states', () => {
    const truths = FRACTURE_CASES.map(caseTruth);
    for (const s of SITES) expect(truths.some((t) => t.site === s), s).toBe(true);
    for (const p of PATTERNS) expect(truths.some((t) => t.pattern === p), p).toBe(true);
    for (const d of DISPLACEMENTS) expect(truths.some((t) => t.displacement === d), d).toBe(true);
    for (const flag of [true, false]) {
      expect(truths.some((t) => t.angulated === flag)).toBe(true);
      expect(truths.some((t) => t.shortened === flag)).toBe(true);
    }
    expect(truths.some((t) => t.skin === 'open') && truths.some((t) => t.skin === 'closed')).toBe(true);
  });
  it('describe the wound in words that match open or closed without using those words', () => {
    for (const c of FRACTURE_CASES) {
      expect(/\b(open|closed)\b/i.test(c.wound), c.id).toBe(false);
      expect(/\b(open|closed)\b/i.test(c.story), c.id).toBe(false);
      if (c.skin === 'closed') expect(/intact|unbroken/i.test(c.wound), c.id).toBe(true);
      else expect(/wound/i.test(c.wound), c.id).toBe(true);
    }
  });
  it('score full marks for their own truth and give a handover naming the bone', () => {
    for (const c of FRACTURE_CASES) {
      expect(scoreDescription(caseTruth(c), caseTruth(c)).correct, c.id).toBe(6);
      const h = caseHandover(c);
      expect(h, c.id).toContain(c.bone);
      expect(h.indexOf(c.skin === 'open' ? 'Open' : 'Closed'), c.id).toBe(0);
      expect(h.toLowerCase(), c.id).toContain(c.params.pattern);
    }
  });
});

import { describe, expect, it } from 'vitest';
import * as lib from '@/systems/integumentary/lib/burnSurfaceArea';
import {
  ARM_FACE_SPLIT, BODY_REGIONS, BURN_CASES, BURN_TRAINER_SOURCES, CLOSE_TOLERANCE_POINTS, DEBRIEF, DEPTHS, DEPTH_ORDER, HEAD_FACE_SPLIT,
  LEG_FACE_SPLIT, NEAR_TOLERANCE_POINTS, NINES_GROUPS, PALM_WITH_FINGERS_PERCENT, REGION_BY_ID, RULE_OF_NINES, SEE_ALSO, TEACHING_BANNER,
  breakdownByGroup, burnTotals, caseAnswer, countedPercent, describeBurn, formatPercent, gradeDepth, gradeEstimate, paintRegion,
  palmarEstimate, parseEstimate, regionArea, type BurnMap, type NinesGroupId, type RegionId,
} from '@/systems/integumentary/lib/burnSurfaceArea';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const sum = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) * 100) / 100;
const everything = (depth: 'superficial' | 'partial' | 'full'): BurnMap =>
  BODY_REGIONS.reduce((m, r) => { m[r.id] = { depth, fraction: 1 }; return m; }, {} as BurnMap);

describe('the adult chart', () => {
  it('the rule of nines adds up to 100%', () => {
    expect(sum(Object.keys(RULE_OF_NINES).map((k) => RULE_OF_NINES[k as NinesGroupId]))).toBe(100);
    expect(sum(NINES_GROUPS.map((g) => g.percent))).toBe(100);
  });
  it('the sub-regions add up to 100%, with unique ids', () => {
    expect(sum(BODY_REGIONS.map((r) => r.percent))).toBe(100);
    expect(Object.keys(REGION_BY_ID).length).toBe(BODY_REGIONS.length);
    expect(BODY_REGIONS.length).toBe(34);
  });
  it('the sub-regions of each area add up to its rule-of-nines share', () => {
    for (const g of NINES_GROUPS) {
      expect(sum(BODY_REGIONS.filter((r) => r.group === g.id).map((r) => r.percent)), g.id).toBe(RULE_OF_NINES[g.id]);
    }
  });
  it('the teaching splits match one face of a limb or of the head', () => {
    expect(ARM_FACE_SPLIT.upperArm + ARM_FACE_SPLIT.forearm + ARM_FACE_SPLIT.hand).toBe(RULE_OF_NINES['right-arm'] / 2);
    expect(LEG_FACE_SPLIT.thigh + LEG_FACE_SPLIT.lowerLeg + LEG_FACE_SPLIT.foot).toBe(RULE_OF_NINES['left-leg'] / 2);
    expect(HEAD_FACE_SPLIT.head + HEAD_FACE_SPLIT.neck).toBe(RULE_OF_NINES.head / 2);
  });
  it('left and right limbs mirror each other and each limb has a front and a back', () => {
    for (const r of BODY_REGIONS.filter((x) => x.id.indexOf('right-') === 0)) {
      const twin = REGION_BY_ID[r.id.replace('right-', 'left-') as RegionId];
      expect(twin, r.id).toBeTruthy();
      expect(twin.percent, r.id).toBe(r.percent);
      expect(twin.view, r.id).toBe(r.view);
    }
    expect(sum(BODY_REGIONS.filter((r) => r.view === 'front').map((r) => r.percent))).toBe(50.5); // the perineum is drawn on the front
    expect(sum(BODY_REGIONS.filter((r) => r.view === 'back').map((r) => r.percent))).toBe(49.5);
  });
  it('every region has a readable label', () => {
    const labels = BODY_REGIONS.map((r) => r.label);
    expect(labels.every((l) => l.length >= 5)).toBe(true);
    expect(labels.filter((l, i) => labels.indexOf(l) !== i)).toEqual([]);
  });
});

describe('area arithmetic', () => {
  it('an empty map is 0% and a whole-body partial-thickness burn is 100%', () => {
    expect(countedPercent({})).toBe(0);
    expect(countedPercent(everything('partial'))).toBe(100);
    expect(burnTotals(everything('full'))).toEqual({ counted: 100, partial: 0, full: 100, superficialNotCounted: 0 });
  });
  it('superficial burns are reported but never counted', () => {
    const t = burnTotals(everything('superficial'));
    expect(t.counted).toBe(0);
    expect(t.superficialNotCounted).toBe(100);
    expect(countedPercent({ chest: { depth: 'superficial', fraction: 1 }, abdomen: { depth: 'partial', fraction: 1 } })).toBe(9);
    expect(DEPTHS.superficial.counted).toBe(false);
    expect(DEPTHS.partial.counted && DEPTHS.full.counted).toBe(true);
  });
  it('a whole arm is 9%, a whole leg 18%, the front of the trunk 18%', () => {
    const group = (g: NinesGroupId): BurnMap =>
      BODY_REGIONS.filter((r) => r.group === g).reduce((m, r) => { m[r.id] = { depth: 'full', fraction: 1 }; return m; }, {} as BurnMap);
    expect(countedPercent(group('left-arm'))).toBe(9);
    expect(countedPercent(group('right-leg'))).toBe(18);
    expect(countedPercent(group('anterior-trunk'))).toBe(18);
    expect(countedPercent(group('posterior-trunk'))).toBe(18);
  });
  it('partial coverage scales the area and is clamped to 0–1', () => {
    expect(regionArea('chest', 0.5)).toBe(4.5);
    expect(regionArea('chest', 3)).toBe(9);
    expect(regionArea('chest', -1)).toBe(0);
    expect(regionArea('chest', NaN)).toBe(0);
    expect(regionArea('not-a-region' as RegionId)).toBe(0);
    expect(countedPercent({ 'right-thigh-front': { depth: 'partial', fraction: 0.5 } })).toBe(2.25);
  });
  it('splits the total into partial and full thickness without rounding drift', () => {
    const t = burnTotals({ 'right-forearm-front': { depth: 'full', fraction: 1 }, 'right-hand-back': { depth: 'partial', fraction: 1 }, 'neck-front': { depth: 'superficial', fraction: 1 } });
    expect(t).toEqual({ counted: 2.5, partial: 1, full: 1.5, superficialNotCounted: 1 });
  });
  it('the breakdown lists every area and adds up to the totals', () => {
    const map: BurnMap = { chest: { depth: 'partial', fraction: 1 }, 'upper-back': { depth: 'superficial', fraction: 1 }, 'left-foot-back': { depth: 'full', fraction: 0.5 } };
    const b = breakdownByGroup(map);
    expect(b.map((x) => x.group)).toEqual(NINES_GROUPS.map((g) => g.id));
    expect(sum(b.map((x) => x.counted))).toBe(countedPercent(map));
    expect(sum(b.map((x) => x.superficial))).toBe(burnTotals(map).superficialNotCounted);
    expect(b.filter((x) => x.group === 'anterior-trunk')[0]).toMatchObject({ counted: 9, superficial: 0, ofPercent: 18 });
    expect(b.filter((x) => x.group === 'left-leg')[0].counted).toBe(0.75);
    expect(b.every((x) => x.counted + x.superficial <= x.ofPercent)).toBe(true);
  });
  it('the palmar method is about 1% per patient palm with fingers', () => {
    expect(PALM_WITH_FINGERS_PERCENT).toBe(1);
    expect(palmarEstimate(5)).toBe(5);
    expect(palmarEstimate(2.5)).toBe(2.5);
    expect(palmarEstimate(0)).toBe(0);
    expect(palmarEstimate(-3)).toBe(0);
    expect(palmarEstimate(NaN)).toBe(0);
  });
});

describe('painting', () => {
  it('paints, repaints and clears without changing the map it was given', () => {
    const empty: BurnMap = {};
    const a = paintRegion(empty, 'chest', 'partial');
    expect(empty).toEqual({});
    expect(a).toEqual({ chest: { depth: 'partial', fraction: 1 } });
    const b = paintRegion(a, 'chest', 'full');
    expect(b.chest).toEqual({ depth: 'full', fraction: 1 });
    expect(a.chest).toEqual({ depth: 'partial', fraction: 1 });
    expect(paintRegion(b, 'chest', 'full')).toEqual({}); // the same brush again clears
    expect(paintRegion(b, 'chest', 'full', 0.5).chest).toEqual({ depth: 'full', fraction: 0.5 }); // a different coverage repaints
    expect(paintRegion(b, 'chest', 'erase')).toEqual({});
    expect(paintRegion(empty, 'abdomen', 'erase')).toEqual({});
  });
  it('ignores unknown regions', () => {
    expect(paintRegion({}, 'elbow' as RegionId, 'partial')).toEqual({});
  });
  it('describes a burn in words, with and without percentages', () => {
    const map: BurnMap = { chest: { depth: 'partial', fraction: 1 }, 'right-upper-arm-front': { depth: 'full', fraction: 0.5 }, 'neck-back': { depth: 'superficial', fraction: 1 } };
    expect(describeBurn(map, false)).toEqual(['Chest: partial thickness', 'About half of the right upper arm, front: full thickness', 'Back of the neck: superficial']);
    expect(describeBurn(map, true)).toEqual(['Chest: partial thickness, 9%', 'About half of the right upper arm, front: full thickness, 1%', 'Back of the neck: superficial, 1% (not counted)']);
    expect(describeBurn({}, true)).toEqual([]);
  });
});

describe('grading an estimate', () => {
  it('grades by distance from the chart figure', () => {
    expect(gradeEstimate(18, 18)).toEqual({ grade: 'close', difference: 0, direction: 'exact' });
    expect(gradeEstimate(18 + CLOSE_TOLERANCE_POINTS, 18)?.grade).toBe('close');
    expect(gradeEstimate(18 - CLOSE_TOLERANCE_POINTS - 0.5, 18)).toEqual({ grade: 'near', difference: -2.5, direction: 'under' });
    expect(gradeEstimate(18 + NEAR_TOLERANCE_POINTS, 18)?.grade).toBe('near');
    expect(gradeEstimate(18 + NEAR_TOLERANCE_POINTS + 0.5, 18)).toEqual({ grade: 'off', difference: 5.5, direction: 'over' });
    expect(CLOSE_TOLERANCE_POINTS).toBeLessThan(NEAR_TOLERANCE_POINTS);
  });
  it('rejects estimates that are not a percentage', () => {
    expect(gradeEstimate(-1, 10)).toBeNull();
    expect(gradeEstimate(101, 10)).toBeNull();
    expect(gradeEstimate(NaN, 10)).toBeNull();
  });
  it('reads what a learner typed', () => {
    expect(parseEstimate('18')).toBe(18);
    expect(parseEstimate(' 4.5 % ')).toBe(4.5);
    expect(parseEstimate('22,5')).toBe(22.5);
    expect(parseEstimate('0')).toBe(0);
    expect(parseEstimate('100')).toBe(100);
    for (const bad of ['', 'abc', '-3', '120', '1e2', '18 percent', '.5']) expect(parseEstimate(bad), bad).toBeNull();
  });
  it('formats percentages without trailing zeros', () => {
    expect(formatPercent(18)).toBe('18%');
    expect(formatPercent(4.5)).toBe('4.5%');
    expect(formatPercent(2.25)).toBe('2.25%');
  });
});

describe('practice cases', () => {
  it('have the expected chart figures', () => {
    const answers: Record<string, number> = {};
    for (const c of BURN_CASES) answers[c.id] = caseAnswer(c);
    expect(answers).toEqual({ 'kettle-scald': 18, 'sunburn-and-heater': 4.5, 'sleeve-fire': 6, 'both-lower-legs': 18, 'flash-burn': 22.5, 'oil-splashes': 5 });
  });
  it('are complete, with unique ids and only known regions', () => {
    const ids = BURN_CASES.map((c) => c.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(BURN_CASES.length).toBeGreaterThanOrEqual(6);
    for (const c of BURN_CASES) {
      expect(c.title.length > 10 && c.stem.length > 60 && c.teachingPoint.length > 40, c.id).toBe(true);
      expect(Object.keys(c.map).filter((k) => !REGION_BY_ID[k as RegionId]), c.id).toEqual([]);
      expect(Object.keys(c.map).length > 0 || !!c.palmPatches, c.id).toBe(true);
      expect(caseAnswer(c), c.id).toBeGreaterThan(0);
      expect(caseAnswer(c), c.id).toBeLessThanOrEqual(100);
      for (const t of [c.vignette.site, c.vignette.appearance, c.vignette.sensation, c.vignette.capillaryRefill, c.vignette.explanation]) expect(t.trim().length, c.id).toBeGreaterThan(5);
      expect(/synthetic/i.test(c.stem), c.id).toBe(true);
    }
  });
  it('ask for every depth at least once, and grade the depth answer', () => {
    for (const d of DEPTH_ORDER) expect(BURN_CASES.some((c) => c.vignette.answer === d), d).toBe(true);
    for (const c of BURN_CASES) {
      for (const d of DEPTH_ORDER) expect(gradeDepth(c, d), `${c.id} ${d}`).toBe(d === c.vignette.answer);
    }
  });
  it('include a case where superficial burn must be left out and a patchy case for the palmar method', () => {
    const sunburn = BURN_CASES.filter((c) => c.id === 'sunburn-and-heater')[0];
    expect(burnTotals(sunburn.map).superficialNotCounted).toBe(10);
    expect(caseAnswer(sunburn)).toBe(4.5);
    const patchy = BURN_CASES.filter((c) => !!c.palmPatches)[0];
    expect(caseAnswer(patchy)).toBe(palmarEstimate(patchy.palmPatches!.count));
  });
});

describe('safety and links', () => {
  it('exports no fluid calculation', () => {
    expect(Object.keys(lib).filter((k) => /fluid|parkland|brooke|resus|volume|rate|ml/i.test(k))).toEqual([]);
    const text = JSON.stringify([BURN_CASES, DEBRIEF, DEPTHS]);
    expect(/\d\s*(mL|ml|L\/h|mL\/kg|ml\/kg)\b/.test(text)).toBe(false);
    expect(/parkland|brooke/i.test(text)).toBe(false);
  });
  it('shows the teaching banner text exactly', () => {
    expect(TEACHING_BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
  });
  it('links only to known ids, with valid markup, and cites registered sources', () => {
    const texts = DEBRIEF.reduce((all, d) => all.concat(d.points), [] as string[])
      .concat(BURN_CASES.map((c) => c.teachingPoint), BURN_CASES.map((c) => c.stem), BURN_CASES.map((c) => c.vignette.explanation));
    for (const t of texts) {
      expect(markupErrors(t), t).toEqual([]);
      for (const r of refsIn(t)) expect(knownId(r.targetId), r.targetId).toBe(true);
    }
    for (const id of SEE_ALSO) expect(knownId(id), id).toBe(true);
    expect(BURN_TRAINER_SOURCES.filter((s) => !SOURCE_BY_ID[s])).toEqual([]);
    expect(DEBRIEF.some((d) => /child/i.test(d.title)) && DEBRIEF.some((d) => /palm/i.test(d.title))).toBe(true);
  });
});

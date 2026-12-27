import { describe, expect, it } from 'vitest';
import {
  AXES, AXIS_BY_ID, AXIS_STATES, BANNER, DEFAULT_PARAMS, DIRECTIONS, FEEDBACK_STEEPNESS, HORMONE_REFERENCE, MAP_LIMITS, MAX_CENTRAL_DRIVE,
  SCOPE_NOTE, STATE_BY_ID, TROPHIC_REFERENCE,
  acceptedDirections, centralDrive, classify, describePattern, glandOutputFor, mapPosition, markPrediction, markReverse, patternOf,
  referenceBox, reverseRounds, reverseStates, ruleOfThumb, signalStrength, solveAxis, solveState, statesFor, statesMatchingPattern,
  strengthWord, trophicFor, withDefaults,
  type AxisId, type Direction,
} from '@/systems/endocrine/lib/thyroidAxis';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';

const AXIS_IDS: AxisId[] = ['thyroid', 'cortisol'];
const dirs = (id: string): [Direction, Direction] => {
  const r = solveState(STATE_BY_ID[id]);
  return [r.trophicDirection, r.hormoneDirection];
};

describe('the feedback engine', () => {
  it('a healthy loop settles at 1 for every signal', () => {
    const r = solveAxis();
    expect(r.trophic).toBeCloseTo(1, 6);
    expect(r.measured).toBeCloseTo(1, 6);
    expect(r.releasing).toBeCloseTo(1, 6);
    expect(r.tissueLevel).toBeCloseTo(1, 6);
    expect([r.trophicDirection, r.hormoneDirection, r.tissueDirection]).toEqual(['normal', 'normal', 'normal']);
  });

  it('the steady state satisfies the loop equations for every state', () => {
    for (const s of AXIS_STATES) {
      const p = withDefaults(s.params);
      const r = solveState(s);
      expect(r.trophic, s.id).toBeCloseTo(trophicFor(r.tissueLevel, p), 9);
      expect(r.glandOutput, s.id).toBeCloseTo(glandOutputFor(r.trophic, p), 9);
      expect(r.glandOutput + p.outsideHormone, s.id).toBeCloseTo(r.tissueLevel, 6);
      for (const v of [r.releasing, r.trophic, r.glandOutput, r.measured, r.tissueLevel]) {
        expect(isFinite(v) && v >= 0, s.id).toBe(true);
      }
    }
  });

  it('central drive falls as the hormone level rises and is capped', () => {
    const p = withDefaults({});
    let last = Infinity;
    for (let level = 0; level <= 3; level += 0.1) {
      const d = centralDrive(level, p);
      expect(d).toBeLessThanOrEqual(last);
      expect(d).toBeLessThanOrEqual(MAX_CENTRAL_DRIVE);
      last = d;
    }
    expect(centralDrive(0, p)).toBe(MAX_CENTRAL_DRIVE);
    expect(centralDrive(1.1, p)).toBeCloseTo(Math.exp(-FEEDBACK_STEEPNESS * 0.1), 9);
  });

  it('gland output rises with the trophic hormone and levels off', () => {
    const p = withDefaults({});
    expect(glandOutputFor(0, p)).toBe(0);
    expect(glandOutputFor(1, p)).toBeCloseTo(1, 9);
    expect(glandOutputFor(5, p)).toBeGreaterThan(glandOutputFor(1, p));
    expect(glandOutputFor(1e6, p)).toBeLessThan(2.0001); // never more than twice normal
    expect(glandOutputFor(-3, p)).toBe(0);
  });

  it('weakening the gland step by step lowers the hormone and raises the trophic hormone', () => {
    let lastHormone = Infinity, lastTrophic = 0;
    for (const capacity of [1, 0.8, 0.6, 0.4, 0.2]) {
      const r = solveAxis({ glandCapacity: capacity });
      expect(r.measured).toBeLessThanOrEqual(lastHormone);
      expect(r.trophic).toBeGreaterThanOrEqual(lastTrophic);
      lastHormone = r.measured; lastTrophic = r.trophic;
    }
  });

  it('the trophic hormone leaves its interval before the gland hormone does (the "subclinical" window)', () => {
    // sweep mild gland failure: there must be capacities where only the trophic hormone is abnormal,
    // and none where only the gland hormone is abnormal
    let window = 0;
    for (let capacity = 1; capacity >= 0.3; capacity -= 0.01) {
      const r = solveAxis({ glandCapacity: capacity });
      if (r.trophicDirection === 'high' && r.hormoneDirection === 'normal') window++;
      expect(r.trophicDirection === 'normal' && r.hormoneDirection === 'low', `capacity ${capacity}`).toBe(false);
    }
    expect(window).toBeGreaterThan(3);
  });

  it('adding outside hormone suppresses the trophic hormone and the gland', () => {
    const none = solveAxis();
    const some = solveAxis({ outsideHormone: 0.5 });
    const more = solveAxis({ outsideHormone: 1.5 });
    expect(some.trophic).toBeLessThan(none.trophic);
    expect(more.trophic).toBeLessThan(some.trophic);
    expect(more.glandOutput).toBeLessThan(some.glandOutput);
    expect(more.tissueLevel).toBeGreaterThan(none.tissueLevel);
  });

  it('an unmeasured outside hormone lowers the measured value while the tissue effect is high', () => {
    const r = solveAxis({ outsideHormone: 1.5, outsideIsMeasured: false });
    expect(r.hormoneDirection).toBe('low');
    expect(r.tissueDirection).toBe('high');
    expect(r.measured).toBeCloseTo(r.glandOutput, 9);
    const measured = solveAxis({ outsideHormone: 1.5, outsideIsMeasured: true });
    expect(measured.hormoneDirection).toBe('high');
  });

  it('classify uses the interval edges inclusively', () => {
    expect(classify(HORMONE_REFERENCE.low, HORMONE_REFERENCE)).toBe('normal');
    expect(classify(HORMONE_REFERENCE.high, HORMONE_REFERENCE)).toBe('normal');
    expect(classify(HORMONE_REFERENCE.low - 0.001, HORMONE_REFERENCE)).toBe('low');
    expect(classify(TROPHIC_REFERENCE.high + 0.001, TROPHIC_REFERENCE)).toBe('high');
  });

  it('defaults describe a healthy adult and are not mutated by solving', () => {
    const before = JSON.stringify(DEFAULT_PARAMS);
    solveAxis({ glandCapacity: 0.1 });
    expect(JSON.stringify(DEFAULT_PARAMS)).toBe(before);
    expect(withDefaults({ glandCapacity: 0.1 }).setPoint).toBe(1);
  });
});

describe('the modeled states give the taught directions', () => {
  it('thyroid axis', () => {
    expect(dirs('thyroid.normal')).toEqual(['normal', 'normal']);
    expect(dirs('thyroid.primary-hypothyroidism')).toEqual(['high', 'low']);
    expect(dirs('thyroid.subclinical-hypothyroidism')).toEqual(['high', 'normal']);
    expect(dirs('thyroid.primary-hyperthyroidism')).toEqual(['low', 'high']);
    expect(dirs('thyroid.subclinical-hyperthyroidism')).toEqual(['low', 'normal']);
    expect(dirs('thyroid.pituitary-failure')).toEqual(['low', 'low']);
    expect(dirs('thyroid.tsh-adenoma')).toEqual(['high', 'high']);
    expect(dirs('thyroid.levothyroxine-excess')).toEqual(['low', 'high']);
  });

  it('cortisol axis, with the same engine', () => {
    expect(dirs('cortisol.normal')).toEqual(['normal', 'normal']);
    expect(dirs('cortisol.primary-adrenal-insufficiency')).toEqual(['high', 'low']);
    expect(dirs('cortisol.pituitary-failure')).toEqual(['low', 'low']);
    expect(dirs('cortisol.acth-adenoma')).toEqual(['high', 'high']);
    expect(dirs('cortisol.adrenal-tumor')).toEqual(['low', 'high']);
    expect(dirs('cortisol.glucocorticoid-treatment')).toEqual(['low', 'low']);
  });

  it('subclinical states sit toward the edge of the hormone interval, on the expected side', () => {
    expect(solveState(STATE_BY_ID['thyroid.subclinical-hypothyroidism']).measured).toBeLessThan(0.95);
    expect(solveState(STATE_BY_ID['thyroid.subclinical-hyperthyroidism']).measured).toBeGreaterThan(1.05);
  });

  it('non-thyroidal illness slides both results down and accepts the taught variants', () => {
    const s = STATE_BY_ID['thyroid.non-thyroidal-illness'];
    const r = solveState(s);
    expect(r.trophic).toBeLessThan(1);
    expect(r.measured).toBeLessThan(1);
    const a = acceptedDirections(s);
    expect(a.trophic).toContain('low');
    expect(a.hormone).toContain('low');
    expect(a.trophic).not.toContain('high');
    expect(s.inReverse).toBe(false);
  });

  it('with a TSH-secreting adenoma the hypothalamic signal is the one turned down', () => {
    const r = solveState(STATE_BY_ID['thyroid.tsh-adenoma']);
    expect(r.releasing).toBeLessThan(0.1);
    expect(r.trophic).toBeGreaterThan(TROPHIC_REFERENCE.high);
  });

  it('in pituitary failure the central drive is high but cannot get through', () => {
    const r = solveState(STATE_BY_ID['thyroid.pituitary-failure']);
    expect(r.releasing).toBeGreaterThan(5);
    expect(r.trophic).toBeLessThan(TROPHIC_REFERENCE.low);
  });
});

describe('state content', () => {
  it('ids are unique, prefixed by their axis, and every required state exists', () => {
    const ids = AXIS_STATES.map((s) => s.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const s of AXIS_STATES) expect(s.id.indexOf(`${s.axis}.`), s.id).toBe(0);
    for (const id of ['primary-hypothyroidism', 'primary-hyperthyroidism', 'pituitary-failure', 'tsh-adenoma', 'subclinical-hypothyroidism',
      'subclinical-hyperthyroidism', 'levothyroxine-excess', 'non-thyroidal-illness']) {
      expect(STATE_BY_ID[`thyroid.${id}`], id).toBeTruthy();
    }
    expect(statesFor('cortisol').length).toBeGreaterThanOrEqual(5);
    for (const axis of AXIS_IDS) expect(statesFor(axis)[0].site, axis).toBe('none');
  });

  it('every state has its text filled and only known params', () => {
    const keys = Object.keys(DEFAULT_PARAMS);
    for (const s of AXIS_STATES) {
      for (const t of [s.title, s.lesion, s.explanation, s.caveat]) expect(t.trim().length, s.id).toBeGreaterThan(8);
      expect(s.features.length, s.id).toBeGreaterThanOrEqual(2);
      expect(Object.keys(s.params).filter((k) => keys.indexOf(k) < 0), s.id).toEqual([]);
    }
  });

  it('all links are well formed and point at known ids', () => {
    const texts: string[] = [];
    for (const s of AXIS_STATES) {
      texts.push(s.explanation, s.caveat, ...s.features);
      expect(knownId(s.linkId), `${s.id} → ${s.linkId}`).toBe(true);
    }
    for (const a of AXES) {
      texts.push(a.intro);
      expect(a.seeAlso.filter((id) => !knownId(id)), a.id).toEqual([]);
    }
    for (const t of texts) {
      expect(markupErrors(t), t).toEqual([]);
      expect(refsIn(t).map((r) => r.targetId).filter((id) => !knownId(id)), t).toEqual([]);
    }
  });

  it('contains no doses or laboratory units, and the banner and scope note say what the tool is not', () => {
    const all = AXIS_STATES.map((s) => [s.title, s.lesion, s.explanation, s.caveat].concat(s.features).join(' ')).concat(AXES.map((a) => a.intro)).join(' ');
    expect(all).not.toMatch(/\b\d+(\.\d+)?\s?(mg|mcg|µg|micrograms?|milligrams?|units?|mIU\/L|mU\/L|pmol\/L|nmol\/L|ng\/dL|mcg\/dL)\b/i);
    expect(BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
    expect(SCOPE_NOTE).toMatch(/cannot take a real result/);
    expect(SCOPE_NOTE).toMatch(/changing a medicine/);
  });

  it('axes name every level of the loop', () => {
    expect(AXES.map((a) => a.id)).toEqual(AXIS_IDS);
    expect(AXIS_BY_ID.thyroid.trophic).toBe('TSH');
    expect(AXIS_BY_ID.cortisol.trophic).toBe('ACTH');
    for (const a of AXES) {
      for (const t of [a.hypothalamus, a.releasing, a.pituitary, a.trophic, a.gland, a.hormone, a.measuredName, a.tissues]) expect(t.length, a.id).toBeGreaterThan(1);
    }
  });
});

describe('predict mode', () => {
  it('marks the modeled directions as correct for every state', () => {
    for (const s of AXIS_STATES) {
      const r = solveState(s);
      const m = markPrediction(s, { trophic: r.trophicDirection, hormone: r.hormoneDirection });
      expect(m.allCorrect, s.id).toBe(true);
      expect(m.acceptedTrophic[0], s.id).toBe(r.trophicDirection);
      expect(m.acceptedHormone[0], s.id).toBe(r.hormoneDirection);
    }
  });

  it('marks each half separately', () => {
    const s = STATE_BY_ID['thyroid.primary-hypothyroidism'];
    expect(markPrediction(s, { trophic: 'high', hormone: 'high' })).toMatchObject({ trophicCorrect: true, hormoneCorrect: false, allCorrect: false });
    expect(markPrediction(s, { trophic: 'low', hormone: 'low' })).toMatchObject({ trophicCorrect: false, hormoneCorrect: true, allCorrect: false });
    expect(markPrediction(s, { trophic: 'low', hormone: 'high' }).allCorrect).toBe(false);
  });

  it('accepts "inappropriately normal" where it is taught, and never the opposite direction', () => {
    expect(markPrediction(STATE_BY_ID['thyroid.pituitary-failure'], { trophic: 'normal', hormone: 'low' }).allCorrect).toBe(true);
    expect(markPrediction(STATE_BY_ID['thyroid.pituitary-failure'], { trophic: 'high', hormone: 'low' }).allCorrect).toBe(false);
    expect(markPrediction(STATE_BY_ID['thyroid.tsh-adenoma'], { trophic: 'normal', hormone: 'high' }).allCorrect).toBe(true);
    expect(markPrediction(STATE_BY_ID['thyroid.tsh-adenoma'], { trophic: 'low', hormone: 'high' }).allCorrect).toBe(false);
    expect(markPrediction(STATE_BY_ID['thyroid.primary-hyperthyroidism'], { trophic: 'normal', hormone: 'high' }).allCorrect).toBe(false);
    for (const s of AXIS_STATES) {
      const a = acceptedDirections(s);
      expect(a.trophic.indexOf('low') >= 0 && a.trophic.indexOf('high') >= 0, s.id).toBe(false);
      expect(a.hormone.indexOf('low') >= 0 && a.hormone.indexOf('high') >= 0, s.id).toBe(false);
    }
  });
});

describe('reverse mode', () => {
  it('rounds are distinct patterns, none of them the healthy one, each with at least one answer', () => {
    for (const axis of AXIS_IDS) {
      const rounds = reverseRounds(axis);
      expect(rounds.length, axis).toBeGreaterThanOrEqual(4);
      const keys = rounds.map((p) => `${p.trophic}/${p.hormone}`);
      expect(keys.filter((k, i) => keys.indexOf(k) !== i), axis).toEqual([]);
      expect(keys, axis).not.toContain('normal/normal');
      for (const p of rounds) expect(statesMatchingPattern(axis, p).length, `${axis} ${p.trophic}/${p.hormone}`).toBeGreaterThan(0);
    }
  });

  it('every askable state is the answer to exactly one round', () => {
    for (const axis of AXIS_IDS) {
      for (const s of reverseStates(axis)) {
        const hits = reverseRounds(axis).filter((p) => markReverse(axis, p, s.id).correct);
        expect(hits.length, s.id).toBe(1);
      }
    }
  });

  it('accepts both look-alike faults and rejects the others', () => {
    const lowHigh = { trophic: 'low' as Direction, hormone: 'high' as Direction };
    expect(markReverse('thyroid', lowHigh, 'thyroid.primary-hyperthyroidism').correct).toBe(true);
    expect(markReverse('thyroid', lowHigh, 'thyroid.levothyroxine-excess').correct).toBe(true);
    expect(markReverse('thyroid', lowHigh, 'thyroid.tsh-adenoma').correct).toBe(false);
    expect(markReverse('thyroid', lowHigh, 'thyroid.primary-hyperthyroidism').matches.length).toBe(2);
    const lowLow = { trophic: 'low' as Direction, hormone: 'low' as Direction };
    expect(statesMatchingPattern('cortisol', lowLow).map((s) => s.id).sort()).toEqual(['cortisol.glucocorticoid-treatment', 'cortisol.pituitary-failure']);
    expect(markReverse('cortisol', lowLow, 'thyroid.pituitary-failure').correct).toBe(false);
    expect(markReverse('thyroid', lowHigh, 'no.such.state').correct).toBe(false);
  });

  it('patterns are described with the axis names and a rule of thumb', () => {
    expect(describePattern('thyroid', patternOf(STATE_BY_ID['thyroid.primary-hypothyroidism']))).toBe('TSH high, free t4 low');
    expect(describePattern('cortisol', { trophic: 'low', hormone: 'normal' })).toBe('ACTH low, cortisol within its interval');
    expect(ruleOfThumb({ trophic: 'high', hormone: 'low' })).toMatch(/opposite directions/);
    expect(ruleOfThumb({ trophic: 'high', hormone: 'high' })).toMatch(/same direction/);
    expect(ruleOfThumb({ trophic: 'low', hormone: 'low' })).toMatch(/same direction/);
    expect(ruleOfThumb({ trophic: 'high', hormone: 'normal' })).toMatch(/mild fault/);
    expect(ruleOfThumb({ trophic: 'normal', hormone: 'low' })).toMatch(/inappropriately normal/);
    expect(ruleOfThumb({ trophic: 'normal', hormone: 'normal' })).toMatch(/balance/);
    for (const t of DIRECTIONS) for (const h of DIRECTIONS) expect(ruleOfThumb({ trophic: t, hormone: h }).length).toBeGreaterThan(20);
  });
});

describe('map and diagram helpers', () => {
  it('map positions stay inside 0–1 and the healthy point is inside the reference box', () => {
    const box = referenceBox();
    expect(box.x0).toBeLessThan(box.x1);
    expect(box.y0).toBeLessThan(box.y1);
    for (const s of AXIS_STATES) {
      const p = mapPosition(solveState(s));
      expect(p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1, s.id).toBe(true);
      const inside = p.x >= box.x0 && p.x <= box.x1 && p.y >= box.y0 && p.y <= box.y1;
      const r = solveState(s);
      expect(inside, s.id).toBe(r.trophicDirection === 'normal' && r.hormoneDirection === 'normal');
    }
  });

  it('the trophic axis is logarithmic and clamped', () => {
    expect(mapPosition({ trophic: 1, measured: 1 }).y).toBeCloseTo(0.5, 9);
    expect(mapPosition({ trophic: 10, measured: 1 }).y).toBeCloseTo(0.75, 9);
    expect(mapPosition({ trophic: 1e9, measured: 99 })).toEqual({ x: 1, y: 1 });
    expect(mapPosition({ trophic: 0, measured: -1 })).toEqual({ x: 0, y: 0 });
    expect(mapPosition({ trophic: 1, measured: MAP_LIMITS.hormoneMax / 2 }).x).toBeCloseTo(0.5, 9);
  });

  it('signal strength and its words rise with the value', () => {
    expect(signalStrength(1)).toBeCloseTo(0.5, 9);
    expect(signalStrength(0)).toBe(0);
    expect(signalStrength(1e6)).toBe(1);
    const words = [0.01, 0.3, 1, 3, 30].map(strengthWord);
    expect(words).toEqual(['almost absent', 'weak', 'about normal', 'strong', 'very strong']);
  });

  // The map draws `trophicFor(level, DEFAULT_PARAMS)` as the healthy pituitary's response line. These pin what its
  // caption says about that line.
  it('the healthy pituitary response is log-linear between its ceiling and the floor of the map', () => {
    const logAt = (level: number) => Math.log(trophicFor(level, DEFAULT_PARAMS));
    // equal steps of hormone change the log of the trophic hormone by equal amounts (a straight line on the map)
    const steps = [0.6, 0.8, 1, 1.2, 1.4].map((level) => logAt(level + 0.2) - logAt(level));
    for (const step of steps) expect(step).toBeCloseTo(-FEEDBACK_STEEPNESS * 0.2, 9);
    // it passes through the healthy point and is flat only where the central drive is at its limit
    expect(trophicFor(1, DEFAULT_PARAMS)).toBeCloseTo(1, 9);
    expect(trophicFor(0, DEFAULT_PARAMS)).toBe(MAX_CENTRAL_DRIVE);
    expect(trophicFor(0.3, DEFAULT_PARAMS)).toBe(MAX_CENTRAL_DRIVE);
    expect(MAX_CENTRAL_DRIVE).toBeLessThan(MAP_LIMITS.trophicMax);
  });

  it('gland faults and measured outside hormone lie on the response line; other faults lie off it', () => {
    const offLine = (id: string) => {
      const r = solveState(STATE_BY_ID[id]);
      return Math.abs(Math.log(r.trophic) - Math.log(trophicFor(r.measured, DEFAULT_PARAMS)));
    };
    const onTheLine = [
      'thyroid.normal', 'thyroid.primary-hypothyroidism', 'thyroid.subclinical-hypothyroidism', 'thyroid.primary-hyperthyroidism',
      'thyroid.subclinical-hyperthyroidism', 'thyroid.levothyroxine-excess',
      'cortisol.normal', 'cortisol.primary-adrenal-insufficiency', 'cortisol.adrenal-tumor',
    ];
    for (const id of onTheLine) expect(offLine(id), id).toBeLessThan(1e-6);
    // pituitary faults, a reset set point, and an outside hormone the blood test does not measure
    const offTheLine = AXIS_STATES.map((s) => s.id).filter((id) => onTheLine.indexOf(id) < 0);
    expect(offTheLine.sort()).toEqual([
      'cortisol.acth-adenoma', 'cortisol.glucocorticoid-treatment', 'cortisol.pituitary-failure',
      'thyroid.non-thyroidal-illness', 'thyroid.pituitary-failure', 'thyroid.tsh-adenoma',
    ]);
    for (const id of offTheLine) expect(offLine(id), id).toBeGreaterThan(0.5);
    // the pituitary-fault points sit on the expected side: failure below the line, an adenoma above it
    const side = (id: string) => { const r = solveState(STATE_BY_ID[id]); return Math.sign(r.trophic - trophicFor(r.measured, DEFAULT_PARAMS)); };
    expect(['thyroid.pituitary-failure', 'cortisol.pituitary-failure', 'thyroid.non-thyroidal-illness'].map(side)).toEqual([-1, -1, -1]);
    expect(['thyroid.tsh-adenoma', 'cortisol.acth-adenoma'].map(side)).toEqual([1, 1]);
  });
});

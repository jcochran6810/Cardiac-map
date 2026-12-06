import { describe, expect, it } from 'vitest';
import {
  AGE_BANDS, FIXED_RATIO, HEIGHT_BANDS, PATTERNS, SPIRO_PRESETS, SPIRO_QUIZ, assessQuality, describeLoop, generateSpirometry,
  illustrativePredicted, interpretSpirometry, keyPoints, loopShape, predictedFrom, predictedParams, presetPredicted, quizOrder,
  readManeuver, severityBand, type SpiroParams,
} from '@/systems/respiratory/lib/spirometry';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const close = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol * Math.abs(b);
/** every curve the lab can show from a preset: the blow, and the repeat after a bronchodilator */
const CURVES: { name: string; params: SpiroParams }[] = SPIRO_PRESETS.flatMap((p) => [
  { name: p.id, params: p.params },
  ...(p.post ? [{ name: `${p.id} (post)`, params: p.post }] : []),
]);
const trapezoid = (x: number[], y: number[]) => x.slice(1).reduce((sum, xi, i) => sum + ((y[i] + y[i + 1]) / 2) * (xi - x[i]), 0);
const valueAt = (x: number[], y: number[], at: number) => {
  const i = x.findIndex((v) => v >= at);
  if (i <= 0) return y[0];
  return y[i - 1] + ((y[i] - y[i - 1]) * (at - x[i - 1])) / (x[i] - x[i - 1]);
};

describe('spirometry model: volume–time curve', () => {
  it('is monotonic and starts at zero', () => {
    for (const c of CURVES) {
      const g = generateSpirometry(c.params);
      expect(g.volume[0], c.name).toBe(0);
      expect(g.volume.every((v, i) => i === 0 || v >= g.volume[i - 1] - 1e-9), c.name).toBe(true);
      expect(g.time.every((t, i) => i === 0 || t > g.time[i - 1]), c.name).toBe(true);
    }
  });
  it('reaches FVC (unless the patient stopped early)', () => {
    for (const c of CURVES) {
      const g = generateSpirometry(c.params);
      const end = g.volume[g.volume.length - 1];
      expect(close(end, g.measured.fvc, 1e-6), c.name).toBe(true);
      if (c.params.stopAt) expect(end, c.name).toBeLessThan(c.params.fvc * 0.97);
      else expect(close(end, c.params.fvc, 0.005), c.name).toBe(true);
    }
  });
  it('FEV1 read off the curve at 1 s is the parameter (±1%)', () => {
    for (const c of CURVES) {
      const g = generateSpirometry(c.params);
      expect(g.feasible, c.name).toBe(true);
      expect(close(valueAt(g.time, g.volume, 1), c.params.fev1, 0.01), `${c.name}: ${valueAt(g.time, g.volume, 1)} vs ${c.params.fev1}`).toBe(true);
      expect(close(g.measured.fev1, c.params.fev1, 0.01), c.name).toBe(true);
    }
  });
  it('holds across the slider ranges wherever the model says the numbers are feasible', () => {
    let feasible = 0;
    for (const fvc of [2, 3.5, 5, 6.5]) for (const ratio of [0.35, 0.5, 0.65, 0.8, 0.9]) for (const pefPerFvc of [0.8, 1.3, 1.8, 2.4]) for (const scoop of [0, 0.4, 0.8]) {
      const p: SpiroParams = { fvc, fev1: fvc * ratio, pef: fvc * pefPerFvc, scoop, pif: 5, inspLimit: null };
      const g = generateSpirometry(p);
      const name = JSON.stringify(p);
      expect(g.volume.every((v, i) => i === 0 || v >= g.volume[i - 1] - 1e-9), name).toBe(true);
      expect(close(g.measured.fvc, fvc, 0.005), name).toBe(true);
      expect(g.measured.fet, name).toBeLessThanOrEqual(15 + 1e-6);
      expect(g.expFlow.every((f) => f >= 0 && Number.isFinite(f)), name).toBe(true);
      if (!g.feasible) continue;
      feasible++;
      expect(close(valueAt(g.time, g.volume, 1), p.fev1, 0.01), name).toBe(true);
      expect(close(g.measured.pef, p.pef, 0.01), name).toBe(true);
    }
    expect(feasible).toBeGreaterThan(120);
  }, 30_000); // a sweep of the slider ranges: seconds when every test file runs at once
  it('an impossible combination is reported as not feasible instead of being drawn as if it were', () => {
    // FEV1 cannot exceed what a peak flow of 2 L/s can deliver in one second
    expect(generateSpirometry({ fvc: 5, fev1: 4, pef: 2, scoop: 0.1, pif: 4, inspLimit: null }).feasible).toBe(false);
  });
});

describe('spirometry model: flow–volume loop', () => {
  it('the expiratory limb integrates to FVC (±2%)', () => {
    for (const c of CURVES) {
      const g = generateSpirometry(c.params);
      expect(close(trapezoid(g.time, g.flowAtTime), g.measured.fvc, 0.02), `${c.name}: ${trapezoid(g.time, g.flowAtTime)} vs ${g.measured.fvc}`).toBe(true);
      // and the limb spans exactly the exhaled volume
      expect(g.expVolume[0]).toBe(0);
      expect(close(g.expVolume[g.expVolume.length - 1], g.measured.fvc, 1e-6), c.name).toBe(true);
    }
  });
  it('peak flow matches the parameter (±1%)', () => {
    for (const c of CURVES) {
      const g = generateSpirometry(c.params);
      expect(close(Math.max(...g.expFlow), c.params.pef, 0.01), `${c.name}: ${Math.max(...g.expFlow)}`).toBe(true);
      expect(close(g.measured.pef, c.params.pef, 0.01), c.name).toBe(true);
    }
  });
  it('the inspiratory limb runs back from FVC to zero, never above its limit', () => {
    for (const c of CURVES) {
      const g = generateSpirometry(c.params);
      expect(close(g.inspVolume[0], g.measured.fvc, 1e-6), c.name).toBe(true);
      expect(g.inspVolume[g.inspVolume.length - 1], c.name).toBe(0);
      expect(g.inspFlow.every((f) => f <= 0), c.name).toBe(true);
      const limit = c.params.inspLimit ?? c.params.pif;
      expect(close(g.measured.pif, Math.min(limit, c.params.pif), 0.01), c.name).toBe(true);
    }
  });
  it('more scooping lowers late expiratory flow for the same FVC, FEV1 and peak flow', () => {
    const base = { fvc: 4.5, fev1: 2.7, pef: 7, pif: 5, inspLimit: null };
    const mid = (scoop: number) => { const g = generateSpirometry({ ...base, scoop }); return valueAt(g.expVolume, g.expFlow, 0.7 * 4.5); };
    expect(mid(0.8)).toBeLessThan(mid(0.1));
  });
});

describe('spirometry interpretation', () => {
  it('classifies every preset as its own pattern', () => {
    for (const p of SPIRO_PRESETS) {
      const r = readManeuver(p.params, presetPredicted(p), p.post);
      expect(r.interpretation.pattern, p.id).toBe(p.pattern);
      expect(r.interpretation.steps.length, p.id).toBeGreaterThan(0);
    }
    // every pattern has at least one preset
    expect(PATTERNS.filter((pt) => !SPIRO_PRESETS.some((p) => p.pattern === pt))).toEqual([]);
  });
  it('quality presets fail for their own reason, and the others are acceptable', () => {
    const problems = (id: string) => assessQuality(generateSpirometry(SPIRO_PRESETS.find((p) => p.id === id)!.params)).problems;
    expect(problems('poor-effort')).toEqual(['hesitant-start']);
    expect(problems('early-termination')).toEqual(['early-termination']);
    expect(problems('cough')).toEqual(['cough']);
    for (const p of SPIRO_PRESETS.filter((x) => x.pattern !== 'unacceptable')) expect(problems(p.id), p.id).toEqual([]);
  });
  it('an unacceptable maneuver is never given a pattern, severity or bronchodilator reading', () => {
    const p = SPIRO_PRESETS.find((x) => x.id === 'early-termination')!;
    const r = readManeuver(p.params, presetPredicted(p)).interpretation;
    expect(r.pattern).toBe('unacceptable');
    expect(r.severity).toBeNull();
    expect(r.steps).toHaveLength(1);
    expect(r.steps[0].text).toMatch(/repeated/);
  });
  it('flat limbs are read from the shape', () => {
    const shape = (id: string) => loopShape(generateSpirometry(SPIRO_PRESETS.find((p) => p.id === id)!.params));
    expect(shape('normal')).toMatchObject({ expFlat: false, inspFlat: false });
    expect(shape('copd')).toMatchObject({ expFlat: false, inspFlat: false });
    expect(shape('variable-extrathoracic')).toMatchObject({ expFlat: false, inspFlat: true });
    expect(shape('variable-intrathoracic')).toMatchObject({ expFlat: true, inspFlat: false });
    expect(shape('fixed-upper-airway')).toMatchObject({ expFlat: true, inspFlat: true });
  });
  it('the asthma preset reverses and the COPD preset does not', () => {
    const read = (id: string) => { const p = SPIRO_PRESETS.find((x) => x.id === id)!; return readManeuver(p.params, presetPredicted(p), p.post).interpretation; };
    const asthma = read('asthma'), copd = read('copd');
    expect(asthma.bronchodilator?.significant).toBe(true);
    expect(asthma.criteria.fixed.afterBronchodilator).toBe(false);
    expect(asthma.severity).toBeNull();
    expect(copd.bronchodilator?.significant).toBe(false);
    expect(copd.criteria.fixed.afterBronchodilator).toBe(true);
    expect(copd.severity?.source).toBe('src.gold');
  });
  it('the two ratio criteria can disagree, and both are always reported', () => {
    // an older adult: ratio 0.67 is below the fixed 0.70 but above that person's lower limit of normal
    const older = illustrativePredicted('male', 2, 2);
    expect(older.ratioLln).toBeLessThan(FIXED_RATIO);
    const a = interpretSpirometry({ fev1: 0.67 * 3.9, fvc: 3.9, predicted: older });
    expect(a.criteria.lln.obstructed).toBe(false);
    expect(a.criteria.fixed.obstructed).toBe(true);
    expect(a.criteria.agree).toBe(false);
    expect(a.pattern).toBe('normal');
    expect(a.steps.map((s) => s.text).join(' ')).toMatch(/two conventions disagree/);
    expect(a.steps.map((s) => s.text).join(' ')).toMatch(/older adults/);
    // a young adult: ratio 0.72 is above 0.70 but below that person's lower limit of normal
    const young = illustrativePredicted('female', 1, 0);
    expect(young.ratioLln).toBeGreaterThan(FIXED_RATIO);
    const b = interpretSpirometry({ fev1: 0.72 * 3.8, fvc: 3.8, predicted: young });
    expect(b.criteria.lln.obstructed).toBe(true);
    expect(b.criteria.fixed.obstructed).toBe(false);
    expect(b.criteria.agree).toBe(false);
    expect(b.pattern).toBe('obstruction');
    // and when they agree it says so
    const c = interpretSpirometry({ fev1: 3.8, fvc: 4.8, predicted: illustrativePredicted('male', 2, 1) });
    expect(c.criteria).toMatchObject({ agree: true, lln: { obstructed: false }, fixed: { obstructed: false, threshold: 0.7 } });
  });
  it('a low FVC with a preserved ratio is only ever a "pattern": the text asks for lung volumes', () => {
    const r = interpretSpirometry({ fev1: 2.5, fvc: 2.9, predicted: illustrativePredicted('male', 2, 1) });
    expect(r.pattern).toBe('restriction-pattern');
    expect(r.label).toMatch(/not confirmed/);
    expect(r.steps.map((s) => s.text).join(' ')).toMatch(/total lung capacity/);
    expect(r.severity).toBeNull();
  });
  it('severity is a band of percent-predicted FEV1, in words', () => {
    expect([85, 80, 79, 50, 49, 30, 29].map((x) => severityBand(x).id)).toEqual(['mild', 'mild', 'moderate', 'moderate', 'severe', 'severe', 'very-severe']);
  });
  it('predicted values: every table cell is plausible, labelled illustrative, and typed values work', () => {
    for (const sex of ['female', 'male'] as const) for (let h = 0; h < HEIGHT_BANDS.length; h++) for (let a = 0; a < AGE_BANDS.length; a++) {
      const p = illustrativePredicted(sex, h, a);
      expect(p.illustrative).toBe(true);
      expect(p.label).toMatch(/^Illustrative/);
      expect(p.fev1).toBeLessThan(p.fvc);
      expect(p.ratio).toBeGreaterThan(0.7);
      expect(p.ratioLln).toBeLessThan(p.ratio);
      if (h > 0) expect(p.fvc).toBeGreaterThan(illustrativePredicted(sex, h - 1, a).fvc);
      if (a > 0) expect(p.fvc).toBeLessThan(illustrativePredicted(sex, h, a - 1).fvc);
      // the overlay curve for these values can be drawn
      expect(generateSpirometry(predictedParams(p)).feasible, p.label).toBe(true);
    }
    const typed = predictedFrom(4, 3.2, 'Typed by the learner', 0.68);
    expect(typed).toMatchObject({ fvc: 4, fev1: 3.2, ratioLln: 0.68, illustrative: true });
  });
  it('text: links and sources exist', () => {
    const texts: string[] = [];
    const sources: string[] = [];
    for (const p of SPIRO_PRESETS) {
      texts.push(p.description);
      sources.push(...p.sources);
      for (const s of readManeuver(p.params, presetPredicted(p), p.post).interpretation.steps) { texts.push(s.text); sources.push(...(s.sources ?? [])); }
    }
    const ids = texts.flatMap((t) => refsIn(t).map((r) => r.targetId));
    expect(texts.flatMap((t) => markupErrors(t))).toEqual([]);
    expect(ids.length).toBeGreaterThan(10);
    expect(ids.filter((id) => !knownId(id))).toEqual([]);
    expect(sources.filter((id) => !SOURCE_BY_ID[id])).toEqual([]);
  });
  it('text alternative: key points and a sentence for every preset', () => {
    for (const p of SPIRO_PRESETS) {
      const r = readManeuver(p.params, presetPredicted(p), p.post);
      const pts = keyPoints(r.curve);
      expect(pts.length, p.id).toBeGreaterThanOrEqual(8);
      expect(pts.every((k) => k.label && k.value && !/NaN/.test(k.value)), p.id).toBe(true);
      expect(describeLoop(r.curve, r.shape, r.quality).length, p.id).toBeGreaterThan(20);
      expect(p.shapeText.length, p.id).toBeGreaterThan(20);
    }
  });
});

describe('spirometry quiz', () => {
  it('has at least 8 items, each with exactly one correct answer that matches its preset', () => {
    expect(SPIRO_QUIZ.length).toBeGreaterThanOrEqual(8);
    for (const q of SPIRO_QUIZ) {
      expect(q.options.filter((o) => o.correct), q.id).toHaveLength(1);
      const preset = SPIRO_PRESETS.find((p) => p.id === q.presetId)!;
      expect(q.options.find((o) => o.correct)!.pattern, q.id).toBe(preset.pattern);
      expect(new Set(q.options.map((o) => o.label)).size, q.id).toBe(q.options.length);
      expect(q.reason?.length ?? 0, q.id).toBeGreaterThan(20);
    }
  });
  it('is shuffled deterministically by its seed', () => {
    const a = quizOrder(12345).map((q) => q.id), b = quizOrder(12345).map((q) => q.id), c = quizOrder(99).map((q) => q.id);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    expect(a.slice().sort()).toEqual(SPIRO_QUIZ.map((q) => q.id).sort());
    expect(a).not.toEqual(SPIRO_QUIZ.map((q) => q.id));
  });
});

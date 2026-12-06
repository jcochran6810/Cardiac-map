import { describe, expect, it } from 'vitest';
import {
  BASELINE_OSMOLALITY, BASELINE_SODIUM, BASELINE_TOTAL_WATER_L, CELL_FINDINGS, ECF_MARKED_CHANGE, ECF_MILD_CHANGE, EVENT_BY_ID, FLUID_EVENTS,
  HYPERTONIC_STEP_L, HYPONATREMIA_SCENARIOS, MAX_WATER_FRACTION, MIN_WATER_FRACTION, MODEL_LIMITS, PLASMA_FRACTION_OF_ECF, RELATED_PAGES,
  SODIUM_LOW, STEP_L, TONICITY_OPTIONS, VOLUME_FINDINGS, VOLUME_OPTIONS,
  applyEvent, applyEvents, baselineState, canApply, classifyCells, classifySodium, classifyTonicity, classifyVolume, gradeScenario,
  inModelRange, osmolalityOf, readout, sodiumOf, stepEffect, stepState, volumeStatusOf,
  type FluidEventId,
} from '@/systems/renal/lib/fluidSodium';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';

const IDS: FluidEventId[] = ['water-loss', 'isotonic-loss', 'salt-water-gain', 'water-gain', 'adh-excess', 'isotonic-crystalloid', 'hypotonic-fluid', 'hypertonic-saline'];
const linked = (texts: string[]) => texts.flatMap((t) => refsIn(t).map((r) => r.targetId));
const one = (id: FluidEventId) => readout(applyEvent(baselineState(), id));

describe('fluid model: baseline', () => {
  it('is the textbook adult: 42 L, two thirds in cells, a quarter of the ECF in plasma', () => {
    const r = readout(baselineState());
    expect(r.totalWaterL).toBeCloseTo(BASELINE_TOTAL_WATER_L, 6);
    expect(r.icfL).toBeCloseTo(28, 6);
    expect(r.ecfL).toBeCloseTo(14, 6);
    expect(r.plasmaL).toBeCloseTo(3.5, 6);
    expect(r.interstitialL).toBeCloseTo(10.5, 6);
    expect(r.plasmaL / r.ecfL).toBeCloseTo(PLASMA_FRACTION_OF_ECF, 6);
  });
  it('starts at 290 mOsm/kg and sodium 140 with nothing abnormal', () => {
    const r = readout(baselineState());
    expect(r.osmolality).toBeCloseTo(BASELINE_OSMOLALITY, 6);
    expect(r.sodium).toBeCloseTo(BASELINE_SODIUM, 6);
    expect([r.sodiumClass, r.tonicity, r.volume, r.cells]).toEqual(['normal', 'isotonic', 'normal', 'normal']);
  });
});

describe('fluid model: events', () => {
  it('covers the eight events of the brief, once each, with linked text that resolves', () => {
    expect(FLUID_EVENTS.map((e) => e.id).sort()).toEqual(IDS.slice().sort());
    for (const e of FLUID_EVENTS) {
      expect(EVENT_BY_ID[e.id]).toBe(e);
      const texts = [e.what, e.teaches];
      expect(texts.every((t) => t.length > 30), e.id).toBe(true);
      expect(texts.flatMap((t) => markupErrors(t)), e.id).toEqual([]);
      expect(linked(texts).filter((id) => !knownId(id)), e.id).toEqual([]);
    }
  });
  it('keeps both compartments at the same osmolality and conserves water and solute after every step', () => {
    for (const id of IDS) {
      const before = baselineState();
      const e = EVENT_BY_ID[id];
      const after = stepState(before, e);
      expect(after.icfSolute / after.icfL, id).toBeCloseTo(after.ecfSolute / after.ecfL, 6);
      expect(after.icfL + after.ecfL, id).toBeCloseTo(BASELINE_TOTAL_WATER_L + e.waterL, 6);
      expect(after.icfSolute, id).toBe(before.icfSolute);
      expect(after.ecfSolute, id).toBeCloseTo(before.ecfSolute + e.soluteMosm, 6);
    }
  });
  it('pure water loss comes two thirds from the cells and raises sodium', () => {
    const r = one('water-loss');
    expect(r.icfChangeL).toBeCloseTo(-STEP_L * 2 / 3, 6);
    expect(r.ecfChangeL).toBeCloseTo(-STEP_L / 3, 6);
    expect(r.sodium).toBeGreaterThan(BASELINE_SODIUM);
    expect(r.volume).toBe('normal');
  });
  it('isotonic loss and isotonic retention change only the ECF and leave sodium alone', () => {
    const loss = one('isotonic-loss');
    expect(loss.icfChangeL).toBeCloseTo(0, 6);
    expect(loss.ecfChangeL).toBeCloseTo(-STEP_L, 6);
    expect(loss.sodium).toBeCloseTo(BASELINE_SODIUM, 6);
    expect(loss.volume).toBe('mild-depletion');
    const gain = one('salt-water-gain');
    expect(gain.icfChangeL).toBeCloseTo(0, 6);
    expect(gain.ecfChangeL).toBeCloseTo(STEP_L, 6);
    expect(gain.sodium).toBeCloseTo(BASELINE_SODIUM, 6);
  });
  it('pure water gain dilutes sodium and puts two thirds of the water into cells', () => {
    const r = one('water-gain');
    expect(r.icfChangeL).toBeCloseTo(STEP_L * 2 / 3, 6);
    expect(r.sodium).toBeCloseTo(BASELINE_SODIUM * 42 / 43, 6);
  });
  it('ADH excess lowers sodium more than the same water alone, with a smaller rise in ECF', () => {
    const adh = one('adh-excess');
    const water = one('water-gain');
    expect(adh.sodium).toBeLessThan(water.sodium);
    expect(adh.ecfChangeL).toBeLessThan(water.ecfChangeL);
    expect(adh.icfChangeL).toBeGreaterThan(water.icfChangeL);
    const four = readout(applyEvents(['adh-excess', 'adh-excess', 'adh-excess', 'adh-excess']));
    expect(four.sodium).toBeLessThan(SODIUM_LOW);
    expect(four.tonicity).toBe('hypotonic');
    expect(four.volume).toBe('normal');
    expect(four.cells).toBe('swollen');
  });
  it('ranks the infusions by how much stays outside the cells per litre given', () => {
    const perLitre = (id: FluidEventId) => one(id).ecfChangeL / EVENT_BY_ID[id].waterL;
    expect(perLitre('hypertonic-saline')).toBeGreaterThan(1);
    expect(perLitre('isotonic-crystalloid')).toBeGreaterThan(0.95);
    expect(perLitre('isotonic-crystalloid')).toBeLessThan(1.1);
    expect(perLitre('hypotonic-fluid')).toBeLessThan(perLitre('isotonic-crystalloid'));
    expect(perLitre('hypotonic-fluid')).toBeGreaterThan(perLitre('water-gain'));
  });
  it('hypertonic saline pulls water out of cells and raises sodium; hypotonic fluid lowers it', () => {
    const hyper = one('hypertonic-saline');
    expect(hyper.icfChangeL).toBeLessThan(0);
    expect(hyper.ecfChangeL).toBeGreaterThan(HYPERTONIC_STEP_L);
    expect(hyper.sodium).toBeGreaterThan(BASELINE_SODIUM);
    expect(one('hypotonic-fluid').sodium).toBeLessThan(BASELINE_SODIUM);
    expect(Math.abs(one('isotonic-crystalloid').sodium - BASELINE_SODIUM)).toBeLessThan(0.5);
  });
  it('opposite steps cancel', () => {
    const s = applyEvents(['water-gain', 'water-loss', 'isotonic-loss', 'salt-water-gain']);
    expect(s.icfL).toBeCloseTo(28, 6);
    expect(s.ecfL).toBeCloseTo(14, 6);
    expect(sodiumOf(s)).toBeCloseTo(BASELINE_SODIUM, 6);
  });
});

describe('fluid model: range and wording', () => {
  it('refuses steps that leave the range it covers, returning the state unchanged', () => {
    for (const id of IDS) {
      let s = baselineState();
      let steps = 0;
      while (canApply(s, id) && steps < 200) { s = applyEvent(s, id); steps++; }
      expect(steps, id).toBeGreaterThan(2);
      expect(steps, id).toBeLessThan(200);
      expect(inModelRange(s), id).toBe(true);
      expect(applyEvent(s, id), id).toBe(s);
      const fraction = (s.icfL + s.ecfL) / BASELINE_TOTAL_WATER_L;
      expect(fraction, id).toBeGreaterThanOrEqual(MIN_WATER_FRACTION);
      expect(fraction, id).toBeLessThanOrEqual(MAX_WATER_FRACTION);
      expect(Number.isFinite(osmolalityOf(s)), id).toBe(true);
    }
  });
  it('classifies sodium, tonicity, volume and cell size at the band edges', () => {
    expect([classifySodium(134.9), classifySodium(135), classifySodium(145), classifySodium(145.1)]).toEqual(['low', 'normal', 'normal', 'high']);
    expect([classifyTonicity(274), classifyTonicity(275), classifyTonicity(295), classifyTonicity(296)]).toEqual(['hypotonic', 'isotonic', 'isotonic', 'hypertonic']);
    expect(classifyVolume(-ECF_MARKED_CHANGE)).toBe('marked-depletion');
    expect(classifyVolume(-ECF_MILD_CHANGE)).toBe('mild-depletion');
    expect(classifyVolume(0.01)).toBe('normal');
    expect(classifyVolume(ECF_MILD_CHANGE)).toBe('mild-expansion');
    expect(classifyVolume(ECF_MARKED_CHANGE)).toBe('marked-expansion');
    expect([classifyCells(-0.05), classifyCells(0), classifyCells(0.05)]).toEqual(['shrunken', 'normal', 'swollen']);
    expect([volumeStatusOf('marked-depletion'), volumeStatusOf('normal'), volumeStatusOf('mild-expansion')]).toEqual(['hypovolemic', 'euvolemic', 'hypervolemic']);
  });
  it('labels the model tonicity consistently with the model sodium', () => {
    for (const id of IDS) {
      let s = baselineState();
      for (let i = 0; i < 12; i++) {
        s = applyEvent(s, id);
        const r = readout(s);
        expect(r.tonicity, id).toBe(r.sodiumClass === 'low' ? 'hypotonic' : r.sodiumClass === 'high' ? 'hypertonic' : 'isotonic');
        expect(r.sodium, id).toBeCloseTo(r.osmolality * BASELINE_SODIUM / BASELINE_OSMOLALITY, 6);
      }
    }
  });
  it('describes each step in a sentence whose direction matches the numbers', () => {
    const base = baselineState();
    expect(stepEffect(base, 'water-gain').shift).toBe('into-cells');
    expect(stepEffect(base, 'water-loss').shift).toBe('out-of-cells');
    expect(stepEffect(base, 'hypertonic-saline').shift).toBe('out-of-cells');
    expect(stepEffect(base, 'isotonic-loss').shift).toBe('none');
    expect(stepEffect(base, 'isotonic-loss').text).toMatch(/shrank by 1\.00 L.*did not change/);
    expect(stepEffect(base, 'water-gain').text).toMatch(/0\.67 L of water moved into the cells.*fell by about 3\.3 mmol\/L/);
    for (const id of IDS) expect(stepEffect(base, id).text).not.toMatch(/NaN|undefined/);
  });
  it('findings, limits and related pages are filled, carry no doses or rates, and link only to known pages', () => {
    const texts = Object.values(VOLUME_FINDINGS).concat(Object.values(CELL_FINDINGS), MODEL_LIMITS);
    expect(texts.every((t) => t.length > 20)).toBe(true);
    expect(texts.flatMap((t) => markupErrors(t))).toEqual([]);
    expect(linked(texts).filter((id) => !knownId(id))).toEqual([]);
    expect(RELATED_PAGES.filter((id) => !knownId(id))).toEqual([]);
    expect(MODEL_LIMITS.length).toBeGreaterThanOrEqual(6);
    const all = texts.concat(FLUID_EVENTS.flatMap((e) => [e.what, e.teaches]), HYPONATREMIA_SCENARIOS.flatMap((s) => [s.stem, s.tonicityWhy, s.volumeWhy, s.takeaway]));
    for (const t of all) expect(t).not.toMatch(/\bm[lL]\/(h|hr|hour|kg)\b|\bmmol\/L (per|an) hour|\bmg\b/);
  });
});

describe('hyponatremia scenarios', () => {
  it('have unique ids, a low sodium, and a stated tonicity that matches the synthetic osmolality', () => {
    const ids = HYPONATREMIA_SCENARIOS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(6);
    for (const s of HYPONATREMIA_SCENARIOS) {
      expect(classifySodium(s.sodium), s.id).toBe('low');
      expect(classifyTonicity(s.measuredOsmolality), s.id).toBe(s.tonicity);
      expect(s.stem.length, s.id).toBeGreaterThan(60);
      expect(s.otherResults.length, s.id).toBeGreaterThan(0);
    }
  });
  it('ask for volume status only when hypotonic, and cover every answer', () => {
    for (const s of HYPONATREMIA_SCENARIOS) {
      expect(s.volume !== null, s.id).toBe(s.tonicity === 'hypotonic');
      expect(s.volumeWhy.length > 40, s.id).toBe(s.volume !== null);
    }
    for (const o of TONICITY_OPTIONS) expect(HYPONATREMIA_SCENARIOS.some((s) => s.tonicity === o.id), o.id).toBe(true);
    for (const o of VOLUME_OPTIONS) expect(HYPONATREMIA_SCENARIOS.some((s) => s.volume === o.id), o.id).toBe(true);
  });
  it('explanations are linked text that resolves', () => {
    for (const s of HYPONATREMIA_SCENARIOS) {
      const texts = [s.tonicityWhy, s.volumeWhy, s.takeaway];
      expect(texts.flatMap((t) => markupErrors(t)), s.id).toEqual([]);
      expect(linked(texts).filter((id) => !knownId(id)), s.id).toEqual([]);
    }
  });
  it('the lab steps named for a scenario reproduce its pattern in the model', () => {
    for (const s of HYPONATREMIA_SCENARIOS) {
      if (s.modelEvents.length === 0) { expect(s.volume, s.id).toBeNull(); continue; }
      const r = readout(applyEvents(s.modelEvents));
      expect(r.sodiumClass, s.id).toBe('low');
      expect(r.tonicity, s.id).toBe('hypotonic');
      expect(volumeStatusOf(r.volume), s.id).toBe(s.volume);
    }
  });
  it('grades tonicity and volume separately and waits for every part', () => {
    const hypo = HYPONATREMIA_SCENARIOS.filter((s) => s.id === 'siadh')[0];
    expect(gradeScenario(hypo, {})).toEqual({ complete: false, tonicityCorrect: false, volumeCorrect: false, correct: false });
    expect(gradeScenario(hypo, { tonicity: 'hypotonic' }).complete).toBe(false);
    expect(gradeScenario(hypo, { tonicity: 'hypotonic', volume: 'euvolemic' })).toEqual({ complete: true, tonicityCorrect: true, volumeCorrect: true, correct: true });
    expect(gradeScenario(hypo, { tonicity: 'hypotonic', volume: 'hypovolemic' }).correct).toBe(false);
    expect(gradeScenario(hypo, { tonicity: 'isotonic', volume: 'euvolemic' }).correct).toBe(false);
    const glucose = HYPONATREMIA_SCENARIOS.filter((s) => s.id === 'hyperglycemia')[0];
    expect(gradeScenario(glucose, { tonicity: 'hypertonic' })).toEqual({ complete: true, tonicityCorrect: true, volumeCorrect: null, correct: true });
    expect(gradeScenario(glucose, { tonicity: 'hypotonic' }).correct).toBe(false);
  });
});

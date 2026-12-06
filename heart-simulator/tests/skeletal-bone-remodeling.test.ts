import { describe, expect, it } from 'vitest';
import {
  AGE_DECLINE_START, AGE_MAX, AGE_MIN, AGE_PEAK, ANTIRESORPTIVE_FORMATION_FACTOR, ANTIRESORPTIVE_RESORPTION_FACTOR, BALANCE_BAND, CELLS_MAX,
  HEALING_MODIFIERS, HEALING_STAGES, HEALING_TIMELINE_WEEKS, MASS_CEILING, MASS_FLOOR, MASS_REFERENCE_PEAK, PROJECTION_YEARS, REFERENCE_INPUTS,
  REFERENCE_MASS_BY_AGE, RELATED_IDS, REMODELING_PRESETS, STRUT_LOSS_STARTS_BELOW, THICKNESS_MAX, THICKNESS_MIN,
  ageMultipliers, allLinkedText, cellCount, classifyImbalance, describeProjection, describeState, factorEffects, lostStruts, normalizeInputs,
  project, referenceMassAtAge, referenceProjection, remodel, sameInputs, stageAtWeek, stepMass, teachingNotes, trabecularThickness, weekLabel,
  type Level, type LoadingLevel, type RemodelingInputs,
} from '@/systems/skeletal/lib/boneRemodeling';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';

const withInputs = (patch: Partial<RemodelingInputs>): RemodelingInputs => ({ ...REFERENCE_INPUTS, ...patch });
const last = <T,>(a: T[]) => a[a.length - 1];
const LEVELS: Level[] = [0, 1, 2];
const LOADS: LoadingLevel[] = [-2, -1, 0, 1, 2];

describe('bone remodeling: the reference state', () => {
  it('is in balance at 1.00 / 1.00 with usual turnover', () => {
    const s = remodel(REFERENCE_INPUTS);
    expect(s.formation).toBe(1);
    expect(s.resorption).toBe(1);
    expect(s.direction).toBe('balance');
    expect(s.size).toBe('none');
    expect(s.turnover).toBe('usual');
  });
  it('lists one effect per setting, all neutral', () => {
    const f = factorEffects(REFERENCE_INPUTS);
    expect(f.map((x) => x.id)).toEqual(['age', 'loading', 'estrogen', 'calciumVitaminD', 'glucocorticoid', 'antiresorptive']);
    f.forEach((x) => { expect(x.formation, x.id).toBe(1); expect(x.resorption, x.id).toBe(1); expect(x.why.length).toBeGreaterThan(30); });
  });
  it('the indices are the product of the listed multipliers', () => {
    REMODELING_PRESETS.forEach((p) => {
      const s = remodel(p.inputs);
      expect(s.formation, p.id).toBeCloseTo(s.factors.reduce((a, f) => a * f.formation, 1), 3);
      expect(s.resorption, p.id).toBeCloseTo(s.factors.reduce((a, f) => a * f.resorption, 1), 3);
      expect(s.imbalance, p.id).toBeCloseTo(s.formation - s.resorption, 3);
    });
  });
});

describe('bone remodeling: direction of each setting', () => {
  it('age: gain before the peak, balance at the peak, growing loss afterwards', () => {
    expect(remodel(withInputs({ age: AGE_MIN })).direction).toBe('gain');
    expect(remodel(withInputs({ age: AGE_PEAK })).direction).toBe('balance');
    expect(remodel(withInputs({ age: AGE_DECLINE_START })).direction).toBe('balance');
    const at60 = remodel(withInputs({ age: 60 })).imbalance;
    const at80 = remodel(withInputs({ age: 80 })).imbalance;
    expect(at60).toBeLessThan(-BALANCE_BAND);
    expect(at80).toBeLessThan(at60);
  });
  it('loading: more load, better balance, step by step', () => {
    const balance = LOADS.map((loading) => remodel(withInputs({ loading })).imbalance);
    for (let i = 1; i < balance.length; i++) expect(balance[i]).toBeGreaterThan(balance[i - 1]);
    const bedRest = remodel(withInputs({ loading: -2 }));
    expect(bedRest.resorption).toBeGreaterThan(1);
    expect(bedRest.formation).toBeLessThan(1);
    const trained = remodel(withInputs({ loading: 2 }));
    expect(trained.formation).toBeGreaterThan(1);
    expect(trained.direction).toBe('gain');
  });
  it('estrogen lack: both indices rise, resorption more (high turnover, net loss)', () => {
    const s = remodel(withInputs({ estrogen: 0 }));
    expect(s.formation).toBeGreaterThan(1);
    expect(s.resorption).toBeGreaterThan(s.formation);
    expect(s.turnover).toBe('high');
    expect(s.direction).toBe('loss');
    expect(remodel(withInputs({ estrogen: 1 })).imbalance).toBeGreaterThan(s.imbalance);
  });
  it('calcium and vitamin D lack: resorption up, formation down', () => {
    const s = remodel(withInputs({ calciumVitaminD: 0 }));
    expect(s.resorption).toBeGreaterThan(1);
    expect(s.formation).toBeLessThan(1);
    expect(s.direction).toBe('loss');
  });
  it('glucocorticoids: formation falls far more than resorption rises (low turnover, net loss)', () => {
    const s = remodel(withInputs({ glucocorticoid: 2 }));
    expect(1 - s.formation).toBeGreaterThan(s.resorption - 1);
    expect(s.resorption).toBeGreaterThan(1);
    expect(s.turnover).toBe('low');
    expect(s.direction).toBe('loss');
    expect(s.size).toBe('large');
  });
  it('antiresorptive: lowers resorption more than formation, whatever else is set', () => {
    expect(ANTIRESORPTIVE_RESORPTION_FACTOR).toBeLessThan(ANTIRESORPTIVE_FORMATION_FACTOR);
    LEVELS.forEach((estrogen) => LEVELS.forEach((glucocorticoid) => LOADS.forEach((loading) => {
      const off = remodel(withInputs({ age: 65, estrogen, glucocorticoid, loading }));
      const on = remodel(withInputs({ age: 65, estrogen, glucocorticoid, loading, antiresorptive: true }));
      expect(on.resorption).toBeLessThan(off.resorption);
      expect(on.formation).toBeLessThan(off.formation);
      expect((on.formation + on.resorption) / 2).toBeLessThan((off.formation + off.resorption) / 2);
    })));
    const off = remodel(withInputs({ age: 60, estrogen: 0 }));
    const on = remodel(withInputs({ age: 60, estrogen: 0, antiresorptive: true }));
    expect(on.imbalance).toBeGreaterThan(off.imbalance);
  });
  it('harmful settings add up', () => {
    const one = remodel(withInputs({ age: 70, estrogen: 0 })).imbalance;
    const two = remodel(withInputs({ age: 70, estrogen: 0, loading: -2 })).imbalance;
    const three = remodel(withInputs({ age: 70, estrogen: 0, loading: -2, glucocorticoid: 2 })).imbalance;
    expect(two).toBeLessThan(one);
    expect(three).toBeLessThan(two);
  });
  it('indices never go negative, for every combination of settings', () => {
    for (let age = AGE_MIN; age <= AGE_MAX; age += 10) {
      LOADS.forEach((loading) => LEVELS.forEach((estrogen) => LEVELS.forEach((calciumVitaminD) => LEVELS.forEach((glucocorticoid) => [false, true].forEach((antiresorptive) => {
        const s = remodel({ age, loading, estrogen, calciumVitaminD, glucocorticoid, antiresorptive });
        expect(s.formation).toBeGreaterThan(0);
        expect(s.resorption).toBeGreaterThan(0);
        expect(Number.isFinite(s.imbalance)).toBe(true);
      })))));
    }
  });
});

describe('bone remodeling: classification and input handling', () => {
  it('classifies the size of an imbalance symmetrically', () => {
    expect(classifyImbalance(0.01)).toEqual({ direction: 'balance', size: 'none' });
    expect(classifyImbalance(0.05)).toEqual({ direction: 'gain', size: 'small' });
    expect(classifyImbalance(-0.05)).toEqual({ direction: 'loss', size: 'small' });
    expect(classifyImbalance(-0.15)).toEqual({ direction: 'loss', size: 'moderate' });
    expect(classifyImbalance(-0.4)).toEqual({ direction: 'loss', size: 'large' });
  });
  it('clamps and repairs out-of-range input', () => {
    const n = normalizeInputs({ age: 200, loading: 9 as LoadingLevel, estrogen: -3 as Level, calciumVitaminD: NaN as unknown as Level });
    expect(n).toEqual({ age: AGE_MAX, loading: 2, estrogen: 0, calciumVitaminD: 2, glucocorticoid: 0, antiresorptive: false });
    expect(normalizeInputs({ age: 3 }).age).toBe(AGE_MIN);
    expect(normalizeInputs({})).toEqual(REFERENCE_INPUTS);
  });
  it('age multipliers are continuous at the peak and at the start of decline', () => {
    expect(ageMultipliers(AGE_PEAK - 0.001).formation).toBeCloseTo(1, 3);
    expect(ageMultipliers(AGE_DECLINE_START)).toEqual({ formation: 1, resorption: 1 });
    expect(ageMultipliers(AGE_MIN).formation).toBeGreaterThan(1);
  });
});

describe('bone remodeling: projection of modeled mass', () => {
  it('the reference curve peaks at 100 in mid adult life and falls in old age', () => {
    expect(Math.max.apply(null, REFERENCE_MASS_BY_AGE)).toBeCloseTo(MASS_REFERENCE_PEAK, 6);
    expect(referenceMassAtAge(AGE_MIN)).toBeLessThan(MASS_REFERENCE_PEAK);
    expect(referenceMassAtAge(AGE_PEAK)).toBeCloseTo(MASS_REFERENCE_PEAK, 6);
    expect(referenceMassAtAge(AGE_DECLINE_START)).toBeCloseTo(MASS_REFERENCE_PEAK, 6);
    expect(referenceMassAtAge(70)).toBeLessThan(referenceMassAtAge(50));
    expect(referenceMassAtAge(90)).toBeLessThan(referenceMassAtAge(70));
    expect(referenceMassAtAge(90)).toBeGreaterThan(70);
  });
  it('returns one point per year and starts on the reference curve', () => {
    const p = project(withInputs({ age: 55, estrogen: 0 }));
    expect(p).toHaveLength(PROJECTION_YEARS + 1);
    expect(p.map((x) => x.year)).toEqual(p.map((_, i) => i));
    expect(p[0].mass).toBeCloseTo(referenceMassAtAge(55), 1);
    expect(last(p).age).toBe(55 + PROJECTION_YEARS);
    expect(project(REFERENCE_INPUTS, 5)).toHaveLength(6);
  });
  it('matches the reference curve when nothing but age is changed', () => {
    const p = referenceProjection(50);
    p.forEach((pt) => expect(pt.mass).toBeCloseTo(referenceMassAtAge(pt.age), 0));
  });
  it('loss is monotonic and worse than the reference after menopause, and an antiresorptive lessens it', () => {
    const untreated = project(withInputs({ age: 55, estrogen: 0 }));
    for (let i = 1; i < untreated.length; i++) expect(untreated[i].mass).toBeLessThan(untreated[i - 1].mass);
    const reference = referenceProjection(55);
    const treated = project(withInputs({ age: 55, estrogen: 0, antiresorptive: true }));
    expect(last(untreated).mass).toBeLessThan(last(reference).mass);
    expect(last(treated).mass).toBeGreaterThan(last(untreated).mass);
  });
  it('gains level off below the ceiling and losses stop at the floor', () => {
    const gain = project(withInputs({ age: 30, loading: 2 }));
    expect(last(gain).mass).toBeGreaterThan(gain[0].mass);
    expect(last(gain).mass).toBeLessThanOrEqual(MASS_CEILING);
    expect(gain[1].mass - gain[0].mass).toBeGreaterThan(last(gain).mass - gain[gain.length - 2].mass);
    const worst = project({ age: 90, loading: -2, estrogen: 0, calciumVitaminD: 0, glucocorticoid: 2, antiresorptive: false });
    worst.forEach((pt) => expect(pt.mass).toBeGreaterThanOrEqual(MASS_FLOOR));
    expect(stepMass(MASS_CEILING, 1)).toBe(MASS_CEILING);
    expect(stepMass(MASS_FLOOR, -5)).toBe(MASS_FLOOR);
    expect(stepMass(90, 0)).toBe(90);
  });
  it('the age effect keeps drifting during a projection that starts at the oldest age', () => {
    const p = project(withInputs({ age: AGE_MAX }));
    expect(last(p).formation).toBeLessThan(p[0].formation);
    expect(last(p).resorption).toBeGreaterThan(p[0].resorption);
  });
});

describe('bone remodeling: what the drawing shows', () => {
  it('trabeculae thin with falling mass, within limits', () => {
    expect(trabecularThickness(100)).toBe(1);
    expect(trabecularThickness(70)).toBeLessThan(trabecularThickness(90));
    expect(trabecularThickness(0)).toBe(THICKNESS_MIN);
    expect(trabecularThickness(500)).toBe(THICKNESS_MAX);
  });
  it('struts are lost only below the threshold, more as mass falls, never more than exist', () => {
    expect(lostStruts(100, 10)).toBe(0);
    expect(lostStruts(STRUT_LOSS_STARTS_BELOW, 10)).toBe(0);
    expect(lostStruts(STRUT_LOSS_STARTS_BELOW - 1, 10)).toBe(1);
    expect(lostStruts(60, 10)).toBeGreaterThan(lostStruts(80, 10));
    expect(lostStruts(40, 3)).toBe(3);
    expect(lostStruts(40, 0)).toBe(0);
  });
  it('cell counts follow the indices and are capped', () => {
    expect(cellCount(1)).toBe(3);
    expect(cellCount(0)).toBe(0);
    expect(cellCount(1.4)).toBeGreaterThan(cellCount(1));
    expect(cellCount(0.6)).toBeLessThan(cellCount(1));
    expect(cellCount(50)).toBe(CELLS_MAX);
  });
});

describe('bone remodeling: words, presets and safety', () => {
  it('presets are distinct, in range and do what their titles say', () => {
    const ids = REMODELING_PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    REMODELING_PRESETS.forEach((p) => {
      expect(normalizeInputs(p.inputs), p.id).toEqual(p.inputs);
      expect(REMODELING_PRESETS.filter((q) => sameInputs(q.inputs, p.inputs)), p.id).toHaveLength(1);
    });
    const by = (id: string) => remodel(REMODELING_PRESETS.filter((p) => p.id === id)[0].inputs);
    expect(by('reference').direction).toBe('balance');
    expect(by('young-athlete').direction).toBe('gain');
    expect(by('bed-rest').direction).toBe('loss');
    expect(by('after-menopause').turnover).toBe('high');
    expect(by('after-menopause').direction).toBe('loss');
    expect(by('glucocorticoid').turnover).toBe('low');
    expect(by('low-mineral').direction).toBe('loss');
    expect(by('treated').direction).toBe('gain');
    expect(by('treated').resorption).toBeLessThan(by('after-menopause').resorption);
  });
  it('describes the state and the projection in words', () => {
    expect(describeState(remodel(REFERENCE_INPUTS))).toMatch(/in balance/);
    expect(describeState(remodel(withInputs({ estrogen: 0 })))).toMatch(/net loss.*high turnover/);
    expect(describeState(remodel(withInputs({ loading: 2 })))).toMatch(/net gain/);
    expect(describeProjection(project(REFERENCE_INPUTS))).toMatch(/stays about the same/);
    expect(describeProjection(project(withInputs({ age: 55, estrogen: 0, glucocorticoid: 2 })))).toMatch(/falls steeply/);
    expect(describeProjection([])).toBe('No projection.');
  });
  it('gives the notes that matter for a combination', () => {
    expect(teachingNotes(REFERENCE_INPUTS)).toEqual([]);
    expect(teachingNotes(withInputs({ calciumVitaminD: 0 })).join(' ')).toMatch(/cond\.osteomalacia/);
    expect(teachingNotes(withInputs({ calciumVitaminD: 1, antiresorptive: true })).join(' ')).toMatch(/checked and corrected/);
    expect(teachingNotes(withInputs({ age: 55, estrogen: 0 })).join(' ')).toMatch(/High turnover with net loss/);
    expect(teachingNotes(withInputs({ age: 55, estrogen: 0 })).join(' ')).toMatch(/whole connecting struts/);
    expect(teachingNotes(withInputs({ age: 80, loading: -2 })).join(' ')).toMatch(/early mobilisation/);
  });
  it('never words an output as a density, score, risk or dose', () => {
    const outputs: string[] = [];
    REMODELING_PRESETS.forEach((p) => {
      outputs.push(describeState(remodel(p.inputs)), describeProjection(project(p.inputs)));
      factorEffects(p.inputs).forEach((f) => outputs.push(f.setting));
    });
    outputs.forEach((t) => {
      expect(t).not.toMatch(/T-score|Z-score|g\/cm|fracture risk|\bmg\b|micrograms?|\bIU\b|\bunits per\b/i);
      expect(t.replace('not a bone density', '')).not.toMatch(/density/i);
    });
    allLinkedText().forEach((t) => expect(t).not.toMatch(/\d\s?(mg|mcg|micrograms?|IU|g\/cm)\b/i));
  });
  it('every link in the text is well formed and points at a known page', () => {
    const texts = allLinkedText();
    LEVELS.forEach((estrogen) => LEVELS.forEach((calciumVitaminD) => LEVELS.forEach((glucocorticoid) => LOADS.forEach((loading) => [25, 35, 80].forEach((age) => {
      const inputs = { age, loading, estrogen, calciumVitaminD, glucocorticoid, antiresorptive: estrogen === 0 };
      factorEffects(inputs).forEach((f) => texts.push(f.why));
      teachingNotes(inputs).forEach((n) => texts.push(n));
    })))));
    texts.forEach((t) => {
      expect(markupErrors(t), t).toEqual([]);
      refsIn(t).forEach((r) => expect(knownId(r.targetId), `${r.targetId} in: ${t}`).toBe(true));
    });
    RELATED_IDS.forEach((id) => expect(knownId(id), id).toBe(true));
  });
});

describe('fracture healing timeline', () => {
  it('has the four stages in order, each fully described', () => {
    expect(HEALING_STAGES.map((s) => s.id)).toEqual(['inflammation', 'soft-callus', 'hard-callus', 'remodeling']);
    for (let i = 1; i < HEALING_STAGES.length; i++) expect(HEALING_STAGES[i].fromWeek).toBeGreaterThan(HEALING_STAGES[i - 1].fromWeek);
    HEALING_STAGES.forEach((s) => {
      expect(s.whatHappens.length, s.id).toBeGreaterThanOrEqual(3);
      [s.title, s.timeframe, s.cells, s.bridge, s.radiograph, s.atTheBedside, s.drawing].forEach((t) => expect(t.trim().length, s.id).toBeGreaterThanOrEqual(10));
    });
  });
  it('maps weeks to stages, and every stage is reachable from the slider', () => {
    expect(stageAtWeek(0).id).toBe('inflammation');
    expect(stageAtWeek(-4).id).toBe('inflammation');
    expect(stageAtWeek(NaN).id).toBe('inflammation');
    expect(stageAtWeek(2).id).toBe('soft-callus');
    expect(stageAtWeek(6).id).toBe('hard-callus');
    expect(stageAtWeek(52).id).toBe('remodeling');
    const reached = HEALING_TIMELINE_WEEKS.map((w) => stageAtWeek(w).id);
    HEALING_STAGES.forEach((s) => expect(reached).toContain(s.id));
    for (let i = 1; i < HEALING_TIMELINE_WEEKS.length; i++) expect(HEALING_TIMELINE_WEEKS[i]).toBeGreaterThan(HEALING_TIMELINE_WEEKS[i - 1]);
  });
  it('labels the timeline in plain words', () => {
    expect(weekLabel(0)).toBe('day of injury');
    expect(weekLabel(3)).toBe('week 3');
    expect(weekLabel(12)).toBe('about month 3');
    expect(weekLabel(52)).toBe('about 1 year');
    expect(weekLabel(104)).toBe('about 2 years');
  });
  it('lists what helps, what slows and the caveats', () => {
    expect(HEALING_MODIFIERS.helps.length).toBeGreaterThanOrEqual(3);
    expect(HEALING_MODIFIERS.slows.length).toBeGreaterThanOrEqual(3);
    expect(HEALING_MODIFIERS.caveats.join(' ')).toMatch(/little or no callus/);
  });
});

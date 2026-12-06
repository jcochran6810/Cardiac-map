import { describe, expect, it } from 'vitest';
import { knownId } from '@/platform/knowledge/known';
import { parseMarkup } from '@/platform/knowledge/markup';
import { LAB_TEST_BY_ID } from '@/platform/labs/catalog';
import {
  ABG_CASES, ABG_CONSTANTS, ABG_REFERENCE, albuminCorrectedGap, alveolarPo2, anionGap, berlinBandOf, buildAbgQuestions,
  caseAnswers, checkConsistency, deltaRatio, expectedAaGradientMax, hco3FromPhAndPaco2, hydrogenIonFromGas, interpretAbg,
  metabolicAlkalosisExpectedPaco2, phFromHendersonHasselbalch, respiratoryAcidosisExpectedHco3,
  respiratoryAlkalosisExpectedHco3, stepOf, wintersExpectedPaco2,
  type AbgCategory, type AbgInput, type AbgTheme,
} from '@/systems/respiratory/lib/abg';

/** a gas whose pH is exactly what its PaCO2 and bicarbonate imply */
const gas = (paco2: number, hco3: number, extra: Partial<AbgInput> = {}): AbgInput => ({ ph: phFromHendersonHasselbalch(paco2, hco3), paco2, hco3, ...extra });
const linkIds = (text: string): string[] => parseMarkup(text, () => undefined).filter((s) => s.ref).map((s) => s.ref!.targetId);

describe('blood-gas engine: Henderson–Hasselbalch consistency', () => {
  it('gives pH 7.40 and 40 nmol/L for PaCO2 40 and bicarbonate 24', () => {
    expect(phFromHendersonHasselbalch(40, 24)).toBeCloseTo(7.4, 2);
    expect(hydrogenIonFromGas(40, 24)).toBeCloseTo(40, 6);
  });
  it('the bedside 24 × PaCO2 / HCO3 form agrees with the full equation', () => {
    for (const [paco2, hco3] of [[20, 8], [28, 21.5], [60, 31], [80, 34], [48, 36], [62, 13]]) {
      const bedsidePh = 9 - Math.log10(hydrogenIonFromGas(paco2, hco3));
      expect(Math.abs(bedsidePh - phFromHendersonHasselbalch(paco2, hco3))).toBeLessThan(0.01);
    }
  });
  it('the isobar helper is the inverse of the equation', () => {
    expect(hco3FromPhAndPaco2(phFromHendersonHasselbalch(60, 31), 60)).toBeCloseTo(31, 6);
  });
  it('accepts a pH within 0.03 of the calculated value and flags anything further', () => {
    const exact = phFromHendersonHasselbalch(40, 24);
    expect(checkConsistency(exact + 0.03, 40, 24).consistent).toBe(true);
    expect(checkConsistency(exact - 0.03, 40, 24).consistent).toBe(true);
    expect(checkConsistency(exact + 0.04, 40, 24).consistent).toBe(false);
    expect(checkConsistency(exact - 0.04, 40, 24).consistent).toBe(false);
  });
  it('an inconsistent gas is filed as a sample error and says so in plain words', () => {
    const i = interpretAbg({ ph: 7.48, paco2: 50, hco3: 22 });
    expect(i.category).toBe('sample-error');
    expect(stepOf(i, 'consistency')!.finding).toContain('numbers do not fit together');
    expect(i.summary).toContain('do not fit together');
    expect(buildAbgQuestions(i)).toHaveLength(1);
  });
});

describe('blood-gas engine: pH and primary disorder', () => {
  it('uses the catalog limits 7.35 and 7.45 (the limits themselves are normal)', () => {
    expect(interpretAbg({ ph: 7.35, paco2: 40, hco3: 22 }).phStatus).toBe('normal');
    expect(interpretAbg({ ph: 7.34, paco2: 40, hco3: 22 }).phStatus).toBe('acidemia');
    expect(interpretAbg({ ph: 7.45, paco2: 40, hco3: 26 }).phStatus).toBe('normal');
    expect(interpretAbg({ ph: 7.46, paco2: 40, hco3: 26 }).phStatus).toBe('alkalemia');
  });
  it('names the four simple disorders', () => {
    expect(interpretAbg(gas(70, 27)).primary).toBe('respiratory-acidosis');
    expect(interpretAbg(gas(28, 21.5)).primary).toBe('respiratory-alkalosis');
    expect(interpretAbg(gas(20, 8)).primary).toBe('metabolic-acidosis');
    expect(interpretAbg(gas(48, 36)).primary).toBe('metabolic-alkalosis');
    expect(interpretAbg(gas(40, 24)).primary).toBe('normal');
  });
  it('names two primary disorders when PaCO2 and bicarbonate push the pH the same way', () => {
    const acid = interpretAbg(gas(62, 13));
    expect(acid.primary).toBe('mixed-acidosis');
    expect(acid.compensation.verdict).toBe('both-primary');
    expect(acid.category).toBe('mixed');
    const alk = interpretAbg(gas(30, 30));
    expect(alk.primary).toBe('mixed-alkalosis');
    expect(alk.compensation.verdict).toBe('both-primary');
  });
  it('a normal pH with both values abnormal is full compensation or a mixed disorder, said plainly', () => {
    const mixed = interpretAbg(gas(60, 38));
    expect(mixed.phStatus).toBe('normal');
    expect(mixed.primary).toBe('compensated-or-mixed');
    expect(stepOf(mixed, 'primary')!.explanation).toMatch(/fully compensated.*mixed disorder/);
    expect(mixed.compensation.verdict).toBe('opposing-mixed');
    expect(mixed.category).toBe('mixed');
    const compensated = interpretAbg(gas(56, 31));
    expect(compensated.phStatus).toBe('normal');
    expect(compensated.compensation.verdict).toBe('chronic');
    expect(compensated.category).toBe('chronic-respiratory-acidosis');
    const lowBoth = interpretAbg(gas(22, 14.5));
    expect(lowBoth.phStatus).toBe('normal');
    expect(lowBoth.compensation.verdict).toBe('chronic');
    const lowMixed = interpretAbg(gas(18, 10.5));
    expect(lowMixed.phStatus).toBe('normal');
    expect(lowMixed.compensation.verdict).toBe('opposing-mixed');
  });
});

describe('blood-gas engine: compensation rules at their boundaries', () => {
  it("Winters' formula: 1.5 × HCO3 + 8, ± 2", () => {
    expect(wintersExpectedPaco2(10)).toEqual({ expected: 23, low: 21, high: 25 });
    expect(interpretAbg(gas(21, 10)).compensation.verdict).toBe('appropriate');
    expect(interpretAbg(gas(25, 10)).compensation.verdict).toBe('appropriate');
    expect(interpretAbg(gas(20.5, 10)).compensation.verdict).toBe('added-respiratory-alkalosis');
    expect(interpretAbg(gas(25.5, 10)).compensation.verdict).toBe('added-respiratory-acidosis');
    expect(interpretAbg(gas(25.5, 10)).category).toBe('mixed');
  });
  it('metabolic alkalosis: PaCO2 rises 0.7 mmHg per 1 mEq/L, ± 5', () => {
    const e = metabolicAlkalosisExpectedPaco2(40);
    expect(e.expected).toBeCloseTo(51.2, 6);
    expect(e.low).toBeCloseTo(46.2, 6);
    expect(e.high).toBeCloseTo(56.2, 6);
    expect(interpretAbg(gas(46.5, 40)).compensation.verdict).toBe('appropriate');
    expect(interpretAbg(gas(56, 40)).compensation.verdict).toBe('appropriate');
    expect(interpretAbg(gas(46, 40)).compensation.verdict).toBe('added-respiratory-alkalosis');
    expect(interpretAbg(gas(57, 40)).compensation.verdict).toBe('added-respiratory-acidosis');
    expect(interpretAbg(gas(56, 40)).category).toBe('metabolic-alkalosis');
    // at the top of the band the pH can sit just inside 7.45: still read as a compensated metabolic alkalosis
    const edge = interpretAbg(gas(52, 34));
    expect(edge.phStatus).toBe('normal');
    expect(edge.primary).toBe('compensated-or-mixed');
    expect(edge.compensation.verdict).toBe('appropriate');
    expect(edge.category).toBe('metabolic-alkalosis');
    // small changes fit both rules: the side of 7.40 decides
    expect(interpretAbg(gas(46, 27)).compensation.verdict).toBe('chronic');
    expect(interpretAbg(gas(46, 28.5)).compensation.verdict).toBe('appropriate');
  });
  it('respiratory acidosis: HCO3 +1 (acute) or +3.5 to +4 (chronic) per 10 mmHg, ± 2', () => {
    expect(respiratoryAcidosisExpectedHco3(80)).toEqual({ acute: 28, chronicLow: 38, chronicHigh: 40 });
    expect(interpretAbg(gas(80, 26)).compensation.verdict).toBe('acute');
    expect(interpretAbg(gas(80, 30)).compensation.verdict).toBe('acute');
    expect(interpretAbg(gas(80, 25.5)).compensation.verdict).toBe('added-metabolic-acidosis');
    expect(interpretAbg(gas(80, 30.5)).compensation.verdict).toBe('acute-on-chronic');
    expect(interpretAbg(gas(80, 35.5)).compensation.verdict).toBe('acute-on-chronic');
    expect(interpretAbg(gas(80, 36)).compensation.verdict).toBe('chronic');
    expect(interpretAbg(gas(80, 42)).compensation.verdict).toBe('chronic');
    expect(interpretAbg(gas(80, 42.5)).compensation.verdict).toBe('added-metabolic-alkalosis');
    expect(interpretAbg(gas(80, 26)).category).toBe('acute-respiratory-acidosis');
    expect(interpretAbg(gas(80, 34)).category).toBe('acute-on-chronic-respiratory-acidosis');
  });
  it('respiratory alkalosis: HCO3 −2 (acute) or −4 to −5 (chronic) per 10 mmHg, ± 2', () => {
    expect(respiratoryAlkalosisExpectedHco3(20)).toEqual({ acute: 20, chronicLow: 14, chronicHigh: 16 });
    expect(interpretAbg(gas(20, 22)).compensation.verdict).toBe('acute');
    expect(interpretAbg(gas(20, 18.5)).compensation.verdict).toBe('acute');
    expect(interpretAbg(gas(20, 22.5)).compensation.verdict).toBe('added-metabolic-alkalosis');
    expect(interpretAbg(gas(20, 17.5)).compensation.verdict).toBe('chronic');
    expect(interpretAbg(gas(20, 20)).category).toBe('acute-respiratory-alkalosis');
    // below the chronic band the pH is no longer alkalemic: the engine reads it as two opposing disorders
    const below = interpretAbg(gas(20, 11.5));
    expect(below.primary).toBe('compensated-or-mixed');
    expect(below.compensation.verdict).toBe('opposing-mixed');
    expect(below.category).toBe('mixed');
  });
  it('every rule is labelled as a teaching approximation', () => {
    for (const input of [gas(40, 24), gas(70, 27), gas(28, 21.5), gas(20, 8), gas(48, 36), gas(62, 13), gas(60, 38)]) {
      for (const step of interpretAbg({ ...input, na: 140, cl: 100, albumin: 3, pao2: 70, fio2: 0.21, age: 50 }).steps) {
        expect(step.rule, step.id).toContain('Teaching approximation');
        expect(step.title.length).toBeGreaterThan(3);
        expect(step.finding.length).toBeGreaterThan(10);
        expect(step.explanation.length).toBeGreaterThan(40);
        expect(step.refs.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('blood-gas engine: anion gap', () => {
  it('is Na − Cl − HCO3, classified against 8–12 mEq/L', () => {
    expect(anionGap(140, 104, 24)).toBe(12);
    expect(interpretAbg(gas(40, 24, { na: 140, cl: 104 })).gap.cls).toBe('normal');
    expect(interpretAbg(gas(40, 24, { na: 140, cl: 103 })).gap.cls).toBe('high');
    expect(interpretAbg(gas(40, 24, { na: 140, cl: 108 })).gap.cls).toBe('normal');
    expect(interpretAbg(gas(40, 24, { na: 140, cl: 109 })).gap.cls).toBe('low');
    expect(interpretAbg(gas(40, 24)).gap.cls).toBe('not-available');
  });
  it('adds 2.5 mEq/L per 1 g/dL of albumin below 4, and nothing above 4', () => {
    expect(albuminCorrectedGap(12, 4)).toBe(12);
    expect(albuminCorrectedGap(12, 5)).toBe(12);
    expect(albuminCorrectedGap(12, 3)).toBeCloseTo(14.5, 6);
    expect(albuminCorrectedGap(12, 2)).toBeCloseTo(17, 6);
    const hidden = interpretAbg(gas(33.5, 17, { na: 137, cl: 108, albumin: 1.6 }));
    expect(hidden.gap.value).toBe(12);
    expect(hidden.gap.corrected).toBeCloseTo(18, 6);
    expect(hidden.gap.cls).toBe('high');
    expect(hidden.category).toBe('high-gap-metabolic-acidosis');
    expect(interpretAbg(gas(33.5, 17, { na: 137, cl: 108 })).category).toBe('normal-gap-metabolic-acidosis');
    expect(interpretAbg(gas(33.5, 17)).category).toBe('metabolic-acidosis-gap-unknown');
  });
  it('offers the delta ratio only for a high gap, as an optional advanced step with its limits', () => {
    expect(deltaRatio(28, 8)).toBeCloseTo(1, 6);
    expect(deltaRatio(20, 24)).toBeNull();
    const single = interpretAbg(gas(20, 8, { na: 134, cl: 98 }));
    expect(single.gap.deltaVerdict).toBe('single-high-gap');
    const step = stepOf(single, 'delta-ratio')!;
    expect(step.advanced).toBe(true);
    expect(step.title).toMatch(/optional/i);
    expect(step.explanation).toMatch(/Limits:/);
    expect(interpretAbg(gas(35, 18, { na: 140, cl: 92 })).gap.deltaVerdict).toBe('added-metabolic-alkalosis');
    expect(interpretAbg(gas(23, 10, { na: 138, cl: 110 })).gap.deltaVerdict).toBe('added-normal-gap-acidosis');
    expect(stepOf(interpretAbg(gas(29, 14, { na: 136, cl: 112 })), 'delta-ratio')).toBeUndefined();
  });
  it('a high gap behind another primary disorder is reported as a mixed disorder', () => {
    const i = interpretAbg(gas(28, 21.5, { na: 140, cl: 98 }));
    expect(i.primary).toBe('respiratory-alkalosis');
    expect(i.gap.cls).toBe('high');
    expect(i.category).toBe('mixed');
  });
});

describe('blood-gas engine: oxygenation', () => {
  it('alveolar gas equation at sea level: room air, PaCO2 40 → about 99.7 mmHg', () => {
    expect(alveolarPo2(0.21, 40)).toBeCloseTo(99.73, 2);
    expect(alveolarPo2(1, 40)).toBeCloseTo(663, 6);
    expect(alveolarPo2(0.21, 80)).toBeCloseTo(49.73, 2);
    expect(ABG_CONSTANTS.barometricPressure - ABG_CONSTANTS.waterVaporPressure).toBe(713);
  });
  it('expected A–a gradient: age / 4 + 4, or 15 mmHg without an age', () => {
    expect(expectedAaGradientMax(20)).toBe(9);
    expect(expectedAaGradientMax(80)).toBe(24);
    expect(expectedAaGradientMax()).toBe(15);
  });
  it('separates a lung problem from under-breathing on room air', () => {
    const lung = interpretAbg(gas(33, 22.5, { pao2: 54, fio2: 0.21, age: 60 }));
    expect(lung.oxygenation.verdict).toBe('hypoxemia-wide-gradient');
    const hypoventilation = interpretAbg(gas(70, 27, { pao2: 52, fio2: 0.21, age: 34 }));
    expect(hypoventilation.oxygenation.verdict).toBe('hypoxemia-normal-gradient');
    expect(hypoventilation.oxygenation.gradient).toBeCloseTo(10.23, 2);
    expect(interpretAbg(gas(30, 22, { pao2: 82, fio2: 0.21, age: 35 })).oxygenation.verdict).toBe('wide-gradient-normal-pao2');
    expect(interpretAbg(gas(40, 24, { pao2: 95, fio2: 0.21, age: 28 })).oxygenation.verdict).toBe('normal');
    expect(interpretAbg(gas(40, 24, { pao2: 130, fio2: 0.21 })).oxygenation.verdict).toBe('implausible');
    expect(interpretAbg(gas(40, 24, { pao2: 95 })).oxygenation.verdict).toBe('not-available');
  });
  it('uses the PaO2/FiO2 ratio on extra oxygen and names the Berlin bands only with their caveat', () => {
    expect(berlinBandOf(301)).toBe('none');
    expect(berlinBandOf(300)).toBe('mild');
    expect(berlinBandOf(200)).toBe('moderate');
    expect(berlinBandOf(100)).toBe('severe');
    const impaired = interpretAbg(gas(40, 24, { pao2: 90, fio2: 0.5 }));
    expect(impaired.oxygenation.pfRatio).toBeCloseTo(180, 6);
    expect(impaired.oxygenation.verdict).toBe('impaired-on-oxygen');
    expect(impaired.oxygenation.berlinBand).toBe('moderate');
    expect(stepOf(impaired, 'oxygenation')!.explanation).toContain("the Berlin definition's oxygenation bands, which also require the other criteria");
    const fine = interpretAbg(gas(40, 24, { pao2: 180, fio2: 0.4 }));
    expect(fine.oxygenation.verdict).toBe('adequate-on-oxygen');
    expect(stepOf(fine, 'oxygenation')!.explanation).not.toContain('Berlin');
  });
});

describe('blood-gas engine: reference intervals match the lab catalog', () => {
  const arterial = (id: string) => {
    const all = LAB_TEST_BY_ID[id].intervals;
    return all.filter((i) => /arterial/.test(i.conditions ?? ''))[0] ?? all[0];
  };
  it.each([
    ['ph', 'lab.ph'], ['paco2', 'lab.paco2'], ['hco3', 'lab.bicarbonate'], ['pao2', 'lab.pao2'], ['na', 'lab.sodium'],
    ['cl', 'lab.chloride'], ['albumin', 'lab.albumin'], ['anionGap', 'lab.anion-gap'],
  ] as const)('%s agrees with %s', (key, labId) => {
    const ref = ABG_REFERENCE[key];
    const iv = arterial(labId);
    expect(ref.labId).toBe(labId);
    expect(ref.low).toBe(iv.low);
    expect(ref.high).toBe(iv.high);
    expect(ref.unit).toBe(iv.unit);
  });
});

describe('blood-gas cases', () => {
  it('there are at least 24, with unique ids', () => {
    expect(ABG_CASES.length).toBeGreaterThanOrEqual(24);
    expect(new Set(ABG_CASES.map((c) => c.id)).size).toBe(ABG_CASES.length);
    for (const c of ABG_CASES) expect(c.id).toMatch(/^abg-[a-z0-9-]+$/);
  });

  it('exactly one case is the declared sample error', () => {
    const errors = ABG_CASES.filter((c) => c.inconsistent);
    expect(errors).toHaveLength(1);
    expect(errors[0].category).toBe('sample-error');
    expect(caseAnswers(errors[0]).consistent).toBe(false);
  });

  it.each(ABG_CASES.map((c) => [c.id, c] as const))('%s: consistent, classified as stated, with known links', (_id, c) => {
    const i = interpretAbg(c.values);
    const answers = caseAnswers(c);
    // values are inside the engine's limits, so nothing was clamped
    expect(i.input).toEqual(c.values);
    if (!c.inconsistent) {
      expect(Math.abs(c.values.ph - phFromHendersonHasselbalch(c.values.paco2, c.values.hco3)), 'pH fits PaCO2 and HCO3').toBeLessThanOrEqual(0.02);
      expect(answers.consistent).toBe(true);
    }
    expect(answers.category, 'stated category equals the engine classification').toBe(c.category);
    expect(i.category).toBe(c.category);

    // every reference and inline link is a known canonical id
    const ids = c.refs.concat(linkIds(c.teachingPoint));
    for (const s of i.steps) { ids.push(...s.refs); ids.push(...linkIds(s.explanation)); }
    for (const id of ids) expect(knownId(id), `${c.id} → ${id}`).toBe(true);
    expect(c.refs.length).toBeGreaterThanOrEqual(3);
    expect(new Set(c.refs).size).toBe(c.refs.length);

    // a short vignette and a teaching point, with no drug doses
    expect(c.vignette.length).toBeGreaterThan(80);
    expect(c.vignette.length).toBeLessThan(420);
    expect(c.teachingPoint.length).toBeGreaterThan(80);
    expect(c.vignette + c.teachingPoint).not.toMatch(/\d\s?(mg|mcg|micrograms?|g\/kg|units?\/kg|mL\/kg)\b/i);

    // the practice questions always contain the engine's answer, once
    const questions = buildAbgQuestions(i);
    expect(questions.length).toBeGreaterThanOrEqual(c.inconsistent ? 1 : 2);
    for (const q of questions) {
      expect(q.options.filter((o) => o.value === q.answer), `${c.id} ${q.stepId}`).toHaveLength(1);
      expect(new Set(q.options.map((o) => o.value)).size).toBe(q.options.length);
      expect(stepOf(i, q.stepId)).toBeDefined();
    }
  });

  it('cover every acid–base category in the brief', () => {
    const have = new Set<AbgCategory>(ABG_CASES.map((c) => c.category));
    const wanted: AbgCategory[] = [
      'normal', 'acute-respiratory-acidosis', 'chronic-respiratory-acidosis', 'acute-respiratory-alkalosis',
      'high-gap-metabolic-acidosis', 'normal-gap-metabolic-acidosis', 'metabolic-alkalosis', 'mixed', 'sample-error',
    ];
    for (const w of wanted) expect(have.has(w), w).toBe(true);
  });

  it('cover every teaching theme in the brief', () => {
    const have = new Set<AbgTheme>();
    ABG_CASES.forEach((c) => c.themes.forEach((t) => have.add(t)));
    const wanted: AbgTheme[] = [
      'normal', 'opioid-hypoventilation', 'copd', 'anxiety-pain', 'early-asthma', 'pulmonary-embolism', 'ketoacidosis',
      'lactic-acidosis', 'toxic-alcohol', 'diarrhea', 'vomiting', 'diuretics', 'salicylate', 'cardiac-arrest',
      'copd-on-diuretics', 'warning-normal-paco2', 'carbon-monoxide', 'wide-gradient', 'normal-gradient-hypoventilation',
      'sample-error',
    ];
    for (const w of wanted) expect(have.has(w), w).toBe(true);
  });

  const withTheme = (t: AbgTheme) => ABG_CASES.filter((c) => c.themes.indexOf(t) >= 0);
  const only = (t: AbgTheme) => { const all = withTheme(t); expect(all.length, t).toBeGreaterThan(0); return all[0]; };

  it('each theme links the page the brief names and behaves as the theme says', () => {
    expect(only('opioid-hypoventilation').refs).toContain('cond.opioid-respiratory-depression');
    expect(caseAnswers(only('opioid-hypoventilation')).category).toBe('acute-respiratory-acidosis');
    expect(withTheme('copd').every((c) => c.refs.indexOf('cond.copd') >= 0)).toBe(true);
    expect(withTheme('copd').some((c) => c.category === 'chronic-respiratory-acidosis')).toBe(true);
    expect(only('early-asthma').refs).toContain('cond.asthma');
    expect(only('pulmonary-embolism').refs).toContain('pulmonary-embolism');
    expect(only('toxic-alcohol').refs).toContain('lab.toxic-alcohols');
    expect(caseAnswers(only('toxic-alcohol')).gap).toBe('high');
    expect(caseAnswers(only('diarrhea')).gap).toBe('normal');

    const salicylate = only('salicylate');
    expect(salicylate.refs).toContain('lab.salicylate-level');
    expect(caseAnswers(salicylate)).toMatchObject({ primary: 'metabolic-acidosis', compensation: 'added-respiratory-alkalosis', gap: 'high' });

    expect(caseAnswers(only('cardiac-arrest'))).toMatchObject({ primary: 'mixed-acidosis', compensation: 'both-primary' });
    expect(caseAnswers(only('copd-on-diuretics'))).toMatchObject({ phStatus: 'normal', primary: 'compensated-or-mixed', compensation: 'opposing-mixed' });

    const tiring = only('warning-normal-paco2');
    expect(tiring.refs).toContain('cond.asthma');
    expect(tiring.values.paco2).toBeGreaterThanOrEqual(ABG_REFERENCE.paco2.low);
    expect(tiring.values.paco2).toBeLessThanOrEqual(ABG_REFERENCE.paco2.high);
    expect(tiring.teachingPoint).toMatch(/warning/);

    const co = only('carbon-monoxide');
    expect(co.refs).toEqual(expect.arrayContaining(['cond.carbon-monoxide-poisoning', 'lab.co-oximetry']));
    expect(caseAnswers(co).oxygenation).toBe('normal');

    for (const c of withTheme('wide-gradient')) expect(['hypoxemia-wide-gradient', 'wide-gradient-normal-pao2']).toContain(caseAnswers(c).oxygenation);
    expect(withTheme('wide-gradient').some((c) => caseAnswers(c).oxygenation === 'hypoxemia-wide-gradient')).toBe(true);
    expect(caseAnswers(only('normal-gradient-hypoventilation')).oxygenation).toBe('hypoxemia-normal-gradient');
    expect(caseAnswers(only('failing-compensation')).compensation).toBe('added-respiratory-acidosis');
    expect(interpretAbg(only('delta-ratio').values).gap.deltaVerdict).toBe('added-metabolic-alkalosis');
    expect(interpretAbg(only('albumin-correction').values).gap.value).toBeLessThanOrEqual(ABG_REFERENCE.anionGap.high);
    expect(caseAnswers(only('albumin-correction')).gap).toBe('high');
  });
});

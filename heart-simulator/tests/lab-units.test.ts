import { describe, expect, it } from 'vitest';
import { LAB_TESTS, LAB_TEST_BY_ID } from '@/platform/labs/catalog';
import type { LabObservation, LabTestDefinition } from '@/platform/labs/types';
import {
  convert, convertUnit, flagFor, formatInterval, formatNumber, formatValue, intervalFor, observationProblems, trendOf,
} from '@/platform/labs/units';

const lab = (id: string): LabTestDefinition => {
  const t = LAB_TEST_BY_ID[id];
  if (!t) throw new Error(`the catalog has no ${id}`);
  return t;
};

/** A test definition that does not depend on the catalog's numbers */
const fake = (over: Partial<LabTestDefinition> = {}): LabTestDefinition => ({
  id: 'lab.fake', name: 'Fake analyte', aliases: [], domain: 'chemistry', systemIds: ['hematology-labs'], resultType: 'quantitative',
  specimens: ['serum'], summary: 'A made-up analyte for the unit tests.',
  units: [{ unit: 'mg/dL', system: 'conventional' }, { unit: 'mmol/L', system: 'SI' }],
  conversion: { conventional: 'mg/dL', si: 'mmol/L', factor: 0.25, basis: 'made up' },
  intervals: [{ context: 'adult', low: 10, high: 20, unit: 'mg/dL', sourceIds: [] }],
  indications: [], preanalytical: [], interferences: [], limitations: [], context: [], trends: [], related: [], sourceIds: [], review: 'draft',
  ...over,
});

const obs = (over: Partial<LabObservation> = {}): LabObservation => ({
  testId: 'lab.fake', patientId: 'pt.synthetic-1', collectedAt: 0, status: 'final', value: 10, unit: 'mg/dL', specimen: 'serum', flags: [], ...over,
});

const withConversion = LAB_TESTS.filter((t) => t.conversion);

describe('lab unit conversion', () => {
  it('has conversions to check', () => {
    expect(withConversion.length).toBeGreaterThan(10);
  });

  it('round-trips every catalog conversion (conventional → SI → conventional) within 1e-9 relative', () => {
    const bad: string[] = [];
    withConversion.forEach((t) => {
      [0.07, 1, 4.2, 137, 9876.5].forEach((v) => {
        const si = convert(t, v, 'SI');
        const back = si ? convert(t, si.value, 'conventional') : null;
        if (!si || !back || Math.abs(back.value - v) / v > 1e-9) bad.push(`${t.id}: ${v} → ${si ? si.value : 'null'} → ${back ? back.value : 'null'}`);
        else if (si.unit !== t.conversion!.si || back.unit !== t.conversion!.conventional) bad.push(`${t.id}: wrong unit names ${si.unit} / ${back.unit}`);
      });
    });
    expect(bad, bad.join('\n')).toEqual([]);
  });

  it('gives every conversion a finite positive factor, a basis, and unit names listed in the test’s units', () => {
    const bad: string[] = [];
    withConversion.forEach((t) => {
      const c = t.conversion!;
      const units = t.units.map((u) => u.unit);
      if (typeof c.factor !== 'number' || !isFinite(c.factor) || c.factor <= 0) bad.push(`${t.id}: factor ${String(c.factor)} is not finite and positive`);
      if (!c.basis || !c.basis.trim()) bad.push(`${t.id}: conversion has no basis`);
      if (units.indexOf(c.conventional) < 0) bad.push(`${t.id}: conventional unit "${c.conventional}" is not in units [${units.join(', ')}]`);
      if (units.indexOf(c.si) < 0) bad.push(`${t.id}: SI unit "${c.si}" is not in units [${units.join(', ')}]`);
      const conv = t.units.filter((u) => u.unit === c.conventional)[0];
      const si = t.units.filter((u) => u.unit === c.si)[0];
      // an ion whose two unit names carry the same number may list either name under either system
      if (conv && conv.system !== 'conventional' && c.conventional !== c.si) bad.push(`${t.id}: "${c.conventional}" is the conversion's conventional unit but is listed as ${conv.system}`);
      if (si && si.system !== 'SI' && c.conventional !== c.si) bad.push(`${t.id}: "${c.si}" is the conversion's SI unit but is listed as ${si.system}`);
    });
    expect(bad, `catalog conversion problems (fix the data, not the test):\n${bad.join('\n')}`).toEqual([]);
  });

  it('writes every reference interval in one of the test’s own units', () => {
    const bad: string[] = [];
    LAB_TESTS.forEach((t) => t.intervals.forEach((i) => {
      if (!t.units.some((u) => u.unit === i.unit)) bad.push(`${t.id}: interval "${i.context}" is in "${i.unit}", not in units [${t.units.map((u) => u.unit).join(', ')}]`);
      if (typeof i.low === 'number' && typeof i.high === 'number' && !(i.low < i.high)) bad.push(`${t.id}: interval "${i.context}" has low ${i.low} ≥ high ${i.high}`);
    }));
    expect(bad, `catalog interval problems (fix the data, not the test):\n${bad.join('\n')}`).toEqual([]);
  });

  // Expected values are worked out here from molar masses and unit definitions, independently of the catalog.
  it('glucose 180 mg/dL ≈ 9.99 mmol/L (molar mass 180.16 g/mol)', () => {
    const first = (180 * 10) / 180.16;
    expect(first).toBeCloseTo(9.99, 2);
    const r = convert(lab('lab.glucose'), 180, 'SI');
    expect(r!.unit).toBe('mmol/L');
    expect(Math.abs(r!.value - first) / first).toBeLessThan(0.005);
  });

  it('creatinine 1.0 mg/dL = 88.4 µmol/L (molar mass 113.12 g/mol)', () => {
    const first = (1.0 * 10000) / 113.12;
    expect(first).toBeCloseTo(88.4, 1);
    const r = convert(lab('lab.creatinine'), 1.0, 'SI');
    expect(r!.unit).toBe('µmol/L');
    expect(Math.abs(r!.value - first) / first).toBeLessThan(0.005);
  });

  it('potassium 4.0 mEq/L = 4.0 mmol/L (a monovalent ion)', () => {
    const r = convert(lab('lab.potassium'), 4.0, 'SI');
    expect(r).toEqual({ value: 4.0, unit: 'mmol/L', system: 'SI' });
    expect(convert(lab('lab.potassium'), 4.0, 'conventional')!.value).toBe(4.0);
  });

  it('PaCO2 40 mmHg ≈ 5.33 kPa (1 mmHg = 101 325 / 760 Pa)', () => {
    const first = (40 * (101325 / 760)) / 1000;
    expect(first).toBeCloseTo(5.33, 2);
    const r = convert(lab('lab.paco2'), 40, 'SI');
    expect(r!.unit).toBe('kPa');
    expect(Math.abs(r!.value - first) / first).toBeLessThan(0.005);
  });

  it('hemoglobin 14 g/dL = 140 g/L', () => {
    const r = convert(lab('lab.hemoglobin'), 14, 'SI');
    expect(r!.unit).toBe('g/L');
    expect(r!.value).toBeCloseTo(140, 9);
    expect(convert(lab('lab.hemoglobin'), 140, 'conventional')!.value).toBeCloseTo(14, 9);
  });

  it('refuses to convert when no conversion is defined or the number is not a number', () => {
    const none = fake({ conversion: undefined, noConversionReason: 'assay-specific' });
    expect(convert(none, 5, 'SI')).toBeNull();
    expect(convert(none, 5, 'conventional')).toBeNull();
    expect(convert(fake(), NaN, 'SI')).toBeNull();
    expect(convert(fake({ conversion: { conventional: 'mg/dL', si: 'mmol/L', factor: 0, basis: 'broken' } }), 5, 'conventional')).toBeNull();
    const assaySpecific = LAB_TESTS.filter((t) => !t.conversion);
    expect(assaySpecific.length).toBeGreaterThan(0);
    assaySpecific.forEach((t) => expect(convert(t, 1, 'SI')).toBeNull());
  });

  it('converts between named units only when both are the conversion’s units', () => {
    const t = fake();
    expect(convertUnit(t, 40, 'mg/dL', 'mmol/L')).toBeCloseTo(10, 12);
    expect(convertUnit(t, 10, 'mmol/L', 'mg/dL')).toBeCloseTo(40, 12);
    expect(convertUnit(t, 10, 'mg/dL', 'mg/dL')).toBe(10);
    expect(convertUnit(t, 10, 'g/L', 'mmol/L')).toBeNull();
  });
});

describe('formatting lab values', () => {
  it('keeps a few significant figures and drops trailing zeros', () => {
    expect(formatNumber(5.3328)).toBe('5.333');
    expect(formatNumber(88.4)).toBe('88.4');
    expect(formatNumber(140)).toBe('140');
    expect(formatNumber(0.0555)).toBe('0.0555');
    expect(formatNumber(250000)).toBe('250000');
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(-2.5)).toBe('−2.5');
  });
  it('never shows a missing number as zero', () => {
    expect(formatNumber(NaN)).toBe('—');
    expect(formatValue(Infinity, 'mg/dL')).toBe('—');
  });
  it('adds the unit', () => {
    expect(formatValue(5.33, 'kPa')).toBe('5.33 kPa');
    expect(formatValue(7.4)).toBe('7.4');
  });
  it('prints intervals with one or two bounds', () => {
    expect(formatInterval({ context: 'adult', low: 3.5, high: 5, unit: 'mEq/L', sourceIds: [] })).toBe('3.5–5.0 mEq/L');
    expect(formatInterval({ context: 'adult', low: 135, high: 145, unit: 'mEq/L', sourceIds: [] })).toBe('135–145 mEq/L');
    expect(formatInterval({ context: 'adult', low: 7.35, high: 7.45, unit: '', sourceIds: [] })).toBe('7.35–7.45');
    expect(formatInterval({ context: 'adult', high: 5, unit: 'mg/L', sourceIds: [] })).toBe('≤ 5 mg/L');
    expect(formatInterval({ context: 'adult', low: 60, unit: 'mL/min', sourceIds: [] }, false)).toBe('≥ 60');
    expect(formatInterval({ context: 'adult', unit: 'mg/L', sourceIds: [] })).toBe('—');
  });
});

describe('flagFor', () => {
  const t = fake();
  it('flags below, inside and above the interval, with the bounds inside', () => {
    expect(flagFor(t, 9.9, 'mg/dL')).toBe('low');
    expect(flagFor(t, 10, 'mg/dL')).toBe('normal');
    expect(flagFor(t, 15, 'mg/dL')).toBe('normal');
    expect(flagFor(t, 20, 'mg/dL')).toBe('normal');
    expect(flagFor(t, 20.1, 'mg/dL')).toBe('high');
  });

  it('does not flag a value reported in another unit (no silent conversion)', () => {
    expect(flagFor(t, 15, 'mmol/L')).toBe('unflagged');
    expect(flagFor(t, 15, 'g/L')).toBe('unflagged');
    expect(flagFor(t, 15, '')).toBe('unflagged');
  });

  it('does not flag when there is no interval, or the value is not a number', () => {
    expect(flagFor(fake({ intervals: [] }), 15, 'mg/dL')).toBe('unflagged');
    expect(flagFor(fake({ intervals: [{ context: 'adult', unit: 'mg/dL', sourceIds: [] }] }), 15, 'mg/dL')).toBe('unflagged');
    expect(flagFor(t, NaN, 'mg/dL')).toBe('unflagged');
    expect(flagFor(t, 15, 'mg/dL', 'newborn')).toBe('unflagged');
  });

  it('handles one-sided intervals', () => {
    const upper = fake({ intervals: [{ context: 'adult', high: 5, unit: 'mg/dL', sourceIds: [] }] });
    expect(flagFor(upper, 0, 'mg/dL')).toBe('normal');
    expect(flagFor(upper, 5.01, 'mg/dL')).toBe('high');
    const lower = fake({ intervals: [{ context: 'adult', low: 60, unit: 'mg/dL', sourceIds: [] }] });
    expect(flagFor(lower, 59, 'mg/dL')).toBe('low');
    expect(flagFor(lower, 500, 'mg/dL')).toBe('normal');
  });

  it('picks the sex-specific interval named by the context, and none without one', () => {
    const sexed = fake({
      intervals: [
        { context: 'adult male', low: 13.5, high: 17.5, unit: 'mg/dL', sourceIds: [] },
        { context: 'adult female', low: 12, high: 16, unit: 'mg/dL', sourceIds: [] },
      ],
    });
    expect(flagFor(sexed, 13, 'mg/dL', 'adult male')).toBe('low');
    expect(flagFor(sexed, 13, 'mg/dL', 'adult female')).toBe('normal');
    expect(flagFor(sexed, 17, 'mg/dL', 'adult female')).toBe('high');
    expect(flagFor(sexed, 17, 'mg/dL', 'Adult Male')).toBe('normal');
    expect(flagFor(sexed, 13, 'mg/dL')).toBe('unflagged');
    expect(intervalFor(sexed, 'adult female')!.high).toBe(16);
    expect(intervalFor(sexed)).toBeUndefined();
  });

  it('needs the conditions when two intervals share a context (arterial / venous)', () => {
    const gas = fake({
      intervals: [
        { context: 'adult', low: 35, high: 45, unit: 'mg/dL', conditions: 'arterial blood', sourceIds: [] },
        { context: 'adult', low: 41, high: 51, unit: 'mg/dL', conditions: 'peripheral venous blood', sourceIds: [] },
      ],
    });
    expect(intervalFor(gas, 'adult')).toBeUndefined();
    expect(flagFor(gas, 48, 'mg/dL', 'adult')).toBe('unflagged');
    expect(flagFor(gas, 48, 'mg/dL', { context: 'adult', conditions: 'arterial blood' })).toBe('high');
    expect(flagFor(gas, 48, 'mg/dL', { conditions: 'peripheral venous blood' })).toBe('normal');
  });

  it('works on the catalog: potassium, and creatinine by sex', () => {
    const k = lab('lab.potassium');
    const ki = intervalFor(k)!;
    expect(ki).toBeDefined();
    expect(flagFor(k, (ki.low as number) - 0.5, ki.unit)).toBe('low');
    expect(flagFor(k, ((ki.low as number) + (ki.high as number)) / 2, ki.unit)).toBe('normal');
    expect(flagFor(k, (ki.high as number) + 0.5, ki.unit)).toBe('high');
    expect(flagFor(k, 4, 'mg/dL')).toBe('unflagged');

    const cr = lab('lab.creatinine');
    const male = intervalFor(cr, 'adult male')!;
    const female = intervalFor(cr, 'adult female')!;
    expect(male).toBeDefined();
    expect(female).toBeDefined();
    expect(male).not.toBe(female);
    expect(flagFor(cr, (female.high as number) + 0.05, female.unit, 'adult female')).toBe('high');
    expect(flagFor(cr, (male.low as number) + 0.01, male.unit, 'adult male')).toBe('normal');
    expect(flagFor(cr, 1, male.unit)).toBe('unflagged');
  });
});

describe('trendOf', () => {
  const H = 3600;
  it('reports a rising trend with its change and rate per hour', () => {
    const t = trendOf([obs({ collectedAt: 0, value: 4 }), obs({ collectedAt: 2 * H, value: 5 }), obs({ collectedAt: 4 * H, value: 6 })]);
    expect(t.direction).toBe('rising');
    expect(t.delta).toBeCloseTo(2, 12);
    expect(t.perHour).toBeCloseTo(0.5, 12);
    expect(t.unit).toBe('mg/dL');
    expect(t.testId).toBe('lab.fake');
    expect(t.patientId).toBe('pt.synthetic-1');
    expect(t.points).toEqual([{ at: 0, value: 4 }, { at: 2 * H, value: 5 }, { at: 4 * H, value: 6 }]);
  });

  it('reports a falling trend, whatever order the results arrive in', () => {
    const t = trendOf([obs({ collectedAt: 6 * H, value: 3 }), obs({ collectedAt: 0, value: 6 })]);
    expect(t.direction).toBe('falling');
    expect(t.delta).toBeCloseTo(-3, 12);
    expect(t.perHour).toBeCloseTo(-0.5, 12);
    expect(t.points.map((p) => p.at)).toEqual([0, 6 * H]);
  });

  it('calls a small relative change steady', () => {
    const t = trendOf([obs({ collectedAt: 0, value: 100 }), obs({ collectedAt: H, value: 102 })]);
    expect(t.direction).toBe('steady');
    expect(t.delta).toBeCloseTo(2, 12);
    expect(trendOf([obs({ collectedAt: 0, value: 100 }), obs({ collectedAt: H, value: 110 })]).direction).toBe('rising');
    expect(trendOf([obs({ collectedAt: 0, value: 100 }), obs({ collectedAt: H, value: 90 })]).direction).toBe('falling');
  });

  it('ignores rejected and pending observations, even if a number was recorded', () => {
    const t = trendOf([
      obs({ collectedAt: 0, value: 4 }),
      obs({ collectedAt: H, value: 9, status: 'rejected', rejectReason: 'hemolyzed' }),
      obs({ collectedAt: 2 * H, value: 4.1 }),
      obs({ collectedAt: 3 * H, value: undefined, unit: undefined, status: 'pending' }),
      obs({ collectedAt: 4 * H, value: 99, status: 'pending' }),
      obs({ collectedAt: 5 * H, value: undefined, unit: undefined, status: 'unavailable' }),
    ]);
    expect(t.points).toEqual([{ at: 0, value: 4 }, { at: 2 * H, value: 4.1 }]);
    expect(t.direction).toBe('steady');
  });

  it('says "insufficient data" under two final numeric points', () => {
    const none = trendOf([]);
    expect(none.direction).toBe('insufficient data');
    expect(none.delta).toBeNull();
    expect(none.perHour).toBeNull();
    const one = trendOf([obs({ value: 4 }), obs({ collectedAt: H, status: 'rejected', rejectReason: 'clotted', value: undefined, unit: undefined })]);
    expect(one.direction).toBe('insufficient data');
    expect(one.points).toHaveLength(1);
    expect(one.delta).toBeNull();
    const qualitative = trendOf([obs({ value: undefined, unit: undefined, text: 'positive' }), obs({ collectedAt: H, value: undefined, unit: undefined, text: 'negative' })]);
    expect(qualitative.direction).toBe('insufficient data');
  });

  it('gives no rate when two results share a collection time', () => {
    const t = trendOf([obs({ collectedAt: 0, value: 4 }), obs({ collectedAt: 0, value: 6 })]);
    expect(t.delta).toBeCloseTo(2, 12);
    expect(t.perHour).toBeNull();
  });

  it('never mixes units: converts with the definition, leaves the result out without it', () => {
    const mixed = [obs({ collectedAt: 0, value: 40, unit: 'mg/dL' }), obs({ collectedAt: H, value: 20, unit: 'mmol/L' }), obs({ collectedAt: 2 * H, value: 30, unit: 'mmol/L' })];
    const without = trendOf(mixed);
    expect(without.unit).toBe('mmol/L');
    expect(without.points).toEqual([{ at: H, value: 20 }, { at: 2 * H, value: 30 }]);
    const withDef = trendOf(mixed, fake());
    expect(withDef.points.map((p) => p.value)).toEqual([10, 20, 30]);
    expect(withDef.direction).toBe('rising');
  });

  it('keeps to one test and one patient', () => {
    const t = trendOf([obs({ collectedAt: 0, value: 1, patientId: 'pt.other' }), obs({ collectedAt: H, value: 4 }), obs({ collectedAt: 2 * H, value: 8, testId: 'lab.else' }), obs({ collectedAt: 3 * H, value: 5 })]);
    expect(t.points).toEqual([{ at: H, value: 4 }, { at: 3 * H, value: 5 }]);
  });
});

describe('observationProblems', () => {
  const t = fake();
  it('accepts well-formed observations', () => {
    expect(observationProblems(obs({ resultedAt: 600 }), t)).toEqual([]);
    expect(observationProblems(obs({ status: 'pending', value: undefined, unit: undefined }), t)).toEqual([]);
    expect(observationProblems(obs({ status: 'rejected', value: undefined, unit: undefined, rejectReason: 'hemolyzed' }), t)).toEqual([]);
    expect(observationProblems(obs({ value: undefined, unit: undefined, text: 'positive' }), fake({ resultType: 'qualitative', units: [] })).length).toBe(0);
  });

  it('catches a unit that is not one of the test’s units', () => {
    const p = observationProblems(obs({ unit: 'g/L' }), t);
    expect(p).toHaveLength(1);
    expect(p[0]).toContain('"g/L"');
    expect(p[0]).toContain('mg/dL');
  });

  it('catches a value on a rejected sample, and a missing reject reason', () => {
    const p = observationProblems(obs({ status: 'rejected', rejectReason: 'hemolyzed' }), t);
    expect(p.some((x) => x.indexOf('rejected sample must not carry a result') >= 0)).toBe(true);
    const q = observationProblems(obs({ status: 'rejected', value: undefined, unit: undefined }), t);
    expect(q).toEqual(['rejected sample has no reject reason']);
  });

  it('catches the other malformed records', () => {
    const has = (o: LabObservation, part: string) => expect(observationProblems(o, t).join(' | ')).toContain(part);
    has(obs({ status: 'pending' }), 'pending result must not carry a value');
    has(obs({ value: undefined, unit: undefined }), 'neither a value nor a text result');
    has(obs({ unit: undefined }), 'value has no unit');
    has(obs({ value: NaN }), 'not a finite number');
    has(obs({ rejectReason: 'clotted' }), 'not rejected');
    has(obs({ collectedAt: 100, resultedAt: 50 }), 'resulted before it was collected');
    has(obs({ specimen: 'CSF' }), 'specimen "CSF"');
    has(obs({ testId: 'lab.other' }), 'not "lab.fake"');
    has(obs({ intervalContext: 'newborn' }), 'interval context "newborn"');
  });

  it('works against a catalog definition', () => {
    const k = lab('lab.potassium');
    const good: LabObservation = { testId: k.id, patientId: 'pt.synthetic-1', collectedAt: 0, resultedAt: 900, status: 'final', value: 4.1, unit: k.units[0].unit, specimen: k.specimens[0], flags: [] };
    expect(observationProblems(good, k)).toEqual([]);
    expect(observationProblems({ ...good, unit: 'mg/dL' }, k).length).toBeGreaterThan(0);
  });
});

/**
 * Pure helpers for laboratory values: unit conversion, flags against an illustrative reference interval, trends and
 * sanity checks on an observation. Teaching only — synthetic patients, never patient care.
 *
 * The rule throughout: never guess. When no conversion is defined, no interval applies or a unit is not the one the
 * interval is written in, the answer is null / 'unflagged' / 'insufficient data', never a plausible-looking number.
 */
import type { Flag, LabObservation, LabTestDefinition, LabTrend, ReferenceInterval } from './types';

export type UnitSystem = 'conventional' | 'SI';

export interface ConvertedValue { value: number; unit: string; system: UnitSystem }

/**
 * Convert a value to the other unit system with the definition's own factor (conventional × factor = SI).
 * `value` is taken to be in the opposite system's unit. Null when the test has no conversion (assay-specific
 * results), the factor is unusable or the value is not a finite number.
 */
export function convert(test: LabTestDefinition, value: number, toSystem: UnitSystem): ConvertedValue | null {
  const c = test.conversion;
  if (!c || !isFinite(value) || !isFinite(c.factor) || c.factor <= 0) return null;
  return toSystem === 'SI'
    ? { value: value * c.factor, unit: c.si, system: 'SI' }
    : { value: value / c.factor, unit: c.conventional, system: 'conventional' };
}

/** Which system a unit name belongs to for this test, from its conversion or its unit list; null when unknown */
export function systemOfUnit(test: LabTestDefinition, unit: string): UnitSystem | null {
  const c = test.conversion;
  // conventional first: for ions such as potassium both names are valid and the number is the same
  if (c && unit === c.conventional) return 'conventional';
  if (c && unit === c.si) return 'SI';
  for (let i = 0; i < test.units.length; i++) if (test.units[i].unit === unit) return test.units[i].system;
  return null;
}

/** Convert a value from one named unit of the test to another. Null unless both are the conversion's two units. */
export function convertUnit(test: LabTestDefinition, value: number, fromUnit: string, toUnit: string): number | null {
  if (!isFinite(value)) return null;
  if (fromUnit === toUnit) return value;
  const c = test.conversion;
  if (!c) return null;
  if (fromUnit === c.conventional && toUnit === c.si) { const r = convert(test, value, 'SI'); return r ? r.value : null; }
  if (fromUnit === c.si && toUnit === c.conventional) { const r = convert(test, value, 'conventional'); return r ? r.value : null; }
  return null;
}

/**
 * A number for display: at most `digits` significant figures, no trailing zeros, no exponent for ordinary lab
 * values, a real minus sign. Not-a-number is shown as a dash, never as zero.
 */
export function formatNumber(value: number, digits = 4): string {
  if (typeof value !== 'number' || !isFinite(value)) return '—';
  if (value === 0) return '0';
  const abs = Math.abs(value);
  let text: string;
  if (abs >= Math.pow(10, digits)) text = String(Math.round(abs));
  else if (abs < 1e-6) text = abs.toExponential(Math.max(0, digits - 1));
  else {
    const magnitude = Math.floor(Math.log(abs) / Math.LN10);
    const decimals = Math.min(12, Math.max(0, digits - 1 - magnitude));
    text = abs.toFixed(decimals);
    if (text.indexOf('.') >= 0) text = text.replace(/0+$/, '').replace(/\.$/, '');
  }
  if (text === '0') return '0';
  return value < 0 ? `−${text}` : text;
}

/** A value with its unit, e.g. "5.33 kPa" */
export function formatValue(value: number, unit?: string, digits = 4): string {
  const n = formatNumber(value, digits);
  return unit && n !== '—' ? `${n} ${unit}` : n;
}

/** "3.5–5.0 mEq/L", "≤ 5 mg/L", "≥ 60 …" — an interval as it is printed on a report */
export function formatInterval(i: ReferenceInterval, withUnit = true): string {
  const u = withUnit && i.unit ? ` ${i.unit}` : '';
  const has = (n: number | undefined): n is number => typeof n === 'number' && isFinite(n);
  if (has(i.low) && has(i.high)) {
    // both bounds to the same number of decimals, as on a report: 3.5–5.0, not 3.5–5
    let low = formatNumber(i.low);
    let high = formatNumber(i.high);
    const decimals = (s: string) => (s.indexOf('.') >= 0 ? s.length - s.indexOf('.') - 1 : 0);
    const d = Math.max(decimals(low), decimals(high));
    if (d > 0 && d <= 4 && low.indexOf('e') < 0 && high.indexOf('e') < 0) {
      if (decimals(low) < d) low = (i.low < 0 ? '−' : '') + Math.abs(i.low).toFixed(d);
      if (decimals(high) < d) high = (i.high < 0 ? '−' : '') + Math.abs(i.high).toFixed(d);
    }
    return `${low}–${high}${u}`;
  }
  if (has(i.high)) return `≤ ${formatNumber(i.high)}${u}`;
  if (has(i.low)) return `≥ ${formatNumber(i.low)}${u}`;
  return '—';
}

/** Which interval to read a result against: the context alone, or the context plus the conditions (e.g. specimen) */
export type IntervalContext = string | { context?: string; conditions?: string; unit?: string };

const same = (a: string | undefined, b: string | undefined) => (a ?? '').trim().toLowerCase() === (b ?? '').trim().toLowerCase();

/**
 * The reference interval that applies, or undefined when none can be chosen without guessing.
 *  - with a context: the interval whose context matches exactly (case-insensitive). Several can share a context and
 *    differ by conditions (arterial / venous): then the conditions must be named too, or there is no answer.
 *  - without a context: the test's only interval, or its only plain 'adult' interval. A test with separate
 *    male / female intervals has no answer until the context says which.
 *  - `unit` narrows the choice to intervals written in that unit.
 */
export function intervalFor(test: LabTestDefinition, context?: IntervalContext): ReferenceInterval | undefined {
  const want = typeof context === 'string' ? { context } : context ?? {};
  let pool = test.intervals;
  if (want.unit) pool = pool.filter((i) => i.unit === want.unit);
  if (want.context && want.context.trim()) pool = pool.filter((i) => same(i.context, want.context));
  else if (pool.length > 1) pool = pool.filter((i) => same(i.context, 'adult'));
  if (want.conditions && want.conditions.trim()) pool = pool.filter((i) => same(i.conditions, want.conditions));
  return pool.length === 1 ? pool[0] : undefined;
}

/**
 * Low / normal / high against the applicable illustrative interval (bounds are inside the interval).
 * 'unflagged' when the value is not a number, no single interval applies, the interval has no bounds, or the unit
 * is not the unit the interval is written in — the value is never converted behind the reader's back.
 */
export function flagFor(test: LabTestDefinition, value: number, unit: string, context?: IntervalContext): Flag {
  if (typeof value !== 'number' || !isFinite(value)) return 'unflagged';
  const i = intervalFor(test, context);
  if (!i || i.unit !== unit) return 'unflagged';
  const hasLow = typeof i.low === 'number' && isFinite(i.low);
  const hasHigh = typeof i.high === 'number' && isFinite(i.high);
  if (!hasLow && !hasHigh) return 'unflagged';
  if (hasLow && value < (i.low as number)) return 'low';
  if (hasHigh && value > (i.high as number)) return 'high';
  return 'normal';
}

/** A change smaller than this fraction of the first value reads as 'steady' */
export const STEADY_RELATIVE_THRESHOLD = 0.05;

/**
 * The trend of one test in one patient. Only final, numeric results count: pending, unavailable and rejected
 * samples are ignored (a rejected sample's number, if one was recorded, is not a result). Points are ordered by
 * collection time — a result describes the patient when the blood was drawn, not when it was read.
 *
 * All points are in the unit of the most recent result. A result in the test's other unit is converted when the
 * definition is passed and has a conversion; otherwise it is left out rather than mixed in.
 * Observations of a different test or patient than the most recent one are left out too.
 */
export function trendOf(observations: LabObservation[], test?: LabTestDefinition, threshold = STEADY_RELATIVE_THRESHOLD): LabTrend {
  const usable = observations
    .filter((o) => o.status === 'final' && typeof o.value === 'number' && isFinite(o.value) && isFinite(o.collectedAt))
    .slice()
    .sort((a, b) => a.collectedAt - b.collectedAt);
  const last = usable.length ? usable[usable.length - 1] : observations[observations.length - 1];
  const testId = last ? last.testId : test ? test.id : '';
  const patientId = last ? last.patientId : '';
  const unit = (usable.length ? usable[usable.length - 1].unit : undefined) ?? '';

  const points: { at: number; value: number }[] = [];
  usable.forEach((o) => {
    if (o.testId !== testId || o.patientId !== patientId) return;
    const v = o.value as number;
    const u = o.unit ?? '';
    if (u === unit) { points.push({ at: o.collectedAt, value: v }); return; }
    const converted = test && test.id === testId ? convertUnit(test, v, u, unit) : null;
    if (converted !== null) points.push({ at: o.collectedAt, value: converted });
  });

  if (points.length < 2) return { testId, patientId, points, unit, delta: null, perHour: null, direction: 'insufficient data' };
  const first = points[0];
  const end = points[points.length - 1];
  const delta = end.value - first.value;
  const hours = (end.at - first.at) / 3600;
  const perHour = hours > 0 ? delta / hours : null;
  const scale = Math.abs(first.value);
  const steady = scale > 0 ? Math.abs(delta) / scale < threshold : delta === 0;
  return { testId, patientId, points, unit, delta, perHour, direction: steady ? 'steady' : delta > 0 ? 'rising' : 'falling' };
}

/**
 * What is wrong with an observation as a record (not what it means clinically). An empty list means it is
 * well-formed. Used to check synthetic cases before they reach a learner.
 */
export function observationProblems(obs: LabObservation, test: LabTestDefinition): string[] {
  const out: string[] = [];
  const hasValue = obs.value !== undefined && obs.value !== null;
  const hasText = typeof obs.text === 'string' && obs.text.trim() !== '';
  const hasUnit = typeof obs.unit === 'string' && obs.unit.trim() !== '';

  if (obs.testId !== test.id) out.push(`observation is for "${obs.testId}", not "${test.id}"`);

  if (hasValue && (typeof obs.value !== 'number' || !isFinite(obs.value as number))) out.push('value is not a finite number');
  if (hasUnit && !test.units.some((u) => u.unit === obs.unit)) {
    out.push(`unit "${obs.unit}" is not one of the test's units (${test.units.map((u) => u.unit).join(', ') || 'none'})`);
  }
  if (hasValue && !hasUnit && test.units.length > 0) out.push('value has no unit');
  if (hasUnit && !hasValue && obs.status === 'final' && !hasText) out.push('unit given without a value');

  if (obs.status === 'rejected') {
    if (hasValue || hasText) out.push('a rejected sample must not carry a result (value or text present)');
    if (!obs.rejectReason) out.push('rejected sample has no reject reason');
  } else {
    if (obs.rejectReason) out.push(`reject reason "${obs.rejectReason}" on a sample that is not rejected`);
    if (obs.status === 'final') {
      if (!hasValue && !hasText) out.push('final result has neither a value nor a text result');
    } else if (hasValue || hasText) {
      out.push(`a ${obs.status} result must not carry a value or text`);
    }
  }

  if (!isFinite(obs.collectedAt)) out.push('collection time is missing');
  if (obs.resultedAt !== undefined) {
    if (!isFinite(obs.resultedAt)) out.push('result time is not a number');
    else if (obs.resultedAt < obs.collectedAt) out.push('resulted before it was collected');
    if (obs.status === 'pending') out.push('a pending result has a result time');
  }
  if (test.specimens.length > 0 && test.specimens.indexOf(obs.specimen) < 0) {
    out.push(`specimen "${obs.specimen}" is not one the test is run on (${test.specimens.join(', ')})`);
  }
  if (obs.intervalContext && !test.intervals.some((i) => same(i.context, obs.intervalContext))) {
    out.push(`interval context "${obs.intervalContext}" matches none of the test's reference intervals`);
  }
  return out;
}

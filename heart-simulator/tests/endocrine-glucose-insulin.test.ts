import { describe, expect, it } from 'vitest';
import {
  GLUCOSE_FLOOR, GLUCOSE_SET_POINT, HIGH_AFTER_MEAL, LONG_PLATEAU_HEIGHT, LOW_ALERT, LOW_SIGNIFICANT, MAX_EVENTS, MEAL_DURATION_MIN, MEAL_LOAD,
  MINUTES_PER_DAY, MODEL_LIMITS, PHYSIOLOGIES, PRESETS, RAPID_DURATION_MIN, RAPID_PEAK_HEIGHT, RAPID_PEAK_MIN, RENAL_THRESHOLD, SAMPLE_MIN,
  SECRETION_MAX_RESISTANT, SECRETION_OFF_GLUCOSE,
  annotate, counterregulation, formatTime, glucagonTarget, hepaticOutput, insulinShapeAction, mealAbsorption, normalizeSchedule, sampleAt,
  secretionTarget, simulateDay, simulateSamples, snapTime, stressLevel, summarize, toMmol,
  type MealSize, type ScheduleEvent,
} from '@/systems/endocrine/lib/glucoseInsulin';
import * as lib from '@/systems/endocrine/lib/glucoseInsulin';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';

const preset = (id: string) => { const p = PRESETS.filter((x) => x.id === id)[0]; if (!p) throw new Error(id); return p; };
const run = (id: string) => simulateDay(preset(id).physiology, preset(id).schedule);
const meal = (at: number, size: MealSize = 'meal'): ScheduleEvent => ({ id: `m${at}`, kind: 'meal', at, size });
const rapid = (at: number): ScheduleEvent => ({ id: `r${at}`, kind: 'insulin', at, shape: 'rapid' });
const long = (at: number): ScheduleEvent => ({ id: `l${at}`, kind: 'insulin', at, shape: 'long' });

describe('building blocks', () => {
  it('formats and snaps times', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(7 * 60 + 5)).toBe('07:05');
    expect(formatTime(MINUTES_PER_DAY + 30)).toBe('00:30');
    expect(snapTime(7 * 60 + 8)).toBe(7 * 60 + 15);
    expect(snapTime(MINUTES_PER_DAY)).toBe(0);
    expect(snapTime(-15)).toBe(MINUTES_PER_DAY - 15);
    expect(toMmol(90)).toBe(5);
  });

  it('a meal is one hump whose area is its load, bigger for bigger meals', () => {
    const sizes: MealSize[] = ['snack', 'meal', 'large'];
    for (const size of sizes) {
      let area = 0;
      for (let t = 1; t <= MEAL_DURATION_MIN; t++) area += mealAbsorption(size, t);
      expect(area / MEAL_LOAD[size], size).toBeGreaterThan(0.97);
      expect(area / MEAL_LOAD[size], size).toBeLessThanOrEqual(1.001);
    }
    expect(mealAbsorption('meal', 0)).toBe(0);
    expect(mealAbsorption('meal', MEAL_DURATION_MIN + 1)).toBe(0);
    expect(MEAL_LOAD.snack).toBeLessThan(MEAL_LOAD.meal);
    expect(MEAL_LOAD.meal).toBeLessThan(MEAL_LOAD.large);
  });

  it('the rapid shape peaks early and ends; the long shape is flat and sums to a steady background when repeated daily', () => {
    expect(insulinShapeAction('rapid', 0)).toBe(0);
    expect(insulinShapeAction('rapid', RAPID_PEAK_MIN)).toBeCloseTo(RAPID_PEAK_HEIGHT, 6);
    expect(insulinShapeAction('rapid', 30)).toBeLessThan(RAPID_PEAK_HEIGHT);
    expect(insulinShapeAction('rapid', 240)).toBeLessThan(RAPID_PEAK_HEIGHT * 0.25);
    expect(insulinShapeAction('rapid', RAPID_DURATION_MIN)).toBe(0);
    expect(insulinShapeAction('long', 600)).toBe(LONG_PLATEAU_HEIGHT);
    for (const dt of [1, 30, 60, 119, 500, 1439]) {
      expect(insulinShapeAction('long', dt) + insulinShapeAction('long', dt + MINUTES_PER_DAY), String(dt)).toBeCloseTo(LONG_PLATEAU_HEIGHT, 6);
    }
  });

  it('stress ramps up, holds and wears off', () => {
    expect(stressLevel(120, 0)).toBe(0);
    expect(stressLevel(120, 15)).toBeCloseTo(0.5);
    expect(stressLevel(120, 60)).toBe(1);
    expect(stressLevel(120, 135)).toBeCloseTo(0.5);
    expect(stressLevel(120, 200)).toBe(0);
  });

  it('the pancreas: insulin rises with glucose and shuts off when low; glucagon does the opposite', () => {
    expect(secretionTarget(GLUCOSE_SET_POINT, 'normal')).toBe(1);
    expect(secretionTarget(160, 'normal')).toBeGreaterThan(secretionTarget(120, 'normal'));
    expect(secretionTarget(SECRETION_OFF_GLUCOSE, 'normal')).toBe(0);
    expect(secretionTarget(400, 'resistant')).toBe(SECRETION_MAX_RESISTANT);
    expect(secretionTarget(400, 'normal')).toBeGreaterThan(SECRETION_MAX_RESISTANT);
    expect(secretionTarget(300, 'absent')).toBe(0);
    expect(glucagonTarget(GLUCOSE_SET_POINT, 'normal')).toBe(1);
    expect(glucagonTarget(55, 'normal')).toBeGreaterThan(glucagonTarget(75, 'normal'));
    expect(glucagonTarget(160, 'normal')).toBeLessThan(1);
    // without insulin from the neighbouring beta cells a meal does not suppress glucagon
    expect(glucagonTarget(160, 'absent')).toBe(1);
    expect(counterregulation(90)).toBe(0);
    expect(counterregulation(40)).toBe(1);
  });

  it('the liver: insulin lowers its output; glucagon, stress and adrenaline raise it; it never goes negative', () => {
    const base = hepaticOutput(1, 1, 0, 0);
    expect(hepaticOutput(3, 1, 0, 0)).toBeLessThan(base);
    expect(hepaticOutput(0, 1, 0, 0)).toBeGreaterThan(base);
    expect(hepaticOutput(1, 3, 0, 0)).toBeGreaterThan(base);
    expect(hepaticOutput(1, 1, 1, 0)).toBeGreaterThan(base);
    expect(hepaticOutput(1, 1, 0, 1)).toBeGreaterThan(base);
    expect(hepaticOutput(50, 1, 0, 0)).toBeGreaterThan(0);
  });
});

describe('schedule', () => {
  it('snaps times, drops invalid and duplicate events, sorts and caps the list', () => {
    const messy = [
      meal(12 * 60 + 4), rapid(600), rapid(600), long(1320),
      { id: 'bad1', kind: 'exercise', at: 300, duration: 45 } as ScheduleEvent,
      { id: 'bad2', kind: 'meal', at: 300, size: 'huge' } as unknown as ScheduleEvent,
      { id: 'bad3', kind: 'insulin', at: NaN, shape: 'rapid' } as ScheduleEvent,
      { id: 'bad4', kind: 'insulin', at: 100, shape: 'mixed', units: 10 } as unknown as ScheduleEvent,
    ];
    const clean = normalizeSchedule(messy);
    expect(clean.map((e) => `${e.kind}@${e.at}`)).toEqual(['insulin@600', 'meal@720', 'insulin@1320']);
    const many: ScheduleEvent[] = [];
    for (let i = 0; i < 30; i++) many.push(meal(i * 30));
    expect(normalizeSchedule(many)).toHaveLength(MAX_EVENTS);
  });

  it('insulin events carry a shape and nothing else: no size, units or dose field survives', () => {
    const e = normalizeSchedule([{ id: 'x', kind: 'insulin', at: 600, shape: 'rapid', units: 8, dose: 8, amount: 2 } as unknown as ScheduleEvent])[0];
    expect(Object.keys(e).sort()).toEqual(['at', 'id', 'kind', 'shape']);
    // doubling up at the same minute is not a way to make a bigger shape
    const one = simulateDay('normal', [rapid(600)]).summary.min;
    const two = simulateDay('normal', [rapid(600), { ...rapid(600), id: 'again' }]).summary.min;
    expect(two).toBe(one);
  });

  it('the lib exports nothing that names a dose, ratio or correction factor', () => {
    const words = Object.keys(lib).join('_').replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase().split('_');
    for (const word of ['dose', 'doses', 'unit', 'units', 'ratio', 'correction', 'carb', 'carbs', 'bolus']) expect(words, word).not.toContain(word);
  });
});

describe('simulation', () => {
  it('is deterministic and samples the whole day', () => {
    const a = simulateSamples('normal', preset('normal-day').schedule);
    const b = simulateSamples('normal', preset('normal-day').schedule);
    expect(a).toEqual(b);
    expect(a).toHaveLength(MINUTES_PER_DAY / SAMPLE_MIN + 1);
    expect(a[0].t).toBe(0);
    expect(a[a.length - 1].t).toBe(MINUTES_PER_DAY);
    expect(sampleAt(a, 8 * 60).t).toBe(8 * 60);
    // the day repeats, so it ends where it began
    expect(Math.abs(a[0].glucose - a[a.length - 1].glucose)).toBeLessThan(1);
    for (const s of a) {
      expect(isFinite(s.glucose) && isFinite(s.insulin) && isFinite(s.glucagon)).toBe(true);
      expect(s.insulin).toBeCloseTo(s.endogenousInsulin + s.placedInsulin, 9);
    }
  });

  it('normal fasting: glucose holds at the set point with both hormones at their fasting level', () => {
    const r = run('fast');
    expect(r.summary.min).toBe(GLUCOSE_SET_POINT);
    expect(r.summary.max).toBe(GLUCOSE_SET_POINT);
    expect(r.samples[100].insulin).toBeCloseTo(1, 3);
    expect(r.samples[100].glucagon).toBeCloseTo(1, 3);
  });

  it('normal meals: a modest peak, insulin up, glucagon down, back to fasting, never low', () => {
    const r = run('normal-day');
    expect(r.summary.max).toBeGreaterThan(110);
    expect(r.summary.max).toBeLessThan(HIGH_AFTER_MEAL);
    expect(r.summary.min).toBeGreaterThanOrEqual(LOW_ALERT);
    const afterBreakfast = sampleAt(r.samples, 8 * 60 + 30);
    expect(afterBreakfast.insulin).toBeGreaterThan(2);
    expect(afterBreakfast.glucagon).toBeLessThan(1);
    expect(r.summary.early).toBe(GLUCOSE_SET_POINT);
    // a larger meal gives a higher peak
    const peak = (size: MealSize) => simulateDay('normal', [meal(720, size)]).summary.max;
    expect(peak('snack')).toBeLessThan(peak('meal'));
    expect(peak('meal')).toBeLessThan(peak('large'));
  });

  it('no insulin: high all day, including fasting, with no insulin trace', () => {
    const r = run('no-insulin');
    expect(r.summary.min).toBeGreaterThan(RENAL_THRESHOLD);
    expect(r.summary.minutesAboveHigh).toBe(MINUTES_PER_DAY);
    expect(r.samples.every((s) => s.insulin === 0)).toBe(true);
    // urinary loss stops it rising without limit
    expect(r.summary.max).toBeLessThan(700);
  });

  it('no insulin with a background shape alone holds fasting glucose; adding mealtime shapes covers the meals', () => {
    const background = simulateDay('absent', [long(22 * 60)]);
    expect(Math.abs(background.summary.mean - GLUCOSE_SET_POINT)).toBeLessThanOrEqual(2);
    const r = run('replaced');
    expect(r.summary.max).toBeLessThan(HIGH_AFTER_MEAL);
    expect(r.summary.min).toBeGreaterThanOrEqual(LOW_ALERT);
    // far better than the same meals with the background shape only
    const uncovered = simulateDay('absent', preset('no-insulin').schedule.concat([long(22 * 60)]));
    expect(uncovered.summary.max).toBeGreaterThan(r.summary.max + 50);
  });

  it('a mealtime shape with no meal causes a low, and counterregulation answers it', () => {
    const r = run('missed-meal');
    expect(r.summary.min).toBeLessThan(LOW_SIGNIFICANT);
    expect(r.summary.min).toBeGreaterThan(GLUCOSE_FLOOR);
    expect(r.summary.minAt).toBeGreaterThan(12 * 60);
    expect(r.summary.minAt).toBeLessThan(15 * 60);
    const nadir = sampleAt(r.samples, r.summary.minAt);
    expect(nadir.glucagon).toBeGreaterThan(2);
    expect(nadir.counterregulation).toBeGreaterThan(0);
    // in the normal model the same shape is partly absorbed: the pancreas switches its own insulin off
    const normal = simulateDay('normal', [rapid(12 * 60 + 15)]);
    expect(sampleAt(normal.samples, normal.summary.minAt).endogenousInsulin).toBeLessThan(0.1);
    expect(normal.summary.min).toBeGreaterThan(r.summary.min);
  });

  it('late mealtime shapes give an early high and a late low', () => {
    const r = run('late-shape');
    expect(r.summary.max).toBeGreaterThan(HIGH_AFTER_MEAL);
    expect(r.summary.min).toBeLessThan(LOW_ALERT);
    const high = sampleAt(r.samples, 9 * 60).glucose, low = sampleAt(r.samples, 11 * 60).glucose;
    expect(high).toBeGreaterThan(HIGH_AFTER_MEAL);
    expect(low).toBeLessThan(LOW_ALERT + 5);
  });

  it('exercise: a healthy pancreas compensates; a placed shape cannot', () => {
    const onBoard = run('exercise');
    const without = run('replaced');
    expect(onBoard.summary.min).toBeLessThan(LOW_ALERT);
    expect(onBoard.summary.min).toBeLessThan(without.summary.min - 10);
    const normal = simulateDay('normal', preset('normal-day').schedule.concat([{ id: 'x', kind: 'exercise', at: 14 * 60, duration: 60 }]));
    expect(normal.summary.min).toBeGreaterThanOrEqual(LOW_ALERT);
    const during = sampleAt(normal.samples, 15 * 60);
    expect(during.insulin).toBeLessThan(1);
    expect(during.glucagon).toBeGreaterThan(1);
  });

  it('insulin resistance: more insulin AND more glucose than normal, fasting and after meals', () => {
    const resistant = run('resistance');
    const normal = run('normal-day');
    expect(resistant.summary.early).toBeGreaterThan(normal.summary.early + 5);
    expect(sampleAt(resistant.samples, 360).insulin).toBeGreaterThan(1.5);
    expect(resistant.summary.max).toBeGreaterThan(normal.summary.max + 30);
    expect(resistant.summary.mean).toBeGreaterThan(normal.summary.mean);
    for (let t = 0; t < MINUTES_PER_DAY; t += 60) expect(sampleAt(resistant.samples, t).insulin, String(t)).toBeGreaterThan(sampleAt(normal.samples, t).insulin);
  });

  it('stress raises glucose without food, far more when the pancreas cannot answer', () => {
    const stress: ScheduleEvent = { id: 's', kind: 'stress', at: 10 * 60, duration: 360 };
    const normal = simulateDay('normal', [stress]);
    const resistant = simulateDay('resistant', [stress]);
    const absent = simulateDay('absent', [long(22 * 60), stress]);
    expect(normal.summary.max).toBeGreaterThan(GLUCOSE_SET_POINT + 5);
    expect(normal.summary.max).toBeLessThan(HIGH_AFTER_MEAL);
    expect(sampleAt(normal.samples, 14 * 60).insulin).toBeGreaterThan(1.5);
    expect(resistant.summary.max - simulateDay('resistant', []).summary.max).toBeGreaterThan(normal.summary.max - GLUCOSE_SET_POINT);
    expect(absent.summary.max).toBeGreaterThan(normal.summary.max + 30);
  });

  it('summaries add up', () => {
    const r = run('late-shape');
    const again = summarize(r.samples);
    expect(again).toEqual(r.summary);
    expect(r.summary.minutesBelowSignificant).toBeLessThanOrEqual(r.summary.minutesBelowAlert);
    expect(r.summary.minutesBelowAlert % SAMPLE_MIN).toBe(0);
    expect(r.summary.min).toBeLessThanOrEqual(r.summary.mean);
    expect(r.summary.mean).toBeLessThanOrEqual(r.summary.max);
    expect(r.summary.minutesBelowAlert + r.summary.minutesAboveHigh).toBeLessThanOrEqual(MINUTES_PER_DAY);
  });
});

describe('annotations and presets', () => {
  it('every preset runs, is within the event limit and has well-formed, known links', () => {
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const p of PRESETS) {
      expect(p.schedule.length, p.id).toBeLessThanOrEqual(MAX_EVENTS);
      expect(normalizeSchedule(p.schedule), p.id).toHaveLength(p.schedule.length);
      expect(p.lookFor.length, p.id).toBeGreaterThan(30);
      const r = simulateDay(p.physiology, p.schedule);
      expect(r.annotations.length, p.id).toBeGreaterThan(0);
      for (const a of r.annotations) {
        expect(markupErrors(a.text), `${p.id}: ${a.title}`).toEqual([]);
        expect(refsIn(a.text).map((x) => x.targetId).filter((id) => !knownId(id)), `${p.id}: ${a.title}`).toEqual([]);
        expect(a.at).toBeGreaterThanOrEqual(0);
        expect(a.at).toBeLessThan(MINUTES_PER_DAY);
      }
    }
    expect(PHYSIOLOGIES.map((p) => p.id)).toEqual(['normal', 'absent', 'resistant']);
    expect(MODEL_LIMITS.length).toBeGreaterThanOrEqual(5);
  });

  it('explains each meal, each low with its symptoms, and sustained highs', () => {
    const normal = run('normal-day').annotations;
    expect(normal.filter((a) => /^(Meal|Large meal|Snack) at /.test(a.title))).toHaveLength(3);
    expect(normal.some((a) => a.tone === 'low' || a.tone === 'high')).toBe(false);

    const missed = run('missed-meal').annotations.filter((a) => a.tone === 'low');
    expect(missed.length).toBeGreaterThan(0);
    expect(missed[0].text).toMatch(/sweating/);
    expect(missed[0].text).toMatch(/confusion/);
    expect(missed[0].text).toMatch(/find\.hypoglycemia-symptoms/);

    const none = run('no-insulin').annotations;
    expect(none.some((a) => /Sustained high/.test(a.title))).toBe(true);
    expect(none[0].text).toMatch(/ketone/);

    const mealOnly = annotate('absent', [meal(720), rapid(705)], simulateSamples('absent', [meal(720), rapid(705)]));
    expect(mealOnly.some((a) => a.title === 'No background insulin')).toBe(true);

    const stacked = simulateDay('absent', [long(1320), meal(720), rapid(705), rapid(780)]).annotations;
    expect(stacked.some((a) => /Overlapping shapes/.test(a.title))).toBe(true);
  });

  it('no annotation or label gives an amount of insulin', () => {
    const texts: string[] = MODEL_LIMITS.slice();
    for (const p of PRESETS) {
      texts.push(p.title, p.lookFor);
      for (const a of simulateDay(p.physiology, p.schedule).annotations) texts.push(a.title, a.text);
    }
    for (const t of texts) {
      expect(t, t).not.toMatch(/\b\d+(\.\d+)?\s*(units?|IU|U\/kg|mL|g of carb)/i);
      expect(t, t).not.toMatch(/correction factor|carbohydrate ratio|carb ratio/i);
    }
  });
});

/**
 * Glucose–insulin lab: a small deterministic teaching model of one day of blood glucose, insulin and glucagon.
 *
 * TEACHING MODEL: simplified, not validated, not reviewed by a clinician, not for patient care.
 *
 * What it is: one glucose pool with four flows (gut absorption, liver output, insulin-independent use,
 * insulin-dependent use), a pancreas that sets insulin and glucagon from the glucose level, and fixed-shape
 * "teaching insulin profiles". Hormones are shown RELATIVE to the fasting level of the normal model (1 = fasting).
 *
 * What it deliberately is not: a dosing calculator. Insulin shapes have no units and no adjustable size, meals have
 * no carbohydrate amount, and nothing here returns a dose, a correction factor or a carbohydrate ratio.
 * Every constant below is an illustrative choice, tuned so the curves have the right SHAPE, not fitted to data.
 */

// ── Time ────────────────────────────────────────────────────────────────────────────────────────────────────
export const MINUTES_PER_DAY = 1440;
/** Internal integration step (minutes) */
export const STEP_MIN = 1;
/** Spacing of the recorded samples (minutes) */
export const SAMPLE_MIN = 5;
/** The same day is repeated; these days run first so the recorded day starts from a settled state */
export const WARMUP_DAYS = 2;
/** Schedule times snap to this many minutes */
export const TIME_GRID_MIN = 15;
export const MAX_EVENTS = 12;

// ── Glucose pool (mg/dL and mg/dL per minute) ───────────────────────────────────────────────────────────────
/** Fasting set point of the normal model */
export const GLUCOSE_SET_POINT = 90;
export const MGDL_PER_MMOL = 18;
/** Liver glucose output at fasting hormone levels */
export const HEPATIC_OUTPUT_BASE = 1.0;
/** Insulin-independent use (mostly brain); it saturates, so it does not rise above this when glucose is high */
export const INSULIN_INDEPENDENT_USE = 0.7;
/** Insulin-dependent use (muscle, fat) at fasting insulin and set-point glucose */
export const INSULIN_DEPENDENT_USE = 0.3;
/** Above this level glucose spills into urine */
export const RENAL_THRESHOLD = 180;
/** Urinary loss per mg/dL above the renal threshold */
export const RENAL_LOSS_PER_MGDL = 0.006;
/** The model never goes below this (it has no way to represent what happens there) */
export const GLUCOSE_FLOOR = 20;

// ── Liver control ───────────────────────────────────────────────────────────────────────────────────────────
/** Fall in liver output per unit of insulin action above fasting */
export const HEPATIC_INSULIN_GAIN = 0.35;
/** Rise in liver output per unit of glucagon above fasting */
export const HEPATIC_GLUCAGON_GAIN = 0.25;
/** Rise in liver output at full stress */
export const HEPATIC_STRESS_GAIN = 0.6;
/** Rise in liver output at full adrenaline counterregulation */
export const HEPATIC_COUNTERREG_GAIN = 0.3;
export const HEPATIC_MIN_FACTOR = 0.1;
export const HEPATIC_MAX_FACTOR = 3;

// ── Pancreas ────────────────────────────────────────────────────────────────────────────────────────────────
/** Insulin secretion rises by this much (× fasting) per mg/dL above the set point */
export const SECRETION_GAIN_ABOVE = 0.09;
/** Glucose at which insulin secretion has fallen to zero (the first defence against a low level) */
export const SECRETION_OFF_GLUCOSE = 70;
export const SECRETION_MAX_NORMAL = 12;
/** Insulin resistance: the beta cells cannot keep up, so their ceiling is lower */
export const SECRETION_MAX_RESISTANT = 5;
export const INSULIN_LAG_MIN = 12;
/** Glucagon rises by this much (× fasting) per mg/dL below the set point */
export const GLUCAGON_GAIN_BELOW = 0.07;
/** Glucagon falls by this much per mg/dL above the set point (when insulin secretion works) */
export const GLUCAGON_GAIN_ABOVE = 0.012;
export const GLUCAGON_MIN = 0.4;
export const GLUCAGON_MAX = 4;
export const GLUCAGON_LAG_MIN = 10;
/** Adrenaline counterregulation starts below this level and is full 20 mg/dL lower */
export const COUNTERREG_START = 68;
export const COUNTERREG_SPAN = 20;

// ── Insulin sensitivity ─────────────────────────────────────────────────────────────────────────────────────
export const SENSITIVITY_NORMAL = 1;
export const SENSITIVITY_RESISTANT = 0.4;
/** Sensitivity lost at full stress (cortisol, adrenaline) */
export const STRESS_SENSITIVITY_LOSS = 0.35;

// ── Meals ───────────────────────────────────────────────────────────────────────────────────────────────────
export type MealSize = 'snack' | 'meal' | 'large';
/** Total glucose a meal adds to the pool, in mg/dL (a teaching load, NOT grams of carbohydrate) */
export const MEAL_LOAD: Record<MealSize, number> = { snack: 80, meal: 230, large: 340 };
/** Time of the peak of gut absorption after eating */
export const MEAL_PEAK_MIN = 40;
export const MEAL_DURATION_MIN = 360;

// ── Exercise and stress ─────────────────────────────────────────────────────────────────────────────────────
/** Extra insulin-independent use by working muscle */
export const EXERCISE_USE = 0.9;
/** Extra insulin sensitivity right after exercise; it fades with the half-life below */
export const EXERCISE_SENSITIVITY_BOOST = 0.4;
export const EXERCISE_BOOST_HALF_LIFE_MIN = 240;
export const EXERCISE_DURATIONS = [30, 60] as const;
export const STRESS_DURATIONS = [120, 360] as const;
/** Stress hormones build up and wear off over this many minutes */
export const STRESS_RAMP_MIN = 30;

// ── Teaching insulin profiles (shapes only: no units, no adjustable size) ───────────────────────────────────
export type InsulinShape = 'rapid' | 'long';
/** Rapid shape: rises fast, peaks, gone within hours */
export const RAPID_PEAK_MIN = 60;
export const RAPID_DURATION_MIN = 360;
/** Peak height of the rapid shape, × fasting insulin action */
export const RAPID_PEAK_HEIGHT = 2.6;
/** Long shape: a nearly flat background for a day */
export const LONG_RAMP_MIN = 120;
export const LONG_DURATION_MIN = MINUTES_PER_DAY + LONG_RAMP_MIN;
/** Plateau height of the long shape, × fasting insulin action */
export const LONG_PLATEAU_HEIGHT = 1;

// ── Reading bands (teaching bands for the annotations; not targets for any patient) ─────────────────────────
export const LOW_ALERT = 70;
export const LOW_SIGNIFICANT = 54;
export const HIGH_AFTER_MEAL = 180;

export type Physiology = 'normal' | 'absent' | 'resistant';
export const PHYSIOLOGIES: { id: Physiology; title: string; picture: string; description: string }[] = [
  { id: 'normal', title: 'Normal', picture: 'healthy pancreas and tissues', description: 'Beta cells match insulin to the glucose level and tissues respond normally.' },
  { id: 'absent', title: 'No insulin secretion', picture: 'the picture of type 1 diabetes', description: 'The beta cells make no insulin. Any insulin action comes from the teaching profiles you place.' },
  { id: 'resistant', title: 'Insulin resistance', picture: 'the picture of type 2 diabetes', description: 'Tissues respond weakly to insulin; the beta cells secrete more but cannot fully keep up.' },
];

export type ScheduleEvent =
  | { id: string; kind: 'meal'; at: number; size: MealSize }
  | { id: string; kind: 'exercise'; at: number; duration: number }
  | { id: string; kind: 'stress'; at: number; duration: number }
  | { id: string; kind: 'insulin'; at: number; shape: InsulinShape };
export type EventKind = ScheduleEvent['kind'];

export interface Sample {
  /** Minutes after midnight */
  t: number;
  glucose: number;
  /** Insulin from the model's own beta cells, × fasting */
  endogenousInsulin: number;
  /** Insulin action from the placed teaching shapes, × fasting */
  placedInsulin: number;
  /** Sum of the two */
  insulin: number;
  /** × fasting */
  glucagon: number;
  /** Adrenaline counterregulation, 0–1 */
  counterregulation: number;
  /** Gut absorption, mg/dL per minute */
  absorption: number;
  hepaticOutput: number;
}

export interface DaySummary {
  min: number; minAt: number;
  max: number; maxAt: number;
  mean: number;
  /** Glucose at 06:00, before any usual breakfast */
  early: number;
  minutesBelowAlert: number;
  minutesBelowSignificant: number;
  minutesAboveHigh: number;
}

export type AnnotationTone = 'info' | 'low' | 'high';
export interface Annotation { at: number; tone: AnnotationTone; title: string; text: string }

export interface DayResult { samples: Sample[]; summary: DaySummary; annotations: Annotation[] }

// ── Helpers ─────────────────────────────────────────────────────────────────────────────────────────────────
export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
export const toMmol = (mgdl: number) => Math.round((mgdl / MGDL_PER_MMOL) * 10) / 10;
export const snapTime = (t: number) => {
  const s = Math.round(t / TIME_GRID_MIN) * TIME_GRID_MIN;
  return ((s % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
};
export function formatTime(t: number): string {
  const m = ((Math.round(t) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const h = Math.floor(m / 60), mm = m % 60;
  return `${h < 10 ? '0' : ''}${h}:${mm < 10 ? '0' : ''}${mm}`;
}

/** Gut absorption (mg/dL per minute) `dt` minutes after a meal: a single hump whose area is the meal's load */
export function mealAbsorption(size: MealSize, dt: number): number {
  if (dt <= 0 || dt > MEAL_DURATION_MIN) return 0;
  return (MEAL_LOAD[size] * dt / (MEAL_PEAK_MIN * MEAL_PEAK_MIN)) * Math.exp(-dt / MEAL_PEAK_MIN);
}

/** Action of a teaching insulin shape (× fasting insulin action) `dt` minutes after it is placed */
export function insulinShapeAction(shape: InsulinShape, dt: number): number {
  if (dt <= 0) return 0;
  if (shape === 'rapid') {
    if (dt >= RAPID_DURATION_MIN) return 0;
    const x = dt / RAPID_PEAK_MIN;
    return RAPID_PEAK_HEIGHT * x * Math.exp(1 - x);
  }
  if (dt >= LONG_DURATION_MIN) return 0;
  if (dt < LONG_RAMP_MIN) return LONG_PLATEAU_HEIGHT * (dt / LONG_RAMP_MIN);
  if (dt > MINUTES_PER_DAY) return LONG_PLATEAU_HEIGHT * (1 - (dt - MINUTES_PER_DAY) / LONG_RAMP_MIN);
  return LONG_PLATEAU_HEIGHT;
}

/** Stress level 0–1 `dt` minutes after a stress period of `duration` minutes starts */
export function stressLevel(duration: number, dt: number): number {
  if (dt <= 0 || dt >= duration + STRESS_RAMP_MIN) return 0;
  if (dt < STRESS_RAMP_MIN) return dt / STRESS_RAMP_MIN;
  if (dt > duration) return 1 - (dt - duration) / STRESS_RAMP_MIN;
  return 1;
}

/** Insulin secretion the beta cells aim for at this glucose level (× fasting) */
export function secretionTarget(glucose: number, physiology: Physiology): number {
  if (physiology === 'absent') return 0;
  const max = physiology === 'resistant' ? SECRETION_MAX_RESISTANT : SECRETION_MAX_NORMAL;
  if (glucose >= GLUCOSE_SET_POINT) return clamp(1 + (glucose - GLUCOSE_SET_POINT) * SECRETION_GAIN_ABOVE, 0, max);
  return clamp((glucose - SECRETION_OFF_GLUCOSE) / (GLUCOSE_SET_POINT - SECRETION_OFF_GLUCOSE), 0, 1);
}

/** Glucagon the alpha cells aim for (× fasting). Without insulin from the neighbouring beta cells, a meal does not suppress it. */
export function glucagonTarget(glucose: number, physiology: Physiology): number {
  if (glucose < GLUCOSE_SET_POINT) return clamp(1 + (GLUCOSE_SET_POINT - glucose) * GLUCAGON_GAIN_BELOW, GLUCAGON_MIN, GLUCAGON_MAX);
  if (physiology === 'absent') return 1;
  return clamp(1 - (glucose - GLUCOSE_SET_POINT) * GLUCAGON_GAIN_ABOVE, GLUCAGON_MIN, GLUCAGON_MAX);
}

export const counterregulation = (glucose: number) => clamp((COUNTERREG_START - glucose) / COUNTERREG_SPAN, 0, 1);

export const baseSensitivity = (physiology: Physiology) => (physiology === 'resistant' ? SENSITIVITY_RESISTANT : SENSITIVITY_NORMAL);

/** Liver glucose output (mg/dL per minute) for a given insulin ACTION (sensitivity × insulin), glucagon, stress and adrenaline */
export function hepaticOutput(insulinAction: number, glucagon: number, stress: number, counterreg: number): number {
  const factor = 1 - HEPATIC_INSULIN_GAIN * (insulinAction - 1) + HEPATIC_GLUCAGON_GAIN * (glucagon - 1)
    + HEPATIC_STRESS_GAIN * stress + HEPATIC_COUNTERREG_GAIN * counterreg;
  return HEPATIC_OUTPUT_BASE * clamp(factor, HEPATIC_MIN_FACTOR, HEPATIC_MAX_FACTOR);
}

/** Cleans a schedule: valid kinds and values only, times on the grid, no exact duplicates, at most MAX_EVENTS, sorted by time */
export function normalizeSchedule(events: ScheduleEvent[]): ScheduleEvent[] {
  const seen: Record<string, true> = {};
  const out: ScheduleEvent[] = [];
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (!e || typeof e.at !== 'number' || !isFinite(e.at)) continue;
    const at = snapTime(e.at);
    let clean: ScheduleEvent | null = null;
    let variant = '';
    if (e.kind === 'meal' && MEAL_LOAD[e.size] !== undefined) { clean = { id: e.id, kind: 'meal', at, size: e.size }; variant = e.size; }
    else if (e.kind === 'exercise' && (EXERCISE_DURATIONS as readonly number[]).indexOf(e.duration) >= 0) { clean = { id: e.id, kind: 'exercise', at, duration: e.duration }; }
    else if (e.kind === 'stress' && (STRESS_DURATIONS as readonly number[]).indexOf(e.duration) >= 0) { clean = { id: e.id, kind: 'stress', at, duration: e.duration }; }
    else if (e.kind === 'insulin' && (e.shape === 'rapid' || e.shape === 'long')) { clean = { id: e.id, kind: 'insulin', at, shape: e.shape }; variant = e.shape; }
    if (!clean) continue;
    // one event of a kind per time slot: a second identical shape at the same minute would be a hidden "double size"
    const key = `${clean.kind}:${clean.kind === 'insulin' ? variant : ''}:${at}`;
    if (seen[key]) continue;
    seen[key] = true;
    out.push(clean);
  }
  out.sort((a, b) => a.at - b.at || a.kind.localeCompare(b.kind));
  return out.slice(0, MAX_EVENTS);
}

interface Drive { absorption: number; placedInsulin: number; stress: number; exercising: boolean }

/** Everything the schedule imposes at absolute minute `tAbs` (the schedule repeats every day) */
function driveAt(events: ScheduleEvent[], tAbs: number): Drive {
  let absorption = 0, placedInsulin = 0, stress = 0, exercising = false;
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    // today's occurrence and the two before it (the longest effect lasts just over a day)
    for (let back = 0; back <= 2; back++) {
      const start = Math.floor(tAbs / MINUTES_PER_DAY) * MINUTES_PER_DAY + e.at - back * MINUTES_PER_DAY;
      if (start < 0) continue;
      const dt = tAbs - start;
      if (dt <= 0) continue;
      if (e.kind === 'meal') absorption += mealAbsorption(e.size, dt);
      else if (e.kind === 'insulin') placedInsulin += insulinShapeAction(e.shape, dt);
      else if (e.kind === 'stress') stress = Math.max(stress, stressLevel(e.duration, dt));
      else if (dt <= e.duration) exercising = true;
    }
  }
  return { absorption, placedInsulin, stress, exercising };
}

/** Runs the repeated day and returns the samples of the settled day (00:00 to 24:00 inclusive, every SAMPLE_MIN minutes) */
export function simulateSamples(physiology: Physiology, schedule: ScheduleEvent[]): Sample[] {
  const events = normalizeSchedule(schedule);
  const sens0 = baseSensitivity(physiology);
  let glucose = GLUCOSE_SET_POINT;
  let endo = secretionTarget(glucose, physiology);
  let glucagon = 1;
  let boost = 0;
  const boostDecay = Math.pow(0.5, STEP_MIN / EXERCISE_BOOST_HALF_LIFE_MIN);
  const samples: Sample[] = [];
  const recordFrom = WARMUP_DAYS * MINUTES_PER_DAY;
  const end = recordFrom + MINUTES_PER_DAY;
  for (let t = 0; t <= end; t += STEP_MIN) {
    const d = driveAt(events, t);
    const counterreg = counterregulation(glucose);
    const sensitivity = sens0 * (1 + boost) * (1 - STRESS_SENSITIVITY_LOSS * d.stress);
    const insulin = endo + d.placedInsulin;
    const action = sensitivity * insulin;
    const hgo = hepaticOutput(action, glucagon, d.stress, counterreg);
    if (t >= recordFrom && (t - recordFrom) % SAMPLE_MIN === 0) {
      samples.push({ t: t - recordFrom, glucose, endogenousInsulin: endo, placedInsulin: d.placedInsulin, insulin, glucagon, counterregulation: counterreg, absorption: d.absorption, hepaticOutput: hgo });
    }
    const supply = Math.min(1, glucose / GLUCOSE_SET_POINT);
    const use = INSULIN_INDEPENDENT_USE * supply
      + INSULIN_DEPENDENT_USE * action * (glucose / GLUCOSE_SET_POINT)
      + (d.exercising ? EXERCISE_USE * supply : 0)
      + Math.max(0, glucose - RENAL_THRESHOLD) * RENAL_LOSS_PER_MGDL;
    glucose = Math.max(GLUCOSE_FLOOR, glucose + (d.absorption + hgo - use) * STEP_MIN);
    endo += (secretionTarget(glucose, physiology) - endo) * (STEP_MIN / INSULIN_LAG_MIN);
    glucagon += (glucagonTarget(glucose, physiology) - glucagon) * (STEP_MIN / GLUCAGON_LAG_MIN);
    boost = d.exercising ? EXERCISE_SENSITIVITY_BOOST : boost * boostDecay;
  }
  return samples;
}

export function summarize(samples: Sample[]): DaySummary {
  let min = Infinity, max = -Infinity, minAt = 0, maxAt = 0, sum = 0, n = 0, below = 0, belowSig = 0, above = 0, early = samples.length ? samples[0].glucose : 0;
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    if (s.t >= MINUTES_PER_DAY) continue; // 24:00 is the same instant as 00:00 of the repeated day
    if (s.glucose < min) { min = s.glucose; minAt = s.t; }
    if (s.glucose > max) { max = s.glucose; maxAt = s.t; }
    sum += s.glucose; n++;
    if (s.glucose < LOW_ALERT) below += SAMPLE_MIN;
    if (s.glucose < LOW_SIGNIFICANT) belowSig += SAMPLE_MIN;
    if (s.glucose > HIGH_AFTER_MEAL) above += SAMPLE_MIN;
    if (s.t === 360) early = s.glucose;
  }
  return { min: Math.round(min), minAt, max: Math.round(max), maxAt, mean: n ? Math.round(sum / n) : 0, early: Math.round(early), minutesBelowAlert: below, minutesBelowSignificant: belowSig, minutesAboveHigh: above };
}

/** The sample at (or just before) minute `t` */
export function sampleAt(samples: Sample[], t: number): Sample {
  const i = clamp(Math.floor(t / SAMPLE_MIN), 0, samples.length - 1);
  return samples[i];
}

// ── Annotations ─────────────────────────────────────────────────────────────────────────────────────────────
const MEAL_NAME: Record<MealSize, string> = { snack: 'Snack', meal: 'Meal', large: 'Large meal' };
export const LOW_SYMPTOMS_EARLY = 'sweating, tremor, a pounding heart, hunger and anxiety (the adrenaline warning symptoms)';
export const LOW_SYMPTOMS_LATE = 'confusion, slurred speech, odd behaviour, drowsiness and, if it goes on, seizures or coma (the brain running short of fuel)';

/** Continuous stretches where `test` is true, as [startMinute, endMinute, extreme sample] */
function stretches(samples: Sample[], test: (s: Sample) => boolean, better: (a: Sample, b: Sample) => boolean): { from: number; to: number; extreme: Sample }[] {
  const out: { from: number; to: number; extreme: Sample }[] = [];
  let cur: { from: number; to: number; extreme: Sample } | null = null;
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    if (s.t >= MINUTES_PER_DAY) break;
    if (test(s)) {
      if (!cur) { cur = { from: s.t, to: s.t, extreme: s }; out.push(cur); }
      cur.to = s.t;
      if (better(s, cur.extreme)) cur.extreme = s;
    } else cur = null;
  }
  // a stretch running through midnight is one stretch of the repeated day
  if (out.length > 1 && out[0].from === 0 && out[out.length - 1].to >= MINUTES_PER_DAY - SAMPLE_MIN) {
    const last = out.pop() as { from: number; to: number; extreme: Sample };
    out[0] = { from: last.from, to: out[0].to, extreme: better(last.extreme, out[0].extreme) ? last.extreme : out[0].extreme };
  }
  return out;
}

const rel = (x: number) => `${Math.round(x * 10) / 10}× fasting`;

export function annotate(physiology: Physiology, schedule: ScheduleEvent[], samples: Sample[]): Annotation[] {
  const events = normalizeSchedule(schedule);
  const notes: Annotation[] = [];
  const hasPlaced = events.some((e) => e.kind === 'insulin');
  const hasLong = events.some((e) => e.kind === 'insulin' && e.shape === 'long');
  const rapids = events.filter((e) => e.kind === 'insulin' && e.shape === 'rapid');
  const meals = events.filter((e) => e.kind === 'meal');
  const at = (t: number) => sampleAt(samples, ((t % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY);
  const peakAfter = (t0: number, minutes: number) => {
    let best = at(t0);
    for (let dt = 0; dt <= minutes; dt += SAMPLE_MIN) { const s = at(t0 + dt); if (s.glucose > best.glucose) best = s; }
    return best;
  };

  // the overall picture of the chosen physiology
  if (physiology === 'normal') {
    notes.push({ at: 0, tone: 'info', title: 'Normal control', text: 'Two hormones from the [[anat.pancreatic-islets|pancreatic islets]] hold glucose in a narrow band: [[phys.insulin-action|insulin]] rises with glucose and stores it, glucagon rises as glucose falls and releases it from the liver. See [[phys.glucose-homeostasis]].' });
  } else if (physiology === 'absent') {
    notes.push({ at: 0, tone: hasPlaced ? 'info' : 'high', title: hasPlaced ? 'No insulin of its own' : 'No insulin at all', text: hasPlaced
      ? 'The model makes no insulin (the picture of [[cond.type-1-diabetes]]), so the only insulin action is the shapes you placed. Those shapes cannot sense glucose: they act on schedule whether or not food arrives. That is why timing causes both highs and lows.'
      : 'With no insulin the liver pours out glucose unchecked and muscle and fat take up little, so glucose climbs until loss in urine balances it. In a real person fat breakdown and [[phys.ketogenesis|ketone production]] would also run unchecked and lead to [[cond.diabetic-ketoacidosis]]; this model does not show ketones (try [[tool.dka-trainer]]).' });
    if (hasPlaced && !hasLong) notes.push({ at: 0, tone: 'high', title: 'No background insulin', text: 'Only mealtime shapes are placed. Between them insulin action falls to zero, the liver is released and glucose climbs, most visibly overnight. A background (long-acting) shape stands in for the steady fasting secretion of a healthy pancreas.' });
  } else {
    notes.push({ at: 0, tone: 'info', title: 'Insulin resistance', text: `Tissues respond weakly, so the beta cells secrete more: fasting insulin is about ${rel(at(360).endogenousInsulin)} yet fasting glucose is higher than normal. High insulin with high glucose is the signature of resistance (the picture of [[cond.type-2-diabetes]] and [[cond.metabolic-syndrome]]). After meals the beta cells reach their ceiling and glucose overshoots.` });
  }

  // each meal
  for (let i = 0; i < meals.length; i++) {
    const m = meals[i];
    if (m.kind !== 'meal') continue;
    const before = at(m.at);
    const peak = peakAfter(m.at, 180);
    const rise = Math.round(peak.glucose - before.glucose);
    const covered = rapids.filter((r) => { const d = ((m.at - r.at + MINUTES_PER_DAY + 720) % MINUTES_PER_DAY) - 720; return Math.abs(d) <= 30; }).length > 0;
    let text: string;
    if (physiology === 'absent') {
      text = covered
        ? `Glucose rises ${rise} mg/dL to about ${Math.round(peak.glucose)}. The mealtime shape placed close to the meal overlaps with absorption, so the two largely cancel. Move the shape later and watch an early high followed by a late low.`
        : `Glucose rises ${rise} mg/dL to about ${Math.round(peak.glucose)} and stays up: no insulin surge answers this meal, and glucagon is not suppressed.`;
    } else if (physiology === 'resistant') {
      text = `Glucose rises ${rise} mg/dL to about ${Math.round(peak.glucose)}. Insulin climbs to ${rel(peakAfter(m.at, 180).insulin)} but each unit does less, so the peak is higher and lasts longer than in the normal model.`;
    } else {
      text = `Glucose rises ${rise} mg/dL to about ${Math.round(peak.glucose)} at ${formatTime(peak.t)}. Insulin follows it up, the liver stops releasing glucose, muscle and fat take glucose up, and the level is back near fasting within a few hours.`;
    }
    notes.push({ at: m.at, tone: peak.glucose > HIGH_AFTER_MEAL ? 'high' : 'info', title: `${MEAL_NAME[m.size]} at ${formatTime(m.at)}`, text });
  }

  // exercise and stress
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (e.kind === 'exercise') {
      const during = at(e.at + e.duration);
      const onBoard = during.placedInsulin > 1.2;
      notes.push({ at: e.at, tone: 'info', title: `Exercise at ${formatTime(e.at)} (${e.duration} min)`, text: physiology === 'absent' || onBoard
        ? `Working muscle takes up glucose without needing insulin, and stays more sensitive to insulin for hours. A healthy pancreas would cut its insulin; a placed shape cannot be recalled${onBoard ? ', and here one is still acting' : ''}, so exercise on top of it can drive glucose low, sometimes hours later.`
        : `Working muscle takes up glucose without needing insulin. Insulin falls to ${rel(during.endogenousInsulin)} and glucagon rises to ${rel(during.glucagon)}, so the liver replaces what the muscle uses and glucose barely moves.` });
    } else if (e.kind === 'stress') {
      const peak = peakAfter(e.at, e.duration + STRESS_RAMP_MIN);
      notes.push({ at: e.at, tone: peak.glucose > HIGH_AFTER_MEAL ? 'high' : 'info', title: `Stress from ${formatTime(e.at)} (${e.duration / 60} h)`, text: `Stress hormones ([[phys.adrenal-catecholamines|adrenaline]] and [[phys.hpa-axis|cortisol]]) push the liver to release glucose and make tissues resist insulin. ${physiology === 'normal'
        ? `Extra insulin (${rel(peak.insulin)}) absorbs most of it: glucose peaks near ${Math.round(peak.glucose)}.`
        : `Without a pancreas able to answer in full, glucose climbs to about ${Math.round(peak.glucose)}. This is why illness raises glucose in diabetes even when little is eaten (see [[proc.sick-day-rules]]).`}` });
    }
  }

  // lows
  const lows = stretches(samples, (s) => s.glucose < LOW_ALERT, (a, b) => a.glucose < b.glucose);
  for (let i = 0; i < lows.length; i++) {
    const l = lows[i];
    const nadir = l.extreme;
    const significant = nadir.glucose < LOW_SIGNIFICANT;
    const cause = nadir.placedInsulin > 0.3
      ? `Placed insulin is still acting (${rel(nadir.placedInsulin)}) with too little glucose coming in to match it.`
      : 'Glucose use is outrunning supply.';
    const defence = physiology === 'absent'
      ? `Glucagon rises to ${rel(nadir.glucagon)} and adrenaline joins in, but they are working against insulin that cannot be switched off.`
      : `The defences fire in order: the model's own insulin shuts off (${rel(nadir.endogenousInsulin)}), glucagon rises to ${rel(nadir.glucagon)}, then adrenaline. This is the [[phys.counterregulatory-hormones|counterregulatory response]].`;
    notes.push({ at: l.from, tone: 'low', title: `Low glucose from ${formatTime(l.from)} (lowest ${Math.round(nadir.glucose)} at ${formatTime(nadir.t)})`, text: `${cause} ${defence} Around this level people typically notice ${LOW_SYMPTOMS_EARLY}.${significant ? ` Below about ${LOW_SIGNIFICANT} mg/dL expect ${LOW_SYMPTOMS_LATE}.` : ''} See [[find.hypoglycemia-symptoms]] and [[cond.hypoglycemia]]; after repeated lows the warning symptoms can fade ([[find.hypoglycemia-unawareness]]).` });
  }

  // sustained highs (not just a meal peak)
  const highs = stretches(samples, (s) => s.glucose > RENAL_THRESHOLD, (a, b) => a.glucose > b.glucose).filter((h) => h.to - h.from >= 180 || (h.from === 0 && h.to >= MINUTES_PER_DAY - SAMPLE_MIN));
  if (highs.length) {
    const h = highs[0];
    notes.push({ at: h.from, tone: 'high', title: `Sustained high glucose (up to ${Math.round(h.extreme.glucose)})`, text: `Above roughly ${RENAL_THRESHOLD} mg/dL the kidneys cannot reabsorb all the filtered glucose. Glucose in urine drags water with it: heavy urination, then thirst ([[find.polydipsia]]) and dehydration. See [[find.hyperglycemia]].` });
  }

  // stacking of rapid shapes
  for (let i = 0; i < rapids.length; i++) {
    for (let j = 0; j < rapids.length; j++) {
      if (i === j) continue;
      const gap = (rapids[j].at - rapids[i].at + MINUTES_PER_DAY) % MINUTES_PER_DAY;
      if (gap > 0 && gap < 180) {
        notes.push({ at: rapids[j].at, tone: 'info', title: `Overlapping shapes at ${formatTime(rapids[j].at)}`, text: `The mealtime shape placed at ${formatTime(rapids[i].at)} is still acting when the next one starts, so their actions add ("stacking"). The combined tail is a classic cause of a late low.` });
      }
    }
  }

  const head = notes.filter((n) => n.at === 0 && n.title.indexOf(' at ') < 0 && n.title.indexOf(' from ') < 0 && n.title.indexOf('Sustained') < 0);
  const rest = notes.filter((n) => head.indexOf(n) < 0).sort((a, b) => a.at - b.at);
  return head.concat(rest);
}

export function simulateDay(physiology: Physiology, schedule: ScheduleEvent[]): DayResult {
  const samples = simulateSamples(physiology, schedule);
  return { samples, summary: summarize(samples), annotations: annotate(physiology, schedule, samples) };
}

// ── Presets ─────────────────────────────────────────────────────────────────────────────────────────────────
const h = (hours: number) => Math.round(hours * 60);
const THREE_MEALS: ScheduleEvent[] = [
  { id: 'm1', kind: 'meal', at: h(7.5), size: 'meal' },
  { id: 'm2', kind: 'meal', at: h(12.5), size: 'meal' },
  { id: 'm3', kind: 'meal', at: h(18.5), size: 'large' },
];
const MEAL_SHAPES: ScheduleEvent[] = [
  { id: 'r1', kind: 'insulin', at: h(7.25), shape: 'rapid' },
  { id: 'r2', kind: 'insulin', at: h(12.25), shape: 'rapid' },
  { id: 'r3', kind: 'insulin', at: h(18.25), shape: 'rapid' },
];
const BACKGROUND: ScheduleEvent = { id: 'l1', kind: 'insulin', at: h(22), shape: 'long' };

export interface Preset { id: string; title: string; physiology: Physiology; schedule: ScheduleEvent[]; lookFor: string }
export const PRESETS: Preset[] = [
  { id: 'normal-day', title: 'Three meals, normal', physiology: 'normal', schedule: THREE_MEALS,
    lookFor: 'Insulin tracks every meal and glucagon dips; overnight both sit at their fasting level and glucose is flat.' },
  { id: 'fast', title: 'A day without food', physiology: 'normal', schedule: [],
    lookFor: 'Glucose stays level with no food at all: the liver supplies exactly what the body uses.' },
  { id: 'no-insulin', title: 'No insulin, nothing replaced', physiology: 'absent', schedule: THREE_MEALS,
    lookFor: 'Glucose is high all day and night, not only after meals.' },
  { id: 'replaced', title: 'No insulin: background and mealtime shapes', physiology: 'absent', schedule: THREE_MEALS.concat(MEAL_SHAPES, [BACKGROUND]),
    lookFor: 'A flat background shape covers fasting; a peaked shape near each meal covers the food. Compare the total insulin trace with the normal day.' },
  { id: 'missed-meal', title: 'Mealtime shape, meal skipped', physiology: 'absent', schedule: [THREE_MEALS[0], THREE_MEALS[2], MEAL_SHAPES[0], MEAL_SHAPES[1], MEAL_SHAPES[2], BACKGROUND],
    lookFor: 'The midday shape acts with no food to meet it: glucose falls and the counterregulatory hormones rise.' },
  { id: 'late-shape', title: 'Mealtime shapes placed late', physiology: 'absent', schedule: THREE_MEALS.concat([
    { id: 'r1', kind: 'insulin', at: h(9), shape: 'rapid' }, { id: 'r2', kind: 'insulin', at: h(14), shape: 'rapid' }, { id: 'r3', kind: 'insulin', at: h(20), shape: 'rapid' }, BACKGROUND]),
    lookFor: 'Food is absorbed before insulin acts (early high), then insulin outlasts the food (late dip).' },
  { id: 'exercise', title: 'Exercise with insulin on board', physiology: 'absent', schedule: THREE_MEALS.concat(MEAL_SHAPES, [BACKGROUND, { id: 'x1', kind: 'exercise', at: h(14), duration: 60 }]),
    lookFor: 'Muscle uptake adds to the still-acting midday shape. Switch to Normal physiology to see a pancreas compensate.' },
  { id: 'resistance', title: 'Insulin resistance', physiology: 'resistant', schedule: THREE_MEALS,
    lookFor: 'More insulin than normal at every point of the day, and still higher glucose.' },
  { id: 'stress', title: 'A stressful afternoon', physiology: 'resistant', schedule: THREE_MEALS.concat([{ id: 's1', kind: 'stress', at: h(14), duration: 360 }]),
    lookFor: 'Glucose rises with no extra food. Switch to Normal physiology to see how much a healthy pancreas absorbs.' },
];

/** Shown with the tool, and listed in the hand-off for the simulation register */
export const MODEL_LIMITS: string[] = [
  'One glucose pool: no separate blood, tissue-fluid or sensor delay, and no difference between people.',
  'Hormones are relative to fasting (1 = fasting), not concentrations. The insulin shapes have no units and one fixed size.',
  'Meals are a glucose load with one fixed absorption curve: no fat, protein, fibre, alcohol or delayed stomach emptying.',
  'No ketones, fat breakdown, potassium, acid–base or dehydration, so it cannot show diabetic ketoacidosis.',
  'No dawn rise, no day-to-day variation in insulin absorption, no glycogen running out, no fading of the counterregulatory response.',
  'Exercise and stress are single fixed intensities.',
  'The same day repeats, so what happens late in the evening carries into the early morning of the chart.',
];

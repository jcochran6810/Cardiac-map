/**
 * Fetal monitoring trainer: synthetic cardiotocograph (CTG) strips and the marking of a structured description.
 *
 * TEACHING MODEL: simplified, not validated, not reviewed by a clinician, not for patient care.
 *
 * A strip is ten minutes of an invented fetal heart rate trace above an invented contraction trace. Each feature
 * (contractions, baseline, variability, accelerations, decelerations) is drawn from a named parameter, so a learner's
 * description can be marked against what was actually drawn. The descriptive terms and their thresholds follow the
 * 2008 NICHD workshop definitions (`src.fetal-monitoring-nichd-2008`); the shapes themselves are stylised.
 *
 * The module describes a strip. It deliberately has no function that sorts a strip into an overall category or
 * suggests an action: that needs the whole clinical picture, trained staff and local guidelines.
 *
 * Pure TypeScript: no React, no browser APIs, no randomness other than the seed passed in.
 */

/* ------------------------------------------------------------------ constants */

/** Length of every strip, in seconds (ten minutes: the window the contraction count is defined over) */
export const STRIP_SECONDS = 600;
/** Time between samples, in seconds */
export const SAMPLE_STEP_S = 0.5;
/**
 * The grid follows the North American paper convention (used in the United States, where the NICHD terms come from):
 * heart rate from 30 to 240 beats per minute at 30 beats per minute to the centimetre, paper speed 3 centimetres per minute.
 * One small square is therefore 10 seconds wide and 10 beats per minute tall, with a heavy line every minute and every 30 beats.
 * (Paper used in much of Europe runs at 1 centimetre per minute with a 50 to 210 scale at 20 beats per minute to the centimetre.)
 * Generated heart rates are kept inside the vertical range.
 */
export const FHR_AXIS_MIN = 30;
export const FHR_AXIS_MAX = 240;
/** Heavy horizontal line and number every this many beats per minute; light line every FHR_GRID_MINOR_BPM */
export const FHR_GRID_MAJOR_BPM = 30;
export const FHR_GRID_MINOR_BPM = 10;
/** Light vertical line every this many seconds (six small squares to the minute at 3 centimetres per minute) */
export const TIME_GRID_MINOR_S = 10;
/** Paper proportions: 3 centimetres per minute across, 30 beats per minute to the centimetre up */
export const PAPER_CM_PER_MINUTE = 3;
export const PAPER_BPM_PER_CM = 30;

/** Baseline: 110 to 160 beats per minute is the normal range; below is bradycardia, above is tachycardia */
export const BASELINE_NORMAL_MIN = 110;
export const BASELINE_NORMAL_MAX = 160;
/** The baseline is read to the nearest 5 beats per minute */
export const BASELINE_STEP = 5;
/** Range the Explore slider offers */
export const BASELINE_EXPLORE_MIN = 100;
export const BASELINE_EXPLORE_MAX = 180;

/** Variability bands, by peak-to-trough amplitude in beats per minute: minimal is detectable up to 5, moderate 6 to 25, marked above 25 */
export const VARIABILITY_MINIMAL_MAX = 5;
export const VARIABILITY_MODERATE_MAX = 25;
/** Below this the fluctuation counts as undetectable (absent) in this model */
export const VARIABILITY_DETECTABLE_MIN = 0.5;
/** Peak-to-trough amplitude the generator draws for each band, beats per minute */
export const VARIABILITY_DRAWN_AMPLITUDE: Record<Variability, number> = { absent: 0, minimal: 4, moderate: 14, marked: 32 };
/** The fluctuation is built from waves of 2 to 6 cycles per minute plus a small faster ripple */
export const VARIABILITY_CYCLES_PER_MIN_MIN = 2;
export const VARIABILITY_CYCLES_PER_MIN_MAX = 6;

/** Acceleration (from 32 weeks): at least 15 beats per minute above baseline for at least 15 seconds and under 2 minutes, onset to peak under 30 seconds */
export const ACCELERATION_MIN_RISE = 15;
export const ACCELERATION_MIN_DURATION_S = 15;
/** What the generator draws */
export const ACCELERATION_RISE = 20;
export const ACCELERATION_DURATION_S = 30;
export const ACCELERATION_MAX_COUNT = 3;

/** A fall is "abrupt" when onset to lowest point takes under 30 seconds and "gradual" when it takes 30 seconds or more */
export const ABRUPT_ONSET_LIMIT_S = 30;
/** Variable and prolonged decelerations fall at least 15 beats per minute */
export const DECELERATION_MIN_DEPTH = 15;
/** A variable deceleration lasts at least 15 seconds and under 2 minutes */
export const VARIABLE_MIN_DURATION_S = 15;
/** Prolonged: at least 2 minutes and under 10 minutes (10 minutes or more is a change of baseline) */
export const PROLONGED_MIN_DURATION_S = 120;
export const PROLONGED_MAX_DURATION_S = 600;

/** Contractions: more than 5 in 10 minutes (averaged over 30 minutes) is called tachysystole */
export const TACHYSYSTOLE_ABOVE = 5;
export const CONTRACTIONS_MAX = 7;
/** Each drawn contraction lasts this long and rises this far above resting tone, on a relative 0 to 100 scale */
export const CONTRACTION_DURATION_S = 70;
export const CONTRACTION_RESTING_TONE = 10;
export const CONTRACTION_HEIGHT = 60;

/** Drawn deceleration shapes */
export const EARLY_LATE_DEPTH = 20;
/** A late deceleration is drawn with its lowest point this many seconds after the peak of the contraction */
export const LATE_LAG_S = 25;
export const VARIABLE_DESCENT_S = 6;
export const VARIABLE_RECOVERY_S = 10;
export const VARIABLE_DEPTH_MIN = 30;
export const VARIABLE_DEPTH_MAX = 40;
export const PROLONGED_DRAWN_DURATION_S = 180;
export const PROLONGED_DEPTH = 40;
export const PROLONGED_DESCENT_S = 25;

export const SOURCES = ['src.fetal-monitoring-nichd-2008', 'src.williams-obstetrics'];

/* ------------------------------------------------------------------ types */

export type Variability = 'absent' | 'minimal' | 'moderate' | 'marked';
export type DecelerationType = 'none' | 'early' | 'variable' | 'late' | 'prolonged';
export type BaselineBand = 'bradycardia' | 'normal' | 'tachycardia';
export type ContractionBand = 'none' | 'up-to-5' | 'more-than-5';
export type AccelerationAnswer = 'present' | 'absent';

export interface StripParams {
  /** Baseline fetal heart rate, beats per minute */
  baseline: number;
  variability: Variability;
  /** Whether to draw accelerations where there is room between decelerations */
  accelerations: boolean;
  deceleration: DecelerationType;
  /** Contractions in the ten minutes, 0 to CONTRACTIONS_MAX */
  contractionsPer10: number;
  /** Seed for the fluctuation and the small timing jitter; the same seed always gives the same strip */
  seed: number;
}

export interface Contraction { start: number; peak: number; end: number }
export interface TraceEvent { start: number; end: number; /** time of the peak (acceleration) or lowest point (deceleration) */ extreme: number; /** beats per minute away from baseline */ size: number }

/** What the strip actually shows: the answer key for the five steps */
export interface StripTruth {
  contractions: ContractionBand;
  baseline: BaselineBand;
  variability: Variability;
  accelerations: AccelerationAnswer;
  decelerations: DecelerationType;
}

export interface Strip {
  params: StripParams;
  /** Sample times in seconds, 0 to STRIP_SECONDS */
  t: number[];
  /** Fetal heart rate, beats per minute */
  fhr: number[];
  /** Contraction trace, relative units 0 to 100 (an external sensor shows timing, not true pressure) */
  toco: number[];
  contractions: Contraction[];
  accelerations: TraceEvent[];
  decelerations: TraceEvent[];
  truth: StripTruth;
  /** Plain statements about what could not be drawn as asked */
  notes: string[];
}

export type StepId = keyof StripTruth;
export type Description = { [K in StepId]?: StripTruth[K] };

export interface StepOption { value: string; label: string; hint: string }
export interface Step { id: StepId; title: string; question: string; options: StepOption[]; howToRead: string }

/* ------------------------------------------------------------------ the five steps, in the order they are described */

export const STEPS: Step[] = [
  {
    id: 'contractions',
    title: 'Contractions',
    question: 'How many contractions are there in the 10 minutes?',
    howToRead: 'Count the humps on the lower trace across the whole 10 minutes. The formal definition averages the count over 30 minutes; this strip shows only 10.',
    options: [
      { value: 'none', label: 'None', hint: 'The lower trace stays at resting tone.' },
      { value: 'up-to-5', label: '1 to 5 in 10 minutes', hint: 'Five or fewer contractions in 10 minutes.' },
      { value: 'more-than-5', label: 'More than 5 in 10 minutes', hint: 'More than five in 10 minutes is called tachysystole.' },
    ],
  },
  {
    id: 'baseline',
    title: 'Baseline rate',
    question: 'Where does the baseline heart rate sit?',
    howToRead: 'Find the level the trace keeps returning to between accelerations and decelerations, and read it to the nearest 5 beats per minute.',
    options: [
      { value: 'bradycardia', label: 'Below 110 beats per minute', hint: 'A baseline below 110 is called bradycardia.' },
      { value: 'normal', label: '110 to 160 beats per minute', hint: 'The normal baseline range.' },
      { value: 'tachycardia', label: 'Above 160 beats per minute', hint: 'A baseline above 160 is called tachycardia.' },
    ],
  },
  {
    id: 'variability',
    title: 'Variability',
    question: 'How wide is the fluctuation of the baseline, from peak to trough?',
    howToRead: 'Look at a stretch of baseline away from accelerations and decelerations and measure the band the trace wanders in, top to bottom.',
    options: [
      { value: 'absent', label: 'Absent', hint: 'No detectable fluctuation: a flat line.' },
      { value: 'minimal', label: 'Minimal', hint: 'Detectable, but 5 beats per minute or less.' },
      { value: 'moderate', label: 'Moderate', hint: '6 to 25 beats per minute.' },
      { value: 'marked', label: 'Marked', hint: 'More than 25 beats per minute.' },
    ],
  },
  {
    id: 'accelerations',
    title: 'Accelerations',
    question: 'Are there accelerations?',
    howToRead: 'An acceleration is an abrupt rise of at least 15 beats per minute above the baseline that lasts at least 15 seconds (from 32 weeks of pregnancy; smaller before that).',
    options: [
      { value: 'present', label: 'Present', hint: 'At least one rise that meets the definition.' },
      { value: 'absent', label: 'Absent', hint: 'No rise that meets the definition in these 10 minutes.' },
    ],
  },
  {
    id: 'decelerations',
    title: 'Decelerations',
    question: 'Are there decelerations, and of which type?',
    howToRead: 'For each fall, ask two things: is the descent abrupt (under 30 seconds to the lowest point) or gradual, and where is the lowest point compared with the peak of the contraction?',
    options: [
      { value: 'none', label: 'None', hint: 'No fall below the baseline band.' },
      { value: 'early', label: 'Early', hint: 'Gradual; lowest point at the peak of the contraction.' },
      { value: 'variable', label: 'Variable', hint: 'Abrupt fall; shape and timing differ from one to the next.' },
      { value: 'late', label: 'Late', hint: 'Gradual; lowest point after the peak of the contraction.' },
      { value: 'prolonged', label: 'Prolonged', hint: 'A fall lasting 2 minutes or more, but under 10.' },
    ],
  },
];

export const STEP_BY_ID: Record<StepId, Step> = STEPS.reduce((acc, s) => { acc[s.id] = s; return acc; }, {} as Record<StepId, Step>);

export const optionLabel = (step: StepId, value: string): string => {
  const found = STEP_BY_ID[step].options.filter((o) => o.value === value)[0];
  return found ? found.label : value;
};

/* ------------------------------------------------------------------ physiology behind each feature (text with [[links]]) */

export interface DecelerationTeaching { title: string; shape: string; physiology: string[] }

export const DECELERATION_TEACHING: Record<DecelerationType, DecelerationTeaching> = {
  none: {
    title: 'No decelerations',
    shape: 'The heart rate stays within its baseline band through every contraction.',
    physiology: [
      'A contraction briefly reduces the flow of maternal blood through the [[anat.placenta|placenta]]. A fetus with enough oxygen in reserve rides through that without a change in heart rate; see [[phys.placental-function]].',
    ],
  },
  early: {
    title: 'Early deceleration',
    shape: 'A gradual, shallow fall (30 seconds or more from onset to lowest point) that mirrors the contraction: it starts, bottoms out and recovers with it.',
    physiology: [
      'The usual explanation is pressure on the fetal head during the contraction, which slows the heart through the vagus nerve; see [[phys.autonomic-control]].',
      'Because it is a reflex and not a shortage of oxygen, the fall tracks the contraction with no delay. On its own it is not linked to a fall in fetal oxygen.',
    ],
  },
  variable: {
    title: 'Variable deceleration',
    shape: 'An abrupt fall (under 30 seconds from onset to lowest point) of at least 15 beats per minute, lasting at least 15 seconds and under 2 minutes. Depth, length and timing against the contractions differ from one to the next.',
    physiology: [
      'The usual explanation is squeezing of the umbilical cord ([[anat.placenta]]). Blocking the cord arteries suddenly raises fetal blood pressure, and the pressure reflex slows the heart through the vagus nerve; when the cord is released the rate springs back.',
      'The cord is squeezed differently each time, which is why the shape varies. How often they come, how deep they go and what the baseline does between them all matter; see [[find.fetal-heart-rate-patterns]]. A sudden deep pattern is one of the signs considered in [[cond.cord-prolapse]].',
    ],
  },
  late: {
    title: 'Late deceleration',
    shape: 'A gradual fall (30 seconds or more from onset to lowest point) that is delayed: it starts after the contraction starts, its lowest point comes after the peak of the contraction, and it recovers after the contraction has ended.',
    physiology: [
      'Each contraction reduces maternal blood flow through the placenta. If the fetus has little oxygen in reserve, its oxygen level falls during the contraction; sensors of low oxygen then slow the heart by reflex, and with deeper shortage the heart muscle itself is slowed. See [[phys.placental-function]] and [[anat.fetal-circulation]].',
      'The delay is the time it takes for the oxygen level to fall and for the reflex to act. Depth does not measure severity: a shallow late deceleration has the same meaning as a deep one. Conditions that reduce placental blood flow include [[cond.placental-abruption]] and [[cond.pre-eclampsia]].',
    ],
  },
  prolonged: {
    title: 'Prolonged deceleration',
    shape: 'A fall of at least 15 beats per minute below the baseline that lasts 2 minutes or more but under 10 minutes. A fall lasting 10 minutes or more is described as a change of baseline.',
    physiology: [
      'Something has reduced oxygen delivery for longer than a single contraction: for example sustained squeezing of the cord, a fall in maternal blood pressure, or contractions coming too often for the placenta to refill between them.',
      'The term describes the length of the fall, not its cause. Sudden causes taught alongside it include [[cond.cord-prolapse]] and [[cond.placental-abruption]].',
    ],
  },
};

/** One line of physiology per answer for the other four steps, shown when a description is marked */
export const FEATURE_TEACHING: { [K in Exclude<StepId, 'decelerations'>]: Record<StripTruth[K], string> } = {
  contractions: {
    none: 'No contractions are drawn. Decelerations are named by their timing against contractions, so without contractions an early or a late deceleration cannot be named.',
    'up-to-5': 'Five or fewer contractions in 10 minutes. The gaps between contractions are when blood flow through the placenta recovers; see [[phys.labor]].',
    'more-than-5': 'More than five contractions in 10 minutes is called tachysystole. Short gaps leave less time for placental blood flow to recover between contractions; see [[phys.labor]].',
  },
  baseline: {
    bradycardia: 'A baseline below 110 beats per minute is called bradycardia. The description alone does not give the cause; the first check on a real monitor is that it is not recording the maternal pulse.',
    normal: 'A baseline of 110 to 160 beats per minute is the normal range. The baseline falls slowly through pregnancy as the vagus nerve matures; see [[phys.fetal-development]].',
    tachycardia: 'A baseline above 160 beats per minute is called tachycardia. Maternal fever and infection are among the causes taught first; the description alone does not give the cause.',
  },
  variability: {
    absent: 'Absent variability: no detectable fluctuation. Variability comes from the constant pull between the two halves of the autonomic nervous system, so its loss means the fetal brain is not adjusting the heart rate from beat to beat; the causes range from deep oxygen shortage to drugs.',
    minimal: 'Minimal variability: detectable, but 5 beats per minute or less. It is common for short periods during fetal sleep and after some medicines given to the mother, and can also go with oxygen shortage; how long it lasts matters.',
    moderate: 'Moderate variability: 6 to 25 beats per minute. It shows the fetal brain is adjusting the heart rate from moment to moment, which needs enough oxygen at that time; see [[phys.autonomic-control]].',
    marked: 'Marked variability: more than 25 beats per minute. Its meaning is less well understood than the other bands.',
  },
  accelerations: {
    present: 'Accelerations are present. They usually come with fetal movement and, like moderate variability, show the fetus has enough oxygen at that time; see [[find.reduced-fetal-movements]].',
    absent: 'No accelerations in these 10 minutes. Their absence over a short window does not by itself mean a problem: a sleeping fetus may show none.',
  },
};

/* ------------------------------------------------------------------ classification of single features */

export const roundBaseline = (bpm: number): number => Math.round(bpm / BASELINE_STEP) * BASELINE_STEP;

export function classifyBaseline(bpm: number): BaselineBand {
  if (bpm < BASELINE_NORMAL_MIN) return 'bradycardia';
  if (bpm > BASELINE_NORMAL_MAX) return 'tachycardia';
  return 'normal';
}

/** Band for a peak-to-trough amplitude in beats per minute */
export function classifyVariability(amplitude: number): Variability {
  if (amplitude < VARIABILITY_DETECTABLE_MIN) return 'absent';
  if (amplitude <= VARIABILITY_MINIMAL_MAX) return 'minimal';
  if (amplitude <= VARIABILITY_MODERATE_MAX) return 'moderate';
  return 'marked';
}

export function classifyContractions(countIn10Min: number): ContractionBand {
  if (countIn10Min <= 0) return 'none';
  return countIn10Min > TACHYSYSTOLE_ABOVE ? 'more-than-5' : 'up-to-5';
}

/** Abrupt or gradual, from the seconds between onset and lowest point */
export const onsetKind = (onsetToNadirS: number): 'abrupt' | 'gradual' => (onsetToNadirS < ABRUPT_ONSET_LIMIT_S ? 'abrupt' : 'gradual');

/* ------------------------------------------------------------------ generation */

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round1 = (v: number) => Math.round(v * 10) / 10;

/** Small seeded generator (mulberry32): the same seed always gives the same sequence */
export function seededRandom(seed: number): () => number {
  let a = (Math.floor(seed) >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** Puts every parameter inside the range the model supports */
export function normalizeParams(p: StripParams): StripParams {
  return {
    baseline: clamp(roundBaseline(isFinite(p.baseline) ? p.baseline : 140), BASELINE_EXPLORE_MIN, BASELINE_EXPLORE_MAX),
    variability: p.variability,
    accelerations: !!p.accelerations,
    deceleration: p.deceleration,
    contractionsPer10: clamp(Math.round(isFinite(p.contractionsPer10) ? p.contractionsPer10 : 0), 0, CONTRACTIONS_MAX),
    seed: Math.floor(isFinite(p.seed) ? p.seed : 1),
  };
}

/** Smooth bump from 0 up to 1 and back over [start, end], peaking in the middle */
const bump = (time: number, start: number, end: number): number => {
  if (time <= start || time >= end) return 0;
  const s = Math.sin((Math.PI * (time - start)) / (end - start));
  return s * s;
};
/** Smooth step from 0 to 1 as x goes from 0 to 1 */
const ease = (x: number): number => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
/** Down over `descent`, flat, then back up over `recovery` */
const trough = (time: number, start: number, end: number, descent: number, recovery: number): number => {
  if (time <= start || time >= end) return 0;
  return Math.min(ease((time - start) / descent), ease((end - time) / recovery));
};

function placeContractions(count: number, rand: () => number): Contraction[] {
  const out: Contraction[] = [];
  if (count <= 0) return out;
  const spacing = STRIP_SECONDS / count;
  const room = Math.max(0, Math.min(5, (spacing - CONTRACTION_DURATION_S) / 2));
  for (let i = 0; i < count; i++) {
    const peak = Math.round(spacing * (i + 0.5) + (rand() * 2 - 1) * room);
    out.push({ start: peak - CONTRACTION_DURATION_S / 2, peak, end: peak + CONTRACTION_DURATION_S / 2 });
  }
  return out;
}

interface DecelShape extends TraceEvent { descent: number; recovery: number; smooth: boolean }

function placeDecelerations(type: DecelerationType, contractions: Contraction[], rand: () => number, notes: string[]): DecelShape[] {
  const out: DecelShape[] = [];
  if (type === 'none') return out;
  if (type === 'early' || type === 'late') {
    if (contractions.length === 0) {
      notes.push(`No ${type} decelerations are drawn: ${type} decelerations are named by their timing against a contraction, and this strip has no contractions.`);
      return out;
    }
    const lag = type === 'late' ? LATE_LAG_S : 0;
    for (let i = 0; i < contractions.length; i++) {
      const c = contractions[i];
      out.push({ start: c.start + lag, end: c.end + lag, extreme: c.peak + lag, size: EARLY_LATE_DEPTH, descent: CONTRACTION_DURATION_S / 2, recovery: CONTRACTION_DURATION_S / 2, smooth: true });
    }
    return out;
  }
  if (type === 'variable') {
    // with contractions: one per contraction, starting at a different point of each; without: three, unrelated to anything
    const anchors = contractions.length > 0 ? contractions.map((c) => c.start) : [110, 280, 450];
    for (let i = 0; i < anchors.length; i++) {
      const start = Math.round(anchors[i] + rand() * 30);
      const hold = 14 + Math.round(rand() * 10);
      const depth = Math.round(VARIABLE_DEPTH_MIN + rand() * (VARIABLE_DEPTH_MAX - VARIABLE_DEPTH_MIN));
      out.push({ start, end: start + VARIABLE_DESCENT_S + hold + VARIABLE_RECOVERY_S, extreme: start + VARIABLE_DESCENT_S, size: depth, descent: VARIABLE_DESCENT_S, recovery: VARIABLE_RECOVERY_S, smooth: false });
    }
    return out;
  }
  // prolonged: a single long fall in the middle of the strip
  const start = 200 + Math.round(rand() * 40);
  out.push({ start, end: start + PROLONGED_DRAWN_DURATION_S, extreme: start + PROLONGED_DESCENT_S, size: PROLONGED_DEPTH, descent: PROLONGED_DESCENT_S, recovery: 30, smooth: false });
  return out;
}

function placeAccelerations(wanted: boolean, contractions: Contraction[], decels: DecelShape[], notes: string[]): TraceEvent[] {
  const out: TraceEvent[] = [];
  if (!wanted) return out;
  // candidates: the middle of each gap between contractions, or fixed times when there are none
  const candidates: number[] = [];
  if (contractions.length === 0) candidates.push(70, 190, 330, 520);
  else {
    candidates.push(Math.round(contractions[0].start / 2));
    for (let i = 0; i + 1 < contractions.length; i++) candidates.push(Math.round((contractions[i].end + contractions[i + 1].start) / 2));
    candidates.push(Math.round((contractions[contractions.length - 1].end + STRIP_SECONDS) / 2));
  }
  const half = ACCELERATION_DURATION_S / 2;
  const margin = 5;
  const free = candidates.filter((c) => {
    if (c - half < 0 || c + half > STRIP_SECONDS) return false;
    return decels.every((d) => c + half + margin <= d.start || c - half - margin >= d.end);
  });
  // spread the chosen ones across the strip
  const take = Math.min(ACCELERATION_MAX_COUNT, free.length);
  for (let i = 0; i < take; i++) {
    const c = free[Math.floor(((i + 0.5) * free.length) / take)];
    out.push({ start: c - half, end: c + half, extreme: c, size: ACCELERATION_RISE });
  }
  if (out.length === 0) notes.push('No accelerations are drawn: there is no stretch of baseline between the decelerations long enough to show one clearly.');
  return out;
}

/** Fluctuation around the baseline, before scaling: slow waves of 2 to 6 cycles per minute plus a fine ripple */
function rawFluctuation(t: number[], rand: () => number): number[] {
  const waves: { f: number; phase: number; w: number }[] = [];
  for (let k = 0; k < 5; k++) {
    const cyclesPerMin = VARIABILITY_CYCLES_PER_MIN_MIN + rand() * (VARIABILITY_CYCLES_PER_MIN_MAX - VARIABILITY_CYCLES_PER_MIN_MIN);
    waves.push({ f: cyclesPerMin / 60, phase: rand() * Math.PI * 2, w: 0.6 + rand() * 0.8 });
  }
  let ripple = 0;
  return t.map((time) => {
    let v = 0;
    for (let k = 0; k < waves.length; k++) v += waves[k].w * Math.sin(2 * Math.PI * waves[k].f * time + waves[k].phase);
    ripple = 0.6 * ripple + (rand() * 2 - 1) * 0.5;
    return v + ripple;
  });
}

const inAny = (time: number, events: { start: number; end: number }[]): boolean => events.some((e) => time > e.start && time < e.end);

/** Builds one synthetic ten-minute strip from its parameters. Deterministic for a given seed. */
export function generateStrip(input: StripParams): Strip {
  const params = normalizeParams(input);
  const rand = seededRandom(params.seed);
  const notes: string[] = [];
  const n = Math.round(STRIP_SECONDS / SAMPLE_STEP_S) + 1;
  const t: number[] = [];
  for (let i = 0; i < n; i++) t.push(i * SAMPLE_STEP_S);

  const contractions = placeContractions(params.contractionsPer10, rand);
  const decels = placeDecelerations(params.deceleration, contractions, rand, notes);
  const accels = placeAccelerations(params.accelerations, contractions, decels, notes);
  const events = (decels as { start: number; end: number }[]).concat(accels);

  // scale the fluctuation so that, on the stretches of plain baseline, peak to trough is exactly the drawn amplitude
  const raw = rawFluctuation(t, rand);
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < n; i++) if (!inAny(t[i], events)) { lo = Math.min(lo, raw[i]); hi = Math.max(hi, raw[i]); }
  if (!isFinite(lo) || hi - lo < 1e-9) { lo = Math.min.apply(null, raw); hi = Math.max.apply(null, raw); }
  const amplitude = VARIABILITY_DRAWN_AMPLITUDE[params.variability];
  const scale = hi - lo > 1e-9 ? amplitude / (hi - lo) : 0;
  const mid = (hi + lo) / 2;

  const fhr: number[] = [];
  const toco: number[] = [];
  for (let i = 0; i < n; i++) {
    const time = t[i];
    let rate = params.baseline + clamp((raw[i] - mid) * scale, -amplitude / 2, amplitude / 2);
    for (let k = 0; k < accels.length; k++) rate += accels[k].size * bump(time, accels[k].start, accels[k].end);
    for (let k = 0; k < decels.length; k++) {
      const d = decels[k];
      rate -= d.size * (d.smooth ? bump(time, d.start, d.end) : trough(time, d.start, d.end, d.descent, d.recovery));
    }
    fhr.push(round1(clamp(rate, FHR_AXIS_MIN, FHR_AXIS_MAX)));
    let tone = CONTRACTION_RESTING_TONE + (rand() * 2 - 1) * 0.8;
    for (let k = 0; k < contractions.length; k++) tone += CONTRACTION_HEIGHT * bump(time, contractions[k].start, contractions[k].end);
    toco.push(round1(clamp(tone, 0, 100)));
  }

  const decelerations: TraceEvent[] = decels.map((d) => ({ start: d.start, end: d.end, extreme: d.extreme, size: d.size }));
  const truth: StripTruth = {
    contractions: classifyContractions(contractions.length),
    baseline: classifyBaseline(params.baseline),
    variability: params.variability,
    accelerations: accels.length > 0 ? 'present' : 'absent',
    decelerations: decelerations.length > 0 ? params.deceleration : 'none',
  };
  return { params, t, fhr, toco, contractions, accelerations: accels, decelerations, truth, notes };
}

/** Peak-to-trough width of the heart rate on the stretches of plain baseline (outside accelerations and decelerations), beats per minute */
export function measureVariability(strip: Strip): number {
  const events = strip.decelerations.concat(strip.accelerations);
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < strip.t.length; i++) {
    if (inAny(strip.t[i], events) || events.some((e) => strip.t[i] === e.start || strip.t[i] === e.end)) continue;
    lo = Math.min(lo, strip.fhr[i]); hi = Math.max(hi, strip.fhr[i]);
  }
  return isFinite(lo) ? round1(hi - lo) : 0;
}

/* ------------------------------------------------------------------ marking */

export interface StepResult { step: StepId; answered: boolean; correct: boolean; given: string | null; expected: string; expectedLabel: string; explanation: string }
export interface Marking { results: StepResult[]; correct: number; total: number; complete: boolean }

/** True when every step has an answer */
export const descriptionComplete = (d: Description): boolean => STEPS.every((s) => d[s.id] !== undefined);

/** How the strip shows the expected answer for one step, in words with numbers from the strip */
export function explainStep(strip: Strip, step: StepId): string {
  const truth = strip.truth;
  switch (step) {
    case 'contractions': {
      const count = strip.contractions.length;
      return `${count === 0 ? 'There are no contractions' : count === 1 ? 'There is 1 contraction' : `There are ${count} contractions`} in the 10 minutes. ${FEATURE_TEACHING.contractions[truth.contractions]}`;
    }
    case 'baseline':
      return `The baseline is about ${strip.params.baseline} beats per minute. ${FEATURE_TEACHING.baseline[truth.baseline]}`;
    case 'variability': {
      const width = measureVariability(strip);
      return `Between events the trace wanders over ${width < VARIABILITY_DETECTABLE_MIN ? 'no measurable band' : `a band about ${Math.round(width)} beats per minute wide`}. ${FEATURE_TEACHING.variability[truth.variability]}`;
    }
    case 'accelerations': {
      const count = strip.accelerations.length;
      return `${count === 0 ? 'No rise meets the definition' : count === 1 ? 'There is 1 acceleration' : `There are ${count} accelerations`}${count > 0 ? `, each about ${ACCELERATION_RISE} beats per minute above baseline for about ${ACCELERATION_DURATION_S} seconds` : ''}. ${FEATURE_TEACHING.accelerations[truth.accelerations]}`;
    }
    default: {
      const teach = DECELERATION_TEACHING[truth.decelerations];
      if (truth.decelerations === 'none') return `No fall leaves the baseline band. ${teach.shape}`;
      const d = strip.decelerations[0];
      const onset = d.extreme - d.start;
      const timing = truth.decelerations === 'early' ? ' The lowest point of each lines up with the peak of its contraction.'
        : truth.decelerations === 'late' ? ` The lowest point of each comes about ${LATE_LAG_S} seconds after the peak of its contraction.`
          : truth.decelerations === 'variable' ? ' Depth, length and timing against the contractions differ from one to the next.'
            : ` The fall lasts about ${Math.round((d.end - d.start) / 60)} minutes.`;
      return `Each fall takes about ${Math.round(onset)} seconds from onset to lowest point (${onsetKind(onset)}).${timing} ${teach.shape}`;
    }
  }
}

/** Marks a description, step by step, against what the strip was drawn with. It returns no overall category. */
export function markDescription(strip: Strip, description: Description): Marking {
  const results: StepResult[] = STEPS.map((s) => {
    const given = description[s.id];
    const expected = strip.truth[s.id] as string;
    return {
      step: s.id,
      answered: given !== undefined,
      correct: given === expected,
      given: given === undefined ? null : (given as string),
      expected,
      expectedLabel: optionLabel(s.id, expected),
      explanation: explainStep(strip, s.id),
    };
  });
  const correct = results.filter((r) => r.correct).length;
  return { results, correct, total: STEPS.length, complete: results.every((r) => r.answered) };
}

/** The strip's features in one plain paragraph: a description only, with no overall category */
export function describeStrip(strip: Strip): string {
  const { truth, params } = strip;
  const n = strip.contractions.length;
  const parts = [
    n === 0 ? 'No contractions' : `${n} contraction${n === 1 ? '' : 's'} in 10 minutes${truth.contractions === 'more-than-5' ? ' (tachysystole)' : ''}`,
    `baseline about ${params.baseline} beats per minute${truth.baseline === 'normal' ? '' : ` (${truth.baseline})`}`,
    `${truth.variability} variability`,
    truth.accelerations === 'present' ? `${strip.accelerations.length} acceleration${strip.accelerations.length === 1 ? '' : 's'}` : 'no accelerations',
    truth.decelerations === 'none' ? 'no decelerations'
      : truth.decelerations === 'prolonged' ? 'one prolonged deceleration'
        : `${strip.decelerations.length} ${truth.decelerations} deceleration${strip.decelerations.length === 1 ? '' : 's'}${n > 0 ? `, with ${strip.decelerations.length >= n ? 'every contraction' : 'some contractions'}` : ''}`,
  ];
  return `${parts.join('; ')}.`;
}

/* ------------------------------------------------------------------ text alternative for the drawing */

export interface TraceRow { from: number; to: number; fhrLow: number; fhrHigh: number; contraction: 'resting' | 'rising or falling' | 'near peak' }

/** The two traces as numbers, one row per window: what a reader who cannot see the drawing needs to describe the strip */
export function summarizeTrace(strip: Strip, windowS = 15): TraceRow[] {
  const rows: TraceRow[] = [];
  const size = Math.max(SAMPLE_STEP_S, windowS);
  for (let from = 0; from < STRIP_SECONDS; from += size) {
    const to = Math.min(STRIP_SECONDS, from + size);
    let lo = Infinity, hi = -Infinity, tone = 0;
    for (let i = 0; i < strip.t.length; i++) {
      if (strip.t[i] < from || strip.t[i] >= to) continue;
      lo = Math.min(lo, strip.fhr[i]); hi = Math.max(hi, strip.fhr[i]); tone = Math.max(tone, strip.toco[i]);
    }
    const level = tone - CONTRACTION_RESTING_TONE;
    rows.push({
      from, to, fhrLow: Math.round(lo), fhrHigh: Math.round(hi),
      contraction: level < CONTRACTION_HEIGHT * 0.15 ? 'resting' : level < CONTRACTION_HEIGHT * 0.85 ? 'rising or falling' : 'near peak',
    });
  }
  return rows;
}

export const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${`0${Math.floor(seconds % 60)}`.slice(-2)}`;

/* ------------------------------------------------------------------ practice strips */

export interface PracticeStrip { id: string; params: StripParams }

/** Fixed practice set: every option of every step is the right answer at least once */
export const PRACTICE_STRIPS: PracticeStrip[] = [
  { id: 'p01', params: { baseline: 140, variability: 'moderate', accelerations: true, deceleration: 'none', contractionsPer10: 3, seed: 101 } },
  { id: 'p02', params: { baseline: 135, variability: 'moderate', accelerations: true, deceleration: 'early', contractionsPer10: 4, seed: 202 } },
  { id: 'p03', params: { baseline: 145, variability: 'moderate', accelerations: true, deceleration: 'variable', contractionsPer10: 4, seed: 303 } },
  { id: 'p04', params: { baseline: 150, variability: 'minimal', accelerations: false, deceleration: 'late', contractionsPer10: 4, seed: 404 } },
  { id: 'p05', params: { baseline: 175, variability: 'minimal', accelerations: false, deceleration: 'none', contractionsPer10: 3, seed: 505 } },
  { id: 'p06', params: { baseline: 100, variability: 'moderate', accelerations: false, deceleration: 'none', contractionsPer10: 2, seed: 606 } },
  { id: 'p07', params: { baseline: 140, variability: 'moderate', accelerations: false, deceleration: 'prolonged', contractionsPer10: 3, seed: 707 } },
  { id: 'p08', params: { baseline: 145, variability: 'moderate', accelerations: false, deceleration: 'late', contractionsPer10: 7, seed: 808 } },
  { id: 'p09', params: { baseline: 150, variability: 'absent', accelerations: false, deceleration: 'late', contractionsPer10: 4, seed: 909 } },
  { id: 'p10', params: { baseline: 140, variability: 'marked', accelerations: false, deceleration: 'variable', contractionsPer10: 5, seed: 1010 } },
  { id: 'p11', params: { baseline: 130, variability: 'moderate', accelerations: true, deceleration: 'none', contractionsPer10: 0, seed: 1111 } },
  { id: 'p12', params: { baseline: 125, variability: 'minimal', accelerations: false, deceleration: 'early', contractionsPer10: 5, seed: 1212 } },
];

export const EXPLORE_DEFAULT: StripParams = { baseline: 140, variability: 'moderate', accelerations: true, deceleration: 'none', contractionsPer10: 3, seed: 7 };

/* ------------------------------------------------------------------ what the model is and is not */

export const INTRO = 'Describe a synthetic strip one feature at a time, in the order used at the bedside. Background: [[proc.fetal-heart-monitoring]], [[find.fetal-heart-rate-patterns]], [[find.signs-of-labor]] and [[phys.labor]].';

export const SCOPE_NOTE = 'This tool teaches description only. It does not sort a strip into an overall category and does not suggest what to do. Reading a real trace needs the whole clinical picture, trained staff and local guidelines.';

export const MODEL_LIMITS: string[] = [
  'Every strip is invented by a formula. No strip comes from a patient.',
  'Each feature is drawn in a clean, textbook form. Real traces mix types, lose signal, pick up the maternal pulse and change over time.',
  'Only 10 minutes are shown. Baseline, variability and the contraction count are formally judged over longer windows.',
  'The contraction trace is in relative units, as from an external sensor: it shows when contractions happen, not how strong they are.',
  'Accelerations use the definition for 32 weeks of pregnancy and later.',
  'The grid is the North American one: 3 centimetres per minute, heart rate 30 to 240 at 30 beats per minute to the centimetre, so a small square is 10 seconds by 10 beats per minute. Paper speed and grid scale differ between countries; the same trace looks different at 1 and 3 centimetres per minute.',
  'Sinusoidal patterns, mixed decelerations, twins and features such as slow recovery are not modelled.',
];

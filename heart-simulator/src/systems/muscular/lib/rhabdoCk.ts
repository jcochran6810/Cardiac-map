/**
 * Rhabdomyolysis trend lab: a small, deterministic, time-stepped model of a SYNTHETIC adult after muscle injury.
 *
 * Education only. Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.
 * The curves are ILLUSTRATIVE SHAPES in model units (no laboratory units), drawn so the learner can see which way each
 * value moves, in what order, and why. They are not predictions for any patient, and the model never outputs a fluid
 * rate, a fluid volume or a urine-output target.
 *
 * THE MODEL (one-hour Euler steps from hour 0 to HORIZON_HOURS; every constant is named and exported below):
 *   Injured muscle holds its contents in a "trapped" pool T. Exertional injury puts EXERTIONAL_BURDEN there at hour 0.
 *   Crush injury starts with CRUSH_INITIAL_BURDEN and adds CRUSH_DAMAGE_PER_HOUR for every hour the limb stays
 *   compressed. Compartment syndrome adds COMPARTMENT_DAMAGE_PER_HOUR while the pressure stays raised.
 *   The pool washes into the blood at WASHOUT_COMPRESSED per hour while the limb is compressed (little blood flow)
 *   and WASHOUT_PERFUSED per hour otherwise, so releasing a crushed limb produces a sudden surge:
 *     flux = washout × T
 *   Creatine kinase (CK) reaches the blood slowly (through a tissue pool, CK_ENTRY_PER_HOUR) and is cleared slowly
 *   (CK_HALF_LIFE_HOURS), independent of kidney function. Myoglobin and potassium arrive with the flux at once.
 *   Fluid moves into injured muscle (SEQUESTRATION × flux) and a trapped person cannot drink
 *   (ENTRAPMENT_DEHYDRATION_PER_HOUR), giving a volume deficit; fluids correct it (REFILL_WITH_FLUIDS), otherwise it
 *   corrects slowly (REFILL_WITHOUT_FLUIDS).
 *   Kidney: structural tubular function S falls with myoglobin, more so when the urine is concentrated (volume
 *   deficit) and less so when fluids dilute it; it recovers slowly. Filtration = S × (1 − PRERENAL_EFFECT × deficit).
 *   Potassium excess is removed by the kidney (in proportion to filtration) and slowly by cells. Creatinine rises as
 *   filtration falls, with a small extra load from muscle. Calcium falls as it deposits in injured muscle and can
 *   overshoot when the deposits are mobilised during recovery, more so when the kidneys are not working.
 *
 * LEFT OUT (among much else): the size and sex of the patient, the cause and extent of the injury, acid–base state,
 * phosphate, uric acid, lactate, coagulation, temperature, drugs, pre-existing kidney or heart disease, potassium
 * treatment, dialysis, amputation, bleeding and every other injury. Timing constants are round teaching figures.
 */

export type InjuryKind = 'exertional' | 'crush';
export type FluidTiming = 'early' | 'delayed';
export type CompartmentCourse = 'none' | 'relieved-early' | 'relieved-late';

export interface RhabdoScenario {
  injury: InjuryKind;
  fluids: FluidTiming;
  /** crush only: the limb stays compressed for longer before it is released */
  prolongedCompression: boolean;
  compartment: CompartmentCourse;
}

// ── time ──
export const STEP_HOURS = 1;
export const HORIZON_HOURS = 120;
// ── events (hours after injury; round teaching figures, not recommendations) ──
export const EARLY_FLUID_HOUR = 1;
export const DELAYED_FLUID_HOUR = 18;
export const SHORT_COMPRESSION_HOURS = 2;
export const PROLONGED_COMPRESSION_HOURS = 8;
/** compartment syndrome is modelled as starting this long after the muscle is perfused again */
export const COMPARTMENT_ONSET_DELAY_HOURS = 8;
export const COMPARTMENT_EARLY_RELIEF_HOURS = 4;
export const COMPARTMENT_LATE_RELIEF_HOURS = 16;
// ── muscle ──
export const EXERTIONAL_BURDEN = 1;
export const CRUSH_INITIAL_BURDEN = 0.6;
export const CRUSH_DAMAGE_PER_HOUR = 0.15;
export const COMPARTMENT_DAMAGE_PER_HOUR = 0.07;
export const WASHOUT_PERFUSED = 0.12;
export const WASHOUT_COMPRESSED = 0.01;
// ── creatine kinase ──
export const CK_ENTRY_PER_HOUR = 0.05;
export const CK_HALF_LIFE_HOURS = 36;
// ── myoglobin ──
export const MYOGLOBIN_HALF_LIFE_HOURS = 3;
/** share of myoglobin clearance that does not need the kidney */
export const MYOGLOBIN_NONRENAL_SHARE = 0.3;
// ── volume ──
export const SEQUESTRATION = 0.9;
export const ENTRAPMENT_DEHYDRATION_PER_HOUR = 0.03;
export const REFILL_WITH_FLUIDS = 0.35;
export const REFILL_WITHOUT_FLUIDS = 0.02;
// ── kidney ──
export const TUBULAR_TOXICITY = 0.09;
/** how much a full volume deficit (concentrated urine) multiplies the pigment injury */
export const CONCENTRATION_EFFECT = 2;
/** fluids dilute the pigment: the injury rate is multiplied by this while fluids run */
export const FLUID_DILUTION = 0.35;
export const TUBULAR_RECOVERY_PER_HOUR = 0.006;
export const TUBULAR_FLOOR = 0.05;
export const PRERENAL_EFFECT = 0.6;
export const FILTRATION_FLOOR = 0.03;
/** urine flow relative to filtration while fluids run */
export const FLUID_DIURESIS = 1.5;
// ── potassium ──
export const POTASSIUM_GAIN = 0.9;
export const POTASSIUM_RENAL_PER_HOUR = 0.25;
export const POTASSIUM_CELL_PER_HOUR = 0.04;
// ── creatinine (1 = this patient's baseline) ──
export const CREATININE_TURNOVER_PER_HOUR = 0.12;
export const CREATININE_FROM_MUSCLE = 1.5;
// ── calcium (0 = baseline; negative = low) ──
export const CALCIUM_DEPOSIT = 0.45;
export const CALCIUM_MOBILISE_PER_HOUR = 0.03;
/** mobilisation starts once the trapped pool is about this small */
export const CALCIUM_RECOVERY_GATE = 0.15;
export const CALCIUM_HOMEOSTASIS_PER_HOUR = 0.035;
/** share of calcium homeostasis that works without the kidney */
export const CALCIUM_NONRENAL_SHARE = 0.3;

export const DEFAULT_SCENARIO: RhabdoScenario = { injury: 'exertional', fluids: 'early', prolongedCompression: false, compartment: 'none' };

/** Options that do not apply to the injury are switched off (prolonged compression needs a crush injury) */
export function normalizeScenario(s: RhabdoScenario): RhabdoScenario {
  return { injury: s.injury, fluids: s.fluids, prolongedCompression: s.injury === 'crush' && s.prolongedCompression, compartment: s.compartment };
}

/** The comparison curve: the same injury with early fluids and nothing else going wrong */
export function referenceScenario(s: RhabdoScenario): RhabdoScenario {
  return { injury: s.injury, fluids: 'early', prolongedCompression: false, compartment: 'none' };
}

export const isReference = (s: RhabdoScenario): boolean => {
  const n = normalizeScenario(s), r = referenceScenario(s);
  return n.fluids === r.fluids && n.prolongedCompression === r.prolongedCompression && n.compartment === r.compartment;
};

export type EventId = 'injury' | 'fluids' | 'release' | 'compartment-onset' | 'compartment-relief';
export interface TimelineEvent { id: EventId; hour: number; label: string; short: string }

export interface Timings { fluidStart: number; releaseHour: number | null; compartmentStart: number | null; compartmentEnd: number | null }

export function timings(scenario: RhabdoScenario): Timings {
  const s = normalizeScenario(scenario);
  const releaseHour = s.injury === 'crush' ? (s.prolongedCompression ? PROLONGED_COMPRESSION_HOURS : SHORT_COMPRESSION_HOURS) : null;
  const compartmentStart = s.compartment === 'none' ? null : (releaseHour ?? 0) + COMPARTMENT_ONSET_DELAY_HOURS;
  const compartmentEnd = compartmentStart === null ? null
    : compartmentStart + (s.compartment === 'relieved-early' ? COMPARTMENT_EARLY_RELIEF_HOURS : COMPARTMENT_LATE_RELIEF_HOURS);
  return { fluidStart: s.fluids === 'early' ? EARLY_FLUID_HOUR : DELAYED_FLUID_HOUR, releaseHour, compartmentStart, compartmentEnd };
}

/** The events of a scenario, in time order */
export function timelineEvents(scenario: RhabdoScenario): TimelineEvent[] {
  const s = normalizeScenario(scenario);
  const t = timings(s);
  const list: TimelineEvent[] = [
    { id: 'injury', hour: 0, short: 'Injury', label: s.injury === 'crush' ? 'Limb crushed and trapped' : 'Extreme exertion ends; muscle is injured' },
    { id: 'fluids', hour: t.fluidStart, short: 'Fluids', label: s.fluids === 'early' ? 'Intravenous fluids started early' : 'Intravenous fluids started late' },
  ];
  if (t.releaseHour !== null) list.push({ id: 'release', hour: t.releaseHour, short: 'Release', label: 'Crushed limb released; blood flows through the injured muscle again' });
  if (t.compartmentStart !== null && t.compartmentEnd !== null) {
    list.push({ id: 'compartment-onset', hour: t.compartmentStart, short: 'Pressure up', label: 'Compartment syndrome develops: swelling raises the pressure inside the muscle compartment' });
    list.push({ id: 'compartment-relief', hour: t.compartmentEnd, short: 'Pressure relieved', label: s.compartment === 'relieved-early' ? 'Compartment pressure relieved early' : 'Compartment pressure relieved late' });
  }
  return list.sort((a, b) => a.hour - b.hour);
}

export type UrineColor = 'pale' | 'yellow' | 'dark-yellow' | 'tea' | 'cola';
export const URINE_COLORS: UrineColor[] = ['pale', 'yellow', 'dark-yellow', 'tea', 'cola'];
export const URINE_COLOR_LABEL: Record<UrineColor, string> = {
  pale: 'pale yellow', yellow: 'yellow', 'dark-yellow': 'dark yellow', tea: 'tea-colored', cola: 'cola-brown',
};
/** pigment concentration (myoglobin ÷ urine flow) at which the urine turns tea-colored, then cola-brown */
export const URINE_TEA_THRESHOLD = 0.12;
export const URINE_COLA_THRESHOLD = 0.6;
/** volume deficit above which urine without pigment is dark yellow (concentrated) */
export const URINE_CONCENTRATED_DEFICIT = 0.2;
/** urine flow index above which urine without pigment is pale (dilute) */
export const URINE_DILUTE_FLOW = 1.25;

export interface TrendPoint {
  hour: number;
  /** muscle contents still held in injured muscle (model units) */
  trapped: number;
  /** contents entering the blood this hour (model units per hour) */
  flux: number;
  /** creatine kinase above baseline (model units; 0 = baseline) */
  ck: number;
  myoglobin: number;
  /** potassium above baseline (model units; 0 = baseline) */
  potassium: number;
  /** calcium relative to baseline (0 = baseline, negative = low, positive = high) */
  calcium: number;
  /** creatinine as a multiple of this patient's baseline */
  creatinine: number;
  /** filtration as a share of normal, 0 to 1 */
  kidney: number;
  /** volume deficit, 0 (none) to 1 (severe) */
  deficit: number;
  /** urine flow relative to usual (1 = usual) */
  urineOutput: number;
  urineColor: UrineColor;
  fluidsRunning: boolean;
  compressed: boolean;
  compartmentPressureUp: boolean;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const LN2 = Math.log(2);

export function urineColorFor(myoglobin: number, urineOutput: number, deficit: number): UrineColor {
  const pigment = myoglobin / Math.max(urineOutput, 0.15);
  if (pigment >= URINE_COLA_THRESHOLD) return 'cola';
  if (pigment >= URINE_TEA_THRESHOLD) return 'tea';
  if (deficit >= URINE_CONCENTRATED_DEFICIT) return 'dark-yellow';
  if (urineOutput >= URINE_DILUTE_FLOW) return 'pale';
  return 'yellow';
}

/** Run the model: one point per hour from 0 to HORIZON_HOURS inclusive. Deterministic. */
export function simulate(scenario: RhabdoScenario): TrendPoint[] {
  const s = normalizeScenario(scenario);
  const t = timings(s);
  let trapped = s.injury === 'crush' ? CRUSH_INITIAL_BURDEN : EXERTIONAL_BURDEN;
  let tissueCk = 0, ck = 0, myoglobin = 0, potassium = 0, calcium = 0, deposit = 0, creatinine = 1, tubules = 1, deficit = 0;
  const points: TrendPoint[] = [];
  const dt = STEP_HOURS;
  for (let hour = 0; hour <= HORIZON_HOURS; hour += dt) {
    const compressed = t.releaseHour !== null && hour < t.releaseHour;
    const pressureUp = t.compartmentStart !== null && t.compartmentEnd !== null && hour >= t.compartmentStart && hour < t.compartmentEnd;
    const fluidsRunning = hour >= t.fluidStart;
    const flux = (compressed ? WASHOUT_COMPRESSED : WASHOUT_PERFUSED) * trapped;
    const kidney = Math.max(FILTRATION_FLOOR, tubules * (1 - PRERENAL_EFFECT * clamp(deficit, 0, 1)));
    const urineOutput = kidney * (fluidsRunning ? FLUID_DIURESIS : 1);
    points.push({
      hour, trapped, flux, ck, myoglobin, potassium, calcium, creatinine, kidney, deficit, urineOutput,
      urineColor: urineColorFor(myoglobin, urineOutput, deficit), fluidsRunning, compressed, compartmentPressureUp: pressureUp,
    });

    // muscle
    const damage = (compressed ? CRUSH_DAMAGE_PER_HOUR : 0) + (pressureUp ? COMPARTMENT_DAMAGE_PER_HOUR : 0);
    const nextTrapped = Math.max(0, trapped + (damage - flux) * dt);
    // creatine kinase: slow in, slow out, no kidney
    const ckEntry = CK_ENTRY_PER_HOUR * tissueCk;
    const nextTissueCk = tissueCk + (flux - ckEntry) * dt;
    const nextCk = Math.max(0, ck + (ckEntry - (LN2 / CK_HALF_LIFE_HOURS) * ck) * dt);
    // myoglobin: fast in, fast out, mostly kidney
    const mbClear = (LN2 / MYOGLOBIN_HALF_LIFE_HOURS) * (MYOGLOBIN_NONRENAL_SHARE + (1 - MYOGLOBIN_NONRENAL_SHARE) * kidney);
    const nextMyoglobin = Math.max(0, myoglobin + (flux - mbClear * myoglobin) * dt);
    // volume
    const loss = SEQUESTRATION * flux + (compressed && !fluidsRunning ? ENTRAPMENT_DEHYDRATION_PER_HOUR : 0);
    const nextDeficit = clamp(deficit + (loss - (fluidsRunning ? REFILL_WITH_FLUIDS : REFILL_WITHOUT_FLUIDS) * deficit) * dt, 0, 1);
    // kidney tubules
    const injury = TUBULAR_TOXICITY * myoglobin * (1 + CONCENTRATION_EFFECT * deficit) * (fluidsRunning ? FLUID_DILUTION : 1);
    const nextTubules = clamp(tubules + (-injury * tubules + TUBULAR_RECOVERY_PER_HOUR * (1 - tubules)) * dt, TUBULAR_FLOOR, 1);
    // potassium
    const nextPotassium = Math.max(0, potassium + (POTASSIUM_GAIN * flux - (POTASSIUM_RENAL_PER_HOUR * kidney + POTASSIUM_CELL_PER_HOUR) * potassium) * dt);
    // creatinine
    const nextCreatinine = Math.max(0, creatinine + CREATININE_TURNOVER_PER_HOUR * (1 + CREATININE_FROM_MUSCLE * flux - kidney * creatinine) * dt);
    // calcium
    const gate = 1 / (1 + Math.pow(trapped / CALCIUM_RECOVERY_GATE, 2));
    const mobilised = CALCIUM_MOBILISE_PER_HOUR * deposit * gate;
    const homeostasis = CALCIUM_HOMEOSTASIS_PER_HOUR * (calcium < 0 ? 1 : CALCIUM_NONRENAL_SHARE + (1 - CALCIUM_NONRENAL_SHARE) * kidney);
    const nextDeposit = Math.max(0, deposit + (CALCIUM_DEPOSIT * flux - mobilised) * dt);
    const nextCalcium = calcium + (-CALCIUM_DEPOSIT * flux + mobilised - homeostasis * calcium) * dt;

    trapped = nextTrapped; tissueCk = nextTissueCk; ck = nextCk; myoglobin = nextMyoglobin; deficit = nextDeficit; tubules = nextTubules;
    potassium = nextPotassium; creatinine = nextCreatinine; deposit = nextDeposit; calcium = nextCalcium;
  }
  return points;
}

/** The point at a given hour (clamped to the run, rounded to a step) */
export function pointAt(points: TrendPoint[], hour: number): TrendPoint {
  const i = clamp(Math.round(hour / STEP_HOURS), 0, points.length - 1);
  return points[i];
}

// ── bands: words for the model's values (thresholds are in model units, not laboratory units) ──
export type SeriesId = 'ck' | 'potassium' | 'calcium' | 'creatinine' | 'urineOutput';
export type BandTone = 'usual' | 'watch' | 'danger';
export interface Band { id: string; label: string; tone: BandTone }

export const CK_RAISED = 0.05;
export const CK_MARKED = 0.35;
export const CK_EXTREME = 0.9;
export const POTASSIUM_RAISED = 0.15;
export const POTASSIUM_HIGH = 0.4;
export const CALCIUM_LOW = -0.12;
export const CALCIUM_HIGH = 0.15;
export const CREATININE_RAISED = 1.3;
export const CREATININE_MARKED = 2.5;
export const URINE_OUTPUT_VERY_LOW = 0.3;
export const URINE_OUTPUT_REDUCED = 0.7;
export const URINE_OUTPUT_HIGH = 1.25;

export function bandOf(series: SeriesId, value: number): Band {
  switch (series) {
    case 'ck':
      return value >= CK_EXTREME ? { id: 'extreme', label: 'extremely high', tone: 'danger' }
        : value >= CK_MARKED ? { id: 'marked', label: 'markedly raised', tone: 'watch' }
          : value >= CK_RAISED ? { id: 'raised', label: 'raised', tone: 'watch' } : { id: 'usual', label: 'near baseline', tone: 'usual' };
    case 'potassium':
      return value >= POTASSIUM_HIGH ? { id: 'high', label: 'high', tone: 'danger' }
        : value >= POTASSIUM_RAISED ? { id: 'raised', label: 'mildly raised', tone: 'watch' } : { id: 'usual', label: 'in the usual range', tone: 'usual' };
    case 'calcium':
      return value <= CALCIUM_LOW ? { id: 'low', label: 'low', tone: 'watch' }
        : value >= CALCIUM_HIGH ? { id: 'high', label: 'high (rebound)', tone: 'watch' } : { id: 'usual', label: 'in the usual range', tone: 'usual' };
    case 'creatinine':
      return value >= CREATININE_MARKED ? { id: 'marked', label: 'markedly raised', tone: 'danger' }
        : value >= CREATININE_RAISED ? { id: 'raised', label: 'raised', tone: 'watch' } : { id: 'usual', label: 'near baseline', tone: 'usual' };
    default:
      return value < URINE_OUTPUT_VERY_LOW ? { id: 'very-low', label: 'very low', tone: 'danger' }
        : value < URINE_OUTPUT_REDUCED ? { id: 'reduced', label: 'reduced', tone: 'watch' }
          : value >= URINE_OUTPUT_HIGH ? { id: 'high', label: 'brisk', tone: 'usual' } : { id: 'usual', label: 'about usual', tone: 'usual' };
  }
}

export interface SeriesMeta {
  id: SeriesId;
  title: string;
  /** the lab or concept page to link */
  linkId: string;
  /** chart range in model units */
  min: number;
  max: number;
  /** the shaded "usual" band in model units */
  usual: [number, number];
  /** what the vertical axis means, in words */
  axis: string;
  /** linked text: why this value moves */
  mechanism: string;
}

export const SERIES: SeriesMeta[] = [
  {
    id: 'ck', title: 'Creatine kinase (CK)', linkId: 'lab.creatine-kinase', min: 0, max: 1.8, usual: [0, CK_RAISED], axis: 'relative to baseline (not laboratory units)',
    mechanism: 'Creatine kinase is an enzyme inside muscle cells. When the cell membrane fails it leaks out, reaches the blood slowly through the tissue fluid and lymph, and is cleared slowly, so [[lab.creatine-kinase|CK]] keeps rising for a day or more after the injury and falls over several days. It measures how much muscle was injured. It is not removed by the kidney and does not itself harm it: [[find.myoglobinuria|myoglobin]] does that. A CK that stops falling, or rises again, suggests muscle is still being injured.',
  },
  {
    id: 'potassium', title: 'Potassium', linkId: 'lab.potassium', min: 0, max: 0.9, usual: [0, POTASSIUM_RAISED], axis: 'relative to baseline (not laboratory units)',
    mechanism: 'Most of the body\'s potassium is inside cells, and muscle is the largest store ([[phys.potassium-balance]]). Injured muscle releases it straight into the blood, so [[lab.potassium|potassium]] can rise within hours, long before CK peaks. The kidney is the main way out: when filtration falls, potassium stays high. Releasing a crushed limb lets blood wash the stored potassium into the circulation all at once.',
  },
  {
    id: 'calcium', title: 'Calcium', linkId: 'lab.calcium', min: -0.8, max: 0.5, usual: [CALCIUM_LOW, CALCIUM_HIGH], axis: 'relative to baseline (not laboratory units)',
    mechanism: 'Early on, calcium moves into injured muscle and deposits there with phosphate, so blood [[lab.calcium|calcium]] falls ([[cond.hypocalcemia]]). Low calcium makes the heart more sensitive to high potassium. During recovery the deposited calcium returns to the blood, and the level can overshoot, mainly when the kidneys have been injured. This is one reason early low calcium without symptoms is usually treated cautiously.',
  },
  {
    id: 'creatinine', title: 'Creatinine', linkId: 'lab.creatinine', min: 0.8, max: 4.5, usual: [0.8, CREATININE_RAISED], axis: 'multiple of this patient\'s baseline',
    mechanism: '[[lab.creatinine|Creatinine]] rises when the kidneys filter less. Here that happens in two ways: too little circulating volume, because fluid moves into the injured muscle, and direct injury to the kidney tubules by myoglobin, which is worse when the urine is concentrated ([[cond.acute-kidney-injury]]). Creatinine lags behind the injury: it shows today the filtration lost hours ago.',
  },
  {
    id: 'urineOutput', title: 'Urine output', linkId: 'cond.acute-kidney-injury', min: 0, max: 1.6, usual: [URINE_OUTPUT_REDUCED, URINE_OUTPUT_HIGH], axis: 'relative to usual (no volumes)',
    mechanism: 'Urine output falls when the circulating volume is low and when the tubules are injured. The color comes from [[find.myoglobinuria|myoglobin]]: tea-colored or cola-brown urine that tests positive for blood on a dipstick but shows few red cells under the microscope ([[lab.urinalysis]]). Myoglobin is cleared within hours, so the urine can look normal again while CK is still climbing.',
  },
];
export const SERIES_BY_ID: Record<SeriesId, SeriesMeta> = SERIES.reduce((m, s) => { m[s.id] = s; return m; }, {} as Record<SeriesId, SeriesMeta>);

export const seriesValue = (p: TrendPoint, id: SeriesId): number => p[id];

// ── ECG risk note ──
export type EcgRiskLevel = 'baseline' | 'raised' | 'high';
export interface EcgRisk { level: EcgRiskLevel; title: string; text: string }

export function ecgRisk(p: TrendPoint): EcgRisk {
  const k = bandOf('potassium', p.potassium).id;
  const lowCalcium = bandOf('calcium', p.calcium).id === 'low';
  if (k === 'high') {
    return {
      level: 'high', title: 'High risk of dangerous rhythm changes (in this model)',
      text: `Potassium is in the model's high band${lowCalcium ? ' and calcium is low, which makes the heart more sensitive to it' : ''}. This is where the classic progression is taught: tall, peaked T waves, then flattened P waves and a widening QRS, then life-threatening rhythms. The ECG can skip steps and can look normal, so a normal tracing does not exclude dangerous [[hyperkalemia]]. Compare tracings in [[tool.ecg-12-lead]].`,
    };
  }
  if (k === 'raised') {
    return {
      level: 'raised', title: 'Raised risk: potassium is climbing',
      text: `Potassium is mildly raised${lowCalcium ? ', and low calcium makes the heart more sensitive to it' : ''}. Peaked T waves are the change classically taught first, though the ECG is not a sensitive test. What matters is the direction: muscle is still releasing potassium, and the kidney's ability to remove it decides what happens next ([[hyperkalemia]]).`,
    };
  }
  return {
    level: 'baseline', title: 'No added ECG risk from potassium at this hour',
    text: `Potassium is in the model's usual range${lowCalcium ? '. Calcium is low: on its own this classically lengthens the QT interval, and it would add to the effect of potassium if that rose' : ''}. In rhabdomyolysis potassium can change within hours, so one normal value is a snapshot ([[lab.potassium]]).`,
  };
}

// ── summary of a run ──
export interface RunSummary {
  ckPeak: number; ckPeakHour: number;
  potassiumPeak: number; potassiumPeakHour: number;
  /** hours with potassium in the model's high band */
  hoursPotassiumHigh: number;
  calciumNadir: number; calciumNadirHour: number; calciumMax: number;
  creatininePeak: number; creatininePeakHour: number; creatinineEnd: number;
  kidneyNadir: number;
  /** hours with tea-colored or cola-brown urine */
  hoursPigmentedUrine: number;
  darkestUrine: UrineColor;
}

export function summarize(points: TrendPoint[]): RunSummary {
  const peak = (f: (p: TrendPoint) => number, sign: 1 | -1) => {
    let best = points[0];
    for (let i = 1; i < points.length; i++) if (sign * f(points[i]) > sign * f(best)) best = points[i];
    return best;
  };
  const ck = peak((p) => p.ck, 1), k = peak((p) => p.potassium, 1), caLow = peak((p) => p.calcium, -1), caHigh = peak((p) => p.calcium, 1);
  const cr = peak((p) => p.creatinine, 1), kid = peak((p) => p.kidney, -1);
  let darkest = 0;
  points.forEach((p) => { darkest = Math.max(darkest, URINE_COLORS.indexOf(p.urineColor)); });
  return {
    ckPeak: ck.ck, ckPeakHour: ck.hour,
    potassiumPeak: k.potassium, potassiumPeakHour: k.hour,
    hoursPotassiumHigh: points.filter((p) => p.potassium >= POTASSIUM_HIGH).length * STEP_HOURS,
    calciumNadir: caLow.calcium, calciumNadirHour: caLow.hour, calciumMax: caHigh.calcium,
    creatininePeak: cr.creatinine, creatininePeakHour: cr.hour, creatinineEnd: points[points.length - 1].creatinine,
    kidneyNadir: kid.kidney,
    hoursPigmentedUrine: points.filter((p) => p.urineColor === 'tea' || p.urineColor === 'cola').length * STEP_HOURS,
    darkestUrine: URINE_COLORS[darkest],
  };
}

/** "day 2, hour 6" style wording for an hour count */
export function hourLabel(hour: number): string {
  const day = Math.floor(hour / 24) + 1;
  return `hour ${hour} (day ${day})`;
}

// ── what the learner's choices did, in words (linked text) ──
export interface ChoiceEffect { id: string; title: string; text: string }

type Change = 'higher' | 'lower' | 'same';
const change = (now: number, ref: number, tolerance: number): Change => (now > ref + tolerance ? 'higher' : now < ref - tolerance ? 'lower' : 'same');

/**
 * Explanations for each choice that differs from the reference run (same injury, early fluids, nothing else going
 * wrong). The directions quoted are read from the two runs, so the words cannot disagree with the curves.
 */
export function choiceEffects(scenario: RhabdoScenario): ChoiceEffect[] {
  const s = normalizeScenario(scenario);
  const now = summarize(simulate(s));
  const ref = summarize(simulate(referenceScenario(s)));
  const effects: ChoiceEffect[] = [];
  const crWord = change(now.creatininePeak, ref.creatininePeak, 0.05);
  const kWord = change(now.potassiumPeak, ref.potassiumPeak, 0.02);
  const ckWord = change(now.ckPeak, ref.ckPeak, 0.02);
  if (s.fluids === 'delayed') {
    effects.push({
      id: 'delayed-fluids', title: 'Fluids started late',
      text: `Fluid moves into injured muscle, so the circulating volume falls and the urine becomes concentrated just as myoglobin arrives. Concentrated, pigment-laden urine is what injures the tubules ([[cond.acute-kidney-injury]]). In this run the creatinine peak is ${crWord === 'higher' ? 'higher than' : crWord === 'lower' ? 'lower than' : 'about the same as'} with early fluids. ${kWord === 'higher' ? 'Potassium peaks higher, because the kidney removes less of it.' : 'Potassium peaks at about the same level here, because most of it arrived before the kidney was injured.'} Fluids do not change how much muscle was injured, so the CK curve barely moves. The amount and type of fluid are decisions for the treating team and local protocol ([[cond.rhabdomyolysis]]).`,
    });
  }
  if (s.prolongedCompression) {
    effects.push({
      id: 'prolonged-compression', title: 'Longer compression before release',
      text: `While the limb is compressed, more muscle dies every hour but little blood flows through it, so the blood tests look deceptively calm. At release the stored potassium and myoglobin reach the circulation together: potassium peaks ${kWord === 'higher' ? 'higher' : 'no lower'} and CK peaks ${ckWord === 'higher' ? 'higher and later' : 'at a similar level'} than after a short entrapment. This is why [[cond.crush-syndrome]] is anticipated before the limb is freed, and why the minutes after release are the dangerous ones.`,
    });
  }
  if (s.compartment !== 'none') {
    effects.push({
      id: 'compartment', title: s.compartment === 'relieved-early' ? 'Compartment syndrome, pressure relieved early' : 'Compartment syndrome, pressure relieved late',
      text: `Swollen muscle inside its tight fascial envelope ([[anat.fascia-and-compartments]]) raises the pressure until blood can no longer perfuse it, and muscle that survived the first injury starts to die ([[cond.compartment-syndrome]]). The model adds new muscle injury for every hour the pressure stays up: CK peaks ${ckWord === 'higher' ? 'higher' : 'at a similar level'} and falls later${s.compartment === 'relieved-late' ? ', and the late relief leaves a second wave of potassium and myoglobin for the kidney to handle' : ', and early relief keeps the second wave small'}. A CK that rises again after it had started to fall is one clue; the diagnosis is clinical, and the treatment is surgical ([[proc.fasciotomy]]).`,
    });
  }
  if (effects.length === 0) {
    effects.push({
      id: 'reference', title: s.injury === 'crush' ? 'Short entrapment, early fluids' : 'Exertional injury, early fluids',
      text: s.injury === 'crush'
        ? 'This is the comparison run for a crush injury: fluids are running before the limb is released and nothing else goes wrong. Potassium still jumps at release, and CK still peaks a day or more later, but the kidney keeps filtering. Change one setting at a time and compare against the dashed curve ([[cond.crush-syndrome]]).'
        : 'This is the comparison run for exertional injury: fluids start early and nothing else goes wrong. Potassium and myoglobin rise within hours, CK peaks a day or more later, and the kidney keeps filtering. Change one setting at a time and compare against the dashed curve ([[cond.rhabdomyolysis]]).',
    });
  }
  return effects;
}

/** Points that hold in every run of the model (each is checked by a test) */
export const TAKEAWAYS: string[] = [
  'Potassium and myoglobin move within hours; [[lab.creatine-kinase|CK]] peaks a day or more later. A modest early CK does not mean a small injury.',
  'CK measures muscle injury. It does not respond to fluids, and it does not measure kidney function: [[lab.creatinine|creatinine]] and urine output do that.',
  'Dark urine can clear while CK is still rising, because myoglobin is cleared in hours and CK in days ([[find.myoglobinuria]]).',
  'The danger in the first hours is potassium ([[hyperkalemia]]); the danger over the first days is the kidney ([[cond.acute-kidney-injury]]).',
  'Calcium falls early and can overshoot late. Low calcium makes high potassium more dangerous to the heart ([[cond.hypocalcemia]]).',
  'A crushed limb is quiet while it is trapped and dangerous when it is released ([[cond.crush-syndrome]]).',
];

export const RELATED_IDS: string[] = [
  'cond.rhabdomyolysis', 'cond.crush-syndrome', 'cond.compartment-syndrome', 'cond.acute-kidney-injury', 'hyperkalemia', 'find.myoglobinuria',
  'lab.creatine-kinase', 'lab.potassium', 'lab.calcium', 'lab.creatinine', 'lab.urinalysis',
  'proc.fasciotomy', 'tool.ecg-12-lead',
];

/** the one source the timing statements lean on (register id) */
export const SOURCE_IDS: string[] = ['src.rhabdo-2009', 'src.openstax-ap2e'];

export const SCOPE_NOTE =
  'A synthetic adult. Curves are illustrative shapes in model units, not laboratory values and not predictions. The model gives no fluid rates, volumes or urine-output targets: those belong to the treating team and local protocol.';

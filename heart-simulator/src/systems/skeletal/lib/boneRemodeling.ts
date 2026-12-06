/**
 * Bone remodeling lab: a deliberately simple, deterministic, QUALITATIVE model of the balance between bone
 * formation (osteoblasts) and bone resorption (osteoclasts), plus the stages of fracture healing.
 *
 * Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.
 *
 * What it is: each setting multiplies a formation index and a resorption index (1.00 = this model's healthy adult
 * reference). The difference between the two drives a "modeled bone mass" in relative units (100 = this model's peak
 * adult mass). Every multiplier is a round teaching number chosen so that directions and rough rank order match
 * textbook physiology. None is fitted to data.
 *
 * What it is NOT: it never outputs a bone density, a T-score, a Z-score, a fracture risk or a drug dose, and its
 * "bone mass" must not be read as any of them.
 */

/* ───────────────────────── constants (all exported, all teaching numbers) ───────────────────────── */

export const AGE_MIN = 20;
export const AGE_MAX = 90;
export const AGE_STEP = 5;
/** Age handling is frozen beyond this (a projection from 90 would otherwise run to 110) */
export const AGE_MODEL_CEILING = 100;
/** Until this age formation runs slightly ahead of resorption (consolidation toward peak bone mass) */
export const AGE_PEAK = 30;
/** From this age formation drifts down and resorption drifts up */
export const AGE_DECLINE_START = 40;
/** Extra formation at AGE_MIN, tapering in a straight line to none at AGE_PEAK */
export const YOUNG_FORMATION_BONUS = 0.1;
/** Fall in formation per decade after AGE_DECLINE_START */
export const AGE_FORMATION_DECLINE_PER_DECADE = 0.03;
/** Rise in resorption per decade after AGE_DECLINE_START */
export const AGE_RESORPTION_RISE_PER_DECADE = 0.02;

/** Mechanical loading: -2 bed rest or weightlessness … 0 ordinary daily activity … +2 regular impact and resistance work */
export const LOADING_MIN = -2;
export const LOADING_MAX = 2;
export const LOADING_FORMATION_GAIN_PER_STEP = 0.1;
export const LOADING_RESORPTION_FALL_PER_STEP = 0.03;
export const DISUSE_FORMATION_FALL_PER_STEP = 0.08;
export const DISUSE_RESORPTION_RISE_PER_STEP = 0.15;

/** Three-step scales: 2 = replete / adequate / heavy, 0 = deficient / none */
export const LEVEL_MAX = 2;
/** Estrogen lack: resorption rises a lot, formation rises less (the two are coupled, but resorption wins) */
export const ESTROGEN_LACK_RESORPTION_RISE_PER_STEP = 0.2;
export const ESTROGEN_LACK_FORMATION_RISE_PER_STEP = 0.08;
/** Too little calcium or vitamin D: parathyroid hormone rises and takes calcium from bone; new matrix mineralises poorly */
export const MINERAL_LACK_RESORPTION_RISE_PER_STEP = 0.12;
export const MINERAL_LACK_FORMATION_FALL_PER_STEP = 0.08;
/** Glucocorticoids: mainly switch off formation, and raise resorption a little */
export const GLUCOCORTICOID_FORMATION_FALL_PER_STEP = 0.22;
export const GLUCOCORTICOID_RESORPTION_RISE_PER_STEP = 0.05;
/** Antiresorptive drug class: resorption falls; formation follows it down later because the two are coupled */
export const ANTIRESORPTIVE_RESORPTION_FACTOR = 0.6;
export const ANTIRESORPTIVE_FORMATION_FACTOR = 0.85;

/** Fraction of modeled bone mass gained or lost per year for each 1.00 of imbalance (formation minus resorption) */
export const MASS_CHANGE_PER_UNIT_IMBALANCE = 0.04;
/** Relative units: 100 = this model's peak adult mass with every setting at its reference value */
export const MASS_REFERENCE_PEAK = 100;
/** Gains slow as mass approaches this ceiling (bone adapts to load, it does not grow without limit) */
export const MASS_CEILING = 115;
export const MASS_FLOOR = 40;
export const PROJECTION_YEARS = 20;

/** Imbalance smaller than this is called "in balance" */
export const BALANCE_BAND = 0.02;
export const IMBALANCE_MODERATE = 0.1;
export const IMBALANCE_LARGE = 0.25;
/** Turnover (mean of the two indices) outside these limits is called low or high */
export const TURNOVER_LOW = 0.85;
export const TURNOVER_HIGH = 1.15;

/** Drawing: trabecular strut width scales with modeled mass between these limits */
export const THICKNESS_MIN = 0.35;
export const THICKNESS_MAX = 1.2;
/** Drawing: below this mass whole struts start to disappear (connectivity is lost, not just thickness) */
export const STRUT_LOSS_STARTS_BELOW = 88;
export const MASS_PER_LOST_STRUT = 6;
/** Drawing: cells shown on the bone surface when an index is 1.00, and the most ever drawn */
export const CELLS_AT_REFERENCE = 3;
export const CELLS_MAX = 6;

/* ───────────────────────── types ───────────────────────── */

export type Level = 0 | 1 | 2;
export type LoadingLevel = -2 | -1 | 0 | 1 | 2;

export interface RemodelingInputs {
  /** Years, AGE_MIN … AGE_MAX */
  age: number;
  loading: LoadingLevel;
  /** 2 replete, 1 falling, 0 deficient */
  estrogen: Level;
  /** Calcium and vitamin D availability: 2 adequate, 1 marginal, 0 deficient */
  calciumVitaminD: Level;
  /** Glucocorticoid exposure: 0 none, 1 some, 2 heavy and prolonged */
  glucocorticoid: Level;
  antiresorptive: boolean;
}

export type FactorId = 'age' | 'loading' | 'estrogen' | 'calciumVitaminD' | 'glucocorticoid' | 'antiresorptive';

export interface FactorEffect {
  id: FactorId;
  label: string;
  /** The current setting in words */
  setting: string;
  /** Multipliers applied to the two indices (1 = no effect) */
  formation: number;
  resorption: number;
  /** Why, in plain language; may contain [[id]] links */
  why: string;
}

export type Direction = 'gain' | 'balance' | 'loss';
export type Size = 'none' | 'small' | 'moderate' | 'large';
export type Turnover = 'low' | 'usual' | 'high';

export interface RemodelingState {
  formation: number;
  resorption: number;
  /** formation minus resorption */
  imbalance: number;
  direction: Direction;
  size: Size;
  turnover: Turnover;
  factors: FactorEffect[];
}

export interface ProjectionPoint {
  year: number;
  age: number;
  /** Relative units, 100 = this model's peak adult mass. Not a bone density. */
  mass: number;
  formation: number;
  resorption: number;
}

/* ───────────────────────── labels ───────────────────────── */

export const LOADING_LABELS: Record<LoadingLevel, string> = {
  [-2]: 'bed rest or weightlessness',
  [-1]: 'mostly sitting',
  0: 'ordinary daily activity',
  1: 'regular weight-bearing exercise',
  2: 'regular impact and resistance work',
};
export const ESTROGEN_LABELS: Record<Level, string> = { 0: 'deficient', 1: 'falling', 2: 'replete' };
export const CALCIUM_VITAMIN_D_LABELS: Record<Level, string> = { 0: 'deficient', 1: 'marginal', 2: 'adequate' };
export const GLUCOCORTICOID_LABELS: Record<Level, string> = { 0: 'none', 1: 'some', 2: 'heavy and prolonged' };
export const DIRECTION_LABELS: Record<Direction, string> = { gain: 'net gain of bone', balance: 'in balance', loss: 'net loss of bone' };
export const TURNOVER_LABELS: Record<Turnover, string> = { low: 'low turnover', usual: 'usual turnover', high: 'high turnover' };

export const REFERENCE_INPUTS: RemodelingInputs = {
  age: 30, loading: 0, estrogen: 2, calciumVitaminD: 2, glucocorticoid: 0, antiresorptive: false,
};

/* ───────────────────────── helpers ───────────────────────── */

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}
const round3 = (v: number) => Math.round(v * 1000) / 1000;
const asLevel = (v: number): Level => clamp(Math.round(Number.isFinite(v) ? v : 0), 0, LEVEL_MAX) as Level;

/** Bring any object into the model's ranges (non-finite numbers fall back to the reference value) */
export function normalizeInputs(raw: Partial<RemodelingInputs>): RemodelingInputs {
  const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
  return {
    age: clamp(Math.round(num(raw.age, REFERENCE_INPUTS.age)), AGE_MIN, AGE_MAX),
    loading: clamp(Math.round(num(raw.loading, REFERENCE_INPUTS.loading)), LOADING_MIN, LOADING_MAX) as LoadingLevel,
    estrogen: asLevel(num(raw.estrogen, REFERENCE_INPUTS.estrogen)),
    calciumVitaminD: asLevel(num(raw.calciumVitaminD, REFERENCE_INPUTS.calciumVitaminD)),
    glucocorticoid: asLevel(num(raw.glucocorticoid, REFERENCE_INPUTS.glucocorticoid)),
    antiresorptive: raw.antiresorptive === true,
  };
}

/* ───────────────────────── the model ───────────────────────── */

/** Age alone: [formation multiplier, resorption multiplier] */
export function ageMultipliers(age: number): { formation: number; resorption: number } {
  const a = clamp(age, AGE_MIN, AGE_MODEL_CEILING);
  if (a < AGE_PEAK) return { formation: 1 + (YOUNG_FORMATION_BONUS * (AGE_PEAK - a)) / (AGE_PEAK - AGE_MIN), resorption: 1 };
  const decades = Math.max(0, a - AGE_DECLINE_START) / 10;
  return { formation: 1 - AGE_FORMATION_DECLINE_PER_DECADE * decades, resorption: 1 + AGE_RESORPTION_RISE_PER_DECADE * decades };
}

/** One entry per setting, in a fixed order, with the multiplier each applies and the reason */
export function factorEffects(raw: RemodelingInputs): FactorEffect[] {
  const i = normalizeInputs(raw);
  const age = ageMultipliers(i.age);
  const estrogenLack = LEVEL_MAX - i.estrogen;
  const mineralLack = LEVEL_MAX - i.calciumVitaminD;
  const load = Math.max(0, i.loading);
  const disuse = Math.max(0, -i.loading);
  return [
    {
      id: 'age', label: 'Age', setting: `${i.age} years`, formation: age.formation, resorption: age.resorption,
      why: i.age < AGE_PEAK
        ? 'In early adult life formation still runs a little ahead of resorption while the skeleton consolidates toward its peak. See [[phys.bone-mass-across-lifespan]].'
        : i.age <= AGE_DECLINE_START
          ? 'Around peak bone mass, formation and resorption are matched: each [[phys.bone-remodeling|remodeling]] site refills what it removed.'
          : 'With age each remodeling site refills slightly less than it removed, so a small deficit adds up year after year. See [[phys.bone-mass-across-lifespan]].',
    },
    {
      id: 'loading', label: 'Mechanical loading', setting: LOADING_LABELS[i.loading],
      formation: 1 + LOADING_FORMATION_GAIN_PER_STEP * load - DISUSE_FORMATION_FALL_PER_STEP * disuse,
      resorption: 1 - LOADING_RESORPTION_FALL_PER_STEP * load + DISUSE_RESORPTION_RISE_PER_STEP * disuse,
      why: i.loading > 0
        ? 'Osteocytes sense strain in the bone and signal for more formation where load is higher. See [[phys.mechanical-loading]].'
        : i.loading < 0
          ? 'Unloaded bone is treated as surplus: resorption rises quickly and formation falls. This is the bone loss of bed rest, a paralysed limb and spaceflight. See [[phys.mechanical-loading]].'
          : 'Ordinary activity keeps the strain signal near its set point, so loading neither adds nor removes bone here.',
    },
    {
      id: 'estrogen', label: 'Estrogen status', setting: ESTROGEN_LABELS[i.estrogen],
      formation: 1 + ESTROGEN_LACK_FORMATION_RISE_PER_STEP * estrogenLack,
      resorption: 1 + ESTROGEN_LACK_RESORPTION_RISE_PER_STEP * estrogenLack,
      why: estrogenLack > 0
        ? 'Estrogen restrains osteoclasts. When it falls, as after [[phys.puberty-and-menopause|menopause]], more remodeling sites open and osteoclasts live longer. Formation rises too, because the two are coupled, but not enough to keep up.'
        : 'Estrogen restrains osteoclasts, in men as well as women. With enough of it, resorption stays matched to formation.',
    },
    {
      id: 'calciumVitaminD', label: 'Calcium and vitamin D', setting: CALCIUM_VITAMIN_D_LABELS[i.calciumVitaminD],
      formation: 1 - MINERAL_LACK_FORMATION_FALL_PER_STEP * mineralLack,
      resorption: 1 + MINERAL_LACK_RESORPTION_RISE_PER_STEP * mineralLack,
      why: mineralLack > 0
        ? 'When too little calcium is absorbed, parathyroid hormone rises and takes calcium out of bone to keep the blood level steady ([[phys.calcium-homeostasis]]). New matrix also mineralises poorly ([[phys.bone-mineralization]]).'
        : 'With enough calcium and [[phys.vitamin-d-synthesis|vitamin D]], blood calcium is held steady without drawing on the skeleton.',
    },
    {
      id: 'glucocorticoid', label: 'Glucocorticoid exposure', setting: GLUCOCORTICOID_LABELS[i.glucocorticoid],
      formation: 1 - GLUCOCORTICOID_FORMATION_FALL_PER_STEP * i.glucocorticoid,
      resorption: 1 + GLUCOCORTICOID_RESORPTION_RISE_PER_STEP * i.glucocorticoid,
      why: i.glucocorticoid > 0
        ? 'Glucocorticoids, whether taken as a medicine or made in excess ([[cond.cushing-syndrome]]), mainly switch off osteoblasts. Resorption rises a little as well, so bone is lost with formation low.'
        : 'No glucocorticoid excess: osteoblasts work at their usual rate.',
    },
    {
      id: 'antiresorptive', label: 'Antiresorptive drug', setting: i.antiresorptive ? 'on' : 'off',
      formation: i.antiresorptive ? ANTIRESORPTIVE_FORMATION_FACTOR : 1,
      resorption: i.antiresorptive ? ANTIRESORPTIVE_RESORPTION_FACTOR : 1,
      why: i.antiresorptive
        ? 'Antiresorptives such as [[drug.bisphosphonates]] quieten osteoclasts. Formation then falls as well, because osteoblasts are called in by resorption, so turnover falls and the balance tips toward bone.'
        : 'No antiresorptive: osteoclasts are not held back by a drug.',
    },
  ];
}

export function classifyImbalance(imbalance: number): { direction: Direction; size: Size } {
  const abs = Math.abs(imbalance);
  if (abs < BALANCE_BAND) return { direction: 'balance', size: 'none' };
  return {
    direction: imbalance > 0 ? 'gain' : 'loss',
    size: abs >= IMBALANCE_LARGE ? 'large' : abs >= IMBALANCE_MODERATE ? 'moderate' : 'small',
  };
}

export function classifyTurnover(formation: number, resorption: number): Turnover {
  const mean = (formation + resorption) / 2;
  return mean < TURNOVER_LOW ? 'low' : mean > TURNOVER_HIGH ? 'high' : 'usual';
}

/** Formation and resorption indices for one set of conditions */
export function remodel(raw: RemodelingInputs): RemodelingState {
  const factors = factorEffects(raw);
  let formation = 1;
  let resorption = 1;
  factors.forEach((f) => { formation *= f.formation; resorption *= f.resorption; });
  formation = round3(Math.max(0, formation));
  resorption = round3(Math.max(0, resorption));
  const imbalance = round3(formation - resorption);
  const c = classifyImbalance(imbalance);
  return { formation, resorption, imbalance, direction: c.direction, size: c.size, turnover: classifyTurnover(formation, resorption), factors };
}

/** One year of change in modeled mass. Gains slow toward MASS_CEILING; losses stop at MASS_FLOOR. */
export function stepMass(mass: number, imbalance: number): number {
  let change = MASS_CHANGE_PER_UNIT_IMBALANCE * imbalance;
  if (change > 0) change *= clamp((MASS_CEILING - mass) / (MASS_CEILING - MASS_REFERENCE_PEAK), 0, 1);
  return clamp(mass * (1 + change), MASS_FLOOR, MASS_CEILING);
}

/**
 * Modeled mass by age when every other setting stays at its reference value: the curve the projection starts from.
 * Index 0 is AGE_MIN. Scaled so its highest point is MASS_REFERENCE_PEAK.
 */
export const REFERENCE_MASS_BY_AGE: number[] = (() => {
  const raw: number[] = [MASS_REFERENCE_PEAK];
  for (let age = AGE_MIN; age < AGE_MODEL_CEILING + PROJECTION_YEARS; age++) {
    const m = ageMultipliers(age);
    raw.push(raw[raw.length - 1] * (1 + MASS_CHANGE_PER_UNIT_IMBALANCE * (m.formation - m.resorption)));
  }
  const peak = Math.max.apply(null, raw);
  return raw.map((v) => (v / peak) * MASS_REFERENCE_PEAK);
})();

export function referenceMassAtAge(age: number): number {
  const index = clamp(Math.round(age) - AGE_MIN, 0, REFERENCE_MASS_BY_AGE.length - 1);
  return REFERENCE_MASS_BY_AGE[index];
}

/**
 * Modeled bone mass year by year with the chosen conditions held, and the person growing older.
 * Starts from the reference curve at the chosen age (the model does not know anyone's history).
 */
export function project(raw: RemodelingInputs, years: number = PROJECTION_YEARS): ProjectionPoint[] {
  const inputs = normalizeInputs(raw);
  const n = clamp(Math.round(years), 0, PROJECTION_YEARS);
  const points: ProjectionPoint[] = [];
  let mass = referenceMassAtAge(inputs.age);
  for (let year = 0; year <= n; year++) {
    const age = inputs.age + year;
    const state = remodel({ ...inputs, age: Math.min(age, AGE_MAX) });
    // beyond AGE_MAX the inputs stay in range but the age effect keeps drifting up to AGE_MODEL_CEILING
    const here = ageMultipliers(Math.min(age, AGE_MAX));
    const older = ageMultipliers(age);
    const formation = round3((state.formation / here.formation) * older.formation);
    const resorption = round3((state.resorption / here.resorption) * older.resorption);
    points.push({ year, age, mass: Math.round(mass * 10) / 10, formation, resorption });
    mass = stepMass(mass, formation - resorption);
  }
  return points;
}

/** The same projection with every setting except age at its reference value, for comparison */
export function referenceProjection(age: number, years: number = PROJECTION_YEARS): ProjectionPoint[] {
  return project({ ...REFERENCE_INPUTS, age }, years);
}

/* ───────────────────────── what the drawing shows ───────────────────────── */

/** Width of the drawn trabeculae relative to the reference drawing */
export function trabecularThickness(mass: number): number {
  return round3(clamp(mass / MASS_REFERENCE_PEAK, THICKNESS_MIN, THICKNESS_MAX));
}

/** How many of `total` struts the drawing leaves out: thin plates perforate and whole connections are lost */
export function lostStruts(mass: number, total: number): number {
  if (mass >= STRUT_LOSS_STARTS_BELOW || total <= 0) return 0;
  return clamp(Math.ceil((STRUT_LOSS_STARTS_BELOW - mass) / MASS_PER_LOST_STRUT), 0, total);
}

/** How many cells of one type to draw for an index (1.00 gives CELLS_AT_REFERENCE) */
export function cellCount(index: number): number {
  return clamp(Math.round(index * CELLS_AT_REFERENCE), 0, CELLS_MAX);
}

/* ───────────────────────── words ───────────────────────── */

const relWord = (v: number) => (v > 1.02 ? 'above' : v < 0.98 ? 'below' : 'at');

/** One plain sentence describing the balance (also the drawing's text alternative) */
export function describeState(state: RemodelingState): string {
  const balance = state.direction === 'balance'
    ? 'Formation and resorption are in balance, so modeled bone mass holds steady'
    : state.direction === 'gain'
      ? `Formation is ahead of resorption: a ${state.size} net gain of bone`
      : `Resorption is ahead of formation: a ${state.size} net loss of bone`;
  return `${balance}. Formation is ${relWord(state.formation)} the reference rate and resorption is ${relWord(state.resorption)} it (${TURNOVER_LABELS[state.turnover]}).`;
}

/** One plain sentence describing the projection */
export function describeProjection(points: ProjectionPoint[]): string {
  if (points.length < 2) return 'No projection.';
  const first = points[0];
  const last = points[points.length - 1];
  const change = ((last.mass - first.mass) / first.mass) * 100;
  const word = Math.abs(change) < 1 ? 'stays about the same' : change > 0 ? 'rises' : 'falls';
  const size = Math.abs(change) < 1 ? '' : Math.abs(change) < 5 ? ' slightly' : Math.abs(change) < 15 ? ' clearly' : ' steeply';
  return `Over ${last.year} years, from age ${first.age} to ${last.age}, modeled bone mass ${word}${size} (relative units, not a bone density).`;
}

/** Extra teaching points that depend on the combination of settings; may contain [[id]] links */
export function teachingNotes(raw: RemodelingInputs): string[] {
  const i = normalizeInputs(raw);
  const s = remodel(i);
  const notes: string[] = [];
  if (s.turnover === 'high' && s.direction === 'loss') {
    notes.push('High turnover with net loss: both cell types are busier than usual, but each remodeling site removes more than it refills. More sites open at once also means more temporary holes in the bone.');
  }
  if (s.turnover === 'low' && s.direction === 'loss') {
    notes.push('Low turnover with net loss: little bone is being removed, but even less is being made. This is the pattern of glucocorticoid excess and of very old age.');
  }
  if (i.calciumVitaminD === 0) {
    notes.push('This model tracks only the amount of bone. In real severe vitamin D deficiency the main problem is quality: matrix is laid down but not mineralised, which is [[cond.osteomalacia]], a different disease from [[cond.osteoporosis]].');
  }
  if (i.antiresorptive && i.calciumVitaminD < LEVEL_MAX) {
    notes.push('An antiresorptive cannot build bone without mineral to put into it, and blocking resorption removes one of the ways the body props up a low blood calcium. That is why calcium and vitamin D status is checked and corrected alongside these drugs ([[drug.calcium-and-vitamin-d-supplements]]).');
  }
  if (i.antiresorptive && s.direction === 'gain') {
    notes.push('The gain with an antiresorptive is modest and levels off: existing remodeling pits are refilled and the bone mineralises more fully, but the drug does not rebuild struts that have already been lost.');
  }
  if (i.loading < 0 && i.age >= 70) {
    notes.push('Bed rest in an older adult stacks disuse on top of age-related loss. This is one reason early mobilisation matters after a [[cond.hip-fracture]].');
  }
  if (i.loading > 0 && s.direction === 'gain') {
    notes.push('Gains from loading are local to the bones that are loaded and level off once the bone has adapted to the new load.');
  }
  if (lostStruts(project(i)[project(i).length - 1].mass, 1) > 0) {
    notes.push('Trabecular (spongy) bone loses whole connecting struts, not just thickness. A lost strut leaves no surface to rebuild on, which is why prevention works better than late treatment. See [[anat.bone-tissue]].');
  }
  return notes;
}

/* ───────────────────────── presets ───────────────────────── */

export interface RemodelingPreset {
  id: string;
  title: string;
  inputs: RemodelingInputs;
  /** What to look for; may contain [[id]] links */
  lookFor: string;
}

export const REMODELING_PRESETS: RemodelingPreset[] = [
  {
    id: 'reference', title: 'Healthy adult at peak', inputs: REFERENCE_INPUTS,
    lookFor: 'Formation and resorption are matched. A share of the adult skeleton (often quoted as roughly a tenth) is renewed each year without changing its mass: that is [[phys.bone-remodeling]].',
  },
  {
    id: 'young-athlete', title: 'Young adult who trains hard',
    inputs: { age: 20, loading: 2, estrogen: 2, calciumVitaminD: 2, glucocorticoid: 0, antiresorptive: false },
    lookFor: 'Loading pushes formation up while resorption stays quiet. The gain is real but levels off: bone adapts to the load it meets ([[phys.mechanical-loading]]).',
  },
  {
    id: 'bed-rest', title: 'Weeks of bed rest',
    inputs: { age: 45, loading: -2, estrogen: 2, calciumVitaminD: 2, glucocorticoid: 0, antiresorptive: false },
    lookFor: 'Resorption climbs and formation falls together, so bone is lost quickly. The same happens to a limb held in a cast ([[proc.casting]]).',
  },
  {
    id: 'after-menopause', title: 'Early years after menopause',
    inputs: { age: 55, loading: 0, estrogen: 0, calciumVitaminD: 2, glucocorticoid: 0, antiresorptive: false },
    lookFor: 'Both bars rise, but resorption rises more: high turnover with net loss. Watch struts disappear from the drawing as the years pass ([[cond.osteoporosis]]).',
  },
  {
    id: 'glucocorticoid', title: 'Long-term glucocorticoids',
    inputs: { age: 50, loading: 0, estrogen: 2, calciumVitaminD: 2, glucocorticoid: 2, antiresorptive: false },
    lookFor: 'Formation collapses while resorption edges up. Compare with the menopause preset: bone is lost in both, but there turnover is high and here it is low.',
  },
  {
    id: 'low-mineral', title: 'Low calcium and vitamin D',
    inputs: { age: 70, loading: -1, estrogen: 1, calciumVitaminD: 0, glucocorticoid: 0, antiresorptive: false },
    lookFor: 'Bone is spent to hold blood calcium steady ([[phys.calcium-homeostasis]]). The model shows the amount of bone only; poor mineralisation ([[cond.osteomalacia]]) is described in the notes.',
  },
  {
    id: 'treated', title: 'After menopause, on an antiresorptive',
    inputs: { age: 65, loading: 1, estrogen: 0, calciumVitaminD: 2, glucocorticoid: 0, antiresorptive: true },
    lookFor: 'Resorption is pulled down and formation follows it part of the way, so turnover falls and the balance tips back toward bone. Lost struts do not come back ([[drug.bisphosphonates]]).',
  },
];

export function sameInputs(a: RemodelingInputs, b: RemodelingInputs): boolean {
  return a.age === b.age && a.loading === b.loading && a.estrogen === b.estrogen && a.calciumVitaminD === b.calciumVitaminD
    && a.glucocorticoid === b.glucocorticoid && a.antiresorptive === b.antiresorptive;
}

/* ───────────────────────── fracture healing ───────────────────────── */

export type HealingStageId = 'inflammation' | 'soft-callus' | 'hard-callus' | 'remodeling';

export interface HealingStage {
  id: HealingStageId;
  title: string;
  /** Rough timing in words. Typical adult long bone treated without rigid fixation; real times vary widely. */
  timeframe: string;
  /** First week of the stage on the teaching timeline (inclusive) */
  fromWeek: number;
  /** What is happening at the fracture; may contain [[id]] links */
  whatHappens: string[];
  /** The cells doing the work */
  cells: string;
  /** What bridges the gap at this stage */
  bridge: string;
  /** What a plain radiograph tends to show */
  radiograph: string;
  /** What the person and the examiner notice */
  atTheBedside: string;
  /** Text alternative for the drawing of this stage */
  drawing: string;
}

/** Week boundaries of the teaching timeline (round numbers, not a prediction for any bone or person) */
export const SOFT_CALLUS_FROM_WEEK = 1;
export const HARD_CALLUS_FROM_WEEK = 3;
export const REMODELING_FROM_WEEK = 16;

export const HEALING_STAGES: HealingStage[] = [
  {
    id: 'inflammation', title: 'Hematoma and inflammation', timeframe: 'first hours to about a week', fromWeek: 0,
    whatHappens: [
      'Torn vessels in the bone, marrow and periosteum bleed into the gap and a clot (hematoma) forms.',
      'Bone cells at the broken ends die for lack of blood supply. Inflammatory cells arrive, clear debris and release the signals that call in repair cells.',
      'New capillaries and fibroblasts grow into the clot, turning it into soft granulation tissue.',
    ],
    cells: 'Platelets, neutrophils and macrophages; then fibroblasts and new capillaries',
    bridge: 'Blood clot, then granulation tissue. No mechanical strength.',
    radiograph: 'A sharp fracture line with soft-tissue swelling. Nothing bridges the gap.',
    atTheBedside: 'Pain, swelling, warmth and bruising. The fragments move, which is why the limb is supported ([[proc.splinting]]).',
    drawing: 'A long bone broken across its shaft with a dark red clot filling and surrounding the gap.',
  },
  {
    id: 'soft-callus', title: 'Soft callus', timeframe: 'roughly weeks 1 to 3', fromWeek: SOFT_CALLUS_FROM_WEEK,
    whatHappens: [
      'Cells from the periosteum and marrow multiply. Where oxygen is low and the ends still move they become chondroblasts and lay down fibrocartilage.',
      'A cuff of fibrous tissue and cartilage (the soft callus) grows around and between the bone ends and splints them.',
      'Osteoclasts start removing the dead bone at the fracture edges.',
    ],
    cells: 'Fibroblasts and chondroblasts; osteoclasts at the dead bone ends',
    bridge: 'Fibrocartilage. The ends are "sticky" but the callus bends.',
    radiograph: 'The line may look wider or blurred as dead bone is resorbed. Soft callus holds no mineral, so it does not show.',
    atTheBedside: 'Pain and swelling settle and the fragments stop moving freely, but the bone cannot yet carry load.',
    drawing: 'The same bone with a pale, soft cuff of cartilage bulging around the fracture.',
  },
  {
    id: 'hard-callus', title: 'Hard (bony) callus', timeframe: 'roughly week 3 to month 4', fromWeek: HARD_CALLUS_FROM_WEEK,
    whatHappens: [
      'Blood vessels grow into the cartilage and osteoblasts replace it with woven bone, the same steps as [[phys.ossification|endochondral bone formation]] in a growing child.',
      'Under the periosteum, away from the gap, bone forms directly without a cartilage stage.',
      'Mineral is laid into the new matrix ([[phys.bone-mineralization]]) until woven bone bridges the fracture.',
    ],
    cells: 'Osteoblasts, with osteoclasts trimming cartilage and dead bone',
    bridge: 'Woven bone: quick to make, randomly arranged, strong enough for protected use.',
    radiograph: 'Fluffy new bone appears around the fracture and then bridges it. The line fades.',
    atTheBedside: 'Clinical union: the site is no longer tender and does not move when stressed. Loading is usually stepped up from here.',
    drawing: 'The same bone with a bulky cuff of new bone bridging the fracture; the fracture line is faint.',
  },
  {
    id: 'remodeling', title: 'Remodeling', timeframe: 'months to years', fromWeek: REMODELING_FROM_WEEK,
    whatHappens: [
      'Osteoclasts and osteoblasts work together, as in everyday [[phys.bone-remodeling]], to replace woven bone with layered (lamellar) bone.',
      'Bone is kept along the lines of stress and removed where it carries no load ([[phys.mechanical-loading]]), so the callus shrinks.',
      'The marrow cavity reopens and the bone returns toward its original shape and strength.',
    ],
    cells: 'Osteoclasts and osteoblasts in coupled remodeling units',
    bridge: 'Lamellar bone aligned with load.',
    radiograph: 'The callus smooths out; cortex and marrow cavity become continuous again. In children little trace may remain.',
    atTheBedside: 'Normal use. A lump may be felt for a long time where bone lies close under the skin.',
    drawing: 'The same bone with a smooth outline, only a slight thickening where the fracture was, and an open marrow cavity.',
  },
];

export const HEALING_STAGE_BY_ID: Record<HealingStageId, HealingStage> = HEALING_STAGES.reduce((acc, s) => {
  acc[s.id] = s;
  return acc;
}, {} as Record<HealingStageId, HealingStage>);

/** Points on the timeline slider, in weeks since the injury */
export const HEALING_TIMELINE_WEEKS: number[] = [0, 1, 2, 3, 6, 12, 16, 26, 52, 104];

/** The stage that dominates at a given week on the teaching timeline */
export function stageAtWeek(week: number): HealingStage {
  const w = Number.isFinite(week) ? Math.max(0, week) : 0;
  let current = HEALING_STAGES[0];
  HEALING_STAGES.forEach((s) => { if (w >= s.fromWeek) current = s; });
  return current;
}

export function weekLabel(week: number): string {
  if (week <= 0) return 'day of injury';
  if (week < 8) return `week ${week}`;
  if (week < 52) return `about month ${Math.round(week / 4.345)}`;
  const years = week / 52;
  return years === 1 ? 'about 1 year' : `about ${Math.round(years * 10) / 10} years`;
}

/** Things that speed or slow healing, as general teaching points; may contain [[id]] links */
export const HEALING_MODIFIERS: { helps: string[]; slows: string[]; caveats: string[] } = {
  helps: [
    'A good blood supply to both fragments and intact soft tissue around them.',
    'Bone ends in contact and held still enough: a little movement encourages callus, a lot tears it ([[proc.casting]], [[proc.open-reduction-internal-fixation]]).',
    'Youth, adequate protein, calcium and vitamin D, and graded loading once the fracture is stable.',
  ],
  slows: [
    'Poor blood supply: some sites are known for it, and it worsens with smoking and vessel disease ([[cond.avascular-necrosis]]).',
    'Infection, especially after an [[cond.open-fracture]] ([[cond.osteomyelitis]]).',
    'A wide gap, soft tissue caught between the ends, or too much movement at the fracture.',
    'Older age, poor nutrition, diabetes and long-term glucocorticoids.',
  ],
  caveats: [
    'When a fracture is fixed rigidly with the ends compressed together, bone can heal directly across the line with little or no callus. The four stages describe healing with some movement, as in a cast.',
    'Times differ several-fold between bones, between children and adults and between people. The timeline here is a teaching sequence, not a schedule for any injury.',
    'Whether short courses of anti-inflammatory painkillers slow fracture healing in people is debated; practice varies ([[drug.nsaids]]).',
  ],
};

/** Canonical pages this tool teaches toward */
export const RELATED_IDS: string[] = [
  'phys.bone-remodeling', 'phys.mechanical-loading', 'phys.bone-mass-across-lifespan', 'phys.bone-mineralization', 'phys.fracture-healing',
  'anat.bone-tissue', 'cond.osteoporosis', 'cond.osteomalacia', 'proc.bone-density-scan', 'drug.bisphosphonates',
];

/** Every string in this file that may carry [[id]] links (used by the test) */
export function allLinkedText(): string[] {
  const texts: string[] = [];
  REMODELING_PRESETS.forEach((p) => {
    texts.push(p.lookFor);
    factorEffects(p.inputs).forEach((f) => texts.push(f.why));
    teachingNotes(p.inputs).forEach((n) => texts.push(n));
  });
  HEALING_STAGES.forEach((s) => {
    s.whatHappens.forEach((t) => texts.push(t));
    texts.push(s.cells, s.bridge, s.radiograph, s.atTheBedside, s.drawing);
  });
  texts.push.apply(texts, HEALING_MODIFIERS.helps.concat(HEALING_MODIFIERS.slows, HEALING_MODIFIERS.caveats));
  return texts;
}

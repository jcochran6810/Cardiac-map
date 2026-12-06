/**
 * Fluid and sodium lab: a two-compartment water and solute model for teaching, plus hyponatremia sorting scenarios.
 *
 * Education only. Simplified, not validated, not reviewed by a clinician, not for patient care. The model gives the
 * DIRECTION and RELATIVE SIZE of shifts in one standard adult; it must never be used to work out an infusion rate,
 * a correction target or a fluid volume for a real person.
 *
 * THE MODEL
 *   Body water sits in two compartments separated by cell membranes: intracellular fluid (ICF) and extracellular
 *   fluid (ECF). Each holds a fixed stock of "effective" solute, meaning solute that does not cross the cell membrane
 *   freely (mostly potassium salts inside cells, sodium salts outside). Water crosses freely, so after every step
 *   water redistributes until both compartments have the same osmolality:
 *     osmolality    = (ICF solute + ECF solute) / (ICF water + ECF water)
 *     ICF water     = ICF solute / osmolality
 *     ECF water     = ECF solute / osmolality
 *     serum sodium  = osmolality × (BASELINE_SODIUM / BASELINE_OSMOLALITY)
 *     plasma        = ECF × PLASMA_FRACTION_OF_ECF, interstitial fluid = the rest of the ECF
 *   Every event adds or removes water and ECF solute only; ICF solute never changes.
 *
 * WHAT IT LEAVES OUT (see MODEL_LIMITS, shown to the learner)
 */

export const BASELINE_WEIGHT_KG = 70;
export const BASELINE_TOTAL_WATER_L = 42; // 60% of 70 kg, the usual textbook adult
export const ICF_FRACTION_OF_WATER = 2 / 3;
export const PLASMA_FRACTION_OF_ECF = 0.25;
export const BASELINE_OSMOLALITY = 290; // mOsm/kg water
export const BASELINE_SODIUM = 140; // mmol/L
/** modeled sodium per unit of effective osmolality */
export const SODIUM_PER_OSMOLE = BASELINE_SODIUM / BASELINE_OSMOLALITY;

/** effective osmolality of the teaching fluids, mOsm per litre (sodium concentration × 2) */
export const ISOTONIC_BODY_FLUID_MOSM_PER_L = BASELINE_OSMOLALITY;
export const ISOTONIC_CRYSTALLOID_MOSM_PER_L = 308; // 0.9% sodium chloride: 154 mmol/L sodium + 154 mmol/L chloride
export const HYPOTONIC_FLUID_MOSM_PER_L = 154; // 0.45% sodium chloride
export const HYPERTONIC_SALINE_MOSM_PER_L = 1026; // 3% sodium chloride: 513 mmol/L sodium + 513 mmol/L chloride

/** size of one step of the model, litres. Chosen to make the shift visible; NOT a clinical volume. */
export const STEP_L = 1;
export const HYPERTONIC_STEP_L = 0.25;
/** illustrative: ECF solute lost in urine with each litre of water retained under ADH excess (the natriuresis that keeps the ECF near normal size) */
export const ADH_NATRIURESIS_MOSM_PER_STEP = 100;

/** laboratory bands used for the labels (commonly taught adult ranges; laboratories differ) */
export const SODIUM_LOW = 135;
export const SODIUM_HIGH = 145;
export const OSMOLALITY_LOW = 275;
export const OSMOLALITY_HIGH = 295;

/** illustrative thresholds on the change in ECF size (fraction of baseline) for the volume wording */
export const ECF_MILD_CHANGE = 0.05;
export const ECF_MARKED_CHANGE = 0.15;
/** illustrative threshold on the change in ICF size (fraction of baseline) for the cell-size wording */
export const ICF_NOTABLE_CHANGE = 0.03;

/** the range the model will go to before it refuses another step */
export const MIN_WATER_FRACTION = 0.7;
export const MAX_WATER_FRACTION = 1.3;
export const MIN_MODEL_OSMOLALITY = 245;
export const MAX_MODEL_OSMOLALITY = 335;

export interface FluidState {
  icfL: number;
  ecfL: number;
  /** effective solute, mOsm */
  icfSolute: number;
  ecfSolute: number;
}

export type FluidEventId =
  | 'water-loss' | 'isotonic-loss' | 'salt-water-gain' | 'water-gain' | 'adh-excess'
  | 'isotonic-crystalloid' | 'hypotonic-fluid' | 'hypertonic-saline';

export interface FluidEvent {
  id: FluidEventId;
  group: 'event' | 'infusion';
  label: string;
  /** water added (+) or removed (−) per step, litres */
  waterL: number;
  /** effective ECF solute added (+) or removed (−) per step, mOsm */
  soluteMosm: number;
  /** what the step stands for (linked text) */
  what: string;
  /** the teaching point (linked text) */
  teaches: string;
}

export const FLUID_EVENTS: FluidEvent[] = [
  {
    id: 'water-loss', group: 'event', label: 'Water loss',
    waterL: -STEP_L, soluteMosm: 0,
    what: 'Water is lost with almost no salt: not drinking, heavy insensible loss, or dilute urine as in diabetes insipidus.',
    teaches: 'Pure water loss is shared by all body water, so two thirds of it comes out of the cells. Sodium and [[phys.osmolality-and-tonicity|tonicity]] rise early; the circulation is affected late. This is the usual route to [[cond.hypernatremia]].',
  },
  {
    id: 'isotonic-loss', group: 'event', label: 'Isotonic loss',
    waterL: -STEP_L, soluteMosm: -STEP_L * ISOTONIC_BODY_FLUID_MOSM_PER_L,
    what: 'Salt and water are lost together in body-fluid proportions: bleeding, or (as taught) vomiting and diarrhea.',
    teaches: 'Isotonic loss comes entirely from the extracellular fluid. Sodium concentration does not change, so a normal sodium does not rule out [[find.hypovolemia]].',
  },
  {
    id: 'salt-water-gain', group: 'event', label: 'Salt and water gain',
    waterL: STEP_L, soluteMosm: STEP_L * ISOTONIC_BODY_FLUID_MOSM_PER_L,
    what: 'The kidneys retain salt and water together, as in heart failure, cirrhosis or kidney disease.',
    teaches: 'Retained isotonic fluid stays outside the cells and expands the interstitial space: [[find.edema]] and [[find.fluid-overload]] with an unchanged sodium concentration.',
  },
  {
    id: 'water-gain', group: 'event', label: 'Pure water gain',
    waterL: STEP_L, soluteMosm: 0,
    what: 'Water is taken in faster than the kidneys excrete it.',
    teaches: 'Added water spreads through all body water: two thirds enters the cells. Sodium falls because it is diluted, not because sodium has been lost. See [[phys.water-balance]].',
  },
  {
    id: 'adh-excess', group: 'event', label: 'ADH excess',
    waterL: STEP_L, soluteMosm: -ADH_NATRIURESIS_MOSM_PER_STEP,
    what: 'Antidiuretic hormone acts when it should not: drunk water is retained, and the slightly expanded circulation sheds some sodium in the urine.',
    teaches: 'Water is retained and some sodium is excreted, so sodium falls while the extracellular volume stays close to normal: hypotonic [[cond.hyponatremia]] in a person who looks euvolemic. Most of the retained water is inside cells.',
  },
  {
    id: 'isotonic-crystalloid', group: 'infusion', label: 'Isotonic crystalloid',
    waterL: STEP_L, soluteMosm: STEP_L * ISOTONIC_CRYSTALLOID_MOSM_PER_L,
    what: 'A teaching infusion of 0.9% sodium chloride, an isotonic [[drug.crystalloids|crystalloid]].',
    teaches: 'Isotonic fluid stays in the extracellular space; about a quarter of it remains in the plasma and the rest moves to the interstitial fluid. That is why it restores volume and why excess causes edema.',
  },
  {
    id: 'hypotonic-fluid', group: 'infusion', label: 'Hypotonic fluid',
    waterL: STEP_L, soluteMosm: STEP_L * HYPOTONIC_FLUID_MOSM_PER_L,
    what: 'A teaching infusion of 0.45% sodium chloride: half isotonic fluid, half water.',
    teaches: 'The water half spreads into the cells, so less stays in the circulation and sodium falls. Hypotonic fluid replaces water, not volume.',
  },
  {
    id: 'hypertonic-saline', group: 'infusion', label: 'Hypertonic saline',
    waterL: HYPERTONIC_STEP_L, soluteMosm: HYPERTONIC_STEP_L * HYPERTONIC_SALINE_MOSM_PER_L,
    what: 'A small teaching step of 3% sodium chloride ([[drug.hypertonic-saline]]).',
    teaches: 'The added salt stays outside the cells and draws water out of them: the extracellular space grows by more than the volume given, cells shrink and sodium rises. In practice it is a high-risk fluid given under close monitoring.',
  },
];

export const EVENT_BY_ID: Record<FluidEventId, FluidEvent> = FLUID_EVENTS.reduce((acc, e) => {
  acc[e.id] = e;
  return acc;
}, {} as Record<FluidEventId, FluidEvent>);

export function baselineState(): FluidState {
  const icfL = BASELINE_TOTAL_WATER_L * ICF_FRACTION_OF_WATER;
  const ecfL = BASELINE_TOTAL_WATER_L - icfL;
  return { icfL, ecfL, icfSolute: icfL * BASELINE_OSMOLALITY, ecfSolute: ecfL * BASELINE_OSMOLALITY };
}

/** the state after one step of an event, with water redistributed; does not check the model's range */
export function stepState(state: FluidState, event: FluidEvent): FluidState {
  const water = state.icfL + state.ecfL + event.waterL;
  const ecfSolute = state.ecfSolute + event.soluteMosm;
  const osm = (state.icfSolute + ecfSolute) / water;
  return { icfL: state.icfSolute / osm, ecfL: ecfSolute / osm, icfSolute: state.icfSolute, ecfSolute };
}

export const osmolalityOf = (s: FluidState): number => (s.icfSolute + s.ecfSolute) / (s.icfL + s.ecfL);
export const sodiumOf = (s: FluidState): number => osmolalityOf(s) * SODIUM_PER_OSMOLE;

export function inModelRange(s: FluidState): boolean {
  if (!(s.ecfSolute > 0) || !(s.icfL > 0) || !(s.ecfL > 0)) return false;
  const waterFraction = (s.icfL + s.ecfL) / BASELINE_TOTAL_WATER_L;
  const osm = osmolalityOf(s);
  return waterFraction >= MIN_WATER_FRACTION && waterFraction <= MAX_WATER_FRACTION
    && osm >= MIN_MODEL_OSMOLALITY && osm <= MAX_MODEL_OSMOLALITY;
}

export const canApply = (state: FluidState, id: FluidEventId): boolean => inModelRange(stepState(state, EVENT_BY_ID[id]));

/** apply one step; if the result would leave the range the model covers, the state is returned unchanged */
export function applyEvent(state: FluidState, id: FluidEventId): FluidState {
  const next = stepState(state, EVENT_BY_ID[id]);
  return inModelRange(next) ? next : state;
}

export function applyEvents(ids: FluidEventId[], from: FluidState = baselineState()): FluidState {
  return ids.reduce((s, id) => applyEvent(s, id), from);
}

export type SodiumClass = 'low' | 'normal' | 'high';
export type Tonicity = 'hypotonic' | 'isotonic' | 'hypertonic';
export type VolumeClass = 'marked-depletion' | 'mild-depletion' | 'normal' | 'mild-expansion' | 'marked-expansion';
export type CellClass = 'shrunken' | 'normal' | 'swollen';

export const classifySodium = (sodium: number): SodiumClass => (sodium < SODIUM_LOW ? 'low' : sodium > SODIUM_HIGH ? 'high' : 'normal');
export const classifyTonicity = (osmolality: number): Tonicity =>
  osmolality < OSMOLALITY_LOW ? 'hypotonic' : osmolality > OSMOLALITY_HIGH ? 'hypertonic' : 'isotonic';

/**
 * In the model sodium is a fixed share of osmolality, so the model's tonicity label follows its sodium label
 * (a low modeled sodium is always hypotonic). classifyTonicity is for MEASURED osmolality in the scenarios, where
 * glucose, urea and artifacts can make sodium and osmolality disagree.
 */
export const TONICITY_OF_SODIUM: Record<SodiumClass, Tonicity> = { low: 'hypotonic', normal: 'isotonic', high: 'hypertonic' };

export function classifyVolume(ecfChangeFraction: number): VolumeClass {
  if (ecfChangeFraction <= -ECF_MARKED_CHANGE) return 'marked-depletion';
  if (ecfChangeFraction <= -ECF_MILD_CHANGE) return 'mild-depletion';
  if (ecfChangeFraction >= ECF_MARKED_CHANGE) return 'marked-expansion';
  if (ecfChangeFraction >= ECF_MILD_CHANGE) return 'mild-expansion';
  return 'normal';
}

export const classifyCells = (icfChangeFraction: number): CellClass =>
  icfChangeFraction <= -ICF_NOTABLE_CHANGE ? 'shrunken' : icfChangeFraction >= ICF_NOTABLE_CHANGE ? 'swollen' : 'normal';

export const SODIUM_LABEL: Record<SodiumClass, string> = { low: 'low (hyponatremia)', normal: 'in the usual range', high: 'high (hypernatremia)' };
export const TONICITY_LABEL: Record<Tonicity, string> = { hypotonic: 'hypotonic', isotonic: 'in the usual range', hypertonic: 'hypertonic' };
export const VOLUME_LABEL: Record<VolumeClass, string> = {
  'marked-depletion': 'markedly depleted',
  'mild-depletion': 'mildly depleted',
  normal: 'close to normal',
  'mild-expansion': 'mildly expanded',
  'marked-expansion': 'markedly expanded',
};

/** expected bedside findings in words (linked text); directions only, no thresholds for a patient */
export const VOLUME_FINDINGS: Record<VolumeClass, string> = {
  'marked-depletion': 'Expected with a large extracellular deficit: fast heart rate, low or falling blood pressure, a marked drop on standing, cool skin with slow capillary refill, low urine output ([[find.oliguria]]). This is [[find.hypovolemia]] that threatens organ perfusion.',
  'mild-depletion': 'Expected with a modest extracellular deficit: thirst, dry mouth, a faster heart rate or dizziness on standing, less and darker urine. Early [[find.hypovolemia]] is easy to miss; see [[proc.volume-status-assessment]].',
  normal: 'Extracellular volume is close to baseline: no volume findings expected. A person can still have a serious water problem (an abnormal sodium) with a normal-looking circulation.',
  'mild-expansion': 'Expected with modest extracellular excess: weight gain, mild ankle swelling, perhaps a higher blood pressure. See [[find.fluid-overload]].',
  'marked-expansion': 'Expected with a large extracellular excess: pitting [[find.edema]], raised neck veins, breathlessness and crackles if fluid reaches the lungs. See [[find.fluid-overload]].',
};

export const CELL_FINDINGS: Record<CellClass, string> = {
  shrunken: 'Cells have lost water. Brain cells shrinking is what causes the thirst, confusion and drowsiness of a high sodium.',
  normal: 'Cell volume is close to baseline.',
  swollen: 'Cells have gained water. The brain is inside a rigid skull, so swelling there explains the headache, nausea, confusion and seizures of a rapidly falling sodium.',
};

export interface FluidReadout {
  totalWaterL: number;
  icfL: number;
  ecfL: number;
  plasmaL: number;
  interstitialL: number;
  /** change from baseline, litres */
  icfChangeL: number;
  ecfChangeL: number;
  /** change from baseline as a fraction of the baseline compartment */
  icfChangeFraction: number;
  ecfChangeFraction: number;
  osmolality: number;
  sodium: number;
  sodiumClass: SodiumClass;
  tonicity: Tonicity;
  volume: VolumeClass;
  cells: CellClass;
}

export function readout(state: FluidState): FluidReadout {
  const base = baselineState();
  const osmolality = osmolalityOf(state);
  const sodium = osmolality * SODIUM_PER_OSMOLE;
  const sodiumClass = classifySodium(sodium);
  const plasmaL = state.ecfL * PLASMA_FRACTION_OF_ECF;
  const icfChangeL = state.icfL - base.icfL;
  const ecfChangeL = state.ecfL - base.ecfL;
  const icfChangeFraction = icfChangeL / base.icfL;
  const ecfChangeFraction = ecfChangeL / base.ecfL;
  return {
    totalWaterL: state.icfL + state.ecfL,
    icfL: state.icfL, ecfL: state.ecfL, plasmaL, interstitialL: state.ecfL - plasmaL,
    icfChangeL, ecfChangeL, icfChangeFraction, ecfChangeFraction,
    osmolality, sodium,
    sodiumClass, tonicity: TONICITY_OF_SODIUM[sodiumClass],
    volume: classifyVolume(ecfChangeFraction), cells: classifyCells(icfChangeFraction),
  };
}

export type ShiftDirection = 'into-cells' | 'out-of-cells' | 'none';
/** below this, a water shift is treated as none (litres) */
export const SHIFT_EPSILON_L = 0.005;

export interface StepEffect {
  icfDeltaL: number;
  ecfDeltaL: number;
  sodiumDelta: number;
  /** net movement of water across the cell membrane caused by the step */
  shift: ShiftDirection;
  /** one sentence saying where the water went */
  text: string;
}

const litres = (v: number) => `${Math.abs(v).toFixed(2)} L`;

export function stepEffect(before: FluidState, id: FluidEventId): StepEffect {
  const event = EVENT_BY_ID[id];
  const after = stepState(before, event);
  const icfDeltaL = after.icfL - before.icfL;
  const ecfDeltaL = after.ecfL - before.ecfL;
  const sodiumDelta = sodiumOf(after) - sodiumOf(before);
  const shift: ShiftDirection = icfDeltaL > SHIFT_EPSILON_L ? 'into-cells' : icfDeltaL < -SHIFT_EPSILON_L ? 'out-of-cells' : 'none';
  const gained = event.waterL > 0;
  const ecfWord = ecfDeltaL >= 0 ? 'grew' : 'shrank';
  const cellWord = shift === 'into-cells' ? `${litres(icfDeltaL)} of water moved into the cells`
    : shift === 'out-of-cells' ? `${litres(icfDeltaL)} of water left the cells`
      : 'almost no water crossed the cell membrane';
  const sodiumWord = Math.abs(sodiumDelta) < 0.05 ? 'did not change' : `${sodiumDelta > 0 ? 'rose' : 'fell'} by about ${Math.abs(sodiumDelta).toFixed(1)} mmol/L`;
  const text = `${event.label}: ${litres(event.waterL)} of water ${gained ? 'added' : 'removed'} in the model. The extracellular fluid ${ecfWord} by ${litres(ecfDeltaL)}, ${cellWord}, and the modeled sodium ${sodiumWord}.`;
  return { icfDeltaL, ecfDeltaL, sodiumDelta, shift, text };
}

export const MODEL_LIMITS: string[] = [
  'One standard 70 kg adult with 42 L of body water. Real body water varies with age, sex and body fat.',
  'Every step is complete and instant: no kidneys correcting the change, no thirst, no time course. Real sodium disorders depend on how fast they develop.',
  'Sodium is taken as a fixed share of osmolality. Glucose, urea, alcohols, potassium shifts and the pseudohyponatremia of very high lipid or protein are not modeled.',
  'Plasma is a fixed quarter of the extracellular fluid. Capillary pressures, albumin, leaky capillaries and third-space losses are left out, so colloids and edema formation are not modeled.',
  'Vomiting, diarrhea and sweat are treated as isotonic or as pure water; real losses vary in salt content.',
  'ADH excess uses one illustrative figure for sodium lost in urine. It is not a model of any cause of inappropriate antidiuresis.',
  'The findings are expected directions in words, not predictions. The step sizes are chosen to make shifts visible and are not clinical volumes.',
  'No brain adaptation is modeled. That adaptation is why correcting a long-standing abnormal sodium too fast is dangerous; safe correction is a specialist decision and is outside this tool.',
];

export const RELATED_PAGES: string[] = [
  'phys.body-fluid-compartments', 'phys.osmolality-and-tonicity', 'phys.water-balance', 'phys.sodium-balance',
  'cond.hyponatremia', 'cond.hypernatremia', 'proc.volume-status-assessment', 'proc.intravenous-fluid-therapy',
  'lab.sodium', 'lab.osmolality',
];

// ---------------------------------------------------------------- scenarios

export type VolumeStatus = 'hypovolemic' | 'euvolemic' | 'hypervolemic';

export const TONICITY_OPTIONS: { id: Tonicity; label: string }[] = [
  { id: 'hypotonic', label: 'Hypotonic (low measured osmolality)' },
  { id: 'isotonic', label: 'Isotonic (normal measured osmolality)' },
  { id: 'hypertonic', label: 'Hypertonic (high measured osmolality)' },
];
export const VOLUME_OPTIONS: { id: VolumeStatus; label: string }[] = [
  { id: 'hypovolemic', label: 'Hypovolemic (extracellular fluid depleted)' },
  { id: 'euvolemic', label: 'Euvolemic (looks normal)' },
  { id: 'hypervolemic', label: 'Hypervolemic (extracellular fluid expanded)' },
];

export interface HyponatremiaScenario {
  id: string;
  title: string;
  /** one-paragraph synthetic history and examination */
  stem: string;
  /** synthetic results */
  sodium: number;
  measuredOsmolality: number;
  otherResults: string[];
  tonicity: Tonicity;
  /** asked only when the hyponatremia is hypotonic */
  volume: VolumeStatus | null;
  /** linked text */
  tonicityWhy: string;
  volumeWhy: string;
  takeaway: string;
  /** the lab event that reproduces the pattern, if the model can */
  modelEvents: FluidEventId[];
}

export const HYPONATREMIA_SCENARIOS: HyponatremiaScenario[] = [
  {
    id: 'gastroenteritis', title: 'Three days of vomiting and diarrhea',
    stem: 'A 46-year-old has had vomiting and diarrhea for three days and has been drinking only water. They are dizzy on standing. Heart rate is fast, blood pressure falls on standing, the mouth is dry and the neck veins are flat. There is no swelling.',
    sodium: 127, measuredOsmolality: 264,
    otherResults: ['Urine sodium: low', 'Urine osmolality: high (concentrated)'],
    tonicity: 'hypotonic', volume: 'hypovolemic',
    tonicityWhy: 'The measured [[lab.osmolality|osmolality]] is low, so this is true, hypotonic hyponatremia: there is too much water for the sodium present.',
    volumeWhy: 'The postural drop, fast heart rate, dry mouth and flat neck veins show a depleted extracellular fluid. Salt and water were lost; volume depletion then drives ADH release, and the water drunk is retained. The low urine sodium shows kidneys holding on to salt.',
    takeaway: 'Hypovolemic hyponatremia: salt and water lost, water replaced. Volume depletion is a strong stimulus for ADH, even when sodium is low.',
    modelEvents: ['isotonic-loss', 'isotonic-loss', 'water-gain', 'water-gain'],
  },
  {
    id: 'siadh', title: 'Confusion and a lung mass',
    stem: 'A 68-year-old with a newly found lung mass is mildly confused. Heart rate and blood pressure are normal lying and standing. The mouth is moist, the neck veins are normal and there is no swelling. They take no diuretics.',
    sodium: 122, measuredOsmolality: 254,
    otherResults: ['Urine osmolality: inappropriately high for a low serum osmolality', 'Urine sodium: not low'],
    tonicity: 'hypotonic', volume: 'euvolemic',
    tonicityWhy: 'The measured osmolality is low: hypotonic hyponatremia.',
    volumeWhy: 'Nothing on examination points to depletion or overload. Concentrated urine despite dilute blood means ADH is acting when it should be switched off; the kidneys still excrete sodium because the circulation is full. This is the pattern of inappropriate antidiuresis, a diagnosis made after other causes are excluded.',
    takeaway: 'Euvolemic hyponatremia with concentrated urine suggests ADH excess. The retained water is mostly inside cells, so the person does not look overloaded. See [[cond.hyponatremia]].',
    modelEvents: ['adh-excess', 'adh-excess', 'adh-excess', 'adh-excess'],
  },
  {
    id: 'heart-failure', title: 'Breathless with swollen legs',
    stem: 'A 74-year-old with known heart failure has gained weight over two weeks. There is pitting swelling to the knees, the neck veins are raised and there are crackles at both lung bases.',
    sodium: 128, measuredOsmolality: 268,
    otherResults: ['Urine sodium: low (before any diuretic)'],
    tonicity: 'hypotonic', volume: 'hypervolemic',
    tonicityWhy: 'The measured osmolality is low: hypotonic hyponatremia.',
    volumeWhy: '[[find.edema|Edema]], raised neck veins and lung crackles show an expanded extracellular fluid. Total body sodium is high, but the failing circulation is sensed as underfilled, so ADH and [[phys.raas|RAAS]] retain water even more than salt.',
    takeaway: 'Hypervolemic hyponatremia: both salt and water are in excess, water more so. Low sodium concentration does not mean low body sodium.',
    modelEvents: ['salt-water-gain', 'salt-water-gain', 'salt-water-gain', 'water-gain', 'water-gain'],
  },
  {
    id: 'cirrhosis', title: 'Cirrhosis with a tense abdomen',
    stem: 'A 59-year-old with cirrhosis has a swollen abdomen with shifting dullness and swollen ankles. Blood pressure is on the low side of normal.',
    sodium: 126, measuredOsmolality: 262,
    otherResults: ['Urine sodium: low'],
    tonicity: 'hypotonic', volume: 'hypervolemic',
    tonicityWhy: 'The measured osmolality is low: hypotonic hyponatremia.',
    volumeWhy: 'Ascites and ankle edema mean the extracellular fluid is expanded, even though the blood pressure is low. Dilated vessels make the circulation behave as if underfilled, so the kidneys retain salt and water.',
    takeaway: 'Volume status in this scheme means the size of the extracellular fluid, not the blood pressure. Edema or ascites places the person in the hypervolemic group.',
    modelEvents: ['salt-water-gain', 'salt-water-gain', 'salt-water-gain', 'water-gain', 'water-gain'],
  },
  {
    id: 'hyperglycemia', title: 'Very high blood glucose',
    stem: 'A 31-year-old with type 1 diabetes has missed insulin for two days and is thirsty, passing large amounts of urine and breathing deeply.',
    sodium: 127, measuredOsmolality: 312,
    otherResults: ['Glucose: very high', 'Lipids and protein: unremarkable'],
    tonicity: 'hypertonic', volume: null,
    tonicityWhy: 'The measured osmolality is high, not low. [[lab.glucose|Glucose]] that cannot enter cells is an effective solute: it draws water out of cells and dilutes the sodium. The plasma is hypertonic despite the low sodium.',
    volumeWhy: '',
    takeaway: 'A low sodium with a high osmolality is not a water-excess problem. Check the glucose before sorting hyponatremia by volume status. (Glucose is not part of the compartment model in this tool.)',
    modelEvents: [],
  },
  {
    id: 'pseudo', title: 'A milky blood sample',
    stem: 'A 52-year-old with no symptoms has a routine blood test. The laboratory notes that the sample is lipemic (milky with fat). Examination is normal.',
    sodium: 128, measuredOsmolality: 288,
    otherResults: ['Triglycerides: very high', 'Glucose: normal'],
    tonicity: 'isotonic', volume: null,
    tonicityWhy: 'The measured osmolality is normal. Very high lipid (or protein) takes up part of the sample volume, and some analyzer methods then under-read sodium although the sodium in plasma water is normal. This is pseudohyponatremia; whether it appears depends on the laboratory method.',
    volumeWhy: '',
    takeaway: 'A low sodium with a normal measured osmolality and no symptoms should raise the question of a measurement artifact before any treatment is considered.',
    modelEvents: [],
  },
  {
    id: 'water-intake', title: 'Drinking many litres a day',
    stem: 'A 38-year-old with a long-standing psychiatric illness drinks water almost continuously and has become drowsy. Heart rate and blood pressure are normal, there is no swelling and no postural drop. They pass large volumes of pale urine.',
    sodium: 124, measuredOsmolality: 258,
    otherResults: ['Urine osmolality: very low (maximally dilute)'],
    tonicity: 'hypotonic', volume: 'euvolemic',
    tonicityWhy: 'The measured osmolality is low: hypotonic hyponatremia.',
    volumeWhy: 'The examination is normal. The urine is as dilute as the kidneys can make it, so ADH is switched off as it should be: water is simply arriving faster than the kidneys can excrete it. Compare the concentrated urine of ADH excess. See [[lab.urine-osmolality]].',
    takeaway: 'Euvolemic hyponatremia with very dilute urine points to water intake beyond the kidneys’ capacity; with concentrated urine it points to ADH.',
    modelEvents: ['water-gain', 'water-gain'],
  },
  {
    id: 'adrenal', title: 'Tired, dizzy and darker skin',
    stem: 'A 34-year-old has months of fatigue, weight loss, salt craving and darkening of the skin creases. They feel faint on standing; blood pressure is low and falls further on standing. There is no swelling.',
    sodium: 126, measuredOsmolality: 263,
    otherResults: ['Potassium: high', 'Urine sodium: not low despite the low blood pressure'],
    tonicity: 'hypotonic', volume: 'hypovolemic',
    tonicityWhy: 'The measured osmolality is low: hypotonic hyponatremia.',
    volumeWhy: 'Low blood pressure with a postural drop shows a depleted extracellular fluid. Here the kidneys are the route of salt loss: without aldosterone they waste sodium and retain potassium, so urine sodium is not low even though the body is short of salt.',
    takeaway: 'In hypovolemic hyponatremia, urine sodium separates losses from the gut or skin (kidneys conserve salt) from losses through the kidney itself. A high potassium with this picture should prompt thought of adrenal failure.',
    modelEvents: ['isotonic-loss', 'isotonic-loss', 'water-gain', 'water-gain'],
  },
];

export interface ScenarioAnswer { tonicity?: Tonicity; volume?: VolumeStatus }
export interface ScenarioGrade {
  /** every question the scenario asks has been answered */
  complete: boolean;
  tonicityCorrect: boolean;
  /** null when the scenario does not ask for volume status */
  volumeCorrect: boolean | null;
  correct: boolean;
}

export function gradeScenario(s: HyponatremiaScenario, a: ScenarioAnswer): ScenarioGrade {
  const tonicityCorrect = a.tonicity === s.tonicity;
  const volumeCorrect = s.volume === null ? null : a.volume === s.volume;
  const complete = a.tonicity !== undefined && (s.volume === null || a.volume !== undefined);
  return { complete, tonicityCorrect, volumeCorrect, correct: complete && tonicityCorrect && volumeCorrect !== false };
}

/** the volume-status group the lab model would name for an ECF change (for comparing a scenario with the model) */
export function volumeStatusOf(v: VolumeClass): VolumeStatus {
  return v === 'normal' ? 'euvolemic' : v === 'mild-depletion' || v === 'marked-depletion' ? 'hypovolemic' : 'hypervolemic';
}

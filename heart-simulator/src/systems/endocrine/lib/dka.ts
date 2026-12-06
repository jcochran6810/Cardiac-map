/**
 * Diabetic ketoacidosis trainer: a small deterministic teaching model and its scoring.
 *
 * Education only. Synthetic patients. Treatments are named as CONCEPTS: there are no doses, rates or volumes
 * anywhere in this file, and real care follows the local protocol.
 *
 * THE MODEL (a simplification built to show the ORDER of care and its classic traps, not to predict any patient):
 *   One step is one hour. The hidden state is glucose, blood ketones, serum potassium, a volume deficit (0 to 1),
 *   a "chloride load" from saline, and the glucose-corrected sodium. Each hour:
 *     volume deficit   falls with fluids (fast or steady), creeps up with no fluids while glucose spills into urine
 *     glucose          falls with fluids and with insulin, drifts up without insulin, is held up by added glucose
 *     ketones          fall only with insulin (a little slower while the trigger is untreated), rise without it
 *     potassium        falls with insulin and with fluids, rises with replacement
 *     chloride load    grows with saline, and lowers bicarbonate without widening the anion gap
 *   Everything else is derived:
 *     anion gap    = GAP_BASELINE + KETOACID_GAP_PER_KETONE × ketones
 *     bicarbonate  = NORMAL_HCO3 − KETOACID_GAP_PER_KETONE × ketones − chloride load
 *     PaCO2        = Winters' formula (full respiratory compensation is assumed), pH by Henderson–Hasselbalch
 *     sodium       = corrected sodium − SODIUM_CORRECTION_PER_100 × (glucose − 100) / 100
 *     effective osmolality = 2 × sodium + glucose / 18
 *   All rates are illustrative constants chosen so the lesson is visible within a dozen steps. They are not
 *   measured from patients and the model is not validated.
 */

import { deltaRatio, phFromHendersonHasselbalch, wintersExpectedPaco2 } from '@/systems/respiratory/lib/abg';

export const DKA_BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

export const DKA_ROLE_NOTE =
  'Treatments are named as ideas only: no doses, rates or volumes. Real care follows the local protocol and the scope of your role. Every patient here is invented.';

/** Every number the model uses. Thresholds are illustrative teaching values; protocols state their own. */
export const DKA_CONSTANTS = {
  /** hours simulated per step */
  stepHours: 1,
  /** the run ends, unresolved, at this hour */
  maxHours: 14,

  // ── derived acid–base and osmolality ──
  normalHco3: 24, // mEq/L
  gapBaseline: 12, // mEq/L
  /** rise in anion gap (and fall in bicarbonate) per 1 mmol/L of measured beta-hydroxybutyrate; more than 1 because other ketoacids are not measured */
  ketoacidGapPerKetone: 2.2,
  hco3Floor: 3,
  paco2Floor: 10, // mmHg: the lungs cannot blow carbon dioxide off without limit
  /** measured sodium falls by this much for each 100 mg/dL of glucose above 100 (the classic correction factor) */
  sodiumCorrectionPer100: 1.6,
  glucosePerOsmole: 18, // mg/dL of glucose per mOsm/kg

  // ── volume ──
  deficitFallResuscitation: 0.3, // per hour
  deficitFallReplacement: 0.1,
  deficitRiseNoFluids: 0.05, // osmotic diuresis continues while glucose is above the renal threshold
  renalGlucoseThreshold: 180, // mg/dL
  /** at or below this deficit the circulation is taken as restored: fast fluids are no longer needed */
  circulationRestoredDeficit: 0.2,
  /** above this deficit the patient is taken as shocked or close to it */
  severeDeficit: 0.5,
  /** fall in corrected sodium per hour when fast fluids continue after the circulation is restored (dilution) */
  excessFluidSodiumFall: 1.5,

  // ── glucose, mg/dL per hour ──
  glucoseFallResuscitation: 35, // dilution plus restored kidney blood flow
  glucoseFallFluidsSteady: 15, // steady replacement, or fast fluids once the circulation is restored (rounded to one value)
  glucoseFallInsulin: 60,
  glucoseRiseNoInsulin: 10,
  glucoseSupport: 50, // added glucose
  /** added glucose holds the level at about this value while insulin continues */
  glucoseHold: 150,
  /** at or below this level, glucose is added so that insulin can continue */
  glucoseAddThreshold: 250,
  /** above this level added glucose is too early */
  glucoseTooEarly: 300,
  hypoglycemia: 70,
  glucoseStop: 40,
  glucoseMin: 20,
  glucoseMax: 900,

  // ── ketones, mmol/L per hour ──
  ketoneFallInsulin: 0.9,
  /** multiplier on ketone clearance while the trigger is untreated */
  untreatedTriggerFactor: 0.75,
  ketoneRiseNoInsulin: 0.3,
  ketoneFallFluidsOnly: 0.1,
  ketoneMin: 0.1,
  ketoneMax: 9,

  // ── potassium, mEq/L per hour ──
  potassiumFallInsulin: 0.45,
  potassiumFallFluids: 0.1,
  potassiumRiseReplacement: 0.6,
  /** insulin is held below this level until potassium has been replaced */
  potassiumInsulinFloor: 3.5,
  /** replacement is not given above this level */
  potassiumReplaceCeiling: 5.0,
  potassiumHigh: 5.5,
  potassiumStop: 2.5,
  potassiumMin: 1.5,
  potassiumMax: 7.5,

  // ── saline ──
  chlorideLoadResuscitation: 1.0, // mEq/L of bicarbonate lost per hour of fast saline
  chlorideLoadReplacement: 0.3,
  chlorideLoadMax: 5,

  // ── resolution (ketones cleared and the acidosis corrected) ──
  resolvedKetones: 0.6, // below this
  resolvedPh: 7.3, // at or above this, or
  resolvedHco3: 18, // at or above this

  // ── safety and process ──
  /** a fall in effective osmolality faster than this in one hour is flagged (guidelines differ on the figure) */
  osmolalityFallLimit: 3, // mOsm/kg per hour
  /** with sparse monitoring the laboratory values are refreshed only every this many hours */
  sparseMonitoringInterval: 4,
  /** insulin not started by this hour, with potassium known and safe, is flagged */
  insulinDelayHour: 2,
  /** the trigger not sought by this hour is flagged */
  triggerDeadlineHour: 3,

  // ── vital signs (derived, illustrative) ──
  heartRateBase: 72,
  heartRatePerDeficit: 58,
  systolicBase: 124,
  systolicPerDeficit: 40,
  respiratoryRateBase: 14,
  respiratoryRatePerHco3: 0.9,

  // ── scoring ──
  scoreStart: 100,
  penaltyDanger: 15,
  penaltyCaution: 6,
  penaltyRepeat: 2,
  repeatCap: 3,
  penaltyUnresolved: 15,
  penaltyStopped: 25,
} as const;

const C = DKA_CONSTANTS;

export type FluidChoice = 'none' | 'resuscitation' | 'replacement';
export type MonitoringChoice = 'hourly' | 'sparse';

/** What the learner sets for the coming hour */
export interface DkaChoices {
  fluids: FluidChoice;
  insulin: boolean;
  glucose: boolean;
  potassium: boolean;
  monitoring: MonitoringChoice;
}

export const DEFAULT_CHOICES: DkaChoices = { fluids: 'none', insulin: false, glucose: false, potassium: false, monitoring: 'hourly' };

/** The hidden state the model steps forward */
export interface DkaState {
  hour: number;
  glucose: number; // mg/dL
  ketones: number; // mmol/L, blood beta-hydroxybutyrate
  potassium: number; // mEq/L
  volumeDeficit: number; // 0 (none) to 1 (profound)
  chlorideLoad: number; // mEq/L of bicarbonate displaced by chloride
  correctedSodium: number; // mEq/L
}

export type MentalState = 'alert' | 'tired' | 'drowsy';

/** What is derived from the state and shown */
export interface DkaValues {
  hco3: number;
  paco2: number;
  ph: number;
  anionGap: number;
  /** (gap − 12) / (24 − bicarbonate); null when the bicarbonate has not fallen */
  deltaRatio: number | null;
  sodium: number;
  chloride: number;
  osmolality: number;
  heartRate: number;
  systolic: number;
  respiratoryRate: number;
  mental: MentalState;
}

export type DkaFlagId =
  | 'insulin-before-potassium' | 'insulin-with-low-potassium' | 'insulin-without-fluids' | 'insulin-stopped-early' | 'insulin-delayed'
  | 'potassium-not-replaced' | 'potassium-low' | 'potassium-given-blind' | 'potassium-given-high' | 'potassium-high'
  | 'glucose-not-added' | 'glucose-added-early' | 'hypoglycemia'
  | 'fluids-delayed' | 'fluids-excess' | 'osmolality-fast'
  | 'monitoring-sparse' | 'trigger-not-sought';

export type DkaSeverity = 'danger' | 'caution';

export interface DkaFlag {
  id: DkaFlagId;
  severity: DkaSeverity;
  /** the hour at whose END the flag was raised */
  hour: number;
}

export interface DkaStepRecord {
  hour: number;
  /** the choices that produced this hour (null for the presentation) */
  choices: DkaChoices | null;
  state: DkaState;
  values: DkaValues;
  flags: DkaFlag[];
  /** false when monitoring was sparse and the laboratory values were not rechecked this hour */
  labsMeasured: boolean;
}

export type DkaStatus = 'running' | 'resolved' | 'time-up' | 'stopped';
export type DkaScenarioId = 'classic' | 'low-potassium' | 'euglycemic';
export type DkaAction = 'check-potassium' | 'seek-trigger';

export interface DkaScenario {
  id: DkaScenarioId;
  title: string;
  short: string;
  /** linked text */
  vignette: string;
  /** what looking for the trigger finds, linked text */
  trigger: string;
  /** the trap this scenario is built around */
  lesson: string;
  initial: DkaState;
}

export interface DkaRun {
  scenarioId: DkaScenarioId;
  state: DkaState;
  /** the choices of the last step (the defaults before the first) */
  choices: DkaChoices;
  potassiumKnown: boolean;
  triggerFound: boolean;
  insulinEverOn: boolean;
  records: DkaStepRecord[];
  status: DkaStatus;
}

// ───────────────────────────── scenarios (all invented) ─────────────────────────────

export const DKA_SCENARIOS: DkaScenario[] = [
  {
    id: 'classic',
    title: 'Classic presentation',
    short: 'High glucose, high ketones, potassium at the top of normal',
    vignette:
      'An invented young adult with [[cond.type-1-diabetes]] has had two days of vomiting, thirst and passing a lot of urine, and now breathes deeply and fast ([[find.kussmaul-breathing]]). They are dry, with a fast pulse and a low blood pressure ([[find.hypovolemia]]). Bedside glucose and ketones are both high: this is [[cond.diabetic-ketoacidosis]].',
    trigger:
      'The history and examination point to a urinary infection, and the patient stopped their long-acting insulin because they were not eating. Both are being dealt with: stopping insulin when unwell is the mistake that [[proc.sick-day-rules]] exist to prevent.',
    lesson: 'The potassium looks reassuring at first, but the body is short of potassium and insulin will uncover that.',
    initial: { hour: 0, glucose: 520, ketones: 6.8, potassium: 5.3, volumeDeficit: 0.8, chlorideLoad: 0, correctedSodium: 136.7 },
  },
  {
    id: 'low-potassium',
    title: 'Low potassium at the door',
    short: 'Days of vomiting: the potassium is already low',
    vignette:
      'An invented adult with [[cond.type-1-diabetes]] has vomited for three days. They are very dry, weak and breathing deeply. Bedside glucose and ketones are high. Nothing on the surface separates this patient from the classic one; the difference is in a result you have to look at.',
    trigger:
      'A viral stomach illness, with insulin doses missed because of the vomiting. No sign of a second problem is found. Missed insulin during illness is one of the commonest triggers.',
    lesson: 'Insulin given while the potassium is low drives it lower still. Potassium is replaced first and insulin waits.',
    initial: { hour: 0, glucose: 460, ketones: 6.0, potassium: 3.2, volumeDeficit: 0.9, chlorideLoad: 0, correctedSodium: 138 },
  },
  {
    id: 'euglycemic',
    title: 'Ketoacidosis with a near-normal glucose',
    short: 'The glucose is only mildly raised, yet the ketones are high',
    vignette:
      'An invented adult with [[cond.type-2-diabetes]] takes a medicine of the SGLT2 inhibitor class, which makes the kidneys pass glucose into the urine. After two days of eating very little they have nausea, abdominal pain and deep breathing. The bedside glucose is only a little raised, but the blood ketones are high and the gas shows an acidosis with a wide [[lab.anion-gap]].',
    trigger:
      'The SGLT2 inhibitor was continued through two days of very poor intake. The medicine lowers glucose through the urine while ketone production carries on, so the glucose hides the ketoacidosis. The prescriber withholds the medicine.',
    lesson: 'A normal-looking glucose does not rule out ketoacidosis. Insulin is still what stops the ketones, so glucose has to be given with it from the start.',
    initial: { hour: 0, glucose: 190, ketones: 5.5, potassium: 4.6, volumeDeficit: 0.5, chlorideLoad: 0, correctedSodium: 139 },
  },
];

export const SCENARIO_BY_ID: Record<DkaScenarioId, DkaScenario> = DKA_SCENARIOS.reduce((acc, s) => {
  acc[s.id] = s;
  return acc;
}, {} as Record<DkaScenarioId, DkaScenario>);

// ───────────────────────────── the options the learner chooses from ─────────────────────────────

export const FLUID_OPTIONS: { value: FluidChoice; label: string; hint: string }[] = [
  { value: 'none', label: 'No intravenous fluid', hint: 'Nothing running this hour.' },
  { value: 'resuscitation', label: 'Fast fluid resuscitation', hint: 'Fluid given quickly to restore the circulation.' },
  { value: 'replacement', label: 'Steady fluid replacement', hint: 'Fluid given at a measured pace to replace the remaining deficit.' },
];

export const MONITORING_OPTIONS: { value: MonitoringChoice; label: string; hint: string }[] = [
  { value: 'hourly', label: 'Recheck every hour', hint: 'Bedside glucose and ketones, plus potassium and a blood gas, each hour.' },
  { value: 'sparse', label: 'Recheck laboratory values every 4 hours', hint: 'Bedside glucose and ketones each hour; potassium and the gas only now and then.' },
];

export const TOGGLE_OPTIONS: { key: 'insulin' | 'glucose' | 'potassium'; label: string; hint: string }[] = [
  { key: 'insulin', label: 'Fixed-rate intravenous insulin infusion', hint: 'A steady infusion, set by protocol, that switches off ketone production.' },
  { key: 'potassium', label: 'Potassium replacement', hint: 'Potassium added to the fluids, guided by the measured level and urine output.' },
  { key: 'glucose', label: 'Glucose-containing fluid alongside', hint: 'Glucose given so that insulin can continue once the blood glucose has come down.' },
];

export const ACTION_OPTIONS: { id: DkaAction; label: string; hint: string }[] = [
  { id: 'check-potassium', label: 'Look at the potassium and attach a cardiac monitor', hint: 'Takes no time. The result is hidden until you do.' },
  { id: 'seek-trigger', label: 'Look for the trigger', hint: 'History, examination and tests for what tipped the patient into ketoacidosis.' },
];

// ───────────────────────────── flag texts ─────────────────────────────

export const FLAG_TEXT: Record<DkaFlagId, { title: string; text: string }> = {
  'insulin-before-potassium': {
    title: 'Insulin started before the potassium was known',
    text: 'Insulin moves potassium from the blood into cells within minutes. If the level was already low, this can cause a dangerous heart rhythm. Look at the [[lab.potassium]] result first, every time.',
  },
  'insulin-with-low-potassium': {
    title: 'Insulin running with a low potassium',
    text: 'The potassium is below the level at which protocols hold insulin. Potassium is replaced first; insulin starts once the level is safe. See [[cond.hypokalemia]].',
  },
  'insulin-without-fluids': {
    title: 'Insulin given to a patient who is still dry',
    text: 'Insulin pulls glucose, and water with it, out of the bloodstream and into cells. In a patient with [[find.hypovolemia]] that makes the circulation worse. Fluids come first.',
  },
  'insulin-stopped-early': {
    title: 'Insulin stopped while ketones persist',
    text: 'The glucose is not the target: the ketones and the acidosis are. Glucose normalises hours before ketones clear. Stopping [[drug.insulin]] now lets ketone production restart ([[phys.ketogenesis]]). The answer to a falling glucose is added glucose, not less insulin.',
  },
  'insulin-delayed': {
    title: 'Insulin not started',
    text: 'The potassium is known and safe and fluids have had time to work, yet no insulin is running. Fluids lower the glucose a little, but only insulin stops ketone production.',
  },
  'potassium-not-replaced': {
    title: 'Potassium falling with no replacement',
    text: 'Insulin and fluids are both lowering the potassium, and it is already in or below the normal range. The body was short of potassium from the start; the first result hid that because acidosis and lack of insulin shift potassium out of cells.',
  },
  'potassium-low': {
    title: 'Potassium has fallen below normal',
    text: 'This is the classic avoidable harm of ketoacidosis treatment: [[cond.hypokalemia]] with a risk of dangerous heart rhythms and muscle weakness.',
  },
  'potassium-given-blind': {
    title: 'Potassium given without knowing the level',
    text: 'Potassium replacement is guided by the measured level and by whether the kidneys are making urine. Giving it blind risks a dangerously high level.',
  },
  'potassium-given-high': {
    title: 'Potassium given while the level is high',
    text: 'Replacement waits until the level has come down into the range the protocol names. Until then the level is rechecked as fluids and insulin take effect.',
  },
  'potassium-high': {
    title: 'Potassium now above normal',
    text: 'A high potassium also disturbs the heart rhythm. Replacement is stopped and the level rechecked.',
  },
  'glucose-not-added': {
    title: 'Glucose falling, insulin running, no glucose added',
    text: 'The blood glucose has reached the level at which protocols add a glucose-containing fluid. Without it the next problem is a low glucose, and the temptation is then to stop the insulin too soon.',
  },
  'glucose-added-early': {
    title: 'Glucose added while the level is still high',
    text: 'Added glucose is for when the blood glucose has come down but insulin must continue. Given now it only prolongs the high glucose.',
  },
  hypoglycemia: {
    title: 'Low blood glucose',
    text: 'Insulin continued with no added glucose until the level fell too far: [[cond.hypoglycemia]]. The brain depends on glucose; this is treated at once.',
  },
  'fluids-delayed': {
    title: 'No fluids while the patient is still dry',
    text: 'Fluid is the first treatment. Restoring the circulation improves blood flow to the kidneys and tissues and lowers the glucose a little on its own.',
  },
  'fluids-excess': {
    title: 'Fast fluids continued after the circulation was restored',
    text: 'Once pulse and blood pressure have recovered, the remaining deficit is replaced steadily. Continuing fast saline dilutes the blood quickly and adds chloride, which holds the bicarbonate down after the anion gap has closed.',
  },
  'osmolality-fast': {
    title: 'Osmolality falling quickly',
    text: 'The effective [[lab.osmolality]] of the blood fell faster in one hour than the limit this model uses. A rapid fall lets water move into brain cells; brain swelling is rare in adults but feared. Guidelines differ on the exact limit.',
  },
  'monitoring-sparse': {
    title: 'Insulin running with potassium and gas not rechecked',
    text: 'Potassium, glucose and ketones all change hour by hour on an insulin infusion. If they are not measured, the fall in potassium is found late.',
  },
  'trigger-not-sought': {
    title: 'The trigger has not been looked for',
    text: 'Ketoacidosis has a cause: missed insulin, infection, a heart attack, a new medicine and others. An untreated trigger slows recovery, and in this model it slows ketone clearance.',
  },
};

export const FLAG_SEVERITY: Record<DkaFlagId, DkaSeverity> = {
  'insulin-before-potassium': 'danger',
  'insulin-with-low-potassium': 'danger',
  'insulin-without-fluids': 'danger',
  'insulin-stopped-early': 'danger',
  'insulin-delayed': 'caution',
  'potassium-not-replaced': 'caution',
  'potassium-low': 'danger',
  'potassium-given-blind': 'danger',
  'potassium-given-high': 'caution',
  'potassium-high': 'danger',
  'glucose-not-added': 'caution',
  'glucose-added-early': 'caution',
  hypoglycemia: 'danger',
  'fluids-delayed': 'caution',
  'fluids-excess': 'caution',
  'osmolality-fast': 'caution',
  'monitoring-sparse': 'caution',
  'trigger-not-sought': 'caution',
};

// ───────────────────────────── static teaching content ─────────────────────────────

/** The order the tool teaches, in words (linked text) */
export const DKA_SEQUENCE: { step: string; text: string }[] = [
  { step: 'Fluids first', text: 'Restore the circulation. The patient is short of water and salt after hours or days of passing glucose into the urine ([[find.hypovolemia]]).' },
  { step: 'Potassium before insulin', text: 'Look at the [[lab.potassium]] and put the patient on a cardiac monitor. If the level is low, replace potassium and hold insulin until it is safe.' },
  { step: 'Insulin to stop the ketones', text: 'A steady [[proc.insulin-infusion]] switches off ketone production. It continues until the ketones have cleared, whatever the glucose is doing.' },
  { step: 'Replace potassium as it falls', text: 'Once the level is in or below the normal range, potassium is added to the fluids, because insulin and fluids both keep lowering it.' },
  { step: 'Add glucose when the level comes down', text: 'When the [[lab.glucose]] nears normal and ketones remain, glucose is given alongside so that insulin can carry on.' },
  { step: 'Find and treat the trigger', text: 'Missed insulin, infection, a heart attack, a new medicine. See [[cond.diabetic-ketoacidosis]] for the list.' },
  { step: 'Measure often', text: 'Glucose and [[lab.ketones]] hourly at the bedside; potassium and a gas ([[lab.ph]], [[lab.bicarbonate]]) frequently while insulin runs.' },
  { step: 'Hand over to under-the-skin insulin with an overlap', text: 'When the ketones have cleared and the patient is eating, long-acting insulin is given before the infusion stops, so there is no gap. This step is described here but not simulated.' },
];

/** The comparison panel: the pattern of DKA against the hyperosmolar hyperglycemic state, in words */
export const HHS_COMPARISON: { feature: string; dka: string; hhs: string }[] = [
  { feature: 'Typical patient', dka: 'More often type 1 diabetes, often younger; can occur in type 2.', hhs: 'More often an older adult with type 2 diabetes; can be the first sign of it.' },
  { feature: 'Onset', dka: 'Hours to a day or two.', hhs: 'Days to weeks.' },
  { feature: 'Insulin', dka: 'Too little to stop fat breakdown, so ketones pour out.', hhs: 'Enough to hold back ketone production, not enough to control glucose.' },
  { feature: 'Glucose', dka: 'Raised, sometimes only modestly, and near normal in the "euglycemic" form.', hhs: 'Very high, usually far higher than in ketoacidosis.' },
  { feature: 'Ketones', dka: 'High. This is the defining finding.', hhs: 'Absent or small.' },
  { feature: 'pH and bicarbonate', dka: 'Acidosis with a low bicarbonate and a wide anion gap.', hhs: 'Usually near normal unless something else (such as lactate) is added.' },
  { feature: 'Osmolality', dka: 'Mildly raised.', hhs: 'Markedly raised. This is the defining finding and explains the drowsiness.' },
  { feature: 'Water deficit', dka: 'Large.', hhs: 'Larger still.' },
  { feature: 'Breathing', dka: 'Deep and fast, to blow off carbon dioxide.', hhs: 'Usually unremarkable.' },
  { feature: 'Main emphasis of treatment', dka: 'Insulin to clear ketones, with fluids and potassium.', hhs: 'Fluids first and slow correction of osmolality; insulin plays a smaller, later part.' },
  { feature: 'Main trap', dka: 'Low potassium, and stopping insulin when the glucose looks normal.', hhs: 'Correcting too fast, and missing the illness that triggered it.' },
];

export const HHS_NOTE =
  'The two can overlap in one patient. Details: [[cond.diabetic-ketoacidosis]] and [[cond.hyperosmolar-hyperglycemic-state]].';

/** What the model leaves out (shown on the page and listed for the simulation register) */
export const DKA_MODEL_LIMITS: string[] = [
  'Doses, rates, volumes and the choice of fluid: none are modeled. Each treatment is simply on or off.',
  'Phosphate, magnesium, lactate, kidney function and urine output.',
  'The patient’s size, age, pregnancy, kidney or heart disease, and children (whose fluid care differs).',
  'Incomplete breathing compensation: the carbon dioxide always follows Winters’ formula exactly.',
  'Bicarbonate treatment, airway care, blood clots, and the hand-over to under-the-skin insulin.',
  'Chance. The same choices always give the same numbers, which no real patient does.',
];

export const DKA_SOURCES: string[] = ['src.dka-consensus-2024', 'src.ada-standards'];

export const DKA_SEE_ALSO: string[] = [
  'cond.diabetic-ketoacidosis', 'cond.hyperosmolar-hyperglycemic-state', 'phys.ketogenesis', 'phys.insulin-action', 'proc.insulin-infusion',
  'proc.sick-day-rules', 'cond.hypokalemia', 'lab.anion-gap', 'lab.ketones',
];

// ───────────────────────────── the model ─────────────────────────────

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number, places: number) => {
  const f = Math.pow(10, places);
  return Math.round(v * f) / f;
};

/** Everything shown that is not stored: acid–base, sodium, osmolality and vital signs */
export function deriveValues(state: DkaState): DkaValues {
  const ketoacid = C.ketoacidGapPerKetone * state.ketones;
  const anionGap = round(C.gapBaseline + ketoacid, 1);
  const hco3 = round(clamp(C.normalHco3 - ketoacid - state.chlorideLoad, C.hco3Floor, C.normalHco3), 1);
  const paco2 = round(Math.max(C.paco2Floor, wintersExpectedPaco2(hco3).expected), 1);
  const ph = round(phFromHendersonHasselbalch(paco2, hco3), 2);
  const sodium = round(state.correctedSodium - (C.sodiumCorrectionPer100 * (state.glucose - 100)) / 100, 1);
  const osmolality = round(2 * sodium + state.glucose / C.glucosePerOsmole, 1);
  const ratio = deltaRatio(anionGap, hco3);
  const mental: MentalState = state.volumeDeficit > 0.6 || ph < 7.1 || state.glucose < C.hypoglycemia ? 'drowsy' : state.volumeDeficit > C.circulationRestoredDeficit || ph < C.resolvedPh ? 'tired' : 'alert';
  return {
    hco3, paco2, ph, anionGap,
    deltaRatio: ratio === null ? null : round(ratio, 1),
    sodium,
    chloride: round(sodium - hco3 - anionGap, 1),
    osmolality,
    heartRate: Math.round(C.heartRateBase + C.heartRatePerDeficit * state.volumeDeficit),
    systolic: Math.round(C.systolicBase - C.systolicPerDeficit * state.volumeDeficit),
    respiratoryRate: Math.round(clamp(C.respiratoryRateBase + C.respiratoryRatePerHco3 * (C.normalHco3 - hco3), 12, 36)),
    mental,
  };
}

/** Ketones cleared and the acidosis corrected (illustrative thresholds) */
export function isResolved(state: DkaState): boolean {
  const v = deriveValues(state);
  return state.ketones < C.resolvedKetones && (v.ph >= C.resolvedPh || v.hco3 >= C.resolvedHco3);
}

/** One hour of the model. Pure: returns a new state. */
export function stepState(state: DkaState, choices: DkaChoices, triggerTreated: boolean): DkaState {
  const circulationRestored = state.volumeDeficit <= C.circulationRestoredDeficit;
  const excessFluids = choices.fluids === 'resuscitation' && circulationRestored;

  let volumeDeficit = state.volumeDeficit;
  if (choices.fluids === 'resuscitation') volumeDeficit -= C.deficitFallResuscitation;
  else if (choices.fluids === 'replacement') volumeDeficit -= C.deficitFallReplacement;
  else if (state.glucose > C.renalGlucoseThreshold) volumeDeficit += C.deficitRiseNoFluids;

  let change = 0;
  if (choices.fluids === 'resuscitation') change -= circulationRestored ? C.glucoseFallFluidsSteady : C.glucoseFallResuscitation;
  else if (choices.fluids === 'replacement') change -= C.glucoseFallFluidsSteady;
  change += choices.insulin ? -C.glucoseFallInsulin : C.glucoseRiseNoInsulin;
  let glucose = state.glucose + change;
  if (choices.glucose) {
    glucose += C.glucoseSupport;
    // added glucose holds the level: it does not fall through the hold value, and a lower level climbs back to it
    if (choices.insulin && glucose < C.glucoseHold) glucose = Math.min(C.glucoseHold, state.glucose + C.glucoseSupport);
  }

  let ketones = state.ketones;
  if (choices.insulin) ketones -= C.ketoneFallInsulin * (triggerTreated ? 1 : C.untreatedTriggerFactor);
  else ketones += C.ketoneRiseNoInsulin - (choices.fluids === 'none' ? 0 : C.ketoneFallFluidsOnly);

  let potassium = state.potassium;
  if (choices.insulin) potassium -= C.potassiumFallInsulin;
  if (choices.fluids !== 'none') potassium -= C.potassiumFallFluids;
  if (choices.potassium) potassium += C.potassiumRiseReplacement;

  const chlorideLoad = state.chlorideLoad
    + (choices.fluids === 'resuscitation' ? C.chlorideLoadResuscitation : choices.fluids === 'replacement' ? C.chlorideLoadReplacement : 0);

  return {
    hour: state.hour + C.stepHours,
    glucose: Math.round(clamp(glucose, C.glucoseMin, C.glucoseMax)),
    ketones: round(clamp(ketones, C.ketoneMin, C.ketoneMax), 2),
    potassium: round(clamp(potassium, C.potassiumMin, C.potassiumMax), 2),
    volumeDeficit: round(clamp(volumeDeficit, 0, 1), 2),
    chlorideLoad: round(clamp(chlorideLoad, 0, C.chlorideLoadMax), 2),
    correctedSodium: round(state.correctedSodium - (excessFluids ? C.excessFluidSodiumFall : 0), 1),
  };
}

/** The classic errors in one step, judged from what was true when the choice was made and what it led to */
export function flagsForStep(run: DkaRun, choices: DkaChoices, next: DkaState): DkaFlagId[] {
  const prev = run.state;
  const ids: DkaFlagId[] = [];
  const ketonesPersist = prev.ketones >= C.resolvedKetones;

  if (choices.insulin) {
    if (!run.potassiumKnown) ids.push('insulin-before-potassium');
    else if (prev.potassium < C.potassiumInsulinFloor) ids.push('insulin-with-low-potassium');
    if (choices.fluids === 'none' && prev.volumeDeficit > C.severeDeficit) ids.push('insulin-without-fluids');
    if (choices.monitoring === 'sparse') ids.push('monitoring-sparse');
    if (!choices.glucose && prev.glucose <= C.glucoseAddThreshold) ids.push('glucose-not-added');
    if (!choices.potassium && run.potassiumKnown && prev.potassium <= C.potassiumReplaceCeiling) ids.push('potassium-not-replaced');
  } else if (ketonesPersist) {
    if (run.insulinEverOn) ids.push('insulin-stopped-early');
    else if (run.potassiumKnown && prev.potassium >= C.potassiumInsulinFloor && prev.hour >= C.insulinDelayHour) ids.push('insulin-delayed');
  }

  if (choices.potassium) {
    if (!run.potassiumKnown) ids.push('potassium-given-blind');
    else if (prev.potassium > C.potassiumReplaceCeiling) ids.push('potassium-given-high');
  }
  if (next.potassium < C.potassiumInsulinFloor && next.potassium < prev.potassium) ids.push('potassium-low');
  if (next.potassium > C.potassiumHigh && next.potassium > prev.potassium) ids.push('potassium-high');

  if (choices.glucose && prev.glucose > C.glucoseTooEarly) ids.push('glucose-added-early');
  if (next.glucose < C.hypoglycemia) ids.push('hypoglycemia');

  if (choices.fluids === 'none' && prev.volumeDeficit > C.circulationRestoredDeficit) ids.push('fluids-delayed');
  if (choices.fluids === 'resuscitation' && prev.volumeDeficit <= C.circulationRestoredDeficit) ids.push('fluids-excess');
  if (deriveValues(prev).osmolality - deriveValues(next).osmolality > C.osmolalityFallLimit) ids.push('osmolality-fast');

  if (!run.triggerFound && next.hour === C.triggerDeadlineHour) ids.push('trigger-not-sought');
  return ids;
}

/** Are the laboratory values (potassium, gas, sodium) rechecked at this hour? Bedside glucose and ketones always are. */
export function labsMeasuredAt(hour: number, monitoring: MonitoringChoice): boolean {
  return monitoring === 'hourly' || hour % C.sparseMonitoringInterval === 0;
}

export function startRun(scenarioId: DkaScenarioId): DkaRun {
  const state = { ...SCENARIO_BY_ID[scenarioId].initial };
  return {
    scenarioId,
    state,
    choices: { ...DEFAULT_CHOICES },
    potassiumKnown: false,
    triggerFound: false,
    insulinEverOn: false,
    records: [{ hour: 0, choices: null, state, values: deriveValues(state), flags: [], labsMeasured: true }],
    status: 'running',
  };
}

/** The two things that take no model time: reading the potassium, and looking for the trigger */
export function applyAction(run: DkaRun, action: DkaAction): DkaRun {
  if (run.status !== 'running') return run;
  return action === 'check-potassium' ? { ...run, potassiumKnown: true } : { ...run, triggerFound: true };
}

/** Advance one hour with the given choices. Pure: returns a new run; a finished run is returned unchanged. */
export function stepRun(run: DkaRun, choices: DkaChoices): DkaRun {
  if (run.status !== 'running') return run;
  const next = stepState(run.state, choices, run.triggerFound);
  const flags: DkaFlag[] = flagsForStep(run, choices, next).map((id) => ({ id, severity: FLAG_SEVERITY[id], hour: next.hour }));
  const insulinEverOn = run.insulinEverOn || choices.insulin;
  const status: DkaStatus =
    next.potassium < C.potassiumStop || next.glucose < C.glucoseStop ? 'stopped'
      : isResolved(next) ? 'resolved'
        : next.hour >= C.maxHours ? 'time-up'
          : 'running';
  // the trigger is asked about once more at the end if it was never sought
  if (status !== 'running' && !run.triggerFound && next.hour < C.triggerDeadlineHour) flags.push({ id: 'trigger-not-sought', severity: 'caution', hour: next.hour });
  const record: DkaStepRecord = {
    hour: next.hour, choices: { ...choices }, state: next, values: deriveValues(next), flags,
    labsMeasured: status !== 'running' || labsMeasuredAt(next.hour, choices.monitoring),
  };
  return { ...run, state: next, choices: { ...choices }, insulinEverOn, records: run.records.concat([record]), status };
}

/** Play a list of choices from the start (used by the tests and the worked example) */
export function playRun(scenarioId: DkaScenarioId, steps: { actions?: DkaAction[]; choices: DkaChoices }[]): DkaRun {
  let run = startRun(scenarioId);
  for (let i = 0; i < steps.length; i++) {
    const actions = steps[i].actions || [];
    for (let a = 0; a < actions.length; a++) run = applyAction(run, actions[a]);
    run = stepRun(run, steps[i].choices);
  }
  return run;
}

/** The record whose laboratory values are the latest ones actually measured */
export function lastMeasured(run: DkaRun): DkaStepRecord {
  for (let i = run.records.length - 1; i >= 0; i--) if (run.records[i].labsMeasured) return run.records[i];
  return run.records[0];
}

export const allFlags = (run: DkaRun): DkaFlag[] => run.records.reduce((acc, r) => acc.concat(r.flags), [] as DkaFlag[]);

export interface DkaScore {
  score: number;
  dangers: number;
  cautions: number;
  /** each distinct error with the hours it was raised at */
  errors: { id: DkaFlagId; severity: DkaSeverity; hours: number[] }[];
  verdict: string;
}

/** A practice score: 100 less a penalty for each distinct error, a little more for repeating it, and for not finishing */
export function scoreRun(run: DkaRun): DkaScore {
  const errors: DkaScore['errors'] = [];
  const flags = allFlags(run);
  for (let i = 0; i < flags.length; i++) {
    const f = flags[i];
    let found = false;
    for (let j = 0; j < errors.length; j++) if (errors[j].id === f.id) { errors[j].hours.push(f.hour); found = true; }
    if (!found) errors.push({ id: f.id, severity: f.severity, hours: [f.hour] });
  }
  let score: number = C.scoreStart;
  let dangers = 0;
  let cautions = 0;
  for (let i = 0; i < errors.length; i++) {
    const e = errors[i];
    if (e.severity === 'danger') { dangers++; score -= C.penaltyDanger; } else { cautions++; score -= C.penaltyCaution; }
    score -= C.penaltyRepeat * Math.min(C.repeatCap, e.hours.length - 1);
  }
  if (run.status === 'time-up') score -= C.penaltyUnresolved;
  if (run.status === 'stopped') score -= C.penaltyStopped;
  score = Math.max(0, score);
  const verdict =
    run.status === 'running' ? 'In progress.'
      : run.status === 'stopped' ? 'The simulation stopped because a value became dangerous.'
        : run.status === 'time-up' ? 'Time ran out with the ketoacidosis unresolved.'
          : dangers === 0 && cautions === 0 ? 'Resolved with no classic errors.'
            : dangers === 0 ? 'Resolved, with points to tighten.'
              : 'Resolved, but with at least one dangerous error on the way.';
  return { score, dangers, cautions, errors, verdict };
}

/** A sound sequence for a scenario, built by rule from the state (used by the tests and the debrief) */
export function soundChoices(run: DkaRun): DkaChoices {
  const s = run.state;
  const insulin = run.potassiumKnown && s.potassium >= C.potassiumInsulinFloor;
  return {
    fluids: s.volumeDeficit > C.circulationRestoredDeficit ? 'resuscitation' : 'replacement',
    insulin,
    glucose: insulin && s.glucose <= C.glucoseAddThreshold,
    potassium: run.potassiumKnown && s.potassium <= C.potassiumReplaceCeiling,
    monitoring: 'hourly',
  };
}

/** Plays the sound sequence to the end */
export function soundRun(scenarioId: DkaScenarioId): DkaRun {
  let run = applyAction(applyAction(startRun(scenarioId), 'check-potassium'), 'seek-trigger');
  while (run.status === 'running') run = stepRun(run, soundChoices(run));
  return run;
}

export const MENTAL_LABEL: Record<MentalState, string> = {
  alert: 'Alert',
  tired: 'Tired but alert',
  drowsy: 'Drowsy, rousable',
};

export const STATUS_LABEL: Record<DkaStatus, string> = {
  running: 'In progress',
  resolved: 'Ketoacidosis resolved',
  'time-up': 'Time up: not resolved',
  stopped: 'Stopped: dangerous value',
};

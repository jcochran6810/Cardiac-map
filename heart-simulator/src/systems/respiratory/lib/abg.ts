/**
 * Blood-gas trainer: a pure interpretation engine for an arterial blood gas, and the authored teaching cases.
 *
 * EDUCATION ONLY. Every rule here is a bedside rule of thumb taught to students: an approximation that assumes a
 * single, steady disorder, typical normal values, sea level and a healthy adult baseline. Nothing here is a diagnostic
 * device or a way to interpret a real patient's results. The rules agree with the pages 'phys.acid-base-balance',
 * 'phys.respiratory-compensation', 'phys.gas-diffusion' and 'find.metabolic-acidosis', and the reference intervals are
 * the illustrative ones of the lab catalog (lab.ph, lab.paco2, lab.bicarbonate, lab.pao2, lab.anion-gap, lab.sodium,
 * lab.chloride, lab.albumin); tests/resp-abg.test.ts checks both.
 *
 * Text fields may carry [[id]] / [[id|label]] links (rendered by LinkedText); `refs` are canonical ids (NodeChips).
 * No React, no browser APIs: everything is a deterministic function of its input.
 */

// ───────────────────────────── constants (all listed in the model register) ─────────────────────────────

/** Illustrative adult reference intervals, copied from the lab catalog (arterial blood, sea level, room air) */
export const ABG_REFERENCE = {
  ph: { low: 7.35, high: 7.45, unit: 'pH units', labId: 'lab.ph' },
  paco2: { low: 35, high: 45, unit: 'mmHg', labId: 'lab.paco2' },
  hco3: { low: 22, high: 26, unit: 'mEq/L', labId: 'lab.bicarbonate' },
  pao2: { low: 80, high: 100, unit: 'mmHg', labId: 'lab.pao2' },
  na: { low: 135, high: 145, unit: 'mEq/L', labId: 'lab.sodium' },
  cl: { low: 98, high: 107, unit: 'mEq/L', labId: 'lab.chloride' },
  albumin: { low: 3.5, high: 5, unit: 'g/dL', labId: 'lab.albumin' },
  anionGap: { low: 8, high: 12, unit: 'mEq/L', labId: 'lab.anion-gap' },
} as const;

export const ABG_CONSTANTS = {
  /** Henderson–Hasselbalch: pH = pK + log10( HCO3 / (solubility × PaCO2) ) */
  pK: 6.1,
  co2Solubility: 0.03, // mmol/L per mmHg
  /** Bedside form of the same relation: [H+] in nmol/L ≈ 24 × PaCO2 / HCO3 */
  hPlusFactor: 24,
  /** pH may differ from the calculated value by this much before the numbers "do not fit together" */
  consistencyTolerance: 0.03,
  /** the "normal" centre points every compensation rule measures from */
  normalPaco2: 40, // mmHg
  normalHco3: 24, // mEq/L
  /** Winters' formula for metabolic acidosis: expected PaCO2 = 1.5 × HCO3 + 8, ± 2 mmHg */
  wintersSlope: 1.5,
  wintersIntercept: 8,
  wintersTolerance: 2,
  /** Metabolic alkalosis: PaCO2 rises about 0.7 mmHg per 1 mEq/L rise in HCO3 (band ± 5 mmHg; seldom above ~55) */
  metabolicAlkalosisSlope: 0.7,
  metabolicAlkalosisTolerance: 5,
  metabolicAlkalosisCeiling: 55,
  /** Respiratory acidosis: HCO3 rises 1 (acute) or 3.5–4 (chronic) mEq/L per 10 mmHg rise in PaCO2 */
  respAcidosisAcute: 1,
  respAcidosisChronicLow: 3.5,
  respAcidosisChronicHigh: 4,
  /** Respiratory alkalosis: HCO3 falls 2 (acute) or 4–5 (chronic) mEq/L per 10 mmHg fall in PaCO2 */
  respAlkalosisAcute: 2,
  respAlkalosisChronicLow: 4,
  respAlkalosisChronicHigh: 5,
  /** how far the measured HCO3 may sit from a respiratory rule and still "fit" */
  respiratoryTolerance: 2, // mEq/L
  /** Anion gap = Na − Cl − HCO3 (no potassium); add 2.5 mEq/L per 1 g/dL that albumin is below 4 g/dL */
  albuminNormal: 4,
  albuminCorrection: 2.5,
  /** Delta ratio = (gap − 12) / (24 − HCO3); below 0.8 or above 2 suggests a second metabolic process */
  deltaGapBaseline: 12,
  deltaRatioLow: 0.8,
  deltaRatioHigh: 2,
  /** Alveolar gas equation at sea level: PAO2 = FiO2 × (760 − 47) − PaCO2 / 0.8 */
  barometricPressure: 760, // mmHg
  waterVaporPressure: 47, // mmHg at 37 °C
  respiratoryQuotient: 0.8,
  roomAirFio2: 0.21,
  /** Expected A–a gradient breathing room air: up to about age / 4 + 4 mmHg; about 15 mmHg when age is unknown */
  aaAgeDivisor: 4,
  aaAgeOffset: 4,
  aaDefaultMax: 15,
  /** PaO2 may exceed the calculated alveolar value by this much before the oxygen numbers are called implausible */
  aaNegativeTolerance: 5,
  /** PaO2 / FiO2: at or below 300 gas exchange is called impaired; the Berlin oxygenation bands are 300 / 200 / 100 */
  pfImpaired: 300,
  pfModerate: 200,
  pfSevere: 100,
} as const;

/** The ranges the engine (and the sandbox sliders) accept; values outside are clamped */
export const ABG_LIMITS = {
  ph: { min: 6.8, max: 7.8, step: 0.01 },
  paco2: { min: 10, max: 120, step: 1 },
  hco3: { min: 4, max: 50, step: 0.5 },
  pao2: { min: 20, max: 600, step: 1 },
  fio2: { min: 0.21, max: 1, step: 0.01 },
  na: { min: 110, max: 170, step: 1 },
  cl: { min: 70, max: 130, step: 1 },
  albumin: { min: 1, max: 5.5, step: 0.1 },
  age: { min: 18, max: 100, step: 1 },
} as const;

// ───────────────────────────── types ─────────────────────────────

export interface AbgInput {
  ph: number;
  /** mmHg */
  paco2: number;
  /** mEq/L */
  hco3: number;
  /** mmHg */
  pao2?: number;
  /** fraction of inspired oxygen, 0.21–1.0 */
  fio2?: number;
  /** mEq/L */
  na?: number;
  /** mEq/L */
  cl?: number;
  /** g/dL */
  albumin?: number;
  /** years */
  age?: number;
}

export type PhStatus = 'acidemia' | 'normal' | 'alkalemia';

export type PrimaryDisorder =
  | 'normal'
  | 'respiratory-acidosis' | 'respiratory-alkalosis'
  | 'metabolic-acidosis' | 'metabolic-alkalosis'
  /** acidemia with a high PaCO2 and a low HCO3: both push the same way */
  | 'mixed-acidosis'
  /** alkalemia with a low PaCO2 and a high HCO3 */
  | 'mixed-alkalosis'
  /** normal pH, yet PaCO2 and HCO3 are both abnormal: full compensation or two opposing disorders */
  | 'compensated-or-mixed'
  /** nothing clearly abnormal enough to name a disorder */
  | 'borderline';

export type CompensationVerdict =
  | 'not-applicable'
  /** a metabolic disorder with the expected breathing response */
  | 'appropriate'
  /** a respiratory disorder: the bicarbonate fits the acute rule, the chronic rule, or lies between them */
  | 'acute' | 'chronic' | 'acute-on-chronic'
  | 'added-respiratory-acidosis' | 'added-respiratory-alkalosis'
  | 'added-metabolic-acidosis' | 'added-metabolic-alkalosis'
  /** lungs and metabolism push the pH the same way: neither is compensating */
  | 'both-primary'
  /** normal pH that compensation alone cannot explain: two disorders pulling in opposite directions */
  | 'opposing-mixed';

export type GapClass = 'not-available' | 'high' | 'normal' | 'low';
export type DeltaVerdict = 'single-high-gap' | 'added-normal-gap-acidosis' | 'added-metabolic-alkalosis';

export type OxygenVerdict =
  | 'not-available'
  | 'normal'
  | 'hypoxemia-wide-gradient'
  | 'hypoxemia-normal-gradient'
  | 'wide-gradient-normal-pao2'
  | 'adequate-on-oxygen'
  | 'impaired-on-oxygen'
  | 'implausible';

export type BerlinBand = 'none' | 'mild' | 'moderate' | 'severe';

/** The single label the engine files a gas under (the cases state theirs; a test checks they agree) */
export type AbgCategory =
  | 'sample-error' | 'normal' | 'borderline'
  | 'acute-respiratory-acidosis' | 'chronic-respiratory-acidosis' | 'acute-on-chronic-respiratory-acidosis'
  | 'acute-respiratory-alkalosis' | 'chronic-respiratory-alkalosis' | 'subacute-respiratory-alkalosis'
  | 'high-gap-metabolic-acidosis' | 'normal-gap-metabolic-acidosis' | 'metabolic-acidosis-gap-unknown'
  | 'metabolic-alkalosis'
  | 'mixed';

export type AbgStepId = 'consistency' | 'ph' | 'primary' | 'compensation' | 'anion-gap' | 'delta-ratio' | 'oxygenation';

export interface AbgStep {
  id: AbgStepId;
  title: string;
  /** the one-line result */
  finding: string;
  /** why, in plain words; may contain [[id|label]] links */
  explanation: string;
  /** the rule of thumb used, labelled as an approximation */
  rule: string;
  /** canonical ids to read next */
  refs: string[];
  /** true for the optional advanced step */
  advanced?: boolean;
}

export interface AbgInterpretation {
  input: AbgInput;
  consistency: { hPlus: number; expectedPh: number; difference: number; consistent: boolean };
  phStatus: PhStatus;
  primary: PrimaryDisorder;
  compensation: {
    verdict: CompensationVerdict;
    /** which value the rule predicts */
    quantity: 'paco2' | 'hco3' | null;
    expectedLow: number | null;
    expectedHigh: number | null;
    measured: number | null;
  };
  gap: {
    available: boolean;
    value: number | null;
    /** albumin-corrected, when albumin was given */
    corrected: number | null;
    /** the value that was classified (corrected when available) */
    used: number | null;
    cls: GapClass;
    deltaRatio: number | null;
    deltaVerdict: DeltaVerdict | null;
  };
  oxygenation: {
    available: boolean;
    roomAir: boolean;
    alveolar: number | null;
    gradient: number | null;
    expectedGradientMax: number | null;
    pfRatio: number | null;
    berlinBand: BerlinBand;
    verdict: OxygenVerdict;
  };
  category: AbgCategory;
  steps: AbgStep[];
  /** one sentence that puts the steps together */
  summary: string;
}

// ───────────────────────────── labels ─────────────────────────────

export const PH_STATUS_LABEL: Record<PhStatus, string> = {
  acidemia: 'Acidemia (pH below 7.35)',
  normal: 'Normal pH (7.35–7.45)',
  alkalemia: 'Alkalemia (pH above 7.45)',
};

export const PRIMARY_LABEL: Record<PrimaryDisorder, string> = {
  normal: 'No acid–base disorder',
  'respiratory-acidosis': 'Respiratory acidosis',
  'respiratory-alkalosis': 'Respiratory alkalosis',
  'metabolic-acidosis': 'Metabolic acidosis',
  'metabolic-alkalosis': 'Metabolic alkalosis',
  'mixed-acidosis': 'Mixed respiratory and metabolic acidosis',
  'mixed-alkalosis': 'Mixed respiratory and metabolic alkalosis',
  'compensated-or-mixed': 'Normal pH with abnormal PaCO2 and bicarbonate (full compensation or a mixed disorder)',
  borderline: 'Borderline values, no clear disorder',
};

export const COMPENSATION_LABEL: Record<CompensationVerdict, string> = {
  'not-applicable': 'No compensation to assess',
  appropriate: 'Breathing response is as expected (single disorder)',
  acute: 'Fits an acute respiratory disorder (kidneys have not yet responded)',
  chronic: 'Fits a chronic respiratory disorder (kidney compensation in place)',
  'acute-on-chronic': 'Between the acute and chronic rules (partly compensated, or acute on chronic)',
  'added-respiratory-acidosis': 'PaCO2 higher than expected: an added respiratory acidosis',
  'added-respiratory-alkalosis': 'PaCO2 lower than expected: an added respiratory alkalosis',
  'added-metabolic-acidosis': 'Bicarbonate lower than expected: an added metabolic acidosis',
  'added-metabolic-alkalosis': 'Bicarbonate higher than expected: an added metabolic alkalosis',
  'both-primary': 'No compensation: lungs and metabolism push the pH the same way',
  'opposing-mixed': 'More than compensation: two disorders pulling in opposite directions',
};

export const GAP_LABEL: Record<GapClass, string> = {
  'not-available': 'Not calculated',
  high: 'High anion gap (above 12 mEq/L)',
  normal: 'Normal anion gap (8–12 mEq/L)',
  low: 'Low anion gap (below 8 mEq/L)',
};

export const DELTA_LABEL: Record<DeltaVerdict, string> = {
  'single-high-gap': 'Fits a high-gap acidosis on its own',
  'added-normal-gap-acidosis': 'Bicarbonate fell more than the gap rose: an added normal-gap acidosis is possible',
  'added-metabolic-alkalosis': 'Bicarbonate fell less than the gap rose: an added metabolic alkalosis (or a high starting bicarbonate) is possible',
};

export const OXYGEN_LABEL: Record<OxygenVerdict, string> = {
  'not-available': 'Not calculated',
  normal: 'Normal PaO2 with a normal A–a gradient',
  'hypoxemia-wide-gradient': 'Low PaO2 with a widened A–a gradient (a lung problem)',
  'hypoxemia-normal-gradient': 'Low PaO2 with a normal A–a gradient (under-breathing or low inspired oxygen)',
  'wide-gradient-normal-pao2': 'PaO2 in range, but the A–a gradient is widened',
  'adequate-on-oxygen': 'On extra oxygen: PaO2/FiO2 ratio above 300',
  'impaired-on-oxygen': 'On extra oxygen: PaO2/FiO2 ratio 300 or below (impaired gas exchange)',
  implausible: 'Oxygen numbers do not fit together',
};

export const CATEGORY_LABEL: Record<AbgCategory, string> = {
  'sample-error': 'Numbers do not fit together',
  normal: 'Normal acid–base status',
  borderline: 'Borderline',
  'acute-respiratory-acidosis': 'Acute respiratory acidosis',
  'chronic-respiratory-acidosis': 'Chronic respiratory acidosis',
  'acute-on-chronic-respiratory-acidosis': 'Acute-on-chronic respiratory acidosis',
  'acute-respiratory-alkalosis': 'Acute respiratory alkalosis',
  'chronic-respiratory-alkalosis': 'Chronic respiratory alkalosis',
  'subacute-respiratory-alkalosis': 'Partly compensated respiratory alkalosis',
  'high-gap-metabolic-acidosis': 'High-gap metabolic acidosis',
  'normal-gap-metabolic-acidosis': 'Normal-gap metabolic acidosis',
  'metabolic-acidosis-gap-unknown': 'Metabolic acidosis (gap not calculated)',
  'metabolic-alkalosis': 'Metabolic alkalosis',
  mixed: 'Mixed disorder',
};

// ───────────────────────────── small helpers ─────────────────────────────

const C = ABG_CONSTANTS;
const R = ABG_REFERENCE;
const EPS = 1e-9;
const APPROX = 'Teaching approximation';

const isNum = (v: number | undefined): v is number => typeof v === 'number' && isFinite(v);
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** a number for display: fixed decimals, trailing zeros removed (7.40 keeps its two decimals via `fixed`) */
function n(v: number, digits = 1, fixed = false): string {
  const s = v.toFixed(digits);
  return fixed || digits === 0 ? s : s.replace(/\.?0+$/, '');
}
/** lower-cases the first letter of a label so it can continue a sentence (abbreviations such as PaCO2 and pH are kept) */
const lowerFirst = (t: string) => (/^(PaO2|PaCO2|pH|HCO3)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
const range = (lo: number, hi: number, digits = 1) => (Math.abs(hi - lo) < 0.05 ? n(lo, digits) : `${n(lo, digits)}–${n(hi, digits)}`);

/** Keeps every value inside ABG_LIMITS and drops optional values that are not numbers */
export function clampAbgInput(input: AbgInput): AbgInput {
  const L = ABG_LIMITS;
  const out: AbgInput = {
    ph: clamp(isNum(input.ph) ? input.ph : 7.4, L.ph.min, L.ph.max),
    paco2: clamp(isNum(input.paco2) ? input.paco2 : C.normalPaco2, L.paco2.min, L.paco2.max),
    hco3: clamp(isNum(input.hco3) ? input.hco3 : C.normalHco3, L.hco3.min, L.hco3.max),
  };
  if (isNum(input.pao2)) out.pao2 = clamp(input.pao2, L.pao2.min, L.pao2.max);
  if (isNum(input.fio2)) out.fio2 = clamp(input.fio2, L.fio2.min, L.fio2.max);
  if (isNum(input.na)) out.na = clamp(input.na, L.na.min, L.na.max);
  if (isNum(input.cl)) out.cl = clamp(input.cl, L.cl.min, L.cl.max);
  if (isNum(input.albumin)) out.albumin = clamp(input.albumin, L.albumin.min, L.albumin.max);
  if (isNum(input.age)) out.age = clamp(input.age, L.age.min, L.age.max);
  return out;
}

// ───────────────────────────── the individual rules (exported for the tests and the map) ─────────────────────────────

/** Henderson–Hasselbalch: the pH that a PaCO2 (mmHg) and a bicarbonate (mEq/L) imply */
export function phFromHendersonHasselbalch(paco2: number, hco3: number): number {
  return C.pK + Math.log(hco3 / (C.co2Solubility * paco2)) / Math.LN10;
}

/** The same relation turned round: the bicarbonate on a PaCO2 isobar at a given pH (used to draw the map) */
export function hco3FromPhAndPaco2(ph: number, paco2: number): number {
  return C.co2Solubility * paco2 * Math.pow(10, ph - C.pK);
}

/** Bedside form: hydrogen ion concentration in nmol/L ≈ 24 × PaCO2 / HCO3 */
export function hydrogenIonFromGas(paco2: number, hco3: number): number {
  return (C.hPlusFactor * paco2) / hco3;
}

/** Step 1: do pH, PaCO2 and HCO3 fit together? */
export function checkConsistency(ph: number, paco2: number, hco3: number) {
  const expectedPh = phFromHendersonHasselbalch(paco2, hco3);
  const difference = ph - expectedPh;
  return {
    hPlus: hydrogenIonFromGas(paco2, hco3),
    expectedPh,
    difference,
    consistent: Math.abs(difference) <= C.consistencyTolerance + EPS,
  };
}

/** Winters' formula: the PaCO2 expected in a metabolic acidosis */
export function wintersExpectedPaco2(hco3: number) {
  const expected = C.wintersSlope * hco3 + C.wintersIntercept;
  return { expected, low: expected - C.wintersTolerance, high: expected + C.wintersTolerance };
}

/** The PaCO2 expected in a metabolic alkalosis */
export function metabolicAlkalosisExpectedPaco2(hco3: number) {
  const expected = C.normalPaco2 + C.metabolicAlkalosisSlope * (hco3 - C.normalHco3);
  return { expected, low: expected - C.metabolicAlkalosisTolerance, high: expected + C.metabolicAlkalosisTolerance };
}

/** The bicarbonate expected in a respiratory acidosis: one acute value and a chronic range */
export function respiratoryAcidosisExpectedHco3(paco2: number) {
  const tens = (paco2 - C.normalPaco2) / 10;
  return {
    acute: C.normalHco3 + C.respAcidosisAcute * tens,
    chronicLow: C.normalHco3 + C.respAcidosisChronicLow * tens,
    chronicHigh: C.normalHco3 + C.respAcidosisChronicHigh * tens,
  };
}

/** The bicarbonate expected in a respiratory alkalosis: one acute value and a chronic range */
export function respiratoryAlkalosisExpectedHco3(paco2: number) {
  const tens = (C.normalPaco2 - paco2) / 10;
  return {
    acute: C.normalHco3 - C.respAlkalosisAcute * tens,
    chronicLow: C.normalHco3 - C.respAlkalosisChronicHigh * tens,
    chronicHigh: C.normalHco3 - C.respAlkalosisChronicLow * tens,
  };
}

/** Anion gap without potassium */
export function anionGap(na: number, cl: number, hco3: number): number {
  return na - cl - hco3;
}

/** Adds 2.5 mEq/L for each 1 g/dL that albumin is below 4 g/dL (no change when albumin is 4 or more) */
export function albuminCorrectedGap(gap: number, albumin: number): number {
  return gap + C.albuminCorrection * Math.max(0, C.albuminNormal - albumin);
}

/** (gap − 12) / (24 − HCO3); null when the bicarbonate has not fallen */
export function deltaRatio(gap: number, hco3: number): number | null {
  const fall = C.normalHco3 - hco3;
  return fall > EPS ? (gap - C.deltaGapBaseline) / fall : null;
}

/** Alveolar gas equation at sea level, mmHg */
export function alveolarPo2(fio2: number, paco2: number): number {
  return fio2 * (C.barometricPressure - C.waterVaporPressure) - paco2 / C.respiratoryQuotient;
}

/** Upper limit of the expected A–a gradient breathing room air, mmHg */
export function expectedAaGradientMax(age?: number): number {
  return isNum(age) ? age / C.aaAgeDivisor + C.aaAgeOffset : C.aaDefaultMax;
}

export function berlinBandOf(pfRatio: number): BerlinBand {
  if (pfRatio <= C.pfSevere) return 'severe';
  if (pfRatio <= C.pfModerate) return 'moderate';
  if (pfRatio <= C.pfImpaired) return 'mild';
  return 'none';
}

// ───────────────────────────── the steps ─────────────────────────────

function classifyPh(ph: number): PhStatus {
  if (ph < R.ph.low - EPS) return 'acidemia';
  if (ph > R.ph.high + EPS) return 'alkalemia';
  return 'normal';
}

function classifyPrimary(phStatus: PhStatus, paco2: number, hco3: number): PrimaryDisorder {
  const co2High = paco2 > R.paco2.high + EPS;
  const co2Low = paco2 < R.paco2.low - EPS;
  const bicHigh = hco3 > R.hco3.high + EPS;
  const bicLow = hco3 < R.hco3.low - EPS;
  if (phStatus === 'acidemia') {
    if (co2High && bicLow) return 'mixed-acidosis';
    if (co2High) return 'respiratory-acidosis';
    if (bicLow) return 'metabolic-acidosis';
    return 'borderline';
  }
  if (phStatus === 'alkalemia') {
    if (co2Low && bicHigh) return 'mixed-alkalosis';
    if (co2Low) return 'respiratory-alkalosis';
    if (bicHigh) return 'metabolic-alkalosis';
    return 'borderline';
  }
  if ((co2High && bicHigh) || (co2Low && bicLow)) return 'compensated-or-mixed';
  if (!co2High && !co2Low && !bicHigh && !bicLow) return 'normal';
  return 'borderline';
}

interface CompensationResult {
  verdict: CompensationVerdict;
  quantity: 'paco2' | 'hco3' | null;
  expectedLow: number | null;
  expectedHigh: number | null;
  measured: number | null;
  finding: string;
  explanation: string;
  rule: string;
  refs: string[];
}

const COMP_REF = 'phys.respiratory-compensation';
const LIMITS_NOTE = 'The rule assumes one steady disorder; it is a guide to further thought, not a diagnosis.';

/** Picks acute / chronic / between for a respiratory disorder from the bicarbonate bands */
function respiratoryFit(hco3: number, acute: number, chronicLow: number, chronicHigh: number): 'acute' | 'chronic' | 'acute-on-chronic' | 'below' | 'above' {
  const tol = C.respiratoryTolerance;
  const lowest = Math.min(acute, chronicLow) - tol;
  const highest = Math.max(acute, chronicHigh) + tol;
  if (hco3 < lowest - EPS) return 'below';
  if (hco3 > highest + EPS) return 'above';
  const fitsAcute = Math.abs(hco3 - acute) <= tol + EPS;
  const fitsChronic = hco3 >= chronicLow - tol - EPS && hco3 <= chronicHigh + tol + EPS;
  if (fitsAcute && fitsChronic) {
    // small PaCO2 changes: the two bands overlap, so take the nearer rule
    const dAcute = Math.abs(hco3 - acute);
    const dChronic = hco3 < chronicLow ? chronicLow - hco3 : hco3 > chronicHigh ? hco3 - chronicHigh : 0;
    return dAcute <= dChronic + EPS ? 'acute' : 'chronic';
  }
  if (fitsAcute) return 'acute';
  if (fitsChronic) return 'chronic';
  return 'acute-on-chronic';
}

function assessCompensation(primary: PrimaryDisorder, paco2: number, hco3: number): CompensationResult {
  const none: CompensationResult = {
    verdict: 'not-applicable', quantity: null, expectedLow: null, expectedHigh: null, measured: null,
    finding: 'No compensation to assess.',
    explanation: 'Compensation is the response of the system that is not at fault. With no primary disorder named, there is nothing to check here.',
    rule: `${APPROX}: compensation rules apply only once a primary disorder is named.`,
    refs: [COMP_REF],
  };

  if (primary === 'metabolic-acidosis') {
    const w = wintersExpectedPaco2(hco3);
    const verdict: CompensationVerdict = paco2 > w.high + EPS ? 'added-respiratory-acidosis' : paco2 < w.low - EPS ? 'added-respiratory-alkalosis' : 'appropriate';
    const tail = verdict === 'appropriate'
      ? 'The measured PaCO2 lies inside that range, so the breathing response is the expected one and there is no sign of a second, respiratory disorder.'
      : verdict === 'added-respiratory-acidosis'
        ? 'The measured PaCO2 is above that range: the lungs are not blowing off as much carbon dioxide as expected, which means an added [[find.respiratory-acidosis|respiratory acidosis]]. In a breathless patient this can be a sign of tiring or sedation.'
        : 'The measured PaCO2 is below that range: something besides the acidosis is driving breathing, which means an added [[find.respiratory-alkalosis|respiratory alkalosis]].';
    return {
      verdict, quantity: 'paco2', expectedLow: w.low, expectedHigh: w.high, measured: paco2,
      finding: `Expected PaCO2 ${range(w.low, w.high)} mmHg; measured ${n(paco2)} mmHg. ${COMPENSATION_LABEL[verdict]}.`,
      explanation: `In a [[find.metabolic-acidosis|metabolic acidosis]] the lungs respond within minutes to hours by breathing off carbon dioxide ([[find.kussmaul-breathing|deep, fast breathing]]). Winters' formula predicts the PaCO2: 1.5 × ${n(hco3)} + 8 = ${n(w.expected)} mmHg, give or take 2. ${tail} ${LIMITS_NOTE}`,
      rule: `${APPROX} (Winters' formula): expected PaCO2 = 1.5 × HCO3 + 8, ± 2 mmHg.`,
      refs: [COMP_REF, 'find.metabolic-acidosis', verdict === 'added-respiratory-acidosis' ? 'find.respiratory-acidosis' : verdict === 'added-respiratory-alkalosis' ? 'find.respiratory-alkalosis' : 'find.kussmaul-breathing'],
    };
  }

  if (primary === 'metabolic-alkalosis') {
    const m = metabolicAlkalosisExpectedPaco2(hco3);
    const verdict: CompensationVerdict = paco2 > m.high + EPS ? 'added-respiratory-acidosis' : paco2 < m.low - EPS ? 'added-respiratory-alkalosis' : 'appropriate';
    const tail = verdict === 'appropriate'
      ? 'The measured PaCO2 lies inside that range, so slower breathing is compensating as expected.'
      : verdict === 'added-respiratory-acidosis'
        ? 'The measured PaCO2 is above that range: more carbon dioxide is being held back than compensation explains, which means an added [[find.respiratory-acidosis|respiratory acidosis]].'
        : 'The measured PaCO2 is below that range: the patient is breathing more than compensation predicts, which means an added [[find.respiratory-alkalosis|respiratory alkalosis]].';
    const ceiling = m.expected > C.metabolicAlkalosisCeiling ? ` Compensation seldom takes the PaCO2 above about ${C.metabolicAlkalosisCeiling} mmHg, so a prediction this high is less reliable.` : '';
    return {
      verdict, quantity: 'paco2', expectedLow: m.low, expectedHigh: m.high, measured: paco2,
      finding: `Expected PaCO2 about ${n(m.expected)} mmHg (${range(m.low, m.high)}); measured ${n(paco2)} mmHg. ${COMPENSATION_LABEL[verdict]}.`,
      explanation: `In a [[find.metabolic-alkalosis|metabolic alkalosis]] breathing slows a little and the PaCO2 rises about 0.7 mmHg for each 1 mEq/L that the bicarbonate is above 24: 40 + 0.7 × (${n(hco3)} − 24) = ${n(m.expected)} mmHg. This response is variable, so the trainer allows 5 mmHg either side. ${tail}${ceiling} ${LIMITS_NOTE}`,
      rule: `${APPROX}: expected PaCO2 = 40 + 0.7 × (HCO3 − 24), ± 5 mmHg; it seldom exceeds about 55 mmHg.`,
      refs: [COMP_REF, 'find.metabolic-alkalosis', verdict === 'added-respiratory-acidosis' ? 'find.respiratory-acidosis' : verdict === 'added-respiratory-alkalosis' ? 'find.respiratory-alkalosis' : 'lab.bicarbonate'],
    };
  }

  if (primary === 'respiratory-acidosis') {
    const e = respiratoryAcidosisExpectedHco3(paco2);
    const fit = respiratoryFit(hco3, e.acute, e.chronicLow, e.chronicHigh);
    const verdict: CompensationVerdict = fit === 'below' ? 'added-metabolic-acidosis' : fit === 'above' ? 'added-metabolic-alkalosis' : fit;
    const tail = verdict === 'acute'
      ? 'The measured bicarbonate fits the acute rule: the carbon dioxide rose too recently for the kidneys to respond, which takes days.'
      : verdict === 'chronic'
        ? 'The measured bicarbonate fits the chronic rule: the kidneys have had days to retain bicarbonate, so the carbon dioxide has been high for some time.'
        : verdict === 'acute-on-chronic'
          ? 'The measured bicarbonate lies between the two rules: either the kidneys are part-way through compensating, or a new rise in carbon dioxide has been added to a long-standing one (acute on chronic).'
          : verdict === 'added-metabolic-acidosis'
            ? 'The measured bicarbonate is lower than even the acute rule predicts, which means an added [[find.metabolic-acidosis|metabolic acidosis]].'
            : 'The measured bicarbonate is higher than even the chronic rule predicts, which means an added [[find.metabolic-alkalosis|metabolic alkalosis]].';
    return {
      verdict, quantity: 'hco3', expectedLow: e.acute, expectedHigh: e.chronicHigh, measured: hco3,
      finding: `Expected HCO3 about ${n(e.acute)} mEq/L if acute, ${range(e.chronicLow, e.chronicHigh)} if chronic; measured ${n(hco3)} mEq/L. ${COMPENSATION_LABEL[verdict]}.`,
      explanation: `In a [[find.respiratory-acidosis|respiratory acidosis]] the bicarbonate rises about 1 mEq/L for each 10 mmHg of extra PaCO2 at first (chemical buffering), and about 3.5–4 mEq/L per 10 mmHg once the kidneys have compensated. Here the PaCO2 is ${n(paco2 - C.normalPaco2)} mmHg above 40. ${tail} The trainer allows 2 mEq/L either side of each rule; with small changes the two rules overlap and cannot be told apart. ${LIMITS_NOTE}`,
      rule: `${APPROX}: HCO3 rises 1 mEq/L (acute) or 3.5–4 mEq/L (chronic) per 10 mmHg rise in PaCO2, ± 2 mEq/L.`,
      refs: [COMP_REF, 'find.respiratory-acidosis', verdict === 'added-metabolic-acidosis' ? 'find.metabolic-acidosis' : verdict === 'added-metabolic-alkalosis' ? 'find.metabolic-alkalosis' : 'find.hypercapnia'],
    };
  }

  if (primary === 'respiratory-alkalosis') {
    const e = respiratoryAlkalosisExpectedHco3(paco2);
    const fit = respiratoryFit(hco3, e.acute, e.chronicLow, e.chronicHigh);
    const verdict: CompensationVerdict = fit === 'below' ? 'added-metabolic-acidosis' : fit === 'above' ? 'added-metabolic-alkalosis' : fit;
    const tail = verdict === 'acute'
      ? 'The measured bicarbonate fits the acute rule: the over-breathing is recent and the kidneys have not yet responded.'
      : verdict === 'chronic'
        ? 'The measured bicarbonate fits the chronic rule: the kidneys have had days to excrete bicarbonate, so the over-breathing is long-standing.'
        : verdict === 'acute-on-chronic'
          ? 'The measured bicarbonate lies between the two rules: the kidneys are part-way through compensating.'
          : verdict === 'added-metabolic-acidosis'
            ? 'The measured bicarbonate is lower than even the chronic rule predicts, which means an added [[find.metabolic-acidosis|metabolic acidosis]].'
            : 'The measured bicarbonate is higher than even the acute rule predicts, which means an added [[find.metabolic-alkalosis|metabolic alkalosis]].';
    return {
      verdict, quantity: 'hco3', expectedLow: e.chronicLow, expectedHigh: e.acute, measured: hco3,
      finding: `Expected HCO3 about ${n(e.acute)} mEq/L if acute, ${range(e.chronicLow, e.chronicHigh)} if chronic; measured ${n(hco3)} mEq/L. ${COMPENSATION_LABEL[verdict]}.`,
      explanation: `In a [[find.respiratory-alkalosis|respiratory alkalosis]] the bicarbonate falls about 2 mEq/L for each 10 mmHg fall in PaCO2 at first, and about 4–5 mEq/L per 10 mmHg once the kidneys have compensated. Here the PaCO2 is ${n(C.normalPaco2 - paco2)} mmHg below 40. ${tail} The trainer allows 2 mEq/L either side of each rule; with small changes the two rules overlap and cannot be told apart. ${LIMITS_NOTE}`,
      rule: `${APPROX}: HCO3 falls 2 mEq/L (acute) or 4–5 mEq/L (chronic) per 10 mmHg fall in PaCO2, ± 2 mEq/L.`,
      refs: [COMP_REF, 'find.respiratory-alkalosis', verdict === 'added-metabolic-acidosis' ? 'find.metabolic-acidosis' : verdict === 'added-metabolic-alkalosis' ? 'find.metabolic-alkalosis' : 'lab.paco2'],
    };
  }

  if (primary === 'mixed-acidosis' || primary === 'mixed-alkalosis') {
    const acid = primary === 'mixed-acidosis';
    return {
      verdict: 'both-primary', quantity: null, expectedLow: null, expectedHigh: null, measured: null,
      finding: COMPENSATION_LABEL['both-primary'] + '.',
      explanation: acid
        ? 'Compensation always moves the second value in the same direction as the first: a high PaCO2 should come with a raised bicarbonate, and a low bicarbonate with a lowered PaCO2. Here the PaCO2 is high and the bicarbonate is low, so each makes the other worse: a [[find.respiratory-acidosis|respiratory acidosis]] and a [[find.metabolic-acidosis|metabolic acidosis]] together. The pH falls steeply because nothing is opposing it.'
        : 'Compensation always moves the second value in the same direction as the first. Here the PaCO2 is low and the bicarbonate is high, so each makes the other worse: a [[find.respiratory-alkalosis|respiratory alkalosis]] and a [[find.metabolic-alkalosis|metabolic alkalosis]] together.',
      rule: `${APPROX}: in simple disorders PaCO2 and HCO3 move in the same direction; opposite directions mean two primary disorders.`,
      refs: acid ? [COMP_REF, 'find.respiratory-acidosis', 'find.metabolic-acidosis'] : [COMP_REF, 'find.respiratory-alkalosis', 'find.metabolic-alkalosis'],
    };
  }

  if (primary === 'compensated-or-mixed') {
    const high = paco2 > C.normalPaco2;
    const e = high ? respiratoryAcidosisExpectedHco3(paco2) : respiratoryAlkalosisExpectedHco3(paco2);
    const tol = C.respiratoryTolerance;
    const fitsChronic = hco3 >= e.chronicLow - tol - EPS && hco3 <= e.chronicHigh + tol + EPS;
    // both high: a metabolic alkalosis with a generous breathing response can also leave the pH just inside its interval.
    // When both rules fit, the side of 7.40 the pH lies on names the primary (compensation does not overshoot).
    const alk = metabolicAlkalosisExpectedPaco2(hco3);
    const fitsAlkalosis = high && paco2 >= alk.low - EPS && paco2 <= alk.high + EPS;
    if (fitsAlkalosis && (!fitsChronic || phFromHendersonHasselbalch(paco2, hco3) >= 7.4)) {
      return {
        verdict: 'appropriate', quantity: 'paco2', expectedLow: alk.low, expectedHigh: alk.high, measured: paco2,
        finding: `Metabolic alkalosis rule predicts PaCO2 about ${n(alk.expected)} mmHg (${range(alk.low, alk.high)}); measured ${n(paco2)} mmHg. ${COMPENSATION_LABEL.appropriate}.`,
        explanation: `Both values are high and the pH is normal. Test the idea of a [[find.metabolic-alkalosis|metabolic alkalosis]]: the PaCO2 should rise about 0.7 mmHg for each 1 mEq/L that the bicarbonate is above 24, so 40 + 0.7 × (${n(hco3)} − 24) = ${n(alk.expected)} mmHg, give or take 5. The measured PaCO2 fits, at the upper end of what slower breathing can do, and the pH is on the alkaline side of 7.40, which names the metabolic alkalosis as the primary disorder. A PaCO2 any higher would mean an added respiratory acidosis. ${LIMITS_NOTE}`,
        rule: `${APPROX}: expected PaCO2 = 40 + 0.7 × (HCO3 − 24), ± 5 mmHg; compensation does not overshoot, so the side of 7.40 the pH lies on points to the primary disorder.`,
        refs: [COMP_REF, 'find.metabolic-alkalosis', 'lab.bicarbonate'],
      };
    }
    const fits = fitsChronic;
    const verdict: CompensationVerdict = fits ? 'chronic' : 'opposing-mixed';
    const explanation = high
      ? fits
        ? `Both values are high and the pH is normal. Test the idea of a long-standing [[find.respiratory-acidosis|respiratory acidosis]]: the chronic rule predicts a bicarbonate of ${range(e.chronicLow, e.chronicHigh)} mEq/L for this PaCO2, and the measured value fits (within 2 mEq/L). A well-compensated chronic carbon dioxide retention explains the gas; a pH on the low side of 7.40 supports it, because compensation does not overshoot. ${LIMITS_NOTE}`
        : `Both values are high and the pH is normal. The chronic respiratory acidosis rule predicts a bicarbonate of ${range(e.chronicLow, e.chronicHigh)} mEq/L for this PaCO2; the measured ${n(hco3)} mEq/L is more than 2 above it. Compensation never over-corrects, so there are two disorders pulling in opposite directions: a [[find.respiratory-acidosis|respiratory acidosis]] and a [[find.metabolic-alkalosis|metabolic alkalosis]]. ${LIMITS_NOTE}`
      : fits
        ? `Both values are low and the pH is normal. Test the idea of a long-standing [[find.respiratory-alkalosis|respiratory alkalosis]]: the chronic rule predicts a bicarbonate of ${range(e.chronicLow, e.chronicHigh)} mEq/L for this PaCO2, and the measured value fits (within 2 mEq/L). Chronic respiratory alkalosis is the one simple disorder in which the pH can return to the normal range. A mixed disorder is not excluded: check the anion gap. ${LIMITS_NOTE}`
        : `Both values are low and the pH is normal. The chronic respiratory alkalosis rule predicts a bicarbonate of ${range(e.chronicLow, e.chronicHigh)} mEq/L for this PaCO2; the measured ${n(hco3)} mEq/L is more than 2 below it. That points to two disorders pulling in opposite directions: a [[find.respiratory-alkalosis|respiratory alkalosis]] and a [[find.metabolic-acidosis|metabolic acidosis]]. ${LIMITS_NOTE}`;
    return {
      verdict, quantity: 'hco3', expectedLow: e.chronicLow, expectedHigh: e.chronicHigh, measured: hco3,
      finding: `Chronic rule predicts HCO3 ${range(e.chronicLow, e.chronicHigh)} mEq/L; measured ${n(hco3)} mEq/L. ${COMPENSATION_LABEL[verdict]}.`,
      explanation,
      rule: high
        ? `${APPROX}: chronic respiratory acidosis raises HCO3 3.5–4 mEq/L per 10 mmHg, ± 2 mEq/L; compensation does not overshoot.`
        : `${APPROX}: chronic respiratory alkalosis lowers HCO3 4–5 mEq/L per 10 mmHg, ± 2 mEq/L; compensation does not overshoot.`,
      refs: high
        ? [COMP_REF, 'find.respiratory-acidosis', fits ? 'find.hypercapnia' : 'find.metabolic-alkalosis']
        : [COMP_REF, 'find.respiratory-alkalosis', fits ? 'lab.paco2' : 'find.metabolic-acidosis'],
    };
  }

  return none;
}

interface GapResult {
  data: AbgInterpretation['gap'];
  step: AbgStep;
  delta: AbgStep | null;
}

function assessGap(input: AbgInput, acidosisPresent: boolean): GapResult {
  const rule = `${APPROX}: anion gap = Na − Cl − HCO3 (illustrative interval 8–12 mEq/L, without potassium); add 2.5 mEq/L per 1 g/dL that albumin is below 4 g/dL.`;
  if (!isNum(input.na) || !isNum(input.cl)) {
    return {
      data: { available: false, value: null, corrected: null, used: null, cls: 'not-available', deltaRatio: null, deltaVerdict: null },
      step: {
        id: 'anion-gap', title: 'Anion gap',
        finding: 'Not calculated: sodium and chloride were not given.',
        explanation: 'The [[lab.anion-gap|anion gap]] needs [[lab.sodium|sodium]] and [[lab.chloride|chloride]] from the same blood draw. Whenever the bicarbonate is low it is worth calculating, because it divides the causes of a metabolic acidosis into two lists.',
        rule, refs: ['lab.anion-gap', 'lab.sodium', 'lab.chloride'],
      },
      delta: null,
    };
  }
  const value = anionGap(input.na, input.cl, input.hco3);
  const corrected = isNum(input.albumin) ? albuminCorrectedGap(value, input.albumin) : null;
  const used = corrected === null ? value : corrected;
  const cls: GapClass = used > R.anionGap.high + EPS ? 'high' : used < R.anionGap.low - EPS ? 'low' : 'normal';
  const sum = `${n(input.na)} − ${n(input.cl)} − ${n(input.hco3)} = ${n(value)} mEq/L`;
  const albuminText = corrected === null
    ? ' Albumin was not given, so no correction was made; a low albumin can hide a raised gap.'
    : isNum(input.albumin) && input.albumin < C.albuminNormal - EPS
      ? ` [[lab.albumin|Albumin]] is ${n(input.albumin)} g/dL, ${n(C.albuminNormal - input.albumin)} below 4, so add 2.5 × ${n(C.albuminNormal - input.albumin)} = ${n(corrected - value)}: the corrected gap is ${n(corrected)} mEq/L.`
      : ' Albumin is 4 g/dL or more, so no correction is needed.';
  const meaning = cls === 'high'
    ? acidosisPresent
      ? ' A high gap means unmeasured acid anions are present: think of [[lab.lactate|lactate]], [[lab.ketones|ketoacids]], kidney failure, and poisons such as [[lab.salicylate-level|salicylate]] and the [[lab.toxic-alcohols|toxic alcohols]].'
      : ' A high gap means unmeasured acid anions are present, so a [[find.metabolic-acidosis|metabolic acidosis]] is hiding in this gas even though the first steps did not name one. A gap only just above the interval can also be analyzer variation.'
    : cls === 'normal'
      ? acidosisPresent
        ? ' With a normal gap, a metabolic acidosis comes from losing bicarbonate or gaining chloride: diarrhea and other bowel losses, renal tubular acidosis, or large volumes of 0.9 percent saline.'
        : ' A normal gap gives no sign of a hidden high-gap acidosis.'
      : ' A low gap is most often a low albumin or a laboratory error in one of the three values; repeat before explaining it.';
  const step: AbgStep = {
    id: 'anion-gap', title: 'Anion gap',
    finding: `${corrected !== null && Math.abs(corrected - value) > EPS ? `Gap ${n(value)}, albumin-corrected ${n(corrected)} mEq/L` : `Gap ${n(value)} mEq/L`}. ${GAP_LABEL[cls]}.`,
    explanation: `[[lab.anion-gap|Anion gap]]: ${sum}.${albuminText}${meaning} The interval depends on the analyzer; use the reporting laboratory's own.`,
    rule,
    refs: cls === 'high'
      ? ['lab.anion-gap', 'lab.lactate', 'lab.ketones', 'lab.toxic-alcohols', 'lab.salicylate-level']
      : ['lab.anion-gap', 'lab.albumin', 'find.metabolic-acidosis'],
  };

  let ratio: number | null = null;
  let deltaVerdict: DeltaVerdict | null = null;
  let delta: AbgStep | null = null;
  if (cls === 'high') {
    ratio = deltaRatio(used, input.hco3);
    if (ratio !== null) {
      deltaVerdict = ratio < C.deltaRatioLow - EPS ? 'added-normal-gap-acidosis' : ratio > C.deltaRatioHigh + EPS ? 'added-metabolic-alkalosis' : 'single-high-gap';
      delta = {
        id: 'delta-ratio', title: 'Delta ratio (optional, advanced)', advanced: true,
        finding: `Delta ratio ${n(ratio, 2)}. ${DELTA_LABEL[deltaVerdict]}.`,
        explanation: `Compare how far the gap rose with how far the bicarbonate fell: (${n(used)} − 12) ÷ (24 − ${n(input.hco3)}) = ${n(ratio, 2)}. Between about 0.8 and 2 the two changes match and one high-gap acidosis explains both. Below 0.8 the bicarbonate fell further than the gap rose, suggesting an added normal-gap acidosis; above 2 it fell less, suggesting an added [[find.metabolic-alkalosis|metabolic alkalosis]] or a bicarbonate that started high (as in chronic carbon dioxide retention). Limits: it assumes a starting gap of 12 and a starting bicarbonate of 24, which are not known for the individual; the cut-offs vary between textbooks; and albumin, time and treatment all move it. Treat it as a prompt to look further, never as a diagnosis.`,
        rule: `${APPROX}: delta ratio = (anion gap − 12) ÷ (24 − HCO3); below 0.8 or above 2 suggests a second metabolic process.`,
        refs: ['find.metabolic-acidosis', 'lab.anion-gap', 'lab.bicarbonate'],
      };
    }
  }
  return { data: { available: true, value, corrected, used, cls, deltaRatio: ratio, deltaVerdict }, step, delta };
}

function assessOxygenation(input: AbgInput): { data: AbgInterpretation['oxygenation']; step: AbgStep } {
  const rule = `${APPROX}: PAO2 = FiO2 × (760 − 47) − PaCO2 ÷ 0.8 at sea level; A–a gradient = PAO2 − PaO2, expected up to about age ÷ 4 + 4 mmHg breathing room air.`;
  if (!isNum(input.pao2) || !isNum(input.fio2)) {
    return {
      data: { available: false, roomAir: false, alveolar: null, gradient: null, expectedGradientMax: null, pfRatio: null, berlinBand: 'none', verdict: 'not-available' },
      step: {
        id: 'oxygenation', title: 'Oxygenation',
        finding: 'Not calculated: PaO2 and the inspired oxygen fraction were not both given.',
        explanation: 'A [[lab.pao2|PaO2]] cannot be interpreted without the inspired oxygen fraction (or the device and flow) that the patient was breathing when the sample was drawn.',
        rule, refs: ['lab.pao2', 'phys.gas-diffusion'],
      },
    };
  }
  const { pao2, fio2, paco2 } = input;
  const alveolar = alveolarPo2(fio2, paco2);
  const gradient = alveolar - pao2;
  const roomAir = fio2 <= C.roomAirFio2 + 0.005;
  const expectedMax = expectedAaGradientMax(input.age);
  const pfRatio = pao2 / fio2;
  const band = berlinBandOf(pfRatio);
  const low = pao2 < R.pao2.low - EPS;
  const wide = gradient > expectedMax + EPS;

  let verdict: OxygenVerdict;
  if (gradient < -C.aaNegativeTolerance - EPS) verdict = 'implausible';
  else if (roomAir) verdict = low ? (wide ? 'hypoxemia-wide-gradient' : 'hypoxemia-normal-gradient') : wide ? 'wide-gradient-normal-pao2' : 'normal';
  else verdict = pfRatio <= C.pfImpaired + EPS ? 'impaired-on-oxygen' : 'adequate-on-oxygen';

  const equation = `Alveolar gas equation: PAO2 = ${n(fio2, 2)} × 713 − ${n(paco2)} ÷ 0.8 = ${n(alveolar)} mmHg, so the A–a gradient is ${n(alveolar)} − ${n(pao2)} = ${n(gradient)} mmHg.`;
  const expectedText = isNum(input.age)
    ? `For age ${n(input.age, 0)} the expected upper limit breathing room air is about ${n(input.age, 0)} ÷ 4 + 4 = ${n(expectedMax)} mmHg.`
    : 'Age was not given, so the trainer uses about 15 mmHg, the upper end for a young adult breathing room air.';
  const bandText = band === 'none'
    ? ''
    : ` A ratio of ${n(pfRatio, 0)} lies in the ${band} band (${band === 'mild' ? '200–300' : band === 'moderate' ? '100–200' : '100 or below'}) of the Berlin definition's oxygenation bands, which also require the other criteria (timing, imaging, cause and ventilator support) before [[cond.ards|acute respiratory distress syndrome]] can be named.`;
  const pfText = `PaO2/FiO2 ratio: ${n(pao2)} ÷ ${n(fio2, 2)} = ${n(pfRatio, 0)} (roughly 400–500 in healthy lungs).${bandText}`;

  let meaning: string;
  if (verdict === 'implausible') {
    meaning = 'The PaO2 is higher than the calculated alveolar oxygen pressure, which cannot happen: oxygen moves from the air sacs to the blood, never the other way. Check the recorded inspired oxygen fraction, and consider an air bubble in the syringe.';
  } else if (verdict === 'hypoxemia-wide-gradient') {
    meaning = 'The PaO2 is low and the gradient is wider than expected: oxygen is reaching the air sacs but not the blood. That is a lung problem: [[phys.vq-matching|ventilation–perfusion mismatch]] (most common), [[phys.shunt|shunt]] or, less often, impaired diffusion.';
  } else if (verdict === 'hypoxemia-normal-gradient') {
    meaning = paco2 > R.paco2.high + EPS
      ? 'The PaO2 is low but the gradient is normal: the lungs are passing on whatever oxygen reaches them. The high PaCO2 shows the cause, under-breathing ([[find.hypercapnia|hypoventilation]]): carbon dioxide builds up in the air sacs and leaves less room for oxygen.'
      : 'The PaO2 is low but the gradient is within the expected range for age: the lungs are passing on the oxygen that reaches them. Think of low inspired oxygen (altitude) and of the normal fall in PaO2 with age.';
  } else if (verdict === 'wide-gradient-normal-pao2') {
    meaning = 'The PaO2 is inside its interval only because the patient is over-breathing: a low PaCO2 leaves more room for oxygen in the air sacs. The widened gradient shows that gas exchange is abnormal all the same, so a PaO2 in range does not rule out lung or pulmonary vascular disease.';
  } else if (verdict === 'normal') {
    meaning = 'The PaO2 and the gradient are both as expected: the lungs are moving oxygen into blood normally. PaO2 is the pressure of dissolved oxygen only; it says nothing about how much oxygen [[phys.oxygen-transport|hemoglobin is carrying]].';
  } else if (verdict === 'impaired-on-oxygen') {
    meaning = 'On extra oxygen a PaO2 that looks acceptable can hide badly impaired gas exchange, so compare it with the inspired fraction. The A–a gradient normally widens as FiO2 rises, so the age rule is not applied here.';
  } else {
    meaning = 'On extra oxygen the PaO2 must be compared with the inspired fraction. The A–a gradient normally widens as FiO2 rises, so the age rule is not applied here; a ratio between 300 and 400 is still lower than healthy lungs give.';
  }

  const finding = roomAir
    ? `PAO2 ${n(alveolar)} mmHg, A–a gradient ${n(gradient)} mmHg (expected up to about ${n(expectedMax)}). ${OXYGEN_LABEL[verdict]}.`
    : `PaO2/FiO2 ratio ${n(pfRatio, 0)}; PAO2 ${n(alveolar)} mmHg, A–a gradient ${n(gradient)} mmHg. ${OXYGEN_LABEL[verdict]}.`;
  return {
    data: { available: true, roomAir, alveolar, gradient, expectedGradientMax: expectedMax, pfRatio, berlinBand: band, verdict },
    step: {
      id: 'oxygenation', title: 'Oxygenation',
      finding,
      explanation: `${equation} ${roomAir ? expectedText : ''} ${meaning} ${pfText} These numbers assume sea level and a respiratory quotient of 0.8.`.replace(/\s+/g, ' ').trim(),
      rule,
      refs: verdict === 'hypoxemia-normal-gradient'
        ? ['phys.gas-diffusion', 'find.hypoxemia', 'find.hypercapnia', 'lab.pao2']
        : verdict === 'normal'
          ? ['phys.gas-diffusion', 'lab.pao2', 'phys.oxygen-transport']
          : ['phys.gas-diffusion', 'find.hypoxemia', 'phys.vq-matching', 'phys.shunt', 'lab.pao2'],
    },
  };
}

function categoryOf(
  consistent: boolean, primary: PrimaryDisorder, verdict: CompensationVerdict, gap: GapClass, paco2: number,
): AbgCategory {
  if (!consistent) return 'sample-error';
  if (primary === 'normal') return 'normal';
  if (primary === 'borderline') return 'borderline';
  if (primary === 'mixed-acidosis' || primary === 'mixed-alkalosis') return 'mixed';
  if (verdict === 'opposing-mixed' || verdict.indexOf('added-') === 0) return 'mixed';
  if (primary === 'metabolic-acidosis') return gap === 'high' ? 'high-gap-metabolic-acidosis' : gap === 'not-available' ? 'metabolic-acidosis-gap-unknown' : 'normal-gap-metabolic-acidosis';
  // a raised gap behind another primary disorder is a second, metabolic process
  if (gap === 'high') return 'mixed';
  if (primary === 'metabolic-alkalosis' || (primary === 'compensated-or-mixed' && verdict === 'appropriate')) return 'metabolic-alkalosis';
  const acidosis = primary === 'respiratory-acidosis' || (primary === 'compensated-or-mixed' && paco2 > C.normalPaco2);
  if (acidosis) return verdict === 'acute' ? 'acute-respiratory-acidosis' : verdict === 'chronic' ? 'chronic-respiratory-acidosis' : 'acute-on-chronic-respiratory-acidosis';
  return verdict === 'acute' ? 'acute-respiratory-alkalosis' : verdict === 'chronic' ? 'chronic-respiratory-alkalosis' : 'subacute-respiratory-alkalosis';
}

/**
 * The whole interpretation, step by step. Values outside ABG_LIMITS are clamped first. Every step is computed even
 * when the numbers do not fit together, but the summary and the category then say so and nothing else.
 */
export function interpretAbg(raw: AbgInput): AbgInterpretation {
  const input = clampAbgInput(raw);
  const { ph, paco2, hco3 } = input;

  // 1. internal consistency
  const consistency = checkConsistency(ph, paco2, hco3);
  const consistencyStep: AbgStep = {
    id: 'consistency', title: 'Do the numbers fit together?',
    finding: consistency.consistent
      ? `Yes: the calculated pH is ${n(consistency.expectedPh, 2, true)}, within 0.03 of the reported ${n(ph, 2, true)}.`
      : `No: the numbers do not fit together. The calculated pH is ${n(consistency.expectedPh, 2, true)}; the reported pH is ${n(ph, 2, true)}.`,
    explanation: `pH, PaCO2 and bicarbonate are tied together by the Henderson–Hasselbalch relation ([[phys.acid-base-balance|acid–base balance]]), so any two fix the third. Bedside check: hydrogen ion ≈ 24 × ${n(paco2)} ÷ ${n(hco3)} = ${n(consistency.hPlus)} nmol/L (40 nmol/L is pH 7.40); the full equation gives pH ${n(consistency.expectedPh, 2, true)}. ${consistency.consistent
      ? 'The reported pH agrees, so the three values can be interpreted together.'
      : 'The reported pH is more than 0.03 away. The likeliest reasons are a transcription error, values taken from different samples (for example a bicarbonate from an earlier venous panel), or a sampling problem. Do not interpret these numbers: check the report and repeat the sample ([[proc.arterial-blood-gas-sampling|sampling technique]]).'}`,
    rule: `${APPROX}: [H+] in nmol/L ≈ 24 × PaCO2 ÷ HCO3; pH = 6.1 + log10( HCO3 ÷ (0.03 × PaCO2) ); a difference above 0.03 pH units is flagged.`,
    refs: consistency.consistent ? ['phys.acid-base-balance', 'panel.abg'] : ['phys.acid-base-balance', 'proc.arterial-blood-gas-sampling', 'panel.abg'],
  };

  // 2. pH
  const phStatus = classifyPh(ph);
  const phStep: AbgStep = {
    id: 'ph', title: 'pH: acidemia, alkalemia or normal?',
    finding: `pH ${n(ph, 2, true)}: ${PH_STATUS_LABEL[phStatus]}.`,
    explanation: phStatus === 'normal'
      ? 'The [[lab.ph|pH]] is inside the illustrative interval of 7.35–7.45. That does not prove there is no disorder: two processes can cancel each other, so the PaCO2 and the bicarbonate still have to be read.'
      : phStatus === 'acidemia'
        ? 'A [[lab.ph|pH]] below 7.35 is acidemia. The word describes the blood; "acidosis" describes a process pushing it, and more than one can be present. Acidemia comes from too much carbon dioxide or too little bicarbonate.'
        : 'A [[lab.ph|pH]] above 7.45 is alkalemia. The word describes the blood; "alkalosis" describes a process pushing it, and more than one can be present. Alkalemia comes from too little carbon dioxide or too much bicarbonate.',
    rule: `${APPROX}: by convention arterial pH below 7.35 is acidemia and above 7.45 is alkalemia (illustrative interval; each laboratory sets its own).`,
    refs: ['lab.ph', 'phys.acid-base-balance'],
  };

  // 3. primary disorder
  const primary = classifyPrimary(phStatus, paco2, hco3);
  const primaryExplanation: Record<PrimaryDisorder, string> = {
    normal: 'pH, [[lab.paco2|PaCO2]] (35–45 mmHg) and [[lab.bicarbonate|bicarbonate]] (22–26 mEq/L) are all inside their illustrative intervals. Normal numbers still have to fit the patient: a "normal" PaCO2 in someone working hard to breathe can be a warning sign.',
    'respiratory-acidosis': 'The pH is low and the [[lab.paco2|PaCO2]] is above 45 mmHg: carbon dioxide retained by under-breathing explains the acidemia, a [[find.respiratory-acidosis|respiratory acidosis]]. The bicarbonate is not low, so it is not the cause.',
    'respiratory-alkalosis': 'The pH is high and the [[lab.paco2|PaCO2]] is below 35 mmHg: over-breathing explains the alkalemia, a [[find.respiratory-alkalosis|respiratory alkalosis]]. The bicarbonate is not high, so it is not the cause.',
    'metabolic-acidosis': 'The pH is low and the [[lab.bicarbonate|bicarbonate]] is below 22 mEq/L: a [[find.metabolic-acidosis|metabolic acidosis]]. The PaCO2 is not high, so the lungs are not the cause; the next step asks whether they are responding as expected.',
    'metabolic-alkalosis': 'The pH is high and the [[lab.bicarbonate|bicarbonate]] is above 26 mEq/L: a [[find.metabolic-alkalosis|metabolic alkalosis]]. The PaCO2 is not low, so over-breathing is not the cause.',
    'mixed-acidosis': 'The pH is low, the [[lab.paco2|PaCO2]] is high and the [[lab.bicarbonate|bicarbonate]] is low. Each alone would lower the pH, so both are primary: a [[find.respiratory-acidosis|respiratory acidosis]] and a [[find.metabolic-acidosis|metabolic acidosis]] at once.',
    'mixed-alkalosis': 'The pH is high, the [[lab.paco2|PaCO2]] is low and the [[lab.bicarbonate|bicarbonate]] is high. Each alone would raise the pH, so both are primary: a [[find.respiratory-alkalosis|respiratory alkalosis]] and a [[find.metabolic-alkalosis|metabolic alkalosis]] at once.',
    'compensated-or-mixed': 'The pH is normal, yet the [[lab.paco2|PaCO2]] and the [[lab.bicarbonate|bicarbonate]] are both abnormal, in the same direction. Said plainly, there are two possibilities: one long-standing disorder that has been fully compensated, or two disorders pulling in opposite directions (a mixed disorder). Compensation rarely returns the pH all the way to normal, so the next step tests which fits.',
    borderline: 'The pH, PaCO2 and bicarbonate do not single out one disorder: at most one value lies just outside its illustrative interval. Values this close to the limits are within analytical and biological variation; read them with the patient and with earlier results.',
  };
  const primaryRefs: Record<PrimaryDisorder, string[]> = {
    normal: ['panel.abg', 'lab.paco2', 'lab.bicarbonate'],
    'respiratory-acidosis': ['find.respiratory-acidosis', 'find.hypercapnia', 'lab.paco2'],
    'respiratory-alkalosis': ['find.respiratory-alkalosis', 'lab.paco2'],
    'metabolic-acidosis': ['find.metabolic-acidosis', 'lab.bicarbonate'],
    'metabolic-alkalosis': ['find.metabolic-alkalosis', 'lab.bicarbonate'],
    'mixed-acidosis': ['find.respiratory-acidosis', 'find.metabolic-acidosis'],
    'mixed-alkalosis': ['find.respiratory-alkalosis', 'find.metabolic-alkalosis'],
    'compensated-or-mixed': ['phys.respiratory-compensation', 'lab.paco2', 'lab.bicarbonate'],
    borderline: ['panel.abg', 'lab.ph'],
  };
  const primaryStep: AbgStep = {
    id: 'primary', title: 'Primary disorder',
    finding: `PaCO2 ${n(paco2)} mmHg, HCO3 ${n(hco3)} mEq/L: ${lowerFirst(PRIMARY_LABEL[primary])}.`,
    explanation: primaryExplanation[primary],
    rule: `${APPROX}: the primary disorder is the value (PaCO2 35–45 mmHg, HCO3 22–26 mEq/L) whose change explains the direction of the pH.`,
    refs: primaryRefs[primary],
  };

  // 4. compensation
  const comp = assessCompensation(primary, paco2, hco3);
  const compensationStep: AbgStep = { id: 'compensation', title: 'Expected compensation', finding: comp.finding, explanation: comp.explanation, rule: comp.rule, refs: comp.refs };

  // 5. anion gap (and the optional delta ratio)
  const acidosisPresent = primary === 'metabolic-acidosis' || primary === 'mixed-acidosis' || comp.verdict === 'added-metabolic-acidosis'
    || (comp.verdict === 'opposing-mixed' && paco2 < C.normalPaco2);
  const gap = assessGap(input, acidosisPresent);

  // 6. oxygenation
  const oxy = assessOxygenation(input);

  const category = categoryOf(consistency.consistent, primary, comp.verdict, gap.data.cls, paco2);
  const steps: AbgStep[] = [consistencyStep, phStep, primaryStep, compensationStep, gap.step];
  if (gap.delta) steps.push(gap.delta);
  steps.push(oxy.step);

  let summary: string;
  if (!consistency.consistent) {
    summary = 'The pH, PaCO2 and bicarbonate do not fit together: check for a transcription or sampling error before interpreting anything.';
  } else {
    const parts: string[] = [CATEGORY_LABEL[category]];
    if (category === 'mixed') {
      parts.push(primary === 'mixed-acidosis' || primary === 'mixed-alkalosis' || primary === 'compensated-or-mixed'
        ? lowerFirst(COMPENSATION_LABEL[comp.verdict])
        : `${lowerFirst(PRIMARY_LABEL[primary])}, ${comp.verdict.indexOf('added-') === 0 ? lowerFirst(COMPENSATION_LABEL[comp.verdict]) : 'with a raised anion gap pointing to a hidden metabolic acidosis'}`);
    }
    if (gap.data.available && category !== 'high-gap-metabolic-acidosis' && category !== 'normal-gap-metabolic-acidosis') parts.push(lowerFirst(GAP_LABEL[gap.data.cls]));
    if (oxy.data.available) parts.push(lowerFirst(OXYGEN_LABEL[oxy.data.verdict]));
    summary = parts.join('; ') + '.';
  }

  return {
    input,
    consistency,
    phStatus,
    primary,
    compensation: { verdict: comp.verdict, quantity: comp.quantity, expectedLow: comp.expectedLow, expectedHigh: comp.expectedHigh, measured: comp.measured },
    gap: gap.data,
    oxygenation: oxy.data,
    category,
    steps,
    summary,
  };
}

/** The step of an interpretation by id (the delta-ratio step exists only for a high gap with a lowered bicarbonate) */
export function stepOf(interp: AbgInterpretation, id: AbgStepId): AbgStep | undefined {
  for (let i = 0; i < interp.steps.length; i++) if (interp.steps[i].id === id) return interp.steps[i];
  return undefined;
}

// ───────────────────────────── practice questions (built from the engine, never typed by hand) ─────────────────────────────

export interface AbgOption { value: string; label: string }
export interface AbgQuestion {
  /** the engine step that explains the answer */
  stepId: AbgStepId;
  prompt: string;
  options: AbgOption[];
  /** the engine's answer: always one of the options */
  answer: string;
}

function opts<T extends string>(values: T[], labels: Record<T, string>): AbgOption[] {
  return values.map((v) => ({ value: v, label: labels[v] }));
}

const PRIMARY_CHOICES: PrimaryDisorder[] = [
  'normal', 'respiratory-acidosis', 'respiratory-alkalosis', 'metabolic-acidosis', 'metabolic-alkalosis',
  'mixed-acidosis', 'mixed-alkalosis', 'compensated-or-mixed',
];

function compensationChoices(primary: PrimaryDisorder): CompensationVerdict[] {
  switch (primary) {
    case 'metabolic-acidosis':
    case 'metabolic-alkalosis':
      return ['appropriate', 'added-respiratory-acidosis', 'added-respiratory-alkalosis'];
    case 'respiratory-acidosis':
    case 'respiratory-alkalosis':
      return ['acute', 'acute-on-chronic', 'chronic', 'added-metabolic-acidosis', 'added-metabolic-alkalosis'];
    case 'mixed-acidosis':
    case 'mixed-alkalosis':
      return ['appropriate', 'both-primary', 'chronic'];
    case 'compensated-or-mixed':
      return ['chronic', 'appropriate', 'opposing-mixed'];
    default:
      return [];
  }
}

/**
 * The questions a learner is asked about a gas, in order, with the engine's answers. When the numbers do not fit
 * together the interpretation stops after the first question, as it would at the bedside.
 */
export function buildAbgQuestions(interp: AbgInterpretation): AbgQuestion[] {
  const out: AbgQuestion[] = [{
    stepId: 'consistency',
    prompt: 'First check: do the pH, PaCO2 and bicarbonate fit together?',
    options: [
      { value: 'consistent', label: 'Yes, they fit (within about 0.03 pH units)' },
      { value: 'inconsistent', label: 'No, the numbers do not fit together' },
    ],
    answer: interp.consistency.consistent ? 'consistent' : 'inconsistent',
  }];
  if (!interp.consistency.consistent) return out;

  out.push({
    stepId: 'ph', prompt: 'What does the pH show?',
    options: opts<PhStatus>(['acidemia', 'normal', 'alkalemia'], PH_STATUS_LABEL), answer: interp.phStatus,
  });

  const primaryChoices = PRIMARY_CHOICES.slice();
  if (primaryChoices.indexOf(interp.primary) < 0) primaryChoices.push(interp.primary);
  out.push({
    stepId: 'primary', prompt: 'What is the primary disorder?',
    options: opts<PrimaryDisorder>(primaryChoices, PRIMARY_LABEL), answer: interp.primary,
  });

  const compChoices = compensationChoices(interp.primary);
  if (compChoices.length) {
    if (compChoices.indexOf(interp.compensation.verdict) < 0) compChoices.push(interp.compensation.verdict);
    out.push({
      stepId: 'compensation',
      prompt: interp.compensation.quantity === 'paco2' ? 'Is the PaCO2 what the compensation rule predicts?' : 'What does the compensation rule say about the bicarbonate?',
      options: opts<CompensationVerdict>(compChoices, COMPENSATION_LABEL), answer: interp.compensation.verdict,
    });
  }

  if (interp.gap.available) {
    out.push({
      stepId: 'anion-gap',
      prompt: isNum(interp.input.albumin) ? 'Calculate the anion gap and correct it for albumin. Which class is it?' : 'Calculate the anion gap. Which class is it?',
      options: opts<GapClass>(['high', 'normal', 'low'], GAP_LABEL), answer: interp.gap.cls,
    });
  }

  if (interp.oxygenation.available) {
    const choices: OxygenVerdict[] = interp.oxygenation.roomAir
      ? ['normal', 'hypoxemia-wide-gradient', 'hypoxemia-normal-gradient', 'wide-gradient-normal-pao2']
      : ['adequate-on-oxygen', 'impaired-on-oxygen'];
    if (choices.indexOf(interp.oxygenation.verdict) < 0) choices.push(interp.oxygenation.verdict);
    out.push({
      stepId: 'oxygenation',
      prompt: interp.oxygenation.roomAir ? 'Work out the A–a gradient. What does the oxygenation show?' : 'The patient is on extra oxygen. What does the PaO2/FiO2 ratio show?',
      options: opts<OxygenVerdict>(choices, OXYGEN_LABEL), answer: interp.oxygenation.verdict,
    });
  }
  return out;
}

// ───────────────────────────── authored teaching cases ─────────────────────────────

/** What a case is there to teach, besides its acid–base category (used for the coverage test and the case list) */
export type AbgTheme =
  | 'normal' | 'opioid-hypoventilation' | 'neuromuscular-hypoventilation' | 'copd' | 'anxiety-pain' | 'early-asthma'
  | 'pulmonary-embolism' | 'pneumonia' | 'ketoacidosis' | 'lactic-acidosis' | 'toxic-alcohol' | 'albumin-correction'
  | 'diarrhea' | 'vomiting' | 'diuretics' | 'salicylate' | 'cardiac-arrest' | 'copd-on-diuretics'
  | 'warning-normal-paco2' | 'carbon-monoxide' | 'wide-gradient' | 'normal-gradient-hypoventilation'
  | 'sample-error' | 'pregnancy' | 'delta-ratio' | 'failing-compensation';

export interface AbgCase {
  id: string;
  title: string;
  /** a short synthetic vignette (no real patient) */
  vignette: string;
  values: AbgInput;
  /** the author's intended category; a test checks the engine files the values under the same one */
  category: AbgCategory;
  themes: AbgTheme[];
  /** shown after the last question; may contain [[id|label]] links */
  teachingPoint: string;
  refs: string[];
  /** true only for the case whose numbers are meant not to fit together */
  inconsistent?: boolean;
}

const RA = C.roomAirFio2;

/**
 * Synthetic adult teaching cases. Every pH is the Henderson–Hasselbalch value of its PaCO2 and bicarbonate rounded to
 * two decimals (except the declared sample-error case). Answers are never stored: `caseAnswers` asks the engine.
 */
export const ABG_CASES: AbgCase[] = [
  {
    id: 'abg-normal-baseline', title: 'Pre-operative baseline',
    vignette: 'A 28-year-old with no medical problems has an arterial sample drawn as part of a research study. Breathing is quiet and unlabored, breathing room air at sea level.',
    values: { ph: 7.4, paco2: 40, hco3: 24, pao2: 95, fio2: RA, na: 140, cl: 104, albumin: 4.2, age: 28 },
    category: 'normal', themes: ['normal'],
    teachingPoint: 'Learn the normal picture first: a bicarbonate-to-carbon-dioxide ratio of 20 to 1 gives a pH of 7.40 ([[phys.acid-base-balance|acid–base balance]]). Run every gas through the same steps, even a normal one.',
    refs: ['panel.abg', 'phys.acid-base-balance', 'lab.ph', 'lab.paco2', 'lab.bicarbonate'],
  },
  {
    id: 'abg-opioid-hypoventilation', title: 'Drowsy with slow breathing',
    vignette: 'A 34-year-old is found drowsy with pinpoint pupils and a breathing rate of 6 per minute. The sample is drawn breathing room air, before any treatment.',
    values: { ph: 7.21, paco2: 70, hco3: 27, pao2: 52, fio2: RA, age: 34 },
    category: 'acute-respiratory-acidosis', themes: ['opioid-hypoventilation', 'normal-gradient-hypoventilation'],
    teachingPoint: 'In [[cond.opioid-respiratory-depression|opioid respiratory depression]] the lungs are normal but under-used: the PaCO2 is high, the bicarbonate has barely moved (acute), and the oxygen is low with a normal A–a gradient. Support of breathing comes first; the page explains the approach.',
    refs: ['cond.opioid-respiratory-depression', 'find.respiratory-acidosis', 'find.hypercapnia', 'cond.hypercapnic-respiratory-failure', 'phys.gas-diffusion'],
  },
  {
    id: 'abg-neuromuscular-weakness', title: 'Progressive weakness',
    vignette: 'A 52-year-old with several days of worsening limb weakness now has a weak cough and shallow breathing. The sample is drawn on 30 percent oxygen.',
    values: { ph: 7.27, paco2: 58, hco3: 26, pao2: 110, fio2: 0.3, age: 52 },
    category: 'acute-respiratory-acidosis', themes: ['neuromuscular-hypoventilation'],
    teachingPoint: 'Weak breathing muscles cause [[cond.hypercapnic-respiratory-failure|hypercapnic respiratory failure]] with healthy lungs. Extra oxygen corrects the PaO2 easily and hides the problem; only the PaCO2 shows that ventilation is failing.',
    refs: ['cond.hypercapnic-respiratory-failure', 'find.respiratory-acidosis', 'find.hypercapnia', 'phys.ventilation'],
  },
  {
    id: 'abg-copd-chronic', title: 'Stable clinic visit',
    vignette: 'A 68-year-old with long-standing chronic obstructive pulmonary disease feels at their usual baseline at a clinic visit. The sample is drawn breathing room air.',
    values: { ph: 7.34, paco2: 60, hco3: 31, pao2: 50, fio2: RA, na: 139, cl: 97, albumin: 4, age: 68 },
    category: 'chronic-respiratory-acidosis', themes: ['copd'],
    teachingPoint: 'In stable [[cond.copd|COPD]] with carbon dioxide retention the kidneys have had time to raise the bicarbonate, so the pH is close to normal despite a PaCO2 of 60 mmHg. A high bicarbonate on a routine panel can be the first clue to chronic retention.',
    refs: ['cond.copd', 'find.respiratory-acidosis', 'find.hypercapnia', 'phys.respiratory-compensation', 'lab.bicarbonate'],
  },
  {
    id: 'abg-copd-exacerbation', title: 'Worse over two days',
    vignette: 'A 71-year-old with chronic obstructive pulmonary disease and known carbon dioxide retention has had two days of worsening breathlessness and is now sleepy. The sample is drawn on 28 percent oxygen.',
    values: { ph: 7.25, paco2: 80, hco3: 34, pao2: 62, fio2: 0.28, age: 71 },
    category: 'acute-on-chronic-respiratory-acidosis', themes: ['copd'],
    teachingPoint: 'The bicarbonate is higher than an acute rise in PaCO2 explains and lower than full chronic compensation predicts: a new rise on top of long-standing retention. In a [[cond.copd|COPD]] flare-up the falling pH, more than the PaCO2 itself, shows how much is new.',
    refs: ['cond.copd', 'cond.hypercapnic-respiratory-failure', 'find.respiratory-acidosis', 'phys.respiratory-compensation', 'cpap-niv'],
  },
  {
    id: 'abg-anxiety-pain', title: 'Severe pain and fast breathing',
    vignette: 'A 24-year-old with a painful wrist fracture is frightened, breathing 30 times a minute, and reports tingling around the mouth and in the fingers. The sample is drawn breathing room air.',
    values: { ph: 7.51, paco2: 28, hco3: 21.5, pao2: 108, fio2: RA, age: 24 },
    category: 'acute-respiratory-alkalosis', themes: ['anxiety-pain'],
    teachingPoint: 'Pain and anxiety can cause an acute [[find.respiratory-alkalosis|respiratory alkalosis]]; the tingling comes from a lower ionized calcium. The normal A–a gradient is what makes a lung cause less likely. Anxiety is a diagnosis reached after the dangerous causes of fast breathing have been considered.',
    refs: ['find.respiratory-alkalosis', 'find.tachypnea', 'lab.paco2', 'lab.ionized-calcium'],
  },
  {
    id: 'abg-early-asthma', title: 'Wheeze for three hours',
    vignette: 'A 22-year-old with asthma has had three hours of wheeze and chest tightness and is speaking in short sentences. The sample is drawn breathing room air.',
    values: { ph: 7.48, paco2: 31, hco3: 22.5, pao2: 72, fio2: RA, age: 22 },
    category: 'acute-respiratory-alkalosis', themes: ['early-asthma', 'wide-gradient'],
    teachingPoint: 'Early in an [[cond.asthma|asthma]] attack the patient over-breathes, so the expected PaCO2 is low. The low PaO2 with a widened A–a gradient reflects [[phys.vq-matching|ventilation–perfusion mismatch]] behind narrowed airways.',
    refs: ['cond.asthma', 'find.respiratory-alkalosis', 'find.wheeze', 'phys.vq-matching', 'find.hypoxemia'],
  },
  {
    id: 'abg-pulmonary-embolism', title: 'Sudden breathlessness after a long flight',
    vignette: 'A 35-year-old develops sudden breathlessness and sharp chest pain two days after a long flight. The chest sounds clear. The sample is drawn breathing room air.',
    values: { ph: 7.49, paco2: 30, hco3: 22, pao2: 82, fio2: RA, age: 35 },
    category: 'acute-respiratory-alkalosis', themes: ['pulmonary-embolism', 'wide-gradient'],
    teachingPoint: 'The PaO2 is inside its interval, but only because of over-breathing: the A–a gradient is clearly widened. A blood gas can neither confirm nor exclude a [[pulmonary-embolism]]; a widened gradient with clear lungs is one reason to think of it.',
    refs: ['pulmonary-embolism', 'find.respiratory-alkalosis', 'phys.gas-diffusion', 'phys.dead-space', 'find.dyspnea'],
  },
  {
    id: 'abg-pneumonia', title: 'Fever and productive cough',
    vignette: 'A 60-year-old has three days of fever, productive cough and breathlessness, with crackles at the right base. The sample is drawn breathing room air.',
    values: { ph: 7.46, paco2: 33, hco3: 22.5, pao2: 54, fio2: RA, age: 60 },
    category: 'acute-respiratory-alkalosis', themes: ['pneumonia', 'wide-gradient'],
    teachingPoint: 'In [[cond.pneumonia|pneumonia]] blood flows past air sacs filled with fluid: the PaO2 is low with a wide A–a gradient, and the low oxygen drives the over-breathing. Compare this with the opioid case, where the PaO2 is just as low but the gradient is normal.',
    refs: ['cond.pneumonia', 'cond.hypoxemic-respiratory-failure', 'find.hypoxemia', 'phys.shunt', 'phys.vq-matching'],
  },
  {
    id: 'abg-ketoacidosis', title: 'Thirst, vomiting and deep breathing',
    vignette: 'A 23-year-old with type 1 diabetes has two days of thirst, passing urine often and abdominal pain, and is now breathing deeply and fast. Glucose and ketones are high. The sample is drawn breathing room air.',
    values: { ph: 7.23, paco2: 20, hco3: 8, pao2: 116, fio2: RA, na: 134, cl: 98, albumin: 4.2, age: 23 },
    category: 'high-gap-metabolic-acidosis', themes: ['ketoacidosis'],
    teachingPoint: 'Ketoacids ([[lab.ketones|ketones]]) lower the bicarbonate and raise the anion gap. The deep, fast [[find.kussmaul-breathing|Kussmaul breathing]] is the compensation, and Winters\' formula shows it is doing exactly what is expected.',
    refs: ['find.metabolic-acidosis', 'lab.ketones', 'lab.glucose', 'lab.anion-gap', 'find.kussmaul-breathing'],
  },
  {
    id: 'abg-lactic-acidosis-shock', title: 'Low blood pressure and fever',
    vignette: 'A 66-year-old with a urinary infection is confused, feverish and has a low blood pressure with cool, mottled skin. Lactate is high. The sample is drawn on 40 percent oxygen.',
    values: { ph: 7.29, paco2: 26, hco3: 12, pao2: 90, fio2: 0.4, na: 138, cl: 102, albumin: 2.4, age: 66 },
    category: 'high-gap-metabolic-acidosis', themes: ['lactic-acidosis'],
    teachingPoint: 'In shock, tissues that receive too little oxygen make [[lab.lactate|lactate]], a high-gap acidosis. The low albumin of acute illness hides part of the gap, so correct for it. The PaO2 of 90 mmHg looks acceptable until it is compared with the inspired oxygen.',
    refs: ['lab.lactate', 'find.metabolic-acidosis', 'lab.anion-gap', 'lab.albumin', 'phys.oxygen-transport'],
  },
  {
    id: 'abg-toxic-alcohol', title: 'Unexplained severe acidosis',
    vignette: 'A 45-year-old is brought in confused, with blurred vision and deep, fast breathing. A container of windshield washer fluid was found nearby. Glucose, ketones and lactate do not explain the picture.',
    values: { ph: 7.17, paco2: 17, hco3: 6, na: 141, cl: 103, albumin: 4.3, age: 45 },
    category: 'high-gap-metabolic-acidosis', themes: ['toxic-alcohol'],
    teachingPoint: 'A very high anion gap that ketones and lactate do not explain should bring poisons to mind. Methanol and ethylene glycol are suggested by a raised osmolar gap ([[lab.osmolality|osmolality]]) and confirmed by [[lab.toxic-alcohols|toxic alcohol levels]], which often take time; a poison center guides care.',
    refs: ['lab.toxic-alcohols', 'lab.osmolality', 'lab.anion-gap', 'find.metabolic-acidosis', 'find.kussmaul-breathing'],
  },
  {
    id: 'abg-hidden-gap-low-albumin', title: 'A gap that looks normal',
    vignette: 'A 58-year-old with advanced liver disease and a very low albumin is admitted with an abdominal infection and a fast pulse. Lactate is high. Electrolytes are from the same draw as the gas.',
    values: { ph: 7.33, paco2: 33.5, hco3: 17, na: 137, cl: 108, albumin: 1.6, age: 58 },
    category: 'high-gap-metabolic-acidosis', themes: ['albumin-correction', 'lactic-acidosis'],
    teachingPoint: 'The uncorrected gap is 12 mEq/L and looks normal. [[lab.albumin|Albumin]] is the main unmeasured anion, so when it is low the gap must be corrected: here that reveals a high-gap acidosis that would otherwise be missed.',
    refs: ['lab.albumin', 'lab.anion-gap', 'lab.lactate', 'find.metabolic-acidosis'],
  },
  {
    id: 'abg-diarrhea', title: 'Four days of watery diarrhea',
    vignette: 'A 39-year-old has had four days of profuse watery diarrhea after travel, with a dry mouth and dizziness on standing. Electrolytes are from the same draw as the gas.',
    values: { ph: 7.31, paco2: 29, hco3: 14, na: 136, cl: 112, albumin: 4.1, age: 39 },
    category: 'normal-gap-metabolic-acidosis', themes: ['diarrhea'],
    teachingPoint: 'Bowel fluid is rich in bicarbonate. When it is lost, chloride rises to take its place, so the gap stays normal: a normal-gap (hyperchloremic) [[find.metabolic-acidosis|metabolic acidosis]].',
    refs: ['find.metabolic-acidosis', 'lab.anion-gap', 'lab.chloride', 'lab.bicarbonate', 'lab.potassium'],
  },
  {
    id: 'abg-vomiting', title: 'Three days of vomiting',
    vignette: 'A 31-year-old has vomited repeatedly for three days and can keep nothing down. They are lightheaded with muscle cramps. Electrolytes are from the same draw as the gas.',
    values: { ph: 7.5, paco2: 48, hco3: 36, na: 138, cl: 91, albumin: 4.4, age: 31 },
    category: 'metabolic-alkalosis', themes: ['vomiting'],
    teachingPoint: 'Vomiting loses stomach acid and chloride, and the loss of fluid makes the kidneys hold on to bicarbonate: a [[find.metabolic-alkalosis|metabolic alkalosis]] with a low chloride. Breathing slows slightly, which is why the PaCO2 is a little high: that is compensation, not lung disease.',
    refs: ['find.metabolic-alkalosis', 'lab.chloride', 'lab.bicarbonate', 'lab.potassium', 'phys.respiratory-compensation'],
  },
  {
    id: 'abg-diuretics', title: 'Recently increased water tablets',
    vignette: 'A 74-year-old with heart failure had the loop diuretic dose increased two weeks ago and now reports weakness and leg cramps. Potassium is low. Electrolytes are from the same draw as the gas.',
    values: { ph: 7.47, paco2: 46, hco3: 32, na: 136, cl: 94, albumin: 3.9, age: 74 },
    category: 'metabolic-alkalosis', themes: ['diuretics'],
    teachingPoint: 'Loop diuretics such as [[furosemide]] make the kidneys lose chloride, potassium and acid, a common cause of [[find.metabolic-alkalosis|metabolic alkalosis]]. A low [[lab.potassium|potassium]] both results from the alkalosis and keeps it going.',
    refs: ['find.metabolic-alkalosis', 'furosemide', 'lab.potassium', 'lab.chloride', 'lab.bicarbonate'],
  },
  {
    id: 'abg-salicylate', title: 'Ringing in the ears',
    vignette: 'A 27-year-old took a large number of aspirin tablets several hours ago. They report ringing in the ears, are sweating and nauseated, and are breathing fast and deeply.',
    values: { ph: 7.32, paco2: 20, hco3: 10, na: 140, cl: 104, albumin: 4.2, age: 27 },
    category: 'mixed', themes: ['salicylate'],
    teachingPoint: 'Salicylate does two things at once: it stimulates the breathing center directly (respiratory alkalosis) and causes a high-gap metabolic acidosis. The PaCO2 is lower than Winters\' formula predicts, which is how the second disorder is found. A [[lab.salicylate-level|salicylate level]] and a poison center guide care.',
    refs: ['lab.salicylate-level', 'find.respiratory-alkalosis', 'find.metabolic-acidosis', 'lab.anion-gap', 'phys.respiratory-compensation'],
  },
  {
    id: 'abg-cardiac-arrest', title: 'Just after resuscitation',
    vignette: 'A 59-year-old has a pulse again after several minutes of cardiopulmonary resuscitation for cardiac arrest. The sample is drawn during ventilation with 100 percent oxygen.',
    values: { ph: 6.94, paco2: 62, hco3: 13, pao2: 180, fio2: 1, na: 140, cl: 102, albumin: 3.8, age: 59 },
    category: 'mixed', themes: ['cardiac-arrest'],
    teachingPoint: 'During cardiac arrest nothing clears carbon dioxide and tissues without blood flow make [[lab.lactate|lactate]]: a respiratory and a metabolic acidosis together, with no compensation, so the pH falls very low. Both improve as circulation and ventilation are restored.',
    refs: ['find.respiratory-acidosis', 'find.metabolic-acidosis', 'lab.lactate', 'lab.anion-gap', 'proc.mechanical-ventilation'],
  },
  {
    id: 'abg-copd-on-diuretics', title: 'A pH that looks reassuring',
    vignette: 'A 70-year-old with chronic obstructive pulmonary disease and right-sided heart failure has taken a loop diuretic for months. They are at their usual baseline. Electrolytes are from the same draw as the gas.',
    values: { ph: 7.42, paco2: 60, hco3: 38, na: 138, cl: 90, albumin: 3.8, age: 70 },
    category: 'mixed', themes: ['copd-on-diuretics', 'copd', 'diuretics'],
    teachingPoint: 'A normal pH is not a normal gas. The bicarbonate is higher than chronic compensation for [[cond.copd|COPD]] can explain, and compensation never over-corrects: the diuretic has added a [[find.metabolic-alkalosis|metabolic alkalosis]] to the chronic respiratory acidosis.',
    refs: ['cond.copd', 'furosemide', 'find.respiratory-acidosis', 'find.metabolic-alkalosis', 'phys.respiratory-compensation'],
  },
  {
    id: 'abg-tiring-asthma', title: 'A "normal" gas in severe asthma',
    vignette: 'A 26-year-old has had a severe asthma attack for six hours. They are exhausted, can speak only single words, and the chest has become quiet. The sample is drawn on 40 percent oxygen.',
    values: { ph: 7.38, paco2: 42, hco3: 24, pao2: 68, fio2: 0.4, age: 26 },
    category: 'normal', themes: ['warning-normal-paco2'],
    teachingPoint: 'Every acid–base number is inside its interval, and that is the warning. Someone working this hard to breathe should have a low PaCO2; a "normal" or rising PaCO2 in severe [[cond.asthma|asthma]] means the patient is tiring and ventilation is starting to fail. This needs urgent senior help.',
    refs: ['cond.asthma', 'cond.hypercapnic-respiratory-failure', 'find.accessory-muscle-use', 'lab.paco2', 'find.hypercapnia'],
  },
  {
    id: 'abg-carbon-monoxide', title: 'Headache after a house fire',
    vignette: 'A 41-year-old was rescued from a smoke-filled room and has a headache, nausea and confusion. The pulse oximeter reads 99 percent. The sample is drawn breathing room air.',
    values: { ph: 7.41, paco2: 36, hco3: 22, pao2: 96, fio2: RA, na: 139, cl: 105, albumin: 4.2, age: 41 },
    category: 'normal', themes: ['carbon-monoxide'],
    teachingPoint: 'PaO2 measures only the oxygen dissolved in plasma, so it is normal in [[cond.carbon-monoxide-poisoning|carbon monoxide poisoning]] even when hemoglobin is carrying far too little oxygen; a standard pulse oximeter is fooled as well. Only [[lab.co-oximetry|co-oximetry]] measures carboxyhemoglobin.',
    refs: ['cond.carbon-monoxide-poisoning', 'lab.co-oximetry', 'phys.oxygen-transport', 'proc.pulse-oximetry', 'cond.smoke-inhalation'],
  },
  {
    id: 'abg-sample-error', title: 'A result phoned through',
    vignette: 'A 63-year-old on a medical ward is breathless. The gas result is phoned through and written on a scrap of paper; the bicarbonate is copied from a venous panel taken the day before.',
    values: { ph: 7.48, paco2: 50, hco3: 22 },
    category: 'sample-error', themes: ['sample-error'], inconsistent: true,
    teachingPoint: 'A PaCO2 of 50 mmHg with a bicarbonate of 22 mEq/L gives a pH near 7.27, not 7.48. When the three numbers do not fit together, stop: check the printed report, make sure all values come from one sample, and repeat it if needed ([[proc.arterial-blood-gas-sampling|sampling]]).',
    refs: ['proc.arterial-blood-gas-sampling', 'phys.acid-base-balance', 'panel.abg', 'lab.bicarbonate'],
  },
  {
    id: 'abg-pregnancy', title: 'Third trimester, feeling well',
    vignette: 'A 30-year-old in the third trimester of an uncomplicated pregnancy has a sample drawn before a planned procedure. She feels well and is breathing room air.',
    values: { ph: 7.44, paco2: 30, hco3: 19.5, pao2: 104, fio2: RA, na: 137, cl: 107, albumin: 3.6, age: 30 },
    category: 'chronic-respiratory-alkalosis', themes: ['pregnancy'],
    teachingPoint: 'Pregnancy raises breathing, so a long-standing, compensated [[find.respiratory-alkalosis|respiratory alkalosis]] is the expected finding late in pregnancy. Chronic respiratory alkalosis is the one simple disorder in which the pH can return to the normal range. The adult intervals used here do not apply unchanged in pregnancy.',
    refs: ['find.respiratory-alkalosis', 'phys.respiratory-compensation', 'phys.control-of-breathing', 'lab.paco2'],
  },
  {
    id: 'abg-ketoacidosis-with-vomiting', title: 'Ketoacidosis with days of vomiting',
    vignette: 'A 36-year-old with type 1 diabetes has high glucose and ketones and has vomited many times a day for three days. Electrolytes are from the same draw as the gas.',
    values: { ph: 7.33, paco2: 35, hco3: 18, na: 140, cl: 92, albumin: 4.2, age: 36 },
    category: 'high-gap-metabolic-acidosis', themes: ['delta-ratio', 'ketoacidosis', 'vomiting'],
    teachingPoint: 'The anion gap has risen far more than the bicarbonate has fallen (a delta ratio above 2). The vomiting has added a metabolic alkalosis that props the bicarbonate up, so the pH understates how much ketoacid is present. The delta ratio is an optional, rough check.',
    refs: ['find.metabolic-acidosis', 'find.metabolic-alkalosis', 'lab.ketones', 'lab.anion-gap', 'lab.chloride'],
  },
  {
    id: 'abg-ketoacidosis-tiring', title: 'Ketoacidosis, becoming drowsy',
    vignette: 'A 48-year-old with ketoacidosis was breathing deeply and fast on arrival. Several hours later they are drowsy and the breathing has become shallow. Electrolytes are from the same draw as the gas.',
    values: { ph: 7.12, paco2: 32, hco3: 10, na: 136, cl: 100, albumin: 4, age: 48 },
    category: 'mixed', themes: ['failing-compensation', 'ketoacidosis'],
    teachingPoint: 'A PaCO2 of 32 mmHg is below the reference interval, yet it is far too high for a bicarbonate of 10 mEq/L: Winters\' formula expects about 23 mmHg. A PaCO2 above the predicted range means an added [[find.respiratory-acidosis|respiratory acidosis]]: the patient is tiring or sedated, a danger sign.',
    refs: ['find.metabolic-acidosis', 'find.respiratory-acidosis', 'find.kussmaul-breathing', 'phys.respiratory-compensation', 'lab.ketones'],
  },
];

export interface AbgCaseAnswers {
  consistent: boolean;
  phStatus: PhStatus;
  primary: PrimaryDisorder;
  compensation: CompensationVerdict;
  gap: GapClass;
  oxygenation: OxygenVerdict;
  category: AbgCategory;
}

/** A case's expected answers, computed by the engine from its values */
export function caseAnswers(c: AbgCase): AbgCaseAnswers {
  const i = interpretAbg(c.values);
  return {
    consistent: i.consistency.consistent, phStatus: i.phStatus, primary: i.primary, compensation: i.compensation.verdict,
    gap: i.gap.cls, oxygenation: i.oxygenation.verdict, category: i.category,
  };
}

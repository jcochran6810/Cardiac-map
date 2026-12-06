/**
 * Shared laboratory infrastructure (spec §18.5). One canonical definition per test, used by every module.
 * Synthetic patients only: nothing here is a diagnostic or decision-support tool.
 */
import type { ReviewStatus, SystemId } from '@/platform/registry/types';

export type LabDomain =
  | 'hematology' | 'coagulation' | 'chemistry' | 'blood-gas' | 'renal-urinary' | 'liver-gi' | 'cardiac'
  | 'endocrine-metabolic' | 'inflammation-infection' | 'iron-nutrition-hemolysis' | 'transfusion'
  | 'toxicology-tdm' | 'oncology-immunology' | 'other-specimens';

export type Specimen =
  | 'whole blood (EDTA)' | 'whole blood (heparin)' | 'arterial blood' | 'venous blood' | 'capillary blood'
  | 'serum' | 'plasma (citrate)' | 'plasma (heparin)' | 'plasma (EDTA)' | 'urine (spot)' | 'urine (24 h)'
  | 'CSF' | 'pleural fluid' | 'ascitic fluid' | 'synovial fluid' | 'stool' | 'swab' | 'blood culture bottles' | 'other';

export interface UnitDef {
  /** e.g. 'mg/dL' */
  unit: string;
  system: 'conventional' | 'SI';
}

/**
 * A verified conversion between the conventional (US) and SI unit of one analyte: SI = conventional × factor.
 * Absent when the result is assay-specific and must not be converted (e.g. troponin, units of activity).
 */
export interface UnitConversion {
  conventional: string;
  si: string;
  /** multiply a conventional value by this to get SI */
  factor: number;
  /** where the factor comes from (e.g. molar mass) */
  basis: string;
}

/**
 * An *illustrative* adult reference interval for teaching. Real intervals are set by each laboratory for its assay,
 * method and population — the app says so wherever one is shown. A reference interval is not a diagnostic threshold,
 * a treatment target, a critical value or a decision limit: those are separate fields.
 */
export interface ReferenceInterval {
  /** who it applies to, e.g. 'adult', 'adult female', 'adult male', 'pregnancy (third trimester)' */
  context: string;
  low?: number;
  high?: number;
  unit: string;
  /** e.g. 'arterial', 'fasting', 'at sea level' */
  conditions?: string;
  note?: string;
  sourceIds: string[];
}

export interface DecisionLimit {
  kind: 'diagnostic threshold' | 'treatment target' | 'critical value' | 'decision limit';
  /** what the number means, in words, with its comparator, e.g. "≥ 6.5 % on two tests supports a diagnosis of diabetes" */
  text: string;
  sourceIds: string[];
}

export interface LabTestDefinition {
  /** 'lab.<slug>' */
  id: string;
  name: string;
  /** abbreviations and other names: K, K+, serum potassium */
  aliases: string[];
  domain: LabDomain;
  /** modules that interpret it (hematology-labs always; plus the organ systems it speaks for) */
  systemIds: SystemId[];
  resultType: 'quantitative' | 'qualitative' | 'semi-quantitative' | 'morphology' | 'culture';
  specimens: Specimen[];
  /** one or two plain sentences: what is measured (also the link preview) */
  summary: string;
  /** units it is reported in; quantitative tests name the conventional unit first */
  units: UnitDef[];
  conversion?: UnitConversion;
  /** why no conversion is offered (assay-specific results) */
  noConversionReason?: string;
  intervals: ReferenceInterval[];
  limits?: DecisionLimit[];
  /** why it is ordered */
  indications: string[];
  /** collection and preanalytical factors: tube, order of draw, hemolysis, timing, transport */
  preanalytical: string[];
  /** how a high result arises (mechanisms and differential causes) — text with [[links]] */
  high?: string[];
  /** how a low result arises */
  low?: string[];
  /** for qualitative tests: what a positive / abnormal result can mean */
  abnormal?: string[];
  /** drugs, substances and conditions that falsify the result */
  interferences: string[];
  /** what the test cannot tell you */
  limitations: string[];
  /** reading it in context: age, pregnancy, sex-related physiology, altitude, timing, medications */
  context: string[];
  /** what a change over time means; how fast it can move */
  trends: string[];
  /** canonical ids of conditions, drugs, physiology and other tests it is linked with */
  related: string[];
  sourceIds: string[];
  review: ReviewStatus;
}

export interface LabPanelDefinition {
  /** 'panel.<slug>' */
  id: string;
  name: string;
  aliases: string[];
  summary: string;
  /** lab test ids, in reporting order */
  tests: string[];
  /** calculated values the panel reports (anion gap, eGFR …) with their formula in words */
  calculated?: { name: string; formula: string; caveat: string }[];
  sourceIds: string[];
  review: ReviewStatus;
}

/** Why a value is not a number. Never substitute zero (or anything else) for a missing result. */
export type ResultStatus = 'final' | 'pending' | 'unavailable' | 'rejected';
export type RejectReason = 'hemolyzed' | 'clotted' | 'insufficient volume' | 'mislabeled' | 'wrong tube' | 'contaminated (IV line)' | 'delayed transport';
export type QualityFlag = 'hemolysis' | 'lipemia' | 'icterus' | 'above measuring range' | 'below measuring range' | 'critical' | 'delta check failed';

export interface LabObservation {
  testId: string;
  /** the synthetic patient it belongs to */
  patientId: string;
  /** case time the specimen was collected (seconds) — results describe the patient then, not when they are read */
  collectedAt: number;
  /** case time the result became available */
  resultedAt?: number;
  status: ResultStatus;
  /** quantitative result (only when status is 'final') */
  value?: number;
  unit?: string;
  /** qualitative result (only when status is 'final') */
  text?: string;
  specimen: Specimen;
  method?: string;
  rejectReason?: RejectReason;
  flags: QualityFlag[];
  /** the interval context it should be read against */
  intervalContext?: string;
}

export type Flag = 'low' | 'normal' | 'high' | 'unflagged';

export interface LabTrend {
  testId: string;
  patientId: string;
  /** final quantitative observations, oldest first, in one unit */
  points: { at: number; value: number }[];
  unit: string;
  /** change from the first to the last point, and per hour */
  delta: number | null;
  perHour: number | null;
  direction: 'rising' | 'falling' | 'steady' | 'insufficient data';
}

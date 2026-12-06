/**
 * Sepsis screening trainer: three published screening rules applied to synthetic patients, and the grading of the
 * learner's answers.
 *
 * Education only. Nothing here is validated as software, reviewed by a clinician or fit for patient care. The patients
 * are invented; the trainer takes no typed input, so no real patient data can be entered.
 *
 * THE THREE RULES (each implemented as published; none of them diagnoses sepsis):
 *   SIRS   Systemic inflammatory response syndrome criteria, ACCP/SCCM consensus conference 1992 (Bone et al.):
 *          temperature > 38 °C or < 36 °C; heart rate > 90 /min; respiratory rate > 20 /min or PaCO2 < 32 mmHg;
 *          white cell count > 12 or < 4 ×10⁹/L, or > 10% immature (band) forms. Two or more = SIRS.
 *   qSOFA  Quick SOFA, Sepsis-3 (Singer et al., JAMA 2016, src.sepsis3-2016): respiratory rate ≥ 22 /min; altered
 *          mentation (Glasgow Coma Scale < 15); systolic blood pressure ≤ 100 mmHg. Two or more = positive.
 *   NEWS2  National Early Warning Score 2, Royal College of Physicians 2017: seven parameters scored 0–3 and added.
 *          Aggregate 0–4 low; a single parameter scoring 3 low-medium; 5–6 medium; 7 or more high.
 *
 * WHAT THE TRAINER ADDS (teaching choices, not part of any published rule):
 *   - "Flags" for NEWS2 means an aggregate of 5 or more, or any single parameter scoring 3.
 *   - A measurement that is not available (for example a white cell count before hospital) counts as "not met" and the
 *     result is marked incomplete.
 *   - Every case carries a scripted teaching answer (act now / reassess / look for another cause) and a scripted
 *     verdict for each first-hour priority. Points are counted from those scripts.
 */

export const STORAGE_KEY = 'cardiosim.lymphatic-immune.sepsisScreening';

// ── SIRS (ACCP/SCCM 1992) ───────────────────────────────────────────────────────────────────────────────────────────
export const SIRS_TEMP_HIGH_C = 38;        // met when temperature is above this
export const SIRS_TEMP_LOW_C = 36;         // or below this
export const SIRS_HEART_RATE = 90;         // met when above
export const SIRS_RESP_RATE = 20;          // met when above
export const SIRS_PACO2_MMHG = 32;         // or PaCO2 below
export const SIRS_WBC_HIGH = 12;           // ×10⁹/L, met when above
export const SIRS_WBC_LOW = 4;             // ×10⁹/L, or below
export const SIRS_BANDS_PERCENT = 10;      // or immature forms above
export const SIRS_POSITIVE_AT = 2;

// ── qSOFA (Sepsis-3, 2016) ──────────────────────────────────────────────────────────────────────────────────────────
export const QSOFA_RESP_RATE = 22;         // met when at or above
export const QSOFA_SYSTOLIC = 100;         // met when at or below
export const QSOFA_GCS_NORMAL = 15;        // altered mentation = below this
export const QSOFA_POSITIVE_AT = 2;

// ── NEWS2 (Royal College of Physicians 2017) ────────────────────────────────────────────────────────────────────────
/** A scoring row: values up to and including `upTo` score `points` (rows are read top to bottom) */
export interface Band { upTo: number; points: number }
export const NEWS2_RESP_BANDS: Band[] = [{ upTo: 8, points: 3 }, { upTo: 11, points: 1 }, { upTo: 20, points: 0 }, { upTo: 24, points: 2 }, { upTo: Infinity, points: 3 }];
export const NEWS2_SPO2_SCALE1_BANDS: Band[] = [{ upTo: 91, points: 3 }, { upTo: 93, points: 2 }, { upTo: 95, points: 1 }, { upTo: Infinity, points: 0 }];
/** Scale 2 (target 88–92%, set by a clinician for hypercapnic respiratory failure): the low side */
export const NEWS2_SPO2_SCALE2_LOW_BANDS: Band[] = [{ upTo: 83, points: 3 }, { upTo: 85, points: 2 }, { upTo: 87, points: 1 }, { upTo: 92, points: 0 }];
/** Scale 2, 93% and above: 0 on air; on oxygen the score rises because the patient is above the target */
export const NEWS2_SPO2_SCALE2_ON_OXYGEN_BANDS: Band[] = [{ upTo: 94, points: 1 }, { upTo: 96, points: 2 }, { upTo: Infinity, points: 3 }];
export const NEWS2_OXYGEN_POINTS = 2;
export const NEWS2_SYSTOLIC_BANDS: Band[] = [{ upTo: 90, points: 3 }, { upTo: 100, points: 2 }, { upTo: 110, points: 1 }, { upTo: 219, points: 0 }, { upTo: Infinity, points: 3 }];
export const NEWS2_PULSE_BANDS: Band[] = [{ upTo: 40, points: 3 }, { upTo: 50, points: 1 }, { upTo: 90, points: 0 }, { upTo: 110, points: 1 }, { upTo: 130, points: 2 }, { upTo: Infinity, points: 3 }];
export const NEWS2_TEMP_BANDS: Band[] = [{ upTo: 35.0, points: 3 }, { upTo: 36.0, points: 1 }, { upTo: 38.0, points: 0 }, { upTo: 39.0, points: 1 }, { upTo: Infinity, points: 2 }];
export const NEWS2_NOT_ALERT_POINTS = 3;
export const NEWS2_MEDIUM_AT = 5;
export const NEWS2_HIGH_AT = 7;
export const NEWS2_SINGLE_RED = 3;
/** Teaching choice: the aggregate at which this trainer says NEWS2 "flags" (a single parameter scoring 3 also flags) */
export const NEWS2_FLAG_AT = 5;

// ── grading (teaching choices) ──────────────────────────────────────────────────────────────────────────────────────
export const POINTS_PER_RULE = 1;
export const POINTS_JUDGEMENT = 2;
export const POINTS_PER_PRIORITY = 1;

// ── types ───────────────────────────────────────────────────────────────────────────────────────────────────────────
export type Consciousness = 'alert' | 'confusion' | 'voice' | 'pain' | 'unresponsive';
export const CONSCIOUSNESS_LABEL: Record<Consciousness, string> = {
  alert: 'Alert', confusion: 'New confusion', voice: 'Responds to voice', pain: 'Responds to pain', unresponsive: 'Unresponsive',
};

export interface Observations {
  tempC: number;
  heartRate: number;
  respRate: number;
  systolic: number;
  diastolic: number;
  spo2: number;
  onOxygen: boolean;
  /** NEWS2 SpO2 scale: 2 only when a clinician has set an 88–92% target for hypercapnic respiratory failure */
  spo2Scale: 1 | 2;
  consciousness: Consciousness;
  gcs: number;
  /** white cell count, ×10⁹/L; null = not measured */
  wbc: number | null;
  /** immature (band) neutrophils, %; null = not reported */
  bandsPercent: number | null;
  /** arterial PaCO2, mmHg; null = no blood gas */
  paco2: number | null;
  /** lactate, mmol/L; null = not measured (shown to the learner; no rule here uses it) */
  lactate: number | null;
}

export type SirsCriterionId = 'temperature' | 'heart-rate' | 'breathing' | 'white-cells';
export type QsofaCriterionId = 'resp-rate' | 'mentation' | 'systolic';
export const SIRS_IDS: SirsCriterionId[] = ['temperature', 'heart-rate', 'breathing', 'white-cells'];
export const QSOFA_IDS: QsofaCriterionId[] = ['resp-rate', 'mentation', 'systolic'];

export const SIRS_LABEL: Record<SirsCriterionId, string> = {
  temperature: `Temperature above ${SIRS_TEMP_HIGH_C} °C or below ${SIRS_TEMP_LOW_C} °C`,
  'heart-rate': `Heart rate above ${SIRS_HEART_RATE} per minute`,
  breathing: `Respiratory rate above ${SIRS_RESP_RATE} per minute, or PaCO2 below ${SIRS_PACO2_MMHG} mmHg`,
  'white-cells': `White cell count above ${SIRS_WBC_HIGH} or below ${SIRS_WBC_LOW} ×10⁹/L, or more than ${SIRS_BANDS_PERCENT}% immature forms`,
};
export const QSOFA_LABEL: Record<QsofaCriterionId, string> = {
  'resp-rate': `Respiratory rate ${QSOFA_RESP_RATE} per minute or more`,
  mentation: `Altered mentation (Glasgow Coma Scale below ${QSOFA_GCS_NORMAL})`,
  systolic: `Systolic blood pressure ${QSOFA_SYSTOLIC} mmHg or less`,
};

export interface Criterion<Id extends string> {
  id: Id;
  label: string;
  /** null = the measurement is not available, so the criterion cannot be judged (counted as not met) */
  met: boolean | null;
  /** the patient's value(s) behind the verdict, in words */
  detail: string;
}
export interface RuleResult<Id extends string> {
  criteria: Criterion<Id>[];
  score: number;
  positive: boolean;
  /** true when at least one criterion could not be judged */
  incomplete: boolean;
}

export type News2PartId = 'resp-rate' | 'spo2' | 'oxygen' | 'systolic' | 'pulse' | 'consciousness' | 'temperature';
export type News2Band = 'low' | 'low-medium' | 'medium' | 'high';
export const NEWS2_BANDS: News2Band[] = ['low', 'low-medium', 'medium', 'high'];
export const NEWS2_BAND_LABEL: Record<News2Band, string> = {
  low: `Low: aggregate 0 to ${NEWS2_MEDIUM_AT - 1}, no single parameter scoring ${NEWS2_SINGLE_RED}`,
  'low-medium': `Low-medium: aggregate 0 to ${NEWS2_MEDIUM_AT - 1}, but one parameter scores ${NEWS2_SINGLE_RED}`,
  medium: `Medium: aggregate ${NEWS2_MEDIUM_AT} or ${NEWS2_HIGH_AT - 1}`,
  high: `High: aggregate ${NEWS2_HIGH_AT} or more`,
};
export const NEWS2_BAND_SHORT: Record<News2Band, string> = { low: 'low', 'low-medium': 'low-medium', medium: 'medium', high: 'high' };
/** The response the NEWS2 report attaches to each band, in general words */
export const NEWS2_BAND_RESPONSE: Record<News2Band, string> = {
  low: 'routine monitoring by the ward team',
  'low-medium': 'urgent review by a ward clinician',
  medium: 'urgent review by a clinician skilled in acute illness',
  high: 'emergency assessment by a team with critical care skills',
};
export interface News2Part { id: News2PartId; label: string; value: string; points: number }
export interface News2Result {
  parts: News2Part[];
  total: number;
  band: News2Band;
  /** at least one single parameter scores 3 */
  anyRed: boolean;
  /** the trainer's teaching choice: aggregate ≥ NEWS2_FLAG_AT, or any single parameter scoring 3 */
  flags: boolean;
}

// ── the rules ───────────────────────────────────────────────────────────────────────────────────────────────────────
const round1 = (v: number) => Math.round(v * 10) / 10;
export const toFahrenheit = (c: number) => round1(c * 9 / 5 + 32);

function fromBands(bands: Band[], value: number): number {
  for (let i = 0; i < bands.length; i++) if (value <= bands[i].upTo) return bands[i].points;
  return bands[bands.length - 1].points;
}

/**
 * A scoring table in words, for the chart shown to the learner: "8 or less: 3; 9–11: 1; … 25 or more: 3".
 * `step` is the measurement's resolution (1, or 0.1 for temperature); `from` is where the first row starts when the
 * table does not begin at "anything lower".
 */
export function describeBands(bands: Band[], step = 1, from: number | null = null): string {
  const show = (v: number) => (step < 1 ? v.toFixed(1) : String(v));
  return bands.map((b, i) => {
    const lower = i === 0 ? from : round1(bands[i - 1].upTo + step);
    const range = lower === null ? `${show(b.upTo)} or less`
      : b.upTo === Infinity ? `${show(lower)} or more`
        : lower === b.upTo ? show(lower) : `${show(lower)}–${show(b.upTo)}`;
    return `${range}: ${b.points}`;
  }).join('; ');
}

export function sirs(o: Observations): RuleResult<SirsCriterionId> {
  const whiteKnown = o.wbc !== null || o.bandsPercent !== null;
  const whiteMet = (o.wbc !== null && (o.wbc > SIRS_WBC_HIGH || o.wbc < SIRS_WBC_LOW)) || (o.bandsPercent !== null && o.bandsPercent > SIRS_BANDS_PERCENT);
  const criteria: Criterion<SirsCriterionId>[] = [
    { id: 'temperature', label: SIRS_LABEL.temperature, met: o.tempC > SIRS_TEMP_HIGH_C || o.tempC < SIRS_TEMP_LOW_C, detail: `${o.tempC.toFixed(1)} °C` },
    { id: 'heart-rate', label: SIRS_LABEL['heart-rate'], met: o.heartRate > SIRS_HEART_RATE, detail: `${o.heartRate} per minute` },
    {
      id: 'breathing', label: SIRS_LABEL.breathing,
      met: o.respRate > SIRS_RESP_RATE || (o.paco2 !== null && o.paco2 < SIRS_PACO2_MMHG),
      detail: `${o.respRate} per minute${o.paco2 !== null ? `, PaCO2 ${o.paco2} mmHg` : ''}`,
    },
    {
      id: 'white-cells', label: SIRS_LABEL['white-cells'],
      met: whiteKnown ? whiteMet : null,
      detail: whiteKnown
        ? `${o.wbc !== null ? `${o.wbc} ×10⁹/L` : 'count not reported'}${o.bandsPercent !== null ? `, ${o.bandsPercent}% immature forms` : ''}`
        : 'not measured yet',
    },
  ];
  const score = criteria.filter((c) => c.met === true).length;
  return { criteria, score, positive: score >= SIRS_POSITIVE_AT, incomplete: criteria.some((c) => c.met === null) };
}

export function qsofa(o: Observations): RuleResult<QsofaCriterionId> {
  const criteria: Criterion<QsofaCriterionId>[] = [
    { id: 'resp-rate', label: QSOFA_LABEL['resp-rate'], met: o.respRate >= QSOFA_RESP_RATE, detail: `${o.respRate} per minute` },
    { id: 'mentation', label: QSOFA_LABEL.mentation, met: o.gcs < QSOFA_GCS_NORMAL, detail: `Glasgow Coma Scale ${o.gcs}` },
    { id: 'systolic', label: QSOFA_LABEL.systolic, met: o.systolic <= QSOFA_SYSTOLIC, detail: `${o.systolic} mmHg` },
  ];
  const score = criteria.filter((c) => c.met === true).length;
  return { criteria, score, positive: score >= QSOFA_POSITIVE_AT, incomplete: false };
}

export const news2RespPoints = (respRate: number) => fromBands(NEWS2_RESP_BANDS, respRate);
export const news2SystolicPoints = (systolic: number) => fromBands(NEWS2_SYSTOLIC_BANDS, systolic);
export const news2PulsePoints = (pulse: number) => fromBands(NEWS2_PULSE_BANDS, pulse);
export const news2TempPoints = (tempC: number) => fromBands(NEWS2_TEMP_BANDS, round1(tempC));
export const news2ConsciousnessPoints = (c: Consciousness) => (c === 'alert' ? 0 : NEWS2_NOT_ALERT_POINTS);
export const news2OxygenPoints = (onOxygen: boolean) => (onOxygen ? NEWS2_OXYGEN_POINTS : 0);
export function news2Spo2Points(spo2: number, scale: 1 | 2, onOxygen: boolean): number {
  if (scale === 1) return fromBands(NEWS2_SPO2_SCALE1_BANDS, spo2);
  if (spo2 <= 92) return fromBands(NEWS2_SPO2_SCALE2_LOW_BANDS, spo2);
  return onOxygen ? fromBands(NEWS2_SPO2_SCALE2_ON_OXYGEN_BANDS, spo2) : 0;
}

export function news2BandOf(total: number, anyRed: boolean): News2Band {
  if (total >= NEWS2_HIGH_AT) return 'high';
  if (total >= NEWS2_MEDIUM_AT) return 'medium';
  return anyRed ? 'low-medium' : 'low';
}

export function news2(o: Observations): News2Result {
  const parts: News2Part[] = [
    { id: 'resp-rate', label: 'Respiratory rate', value: `${o.respRate} per minute`, points: news2RespPoints(o.respRate) },
    { id: 'spo2', label: `Oxygen saturation (scale ${o.spo2Scale})`, value: `${o.spo2}%`, points: news2Spo2Points(o.spo2, o.spo2Scale, o.onOxygen) },
    { id: 'oxygen', label: 'Air or oxygen', value: o.onOxygen ? 'oxygen' : 'air', points: news2OxygenPoints(o.onOxygen) },
    { id: 'systolic', label: 'Systolic blood pressure', value: `${o.systolic} mmHg`, points: news2SystolicPoints(o.systolic) },
    { id: 'pulse', label: 'Pulse', value: `${o.heartRate} per minute`, points: news2PulsePoints(o.heartRate) },
    { id: 'consciousness', label: 'Consciousness', value: CONSCIOUSNESS_LABEL[o.consciousness], points: news2ConsciousnessPoints(o.consciousness) },
    { id: 'temperature', label: 'Temperature', value: `${o.tempC.toFixed(1)} °C`, points: news2TempPoints(o.tempC) },
  ];
  const total = parts.reduce((sum, p) => sum + p.points, 0);
  const anyRed = parts.some((p) => p.points >= NEWS2_SINGLE_RED);
  return { parts, total, band: news2BandOf(total, anyRed), anyRed, flags: total >= NEWS2_FLAG_AT || anyRed };
}

export type RuleId = 'sirs' | 'qsofa' | 'news2';
export const RULE_IDS: RuleId[] = ['sirs', 'qsofa', 'news2'];
export const RULE_NAME: Record<RuleId, string> = { sirs: 'SIRS criteria', qsofa: 'qSOFA', news2: 'NEWS2' };
export const RULE_ORIGIN: Record<RuleId, string> = {
  sirs: 'Systemic inflammatory response syndrome criteria, ACCP/SCCM consensus conference, 1992',
  qsofa: 'Quick Sequential Organ Failure Assessment, Sepsis-3 consensus definitions, 2016',
  news2: 'National Early Warning Score 2, Royal College of Physicians, 2017',
};
export const RULE_FLAG_RULE: Record<RuleId, string> = {
  sirs: `${SIRS_POSITIVE_AT} or more of 4 criteria`,
  qsofa: `${QSOFA_POSITIVE_AT} or more of 3 criteria`,
  news2: `aggregate ${NEWS2_FLAG_AT} or more, or any single parameter scoring ${NEWS2_SINGLE_RED} (this trainer's choice of cut-off)`,
};
/** Register sources that genuinely define a rule. SIRS (1992) and NEWS2 (2017) have no entry in the register. */
export const RULE_SOURCE: Record<RuleId, string | null> = { sirs: null, qsofa: 'src.sepsis3-2016', news2: null };

export interface Screen { sirs: RuleResult<SirsCriterionId>; qsofa: RuleResult<QsofaCriterionId>; news2: News2Result }
export const screen = (o: Observations): Screen => ({ sirs: sirs(o), qsofa: qsofa(o), news2: news2(o) });
export const flagsOf = (s: Screen): Record<RuleId, boolean> => ({ sirs: s.sirs.positive, qsofa: s.qsofa.positive, news2: s.news2.flags });

// ── first-hour priorities ───────────────────────────────────────────────────────────────────────────────────────────
export type PriorityId = 'senior-review' | 'cultures' | 'lactate' | 'fluids' | 'antibiotics' | 'source-control' | 'urine-output' | 'other-cause';
export const PRIORITY_IDS: PriorityId[] = ['senior-review', 'cultures', 'lactate', 'fluids', 'antibiotics', 'source-control', 'urine-output', 'other-cause'];
export const PRIORITY_LABEL: Record<PriorityId, string> = {
  'senior-review': 'Senior clinical review now (escalate, or pre-alert the hospital)',
  cultures: 'Blood cultures, taken before antibiotics',
  lactate: 'Measure lactate',
  fluids: 'Intravenous fluid for low blood pressure or poor perfusion',
  antibiotics: 'Antibiotics without delay',
  'source-control': 'Find and control the source of infection',
  'urine-output': 'Monitor urine output',
  'other-cause': 'Look for and treat a cause other than infection first',
};
/** What each priority is for, in general words (no drug choices, doses or volumes) */
export const PRIORITY_WHY: Record<PriorityId, string> = {
  'senior-review': 'Sepsis is a clinical judgement, and the decisions that follow (how broad the treatment, whether critical care is needed) belong to an experienced clinician. See the [[proc.sepsis-bundle]].',
  cultures: 'Blood taken before the first antibiotic gives the best chance of naming the organism, so that treatment can be narrowed later. Taking it must not hold the antibiotic up.',
  lactate: 'A raised [[lab.lactate|lactate]] can show poor tissue perfusion while the blood pressure still looks acceptable, and a repeat shows the trend.',
  fluids: 'Fluid ([[drug.crystalloids|crystalloid]]) is for low blood pressure or signs of poor perfusion, given in measured amounts with a re-check after each. How much is a protocol and bedside decision, not shown here.',
  antibiotics: 'When sepsis is likely, delay to the first antibiotic is linked to worse outcomes. Which drug is a local-guideline decision ([[drug.antibiotic-classes]], [[proc.antimicrobial-stewardship]]).',
  'source-control': 'Some infections do not settle until the source is dealt with: a collection drained, dead tissue removed, an infected line or device taken out ([[proc.source-control]]).',
  'urine-output': 'Falling urine output ([[find.oliguria]]) is an early, cheap sign that the kidneys are under-perfused.',
  'other-cause': 'Fast pulse, fast breathing and a low blood pressure are not specific to infection. Bleeding, clots, heart problems, drugs and metabolic emergencies give the same numbers.',
};

export type Verdict = 'needed' | 'reasonable' | 'not-now';
export const VERDICT_LABEL: Record<Verdict, string> = { needed: 'Needed in the first hour', reasonable: 'Reasonable, not essential', 'not-now': 'Not on this picture' };

export type Judgement = 'act' | 'watch' | 'other';
export const JUDGEMENTS: Judgement[] = ['act', 'watch', 'other'];
export const JUDGEMENT_LABEL: Record<Judgement, string> = {
  act: 'Sepsis is likely: act now',
  watch: 'Infection without signs of organ dysfunction: treat the infection, reassess and give safety-net advice',
  other: 'Infection is not the best explanation: look for another cause',
};
export const JUDGEMENT_SHORT: Record<Judgement, string> = { act: 'Sepsis likely', watch: 'Infection, no organ dysfunction', other: 'Not infection' };

export type Setting = 'prehospital' | 'emergency' | 'ward';
export const SETTING_LABEL: Record<Setting, string> = { prehospital: 'Before hospital', emergency: 'Emergency department', ward: 'Hospital ward' };

export interface SepsisCase {
  id: string;
  title: string;
  setting: Setting;
  history: string;
  /** what is seen at the bedside beyond the numbers */
  lookAndFeel: string;
  obs: Observations;
  /** other results or notes, in words */
  otherResults: string[];
  /** the scripted teaching answer */
  answer: Judgement;
  answerWhy: string;
  priorities: Record<PriorityId, { verdict: Verdict; why: string }>;
  /** what the three rules did with this patient, and why */
  rulesLesson: string;
  /** atypical presentation or mimic: the transferable points */
  lessons: string[];
  links: string[];
}

const air = { onOxygen: false, spo2Scale: 1 as const };
const noBlood = { wbc: null, bandsPercent: null, paco2: null, lactate: null };

export const SEPSIS_CASES: SepsisCase[] = [
  {
    id: 'older-adult-no-fever', title: 'Older adult who is "not herself"', setting: 'prehospital',
    history: 'An 82-year-old woman who lives alone. Her daughter called because since this morning she has been muddled, has not eaten and has wet herself, which is new. Her urine has smelled strong for two days. She normally manages her own shopping and finances.',
    lookAndFeel: 'Drowsy but rousable, gives the wrong day and year, skin warm and dry, lower abdomen tender. Capillary glucose is normal.',
    obs: { tempC: 36.4, heartRate: 96, respRate: 24, systolic: 104, diastolic: 58, spo2: 94, ...air, consciousness: 'confusion', gcs: 14, ...noBlood },
    otherResults: ['No blood tests are available before hospital.'],
    answer: 'act',
    answerWhy: 'New confusion and fast breathing with a likely urinary source are signs that organs are being affected. That makes [[cond.sepsis|sepsis]] likely even though the temperature is normal.',
    priorities: {
      'senior-review': { verdict: 'needed', why: 'Before hospital this means a pre-alert so that a senior clinician meets her on arrival.' },
      cultures: { verdict: 'needed', why: 'Blood (and urine) cultures at the hospital, before the first antibiotic.' },
      lactate: { verdict: 'needed', why: 'Her blood pressure is only a little low; the lactate shows whether perfusion is worse than it looks.' },
      fluids: { verdict: 'reasonable', why: 'Her blood pressure is borderline rather than low. Fluid depends on her perfusion at reassessment, and older adults tolerate excess poorly.' },
      antibiotics: { verdict: 'needed', why: 'Sepsis is likely, so the first antibiotic should not wait for results.' },
      'source-control': { verdict: 'reasonable', why: 'The likely source is urinary. A blocked, infected kidney needs drainage, so imaging is considered if she does not improve.' },
      'urine-output': { verdict: 'needed', why: 'An early sign of kidney under-perfusion, and here also part of looking at the source.' },
      'other-cause': { verdict: 'reasonable', why: '[[find.delirium|Delirium]] has many triggers (drugs, low glucose, stroke, constipation, pain). Checking them is right as long as it does not delay sepsis care.' },
    },
    rulesLesson: 'All three rules flag her, but none because of fever. Had she been breathing a little slower, both the SIRS criteria and qSOFA would have fallen below their cut-offs.',
    lessons: [
      'Older adults often have no [[find.fever|fever]] with a serious infection. A normal or low temperature does not rule sepsis out.',
      'New confusion, a fall, not eating or new incontinence may be the only presenting feature. "Not herself" from a relative is a finding ([[find.altered-mental-status]]).',
      'Judge blood pressure against the person\'s usual value: 104 mmHg systolic may be a large fall in someone who is usually hypertensive.',
    ],
    links: ['cond.sepsis', 'cond.urinary-tract-infection', 'find.delirium', 'proc.sepsis-screening'],
  },
  {
    id: 'beta-blocker-pneumonia', title: 'Cough and fever on a beta-blocker', setting: 'emergency',
    history: 'A 68-year-old man with three days of cough, green sputum and shivering. He takes a beta-blocker every day since a heart attack four years ago. He walked in from the waiting room.',
    lookAndFeel: 'Talks in full sentences but stops to breathe, crackles at the right lung base, warm hands.',
    obs: { tempC: 38.4, heartRate: 84, respRate: 21, systolic: 108, diastolic: 64, spo2: 91, ...air, consciousness: 'alert', gcs: 15, wbc: 11.2, bandsPercent: null, paco2: null, lactate: 2.6 },
    otherResults: ['Chest radiograph: consolidation in the right lower lobe.'],
    answer: 'act',
    answerWhy: 'Infection ([[cond.pneumonia|pneumonia]]) with a low oxygen saturation on air and a raised lactate means the lungs and the circulation are already affected. Sepsis is likely.',
    priorities: {
      'senior-review': { verdict: 'needed', why: 'He looks better than his numbers, which is when a senior view is most useful.' },
      cultures: { verdict: 'needed', why: 'Blood cultures before the first antibiotic; sputum as well if he can produce it.' },
      lactate: { verdict: 'needed', why: 'It is already raised. A repeat after initial treatment shows whether he is improving.' },
      fluids: { verdict: 'reasonable', why: 'Blood pressure is acceptable but the lactate is raised. Fluid is a bedside judgement, more cautious in someone with heart disease.' },
      antibiotics: { verdict: 'needed', why: 'Sepsis from pneumonia is likely, so the first antibiotic should not wait.' },
      'source-control': { verdict: 'reasonable', why: 'The radiograph has found the source. There is nothing to drain unless fluid collects around the lung.' },
      'urine-output': { verdict: 'reasonable', why: 'Useful for watching perfusion, although he is not yet hypotensive.' },
      'other-cause': { verdict: 'reasonable', why: 'The picture is explained by pneumonia; keep heart failure and a clot in the lung in mind if he does not follow the expected course.' },
    },
    rulesLesson: 'qSOFA scores 0: he is alert, his breathing rate is one below its cut-off and his pressure is above it. The SIRS criteria are met on temperature and breathing only. NEWS2 is high because it counts the oxygen saturation, which the other two ignore.',
    lessons: [
      'A beta-blocker holds the heart rate down. A pulse of 84 in a febrile, hypoxemic patient on a beta-blocker is not reassuring.',
      'A rule can only flag what it measures: neither the SIRS criteria nor qSOFA includes oxygen saturation ([[find.hypoxemia]]).',
      'The Surviving Sepsis Campaign 2021 guideline recommends against using qSOFA as the only screening tool, because it misses patients like this one.',
    ],
    links: ['cond.pneumonia', 'find.hypoxemia', 'lab.lactate', 'proc.pulse-oximetry'],
  },
  {
    id: 'neutropenic-looks-well', title: 'Shivers nine days after chemotherapy', setting: 'emergency',
    history: 'A 54-year-old woman who had chemotherapy for breast cancer nine days ago. At home she felt shivery and measured 38.3 °C. She has a central venous catheter. She says she feels "fine now, just tired".',
    lookAndFeel: 'Sitting up, chatting, warm and well perfused. Mouth sore; the catheter site looks clean.',
    obs: { tempC: 37.9, heartRate: 88, respRate: 18, systolic: 112, diastolic: 70, spo2: 97, ...air, consciousness: 'alert', gcs: 15, wbc: 0.8, bandsPercent: null, paco2: null, lactate: 1.2 },
    otherResults: ['Neutrophils 0.2 ×10⁹/L (very low).'],
    answer: 'act',
    answerWhy: 'A fever with very few neutrophils is [[cond.febrile-neutropenia|febrile neutropenia]]: an emergency treated as sepsis until shown otherwise, however well the patient looks.',
    priorities: {
      'senior-review': { verdict: 'needed', why: 'Early senior review and contact with her cancer team; hospitals have a dedicated pathway for this.' },
      cultures: { verdict: 'needed', why: 'Blood cultures before the first antibiotic, including from the central venous catheter.' },
      lactate: { verdict: 'needed', why: 'Part of the first assessment even when the observations are normal, and a baseline if she worsens.' },
      fluids: { verdict: 'not-now', why: 'Her blood pressure and perfusion are normal at the moment. Reassess often; this can change within hours.' },
      antibiotics: { verdict: 'needed', why: 'The first antibiotic is given urgently on the history and the low count. It does not wait for a focus or for culture results.' },
      'source-control': { verdict: 'reasonable', why: 'Examine the catheter site, mouth, chest and skin. Without neutrophils there may be little pus or redness to find.' },
      'urine-output': { verdict: 'reasonable', why: 'Sensible monitoring, though not the priority while she is well perfused.' },
      'other-cause': { verdict: 'not-now', why: 'Fever after chemotherapy can have other causes, but infection has to be treated first because it can kill within hours.' },
    },
    rulesLesson: 'All three rules miss her. The SIRS criteria count 1 (low white cells), qSOFA 0 and NEWS2 0. No rule knows that she has no neutrophils, or that the fever was measured at home.',
    lessons: [
      'Screening rules read observations. They know nothing about immune status, so a reassuring score in an immunosuppressed patient means little ([[cond.secondary-immunodeficiency]]).',
      'A temperature reported by the patient counts, even if it is normal on arrival.',
      'Without neutrophils the usual signs of inflammation are muted: fever may be the only sign ([[lab.absolute-neutrophil-count]]).',
    ],
    links: ['cond.febrile-neutropenia', 'lab.absolute-neutrophil-count', 'proc.central-line-care', 'cond.secondary-immunodeficiency'],
  },
  {
    id: 'postoperative-cold-shock', title: 'Cold and drowsy three days after bowel surgery', setting: 'ward',
    history: 'A 71-year-old man, three days after removal of part of his large bowel. Overnight his abdominal pain has increased and he has passed very little urine. The nurse has called because he is "going off".',
    lookAndFeel: 'Opens his eyes to voice, cold mottled knees, abdomen rigid and very tender. He is on oxygen by nasal cannula.',
    obs: { tempC: 35.6, heartRate: 118, respRate: 26, systolic: 88, diastolic: 50, spo2: 93, onOxygen: true, spo2Scale: 1, consciousness: 'voice', gcs: 13, wbc: 3.1, bandsPercent: 14, paco2: 30, lactate: 4.8 },
    otherResults: ['Urine output has been very low for four hours.'],
    answer: 'act',
    answerWhy: 'Low blood pressure, reduced consciousness, little urine and a high lactate with a likely abdominal source: sepsis with shock developing ([[cond.septic-shock]]).',
    priorities: {
      'senior-review': { verdict: 'needed', why: 'An emergency call: senior surgical and critical care review together.' },
      cultures: { verdict: 'needed', why: 'Blood cultures before the first antibiotic, without delaying it.' },
      lactate: { verdict: 'needed', why: 'It is high; repeating it after treatment shows whether resuscitation is working.' },
      fluids: { verdict: 'needed', why: 'He is hypotensive with poor perfusion. Fluid is given in measured amounts with reassessment; if pressure does not recover he needs critical care.' },
      antibiotics: { verdict: 'needed', why: 'Shock from likely infection: the first antibiotic is given immediately.' },
      'source-control': { verdict: 'needed', why: 'A leak from the bowel join is the likely source ([[find.peritonism]]). Antibiotics alone will not fix it; the surgeons decide on imaging or a return to theatre.' },
      'urine-output': { verdict: 'needed', why: 'Hourly measurement guides resuscitation; his kidneys are already affected.' },
      'other-cause': { verdict: 'reasonable', why: 'Bleeding, a heart attack and a clot in the lung also occur after surgery and are considered alongside, never instead of, sepsis care here.' },
    },
    rulesLesson: 'All three rules flag him strongly: SIRS criteria 4 of 4, qSOFA 3 of 3, NEWS2 high. Rules perform best in patients who are already obviously unwell, which is when they are needed least.',
    lessons: [
      'A low temperature and a low white cell count are met SIRS criteria too, and in sepsis they are worse signs than a fever and a high count ([[phys.host-response-in-sepsis]]).',
      'Mottled skin ([[find.mottling]]) and low urine output show poor perfusion without any equipment.',
      'When the source can be removed or drained, doing so is as urgent as the antibiotic.',
    ],
    links: ['cond.septic-shock', 'proc.source-control', 'find.peritonism', 'find.oliguria', 'find.mottling'],
  },
  {
    id: 'clot-not-infection', title: 'Sudden chest pain with a leg in plaster', setting: 'emergency',
    history: 'A 34-year-old woman whose left leg has been in a plaster cast for two weeks after an ankle fracture. One hour ago she had sudden sharp right-sided chest pain, worse on breathing in, and became breathless. No cough, no sputum, no shivering.',
    lookAndFeel: 'Anxious, breathing fast, chest clear on listening. The left calf above the cast is swollen and tender.',
    obs: { tempC: 37.4, heartRate: 112, respRate: 24, systolic: 118, diastolic: 76, spo2: 92, ...air, consciousness: 'alert', gcs: 15, wbc: 10.1, bandsPercent: null, paco2: null, lactate: 1.4 },
    otherResults: ['Chest radiograph: clear.'],
    answer: 'other',
    answerWhy: 'Sudden onset, pleuritic pain, a clear chest and a swollen immobilised leg point to a clot that has travelled to the lung from a [[cond.deep-vein-thrombosis|deep vein thrombosis]], not to infection.',
    priorities: {
      'senior-review': { verdict: 'needed', why: 'She is hypoxemic and tachycardic; a senior clinician should direct the tests and treatment for a suspected clot.' },
      cultures: { verdict: 'not-now', why: 'Nothing in the history suggests infection.' },
      lactate: { verdict: 'reasonable', why: 'A general marker of how unwell she is, not specific to infection.' },
      fluids: { verdict: 'not-now', why: 'Her blood pressure and perfusion are normal.' },
      antibiotics: { verdict: 'not-now', why: 'Antibiotics do not treat a clot, and every unnecessary course carries harm ([[proc.antimicrobial-stewardship]]).' },
      'source-control': { verdict: 'not-now', why: 'There is no infection source to control.' },
      'urine-output': { verdict: 'not-now', why: 'Not a priority while her blood pressure and perfusion are normal.' },
      'other-cause': { verdict: 'needed', why: 'This is the main task: she needs the assessment pathway for a suspected clot in the lung.' },
    },
    rulesLesson: 'The SIRS criteria are met (fast pulse, fast breathing) with no infection at all. qSOFA scores 1. NEWS2 is medium, correctly saying she is unwell. No rule says why a patient is unwell.',
    lessons: [
      'The SIRS criteria describe a body under stress, not an infection. Pain, anxiety, clots, bleeding, burns and pancreatitis all meet them.',
      'A screening rule only means "sepsis" when there is also a reason to suspect infection. Ask what the history says first.',
      'A positive rule in a non-infected patient is still a warning: something is wrong, and the search moves to other causes.',
    ],
    links: ['cond.deep-vein-thrombosis', 'find.tachypnea', 'find.hypoxemia', 'proc.sepsis-screening'],
  },
  {
    id: 'young-adult-flu', title: 'Fever and aching for two days', setting: 'emergency',
    history: 'A 24-year-old man with two days of fever, aching muscles, sore throat and a dry cough. His flatmates have had the same illness. No medical problems, no regular medicines. He is drinking and passing urine normally.',
    lookAndFeel: 'Flushed and miserable but walking, talking normally, warm hands, throat red, chest clear, no rash, neck moves freely.',
    obs: { tempC: 38.9, heartRate: 104, respRate: 18, systolic: 124, diastolic: 78, spo2: 98, ...air, consciousness: 'alert', gcs: 15, ...noBlood },
    otherResults: ['No blood tests have been taken.'],
    answer: 'watch',
    answerWhy: 'He has an infection (probably viral, such as [[cond.influenza|influenza]]) with the expected fever and fast pulse, and no sign that any organ is struggling. That is infection, not sepsis.',
    priorities: {
      'senior-review': { verdict: 'reasonable', why: 'Not urgent on these findings, but asking is never wrong if something does not fit.' },
      cultures: { verdict: 'not-now', why: 'No sign of sepsis, and a low chance of a useful result.' },
      lactate: { verdict: 'not-now', why: 'He is well perfused and his observations apart from fever and pulse are normal.' },
      fluids: { verdict: 'not-now', why: 'He is drinking and his blood pressure is normal.' },
      antibiotics: { verdict: 'not-now', why: 'A likely viral illness without sepsis. Antibiotics would add side effects and resistance without benefit.' },
      'source-control': { verdict: 'reasonable', why: 'Examining for a focus is part of any assessment; there is nothing here to drain or remove.' },
      'urine-output': { verdict: 'not-now', why: 'He reports normal urine; formal monitoring is not needed.' },
      'other-cause': { verdict: 'not-now', why: 'The illness is explained by a simple infection.' },
    },
    rulesLesson: 'The SIRS criteria are met (temperature and pulse), yet he does not have sepsis. qSOFA is 0 and NEWS2 is low. Acting on the SIRS criteria alone would label a large share of people with ordinary infections.',
    lessons: [
      'Fever and a fast pulse are the normal response to infection. Sepsis-3 dropped the SIRS criteria from the definition of sepsis for this reason: sepsis needs organ dysfunction.',
      'A patient sent home needs safety-net advice: come back for confusion, fast or difficult breathing, very little urine, mottled skin or feeling much worse.',
      'One set of observations is a snapshot. If he worsens, the judgement changes.',
    ],
    links: ['cond.influenza', 'find.fever', 'cond.sepsis', 'proc.antimicrobial-stewardship'],
  },
  {
    id: 'immunosuppressed-leg', title: 'Severe leg pain on immune-suppressing medicines', setting: 'prehospital',
    history: 'A 45-year-old man who takes a steroid and another immune-suppressing medicine for rheumatoid arthritis. Yesterday he grazed his shin. Today the leg is swollen and the pain is "the worst ever", far more than the skin looks. His usual blood pressure is about 135 mmHg systolic.',
    lookAndFeel: 'Pale, sweating, will not let the leg be touched. Faint redness around the graze with dusky skin and blisters beyond it.',
    obs: { tempC: 37.6, heartRate: 102, respRate: 20, systolic: 98, diastolic: 60, spo2: 96, ...air, consciousness: 'alert', gcs: 15, ...noBlood },
    otherResults: ['No blood tests are available before hospital.'],
    answer: 'act',
    answerWhy: 'Pain out of proportion, dusky blistered skin and a blood pressure well below his usual in an immunosuppressed patient suggest a deep, fast-moving infection ([[cond.necrotizing-soft-tissue-infection]]). Sepsis is likely.',
    priorities: {
      'senior-review': { verdict: 'needed', why: 'Pre-alert the hospital: he needs senior emergency and surgical assessment on arrival.' },
      cultures: { verdict: 'needed', why: 'Blood cultures before the first antibiotic, without delaying it.' },
      lactate: { verdict: 'needed', why: 'His pressure has fallen from his usual; the lactate helps show how poorly perfused he is.' },
      fluids: { verdict: 'reasonable', why: 'His pressure is low for him. Fluid follows the local protocol and his response at each reassessment.' },
      antibiotics: { verdict: 'needed', why: 'A likely severe soft tissue infection with sepsis: the first antibiotic is urgent.' },
      'source-control': { verdict: 'needed', why: 'If this is a necrotizing infection, surgery to remove dead tissue is the treatment and every hour counts.' },
      'urine-output': { verdict: 'reasonable', why: 'Useful monitoring once he is in hospital.' },
      'other-cause': { verdict: 'not-now', why: 'A clot in the leg is a differential, but the skin changes and pain make infection the working diagnosis that cannot wait.' },
    },
    rulesLesson: 'All three rules miss him: SIRS criteria 1 (pulse), qSOFA 1 (pressure), NEWS2 3 (low). His temperature is not raised, his breathing rate sits exactly on the SIRS limit, and no rule compares his pressure with his usual.',
    lessons: [
      'Steroids and other [[drug.immunosuppressants|immunosuppressants]] blunt fever and the other signs of inflammation. Expect quieter numbers for the same infection.',
      'Pain out of proportion to what can be seen is a warning sign of deep infection, and no screening rule contains it.',
      'A negative rule never overrides clinical concern. Rules add to judgement; they do not replace it.',
    ],
    links: ['cond.necrotizing-soft-tissue-infection', 'cond.cellulitis', 'drug.immunosuppressants', 'cond.secondary-immunodeficiency'],
  },
  {
    id: 'bleeding-after-surgery', title: 'Fast pulse the night after a hip replacement', setting: 'ward',
    history: 'A 66-year-old woman, 14 hours after a hip replacement. She feels faint and thirsty. The wound drain has filled twice this evening and the dressing is soaked with blood. No cough, no urinary symptoms; the wound is not red.',
    lookAndFeel: 'Pale, cool hands, anxious but answering normally. The thigh is swollen and tense.',
    obs: { tempC: 36.8, heartRate: 116, respRate: 22, systolic: 94, diastolic: 58, spo2: 96, ...air, consciousness: 'alert', gcs: 15, wbc: 12.4, bandsPercent: null, paco2: null, lactate: 3.1 },
    otherResults: ['Hemoglobin has fallen markedly since the operation.'],
    answer: 'other',
    answerWhy: 'Blood in the drain and dressing, pallor, a falling hemoglobin and no feature of infection so soon after surgery: this is blood loss ([[cond.hemorrhagic-shock]]), not sepsis.',
    priorities: {
      'senior-review': { verdict: 'needed', why: 'She is in early shock: urgent surgical and senior review.' },
      cultures: { verdict: 'not-now', why: 'There is no feature of infection; cultures would not change what she needs now.' },
      lactate: { verdict: 'reasonable', why: 'Raised lactate reflects poor perfusion from any cause, here blood loss.' },
      fluids: { verdict: 'reasonable', why: 'She needs her circulating volume restored, but in bleeding the specific answers are blood and stopping the bleeding.' },
      antibiotics: { verdict: 'not-now', why: 'Treating this as sepsis would delay finding and stopping the bleeding.' },
      'source-control': { verdict: 'not-now', why: 'There is no infection source. What she needs is the equivalent for bleeding: control of the bleeding point.' },
      'urine-output': { verdict: 'reasonable', why: 'A useful guide to perfusion in any kind of shock.' },
      'other-cause': { verdict: 'needed', why: 'This is the main task: recognise and treat the bleeding ([[find.hypovolemia]]).' },
    },
    rulesLesson: 'All three rules flag her: SIRS criteria 3, qSOFA 2, NEWS2 medium. Every one is a false alarm for sepsis and a true alarm for a sick patient. A raised white cell count is common after surgery and after any major stress.',
    lessons: [
      'qSOFA was derived in patients already suspected of infection. Applied to everyone, it flags shock of any cause.',
      'A raised lactate means poor perfusion, not infection ([[lab.lactate]]).',
      'Timing helps: fever and infection are uncommon in the first hours after clean surgery, while bleeding is most likely then.',
    ],
    links: ['cond.hemorrhagic-shock', 'find.hypovolemia', 'lab.lactate', 'lab.hemoglobin'],
  },
  {
    id: 'copd-chest-infection', title: 'Worse breathing with long-standing lung disease', setting: 'emergency',
    history: 'A 70-year-old man with [[cond.copd|COPD]] and known carbon dioxide retention; his respiratory team has set an oxygen saturation target of 88–92%. Four days of more breathlessness, thick green sputum and fever. The ambulance crew started controlled oxygen.',
    lookAndFeel: 'Using his neck muscles to breathe, speaks in short phrases, wheeze and right-sided crackles. Alert and oriented.',
    obs: { tempC: 38.2, heartRate: 106, respRate: 26, systolic: 126, diastolic: 74, spo2: 89, onOxygen: true, spo2Scale: 2, consciousness: 'alert', gcs: 15, wbc: 15.8, bandsPercent: null, paco2: 52, lactate: 1.6 },
    otherResults: ['Chest radiograph: new consolidation in the right middle zone.'],
    answer: 'act',
    answerWhy: 'Pneumonia with a new need for oxygen and a breathing rate of 26: his lungs are failing beyond his usual state because of infection. Sepsis is likely, and "just a flare of his COPD" would under-call it.',
    priorities: {
      'senior-review': { verdict: 'needed', why: 'He may need breathing support; the decision needs a senior clinician early.' },
      cultures: { verdict: 'needed', why: 'Blood cultures before the first antibiotic; sputum as well.' },
      lactate: { verdict: 'needed', why: 'Measured with his blood gas; normal here, which is useful to know and to repeat.' },
      fluids: { verdict: 'not-now', why: 'His blood pressure and lactate are normal. There is no sign of poor perfusion to treat.' },
      antibiotics: { verdict: 'needed', why: 'Pneumonia with sepsis likely: the first antibiotic should not wait.' },
      'source-control': { verdict: 'reasonable', why: 'The radiograph has found the source; there is nothing to drain at present.' },
      'urine-output': { verdict: 'reasonable', why: 'Sensible monitoring in any patient this unwell.' },
      'other-cause': { verdict: 'reasonable', why: 'COPD, heart failure and a clot in the lung can each add to breathlessness and are worth considering alongside.' },
    },
    rulesLesson: 'The SIRS criteria count 4 of 4. qSOFA scores 1 (breathing rate only) and misses him. NEWS2 is high. His saturation of 89% scores 0 on NEWS2 scale 2 because it is inside his prescribed range; on scale 1 the same number would have scored 3.',
    lessons: [
      'NEWS2 has a second saturation scale for people with a prescribed 88–92% target. Only a clinician assigns it; using it for the wrong patient hides hypoxemia.',
      'A long-term condition makes it harder to see new organ dysfunction. Compare with the patient\'s usual state: what is new today?',
      'In this group oxygen is titrated to the prescribed range ([[tool.oxygen-delivery]]); too much is also harmful.',
    ],
    links: ['cond.copd', 'cond.pneumonia', 'tool.oxygen-delivery', 'lab.paco2'],
  },
];

export const CASE_BY_ID: Record<string, SepsisCase> = SEPSIS_CASES.reduce((acc: Record<string, SepsisCase>, c) => { acc[c.id] = c; return acc; }, {});

// ── grading ─────────────────────────────────────────────────────────────────────────────────────────────────────────
export interface LearnerScreen {
  /** the SIRS criteria the learner ticked as met */
  sirs: SirsCriterionId[];
  /** the qSOFA criteria the learner ticked as met */
  qsofa: QsofaCriterionId[];
  /** the NEWS2 response band the learner chose */
  news2Band: News2Band | null;
}
export interface ScreenGrade {
  /** criteria where the learner's tick differs from the rule */
  sirsWrong: SirsCriterionId[];
  qsofaWrong: QsofaCriterionId[];
  news2Right: boolean;
  points: number;
  maxPoints: number;
}

function wrongTicks<Id extends string>(result: RuleResult<Id>, ticked: Id[]): Id[] {
  return result.criteria.filter((c) => (c.met === true) !== (ticked.indexOf(c.id) >= 0)).map((c) => c.id);
}

export function gradeScreen(o: Observations, learner: LearnerScreen): ScreenGrade {
  const s = screen(o);
  const sirsWrong = wrongTicks(s.sirs, learner.sirs);
  const qsofaWrong = wrongTicks(s.qsofa, learner.qsofa);
  const news2Right = learner.news2Band === s.news2.band;
  const points = ((sirsWrong.length === 0 ? 1 : 0) + (qsofaWrong.length === 0 ? 1 : 0) + (news2Right ? 1 : 0)) * POINTS_PER_RULE;
  return { sirsWrong, qsofaWrong, news2Right, points, maxPoints: RULE_IDS.length * POINTS_PER_RULE };
}

export type PriorityOutcome = 'chosen-needed' | 'missed-needed' | 'chosen-reasonable' | 'skipped-reasonable' | 'chosen-not-now' | 'skipped-not-now';
export interface PriorityGrade { id: PriorityId; verdict: Verdict; chosen: boolean; outcome: PriorityOutcome; why: string; point: boolean }
export interface PrioritiesGrade { items: PriorityGrade[]; points: number; maxPoints: number }

/** One point for each needed priority chosen and each "not on this picture" priority left alone; "reasonable" neither gains nor loses */
export function gradePriorities(c: SepsisCase, chosen: PriorityId[]): PrioritiesGrade {
  const items = PRIORITY_IDS.map((id): PriorityGrade => {
    const { verdict, why } = c.priorities[id];
    const picked = chosen.indexOf(id) >= 0;
    const outcome: PriorityOutcome = verdict === 'needed' ? (picked ? 'chosen-needed' : 'missed-needed')
      : verdict === 'reasonable' ? (picked ? 'chosen-reasonable' : 'skipped-reasonable')
        : (picked ? 'chosen-not-now' : 'skipped-not-now');
    return { id, verdict, chosen: picked, outcome, why, point: outcome === 'chosen-needed' || outcome === 'skipped-not-now' };
  });
  return {
    items,
    points: items.filter((i) => i.point).length * POINTS_PER_PRIORITY,
    maxPoints: items.filter((i) => i.verdict !== 'reasonable').length * POINTS_PER_PRIORITY,
  };
}

export interface CaseAnswers { screen: LearnerScreen; judgement: Judgement | null; priorities: PriorityId[] }
export interface CaseGrade {
  screen: ScreenGrade;
  judgementRight: boolean;
  priorities: PrioritiesGrade;
  points: number;
  maxPoints: number;
}
export function gradeCase(c: SepsisCase, a: CaseAnswers): CaseGrade {
  const s = gradeScreen(c.obs, a.screen);
  const p = gradePriorities(c, a.priorities);
  const judgementRight = a.judgement === c.answer;
  return {
    screen: s, judgementRight, priorities: p,
    points: s.points + (judgementRight ? POINTS_JUDGEMENT : 0) + p.points,
    maxPoints: s.maxPoints + POINTS_JUDGEMENT + p.maxPoints,
  };
}
export const maxPointsOf = (c: SepsisCase): number => gradeCase(c, { screen: { sirs: [], qsofa: [], news2Band: null }, judgement: null, priorities: [] }).maxPoints;

// ── what each rule caught and missed across a set of cases ──────────────────────────────────────────────────────────
export interface RuleTally {
  rule: RuleId;
  /** flagged, and the teaching answer is "sepsis likely" */
  caught: string[];
  /** not flagged, although the teaching answer is "sepsis likely" */
  missed: string[];
  /** flagged, although the teaching answer is not sepsis */
  falseAlarms: string[];
  /** not flagged, and the teaching answer is not sepsis */
  quiet: string[];
}
export function tallyRules(cases: SepsisCase[]): RuleTally[] {
  return RULE_IDS.map((rule): RuleTally => {
    const t: RuleTally = { rule, caught: [], missed: [], falseAlarms: [], quiet: [] };
    cases.forEach((c) => {
      const flagged = flagsOf(screen(c.obs))[rule];
      const septic = c.answer === 'act';
      (septic ? (flagged ? t.caught : t.missed) : (flagged ? t.falseAlarms : t.quiet)).push(c.id);
    });
    return t;
  });
}

// ── general teaching text ───────────────────────────────────────────────────────────────────────────────────────────
export const RULE_NOTES: Record<RuleId, string[]> = {
  sirs: [
    'What it reads: temperature, heart rate, breathing (rate or PaCO2) and white cells.',
    'Strength: sensitive, and usable early. Weakness: it describes a stressed body, not an infected one, so it is met by pain, exertion, bleeding, clots and ordinary infections.',
    'It misses patients whose response is blunted: older adults, people on beta-blockers or steroids, and the immunosuppressed.',
  ],
  qsofa: [
    'What it reads: breathing rate, mentation and systolic blood pressure. No blood tests, so it can be done anywhere.',
    'Sepsis-3 proposed it as a bedside prompt in patients with suspected infection to find those likely to do badly, not as a definition of sepsis.',
    'Strength: when positive, the patient is usually very unwell. Weakness: it is often still negative early in sepsis, so the Surviving Sepsis Campaign 2021 guideline recommends against using it as the only screening tool.',
  ],
  news2: [
    'What it reads: breathing rate, oxygen saturation, whether oxygen is being given, systolic pressure, pulse, consciousness and temperature.',
    'It is a general "how sick is this patient" score used to trigger a graded response. It is not specific to infection.',
    'It misses what observations cannot show: immune status, the patient\'s usual blood pressure, pain, the history. Other early-warning scores exist; hospitals and ambulance services choose their own.',
  ],
};

export const GENERAL_LESSONS: string[] = [
  'Sepsis is life-threatening organ dysfunction caused by a dysregulated host response to infection ([[cond.sepsis]], [[phys.host-response-in-sepsis]]). The question is always two-part: is infection likely, and is an organ struggling?',
  'No screening rule diagnoses or excludes sepsis. A positive rule is a prompt to look harder; a negative rule does not cancel clinical concern ([[proc.sepsis-screening]]).',
  'Groups that present atypically: older adults, people who are immunosuppressed or have no spleen ([[cond.asplenia]]), people on beta-blockers or steroids, and anyone who has taken a fever-lowering medicine.',
  'Mimics that meet the same criteria: bleeding, a clot in the lung, heart failure, [[cond.adrenal-crisis|adrenal crisis]], severe allergic reaction, pancreatitis ([[cond.acute-pancreatitis]]), drug effects and withdrawal.',
  'Trends matter more than one set of numbers. Repeat the observations and act on deterioration.',
];

export const MODEL_LIMITS: string[] = [
  'The patients are invented. Each has one scripted teaching answer; real patients are less tidy and clinicians reasonably disagree.',
  'How often each rule caught or missed sepsis in these nine cases says nothing about how the rules perform in real populations. The cases were chosen to show each rule failing.',
  'The full SOFA score, which Sepsis-3 uses to define organ dysfunction, is not calculated. It needs blood results and ventilation data.',
  'There are no antibiotic choices, no doses, no fluid volumes, no blood pressure targets and no vasopressor steps. Those follow local guidelines and protocols.',
  'Children, pregnancy and the period after birth use different thresholds and are not covered.',
  'NEWS2 is shown from one set of observations. In practice it is charted repeatedly and the trend triggers the response.',
  'Time is not simulated: nothing changes after a decision, and delays have no modelled consequence.',
];

export const RELATED_PAGES: string[] = ['cond.sepsis', 'cond.septic-shock', 'proc.sepsis-screening', 'proc.sepsis-bundle', 'proc.source-control', 'cond.febrile-neutropenia', 'lab.lactate', 'phys.host-response-in-sepsis'];
/** Register sources for the tool: Sepsis-3 defines sepsis and qSOFA; the 2021 guideline covers screening and initial care */
export const SOURCES: string[] = ['src.sepsis3-2016', 'src.ssc-2021'];

// ── small practice state (best points per case) ─────────────────────────────────────────────────────────────────────
export type BestScores = Record<string, number>;

export function parseBest(raw: string | null | undefined): BestScores {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    const record = data as Record<string, unknown>;
    const out: BestScores = {};
    Object.keys(record).forEach((k) => {
      const v = record[k];
      const c = CASE_BY_ID[k];
      if (c && typeof v === 'number' && isFinite(v) && v >= 0 && v <= maxPointsOf(c)) out[k] = Math.round(v);
    });
    return out;
  } catch {
    return {};
  }
}

export function recordBest(best: BestScores, caseId: string, points: number): BestScores {
  if (!CASE_BY_ID[caseId] || (best[caseId] ?? -1) >= points) return best;
  const next: BestScores = { ...best };
  next[caseId] = points;
  return next;
}

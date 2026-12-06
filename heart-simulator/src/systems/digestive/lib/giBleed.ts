/**
 * GI bleed triage trainer: synthetic patients and a small deterministic state model.
 *
 * Education only. Nothing here is validated, reviewed by a clinician or fit for patient care. It is NOT a risk score
 * and gives no transfusion volumes, thresholds or drug doses.
 *
 * THE MODEL (a teaching device that makes vital signs move in the right DIRECTION; the numbers are illustrative):
 *   One number drives everything: the share of the circulating blood volume that is currently missing, in percent
 *   ("effective loss" = blood lost so far − blood replaced so far).
 *   - Each time step (STEP_MINUTES) an uncontrolled bleed adds the scenario's rate to the loss; the rate is then
 *     multiplied by the scenario's decay (1 = keeps going, below 1 = slowing by itself).
 *   - Blood products only run when BOTH access and blood have been chosen; they replace BLOOD_RESTORE_PCT_PER_STEP.
 *   - Calling endoscopy stops the bleed ENDOSCOPY_DELAY_STEPS later (one step sooner if senior help was called).
 *   - A patient whose airway is at risk and unprotected for ASPIRATION_AFTER_STEPS steps aspirates (oxygen saturation falls).
 *   - Effective loss at or above COLLAPSE_PCT ends the run as a collapse.
 *   - Vital signs are piecewise-linear functions of effective loss (see vitalsFor). A beta-blocker flattens the heart
 *     rate line. The loss bands (LOSS_BANDS) follow the common classroom scheme of hemorrhage classes; real patients
 *     do not follow it reliably.
 *   - The measured hemoglobin falls only as fluid moves into the circulation to dilute what is left, modelled as a
 *     straight line reaching full dilution HB_EQUILIBRATION_HOURS after the bleed began.
 * One action per time step is a game rule, not how a team works: real teams do these things at the same time.
 */

export const STORAGE_KEY = 'cardiosim.digestive.giBleed';

// ── time ────────────────────────────────────────────────────────────────────────────────────────────────────────────
export const STEP_MINUTES = 5;
export const MAX_STEPS = 6;
/** how many time steps before arrival the "earlier" set of observations is taken */
export const TREND_STEPS_BEFORE_ARRIVAL = 2;

// ── bleed and treatment (all illustrative) ──────────────────────────────────────────────────────────────────────────
export const BLOOD_RESTORE_PCT_PER_STEP = 5;
export const ENDOSCOPY_DELAY_STEPS = 2;
export const SENIOR_DELAY_REDUCTION_STEPS = 1;
export const ASPIRATION_AFTER_STEPS = 2;
export const COLLAPSE_PCT = 45;
export const MAX_LOSS_PCT = 60;
/** below this effective loss, with the bleed controlled or settled, the run ends as "stabilised" */
export const STABLE_BELOW_PCT = 30;
/** a bleed slower than this (percent of blood volume per step) counts as settled */
export const RATE_SETTLED_PCT = 0.5;

// ── loss bands (illustrative classroom bands, not a score) ──────────────────────────────────────────────────────────
export const COMPENSATED_BELOW_PCT = 15;
export const LARGE_FROM_PCT = 30;
export const DROWSY_FROM_PCT = 40;

export type Severity = 'small' | 'moderate' | 'large';
export const SEVERITIES: Severity[] = ['small', 'moderate', 'large'];
export const LOSS_BANDS: Record<Severity, { label: string; range: string; picture: string }> = {
  small: {
    label: 'Small',
    range: `under about ${COMPENSATED_BELOW_PCT}% of blood volume`,
    picture: 'Fully compensated: observations near normal, alert, warm hands.',
  },
  moderate: {
    label: 'Moderate',
    range: `about ${COMPENSATED_BELOW_PCT}–${LARGE_FROM_PCT}%`,
    picture: 'Compensating: faster pulse and breathing, narrower pulse pressure, anxious; the systolic pressure is still held.',
  },
  large: {
    label: 'Large',
    range: `about ${LARGE_FROM_PCT}% or more`,
    picture: 'Compensation failing: the systolic pressure falls, confusion then drowsiness, cold skin.',
  },
};

export function classifyLoss(effectiveLossPct: number): Severity {
  if (effectiveLossPct < COMPENSATED_BELOW_PCT) return 'small';
  if (effectiveLossPct < LARGE_FROM_PCT) return 'moderate';
  return 'large';
}

// ── vital signs ─────────────────────────────────────────────────────────────────────────────────────────────────────
export const HR_BASE = 72;
export const HR_PER_PCT = 1.7;
export const HR_MAX = 150;
export const HR_BASE_BETA_BLOCKED = 60;
export const HR_PER_PCT_BETA_BLOCKED = 0.45;
export const HR_MAX_BETA_BLOCKED = 88;
export const SBP_DROP_PER_PCT_COMPENSATED = 0.2;
export const SBP_DROP_PER_PCT_COMPENSATING = 0.8;
export const SBP_DROP_PER_PCT_FAILING = 3;
export const SBP_FLOOR = 40;
export const DBP_FRACTION_OF_SBP = 0.62;
export const DBP_RISE_PER_PCT_COMPENSATING = 0.4;
export const DBP_DROP_PER_PCT_FAILING = 2;
export const DBP_FLOOR = 20;
export const RR_BASE = 14;
export const RR_PER_PCT = 0.45;
export const SPO2_BASE = 97;
export const SPO2_AFTER_ASPIRATION = 88;

export type MentalState = 'alert' | 'anxious' | 'confused' | 'drowsy';
export const MENTAL_LABEL: Record<MentalState, string> = {
  alert: 'Alert and oriented',
  anxious: 'Anxious, restless',
  confused: 'Confused',
  drowsy: 'Drowsy, hard to rouse',
};

export interface Vitals {
  heartRate: number;
  systolic: number;
  diastolic: number;
  respiratoryRate: number;
  spo2: number;
  mental: MentalState;
  capRefill: 'normal' | 'prolonged';
}

export interface VitalsOptions { baselineSystolic: number; betaBlocked: boolean; aspirated?: boolean }

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function mentalFor(effectiveLossPct: number): MentalState {
  if (effectiveLossPct < COMPENSATED_BELOW_PCT) return 'alert';
  if (effectiveLossPct < LARGE_FROM_PCT) return 'anxious';
  if (effectiveLossPct < DROWSY_FROM_PCT) return 'confused';
  return 'drowsy';
}

export function vitalsFor(effectiveLossPct: number, o: VitalsOptions): Vitals {
  const loss = clamp(effectiveLossPct, 0, MAX_LOSS_PCT);
  const compensated = Math.min(loss, COMPENSATED_BELOW_PCT);
  const compensating = clamp(loss - COMPENSATED_BELOW_PCT, 0, LARGE_FROM_PCT - COMPENSATED_BELOW_PCT);
  const failing = Math.max(loss - LARGE_FROM_PCT, 0);
  const heartRate = o.betaBlocked
    ? Math.min(HR_MAX_BETA_BLOCKED, HR_BASE_BETA_BLOCKED + HR_PER_PCT_BETA_BLOCKED * loss)
    : Math.min(HR_MAX, HR_BASE + HR_PER_PCT * loss);
  const systolic = Math.max(
    SBP_FLOOR,
    o.baselineSystolic - SBP_DROP_PER_PCT_COMPENSATED * compensated - SBP_DROP_PER_PCT_COMPENSATING * compensating - SBP_DROP_PER_PCT_FAILING * failing,
  );
  const diastolic = Math.max(
    DBP_FLOOR,
    o.baselineSystolic * DBP_FRACTION_OF_SBP + DBP_RISE_PER_PCT_COMPENSATING * compensating - DBP_DROP_PER_PCT_FAILING * failing,
  );
  return {
    heartRate: Math.round(heartRate),
    systolic: Math.round(systolic),
    diastolic: Math.round(Math.min(diastolic, systolic - 8)),
    respiratoryRate: Math.round(RR_BASE + RR_PER_PCT * loss),
    spo2: o.aspirated ? SPO2_AFTER_ASPIRATION : SPO2_BASE,
    mental: mentalFor(loss),
    capRefill: loss < COMPENSATED_BELOW_PCT ? 'normal' : 'prolonged',
  };
}

// ── hemoglobin ──────────────────────────────────────────────────────────────────────────────────────────────────────
export const HB_EQUILIBRATION_HOURS = 24;

/** Measured hemoglobin (g/dL): whole blood is lost, so the concentration only falls as the remaining blood is diluted */
export function measuredHemoglobin(baselineGdl: number, lossPct: number, hoursSinceOnset: number): number {
  const diluted = clamp(hoursSinceOnset / HB_EQUILIBRATION_HOURS, 0, 1);
  const value = baselineGdl * (1 - (clamp(lossPct, 0, MAX_LOSS_PCT) / 100) * diluted);
  return Math.round(value * 10) / 10;
}

// ── sources ─────────────────────────────────────────────────────────────────────────────────────────────────────────
export type SourceId = 'upper' | 'variceal' | 'lower';
export const SOURCES: SourceId[] = ['upper', 'variceal', 'lower'];
export const SOURCE_LABEL: Record<SourceId, string> = {
  upper: 'Upper tract, not variceal (for example an ulcer)',
  variceal: 'Upper tract, variceal',
  lower: 'Lower tract (colon or rectum)',
};

// ── actions ─────────────────────────────────────────────────────────────────────────────────────────────────────────
export type ActionId = 'airway' | 'access' | 'blood' | 'endoscopy' | 'senior' | 'wait-hemoglobin' | 'observe';
/** the fixed list of priorities, then two tempting ways of losing time */
export const PRIORITY_ACTIONS: ActionId[] = ['airway', 'access', 'blood', 'endoscopy', 'senior'];
export const DELAY_ACTIONS: ActionId[] = ['wait-hemoglobin', 'observe'];
export const ACTIONS: ActionId[] = PRIORITY_ACTIONS.concat(DELAY_ACTIONS);
export const ACTION_LABEL: Record<ActionId, string> = {
  airway: 'Protect the airway',
  access: 'Large-bore intravenous access',
  blood: 'Blood products',
  endoscopy: 'Urgent endoscopy',
  senior: 'Senior help',
  'wait-hemoglobin': 'Wait for a repeat hemoglobin',
  observe: 'Observe and reassess later',
};
export const ACTION_DETAIL: Record<ActionId, string> = {
  airway: 'Position, suction, and call the people who can secure the airway before the patient cannot protect it.',
  access: 'Two wide cannulas, with blood samples sent at the same time, including a sample for the blood bank.',
  blood: 'Ask for blood early, or activate the major hemorrhage pathway. A concept here: no volumes or thresholds.',
  endoscopy: 'Call the endoscopy team now: finding and treating the bleeding point is what stops the bleed.',
  senior: 'Call a senior clinician: more hands, faster decisions, faster access to endoscopy and critical care.',
  'wait-hemoglobin': 'Hold further steps until the laboratory repeats the hemoglobin.',
  observe: 'Take no new action this step; look again in a few minutes.',
};

/** how much a scenario needs an action */
export type Need = 'essential' | 'reasonable' | 'not-now' | 'delay';

// ── scenarios (synthetic) ───────────────────────────────────────────────────────────────────────────────────────────
export interface BleedScenario {
  id: string;
  title: string;
  history: string;
  /** the described vomit or stool */
  output: string;
  /** fixed, descriptive lab lines; the hemoglobin line is computed by the model */
  labs: string[];
  source: SourceId;
  sourceWhy: string;
  severityWhy: string;
  baselineSystolic: number;
  betaBlocked: boolean;
  baselineHemoglobin: number;
  hoursSinceOnset: number;
  initialLossPct: number;
  ratePct: number;
  /** multiplies the rate after every step: 1 = persistent, below 1 = slowing by itself */
  rateDecay: number;
  airwayRisk: boolean;
  needs: Record<ActionId, { need: Need; why: string }>;
  traps: string[];
}

export const BLEED_SCENARIOS: BleedScenario[] = [
  {
    id: 'ulcer-normal-hb',
    title: 'Black stools after two weeks of painkillers',
    history: 'A 58-year-old has taken an anti-inflammatory painkiller daily for a knee injury. Two hours ago they passed a large black stool, then vomited and felt faint on standing. No liver disease, no blood thinners.',
    output: 'Vomit: dark brown, grainy, like coffee grounds. Stool: black, sticky, tarry, with a strong smell.',
    labs: ['Urea: raised, more than the creatinine would explain', 'Clotting tests and platelets: normal'],
    source: 'upper',
    sourceWhy: 'Coffee-ground vomit and [[find.melena|melena]] both mean blood that has been altered by acid and digestion, so the source is in the upper tract; an anti-inflammatory drug and no liver disease point to [[cond.peptic-ulcer-disease|an ulcer]] rather than varices. A urea raised out of proportion to creatinine also suggests an upper source.',
    severityWhy: 'The pulse and breathing are faster, the pulse pressure is narrower and the patient is anxious and faint on standing, yet the systolic pressure is still held: a compensating, moderate loss that is still going on.',
    baselineSystolic: 128, betaBlocked: false, baselineHemoglobin: 14.2, hoursSinceOnset: 2,
    initialLossPct: 18, ratePct: 2.5, rateDecay: 1, airwayRisk: false,
    needs: {
      airway: { need: 'not-now', why: 'This patient is awake, talking and not vomiting fresh blood, so the airway is checked and watched; it does not need protecting before anything else.' },
      access: { need: 'essential', why: 'Nothing can be given quickly without it, and the samples for the laboratory and the blood bank go at the same time.' },
      blood: { need: 'reasonable', why: 'The bleed is continuing, so having blood ready is sensible. Whether to give it follows local policy and the trend, not this trainer.' },
      endoscopy: { need: 'essential', why: '[[proc.upper-endoscopy|Endoscopy]] finds the ulcer and [[proc.endoscopic-hemostasis|treats the bleeding point]]; resuscitation only buys time for it.' },
      senior: { need: 'essential', why: 'A continuing bleed with a falling trend needs a senior decision-maker early, not after the pressure has dropped.' },
      'wait-hemoglobin': { need: 'delay', why: 'The first [[lab.hemoglobin|hemoglobin]] is nearly normal because whole blood was lost and dilution takes hours. Waiting for it to fall wastes the time in which the patient is still compensating.' },
      observe: { need: 'delay', why: 'The observations are already trending the wrong way; watching them does not change the bleed.' },
    },
    traps: [
      'A normal first hemoglobin does not rule out a large bleed: the concentration falls only after fluid has diluted the blood that is left.',
      'Feeling faint on standing is a sign of volume loss even when the lying blood pressure looks acceptable.',
    ],
  },
  {
    id: 'variceal-massive',
    title: 'Known cirrhosis, vomiting fresh blood',
    history: 'A 49-year-old with known alcohol-related [[cond.cirrhosis|cirrhosis]] and a swollen abdomen has vomited large amounts of blood three times in the last hour. They are confused and keep retching.',
    output: 'Vomit: large volumes of bright red blood with clots. No stool yet.',
    labs: ['Platelets: low', 'Clotting time (INR): prolonged', 'Lactate: raised'],
    source: 'variceal',
    sourceWhy: 'Large-volume fresh [[find.hematemesis|hematemesis]] in a person with cirrhosis and signs of [[cond.portal-hypertension|portal hypertension]] is [[cond.variceal-bleeding|variceal bleeding]] until proven otherwise (people with cirrhosis also bleed from ulcers, so endoscopy decides).',
    severityWhy: 'Confusion, a falling systolic pressure, a fast pulse, fast breathing and cold skin mean compensation is failing: a large loss, and it is fast.',
    baselineSystolic: 118, betaBlocked: false, baselineHemoglobin: 10.4, hoursSinceOnset: 1,
    initialLossPct: 30, ratePct: 4, rateDecay: 1, airwayRisk: true,
    needs: {
      airway: { need: 'essential', why: 'A confused patient vomiting large volumes of blood can inhale it. Protecting the airway early (position, suction, the team that can intubate) comes before, and makes safe, the endoscopy.' },
      access: { need: 'essential', why: 'Blood products and drugs all depend on it.' },
      blood: { need: 'essential', why: 'Blood is being lost faster than the body can compensate. In variceal bleeding teams also avoid over-transfusing, because a higher portal pressure can worsen the bleed; the targets are a local-protocol matter and are not given here.' },
      endoscopy: { need: 'essential', why: 'Endoscopic banding is what stops most variceal bleeds; drugs that lower portal pressure (see [[drug.octreotide]]) and antibiotics are started alongside, by protocol.' },
      senior: { need: 'essential', why: 'This patient needs critical care, endoscopy and transfusion decisions at once; that takes senior help and more hands.' },
      'wait-hemoglobin': { need: 'delay', why: 'The hemoglobin will lag far behind a bleed this fast. The patient, not the laboratory, shows how much has been lost.' },
      observe: { need: 'delay', why: 'Every step without action adds to the loss and to the risk of aspiration.' },
    },
    traps: [
      'In massive hematemesis with a reduced level of consciousness the first threat is the airway, not the blood count.',
      'More blood is not always better in variceal bleeding: over-transfusion can raise portal pressure. Follow the local protocol.',
    ],
  },
  {
    id: 'diverticular-stable',
    title: 'Painless red blood from the rectum',
    history: 'A 74-year-old with known diverticular disease passed fresh blood into the toilet twice this morning, six hours ago and again an hour ago. No pain, no vomiting, no dizziness. No liver disease, no blood thinners, no anti-inflammatory drugs.',
    output: 'Stool: bright red blood mixed with maroon clots. No vomiting.',
    labs: ['Urea: normal', 'Clotting tests and platelets: normal'],
    source: 'lower',
    sourceWhy: 'Painless [[find.hematochezia|hematochezia]] in a stable older adult with diverticular disease, a normal urea and no upper-tract features fits [[cond.lower-gi-bleeding|lower gastrointestinal bleeding]]. Stability matters to this reasoning: red blood from the rectum WITH shock should make you think of a brisk upper bleed.',
    severityWhy: 'Pulse, pressure, breathing and mental state are all near normal and are not changing: a small loss so far.',
    baselineSystolic: 136, betaBlocked: false, baselineHemoglobin: 13.1, hoursSinceOnset: 6,
    initialLossPct: 8, ratePct: 1, rateDecay: 0.6, airwayRisk: false,
    needs: {
      airway: { need: 'not-now', why: 'Alert, not vomiting: nothing threatens the airway.' },
      access: { need: 'essential', why: 'A stable bleeding patient can become unstable; access and baseline samples (including one for the blood bank) are the safety net.' },
      blood: { need: 'not-now', why: 'There are no signs of significant loss. A sample for the blood bank is enough for now; this is reassessed if the trend changes.' },
      endoscopy: { need: 'not-now', why: 'Many diverticular bleeds stop by themselves, and [[proc.colonoscopy|colonoscopy]] is usually planned once the patient is stable rather than done as an emergency. Local pathways differ.' },
      senior: { need: 'reasonable', why: 'Discussing any bleeding patient with a senior is good practice even when stable.' },
      'wait-hemoglobin': { need: 'delay', why: 'A repeat hemoglobin is useful later for the trend, but nothing should wait for it: access and repeated observations come first.' },
      observe: { need: 'reasonable', why: 'Once access is in place, repeated observations ARE the plan for a stable patient. Observing instead of gaining access would be the error.' },
    },
    traps: [
      'Not every bleed is an emergency endoscopy: a small, slowing lower bleed needs access, repeated observations and a plan.',
      'Red blood from the rectum is not always a lower bleed. With shock, think of a fast upper bleed.',
    ],
  },
  {
    id: 'beta-blocked',
    title: 'Black stools and new confusion, pulse 74',
    history: 'An 81-year-old who takes a beta-blocker for atrial fibrillation and a daily antiplatelet tablet has had black stools since yesterday evening, about ten hours. The family say they have become muddled this morning. Their usual systolic pressure is about 150.',
    output: 'Stool: black, tarry, large amounts overnight. No vomiting.',
    labs: ['Urea: raised, more than the creatinine would explain', 'Lactate: raised'],
    source: 'upper',
    sourceWhy: 'Melena means the blood has been digested on its way through the gut, which points to the upper tract; there is no liver disease to suggest varices, and an antiplatelet drug raises the risk of an ulcer bleeding.',
    severityWhy: 'The pulse of 74 is false reassurance: the beta-blocker holds it down. New confusion, fast breathing, cold skin and a systolic pressure well below this patient\'s usual value show a large loss.',
    baselineSystolic: 150, betaBlocked: true, baselineHemoglobin: 13.4, hoursSinceOnset: 10,
    initialLossPct: 31, ratePct: 2, rateDecay: 1, airwayRisk: false,
    needs: {
      airway: { need: 'not-now', why: 'Confused but not vomiting and still protecting the airway: watch it closely, but access and blood come first here.' },
      access: { need: 'essential', why: 'Blood cannot be given without it.' },
      blood: { need: 'essential', why: 'Confusion and a falling pressure mean the organs are under-perfused. Older patients tolerate this poorly.' },
      endoscopy: { need: 'essential', why: 'The bleed is still going; endoscopy is how it is stopped.' },
      senior: { need: 'essential', why: 'A shocked, frail patient on drugs that affect bleeding needs senior decisions early.' },
      'wait-hemoglobin': { need: 'delay', why: 'The clinical picture already shows shock. Waiting for a number adds nothing and costs time.' },
      observe: { need: 'delay', why: 'The heart rate will not warn you: with a beta-blocker it barely rises while the pressure and the mental state get worse.' },
    },
    traps: [
      'A beta-blocker blunts the tachycardia of bleeding. A normal pulse does not mean a small bleed.',
      'Judge blood pressure against the patient\'s usual value: 120 systolic can be shock in someone who normally runs 150.',
    ],
  },
  {
    id: 'brisk-upper-red',
    title: 'Red blood from the rectum, and collapsing',
    history: 'A 66-year-old on an anticoagulant collapsed in the bathroom half an hour ago after passing a large amount of red blood. They had upper abdominal pain for a week. No liver disease. They are pale, sweating and muddled.',
    output: 'Stool: large volume of red and maroon blood with clots. One small vomit of dark material.',
    labs: ['Urea: raised, more than the creatinine would explain', 'Clotting time (INR): prolonged (on an anticoagulant)', 'Lactate: raised'],
    source: 'upper',
    sourceWhy: 'Red blood from the rectum usually means a lower source, but blood is a laxative: a very fast [[cond.upper-gi-bleeding|upper bleed]] can arrive at the rectum still red. Shock, upper abdominal pain, dark vomit and a raised urea all point upward, so the upper tract is examined first.',
    severityWhy: 'Collapse, confusion, a fast pulse and a falling systolic pressure: a large loss that is continuing.',
    baselineSystolic: 132, betaBlocked: false, baselineHemoglobin: 13.8, hoursSinceOnset: 0.5,
    initialLossPct: 32, ratePct: 3, rateDecay: 1, airwayRisk: false,
    needs: {
      airway: { need: 'not-now', why: 'Muddled but not vomiting blood: assess and watch the airway while access and blood are organised.' },
      access: { need: 'essential', why: 'Blood cannot be given without it.' },
      blood: { need: 'essential', why: 'This is [[cond.hemorrhagic-shock|hemorrhagic shock]]. The anticoagulant also needs a reversal decision, which is a senior and protocol matter.' },
      endoscopy: { need: 'essential', why: 'Upper endoscopy first: it is the likely source and it can be treated there.' },
      senior: { need: 'essential', why: 'Shock, an anticoagulant and an uncertain source need senior decisions at once.' },
      'wait-hemoglobin': { need: 'delay', why: 'Half an hour into a bleed the hemoglobin has hardly moved. It will mislead you.' },
      observe: { need: 'delay', why: 'The patient is already in shock; each step lost makes it deeper.' },
    },
    traps: [
      'Hematochezia with shock is an upper bleed until shown otherwise.',
      'Drugs that affect clotting change both the risk and the plan: always ask about them.',
    ],
  },
];

export const SCENARIO_BY_ID: Record<string, BleedScenario> = BLEED_SCENARIOS.reduce(
  (m, s) => { m[s.id] = s; return m; },
  {} as Record<string, BleedScenario>,
);

export const GENERAL_TRAPS: string[] = [
  'The first [[lab.hemoglobin|hemoglobin]] can be normal in a large acute bleed.',
  'Beta-blockers (and some pacemakers) hide tachycardia; fit young adults can hold their pressure until late.',
  'Trends matter more than one set of observations: a rising pulse and breathing rate, a narrowing pulse pressure and a change in mental state come before the systolic pressure falls.',
  'Resuscitation buys time; stopping the bleed (see [[proc.endoscopic-hemostasis]]) is the treatment.',
];

export const MODEL_LIMITS: string[] = [
  'One number (percent of blood volume missing) drives every vital sign; real patients vary widely with age, drugs and illness.',
  'One action per five-minute step is a game rule. Real teams do these things at the same time.',
  'Left out: intravenous fluids, drugs, clotting, re-bleeding, failed endoscopy, surgery and interventional radiology, urine output, and every transfusion threshold or volume.',
  'The loss bands are illustrative classroom bands, not a score, and the outcome is not a prediction.',
];

export const RELATED_PAGES: string[] = [
  'cond.upper-gi-bleeding', 'cond.variceal-bleeding', 'cond.lower-gi-bleeding', 'cond.hemorrhagic-shock',
  'find.hematemesis', 'find.melena', 'find.hematochezia', 'proc.upper-endoscopy', 'proc.endoscopic-hemostasis', 'lab.hemoglobin',
];

// ── state model ─────────────────────────────────────────────────────────────────────────────────────────────────────
export interface BleedState {
  step: number;
  /** total lost so far, percent of blood volume */
  lossPct: number;
  /** replaced so far, percent of blood volume */
  restoredPct: number;
  ratePct: number;
  access: boolean;
  bloodRequested: boolean;
  airwayProtected: boolean;
  seniorCalled: boolean;
  endoscopyCalledAt: number | null;
  controlled: boolean;
  unprotectedSteps: number;
  aspirated: boolean;
  collapsed: boolean;
  picks: ActionId[];
}

export function initialState(s: BleedScenario): BleedState {
  return {
    step: 0, lossPct: s.initialLossPct, restoredPct: 0, ratePct: s.ratePct,
    access: false, bloodRequested: false, airwayProtected: false, seniorCalled: false,
    endoscopyCalledAt: null, controlled: false, unprotectedSteps: 0, aspirated: false, collapsed: false, picks: [],
  };
}

export const effectiveLoss = (st: BleedState): number => Math.max(0, st.lossPct - st.restoredPct);
export const bloodRunning = (st: BleedState): boolean => st.access && st.bloodRequested;
export const isOver = (st: BleedState): boolean => st.collapsed || st.step >= MAX_STEPS;
export const endoscopyDelay = (st: BleedState): number =>
  ENDOSCOPY_DELAY_STEPS - (st.seniorCalled ? SENIOR_DELAY_REDUCTION_STEPS : 0);

/** One choice, then one time step. Pure: returns a new state. A finished run is returned unchanged. */
export function applyAction(s: BleedScenario, prev: BleedState, action: ActionId): BleedState {
  if (isOver(prev)) return prev;
  const st: BleedState = { ...prev, picks: prev.picks.concat(action), step: prev.step + 1 };
  if (action === 'airway') st.airwayProtected = true;
  if (action === 'access') st.access = true;
  if (action === 'blood') st.bloodRequested = true;
  if (action === 'senior') st.seniorCalled = true;
  if (action === 'endoscopy' && st.endoscopyCalledAt === null) st.endoscopyCalledAt = st.step;

  if (!st.controlled && st.endoscopyCalledAt !== null && st.step - st.endoscopyCalledAt >= endoscopyDelay(st)) st.controlled = true;
  if (!st.controlled) {
    st.lossPct = Math.min(MAX_LOSS_PCT, st.lossPct + st.ratePct);
    st.ratePct = st.ratePct * s.rateDecay;
  }
  if (bloodRunning(st)) st.restoredPct = Math.min(st.lossPct, st.restoredPct + BLOOD_RESTORE_PCT_PER_STEP);
  if (s.airwayRisk && !st.airwayProtected) {
    st.unprotectedSteps += 1;
    if (st.unprotectedSteps >= ASPIRATION_AFTER_STEPS) st.aspirated = true;
  }
  if (effectiveLoss(st) >= COLLAPSE_PCT) st.collapsed = true;
  return st;
}

export function runActions(s: BleedScenario, actions: ActionId[]): BleedState {
  return actions.reduce((st, a) => applyAction(s, st, a), initialState(s));
}

export function vitalsOf(s: BleedScenario, st: BleedState): Vitals {
  return vitalsFor(effectiveLoss(st), { baselineSystolic: s.baselineSystolic, betaBlocked: s.betaBlocked, aspirated: st.aspirated });
}

export interface Observation { label: string; minutes: number; vitals: Vitals }

/** Two sets of observations for the first screen: before arrival and on arrival, so the learner reads a trend */
export function presentationTrend(s: BleedScenario): Observation[] {
  const o = { baselineSystolic: s.baselineSystolic, betaBlocked: s.betaBlocked };
  // walk the bleed backwards: a decaying bleed was faster earlier
  let loss = s.initialLossPct;
  let rate = s.ratePct;
  for (let i = 0; i < TREND_STEPS_BEFORE_ARRIVAL; i++) {
    rate = s.rateDecay > 0 ? rate / s.rateDecay : rate;
    loss = Math.max(0, loss - rate);
  }
  const before = TREND_STEPS_BEFORE_ARRIVAL * STEP_MINUTES;
  return [
    { label: `${before} minutes before arrival`, minutes: -before, vitals: vitalsFor(loss, o) },
    { label: 'On arrival', minutes: 0, vitals: vitalsFor(s.initialLossPct, o) },
  ];
}

export const firstHemoglobin = (s: BleedScenario): number => measuredHemoglobin(s.baselineHemoglobin, s.initialLossPct, s.hoursSinceOnset);
export const scenarioSeverity = (s: BleedScenario): Severity => classifyLoss(s.initialLossPct);

/** Every set of observations of a run, from arrival onward (for the chart and its table) */
export function timeline(s: BleedScenario, picks: ActionId[]): { state: BleedState; vitals: Vitals; minutes: number; action: ActionId | null }[] {
  let st = initialState(s);
  const out = [{ state: st, vitals: vitalsOf(s, st), minutes: 0, action: null as ActionId | null }];
  for (let i = 0; i < picks.length; i++) {
    const next = applyAction(s, st, picks[i]);
    if (next === st) break;
    st = next;
    out.push({ state: st, vitals: vitalsOf(s, st), minutes: st.step * STEP_MINUTES, action: picks[i] });
  }
  return out;
}

// ── debrief ─────────────────────────────────────────────────────────────────────────────────────────────────────────
export type Outcome = 'stabilised' | 'still-unstable' | 'collapsed';
export const OUTCOME_LABEL: Record<Outcome, string> = {
  stabilised: 'Stabilised: the bleed is controlled or has settled and the circulation is recovering',
  'still-unstable': 'Still unstable: the patient needs continuing resuscitation',
  collapsed: 'Collapsed: the loss outran the resuscitation',
};

export function outcomeOf(st: BleedState): Outcome {
  if (st.collapsed) return 'collapsed';
  const settled = st.controlled || st.ratePct < RATE_SETTLED_PCT;
  return settled && effectiveLoss(st) < STABLE_BELOW_PCT && !st.aspirated ? 'stabilised' : 'still-unstable';
}

export type ActionVerdict = 'done' | 'missed' | 'sensible' | 'not-needed-now' | 'lost-time' | 'not-chosen';
export interface ActionReview { id: ActionId; need: Need; takenAtStep: number | null; verdict: ActionVerdict; why: string }

export interface Debrief {
  sourceCorrect: boolean;
  severityCorrect: boolean;
  actions: ActionReview[];
  outcome: Outcome;
  notes: string[];
  points: number;
  maxPoints: number;
}

function verdictFor(need: Need, taken: boolean): ActionVerdict {
  if (need === 'essential') return taken ? 'done' : 'missed';
  if (need === 'reasonable') return taken ? 'sensible' : 'not-chosen';
  if (need === 'not-now') return taken ? 'not-needed-now' : 'not-chosen';
  return taken ? 'lost-time' : 'not-chosen';
}

/** Points: source, severity, one per essential action taken, one for losing no time, one for a stabilised patient */
export function debrief(s: BleedScenario, answer: { source: SourceId | null; severity: Severity | null }, st: BleedState): Debrief {
  const actions: ActionReview[] = ACTIONS.map((id) => {
    const at = st.picks.indexOf(id);
    const need = s.needs[id].need;
    return { id, need, takenAtStep: at < 0 ? null : at + 1, verdict: verdictFor(need, at >= 0), why: s.needs[id].why };
  });
  const sourceCorrect = answer.source === s.source;
  const severityCorrect = answer.severity === scenarioSeverity(s);
  const outcome = outcomeOf(st);
  const essentials = actions.filter((a) => a.need === 'essential');
  const lostTime = actions.some((a) => a.verdict === 'lost-time');
  const notes: string[] = [];
  if (st.bloodRequested && !st.access) notes.push('Blood was asked for but never ran: it cannot be given without intravenous access.');
  else if (st.bloodRequested && st.picks.indexOf('blood') < st.picks.indexOf('access')) notes.push('Blood was asked for before there was access; it only started running once the access was in.');
  if (st.aspirated) notes.push('The airway was at risk and was left unprotected for too long: the patient inhaled blood and the oxygen saturation fell.');
  if (st.controlled) notes.push(`Endoscopy controlled the bleed${st.seniorCalled ? '; senior help brought it forward' : ''}.`);
  else if (st.endoscopyCalledAt !== null) notes.push('Endoscopy was called, but the run ended before the bleeding point was treated. Calling earlier leaves time for it.');
  if (st.collapsed) notes.push('The run ended early because the loss reached the point of collapse.');
  const points = (sourceCorrect ? 1 : 0) + (severityCorrect ? 1 : 0) + essentials.filter((a) => a.verdict === 'done').length
    + (lostTime ? 0 : 1) + (outcome === 'stabilised' ? 1 : 0);
  return { sourceCorrect, severityCorrect, actions, outcome, notes, points, maxPoints: 4 + essentials.length };
}

// ── small practice record (best points per scenario) ────────────────────────────────────────────────────────────────
export type BestScores = Record<string, number>;

/** Reads the stored record defensively: anything unexpected is dropped */
export function parseBest(raw: string | null | undefined): BestScores {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    const out: BestScores = {};
    const record = data as Record<string, unknown>;
    Object.keys(record).forEach((k) => {
      const v = record[k];
      if (SCENARIO_BY_ID[k] && typeof v === 'number' && isFinite(v) && v >= 0) out[k] = Math.floor(v);
    });
    return out;
  } catch {
    return {};
  }
}

export function recordBest(best: BestScores, scenarioId: string, points: number): BestScores {
  if (!SCENARIO_BY_ID[scenarioId] || (best[scenarioId] ?? -1) >= points) return best;
  return { ...best, [scenarioId]: points };
}

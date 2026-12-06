/**
 * Thyroid axis lab: a small rule model of a three-level hormone feedback loop
 * (hypothalamus → pituitary → gland → target tissues), used for the thyroid axis and, with other labels, the
 * cortisol axis.
 *
 * Education only. The model is simplified, not validated and not reviewed by a clinician. It works in RELATIVE
 * units (1 = the middle of an illustrative reference interval) and reports DIRECTIONS (low / within / high). It has
 * no laboratory units, cannot take a real result as input, and says nothing about treatment or doses.
 *
 * THE MODEL (steady state only, no time course):
 *   level        = glandOutput + outsideHormone                       (what feeds back and acts on tissues)
 *   centralDrive = hypothalamicDrive × min(MAX_CENTRAL_DRIVE, exp(−FEEDBACK_STEEPNESS × (level − setPoint)))
 *   trophic      = min(pituitaryCeiling, centralDrive) + pituitaryAutonomous
 *   glandOutput  = glandCapacity × trophic × (1 + GLAND_HALF_SATURATION) / (trophic + GLAND_HALF_SATURATION)
 *                  + glandAutonomous
 * The right-hand side falls as `level` rises, so there is exactly one steady state; it is found by bisection.
 *
 * WHAT IT LEAVES OUT (on purpose): time (hormone half-lives, the weeks TSH needs to settle, daily rhythms and
 * pulses), T3 and conversion of T4 to T3, binding proteins and total-hormone assays, assay interference, antibodies,
 * pregnancy, age, children, drugs other than "hormone from outside", hormone resistance, separate feedback on the
 * hypothalamus and the pituitary (lumped into one central drive), and every numeric laboratory value.
 */

// ───────────────────────────────── constants ─────────────────────────────────

/** How sharply central drive falls as the hormone level rises (log-linear: a small hormone change moves the trophic hormone a lot). Illustrative. */
export const FEEDBACK_STEEPNESS = 8;
/** The largest central drive the model allows, as a multiple of normal. Illustrative. */
export const MAX_CENTRAL_DRIVE = 60;
/** Trophic hormone level at which a gland of normal capacity makes half of its maximum output (relative units). */
export const GLAND_HALF_SATURATION = 1;
/** A healthy pituitary can pass on any central drive the model produces. */
export const NORMAL_PITUITARY_CEILING = MAX_CENTRAL_DRIVE;
/** Illustrative reference interval for the trophic hormone (TSH or ACTH), relative units; wide because it is read on a log scale. */
export const TROPHIC_REFERENCE = { low: 0.4, high: 2.5 } as const;
/** Illustrative reference interval for the gland hormone (free T4 or cortisol), relative units. */
export const HORMONE_REFERENCE = { low: 0.8, high: 1.2 } as const;
/** Axis limits of the two-axis map (trophic on a log scale, hormone on a linear scale). */
export const MAP_LIMITS = { trophicMin: 0.01, trophicMax: 100, hormoneMin: 0, hormoneMax: 2 } as const;
/** Bisection settings for the steady state. */
export const SOLVER = { lower: 0, upper: 10, iterations: 60 } as const;

export const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';
export const SCOPE_NOTE =
  'This lab shows directions in relative units on illustrative intervals. It cannot take a real result, does not interpret anyone\'s blood tests and says nothing about starting, stopping or changing a medicine. Real intervals depend on the laboratory, the assay, age and pregnancy.';

// ───────────────────────────────── types ─────────────────────────────────

export type AxisId = 'thyroid' | 'cortisol';
export type Direction = 'low' | 'normal' | 'high';
export type FaultSite = 'none' | 'gland' | 'pituitary' | 'outside' | 'whole-body';

export const DIRECTIONS: Direction[] = ['low', 'normal', 'high'];
export const DIRECTION_LABEL: Record<Direction, string> = { low: 'Low', normal: 'Within interval', high: 'High' };

/** The knobs of the loop. Every value is relative to a healthy adult (see DEFAULT_PARAMS). */
export interface AxisParams {
  /** Strength of the hypothalamic signal (1 = normal). */
  hypothalamicDrive: number;
  /** Hormone level the centre defends (1 = normal). */
  setPoint: number;
  /** The most trophic hormone the pituitary can release under drive. */
  pituitaryCeiling: number;
  /** Trophic hormone released regardless of feedback (an adenoma). */
  pituitaryAutonomous: number;
  /** Gland output when the trophic hormone is exactly normal (1 = normal). */
  glandCapacity: number;
  /** Gland output made regardless of the trophic hormone. */
  glandAutonomous: number;
  /** Hormone, or a drug acting like it, that comes from outside the body. */
  outsideHormone: number;
  /** Whether the usual blood test of the gland hormone also measures the outside hormone. */
  outsideIsMeasured: boolean;
}

export const DEFAULT_PARAMS: AxisParams = {
  hypothalamicDrive: 1,
  setPoint: 1,
  pituitaryCeiling: NORMAL_PITUITARY_CEILING,
  pituitaryAutonomous: 0,
  glandCapacity: 1,
  glandAutonomous: 0,
  outsideHormone: 0,
  outsideIsMeasured: true,
};

export interface AxisResult {
  /** Hypothalamic releasing signal reaching the pituitary (TRH or CRH), relative units. */
  releasing: number;
  /** Trophic hormone in blood (TSH or ACTH). */
  trophic: number;
  /** What the gland itself makes. */
  glandOutput: number;
  /** What the usual blood test of the gland hormone reports (free T4 or cortisol). */
  measured: number;
  /** Hormone effect on target tissues and on the feedback sensors (gland output plus outside hormone). */
  tissueLevel: number;
  trophicDirection: Direction;
  hormoneDirection: Direction;
  tissueDirection: Direction;
}

export interface AxisState {
  id: string;
  axis: AxisId;
  title: string;
  /** One line: what is broken, in plain words. */
  lesion: string;
  site: FaultSite;
  /** Only the values that differ from DEFAULT_PARAMS. */
  params: Partial<AxisParams>;
  /** Why the two results move the way they do (may contain [[links]]). */
  explanation: string;
  /** Expected clinical features, as commonly taught (may contain [[links]]). */
  features: string[];
  /** A caution about how real results differ from the tidy pattern. */
  caveat: string;
  /** Directions that are also taught as correct for this state, besides the modeled one. */
  alsoAccepted?: { trophic?: Direction[]; hormone?: Direction[] };
  /** False for states whose pattern is too variable to ask "where is the fault?". */
  inReverse: boolean;
  /** Page to read next. */
  linkId: string;
}

export interface AxisInfo {
  id: AxisId;
  title: string;
  hypothalamus: string;
  releasing: string;
  pituitary: string;
  trophic: string;
  gland: string;
  hormone: string;
  /** Short name of the blood test of the gland hormone. */
  measuredName: string;
  tissues: string;
  intro: string;
  seeAlso: string[];
}

// ───────────────────────────────── the engine ─────────────────────────────────

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function withDefaults(params: Partial<AxisParams>): AxisParams {
  return { ...DEFAULT_PARAMS, ...params };
}

/** Central drive (the releasing signal) for a given hormone level at the sensors. Falls as the level rises. */
export function centralDrive(level: number, p: AxisParams): number {
  return p.hypothalamicDrive * Math.min(MAX_CENTRAL_DRIVE, Math.exp(-FEEDBACK_STEEPNESS * (level - p.setPoint)));
}

/** Trophic hormone for a given hormone level at the sensors. */
export function trophicFor(level: number, p: AxisParams): number {
  return Math.min(p.pituitaryCeiling, centralDrive(level, p)) + p.pituitaryAutonomous;
}

/** Gland output for a given trophic hormone level: rises with the trophic hormone and levels off. */
export function glandOutputFor(trophic: number, p: AxisParams): number {
  const t = Math.max(0, trophic);
  return p.glandCapacity * t * (1 + GLAND_HALF_SATURATION) / (t + GLAND_HALF_SATURATION) + p.glandAutonomous;
}

export function classify(value: number, reference: { low: number; high: number }): Direction {
  return value < reference.low ? 'low' : value > reference.high ? 'high' : 'normal';
}

/** Steady state of the loop for a set of parameters. */
export function solveAxis(partial: Partial<AxisParams> = {}): AxisResult {
  const p = withDefaults(partial);
  // residual(level) = what the loop would deliver at this level − the level itself; strictly decreasing in level
  const residual = (level: number) => glandOutputFor(trophicFor(level, p), p) + p.outsideHormone - level;
  let lo: number = SOLVER.lower;
  let hi: number = SOLVER.upper;
  for (let i = 0; i < SOLVER.iterations; i++) {
    const mid = (lo + hi) / 2;
    if (residual(mid) > 0) lo = mid; else hi = mid;
  }
  const tissueLevel = (lo + hi) / 2;
  const trophic = trophicFor(tissueLevel, p);
  const glandOutput = glandOutputFor(trophic, p);
  const measured = glandOutput + (p.outsideIsMeasured ? p.outsideHormone : 0);
  return {
    releasing: centralDrive(tissueLevel, p),
    trophic,
    glandOutput,
    measured,
    tissueLevel,
    trophicDirection: classify(trophic, TROPHIC_REFERENCE),
    hormoneDirection: classify(measured, HORMONE_REFERENCE),
    tissueDirection: classify(tissueLevel, HORMONE_REFERENCE),
  };
}

/** Position on the two-axis map as fractions 0–1 (x: gland hormone, linear; y: trophic hormone, log; 0 = bottom). */
export function mapPosition(result: Pick<AxisResult, 'trophic' | 'measured'>): { x: number; y: number } {
  const { trophicMin, trophicMax, hormoneMin, hormoneMax } = MAP_LIMITS;
  const x = clamp((result.measured - hormoneMin) / (hormoneMax - hormoneMin), 0, 1);
  const t = clamp(result.trophic, trophicMin, trophicMax);
  const y = (Math.log(t) - Math.log(trophicMin)) / (Math.log(trophicMax) - Math.log(trophicMin));
  return { x, y };
}

/** The reference box on the same 0–1 map coordinates. */
export function referenceBox(): { x0: number; x1: number; y0: number; y1: number } {
  const a = mapPosition({ trophic: TROPHIC_REFERENCE.low, measured: HORMONE_REFERENCE.low });
  const b = mapPosition({ trophic: TROPHIC_REFERENCE.high, measured: HORMONE_REFERENCE.high });
  return { x0: a.x, x1: b.x, y0: a.y, y1: b.y };
}

/** Signal strength 0–1 for the diagram's arrows (log scale: 0.5 = normal). */
export function signalStrength(value: number): number {
  const { trophicMin, trophicMax } = MAP_LIMITS;
  const v = clamp(value, trophicMin, trophicMax);
  return (Math.log(v) - Math.log(trophicMin)) / (Math.log(trophicMax) - Math.log(trophicMin));
}

/** Words for a signal compared with normal, for text alternatives. */
export function strengthWord(value: number): string {
  if (value < 0.1) return 'almost absent';
  if (value < 0.6) return 'weak';
  if (value <= 1.6) return 'about normal';
  if (value <= 5) return 'strong';
  return 'very strong';
}

// ───────────────────────────────── axes ─────────────────────────────────

export const AXES: AxisInfo[] = [
  {
    id: 'thyroid',
    title: 'Thyroid axis',
    hypothalamus: 'Hypothalamus',
    releasing: 'TRH',
    pituitary: 'Anterior pituitary',
    trophic: 'TSH',
    gland: 'Thyroid',
    hormone: 'T4 and T3',
    measuredName: 'Free T4',
    tissues: 'Target tissues',
    intro:
      'The [[anat.hypothalamus|hypothalamus]] releases TRH (thyrotropin-releasing hormone), the [[anat.pituitary-gland|pituitary]] answers with TSH (thyroid-stimulating hormone), and the [[anat.thyroid-gland|thyroid]] answers with thyroid hormone. Thyroid hormone then turns the two upper levels down: [[phys.hormone-feedback|negative feedback]]. Because the pituitary reacts strongly to small changes, [[lab.tsh|TSH]] usually moves first and furthest; [[lab.free-t4|free T4]] shows what the gland delivers.',
    seeAlso: ['phys.thyroid-hormone-physiology', 'phys.hormone-feedback', 'panel.thyroid', 'cond.hypothyroidism', 'cond.hyperthyroidism'],
  },
  {
    id: 'cortisol',
    title: 'Cortisol axis',
    hypothalamus: 'Hypothalamus',
    releasing: 'CRH',
    pituitary: 'Anterior pituitary',
    trophic: 'ACTH',
    gland: 'Adrenal cortex',
    hormone: 'Cortisol',
    measuredName: 'Cortisol',
    tissues: 'Target tissues',
    intro:
      'The same loop with other names: CRH (corticotropin-releasing hormone) from the [[anat.hypothalamus|hypothalamus]], ACTH (adrenocorticotropic hormone) from the [[anat.pituitary-gland|pituitary]] and cortisol from the [[anat.adrenal-cortex|adrenal cortex]], which feeds back on both upper levels ([[phys.hpa-axis|the HPA axis]]). Real cortisol and ACTH also follow a strong daily rhythm and rise with stress, which this steady-state model leaves out; that is why real testing relies on timed samples and stimulation or suppression tests.',
    seeAlso: ['phys.hpa-axis', 'phys.circadian-hormone-rhythms', 'lab.cortisol', 'cond.adrenal-insufficiency', 'cond.cushing-syndrome'],
  },
];

export const AXIS_BY_ID: Record<AxisId, AxisInfo> = { thyroid: AXES[0], cortisol: AXES[1] };

// ───────────────────────────────── states ─────────────────────────────────

export const AXIS_STATES: AxisState[] = [
  // ── thyroid ──
  {
    id: 'thyroid.normal', axis: 'thyroid', title: 'Healthy loop', lesion: 'Nothing is broken.', site: 'none',
    params: {},
    explanation: 'Each level answers the one above and thyroid hormone holds the upper levels in check, so both results sit inside their intervals.',
    features: ['No features of thyroid disease.', 'Use this state to see the normal signal strengths before breaking the loop.'],
    caveat: 'A person can be well with a result just outside an interval, and unwell with results inside it: intervals describe populations, not individuals.',
    inReverse: false, linkId: 'phys.thyroid-hormone-physiology',
  },
  {
    id: 'thyroid.primary-hypothyroidism', axis: 'thyroid', title: 'Primary hypothyroidism', lesion: 'The thyroid cannot make enough hormone.', site: 'gland',
    params: { glandCapacity: 0.15 },
    explanation: 'The failing gland makes little hormone, so the brake on the upper levels is released and the pituitary pushes TSH high. The gland cannot answer, so free T4 stays low: high TSH with low free T4 points at the gland itself ([[cond.hypothyroidism]]).',
    features: ['Tiredness, weight gain and feeling cold ([[find.temperature-intolerance|cold intolerance]]).', 'Dry skin, constipation, slow thinking and low mood.', 'Slow heart rate and slow-relaxing reflexes.', 'Sometimes a [[find.goiter|goiter]]; the severe end is [[cond.myxedema-coma]].'],
    caveat: 'Features develop slowly and are easy to miss, especially in older adults.',
    inReverse: true, linkId: 'cond.hypothyroidism',
  },
  {
    id: 'thyroid.subclinical-hypothyroidism', axis: 'thyroid', title: 'Subclinical hypothyroidism', lesion: 'The thyroid is mildly underactive; extra TSH keeps it going.', site: 'gland',
    params: { glandCapacity: 0.55 },
    explanation: 'A mildly failing gland still reaches a free T4 inside the interval, but only because the pituitary drives it harder. TSH is the more sensitive signal: it leaves its interval while free T4 has only slipped toward the lower edge.',
    features: ['Often no symptoms, or mild non-specific ones.', 'It is a laboratory pattern, not a description of how the person feels.', 'It may settle or progress to overt [[cond.hypothyroidism|hypothyroidism]]; results are usually repeated before a label is given.'],
    caveat: 'Whether and when to treat is a matter of clinical judgment and guidelines differ; a single raised TSH can also be temporary, for example while recovering from another illness.',
    inReverse: true, linkId: 'cond.hypothyroidism',
  },
  {
    id: 'thyroid.primary-hyperthyroidism', axis: 'thyroid', title: 'Primary hyperthyroidism', lesion: 'The thyroid makes hormone without being told to.', site: 'gland',
    params: { glandAutonomous: 1.2 },
    explanation: 'The gland produces hormone on its own (stimulated by antibodies in [[cond.graves-disease]], or from autonomous nodules). The high level presses hard on the brake, so TSH is suppressed: low TSH with high free T4 ([[cond.hyperthyroidism]]).',
    features: ['Weight loss despite a good appetite, feeling hot and sweating ([[find.temperature-intolerance|heat intolerance]]).', 'Tremor, anxiety and poor sleep.', 'Fast heart rate and palpitations; atrial fibrillation can occur.', 'A [[find.goiter|goiter]]; eye signs such as [[find.exophthalmos|exophthalmos]] suggest Graves disease. The severe end is [[cond.thyroid-storm]].'],
    caveat: 'Occasionally T3 is raised while free T4 is still inside its interval; this model does not show T3.',
    inReverse: true, linkId: 'cond.hyperthyroidism',
  },
  {
    id: 'thyroid.subclinical-hyperthyroidism', axis: 'thyroid', title: 'Subclinical hyperthyroidism', lesion: 'The thyroid makes a little hormone on its own.', site: 'gland',
    params: { glandAutonomous: 0.75 },
    explanation: 'A small autonomous output nudges the hormone level up. The pituitary notices long before free T4 leaves its interval and cuts TSH: low TSH with free T4 still inside the interval, toward its upper edge.',
    features: ['Often no symptoms.', 'In older adults it is linked with atrial fibrillation and bone loss.', 'Results are usually repeated, because a low TSH has other causes.'],
    caveat: 'Illness, some medicines and early pregnancy can also lower TSH; whether to treat depends on the person and guidelines differ.',
    inReverse: true, linkId: 'cond.hyperthyroidism',
  },
  {
    id: 'thyroid.pituitary-failure', axis: 'thyroid', title: 'Pituitary failure (central hypothyroidism)', lesion: 'The pituitary cannot release enough TSH.', site: 'pituitary',
    params: { pituitaryCeiling: 0.2 },
    explanation: 'The thyroid is healthy but nobody is driving it. Free T4 falls, and the TSH that should have risen in answer does not: a low free T4 with a TSH that is low, or "inappropriately normal", points above the gland ([[cond.hypopituitarism]]).',
    features: ['The features of hypothyroidism, often milder.', 'Usually other pituitary hormones are missing too: look for signs of low cortisol and low sex hormones.', 'Headache or loss of the outer visual fields if a mass is the cause ([[cond.pituitary-adenoma]]).'],
    caveat: 'TSH alone can look normal here, so it misses this diagnosis; free T4 has to be measured as well. A missing cortisol supply matters most, because it is the dangerous one.',
    alsoAccepted: { trophic: ['normal'] },
    inReverse: true, linkId: 'cond.hypopituitarism',
  },
  {
    id: 'thyroid.tsh-adenoma', axis: 'thyroid', title: 'TSH-secreting adenoma', lesion: 'A pituitary tumor releases TSH and ignores the feedback.', site: 'pituitary',
    params: { pituitaryAutonomous: 3 },
    explanation: 'The tumor keeps releasing TSH however high the hormone level is. The healthy thyroid obeys, so free T4 is high, and TSH is not suppressed as it should be: high free T4 with a TSH that is high or "inappropriately normal". The hypothalamic signal (TRH) is the one that is turned down.',
    features: ['The features of [[cond.hyperthyroidism|hyperthyroidism]] with a [[find.goiter|goiter]].', 'Possibly headache or loss of the outer visual fields from the tumor ([[cond.pituitary-adenoma]]).', 'Rare.'],
    caveat: 'The same pattern is seen with resistance to thyroid hormone and with assay interference, which are not modeled here; it always needs specialist assessment.',
    alsoAccepted: { trophic: ['normal'] },
    inReverse: true, linkId: 'cond.pituitary-adenoma',
  },
  {
    id: 'thyroid.levothyroxine-excess', axis: 'thyroid', title: 'Levothyroxine excess', lesion: 'More thyroid hormone is taken than the body needs.', site: 'outside',
    params: { glandCapacity: 0.15, outsideHormone: 1.4 },
    explanation: 'Thyroid hormone taken as a tablet ([[drug.levothyroxine]]) is measured as free T4 and presses on the brake exactly like the body\'s own. Free T4 is high and TSH is suppressed; the person\'s own gland, here underactive to begin with, is switched off further.',
    features: ['The features of [[cond.hyperthyroidism|hyperthyroidism]]: palpitations, tremor, weight loss, feeling hot.', 'No goiter and no eye signs from the excess itself.', 'Over years, a suppressed TSH is linked with atrial fibrillation and bone loss.'],
    caveat: 'From TSH and free T4 alone this looks the same as an overactive gland; the history tells them apart. Any change to a medicine is a decision for the prescriber, never for this tool.',
    inReverse: true, linkId: 'drug.levothyroxine',
  },
  {
    id: 'thyroid.non-thyroidal-illness', axis: 'thyroid', title: 'Non-thyroidal illness', lesion: 'A severe illness elsewhere resets the whole axis; the glands are healthy.', site: 'whole-body',
    params: { setPoint: 0.8 },
    explanation: 'During severe illness or starvation the body turns the axis down: less T4 is converted to active T3 and the centre defends a lower level. In the model both results slide toward the lower edge of their intervals. In real patients T3 falls first, TSH is low-normal or low, and free T4 falls only in more severe illness.',
    features: ['The features are those of the underlying illness, not of thyroid disease.', 'The classic finding is a low T3, which this map does not show.', 'During recovery TSH can rise above its interval for a while before settling.'],
    caveat: 'Thyroid tests are hard to read in the acutely ill and are often repeated after recovery. The pattern varies; treat the directions here as one example.',
    alsoAccepted: { trophic: ['low'], hormone: ['low'] },
    inReverse: false, linkId: 'phys.thyroid-hormone-physiology',
  },
  // ── cortisol ──
  {
    id: 'cortisol.normal', axis: 'cortisol', title: 'Healthy loop', lesion: 'Nothing is broken.', site: 'none',
    params: {},
    explanation: 'Cortisol holds CRH and ACTH in check, so both results sit inside their intervals (for the time of day, in real life).',
    features: ['No features of adrenal or pituitary disease.', 'Use this state to see the normal signal strengths before breaking the loop.'],
    caveat: 'Real cortisol peaks in the early morning and is lowest around midnight, so a single value means little without its time.',
    inReverse: false, linkId: 'phys.hpa-axis',
  },
  {
    id: 'cortisol.primary-adrenal-insufficiency', axis: 'cortisol', title: 'Primary adrenal insufficiency', lesion: 'The adrenal cortex cannot make enough cortisol.', site: 'gland',
    params: { glandCapacity: 0.15 },
    explanation: 'The failing cortex makes little cortisol, the brake is released and ACTH climbs: high ACTH with low cortisol points at the adrenal gland ([[cond.adrenal-insufficiency]]).',
    features: ['Tiredness, weight loss, nausea, dizziness on standing and low blood pressure.', 'Darkening of the skin and mouth lining, driven by the high ACTH ([[find.addisonian-hyperpigmentation]]).', 'Low sodium and high potassium, because aldosterone is lost as well.', 'Stress or illness can tip it into [[cond.adrenal-crisis]].'],
    caveat: 'A single cortisol often cannot settle the question; the usual check is whether the gland can answer a test dose of ACTH ([[proc.acth-stimulation-test]]).',
    inReverse: true, linkId: 'cond.adrenal-insufficiency',
  },
  {
    id: 'cortisol.pituitary-failure', axis: 'cortisol', title: 'Secondary adrenal insufficiency (pituitary failure)', lesion: 'The pituitary cannot release enough ACTH.', site: 'pituitary',
    params: { pituitaryCeiling: 0.2 },
    explanation: 'Without ACTH the healthy adrenal cortex is not driven, and cortisol falls. The ACTH that should have risen does not: low cortisol with ACTH low or "inappropriately normal" points above the gland ([[cond.hypopituitarism]]).',
    features: ['Tiredness, weakness, nausea and low blood glucose.', 'No skin darkening, because ACTH is not raised.', 'Potassium is usually normal: aldosterone does not depend much on ACTH.', 'Other pituitary hormones are often missing as well.'],
    caveat: 'Soon after the pituitary fails the adrenal can still answer a test dose of ACTH, so the stimulation test can look falsely reassuring.',
    alsoAccepted: { trophic: ['normal'] },
    inReverse: true, linkId: 'cond.hypopituitarism',
  },
  {
    id: 'cortisol.acth-adenoma', axis: 'cortisol', title: 'ACTH-secreting pituitary adenoma (Cushing disease)', lesion: 'A pituitary tumor releases ACTH and largely ignores the feedback.', site: 'pituitary',
    params: { pituitaryAutonomous: 3 },
    explanation: 'The tumor keeps releasing ACTH although cortisol is high. The adrenal cortex obeys: high cortisol with an ACTH that is high or "inappropriately normal" ([[cond.cushing-syndrome]]). An ACTH-producing tumor elsewhere in the body gives the same pair of directions.',
    features: ['Weight gain around the trunk, a round face, thin skin, easy bruising and purple stretch marks ([[find.cushingoid-features]]).', 'Weakness of the thigh and shoulder muscles.', 'High blood pressure and high blood glucose.'],
    caveat: 'Raised cortisol is confirmed with tests of the rhythm and of suppression ([[proc.dexamethasone-suppression-test]]), not with one random sample.',
    alsoAccepted: { trophic: ['normal'] },
    inReverse: true, linkId: 'cond.cushing-syndrome',
  },
  {
    id: 'cortisol.adrenal-tumor', axis: 'cortisol', title: 'Cortisol-secreting adrenal tumor', lesion: 'An adrenal tumor makes cortisol without being told to.', site: 'gland',
    params: { glandAutonomous: 1.2 },
    explanation: 'The tumor\'s cortisol presses on the brake and ACTH is suppressed: high cortisol with low ACTH points at the adrenal gland. The rest of the cortex, no longer driven, shrinks.',
    features: ['The same body changes as other causes of [[cond.cushing-syndrome]] ([[find.cushingoid-features]]).', 'No skin darkening, because ACTH is low.'],
    caveat: 'ACTH is what separates this from a pituitary or ectopic source; cortisol alone cannot.',
    inReverse: true, linkId: 'cond.cushing-syndrome',
  },
  {
    id: 'cortisol.glucocorticoid-treatment', axis: 'cortisol', title: 'Long-term glucocorticoid medicine', lesion: 'A steroid medicine does cortisol\'s job and switches the axis off.', site: 'outside',
    params: { outsideHormone: 1.5, outsideIsMeasured: false },
    explanation: 'The medicine presses on the brake like cortisol, so CRH and ACTH fall and the person\'s own cortex stops making cortisol. Many synthetic steroids are not picked up by the cortisol test, so measured cortisol is LOW although the tissues see too much steroid effect.',
    features: ['With long or high exposure: the body changes of [[cond.cushing-syndrome]] ([[find.cushingoid-features]]).', 'The person\'s own axis is asleep: if the medicine stops suddenly, or illness raises the need, cortisol can be dangerously short ([[cond.adrenal-crisis]]).', 'This is why people on long-term steroids are taught [[proc.sick-day-rules|sick day rules]].'],
    caveat: 'Some steroid medicines ([[drug.hydrocortisone]] is cortisol itself) are measured by the test, which changes the picture. How a steroid is reduced is decided by the prescriber.',
    inReverse: true, linkId: 'cond.adrenal-insufficiency',
  },
];

export const STATE_BY_ID: Record<string, AxisState> = AXIS_STATES.reduce((acc, s) => { acc[s.id] = s; return acc; }, {} as Record<string, AxisState>);

export function statesFor(axis: AxisId): AxisState[] {
  return AXIS_STATES.filter((s) => s.axis === axis);
}

export function solveState(state: AxisState): AxisResult {
  return solveAxis(state.params);
}

// ───────────────────────────────── predict mode ─────────────────────────────────

export interface Prediction { trophic: Direction; hormone: Direction }

export interface PredictionMark {
  trophicCorrect: boolean;
  hormoneCorrect: boolean;
  allCorrect: boolean;
  /** Every direction counted as correct, the modeled one first. */
  acceptedTrophic: Direction[];
  acceptedHormone: Direction[];
}

function uniqueDirections(list: Direction[]): Direction[] {
  return list.filter((d, i) => list.indexOf(d) === i);
}

export function acceptedDirections(state: AxisState): { trophic: Direction[]; hormone: Direction[] } {
  const r = solveState(state);
  return {
    trophic: uniqueDirections([r.trophicDirection].concat(state.alsoAccepted?.trophic ?? [])),
    hormone: uniqueDirections([r.hormoneDirection].concat(state.alsoAccepted?.hormone ?? [])),
  };
}

export function markPrediction(state: AxisState, prediction: Prediction): PredictionMark {
  const accepted = acceptedDirections(state);
  const trophicCorrect = accepted.trophic.indexOf(prediction.trophic) >= 0;
  const hormoneCorrect = accepted.hormone.indexOf(prediction.hormone) >= 0;
  return { trophicCorrect, hormoneCorrect, allCorrect: trophicCorrect && hormoneCorrect, acceptedTrophic: accepted.trophic, acceptedHormone: accepted.hormone };
}

// ───────────────────────────────── reverse mode ─────────────────────────────────

export interface Pattern { trophic: Direction; hormone: Direction }

export function patternOf(state: AxisState): Pattern {
  const r = solveState(state);
  return { trophic: r.trophicDirection, hormone: r.hormoneDirection };
}

export function samePattern(a: Pattern, b: Pattern): boolean {
  return a.trophic === b.trophic && a.hormone === b.hormone;
}

/** The states a "where is the fault?" round can show and offer as answers. */
export function reverseStates(axis: AxisId): AxisState[] {
  return statesFor(axis).filter((s) => s.inReverse);
}

/** Every askable state of the axis that produces this pattern (more than one when two faults look alike). */
export function statesMatchingPattern(axis: AxisId, pattern: Pattern): AxisState[] {
  return reverseStates(axis).filter((s) => samePattern(patternOf(s), pattern));
}

export interface ReverseMark { correct: boolean; matches: AxisState[] }

export function markReverse(axis: AxisId, pattern: Pattern, chosenStateId: string): ReverseMark {
  const matches = statesMatchingPattern(axis, pattern);
  return { correct: matches.some((s) => s.id === chosenStateId), matches };
}

/** The distinct patterns of an axis, in the order of its states: the rounds of reverse mode. */
export function reverseRounds(axis: AxisId): Pattern[] {
  const rounds: Pattern[] = [];
  reverseStates(axis).forEach((s) => {
    const p = patternOf(s);
    if (!rounds.some((r) => samePattern(r, p))) rounds.push(p);
  });
  return rounds;
}

/** A sentence describing a pattern with the axis's own names, e.g. "TSH high, free T4 low". */
export function describePattern(axis: AxisId, pattern: Pattern): string {
  const info = AXIS_BY_ID[axis];
  const word = (d: Direction) => (d === 'normal' ? 'within its interval' : d);
  return `${info.trophic} ${word(pattern.trophic)}, ${info.measuredName.toLowerCase()} ${word(pattern.hormone)}`;
}

/** Where a pattern points, as a rule of thumb for the two-result reading. */
export function ruleOfThumb(pattern: Pattern): string {
  const { trophic, hormone } = pattern;
  if (trophic === 'normal' && hormone === 'normal') return 'Both inside their intervals: the loop is in balance.';
  if (hormone === 'normal') return 'Only the pituitary hormone has moved: a mild fault at the gland (or hormone from outside) that the loop is still compensating for.';
  if (trophic === 'normal') return 'The gland hormone has moved and the pituitary hormone has not answered: an "inappropriately normal" result points above the gland.';
  if (trophic !== hormone) return 'The two move in opposite directions: the pituitary is answering correctly, so the fault is at the gland, or the hormone comes from outside the body.';
  return 'The two move in the same direction: the pituitary is not answering the feedback, so the fault is at or above the pituitary.';
}

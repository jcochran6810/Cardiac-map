/**
 * Pregnancy physiology timeline: a table of qualitative trends and the small functions that read it.
 *
 * Education only. Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.
 * It does not date a pregnancy, estimate a due date or say anything about an individual pregnancy.
 *
 * THE MODEL
 *   The timeline is a row of whole-week positions. Positions 2 to 40 are weeks of pregnancy counted the conventional way,
 *   from the first day of the last menstrual period, so fertilization sits at about week 2 (CONCEPTION_WEEK). Birth is
 *   DRAWN at week 40 (TERM_WEEK) only so that the picture has one fixed place for it; real births spread over many
 *   weeks. Positions 41 to 52 are postpartum weeks 1 to 12 (POSTPARTUM_WEEKS).
 *
 *   Every trend is a short list of key points (position, level) joined by straight lines:
 *     - maternal trends use steps from the non-pregnant baseline: 0 = baseline, +3 = markedly above, -3 = markedly below
 *       (LEVEL_MIN to LEVEL_MAX). A step is a rank, NOT a percentage or a measurement.
 *     - hormone trends use 0 to 3, where 3 is that hormone's own highest point on this timeline (HORMONE_PEAK_LEVEL).
 *       Two hormones at "3" are not at the same concentration.
 *   The key points are hand-set from the usual textbook description of a healthy singleton pregnancy. They show
 *   direction, rough timing and rough rank order. They are not fitted to data.
 */

export const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

/* ------------------------------------------------------------------ what "term" means */

/**
 * The subdivisions of term, in completed weeks and days counted from the last menstrual period
 * (American College of Obstetricians and Gynecologists, 2013). Preterm is before 37 weeks 0 days.
 * `toDays` is null where the class has no upper end.
 */
export interface TermClass { id: 'early-term' | 'full-term' | 'late-term' | 'post-term'; label: string; fromDays: number; toDays: number | null }
export const TERM_CLASSES: TermClass[] = [
  { id: 'early-term', label: 'early term', fromDays: 37 * 7, toDays: 38 * 7 + 6 },
  { id: 'full-term', label: 'full term', fromDays: 39 * 7, toDays: 40 * 7 + 6 },
  { id: 'late-term', label: 'late term', fromDays: 41 * 7, toDays: 41 * 7 + 6 },
  { id: 'post-term', label: 'post-term', fromDays: 42 * 7, toDays: null },
];
const weeksAndDays = (days: number) => `${Math.floor(days / 7)} weeks ${days % 7} days`;
export const TERM_DEFINITIONS_TEXT = `Term is divided by weeks and days: ${TERM_CLASSES.map((c) => (c.toDays === null
  ? `${c.label} from ${weeksAndDays(c.fromDays)}`
  : `${c.label} is ${weeksAndDays(c.fromDays)} to ${weeksAndDays(c.toDays)}`)).join('; ')} (the definitions of the American College of Obstetricians and Gynecologists, 2013). Before 37 weeks 0 days a birth is preterm.`;
/** The term class of a pregnancy that has lasted this many completed days, or null before 37 weeks 0 days */
export function termClassOf(days: number): TermClass | null {
  for (let i = TERM_CLASSES.length - 1; i >= 0; i--) if (days >= TERM_CLASSES[i].fromDays) return TERM_CLASSES[i];
  return null;
}

/* ------------------------------------------------------------------ the week axis */

/** fertilization, in conventional (last-menstrual-period) weeks; the timeline starts here */
export const CONCEPTION_WEEK = 2;
/** where the model draws birth; a drawing convention, not a prediction */
export const TERM_WEEK = 40;
/** how many postpartum weeks the timeline shows */
export const POSTPARTUM_WEEKS = 12;
export const FIRST_POSITION = CONCEPTION_WEEK;
export const LAST_POSITION = TERM_WEEK + POSTPARTUM_WEEKS;
/** last week of the first and second trimesters (conventional thirds; definitions differ by a week between sources) */
export const FIRST_TRIMESTER_END = 13;
export const SECOND_TRIMESTER_END = 27;

/** maternal trends: steps from the non-pregnant baseline */
export const LEVEL_MIN = -3;
export const LEVEL_MAX = 3;
/** hormone trends: 0 to this, the hormone's own highest point on the timeline */
export const HORMONE_PEAK_LEVEL = 3;
/** a change of less than this many steps between neighbouring weeks is called "steady" */
export const STEADY_THRESHOLD = 0.04;
/** a level within this many steps of zero is called "at baseline" */
export const BASELINE_BAND = 0.25;

export type Phase = 'first-trimester' | 'second-trimester' | 'third-trimester' | 'postpartum';

export const PHASES: { id: Phase; label: string; short: string; from: number; to: number }[] = [
  { id: 'first-trimester', label: 'First trimester', short: 'T1', from: FIRST_POSITION, to: FIRST_TRIMESTER_END },
  { id: 'second-trimester', label: 'Second trimester', short: 'T2', from: FIRST_TRIMESTER_END + 1, to: SECOND_TRIMESTER_END },
  { id: 'third-trimester', label: 'Third trimester', short: 'T3', from: SECOND_TRIMESTER_END + 1, to: TERM_WEEK },
  { id: 'postpartum', label: 'After birth', short: 'After', from: TERM_WEEK + 1, to: LAST_POSITION },
];

/** whole-week position inside the timeline, whatever is passed in */
export function clampPosition(position: number): number {
  if (!isFinite(position)) return FIRST_POSITION;
  return Math.min(LAST_POSITION, Math.max(FIRST_POSITION, Math.round(position)));
}

export const isPostpartum = (position: number): boolean => clampPosition(position) > TERM_WEEK;

export function phaseOf(position: number): Phase {
  const p = clampPosition(position);
  for (let i = 0; i < PHASES.length; i++) if (p >= PHASES[i].from && p <= PHASES[i].to) return PHASES[i].id;
  return 'postpartum';
}

export const phaseLabel = (position: number): string => PHASES.filter((ph) => ph.id === phaseOf(position))[0].label;

/** "Week 20 of pregnancy" or "Week 3 after birth" */
export function positionLabel(position: number): string {
  const p = clampPosition(position);
  return p > TERM_WEEK ? `Week ${p - TERM_WEEK} after birth` : `Week ${p} of pregnancy`;
}

/** short axis label: "20" or "+3" */
export function positionShort(position: number): string {
  const p = clampPosition(position);
  return p > TERM_WEEK ? `+${p - TERM_WEEK}` : `${p}`;
}

/** a span of positions in words: "weeks 5 to 10", "week 20 to 6 weeks after birth" */
export function rangeLabel(from: number, to: number): string {
  const a = clampPosition(from), b = clampPosition(to);
  const post = (p: number) => `${p - TERM_WEEK} ${p - TERM_WEEK === 1 ? 'week' : 'weeks'} after birth`;
  if (a === b) return a > TERM_WEEK ? post(a) : a === TERM_WEEK ? 'at birth' : `week ${a}`;
  if (a > TERM_WEEK) return `${a - TERM_WEEK} to ${post(b)}`;
  if (b > TERM_WEEK) return `week ${a} to ${post(b)}`;
  return `weeks ${a} to ${b}${b === TERM_WEEK ? ' (birth)' : ''}`;
}

/* ------------------------------------------------------------------ trends */

export type Track = 'maternal' | 'hormone';

export type MaternalTrendId =
  | 'blood-volume' | 'cardiac-output' | 'heart-rate' | 'blood-pressure' | 'ventilation' | 'hemoglobin' | 'clotting' | 'kidney-filtration';
export type HormoneTrendId = 'hcg' | 'progesterone' | 'estrogens' | 'placental-lactogen' | 'prolactin';
export type TrendId = MaternalTrendId | HormoneTrendId;

/** [position, level] */
export type KeyPoint = [number, number];

export interface Trend {
  id: TrendId;
  track: Track;
  title: string;
  /** what is being ranked, in a few words */
  measure: string;
  /** key points in position order; the first is at FIRST_POSITION and the last at LAST_POSITION */
  points: KeyPoint[];
  /** linked text: what changes and why */
  why: string[];
  /** linked text: what it means when assessing a pregnant or recently pregnant patient */
  assessment: string[];
  /** linked text: laboratory values and reference intervals that shift with it (may be empty) */
  labs: string[];
  /** where practice, sources or people differ */
  uncertainty: string;
  /** pages to link from the explanation */
  seeAlso: string[];
}

const post = (week: number) => TERM_WEEK + week;

export const TRENDS: Trend[] = [
  {
    id: 'blood-volume',
    track: 'maternal',
    title: 'Blood volume',
    measure: 'circulating blood volume (mostly plasma)',
    points: [[2, 0], [6, 0.2], [12, 0.8], [20, 1.8], [32, 2.9], [34, 3], [40, 3], [post(1), 1.5], [post(3), 0.5], [post(7), 0], [post(12), 0]],
    why: [
      'Plasma volume starts to rise in the first trimester and keeps rising until about weeks 32 to 34. The red cell mass rises too, but by less. See [[phys.maternal-adaptations-to-pregnancy]].',
      'By late pregnancy the circulating volume is often described as roughly 40 to 50 percent above the non-pregnant level, with a wide spread between people.',
      'The extra volume fills the enlarged uterus and [[anat.placenta|placenta]] and is a reserve for the blood lost at birth.',
    ],
    assessment: [
      'Vital signs can hide blood loss. With the extra volume, a pregnant patient can lose a large amount of blood before the heart rate climbs or the blood pressure falls. By the time [[cond.hemorrhagic-shock|shock]] is obvious, the loss is already serious.',
      'The body protects itself first by narrowing the vessels to the uterus. The fetus can be short of oxygen while the pregnant patient still looks stable, so fetal assessment ([[proc.fetal-heart-monitoring]]) is part of looking for hidden bleeding.',
      'Bleeding can also be out of sight, as in [[cond.placental-abruption]] or a ruptured [[cond.ectopic-pregnancy]]. Judge by the whole picture, not by the blood you can see.',
      'After birth, fluid moves back into the circulation and is passed as urine over the first days. A weak heart or [[cond.pre-eclampsia]] can tip into fluid in the lungs at this point.',
    ],
    labs: [
      '[[lab.hemoglobin]] and [[lab.hematocrit]] read lower because plasma rises more than red cells (see the hemoglobin trend).',
      '[[lab.albumin]] and other values that are diluted by plasma read a little lower.',
    ],
    uncertainty: 'The size of the rise varies widely between people and is larger with twins. A smaller-than-usual rise is described with pre-eclampsia and poor fetal growth. The steps drawn here are a rank, not a volume.',
    seeAlso: ['phys.maternal-adaptations-to-pregnancy', 'cond.postpartum-hemorrhage', 'cond.hemorrhagic-shock', 'find.bleeding-in-pregnancy'],
  },
  {
    id: 'cardiac-output',
    track: 'maternal',
    title: 'Cardiac output',
    measure: 'blood pumped by the heart each minute',
    points: [[2, 0], [5, 0.3], [8, 1], [12, 1.6], [24, 2.8], [32, 3], [40, 3], [post(1), 1.5], [post(2), 0.8], [post(6), 0.2], [post(12), 0]],
    why: [
      'Cardiac output rises early, first because each beat pumps more (stroke volume) and later because the heart also beats faster. It is often described as roughly 30 to 50 percent above the non-pregnant level by the middle of pregnancy.',
      'Blood vessels relax under the influence of pregnancy hormones, so the resistance the heart pumps against falls.',
      'In labor each contraction squeezes blood out of the uterus into the circulation, and output rises further for a short time around the birth ([[phys.labor]]).',
    ],
    assessment: [
      'Lying flat on the back late in pregnancy can lower cardiac output and blood pressure. The heavy uterus presses on the large vein that returns blood to the heart (the inferior vena cava) and on the aorta. Tilting or moving the uterus to the left relieves it: [[proc.positioning-in-late-pregnancy]].',
      'A soft flow murmur, a faster pulse, mild ankle [[find.edema|swelling]] and some breathlessness are common in a healthy pregnancy. They overlap with the signs of heart disease, so new chest pain, breathlessness at rest or lying flat, or fainting need assessment and should not be explained away.',
      'Heart conditions that limit output can first show themselves in pregnancy or in the days after birth, when the load on the heart is highest.',
    ],
    labs: [],
    uncertainty: 'How fast cardiac output returns to baseline after birth is reported differently: most of the fall is in the first two weeks, and some studies find small differences for months. Measurements late in pregnancy depend strongly on body position.',
    seeAlso: ['proc.positioning-in-late-pregnancy', 'phys.maternal-adaptations-to-pregnancy', 'find.syncope'],
  },
  {
    id: 'heart-rate',
    track: 'maternal',
    title: 'Heart rate',
    measure: 'resting heart rate',
    points: [[2, 0], [8, 0.5], [20, 1.2], [32, 2], [40, 2], [post(1), 1], [post(2), 0.5], [post(6), 0], [post(12), 0]],
    why: [
      'The resting heart rate climbs gradually and is highest in the third trimester, commonly described as about 10 to 20 beats per minute above the non-pregnant rate.',
      'A faster rate is one of the two ways the heart raises its output; the other is a larger stroke volume.',
    ],
    assessment: [
      'A slightly fast resting pulse can be normal in late pregnancy, so the first sign of blood loss or infection is easy to miss. Look at the trend over time and at the rest of the patient rather than one reading.',
      'A resting rate that is clearly high, or rising, is not explained by pregnancy alone. Think of bleeding, [[cond.sepsis|infection]], pain, dehydration, a clot in the lungs ([[pulmonary-embolism]]) or an abnormal rhythm.',
      'Many maternity units use early warning charts with thresholds adjusted for pregnancy. The thresholds differ between charts; follow the local one.',
    ],
    labs: [],
    uncertainty: 'The size of the rise varies between people, and there is no single agreed upper limit of normal for the pulse in pregnancy.',
    seeAlso: ['phys.maternal-adaptations-to-pregnancy', 'cond.hemorrhagic-shock', 'cond.sepsis'],
  },
  {
    id: 'blood-pressure',
    track: 'maternal',
    title: 'Blood pressure',
    measure: 'resting arterial blood pressure',
    points: [[2, 0], [8, -0.3], [12, -0.8], [20, -1.3], [24, -1.3], [32, -0.6], [40, 0], [post(1), 0.3], [post(2), 0], [post(12), 0]],
    why: [
      'Blood vessels relax early in pregnancy, so blood pressure drifts down, with the lowest readings around the middle of pregnancy. The diastolic (lower) number falls more than the systolic.',
      'Toward term it returns to about the level before pregnancy. In the first days after birth it often rises a little as fluid returns to the circulation.',
    ],
    assessment: [
      'Because the usual trend is flat or down, a blood pressure that is high, or rising, after 20 weeks is a warning sign of [[cond.pre-eclampsia]], even when the patient feels well. Headache, visual disturbance or pain under the ribs with a raised reading is urgent ([[cond.eclampsia]], [[cond.hellp-syndrome]]).',
      'Lying flat on the back late in pregnancy can lower blood pressure and cause dizziness, nausea or fainting, because the uterus presses on the vein returning blood to the heart. Measure with the patient sitting or tilted to the side ([[proc.positioning-in-late-pregnancy]]).',
      'A normal or low blood pressure does not rule out serious blood loss in pregnancy (see blood volume).',
      'Pre-eclampsia can first appear, or worsen, after birth. The days and weeks after birth are still inside the risk period.',
    ],
    labs: [
      'A raised blood pressure after 20 weeks is usually followed by a check for protein in the urine ([[lab.urinalysis]]) and blood tests such as [[lab.platelet-count]], [[lab.creatinine]] and liver enzymes ([[lab.alt]], [[lab.ast]]).',
    ],
    uncertainty: 'The mid-pregnancy dip is smaller in some modern studies than in older textbooks, and not everyone has one. The blood pressure values that define hypertension in pregnancy, and those that trigger treatment, are set by guidelines and differ between them.',
    seeAlso: ['cond.pre-eclampsia', 'cond.eclampsia', 'proc.positioning-in-late-pregnancy', 'proc.antenatal-assessment'],
  },
  {
    id: 'ventilation',
    track: 'maternal',
    title: 'Breathing (minute ventilation)',
    measure: 'air moved in and out of the lungs each minute',
    points: [[2, 0], [6, 0.5], [12, 1.5], [20, 2], [40, 2.5], [post(1), 1], [post(3), 0.3], [post(6), 0], [post(12), 0]],
    why: [
      'Progesterone makes the breathing centers in the brain more sensitive to carbon dioxide ([[phys.control-of-breathing]]). Each breath gets deeper, while the breathing rate changes little.',
      'More carbon dioxide is breathed off, so its level in the blood falls. The kidneys balance this by passing more bicarbonate ([[phys.acid-base-balance]]).',
      'Oxygen use rises, and late in pregnancy the uterus pushes the diaphragm up, so the lungs hold a smaller reserve of air at the end of a normal breath.',
    ],
    assessment: [
      'A feeling of breathlessness is common in a healthy pregnancy and often starts early, before the uterus is large. Breathlessness that is sudden, severe, at rest, or comes with chest pain, a fast pulse or low oxygen saturation is not normal ([[find.dyspnea]], [[pulmonary-embolism]]).',
      'The breathing rate hardly changes in pregnancy, so a fast breathing rate is a real sign of illness.',
      'With a smaller air reserve and a higher oxygen use, oxygen saturation falls quickly if breathing stops or the airway is lost. This is one reason airway problems in late pregnancy are treated as high risk.',
    ],
    labs: [
      'On a blood gas, [[lab.paco2]] is lower than outside pregnancy (around 30 mmHg is commonly taught) and [[lab.bicarbonate]] is lower to match, with a [[lab.ph]] at the upper end of normal.',
      'A carbon dioxide level that would be "normal" in a non-pregnant adult can therefore mean a pregnant patient is tiring, for example in severe asthma.',
    ],
    uncertainty: 'Quoted blood gas values in pregnancy differ a little between sources and laboratories. Use the pregnancy-specific interval your laboratory gives.',
    seeAlso: ['phys.control-of-breathing', 'phys.acid-base-balance', 'find.dyspnea'],
  },
  {
    id: 'hemoglobin',
    track: 'maternal',
    title: 'Hemoglobin concentration',
    measure: 'hemoglobin in each unit of blood',
    points: [[2, 0], [8, -0.3], [16, -1], [28, -2], [32, -2], [36, -1.6], [40, -1.5], [post(1), -1.5], [post(3), -0.7], [post(6), -0.2], [post(8), 0], [post(12), 0]],
    why: [
      'Plasma volume rises more than red cell mass, so the same blood is more dilute. The concentration is lowest late in the second trimester and early in the third, then rises slightly toward term.',
      'The total amount of hemoglobin in the body is higher than before pregnancy. This is dilution, not loss.',
      'Making the extra red cells and supplying the fetus uses a lot of iron, so true [[cond.iron-deficiency-anemia|iron deficiency]] is also common in pregnancy.',
    ],
    assessment: [
      'A slightly low hemoglobin can be expected in mid and late pregnancy. Laboratories and guidelines use lower thresholds for [[find.anemia|anemia]] in pregnancy than outside it, and the threshold changes by trimester.',
      'Just after sudden bleeding the hemoglobin can still read normal, because blood cells and plasma are lost together. A normal result early on does not rule out a large blood loss.',
      'After birth the reading depends on how much blood was lost and on how quickly the extra plasma is cleared.',
    ],
    labs: [
      '[[lab.hemoglobin]] and [[lab.hematocrit]]: lower reference limits in pregnancy.',
      '[[lab.ferritin]] helps to tell iron deficiency from dilution. [[lab.mcv]] may rise slightly in a normal pregnancy, which can mask the small cells of iron deficiency.',
      '[[lab.wbc-count]]: the white cell count is normally higher in pregnancy and rises further in labor, so a mildly raised count alone is weak evidence of infection.',
    ],
    uncertainty: 'The hemoglobin thresholds that define anemia in each trimester and after birth differ between guidelines.',
    seeAlso: ['find.anemia', 'cond.iron-deficiency-anemia', 'lab.hemoglobin'],
  },
  {
    id: 'clotting',
    track: 'maternal',
    title: 'Clotting tendency',
    measure: 'how readily the blood clots',
    points: [[2, 0], [8, 0.5], [12, 1], [24, 2], [40, 2.6], [post(1), 3], [post(3), 2.5], [post(6), 1.2], [post(12), 0.3]],
    why: [
      'Several clotting factors and fibrinogen rise, some natural anticoagulants fall, and clot breakdown is slowed ([[phys.coagulation-cascade]]). This prepares the body to stop bleeding from the placental site at birth.',
      'Blood also flows more slowly in the leg veins because the uterus presses on the pelvic veins.',
      'The tendency is highest in the first weeks after birth and settles over the following weeks.',
    ],
    assessment: [
      'The risk of a clot in a leg vein ([[cond.deep-vein-thrombosis]]) or in the lungs ([[pulmonary-embolism]]) is raised all through pregnancy and is highest in the weeks after birth. A swollen painful leg, sudden breathlessness or chest pain in this period is taken seriously.',
      'Clots in pregnancy are more often in the left leg and can be high up, in the pelvic veins, where the signs are back, buttock or whole-leg pain and swelling.',
      'The same system can be used up quickly. In [[cond.placental-abruption]], severe [[cond.postpartum-hemorrhage]] and some other emergencies, clotting factors are consumed and bleeding becomes hard to stop.',
    ],
    labs: [
      '[[lab.d-dimer]] rises steadily through a normal pregnancy, so a raised result is expected and the usual cut-off is of little use.',
      '[[lab.fibrinogen]] is normally higher than outside pregnancy. A value that would be "normal" for a non-pregnant adult can be a low, worrying result during obstetric bleeding.',
      '[[lab.platelet-count]] often drifts a little lower toward term. A clearly low or falling count needs a cause, for example [[cond.hellp-syndrome]].',
    ],
    uncertainty: 'How long the raised risk of clots lasts after birth is reported as about six weeks for most of the risk, with a smaller excess to about twelve weeks. Who is offered preventive treatment is decided by guidelines that differ.',
    seeAlso: ['cond.deep-vein-thrombosis', 'pulmonary-embolism', 'phys.coagulation-cascade', 'phys.puerperium'],
  },
  {
    id: 'kidney-filtration',
    track: 'maternal',
    title: 'Kidney filtration',
    measure: 'glomerular filtration rate',
    points: [[2, 0], [5, 0.5], [9, 2], [13, 3], [36, 2.8], [40, 2.4], [post(1), 1.5], [post(4), 0.5], [post(8), 0], [post(12), 0]],
    why: [
      'Blood flow through the kidneys rises early, and the filtration rate with it ([[phys.glomerular-filtration]]). It is often described as about 50 percent above the non-pregnant rate by the start of the second trimester.',
      'More is filtered, so the blood levels of substances cleared by the kidneys fall.',
      'The ureters and the collecting system of the kidneys widen, more on the right, and urine drains more slowly.',
    ],
    assessment: [
      'Passing urine often is normal in pregnancy. Burning, fever or flank pain is not: slow drainage makes it easier for a bladder infection to reach the kidney ([[cond.urinary-tract-infection]], [[cond.pyelonephritis]]).',
      'Some widening of the kidney collecting system on ultrasound is expected in pregnancy and does not by itself mean a blockage.',
      'Drugs cleared by the kidneys may be removed faster in pregnancy. Dosing in pregnancy is a specialist decision and is not covered here.',
    ],
    labs: [
      '[[lab.creatinine]] and [[lab.bun]] are lower than outside pregnancy. A creatinine that looks "normal" for a non-pregnant adult can mean reduced kidney function in pregnancy, for example in [[cond.pre-eclampsia]] or [[cond.acute-kidney-injury]].',
      'Equations that estimate filtration from creatinine ([[lab.egfr]]) were not built for pregnancy and are unreliable in it.',
      'A small amount of glucose in the urine can appear with normal blood glucose, because more is filtered than the tubules reabsorb. Protein in the urine above the pregnancy threshold is not normal ([[lab.urinalysis]]).',
    ],
    uncertainty: 'The exact upper limit for creatinine in each trimester differs between sources. Use pregnancy-specific intervals where the laboratory gives them.',
    seeAlso: ['phys.glomerular-filtration', 'lab.creatinine', 'cond.pyelonephritis'],
  },
  {
    id: 'hcg',
    track: 'hormone',
    title: 'hCG',
    measure: 'human chorionic gonadotropin, made by the early placenta',
    points: [[2, 0], [3, 0.1], [4, 0.4], [6, 1.5], [8, 2.7], [10, 3], [12, 2.6], [16, 1.5], [20, 1], [40, 0.9], [post(1), 0.2], [post(3), 0.05], [post(4), 0], [post(12), 0]],
    why: [
      'The cells that will form the placenta start making hCG once the embryo implants ([[phys.fertilization-and-implantation]]). It keeps the corpus luteum in the ovary making progesterone until the placenta takes over.',
      'The level rises very fast in the first weeks, is highest at about weeks 8 to 11, then falls to a lower level for the rest of pregnancy. It clears over a few weeks after birth.',
    ],
    assessment: [
      'Pregnancy tests detect hCG ([[lab.hcg]]). In early pregnancy with pain or bleeding, the level is read together with ultrasound, and one number alone cannot show where the pregnancy is ([[cond.ectopic-pregnancy]], [[cond.miscarriage]]).',
      'Nausea and vomiting are most common while hCG is highest ([[cond.hyperemesis-gravidarum]]).',
      'hCG weakly stimulates the thyroid, so [[lab.tsh]] is often lower in the first trimester than outside pregnancy.',
    ],
    labs: ['[[lab.hcg]]: the range at any given week is very wide. [[lab.tsh]]: lower reference limit in early pregnancy.'],
    uncertainty: 'Levels vary enormously between healthy pregnancies, and are higher with twins. The curve shows shape and timing only.',
    seeAlso: ['lab.hcg', 'phys.fertilization-and-implantation', 'cond.hyperemesis-gravidarum'],
  },
  {
    id: 'progesterone',
    track: 'hormone',
    title: 'Progesterone',
    measure: 'progesterone, first from the corpus luteum, then from the placenta',
    points: [[2, 0.3], [6, 0.5], [10, 0.7], [20, 1.5], [32, 2.5], [40, 3], [post(1), 0.1], [post(2), 0], [post(12), 0]],
    why: [
      'For the first weeks progesterone comes from the corpus luteum in the ovary ([[phys.menstrual-cycle]]). The placenta takes over at about weeks 7 to 10 and makes more and more until birth ([[phys.placental-function]]).',
      'It keeps the uterus relaxed and the lining in place. It also relaxes smooth muscle elsewhere: blood vessels, the gut, the ureters.',
      'It falls within days once the placenta is delivered, which lets milk production start ([[phys.lactation]]).',
    ],
    assessment: [
      'Many common features of pregnancy follow from smooth muscle relaxation: lower blood pressure in mid-pregnancy, heartburn, constipation and slow urine drainage.',
      'Progesterone drives the deeper breathing of pregnancy (see the breathing trend).',
    ],
    labs: [],
    uncertainty: 'The week at which the placenta takes over from the corpus luteum is given slightly differently by different sources.',
    seeAlso: ['phys.placental-function', 'phys.sex-hormones', 'phys.lactation'],
  },
  {
    id: 'estrogens',
    track: 'hormone',
    title: 'Estrogens',
    measure: 'estrogens made by the placenta with the fetal adrenal glands and liver',
    points: [[2, 0.1], [8, 0.4], [20, 1.5], [40, 3], [post(1), 0.1], [post(2), 0], [post(12), 0]],
    why: [
      'The placenta makes estrogens from building blocks supplied by the fetus, so the level climbs with the size of both, right up to birth ([[phys.placental-function]]).',
      'Estrogens grow the uterus and the breast ducts, increase blood flow to the uterus and make the liver produce more clotting factors and carrier proteins.',
      'They fall within days of birth and stay low during breastfeeding.',
    ],
    assessment: [
      'The rise in clotting factors is one cause of the higher clot risk (see clotting tendency).',
      'More carrier protein means total thyroid hormone reads higher while the free, active hormone stays near normal ([[lab.free-t4]]).',
      'Low estrogen while breastfeeding can cause vaginal dryness and is one reason periods stay away ([[phys.puerperium]]).',
    ],
    labs: ['[[lab.alp]] is raised in late pregnancy because the placenta makes its own form of the enzyme. This is the placenta, not liver disease.'],
    uncertainty: 'Several different estrogens rise by different amounts. One line stands for all of them.',
    seeAlso: ['phys.sex-hormones', 'phys.placental-function'],
  },
  {
    id: 'placental-lactogen',
    track: 'hormone',
    title: 'Placental lactogen',
    measure: 'human placental lactogen, made in step with placental size',
    points: [[2, 0], [5, 0.1], [12, 0.6], [24, 1.8], [34, 3], [40, 3], [post(1), 0], [post(12), 0]],
    why: [
      'Placental lactogen rises as the placenta grows. With other placental hormones it makes the body respond less to insulin ([[phys.insulin-action]]), which leaves more glucose in the blood for the fetus.',
      'It disappears within a day or so of the placenta being delivered.',
    ],
    assessment: [
      'Insulin resistance grows through the second half of pregnancy. If the pancreas cannot keep up, blood glucose rises: [[cond.gestational-diabetes]], which is why testing is usually done at about weeks 24 to 28.',
      'People who already use insulin usually need more as pregnancy goes on and much less straight after birth. Adjusting it is a specialist task.',
    ],
    labs: ['[[lab.glucose]]: the thresholds used to diagnose diabetes in pregnancy are lower than outside it and differ between guidelines. [[lab.hba1c]] is less reliable in pregnancy.'],
    uncertainty: 'Several placental hormones contribute to insulin resistance; placental lactogen is the one usually named. The timing and method of glucose testing differ between countries.',
    seeAlso: ['cond.gestational-diabetes', 'phys.insulin-action', 'phys.placental-function'],
  },
  {
    id: 'prolactin',
    track: 'hormone',
    title: 'Prolactin',
    measure: 'prolactin from the pituitary gland (the line after birth assumes breastfeeding)',
    points: [[2, 0], [8, 0.5], [20, 1.5], [40, 3], [post(1), 2.6], [post(4), 1.8], [post(12), 1.2]],
    why: [
      'Estrogens make the pituitary gland release more and more prolactin, which prepares the breasts. High progesterone and estrogen block milk production until the placenta is delivered.',
      'After birth each feed triggers a burst of prolactin (milk production) and of oxytocin (milk let-down): [[phys.lactation]].',
    ],
    assessment: [
      'Milk usually "comes in" two to four days after birth, as progesterone falls. Full, tender breasts at that time are expected; a hot, red, painful area with fever suggests [[cond.mastitis]].',
      'Breastfeeding holds back ovulation for a time, but not reliably. Ovulation can return before the first period ([[phys.puerperium]]).',
    ],
    labs: [],
    uncertainty: 'Without breastfeeding, prolactin falls to the non-pregnant level within a few weeks, faster than the line drawn here. With breastfeeding the level between feeds drifts down over months.',
    seeAlso: ['phys.lactation', 'cond.mastitis', 'anat.breast'],
  },
];

export const TREND_BY_ID: Record<TrendId, Trend> = TRENDS.reduce((acc, t) => { acc[t.id] = t; return acc; }, {} as Record<TrendId, Trend>);
export const MATERNAL_TRENDS: Trend[] = TRENDS.filter((t) => t.track === 'maternal');
export const HORMONE_TRENDS: Trend[] = TRENDS.filter((t) => t.track === 'hormone');

/** the trend's level at a whole-week position: straight lines between key points */
export function levelAt(id: TrendId, position: number): number {
  const p = clampPosition(position);
  const pts = TREND_BY_ID[id].points;
  if (p <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (p <= b[0]) return Math.round((a[1] + ((b[1] - a[1]) * (p - a[0])) / (b[0] - a[0])) * 100) / 100;
  }
  return pts[pts.length - 1][1];
}

/** one level for every position, FIRST_POSITION to LAST_POSITION */
export function seriesFor(id: TrendId): { position: number; level: number }[] {
  const out: { position: number; level: number }[] = [];
  for (let p = FIRST_POSITION; p <= LAST_POSITION; p++) out.push({ position: p, level: levelAt(id, p) });
  return out;
}

/** the position where the trend is furthest from zero (the first such position) */
export function extremeOf(id: TrendId): { position: number; level: number } {
  const series = seriesFor(id);
  let best = series[0];
  for (let i = 1; i < series.length; i++) if (Math.abs(series[i].level) > Math.abs(best.level)) best = series[i];
  return best;
}

export type Direction = 'rising' | 'falling' | 'steady';

/** which way the trend is moving at this position (the week before to the week after) */
export function directionAt(id: TrendId, position: number): Direction {
  const p = clampPosition(position);
  const before = levelAt(id, Math.max(FIRST_POSITION, p - 1));
  const after = levelAt(id, Math.min(LAST_POSITION, p + 1));
  const span = Math.min(LAST_POSITION, p + 1) - Math.max(FIRST_POSITION, p - 1);
  const slope = (after - before) / span;
  return slope > STEADY_THRESHOLD ? 'rising' : slope < -STEADY_THRESHOLD ? 'falling' : 'steady';
}

export const DIRECTION_ARROW: Record<Direction, string> = { rising: '↑', falling: '↓', steady: '→' };

/** a level in words; maternal levels are relative to the non-pregnant baseline, hormone levels to the hormone's own peak */
export function levelWord(track: Track, level: number): string {
  if (track === 'hormone') {
    if (level < 0.08) return 'not measurable or at the non-pregnant level';
    if (level < 0.75) return 'low';
    if (level < 1.75) return 'moderate';
    if (level < 2.6) return 'high';
    return 'at or near its highest';
  }
  const size = Math.abs(level);
  if (size < BASELINE_BAND) return 'at the non-pregnant baseline';
  const side = level > 0 ? 'above' : 'below';
  if (size < 1) return `slightly ${side} baseline`;
  if (size < 2) return `${side} baseline`;
  return `well ${side} baseline`;
}

/** "Blood volume: well above baseline, rising" */
export function describeTrend(id: TrendId, position: number): string {
  const t = TREND_BY_ID[id];
  return `${t.title}: ${levelWord(t.track, levelAt(id, position))}, ${directionAt(id, position)}`;
}

/** text alternative for a chart: every trend of the track at this position */
export function chartSummary(track: Track, position: number): string {
  const list = track === 'maternal' ? MATERNAL_TRENDS : HORMONE_TRENDS;
  const scale = track === 'maternal' ? 'compared with the non-pregnant baseline' : 'compared with each hormone’s own highest level';
  return `${positionLabel(position)}, ${scale}. ${list.map((t) => describeTrend(t.id, position)).join('. ')}.`;
}

/* ------------------------------------------------------------------ fetal and placental stages */

export interface Stage {
  id: string;
  title: string;
  /** first and last position, inclusive; stages of one track cover the timeline with no gaps or overlaps */
  from: number;
  to: number;
  /** linked text */
  points: string[];
}

export const FETAL_STAGES: Stage[] = [
  {
    id: 'fetal.conception-and-implantation', title: 'Fertilization and implantation', from: 2, to: 4,
    points: [
      'An egg is fertilized in the uterine tube and divides as it travels to the uterus ([[phys.fertilization-and-implantation]]).',
      'About a week after fertilization the ball of cells (blastocyst) burrows into the lining of the uterus. Part of it will become the embryo and part the [[anat.placenta|placenta]].',
      'Many pregnancies are not yet recognized at this stage.',
    ],
  },
  {
    id: 'fetal.embryo', title: 'Embryo: the organs form', from: 5, to: 10,
    points: [
      'The main organs take shape ([[phys.fetal-development]]). The neural tube, which becomes the brain and spinal cord, closes at about week 6. The heart tube starts to beat at about weeks 5 to 6, and limb buds appear.',
      'This is the period when drugs, infections, radiation and alcohol are most likely to cause structural differences, often before the pregnancy is known.',
      'Heart activity can usually be seen on a vaginal ultrasound scan from about week 6 ([[proc.obstetric-ultrasound]]).',
    ],
  },
  {
    id: 'fetal.early-fetus', title: 'Early fetus: organs in place', from: 11, to: 13,
    points: [
      'From about week 11 the embryo is called a fetus. All major organs are present and now grow and mature.',
      'The fetus moves, but the movements are too small to be felt.',
      'A scan in these weeks measures the fetus and is used, by trained staff, to date the pregnancy. This tool does not do that.',
    ],
  },
  {
    id: 'fetal.growth-and-movement', title: 'Growth and first felt movements', from: 14, to: 19,
    points: [
      'The fetus grows quickly in length. The kidneys make urine, which becomes most of the fluid in the [[anat.amniotic-sac|amniotic sac]].',
      'Movements are usually first felt somewhere between about weeks 16 and 20, often later in a first pregnancy.',
      'Blood bypasses the lungs through the fetal shunts: [[anat.fetal-circulation]].',
    ],
  },
  {
    id: 'fetal.anatomy-and-airways', title: 'Detailed anatomy and airway growth', from: 20, to: 23,
    points: [
      'A detailed anatomy scan is usually offered at about weeks 18 to 22 ([[proc.obstetric-ultrasound]]).',
      'The airways branch and blood vessels grow up to them, but the lungs cannot yet exchange gas well.',
      'Toward the end of this stage, survival after birth becomes possible in some settings with newborn intensive care. Where that threshold lies differs between countries and hospitals.',
    ],
  },
  {
    id: 'fetal.lung-surfactant-begins', title: 'Air sacs and first surfactant', from: 24, to: 27,
    points: [
      'The first air sacs form, and the lungs start to make surfactant, the substance that stops the air sacs collapsing. There is not yet enough of it.',
      'A baby born now is extremely or very preterm and needs intensive support with breathing, warmth and feeding ([[cond.preterm-labor]], [[proc.neonatal-resuscitation]]).',
      'A regular pattern of movements becomes established ([[find.reduced-fetal-movements]]).',
    ],
  },
  {
    id: 'fetal.weight-gain', title: 'Weight gain and brain growth', from: 28, to: 33,
    points: [
      'The fetus lays down fat and gains weight quickly. The brain grows fast and its surface folds.',
      'Surfactant production rises. Antibodies cross the placenta in increasing amounts ([[phys.placental-function]]).',
      'Fetal well-being is followed by movements, growth and, where indicated, heart rate monitoring ([[proc.fetal-heart-monitoring]], [[tool.fetal-monitoring-trainer]]).',
    ],
  },
  {
    id: 'fetal.late-preterm', title: 'Late preterm: lungs maturing', from: 34, to: 36,
    points: [
      'The lungs usually have enough surfactant by about these weeks, though not in every baby.',
      'A baby born now often does well but is still more likely than a term baby to have trouble with breathing, temperature, feeding and blood glucose.',
      'Most fetuses have settled head-down.',
    ],
  },
  {
    id: 'fetal.term', title: 'Term', from: 37, to: 40,
    points: [
      'From week 37 the pregnancy is called term. Birth normally happens over a spread of weeks around week 40, not on one date ([[phys.labor]], [[find.signs-of-labor]]).',
      TERM_DEFINITIONS_TEXT,
      'The fetus is ready for the change at birth, when the lungs fill with air and the fetal shunts start to close ([[anat.fetal-circulation]]).',
      'This timeline draws birth at week 40 only to have one place to put it.',
    ],
  },
  {
    id: 'fetal.newborn', title: 'Newborn', from: 41, to: 52,
    points: [
      'With the first breaths, blood flow to the lungs rises and the fetal shunts close over hours to days ([[anat.fetal-circulation]], [[proc.newborn-assessment]]).',
      'The newborn must keep warm, feed and hold a normal blood glucose without the placenta.',
      'Newborn jaundice, weight loss and regain, and feeding patterns in the first weeks are covered on the newborn pages, not here.',
    ],
  },
];

export const PLACENTAL_STAGES: Stage[] = [
  {
    id: 'placenta.implantation', title: 'Implantation', from: 2, to: 4,
    points: [
      'The outer cells of the blastocyst (trophoblast) invade the lining of the uterus and start to make hCG ([[phys.fertilization-and-implantation]]).',
      'hCG keeps the corpus luteum in the ovary alive, so progesterone stays high and the lining is not shed.',
    ],
  },
  {
    id: 'placenta.villi-form', title: 'Villi form; the corpus luteum supplies progesterone', from: 5, to: 7,
    points: [
      'Finger-like villi grow from the trophoblast and fetal blood vessels grow into them ([[anat.placenta]]).',
      'Progesterone still comes mainly from the corpus luteum. hCG is rising steeply.',
    ],
  },
  {
    id: 'placenta.takeover', title: 'The placenta takes over hormone production', from: 8, to: 13,
    points: [
      'At about weeks 7 to 10 the placenta becomes the main source of progesterone, and the corpus luteum is no longer needed.',
      'hCG is highest at about weeks 8 to 11 and then falls. By the end of the first trimester maternal blood flows freely around the villi ([[phys.placental-function]]).',
    ],
  },
  {
    id: 'placenta.artery-remodeling', title: 'Uterine arteries are widened', from: 14, to: 27,
    points: [
      'Trophoblast cells finish remodeling the spiral arteries of the uterus into wide, low-resistance vessels by about the middle of pregnancy. Poor remodeling is linked to [[cond.pre-eclampsia]] and to poor fetal growth.',
      'The placenta grows, and estrogens, progesterone and placental lactogen all rise. Insulin resistance increases ([[cond.gestational-diabetes]]).',
      'A placenta seen lying low at the mid-pregnancy scan often moves clear of the cervix as the uterus grows; one that stays over the cervix is a [[cond.placenta-previa]].',
    ],
  },
  {
    id: 'placenta.full-function', title: 'Full size and peak blood flow', from: 28, to: 40,
    points: [
      'The placenta is near its full size. Several hundred milliliters of maternal blood pass through the uterus every minute, which is why bleeding from the placental site can be so fast.',
      'It exchanges gases, nutrients and waste, and passes antibodies to the fetus ([[phys.placental-function]]).',
      'Estrogens, progesterone, placental lactogen and prolactin are at or near their highest.',
    ],
  },
  {
    id: 'placenta.after-birth', title: 'Placenta delivered; hormones withdraw', from: 41, to: 52,
    points: [
      'The placenta separates and is delivered soon after the baby. The uterus must then contract firmly to squeeze shut the vessels of the placental site. A uterus that stays soft is the most common cause of [[cond.postpartum-hemorrhage]] ([[proc.uterine-massage]], [[drug.oxytocin]]).',
      'Progesterone, estrogens and placental lactogen fall within days. Milk production starts ([[phys.lactation]]) and insulin resistance disappears.',
      'The uterus shrinks back over about six weeks, with a vaginal discharge (lochia) that changes from red to pale ([[phys.puerperium]]).',
    ],
  },
];

function stageAt(stages: Stage[], position: number): Stage {
  const p = clampPosition(position);
  for (let i = 0; i < stages.length; i++) if (p >= stages[i].from && p <= stages[i].to) return stages[i];
  return stages[stages.length - 1];
}

export const fetalStageAt = (position: number): Stage => stageAt(FETAL_STAGES, position);
export const placentalStageAt = (position: number): Stage => stageAt(PLACENTAL_STAGES, position);

/* ------------------------------------------------------------------ when the linked conditions typically present */

export interface ConditionMarker {
  /** the condition page */
  id: string;
  /** short name for the row */
  label: string;
  /** span of positions in which the condition TYPICALLY presents, inclusive; it can occur outside it */
  from: number;
  to: number;
  /** the part of the span where it is most common, or null when no part stands out */
  peak: { from: number; to: number } | null;
  /** one sentence on the timing (plain text) */
  note: string;
}

export const CONDITION_MARKERS: ConditionMarker[] = [
  { id: 'cond.miscarriage', label: 'Miscarriage', from: 4, to: 23, peak: { from: 5, to: 12 }, note: 'Most happen in the first trimester. The week that separates a late miscarriage from a stillbirth is a legal definition and differs between countries.' },
  { id: 'cond.ectopic-pregnancy', label: 'Ectopic pregnancy', from: 5, to: 12, peak: { from: 6, to: 9 }, note: 'Usually shows itself a few weeks after a missed period, sometimes before the pregnancy is known.' },
  { id: 'cond.hyperemesis-gravidarum', label: 'Hyperemesis gravidarum', from: 5, to: 20, peak: { from: 8, to: 13 }, note: 'Starts early, is worst while hCG is highest and has usually eased by mid-pregnancy. Vomiting that first starts later needs another explanation.' },
  { id: 'cond.gestational-diabetes', label: 'Gestational diabetes', from: 24, to: 40, peak: null, note: 'Usually found by testing at about weeks 24 to 28, as insulin resistance grows. People at higher risk may be tested earlier.' },
  { id: 'cond.pre-eclampsia', label: 'Pre-eclampsia', from: 20, to: 46, peak: { from: 34, to: 41 }, note: 'By definition after week 20. Most cases are near term, and it can first appear in the days and weeks after birth.' },
  { id: 'cond.eclampsia', label: 'Eclampsia', from: 20, to: 46, peak: { from: 34, to: 41 }, note: 'Seizures can come before, during or after labor. A share of cases happen after birth, some after discharge home.' },
  { id: 'cond.hellp-syndrome', label: 'HELLP syndrome', from: 26, to: 41, peak: { from: 28, to: 40 }, note: 'Mostly in the third trimester; some cases appear in the first days after birth.' },
  { id: 'cond.placenta-previa', label: 'Placenta previa', from: 26, to: 40, peak: null, note: 'Typically painless bleeding in the late second or the third trimester. It is often found earlier on a scan, before any bleeding.' },
  { id: 'cond.placental-abruption', label: 'Placental abruption', from: 20, to: 40, peak: { from: 28, to: 40 }, note: 'Most often in the third trimester or in labor, classically with pain and a hard uterus. Bleeding may be hidden.' },
  { id: 'cond.preterm-labor', label: 'Preterm labor', from: 20, to: 36, peak: null, note: 'Labor before week 37. The lower boundary is a definition that differs between countries.' },
  { id: 'cond.cord-prolapse', label: 'Cord prolapse', from: 40, to: 40, peak: null, note: 'Happens when the membranes rupture, in labor or just before it, at whatever week that is. Drawn at the model’s birth week.' },
  { id: 'cond.shoulder-dystocia', label: 'Shoulder dystocia', from: 40, to: 40, peak: null, note: 'An emergency of the birth itself, after the head is born. Drawn at the model’s birth week.' },
  { id: 'cond.postpartum-hemorrhage', label: 'Postpartum hemorrhage', from: 41, to: 52, peak: { from: 41, to: 41 }, note: 'Most is within the first 24 hours after birth. Later (secondary) bleeding can occur up to about twelve weeks.' },
  { id: 'cond.deep-vein-thrombosis', label: 'Venous clots (leg or lung)', from: 5, to: 52, peak: { from: 41, to: 46 }, note: 'The risk is raised all through pregnancy and is highest in the first weeks after birth.' },
  { id: 'cond.mastitis', label: 'Mastitis', from: 41, to: 52, peak: { from: 42, to: 46 }, note: 'Most common in the first weeks of breastfeeding, but possible at any time while breastfeeding.' },
];

export const isMarkerActive = (m: ConditionMarker, position: number): boolean => {
  const p = clampPosition(position);
  return p >= m.from && p <= m.to;
};

export const isMarkerAtPeak = (m: ConditionMarker, position: number): boolean => {
  const p = clampPosition(position);
  return m.peak !== null && p >= m.peak.from && p <= m.peak.to;
};

/** the conditions whose typical span includes this position, in table order */
export const markersAt = (position: number): ConditionMarker[] => CONDITION_MARKERS.filter((m) => isMarkerActive(m, position));

/* ------------------------------------------------------------------ one position, summed up */

export interface Snapshot {
  position: number;
  label: string;
  phase: Phase;
  phaseLabel: string;
  postpartum: boolean;
  fetal: Stage;
  placental: Stage;
  maternal: { id: TrendId; title: string; level: number; word: string; direction: Direction }[];
  hormones: { id: TrendId; title: string; level: number; word: string; direction: Direction }[];
  markers: ConditionMarker[];
}

export function snapshot(position: number): Snapshot {
  const p = clampPosition(position);
  const row = (t: Trend) => {
    const level = levelAt(t.id, p);
    return { id: t.id, title: t.title, level, word: levelWord(t.track, level), direction: directionAt(t.id, p) };
  };
  return {
    position: p, label: positionLabel(p), phase: phaseOf(p), phaseLabel: phaseLabel(p), postpartum: p > TERM_WEEK,
    fetal: fetalStageAt(p), placental: placentalStageAt(p),
    maternal: MATERNAL_TRENDS.map(row), hormones: HORMONE_TRENDS.map(row), markers: markersAt(p),
  };
}

/** positions offered as jump buttons */
/* ------------------------------------------------------------------ where the top of the uterus is felt */

/**
 * Height of the top of the uterus (the fundus) above the pubic symphysis, in centimetres, at the classic landmarks for one fetus:
 * just above the pubic symphysis at about 12 weeks, midway to the umbilicus at about 16, at the umbilicus at about 20,
 * then roughly one centimetre per week up to the xiphoid process at about 36 weeks, and often a little lower in the last weeks
 * as the presenting part settles into the pelvis. After birth it is at about the umbilicus, falls day by day, and can no
 * longer be felt above the pubic symphysis after about two weeks.
 */
export const FUNDUS_SYMPHYSIS_WEEK = 12;
export const FUNDUS_UMBILICUS_WEEK = 20;
export const FUNDUS_XIPHOID_WEEK = 36;
/** approximate heights of the two upper landmarks above the pubic symphysis, in centimetres (the symphysis itself is 0) */
export const UMBILICUS_HEIGHT_CM = 20;
export const XIPHOID_HEIGHT_CM = 36;
/** week -> centimetres above the pubic symphysis; negative while the uterus is still, or again, inside the pelvis */
const FUNDUS_POINTS: [number, number][] = [
  [FIRST_POSITION, -6], [8, -4], [FUNDUS_SYMPHYSIS_WEEK, 0], [16, UMBILICUS_HEIGHT_CM / 2], [FUNDUS_UMBILICUS_WEEK, UMBILICUS_HEIGHT_CM],
  [FUNDUS_XIPHOID_WEEK, XIPHOID_HEIGHT_CM], [TERM_WEEK, XIPHOID_HEIGHT_CM - 2],
  // after birth: one week (about midway between umbilicus and symphysis), two weeks (back at the symphysis), then inside the pelvis
  [TERM_WEEK + 1, UMBILICUS_HEIGHT_CM / 2], [TERM_WEEK + 2, 0], [TERM_WEEK + 6, -5], [LAST_POSITION, -6],
];

export interface Fundus {
  /** approximate height above the pubic symphysis in centimetres; below zero while the uterus is inside the pelvis */
  heightCm: number;
  /** whether the top of the uterus can be felt through the abdominal wall */
  palpable: boolean;
  /** where it is, in words */
  where: string;
}

export function fundusAt(position: number): Fundus {
  const p = clampPosition(position);
  let heightCm = FUNDUS_POINTS[FUNDUS_POINTS.length - 1][1];
  for (let i = 1; i < FUNDUS_POINTS.length; i++) {
    const [w0, h0] = FUNDUS_POINTS[i - 1], [w1, h1] = FUNDUS_POINTS[i];
    if (p <= w1) { heightCm = h0 + ((h1 - h0) * (p - w0)) / (w1 - w0); break; }
  }
  heightCm = Math.round(heightCm * 10) / 10;
  const after = p - TERM_WEEK;
  let where: string;
  if (after >= 3) where = 'Inside the pelvis again and not felt through the abdomen. The uterus is close to its size before pregnancy by about six weeks after birth.';
  else if (after === 2) where = 'Back down at the pubic symphysis: by about two weeks after birth it can no longer be felt through the abdomen.';
  else if (after === 1) where = 'About midway between the umbilicus and the pubic symphysis. Just after birth it is at about the umbilicus, and it comes down a little every day.';
  else if (p < FUNDUS_SYMPHYSIS_WEEK) where = 'Still inside the pelvis: the uterus cannot yet be felt through the abdomen.';
  else if (p <= 13) where = 'Just above the pubic symphysis, where it can first be felt through the abdomen.';
  else if (p <= 18) where = p === 16 ? 'About midway between the pubic symphysis and the umbilicus.' : 'Between the pubic symphysis and the umbilicus.';
  else if (p <= 21) where = 'At about the umbilicus.';
  else if (p <= 34) where = `Above the umbilicus, about ${Math.round(heightCm)} centimetres above the pubic symphysis: from here to week 36 the height in centimetres is close to the number of weeks.`;
  else if (p <= 37) where = 'At about the xiphoid process (the lower end of the breastbone), the highest it reaches.';
  else where = 'A little lower than at week 36: in the last weeks it often drops as the baby settles into the pelvis.';
  // at 12 weeks the top has just risen above the pubic bone and can be felt; two weeks after birth it has just sunk behind it and cannot
  return { heightCm, palpable: p <= TERM_WEEK ? heightCm >= 0 : heightCm > 0, where };
}

export const FUNDUS_LANDMARKS: string[] = [
  'About week 12: just above the pubic symphysis.',
  'About week 16: midway between the pubic symphysis and the umbilicus.',
  'About week 20: at the umbilicus.',
  'Weeks 20 to 36: roughly one centimetre higher each week.',
  'About week 36: at the xiphoid process.',
  'Last weeks: often a little lower again.',
  'After birth: at about the umbilicus, lower every day, and not felt after about two weeks.',
];

export const FUNDUS_NOTE =
  'Typical landmarks for one fetus. They shift with body build, the amount of fluid, the position of the baby and a full bladder, and people differ. In practice the height is measured with a tape from the pubic symphysis and followed over time; a single reading cannot date a pregnancy.';

export const JUMPS: { label: string; position: number }[] = [
  { label: 'Conception', position: FIRST_POSITION },
  { label: 'Week 12', position: 12 },
  { label: 'Week 20', position: 20 },
  { label: 'Week 32', position: 32 },
  { label: 'Birth', position: TERM_WEEK },
  { label: '1 week after', position: TERM_WEEK + 1 },
  { label: '6 weeks after', position: TERM_WEEK + 6 },
];

/* ------------------------------------------------------------------ page text and sources */

export const AXIS_NOTE =
  'Weeks of pregnancy are counted the conventional way, from the first day of the last period, so fertilization is at about week 2. Birth is drawn at week 40 only to give the picture one fixed point; real births spread over several weeks either side.';

export const SCALE_NOTE =
  'The lines show direction, rough timing and rank ("slightly", "clearly", "well" above or below the non-pregnant baseline). They are hand-drawn from the usual textbook description of a healthy pregnancy with one fetus. They are not measurements, and people differ.';

export const SCOPE_NOTE =
  'This tool cannot date a pregnancy, estimate a due date or say what is normal for any one person. Questions about an individual pregnancy belong with the midwife, doctor or maternity unit caring for that person.';

export const SOURCE_IDS: string[] = ['src.williams-obstetrics', 'src.openstax-ap2e'];

export const RELATED_IDS: string[] = [
  'phys.maternal-adaptations-to-pregnancy', 'phys.placental-function', 'phys.fetal-development', 'phys.labor', 'phys.puerperium',
  'proc.antenatal-assessment', 'proc.positioning-in-late-pregnancy', 'tool.fetal-monitoring-trainer', 'tool.menstrual-cycle-lab',
];

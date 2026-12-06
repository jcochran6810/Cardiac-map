import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Endocrine question bank, part A: gland anatomy, hormone physiology, glucose findings, diabetes and its
 * emergencies, glucose monitoring, devices and diabetes medicines. Every keyed answer rests on a statement of the
 * canonical page(s) in `refs` (draft: awaiting clinical review). Laboratory values are synthetic teaching values.
 */
const q = (
  slug: string,
  topic: string,
  type: Question['type'],
  difficulty: Question['difficulty'],
  stem: string,
  options: string[],
  answer: number,
  explanation: string,
  refs: string[],
  sources: string[],
  roles?: PlatformRole[],
): Question => ({ id: `endocrine.q.${slug}`, topic, type, stem, options, answer, explanation, refs, ...(roles ? { roles } : {}), difficulty, sources });

const ANAT = 'Endocrine anatomy';
const PHYS = 'Hormone physiology';
const SIGNS = 'Signs and symptoms';
const DIAB = 'Diabetes';
const EMERG = 'Glucose emergencies';
const CARE = 'Diabetes care, devices and medicines';

const OPENSTAX = 'src.openstax-ap2e';
const ADA = 'src.ada-standards';
const DKA = 'src.dka-consensus-2024';
const TIETZ = 'src.tietz';
const HYPO = 'src.hypoglycemia-es-2023';
const OBESITY = 'src.obesity-aha-2013';
const AI_ES = 'src.adrenal-insufficiency-es-2016';

const ACUTE_ROLES: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor'];
const HOSPITAL_ROLES: PlatformRole[] = ['er-nurse', 'er-doctor', 'nursing-student', 'medical-student'];

export const PART: Question[] = [
  // ─── Endocrine anatomy (6) ────────────────────────────────────────────────
  q(
    'portal-system-carries-releasing-hormones', ANAT, 'recall', 1,
    'How do hypothalamic releasing hormones, such as corticotropin-releasing hormone (CRH) and thyrotropin-releasing hormone (TRH), reach the anterior pituitary?',
    ['Along nerve axons running down the pituitary stalk', 'Through the general arterial circulation after passing through the heart', 'Through the hypophyseal portal veins, which link two capillary beds', 'By diffusing through the cerebrospinal fluid of the third ventricle'],
    2,
    'Releasing hormones enter capillaries in the median eminence and travel in the [[anat.hypophyseal-portal-system|portal veins]] straight to a second capillary bed in the anterior [[anat.pituitary-gland|pituitary]], so tiny amounts arrive undiluted. Axons in the stalk serve the posterior pituitary, not the anterior lobe.',
    ['anat.hypophyseal-portal-system', 'anat.pituitary-gland', 'anat.hypothalamus'], [OPENSTAX],
  ),
  q(
    'adh-made-in-hypothalamus', ANAT, 'recall', 1,
    'Antidiuretic hormone (ADH, vasopressin) is released into the blood from the posterior pituitary. Where is it made?',
    ['In the posterior pituitary’s own glandular cells', 'In the supraoptic and paraventricular nuclei of the hypothalamus', 'In the corticotroph cells of the anterior pituitary', 'In the cells of the kidney collecting duct'],
    1,
    'ADH and oxytocin are made by nerve cells in the [[anat.hypothalamus|hypothalamus]] and carried down their axons to be stored and released from the posterior [[anat.pituitary-gland|pituitary]]. This is why damage to the hypothalamus or the stalk can cause [[cond.diabetes-insipidus|central diabetes insipidus]].',
    ['anat.hypothalamus', 'anat.pituitary-gland', 'cond.diabetes-insipidus'], [OPENSTAX],
  ),
  q(
    'zona-glomerulosa-aldosterone', ANAT, 'recall', 1,
    'Which zone of the adrenal gland makes aldosterone?',
    ['Zona fasciculata', 'Zona reticularis', 'Adrenal medulla', 'Zona glomerulosa'],
    3,
    'The outer zona glomerulosa of the [[anat.adrenal-cortex|adrenal cortex]] makes aldosterone; the zona fasciculata makes cortisol and the zona reticularis adrenal androgens. The medulla makes catecholamines, not steroids, which is why [[cond.primary-aldosteronism]] arises in the cortex.',
    ['anat.adrenal-cortex', 'anat.adrenal-glands', 'cond.primary-aldosteronism'], [OPENSTAX],
  ),
  q(
    'adrenal-medulla-sympathetic-ganglion', ANAT, 'recall', 2,
    'Which description of the adrenal medulla is correct?',
    ['A modified sympathetic ganglion whose chromaffin cells release mainly epinephrine into the blood', 'The deepest layer of the cortex, making cortisol in response to ACTH', 'A parasympathetic relay that slows the heart during sleep', 'An exocrine gland that drains into the renal pelvis'],
    0,
    'The [[anat.adrenal-medulla|adrenal medulla]] is supplied directly by preganglionic sympathetic fibers and behaves like a sympathetic ganglion whose cells secrete into the blood, mostly epinephrine with some norepinephrine ([[phys.adrenal-catecholamines]]). Cortisol comes from the zona fasciculata of the cortex.',
    ['anat.adrenal-medulla', 'phys.adrenal-catecholamines'], [OPENSTAX],
  ),
  q(
    'beta-cells-insulin', ANAT, 'recall', 1,
    'Which cell type of the pancreatic islets secretes insulin?',
    ['Alpha cells', 'Delta cells', 'Beta cells', 'Acinar cells'],
    2,
    'Beta cells of the [[anat.pancreatic-islets|islets]] make insulin, alpha cells make glucagon and delta cells make somatostatin. Acinar cells belong to the exocrine pancreas and make digestive enzymes; in [[cond.type-1-diabetes]] it is the beta cells that are destroyed.',
    ['anat.pancreatic-islets', 'phys.insulin-action', 'cond.type-1-diabetes'], [OPENSTAX],
  ),
  q(
    'leptin-signals-fat-stores', ANAT, 'recall', 2,
    'Leptin is a hormone secreted by fat cells. What does it mainly signal?',
    ['Hunger before a meal, rising as the stomach empties', 'A need to raise blood glucose between meals', 'A direct trigger for insulin release after eating', 'The size of the body’s fat stores, acting on the hypothalamus to reduce appetite'],
    3,
    'Leptin rises with fat mass and tells the [[anat.hypothalamus|hypothalamus]] that energy stores are adequate, reducing appetite ([[phys.appetite-regulation]]). Most people with [[cond.obesity|obesity]] have high leptin but respond poorly to it; the pre-meal hunger signal described in the first option is ghrelin, from the stomach.',
    ['anat.adipose-tissue', 'phys.appetite-regulation', 'cond.obesity'], [OPENSTAX],
  ),

  // ─── Hormone physiology (8) ───────────────────────────────────────────────
  q(
    'steroids-act-on-intracellular-receptors', PHYS, 'recall', 1,
    'Why do the effects of cortisol on a cell usually take hours to appear, while those of epinephrine appear in seconds?',
    ['Cortisol must first be activated in the liver', 'Cortisol binds an intracellular receptor that changes gene transcription', 'Cortisol is stored in vesicles and released slowly', 'Cortisol acts only on cells that are dividing'],
    1,
    'Steroid hormones are lipid-soluble, cross the cell membrane and bind intracellular receptors that alter which genes are read, so new proteins must be made ([[phys.hormone-classes-and-receptors]]). Epinephrine binds surface G protein–coupled receptors and changes enzyme activity within seconds.',
    ['phys.hormone-classes-and-receptors', 'phys.hpa-axis'], [OPENSTAX],
  ),
  q(
    'long-term-steroids-suppress-acth', PHYS, 'interpretation', 2,
    'A patient has taken a high dose of oral prednisolone every day for several months. What has most likely happened to their ACTH secretion?',
    ['It has risen, so the adrenal glands have enlarged', 'It is unchanged, because prednisolone is a synthetic steroid', 'It has been suppressed by negative feedback, so the adrenal cortex may have atrophied', 'It alternates between high and low with each dose'],
    2,
    'Synthetic glucocorticoids feed back on the hypothalamus and pituitary just as cortisol does, switching off CRH and ACTH ([[phys.hormone-feedback]], [[phys.hpa-axis]]). Without ACTH the cortex shrinks, so stopping the drug suddenly can cause [[cond.adrenal-insufficiency]] or an [[cond.adrenal-crisis|adrenal crisis]].',
    ['phys.hormone-feedback', 'phys.hpa-axis', 'cond.adrenal-insufficiency'], [OPENSTAX, AI_ES],
  ),
  q(
    'cortisol-highest-early-morning', PHYS, 'decision', 1,
    'In a person with a normal day–night sleep pattern, at what time is a serum cortisol sample most useful when screening for adrenal insufficiency?',
    ['Late evening', 'Around midnight', 'Mid-afternoon', 'Early morning'],
    3,
    'Cortisol follows a [[phys.circadian-hormone-rhythms|circadian rhythm]]: it peaks soon after waking and is lowest around midnight. A low value in the early morning, when it should be highest, is the more meaningful result; a low value at midnight is normal ([[lab.cortisol]]).',
    ['phys.circadian-hormone-rhythms', 'lab.cortisol', 'cond.adrenal-insufficiency'], [OPENSTAX, TIETZ, AI_ES],
  ),
  q(
    'glucose-closes-katp-channel', PHYS, 'recall', 2,
    'How does a rise in blood glucose make beta cells release insulin?',
    ['Glucose metabolism raises ATP, which closes ATP-sensitive potassium channels, depolarizing the cell so calcium enters', 'Glucose binds a surface receptor that opens chloride channels', 'Glucose enters the nucleus and switches on insulin gene transcription within seconds', 'Glucose triggers vagal nerve firing that empties the insulin granules'],
    0,
    'Glucose enters the beta cell and is metabolized; the extra ATP closes ATP-sensitive potassium channels, the cell depolarizes, calcium enters and insulin granules are released ([[phys.insulin-action]]). [[drug.sulfonylureas|Sulfonylureas]] close the same channel whatever the glucose level, which is why they can cause hypoglycemia.',
    ['phys.insulin-action', 'anat.pancreatic-islets', 'drug.sulfonylureas'], [OPENSTAX],
  ),
  q(
    'insulin-shifts-potassium-into-cells', PHYS, 'interpretation', 2,
    'Why can serum potassium fall after insulin is given?',
    ['Insulin makes the kidneys excrete potassium faster', 'Insulin causes vomiting, which loses potassium', 'Insulin stimulates the sodium–potassium pump, moving potassium into cells', 'Insulin binds potassium in the blood so it is not measured'],
    2,
    'Insulin activates the sodium–potassium ATPase, shifting potassium from the blood into cells ([[phys.insulin-action]]). This is why insulin with glucose is used to lower dangerous [[hyperkalemia]], and why insulin in [[cond.diabetic-ketoacidosis|DKA]] can cause [[cond.hypokalemia|hypokalemia]].',
    ['phys.insulin-action', 'lab.potassium', 'cond.hypokalemia', 'drug.insulin'], [OPENSTAX, DKA],
  ),
  q(
    'first-defense-falling-glucose', PHYS, 'recall', 3,
    'As blood glucose falls in a healthy adult, which defense normally comes first?',
    ['A rise in cortisol', 'A rise in growth hormone', 'A fall in insulin secretion', 'A rise in thyroid hormone'],
    2,
    'The first defense is a fall in insulin secretion, then glucagon and epinephrine act within minutes; cortisol and growth hormone help over hours ([[phys.counterregulatory-hormones]]). In insulin-treated diabetes injected insulin cannot be switched off, and the glucagon response is often lost, so [[cond.hypoglycemia]] is more likely.',
    ['phys.counterregulatory-hormones', 'phys.glucose-homeostasis', 'cond.hypoglycemia'], [OPENSTAX, HYPO],
  ),
  q(
    'beta-hydroxybutyrate-missed-by-urine-strip', PHYS, 'interpretation', 3,
    'In diabetic ketoacidosis, which ketone body is present in the largest amount, and why does that matter for testing?',
    ['Acetone, which is what blood ketone meters measure', 'Acetoacetate, the only ketone that the liver releases', 'Acetyl-CoA, which spills into the urine when it is high', 'Beta-hydroxybutyrate, which nitroprusside-based urine strips do not detect'],
    3,
    'Beta-hydroxybutyrate is the main ketone in DKA ([[phys.ketogenesis]]). Urine strips using nitroprusside detect acetoacetate (and acetone) only, so they can underestimate ketosis; blood beta-hydroxybutyrate is preferred for diagnosis and monitoring ([[lab.ketones]]).',
    ['phys.ketogenesis', 'lab.ketones', 'cond.diabetic-ketoacidosis'], [TIETZ, DKA],
  ),
  q(
    'liver-keeps-fasting-glucose', PHYS, 'recall', 1,
    'After an overnight fast, which organ releases the glucose that keeps blood glucose up?',
    ['Skeletal muscle, by breaking down its glycogen', 'The brain, by releasing stored glucose', 'The liver, by glycogen breakdown and gluconeogenesis', 'Adipose tissue, by turning fatty acids into glucose'],
    2,
    'The liver releases glucose from glycogen and makes new glucose (gluconeogenesis) ([[phys.glucose-homeostasis]]). Muscle lacks glucose-6-phosphatase, so its glycogen fuels only the muscle itself, and fatty acids cannot be turned into glucose.',
    ['phys.glucose-homeostasis', 'phys.counterregulatory-hormones'], [OPENSTAX],
  ),

  // ─── Signs and symptoms (6) ───────────────────────────────────────────────
  q(
    'osmotic-diuresis-thirst', SIGNS, 'recall', 1,
    'What is the main cause of heavy urination and thirst in uncontrolled diabetes mellitus?',
    ['Too little antidiuretic hormone from the pituitary', 'Glucose in the kidney tubules exceeding reabsorption, pulling water with it', 'A high salt intake stimulating the thirst center', 'Insulin acting directly on the thirst center'],
    1,
    'When [[find.hyperglycemia|blood glucose]] exceeds the kidney’s capacity to reabsorb it, glucose stays in the tubule and holds water (osmotic diuresis); the water loss drives [[find.polydipsia|thirst]]. ADH deficiency causes polyuria in [[cond.diabetes-insipidus]], where the urine contains no glucose.',
    ['find.polydipsia', 'find.hyperglycemia', 'cond.diabetes-insipidus'], [OPENSTAX, ADA],
  ),
  q(
    'neuroglycopenic-symptom', SIGNS, 'recall', 1,
    'Which symptom of low blood glucose is neuroglycopenic (caused by the brain lacking glucose) rather than adrenergic?',
    ['Tremor', 'Sweating', 'Palpitations', 'Confusion and unusual behavior'],
    3,
    'Confusion, odd behavior, slurred speech, seizures and coma come from the brain running short of glucose ([[find.hypoglycemia-symptoms]]). Tremor, sweating and palpitations are warning signs driven by the sympathetic response; they can be blunted in [[find.hypoglycemia-unawareness]].',
    ['find.hypoglycemia-symptoms', 'find.hypoglycemia-unawareness', 'cond.hypoglycemia'], [OPENSTAX, HYPO],
  ),
  q(
    'recurrent-lows-cause-unawareness', SIGNS, 'interpretation', 2,
    'Which history most increases the chance that a person with type 1 diabetes has hypoglycemia unawareness?',
    ['Recent weight gain', 'Frequent recent episodes of low blood glucose', 'A high HbA1c', 'Starting a continuous glucose monitor'],
    1,
    'Repeated hypoglycemia lowers the glucose level at which the warning response starts, so the next low causes confusion before any warning ([[find.hypoglycemia-unawareness]]). Strictly avoiding lows for some weeks can restore some awareness, and a [[dev.continuous-glucose-monitor|CGM]] with alarms helps.',
    ['find.hypoglycemia-unawareness', 'cond.hypoglycemia', 'dev.continuous-glucose-monitor'], [HYPO],
  ),
  q(
    'acanthosis-insulin-resistance', SIGNS, 'interpretation', 1,
    'A patient has velvety, darkened skin in the folds at the back of the neck and armpits. What does this most often point to?',
    ['Insulin resistance', 'Primary adrenal insufficiency', 'Hypothyroidism', 'Vitamin D deficiency'],
    0,
    '[[find.acanthosis-nigricans|Acanthosis nigricans]] most often reflects high insulin levels from insulin resistance, as in [[cond.type-2-diabetes]] and [[cond.obesity]]; sudden, extensive cases warrant a search for cancer. The generalized darkening of creases and gums in [[find.addisonian-hyperpigmentation|Addison disease]] looks different.',
    ['find.acanthosis-nigricans', 'cond.type-2-diabetes', 'find.addisonian-hyperpigmentation'], [ADA],
  ),
  q(
    'weight-loss-with-good-appetite', SIGNS, 'interpretation', 2,
    'Weight loss despite a normal or increased appetite fits which pair of conditions best?',
    ['Hypothyroidism and Cushing syndrome', 'Uncontrolled diabetes and hyperthyroidism', 'Hypothyroidism and SIADH', 'Cushing syndrome and acromegaly'],
    1,
    'In uncontrolled diabetes calories are lost as glucose in the urine and fat and muscle are broken down; in [[cond.hyperthyroidism]] the metabolic rate rises ([[find.weight-change]]). Hypothyroidism and [[cond.cushing-syndrome]] usually cause weight gain.',
    ['find.weight-change', 'cond.hyperthyroidism', 'cond.type-1-diabetes'], [OPENSTAX],
  ),
  q(
    'monofilament-protective-sensation', SIGNS, 'recall', 1,
    'During a diabetic foot examination a 10-g monofilament is pressed on the sole. What does it test?',
    ['The strength of the foot pulses', 'Vibration sense at the big toe', 'Loss of protective sensation', 'Skin temperature over the arch'],
    2,
    'A person who cannot feel the monofilament has lost protective sensation from [[cond.peripheral-neuropathy|neuropathy]] and is at high risk of unnoticed injury and ulcers ([[proc.diabetic-foot-examination]]). Vibration is tested with a tuning fork, and pulses are felt separately to look for arterial disease.',
    ['proc.diabetic-foot-examination', 'cond.peripheral-neuropathy', 'cond.type-2-diabetes'], [ADA],
  ),

  // ─── Diabetes (4) ─────────────────────────────────────────────────────────
  q(
    'type-1-autoimmune-beta-cell-loss', DIAB, 'recall', 1,
    'What causes type 1 diabetes in most people who have it?',
    ['Insulin resistance due to obesity', 'Antibodies that block the insulin receptor', 'Autoimmune destruction of the pancreatic beta cells', 'Exhaustion of the pancreas from a high-sugar diet'],
    2,
    'In [[cond.type-1-diabetes]] the immune system destroys the beta cells of the [[anat.pancreatic-islets|islets]], so insulin is absent and must be replaced for life. It can begin at any age, including in adults, and islet autoantibodies help confirm it.',
    ['cond.type-1-diabetes', 'anat.pancreatic-islets', 'drug.insulin'], [ADA],
  ),
  q(
    'type-2-resistance-and-beta-cell-decline', DIAB, 'recall', 1,
    'Which description best fits type 2 diabetes?',
    ['Complete absence of insulin from birth', 'Autoimmune destruction of the islets, usually in childhood', 'A temporary rise in glucose caused only by pregnancy hormones', 'Insulin resistance combined with a progressive decline in beta-cell function'],
    3,
    '[[cond.type-2-diabetes]] combines insulin resistance with beta cells that cannot keep up and decline over years, which is why treatment often has to be added to over time. Pregnancy-related hyperglycemia is [[cond.gestational-diabetes]].',
    ['cond.type-2-diabetes', 'phys.insulin-action', 'cond.metabolic-syndrome'], [ADA],
  ),
  q(
    'placental-hormones-insulin-resistance', DIAB, 'recall', 2,
    'Why does insulin resistance rise in the second half of pregnancy, setting the scene for gestational diabetes?',
    ['The fetus secretes insulin into the mother’s blood', 'Placental hormones oppose the action of insulin', 'The mother’s beta cells are destroyed by antibodies', 'Maternal cortisol falls to very low levels'],
    1,
    'Placental hormones, including human placental lactogen, make the mother more insulin resistant to keep glucose available to the fetus; if her beta cells cannot compensate, [[cond.gestational-diabetes]] results. Her later risk of [[cond.type-2-diabetes]] is raised, so testing after delivery is recommended.',
    ['cond.gestational-diabetes', 'cond.type-2-diabetes', 'proc.oral-glucose-tolerance-test'], [ADA],
  ),
  q(
    'waist-circumference-visceral-fat', DIAB, 'recall', 2,
    'Which simple measure best reflects abdominal (visceral) fat and appears in definitions of the metabolic syndrome?',
    ['Body weight alone', 'Triceps skinfold thickness', 'Body mass index', 'Waist circumference'],
    3,
    'Waist circumference tracks visceral fat, which is most closely tied to insulin resistance; it is one criterion of [[cond.metabolic-syndrome]] alongside blood pressure, triglycerides, HDL cholesterol and glucose. Body mass index classifies [[cond.obesity]] but does not show where fat lies.',
    ['cond.metabolic-syndrome', 'cond.obesity', 'anat.adipose-tissue'], [OBESITY, ADA],
  ),

  // ─── Glucose emergencies (5) ──────────────────────────────────────────────
  q(
    'dka-result-pattern', EMERG, 'interpretation', 2,
    'Which set of synthetic results best fits diabetic ketoacidosis (DKA)?',
    ['Glucose 520 mg/dL, pH 7.12, bicarbonate 9 mmol/L, anion gap 27 mmol/L, blood ketones high', 'Glucose 980 mg/dL, pH 7.36, bicarbonate 24 mmol/L, ketones trace, osmolality 360 mOsm/kg', 'Glucose 45 mg/dL, pH 7.40, bicarbonate 24 mmol/L, ketones negative', 'Glucose 130 mg/dL, pH 7.50, bicarbonate 34 mmol/L, ketones negative'],
    0,
    'DKA combines raised ketones with a high [[lab.anion-gap|anion gap]] [[find.metabolic-acidosis|metabolic acidosis]] and usually hyperglycemia ([[cond.diabetic-ketoacidosis]]). The second set fits [[cond.hyperosmolar-hyperglycemic-state|HHS]]; note that glucose can be only mildly raised in DKA, for example with SGLT2 inhibitors or pregnancy.',
    ['cond.diabetic-ketoacidosis', 'lab.anion-gap', 'find.metabolic-acidosis', 'tool.dka-trainer'], [DKA, TIETZ],
  ),
  q(
    'dka-low-potassium-before-insulin', EMERG, 'safety', 2,
    'An adult in DKA has a serum potassium of 2.9 mmol/L. Intravenous fluids have started. What should happen before the insulin infusion begins?',
    ['Start insulin now and recheck potassium in four hours', 'Give a bolus of insulin to clear the ketones faster', 'Replace potassium and hold insulin until it rises above the protocol threshold', 'Give sodium bicarbonate to correct the acidosis first'],
    2,
    'Insulin drives potassium into cells, and total body potassium is already low in DKA, so starting insulin with a low potassium can cause dangerous arrhythmias; potassium is replaced first and insulin waits until it reaches the level set by local protocol ([[cond.diabetic-ketoacidosis]], [[proc.insulin-infusion]]). Bicarbonate is not routine.',
    ['cond.diabetic-ketoacidosis', 'proc.insulin-infusion', 'lab.potassium', 'drug.insulin', 'tool.dka-trainer'], [DKA], HOSPITAL_ROLES,
  ),
  q(
    'hhs-hyperosmolar-little-ketosis', EMERG, 'interpretation', 2,
    'Which feature best distinguishes the hyperosmolar hyperglycemic state (HHS) from DKA?',
    ['A marked metabolic acidosis', 'Large amounts of blood ketones', 'Onset over hours in a young adult with type 1 diabetes', 'Extreme hyperosmolality and dehydration with little or no ketoacidosis'],
    3,
    '[[cond.hyperosmolar-hyperglycemic-state|HHS]] develops over days, usually in older adults with type 2 diabetes, with very high glucose and [[lab.osmolality|osmolality]] but enough insulin to prevent major ketosis. Mixed DKA–HHS pictures occur, so both ketones and osmolality are checked.',
    ['cond.hyperosmolar-hyperglycemic-state', 'lab.osmolality', 'cond.diabetic-ketoacidosis'], [DKA],
  ),
  q(
    'sulfonylurea-hypoglycemia-recurs', EMERG, 'safety', 2,
    'An older adult taking glyburide (a sulfonylurea) with reduced kidney function is treated for severe hypoglycemia and wakes up. Why should they be observed rather than discharged at once?',
    ['The drug’s effect can outlast the glucose given, so hypoglycemia may recur', 'Glucose treatment often causes diabetic ketoacidosis within hours', 'Sulfonylureas must be replaced by insulin before discharge', 'Waking after hypoglycemia is usually followed by a seizure'],
    0,
    '[[drug.sulfonylureas|Sulfonylureas]] keep stimulating insulin release, and reduced kidney function prolongs some of them, so [[cond.hypoglycemia]] can return hours later. Observation with repeated glucose checks and a review of the medicine are needed ([[proc.hypoglycemia-treatment]]).',
    ['cond.hypoglycemia', 'drug.sulfonylureas', 'proc.hypoglycemia-treatment', 'cond.chronic-kidney-disease'], [HYPO, ADA], ACUTE_ROLES,
  ),
  q(
    'unresponsive-hypoglycemia-no-iv', EMERG, 'decision', 1,
    'An adult with insulin-treated diabetes is unresponsive, with a capillary glucose of 38 mg/dL (2.1 mmol/L). There is no intravenous access yet. Which treatment fits?',
    ['Glucose gel squeezed between the cheek and gums', 'Waiting for intravenous access before giving anything', 'Glucagon by intramuscular injection or nasal spray, where protocol allows', 'A small dose of subcutaneous rapid-acting insulin'],
    2,
    'A person who cannot swallow safely should not be given anything by mouth; glucagon raises glucose by releasing liver glycogen and needs no vein ([[proc.hypoglycemia-treatment]]). It works less well when glycogen is depleted, as after heavy alcohol use or starvation, so glucose is rechecked and intravenous glucose follows once access is gained.',
    ['proc.hypoglycemia-treatment', 'cond.hypoglycemia', 'phys.counterregulatory-hormones'], [HYPO, ADA], ACUTE_ROLES,
  ),

  // ─── Diabetes care, devices and medicines (6) ─────────────────────────────
  q(
    'fingerstick-unreliable-in-shock', CARE, 'safety', 2,
    'In which situation is a capillary (fingerstick) glucose reading least reliable, so that a laboratory sample should confirm it?',
    ['A warm, well-perfused patient who has washed their hands', 'A patient in shock with cold, poorly perfused fingers', 'A reading taken from the side of the fingertip', 'A reading taken with a strip from a newly opened pot'],
    1,
    'Poor peripheral perfusion, as in shock, can make capillary values differ from blood glucose, as can extremes of hematocrit and some substances on the skin ([[proc.capillary-glucose-testing]]). Washing the hands and sampling the side of the fingertip are correct technique; confirm doubtful readings with [[lab.glucose|a laboratory glucose]].',
    ['proc.capillary-glucose-testing', 'lab.glucose'], [TIETZ, ADA],
  ),
  q(
    'cgm-interstitial-lag', CARE, 'interpretation', 2,
    'A continuous glucose monitor (CGM) shows 95 mg/dL with a falling arrow during exercise, but the person feels shaky and a fingerstick reads 62 mg/dL. What best explains the difference?',
    ['The CGM measures blood glucose and the meter measures interstitial fluid', 'Exercise stops the CGM sensor from working at all', 'Fingerstick meters always read lower than the true value', 'The CGM measures interstitial fluid glucose, which lags behind blood glucose when levels change fast'],
    3,
    'A [[dev.continuous-glucose-monitor|CGM]] samples glucose in the fluid between cells, which trails blood glucose by several minutes, most noticeably when glucose is changing quickly. When symptoms and the CGM disagree, a [[proc.capillary-glucose-testing|fingerstick]] is checked and the symptoms are treated.',
    ['dev.continuous-glucose-monitor', 'proc.capillary-glucose-testing', 'find.hypoglycemia-symptoms'], [ADA],
  ),
  q(
    'pump-failure-rapid-dka', CARE, 'interpretation', 3,
    'Why can a person with type 1 diabetes who uses an insulin pump develop ketoacidosis within hours if the infusion set comes out?',
    ['Pumps deliver long-acting insulin, which stops working suddenly', 'Pumps deliver only rapid-acting insulin, so there is no long-acting insulin depot to fall back on', 'The cannula site releases glucagon when it is pulled out', 'Pumps switch off the person’s own remaining insulin secretion'],
    1,
    'An [[dev.insulin-pump|insulin pump]] gives a continuous trickle of rapid-acting [[drug.insulin|insulin]] as the basal supply; if it stops, insulin runs out within a few hours and [[cond.diabetic-ketoacidosis|ketoacidosis]] can follow. Pump users are taught to check the set and ketones when glucose rises unexpectedly and to keep backup injections.',
    ['dev.insulin-pump', 'drug.insulin', 'cond.diabetic-ketoacidosis'], [ADA, DKA],
  ),
  q(
    'metformin-hepatic-output', CARE, 'recall', 2,
    'Which statement about metformin is correct?',
    ['It commonly causes hypoglycemia when used on its own', 'It works mainly by stimulating insulin release from beta cells', 'It is the usual intravenous treatment for diabetic ketoacidosis', 'It mainly reduces glucose output by the liver and rarely causes hypoglycemia on its own'],
    3,
    '[[drug.metformin|Metformin]] lowers hepatic glucose production and improves insulin sensitivity, so alone it rarely causes low glucose; gastrointestinal upset is common. It is usually first-line in [[cond.type-2-diabetes]], with caution in severe [[cond.chronic-kidney-disease|kidney impairment]] because of the rare risk of lactic acidosis.',
    ['drug.metformin', 'cond.type-2-diabetes', 'cond.chronic-kidney-disease'], [ADA],
  ),
  q(
    'incretins-glucose-dependent', CARE, 'recall', 2,
    'Glucagon-like peptide-1 (GLP-1) receptor agonists and dipeptidyl peptidase-4 (DPP-4) inhibitors share which feature?',
    ['They boost insulin release only when glucose is raised, so on their own they rarely cause hypoglycemia', 'Both are available only as injections', 'Both cause marked weight gain', 'Both block glucose reabsorption in the kidney'],
    0,
    'Both act through the incretin system: insulin release rises only when glucose is high ([[drug.glp1-receptor-agonists]], [[drug.dpp4-inhibitors]]). GLP-1 receptor agonists also slow stomach emptying and usually cause weight loss and nausea; DPP-4 inhibitors are oral and roughly weight-neutral. Blocking renal glucose reabsorption is how SGLT2 inhibitors work.',
    ['drug.glp1-receptor-agonists', 'drug.dpp4-inhibitors', 'cond.type-2-diabetes'], [ADA],
  ),
  q(
    'sick-day-keep-basal-insulin', CARE, 'safety', 1,
    'A person with type 1 diabetes has gastroenteritis and cannot eat. What should they do about their basal (long-acting) insulin?',
    ['Stop it until they can eat normally again', 'Continue it, check glucose and ketones often, and seek help if ketones rise or vomiting persists', 'Halve it automatically for every day of illness', 'Replace it with metformin until they recover'],
    1,
    'Illness raises counterregulatory hormones, and people with type 1 diabetes need insulin even when not eating; stopping basal insulin is a classic route to [[cond.diabetic-ketoacidosis|DKA]] ([[proc.sick-day-rules]]). Any dose change follows their own sick-day plan, and persistent vomiting or rising [[lab.ketones|ketones]] needs urgent care.',
    ['proc.sick-day-rules', 'drug.insulin', 'cond.diabetic-ketoacidosis', 'lab.ketones'], [ADA, DKA],
  ),
];

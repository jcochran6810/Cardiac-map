import type { ModulePlan } from '@/platform/modules/types';

/**
 * The planned content of the endocrine module: canonical ids only, no content. Every id is unique across the platform
 * and each concept has exactly one owner (see docs/full-body/AUTHORING_GUIDE.md §1.8).
 */
export const PLAN: ModulePlan = {
  system: 'endocrine',
  articles: [
    // anatomy — Overview
    { id: 'anat.endocrine-system-overview', title: 'The endocrine glands: an overview', kind: 'anatomy', group: 'Overview' },
    { id: 'anat.adipose-tissue', title: 'Adipose tissue as an endocrine organ', kind: 'anatomy', group: 'Overview' },
    // anatomy — Hypothalamus and pituitary
    { id: 'anat.hypothalamus', title: 'Hypothalamus', kind: 'anatomy', group: 'Hypothalamus and pituitary' },
    { id: 'anat.pituitary-gland', title: 'Pituitary gland', kind: 'anatomy', group: 'Hypothalamus and pituitary' },
    { id: 'anat.hypophyseal-portal-system', title: 'Hypophyseal portal system', kind: 'anatomy', group: 'Hypothalamus and pituitary' },
    { id: 'anat.pineal-gland', title: 'Pineal gland', kind: 'anatomy', group: 'Hypothalamus and pituitary' },
    // anatomy — Thyroid and parathyroids
    { id: 'anat.thyroid-gland', title: 'Thyroid gland', kind: 'anatomy', group: 'Thyroid and parathyroids' },
    { id: 'anat.thyroid-follicle', title: 'Thyroid follicle', kind: 'anatomy', group: 'Thyroid and parathyroids' },
    { id: 'anat.parathyroid-glands', title: 'Parathyroid glands', kind: 'anatomy', group: 'Thyroid and parathyroids' },
    // anatomy — Adrenals and pancreas
    { id: 'anat.adrenal-glands', title: 'Adrenal glands', kind: 'anatomy', group: 'Adrenals and pancreas' },
    { id: 'anat.adrenal-cortex', title: 'Adrenal cortex and its zones', kind: 'anatomy', group: 'Adrenals and pancreas' },
    { id: 'anat.adrenal-medulla', title: 'Adrenal medulla', kind: 'anatomy', group: 'Adrenals and pancreas' },
    { id: 'anat.pancreatic-islets', title: 'Pancreatic islets', kind: 'anatomy', group: 'Adrenals and pancreas' },
    // physiology — Principles
    { id: 'phys.hormone-classes-and-receptors', title: 'Hormone classes and receptors', kind: 'physiology', group: 'Principles' },
    { id: 'phys.hormone-feedback', title: 'Hormone feedback loops', kind: 'physiology', group: 'Principles' },
    { id: 'phys.circadian-hormone-rhythms', title: 'Circadian and pulsatile hormone rhythms', kind: 'physiology', group: 'Principles' },
    // physiology — Glucose and energy
    { id: 'phys.glucose-homeostasis', title: 'Glucose homeostasis', kind: 'physiology', group: 'Glucose and energy' },
    { id: 'phys.insulin-action', title: 'Insulin secretion and action', kind: 'physiology', group: 'Glucose and energy' },
    { id: 'phys.counterregulatory-hormones', title: 'Glucagon and the counterregulatory hormones', kind: 'physiology', group: 'Glucose and energy' },
    { id: 'phys.ketogenesis', title: 'Ketogenesis', kind: 'physiology', group: 'Glucose and energy' },
    { id: 'phys.appetite-regulation', title: 'Appetite, leptin and body weight regulation', kind: 'physiology', group: 'Glucose and energy' },
    // physiology — Thyroid, adrenal and growth
    { id: 'phys.thyroid-hormone-physiology', title: 'Thyroid hormone synthesis and action', kind: 'physiology', group: 'Thyroid, adrenal and growth' },
    { id: 'phys.hpa-axis', title: 'Cortisol and the hypothalamic–pituitary–adrenal axis', kind: 'physiology', group: 'Thyroid, adrenal and growth' },
    { id: 'phys.adrenal-catecholamines', title: 'Adrenal catecholamines', kind: 'physiology', group: 'Thyroid, adrenal and growth' },
    { id: 'phys.growth-hormone', title: 'Growth hormone and IGF-1', kind: 'physiology', group: 'Thyroid, adrenal and growth' },
    // physiology — Calcium
    { id: 'phys.calcium-homeostasis', title: 'Calcium, parathyroid hormone and vitamin D', kind: 'physiology', group: 'Calcium' },
    // finding — Glucose
    { id: 'find.hyperglycemia', title: 'Hyperglycemia', kind: 'finding', group: 'Glucose' },
    { id: 'find.polydipsia', title: 'Excessive thirst (polydipsia)', kind: 'finding', group: 'Glucose' },
    { id: 'find.hypoglycemia-symptoms', title: 'Symptoms of low blood glucose', kind: 'finding', group: 'Glucose' },
    { id: 'find.hypoglycemia-unawareness', title: 'Hypoglycemia unawareness', kind: 'finding', group: 'Glucose' },
    { id: 'find.acanthosis-nigricans', title: 'Acanthosis nigricans', kind: 'finding', group: 'Glucose' },
    // finding — Thyroid
    { id: 'find.goiter', title: 'Goiter', kind: 'finding', group: 'Thyroid' },
    { id: 'find.exophthalmos', title: 'Exophthalmos', kind: 'finding', group: 'Thyroid' },
    { id: 'find.temperature-intolerance', title: 'Heat and cold intolerance', kind: 'finding', group: 'Thyroid' },
    // finding — Adrenal and pituitary
    { id: 'find.addisonian-hyperpigmentation', title: 'Skin hyperpigmentation in adrenal insufficiency', kind: 'finding', group: 'Adrenal and pituitary' },
    { id: 'find.cushingoid-features', title: 'Cushingoid features', kind: 'finding', group: 'Adrenal and pituitary' },
    { id: 'find.hirsutism', title: 'Hirsutism', kind: 'finding', group: 'Adrenal and pituitary' },
    { id: 'find.galactorrhea', title: 'Galactorrhea', kind: 'finding', group: 'Adrenal and pituitary' },
    // finding — General
    { id: 'find.weight-change', title: 'Unexplained weight gain or loss', kind: 'finding', group: 'General' },
    { id: 'find.tetany', title: 'Tetany and the Chvostek and Trousseau signs', kind: 'finding', group: 'General' },
    // condition — Diabetes
    { id: 'cond.type-1-diabetes', title: 'Type 1 diabetes', kind: 'condition', group: 'Diabetes' },
    { id: 'cond.type-2-diabetes', title: 'Type 2 diabetes', kind: 'condition', group: 'Diabetes' },
    { id: 'cond.gestational-diabetes', title: 'Gestational diabetes', kind: 'condition', group: 'Diabetes' },
    { id: 'cond.metabolic-syndrome', title: 'Metabolic syndrome and prediabetes', kind: 'condition', group: 'Diabetes' },
    { id: 'cond.obesity', title: 'Obesity', kind: 'condition', group: 'Diabetes' },
    // condition — Glucose emergencies
    { id: 'cond.diabetic-ketoacidosis', title: 'Diabetic ketoacidosis', kind: 'condition', group: 'Glucose emergencies' },
    { id: 'cond.hyperosmolar-hyperglycemic-state', title: 'Hyperosmolar hyperglycemic state', kind: 'condition', group: 'Glucose emergencies' },
    { id: 'cond.hypoglycemia', title: 'Hypoglycemia', kind: 'condition', group: 'Glucose emergencies' },
    // condition — Thyroid
    { id: 'cond.hypothyroidism', title: 'Hypothyroidism', kind: 'condition', group: 'Thyroid' },
    { id: 'cond.myxedema-coma', title: 'Myxedema coma', kind: 'condition', group: 'Thyroid' },
    { id: 'cond.hyperthyroidism', title: 'Hyperthyroidism', kind: 'condition', group: 'Thyroid' },
    { id: 'cond.graves-disease', title: 'Graves disease', kind: 'condition', group: 'Thyroid' },
    { id: 'cond.thyroid-storm', title: 'Thyroid storm', kind: 'condition', group: 'Thyroid' },
    { id: 'cond.thyroid-nodules-and-cancer', title: 'Thyroid nodules and thyroid cancer', kind: 'condition', group: 'Thyroid' },
    // condition — Adrenal
    { id: 'cond.adrenal-insufficiency', title: 'Adrenal insufficiency', kind: 'condition', group: 'Adrenal' },
    { id: 'cond.adrenal-crisis', title: 'Adrenal crisis', kind: 'condition', group: 'Adrenal' },
    { id: 'cond.cushing-syndrome', title: 'Cushing syndrome', kind: 'condition', group: 'Adrenal' },
    { id: 'cond.primary-aldosteronism', title: 'Primary aldosteronism', kind: 'condition', group: 'Adrenal' },
    { id: 'cond.pheochromocytoma', title: 'Pheochromocytoma', kind: 'condition', group: 'Adrenal' },
    // condition — Pituitary and water
    { id: 'cond.hypopituitarism', title: 'Hypopituitarism', kind: 'condition', group: 'Pituitary and water' },
    { id: 'cond.pituitary-adenoma', title: 'Pituitary adenoma', kind: 'condition', group: 'Pituitary and water' },
    { id: 'cond.pituitary-apoplexy', title: 'Pituitary apoplexy', kind: 'condition', group: 'Pituitary and water' },
    { id: 'cond.acromegaly', title: 'Acromegaly', kind: 'condition', group: 'Pituitary and water' },
    { id: 'cond.diabetes-insipidus', title: 'Diabetes insipidus', kind: 'condition', group: 'Pituitary and water' },
    { id: 'cond.siadh', title: 'Syndrome of inappropriate antidiuresis (SIADH)', kind: 'condition', group: 'Pituitary and water' },
    // condition — Calcium
    { id: 'cond.hypercalcemia', title: 'Hypercalcemia', kind: 'condition', group: 'Calcium' },
    { id: 'cond.hypocalcemia', title: 'Hypocalcemia', kind: 'condition', group: 'Calcium' },
    { id: 'cond.hyperparathyroidism', title: 'Hyperparathyroidism', kind: 'condition', group: 'Calcium' },
    // procedure — Glucose care
    { id: 'proc.capillary-glucose-testing', title: 'Capillary blood glucose testing', kind: 'procedure', group: 'Glucose care' },
    { id: 'proc.oral-glucose-tolerance-test', title: 'Oral glucose tolerance test', kind: 'procedure', group: 'Glucose care' },
    { id: 'proc.insulin-injection', title: 'Subcutaneous insulin injection', kind: 'procedure', group: 'Glucose care' },
    { id: 'proc.insulin-infusion', title: 'Intravenous insulin infusion', kind: 'procedure', group: 'Glucose care' },
    { id: 'proc.hypoglycemia-treatment', title: 'Treating hypoglycemia', kind: 'procedure', group: 'Glucose care' },
    { id: 'proc.sick-day-rules', title: 'Sick-day rules and stress-dose steroids', kind: 'procedure', group: 'Glucose care' },
    // procedure — Diabetes screening
    { id: 'proc.diabetic-foot-examination', title: 'Diabetic foot examination', kind: 'procedure', group: 'Diabetes screening' },
    { id: 'proc.diabetic-eye-screening', title: 'Diabetic eye screening', kind: 'procedure', group: 'Diabetes screening' },
    // procedure — Dynamic tests
    { id: 'proc.dexamethasone-suppression-test', title: 'Dexamethasone suppression test', kind: 'procedure', group: 'Dynamic tests' },
    { id: 'proc.acth-stimulation-test', title: 'ACTH stimulation test', kind: 'procedure', group: 'Dynamic tests' },
    { id: 'proc.water-deprivation-test', title: 'Water deprivation test', kind: 'procedure', group: 'Dynamic tests' },
    // procedure — Thyroid and pituitary procedures
    { id: 'proc.thyroid-ultrasound', title: 'Thyroid ultrasound', kind: 'procedure', group: 'Thyroid and pituitary procedures' },
    { id: 'proc.thyroid-fine-needle-aspiration', title: 'Thyroid fine-needle aspiration', kind: 'procedure', group: 'Thyroid and pituitary procedures' },
    { id: 'proc.radioactive-iodine', title: 'Radioactive iodine uptake and therapy', kind: 'procedure', group: 'Thyroid and pituitary procedures' },
    { id: 'proc.thyroidectomy', title: 'Thyroidectomy', kind: 'procedure', group: 'Thyroid and pituitary procedures' },
    { id: 'proc.pituitary-mri', title: 'Pituitary MRI', kind: 'procedure', group: 'Thyroid and pituitary procedures' },
    // device — Equipment
    { id: 'dev.continuous-glucose-monitor', title: 'Continuous glucose monitor', kind: 'device', group: 'Equipment' },
    { id: 'dev.insulin-pump', title: 'Insulin pump', kind: 'device', group: 'Equipment' },
    // drug — Diabetes
    { id: 'drug.insulin', title: 'Insulin', kind: 'drug', group: 'Diabetes' },
    { id: 'drug.metformin', title: 'Metformin', kind: 'drug', group: 'Diabetes' },
    { id: 'drug.sulfonylureas', title: 'Sulfonylureas', kind: 'drug', group: 'Diabetes' },
    { id: 'drug.glp1-receptor-agonists', title: 'GLP-1 receptor agonists', kind: 'drug', group: 'Diabetes' },
    { id: 'drug.dpp4-inhibitors', title: 'DPP-4 inhibitors', kind: 'drug', group: 'Diabetes' },
    // drug — Thyroid
    { id: 'drug.levothyroxine', title: 'Levothyroxine', kind: 'drug', group: 'Thyroid' },
    { id: 'drug.antithyroid-drugs', title: 'Antithyroid drugs', kind: 'drug', group: 'Thyroid' },
    // drug — Adrenal and pituitary
    { id: 'drug.hydrocortisone', title: 'Hydrocortisone', kind: 'drug', group: 'Adrenal and pituitary' },
    { id: 'drug.fludrocortisone', title: 'Fludrocortisone', kind: 'drug', group: 'Adrenal and pituitary' },
    { id: 'drug.desmopressin', title: 'Desmopressin', kind: 'drug', group: 'Adrenal and pituitary' },
  ],
  tools: [
    {
      id: 'tool.glucose-insulin-lab',
      title: 'Glucose–insulin lab',
      summary: 'Feed a modeled person, add exercise or insulin, and watch glucose, insulin and glucagon respond over a day.',
      aliases: ['glucose curve', 'insulin', 'glucagon', 'insulin resistance', 'type 1 diabetes', 'type 2 diabetes'],
      brief:
        'A time-series chart of modeled blood glucose with insulin and glucagon traces over 24 hours for a standard teaching adult. The learner schedules meals, fasting, exercise and stress, and switches the physiology between normal, absent insulin secretion and insulin resistance. Optional teaching insulin profiles (rapid, long-acting, shown as labeled shapes without units) can be placed on the timeline to show how action curves overlap with meals and cause high or low glucose. Annotations explain each rise and fall, the counterregulatory response and the symptoms at low levels. The model is a small deterministic pure-TypeScript simulation with tests, labeled as illustrative. It must not accept or output insulin doses, correction factors or carbohydrate ratios, and must not be usable as a dosing calculator.',
    },
    {
      id: 'tool.thyroid-axis-lab',
      title: 'Thyroid axis lab',
      summary: 'Break the hypothalamus–pituitary–thyroid loop at different points and predict what TSH and free T4 will do.',
      aliases: ['TSH', 'free T4', 'hypothyroidism', 'hyperthyroidism', 'feedback loop', 'thyroid function tests'],
      brief:
        'An SVG feedback diagram (hypothalamus, pituitary, thyroid, target tissues) with animated signal strength. The learner selects a lesion or state (primary hypothyroidism, primary hyperthyroidism, pituitary failure, a TSH-secreting adenoma, subclinical states, levothyroxine excess, non-thyroidal illness) and first predicts the direction of TSH and free T4; the tool then shows the modeled directions on a two-axis TSH versus free T4 map with the expected clinical features. A reverse mode gives a result pattern and asks where the fault lies. A tab reuses the same engine for the cortisol axis as a second example. Logic is a pure-TypeScript rule model with tests, using directions and illustrative intervals only. It must not interpret a real patient\'s results or suggest dose changes.',
    },
    {
      id: 'tool.dka-trainer',
      title: 'Diabetic ketoacidosis trainer',
      summary: 'Manage a synthetic patient through DKA hour by hour and see how glucose, ketones, potassium and acid–base respond.',
      aliases: ['DKA', 'ketoacidosis', 'anion gap', 'potassium', 'insulin infusion', 'HHS'],
      brief:
        'A stepped simulation of a synthetic adult with diabetic ketoacidosis. Each step shows vital signs, glucose, ketones, pH, bicarbonate, anion gap and potassium; the learner chooses priorities from fixed options (fluids, checking potassium before insulin, starting a fixed-rate insulin infusion as a concept, adding glucose when levels fall, finding the trigger, monitoring frequency). A deterministic model updates the values and flags classic errors such as falling potassium, stopping insulin when glucose normalises while ketones persist, and over-rapid changes in osmolality. A comparison panel contrasts the pattern with the hyperosmolar hyperglycemic state. The model and scoring are pure TypeScript with tests. All treatments are named as concepts without doses, rates or volumes, and the tool states that real care follows local protocol; education only.',
    },
  ],
  courses: [
    {
      id: 'endocrine.course.foundations',
      title: 'Foundations: hormones and feedback',
      lessons: [
        'What hormones are and how they act',
        'Feedback loops and rhythms',
        'The hypothalamus and pituitary',
        'The thyroid and parathyroids',
        'The adrenal glands',
        'The pancreatic islets and adipose tissue',
      ],
    },
    {
      id: 'endocrine.course.assessment',
      title: 'Assessing the endocrine patient',
      lessons: [
        'Symptoms that point to a hormone problem',
        'Examining the thyroid, skin and body habitus',
        'Checking and interpreting blood glucose',
        'Reading thyroid function tests',
        'Cortisol testing and dynamic tests',
        'Sodium, osmolality and calcium as endocrine clues',
      ],
    },
    {
      id: 'endocrine.course.common-conditions',
      title: 'Common endocrine conditions',
      lessons: [
        'Type 1 diabetes',
        'Type 2 diabetes, prediabetes and obesity',
        'Hypothyroidism',
        'Hyperthyroidism and Graves disease',
        'Thyroid nodules',
        'Hyperparathyroidism and calcium disorders',
      ],
    },
    {
      id: 'endocrine.course.emergencies',
      title: 'Endocrine emergencies',
      lessons: [
        'Hypoglycemia',
        'Diabetic ketoacidosis',
        'Hyperosmolar hyperglycemic state',
        'Adrenal crisis',
        'Thyroid storm and myxedema coma',
        'Severe hypercalcemia and hypocalcemia',
        'Pituitary apoplexy',
      ],
    },
    {
      id: 'endocrine.course.diagnostics-and-treatment',
      title: 'Endocrine diagnostics and treatment',
      lessons: [
        'Glucose meters and continuous glucose monitors',
        'Insulin: types, timing and safe administration',
        'Non-insulin diabetes medicines',
        'Thyroid hormone replacement and antithyroid treatment',
        'Steroid replacement and sick-day rules',
        'Imaging and surgery of the endocrine glands',
      ],
    },
    {
      id: 'endocrine.course.integration',
      title: 'Hormones and the rest of the body',
      lessons: [
        'Diabetes and the heart, kidneys, eyes and nerves',
        'Hormones and blood pressure',
        'Glucose, potassium and acid–base',
        'Water balance: ADH, the kidney and sodium',
        'Hormones in pregnancy',
        'Critical illness, steroids and stress hyperglycemia',
      ],
    },
  ],
  cases: [
    { id: 'endocrine.case.hypoglycemia-unresponsive', title: 'Unresponsive with a known history of diabetes', focus: 'Check glucose early, treat by the route that is safe, and find out why it happened.' },
    { id: 'endocrine.case.dka-young-adult', title: 'Vomiting, deep breathing and abdominal pain', focus: 'Recognising diabetic ketoacidosis and the order of fluids, potassium and insulin.' },
    { id: 'endocrine.case.hhs-older-adult', title: 'Drowsy and severely dehydrated with very high glucose', focus: 'Hyperosmolar hyperglycemic state: slow correction and looking for the trigger.' },
    { id: 'endocrine.case.adrenal-crisis', title: 'Hypotension and vomiting in a patient on long-term steroids', focus: 'Adrenal crisis: steroids without delay, fluids and glucose.' },
    { id: 'endocrine.case.thyroid-storm', title: 'Fever, agitation and a very fast irregular pulse', focus: 'Thyroid storm recognition and the linked rhythm problem.' },
    { id: 'endocrine.case.myxedema-ward', title: 'Cold, slow and confused in winter', focus: 'Severe hypothyroidism, gentle rewarming and the tests to send.' },
    { id: 'endocrine.case.new-type-2-diabetes-clinic', title: 'Thirst and tiredness at a routine visit', focus: 'Diagnosing type 2 diabetes, first-line treatment and screening for complications.' },
    { id: 'endocrine.case.hypercalcemia', title: 'Confusion, constipation and thirst', focus: 'Symptomatic hypercalcemia, its two commonest causes and rehydration.' },
    { id: 'endocrine.case.sick-day-insulin', title: 'Type 1 diabetes with a stomach bug', focus: 'Sick-day rules: never stop basal insulin, check ketones and know when to seek help.' },
    { id: 'endocrine.case.siadh-postoperative', title: 'Falling sodium after surgery', focus: 'Inappropriate antidiuresis, fluid restriction and safe correction as concepts.' },
  ],
};

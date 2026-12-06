import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Endocrine question bank, part B: thyroid, adrenal, pituitary and water balance, calcium and parathyroid, with
 * their dynamic tests, procedures and medicines. Every keyed answer rests on a statement of the canonical page(s)
 * in `refs` (draft: awaiting clinical review). Laboratory patterns are given as directions or synthetic values.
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

const THY = 'Thyroid';
const ADR = 'Adrenal';
const PIT = 'Pituitary and water balance';
const CA = 'Calcium and parathyroid';

const OPENSTAX = 'src.openstax-ap2e';
const TIETZ = 'src.tietz';
const HYPER_ATA = 'src.hyperthyroidism-ata-2016';
const HYPO_ATA = 'src.hypothyroidism-ata-2014';
const NODULE_ATA = 'src.thyroid-nodules-ata-2015';
const STORM_JTA = 'src.thyroid-storm-jta-2016';
const AI_ES = 'src.adrenal-insufficiency-es-2016';
const CUSHING_ES = 'src.cushing-es-2008';
const ALDO_ES = 'src.aldosteronism-es-2016';
const PHEO_ES = 'src.pheochromocytoma-es-2014';
const HYPOPIT_ES = 'src.hypopituitarism-es-2016';
const ACRO_ES = 'src.acromegaly-es-2014';
const PTH_2022 = 'src.hyperparathyroidism-2022';
const DI_2019 = 'src.diabetes-insipidus-2019';

const ACUTE_ROLES: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor'];
const HOSPITAL_ROLES: PlatformRole[] = ['er-nurse', 'er-doctor', 'nursing-student', 'medical-student'];

export const PART: Question[] = [
  // ─── Thyroid (12) ─────────────────────────────────────────────────────────
  q(
    'high-tsh-low-ft4-primary-hypothyroidism', THY, 'interpretation', 1,
    'A woman reports feeling cold, weight gain and constipation. Her TSH is high and her free T4 is low. Which pattern is this?',
    ['Primary hyperthyroidism', 'Central (pituitary) hypothyroidism', 'Primary hypothyroidism', 'Subclinical hyperthyroidism'],
    2,
    'When the thyroid itself fails, free T4 falls and the pituitary responds with more TSH ([[cond.hypothyroidism]], [[lab.tsh]]). Cold intolerance, weight gain and constipation reflect a slower metabolic rate ([[find.temperature-intolerance]]); the [[tool.thyroid-axis-lab|thyroid axis lab]] lets you test each lesion.',
    ['cond.hypothyroidism', 'lab.tsh', 'lab.free-t4', 'find.temperature-intolerance', 'tool.thyroid-axis-lab'], [HYPO_ATA, TIETZ],
  ),
  q(
    'low-ft4-low-tsh-central', THY, 'interpretation', 3,
    'A patient who had pituitary surgery has a low free T4 and a TSH that is low-normal. What does this pattern suggest?',
    ['Pituitary or hypothalamic disease (central hypothyroidism)', 'Early primary hypothyroidism', 'Graves disease', 'Taking too much levothyroxine'],
    0,
    'A failing pituitary cannot raise TSH, so free T4 falls while TSH stays low or inappropriately normal ([[cond.hypopituitarism]], [[lab.free-t4]]). This is why TSH alone can miss central hypothyroidism; too much levothyroxine gives a low TSH with a high or high-normal free T4.',
    ['cond.hypopituitarism', 'lab.free-t4', 'lab.tsh', 'phys.hormone-feedback'], [HYPOPIT_ES, TIETZ],
  ),
  q(
    'iodine-deficiency-goiter', THY, 'interpretation', 2,
    'Why does long-standing dietary iodine deficiency cause the thyroid gland to enlarge?',
    ['Iodine is a structural part of the gland’s connective tissue', 'Low iodine triggers autoimmune inflammation of the gland', 'The gland stores excess thyroglobulin as cysts', 'Less thyroid hormone is made, so TSH rises and stimulates the gland to grow'],
    3,
    'Iodine is attached to thyroglobulin in the [[anat.thyroid-follicle|follicle]] to make T4 and T3 ([[phys.thyroid-hormone-physiology]]). With too little iodine, hormone output falls, TSH rises through feedback and the gland enlarges to form a [[find.goiter|goiter]].',
    ['anat.thyroid-follicle', 'find.goiter', 'phys.thyroid-hormone-physiology', 'anat.thyroid-gland'], [OPENSTAX],
  ),
  q(
    'most-t3-from-peripheral-conversion', THY, 'recall', 2,
    'Where does most of the body’s circulating T3, the more active thyroid hormone, come from?',
    ['Direct secretion by the thyroid gland', 'Conversion of T4 to T3 by deiodinase enzymes in peripheral tissues', 'Secretion by the anterior pituitary', 'Synthesis from tyrosine in the liver without iodine'],
    1,
    'The thyroid secretes mostly T4, and deiodinases in tissues such as liver and kidney remove one iodine to make T3 ([[phys.thyroid-hormone-physiology]]). This is why replacement with [[drug.levothyroxine]] (T4) alone is usually enough.',
    ['phys.thyroid-hormone-physiology', 'drug.levothyroxine'], [OPENSTAX, HYPO_ATA],
  ),
  q(
    'exophthalmos-specific-to-graves', THY, 'interpretation', 1,
    'Which finding points specifically to Graves disease rather than to other causes of hyperthyroidism?',
    ['Fine tremor', 'Weight loss', 'Heat intolerance', 'Protruding eyes (exophthalmos)'],
    3,
    'Tremor, weight loss and [[find.temperature-intolerance|heat intolerance]] occur with any excess of thyroid hormone. [[find.exophthalmos|Thyroid eye disease]] comes from the same autoimmunity that drives [[cond.graves-disease]], with TSH-receptor antibodies, and does not occur in a toxic nodule.',
    ['cond.graves-disease', 'find.exophthalmos', 'cond.hyperthyroidism'], [HYPER_ATA],
  ),
  q(
    'storm-iodine-after-thionamide', THY, 'safety', 3,
    'In thyroid storm, why is iodine given only after an antithyroid drug (a thionamide) has been started?',
    ['Iodine inactivates beta-blockers if given first', 'Iodine given first can act as fuel for making more thyroid hormone', 'Iodine causes severe hypoglycemia on its own', 'Iodine is only effective once the fever has settled'],
    1,
    'Thionamides block new hormone synthesis; iodine then blocks hormone release. Given first, iodine can be used to make even more hormone ([[cond.thyroid-storm]], [[drug.antithyroid-drugs]]). Beta-blockade, supportive care and treatment of the trigger run alongside.',
    ['cond.thyroid-storm', 'drug.antithyroid-drugs'], [HYPER_ATA, STORM_JTA], HOSPITAL_ROLES,
  ),
  q(
    'antithyroid-sore-throat-agranulocytosis', THY, 'safety', 2,
    'A patient taking methimazole develops fever and a sore throat. What is the right response?',
    ['Continue methimazole and treat the fever with acetaminophen', 'Double the methimazole dose because the fever means thyrotoxicosis', 'Stop the drug and get an urgent white cell count with differential', 'Switch straight to propylthiouracil without any blood tests'],
    2,
    'Thionamides can rarely cause agranulocytosis, a dangerous fall in neutrophils; fever or sore throat means stopping the drug and checking the [[lab.absolute-neutrophil-count|neutrophil count]] at once ([[drug.antithyroid-drugs]]). Propylthiouracil shares this risk, so switching is no fix.',
    ['drug.antithyroid-drugs', 'lab.absolute-neutrophil-count', 'find.neutropenia'], [HYPER_ATA],
  ),
  q(
    'myxedema-steroids-before-thyroxine', THY, 'safety', 3,
    'In myxedema coma, why is hydrocortisone usually given with or before thyroid hormone until adrenal insufficiency has been excluded?',
    ['Thyroid hormone speeds cortisol clearance and raises demand, which can precipitate adrenal crisis if adrenal insufficiency coexists', 'Hydrocortisone is the main treatment for the hypothermia', 'Thyroid hormone cannot be absorbed without cortisol present', 'Hydrocortisone prevents the thyroid hormone from causing hypoglycemia'],
    0,
    'Adrenal insufficiency can coexist with severe hypothyroidism, for example in [[cond.hypopituitarism]]; restoring metabolism without cortisol cover can tip a patient into [[cond.adrenal-crisis]] ([[cond.myxedema-coma]]). [[drug.hydrocortisone]] is continued until cortisol status is known.',
    ['cond.myxedema-coma', 'drug.hydrocortisone', 'drug.levothyroxine', 'cond.adrenal-crisis'], [HYPO_ATA, AI_ES], HOSPITAL_ROLES,
  ),
  q(
    'levothyroxine-recheck-after-weeks', THY, 'recall', 2,
    'After a change in levothyroxine dose, TSH is not usually rechecked until several weeks later. Why?',
    ['TSH cannot be measured while a person takes levothyroxine', 'Levothyroxine is only absorbed once a week', 'Levothyroxine has a long half-life (about a week), so a new steady state takes weeks', 'The pituitary stops making TSH for the first month of treatment'],
    2,
    'With a half-life of about a week, levothyroxine takes several weeks to reach a new steady state, and TSH lags behind ([[drug.levothyroxine]]). It is best taken consistently on an empty stomach, apart from calcium and iron supplements, which reduce absorption.',
    ['drug.levothyroxine', 'lab.tsh', 'cond.hypothyroidism'], [HYPO_ATA],
  ),
  q(
    'nodule-ultrasound-first', THY, 'decision', 2,
    'A 2-cm thyroid nodule is felt in an adult whose TSH is normal. What is the usual next step?',
    ['Radioactive iodine therapy', 'Thyroidectomy without further tests', 'Levothyroxine to shrink the nodule', 'Thyroid ultrasound to describe the nodule and decide whether fine-needle aspiration is needed'],
    3,
    '[[proc.thyroid-ultrasound|Ultrasound]] features and size decide whether a nodule needs [[proc.thyroid-fine-needle-aspiration|fine-needle aspiration]]; most nodules are benign ([[cond.thyroid-nodules-and-cancer]]). A low TSH would instead prompt a radionuclide scan for a hot nodule.',
    ['cond.thyroid-nodules-and-cancer', 'proc.thyroid-ultrasound', 'proc.thyroid-fine-needle-aspiration'], [NODULE_ATA],
  ),
  q(
    'post-thyroidectomy-tingling-hypocalcemia', THY, 'interpretation', 2,
    'The day after a total thyroidectomy a patient has tingling around the mouth and cramping of the fingers. What is the most likely cause?',
    ['Recurrent laryngeal nerve injury', 'Low calcium from injury to the parathyroid glands', 'Thyroid storm', 'High potassium from tissue damage'],
    1,
    'The [[anat.parathyroid-glands|parathyroid glands]] lie behind the thyroid and can be bruised or removed, so PTH and calcium fall after [[proc.thyroidectomy]] ([[cond.hypocalcemia]]). Recurrent laryngeal nerve injury causes hoarseness, not [[find.tetany|tetany]].',
    ['proc.thyroidectomy', 'anat.parathyroid-glands', 'cond.hypocalcemia', 'find.tetany'], [OPENSTAX, NODULE_ATA],
  ),
  q(
    'radioiodine-contraindicated-pregnancy', THY, 'safety', 1,
    'In which situation is radioactive iodine therapy contraindicated?',
    ['Pregnancy or breastfeeding', 'Graves disease in a non-pregnant adult', 'A toxic multinodular goiter', 'Age over 60 years'],
    0,
    'Radioactive iodine crosses the placenta and enters breast milk, and the fetal thyroid takes up iodine, so [[proc.radioactive-iodine]] is not given in pregnancy or breastfeeding. It is a standard option for [[cond.graves-disease]] and toxic nodular goiter.',
    ['proc.radioactive-iodine', 'cond.graves-disease', 'cond.hyperthyroidism'], [HYPER_ATA],
  ),

  // ─── Adrenal (10) ─────────────────────────────────────────────────────────
  q(
    'acth-darkens-skin-primary-ai', ADR, 'recall', 2,
    'Why does primary adrenal insufficiency darken the skin, while insufficiency caused by pituitary disease does not?',
    ['Low cortisol lets the skin absorb more ultraviolet light', 'Low aldosterone causes iron to deposit in the skin', 'High ACTH and related peptides from the same precursor stimulate melanocytes', 'The adrenal medulla releases melanin when the cortex fails'],
    2,
    'When the adrenal glands fail, cortisol feedback is lost and the pituitary makes large amounts of ACTH from its precursor, which also stimulates melanocytes ([[find.addisonian-hyperpigmentation]]). In pituitary disease ACTH is low, so the skin is not darkened ([[cond.adrenal-insufficiency]]).',
    ['find.addisonian-hyperpigmentation', 'cond.adrenal-insufficiency', 'phys.hpa-axis'], [AI_ES],
  ),
  q(
    'hyperkalemia-points-to-primary-ai', ADR, 'interpretation', 2,
    'Which electrolyte pattern points to primary adrenal insufficiency rather than adrenal insufficiency caused by pituitary failure?',
    ['Low sodium alone', 'Low sodium with high potassium', 'High calcium with low phosphate', 'High sodium with low potassium'],
    1,
    'Primary disease destroys the zona glomerulosa too, so aldosterone is lost and potassium rises ([[cond.adrenal-insufficiency]], [[lab.potassium]]). Low sodium can occur in both forms; in [[cond.hypopituitarism]] aldosterone is still controlled by renin–angiotensin, so potassium is usually normal.',
    ['cond.adrenal-insufficiency', 'cond.hypopituitarism', 'lab.potassium', 'lab.sodium', 'cond.hyponatremia'], [AI_ES, TIETZ],
  ),
  q(
    'adrenal-crisis-steroids-without-delay', ADR, 'decision', 1,
    'A patient on long-term prednisone has vomiting, abdominal pain and a blood pressure of 78/40 mmHg. Adrenal crisis is suspected. Which approach is right?',
    ['Wait for the cortisol result before giving steroids', 'Give fludrocortisone tablets and observe', 'Give levothyroxine to support the blood pressure', 'Give hydrocortisone without delay, with intravenous fluids and a glucose check'],
    3,
    '[[cond.adrenal-crisis|Adrenal crisis]] can kill within hours, so [[drug.hydrocortisone]] is given at once; a blood sample for cortisol is drawn first only if it causes no delay. Fluids treat the volume loss, and low glucose is common.',
    ['cond.adrenal-crisis', 'drug.hydrocortisone', 'cond.adrenal-insufficiency'], [AI_ES], ACUTE_ROLES,
  ),
  q(
    'acth-stimulation-measures-cortisol-reserve', ADR, 'recall', 1,
    'What does the ACTH stimulation test measure?',
    ['ACTH levels after a dose of dexamethasone', 'The cortisol response after an injection of synthetic ACTH', 'Aldosterone levels after a saline infusion', 'Growth hormone levels after a glucose drink'],
    1,
    'Synthetic ACTH (cosyntropin) is given and [[lab.cortisol|cortisol]] measured afterwards; a poor rise shows the adrenal cortex cannot respond ([[proc.acth-stimulation-test]]). In recent-onset pituitary failure the adrenals may still respond, so a normal result does not exclude every case.',
    ['proc.acth-stimulation-test', 'lab.cortisol', 'cond.adrenal-insufficiency'], [AI_ES, TIETZ],
  ),
  q(
    'dexamethasone-suppresses-normal-cortisol', ADR, 'interpretation', 2,
    'A person without Cushing syndrome takes low-dose dexamethasone late at night. What happens to their cortisol the next morning?',
    ['It is high, because dexamethasone is measured as cortisol', 'It is unchanged, because dexamethasone acts only on the adrenals', 'ACTH rises and cortisol is high', 'It is suppressed (low), because dexamethasone switches off ACTH'],
    3,
    'Dexamethasone acts on the pituitary like cortisol and suppresses ACTH, so morning cortisol is low in a normal person. Failure to suppress supports [[cond.cushing-syndrome]] ([[proc.dexamethasone-suppression-test]]); dexamethasone is not detected by most cortisol assays.',
    ['proc.dexamethasone-suppression-test', 'cond.cushing-syndrome', 'phys.hormone-feedback'], [CUSHING_ES],
  ),
  q(
    'cushing-discriminating-features', ADR, 'interpretation', 3,
    'Which features best help separate Cushing syndrome from common obesity?',
    ['Weight gain and a round face', 'Acne and oily skin', 'Easy bruising, wide purple stretch marks and weakness of the thigh and shoulder muscles', 'Raised blood pressure alone'],
    2,
    'Weight gain, a round face and high blood pressure are common in [[cond.obesity]] too; easy bruising, wide purple striae and proximal muscle weakness are more specific [[find.cushingoid-features]]. Testing is reserved for people whose features point to [[cond.cushing-syndrome]].',
    ['find.cushingoid-features', 'cond.cushing-syndrome', 'cond.obesity'], [CUSHING_ES],
  ),
  q(
    'aldosteronism-suppressed-renin', ADR, 'interpretation', 2,
    'An adult has hypertension and a low potassium without taking diuretics. Which hormone pattern suggests primary aldosteronism?',
    ['High renin and high aldosterone', 'Low renin and low aldosterone', 'High aldosterone with suppressed renin', 'Low aldosterone with high renin'],
    2,
    'In [[cond.primary-aldosteronism]] the adrenal makes aldosterone on its own, and the salt and fluid retention switch renin off. Many patients have a normal potassium, so [[cond.hypokalemia|low potassium]] is a clue, not a requirement.',
    ['cond.primary-aldosteronism', 'cond.hypokalemia', 'anat.adrenal-cortex'], [ALDO_ES],
  ),
  q(
    'pheochromocytoma-alpha-before-beta', ADR, 'safety', 3,
    'Before surgery for a pheochromocytoma, why is alpha-blockade started before any beta-blocker?',
    ['A beta-blocker alone leaves alpha-mediated vasoconstriction unopposed and can provoke a hypertensive crisis', 'Beta-blockers stop the adrenal medulla from being seen on scans', 'Alpha-blockers lower blood glucose, which the tumor raises', 'Beta-blockers are only effective once the tumor has been removed'],
    0,
    'Catecholamines from the tumor act on both alpha and beta receptors ([[phys.adrenal-catecholamines]]). Blocking beta-2 vasodilation alone leaves alpha vasoconstriction unopposed, so blood pressure can surge; beta-blockade is added only after alpha-blockade to control heart rate ([[cond.pheochromocytoma]]).',
    ['cond.pheochromocytoma', 'phys.adrenal-catecholamines', 'anat.adrenal-medulla'], [PHEO_ES],
  ),
  q(
    'fludrocortisone-replaces-aldosterone', ADR, 'recall', 1,
    'Why is fludrocortisone added to hydrocortisone in primary adrenal insufficiency?',
    ['To replace cortisol that hydrocortisone does not cover', 'To prevent osteoporosis from hydrocortisone', 'To replace adrenal androgens', 'To replace aldosterone, which is also lost when the whole cortex fails'],
    3,
    '[[drug.fludrocortisone]] is a mineralocorticoid that replaces aldosterone from the zona glomerulosa of the [[anat.adrenal-cortex|cortex]], restoring salt balance and blood pressure ([[cond.adrenal-insufficiency]]). It is usually not needed in pituitary failure, where aldosterone is preserved.',
    ['drug.fludrocortisone', 'cond.adrenal-insufficiency', 'anat.adrenal-cortex'], [AI_ES],
  ),
  q(
    'steroid-sick-day-vomiting-injection', ADR, 'decision', 2,
    'A person with adrenal insufficiency on daily hydrocortisone has a fever and is vomiting, unable to keep tablets down. What should they do?',
    ['Keep taking the usual tablets and wait for the illness to pass', 'Stop hydrocortisone until the vomiting settles', 'Use their emergency hydrocortisone injection and get urgent medical care', 'Take extra fludrocortisone instead of hydrocortisone'],
    2,
    'Illness raises cortisol needs, and vomiting stops absorption, so the emergency injection is used and help sought straight away ([[proc.sick-day-rules]]). Delay risks [[cond.adrenal-crisis]]; increases for fever without vomiting follow the person’s written plan ([[drug.hydrocortisone]]).',
    ['proc.sick-day-rules', 'drug.hydrocortisone', 'cond.adrenal-crisis'], [AI_ES],
  ),

  // ─── Pituitary and water balance (8) ──────────────────────────────────────
  q(
    'dopamine-antagonist-galactorrhea', PIT, 'interpretation', 2,
    'A non-pregnant woman taking an antipsychotic that blocks dopamine develops milky nipple discharge. What is the mechanism?',
    ['The drug directly stimulates the breast tissue', 'Dopamine normally inhibits prolactin release, so blocking it raises prolactin', 'The drug causes a pituitary adenoma to grow', 'The drug lowers thyroid hormone, which releases milk'],
    1,
    'Prolactin is the one pituitary hormone held mainly under inhibition, by dopamine from the hypothalamus; dopamine-blocking drugs raise it and can cause [[find.galactorrhea]]. Pregnancy, a prolactin-secreting [[cond.pituitary-adenoma|adenoma]] and hypothyroidism are other causes to consider.',
    ['find.galactorrhea', 'cond.pituitary-adenoma', 'anat.hypothalamus'], [OPENSTAX],
  ),
  q(
    'macroadenoma-bitemporal-hemianopia', PIT, 'recall', 1,
    'A large pituitary tumor growing upward presses on the optic chiasm. Which visual field defect is typical?',
    ['Loss of the outer (temporal) half of the field in both eyes', 'Complete blindness in one eye', 'Loss of the same half of the field on one side in both eyes', 'A small central blind spot in one eye'],
    0,
    'The crossing fibers in the chiasm serve the nasal halves of the retinas, which see the temporal fields, so compression causes bitemporal hemianopia ([[anat.pituitary-gland]], [[cond.pituitary-adenoma]]). [[proc.pituitary-mri]] shows the tumor and its relation to the chiasm.',
    ['anat.pituitary-gland', 'cond.pituitary-adenoma', 'proc.pituitary-mri'], [OPENSTAX, HYPOPIT_ES],
  ),
  q(
    'apoplexy-acth-deficiency-threat', PIT, 'decision', 2,
    'A man with a known pituitary adenoma has a sudden severe headache, blurred vision and double vision. Which hormone deficiency is the most immediate threat to life?',
    ['Growth hormone', 'Thyroid-stimulating hormone', 'ACTH, leading to cortisol deficiency', 'Prolactin'],
    2,
    'In [[cond.pituitary-apoplexy]] bleeding into the tumor can abruptly stop ACTH secretion, and the resulting cortisol deficiency can cause shock; glucocorticoids such as [[drug.hydrocortisone]] are given early. Other deficiencies ([[cond.hypopituitarism]]) develop over days to weeks and matter less in the first hours.',
    ['cond.pituitary-apoplexy', 'drug.hydrocortisone', 'cond.hypopituitarism'], [HYPOPIT_ES], ACUTE_ROLES,
  ),
  q(
    'acromegaly-igf1-and-gh-suppression', PIT, 'recall', 3,
    'Which testing sequence is used for suspected acromegaly?',
    ['A single random growth hormone level', 'A pituitary MRI before any blood test', 'A prolactin level alone', 'Serum IGF-1, then failure of growth hormone to suppress during an oral glucose load'],
    3,
    'Growth hormone is released in pulses, so one random value misleads; IGF-1 reflects average growth hormone action ([[phys.growth-hormone]]). In [[cond.acromegaly]] growth hormone fails to fall after glucose ([[proc.oral-glucose-tolerance-test]]), and MRI follows biochemical confirmation.',
    ['cond.acromegaly', 'phys.growth-hormone', 'proc.oral-glucose-tolerance-test'], [ACRO_ES],
  ),
  q(
    'diabetes-insipidus-dilute-urine', PIT, 'interpretation', 2,
    'An adult passes large volumes of urine and drinks constantly. Glucose is normal. Which pattern fits diabetes insipidus?',
    ['Concentrated urine with a low serum sodium', 'Dilute urine with a high-normal or high serum sodium', 'Glucose in the urine with a normal sodium', 'Concentrated urine with a high serum sodium'],
    1,
    'In [[cond.diabetes-insipidus]] the kidney cannot concentrate urine, so [[lab.urine-osmolality]] is low while water loss pushes [[lab.sodium|serum sodium]] up, especially if drinking is limited. Concentrated urine with low sodium is the pattern of [[cond.siadh]].',
    ['cond.diabetes-insipidus', 'lab.urine-osmolality', 'lab.sodium', 'cond.hypernatremia'], [DI_2019, TIETZ],
  ),
  q(
    'water-deprivation-desmopressin-central', PIT, 'interpretation', 3,
    'During a water deprivation test the urine stays dilute, but it concentrates well after desmopressin is given. What does this suggest?',
    ['Primary polydipsia', 'Nephrogenic diabetes insipidus', 'Central diabetes insipidus', 'SIADH'],
    2,
    'The kidney responds to [[drug.desmopressin]], so the problem is missing ADH: central [[cond.diabetes-insipidus]]. A poor response points to a nephrogenic cause ([[proc.water-deprivation-test]]). Some centers now also use copeptin-based tests; practice varies.',
    ['proc.water-deprivation-test', 'drug.desmopressin', 'cond.diabetes-insipidus'], [DI_2019],
  ),
  q(
    'siadh-pattern', PIT, 'interpretation', 2,
    'Which set of findings fits SIADH?',
    ['Low serum sodium and osmolality, inappropriately concentrated urine, and normal volume status', 'Low serum sodium with very dilute urine after drinking large volumes', 'High serum sodium with dilute urine', 'Low serum sodium with signs of dehydration and a low urine sodium'],
    0,
    'In [[cond.siadh]] ADH keeps acting despite low plasma [[lab.osmolality|osmolality]], so urine is concentrated while water retention dilutes the sodium ([[cond.hyponatremia]]). Very dilute urine suggests excess water intake; dehydration with a low urine sodium suggests volume loss.',
    ['cond.siadh', 'cond.hyponatremia', 'lab.osmolality', 'lab.urine-osmolality'], [TIETZ],
  ),
  q(
    'chronic-hyponatremia-slow-correction', PIT, 'safety', 2,
    'Why must chronic low sodium be corrected slowly?',
    ['Fast correction causes immediate hypoglycemia', 'Fast correction always causes fluid overload', 'Sodium cannot be measured accurately when it changes fast', 'Brain cells have adapted, and a rapid rise can cause osmotic demyelination'],
    3,
    'Over days the brain sheds solutes to limit swelling; a rapid rise in sodium then pulls water out of brain cells and can cause permanent damage (osmotic demyelination) ([[cond.hyponatremia]]). Limits on the rate of rise follow local protocol; severe symptoms still need prompt treatment ([[cond.siadh]]).',
    ['cond.hyponatremia', 'cond.siadh', 'lab.sodium'], [TIETZ], HOSPITAL_ROLES,
  ),

  // ─── Calcium and parathyroid (5) ──────────────────────────────────────────
  q(
    'pth-activates-vitamin-d', CA, 'recall', 2,
    'Which of these is an action of parathyroid hormone (PTH)?',
    ['It reduces calcium reabsorption in the kidney', 'It stimulates the kidney to activate vitamin D', 'It increases phosphate reabsorption in the kidney', 'It inhibits bone resorption by osteoclasts'],
    1,
    'PTH raises blood calcium by releasing it from bone, holding it back in the kidney and stimulating renal activation of vitamin D, which increases gut absorption ([[phys.calcium-homeostasis]]). It makes the kidney excrete more phosphate, the opposite of the third option.',
    ['phys.calcium-homeostasis', 'anat.parathyroid-glands'], [OPENSTAX],
  ),
  q(
    'commonest-causes-hypercalcemia', CA, 'recall', 1,
    'Which two causes account for most cases of high calcium in adults?',
    ['Vitamin D toxicity and sarcoidosis', 'Thiazide diuretics and lithium', 'Primary hyperparathyroidism and cancer', 'Immobilization and milk–alkali syndrome'],
    2,
    'Primary [[cond.hyperparathyroidism]] is the commonest cause in outpatients and cancer in hospital patients ([[cond.hypercalcemia]]). The PTH level separates them: high or inappropriately normal in hyperparathyroidism, suppressed in most cancer-related cases.',
    ['cond.hypercalcemia', 'cond.hyperparathyroidism', 'phys.calcium-homeostasis'], [PTH_2022],
  ),
  q(
    'hypercalcemia-fluids-first', CA, 'decision', 2,
    'A patient with symptomatic hypercalcemia is confused, thirsty and dehydrated. What is the usual first step?',
    ['Intravenous isotonic fluids to restore volume', 'A loop diuretic before any fluid is given', 'A thiazide diuretic to increase calcium excretion', 'Calcium-free oral fluids only, then observe for a day'],
    0,
    'High calcium impairs urine concentration, causing water loss, and dehydration further reduces calcium excretion; restoring volume with intravenous fluids comes first ([[cond.hypercalcemia]]). Thiazides reduce calcium excretion, and loop diuretics have no place before rehydration.',
    ['cond.hypercalcemia', 'lab.calcium'], [PTH_2022], HOSPITAL_ROLES,
  ),
  q(
    'low-albumin-check-ionized-calcium', CA, 'interpretation', 2,
    'A malnourished patient has a low total calcium but no symptoms, and their albumin is very low. What is the best next step?',
    ['Start intravenous calcium straight away', 'Repeat the total calcium every hour', 'Ignore the result, because albumin never affects calcium', 'Measure ionized calcium'],
    3,
    'About 40 percent of blood calcium is bound to proteins, mostly [[lab.albumin|albumin]], so low albumin lowers total [[lab.calcium]] while the active free fraction may be normal. [[lab.ionized-calcium|Ionized calcium]] answers the question directly; correction formulas are less reliable ([[cond.hypocalcemia]]).',
    ['lab.ionized-calcium', 'lab.calcium', 'lab.albumin', 'cond.hypocalcemia'], [TIETZ],
  ),
  q(
    'trousseau-sign-hypocalcemia', CA, 'recall', 1,
    'A blood pressure cuff is inflated above systolic pressure for a few minutes and the patient’s wrist and fingers go into spasm. What does this sign suggest?',
    ['High potassium', 'Low sodium', 'Low calcium (Trousseau sign)', 'High calcium'],
    2,
    'Trousseau sign is carpal spasm during arm ischemia from the cuff and reflects nerve hyperexcitability in [[cond.hypocalcemia]] ([[find.tetany]]). Chvostek sign, twitching of the face when the facial nerve is tapped, is less specific.',
    ['find.tetany', 'cond.hypocalcemia', 'phys.calcium-homeostasis'], [OPENSTAX],
  ),
];

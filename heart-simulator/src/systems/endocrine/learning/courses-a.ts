import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Endocrine courses A: "Foundations: hormones and feedback" (foundation), "Assessing the endocrine patient" (core)
 * and "Common endocrine conditions" (core). The lessons teach from the canonical anatomy, physiology, finding,
 * condition and lab pages and link to them for the detail. Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const ADA = 'src.ada-standards';
const HYPO_ES = 'src.hypoglycemia-es-2023';
const ATA_HYPER = 'src.hyperthyroidism-ata-2016';
const ATA_HYPO = 'src.hypothyroidism-ata-2014';
const ATA_NODULES = 'src.thyroid-nodules-ata-2015';
const AI_ES = 'src.adrenal-insufficiency-es-2016';
const CUSHING_ES = 'src.cushing-es-2008';
const ALDO_ES = 'src.aldosteronism-es-2016';
const PIT_ES = 'src.hypopituitarism-es-2016';
const PTH_2022 = 'src.hyperparathyroidism-2022';
const DI_2019 = 'src.diabetes-insipidus-2019';
const OBESITY = 'src.obesity-aha-2013';
const TIETZ = 'src.tietz';

const FOUND = 'endocrine.course.foundations';
const ASSESS = 'endocrine.course.assessment';
const COMMON = 'endocrine.course.common-conditions';

/** A lesson check question: id '<lessonId>.c<n>' */
const check = (
  lessonId: string,
  n: number,
  topic: string,
  type: Question['type'],
  difficulty: Question['difficulty'],
  stem: string,
  options: string[],
  answer: number,
  explanation: string,
  refs: string[],
  sources: string[],
): Question => ({ id: `${lessonId}.c${n}`, topic, type, stem, options, answer, explanation, refs, difficulty, sources });

const L_HORMONES = `${FOUND}.hormones-and-receptors`;
const L_FEEDBACK = `${FOUND}.feedback-and-rhythms`;
const L_PITUITARY = `${FOUND}.hypothalamus-and-pituitary`;
const L_THYROID = `${FOUND}.thyroid-and-parathyroids`;
const L_ADRENAL = `${FOUND}.adrenal-glands`;
const L_ISLETS = `${FOUND}.islets-and-adipose`;

const L_SYMPTOMS = `${ASSESS}.symptoms`;
const L_EXAM = `${ASSESS}.examination`;
const L_GLUCOSE = `${ASSESS}.blood-glucose`;
const L_TFT = `${ASSESS}.thyroid-function-tests`;
const L_CORTISOL = `${ASSESS}.cortisol-and-dynamic-tests`;
const L_SODIUM = `${ASSESS}.sodium-osmolality-calcium`;

const L_T1 = `${COMMON}.type-1-diabetes`;
const L_T2 = `${COMMON}.type-2-diabetes`;
const L_HYPO = `${COMMON}.hypothyroidism`;
const L_HYPER = `${COMMON}.hyperthyroidism-and-graves`;
const L_NODULES = `${COMMON}.thyroid-nodules`;
const L_CALCIUM = `${COMMON}.calcium-disorders`;

export const PART: ModuleCourse[] = [
  // ─── Course 1: Foundations: hormones and feedback ─────────────────────────
  {
    id: FOUND,
    system: 'endocrine',
    title: 'Foundations: hormones and feedback',
    summary:
      'Learn what hormones are, how they reach and act on their targets, and how feedback keeps them in balance. Then meet each gland in turn: hypothalamus and pituitary, thyroid and parathyroids, adrenals, pancreatic islets and fat.',
    audience:
      'Everyone, including general learners with no clinical background. No prior physiology is assumed; terms are explained as they appear.',
    level: 'foundation',
    prerequisites: [],
    sources: [OPENSTAX],
    review: 'draft',
    lessons: [
      // 1 ─ hormones and receptors
      {
        id: L_HORMONES,
        title: 'What hormones are and how they act',
        objectives: [
          'Define a hormone and contrast endocrine signalling with nerve signalling.',
          'Distinguish water-soluble from fat-soluble hormones by how they travel and where their receptors are.',
          'Explain why only the free, unbound fraction of a hormone acts on cells.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Messages in the blood',
            body: [
              'A hormone is a chemical messenger released by a gland into the blood that acts on distant target cells. The [[anat.endocrine-system-overview|endocrine glands]] have no ducts: they secrete straight into the circulation.',
              'Nerves send fast, point-to-point signals that last milliseconds. Hormones reach almost every cell, but only cells with the matching receptor respond, and the effect usually builds over minutes to days.',
              'The two systems work together. The [[anat.hypothalamus|hypothalamus]] is part of the brain yet releases hormones, and the [[anat.adrenal-medulla|adrenal medulla]] is in effect a sympathetic ganglion that secretes into the blood.',
            ],
          },
          {
            title: 'Three chemical families',
            body: [
              'Peptide and protein hormones (insulin, glucagon, antidiuretic hormone, growth hormone) are water-soluble. They dissolve in plasma, are stored in granules and released on demand.',
              'Steroid hormones (cortisol, aldosterone, estrogen, testosterone) are made from cholesterol. They are fat-soluble, are made when needed rather than stored, and travel mostly bound to carrier proteins.',
              'Amine hormones are built from amino acids. Catecholamines (epinephrine, norepinephrine) behave like peptides; thyroid hormones behave like steroids. [[phys.hormone-classes-and-receptors|Hormone classes and receptors]] has the full comparison.',
            ],
          },
          {
            title: 'Where the receptor sits',
            body: [
              'A water-soluble hormone cannot cross the cell membrane, so its receptor sits on the surface. Binding switches on second messengers inside the cell, which act within seconds to minutes; [[phys.insulin-action|insulin action]] is the classic example.',
              'A fat-soluble hormone crosses the membrane and binds a receptor inside the cell, often in the nucleus, which changes which genes are read. Effects take hours to appear and outlast the hormone itself.',
              'Analogy: a peptide hormone rings the doorbell and a messenger runs inside; a steroid hormone walks in and rewrites the instructions on the desk.',
            ],
          },
          {
            title: 'Bound and free hormone',
            body: [
              'Most thyroid hormone and cortisol in the blood is bound to carrier proteins. Only the small free fraction can enter cells and act; the bound pool is a reservoir.',
              'This is why laboratories usually report [[lab.free-t4|free T4]] rather than total T4: changes in carrier proteins (in pregnancy, or with estrogen) alter the total without changing thyroid status.',
              'Misconception: "a high total hormone level always means too much hormone action." It may only mean more carrier protein. The free level and the clinical picture decide.',
            ],
          },
        ],
        checks: [
          check(L_HORMONES, 1, 'Hormone basics', 'recall', 1,
            'Which feature best distinguishes a steroid hormone such as cortisol from a peptide hormone such as insulin?',
            [
              'It is stored in large amounts in secretory granules',
              'It is fat-soluble, travels mostly bound to carrier proteins and acts on receptors inside the cell',
              'It acts only on cells next to the gland that made it',
              'It works within milliseconds through electrical signals',
            ],
            1,
            'Steroids are made from cholesterol, cross membranes and bind intracellular receptors that change gene expression. Storage in granules is a feature of peptide hormones, not steroids.',
            ['phys.hormone-classes-and-receptors', 'anat.adrenal-cortex'], [OPENSTAX]),
          check(L_HORMONES, 2, 'Hormone basics', 'interpretation', 2,
            'A pregnant woman has a raised total T4 but a normal free T4 and normal TSH. What is the most likely explanation?',
            [
              'She has an overactive thyroid and needs treatment',
              'Her pituitary gland is failing',
              'Pregnancy has raised the level of thyroid-binding protein, increasing bound hormone without changing the active free fraction',
              'The sample was taken at the wrong time of day',
            ],
            2,
            'Only free hormone acts on cells, and estrogen in pregnancy raises binding protein. A normal free T4 and TSH argue against true overactivity of the thyroid.',
            ['lab.free-t4', 'lab.tsh', 'phys.thyroid-hormone-physiology'], [OPENSTAX, ATA_HYPER]),
          check(L_HORMONES, 3, 'Hormone basics', 'recall', 1,
            'Why does a hormone released into the whole circulation affect only some tissues?',
            [
              'Only cells with a receptor for that hormone respond to it',
              'Hormones are destroyed before they reach most tissues',
              'Each hormone travels in its own dedicated blood vessel',
              'Hormones act only on the organ that made them',
            ],
            0,
            'Specificity comes from receptors: a target cell is simply a cell that carries the matching receptor. The portal system of the pituitary is a special local route, not the general rule.',
            ['phys.hormone-classes-and-receptors', 'anat.endocrine-system-overview'], [OPENSTAX]),
        ],
        summary: [
          'Hormones are blood-borne messengers; a cell responds only if it carries the matching receptor.',
          'Water-soluble hormones act on surface receptors quickly; fat-soluble hormones act on internal receptors more slowly.',
          'Only the free fraction of a bound hormone is active, so free levels are usually the ones measured.',
        ],
      },

      // 2 ─ feedback and rhythms
      {
        id: L_FEEDBACK,
        title: 'Feedback loops and rhythms',
        objectives: [
          'Explain negative feedback using the thyroid axis as the example.',
          'Predict how a fault at the gland or at the pituitary changes the stimulating hormone and the end hormone.',
          'Explain why the time of day matters when cortisol and some other hormones are measured.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'The thermostat',
            body: [
              'Most hormone levels are held steady by [[phys.hormone-feedback|negative feedback]]: the end product of a pathway switches off its own production. A home thermostat works the same way, turning the heating off when the room is warm.',
              'Many axes have three tiers. The [[anat.hypothalamus|hypothalamus]] releases a hormone that drives the [[anat.pituitary-gland|pituitary]], which releases a hormone that drives the target gland. The target-gland hormone then damps both upper tiers.',
              'Thyroid example: TRH from the hypothalamus drives TSH from the pituitary, which drives thyroxine (T4) from the [[anat.thyroid-gland|thyroid]]. Rising T4 lowers TRH and TSH ([[phys.thyroid-hormone-physiology|thyroid hormone physiology]]).',
            ],
          },
          {
            title: 'Reading a broken loop',
            body: [
              'If the target gland fails, the end hormone falls and the pituitary, released from feedback, drives harder: [[lab.tsh|TSH]] rises while [[lab.free-t4|free T4]] falls. This is primary [[cond.hypothyroidism|hypothyroidism]].',
              'If the pituitary fails, both fall together: low TSH with low free T4, as in [[cond.hypopituitarism|hypopituitarism]].',
              'If the gland makes hormone on its own, as in [[cond.graves-disease|Graves disease]], the end hormone rises and the pituitary hormone is suppressed.',
              'The rule: the stimulating hormone and the end hormone move in opposite directions when the gland is the problem, and in the same direction when the controller is the problem.',
            ],
          },
          {
            title: 'Positive feedback, the exception',
            body: [
              'Positive feedback amplifies a change instead of correcting it. It is rare and always ends with an event that breaks the loop.',
              'Examples: rising estrogen triggering the surge of luteinising hormone before ovulation ([[phys.menstrual-cycle|menstrual cycle]]), and oxytocin strengthening contractions during labour until delivery.',
            ],
          },
          {
            title: 'Rhythms and pulses',
            body: [
              'Many hormones follow a daily rhythm. Cortisol is highest around waking and lowest around midnight ([[phys.circadian-hormone-rhythms|circadian rhythms]]); growth hormone is released in pulses, mostly in deep sleep.',
              'This shapes testing. A single [[lab.cortisol|cortisol]] level means little without the time it was drawn: a morning value is used to look for deficiency, and a late-night value to look for excess.',
              'Night-shift work, jet lag and critical illness can disturb these rhythms and make single results harder to interpret.',
              'Misconception: "a normal hormone level rules out a problem." A normal level can be inappropriate, for example a normal TSH when free T4 is clearly low points to the pituitary.',
            ],
          },
        ],
        activity: {
          id: 'tool.thyroid-axis-lab',
          prompt:
            'Select primary hypothyroidism, then pituitary failure. Before revealing each answer, predict the direction of TSH and free T4, and check that your predictions follow the opposite-versus-same-direction rule.',
        },
        checks: [
          check(L_FEEDBACK, 1, 'Feedback', 'interpretation', 2,
            'Free T4 is low. Which TSH result points to the pituitary, rather than the thyroid, as the site of the problem?',
            [
              'A markedly raised TSH',
              'A mildly raised TSH',
              'A raised TSH that falls after a meal',
              'A low or inappropriately normal TSH',
            ],
            3,
            'A failing thyroid releases the pituitary from feedback, so TSH should rise. A low or normal TSH despite low free T4 means the pituitary is not responding, which suggests central (pituitary or hypothalamic) disease.',
            ['phys.hormone-feedback', 'cond.hypopituitarism', 'lab.tsh'], [OPENSTAX, PIT_ES]),
          check(L_FEEDBACK, 2, 'Feedback', 'recall', 1,
            'Which of these is an example of positive feedback?',
            [
              'The surge of luteinising hormone triggered by rising estrogen before ovulation',
              'Cortisol lowering the release of ACTH',
              'Rising blood glucose increasing insulin release, which lowers glucose',
              'Thyroxine lowering the release of TSH',
            ],
            0,
            'In positive feedback the response amplifies the stimulus until an event ends it. Insulin lowering glucose is negative feedback: the response opposes the original change.',
            ['phys.hormone-feedback', 'phys.menstrual-cycle'], [OPENSTAX]),
          check(L_FEEDBACK, 3, 'Rhythms', 'decision', 2,
            'A clinician wants to know whether a patient makes enough cortisol. Why does the time the blood is drawn matter?',
            [
              'Cortisol is destroyed quickly in samples taken in the afternoon',
              'Cortisol follows a daily rhythm, highest around waking, so a morning sample is the usual starting point for suspected deficiency',
              'Cortisol is released only during meals',
              'The time does not matter because cortisol levels are constant',
            ],
            1,
            'Cortisol peaks around waking and falls through the day, so a low afternoon value can be normal. Interpretation also depends on the assay, steroid medicines and binding proteins.',
            ['phys.circadian-hormone-rhythms', 'lab.cortisol', 'phys.hpa-axis'], [OPENSTAX, AI_ES]),
        ],
        summary: [
          'Negative feedback holds hormone levels steady; the end hormone damps its own controllers.',
          'Gland failure: controller and end hormone move in opposite directions. Controller failure: they move together.',
          'Many hormones follow daily rhythms, so the time of a sample is part of the result.',
        ],
      },

      // 3 ─ hypothalamus and pituitary
      {
        id: L_PITUITARY,
        title: 'The hypothalamus and pituitary',
        objectives: [
          'Name the hormones of the anterior and posterior pituitary and what each controls.',
          'Explain how the hypothalamus controls the two lobes in different ways.',
          'Relate the position of the pituitary to the visual and hormonal effects of a growing tumor.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'A small gland in a bony cup',
            body: [
              'The [[anat.pituitary-gland|pituitary]] is about the size of a pea and sits in a hollow of the skull base (the sella turcica), hanging from the [[anat.hypothalamus|hypothalamus]] by a stalk.',
              'Just above it the optic nerves cross (the optic chiasm). A tumor growing upward presses on the crossing fibres that serve the outer half of each visual field: [[cond.pituitary-adenoma|pituitary adenomas]] classically cause loss of peripheral vision on both sides.',
              'The hypothalamus links the brain to the endocrine system. It senses temperature, osmolality, stress, light and nutrient signals and turns them into hormone output.',
            ],
          },
          {
            title: 'The anterior pituitary: six hormones',
            body: [
              'The anterior lobe is true gland tissue. It makes thyroid-stimulating hormone (TSH), adrenocorticotropic hormone (ACTH), luteinising and follicle-stimulating hormones (LH, FSH), growth hormone and prolactin.',
              'Hypothalamic releasing hormones reach it through the [[anat.hypophyseal-portal-system|hypophyseal portal system]], a short private set of veins that delivers them at high concentration before they dilute in the general circulation.',
              'Prolactin is the odd one out: it is held back mainly by dopamine from the hypothalamus. Damage to the stalk, or drugs that block dopamine, can raise prolactin and cause [[find.galactorrhea|galactorrhea]].',
              'Growth hormone acts largely through IGF-1 made in the liver ([[phys.growth-hormone|growth hormone and IGF-1]]); excess in adults causes [[cond.acromegaly|acromegaly]].',
            ],
          },
          {
            title: 'The posterior pituitary: a storage site',
            body: [
              'The posterior lobe is an extension of the brain. Antidiuretic hormone (ADH, vasopressin) and oxytocin are made in hypothalamic nerve cells and travel down their axons to be stored and released here.',
              'ADH makes the kidney keep water ([[phys.water-balance|water balance]]). Too little causes [[cond.diabetes-insipidus|diabetes insipidus]], with large volumes of dilute urine; too much causes [[cond.siadh|inappropriate antidiuresis]] and a low sodium.',
              'Oxytocin contracts the uterus in labour and ejects milk during breastfeeding.',
            ],
          },
          {
            title: 'When the pituitary fails or overacts',
            body: [
              'A tumor can cause trouble in three ways: pressure on nearby structures (headache, visual loss), too much of one hormone, or loss of the others as normal tissue is squeezed ([[cond.hypopituitarism|hypopituitarism]]).',
              'Loss of ACTH is the dangerous one, because it removes the cortisol needed to survive illness. Sudden bleeding into a tumor, [[cond.pituitary-apoplexy|pituitary apoplexy]], can cause a thunderclap headache, visual loss and cortisol deficiency together.',
              'Misconception: "the pituitary runs everything on its own." It follows hypothalamic orders and feedback from the target glands, which is why stalk damage and brain injury can disturb it.',
            ],
          },
        ],
        checks: [
          check(L_PITUITARY, 1, 'Pituitary', 'recall', 1,
            'Where is antidiuretic hormone (ADH) made?',
            [
              'In the anterior pituitary',
              'In the adrenal cortex',
              'In nerve cells of the hypothalamus, then stored in and released from the posterior pituitary',
              'In the kidney',
            ],
            2,
            'ADH and oxytocin are made in hypothalamic neurons and carried down their axons to the posterior lobe. The kidney is ADH\'s main target, not its source.',
            ['anat.pituitary-gland', 'anat.hypothalamus', 'phys.water-balance'], [OPENSTAX, DI_2019]),
          check(L_PITUITARY, 2, 'Pituitary', 'interpretation', 2,
            'A 45-year-old reports bumping into door frames on both sides and a gradually worsening headache. Which lesion best explains this?',
            [
              'A pituitary tumor pressing upward on the optic chiasm',
              'A nodule in the thyroid gland',
              'A tumor of the adrenal medulla',
              'A small growth in one parathyroid gland',
            ],
            0,
            'The optic chiasm lies just above the pituitary; pressure on its crossing fibres removes the outer field of both eyes. The other glands are far from the visual pathway.',
            ['cond.pituitary-adenoma', 'anat.pituitary-gland', 'proc.pituitary-mri'], [OPENSTAX, PIT_ES]),
          check(L_PITUITARY, 3, 'Pituitary', 'safety', 2,
            'A patient with a large pituitary tumor may have lost several pituitary hormones. Which loss is the most immediately dangerous?',
            [
              'Loss of luteinising hormone',
              'Loss of growth hormone',
              'Loss of prolactin',
              'Loss of ACTH, and with it cortisol',
            ],
            3,
            'Without ACTH the adrenals make too little cortisol, and an illness or operation can then precipitate a life-threatening crisis. Gonadal and growth hormone deficiency matter but are not immediately dangerous.',
            ['cond.hypopituitarism', 'cond.adrenal-crisis', 'phys.hpa-axis'], [PIT_ES]),
        ],
        summary: [
          'The anterior pituitary makes TSH, ACTH, LH, FSH, growth hormone and prolactin under hypothalamic control via the portal system.',
          'The posterior pituitary stores and releases ADH and oxytocin, which are made in the hypothalamus.',
          'Pituitary tumors cause pressure effects, hormone excess or hormone loss; loss of ACTH is the dangerous one.',
        ],
      },

      // 4 ─ thyroid and parathyroids
      {
        id: L_THYROID,
        title: 'The thyroid and parathyroids',
        objectives: [
          'Describe the position of the thyroid and parathyroid glands and the structures near them.',
          'Explain how the thyroid follicle makes T4 and T3 and why iodine is needed.',
          'Explain how parathyroid hormone and vitamin D keep blood calcium steady.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'In the front of the neck',
            body: [
              'The [[anat.thyroid-gland|thyroid]] is a butterfly-shaped gland wrapped around the front of the [[anat.trachea|trachea]], below the larynx. It moves up when the person swallows, which helps tell a thyroid swelling from other neck lumps.',
              'Behind it lie four small [[anat.parathyroid-glands|parathyroid glands]], each about the size of a grain of rice, and the recurrent laryngeal nerves that move the vocal folds.',
              'That closeness explains two risks of [[proc.thyroidectomy|thyroid surgery]]: a hoarse voice if a nerve is injured, and a low calcium if the parathyroids are bruised or removed.',
            ],
          },
          {
            title: 'Making thyroid hormone',
            body: [
              'The gland is built of hollow spheres, the [[anat.thyroid-follicle|thyroid follicles]], filled with a protein store called colloid. Follicle cells trap iodide from the blood and attach it to that protein.',
              'Under TSH the cells release mainly T4 (thyroxine) and a smaller amount of T3. T4 is converted to the more active T3 in tissues ([[phys.thyroid-hormone-physiology|thyroid hormone physiology]]).',
              'Thyroid hormone sets the metabolic rate of almost every tissue: heat production, heart rate, gut speed, thinking speed and growth in children.',
              'Iodine deficiency is the commonest cause of [[find.goiter|goiter]] worldwide: the gland enlarges under constant TSH drive as it tries to keep up.',
            ],
          },
          {
            title: 'The calcium keepers',
            body: [
              'The parathyroids sense blood calcium directly. When it falls they release parathyroid hormone (PTH), which pulls calcium from bone, keeps it in the kidney and activates vitamin D ([[phys.calcium-homeostasis|calcium homeostasis]]).',
              'Active vitamin D increases calcium absorption from the gut. The skin makes the starting molecule in sunlight ([[phys.vitamin-d-synthesis|vitamin D synthesis]]), and the liver and kidney activate it.',
              'Calcitonin from the thyroid\'s C cells lowers calcium in experiments but has little role in adult calcium balance.',
              'Too much PTH ([[cond.hyperparathyroidism|hyperparathyroidism]]) raises calcium; too little lowers it and can cause [[find.tetany|tetany]].',
            ],
          },
          {
            title: 'Common misunderstandings',
            body: [
              'Misconception: "the parathyroids are part of the thyroid." They sit behind it but are separate glands with a separate job.',
              'Misconception: "a goiter means an overactive thyroid." A goiter describes size only; the gland can be underactive, normal or overactive.',
              'Misconception: "T4 is the active hormone." T4 is largely a pro-hormone; most of its effect comes after conversion to T3 inside cells.',
            ],
          },
        ],
        activity: {
          id: 'tool.body-atlas',
          prompt:
            'Open the neck in the body atlas. Find the thyroid, the trachea it wraps around and the larynx above it, and note how close the thyroid lies to the structures a surgeon must protect.',
        },
        checks: [
          check(L_THYROID, 1, 'Thyroid and parathyroids', 'safety', 2,
            'The day after a total thyroidectomy, a patient reports tingling around the mouth and in the fingers. What is the most likely cause?',
            [
              'Injury to the recurrent laryngeal nerve',
              'A low blood calcium after injury to the parathyroid glands',
              'Too much thyroid hormone released during surgery',
              'An allergic reaction to the anesthetic',
            ],
            1,
            'The parathyroids lie behind the thyroid and can be bruised or removed, so PTH and calcium fall. Nerve injury causes a hoarse voice, not tingling.',
            ['proc.thyroidectomy', 'cond.hypocalcemia', 'find.tetany'], [OPENSTAX, ATA_NODULES]),
          check(L_THYROID, 2, 'Thyroid and parathyroids', 'recall', 1,
            'What does the thyroid need from the diet to make its hormones?',
            [
              'Calcium',
              'Iron',
              'Iodine',
              'Vitamin D',
            ],
            2,
            'Iodine is built into T4 and T3. Lack of it is the main cause of goiter worldwide; calcium and vitamin D concern the parathyroids instead.',
            ['anat.thyroid-follicle', 'phys.thyroid-hormone-physiology', 'find.goiter'], [OPENSTAX]),
          check(L_THYROID, 3, 'Thyroid and parathyroids', 'interpretation', 2,
            'Blood calcium falls slightly. Which response restores it?',
            [
              'More PTH, which releases calcium from bone, keeps it in the kidney and activates vitamin D',
              'More calcitonin, which releases calcium from bone',
              'Less vitamin D, so the gut absorbs more calcium',
              'More thyroxine, which raises calcium directly',
            ],
            0,
            'PTH is the main defender of blood calcium and works through bone, kidney and vitamin D. Calcitonin lowers calcium and has a minor role in adults.',
            ['phys.calcium-homeostasis', 'anat.parathyroid-glands', 'lab.calcium'], [OPENSTAX]),
        ],
        summary: [
          'The thyroid wraps the trachea; the parathyroids and the recurrent laryngeal nerves lie close behind it.',
          'Follicles trap iodine to make T4, which tissues convert to the more active T3.',
          'PTH and vitamin D raise blood calcium through bone, kidney and gut.',
        ],
      },

      // 5 ─ adrenal glands
      {
        id: L_ADRENAL,
        title: 'The adrenal glands',
        objectives: [
          'Name the three zones of the adrenal cortex and the hormone each makes.',
          'Explain what cortisol does and why it is essential during illness.',
          'Distinguish the cortex from the medulla and relate each to a disease of excess.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Two glands in one',
            body: [
              'The [[anat.adrenal-glands|adrenal glands]] sit on top of the kidneys. Each has an outer [[anat.adrenal-cortex|cortex]] that makes steroids and an inner [[anat.adrenal-medulla|medulla]] that makes catecholamines.',
              'They come from different embryonic tissue and are controlled differently: the cortex mainly by hormones, the medulla by sympathetic nerves.',
            ],
          },
          {
            title: 'The cortex: salt, sugar and sex steroids',
            body: [
              'Outer zone (glomerulosa): aldosterone, which makes the kidney keep sodium and lose potassium. It is driven mostly by the [[phys.raas|renin–angiotensin system]] and by potassium, not by ACTH.',
              'Middle zone (fasciculata): cortisol, under ACTH from the pituitary ([[phys.hpa-axis|the HPA axis]]).',
              'Inner zone (reticularis): weak androgens, which matter most in women and before puberty.',
              'A memory aid: "salt, sugar, sex", deeper you go, the sweeter it gets.',
            ],
          },
          {
            title: 'Cortisol, the stress hormone',
            body: [
              'Cortisol raises glucose by making the liver produce it, breaks down protein and fat for fuel, keeps blood vessels responsive to catecholamines and restrains inflammation.',
              'Illness, injury and surgery raise cortisol demand. Without enough, blood pressure and glucose can fall and the person can collapse: [[cond.adrenal-crisis|adrenal crisis]].',
              'Steroid medicines (prednisolone, dexamethasone) act like cortisol and switch off ACTH by feedback. After weeks of use the person\'s own adrenals may be unable to respond for a while, so stopping suddenly is dangerous ([[cond.adrenal-insufficiency|adrenal insufficiency]]).',
              'Too much cortisol, most often from steroid medicines, causes [[cond.cushing-syndrome|Cushing syndrome]].',
            ],
          },
          {
            title: 'The medulla: fight or flight',
            body: [
              'The medulla releases mostly epinephrine with some norepinephrine when the sympathetic nervous system fires ([[phys.adrenal-catecholamines|adrenal catecholamines]]): heart rate, blood pressure and glucose rise.',
              'A tumor of the medulla, [[cond.pheochromocytoma|pheochromocytoma]], releases catecholamines in bursts: episodes of headache, sweating, palpitations and high blood pressure.',
              'Misconception: "you cannot live without the adrenal medulla." You can; the sympathetic nerves cover its job. You cannot live without cortisol unless it is replaced.',
            ],
          },
        ],
        checks: [
          check(L_ADRENAL, 1, 'Adrenal glands', 'recall', 1,
            'Which hormone is mainly controlled by the renin–angiotensin system and potassium rather than by ACTH?',
            [
              'Cortisol',
              'Adrenal androgens',
              'Epinephrine',
              'Aldosterone',
            ],
            3,
            'Aldosterone from the outer zone responds mainly to angiotensin II and potassium. This is why aldosterone is usually preserved when the pituitary fails, but lost when the adrenal itself fails.',
            ['anat.adrenal-cortex', 'phys.raas', 'cond.primary-aldosteronism'], [OPENSTAX, ALDO_ES]),
          check(L_ADRENAL, 2, 'Adrenal glands', 'safety', 2,
            'A patient who has taken prednisolone daily for several months stops it abruptly because they feel better. Why is this risky?',
            [
              'The adrenals, suppressed by the medicine, may not make enough cortisol, especially during illness',
              'Stopping causes an immediate excess of aldosterone',
              'The thyroid gland stops working',
              'There is no risk once symptoms have settled',
            ],
            0,
            'Long-term steroid medicine suppresses ACTH and the adrenals cannot respond at once. Tapering under medical advice gives the axis time to recover; sudden withdrawal can precipitate adrenal insufficiency or crisis.',
            ['cond.adrenal-insufficiency', 'phys.hpa-axis', 'proc.sick-day-rules'], [AI_ES]),
          check(L_ADRENAL, 3, 'Adrenal glands', 'interpretation', 2,
            'Episodes of pounding headache, sweating, palpitations and very high blood pressure that come and go suggest excess of which hormones?',
            [
              'Cortisol',
              'Thyroid hormone',
              'Catecholamines from the adrenal medulla',
              'Aldosterone',
            ],
            2,
            'Episodic catecholamine release is the hallmark of pheochromocytoma. Cortisol and aldosterone excess cause sustained, not episodic, problems.',
            ['cond.pheochromocytoma', 'phys.adrenal-catecholamines', 'anat.adrenal-medulla'], [OPENSTAX, 'src.pheochromocytoma-es-2014']),
        ],
        summary: [
          'The cortex makes aldosterone, cortisol and adrenal androgens; the medulla makes epinephrine and norepinephrine.',
          'Cortisol is essential in illness; long-term steroid medicines suppress the axis, so they are never stopped abruptly.',
          'Excess of each product has its own disease: primary aldosteronism, Cushing syndrome, pheochromocytoma.',
        ],
      },

      // 6 ─ islets and adipose
      {
        id: L_ISLETS,
        title: 'The pancreatic islets and adipose tissue',
        objectives: [
          'Name the islet cell types and the hormones they release.',
          'Explain how insulin and glucagon keep glucose within a narrow range in fed and fasting states.',
          'Describe adipose tissue as an endocrine organ and its link to insulin resistance.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Islands in the pancreas',
            body: [
              'Most of the [[anat.pancreas|pancreas]] makes digestive enzymes. Scattered through it are the [[anat.pancreatic-islets|pancreatic islets]], clusters of hormone-making cells that form only a small fraction of its mass.',
              'Beta cells make insulin; alpha cells make glucagon; delta cells make somatostatin, which damps both locally.',
            ],
          },
          {
            title: 'Fed and fasting',
            body: [
              'After a meal glucose rises and beta cells release insulin. Insulin moves glucose into muscle and fat, makes the liver store it as glycogen and stops fat breakdown ([[phys.insulin-action|insulin action]]).',
              'Between meals and overnight insulin falls and glucagon rises. The liver releases glucose from glycogen and then makes new glucose ([[phys.glucose-homeostasis|glucose homeostasis]]).',
              'Epinephrine, cortisol and growth hormone also raise glucose ([[phys.counterregulatory-hormones|the counterregulatory hormones]]); they are the body\'s defence against [[cond.hypoglycemia|low glucose]].',
              'With prolonged fasting and very low insulin, fat is burned and the liver makes ketones as fuel for the brain ([[phys.ketogenesis|ketogenesis]]). With no insulin at all, ketones build up unchecked: [[cond.diabetic-ketoacidosis|diabetic ketoacidosis]].',
            ],
          },
          {
            title: 'Fat is a gland',
            body: [
              '[[anat.adipose-tissue|Adipose tissue]] stores energy and also releases hormones. Leptin signals the size of fat stores to the hypothalamus and reduces appetite ([[phys.appetite-regulation|appetite regulation]]).',
              'Fat also converts androgens to estrogen and releases inflammatory signals. Fat stored around the abdominal organs is linked more closely with insulin resistance than fat under the skin.',
              'In [[cond.obesity|obesity]] leptin is high but the brain responds less to it, one reason weight loss is hard to maintain.',
            ],
          },
          {
            title: 'When the system fails',
            body: [
              'No insulin (beta cells destroyed): [[cond.type-1-diabetes|type 1 diabetes]]. Insulin present but working poorly, plus beta cells that cannot keep up: [[cond.type-2-diabetes|type 2 diabetes]].',
              'Misconception: "insulin is needed for the brain to take up glucose." The brain takes up glucose without insulin; muscle and fat need insulin, which is why the brain is the first organ to suffer when glucose falls.',
            ],
          },
        ],
        activity: {
          id: 'tool.glucose-insulin-lab',
          prompt:
            'Run a normal day with three meals and an overnight fast. Watch insulin rise after each meal and glucagon rise overnight, then switch to absent insulin secretion and describe what changes.',
        },
        checks: [
          check(L_ISLETS, 1, 'Islets and fat', 'recall', 1,
            'Which cells of the pancreatic islets make insulin?',
            [
              'Alpha cells',
              'Delta cells',
              'Acinar cells',
              'Beta cells',
            ],
            3,
            'Beta cells make insulin, alpha cells glucagon and delta cells somatostatin. Acinar cells make digestive enzymes, not hormones.',
            ['anat.pancreatic-islets', 'phys.insulin-action'], [OPENSTAX]),
          check(L_ISLETS, 2, 'Islets and fat', 'interpretation', 2,
            'Overnight, a healthy person keeps a normal glucose without eating. What mainly makes this possible?',
            [
              'Insulin rises and moves glucose out of muscle',
              'Insulin falls and glucagon rises, so the liver releases and makes glucose',
              'The brain stops using glucose during sleep',
              'The kidneys stop filtering glucose',
            ],
            1,
            'In fasting, low insulin and high glucagon switch the liver to glucose output. The brain keeps using glucose overnight, which is why the liver must supply it.',
            ['phys.glucose-homeostasis', 'phys.counterregulatory-hormones'], [OPENSTAX]),
          check(L_ISLETS, 3, 'Islets and fat', 'recall', 2,
            'What does leptin from adipose tissue normally signal to the brain?',
            [
              'The size of the body\'s fat stores, reducing appetite',
              'That blood glucose is low, increasing appetite',
              'That the stomach is empty before a meal',
              'That the thyroid is overactive',
            ],
            0,
            'Leptin rises with fat mass and tells the hypothalamus that stores are adequate. In obesity leptin is high but the response to it is blunted.',
            ['anat.adipose-tissue', 'phys.appetite-regulation', 'cond.obesity'], [OPENSTAX, OBESITY]),
        ],
        summary: [
          'Beta cells make insulin, alpha cells glucagon; together they keep glucose in a narrow range.',
          'Fasting relies on low insulin and high glucagon; total lack of insulin lets ketones build up.',
          'Adipose tissue is an endocrine organ; abdominal fat is linked with insulin resistance.',
        ],
      },
    ],
  },

  // ─── Course 2: Assessing the endocrine patient ────────────────────────────
  {
    id: ASSESS,
    system: 'endocrine',
    title: 'Assessing the endocrine patient',
    summary:
      'Recognise the symptoms and signs that point to a hormone problem, check blood glucose reliably, and read the core endocrine tests: thyroid function, cortisol and dynamic tests, sodium, osmolality and calcium.',
    audience:
      'Nursing and medical students, EMTs, paramedics and nurses. Assumes the foundations course or equivalent knowledge of the main glands and feedback loops.',
    level: 'core',
    prerequisites: [FOUND],
    sources: [OPENSTAX, ADA, TIETZ],
    review: 'draft',
    lessons: [
      // 1 ─ symptoms
      {
        id: L_SYMPTOMS,
        title: 'Symptoms that point to a hormone problem',
        objectives: [
          'Recognize symptom clusters that suggest thyroid, glucose, adrenal or pituitary disease.',
          'Explain why endocrine symptoms are often vague and slow to appear.',
          'Take a focused history that includes medicines, weight, menstrual and family history.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Slow, vague and whole-body',
            body: [
              'Hormones act on many tissues at once, so endocrine disease rarely produces one sharp symptom. It produces clusters that build over weeks to months and are easily put down to stress, age or tiredness.',
              'The clue is often a pattern across systems: weight, energy, temperature, bowels, skin, mood, periods and thirst changing together.',
            ],
          },
          {
            title: 'Clusters worth recognising',
            body: [
              'Thirst, passing large volumes of urine and weight loss: [[find.hyperglycemia|high glucose]] until proved otherwise ([[find.polydipsia|polydipsia]], [[find.polyuria|polyuria]]). Very dilute urine with normal glucose raises [[cond.diabetes-insipidus|diabetes insipidus]].',
              'Feeling cold, weight gain, constipation, dry skin and slowness: [[cond.hypothyroidism|hypothyroidism]]. Feeling hot, weight loss, tremor, palpitations and loose stools: [[cond.hyperthyroidism|hyperthyroidism]] ([[find.temperature-intolerance|temperature intolerance]]).',
              'Fatigue, weight loss, dizziness on standing, nausea, salt craving and darkening skin: [[cond.adrenal-insufficiency|adrenal insufficiency]].',
              'Central weight gain, easy bruising, weak thighs and new high blood pressure or diabetes: [[cond.cushing-syndrome|Cushing syndrome]].',
              'Headache with visual loss, milk discharge, missed periods or reduced libido: a [[cond.pituitary-adenoma|pituitary tumor]].',
            ],
          },
          {
            title: 'The history that finds it',
            body: [
              'Ask about [[find.weight-change|weight change]] with numbers and timing, appetite, energy, sleep, bowel habit, heat or cold tolerance and changes in skin, hair or voice.',
              'Medicines matter: steroids (by any route), amiodarone, lithium, immune checkpoint inhibitors, insulin and sulfonylureas can each cause endocrine problems.',
              'Ask about periods, fertility and erectile function, and family history of thyroid disease, diabetes or endocrine tumors.',
            ],
          },
          {
            title: 'Red flags',
            body: [
              'Some endocrine problems are emergencies: confusion or collapse with a low or very high glucose, vomiting and low blood pressure in someone on long-term steroids, fever with agitation and a very fast pulse in someone with thyroid disease.',
              'Misconception: "tiredness is too common to matter." Persistent tiredness with weight change or other cluster features deserves simple tests such as glucose and thyroid function.',
            ],
          },
        ],
        checks: [
          check(L_SYMPTOMS, 1, 'Endocrine history', 'interpretation', 1,
            'A 30-year-old has lost weight over three weeks despite eating well, is always thirsty and passes urine often, including at night. What is the first test to do?',
            [
              'A thyroid ultrasound',
              'A blood glucose',
              'A morning cortisol',
              'A pituitary MRI',
            ],
            1,
            'Thirst, frequent urination and weight loss are the classic picture of high glucose; a bedside or laboratory glucose answers the question quickly. Imaging is not a first step.',
            ['find.polydipsia', 'find.hyperglycemia', 'proc.capillary-glucose-testing'], [ADA]),
          check(L_SYMPTOMS, 2, 'Endocrine history', 'recall', 1,
            'Which cluster best fits an underactive thyroid?',
            [
              'Heat intolerance, tremor and loose stools',
              'Episodes of sweating, headache and palpitations',
              'Feeling cold, weight gain, constipation and dry skin',
              'Thirst, weight loss and frequent urination',
            ],
            2,
            'Low thyroid hormone slows metabolism, heat production and gut movement. Heat intolerance and tremor point the other way, to an overactive thyroid.',
            ['cond.hypothyroidism', 'find.temperature-intolerance'], [ATA_HYPO]),
          check(L_SYMPTOMS, 3, 'Endocrine history', 'safety', 2,
            'Which part of the history is most important to ask in a patient with vomiting, dizziness and low blood pressure?',
            [
              'Whether they take, or recently stopped, steroid medicines',
              'Their favorite foods',
              'Whether they have had their eyes tested',
              'Their childhood vaccinations',
            ],
            0,
            'Long-term steroid use suppresses the adrenal axis, and illness or abrupt withdrawal can cause adrenal crisis, which needs urgent steroid treatment. Missing it delays a simple, life-saving step.',
            ['cond.adrenal-crisis', 'cond.adrenal-insufficiency'], [AI_ES]),
        ],
        summary: [
          'Endocrine disease shows as slow, multisystem clusters rather than a single symptom.',
          'Ask about weight, energy, temperature, bowels, skin, periods, thirst and every medicine, especially steroids.',
          'Know the emergencies: abnormal glucose with confusion, collapse on steroids, fever with a very fast pulse.',
        ],
      },

      // 2 ─ examination
      {
        id: L_EXAM,
        title: 'Examining the thyroid, skin and body habitus',
        objectives: [
          'Examine the thyroid and describe a goiter or nodule.',
          'Recognize skin signs of insulin resistance, cortisol excess and adrenal insufficiency.',
          'Describe the eye and hand signs of thyroid overactivity.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'The thyroid',
            body: [
              'Look at the front of the neck with the person sipping water: the [[anat.thyroid-gland|thyroid]] rises on swallowing. Then feel it from behind, one lobe at a time, while they swallow again.',
              'Describe what you find: diffuse or nodular, size, consistency, tenderness and whether you can get below it. A [[find.goiter|goiter]] that extends behind the breastbone can narrow the airway.',
              'Note any lymph nodes and listen for a bruit over a very active gland, which can occur in [[cond.graves-disease|Graves disease]].',
            ],
          },
          {
            title: 'Eyes and hands',
            body: [
              'Overactivity: fine tremor of outstretched hands, warm moist skin, fast or irregular pulse ([[atrial-fibrillation|atrial fibrillation]]) and lid lag, where the upper lid trails behind the eye looking down.',
              'Bulging eyes ([[find.exophthalmos|exophthalmos]]), gritty eyes or double vision point specifically to Graves disease, not to overactivity in general.',
              'Underactivity: dry coarse skin, puffy face, slow pulse and slow relaxation of the ankle reflex.',
            ],
          },
          {
            title: 'Skin and body habitus',
            body: [
              'Velvety dark skin in the neck folds and armpits ([[find.acanthosis-nigricans|acanthosis nigricans]]) is a sign of insulin resistance.',
              '[[find.cushingoid-features|Cushingoid features]]: central weight gain, a round face, a pad of fat at the back of the neck, thin skin with easy bruising, wide purple stretch marks and weak thigh muscles ([[find.proximal-weakness|proximal weakness]]). The last three are the most specific.',
              'Darkening of skin creases, scars and the inside of the mouth suggests high ACTH in primary adrenal insufficiency ([[find.addisonian-hyperpigmentation|addisonian hyperpigmentation]]).',
              'Excess body hair in a male pattern in women ([[find.hirsutism|hirsutism]]) suggests excess androgens, most often from [[cond.polycystic-ovary-syndrome|polycystic ovary syndrome]].',
            ],
          },
          {
            title: 'Measure, do not guess',
            body: [
              'Record weight, height, body mass index and waist circumference; record blood pressure, lying and standing when adrenal insufficiency is possible.',
              'Hyperpigmentation can be harder to see on darker skin; compare with the person\'s own previous appearance and look at the gums and palm creases ([[find.skin-tone-assessment|assessing skin across skin tones]]).',
            ],
          },
        ],
        checks: [
          check(L_EXAM, 1, 'Examination', 'interpretation', 2,
            'Which examination finding points specifically to Graves disease rather than to an overactive thyroid of any cause?',
            [
              'Fine tremor of the hands',
              'A fast pulse',
              'Warm, moist skin',
              'Bulging eyes with double vision',
            ],
            3,
            'Thyroid eye disease is an autoimmune feature of Graves disease. Tremor, tachycardia and warm skin come from excess thyroid hormone of any cause.',
            ['find.exophthalmos', 'cond.graves-disease', 'cond.hyperthyroidism'], [ATA_HYPER]),
          check(L_EXAM, 2, 'Examination', 'recall', 1,
            'Velvety dark thickening of the skin in the neck folds and armpits is most often a sign of what?',
            [
              'Insulin resistance',
              'Adrenal insufficiency',
              'Hypothyroidism',
              'Iodine deficiency',
            ],
            0,
            'Acanthosis nigricans is strongly linked to high insulin levels and insulin resistance. The darkening of adrenal insufficiency affects creases, scars and the mouth, without velvety thickening.',
            ['find.acanthosis-nigricans', 'cond.type-2-diabetes', 'cond.metabolic-syndrome'], [ADA]),
          check(L_EXAM, 3, 'Examination', 'interpretation', 2,
            'Which group of features is most specific for Cushing syndrome?',
            [
              'Weight gain and tiredness',
              'Thin skin with easy bruising, wide purple stretch marks and weakness of the thigh muscles',
              'A round face and high blood pressure',
              'Acne and irregular periods',
            ],
            1,
            'Weight gain, a round face, high blood pressure and acne are common in the general population. Easy bruising, wide purple striae and proximal weakness are more specific.',
            ['find.cushingoid-features', 'cond.cushing-syndrome', 'find.proximal-weakness'], [CUSHING_ES]),
        ],
        summary: [
          'Examine the thyroid as the person swallows and describe size, texture, nodules and tenderness.',
          'Tremor, lid lag and a fast pulse mean excess thyroid hormone; bulging eyes point to Graves disease.',
          'Skin signs, measured weight and waist, and standing blood pressure are part of the endocrine examination.',
        ],
      },

      // 3 ─ blood glucose
      {
        id: L_GLUCOSE,
        title: 'Checking and interpreting blood glucose',
        objectives: [
          'Perform a capillary glucose check and name the errors that give false results.',
          'Interpret glucose and HbA1c values against the usual diagnostic and alert thresholds.',
          'Explain why glucose must be checked in every person with altered consciousness.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Check it in everyone who is not right',
            body: [
              'Low glucose can mimic almost anything: confusion, aggression, a stroke-like weakness, a seizure or coma. A [[proc.capillary-glucose-testing|capillary glucose]] takes a minute and changes management at once.',
              'Make it part of the assessment of anyone with reduced consciousness, a fit, odd behaviour or suspected [[cond.ischemic-stroke|stroke]].',
            ],
          },
          {
            title: 'Getting a reliable reading',
            body: [
              'Clean the finger with water and dry it: sugar on the skin from food or drink gives a falsely high result. Alcohol wipes must dry first.',
              'Use the side of the fingertip and avoid squeezing hard, which dilutes the drop with tissue fluid.',
              'Meters are less accurate at the extremes and in poor circulation (shock, cold hands), very high or low hematocrit and some interfering substances. Confirm unexpected or extreme results with a laboratory [[lab.glucose|plasma glucose]], without delaying treatment of a low.',
              'A [[dev.continuous-glucose-monitor|continuous glucose monitor]] measures glucose in tissue fluid, which lags behind blood when glucose changes quickly.',
            ],
          },
          {
            title: 'Numbers to know (adults)',
            body: [
              'Hypoglycemia alert: below 70 mg/dL (3.9 mmol/L); clinically significant: below 54 mg/dL (3.0 mmol/L); severe hypoglycemia is defined by needing someone else\'s help, not by a number ([[cond.hypoglycemia|hypoglycemia]]).',
              'Diabetes (outside pregnancy): fasting plasma glucose 126 mg/dL (7.0 mmol/L) or more, a 2-hour value of 200 mg/dL (11.1 mmol/L) or more on an [[proc.oral-glucose-tolerance-test|oral glucose tolerance test]], [[lab.hba1c|HbA1c]] 6.5% or more, or a random value of 200 mg/dL or more with classic symptoms. Without symptoms, an abnormal result is confirmed by repeat testing.',
              'Prediabetes: fasting glucose 100–125 mg/dL (5.6–6.9 mmol/L) or HbA1c 5.7–6.4%. Other countries and organisations use slightly different cut-offs.',
            ],
          },
          {
            title: 'HbA1c and its blind spots',
            body: [
              'HbA1c is the share of hemoglobin carrying glucose and reflects average glucose over about the past two to three months.',
              'It is unreliable when red cell lifespan changes: anemia, recent blood loss or transfusion, some hemoglobin variants, advanced kidney disease and pregnancy.',
              'Misconception: "a normal HbA1c means no hypoglycemia." An average can hide frequent highs and lows; meter or monitor data show the swings.',
            ],
          },
        ],
        activity: {
          id: 'tool.glucose-insulin-lab',
          prompt:
            'Set the physiology to insulin resistance and run a day with three meals. Compare the peak and the fasting glucose with the normal day, and note how long glucose stays raised after each meal.',
        },
        checks: [
          check(L_GLUCOSE, 1, 'Blood glucose', 'safety', 1,
            'A patient\'s fingerstick glucose reads very high, but they had just been eating an orange and did not wash their hands. What should you do?',
            [
              'Treat the high glucose straight away',
              'Record the result and recheck in a day',
              'Clean and dry the finger with water and repeat the test',
              'Assume the meter is broken and stop testing',
            ],
            2,
            'Sugar on the skin falsely raises the reading. Washing with water, drying and repeating gives a reliable value before any decision is made.',
            ['proc.capillary-glucose-testing', 'lab.glucose'], [ADA]),
          check(L_GLUCOSE, 2, 'Blood glucose', 'interpretation', 2,
            'Which single result, confirmed on repeat testing in a person without symptoms, meets the usual adult criteria for diabetes?',
            [
              'Fasting plasma glucose 112 mg/dL (6.2 mmol/L)',
              'HbA1c 6.0%',
              'Random glucose 160 mg/dL (8.9 mmol/L)',
              'HbA1c 6.8%',
            ],
            3,
            'An HbA1c of 6.5% or more meets the criterion. A fasting glucose of 112 mg/dL and an HbA1c of 6.0% fall in the prediabetes range.',
            ['lab.hba1c', 'cond.type-2-diabetes', 'cond.metabolic-syndrome'], [ADA]),
          check(L_GLUCOSE, 3, 'Blood glucose', 'interpretation', 3,
            'A patient with iron-deficiency anemia that has just been treated has an HbA1c lower than their meter readings suggest. Why might this be?',
            [
              'HbA1c depends on red cell age; a burst of new red cells lowers it, independent of glucose',
              'Iron raises blood glucose directly',
              'Meters always read too high',
              'HbA1c measures only the last week of glucose',
            ],
            0,
            'Young red cells have had less time to carry glucose, so a recovering marrow lowers HbA1c. Any change in red cell lifespan makes HbA1c less reliable.',
            ['lab.hba1c', 'lab.reticulocyte-count'], [ADA, TIETZ]),
        ],
        summary: [
          'Check glucose in everyone with altered consciousness, a seizure or a stroke-like picture.',
          'Wash and dry the finger; confirm extreme or unexpected meter results in the laboratory without delaying treatment of a low.',
          'HbA1c shows the average of about three months and is unreliable when red cell lifespan changes.',
        ],
      },

      // 4 ─ thyroid function tests
      {
        id: L_TFT,
        title: 'Reading thyroid function tests',
        objectives: [
          'Interpret the main TSH and free T4 patterns and name the condition each suggests.',
          'Explain why TSH is the usual first test and when it misleads.',
          'Recognize common causes of misleading thyroid results.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'Why TSH comes first',
            body: [
              'The pituitary responds to small changes in thyroid hormone with large changes in [[lab.tsh|TSH]], so TSH is a sensitive first test when the pituitary is healthy.',
              'TSH is read together with [[lab.free-t4|free T4]], the unbound active hormone; free T3 is added in some cases of overactivity. The [[panel.thyroid|thyroid panel]] page covers the tests and their interferences.',
            ],
          },
          {
            title: 'The core patterns',
            body: [
              'High TSH, low free T4: primary [[cond.hypothyroidism|hypothyroidism]], the gland is failing.',
              'High TSH, normal free T4: subclinical hypothyroidism; often repeated after some weeks before acting, because TSH can rise briefly during recovery from illness.',
              'Low TSH, high free T4 (or free T3): [[cond.hyperthyroidism|hyperthyroidism]] or another cause of thyrotoxicosis.',
              'Low TSH, normal free T4 and T3: subclinical hyperthyroidism, or recent treatment, steroids or acute illness.',
              'Low or normal TSH, low free T4: central (pituitary or hypothalamic) hypothyroidism, or the effect of severe illness. TSH alone would miss this pattern.',
            ],
          },
          {
            title: 'When results mislead',
            body: [
              'Severe illness: TSH and thyroid hormone levels shift without thyroid disease (non-thyroidal illness). Testing in intensive care is usually avoided unless thyroid disease is suspected.',
              'Timing: TSH lags several weeks behind a change in thyroid hormone. After starting or changing [[drug.levothyroxine|levothyroxine]] or [[drug.antithyroid-drugs|antithyroid drugs]], early TSH values can mislead; free T4 tracks the change sooner.',
              'Assay interference: high-dose biotin supplements can distort some immunoassays and mimic overactivity. Pregnancy changes the expected ranges.',
              'Medicines: amiodarone, lithium, high-dose steroids and immune checkpoint inhibitors can change thyroid function or the results.',
            ],
          },
          {
            title: 'Antibodies and next steps',
            body: [
              'Thyroid peroxidase antibodies support autoimmune (Hashimoto) thyroiditis; TSH receptor antibodies support [[cond.graves-disease|Graves disease]].',
              'A low TSH with a nodular gland may lead to a radionuclide scan ([[proc.radioactive-iodine|radioactive iodine uptake]]); a nodule with normal TSH is assessed by [[proc.thyroid-ultrasound|ultrasound]].',
              'Misconception: "a normal TSH always means normal thyroid function." Not when the pituitary is diseased or the person is acutely unwell.',
            ],
          },
        ],
        activity: {
          id: 'tool.thyroid-axis-lab',
          prompt:
            'Use reverse mode: for each result pattern given, decide where the fault lies before revealing the answer. Pay particular attention to the low-TSH, low-free-T4 pattern.',
        },
        checks: [
          check(L_TFT, 1, 'Thyroid tests', 'interpretation', 1,
            'TSH is high and free T4 is low. What does this pattern indicate?',
            [
              'Primary hypothyroidism: the thyroid is failing and the pituitary is driving it harder',
              'Hyperthyroidism',
              'Pituitary failure',
              'Normal thyroid function',
            ],
            0,
            'The healthy pituitary raises TSH when thyroid hormone falls. In pituitary failure TSH would be low or inappropriately normal.',
            ['lab.tsh', 'lab.free-t4', 'cond.hypothyroidism'], [ATA_HYPO]),
          check(L_TFT, 2, 'Thyroid tests', 'interpretation', 3,
            'A patient with a known pituitary tumor has a normal TSH and a low free T4. What is the best interpretation?',
            [
              'Thyroid function is normal because TSH is normal',
              'A laboratory error, because TSH and free T4 must move in opposite directions',
              'Subclinical hyperthyroidism',
              'Central hypothyroidism: the pituitary is not raising TSH as it should',
            ],
            3,
            'With a low free T4 a healthy pituitary would raise TSH; a normal value is inappropriately low. Relying on TSH alone misses central hypothyroidism.',
            ['cond.hypopituitarism', 'lab.free-t4', 'phys.hormone-feedback'], [PIT_ES, ATA_HYPO]),
          check(L_TFT, 3, 'Thyroid tests', 'decision', 2,
            'Levothyroxine was started for hypothyroidism ten days ago. The patient asks for a TSH check now to see whether the dose is right. What is the best advice?',
            [
              'Check TSH now and adjust the dose today',
              'Stop the medicine until the TSH is checked',
              'Wait several weeks, because TSH takes that long to settle after a change',
              'TSH is never used to monitor levothyroxine',
            ],
            2,
            'TSH lags behind changes in thyroid hormone, so it is usually rechecked after several weeks (often about six). Stopping the medicine has no benefit.',
            ['drug.levothyroxine', 'lab.tsh'], [ATA_HYPO]),
        ],
        summary: [
          'Read TSH with free T4: opposite directions point to the thyroid, same directions to the pituitary or illness.',
          'TSH lags weeks behind treatment changes and misleads in severe illness and pituitary disease.',
          'Biotin, pregnancy and several medicines can change results; antibodies help find the cause.',
        ],
      },

      // 5 ─ cortisol and dynamic tests
      {
        id: L_CORTISOL,
        title: 'Cortisol testing and dynamic tests',
        objectives: [
          'Explain why a single random cortisol is rarely enough and when a morning value helps.',
          'Describe the principle of the ACTH stimulation test and the dexamethasone suppression test.',
          'Explain why treatment of a suspected adrenal crisis must never wait for a test.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'Why stimulate or suppress',
            body: [
              '[[lab.cortisol|Cortisol]] varies through the day, with stress and with binding protein, so one level often cannot decide. Dynamic tests push the axis and watch the answer ([[phys.hpa-axis|the HPA axis]]).',
              'The logic: suspect too little, try to stimulate it; suspect too much, try to suppress it.',
            ],
          },
          {
            title: 'Suspected deficiency',
            body: [
              'A morning cortisol is the usual first step. A clearly high morning value makes [[cond.adrenal-insufficiency|adrenal insufficiency]] unlikely; a very low one makes it likely. Exact cut-offs depend on the assay.',
              'The [[proc.acth-stimulation-test|ACTH stimulation test]] gives synthetic ACTH and measures cortisol before and after. A healthy adrenal responds; a failing or long-suppressed one does not.',
              'An ACTH level separates the causes: high in primary adrenal failure, low or normal in pituitary disease or after steroid medicines.',
              'Oral estrogen raises cortisol-binding protein and therefore total cortisol, which can hide deficiency.',
            ],
          },
          {
            title: 'Suspected excess',
            body: [
              'The commonest cause of [[cond.cushing-syndrome|Cushing syndrome]] is steroid medicine, so ask about all steroids first, including inhaled, injected and skin preparations.',
              'Screening tests include the overnight [[proc.dexamethasone-suppression-test|dexamethasone suppression test]] (a normal axis switches cortisol off after a dose of dexamethasone the night before), late-night salivary cortisol (it should be low at night) and 24-hour urine free cortisol.',
              'Each has false positives: depression, alcohol use, severe obesity, night shifts and medicines that speed dexamethasone breakdown. Specialists usually confirm with more than one test.',
            ],
          },
          {
            title: 'Never wait to treat',
            body: [
              'If [[cond.adrenal-crisis|adrenal crisis]] is suspected (low blood pressure, vomiting, confusion in someone at risk), give [[drug.hydrocortisone|hydrocortisone]] at once per protocol. If a blood sample for cortisol and ACTH can be drawn without delay, take it first.',
              'Hydrocortisone is detected by most cortisol assays, so later samples are hard to interpret; formal testing can be done once the patient is stable.',
              'Misconception: "a normal random cortisol in a sick patient rules out adrenal insufficiency." A stressed body should have a high cortisol; a merely normal value can be inadequate.',
            ],
          },
        ],
        checks: [
          check(L_CORTISOL, 1, 'Cortisol tests', 'recall', 2,
            'What is the principle of the ACTH stimulation test?',
            [
              'Dexamethasone is given to see whether cortisol is switched off',
              'Synthetic ACTH is given and cortisol is measured to see whether the adrenals can respond',
              'Cortisol is measured once at midnight',
              'Glucose is given to see whether growth hormone falls',
            ],
            1,
            'The test asks whether the adrenal cortex can raise cortisol when stimulated. Dexamethasone suppression is the opposite test, used for suspected excess.',
            ['proc.acth-stimulation-test', 'cond.adrenal-insufficiency', 'lab.cortisol'], [AI_ES]),
          check(L_CORTISOL, 2, 'Cortisol tests', 'safety', 2,
            'A patient on long-term steroids arrives hypotensive, vomiting and confused. What is the right approach to testing?',
            [
              'Arrange an ACTH stimulation test before giving any steroid',
              'Wait for a morning cortisol the next day before treating',
              'Give no steroid, because it would spoil the tests',
              'Treat with hydrocortisone at once; draw cortisol and ACTH first only if it causes no delay',
            ],
            3,
            'Adrenal crisis can kill within hours and treatment must not wait for a diagnosis. Formal testing can follow once the patient is stable.',
            ['cond.adrenal-crisis', 'drug.hydrocortisone', 'lab.cortisol'], [AI_ES]),
          check(L_CORTISOL, 3, 'Cortisol tests', 'interpretation', 2,
            'After an overnight dexamethasone suppression test, a person\'s morning cortisol remains high. What does this suggest, and what caveat applies?',
            [
              'Possible cortisol excess, but false positives occur (for example with medicines that speed dexamethasone breakdown), so confirmation is needed',
              'Adrenal insufficiency, which needs immediate treatment',
              'A normal response to dexamethasone',
              'Definite Cushing syndrome needing surgery',
            ],
            0,
            'A normal axis suppresses cortisol after dexamethasone; failure to suppress suggests excess. Several factors cause false positives, so one test does not settle the diagnosis.',
            ['proc.dexamethasone-suppression-test', 'cond.cushing-syndrome'], [CUSHING_ES]),
        ],
        summary: [
          'Suspect too little cortisol: stimulate (ACTH test). Suspect too much: suppress (dexamethasone) or look at night-time levels.',
          'ACTH separates adrenal from pituitary causes; estrogen and assays change cortisol results.',
          'Suspected adrenal crisis is treated first and tested later.',
        ],
      },

      // 6 ─ sodium, osmolality and calcium
      {
        id: L_SODIUM,
        title: 'Sodium, osmolality and calcium as endocrine clues',
        objectives: [
          'Name the endocrine causes of low and high sodium and the clue that points to each.',
          'Calculate serum osmolality and explain why high glucose lowers sodium.',
          'Recognize the potassium and calcium patterns that suggest an endocrine disorder.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'Sodium is about water',
            body: [
              'The [[lab.sodium|sodium]] concentration mostly reflects water balance, which ADH controls ([[phys.water-balance|water balance]], [[phys.osmolality-and-tonicity|osmolality and tonicity]]).',
              'Low sodium ([[cond.hyponatremia|hyponatremia]]) with concentrated urine in a person who is neither dry nor overloaded suggests [[cond.siadh|inappropriate antidiuresis]], but only after severe hypothyroidism and cortisol deficiency have been excluded, because both can produce the same picture.',
              'High urine volume with dilute urine suggests [[cond.diabetes-insipidus|diabetes insipidus]]. Sodium stays near normal while the person can drink; [[cond.hypernatremia|high sodium]] appears when they cannot.',
            ],
          },
          {
            title: 'Glucose pulls water',
            body: [
              'Serum [[lab.osmolality|osmolality]] can be estimated as 2 × sodium + glucose/18 + urea nitrogen/2.8 in mg/dL units (in mmol/L units: 2 × sodium + glucose + urea).',
              'High glucose draws water out of cells into the blood and dilutes sodium. The measured sodium is then low while osmolality is high: this is not true water excess, and it corrects as glucose falls.',
              'This matters in [[cond.hyperosmolar-hyperglycemic-state|hyperosmolar hyperglycemic state]], where a sodium that rises as glucose falls is expected, and where changes in osmolality should be gradual.',
            ],
          },
          {
            title: 'Potassium patterns',
            body: [
              'High blood pressure with low [[lab.potassium|potassium]] raises [[cond.primary-aldosteronism|primary aldosteronism]]; diuretics are the more common cause and must be considered.',
              'Low sodium with high potassium, low blood pressure and darkening skin suggests primary [[cond.adrenal-insufficiency|adrenal insufficiency]] (loss of aldosterone as well as cortisol).',
              'Insulin drives potassium into cells. This is why potassium can fall sharply once insulin is given in [[cond.diabetic-ketoacidosis|diabetic ketoacidosis]].',
            ],
          },
          {
            title: 'Calcium',
            body: [
              'Total [[lab.calcium|calcium]] is partly bound to albumin, so a low albumin makes total calcium look low. [[lab.ionized-calcium|Ionized calcium]] measures the active fraction directly.',
              'High calcium ([[cond.hypercalcemia|hypercalcemia]]): thirst and frequent urination, constipation, confusion, kidney stones. In outpatients the commonest cause is [[cond.hyperparathyroidism|primary hyperparathyroidism]]; in hospital, cancer.',
              'Low calcium ([[cond.hypocalcemia|hypocalcemia]]): tingling, cramps, [[find.tetany|tetany]] and a long QT interval on the ECG; check [[lab.magnesium|magnesium]], because a low magnesium prevents correction.',
            ],
          },
        ],
        activity: {
          id: 'tool.fluid-sodium-lab',
          prompt:
            'Compare a state of inappropriate ADH release with one of absent ADH. For each, predict urine concentration and sodium before running the model, and note what happens when the person cannot drink.',
        },
        checks: [
          check(L_SODIUM, 1, 'Sodium and calcium', 'interpretation', 2,
            'A patient has a sodium of 128 mmol/L and a glucose of 700 mg/dL (about 39 mmol/L). What is the best interpretation of the sodium?',
            [
              'Inappropriate antidiuresis; restrict fluids',
              'Diabetes insipidus',
              'Water drawn out of cells by the high glucose has diluted sodium; it is expected to rise as glucose falls',
              'Adrenal insufficiency; give steroids',
            ],
            2,
            'Glucose is osmotically active and pulls water into the blood, lowering measured sodium while osmolality is high. Treating it as water excess would be wrong.',
            ['lab.sodium', 'lab.osmolality', 'cond.hyperosmolar-hyperglycemic-state'], [ADA, 'src.dka-consensus-2024']),
          check(L_SODIUM, 2, 'Sodium and calcium', 'interpretation', 2,
            'Which pattern most suggests primary adrenal insufficiency?',
            [
              'Low sodium, high potassium, low blood pressure and skin darkening',
              'High sodium, low potassium and high blood pressure',
              'High calcium and kidney stones',
              'Low sodium with a very high glucose',
            ],
            0,
            'Failure of the whole adrenal cortex removes aldosterone, so sodium is lost and potassium retained; high ACTH darkens the skin. High blood pressure with low potassium points to aldosterone excess instead.',
            ['cond.adrenal-insufficiency', 'lab.potassium', 'find.addisonian-hyperpigmentation'], [AI_ES]),
          check(L_SODIUM, 3, 'Sodium and calcium', 'recall', 1,
            'In an outpatient found to have a raised calcium, what is the commonest cause?',
            [
              'Vitamin D deficiency',
              'Hypothyroidism',
              'Low albumin',
              'Primary hyperparathyroidism',
            ],
            3,
            'Primary hyperparathyroidism is the leading cause in the community; cancer leads in hospital. Vitamin D deficiency tends to lower calcium, and low albumin lowers the total calcium measurement.',
            ['cond.hypercalcemia', 'cond.hyperparathyroidism', 'lab.calcium'], [PTH_2022]),
        ],
        summary: [
          'Low sodium with concentrated urine suggests inappropriate ADH, but exclude hypothyroidism and cortisol deficiency first.',
          'High glucose dilutes sodium; it is not water excess.',
          'Hypertension with low potassium, or low sodium with high potassium, are endocrine clues; check albumin or ionized calcium before reading calcium.',
        ],
      },
    ],
  },

  // ─── Course 3: Common endocrine conditions ────────────────────────────────
  {
    id: COMMON,
    system: 'endocrine',
    title: 'Common endocrine conditions',
    summary:
      'The endocrine conditions every clinician meets: type 1 and type 2 diabetes with prediabetes and obesity, underactive and overactive thyroid, thyroid nodules and disorders of calcium. Each lesson covers how the condition arises, how it presents, how it is confirmed and the principles of long-term care.',
    audience:
      'Nursing and medical students, nurses, paramedics and physicians in training. Assumes the foundations and assessment courses.',
    level: 'core',
    prerequisites: [FOUND, ASSESS],
    sources: [ADA, ATA_HYPO, ATA_HYPER, ATA_NODULES, PTH_2022],
    review: 'draft',
    lessons: [
      // 1 ─ type 1 diabetes
      {
        id: L_T1,
        title: 'Type 1 diabetes',
        objectives: [
          'Explain the autoimmune loss of beta cells and why insulin is needed from diagnosis.',
          'Recognize the presentation of new type 1 diabetes, including diabetic ketoacidosis.',
          'Describe the principles of insulin treatment, hypoglycemia awareness and sick-day care.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'What goes wrong',
            body: [
              'In [[cond.type-1-diabetes|type 1 diabetes]] the immune system destroys the insulin-making beta cells of the [[anat.pancreatic-islets|islets]]. Without insulin, glucose cannot enter muscle and fat, the liver keeps releasing glucose and fat breakdown runs unchecked.',
              'It often starts in childhood or young adulthood but can begin at any age; adult onset is easily mistaken for [[cond.type-2-diabetes|type 2 diabetes]].',
              'Islet autoantibodies and a low C-peptide (a by-product of the person\'s own insulin) support the diagnosis when the type is unclear. Other autoimmune conditions, especially of the thyroid and celiac disease, are more common.',
            ],
          },
          {
            title: 'How it presents',
            body: [
              'Thirst, frequent urination, weight loss and tiredness over days to weeks ([[find.polydipsia|polydipsia]], [[find.weight-change|weight loss]]). Children may restart bedwetting.',
              'If missed, [[phys.ketogenesis|ketone production]] runs out of control and causes [[cond.diabetic-ketoacidosis|diabetic ketoacidosis]]: vomiting, abdominal pain, deep fast breathing and dehydration. This is sometimes the first sign of the disease.',
              'Any unwell person with high glucose, especially a young person, needs [[lab.ketones|ketones]] checked.',
            ],
          },
          {
            title: 'Principles of treatment',
            body: [
              '[[drug.insulin|Insulin]] replacement is lifelong: a background (basal) insulin plus mealtime insulin, by injection ([[proc.insulin-injection|subcutaneous injection]]) or by [[dev.insulin-pump|insulin pump]]. Doses are individual and are set with the diabetes team.',
              'A [[dev.continuous-glucose-monitor|continuous glucose monitor]] shows trends and alarms for highs and lows; finger-prick checks remain the backup.',
              'Structured education in matching insulin to food and activity is central to care.',
            ],
          },
          {
            title: 'Safety: lows and sick days',
            body: [
              '[[cond.hypoglycemia|Hypoglycemia]] is the main risk of insulin. People with long-standing diabetes can lose warning symptoms ([[find.hypoglycemia-unawareness|hypoglycemia unawareness]]), which makes monitors and family training important.',
              'During illness, insulin needs often rise even when the person eats less. Basal insulin is never stopped; glucose and ketones are checked more often, following [[proc.sick-day-rules|sick-day rules]].',
              'Misconception: "no food, so no insulin." Stopping insulin altogether in type 1 diabetes can lead to ketoacidosis within hours.',
            ],
          },
        ],
        activity: {
          id: 'tool.glucose-insulin-lab',
          prompt:
            'Switch the physiology to absent insulin secretion. Run a day with meals and no insulin profiles, then add a long-acting profile and a rapid profile at each meal. Describe how each shape changes the glucose curve.',
        },
        checks: [
          check(L_T1, 1, 'Type 1 diabetes', 'recall', 1,
            'What is the underlying cause of type 1 diabetes?',
            [
              'Resistance of muscle and fat to insulin',
              'Too much glucagon from the alpha cells',
              'Excessive sugar intake in childhood',
              'Autoimmune destruction of the insulin-making beta cells',
            ],
            3,
            'Type 1 diabetes is an autoimmune loss of beta cells, so insulin is absent and must be replaced. Insulin resistance is the main problem in type 2 diabetes.',
            ['cond.type-1-diabetes', 'anat.pancreatic-islets'], [ADA]),
          check(L_T1, 2, 'Type 1 diabetes', 'safety', 2,
            'A person with type 1 diabetes has gastroenteritis and cannot eat. They plan to skip all insulin until they feel better. What is the correct advice?',
            [
              'Skipping insulin is safe when not eating',
              'Keep taking basal insulin, check glucose and ketones more often, and seek help if ketones rise or vomiting persists',
              'Double the mealtime insulin',
              'Stop drinking fluids to reduce vomiting',
            ],
            1,
            'Illness raises insulin needs, and without basal insulin ketones build up quickly. Sick-day rules keep basal insulin going and set clear points to seek help.',
            ['proc.sick-day-rules', 'cond.diabetic-ketoacidosis', 'lab.ketones'], [ADA]),
          check(L_T1, 3, 'Type 1 diabetes', 'interpretation', 2,
            'A 19-year-old has three days of vomiting, abdominal pain and deep rapid breathing, with a glucose of 420 mg/dL (23 mmol/L). Which test most directly confirms the likely complication?',
            [
              'Blood or urine ketones with a blood gas',
              'Thyroid function',
              'HbA1c',
              'A morning cortisol',
            ],
            0,
            'The picture suggests diabetic ketoacidosis, confirmed by raised ketones and a metabolic acidosis. HbA1c shows past control but not the acute state.',
            ['cond.diabetic-ketoacidosis', 'lab.ketones', 'panel.vbg'], [ADA, 'src.dka-consensus-2024']),
        ],
        summary: [
          'Type 1 diabetes is autoimmune beta-cell loss; insulin is needed from diagnosis and for life.',
          'It may first present as diabetic ketoacidosis; check ketones in any unwell person with high glucose.',
          'Never stop basal insulin during illness; hypoglycemia is the main hazard of treatment.',
        ],
      },

      // 2 ─ type 2 diabetes, prediabetes and obesity
      {
        id: L_T2,
        title: 'Type 2 diabetes, prediabetes and obesity',
        objectives: [
          'Explain how insulin resistance and declining beta-cell function combine to cause type 2 diabetes.',
          'Identify who should be screened and how prediabetes is defined.',
          'Outline the principles of treatment and of screening for complications.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'Two faults together',
            body: [
              '[[cond.type-2-diabetes|Type 2 diabetes]] starts with insulin resistance: muscle, fat and liver respond poorly to insulin. For years the beta cells compensate by making more; diabetes appears when they can no longer keep up.',
              'Risk factors include excess abdominal fat ([[cond.obesity|obesity]]), physical inactivity, family history, a history of [[cond.gestational-diabetes|gestational diabetes]] and older age. Rates are higher in some ethnic groups.',
              '[[cond.metabolic-syndrome|Metabolic syndrome]] is a cluster of central obesity, high blood pressure, abnormal lipids and raised glucose that together raise cardiovascular risk.',
            ],
          },
          {
            title: 'Often silent',
            body: [
              'Many people have no symptoms for years and are found by screening, or present with a complication such as a heart attack, foot ulcer or eye disease.',
              'Screening uses fasting glucose, [[lab.hba1c|HbA1c]] or an [[proc.oral-glucose-tolerance-test|oral glucose tolerance test]]. Prediabetes (HbA1c 5.7–6.4% in US criteria) marks high risk; lifestyle change lowers the chance of progressing.',
              'Signs of insulin resistance include [[find.acanthosis-nigricans|acanthosis nigricans]] and a large waist.',
            ],
          },
          {
            title: 'Treatment principles',
            body: [
              'Lifestyle is the base: food quality and quantity, activity and, where needed, weight loss. Even modest weight loss improves glucose.',
              '[[drug.metformin|Metformin]] is a common first medicine. For people with heart disease, heart failure or chronic kidney disease, guidelines recommend [[drug.glp1-receptor-agonists|GLP-1 receptor agonists]] or SGLT2 inhibitors for their organ protection, regardless of HbA1c.',
              '[[drug.sulfonylureas|Sulfonylureas]] and [[drug.insulin|insulin]] can cause hypoglycemia; [[drug.dpp4-inhibitors|DPP-4 inhibitors]] and metformin rarely do on their own. Choice depends on the person, other conditions and cost.',
              'Blood pressure, lipids and stopping smoking matter as much as glucose for preventing heart attacks ([[nstemi|myocardial infarction]]) and strokes.',
            ],
          },
          {
            title: 'Looking for complications',
            body: [
              'Eyes: regular [[proc.diabetic-eye-screening|retinal screening]]. Feet: at least yearly [[proc.diabetic-foot-examination|foot examination]] for loss of sensation ([[cond.peripheral-neuropathy|neuropathy]]) and poor circulation.',
              'Kidneys: [[lab.egfr|eGFR]] and urine albumin ([[lab.uacr|albumin–creatinine ratio]]) at least yearly to detect [[cond.diabetic-kidney-disease|diabetic kidney disease]].',
              'Misconception: "type 2 diabetes is mild." It causes the same eye, kidney, nerve and vessel damage as type 1, and can present as the [[cond.hyperosmolar-hyperglycemic-state|hyperosmolar hyperglycemic state]].',
            ],
          },
        ],
        activity: {
          id: 'tool.glucose-insulin-lab',
          prompt:
            'Set insulin resistance, run a day of three meals, then add an afternoon of exercise. Describe how activity changes the glucose curve and why it helps people with type 2 diabetes.',
        },
        checks: [
          check(L_T2, 1, 'Type 2 diabetes', 'recall', 1,
            'Which combination best describes the cause of type 2 diabetes?',
            [
              'Autoimmune destruction of all beta cells',
              'Excess glucagon with normal insulin action',
              'Insulin resistance plus beta cells that can no longer compensate',
              'Failure of the pituitary gland',
            ],
            2,
            'Insulin resistance alone is compensated for years by extra insulin; diabetes appears when beta-cell function declines. Autoimmune destruction is type 1 diabetes.',
            ['cond.type-2-diabetes', 'phys.insulin-action'], [ADA]),
          check(L_T2, 2, 'Type 2 diabetes', 'decision', 2,
            'A 60-year-old with type 2 diabetes also has heart failure. Beyond lowering glucose, what do current guidelines emphasise when choosing medicines?',
            [
              'Choosing a medicine class with proven heart and kidney benefit, such as an SGLT2 inhibitor or GLP-1 receptor agonist',
              'Using insulin first in every case',
              'Avoiding all diabetes medicines because of the heart failure',
              'Choosing the cheapest medicine regardless of other conditions',
            ],
            0,
            'Guidelines recommend agents with demonstrated cardiovascular and kidney benefit for people with those conditions, independent of HbA1c. Insulin is not automatically first line.',
            ['drug.glp1-receptor-agonists', 'hfref', 'cond.type-2-diabetes'], [ADA]),
          check(L_T2, 3, 'Type 2 diabetes', 'recall', 1,
            'Which yearly check aims to detect diabetic kidney disease early?',
            [
              'A thyroid function test',
              'A chest X-ray',
              'A morning cortisol',
              'eGFR and a urine albumin–creatinine ratio',
            ],
            3,
            'Albumin in the urine is an early marker of kidney damage, and eGFR tracks filtration. Together they detect and stage diabetic kidney disease.',
            ['lab.uacr', 'lab.egfr', 'cond.diabetic-kidney-disease'], [ADA, 'src.kdigo-ckd-2024']),
        ],
        summary: [
          'Type 2 diabetes is insulin resistance plus failing beta cells; it is often silent for years.',
          'Lifestyle is the base; medicine choice considers heart and kidney disease as well as glucose.',
          'Screen yearly for eye, foot and kidney complications, and treat blood pressure and lipids too.',
        ],
      },

      // 3 ─ hypothyroidism
      {
        id: L_HYPO,
        title: 'Hypothyroidism',
        objectives: [
          'Name the common causes of hypothyroidism and the test pattern that confirms it.',
          'Explain the principles of levothyroxine replacement and monitoring.',
          'Recognize the features of myxedema coma as an emergency.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Causes',
            body: [
              'In iodine-sufficient countries the commonest cause of [[cond.hypothyroidism|hypothyroidism]] is autoimmune (Hashimoto) thyroiditis; worldwide, iodine deficiency remains important.',
              'Other causes: previous [[proc.radioactive-iodine|radioactive iodine]] or [[proc.thyroidectomy|thyroid surgery]], medicines (amiodarone, lithium, immune checkpoint inhibitors) and, rarely, pituitary disease ([[cond.hypopituitarism|central hypothyroidism]]).',
              'It is more common in women and with age, and can follow pregnancy.',
            ],
          },
          {
            title: 'Presentation and diagnosis',
            body: [
              'Tiredness, feeling cold, weight gain, constipation, dry skin, hair thinning, low mood, heavy periods and slowed thinking ([[find.temperature-intolerance|cold intolerance]]). A [[find.goiter|goiter]] may be present. Older adults may show only confusion or slowing.',
              'Primary disease: high [[lab.tsh|TSH]] with low [[lab.free-t4|free T4]]. Subclinical disease has a high TSH with normal free T4 and is often watched rather than treated at once.',
              'It can also raise cholesterol, lower sodium and slow the heart ([[sinus-bradycardia|sinus bradycardia]]).',
            ],
          },
          {
            title: 'Treatment principles',
            body: [
              '[[drug.levothyroxine|Levothyroxine]] (synthetic T4) replaces the missing hormone. It is taken on an empty stomach, apart from iron, calcium and some other medicines that block its absorption.',
              'TSH is rechecked several weeks after each change and the dose adjusted. Older people and those with heart disease are usually started at a lower dose.',
              'Needs rise in pregnancy; women on replacement who become pregnant should contact their team early.',
              'Over-replacement suppresses TSH and raises the risk of [[atrial-fibrillation|atrial fibrillation]] and bone loss ([[cond.osteoporosis|osteoporosis]]).',
            ],
          },
          {
            title: 'The emergency: myxedema coma',
            body: [
              '[[cond.myxedema-coma|Myxedema coma]] is rare but dangerous: severe hypothyroidism with reduced consciousness, low temperature, slow heart rate, low sodium and slow breathing, often triggered by infection, cold or sedative medicines.',
              'It needs intensive care, gentle rewarming, intravenous thyroid hormone per specialist protocol and steroid cover until adrenal insufficiency is excluded.',
              'Misconception: "more levothyroxine works faster and better." Too much causes thyrotoxicosis and heart rhythm problems.',
            ],
          },
        ],
        activity: {
          id: 'tool.thyroid-axis-lab',
          prompt:
            'Select primary hypothyroidism, then levothyroxine excess. Compare where each pattern lands on the TSH versus free T4 map and list the clinical features of each.',
        },
        checks: [
          check(L_HYPO, 1, 'Hypothyroidism', 'recall', 1,
            'In an iodine-sufficient country, what is the commonest cause of hypothyroidism?',
            [
              'Pituitary tumor',
              'Autoimmune (Hashimoto) thyroiditis',
              'Thyroid cancer',
              'Graves disease',
            ],
            1,
            'Autoimmune thyroiditis is the leading cause where iodine intake is adequate. Graves disease causes overactivity, and pituitary causes are rare.',
            ['cond.hypothyroidism', 'phys.thyroid-hormone-physiology'], [ATA_HYPO]),
          check(L_HYPO, 2, 'Hypothyroidism', 'decision', 2,
            'A patient on levothyroxine takes it with breakfast together with an iron tablet, and their TSH stays high. What is the most likely reason?',
            [
              'The thyroid has started to recover',
              'The patient has developed Graves disease',
              'Iron and food are reducing levothyroxine absorption',
              'TSH is not useful in treated patients',
            ],
            2,
            'Levothyroxine is absorbed best on an empty stomach and apart from iron and calcium. Adjusting how it is taken often fixes the problem before any dose change.',
            ['drug.levothyroxine', 'lab.tsh'], [ATA_HYPO]),
          check(L_HYPO, 3, 'Hypothyroidism', 'safety', 2,
            'An older woman is found at home in winter, drowsy, cold to touch, with a slow pulse and slow breathing. She has untreated hypothyroidism. What is the most important point?',
            [
              'This may be myxedema coma, an emergency needing intensive care, gentle rewarming and steroid cover until adrenal insufficiency is excluded',
              'She should be warmed rapidly with hot water bottles at home and reviewed in clinic',
              'Starting oral levothyroxine at home is enough',
              'Sedation will help her settle',
            ],
            0,
            'Reduced consciousness, hypothermia and slow breathing in hypothyroidism suggest myxedema coma. Sedatives worsen it, and rapid external rewarming can cause collapse.',
            ['cond.myxedema-coma', 'cond.adrenal-insufficiency'], [ATA_HYPO]),
        ],
        summary: [
          'Most hypothyroidism is autoimmune; high TSH with low free T4 confirms primary disease.',
          'Levothyroxine is taken on an empty stomach, apart from iron and calcium, with TSH rechecked weeks after a change.',
          'Myxedema coma is an emergency: reduced consciousness, hypothermia and slow breathing.',
        ],
      },

      // 4 ─ hyperthyroidism and Graves disease
      {
        id: L_HYPER,
        title: 'Hyperthyroidism and Graves disease',
        objectives: [
          'Distinguish Graves disease, toxic nodular disease and thyroiditis as causes of thyrotoxicosis.',
          'Outline the three definitive treatments and the role of beta-blockers.',
          'Recognize agranulocytosis and thyroid storm as dangers to act on.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'Causes of too much thyroid hormone',
            body: [
              '[[cond.graves-disease|Graves disease]]: antibodies switch on the TSH receptor, causing a diffuse goiter, overactivity and sometimes eye disease ([[find.exophthalmos|exophthalmos]]). It is the commonest cause of [[cond.hyperthyroidism|hyperthyroidism]] in many countries.',
              'Toxic multinodular goiter and a single toxic adenoma: nodules that make hormone on their own, more common in older people.',
              'Thyroiditis (after pregnancy, after a viral illness, or painless): stored hormone leaks out of an inflamed gland. It is temporary and does not respond to antithyroid drugs.',
              'Too much [[drug.levothyroxine|levothyroxine]] is also a cause.',
            ],
          },
          {
            title: 'Presentation and tests',
            body: [
              'Weight loss, heat intolerance, sweating, tremor, palpitations, anxiety, loose stools and lighter periods. Older adults may have only weight loss, tiredness or [[atrial-fibrillation|atrial fibrillation]].',
              'Low [[lab.tsh|TSH]] with high free T4 or T3. TSH receptor antibodies support Graves disease; a radioactive iodine uptake scan separates high uptake (Graves, toxic nodules) from low uptake (thyroiditis).',
            ],
          },
          {
            title: 'Treatment principles',
            body: [
              'Beta-blockers control tremor and palpitations while the cause is treated.',
              '[[drug.antithyroid-drugs|Antithyroid drugs]] block hormone production. Methimazole is generally preferred; propylthiouracil is preferred in the first trimester of pregnancy and in thyroid storm in some protocols.',
              '[[proc.radioactive-iodine|Radioactive iodine]] destroys overactive tissue; it is not used in pregnancy or breastfeeding and can worsen active eye disease. [[proc.thyroidectomy|Thyroidectomy]] removes the gland. Both usually lead to lifelong replacement.',
              'Stopping smoking lowers the risk and severity of thyroid eye disease.',
            ],
          },
          {
            title: 'Dangers to act on',
            body: [
              'Antithyroid drugs can rarely cause agranulocytosis (loss of white blood cells). Anyone on them with fever or a sore throat should stop the drug and have an urgent [[lab.wbc-differential|white cell count]].',
              '[[cond.thyroid-storm|Thyroid storm]] is life-threatening decompensation: fever, agitation or confusion, a very fast or irregular pulse, heart failure, vomiting or jaundice, often triggered by infection, surgery or stopping treatment.',
              'Misconception: "every overactive thyroid needs antithyroid drugs." Thyroiditis does not, because the gland is leaking, not overproducing.',
            ],
          },
        ],
        checks: [
          check(L_HYPER, 1, 'Hyperthyroidism', 'safety', 2,
            'A patient taking methimazole develops a fever and a very sore throat. What should happen?',
            [
              'Continue the drug and take throat lozenges',
              'Double the dose to control the thyroid faster',
              'Wait a week to see whether it settles',
              'Stop the drug and get an urgent white blood cell count',
            ],
            3,
            'Fever or sore throat on an antithyroid drug may signal agranulocytosis, which can lead to overwhelming infection. Stopping the drug and checking the neutrophil count urgently is the safe response.',
            ['drug.antithyroid-drugs', 'lab.absolute-neutrophil-count'], [ATA_HYPER]),
          check(L_HYPER, 2, 'Hyperthyroidism', 'interpretation', 3,
            'Three months after giving birth, a woman has palpitations, a low TSH and high free T4. Radioactive iodine uptake is low. What is the most likely cause?',
            [
              'Graves disease',
              'Postpartum thyroiditis, with hormone leaking from an inflamed gland',
              'Toxic multinodular goiter',
              'A TSH-secreting pituitary tumor',
            ],
            1,
            'Low uptake means the gland is not making new hormone; release of stored hormone fits thyroiditis. Graves disease and toxic nodules show high uptake. (Uptake scans are avoided during breastfeeding.)',
            ['cond.hyperthyroidism', 'proc.radioactive-iodine', 'lab.tsh'], [ATA_HYPER]),
          check(L_HYPER, 3, 'Hyperthyroidism', 'recall', 1,
            'Which finding is specific to Graves disease rather than other causes of hyperthyroidism?',
            [
              'Thyroid eye disease with bulging eyes',
              'Weight loss',
              'Tremor',
              'A fast heart rate',
            ],
            0,
            'Thyroid eye disease is part of the autoimmune process in Graves disease. Weight loss, tremor and tachycardia come from excess hormone of any cause.',
            ['cond.graves-disease', 'find.exophthalmos'], [ATA_HYPER]),
        ],
        summary: [
          'Graves disease, toxic nodules and thyroiditis all cause thyrotoxicosis; uptake and antibodies tell them apart.',
          'Beta-blockers ease symptoms; antithyroid drugs, radioactive iodine and surgery treat the cause.',
          'Fever or sore throat on an antithyroid drug needs an urgent blood count; thyroid storm is an emergency.',
        ],
      },

      // 5 ─ thyroid nodules
      {
        id: L_NODULES,
        title: 'Thyroid nodules',
        objectives: [
          'Explain why thyroid nodules are common and most are benign.',
          'Describe the order of assessment: TSH, ultrasound and, when indicated, fine-needle aspiration.',
          'Recognize the features that make a nodule more concerning.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Common and mostly harmless',
            body: [
              '[[cond.thyroid-nodules-and-cancer|Thyroid nodules]] are lumps within the [[anat.thyroid-gland|thyroid]]. They are common, become more common with age and are often found by chance on scans done for other reasons.',
              'Most are benign. The aim of assessment is to find the few that are cancers, or that cause overactivity or pressure, without over-investigating the rest.',
            ],
          },
          {
            title: 'Step 1: TSH',
            body: [
              'Every nodule assessment starts with a [[lab.tsh|TSH]]. A low TSH suggests a nodule making hormone on its own (a "hot" nodule), which is rarely cancer; a radionuclide scan ([[proc.radioactive-iodine|radioactive iodine uptake]]) confirms it.',
              'A normal or high TSH leads on to ultrasound.',
            ],
          },
          {
            title: 'Step 2: ultrasound and sampling',
            body: [
              '[[proc.thyroid-ultrasound|Thyroid ultrasound]] describes size and features. Features that raise concern include a solid, darker (hypoechoic) nodule, irregular edges, tiny bright calcifications, a shape taller than wide and abnormal neck lymph nodes.',
              'Based on these features and size, a [[proc.thyroid-fine-needle-aspiration|fine-needle aspiration]] samples cells for cytology. Results are reported in standard categories from benign to malignant, with some indeterminate categories that may need repeat sampling, molecular tests or surgery.',
              'Exact size thresholds for sampling differ between guideline systems; follow local practice.',
            ],
          },
          {
            title: 'Concerning features and cancer',
            body: [
              'Clinical red flags: rapid growth, a hard fixed lump, a new hoarse voice, enlarged neck nodes, previous radiation to the neck in childhood and a family history of thyroid cancer.',
              'Papillary cancer is the commonest type and usually grows slowly; treatment ranges from surveillance of small low-risk cancers to [[proc.thyroidectomy|thyroidectomy]], sometimes followed by radioactive iodine.',
              'A large goiter can narrow the windpipe: [[find.stridor|stridor]] or breathlessness lying flat needs urgent assessment.',
              'Misconception: "every lump needs a biopsy." Sampling is guided by TSH and ultrasound features; many small nodules only need watching.',
            ],
          },
        ],
        checks: [
          check(L_NODULES, 1, 'Thyroid nodules', 'decision', 2,
            'A thyroid nodule is found on a neck scan done for another reason. What is the first test?',
            [
              'Immediate thyroidectomy',
              'Fine-needle aspiration of the nodule',
              'A serum TSH',
              'A pituitary MRI',
            ],
            2,
            'TSH sets the path: a low TSH points to a hyperfunctioning nodule and a scan; a normal or high TSH leads to a dedicated ultrasound. Sampling comes after that.',
            ['cond.thyroid-nodules-and-cancer', 'lab.tsh', 'proc.thyroid-ultrasound'], [ATA_NODULES]),
          check(L_NODULES, 2, 'Thyroid nodules', 'interpretation', 2,
            'Which ultrasound feature raises the concern that a nodule is malignant?',
            [
              'A purely fluid-filled (cystic) nodule',
              'Smooth regular edges',
              'A spongy appearance with many tiny cysts',
              'Tiny bright calcifications within a solid hypoechoic nodule',
            ],
            3,
            'Microcalcifications in a solid, darker nodule are among the higher-risk features. Purely cystic and spongiform nodules are usually benign.',
            ['proc.thyroid-ultrasound', 'proc.thyroid-fine-needle-aspiration'], [ATA_NODULES]),
          check(L_NODULES, 3, 'Thyroid nodules', 'safety', 2,
            'A patient with a large goiter reports noisy breathing and breathlessness when lying flat. Why does this need urgent assessment?',
            [
              'The goiter may be compressing the trachea',
              'It means the thyroid is overactive',
              'It is a normal finding with any goiter',
              'It indicates low calcium',
            ],
            0,
            'A goiter, especially one extending behind the breastbone, can narrow the airway; stridor is a warning of significant narrowing.',
            ['find.goiter', 'find.stridor', 'anat.trachea'], [ATA_NODULES]),
        ],
        summary: [
          'Thyroid nodules are common and mostly benign.',
          'Assess in order: TSH, then ultrasound, then fine-needle aspiration when features and size justify it.',
          'Rapid growth, a hard fixed lump, hoarseness, neck nodes or stridor need prompt review.',
        ],
      },

      // 6 ─ hyperparathyroidism and calcium disorders
      {
        id: L_CALCIUM,
        title: 'Hyperparathyroidism and calcium disorders',
        objectives: [
          'Distinguish primary hyperparathyroidism from cancer-related hypercalcemia using PTH.',
          'Describe the symptoms and complications of high and low calcium.',
          'Outline the principles of treating symptomatic hypercalcemia and hypocalcemia.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'PTH decides the cause',
            body: [
              'In [[cond.hypercalcemia|hypercalcemia]] the first step is to measure PTH. A high or inappropriately normal PTH with high calcium means primary [[cond.hyperparathyroidism|hyperparathyroidism]], usually a single benign adenoma of one [[anat.parathyroid-glands|parathyroid gland]].',
              'A suppressed PTH points elsewhere, most importantly cancer (through bone spread or tumor-made PTH-related peptide), or vitamin D excess.',
              'An inherited condition with low urine calcium (familial hypocalciuric hypercalcemia) can mimic primary hyperparathyroidism and does not need surgery.',
            ],
          },
          {
            title: 'Symptoms and complications',
            body: [
              'Many people with primary hyperparathyroidism have no symptoms and are found on a routine [[lab.calcium|calcium]] test.',
              'Higher levels cause thirst and frequent urination, constipation, abdominal pain, tiredness, low mood and confusion. Long-term effects include [[cond.kidney-stones|kidney stones]], bone loss ([[cond.osteoporosis|osteoporosis]]) and fractures.',
              'Secondary hyperparathyroidism is different: the parathyroids respond appropriately to low calcium or vitamin D, or to [[cond.chronic-kidney-disease|chronic kidney disease]], so calcium is low or normal.',
            ],
          },
          {
            title: 'Treatment principles',
            body: [
              'Parathyroid surgery cures most primary hyperparathyroidism; guidelines set criteria for who benefits, based on calcium level, bone density, kidney involvement and age.',
              'Symptomatic or severe hypercalcemia is treated first with intravenous fluids, because high calcium causes urine losses and dehydration; drugs that slow bone breakdown are added under specialist guidance, and the cause is treated.',
              'Thiazide diuretics and calcium or vitamin D supplements can raise calcium and are reviewed.',
            ],
          },
          {
            title: 'Low calcium',
            body: [
              '[[cond.hypocalcemia|Hypocalcemia]] has three common causes: loss of parathyroid function after neck surgery, vitamin D deficiency and low [[lab.magnesium|magnesium]]. Check albumin or [[lab.ionized-calcium|ionized calcium]] first.',
              'Symptoms are tingling around the mouth and fingers, cramps, [[find.tetany|tetany]], seizures and a long QT interval. Severe symptoms need intravenous calcium per protocol with cardiac monitoring.',
              'Misconception: "low albumin means low calcium." It lowers the total measurement while the active ionized calcium may be normal.',
            ],
          },
        ],
        activity: {
          id: 'tool.lab-explorer',
          prompt:
            'Open total calcium and ionized calcium in the lab explorer. Read how albumin affects the total value and list the high and low causes that the page links to endocrine conditions.',
        },
        checks: [
          check(L_CALCIUM, 1, 'Calcium disorders', 'interpretation', 2,
            'A patient has a high calcium and a suppressed PTH. Which cause is most important to look for?',
            [
              'Primary hyperparathyroidism',
              'Vitamin D deficiency',
              'Cancer',
              'Secondary hyperparathyroidism from kidney disease',
            ],
            2,
            'A suppressed PTH means the parathyroids are responding normally to high calcium, so the cause is outside them; cancer is the key cause to exclude. Primary hyperparathyroidism has a high or inappropriately normal PTH.',
            ['cond.hypercalcemia', 'lab.calcium', 'cond.hyperparathyroidism'], [PTH_2022]),
          check(L_CALCIUM, 2, 'Calcium disorders', 'decision', 2,
            'A confused, dehydrated patient has a markedly raised calcium. What is the first treatment principle?',
            [
              'Restrict fluids',
              'Rehydrate with intravenous fluids',
              'Give calcium supplements',
              'Start a thiazide diuretic',
            ],
            1,
            'High calcium impairs urine concentration, causing water loss; rehydration restores kidney calcium excretion. Thiazides and calcium supplements would raise calcium further.',
            ['cond.hypercalcemia', 'cond.hyperparathyroidism'], [PTH_2022]),
          check(L_CALCIUM, 3, 'Calcium disorders', 'safety', 2,
            'A patient with low calcium does not improve with calcium replacement. Which other level should be checked?',
            [
              'TSH',
              'Glucose',
              'Cortisol',
              'Magnesium',
            ],
            3,
            'Low magnesium impairs PTH release and action, so calcium stays low until magnesium is corrected.',
            ['cond.hypocalcemia', 'lab.magnesium'], [OPENSTAX]),
        ],
        summary: [
          'High calcium: check PTH. High or normal PTH means primary hyperparathyroidism; suppressed PTH raises cancer.',
          'Severe hypercalcemia is treated first with fluids; surgery cures most primary hyperparathyroidism.',
          'Low calcium: check albumin or ionized calcium and magnesium; severe symptoms need IV calcium with monitoring.',
        ],
      },
    ],
  },
];

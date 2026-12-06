import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Endocrine courses B: "Endocrine emergencies" (core), "Endocrine diagnostics and treatment" (core) and
 * "Hormones and the rest of the body" (advanced). Lessons teach the reasoning and the order of priorities and link to
 * the canonical condition, drug, procedure and lab pages for the detail. No doses, rates or volumes beyond the widely
 * standardised teaching points named in the authoring guide. Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const ADA = 'src.ada-standards';
const DKA_2024 = 'src.dka-consensus-2024';
const HYPO_ES = 'src.hypoglycemia-es-2023';
const AI_ES = 'src.adrenal-insufficiency-es-2016';
const JTA_STORM = 'src.thyroid-storm-jta-2016';
const ATA_HYPER = 'src.hyperthyroidism-ata-2016';
const ATA_HYPO = 'src.hypothyroidism-ata-2014';
const ATA_NODULES = 'src.thyroid-nodules-ata-2015';
const PTH_2022 = 'src.hyperparathyroidism-2022';
const PIT_ES = 'src.hypopituitarism-es-2016';
const DI_2019 = 'src.diabetes-insipidus-2019';
const PHEO_ES = 'src.pheochromocytoma-es-2014';
const ALDO_ES = 'src.aldosteronism-es-2016';
const CUSHING_ES = 'src.cushing-es-2008';
const TIETZ = 'src.tietz';
const KDIGO_CKD = 'src.kdigo-ckd-2024';
const SSC = 'src.ssc-2021';
const WILLIAMS = 'src.williams-obstetrics';

const FOUND = 'endocrine.course.foundations';
const ASSESS = 'endocrine.course.assessment';
const COMMON = 'endocrine.course.common-conditions';
const EMERG = 'endocrine.course.emergencies';
const DIAG = 'endocrine.course.diagnostics-and-treatment';
const INTEG = 'endocrine.course.integration';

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

// ─── Course 4: Endocrine emergencies ─────────────────────────────────────────
const L_HYPO = `${EMERG}.hypoglycemia`;
const L_DKA = `${EMERG}.diabetic-ketoacidosis`;
const L_HHS = `${EMERG}.hyperosmolar-hyperglycemic-state`;
const L_ADRENAL = `${EMERG}.adrenal-crisis`;
const L_THYROID = `${EMERG}.thyroid-storm-and-myxedema-coma`;
const L_CALCIUM = `${EMERG}.severe-calcium-disorders`;
const L_APOPLEXY = `${EMERG}.pituitary-apoplexy`;

const EMERGENCIES: ModuleCourse = {
  id: EMERG,
  system: 'endocrine',
  title: 'Endocrine emergencies',
  summary:
    'Recognize the hormone and glucose emergencies that kill quickly but respond to early, ordered treatment: low glucose, the two hyperglycemic crises, adrenal crisis, the thyroid extremes, severe calcium disorders and pituitary apoplexy.',
  audience:
    'EMTs, paramedics, nurses, nursing and medical students and emergency clinicians. Assumes the foundations course; each lesson states what is within a role and what needs escalation.',
  level: 'core',
  prerequisites: [FOUND, ASSESS],
  sources: [ADA, DKA_2024, HYPO_ES, AI_ES, JTA_STORM, ATA_HYPER, ATA_HYPO, PTH_2022, PIT_ES, TIETZ, OPENSTAX],
  review: 'draft',
  lessons: [
    // 1 ─ hypoglycemia
    {
      id: L_HYPO,
      title: 'Hypoglycemia',
      objectives: [
        'Recognize the autonomic and neuroglycopenic symptoms of low blood glucose, including when warning symptoms are missing.',
        'Choose a treatment route that is safe for the patient\'s level of consciousness.',
        'Explain why some causes of hypoglycemia return after a first successful treatment.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'The confused driver',
          body: [
            'A man is found parked across two lanes, sweaty, slurring and irritable. Bystanders think he is drunk. A glucose check takes less than a minute and changes everything.',
            'Low blood glucose ([[cond.hypoglycemia|hypoglycemia]]) is the endocrine emergency most often met outside hospital, and it can imitate intoxication, [[cond.ischemic-stroke|stroke]], a [[cond.seizure|seizure]] or psychiatric illness. Check glucose in anyone with an [[find.altered-mental-status|altered mental state]].',
          ],
        },
        {
          title: 'How low is low, and how it feels',
          body: [
            'In people with diabetes, the American Diabetes Association Standards of Care describe: level 1 below 70 mg/dL (3.9 mmol/L), level 2 below 54 mg/dL (3.0 mmol/L), and level 3 (severe) when the person needs help from someone else, whatever the number.',
            'Autonomic symptoms come from the [[phys.counterregulatory-hormones|counterregulatory]] surge of epinephrine: shaking, sweating, palpitations, anxiety and hunger.',
            'Neuroglycopenic symptoms come from the brain running short of fuel: confusion, odd behavior, slurred speech, weakness on one side, seizures and coma ([[find.hypoglycemia-symptoms]]).',
            'After repeated lows, or with long-standing diabetes, the warning symptoms can fade ([[find.hypoglycemia-unawareness]]). Beta-blockers such as [[metoprolol]] can also blunt the tremor and palpitations.',
          ],
        },
        {
          title: 'Why it happens',
          body: [
            'Most episodes are a mismatch between [[drug.insulin|insulin]] or a [[drug.sulfonylureas|sulfonylurea]] and food, exercise or alcohol. [[drug.metformin|Metformin]], [[drug.dpp4-inhibitors|DPP-4 inhibitors]] and [[drug.glp1-receptor-agonists|GLP-1 receptor agonists]] used alone rarely cause it.',
            'Reduced clearance of insulin or sulfonylureas in [[cond.chronic-kidney-disease|kidney disease]], alcohol (which blocks new glucose production by the liver), [[cond.adrenal-insufficiency|adrenal insufficiency]], [[cond.sepsis|sepsis]] and [[cond.acute-liver-failure|liver failure]] all lower the floor.',
          ],
        },
        {
          title: 'Treat by the route that is safe',
          body: [
            'Confirm with [[proc.capillary-glucose-testing|a capillary glucose]] when you can, but do not delay treatment of a strongly suspected low because a meter is not at hand ([[proc.hypoglycemia-treatment]]).',
            'Awake and able to swallow: fast-acting carbohydrate by mouth (the commonly taught amount is about 15–20 g of glucose), recheck after about 15 minutes, repeat if still low, then a longer-acting snack or meal.',
            'Not able to swallow safely: nothing by mouth. [[glucagon|Glucagon]] (injected or intranasal, which trained lay people can give) or intravenous [[dextrose]] by clinicians whose protocol allows it. Glucagon works poorly when liver glycogen is depleted, as in prolonged fasting or heavy alcohol use.',
          ],
        },
        {
          title: 'It may come back',
          body: [
            'Sulfonylureas and long-acting insulins keep acting for many hours, so glucose can fall again after a good first response. These patients often need observation, repeated checks and sometimes admission.',
            'Misconception: "the number is normal now, so it is over." A normal reading shows the treatment worked; it does not show that the cause has gone. Ask what caused it, and whether the same plan will cause it again tonight.',
            'Recurrent or severe episodes call for a review of the treatment plan, education of family in glucagon use and, where available, a [[dev.continuous-glucose-monitor|continuous glucose monitor]] with low alerts.',
          ],
        },
      ],
      activity: {
        id: 'tool.glucose-insulin-lab',
        prompt:
          'Place a long-acting insulin profile on the timeline, then skip lunch and add an afternoon of exercise. Watch where glucose dips and when glucagon rises. Then add a meal and see how the curve recovers.',
      },
      checks: [
        check(L_HYPO, 1, 'Hypoglycemia', 'decision', 1,
          'A woman with type 1 diabetes is drowsy, does not follow commands and cannot protect her airway well. Her capillary glucose is 38 mg/dL. Which treatment is appropriate?',
          [
            'Orange juice by mouth, held to her lips',
            'Glucose gel squeezed between her cheek and gum while she lies flat',
            'Glucagon by injection or intranasal route, or intravenous dextrose if a trained clinician can give it',
            'Wait 15 minutes and recheck, as meters often read low',
          ],
          2,
          'A person who cannot swallow safely must not be given anything by mouth because of the risk of aspiration; parenteral glucagon or IV dextrose raises glucose without that risk. Waiting is harmful in a level 3 event.',
          ['cond.hypoglycemia', 'proc.hypoglycemia-treatment', 'glucagon', 'dextrose'], [ADA, HYPO_ES]),
        check(L_HYPO, 2, 'Hypoglycemia', 'interpretation', 2,
          'A man taking a sulfonylurea is treated for hypoglycemia and improves fully. Why is discharge straight after the first normal reading a concern?',
          [
            'The drug keeps stimulating insulin release for hours, so glucose may fall again',
            'Dextrose given intravenously always causes rebound hyperglycemia',
            'Sulfonylureas block the glucagon response permanently',
          ],
          0,
          'Sulfonylureas have long effects, made longer in kidney disease, so recurrence is common and observation is needed. They do not permanently block glucagon.',
          ['drug.sulfonylureas', 'cond.hypoglycemia', 'cond.chronic-kidney-disease'], [ADA, HYPO_ES]),
        check(L_HYPO, 3, 'Hypoglycemia', 'recall', 1,
          'Which symptom comes from the brain lacking glucose rather than from the epinephrine response?',
          ['Sweating', 'Palpitations', 'Tremor', 'Confusion and slurred speech'],
          3,
          'Confusion, odd behavior and slurred speech are neuroglycopenic. Sweating, palpitations and tremor are autonomic, driven by the counterregulatory surge, and can be missing in hypoglycemia unawareness.',
          ['find.hypoglycemia-symptoms', 'phys.counterregulatory-hormones', 'find.hypoglycemia-unawareness'], [ADA, OPENSTAX]),
      ],
      summary: [
        'Check glucose in anyone with an altered mental state; hypoglycemia mimics stroke, seizure and intoxication.',
        'Oral carbohydrate only if the patient can swallow safely; otherwise glucagon or IV dextrose within scope.',
        'Sulfonylureas and long-acting insulin can cause the low to return: observe and find the cause.',
      ],
    },

    // 2 ─ DKA
    {
      id: L_DKA,
      title: 'Diabetic ketoacidosis',
      objectives: [
        'Explain how a lack of insulin produces ketones, acidosis and dehydration together.',
        'State the three parts of the diagnosis and why glucose can be only modestly raised.',
        'Put the first priorities in order: fluids, potassium, insulin, glucose and the trigger.',
        'Recognize the classic treatment errors: low potassium, stopping insulin too early, missing the cause.',
      ],
      minutes: 15,
      sections: [
        {
          title: 'Vomiting, deep breathing and abdominal pain',
          body: [
            'A 19-year-old has been vomiting for a day. She breathes deeply and fast, her breath smells fruity, and she has abdominal pain. She has lost weight over the past month and has been drinking constantly.',
            'This is a common first presentation of [[cond.type-1-diabetes|type 1 diabetes]]: [[cond.diabetic-ketoacidosis|diabetic ketoacidosis]] (DKA). The deep, sighing breaths are [[find.kussmaul-breathing|Kussmaul breathing]], the lungs blowing off carbon dioxide to offset an acid load.',
          ],
        },
        {
          title: 'One missing hormone, three problems',
          body: [
            'Without enough [[phys.insulin-action|insulin]], and with glucagon, cortisol and epinephrine high ([[phys.counterregulatory-hormones]]), the liver pours out glucose and fat is broken down without restraint.',
            'Fatty acids reach the liver and are turned into ketone bodies ([[phys.ketogenesis]]). Ketones are acids; they use up [[lab.bicarbonate|bicarbonate]] and open an [[lab.anion-gap|anion gap]] [[find.metabolic-acidosis|metabolic acidosis]].',
            'High glucose spills into the urine and drags water and salt with it (osmotic diuresis), so the patient becomes dehydrated and loses sodium, [[lab.potassium|potassium]], phosphate and magnesium.',
          ],
        },
        {
          title: 'Making the diagnosis',
          body: [
            'Three things together: raised glucose (or known diabetes), raised ketones ([[lab.ketones]], blood beta-hydroxybutyrate preferred) and acidosis (low [[lab.ph|pH]] or low bicarbonate). Exact thresholds are set in the 2024 hyperglycemic crises consensus report and local protocols.',
            'Glucose is not always very high. "Euglycemic" DKA occurs with SGLT2 inhibitors such as [[empagliflozin]], in pregnancy and with poor food intake, so check ketones in an unwell person with diabetes even when glucose looks unremarkable.',
            'Serum potassium is often normal or high at first, even though the body as a whole has lost a great deal: acidosis and lack of insulin keep potassium outside the cells.',
          ],
        },
        {
          title: 'The order of treatment',
          body: [
            'Fluids first: isotonic [[drug.crystalloids|crystalloid]] restores circulation, improves kidney perfusion and on its own lowers glucose ([[proc.intravenous-fluid-therapy]]).',
            'Know the potassium before insulin. Insulin drives potassium into cells and can unmask severe [[cond.hypokalemia|hypokalemia]], which causes arrhythmias. Protocols replace potassium and hold insulin when the level is below a set threshold.',
            'Insulin by [[proc.insulin-infusion|intravenous infusion]] switches off ketone production. The target is the acidosis, not the glucose: when glucose falls, add [[dextrose]] and keep the insulin running until the ketoacidosis has resolved.',
            'Find and treat the trigger: missed insulin, infection, a new diagnosis, [[nstemi|myocardial infarction]], pancreatitis or drugs. Before stopping the infusion, give subcutaneous basal insulin so there is no gap.',
          ],
        },
        {
          title: 'Errors that harm',
          body: [
            'Not rechecking potassium often enough as it falls. Stopping insulin because glucose is normal while ketones persist. Too little glucose with the insulin, causing hypoglycemia. Missing the infection that started it all.',
            'Cerebral edema is a feared complication, mainly in children and young adults; a headache, slowing heart rate or falling consciousness during treatment needs urgent senior review.',
            'Role limits: EMTs recognize, check glucose and transport; paramedics may start fluids per protocol; insulin infusion belongs to the hospital team with frequent monitoring.',
          ],
        },
      ],
      activity: {
        id: 'tool.dka-trainer',
        prompt:
          'Run the trainer once doing everything in the textbook order. Then run it again but start insulin before checking potassium, and once more stopping insulin when glucose normalises. Note which values the model flags and why.',
      },
      checks: [
        check(L_DKA, 1, 'Diabetic ketoacidosis', 'decision', 2,
          'A patient in DKA has a serum potassium below the protocol threshold on arrival. What should happen before the insulin infusion is started?',
          [
            'Nothing; insulin will correct the potassium',
            'Give a diuretic to bring the potassium into range',
            'Start bicarbonate to shift potassium out of cells',
            'Replace potassium and recheck it, because insulin will push the level lower',
          ],
          3,
          'Insulin moves potassium into cells; starting it with a low level risks dangerous hypokalemia and arrhythmia. Total body potassium is depleted in DKA even when the first value looks normal.',
          ['cond.diabetic-ketoacidosis', 'cond.hypokalemia', 'lab.potassium', 'proc.insulin-infusion'], [DKA_2024]),
        check(L_DKA, 2, 'Diabetic ketoacidosis', 'interpretation', 2,
          'Six hours into treatment, glucose is 190 mg/dL but the anion gap is still wide and ketones remain high. What is the right step?',
          [
            'Continue the insulin infusion and add dextrose to the fluids',
            'Stop the insulin infusion because glucose is near target',
            'Switch to oral fluids and discharge with follow-up',
          ],
          0,
          'Insulin is given to stop ketone production; glucose falls faster than the acidosis clears. Adding dextrose lets insulin continue without hypoglycemia. Stopping insulin now restarts ketogenesis.',
          ['cond.diabetic-ketoacidosis', 'lab.anion-gap', 'lab.ketones', 'dextrose'], [DKA_2024]),
        check(L_DKA, 3, 'Diabetic ketoacidosis', 'recall', 1,
          'Why does a patient with DKA breathe deeply and quickly?',
          [
            'Fluid in the lungs from the large volume of intravenous fluid',
            'To breathe off carbon dioxide and partly offset the metabolic acidosis',
            'Because high glucose irritates the respiratory center directly',
            'Because ketones narrow the airways',
          ],
          1,
          'Kussmaul breathing is respiratory compensation for a metabolic acidosis. It is present before any fluid is given, so fluid overload is not the explanation.',
          ['find.kussmaul-breathing', 'find.metabolic-acidosis', 'phys.respiratory-compensation'], [DKA_2024, OPENSTAX]),
      ],
      summary: [
        'DKA is insulin lack plus counterregulatory excess: ketones, acidosis and dehydration together.',
        'Fluids first; know the potassium before insulin; keep insulin going with added glucose until the acidosis clears.',
        'Always look for the trigger, and check ketones in SGLT2 inhibitor users even when glucose is modest.',
      ],
    },

    // 3 ─ HHS
    {
      id: L_HHS,
      title: 'Hyperosmolar hyperglycemic state',
      objectives: [
        'Distinguish the hyperosmolar hyperglycemic state from DKA by its time course, glucose, osmolality and ketones.',
        'Explain why fluid replacement is the main treatment and why correction must be gradual.',
        'Name the triggers and complications to look for, including thrombosis.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Drowsy, dry and very sweet',
          body: [
            'An 82-year-old with [[cond.type-2-diabetes|type 2 diabetes]] has been drowsy for two days. Her mouth is parched and her glucose meter reads "HI". She has a chest infection and has hardly drunk anything.',
            'This is the [[cond.hyperosmolar-hyperglycemic-state|hyperosmolar hyperglycemic state]] (HHS): extreme [[find.hyperglycemia|hyperglycemia]] and dehydration that develop over days to weeks, often in older adults who cannot respond to thirst.',
          ],
        },
        {
          title: 'How it differs from DKA',
          body: [
            'In HHS there is usually still enough insulin to stop fat breakdown and ketone production, but not enough to control glucose. So glucose climbs very high, often far higher than in DKA, with little or no ketosis and little acidosis.',
            'Weeks of osmotic diuresis remove large amounts of water. Serum [[lab.osmolality|osmolality]] rises, and the brain responds with drowsiness, confusion, seizures or focal signs that can mimic a [[cond.ischemic-stroke|stroke]].',
            'Effective osmolality can be estimated as twice the sodium plus glucose (mg/dL) divided by 18. Mixed pictures with features of both DKA and HHS are common.',
          ],
        },
        {
          title: 'Treatment: water back, slowly',
          body: [
            'Fluid replacement is the core treatment and alone brings glucose down a long way ([[proc.intravenous-fluid-therapy]]). Monitor volume closely in older people and in [[hfref|heart failure]] or [[cond.chronic-kidney-disease|kidney disease]].',
            'The aim is a steady fall in osmolality over the first day, not a fast one. The brain has adapted to the high osmolality; correcting too quickly can shift water into brain cells.',
            'As glucose falls, the measured [[lab.sodium|sodium]] usually rises, because glucose was drawing water out of cells and diluting it. A falling osmolality matters more than the sodium alone.',
            'Insulin is used, but many protocols start it later or at a lower intensity than in DKA, once fluids alone stop lowering glucose. Potassium is monitored and replaced as in DKA.',
          ],
        },
        {
          title: 'Triggers and complications',
          body: [
            'Infection ([[cond.pneumonia|pneumonia]], [[cond.urinary-tract-infection|urinary infection]]), [[nstemi|myocardial infarction]], stroke, glucocorticoids, thiazides, and simply not drinking enough are common triggers.',
            'Thick, concentrated blood raises the risk of venous and arterial thrombosis, so prevention of clots is part of care unless contraindicated.',
            'Other risks: [[cond.acute-kidney-injury|acute kidney injury]], [[cond.rhabdomyolysis|rhabdomyolysis]], aspiration from reduced consciousness, and fluid overload from treatment.',
          ],
        },
      ],
      activity: {
        id: 'tool.dka-trainer',
        prompt:
          'Open the comparison panel and set the DKA and HHS patterns side by side. List three values that separate them and one that does not.',
      },
      checks: [
        check(L_HHS, 1, 'Hyperglycemic crises', 'interpretation', 2,
          'Which pattern fits the hyperosmolar hyperglycemic state rather than DKA?',
          [
            'Glucose moderately raised, high ketones, pH low, onset over hours',
            'Normal glucose, high ketones, recent start of an SGLT2 inhibitor',
            'Very high glucose, high osmolality, little ketosis, developing over days',
          ],
          2,
          'HHS develops slowly with extreme hyperglycemia and hyperosmolality but little ketosis, because some insulin still blocks fat breakdown. The second pattern describes euglycemic DKA.',
          ['cond.hyperosmolar-hyperglycemic-state', 'cond.diabetic-ketoacidosis', 'lab.osmolality'], [DKA_2024]),
        check(L_HHS, 2, 'Hyperglycemic crises', 'decision', 2,
          'Why is the osmolality in HHS brought down gradually rather than as fast as possible?',
          [
            'Because brain cells have adapted to the high osmolality and a rapid fall can draw water into them',
            'Because intravenous fluids are in short supply in most departments',
            'Because insulin works only when osmolality is high',
            'Because a fast fall always causes hypokalemia',
          ],
          0,
          'Brain cells adapt to a hyperosmolar environment; a rapid fall lets water move into them and risks cerebral edema. Potassium falls with insulin, not with osmolality as such.',
          ['cond.hyperosmolar-hyperglycemic-state', 'phys.osmolality-and-tonicity', 'proc.intravenous-fluid-therapy'], [DKA_2024]),
        check(L_HHS, 3, 'Hyperglycemic crises', 'safety', 2,
          'During HHS treatment, which additional risk should prompt prevention measures because of the concentrated blood?',
          ['Thrombosis', 'Hypercalcemia', 'Thyroid storm', 'Bronchospasm'],
          0,
          'Dehydration and hyperviscosity raise the risk of venous and arterial clots, so thromboprophylaxis is usually part of care unless contraindicated.',
          ['cond.hyperosmolar-hyperglycemic-state', 'pulmonary-embolism', 'cond.ischemic-stroke'], [DKA_2024]),
      ],
      summary: [
        'HHS: days to weeks, extreme glucose and osmolality, little ketosis, older patients, high mortality risk.',
        'Fluids are the main treatment; bring osmolality down steadily, and watch sodium rise as glucose falls.',
        'Look for the trigger and prevent clots.',
      ],
    },

    // 4 ─ adrenal crisis
    {
      id: L_ADRENAL,
      title: 'Adrenal crisis',
      objectives: [
        'Recognize adrenal crisis in a patient who is vomiting, hypotensive and known to take steroids or to have adrenal insufficiency.',
        'Explain why hydrocortisone must not wait for test results.',
        'Describe how sick-day rules and emergency kits prevent crises.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Low pressure that fluids do not fix',
          body: [
            'A 45-year-old who has taken prednisolone for years for [[cond.asthma|asthma]] has had gastroenteritis for two days and could not keep her tablets down. She is grey, confused and her blood pressure stays low after a fluid bolus.',
            'Without cortisol, blood vessels respond poorly to catecholamines and the body cannot meet stress. This is [[cond.adrenal-crisis|adrenal crisis]], a life-threatening complication of [[cond.adrenal-insufficiency|adrenal insufficiency]].',
          ],
        },
        {
          title: 'Who is at risk',
          body: [
            'Primary adrenal insufficiency (the adrenal glands fail, often autoimmune): both cortisol and aldosterone are missing.',
            'Secondary: the pituitary fails to make ACTH ([[cond.hypopituitarism]]). Aldosterone is largely preserved because it is controlled by the [[phys.raas|renin–angiotensin system]].',
            'By far the most common: suppression of the [[phys.hpa-axis|HPA axis]] by long-term [[drug.systemic-corticosteroids|glucocorticoid]] treatment, followed by stopping it suddenly or by an illness that needs more cortisol than the tablets provide.',
          ],
        },
        {
          title: 'Recognizing it',
          body: [
            'Hypotension or shock out of keeping with the illness, vomiting, abdominal pain, profound weakness, confusion and sometimes fever.',
            'Laboratory clues: low [[lab.sodium|sodium]], low [[lab.glucose|glucose]] and, in primary disease, high [[lab.potassium|potassium]] ([[hyperkalemia]]). [[find.addisonian-hyperpigmentation|Darkened skin]] suggests long-standing primary disease.',
            'It is easily mistaken for [[cond.septic-shock|septic shock]] or [[cond.gastroenteritis|gastroenteritis]], and the two can coexist.',
          ],
        },
        {
          title: 'Treat first, confirm later',
          body: [
            'Give [[drug.hydrocortisone|hydrocortisone]] by injection immediately, in the dose set by the protocol. If a blood sample for [[lab.cortisol|cortisol]] (and ACTH) can be drawn without delay, take it first, but never wait for the result.',
            'Isotonic fluid for the circulation, [[dextrose]] for low glucose, cardiac monitoring if potassium is high, and a search for the trigger.',
            'High-dose hydrocortisone also has mineralocorticoid effect, so [[drug.fludrocortisone|fludrocortisone]] is not needed in the acute phase. Formal testing such as the [[proc.acth-stimulation-test|ACTH stimulation test]] comes later.',
            'Many patients carry an emergency hydrocortisone injection and a steroid card. In many systems EMS crews may give the patient\'s own hydrocortisone under protocol; ask about it early.',
          ],
        },
        {
          title: 'Prevention',
          body: [
            '[[proc.sick-day-rules|Sick-day rules]]: increase the oral dose during fever or illness as written in the patient\'s plan, and switch to injection if vomiting.',
            'Steroid cover around surgery and procedures, medical alert identification, and education of the family are standard parts of care. A [[cond.hypopituitarism|pituitary cause]] needs the same precautions.',
          ],
        },
      ],
      activity: {
        id: 'tool.thyroid-axis-lab',
        prompt:
          'Open the cortisol axis tab. Compare primary adrenal failure with suppression by long-term steroid treatment and note what happens to ACTH in each.',
      },
      checks: [
        check(L_ADRENAL, 1, 'Adrenal crisis', 'decision', 2,
          'A patient on long-term steroids is hypotensive and vomiting. A cortisol level has been sent and will take hours. What is the next step?',
          [
            'Wait for the cortisol result before giving steroids, to avoid masking the diagnosis',
            'Give hydrocortisone now and continue fluids',
            'Give fludrocortisone tablets and observe',
            'Arrange an ACTH stimulation test for the morning',
          ],
          1,
          'Adrenal crisis is treated on suspicion; delay can be fatal. Oral fludrocortisone is useless in a vomiting patient and unnecessary with high-dose hydrocortisone.',
          ['cond.adrenal-crisis', 'drug.hydrocortisone', 'lab.cortisol'], [AI_ES]),
        check(L_ADRENAL, 2, 'Adrenal crisis', 'interpretation', 3,
          'Why is high potassium expected in primary adrenal insufficiency but usually not in insufficiency caused by pituitary failure?',
          [
            'Pituitary failure raises insulin, which lowers potassium',
            'Primary failure also damages the kidneys',
            'In primary failure aldosterone is lost too; in pituitary failure aldosterone is still driven by the renin–angiotensin system',
          ],
          2,
          'Aldosterone excretes potassium and retains sodium; its production depends mainly on angiotensin II and potassium, not ACTH, so it is preserved in secondary disease.',
          ['cond.adrenal-insufficiency', 'phys.raas', 'hyperkalemia', 'cond.hypopituitarism'], [AI_ES, OPENSTAX]),
        check(L_ADRENAL, 3, 'Adrenal crisis', 'safety', 1,
          'Which instruction is part of standard sick-day advice for a person with adrenal insufficiency?',
          [
            'Increase the steroid dose during fever or illness as in the written plan, and use the injection if vomiting',
            'Stop steroids during a stomach upset until able to eat',
            'Halve the dose during illness to reduce side effects',
            'Take extra fludrocortisone instead of hydrocortisone when unwell',
          ],
          0,
          'Illness raises the need for cortisol; stopping or reducing the dose is how most crises start. Vomiting means tablets are not absorbed, so injection is needed.',
          ['proc.sick-day-rules', 'cond.adrenal-crisis', 'drug.hydrocortisone'], [AI_ES]),
      ],
      summary: [
        'Suspect adrenal crisis in shock with vomiting in anyone on long-term steroids or with known adrenal disease.',
        'Hydrocortisone first, by injection; tests later. Fluids, glucose and the trigger follow.',
        'Sick-day rules, emergency kits and alert cards prevent most crises.',
      ],
    },

    // 5 ─ thyroid storm and myxedema coma
    {
      id: L_THYROID,
      title: 'Thyroid storm and myxedema coma',
      objectives: [
        'Recognize thyroid storm as decompensated thyrotoxicosis with fever, tachycardia, agitation and organ dysfunction.',
        'List the parallel treatment aims in thyroid storm and why their order matters.',
        'Recognize myxedema coma and explain why steroids, ventilatory support and gentle rewarming come with thyroid hormone.',
      ],
      minutes: 15,
      sections: [
        {
          title: 'Two ends of one axis',
          body: [
            'Thyroid hormone sets the pace of almost every tissue ([[phys.thyroid-hormone-physiology]]). At the extremes, too much drives the body into overload and too little lets it run down until the brain, heart and breathing fail.',
            'Both are rare, both are usually triggered by another illness, and both are diagnosed clinically: the blood tests confirm thyroid dysfunction but do not by themselves say how severe it is.',
          ],
        },
        {
          title: 'Thyroid storm: recognizing it',
          body: [
            '[[cond.thyroid-storm|Thyroid storm]] is life-threatening [[cond.hyperthyroidism|thyrotoxicosis]], most often in [[cond.graves-disease|Graves disease]]. Features: high fever, sweating, marked tachycardia or [[atrial-fibrillation|atrial fibrillation]], heart failure, agitation, delirium or coma, vomiting, diarrhea and jaundice.',
            'Triggers include infection, surgery, childbirth, an iodine load (for example contrast), trauma and stopping [[drug.antithyroid-drugs|antithyroid drugs]].',
            'Scoring systems such as the Burch–Wartofsky score and the Japan Thyroid Association criteria support the diagnosis. Free T4 is often no higher than in uncomplicated thyrotoxicosis, so the number does not separate the two.',
          ],
        },
        {
          title: 'Thyroid storm: treatment aims',
          body: [
            'Block the effects on the heart and nervous system with a beta-blocker (propranolol is commonly used; [[esmolol]] is an option when a short-acting drug is wanted), with caution in heart failure.',
            'Stop new hormone synthesis with a thionamide ([[drug.antithyroid-drugs]]); then block release of stored hormone with iodine, given after the thionamide so the gland cannot use the iodine to make more.',
            'Glucocorticoids ([[drug.hydrocortisone]]) reduce conversion of T4 to T3 and cover possible adrenal reserve limits. Cooling with acetaminophen and physical measures; salicylates are avoided because they can raise free hormone.',
            'Treat the trigger and manage in intensive care. Atrial fibrillation needs attention to anticoagulation and rate control as the thyroid settles.',
          ],
        },
        {
          title: 'Myxedema coma',
          body: [
            '[[cond.myxedema-coma|Myxedema coma]] is decompensated [[cond.hypothyroidism|hypothyroidism]]: an older person, often in winter, with confusion or coma, hypothermia, slow pulse, low blood pressure and slow breathing. "Coma" is a misnomer; many are drowsy rather than unconscious.',
            'Common findings: [[cond.hypercapnic-respiratory-failure|hypoventilation with CO2 retention]], [[cond.hyponatremia|low sodium]], low glucose and pericardial effusion. Triggers: infection, cold exposure, sedatives and opioids, and stopped [[drug.levothyroxine|levothyroxine]].',
            'Treatment in intensive care: support breathing (often with ventilation), intravenous thyroid hormone, and hydrocortisone until coexisting adrenal insufficiency is excluded, because thyroid hormone raises cortisol demand.',
            'Rewarm passively with blankets; active external rewarming can dilate vessels and drop the blood pressure. Avoid sedatives, correct sodium cautiously and look for infection.',
          ],
        },
      ],
      activity: {
        id: 'tool.thyroid-axis-lab',
        prompt:
          'Set primary hyperthyroidism, then primary hypothyroidism. Predict TSH and free T4 before revealing them, and list the clinical features the tool shows for each extreme.',
      },
      checks: [
        check(L_THYROID, 1, 'Thyroid emergencies', 'decision', 3,
          'In thyroid storm, why is iodine given only after a thionamide has been started?',
          [
            'Iodine is ineffective unless the patient is beta-blocked',
            'Given first, the gland could use the iodine to make more hormone',
            'Thionamides neutralize iodine in the gut',
            'Iodine causes hypothermia unless the thionamide is already present',
          ],
          1,
          'Iodine blocks release of stored hormone, but without synthesis blocked it can also be used as substrate for new hormone. Thionamides block the organification step first.',
          ['cond.thyroid-storm', 'drug.antithyroid-drugs', 'phys.thyroid-hormone-physiology'], [JTA_STORM, ATA_HYPER]),
        check(L_THYROID, 2, 'Thyroid emergencies', 'safety', 2,
          'An older patient with suspected myxedema coma is about to receive intravenous thyroid hormone. What else is routinely given until adrenal insufficiency is excluded?',
          ['Hydrocortisone', 'A loop diuretic', 'An antithyroid drug', 'Insulin'],
          0,
          'Coexisting adrenal insufficiency is possible, and thyroid hormone increases cortisol clearance and demand, which could precipitate adrenal crisis.',
          ['cond.myxedema-coma', 'drug.hydrocortisone', 'cond.adrenal-insufficiency'], [ATA_HYPO]),
        check(L_THYROID, 3, 'Thyroid emergencies', 'interpretation', 2,
          'A patient with known Graves disease has a temperature of 40.1 °C, a heart rate of 160/min in atrial fibrillation and new delirium after pneumonia. Which statement is correct?',
          [
            'Thyroid storm can be excluded unless free T4 is far higher than in previous tests',
            'Delirium points away from a thyroid cause',
            'This presentation fits thyroid storm; treatment should start on clinical grounds',
          ],
          2,
          'Thyroid storm is a clinical diagnosis supported by scoring systems; hormone levels do not separate storm from uncomplicated thyrotoxicosis. Altered mental status is a key feature.',
          ['cond.thyroid-storm', 'atrial-fibrillation', 'cond.graves-disease'], [JTA_STORM, ATA_HYPER]),
      ],
      summary: [
        'Thyroid storm: fever, tachycardia or AF, agitation and organ dysfunction; diagnose clinically and treat on several fronts at once.',
        'Block effects, block synthesis, then block release; add steroids and treat the trigger.',
        'Myxedema coma: support breathing, give thyroid hormone with hydrocortisone, rewarm gently, avoid sedatives.',
      ],
    },

    // 6 ─ calcium
    {
      id: L_CALCIUM,
      title: 'Severe hypercalcemia and hypocalcemia',
      objectives: [
        'Recognize the symptoms of severe hypercalcemia and its two commonest causes.',
        'Explain why rehydration is the first treatment of hypercalcemia.',
        'Recognize symptomatic hypocalcemia and the role of magnesium and monitoring when calcium is given.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Why calcium matters at the bedside',
          body: [
            'Calcium sets the excitability of nerve and muscle and is needed for every heartbeat ([[phys.calcium-homeostasis]]). Too much makes cells sluggish; too little makes them fire on their own.',
            'Total [[lab.calcium|calcium]] depends on [[lab.albumin|albumin]]; when albumin or acid–base status is abnormal, an [[lab.ionized-calcium|ionized calcium]] gives the active fraction.',
          ],
        },
        {
          title: 'Severe hypercalcemia',
          body: [
            '[[cond.hypercalcemia|Hypercalcemia]] causes thirst and passing a lot of urine, [[find.constipation|constipation]], nausea, abdominal pain, confusion and drowsiness, [[cond.kidney-stones|kidney stones]] and a short QT interval.',
            'The two commonest causes are [[cond.hyperparathyroidism|primary hyperparathyroidism]] (usually milder, found in clinic) and cancer (often severe and rapid, found in hospital). Other causes include excess vitamin D and immobilisation.',
            'High calcium makes the kidney unable to concentrate urine, so the patient loses water, kidney function falls, less calcium is excreted, and calcium rises further: a vicious circle.',
          ],
        },
        {
          title: 'Treating hypercalcemia',
          body: [
            'Rehydration with isotonic fluid breaks the circle and is the first step ([[proc.intravenous-fluid-therapy]]); watch for fluid overload in heart or kidney disease.',
            'Drugs that slow bone breakdown ([[drug.bisphosphonates|bisphosphonates]]) take days to work; calcitonin acts within hours but briefly. Dialysis is an option in severe kidney failure.',
            'Loop diuretics such as [[furosemide]] are no longer a routine treatment; if used, it is only after the volume deficit is corrected.',
            'Find the cause: [[lab.phosphate|phosphate]], parathyroid hormone and kidney function separate the main groups.',
          ],
        },
        {
          title: 'Severe hypocalcemia',
          body: [
            '[[cond.hypocalcemia|Hypocalcemia]] causes tingling around the mouth and in the fingers, muscle cramps, [[find.tetany|tetany]] with Chvostek and Trousseau signs, laryngospasm, seizures and a long QT interval.',
            'Causes: removal or damage of the parathyroids during [[proc.thyroidectomy|thyroid surgery]], [[cond.hypomagnesemia|low magnesium]], vitamin D deficiency, [[cond.acute-pancreatitis|pancreatitis]], massive transfusion and kidney failure.',
            'Symptomatic or severe hypocalcemia is treated with intravenous calcium under cardiac monitoring (calcium gluconate peripherally; [[calcium-chloride|calcium chloride]] is more irritant and is usually given centrally). Correct magnesium too, or calcium will not stay up.',
          ],
        },
      ],
      checks: [
        check(L_CALCIUM, 1, 'Calcium disorders', 'decision', 2,
          'A confused patient with lung cancer has severe hypercalcemia and is clinically dry. What is the first treatment?',
          [
            'A loop diuretic to increase calcium excretion',
            'Calcium-free oral fluids only',
            'Intravenous isotonic fluid to restore volume and kidney calcium excretion',
            'Immediate parathyroid surgery',
          ],
          2,
          'Hypercalcemia causes water loss that lowers kidney calcium excretion; restoring volume breaks the cycle. Diuretics before rehydration worsen dehydration.',
          ['cond.hypercalcemia', 'proc.intravenous-fluid-therapy', 'drug.bisphosphonates'], [PTH_2022, OPENSTAX]),
        check(L_CALCIUM, 2, 'Calcium disorders', 'interpretation', 2,
          'The day after thyroidectomy a patient has tingling lips and carpopedal spasm. Which explanation is most likely?',
          [
            'Hypocalcemia from parathyroid injury or removal',
            'Hypercalcemia from bone breakdown',
            'Recurrent laryngeal nerve injury',
          ],
          0,
          'The parathyroids sit behind the thyroid and can be damaged or devascularized at surgery. Nerve injury changes the voice, not calcium-related neuromuscular excitability.',
          ['cond.hypocalcemia', 'proc.thyroidectomy', 'anat.parathyroid-glands', 'find.tetany'], [OPENSTAX]),
        check(L_CALCIUM, 3, 'Calcium disorders', 'safety', 3,
          'Hypocalcemia keeps returning despite intravenous calcium. Which laboratory value should be checked and corrected?',
          ['Sodium', 'Glucose', 'Chloride', 'Magnesium'],
          3,
          'Low magnesium impairs parathyroid hormone release and action, so calcium will not stay corrected until magnesium is replaced.',
          ['cond.hypomagnesemia', 'lab.magnesium', 'cond.hypocalcemia'], [OPENSTAX, TIETZ]),
      ],
      summary: [
        'Hypercalcemia: thirst, confusion, constipation and dehydration; rehydrate first, then slow bone breakdown and treat the cause.',
        'Hypocalcemia: tingling, tetany, seizures and long QT; IV calcium with monitoring and correction of magnesium.',
        'Interpret total calcium with albumin, or measure ionized calcium.',
      ],
    },

    // 7 ─ pituitary apoplexy
    {
      id: L_APOPLEXY,
      title: 'Pituitary apoplexy',
      objectives: [
        'Recognize the combination of sudden headache, visual loss and eye movement problems that suggests pituitary apoplexy.',
        'Explain why sudden loss of ACTH makes hydrocortisone urgent.',
        'Name the main differential diagnoses and the imaging that confirms the diagnosis.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'A thunderclap with double vision',
          body: [
            'A 58-year-old develops the worst headache of his life, vomits, and then sees double. One eyelid droops and he cannot see to the sides.',
            '[[cond.pituitary-apoplexy|Pituitary apoplexy]] is sudden bleeding into, or infarction of, the [[anat.pituitary-gland|pituitary gland]], usually into an unknown [[cond.pituitary-adenoma|pituitary adenoma]].',
          ],
        },
        {
          title: 'Why it causes these signs',
          body: [
            'The swelling gland presses upward on the optic chiasm, where the fibers serving the outer fields of vision cross: visual field loss, often in both outer halves, or loss of acuity.',
            'Sideways it presses into the cavernous sinuses, which carry the [[anat.cranial-nerves|cranial nerves]] III, IV and VI: double vision, a drooping lid and a large pupil.',
            'The gland stops releasing ACTH. Without ACTH the adrenals stop making cortisol within hours to days, so [[cond.adrenal-crisis|adrenal crisis]] can follow the headache.',
            'Risk factors include a known adenoma, anticoagulation, major surgery, pregnancy and some pituitary-directed drugs; many patients have none.',
          ],
        },
        {
          title: 'Making the diagnosis',
          body: [
            'The main differential is [[cond.subarachnoid-hemorrhage|subarachnoid hemorrhage]]; [[cond.meningitis|meningitis]] and other causes of sudden [[find.headache|headache]] are also considered.',
            'A [[proc.ct-head|CT head]] may show a mass or blood, but [[proc.pituitary-mri|MRI]] is the most sensitive test for apoplexy.',
            'Send blood for cortisol and the other pituitary hormones, sodium and glucose, and record a formal check of visual acuity, visual fields and eye movements.',
          ],
        },
        {
          title: 'Management',
          body: [
            'Give [[drug.hydrocortisone|hydrocortisone]] promptly when apoplexy is suspected and the patient is unwell, after drawing a cortisol sample if this causes no delay.',
            'Involve neurosurgery and endocrinology early. Some patients need urgent decompression, particularly with worsening vision or consciousness; others are managed conservatively with close monitoring.',
            'Survivors often have lasting [[cond.hypopituitarism|hypopituitarism]] and may develop [[cond.diabetes-insipidus|diabetes insipidus]]. A related event, Sheehan syndrome, is pituitary infarction after severe [[cond.postpartum-hemorrhage|postpartum hemorrhage]].',
          ],
        },
      ],
      checks: [
        check(L_APOPLEXY, 1, 'Pituitary emergencies', 'interpretation', 2,
          'Which combination most suggests pituitary apoplexy rather than another cause of sudden headache?',
          [
            'Headache with fever, rash and neck stiffness',
            'Sudden headache with visual field loss and double vision',
            'Headache that builds over months and is worse in the morning',
            'One-sided throbbing headache with an aura',
          ],
          1,
          'Compression of the optic chiasm and the cranial nerves in the cavernous sinus produces the field loss and double vision. Fever, rash and neck stiffness suggest meningitis.',
          ['cond.pituitary-apoplexy', 'anat.pituitary-gland', 'anat.cranial-nerves'], [PIT_ES, OPENSTAX]),
        check(L_APOPLEXY, 2, 'Pituitary emergencies', 'decision', 2,
          'A patient with suspected pituitary apoplexy is hypotensive and drowsy. Which drug is the priority?',
          ['Desmopressin', 'Levothyroxine', 'Hydrocortisone', 'Fludrocortisone'],
          2,
          'Sudden ACTH loss causes cortisol deficiency, which can be fatal. Thyroid hormone is not given before cortisol is replaced, as it can precipitate adrenal crisis.',
          ['cond.pituitary-apoplexy', 'drug.hydrocortisone', 'cond.adrenal-crisis'], [PIT_ES, AI_ES]),
        check(L_APOPLEXY, 3, 'Pituitary emergencies', 'recall', 1,
          'Which imaging test is most sensitive for pituitary apoplexy?',
          ['Plain skull radiograph', 'Pituitary MRI', 'Neck ultrasound'],
          1,
          'MRI shows the pituitary and any hemorrhage best; CT can miss it, though it is often done first to look for subarachnoid hemorrhage.',
          ['proc.pituitary-mri', 'proc.ct-head', 'cond.pituitary-apoplexy'], [PIT_ES]),
      ],
      summary: [
        'Sudden severe headache with visual loss or eye movement problems: think pituitary apoplexy.',
        'Give hydrocortisone early; ACTH loss can cause adrenal crisis.',
        'MRI confirms; neurosurgery and endocrinology decide on surgery and follow long-term pituitary function.',
      ],
    },
  ],
};

// ─── Course 5: Endocrine diagnostics and treatment ───────────────────────────
const L_METERS = `${DIAG}.glucose-meters-and-cgm`;
const L_INSULIN = `${DIAG}.insulin-types-and-safety`;
const L_ORAL = `${DIAG}.non-insulin-diabetes-medicines`;
const L_THYROID_RX = `${DIAG}.thyroid-treatment`;
const L_STEROIDS = `${DIAG}.steroid-replacement-and-sick-days`;
const L_IMAGING = `${DIAG}.imaging-and-surgery`;

const DIAGNOSTICS: ModuleCourse = {
  id: DIAG,
  system: 'endocrine',
  title: 'Endocrine diagnostics and treatment',
  summary:
    'How glucose is measured, how insulin and the other diabetes medicines work and go wrong, how thyroid and steroid replacement are taught and monitored, and what imaging and surgery of the glands involve.',
  audience:
    'Nurses, nursing and medical students, paramedics and anyone who teaches people with diabetes or gland disease. Assumes the foundations and assessment courses. No doses are given: they follow the drug label and local protocol.',
  level: 'core',
  prerequisites: [FOUND, ASSESS, COMMON],
  sources: [ADA, DKA_2024, HYPO_ES, ATA_HYPO, ATA_HYPER, ATA_NODULES, AI_ES, PIT_ES, PHEO_ES, DI_2019, TIETZ, OPENSTAX],
  review: 'draft',
  lessons: [
    // 1 ─ meters and CGM
    {
      id: L_METERS,
      title: 'Glucose meters and continuous glucose monitors',
      objectives: [
        'Perform and interpret a capillary glucose check, knowing the common sources of error.',
        'Explain why a continuous glucose monitor reading lags behind blood glucose and when to confirm with a fingerstick.',
        'Read the main features of a continuous glucose monitor trace: trend arrows, time in range and alerts.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'A drop of blood, a decision',
          body: [
            'Glucose is the endocrine value most often measured at the bedside, and treatment decisions follow it within minutes. That makes a wrong reading dangerous.',
            'A [[proc.capillary-glucose-testing|capillary glucose]] measures glucose in fingertip blood with a strip and meter. A laboratory [[lab.glucose|glucose]] measures plasma and is the reference.',
          ],
        },
        {
          title: 'Getting a reliable fingerstick',
          body: [
            'Clean and dry the finger: sugar on the skin (fruit, a glucose gel) gives a falsely high reading. Use the side of the fingertip and avoid squeezing hard, which dilutes the sample with tissue fluid.',
            'Check strip expiry and storage, and follow the meter\'s quality-control routine.',
            'Meters are less accurate at extremes, in shock with poor peripheral circulation, with very high or low hematocrit, and with some interfering substances. A reading that does not fit the patient should be confirmed with a laboratory sample, without delaying treatment of a suspected low.',
          ],
        },
        {
          title: 'Continuous glucose monitors',
          body: [
            'A [[dev.continuous-glucose-monitor|continuous glucose monitor]] (CGM) has a small sensor under the skin that measures glucose in the interstitial fluid every few minutes and sends it to a reader or phone.',
            'Interstitial glucose lags behind blood glucose by several minutes. When glucose is changing fast, after a meal, during exercise or after treating a low, the CGM and a fingerstick can disagree, and the fingerstick is usually closer to the truth at that moment.',
            'Trend arrows show the direction and speed of change; alerts warn of highs and lows. Summary reports describe time in range, time below range and variability, and are used to adjust a plan with the clinical team.',
            'Some sensors are affected by certain medicines or by pressure on the sensor during sleep, which can produce false lows. Follow the manufacturer\'s guidance and confirm symptoms that do not match.',
          ],
        },
        {
          title: 'In hospital and in the field',
          body: [
            'Many hospitals still require fingerstick or laboratory confirmation for treatment decisions, even when the patient wears a CGM; policies differ and are changing.',
            'Paired with an [[dev.insulin-pump|insulin pump]], a CGM can drive automated insulin delivery. Ask about both devices on admission and before imaging, as some must be removed for MRI.',
          ],
        },
      ],
      activity: {
        id: 'tool.glucose-insulin-lab',
        prompt:
          'Add a meal and watch the speed of the glucose rise. Imagine a sensor reading a few minutes behind the curve: at which moments would a sensor and a fingerstick disagree most?',
      },
      checks: [
        check(L_METERS, 1, 'Glucose monitoring', 'interpretation', 1,
          'A patient who just ate an orange has a fingerstick glucose of 420 mg/dL but looks well. What is the most likely explanation to exclude first?',
          [
            'Sugar on the skin contaminating the sample',
            'Diabetic ketoacidosis',
            'A faulty laboratory analyzer',
            'Hyperosmolar hyperglycemic state',
          ],
          0,
          'Residual sugar on unwashed fingers gives falsely high readings; wash, dry and repeat. A crisis is possible but should not be assumed from a reading that does not fit the patient.',
          ['proc.capillary-glucose-testing', 'lab.glucose'], [ADA, TIETZ]),
        check(L_METERS, 2, 'Glucose monitoring', 'recall', 2,
          'Why can a continuous glucose monitor read higher than a fingerstick just after a low has been treated?',
          [
            'Sensors only measure ketones',
            'The sensor reads the previous day\'s average',
            'Fingersticks always read low',
            'The sensor measures interstitial glucose, which lags behind blood glucose when it is changing',
          ],
          3,
          'Interstitial glucose follows blood glucose with a delay of minutes, so readings differ most when glucose is changing fast.',
          ['dev.continuous-glucose-monitor', 'proc.capillary-glucose-testing'], [ADA]),
        check(L_METERS, 3, 'Glucose monitoring', 'safety', 2,
          'A patient in shock with cold, poorly perfused hands has a fingerstick glucose that seems inconsistent with their condition. What is the safest approach?',
          [
            'Accept the result because meters are calibrated',
            'Confirm with a venous or arterial laboratory sample, treating a suspected low without waiting',
            'Repeat the fingerstick on the same finger after squeezing it hard',
          ],
          1,
          'Poor peripheral perfusion makes capillary readings unreliable; confirm with a laboratory sample. Hard squeezing adds tissue fluid and more error.',
          ['proc.capillary-glucose-testing', 'lab.glucose', 'cond.hypoglycemia'], [TIETZ]),
      ],
      summary: [
        'Clean, dry fingers and a free-flowing drop give reliable fingersticks; confirm readings that do not fit.',
        'CGM measures interstitial glucose and lags behind blood glucose when levels change fast.',
        'Ask about CGMs and pumps on admission; local policy decides when a CGM value can guide treatment.',
      ],
    },

    // 2 ─ insulin
    {
      id: L_INSULIN,
      title: 'Insulin: types, timing and safe administration',
      objectives: [
        'Describe basal, mealtime and correction insulin and how their action profiles differ.',
        'Explain why insulin is a high-alert medicine and name the commonest administration errors.',
        'Explain why people with type 1 diabetes must never go without basal insulin.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Replacing a rhythm, not just a number',
          body: [
            'The healthy pancreas releases a steady background of [[phys.insulin-action|insulin]] all day and night plus bursts with each meal ([[phys.glucose-homeostasis]]). Insulin treatment tries to copy that pattern.',
            'People with [[cond.type-1-diabetes|type 1 diabetes]] need [[drug.insulin|insulin]] to live. Many people with [[cond.type-2-diabetes|type 2 diabetes]] also need it as their own production declines.',
          ],
        },
        {
          title: 'Types by timing',
          body: [
            'Basal (long-acting or intermediate) insulin covers the liver\'s glucose output between meals and overnight.',
            'Mealtime (rapid-acting or short-acting) insulin covers the rise after food; correction doses bring a high reading down. Premixed insulins combine both in one injection.',
            'Each type has an onset, a peak and a duration. Lows happen where a peak meets missed food or extra activity; highs happen where action wanes before the next dose.',
            'Intravenous insulin acts within minutes and stops within minutes, which is why it is used as a controlled [[proc.insulin-infusion|infusion]] in crises and why any gap when the infusion stops must be covered.',
          ],
        },
        {
          title: 'Giving it safely',
          body: [
            'Insulin is a high-alert medicine: errors cause severe harm. Classic errors are the wrong type (similar names and pens), writing "U" for units (misread as a zero), wrong syringe, and doses given without food.',
            'Pens are for one person only, even with a new needle. Rotate [[proc.insulin-injection|injection sites]] to avoid lumpy fat (lipohypertrophy), which absorbs insulin unpredictably.',
            'Check glucose and food plans before mealtime doses, and know the hospital\'s hypoglycemia protocol ([[proc.hypoglycemia-treatment]]).',
          ],
        },
        {
          title: 'Never stop basal insulin in type 1 diabetes',
          body: [
            'Without any insulin, a person with type 1 diabetes moves toward [[cond.diabetic-ketoacidosis|ketoacidosis]] within hours. When they are fasting, unwell or not eating, mealtime insulin may be reduced but basal insulin continues, adjusted by the team ([[proc.sick-day-rules]]).',
            'An [[dev.insulin-pump|insulin pump]] delivers only rapid-acting insulin; if it fails or is removed without a substitute, there is no background insulin at all.',
            'Misconception: "no food, no insulin." This applies to mealtime insulin only.',
          ],
        },
      ],
      activity: {
        id: 'tool.glucose-insulin-lab',
        prompt:
          'Switch the physiology to absent insulin secretion. Place a long-acting profile alone, then add rapid-acting profiles at meals. Remove the long-acting profile and see what happens overnight.',
      },
      checks: [
        check(L_INSULIN, 1, 'Insulin', 'safety', 1,
          'A patient with type 1 diabetes is fasting for surgery. Which statement is correct?',
          [
            'All insulin should be stopped until they eat again',
            'Only mealtime insulin is ever given in hospital',
            'Basal insulin continues, often adjusted; stopping it risks ketoacidosis',
            'Insulin pumps can be removed without replacement because they hold a reserve',
          ],
          2,
          'Type 1 diabetes means no endogenous insulin; without basal insulin ketoacidosis can develop within hours. Pumps deliver only rapid-acting insulin and have no background reserve.',
          ['drug.insulin', 'cond.type-1-diabetes', 'cond.diabetic-ketoacidosis', 'dev.insulin-pump'], [ADA]),
        check(L_INSULIN, 2, 'Insulin', 'recall', 1,
          'Why should "U" not be written as an abbreviation for units on insulin orders?',
          [
            'It can be misread as a zero, causing a tenfold overdose',
            'Pharmacies cannot dispense insulin ordered that way',
            'It refers to a different measurement system',
          ],
          0,
          'A handwritten U can look like a 0, so 10U can be read as 100. "Units" is written in full.',
          ['drug.insulin', 'proc.insulin-injection'], [ADA]),
        check(L_INSULIN, 3, 'Insulin', 'interpretation', 2,
          'A patient\'s glucose is repeatedly high in the morning despite well-controlled daytime values. Which insulin is most likely involved?',
          ['Mealtime insulin before lunch', 'The correction dose at dinner', 'An intravenous insulin infusion', 'The basal insulin covering overnight'],
          3,
          'Overnight and fasting glucose reflects liver output, which basal insulin controls. Daytime meal insulin acts on daytime peaks. Adjustments are made by the prescriber.',
          ['drug.insulin', 'phys.glucose-homeostasis'], [ADA, OPENSTAX]),
      ],
      summary: [
        'Basal insulin covers the background; mealtime and correction doses cover food and highs.',
        'Insulin is high-alert: check type, write "units" in full, one pen per person, rotate sites.',
        'People with type 1 diabetes always need basal insulin, even when not eating.',
      ],
    },

    // 3 ─ non-insulin medicines
    {
      id: L_ORAL,
      title: 'Non-insulin diabetes medicines',
      objectives: [
        'Match each main class of non-insulin diabetes medicine to its mechanism.',
        'Name the key safety problem of each class: hypoglycemia, lactic acidosis, euglycemic ketoacidosis, gastrointestinal effects.',
        'Explain why some classes are chosen for their heart and kidney benefits as well as for glucose.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Many targets, one goal',
          body: [
            '[[cond.type-2-diabetes|Type 2 diabetes]] combines [[phys.insulin-action|insulin resistance]] with failing insulin secretion. Each medicine class acts on a different part of that problem.',
            'Choice depends on the person: heart and kidney disease, weight, risk of hypoglycemia, cost and preference. Current American Diabetes Association standards weigh these factors rather than following a single ladder.',
          ],
        },
        {
          title: 'The main classes',
          body: [
            '[[drug.metformin|Metformin]] lowers glucose output from the liver. It rarely causes hypoglycemia on its own; gastrointestinal upset is common. It is held when kidney function falls sharply or in conditions with poor tissue oxygen, because of a rare risk of lactic acidosis ([[lab.lactate]]).',
            '[[drug.sulfonylureas|Sulfonylureas]] make beta cells release insulin whatever the glucose level, so they can cause prolonged hypoglycemia, especially in older people and kidney disease.',
            '[[drug.dpp4-inhibitors|DPP-4 inhibitors]] and [[drug.glp1-receptor-agonists|GLP-1 receptor agonists]] act through the incretin system ([[phys.gut-hormones]]): insulin release only when glucose is high, less glucagon. GLP-1 agonists also slow stomach emptying and reduce appetite, causing nausea and weight loss.',
            'SGLT2 inhibitors such as [[empagliflozin]] make the kidney pass glucose in the urine. They protect against [[hfref|heart failure]] and progression of [[cond.diabetic-kidney-disease|diabetic kidney disease]], but raise the risk of genital infections and euglycemic [[cond.diabetic-ketoacidosis|ketoacidosis]].',
          ],
        },
        {
          title: 'Safety in acute illness',
          body: [
            'When someone is vomiting, dehydrated or acutely unwell, several of these medicines can harm: metformin and SGLT2 inhibitors are commonly paused, as written in sick-day guidance and local protocol ([[proc.sick-day-rules]]).',
            'Before surgery and during fasting, SGLT2 inhibitors are usually stopped some days in advance because of ketoacidosis risk; check ketones, not only glucose, if such a patient becomes unwell.',
            'Iodinated contrast and metformin: practice varies with kidney function; follow local policy ([[cond.contrast-associated-kidney-injury]]).',
          ],
        },
      ],
      checks: [
        check(L_ORAL, 1, 'Diabetes medicines', 'interpretation', 2,
          'A patient taking an SGLT2 inhibitor is vomiting and breathing fast, with a glucose of 180 mg/dL. Which test is most important to add?',
          ['Thyroid function', 'Blood ketones and acid–base status', 'Serum calcium', 'Cortisol'],
          1,
          'SGLT2 inhibitors can cause ketoacidosis with near-normal glucose; ketones and a blood gas reveal it.',
          ['empagliflozin', 'cond.diabetic-ketoacidosis', 'lab.ketones', 'panel.vbg'], [ADA, DKA_2024]),
        check(L_ORAL, 2, 'Diabetes medicines', 'recall', 1,
          'Which diabetes medicine class most often causes hypoglycemia when used without insulin?',
          ['Metformin', 'DPP-4 inhibitors', 'Sulfonylureas'],
          2,
          'Sulfonylureas release insulin regardless of glucose. Metformin and incretin-based drugs rarely cause hypoglycemia on their own.',
          ['drug.sulfonylureas', 'cond.hypoglycemia'], [ADA]),
        check(L_ORAL, 3, 'Diabetes medicines', 'recall', 2,
          'How do GLP-1 receptor agonists lower glucose?',
          [
            'By making the kidney pass glucose in the urine',
            'By blocking glucose absorption in the gut completely',
            'By increasing insulin release when glucose is high, lowering glucagon and slowing stomach emptying',
            'By replacing insulin entirely',
          ],
          2,
          'They mimic an incretin hormone: glucose-dependent insulin release, less glucagon, slower gastric emptying and less appetite. Glucose excretion in urine is the SGLT2 mechanism.',
          ['drug.glp1-receptor-agonists', 'phys.gut-hormones'], [ADA]),
      ],
      summary: [
        'Metformin: liver glucose output; SGLT2: urine glucose; incretins: glucose-dependent insulin; sulfonylureas: insulin regardless.',
        'Sulfonylureas cause lows; SGLT2 inhibitors can cause ketoacidosis with modest glucose.',
        'Pause the right drugs in acute illness, following the written plan and local policy.',
      ],
    },

    // 4 ─ thyroid treatment
    {
      id: L_THYROID_RX,
      title: 'Thyroid hormone replacement and antithyroid treatment',
      objectives: [
        'Explain how levothyroxine is taken and why TSH is rechecked only after several weeks.',
        'Describe the three treatment options for hyperthyroidism and their main risks.',
        'Recognize the warning signs of agranulocytosis in a patient taking an antithyroid drug.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Replacing a slow hormone',
          body: [
            '[[drug.levothyroxine|Levothyroxine]] is synthetic T4, used to treat [[cond.hypothyroidism|hypothyroidism]]. The body converts it to the active T3 ([[phys.thyroid-hormone-physiology]]).',
            'It is taken once a day on an empty stomach, apart from calcium, iron and some other drugs that block its absorption. Consistency matters more than the exact time.',
            'Its long half-life means a dose change takes weeks to reach a new steady state, so [[lab.tsh|TSH]] is rechecked after an interval of weeks, not days.',
            'Too much causes the features of [[cond.hyperthyroidism|hyperthyroidism]] and, over years, [[atrial-fibrillation|atrial fibrillation]] and bone loss ([[cond.osteoporosis]]); older people and those with heart disease are started more cautiously.',
          ],
        },
        {
          title: 'Three ways to treat an overactive gland',
          body: [
            '[[drug.antithyroid-drugs|Antithyroid drugs]] (thionamides) block hormone synthesis. Methimazole is used for most patients; propylthiouracil is preferred in early pregnancy and in thyroid storm in some protocols.',
            '[[proc.radioactive-iodine|Radioactive iodine]] is taken up by the gland and destroys it over weeks to months, usually leaving hypothyroidism. It is not used in pregnancy or breastfeeding and can worsen [[find.exophthalmos|Graves eye disease]].',
            '[[proc.thyroidectomy|Surgery]] removes the gland, giving a quick and permanent result, with lifelong levothyroxine afterwards.',
            'Beta-blockers control symptoms while definitive treatment takes effect.',
          ],
        },
        {
          title: 'Rare but serious side effects',
          body: [
            'Agranulocytosis (a dangerous fall in neutrophils) is a rare reaction to thionamides. Patients are taught to stop the drug and seek an urgent [[lab.absolute-neutrophil-count|neutrophil count]] if they develop fever or a sore throat.',
            'Liver injury can occur, more with propylthiouracil; rash and joint pain are more common and less dangerous.',
            'Misconception: "a normal TSH a week after starting treatment proves the dose is right." TSH changes slowly and can stay suppressed for months after hyperthyroidism, so free T4 guides early treatment.',
          ],
        },
      ],
      activity: {
        id: 'tool.thyroid-axis-lab',
        prompt:
          'Select levothyroxine excess, then primary hypothyroidism. Predict TSH and free T4 before revealing them, and explain why the two patterns sit in opposite corners of the map.',
      },
      checks: [
        check(L_THYROID_RX, 1, 'Thyroid treatment', 'safety', 1,
          'A patient started on methimazole three weeks ago calls with fever and a sore throat. What is the correct advice?',
          [
            'Stop the medicine and get an urgent neutrophil count',
            'Double the dose, as fever means the thyroid is still overactive',
            'Continue as normal and gargle with salt water',
          ],
          0,
          'Fever and sore throat on a thionamide may signal agranulocytosis, which can progress to severe infection. The drug is stopped until a neutrophil count is checked.',
          ['drug.antithyroid-drugs', 'lab.absolute-neutrophil-count'], [ATA_HYPER]),
        check(L_THYROID_RX, 2, 'Thyroid treatment', 'interpretation', 2,
          'A patient\'s levothyroxine dose was increased four days ago. Why is it not useful to recheck TSH now?',
          [
            'TSH cannot be measured in people taking levothyroxine',
            'TSH is only measured once a year',
            'Levothyroxine acts on T3, not TSH',
            'The long half-life means it takes weeks to reach a new steady state',
          ],
          3,
          'Levothyroxine has a half-life of about a week, so TSH is rechecked after several weeks, when the new level has settled.',
          ['drug.levothyroxine', 'lab.tsh'], [ATA_HYPO]),
        check(L_THYROID_RX, 3, 'Thyroid treatment', 'recall', 2,
          'Which treatment for hyperthyroidism is avoided in pregnancy and breastfeeding?',
          ['Thyroidectomy in the second trimester', 'Beta-blockers for symptoms', 'Radioactive iodine', 'Propylthiouracil in the first trimester'],
          2,
          'Radioactive iodine crosses the placenta and enters breast milk, where it can damage the infant\'s thyroid.',
          ['proc.radioactive-iodine', 'cond.graves-disease', 'drug.antithyroid-drugs'], [ATA_HYPER]),
      ],
      summary: [
        'Levothyroxine on an empty stomach, apart from calcium and iron; check TSH after weeks, not days.',
        'Hyperthyroidism: antithyroid drugs, radioactive iodine or surgery, with beta-blockers for symptoms.',
        'Fever or sore throat on a thionamide: stop it and check neutrophils urgently.',
      ],
    },

    // 5 ─ steroids
    {
      id: L_STEROIDS,
      title: 'Steroid replacement and sick-day rules',
      objectives: [
        'Explain how replacement with hydrocortisone and fludrocortisone mimics normal adrenal output.',
        'Teach the main sick-day rules for steroid replacement and for diabetes.',
        'Identify patients on long-term glucocorticoids who need the same precautions.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Replacing what the adrenal makes',
          body: [
            'The [[anat.adrenal-cortex|adrenal cortex]] makes cortisol (a glucocorticoid) and aldosterone (a mineralocorticoid). In [[cond.adrenal-insufficiency|adrenal insufficiency]] one or both must be replaced for life.',
            '[[drug.hydrocortisone|Hydrocortisone]] replaces cortisol, usually split through the day with the largest dose in the morning to imitate the normal [[phys.circadian-hormone-rhythms|daily rhythm]].',
            '[[drug.fludrocortisone|Fludrocortisone]] replaces aldosterone in primary disease. Salt craving, dizziness on standing and high renin suggest too little; swelling, high blood pressure and low potassium suggest too much.',
          ],
        },
        {
          title: 'Sick-day rules for steroids',
          body: [
            'During fever or illness, the glucocorticoid dose is increased as written in the patient\'s plan; the usual teaching is to double or triple it until recovered ([[proc.sick-day-rules]]).',
            'If vomiting or unable to take tablets, use the emergency injection and seek medical help. Carry a steroid card or alert identification.',
            'Before surgery, labour or major procedures, extra steroid cover is planned in advance.',
          ],
        },
        {
          title: 'Not only Addison disease',
          body: [
            'Anyone taking [[drug.systemic-corticosteroids|systemic glucocorticoids]] at significant doses for weeks or more may have a suppressed [[phys.hpa-axis|HPA axis]]. Stopping suddenly or being acutely ill can precipitate [[cond.adrenal-crisis|adrenal crisis]].',
            'These patients are tapered rather than stopped and need the same awareness during illness and surgery. Long-term steroids also cause [[find.cushingoid-features|Cushingoid features]], high glucose and bone loss.',
          ],
        },
        {
          title: 'Sick-day rules in diabetes',
          body: [
            'Illness raises glucose through stress hormones. People with diabetes are taught to keep taking basal insulin, check glucose and (in type 1) ketones more often, drink fluids, and seek help when ketones rise or vomiting persists.',
            'Some tablets (metformin, SGLT2 inhibitors and others) are paused during dehydrating illness as written in their plan.',
          ],
        },
      ],
      activity: {
        id: 'tool.thyroid-axis-lab',
        prompt:
          'On the cortisol axis tab, set long-term glucocorticoid treatment and then stop it suddenly. Note why the axis cannot respond at once.',
      },
      checks: [
        check(L_STEROIDS, 1, 'Steroid replacement', 'recall', 1,
          'Why is the largest hydrocortisone dose usually taken in the morning?',
          [
            'To imitate the normal morning peak of cortisol',
            'Because it is absorbed only on waking',
            'To prevent night-time hypoglycemia',
          ],
          0,
          'Cortisol normally peaks in the early morning and falls through the day; split dosing copies this rhythm.',
          ['drug.hydrocortisone', 'phys.circadian-hormone-rhythms'], [AI_ES, OPENSTAX]),
        check(L_STEROIDS, 2, 'Steroid replacement', 'decision', 2,
          'A man with primary adrenal insufficiency has a fever and is vomiting repeatedly. What should he do?',
          [
            'Continue the usual tablets and wait for the fever to settle',
            'Stop fludrocortisone and continue hydrocortisone tablets',
            'Take extra fluids only',
            'Use the emergency hydrocortisone injection and seek medical help',
          ],
          3,
          'Vomiting stops tablet absorption at the time when cortisol need is highest; injection and urgent review prevent crisis.',
          ['proc.sick-day-rules', 'cond.adrenal-crisis', 'drug.hydrocortisone'], [AI_ES]),
        check(L_STEROIDS, 3, 'Steroid replacement', 'interpretation', 2,
          'A patient on fludrocortisone has new ankle swelling, high blood pressure and low potassium. What do these suggest?',
          [
            'Too little mineralocorticoid replacement',
            'Too much mineralocorticoid replacement',
            'Hypothyroidism',
            'Hypoglycemia',
          ],
          1,
          'Excess mineralocorticoid retains sodium and water and wastes potassium. Too little causes salt craving and postural dizziness.',
          ['drug.fludrocortisone', 'cond.hypokalemia', 'phys.raas'], [AI_ES]),
      ],
      summary: [
        'Hydrocortisone replaces cortisol in a daily rhythm; fludrocortisone replaces aldosterone in primary disease.',
        'Illness: increase steroid per plan; vomiting: injection and help.',
        'Long-term steroid users need the same caution; never stop them suddenly.',
      ],
    },

    // 6 ─ imaging and surgery
    {
      id: L_IMAGING,
      title: 'Imaging and surgery of the endocrine glands',
      objectives: [
        'Describe how thyroid ultrasound and fine-needle aspiration decide which nodules need treatment.',
        'Recognize the early complications of thyroid and parathyroid surgery, especially a neck hematoma and low calcium.',
        'Explain why pituitary imaging and surgery are followed by checks of water balance, and why a pheochromocytoma needs medical preparation before surgery.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Thyroid: picture, then needle',
          body: [
            '[[proc.thyroid-ultrasound|Ultrasound]] describes size, content and features of [[cond.thyroid-nodules-and-cancer|thyroid nodules]]. Features such as solid content, irregular margins and microcalcifications raise suspicion.',
            '[[proc.thyroid-fine-needle-aspiration|Fine-needle aspiration]] samples cells from nodules chosen by size and appearance, following systems such as those in the American Thyroid Association guideline.',
            'Most nodules are benign. A [[lab.tsh|TSH]] is checked first: a low TSH suggests a hot (overactive) nodule, which is rarely cancer.',
          ],
        },
        {
          title: 'After thyroidectomy',
          body: [
            'A bleed under the neck wound ([[proc.thyroidectomy]]) can compress the airway within hours. Rapid neck swelling, stridor or difficulty breathing is an emergency: call for senior help at once; local protocols cover opening the wound.',
            'Low calcium from parathyroid injury ([[cond.hypocalcemia]]) causes tingling and tetany in the first days.',
            'Injury to the recurrent laryngeal nerve changes the voice; bilateral injury can cause [[find.stridor|stridor]] and airway obstruction.',
            'After total thyroidectomy, lifelong [[drug.levothyroxine|levothyroxine]] is needed.',
          ],
        },
        {
          title: 'Pituitary',
          body: [
            '[[proc.pituitary-mri|Pituitary MRI]] shows adenomas and their relation to the optic chiasm. Many tiny lesions found by chance need only follow-up.',
            'Surgery is usually through the nose (transsphenoidal). Afterwards, sodium and urine output are watched closely: [[cond.diabetes-insipidus|diabetes insipidus]] and later [[cond.siadh|SIADH]] can each occur, sometimes one after the other.',
            'Hormone replacement, including cover with hydrocortisone, follows the endocrine team\'s plan ([[cond.hypopituitarism]]).',
          ],
        },
        {
          title: 'Adrenal',
          body: [
            'CT or MRI characterizes adrenal masses, often found incidentally. Hormone tests come first to show whether a mass is making cortisol, aldosterone or catecholamines ([[proc.dexamethasone-suppression-test]]).',
            'Before removing a [[cond.pheochromocytoma|pheochromocytoma]], patients are prepared with alpha-blockade ([[drug.alpha-blockers]]) to prevent dangerous surges of blood pressure during surgery; beta-blockers are added only after alpha-blockade.',
            'After removal of a cortisol-secreting adrenal tumor, the other adrenal is suppressed and steroid cover is needed.',
          ],
        },
      ],
      checks: [
        check(L_IMAGING, 1, 'Endocrine surgery', 'safety', 2,
          'Two hours after thyroidectomy a patient\'s neck is rapidly swelling and they are developing stridor. What is the priority?',
          [
            'Give oral calcium and recheck in an hour',
            'Call for immediate senior help to relieve the hematoma and secure the airway',
            'Arrange a thyroid ultrasound in the morning',
            'Reassure the patient that swelling is normal after surgery',
          ],
          1,
          'A hematoma under the wound can compress the airway quickly; it is treated as an airway emergency, following local protocol for wound opening.',
          ['proc.thyroidectomy', 'find.stridor', 'cond.upper-airway-obstruction'], [ATA_NODULES]),
        check(L_IMAGING, 2, 'Endocrine surgery', 'decision', 3,
          'Why is a patient with a pheochromocytoma given an alpha-blocker before a beta-blocker?',
          [
            'Beta-blockers alone leave alpha-mediated vasoconstriction unopposed and can raise blood pressure further',
            'Alpha-blockers are cheaper',
            'Beta-blockers worsen hypoglycemia only in pheochromocytoma',
            'Alpha-blockers shrink the tumor',
          ],
          0,
          'Blocking beta-2 mediated vasodilation while catecholamines still act on alpha receptors can cause a hypertensive crisis.',
          ['cond.pheochromocytoma', 'drug.alpha-blockers', 'phys.adrenal-catecholamines'], [PHEO_ES]),
        check(L_IMAGING, 3, 'Endocrine surgery', 'interpretation', 2,
          'The day after transsphenoidal pituitary surgery a patient passes large volumes of dilute urine and the sodium is rising. Which condition is most likely?',
          ['SIADH', 'Hypothyroidism', 'Diabetes insipidus', 'Adrenal crisis'],
          2,
          'Damage to the posterior pituitary or its stalk reduces ADH, causing dilute polyuria and rising sodium; SIADH produces the opposite pattern.',
          ['cond.diabetes-insipidus', 'proc.pituitary-mri', 'cond.siadh'], [DI_2019, PIT_ES]),
      ],
      summary: [
        'Thyroid nodules: TSH, ultrasound, then fine-needle aspiration by risk.',
        'After thyroid surgery: watch the airway, the voice and the calcium.',
        'After pituitary surgery: watch urine and sodium. Before pheochromocytoma surgery: alpha-blockade first.',
      ],
    },
  ],
};

// ─── Course 6: Hormones and the rest of the body ─────────────────────────────
const L_COMPLICATIONS = `${INTEG}.diabetes-and-target-organs`;
const L_BP = `${INTEG}.hormones-and-blood-pressure`;
const L_ACID = `${INTEG}.glucose-potassium-and-acid-base`;
const L_WATER = `${INTEG}.water-balance-and-sodium`;
const L_PREG = `${INTEG}.hormones-in-pregnancy`;
const L_CRIT = `${INTEG}.critical-illness-and-stress`;

const INTEGRATION: ModuleCourse = {
  id: INTEG,
  system: 'endocrine',
  title: 'Hormones and the rest of the body',
  summary:
    'Follow hormones out of the glands and into the heart, vessels, kidneys, eyes, nerves, pregnancy and critical illness, and see why so many problems in other systems have an endocrine cause or consequence.',
  audience:
    'Learners who have completed the common conditions and emergencies courses: nursing and medical students, paramedics, emergency and critical care clinicians.',
  level: 'advanced',
  prerequisites: [COMMON, EMERG],
  sources: [ADA, KDIGO_CKD, ALDO_ES, PHEO_ES, CUSHING_ES, AI_ES, PIT_ES, DI_2019, DKA_2024, ATA_HYPO, SSC, WILLIAMS, TIETZ, OPENSTAX],
  review: 'draft',
  lessons: [
    // 1 ─ diabetes complications
    {
      id: L_COMPLICATIONS,
      title: 'Diabetes and the heart, kidneys, eyes and nerves',
      objectives: [
        'Distinguish microvascular from macrovascular complications of diabetes.',
        'Explain why heart attacks in diabetes may be painless and why foot wounds go unnoticed.',
        'List the routine screening that finds complications early.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'High glucose damages vessels',
          body: [
            'Years of [[find.hyperglycemia|high glucose]] damage the lining of blood vessels and the nerves they feed. Blood pressure, lipids and smoking add to the damage.',
            'Small-vessel (microvascular) damage affects the eyes, kidneys and nerves. Large-vessel (macrovascular) damage causes coronary disease, [[cond.ischemic-stroke|stroke]] and peripheral arterial disease.',
          ],
        },
        {
          title: 'Kidneys and eyes',
          body: [
            '[[cond.diabetic-kidney-disease|Diabetic kidney disease]] shows first as albumin in the urine ([[lab.uacr]]) and later as falling [[lab.egfr|eGFR]]. It is a leading cause of [[cond.end-stage-kidney-disease|kidney failure]].',
            'Blood pressure control, ACE inhibitors or ARBs such as [[lisinopril]] in albuminuria, and SGLT2 inhibitors such as [[empagliflozin]] slow progression (KDIGO and ADA guidance).',
            'Diabetic retinopathy can threaten sight before symptoms appear, which is why [[proc.diabetic-eye-screening|regular eye screening]] matters.',
          ],
        },
        {
          title: 'Nerves and feet',
          body: [
            '[[cond.peripheral-neuropathy|Peripheral neuropathy]] starts in the feet ("stocking" distribution): numbness, burning pain and loss of protective sensation.',
            'Without pain, a stone in a shoe or a burn goes unnoticed. With poor blood supply and infection risk, small injuries become a [[cond.diabetic-foot-ulcer|diabetic foot ulcer]] and, at worst, amputation. A [[proc.diabetic-foot-examination|foot examination]] at every review finds risk early.',
            'Autonomic neuropathy can cause postural hypotension, slowed stomach emptying and [[find.hypoglycemia-unawareness|reduced warning of lows]].',
          ],
        },
        {
          title: 'The heart',
          body: [
            'Coronary disease is the leading cause of death in diabetes. Neuropathy can blunt pain, so a heart attack ([[nstemi]], [[anterior-stemi|STEMI]]) may present as breathlessness, fatigue, vomiting or confusion rather than chest pain.',
            'Get a 12-lead ECG early in an unwell person with diabetes and vague symptoms ([[tool.ecg-12-lead]]).',
            'Diabetes also raises the risk of [[hfref|heart failure]]; some glucose-lowering drugs reduce that risk.',
          ],
        },
      ],
      activity: {
        id: 'tool.body-atlas',
        prompt:
          'In the body atlas, find the kidneys, the retina and the coronary arteries. For each, name one complication of diabetes and the test that screens for it.',
      },
      checks: [
        check(L_COMPLICATIONS, 1, 'Diabetes complications', 'interpretation', 2,
          'A 70-year-old with long-standing diabetes has sudden breathlessness and nausea but no chest pain. What should be done early?',
          [
            'Reassure them, since a heart attack without pain is impossible',
            'Check only the glucose',
            'Arrange a routine eye screen',
            'Record a 12-lead ECG because myocardial infarction may be painless in diabetes',
          ],
          3,
          'Autonomic neuropathy can blunt cardiac pain; atypical symptoms deserve an early ECG and troponin.',
          ['nstemi', 'tool.ecg-12-lead', 'lab.troponin'], [ADA]),
        check(L_COMPLICATIONS, 2, 'Diabetes complications', 'recall', 1,
          'Which test detects early diabetic kidney disease?',
          ['Urine albumin-to-creatinine ratio', 'Serum calcium', 'Thyroid-stimulating hormone'],
          0,
          'Albuminuria often appears before eGFR falls, so the urine albumin-to-creatinine ratio is part of annual screening.',
          ['lab.uacr', 'cond.diabetic-kidney-disease', 'lab.egfr'], [KDIGO_CKD, ADA]),
        check(L_COMPLICATIONS, 3, 'Diabetes complications', 'safety', 1,
          'Why is daily foot inspection taught to people with diabetic neuropathy?',
          [
            'Because neuropathy causes swelling that hides the toes',
            'Because loss of protective sensation means injuries can go unnoticed and become ulcers',
            'Because foot inspection lowers blood glucose',
            'Because neuropathy always causes gangrene',
          ],
          1,
          'Without pain, injuries are missed; poor circulation and infection then turn them into ulcers. Gangrene is a possible, not inevitable, outcome.',
          ['cond.peripheral-neuropathy', 'cond.diabetic-foot-ulcer', 'proc.diabetic-foot-examination'], [ADA]),
      ],
      summary: [
        'Microvascular: eyes, kidneys, nerves. Macrovascular: heart, brain, legs.',
        'Screen eyes, urine albumin, eGFR and feet regularly.',
        'Myocardial infarction may be painless in diabetes: think ECG early.',
      ],
    },

    // 2 ─ blood pressure
    {
      id: L_BP,
      title: 'Hormones and blood pressure',
      objectives: [
        'Explain how renin, angiotensin, aldosterone and catecholamines raise blood pressure.',
        'Name the endocrine causes of high blood pressure and the clues that suggest them.',
        'Explain why hormone deficiency can cause low blood pressure.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Hormones set the pressure',
          body: [
            'The [[phys.raas|renin–angiotensin–aldosterone system]] raises pressure by narrowing vessels and making the kidney keep sodium and water. [[phys.adrenal-catecholamines|Catecholamines]] raise heart rate and vessel tone in seconds. Cortisol makes vessels respond to them.',
            'Too much of any of these can cause high blood pressure; too little can cause low pressure and shock.',
          ],
        },
        {
          title: 'Endocrine causes of hypertension',
          body: [
            '[[cond.primary-aldosteronism|Primary aldosteronism]]: the adrenal makes aldosterone without regard to renin. Clues: resistant hypertension, low [[lab.potassium|potassium]] (though many have normal levels), an adrenal mass. Screening uses the aldosterone-to-renin ratio.',
            '[[cond.pheochromocytoma|Pheochromocytoma]]: episodes of headache, sweating and palpitations with surges of pressure, from a catecholamine-secreting tumor.',
            '[[cond.cushing-syndrome|Cushing syndrome]]: high blood pressure with [[find.cushingoid-features|central weight gain, thin skin, purple stretch marks]] and high glucose.',
            'Thyroid disorders ([[cond.hyperthyroidism]] raises systolic pressure; [[cond.hypothyroidism]] can raise diastolic pressure), [[cond.acromegaly|acromegaly]] and [[cond.renal-artery-stenosis|renal artery stenosis]] (renin-driven) complete the list.',
          ],
        },
        {
          title: 'When to suspect a hormone cause',
          body: [
            'Hypertension that is severe, resistant to three drugs, starts young, comes with low potassium or an adrenal mass, or comes in spells with symptoms deserves a search for a secondary cause.',
            'Drugs and substances matter too: glucocorticoids, some contraceptives, licorice and stimulants.',
          ],
        },
        {
          title: 'Hormone deficiency and low pressure',
          body: [
            'Loss of cortisol and aldosterone in [[cond.adrenal-insufficiency|adrenal insufficiency]] causes postural dizziness and, in crisis, shock that responds poorly to fluids and vasopressors until hydrocortisone is given.',
            '[[cond.hypothyroidism|Severe hypothyroidism]] slows the heart, and [[cond.diabetes-insipidus|diabetes insipidus]] can cause dehydration if the patient cannot drink.',
          ],
        },
      ],
      activity: {
        id: 'tool.lab-explorer',
        prompt:
          'Look up potassium and sodium. Find which hormone-related causes appear under high and low values, and link each to its effect on blood pressure.',
      },
      checks: [
        check(L_BP, 1, 'Endocrine hypertension', 'interpretation', 2,
          'A 38-year-old has hypertension needing three drugs and a low potassium. Which endocrine diagnosis should be screened for first?',
          ['Primary aldosteronism', 'Hypothyroidism', 'Diabetes insipidus', 'Type 1 diabetes'],
          0,
          'Aldosterone excess retains sodium and wastes potassium; resistant hypertension with hypokalemia is a classic prompt for the aldosterone-to-renin ratio.',
          ['cond.primary-aldosteronism', 'cond.hypokalemia', 'phys.raas'], [ALDO_ES]),
        check(L_BP, 2, 'Endocrine hypertension', 'recall', 1,
          'Which features suggest pheochromocytoma?',
          [
            'Slow pulse, weight gain and cold intolerance',
            'Thirst and large urine volumes',
            'Spells of headache, sweating and palpitations with high blood pressure',
          ],
          2,
          'Episodic catecholamine release gives the classic triad of headache, sweating and palpitations with surges of pressure.',
          ['cond.pheochromocytoma', 'phys.adrenal-catecholamines'], [PHEO_ES]),
        check(L_BP, 3, 'Endocrine hypertension', 'decision', 3,
          'A patient in shock does not respond to fluids and vasopressors. They have taken prednisolone for years and stopped it last week. What should be considered?',
          [
            'Adding a second vasopressor only',
            'Hydrocortisone for adrenal insufficiency',
            'Levothyroxine for hypothyroidism',
            'Desmopressin for diabetes insipidus',
          ],
          1,
          'Abruptly stopping long-term steroids leaves a suppressed axis; cortisol is needed for vessels to respond to catecholamines.',
          ['cond.adrenal-crisis', 'drug.hydrocortisone', 'drug.systemic-corticosteroids'], [AI_ES]),
      ],
      summary: [
        'Renin, angiotensin, aldosterone, catecholamines and cortisol all set blood pressure.',
        'Suspect an endocrine cause in resistant, young-onset or episodic hypertension, or with low potassium.',
        'Cortisol lack causes shock that only responds after hydrocortisone.',
      ],
    },

    // 3 ─ glucose, potassium and acid–base
    {
      id: L_ACID,
      title: 'Glucose, potassium and acid–base',
      objectives: [
        'Explain how insulin, aldosterone and acid–base status move potassium between cells, blood and urine.',
        'Use the anion gap to separate ketoacidosis from other metabolic acidoses.',
        'Predict the potassium changes during treatment of DKA and in endocrine disorders.',
      ],
      minutes: 14,
      sections: [
        {
          title: 'Where potassium lives',
          body: [
            'About 98 % of the body\'s potassium is inside cells; the small amount in blood sets the excitability of heart muscle ([[phys.potassium-balance]]).',
            'Insulin and beta-2 adrenergic stimulation push potassium into cells. That is why insulin with glucose ([[insulin-dextrose]]) and nebulized [[albuterol]] are used to lower dangerous [[hyperkalemia|high potassium]] quickly while other treatment removes it from the body.',
            'Aldosterone makes the kidney excrete potassium. Too much ([[cond.primary-aldosteronism]]) causes [[cond.hypokalemia|low potassium]]; too little (primary [[cond.adrenal-insufficiency|adrenal insufficiency]]) causes high potassium.',
          ],
        },
        {
          title: 'Acid and potassium',
          body: [
            'In many acidoses, especially those from inorganic acids, potassium shifts out of cells as hydrogen ions move in. In ketoacidosis the lack of insulin is the main reason serum potassium is high at first.',
            'So in [[cond.diabetic-ketoacidosis|DKA]] a normal or high serum potassium hides a large total body deficit from urinary losses. Once insulin and fluids are given, potassium moves back into cells and the serum level falls, sometimes dangerously.',
            'Thyrotoxicosis can cause sudden attacks of weakness from potassium shifting into cells ([[cond.periodic-paralysis|thyrotoxic periodic paralysis]]).',
          ],
        },
        {
          title: 'Reading the acid–base picture',
          body: [
            'A low [[lab.bicarbonate|bicarbonate]] and low [[lab.ph|pH]] mean [[find.metabolic-acidosis|metabolic acidosis]]; the lungs compensate by breathing off CO2 ([[find.kussmaul-breathing]]).',
            'The [[lab.anion-gap|anion gap]] (sodium minus chloride and bicarbonate) widens when unmeasured acids accumulate: ketones, [[lab.lactate|lactate]], toxic alcohols, kidney failure.',
            'In DKA, the gap closes as ketones clear. Large volumes of saline can cause a non-gap (hyperchloremic) acidosis later in treatment, which is why some protocols prefer balanced crystalloids. Bicarbonate is reserved for very severe acidosis in most protocols.',
          ],
        },
      ],
      activity: {
        id: 'tool.dka-trainer',
        prompt:
          'Follow potassium and the anion gap hour by hour. Mark the hour when potassium is lowest and explain what moved it.',
      },
      checks: [
        check(L_ACID, 1, 'Potassium and acid–base', 'interpretation', 2,
          'A patient in DKA has a serum potassium at the upper end of normal on arrival. What is true of total body potassium?',
          [
            'It is usually depleted, because of urinary losses',
            'It is increased, so potassium should never be given',
            'It is exactly normal',
          ],
          0,
          'Osmotic diuresis wastes potassium while insulin lack keeps it outside cells; the serum value overstates body stores.',
          ['cond.diabetic-ketoacidosis', 'lab.potassium', 'phys.potassium-balance'], [DKA_2024]),
        check(L_ACID, 2, 'Potassium and acid–base', 'recall', 1,
          'Which treatment lowers serum potassium by moving it into cells?',
          ['Fludrocortisone', 'Levothyroxine', 'Intravenous insulin with glucose', 'Desmopressin'],
          2,
          'Insulin stimulates the sodium–potassium pump and shifts potassium into cells; glucose prevents hypoglycemia. It buys time but does not remove potassium from the body.',
          ['insulin-dextrose', 'hyperkalemia', 'phys.insulin-action'], [OPENSTAX]),
        check(L_ACID, 3, 'Potassium and acid–base', 'interpretation', 3,
          'A man has sodium 136, chloride 100 and bicarbonate 10 mmol/L. What is the anion gap and what does it suggest?',
          [
            '16 mmol/L; normal, ruling out ketoacidosis',
            '46 mmol/L; a laboratory error',
            '36 mmol/L; respiratory alkalosis',
            '26 mmol/L; a raised gap acidosis such as ketoacidosis or lactic acidosis',
          ],
          3,
          '136 − (100 + 10) = 26, which is raised; unmeasured acids such as ketones or lactate should be sought.',
          ['lab.anion-gap', 'find.metabolic-acidosis', 'lab.ketones', 'lab.lactate'], [TIETZ]),
      ],
      summary: [
        'Insulin and beta-2 stimulation move potassium into cells; aldosterone excretes it.',
        'In DKA, normal serum potassium hides a deficit that treatment unmasks.',
        'A wide anion gap means unmeasured acids: ketones, lactate, toxins or kidney failure.',
      ],
    },

    // 4 ─ water balance
    {
      id: L_WATER,
      title: 'Water balance: ADH, the kidney and sodium',
      objectives: [
        'Explain how ADH and thirst keep plasma osmolality in a narrow range.',
        'Contrast diabetes insipidus and SIADH by urine volume, urine concentration and sodium.',
        'Explain why sodium must be corrected gradually in chronic disorders.',
      ],
      minutes: 14,
      sections: [
        {
          title: 'Sodium is a water problem',
          body: [
            'The [[lab.sodium|sodium]] concentration mostly reflects how much water accompanies sodium, not the total sodium in the body ([[phys.water-balance]]).',
            'When [[lab.osmolality|osmolality]] rises, sensors in the [[anat.hypothalamus|hypothalamus]] trigger thirst and release of antidiuretic hormone (ADH, vasopressin) from the posterior [[anat.pituitary-gland|pituitary]]. ADH inserts water channels into the [[anat.collecting-duct|collecting duct]], and concentrated urine conserves water ([[phys.urine-concentration]]).',
          ],
        },
        {
          title: 'Too little ADH effect: diabetes insipidus',
          body: [
            'In [[cond.diabetes-insipidus|diabetes insipidus]] the pituitary makes too little ADH (central) or the kidney does not respond (nephrogenic, for example from lithium or high calcium).',
            'Large volumes of dilute urine, intense thirst and, if the person cannot drink, rising sodium ([[cond.hypernatremia]]). Diagnosis uses urine and plasma osmolality and, in selected cases, a [[proc.water-deprivation-test|water deprivation test]] or newer stimulation tests.',
            'Central DI responds to [[drug.desmopressin|desmopressin]]; giving it to a person who then drinks freely can cause dangerous low sodium.',
          ],
        },
        {
          title: 'Too much ADH: SIADH',
          body: [
            'In [[cond.siadh|SIADH]] ADH is released without an osmotic or volume reason: lung disease, brain injury, cancer, pain and nausea after surgery, and many drugs.',
            'Water is retained, sodium falls ([[cond.hyponatremia]]), and the urine is inappropriately concentrated while the patient is not dehydrated. Hypothyroidism and adrenal insufficiency must be excluded first.',
            'Treatment depends on symptoms: fluid restriction for mild cases, and [[drug.hypertonic-saline|hypertonic saline]] under close monitoring for severe symptoms such as seizures.',
          ],
        },
        {
          title: 'Correct slowly',
          body: [
            'Brain cells adapt to chronic low or high sodium. Correcting chronic hyponatremia too quickly can cause osmotic demyelination, a severe and sometimes permanent brain injury; correcting chronic hypernatremia too quickly can cause brain swelling.',
            'Daily limits on the change in sodium are set by local protocol; frequent rechecks, especially when urine output suddenly increases, catch overcorrection.',
          ],
        },
      ],
      activity: {
        id: 'tool.fluid-sodium-lab',
        prompt:
          'Model a patient with SIADH, then one with diabetes insipidus. Compare urine output, urine concentration and sodium, and see how each responds to added water.',
      },
      checks: [
        check(L_WATER, 1, 'Water balance', 'interpretation', 2,
          'Which pattern fits SIADH?',
          [
            'Large volumes of dilute urine with rising sodium',
            'Low sodium with concentrated urine in a patient who is not dehydrated',
            'High sodium with concentrated urine after vomiting',
            'Normal sodium with low urine output and shock',
          ],
          1,
          'Inappropriate ADH makes the kidney retain water despite low plasma osmolality, so urine is concentrated and sodium falls. The first pattern is diabetes insipidus.',
          ['cond.siadh', 'cond.hyponatremia', 'lab.urine-osmolality'], [DI_2019, OPENSTAX]),
        check(L_WATER, 2, 'Water balance', 'safety', 2,
          'Why is chronic hyponatremia corrected slowly?',
          [
            'Rapid correction can cause osmotic demyelination',
            'Fast correction causes hypoglycemia',
            'Sodium cannot be measured more than once a day',
          ],
          0,
          'Brain cells have adapted by losing solutes; a quick rise in sodium dehydrates them and can damage myelin.',
          ['cond.hyponatremia', 'drug.hypertonic-saline', 'phys.osmolality-and-tonicity'], [OPENSTAX]),
        check(L_WATER, 3, 'Water balance', 'recall', 1,
          'Where is ADH released from?',
          ['Adrenal cortex', 'Anterior pituitary', 'Thyroid gland', 'Posterior pituitary'],
          3,
          'ADH is made in the hypothalamus and released from nerve endings in the posterior pituitary.',
          ['anat.pituitary-gland', 'anat.hypothalamus', 'phys.water-balance'], [OPENSTAX]),
      ],
      summary: [
        'Sodium concentration reflects water; ADH and thirst control water.',
        'DI: dilute polyuria and high sodium; SIADH: concentrated urine and low sodium in a non-dehydrated patient.',
        'Correct chronic sodium disorders slowly and recheck often.',
      ],
    },

    // 5 ─ pregnancy
    {
      id: L_PREG,
      title: 'Hormones in pregnancy',
      objectives: [
        'Explain why insulin resistance rises in pregnancy and how gestational diabetes follows.',
        'Describe how pregnancy changes thyroid function tests and thyroid hormone needs.',
        'Recognize pituitary and adrenal problems linked to pregnancy and childbirth.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'The placenta as an endocrine organ',
          body: [
            'The [[anat.placenta|placenta]] makes human chorionic gonadotropin ([[lab.hcg|hCG]]), estrogen, progesterone and placental lactogen ([[phys.placental-function]]).',
            'These hormones reshape maternal metabolism to feed the fetus ([[phys.maternal-adaptations-to-pregnancy]]): insulin resistance rises through the second half of pregnancy so more glucose reaches the fetus.',
          ],
        },
        {
          title: 'Gestational diabetes',
          body: [
            'If the pancreas cannot raise insulin output enough, [[cond.gestational-diabetes|gestational diabetes]] develops. It is screened for with glucose testing, often an [[proc.oral-glucose-tolerance-test|oral glucose tolerance test]], in mid-pregnancy.',
            'High maternal glucose crosses the placenta; the fetus makes more insulin and grows large, raising the risk of [[cond.shoulder-dystocia|shoulder dystocia]] and of newborn hypoglycemia after birth.',
            'Treatment begins with diet and activity; [[drug.insulin|insulin]] is used when targets are not met. The condition usually resolves after birth but raises the later risk of [[cond.type-2-diabetes|type 2 diabetes]].',
            'Pre-existing diabetes needs planning before conception, since high glucose early in pregnancy raises the risk of congenital anomalies. DKA in pregnancy can occur at lower glucose levels.',
          ],
        },
        {
          title: 'Thyroid in pregnancy',
          body: [
            'hCG resembles TSH and stimulates the thyroid, so [[lab.tsh|TSH]] is often lower in the first trimester; pregnancy-specific reference intervals are used where available.',
            'Thyroid-binding protein rises, and many women with [[cond.hypothyroidism|hypothyroidism]] need a higher [[drug.levothyroxine|levothyroxine]] dose in pregnancy, adjusted by their clinician.',
            'Hyperthyroidism in pregnancy needs specialist care: [[proc.radioactive-iodine|radioactive iodine]] is contraindicated and the choice of [[drug.antithyroid-drugs|antithyroid drug]] depends on the trimester.',
          ],
        },
        {
          title: 'Pituitary and adrenal',
          body: [
            'The pituitary enlarges in pregnancy. Severe [[cond.postpartum-hemorrhage|postpartum hemorrhage]] can cause pituitary infarction (Sheehan syndrome): failure to breastfeed, fatigue and, later, [[cond.hypopituitarism|hypopituitarism]].',
            'Women with [[cond.adrenal-insufficiency|adrenal insufficiency]] need extra steroid cover in labour. High blood pressure in pregnancy is usually [[cond.pre-eclampsia|pre-eclampsia]], but a rare [[cond.pheochromocytoma|pheochromocytoma]] can mimic it.',
          ],
        },
      ],
      checks: [
        check(L_PREG, 1, 'Pregnancy', 'recall', 1,
          'Why does insulin resistance rise in the second half of pregnancy?',
          [
            'Placental hormones reduce maternal insulin sensitivity so more glucose reaches the fetus',
            'The fetus secretes glucagon into the mother',
            'The maternal pancreas shrinks',
            'Pregnancy suppresses all hormone receptors',
          ],
          0,
          'Placental lactogen and other hormones reduce insulin sensitivity; when the pancreas cannot compensate, gestational diabetes develops.',
          ['cond.gestational-diabetes', 'phys.placental-function', 'phys.maternal-adaptations-to-pregnancy'], [WILLIAMS, ADA]),
        check(L_PREG, 2, 'Pregnancy', 'interpretation', 2,
          'A healthy woman at 10 weeks of pregnancy has a TSH slightly below the general adult reference interval and a normal free T4. What is the most likely explanation?',
          [
            'Graves disease needing radioactive iodine',
            'Pituitary failure',
            'The thyroid-stimulating effect of hCG in early pregnancy',
          ],
          2,
          'hCG peaks in the first trimester and stimulates the TSH receptor, lowering TSH; trimester-specific intervals are used to interpret it.',
          ['lab.tsh', 'lab.hcg', 'lab.free-t4'], [ATA_HYPO, WILLIAMS]),
        check(L_PREG, 3, 'Pregnancy', 'interpretation', 2,
          'After a severe postpartum hemorrhage, a woman cannot breastfeed and feels exhausted weeks later. Which diagnosis should be considered?',
          ['Gestational diabetes', 'Sheehan syndrome causing hypopituitarism', 'Thyroid storm', 'Primary aldosteronism'],
          1,
          'The enlarged pituitary is vulnerable to low blood flow; infarction causes loss of prolactin (no milk) and other pituitary hormones.',
          ['cond.hypopituitarism', 'cond.postpartum-hemorrhage', 'anat.pituitary-gland'], [PIT_ES, WILLIAMS]),
      ],
      summary: [
        'Placental hormones raise insulin resistance; gestational diabetes follows when insulin output cannot keep up.',
        'hCG lowers TSH early in pregnancy; levothyroxine needs often rise.',
        'Severe postpartum bleeding can cause pituitary failure.',
      ],
    },

    // 6 ─ critical illness
    {
      id: L_CRIT,
      title: 'Critical illness, steroids and stress hyperglycemia',
      objectives: [
        'Explain why glucose rises in critical illness and why both high and low glucose harm.',
        'Describe the role of hydrocortisone in septic shock and in patients on long-term steroids.',
        'Interpret abnormal thyroid tests in severe illness with caution.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'The stress response',
          body: [
            'Severe illness, surgery and trauma release cortisol, catecholamines, glucagon and growth hormone ([[phys.counterregulatory-hormones]]). They raise glucose to fuel the brain and immune cells and make tissues resistant to insulin.',
            'The result is stress hyperglycemia, even in people without diabetes. A high [[lab.hba1c|HbA1c]] suggests that diabetes was present before the illness.',
          ],
        },
        {
          title: 'Glucose targets in hospital',
          body: [
            'Persistent high glucose worsens infection and outcomes, but tight control causes hypoglycemia, which is also harmful. Many intensive care units, following guidance such as the Surviving Sepsis Campaign 2021, start insulin when glucose stays at or above about 180 mg/dL and avoid very tight targets.',
            'In unstable patients, intravenous [[proc.insulin-infusion|insulin infusion]] allows rapid adjustment; frequent glucose checks are essential.',
            'Glucocorticoids, enteral feeding and parenteral nutrition all raise glucose; stopping them suddenly while insulin continues causes lows.',
          ],
        },
        {
          title: 'Steroids in critical illness',
          body: [
            'In [[cond.septic-shock|septic shock]] that needs ongoing vasopressors, the Surviving Sepsis Campaign 2021 guideline suggests intravenous [[drug.hydrocortisone|hydrocortisone]]. Benefit is in faster shock reversal; effects on survival are debated.',
            'Patients on long-term [[drug.systemic-corticosteroids|steroids]] or with known [[cond.adrenal-insufficiency|adrenal insufficiency]] need stress-dose cover during critical illness and surgery.',
            'Severe illness can reduce adrenal responsiveness; testing is difficult in this setting and practice varies.',
          ],
        },
        {
          title: 'Thyroid tests in severe illness',
          body: [
            'Non-thyroidal illness (sick euthyroid) commonly lowers T3, and sometimes T4 and TSH, without true thyroid disease. Dopamine and glucocorticoids can also suppress TSH.',
            'Unless thyroid disease is strongly suspected (for example [[cond.myxedema-coma]] or [[cond.thyroid-storm]]), thyroid tests are best repeated after recovery rather than treated in the intensive care unit.',
          ],
        },
      ],
      activity: {
        id: 'tool.thyroid-axis-lab',
        prompt:
          'Select non-thyroidal illness. Compare its TSH and free T4 directions with pituitary failure and explain why the clinical setting matters for interpretation.',
      },
      checks: [
        check(L_CRIT, 1, 'Critical illness', 'interpretation', 2,
          'A patient without known diabetes has glucose 230 mg/dL in intensive care with septic shock and a normal HbA1c. What is the most likely cause?',
          ['Undiagnosed type 1 diabetes', 'Stress hyperglycemia from counterregulatory hormones', 'Laboratory error', 'Hypothyroidism'],
          1,
          'Cortisol, catecholamines and glucagon raise glucose in severe illness; a normal HbA1c suggests no long-standing diabetes.',
          ['lab.hba1c', 'phys.counterregulatory-hormones', 'cond.septic-shock'], [SSC, ADA]),
        check(L_CRIT, 2, 'Critical illness', 'safety', 2,
          'A ventilated patient on insulin infusion has their enteral feed stopped for a procedure. What is the risk?',
          ['Hyperkalemia', 'Thyroid storm', 'Hypoglycemia if insulin continues unchanged', 'Diabetes insipidus'],
          2,
          'Stopping the source of glucose while insulin continues lowers glucose; protocols adjust insulin or add glucose.',
          ['proc.insulin-infusion', 'cond.hypoglycemia'], [ADA]),
        check(L_CRIT, 3, 'Critical illness', 'interpretation', 3,
          'An intensive care patient recovering from pneumonia has low T3, low-normal free T4 and low-normal TSH, with no signs of thyroid disease. What is the usual approach?',
          [
            'Start levothyroxine immediately',
            'Start antithyroid drugs',
            'Arrange urgent pituitary surgery',
            'Recognize likely non-thyroidal illness and repeat tests after recovery',
          ],
          3,
          'Severe illness alters thyroid tests without true disease; treatment is not routinely given, and tests are repeated when well.',
          ['lab.tsh', 'lab.free-t4', 'cond.hypothyroidism'], [ATA_HYPO]),
      ],
      summary: [
        'Stress hormones raise glucose in illness; avoid both persistent highs and lows.',
        'Hydrocortisone is suggested in septic shock needing ongoing vasopressors, and is essential for patients on long-term steroids.',
        'Interpret thyroid tests during critical illness with caution; repeat after recovery.',
      ],
    },
  ],
};

export const PART: ModuleCourse[] = [EMERGENCIES, DIAGNOSTICS, INTEGRATION];

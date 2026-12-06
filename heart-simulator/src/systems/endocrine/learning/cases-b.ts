import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Endocrine cases, part B (plan cases 6–10). Patients are synthetic and every value is a teaching value.
 * Treatments are named as concepts: doses, rates and volumes follow local protocol and the drug label.
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PRESCRIBER: PlatformRole[] = ['er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 6. Myxedema coma on the ward ─────────────────────────
  {
    id: 'endocrine.case.myxedema-ward',
    system: 'endocrine',
    title: 'Cold, slow and confused in winter',
    teaser: 'A 78-year-old found at home in a cold room, now drowsy and slow on the medical ward',
    setting: 'ward',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 3,
    patient: [
      '78-year-old woman who lives alone. A neighbor found her in a chair in an unheated room after a cold night; she was admitted through the emergency department to the medical ward.',
      'History: [[cond.graves-disease|Graves disease]] treated with [[proc.radioactive-iodine|radioactive iodine]] twenty years ago, leaving her with [[cond.hypothyroidism|hypothyroidism]]. Mild heart failure.',
      'Medicines: [[drug.levothyroxine|levothyroxine]] daily, but the pharmacy record shows no refill for about five months. She was recently started on a sleeping tablet by a locum.',
      'Allergies: none known. A cough for a week before admission, according to the neighbor.',
    ],
    stages: [
      {
        id: 'ward-arrival',
        situation: [
          'She is slow to answer and drifts back to sleep mid-sentence. Her face is puffy, her skin dry and cool, and her voice hoarse.',
          'Her eyebrows are sparse and there is swelling of the lower legs that does not pit easily. Ankle reflexes relax slowly.',
          'The emergency department note records a core temperature of 34.0 °C; she is under one thin blanket.',
        ],
        vitals: { hr: 48, bp: '98/60', rr: 10, spo2: 92, on: 'room air', temp: 34.0, gcs: 13, other: ['Capillary glucose 62 mg/dL', 'Slow speech, drowsy'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Wrap her up and add a forced-air warming blanket set high plus hot water bottles to bring her temperature up as fast as possible',
            quality: 'harmful',
            feedback: 'Fast active external warming in severe [[cond.hypothyroidism|hypothyroidism]] dilates skin vessels in a patient who cannot raise her cardiac output, and can drop the blood pressure sharply. Hot water bottles also burn thin, poorly perfused skin. Gentle, passive [[proc.rewarming|rewarming]] with blankets in a warm room is the usual approach.',
          },
          {
            text: 'Treat the low glucose per the [[proc.hypoglycemia-treatment|hypoglycemia protocol]], start gentle passive rewarming with warm blankets and a warm room, put her on continuous monitoring and call the senior doctor now, saying you suspect [[cond.myxedema-coma|myxedema coma]]',
            quality: 'best',
            feedback: 'Low temperature, slow pulse, slow breathing, low glucose and drowsiness in someone with known hypothyroidism who stopped [[drug.levothyroxine|levothyroxine]] fit myxedema coma, a life-threatening emergency. The glucose is fixed at once, passive warming avoids collapse, and naming the diagnosis to the senior gets the right tests and treatment started.',
          },
          {
            text: 'Add warm blankets, record observations every hour and ask the doctor to see her on the routine ward round',
            quality: 'acceptable',
            feedback: 'Passive warming is right and nothing harmful is done, but the low glucose is left untreated and the routine round may be hours away. Her slow breathing and drowsiness need continuous monitoring and a senior review now, not later.',
          },
          {
            text: 'Give her the prescribed sleeping tablet to settle her, since she seems confused and tired after a long day in the emergency department',
            quality: 'poor',
            feedback: 'Sedatives and hypnotics are broken down slowly in severe hypothyroidism and can deepen drowsiness and slow breathing further. A new sleeping tablet may even have helped tip her into this state. Her drowsiness is a sign to escalate, not to sedate.',
          },
        ],
        after: 'Her glucose is corrected and rechecked, she is wrapped in warm blankets in a heated side room, and the senior doctor arrives and sends tests.',
      },
      {
        id: 'results',
        situation: [
          'Bloods and a blood gas were sent before any treatment. A portable chest radiograph shows right lower lobe consolidation.',
          'The ECG shows sinus bradycardia with low-voltage complexes.',
          'Her temperature is 34.4 °C and her blood pressure is unchanged.',
        ],
        vitals: { hr: 50, bp: '96/58', rr: 10, spo2: 92, on: '2 L/min nasal cannula', temp: 34.4, gcs: 13 },
        results: [
          { id: 'lab.tsh', label: 'TSH', value: '78 mIU/L', note: 'very high' },
          { id: 'lab.free-t4', label: 'Free T4', value: 'below the reporting limit' },
          { id: 'lab.sodium', label: 'Sodium', value: '126 mmol/L', note: 'low' },
          { id: 'lab.cortisol', label: 'Cortisol (random)', value: 'sent; result tomorrow' },
          { id: 'lab.paco2', label: 'PaCO2', value: '58 mmHg', note: 'raised: hypoventilation' },
          { id: 'lab.creatine-kinase', label: 'Creatine kinase', value: 'moderately raised' },
        ],
        question: 'The diagnosis is myxedema coma triggered by pneumonia. What is the treatment plan?',
        options: [
          {
            text: 'Restart her usual [[drug.levothyroxine|levothyroxine]] tablet by mouth and continue ward care with antibiotics',
            quality: 'poor',
            feedback: 'Tablets are absorbed unreliably when the gut is slow and swollen, and a usual dose works far too slowly for an emergency. The plan also misses steroid cover and the need for a higher level of care for her hypoventilation.',
          },
          {
            text: 'Give intravenous thyroid hormone straight away and hold any steroid until the cortisol result returns tomorrow',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Adrenal insufficiency can coexist with severe hypothyroidism (from pituitary disease or autoimmune adrenal disease). Thyroid hormone speeds up cortisol clearance and can unmask an [[cond.adrenal-crisis|adrenal crisis]]. Stress-dose [[drug.hydrocortisone|hydrocortisone]] is given with or before thyroid hormone until adrenal insufficiency has been excluded.',
          },
          {
            text: 'Give stress-dose intravenous [[drug.hydrocortisone|hydrocortisone]] first, then intravenous thyroid hormone per the endocrine and intensive care protocol; start antibiotics for the [[cond.pneumonia|pneumonia]]; refer to intensive care; watch the heart rhythm closely',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'This treats all three problems: the missing hormone, possible coexisting [[cond.adrenal-insufficiency|adrenal insufficiency]] and the infection that triggered the crisis. Intravenous thyroid hormone bypasses the slow gut. Doses are individualised, often lower in older adults and people with heart disease, because thyroid hormone raises cardiac oxygen demand and can provoke ischemia or arrhythmia.',
          },
          {
            text: 'Start antibiotics and ask the intensive care and endocrine teams to review her within the hour before any hormone treatment is given',
            quality: 'acceptable',
            feedback: 'Treating the infection and calling the right teams is sound, and many hospitals involve endocrinology before giving intravenous thyroid hormone. The risk is delay: the steroid and hormone plan should follow within the hour, and the steroid can be given while the specialists are on their way.',
          },
        ],
        after: 'She receives hydrocortisone, then intravenous thyroid hormone, and antibiotics. An intensive care bed is being prepared.',
      },
      {
        id: 'hypoventilation',
        situation: [
          'An hour later she is harder to rouse and opens her eyes only to a firm voice. Her breathing is slow and shallow.',
          'A colleague has turned the oxygen up to 15 L/min by non-rebreather mask and says, "Her sats are 99% now, so she is fine."',
          'A repeat blood gas is drawn.',
        ],
        vitals: { hr: 52, bp: '94/58', rr: 7, spo2: 99, on: '15 L/min non-rebreather mask', temp: 34.8, gcs: 10 },
        results: [
          { id: 'lab.ph', label: 'Arterial pH', value: '7.21', note: 'acidemia' },
          { id: 'lab.paco2', label: 'PaCO2', value: '72 mmHg', note: 'rising: worsening [[find.hypercapnia|hypercapnia]]' },
        ],
        question: 'What do you do?',
        options: [
          {
            text: 'Accept the 99% saturation, reduce observations to every four hours so she can rest, and review in the morning',
            quality: 'harmful',
            feedback: 'A high saturation says nothing about ventilation. Her rising PaCO2 and falling consciousness show [[cond.hypercapnic-respiratory-failure|hypercapnic respiratory failure]], and less monitoring means the next change, possibly a respiratory arrest, is found late.',
          },
          {
            text: 'Turn the oxygen down to a target saturation range, keep the head of the bed up and repeat the gas in an hour',
            quality: 'poor',
            feedback: 'A controlled oxygen target is better than 15 L/min, but it does not fix the problem: she is not breathing enough. Waiting an hour with a GCS of 10 and a respiratory rate of 7 risks arrest; she needs ventilatory support decided now.',
          },
          {
            text: 'Call the intensive care team to the bedside now for ventilatory support, titrate oxygen to a target range, stop every sedating drug, and support her breathing with a [[proc.bag-mask-ventilation|bag-valve-mask]] if it slows further',
            quality: 'best',
            feedback: 'Hypoventilation is a key danger in myxedema coma: the drive to breathe is blunted and the breathing muscles are weak. With a falling GCS and rising PaCO2 she is likely to need [[proc.mechanical-ventilation|mechanical ventilation]], usually after [[proc.endotracheal-intubation|intubation]]. Bag-mask support bridges the gap if her breathing fails before the team arrives.',
          },
          {
            text: 'Stay with her, titrate oxygen to a target range and ask the nurse in charge to call the intensive care team',
            quality: 'acceptable',
            feedback: 'Staying, correcting the oxygen and escalating are all right. Saying clearly that her PaCO2 is rising and her GCS has fallen to 10 makes the call urgent; vague escalation can be triaged behind other calls.',
          },
        ],
        after: 'The intensive care team intubates her and starts mechanical ventilation. Over the next days her temperature, heart rate and consciousness slowly improve.',
      },
      {
        id: 'discharge-planning',
        situation: [
          'A week later she is back on the ward, alert, eating and walking with a frame. Her cortisol result was normal and the steroid has been stopped by the endocrine team.',
          'She tells you she stopped her thyroid tablets because "the pharmacy moved and I did not feel any different without them."',
        ],
        vitals: { hr: 68, bp: '128/74', rr: 16, spo2: 95, on: 'room air', temp: 36.7, gcs: 15 },
        question: 'What is the most important part of discharge planning?',
        options: [
          {
            text: 'Give her a prescription and a discharge letter asking her primary care doctor to follow up',
            quality: 'acceptable',
            feedback: 'The prescription and letter are needed, but they do not address why she stopped. Without a plan for supply, understanding and a thyroid blood test date, the same gap can open again.',
          },
          {
            text: 'Explain that [[drug.levothyroxine|levothyroxine]] is lifelong after radioactive iodine, arrange a reliable supply and a pill organizer, book [[panel.thyroid|thyroid function tests]] in about six to eight weeks, and arrange community follow-up because she lives alone',
            quality: 'best',
            feedback: 'After radioactive iodine her thyroid cannot recover, so the tablet replaces a hormone she cannot make. TSH changes slowly, which is why it is rechecked weeks after a change rather than days. Fixing the practical reason she stopped, and having someone check on her, is what prevents a second crisis.',
          },
          {
            text: 'Tell her to take a double dose on days she feels cold or tired',
            quality: 'harmful',
            feedback: 'Self-adjusting the dose by symptoms leads to over-replacement, which can cause [[atrial-fibrillation]] and bone loss in older adults, or to under-replacement again. Dose changes are guided by blood tests and a clinician.',
          },
          {
            text: 'Keep her on [[drug.hydrocortisone|hydrocortisone]] indefinitely as a precaution in case another crisis happens',
            quality: 'poor',
            feedback: 'Her adrenal function was tested and is normal, so long-term steroid adds side effects (bone loss, high glucose, infection) without benefit. Steroid cover in a crisis is given until adrenal insufficiency is excluded, then stopped.',
          },
        ],
        after: 'She goes home with a pharmacy delivery arranged, a pill organizer, a blood test booked and a community nurse visit in the first week.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.myxedema-coma|Myxedema coma]] (decompensated severe [[cond.hypothyroidism|hypothyroidism]]) triggered by [[cond.pneumonia|pneumonia]], cold exposure, a sedative and months without [[drug.levothyroxine|levothyroxine]].',
      points: [
        'Suspect it in an older person with known or possible hypothyroidism who is cold, slow, drowsy and bradycardic, especially in winter or after an infection or a new sedative.',
        'Send [[lab.tsh|TSH]], [[lab.free-t4|free T4]] and [[lab.cortisol|cortisol]] before treatment, but do not wait for results to treat.',
        'Give stress-dose [[drug.hydrocortisone|hydrocortisone]] with or before thyroid hormone until [[cond.adrenal-insufficiency|adrenal insufficiency]] is excluded.',
        'Rewarm gently and passively; fast active external warming can cause collapse.',
        'Watch ventilation, not only saturation: [[find.hypercapnia|hypercapnia]] and low glucose and sodium are common.',
        'Find and treat the trigger, and fix the reason treatment stopped.',
      ],
      pitfalls: [
        'Reading drowsiness in an older person as tiredness or [[find.delirium|delirium]] and giving a sedative.',
        'Restarting oral tablets alone in an emergency.',
        'Being reassured by a high saturation on high-flow oxygen while the PaCO2 climbs.',
      ],
    },
    refs: ['cond.myxedema-coma', 'cond.hypothyroidism', 'drug.levothyroxine', 'drug.hydrocortisone', 'cond.adrenal-insufficiency', 'lab.tsh', 'lab.free-t4', 'proc.rewarming', 'cond.hypothermia', 'tool.thyroid-axis-lab'],
    sources: ['src.hypothyroidism-ata-2014', 'src.adrenal-insufficiency-es-2016', 'src.openstax-ap2e'],
    review: 'draft',
  },
  // ───────────────────────── 7. New type 2 diabetes in clinic ─────────────────────────
  {
    id: 'endocrine.case.new-type-2-diabetes-clinic',
    system: 'endocrine',
    title: 'Thirst and tiredness at a routine visit',
    teaser: 'A 51-year-old who is always thirsty and gets up three times a night to pass urine',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 1,
    patient: [
      '51-year-old man, a bus driver, at a routine primary care visit for a work medical.',
      'Two months of thirst, passing large amounts of urine, getting up at night to pass urine and feeling tired by mid-afternoon. His weight has been steady.',
      'History: raised blood pressure noted twice in the past, never treated. His mother and an older brother have [[cond.type-2-diabetes|type 2 diabetes]].',
      'Medicines: none. Allergies: none known. He does not smoke and drinks little alcohol.',
    ],
    stages: [
      {
        id: 'first-visit',
        situation: [
          'He looks well. His body mass index is 33 kg/m² and his waist circumference is large.',
          'There is velvety dark thickening of the skin at the back of his neck ([[find.acanthosis-nigricans|acanthosis nigricans]]).',
          'The nurse did a fingerstick ([[proc.capillary-glucose-testing|capillary glucose]]) because of his symptoms: 248 mg/dL, two hours after lunch.',
        ],
        vitals: { hr: 78, bp: '148/92', rr: 14, spo2: 98, on: 'room air', temp: 36.8, other: ['Capillary glucose 248 mg/dL (meter, after a meal)', 'BMI 33 kg/m²'] },
        question: 'What do you do now?',
        options: [
          {
            text: 'Tell him the meter result is "a bit high after lunch", suggest less sugar and recheck at next year\'s medical',
            quality: 'poor',
            feedback: 'He has classic symptoms of [[find.hyperglycemia|hyperglycemia]] ([[find.polydipsia|thirst]], [[find.polyuria|passing a lot of urine]], tiredness). A year of untreated high glucose adds to the damage to eyes, kidneys, nerves and arteries, and a raised reading with symptoms needs confirming now.',
          },
          {
            text: 'Send a laboratory venous plasma glucose and an [[lab.hba1c|HbA1c]] today, check his urine or blood for [[lab.ketones|ketones]], and ask about weight loss and vomiting',
            quality: 'best',
            feedback: 'A meter reading screens but does not diagnose; the diagnosis rests on laboratory tests. With classic symptoms, a random plasma glucose at or above 200 mg/dL is diagnostic on its own, and an HbA1c gives the average over about three months. Ketones, weight loss and vomiting look for insulin deficiency (possible [[cond.type-1-diabetes|type 1 diabetes]] or [[cond.diabetic-ketoacidosis|ketoacidosis]]), which would change the urgency.',
          },
          {
            text: 'Book a fasting glucose test for next week and see him again with the result',
            quality: 'acceptable',
            feedback: 'A fasting plasma glucose is a valid diagnostic test, so this would get there. It adds a week and a second visit when tests sent today, with his symptoms, could settle the question now, and it does not check for ketones.',
          },
          {
            text: 'Diagnose diabetes from the meter result and start a [[drug.sulfonylureas|sulfonylurea]] today, advising him to skip lunch to lose weight',
            quality: 'harmful',
            feedback: 'The diagnosis is not confirmed, and a sulfonylurea makes the pancreas release insulin whether or not he eats. Combined with skipped meals, that is a recipe for [[cond.hypoglycemia|hypoglycemia]], which is dangerous for a bus driver. Diagnose first, then choose treatment with him.',
          },
        ],
        after: 'Blood is drawn before he leaves. His urine shows no ketones and he has not lost weight or vomited.',
      },
      {
        id: 'diagnosis',
        situation: [
          'The results come back two days later and he returns to discuss them.',
          'His blood pressure on repeat measurement is 146/90 mmHg.',
        ],
        vitals: { bp: '146/90', hr: 76, other: ['Weight steady', 'No ketones'] },
        results: [
          { id: 'lab.glucose', label: 'Venous plasma glucose (random)', value: '236 mg/dL', note: 'at or above 200 mg/dL with classic symptoms' },
          { id: 'lab.hba1c', label: 'HbA1c', value: '8.4%', note: 'at or above the 6.5% diagnostic threshold' },
          { id: 'lab.egfr', label: 'eGFR', value: '84 mL/min/1.73 m²' },
          { id: 'lab.uacr', label: 'Urine albumin-to-creatinine ratio', value: '48 mg/g', note: 'raised; needs repeating to confirm' },
        ],
        question: 'He has type 2 diabetes. What is the best first treatment plan?',
        options: [
          {
            text: 'Lifestyle measures alone for six months, then repeat the HbA1c and decide about medicine',
            quality: 'acceptable',
            feedback: 'Diet, activity and weight loss are the foundation and some people reach target with them. With symptoms and an HbA1c of 8.4%, most guidance supports starting a medicine at diagnosis as well; six months is a long time to leave symptomatic hyperglycemia, so review sooner if this is chosen.',
          },
          {
            text: 'Start basal and mealtime [[drug.insulin|insulin]] injections straight away',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'Insulin is first-line in type 2 diabetes when there are signs of catabolism (weight loss, ketones) or very high glucose. He has neither, so injections add hypoglycemia risk, weight gain and burden without a clear need. It may be needed later as the disease progresses.',
          },
          {
            text: 'Diabetes self-management education with a dietitian, an activity plan and weight-loss support, plus [[drug.metformin|metformin]] started at a low dose and increased gradually (per the label); discuss a [[drug.glp1-receptor-agonists|GLP-1 receptor agonist]] or an SGLT2 inhibitor if weight, heart or kidney disease make one a better fit',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Education and lifestyle change underpin every other treatment. Metformin lowers glucose without causing hypoglycemia on its own, and a slow start limits stomach upset. Current guidance chooses added medicines by the person\'s other conditions: some GLP-1 receptor agonists and SGLT2 inhibitors (such as [[empagliflozin]]) protect the heart or kidneys, and GLP-1 receptor agonists help weight loss.',
          },
          {
            text: 'Start a [[drug.sulfonylureas|sulfonylurea]] and tell him to take it every morning even on days when he is not eating',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Sulfonylureas lower glucose whatever he eats; taking one on days without food can cause severe hypoglycemia. If one is ever used, he needs teaching about meals, symptoms of low glucose and driving.',
          },
        ],
        after: 'He starts metformin, books diabetes education and agrees a walking plan. Next comes his baseline complication screen.',
      },
      {
        id: 'complication-screen',
        situation: [
          'You do a [[proc.diabetic-foot-examination|foot examination]]. His pulses are present but he cannot feel the monofilament at two sites on the sole of his left foot. The skin is dry with a callus under the big toe joint.',
          'He says his vision is fine and asks whether the eye check is really necessary.',
        ],
        vitals: { bp: '144/88', hr: 74 },
        question: 'What do you advise and arrange?',
        options: [
          {
            text: 'Explain that the reduced sensation is early [[cond.peripheral-neuropathy|nerve damage]], teach daily foot checks and well-fitting shoes, arrange podiatry for the callus, refer for [[proc.diabetic-eye-screening|retinal screening]] now, check a lipid profile and repeat the urine albumin test',
            quality: 'best',
            feedback: 'Type 2 diabetes is often present for years before diagnosis, so complications can already be there on day one; that is why screening starts at diagnosis. Diabetic eye disease (retinopathy) can be advanced before vision changes. A numb foot cannot warn him of injury, so prevention of [[cond.diabetic-foot-ulcer|foot ulcers]] starts with education and podiatry.',
          },
          {
            text: 'Arrange the eye screening and a foot review at the three-month visit, once he has settled on metformin',
            quality: 'acceptable',
            feedback: 'The tests do get done, but the foot already has loss of protective sensation and a callus, which put him at risk now. Foot-care teaching costs nothing and should start today.',
          },
          {
            text: 'Agree to skip eye screening because his vision is fine, and review only if he notices a change',
            quality: 'poor',
            feedback: 'Diabetic eye disease is usually silent until it threatens sight; screening finds it while treatment can still protect vision. Waiting for symptoms means finding it late.',
          },
          {
            text: 'Advise him to soak his feet in hot water each evening and pare the callus himself with a razor blade',
            quality: 'harmful',
            feedback: 'With reduced sensation he cannot judge the water temperature and can scald his feet without noticing, and self-cutting a callus can create a wound that becomes a [[cond.diabetic-foot-ulcer|diabetic foot ulcer]]. Feet are washed in warm water checked by hand or thermometer, dried well and moisturized, and calluses are treated by podiatry.',
          },
        ],
        after: 'He agrees to the eye screening and sees a podiatrist. The lipid profile is raised and his repeat urine albumin test is booked.',
      },
      {
        id: 'three-month-review',
        situation: [
          'At three months he has lost 3 kg and his thirst has gone. Metformin gave him loose stools for the first few weeks; they are better when he takes it with food.',
          'His blood pressure is still raised on several readings.',
        ],
        vitals: { bp: '142/88', hr: 72, other: ['Weight down 3 kg'] },
        results: [
          { id: 'lab.hba1c', label: 'HbA1c', value: '7.4%', note: 'improving' },
          { id: 'lab.uacr', label: 'Urine albumin-to-creatinine ratio (repeat)', value: '52 mg/g', note: 'persistently raised for over three months' },
          { id: 'lab.egfr', label: 'eGFR', value: '82 mL/min/1.73 m²' },
          { id: 'lab.potassium', label: 'Potassium', value: '4.4 mmol/L' },
        ],
        question: 'Persistent albuminuria confirms early [[cond.diabetic-kidney-disease|diabetic kidney disease]]. What do you add?',
        options: [
          {
            text: 'Stop metformin because of the loose stools and manage with diet alone',
            quality: 'poor',
            feedback: 'Stomach upset with metformin often settles, or improves when it is taken with food or as an extended-release form. Stopping a well-tolerated effective drug leaves the glucose to drift back up.',
          },
          {
            text: 'Add an ACE inhibitor such as [[lisinopril]] and an angiotensin receptor blocker together for maximum kidney protection',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Combining an ACE inhibitor with an angiotensin receptor blocker (dual blockade) raises the risk of [[hyperkalemia|high potassium]] and [[cond.acute-kidney-injury|acute kidney injury]] without a proven benefit, and guidelines advise against it. One of the two is used.',
          },
          {
            text: 'Start an ACE inhibitor such as [[lisinopril]] now, and plan an SGLT2 inhibitor at the next visit',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'Treating blood pressure with a drug that also reduces albuminuria is the right first step. Kidney guidelines recommend an SGLT2 inhibitor for people with type 2 diabetes and chronic kidney disease when kidney function allows, so delaying it is a missed chance rather than a mistake.',
          },
          {
            text: 'Keep metformin with food, start an ACE inhibitor such as [[lisinopril]] for blood pressure and albuminuria with a check of [[lab.potassium|potassium]] and [[lab.creatinine|creatinine]] afterwards, add an SGLT2 inhibitor such as [[empagliflozin]] for kidney and heart protection, and start a statin such as [[atorvastatin]]',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'This follows current diabetes and kidney guidance: block the renin–angiotensin system for albuminuria with high blood pressure, add an SGLT2 inhibitor for kidney and heart protection, and lower cardiovascular risk with a statin. The blood test after an ACE inhibitor checks for a rise in potassium or creatinine. He is taught to pause the SGLT2 inhibitor when unwell and not eating, because of a rare risk of ketoacidosis with near-normal glucose.',
          },
        ],
        after: 'He starts the new medicines, has blood tests two weeks later that are stable, and is booked for yearly eye, foot and kidney checks.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.type-2-diabetes|Type 2 diabetes]] with early [[cond.diabetic-kidney-disease|diabetic kidney disease]], [[cond.peripheral-neuropathy|peripheral neuropathy]] and high blood pressure at diagnosis.',
      points: [
        'Confirm diabetes with laboratory tests: [[lab.hba1c|HbA1c]], fasting or random plasma [[lab.glucose|glucose]] (with symptoms), or an [[proc.oral-glucose-tolerance-test|oral glucose tolerance test]]; a meter screens but does not diagnose.',
        'Look for insulin deficiency (weight loss, [[lab.ketones|ketones]], vomiting); it changes the urgency and the treatment.',
        'Lifestyle change and education are the base; [[drug.metformin|metformin]] is a common first medicine, and other drugs are chosen by heart, kidney and weight needs.',
        'Screen for complications at diagnosis in type 2 diabetes: eyes, feet, kidneys ([[lab.uacr|urine albumin]] and [[lab.egfr|eGFR]]), blood pressure and lipids.',
        'Cardiovascular risk reduction (blood pressure, statin, not smoking) matters as much as glucose.',
      ],
      pitfalls: [
        'Diagnosing or dismissing diabetes on a meter reading.',
        'Waiting for symptoms before screening eyes and feet.',
        'Using a [[drug.sulfonylureas|sulfonylurea]] without teaching about meals, hypoglycemia and driving.',
      ],
    },
    refs: ['cond.type-2-diabetes', 'cond.metabolic-syndrome', 'drug.metformin', 'lab.hba1c', 'lab.uacr', 'proc.diabetic-foot-examination', 'proc.diabetic-eye-screening', 'cond.diabetic-kidney-disease', 'tool.glucose-insulin-lab'],
    sources: ['src.ada-standards', 'src.kdigo-diabetes-ckd-2022', 'src.diabetic-foot-iwgdf-2023', 'src.obesity-aha-2013'],
    review: 'draft',
  },
  // ───────────────────────── 8. Symptomatic hypercalcemia ─────────────────────────
  {
    id: 'endocrine.case.hypercalcemia',
    system: 'endocrine',
    title: 'Confusion, constipation and thirst',
    teaser: 'A 67-year-old who has been muddled, thirsty and constipated for two weeks',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '67-year-old woman brought in by her daughter, who says her mother has been "not herself" for two weeks: muddled, very thirsty, passing a lot of urine, constipated and off her food.',
      'History: high blood pressure; [[cond.osteoporosis|osteoporosis]]. A smoker of 40 pack-years. She has lost some weight over three months and has a dry cough.',
      'Medicines: a [[drug.thiazide-diuretics|thiazide diuretic]] for blood pressure, and [[drug.calcium-and-vitamin-d-supplements|calcium and vitamin D supplements]].',
      'Allergies: none known.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'She is drowsy but rousable and oriented only to person. Her mouth is dry and her skin stays tented when pinched.',
          'Her abdomen is soft and mildly tender, with hard stool palpable. There is no focal weakness and her speech is clear, though slow.',
        ],
        vitals: { hr: 106, bp: '102/60', rr: 18, spo2: 95, on: 'room air', temp: 36.9, gcs: 13, other: ['Capillary glucose 112 mg/dL', 'Dry mucous membranes'] },
        question: 'What is your first approach?',
        options: [
          {
            text: 'Send her straight to CT of the head as a possible stroke and hold all other tests until the scan is reported',
            quality: 'poor',
            feedback: 'Confusion in an older person has many causes, and she has no focal signs. A scan may be needed later, but holding the blood tests and fluids delays finding and treating a likely metabolic cause while she stays dry.',
          },
          {
            text: 'Give a sedative because she keeps trying to get off the trolley',
            quality: 'harmful',
            feedback: 'Sedation in a drowsy, dehydrated older patient can depress her breathing, drop her blood pressure and hide neurological change. Her restlessness is part of the illness; find the cause, and use calm reassurance and a family member at the bedside.',
          },
          {
            text: 'Check glucose (done), obtain IV access, send a [[panel.bmp|basic metabolic panel]] with [[lab.calcium|calcium]], [[lab.albumin|albumin]], [[lab.magnesium|magnesium]] and [[lab.phosphate|phosphate]], record an ECG, and start intravenous [[drug.crystalloids|isotonic crystalloid]] for her dehydration with a fluid balance chart',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Thirst, a lot of urine, constipation, confusion and dehydration together point toward [[cond.hypercalcemia|hypercalcemia]], and her thiazide and supplements add to the suspicion. The blood tests confirm or exclude it, the ECG looks for its effect on the heart, and fluids start correcting the dehydration that keeps calcium high.',
          },
          {
            text: 'Send the bloods and an ECG, but wait for the results before starting any fluids',
            quality: 'acceptable',
            feedback: 'The right tests are sent. She is clinically dehydrated whatever the cause, so isotonic fluid can start safely now with monitoring; waiting adds an hour or more of poor kidney blood flow.',
          },
        ],
        after: 'Fluids start and the bloods are sent. The ECG shows a short QT interval and sinus tachycardia.',
      },
      {
        id: 'results',
        situation: ['The results are back. She has had the first liter of fluid and has passed a small amount of concentrated urine.'],
        vitals: { hr: 98, bp: '110/64', rr: 18, spo2: 95, on: 'room air', gcs: 13 },
        results: [
          { id: 'lab.calcium', label: 'Total calcium', value: '14.2 mg/dL', note: 'high; corrected for albumin about 14.5 mg/dL' },
          { id: 'lab.albumin', label: 'Albumin', value: '3.6 g/dL' },
          { id: 'lab.ionized-calcium', label: 'Ionized calcium', value: '1.92 mmol/L', note: 'high' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.6 mg/dL', note: 'baseline 0.9 mg/dL a year ago' },
          { id: 'lab.potassium', label: 'Potassium', value: '3.5 mmol/L' },
          { id: 'lab.sodium', label: 'Sodium', value: '139 mmol/L' },
        ],
        question: 'This is severe symptomatic hypercalcemia with [[cond.acute-kidney-injury|acute kidney injury]]. What is the treatment plan?',
        options: [
          {
            text: 'Continue intravenous isotonic fluid while watching for overload, stop the thiazide and the calcium and vitamin D supplements, and give an antiresorptive drug such as an intravenous [[drug.bisphosphonates|bisphosphonate]] (choice and dose per protocol and kidney function)',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'High calcium makes the kidney lose water, and dehydration in turn stops the kidney clearing calcium; rehydration breaks that loop. Thiazides reduce urinary calcium loss, and the supplements add calcium, so all three stop. Bisphosphonates slow bone breakdown but take a few days to work, which is why they are given early. Calcitonin acts within hours but briefly, and some teams add it.',
          },
          {
            text: 'Give intravenous [[furosemide]] now to push calcium out through the kidneys',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Giving a loop diuretic to a patient who is still dry worsens dehydration and kidney injury, and with it the hypercalcemia. Loop diuretics are no longer a routine part of treatment; they are used only for fluid overload once volume has been restored.',
          },
          {
            text: 'Continue the fluids and stop the thiazide and supplements, but hold any bone-acting drug until the cause is known',
            quality: 'acceptable',
            feedback: 'Fluids and removing the contributors are the core first steps and may lower calcium meaningfully. At this level with confusion, most teams also give an antiresorptive early because it takes days to act; waiting for the cause first delays that effect.',
          },
          {
            text: 'Encourage oral fluids and send her home with a primary care appointment in a week',
            quality: 'poor',
            feedback: 'She is confused, dehydrated and has a calcium of about 14.5 mg/dL with acute kidney injury. She cannot drink enough reliably, and her calcium and kidney function need daily monitoring in hospital.',
          },
        ],
        after: 'She is admitted, fluids continue, the thiazide and supplements are stopped and a bisphosphonate is given.',
      },
      {
        id: 'cause',
        situation: [
          'The admitting team asks: "What is causing it?" Her daughter mentions the weight loss and cough again.',
          'A chest radiograph taken in the department shows a mass near the right hilum.',
        ],
        vitals: { hr: 92, bp: '118/68', rr: 18, spo2: 95, on: 'room air', gcs: 14 },
        question: 'Which test best separates the two commonest causes of high calcium?',
        options: [
          {
            text: 'A thyroid function panel',
            quality: 'poor',
            feedback: 'An overactive thyroid can raise calcium slightly, but it is an uncommon cause and does not separate the two main ones.',
          },
          {
            text: 'Restart her calcium and vitamin D supplements, because she has osteoporosis, and see whether calcium keeps rising',
            quality: 'harmful',
            feedback: 'Adding calcium and vitamin D during symptomatic hypercalcemia pushes the level higher. Osteoporosis treatment is reviewed once the cause is known and calcium is normal.',
          },
          {
            text: 'Arrange a CT of the chest first, since the mass is probably the cause',
            quality: 'acceptable',
            feedback: 'The mass needs imaging and probably a biopsy, so a chest CT is right. But a parathyroid hormone level is the test that tells you whether the high calcium is driven by the parathyroid glands or by something else, and both causes can coexist.',
          },
          {
            text: 'Measure parathyroid hormone (PTH) alongside the high calcium',
            quality: 'best',
            feedback: '[[cond.hyperparathyroidism|Primary hyperparathyroidism]] and cancer cause most hypercalcemia. In primary hyperparathyroidism PTH is high or inappropriately normal; in cancer and other non-parathyroid causes the high calcium suppresses PTH. A suppressed PTH then leads to tests for PTH-related peptide, vitamin D metabolites and [[cond.multiple-myeloma|myeloma]], guided by the specialist team.',
          },
        ],
        after: 'PTH is suppressed. A CT of the chest is arranged and the oncology team is asked to see her.',
      },
      {
        id: 'fluid-overload',
        situation: [
          'On day two her confusion is better and her calcium is falling. The overnight nurse calls you: she is short of breath lying flat.',
          'There are fine [[find.crackles|crackles]] at both lung bases and her ankles are newly swollen. Her fluid chart shows 5 liters in and 2.8 liters out over 24 hours.',
        ],
        vitals: { hr: 104, bp: '142/84', rr: 24, spo2: 91, on: 'room air', gcs: 15, other: ['Calcium now 12.1 mg/dL', 'Creatinine 1.1 mg/dL'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Pause the intravenous fluid, sit her up, give oxygen to a target saturation, call the doctor, and consider a loop diuretic such as [[furosemide]] now that she is volume-replete, checking potassium and magnesium',
            quality: 'best',
            feedback: 'Older patients with a stiff heart can be tipped into [[find.fluid-overload|fluid overload]] by aggressive rehydration. With the volume deficit corrected, a loop diuretic is now appropriate to treat the overload. Loop diuretics also waste potassium and magnesium, so those are checked.',
          },
          {
            text: 'Give another fast fluid bolus because her heart rate is up and calcium is still high',
            quality: 'harmful',
            feedback: 'Her fast heart rate and breathlessness now come from fluid on the lungs, not dehydration. More fluid worsens [[cond.pulmonary-edema|pulmonary edema]] and her oxygen level.',
          },
          {
            text: 'Slow the fluid rate and ask for a chest radiograph, then call the doctor when the image is reported',
            quality: 'acceptable',
            feedback: 'Slowing fluid and imaging are sensible, but a saturation of 91% with new crackles needs the doctor now, not after the report.',
          },
          {
            text: 'Keep the fluid at the same rate because calcium is still above normal, and recheck in the morning',
            quality: 'poor',
            feedback: 'The aim of fluids is to restore volume, not to run them until calcium normalizes. Continuing at the same rate while signs of overload develop risks respiratory failure overnight.',
          },
        ],
        after: 'The fluid is paused, a diuretic is given, and her breathing settles over a few hours. Calcium continues to fall over the next days.',
      },
    ],
    debrief: {
      diagnosis: 'Severe symptomatic [[cond.hypercalcemia|hypercalcemia]] of malignancy (suppressed PTH, lung mass), worsened by a thiazide and supplements, with [[cond.acute-kidney-injury|acute kidney injury]] from dehydration.',
      points: [
        'Thirst, a lot of urine, constipation, abdominal pain and confusion together suggest high calcium; check [[lab.calcium|calcium]] with [[lab.albumin|albumin]], or [[lab.ionized-calcium|ionized calcium]].',
        'Rehydration with isotonic fluid comes first; high calcium and dehydration feed each other.',
        'Stop contributing medicines: [[drug.thiazide-diuretics|thiazides]], calcium and vitamin D supplements, and others such as lithium.',
        'Antiresorptives such as [[drug.bisphosphonates|bisphosphonates]] take days to act, so they are given early in severe cases; dialysis ([[proc.hemodialysis|hemodialysis]]) is an option when the kidneys fail.',
        'PTH separates [[cond.hyperparathyroidism|primary hyperparathyroidism]] (high or normal PTH) from cancer and other causes (suppressed PTH).',
      ],
      pitfalls: [
        'Giving a loop diuretic before the patient is rehydrated.',
        'Forgetting to correct total calcium for a low albumin.',
        'Running fluids at a fixed rate without watching for overload in older or cardiac patients.',
      ],
    },
    refs: ['cond.hypercalcemia', 'cond.hyperparathyroidism', 'phys.calcium-homeostasis', 'lab.calcium', 'lab.ionized-calcium', 'drug.bisphosphonates', 'drug.crystalloids', 'cond.acute-kidney-injury', 'cond.multiple-myeloma'],
    sources: ['src.hyperparathyroidism-2022', 'src.tietz', 'src.openstax-ap2e'],
    review: 'draft',
  },
  // ───────────────────────── 9. Sick-day rules in type 1 diabetes ─────────────────────────
  {
    id: 'endocrine.case.sick-day-insulin',
    system: 'endocrine',
    title: 'Type 1 diabetes with a stomach bug',
    teaser: 'A 22-year-old calls the diabetes helpline: "I can\'t eat, so I\'ve stopped my insulin."',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '22-year-old man, a university student, with [[cond.type-1-diabetes|type 1 diabetes]] since age 9.',
      'Treatment: multiple daily injections of [[drug.insulin|insulin]], a long-acting (basal) insulin once a day and a rapid-acting insulin with meals. He has a glucose meter and a blood ketone meter, and a written sick-day plan from his diabetes team that he has not read for a while.',
      'This illness: vomiting and loose stools since this morning after friends in his flat had [[cond.gastroenteritis|gastroenteritis]].',
      'Allergies: none known.',
    ],
    stages: [
      {
        id: 'phone-call',
        situation: [
          'He phones the diabetes team helpline at midday. He has vomited three times and has not eaten since last night.',
          'He says: "I skipped my long-acting insulin this morning, because I am not eating and I don\'t want to go low."',
          'He has not checked his glucose or ketones today.',
        ],
        question: 'What do you advise first?',
        options: [
          {
            text: 'Agree that he should stay off all insulin until he can eat normally again',
            quality: 'harmful',
            feedback: 'In type 1 diabetes the body makes no insulin of its own. Without basal insulin, fat breaks down into ketones within hours, and illness raises stress hormones that push glucose up further. Stopping insulin during illness is a classic path to [[cond.diabetic-ketoacidosis|diabetic ketoacidosis]].',
          },
          {
            text: 'Ask him to check his glucose and call back in a few hours if he still feels unwell',
            quality: 'acceptable',
            feedback: 'Checking glucose is part of the answer, but it leaves out the two most important points: restart basal insulin and check ketones now. A few hours without insulin while vomiting is long enough for ketones to build.',
          },
          {
            text: 'Tell him to take his basal insulin now (never stop it during illness), check his glucose and blood [[lab.ketones|ketones]] straight away, sip fluids often, and call back with the numbers',
            quality: 'best',
            feedback: 'Basal insulin covers the body\'s needs even without food, and illness usually raises the need rather than lowering it. Ketones tell you whether insulin deficiency is already developing, and small frequent sips (sugary if glucose is low, sugar-free if high) limit dehydration. This is the core of the [[proc.sick-day-rules|sick-day rules]].',
          },
          {
            text: 'Tell him to rest, drink water and check his glucose tomorrow morning',
            quality: 'poor',
            feedback: 'Resting and fluids are not wrong, but without insulin and without ketone checks he could be in ketoacidosis by tomorrow morning. Sick days need checks every few hours.',
          },
        ],
        after: 'He takes his basal insulin and checks: glucose 268 mg/dL, blood ketones 1.8 mmol/L. He can keep small sips down.',
      },
      {
        id: 'raised-ketones',
        situation: [
          'He calls back with the numbers. He feels sick but is not breathless and has no abdominal pain.',
          'His written plan has a section for raised ketones; ketone thresholds and extra-insulin amounts differ between plans and are set by his own team.',
        ],
        vitals: { other: ['Capillary glucose 268 mg/dL (meter)', 'Blood ketones 1.8 mmol/L (meter)', 'Keeping sips down'] },
        question: 'What do you advise now?',
        options: [
          {
            text: 'Inject several extra rapid-acting doses close together until his meter reads normal',
            quality: 'harmful',
            feedback: 'Doses given close together stack up as each one keeps working for hours, which can cause severe [[cond.hypoglycemia|hypoglycemia]] once the first doses peak. Extra insulin is given as his plan sets out, with checks before each further dose.',
          },
          {
            text: 'Follow the raised-ketone section of his written plan: take the extra rapid-acting insulin it specifies, keep sipping fluids, recheck glucose and ketones every two hours, and go to the emergency department if ketones keep rising, vomiting stops him keeping fluids down, or he becomes breathless, drowsy or develops abdominal pain',
            quality: 'best',
            feedback: 'Raised ketones with high glucose mean he needs more insulin, not less, plus fluids. A plan written by his own team gives amounts that suit him, and clear thresholds for going to hospital mean he does not have to judge it alone while unwell.',
          },
          {
            text: 'Tell him he can only drink water now and should wait to see whether the ketones clear by themselves',
            quality: 'poor',
            feedback: 'Ketones at this level in someone who is vomiting usually rise without extra insulin, and water alone does nothing to stop ketone production. Waiting gives the problem time to become ketoacidosis.',
          },
          {
            text: 'Arrange for the on-call diabetes doctor to phone him back to decide on extra insulin, and recheck ketones meanwhile',
            quality: 'acceptable',
            feedback: 'Getting specialist advice is safe and reasonable, especially if he is unsure of his plan. The cost is time; if he has a plan, he can start following it while the call is arranged.',
          },
        ],
        after: 'He takes the extra insulin per his plan. Two hours later he calls again.',
      },
      {
        id: 'worsening',
        situation: [
          'He has vomited four more times and cannot keep sips down. His stomach aches and he feels breathless.',
          'His meter shows glucose 290 mg/dL and blood ketones 3.4 mmol/L. His flatmate is with him.',
        ],
        vitals: { other: ['Capillary glucose 290 mg/dL', 'Blood ketones 3.4 mmol/L', 'Cannot keep fluids down', 'Breathless, abdominal pain'] },
        question: 'What do you advise?',
        options: [
          {
            text: 'Take an anti-sickness tablet, wait an hour and recheck',
            quality: 'poor',
            feedback: 'An antiemetic may help nausea but does not fix insulin deficiency or dehydration, and he may vomit the tablet. Breathlessness and abdominal pain with high ketones mean he needs hospital now.',
          },
          {
            text: 'Stop his insulin now because he cannot keep anything down and might go low',
            quality: 'harmful',
            feedback: 'Stopping insulin while ketones are rising is what turns ketosis into severe ketoacidosis. The glucose is high, not low; he needs more insulin and intravenous fluids, which only hospital can provide now.',
          },
          {
            text: 'Recheck the ketones in an hour to be sure the reading is right',
            quality: 'acceptable',
            feedback: 'Confirming an unexpected reading can be reasonable, but here everything fits: rising ketones, vomiting, breathlessness and pain. An hour is a long delay when the next step is hospital either way.',
          },
          {
            text: 'Go to the emergency department now; his flatmate should take him or call an ambulance if he is drowsy or getting worse. He should not drive. Bring his meters, insulin and plan',
            quality: 'best',
            feedback: 'Rising ketones above his plan\'s threshold, persistent vomiting, breathlessness (likely deep acidotic breathing, [[find.kussmaul-breathing|Kussmaul breathing]]) and abdominal pain are warning signs of [[cond.diabetic-ketoacidosis|ketoacidosis]] that need intravenous treatment. Bringing his supplies helps the team.',
          },
        ],
        after: 'His flatmate drives him to the emergency department, where he is triaged straight to a monitored bed.',
      },
      {
        id: 'emergency-department',
        situation: [
          'He is breathing deeply and quickly, his mouth is dry and his capillary refill is slow. He is alert and talking.',
          'Bloods and a venous gas have been sent; the results are back.',
        ],
        vitals: { hr: 118, bp: '108/66', rr: 28, spo2: 99, on: 'room air', temp: 37.6, gcs: 15, other: ['Deep, rapid breathing'] },
        results: [
          { id: 'lab.glucose', label: 'Glucose', value: '292 mg/dL' },
          { id: 'lab.ketones', label: 'Beta-hydroxybutyrate', value: '3.8 mmol/L', note: 'high' },
          { id: 'lab.ph', label: 'Venous pH', value: '7.24', note: 'acidemia' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '13 mmol/L', note: 'low' },
          { id: 'lab.anion-gap', label: 'Anion gap', value: '22 mmol/L', note: 'raised (sodium 134, chloride 99)' },
          { id: 'lab.potassium', label: 'Potassium', value: '5.3 mmol/L', note: 'normal-high; total body potassium is usually low in DKA' },
        ],
        question: 'He has moderate diabetic ketoacidosis. What is the initial plan?',
        options: [
          {
            text: 'Intravenous isotonic fluids first; potassium is known and not low, so start a fixed-rate intravenous [[proc.insulin-infusion|insulin infusion]] per protocol; continue his usual basal insulin; add potassium to fluids as levels fall; recheck glucose, ketones, gas and potassium regularly',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Fluids restore circulation and start lowering glucose. Insulin moves potassium into cells, so potassium is checked before insulin starts and replaced as it falls. Continuing basal insulin, as current consensus suggests, makes it easier to stop the infusion later without rebound ketosis. Frequent checks catch falls in potassium and glucose early.',
          },
          {
            text: 'Give intravenous [[sodium-bicarbonate|sodium bicarbonate]] to correct the acidosis quickly',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'At a pH of 7.24, bicarbonate is not recommended: the acidosis resolves with fluids and insulin, and bicarbonate can drive potassium down and has not been shown to help. Guidance reserves it for very severe acidemia.',
          },
          {
            text: 'Give subcutaneous rapid-acting insulin and send him home once his glucose falls below 200 mg/dL',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'Glucose falls long before ketones clear; DKA is resolved by ketones, pH and bicarbonate, not glucose. Discharging on glucose alone sends him home still acidotic and dehydrated.',
          },
          {
            text: 'Start intravenous fluids and the insulin infusion as above but stop his long-acting insulin while the infusion runs',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'This treats the DKA, and stopping basal insulin was standard practice in many hospitals. If basal insulin is stopped, it must be restarted before the infusion is switched off, or ketoacidosis can return within hours.',
          },
        ],
        after: 'Over the next hours his ketones fall and his acidosis resolves. He is eating by the next morning and is moved back to his usual injections.',
      },
      {
        id: 'before-discharge',
        situation: [
          'He is well and ready to go home. He says: "I really thought stopping the insulin was the safe thing to do."',
        ],
        vitals: { hr: 80, bp: '122/76', rr: 14, spo2: 99, on: 'room air', gcs: 15, other: ['Ketones below 0.6 mmol/L', 'Eating and drinking'] },
        question: 'What is the most useful thing to do before he leaves?',
        options: [
          {
            text: 'Give him a printed leaflet on diabetic ketoacidosis',
            quality: 'acceptable',
            feedback: 'Written information helps, but on its own it is easily filed away unread, as his own plan was. Talking it through and checking his understanding is what changes behavior.',
          },
          {
            text: 'Go through his sick-day plan with him: never stop basal insulin, check glucose and ketones every few hours when ill, keep fluids going, follow the extra-insulin section, know the thresholds for calling and for going to hospital, and keep ketone strips in date; arrange follow-up with his diabetes team',
            quality: 'best',
            feedback: 'He made a reasonable-sounding but dangerous decision; a short, specific review using teach-back closes that gap. His diabetes team follow-up can refresh the plan, check his supplies and his insulin technique.',
          },
          {
            text: 'Advise him to halve his long-acting insulin permanently so he is less likely to go low in future',
            quality: 'harmful',
            feedback: 'His usual basal dose did not cause this episode; stopping it did. Halving it would leave him under-insulinised every day, with high glucose and a higher risk of ketoacidosis. Dose changes are made with his diabetes team based on his records.',
          },
          {
            text: 'Tell him to check ketones only if his glucose goes above 400 mg/dL',
            quality: 'poor',
            feedback: 'Ketoacidosis can develop with glucose that is only modestly raised, especially when he has been eating little or vomiting. Sick-day plans advise checking ketones whenever he is unwell or glucose is persistently high by the threshold in his plan.',
          },
        ],
        after: 'He repeats the key points back in his own words and photographs the plan on his phone.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.diabetic-ketoacidosis|Diabetic ketoacidosis]] in [[cond.type-1-diabetes|type 1 diabetes]], precipitated by [[cond.gastroenteritis|gastroenteritis]] and stopping basal insulin.',
      points: [
        'Never stop basal [[drug.insulin|insulin]] in type 1 diabetes during illness; the need for insulin usually rises.',
        'Check glucose and blood [[lab.ketones|ketones]] every few hours when unwell, and follow the written [[proc.sick-day-rules|sick-day plan]].',
        'Persistent vomiting, rising ketones, breathlessness, abdominal pain or drowsiness mean hospital now.',
        'In DKA: fluids first, check [[lab.potassium|potassium]] before insulin, a fixed-rate [[proc.insulin-infusion|insulin infusion]], and resolution judged by ketones and acid–base, not glucose.',
        'Use the illness as a teaching moment: review the plan with teach-back before discharge.',
      ],
      pitfalls: [
        'Equating "not eating" with "no insulin needed".',
        'Stacking correction doses at home.',
        'Stopping the insulin infusion when glucose normalizes while ketones persist.',
      ],
    },
    refs: ['proc.sick-day-rules', 'cond.type-1-diabetes', 'cond.diabetic-ketoacidosis', 'drug.insulin', 'lab.ketones', 'proc.insulin-infusion', 'phys.ketogenesis', 'tool.dka-trainer'],
    sources: ['src.ada-standards', 'src.dka-consensus-2024', 'src.hypoglycemia-es-2023'],
    review: 'draft',
  },
  // ───────────────────────── 10. Postoperative SIADH ─────────────────────────
  {
    id: 'endocrine.case.siadh-postoperative',
    system: 'endocrine',
    title: 'Falling sodium after surgery',
    teaser: 'A 74-year-old, two days after hip surgery, who is nauseated and newly muddled',
    setting: 'ward',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 3,
    patient: [
      '74-year-old woman on the orthopedic ward, two days after surgical repair of a [[cond.hip-fracture|hip fracture]] from a fall at home.',
      'History: depression, treated with an SSRI antidepressant (a selective serotonin reuptake inhibitor); high blood pressure. Before the fall she lived independently.',
      'Medicines on the ward: the SSRI, regular and as-needed opioid pain relief, an antiemetic, and intravenous fluid of 5% dextrose in water running since surgery because she is drinking little.',
      'Allergies: none known. Sodium before surgery: 138 mmol/L.',
    ],
    stages: [
      {
        id: 'ward-review',
        situation: [
          'The nurse reports that she has been nauseated all morning, has a headache and is slower and more muddled than yesterday.',
          'She is oriented to person and place but not to the date. There is no focal weakness. Her mucous membranes are moist, there is no edema, and her neck veins are not raised.',
          'The morning sodium is 127 mmol/L.',
        ],
        vitals: { hr: 84, bp: '134/78', rr: 16, spo2: 95, on: 'room air', temp: 37.1, gcs: 14, other: ['Capillary glucose 118 mg/dL', 'Urine output adequate'] },
        results: [{ id: 'lab.sodium', label: 'Sodium', value: '127 mmol/L', note: '138 mmol/L before surgery' }],
        question: 'What do you do first?',
        options: [
          {
            text: 'Put her drowsiness down to postoperative [[find.delirium|delirium]] and continue the current plan',
            quality: 'poor',
            feedback: 'Delirium is common after hip surgery, but it always has causes to look for, and an 11 mmol/L fall in sodium in two days with nausea and headache is a likely one. Missing it lets the sodium keep falling.',
          },
          {
            text: 'Increase the 5% dextrose rate because she is nauseated and not drinking',
            quality: 'harmful',
            feedback: 'Once the dextrose is used up, 5% dextrose is effectively free water. After surgery, pain, nausea and opioids drive antidiuretic hormone release, so the kidneys keep that water and sodium falls further. More hypotonic fluid makes [[cond.hyponatremia|hyponatremia]] worse.',
          },
          {
            text: 'Stop the hypotonic fluid, assess her volume status, check severity of symptoms, and send repeat sodium with serum [[lab.osmolality|osmolality]], [[lab.urine-osmolality|urine osmolality]], [[lab.urine-electrolytes|urine sodium]], [[lab.tsh|TSH]] and [[lab.cortisol|cortisol]]; review the drug chart',
            quality: 'best',
            feedback: 'Stopping the hypotonic fluid removes a direct cause. Volume status splits the causes: dry, normally filled or overloaded. The paired blood and urine tests show whether the body is retaining water inappropriately, and thyroid and adrenal tests are needed because both underactive states can mimic [[cond.siadh|SIADH]]. Her SSRI and opioids can contribute.',
          },
          {
            text: 'Ask for a repeat sodium tomorrow morning and inform the doctor on the ward round',
            quality: 'acceptable',
            feedback: 'Repeating the sodium and telling the team are correct, but tomorrow is too late given her new symptoms and the rate of fall. The hypotonic fluid also keeps running in the meantime.',
          },
        ],
        after: 'The 5% dextrose is stopped and the tests are sent. She looks euvolemic on examination.',
      },
      {
        id: 'interpretation',
        situation: ['The results are back by mid-afternoon. Her symptoms are unchanged.'],
        vitals: { hr: 82, bp: '136/80', rr: 16, spo2: 95, on: 'room air', gcs: 14 },
        results: [
          { id: 'lab.sodium', label: 'Sodium', value: '126 mmol/L' },
          { id: 'lab.osmolality', label: 'Serum osmolality', value: '262 mOsm/kg', note: 'low' },
          { id: 'lab.urine-osmolality', label: 'Urine osmolality', value: '480 mOsm/kg', note: 'inappropriately concentrated' },
          { id: 'lab.urine-electrolytes', label: 'Urine sodium', value: '52 mmol/L', note: 'not low' },
          { id: 'lab.tsh', label: 'TSH', value: 'normal' },
          { id: 'lab.cortisol', label: 'Cortisol (morning)', value: 'adequate' },
          { id: 'lab.glucose', label: 'Glucose', value: '112 mg/dL' },
        ],
        question: 'How do you interpret this, and what is the plan?',
        options: [
          {
            text: 'Give a liter of 0.9% saline over a few hours to "top up" the sodium',
            quality: 'harmful',
            feedback: 'In SIADH the kidney excretes the salt but keeps much of the water. Her urine is more concentrated than 0.9% saline, so the salt comes out in a smaller volume of urine and some of the water stays, and sodium can fall further. Isotonic saline is for hypovolemic hyponatremia.',
          },
          {
            text: 'Diagnose SIADH, restrict fluids, and leave the other medicines unchanged',
            quality: 'acceptable',
            feedback: 'The diagnosis and fluid restriction are right. Restriction works slowly, though, and the drivers keep acting: treating nausea and pain without unnecessary opioids, and reviewing the SSRI with the prescriber, help the sodium recover.',
          },
          {
            text: 'Recheck sodium daily and wait for it to correct itself as she recovers from surgery',
            quality: 'poor',
            feedback: 'She has symptoms and an active cause. Postoperative SIADH often settles as pain and nausea ease, but monitoring without treatment while she is symptomatic risks a further fall.',
          },
          {
            text: 'Recognize euvolemic hypotonic hyponatremia with concentrated urine and a urine sodium that is not low, with thyroid and adrenal causes excluded: consistent with [[cond.siadh|SIADH]]. Restrict fluid, treat nausea and pain while limiting opioids, review the SSRI with the prescriber, and check sodium every few hours',
            quality: 'best',
            feedback: 'Low serum osmolality with urine that is still concentrated means antidiuretic hormone is acting when it should be switched off. With normal volume, normal thyroid and adrenal function and no diuretic, that is SIADH. Removing the drivers and limiting water intake let the sodium rise slowly, and frequent checks catch both a further fall and a too-fast rise.',
          },
        ],
        after: 'Fluid restriction starts and the SSRI is held after discussion. Overnight, things change.',
      },
      {
        id: 'seizure',
        situation: [
          'At 03:00 she vomits twice, becomes very drowsy and has a generalized seizure lasting about a minute, which stops on its own.',
          'Afterwards she opens her eyes only to pain. Her airway is clear with positioning and she is breathing adequately.',
          'An urgent sodium comes back at 120 mmol/L.',
        ],
        vitals: { hr: 102, bp: '152/88', rr: 20, spo2: 93, on: 'room air', gcs: 9, other: ['Capillary glucose 124 mg/dL', 'Sodium 120 mmol/L'] },
        question: 'Severe symptomatic hyponatremia. What now?',
        options: [
          {
            text: 'Call for the rapid response team and give a bolus of hypertonic saline per the local protocol, aiming for a small rise in sodium (a few mmol/L) to relieve symptoms, with sodium checks after each bolus and transfer to a monitored bed',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'A seizure and a falling GCS mean brain swelling (cerebral edema) from water moving into brain cells. A small, fast rise in sodium with [[drug.hypertonic-saline|hypertonic saline]] is enough to reduce the swelling and stop symptoms; guidelines describe repeated boluses with checks between them. The aim is to relieve symptoms, not to normalize sodium.',
          },
          {
            text: 'Aim to bring her sodium back up to 135 mmol/L within the next few hours with a continuous hypertonic infusion',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Raising sodium too far too fast in hyponatremia that developed over days risks osmotic demyelination, a brain injury that can cause paralysis, swallowing problems and coma days later. The target is a small rise for symptoms, and a total rise within the daily limit set by guidance.',
          },
          {
            text: 'Give a benzodiazepine for the seizure and recheck sodium in the morning',
            quality: 'poor',
            feedback: 'Treat a prolonged seizure, but this one has stopped, and the cause is the low sodium. Without raising sodium, another seizure or worsening brain swelling is likely; a sedative also clouds her neurological assessment.',
          },
          {
            text: 'Put her in the recovery position, give oxygen to a target saturation and call the rapid response team, then wait for their decision',
            quality: 'acceptable',
            feedback: 'Protecting the airway, giving oxygen and calling for help are the right first actions for any role. For those who can prescribe, the definitive step, hypertonic saline, should follow within minutes rather than after a long discussion.',
          },
        ],
        after: 'She receives hypertonic saline per protocol and moves to a high-dependency bed. Two hours later her sodium is 125 mmol/L, she is awake and has had no further seizure.',
      },
      {
        id: 'overcorrection-risk',
        situation: [
          'Six hours after the first bolus her nausea has gone and her pain is well controlled. She is now passing large volumes of pale urine: 400 mL in the last hour.',
          'Her sodium is 127 mmol/L, a rise of 7 mmol/L since the low of 120.',
        ],
        vitals: { hr: 78, bp: '138/80', rr: 16, spo2: 96, on: 'room air', gcs: 15, other: ['Urine output 400 mL in the last hour, dilute', 'Sodium 127 mmol/L'] },
        question: 'What does the large urine output mean, and what do you do?',
        options: [
          {
            text: 'Give more hypertonic saline because her sodium is still below normal',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'She no longer has symptoms, and her sodium is already rising fast on its own. More hypertonic saline would push the rise past the safe limit and add to the risk of osmotic demyelination.',
          },
          {
            text: 'Recheck sodium in the morning, since she now looks well',
            quality: 'poor',
            feedback: 'This is exactly when overcorrection happens: the patient looks better and checks become less frequent, while a water diuresis keeps raising the sodium overnight.',
          },
          {
            text: 'Recheck sodium within two hours and let the senior doctor know about the urine output',
            quality: 'acceptable',
            feedback: 'More frequent checks and escalation are right. Naming the risk out loud, that the sodium is heading past the daily limit, and having a plan ready if it does, makes the escalation useful.',
          },
          {
            text: 'Recognize a water diuresis (antidiuretic hormone has switched off as nausea and pain settled), which can raise sodium too fast; check sodium every one to two hours, record urine output hourly, involve the senior and endocrine teams, and have a plan to slow the rise if it nears the 24-hour limit',
            quality: 'best',
            feedback: 'When the stimulus to antidiuretic hormone goes, the kidneys suddenly excrete dilute urine and sodium can climb quickly. Guidance limits the rise in the first 24 hours (to about 10 mmol/L in the guideline used here) because of the demyelination risk. If the limit is approached, specialists can slow the rise, for example with water or [[drug.desmopressin|desmopressin]], per protocol.',
          },
        ],
        after: 'Her sodium is checked every two hours, the rise is held within the limit, and over the next days it settles at 134 mmol/L. She restarts physiotherapy.',
      },
    ],
    debrief: {
      diagnosis: 'Postoperative [[cond.siadh|syndrome of inappropriate antidiuresis]] (pain, nausea, opioids, an SSRI) made worse by hypotonic intravenous fluid, progressing to severe symptomatic [[cond.hyponatremia|hyponatremia]].',
      points: [
        'After surgery, antidiuretic hormone release is common; hypotonic fluids such as 5% dextrose can drop sodium quickly.',
        'Diagnose SIADH from low serum [[lab.osmolality|osmolality]], inappropriately concentrated urine ([[lab.urine-osmolality|urine osmolality]]), a urine sodium that is not low and normal volume, after excluding [[cond.hypothyroidism|hypothyroidism]], [[cond.adrenal-insufficiency|adrenal insufficiency]] and diuretics.',
        'Mild or moderate symptoms: fluid restriction and removing the causes. Severe symptoms (seizure, falling consciousness): a small, fast rise with [[drug.hypertonic-saline|hypertonic saline]].',
        'Limit the total rise in 24 hours, and watch for a water diuresis once the cause settles.',
        'Isotonic saline can lower sodium further in SIADH when urine is concentrated.',
      ],
      pitfalls: [
        'Calling new confusion "delirium" without checking sodium.',
        'Aiming for a normal sodium rather than relief of symptoms.',
        'Checking sodium less often once the patient looks better.',
      ],
    },
    refs: ['cond.siadh', 'cond.hyponatremia', 'phys.water-balance', 'lab.sodium', 'lab.osmolality', 'lab.urine-osmolality', 'drug.hypertonic-saline', 'drug.desmopressin', 'tool.fluid-sodium-lab'],
    sources: ['src.hyponatremia-2014', 'src.tietz', 'src.openstax-ap2e'],
    review: 'draft',
  },
];

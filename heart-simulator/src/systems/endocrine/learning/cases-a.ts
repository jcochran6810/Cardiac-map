import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Endocrine cases, part A: five simulated emergencies. Patients are synthetic and every value is a teaching value.
 * Each case follows its canonical condition page (same severity features, priorities and cautions).
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const PRESCRIBER: PlatformRole[] = ['er-doctor'];
const GLUCAGON: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 1. Hypoglycemia on a sulfonylurea ─────────────────────────
  {
    id: 'endocrine.case.hypoglycemia-unresponsive',
    system: 'endocrine',
    title: 'Unresponsive with a known history of diabetes',
    teaser: 'A 71-year-old man his wife cannot wake this morning',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 1,
    patient: [
      '71-year-old man, retired, found by his wife at 07:00 snoring and unrousable in bed.',
      'History: [[cond.type-2-diabetes|type 2 diabetes]] for 15 years, [[cond.chronic-kidney-disease|chronic kidney disease]], high blood pressure.',
      'Medicines: [[drug.metformin|metformin]] and glipizide (a [[drug.sulfonylureas|sulfonylurea]]), plus a blood pressure tablet. No insulin.',
      'Allergies: none known.',
      'This week: a head cold, eating much less than usual but taking all his tablets.',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'He lies on his side in bed, pale and drenched in sweat. He groans to a firm shoulder squeeze but does not open his eyes or speak words.',
          'He is breathing on his own, with no noisy breathing. His left arm seems to move less than his right when he reaches up toward the squeeze.',
          'His wife asks whether he is having a stroke.',
        ],
        vitals: { hr: 104, bp: '156/88', rr: 16, spo2: 95, on: 'room air', gcs: 8, other: ['Skin cold and clammy', 'Pupils equal and reactive'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Treat it as a stroke: start a [[proc.stroke-scales|stroke scale]], pre-alert the stroke center and leave at once, checking glucose on arrival',
            quality: 'poor',
            feedback: 'Low blood glucose is a classic stroke mimic and can cause one-sided weakness. A stroke pre-alert without a glucose reading risks sending him to the wrong pathway and leaves a treatable cause untreated during transport. A [[cond.ischemic-stroke|stroke]] is only considered once glucose has been checked and corrected.',
          },
          {
            text: 'Put him on oxygen, take a full set of vital signs and record a 12-lead ECG, then check his glucose',
            quality: 'acceptable',
            feedback: 'Vital signs and an ECG are reasonable, but none of them is urgent here: his saturation is acceptable and his heart rate is explained by an adrenaline (epinephrine) surge. Each step done before the glucose check delays the one test most likely to explain his coma.',
          },
          {
            text: 'Keep his airway open in the recovery position, confirm he is breathing adequately, then check a [[proc.capillary-glucose-testing|capillary blood glucose]] straight away',
            quality: 'best',
            feedback: 'Airway and breathing come first, and they are adequate. Every patient with [[find.altered-mental-status|altered mental status]] gets a glucose check within the first minutes, and a person with diabetes on a [[drug.sulfonylureas|sulfonylurea]] who is sweaty and unrousable has [[cond.hypoglycemia|hypoglycemia]] until proven otherwise.',
          },
          {
            text: 'Squeeze a tube of oral glucose gel between his cheek and gums to save time',
            quality: 'harmful',
            scope: GLUCAGON,
            feedback: 'He cannot protect his airway (Glasgow Coma Scale 8), so anything placed in his mouth can be inhaled. Oral glucose is only for a patient who is awake enough to swallow safely. Choose a route that bypasses the mouth.',
          },
        ],
        after: 'The capillary glucose reads 34 mg/dL. His airway stays clear in the recovery position.',
      },
      {
        id: 'treatment',
        situation: [
          'His glucose is 34 mg/dL. He still does not open his eyes or obey commands.',
          'His veins are hard to see; your partner thinks an intravenous line will take a few minutes.',
        ],
        vitals: { hr: 106, bp: '154/86', rr: 16, spo2: 96, on: 'room air', gcs: 8 },
        results: [{ id: 'lab.glucose', label: 'Capillary glucose', value: '34 mg/dL', note: 'Meter reading; repeat after treatment' }],
        question: 'How do you correct his glucose?',
        options: [
          {
            text: 'Give intramuscular [[glucagon]] now (dose per protocol) while your partner keeps trying for intravenous access, and recheck glucose in about 10–15 minutes',
            quality: 'best',
            scope: GLUCAGON,
            feedback: 'When the patient cannot swallow and intravenous access is not quick, glucagon by injection (or by nasal spray where carried) starts working without a line. It releases glucose from liver glycogen, which he still has after a few days of eating less. If a line goes in, intravenous [[dextrose]] can follow if he does not respond.',
          },
          {
            text: 'Wait for the intravenous line, then give [[dextrose]] intravenously in small amounts, rechecking glucose until he wakes',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Intravenous dextrose works fastest once a line is in, and titrating it avoids overshooting. Waiting several minutes for difficult access extends the time his brain runs short of glucose; an intramuscular option bridges that gap. If access is truly impossible, an [[proc.intraosseous-access|intraosseous needle]] is another route for advanced providers.',
          },
          {
            text: 'Give a sugary drink through a straw while holding his head up',
            quality: 'harmful',
            feedback: 'Fluid poured into the mouth of a patient who cannot swallow on command can be inhaled and cause aspiration pneumonia or airway obstruction. Oral treatment waits until he is awake and able to swallow.',
          },
          {
            text: 'Transport with oxygen and let the emergency department treat the low glucose on arrival',
            quality: 'poor',
            feedback: 'Severe [[cond.hypoglycemia|hypoglycemia]] is a time-critical injury to the brain that can progress to seizures. Treatment is simple and within prehospital scope, so it is given on scene, not deferred to the hospital.',
          },
        ],
        after: 'Fifteen minutes after glucagon he opens his eyes, asks where he is and moves both arms equally. The repeat glucose is 98 mg/dL.',
      },
      {
        id: 'refusal',
        situation: [
          'He is now fully alert and embarrassed. He knows the date, the place and why you came, and he can explain the risks you describe to him.',
          '"I feel fine now. I just need breakfast. I am not going to hospital."',
          'His wife is worried and asks what you think.',
        ],
        vitals: { hr: 88, bp: '142/80', rr: 14, spo2: 97, on: 'room air', gcs: 15, other: ['Glucose 98 mg/dL', 'Weakness resolved'] },
        question: 'What do you advise?',
        options: [
          {
            text: 'Let him eat a meal now, then leave him at home with written advice, as you would after an insulin reaction that has fully resolved',
            quality: 'poor',
            feedback: 'Some services allow release at home after a resolved insulin reaction, but sulfonylurea hypoglycemia is usually excluded. Glipizide keeps stimulating insulin release for many hours, and his reduced kidney function slows its clearance, so the low glucose is likely to come back after the glucagon wears off.',
          },
          {
            text: 'Give a second dose of glucagon and a large sugary drink to push his glucose well above normal so it cannot fall again',
            quality: 'poor',
            feedback: 'Overshooting does not prevent recurrence. With a sulfonylurea on board, a large sugar load triggers more insulin release, and glucose can fall again once the sugar is used. What prevents recurrence is a steady supply of carbohydrate and repeated checks over time.',
          },
          {
            text: 'Give him something to eat now if he can swallow safely, and explain that tablets like his can make the glucose fall again for many hours, so he needs observation in hospital; if he still refuses with full capacity, document it carefully and arrange close follow-up',
            quality: 'best',
            feedback: 'A meal with longer-acting carbohydrate refills his glycogen and sugar supply. Explaining the specific reason (a long-acting [[drug.sulfonylureas|sulfonylurea]] with reduced kidney clearance) is what persuades most patients. A person with capacity may still refuse, which is respected and documented, with a plan for repeated checks and a clear reason to call back.',
          },
          {
            text: 'Tell him he has no choice because he was unconscious, and ask for police assistance to take him in',
            quality: 'poor',
            feedback: 'He has regained full decision-making capacity, so a decision to refuse is his to make. Coercion damages trust and is not lawful in most settings. Persuasion with a clear explanation, involving his wife and his own clinician, is the better path.',
          },
        ],
        after: 'With his wife\'s encouragement he eats toast and agrees to go to the emergency department.',
      },
      {
        id: 'recurrence',
        situation: [
          'Three hours after arrival in the emergency department, the nurse finds him sweaty and muddled again, though he ate breakfast.',
          'His blood tests show reduced kidney function similar to previous results.',
        ],
        vitals: { hr: 102, bp: '150/84', rr: 16, spo2: 97, on: 'room air', gcs: 14, other: ['Confused, sweaty'] },
        results: [
          { id: 'lab.glucose', label: 'Capillary glucose', value: '46 mg/dL' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.9 mg/dL', note: 'Similar to his recent baseline' },
          { id: 'lab.egfr', label: 'eGFR', value: '35 mL/min/1.73 m²' },
        ],
        question: 'He has become hypoglycemic again. What is the plan?',
        options: [
          {
            text: 'Treat with intravenous [[dextrose]] and then discharge, because the low glucose was caused by his cold and poor eating',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'A second episode in three hours shows the drug effect is still active. Sending him home before it has worn off exposes him to another severe low overnight, possibly unwitnessed. The cold reduced his eating, but the sulfonylurea and his kidney function are why the lows keep coming back.',
          },
          {
            text: 'Correct the glucose with intravenous dextrose, then start a continuous dextrose infusion with regular glucose checks, admit him for observation until he stays normal without support, and ask the physician whether octreotide is needed (per local or toxicology advice)',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Recurrent sulfonylurea hypoglycemia needs a steady glucose supply and frequent checks until the drug clears, which can take a day or more with reduced kidney function. Octreotide blocks insulin release from the pancreas and is used for refractory sulfonylurea hypoglycemia; the decision is the physician\'s, often with poison center advice.',
          },
          {
            text: 'Give a fruit juice now, then check glucose every 4 hours on the ward',
            quality: 'poor',
            feedback: 'Juice helps if he can swallow, but he is muddled now and needs a dependable route. Four-hourly checks are too far apart for a drug that has already caused two lows in a morning; checks are usually hourly at first.',
          },
          {
            text: 'Give intravenous dextrose, admit for observation with hourly glucose checks and regular meals, and review his diabetes medicines before discharge',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Admission, frequent checks and a medicine review are the right direction. Without a continuous glucose source, the gaps between meals and checks can still allow another low while the drug is active.',
          },
        ],
        after: 'He is admitted with a dextrose infusion. His glucose stays normal, and by the next afternoon it holds steady without the infusion. The team stops glipizide and plans an alternative with his own clinician.',
      },
    ],
    debrief: {
      diagnosis: 'Severe [[cond.hypoglycemia|hypoglycemia]] caused by a [[drug.sulfonylureas|sulfonylurea]], made prolonged and recurrent by reduced eating and [[cond.chronic-kidney-disease|chronic kidney disease]].',
      points: [
        'Check glucose in every patient with altered consciousness, seizures or stroke-like signs, as soon as airway and breathing are secured.',
        'Choose the route by the patient\'s swallow: oral carbohydrate only when awake and able to swallow; otherwise [[glucagon]] by injection or nose, or intravenous [[dextrose]].',
        'Sulfonylurea lows last longer and come back, especially with reduced kidney function; these patients are usually observed in hospital rather than released.',
        'Find out why it happened: a missed meal, a new illness, a change in kidney function or a dose change; the medicine plan is reviewed before discharge.',
        'See [[proc.hypoglycemia-treatment]] and the warning signs on [[find.hypoglycemia-symptoms]]; older adults may also have [[find.hypoglycemia-unawareness|hypoglycemia unawareness]].',
      ],
      pitfalls: [
        'Calling a stroke alert before checking glucose.',
        'Putting gel or liquid into the mouth of a patient who cannot swallow.',
        'Treating a sulfonylurea low like a resolved insulin reaction and leaving the patient at home.',
      ],
    },
    refs: ['cond.hypoglycemia', 'proc.hypoglycemia-treatment', 'proc.capillary-glucose-testing', 'drug.sulfonylureas', 'glucagon', 'dextrose', 'find.hypoglycemia-symptoms', 'lab.glucose', 'cond.chronic-kidney-disease', 'tool.glucose-insulin-lab'],
    sources: ['src.hypoglycemia-es-2023', 'src.ada-standards'],
    review: 'draft',
  },

  // ───────────────────────── 2. Diabetic ketoacidosis ─────────────────────────
  {
    id: 'endocrine.case.dka-young-adult',
    system: 'endocrine',
    title: 'Vomiting, deep breathing and abdominal pain',
    teaser: 'A 19-year-old who cannot keep anything down and is breathing hard',
    setting: 'emergency department',
    roles: ['paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '19-year-old woman, a college student, brought in by a friend.',
      'History: [[cond.type-1-diabetes|type 1 diabetes]] since age 11, managed with a long-acting (basal) [[drug.insulin|insulin]] once a day and rapid-acting insulin with meals.',
      'She ran out of her basal insulin three days ago and has been taking only small mealtime doses because she was trying to make the last pen last.',
      'Allergies: none known. No other medicines.',
      'Since yesterday: vomiting, cramping abdominal pain, great thirst and passing a lot of urine.',
    ],
    stages: [
      {
        id: 'triage',
        situation: [
          'She looks exhausted and dry: cracked lips, sunken eyes and a dry tongue. Her breathing is deep and regular, like sighing ([[find.kussmaul-breathing|Kussmaul breathing]]).',
          'There is a sweet, fruity smell on her breath. Her abdomen is diffusely tender but soft.',
          'She answers questions sensibly but slowly.',
        ],
        vitals: { hr: 124, bp: '104/62', rr: 30, spo2: 99, on: 'room air', temp: 37.1, gcs: 15 },
        question: 'What do you do first?',
        options: [
          {
            text: 'Give her an [[drug.antiemetics|antiemetic]] and an oral rehydration drink and let her wait for a doctor, as this looks like [[cond.gastroenteritis|gastroenteritis]]',
            quality: 'poor',
            feedback: 'Vomiting with abdominal pain in a person with type 1 diabetes is [[cond.diabetic-ketoacidosis|diabetic ketoacidosis]] until checked. Her deep breathing is the body breathing off carbon dioxide to buffer an acid, which gastroenteritis alone rarely causes. Missing it in the waiting room lets the acidosis and dehydration worsen.',
          },
          {
            text: 'Check a [[proc.capillary-glucose-testing|capillary glucose]] and blood ketones now, place her in a monitored bed, insert an intravenous line and send a [[panel.vbg|venous blood gas]] and [[panel.bmp|basic metabolic panel]]',
            quality: 'best',
            feedback: 'The bedside glucose and [[lab.ketones|ketone]] readings take a minute and point straight to the diagnosis. The blood gas and chemistry give the pH, bicarbonate, [[lab.anion-gap|anion gap]] and, most importantly, [[lab.potassium|potassium]], which decides how treatment can safely start. Cardiac monitoring matters because potassium shifts can cause arrhythmias.',
          },
          {
            text: 'Start an intravenous [[drug.crystalloids|isotonic fluid]] bolus as soon as the line is in, and send blood tests with it',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'She is clearly dehydrated, and fluids are the first treatment in ketoacidosis, so this is reasonable. The bedside glucose and ketone checks still come first because they take a minute and confirm what the fluids are for, and the potassium result is needed before insulin.',
          },
          {
            text: 'Give a large dose of rapid-acting insulin under the skin at triage so her glucose starts falling while you wait for results',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Insulin moves potassium into cells. Given before the potassium level is known, it can drop an already depleted potassium to a dangerous level and trigger arrhythmias. In a dehydrated patient, absorption from under the skin is also unpredictable. Insulin in ketoacidosis is started deliberately, after fluids have begun and potassium is known.',
          },
        ],
        after: 'The bedside glucose reads "HI" on the meter and the blood ketone reading is high. A line is in and the blood gas and chemistry come back within minutes.',
      },
      {
        id: 'first-hour',
        situation: [
          'The laboratory results are back. The physician confirms [[cond.diabetic-ketoacidosis|diabetic ketoacidosis]].',
          'Her potassium is low even though she is acidotic: the acid shifts potassium out of cells, so a low value means her total body potassium is very depleted.',
        ],
        vitals: { hr: 122, bp: '106/64', rr: 30, spo2: 99, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.glucose', label: 'Glucose', value: '486 mg/dL' },
          { id: 'lab.ketones', label: 'Beta-hydroxybutyrate', value: '6.0 mmol/L' },
          { id: 'lab.ph', label: 'Venous pH', value: '7.10' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '8 mmol/L' },
          { id: 'lab.anion-gap', label: 'Anion gap', value: '27 mmol/L' },
          { id: 'lab.sodium', label: 'Sodium', value: '131 mmol/L', note: 'Lowered by the high glucose drawing water into the blood' },
          { id: 'lab.potassium', label: 'Potassium', value: '3.2 mmol/L' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.3 mg/dL' },
        ],
        question: 'How does treatment start?',
        options: [
          {
            text: 'Start intravenous [[drug.crystalloids|isotonic fluids]] now and replace potassium, holding the insulin infusion until potassium is at least 3.5 mmol/L (per protocol)',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Fluids restore circulating volume and kidney blood flow, and on their own begin to lower glucose. With potassium below 3.5 mmol/L, consensus guidance is to replace potassium before starting insulin, because insulin would push the remaining potassium into cells and risk [[cond.hypokalemia|dangerous hypokalemia]]. Insulin follows as soon as potassium is safe.',
          },
          {
            text: 'Start the fluids and an [[proc.insulin-infusion|intravenous insulin infusion]] together, and add potassium once the next result is back',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'This is the classic dangerous error. Starting insulin with a potassium of 3.2 mmol/L can drop it fast enough to cause muscle weakness, breathing failure or a cardiac arrest. Insulin is essential in ketoacidosis, but it waits until potassium has been brought up.',
          },
          {
            text: 'Start fluids and repeat the potassium on a fresh sample first, in case the low result was an error',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Starting fluids is right, and a surprising result can be rechecked. But a low potassium is expected in ketoacidosis after days of vomiting and passing urine, and replacing it should not wait for a confirmation that will almost certainly agree.',
          },
          {
            text: 'Give an intravenous [[sodium-bicarbonate|sodium bicarbonate]] infusion to correct the pH of 7.10 quickly',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'Bicarbonate has not been shown to help at this pH, and consensus guidance reserves it for very severe acidosis. It also drives potassium into cells, which is the opposite of what she needs. The acidosis resolves when insulin stops ketone production.',
          },
        ],
        after: 'Fluids and potassium run in. An hour later her potassium is 3.9 mmol/L, and the insulin infusion starts per protocol, with potassium added to the fluids and hourly glucose checks.',
      },
      {
        id: 'glucose-falling',
        situation: [
          'Five hours later she feels less sick and her breathing is slower. She is still nauseated and not eating.',
          'Her glucose has fallen quickly, but the blood gas shows she is still acidotic.',
        ],
        vitals: { hr: 102, bp: '114/70', rr: 22, spo2: 99, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.glucose', label: 'Glucose', value: '232 mg/dL' },
          { id: 'lab.ph', label: 'Venous pH', value: '7.21' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '12 mmol/L' },
          { id: 'lab.ketones', label: 'Beta-hydroxybutyrate', value: '3.8 mmol/L' },
          { id: 'lab.potassium', label: 'Potassium', value: '4.2 mmol/L' },
        ],
        question: 'Her glucose is approaching normal but the ketoacidosis has not resolved. What now?',
        options: [
          {
            text: 'Keep the same insulin rate and the same fluids, and check glucose again in an hour',
            quality: 'poor',
            feedback: 'Glucose falls much faster than ketones clear. Without added glucose, the insulin that is still needed for the ketones will push her into [[cond.hypoglycemia|hypoglycemia]] within hours. The fluids need to change now.',
          },
          {
            text: 'Stop the insulin infusion because the glucose is almost normal',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Insulin is given to switch off ketone production, not just to lower glucose. Stopping it while ketones and acidosis persist lets the [[phys.ketogenesis|ketogenesis]] restart, and the ketoacidosis returns.',
          },
          {
            text: 'Continue the insulin infusion and encourage sweet drinks by mouth instead of changing the intravenous fluids',
            quality: 'acceptable',
            feedback: 'Keeping insulin going is right. But she is still nauseated, so oral intake is unreliable, and glucose may drop between drinks. Intravenous dextrose gives a steady supply until she can eat.',
          },
          {
            text: 'Add [[dextrose]] to the intravenous fluids and continue the insulin infusion (rate adjusted per protocol) until the ketoacidosis has resolved',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Consensus guidance adds dextrose when glucose falls to about 250 mg/dL, so that insulin can continue to clear ketones without causing hypoglycemia. Insulin continues until ketoacidosis has resolved by the protocol\'s criteria (falling ketones, rising pH and bicarbonate), not until the glucose is normal.',
          },
        ],
        after: 'Dextrose is added and insulin continues. Overnight her ketones fall steadily, her potassium is kept in range, and by morning she is hungry.',
      },
      {
        id: 'transition',
        situation: [
          'The next morning her ketoacidosis has resolved and she has eaten breakfast without vomiting.',
          'She tells you she ran out of basal insulin because her insurance changed and the pharmacy wanted full price. She has no pens at home.',
        ],
        vitals: { hr: 84, bp: '118/72', rr: 16, spo2: 99, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.ph', label: 'Venous pH', value: '7.35' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '20 mmol/L' },
          { id: 'lab.ketones', label: 'Beta-hydroxybutyrate', value: '0.4 mmol/L' },
          { id: 'lab.glucose', label: 'Glucose', value: '164 mg/dL' },
        ],
        question: 'How do you move her off the infusion and toward discharge?',
        options: [
          {
            text: 'Give her subcutaneous basal insulin, keep the infusion running for an overlap period (per protocol) before stopping it, and involve the diabetes team and social work so she leaves with insulin she can afford and a sick-day plan',
            quality: 'best',
            feedback: 'Intravenous insulin acts for only minutes after it stops, so basal insulin under the skin must be on board before the infusion ends or ketones return. The cause here was running out of insulin; without solving access, education and [[proc.sick-day-rules|sick-day rules]], the same thing will happen again.',
          },
          {
            text: 'Stop the infusion now and give her usual basal insulin this evening',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'She has no endogenous insulin. A gap of many hours between stopping the infusion and the first basal dose is a well-known cause of rebound ketoacidosis in hospital.',
          },
          {
            text: 'Give basal insulin and stop the infusion after an overlap, then discharge her with a prescription and advice to sort out her insurance',
            quality: 'acceptable',
            feedback: 'The insulin transition is safe. A prescription she cannot afford leaves the cause unsolved, though; access to insulin, follow-up and education are part of treating ketoacidosis, not an afterthought.',
          },
          {
            text: 'Keep the insulin infusion running for another day to be sure the ketoacidosis does not return',
            quality: 'poor',
            feedback: 'Once ketoacidosis has resolved and she is eating, an infusion adds hypoglycemia risk, ties her to an intravenous line and delays discharge without benefit. The safe step is a planned overlap with subcutaneous insulin.',
          },
        ],
        after: 'She restarts basal and mealtime insulin, a social worker arranges an affordable supply, and she leaves with a diabetes team follow-up appointment and written sick-day rules.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.diabetic-ketoacidosis|Diabetic ketoacidosis]] in [[cond.type-1-diabetes|type 1 diabetes]], triggered by missed basal insulin.',
      points: [
        'Vomiting and abdominal pain in a person with type 1 diabetes: check glucose and ketones at once.',
        'Order of treatment: fluids first, potassium known (and replaced if low) before insulin, then an [[proc.insulin-infusion|insulin infusion]] per protocol.',
        'Insulin treats the ketones; when glucose falls to about 250 mg/dL, add [[dextrose]] and keep insulin going until the ketoacidosis has resolved.',
        'Bicarbonate is reserved for very severe acidosis; it worsens hypokalemia.',
        'Overlap subcutaneous basal insulin with the infusion, and fix the cause (here, access to insulin) before discharge.',
      ],
      pitfalls: [
        'Calling it gastroenteritis without checking glucose and ketones.',
        'Starting insulin with a low potassium.',
        'Stopping insulin because the glucose looks normal.',
        'Stopping the infusion with no basal insulin on board.',
      ],
    },
    refs: ['cond.diabetic-ketoacidosis', 'cond.type-1-diabetes', 'proc.insulin-infusion', 'drug.insulin', 'lab.ketones', 'lab.anion-gap', 'lab.potassium', 'phys.ketogenesis', 'find.kussmaul-breathing', 'cond.hypokalemia', 'proc.sick-day-rules', 'tool.dka-trainer'],
    sources: ['src.dka-consensus-2024', 'src.ada-standards'],
    review: 'draft',
  },

  // ───────────────────────── 3. Hyperosmolar hyperglycemic state ─────────────────────────
  {
    id: 'endocrine.case.hhs-older-adult',
    system: 'endocrine',
    title: 'Drowsy and severely dehydrated with very high glucose',
    teaser: 'An 82-year-old care home resident who has been "not herself" for days',
    setting: 'emergency department',
    roles: ['paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '82-year-old woman who lives in a care home, brought in by ambulance.',
      'History: [[cond.type-2-diabetes|type 2 diabetes]] on [[drug.metformin|metformin]], mild dementia, high blood pressure.',
      'Care staff report a week of drinking poorly, wetting herself more often and becoming sleepier each day. She normally walks with a frame and chats.',
      'Allergies: none known.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'She opens her eyes to voice, mumbles confused words and localizes to pain. Her tongue is dry and her skin tents when pinched.',
          'She is breathing a little fast but not deeply. Her chest sounds clear. Her urine in the pad is dark and smells strong.',
        ],
        vitals: { hr: 118, bp: '96/54', rr: 22, spo2: 95, on: 'room air', temp: 38.2, gcs: 11 },
        question: 'What do you do first?',
        options: [
          {
            text: 'Put her drowsiness down to her dementia and ask the care home to send her usual baseline before doing anything else',
            quality: 'poor',
            feedback: 'Staff describe a clear change from her usual self, so this is [[find.delirium|delirium]] or a lowered level of consciousness until proven otherwise. Dementia makes a new illness harder to spot, not less likely. Waiting delays every treatable cause.',
          },
          {
            text: 'Send her for a CT scan of the head first, as the drowsiness is the most worrying feature',
            quality: 'poor',
            feedback: 'Imaging may be needed later if no cause is found or there are focal signs, but she is hypotensive, febrile and dry, and a glucose check takes a minute. Taking her to the scanner before basic assessment and resuscitation delays treatment of the likely cause.',
          },
          {
            text: 'Check that her airway is safe, check a [[proc.capillary-glucose-testing|capillary glucose]], insert an intravenous line and send chemistry with [[lab.osmolality|osmolality]], ketones, a blood gas, lactate, blood cultures and a urine sample',
            quality: 'best',
            feedback: 'A lowered [[proc.glasgow-coma-scale|Glasgow Coma Scale]] means checking the airway first; she is protecting it for now. The glucose check is quick and decisive. The chemistry, osmolality and ketones separate [[cond.hyperosmolar-hyperglycemic-state|hyperosmolar hyperglycemic state]] from [[cond.diabetic-ketoacidosis|ketoacidosis]], and the fever and urine point toward a trigger that needs cultures before antibiotics.',
          },
          {
            text: 'Start an intravenous [[drug.crystalloids|isotonic fluid]] bolus and check her glucose while it runs',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'She is clearly dry and hypotensive, so fluids are right and almost certainly needed. The full set of bloods should go with the first line, though, because the osmolality and ketone results shape how fast later fluids and insulin are given.',
          },
        ],
        after: 'The meter reads "HI". Blood is sent and the first liter of isotonic fluid begins.',
      },
      {
        id: 'results',
        situation: [
          'The results confirm extreme hyperglycemia and a high osmolality without significant ketoacidosis.',
          'Her urine dipstick is positive for nitrites and white cells.',
        ],
        vitals: { hr: 114, bp: '102/58', rr: 20, spo2: 95, on: 'room air', temp: 38.1, gcs: 11 },
        results: [
          { id: 'lab.glucose', label: 'Glucose', value: '942 mg/dL' },
          { id: 'lab.sodium', label: 'Sodium', value: '142 mmol/L', note: 'High for this glucose: free water loss is severe' },
          { id: 'lab.osmolality', label: 'Calculated effective osmolality', value: '336 mOsm/kg' },
          { id: 'lab.ketones', label: 'Beta-hydroxybutyrate', value: '0.8 mmol/L' },
          { id: 'lab.ph', label: 'Venous pH', value: '7.34' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '21 mmol/L' },
          { id: 'lab.potassium', label: 'Potassium', value: '4.8 mmol/L' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '2.3 mg/dL', note: 'Baseline 1.0 mg/dL a month ago' },
          { id: 'lab.lactate', label: 'Lactate', value: '2.6 mmol/L' },
        ],
        question: 'What is the approach to fluids and insulin?',
        options: [
          {
            text: 'Give a large intravenous insulin bolus and switch to a hypotonic fluid so the glucose and sodium come down to normal within a few hours',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Her brain cells have adapted to the high osmolality over days. Dropping it fast moves water into the brain, with a risk of cerebral swelling and other neurological injury. Insulin also moves glucose and water out of the circulation, which can worsen her low blood pressure. Correction in this condition is deliberately gradual.',
          },
          {
            text: 'Continue intravenous [[drug.crystalloids|isotonic fluids]] as the main treatment, monitor glucose, sodium and osmolality closely, and start a low-rate [[proc.insulin-infusion|insulin infusion]] per protocol, often once fluids alone stop lowering the glucose',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'The main problem is profound water and salt loss, so fluid replacement is the core treatment and on its own lowers glucose substantially. Insulin is still needed, but in this condition it is given at a lower rate and many protocols start it later than in ketoacidosis. Frequent measurements keep the fall in osmolality gradual.',
          },
          {
            text: 'Start isotonic fluids and an insulin infusion together at the same rates used in the ketoacidosis protocol',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'Fluids and insulin are both needed, and some services do start insulin early. Ketoacidosis rates, however, can lower glucose and osmolality faster than is safe here, because fluids are already doing much of the work. If this route is taken, watch the rate of fall closely.',
          },
          {
            text: 'Limit fluids to a slow maintenance rate because of her age and blood pressure history, and rely on insulin to lower the glucose',
            quality: 'poor',
            feedback: 'Older age calls for closer monitoring, not withholding fluid: her water loss is large and her kidneys are already injured. Insulin without volume replacement can drop her blood pressure further. Fluids are given steadily with regular checks of her lungs, urine output and observations.',
          },
        ],
        after: 'Isotonic fluids continue with hourly glucose checks and two-hourly chemistry. Her glucose falls steadily on fluids alone over the first hours, and a low-rate insulin infusion is then started per protocol.',
      },
      {
        id: 'sodium-rising',
        situation: [
          'Six hours later she is more awake and says her name. She is passing more urine.',
          'A junior nurse is alarmed that her sodium has risen although her glucose has fallen.',
        ],
        vitals: { hr: 100, bp: '118/64', rr: 18, spo2: 96, on: 'room air', temp: 37.8, gcs: 13 },
        results: [
          { id: 'lab.glucose', label: 'Glucose', value: '560 mg/dL', note: 'Falling by roughly 60–70 mg/dL per hour' },
          { id: 'lab.sodium', label: 'Sodium', value: '149 mmol/L' },
          { id: 'lab.osmolality', label: 'Calculated effective osmolality', value: '329 mOsm/kg' },
          { id: 'lab.potassium', label: 'Potassium', value: '4.1 mmol/L' },
        ],
        question: 'How do you interpret and act on these results?',
        options: [
          {
            text: 'Give large volumes of hypotonic fluid quickly to bring the sodium back down',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Rapidly lowering sodium and osmolality is exactly the risk this condition carries. A rise in measured sodium as glucose falls is expected and is not, on its own, a reason to change course.',
          },
          {
            text: 'Explain that sodium rises as glucose falls because water leaves the blood with the glucose; check that the overall osmolality is falling gradually, and keep the measurements frequent, reporting any change outside the protocol\'s targets to the physician',
            quality: 'best',
            feedback: 'High glucose draws water into the blood and dilutes sodium. As glucose falls, that water moves back into cells and the measured sodium rises, revealing the true water deficit. What matters is that osmolality, the combined measure, is falling steadily but not too fast. Protocols define the safe rate and when to change the fluid.',
          },
          {
            text: 'Stop the intravenous fluids until the sodium falls',
            quality: 'poor',
            feedback: 'Her water deficit is still large, and the sodium rise reflects it. Stopping fluid would slow the recovery of her circulation and kidneys and can make the osmolality rise again.',
          },
          {
            text: 'Recheck the chemistry in two hours and let the physician know at the next review',
            quality: 'acceptable',
            feedback: 'Frequent rechecks are right, and the trend here is acceptable. Understanding why sodium rises, and checking osmolality now, lets you tell an expected change from a dangerous one rather than waiting for someone else to interpret it.',
          },
        ],
        after: 'Her osmolality continues to fall gradually over the next day and her consciousness returns to her usual level.',
      },
      {
        id: 'trigger-and-safety',
        situation: [
          'Her urine culture grows a gram-negative organism. Her creatinine is improving but not yet back to baseline.',
          'She is still mostly in bed and drinking little by herself.',
        ],
        vitals: { hr: 92, bp: '126/70', rr: 16, spo2: 96, on: 'room air', temp: 37.6, gcs: 14 },
        results: [{ id: 'lab.creatinine', label: 'Creatinine', value: '1.6 mg/dL' }],
        question: 'What else belongs in her plan?',
        options: [
          {
            text: 'Restart her [[drug.metformin|metformin]] today so that she can come off the insulin infusion sooner',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Her kidney function is still impaired, and metformin is held during [[cond.acute-kidney-injury|acute kidney injury]] and acute illness because of the risk of lactic acidosis. Her diabetes treatment is reviewed once she has recovered.',
          },
          {
            text: 'Insert a urinary catheter to measure her urine output hourly for the rest of her stay',
            quality: 'poor',
            feedback: 'Hourly output can help in the first hours of resuscitation, but a catheter left in for convenience raises the risk of another [[cond.urinary-tract-infection|urinary infection]], which is what triggered this admission. A [[proc.fluid-balance-monitoring|fluid balance chart]] and removal as soon as possible are preferred.',
          },
          {
            text: 'Treat the [[cond.urinary-tract-infection|urinary tract infection]] with an antibiotic guided by the culture, give [[proc.vte-prophylaxis|clot prevention]] unless contraindicated, protect her pressure areas and feet, keep metformin on hold, and plan her diabetes medicines and fluid intake support before discharge',
            quality: 'best',
            feedback: 'The infection is the likely trigger and must be treated. Hyperosmolar states raise the risk of venous and arterial clots, and immobile, dehydrated older adults are also at risk of pressure injury. Her diabetes regimen, the care home\'s support with drinking and a plan for illness are reviewed so it does not happen again.',
          },
          {
            text: 'Treat the infection and leave the rest of her care to the usual ward routine',
            quality: 'acceptable',
            feedback: 'Treating the trigger is the most important step. Clot prevention, skin protection and a review of her diabetes medicines are specific to this condition, though, and are easy to miss if left to routine.',
          },
        ],
        after: 'She completes antibiotics, returns to walking with her frame, and goes back to the care home with a revised diabetes plan and guidance for staff on fluids and illness.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.hyperosmolar-hyperglycemic-state|Hyperosmolar hyperglycemic state]] in [[cond.type-2-diabetes|type 2 diabetes]], triggered by a [[cond.urinary-tract-infection|urinary tract infection]], with [[cond.acute-kidney-injury|acute kidney injury]].',
      points: [
        'Suspect it in an older person with diabetes who becomes drowsy and dry over days; glucose is often extremely high with little or no ketoacidosis.',
        'Fluid replacement is the core treatment and lowers glucose on its own; insulin is given at a lower rate and often later than in ketoacidosis.',
        'Correct slowly: monitor glucose, sodium and [[lab.osmolality|osmolality]] frequently, and expect sodium to rise as glucose falls.',
        'Look for and treat the trigger, commonly infection, and prevent clots and pressure injury.',
        'Hold [[drug.metformin|metformin]] during acute kidney injury and review the diabetes plan before discharge.',
      ],
      pitfalls: [
        'Attributing a new drop in consciousness to dementia.',
        'Lowering glucose and osmolality rapidly with large insulin doses or hypotonic fluid.',
        'Being alarmed by a rising sodium without looking at osmolality.',
        'Forgetting clot prevention in a dehydrated, immobile patient.',
      ],
    },
    refs: ['cond.hyperosmolar-hyperglycemic-state', 'cond.type-2-diabetes', 'lab.osmolality', 'lab.sodium', 'lab.glucose', 'proc.insulin-infusion', 'drug.crystalloids', 'cond.urinary-tract-infection', 'cond.acute-kidney-injury', 'proc.vte-prophylaxis', 'phys.osmolality-and-tonicity', 'tool.fluid-sodium-lab'],
    sources: ['src.dka-consensus-2024', 'src.ada-standards', 'src.kdigo-aki-2012'],
    review: 'draft',
  },

  // ───────────────────────── 4. Adrenal crisis ─────────────────────────
  {
    id: 'endocrine.case.adrenal-crisis',
    system: 'endocrine',
    title: 'Hypotension and vomiting in a patient on long-term steroids',
    teaser: 'A 63-year-old with a stomach bug whose blood pressure will not come up',
    setting: 'emergency department',
    roles: ['paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '63-year-old man brought in by ambulance after collapsing at home.',
      'History: [[cond.polymyalgia-rheumatica|polymyalgia rheumatica]], treated with prednisone (a [[drug.systemic-corticosteroids|systemic corticosteroid]]) every day for the past 14 months.',
      'For three days he has had vomiting and diarrhea, like others in his household. He has not kept his prednisone down for two days.',
      'Allergies: none known. No steroid alert card on him.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'He is pale, weak and drowsy but answers questions. He has abdominal cramps and has vomited twice in the ambulance.',
          'The crew gave a liter of isotonic fluid on the way with little change in his blood pressure.',
          'His wife hands you his medicine box and mentions the prednisone.',
        ],
        vitals: { hr: 118, bp: '78/46', rr: 22, spo2: 96, on: 'room air', temp: 37.8, gcs: 14 },
        results: [
          { id: 'lab.glucose', label: 'Capillary glucose', value: '61 mg/dL' },
          { id: 'lab.sodium', label: 'Sodium', value: '124 mmol/L', note: 'From the blood gas' },
          { id: 'lab.potassium', label: 'Potassium', value: '4.6 mmol/L' },
        ],
        question: 'What is your priority?',
        options: [
          {
            text: 'Draw a blood sample for [[lab.cortisol|cortisol]] if it causes no delay, then give intravenous [[drug.hydrocortisone|hydrocortisone]] immediately, continue [[drug.crystalloids|isotonic fluid]] and correct the low glucose',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Long-term prednisone suppresses his own cortisol production, and missing doses during an illness is a classic trigger of [[cond.adrenal-crisis|adrenal crisis]]. Hydrocortisone is given on suspicion, without waiting for results; guidelines give 100 mg intravenously or intramuscularly as the usual adult first dose. Fluids and glucose treat the rest of the picture. Who may give it varies: some services carry it for paramedics, otherwise ask for it at once.',
          },
          {
            text: 'Give more fluid and [[dextrose]], and ask the physician to see him now because of his steroid history',
            quality: 'acceptable',
            feedback: 'Fluids, glucose correction and escalation are all right, and for a role that cannot give steroids, asking urgently is the correct move. Name the suspected diagnosis when you ask: hydrocortisone is the treatment that reverses the shock, and every minute counts.',
          },
          {
            text: 'Send a cortisol level and plan an [[proc.acth-stimulation-test|ACTH stimulation test]] to confirm the diagnosis before giving any steroid',
            quality: 'poor',
            feedback: 'Testing can wait; treatment cannot. A sample drawn before the first dose is useful, but nothing should delay hydrocortisone in a shocked patient. A stimulation test, if needed, is done later once he is stable.',
          },
          {
            text: 'Start a vasopressor infusion for the low blood pressure and hold steroids until an infection has been ruled out',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Without cortisol, blood vessels respond poorly to vasopressors, so the shock may not respond. Withholding the missing hormone because of possible infection is backwards: infection is a common trigger of adrenal crisis, and the stress dose is needed even more when infection is present.',
          },
        ],
        after: 'Hydrocortisone is given intravenously, the fluids continue and dextrose corrects his glucose. Within the hour his blood pressure rises to 104/62 and he is more alert.',
      },
      {
        id: 'after-first-dose',
        situation: [
          'He feels better but is still nauseated and has had one more episode of diarrhea.',
          'The physician asks what the ongoing steroid plan should be.',
        ],
        vitals: { hr: 98, bp: '104/62', rr: 18, spo2: 97, on: 'room air', temp: 37.6, gcs: 15 },
        question: 'What comes next?',
        options: [
          {
            text: 'Restart his usual prednisone by mouth tomorrow now that his blood pressure has improved',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'His illness is not over, he is still vomiting, and his usual dose is far below what the body needs under stress. Dropping back to it now risks a second crisis. Stress-dose steroids continue until he is well and able to take tablets reliably, then taper back.',
          },
          {
            text: 'Continue stress-dose hydrocortisone (by continuous infusion or regular intravenous doses, per protocol), give further fluid by response, look for the trigger and monitor glucose, sodium and potassium',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'The first dose wears off within hours, so stress-dose hydrocortisone continues while he is ill. The likely trigger is his [[cond.gastroenteritis|gastroenteritis]], but infection elsewhere is checked. Glucose and electrolytes are watched because both can shift as cortisol is replaced.',
          },
          {
            text: 'Add [[drug.fludrocortisone|fludrocortisone]] to replace aldosterone',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'Steroid-induced adrenal insufficiency suppresses cortisol through the pituitary but usually leaves aldosterone production intact (his potassium is normal). High-dose hydrocortisone also has mineralocorticoid effects. Fludrocortisone belongs to primary adrenal insufficiency, where the gland itself fails.',
          },
          {
            text: 'Continue hydrocortisone and fluids, and leave the search for a trigger to the admitting team',
            quality: 'acceptable',
            feedback: 'The steroid plan is right. Finding the trigger early matters, though: an untreated infection can keep him unstable despite the hydrocortisone.',
          },
        ],
        after: 'He is admitted on stress-dose hydrocortisone. Stool samples and a urine test are sent, and his diarrhea settles over the next day.',
      },
      {
        id: 'sodium-rising',
        situation: [
          'Twelve hours after admission he is passing large volumes of pale urine.',
          'His sodium has risen much faster than expected.',
        ],
        vitals: { hr: 84, bp: '124/74', rr: 16, spo2: 97, on: 'room air', temp: 37.2, gcs: 15 },
        results: [
          { id: 'lab.sodium', label: 'Sodium', value: '134 mmol/L', note: '124 mmol/L twelve hours ago' },
          { id: 'lab.urine-osmolality', label: 'Urine osmolality', value: 'Low (dilute urine)' },
        ],
        question: 'What do you do?',
        options: [
          {
            text: 'Nothing: his sodium is now in the normal range',
            quality: 'poor',
            feedback: 'The number is normal, but the speed of the rise is the problem. A [[cond.hyponatremia|low sodium]] that corrects too fast can cause osmotic demyelination, a serious brain injury that appears days later.',
          },
          {
            text: 'Stop the hydrocortisone to slow the sodium rise',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Stopping the steroid would risk a second adrenal crisis. The rise in sodium is managed with fluids and close monitoring, not by withdrawing life-saving replacement.',
          },
          {
            text: 'Recheck the sodium in the morning and mention it on the ward round',
            quality: 'acceptable',
            feedback: 'Noticing it is the first step, but waiting until morning lets the sodium keep rising overnight. The speed of correction needs physician attention now, with more frequent checks.',
          },
          {
            text: 'Tell the physician now, because the rise is faster than the limits in the hospital protocol; check sodium every few hours and record urine output',
            quality: 'best',
            feedback: 'Cortisol deficiency causes antidiuretic hormone to be released inappropriately, which held water and lowered his sodium. Once cortisol is replaced, that signal switches off, he passes large volumes of dilute urine and sodium can rise too fast. The physician decides how to slow it (often with fluid changes); see [[cond.hyponatremia]] and [[phys.sodium-balance]].',
          },
        ],
        after: 'The physician adjusts his fluids, and his sodium rises more slowly over the next day with checks every few hours.',
      },
      {
        id: 'discharge',
        situation: [
          'Three days later he is eating, drinking and walking. His blood pressure is normal on a reducing hydrocortisone dose that will return to his usual prednisone.',
          'He says, "I thought the tablets were just for my shoulders. I didn\'t know missing them mattered."',
        ],
        vitals: { hr: 76, bp: '132/80', rr: 14, spo2: 98, on: 'room air', temp: 36.8, gcs: 15 },
        question: 'What must he and his wife know before he goes home?',
        options: [
          {
            text: 'Give them written [[proc.sick-day-rules|sick-day rules]] and leave the rest to his family doctor',
            quality: 'acceptable',
            feedback: 'Written rules are useful, but on their own they leave him without a way to give a steroid when he cannot keep tablets down, which is exactly what happened. An emergency injection kit and a steroid alert card close that gap.',
          },
          {
            text: 'Advise him to skip his steroid tablets on days when he is vomiting, to rest his stomach',
            quality: 'harmful',
            feedback: 'That is how this crisis started. When he cannot keep tablets down, he needs an injected steroid and urgent medical help, not a missed dose.',
          },
          {
            text: 'Explain that his body now depends on the prednisone; never stop it suddenly; increase the dose during illness as his written sick-day plan says; carry a steroid alert card; and keep an emergency hydrocortisone injection that his wife is trained to give if he is vomiting, then call for help',
            quality: 'best',
            feedback: 'Long-term steroids suppress the [[phys.hpa-axis|hypothalamic–pituitary–adrenal axis]], so his body cannot raise cortisol during illness. Sick-day dose increases, an alert card so emergency staff recognize the risk, and an injection kit for when tablets fail are the measures that prevent the next crisis. Any future reduction of prednisone is done slowly under supervision.',
          },
          {
            text: 'Stop the prednisone now, since his polymyalgia is quiet and the steroid caused this admission',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'Stopping suddenly after 14 months would leave him without enough cortisol and could cause another crisis. Any reduction is a slow taper planned by his physician, sometimes with testing of his own adrenal function.',
          },
        ],
        after: 'His wife practices with a trainer injection kit. He leaves with an alert card, a written plan and an appointment to discuss a slow taper.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.adrenal-crisis|Adrenal crisis]] from glucocorticoid-induced [[cond.adrenal-insufficiency|adrenal insufficiency]], triggered by [[cond.gastroenteritis|gastroenteritis]] and missed prednisone.',
      points: [
        'Anyone on long-term steroids who is shocked, vomiting or unwell may be in adrenal crisis; ask about steroids in every hypotensive patient.',
        'Give [[drug.hydrocortisone|hydrocortisone]] on suspicion, without waiting for results; a sample for cortisol may be drawn first if it causes no delay.',
        'Treat the companions: isotonic fluid, low glucose and the trigger.',
        'Steroid-induced insufficiency usually spares aldosterone; potassium is often normal and fludrocortisone is not needed.',
        'Sodium can rise fast once cortisol is replaced; monitor and keep correction within protocol limits.',
        'Prevention: sick-day rules, an alert card, an emergency injection kit and never stopping steroids suddenly.',
      ],
      pitfalls: [
        'Waiting for a cortisol result or a stimulation test before treating.',
        'Relying on vasopressors without replacing cortisol.',
        'Dropping back to the usual dose while the patient is still ill.',
        'Ignoring a fast rise in sodium because the value looks normal.',
      ],
    },
    refs: ['cond.adrenal-crisis', 'cond.adrenal-insufficiency', 'drug.hydrocortisone', 'drug.systemic-corticosteroids', 'drug.fludrocortisone', 'proc.sick-day-rules', 'lab.cortisol', 'proc.acth-stimulation-test', 'phys.hpa-axis', 'cond.hyponatremia', 'cond.polymyalgia-rheumatica'],
    sources: ['src.adrenal-insufficiency-es-2016', 'src.hyponatremia-2014', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 5. Thyroid storm with atrial fibrillation ─────────────────────────
  {
    id: 'endocrine.case.thyroid-storm',
    system: 'endocrine',
    title: 'Fever, agitation and a very fast irregular pulse',
    teaser: 'A 34-year-old who is hot, restless and confused, with a pulse too fast to count',
    setting: 'emergency department',
    roles: ['paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 3,
    patient: [
      '34-year-old woman brought in by ambulance from home, where her partner found her confused.',
      'History: [[cond.graves-disease|Graves disease]] diagnosed a year ago. She stopped her [[drug.antithyroid-drugs|antithyroid tablet]] (methimazole) two months ago because she felt well.',
      'For three days she has had a flu-like illness with cough and fever, then increasing restlessness, vomiting and diarrhea.',
      'Allergies: none known. Not pregnant on a urine test in the ambulance.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'She is hot to touch, drenched in sweat, restless and disoriented, pulling at her monitor leads.',
          'Her eyes are prominent ([[find.exophthalmos|exophthalmos]]) and there is a smooth swelling in her neck ([[find.goiter|goiter]]). Her hands have a fine tremor.',
          'The monitor shows a fast, irregularly irregular rhythm. There are fine crackles at both lung bases.',
        ],
        vitals: { hr: 168, bp: '148/58', rr: 28, spo2: 94, on: 'room air', temp: 40.1, gcs: 13, other: ['Wide pulse pressure', 'Irregular rhythm on monitor'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Give [[aspirin]] by mouth to bring her temperature down quickly',
            quality: 'harmful',
            feedback: 'Aspirin (a salicylate) displaces thyroid hormone from its carrier proteins in the blood, raising the free hormone level, so it is avoided in thyrotoxicosis. She is also confused and vomiting, so oral medicines are a poor route. Use [[drug.acetaminophen|acetaminophen]] and physical cooling.',
          },
          {
            text: 'Record a 12-lead ECG and prepare for immediate [[cardioversion|electrical cardioversion]] of the irregular rhythm',
            quality: 'poor',
            feedback: 'The ECG is right, but she is not in shock and her rhythm is driven by excess thyroid hormone. While she remains thyrotoxic, cardioversion often fails or the rhythm quickly returns. Rate control and treating the storm come first; cardioversion is for instability that does not respond.',
          },
          {
            text: 'Take blood cultures, start antibiotics and a fluid bolus for presumed [[cond.sepsis|sepsis]], and send thyroid tests to be reviewed when they return',
            quality: 'acceptable',
            feedback: 'Infection may well be present (it is a common trigger), so cultures and antibiotics are reasonable. But fever, confusion, a heart rate this high and vomiting in a person with untreated Graves disease is a clinical picture of [[cond.thyroid-storm|thyroid storm]], and its treatment should not wait for laboratory results.',
          },
          {
            text: 'Call the senior physician, attach full monitoring, record a 12-lead ECG, insert intravenous access, send thyroid tests, blood count, chemistry, liver tests and cultures, and start cooling with [[drug.acetaminophen|acetaminophen]] and fans',
            quality: 'best',
            feedback: 'This is a life-threatening state recognized clinically: high fever, agitation or confusion, a very fast heart rate with heart failure signs, and gut symptoms. Monitoring and an ECG define the rhythm, the bloods support the diagnosis and look for the trigger, and cooling treats a fever that drives metabolic demand. Senior help is needed early.',
          },
        ],
        after: 'The ECG shows [[atrial-fibrillation|atrial fibrillation]] at about 165 beats per minute. The physician diagnoses probable thyroid storm and starts treatment without waiting for the thyroid results.',
      },
      {
        id: 'storm-treatment',
        situation: [
          'Her thyroid results come back while treatment is being prepared, confirming severe thyrotoxicosis.',
          'The physician talks through the treatment plan with the team and asks what order the drugs go in.',
        ],
        vitals: { hr: 164, bp: '144/60', rr: 26, spo2: 94, on: 'room air', temp: 39.2, gcs: 13 },
        results: [
          { id: 'lab.tsh', label: 'TSH', value: 'Undetectable' },
          { id: 'lab.free-t4', label: 'Free T4', value: 'Markedly raised, above the assay\'s reporting range' },
          { id: 'lab.absolute-neutrophil-count', label: 'Neutrophil count', value: 'Normal' },
        ],
        question: 'Which plan reflects the usual order of treatment?',
        options: [
          {
            text: 'A beta-blocker to control the heart rate, an [[drug.antithyroid-drugs|antithyroid drug]] to stop new hormone production, then iodine at least an hour later to block hormone release, plus [[drug.hydrocortisone|hydrocortisone]] and supportive care',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Each drug targets a different step: the beta-blocker blunts the hormone\'s effects on the heart, the antithyroid drug stops synthesis, iodine blocks release, and a corticosteroid reduces conversion of T4 to the more active T3 and covers possible relative adrenal insufficiency. Iodine comes after the antithyroid drug so the gland cannot use it to make more hormone. Drug choices and doses follow guidelines and local protocol.',
          },
          {
            text: 'Give iodine first, because it acts fastest, then the antithyroid drug when it arrives from pharmacy',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Iodine given before synthesis is blocked can be used by the overactive gland as raw material for more hormone, worsening the storm. The antithyroid drug goes first and iodine follows after an interval.',
          },
          {
            text: 'Give a beta-blocker and supportive care now, and wait for the endocrine team before starting other drugs',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'Rate control and support are right and urgent, and endocrine advice is valuable. But storm treatment works through several drugs together, and the antithyroid drug takes time to act, so starting it should not wait for a consult that may take hours.',
          },
          {
            text: 'Treat the fever and infection only, and repeat the thyroid tests in the morning before deciding',
            quality: 'poor',
            feedback: 'The diagnosis is clinical and the tests already confirm severe thyrotoxicosis. Repeating them changes nothing, and untreated storm can progress to heart failure, shock and death.',
          },
        ],
        after: 'She receives an intravenous short-acting beta-blocker ([[esmolol]]) because of the heart failure signs, then an antithyroid drug, iodine an hour later and hydrocortisone. She is moved to intensive care.',
      },
      {
        id: 'heart-failure',
        situation: [
          'Two hours later her heart rate is slower but she is more breathless. Crackles now reach halfway up both lungs.',
          'Her blood pressure has dropped a little. She is still in atrial fibrillation.',
        ],
        vitals: { hr: 128, bp: '104/58', rr: 30, spo2: 91, on: 'room air', temp: 38.6, gcs: 14 },
        question: 'How do you handle the rhythm and the failing heart?',
        options: [
          {
            text: 'Give a large dose of a long-acting oral beta-blocker and add intravenous [[diltiazem]] to bring the rate under 100 quickly',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Both drugs weaken heart muscle contraction. In a heart already failing, combining them, especially a long-acting drug that cannot be switched off, can tip her into [[cardiogenic-shock|cardiogenic shock]]. Rate is lowered gradually with drugs that can be stopped quickly.',
          },
          {
            text: 'Give [[drug.oxygen|oxygen]] to a target saturation, titrate the short-acting beta-blocker carefully with close blood pressure monitoring, request an echocardiogram and discuss anticoagulation for the atrial fibrillation based on her stroke and bleeding risk',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Very fast rates impair filling and can cause tachycardia-related heart failure, so cautious rate control helps, but too much beta-blockade can depress a struggling heart. A short-acting drug can be turned down at once. An echocardiogram shows how the heart is coping, and [[atrial-fibrillation|atrial fibrillation]] needs a decision about clot prevention.',
          },
          {
            text: 'Give intravenous [[amiodarone]] to restore sinus rhythm',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'Amiodarone contains a large amount of iodine and can worsen thyrotoxicosis, so it is generally avoided as a first choice here. Atrial fibrillation driven by thyrotoxicosis often returns to normal rhythm once the hormone level falls.',
          },
          {
            text: 'Stop the beta-blocker completely because her blood pressure has fallen',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'Reducing or pausing it is reasonable if the blood pressure keeps falling, and stopping is quick with a short-acting drug. Stopping entirely, though, lets the rate climb back toward 160, which itself worsens heart failure. Careful titration is better than all or nothing.',
          },
        ],
        after: 'With oxygen and careful titration her rate settles around 110 and her breathing improves. The echocardiogram shows reduced but recovering heart function. Over the next two days she returns to sinus rhythm.',
      },
      {
        id: 'recovery',
        situation: [
          'Five days later she is alert, eating and in sinus rhythm, on an antithyroid drug, a beta-blocker and a reducing steroid dose.',
          'She asks whether she can go home and whether this will happen again.',
        ],
        vitals: { hr: 88, bp: '118/70', rr: 16, spo2: 98, on: 'room air', temp: 37.0, gcs: 15 },
        question: 'What is the right plan for discharge?',
        options: [
          {
            text: 'Arrange [[proc.radioactive-iodine|radioactive iodine]] treatment for tomorrow to cure the Graves disease straight away',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'Definitive treatment is the right goal, but not now: recent iodine treatment blocks uptake of the radioactive dose, and radioactive iodine can transiently worsen thyrotoxicosis. It is planned once she is stable and controlled, after discussing the options.',
          },
          {
            text: 'Stop the antithyroid drug when she feels well again, as before',
            quality: 'harmful',
            feedback: 'Stopping the drug without supervision is what preceded this storm. She needs to continue it until a planned definitive treatment or a supervised decision to stop.',
          },
          {
            text: 'Continue the antithyroid drug and beta-blocker, plan definitive treatment ([[proc.radioactive-iodine|radioactive iodine]] or [[proc.thyroidectomy|thyroidectomy]]) once she is controlled, and teach her to stop the antithyroid drug and get a blood count urgently if she develops a fever or sore throat',
            quality: 'best',
            feedback: 'Recurrence is prevented by keeping her thyroid controlled and then treating the gland definitively. Antithyroid drugs can rarely cause a dangerous fall in white cells (agranulocytosis), which presents as fever or sore throat and needs an urgent [[lab.absolute-neutrophil-count|neutrophil count]]. Pregnancy plans matter too, as they affect the choice of drug and of definitive treatment.',
          },
          {
            text: 'Continue her medicines and book an endocrine clinic appointment, without further advice',
            quality: 'acceptable',
            feedback: 'The medicines and follow-up are correct. Leaving out the warning signs of agranulocytosis and the reason not to stop treatment misses the two points most likely to protect her before that appointment.',
          },
        ],
        after: 'She goes home on treatment with written warning signs and an endocrine appointment to discuss definitive treatment.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.thyroid-storm|Thyroid storm]] in untreated [[cond.graves-disease|Graves disease]], triggered by a respiratory infection, with [[atrial-fibrillation|atrial fibrillation]] and heart failure.',
      points: [
        'Thyroid storm is a clinical diagnosis: fever, agitation or confusion, a very fast heart rate or heart failure, and gut symptoms in a thyrotoxic patient. Scoring systems exist to support, not replace, judgment.',
        'Treatment order: beta-blocker, antithyroid drug, then iodine at least an hour later, plus a corticosteroid, cooling and treatment of the trigger.',
        'Cool with [[drug.acetaminophen|acetaminophen]] and physical measures; avoid aspirin.',
        'In heart failure, use a short-acting beta-blocker and titrate carefully; amiodarone is generally avoided because of its iodine content.',
        'Thyrotoxic atrial fibrillation often reverts once the hormone level falls; decide on anticoagulation by stroke risk.',
        'Before discharge: do not stop treatment unsupervised, know the warning signs of agranulocytosis, and plan definitive treatment.',
      ],
      pitfalls: [
        'Waiting for thyroid results before treating.',
        'Giving iodine before the antithyroid drug.',
        'Aggressive rate control with long-acting negative inotropes in a failing heart.',
        'Attempting electrical cardioversion while she is still thyrotoxic and stable.',
      ],
    },
    refs: ['cond.thyroid-storm', 'cond.graves-disease', 'cond.hyperthyroidism', 'drug.antithyroid-drugs', 'drug.hydrocortisone', 'esmolol', 'atrial-fibrillation', 'lab.tsh', 'lab.free-t4', 'panel.thyroid', 'phys.thyroid-hormone-physiology', 'proc.radioactive-iodine', 'proc.thyroidectomy', 'tool.ecg-12-lead'],
    sources: ['src.thyroid-storm-jta-2016', 'src.hyperthyroidism-ata-2016', 'src.af-2023'],
    review: 'draft',
  },
];

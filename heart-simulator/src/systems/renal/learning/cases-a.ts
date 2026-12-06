import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Renal cases, part A: five simulated patients (planned cases 1–5). Patients are synthetic and every value is a
 * teaching value. Drug doses are left to local protocol and the drug label.
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const CATHETER: PlatformRole[] = ['er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 1. Hyperkalemia after missed dialysis ─────────────────────────
  {
    id: 'renal.case.hyperkalemia-missed-dialysis',
    system: 'renal',
    title: 'Weakness after two missed dialysis sessions',
    teaser: 'A 58-year-old whose legs "feel like lead" after a week away from his dialysis unit',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '58-year-old man brought to the emergency department by his daughter.',
      'History: [[cond.end-stage-kidney-disease|end-stage kidney disease]] from [[cond.diabetic-kidney-disease|diabetic kidney disease]], on [[proc.hemodialysis|hemodialysis]] three times a week through a fistula in his left forearm ([[proc.dialysis-access|dialysis access]]). He passes almost no urine.',
      'Medicines: [[drug.insulin|insulin]], a [[drug.phosphate-binders|phosphate binder]] with meals, and [[lisinopril]].',
      'Allergies: none known.',
      'This episode: he travelled to a family funeral and missed his last two dialysis sessions. He ate freely while away, including bananas, tomatoes and orange juice. Since this morning his legs feel heavy and weak and he feels "fluttering" in his chest.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'He walks slowly from the wheelchair to the stretcher and needs help to lift his legs onto it. He is alert and speaks in full sentences.',
          'His ankles are swollen ([[find.edema|edema]]) and there are fine [[find.crackles|crackles]] at both lung bases.',
          'The fistula in his left forearm has a buzzing vibration under your fingers (a thrill), which means blood is flowing through it.',
        ],
        vitals: { hr: 54, bp: '172/98', rr: 20, spo2: 94, on: 'room air', temp: 36.7, gcs: 15, other: ['Capillary glucose 148 mg/dL', 'Weight 3.5 kg above his usual post-dialysis weight'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Take a full set of bloods and wait for the laboratory [[lab.potassium|potassium]] before deciding whether he needs a monitor',
            quality: 'poor',
            feedback: 'The history already says the potassium is likely to be dangerously high: no kidney function, two missed sessions, a high-potassium diet, weakness and a slow pulse. A laboratory result can take an hour. The electrocardiogram takes two minutes and shows whether the heart is already affected.',
          },
          {
            text: 'Attach a cardiac monitor, record a 12-lead electrocardiogram now, place an intravenous line in the right arm and send a point-of-care [[lab.potassium|potassium]] with the laboratory bloods',
            quality: 'best',
            feedback: 'Missed dialysis with weakness and a slow pulse is [[hyperkalemia]] until proved otherwise. The electrocardiogram is the fastest test of whether the heart is in danger, and a blood gas analyzer gives a potassium within minutes ([[proc.point-of-care-testing|point-of-care testing]]). The fistula arm is kept free of needles, cuffs and lines to protect his [[proc.dialysis-access|dialysis access]].',
          },
          {
            text: 'Attach the monitor and record the electrocardiogram, but place the intravenous line in the left forearm because the vein there is large and easy to enter',
            quality: 'acceptable',
            feedback: 'The monitor and the electrocardiogram are the right priorities. The large "vein" in his left forearm is the fistula: a routine cannula there can cause bleeding, clotting or infection in the access he depends on. Use the other arm unless there is a true emergency with no alternative and local policy allows it.',
          },
          {
            text: 'Give [[furosemide]] and a large bag of intravenous saline to flush the potassium out through the kidneys',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'His kidneys make almost no urine, so a diuretic removes little potassium and the saline has nowhere to go. He is already [[find.fluid-overload|volume overloaded]] with crackles and a high blood pressure; a large fluid load can push him into [[cond.pulmonary-edema|pulmonary edema]].',
          },
        ],
        after: 'He is on the monitor with a line in his right arm. The 12-lead electrocardiogram prints as the point-of-care sample is run.',
      },
      {
        id: 'ecg-changes',
        situation: [
          'The electrocardiogram shows a slow, regular rhythm with tall, narrow, pointed T waves in the chest leads, flattened P waves and a widened QRS complex.',
          'He says the heaviness in his legs is getting worse. He has no chest pain.',
          'You can compare the pattern with the hyperkalemia tracings in [[tool.ecg-12-lead]].',
        ],
        vitals: { hr: 50, bp: '168/96', rr: 20, spo2: 94, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.potassium', label: 'Potassium (point of care)', value: '7.4 mmol/L', note: 'far above the illustrative adult interval; sample not hemolyzed' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '17 mEq/L', note: 'low: metabolic acidosis of kidney failure' },
          { id: 'lab.glucose', label: 'Glucose', value: '148 mg/dL' },
        ],
        question: 'The potassium is 7.4 mmol/L with electrocardiogram changes. What is the first treatment?',
        options: [
          {
            text: 'Give intravenous calcium now ([[calcium-chloride|calcium chloride]] or calcium gluconate, dose and route per local protocol) with continuous monitoring, and repeat the electrocardiogram afterwards',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'Calcium does not lower the potassium; it makes heart muscle cells less excitable again within minutes, which protects against [[ventricular-fibrillation|ventricular fibrillation]] and asystole. A wide QRS is the sign that the heart needs this protection first. The effect lasts well under an hour, so the treatments that lower potassium must follow at once. Roles that cannot give it call for it immediately.',
          },
          {
            text: 'Start nebulized [[albuterol]] first, because it can be given without waiting for a drug to be drawn up',
            quality: 'acceptable',
            feedback: 'Albuterol does move potassium into cells and starting it early is sensible, especially for roles that cannot give intravenous drugs. It takes many minutes to work and does nothing to steady the heart in the meantime. With a wide QRS, calcium comes first or at the same moment.',
          },
          {
            text: 'Repeat the potassium on a fresh laboratory sample to rule out a false result before treating',
            quality: 'poor',
            feedback: 'A falsely high potassium from a damaged sample is common, and checking a surprising result is usually right. Here the history, the weakness and the electrocardiogram all agree with the number. When the electrocardiogram shows hyperkalemia, treatment does not wait for confirmation.',
          },
          {
            text: 'Give an oral [[drug.potassium-binders|potassium binder]] and recheck the potassium in four hours',
            quality: 'harmful',
            feedback: 'Binders remove potassium through the gut over hours to days. Used alone they leave an unstable heart unprotected for hours, in a patient whose rhythm could become fatal in minutes. They are a later addition, never the first step when the electrocardiogram has changed.',
          },
        ],
        after: 'After intravenous calcium the QRS narrows on the monitor within a few minutes. The T waves are still tall and pointed.',
      },
      {
        id: 'shift-potassium',
        situation: [
          'The repeat electrocardiogram shows a narrower QRS at a rate of 62 per minute. The potassium in his blood has not changed yet.',
          'He is still weak. His breathing is unchanged, with crackles at the bases.',
        ],
        vitals: { hr: 62, bp: '170/96', rr: 20, spo2: 94, on: 'room air', gcs: 15 },
        question: 'How do you lower the potassium in his blood over the next hour?',
        options: [
          {
            text: 'Give sodium polystyrene or another [[drug.potassium-binders|binder]] and treat the acidosis with a large infusion of [[sodium-bicarbonate|sodium bicarbonate]]',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Neither works quickly enough to be the main treatment. Bicarbonate lowers potassium slowly and unreliably, and each dose carries a sodium and fluid load that an overloaded patient who cannot pass urine handles badly. Insulin with glucose and inhaled albuterol are the fast, dependable ways to shift potassium.',
          },
          {
            text: 'Give nebulized [[albuterol]] alone and hold the insulin, because he is diabetic and already takes insulin at home',
            quality: 'acceptable',
            feedback: 'Albuterol helps, but some patients respond poorly to it, so it is used together with insulin and not instead of it. Diabetes is not a reason to withhold the treatment; it is a reason to follow the glucose closely.',
          },
          {
            text: 'Give intravenous insulin with glucose ([[insulin-dextrose]], per protocol) and nebulized [[albuterol]], and check his capillary glucose regularly for the next several hours',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Insulin and beta-agonists both drive potassium into cells ([[phys.potassium-balance|potassium balance]]), and their effects add together. The potassium falls within about half an hour and stays lower for a few hours. Insulin lasts longer when the kidneys cannot clear it, so [[cond.hypoglycemia|hypoglycemia]] is the main risk and glucose checks are part of the treatment.',
          },
          {
            text: 'Give a second and third dose of calcium to bring the potassium down faster',
            quality: 'harmful',
            scope: ADVANCED,
            feedback: 'Calcium does not move or remove potassium at all, so repeating it for this purpose leaves the potassium untouched while giving a false sense of treatment. Calcium is repeated only when electrocardiogram changes persist or return. The potassium itself must be shifted and then removed.',
          },
        ],
        after: 'Insulin with glucose is given and a nebulizer runs. A glucose check is scheduled every 30 to 60 minutes.',
      },
      {
        id: 'remove-potassium',
        situation: [
          'Forty-five minutes later he feels a little stronger. The T waves are less pointed.',
          'A colleague says, "The potassium is coming down nicely. He can go to the ward and have his usual dialysis slot the day after tomorrow."',
        ],
        vitals: { hr: 70, bp: '166/94', rr: 20, spo2: 94, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.potassium', label: 'Potassium (laboratory)', value: '6.3 mmol/L', note: 'falling, still high' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '11.8 mg/dL', note: 'expected in dialysis-dependent kidney failure' },
          { id: 'lab.bun', label: 'Urea nitrogen', value: '96 mg/dL' },
        ],
        question: 'What is the plan from here?',
        options: [
          {
            text: 'Call nephrology now for urgent [[proc.hemodialysis|hemodialysis]], keep him on the cardiac monitor, and repeat the potassium and glucose while it is arranged',
            quality: 'best',
            feedback: 'Everything given so far has only steadied the heart or hidden potassium inside cells for a few hours; none of it has left his body. With no kidney function, dialysis is the treatment that removes potassium, and it also removes the excess fluid. The potassium will climb again as the insulin and albuterol wear off, so he stays monitored until dialysis starts.',
          },
          {
            text: 'Give a [[drug.potassium-binders|potassium binder]] now and ask a colleague to phone the dialysis unit when they are free',
            quality: 'acceptable',
            feedback: 'A binder is a reasonable addition because it does remove some potassium through the gut. It is slow, and the call to nephrology is the urgent step, not the optional one. Make the call yourself or make sure it is happening now.',
          },
          {
            text: 'Move him to an unmonitored ward bed to wait for his next scheduled dialysis session',
            quality: 'harmful',
            feedback: 'The shifted potassium returns to the blood within hours. Without monitoring, a rebound would first show itself as a collapse. A patient treated for hyperkalemia with electrocardiogram changes stays on a monitor until the potassium has been removed.',
          },
          {
            text: 'Repeat the insulin and glucose every two hours through the night so that dialysis can wait until the morning',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Repeated shifting buys time when dialysis truly cannot be reached, but it stacks up the risk of hypoglycemia and removes no potassium or fluid. When dialysis is available, using it early is safer than a night of temporary measures.',
          },
        ],
        after: 'Nephrology accepts him for urgent dialysis and the dialysis nurse is on the way. He stays on the monitor in the resuscitation area.',
      },
      {
        id: 'hypoglycemia',
        situation: [
          'Ninety minutes after the insulin, while waiting for the dialysis nurse, he becomes sweaty and shaky and gives muddled answers.',
          'The monitor shows a regular rhythm at 96 per minute with a narrow QRS.',
        ],
        vitals: { hr: 96, bp: '158/90', rr: 20, spo2: 95, on: 'room air', gcs: 14, other: ['Capillary glucose 49 mg/dL'] },
        question: 'What has happened, and what do you do?',
        options: [
          {
            text: 'Assume the potassium has rebounded and give another dose of intravenous calcium',
            quality: 'poor',
            scope: ADVANCED,
            feedback: 'The rhythm is regular with a narrow QRS, which argues against a potassium effect on the heart, and the glucose result explains the picture. Sweating, tremor and confusion after insulin are [[cond.hypoglycemia|hypoglycemia]] until the glucose says otherwise. Check the measurable cause first.',
          },
          {
            text: 'Give him a glass of orange juice to drink',
            quality: 'acceptable',
            feedback: 'Sugar by mouth treats hypoglycemia in a patient who can swallow safely, and acting at once is right. He is confused, so swallowing may not be safe, and orange juice is high in potassium, which is the last thing he needs. With a line in place, intravenous glucose is the better choice; if sugar is given by mouth, use glucose gel or tablets.',
          },
          {
            text: 'Hold all glucose because he is diabetic and his sugar will rise again by itself',
            quality: 'harmful',
            feedback: 'The insulin given for the potassium is still acting and will act for longer than usual because his kidneys cannot clear it. Untreated, the glucose keeps falling, with seizures, coma and brain injury as possible results. Diabetes does not protect against hypoglycemia.',
          },
          {
            text: 'Treat the low glucose now with intravenous [[dextrose]] per protocol, recheck it within 15 minutes and continue regular checks for several more hours',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'This is the expected complication of treating hyperkalemia with insulin, and it is more likely in kidney failure. Intravenous glucose corrects it within minutes. Because the insulin outlasts a single dose of glucose, the checks continue for hours, including during and after dialysis.',
          },
        ],
        after: 'His glucose rises to 132 mg/dL and he is clear-headed again. Dialysis starts through his fistula an hour later; afterwards the potassium is 4.6 mmol/L and he is 3 kg lighter.',
      },
    ],
    debrief: {
      diagnosis: 'Severe [[hyperkalemia]] with electrocardiogram changes and [[find.fluid-overload|volume overload]] after two missed [[proc.hemodialysis|hemodialysis]] sessions in a patient with [[cond.end-stage-kidney-disease|end-stage kidney disease]].',
      points: [
        'A dialysis patient with weakness, a slow pulse or palpitations after missed sessions has hyperkalemia until proved otherwise: monitor and electrocardiogram first, laboratory result second.',
        'Three steps in order: steady the heart (intravenous calcium), shift potassium into cells ([[insulin-dextrose|insulin with glucose]] and [[albuterol]]), then remove it (dialysis; [[drug.potassium-binders|binders]] are slow helpers).',
        'Calcium and shifting are temporary. The potassium returns within hours unless it is removed, so the patient stays monitored until dialysis.',
        'Insulin lasts longer in kidney failure: check glucose regularly for hours after the dose.',
        'Protect the fistula arm: no needles, lines or blood pressure cuffs on it. See [[proc.dialysis-access]].',
        'Fluids and diuretics do not treat hyperkalemia in a patient who passes no urine, and fluid can cause [[cond.pulmonary-edema|pulmonary edema]].',
      ],
      pitfalls: [
        'Waiting for a laboratory potassium when the history and electrocardiogram already show the danger.',
        'Believing calcium lowers the potassium and stopping there.',
        'Sending the patient to an unmonitored bed once the first repeat potassium looks better.',
        'Forgetting glucose checks after insulin, or treating hypoglycemia with a high-potassium drink.',
      ],
    },
    refs: [
      'hyperkalemia', 'cond.end-stage-kidney-disease', 'proc.hemodialysis', 'proc.dialysis-access', 'phys.potassium-balance', 'drug.potassium-binders',
      'calcium-chloride', 'insulin-dextrose', 'albuterol', 'sodium-bicarbonate', 'dextrose', 'find.fluid-overload', 'cond.hypoglycemia',
      'lab.potassium', 'lab.glucose', 'tool.ecg-12-lead',
    ],
    sources: ['src.hyperkalemia-kdigo-2020', 'src.aha-ecc-2025', 'src.kdoqi-access-2019'],
    review: 'draft',
  },
  // ───────────────────────── 2. Prerenal acute kidney injury ─────────────────────────
  {
    id: 'renal.case.dehydration-aki',
    system: 'renal',
    title: 'Vomiting, diarrhea and a rising creatinine',
    teaser: 'A 72-year-old who kept taking all her tablets through four days of a stomach bug',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 1,
    patient: [
      '72-year-old woman who lives alone, brought in by a neighbor.',
      'History: high blood pressure, [[cond.type-2-diabetes|type 2 diabetes]] and [[cond.osteoarthritis|osteoarthritis]] of both knees. Her kidney function was normal three months ago ([[lab.creatinine|creatinine]] 0.9 mg/dL).',
      'Medicines: [[lisinopril]], a [[drug.thiazide-diuretics|thiazide diuretic]], [[drug.metformin|metformin]], and an over-the-counter anti-inflammatory painkiller ([[drug.nsaids|NSAID]]) three times a day for her knees.',
      'Allergies: none known.',
      'This episode: four days of vomiting and watery diarrhea after a family meal ([[cond.gastroenteritis|gastroenteritis]]). She has kept down only sips of water but took every tablet "so as not to fall behind". She has passed very little urine since yesterday.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'She is tired but alert and answers clearly. Her mouth and tongue are dry and her eyes look sunken.',
          'She felt faint when she stood to move onto the stretcher. Her abdomen is soft with mild tenderness all over and active bowel sounds.',
          'Her lungs are clear and she has no ankle swelling.',
        ],
        vitals: { hr: 112, bp: '98/60', rr: 20, spo2: 97, on: 'room air', temp: 37.4, gcs: 15, other: ['Capillary glucose 132 mg/dL', 'Capillary refill 4 seconds'] },
        question: 'How do you assess her?',
        options: [
          {
            text: 'Complete a structured [[proc.volume-status-assessment|volume status assessment]] (lying and standing pulse and blood pressure if safe, mucous membranes, capillary refill, recent urine output and weight), obtain intravenous access, and send a [[panel.bmp|metabolic panel]] and a [[lab.urinalysis|urinalysis]]',
            quality: 'best',
            feedback: 'Her story (losses from the gut, poor intake) and findings (fast pulse, low blood pressure, dry mouth, faintness on standing, slow [[proc.capillary-refill-test|capillary refill]]) point to [[find.hypovolemia|volume depletion]]. No single sign is reliable, so several are combined. Little urine for a day means the kidneys may already be affected, which the blood and urine tests will show.',
          },
          {
            text: 'Start an intravenous line and a first bag of isotonic fluid on the basis of her appearance, and send bloods as the line goes in',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'She looks volume depleted and fluid is very likely what she needs, so nothing harmful happens here. A quick structured assessment first gives a baseline to judge the response against and checks for the patient who looks dry but has heart failure. Do the assessment as the fluid starts.',
          },
          {
            text: 'Give an [[drug.antiemetics|antiemetic]], encourage her to drink in the waiting area and review her when a cubicle is free',
            quality: 'poor',
            feedback: 'Oral rehydration suits mild gastroenteritis. A blood pressure of 98/60 with a pulse of 112, faintness on standing and almost no urine is not mild, and an older adult on a diuretic and a blood pressure medicine has little reserve. She needs assessment and monitoring now.',
          },
          {
            text: 'Give an injection of an anti-inflammatory painkiller for her abdominal cramps before anything else',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'An [[drug.nsaids|NSAID]] narrows the vessel that brings blood into each filtering unit of the kidney. In a volume-depleted patient the kidney depends on keeping that vessel open, so the drug can turn reduced blood flow into kidney injury. She has already been taking one for days.',
          },
        ],
        after: 'Her pulse rises by 28 beats per minute and her systolic pressure falls to 84 mmHg on standing, and she has to sit down. A line is placed and bloods and urine are sent.',
      },
      {
        id: 'results',
        situation: [
          'She has passed 60 mL of dark urine since arrival. The results come back.',
          'Nothing in her history or examination suggests a blocked bladder: no lower abdominal swelling or discomfort.',
        ],
        vitals: { hr: 110, bp: '100/62', rr: 20, spo2: 97, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: '2.4 mg/dL', note: 'was 0.9 mg/dL three months ago' },
          { id: 'lab.bun', label: 'Urea nitrogen', value: '62 mg/dL', note: 'raised more than the creatinine' },
          { id: 'lab.sodium', label: 'Sodium', value: '133 mmol/L' },
          { id: 'lab.potassium', label: 'Potassium', value: '5.3 mmol/L', note: 'slightly above the illustrative interval' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '17 mEq/L', note: 'low' },
          { id: 'lab.lactate', label: 'Lactate', value: '2.6 mmol/L', note: 'mildly raised' },
          { id: 'lab.urinalysis', label: 'Urinalysis', value: 'Concentrated; no blood, no protein', note: 'microscopy: no cells or casts of note' },
          { id: 'lab.urine-electrolytes', label: 'Urine sodium', value: 'Low', note: 'the kidney is holding on to salt; less reliable on a diuretic' },
        ],
        question: 'How do you read these results, and what do you do?',
        options: [
          {
            text: 'Give [[furosemide]] to restart her urine output and protect the kidneys',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'Her urine output is low because the kidneys are correctly saving salt and water, not because they need a push. A diuretic removes more volume from a depleted patient and deepens the injury. Diuretics treat [[find.fluid-overload|volume overload]]; they do not treat or prevent [[cond.acute-kidney-injury|acute kidney injury]].',
          },
          {
            text: 'Request a CT of the abdomen with intravenous contrast to look for a cause before giving any treatment',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'The cause is already clear from the history, and treatment should not wait for imaging. If imaging of the kidneys were needed, [[proc.renal-ultrasound|ultrasound]] answers the usual question (is there a blockage?) without contrast. Contrast in a volume-depleted patient with a newly raised creatinine is a risk to weigh, not a routine first step ([[cond.contrast-associated-kidney-injury]]).',
          },
          {
            text: 'Recognize [[cond.prerenal-azotemia|prerenal acute kidney injury]] and give isotonic [[drug.crystalloids|crystalloid]] in measured boluses (volume per local protocol), reassessing pulse, blood pressure, lungs and urine output after each one',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'A creatinine that has more than doubled within days meets the definition of [[cond.acute-kidney-injury|acute kidney injury]]. Concentrated urine with no cells or casts, low urine sodium and urea raised out of proportion to creatinine all fit a kidney that is healthy but underfilled. Restoring volume is the treatment, and reassessing after each bolus shows when to stop ([[proc.intravenous-fluid-therapy|intravenous fluid therapy]]).',
          },
          {
            text: 'Start a slow maintenance infusion and recheck the creatinine tomorrow',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'This moves in the right direction and avoids giving too much. A maintenance rate replaces ongoing needs but takes many hours to repay her deficit, and her blood pressure and kidneys are underfilled now. Boluses with reassessment correct the deficit sooner and with a check after each step.',
          },
        ],
        after: 'She receives isotonic crystalloid in boluses with a check after each one. Her pulse begins to fall.',
      },
      {
        id: 'medicines',
        situation: [
          'While the fluid runs, the pharmacist asks which of her regular medicines should be given tonight.',
          'She asks for "her usual knee tablet" because the stretcher is uncomfortable.',
        ],
        vitals: { hr: 98, bp: '108/66', rr: 18, spo2: 97, on: 'room air', gcs: 15 },
        question: 'What do you do about her medicines?',
        options: [
          {
            text: 'Continue everything except the anti-inflammatory painkiller, which is the only one that harms kidneys',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'Stopping the [[drug.nsaids|NSAID]] removes the most direct insult, which is worthwhile. The other three still matter today: the diuretic and the blood pressure medicine keep her underfilled and her filtering pressure low, and metformin is not safe while the kidney function is this poor.',
          },
          {
            text: 'Hold the [[drug.nsaids|NSAID]], [[lisinopril]], the [[drug.thiazide-diuretics|thiazide]] and [[drug.metformin|metformin]] for now, offer [[drug.acetaminophen|acetaminophen]] for her knees, and record a plan to review each one as she recovers',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Each of the four adds to the problem while she is volume depleted. The NSAID narrows the vessel entering the filter; lisinopril relaxes the vessel leaving it, so filtering pressure falls ([[phys.renal-autoregulation|autoregulation]] and the [[phys.raas|renin–angiotensin–aldosterone system]]); the diuretic removes more salt and water; and metformin builds up when the kidneys fail, with a risk of lactic acidosis. These are temporary holds with a review date, not permanent stops. Roles that do not prescribe flag the list to the prescriber.',
          },
          {
            text: 'Give all her usual medicines, because blood pressure and diabetes tablets must never be missed',
            quality: 'poor',
            feedback: 'Missing long-term medicines for no reason is a real problem, but here there is a reason. Her blood pressure is low, she is volume depleted and her kidneys are injured; the same tablets that protect her in health work against her tonight. The decision is made drug by drug, by the prescriber.',
          },
          {
            text: 'Give her usual anti-inflammatory tablet now, since the fluids will protect her kidneys',
            quality: 'harmful',
            feedback: 'Fluid does not cancel the effect of an NSAID on the blood vessel that feeds the filter, and her kidneys are already injured. Another dose prolongs the injury. Acetaminophen or non-drug measures are the safer choices for her knee pain today.',
          },
        ],
        after: 'The four medicines are held with a written review plan, and she takes acetaminophen for her knees.',
      },
      {
        id: 'reassessment',
        situation: [
          'Three hours after arrival she has had several boluses. She feels better and can stand without faintness. Her mouth is moist.',
          'She has passed 180 mL of paler urine in the last hour. Her lungs remain clear.',
          'A junior colleague suggests "keeping the boluses going every hour until the creatinine is normal".',
        ],
        vitals: { hr: 84, bp: '124/72', rr: 16, spo2: 97, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.lactate', label: 'Lactate', value: '1.3 mmol/L', note: 'back inside the illustrative interval' },
          { id: 'lab.potassium', label: 'Potassium', value: '4.8 mmol/L' },
        ],
        question: 'What now?',
        options: [
          {
            text: 'Continue hourly boluses until the creatinine returns to 0.9 mg/dL',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'Creatinine falls over days, long after the circulation is refilled, so it cannot be the signal to stop fluid. Boluses given past the point of need collect in the lungs and tissues ([[find.fluid-overload|volume overload]]), and overload itself is linked to worse kidney outcomes. Stop when the bedside signs say she is refilled.',
          },
          {
            text: 'Stop all intravenous fluid and take out the line, because she is now drinking',
            quality: 'poor',
            feedback: 'Ending the boluses is right. Diarrhea may continue and she has only just started to drink, so removing her access and all support at once risks sliding back. A period of maintenance fluid or supervised oral intake, with losses recorded, is safer.',
          },
          {
            text: 'Stop the boluses and continue a maintenance infusion overnight without recording intake and output',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Changing from boluses to maintenance fits her improvement. Without an intake and output record nobody will know whether she is keeping up with her losses or drifting into excess, and the next creatinine will be hard to interpret. The chart is a small task with a large payoff.',
          },
          {
            text: 'Stop the boluses now that she is refilled, change to maintenance fluid or oral intake matched to ongoing losses, keep an intake and output chart, and repeat the creatinine and electrolytes in the morning',
            quality: 'best',
            feedback: 'Pulse, blood pressure, standing tolerance, lactate and urine output have all recovered: those are the endpoints of resuscitation. From here fluid replaces what she continues to lose ([[proc.fluid-balance-monitoring|fluid balance charting]]). The creatinine is the slower marker that confirms the kidney is recovering; if it failed to fall, the search for another cause would begin, starting with a [[proc.bladder-scan|bladder scan]] and [[proc.renal-ultrasound|ultrasound]] for obstruction.',
          },
        ],
        after: 'She is admitted overnight on a fluid balance chart. She passes 1.4 L of urine by morning and is eating breakfast.',
      },
      {
        id: 'discharge-planning',
        situation: [
          'The next afternoon the diarrhea has stopped and she is eating and drinking normally. Her blood pressure is 138/82 mmHg.',
          'She asks, "Which of my tablets do I go back on, and what do I do if I get a bug like this again?"',
        ],
        vitals: { hr: 78, bp: '138/82', rr: 16, spo2: 98, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.5 mg/dL', note: 'falling from 2.4 mg/dL; not yet at her baseline' },
          { id: 'lab.potassium', label: 'Potassium', value: '4.4 mmol/L' },
        ],
        question: 'What is the plan for going home?',
        options: [
          {
            text: 'Arrange a repeat creatinine within days and a medicine review: restart the held medicines one at a time as the prescriber decides once kidney function has recovered, avoid NSAIDs, and explain what to do with these tablets during future vomiting or diarrhea',
            quality: 'best',
            feedback: 'An episode of acute kidney injury raises the risk of another and of later [[cond.chronic-kidney-disease|chronic kidney disease]], so recovery is confirmed with a blood test and not assumed. Lisinopril and metformin have long-term benefits and are usually restarted when it is safe. Many services give "sick day" advice to pause certain medicines during illness with poor intake; the evidence behind it is limited, so the advice should come from her own prescriber.',
          },
          {
            text: 'Discharge her with a primary care appointment in two weeks and tell her to stay off all four medicines until then',
            quality: 'acceptable',
            feedback: 'Follow-up is arranged and nothing nephrotoxic is restarted too early. Two weeks without any blood pressure or diabetes treatment, and without a blood test to show the kidney has recovered, is longer than it needs to be. An earlier test and a staged restart serve her better.',
          },
          {
            text: 'Tell her that lisinopril damaged her kidneys and she must never take it again',
            quality: 'poor',
            feedback: 'Lisinopril did not damage healthy kidneys; it removed a safety mechanism at a moment when she was volume depleted. In the long run this class of medicine protects the heart and kidneys of many patients with diabetes and high blood pressure. A permanent ban for a temporary problem costs her that benefit.',
          },
          {
            text: 'Restart all her medicines today, including the anti-inflammatory painkiller, and discharge her with no follow-up',
            quality: 'harmful',
            feedback: 'Her kidney function has not yet returned to baseline, and the NSAID is the medicine most likely to injure it again. With no repeat test, a kidney that fails to recover would go unnoticed. This sets up the same admission again.',
          },
        ],
        after: 'She goes home with a blood test booked in three days, a written list of which medicines to restart and when, and acetaminophen for her knees.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.prerenal-azotemia|Prerenal acute kidney injury]] from [[find.hypovolemia|volume depletion]] due to [[cond.gastroenteritis|gastroenteritis]], made worse by an NSAID, an angiotensin-converting enzyme inhibitor and a diuretic taken through the illness.',
      points: [
        '[[cond.acute-kidney-injury|Acute kidney injury]] is defined by a rise in [[lab.creatinine|creatinine]] or a fall in urine output over hours to days. Always compare with a previous value.',
        'Prerenal injury means the kidney is healthy but underfilled: concentrated bland urine, low urine sodium, and prompt improvement once volume is restored.',
        'Judge volume with several signs together ([[proc.volume-status-assessment]]), give isotonic fluid in measured steps, and stop on bedside endpoints, not on the creatinine.',
        'An NSAID plus a renin–angiotensin blocker plus a diuretic during a dehydrating illness is a well-known combination behind acute kidney injury. Review every medicine.',
        'Hold [[drug.metformin|metformin]] while kidney function is acutely reduced.',
        'Prolonged underfilling can progress to [[cond.acute-tubular-necrosis|acute tubular necrosis]], which does not reverse with fluid alone. Confirm recovery with a repeat test.',
      ],
      pitfalls: [
        'Giving a diuretic to "make urine" in a volume-depleted patient.',
        'Continuing fluid boluses until the creatinine is normal.',
        'Forgetting over-the-counter painkillers when taking the medicine history.',
        'Stopping a protective long-term medicine for good because of one episode.',
      ],
    },
    refs: [
      'cond.prerenal-azotemia', 'cond.acute-kidney-injury', 'cond.acute-tubular-necrosis', 'find.hypovolemia', 'find.oliguria', 'proc.volume-status-assessment',
      'proc.intravenous-fluid-therapy', 'proc.fluid-balance-monitoring', 'drug.crystalloids', 'drug.nsaids', 'drug.thiazide-diuretics', 'drug.metformin',
      'lisinopril', 'phys.renal-autoregulation', 'phys.raas', 'lab.creatinine', 'lab.bun', 'lab.urine-electrolytes', 'lab.urinalysis', 'cond.gastroenteritis',
    ],
    sources: ['src.kdigo-aki-2012', 'src.openstax-ap2e'],
    review: 'draft',
  },
  // ───────────────────────── 3. Acute urinary retention with postrenal kidney injury ─────────────────────────
  {
    id: 'renal.case.obstructive-uropathy',
    system: 'renal',
    title: 'Older man who cannot pass urine',
    teaser: 'A 74-year-old pacing the waiting room, holding his lower abdomen',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '74-year-old man who arrives with his wife.',
      'History: [[cond.benign-prostatic-hyperplasia|benign prostatic hyperplasia]] (an enlarged [[anat.prostate|prostate]]) with a weak stream and getting up three times a night for about two years; he has put off seeing a doctor about it. High blood pressure. Long-standing [[find.constipation|constipation]].',
      'Medicines: a blood pressure tablet. For the past three days, an over-the-counter cold and allergy remedy containing a sedating antihistamine ([[diphenhydramine]]) and a decongestant.',
      'Allergies: none known.',
      'This episode: he has been dribbling small amounts for about a week and has passed nothing at all for 14 hours, with pain above the pubic bone that is now severe.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'He cannot sit still and is sweating with pain. He says he feels a constant, desperate need to pass urine but nothing comes.',
          'There is a firm, tender swelling in the lower abdomen that reaches almost to the navel and is dull when tapped.',
          'He has no fever, no back pain and normal strength and feeling in his legs.',
        ],
        vitals: { hr: 104, bp: '176/98', rr: 20, spo2: 98, on: 'room air', temp: 36.9, gcs: 15, other: ['Pain 9/10'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Give him a liter of water to drink and an intravenous fluid bolus to help him pass urine',
            quality: 'poor',
            feedback: 'His kidneys are making urine; the problem is that it cannot get out. More fluid in means more urine arriving in a bladder that is already overstretched, and more pain. The outlet has to be opened.',
          },
          {
            text: 'Give [[furosemide]] to increase the flow and force the blockage open',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'A diuretic makes the kidneys produce urine faster. Against a blocked outlet that only raises the pressure in the bladder and, behind it, in the ureters and kidneys, with worse pain and a greater risk of kidney injury. Nothing about a diuretic opens the urethra.',
          },
          {
            text: 'Proceed straight to [[proc.urinary-catheterization|urinary catheterization]] on the strength of the history and the palpable bladder',
            quality: 'acceptable',
            scope: CATHETER,
            feedback: 'A painful, palpable bladder with no urine for 14 hours is [[cond.urinary-retention|acute urinary retention]] on clinical grounds, and relieving it promptly is right. A scan takes under a minute, confirms the diagnosis without touching the urethra and records a starting volume, so it is worth doing when a scanner is at hand.',
          },
          {
            text: 'Confirm the full bladder with a [[proc.bladder-scan|bladder scan]], give analgesia, and prepare to drain the bladder',
            quality: 'best',
            feedback: 'The picture is [[cond.urinary-retention|acute urinary retention]]: inability to pass urine, pain and a distended bladder. A bladder scan confirms it in seconds and gives a volume. Draining the bladder is both the treatment and the pain relief, so preparation starts now. His high blood pressure and fast pulse are most likely due to pain and are rechecked afterwards.',
          },
        ],
        after: 'The bladder scan shows more than 999 mL, the top of its range. He is given analgesia and the catheter equipment is set out.',
      },
      {
        id: 'catheterization',
        situation: [
          'He lies on the stretcher, still in severe pain. You are about to drain his bladder through the urethra.',
          'His wife asks whether the tube could do any damage "with his prostate being so big".',
        ],
        vitals: { hr: 100, bp: '170/96', rr: 20, spo2: 98, on: 'room air', gcs: 15 },
        question: 'How is the catheter placed safely?',
        options: [
          {
            text: 'Use aseptic technique and plenty of lubricating gel, advance the catheter gently to its full length, inflate the balloon only after urine flows, then record the volume drained and send a urine sample',
            quality: 'best',
            scope: CATHETER,
            feedback: 'Full insertion with urine flowing shows that the balloon is in the bladder and not in the urethra. The volume drained is a clinical result: a very large volume suggests that retention has been building for some time. A sample is taken because infection can both cause and follow retention ([[proc.urine-specimen-collection|urine specimen collection]]). See [[proc.urinary-catheterization]] for the steps and role limits.',
          },
          {
            text: 'Ask a more experienced colleague to place the catheter because of his enlarged prostate, and give more analgesia while waiting a few minutes',
            quality: 'acceptable',
            feedback: 'Asking for help with a catheter that may be difficult is good practice, not a failure, and a short wait with analgesia is reasonable. The wait must stay short: every hour of retention adds pain and back-pressure on the kidneys.',
          },
          {
            text: 'Drain 300 mL, clamp the catheter for 30 minutes, and repeat in stages to prevent bleeding and a fall in blood pressure',
            quality: 'poor',
            scope: CATHETER,
            feedback: 'Staged emptying is a long-standing habit, but studies comparing it with complete drainage have not shown that it prevents bleeding or low blood pressure, and it prolongs his pain. Many services now drain the bladder fully while watching the patient. Follow local policy, which varies.',
          },
          {
            text: 'If the catheter meets resistance, push firmly past it and inflate the balloon to hold it in place',
            quality: 'harmful',
            scope: CATHETER,
            feedback: 'Force can tear the [[anat.urethra|urethra]] or create a false passage, and a balloon inflated inside the urethra causes bleeding and scarring that can narrow it for life. Resistance is the signal to stop and call a senior clinician or urology, who may use a different catheter or a tube placed through the lower abdominal wall.',
          },
        ],
        after: 'The catheter passes with gentle pressure and clear yellow urine flows. His pain eases within minutes. In total 1,450 mL drains.',
      },
      {
        id: 'kidney-function',
        situation: [
          'He is comfortable and his blood pressure has settled. The blood results and a bedside [[proc.renal-ultrasound|ultrasound]] are back.',
          'The ultrasound shows widening of the urine-collecting system of both kidneys ([[cond.obstructive-uropathy|hydronephrosis]]) and an empty bladder with the catheter balloon in it.',
          'He says, "I feel fine now. Can you take this tube out so I can go home?"',
        ],
        vitals: { hr: 82, bp: '142/84', rr: 16, spo2: 98, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: '3.1 mg/dL', note: 'was 1.1 mg/dL a year ago' },
          { id: 'lab.bun', label: 'Urea nitrogen', value: '58 mg/dL' },
          { id: 'lab.potassium', label: 'Potassium', value: '5.4 mmol/L', note: 'slightly above the illustrative interval' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '19 mEq/L', note: 'low' },
          { id: 'lab.urinalysis', label: 'Urinalysis', value: 'No nitrite, no leukocyte esterase, trace blood' },
        ],
        question: 'What do these results mean for the plan?',
        options: [
          {
            text: 'Remove the catheter as he asks, since the bladder is empty, and discharge him to see his own doctor',
            quality: 'harmful',
            feedback: 'The cause of the blockage (the prostate, helped by the cold remedy and constipation) is unchanged, so retention is very likely to return within hours. His kidneys are already injured by back-pressure; a second episode at home extends that injury. The catheter stays until there is a plan to test voiding safely.',
          },
          {
            text: 'Request a CT with intravenous contrast to find out why the kidneys are swollen',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'The ultrasound has already answered the question: both kidneys are swollen because the bladder outlet was blocked. Contrast adds risk to kidneys with a creatinine of 3.1 mg/dL and would not change today\'s treatment. Further imaging is for hydronephrosis that fails to settle after drainage.',
          },
          {
            text: 'Recognize postrenal [[cond.acute-kidney-injury|acute kidney injury]]: leave the catheter in, admit him, measure urine output every hour, repeat the creatinine and electrolytes within hours, and involve urology',
            quality: 'best',
            feedback: 'A blockage below the bladder raises pressure in both kidneys and stops filtration; this is [[cond.obstructive-uropathy|obstructive uropathy]]. Relieving it is the treatment, and kidney function often recovers over days if the blockage was not too prolonged. The hours after relief are the risky ones, because the kidneys can pour out very large volumes of urine, so output and electrolytes are followed closely.',
          },
          {
            text: 'Leave the catheter in and admit him, with a repeat creatinine tomorrow morning and routine four-hourly observations',
            quality: 'acceptable',
            feedback: 'Keeping the catheter and admitting him are correct. After relief of a large, long-standing retention with kidney injury, the urine output can change faster than four-hourly checks will catch. Hourly measurement for the first hours is the safer habit.',
          },
        ],
        after: 'He is admitted with the catheter in place and an hourly urine output chart.',
      },
      {
        id: 'post-obstructive-diuresis',
        situation: [
          'Four hours later the nurse reports that he has passed 350 to 400 mL of pale urine every hour since admission.',
          'He is thirsty and felt lightheaded when he walked to the bathroom.',
          'His [[proc.fluid-balance-monitoring|fluid balance chart]] shows about 1.5 L more out than in since the catheter was placed, not counting the first 1,450 mL.',
        ],
        vitals: { hr: 108, bp: '104/62', rr: 18, spo2: 98, on: 'room air', gcs: 15, other: ['Standing: heart rate 124, blood pressure 90/54 mmHg'] },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: '2.6 mg/dL', note: 'falling' },
          { id: 'lab.sodium', label: 'Sodium', value: '146 mmol/L', note: 'at the top of the illustrative interval' },
          { id: 'lab.potassium', label: 'Potassium', value: '3.4 mmol/L', note: 'now slightly low' },
          { id: 'lab.magnesium', label: 'Magnesium', value: '1.5 mg/dL', note: 'slightly low' },
        ],
        question: 'What is happening, and how do you respond?',
        options: [
          {
            text: 'Clamp the catheter for a few hours to stop the fluid loss',
            quality: 'harmful',
            feedback: 'Clamping does not stop the kidneys making urine; it only stops the urine leaving. The bladder refills, pressure rises again and the kidney injury that was starting to recover is repeated. The loss is managed by replacing fluid, not by blocking the drain.',
          },
          {
            text: 'Recognize post-obstructive diuresis: continue hourly intake and output, replace part of the urine loss with fluid by mouth or vein as local protocol directs, and recheck sodium, [[lab.potassium|potassium]] and [[lab.magnesium|magnesium]] every few hours',
            quality: 'best',
            feedback: 'After a blockage is relieved, the kidneys shed the salt, water and urea that built up, and the tubules are temporarily poor at concentrating urine ([[phys.urine-concentration|urine concentration]]). For most patients this is short and harmless; in some it continues past what is needed and causes [[find.hypovolemia|volume depletion]] and losses of potassium and magnesium ([[cond.hypokalemia|hypokalemia]], [[cond.hypomagnesemia|hypomagnesemia]]). He now has symptoms and a falling blood pressure, so he needs replacement and close electrolyte checks.',
          },
          {
            text: 'Encourage him to drink freely and recheck his blood tests in the morning',
            quality: 'acceptable',
            feedback: 'Drinking to thirst is enough for many patients with a mild diuresis, and it avoids over-replacement. He is already lightheaded with a low standing blood pressure and falling potassium, so waiting until morning for the next check is too long. He needs a plan with earlier reassessment and probably some intravenous fluid.',
          },
          {
            text: 'Replace every milliliter of urine with the same volume of intravenous saline for as long as the diuresis lasts',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'Full replacement gives the kidneys the same salt and water to excrete again, so the diuresis can be kept going by the treatment. Part of the urine loss is excess fluid the body needs to shed. Most protocols replace only a fraction and reduce it as the output settles.',
          },
        ],
        after: 'He receives partial fluid replacement and potassium and magnesium supplements as prescribed. Over the next day the urine output falls to about 100 mL per hour and his standing blood pressure recovers.',
      },
      {
        id: 'going-home',
        situation: [
          'Two days later he is well. The creatinine is 1.5 mg/dL and still falling, and the electrolytes are inside their intervals.',
          'The catheter is draining clear urine into a leg bag. He asks what happens next.',
        ],
        vitals: { hr: 76, bp: '138/82', rr: 16, spo2: 98, on: 'room air', gcs: 15 },
        question: 'What goes into the discharge plan?',
        options: [
          {
            text: 'Send him home with the catheter and a urology appointment, without changing any of his medicines',
            quality: 'acceptable',
            feedback: 'The catheter and the follow-up are the essential parts. The cold remedy that tipped him into retention is still in his bathroom cabinet, and his constipation is untreated; leaving both in place makes the trial without a catheter more likely to fail. Review the triggers before he goes.',
          },
          {
            text: 'Take the catheter out on the morning of discharge and send him home without follow-up if he passes urine once',
            quality: 'poor',
            feedback: 'A single void does not show that the bladder is emptying; a stretched bladder often leaves a large volume behind. After retention of this size with kidney injury, the catheter is usually removed in a planned way with a measured residual volume and urology follow-up.',
          },
          {
            text: 'Stop the cold remedy and explain why, treat his [[find.constipation|constipation]], teach catheter and leg-bag care with signs of infection or blockage to report, and arrange urology follow-up for a planned trial without the catheter and a repeat creatinine',
            quality: 'best',
            feedback: 'Antihistamines with anticholinergic effects weaken the bladder muscle and decongestants tighten the bladder outlet, so the remedy pushed an already narrow outlet into complete retention ([[phys.micturition|micturition]]). A loaded rectum can do the same. The prescriber may start an [[drug.alpha-blockers|alpha-blocker]], which relaxes the outlet and improves the chance that the trial without a catheter succeeds. Kidney function is rechecked to confirm that it returns to baseline.',
          },
          {
            text: 'Advise him to keep taking the cold remedy until his cold has cleared',
            quality: 'harmful',
            feedback: 'The remedy is the most likely trigger of this episode. Continuing it works against the bladder muscle and the outlet at the same time and makes failure of the catheter trial, and another retention, likely. Men with prostate enlargement are warned on the labels of many such products for this reason.',
          },
        ],
        after: 'He goes home with a leg bag, written catheter advice, a laxative, and a urology clinic visit in a week. The cold remedy goes in the bin.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.urinary-retention|Acute urinary retention]] on a background of chronic retention from [[cond.benign-prostatic-hyperplasia|benign prostatic hyperplasia]], triggered by an anticholinergic antihistamine with a decongestant, causing [[cond.obstructive-uropathy|obstructive uropathy]] with postrenal [[cond.acute-kidney-injury|acute kidney injury]] and post-obstructive diuresis.',
      points: [
        'No urine plus a painful, palpable bladder is retention; a [[proc.bladder-scan|bladder scan]] confirms it in seconds. No urine with an empty bladder is a different problem ([[find.oliguria|oliguria or anuria]]).',
        'Draining the bladder is the treatment and the analgesia. Never force a catheter and never inflate the balloon until urine flows.',
        'Record the volume drained and check the creatinine: a large volume means back-pressure on the kidneys is possible.',
        'After relief, watch for post-obstructive diuresis with hourly output, bedside volume checks and electrolytes. Replace part of the loss, not all of it.',
        'Look for the trigger: medicines with anticholinergic or decongestant effects, opioids, constipation, infection, and, rarely, spinal cord or nerve compression ([[cond.neurogenic-bladder|neurogenic bladder]]).',
        'Retention with new leg weakness, numbness around the genitals or anus, or loss of bowel control is a neurological emergency until proved otherwise.',
      ],
      pitfalls: [
        'Giving fluids or a diuretic to a patient who cannot empty the bladder.',
        'Removing the catheter as soon as the patient feels better, with the cause untreated.',
        'Missing the creatinine rise because the patient "only" had retention.',
        'Clamping the catheter to control a brisk urine output.',
      ],
    },
    refs: [
      'cond.urinary-retention', 'cond.obstructive-uropathy', 'cond.acute-kidney-injury', 'cond.benign-prostatic-hyperplasia', 'proc.bladder-scan',
      'proc.urinary-catheterization', 'proc.renal-ultrasound', 'proc.fluid-balance-monitoring', 'phys.micturition', 'find.oliguria', 'find.hypovolemia',
      'cond.hypokalemia', 'cond.hypomagnesemia', 'drug.alpha-blockers', 'diphenhydramine', 'lab.creatinine', 'lab.potassium', 'lab.magnesium',
    ],
    sources: ['src.bph-aua-2023', 'src.kdigo-aki-2012', 'src.cauti-idsa-2009', 'src.openstax-ap2e'],
    review: 'draft',
  },
  // ───────────────────────── 4. Renal colic, then an infected obstructed kidney ─────────────────────────
  {
    id: 'renal.case.renal-colic',
    system: 'renal',
    title: 'Sudden severe flank pain',
    teaser: 'A 41-year-old roofer who cannot find a position that eases the pain',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '41-year-old man, a roofer, who drove himself in after the pain started at work on a hot day.',
      'History: one similar, milder episode five years ago that settled without treatment. No kidney disease, stomach ulcers or bleeding problems. His father had [[cond.kidney-stones|kidney stones]].',
      'Medicines: none. He drinks little water at work.',
      'Allergies: none known.',
      'This episode: sudden pain in the left [[find.flank-pain|flank]] two hours ago, coming in waves and spreading to the left groin and testicle, with vomiting twice. He noticed pink urine.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'He paces the room, bends over the stretcher, then kneels on the floor; no position helps. He is pale and sweating.',
          'His abdomen is soft with no guarding. Tapping over the left lower ribs at the back reproduces the pain ([[find.costovertebral-angle-tenderness|costovertebral angle tenderness]]). The testicles are normal on examination.',
          'A triage colleague mutters that he "looks like he is after painkillers".',
        ],
        vitals: { hr: 102, bp: '148/90', rr: 20, spo2: 99, on: 'room air', temp: 36.8, gcs: 15, other: ['Pain 10/10'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Give prompt analgesia per protocol (an [[drug.nsaids|NSAID]] if there is no reason to avoid one, with an opioid if needed) and an [[drug.antiemetics|antiemetic]], and dip the urine while the full set of vital signs, including temperature, is recorded',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Sudden one-sided flank pain in waves that spreads to the groin, with restlessness and visible blood in the urine ([[find.hematuria|hematuria]]), is typical renal colic. Treating pain does not hide the diagnosis and is the first duty. NSAIDs work well here because they reduce the spasm and pressure in the blocked [[anat.ureters|ureter]]; they are avoided with kidney disease, ulcers, bleeding risk or volume depletion. The temperature matters from the first minute, because fever would change everything.',
          },
          {
            text: 'Give an opioid alone for the pain, then complete the assessment',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Fast pain relief is the right instinct and an opioid works. Used alone, opioids tend to cause more vomiting and the pain often returns sooner than with an NSAID, so where an NSAID is safe it is usually the first choice, with an opioid added if needed.',
          },
          {
            text: 'Withhold analgesia until imaging has confirmed a stone, so that the examination findings are not masked',
            quality: 'poor',
            feedback: 'This belief is outdated: analgesia does not prevent an accurate diagnosis of abdominal or flank pain, and leaving severe pain untreated for an hour or more is poor care. Treat the pain and investigate at the same time.',
          },
          {
            text: 'Treat him as drug-seeking: no analgesia, no vital signs, back to the waiting room',
            quality: 'harmful',
            feedback: 'Nothing in his presentation suggests deceit; it is a textbook picture with blood in the urine. Sending him away unassessed leaves severe pain untreated and risks missing fever, a blocked single kidney or another diagnosis. Every patient with this pain gets vital signs, a urine test and an assessment.',
          },
        ],
        after: 'Within half an hour of analgesia and an antiemetic his pain falls to 3/10 and he can lie still. The urine dipstick shows blood, with no nitrite and no leukocyte esterase.',
      },
      {
        id: 'investigation',
        situation: [
          'He is comfortable and asks whether he can go back to work now that the pain has gone.',
          'He has no fever. He has passed urine normally since arriving.',
        ],
        vitals: { hr: 84, bp: '134/82', rr: 16, spo2: 99, on: 'room air', temp: 36.9, gcs: 15, other: ['Pain 3/10'] },
        results: [
          { id: 'lab.urinalysis', label: 'Urine dipstick', value: 'Blood 3+; nitrite negative; leukocyte esterase negative' },
        ],
        question: 'The pain is controlled. What next?',
        options: [
          {
            text: 'Give several liters of intravenous fluid with a diuretic to flush the stone out',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Forcing urine flow against a blocked ureter raises the pressure in the kidney and brings the pain back; it has not been shown to help stones pass. Fluid is given to replace losses from vomiting, not to push the stone.',
          },
          {
            text: 'Check kidney function ([[lab.creatinine|creatinine]]) and a blood count, and arrange a [[proc.ct-kidneys-ureters-bladder|non-contrast CT]] of the kidneys, ureters and bladder',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Three questions remain after the pain settles: is there a stone and where, how big is it, and is the kidney blocked or infected? Non-contrast CT shows nearly all stones, their size and position, and other causes of the pain. The creatinine shows whether the kidney is coping, and the blood count and urine look for infection. Roles that do not order tests prepare the patient and report changes.',
          },
          {
            text: 'Arrange a [[proc.renal-ultrasound|kidney and bladder ultrasound]] with the same blood tests, keeping CT in reserve',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'Ultrasound shows a swollen, blocked kidney and uses no radiation, and many pathways start with it, especially in younger patients, in pregnancy and in people with repeated stones. It misses many stones in the ureter and cannot measure them reliably, so CT may still be needed. Which test comes first depends on the local pathway.',
          },
          {
            text: 'Let him go, since blood on the dipstick and settled pain confirm a passing stone',
            quality: 'poor',
            feedback: 'Pain relief from a painkiller says nothing about whether the stone has passed, how large it is or whether the kidney is blocked. Blood in the urine also occurs with other conditions, and some stones cause none. Without kidney function and imaging, the size and position that decide his follow-up are unknown.',
          },
        ],
        after: 'The CT shows a 5 mm stone in the lower left ureter with mild widening of the left kidney\'s collecting system. The right kidney is normal.',
      },
      {
        id: 'discharge',
        situation: [
          'His pain remains controlled on tablets and he is drinking without vomiting.',
          'He wants to know whether the stone will pass by itself and what he should watch for.',
        ],
        vitals: { hr: 78, bp: '130/80', rr: 16, spo2: 99, on: 'room air', temp: 36.9, gcs: 15 },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.0 mg/dL', note: 'inside the illustrative adult interval' },
          { id: 'lab.wbc-count', label: 'White cell count', value: '9.2 × 10⁹/L', note: 'inside the illustrative adult interval' },
        ],
        question: 'What is the plan?',
        options: [
          {
            text: 'Discharge him with painkillers and the advice that a fever over the next few days is part of passing a stone and can be treated at home',
            quality: 'harmful',
            feedback: 'Fever with a stone in the ureter means infection may be trapped behind the blockage, which can become life-threatening within hours. Telling him to stay home with it removes the single most important warning. Fever, shaking chills or feeling very unwell mean coming back immediately.',
          },
          {
            text: 'Admit him to hospital until the stone has passed',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'Admission is safe and is the right choice when pain or vomiting cannot be controlled, with a single kidney, with kidney injury or with any sign of infection. He has none of these, and a stone of this size low in the ureter often passes by itself over days to weeks, so most patients like him are managed at home with clear instructions.',
          },
          {
            text: 'Discharge him with painkillers and tell him the stone will pass in a day or two, with no need for follow-up',
            quality: 'poor',
            feedback: 'Many small stones do pass, but it can take weeks and some never do. Without follow-up a stone that stays put can quietly block and damage the kidney even after the pain fades. He also needs to know which symptoms bring him back urgently.',
          },
          {
            text: 'Discharge him with analgesia, advice to drink normally and strain his urine to catch the stone, urology follow-up with repeat imaging if it has not passed, and clear instructions to return at once for fever, chills, pain or vomiting that tablets cannot control, or passing no urine',
            quality: 'best',
            feedback: 'He meets the usual conditions for home care: pain controlled, able to drink, normal kidney function, no infection, two kidneys. A caught stone can be analyzed to guide prevention. Some guidelines also suggest an [[drug.alpha-blockers|alpha-blocker]] to help stones in the lower ureter pass; the evidence is mixed and the decision belongs to the prescriber. The return instructions are the safety net for the dangerous complication.',
          },
        ],
        after: 'He goes home with written instructions and a urology appointment. Two days later he comes back.',
      },
      {
        id: 'return-with-fever',
        situation: [
          'He looks ill: flushed, shivering under a blanket ([[find.rigors|rigors]]) and slow to answer. His wife says the shaking started three hours ago.',
          'The left flank is very tender. He has not caught a stone in the strainer.',
        ],
        vitals: { hr: 126, bp: '92/54', rr: 26, spo2: 95, on: 'room air', temp: 39.4, gcs: 14 },
        results: [
          { id: 'lab.urinalysis', label: 'Urine dipstick', value: 'Nitrite positive; leukocyte esterase 3+; blood 2+' },
          { id: 'lab.lactate', label: 'Lactate', value: '3.4 mmol/L', note: 'raised' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.9 mg/dL', note: 'was 1.0 mg/dL two days ago' },
        ],
        question: 'What is this, and what must happen?',
        options: [
          {
            text: 'Start oral antibiotics for a urinary infection and send him home to continue waiting for the stone',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'This is not a simple bladder infection: he has a fever, low blood pressure, a fast pulse, a raised lactate and a rising creatinine. Antibiotics by mouth reach an obstructed kidney poorly, and he is too unwell for home. He needs resuscitation in hospital and drainage of the kidney.',
          },
          {
            text: 'Treat as [[cond.sepsis|sepsis]] from an infected, obstructed kidney: senior help, blood and urine cultures, intravenous antibiotics and fluids without delay, and an immediate call to urology or interventional radiology to drain the kidney',
            quality: 'best',
            feedback: 'Infection behind a blocked ureter is pus under pressure. Antibiotics and fluids are essential but cannot clear it while the blockage remains; the kidney must be drained urgently with a stent passed up the ureter or a tube through the skin ([[proc.nephrostomy|nephrostomy or ureteral stent]]). This is source control, and it is arranged in parallel with the [[proc.sepsis-bundle|sepsis bundle]], not after it.',
          },
          {
            text: 'Start the sepsis bundle now and repeat the CT to see where the stone is before telephoning urology',
            quality: 'acceptable',
            feedback: 'The sepsis treatment is right and updated imaging may be useful to the team that drains the kidney. The telephone call does not need to wait for the scan: a known stone, fever and shock are enough to mobilize urology, and the minutes saved matter.',
          },
          {
            text: 'Give a further dose of an anti-inflammatory painkiller for the pain and fever and book outpatient [[proc.lithotripsy|lithotripsy]]',
            quality: 'harmful',
            feedback: 'An NSAID in a patient with low blood pressure, infection and a rising creatinine adds to the kidney injury and does nothing for the cause. Stone-breaking treatment is not performed through an untreated infection, and an outpatient booking leaves him in septic shock at home.',
          },
        ],
        after: 'Cultures are taken and antibiotics and fluids are given within the hour. Urology places a ureteral stent that evening; cloudy urine drains from the left kidney.',
      },
      {
        id: 'after-drainage',
        situation: [
          'The next morning his temperature is 37.8 °C and his blood pressure is 118/70 mmHg without support. He is hungry.',
          'He asks the urology team, "While you were in there, why did you not just take the stone out?"',
        ],
        vitals: { hr: 88, bp: '118/70', rr: 18, spo2: 97, on: 'room air', temp: 37.8, gcs: 15 },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.4 mg/dL', note: 'falling' },
          { id: 'lab.lactate', label: 'Lactate', value: '1.2 mmol/L' },
        ],
        question: 'What is the right plan for the stone itself?',
        options: [
          {
            text: 'Continue antibiotics, guided by the culture results when they arrive, follow urine output and creatinine, and plan definitive stone treatment for a later date once the infection has cleared',
            quality: 'best',
            feedback: 'In an obstructed, infected kidney the urological guidance is to drain first and delay stone treatment. Working on the stone during active infection raises the pressure in the kidney and can push bacteria into the blood. Once he has recovered, the stone is treated electively ([[proc.lithotripsy|lithotripsy or ureteroscopy]]), and prevention begins with stone analysis and fluid intake.',
          },
          {
            text: 'Take him back to the operating room today to break up and remove the stone while the infection is still being treated',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Manipulating a stone in an infected system risks driving bacteria into the bloodstream and a return of septic shock. The stent has already solved the emergency by letting the kidney drain. The stone waits until the infection is treated.',
          },
          {
            text: 'Stop the antibiotics now that the kidney is drained and he looks better',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Drainage removed the pressure, not the infection in the kidney tissue ([[cond.pyelonephritis|pyelonephritis]]). Stopping after one day risks relapse. The length of the course is set by the treating team, and the culture result allows a narrower antibiotic.',
          },
          {
            text: 'Continue the same broad antibiotics for the whole course without looking at the culture results',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'He stays treated, which is the main thing. Cultures were taken so that treatment could be matched to the organism: the first choice may turn out not to cover it, or a narrower drug may do the job with fewer side effects and less resistance. Check the results and adjust.',
          },
        ],
        after: 'He completes his antibiotics, and the stone is removed by ureteroscopy some weeks later. Analysis shows a calcium stone, and he starts carrying a water bottle onto the roof.',
      },
    ],
    debrief: {
      diagnosis: 'Renal colic from a 5 mm [[cond.kidney-stones|stone]] in the lower left ureter, complicated two days later by an infected, obstructed kidney ([[cond.pyelonephritis|pyelonephritis]] with [[cond.obstructive-uropathy|obstruction]]) and [[cond.sepsis|sepsis]].',
      points: [
        'Typical renal colic: sudden one-sided [[find.flank-pain|flank pain]] in waves, spreading to the groin, a restless patient, often blood in the urine.',
        'Treat pain early; where safe, an [[drug.nsaids|NSAID]] is usually first, with an opioid if needed. Analgesia does not obscure the diagnosis.',
        'After pain control, establish stone size and position, kidney function and whether there is infection ([[proc.ct-kidneys-ureters-bladder|non-contrast CT]] or ultrasound by local pathway).',
        'Home care needs controlled pain, oral intake, normal kidney function, no infection, and follow-up until the stone is proved gone.',
        'Fever with an obstructing stone is an emergency: antibiotics and fluids plus urgent drainage ([[proc.nephrostomy|stent or nephrostomy]]). Antibiotics alone are not enough.',
        'Definitive stone treatment waits until the infection has been treated.',
      ],
      pitfalls: [
        'Labeling a patient in severe pain as drug-seeking before assessing him.',
        'Taking pain relief as proof that the stone has passed.',
        'Discharge without return instructions about fever.',
        'In people over about 60 with a first episode of "colic", forgetting a leaking abdominal aortic aneurysm; in women of childbearing age, forgetting [[cond.ectopic-pregnancy|ectopic pregnancy]].',
      ],
    },
    refs: [
      'cond.kidney-stones', 'cond.obstructive-uropathy', 'cond.pyelonephritis', 'cond.sepsis', 'find.flank-pain', 'find.hematuria',
      'find.costovertebral-angle-tenderness', 'proc.ct-kidneys-ureters-bladder', 'proc.renal-ultrasound', 'proc.nephrostomy', 'proc.lithotripsy',
      'proc.sepsis-bundle', 'drug.nsaids', 'drug.alpha-blockers', 'anat.ureters', 'lab.urinalysis', 'lab.creatinine', 'lab.lactate',
    ],
    sources: ['src.stones-surgical-aua-2016', 'src.stones-medical-aua-2014', 'src.ssc-2021', 'src.openstax-ap2e'],
    review: 'draft',
  },
  // ───────────────────────── 5. Pyelonephritis with septic shock ─────────────────────────
  {
    id: 'renal.case.pyelonephritis-sepsis',
    system: 'renal',
    title: 'Fever, flank pain and low blood pressure',
    teaser: 'A 67-year-old found shivering and muddled two days after "a bit of cystitis"',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 3,
    patient: [
      '67-year-old woman brought in by ambulance after her son found her confused in bed.',
      'History: [[cond.type-2-diabetes|type 2 diabetes]], high blood pressure, and two [[cond.urinary-tract-infection|urinary tract infections]] in the past year.',
      'Medicines: [[drug.metformin|metformin]], [[empagliflozin]] and [[lisinopril]].',
      'Allergies: none known.',
      'This episode: three days of burning when passing urine ([[find.dysuria|dysuria]]) and going often, which she treated with cranberry juice. Since yesterday she has had right-sided back pain, shaking chills and vomiting, and has passed little urine.',
    ],
    stages: [
      {
        id: 'recognition',
        situation: [
          'She is drowsy, opens her eyes to voice and thinks it is last month. Her skin is hot and flushed, and her hands are warm.',
          'Tapping over the right lower ribs at the back makes her cry out ([[find.costovertebral-angle-tenderness|costovertebral angle tenderness]]). Her abdomen is soft. Her chest is clear.',
          'The ambulance crew gave no treatment during a six-minute journey.',
        ],
        vitals: { hr: 124, bp: '86/50', rr: 26, spo2: 94, on: 'room air', temp: 39.6, gcs: 13, other: ['Capillary glucose 238 mg/dL', 'New confusion'] },
        question: 'What is your first move?',
        options: [
          {
            text: 'Give [[drug.acetaminophen|acetaminophen]] for the fever, collect a urine sample and place her in the queue to be seen',
            quality: 'poor',
            feedback: 'Lowering the temperature treats a number, not the illness. New confusion, a breathing rate of 26 and a systolic pressure of 86 mmHg with a likely infection are the warning signs that sepsis screening is built on ([[proc.sepsis-screening|sepsis screening]]). She needs a resuscitation area, not a queue.',
          },
          {
            text: 'Declare possible [[cond.sepsis|sepsis]] and call the senior clinician; give oxygen to target, place two intravenous lines, and send a [[lab.lactate|lactate]], [[lab.blood-culture|blood cultures]], a metabolic panel and blood count, and a urine sample for culture',
            quality: 'best',
            feedback: 'Infection plus new confusion, fast breathing and low blood pressure means organ function is failing: this is sepsis until proved otherwise, with the urinary tract as the likely source ([[cond.pyelonephritis|pyelonephritis]]). Naming it aloud starts the clock for the [[proc.sepsis-bundle|sepsis bundle]]. Cultures are drawn before antibiotics when that causes no meaningful delay, and lactate measures how badly the tissues are underperfused.',
          },
          {
            text: 'Start a fluid bolus through one line and attach monitoring, leaving blood tests and cultures until the physician arrives',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Fluid and monitoring are correct and help her at once. Lactate and cultures take two minutes to draw from the line you have just placed, and they are needed before the antibiotics that should follow quickly. Send them with the cannula and escalate at the same time.',
          },
          {
            text: 'Diagnose a kidney infection, give a first dose of oral antibiotics and arrange for her son to take her home',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Pyelonephritis in a well patient can be treated by mouth. She is confused, hypotensive and vomiting; tablets will not be absorbed reliably and home offers no monitoring. Discharge in this state risks death from [[cond.septic-shock|septic shock]].',
          },
        ],
        after: 'She is moved to the resuscitation area. Lines are in, bloods and cultures are sent, and a urine sample is obtained.',
      },
      {
        id: 'first-hour',
        situation: [
          'The first results arrive ten minutes later. She remains drowsy.',
          'Her son confirms she has had no antibiotics recently and no previous resistant infections that he knows of.',
        ],
        vitals: { hr: 122, bp: '84/48', rr: 26, spo2: 96, on: '2 L/min nasal cannula', temp: 39.5, gcs: 13 },
        results: [
          { id: 'lab.lactate', label: 'Lactate', value: '4.3 mmol/L', note: 'markedly raised' },
          { id: 'lab.urinalysis', label: 'Urine dipstick', value: 'Nitrite positive; leukocyte esterase 3+; blood 1+; glucose 3+', note: 'glucose in the urine is expected on empagliflozin' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '2.2 mg/dL', note: 'was 0.9 mg/dL six months ago' },
          { id: 'lab.wbc-count', label: 'White cell count', value: '19.4 × 10⁹/L', note: 'raised' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '16 mEq/L', note: 'low' },
          { id: 'lab.ketones', label: 'Blood ketones', value: 'Not raised' },
        ],
        question: 'What treatment starts now?',
        options: [
          {
            text: 'Give intravenous [[drug.antibiotics-urinary|antibiotics]] chosen from the local sepsis guideline immediately, now that cultures are drawn, and start a measured [[drug.crystalloids|crystalloid]] bolus with reassessment after each portion',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'With shock and a likely source, guidelines call for antibiotics as soon as possible, ideally within the first hour. The choice follows local resistance patterns, her allergy history and previous cultures, and doses take her kidney function into account. Fluid restores the circulation while the antibiotics begin to work. A lactate above 4 mmol/L with low blood pressure marks a patient at high risk. Nurses and paramedics give both under orders or protocol.',
          },
          {
            text: 'Give the antibiotics and fluids, but hold the fluid volume well below protocol because her creatinine is raised',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'Caution about fluid is reasonable in a patient with known heart failure or one on dialysis. Her creatinine is raised because the kidneys are underperfused and infected ([[cond.acute-kidney-injury|acute kidney injury]]), which is a reason to restore the circulation, not to hold back. Give the fluid in portions and let the reassessment, not the creatinine, set the limit.',
          },
          {
            text: 'Wait for the urine culture to identify the organism before choosing an antibiotic',
            quality: 'harmful',
            feedback: 'Culture results take a day or more. In septic shock each hour without effective antibiotics is associated with a higher chance of death. The first antibiotic is a best estimate that covers the likely organisms; the culture is used later to narrow it.',
          },
          {
            text: 'Give [[furosemide]] to improve her urine output, then start fluids if the kidneys respond',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Her urine output is low because blood pressure and kidney blood flow are low. A diuretic removes volume from a patient in shock and deepens the kidney injury. Low urine output in sepsis is treated by restoring the circulation.',
          },
        ],
        after: 'The first antibiotic dose is running 25 minutes after arrival and crystalloid is given in portions. [[drug.metformin|Metformin]], [[empagliflozin]] and [[lisinopril]] are held.',
      },
      {
        id: 'persistent-hypotension',
        situation: [
          'Forty minutes later she has received the initial fluid volume set by the sepsis protocol. Her hands are still warm, and her neck veins are now visible when she lies at 45 degrees.',
          'A few fine [[find.crackles|crackles]] have appeared at the lung bases. A urinary catheter placed to measure output has drained 15 mL in the last hour ([[find.oliguria|oliguria]]).',
        ],
        vitals: { hr: 118, bp: '82/44', rr: 26, spo2: 94, on: '2 L/min nasal cannula', temp: 38.9, gcs: 13, other: ['Mean arterial pressure about 57 mmHg'] },
        results: [
          { id: 'lab.lactate', label: 'Lactate (repeat)', value: '3.9 mmol/L', note: 'barely changed' },
        ],
        question: 'Her blood pressure has not responded to fluid. What next?',
        options: [
          {
            text: 'Continue giving a liter of crystalloid every 30 minutes until the blood pressure comes up',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'She has had an adequate first volume without a response, and new crackles and full neck veins show the fluid is starting to accumulate. In septic shock the vessels have lost their tone; more fluid cannot correct that and will flood the lungs ([[cond.pulmonary-edema|pulmonary edema]]). The missing treatment is a vasopressor.',
          },
          {
            text: 'Keep the current treatment going and review her again in an hour to give the antibiotics time to work',
            quality: 'poor',
            feedback: 'Antibiotics take many hours to turn an infection around. An hour at a mean arterial pressure of 57 mmHg is an hour of underperfused kidneys, brain and heart. Blood pressure that stays low after initial fluid needs action now.',
          },
          {
            text: 'Start a vasopressor ([[norepinephrine]] is the usual first choice) to reach a mean arterial pressure of about 65 mmHg, and refer her to critical care',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Low blood pressure that persists after adequate fluid, with a raised lactate, is [[cond.septic-shock|septic shock]]. A vasopressor restores vessel tone and perfusion pressure, and guidelines support starting it through a good peripheral line for a short time when needed so that it is not delayed while central access is arranged. She needs intensive care monitoring from here.',
          },
          {
            text: 'Give one further small fluid portion while checking whether she responds to it, and call critical care now',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Testing fluid responsiveness with a small portion and a clear endpoint is a recognized approach, and the call to critical care is right. With crackles and full neck veins already present she is unlikely to benefit, so this must not delay the vasopressor by more than a few minutes.',
          },
        ],
        after: 'Norepinephrine is started and her mean arterial pressure rises to 66 mmHg. Critical care accepts her.',
      },
      {
        id: 'source-control',
        situation: [
          'Three hours after arrival she is in the intensive care unit. The vasopressor dose has had to be increased twice and she is still passing very little urine.',
          'The right flank remains exquisitely tender. The intensive care team reviews what has and has not been done.',
        ],
        vitals: { hr: 112, bp: '96/52', rr: 24, spo2: 95, on: '2 L/min nasal cannula', temp: 38.8, gcs: 13, other: ['On norepinephrine, dose rising'] },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine (repeat)', value: '2.7 mg/dL', note: 'rising' },
          { id: 'lab.lactate', label: 'Lactate (repeat)', value: '3.6 mmol/L' },
        ],
        question: 'She is not improving on the right antibiotics, fluid and a vasopressor. What is missing?',
        options: [
          {
            text: 'Add a second and third antibiotic and wait until morning to see whether the wider cover works',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Reviewing antibiotic cover is reasonable, but failure to improve in urinary sepsis is more often a problem of plumbing than of drug choice. Infection that cannot drain will not clear whatever the antibiotic. Look for a blockage or abscess tonight.',
          },
          {
            text: 'Request urgent imaging of the kidneys (bedside [[proc.renal-ultrasound|ultrasound]] now, CT if needed) to look for an obstruction or abscess, and alert urology',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Sepsis care has three parts: resuscitation, antibiotics and control of the source. In severe or non-improving pyelonephritis, the question is whether infected urine is trapped behind a stone or other blockage, or whether an abscess has formed. Ultrasound at the bedside shows a swollen collecting system within minutes. Diabetes makes complicated kidney infections more likely.',
          },
          {
            text: 'Arrange a CT of the kidneys for the following morning when the full radiology team is present',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'The thinking is right: the source needs to be imaged. The timing is the weakness. She is in shock with rising vasopressor needs, and an obstructed infected kidney worsens by the hour, so the search is urgent and starts with whatever imaging is available now.',
          },
          {
            text: 'Conclude that the kidneys have failed and start [[proc.continuous-renal-replacement-therapy|continuous renal replacement therapy]] as the main treatment',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Renal replacement supports a patient through kidney failure when specific indications arise, such as dangerous potassium, acidosis or fluid overload that do not respond to other treatment. It does not treat the infection. Starting it without looking for the uncontrolled source addresses a consequence and leaves the cause.',
          },
        ],
        after: 'Bedside ultrasound shows a swollen right collecting system, and CT confirms a stone blocking the right ureter. Interventional radiology places a [[proc.nephrostomy|nephrostomy]] tube that night and pus drains. Within six hours the vasopressor dose is falling.',
      },
      {
        id: 'recovery',
        situation: [
          'Two days later she is off the vasopressor, alert and eating. Urine drains well from both the nephrostomy and the urinary catheter.',
          'The laboratory reports that the blood and urine cultures grew the same organism and that it is susceptible to a narrower antibiotic than the one she is receiving ([[lab.susceptibility-testing|susceptibility testing]]).',
        ],
        vitals: { hr: 84, bp: '128/74', rr: 16, spo2: 97, on: 'room air', temp: 37.3, gcs: 15 },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.3 mg/dL', note: 'falling' },
          { id: 'lab.lactate', label: 'Lactate', value: '1.1 mmol/L' },
        ],
        question: 'What should change now that she is recovering?',
        options: [
          {
            text: 'Stop antibiotics today, because she has no fever and feels well',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Two days is far too short for an infection of the kidney with bacteria in the blood. Stopping now risks relapse while a stone and a drainage tube are still in place. The course length is set by the treating team and is counted in many days, not two.',
          },
          {
            text: 'Keep the broad antibiotic for the whole course, since it is clearly working',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'It is working, and a narrower drug that the organism is susceptible to will work as well. Broad antibiotics kept longer than needed raise the risk of bowel infection with Clostridioides difficile and of resistant organisms next time. Narrowing to the culture result is standard stewardship.',
          },
          {
            text: 'Keep the current antibiotic one more day and ask the pharmacist or infection team to advise on the change',
            quality: 'acceptable',
            feedback: 'Asking for expert advice on the switch, the dose for her recovering kidneys and the course length is good practice. A day\'s delay is a small cost. Make sure the question is asked today and not left to drift.',
          },
          {
            text: 'Narrow the antibiotic to match the susceptibility result with the dose checked against her kidney function, remove the urinary catheter now that hourly measurement is no longer needed, and plan the restart of her held medicines and urology follow-up for the stone',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'De-escalation uses the culture to give the narrowest effective treatment. A urinary catheter is itself a route for infection and comes out as soon as its reason has ended. Her diabetes and blood pressure medicines were held for good reasons during shock and acute kidney injury; they are restarted deliberately as she eats, drinks and her kidney function recovers. The stone still has to be dealt with once the infection has been treated.',
          },
        ],
        after: 'She moves to the ward on a narrower antibiotic with the catheter out. The stone is treated electively some weeks later and the nephrostomy is removed.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.septic-shock|Septic shock]] from obstructive [[cond.pyelonephritis|pyelonephritis]] (an infected kidney blocked by a [[cond.kidney-stones|stone]]) with [[cond.acute-kidney-injury|acute kidney injury]], in a patient with [[cond.type-2-diabetes|type 2 diabetes]].',
      points: [
        'Urinary symptoms followed by fever, flank pain and vomiting mean the infection has reached the kidney. Add confusion, fast breathing or low blood pressure and it is [[cond.sepsis|sepsis]].',
        'First hour: recognize and call for help, lactate, cultures of blood and urine, intravenous antibiotics, and fluid given in portions with reassessment.',
        'Blood pressure still low after adequate fluid needs a vasopressor and critical care, not more and more fluid.',
        'Source control is the third part of sepsis care. In urinary sepsis that is severe or not improving, image the kidneys for obstruction or abscess and drain what is found ([[proc.nephrostomy]]).',
        'Low urine output and a rising creatinine in sepsis reflect poor perfusion and inflammation of the kidney; diuretics do not fix either.',
        'Once cultures report, narrow the antibiotic, check doses against kidney function and remove catheters that are no longer needed.',
      ],
      pitfalls: [
        'Treating the temperature and missing the low blood pressure and confusion.',
        'Delaying antibiotics for culture results or imaging.',
        'Assuming a lack of improvement means "wrong antibiotic" without looking for a blocked kidney.',
        'Continuing metformin and blood pressure medicines through shock and acute kidney injury.',
      ],
    },
    refs: [
      'cond.pyelonephritis', 'cond.sepsis', 'cond.septic-shock', 'cond.urinary-tract-infection', 'cond.acute-kidney-injury', 'cond.kidney-stones',
      'cond.obstructive-uropathy', 'proc.sepsis-screening', 'proc.sepsis-bundle', 'proc.nephrostomy', 'proc.renal-ultrasound', 'drug.antibiotics-urinary',
      'drug.crystalloids', 'norepinephrine', 'find.costovertebral-angle-tenderness', 'find.oliguria', 'lab.lactate', 'lab.blood-culture',
      'lab.susceptibility-testing', 'lab.creatinine',
    ],
    sources: ['src.ssc-2021', 'src.sepsis3-2016', 'src.uti-idsa-2010', 'src.cauti-idsa-2009', 'src.stewardship-idsa-2016', 'src.kdigo-aki-2012'],
    review: 'draft',
  },
];

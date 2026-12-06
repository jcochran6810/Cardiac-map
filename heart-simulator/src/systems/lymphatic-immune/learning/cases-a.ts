import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Lymphatic and immune cases, part A: sepsis, septic shock, febrile neutropenia, anaphylaxis and angioedema.
 * Patients are synthetic and every value is a teaching value. Each case follows its canonical condition page.
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const HOSPITAL_IV: PlatformRole[] = ['er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 1. Sepsis recognised at home ─────────────────────────
  {
    id: 'lymphatic-immune.case.sepsis-prehospital',
    system: 'lymphatic-immune',
    title: 'Older adult with fever, confusion and fast breathing at home',
    teaser: 'An 81-year-old who "is just not herself" today',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 1,
    patient: [
      '81-year-old woman who lives alone; her daughter called the ambulance after finding her muddled and breathless this morning.',
      'History: high blood pressure, mild memory problems (she normally manages her own shopping and money), type 2 diabetes.',
      'Medicines: [[metoprolol]] (a beta-blocker), [[lisinopril]], metformin. Allergies: none known.',
      'This episode: a cough for two days; since last night she has been sleepy and confused, which her daughter says is new.',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'She is sitting in an armchair, wrapped in a blanket, shivering. She knows her name but not the day, and keeps asking why you are there.',
          'She breathes fast and shallow and coughs now and then. Her skin is warm and her hands feel cool.',
          'Her daughter says, "She was fine on Sunday. Mum is forgetful, but never like this."',
        ],
        vitals: { hr: 98, bp: '102/60', rr: 28, spo2: 91, on: 'room air', temp: 38.6, gcs: 14, other: ['New confusion (daughter confirms she was at her baseline two days ago)'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Put it down to her memory problems getting worse and suggest the daughter call the family doctor later today',
            quality: 'harmful',
            feedback: 'Confusion that is new compared with her usual self is [[find.delirium|delirium]] until shown otherwise, and in an older adult with fever and fast breathing the leading cause is infection. Leaving her at home lets a treatable [[cond.sepsis|sepsis]] progress without anyone watching.',
          },
          {
            text: 'Take the daughter\'s full history of the past week first, then do the observations once you know the background',
            quality: 'poor',
            feedback: 'The history matters, but it can come in parallel. Her breathing rate and new confusion already say she is unwell, and the numbers that decide how fast you move have not been measured yet.',
          },
          {
            text: 'Do a quick airway, breathing and circulation check, then a full set of observations including temperature, glucose and her mental state compared with baseline, and run your service\'s [[proc.sepsis-screening|sepsis screen]]',
            quality: 'best',
            feedback: 'A complete set of observations, measured early, is what reveals sepsis. A [[proc.capillary-glucose-testing|glucose check]] rules out a simple cause of confusion, and asking the daughter for the baseline turns "confused" into "new [[find.altered-mental-status|altered mental status]]". Her fast breathing is the most sensitive single sign here.',
          },
          {
            text: 'Give her oxygen by mask and move her straight to the ambulance, and do the observations on the way',
            quality: 'acceptable',
            feedback: 'Moving promptly is not wrong and oxygen is reasonable for a saturation of 91%. But a minute of measurement at the scene tells you how sick she is, whether to pre-alert, and what to watch for; without it you are transporting blind.',
          },
        ],
        after: 'Her glucose is 164 mg/dL. You hear coarse crackles at the right lung base. Her breathing rate of 28, new confusion and systolic pressure of 102 together make the screen positive.',
      },
      {
        id: 'screen-positive',
        situation: [
          'Your screen flags possible sepsis: fast breathing, new confusion and a borderline blood pressure, with a likely chest source ([[cond.pneumonia|pneumonia]]).',
          'Her heart rate is 98. Your partner says, "Heart rate is under 100, so it can\'t be that bad."',
          'The nearest emergency department is 20 minutes away.',
        ],
        vitals: { hr: 98, bp: '100/58', rr: 28, spo2: 91, on: 'room air', temp: 38.6, gcs: 14 },
        question: 'How do you read the heart rate, and what do you do now?',
        options: [
          {
            text: 'Agree the heart rate is reassuring and transport without lights, as a routine chest infection',
            quality: 'poor',
            feedback: '[[metoprolol|Metoprolol]] blunts the heart-rate rise that sepsis normally causes, and older adults often mount less of a response anyway. Her breathing rate and confusion are the better guides. Underestimating her delays everything that happens at the hospital.',
          },
          {
            text: 'Point out that her beta-blocker hides a fast heart rate; give oxygen to a target saturation, place an IV line on the way, and pre-alert the hospital as possible sepsis with her observations and the time confusion began',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'A pre-alert lets the department have a clinician, cultures and antibiotics ready on arrival, which shortens the time to treatment. [[drug.oxygen|Oxygen]] to a target corrects her low saturation without overshooting. IV access en route ([[proc.peripheral-iv-cannulation]]) saves time without delaying departure. Roles without IV scope pre-alert and transport the same way.',
          },
          {
            text: 'Stay on scene to place two IV lines and draw blood samples before you set off',
            quality: 'acceptable',
            feedback: 'Access and samples help the hospital, and some services draw cultures before giving antibiotics in the field. Time on scene is the cost: do what can be done on the move, and leave as soon as the essentials are done.',
          },
          {
            text: 'Give a large, fast fluid bolus at the scene before moving her, to get her blood pressure up first',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'Her pressure is borderline, not collapsed, and she has crackles at one base. A large, unmonitored bolus before transport delays definitive care and can worsen her breathing. Fluids are given in measured amounts per protocol, with reassessment of the chest and blood pressure after each one.',
          },
        ],
        after: 'You leave the scene within ten minutes. The hospital accepts the sepsis pre-alert. On the way, her blood pressure starts to fall.',
      },
      {
        id: 'en-route',
        situation: [
          'Ten minutes into the journey she is drowsier and answers only with single words.',
          'Her skin looks mottled over the knees. The crackles at the right base are unchanged and the left side is clear.',
        ],
        vitals: { hr: 104, bp: '84/50', rr: 30, spo2: 94, on: '2 L/min nasal cannula', temp: 38.7, gcs: 13, other: ['Mottled knees', 'Capillary refill 4 seconds'] },
        question: 'Her blood pressure has dropped. What do you do?',
        options: [
          {
            text: 'Give a measured crystalloid fluid bolus per protocol, recheck blood pressure, breathing and chest sounds after it, and update the hospital that she is now hypotensive',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Low pressure with mottling and slow [[proc.capillary-refill-test|capillary refill]] means poor perfusion. A measured bolus ([[proc.intravenous-fluid-therapy]]) is the first treatment, and reassessing the lungs after it watches for [[find.fluid-overload|fluid overload]]. Hypotension may change where she goes in the department, so update the team.',
          },
          {
            text: 'Lie her flatter, keep monitoring closely and update the hospital, leaving fluids to the emergency team on arrival in ten minutes',
            quality: 'acceptable',
            feedback: 'For a crew without IV scope this is the right course. Where a fluid bolus is within scope and access is in, waiting ten minutes leaves her poorly perfused for longer than necessary.',
          },
          {
            text: 'Pull over and stop to place a second IV line and a urinary catheter so that the hospital has everything ready',
            quality: 'poor',
            feedback: 'A catheter is not a prehospital priority, and stopping the ambulance delays the treatments that matter. One working line is enough to give fluids; the rest happens in the department.',
          },
          {
            text: 'Give [[metoprolol]] from her own supply because she has missed her morning dose',
            quality: 'harmful',
            feedback: 'A beta-blocker lowers blood pressure and blocks the heart-rate compensation she depends on. In a hypotensive septic patient it can deepen the shock. Usual blood pressure medicines are generally held in sepsis until the circulation is stable; that decision belongs to the hospital team.',
          },
        ],
        after: 'After the bolus her blood pressure rises to 94/56 and her chest sounds no worse. You arrive at the emergency department.',
      },
      {
        id: 'handover',
        situation: [
          'The sepsis team meets you in the resuscitation bay. The department is busy and the nurse in charge asks you to be quick.',
        ],
        vitals: { hr: 102, bp: '94/56', rr: 28, spo2: 94, on: '2 L/min nasal cannula', temp: 38.7, gcs: 13 },
        question: 'How do you hand her over?',
        options: [
          {
            text: 'Say "Septic old lady, chest source, BP was low" and leave the full details on the electronic record for them to read later',
            quality: 'poor',
            feedback: 'Speed matters, but this loses the facts that change her care: the beta-blocker that hides a fast heart rate, the time confusion began, the fluid already given and the trend of her blood pressure.',
          },
          {
            text: 'Give a short structured handover while the team works: age, why she was called in, new confusion since last night with her usual baseline, vital-sign trend, the beta-blocker, fluid and oxygen given, and the daughter\'s contact and any known wishes about treatment',
            quality: 'best',
            feedback: 'A structured handover in under a minute keeps the team working and passes on everything that shapes the first hour. The baseline mental state and the medication list are the details most often lost. Knowing her wishes early guides how far treatment should escalate.',
          },
          {
            text: 'Hand over the story verbally to the nurse and promise to send the written record from the station',
            quality: 'acceptable',
            feedback: 'A verbal handover with the key facts is the core of the job. Telling the whole team at once, and leaving the record before you go, avoids details being lost in a busy department.',
          },
          {
            text: 'Leave her on your stretcher in the corridor because she is talking and her blood pressure has come up',
            quality: 'harmful',
            feedback: 'She is still septic and was hypotensive minutes ago. A patient who has screened positive for sepsis needs a monitored bed and a clinician now. A blood pressure that improved after one bolus can fall again.',
          },
        ],
        after: 'She is moved to a monitored bed in the resuscitation area and the emergency physician starts the first-hour work.',
      },
      {
        id: 'first-hour',
        situation: [
          'The emergency physician asks the team what should happen in the first hour.',
          'Peripheral venous access is difficult and the first blood culture attempt failed.',
        ],
        vitals: { hr: 100, bp: '96/58', rr: 26, spo2: 95, on: '2 L/min nasal cannula', temp: 38.5, gcs: 13 },
        results: [
          { id: 'lab.lactate', label: 'Lactate (venous)', value: '3.1 mmol/L', note: 'raised' },
          { id: 'lab.glucose', label: 'Glucose', value: '170 mg/dL' },
        ],
        question: 'Which plan best fits the first hour?',
        options: [
          {
            text: 'Wait for a chest radiograph to confirm pneumonia before giving antibiotics, so the right drug is chosen',
            quality: 'poor',
            feedback: 'The clinical picture already points to a chest source and the radiograph can be done at the bedside while treatment starts. Every hour of delay in antibiotics matters in sepsis with low blood pressure.',
          },
          {
            text: 'Hold antibiotics until blood culture results come back, so that treatment is targeted',
            quality: 'harmful',
            feedback: 'Cultures take a day or more. Waiting for them leaves an infection that is already causing organ dysfunction untreated. Cultures are drawn first because antibiotics reduce the chance of growing the organism, not because treatment waits for the answer.',
          },
          {
            text: 'Give the first dose of empirical antibiotics now and draw cultures as soon as access allows, since the cultures are proving difficult',
            quality: 'acceptable',
            scope: HOSPITAL_IV,
            feedback: 'Cultures before antibiotics is the aim, but only when it does not cause a meaningful delay. When access is hard, giving the antibiotic first is reasonable; the choice should be recorded so the culture results are read in context.',
          },
          {
            text: 'Draw [[lab.blood-culture|blood cultures]] (another operator or ultrasound-guided access if needed), give empirical antibiotics promptly, repeat the [[lab.lactate|lactate]], continue measured fluids with reassessment, and arrange a bedside chest radiograph and senior review',
            quality: 'best',
            scope: HOSPITAL_IV,
            feedback: 'This is the [[proc.sepsis-bundle|initial sepsis bundle]]: cultures, antibiotics, lactate and fluids for low pressure or raised lactate, started together rather than one after another. A raised lactate is a marker of severity and is repeated to see whether treatment is working.',
          },
        ],
        after: 'Cultures are drawn and the first antibiotic dose runs within the hour. Her repeat lactate falls and she is admitted to a monitored ward bed with a plan for review.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.sepsis|Sepsis]] from community-acquired [[cond.pneumonia|pneumonia]] in an older adult on a beta-blocker, with new [[find.delirium|delirium]] and early hypotension.',
      points: [
        'New confusion compared with the person\'s usual self is a red flag in any older adult with infection: ask family or carers for the baseline.',
        'A fast breathing rate ([[find.tachypnea]]) is one of the most useful early signs of sepsis; measure it properly for a full minute when in doubt.',
        'Beta-blockers, age and immunosuppression blunt the heart-rate and fever response, so a "normal" heart rate does not exclude sepsis.',
        'Prehospital priorities are recognition with a [[proc.sepsis-screening|screen]], oxygen to a target, access en route, measured fluids for low pressure, and a pre-alert with the time of onset.',
        'In hospital the [[proc.sepsis-bundle|first-hour bundle]] runs in parallel: cultures, antibiotics, [[lab.lactate|lactate]], fluids and source identification. Practice in [[tool.sepsis-screening-trainer]].',
      ],
      pitfalls: [
        'Calling new confusion "just dementia".',
        'Being reassured by a heart rate under 100 in a patient taking a beta-blocker.',
        'Spending a long time on scene for tasks that can be done on the move or in the department.',
        'Holding antibiotics for a radiograph or for culture results.',
      ],
    },
    refs: [
      'cond.sepsis', 'cond.septic-shock', 'cond.pneumonia', 'find.delirium', 'find.altered-mental-status', 'find.tachypnea', 'find.fever',
      'proc.sepsis-screening', 'proc.sepsis-bundle', 'proc.temperature-measurement', 'proc.intravenous-fluid-therapy', 'lab.lactate', 'lab.blood-culture',
      'drug.oxygen', 'drug.antibiotic-classes', 'phys.host-response-in-sepsis', 'tool.sepsis-screening-trainer',
    ],
    sources: ['src.sepsis3-2016', 'src.ssc-2021', 'src.bts-oxygen-2017'],
    review: 'draft',
  },

  // ───────────────────────── 2. Septic shock in the emergency department ─────────────────────────
  {
    id: 'lymphatic-immune.case.septic-shock-ed',
    system: 'lymphatic-immune',
    title: 'Low blood pressure that does not respond to fluids',
    teaser: 'A 58-year-old with flank pain, shaking chills and mottled knees',
    setting: 'emergency department',
    roles: ['paramedic', 'er-nurse', 'er-doctor', 'medical-student', 'nursing-student'],
    difficulty: 3,
    patient: [
      '58-year-old man brought in by ambulance from home.',
      'History: type 2 diabetes, a kidney stone five years ago. Medicines: metformin and [[atorvastatin]]. Allergies: none known.',
      'This episode: three days of left flank pain and burning on passing urine; since this morning, fever, shaking chills ([[find.rigors|rigors]]) and dizziness on standing.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'He is pale, sweaty and restless, but answers questions clearly. He is tender over the left flank.',
          'His knees are mottled and his fingertips are cool. He has not passed urine since early morning.',
          'The crew placed one IV line and gave a small fluid bolus on the way.',
        ],
        vitals: { hr: 128, bp: '78/42', rr: 26, spo2: 95, on: 'room air', temp: 39.2, gcs: 15, other: ['Mean arterial pressure about 54 mmHg', 'Capillary refill 5 seconds'] },
        question: 'What is your plan for the next few minutes?',
        options: [
          {
            text: 'Arrange a CT scan of the kidneys first, since the treatment depends on whether a stone is blocking the kidney',
            quality: 'poor',
            feedback: 'Imaging will be needed, but he is in shock now. Sending an unstable patient to the scanner before fluids, cultures and antibiotics delays the treatments that work in every cause of septic shock.',
          },
          {
            text: 'Call for senior help, place a second large IV line, draw [[lab.blood-culture|blood cultures]] and [[lab.lactate|lactate]], start a measured crystalloid bolus with reassessment, and give empirical broad-spectrum antibiotics within the hour',
            quality: 'best',
            scope: HOSPITAL_IV,
            feedback: 'Hypotension with mottling and poor capillary refill in a febrile patient is probable [[cond.septic-shock|septic shock]]. The [[proc.sepsis-bundle|bundle]] runs in parallel: cultures and lactate, fluids and antibiotics, while the source is sought. Early senior involvement brings vasopressors and source control sooner.',
          },
          {
            text: 'Start the fluid bolus and send cultures and lactate, and ask the physician to prescribe antibiotics when they reach the bay',
            quality: 'acceptable',
            feedback: 'For a nurse or paramedic this starts everything within scope. Make the antibiotic request explicit and time-critical, so that it is not held up by other tasks in a busy room.',
          },
          {
            text: 'Give [[drug.acetaminophen|acetaminophen]] for the fever and recheck his blood pressure in an hour',
            quality: 'harmful',
            feedback: 'Treating the temperature does nothing for the shock, and an hour of observation lets organ damage build. A mean arterial pressure near 54 mmHg with mottled skin needs active treatment now.',
          },
        ],
        after: 'Two IV lines are in, cultures and lactate are sent and antibiotics start. Fluids run in measured boluses while you reassess.',
      },
      {
        id: 'fluid-refractory',
        situation: [
          'After several fluid boluses his blood pressure has barely moved. He still has not passed urine.',
          'His chest is clear and his saturation is unchanged. He is more drowsy than on arrival.',
        ],
        vitals: { hr: 122, bp: '82/46', rr: 26, spo2: 94, on: '2 L/min nasal cannula', temp: 38.9, gcs: 14, other: ['Mean arterial pressure about 58 mmHg'] },
        results: [
          { id: 'lab.lactate', label: 'Lactate', value: '4.6 mmol/L', note: 'raised' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '2.4 mg/dL', note: 'no previous value available' },
          { id: 'lab.wbc-count', label: 'White cell count', value: '21 × 10⁹/L', note: 'raised' },
        ],
        question: 'He remains hypotensive after initial fluids. What next?',
        options: [
          {
            text: 'Keep giving fluid boluses until the blood pressure is normal, however many it takes',
            quality: 'harmful',
            feedback: 'Fluid helps only while the heart can use it. Beyond that point, more fluid leaks into the lungs and tissues ([[find.fluid-overload|fluid overload]]) without raising the pressure. Persistent hypotension after adequate fluid is the signal to add a vasopressor.',
          },
          {
            text: 'Wait until a central venous line has been placed before starting any vasopressor',
            quality: 'poor',
            feedback: 'Placing a central line can take time. Current sepsis guidance suggests starting a vasopressor through a good peripheral line rather than delaying, while central access is arranged and the cannula site is watched for leakage.',
          },
          {
            text: 'Start [[norepinephrine]] (through a well-sited peripheral line if a central line is not yet in) aiming for a mean arterial pressure of about 65 mmHg, arrange an arterial line, and ask the intensive care team to review',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Hypotension that persists after initial fluid, with a [[lab.lactate|lactate]] above 2 mmol/L, meets the Sepsis-3 definition of [[cond.septic-shock|septic shock]]. Norepinephrine is the usual first vasopressor; an initial mean arterial pressure target of about 65 mmHg is standard. An arterial line gives beat-to-beat pressure.',
          },
          {
            text: 'Give one more measured bolus while you check whether he is still fluid-responsive (for example with a passive leg raise), then start a vasopressor if he is not',
            quality: 'acceptable',
            feedback: 'Assessing fluid responsiveness is sound and avoids both under- and over-filling. It should not hold up the vasopressor for long: if the next check shows no gain, start it.',
          },
        ],
        after: 'Norepinephrine runs and his mean arterial pressure reaches 66 mmHg. A bedside ultrasound of the kidneys is done.',
      },
      {
        id: 'source',
        situation: [
          'The bedside [[proc.renal-ultrasound|renal ultrasound]] shows a swollen, dilated left kidney (hydronephrosis). A follow-up scan confirms a stone blocking the left ureter.',
          'Urine from a catheter is cloudy. The antibiotics have been running for 90 minutes.',
        ],
        vitals: { hr: 114, bp: '96/54', rr: 24, spo2: 95, on: '2 L/min nasal cannula', temp: 38.6, gcs: 15, other: ['On norepinephrine', 'Mean arterial pressure 66 mmHg'] },
        question: 'What is the most important next step?',
        options: [
          {
            text: 'Continue the antibiotics and refer him to the stone clinic for elective treatment once he has recovered',
            quality: 'poor',
            feedback: 'Infected urine trapped behind a stone is an abscess in all but name: antibiotics alone cannot clear it. Waiting for recovery may mean waiting for a recovery that does not come.',
          },
          {
            text: 'Arrange shock-wave treatment to break up the stone today',
            quality: 'harmful',
            feedback: 'Definitive stone treatment is not done during active infection with shock; it can spread bacteria into the bloodstream. The urgent need is to drain the kidney, not to remove the stone.',
          },
          {
            text: 'Ask for more imaging to define the stone exactly before calling the urology team',
            quality: 'acceptable',
            feedback: 'The surgeons may want more detail, but the diagnosis of an obstructed, infected kidney is already made. Call them now and let them decide what imaging they need while they plan drainage.',
          },
          {
            text: 'Call urology or interventional radiology now for urgent drainage of the obstructed kidney (a ureteric stent or a [[proc.nephrostomy|nephrostomy]]), as [[proc.source-control|source control]]',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'An infected, obstructed kidney is a classic source that needs to be drained. Source control is part of sepsis care, done as soon as it is safely possible. The stone itself is dealt with later, once the infection has settled.',
          },
        ],
        after: 'He has a nephrostomy placed that evening; pus drains from the left kidney. He is admitted to intensive care.',
      },
      {
        id: 'icu-deterioration',
        situation: [
          'Overnight his norepinephrine requirement keeps rising to hold a mean arterial pressure of 65 mmHg.',
          'Urine output is low. He is awake and comfortable, and his lungs are clear.',
        ],
        vitals: { hr: 110, bp: '92/50', rr: 22, spo2: 96, on: '2 L/min nasal cannula', temp: 38.2, gcs: 15, other: ['Rising norepinephrine dose', 'Urine output below 0.5 mL/kg/h for 4 hours'] },
        results: [
          { id: 'lab.lactate', label: 'Lactate', value: '3.4 mmol/L', note: 'falling slowly' },
          { id: 'lab.ph', label: 'Arterial pH', value: '7.29' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '2.9 mg/dL', note: 'rising' },
        ],
        question: 'What does the intensive care team consider now?',
        options: [
          {
            text: 'Give [[sodium-bicarbonate|sodium bicarbonate]] to correct the acidosis and the lactate',
            quality: 'poor',
            feedback: 'Bicarbonate does not treat the cause of a lactic acidosis, and sepsis guidance advises against it for this degree of acidosis. It may have a role in severe acidosis with [[cond.acute-kidney-injury|acute kidney injury]], which is a specialist decision.',
          },
          {
            text: 'Add [[vasopressin]] as a second vasopressor and consider an intravenous corticosteroid for the ongoing vasopressor need, with intensive care review of fluid status and kidney function',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'When norepinephrine needs keep climbing, guidance suggests adding vasopressin rather than pushing norepinephrine ever higher, and an intravenous [[drug.systemic-corticosteroids|corticosteroid]] for patients who still need vasopressors. His falling urine output and rising creatinine mark [[cond.acute-kidney-injury|acute kidney injury]], which is watched closely.',
          },
          {
            text: 'Increase the norepinephrine dose and keep reviewing every hour',
            quality: 'acceptable',
            feedback: 'This holds the pressure for now and is not wrong. A rising requirement is a sign to add other measures rather than escalate a single drug indefinitely.',
          },
          {
            text: 'Turn off the norepinephrine briefly to see what his own blood pressure is now that the kidney is drained',
            quality: 'harmful',
            feedback: 'He still needs a rising dose to stay at 65 mmHg. Stopping it suddenly would drop his pressure and cut perfusion to the kidneys and brain. Vasopressors are weaned gradually as the pressure allows.',
          },
        ],
        after: 'His vasopressor needs fall over the next two days and his urine output recovers. The blood and urine cultures grow a gram-negative organism, with susceptibility results.',
      },
      {
        id: 'de-escalation',
        situation: [
          'On day three he is off vasopressors, eating, and his temperature has settled.',
          'The laboratory reports the organism and the antibiotics it is susceptible to ([[lab.susceptibility-testing|susceptibility testing]]).',
        ],
        vitals: { hr: 88, bp: '124/72', rr: 16, spo2: 97, on: 'room air', temp: 37.2, gcs: 15 },
        question: 'What happens to his antibiotics now?',
        options: [
          {
            text: 'Stop all antibiotics now that he is better',
            quality: 'harmful',
            feedback: 'He had a bloodstream infection from an obstructed kidney; three days is too short and the infection may relapse. The course length is decided by the team based on the infection and how quickly it was controlled.',
          },
          {
            text: 'Keep the broad-spectrum antibiotics for the whole course, since they worked',
            quality: 'poor',
            feedback: 'Continuing broad cover when a narrower drug will do adds side effects, [[cond.multidrug-resistant-organisms|resistance]] pressure and the risk of Clostridioides difficile infection, with no benefit to him.',
          },
          {
            text: 'Narrow to an antibiotic the organism is susceptible to, consider switching to oral when he can absorb it, and set a planned duration and review date',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'This is [[proc.antimicrobial-stewardship|antimicrobial stewardship]]: start broad when the patient is in danger, then narrow once the organism and its susceptibilities are known. A planned duration avoids both stopping too early and continuing too long.',
          },
          {
            text: 'Continue the current antibiotics until the infectious diseases team can review him later this week',
            quality: 'acceptable',
            feedback: 'Expert advice is welcome, but de-escalation is a routine decision the treating team can make with the result in hand. Waiting several days prolongs unnecessary broad cover.',
          },
        ],
        after: 'He is switched to a narrower oral antibiotic and plans are made for definitive stone treatment once the infection has cleared.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.septic-shock|Septic shock]] from an obstructed, infected left kidney ([[cond.pyelonephritis|pyelonephritis]] behind a [[cond.kidney-stones|ureteric stone]]), with [[cond.acute-kidney-injury|acute kidney injury]].',
      points: [
        'Septic shock (Sepsis-3): sepsis with hypotension that needs vasopressors to keep a mean arterial pressure of 65 mmHg or more, and a lactate above 2 mmol/L despite adequate fluid.',
        'Cultures, lactate, antibiotics and measured fluids start together in the first hour; imaging follows once treatment is under way.',
        'Persistent hypotension after initial fluid calls for a vasopressor; [[norepinephrine]] is the usual first choice and can start through a good peripheral line while central access is arranged.',
        'Find and control the source: an obstructed infected kidney needs drainage ([[proc.nephrostomy|nephrostomy]] or stent), not just antibiotics. See [[proc.source-control]].',
        'Once the organism and susceptibilities are known, narrow the antibiotic and set a duration ([[proc.antimicrobial-stewardship]]).',
      ],
      pitfalls: [
        'Sending an unstable patient to the scanner before the bundle has started.',
        'Giving fluid indefinitely in place of a vasopressor.',
        'Treating an obstructed infected kidney with antibiotics alone.',
        'Leaving broad-spectrum antibiotics running after the culture result is back.',
      ],
    },
    refs: [
      'cond.septic-shock', 'cond.sepsis', 'cond.pyelonephritis', 'cond.kidney-stones', 'cond.obstructive-uropathy', 'cond.acute-kidney-injury',
      'proc.sepsis-bundle', 'proc.source-control', 'proc.nephrostomy', 'proc.renal-ultrasound', 'proc.antimicrobial-stewardship', 'proc.intravenous-fluid-therapy',
      'norepinephrine', 'vasopressin', 'drug.systemic-corticosteroids', 'drug.antibiotic-classes', 'lab.lactate', 'lab.blood-culture', 'lab.susceptibility-testing',
      'phys.host-response-in-sepsis', 'tool.sepsis-screening-trainer',
    ],
    sources: ['src.sepsis3-2016', 'src.ssc-2021', 'src.stewardship-idsa-2016'],
    review: 'draft',
  },

  // ───────────────────────── 3. Fever after chemotherapy ─────────────────────────
  {
    id: 'lymphatic-immune.case.neutropenic-fever',
    system: 'lymphatic-immune',
    title: 'Fever ten days after chemotherapy',
    teaser: 'A 46-year-old who feels "a bit shivery" and is sure it is nothing',
    setting: 'emergency department',
    roles: ['er-nurse', 'er-doctor', 'paramedic', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '46-year-old woman, a teacher, who walks into the emergency department with her partner.',
      'History: [[cond.breast-cancer|breast cancer]], receiving chemotherapy through an implanted port; her last cycle was ten days ago.',
      'Medicines: anti-sickness tablets as needed. Allergies: none known.',
      'This episode: she felt shivery this afternoon and measured 38.4 °C at home. Her oncology unit\'s 24-hour line told her to come straight in. She took [[drug.acetaminophen|acetaminophen]] two hours ago "to be comfortable on the drive".',
    ],
    stages: [
      {
        id: 'triage',
        situation: [
          'She is chatting, walks in unaided and apologises for "wasting your time". She looks well.',
          'The waiting room is full and the triage nurse has several patients who look sicker.',
        ],
        vitals: { hr: 104, bp: '116/70', rr: 18, spo2: 98, on: 'room air', temp: 37.9, gcs: 15, other: ['Took acetaminophen two hours ago'] },
        question: 'How should triage handle her?',
        options: [
          {
            text: 'Treat her as a time-critical emergency: bring her straight into a single room, tell the physician now, and start the neutropenic fever pathway without waiting for blood results',
            quality: 'best',
            feedback: 'Fever after chemotherapy is presumed [[cond.febrile-neutropenia|febrile neutropenia]] until shown otherwise. With few white cells to fight it, infection can progress to shock within hours, and patients often look well until they suddenly do not. A single room reduces her exposure to other patients\' infections ([[proc.isolation-precautions|protective isolation]]).',
          },
          {
            text: 'Give her a high triage priority and a surgical mask, and move her to a side room as soon as one is free in the next half hour',
            quality: 'acceptable',
            feedback: 'The priority is right and the mask helps, but half an hour in a crowded waiting room delays assessment and antibiotics and exposes her to infection. Ask for a room now and escalate if none is free.',
          },
          {
            text: 'Leave her in the waiting room in order of arrival, since her observations are near normal and her temperature is now under 38 °C',
            quality: 'poor',
            feedback: 'Her temperature has been lowered by the acetaminophen she took, and her heart rate is already raised. Near-normal observations do not make her low risk; her chemotherapy timing does.',
          },
          {
            text: 'Reassure her that the temperature has settled, and advise her to take acetaminophen regularly and call the oncology unit in the morning',
            quality: 'harmful',
            feedback: 'Sending her home untreated, with advice to keep masking the fever, is how neutropenic sepsis is missed. Antipyretics hide the one sign she has; the decision about her care belongs to a clinical assessment and her blood count, not to the thermometer reading.',
          },
        ],
        after: 'She is taken into a single room and the physician comes to see her at once.',
      },
      {
        id: 'assessment',
        situation: [
          'Examination finds no obvious source: chest clear, no cough, port site clean, no urinary symptoms, mouth sore with some ulcers.',
          'The physician asks what tests and treatment to start now.',
        ],
        vitals: { hr: 106, bp: '112/68', rr: 18, spo2: 98, on: 'room air', temp: 38.1, gcs: 15 },
        question: 'What do you do in the first hour?',
        options: [
          {
            text: 'Draw blood cultures and blood counts, then wait for the neutrophil count before deciding whether to give antibiotics',
            quality: 'poor',
            feedback: 'Guidance is to start empirical antibiotics promptly after cultures, without waiting for the count. If the count turns out to be normal, the antibiotics can be reviewed; an hour lost in a neutropenic patient cannot be recovered.',
          },
          {
            text: 'Draw [[lab.blood-culture|blood cultures]] from the port and from a peripheral vein, send a [[panel.cbc|complete blood count]] with differential, chemistry and [[lab.lactate|lactate]], and give the first dose of empirical broad-spectrum IV antibiotics within the hour per the local neutropenic protocol',
            quality: 'best',
            scope: HOSPITAL_IV,
            feedback: 'Cultures from both the line and a vein help show later whether the port is the source. Empirical antibiotics active against gram-negative organisms, including Pseudomonas, are standard in febrile neutropenia and are started before the count is known. The local protocol chooses the drug.',
          },
          {
            text: 'Do a rectal examination and take a rectal temperature to look for a hidden source',
            quality: 'harmful',
            feedback: 'Rectal examinations and rectal temperatures are avoided in neutropenia, because a small tear in the lining can let gut bacteria into the blood. Measure temperature by mouth, ear or forehead ([[proc.temperature-measurement]]).',
          },
          {
            text: 'Draw peripheral blood cultures and the blood tests and start the antibiotics, leaving the port cultures to the oncology ward',
            quality: 'acceptable',
            scope: HOSPITAL_IV,
            feedback: 'The most important parts, cultures and early antibiotics, are done. Without a culture from the port it is harder later to tell whether the line is infected, which affects whether it has to be removed.',
          },
        ],
        after: 'Cultures are drawn from the port and a vein and the first antibiotic dose runs 40 minutes after arrival. The count comes back.',
      },
      {
        id: 'results',
        situation: [
          'Her chest radiograph is clear and her urine shows no white cells.',
          'Her partner says, "So there\'s no infection then? Can she go home?"',
        ],
        vitals: { hr: 102, bp: '114/70', rr: 18, spo2: 98, on: 'room air', temp: 38.3, gcs: 15 },
        results: [
          { id: 'lab.absolute-neutrophil-count', label: 'Absolute neutrophil count', value: '0.2 × 10⁹/L (200 cells/µL)', note: 'severe neutropenia' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '10.4 g/dL' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '68 × 10⁹/L', note: 'low' },
          { id: 'lab.lactate', label: 'Lactate', value: '1.6 mmol/L' },
          { id: 'lab.urinalysis', label: 'Urinalysis', value: 'no white cells' },
        ],
        question: 'How do you interpret this and what is the plan?',
        options: [
          {
            text: 'Stop the antibiotics, since no source has been found and the urine and radiograph are clear',
            quality: 'harmful',
            feedback: 'Without neutrophils there is little pus, little infiltrate on a radiograph and few white cells in urine, so the usual signs of infection are blunted. A clear work-up does not exclude infection in [[find.neutropenia|severe neutropenia]].',
          },
          {
            text: 'Continue the antibiotics, explain why the usual signs of infection may be absent, and admit her under the oncology team after a formal risk assessment',
            quality: 'best',
            feedback: 'Her [[lab.absolute-neutrophil-count|neutrophil count]] confirms [[cond.febrile-neutropenia|febrile neutropenia]]. A validated risk score (such as the MASCC index) and the oncology team decide whether she needs inpatient care; with a raised heart rate, oral ulcers and a port, admission is the usual course.',
          },
          {
            text: 'Discharge her on oral antibiotics, since she looks well and her lactate is normal',
            quality: 'poor',
            feedback: 'Some carefully selected low-risk patients are managed as outpatients, but only after a formal risk assessment, with oncology agreement and reliable follow-up. Deciding on appearance and a normal lactate alone is not that assessment.',
          },
          {
            text: 'Continue the antibiotics and keep her in the emergency department overnight until the oncology team can see her in the morning',
            quality: 'acceptable',
            feedback: 'Continuing treatment is right. Involving the oncology team now rather than in the morning speeds the risk assessment and gets her to a ward where neutropenic care is routine.',
          },
        ],
        after: 'She is admitted to the oncology ward in a single room. Four hours later her nurse calls for help.',
      },
      {
        id: 'deterioration',
        situation: [
          'After the port was flushed for her second antibiotic dose she began shaking violently (a [[find.rigors|rigor]]).',
          'She now feels faint, her skin is cool and her answers are slow.',
        ],
        vitals: { hr: 128, bp: '86/48', rr: 26, spo2: 95, on: 'room air', temp: 39.4, gcs: 14, other: ['Rigor started after the port was flushed'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Increase her observations to every 30 minutes and recheck after the antibiotic finishes',
            quality: 'poor',
            feedback: 'Watching more often does not treat the shock. Low blood pressure, a fast heart rate and new slowness after a rigor are signs of [[cond.septic-shock|septic shock]] that need action now.',
          },
          {
            text: 'Give a measured fluid bolus and recheck in 15 minutes before calling the medical team',
            quality: 'acceptable',
            scope: HOSPITAL_IV,
            feedback: 'Fluid is the right first step, but call for help at the same time, not after. Neutropenic patients can deteriorate quickly and the team needs to review the antibiotics and the line.',
          },
          {
            text: 'Give [[drug.acetaminophen|acetaminophen]] for the rigors and keep flushing the port so that it does not block',
            quality: 'harmful',
            feedback: 'The rigor came on after the port was flushed, which suggests bacteria in the line were pushed into her blood. Flushing it again may do the same. Acetaminophen does nothing for the shock.',
          },
          {
            text: 'Call the rapid response or medical emergency team, start a measured fluid bolus through a peripheral line, take repeat cultures and a lactate, and flag the port as a possible source so that the team can review antibiotic cover and the line',
            quality: 'best',
            scope: HOSPITAL_IV,
            feedback: 'Shock in a neutropenic patient needs a senior team now. A rigor after flushing a line points to a catheter-related bloodstream infection; the team may broaden cover (for example for resistant gram-positive organisms, per protocol) and decide whether the port must be removed as [[proc.source-control|source control]] (see [[proc.central-line-care]]).',
          },
        ],
        after: 'She responds to fluids and broadened antibiotics. The port cultures later grow an organism earlier than the peripheral cultures, and the team removes the port. Her count recovers over the following week.',
      },
      {
        id: 'discharge-teaching',
        situation: [
          'A week later her neutrophils have recovered and she is ready to go home before her next chemotherapy cycle.',
          'She asks what she should do differently next time.',
        ],
        vitals: { hr: 84, bp: '120/74', rr: 14, spo2: 98, on: 'room air', temp: 36.8, gcs: 15 },
        question: 'What is the most important teaching?',
        options: [
          {
            text: 'Hand her the printed leaflet about infection during chemotherapy',
            quality: 'acceptable',
            feedback: 'Written information is useful but works best alongside a short conversation that checks she has understood the key action: call straight away for a fever.',
          },
          {
            text: 'Tell her to come in only if a fever above 39 °C lasts more than a day',
            quality: 'poor',
            feedback: 'This waits far too long. In neutropenia a single raised temperature, or feeling unwell even without a fever, warrants a call to the oncology line at once.',
          },
          {
            text: 'Advise her to take acetaminophen at the first sign of fever and wait to see whether it settles',
            quality: 'harmful',
            feedback: 'This is exactly what delayed her this time: the antipyretic hid the fever while the infection progressed. She should check her temperature first and call, and take antipyretics only when the team advises.',
          },
          {
            text: 'Teach her to check her temperature whenever she feels unwell, to call the 24-hour oncology line immediately for a temperature of 38 °C or more or for shivering or feeling unwell, to avoid taking acetaminophen before calling, and to keep up hand hygiene',
            quality: 'best',
            feedback: 'Early contact is the patient\'s most powerful protection. Units give a threshold in their own written advice, and feeling unwell without fever also counts. [[proc.hand-hygiene|Hand hygiene]] by her and her visitors reduces her exposure.',
          },
        ],
        after: 'She repeats the plan back in her own words and leaves with the oncology unit\'s 24-hour number saved in her phone.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.febrile-neutropenia|Febrile neutropenia]] after chemotherapy, progressing to [[cond.septic-shock|septic shock]] from a catheter-related bloodstream infection of an implanted port.',
      points: [
        'Fever after chemotherapy is an emergency even when the patient looks well: assess at once and start antibiotics within the hour, without waiting for the count.',
        'Cultures come from each lumen of a line and from a vein; empirical antibiotics follow local protocol and cover gram-negative organisms including Pseudomonas.',
        'Without neutrophils the usual signs of infection are muted: no pus, a clear radiograph and bland urine do not exclude it ([[find.neutropenia]]).',
        'Antipyretics taken at home can hide the fever; ask about them at triage.',
        'Avoid rectal temperatures and examinations in neutropenia. A rigor after a line is flushed suggests a line infection.',
        'Whether a patient can be treated as an outpatient depends on a formal risk assessment and oncology agreement, not on appearance.',
      ],
      pitfalls: [
        'Triaging by the thermometer reading after the patient has taken acetaminophen.',
        'Waiting for the neutrophil count before giving antibiotics.',
        'Stopping antibiotics because no source was found.',
        'Telling patients to "wait and see" with a fever at home.',
      ],
    },
    refs: [
      'cond.febrile-neutropenia', 'cond.septic-shock', 'cond.sepsis', 'cond.breast-cancer', 'find.neutropenia', 'find.fever', 'find.rigors',
      'lab.absolute-neutrophil-count', 'panel.cbc', 'lab.blood-culture', 'lab.lactate', 'proc.temperature-measurement', 'proc.isolation-precautions',
      'proc.central-line-care', 'proc.source-control', 'proc.hand-hygiene', 'drug.antibiotic-classes', 'drug.acetaminophen', 'tool.immune-response-timeline',
    ],
    sources: ['src.febrile-neutropenia-idsa-2010', 'src.ssc-2021', 'src.catheter-infection-2011'],
    review: 'draft',
  },

  // ───────────────────────── 4. Anaphylaxis after a meal ─────────────────────────
  {
    id: 'lymphatic-immune.case.anaphylaxis-food',
    system: 'lymphatic-immune',
    title: 'Wheeze, hives and faintness after a meal',
    teaser: 'A 29-year-old who feels faint and itchy halfway through dinner',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'general', 'nursing-student', 'medical-student'],
    difficulty: 1,
    patient: [
      '29-year-old man, at a restaurant with friends; the staff called the ambulance.',
      'History: [[cond.food-allergy|peanut allergy]] since childhood (a mild reaction years ago), mild [[cond.asthma|asthma]] with an inhaler he rarely uses.',
      'Medicines: [[albuterol]] inhaler as needed. He was prescribed an [[dev.epinephrine-autoinjector|epinephrine autoinjector]] years ago but it expired and he does not carry one.',
      'This episode: he ate a curry that, the staff now think, contained ground peanuts. Twenty minutes later he felt itchy, his lips swelled, and he became wheezy and lightheaded.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'He is sitting on the floor against a wall, pale and sweaty, with raised itchy welts ([[find.urticaria|hives]]) across his chest and neck and swollen lips.',
          'He is wheezing audibly and says he feels "like I\'m going to pass out". He vomited once.',
        ],
        vitals: { hr: 126, bp: '82/50', rr: 26, spo2: 92, on: 'room air', gcs: 15, other: ['Widespread hives, swollen lips', 'Audible wheeze', 'Voice normal, no stridor'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Give an oral antihistamine and watch him for 15 minutes to see if the hives settle',
            quality: 'poor',
            feedback: '[[drug.antihistamines|Antihistamines]] help itch and hives but do not treat airway swelling, wheeze or low blood pressure, and they work too slowly. Using them first delays the drug that does.',
          },
          {
            text: 'Lay him flat with his legs raised (or let him sit up if breathing is worse lying down), and give intramuscular [[epinephrine]] into the outer thigh right away: 0.01 mg per kg of the 1 mg/mL solution up to 0.5 mg for an adult, or a 0.3 mg adult autoinjector, per protocol',
            quality: 'best',
            feedback: 'Skin signs with breathing difficulty and low blood pressure after a likely allergen is [[cond.anaphylaxis|anaphylaxis]]. Intramuscular epinephrine is the first and most important treatment: it constricts leaky blood vessels, opens the airways and reduces swelling. Lying down keeps blood in the heart; sitting or standing suddenly can cause collapse.',
          },
          {
            text: 'Give oxygen and help him use his own [[albuterol]] inhaler, then give epinephrine once you are in the ambulance',
            quality: 'poor',
            feedback: 'Oxygen and a bronchodilator help the wheeze, but putting epinephrine off until the ambulance is the problem. Low blood pressure and wheeze after an allergen need epinephrine first and immediately; every minute it is delayed matters.',
          },
          {
            text: 'Give 1 mg of epinephrine as an intravenous push, because his blood pressure is low',
            quality: 'harmful',
            scope: ADVANCED,
            feedback: 'A 1 mg intravenous bolus is a cardiac arrest dose. Given to a patient with a pulse it can cause dangerous high blood pressure, heart rhythm problems and myocardial ischemia. Intramuscular epinephrine is safe and effective; intravenous epinephrine is reserved for refractory cases, as a carefully titrated infusion by experienced clinicians.',
          },
        ],
        after: 'The epinephrine goes into his thigh. You note the time. Oxygen goes on and an ALS crew is on its way.',
      },
      {
        id: 'partial-response',
        situation: [
          'Five minutes later he feels a little better. The hives are fading but he is still wheezy and lightheaded.',
          'His lips are still swollen. His voice is normal.',
        ],
        vitals: { hr: 118, bp: '90/56', rr: 24, spo2: 94, on: '15 L/min non-rebreather', gcs: 15, other: ['Persistent wheeze'] },
        question: 'He has only partly responded. What now?',
        options: [
          {
            text: 'Repeat the intramuscular epinephrine dose, keep him lying down, place an IV line and start a fluid bolus for the low pressure, and give nebulized [[albuterol]] for the remaining wheeze',
            quality: 'best',
            feedback: 'If signs persist after about five minutes, the intramuscular dose is repeated. Fluids treat the large shift of fluid out of the vessels, and albuterol adds to epinephrine for wheeze. He stays lying down until fully recovered.',
          },
          {
            text: 'Give nebulized albuterol and wait to see whether the wheeze resolves before deciding about a second dose',
            quality: 'acceptable',
            feedback: 'Albuterol helps the airway, but his blood pressure is still low, which albuterol does not treat. A second dose of intramuscular epinephrine should not wait on the nebulizer.',
          },
          {
            text: 'Give an intravenous antihistamine and [[drug.systemic-corticosteroids|corticosteroid]] instead of more epinephrine',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'These are add-ons at best: antihistamines relieve skin symptoms, and corticosteroids are slow and have not been shown to prevent a later recurrence. Neither replaces a repeat dose of epinephrine.',
          },
          {
            text: 'Sit him up and walk him out to the ambulance now that he is feeling better',
            quality: 'harmful',
            feedback: 'Standing or walking a hypotensive anaphylaxis patient can trigger sudden collapse, because too little blood returns to the heart. Move him on a stretcher, lying flat or semi-reclined if breathing requires.',
          },
        ],
        after: 'After the second dose and a fluid bolus his blood pressure rises to 118/72 and the wheeze settles. He is taken to the emergency department.',
      },
      {
        id: 'wants-to-leave',
        situation: [
          'In the emergency department an hour later he feels completely well. The hives have gone and his chest is clear.',
          'He asks to leave: "I\'m fine now, and I have work tomorrow."',
        ],
        vitals: { hr: 92, bp: '124/76', rr: 16, spo2: 98, on: 'room air', gcs: 15 },
        question: 'What do you advise?',
        options: [
          {
            text: 'Let him go, since he has fully recovered and the reaction is over',
            quality: 'harmful',
            feedback: 'He needed two doses of epinephrine and had low blood pressure, which puts him at higher risk of a second phase of symptoms (a biphasic reaction) hours later. Leaving now, with no epinephrine to carry, could leave him without treatment if it happens.',
          },
          {
            text: 'Explain that symptoms can come back hours later, and observe him in a monitored area for a longer period, as recommended after a severe reaction or one that needed more than one dose of epinephrine',
            quality: 'best',
            feedback: 'Biphasic reactions occur in a minority of patients, sometimes many hours after the first. The length of observation is set by local guidance and is longer for severe reactions, more than one dose of epinephrine, asthma or difficulty reaching help.',
          },
          {
            text: 'Observe him for a short time, then discharge him with a course of oral antihistamines',
            quality: 'poor',
            feedback: 'A short observation is less than his severe reaction warrants, and antihistamines will not prevent or treat a severe recurrence. He needs epinephrine to carry before he leaves.',
          },
          {
            text: 'Ask him to stay a few hours while you arrange his autoinjector prescription and teaching',
            quality: 'acceptable',
            feedback: 'Using the observation time for teaching is good practice. Make sure the time he stays is set by the severity of his reaction, not just by how long the paperwork takes.',
          },
        ],
        after: 'He agrees to stay. Three hours later the nurse notices he is scratching again.',
      },
      {
        id: 'second-phase',
        situation: [
          'New hives have appeared on his trunk, he is wheezing again and says his throat feels tight.',
          'He has had no further exposure to food.',
        ],
        vitals: { hr: 116, bp: '98/60', rr: 22, spo2: 94, on: 'room air', gcs: 15, other: ['Recurrent hives and wheeze', 'Throat tightness, voice normal'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Give an oral antihistamine because this episode looks milder than the first',
            quality: 'poor',
            feedback: 'Wheeze, throat tightness and a falling blood pressure are signs of anaphylaxis, not a mild skin reaction. They are treated the same way as the first phase, with epinephrine.',
          },
          {
            text: 'Give a nebulized albuterol and recheck in ten minutes',
            quality: 'acceptable',
            feedback: 'This treats only the wheeze. The throat tightness and drop in blood pressure need epinephrine; albuterol can be added once it is given.',
          },
          {
            text: 'Wait for a mast cell tryptase level to confirm that this is a second allergic reaction',
            quality: 'harmful',
            feedback: 'A tryptase level can support the diagnosis later but never decides immediate treatment. Waiting for it lets the reaction progress.',
          },
          {
            text: 'Recognize a biphasic reaction and give intramuscular epinephrine again, lie him down, give oxygen and call the physician',
            quality: 'best',
            scope: HOSPITAL_IV,
            feedback: 'The second phase is treated exactly like the first: intramuscular epinephrine without delay. This is the reason for observation. In many departments a nurse gives it under a standing order or on the physician\'s instruction.',
          },
        ],
        after: 'He settles within minutes of the epinephrine. After a longer period of observation he is well and ready for discharge the next morning.',
      },
      {
        id: 'discharge',
        situation: [
          'He asks, "What do I need to do so this doesn\'t happen again?"',
        ],
        vitals: { hr: 80, bp: '122/74', rr: 14, spo2: 98, on: 'room air', gcs: 15 },
        question: 'What is the best discharge plan?',
        options: [
          {
            text: 'Prescribe epinephrine autoinjectors and show him how to use them, give a written anaphylaxis action plan, explain allergen avoidance (including asking about ingredients when eating out), and refer him to an allergy specialist',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Carrying epinephrine at all times, knowing when to use it, and calling an ambulance afterwards are the core of prevention. Many guidelines recommend carrying two autoinjectors. Specialist review confirms the trigger with [[proc.allergy-testing|allergy testing]] and plans longer-term care; his asthma is also reviewed, since it is linked with more severe reactions.',
          },
          {
            text: 'Prescribe autoinjectors and show him how to use them, and ask his family doctor to decide about referral',
            quality: 'acceptable',
            feedback: 'The most important part, epinephrine to carry, is done. Referring him directly avoids a step that is often missed, and an action plan helps him act quickly next time.',
          },
          {
            text: 'Arrange skin-prick allergy testing in the emergency department before he leaves',
            quality: 'poor',
            feedback: 'Allergy tests are done later by a specialist, after the reaction has settled, because tests done too soon after anaphylaxis may give misleading results. The trigger is already strongly suspected.',
          },
          {
            text: 'Tell him that antihistamine tablets will be enough next time, and that he only needs to see a doctor if they do not work',
            quality: 'harmful',
            feedback: 'Antihistamines do not treat airway swelling or shock. Relying on them is a common reason epinephrine is given late or not at all in fatal reactions.',
          },
        ],
        after: 'He leaves with two autoinjectors, a written plan and an allergy clinic referral, and practices with a trainer device before going.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.anaphylaxis|Anaphylaxis]] from [[cond.food-allergy|peanut allergy]], with hypotension and wheeze, followed by a biphasic reaction.',
      points: [
        'Anaphylaxis is likely when skin or mucosal signs appear suddenly with breathing difficulty or low blood pressure after a likely trigger; skin signs may be absent.',
        'Intramuscular [[epinephrine]] into the outer thigh is the first treatment (adult 0.01 mg per kg of 1 mg/mL up to 0.5 mg, or a 0.3 mg adult autoinjector); repeat after about five minutes if there is no improvement.',
        'Keep the patient lying down (or sitting if breathing is easier) and never stand them up suddenly.',
        '[[drug.antihistamines|Antihistamines]] and [[drug.systemic-corticosteroids|corticosteroids]] are add-ons, never replacements for epinephrine.',
        'Observe after the reaction for a biphasic phase, longer after a severe reaction or more than one dose; treat a second phase with epinephrine again.',
        'Discharge with epinephrine autoinjectors, teaching, a written plan and specialist referral ([[dev.epinephrine-autoinjector]], [[phys.hypersensitivity-reactions]]).',
      ],
      pitfalls: [
        'Giving antihistamines first and waiting to see.',
        'Using the 1 mg intravenous cardiac arrest dose in a patient with a pulse.',
        'Sitting up or walking a hypotensive patient.',
        'Discharging early without epinephrine to carry.',
      ],
    },
    refs: [
      'cond.anaphylaxis', 'cond.food-allergy', 'cond.asthma', 'cond.angioedema', 'epinephrine', 'dev.epinephrine-autoinjector', 'albuterol', 'drug.antihistamines',
      'drug.systemic-corticosteroids', 'find.urticaria', 'find.wheeze', 'proc.allergy-testing', 'proc.intravenous-fluid-therapy', 'phys.hypersensitivity-reactions',
      'anat.mast-cells-basophils-eosinophils',
    ],
    sources: ['src.anaphylaxis-2020', 'src.janeway-immunobiology'],
    review: 'draft',
  },

  // ───────────────────────── 5. Angioedema from an ACE inhibitor ─────────────────────────
  {
    id: 'lymphatic-immune.case.angioedema-ace-inhibitor',
    system: 'lymphatic-immune',
    title: 'Swollen tongue without a rash',
    teaser: 'A 64-year-old who woke up with a tongue too big for her mouth',
    setting: 'emergency department',
    roles: ['paramedic', 'er-nurse', 'er-doctor', 'medical-student', 'nursing-student'],
    difficulty: 3,
    patient: [
      '64-year-old woman who drove herself to the emergency department early in the morning.',
      'History: high blood pressure, type 2 diabetes. She had two episodes of lip swelling last year that went away on their own within a day.',
      'Medicines: [[lisinopril]] (an ACE inhibitor) for four years, metformin. Allergies: none known. No new foods, medicines or insect stings.',
      'This episode: she woke with a swollen tongue and lower lip that have grown over the last two hours. No itching.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'Her tongue is visibly enlarged and her lower lip is swollen. She speaks slowly because of the tongue, but her voice is clear.',
          'There are no hives, no itch, no wheeze and no flushing. She is anxious but calm, and is managing her saliva.',
        ],
        vitals: { hr: 92, bp: '152/88', rr: 18, spo2: 98, on: 'room air', gcs: 15, other: ['Tongue and lower lip swelling', 'No stridor, no drooling, voice clear'] },
        question: 'What are your priorities?',
        options: [
          {
            text: 'Ask her to wait in the waiting room since her breathing and saturation are normal',
            quality: 'harmful',
            feedback: '[[cond.angioedema|Angioedema]] of the tongue can progress over minutes to hours and block the airway. She needs to be where airway help and equipment are immediately available, not in a waiting room.',
          },
          {
            text: 'Send her for a CT scan of the neck to see how far the swelling extends',
            quality: 'poor',
            feedback: 'Moving her away from the resuscitation area puts her in the wrong place if the airway worsens, and lying flat in a scanner can make it worse. The airway is assessed at the bedside, by examination and, where available, flexible nasal endoscopy.',
          },
          {
            text: 'Give intramuscular [[epinephrine]] now in case this is anaphylaxis, while you call the airway team',
            quality: 'acceptable',
            feedback: 'When it is unclear whether a swelling is allergic, giving intramuscular epinephrine is reasonable and low-risk; it treats [[cond.anaphylaxis|anaphylaxis]] if that is what it is. The airway team call matters more than the drug here, so make sure it happens at the same time.',
          },
          {
            text: 'Keep her sitting upright in a monitored resuscitation bay, call the most experienced airway clinician (and anesthesia or ear, nose and throat specialists where available) now, prepare difficult-airway equipment, and reassess the voice, breathing and swallowing often',
            quality: 'best',
            feedback: 'Tongue swelling threatens the airway even when the saturation is normal; saturation falls late. Calling the experts early, while the airway is still open, gives them time to plan. Upright positioning helps her breathe and swallow.',
          },
        ],
        after: 'She is moved to the resuscitation bay sitting upright. The emergency physician and the anesthetist come to assess her.',
      },
      {
        id: 'mechanism',
        situation: [
          'The anesthetist looks with a flexible nasal endoscope: the tongue base and the tissues above the vocal cords are swollen, but the airway is open.',
          'A medical student asks, "Why isn\'t this anaphylaxis? And should we give antihistamines?"',
        ],
        vitals: { hr: 90, bp: '148/86', rr: 18, spo2: 98, on: 'room air', gcs: 15 },
        question: 'What is the best explanation and plan?',
        options: [
          {
            text: 'Explain that it is most likely bradykinin-mediated angioedema from the ACE inhibitor: stop [[lisinopril]], know that antihistamines and corticosteroids are unlikely to help, keep the airway under close watch, and discuss bradykinin-targeted treatment with the specialist team',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'ACE inhibitors block the breakdown of bradykinin, which can build up and make vessels leak. Swelling without hives or itch, in a patient on an ACE inhibitor, with earlier episodes, fits. Because histamine is not the main driver, allergy drugs often do little. Bradykinin-targeted treatments exist; evidence for them in ACE-inhibitor angioedema is mixed, so their use is a specialist decision.',
          },
          {
            text: 'Treat it as an allergy with antihistamines and corticosteroids, and discharge her once they have been given',
            quality: 'poor',
            feedback: 'The drugs themselves do little harm, but treating this as a histamine reaction may give false reassurance. ACE-inhibitor angioedema can keep progressing for hours despite them, and discharging her early is the real danger.',
          },
          {
            text: 'Give antihistamines and a corticosteroid because the cause is not certain, while the airway team keeps watching',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Covering an allergic cause while uncertain is common practice and reasonable. The key is to keep the airway the focus and not to count on these drugs to stop bradykinin swelling.',
          },
          {
            text: 'Keep the lisinopril going, since she has taken it for four years without trouble',
            quality: 'harmful',
            feedback: 'ACE-inhibitor angioedema can appear after years of uneventful use. Her earlier lip swellings were probably warnings. Continuing the drug risks a more severe attack.',
          },
        ],
        after: 'The ACE inhibitor is stopped. Over the next hour, her voice changes.',
      },
      {
        id: 'airway-threat',
        situation: [
          'Her voice is now muffled and hoarse, she is drooling and cannot swallow her saliva. A soft high-pitched noise is heard on breathing in ([[find.stridor|stridor]]).',
          'She is frightened and wants to sit forward.',
        ],
        vitals: { hr: 112, bp: '160/92', rr: 24, spo2: 94, on: '15 L/min non-rebreather', gcs: 15, other: ['Inspiratory stridor', 'Drooling, muffled voice'] },
        question: 'What should happen now?',
        options: [
          {
            text: 'Give nebulized epinephrine to buy time while the airway team gets ready',
            quality: 'acceptable',
            scope: ADVANCED,
            feedback: 'Nebulized epinephrine is sometimes used as a temporary measure to reduce swelling in the upper airway. It may help a little, but it does not replace securing the airway, which should already be under way.',
          },
          {
            text: 'Lie her flat and give a sedative to settle her anxiety',
            quality: 'harmful',
            feedback: 'Lying flat lets the swollen tongue fall back onto the airway, and sedation removes the effort that keeps it open. Both can turn a narrowed airway into a blocked one. Let her stay in the position she chooses.',
          },
          {
            text: 'Secure the airway now in a controlled way: the most experienced operator, ideally an awake flexible endoscopic intubation with a surgical airway set and a clinician ready to use it',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Stridor, drooling and a changing voice mean the airway is closing. Intubation while she is still breathing on her own, through the nose or mouth with a flexible scope, avoids paralyzing a patient whose airway may be impossible to see. A front-of-neck airway is prepared in case intubation fails ([[proc.endotracheal-intubation]], [[cond.upper-airway-obstruction]]).',
          },
          {
            text: 'Give a paralytic drug and attempt standard [[rapid-sequence-intubation|rapid sequence intubation]] straight away',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Once she is paralyzed she can no longer keep her own airway open. If the swollen tongue and larynx make the vocal cords impossible to see, the team may be unable to intubate or oxygenate her. In expert hands with a surgical airway ready it may still be chosen, but it is not the first plan here.',
          },
        ],
        after: 'An awake flexible endoscopic intubation succeeds through the nose. She is sedated after the tube is secured and admitted to intensive care.',
      },
      {
        id: 'after-the-swelling',
        situation: [
          'Two days later the swelling has gone down and she has been safely extubated. She is talking normally.',
          'She asks what she should take for her blood pressure now.',
        ],
        vitals: { hr: 78, bp: '146/84', rr: 14, spo2: 98, on: 'room air', gcs: 15 },
        question: 'What is the most important advice?',
        options: [
          {
            text: 'Record "lisinopril allergy" only, so that she can try a different ACE inhibitor',
            quality: 'harmful',
            feedback: 'The reaction is a class effect: every ACE inhibitor raises bradykinin and can cause angioedema again. Recording only one drug invites a second, possibly more severe, episode with another one.',
          },
          {
            text: 'Avoid all ACE inhibitors for life, record the reaction clearly as ACE-inhibitor angioedema, warn her that swelling may still recur for some weeks after stopping, and have her prescriber choose a blood pressure medicine from another class',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Clear recording protects her from future prescribers. Swelling can recur for a time after the drug is stopped, so she should know to seek help. Some related drugs carry a small risk of angioedema too; the choice of alternative is made with her clinician.',
          },
          {
            text: 'Stop the lisinopril and let her family doctor decide what to use instead, without further explanation',
            quality: 'acceptable',
            feedback: 'Stopping the drug is the key step. Without an explanation and a clear record, though, she may be restarted on another ACE inhibitor, and she will not know that she can still swell for a while.',
          },
          {
            text: 'Restart the lisinopril at a lower dose, as the swelling has gone',
            quality: 'poor',
            feedback: 'ACE-inhibitor angioedema is not dose-dependent in a way that makes a lower dose safe. Restarting the drug risks a recurrence that may be worse.',
          },
        ],
        after: 'Her record is updated with "ACE-inhibitor angioedema: avoid all ACE inhibitors". Her prescriber starts a blood pressure medicine from another class.',
      },
    ],
    debrief: {
      diagnosis: 'Bradykinin-mediated [[cond.angioedema|angioedema]] caused by an ACE inhibitor ([[lisinopril]]), threatening the upper airway.',
      points: [
        'Angioedema without hives or itch, in a patient taking an ACE inhibitor, suggests a bradykinin cause; it can start after years on the drug.',
        'The airway is the priority: watch the voice, swallowing, drooling and stridor; saturation falls late. Call airway experts early.',
        '[[drug.antihistamines|Antihistamines]], [[drug.systemic-corticosteroids|corticosteroids]] and even [[epinephrine]] often help little in bradykinin angioedema; if anaphylaxis cannot be excluded, intramuscular epinephrine is still reasonable.',
        'A closing airway is secured in a controlled way, ideally awake with a flexible scope, with a surgical airway ready.',
        'Avoid all ACE inhibitors for life and record the reaction clearly. Hereditary angioedema (C1 inhibitor deficiency) is a different bradykinin cause to consider when there is a family history or no drug trigger.',
      ],
      pitfalls: [
        'Being reassured by a normal oxygen saturation in a patient with a swelling tongue.',
        'Expecting allergy drugs to stop the swelling, and discharging once they are given.',
        'Lying the patient flat or sedating her before the airway is secured.',
        'Switching to another ACE inhibitor.',
      ],
    },
    refs: [
      'cond.angioedema', 'cond.anaphylaxis', 'cond.upper-airway-obstruction', 'cond.drug-allergy', 'lisinopril', 'epinephrine', 'drug.antihistamines',
      'drug.systemic-corticosteroids', 'find.stridor', 'proc.endotracheal-intubation', 'rapid-sequence-intubation', 'phys.hypersensitivity-reactions',
    ],
    sources: ['src.drug-allergy-2022', 'src.anaphylaxis-2020', 'src.janeway-immunobiology'],
    review: 'draft',
  },
];

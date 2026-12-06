import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Digestive cases, part B: planned cases 6–10. Patients are synthetic and every value is a teaching value.
 * Each case follows its canonical condition page. `scope` is typical only: what a role may do varies by
 * jurisdiction, agency, credential, standing order and protocol. Drug doses are left to local protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PRESCRIBER: PlatformRole[] = ['er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 6. Acute pancreatitis ─────────────────────────
  {
    id: 'digestive.case.acute-pancreatitis',
    system: 'digestive',
    title: 'Epigastric pain radiating to the back',
    teaser: 'A 46-year-old who cannot lie flat because of upper abdominal pain',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '46-year-old woman, a school administrator, who came in by taxi after eight hours of pain.',
      'History: episodes of pain under the right ribs after fatty meals over the past year, never investigated ([[cond.gallstones|biliary colic]] was never diagnosed). Obesity. No diabetes.',
      'Medicines: none regular. Alcohol: one or two glasses of wine a week. She does not smoke.',
      'Allergies: none known.',
      'This episode: steady, severe pain in the upper middle abdomen that started after dinner, goes straight through to the back and has made her vomit six times.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'She sits leaning forward and hugging a pillow; lying flat makes the [[find.abdominal-pain|pain]] worse. She rates it 9 out of 10.',
          'Her mouth is dry and she has passed little urine since last night. The upper abdomen is very tender with voluntary guarding, but the abdomen is not rigid and bowel sounds are quiet.',
          'She is still retching, bringing up small amounts of green fluid with no blood.',
        ],
        vitals: { hr: 116, bp: '104/66', rr: 22, spo2: 96, on: 'room air', temp: 37.6, gcs: 15, other: ['Pain 9/10', 'Capillary glucose 148 mg/dL'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Ask her to wait in the waiting room with a vomit bag until an [[proc.abdominal-ultrasound|ultrasound]] slot is free',
            quality: 'poor',
            feedback: 'A heart rate of 116 with a dry mouth, low urine output and uncontrolled pain marks a patient who is losing fluid and needs treatment now. Imaging matters later; it is not the first step and she should not be out of sight while she waits for it.',
          },
          {
            text: 'Place an intravenous line, send blood including [[lab.lipase|lipase]], [[panel.cmp|chemistry and liver tests]] and a [[panel.cbc|blood count]], start [[proc.intravenous-fluid-therapy|intravenous fluid]] and give pain relief and an [[drug.antiemetics|antiemetic]] per protocol, with an ECG recorded early',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'She shows [[find.hypovolemia|hypovolemia]] and severe pain, and both are treated while the cause is being found. The blood tests answer the main question, and an ECG is recorded because a heart attack of the lower wall of the heart can present as upper abdominal pain with vomiting. Treating pain early does not hide the diagnosis.',
          },
          {
            text: 'Give an antiemetic and sips of water, and recheck her observations in 30 minutes before deciding about a line',
            quality: 'acceptable',
            feedback: 'Settling the vomiting helps and nothing harmful is done, but she cannot keep up with her losses by mouth and her pain is untreated. With this heart rate, intravenous access, fluid and analgesia should not wait half an hour.',
          },
          {
            text: 'Hold all pain relief until a surgeon has examined her, so that the abdominal signs are not masked',
            quality: 'harmful',
            feedback: 'Withholding analgesia leaves her in severe pain for no benefit: appropriate pain relief does not stop a clinician finding peritonitis and makes the examination easier. Untreated pain also drives the fast heart rate and shallow breathing.',
          },
        ],
        after: 'A line is in, fluid is running and pain relief brings her pain down to 5 out of 10. The ECG shows a fast regular rhythm with no signs of ischemia.',
      },
      {
        id: 'diagnosis',
        situation: [
          'The first results are back. She is more comfortable and the vomiting has stopped.',
          'On re-examination the tenderness is still in the upper abdomen, without [[find.peritonism|rigidity or rebound]].',
          'A colleague suggests sending her straight for a CT scan "to prove it".',
        ],
        vitals: { hr: 108, bp: '108/68', rr: 20, spo2: 96, on: 'room air', temp: 37.7, gcs: 15, other: ['Pain 5/10'] },
        results: [
          { id: 'lab.lipase', label: 'Lipase', value: '1,480 U/L', note: 'more than three times this laboratory’s upper limit' },
          { id: 'lab.alt', label: 'ALT', value: '212 U/L', note: 'raised: points toward a gallstone cause' },
          { id: 'lab.bilirubin', label: 'Total bilirubin', value: '1.4 mg/dL', note: 'at or just above the illustrative interval' },
          { id: 'lab.hematocrit', label: 'Hematocrit', value: '47%', note: 'high for her: blood is concentrated by fluid loss' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.1 mg/dL' },
          { id: 'lab.calcium', label: 'Calcium', value: '8.6 mg/dL' },
          { id: 'lab.troponin', label: 'Troponin', value: 'below the assay’s cutoff' },
        ],
        question: 'How do you confirm the diagnosis and look for the cause?',
        options: [
          {
            text: 'Request a [[proc.abdominal-ct|CT of the abdomen]] with contrast now, before any other imaging',
            quality: 'acceptable',
            feedback: 'CT is the right test when the diagnosis is unclear or when she fails to improve after the first days, when it can show complications. Here the diagnosis is already made, early CT rarely changes care, and it does not show gallstones as well as ultrasound does.',
          },
          {
            text: 'Diagnose [[cond.gallstones|gallstones]] as the cause from the raised ALT alone and book surgery without imaging',
            quality: 'poor',
            feedback: 'The raised ALT makes a gallstone cause likely but does not prove it; the stones and the bile duct need to be seen. Other causes, such as alcohol and very high triglycerides, are asked about and tested for as well.',
          },
          {
            text: 'Treat the result as a mild stomach upset because the lipase level does not predict severity, and plan discharge',
            quality: 'harmful',
            feedback: 'It is true that the height of the lipase does not predict how severe the attack will be, but that cuts both ways: she already has a fast heart rate and concentrated blood. Severity is judged from the patient over the next 48 hours, not from the enzyme level.',
          },
          {
            text: 'Accept the diagnosis of [[cond.acute-pancreatitis|acute pancreatitis]] on typical pain plus the lipase result, and request an [[proc.abdominal-ultrasound|abdominal ultrasound]] to look for gallstones and a widened bile duct',
            quality: 'best',
            feedback: 'Two of three features make the diagnosis: typical pain, lipase (or amylase) more than three times the upper limit, and imaging findings. She has two, so imaging is not needed to confirm it. Ultrasound is the first test for the commonest cause, gallstones, and the raised ALT supports that.',
          },
        ],
        after: 'Ultrasound shows several gallstones in the gallbladder and a bile duct of normal width. She is admitted under the surgical team.',
      },
      {
        id: 'fluids',
        situation: [
          'Four hours after arrival she has had fluid running throughout. A urinary catheter was not placed; she has passed about 80 mL of dark urine.',
          'Her abdomen looks more [[find.abdominal-distension|distended]] than on arrival. Inflamed tissue around the pancreas is leaking fluid out of the circulation into the abdomen ("third spacing").',
          'The night team asks for a fluid plan.',
        ],
        vitals: { hr: 112, bp: '100/62', rr: 22, spo2: 95, on: 'room air', temp: 37.9, gcs: 15, other: ['Urine about 20 mL/hour over 4 hours'] },
        results: [
          { id: 'lab.bun', label: 'Urea nitrogen (BUN)', value: '31 mg/dL', note: 'higher than on arrival' },
          { id: 'lab.lactate', label: 'Lactate', value: '2.6 mmol/L', note: 'mildly raised' },
        ],
        question: 'What is the fluid plan?',
        options: [
          {
            text: 'Continue a balanced [[drug.crystalloids|crystalloid]] at a moderate rate guided by goals, with boluses for low blood pressure or poor urine output, and reassess heart rate, urine output, BUN, hematocrit and breathing every few hours',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Early fluid replaces what is leaking into the abdomen and protects the kidneys and the pancreas itself. Current guidance favors moderate, goal-directed fluid with frequent reassessment over very large fixed volumes, because overload causes harm. A rising [[lab.bun|BUN]] or [[lab.hematocrit|hematocrit]] means she is still behind; new breathlessness means she is getting too much.',
          },
          {
            text: 'Run fluid as fast as the lines allow for the next 24 hours, without rechecks, because pancreatitis always needs very large volumes',
            quality: 'harmful',
            feedback: 'Aggressive fluid without reassessment was once taught, but it leads to [[find.fluid-overload|fluid overload]], with fluid in the lungs and a tight abdomen, without improving outcome. The amount is set by her response, measured repeatedly.',
          },
          {
            text: 'Cut the fluid to a slow maintenance rate now that her pain is better',
            quality: 'poor',
            feedback: 'Pain relief says nothing about her circulation. Her heart rate, urine output and rising BUN show that she is still short of fluid, and under-filling in the first day is linked to kidney injury and worse pancreatic damage.',
          },
          {
            text: 'Continue the current rate and ask for the next review in the morning',
            quality: 'acceptable',
            feedback: 'Keeping fluid going is reasonable, but the first 12 to 24 hours are when the need changes fastest. A plan with no reassessment for many hours can miss both under-filling and overload; set review points a few hours apart.',
          },
        ],
        after: 'With goal-directed fluid her heart rate falls to 98 and her urine output improves overnight. Twenty hours after arrival the nurse calls you.',
      },
      {
        id: 'organ-failure',
        situation: [
          'She is breathing faster and says she cannot get a deep breath. Fine crackles are heard at both lung bases.',
          'Her abdomen is tense and still very tender. She has passed 90 mL of urine in the last six hours despite the fluid.',
          'She is alert but tired.',
        ],
        vitals: { hr: 118, bp: '98/58', rr: 28, spo2: 89, on: 'room air', temp: 38.3, gcs: 15, other: ['Urine about 15 mL/hour'] },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.9 mg/dL', note: 'up from 1.1 mg/dL' },
          { id: 'lab.calcium', label: 'Calcium', value: '7.4 mg/dL', note: 'low' },
          { id: 'lab.crp', label: 'C-reactive protein', value: 'markedly raised' },
        ],
        question: 'What does this change mean, and what do you do?',
        options: [
          {
            text: 'Start broad-spectrum [[drug.antibiotic-classes|antibiotics]] for the fever and leave the rest of the plan unchanged',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'Fever and a raised CRP in the first days usually come from the inflammation itself, and antibiotics given "to prevent infection" do not help in pancreatitis. Antibiotics are for proven or strongly suspected infection. The pressing problem here is failing lungs and kidneys.',
          },
          {
            text: 'Give [[drug.oxygen|oxygen]] and wait to see whether the saturation recovers before telling anyone',
            quality: 'acceptable',
            feedback: 'Oxygen is needed and is the right first move. But low oxygen with falling urine output is organ failure in pancreatitis, and that decision belongs to senior and critical care staff now, not after a period of watching.',
          },
          {
            text: 'Recognise organ failure: give [[drug.oxygen|oxygen]] to a target saturation, call the senior clinician and critical care, reassess fluid balance, and request a chest radiograph and a blood gas',
            quality: 'best',
            feedback: 'New [[find.hypoxemia|hypoxemia]] and [[cond.acute-kidney-injury|acute kidney injury]] mean organ failure, the feature that defines moderately severe or severe pancreatitis. The lungs can fail from inflammation ([[cond.ards|ARDS]]), from pleural fluid or from too much fluid, so the fluid plan is re-examined rather than simply increased. She needs a higher level of monitoring.',
          },
          {
            text: 'Give a large rapid fluid bolus for the low urine output and repeat it until urine flows',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'Her lungs are already wet and her abdomen is tense. Repeated large boluses in this state can worsen breathing and raise pressure inside the abdomen, which itself reduces kidney blood flow. Fluid now needs careful, monitored titration in a critical care setting.',
          },
        ],
        after: 'She moves to the intensive care unit on high-flow oxygen with close fluid balance. Over four days her breathing and kidney function recover and her pain settles.',
      },
      {
        id: 'recovery',
        situation: [
          'Day six. She is back on the ward, breathing room air, with a creatinine of 1.0 mg/dL and pain controlled by tablets.',
          'She has had nothing by mouth for five days and asks when she may eat. She is hungry and no longer nauseated.',
          'She also asks, "How do I stop this happening again?"',
        ],
        vitals: { hr: 84, bp: '122/74', rr: 16, spo2: 97, on: 'room air', temp: 36.9, gcs: 15 },
        question: 'What is the plan for feeding and for preventing another attack?',
        options: [
          {
            text: 'Keep her nil by mouth until the lipase returns to normal, then start clear fluids',
            quality: 'poor',
            feedback: 'Lipase can stay raised long after the patient has recovered and is not used to time feeding. Prolonged fasting weakens the gut barrier and delays recovery; eating restarts when pain and nausea allow.',
          },
          {
            text: 'Start an oral diet now as tolerated, and ask the surgical team about [[proc.cholecystectomy|removing the gallbladder]] to prevent a recurrence, with the timing decided by them',
            quality: 'best',
            feedback: 'Feeding by mouth as soon as it is tolerated is safe and is preferred to resting the gut; if she could not eat, [[proc.enteral-nutrition|tube feeding]] would come before feeding into a vein. Because gallstones caused this attack, removing the gallbladder prevents another. After a mild attack this is usually done during the same admission; after a severe one the surgeons often wait until inflammation settles.',
          },
          {
            text: 'Start [[proc.parenteral-nutrition|parenteral nutrition]] through a central line to rest the pancreas for another week',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Feeding into a vein when the gut works exposes her to line infection and metabolic complications for no gain. The gut is used whenever it can be.',
          },
          {
            text: 'Let her eat, and advise her to see her own doctor about the gallstones if the pain ever returns',
            quality: 'acceptable',
            feedback: 'Feeding is right. Leaving the gallstones without a plan is the weak part: a second attack is likely while the stones remain, and it may be worse than the first. The surgical decision is made before she leaves.',
          },
        ],
        after: 'She eats a light meal without pain. The surgical team plans her gallbladder operation and explains the timing to her.',
      },
    ],
    debrief: {
      diagnosis: 'Acute gallstone pancreatitis with transient organ failure (lungs and kidneys), recovering with supportive care.',
      points: [
        '[[cond.acute-pancreatitis|Acute pancreatitis]] is diagnosed by two of three: typical pain, [[lab.lipase|lipase]] more than three times the upper limit, or imaging findings. The height of the lipase does not predict severity.',
        'Fluid leaks from the circulation into the tissues around the pancreas. Early, moderate, goal-directed fluid with frequent reassessment is the core treatment; both too little and too much cause harm.',
        'Severity is defined by organ failure (lungs, kidneys, circulation) and how long it lasts, so breathing, saturation and urine output are watched closely for the first 48 hours.',
        'Look for the cause: ultrasound for [[cond.gallstones|gallstones]], an alcohol history, and triglyceride and calcium levels.',
        'Treat pain properly, feed by mouth as soon as tolerated, and do not give antibiotics unless infection is proven or strongly suspected.',
        'After gallstone pancreatitis, [[proc.cholecystectomy|cholecystectomy]] prevents recurrence.',
      ],
      pitfalls: [
        'Being reassured by better pain while heart rate, urine output and BUN show ongoing fluid loss.',
        'Giving large fixed volumes of fluid without reassessment.',
        'Fasting the patient until the lipase is normal.',
        'Forgetting that a heart attack, a [[cond.gi-perforation|perforated ulcer]] and [[cond.mesenteric-ischemia|mesenteric ischemia]] can also cause upper abdominal pain, sometimes with a mildly raised lipase.',
      ],
    },
    refs: ['cond.acute-pancreatitis', 'cond.gallstones', 'lab.lipase', 'proc.intravenous-fluid-therapy', 'drug.crystalloids', 'proc.abdominal-ultrasound', 'proc.abdominal-ct', 'cond.acute-kidney-injury', 'cond.ards', 'proc.cholecystectomy', 'proc.enteral-nutrition', 'anat.pancreas'],
    sources: ['src.pancreatitis-acg-2024', 'src.pancreatitis-atlanta-2012', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 7. Acute cholangitis with sepsis ─────────────────────────
  {
    id: 'digestive.case.cholangitis-sepsis',
    system: 'digestive',
    title: 'Jaundice, fever and right upper quadrant pain',
    teaser: 'A 71-year-old with shaking chills whose family say his eyes have turned yellow',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 3,
    patient: [
      '71-year-old man, a retired bus driver, brought by ambulance from home.',
      'History: [[cond.gallstones|gallstones]] seen on a scan three years ago, with occasional pain after meals; he declined surgery. Type 2 diabetes. High blood pressure.',
      'Medicines: metformin, an ACE inhibitor. Allergies: none known.',
      'This episode: two days of pain under the right ribs, then shaking chills (rigors) since this morning. His daughter noticed yellow eyes and dark urine today and says he is "not making sense".',
    ],
    stages: [
      {
        id: 'recognition',
        situation: [
          'He is flushed, sweaty and slow to answer. He knows his name but not the day. The whites of his eyes are yellow ([[find.jaundice|jaundice]]).',
          'The right upper abdomen is tender without rigidity. His hands are warm and his pulse is bounding.',
          'The crew report a rigor during transport.',
        ],
        vitals: { hr: 122, bp: '94/52', rr: 26, spo2: 94, on: 'room air', temp: 39.4, gcs: 14, other: ['Confused to time', 'Capillary glucose 196 mg/dL'] },
        question: 'How do you read this picture, and what happens now?',
        options: [
          {
            text: 'Treat as [[cond.sepsis|sepsis]] from a biliary source: call the senior clinician, place two lines, take [[lab.blood-culture|blood cultures]] and [[lab.lactate|lactate]] with the other bloods, and start intravenous fluid',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Fever with rigors, jaundice and right upper abdominal pain together suggest [[cond.acute-cholangitis|acute cholangitis]], infection of a blocked bile duct. Adding confusion and low blood pressure means the infection is already affecting other organs. This is a time-critical emergency: the [[proc.sepsis-bundle|sepsis bundle]] starts at once, and cultures are drawn before antibiotics as long as that causes no real delay.',
          },
          {
            text: 'Give acetaminophen for the fever and place him in the queue for routine review',
            quality: 'harmful',
            feedback: 'Lowering the temperature treats a number and nothing else. He has low blood pressure and new confusion with an obvious infection; a routine queue lets septic shock develop unobserved.',
          },
          {
            text: 'Assume [[cond.viral-hepatitis|hepatitis]] because he is jaundiced, send liver tests and wait for them before doing anything else',
            quality: 'poor',
            feedback: 'Hepatitis can cause jaundice and fever, but rigors, focal pain, a history of gallstones and low blood pressure point to an infected, blocked duct. Waiting for results before starting sepsis care loses the time that matters most.',
          },
          {
            text: 'Record a full set of observations, start [[drug.oxygen|oxygen]] to a target saturation and ask a senior to see him soon',
            quality: 'acceptable',
            feedback: 'These are sound steps and, for roles that do not place lines, the right ones together with calling for help. What needs to be said plainly when you call is "I think this is sepsis", so that access, cultures, fluid and antibiotics start within the hour.',
          },
        ],
        after: 'Two lines are placed, cultures and bloods are sent, and fluid is running. The senior physician comes to the bedside.',
      },
      {
        id: 'first-hour',
        situation: [
          'Ten minutes later the first bedside results are available. He remains confused and has had another rigor.',
          'The laboratory liver tests will take about 40 minutes. The ultrasound machine is in use next door.',
        ],
        vitals: { hr: 124, bp: '90/50', rr: 26, spo2: 95, on: '2 L/min nasal cannula', temp: 39.6, gcs: 14 },
        results: [
          { id: 'lab.lactate', label: 'Lactate (venous gas)', value: '4.1 mmol/L', note: 'raised: tissues are under-perfused' },
          { id: 'lab.ph', label: 'Venous pH', value: '7.31' },
          { id: 'lab.glucose', label: 'Glucose', value: '201 mg/dL' },
        ],
        question: 'What is the priority in this first hour?',
        options: [
          {
            text: 'Hold antibiotics until the [[proc.abdominal-ultrasound|ultrasound]] confirms a blocked duct, so that treatment is targeted',
            quality: 'harmful',
            feedback: 'In sepsis with low blood pressure, each hour without antibiotics worsens outcome. The clinical picture is enough to start; imaging refines the plan afterwards and should never gate the first dose.',
          },
          {
            text: 'Give broad-spectrum intravenous [[drug.antibiotic-classes|antibiotics]] that cover gut bacteria, per the local sepsis guideline, now that cultures are drawn, and continue fluid with reassessment after each bolus',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'The bacteria in cholangitis come from the gut, so the antibiotic choice covers gut organisms; the exact drugs follow local guidance and his allergies and kidney function. Antibiotics and fluid stabilize him, but they are a bridge: the infected bile is under pressure behind a blockage and still has to be drained.',
          },
          {
            text: 'Give fluid and wait for the laboratory liver tests before choosing an antibiotic',
            quality: 'poor',
            feedback: 'The liver tests will support the diagnosis but will not change the first antibiotic. Forty minutes of delay in a patient with a lactate above 4 is a real cost.',
          },
          {
            text: 'Give the antibiotics, then stop the fluid because he is 71 and might be overloaded',
            quality: 'acceptable',
            feedback: 'The antibiotics are right. Caution with fluid in an older patient is reasonable, but he has low blood pressure and a raised lactate with no sign of overload. The safer approach is to keep giving fluid in measured boluses and re-examine after each one.',
          },
        ],
        after: 'Antibiotics are given within 40 minutes of arrival. After fluid his blood pressure is 98/56 and he is a little more alert.',
      },
      {
        id: 'source',
        situation: [
          'The laboratory results and the ultrasound are back.',
          'Ultrasound: gallstones in the gallbladder, and a common bile duct widened to 12 mm with a stone seen in its lower end.',
          'He is now oriented to place but drowsy.',
        ],
        vitals: { hr: 114, bp: '98/56', rr: 24, spo2: 96, on: '2 L/min nasal cannula', temp: 39.0, gcs: 14, other: ['Urine 25 mL in the last hour'] },
        results: [
          { id: 'lab.bilirubin', label: 'Total bilirubin', value: '6.8 mg/dL', note: 'mostly conjugated' },
          { id: 'lab.alp', label: 'Alkaline phosphatase', value: '540 U/L', note: 'cholestatic pattern with GGT also raised' },
          { id: 'lab.alt', label: 'ALT', value: '160 U/L' },
          { id: 'lab.wbc-count', label: 'White cell count', value: '19.4 ×10⁹/L' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.7 mg/dL', note: 'his usual value is 1.0 mg/dL' },
          { id: 'lab.pt-inr', label: 'INR', value: '1.5' },
          { id: 'lab.lipase', label: 'Lipase', value: 'within the laboratory’s interval' },
        ],
        question: 'He has had antibiotics and fluid. What is the definitive treatment?',
        options: [
          {
            text: 'Continue antibiotics for 48 hours and arrange drainage only if he fails to improve',
            quality: 'poor',
            feedback: 'Waiting is reasonable only in mild cholangitis that responds quickly. He has organ dysfunction (confusion, low blood pressure, kidney injury, a raised INR), which is the severe form. Antibiotics penetrate poorly into bile that is under pressure, so delay risks collapse.',
          },
          {
            text: 'Ask the surgeons for an emergency open [[proc.cholecystectomy|cholecystectomy]] tonight',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'Involving surgeons is sensible, and surgery can drain the duct if nothing else is available. But the infection is in the duct, not the gallbladder, and a major operation in a septic patient carries more risk than endoscopic drainage. The gallbladder is removed later, once he has recovered.',
          },
          {
            text: 'Send him for magnetic resonance imaging of the bile ducts before deciding',
            quality: 'poor',
            feedback: 'Ultrasound has already shown a wide duct with a stone, and the clinical picture is clear. More imaging adds time in a scanner, away from the resuscitation area, without changing the plan.',
          },
          {
            text: 'Call gastroenterology for urgent biliary drainage by [[proc.ercp|ERCP]], and tell critical care about him now',
            quality: 'best',
            feedback: 'Drainage of the blocked duct is the source control in cholangitis. ERCP reaches the duct through the mouth, relieves the pressure with a stent or by removing the stone, and is the usual first choice; drainage through the skin by a radiologist is the alternative when ERCP is not possible. With organ dysfunction, drainage is urgent rather than next-day, and the raised INR is discussed with the endoscopist beforehand.',
          },
        ],
        after: 'The gastroenterologist agrees to drain the duct within hours. While the endoscopy room is prepared, his condition changes.',
      },
      {
        id: 'shock',
        situation: [
          'Despite further fluid boluses his blood pressure has fallen again. He is drowsier and his hands are now cool and mottled.',
          'His lungs are clear on listening. A repeat lactate is 4.8 mmol/L.',
        ],
        vitals: { hr: 128, bp: '82/44', rr: 28, spo2: 94, on: '4 L/min nasal cannula', temp: 38.8, gcs: 13, other: ['Urine 10 mL in the last hour'] },
        question: 'What now?',
        options: [
          {
            text: 'Cancel the ERCP because he is too unstable for a procedure, and continue antibiotics alone',
            quality: 'harmful',
            feedback: 'He is unstable because the source has not been drained. Cancelling the one treatment that removes it leaves him in worsening shock. The usual answer is to support him better and drain sooner, with the anesthesia and critical care teams planning how to do it safely.',
          },
          {
            text: 'Recognise [[cond.septic-shock|septic shock]]: start a vasopressor such as [[norepinephrine]] per protocol with critical care, and bring the drainage forward rather than postponing it',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'Low blood pressure that persists after adequate fluid, with a raised lactate, is septic shock. A vasopressor restores the pressure that perfuses his organs while the cause is dealt with. Shock is a reason to drain the duct more urgently, with airway and circulation support arranged for the procedure.',
          },
          {
            text: 'Keep giving fluid boluses until the blood pressure responds, however much it takes',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'He has not responded to the fluid already given, so more of the same is unlikely to work and adds the risk of overload. When fluid fails, the next step is a vasopressor, and the key step is still drainage.',
          },
          {
            text: 'Call critical care and the senior physician to the bedside and prepare for vasopressor support',
            quality: 'acceptable',
            feedback: 'Calling for help is exactly right, and for roles that do not start vasopressors it is the best available action. Say at the same time that drainage must not be delayed, so that both happen together.',
          },
        ],
        after: 'With a vasopressor running he is taken for ERCP with an anesthesia team. Pus drains from the bile duct as soon as a stent is placed.',
      },
      {
        id: 'after-drainage',
        situation: [
          'Twelve hours later, in the intensive care unit, the vasopressor has been weaned off. He is awake, oriented and asking for tea.',
          'Blood cultures have grown a gut bacterium (a Gram-negative rod); the antibiotic is narrowed to match its sensitivities.',
          'His daughter asks whether this is over.',
        ],
        vitals: { hr: 88, bp: '118/66', rr: 18, spo2: 97, on: 'room air', temp: 37.4, gcs: 15, other: ['Urine 60 mL/hour'] },
        results: [
          { id: 'lab.lactate', label: 'Lactate', value: '1.4 mmol/L' },
          { id: 'lab.bilirubin', label: 'Total bilirubin', value: '3.9 mg/dL', note: 'falling' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.3 mg/dL', note: 'improving' },
        ],
        question: 'What do you tell her about the next steps?',
        options: [
          {
            text: 'He will finish a course of antibiotics chosen from the culture result, the stone and stent will be dealt with by the endoscopy team, and removing the gallbladder will be discussed to prevent another episode',
            quality: 'best',
            feedback: 'Once the duct is drained, recovery is usually quick. The antibiotic is narrowed to the organism ([[proc.antimicrobial-stewardship|stewardship]]), any remaining stone is cleared and the stent removed at a planned ERCP, and because the stones form in the gallbladder, [[proc.cholecystectomy|cholecystectomy]] is offered when he is fit for it.',
          },
          {
            text: 'The antibiotics can stop today because the fever has gone',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'He had bacteria in his blood. The fever settling shows that drainage worked, but the course is completed for the length the infection team advises.',
          },
          {
            text: 'The stent has cured the problem and no further procedures are needed',
            quality: 'poor',
            feedback: 'A stent is a temporary drain. Left in place without follow-up it can block and cause cholangitis again, and the stones that started this are still in the gallbladder.',
          },
          {
            text: 'He is over the worst; the specialists will explain the remaining procedures on their round',
            quality: 'acceptable',
            feedback: 'This is honest and within any role’s scope. It is more useful when it also names what is coming: a planned course of antibiotics, a follow-up endoscopy and a discussion about surgery.',
          },
        ],
        after: 'He leaves intensive care the next day. A follow-up ERCP and a surgical clinic appointment are arranged before discharge.',
      },
    ],
    debrief: {
      diagnosis: 'Severe acute cholangitis from a common bile duct stone, with septic shock, treated by antibiotics, resuscitation and urgent biliary drainage.',
      points: [
        'Fever, [[find.jaundice|jaundice]] and right upper abdominal pain together (Charcot triad) suggest [[cond.acute-cholangitis|acute cholangitis]]; adding confusion and low blood pressure (Reynolds pentad) signals severe disease. Many patients do not show the full triad.',
        'Blood tests show a cholestatic pattern: raised [[lab.bilirubin|bilirubin]] and [[lab.alp|alkaline phosphatase]], with raised inflammatory markers. Ultrasound looks for a widened duct and stones.',
        'It is treated as [[cond.sepsis|sepsis]]: cultures, early broad-spectrum antibiotics, fluid with reassessment, and a vasopressor if blood pressure stays low.',
        'Antibiotics are a bridge. Drainage of the blocked duct, usually by [[proc.ercp|ERCP]], is the source control, and its urgency rises with severity.',
        'The gallbladder is removed later to prevent recurrence.',
      ],
      pitfalls: [
        'Calling it hepatitis because the patient is jaundiced, and missing the sepsis.',
        'Waiting for imaging or liver tests before giving antibiotics.',
        'Postponing drainage because the patient is "too sick", when the undrained duct is why he is sick.',
        'Confusing it with [[cond.acute-cholecystitis|acute cholecystitis]], which causes pain and fever but usually little or no jaundice.',
      ],
    },
    refs: ['cond.acute-cholangitis', 'cond.sepsis', 'cond.septic-shock', 'proc.sepsis-bundle', 'proc.ercp', 'find.jaundice', 'lab.bilirubin', 'lab.alp', 'lab.lactate', 'lab.blood-culture', 'cond.gallstones', 'anat.biliary-tree', 'proc.abdominal-ultrasound'],
    sources: ['src.cholangitis-tg18', 'src.sepsis3-2016', 'src.openstax-ap2e'],
    review: 'draft',
  },
  // ───────────────────────── 8. Hepatic encephalopathy ─────────────────────────
  {
    id: 'digestive.case.hepatic-encephalopathy',
    system: 'digestive',
    title: 'Confusion and a flapping tremor in cirrhosis',
    teaser: 'A 58-year-old whose wife says he has been awake all night and asleep all day',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '58-year-old man, a former warehouse supervisor, brought in by his wife.',
      'History: [[cond.cirrhosis|cirrhosis]] from [[cond.alcohol-related-liver-disease|alcohol-related liver disease]], with [[find.ascites|ascites]]. One admission for confusion eight months ago. He has not drunk alcohol for a year.',
      'Medicines: two diuretics for the ascites (the dose was raised three weeks ago), and [[drug.lactulose|lactulose]], which he stopped a fortnight ago "because of the wind". A neighbour gave him sleeping tablets four days ago.',
      'Allergies: none known.',
      'This episode: three days of reversed sleep, slow speech and forgetfulness. No bowel movement for four days. No fall that his wife knows of.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'He is drowsy but wakes to voice, gives his name and thinks it is the wrong year. His speech is slow and he loses the thread of sentences.',
          'When he holds his arms out with the wrists bent back, his hands flap downward every few seconds ([[find.asterixis|asterixis]]). His breath has a sweet, musty smell.',
          'His abdomen is swollen with fluid and mildly tender all over. A triage note reads "known alcoholic, probably intoxicated".',
        ],
        vitals: { hr: 102, bp: '104/60', rr: 18, spo2: 96, on: 'room air', temp: 37.9, gcs: 13, other: ['Disoriented to time', 'Asterixis present'] },
        question: 'What is your first step?',
        options: [
          {
            text: 'Accept the triage impression of intoxication and let him sleep it off in a side room',
            quality: 'harmful',
            feedback: 'He has not drunk for a year, and "intoxicated" is a label that stops people looking. A confused patient with cirrhosis may have [[cond.hepatic-encephalopathy|hepatic encephalopathy]], infection, bleeding, low blood sugar or a head injury, and an unobserved side room is where a falling conscious level is missed.',
          },
          {
            text: 'Give lactulose straight away and complete the assessment afterwards',
            quality: 'acceptable',
            feedback: 'Lactulose is very likely to be needed and giving it early does no harm while he can swallow safely. But a glucose check takes seconds and low blood sugar is a reversible cause of confusion in liver disease; the search for a trigger matters as much as the laxative.',
          },
          {
            text: 'Check a [[proc.capillary-glucose-testing|capillary glucose]], record a [[proc.glasgow-coma-scale|Glasgow Coma Scale]] score and full observations, examine him for injury, infection and bleeding, and send blood tests',
            quality: 'best',
            feedback: 'Confusion, reversed sleep and asterixis in a patient with cirrhosis fit hepatic encephalopathy, but it is a diagnosis made after other causes are considered. Glucose first, because [[cond.hypoglycemia|hypoglycemia]] is quick to find and fix. The examination looks for the trigger: fever, a tender abdomen, black stool, a bruised scalp.',
          },
          {
            text: 'Send an [[lab.ammonia|ammonia]] level and wait for it to confirm the diagnosis before doing anything else',
            quality: 'poor',
            feedback: 'A raised ammonia supports the diagnosis but does not make it, the level does not track severity reliably, and the sample is easily spoiled by delays. The diagnosis is clinical, and waiting on one number postpones the search for the cause.',
          },
        ],
        after: 'His glucose is 92 mg/dL. There is no sign of head injury. Bloods are sent and a line is placed.',
      },
      {
        id: 'trigger',
        situation: [
          'The results are back. A [[proc.digital-rectal-examination|rectal examination]] finds hard brown stool with no blood or [[find.melena|melena]].',
          'He is restless, pulling at his line and trying to climb off the stretcher. A colleague suggests "something to calm him down".',
        ],
        vitals: { hr: 104, bp: '102/58', rr: 18, spo2: 96, on: 'room air', temp: 38.0, gcs: 13 },
        results: [
          { id: 'lab.sodium', label: 'Sodium', value: '128 mEq/L', note: 'low' },
          { id: 'lab.potassium', label: 'Potassium', value: '3.1 mEq/L', note: 'low' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.5 mg/dL', note: 'his usual value is 0.9 mg/dL' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '11.2 g/dL', note: 'unchanged from clinic last month' },
          { id: 'lab.wbc-count', label: 'White cell count', value: '12.8 ×10⁹/L' },
          { id: 'lab.pt-inr', label: 'INR', value: '1.6' },
          { id: 'lab.ammonia', label: 'Ammonia', value: 'raised' },
        ],
        question: 'Several triggers are already visible. What do you do about them?',
        options: [
          {
            text: 'Give a [[drug.benzodiazepines|benzodiazepine]] to settle him so that tests can be done safely',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Sedatives are a classic trigger of hepatic encephalopathy and his liver clears them slowly; the sleeping tablets may be part of why he is here. A benzodiazepine can turn a drowsy patient into one who cannot protect his airway. Restlessness is managed with a calm presence, a safe environment and treatment of the cause.',
          },
          {
            text: 'Request a CT of the head first and hold other tests until it is reported',
            quality: 'acceptable',
            feedback: 'Head imaging is reasonable in a confused patient with a raised INR, especially if a fall cannot be excluded, since a [[cond.subdural-hematoma|subdural hematoma]] can look similar. It should run alongside the search for infection, not ahead of it, because infection in the ascites is common and treatable.',
          },
          {
            text: 'Treat the constipation only, since the stool is hard and the other results are "just his liver"',
            quality: 'poor',
            feedback: 'Constipation is one trigger, but he also has a fever, kidney injury and low potassium and sodium after a diuretic increase. Triggers often come several at a time, and missing infection is the costly one.',
          },
          {
            text: 'Stop the sleeping tablets and hold the diuretics, send cultures and urine, and perform a diagnostic [[proc.paracentesis|paracentesis]] to look for infection of the ascitic fluid',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'The triggers to look for are infection, bleeding, constipation, dehydration and electrolyte loss from diuretics, and sedative drugs. Anyone with cirrhosis and ascites who is admitted with confusion or fever has the fluid sampled, because [[cond.spontaneous-bacterial-peritonitis|spontaneous bacterial peritonitis]] may cause few abdominal signs. A raised INR alone is not a reason to skip the tap.',
          },
        ],
        after: 'The sleeping tablets and diuretics are stopped. A small sample of ascitic fluid is drawn and sent urgently.',
      },
      {
        id: 'treatment',
        situation: [
          'The ascitic fluid result is phoned through.',
          'He is unchanged: drowsy, disoriented, able to swallow sips of water safely when sat upright.',
        ],
        vitals: { hr: 100, bp: '104/60', rr: 18, spo2: 96, on: 'room air', temp: 38.1, gcs: 13 },
        results: [
          { id: 'lab.ascitic-fluid-analysis', label: 'Ascitic fluid neutrophils', value: '410 cells/µL', note: 'above the 250 cells/µL threshold used to diagnose spontaneous bacterial peritonitis' },
          { label: 'Ascitic fluid culture', value: 'pending' },
        ],
        question: 'What treatment do you start?',
        options: [
          {
            text: 'Start [[drug.lactulose|lactulose]] by mouth, adjusted to two or three soft stools a day, give intravenous [[drug.antibiotic-classes|antibiotics]] for the peritonitis with intravenous albumin as guidance advises, and correct the low potassium',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Lactulose traps ammonia in the bowel and speeds its removal; the dose is whatever gives two or three soft stools a day. The trigger is treated at the same time: antibiotics for the infected ascites, with albumin, which guidance recommends in this infection to protect the kidneys. Low potassium increases the kidney’s ammonia production, so it is corrected too.',
          },
          {
            text: 'Start lactulose and antibiotics now, and leave the potassium and diuretic decisions for the morning round',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'The two most important treatments are started. Low potassium and ongoing diuretics both keep ammonia high and threaten the kidneys, so they are better dealt with tonight than tomorrow.',
          },
          {
            text: 'Put him on a strict low-protein diet to cut ammonia production',
            quality: 'poor',
            feedback: 'Protein restriction was once routine but is no longer advised: people with cirrhosis lose muscle easily, and muscle helps clear ammonia. Normal protein intake, with small frequent meals and a late-evening snack, is recommended.',
          },
          {
            text: 'Drain all of the ascites at once and restart the diuretics at a higher dose to dry him out',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'He already has kidney injury and low sodium from over-diuresis. Removing more fluid from the circulation during an infection risks [[cond.hepatorenal-syndrome|kidney failure]] and deeper encephalopathy.',
          },
        ],
        after: 'Lactulose, antibiotics, albumin and potassium are started and he is admitted. Six hours later the ward nurse calls urgently.',
      },
      {
        id: 'airway',
        situation: [
          'He no longer wakes to voice. He opens his eyes briefly to a firm shoulder squeeze, mumbles and pushes the hand away.',
          'His breathing is noisy with a snoring sound, and there is pooled saliva in his mouth. He has not opened his bowels yet.',
          'The next lactulose dose is due and the cup is on the bedside table.',
        ],
        vitals: { hr: 108, bp: '100/56', rr: 14, spo2: 91, on: 'room air', temp: 38.0, gcs: 8, other: ['Snoring respiration', 'Glucose 104 mg/dL'] },
        question: 'What matters most now?',
        options: [
          {
            text: 'Sit him up and pour the lactulose into his mouth, since the treatment has not yet worked',
            quality: 'harmful',
            feedback: 'He cannot protect his airway: anything put into his mouth can run into his lungs. Giving oral medication to a patient at this level of consciousness risks aspiration and makes everything worse.',
          },
          {
            text: 'Repeat the ammonia level and review him again when it is back',
            quality: 'poor',
            feedback: 'The number will not tell you anything the bedside has not. A conscious level of 8 with snoring and pooled saliva is an airway emergency whatever the ammonia is.',
          },
          {
            text: 'Open the airway, suction his mouth, turn him on his side, give [[drug.oxygen|oxygen]] and call the senior clinician and critical care urgently',
            quality: 'acceptable',
            feedback: 'These are the right immediate actions and the best ones for roles that do not intubate. The decision that still has to be made is whether to secure the airway with a tube, and that team should be on its way while you do this.',
          },
          {
            text: 'Treat this as an airway emergency: basic airway opening, suction and oxygen now, call the airway team to consider [[proc.endotracheal-intubation|intubation]], move him to critical care, and give lactulose by tube or enema once the airway is safe',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'In deep (grade 3 to 4) encephalopathy the patient cannot protect the airway, and aspiration is a leading danger. The airway is secured first; lactulose then goes down a [[proc.nasogastric-tube|nasogastric tube]] or is given as an enema. A sudden drop also prompts another look for bleeding, low glucose and a head injury.',
          },
        ],
        after: 'He is intubated and moved to intensive care, where lactulose is given by tube. Over 48 hours he wakes, is extubated and is oriented.',
      },
      {
        id: 'prevention',
        situation: [
          'Day five. He is alert, eating and passing two soft stools a day. The ascitic fluid culture grew a gut bacterium and he has completed treatment.',
          'His wife asks how to keep this from happening a third time.',
        ],
        vitals: { hr: 82, bp: '112/66', rr: 16, spo2: 97, on: 'room air', temp: 36.8, gcs: 15 },
        question: 'What goes into the discharge plan?',
        options: [
          {
            text: 'Stop the lactulose now that he is clear-headed, to spare him the bloating',
            quality: 'poor',
            feedback: 'Stopping lactulose is how this episode began. After an episode of encephalopathy it is continued long term to prevent the next one; the dose can be adjusted for comfort.',
          },
          {
            text: 'Continue lactulose adjusted to two or three soft stools a day, avoid sedatives, and let the liver team decide on add-on treatment, long-term antibiotics to prevent peritonitis, the diuretic dose and transplant assessment',
            quality: 'best',
            feedback: 'Prevention is lactulose taken every day and avoidance of triggers, with the family taught the early signs (reversed sleep, slowness). After a second episode the liver team often adds rifaximin. A patient who has had spontaneous bacterial peritonitis is usually given preventive antibiotics, and these complications are a reason to consider referral for transplant assessment. He should not drive until the team advises it is safe.',
          },
          {
            text: 'Tell him to take enough lactulose to have many loose stools a day, to be on the safe side',
            quality: 'poor',
            feedback: 'Too much lactulose causes diarrhea with dehydration and electrolyte loss, which can itself trigger encephalopathy and kidney injury. The target is two or three soft stools.',
          },
          {
            text: 'Continue lactulose and arrange a liver clinic appointment',
            quality: 'acceptable',
            feedback: 'Both are right. The plan is stronger when it also names the triggers to avoid, especially sleeping tablets and other sedatives, and tells the family when to seek help.',
          },
        ],
        after: 'He goes home on lactulose with a written list of warning signs, a reduced diuretic dose and a liver clinic appointment within two weeks.',
      },
    ],
    debrief: {
      diagnosis: 'Hepatic encephalopathy in cirrhosis, triggered by spontaneous bacterial peritonitis, constipation, over-diuresis with low potassium, a sedative and stopping lactulose.',
      points: [
        '[[cond.hepatic-encephalopathy|Hepatic encephalopathy]] is a clinical diagnosis in a patient with liver disease: reversed sleep, slowness, confusion and [[find.asterixis|asterixis]], progressing to coma. An [[lab.ammonia|ammonia]] level neither proves it nor grades it.',
        'Rule out the mimics: low glucose, head injury, intoxication or withdrawal, stroke and other infections.',
        'Always look for the trigger: infection (sample the ascites), gastrointestinal bleeding, constipation, dehydration and electrolyte loss, kidney injury, sedatives and opioids, and missed lactulose.',
        '[[drug.lactulose|Lactulose]] is first-line treatment and prevention, adjusted to two or three soft stools a day.',
        'A falling conscious level is an airway problem first. Nothing goes into the mouth of a patient who cannot protect the airway.',
      ],
      pitfalls: [
        'Labelling a confused patient with liver disease as intoxicated.',
        'Sedating the agitated patient.',
        'Skipping the diagnostic ascitic tap because the abdomen is not very tender or the INR is raised.',
        'Restricting protein, or giving so much lactulose that the patient becomes dehydrated.',
      ],
    },
    refs: ['cond.hepatic-encephalopathy', 'cond.cirrhosis', 'find.asterixis', 'drug.lactulose', 'lab.ammonia', 'cond.spontaneous-bacterial-peritonitis', 'proc.paracentesis', 'lab.ascitic-fluid-analysis', 'find.ascites', 'proc.glasgow-coma-scale', 'proc.endotracheal-intubation', 'cond.hypokalemia'],
    sources: ['src.hepatic-encephalopathy-2014', 'src.ascites-aasld-2021', 'src.openstax-ap2e'],
    review: 'draft',
  },
  // ───────────────────────── 9. Clostridioides difficile infection on a ward ─────────────────────────
  {
    id: 'digestive.case.c-difficile-ward',
    system: 'digestive',
    title: 'Profuse diarrhea after antibiotics',
    teaser: 'A 78-year-old on a four-bed bay who has needed the commode six times since midnight',
    setting: 'ward',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '78-year-old woman, a retired seamstress, on day six of a hospital stay for [[cond.pneumonia|pneumonia]], which is improving.',
      'History: high blood pressure, osteoarthritis, heartburn. She lives alone and was independent before admission.',
      'Medicines: a broad-spectrum intravenous antibiotic since admission, a [[drug.proton-pump-inhibitors|proton pump inhibitor]] started years ago, a [[drug.thiazide-diuretics|thiazide diuretic]] for blood pressure.',
      'Allergies: none known.',
      'This episode: watery, foul-smelling stools since yesterday evening, with cramping lower abdominal pain. No blood.',
    ],
    stages: [
      {
        id: 'isolation',
        situation: [
          'She shares a bay and a toilet with three other patients. She has had six watery stools in eight hours and did not reach the toilet in time twice.',
          'She is embarrassed and apologetic. Her abdomen is soft with mild lower tenderness.',
          'The alcohol hand gel dispenser is at the foot of the bed.',
        ],
        vitals: { hr: 98, bp: '112/64', rr: 18, spo2: 95, on: 'room air', temp: 37.9, gcs: 15 },
        question: 'What do you do first?',
        options: [
          {
            text: 'Give an antidiarrheal such as loperamide so that she can rest and the bay stays clean',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Slowing the bowel in a possible toxin-producing infection keeps the toxin in contact with the colon, and antimotility drugs are generally avoided until [[cond.c-difficile-infection|C. difficile infection]] is excluded. It also hides the stool frequency that is used to follow her progress.',
          },
          {
            text: 'Move her to a single room with her own toilet or commode, use gloves and a gown for contact, wash hands with soap and water, send a stool sample for C. difficile testing and tell the medical team',
            quality: 'best',
            feedback: 'New watery diarrhea in hospital after antibiotics is C. difficile infection until shown otherwise. [[proc.isolation-precautions|Contact precautions]] start on suspicion, not on the result, because spores spread on hands and surfaces. Alcohol gel does not kill the spores, so [[proc.hand-hygiene|hands are washed with soap and water]] after contact. Only unformed stool is tested.',
          },
          {
            text: 'Send the stool sample and wait for the result before moving her, so that a side room is not wasted',
            quality: 'poor',
            feedback: 'The result may take many hours, during which she shares a toilet with three vulnerable patients. Isolating early and stepping down if the test is negative is the safer order.',
          },
          {
            text: 'Keep her in the bay with the curtains drawn, and clean your hands with alcohol gel before and after each contact',
            quality: 'poor',
            feedback: 'Curtains do not contain spores, a shared toilet spreads them, and alcohol gel does not remove them. This feels careful but protects nobody.',
          },
        ],
        after: 'She is moved to a single room with a commode and a sign for contact precautions. A stool sample goes to the laboratory.',
      },
      {
        id: 'fluids',
        situation: [
          'Morning bloods are back. She has passed three more stools and says she feels dizzy when she stands.',
          'Her tongue is dry. She has drunk about two cups of tea since yesterday.',
        ],
        vitals: { hr: 106, bp: '100/58', rr: 18, spo2: 95, on: 'room air', temp: 38.1, gcs: 15, other: ['Standing systolic pressure falls by about 20 mmHg', 'Urine dark, small volumes'] },
        results: [
          { id: 'lab.wbc-count', label: 'White cell count', value: '17.8 ×10⁹/L', note: 'was 9.4 two days ago' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.6 mg/dL', note: 'her usual value is 0.9 mg/dL' },
          { id: 'lab.potassium', label: 'Potassium', value: '3.0 mEq/L', note: 'low' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '18 mEq/L', note: 'low: bicarbonate is lost in the stool' },
          { id: 'lab.albumin', label: 'Albumin', value: '2.9 g/dL', note: 'low' },
          { id: 'lab.lactate', label: 'Lactate', value: '1.6 mmol/L' },
        ],
        question: 'What supportive care does she need?',
        options: [
          {
            text: 'Encourage her to drink more water and recheck the bloods tomorrow',
            quality: 'poor',
            feedback: 'She is already dizzy on standing with a rising creatinine, and plain water replaces neither sodium nor potassium. Her losses are outpacing what she can drink.',
          },
          {
            text: 'Offer [[drug.oral-rehydration-solution|oral rehydration solution]] and start a stool and [[proc.fluid-balance-monitoring|fluid balance]] chart, asking the doctor to review the results',
            quality: 'acceptable',
            feedback: 'Charting losses and using a solution that contains salts and glucose are both right, and this is good practice within nursing scope. With this degree of depletion and a potassium of 3.0 she also needs intravenous replacement, so the review is needed now.',
          },
          {
            text: 'Give intravenous [[drug.crystalloids|crystalloid]] guided by repeated assessment, replace [[drug.potassium-chloride|potassium]] per protocol and check magnesium, hold the thiazide, and chart stool and fluid balance',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Profuse diarrhea removes water, sodium, potassium and bicarbonate. She has [[find.hypovolemia|hypovolemia]] with [[cond.acute-kidney-injury|acute kidney injury]] and [[cond.hypokalemia|hypokalemia]], and the diuretic adds to all three. Low magnesium often travels with low potassium and makes it hard to correct. The white cell count and creatinine are also commonly used markers of severe C. difficile infection.',
          },
          {
            text: 'Restrict fluids and food to rest the bowel until the diarrhea stops',
            quality: 'harmful',
            feedback: 'The diarrhea is driven by toxin, not by what she drinks. Restricting intake deepens the dehydration and kidney injury without shortening the illness.',
          },
        ],
        after: 'Intravenous fluid and potassium are running and the thiazide is on hold. In the afternoon the laboratory reports the stool test as positive for toxin-producing C. difficile.',
      },
      {
        id: 'treatment',
        situation: [
          'The test is positive. Her chest is clear, she is off oxygen and her pneumonia has had six days of treatment.',
          'The intravenous antibiotic that she came in on is still prescribed, along with the proton pump inhibitor.',
        ],
        vitals: { hr: 100, bp: '108/62', rr: 18, spo2: 96, on: 'room air', temp: 38.0, gcs: 15 },
        question: 'How is the infection treated?',
        options: [
          {
            text: 'Add a second broad-spectrum intravenous antibiotic to cover the bowel as well as the chest',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Broad-spectrum antibiotics are what cleared the normal bowel bacteria and let C. difficile overgrow. More of them feeds the problem. The treatment is a specific drug that acts in the bowel.',
          },
          {
            text: 'Start the oral C. difficile antibiotic and continue everything else unchanged',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'The specific treatment is right. Leaving the original antibiotic running when it may no longer be needed makes cure less likely and recurrence more likely, so its review belongs in the same decision.',
          },
          {
            text: 'Wait to see whether the diarrhea settles on its own now that she is being rehydrated',
            quality: 'poor',
            feedback: 'She has fever, a high white cell count and kidney injury, which mark a significant infection, not a mild self-limiting one. Delay risks progression to a dilated, failing colon.',
          },
          {
            text: 'Stop the original antibiotic if the pneumonia no longer needs it, start an oral antibiotic that targets C. difficile (fidaxomicin or oral vancomycin, per local guideline), and review whether the proton pump inhibitor is still needed',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Stopping the antibiotic that caused the problem, whenever that is safe, is the first step ([[proc.antimicrobial-stewardship|stewardship]]). The treatment drugs are given by mouth because they must reach the colon; vancomycin given into a vein does not. Acid-suppressing drugs are associated with this infection, so one without a clear reason is reviewed.',
          },
        ],
        after: 'The original antibiotic is stopped and oral treatment starts. Two days later you are asked to see her because "the diarrhea has stopped but she looks worse".',
      },
      {
        id: 'fulminant',
        situation: [
          'She has passed no stool for 14 hours. Her abdomen is now swollen and drum-like, tender all over, with very few bowel sounds.',
          'She is clammy, breathing fast and too tired to talk much.',
          'The handover note reads "diarrhea resolving".',
        ],
        vitals: { hr: 126, bp: '86/48', rr: 26, spo2: 93, on: 'room air', temp: 38.7, gcs: 14 },
        results: [
          { id: 'lab.wbc-count', label: 'White cell count', value: '32.5 ×10⁹/L' },
          { id: 'lab.lactate', label: 'Lactate', value: '3.6 mmol/L', note: 'raised' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '2.2 mg/dL' },
        ],
        question: 'What is happening, and what do you do?',
        options: [
          {
            text: 'Recognise fulminant colitis: call the senior clinician, the surgical team and critical care now, give fluid, keep her nil by mouth and arrange urgent abdominal imaging',
            quality: 'best',
            feedback: 'Fewer stools with a swollen, silent abdomen, low blood pressure and a climbing white cell count mean the colon has stopped moving ([[cond.paralytic-ileus|ileus]]) and may be dilating, a state called toxic megacolon. It can [[cond.gi-perforation|perforate]]. This is fulminant disease: treatment is escalated by specialists, and surgeons are involved early because some patients need the colon removed.',
          },
          {
            text: 'Give a [[drug.laxatives|laxative]] because she has become constipated',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'This is not constipation. Stimulating a dilated, inflamed colon risks perforation. The absence of stool here is a danger sign.',
          },
          {
            text: 'Record that the diarrhea has resolved and continue the current plan',
            quality: 'harmful',
            feedback: 'Stool frequency is only reassuring when the patient is also getting better. Here every other sign is worse, and leaving the plan unchanged allows [[cond.septic-shock|shock]] and perforation to develop.',
          },
          {
            text: 'Give a fluid bolus, repeat the observations in 30 minutes and call the doctor if she is no better',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'Fluid is needed, but this is not a wait-and-see situation. A blood pressure of 86/48 with a distended abdomen needs senior, surgical and critical care review at once; half an hour is too long.',
          },
        ],
        after: 'Imaging shows a dilated colon without perforation. She is moved to intensive care, her treatment is escalated by the infection and surgical teams, and over a week she slowly recovers without surgery.',
      },
      {
        id: 'discharge',
        situation: [
          'Two weeks later she is back on the ward, eating, with one formed stool a day for the past four days.',
          'A student asks whether a stool test should be sent to prove she is cured before the precautions come off and she goes home.',
        ],
        vitals: { hr: 80, bp: '124/70', rr: 16, spo2: 96, on: 'room air', temp: 36.7, gcs: 15 },
        question: 'What is the right approach now?',
        options: [
          {
            text: 'Send a repeat stool test and keep her in isolation until it is negative',
            quality: 'poor',
            feedback: 'The test can stay positive for weeks after recovery because people continue to carry the organism. A "test of cure" is not recommended; recovery is judged by the stools.',
          },
          {
            text: 'Lift the precautions and discharge her without further explanation, since her stools are formed',
            quality: 'acceptable',
            feedback: 'Ending precautions on clinical recovery is correct. What is missing is the teaching that protects her: the risk of recurrence, what to do if diarrhea returns, and telling future prescribers.',
          },
          {
            text: 'Give her a supply of the bowel antibiotic to take whenever her stools are loose',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'Self-treatment hides a recurrence that needs assessment and a planned regimen. Loose stools after this illness should prompt a review, not an unsupervised course.',
          },
          {
            text: 'Do not retest; end precautions by local policy once she has been free of diarrhea for the required time (commonly at least 48 hours), have the room cleaned with a spore-killing agent, and teach her about recurrence and future antibiotics',
            quality: 'best',
            feedback: 'Cure is clinical. The room is cleaned with a product that kills spores. Recurrence is common in the weeks after treatment, so she is told to report new diarrhea promptly and to tell any prescriber about this infection before taking antibiotics. At home, hand washing with soap and water after using the toilet protects others.',
          },
        ],
        after: 'She goes home with written advice and a note to her family doctor about the infection, the stopped thiazide and the reviewed acid suppression.',
      },
    ],
    debrief: {
      diagnosis: 'Hospital-onset Clostridioides difficile infection after broad-spectrum antibiotics, progressing to fulminant colitis and recovering with escalated treatment.',
      points: [
        'New [[find.diarrhea|diarrhea]] in a patient who has had antibiotics is [[cond.c-difficile-infection|C. difficile infection]] until excluded. Test unformed stool only ([[lab.stool-testing|stool testing]]).',
        'Isolate on suspicion: single room, own toilet, gloves and gown, and hand washing with soap and water, because alcohol gel does not kill spores.',
        'Replace water, sodium, potassium and bicarbonate, and stop drugs that worsen depletion.',
        'Stop the causative antibiotic when safe, and treat with a specific oral antibiotic. Avoid antimotility drugs.',
        'A rising white cell count and creatinine mark severe disease; low blood pressure, ileus or a dilated colon mark fulminant disease and need surgical and critical care input.',
        'Do not test for cure. Warn about recurrence.',
      ],
      pitfalls: [
        'Waiting for the test result before isolating.',
        'Relying on alcohol hand gel.',
        'Reading "fewer stools" as improvement when the abdomen is distending.',
        'Continuing an antibiotic or acid-suppressing drug that is no longer needed.',
      ],
    },
    refs: ['cond.c-difficile-infection', 'proc.isolation-precautions', 'proc.hand-hygiene', 'lab.stool-testing', 'find.diarrhea', 'cond.hypokalemia', 'drug.potassium-chloride', 'drug.oral-rehydration-solution', 'proc.antimicrobial-stewardship', 'cond.acute-kidney-injury', 'cond.healthcare-associated-infection', 'phys.intestinal-fluid-transport'],
    sources: ['src.cdiff-idsa-2021', 'src.openstax-ap2e'],
    review: 'draft',
  },
  // ───────────────────────── 10. Inflammatory bowel disease flare ─────────────────────────
  {
    id: 'digestive.case.ibd-flare-clinic',
    system: 'digestive',
    title: 'Bloody diarrhea and weight loss in a young adult',
    teaser: 'A 24-year-old who has been getting up at night to pass blood for six weeks',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '24-year-old man, an apprentice electrician, attending a primary care clinic.',
      'History: previously well. He stopped smoking three months ago. An aunt has Crohn disease.',
      'Medicines: ibuprofen most days for the past month for aching knees and ankles. No recent antibiotics.',
      'Allergies: none known. No recent travel and nobody at home is unwell.',
      'This episode: six weeks of loose stools mixed with blood and mucus, now five or six a day, with urgency. He wakes at night to go. His trousers are loose.',
    ],
    stages: [
      {
        id: 'first-visit',
        situation: [
          'He looks pale and tired but comfortable. He says, "I thought it was piles, but it is not stopping."',
          'His abdomen is soft with mild tenderness in the lower left. There are no masses. Inspection of the anus shows no fissure or prolapsed hemorrhoid.',
          'He has lost 5 kg (11 lb) since his last recorded weight.',
        ],
        vitals: { hr: 86, bp: '118/72', rr: 14, spo2: 99, on: 'room air', temp: 37.3, gcs: 15, other: ['Weight down 5 kg in six weeks'] },
        question: 'How do you read this history, and what do you arrange?',
        options: [
          {
            text: 'Explain that this needs investigation: send a [[panel.cbc|blood count]], [[lab.crp|C-reactive protein]], [[panel.cmp|chemistry]] and iron tests, and [[lab.stool-testing|stool tests]] for infection (including C. difficile) and for an inflammation marker, and see him again within days',
            quality: 'best',
            feedback: 'Bloody [[find.diarrhea|diarrhea]] lasting more than about four weeks, waking him at night, with [[find.weight-change|weight loss]], is not an ordinary infection or hemorrhoids. [[cond.inflammatory-bowel-disease|Inflammatory bowel disease]] often starts at this age. Infection is still excluded first, and a stool marker of bowel inflammation (fecal calprotectin) helps tell inflammation from a functional bowel disorder.',
          },
          {
            text: 'Diagnose hemorrhoids, prescribe a cream and advise more fiber',
            quality: 'poor',
            feedback: 'Hemorrhoids bleed bright red blood onto the paper or the pan with a formed stool. They do not cause diarrhea, mucus, night-time stools or weight loss, and none were seen. Anchoring on the patient’s own guess delays the diagnosis.',
          },
          {
            text: 'Treat as [[cond.gastroenteritis|gastroenteritis]]: advise fluids and review only if he is no better in a month',
            quality: 'poor',
            feedback: 'Infectious diarrhea usually settles within days to a couple of weeks. Six weeks with blood and weight loss has already outlasted that, and another month without tests lets him become more anemic and malnourished.',
          },
          {
            text: 'Recommend loperamide for the stool frequency and continue the ibuprofen for his joints',
            quality: 'harmful',
            feedback: 'Antidiarrheal drugs can precipitate dangerous dilation of an inflamed colon, and [[drug.nsaids|NSAIDs]] can worsen bowel inflammation and bleeding. Both treat symptoms while hiding the disease.',
          },
        ],
        after: 'Blood and stool tests are sent. He is advised to stop the ibuprofen and use acetaminophen for joint pain, and to return in four days or sooner if worse.',
      },
      {
        id: 'results',
        situation: [
          'He returns for the results. His symptoms are the same: five or six bloody stools a day, eating a little less than usual.',
          'He asks, "So is it an infection?"',
        ],
        vitals: { hr: 84, bp: '116/70', rr: 14, spo2: 99, on: 'room air', temp: 37.2, gcs: 15 },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '10.9 g/dL', note: 'low' },
          { id: 'lab.mcv', label: 'Mean cell volume', value: '76 fL', note: 'small red cells' },
          { id: 'lab.ferritin', label: 'Ferritin', value: 'low-normal', note: 'can be falsely raised by inflammation' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '520 ×10⁹/L', note: 'raised: a reaction to inflammation' },
          { id: 'lab.crp', label: 'C-reactive protein', value: '48 mg/L', note: 'raised' },
          { id: 'lab.albumin', label: 'Albumin', value: '3.2 g/dL', note: 'low' },
          { id: 'lab.stool-testing', label: 'Stool culture and C. difficile test', value: 'negative' },
          { id: 'lab.stool-testing', label: 'Fecal calprotectin', value: 'markedly raised' },
        ],
        question: 'What is the next step?',
        options: [
          {
            text: 'Prescribe a course of antibiotics in case the cultures missed an infection',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'The stool tests are negative and the picture is of chronic inflammation. Antibiotics will not treat it, add the risk of [[cond.c-difficile-infection|C. difficile infection]] and delay the test that gives the answer.',
          },
          {
            text: 'Make a routine gastroenterology referral and see him again in six weeks',
            quality: 'acceptable',
            feedback: 'Referral is the right direction. The urgency is wrong for a patient with daily bleeding, anemia, weight loss and raised inflammatory markers; he should be seen and scoped soon, with clear advice on when to come back earlier.',
          },
          {
            text: 'Refer urgently to gastroenterology for [[proc.colonoscopy|colonoscopy]] with biopsies, explain the likely diagnosis, and give clear instructions on when to seek same-day care',
            quality: 'best',
            feedback: 'Negative infection tests with raised inflammatory markers, [[find.anemia|anemia]] with small red cells and a raised stool inflammation marker point strongly to inflammatory bowel disease. The diagnosis, and the distinction between ulcerative colitis and Crohn disease, comes from seeing the bowel lining and taking biopsies. He is told to return the same day for more than about six bloody stools a day, fever, a racing heart, faintness or worsening abdominal pain.',
          },
          {
            text: 'Start a long course of oral corticosteroids yourself and cancel the referral if he improves',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Steroids may ease symptoms, but without a tissue diagnosis, a plan to stop them or specialist follow-up he is exposed to their harms and left with an unnamed disease. Corticosteroids settle flares; they are not long-term treatment.',
          },
        ],
        after: 'An urgent referral is sent and a colonoscopy is booked for the following week. Five days later he comes back without an appointment.',
      },
      {
        id: 'severe-flare',
        situation: [
          'He looks unwell and pale. He has passed nine bloody stools in the last 24 hours and felt faint on the stairs this morning.',
          'His lower abdomen is tender but soft, and not distended. He has eaten almost nothing for two days.',
        ],
        vitals: { hr: 108, bp: '104/62', rr: 18, spo2: 98, on: 'room air', temp: 38.0, gcs: 15, other: ['Nine bloody stools in 24 hours', 'Light-headed on standing'] },
        question: 'Where should he be cared for now?',
        options: [
          {
            text: 'Give [[drug.oral-rehydration-solution|oral rehydration solution]] to take home and see him again tomorrow morning',
            quality: 'poor',
            feedback: 'Rehydration is needed, but frequent bloody stools with fever and a fast heart rate signal a severe attack that can worsen within hours. He needs hospital assessment, blood tests and specialist treatment today.',
          },
          {
            text: 'Arrange same-day hospital admission under gastroenterology, and call ahead with the history and results',
            quality: 'best',
            feedback: 'Six or more bloody stools a day together with signs of systemic illness (fever, fast heart rate, anemia or raised inflammatory markers) is the widely used definition of an acute severe attack of colitis, which is treated in hospital. Handing over the negative stool tests and the pending colonoscopy saves time.',
          },
          {
            text: 'Telephone the endoscopy unit to bring the colonoscopy forward by a few days and send him home to wait',
            quality: 'poor',
            feedback: 'The priority has changed from making the diagnosis to treating a severe attack. A full colonoscopy with bowel preparation is also riskier in severely inflamed bowel; in hospital a limited examination without preparation is usually done instead.',
          },
          {
            text: 'Prescribe an opioid painkiller and loperamide so that he can rest at home',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Opioids and antidiarrheal drugs slow the colon, and in severe colitis that can precipitate toxic megacolon, a dilated colon at risk of [[cond.gi-perforation|perforation]]. They also mask the signs used to judge whether he is getting worse.',
          },
        ],
        after: 'He is admitted the same afternoon. You follow him to the hospital admission unit.',
      },
      {
        id: 'admission',
        situation: [
          'On the admission unit he has an intravenous line and has passed two more bloody stools. His abdomen remains soft.',
          'The admitting doctor is writing the first orders and asks what you would include.',
        ],
        vitals: { hr: 106, bp: '106/64', rr: 18, spo2: 98, on: 'room air', temp: 38.1, gcs: 15 },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '9.6 g/dL', note: 'down from 10.9 g/dL' },
          { id: 'lab.crp', label: 'C-reactive protein', value: '112 mg/L' },
          { id: 'lab.albumin', label: 'Albumin', value: '2.8 g/dL' },
          { id: 'lab.potassium', label: 'Potassium', value: '3.2 mEq/L', note: 'low' },
        ],
        question: 'Which set of orders is right?',
        options: [
          {
            text: 'Fluid and electrolytes, but no blood-clot prevention because he is bleeding from the bowel',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'This is a common and understandable mistake. Active inflammatory bowel disease raises the risk of clots in the leg and lung veins considerably, and rectal bleeding from colitis is not usually a reason to withhold preventive anticoagulation.',
          },
          {
            text: 'Full bowel preparation tonight and a complete colonoscopy first thing tomorrow',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Bowel preparation and a full colonoscopy in acutely, severely inflamed colon carry a risk of dilation and perforation. A gentle, limited look at the lower bowel without preparation gives the biopsies that are needed.',
          },
          {
            text: 'Intravenous fluid and potassium replacement, repeat stool tests for infection, an abdominal radiograph, intravenous [[drug.systemic-corticosteroids|corticosteroids]] directed by gastroenterology, [[proc.vte-prophylaxis|blood-clot prevention]], a stool chart and early surgical awareness',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Intravenous corticosteroids are the first treatment for an acute severe attack. Infection is re-checked because it can trigger or mimic a flare. The radiograph looks for a dilated colon. The stool chart, heart rate and CRP over the next three days show whether steroids are working; if not, specialists move to rescue medical therapy or surgery, which is why surgeons know about him from the start.',
          },
          {
            text: 'Intravenous fluid and potassium tonight, with everything else left for the gastroenterology round in the morning',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'Correcting fluid and potassium is right and safe. Delaying steroids, clot prevention and the radiograph until morning loses half a day in an illness where the response at day three guides major decisions; a telephone call to the specialist tonight is better.',
          },
        ],
        after: 'Treatment starts that evening. A limited examination of the lower bowel the next day shows continuous inflammation starting at the rectum, and biopsies support ulcerative colitis.',
      },
      {
        id: 'going-home',
        situation: [
          'Day six. He is passing two stools a day with no visible blood, his temperature and heart rate are normal and he is eating.',
          'He is changing to tablets and going home. He asks, "Once these steroids finish, am I cured?"',
        ],
        vitals: { hr: 76, bp: '118/70', rr: 14, spo2: 99, on: 'room air', temp: 36.8, gcs: 15 },
        question: 'What should he understand before he leaves?',
        options: [
          {
            text: 'That the tablets can stop as soon as he feels well, and he need only come back if the bleeding returns',
            quality: 'poor',
            feedback: 'Stopping steroids suddenly after a course is unsafe, and stopping all treatment when well is the commonest route to a relapse. Feeling well is the result of treatment, not proof that it is no longer needed.',
          },
          {
            text: 'That ibuprofen is fine for his joint aches as long as he takes it with food',
            quality: 'poor',
            feedback: 'NSAIDs can trigger flares whether or not they are taken with food. Joint pain can be part of the bowel disease itself and often improves as the bowel settles; he should mention it to the specialist team.',
          },
          {
            text: 'That this is a long-term condition: steroids are tapered off as directed, a maintenance medicine keeps it quiet, the specialist team follows him, and he has a written plan for flares',
            quality: 'best',
            feedback: 'Ulcerative colitis relapses and remits. Steroids settle a flare but are not used long term because of their harms; maintenance medicines chosen by the specialist team keep the bowel quiet. His [[cond.iron-deficiency-anemia|iron deficiency]] is treated, and because long-standing colitis raises the risk of [[cond.colorectal-cancer|colorectal cancer]], surveillance colonoscopy is planned in later years.',
          },
          {
            text: 'That the gastroenterology clinic will see him in a few weeks and explain everything then',
            quality: 'acceptable',
            feedback: 'Follow-up is essential, and the detail does belong with the specialist team. He still needs the essentials today: do not stop the medicines, avoid NSAIDs, and whom to call if the stools or bleeding increase.',
          },
        ],
        after: 'He goes home with a steroid taper, a maintenance medicine, iron replacement, a helpline number and a clinic date.',
      },
    ],
    debrief: {
      diagnosis: 'New ulcerative colitis (a form of inflammatory bowel disease) presenting with chronic bloody diarrhea, then an acute severe attack treated in hospital.',
      points: [
        'Bloody diarrhea for more than about four weeks, night-time stools, urgency and weight loss in a young adult suggest [[cond.inflammatory-bowel-disease|inflammatory bowel disease]], not infection or hemorrhoids.',
        'Exclude infection, including C. difficile, at presentation and again at each flare.',
        'Anemia, low albumin, raised CRP and platelets and a raised stool inflammation marker support the diagnosis; [[proc.colonoscopy|endoscopy]] with biopsies confirms it.',
        'Frequent bloody stools with fever, a fast heart rate, anemia or raised inflammatory markers define an acute severe attack: admit the same day.',
        'In hospital: fluids and electrolytes, intravenous corticosteroids, blood-clot prevention, a check for colonic dilation and early surgical involvement.',
        'Avoid NSAIDs, opioids and antidiarrheal drugs during a flare.',
      ],
      pitfalls: [
        'Accepting "piles" or "a stomach bug" for weeks of bloody diarrhea.',
        'Withholding clot prevention because of rectal bleeding.',
        'Full bowel preparation and colonoscopy during a severe attack.',
        'Treating steroids as a long-term therapy, or stopping all treatment once well.',
      ],
    },
    refs: ['cond.inflammatory-bowel-disease', 'find.diarrhea', 'find.hematochezia', 'lab.stool-testing', 'lab.crp', 'lab.hemoglobin', 'proc.colonoscopy', 'drug.systemic-corticosteroids', 'proc.vte-prophylaxis', 'cond.iron-deficiency-anemia', 'cond.colorectal-cancer', 'drug.nsaids', 'anat.large-intestine'],
    sources: ['src.openstax-ap2e', 'src.cdiff-idsa-2021', 'src.iron-deficiency-bsg-2021'],
    review: 'draft',
  },
];

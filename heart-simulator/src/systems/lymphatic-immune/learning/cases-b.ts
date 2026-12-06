import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Lymphatic and immune cases, part B (plan cases 6–10). Patients are synthetic and every value is a teaching value.
 * No antibiotic, antimalarial or antiretroviral choices or doses are given: those follow local protocol, the drug
 * label and specialist advice. `scope` is typical only and varies by jurisdiction, credential and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PRESCRIBER: PlatformRole[] = ['er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const BLOOD_SAMPLING: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 6. Fever after splenectomy ─────────────────────────
  {
    id: 'lymphatic-immune.case.asplenic-fever',
    system: 'lymphatic-immune',
    title: 'Fever in a patient whose spleen was removed',
    teaser: 'A 38-year-old with shivers and aching muscles that started this morning',
    setting: 'emergency department',
    roles: ['general', 'nursing-student', 'medical-student', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '38-year-old man, a delivery driver, who walked into the emergency department with his partner.',
      'History: [[proc.splenectomy|splenectomy]] six years ago after a [[cond.splenic-injury|splenic injury]] in a motorbike crash. Otherwise well.',
      'Vaccines: he remembers "some injections" in hospital after the operation and none since. He was given a card about his missing spleen but does not carry it.',
      'Medicines: none regularly. Allergies: none known.',
      'This episode: [[find.rigors|shaking chills]], aching muscles and a headache since about 6 hours ago. He thinks it is the flu that is going around at work.',
    ],
    stages: [
      {
        id: 'triage',
        situation: [
          'At the triage desk he is pale and shivering under his jacket, but he talks in full sentences and walks unaided.',
          'He mentions the missing spleen only when asked about past operations. He has no cough, no rash and no neck stiffness.',
          'The waiting room is busy and the triage system would place a febrile adult with these observations in a middle category.',
        ],
        vitals: { hr: 118, bp: '108/68', rr: 22, spo2: 97, on: 'room air', temp: 39.4, gcs: 15, other: ['Capillary refill 3 seconds', 'Alert, a little slow to answer'] },
        question: 'What is your priority at triage?',
        options: [
          {
            text: 'Give him paracetamol (acetaminophen) for the fever, place him back in the waiting room and repeat his observations in an hour',
            quality: 'poor',
            feedback: 'He looks well enough to wait only if the spleen is ignored. In [[cond.asplenia|asplenia]] a fever can be the first sign of an infection that progresses to shock within hours. An antipyretic also makes the next set of observations look falsely reassuring.',
          },
          {
            text: 'Treat fever without a spleen as an emergency: move him to a monitored bed now, run the [[proc.sepsis-screening|sepsis screen]] and get a clinician to see him straight away',
            quality: 'best',
            feedback: 'Fever in a person without a functioning spleen is treated as possible [[cond.sepsis|sepsis]] until proven otherwise, whatever the triage score says. His fast heart rate, borderline blood pressure, fast breathing and slowed answers already point that way. Up-triaging costs little; waiting can cost his life.',
          },
          {
            text: 'Swab him for [[cond.influenza|influenza]] and keep him in the waiting room until the result is back, since flu is circulating',
            quality: 'poor',
            feedback: 'Influenza may be circulating, and a positive swab does not exclude a bacterial infection, which can also follow flu. In his case the test result should not decide how fast he is seen. The spleen history is what changes the urgency.',
          },
          {
            text: 'Put him in a side room with a mask on, record a full set of observations and ask the nurse in charge to prioritize him for the next free clinician',
            quality: 'acceptable',
            feedback: 'Isolation precautions while a respiratory virus is possible are reasonable, and asking for priority is right. But "the next free clinician" may still mean a delay. Say the words "fever, no spleen, possible sepsis" so that he is seen now.',
          },
        ],
        after: 'He is moved to a monitored bed in the acute area. A clinician arrives within minutes and a cannula goes in.',
      },
      {
        id: 'first-hour',
        situation: [
          'The examination finds no obvious source: chest clear, abdomen soft, urine clear, skin intact, no stiff neck. His partner says he "went quiet" in the car.',
          'Blood tests are being sent. The department has a sepsis pathway for patients who are at high risk.',
        ],
        vitals: { hr: 124, bp: '102/62', rr: 24, spo2: 96, on: 'room air', temp: 39.6, gcs: 15 },
        question: 'What comes next?',
        options: [
          {
            text: 'Wait for the [[panel.cbc|blood count]], [[lab.crp|CRP]] and [[lab.procalcitonin|procalcitonin]] to see whether this is really bacterial before giving antibiotics',
            quality: 'poor',
            feedback: 'In the first hours of an overwhelming infection, markers can still be near normal, and a normal result would not change the plan. The delay is the danger: antibiotics are the treatment that changes the course in [[cond.asplenia|asplenia]].',
          },
          {
            text: 'Hold antibiotics until a source is found on a [[proc.chest-radiography|chest radiograph]], [[lab.urinalysis|urinalysis]] and possibly imaging, so that the right drug can be chosen',
            quality: 'harmful',
            feedback: 'Overwhelming infection after splenectomy often has no visible source; organisms multiply in the blood. Searching for a focus before treating delays the one intervention known to matter. Investigations go on after the first dose.',
          },
          {
            text: 'Take [[lab.blood-culture|blood cultures]] and a [[lab.lactate|lactate]] now, then give intravenous broad-spectrum antibiotics at once per the local pathway for asplenic patients, without waiting for other results',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Cultures first, because they identify the organism and its sensitivities, but they must not hold up the antibiotic by more than a few minutes. Local pathways choose a regimen that covers encapsulated bacteria such as pneumococcus. A lactate grades how sick he is. This is the core of the [[proc.sepsis-bundle|sepsis bundle]].',
          },
          {
            text: 'Give the first antibiotic dose immediately, before cultures, because the cultures will take a few minutes to organize',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'If cultures would cause a real delay, giving the antibiotic first is the right trade. Here they can be drawn through the cannula that has just gone in, so taking them first costs only moments and keeps the chance of identifying the organism.',
          },
        ],
        after: 'Two sets of blood cultures are taken and the first antibiotic dose runs within the hour of arrival. A lactate is sent.',
      },
      {
        id: 'shock',
        situation: [
          'Forty minutes later he is drowsy and his hands and feet are cold and mottled.',
          'Small purple spots that do not fade when pressed have appeared on his legs and trunk ([[find.petechiae-and-purpura|petechiae and purpura]]).',
          'Results are back.',
        ],
        vitals: { hr: 136, bp: '82/46', rr: 30, spo2: 94, on: 'room air', temp: 39.1, gcs: 14 },
        results: [
          { id: 'lab.lactate', label: 'Lactate', value: '5.1 mmol/L', note: 'raised: poor tissue perfusion' },
          { id: 'lab.platelet-count', label: 'Platelets', value: '62 × 10⁹/L', note: 'low and falling' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.9 mg/dL', note: 'raised: kidneys underperfused' },
          { label: 'Coagulation screen', value: 'sent', note: 'pending' },
        ],
        question: 'He is in shock. What do you do?',
        options: [
          {
            text: 'Recognize [[cond.septic-shock|septic shock]]: give intravenous fluid boluses per protocol with reassessment after each, give oxygen, call critical care now, and plan a vasopressor such as [[norepinephrine]] if the blood pressure does not respond',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Low blood pressure, a lactate of 5.1 mmol/L and new drowsiness point to septic shock (formally, needing a vasopressor to hold a mean arterial pressure of 65 mmHg with a lactate above 2 mmol/L despite adequate fluid). Fluids restore circulating volume; a vasopressor is the next step when they do not restore pressure, and critical care is needed for both. The purpuric rash and falling platelets suggest [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]], so the coagulation results matter.',
          },
          {
            text: 'Recheck the blood pressure manually and on the other arm before acting, in case the cuff reading is wrong',
            quality: 'poor',
            feedback: 'A quick manual check is fine, but it should not delay treatment. Drowsiness, mottling and a raised lactate already confirm poor perfusion whatever the cuff says.',
          },
          {
            text: 'Give a second antipyretic to bring the temperature down, as the fever is driving his heart rate',
            quality: 'harmful',
            feedback: 'Fever adds a little to the heart rate, but the problem is circulatory failure from the infection. Treating the number delays fluids, vasopressors and critical care, and gives a false sense that he is improving.',
          },
          {
            text: 'Give fluid boluses and recheck in 30 minutes before involving critical care, as the first antibiotic dose is already in',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Fluids and reassessment are right. The weakness is the timing of the call: overwhelming post-splenectomy infection can progress very fast, and critical care teams would rather come early to a patient who then improves.',
          },
        ],
        after: 'Fluids run in while critical care comes to the bedside. His pressure stays low, a vasopressor is started through a newly placed central line, and he is moved to intensive care.',
      },
      {
        id: 'prevention',
        situation: [
          'Five days later he is back on the ward. The blood cultures grew pneumococcus (Streptococcus pneumoniae), sensitive to the antibiotic he received.',
          'He asks: "Why did this happen to me, and how do I stop it happening again?"',
        ],
        vitals: { hr: 84, bp: '124/76', rr: 16, spo2: 98, on: 'room air', temp: 36.8, gcs: 15 },
        question: 'What should his plan before discharge include?',
        options: [
          {
            text: 'Reassure him that this was bad luck and that, now he has had pneumococcus, he is immune to it',
            quality: 'harmful',
            feedback: 'There are many pneumococcal types and one infection does not protect against the rest, or against meningococcus and other encapsulated bacteria. False reassurance leaves him unprotected and less likely to act on the next fever.',
          },
          {
            text: 'Check and complete his vaccinations, arrange a rescue antibiotic supply or a clear plan for urgent care with any fever, give him a medical alert card or bracelet, and teach him the risks from travel and animal bites',
            quality: 'best',
            feedback: 'Without a spleen he clears encapsulated bacteria poorly for life. [[proc.vaccination|Vaccination]] against pneumococcus, meningococcus and Haemophilus influenzae type b (schedules per national guidance) lowers the risk; seasonal [[cond.influenza|influenza]] vaccine helps too. Many guidelines advise a standby antibiotic and urgent review for any fever, plus advice on [[cond.malaria|malaria]] when traveling and on dog bites.',
          },
          {
            text: 'Arrange his vaccines through his primary care doctor after discharge and give him a leaflet',
            quality: 'acceptable',
            feedback: 'Vaccines are part of the answer, and primary care can complete the schedule. But a leaflet alone may not get across the most important message: any fever means urgent medical review, and telling every clinician that he has no spleen.',
          },
          {
            text: 'Start him on lifelong daily antibiotics and tell him vaccines are not needed while he takes them',
            quality: 'poor',
            feedback: 'Long-term preventive antibiotics are used in some groups (often children, or after an episode like this, per specialist advice), but they do not replace vaccination and adherence is often poor. Breakthrough infection still happens.',
          },
        ],
        after: 'He leaves with a vaccine plan, a written fever plan and an alert card, and his partner knows the plan too.',
      },
    ],
    debrief: {
      diagnosis: 'Overwhelming post-splenectomy infection with pneumococcus, progressing to [[cond.septic-shock|septic shock]] with features of [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]], in a man with [[cond.asplenia|asplenia]] after trauma.',
      points: [
        'The [[anat.spleen|spleen]] filters blood-borne bacteria and makes antibodies to their capsules; without it, encapsulated bacteria can multiply quickly in the blood.',
        'Fever in a person without a functioning spleen is an emergency even when the first observations look moderate: up-triage and say why.',
        'Take [[lab.blood-culture|blood cultures]] fast, then give intravenous antibiotics without waiting for a source or for markers; this is not the time to look for a focus first.',
        'Deterioration can be rapid: purpura, falling platelets and a raised [[lab.lactate|lactate]] mean shock and possible coagulopathy, which needs critical care.',
        'Prevention is part of treatment: [[proc.vaccination|vaccines]], a fever plan or standby antibiotic, an alert card, and travel and animal-bite advice.',
      ],
      pitfalls: [
        'Not asking about past operations, so the missing spleen is never mentioned.',
        'Blaming a circulating virus and leaving a high-risk patient in the waiting room.',
        'Delaying antibiotics for inflammatory markers or imaging.',
        'Discharging without checking vaccines or explaining the lifelong fever plan.',
      ],
    },
    refs: [
      'cond.asplenia', 'proc.splenectomy', 'anat.spleen', 'cond.sepsis', 'cond.septic-shock', 'cond.disseminated-intravascular-coagulation',
      'proc.sepsis-screening', 'proc.sepsis-bundle', 'lab.blood-culture', 'lab.lactate', 'norepinephrine', 'proc.vaccination', 'drug.vaccines',
      'drug.antibiotic-classes', 'find.petechiae-and-purpura', 'tool.sepsis-screening-trainer',
    ],
    sources: ['src.asplenia-nejm-2014', 'src.ssc-2021', 'src.sepsis3-2016', 'src.janeway-immunobiology'],
    review: 'draft',
  },

  // ───────────────────────── 7. Breathless transplant recipient ─────────────────────────
  {
    id: 'lymphatic-immune.case.immunocompromised-pneumonia',
    system: 'lymphatic-immune',
    title: 'Breathless transplant recipient with a dry cough',
    teaser: 'A 54-year-old who gets breathless walking to the bathroom',
    setting: 'emergency department',
    roles: ['medical-student', 'nursing-student', 'er-nurse', 'er-doctor', 'respiratory-therapist'],
    difficulty: 3,
    patient: [
      '54-year-old woman, a school administrator, referred by her transplant clinic.',
      'History: [[proc.kidney-transplant|kidney transplant]] five months ago for kidney failure from diabetes. Type 2 diabetes.',
      'Medicines: three [[drug.immunosuppressants|immunosuppressants]] (tacrolimus, mycophenolate and prednisone), insulin. She was prescribed a preventive antibiotic after the transplant but ran out about six weeks ago and did not get a refill.',
      'Allergies: none known.',
      'This episode: a dry cough and low-grade fevers for ten days, and breathlessness that is worse each day. Her grandson had a cold two weeks ago.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'Sitting still she looks comfortable and speaks in full sentences. When she walks ten meters to the bathroom she has to stop, and the nurse sees her saturation fall to 84%.',
          'Her chest sounds almost clear, with a few fine crackles at both bases. There is no leg swelling.',
          'A [[proc.chest-radiography|chest radiograph]] shows faint haziness in both lungs, which the junior doctor calls "probably normal".',
        ],
        vitals: { hr: 108, bp: '138/82', rr: 26, spo2: 92, on: 'room air', temp: 38.0, gcs: 15, other: ['Saturation 84% on walking'] },
        question: 'How do you approach her?',
        options: [
          {
            text: 'Give oxygen to a target saturation, keep her in a side room with respiratory precautions until viruses are excluded, think broadly about opportunistic as well as common infections, and call the transplant team now',
            quality: 'best',
            feedback: 'A transplant recipient on three immunosuppressants is at risk of [[find.opportunistic-infections|opportunistic infections]] as well as the usual ones. A near-normal examination with marked desaturation on effort is a classic warning in immunocompromised patients. [[proc.isolation-precautions|Isolation precautions]] protect other patients while respiratory viruses are tested, and the transplant team knows her drugs and risks best.',
          },
          {
            text: 'Treat as [[cond.pneumonia|community-acquired pneumonia]] with an oral antibiotic and discharge her, as she looks comfortable at rest and the radiograph is nearly normal',
            quality: 'harmful',
            feedback: 'Resting comfort and a subtle film are exactly how some opportunistic pneumonias present early. Her desaturation on walking shows a real gas-exchange problem, and a standard oral antibiotic would not treat several likely causes. She would deteriorate at home.',
          },
          {
            text: 'Give oxygen, start standard community pneumonia treatment in the department and refer her to the medical team for review in the morning',
            quality: 'acceptable',
            feedback: 'Oxygen and admission are right, and treating a common bacterial cause is reasonable. But the plan is too narrow and too slow: the differential in an immunocompromised host is wider, some tests are best taken before treatment, and the transplant team should hear today.',
          },
          {
            text: 'Put her breathlessness down to anxiety about her new kidney, as her chest sounds almost clear',
            quality: 'poor',
            feedback: 'A clear chest does not exclude serious lung disease, especially in immunocompromised patients. A saturation of 84% on walking is an objective finding, not anxiety.',
          },
        ],
        after: 'She is given oxygen by [[dev.nasal-cannula|nasal cannula]] in a side room. The transplant physician on call agrees to see her in the department.',
      },
      {
        id: 'tests',
        situation: [
          'With oxygen at 3 L/min her saturation is 95% at rest. The transplant physician asks for a plan of investigations and first treatment.',
          'She mentions that she ran out of her preventive antibiotic.',
        ],
        vitals: { hr: 104, bp: '134/80', rr: 24, spo2: 95, on: '3 L/min nasal cannula', temp: 38.2, gcs: 15 },
        results: [
          { id: 'lab.wbc-count', label: 'White cell count', value: '5.2 × 10⁹/L', note: 'not raised (immunosuppressed)' },
          { id: 'lab.ldh', label: 'LDH', value: 'raised', note: 'non-specific; raised in several lung infections' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.4 mg/dL', note: 'close to her post-transplant baseline' },
        ],
        question: 'Which plan fits best?',
        options: [
          {
            text: 'Stop all her immunosuppressants now, because they are the reason she has an infection',
            quality: 'harmful',
            feedback: 'Reducing immunosuppression is sometimes part of treating a severe infection, but stopping it abruptly risks [[cond.transplant-rejection|rejection]] of the new kidney, and stopping prednisone suddenly can cause adrenal crisis. Any change is decided with the transplant team.',
          },
          {
            text: 'Arrange [[proc.chest-ct|CT of the chest]] and samples for specific tests ([[lab.blood-culture|blood cultures]], respiratory virus [[lab.molecular-tests|molecular tests]], sputum or bronchoscopy samples for opportunistic organisms), and start empirical treatment agreed with the transplant and infectious diseases teams without waiting for every result',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'CT shows lung changes that the plain film misses. Targeted samples, ideally taken early, make a specific diagnosis possible; [[proc.bronchoscopy|bronchoscopy]] may be needed. Treatment starts on the most likely causes, which in someone who stopped preventive treatment include Pneumocystis, while results are awaited. Specialists choose the drugs because of interactions with her immunosuppressants.',
          },
          {
            text: 'Wait for the CT and bronchoscopy results before starting any treatment, so the cause is certain',
            quality: 'poor',
            feedback: 'A specific diagnosis matters, but bronchoscopy may take a day or more to arrange. She is already hypoxemic; empirical treatment can start once the key samples are taken, and be narrowed later.',
          },
          {
            text: 'Send blood cultures and a respiratory virus swab, start broad antibiotics for bacterial pneumonia and add other tests only if she fails to improve',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'These tests and treatments are reasonable first steps. In a transplant recipient who has stopped preventive treatment, waiting to fail first means losing days for an opportunistic infection. Broaden the plan from the start.',
          },
        ],
        after: 'CT shows widespread ground-glass haziness in both lungs. Samples are sent and treatment for Pneumocystis pneumonia and for common bacterial causes is started after discussion with the specialists.',
      },
      {
        id: 'worsening',
        situation: [
          'Overnight she becomes more breathless. She is using her neck muscles and can say only short phrases.',
          'She is alert and frightened.',
        ],
        vitals: { hr: 118, bp: '128/76', rr: 34, spo2: 87, on: '15 L/min non-rebreather mask', temp: 38.4, gcs: 15 },
        question: 'What do you do now?',
        options: [
          {
            text: 'Give a small dose of a sedative to settle her breathing and her fear',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Her fast breathing is compensation for failing gas exchange, not anxiety. A sedative can blunt her drive to breathe and tip her into respiratory arrest.',
          },
          {
            text: 'Increase the oxygen flow on the mask and recheck in an hour',
            quality: 'poor',
            feedback: 'She is already on high-concentration oxygen and still hypoxemic. More of the same without escalation delays the support and expertise she needs.',
          },
          {
            text: 'Call critical care now and escalate respiratory support, for example to [[dev.high-flow-nasal-cannula|high-flow nasal oxygen]], with preparation for intubation if she tires',
            quality: 'best',
            feedback: 'This is [[cond.hypoxemic-respiratory-failure|hypoxemic respiratory failure]]. High-flow nasal oxygen delivers a higher, steadier oxygen fraction; critical care can decide on non-invasive or invasive ventilation. Early involvement avoids an emergency intubation in a crisis.',
          },
          {
            text: 'Ask the respiratory therapist to start high-flow nasal oxygen and inform the medical registrar, reviewing the response in 30 minutes',
            quality: 'acceptable',
            feedback: 'High-flow oxygen and review are appropriate. Critical care should still be told at the same time, because her work of breathing suggests she may fail despite it.',
          },
        ],
        after: 'High-flow oxygen raises her saturation to 92% and critical care admits her for close monitoring.',
      },
      {
        id: 'side-effects',
        situation: [
          'Two days later the bronchoscopy sample is positive for Pneumocystis jirovecii by molecular test. Her breathing is a little easier.',
          'Her morning bloods show a change. The pharmacist notes that trimethoprim, part of her treatment, raises potassium and creatinine, and that several of her drugs interact.',
        ],
        vitals: { hr: 96, bp: '132/78', rr: 24, spo2: 94, on: 'high-flow nasal oxygen', temp: 37.6, gcs: 15 },
        results: [
          { id: 'lab.potassium', label: 'Potassium', value: '6.1 mmol/L', note: 'raised' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.9 mg/dL', note: 'higher than on admission' },
          { id: 'lab.drug-levels', label: 'Tacrolimus level', value: 'requested', note: 'pending' },
        ],
        question: 'How do you respond?',
        options: [
          {
            text: 'Recheck the potassium only at the next routine blood draw tomorrow, as treatment is working and it may settle',
            quality: 'poor',
            feedback: 'A potassium above 6 mmol/L can cause dangerous heart rhythms and needs action today, not tomorrow.',
          },
          {
            text: 'Treat this as [[hyperkalemia]]: get an ECG and cardiac monitoring, treat per protocol, and review the drug list, tacrolimus level and kidney function with the pharmacist and the transplant team',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Trimethoprim reduces potassium excretion and can raise creatinine; tacrolimus can raise potassium too, and its levels change with other drugs and illness. The ECG and monitoring look for danger now; the team then decides whether to adjust doses or drugs, rather than stopping effective Pneumocystis treatment on its own.',
          },
          {
            text: 'Stop the Pneumocystis treatment straight away because it is causing the potassium rise',
            quality: 'harmful',
            feedback: 'Stopping effective treatment of a life-threatening infection is not the first move. The potassium can be treated and the regimen reviewed by specialists, who may adjust it or choose an alternative.',
          },
          {
            text: 'Get an ECG and tell the doctor; the doctor and pharmacist decide what to change',
            quality: 'acceptable',
            feedback: 'For roles that cannot prescribe, this is the correct escalation, done quickly. Include the potassium value and the ECG in a structured handover so that treatment starts without delay.',
          },
        ],
        after: 'The ECG shows peaked T waves without arrhythmia. The potassium is treated, the regimen is adjusted by the specialists, and she continues to improve.',
      },
    ],
    debrief: {
      diagnosis: 'Pneumocystis jirovecii pneumonia with [[cond.hypoxemic-respiratory-failure|hypoxemic respiratory failure]] in a kidney transplant recipient who had stopped preventive treatment, complicated by drug-related [[hyperkalemia]].',
      points: [
        'Immunosuppressed patients get [[find.opportunistic-infections|opportunistic infections]] as well as common ones; keep the differential broad from the first hour.',
        'A near-normal examination or chest film with marked desaturation on walking is a warning sign, not reassurance. CT and targeted samples help.',
        'Involve the transplant team early: drug interactions, levels and any change to immunosuppression are their decisions.',
        'Escalate respiratory support and call critical care before exhaustion; never sedate a hypoxemic patient to calm fast breathing.',
        'Check whether preventive treatment was taken: gaps in prophylaxis after transplant are a common route to infection.',
      ],
      pitfalls: [
        'Discharging a comfortable-looking patient with a "normal" radiograph and an oral antibiotic.',
        'Stopping immunosuppressants abruptly without the transplant team.',
        'Missing a raised [[lab.potassium|potassium]] or creatinine caused by new drugs.',
        'Reading a normal white cell count as "no infection" in someone on immunosuppressants.',
      ],
    },
    refs: [
      'cond.secondary-immunodeficiency', 'find.opportunistic-infections', 'cond.pneumonia', 'cond.hypoxemic-respiratory-failure', 'cond.transplant-rejection',
      'proc.kidney-transplant', 'drug.immunosuppressants', 'proc.isolation-precautions', 'proc.chest-ct', 'proc.bronchoscopy', 'dev.high-flow-nasal-cannula',
      'lab.molecular-tests', 'lab.drug-levels', 'lab.potassium', 'hyperkalemia', 'tool.oxygen-delivery',
    ],
    sources: ['src.cap-2019', 'src.bts-oxygen-2017', 'src.isolation-cdc-2007', 'src.janeway-immunobiology', 'src.openstax-microbiology'],
    review: 'draft',
  },

  // ───────────────────────── 8. Fever in a returning traveler ─────────────────────────
  {
    id: 'lymphatic-immune.case.returning-traveler-fever',
    system: 'lymphatic-immune',
    title: 'Fever after travel to a malaria-endemic area',
    teaser: 'A 29-year-old with headache and aching muscles who thinks he has the flu',
    setting: 'emergency department',
    roles: ['general', 'medical-student', 'nursing-student', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '29-year-old man, a software engineer, who came to the emergency department because his fever has not settled after three days.',
      'Travel: returned 12 days ago from a three-week visit to family in rural West Africa. He did not take antimalarial tablets ("I grew up there, I am used to it") and had several mosquito bites.',
      'History: otherwise well. He moved abroad eight years ago.',
      'Medicines: paracetamol (acetaminophen) for the fever. Allergies: none known.',
      'This episode: [[find.fever|fever]] with [[find.rigors|shaking chills]], [[find.headache|headache]], aching muscles and some nausea for three days.',
    ],
    stages: [
      {
        id: 'triage',
        situation: [
          'He is flushed and tired but alert. He says a colleague has the flu and he probably caught it.',
          'Nobody has yet asked about travel. There is no rash, no neck stiffness and no cough.',
        ],
        vitals: { hr: 112, bp: '118/72', rr: 20, spo2: 98, on: 'room air', temp: 39.2, gcs: 15 },
        question: 'What is the key step now?',
        options: [
          {
            text: 'Diagnose a flu-like illness, advise fluids and rest and tell him to return if he gets worse',
            quality: 'harmful',
            feedback: 'Without a travel history, [[cond.malaria|malaria]] is missed. Falciparum malaria can become severe within a day or two, and sending him home is how most malaria deaths in travelers happen: delayed diagnosis.',
          },
          {
            text: 'Swab him for [[cond.influenza|influenza]] and [[cond.covid-19|COVID-19]], and check for malaria only if the swabs are negative',
            quality: 'poor',
            feedback: 'Respiratory viruses are possible, but a positive swab would not exclude malaria and the sequence delays the most dangerous diagnosis. Both can be tested at once.',
          },
          {
            text: 'Take a travel history, and because he was in a malaria-endemic area without prophylaxis, request urgent malaria testing (blood films and a rapid antigen test) today',
            quality: 'best',
            scope: BLOOD_SAMPLING,
            feedback: 'Fever in a traveler returning from a malaria-endemic area is malaria until proven otherwise. People who grew up in endemic areas lose much of their partial immunity after living away. Thick and thin [[lab.blood-smear|blood films]] and a rapid [[lab.antigen-antibody-tests|antigen test]] give an answer within hours.',
          },
          {
            text: 'Take a travel history and refer him to the infectious diseases clinic for an appointment this week',
            quality: 'acceptable',
            feedback: 'The travel history is the critical step and specialist input is valuable. But the test should not wait days for a clinic: malaria testing is needed today, and a negative first test is often repeated over the next one to two days.',
          },
        ],
        after: 'Blood is sent for malaria films and a rapid test, with a [[panel.cbc|blood count]], [[panel.cmp|metabolic panel]], [[lab.glucose|glucose]] and [[lab.lactate|lactate]].',
      },
      {
        id: 'result',
        situation: [
          'The laboratory phones: the films show Plasmodium falciparum. He is still alert and talking.',
        ],
        vitals: { hr: 110, bp: '114/68', rr: 22, spo2: 97, on: 'room air', temp: 38.9, gcs: 15 },
        results: [
          { id: 'lab.blood-smear', label: 'Blood films', value: 'P. falciparum seen', note: 'the laboratory reports the parasite percentage' },
          { id: 'lab.platelet-count', label: 'Platelets', value: '78 × 10⁹/L', note: 'low; common in malaria' },
          { id: 'lab.bilirubin', label: 'Bilirubin', value: '2.4 mg/dL', note: 'raised' },
          { id: 'lab.glucose', label: 'Glucose', value: '96 mg/dL', note: 'normal for now' },
        ],
        question: 'What do you do with this result?',
        options: [
          {
            text: 'Assess him against the criteria for severe malaria, involve infectious diseases now, admit him and start an effective antimalarial promptly per national guidance',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Falciparum malaria is treated as a medical emergency. Severity features (impaired consciousness, low glucose, acidosis or high lactate, kidney injury, jaundice with other features, severe anemia, lung edema, shock or a high parasite count; thresholds differ between guidelines) decide between oral and intravenous treatment. He needs admission and specialist input because he can worsen fast.',
          },
          {
            text: 'Repeat the film tomorrow to confirm before starting any treatment',
            quality: 'harmful',
            feedback: 'A positive film for falciparum is enough to treat. Waiting a day can let a treatable infection become severe malaria with brain or kidney involvement.',
          },
          {
            text: 'Start broad-spectrum antibiotics for possible [[cond.sepsis|sepsis]] and wait for the infectious diseases team to choose the malaria treatment tomorrow',
            quality: 'poor',
            feedback: 'Bacterial co-infection can occur and antibiotics are sometimes added, especially in severe malaria. But they do not treat malaria, and delaying the antimalarial is the main error.',
          },
          {
            text: 'Admit him and discuss the treatment choice with the on-call infectious diseases physician by phone within the hour',
            quality: 'acceptable',
            feedback: 'Admission and urgent specialist advice are right. Make sure the severity assessment (glucose, lactate, creatinine, consciousness) happens in parallel and that treatment is not held back by the call.',
          },
        ],
        after: 'He meets no severe criteria yet. He is admitted, an antimalarial is started on the infectious diseases team\'s advice, and nursing observations are set at least every hour.',
      },
      {
        id: 'deterioration',
        situation: [
          'Six hours later the nurse finds him sweaty, muddled and unable to say where he is.',
          'He vomited his last tablet dose 20 minutes after taking it.',
        ],
        vitals: { hr: 126, bp: '104/62', rr: 26, spo2: 95, on: 'room air', temp: 39.6, gcs: 12 },
        results: [
          { id: 'lab.glucose', label: 'Capillary glucose', value: '52 mg/dL', note: 'low' },
          { id: 'lab.lactate', label: 'Lactate', value: '4.3 mmol/L', note: 'raised' },
        ],
        question: 'What now?',
        options: [
          {
            text: 'Treat the [[cond.hypoglycemia|low glucose]] at once per protocol, call for urgent senior and critical care review, and switch to intravenous antimalarial treatment (intravenous artesunate is the usual first choice for severe malaria)',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Confusion, low glucose and a raised lactate make this severe malaria. Low glucose must be corrected immediately and rechecked, because it can recur. He has vomited his oral dose and cannot swallow safely, so intravenous treatment is needed; artesunate is recommended by international guidance for severe malaria in adults.',
          },
          {
            text: 'Give the oral tablet again with an antiemetic, and recheck in an hour',
            quality: 'harmful',
            feedback: 'A confused patient may aspirate, and absorption is unreliable when vomiting. Severe malaria needs intravenous treatment; an hour\'s delay with low glucose can cause brain injury.',
          },
          {
            text: 'Request a [[proc.ct-head|CT of the head]] first to look for another cause of confusion',
            quality: 'poor',
            feedback: 'Imaging may be considered later if confusion does not improve, but low glucose is a reversible cause in front of you, and severe malaria itself explains the picture. Treat first.',
          },
          {
            text: 'Treat the low glucose per protocol and call the doctor urgently to review the antimalarial',
            quality: 'acceptable',
            feedback: 'For nursing roles this is right: correct the glucose and escalate immediately. Name the problem clearly ("severe malaria criteria, he has vomited his dose") so that intravenous treatment and critical care review are not delayed.',
          },
        ],
        after: 'His glucose is corrected and he is moved to intensive care, where intravenous artesunate is started.',
      },
      {
        id: 'fluids',
        situation: [
          'In intensive care his blood pressure is 100/60 mmHg and his urine output is low. A colleague suggests large repeated fluid boluses "as in any sepsis".',
          'His chest is clear and his saturation is 95% on room air.',
        ],
        vitals: { hr: 118, bp: '100/60', rr: 24, spo2: 95, on: 'room air', temp: 38.6, gcs: 14 },
        question: 'How do you manage his fluids?',
        options: [
          {
            text: 'Give large repeated boluses until the urine output is normal, whatever his chest does',
            quality: 'harmful',
            feedback: 'Adults with severe malaria are prone to fluid in the lungs ([[cond.pulmonary-edema|pulmonary edema]]) and [[cond.ards|acute respiratory distress]]. Liberal boluses without reassessment can tip him into respiratory failure.',
          },
          {
            text: 'Give no fluid at all, to protect the lungs',
            quality: 'poor',
            feedback: 'Withholding fluid when he is dry and underperfused can worsen [[cond.acute-kidney-injury|kidney injury]]. The answer is careful, measured fluid, not none.',
          },
          {
            text: 'Give cautious fluid matched to his needs, reassessing perfusion, breathing and the lungs after each step, and monitor [[lab.glucose|glucose]], [[lab.creatinine|kidney function]] and the parasite count',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Severe malaria needs a balance: enough fluid to correct dehydration, with close reassessment because of the lung risk. Glucose is checked often, kidney injury watched for, and films repeated to see the parasite count fall. Late anemia from red cell breakdown can appear a week or more after artesunate, so a follow-up blood count is arranged.',
          },
          {
            text: 'Give one modest bolus and recheck the blood pressure in two hours',
            quality: 'acceptable',
            feedback: 'A modest bolus is a reasonable start, but two hours is too long between checks in a critically ill patient. Reassess after each step.',
          },
        ],
        after: 'He improves over three days, the parasite count falls to zero and he switches to oral treatment to complete the course.',
      },
    ],
    debrief: {
      diagnosis: 'Plasmodium falciparum [[cond.malaria|malaria]] in a returning traveler who took no prophylaxis, progressing to severe malaria with impaired consciousness, [[cond.hypoglycemia|hypoglycemia]] and a raised lactate.',
      points: [
        'Ask every patient with [[find.fever|fever]] about travel. Fever after a malaria-endemic area is malaria until excluded, even if he grew up there.',
        'Test the same day with [[lab.blood-smear|blood films]] and a rapid [[lab.antigen-antibody-tests|antigen test]]; one negative test does not exclude malaria, so repeat per guidance.',
        'A positive falciparum film means admission, a severity assessment and prompt treatment chosen with specialists; [[drug.antimalarials|antimalarials]] are not delayed for confirmation.',
        'Severe features (confusion, low glucose, acidosis, kidney injury, lung edema, shock, high parasite count) mean intravenous treatment, usually artesunate, and critical care.',
        'Give fluids cautiously and reassess often; adults with severe malaria are at risk of lung edema.',
        'Prevention: advise future travelers on bite avoidance and prophylaxis, including people visiting family.',
      ],
      pitfalls: [
        'Calling it "flu" without a travel history.',
        'Waiting for a repeat film before treating a positive one.',
        'Continuing oral treatment in a vomiting or confused patient.',
        'Missing recurring low glucose, or giving liberal fluid boluses to an adult with severe malaria.',
      ],
    },
    refs: [
      'cond.malaria', 'drug.antimalarials', 'find.fever', 'find.rigors', 'lab.blood-smear', 'lab.antigen-antibody-tests', 'lab.platelet-count', 'lab.glucose',
      'lab.lactate', 'cond.hypoglycemia', 'cond.pulmonary-edema', 'cond.acute-kidney-injury', 'cond.sepsis', 'find.fever-of-unknown-origin',
    ],
    sources: ['src.openstax-microbiology', 'src.ssc-2021', 'src.tietz'],
    review: 'draft',
  },

  // ───────────────────────── 9. New HIV diagnosis in clinic ─────────────────────────
  {
    id: 'lymphatic-immune.case.new-hiv-diagnosis-clinic',
    system: 'lymphatic-immune',
    title: 'Recurrent infections and weight loss',
    teaser: 'A 36-year-old who keeps getting ill and has lost weight without trying',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '36-year-old woman, a restaurant manager, seeing a primary care clinician.',
      'History: [[cond.pneumonia|pneumonia]] treated twice in the past 18 months, shingles on her chest last year, and a sore mouth for a month. She has lost 7 kg (about 15 lb) over six months without trying.',
      'Medicines: none regularly. Allergies: none known.',
      'Social: separated two years ago; one current partner. She has never had an HIV test and says she "is not the type of person who gets HIV".',
    ],
    stages: [
      {
        id: 'consultation',
        situation: [
          'She is thin and tired. White plaques that scrape off cover her tongue and palate (oral thrush). There are small, painless [[find.lymphadenopathy|enlarged lymph nodes]] in her neck and armpits.',
          'She is not short of breath and has no headache, visual change or fever today.',
        ],
        vitals: { hr: 88, bp: '116/72', rr: 16, spo2: 98, on: 'room air', temp: 37.2, other: ['Weight 54 kg, down from 61 kg'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Explain that an HIV test is part of the routine check for her symptoms, offer it today alongside other blood tests, and do it unless she declines',
            quality: 'best',
            feedback: '[[find.recurrent-infections|Recurrent infections]], shingles in a young adult, oral thrush, weight loss and widespread lymph nodes are classic pointers to [[cond.hiv|HIV]]. Offering [[proc.hiv-testing|HIV testing]] as routine, without judging "risk", finds the diagnosis and reduces stigma. Consent rules vary by jurisdiction; follow local policy.',
          },
          {
            text: 'Treat the thrush, arrange routine blood tests, and offer an HIV test only if she reports risk factors when asked directly',
            quality: 'poor',
            feedback: 'Testing only people who report risk factors misses many diagnoses, because people often do not see themselves at risk. Her clinical picture is the indication, whatever her history.',
          },
          {
            text: 'Take blood for an HIV test without mentioning it, to avoid upsetting her',
            quality: 'harmful',
            feedback: 'Testing without her knowledge breaks trust and, in most places, consent law. It also leaves her unprepared for the result and less likely to engage with care.',
          },
          {
            text: 'Refer her to an infectious diseases clinic to discuss whether testing is needed',
            quality: 'acceptable',
            feedback: 'Specialist care will be needed if the test is positive, but HIV testing is a routine primary care test. Referral first adds weeks of delay to a test you can offer today.',
          },
        ],
        after: 'She agrees to the test. A fourth-generation antigen/antibody test is sent with a blood count and metabolic panel.',
      },
      {
        id: 'result',
        situation: [
          'The screening test is reactive and the laboratory\'s confirmatory test is positive for HIV-1. She has come back to the clinic as arranged.',
          'Her sister is with her in the waiting room.',
        ],
        results: [
          { id: 'lab.antigen-antibody-tests', label: 'HIV antigen/antibody screen', value: 'reactive' },
          { id: 'lab.antigen-antibody-tests', label: 'HIV-1/HIV-2 differentiation test', value: 'HIV-1 positive', note: 'confirms the diagnosis' },
        ],
        question: 'How do you give the result?',
        options: [
          {
            text: 'Leave a message on her phone asking her to call the clinic about a positive test',
            quality: 'poor',
            feedback: 'Results like this are given in person, privately and with time for questions. A voicemail can be heard by others and gives no support at the moment she learns it.',
          },
          {
            text: 'In a private room, alone unless she asks for her sister, give the result clearly, check what she has understood, explain that HIV is a treatable long-term condition, and arrange to start care within days',
            quality: 'best',
            feedback: 'Plain words, privacy and her choice of who is present respect her. Knowing that effective treatment allows a near-normal life is often what people need to hear first. Linking her to care the same week matters more than covering every detail today.',
          },
          {
            text: 'Tell her and her sister together in the waiting area, since family support helps',
            quality: 'harmful',
            feedback: 'Disclosing her diagnosis to a family member without her consent, and in a public space, breaches confidentiality and can cause lasting harm. Who she tells is her decision.',
          },
          {
            text: 'Give the result privately and book a specialist appointment in a month, when the shock has passed',
            quality: 'acceptable',
            feedback: 'Private disclosure is right. With her symptoms, a month is too long: she probably has a low CD4 count and needs assessment, preventive treatment and antiretrovirals soon.',
          },
        ],
        after: 'She is shocked but asks good questions. She is seen in the HIV clinic three days later.',
      },
      {
        id: 'starting-care',
        situation: [
          'Baseline tests are back. She has no headache, no breathlessness and no cough; a symptom screen for tuberculosis is negative.',
        ],
        results: [
          { id: 'lab.flow-cytometry', label: 'CD4 count', value: '140 cells/µL', note: 'low: advanced immunosuppression' },
          { id: 'lab.molecular-tests', label: 'HIV viral load', value: 'high', note: 'resistance testing sent' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '0.8 mg/dL', note: 'normal' },
          { label: 'Hepatitis B and C, syphilis serology', value: 'negative' },
        ],
        question: 'What is the plan?',
        options: [
          {
            text: 'Wait to start antiretrovirals until her CD4 count falls below 100 cells/µL',
            quality: 'harmful',
            feedback: 'Treatment is recommended for everyone with HIV regardless of CD4 count. Waiting exposes her to further opportunistic infections and to ongoing transmission risk.',
          },
          {
            text: 'Start [[drug.antiretroviral-therapy|antiretroviral therapy]] soon, ideally within days once she is ready, chosen by the HIV team; add preventive treatment against Pneumocystis because the CD4 count is below 200; and arrange support for adherence',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Current guidance favors starting antiretrovirals rapidly, often on the day of or within days of diagnosis, after screening for infections where early start can be harmful (such as some forms of meningitis). A CD4 count below 200 cells/µL is the usual trigger for Pneumocystis prophylaxis. Adherence support makes the treatment work.',
          },
          {
            text: 'Wait for the resistance test before starting anything, which may take a few weeks',
            quality: 'poor',
            feedback: 'Resistance results guide later changes, but current regimens can usually be started before they return and adjusted if needed. Waiting weeks leaves her at risk with a CD4 count of 140.',
          },
          {
            text: 'Start preventive treatment for Pneumocystis now and plan antiretrovirals at the next visit in two weeks',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'Prophylaxis is right. A short delay for her to feel ready is acceptable, but if she is ready now there is no reason to wait two weeks.',
          },
        ],
        after: 'She starts antiretroviral therapy and prophylaxis that week, with a nurse specialist as her contact.',
      },
      {
        id: 'partner',
        situation: [
          'Three months later her viral load is undetectable and she has gained 3 kg.',
          'She is worried about her partner, who has not been tested, and asks whether she can ever have sex without putting him at risk.',
        ],
        results: [
          { id: 'lab.molecular-tests', label: 'HIV viral load', value: 'undetectable' },
          { id: 'lab.flow-cytometry', label: 'CD4 count', value: '260 cells/µL', note: 'rising' },
        ],
        question: 'What do you tell her?',
        options: [
          {
            text: 'Tell her she must never have unprotected sex again, whatever her viral load',
            quality: 'poor',
            feedback: 'This is outdated and adds to stigma. Large studies have shown that people who keep an undetectable viral load on treatment do not pass HIV to sexual partners.',
          },
          {
            text: 'Explain that sustained undetectable viral load means HIV is not passed on sexually ("undetectable equals untransmittable"), that this needs ongoing adherence and confirmed suppression, and offer her partner testing and [[proc.post-exposure-prophylaxis|prevention options]] through partner services, with her consent',
            quality: 'best',
            feedback: 'Undetectable equals untransmittable is well established for sexual transmission once suppression is sustained, typically confirmed over at least six months. Her partner should still be tested, and prevention such as pre-exposure prophylaxis can be offered. Partner notification is done in ways that protect her confidentiality.',
          },
          {
            text: 'Tell her that her partner\'s health is not the clinic\'s concern',
            quality: 'harmful',
            feedback: 'Partner testing and prevention are part of HIV care. Ignoring her question leaves her partner untested and her anxious and unsupported.',
          },
          {
            text: 'Recommend condoms for now and offer her partner a test at the clinic',
            quality: 'acceptable',
            feedback: 'Reasonable and safe while suppression is still being confirmed. It misses the chance to explain undetectable equals untransmittable, which is important information for her wellbeing.',
          },
        ],
        after: 'Her partner tests negative and is offered prevention. She remains in care with regular viral load checks.',
      },
    ],
    debrief: {
      diagnosis: 'Advanced [[cond.hiv|HIV infection]] (CD4 below 200 cells/µL) presenting with [[find.recurrent-infections|recurrent infections]], oral thrush and weight loss, diagnosed in primary care.',
      points: [
        'Recurrent pneumonia, shingles in a young adult, thrush, weight loss and generalized [[find.lymphadenopathy|lymphadenopathy]] are indicator conditions: offer an HIV test.',
        'Offer [[proc.hiv-testing|HIV testing]] as routine, not only to people who report risk; follow local consent rules.',
        'Give a positive result in person and in private, in plain words, and link to care within days.',
        'Start [[drug.antiretroviral-therapy|antiretroviral therapy]] rapidly whatever the CD4 count, after screening for infections where an early start can harm; add Pneumocystis prophylaxis when the CD4 count is below 200 cells/µL.',
        'Undetectable equals untransmittable for sexual transmission once suppression is sustained; offer partner testing and prevention.',
      ],
      pitfalls: [
        'Not testing because the patient "does not look the type".',
        'Disclosing the diagnosis to family without consent.',
        'Delaying antiretrovirals for a lower CD4 count or for resistance results.',
        'Forgetting prophylaxis against opportunistic infection when the CD4 count is low.',
      ],
    },
    refs: [
      'cond.hiv', 'proc.hiv-testing', 'drug.antiretroviral-therapy', 'find.recurrent-infections', 'find.opportunistic-infections', 'find.lymphadenopathy',
      'find.weight-change', 'cond.secondary-immunodeficiency', 'proc.post-exposure-prophylaxis', 'lab.antigen-antibody-tests', 'lab.flow-cytometry', 'lab.molecular-tests',
      'anat.lymphocytes', 'phys.t-cell-responses',
    ],
    sources: ['src.hiv-art-ias-2024', 'src.janeway-immunobiology', 'src.openstax-microbiology'],
    review: 'draft',
  },

  // ───────────────────────── 10. Central line infection on the ward ─────────────────────────
  {
    id: 'lymphatic-immune.case.line-infection-ward',
    system: 'lymphatic-immune',
    title: 'Rigors during an infusion through a central line',
    teaser: 'A 61-year-old who starts shaking an hour into his evening infusion',
    setting: 'ward',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '61-year-old man on a surgical ward, day 12 after bowel surgery complicated by a leak and prolonged gut failure.',
      'He receives intravenous nutrition through a central venous catheter in the right internal jugular vein, placed nine days ago. The line is also used for blood draws.',
      'History: type 2 diabetes, high blood pressure. Medicines: insulin, enoxaparin, regular ward medicines. Allergies: none known.',
      'He had been improving, walking the corridor twice a day.',
    ],
    stages: [
      {
        id: 'rigors',
        situation: [
          'An hour into the evening infusion through the line he calls the nurse: he is shaking uncontrollably and feels cold.',
          'The skin around the line\'s exit site is slightly red. His wound looks clean and his abdomen is no more tender than yesterday.',
        ],
        vitals: { hr: 122, bp: '104/64', rr: 24, spo2: 95, on: 'room air', temp: 39.3, gcs: 15 },
        question: 'What do you do first?',
        options: [
          {
            text: 'Give paracetamol (acetaminophen), cover him with blankets and let the infusion continue',
            quality: 'poor',
            feedback: '[[find.rigors|Rigors]] during an infusion through a central line suggest bacteria entering the blood. Continuing the infusion and masking the fever delays recognition of possible [[cond.sepsis|sepsis]].',
          },
          {
            text: 'Flush the line firmly to check it is working, then continue the infusion',
            quality: 'harmful',
            feedback: 'Flushing a possibly infected line can push more bacteria into the blood and may worsen his condition. Stop using the line until it is assessed.',
          },
          {
            text: 'Slow the infusion, recheck his observations in 15 minutes and let the doctor know at the next round',
            quality: 'acceptable',
            feedback: 'Rechecking is good, but his observations already meet sepsis screening criteria. Stop the infusion and escalate now rather than at the next round.',
          },
          {
            text: 'Stop the infusion, keep the line closed, complete a full set of observations and a [[proc.sepsis-screening|sepsis screen]], and escalate to the doctor or rapid response team now',
            quality: 'best',
            feedback: 'Stopping the infusion removes a possible source and allows the line and fluid to be examined. His heart rate, breathing rate, temperature and borderline pressure meet escalation criteria. The infusion bag is kept in case it needs culturing.',
          },
        ],
        after: 'The infusion is stopped and the doctor arrives within minutes. A peripheral cannula is placed in his arm.',
      },
      {
        id: 'cultures',
        situation: [
          'The doctor suspects a [[cond.healthcare-associated-infection|catheter-related bloodstream infection]] but wants to rule out other sources, including the surgical leak.',
        ],
        vitals: { hr: 118, bp: '100/62', rr: 22, spo2: 95, on: 'room air', temp: 39.0, gcs: 15 },
        question: 'How should cultures and treatment be organized?',
        options: [
          {
            text: 'Take paired [[lab.blood-culture|blood cultures]] (one set through the catheter and one from a peripheral vein, labeled with their sites) before the first dose, then start intravenous antibiotics per the local protocol through the peripheral cannula',
            quality: 'best',
            scope: BLOOD_SAMPLING,
            feedback: 'Paired cultures let the laboratory compare the two samples; growth from the catheter sample well before the peripheral one points to the line as the source. Antibiotics follow within the hour, through a different line, using [[proc.aseptic-technique|aseptic technique]]. A [[lab.lactate|lactate]] and an abdominal assessment look for other causes.',
          },
          {
            text: 'Start antibiotics first and take cultures from the line tomorrow morning with the routine bloods',
            quality: 'harmful',
            feedback: 'Cultures taken after antibiotics often fail to grow the organism, so the cause and its sensitivities may never be known. That makes it hard to choose the right drug and duration, which matters a great deal for organisms such as Staphylococcus aureus.',
          },
          {
            text: 'Take one set of cultures from the peripheral vein only, then start antibiotics',
            quality: 'acceptable',
            scope: BLOOD_SAMPLING,
            feedback: 'A peripheral culture before antibiotics is useful. Without a paired catheter sample it is harder to show that the line is the source, which influences whether it is removed.',
          },
          {
            text: 'Take cultures through the line only, since it is easier than finding a vein',
            quality: 'poor',
            feedback: 'Line-only cultures can pick up organisms that sit in the catheter without being in his bloodstream, and cannot be compared with blood from elsewhere. Take a peripheral set too.',
          },
        ],
        after: 'Paired cultures are taken and antibiotics start within the hour. His blood pressure responds to fluid.',
      },
      {
        id: 'organism',
        situation: [
          'Next morning the laboratory phones: Gram-positive cocci in clusters are growing in both sets, with the catheter set positive about three hours earlier. It is later identified as Staphylococcus aureus.',
          'He feels better and his fever has settled. The surgical team would prefer to keep the line, as he still needs intravenous nutrition.',
        ],
        vitals: { hr: 96, bp: '118/70', rr: 18, spo2: 97, on: 'room air', temp: 37.8, gcs: 15 },
        results: [
          { id: 'lab.blood-culture', label: 'Blood cultures (both sets)', value: 'Staphylococcus aureus', note: 'catheter set positive earlier' },
          { id: 'lab.susceptibility-testing', label: 'Susceptibility testing', value: 'pending' },
        ],
        question: 'What should happen to the line?',
        options: [
          {
            text: 'Keep the line and give antibiotics through it, since he has improved',
            quality: 'harmful',
            feedback: 'Staphylococcus aureus sticks to catheters and forms biofilm that antibiotics cannot clear. Keeping the line risks persistent bacteremia and seeding of heart valves, bones or the spine.',
          },
          {
            text: 'Remove the catheter as [[proc.source-control|source control]], repeat blood cultures to show the bloodstream has cleared, involve infectious diseases, and look for complications such as endocarditis',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Removing a catheter that is infected with Staphylococcus aureus is standard practice. Repeat cultures confirm clearance; the infection specialists guide the choice and length of treatment and usually ask for an echocardiogram. A new line, if still needed, goes in at a different site once cultures are clearing.',
          },
          {
            text: 'Stop the antibiotics when the fever has settled for 48 hours',
            quality: 'poor',
            feedback: 'Staphylococcus aureus bacteremia needs a defined course chosen by specialists, often longer than other bloodstream infections, because relapse and deep infection are common. A settled fever is not the end point.',
          },
          {
            text: 'Plan to remove the line once a new one has been placed at another site in a few days',
            quality: 'acceptable',
            feedback: 'Recognizing that the line must go is right, and placing a new line at a different site is correct when one is needed. Leaving the infected line in for days while waiting delays source control; nutrition can often be paused or given another way briefly.',
          },
        ],
        after: 'The catheter is removed and its tip is sent to the laboratory. Repeat blood cultures are taken.',
      },
      {
        id: 'prevention',
        situation: [
          'Repeat cultures are negative after 48 hours, and an echocardiogram shows no valve infection. Infectious diseases advise the course of antibiotics.',
          'At the ward safety meeting the team asks how this could have been prevented.',
        ],
        vitals: { hr: 84, bp: '124/74', rr: 16, spo2: 98, on: 'room air', temp: 36.9, gcs: 15 },
        question: 'Which response best reflects good practice?',
        options: [
          {
            text: 'Conclude it was unavoidable bad luck and that nothing needs to change',
            quality: 'poor',
            feedback: 'Many catheter-related bloodstream infections are preventable. Treating each as bad luck misses the chance to fix practice and to learn from reporting.',
          },
          {
            text: 'Replace every central line on the ward routinely every few days to stay ahead of infection',
            quality: 'harmful',
            feedback: 'Routine scheduled replacement of central lines is not recommended: each new insertion carries its own risks (bleeding, lung puncture, new infection) without preventing infection.',
          },
          {
            text: 'Review [[proc.central-line-care|central line care]] as a bundle: [[proc.hand-hygiene|hand hygiene]], chlorhexidine skin preparation, aseptic access to hubs, intact dressings, fewer line accesses for blood draws, a daily review of whether the line is still needed, and report the infection',
            quality: 'best',
            feedback: 'Prevention guidance treats insertion and maintenance as a bundle. Using the nutrition line for routine blood draws adds hub access and risk; removing a line as soon as it is not needed is one of the most effective steps. Reporting supports surveillance of [[cond.healthcare-associated-infection|healthcare-associated infection]].',
          },
          {
            text: 'Remind staff to clean their hands before touching the line',
            quality: 'acceptable',
            feedback: 'Hand hygiene is essential and the right place to start, but on its own it misses the other elements of line maintenance and the daily review of need.',
          },
        ],
        after: 'The ward reviews its line care and stops routine blood draws through nutrition lines. He finishes his course and goes home.',
      },
    ],
    debrief: {
      diagnosis: 'Catheter-related bloodstream infection with Staphylococcus aureus from a central venous catheter used for intravenous nutrition, a [[cond.healthcare-associated-infection|healthcare-associated infection]] presenting with rigors during an infusion.',
      points: [
        '[[find.rigors|Rigors]] during an infusion through a central line suggest a bloodstream infection: stop the infusion, keep the line closed, screen for [[cond.sepsis|sepsis]] and escalate.',
        'Take paired [[lab.blood-culture|blood cultures]] (catheter and peripheral, labeled) before antibiotics, then give antibiotics through another line without delay.',
        'Staphylococcus aureus in the blood means the line comes out ([[proc.source-control|source control]]), cultures are repeated, specialists choose the course, and complications such as endocarditis are looked for.',
        'Prevention is a bundle of insertion and [[proc.central-line-care|maintenance]] steps plus a daily question: is this line still needed?',
      ],
      pitfalls: [
        'Flushing a possibly infected line or continuing the infusion through it.',
        'Starting antibiotics before cultures, or culturing through the line only.',
        'Keeping a line infected with Staphylococcus aureus because the patient feels better.',
        'Using a nutrition line for routine blood draws, or replacing lines on a schedule instead of removing them when no longer needed.',
      ],
    },
    refs: [
      'cond.healthcare-associated-infection', 'cond.sepsis', 'proc.central-line-care', 'proc.source-control', 'proc.sepsis-screening', 'proc.aseptic-technique',
      'proc.hand-hygiene', 'proc.antimicrobial-stewardship', 'lab.blood-culture', 'lab.susceptibility-testing', 'lab.lactate', 'find.rigors', 'drug.antibiotic-classes',
      'tool.sepsis-screening-trainer',
    ],
    sources: ['src.catheter-infection-2011', 'src.who-hand-hygiene-2009', 'src.ssc-2021', 'src.stewardship-idsa-2016'],
    review: 'draft',
  },
];

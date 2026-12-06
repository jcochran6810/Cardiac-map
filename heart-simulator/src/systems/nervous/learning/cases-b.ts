import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Nervous system cases, part B: head injury on an anticoagulant, severe brain injury with herniation, spinal cord
 * injury with neurogenic shock, meningitis on the ward and delirium in an older adult.
 * Patients are synthetic and every value is a teaching value.
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const VENTILATION: PlatformRole[] = ['paramedic', 'er-doctor', 'respiratory-therapist'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 6. Head injury on an anticoagulant ─────────────────────────
  {
    id: 'nervous.case.head-injury-anticoagulated',
    system: 'nervous',
    title: 'Fall with head strike on an anticoagulant',
    teaser: 'A 78-year-old who tripped on a rug and says he feels fine',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '78-year-old man brought to the emergency department by his wife after tripping on a rug two hours ago and striking the right side of his head on a door frame.',
      'History: [[atrial-fibrillation|atrial fibrillation]], high blood pressure, a previous hip replacement.',
      'Medicines: [[warfarin]] (he took today\'s dose this morning), [[metoprolol]], [[lisinopril]].',
      'Allergies: none known. He drinks one glass of wine most evenings.',
      'This episode: he did not pass out, remembers the fall, and wants to go home. His wife insisted he come.',
    ],
    stages: [
      {
        id: 'triage',
        situation: [
          'He walks in unaided and is cheerful and fully oriented. There is a 3 cm bruise and swelling above the right ear with no open wound.',
          'He has a mild headache and no vomiting, no neck pain and no weakness. He says, "It is only a bump."',
          'His wife hands you his anticoagulant record book.',
        ],
        vitals: { hr: 78, bp: '152/88', rr: 16, spo2: 97, on: 'room air', temp: 36.7, gcs: 15, other: ['Pupils equal, 3 mm, both reactive', 'Glucose 104 mg/dL'] },
        question: 'How do you triage him?',
        options: [
          {
            text: 'Reassure him that a normal conscious level two hours after the fall excludes a bleed, and give head injury advice for home',
            quality: 'harmful',
            feedback: 'A normal examination early after injury does not exclude bleeding inside the skull in a person taking an anticoagulant. A [[cond.subdural-hematoma|subdural hematoma]] can grow slowly from torn veins, and older adults have extra space around the brain, so signs appear late. Sending him home without imaging or observation removes the chance to find it while it is small.',
          },
          {
            text: 'Record a baseline [[proc.glasgow-coma-scale|Glasgow Coma Scale]] score and [[proc.pupil-assessment|pupils]], note the anticoagulant and the time of the last dose, flag him for an early [[proc.ct-head|CT of the head]] and clotting tests, and start timed neurological observations',
            quality: 'best',
            feedback: 'Head injury while taking an anticoagulant is a high-risk combination even when the patient looks well, and most services image these patients with a low threshold. The baseline score and pupil size are what every later check is compared with, so a change is caught early. The drug, dose time and a [[lab.pt-inr|PT / INR]] tell the team how much clotting is impaired and what reversal would involve.',
          },
          {
            text: 'Record his observations, place him in the waiting room and repeat the observations in two hours',
            quality: 'poor',
            feedback: 'Observation is useful, but two hours between checks is too long and the waiting room is too far from help for a high-risk head injury. The anticoagulant has not been acted on: no early imaging request and no clotting test. A fall in conscious level could go unnoticed.',
          },
          {
            text: 'Ask the physician to see him soon, and meanwhile check the neck, look for other injuries and ask why he fell',
            quality: 'acceptable',
            feedback: 'Looking for a neck injury, other injuries and the reason for the fall ([[find.syncope|a blackout]], a rhythm problem, a medicine) is all part of the assessment. It is not first: the timed baseline and the early imaging request should already be in place, because the brain is the injury that can change fastest.',
          },
        ],
        after: 'He is placed in a monitored bay with neurological observations every 15 minutes. Blood is drawn and the CT is requested as urgent.',
      },
      {
        id: 'results',
        situation: [
          'Forty minutes later the CT is reported: a thin crescent of fresh blood over the right side of the brain, with no shift of the midline.',
          'He remains alert and oriented, with a slightly worse headache. Pupils are equal and reactive. Limb strength is normal.',
        ],
        vitals: { hr: 80, bp: '158/90', rr: 16, spo2: 97, on: 'room air', gcs: 15, other: ['Pupils equal and reactive'] },
        results: [
          { label: 'CT of the head', value: 'Thin acute right subdural hematoma, no midline shift', note: 'teaching description, not a real scan' },
          { id: 'lab.pt-inr', label: 'INR', value: '3.1', note: 'clotting is markedly slowed by warfarin' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '212 ×10⁹/L', note: 'inside the illustrative adult interval' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '13.8 g/dL' },
        ],
        question: 'He still looks well. What is the priority now?',
        options: [
          {
            text: 'Withhold tonight\'s warfarin, admit him for observation and repeat the INR in the morning',
            quality: 'poor',
            feedback: 'Stopping the next dose does nothing for the warfarin already acting: its effect lasts days. With bleeding inside the skull and an INR of 3.1, waiting for the drug to wear off leaves the hematoma free to expand through the night.',
          },
          {
            text: 'Give [[drug.vitamin-k|vitamin K]] alone and recheck the INR in six hours',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'Vitamin K is part of warfarin reversal because it lets the liver make new clotting factors, and it keeps the reversal going. It takes hours to work, so on its own it is too slow for bleeding in the skull. It is paired with a product that replaces the factors within minutes.',
          },
          {
            text: 'Treat this as a life-threatening bleed on an anticoagulant: call neurosurgery, start urgent [[proc.anticoagulant-reversal|reversal of warfarin]] per local protocol ([[drug.prothrombin-complex-concentrate|prothrombin complex concentrate]] with [[drug.vitamin-k|vitamin K]]), and continue close neurological observations',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Bleeding inside the skull is a critical-site bleed however well the patient looks, and reversal is started without waiting for deterioration. The concentrate replaces the missing clotting factors quickly and vitamin K sustains the effect. Reversal carries a clotting risk of its own, which is accepted here because an expanding [[cond.subdural-hematoma|subdural hematoma]] is the larger danger. See [[cond.anticoagulant-associated-bleeding]].',
          },
          {
            text: 'Give [[heparin]] in a low preventive dose, because stopping warfarin leaves his atrial fibrillation unprotected',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Any added anticoagulant feeds a fresh bleed inside the skull. The stroke risk from a pause in anticoagulation builds over weeks; the risk from this hematoma is measured in hours. When and whether to restart is a later specialist decision.',
          },
        ],
        after: 'Neurosurgery is called and reversal is given. The plan is admission to a monitored bed, observations every 15 minutes and a repeat CT at an interval set by the neurosurgeon.',
      },
      {
        id: 'deterioration',
        situation: [
          'Ninety minutes later the nurse finds him sleepy. He opens his eyes only when spoken to, gives confused answers and has vomited once.',
          'He obeys commands but his left arm drifts down when held out. The right pupil is 5 mm and reacts slowly; the left is 3 mm and brisk.',
        ],
        vitals: { hr: 58, bp: '176/94', rr: 14, spo2: 96, on: 'room air', gcs: 13, other: ['Eyes 3, verbal 4, motor 6', 'Right pupil larger and sluggish', 'New left arm weakness'] },
        question: 'What does this change mean, and what do you do?',
        options: [
          {
            text: 'Escalate at once as an expanding hematoma: call the physician and neurosurgery now, protect the airway and nurse him head-up, repeat the CT urgently and recheck the INR',
            quality: 'best',
            feedback: 'A two-point fall in the score, a new larger pupil on the side of the bleed, weakness on the opposite side and vomiting together signal [[cond.raised-intracranial-pressure|rising pressure inside the skull]]. The slowing pulse with a rising blood pressure fits the same picture. This is the change the serial observations exist to catch: the hematoma may now need surgical drainage ([[proc.craniotomy|craniotomy]] or burr holes), and the INR check confirms that reversal worked.',
          },
          {
            text: 'Let him sleep, since it is late and he has had a long day, and repeat the observations in an hour',
            quality: 'harmful',
            feedback: 'Drowsiness after a head injury is a sign until proven otherwise, and here it comes with an unequal pupil and new weakness. An hour without action risks [[cond.brain-herniation|brain herniation]]. A patient with a known bleed who becomes harder to wake is an emergency.',
          },
          {
            text: 'Give an [[drug.antiemetics|antiemetic]] and an analgesic for the headache, then reassess',
            quality: 'poor',
            feedback: 'The vomiting and headache are caused by rising pressure, so treating them as symptoms misses the cause. Sedating drugs can also blur the next neurological check. Comfort measures follow the escalation; they do not replace it.',
          },
          {
            text: 'Repeat the full set of observations in 15 minutes to confirm the trend before calling anyone',
            quality: 'poor',
            feedback: 'The trend is already clear: the score has fallen by two points and there are new focal signs. Waiting for a second set spends 15 minutes that the neurosurgeon needs. Call first, and keep observing while help is on the way.',
          },
        ],
        after: 'The repeat CT shows the hematoma has thickened with a shift of the midline. The INR is 1.3. Neurosurgery takes him to the operating room.',
      },
      {
        id: 'after-surgery',
        situation: [
          'Three days after drainage of the hematoma he is awake, oriented and walking with a physical therapist. The left arm is back to normal strength.',
          'His wife asks, "Should he ever take the blood thinner again? And what do we do about the falls?"',
        ],
        vitals: { hr: 82, bp: '138/80', rr: 16, spo2: 97, on: 'room air', gcs: 15 },
        question: 'How should these questions be answered?',
        options: [
          {
            text: 'Tell her that anticoagulants are now ruled out for life after any bleed in the head',
            quality: 'poor',
            feedback: 'A permanent ban is not the rule. Without anticoagulation his atrial fibrillation carries a continuing risk of [[cond.ischemic-stroke|ischemic stroke]]. Many patients restart after a bleed has been treated, some change drug, and some do not restart; the answer is individual.',
          },
          {
            text: 'Restart warfarin at the usual dose today so that his stroke protection is not interrupted any longer',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Three days after surgery the drained space can bleed again easily. Restarting on the ward without the surgical team\'s agreement risks a second hematoma. The pause is deliberate and its length is a specialist judgement.',
          },
          {
            text: 'Explain that the timing is decided later by the hospital doctors, and give written head injury advice for discharge',
            quality: 'acceptable',
            feedback: 'This is honest and safe, and written advice about warning signs matters after discharge. It leaves out the second question: the fall itself needs working up, or the same thing can happen again.',
          },
          {
            text: 'Explain that restarting is a shared decision for neurosurgery and the team managing his atrial fibrillation, weighing stroke risk against bleeding risk, and arrange a falls assessment covering medicines, blood pressure, vision and the home',
            quality: 'best',
            feedback: 'Both risks are real, and practice on timing varies, so the decision is made by the specialists with the patient and recorded with a review date. Preventing the next fall lowers the bleeding risk whichever way that decision goes. He and his wife also leave knowing the warning signs: worsening headache, drowsiness, confusion, weakness or vomiting.',
          },
        ],
        after: 'He goes home with a follow-up scan booked, a dated plan for the anticoagulant decision and a home safety visit.',
      },
    ],
    debrief: {
      diagnosis: 'Acute [[cond.subdural-hematoma|subdural hematoma]] after a minor fall in an older adult taking [[warfarin]], which expanded and needed surgical drainage ([[cond.anticoagulant-associated-bleeding|anticoagulant-associated bleeding]] at a critical site).',
      points: [
        'A head strike in a person on an anticoagulant is high risk even with a normal examination: image early and observe closely.',
        'Record a baseline [[proc.glasgow-coma-scale|Glasgow Coma Scale]] score and [[proc.pupil-assessment|pupil size and reaction]], then repeat them on a timetable. The trend matters more than any single score; practice in [[tool.gcs-pupil-trainer]].',
        'Ask which anticoagulant, the dose and when it was last taken, and send a [[lab.pt-inr|PT / INR]] for warfarin. Other anticoagulants need different tests and different reversal agents.',
        'Bleeding inside the skull on an anticoagulant is reversed urgently as a concept: replace the clotting factors fast and sustain the effect, per local protocol ([[proc.anticoagulant-reversal]]).',
        'A fall in conscious level, a new unequal pupil, new weakness or repeated vomiting means the hematoma may be expanding: escalate, repeat the imaging and involve neurosurgery.',
        'Restarting anticoagulation afterwards is an individual specialist decision, and the cause of the fall needs its own assessment.',
      ],
      pitfalls: [
        'Being reassured by a score of 15 and a patient who wants to go home.',
        'Withholding the next dose and calling that reversal.',
        'Reading new drowsiness as tiredness, or treating vomiting and headache as symptoms without asking why they appeared.',
        'Forgetting to ask why the patient fell.',
      ],
    },
    refs: ['cond.subdural-hematoma', 'cond.traumatic-brain-injury', 'cond.anticoagulant-associated-bleeding', 'proc.anticoagulant-reversal', 'proc.glasgow-coma-scale', 'proc.pupil-assessment', 'proc.ct-head', 'lab.pt-inr', 'warfarin', 'tool.gcs-pupil-trainer'],
    sources: ['src.anticoagulant-bleeding-acc-2020', 'src.gcs-1974', 'src.atls-10'],
    review: 'draft',
  },

  // ───────────────────────── 7. Severe brain injury with herniation ─────────────────────────
  {
    id: 'nervous.case.severe-tbi-herniation',
    system: 'nervous',
    title: 'Motorcycle crash with a blown pupil',
    teaser: 'A 26-year-old rider found unresponsive beside his motorcycle',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'respiratory-therapist', 'medical-student'],
    difficulty: 3,
    patient: [
      '26-year-old man, the rider of a motorcycle that struck a guard rail at highway speed. He was thrown about 10 meters. His helmet is cracked on the left side.',
      'History, medicines and allergies: unknown. A bystander says he has not spoken or moved purposefully since the crash, about 10 minutes ago.',
      'You are the first ambulance crew on scene. A trauma center is 20 minutes away by road.',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'He lies on his back on the shoulder of the road. His breathing is noisy and snoring, with blood in the mouth.',
          'He does not open his eyes to pain, makes only groaning sounds and pulls his right arm away from a pinch. The left thigh is swollen and deformed.',
          'Bystanders have already removed the helmet.',
        ],
        vitals: { hr: 118, bp: '96/58', rr: 24, spo2: 86, on: 'room air', gcs: 7, other: ['Eyes 1, verbal 2, motor 4', 'Pupils both 4 mm, reactive', 'Snoring breathing'] },
        question: 'What is the first priority?',
        options: [
          {
            text: 'Open the airway with a jaw thrust while a colleague holds the head and neck in line, [[proc.airway-suctioning|suction]] the mouth, give high-concentration [[drug.oxygen|oxygen]] and assist breathing with a [[dev.bag-valve-mask|bag-valve mask]] if effort is inadequate',
            quality: 'best',
            feedback: 'The injured brain tolerates low oxygen very poorly: a single episode of [[find.hypoxemia|hypoxemia]] worsens the outcome of [[cond.traumatic-brain-injury|traumatic brain injury]]. Snoring means the tongue is blocking the airway, and a jaw thrust opens it without tilting a neck that may be injured. Airway and oxygen come before the neurological examination and before the leg.',
          },
          {
            text: 'Complete a full neurological examination and a head-to-toe survey so that nothing is missed before treatment starts',
            quality: 'poor',
            feedback: 'The survey matters, but he is obstructing his airway with a saturation of 86% now. Every minute of low oxygen adds injury to the brain. Fix the airway, then examine.',
          },
          {
            text: 'Fit a [[dev.cervical-collar|cervical collar]] and secure him to the stretcher, then start oxygen once he is in the ambulance',
            quality: 'poor',
            feedback: 'Protecting the spine is right, and it is done at the same time as the airway, not instead of it. Manual in-line support with the hands is enough while the airway is opened. Delaying oxygen to package him leaves the brain short of oxygen for several more minutes.',
          },
          {
            text: 'Tilt the head well back and insert a nasal airway to stop the snoring',
            quality: 'harmful',
            feedback: 'Head tilt moves a neck that must be assumed injured after this mechanism. A nasal airway is generally avoided when a fracture of the skull base is possible, as it is after a cracked helmet and blood in the mouth. A jaw thrust with an oral airway (if he tolerates it) achieves the same result more safely; see [[dev.airway-adjuncts]].',
          },
        ],
        after: 'With a jaw thrust, suction and assisted breaths the snoring stops and his saturation rises to 97%. The neck is held in line and [[proc.spinal-motion-restriction|spinal motion restriction]] is applied.',
      },
      {
        id: 'circulation',
        situation: [
          'In the ambulance his airway is clear with an oral airway and assisted ventilation.',
          'His skin is pale and cool. The left thigh is tense and swollen. The abdomen is soft. The pelvis has not been tested by rocking.',
          'Your partner says, "The low pressure is from the head injury, right?"',
        ],
        vitals: { hr: 126, bp: '88/52', rr: 14, spo2: 97, on: 'bag-valve mask with oxygen', etco2: 38, gcs: 7, other: ['Pale, cool skin', 'Pupils both 4 mm, reactive'] },
        question: 'How do you answer, and what do you do about the blood pressure?',
        options: [
          {
            text: 'Agree that the brain injury explains it, and leave the blood pressure alone because fluid could worsen brain swelling',
            quality: 'harmful',
            feedback: 'An isolated head injury in an adult rarely causes a low blood pressure; the usual cause is bleeding elsewhere. Leaving it untreated starves the injured brain, because [[phys.cerebral-perfusion-pressure|cerebral perfusion pressure]] is the mean arterial pressure minus the pressure inside the skull. Low blood pressure is one of the most damaging secondary insults in brain injury.',
          },
          {
            text: 'Start transport at once and deal with the blood pressure at the hospital',
            quality: 'acceptable',
            feedback: 'Not delaying on scene is right: he needs a trauma center. But 20 minutes with a systolic pressure of 88 mmHg is 20 minutes of poor brain perfusion. Splinting the thigh and starting fluid can be done on the move.',
          },
          {
            text: 'Explain that low pressure after trauma is bleeding until proven otherwise: splint the thigh, apply a pelvic binder if indicated, give [[drug.crystalloids|isotonic crystalloid]] per protocol to restore the systolic pressure, and transport without delay',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'A pale, cool patient with a fast pulse and a swollen thigh fits [[cond.hemorrhagic-shock|hemorrhagic shock]]; a [[cond.femoral-shaft-fracture|broken femur]] alone can hide a large blood loss. In severe brain injury the aim is to avoid hypotension: Brain Trauma Foundation guidance sets a higher systolic floor than in other trauma (at least 110 mmHg at his age). How this is balanced against limiting fluid in uncontrolled bleeding follows local trauma protocol.',
          },
          {
            text: 'Lay him flat with the legs raised and give repeated large fluid boluses until the pulse is below 100',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'The goal is right but the method is not. Raising the legs and lowering the head raises the pressure inside the skull, and chasing a normal pulse with unlimited crystalloid dilutes clotting factors in a bleeding patient. Give measured boluses against a blood pressure target and reassess.',
          },
        ],
        after: 'The thigh is splinted and fluid is running. His systolic pressure reaches 112 mmHg. You pre-alert the trauma center.',
      },
      {
        id: 'herniation',
        situation: [
          'Ten minutes from the hospital he stops pulling away from pain. A pinch now makes both arms extend stiffly and turn inward ([[find.abnormal-posturing|extensor posturing]]).',
          'The left pupil is 7 mm and does not react to light. The right is 3 mm and reactive.',
          'His breathing, when you pause the bag, is slow and irregular.',
        ],
        vitals: { hr: 48, bp: '188/102', rr: 8, spo2: 98, on: 'bag-valve mask with oxygen', etco2: 44, gcs: 4, other: ['Eyes 1, verbal 1, motor 2', 'Left pupil 7 mm, fixed', 'Irregular breathing'] },
        question: 'What is happening, and what do you do in the next minutes?',
        options: [
          {
            text: 'Ventilate as fast as possible to bring the end-tidal carbon dioxide down to about 20 mmHg and keep it there',
            quality: 'harmful',
            scope: VENTILATION,
            feedback: 'Carbon dioxide controls the width of the brain\'s arteries. Driving it very low narrows them so much that blood flow to an already injured brain falls into the range that causes ischemia. Prolonged deep hyperventilation is specifically advised against in severe brain injury; see [[phys.cerebral-autoregulation]].',
          },
          {
            text: 'Give a drug to bring the blood pressure down toward normal, because 188/102 mmHg could worsen the bleeding',
            quality: 'harmful',
            scope: ADVANCED,
            feedback: 'The high pressure is the body\'s reflex to push blood into a brain that is being squeezed. Lowering it removes that defense and cuts brain perfusion. The treatment is to lower the pressure inside the skull, not the pressure in the arteries.',
          },
          {
            text: 'Recognize [[cond.brain-herniation|herniation]]: raise the head of the stretcher about 30 degrees with the spine kept in line, loosen anything tight around the neck, take over ventilation with capnography, use brief mild hyperventilation only as a bridge if protocol allows, and tell the trauma center',
            quality: 'best',
            scope: VENTILATION,
            feedback: 'A fixed, dilated pupil with posturing and [[find.cushing-triad|Cushing\'s triad]] (high blood pressure, slow pulse, irregular breathing) means the brain is being pushed downward against the [[anat.brainstem|brainstem]]. Head elevation and a free neck improve venous drainage from the skull. Normal ventilation is the default; short, mild hyperventilation is a temporary rescue for active herniation while definitive treatment is arranged, guided by [[proc.capnography|capnography]].',
          },
          {
            text: 'Continue ventilation to a normal end-tidal carbon dioxide, keep him flat for the spine and drive faster',
            quality: 'acceptable',
            feedback: 'Normal ventilation and speed are sound, and nothing here makes him worse. The opportunity missed is the simple one: tilting the whole stretcher head-up keeps the spine in line and lowers the pressure inside the skull. The receiving team also needs to hear about the pupil before you arrive.',
          },
        ],
        after: 'With the stretcher tilted head-up and ventilation controlled, the end-tidal carbon dioxide settles at 34 mmHg. The trauma team and a neurosurgeon are waiting at the door.',
      },
      {
        id: 'resuscitation-room',
        situation: [
          'In the resuscitation room he is intubated with the neck held in line. A [[proc.fast-exam|bedside ultrasound of the abdomen]] shows no free fluid. The thigh is in a traction splint.',
          'The left pupil remains large and fixed. The CT scanner is ready.',
        ],
        vitals: { hr: 56, bp: '164/90', rr: 16, spo2: 99, on: 'ventilator, 100% oxygen', etco2: 35, gcs: 3, other: ['Sedated and intubated', 'Left pupil 7 mm, fixed', 'Glucose 148 mg/dL'] },
        question: 'What does the team add before and during the scan?',
        options: [
          {
            text: 'Give a high-dose [[drug.systemic-corticosteroids|corticosteroid]] to reduce the brain swelling',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Corticosteroids reduce swelling around tumors, but in traumatic brain injury they do not improve outcome, and high-dose treatment has been linked to more deaths. Guidelines for severe brain injury recommend against them.',
          },
          {
            text: 'Give hyperosmolar therapy per protocol ([[drug.hypertonic-saline|hypertonic saline]] or [[drug.mannitol|mannitol]]), keep the head up and the blood pressure supported, and go straight to [[proc.ct-head|CT]] with the neurosurgeon involved',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'A concentrated solution draws water out of brain tissue and lowers [[phys.intracranial-pressure|intracranial pressure]] for a short time, which buys the minutes needed for the scan and surgery. The choice of agent follows local protocol; mannitol also causes a large urine output, which matters in a patient who has been bleeding. The scan shows whether there is a collection a surgeon can remove.',
          },
          {
            text: 'Go to CT now and decide on any treatment for brain pressure once the images are seen',
            quality: 'acceptable',
            feedback: 'Fast imaging is essential and this does not delay it. But the signs of herniation are already clinical, and a temporizing treatment can be given on the way without waiting for a picture.',
          },
          {
            text: 'Hold the scan until the femur has been fixed in the operating room, because the leg is the proven source of blood loss',
            quality: 'poor',
            feedback: 'The bleeding is controlled for now with a splint and fluid, and his blood pressure is adequate. The fixed pupil is the time-critical finding. Fixing the fracture first could cost the hour in which the brain can still be saved.',
          },
        ],
        after: 'The CT shows a large collection of blood between the skull and the outer covering of the brain on the left ([[cond.epidural-hematoma|epidural hematoma]]) with marked midline shift. The operating room is called.',
      },
      {
        id: 'secondary-injury',
        situation: [
          'The operating room will be ready in 15 minutes. You are asked to "keep the brain safe" until then.',
          'The monitor shows a temperature of 38.4 °C. The ventilator is delivering a higher rate than was set in the resuscitation room.',
        ],
        vitals: { hr: 62, bp: '118/70', rr: 22, spo2: 99, on: 'ventilator, 100% oxygen', temp: 38.4, etco2: 27, gcs: 3, other: ['Sedated and intubated', 'Glucose 152 mg/dL'] },
        question: 'Which plan best protects the brain from secondary injury?',
        options: [
          {
            text: 'Keep the ventilator rate as it is: a lower carbon dioxide can only help a swollen brain',
            quality: 'poor',
            scope: VENTILATION,
            feedback: 'An end-tidal value of 27 mmHg is now below the usual target and is narrowing the brain\'s arteries more than intended. Outside a brief rescue, the aim is low-normal carbon dioxide. Unplanned over-ventilation is a common and avoidable secondary insult.',
          },
          {
            text: 'Keep him head-up with the neck in line and return ventilation to a normal carbon dioxide; leave the temperature and blood pressure for the anesthesia team',
            quality: 'acceptable',
            scope: VENTILATION,
            feedback: 'Position and ventilation are corrected, which matters most in these minutes. Fever raises the brain\'s demand for oxygen, and the blood pressure has drifted down after sedation; both are worth acting on now.',
          },
          {
            text: 'Lower the head to flat and reduce the sedation so that the neurosurgeon can examine him properly',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Lying flat raises the pressure inside the skull, and a patient who coughs and strains against the ventilator raises it further. The diagnosis is made and surgery is planned; an examination off sedation adds risk without changing the plan.',
          },
          {
            text: 'Run a checklist: head up 30 degrees and neck in line, oxygen saturation and carbon dioxide in the normal range, systolic pressure kept at or above target, adequate sedation, fever treated, glucose and sodium checked',
            quality: 'best',
            feedback: 'The first injury happened at the roadside; everything since is about preventing a second one. Low oxygen, low blood pressure, carbon dioxide that is too high or too low, fever, low or very high [[lab.glucose|glucose]] and a falling [[lab.sodium|sodium]] each worsen [[cond.raised-intracranial-pressure|raised intracranial pressure]] or brain oxygen supply. None needs special equipment, only attention.',
          },
        ],
        after: 'Ventilation is corrected, the fever is treated and the blood pressure is supported. He goes to the operating room for removal of the hematoma, with the femur to be fixed afterwards.',
      },
    ],
    debrief: {
      diagnosis: 'Severe [[cond.traumatic-brain-injury|traumatic brain injury]] with an [[cond.epidural-hematoma|epidural hematoma]], [[cond.raised-intracranial-pressure|raised intracranial pressure]] and [[cond.brain-herniation|herniation]], together with [[cond.hemorrhagic-shock|hemorrhagic shock]] from a femoral fracture.',
      points: [
        'Airway and oxygen first, with the neck held in line. One episode of low oxygen or low blood pressure worsens the outcome of a severe brain injury.',
        'Low blood pressure after trauma is bleeding until proven otherwise; an isolated head injury rarely explains it in an adult.',
        '[[phys.cerebral-perfusion-pressure|Cerebral perfusion pressure]] is mean arterial pressure minus intracranial pressure: support the first and lower the second.',
        'A fixed, dilated pupil, [[find.abnormal-posturing|posturing]] and [[find.cushing-triad|Cushing\'s triad]] mean herniation. Raise the head, free the neck, control ventilation and get to a neurosurgeon.',
        'Ventilate to a normal carbon dioxide. Brief, mild hyperventilation is a bridge during active herniation only; hyperosmolar therapy ([[drug.hypertonic-saline]] or [[drug.mannitol]]) is another bridge, per protocol.',
        'Preventing secondary injury is a checklist: oxygen, blood pressure, carbon dioxide, position, temperature, glucose, sodium.',
      ],
      pitfalls: [
        'Blaming a low blood pressure on the head injury and missing the bleeding.',
        'Lowering a high blood pressure that is a reflex defending brain perfusion.',
        'Over-ventilating by hand: under stress, rescuers squeeze the bag too fast.',
        'Giving corticosteroids for traumatic brain swelling.',
      ],
    },
    refs: ['cond.traumatic-brain-injury', 'cond.epidural-hematoma', 'cond.raised-intracranial-pressure', 'cond.brain-herniation', 'find.cushing-triad', 'find.abnormal-posturing', 'phys.cerebral-perfusion-pressure', 'phys.intracranial-pressure', 'drug.mannitol', 'drug.hypertonic-saline', 'proc.capnography', 'tool.gcs-pupil-trainer'],
    sources: ['src.tbi-btf-2017', 'src.atls-10', 'src.gcs-1974'],
    review: 'draft',
  },

  // ───────────────────────── 8. Spinal cord injury with neurogenic shock ─────────────────────────
  {
    id: 'nervous.case.spinal-injury-neurogenic-shock',
    system: 'nervous',
    title: 'Diving injury with hypotension and bradycardia',
    teaser: 'A 19-year-old pulled from a lake who cannot feel his legs',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'respiratory-therapist', 'medical-student'],
    difficulty: 3,
    patient: [
      '19-year-old man who dove head-first from a dock into shallow water and struck the bottom. Friends pulled him out face-up within seconds; he did not inhale water.',
      'History: none. Medicines: none. Allergies: none known. He had two beers this afternoon.',
      'He is lying on the grass at the lake shore, awake, saying, "I can\'t feel my legs."',
    ],
    stages: [
      {
        id: 'shore',
        situation: [
          'He is alert, oriented and frightened. He has pain in the back of the neck and cannot move his legs.',
          'A friend is about to help him sit up "to get his breath". The air is cool and he is wet.',
        ],
        vitals: { hr: 62, bp: '104/60', rr: 22, spo2: 96, on: 'room air', gcs: 15, other: ['Neck pain', 'No leg movement'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Help him to sit up so that he can breathe more easily, then examine his neck',
            quality: 'harmful',
            feedback: 'Neck pain with paralysis after an axial load means an unstable injury of the cervical spine until proven otherwise. Sitting him up moves the injured segment and can extend damage to the [[anat.spinal-cord|spinal cord]]. If the cord is injured high in the back or neck, sitting up can also drop his blood pressure sharply.',
          },
          {
            text: 'Ask him to turn his head gently from side to side to see whether the neck needs protecting',
            quality: 'harmful',
            feedback: 'Testing neck movement is only for patients with no pain, no neurological symptoms and a clear head, used to rule an injury out. He has neck pain and cannot move his legs: the injury is already declared, and movement can only worsen it.',
          },
          {
            text: 'Hold his head and neck still in the position found, tell him not to move, assess airway and breathing, and prepare [[proc.spinal-motion-restriction|spinal motion restriction]] while keeping him warm',
            quality: 'best',
            feedback: 'Manual support with the hands is the fastest protection and lets the assessment continue. The first cord injury has happened; the aim now is to prevent a second one from movement, low oxygen or low blood pressure. Drying and covering him matters because a [[cond.spinal-cord-injury|spinal cord injury]] can remove the body\'s ability to keep warm below the injury.',
          },
          {
            text: 'Apply a [[dev.cervical-collar|cervical collar]] and carry out the neurological examination once he is in the ambulance',
            quality: 'acceptable',
            feedback: 'A collar with in-line handling is reasonable, and moving to a warm ambulance helps. A collar alone does not hold the neck still, so hands stay on the head during the move. A first look at breathing should not wait for the ambulance.',
          },
        ],
        after: 'His head is held in line, a collar is fitted, he is moved flat as one unit onto a scoop stretcher, dried and covered with blankets.',
      },
      {
        id: 'level',
        situation: [
          'He can shrug his shoulders, bend both elbows and lift his wrists. He cannot straighten his elbows, grip your fingers or move his legs.',
          'He feels touch on his shoulders and the thumb side of his forearms, but not on his little fingers, his chest below the collarbones or his legs.',
          'His abdomen rises with each breath while the chest wall barely moves. He speaks in short sentences and his cough is weak.',
        ],
        vitals: { hr: 58, bp: '98/56', rr: 24, spo2: 95, on: 'room air', gcs: 15, other: ['Abdominal (diaphragm-only) breathing', 'Weak cough'] },
        question: 'What does this examination tell you, and what is the main risk in the next hour?',
        options: [
          {
            text: 'The level is in the lower back, because his legs are affected; the main risk is loss of bladder control',
            quality: 'poor',
            feedback: 'The level is set by the highest function lost, not the lowest. His hands and triceps are weak and feeling stops high on the chest, which places the injury in the neck. Reading it as a low injury would miss the threat to breathing.',
          },
          {
            text: 'The injury is in the lower neck (about the sixth or seventh cervical segment): the diaphragm works but the chest wall muscles do not, so watch for breathing failure and be ready to assist',
            quality: 'best',
            feedback: 'Elbow bending and wrist lifting are preserved while elbow straightening and grip are lost, which places the level in the lower neck; see [[anat.dermatomes-and-myotomes]] and [[tool.dermatome-reflex-lab]]. The [[anat.diaphragm|diaphragm]] is supplied from the third to fifth cervical segments, so it still works, but the muscles between the ribs are paralyzed. Breaths are shallow, the cough is weak and he can tire; swelling in the cord can also move the level upward over hours.',
          },
          {
            text: 'The injury is in the neck; record the level and repeat the limb examination every 30 minutes',
            quality: 'acceptable',
            feedback: 'The level is right and repeat examinations are worthwhile because the level can rise. What is missing is the consequence: breathing is the function to watch most closely, with rate, saturation, [[proc.capnography|capnography]] where available and how many words he manages per breath.',
          },
          {
            text: 'Give high-flow oxygen and sit him at 45 degrees to make abdominal breathing easier',
            quality: 'harmful',
            feedback: 'Oxygen is reasonable, but sitting up is not. With paralyzed abdominal muscles the diaphragm works better when the patient lies flat, because the abdominal contents hold it in a good position; sitting up can make breathing worse, moves the spine and lowers the blood pressure.',
          },
        ],
        after: 'He stays flat and in line with supplemental [[drug.oxygen|oxygen]]. You count his breathing rate and watch his chest continuously during transport.',
      },
      {
        id: 'shock',
        situation: [
          'Fifteen minutes into transport he says he feels faint.',
          'His arms are cool, but his legs and trunk are warm, dry and pink. There is no visible bleeding; the abdomen is soft, and the pelvis and thighs look normal. He cannot feel his abdomen.',
        ],
        vitals: { hr: 46, bp: '78/40', rr: 24, spo2: 96, on: 'oxygen by mask', temp: 35.6, gcs: 15, other: ['Warm, dry, pink skin below the injury', 'No external bleeding'] },
        question: 'How do you interpret and treat the low blood pressure?',
        options: [
          {
            text: 'Suspect [[cond.neurogenic-shock|neurogenic shock]] but keep looking for bleeding: keep him flat and warm, give a measured [[drug.crystalloids|crystalloid]] bolus per protocol, prepare [[atropine]] and a vasopressor per protocol or medical direction, and pre-alert the trauma center',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'A cord injury above the mid-chest cuts the sympathetic outflow: blood vessels relax and the heart loses its drive to speed up, so the pressure and the pulse fall together and the skin stays warm and dry; see [[phys.autonomic-control]]. Bleeding usually gives a fast pulse and cold, clammy skin. But he cannot feel his abdomen, so a hidden injury is not excluded, and trauma teams treat low pressure as bleeding until it is ruled out. Low blood pressure also starves the injured cord.',
          },
          {
            text: 'Give repeated large fluid boluses until the systolic pressure is above 110 mmHg',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'The blood volume is not the main problem; the vessels have widened. Some fluid is appropriate, but large volumes cannot fill a relaxed circulation and can overload the lungs of a patient whose breathing is already weak. Once volume is adequate, a vasopressor addresses the cause.',
          },
          {
            text: 'Treat it as [[cond.hemorrhagic-shock|hemorrhagic shock]] and give a first fluid bolus while you re-examine for bleeding',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Assuming bleeding is the safe default in trauma and the first bolus is the same. The slow pulse and warm, dry skin point away from blood loss, though, and recognizing the pattern early stops the cycle of bolus after bolus.',
          },
          {
            text: 'Accept the blood pressure because he is awake and talking, and concentrate on a smooth ride',
            quality: 'poor',
            feedback: 'Being awake shows the brain is perfused for now; it says nothing about the swollen spinal cord, where low pressure adds ischemic damage to the mechanical injury. He is also symptomatic. Hypotension after cord injury is treated.',
          },
        ],
        after: 'After one bolus the pressure is 88/48 mmHg with a pulse of 50. The trauma center accepts him and has a vasopressor infusion ready.',
      },
      {
        id: 'trauma-bay',
        situation: [
          'In the trauma bay a [[proc.fast-exam|bedside ultrasound]] shows no free fluid in the abdomen or around the heart, and the chest and pelvis radiographs show no injury.',
          'When his mouth is suctioned his pulse drops briefly to 34. His bladder is distended.',
        ],
        vitals: { hr: 48, bp: '84/46', rr: 26, spo2: 94, on: 'oxygen by mask', temp: 35.4, gcs: 15, other: ['Pulse fell to 34 during suctioning', 'Shallow breathing, speaks 3–4 words per breath'] },
        question: 'What is the plan now?',
        options: [
          {
            text: 'Start a vasopressor such as [[norepinephrine]] to a blood pressure target, keep [[atropine]] at hand for suctioning, warm him, place a [[proc.urinary-catheterization|urinary catheter]], image the whole spine and involve spinal surgery and critical care early because of his breathing',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'With bleeding looked for and not found, the vasopressor replaces the lost vessel tone. Suctioning stimulates the vagus nerve, and without sympathetic opposition the pulse can fall dangerously, so the antidote is ready. He cannot empty his bladder or keep himself warm. Falling saturation and shorter sentences warn that he may need [[proc.endotracheal-intubation|intubation]], done with the neck held in line. Blood pressure targets after cord injury vary between centers.',
          },
          {
            text: 'Give high-dose [[methylprednisolone]] at once to protect the spinal cord',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'High-dose corticosteroid for acute cord injury was once widespread, but the evidence of benefit is weak and infection and other complications are a concern. Many guidelines no longer recommend it routinely, and practice varies; it is a specialist decision, not an emergency reflex, and it does nothing for the blood pressure or breathing.',
          },
          {
            text: 'Continue fluid boluses and send him for imaging of the spine before starting any other treatment',
            quality: 'poor',
            feedback: 'Imaging is needed, but he would leave the bay with an untreated low pressure, a slow pulse that drops with stimulation and tiring breathing. A scanner is a poor place for a pulse of 34 or a respiratory arrest. Stabilize, then scan.',
          },
          {
            text: 'Tilt the bed head-down to raise the blood pressure while the infusion is prepared',
            quality: 'harmful',
            feedback: 'Head-down tilt pushes the abdominal contents against the diaphragm, the only breathing muscle he has left, and can tip him into respiratory failure. It also raises the risk of regurgitation and aspiration in a patient with a weak cough.',
          },
        ],
        after: 'On a vasopressor infusion his pressure is 108/62 mmHg with a pulse of 58. Imaging shows a fracture-dislocation in the lower cervical spine with cord compression. He goes to intensive care under the spinal team.',
      },
    ],
    debrief: {
      diagnosis: 'Cervical [[cond.spinal-cord-injury|spinal cord injury]] from a diving accident, with [[cond.neurogenic-shock|neurogenic shock]] and weak breathing from paralysis of the chest wall muscles.',
      points: [
        'Neck pain with weakness or numbness after trauma: hold the head still, keep the patient flat and in line, and never test movement.',
        'Find the level from the highest function lost. Preserved elbow bending with lost elbow straightening and grip points to the lower neck; practice in [[tool.dermatome-reflex-lab]].',
        'A neck injury can leave the diaphragm as the only breathing muscle: abdominal breathing, a weak cough and short sentences are warnings, and the level can rise as the cord swells.',
        'Neurogenic shock is low pressure with a slow or normal pulse and warm, dry skin, from loss of sympathetic tone. Hemorrhagic shock is low pressure with a fast pulse and cold, clammy skin. Both can be present.',
        'In trauma, bleeding is looked for before low pressure is blamed on the cord. Then: measured fluid, vasopressor, [[atropine]] for bradycardia, per protocol.',
        'He cannot feel pain below the injury, so the examination of the abdomen is unreliable; he also cannot keep warm or empty his bladder.',
      ],
      pitfalls: [
        'Sitting the patient up or tilting him head-down.',
        'Pouring in fluid for a problem of vessel tone.',
        'Unexpected severe bradycardia during suctioning or intubation.',
        'Confusing neurogenic shock (a circulation problem) with spinal shock (temporary loss of reflexes below the injury).',
      ],
    },
    refs: ['cond.spinal-cord-injury', 'cond.neurogenic-shock', 'cond.hemorrhagic-shock', 'proc.spinal-motion-restriction', 'dev.cervical-collar', 'anat.spinal-cord', 'anat.dermatomes-and-myotomes', 'phys.autonomic-control', 'anat.autonomic-nervous-system', 'tool.dermatome-reflex-lab', 'norepinephrine', 'atropine'],
    sources: ['src.atls-10', 'src.kandel-neural-science', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 9. Meningitis on the ward ─────────────────────────
  {
    id: 'nervous.case.meningitis-ward',
    system: 'nervous',
    title: 'Fever, neck stiffness and confusion',
    teaser: 'A 21-year-old admitted overnight with "flu" who no longer knows where she is',
    setting: 'ward',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor', 'paramedic'],
    difficulty: 2,
    patient: [
      '21-year-old woman, a college student living in a residence hall, admitted to a medical ward six hours ago with fever, headache and vomiting, labeled as a viral illness with dehydration.',
      'History: none. Medicines: an oral contraceptive. Allergies: none known. Her vaccination record is not available.',
      'On admission she was alert and oriented and was given intravenous fluid and [[drug.acetaminophen|acetaminophen]].',
    ],
    stages: [
      {
        id: 'ward-round',
        situation: [
          'On your routine check she is lying still with the lights off and a blanket over her eyes. She says the light hurts and her headache is the worst she has had.',
          'She gives the wrong month and thinks she is in her residence hall. When you lift her head from the pillow her neck resists and she cries out.',
          'There are four small dark red spots on her shins that were not recorded on admission.',
        ],
        vitals: { hr: 118, bp: '104/62', rr: 22, spo2: 97, on: 'room air', temp: 39.6, gcs: 14, other: ['Newly confused', 'Neck stiff', 'New spots on the shins'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Give the next dose of acetaminophen, dim the room further and recheck her temperature in an hour',
            quality: 'harmful',
            feedback: 'Fever with [[find.headache|severe headache]], [[find.neck-stiffness|neck stiffness]] and new confusion is [[cond.meningitis|meningitis]] until proven otherwise, and bacterial meningitis can kill within hours. Treating the temperature and waiting lets the infection and the swelling of the brain progress. The admission label no longer fits what you see.',
          },
          {
            text: 'Record a full set of observations, document the change and mention it to the physician on the morning round',
            quality: 'poor',
            feedback: 'The observations are needed, but the round may be hours away. New confusion is an acute change in the brain, and with fever and a stiff neck it calls for a physician at the bedside now.',
          },
          {
            text: 'Call the physician to the bedside urgently for suspected meningitis with possible [[cond.sepsis|sepsis]]; meanwhile record the Glasgow Coma Scale score, pupils and glucose, press a glass on the spots to see whether they fade, and start droplet [[proc.isolation-precautions|isolation precautions]]',
            quality: 'best',
            feedback: 'Stating the suspected diagnosis gets the right response. Spots that do not fade under pressure ([[find.petechiae-and-purpura|petechiae]]) suggest bacteria in the bloodstream and add urgency. Glucose is checked in every confused patient. A mask and a single room protect staff and other patients until the cause is known.',
          },
          {
            text: 'Check a glucose, repeat the observations and call the physician if they are still abnormal in 15 minutes',
            quality: 'acceptable',
            feedback: 'Glucose is the right first test for confusion, and the delay is short. But the findings already meet any reasonable threshold to escalate; a second set of observations will not change the need for a physician and for treatment.',
          },
        ],
        after: 'The spots do not fade under a glass. Glucose is 112 mg/dL. The physician arrives within minutes.',
      },
      {
        id: 'first-hour',
        situation: [
          'The physician confirms neck stiffness. There is no weakness, no seizure, the pupils are equal and reactive, and she can be roused easily.',
          'A junior colleague suggests: "CT of the head first, then [[proc.lumbar-puncture|lumbar puncture]], then antibiotics once we know what it is." The scanner has a 90-minute wait.',
        ],
        vitals: { hr: 122, bp: '100/58', rr: 24, spo2: 96, on: 'room air', temp: 39.7, gcs: 14, other: ['No focal weakness', 'Pupils equal and reactive'] },
        question: 'What is the right order of events?',
        options: [
          {
            text: 'Follow the suggested order so that the cerebrospinal fluid is not altered by antibiotics before it is collected',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'This puts the purity of a test ahead of the patient. Delay to antibiotics in bacterial meningitis is linked to worse outcomes, and the scan alone is 90 minutes away. Blood cultures taken before the first dose preserve much of the diagnostic information.',
          },
          {
            text: 'Take [[lab.blood-culture|blood cultures]], perform the lumbar puncture within the next few minutes if it can be done at once, then give antibiotics and a corticosteroid immediately afterwards',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'When a lumbar puncture can truly be done straight away and nothing forbids it, sampling just before the first dose gives the best chance of identifying the organism. The risk is that "a few minutes" stretches. If anything delays the procedure, treatment goes first.',
          },
          {
            text: 'Give oral antibiotics now and arrange the tests for later in the day',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'The urgency is right but the route is wrong: she is vomiting, and meningitis needs high concentrations in the cerebrospinal fluid that require intravenous treatment. Cultures before the first dose are also lost.',
          },
          {
            text: 'Take blood cultures, then start empirical intravenous antibiotics with [[drug.systemic-corticosteroids|dexamethasone]] per local protocol without waiting for imaging, start the [[proc.sepsis-bundle|sepsis bundle]], and do the lumbar puncture as soon as it is safe',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Treatment is never delayed for tests in suspected bacterial meningitis. Dexamethasone is given with or just before the first antibiotic dose in adults in many guidelines because it reduces inflammatory damage. A scan before lumbar puncture is for selected patients, such as those with focal neurological signs, new seizures, a markedly reduced conscious level or severe immune compromise; the exact criteria differ between guidelines. A non-fading rash with shock or abnormal clotting can also be a reason to postpone the puncture.',
          },
        ],
        after: 'Blood cultures are drawn and the first doses are given within 30 minutes. Clotting tests and the [[lab.platelet-count|platelet count]] are acceptable, and a lumbar puncture is done without a prior scan.',
      },
      {
        id: 'csf',
        situation: [
          'The cerebrospinal fluid is cloudy as it drips into the tubes. The laboratory telephones the first results an hour later.',
        ],
        vitals: { hr: 114, bp: '106/60', rr: 22, spo2: 97, on: 'room air', temp: 39.1, gcs: 14 },
        results: [
          { label: 'Opening pressure', value: '31 cm of water', note: 'raised' },
          { id: 'lab.csf-analysis', label: 'CSF white cells', value: '2,400 per microliter, 92% neutrophils', note: 'very high; normally almost no cells' },
          { id: 'lab.csf-analysis', label: 'CSF protein', value: '290 mg/dL', note: 'markedly raised' },
          { id: 'lab.csf-analysis', label: 'CSF glucose', value: '21 mg/dL', note: 'low: about one fifth of the blood value' },
          { id: 'lab.glucose', label: 'Blood glucose (same time)', value: '108 mg/dL' },
          { label: 'Gram stain', value: 'Bacteria seen; identification and culture pending', note: 'teaching result' },
          { id: 'lab.lactate', label: 'Blood lactate', value: '3.1 mmol/L', note: 'raised' },
        ],
        question: 'How do you read the cerebrospinal fluid?',
        options: [
          {
            text: 'Bacterial pattern: continue the antibiotics and dexamethasone, and narrow the antibiotic when the organism and its sensitivities are known',
            quality: 'best',
            feedback: 'Cloudy fluid, thousands of white cells that are mostly neutrophils, a high protein and a glucose far below the blood value are the classic pattern of bacterial meningitis; see [[lab.csf-analysis]]. Bacteria and white cells consume glucose, which is why the fluid value is compared with a blood glucose taken at the same time. Culture and [[lab.susceptibility-testing|susceptibility testing]] then allow treatment to be narrowed ([[proc.antimicrobial-stewardship|antimicrobial stewardship]]).',
          },
          {
            text: 'Viral pattern: stop the antibiotics and treat the symptoms',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Viral meningitis typically gives clear fluid with a modest rise in white cells that are mostly lymphocytes, a normal or mildly raised protein and a normal glucose. None of that is present. Stopping antibiotics here would be life-threatening.',
          },
          {
            text: 'Probably bacterial: continue treatment, and ask whether antiviral cover for [[cond.encephalitis|encephalitis]] should be added because she is confused',
            quality: 'acceptable',
            feedback: 'The reading is right and the question is a fair one: confusion can mean the brain tissue itself is involved, and some teams cover for viral encephalitis until tests return. With this strongly bacterial fluid the confusion is explained, so many would not add it; it is a senior decision.',
          },
          {
            text: 'Uncertain: the antibiotics given before the puncture make the result unreliable, so repeat the lumbar puncture tomorrow before deciding',
            quality: 'poor',
            feedback: 'A dose of antibiotic shortly before sampling can make the culture negative, but it does not erase the cell count, protein and glucose within an hour. The result is clear and treatment decisions do not wait for a repeat.',
          },
        ],
        after: 'Treatment continues. Infection control is informed and she stays in a single room with droplet precautions.',
      },
      {
        id: 'deterioration',
        situation: [
          'Two hours later she has a generalized convulsion lasting about two minutes that stops on its own.',
          'Afterwards she is drowsy, opens her eyes only to pain and makes sounds without words. Her hands and feet are cold and the spots on her legs have spread and joined together.',
        ],
        vitals: { hr: 136, bp: '82/44', rr: 28, spo2: 93, on: 'room air', temp: 39.4, gcs: 9, other: ['Eyes 2, verbal 2, motor 5', 'Cold hands and feet', 'Spreading rash', 'Glucose 96 mg/dL'] },
        question: 'What now?',
        options: [
          {
            text: 'Give a [[drug.benzodiazepines|benzodiazepine]] now in case the seizure returns, and move her to a quieter room',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'The seizure has stopped, so a sedative now treats nothing and deepens her drowsiness with an unprotected airway. Emergency seizure treatment is for a convulsion that continues or recurs ([[cond.status-epilepticus]]). The larger problem, shock, is unaddressed.',
          },
          {
            text: 'Call the rapid response and critical care teams; place her on her side, give [[drug.oxygen|oxygen]] and support the airway; give [[drug.crystalloids|intravenous fluid]] for shock per the sepsis protocol; recheck glucose and have seizure treatment ready',
            quality: 'best',
            feedback: 'She now has two threats: a brain complication of meningitis (a [[cond.seizure|seizure]] and a falling conscious level, possibly [[cond.raised-intracranial-pressure|raised intracranial pressure]]) and [[cond.septic-shock|septic shock]] with a spreading rash. Both need intensive care. A score of 9 and falling means the airway may not stay safe, so the people who can secure it are called now.',
          },
          {
            text: 'Arrange an urgent CT of the head to look for a cause of the seizure, and escort her to the scanner',
            quality: 'poor',
            feedback: 'Imaging will be wanted, but she is in shock with a falling conscious level. Taking her off the ward before the airway and circulation are supported risks an arrest in the corridor. Resuscitate first; critical care decides when it is safe to scan.',
          },
          {
            text: 'Start a fluid bolus and increase observations to every 15 minutes, and call for help if she does not improve',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Fluid is the right first treatment for the circulation and can start under most sepsis protocols. The call for help should go out at the same time: a seizure, a score of 9 and a systolic pressure of 82 mmHg already meet criteria for an emergency response.',
          },
        ],
        after: 'The critical care team intubates her to protect the airway, continues resuscitation and transfers her to intensive care.',
      },
      {
        id: 'contacts',
        situation: [
          'The next morning her roommate and her parents arrive. The roommate asks whether she can catch it. A colleague who helped with the airway before masks were worn asks the same.',
          'The laboratory has not yet named the organism.',
        ],
        question: 'How are the contacts handled?',
        options: [
          {
            text: 'Reassure everyone that meningitis is not contagious once the patient is in hospital',
            quality: 'harmful',
            feedback: 'Some bacteria that cause meningitis spread in respiratory droplets, and close contacts of those cases have a raised risk in the following days. False reassurance could leave a household contact or an exposed colleague unprotected.',
          },
          {
            text: 'Advise all visitors and all ward staff to take an antibiotic today to be safe',
            quality: 'poor',
            feedback: 'Preventive antibiotics are for defined close contacts of particular organisms, not for everyone who was nearby. Blanket treatment exposes people to side effects and drives resistance without benefit. The decision belongs to the public health and infection control teams.',
          },
          {
            text: 'Tell them the organism is not yet known and to see their own doctors if they feel unwell',
            quality: 'acceptable',
            feedback: 'This is honest, and the warning signs (fever, headache, stiff neck, rash) are worth giving. It leaves the contacts to act alone. The hospital has a duty to report and a team whose job is to trace and advise them.',
          },
          {
            text: 'Report the case to infection control and public health as local rules require, keep droplet precautions in place, record who had close contact, and let those teams decide who is offered preventive antibiotics or [[proc.vaccination|vaccination]]',
            quality: 'best',
            feedback: 'Suspected bacterial meningitis is a notifiable disease in most jurisdictions. Whether contacts need preventive treatment depends on the organism and on how close the contact was, such as sharing a room or unprotected exposure to airway secretions. Droplet precautions usually continue until a period of effective antibiotic treatment has passed, per local policy.',
          },
        ],
        after: 'Public health traces her close contacts. She improves over the following days and has a hearing test arranged before discharge, because hearing loss is a recognized complication.',
      },
    ],
    debrief: {
      diagnosis: 'Acute bacterial [[cond.meningitis|meningitis]] with bloodstream infection, complicated by a [[cond.seizure|seizure]] and [[cond.septic-shock|septic shock]].',
      points: [
        'Fever, headache, [[find.neck-stiffness|neck stiffness]] and a change in mental state: not every patient has all of them, and any combination deserves an urgent review.',
        'A rash that does not fade under pressure with fever is an emergency.',
        'Blood cultures, then antibiotics and dexamethasone per local protocol. Neither a scan nor a [[proc.lumbar-puncture|lumbar puncture]] is allowed to delay the first dose.',
        'Bacterial cerebrospinal fluid: cloudy, many neutrophils, high protein, glucose low compared with blood. Viral: clear, lymphocytes, normal glucose ([[lab.csf-analysis]]).',
        'Watch for seizures, a falling conscious level and shock; these patients can deteriorate after treatment has started.',
        'Use droplet precautions and report the case so that close contacts are assessed.',
      ],
      pitfalls: [
        'Holding on to an admission label ("viral illness") after the picture has changed.',
        'Waiting for a scan before giving antibiotics.',
        'Expecting every sign to be present before thinking of meningitis; signs can be subtle in older adults and people with weak immune systems.',
        'Forgetting the blood glucose that the cerebrospinal fluid glucose is compared with.',
      ],
    },
    refs: ['cond.meningitis', 'cond.encephalitis', 'cond.sepsis', 'cond.septic-shock', 'cond.seizure', 'find.neck-stiffness', 'find.headache', 'find.petechiae-and-purpura', 'proc.lumbar-puncture', 'lab.csf-analysis', 'lab.blood-culture', 'proc.isolation-precautions', 'anat.meninges'],
    sources: ['src.meningitis-escmid-2016', 'src.ssc-2021', 'src.openstax-microbiology'],
    review: 'draft',
  },

  // ───────────────────────── 10. Delirium in an older adult ─────────────────────────
  {
    id: 'nervous.case.delirium-older-adult',
    system: 'nervous',
    title: 'New confusion on the ward',
    teaser: 'An 84-year-old pulling out her drip two nights after hip surgery',
    setting: 'ward',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor', 'general'],
    difficulty: 2,
    patient: [
      '84-year-old woman, two days after surgical repair of a [[cond.hip-fracture|hip fracture]] from a fall at home.',
      'History: high blood pressure, osteoarthritis, hearing loss (wears two hearing aids), reading glasses. Her daughter says she is "a little forgetful with names" but manages her own shopping, cooking and bills.',
      'Medicines in hospital: [[morphine]] as needed for pain (started after surgery), [[diphenhydramine]] at night for sleep (started yesterday), [[drug.acetaminophen|acetaminophen]] as needed, her usual blood pressure tablet, and a preventive dose of [[enoxaparin]].',
      'Allergies: none known. She does not drink alcohol.',
    ],
    stages: [
      {
        id: 'night',
        situation: [
          'At 2 a.m. she is trying to climb out of bed and has pulled out her intravenous line. She says she must get home to feed the children and does not recognize that she is in hospital.',
          'She cannot follow your questions for more than a few seconds and keeps picking at the sheets. During the day she was described as "pleasant and chatty".',
          'A colleague says, "She has dementia. They all get like this at night. Just chart it."',
        ],
        vitals: { hr: 104, bp: '148/84', rr: 20, spo2: 94, on: 'room air', temp: 37.4, gcs: 14, other: ['Inattentive, disoriented', 'Hearing aids and glasses are in the bedside drawer'] },
        question: 'How do you respond?',
        options: [
          {
            text: 'Chart "confused, known dementia" and keep the bed rails up',
            quality: 'poor',
            feedback: 'She has no diagnosis of [[cond.dementia|dementia]], and dementia does not appear overnight. Confusion that starts within hours or days, fluctuates and comes with poor attention is [[find.delirium|delirium]], which has a cause that can be found and treated. Labeling it as dementia stops the search.',
          },
          {
            text: 'Ask the physician for a sedative so that she sleeps and stays safely in bed',
            quality: 'harmful',
            feedback: 'Sedation hides the sign without treating the cause, and in older adults it can deepen and prolong delirium, depress breathing and cause falls. [[drug.benzodiazepines|Benzodiazepines]] in particular are a recognized trigger. Nothing has yet been checked to explain why she is confused.',
          },
          {
            text: 'Stay with her and speak calmly, and reassess in the morning when she has slept',
            quality: 'acceptable',
            feedback: 'A calm presence is the right first response and may settle her. But delirium is a sign of an acute illness or drug effect, and some causes, such as low oxygen, low glucose or infection, cannot wait until morning. Assess now.',
          },
          {
            text: 'Treat it as delirium until proven otherwise: stay with her, check observations, glucose, pain and attention, compare with her daytime state, put in her hearing aids and glasses, and ask the physician to review tonight',
            quality: 'best',
            feedback: 'Acute onset, fluctuation and inattention are the core of delirium, and it is a medical emergency in the sense that something has caused it. The quick checks rule out the immediately dangerous causes; see [[find.altered-mental-status]]. Giving back her hearing and sight is treatment, not courtesy: a person who cannot hear or see the ward will misread it.',
          },
        ],
        after: 'With her hearing aids in and a nurse sitting beside her she becomes less frightened, though still disoriented. Glucose is 118 mg/dL. The physician comes to review her.',
      },
      {
        id: 'triggers',
        situation: [
          'The review finds that she grimaces when the hip is moved but says "no" when asked about pain. She has not opened her bowels for four days and her lower abdomen is full and tender.',
          'A [[proc.bladder-scan|bladder scan]] shows 720 mL. Her mouth is dry and she drank little yesterday. The chest is clear and the wound is clean.',
        ],
        vitals: { hr: 100, bp: '144/82', rr: 18, spo2: 95, on: 'room air', temp: 37.5, gcs: 14 },
        results: [
          { id: 'lab.sodium', label: 'Sodium', value: '134 mmol/L', note: 'just below the illustrative adult interval' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.2 mg/dL', note: 'up from 0.8 mg/dL on admission' },
          { id: 'lab.wbc-count', label: 'White cell count', value: '9.4 ×10⁹/L', note: 'inside the illustrative adult interval' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '10.1 g/dL', note: 'lower than before surgery' },
          { id: 'lab.urinalysis', label: 'Urine dipstick', value: 'Trace leukocytes, nitrite negative', note: 'no urinary symptoms reported before tonight' },
        ],
        question: 'What explains the delirium, and what is the plan?',
        options: [
          {
            text: 'Several triggers at once: relieve the [[cond.urinary-retention|urinary retention]], treat the [[find.constipation|constipation]], give regular non-sedating pain relief, stop the diphenhydramine and review the opioid, encourage fluids, and keep looking for infection',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Delirium in an older adult rarely has a single cause; it is usually a vulnerable brain plus several stresses from different body systems. Here they are a full bladder, constipation, undertreated pain, dehydration with a rising [[lab.creatinine|creatinine]], and two new drugs that act on the brain. Diphenhydramine blocks acetylcholine, a transmitter needed for attention, and is a common trigger in older people; opioids cause both constipation and retention. Each one is fixable.',
          },
          {
            text: 'Start antibiotics for a [[cond.urinary-tract-infection|urinary tract infection]] on the basis of the dipstick',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'A trace of leukocytes with a negative nitrite and no urinary symptoms is weak evidence, and bacteria in the urine without infection are common in older women. Blaming the urine is a frequent way to stop looking; here it would leave the retention, constipation, pain and drugs untouched. If infection is still suspected, send a culture and reassess.',
          },
          {
            text: 'Request a [[proc.ct-head|CT of the head]] first, because new confusion needs brain imaging before anything else',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Imaging has a place when there has been a fall with a head strike, focal neurological signs or an anticoagulant in treatment doses, or when no cause is found. She has none of these and several obvious triggers at the bedside. A trip to the scanner at night would add disorientation and delay the simple fixes.',
          },
          {
            text: 'Place a [[proc.urinary-catheterization|urinary catheter]] for the retention and review her again in the morning',
            quality: 'acceptable',
            feedback: 'Relieving a painful full bladder often calms a delirious patient within minutes, so this helps. It deals with one trigger of several, and a catheter left in is itself a risk for infection and for more delirium: plan its removal, and address the bowels, pain, fluids and drugs as well.',
          },
        ],
        after: 'The bladder is drained, the diphenhydramine is stopped, regular acetaminophen and a bowel regimen are started, and the opioid is kept to the lowest effective dose.',
      },
      {
        id: 'ward-care',
        situation: [
          'The next day she is calmer but still muddled at times, clearer in the morning and worse toward evening.',
          'The ward is busy and noisy. She is in a bay far from the window. A bed move to another ward is being discussed to free up space.',
        ],
        vitals: { hr: 88, bp: '136/78', rr: 16, spo2: 96, on: 'room air', temp: 37.0, gcs: 15, other: ['Attention fluctuates through the day'] },
        question: 'Which plan for the next days helps most?',
        options: [
          {
            text: 'Agree to the move to a quieter ward tonight, since her current bay is noisy',
            quality: 'poor',
            feedback: 'The aim is reasonable, but moving a delirious patient, especially at night, removes the few landmarks and faces she has learned and commonly makes confusion worse. Reduce the noise and light where she is, and avoid moves unless they are necessary.',
          },
          {
            text: 'Keep her in bed with rails up and soft wrist restraints so that she cannot fall or pull at lines',
            quality: 'harmful',
            feedback: 'Restraints and enforced bed rest increase agitation, injury, pressure damage, blood clots and loss of strength, and they prolong delirium. After hip surgery, early walking is part of the treatment. Remove lines and tubes she no longer needs instead of tying her hands.',
          },
          {
            text: 'Non-drug measures for every shift: glasses and hearing aids on, a clock and calendar in view, daylight by day and dark and quiet at night, the same staff where possible, family at the bedside, help with drinking, eating and walking, and no unnecessary bed moves',
            quality: 'best',
            feedback: 'These measures are the first-line treatment of delirium and also prevent it: they restore the cues the brain uses to orient itself and protect [[phys.sleep|sleep]]. Family members are a familiar anchor and can also say how far she is from her usual self. Walking with the therapists and a [[proc.pressure-injury-prevention|pressure injury prevention]] plan guard against the harms of bed rest.',
          },
          {
            text: 'Reorient her to the day and place at each observation round and continue the medical plan',
            quality: 'acceptable',
            feedback: 'Regular, gentle reorientation helps and the medical plan is sound. On its own it is a small part of the bundle: sleep, senses, movement, food, fluids and family each add to it.',
          },
        ],
        after: 'Her daughter brings family photographs and sits with her in the evenings. She walks to the bathroom with a frame. The urinary catheter is removed.',
      },
      {
        id: 'agitation',
        situation: [
          'On the third night she becomes very distressed, shouts that there are strangers in the room, hits out at staff and tries to climb over the end of the bed. She has not been walking steadily alone.',
          'Calm talking, a staff member sitting with her, a check for pain and a bladder scan (empty) have not settled her after 30 minutes. A telephone call from her daughter did not help.',
        ],
        vitals: { hr: 112, bp: '158/90', rr: 22, spo2: 95, on: 'room air', temp: 37.2, other: ['Glucose 124 mg/dL', 'Frightened, seeing people who are not there'] },
        question: 'She is at real risk of injuring herself. What is appropriate now?',
        options: [
          {
            text: 'Continue one-to-one presence, and as a last resort the prescriber gives the lowest dose of an [[drug.antipsychotics|antipsychotic]] for the shortest time per local protocol, with a review the next day',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Drugs do not treat delirium or shorten it; they are reserved for severe distress or danger after non-drug measures have failed, which is the situation here. A low dose, a short course and a daily review limit the harms, which include sedation, falls and heart rhythm effects. Antipsychotics are avoided or used with specialist advice in [[cond.parkinson-disease|Parkinson disease]] and related conditions. Guidelines differ on the choice of drug.',
          },
          {
            text: 'Give a [[drug.benzodiazepines|benzodiazepine]] by injection to calm her quickly',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Benzodiazepines commonly worsen delirium in older adults and add oversedation, breathing depression and falls. Their main place in delirium is withdrawal from alcohol or from benzodiazepines themselves, which does not apply to her.',
          },
          {
            text: 'Hold her arms and legs until she tires and falls asleep',
            quality: 'harmful',
            feedback: 'Being held down by strangers confirms what she fears and escalates the struggle. Physical restraint injures patients and staff and is a last resort under local policy with close monitoring, not a routine way to manage distress.',
          },
          {
            text: 'Keep a staff member with her through the night, lower the bed to the floor level and remove hazards, without medication',
            quality: 'acceptable',
            feedback: 'Continuing without drugs is a legitimate choice and avoids their harms, and the safety measures are sensible. After 30 minutes of escalating distress and hallucinations, though, she is suffering and at risk; a short, low-dose treatment is justified if this approach is not holding.',
          },
        ],
        after: 'After a single low dose she settles within the hour with a nurse beside her. The prescription is reviewed in the morning and not continued.',
      },
      {
        id: 'quiet',
        situation: [
          'Two days later the handover says, "Much better, no trouble at all, sleeping most of the day."',
          'You find her lying still and hard to rouse. She answers slowly, drifts off mid-sentence and has left her lunch untouched. She is not distressed.',
        ],
        vitals: { hr: 96, bp: '118/70', rr: 24, spo2: 90, on: 'room air', temp: 38.1, gcs: 13, other: ['Drowsy, inattentive', 'Coughing when she drinks'] },
        question: 'Is she better?',
        options: [
          {
            text: 'Yes: she is finally resting, so let her sleep and encourage food when she wakes',
            quality: 'harmful',
            feedback: 'A quiet, sleepy patient is easy to overlook, and this is the form of delirium most often missed. She also has a new fever, fast breathing and a low saturation. Leaving her to sleep leaves a new illness untreated.',
          },
          {
            text: 'No: this is hypoactive delirium with new abnormal observations. Reassess from the start, give oxygen to target, check for a chest infection and for drug accumulation, keep her nil by mouth until swallowing is assessed, and call the physician',
            quality: 'best',
            feedback: 'Delirium can be restless (hyperactive), quiet and drowsy (hypoactive) or switch between the two; the hypoactive form carries at least as serious an outlook. A relapse means a new trigger. Fever, fast breathing, [[find.hypoxemia|low oxygen]] and coughing on fluids point to [[cond.pneumonia|pneumonia]], possibly from [[cond.aspiration|aspiration]]. Sedating drugs and opioids are reviewed again because they build up when the kidneys are under strain.',
          },
          {
            text: 'Uncertain: ask for the antipsychotic to be stopped, since it has probably oversedated her',
            quality: 'acceptable',
            feedback: 'Reviewing sedating drugs is right. But she had a single dose two days ago, which is unlikely to explain today\'s drowsiness, and the fever and low saturation need an explanation of their own. Do not stop at the first plausible cause.',
          },
          {
            text: 'Possibly depressed: refer her for a mental health assessment later in the week',
            quality: 'poor',
            feedback: 'Withdrawal and poor appetite can look like low mood, but depression does not develop over two days with drowsiness and fluctuating attention, and it does not cause fever or low oxygen. Acute change plus inattention is delirium until a cause is found.',
          },
        ],
        after: 'A chest radiograph shows a new infiltrate at the base of the right lung. She is treated for pneumonia and her attention improves over the following week.',
      },
    ],
    debrief: {
      diagnosis: '[[find.delirium|Delirium]] after hip fracture surgery with several triggers (urinary retention, constipation, pain, dehydration, an anticholinergic sleeping aid and an opioid), followed by a hypoactive relapse caused by pneumonia.',
      points: [
        'Delirium is acute, fluctuating and marked by poor attention; [[cond.dementia|dementia]] develops over months to years with attention preserved until late. Ask someone who knows the patient what is normal for them.',
        'Delirium is a sign, not a diagnosis: look for the trigger in every system. Infection, pain, a full bladder, constipation, dehydration, low oxygen, glucose and salt disturbances, and drugs are the common ones.',
        'Review the medicine list first. Anticholinergic drugs such as [[diphenhydramine]], opioids and [[drug.benzodiazepines|benzodiazepines]] are frequent culprits.',
        'Non-drug measures come first and continue throughout: hearing aids and glasses, orientation, sleep, walking, food and fluids, family, few bed moves.',
        'Drugs are a last resort for severe distress or danger: lowest dose, shortest time, reviewed daily. Restraints make delirium worse.',
        'The quiet, drowsy patient may have hypoactive delirium. A relapse means a new cause.',
      ],
      pitfalls: [
        'Calling new confusion "dementia" or "sundowning" without asking about the baseline.',
        'Treating a urine dipstick instead of the patient.',
        'Sedating the sign and missing the cause.',
        'Reading a newly quiet patient as improved.',
      ],
    },
    refs: ['find.delirium', 'find.altered-mental-status', 'cond.dementia', 'cond.urinary-retention', 'find.constipation', 'cond.urinary-tract-infection', 'cond.pneumonia', 'cond.hip-fracture', 'drug.antipsychotics', 'drug.benzodiazepines', 'diphenhydramine', 'proc.bladder-scan', 'phys.consciousness-and-arousal'],
    sources: ['src.kandel-neural-science', 'src.openstax-ap2e'],
    review: 'draft',
  },
];

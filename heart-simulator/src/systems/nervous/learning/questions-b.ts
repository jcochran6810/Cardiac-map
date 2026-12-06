import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Nervous system question bank, part B: conditions, procedures and drugs.
 * Every keyed answer rests on a statement of the canonical page(s) in `refs` (draft: awaiting clinical review).
 * Patients and numbers are synthetic; no question gives a dose.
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
): Question => ({ id: `nervous.q.${slug}`, topic, type, stem, options, answer, explanation, refs, ...(roles ? { roles } : {}), difficulty, sources });

const STROKE = 'Stroke and bleeding';
const HEAD = 'Head injury and pressure';
const SEIZURE = 'Seizures';
const INFECTION = 'Infection';
const SPINE = 'Spinal cord and peripheral nerves';
const CHRONIC = 'Chronic and degenerative disease';
const BEDSIDE = 'Bedside assessment';
const TESTS = 'Imaging and tests';
const TREAT = 'Treatments';
const DRUGS = 'Drugs';

const OPENSTAX = 'src.openstax-ap2e';
const KANDEL = 'src.kandel-neural-science';
const AIS = 'src.ais-aha-2026';
const ICH = 'src.ich-aha-2022';
const SAH = 'src.sah-aha-2023';
const PREVENTION = 'src.stroke-prevention-2021';
const TBI = 'src.tbi-btf-2017';
const GCS = 'src.gcs-1974';
const ILAE_STATUS = 'src.ilae-status-2015';
const AES = 'src.status-aes-2016';
const MENINGITIS = 'src.meningitis-escmid-2016';
const GBS = 'src.gbs-2019';
const MCDONALD = 'src.ms-mcdonald-2017';

const ACUTE_ROLES: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor'];
const HOSPITAL_ROLES: PlatformRole[] = ['er-nurse', 'er-doctor', 'nursing-student', 'medical-student'];

export const PART: Question[] = [
  // ─── Stroke and bleeding (4) ──────────────────────────────────────────────
  q(
    'stroke-last-known-well', STROKE, 'decision', 1,
    'A woman is found at 8 am with a right-sided facial droop and arm weakness. Her husband says she was normal when they went to bed at 11 pm. Which time should the crew report as the onset for treatment decisions?',
    ['8 am, when she was found', 'The midpoint between 11 pm and 8 am', '11 pm, when she was last known to be well', 'The time the ambulance arrived'],
    2,
    'When the start of a stroke was not seen, the time the person was last known to be well is used, because the stroke could have begun at any moment after it. That time, with the glucose and a pre-alert to the hospital, is among the most useful things a crew can hand over. See [[cond.ischemic-stroke]].',
    ['cond.ischemic-stroke', 'proc.stroke-scales', 'proc.stroke-thrombolysis'], [AIS], ACUTE_ROLES,
  ),
  q(
    'tia-resolved-still-urgent', STROKE, 'decision', 2,
    'A 70-year-old had 20 minutes of left arm weakness and slurred speech this morning and now feels entirely normal. What is the most appropriate advice?',
    ['Urgent assessment today, because the early risk of a stroke is raised', 'No assessment is needed, because the symptoms have gone', 'Rest at home and see a clinician if it happens three times', 'Wait a week and book a routine appointment'],
    0,
    'A [[cond.transient-ischemic-attack|transient ischemic attack]] is a warning: the risk of a full stroke is highest in the hours and days that follow, and finding the cause (for example carotid narrowing or [[atrial-fibrillation]]) allows prevention. Resolution of the symptoms does not make it safe to wait.',
    ['cond.transient-ischemic-attack', 'cond.ischemic-stroke'], [PREVENTION],
  ),
  q(
    'ich-on-anticoagulant-priority', STROKE, 'decision', 2,
    'A patient taking an anticoagulant has a CT showing an [[cond.intracerebral-hemorrhage|intracerebral hemorrhage]]. Besides supporting airway and breathing and controlling blood pressure as the team directs, which step is an early priority?',
    ['Giving a clot-dissolving drug to restore blood flow', 'Stopping the anticoagulant and reversing its effect promptly', 'Starting an antiplatelet drug', 'Waiting 24 hours to see whether the bleed grows'],
    1,
    'A hematoma can keep growing in the first hours, and an anticoagulant makes that more likely, so the drug is stopped and its effect reversed quickly with the agent that matches it. Clot-dissolving and antiplatelet drugs would worsen the bleeding.',
    ['cond.intracerebral-hemorrhage', 'proc.ct-head', 'lab.pt-inr'], [ICH], HOSPITAL_ROLES,
  ),
  q(
    'sah-normal-ct-next-step', STROKE, 'decision', 3,
    'A 45-year-old has a sudden, worst-ever headache. A CT of the head done 14 hours after onset shows no blood, but suspicion of [[cond.subarachnoid-hemorrhage|subarachnoid hemorrhage]] stays high. What is the usual next step?',
    ['Discharge with a diagnosis of migraine', 'Repeat the same CT in one week', 'Start a triptan and review the response', 'Further testing, classically a lumbar puncture to look for blood breakdown products'],
    3,
    'CT is very sensitive early on but becomes less so as hours pass, so a normal late scan does not close the question when suspicion is high. The classic next test is a [[proc.lumbar-puncture|lumbar puncture]] looking for red cells and xanthochromia; some centers use CT angiography instead, and local pathways differ.',
    ['cond.subarachnoid-hemorrhage', 'proc.lumbar-puncture', 'proc.ct-head', 'find.headache'], [SAH],
  ),

  // ─── Head injury and pressure (6) ─────────────────────────────────────────
  q(
    'tbi-avoid-hypoxia-hypotension', HEAD, 'safety', 1,
    'After a severe [[cond.traumatic-brain-injury|traumatic brain injury]], which two problems are the most important preventable causes of secondary brain injury before and after arrival at hospital?',
    ['Fever and high blood glucose', 'Low oxygen levels and low blood pressure', 'Pain and nausea', 'High blood pressure and a fast heart rate'],
    1,
    'The primary injury cannot be undone, but injured brain tolerates poorly any further fall in oxygen or blood flow; even short episodes of hypoxia or hypotension are linked to worse outcomes. Protecting oxygenation and blood pressure is therefore the core of early care.',
    ['cond.traumatic-brain-injury', 'phys.cerebral-perfusion-pressure'], [TBI], ACUTE_ROLES,
  ),
  q(
    'subdural-crescent-bridging-veins', HEAD, 'interpretation', 2,
    'An 80-year-old on an anticoagulant becomes gradually more confused over two weeks after a minor fall. CT shows a crescent-shaped collection that follows the curve of the brain surface. What is the diagnosis and the usual source of bleeding?',
    ['Epidural hematoma from the middle meningeal artery', 'Subarachnoid hemorrhage from a ruptured aneurysm', 'Subdural hematoma from torn bridging veins', 'Intracerebral hemorrhage from a small deep artery'],
    2,
    'A [[cond.subdural-hematoma|subdural hematoma]] collects between the dura and the arachnoid, spreads as a crescent and usually comes from bridging veins, which are stretched in an older, shrunken brain. Venous bleeding can be slow, so symptoms may appear days to weeks after a minor injury.',
    ['cond.subdural-hematoma', 'anat.meninges', 'proc.ct-head'], [KANDEL, OPENSTAX],
  ),
  q(
    'epidural-lucid-interval', HEAD, 'interpretation', 2,
    'A young adult is briefly knocked out by a blow to the side of the head, wakes and talks normally, then an hour later becomes drowsy and vomits. Which diagnosis must be excluded urgently?',
    ['Epidural hematoma', 'Concussion only', 'Migraine triggered by the blow', 'A simple faint'],
    0,
    'Recovery followed by deterioration (a "lucid interval") is the classic, though not constant, story of an [[cond.epidural-hematoma|epidural hematoma]]: arterial bleeding, often from the middle meningeal artery under a skull fracture, expands quickly. It appears lens-shaped on CT and may need urgent surgery. [[cond.concussion|Concussion]] does not explain a later fall in consciousness.',
    ['cond.epidural-hematoma', 'cond.concussion', 'proc.ct-head', 'proc.craniotomy'], [KANDEL, TBI], ACUTE_ROLES,
  ),
  q(
    'raised-icp-head-up-neck-neutral', HEAD, 'decision', 2,
    'A ventilated patient has [[cond.raised-intracranial-pressure|raised intracranial pressure]] and no spinal injury. Which positioning helps lower the pressure?',
    ['Flat on the back with the head turned fully to one side', 'Head down, legs raised', 'Head of the bed raised about 30 degrees with the neck straight', 'Lying on the side with the neck flexed'],
    2,
    'Raising the head of the bed with the head in the midline helps venous blood drain from the skull through the jugular veins. Turning or flexing the neck, tight tube ties or a tight collar can obstruct that drainage and raise the pressure.',
    ['cond.raised-intracranial-pressure', 'phys.intracranial-pressure'], [TBI, KANDEL], HOSPITAL_ROLES,
  ),
  q(
    'prolonged-hyperventilation-risk', HEAD, 'safety', 3,
    'Brief hyperventilation is sometimes used as a short bridge when a patient shows signs of [[cond.brain-herniation|brain herniation]]. Why is prolonged, aggressive hyperventilation avoided?',
    ['It raises carbon dioxide and dilates cerebral vessels', 'It increases the production of cerebrospinal fluid', 'It makes the pupils unreadable', 'It constricts cerebral vessels enough to starve brain tissue of blood'],
    3,
    'Low carbon dioxide constricts cerebral arterioles; this lowers intracranial pressure by reducing blood volume in the skull but also reduces blood flow, and injured brain may already be short of it. It is a temporary measure while definitive treatment is arranged. See [[phys.cerebral-autoregulation]].',
    ['cond.brain-herniation', 'phys.cerebral-autoregulation', 'cond.raised-intracranial-pressure'], [TBI], ['paramedic', 'er-nurse', 'er-doctor', 'respiratory-therapist'],
  ),
  q(
    'normal-pressure-hydrocephalus-triad', HEAD, 'recall', 2,
    'Which combination of symptoms in an older adult suggests normal pressure [[cond.hydrocephalus|hydrocephalus]], a cause of decline that can sometimes be treated?',
    ['Resting tremor, stiffness and slow movement', 'A slow, shuffling walk, urinary incontinence and cognitive decline', 'Fever, headache and neck stiffness', 'Double vision, slurred speech and unsteadiness that come and go'],
    1,
    'Gait disturbance, urinary incontinence and cognitive decline with enlarged ventricles on imaging suggest normal pressure hydrocephalus; some patients improve with a [[dev.ventriculoperitoneal-shunt|shunt]]. Tremor, stiffness and slow movement describe [[cond.parkinson-disease]], which can look similar when walking.',
    ['cond.hydrocephalus', 'dev.ventriculoperitoneal-shunt', 'cond.dementia'], [KANDEL],
  ),

  // ─── Seizures (2) ─────────────────────────────────────────────────────────
  q(
    'convulsion-first-aid', SEIZURE, 'safety', 1,
    'A bystander sees an adult having a generalized tonic-clonic [[cond.seizure|seizure]] on the floor. Which action is correct while the jerking continues?',
    ['Hold the limbs firmly to stop the movements', 'Place a hard object between the teeth to protect the tongue', 'Give a drink of sugary fluid straight away', 'Clear the area, protect the head and time the seizure'],
    3,
    'The aims are to prevent injury and to know how long the seizure lasts; once the jerking stops the person is rolled onto their side while they recover. Restraint and objects in the mouth cause injuries, and nothing is given by mouth to someone who is not fully awake.',
    ['cond.seizure', 'cond.status-epilepticus'], [KANDEL], ['general', 'emt', 'nursing-student'],
  ),
  q(
    'status-five-minutes', SEIZURE, 'recall', 2,
    'After how long is a continuing generalized convulsive seizure treated as [[cond.status-epilepticus|status epilepticus]]?',
    ['After 5 minutes', 'After 1 minute', 'After 30 minutes', 'After 60 minutes'],
    0,
    'Most convulsive seizures stop within a couple of minutes; one that lasts 5 minutes is unlikely to stop without treatment, so emergency treatment starts then. Thirty minutes is the point after which lasting harm becomes more likely, not the point to begin treating.',
    ['cond.status-epilepticus', 'cond.seizure', 'drug.benzodiazepines'], [ILAE_STATUS, AES], ACUTE_ROLES,
  ),

  // ─── Infection (1) ────────────────────────────────────────────────────────
  q(
    'meningitis-do-not-delay-antibiotics', INFECTION, 'decision', 2,
    'An adult with fever, [[find.neck-stiffness|neck stiffness]] and new confusion needs a CT before lumbar puncture, and the scanner is busy for an hour. What should happen with antibiotics?',
    ['Wait for the CT and the lumbar puncture, then give them', 'Wait for the spinal fluid culture result', 'Take blood cultures and give them now, before the CT', 'Give them only if a rash appears'],
    2,
    'In suspected bacterial [[cond.meningitis|meningitis]] a delay in antibiotics worsens outcome, so when imaging or the lumbar puncture will be delayed, blood cultures are taken and treatment is started first. Spinal fluid taken soon after still gives useful results.',
    ['cond.meningitis', 'proc.lumbar-puncture', 'find.neck-stiffness', 'cond.sepsis'], [MENINGITIS], HOSPITAL_ROLES,
  ),

  // ─── Spinal cord and peripheral nerves (5) ────────────────────────────────
  q(
    'high-cervical-injury-breathing', SPINE, 'safety', 2,
    'A diver has a [[cond.spinal-cord-injury|spinal cord injury]] at about C4. Which problem needs the closest watch in the first hours?',
    ['Loss of the ankle reflexes', 'Failure of breathing, because the diaphragm is supplied from C3–C5', 'Loss of vision', 'A facial droop'],
    1,
    'The phrenic nerve to the diaphragm arises from C3–C5, and the chest wall muscles are supplied from below the injury, so breathing can weaken or fail with a high cervical injury, sometimes over hours as swelling rises. Vision and the face are supplied by cranial nerves and are unaffected.',
    ['cond.spinal-cord-injury', 'anat.spinal-cord', 'proc.spinal-motion-restriction'], [OPENSTAX, KANDEL], ACUTE_ROLES,
  ),
  q(
    'neurogenic-shock-slow-warm', SPINE, 'interpretation', 2,
    'After a cervical spine injury, a patient has a blood pressure of 78/40 mmHg, a heart rate of 48 per minute and warm, dry skin. Which type of shock does this pattern suggest?',
    ['Neurogenic shock', 'Hemorrhagic shock', 'Septic shock', 'Obstructive shock from a tension pneumothorax'],
    0,
    'Loss of sympathetic outflow below a high cord injury dilates the vessels and leaves the vagus unopposed, giving low pressure with a slow heart and warm skin ([[cond.neurogenic-shock]]). Bleeding usually gives a fast heart and cool, pale skin, and must still be looked for, because the two can coexist in trauma.',
    ['cond.neurogenic-shock', 'cond.spinal-cord-injury', 'phys.autonomic-control'], [OPENSTAX, KANDEL], ACUTE_ROLES,
  ),
  q(
    'autonomic-dysreflexia-first-actions', SPINE, 'decision', 3,
    'A man with an old T4 spinal cord injury suddenly has a pounding headache, a flushed, sweating face and a blood pressure of 210/110 mmHg. What should be done first?',
    ['Lay him flat and raise his legs', 'Give fluids quickly through a drip', 'Arrange an MRI of the spine', 'Sit him upright, loosen tight clothing and look for a blocked catheter or full bladder'],
    3,
    'In [[cond.autonomic-dysreflexia|autonomic dysreflexia]] a stimulus below the injury, most often a full bladder or bowel, sets off uncontrolled sympathetic activity and dangerous hypertension. Sitting up lowers the pressure a little, and removing the trigger ends the episode; drugs are used if that fails.',
    ['cond.autonomic-dysreflexia', 'cond.spinal-cord-injury', 'anat.autonomic-nervous-system'], [KANDEL], HOSPITAL_ROLES,
  ),
  q(
    'cauda-equina-red-flags', SPINE, 'safety', 2,
    'A patient with severe low back pain reports new numbness around the anus and genitals and has not been able to pass urine since yesterday. What does this require?',
    ['Pain relief and a review in two weeks', 'Bed rest for a week', 'Emergency imaging of the lumbar spine and a surgical opinion', 'A referral for physiotherapy'],
    2,
    'Saddle numbness with new bladder or bowel dysfunction suggests [[cond.cauda-equina-syndrome|cauda equina syndrome]], compression of the lumbosacral nerve roots. Emergency [[proc.mri-brain|MRI]] and early decompression offer the best chance of keeping bladder, bowel and sexual function.',
    ['cond.cauda-equina-syndrome', 'proc.mri-brain', 'anat.spinal-cord'], [KANDEL],
  ),
  q(
    'guillain-barre-watch-breathing', SPINE, 'safety', 2,
    'Two weeks after a diarrheal illness, a patient has weakness that began in the feet and has climbed to the thighs over three days, with absent knee and ankle reflexes. Which monitoring matters most now?',
    ['Daily blood glucose', 'Repeated measurement of breathing strength, such as vital capacity', 'Hourly pupil checks', 'A daily CT of the head'],
    1,
    'This is the typical picture of [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]]: ascending weakness with lost reflexes after an infection. The weakness can reach the breathing and swallowing muscles, and oxygen saturation falls late, so breathing strength is measured repeatedly; heart rhythm and blood pressure are watched too.',
    ['cond.guillain-barre-syndrome', 'phys.spinal-reflexes'], [GBS], ['er-nurse', 'er-doctor', 'respiratory-therapist', 'nursing-student', 'medical-student'],
  ),

  // ─── Chronic and degenerative disease (2) ─────────────────────────────────
  q(
    'ms-separated-in-time-and-space', CHRONIC, 'interpretation', 2,
    'A 29-year-old had painful loss of vision in one eye that recovered last year and now has numbness of both legs with a sensory level on the trunk. Which diagnosis best fits two episodes in different parts of the central nervous system at different times?',
    ['Guillain–Barré syndrome', 'Amyotrophic lateral sclerosis', 'Peripheral neuropathy', 'Multiple sclerosis'],
    3,
    '[[cond.multiple-sclerosis|Multiple sclerosis]] is diagnosed by showing inflammatory demyelination of the central nervous system separated in time and in place, by history and [[proc.mri-brain|MRI]]. Optic neuritis and a partial spinal cord syndrome are typical attacks. Guillain–Barré syndrome and peripheral neuropathy affect peripheral nerves.',
    ['cond.multiple-sclerosis', 'proc.mri-brain', 'anat.neurons-and-glia'], [MCDONALD],
  ),
  q(
    'als-mixed-signs-normal-sensation', CHRONIC, 'interpretation', 3,
    'A 60-year-old has progressive wasting and twitching of the hand muscles, brisk leg reflexes with upgoing toes, and entirely normal sensation. Which condition does this combination suggest?',
    ['Amyotrophic lateral sclerosis', 'Peripheral neuropathy from diabetes', 'Multiple sclerosis', 'Parkinson disease'],
    0,
    '[[cond.amyotrophic-lateral-sclerosis|Amyotrophic lateral sclerosis]] damages both upper and lower motor neurons, so wasting and twitching (fasciculations) occur together with brisk reflexes, while sensation is spared. A [[cond.peripheral-neuropathy|peripheral neuropathy]] typically reduces reflexes and sensation in the feet first.',
    ['cond.amyotrophic-lateral-sclerosis', 'phys.motor-pathways', 'cond.peripheral-neuropathy'], [KANDEL],
  ),

  // ─── Bedside assessment (3) ───────────────────────────────────────────────
  q(
    'gcs-sum-e3-v4-m5', BEDSIDE, 'interpretation', 2,
    'A patient opens the eyes when spoken to, answers in sentences but is confused about the place and date, and moves a hand up to push away a painful stimulus. What is the [[proc.glasgow-coma-scale|Glasgow Coma Scale]] score?',
    ['E2 V4 M5 = 11', 'E3 V4 M5 = 12', 'E3 V5 M6 = 14', 'E4 V3 M4 = 11'],
    1,
    'Eyes opening to speech scores 3, confused conversation scores 4 and localizing to pain scores 5, a total of 12. The three parts are always reported separately as well as in total, because the same total can hide very different patients. Practice with the [[tool.gcs-pupil-trainer]].',
    ['proc.glasgow-coma-scale', 'tool.gcs-pupil-trainer', 'find.altered-mental-status'], [GCS],
  ),
  q(
    'cincinnati-three-items', BEDSIDE, 'recall', 1,
    'Which three checks make up the Cincinnati Prehospital Stroke Scale?',
    ['Pupil size, grip strength and walking', 'Blood pressure, pulse and glucose', 'Eye opening, speech and movement', 'Facial droop, arm drift and speech'],
    3,
    'The Cincinnati scale asks the patient to smile, to hold both arms out with eyes closed and to repeat a sentence; one new abnormality makes a stroke likely enough to act on. BE-FAST adds balance and eyes to catch strokes at the back of the brain. See [[proc.stroke-scales]].',
    ['proc.stroke-scales', 'find.facial-droop', 'find.hemiparesis'], [AIS], ['general', 'emt', 'paramedic', 'er-nurse'],
  ),
  q(
    'nihss-higher-is-worse', BEDSIDE, 'recall', 2,
    'What does a score of 0 on the [[proc.nihss|NIH Stroke Scale]] mean?',
    ['The patient is in a coma', 'No deficit was found on the items the scale tests', 'A stroke has been ruled out', 'The patient cannot be scored'],
    1,
    'The scale adds up deficits, from 0 (none found) to 42, so a higher score means a more severe stroke. A score of 0 does not exclude a stroke: the scale tests some functions poorly, especially balance and coordination from the back of the brain.',
    ['proc.nihss', 'cond.ischemic-stroke'], [AIS],
  ),

  // ─── Imaging and tests (3) ────────────────────────────────────────────────
  q(
    'ct-first-to-exclude-bleeding', TESTS, 'interpretation', 1,
    'Why is a CT of the head without contrast usually the first scan in a patient with a suspected acute stroke?',
    ['It shows every ischemic stroke within minutes of onset', 'It measures intracranial pressure directly', 'It is fast and shows bleeding, which changes treatment completely', 'It avoids all radiation'],
    2,
    'Fresh blood appears bright on [[proc.ct-head|CT]], so the scan quickly separates a hemorrhage from an ischemic stroke; the two cannot be told apart reliably at the bedside, and clot-dissolving treatment is only for ischemic stroke. Early ischemia is often invisible on CT, so a normal scan does not rule a stroke out.',
    ['proc.ct-head', 'cond.ischemic-stroke', 'cond.intracerebral-hemorrhage', 'proc.stroke-thrombolysis'], [AIS, ICH],
  ),
  q(
    'bacterial-csf-pattern', TESTS, 'interpretation', 2,
    'Which cerebrospinal fluid result is most typical of bacterial meningitis?',
    ['Many neutrophils, high protein and low glucose compared with blood', 'A few lymphocytes, normal protein and normal glucose', 'No white cells, with protein and glucose normal', 'Many red cells that clear from the first tube to the last'],
    0,
    'Bacteria draw neutrophils into the fluid, raise the protein and use up glucose, so the fluid-to-blood glucose ratio is low. Viral meningitis typically gives a smaller, mainly lymphocyte, rise with normal glucose. Red cells that clear between tubes suggest a traumatic tap. See [[lab.csf-analysis]].',
    ['proc.lumbar-puncture', 'lab.csf-analysis', 'cond.meningitis'], [MENINGITIS, 'src.tietz'],
  ),
  q(
    'eeg-unexplained-coma-after-seizure', TESTS, 'decision', 3,
    'A patient’s convulsions stopped an hour ago after treatment, but he has not woken and there is no sedative explanation. Which test looks for seizures that continue without visible movement?',
    ['CT of the head', 'Lumbar puncture', 'Nerve conduction studies', 'Electroencephalography (EEG)'],
    3,
    'An [[proc.eeg|EEG]] records the brain’s electrical activity and is the only way to confirm non-convulsive status epilepticus, in which seizure activity continues with little or no movement. CT shows structure, not electrical activity.',
    ['proc.eeg', 'cond.status-epilepticus', 'find.coma'], [ILAE_STATUS, KANDEL], HOSPITAL_ROLES,
  ),

  // ─── Treatments (4) ───────────────────────────────────────────────────────
  q(
    'thrombolysis-main-risk', TREAT, 'safety', 2,
    'What is the most serious complication of [[proc.stroke-thrombolysis|intravenous thrombolysis]] for ischemic stroke, and the reason for close neurological checks afterwards?',
    ['Bleeding, including bleeding into the brain', 'A second clot forming in the leg veins', 'A seizure caused by low sodium', 'Kidney failure from contrast dye'],
    0,
    'Clot-dissolving drugs such as [[alteplase]] can cause bleeding anywhere, and bleeding into the brain is the most feared. A new headache, vomiting, a fall in consciousness or a worsening deficit after treatment is reported at once.',
    ['proc.stroke-thrombolysis', 'cond.ischemic-stroke', 'cond.intracerebral-hemorrhage'], [AIS], HOSPITAL_ROLES,
  ),
  q(
    'thrombectomy-large-vessel-occlusion', TREAT, 'recall', 2,
    'For which patients is [[proc.mechanical-thrombectomy|mechanical thrombectomy]] used?',
    ['Any patient with a transient ischemic attack', 'Patients with an intracerebral hemorrhage', 'Selected patients with an ischemic stroke from a blocked large artery', 'Patients with a seizure that mimics a stroke'],
    2,
    'Thrombectomy removes a clot through a catheter and helps selected patients whose stroke is caused by a blocked large artery, such as the internal carotid or the first part of the middle cerebral artery. Vessel imaging is needed to find the blockage, and only some hospitals offer the procedure.',
    ['proc.mechanical-thrombectomy', 'cond.ischemic-stroke', 'anat.cerebral-circulation'], [AIS],
  ),
  q(
    'evd-drains-and-measures', TREAT, 'recall', 2,
    'What are the two main jobs of an [[proc.external-ventricular-drain|external ventricular drain]]?',
    ['To give antibiotics and take blood samples', 'To drain cerebrospinal fluid and measure intracranial pressure', 'To cool the brain and record an EEG', 'To drain a subdural hematoma and close the skull'],
    1,
    'A catheter in a lateral ventricle lets cerebrospinal fluid drain to an outside bag, relieving acute [[cond.hydrocephalus|hydrocephalus]], and connects to a transducer that reads intracranial pressure. Its main risks are infection and bleeding along the track.',
    ['proc.external-ventricular-drain', 'proc.intracranial-pressure-monitoring', 'cond.hydrocephalus'], [TBI, KANDEL], HOSPITAL_ROLES,
  ),
  q(
    'collar-does-not-replace-careful-handling', TREAT, 'safety', 2,
    'An alert trauma patient has neck pain and tingling in both hands after a car crash. Which statement about [[proc.spinal-motion-restriction|spinal motion restriction]] is correct?',
    ['A cervical collar alone fully immobilizes the neck', 'The patient should walk to the stretcher to show the neck is stable', 'The neck should be moved through its range to find the painful level', 'The aim is to limit movement of the whole spine, and the collar is only one part of that'],
    3,
    'Neck pain with neurological symptoms after trauma suggests a possible cord injury, so movement of the whole spine is kept to a minimum during handling and transport. A [[dev.cervical-collar|cervical collar]] reduces but does not abolish movement, and it must not hinder the airway or venous drainage from the head. Local protocols differ on the details.',
    ['proc.spinal-motion-restriction', 'dev.cervical-collar', 'cond.spinal-cord-injury'], [KANDEL], ACUTE_ROLES,
  ),

  // ─── Drugs (5) ────────────────────────────────────────────────────────────
  q(
    'benzodiazepine-first-line-status', DRUGS, 'decision', 1,
    'Which class of drug is the usual first treatment for a convulsive seizure that has lasted 5 minutes?',
    ['An antipsychotic', 'A benzodiazepine', 'A triptan', 'An osmotic diuretic'],
    1,
    '[[drug.benzodiazepines|Benzodiazepines]] are the first-line emergency treatment for [[cond.status-epilepticus|status epilepticus]]; the drug, route and dose follow local protocol. They can depress breathing, so the airway and breathing are watched, and a longer-acting antiseizure medication follows if the seizure continues.',
    ['drug.benzodiazepines', 'cond.status-epilepticus', 'drug.antiseizure-medications'], [AES], ACUTE_ROLES,
  ),
  q(
    'mannitol-osmotic-effect', DRUGS, 'recall', 2,
    'How does [[drug.mannitol|mannitol]] lower intracranial pressure?',
    ['It raises the osmolality of the blood, drawing water out of brain tissue', 'It blocks calcium channels in cerebral arteries', 'It reduces the brain’s electrical activity', 'It dissolves blood clots inside the skull'],
    0,
    'Mannitol stays in the bloodstream and raises its osmolality, pulling water from brain tissue across an intact blood–brain barrier. It also causes a large urine output, so blood pressure, fluid balance and [[lab.sodium|sodium]] are monitored; a fall in blood pressure would undo the benefit.',
    ['drug.mannitol', 'cond.raised-intracranial-pressure', 'phys.intracranial-pressure'], [TBI, KANDEL],
  ),
  q(
    'nimodipine-after-subarachnoid-hemorrhage', DRUGS, 'recall', 2,
    'For what purpose is [[drug.nimodipine|nimodipine]] given after an aneurysmal subarachnoid hemorrhage?',
    ['To stop the aneurysm from bleeding again', 'To prevent seizures', 'To lower intracranial pressure quickly', 'To improve outcome by reducing harm from delayed cerebral ischemia'],
    3,
    'In the days after a [[cond.subarachnoid-hemorrhage|subarachnoid hemorrhage]] the brain can become short of blood (delayed cerebral ischemia, linked to vessel spasm); nimodipine, a calcium channel blocker, improves outcome in this setting. It does not secure the aneurysm, and it can lower blood pressure.',
    ['drug.nimodipine', 'cond.subarachnoid-hemorrhage'], [SAH],
  ),
  q(
    'levodopa-replaces-dopamine', DRUGS, 'recall', 1,
    'Why does [[drug.levodopa|levodopa]] help the slowness and stiffness of [[cond.parkinson-disease|Parkinson disease]]?',
    ['It blocks dopamine receptors in the basal ganglia', 'It is converted to dopamine in the brain, replacing what the damaged cells no longer make', 'It increases acetylcholine at the neuromuscular junction', 'It removes abnormal protein from nerve cells'],
    1,
    'Parkinson disease follows the loss of dopamine-producing cells of the substantia nigra, part of the [[anat.basal-ganglia|basal ganglia]] circuit. Dopamine itself cannot cross into the brain, but levodopa can and is converted there. Drugs that block dopamine receptors make parkinsonism worse.',
    ['drug.levodopa', 'cond.parkinson-disease', 'anat.basal-ganglia', 'phys.neurotransmitters'], [KANDEL],
  ),
  q(
    'triptan-avoid-in-coronary-disease', DRUGS, 'safety', 2,
    'In which patient are [[drug.triptans|triptans]] generally avoided for a migraine attack?',
    ['A patient with asthma', 'A patient with a previous kidney stone', 'A patient with coronary artery disease', 'A patient who gets an aura before the headache'],
    2,
    'Triptans act on serotonin receptors and narrow blood vessels, so they are generally avoided in people with coronary artery disease, a previous stroke or uncontrolled high blood pressure. The exact cautions are in each drug’s label.',
    ['drug.triptans', 'cond.migraine'], [KANDEL],
  ),
];

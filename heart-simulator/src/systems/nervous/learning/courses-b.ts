import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Nervous system courses B: "Neurological emergencies" (core), "Neurological diagnostics and treatment" (core) and
 * "The nervous system and the rest of the body" (advanced). The lessons teach from the module's canonical pages and
 * link to them, and to other systems' pages, for the detail.
 * Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const KANDEL = 'src.kandel-neural-science';
const AIS = 'src.ais-aha-2026';
const ICH = 'src.ich-aha-2022';
const SAH = 'src.sah-aha-2023';
const PREVENTION = 'src.stroke-prevention-2021';
const TBI = 'src.tbi-btf-2017';
const GCS = 'src.gcs-1974';
const ILAE_STATUS = 'src.ilae-status-2015';
const STATUS_AES = 'src.status-aes-2016';
const MENINGITIS = 'src.meningitis-escmid-2016';
const GBS = 'src.gbs-2019';
const ATLS = 'src.atls-10';
const HYPONATREMIA = 'src.hyponatremia-2014';
const HYPOGLYCEMIA = 'src.hypoglycemia-es-2023';
const MYASTHENIA = 'src.myasthenia-2020';
const SEPSIS = 'src.ssc-2021';
const AF = 'src.af-2023';
const WEST = 'src.west-respiratory';

const EMERGENCIES = 'nervous.course.emergencies';
const DIAGNOSTICS = 'nervous.course.diagnostics-and-treatment';
const INTEGRATION = 'nervous.course.integration';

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

// ─── Course 4: Neurological emergencies ──────────────────────────────────────
const COURSE_EMERGENCIES: ModuleCourse = {
  id: EMERGENCIES,
  system: 'nervous',
  title: 'Neurological emergencies',
  summary:
    'The time-critical problems of the brain and spinal cord: stroke, bleeding inside the skull, prolonged seizures, head and spinal injury, and infection. Each lesson gives the mechanism, what to recognize first and what must not be delayed.',
  audience:
    'Learners who know the basic anatomy and can perform a neurological assessment: EMTs, paramedics, nurses, students and physicians in training. Treatments are described as concepts; doses and eligibility follow local protocol.',
  level: 'core',
  prerequisites: ['nervous.course.foundations', 'nervous.course.assessment'],
  sources: [AIS, ICH, SAH, TBI, ILAE_STATUS, STATUS_AES, MENINGITIS, ATLS, KANDEL],
  review: 'draft',
  lessons: [
    // 1 ─ time-critical stroke care
    {
      id: `${EMERGENCIES}.time-critical-stroke-care`,
      title: 'Time-critical stroke care from the field to the stroke unit',
      objectives: [
        'Explain why minutes matter in [[cond.ischemic-stroke|ischemic stroke]] using the idea of a core and a penumbra.',
        'List the information a stroke team needs from the first responder, starting with the last-known-well time.',
        'Describe the sequence from recognition to imaging to reperfusion treatment, and what care continues on the stroke unit.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Why the clock runs',
          body: [
            'A clot blocks a brain artery. Tissue at the center of the territory (the core) dies within minutes. Around it lies the penumbra: tissue that has stopped working but is still alive, fed by neighboring vessels ([[anat.cerebral-circulation|collateral flow]]).',
            'The penumbra survives for a limited time, and it is what reperfusion treatment tries to save. Every delay moves tissue from penumbra to core.',
            'The symptoms show where the block is: [[find.hemiparesis|weakness of one side]], [[find.facial-droop|facial droop]], [[find.aphasia|loss of language]], loss of vision to one side or sudden [[find.ataxia|unsteadiness]]. The [[tool.stroke-localization-lab|stroke localization lab]] lets you practice the mapping.',
          ],
        },
        {
          title: 'In the field: recognize, time, glucose, pre-alert',
          body: [
            'Use a [[proc.stroke-scales|prehospital stroke scale]]. A positive screen makes this a time-critical transport, not a diagnosis.',
            'Establish the last-known-well time: when the patient was last seen without the deficit. It is not the time they were found. A person who wakes with symptoms was last known well when they went to sleep.',
            'Check a fingerstick [[lab.glucose|glucose]]. [[cond.hypoglycemia|Low blood sugar]] can copy a stroke exactly and is corrected in minutes.',
            'Collect what the hospital will ask: anticoagulant use (for example [[warfarin]] or [[apixaban]]), recent surgery or bleeding, baseline function, a contact number for a witness.',
            'Support airway, breathing and circulation, give [[drug.oxygen|oxygen]] only if the saturation is low, and do not lower a high blood pressure in the field unless local protocol says so. Pre-alert the receiving stroke center.',
          ],
        },
        {
          title: 'At the door: image first',
          body: [
            'No bedside finding reliably separates a clot from a bleed. A [[proc.ct-head|CT of the head]] without contrast does: its first job is to exclude [[cond.intracerebral-hemorrhage|hemorrhage]].',
            'Vessel imaging (CT angiography) looks for a blocked large artery. The [[proc.nihss|NIH Stroke Scale]] gives the team a shared measure of severity.',
            'Two reperfusion treatments exist. [[proc.stroke-thrombolysis|Intravenous thrombolysis]] with [[alteplase]] or [[tenecteplase]] dissolves clot; guidelines allow it within about 4.5 hours of last known well in selected patients. [[proc.mechanical-thrombectomy|Mechanical thrombectomy]] pulls a clot out of a large artery, in selected patients up to 24 hours with favorable imaging.',
            'Eligibility is a specialist decision with many exclusions. The responder\'s job is to make that decision possible quickly.',
          ],
        },
        {
          title: 'The stroke unit, and common errors',
          body: [
            'After the first hour, organized stroke-unit care matters: repeated neurological checks, blood pressure within the range set by the team, control of fever and glucose, and a swallow screen before anything by mouth, because [[find.dysphagia|unsafe swallowing]] leads to [[cond.aspiration|aspiration]].',
            'The team also looks for the cause, such as [[atrial-fibrillation|atrial fibrillation]] or carotid narrowing, to prevent the next stroke.',
            'Symptoms that have resolved still count. A [[cond.transient-ischemic-attack|transient ischemic attack]] is a warning of a stroke in the coming days and needs urgent assessment.',
            'Misconception: "the blood pressure is very high, so bring it down." In ischemic stroke a high pressure may be keeping the penumbra alive; lowering it quickly can enlarge the stroke. Targets differ before and after reperfusion and are set by the stroke team.',
          ],
        },
      ],
      activity: {
        id: 'tool.stroke-localization-lab',
        prompt:
          'Open quiz mode and work through three patients. For each, say which hemisphere and artery territory explains the deficits before you check, then write the one-line pre-alert you would give a stroke center, including last-known-well time and glucose.',
      },
      checks: [
        check(`${EMERGENCIES}.time-critical-stroke-care`, 1, 'Stroke', 'decision', 1,
          'A 70-year-old woman is found at 08:00 with right-sided weakness and no speech. Her husband says she was normal when they went to bed at 23:00 and he found her like this on waking. What is her last-known-well time?',
          [
            '08:00, when she was found',
            '07:00, an estimate of when the stroke probably happened',
            '23:00, when she was last seen without the deficit',
            'It cannot be stated, so it should be left out of the handover',
          ],
          2,
          'Last known well is the last time the patient was observed at baseline, here 23:00; the time of discovery is tempting but would overstate how much treatment time remains. It should always be handed over, with the witness\'s contact details.',
          ['cond.ischemic-stroke', 'proc.stroke-scales', 'proc.stroke-thrombolysis'], [AIS]),
        check(`${EMERGENCIES}.time-critical-stroke-care`, 2, 'Stroke', 'safety', 1,
          'Which bedside test should every responder perform in a patient with sudden one-sided weakness before calling it a stroke?',
          [
            'A fingerstick glucose',
            'A test for neck stiffness',
            'A 12-lead ECG, delaying transport until it is complete',
            'A trial of sitting the patient up to see whether the weakness changes',
          ],
          0,
          'Hypoglycemia can produce focal weakness and speech disturbance and is reversed in minutes, so glucose is checked in every suspected stroke. An ECG is useful for finding atrial fibrillation but must not delay transport.',
          ['cond.hypoglycemia', 'lab.glucose', 'cond.ischemic-stroke'], [AIS, HYPOGLYCEMIA]),
        check(`${EMERGENCIES}.time-critical-stroke-care`, 3, 'Stroke', 'interpretation', 2,
          'Why is a CT of the head without contrast performed before thrombolysis is considered?',
          [
            'To measure the exact size of the penumbra',
            'To confirm the clot, which always shows as a bright vessel',
            'To check that the skull is intact before treatment',
            'To exclude bleeding, because a clot-dissolving drug would make a hemorrhage worse',
          ],
          3,
          'Ischemic and hemorrhagic stroke cannot be told apart reliably at the bedside, and thrombolysis in a hemorrhage is harmful, so the first job of the CT is to exclude blood. An early CT in ischemic stroke is often normal or shows only subtle changes.',
          ['proc.ct-head', 'cond.intracerebral-hemorrhage', 'proc.stroke-thrombolysis'], [AIS]),
      ],
      summary: [
        'Ischemic stroke has a dying core and a salvageable penumbra; treatment speed decides how much is saved.',
        'From the field: stroke scale, last-known-well time, glucose, anticoagulant history and a pre-alert.',
        'CT first to exclude bleeding; thrombolysis and thrombectomy are specialist decisions with time and imaging criteria.',
      ],
    },

    // 2 ─ intracranial bleeding
    {
      id: `${EMERGENCIES}.intracranial-bleeding`,
      title: 'Intracranial bleeding: subarachnoid, intracerebral, subdural and epidural',
      objectives: [
        'Place the four kinds of intracranial bleeding in relation to the [[anat.meninges|meninges]] and name the usual vessel for each.',
        'Recognize the typical story of each: thunderclap headache, sudden deficit with headache and vomiting, slow decline after a minor fall, and the lucid interval.',
        'Explain why anticoagulants, blood pressure and repeated neurological observations matter in every one of them.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Four spaces, four bleeds',
          body: [
            'The skull is a closed box. Blood that escapes takes up room, and the space it enters decides its shape, speed and symptoms. Work from outside in through the [[anat.meninges|meninges]].',
            '[[cond.epidural-hematoma|Epidural hematoma]]: between skull and dura, usually arterial (classically the middle meningeal artery under a temple fracture). Fast.',
            '[[cond.subdural-hematoma|Subdural hematoma]]: under the dura, from torn bridging veins. Can be acute after major trauma or build over days to weeks after a minor fall.',
            '[[cond.subarachnoid-hemorrhage|Subarachnoid hemorrhage]]: into the fluid space around the brain, from trauma or a ruptured aneurysm on the [[anat.cerebral-circulation|circle of Willis]].',
            '[[cond.intracerebral-hemorrhage|Intracerebral hemorrhage]]: into the brain tissue itself, most often from small vessels damaged by long-standing high blood pressure.',
          ],
        },
        {
          title: 'The story of each',
          body: [
            'Epidural: a blow to the head, sometimes a brief loss of consciousness, then a lucid interval, then rapid decline with a [[find.pupil-abnormalities|dilating pupil]] on the side of the clot. The lucid interval is classic but often absent.',
            'Subdural: an older adult or a person on an anticoagulant, a fall that seemed trivial, then [[find.headache|headache]], drowsiness, confusion or unsteadiness that creeps in. Brain shrinkage with age stretches the bridging veins.',
            'Subarachnoid: a thunderclap headache, the worst of the person\'s life and at full strength within about a minute, often with vomiting, [[find.neck-stiffness|neck stiffness]] or a brief collapse.',
            'Intracerebral: a sudden focal deficit like an ischemic stroke, more often with headache, vomiting and a falling level of consciousness. These features raise suspicion but do not replace a scan.',
          ],
        },
        {
          title: 'What is done, and why',
          body: [
            'A [[proc.ct-head|CT of the head]] shows fresh blood as bright. Shape gives the space: lens-shaped for epidural, crescent for subdural, blood in the grooves and cisterns for subarachnoid, a bright mass in the tissue for intracerebral.',
            'Bleeding grows in the first hours. Three things limit it: reversing anticoagulants ([[proc.anticoagulant-reversal|anticoagulant reversal]]), controlling very high blood pressure to the target the team sets, and early neurosurgical opinion.',
            'Surgery depends on the bleed: [[proc.craniotomy|craniotomy]] to remove an epidural or acute subdural clot, an [[proc.external-ventricular-drain|external ventricular drain]] when blood blocks the fluid pathways and causes [[cond.hydrocephalus|hydrocephalus]], and coiling or clipping of a ruptured aneurysm.',
            'After aneurysmal subarachnoid hemorrhage, arteries can narrow days later and cause delayed ischemia. [[drug.nimodipine|Nimodipine]] is given to improve outcome.',
          ],
        },
        {
          title: 'Watching for the turn',
          body: [
            'All four can raise [[phys.intracranial-pressure|intracranial pressure]]. The earliest sign is usually a fall in the [[proc.glasgow-coma-scale|Glasgow Coma Scale]], which is why observations are repeated and trends are handed over.',
            'A new unequal pupil, vomiting, a worsening headache or [[find.cushing-triad|Cushing\'s triad]] means [[cond.brain-herniation|herniation]] may be starting: escalate at once.',
            'Misconception: "they walked and talked after the injury, so the head is fine." Epidural and subdural bleeds can both appear after a normal first assessment. Anyone on an anticoagulant with a head strike needs a low threshold for imaging.',
            'Misconception: "a normal CT rules out subarachnoid hemorrhage at any time." CT is most sensitive early; later, a [[proc.lumbar-puncture|lumbar puncture]] or vessel imaging may be needed. The decision belongs to the treating team.',
          ],
        },
      ],
      checks: [
        check(`${EMERGENCIES}.intracranial-bleeding`, 1, 'Intracranial hemorrhage', 'interpretation', 1,
          'An 82-year-old man taking an anticoagulant fell and struck his head two weeks ago. His family reports increasing drowsiness, headache and an unsteady walk. Which bleed fits this story best?',
          [
            'Epidural hematoma from a torn meningeal artery',
            'Subdural hematoma from torn bridging veins',
            'Aneurysmal subarachnoid hemorrhage',
            'Bleeding into the spinal cord',
          ],
          1,
          'A slow decline over days to weeks after a minor fall in an older, anticoagulated person is typical of subdural hematoma, where stretched bridging veins bleed slowly. Epidural bleeding is arterial and declines over hours, not weeks.',
          ['cond.subdural-hematoma', 'cond.epidural-hematoma', 'anat.meninges'], [ATLS, KANDEL]),
        check(`${EMERGENCIES}.intracranial-bleeding`, 2, 'Intracranial hemorrhage', 'recall', 1,
          'A 45-year-old woman describes a headache that reached its worst within a minute while lifting a box, followed by vomiting. What must be excluded first?',
          [
            'Migraine without aura',
            'Tension-type headache',
            'Sinus infection',
            'Subarachnoid hemorrhage',
          ],
          3,
          'A thunderclap headache, maximal within about a minute, is subarachnoid hemorrhage until proven otherwise and needs urgent imaging. Migraine is far more common but typically builds over minutes to hours.',
          ['cond.subarachnoid-hemorrhage', 'find.headache', 'proc.ct-head'], [SAH]),
        check(`${EMERGENCIES}.intracranial-bleeding`, 3, 'Intracranial hemorrhage', 'decision', 2,
          'A patient with an intracerebral hemorrhage is found to be taking warfarin. Besides blood pressure control and neurosurgical review, what is the priority?',
          [
            'Rapid reversal of the anticoagulant according to hospital protocol',
            'Giving a clot-dissolving drug to restore flow around the bleed',
            'Withholding all treatment until a repeat scan in 24 hours',
            'Starting an antiplatelet drug to prevent a second stroke',
          ],
          0,
          'Hematomas expand in the first hours and anticoagulation makes that more likely, so reversal is urgent. Thrombolysis and antiplatelet drugs would worsen the bleeding.',
          ['cond.intracerebral-hemorrhage', 'proc.anticoagulant-reversal', 'cond.anticoagulant-associated-bleeding'], [ICH]),
      ],
      summary: [
        'Epidural (arterial, fast), subdural (venous, can be slow), subarachnoid (thunderclap headache) and intracerebral (stroke-like deficit) differ by the space the blood enters.',
        'CT shows fresh blood; limiting growth means reversing anticoagulants, controlling blood pressure and early neurosurgical input.',
        'A falling Glasgow Coma Scale or a new unequal pupil signals rising pressure and needs immediate escalation.',
      ],
    },

    // 3 ─ status epilepticus
    {
      id: `${EMERGENCIES}.status-epilepticus`,
      title: 'Status epilepticus',
      objectives: [
        'Define [[cond.status-epilepticus|status epilepticus]] and explain why a seizure lasting more than 5 minutes is treated as one.',
        'Describe the stepwise treatment as a concept: support and glucose, a benzodiazepine, a second-line antiseizure drug, then anesthesia.',
        'List reversible causes to look for and recognize that seizures can continue without visible movement.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'When a seizure does not stop',
          body: [
            'Most [[cond.seizure|seizures]] end by themselves within one to two minutes. The brain has brakes: inhibitory [[phys.neurotransmitters|neurotransmitters]] such as GABA shut the discharge down.',
            'Status epilepticus is the failure of those brakes. For a generalized convulsive seizure, the working definition is continuous seizure activity for 5 minutes or more, or repeated seizures without recovery of consciousness in between.',
            'Five minutes is chosen because a seizure that has lasted that long is unlikely to stop without treatment. Around 30 minutes, the risk of lasting injury to neurons rises.',
            'The longer it runs, the harder it is to stop: receptors for GABA are pulled off the cell surface, so [[drug.benzodiazepines|benzodiazepines]] work less well later than early.',
          ],
        },
        {
          title: 'What the body is doing',
          body: [
            'A convulsion is intense muscular work with impaired breathing. Oxygen falls, carbon dioxide and [[lab.lactate|lactate]] rise, temperature climbs and muscle can break down ([[cond.rhabdomyolysis|rhabdomyolysis]]).',
            'The airway is at risk from the tongue, secretions and vomit. The patient may bite the tongue or be injured by surroundings.',
            'Early on, blood pressure and heart rate are high. Late, the body\'s compensation fails and blood pressure can fall.',
          ],
        },
        {
          title: 'The steps of treatment',
          body: [
            'Step 0, the first minutes: note the time, protect from injury, do not put anything in the mouth, position to keep the airway clear, give [[drug.oxygen|oxygen]], and check a fingerstick [[lab.glucose|glucose]]. Treat [[cond.hypoglycemia|hypoglycemia]] at once.',
            'Step 1, at 5 minutes: a benzodiazepine by the route available (into a vein, into muscle, or by the buccal or nasal route) at the dose in the local protocol. Under-dosing is a common error; so is stacking many doses and stopping breathing.',
            'Step 2, if seizures continue: a longer-acting intravenous [[drug.antiseizure-medications|antiseizure medication]]. Several are used and guidelines do not rank one clearly above the others.',
            'Step 3, refractory status: anesthetic drugs with a secured airway ([[rapid-sequence-intubation|intubation]]) and intensive care, with [[proc.eeg|EEG]] monitoring to confirm the seizures have stopped.',
          ],
        },
        {
          title: 'Find the cause, and check it has stopped',
          body: [
            'Common triggers: missed antiseizure medication, alcohol withdrawal, [[cond.hyponatremia|low sodium]], low glucose, [[cond.ischemic-stroke|stroke]] or bleeding, head injury, [[cond.meningitis|meningitis]] or [[cond.encephalitis|encephalitis]], drug toxicity, and in pregnancy or soon after birth, [[cond.eclampsia|eclampsia]], which has its own treatment.',
            'After a convulsion stops, the patient should wake gradually (the post-ictal phase). If they stay deeply unresponsive, or show only subtle twitching or eye deviation, seizures may be continuing without convulsions: non-convulsive status. Only EEG can show this.',
            'Misconception: "wait and see, it will stop like the others." At 5 minutes it is an emergency. Call for help early and note the start time.',
            'Misconception: "a paralyzed, intubated patient who is still must have stopped seizing." Muscle relaxants stop movement, not the electrical seizure.',
          ],
        },
      ],
      checks: [
        check(`${EMERGENCIES}.status-epilepticus`, 1, 'Seizures', 'recall', 1,
          'A generalized convulsive seizure is treated as status epilepticus once it has lasted how long?',
          [
            '1 minute',
            '30 minutes',
            '5 minutes',
            '60 minutes',
          ],
          2,
          'A convulsive seizure that has lasted 5 minutes is unlikely to stop by itself, so treatment starts then. Thirty minutes is the point after which long-term injury becomes more likely, not the point to begin treating.',
          ['cond.status-epilepticus', 'cond.seizure'], [ILAE_STATUS, STATUS_AES]),
        check(`${EMERGENCIES}.status-epilepticus`, 2, 'Seizures', 'decision', 2,
          'A man has been convulsing for 6 minutes. His airway is positioned, oxygen is on and his glucose is normal. Which drug class is the first-line treatment?',
          [
            'An antipsychotic',
            'A benzodiazepine',
            'An opioid',
            'A muscle relaxant given alone',
          ],
          1,
          'Benzodiazepines strengthen GABA inhibition and are the first-line drugs for convulsive status epilepticus. A muscle relaxant alone would stop the movements while the electrical seizure continues unseen.',
          ['drug.benzodiazepines', 'cond.status-epilepticus'], [STATUS_AES]),
        check(`${EMERGENCIES}.status-epilepticus`, 3, 'Seizures', 'interpretation', 3,
          'Forty minutes after a prolonged convulsion was stopped with medication, a patient remains deeply unresponsive with occasional eye flickering. What should the team consider?',
          [
            'Normal sleep after a seizure; no action is needed',
            'A functional (non-epileptic) event, which needs no investigation',
            'That the medication has cured the underlying cause',
            'Ongoing non-convulsive seizures, which need an EEG to detect',
          ],
          3,
          'Failure to wake after convulsions stop, particularly with subtle eye or facial movements, raises the possibility of non-convulsive status, which only EEG can confirm. Sedating drugs and the post-ictal state are alternatives, but they are diagnoses made after seizures are excluded.',
          ['cond.status-epilepticus', 'proc.eeg', 'find.coma'], [ILAE_STATUS]),
      ],
      summary: [
        'A convulsion lasting 5 minutes is status epilepticus: time it, support the airway, check glucose and treat.',
        'Treatment steps up from a benzodiazepine to an intravenous antiseizure drug to anesthesia with EEG monitoring.',
        'Look for the trigger, and suspect non-convulsive seizures in a patient who does not wake.',
      ],
    },

    // 4 ─ TBI, raised ICP, herniation
    {
      id: `${EMERGENCIES}.tbi-raised-icp-herniation`,
      title: 'Traumatic brain injury, raised intracranial pressure and herniation',
      objectives: [
        'Distinguish primary from secondary brain injury and name the two secondary insults every responder can prevent.',
        'Use the Monro–Kellie doctrine and the cerebral perfusion pressure equation to explain why a swelling brain loses its blood supply.',
        'Recognize the signs of [[cond.brain-herniation|herniation]] and describe the temporizing measures as concepts.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Two injuries',
          body: [
            'The primary injury happens at the moment of impact: bruised tissue, torn axons, torn vessels. Nothing done afterwards reverses it. See [[cond.traumatic-brain-injury|traumatic brain injury]] and, at the mild end, [[cond.concussion|concussion]].',
            'The secondary injury develops over the following minutes to days: swelling, expanding clots, and damage from too little oxygen or blood flow. This part is preventable.',
            'Two insults do the most harm and are within everyone\'s reach: low oxygen ([[find.hypoxemia|hypoxemia]]) and low blood pressure. A single episode of either worsens outcome after a severe head injury.',
            'Severity is graded by the [[proc.glasgow-coma-scale|Glasgow Coma Scale]]: 13–15 mild, 9–12 moderate, 8 or less severe. The trend matters more than one number.',
          ],
        },
        {
          title: 'A closed box',
          body: [
            'The skull holds three things: brain, blood and cerebrospinal fluid. The Monro–Kellie doctrine says that if one grows, another must shrink or the [[phys.intracranial-pressure|pressure]] rises.',
            'At first, fluid and venous blood are squeezed out and the pressure barely changes. Once that reserve is used, a small extra volume causes a steep rise.',
            'Blood flow to the brain is driven by the [[phys.cerebral-perfusion-pressure|cerebral perfusion pressure]]: mean arterial pressure minus intracranial pressure. If intracranial pressure climbs or blood pressure falls, perfusion drops.',
            'The injured brain also loses [[phys.cerebral-autoregulation|autoregulation]], so flow follows blood pressure passively. This is why hypotension is so damaging.',
          ],
        },
        {
          title: 'Herniation: brain pushed through a gap',
          body: [
            'When pressure on one side is high enough, brain tissue is forced past the rigid folds of dura or down through the opening at the base of the skull, squeezing the [[anat.brainstem|brainstem]].',
            'Signs: a falling Glasgow Coma Scale; one pupil that becomes large and stops reacting, because the third [[anat.cranial-nerves|cranial nerve]] is compressed ([[find.pupil-abnormalities|abnormal pupils]]); [[find.abnormal-posturing|abnormal posturing]]; and irregular breathing.',
            '[[find.cushing-triad|Cushing\'s triad]] is a rising blood pressure with a wide pulse pressure, a slow pulse and irregular breathing. It is a late sign of brainstem compression.',
            'The high blood pressure in Cushing\'s triad is the body defending perfusion. Do not treat it as a blood pressure problem.',
          ],
        },
        {
          title: 'Protecting the brain',
          body: [
            'Airway and oxygen first: keep the saturation normal and secure the airway when the patient cannot protect it. Keep the systolic pressure up; guidelines set thresholds by age.',
            'Ventilate to a normal carbon dioxide level, guided by [[proc.capnography|capnography]]. Low carbon dioxide narrows brain vessels and lowers pressure but also cuts blood flow, so brief hyperventilation is reserved for signs of active herniation, under protocol.',
            'Simple measures: head of the bed raised about 30 degrees, neck in the midline, a [[dev.cervical-collar|collar]] and ties that do not compress the neck veins, treatment of pain, agitation, fever and seizures.',
            'Bridges to surgery: osmotic therapy with [[drug.mannitol|mannitol]] or [[drug.hypertonic-saline|hypertonic saline]] draws water out of the brain. Definitive care is neurosurgical: [[proc.craniotomy|removing a clot or part of the skull]], with [[proc.intracranial-pressure-monitoring|pressure monitoring]] to guide treatment.',
            'Misconception: "hyperventilate every head injury." Routine hyperventilation reduces blood flow to a brain that already has too little.',
          ],
        },
      ],
      activity: {
        id: 'tool.gcs-pupil-trainer',
        prompt:
          'Score five vignettes, then switch to pupil mode. Find the patient with one fixed, dilated pupil and say aloud which nerve is compressed, on which side the clot is likely to be, and what you would hand over.',
      },
      checks: [
        check(`${EMERGENCIES}.tbi-raised-icp-herniation`, 1, 'Head injury', 'interpretation', 2,
          'A patient with a severe head injury has a mean arterial pressure of 80 mmHg and an intracranial pressure of 30 mmHg. What is the cerebral perfusion pressure?',
          [
            '110 mmHg',
            '80 mmHg',
            '50 mmHg',
            '30 mmHg',
          ],
          2,
          'Cerebral perfusion pressure is mean arterial pressure minus intracranial pressure: 80 − 30 = 50 mmHg, below the 60–70 mmHg range that severe head injury guidelines aim for. Adding the two numbers is the common slip.',
          ['phys.cerebral-perfusion-pressure', 'phys.intracranial-pressure', 'cond.raised-intracranial-pressure'], [TBI]),
        check(`${EMERGENCIES}.tbi-raised-icp-herniation`, 2, 'Head injury', 'safety', 1,
          'Which pair of secondary insults should every responder work hardest to prevent after a severe head injury?',
          [
            'Low oxygen and low blood pressure',
            'High blood sugar and a fast pulse',
            'Pain and nausea',
            'A high blood pressure and a slow pulse',
          ],
          0,
          'Hypoxemia and hypotension starve an injured brain that can no longer regulate its own flow, and each is linked to worse outcome. A high pressure with a slow pulse is Cushing\'s response, a sign to recognize rather than an insult to prevent.',
          ['cond.traumatic-brain-injury', 'find.hypoxemia', 'phys.cerebral-autoregulation'], [TBI, ATLS]),
        check(`${EMERGENCIES}.tbi-raised-icp-herniation`, 3, 'Head injury', 'interpretation', 2,
          'After a motorcycle crash, a patient\'s Glasgow Coma Scale falls from 11 to 6 and the left pupil becomes large and unreactive. What is the most likely explanation?',
          [
            'Direct injury to the left eye only',
            'An opioid effect',
            'A normal variation in pupil size',
            'Herniation compressing the left third cranial nerve, most likely from an expanding lesion on the left',
          ],
          3,
          'A newly fixed, dilated pupil with a falling conscious level indicates compression of the third nerve by herniating brain, usually on the same side as the mass. Opioids make pupils small, not large.',
          ['cond.brain-herniation', 'find.pupil-abnormalities', 'proc.pupil-assessment'], [TBI, KANDEL]),
      ],
      summary: [
        'The primary injury is done; care aims to prevent secondary injury, above all hypoxemia and hypotension.',
        'Cerebral perfusion pressure = mean arterial pressure − intracranial pressure; a closed skull has little reserve.',
        'A falling Glasgow Coma Scale, a blown pupil, posturing or Cushing\'s triad means herniation: temporize and get neurosurgical help.',
      ],
    },

    // 5 ─ spinal cord injury
    {
      id: `${EMERGENCIES}.spinal-cord-injury-and-autonomic-emergencies`,
      title: 'Spinal cord injury, neurogenic shock and autonomic dysreflexia',
      objectives: [
        'Work out the level of a [[cond.spinal-cord-injury|spinal cord injury]] from movement, sensation and breathing.',
        'Distinguish [[cond.neurogenic-shock|neurogenic shock]] from [[cond.hemorrhagic-shock|hemorrhagic shock]] and explain why bleeding is assumed first.',
        'Recognize [[cond.autonomic-dysreflexia|autonomic dysreflexia]] and describe its first-line management.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Finding the level',
          body: [
            'The [[anat.spinal-cord|spinal cord]] carries movement down and sensation up. An injury cuts off what lies below it, so the examination maps the injury.',
            'Test movement by [[anat.dermatomes-and-myotomes|myotome]] (for example elbow bending C5, wrist extension C6, elbow straightening C7, hip flexion L2, ankle and toe movement L4–S1) and sensation by dermatome (nipple line about T4, navel about T10).',
            'Breathing: the diaphragm is supplied by C3–C5 through the phrenic nerve. An injury above this can stop breathing; an injury just below leaves the [[anat.diaphragm|diaphragm]] working alone, with the belly rising and the chest sinking on each breath.',
            'Injuries are called complete when no movement or sensation remains below the level, including around the anus, and incomplete when some is preserved. Incomplete injuries have more potential to recover.',
          ],
        },
        {
          title: 'Protecting the cord',
          body: [
            '[[proc.spinal-motion-restriction|Spinal motion restriction]] aims to stop an unstable spine from causing further cord damage. It is applied by criteria in the local protocol, not to every trauma patient.',
            'A [[dev.cervical-collar|cervical collar]] has costs: it can make airway management harder, raise pressure in the neck veins and cause pressure sores. Airway and breathing always come first.',
            'As in head injury, the injured cord tolerates low oxygen and low blood pressure badly. Supporting both is part of protecting the cord.',
          ],
        },
        {
          title: 'Neurogenic shock',
          body: [
            'The [[anat.autonomic-nervous-system|sympathetic nerves]] leave the cord between T1 and L2. A high injury, usually at T6 or above, cuts the brain\'s control of them.',
            'Without sympathetic tone, blood vessels relax and blood pressure falls. The vagus nerve, which travels outside the cord, is left unopposed, so the heart is slow. The skin below the injury is warm and dry.',
            'Compare [[cond.hemorrhagic-shock|hemorrhagic shock]]: low pressure with a fast pulse and cool, pale skin. But trauma patients can have both, and bleeding kills faster.',
            'Rule: in trauma, low blood pressure is bleeding until bleeding has been excluded. Neurogenic shock is treated with careful fluids, then drugs that tighten vessels such as [[norepinephrine]], and [[atropine]] or pacing for severe slowing, as the team directs.',
            'Do not confuse it with spinal shock, which is the temporary loss of reflexes and tone below a new injury. Spinal shock is about reflexes; neurogenic shock is about circulation.',
          ],
        },
        {
          title: 'Autonomic dysreflexia: weeks to years later',
          body: [
            'After an injury at T6 or above, a strong stimulus below the level, most often a full bladder or bowel, sets off a reflex burst of sympathetic activity that the brain can no longer switch off.',
            'Vessels below the injury clamp down and blood pressure rises steeply. The patient has a pounding [[find.headache|headache]], flushing and sweating above the level and often a slow pulse.',
            'It is an emergency: untreated, the pressure can cause [[cond.intracerebral-hemorrhage|brain hemorrhage]] or seizures.',
            'First actions: sit the patient upright, loosen tight clothing and devices, then look for and remove the cause. Check for a blocked or kinked catheter or [[cond.urinary-retention|a full bladder]] first, then the bowel, then skin. Drugs to lower the pressure follow if this fails.',
            'A blood pressure that looks ordinary may be high for this patient: resting pressure after a high cord injury is often low.',
          ],
        },
      ],
      activity: {
        id: 'tool.dermatome-reflex-lab',
        prompt:
          'In lesion mode set a complete cord lesion at C6, then at T6, then at L1. For each, predict before you look: which arm and leg movements remain, where sensation stops, and whether the patient is at risk of neurogenic shock or autonomic dysreflexia.',
      },
      checks: [
        check(`${EMERGENCIES}.spinal-cord-injury-and-autonomic-emergencies`, 1, 'Spinal cord injury', 'interpretation', 2,
          'After a diving injury a man cannot move his legs. His blood pressure is 82/40 mmHg, his pulse 48 per minute, and his feet are warm and pink. Which type of shock do these findings suggest?',
          [
            'Hemorrhagic shock',
            'Neurogenic shock',
            'Cardiogenic shock',
            'Septic shock',
          ],
          1,
          'Low pressure with a slow pulse and warm, dry skin follows loss of sympathetic outflow in a high cord injury. Hemorrhage typically gives a fast pulse and cool skin, but it must still be actively excluded in any trauma patient.',
          ['cond.neurogenic-shock', 'cond.spinal-cord-injury', 'cond.hemorrhagic-shock'], [ATLS]),
        check(`${EMERGENCIES}.spinal-cord-injury-and-autonomic-emergencies`, 2, 'Spinal cord injury', 'decision', 2,
          'A man with a T4 spinal cord injury from two years ago develops a pounding headache, a flushed face and a blood pressure of 190/110 mmHg. What is the best first action?',
          [
            'Lay him flat and raise his legs',
            'Give an analgesic for the headache and review in an hour',
            'Arrange a CT of the head before doing anything else',
            'Sit him upright, loosen anything tight and check for a blocked catheter or full bladder',
          ],
          3,
          'This is autonomic dysreflexia: sitting up lowers the pressure by pooling blood, and removing the trigger, most often a full bladder, ends the reflex. Lying him flat would raise the pressure in his head further.',
          ['cond.autonomic-dysreflexia', 'cond.urinary-retention', 'anat.autonomic-nervous-system'], [KANDEL, OPENSTAX]),
        check(`${EMERGENCIES}.spinal-cord-injury-and-autonomic-emergencies`, 3, 'Spinal cord injury', 'recall', 1,
          'A patient with a neck injury breathes with the abdomen rising while the chest wall sinks on each breath in. What does this pattern indicate?',
          [
            'The diaphragm is working but the chest wall muscles are paralyzed',
            'The diaphragm is paralyzed but the chest wall muscles are working',
            'An anxious, voluntary breathing pattern',
            'A collapsed lung on both sides',
          ],
          0,
          'The diaphragm (C3–C5) still contracts, pushing the belly out, while paralyzed intercostal muscles let the chest be drawn in: a cervical cord injury below C5. Such patients tire and need close monitoring of breathing.',
          ['cond.spinal-cord-injury', 'anat.diaphragm', 'anat.dermatomes-and-myotomes'], [OPENSTAX, ATLS]),
      ],
      summary: [
        'Movement, sensation and breathing pattern give the level of a cord injury; C3–C5 supplies the diaphragm.',
        'Neurogenic shock is low pressure with a slow pulse and warm skin after a high injury, but bleeding is excluded first.',
        'Autonomic dysreflexia after an injury at T6 or above: sit up, loosen, find the trigger (bladder, bowel, skin).',
      ],
    },

    // 6 ─ meningitis, encephalitis, cauda equina
    {
      id: `${EMERGENCIES}.cns-infection-and-cauda-equina`,
      title: 'Meningitis, encephalitis and cauda equina syndrome',
      objectives: [
        'Recognize [[cond.meningitis|meningitis]] and [[cond.encephalitis|encephalitis]] from incomplete presentations and explain why treatment is not delayed for tests.',
        'State when imaging is done before a [[proc.lumbar-puncture|lumbar puncture]] and what happens to antibiotics meanwhile.',
        'List the red flags of [[cond.cauda-equina-syndrome|cauda equina syndrome]] and the urgency of imaging.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'Infection of the coverings: meningitis',
          body: [
            'Meningitis is inflammation of the [[anat.meninges|meninges]] and the fluid around the brain. Bacterial meningitis can kill within hours; viral meningitis is usually milder. They cannot be told apart reliably at the bedside.',
            'The classic triad is fever, [[find.neck-stiffness|neck stiffness]] and a change in mental state. Many patients do not have all three, but nearly all have at least two of: headache, fever, neck stiffness, altered mental state.',
            'A rash that does not fade when pressed suggests meningococcal infection and bloodstream infection ([[cond.sepsis|sepsis]]).',
            'Older adults and people with weak immune systems may show only confusion and a low-grade fever.',
          ],
        },
        {
          title: 'Do not wait for the test',
          body: [
            'The order is: recognize, take [[lab.blood-culture|blood cultures]], give antibiotics ([[drug.antibiotic-classes|antibiotic classes]]) and, where the protocol includes it, a corticosteroid such as dexamethasone with or just before the first dose.',
            'A [[proc.lumbar-puncture|lumbar puncture]] confirms the diagnosis and identifies the organism ([[lab.csf-analysis|cerebrospinal fluid analysis]]). It should be done promptly, but never at the price of delaying antibiotics.',
            'A [[proc.ct-head|CT of the head]] comes first only for selected patients: those with focal deficits, new seizures, a markedly reduced conscious level or severe immune compromise, where a mass could make the puncture dangerous. If CT is needed, antibiotics are given before the patient goes to the scanner.',
            'Staff exposed closely to respiratory secretions of a patient with meningococcal disease may need preventive antibiotics: follow [[proc.isolation-precautions|isolation precautions]] and local policy.',
          ],
        },
        {
          title: 'Infection of the brain itself: encephalitis',
          body: [
            'In encephalitis the brain tissue is inflamed, so brain function is disturbed early: confusion, changed behavior or personality, [[cond.seizure|seizures]], [[find.aphasia|speech disturbance]] or focal weakness, with fever and headache.',
            'Herpes simplex virus is the most important treatable cause in adults. An intravenous antiviral is started on suspicion, without waiting for confirmation.',
            'Diagnosis uses lumbar puncture with [[lab.molecular-tests|molecular tests]] for viruses, [[proc.mri-brain|MRI]] and often [[proc.eeg|EEG]]. Some encephalitis is autoimmune rather than infectious.',
            'Misconception: "odd behavior with fever is psychiatric or just delirium." New confusion with fever needs infection of the nervous system considered every time.',
          ],
        },
        {
          title: 'Cauda equina syndrome',
          body: [
            'The cord ends at about the first or second lumbar vertebra. Below it the nerve roots hang in a bundle, the cauda equina ("horse\'s tail"), supplying the legs, bladder, bowel and the skin of the saddle area.',
            'A large disc prolapse, tumor, bleed, abscess or fracture can compress the bundle. Because these are [[anat.peripheral-nerves|nerve roots]], the signs are lower motor neuron: weakness, reduced reflexes and numbness.',
            'Red flags in a person with back pain: new difficulty passing urine, [[cond.urinary-retention|retention]] or incontinence; loss of bowel control; numbness around the anus, genitals or inner thighs (saddle anesthesia); sciatica or weakness in both legs; new sexual dysfunction.',
            'Ask directly: patients often do not volunteer these symptoms. A bladder scan after voiding helps detect retention.',
            'Any red flag needs emergency [[proc.mri-brain|MRI of the spine]] and a surgical opinion. Decompression is time-critical: once bladder function is fully lost, it often does not return.',
          ],
        },
      ],
      checks: [
        check(`${EMERGENCIES}.cns-infection-and-cauda-equina`, 1, 'Central nervous system infection', 'safety', 2,
          'A 30-year-old has fever, neck stiffness, confusion and a new seizure. The team wants a CT of the head before lumbar puncture. What should happen to the antibiotics?',
          [
            'Hold them until the CT and lumbar puncture are complete, so the cultures are not affected',
            'Hold them until the fluid results confirm bacteria',
            'Give them now, after blood cultures, before the patient goes to CT',
            'Give them only if the CT is abnormal',
          ],
          2,
          'Delay in antibiotics worsens outcome in bacterial meningitis, so when imaging must precede lumbar puncture, blood cultures are drawn and treatment is given first. Protecting the yield of the fluid culture is the tempting reason to wait and is not worth the risk.',
          ['cond.meningitis', 'proc.lumbar-puncture', 'lab.blood-culture'], [MENINGITIS]),
        check(`${EMERGENCIES}.cns-infection-and-cauda-equina`, 2, 'Central nervous system infection', 'interpretation', 2,
          'A 55-year-old has had two days of fever and headache, and today is confused, speaking nonsense and has had a seizure. There is no neck stiffness. Which diagnosis must be treated on suspicion?',
          [
            'Tension-type headache',
            'Herpes simplex encephalitis',
            'Bell\'s palsy',
            'Cauda equina syndrome',
          ],
          1,
          'Fever with early disturbance of brain function (confusion, language disturbance, seizures) points to encephalitis, and herpes simplex is the treatable cause for which antiviral treatment is started before confirmation. Absence of neck stiffness does not exclude it.',
          ['cond.encephalitis', 'cond.seizure', 'find.altered-mental-status'], [MENINGITIS, KANDEL]),
        check(`${EMERGENCIES}.cns-infection-and-cauda-equina`, 3, 'Spine', 'decision', 1,
          'A 40-year-old with a week of low back pain now reports numbness around the genitals and difficulty starting urination. What is the right response?',
          [
            'Emergency MRI of the spine and surgical review',
            'Pain relief and review in two weeks',
            'A course of physical therapy first',
            'A urine culture, treating as a urinary infection',
          ],
          0,
          'Saddle numbness and new bladder dysfunction with back pain are red flags for cauda equina syndrome, where delay risks permanent loss of bladder, bowel and sexual function. Treating it as simple back strain or a urinary infection is the dangerous error.',
          ['cond.cauda-equina-syndrome', 'proc.mri-brain', 'cond.urinary-retention'], [KANDEL]),
      ],
      summary: [
        'Suspected bacterial meningitis: cultures and antibiotics without delay; CT first only for selected patients, after antibiotics.',
        'Fever with confusion, seizures or changed behavior suggests encephalitis; antiviral treatment starts on suspicion.',
        'Back pain with bladder, bowel or saddle symptoms is cauda equina syndrome until emergency MRI says otherwise.',
      ],
    },
  ],
};

// ─── Course 5: Neurological diagnostics and treatment ────────────────────────
const COURSE_DIAGNOSTICS: ModuleCourse = {
  id: DIAGNOSTICS,
  system: 'nervous',
  title: 'Neurological diagnostics and treatment',
  summary:
    'What each neurological test can and cannot show, how to read the common results in a structured way, and how the main procedures and drug groups work. The aim is to understand reports and plans, not to replace the specialist who makes them.',
  audience:
    'Nurses, paramedics, students and physicians in training who meet these tests and treatments in practice. Assumes the foundations course. Drug doses and eligibility criteria are left to local protocol and the drug label.',
  level: 'core',
  prerequisites: ['nervous.course.foundations', 'nervous.course.assessment'],
  sources: [KANDEL, AIS, ICH, TBI, MENINGITIS, STATUS_AES, 'src.tietz', OPENSTAX],
  review: 'draft',
  lessons: [
    // 1 ─ CT head
    {
      id: `${DIAGNOSTICS}.reading-ct-head`,
      title: 'Reading a CT of the head: a structured approach',
      objectives: [
        'Explain what brightness on a CT image means and name what appears bright, gray and dark.',
        'Apply a fixed search order to a [[proc.ct-head|CT of the head]]: blood, cisterns, brain, ventricles, bone.',
        'Recognize the signs of mass effect and state the main limits of CT.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'What the gray scale means',
          body: [
            'CT builds slices of the head from X-rays. Each point is shaded by how much it blocks the beam: dense material is bright, less dense material is dark.',
            'Brightest to darkest: bone and metal; fresh clotted blood; gray matter; white matter (slightly darker, because of fatty myelin); cerebrospinal fluid; fat; air (black).',
            'So fresh blood is brighter than brain, and swollen or dying tissue, which holds extra water, is darker than normal brain.',
            'Images are shown as if you stand at the patient\'s feet looking up: the patient\'s right is on your left.',
          ],
        },
        {
          title: 'A search order: Blood Can Be Very Bad',
          body: [
            'A fixed order stops the eye from fixing on the first abnormality. One widely taught mnemonic is "Blood Can Be Very Bad".',
            'Blood: bright material where it should not be. Lens-shaped against the skull ([[cond.epidural-hematoma|epidural]]), crescent along the surface ([[cond.subdural-hematoma|subdural]]), in the grooves and around the brainstem ([[cond.subarachnoid-hemorrhage|subarachnoid]]), within the tissue ([[cond.intracerebral-hemorrhage|intracerebral]]) or in the ventricles.',
            'Cisterns: the fluid spaces around the [[anat.brainstem|brainstem]]. They should be dark and open. If they are squeezed shut, pressure is high; if bright, they contain blood.',
            'Brain: compare the two sides. Look for a dark area, loss of the normal boundary between gray and white matter, a mass, or shift of the midline.',
            'Ventricles: size, symmetry and blood ([[anat.ventricles-and-csf|ventricles and cerebrospinal fluid]]). Enlarged ventricles suggest [[cond.hydrocephalus|hydrocephalus]]; a squashed ventricle suggests pressure from that side.',
            'Bone: fractures, viewed on bone settings, and air inside the skull.',
          ],
        },
        {
          title: 'Mass effect',
          body: [
            'Anything that takes up room, such as a clot, a [[cond.brain-tumor|tumor]] or swelling, pushes on what is near it. The signs are the same whatever the cause.',
            'Look for: grooves on the brain surface (sulci) flattened on one side; a ventricle compressed; the midline pushed across; the cisterns around the brainstem narrowed or gone.',
            'Midline shift and loss of the cisterns warn of [[cond.raised-intracranial-pressure|raised intracranial pressure]] and impending [[cond.brain-herniation|herniation]], and should prompt an urgent call whatever the patient looks like at that moment.',
          ],
        },
        {
          title: 'What CT cannot tell you',
          body: [
            'Early [[cond.ischemic-stroke|ischemic stroke]] is often invisible on CT in the first hours. A normal scan in a patient with a clear deficit means "no bleed", not "no stroke".',
            'The back of the brain (brainstem and [[anat.cerebellum|cerebellum]]) is hard to see because of streaks from the thick surrounding bone. [[proc.mri-brain|MRI]] is better there.',
            'Bleeding that is days to weeks old fades to the same gray as brain and then becomes dark, so a chronic subdural can be easy to miss.',
            'CT uses ionizing radiation. One head scan is a small dose, but it is still a reason not to scan without an indication.',
            'Misconception: "I will read it myself and act." The structured look is for understanding and for spotting an emergency while waiting; the radiologist\'s report is the result.',
          ],
        },
      ],
      checks: [
        check(`${DIAGNOSTICS}.reading-ct-head`, 1, 'Neuroimaging', 'recall', 1,
          'On a CT of the head without contrast, how does fresh blood appear compared with normal brain?',
          [
            'Darker than brain',
            'The same shade as cerebrospinal fluid',
            'Black, like air',
            'Brighter than brain',
          ],
          3,
          'Clotted blood is denser than brain tissue and so appears brighter on CT. Extra water, as in swelling or an established infarct, makes tissue darker, which is the opposite change.',
          ['proc.ct-head', 'cond.intracerebral-hemorrhage'], [KANDEL, ICH]),
        check(`${DIAGNOSTICS}.reading-ct-head`, 2, 'Neuroimaging', 'interpretation', 2,
          'A CT after a head injury shows a bright crescent spread along the whole surface of one hemisphere, with the midline pushed toward the other side. What does this describe?',
          [
            'An epidural hematoma without mass effect',
            'A subdural hematoma with midline shift',
            'A normal scan in an older adult',
            'Hydrocephalus',
          ],
          1,
          'A crescent that follows the brain surface is the shape of a subdural collection, and displacement of the midline is mass effect. An epidural hematoma is held in by the skull sutures and looks lens-shaped.',
          ['cond.subdural-hematoma', 'cond.epidural-hematoma', 'cond.raised-intracranial-pressure'], [TBI, ATLS]),
        check(`${DIAGNOSTICS}.reading-ct-head`, 3, 'Neuroimaging', 'interpretation', 2,
          'A patient has had right-sided weakness and aphasia for 90 minutes. The CT of the head is reported as normal. What is the correct conclusion?',
          [
            'Bleeding has been excluded; an ischemic stroke remains likely',
            'A stroke has been excluded',
            'The symptoms must be functional',
            'The scan must be repeated with the patient lying prone',
          ],
          0,
          'CT is very good at showing fresh blood but often shows nothing in the first hours of an ischemic stroke, so a normal scan with a clear deficit supports, rather than excludes, ischemia. The decision about reperfusion treatment proceeds on that basis.',
          ['proc.ct-head', 'cond.ischemic-stroke', 'proc.stroke-thrombolysis'], [AIS]),
      ],
      summary: [
        'On CT, bone and fresh blood are bright; fluid, swelling and old infarcts are dark.',
        'Search in a fixed order: blood, cisterns, brain, ventricles, bone.',
        'Midline shift and squeezed cisterns mean dangerous pressure; a normal early CT does not exclude ischemic stroke.',
      ],
    },

    // 2 ─ MRI and vessel imaging
    {
      id: `${DIAGNOSTICS}.mri-and-vessel-imaging`,
      title: 'MRI, vessel imaging and when each is used',
      objectives: [
        'Compare CT and [[proc.mri-brain|MRI]] for speed, availability, what each shows best and their safety limits.',
        'Explain what diffusion-weighted imaging adds in stroke.',
        'Name the main ways of imaging the arteries of the neck and brain and why they are requested.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Two machines, two strengths',
          body: [
            '[[proc.ct-head|CT]] takes minutes, is available at all hours in most emergency departments and tolerates an unstable patient with monitoring attached. It is the first test for trauma and suspected bleeding.',
            'MRI uses a strong magnet and radio waves, with no ionizing radiation. It takes far longer, the patient lies in a narrow tube, and access for resuscitation is poor.',
            'MRI shows soft tissue in much finer detail: the [[anat.brainstem|brainstem]] and [[anat.cerebellum|cerebellum]], the [[anat.spinal-cord|spinal cord]], small strokes, inflammation and tumors.',
            'Choice follows the question. "Is there blood or a fracture, now?" is a CT question. "Is the cord compressed?", "is this [[cond.multiple-sclerosis|multiple sclerosis]]?" or "where is the seizure focus?" are MRI questions.',
          ],
        },
        {
          title: 'Sequences in plain words',
          body: [
            'An MRI study is a set of sequences, each tuned to show something different. You do not need the physics to read a report.',
            'Diffusion-weighted imaging detects water that can no longer move freely, which happens within minutes in tissue that is dying from lack of blood. It shows an [[cond.ischemic-stroke|ischemic stroke]] long before CT does.',
            'Fluid-sensitive sequences (T2 and FLAIR) show swelling, inflammation and older damage as bright areas. The plaques of multiple sclerosis are seen this way.',
            'Blood-sensitive sequences reveal even tiny old bleeds.',
            'Gadolinium contrast leaks where the barrier between blood and brain is broken, outlining tumors, abscesses and active inflammation. It is used with caution when kidney function is severely reduced ([[lab.egfr|estimated filtration rate]]).',
          ],
        },
        {
          title: 'Looking at the vessels',
          body: [
            'CT angiography: contrast dye injected into a vein, timed to the arteries. It is fast and is the usual way to look for a blocked large artery in acute stroke, the target of [[proc.mechanical-thrombectomy|thrombectomy]], or for an aneurysm after [[cond.subarachnoid-hemorrhage|subarachnoid hemorrhage]].',
            'Perfusion imaging estimates which tissue is already dead and which is under-supplied but alive. It is used to select some patients for late treatment.',
            'MR angiography shows vessels without radiation, sometimes without contrast.',
            'Carotid ultrasound screens the neck arteries for narrowing after a [[cond.transient-ischemic-attack|transient ischemic attack]] or stroke; severe narrowing may be treated by surgery or [[carotid-stenting|stenting]].',
            'Catheter angiography, with a tube passed up from the groin or wrist, gives the most detailed pictures and is also the route for treatment.',
          ],
        },
        {
          title: 'Safety and limits',
          body: [
            'The MRI magnet is always on. Loose metal becomes a projectile; some implants can move, heat or fail. Every person entering the room, staff included, is screened.',
            'Many modern pacemakers and defibrillators are MRI-conditional, meaning safe under set conditions that the device team confirms ([[pacemaker-implantation|pacemaker]], [[icd-implantation|defibrillator]]). Never assume.',
            'Iodinated contrast for CT carries a small risk of allergic-type reaction and is weighed against kidney function, but in a time-critical stroke most protocols do not wait for a [[lab.creatinine|creatinine]] result.',
            'Misconception: "MRI is the better scan, so it should be first." The better scan is the one that answers the question fast enough to change treatment. For a deteriorating trauma patient that is CT.',
          ],
        },
      ],
      checks: [
        check(`${DIAGNOSTICS}.mri-and-vessel-imaging`, 1, 'Neuroimaging', 'recall', 2,
          'Which imaging method shows an acute ischemic stroke earliest?',
          [
            'CT of the head without contrast',
            'A skull X-ray',
            'Diffusion-weighted MRI',
            'Carotid ultrasound',
          ],
          2,
          'Diffusion-weighted imaging detects restricted water movement in ischemic tissue within minutes, well before CT shows a dark area. CT is still done first in most centers because it is fast and excludes bleeding.',
          ['proc.mri-brain', 'cond.ischemic-stroke', 'proc.ct-head'], [AIS]),
        check(`${DIAGNOSTICS}.mri-and-vessel-imaging`, 2, 'Neuroimaging', 'decision', 2,
          'A patient with a severe stroke syndrome has a CT showing no blood. Which additional study looks for a blocked large artery that could be removed by thrombectomy?',
          [
            'CT angiography of the head and neck',
            'EEG',
            'Lumbar puncture',
            'A plain X-ray of the neck',
          ],
          0,
          'CT angiography outlines the arteries in seconds and identifies a large vessel occlusion, the target of mechanical thrombectomy. It is usually done in the same visit to the scanner as the first CT.',
          ['proc.mechanical-thrombectomy', 'proc.ct-head', 'anat.cerebral-circulation'], [AIS]),
        check(`${DIAGNOSTICS}.mri-and-vessel-imaging`, 3, 'Neuroimaging', 'safety', 1,
          'A nurse is asked to accompany a patient into the MRI room. Which statement is correct?',
          [
            'The magnet is only on during scanning, so metal objects are safe between sequences',
            'Only the patient needs screening for metal',
            'Oxygen cylinders are safe if they are held firmly',
            'Everyone entering is screened, because the magnet is always on and metal objects can become projectiles',
          ],
          3,
          'The main magnetic field is never switched off in normal use, so ordinary oxygen cylinders, scissors and some implants are dangerous to anyone in the room. Only equipment labeled as safe or conditional for MRI may enter.',
          ['proc.mri-brain'], [KANDEL]),
      ],
      summary: [
        'CT is fast and best for blood and bone; MRI is slower and best for soft tissue, the brainstem and the cord.',
        'Diffusion-weighted MRI shows ischemic stroke within minutes; CT angiography finds the blocked artery.',
        'MRI safety screening applies to everyone, and implanted cardiac devices need confirmation before scanning.',
      ],
    },

    // 3 ─ LP and CSF
    {
      id: `${DIAGNOSTICS}.lumbar-puncture-and-csf`,
      title: 'Lumbar puncture and cerebrospinal fluid results',
      objectives: [
        'Explain where a [[proc.lumbar-puncture|lumbar puncture]] needle goes and why that level is chosen.',
        'List the main reasons to delay or avoid the procedure.',
        'Interpret the usual patterns of [[lab.csf-analysis|cerebrospinal fluid]] in bacterial and viral meningitis and after bleeding.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'Where the needle goes',
          body: [
            'Cerebrospinal fluid is made in the [[anat.ventricles-and-csf|ventricles]], flows around the brain and cord in the subarachnoid space, and is reabsorbed into the veins.',
            'The adult [[anat.spinal-cord|spinal cord]] ends at about the first or second lumbar vertebra. Below it the fluid sac contains only mobile nerve roots, which move aside from a needle.',
            'The needle is passed between the vertebrae at L3–L4 or L4–L5. A line between the tops of the hip bones crosses the spine at about L4 and is the surface landmark.',
            'It passes skin, ligaments, the dura and the arachnoid ([[anat.meninges|meninges]]). The pressure can be measured with the patient lying on their side, and fluid is collected in numbered tubes.',
          ],
        },
        {
          title: 'When not to, or not yet',
          body: [
            'A mass or severe swelling inside the skull: removing fluid from below could let the brain shift downward ([[cond.brain-herniation|herniation]]). Focal deficits, new seizures, a markedly reduced conscious level or swelling of the optic disc are reasons to image first.',
            'A bleeding tendency: a low [[lab.platelet-count|platelet count]], a raised [[lab.pt-inr|INR]] or anticoagulant drugs risk bleeding around the cord. Thresholds are set locally.',
            'Infection of the skin at the puncture site.',
            'An unstable patient who cannot be positioned safely.',
            'None of these is a reason to delay treatment of suspected [[cond.meningitis|meningitis]]: antibiotics are given and the puncture follows when safe.',
          ],
        },
        {
          title: 'Reading the result',
          body: [
            'Normal fluid is clear and colorless, with very few white cells, no red cells, a protein level much lower than in blood, and a glucose about two-thirds of the blood [[lab.glucose|glucose]] taken at the same time.',
            'Bacterial meningitis: cloudy fluid, raised pressure, many white cells that are mainly neutrophils, high protein and low glucose compared with blood. Gram stain and culture may show the organism.',
            'Viral meningitis: clear fluid, a smaller rise in white cells that are mainly lymphocytes, normal or mildly raised protein and usually normal glucose. [[lab.molecular-tests|Molecular tests]] identify viruses.',
            'Bleeding: blood that does not clear from the first tube to the last, and yellow staining of the fluid (xanthochromia) from broken-down red cells, support [[cond.subarachnoid-hemorrhage|subarachnoid hemorrhage]]. Blood that clears suggests the needle nicked a vein.',
            'Other patterns include high protein with a normal cell count in [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]], and antibody bands confined to the fluid in [[cond.multiple-sclerosis|multiple sclerosis]].',
            'These are patterns, not rules: early bacterial infection and partly treated infection can look viral. The clinical picture decides treatment.',
          ],
        },
        {
          title: 'Afterwards',
          body: [
            'The commonest problem is a headache that is worse on sitting or standing and eases on lying flat, caused by fluid leaking through the hole in the dura. Narrow, non-cutting needles reduce it.',
            'Bed rest after the procedure has not been shown to prevent this headache. Most settle with fluids, simple analgesia and time; persistent cases can be treated by an anesthetist.',
            'Rare but serious: bleeding around the cord or infection. New leg weakness, numbness or bladder trouble after a puncture needs urgent review.',
            'Fluid samples cannot easily be retaken. Label the tubes in order and get them to the laboratory promptly, because cells break down within about an hour or two.',
          ],
        },
      ],
      activity: {
        id: 'tool.lab-explorer',
        prompt:
          'Open cerebrospinal fluid analysis in the lab explorer. For each component (appearance, white cells, protein, glucose) note the normal finding, then write a one-line description of the fluid you would expect in bacterial meningitis and in viral meningitis.',
      },
      checks: [
        check(`${DIAGNOSTICS}.lumbar-puncture-and-csf`, 1, 'Lumbar puncture', 'recall', 1,
          'Why is a lumbar puncture performed at the L3–L4 or L4–L5 level in adults?',
          [
            'The fluid is under the highest pressure there',
            'The spinal cord has ended above this level, so the needle meets only mobile nerve roots',
            'There are no meninges at this level',
            'The vertebrae there have no spinous processes',
          ],
          1,
          'The adult cord ends at about L1–L2; below it the sac holds only the roots of the cauda equina floating in fluid, which move away from the needle. The meninges are still present and must be crossed to reach the fluid.',
          ['proc.lumbar-puncture', 'anat.spinal-cord', 'anat.meninges'], [OPENSTAX]),
        check(`${DIAGNOSTICS}.lumbar-puncture-and-csf`, 2, 'Lumbar puncture', 'interpretation', 2,
          'Cerebrospinal fluid is cloudy, with a very high white cell count that is mostly neutrophils, high protein and a glucose far below the blood glucose. Which condition fits best?',
          [
            'Viral meningitis',
            'A normal sample',
            'Bacterial meningitis',
            'Guillain–Barré syndrome',
          ],
          2,
          'Neutrophils, high protein and low glucose relative to blood are the pattern of bacterial meningitis. Viral meningitis usually shows lymphocytes with normal glucose, and Guillain–Barré syndrome shows raised protein with few cells.',
          ['lab.csf-analysis', 'cond.meningitis', 'proc.lumbar-puncture'], [MENINGITIS, 'src.tietz']),
        check(`${DIAGNOSTICS}.lumbar-puncture-and-csf`, 3, 'Lumbar puncture', 'interpretation', 1,
          'Two days after a lumbar puncture a patient has a headache that is severe when standing and almost gone when lying flat. What is the likely cause?',
          [
            'Low fluid pressure from a continuing leak through the puncture hole',
            'Bacterial meningitis introduced by the needle',
            'Bleeding around the spinal cord',
            'A migraine triggered by the hospital stay',
          ],
          0,
          'A headache that depends on posture after a dural puncture is caused by fluid leakage and low pressure, and usually settles. Infection and bleeding are rare and present with fever or with new leg, sensory or bladder symptoms.',
          ['proc.lumbar-puncture', 'find.headache', 'anat.ventricles-and-csf'], [KANDEL]),
      ],
      summary: [
        'The needle enters below the end of the cord, at L3–L4 or L4–L5, after checking for raised pressure and bleeding risk.',
        'Bacterial pattern: neutrophils, high protein, low glucose. Viral pattern: lymphocytes, normal glucose.',
        'Never delay antibiotics for the puncture; a postural headache afterwards is common and usually settles.',
      ],
    },

    // 4 ─ EEG
    {
      id: `${DIAGNOSTICS}.eeg-and-seizure-monitoring`,
      title: 'EEG concepts and seizure monitoring',
      objectives: [
        'Explain what an [[proc.eeg|EEG]] records and why it reflects the cortex rather than single neurons.',
        'State what a routine EEG can and cannot say about a diagnosis of epilepsy.',
        'Give the main reasons for continuous EEG monitoring in hospital.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'What the electrodes pick up',
          body: [
            'Electrodes on the scalp record tiny voltage changes, measured in microvolts. One [[phys.action-potential|action potential]] is far too small and brief to be seen.',
            'What reaches the scalp is the summed activity at [[phys.synaptic-transmission|synapses]] of many thousands of neurons in the [[anat.cerebral-cortex|cerebral cortex]] that lie side by side and are active together.',
            'Electrodes are placed in a standard pattern over both hemispheres, so the trace shows where activity arises as well as what it looks like. Deep structures are seen poorly.',
            'Compare an ECG: both are surface recordings of summed electrical activity, but the heart beats as one organized wave, while the awake brain is deliberately unsynchronized.',
          ],
        },
        {
          title: 'Normal patterns and what changes them',
          body: [
            'Rhythms are described by frequency. An awake adult with eyes closed shows a rhythm of about 8–13 per second over the back of the head; it fades when the eyes open.',
            'Drowsiness and [[phys.sleep|sleep]] bring slower, larger waves in recognizable stages. Slow waves in an awake adult are abnormal.',
            'Slowing over one region suggests a local problem such as a [[cond.ischemic-stroke|stroke]] or [[cond.brain-tumor|tumor]]. Slowing everywhere suggests a general disturbance of brain function: sedative drugs, metabolic illness, [[cond.encephalitis|encephalitis]] or [[find.delirium|delirium]].',
            'Movement, muscle activity, sweat and nearby equipment all produce artifact. Much of the skill of reading an EEG is telling artifact from brain.',
          ],
        },
        {
          title: 'Seizures on the trace',
          body: [
            'A [[cond.seizure|seizure]] is abnormal, excessive, synchronized firing. On EEG it appears as a rhythmic discharge that starts, evolves in frequency and spread, and stops.',
            'A focal seizure begins in one region and may spread. A generalized seizure involves both hemispheres from the start.',
            'Between seizures, some people with epilepsy show brief sharp discharges, which support the diagnosis and help classify it.',
            'Limits: a routine recording lasts about 20–30 minutes. A normal EEG between events does not exclude epilepsy, and minor abnormalities occur in people who never have a seizure. Epilepsy is diagnosed from the history, above all a witness account, with EEG as supporting evidence.',
          ],
        },
        {
          title: 'Continuous monitoring in hospital',
          body: [
            'After convulsive [[cond.status-epilepticus|status epilepticus]], when the patient does not wake: to detect seizures that continue without movement.',
            'Unexplained [[find.coma|coma]] or fluctuating consciousness in intensive care, where non-convulsive seizures are an important treatable cause.',
            'Patients who are sedated or given muscle relaxants, in whom movement cannot be used as a sign.',
            'To guide the depth of anesthetic treatment in refractory status, and as one part of assessing outlook after cardiac arrest.',
            'Longer recordings with video are used outside emergencies to capture typical events and to tell epileptic seizures from fainting or functional events.',
            'Misconception: "the EEG was normal, so it was not a seizure." It was normal for those 30 minutes.',
          ],
        },
      ],
      checks: [
        check(`${DIAGNOSTICS}.eeg-and-seizure-monitoring`, 1, 'EEG', 'recall', 2,
          'What does a scalp EEG mainly record?',
          [
            'Individual action potentials in single neurons',
            'Blood flow in the cortical arteries',
            'The pressure inside the skull',
            'Summed synaptic activity of large groups of cortical neurons acting together',
          ],
          3,
          'Scalp electrodes detect the summed synaptic potentials of many aligned cortical neurons; single action potentials are too small and brief to register. The EEG does not measure blood flow or pressure.',
          ['proc.eeg', 'anat.cerebral-cortex', 'phys.synaptic-transmission'], [KANDEL]),
        check(`${DIAGNOSTICS}.eeg-and-seizure-monitoring`, 2, 'EEG', 'interpretation', 2,
          'A woman has had two witnessed convulsions with tongue biting and slow recovery. Her routine EEG a week later is normal. What does the normal EEG mean?',
          [
            'She does not have epilepsy',
            'It does not exclude epilepsy; the diagnosis rests mainly on the history',
            'The events were fainting',
            'The EEG machine was faulty',
          ],
          1,
          'A short recording between seizures is often normal in people with epilepsy, so it cannot rule the diagnosis out. The witnessed account carries the most weight, with EEG and imaging as supporting tests.',
          ['proc.eeg', 'cond.seizure'], [KANDEL, 'src.ilae-seizures-2017']),
        check(`${DIAGNOSTICS}.eeg-and-seizure-monitoring`, 3, 'EEG', 'decision', 2,
          'Which patient most needs urgent continuous EEG monitoring?',
          [
            'A person with a typical migraine with aura',
            'A person who fainted while having blood drawn and recovered within a minute',
            'A person who remains unresponsive an hour after convulsive status epilepticus was controlled',
            'A person with long-standing numbness in both feet',
          ],
          2,
          'Failure to wake after status epilepticus may mean seizures are continuing without visible movement, which only EEG can detect and which needs treatment. The other presentations are not explained by ongoing seizures.',
          ['cond.status-epilepticus', 'proc.eeg', 'find.coma'], [ILAE_STATUS, STATUS_AES]),
      ],
      summary: [
        'EEG records the summed synaptic activity of the cortex; it shows where and what kind of activity, not single cells.',
        'A normal routine EEG does not exclude epilepsy; the history makes the diagnosis.',
        'Continuous EEG finds non-convulsive seizures in patients who do not wake, are sedated or are paralyzed.',
      ],
    },

    // 5 ─ reperfusion and neurosurgical procedures
    {
      id: `${DIAGNOSTICS}.reperfusion-and-neurosurgical-procedures`,
      title: 'Thrombolysis, thrombectomy and neurosurgical procedures',
      objectives: [
        'Describe how [[proc.stroke-thrombolysis|thrombolysis]] and [[proc.mechanical-thrombectomy|thrombectomy]] reopen an artery and the main risk of each.',
        'Explain what an external ventricular drain, a craniotomy, a decompressive craniectomy and a shunt each do.',
        'List the observations that matter most after each procedure.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'Dissolving the clot',
          body: [
            'A clot is held together by strands of fibrin. Thrombolytic drugs ([[alteplase]], [[tenecteplase]]) switch on plasmin, the body\'s own enzyme that cuts fibrin.',
            'Given into a vein, the drug reaches the clot in the brain but also acts everywhere else. The main danger is bleeding, above all into the brain.',
            'This is why the checklist is long: time since last known well, blood on the scan, recent surgery or bleeding, anticoagulant use, blood pressure above the permitted limit, and more. The decision is made by the stroke team for each patient.',
            'Afterwards: neurological observations and blood pressure at short intervals, blood pressure kept under the limit set, no anticoagulant or antiplatelet drug until a repeat scan, and no unnecessary punctures or tubes.',
            'New headache, vomiting, a fall in conscious level or a worse deficit suggests bleeding: the infusion is stopped and an urgent [[proc.ct-head|CT]] arranged. Swelling of the tongue and lips ([[cond.anaphylaxis|an allergic-type reaction]]) is a rarer complication that threatens the airway.',
          ],
        },
        {
          title: 'Pulling the clot out',
          body: [
            'Large clots in large arteries often resist the drug. In thrombectomy a catheter is passed from the groin or wrist to the blocked artery in the [[anat.cerebral-circulation|brain circulation]], and the clot is removed with a stent-like retriever or by suction.',
            'It is offered for a proven blockage of a large artery, in selected patients up to 24 hours from last known well when imaging shows tissue worth saving. It can follow thrombolysis or be used when thrombolysis is not allowed.',
            'It needs a specialist center, so some patients are transferred. Systems differ on whether to take a patient straight to such a center or to the nearest hospital first.',
            'Afterwards: check the puncture site and the pulses and color of that limb, as after [[coronary-angiography|cardiac catheterization]], plus regular neurological observations.',
          ],
        },
        {
          title: 'Making room and draining fluid',
          body: [
            '[[proc.external-ventricular-drain|External ventricular drain]]: a thin tube through the skull into a ventricle, connected to a collecting chamber. It drains fluid in acute [[cond.hydrocephalus|hydrocephalus]] and measures [[phys.intracranial-pressure|intracranial pressure]].',
            'The height of the chamber relative to the patient\'s ear sets how easily fluid drains. If the patient is moved or sat up without re-leveling or clamping as instructed, it can over-drain or stop draining.',
            '[[proc.craniotomy|Craniotomy]]: a piece of skull is lifted to remove a clot or tumor and then replaced. Decompressive craniectomy: the bone is left out so a swollen brain can expand outward; the area must be protected from pressure until the bone is restored.',
            'Burr holes drain a chronic [[cond.subdural-hematoma|subdural hematoma]]. A [[dev.ventriculoperitoneal-shunt|ventriculoperitoneal shunt]] is a permanent internal drain from a ventricle to the abdomen for long-term hydrocephalus.',
            '[[proc.intracranial-pressure-monitoring|Pressure monitoring]] guides treatment of severe head injury toward an adequate [[phys.cerebral-perfusion-pressure|cerebral perfusion pressure]].',
          ],
        },
        {
          title: 'What to watch for',
          body: [
            'After any of these, the most sensitive monitor is the repeated neurological examination: [[proc.glasgow-coma-scale|Glasgow Coma Scale]], [[proc.pupil-assessment|pupils]] and limb strength, compared with the last set.',
            'Drain problems: no fluid movement, a sudden large output, blood-stained or cloudy fluid, or a leak at the site. Any device into the brain can become infected.',
            'Shunt blockage or infection shows as headache, vomiting, drowsiness or fever in a person with a shunt. It is an emergency however familiar the patient is with it.',
            'Misconception: "thrombectomy has replaced thrombolysis." They are complementary, and eligible patients may receive both.',
          ],
        },
      ],
      checks: [
        check(`${DIAGNOSTICS}.reperfusion-and-neurosurgical-procedures`, 1, 'Stroke treatment', 'safety', 2,
          'During a thrombolysis infusion for ischemic stroke, the patient develops a severe headache, vomits and becomes drowsy. What is the correct immediate response?',
          [
            'Stop the infusion, call the stroke team and arrange an urgent CT of the head',
            'Slow the infusion and give an anti-nausea drug',
            'Continue the infusion, because the symptoms show the clot is dissolving',
            'Lay the patient flat and reassess in 30 minutes',
          ],
          0,
          'New headache, vomiting and falling consciousness during thrombolysis suggest bleeding into the brain, the treatment\'s most serious complication. The drug is stopped and the patient scanned at once.',
          ['proc.stroke-thrombolysis', 'cond.intracerebral-hemorrhage', 'proc.ct-head'], [AIS]),
        check(`${DIAGNOSTICS}.reperfusion-and-neurosurgical-procedures`, 2, 'Stroke treatment', 'recall', 2,
          'Which patient is the typical candidate for mechanical thrombectomy?',
          [
            'Any patient with a transient ischemic attack',
            'A patient with an intracerebral hemorrhage',
            'A patient with a small deep stroke and no blocked vessel on imaging',
            'A patient with a proven blockage of a large brain artery and imaging that shows tissue still worth saving',
          ],
          3,
          'Thrombectomy physically removes a clot from a large artery, so it requires a large vessel occlusion on vessel imaging and salvageable tissue. It has no role in hemorrhage or where no accessible clot exists.',
          ['proc.mechanical-thrombectomy', 'cond.ischemic-stroke', 'anat.cerebral-circulation'], [AIS]),
        check(`${DIAGNOSTICS}.reperfusion-and-neurosurgical-procedures`, 3, 'Neurosurgery', 'safety', 2,
          'A patient with an external ventricular drain is to be sat up for a meal. What must happen first?',
          [
            'Nothing; the drain adjusts itself to position',
            'The drain is clamped or re-leveled according to the unit\'s instructions',
            'The collecting chamber is lowered to the floor to improve drainage',
            'The drain is disconnected and reconnected afterwards',
          ],
          1,
          'Drainage depends on the height of the chamber relative to the head, so a change of position without clamping or re-leveling can cause dangerous over-drainage or none at all. Disconnecting the system risks infection.',
          ['proc.external-ventricular-drain', 'cond.hydrocephalus', 'phys.intracranial-pressure'], [KANDEL]),
      ],
      summary: [
        'Thrombolysis dissolves fibrin everywhere, so bleeding is the risk; thrombectomy removes a large-artery clot by catheter.',
        'Drains, craniotomy, craniectomy and shunts relieve pressure by removing fluid, clot or the limit of the skull.',
        'After every procedure, repeated neurological observations compared with the last set find trouble first.',
      ],
    },

    // 6 ─ drugs
    {
      id: `${DIAGNOSTICS}.neurological-drugs`,
      title: 'Drugs for seizures, raised pressure, pain and movement disorders',
      objectives: [
        'Match each main neurological drug group to the transmitter or mechanism it acts on.',
        'Predict the common adverse effects of each group from its mechanism.',
        'State the safety points that matter most to the person giving or supervising each drug.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Calming an over-excited brain',
          body: [
            'Seizures reflect too much excitation or too little inhibition ([[phys.neurotransmitters|neurotransmitters]]). Drugs work on one side or the other.',
            '[[drug.benzodiazepines|Benzodiazepines]] make the inhibitory transmitter GABA more effective. They act within minutes, which makes them first-line for a seizure in progress. The same action causes drowsiness and slows breathing, more so with alcohol or opioids ([[cond.opioid-respiratory-depression|opioid respiratory depression]]).',
            '[[drug.antiseizure-medications|Antiseizure medications]] for long-term use mostly quiet sodium or calcium channels, strengthen GABA or reduce transmitter release ([[phys.action-potential|action potential]]).',
            'Shared points: drowsiness and unsteadiness are common; several interact with other drugs through the liver; some need blood [[lab.drug-levels|drug levels]]; some harm the developing baby, so choice in people who could become pregnant is a specialist matter.',
            'Stopping suddenly can provoke seizures. A missed dose in hospital, for example when a patient is nil by mouth, is a preventable cause of [[cond.status-epilepticus|status epilepticus]].',
          ],
        },
        {
          title: 'Lowering pressure in the skull',
          body: [
            '[[drug.mannitol|Mannitol]] and [[drug.hypertonic-saline|hypertonic saline]] raise the concentration of the blood ([[lab.osmolality|osmolality]]). Water moves out of brain tissue into the blood, and [[phys.intracranial-pressure|intracranial pressure]] falls for a time.',
            'Mannitol also makes the kidneys pass a large volume of urine, so blood pressure can fall afterwards, which the injured brain tolerates badly. Hypertonic saline expands blood volume and raises [[lab.sodium|sodium]].',
            'Both are bridges to definitive treatment. Guidelines do not clearly favor one over the other.',
            'Corticosteroids reduce swelling around tumors. They are not used for swelling after head injury.',
            '[[drug.nimodipine|Nimodipine]] is different: it does not lower pressure. It is given after aneurysmal subarachnoid hemorrhage to reduce delayed ischemia, and its main adverse effect is low blood pressure.',
          ],
        },
        {
          title: 'Pain and headache',
          body: [
            'Pain from damaged nerves (neuropathic pain: burning, shooting, electric) responds poorly to ordinary analgesics ([[phys.pain-pathways|pain pathways]]).',
            '[[drug.gabapentinoids|Gabapentinoids]] reduce transmitter release from over-active pain fibers. They cause dizziness and drowsiness, are cleared by the kidneys so doses are reduced when the [[lab.egfr|filtration rate]] is low, add to the breathing depression of opioids, and can be misused.',
            'Some antidepressants are used for neuropathic pain at doses and for reasons separate from mood.',
            '[[drug.triptans|Triptans]] act on serotonin receptors to stop a [[cond.migraine|migraine]] attack and work best taken early. They narrow blood vessels, so they are generally avoided in people with coronary disease or previous stroke.',
            'Taking any headache drug on many days of the month can itself cause daily headache (medication-overuse headache).',
          ],
        },
        {
          title: 'Dopamine: too little, or blocked',
          body: [
            'In [[cond.parkinson-disease|Parkinson disease]] the cells that supply dopamine to the [[anat.basal-ganglia|basal ganglia]] are lost. [[drug.levodopa|Levodopa]] is converted to dopamine in the brain and restores movement.',
            'Timing is the safety issue. Doses given late, or omitted because the patient is nil by mouth or admitted without their medicines, can leave the patient rigid, unable to swallow and at risk of [[cond.aspiration|aspiration]]. Sudden withdrawal can cause a dangerous syndrome of rigidity and fever.',
            'Adverse effects reflect too much dopamine: nausea, low blood pressure on standing, involuntary movements, hallucinations and impulsive behavior.',
            '[[drug.antipsychotics|Antipsychotics]] block dopamine receptors. They can cause stiffness, tremor, restlessness and acute muscle spasms, lengthen the QT interval on the ECG ([[torsades-de-pointes|torsades de pointes]]) and, rarely, cause [[cond.neuroleptic-malignant-syndrome|neuroleptic malignant syndrome]].',
            'Put the two together: most antipsychotics and several common anti-nausea drugs block dopamine and can make Parkinson disease sharply worse. Check before giving either to a person with Parkinson disease.',
          ],
        },
      ],
      checks: [
        check(`${DIAGNOSTICS}.neurological-drugs`, 1, 'Neuropharmacology', 'recall', 1,
          'How do benzodiazepines stop a seizure?',
          [
            'They block dopamine receptors',
            'They replace missing dopamine',
            'They strengthen the effect of the inhibitory transmitter GABA',
            'They draw water out of the brain',
          ],
          2,
          'Benzodiazepines increase the effect of GABA at its receptor, raising inhibition and ending the synchronized discharge. The same action explains their sedation and breathing depression.',
          ['drug.benzodiazepines', 'phys.neurotransmitters', 'cond.seizure'], [KANDEL, STATUS_AES]),
        check(`${DIAGNOSTICS}.neurological-drugs`, 2, 'Neuropharmacology', 'safety', 2,
          'A man with Parkinson disease is admitted with a hip fracture and kept nil by mouth. His usual medicines are not given for 18 hours. What is the main risk?',
          [
            'Severe rigidity and immobility with unsafe swallowing',
            'An opioid-like withdrawal with diarrhea',
            'A sudden rise in blood sugar',
            'Excessive involuntary movements from accumulated drug',
          ],
          0,
          'Levodopa is short-acting, so missed doses leave the brain without dopamine: rigidity, immobility and unsafe swallowing follow, and abrupt withdrawal can cause rigidity with fever. Alternative routes should be arranged with the pharmacy or specialist team when a patient cannot swallow.',
          ['drug.levodopa', 'cond.parkinson-disease', 'find.dysphagia'], [KANDEL]),
        check(`${DIAGNOSTICS}.neurological-drugs`, 3, 'Neuropharmacology', 'interpretation', 2,
          'After a dose of mannitol for raised intracranial pressure, which effect should the team anticipate and monitor?',
          [
            'A fall in blood sodium caused by the drug entering brain cells',
            'Immediate constriction of the pupils',
            'A lasting cure of the brain swelling',
            'A large urine output with a risk of low blood volume and low blood pressure',
          ],
          3,
          'Mannitol is an osmotic diuretic: after drawing water into the blood it carries it out through the kidneys, which can reduce blood volume and pressure and so threaten cerebral perfusion. Its effect on pressure is temporary, a bridge to definitive treatment.',
          ['drug.mannitol', 'cond.raised-intracranial-pressure', 'phys.cerebral-perfusion-pressure'], [TBI]),
      ],
      summary: [
        'Seizure drugs raise inhibition or damp excitation; drowsiness, interactions and missed doses are the practical risks.',
        'Osmotic drugs pull water from the brain for a time; nimodipine prevents delayed ischemia and does not lower pressure.',
        'Parkinson drugs are time-critical, and dopamine-blocking drugs can make Parkinson disease abruptly worse.',
      ],
    },
  ],
};

// ─── Course 6: The nervous system and the rest of the body ───────────────────
const COURSE_INTEGRATION: ModuleCourse = {
  id: INTEGRATION,
  system: 'nervous',
  title: 'The nervous system and the rest of the body',
  summary:
    'The brain depends on every other organ, and its failures show in every other organ. These lessons follow the links: metabolism, breathing, circulation, the heart, infection and the muscles of breathing, ending with one patient seen across systems.',
  audience:
    'Learners who have completed the earlier nervous system courses and know the basics of at least one other body system. Suits paramedics, nurses, senior students and physicians in training.',
  level: 'advanced',
  prerequisites: ['nervous.course.assessment', 'nervous.course.emergencies'],
  sources: [KANDEL, OPENSTAX, HYPOGLYCEMIA, HYPONATREMIA, TBI, AF, PREVENTION, SEPSIS, GBS, MYASTHENIA, WEST],
  review: 'draft',
  lessons: [
    // 1 ─ altered mental status
    {
      id: `${INTEGRATION}.altered-mental-status-differential`,
      title: 'Altered mental status: a whole-body differential',
      objectives: [
        'Explain the two ways consciousness is lost: a problem in the arousal system of the brainstem, or a problem affecting both hemispheres.',
        'Use findings at the bedside to separate a structural cause from a toxic or metabolic one.',
        'Apply an ordered first approach that finds the rapidly reversible causes.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'Two ways to lose consciousness',
          body: [
            'Being awake needs the arousal system in the upper [[anat.brainstem|brainstem]] and [[anat.thalamus|thalamus]], and something for it to wake: the two cerebral hemispheres ([[phys.consciousness-and-arousal|consciousness and arousal]]).',
            'Damage to one hemisphere, such as a typical stroke, causes a deficit but leaves the patient awake. Consciousness is lost when the brainstem arousal system is hit, or when both hemispheres are affected at once.',
            'Both hemispheres at once usually means a problem delivered by the blood: too little oxygen or glucose, a drug or toxin, a failing liver or kidney, infection, or a seizure spread across the cortex.',
            'So most [[find.altered-mental-status|altered mental status]] does not start in the brain. [[find.coma|Coma]] and [[find.delirium|delirium]] are points on the same range.',
          ],
        },
        {
          title: 'Structural or metabolic?',
          body: [
            'Structural causes (bleeding, large stroke, tumor, abscess) tend to give asymmetry: one side weaker, an unequal or unreactive pupil, eyes turned to one side, [[find.abnormal-posturing|posturing]].',
            'Toxic and metabolic causes tend to give symmetry: both sides move alike and the pupils are equal and react, even in deep coma. Fluctuation, tremor or jerks are common.',
            'Pupils help: pinpoint pupils with slow breathing suggest opioids ([[cond.opioid-respiratory-depression|opioid respiratory depression]]); one fixed dilated pupil suggests [[cond.brain-herniation|herniation]] ([[find.pupil-abnormalities|abnormal pupils]]).',
            'Exceptions exist: [[cond.hypoglycemia|hypoglycemia]] can give one-sided weakness, and a brainstem stroke can give small pupils. The pattern guides which test comes first; it does not replace testing.',
          ],
        },
        {
          title: 'A list that covers the body',
          body: [
            'Oxygen and carbon dioxide: [[find.hypoxemia|hypoxemia]] and [[find.hypercapnia|hypercapnia]].',
            'Perfusion: shock of any cause, including [[cond.sepsis|sepsis]].',
            'Glucose and salts: low or very high glucose ([[cond.diabetic-ketoacidosis|diabetic ketoacidosis]], [[cond.hyperosmolar-hyperglycemic-state|hyperosmolar state]]), [[cond.hyponatremia|low]] or [[cond.hypernatremia|high sodium]], high calcium.',
            'Organ failure: liver ([[cond.hepatic-encephalopathy|hepatic encephalopathy]]), kidney ([[find.uremia|uremia]]), thyroid ([[cond.myxedema-coma|myxedema coma]]), adrenal ([[cond.adrenal-crisis|adrenal crisis]]).',
            'Drugs and toxins: alcohol, sedatives, opioids, withdrawal, [[cond.carbon-monoxide-poisoning|carbon monoxide]], prescribed medicines in older adults.',
            'Temperature: [[cond.hypothermia|hypothermia]] and [[cond.heat-illness|heat illness]].',
            'The brain itself: [[cond.seizure|seizure]] and the period after it, stroke, bleeding, [[cond.traumatic-brain-injury|head injury]], [[cond.meningitis|meningitis]] and [[cond.encephalitis|encephalitis]].',
          ],
        },
        {
          title: 'First approach',
          body: [
            'Airway, breathing, circulation first, with oxygen saturation, blood pressure, temperature and a fingerstick [[lab.glucose|glucose]] in the first minutes. Glucose is the one test never to omit.',
            'Score the [[proc.glasgow-coma-scale|Glasgow Coma Scale]], check [[proc.pupil-assessment|pupils]] and compare the two sides. Look for injury, needle marks, medication patches, a medical alert bracelet, [[find.neck-stiffness|neck stiffness]] and rash.',
            'History from anyone available: how fast it came on, medicines and recent changes, alcohol, falls, known diabetes or epilepsy. Empty packets at the scene matter.',
            '[[naloxone|Naloxone]] is given under protocol when opioid poisoning is likely. Blood tests, a blood gas and an ECG follow; a [[proc.ct-head|CT of the head]] when a structural cause is suspected or nothing else explains the picture.',
            'Misconception: "there is alcohol on the breath, so that is the cause." Intoxicated people fall, bleed inside the skull and become hypoglycemic. Alcohol is a diagnosis made after the others are excluded.',
          ],
        },
      ],
      checks: [
        check(`${INTEGRATION}.altered-mental-status-differential`, 1, 'Altered mental status', 'interpretation', 2,
          'A deeply unresponsive patient moves all four limbs equally to pain and has equal, reactive pupils. Which kind of cause does this pattern suggest first?',
          [
            'A large bleed in one hemisphere',
            'A toxic or metabolic cause affecting the whole brain',
            'Compression of one third cranial nerve',
            'A spinal cord injury',
          ],
          1,
          'Symmetrical findings with preserved pupil reactions point to a diffuse process such as a drug, low glucose or organ failure. Structural lesions more often produce one-sided weakness or an unequal pupil, though imaging is still needed if no cause is found.',
          ['find.coma', 'find.altered-mental-status', 'find.pupil-abnormalities'], [KANDEL]),
        check(`${INTEGRATION}.altered-mental-status-differential`, 2, 'Altered mental status', 'safety', 1,
          'Which test must be done within the first minutes for every patient with a reduced level of consciousness?',
          [
            'A fingerstick glucose',
            'An EEG',
            'A lumbar puncture',
            'A thyroid function test',
          ],
          0,
          'Hypoglycemia is common, causes anything from confusion to coma or focal weakness, is detected in seconds and is quickly reversible, while prolonged hypoglycemia injures the brain. The other tests have a place later in selected patients.',
          ['cond.hypoglycemia', 'lab.glucose', 'find.altered-mental-status'], [HYPOGLYCEMIA]),
        check(`${INTEGRATION}.altered-mental-status-differential`, 3, 'Altered mental status', 'decision', 2,
          'A man who smells of alcohol is found drowsy with a bruise on his forehead. His left pupil is larger than the right and reacts slowly. What is the most appropriate conclusion?',
          [
            'He is intoxicated and can be left to sleep it off',
            'Unequal pupils are normal after drinking',
            'He needs naloxone and no other action',
            'He may have an intracranial bleed and needs urgent assessment and imaging',
          ],
          3,
          'Asymmetry, here an enlarging sluggish pupil with a sign of head injury, points to a structural lesion whatever else is present. Attributing drowsiness to alcohol is a classic way to miss a subdural or epidural hematoma.',
          ['cond.traumatic-brain-injury', 'cond.subdural-hematoma', 'proc.pupil-assessment'], [ATLS, TBI]),
      ],
      summary: [
        'Consciousness fails when the brainstem arousal system or both hemispheres are affected; most causes lie outside the brain.',
        'Asymmetry suggests a structural cause; symmetry with reactive pupils suggests a toxic or metabolic one.',
        'Airway, breathing, circulation and glucose first; alcohol is a diagnosis of exclusion.',
      ],
    },

    // 2 ─ glucose and sodium
    {
      id: `${INTEGRATION}.glucose-sodium-and-the-brain`,
      title: 'Glucose, sodium and the brain',
      objectives: [
        'Explain why the brain is the first organ to fail when blood glucose falls.',
        'Explain how a change in blood sodium moves water into or out of brain cells.',
        'State why the speed of onset and the speed of correction of a sodium disorder both matter.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'A brain that cannot store fuel',
          body: [
            'The brain is about 2% of body weight and uses about 20% of the body\'s oxygen and glucose at rest. It holds almost no reserve of either.',
            'Most of that energy runs the pumps that keep sodium and potassium apart across the membrane, the basis of every [[phys.action-potential|action potential]]. When fuel fails, signaling fails within minutes.',
            'When [[lab.glucose|glucose]] falls, the body first sounds an alarm through the [[phys.autonomic-control|sympathetic system]]: sweating, tremor, a fast pulse, hunger ([[find.hypoglycemia-symptoms|symptoms of hypoglycemia]]).',
            'If it falls further the brain itself runs short: confusion, odd or aggressive behavior, slurred speech, focal weakness, [[cond.seizure|seizures]], coma. This is why [[cond.hypoglycemia|hypoglycemia]] copies stroke, intoxication and psychiatric illness.',
            'People with long-standing diabetes, or taking beta-blockers, may lose the warning stage ([[find.hypoglycemia-unawareness|hypoglycemia unawareness]]) and present with confusion or collapse first.',
          ],
        },
        {
          title: 'Treating low glucose, and high glucose',
          body: [
            'Treatment depends on whether the person can swallow safely: fast-acting sugar by mouth if they can; glucose into a vein or glucagon by injection or nasal spray if they cannot ([[proc.hypoglycemia-treatment|treating hypoglycemia]]). Recheck, then find the cause.',
            'Long-acting [[drug.insulin|insulin]] and some diabetes tablets outlast the first treatment, so glucose can fall again.',
            'Very high glucose affects the brain more slowly, through loss of water. In the [[cond.hyperosmolar-hyperglycemic-state|hyperosmolar hyperglycemic state]], drowsiness deepens over days as the blood becomes concentrated.',
            'In [[cond.diabetic-ketoacidosis|diabetic ketoacidosis]], a falling conscious level is a sign of severity, and a new headache or drowsiness during treatment raises concern for brain swelling, mainly in children and young adults.',
          ],
        },
        {
          title: 'Sodium moves water',
          body: [
            'Sodium is the main particle dissolved in the fluid outside cells ([[phys.sodium-balance|sodium balance]]). Water moves across cell membranes toward the more concentrated side.',
            'If blood [[lab.sodium|sodium]] falls quickly, the fluid outside cells is more dilute than the inside, and water enters cells. Most tissues can swell. The brain is inside a rigid skull, so swelling raises [[phys.intracranial-pressure|intracranial pressure]].',
            'Symptoms of [[cond.hyponatremia|hyponatremia]] run from nausea, headache and unsteadiness to confusion, seizures, coma and [[cond.brain-herniation|herniation]].',
            'Over a day or two, brain cells adapt by getting rid of dissolved particles and return toward normal size. So a low sodium that developed slowly may cause few symptoms, while the same number reached in hours can be fatal.',
            '[[cond.hypernatremia|Hypernatremia]] does the reverse: brain cells shrink, causing thirst, confusion and drowsiness.',
          ],
        },
        {
          title: 'Correcting it: fast enough, not too fast',
          body: [
            'Severe symptoms such as seizures or coma from low sodium are treated urgently with small amounts of [[drug.hypertonic-saline|hypertonic saline]] to raise the level by a few units and relieve the swelling.',
            'After that, the rise must be limited. Adapted brain cells have fewer particles inside; if blood sodium climbs too quickly, water leaves them and their myelin can be damaged. This is osmotic demyelination, which can cause permanent weakness, speech and swallowing problems days later.',
            'Guidelines set a limit on the rise in 24 hours; the exact figure differs between them and is lower for people at high risk, such as those with alcohol dependence or malnutrition. Frequent sodium checks are part of the treatment.',
            'In neurological patients, look for the cause: [[cond.siadh|inappropriate antidiuretic hormone secretion]] after head injury or subarachnoid hemorrhage, salt loss through the kidneys, or [[cond.diabetes-insipidus|diabetes insipidus]] causing high sodium after pituitary injury.',
            'Misconception: "low sodium means give salt quickly until it is normal." The target is a controlled, limited rise, not a normal number.',
          ],
        },
      ],
      activity: {
        id: 'tool.fluid-sodium-lab',
        prompt:
          'Lower the sodium quickly and then slowly, and note what the model shows happening to cell water in each case. Then raise a chronically low sodium at different speeds and explain in one sentence why the speed of correction is limited.',
      },
      checks: [
        check(`${INTEGRATION}.glucose-sodium-and-the-brain`, 1, 'Metabolic brain disorders', 'recall', 1,
          'Why does the brain fail early when blood glucose falls?',
          [
            'It depends on a continuous supply of glucose and stores almost none',
            'It stores large amounts of glucose that become toxic',
            'It can only use fat for energy',
            'Its blood supply shuts off when glucose is low',
          ],
          0,
          'The brain has a high, constant energy need for its ion pumps and almost no stored fuel, so a fall in supply quickly disturbs function. Its blood supply does not shut off; the blood simply carries too little glucose.',
          ['cond.hypoglycemia', 'lab.glucose', 'phys.action-potential'], [KANDEL, OPENSTAX]),
        check(`${INTEGRATION}.glucose-sodium-and-the-brain`, 2, 'Metabolic brain disorders', 'interpretation', 2,
          'A marathon runner who drank large volumes of water collapses with a seizure. Her blood sodium is very low. What explains the seizure?',
          [
            'Brain cells have shrunk because water left them',
            'Sodium is directly toxic to neurons at low levels',
            'Water has moved into brain cells, and the swelling brain is confined by the skull',
            'Low sodium has blocked the arteries to the brain',
          ],
          2,
          'A rapid fall in blood sodium leaves the fluid outside cells more dilute than the inside, so water enters brain cells and pressure rises inside the rigid skull. Cell shrinkage is what happens in high sodium, the opposite disorder.',
          ['cond.hyponatremia', 'lab.sodium', 'phys.intracranial-pressure'], [HYPONATREMIA]),
        check(`${INTEGRATION}.glucose-sodium-and-the-brain`, 3, 'Metabolic brain disorders', 'safety', 3,
          'A malnourished man with alcohol dependence has had a very low sodium for at least several days and is mildly confused. Why must his sodium be raised slowly?',
          [
            'Rapid correction causes the kidneys to fail',
            'Rapid correction can cause osmotic demyelination with permanent neurological damage',
            'Rapid correction makes the brain swell further',
            'Sodium cannot be measured more than once a day',
          ],
          1,
          'Brain cells adapted to chronic low sodium lose water if the blood level rises quickly, which can damage myelin, particularly in the brainstem. Malnutrition and alcohol dependence increase this risk, so limits on the daily rise are stricter.',
          ['cond.hyponatremia', 'drug.hypertonic-saline', 'lab.sodium'], [HYPONATREMIA]),
      ],
      summary: [
        'The brain stores no fuel: low glucose causes confusion, focal signs, seizures and coma and is checked in every such patient.',
        'A fast fall in sodium swells brain cells inside a rigid skull; a slow fall is tolerated because cells adapt.',
        'Chronic low sodium is corrected at a limited rate to avoid osmotic demyelination.',
      ],
    },

    // 3 ─ breathing, BP, perfusion
    {
      id: `${INTEGRATION}.breathing-blood-pressure-and-cerebral-perfusion`,
      title: 'Breathing, blood pressure and cerebral perfusion',
      objectives: [
        'Explain how arterial carbon dioxide changes the width of brain vessels and therefore blood flow and intracranial pressure.',
        'Describe autoregulation and what happens when it fails.',
        'Apply both ideas to ventilating and supporting the blood pressure of a patient with an injured brain.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'The brain sets its own flow, within limits',
          body: [
            'In health, brain blood flow stays nearly constant across a wide range of blood pressure. Small arteries narrow when pressure rises and widen when it falls: [[phys.cerebral-autoregulation|autoregulation]].',
            'Below the lower limit, flow falls with pressure, and the result is dizziness, confusion or [[find.syncope|fainting]]. Above the upper limit, flow is forced up and fluid leaks into the tissue.',
            'In long-standing high blood pressure the whole range is shifted upward. A pressure that is normal for most people may be too low for that person\'s brain.',
            'After a [[cond.ischemic-stroke|stroke]], [[cond.traumatic-brain-injury|head injury]] or bleed, the damaged region loses autoregulation. Flow there follows blood pressure directly.',
          ],
        },
        {
          title: 'Carbon dioxide is the strongest dial',
          body: [
            'Brain vessels respond strongly to arterial carbon dioxide ([[lab.paco2|PaCO2]]). More carbon dioxide widens them; less narrows them.',
            'Breathing too little ([[find.hypercapnia|hypercapnia]]): vessels widen, more blood sits inside the skull and [[phys.intracranial-pressure|intracranial pressure]] rises. A drowsy head-injured patient who under-breathes is raising their own pressure.',
            'Breathing too much: vessels narrow, pressure falls, but so does blood flow. This is also why anxious over-breathing causes lightheadedness and tingling ([[find.respiratory-alkalosis|respiratory alkalosis]]).',
            'Low oxygen also widens brain vessels once it is marked ([[find.hypoxemia|hypoxemia]]), adding pressure while delivering less oxygen.',
            'So the lungs steer the brain. See [[phys.control-of-breathing|control of breathing]] for the reverse link: the brainstem sets the breathing.',
          ],
        },
        {
          title: 'Perfusion pressure in practice',
          body: [
            '[[phys.cerebral-perfusion-pressure|Cerebral perfusion pressure]] is mean arterial pressure minus intracranial pressure. Either a fall in blood pressure or a rise in intracranial pressure reduces it.',
            'In severe head injury this gives the priorities: no hypoxemia, no hypotension, carbon dioxide in the normal range confirmed by [[proc.capnography|capnography]] or a [[panel.abg|blood gas]].',
            'Sedation and intubation help control carbon dioxide but the drugs used can drop blood pressure. Choice of drugs and preparation for a fall in pressure are part of [[rapid-sequence-intubation|rapid sequence intubation]] in these patients.',
            'Things that raise pressure in the chest or neck veins slow drainage from the head: coughing against a breathing tube, tight tube ties, a head turned to one side, lying flat.',
          ],
        },
        {
          title: 'When the brain drives the blood pressure',
          body: [
            'A very high blood pressure in a patient with a brain problem is often a response, not the cause. In [[find.cushing-triad|Cushing\'s triad]] the brainstem raises pressure to force blood into a compressed brain.',
            'In acute ischemic stroke a raised pressure is common and usually settles. It is lowered only to the limits the stroke team sets; in [[cond.intracerebral-hemorrhage|intracerebral hemorrhage]] lowering is more active, to limit growth of the clot.',
            'The same reading is therefore handled differently in different conditions. What is common to all is avoiding sudden large falls.',
            'Misconception: "more oxygen and more ventilation are always safer for the brain." Over-ventilation cuts brain blood flow. Aim for normal values.',
          ],
        },
      ],
      activity: {
        id: 'tool.abg-trainer',
        prompt:
          'Work through examples with a high and a low PaCO2. For each, say what the brain\'s arteries would be doing, what would happen to intracranial pressure and to blood flow, and whether you would want that in a patient with a head injury.',
      },
      checks: [
        check(`${INTEGRATION}.breathing-blood-pressure-and-cerebral-perfusion`, 1, 'Cerebral perfusion', 'interpretation', 2,
          'A head-injured patient is breathing slowly and shallowly, and the arterial carbon dioxide is high. What is the effect inside the skull?',
          [
            'Brain vessels narrow and blood flow falls',
            'There is no effect until oxygen also falls',
            'Cerebrospinal fluid production stops',
            'Brain vessels widen, blood volume in the skull increases and intracranial pressure rises',
          ],
          3,
          'Carbon dioxide is a strong dilator of brain arteries, so under-breathing increases the volume of blood in the skull and raises pressure. Narrowing with reduced flow is the effect of over-breathing, the opposite error.',
          ['phys.cerebral-autoregulation', 'find.hypercapnia', 'phys.intracranial-pressure'], [TBI, WEST]),
        check(`${INTEGRATION}.breathing-blood-pressure-and-cerebral-perfusion`, 2, 'Cerebral perfusion', 'safety', 2,
          'Why is routine, sustained hyperventilation avoided in patients with severe head injury?',
          [
            'It raises intracranial pressure',
            'It causes the blood to become too acidic',
            'It narrows brain vessels and can reduce blood flow to injured tissue',
            'It always causes the lungs to collapse',
          ],
          2,
          'Lowering carbon dioxide narrows brain arteries: pressure falls, but so does blood supply to tissue already short of it. It is therefore kept as a brief measure for signs of herniation, under protocol.',
          ['cond.raised-intracranial-pressure', 'cond.traumatic-brain-injury', 'proc.capnography'], [TBI]),
        check(`${INTEGRATION}.breathing-blood-pressure-and-cerebral-perfusion`, 3, 'Cerebral perfusion', 'interpretation', 2,
          'A man with years of poorly controlled high blood pressure becomes confused when his pressure is brought down quickly to a normal value. What is the best explanation?',
          [
            'His range of autoregulation is shifted upward, so a normal pressure is below what his brain needs',
            'Normal blood pressure is toxic to neurons',
            'The drug used has blocked his cranial nerves',
            'His intracranial pressure has fallen to zero',
          ],
          0,
          'Chronic hypertension moves the limits of autoregulation to higher pressures, so flow can fall at readings others tolerate well. This is one reason rapid, large reductions in blood pressure are avoided.',
          ['phys.cerebral-autoregulation', 'phys.cerebral-perfusion-pressure'], [KANDEL, OPENSTAX]),
      ],
      summary: [
        'Autoregulation keeps brain flow steady across a range of pressure; injury abolishes it and chronic hypertension shifts it up.',
        'High carbon dioxide widens brain vessels and raises intracranial pressure; low carbon dioxide narrows them and cuts flow.',
        'For an injured brain aim for normal oxygen, normal carbon dioxide and an adequate blood pressure, without sudden swings.',
      ],
    },

    // 4 ─ heart and brain
    {
      id: `${INTEGRATION}.heart-and-brain`,
      title: 'The heart and the brain: atrial fibrillation, syncope and stroke',
      objectives: [
        'Explain how [[atrial-fibrillation|atrial fibrillation]] causes stroke and how the risk is reduced.',
        'Distinguish [[find.syncope|syncope]] from a seizure using the history, and recognize features that suggest a cardiac cause.',
        'Describe how brain injury can change the ECG and the heart.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'Clots from the heart',
          body: [
            'About one in five ischemic strokes comes from a clot formed in the heart. The commonest reason is [[atrial-fibrillation|atrial fibrillation]].',
            'In atrial fibrillation the upper chambers quiver instead of contracting. Blood stagnates, particularly in a small pouch of the left atrium (the appendage), and clot forms.',
            'A clot that breaks off leaves through the aorta. A large share of that blood goes to the brain, and the clot lodges where the artery narrows, often in a main branch of the [[anat.cerebral-circulation|cerebral circulation]]. These strokes tend to be large.',
            'The risk is cut substantially by long-term anticoagulation, for example [[apixaban]] or [[warfarin]], chosen by weighing stroke risk against bleeding risk with a scoring system. [[aspirin|Aspirin]] is not an adequate substitute. For some who cannot take anticoagulants, the appendage can be closed ([[laa-occlusion|left atrial appendage occlusion]]).',
            'Atrial fibrillation may come and go. After a [[cond.ischemic-stroke|stroke]] or [[cond.transient-ischemic-attack|transient ischemic attack]] with no clear cause, the rhythm is monitored for days or longer to look for it.',
          ],
        },
        {
          title: 'Other heart sources',
          body: [
            'Clot can form on a damaged heart wall after a large heart attack ([[anterior-stemi|anterior infarction]]), in a weak, enlarged heart ([[dilated-cardiomyopathy|dilated cardiomyopathy]]), or on abnormal or artificial valves.',
            'Infected valves can shed fragments that carry bacteria to the brain.',
            'A [[pfo|patent foramen ovale]], a small flap opening between the upper chambers, can let a clot from a leg vein cross to the arterial side. It is common in healthy people, so its role in any one stroke needs specialist judgment.',
          ],
        },
        {
          title: 'Syncope: the brain briefly without flow',
          body: [
            'Syncope is a short loss of consciousness from a brief fall in blood flow to the whole brain, with quick and complete recovery.',
            'Reflex (vasovagal) fainting: a trigger such as standing, heat, pain or the sight of blood; a warning of nausea, sweating, dimming vision; pallor; recovery within a minute or so once lying flat.',
            'Orthostatic: on standing, from low blood volume, medicines, or failure of the [[phys.autonomic-control|autonomic reflexes]] as in [[cond.parkinson-disease|Parkinson disease]] or diabetic [[cond.peripheral-neuropathy|neuropathy]].',
            'Cardiac: from a rhythm that is too slow or too fast ([[third-degree-av-block|complete heart block]], [[monomorphic-vt|ventricular tachycardia]]) or an obstruction such as [[aortic-stenosis|aortic stenosis]]. Warning features are collapse during exertion or while lying down, no warning, palpitations or chest pain beforehand, known heart disease, or a family history of sudden death. Every patient needs an ECG ([[tool.ecg-12-lead|12-lead ECG]]).',
            'Syncope or seizure? A few jerks are common in a faint and mislead witnesses. A [[cond.seizure|seizure]] is favored by a bitten side of the tongue, a blue face, prolonged stiffening and jerking, and confusion lasting many minutes afterwards. Pallor, sweating and a quick, clear recovery favor syncope.',
          ],
        },
        {
          title: 'The brain acting on the heart',
          body: [
            'The [[anat.autonomic-nervous-system|autonomic nervous system]] links the two organs. A sudden brain injury can release a surge of sympathetic activity.',
            'After [[cond.subarachnoid-hemorrhage|subarachnoid hemorrhage]] or a large stroke, the ECG can show deep inverted T waves, a long QT interval and rhythm disturbances, and [[lab.troponin|troponin]] can rise without a blocked coronary artery.',
            'Severe cases cause a temporary weakness of the heart muscle that resembles [[takotsubo|takotsubo syndrome]].',
            'The practical point works both ways: ECG changes with a sudden severe headache or a reduced conscious level should prompt thought of the brain, and every stroke patient has cardiac monitoring.',
            'Misconception: "the patient jerked, so it was a seizure." Brief jerking in a faint is common; a missed cardiac cause of syncope is the dangerous error.',
          ],
        },
      ],
      activity: {
        id: 'tool.rhythm-trainer',
        prompt:
          'Find atrial fibrillation and complete heart block in the rhythm trainer. For each, say how it could bring a patient to a neurologist: one through a clot, the other through a fall in blood flow to the brain.',
      },
      checks: [
        check(`${INTEGRATION}.heart-and-brain`, 1, 'Heart and brain', 'recall', 1,
          'How does atrial fibrillation cause ischemic stroke?',
          [
            'The fast pulse bursts small brain arteries',
            'It lowers blood pressure enough to starve the whole brain',
            'Blood stagnates in the quivering left atrium and forms clot that travels to a brain artery',
            'It causes the carotid arteries to go into spasm',
          ],
          2,
          'Without organized atrial contraction, blood pools in the left atrial appendage and clots; a fragment carried in the arterial blood blocks a brain artery. This is why anticoagulation, not rate control alone, prevents these strokes.',
          ['atrial-fibrillation', 'cond.ischemic-stroke', 'anat.cerebral-circulation'], [AF, PREVENTION]),
        check(`${INTEGRATION}.heart-and-brain`, 2, 'Heart and brain', 'interpretation', 2,
          'A 19-year-old collapses in a hot, crowded room after feeling sick and sweaty. She is pale, has a few limb jerks for some seconds and is fully alert within a minute. What is the most likely diagnosis?',
          [
            'A generalized tonic-clonic seizure',
            'Reflex (vasovagal) syncope',
            'A transient ischemic attack',
            'Status epilepticus',
          ],
          1,
          'A trigger, a warning, pallor and quick, complete recovery indicate a faint; brief jerks are common when the brain is short of blood. A seizure would more typically leave prolonged confusion, and a transient ischemic attack causes focal deficits rather than loss of consciousness.',
          ['find.syncope', 'cond.seizure', 'phys.autonomic-control'], [KANDEL]),
        check(`${INTEGRATION}.heart-and-brain`, 3, 'Heart and brain', 'safety', 2,
          'Which feature of a blackout most strongly suggests a dangerous cardiac cause?',
          [
            'It happened after standing for a long time in the heat',
            'It was preceded by nausea and sweating',
            'It happened at the sight of blood',
            'It happened during exercise, without any warning',
          ],
          3,
          'Syncope on exertion and without warning suggests a rhythm disturbance or an obstruction to outflow from the heart and needs urgent cardiac assessment. The other features are typical of benign reflex fainting.',
          ['find.syncope', 'aortic-stenosis', 'tool.ecg-12-lead'], [KANDEL, OPENSTAX]),
      ],
      summary: [
        'Atrial fibrillation causes large embolic strokes; anticoagulation is the main prevention.',
        'Syncope is brief whole-brain underperfusion: exertional onset, no warning or heart disease point to a cardiac cause, and everyone gets an ECG.',
        'Acute brain injury can change the ECG, raise troponin and stun the heart.',
      ],
    },

    // 5 ─ infection, sepsis, delirium
    {
      id: `${INTEGRATION}.infection-sepsis-and-delirium`,
      title: 'Infection, sepsis and delirium',
      objectives: [
        'Define [[find.delirium|delirium]] and distinguish it from [[cond.dementia|dementia]].',
        'Explain how an infection outside the brain disturbs brain function.',
        'Describe the search for triggers and the non-drug measures that come first.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'What delirium is',
          body: [
            'Delirium is a disturbance of attention and awareness that develops over hours to days, fluctuates through the day and is caused by a medical problem, a drug or withdrawal.',
            'The core sign is inattention: the person cannot follow a conversation or, for example, say the months of the year backward.',
            'It has two faces. Hyperactive delirium is restless, agitated and sometimes hallucinating. Hypoactive delirium is quiet, drowsy and withdrawn; it is at least as common, is easily mistaken for tiredness or low mood, and is often missed.',
            'Compare [[cond.dementia|dementia]]: a decline over months to years with attention preserved until late. The two often coexist, because a brain with dementia is more easily tipped into delirium. The key question for family is "is this different from last week?"',
          ],
        },
        {
          title: 'How infection reaches the brain without entering it',
          body: [
            'A chest or [[cond.urinary-tract-infection|urinary infection]] can confuse a person whose brain is not infected. Signals from the immune response ([[phys.host-response-in-sepsis|host response]]) act on the brain and upset the balance of [[phys.neurotransmitters|neurotransmitters]], particularly a shortage of acetylcholine.',
            'In [[cond.sepsis|sepsis]] there is more: low blood pressure, low oxygen, fever, and failing kidneys and liver that no longer clear drugs and waste.',
            'New confusion is therefore a sign of organ dysfunction. An altered mental state is one of the criteria used in [[proc.sepsis-screening|sepsis screening]], and in older adults it may be the first or only sign of infection.',
            'The opposite error also happens. Bacteria in the urine without symptoms are common in older adults; blaming every confusion on a "urine infection" stops the search too early.',
          ],
        },
        {
          title: 'Finding the trigger',
          body: [
            'Usually several causes act together. A structured search covers every system.',
            'Drugs: new medicines, especially opioids, [[drug.benzodiazepines|benzodiazepines]] and drugs with anticholinergic effects; and withdrawal from alcohol or sedatives.',
            'Infection, low oxygen, [[cond.hyponatremia|low sodium]], low or high glucose, dehydration, kidney or liver failure.',
            'Pain, [[cond.urinary-retention|urinary retention]] and [[find.constipation|constipation]]: common, uncomfortable and easy to fix.',
            'The environment: no glasses or hearing aids, poor sleep, moves between wards, lines and catheters, restraints.',
            'The brain itself: stroke, [[cond.subdural-hematoma|subdural hematoma]] after a fall, seizures, [[cond.meningitis|meningitis]] or [[cond.encephalitis|encephalitis]]. Consider these when there is a head injury, focal sign, fever without a source, or no other explanation.',
          ],
        },
        {
          title: 'Managing it',
          body: [
            'Treat the causes; the delirium follows, sometimes days behind.',
            'Non-drug measures come first and also prevent it: glasses and hearing aids on, daylight by day and dark and quiet at night, orientation and familiar faces, getting out of bed, enough to drink and eat, and removing tubes that are no longer needed.',
            'Avoid physical restraint, which worsens agitation and causes injury.',
            'Drugs do not treat delirium. A low dose of an [[drug.antipsychotics|antipsychotic]] is kept for severe distress or danger when other measures fail, for the shortest time; these drugs are avoided where possible in [[cond.parkinson-disease|Parkinson disease]] and dementia with Lewy bodies. Benzodiazepines usually make delirium worse, except in alcohol or sedative withdrawal.',
            'Delirium matters beyond the episode: it is linked to falls, longer hospital stays and later decline. Explain it to families, who often find it frightening.',
            'Misconception: "she is quiet and no trouble, so she is fine." A newly quiet, drowsy patient may have hypoactive delirium, and sepsis behind it.',
          ],
        },
      ],
      activity: {
        id: 'tool.sepsis-screening-trainer',
        prompt:
          'Work through the screening examples and pick out each patient in whom a change in mental state is one of the findings. For each, say what you would check next to decide whether infection is the trigger.',
      },
      checks: [
        check(`${INTEGRATION}.infection-sepsis-and-delirium`, 1, 'Delirium', 'interpretation', 1,
          'An 84-year-old who managed independently last week has become muddled and drowsy over two days, worse in the evenings. Which feature most supports delirium rather than dementia?',
          [
            'Her age',
            'The presence of memory problems',
            'The acute onset over days with fluctuation',
            'That she is in hospital',
          ],
          2,
          'Delirium develops over hours to days and fluctuates, with impaired attention; dementia progresses over months to years. Memory problems occur in both, so they do not separate the two.',
          ['find.delirium', 'cond.dementia', 'find.altered-mental-status'], [KANDEL]),
        check(`${INTEGRATION}.infection-sepsis-and-delirium`, 2, 'Delirium', 'decision', 2,
          'A man recovering from pneumonia becomes agitated at night and pulls at his oxygen tubing. His observations are stable. What should be done first?',
          [
            'Look for and treat triggers such as low oxygen, pain, retention and new drugs, and use reorientation and other non-drug measures',
            'Give a benzodiazepine to help him sleep',
            'Apply wrist restraints so that the oxygen stays on',
            'Request a psychiatric admission',
          ],
          0,
          'Delirium is treated by finding its causes and by supportive measures; sedatives and restraints tend to worsen it. Benzodiazepines in particular deepen confusion except in alcohol or sedative withdrawal.',
          ['find.delirium', 'drug.benzodiazepines', 'drug.antipsychotics'], [KANDEL]),
        check(`${INTEGRATION}.infection-sepsis-and-delirium`, 3, 'Delirium', 'safety', 2,
          'A usually talkative 79-year-old with a urinary catheter is today quiet, sleepy and slow to answer. Her temperature is slightly low and her breathing is fast. What is the most important interpretation?',
          [
            'She is tired and should be left to rest',
            'This is expected progression of aging',
            'She is depressed and needs an antidepressant',
            'She may have hypoactive delirium caused by sepsis and needs prompt assessment',
          ],
          3,
          'New drowsiness and slowed responses are hypoactive delirium until shown otherwise, and with a fast breathing rate and abnormal temperature they suggest sepsis; older adults may have a low rather than a high temperature. The quiet form is the one most often missed.',
          ['find.delirium', 'cond.sepsis', 'proc.sepsis-screening'], [SEPSIS, 'src.sepsis3-2016']),
      ],
      summary: [
        'Delirium is acute, fluctuating inattention with a medical cause; the quiet, drowsy form is the one missed.',
        'Infection anywhere can cause it, and new confusion is a sign of organ dysfunction in sepsis.',
        'Find and treat the triggers and use non-drug measures first; sedatives are a last resort.',
      ],
    },

    // 6 ─ neuromuscular weakness and respiratory failure
    {
      id: `${INTEGRATION}.neuromuscular-weakness-and-respiratory-failure`,
      title: 'Neuromuscular weakness and respiratory failure',
      objectives: [
        'Trace the path from the brainstem to the breathing muscles and name a disease that fails at each step.',
        'Recognize the signs of failing respiratory muscles and explain why oxygen saturation is a late warning.',
        'Describe how such patients are monitored and when help is called.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'The chain from brainstem to diaphragm',
          body: [
            'A breath begins in the [[anat.respiratory-centers|respiratory centers]] of the [[anat.brainstem|brainstem]]. The signal runs down the [[anat.spinal-cord|spinal cord]] to motor neurons, out along nerves (the phrenic nerve, C3–C5, to the [[anat.diaphragm|diaphragm]]), across the [[anat.neuromuscular-junction|neuromuscular junction]] and into muscle.',
            'A break at any link produces the same result: a pump that cannot move enough air, with normal lungs.',
            'Brainstem and cord: stroke, high [[cond.spinal-cord-injury|spinal cord injury]], drugs that depress the drive to breathe.',
            'Motor neurons: [[cond.amyotrophic-lateral-sclerosis|amyotrophic lateral sclerosis]]. Nerves: [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]].',
            'Junction: [[cond.myasthenia-gravis|myasthenia gravis]] and its crisis ([[cond.myasthenic-crisis|myasthenic crisis]]), [[cond.botulism|botulism]], [[cond.organophosphate-poisoning|organophosphate poisoning]]. Muscle: some muscle diseases, and weakness acquired in intensive care ([[cond.icu-acquired-weakness|ICU-acquired weakness]]).',
          ],
        },
        {
          title: 'A quiet kind of respiratory failure',
          body: [
            'The failure is of ventilation: breaths become small, carbon dioxide is not cleared and [[lab.paco2|PaCO2]] rises ([[cond.hypercapnic-respiratory-failure|hypercapnic respiratory failure]]).',
            'These patients may not look distressed. Weak muscles cannot produce heaving breaths, and a weak face shows little expression.',
            'Signs to look for ([[find.respiratory-muscle-weakness|respiratory muscle weakness]]): fast, shallow breathing; speaking only a few words per breath; a weak cough; a soft or nasal voice; the abdomen moving inward on breathing in; breathlessness when lying flat; use of neck muscles.',
            'Weakness of the throat and tongue ([[find.bulbar-weakness|bulbar weakness]]) adds a second danger: saliva and food enter the airway ([[cond.aspiration|aspiration]]).',
            'Oxygen saturation stays normal until late, more so if oxygen is being given, because the lungs still work. A normal [[proc.pulse-oximetry|pulse oximeter]] reading does not show that breathing is adequate.',
          ],
        },
        {
          title: 'Measuring the pump',
          body: [
            'Repeated bedside measurement of breathing strength, chiefly the vital capacity (the largest breath a person can blow out), is the standard monitor ([[proc.bedside-respiratory-muscle-testing|bedside respiratory muscle testing]]).',
            'The trend counts. A value falling over hours, or already low, leads to intensive care review and planned support of breathing before an emergency. Units set their own thresholds.',
            'A simple check when no meter is at hand: ask the patient to count aloud in one breath. A falling count suggests a falling vital capacity. It is a prompt to measure, not a substitute.',
            'A blood gas helps but changes late; a rising carbon dioxide means the patient is already tiring ([[find.respiratory-acidosis|respiratory acidosis]]). The [[tool.abg-trainer|blood gas trainer]] shows the pattern.',
            'Facial weakness can make the mouth seal poor and readings falsely low: note it, and use a mask if available.',
          ],
        },
        {
          title: 'Two conditions to know',
          body: [
            'Guillain–Barré syndrome: an immune attack on peripheral nerves, often one to several weeks after an infection. Weakness and tingling typically begin in the legs and climb over days, with reflexes reduced or lost.',
            'A substantial minority need a ventilator, and the autonomic nerves can be affected, causing swings in blood pressure and heart rhythm. Patients are monitored in hospital even when walking. Treatment is [[drug.intravenous-immunoglobulin|intravenous immunoglobulin]] or [[proc.therapeutic-plasma-exchange|plasma exchange]].',
            'Myasthenic crisis: antibodies block the receptor at the neuromuscular junction; weakness worsens with use ([[find.fatigable-weakness|fatigable weakness]]). Infection, surgery and certain drugs, including some antibiotics, can trigger a crisis. The [[tool.neuromuscular-junction-lab|neuromuscular junction lab]] models the mechanism.',
            'In both, support of breathing is planned early and electively. Some drugs used for intubation behave differently in these diseases, a matter for the anesthetic team.',
            'Misconception: "the saturation is 97%, so breathing is fine." In neuromuscular weakness, watch the pattern of breathing, the voice, the cough and the vital capacity.',
          ],
        },
      ],
      activity: {
        id: 'tool.neuromuscular-junction-lab',
        prompt:
          'Reduce the number of working receptors and watch what happens to repeated muscle responses. Then explain why a patient with myasthenia gravis might speak clearly at the start of a sentence and fade by the end, and what that predicts for the breathing muscles.',
      },
      checks: [
        check(`${INTEGRATION}.neuromuscular-weakness-and-respiratory-failure`, 1, 'Neuromuscular respiratory failure', 'safety', 2,
          'A patient with Guillain–Barré syndrome has an oxygen saturation of 97% on room air but now speaks in short phrases and has a weak cough. What is the correct interpretation?',
          [
            'Breathing is adequate because the saturation is normal',
            'The breathing muscles may be failing; measure vital capacity and call for senior review',
            'The patient is anxious and needs reassurance only',
            'Oxygen should be started and the patient reviewed tomorrow',
          ],
          1,
          'In neuromuscular weakness the lungs still oxygenate until ventilation is severely reduced, so saturation falls late; short phrases and a weak cough are earlier signs. Giving oxygen would only mask the fall further.',
          ['cond.guillain-barre-syndrome', 'find.respiratory-muscle-weakness', 'proc.bedside-respiratory-muscle-testing'], [GBS]),
        check(`${INTEGRATION}.neuromuscular-weakness-and-respiratory-failure`, 2, 'Neuromuscular respiratory failure', 'interpretation', 2,
          'Which blood gas change is expected when weak respiratory muscles begin to fail?',
          [
            'A low carbon dioxide with a high oxygen',
            'A normal gas with a high lactate',
            'A low bicarbonate with a low carbon dioxide',
            'A rising carbon dioxide with a falling pH',
          ],
          3,
          'Pump failure means too little air is moved, so carbon dioxide accumulates and the blood becomes acidic. Because this appears late, falling vital capacity and clinical signs are used to act earlier.',
          ['cond.hypercapnic-respiratory-failure', 'lab.paco2', 'find.respiratory-acidosis'], [WEST, GBS]),
        check(`${INTEGRATION}.neuromuscular-weakness-and-respiratory-failure`, 3, 'Neuromuscular respiratory failure', 'recall', 1,
          'A week after a diarrheal illness, a woman develops tingling and weakness that began in her feet and has climbed to her thighs over three days. Her knee and ankle reflexes are absent. Which diagnosis fits best?',
          [
            'Guillain–Barré syndrome',
            'Ischemic stroke',
            'Myasthenia gravis',
            'Parkinson disease',
          ],
          0,
          'Ascending, symmetrical weakness with lost reflexes following an infection is the typical picture of Guillain–Barré syndrome. Myasthenia gravis spares the reflexes and typically begins with the eyes, and a stroke is sudden and one-sided.',
          ['cond.guillain-barre-syndrome', 'phys.spinal-reflexes', 'cond.myasthenia-gravis'], [GBS, MYASTHENIA]),
      ],
      summary: [
        'Breathing depends on a chain from brainstem to muscle; a break anywhere causes pump failure with normal lungs.',
        'Short phrases, weak cough, shallow fast breaths and abdominal paradox come before a fall in saturation.',
        'Follow the vital capacity trend and plan support of breathing early in Guillain–Barré syndrome and myasthenic crisis.',
      ],
    },

    // 7 ─ putting it together
    {
      id: `${INTEGRATION}.patient-across-systems`,
      title: 'Putting it together: a patient across systems',
      objectives: [
        'Follow one synthetic patient from stroke through complications in several organ systems.',
        'For each complication, name the mechanism that links it to the brain injury and the check that finds it early.',
        'Use a system-by-system review as a routine for any neurological patient.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Day 0: the stroke',
          body: [
            'A synthetic patient for teaching: a 74-year-old woman with high blood pressure and type 2 diabetes is found by her daughter with left-sided weakness and slurred speech. She was last seen well 70 minutes earlier.',
            'The crew records a positive [[proc.stroke-scales|stroke scale]], a normal fingerstick glucose and an irregular pulse, and pre-alerts the stroke center. Each step comes from earlier lessons: recognize, time, exclude [[cond.hypoglycemia|hypoglycemia]], communicate.',
            'CT shows no blood. The monitor shows [[atrial-fibrillation|atrial fibrillation]], the likely source of a clot. Vessel imaging shows a blocked branch of the right middle cerebral artery, and she receives reperfusion treatment as decided by the stroke team ([[cond.ischemic-stroke|ischemic stroke]]).',
            'Heart and brain are already linked: an irregular heart rhythm caused the neurological emergency.',
          ],
        },
        {
          title: 'Days 1–3: swallowing, lungs and sugar',
          body: [
            'Her speech is slurred and her face droops on the left. A swallow screen before any food, drink or tablets shows an unsafe swallow ([[find.dysphagia|dysphagia]]), so she is kept nil by mouth with a plan for giving medicines and nutrition another way.',
            'This is prevention. Without it, saliva and food reach the lungs and cause [[cond.aspiration|aspiration]] and [[cond.pneumonia|pneumonia]], a leading cause of death after stroke. Sitting upright and mouth care add protection.',
            'Her glucose rises with the stress of illness ([[find.hyperglycemia|hyperglycemia]]). High glucose is linked to worse outcome after stroke, and treatment that overshoots causes hypoglycemia, which the injured brain tolerates badly. The team treats to a moderate range and checks often.',
            'Blood pressure is kept below the limit set after treatment. Her usual tablets are reviewed rather than restarted automatically.',
          ],
        },
        {
          title: 'Days 3–5: a new confusion',
          body: [
            'On day 4 she becomes drowsy and muddled in the evening. The first questions: is this the brain (swelling, bleeding into the stroke, a [[cond.seizure|seizure]]), or the rest of the body?',
            'A repeat neurological examination shows the same weakness as before and equal pupils. Her temperature is raised, her breathing is fast and her oxygen saturation has fallen. A chest X-ray shows a new shadow at the right lung base.',
            'This is [[find.delirium|delirium]] caused by aspiration pneumonia, possibly early [[cond.sepsis|sepsis]]. Treatment is for the infection and its effects, with non-drug measures for the delirium.',
            'Her [[lab.sodium|sodium]] is also found to be low. Brain injury can cause [[cond.siadh|inappropriate antidiuretic hormone secretion]], and low sodium adds to confusion and lowers the threshold for seizures. It is corrected at a controlled rate.',
            'A urinary catheter placed on admission is removed: it is a source of infection and discomfort and no longer needed.',
          ],
        },
        {
          title: 'Weeks: immobility, mood and prevention',
          body: [
            'A weak leg that does not move lets blood pool in its veins. Clot can form and travel to the lungs ([[pulmonary-embolism|pulmonary embolism]]); prevention is started according to stroke-unit protocol.',
            'Skin over the heel and sacrum on the weak, numb side is at risk of [[cond.pressure-injury|pressure injury]]: regular repositioning and early mobilization with therapists ([[proc.pressure-injury-prevention|prevention]]).',
            'The weak shoulder is supported and never pulled on. Bladder and bowel function, mood and sleep are reviewed; low mood after stroke is common and treatable.',
            'Before discharge, the cause is treated to prevent the next stroke: an anticoagulant for atrial fibrillation, started at a time chosen by the stroke team to balance clot against bleeding into the injured area, plus blood pressure, cholesterol and diabetes control.',
          ],
        },
        {
          title: 'The routine behind the story',
          body: [
            'For any neurological patient, ask of each system: is it the cause, is it a complication, and is it making the brain worse?',
            'Airway and breathing: can they protect the airway, cough and ventilate? Circulation: is pressure and rhythm adequate for perfusion?',
            'Metabolic: glucose, sodium, temperature, kidney and liver function. Infection: lungs, urine, lines, skin.',
            'Skin, limbs and veins: pressure areas, clots, contractures. Mind: delirium, mood, and what the patient and family understand.',
            'New neurological change always gets two parallel questions, a repeat examination compared with the last, and a search outside the brain.',
            'To practice the whole sequence with a changing patient, use the [[tool.case-simulator|case simulator]] and this module\'s cases.',
          ],
        },
      ],
      activity: {
        id: 'tool.body-atlas',
        prompt:
          'Open the body atlas and move through the systems one at a time. For each system, name one way it could have caused this patient\'s stroke or one complication the stroke could cause there, and the bedside check that would find it.',
      },
      checks: [
        check(`${INTEGRATION}.patient-across-systems`, 1, 'Integration', 'safety', 1,
          'A patient admitted with a stroke has slurred speech and a facial droop and asks for a drink of water. What should happen first?',
          [
            'Give water through a straw to reduce the effort of drinking',
            'Give thickened fluids, which are always safe',
            'Give sips while the patient lies flat',
            'Carry out a swallow screen before anything is given by mouth',
          ],
          3,
          'Stroke commonly impairs swallowing, and aspiration pneumonia is a major preventable complication, so nothing, including tablets, is given by mouth until a swallow screen is passed. Thickened fluids are prescribed after assessment, not assumed safe.',
          ['find.dysphagia', 'cond.aspiration', 'cond.ischemic-stroke'], [AIS]),
        check(`${INTEGRATION}.patient-across-systems`, 2, 'Integration', 'interpretation', 2,
          'Four days after a stroke a patient becomes newly drowsy and confused. Her weakness and pupils are unchanged; she has a fever, fast breathing and a lower oxygen saturation. What is the most likely explanation?',
          [
            'A second stroke on the opposite side',
            'Delirium triggered by pneumonia, most likely from aspiration',
            'Expected recovery from the stroke',
            'Dementia that has now become apparent',
          ],
          1,
          'Unchanged focal findings with fever and respiratory signs point outside the brain: infection causing delirium, with aspiration the usual route after stroke. A new brain event would be expected to change the examination, though imaging is repeated if doubt remains.',
          ['find.delirium', 'cond.pneumonia', 'cond.aspiration'], [KANDEL, SEPSIS]),
        check(`${INTEGRATION}.patient-across-systems`, 3, 'Integration', 'recall', 2,
          'A patient\'s ischemic stroke is attributed to atrial fibrillation. Which long-term treatment most directly reduces the risk of another stroke from this cause?',
          [
            'An anticoagulant, started at a time chosen by the stroke team',
            'A drug to slow the heart rate, without any other treatment',
            'Bed rest for six weeks',
            'An antiseizure medication',
          ],
          0,
          'Strokes in atrial fibrillation come from clot formed in the left atrium, so anticoagulation is the preventive treatment; its start is timed to limit the risk of bleeding into the fresh infarct. Rate control helps symptoms but does not prevent clot.',
          ['atrial-fibrillation', 'cond.ischemic-stroke', 'apixaban'], [PREVENTION, AF]),
      ],
      summary: [
        'One stroke touched the heart, lungs, metabolism, kidneys\' salt handling, skin, veins and mind.',
        'New confusion calls for a repeat neurological examination and a search outside the brain at the same time.',
        'Review each system for cause, complication and anything making the brain worse.',
      ],
    },
  ],
};

export const PART: ModuleCourse[] = [COURSE_EMERGENCIES, COURSE_DIAGNOSTICS, COURSE_INTEGRATION];

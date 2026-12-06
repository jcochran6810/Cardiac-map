import type { ModulePlan } from '@/platform/modules/types';

/**
 * The planned content of the nervous module: canonical ids only, no content. Every id is unique across the platform
 * and each concept has exactly one owner (see docs/full-body/AUTHORING_GUIDE.md §1.8).
 */
export const PLAN: ModulePlan = {
  system: 'nervous',
  articles: [
    // anatomy — Brain
    { id: 'anat.cerebral-cortex', title: 'Cerebral cortex and lobes', kind: 'anatomy', group: 'Brain' },
    { id: 'anat.basal-ganglia', title: 'Basal ganglia', kind: 'anatomy', group: 'Brain' },
    { id: 'anat.thalamus', title: 'Thalamus', kind: 'anatomy', group: 'Brain' },
    { id: 'anat.brainstem', title: 'Brainstem', kind: 'anatomy', group: 'Brain' },
    { id: 'anat.cerebellum', title: 'Cerebellum', kind: 'anatomy', group: 'Brain' },
    // anatomy — Coverings, fluid and blood supply
    { id: 'anat.meninges', title: 'Meninges', kind: 'anatomy', group: 'Coverings, fluid and blood supply' },
    { id: 'anat.ventricles-and-csf', title: 'Ventricles and cerebrospinal fluid', kind: 'anatomy', group: 'Coverings, fluid and blood supply' },
    { id: 'anat.cerebral-circulation', title: 'Cerebral arteries and the circle of Willis', kind: 'anatomy', group: 'Coverings, fluid and blood supply' },
    // anatomy — Spinal cord and nerves
    { id: 'anat.spinal-cord', title: 'Spinal cord', kind: 'anatomy', group: 'Spinal cord and nerves' },
    { id: 'anat.cranial-nerves', title: 'Cranial nerves', kind: 'anatomy', group: 'Spinal cord and nerves' },
    { id: 'anat.peripheral-nerves', title: 'Peripheral nerves and plexuses', kind: 'anatomy', group: 'Spinal cord and nerves' },
    { id: 'anat.dermatomes-and-myotomes', title: 'Dermatomes and myotomes', kind: 'anatomy', group: 'Spinal cord and nerves' },
    { id: 'anat.autonomic-nervous-system', title: 'Autonomic nervous system', kind: 'anatomy', group: 'Spinal cord and nerves' },
    // anatomy — Cells
    { id: 'anat.neurons-and-glia', title: 'Neurons and glia', kind: 'anatomy', group: 'Cells' },
    // physiology — Signaling
    { id: 'phys.action-potential', title: 'The nerve action potential', kind: 'physiology', group: 'Signaling' },
    { id: 'phys.synaptic-transmission', title: 'Synaptic transmission', kind: 'physiology', group: 'Signaling' },
    { id: 'phys.neurotransmitters', title: 'Neurotransmitters', kind: 'physiology', group: 'Signaling' },
    // physiology — Pathways and reflexes
    { id: 'phys.motor-pathways', title: 'Motor pathways (upper and lower motor neurons)', kind: 'physiology', group: 'Pathways and reflexes' },
    { id: 'phys.sensory-pathways', title: 'Sensory pathways', kind: 'physiology', group: 'Pathways and reflexes' },
    { id: 'phys.spinal-reflexes', title: 'Spinal reflexes', kind: 'physiology', group: 'Pathways and reflexes' },
    { id: 'phys.pain-pathways', title: 'Pain pathways and modulation', kind: 'physiology', group: 'Pathways and reflexes' },
    { id: 'phys.autonomic-control', title: 'Sympathetic and parasympathetic control', kind: 'physiology', group: 'Pathways and reflexes' },
    // physiology — Pressure and blood flow
    { id: 'phys.cerebral-autoregulation', title: 'Cerebral blood flow and autoregulation', kind: 'physiology', group: 'Pressure and blood flow' },
    { id: 'phys.intracranial-pressure', title: 'Intracranial pressure and the Monro–Kellie doctrine', kind: 'physiology', group: 'Pressure and blood flow' },
    { id: 'phys.cerebral-perfusion-pressure', title: 'Cerebral perfusion pressure', kind: 'physiology', group: 'Pressure and blood flow' },
    // physiology — Higher functions
    { id: 'phys.consciousness-and-arousal', title: 'Consciousness and arousal', kind: 'physiology', group: 'Higher functions' },
    { id: 'phys.language-and-memory', title: 'Language and memory', kind: 'physiology', group: 'Higher functions' },
    { id: 'phys.sleep', title: 'Sleep and circadian rhythm', kind: 'physiology', group: 'Higher functions' },
    // finding — Level of consciousness
    { id: 'find.altered-mental-status', title: 'Altered mental status', kind: 'finding', group: 'Level of consciousness' },
    { id: 'find.coma', title: 'Coma', kind: 'finding', group: 'Level of consciousness' },
    { id: 'find.delirium', title: 'Delirium', kind: 'finding', group: 'Level of consciousness' },
    { id: 'find.syncope', title: 'Syncope (transient loss of consciousness)', kind: 'finding', group: 'Level of consciousness' },
    // finding — Focal deficits
    { id: 'find.hemiparesis', title: 'Focal weakness (hemiparesis)', kind: 'finding', group: 'Focal deficits' },
    { id: 'find.facial-droop', title: 'Facial droop', kind: 'finding', group: 'Focal deficits' },
    { id: 'find.aphasia', title: 'Aphasia', kind: 'finding', group: 'Focal deficits' },
    { id: 'find.dysarthria', title: 'Dysarthria', kind: 'finding', group: 'Focal deficits' },
    { id: 'find.ataxia', title: 'Ataxia', kind: 'finding', group: 'Focal deficits' },
    { id: 'find.vertigo', title: 'Dizziness and vertigo', kind: 'finding', group: 'Focal deficits' },
    // finding — Signs of raised pressure and irritation
    { id: 'find.headache', title: 'Headache and its red flags', kind: 'finding', group: 'Signs of raised pressure and irritation' },
    { id: 'find.pupil-abnormalities', title: 'Abnormal pupils', kind: 'finding', group: 'Signs of raised pressure and irritation' },
    { id: 'find.cushing-triad', title: 'Cushing\'s triad', kind: 'finding', group: 'Signs of raised pressure and irritation' },
    { id: 'find.abnormal-posturing', title: 'Decorticate and decerebrate posturing', kind: 'finding', group: 'Signs of raised pressure and irritation' },
    { id: 'find.neck-stiffness', title: 'Neck stiffness (meningism)', kind: 'finding', group: 'Signs of raised pressure and irritation' },
    // condition — Stroke and bleeding
    { id: 'cond.ischemic-stroke', title: 'Ischemic stroke', kind: 'condition', group: 'Stroke and bleeding' },
    { id: 'cond.transient-ischemic-attack', title: 'Transient ischemic attack', kind: 'condition', group: 'Stroke and bleeding' },
    { id: 'cond.intracerebral-hemorrhage', title: 'Intracerebral hemorrhage', kind: 'condition', group: 'Stroke and bleeding' },
    { id: 'cond.subarachnoid-hemorrhage', title: 'Subarachnoid hemorrhage', kind: 'condition', group: 'Stroke and bleeding' },
    // condition — Head injury and pressure
    { id: 'cond.traumatic-brain-injury', title: 'Traumatic brain injury', kind: 'condition', group: 'Head injury and pressure' },
    { id: 'cond.concussion', title: 'Concussion', kind: 'condition', group: 'Head injury and pressure' },
    { id: 'cond.subdural-hematoma', title: 'Subdural hematoma', kind: 'condition', group: 'Head injury and pressure' },
    { id: 'cond.epidural-hematoma', title: 'Epidural hematoma', kind: 'condition', group: 'Head injury and pressure' },
    { id: 'cond.raised-intracranial-pressure', title: 'Raised intracranial pressure', kind: 'condition', group: 'Head injury and pressure' },
    { id: 'cond.brain-herniation', title: 'Brain herniation', kind: 'condition', group: 'Head injury and pressure' },
    { id: 'cond.hydrocephalus', title: 'Hydrocephalus', kind: 'condition', group: 'Head injury and pressure' },
    { id: 'cond.brain-tumor', title: 'Brain tumors', kind: 'condition', group: 'Head injury and pressure' },
    // condition — Seizures
    { id: 'cond.seizure', title: 'Seizures and epilepsy', kind: 'condition', group: 'Seizures' },
    { id: 'cond.status-epilepticus', title: 'Status epilepticus', kind: 'condition', group: 'Seizures' },
    // condition — Infection
    { id: 'cond.meningitis', title: 'Meningitis', kind: 'condition', group: 'Infection' },
    { id: 'cond.encephalitis', title: 'Encephalitis', kind: 'condition', group: 'Infection' },
    // condition — Spinal cord and peripheral nerves
    { id: 'cond.spinal-cord-injury', title: 'Spinal cord injury', kind: 'condition', group: 'Spinal cord and peripheral nerves' },
    { id: 'cond.neurogenic-shock', title: 'Neurogenic shock', kind: 'condition', group: 'Spinal cord and peripheral nerves' },
    { id: 'cond.autonomic-dysreflexia', title: 'Autonomic dysreflexia', kind: 'condition', group: 'Spinal cord and peripheral nerves' },
    { id: 'cond.cauda-equina-syndrome', title: 'Cauda equina syndrome', kind: 'condition', group: 'Spinal cord and peripheral nerves' },
    { id: 'cond.guillain-barre-syndrome', title: 'Guillain–Barré syndrome', kind: 'condition', group: 'Spinal cord and peripheral nerves' },
    { id: 'cond.peripheral-neuropathy', title: 'Peripheral neuropathy', kind: 'condition', group: 'Spinal cord and peripheral nerves' },
    { id: 'cond.bells-palsy', title: 'Bell\'s palsy', kind: 'condition', group: 'Spinal cord and peripheral nerves' },
    // condition — Chronic and degenerative
    { id: 'cond.multiple-sclerosis', title: 'Multiple sclerosis', kind: 'condition', group: 'Chronic and degenerative' },
    { id: 'cond.parkinson-disease', title: 'Parkinson disease', kind: 'condition', group: 'Chronic and degenerative' },
    { id: 'cond.dementia', title: 'Dementia', kind: 'condition', group: 'Chronic and degenerative' },
    { id: 'cond.amyotrophic-lateral-sclerosis', title: 'Amyotrophic lateral sclerosis', kind: 'condition', group: 'Chronic and degenerative' },
    { id: 'cond.migraine', title: 'Migraine', kind: 'condition', group: 'Chronic and degenerative' },
    // procedure — Bedside assessment
    { id: 'proc.neurological-examination', title: 'Neurological examination', kind: 'procedure', group: 'Bedside assessment' },
    { id: 'proc.glasgow-coma-scale', title: 'Glasgow Coma Scale', kind: 'procedure', group: 'Bedside assessment' },
    { id: 'proc.pupil-assessment', title: 'Pupil assessment', kind: 'procedure', group: 'Bedside assessment' },
    { id: 'proc.cranial-nerve-examination', title: 'Cranial nerve examination', kind: 'procedure', group: 'Bedside assessment' },
    { id: 'proc.stroke-scales', title: 'Prehospital stroke scales (FAST, BE-FAST, Cincinnati)', kind: 'procedure', group: 'Bedside assessment' },
    { id: 'proc.nihss', title: 'NIH Stroke Scale', kind: 'procedure', group: 'Bedside assessment' },
    // procedure — Imaging and tests
    { id: 'proc.ct-head', title: 'CT of the head', kind: 'procedure', group: 'Imaging and tests' },
    { id: 'proc.mri-brain', title: 'MRI of the brain and spine', kind: 'procedure', group: 'Imaging and tests' },
    { id: 'proc.lumbar-puncture', title: 'Lumbar puncture', kind: 'procedure', group: 'Imaging and tests' },
    { id: 'proc.eeg', title: 'Electroencephalography (EEG)', kind: 'procedure', group: 'Imaging and tests' },
    { id: 'proc.intracranial-pressure-monitoring', title: 'Intracranial pressure monitoring', kind: 'procedure', group: 'Imaging and tests' },
    // procedure — Treatments
    { id: 'proc.stroke-thrombolysis', title: 'Intravenous thrombolysis for stroke', kind: 'procedure', group: 'Treatments' },
    { id: 'proc.mechanical-thrombectomy', title: 'Mechanical thrombectomy', kind: 'procedure', group: 'Treatments' },
    { id: 'proc.external-ventricular-drain', title: 'External ventricular drain', kind: 'procedure', group: 'Treatments' },
    { id: 'proc.craniotomy', title: 'Craniotomy and decompressive craniectomy', kind: 'procedure', group: 'Treatments' },
    { id: 'proc.spinal-motion-restriction', title: 'Spinal motion restriction', kind: 'procedure', group: 'Treatments' },
    // device — Equipment
    { id: 'dev.cervical-collar', title: 'Cervical collar', kind: 'device', group: 'Equipment' },
    { id: 'dev.ventriculoperitoneal-shunt', title: 'Ventriculoperitoneal shunt', kind: 'device', group: 'Equipment' },
    // drug — Seizures and sedation
    { id: 'drug.benzodiazepines', title: 'Benzodiazepines', kind: 'drug', group: 'Seizures and sedation' },
    { id: 'drug.antiseizure-medications', title: 'Antiseizure medications', kind: 'drug', group: 'Seizures and sedation' },
    { id: 'drug.antipsychotics', title: 'Antipsychotics', kind: 'drug', group: 'Seizures and sedation' },
    // drug — Pressure and vessels
    { id: 'drug.mannitol', title: 'Mannitol', kind: 'drug', group: 'Pressure and vessels' },
    { id: 'drug.nimodipine', title: 'Nimodipine', kind: 'drug', group: 'Pressure and vessels' },
    // drug — Chronic neurological disease
    { id: 'drug.levodopa', title: 'Levodopa and dopaminergic drugs', kind: 'drug', group: 'Chronic neurological disease' },
    { id: 'drug.triptans', title: 'Triptans', kind: 'drug', group: 'Chronic neurological disease' },
    { id: 'drug.gabapentinoids', title: 'Gabapentinoids', kind: 'drug', group: 'Chronic neurological disease' },
  ],
  tools: [
    {
      id: 'tool.gcs-pupil-trainer',
      title: 'Glasgow Coma Scale and pupil trainer',
      summary: 'Score eye, verbal and motor responses and read pupils on synthetic patients, then see how the findings fit together.',
      aliases: ['GCS', 'coma scale', 'pupils', 'PERRL', 'neuro obs'],
      brief:
        'Presents short synthetic patient vignettes with described eye, verbal and motor responses and an SVG pair of pupils (size, equality, reactivity to a simulated light). The learner selects each GCS component; the tool shows the total, the correct component scores with the reasoning, and common scoring traps (intubated patient, aphasia, best versus worst side). A pupil mode lets the learner shine a light on each eye and name the pattern (normal, unilateral fixed dilated, pinpoint, sluggish). Inputs are taps or keyboard only; outputs are a score, feedback and a running tally. Pure TypeScript scoring logic with unit tests; no images, audio or network. Education only: it must not give treatment thresholds as orders or act as a patient assessment record.',
    },
    {
      id: 'tool.stroke-localization-lab',
      title: 'Stroke localization lab',
      summary: 'Pick the deficits a patient shows and see which artery territory and brain region explain them.',
      aliases: ['stroke territories', 'MCA', 'PCA', 'lacunar', 'brainstem stroke'],
      brief:
        'An SVG schematic of the brain (lateral, medial and brainstem views) with the major arterial territories. In explore mode the learner taps a territory to see the typical deficits; in quiz mode the tool lists a synthetic patient\'s deficits (side of weakness, face, speech, vision, neglect, ataxia, crossed signs) and the learner picks the territory and hemisphere. Feedback explains crossed pathways and why each distractor does not fit, and notes stroke mimics such as hypoglycemia. Deficit-to-territory rules live in a pure TypeScript table with tests. It must not suggest eligibility for thrombolysis or thrombectomy for any real patient; education only.',
    },
    {
      id: 'tool.dermatome-reflex-lab',
      title: 'Dermatome and reflex lab',
      summary: 'Test sensation, strength and reflexes on a body map and work out the level of a spinal or nerve-root lesion.',
      aliases: ['dermatomes', 'myotomes', 'reflexes', 'spinal level', 'upper motor neuron', 'lower motor neuron'],
      brief:
        'An SVG front-and-back body map with dermatomes, key myotomes and the commonly tested deep tendon reflexes with their root levels. Explore mode highlights the dermatome, myotome and reflex for a chosen root. Lesion mode lets the learner set a lesion (cord level, complete or hemisection, single root, or peripheral neuropathy pattern) and shows the predicted sensory map, weakness and reflex changes including upper versus lower motor neuron signs. Quiz mode reverses this: findings are shown and the learner names the level. All mappings are a pure TypeScript data table with tests; no external assets. Education only, with a note that real dermatome maps vary between people and sources.',
    },
  ],
  courses: [
    {
      id: 'nervous.course.foundations',
      title: 'Foundations: how the nervous system is built and signals',
      lessons: [
        'A map of the nervous system: central, peripheral and autonomic',
        'Neurons, glia and the action potential',
        'Synapses and neurotransmitters',
        'The cortex, deep structures, brainstem and cerebellum',
        'The spinal cord, roots and peripheral nerves',
        'Blood supply, meninges and cerebrospinal fluid',
      ],
    },
    {
      id: 'nervous.course.assessment',
      title: 'Assessing the neurological patient',
      lessons: [
        'Level of consciousness and the Glasgow Coma Scale',
        'Pupils and the cranial nerves',
        'Strength, sensation, coordination and reflexes',
        'Prehospital stroke scales and the NIH Stroke Scale',
        'Red flags in headache, weakness and confusion',
        'Documenting and handing over a neurological assessment',
      ],
    },
    {
      id: 'nervous.course.common-conditions',
      title: 'Common neurological conditions',
      lessons: [
        'Ischemic stroke and transient ischemic attack',
        'Seizures and epilepsy',
        'Migraine and other headaches',
        'Peripheral neuropathy and Bell\'s palsy',
        'Parkinson disease and dementia',
        'Multiple sclerosis and motor neuron disease',
      ],
    },
    {
      id: 'nervous.course.emergencies',
      title: 'Neurological emergencies',
      lessons: [
        'Time-critical stroke care from the field to the stroke unit',
        'Intracranial bleeding: subarachnoid, intracerebral, subdural and epidural',
        'Status epilepticus',
        'Traumatic brain injury, raised intracranial pressure and herniation',
        'Spinal cord injury, neurogenic shock and autonomic dysreflexia',
        'Meningitis, encephalitis and cauda equina syndrome',
      ],
    },
    {
      id: 'nervous.course.diagnostics-and-treatment',
      title: 'Neurological diagnostics and treatment',
      lessons: [
        'Reading a CT of the head: a structured approach',
        'MRI, vessel imaging and when each is used',
        'Lumbar puncture and cerebrospinal fluid results',
        'EEG concepts and seizure monitoring',
        'Thrombolysis, thrombectomy and neurosurgical procedures',
        'Drugs for seizures, raised pressure, pain and movement disorders',
      ],
    },
    {
      id: 'nervous.course.integration',
      title: 'The nervous system and the rest of the body',
      lessons: [
        'Altered mental status: a whole-body differential',
        'Glucose, sodium and the brain',
        'Breathing, blood pressure and cerebral perfusion',
        'The heart and the brain: atrial fibrillation, syncope and stroke',
        'Infection, sepsis and delirium',
        'Neuromuscular weakness and respiratory failure',
        'Putting it together: a patient across systems',
      ],
    },
  ],
  cases: [
    { id: 'nervous.case.stroke-fast-positive', title: 'Sudden facial droop and arm weakness at home', focus: 'Recognising stroke in the field, last-known-well time and pre-alerting the stroke team.' },
    { id: 'nervous.case.hypoglycemia-stroke-mimic', title: 'Slurred speech and one-sided weakness with a low glucose', focus: 'Always check glucose before calling a stroke; mimics resolve when the cause is treated.' },
    { id: 'nervous.case.thunderclap-headache', title: 'Worst headache of her life', focus: 'Red-flag headache, subarachnoid hemorrhage and the roles of CT and lumbar puncture.' },
    { id: 'nervous.case.status-epilepticus', title: 'A seizure that does not stop', focus: 'Airway, glucose and stepwise seizure control; when a seizure becomes status epilepticus.' },
    { id: 'nervous.case.first-seizure-clinic', title: 'First unprovoked seizure seen in clinic', focus: 'History from a witness, seizure versus syncope, investigations and safety advice.' },
    { id: 'nervous.case.head-injury-anticoagulated', title: 'Fall with head strike on an anticoagulant', focus: 'Serial GCS and pupils, subdural hematoma and reversal as a concept.' },
    { id: 'nervous.case.severe-tbi-herniation', title: 'Motorcycle crash with a blown pupil', focus: 'Raised intracranial pressure, Cushing\'s triad, protecting cerebral perfusion and avoiding secondary injury.' },
    { id: 'nervous.case.spinal-injury-neurogenic-shock', title: 'Diving injury with hypotension and bradycardia', focus: 'Spinal motion restriction, the level of injury and neurogenic versus hemorrhagic shock.' },
    { id: 'nervous.case.meningitis-ward', title: 'Fever, neck stiffness and confusion', focus: 'Early recognition, not delaying treatment for tests, and reading cerebrospinal fluid.' },
    { id: 'nervous.case.delirium-older-adult', title: 'New confusion on the ward', focus: 'Delirium versus dementia, finding the trigger across systems and non-drug measures first.' },
  ],
};

import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Nervous system question bank, part A: anatomy, physiology and bedside findings.
 * Every keyed answer rests on a statement of the canonical page(s) in `refs` (draft: awaiting clinical review).
 * Patients and numbers are synthetic.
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

const BRAIN = 'Brain anatomy';
const COVER = 'Coverings, fluid and blood supply';
const CORD = 'Spinal cord and nerves';
const SIGNAL = 'Nerve signaling';
const PATHWAYS = 'Pathways and reflexes';
const PRESSURE = 'Pressure and blood flow';
const HIGHER = 'Higher functions';
const LOC = 'Level of consciousness';
const FOCAL = 'Focal deficits';
const IRRITATION = 'Signs of raised pressure and irritation';

const OPENSTAX = 'src.openstax-ap2e';
const KANDEL = 'src.kandel-neural-science';
const TBI = 'src.tbi-btf-2017';
const GCS = 'src.gcs-1974';
const ICHD = 'src.ichd-3';

const ACUTE_ROLES: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor'];

export const PART: Question[] = [
  // ─── Brain anatomy (4) ────────────────────────────────────────────────────
  q(
    'occipital-lesion-homonymous-hemianopia', BRAIN, 'interpretation', 2,
    'A patient cannot see anything in the right half of the visual field of either eye. Damage to which area best explains this?',
    ['The right occipital lobe', 'The right optic nerve', 'The left occipital lobe', 'The left frontal lobe'],
    2,
    'Each occipital lobe holds the primary visual cortex for the opposite half of the visual field of both eyes, so a left occipital lesion removes the right half-field (a homonymous hemianopia). A lesion of one optic nerve affects one eye only. See [[anat.cerebral-cortex]].',
    ['anat.cerebral-cortex', 'anat.cerebral-circulation'], [OPENSTAX, KANDEL],
  ),
  q(
    'precentral-gyrus-primary-motor', BRAIN, 'recall', 1,
    'Where is the primary motor cortex, the strip of [[anat.cerebral-cortex|cortex]] that sends the main commands for voluntary movement?',
    ['The postcentral gyrus of the parietal lobe', 'The precentral gyrus of the frontal lobe', 'The superior temporal gyrus', 'The medial surface of the occipital lobe'],
    1,
    'The primary motor cortex lies in the precentral gyrus of the frontal lobe, just in front of the central sulcus. The postcentral gyrus behind the sulcus is the primary somatosensory cortex, which receives touch and position sense.',
    ['anat.cerebral-cortex', 'phys.motor-pathways'], [OPENSTAX],
  ),
  q(
    'medulla-vital-centers', BRAIN, 'recall', 1,
    'Which part of the [[anat.brainstem|brainstem]] contains the centers that set the basic rhythm of breathing and adjust heart rate and blood pressure?',
    ['The midbrain', 'The thalamus', 'The cerebellar vermis', 'The medulla oblongata'],
    3,
    'The medulla oblongata holds the cardiovascular and respiratory centers, which is why pressure on the lower brainstem can stop breathing. The thalamus is a relay station above the brainstem, not part of it.',
    ['anat.brainstem', 'cond.brain-herniation'], [OPENSTAX],
  ),
  q(
    'cerebellar-lesion-same-side', BRAIN, 'interpretation', 2,
    'A patient has a clumsy, overshooting left arm on finger-to-nose testing and tends to fall to the left, with normal strength. Where is a single lesion most likely?',
    ['The left cerebellar hemisphere', 'The right cerebellar hemisphere', 'The right primary motor cortex', 'The left basal ganglia'],
    0,
    'Each [[anat.cerebellum|cerebellar]] hemisphere coordinates the limbs on its own side, so a left-sided lesion gives left-sided [[find.ataxia|ataxia]]. This differs from the motor cortex, where a lesion causes weakness on the opposite side.',
    ['anat.cerebellum', 'find.ataxia'], [OPENSTAX, KANDEL],
  ),

  // ─── Coverings, fluid and blood supply (3) ────────────────────────────────
  q(
    'subarachnoid-space-holds-csf', COVER, 'recall', 1,
    'Between which two layers of the [[anat.meninges|meninges]] does cerebrospinal fluid circulate around the brain and spinal cord?',
    ['Between the skull and the dura mater', 'Between the dura mater and the arachnoid mater', 'Between the arachnoid mater and the pia mater', 'Between the pia mater and the brain surface'],
    2,
    'Cerebrospinal fluid fills the subarachnoid space, between the arachnoid and the pia; the large arteries of the brain also run there, which is why a ruptured aneurysm bleeds into the fluid ([[cond.subarachnoid-hemorrhage]]). The spaces outside and under the dura are only potential spaces in health.',
    ['anat.meninges', 'anat.ventricles-and-csf'], [OPENSTAX],
  ),
  q(
    'aqueduct-block-which-ventricles', COVER, 'interpretation', 2,
    'A mass blocks the cerebral aqueduct. Which ventricles would be expected to enlarge?',
    ['The fourth ventricle only', 'The lateral and third ventricles', 'The lateral ventricles only, on one side', 'All four ventricles equally'],
    1,
    'Fluid made by the choroid plexus flows from the lateral ventricles to the third ventricle, then through the cerebral aqueduct to the fourth. A block at the aqueduct dams fluid upstream, so the lateral and third ventricles enlarge while the fourth does not ([[cond.hydrocephalus|obstructive hydrocephalus]]).',
    ['anat.ventricles-and-csf', 'cond.hydrocephalus'], [OPENSTAX],
  ),
  q(
    'mca-territory-face-arm', COVER, 'interpretation', 2,
    'A patient suddenly develops weakness of the right face and arm, with the leg much less affected, and cannot produce words. Which artery territory fits best?',
    ['Left anterior cerebral artery', 'Right middle cerebral artery', 'Basilar artery', 'Left middle cerebral artery'],
    3,
    'The middle cerebral artery supplies the lateral surface of the hemisphere, where the face and arm areas of the motor cortex and (usually on the left) the language areas lie. The anterior cerebral artery supplies the medial surface, so its strokes weaken the leg more than the arm. Try the [[tool.stroke-localization-lab]].',
    ['anat.cerebral-circulation', 'cond.ischemic-stroke', 'tool.stroke-localization-lab'], [OPENSTAX, KANDEL],
  ),

  // ─── Spinal cord and nerves (5) ───────────────────────────────────────────
  q(
    'cord-ends-l1-l2', CORD, 'recall', 1,
    'In most adults, at about which vertebral level does the [[anat.spinal-cord|spinal cord]] end?',
    ['T10', 'L1–L2', 'L4–L5', 'S2'],
    1,
    'The adult cord usually ends near L1–L2; below it the canal holds the nerve roots of the cauda equina. This is why a [[proc.lumbar-puncture|lumbar puncture]] needle is placed in the lower lumbar spine, below the end of the cord.',
    ['anat.spinal-cord', 'proc.lumbar-puncture'], [OPENSTAX],
  ),
  q(
    'third-nerve-pupil-constriction', CORD, 'recall', 1,
    'Which [[anat.cranial-nerves|cranial nerve]] carries the parasympathetic fibers that constrict the pupil when a light is shone in the eye?',
    ['The optic nerve (II)', 'The trochlear nerve (IV)', 'The oculomotor nerve (III)', 'The facial nerve (VII)'],
    2,
    'The optic nerve senses the light (the way in), and the oculomotor nerve carries the parasympathetic fibers that constrict the pupil (the way out). Pressure on the oculomotor nerve therefore produces a large pupil that does not react.',
    ['anat.cranial-nerves', 'proc.pupil-assessment', 'find.pupil-abnormalities'], [OPENSTAX],
  ),
  q(
    'wrist-drop-radial-nerve', CORD, 'interpretation', 2,
    'After a fracture of the middle of the humerus, a patient cannot extend the wrist or fingers. Which [[anat.peripheral-nerves|peripheral nerve]] is most likely injured?',
    ['The radial nerve', 'The median nerve', 'The ulnar nerve', 'The axillary nerve'],
    0,
    'The radial nerve winds around the back of the humerus and supplies the muscles that extend the wrist and fingers, so injury there causes wrist drop. The median and ulnar nerves supply the flexors and the small muscles of the hand.',
    ['anat.peripheral-nerves'], [OPENSTAX],
  ),
  q(
    'umbilicus-t10-dermatome', CORD, 'recall', 1,
    'A patient with a spinal cord injury has normal sensation down to the level of the umbilicus and none below it. Which [[anat.dermatomes-and-myotomes|dermatome]] is at the umbilicus?',
    ['T4', 'T7', 'L1', 'T10'],
    3,
    'The umbilicus lies in the T10 dermatome; the nipple line is about T4 and the groin about L1. Dermatome maps vary a little between people and sources, so a sensory level is an estimate. Try the [[tool.dermatome-reflex-lab]].',
    ['anat.dermatomes-and-myotomes', 'cond.spinal-cord-injury', 'tool.dermatome-reflex-lab'], [OPENSTAX],
  ),
  q(
    'sympathetic-outflow-thoracolumbar', CORD, 'recall', 2,
    'From which part of the central nervous system do the sympathetic nerve fibers of the [[anat.autonomic-nervous-system|autonomic nervous system]] leave?',
    ['The brainstem and the sacral spinal cord', 'The cervical spinal cord only', 'The thoracic and upper lumbar spinal cord', 'The cerebellum and the pons'],
    2,
    'Sympathetic outflow leaves the thoracic and upper lumbar cord (about T1 to L2); parasympathetic outflow leaves with cranial nerves and the sacral cord. This is why a high cord injury can cut off sympathetic drive to the heart and vessels ([[cond.neurogenic-shock]]).',
    ['anat.autonomic-nervous-system', 'phys.autonomic-control', 'cond.neurogenic-shock'], [OPENSTAX],
  ),

  // ─── Nerve signaling (4) ──────────────────────────────────────────────────
  q(
    'oligodendrocytes-cns-myelin', SIGNAL, 'recall', 1,
    'Which cells form the myelin sheath around axons inside the brain and spinal cord?',
    ['Schwann cells', 'Astrocytes', 'Microglia', 'Oligodendrocytes'],
    3,
    'Oligodendrocytes make myelin in the central nervous system; Schwann cells do the same job in peripheral nerves. The difference matters clinically: [[cond.multiple-sclerosis]] attacks central myelin, while [[cond.guillain-barre-syndrome]] attacks peripheral nerves.',
    ['anat.neurons-and-glia', 'cond.multiple-sclerosis'], [OPENSTAX, KANDEL],
  ),
  q(
    'upstroke-sodium-influx', SIGNAL, 'recall', 1,
    'What causes the rapid rising phase (depolarization) of the nerve [[phys.action-potential|action potential]]?',
    ['Potassium ions leaving through voltage-gated channels', 'Sodium ions entering through voltage-gated channels', 'Chloride ions entering through ligand-gated channels', 'The sodium–potassium pump reversing direction'],
    1,
    'Once the membrane reaches threshold, voltage-gated sodium channels open and sodium rushes in, driving the membrane positive. Potassium leaving the cell is what brings the membrane back down (repolarization).',
    ['phys.action-potential'], [OPENSTAX, KANDEL],
  ),
  q(
    'calcium-triggers-transmitter-release', SIGNAL, 'recall', 2,
    'When an action potential reaches the end of an axon, which event directly triggers the release of neurotransmitter into the synapse?',
    ['Sodium entering the receiving cell', 'Potassium leaving the nerve terminal', 'Calcium entering the nerve terminal', 'Myelin unwrapping at the terminal'],
    2,
    'Depolarization of the terminal opens voltage-gated calcium channels, and the calcium that enters makes the vesicles fuse with the membrane and release their transmitter. See [[phys.synaptic-transmission]].',
    ['phys.synaptic-transmission'], [OPENSTAX, KANDEL],
  ),
  q(
    'gaba-main-inhibitory', SIGNAL, 'recall', 1,
    'Which [[phys.neurotransmitters|neurotransmitter]] is the main inhibitory transmitter in the brain, and the one whose effect [[drug.benzodiazepines|benzodiazepines]] strengthen?',
    ['Glutamate', 'Gamma-aminobutyric acid (GABA)', 'Acetylcholine', 'Dopamine'],
    1,
    'GABA is the main inhibitory transmitter of the brain; benzodiazepines increase its effect at the GABA-A receptor, which calms overactive neurons during a seizure. Glutamate is the main excitatory transmitter.',
    ['phys.neurotransmitters', 'drug.benzodiazepines'], [KANDEL, OPENSTAX],
  ),

  // ─── Pathways and reflexes (4) ────────────────────────────────────────────
  q(
    'upper-motor-neuron-signs', PATHWAYS, 'interpretation', 2,
    'Weeks after a stroke, a patient’s weak right leg is stiff, the knee reflex is brisk and the big toe goes up when the sole is stroked. What kind of lesion do these signs indicate?',
    ['A lower motor neuron lesion', 'A neuromuscular junction disorder', 'A primary muscle disease', 'An upper motor neuron lesion'],
    3,
    'Increased tone (spasticity), brisk reflexes and an upgoing plantar response (Babinski sign) are upper motor neuron signs: the reflex arc is intact but has lost its control from above. Lower motor neuron lesions cause floppy weakness, wasting and reduced reflexes. See [[phys.motor-pathways]].',
    ['phys.motor-pathways', 'phys.spinal-reflexes', 'find.hemiparesis'], [OPENSTAX, KANDEL],
  ),
  q(
    'hemisection-pain-loss-opposite-side', PATHWAYS, 'interpretation', 3,
    'A stab wound cuts the right half of the thoracic spinal cord. Below the injury, which pattern is expected?',
    ['Right leg weakness with loss of pain and temperature sense in the left leg', 'Right leg weakness with loss of pain and temperature sense in the right leg', 'Left leg weakness with loss of vibration sense in the left leg', 'Weakness and loss of all sensation in both legs'],
    0,
    'The motor (corticospinal) fibers and the dorsal columns (vibration and position sense) both cross in the medulla, above the injury, so in the cord they serve the same side of the body and are lost on the side of the cut. Pain and temperature fibers cross within the cord soon after entering, so that loss is on the opposite side (Brown-Séquard pattern). See [[phys.sensory-pathways]].',
    ['phys.sensory-pathways', 'phys.motor-pathways', 'anat.spinal-cord', 'tool.dermatome-reflex-lab'], [KANDEL, OPENSTAX],
  ),
  q(
    'ankle-jerk-s1', PATHWAYS, 'recall', 2,
    'Which nerve root is mainly tested by the ankle (Achilles) [[phys.spinal-reflexes|reflex]]?',
    ['L2', 'L4', 'S1', 'S4'],
    2,
    'The ankle jerk mainly tests S1 (with S2), and the knee jerk mainly L3–L4. A lost ankle jerk on one side with pain down the back of the leg points to the S1 root.',
    ['phys.spinal-reflexes', 'anat.dermatomes-and-myotomes', 'tool.dermatome-reflex-lab'], [OPENSTAX],
  ),
  q(
    'c-fibers-slow-dull-pain', PATHWAYS, 'recall', 2,
    'After a burn there is an immediate sharp pain, followed by a slower, dull, aching pain. Which nerve fibers carry the slower pain?',
    ['Large myelinated A-beta fibers', 'Unmyelinated C fibers', 'Thinly myelinated A-delta fibers', 'A-alpha motor fibers'],
    1,
    'Thinly myelinated A-delta fibers conduct quickly and carry the first, sharp, well-localized pain; unmyelinated C fibers conduct slowly and carry the later dull, burning pain. A-beta fibers carry touch. See [[phys.pain-pathways]].',
    ['phys.pain-pathways'], [OPENSTAX, KANDEL],
  ),

  // ─── Pressure and blood flow (3) ──────────────────────────────────────────
  q(
    'low-carbon-dioxide-constricts-cerebral-vessels', PRESSURE, 'interpretation', 2,
    'A ventilated patient with a head injury is being over-ventilated, and the arterial carbon dioxide level falls well below normal. What is the effect on the brain’s blood vessels?',
    ['They dilate, and cerebral blood flow rises', 'They do not respond to carbon dioxide', 'They dilate only if blood pressure also falls', 'They constrict, and cerebral blood flow falls'],
    3,
    'Cerebral arterioles are very sensitive to carbon dioxide: a low level constricts them and reduces blood flow, a high level dilates them. Constriction lowers intracranial pressure for a short time but can leave injured brain short of blood, which is why routine over-ventilation is avoided. See [[phys.cerebral-autoregulation]].',
    ['phys.cerebral-autoregulation', 'cond.traumatic-brain-injury', 'cond.raised-intracranial-pressure'], [TBI, KANDEL], ACUTE_ROLES,
  ),
  q(
    'monro-kellie-three-contents', PRESSURE, 'recall', 1,
    'The Monro–Kellie doctrine treats the adult skull as a rigid box with a fixed volume. Which three contents share that volume?',
    ['Brain tissue, blood and cerebrospinal fluid', 'Brain tissue, bone marrow and air', 'Gray matter, white matter and meninges', 'Arterial blood, venous blood and lymph'],
    0,
    'Brain tissue, blood and cerebrospinal fluid share a fixed space, so an increase in one (a hematoma, swelling, blocked fluid) must be matched by a decrease in another or the pressure rises. See [[phys.intracranial-pressure]].',
    ['phys.intracranial-pressure', 'cond.raised-intracranial-pressure'], [OPENSTAX, KANDEL],
  ),
  q(
    'cpp-is-map-minus-icp', PRESSURE, 'interpretation', 2,
    'A synthetic patient with a severe head injury has a mean arterial pressure of 80 mmHg and an intracranial pressure of 25 mmHg. What is the [[phys.cerebral-perfusion-pressure|cerebral perfusion pressure]]?',
    ['105 mmHg', '80 mmHg', '55 mmHg', '25 mmHg'],
    2,
    'Cerebral perfusion pressure is mean arterial pressure minus intracranial pressure: 80 − 25 = 55 mmHg. It falls if blood pressure drops or intracranial pressure rises, which is why both are watched after a head injury.',
    ['phys.cerebral-perfusion-pressure', 'phys.intracranial-pressure', 'proc.intracranial-pressure-monitoring'], [TBI],
  ),

  // ─── Higher functions (1) ─────────────────────────────────────────────────
  q(
    'coma-needs-brainstem-or-both-hemispheres', HIGHER, 'interpretation', 3,
    'Wakefulness depends on the reticular activating system. Which lesion would NOT be expected, by itself, to cause [[find.coma|coma]]?',
    ['A hemorrhage in the upper brainstem', 'A small stroke limited to one frontal lobe', 'Severe low blood glucose affecting the whole brain', 'A large mass pressing on both sides of the thalamus'],
    1,
    'Coma needs either damage to the arousal system in the upper brainstem and thalamus, or a process that affects both cerebral hemispheres (such as low glucose, drugs or lack of oxygen). A small lesion in one hemisphere causes a focal deficit but leaves the patient awake. See [[phys.consciousness-and-arousal]].',
    ['phys.consciousness-and-arousal', 'find.coma', 'anat.brainstem'], [KANDEL],
  ),

  // ─── Level of consciousness (4) ───────────────────────────────────────────
  q(
    'confused-patient-check-glucose', LOC, 'decision', 1,
    'A paramedic crew finds an adult who is newly confused and sweaty, with slurred speech. Airway, breathing and circulation are adequate. Which bedside test should come first?',
    ['A 12-lead electrocardiogram', 'A blood glucose measurement', 'A temperature measurement', 'A full NIH Stroke Scale'],
    1,
    'Low blood glucose is common, quickly found and quickly treated, and it can look like a stroke, intoxication or a seizure, so [[lab.glucose|glucose]] is checked early in anyone with [[find.altered-mental-status|altered mental status]]. The other tests are useful but do not come before it.',
    ['find.altered-mental-status', 'lab.glucose', 'cond.hypoglycemia'], [OPENSTAX, 'src.ais-aha-2026'], ACUTE_ROLES,
  ),
  q(
    'delirium-acute-fluctuating-inattention', LOC, 'interpretation', 2,
    'An 82-year-old who was managing well at home becomes confused over two days in hospital: drowsy at times, agitated at others, and unable to follow a conversation. Which feature most strongly points to [[find.delirium|delirium]] over [[cond.dementia|dementia]]?',
    ['Poor short-term memory', 'Difficulty naming objects', 'Onset over hours to days with fluctuation and poor attention', 'Age over 80'],
    2,
    'Delirium starts over hours to days, fluctuates during the day and disturbs attention and alertness; dementia develops over months to years with attention kept until late. Memory problems occur in both. New delirium calls for a search for a trigger such as infection, drugs or a metabolic problem.',
    ['find.delirium', 'cond.dementia'], [KANDEL],
  ),
  q(
    'syncope-quick-recovery-versus-seizure', LOC, 'interpretation', 2,
    'A witness describes a young adult who felt hot and light-headed while standing, went pale, collapsed, jerked briefly for a few seconds and was fully alert within a minute. Which diagnosis fits best?',
    ['A generalized tonic-clonic seizure', 'A transient ischemic attack', 'Status epilepticus', 'Syncope (a faint)'],
    3,
    'A warning of light-headedness, pallor and rapid full recovery point to [[find.syncope|syncope]]; a few brief jerks are common in a faint. A tonic-clonic [[cond.seizure|seizure]] usually lasts longer and is followed by a period of confusion and drowsiness. A transient ischemic attack rarely causes loss of consciousness.',
    ['find.syncope', 'cond.seizure'], [KANDEL, 'src.ilae-seizures-2017'],
  ),
  q(
    'pinpoint-pupils-slow-breathing', LOC, 'interpretation', 1,
    'An unresponsive adult has very small (pinpoint) pupils on both sides and is breathing 6 times a minute. Which cause should be considered first?',
    ['Opioid poisoning', 'Pressure on one oculomotor nerve', 'A middle cerebral artery stroke', 'A migraine with aura'],
    0,
    'Pinpoint pupils with slow, shallow breathing and reduced consciousness is the classic picture of opioid poisoning, which is treatable. A pontine hemorrhage can also cause pinpoint pupils but is far less common. Pressure on one oculomotor nerve gives one large pupil, not two small ones.',
    ['find.coma', 'find.pupil-abnormalities', 'proc.pupil-assessment', 'tool.gcs-pupil-trainer'], [KANDEL], ACUTE_ROLES,
  ),

  // ─── Focal deficits (3) ───────────────────────────────────────────────────
  q(
    'forehead-spared-central-facial-weakness', FOCAL, 'interpretation', 2,
    'A patient has a sudden droop of the right lower face but can still wrinkle the forehead and close both eyes tightly. What does this pattern suggest?',
    ['Bell’s palsy on the right', 'A lesion in the brain above the facial nerve nucleus, such as a stroke', 'A lesion of the right trigeminal nerve', 'A problem at the neuromuscular junction'],
    1,
    'The upper face receives input from both sides of the brain, so a stroke weakens the lower face and spares the forehead. A lesion of the facial nerve itself, as in [[cond.bells-palsy]], weakens the whole half of the face, forehead included. Forehead sparing with sudden onset is treated as a stroke until shown otherwise. See [[find.facial-droop]].',
    ['find.facial-droop', 'cond.bells-palsy', 'cond.ischemic-stroke'], [KANDEL, OPENSTAX],
  ),
  q(
    'nonfluent-aphasia-comprehension-kept', FOCAL, 'interpretation', 2,
    'After a stroke, a patient speaks in short, effortful phrases of a few words and is frustrated by it, but follows spoken instructions correctly. Which description fits?',
    ['Receptive (Wernicke) aphasia', 'Dysarthria without aphasia', 'Expressive (Broca) aphasia', 'Delirium'],
    2,
    'Effortful, sparse speech with fairly good understanding is expressive (Broca) [[find.aphasia|aphasia]], usually from the left frontal lobe. In receptive (Wernicke) aphasia speech flows but makes little sense and understanding is poor. [[find.dysarthria|Dysarthria]] is slurred articulation with normal word choice and grammar.',
    ['find.aphasia', 'find.dysarthria', 'phys.language-and-memory'], [KANDEL, OPENSTAX],
  ),
  q(
    'vertigo-central-warning-signs', FOCAL, 'safety', 3,
    'A 68-year-old with diabetes has had continuous [[find.vertigo|vertigo]] for six hours. Which additional finding most strongly suggests a stroke in the brainstem or cerebellum and not an inner-ear cause?',
    ['Nausea and vomiting', 'Vertigo that is worse when the head moves', 'Horizontal nystagmus that beats in one direction only', 'Inability to stand or walk unaided, with new double vision'],
    3,
    'Severe imbalance out of proportion to the vertigo and other brainstem signs (double vision, slurred speech, limb [[find.ataxia|ataxia]], vertical or direction-changing nystagmus) point to a central cause. Nausea and worsening with head movement occur with both inner-ear and central causes, so they do not reassure.',
    ['find.vertigo', 'find.ataxia', 'anat.cerebellum', 'cond.ischemic-stroke'], [KANDEL],
  ),

  // ─── Signs of raised pressure and irritation (4) ──────────────────────────
  q(
    'thunderclap-headache-red-flag', IRRITATION, 'safety', 1,
    'Which [[find.headache|headache]] history is a red flag that needs urgent assessment the same day?',
    ['A sudden, severe headache that reaches its peak within about a minute', 'A band-like headache at the end of a stressful working day', 'A throbbing one-sided headache like the patient’s many previous attacks', 'A mild headache that settles with rest and fluids'],
    0,
    'A "thunderclap" headache that peaks within about a minute can be the only sign of a [[cond.subarachnoid-hemorrhage|subarachnoid hemorrhage]] and is investigated urgently. The other histories describe common primary headaches without warning features.',
    ['find.headache', 'cond.subarachnoid-hemorrhage', 'cond.migraine'], [ICHD, 'src.sah-aha-2023'],
  ),
  q(
    'blown-pupil-third-nerve-compression', IRRITATION, 'interpretation', 2,
    'A patient with a head injury becomes less responsive, and the left pupil is now large and does not react to light. What is the most likely mechanism?',
    ['Damage to the left optic nerve', 'The medial temporal lobe pressing on the left oculomotor nerve', 'Opioid pain relief given earlier', 'A lesion in the left occipital lobe'],
    1,
    'An expanding mass can push the inner edge of the temporal lobe (the uncus) down against the oculomotor nerve, whose outer fibers constrict the pupil; the pupil on that side dilates and stops reacting. With falling consciousness this signals [[cond.brain-herniation|herniation]] and is an emergency. Opioids make pupils small.',
    ['find.pupil-abnormalities', 'cond.brain-herniation', 'proc.pupil-assessment', 'tool.gcs-pupil-trainer'], [KANDEL, TBI], ACUTE_ROLES,
  ),
  q(
    'cushing-triad-components', IRRITATION, 'recall', 2,
    'Which set of findings makes up [[find.cushing-triad|Cushing’s triad]], a late sign of dangerously raised intracranial pressure?',
    ['Low blood pressure, fast heart rate and fast breathing', 'Fever, neck stiffness and headache', 'Low blood pressure, slow heart rate and warm skin', 'High blood pressure, slow heart rate and irregular breathing'],
    3,
    'As pressure on the brainstem rises, blood pressure climbs (often with a widening pulse pressure), the heart slows and breathing becomes irregular. Low pressure with a slow heart and warm skin is the pattern of [[cond.neurogenic-shock|neurogenic shock]], a different problem.',
    ['find.cushing-triad', 'cond.raised-intracranial-pressure', 'cond.brain-herniation'], [KANDEL, OPENSTAX],
  ),
  q(
    'extension-posturing-motor-score', IRRITATION, 'interpretation', 2,
    'In response to a painful stimulus, an unresponsive patient straightens both arms at the elbows and turns the forearms inward. What is this called, and what is the motor score on the [[proc.glasgow-coma-scale|Glasgow Coma Scale]]?',
    ['Decorticate (abnormal flexion) posturing, motor score 3', 'Localizing to pain, motor score 5', 'Decerebrate (extension) posturing, motor score 2', 'Normal withdrawal, motor score 4'],
    2,
    'Arms extended and turned inward is decerebrate (extension) posturing and scores M2; arms bent up toward the chest is decorticate (abnormal flexion) posturing and scores M3. Both indicate severe brain dysfunction. See [[find.abnormal-posturing]] and the [[tool.gcs-pupil-trainer]].',
    ['find.abnormal-posturing', 'proc.glasgow-coma-scale', 'tool.gcs-pupil-trainer'], [GCS, KANDEL],
  ),
];

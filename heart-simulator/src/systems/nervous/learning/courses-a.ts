import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Nervous courses A: "Foundations" (foundation), "Assessing the neurological patient" (core) and
 * "Common neurological conditions" (core). The lessons teach from the module's canonical pages and link to them.
 * Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const KANDEL = 'src.kandel-neural-science';
const GCS = 'src.gcs-1974';
const AIS = 'src.ais-aha-2026';
const PREVENTION = 'src.stroke-prevention-2021';
const ILAE = 'src.ilae-seizures-2017';
const ILAE_STATUS = 'src.ilae-status-2015';
const ICHD = 'src.ichd-3';
const MS = 'src.ms-mcdonald-2017';

const FOUNDATIONS = 'nervous.course.foundations';
const ASSESSMENT = 'nervous.course.assessment';
const COMMON = 'nervous.course.common-conditions';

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

// ─── Course 1: Foundations ────────────────────────────────────────────────────
const foundations: ModuleCourse = {
  id: FOUNDATIONS,
  system: 'nervous',
  title: 'Foundations: how the nervous system is built and signals',
  summary:
    'Learn the parts of the nervous system, how a nerve cell carries a signal and passes it on, and how the brain, spinal cord and nerves are arranged, supplied with blood and protected. Each lesson ties structure to what a patient shows when it fails.',
  audience:
    'Everyone, including general learners with no clinical background. No prior anatomy is assumed; technical terms are explained as they appear.',
  level: 'foundation',
  prerequisites: [],
  sources: [OPENSTAX, KANDEL],
  review: 'draft',
  lessons: [
    // 1 ─ map
    {
      id: `${FOUNDATIONS}.map`,
      title: 'A map of the nervous system: central, peripheral and autonomic',
      objectives: [
        'Name the central, peripheral and autonomic divisions and what each contains.',
        'Explain the difference between sensory (incoming) and motor (outgoing) signals.',
        'Describe the opposite effects of the sympathetic and parasympathetic systems on the heart, pupils and gut.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'One system, three ways to divide it',
          body: [
            'The nervous system senses what is happening inside and outside the body, decides what to do, and sends commands to muscles and glands. It is one continuous network, but it is easier to learn in divisions.',
            'The central nervous system is the brain and the [[anat.spinal-cord|spinal cord]]. Both sit inside bone (skull and spine), are wrapped in the [[anat.meninges|meninges]] and float in [[anat.ventricles-and-csf|cerebrospinal fluid]].',
            'The peripheral nervous system is everything outside that: the twelve pairs of [[anat.cranial-nerves|cranial nerves]] from the brain and the spinal nerves that form the [[anat.peripheral-nerves|peripheral nerves and plexuses]].',
          ],
        },
        {
          title: 'In and out',
          body: [
            'Sensory (afferent) fibers carry information toward the central nervous system: touch, pain, temperature, joint position, sight, sound. The routes they take are described in [[phys.sensory-pathways|sensory pathways]].',
            'Motor (efferent) fibers carry commands away from it. Commands to skeletal muscle are voluntary and travel the [[phys.motor-pathways|motor pathways]].',
            'Most peripheral nerves are mixed: they carry both directions in one cable. That is why a single nerve injury can cause numbness and weakness together.',
          ],
        },
        {
          title: 'The automatic division',
          body: [
            'The [[anat.autonomic-nervous-system|autonomic nervous system]] controls organs without conscious effort: heart rate, vessel tone, pupils, sweating, gut and bladder.',
            'Its sympathetic part prepares for action: faster heart, wider pupils, narrowed skin and gut vessels, slower gut. Its parasympathetic part favors rest: slower heart, smaller pupils, active gut. See [[phys.autonomic-control|sympathetic and parasympathetic control]].',
            'Sympathetic outflow leaves the spinal cord in the chest and upper lumbar segments. A high cord injury can therefore cut it off and leave the vagus nerve unopposed, which is the basis of [[cond.neurogenic-shock|neurogenic shock]].',
          ],
        },
        {
          title: 'Why the map matters at the bedside',
          body: [
            'Clinicians ask "where is the lesion?" before "what is the lesion?". Brain, cord, nerve root, peripheral nerve and muscle each give a different pattern of findings.',
            'A problem in one half of the brain usually shows on the opposite side of the body, because the main motor and sensory routes cross the midline. A problem in a peripheral nerve shows on the same side, in that nerve alone.',
          ],
        },
      ],
      activity: {
        id: 'anat.autonomic-nervous-system',
        prompt: 'Open the autonomic nervous system page and list three organs with their sympathetic and parasympathetic responses. Which division leaves the cord in the chest?',
      },
      checks: [
        check(`${FOUNDATIONS}.map`, 1, 'Organization', 'recall', 1,
          'Which structures make up the central nervous system?',
          ['The brain and the cranial nerves', 'The brain and the spinal cord', 'The spinal cord and the spinal nerves', 'The brain, spinal cord and autonomic ganglia'],
          1,
          'The central nervous system is the brain and spinal cord. Cranial nerves, spinal nerves and ganglia belong to the peripheral nervous system.',
          ['anat.spinal-cord', 'anat.cranial-nerves'], [OPENSTAX]),
        check(`${FOUNDATIONS}.map`, 2, 'Organization', 'recall', 1,
          'Which set of effects is produced by sympathetic activity?',
          ['Slower heart, smaller pupils, more gut movement', 'Slower heart, wider pupils, more gut movement', 'Faster heart, wider pupils, less gut movement', 'Faster heart, smaller pupils, more gut movement'],
          2,
          'Sympathetic activity prepares the body for action: it speeds the heart, widens the pupils and slows the gut. The first option describes parasympathetic activity.',
          ['phys.autonomic-control', 'anat.autonomic-nervous-system'], [OPENSTAX]),
        check(`${FOUNDATIONS}.map`, 3, 'Organization', 'interpretation', 2,
          'A patient has numbness and weakness limited to the area served by one nerve in the right forearm and hand. Where is the problem most likely to be?',
          ['In that peripheral nerve on the right', 'In the left half of the brain', 'In the cerebellum', 'In the whole spinal cord'],
          0,
          'Mixed sensory and motor loss confined to one nerve and on the same side points to that peripheral nerve. A brain lesion would give a wider, opposite-side pattern.',
          ['anat.peripheral-nerves', 'cond.peripheral-neuropathy'], [OPENSTAX]),
      ],
      summary: [
        'Central = brain and spinal cord; peripheral = cranial and spinal nerves; autonomic = automatic control of organs.',
        'Sensory signals travel in, motor signals travel out, and most nerves carry both.',
        'Sympathetic prepares for action, parasympathetic favors rest; the pattern of findings tells you where the lesion is.',
      ],
    },
    // 2 ─ neurons and action potential
    {
      id: `${FOUNDATIONS}.neurons-and-action-potential`,
      title: 'Neurons, glia and the action potential',
      objectives: [
        'Name the parts of a neuron and the main jobs of glial cells.',
        'Explain how sodium and potassium movement produce an action potential.',
        'Explain why myelin speeds conduction and what happens when it is lost.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'The cells',
          body: [
            'A neuron (nerve cell) has dendrites that receive signals, a cell body, and one axon that carries the signal away, sometimes for a meter. See [[anat.neurons-and-glia|neurons and glia]].',
            'Glia are the supporting cells. Astrocytes regulate the fluid around neurons and help form the blood-brain barrier; microglia are the immune cells of the brain; oligodendrocytes (central) and Schwann cells (peripheral) wrap axons in myelin.',
            'Most neurons in the adult brain do not divide. Lost neurons are largely not replaced, which is why protecting brain tissue early matters so much in [[cond.ischemic-stroke|stroke]] and [[cond.traumatic-brain-injury|head injury]].',
          ],
        },
        {
          title: 'A charged membrane',
          body: [
            'At rest the inside of a neuron is negative compared with the outside, by roughly 70 millivolts. Pumps keep sodium high outside the cell and potassium high inside, and the resting membrane leaks mostly potassium.',
            'This stored difference is the resting membrane potential. It is a battery ready to be used.',
          ],
        },
        {
          title: 'The action potential',
          body: [
            'If incoming signals make the membrane less negative enough to reach threshold, voltage-gated sodium channels open and sodium rushes in: depolarization.',
            'The sodium channels then close and lock briefly (inactivate) while potassium channels open and potassium leaves: repolarization. The brief lock is the refractory period, which keeps the signal moving one way.',
            'The [[phys.action-potential|action potential]] is all-or-none. A stronger stimulus does not make a bigger spike; it makes more spikes per second.',
            'Many drugs act here. Local anesthetics and several [[drug.antiseizure-medications|antiseizure medications]] block sodium channels and so quieten firing.',
          ],
        },
        {
          title: 'Myelin and speed',
          body: [
            'Myelin is a fatty insulating wrap with small gaps (nodes of Ranvier). The signal jumps from gap to gap (saltatory conduction), which is much faster than travelling continuously along a bare axon.',
            'When myelin is damaged, conduction slows or fails. This happens in the central nervous system in [[cond.multiple-sclerosis|multiple sclerosis]] and in peripheral nerves in [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]].',
            'Blood levels of sodium, potassium and calcium change how easily neurons fire, which is one reason an electrolyte disturbance can cause confusion, weakness or [[cond.seizure|seizures]].',
          ],
        },
      ],
      activity: {
        id: 'phys.action-potential',
        prompt: 'Open the action potential page and follow one spike: which ion moves in each phase, and what stops the signal from travelling backwards?',
      },
      checks: [
        check(`${FOUNDATIONS}.neurons-and-action-potential`, 1, 'Signaling', 'recall', 1,
          'Which event produces the rising (depolarizing) phase of a nerve action potential?',
          ['Potassium leaving the cell', 'Chloride entering the cell', 'Calcium leaving the cell', 'Sodium entering the cell through voltage-gated channels'],
          3,
          'Once threshold is reached, voltage-gated sodium channels open and sodium flows in, making the inside positive. Potassium leaving the cell produces repolarization.',
          ['phys.action-potential'], [OPENSTAX, KANDEL]),
        check(`${FOUNDATIONS}.neurons-and-action-potential`, 2, 'Signaling', 'recall', 1,
          'Which cells make myelin in the central nervous system?',
          ['Schwann cells', 'Oligodendrocytes', 'Microglia', 'Astrocytes'],
          1,
          'Oligodendrocytes myelinate axons in the brain and spinal cord. Schwann cells do the same job in peripheral nerves.',
          ['anat.neurons-and-glia'], [OPENSTAX]),
        check(`${FOUNDATIONS}.neurons-and-action-potential`, 3, 'Signaling', 'interpretation', 2,
          'A disease strips myelin from a group of axons but leaves the axons intact. What is the most direct effect on signals in those axons?',
          ['Each action potential becomes larger', 'Conduction speeds up', 'Conduction slows or is blocked', 'The resting potential becomes positive'],
          2,
          'Myelin allows fast jumping conduction; without it the signal slows or fails. Action potentials stay all-or-none, so they do not grow larger.',
          ['phys.action-potential', 'cond.multiple-sclerosis', 'cond.guillain-barre-syndrome'], [OPENSTAX, KANDEL]),
      ],
      summary: [
        'Neurons carry signals; glia support, defend and insulate them.',
        'Sodium in = depolarization, potassium out = repolarization; the spike is all-or-none.',
        'Myelin makes conduction fast; losing it slows or blocks signals.',
      ],
    },
    // 3 ─ synapses
    {
      id: `${FOUNDATIONS}.synapses-and-neurotransmitters`,
      title: 'Synapses and neurotransmitters',
      objectives: [
        'Describe the steps by which a signal crosses a chemical synapse.',
        'Name the main excitatory and inhibitory transmitters of the brain.',
        'Link four transmitters to a disease or drug group that acts on them.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Crossing the gap',
          body: [
            'Neurons do not touch. At a synapse the axon ending and the next cell are separated by a narrow cleft, and the signal crosses as a chemical. See [[phys.synaptic-transmission|synaptic transmission]].',
            'The arriving [[phys.action-potential|action potential]] opens calcium channels in the ending. Calcium entry makes vesicles release their transmitter into the cleft.',
            'The transmitter binds receptors on the next cell and opens or closes ion channels there. The signal ends when the transmitter is taken back up, broken down by an enzyme or drifts away.',
          ],
        },
        {
          title: 'Excite or inhibit',
          body: [
            'Each receptor pushes the next cell toward firing (excitation) or away from it (inhibition). A neuron adds up thousands of such inputs and fires only if the total reaches threshold.',
            'Glutamate is the main excitatory transmitter of the brain. GABA (gamma-aminobutyric acid) is the main inhibitory one. A [[cond.seizure|seizure]] is, in broad terms, excitation that has escaped inhibition.',
            '[[drug.benzodiazepines|Benzodiazepines]] strengthen the effect of GABA at its receptor, which is why they stop seizures and also cause sedation and slowed breathing.',
          ],
        },
        {
          title: 'Transmitters worth knowing',
          body: [
            'Acetylcholine: the transmitter at the junction between nerve and skeletal muscle, and of the parasympathetic system. Antibodies against its muscle receptor cause [[cond.myasthenia-gravis|myasthenia gravis]].',
            'Dopamine: needed by the [[anat.basal-ganglia|basal ganglia]] for smooth movement. Its loss underlies [[cond.parkinson-disease|Parkinson disease]], treated with [[drug.levodopa|levodopa]]; [[drug.antipsychotics|antipsychotics]] block dopamine receptors and can cause similar stiffness.',
            'Norepinephrine: the transmitter of most sympathetic nerve endings and of arousal systems in the brainstem.',
            'Serotonin: involved in mood, sleep and pain signalling; [[drug.triptans|triptans]] act on serotonin receptors to treat [[cond.migraine|migraine]].',
            'The full list, with receptors, is on the [[phys.neurotransmitters|neurotransmitters]] page.',
          ],
        },
        {
          title: 'Why drugs and poisons act here',
          body: [
            'The synapse has many steps, and each is a place where a medicine, a toxin or an antibody can act: release, receptor binding, reuptake or breakdown.',
            'This also explains side effects. A drug given for one transmitter system reaches every synapse that uses it, wanted or not.',
          ],
        },
      ],
      activity: {
        id: 'phys.neurotransmitters',
        prompt: 'Open the neurotransmitters page and make a three-column list: transmitter, main action, one drug or disease linked to it.',
      },
      checks: [
        check(`${FOUNDATIONS}.synapses-and-neurotransmitters`, 1, 'Signaling', 'recall', 1,
          'Entry of which ion into the nerve ending triggers release of neurotransmitter?',
          ['Calcium', 'Potassium', 'Chloride', 'Magnesium'],
          0,
          'The action potential opens voltage-gated calcium channels in the ending, and calcium entry causes vesicles to release transmitter into the cleft.',
          ['phys.synaptic-transmission'], [OPENSTAX, KANDEL]),
        check(`${FOUNDATIONS}.synapses-and-neurotransmitters`, 2, 'Signaling', 'recall', 1,
          'Which is the main inhibitory neurotransmitter in the brain?',
          ['Glutamate', 'Acetylcholine', 'GABA', 'Norepinephrine'],
          2,
          'GABA is the main inhibitory transmitter of the brain; glutamate is the main excitatory one.',
          ['phys.neurotransmitters'], [OPENSTAX, KANDEL]),
        check(`${FOUNDATIONS}.synapses-and-neurotransmitters`, 3, 'Signaling', 'interpretation', 2,
          'A patient started on a dopamine-blocking medicine develops stiffness and slow movement. Which explanation fits best?',
          ['The drug has destroyed myelin', 'The drug has increased GABA release', 'The drug has blocked acetylcholine at the muscle', 'The drug has reduced dopamine signalling in the basal ganglia'],
          3,
          'The basal ganglia need dopamine for smooth movement, so blocking dopamine receptors can produce features that resemble Parkinson disease.',
          ['drug.antipsychotics', 'anat.basal-ganglia', 'cond.parkinson-disease'], [KANDEL]),
      ],
      summary: [
        'Action potential, calcium entry, transmitter release, receptor binding, removal: the synapse in five steps.',
        'Glutamate excites, GABA inhibits; the balance decides whether the next neuron fires.',
        'Acetylcholine, dopamine, norepinephrine and serotonin each link to diseases and drug groups you will meet.',
      ],
    },
    // 4 ─ brain regions
    {
      id: `${FOUNDATIONS}.brain-regions`,
      title: 'The cortex, deep structures, brainstem and cerebellum',
      objectives: [
        'Match each lobe of the cortex to its main functions.',
        'Describe what the basal ganglia, thalamus, brainstem and cerebellum do.',
        'Predict the broad deficit from damage to each region.',
      ],
      minutes: 14,
      sections: [
        {
          title: 'The cortex and its lobes',
          body: [
            'The [[anat.cerebral-cortex|cerebral cortex]] is the folded outer layer of the two cerebral hemispheres. Each hemisphere mainly serves the opposite side of the body.',
            'Frontal lobe: voluntary movement (the motor strip), planning, judgment and behavior; in most people the left frontal lobe also produces speech.',
            'Parietal lobe: body sensation (the sensory strip) and awareness of space. Temporal lobe: hearing, memory and, usually on the left, understanding of language. Occipital lobe: vision.',
            'Language is on the left in most people, so a left-hemisphere lesion can cause [[find.aphasia|aphasia]] with right-sided weakness. See [[phys.language-and-memory|language and memory]].',
          ],
        },
        {
          title: 'Deep structures',
          body: [
            'The [[anat.basal-ganglia|basal ganglia]] are deep clusters of neurons that help start, scale and smooth movement. Disease here gives too little movement or unwanted movement, as in [[cond.parkinson-disease|Parkinson disease]].',
            'The [[anat.thalamus|thalamus]] is the relay through which almost all sensation reaches the cortex, and it takes part in arousal.',
            'Between the cortex and these structures run the white-matter cables that carry the [[phys.motor-pathways|motor]] and [[phys.sensory-pathways|sensory]] routes, tightly packed. A small lesion there can cause a large deficit.',
          ],
        },
        {
          title: 'The brainstem',
          body: [
            'The [[anat.brainstem|brainstem]] (midbrain, pons, medulla) joins the brain to the spinal cord. Every pathway to and from the body passes through it.',
            'It holds the nuclei of most [[anat.cranial-nerves|cranial nerves]], the centers that drive breathing and regulate heart rate and blood pressure, and the arousal network that keeps the cortex awake ([[phys.consciousness-and-arousal|consciousness and arousal]]).',
            'This is why brainstem damage or compression is so dangerous: it can cause [[find.coma|coma]], abnormal pupils and failure of breathing together.',
          ],
        },
        {
          title: 'The cerebellum',
          body: [
            'The [[anat.cerebellum|cerebellum]] sits at the back, under the occipital lobes. It does not start movement; it compares the intended movement with the actual one and corrects it.',
            'Damage causes [[find.ataxia|ataxia]]: unsteady walking, clumsy limb movements and often slurred speech and [[find.vertigo|vertigo]]. Signs are on the same side as a cerebellar lesion, unlike the cortex.',
          ],
        },
      ],
      activity: {
        id: 'tool.stroke-localization-lab',
        prompt: 'In explore mode, tap each brain region and read the typical deficits. Find one region where a lesion affects language and one where it affects balance.',
      },
      checks: [
        check(`${FOUNDATIONS}.brain-regions`, 1, 'Brain regions', 'recall', 1,
          'Which lobe contains the primary visual cortex?',
          ['Frontal', 'Occipital', 'Temporal', 'Parietal'],
          1,
          'Vision is processed in the occipital lobe at the back of the brain. The frontal lobe handles movement and planning.',
          ['anat.cerebral-cortex'], [OPENSTAX]),
        check(`${FOUNDATIONS}.brain-regions`, 2, 'Brain regions', 'interpretation', 2,
          'A patient walks with a wide, unsteady gait and overshoots when reaching for a cup, but strength and sensation are normal. Which structure is most likely affected?',
          ['The thalamus', 'The occipital lobe', 'The frontal motor strip', 'The cerebellum'],
          3,
          'The cerebellum coordinates movement; damage gives ataxia with preserved strength. A motor strip lesion would cause weakness.',
          ['anat.cerebellum', 'find.ataxia'], [OPENSTAX]),
        check(`${FOUNDATIONS}.brain-regions`, 3, 'Brain regions', 'interpretation', 2,
          'Why can a small lesion in the brainstem threaten life when the same-sized lesion in a frontal lobe may not?',
          ['The brainstem has no blood supply of its own', 'The brainstem is not protected by the skull', 'The brainstem packs breathing, circulation and arousal centers and all long pathways into a small space', 'The frontal lobe has no function in adults'],
          2,
          'Centers for breathing, cardiovascular control and arousal, cranial nerve nuclei and every long pathway lie close together in the brainstem, so small lesions have large effects.',
          ['anat.brainstem', 'phys.consciousness-and-arousal'], [OPENSTAX]),
      ],
      summary: [
        'Frontal = movement and planning; parietal = sensation and space; temporal = hearing, memory, language; occipital = vision.',
        'Basal ganglia smooth movement, the thalamus relays sensation, the cerebellum coordinates.',
        'The brainstem carries everything and runs breathing, circulation and wakefulness.',
      ],
    },
    // 5 ─ spinal cord
    {
      id: `${FOUNDATIONS}.spinal-cord-and-nerves`,
      title: 'The spinal cord, roots and peripheral nerves',
      objectives: [
        'Describe how spinal nerves leave the cord and what dermatomes and myotomes are.',
        'Trace a simple stretch reflex.',
        'Distinguish upper motor neuron from lower motor neuron findings.',
      ],
      minutes: 14,
      sections: [
        {
          title: 'The cord',
          body: [
            'The [[anat.spinal-cord|spinal cord]] runs from the brainstem down inside the spine and, in adults, ends near the first or second lumbar vertebra. Below that the canal holds a bundle of nerve roots, the cauda equina.',
            'Thirty-one pairs of spinal nerves leave it. Each is formed from a posterior (sensory) root and an anterior (motor) root.',
            'In the neck and lower back the nerves regroup into plexuses and then into named [[anat.peripheral-nerves|peripheral nerves]] for the limbs.',
          ],
        },
        {
          title: 'Dermatomes and myotomes',
          body: [
            'A dermatome is the strip of skin supplied by one spinal root; a myotome is the group of muscles one root moves. See [[anat.dermatomes-and-myotomes|dermatomes and myotomes]].',
            'Examiners use them to find the level of a lesion. A complete cord lesion removes movement and feeling below its level; a single root lesion affects one strip and a few muscles.',
            'The diaphragm is driven from the upper neck segments (C3 to C5), so a high [[cond.spinal-cord-injury|spinal cord injury]] can stop breathing.',
          ],
        },
        {
          title: 'The reflex arc',
          body: [
            'Tapping a tendon stretches its muscle. Sensors in the muscle signal the cord, which activates the motor neuron to the same muscle, and it twitches. The brain is not needed. See [[phys.spinal-reflexes|spinal reflexes]].',
            'Each commonly tested reflex belongs to particular roots, so an absent reflex helps to place a lesion.',
            'The brain normally damps reflexes through descending pathways.',
          ],
        },
        {
          title: 'Upper and lower motor neurons',
          body: [
            'A voluntary movement uses two neurons in series. The upper motor neuron runs from the cortex down to the cord; the lower motor neuron runs from the cord to the muscle. See [[phys.motor-pathways|motor pathways]].',
            'Upper motor neuron lesion (stroke, cord injury above the segment): weakness with increased tone, brisk reflexes and an upgoing big toe on stroking the sole, usually developing after an early flaccid phase.',
            'Lower motor neuron lesion (root, nerve, anterior horn): weakness with low tone, reduced or absent reflexes, and wasting and twitching (fasciculation) of the muscle over time.',
            '[[cond.amyotrophic-lateral-sclerosis|Amyotrophic lateral sclerosis]] damages both, so signs of both appear together.',
          ],
        },
      ],
      activity: {
        id: 'tool.dermatome-reflex-lab',
        prompt: 'In explore mode choose the C6, L4 and S1 roots in turn. For each, note the skin area, a muscle action and the reflex it serves.',
      },
      checks: [
        check(`${FOUNDATIONS}.spinal-cord-and-nerves`, 1, 'Spinal cord and nerves', 'recall', 1,
          'What is a dermatome?',
          ['A group of muscles supplied by one spinal root', 'A bundle of nerve roots below the end of the cord', 'An area of skin supplied by one spinal root', 'A layer of the meninges'],
          2,
          'A dermatome is the skin area of one spinal root. The muscle equivalent is a myotome, and the root bundle below the cord is the cauda equina.',
          ['anat.dermatomes-and-myotomes'], [OPENSTAX]),
        check(`${FOUNDATIONS}.spinal-cord-and-nerves`, 2, 'Spinal cord and nerves', 'interpretation', 2,
          'Months after an injury a leg is weak, stiff with increased tone, and has brisk reflexes. Which kind of lesion does this pattern indicate?',
          ['Upper motor neuron', 'Lower motor neuron', 'Neuromuscular junction', 'Muscle disease'],
          0,
          'Increased tone and brisk reflexes with weakness are upper motor neuron signs, because the descending damping of the reflex arc is lost. Lower motor neuron lesions give low tone and reduced reflexes.',
          ['phys.motor-pathways', 'phys.spinal-reflexes'], [OPENSTAX, KANDEL]),
        check(`${FOUNDATIONS}.spinal-cord-and-nerves`, 3, 'Spinal cord and nerves', 'safety', 2,
          'Why can a spinal cord injury high in the neck stop a patient breathing?',
          ['The lungs are supplied by the cauda equina', 'The breathing center is in the lumbar cord', 'The vagus nerve is cut in every neck injury', 'The diaphragm is driven from the C3 to C5 segments'],
          3,
          'The phrenic nerves to the diaphragm arise from C3 to C5. A cord lesion at or above this level can remove the drive to the main breathing muscle.',
          ['cond.spinal-cord-injury', 'anat.spinal-cord'], [OPENSTAX]),
      ],
      summary: [
        'Each spinal root has a skin strip (dermatome), muscles (myotome) and often a reflex; together they give the level of a lesion.',
        'Upper motor neuron: stiff and brisk. Lower motor neuron: floppy, reflexes lost, wasting.',
        'The cord ends near L1 to L2; the diaphragm depends on C3 to C5.',
      ],
    },
    // 6 ─ blood supply, meninges, CSF
    {
      id: `${FOUNDATIONS}.blood-supply-meninges-csf`,
      title: 'Blood supply, meninges and cerebrospinal fluid',
      objectives: [
        'Name the arteries that supply the brain and the area each serves.',
        'Name the three meninges and the spaces where blood can collect.',
        'Explain where cerebrospinal fluid is made, how it flows and why a fixed skull makes pressure a problem.',
      ],
      minutes: 14,
      sections: [
        {
          title: 'A hungry organ',
          body: [
            'The brain is about 2% of body weight but takes around 15% of the blood the heart pumps at rest. It stores almost no oxygen or glucose, so it depends on continuous flow.',
            'Flow is kept steady across a range of blood pressures by [[phys.cerebral-autoregulation|autoregulation]]. Outside that range, or in injured brain, flow follows pressure.',
          ],
        },
        {
          title: 'The arteries',
          body: [
            'Two internal carotid arteries (front) and two vertebral arteries (back, joining as the basilar artery) supply the brain. They connect at its base in the circle of Willis. See [[anat.cerebral-circulation|cerebral arteries and the circle of Willis]].',
            'Anterior cerebral artery: the inner surface of the frontal and parietal lobes, including the leg area. Middle cerebral artery: most of the outer surface, including the face and arm areas and, on the left, language.',
            'Posterior cerebral artery: the occipital lobe (vision). The vertebral and basilar arteries supply the [[anat.brainstem|brainstem]] and [[anat.cerebellum|cerebellum]].',
            'A blocked artery gives the deficits of its territory, which is how clinicians localize an [[cond.ischemic-stroke|ischemic stroke]].',
          ],
        },
        {
          title: 'Three coverings, three spaces',
          body: [
            'The [[anat.meninges|meninges]] from outside in: dura mater (tough, against the skull), arachnoid mater, and pia mater (on the brain surface).',
            'Epidural (between skull and dura): usually arterial bleeding after a skull injury, an [[cond.epidural-hematoma|epidural hematoma]].',
            'Subdural (between dura and arachnoid): usually torn veins, a [[cond.subdural-hematoma|subdural hematoma]]. Subarachnoid (under the arachnoid, where the arteries and fluid lie): a [[cond.subarachnoid-hemorrhage|subarachnoid hemorrhage]], often from a ruptured aneurysm.',
            'Infection of these coverings is [[cond.meningitis|meningitis]].',
          ],
        },
        {
          title: 'Cerebrospinal fluid and a closed box',
          body: [
            'Cerebrospinal fluid is made by the choroid plexus in the [[anat.ventricles-and-csf|ventricles]], flows through them and out around the brain and cord, and is absorbed back into the venous blood. About 150 mL is present at any time and it is replaced several times a day.',
            'It cushions the brain and can be sampled by [[proc.lumbar-puncture|lumbar puncture]]. If its flow or absorption is blocked, the ventricles enlarge: [[cond.hydrocephalus|hydrocephalus]].',
            'The adult skull cannot expand. Brain, blood and fluid share a fixed volume, so extra volume from swelling, bleeding or fluid raises [[phys.intracranial-pressure|intracranial pressure]] (the Monro–Kellie doctrine).',
          ],
        },
      ],
      activity: {
        id: 'tool.stroke-localization-lab',
        prompt: 'In explore mode tap the anterior, middle and posterior cerebral artery territories. Which one explains weakness of the face and arm with loss of speech?',
      },
      checks: [
        check(`${FOUNDATIONS}.blood-supply-meninges-csf`, 1, 'Blood supply and coverings', 'recall', 1,
          'In which order do the meninges lie, from the skull inward?',
          ['Pia, arachnoid, dura', 'Dura, arachnoid, pia', 'Arachnoid, dura, pia', 'Dura, pia, arachnoid'],
          1,
          'Dura mater lies against the skull, arachnoid mater beneath it, and pia mater on the surface of the brain.',
          ['anat.meninges'], [OPENSTAX]),
        check(`${FOUNDATIONS}.blood-supply-meninges-csf`, 2, 'Blood supply and coverings', 'interpretation', 2,
          'A sudden blockage of the left middle cerebral artery is most likely to cause which pattern?',
          ['Loss of vision in both eyes only', 'Left leg weakness only', 'Unsteady gait with normal speech and strength', 'Right face and arm weakness with difficulty speaking'],
          3,
          'The left middle cerebral artery supplies the face and arm motor areas and, in most people, the language areas, so the deficit is right-sided weakness with aphasia.',
          ['anat.cerebral-circulation', 'cond.ischemic-stroke', 'find.aphasia'], [OPENSTAX]),
        check(`${FOUNDATIONS}.blood-supply-meninges-csf`, 3, 'Blood supply and coverings', 'interpretation', 2,
          'Why does a growing blood clot inside the adult skull raise intracranial pressure?',
          ['The skull is a fixed volume shared by brain, blood and cerebrospinal fluid', 'Blood is heavier than brain tissue', 'The clot increases cerebrospinal fluid production', 'The meninges contract around the clot'],
          0,
          'The Monro–Kellie doctrine: within a rigid skull, added volume must displace blood or fluid, and once that reserve is used pressure rises steeply.',
          ['phys.intracranial-pressure', 'cond.raised-intracranial-pressure'], [OPENSTAX]),
      ],
      summary: [
        'Carotids supply the front, vertebral and basilar arteries the back; each cerebral artery has a territory with typical deficits.',
        'Dura, arachnoid, pia; epidural, subdural and subarachnoid bleeding differ by space and source.',
        'Cerebrospinal fluid cushions the brain; in a closed skull any added volume raises pressure.',
      ],
    },
  ],
};

// ─── Course 2: Assessing the neurological patient ────────────────────────────
const assessment: ModuleCourse = {
  id: ASSESSMENT,
  system: 'nervous',
  title: 'Assessing the neurological patient',
  summary:
    'A practical order for examining the nervous system: level of consciousness, pupils and cranial nerves, limbs, stroke scales, red flags, and how to record and hand over what you found so that change is noticed.',
  audience:
    'Students and clinicians of every role who examine patients. Assumes the Foundations course or equivalent anatomy.',
  level: 'core',
  prerequisites: [FOUNDATIONS],
  sources: [OPENSTAX, KANDEL, GCS, AIS],
  review: 'draft',
  lessons: [
    // 1 ─ consciousness and GCS
    {
      id: `${ASSESSMENT}.consciousness-and-gcs`,
      title: 'Level of consciousness and the Glasgow Coma Scale',
      objectives: [
        'Explain the difference between arousal and awareness.',
        'Score the eye, verbal and motor components of the Glasgow Coma Scale.',
        'Explain why the components and the trend matter more than a single total.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Awake and aware',
          body: [
            'Consciousness has two parts. Arousal (being awake) depends on a network in the upper [[anat.brainstem|brainstem]] and [[anat.thalamus|thalamus]]; awareness (content) depends on the [[anat.cerebral-cortex|cortex]]. See [[phys.consciousness-and-arousal|consciousness and arousal]].',
            'To lose consciousness, a problem must affect the brainstem arousal network or both hemispheres. That is why a one-sided stroke usually leaves a patient awake, while low glucose, low oxygen, drugs or raised pressure can cause [[find.coma|coma]].',
            'Any new change in alertness, attention or thinking is [[find.altered-mental-status|altered mental status]] and needs a cause.',
          ],
        },
        {
          title: 'The scale',
          body: [
            'The [[proc.glasgow-coma-scale|Glasgow Coma Scale]] records the best response in three areas. Check first for anything that prevents a response: swollen eyes, a breathing tube, deafness, a language barrier, a paralyzed limb.',
            'Eye opening, 4 to 1: spontaneous; to sound; to pressure; none.',
            'Verbal, 5 to 1: oriented; confused conversation; words only; sounds only; none.',
            'Motor, 6 to 1: obeys commands; localizes (moves a hand to the stimulus); normal flexion (pulls away); abnormal flexion; extension; none. The last two patterns are described under [[find.abnormal-posturing|abnormal posturing]].',
            'Totals run from 3 to 15. A component that cannot be tested is recorded as not testable, not as 1.',
          ],
        },
        {
          title: 'Using the score well',
          body: [
            'Say and write the components, for example "E3 V4 M6", not only "13". Two patients with the same total can be very different, and the motor score carries the most information about severity.',
            'Stimulate in a standard way: voice first, then pressure on a fingertip, then the trapezius muscle or the notch above the eye. Score the best response of the better arm.',
            'A falling score is an emergency even when the number is still high. A drop of two or more points, or any drop in the motor score, should be escalated at once.',
            'A total of 8 or less is widely used as a marker of coma and of an airway that may not be protected, but the decision to secure an airway rests on the whole patient, not the number.',
          ],
        },
        {
          title: 'Before blaming the brain',
          body: [
            'Check and correct what is quick to fix: airway, breathing and oxygen, circulation, and a fingerstick [[lab.glucose|glucose]]. [[cond.hypoglycemia|Hypoglycemia]] can imitate almost any neurological picture.',
            'The scale was designed for head injury and describes responsiveness. It does not replace [[proc.pupil-assessment|pupil checks]], limb examination or a search for the cause.',
          ],
        },
      ],
      activity: {
        id: 'tool.gcs-pupil-trainer',
        prompt: 'Score five patients. Each time, say the three components aloud before you look at the total, then compare with the answer and read why.',
      },
      checks: [
        check(`${ASSESSMENT}.consciousness-and-gcs`, 1, 'Level of consciousness', 'interpretation', 1,
          'A patient opens her eyes when you speak, answers in confused sentences and obeys commands. What is her Glasgow Coma Scale score?',
          ['E2 V4 M6 = 12', 'E3 V3 M6 = 12', 'E3 V4 M6 = 13', 'E4 V4 M5 = 13'],
          2,
          'Eyes to sound is 3, confused conversation is 4 and obeying commands is 6, giving 13. Reporting the components shows where the points were lost.',
          ['proc.glasgow-coma-scale', 'tool.gcs-pupil-trainer'], [GCS]),
        check(`${ASSESSMENT}.consciousness-and-gcs`, 2, 'Level of consciousness', 'recall', 1,
          'Which motor response scores 5 on the Glasgow Coma Scale?',
          ['Obeying commands', 'Localizing: moving a hand toward the stimulus', 'Pulling the limb away (normal flexion)', 'Extending the arms'],
          1,
          'Localizing scores 5. Obeying commands is 6, normal flexion is 4 and extension is 2.',
          ['proc.glasgow-coma-scale'], [GCS]),
        check(`${ASSESSMENT}.consciousness-and-gcs`, 3, 'Level of consciousness', 'safety', 2,
          'A head-injured patient was E4 V5 M6 an hour ago and is now E3 V4 M5. What is the right response?',
          ['Recheck in four hours because the total is still above 8', 'Record it and wait for the next routine observation', 'Assume the patient is tired and let them sleep', 'Escalate now: the score has fallen by three points, including the motor component'],
          3,
          'The trend matters more than the absolute number. A fall of two or more points, or any motor fall, can signal an expanding bleed or rising pressure and needs immediate review.',
          ['proc.glasgow-coma-scale', 'cond.traumatic-brain-injury', 'cond.raised-intracranial-pressure'], [GCS]),
      ],
      summary: [
        'Arousal needs the brainstem; awareness needs the cortex.',
        'Score eyes (4), verbal (5) and motor (6) separately and report the components.',
        'A falling score is the alarm. Check glucose and oxygen before blaming the brain.',
      ],
    },
    // 2 ─ pupils and cranial nerves
    {
      id: `${ASSESSMENT}.pupils-and-cranial-nerves`,
      title: 'Pupils and the cranial nerves',
      objectives: [
        'Assess pupil size, equality and reaction to light, and describe the pathway being tested.',
        'Recognize pupil patterns that suggest drugs, brainstem compression or a local eye cause.',
        'Carry out a short screen of the cranial nerves.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'The light reflex',
          body: [
            'Light in one eye travels along the optic nerve (cranial nerve II) to the midbrain. The midbrain answers through both oculomotor nerves (cranial nerve III), whose parasympathetic fibers constrict both pupils.',
            'So a light in either eye should constrict both pupils briskly and equally. [[proc.pupil-assessment|Pupil assessment]] records size in millimeters, shape, equality and reaction, each side.',
            'Pupils widen through sympathetic fibers and narrow through parasympathetic ones ([[phys.autonomic-control|autonomic control]]).',
          ],
        },
        {
          title: 'Patterns to recognize',
          body: [
            'One pupil large and unreactive in a patient with a reduced level of consciousness: assume compression of the oculomotor nerve by a shifting brain ([[cond.brain-herniation|herniation]]) until proved otherwise. This is a time-critical finding.',
            'Both pupils very small: opioids are a common cause; a bleed in the pons can also do this.',
            'Both pupils large: stimulant or anticholinergic drugs, or severe brain injury if they are also fixed.',
            'A small difference in size with normal reactions in a well patient can be normal, and eye drops, surgery or an old injury change a pupil. Ask, and read the pupil together with the conscious level. See [[find.pupil-abnormalities|abnormal pupils]].',
          ],
        },
        {
          title: 'A short cranial nerve screen',
          body: [
            'The twelve [[anat.cranial-nerves|cranial nerves]] can be screened in about two minutes; the full method is in [[proc.cranial-nerve-examination|cranial nerve examination]].',
            'Vision and eye movements: visual fields by confrontation, then follow a finger in an H shape and ask about double vision (II, III, IV, VI).',
            'Face: light touch on forehead, cheek and jaw (V); raise the eyebrows, close the eyes tightly, show the teeth (VII).',
            'Hearing (VIII); "say ah" and watch the palate, listen to the voice and ask about swallowing (IX, X); shrug the shoulders (XI); stick out the tongue (XII).',
          ],
        },
        {
          title: 'The forehead rule',
          body: [
            'The upper face receives commands from both sides of the brain; the lower face only from the opposite side.',
            'So a stroke in one hemisphere causes [[find.facial-droop|facial droop]] of the lower face with the forehead spared, while a facial nerve lesion such as [[cond.bells-palsy|Bell\'s palsy]] weakens the whole half of the face, forehead included.',
            'The rule is useful but not absolute, and a brainstem stroke can break it. New facial weakness is treated as a possible stroke until assessed.',
          ],
        },
      ],
      activity: {
        id: 'tool.gcs-pupil-trainer',
        prompt: 'Work through the pupil exercises. For each pair, state size, equality and reaction, then decide whether the pattern points to drugs, compression or a local eye cause.',
      },
      checks: [
        check(`${ASSESSMENT}.pupils-and-cranial-nerves`, 1, 'Pupils and cranial nerves', 'recall', 1,
          'Which cranial nerve carries the fibers that constrict the pupil?',
          ['Oculomotor (III)', 'Optic (II)', 'Trigeminal (V)', 'Facial (VII)'],
          0,
          'The optic nerve carries the light signal in; the oculomotor nerve carries the parasympathetic fibers that constrict the pupil.',
          ['anat.cranial-nerves', 'proc.pupil-assessment'], [OPENSTAX]),
        check(`${ASSESSMENT}.pupils-and-cranial-nerves`, 2, 'Pupils and cranial nerves', 'safety', 2,
          'After a head injury a drowsy patient has a right pupil that is large and does not react, and a normal left pupil. What does this most urgently suggest?',
          ['Opioid overdose', 'A normal variant', 'Compression of the right oculomotor nerve by a shifting brain', 'Bell\'s palsy'],
          2,
          'A new, large, unreactive pupil with a reduced conscious level suggests the oculomotor nerve is being compressed by herniating brain. Opioids give two small pupils.',
          ['find.pupil-abnormalities', 'cond.brain-herniation', 'cond.epidural-hematoma'], [OPENSTAX, KANDEL]),
        check(`${ASSESSMENT}.pupils-and-cranial-nerves`, 3, 'Pupils and cranial nerves', 'interpretation', 2,
          'A patient cannot close the left eye, cannot wrinkle the left forehead and the left corner of the mouth droops. Limbs and speech are normal. Which is the most likely site?',
          ['The right cerebral hemisphere', 'The cerebellum', 'The left trigeminal nerve', 'The left facial nerve'],
          3,
          'Weakness of the whole half of the face including the forehead indicates a facial nerve (lower motor neuron) lesion on that side. A hemisphere stroke usually spares the forehead.',
          ['find.facial-droop', 'cond.bells-palsy', 'proc.cranial-nerve-examination'], [OPENSTAX]),
      ],
      summary: [
        'Light in through the optic nerve, constriction out through both oculomotor nerves.',
        'One large fixed pupil with a falling conscious level is an emergency.',
        'Forehead spared suggests a brain cause; forehead weak suggests the facial nerve.',
      ],
    },
    // 3 ─ limbs
    {
      id: `${ASSESSMENT}.limbs-and-coordination`,
      title: 'Strength, sensation, coordination and reflexes',
      objectives: [
        'Examine the limbs in a fixed order: look, tone, power, reflexes, sensation, coordination.',
        'Grade muscle power and describe pronator drift.',
        'Use the pattern of findings to place a lesion in the brain, cord, root or nerve.',
      ],
      minutes: 14,
      sections: [
        {
          title: 'A fixed order',
          body: [
            'The [[proc.neurological-examination|neurological examination]] of the limbs follows the same order every time, so nothing is missed: inspection, tone, power, reflexes, sensation, coordination and, if safe, walking.',
            'Look first: wasting, twitching, an abnormal posture, a limb that is not being used. Then move each limb passively to feel tone: floppy, normal, or stiff.',
            'Always compare right with left. The patient is their own control.',
          ],
        },
        {
          title: 'Power',
          body: [
            'Power is commonly graded 0 to 5: 0 no contraction; 1 a flicker; 2 movement with gravity removed; 3 movement against gravity only; 4 against some resistance; 5 normal.',
            'Pronator drift is a sensitive screen for mild weakness from a brain lesion. The patient holds both arms out, palms up, eyes closed; the weak arm turns inward and drifts down.',
            'One-sided weakness of face, arm and leg is [[find.hemiparesis|hemiparesis]] and points to the opposite side of the brain. Weakness of both legs points to the [[anat.spinal-cord|cord]] or the nerves.',
          ],
        },
        {
          title: 'Reflexes and sensation',
          body: [
            'The tendon reflexes test a short loop through particular roots ([[phys.spinal-reflexes|spinal reflexes]]). Brisk reflexes with stiffness suggest an upper motor neuron lesion; absent reflexes with floppiness suggest a lower motor neuron lesion ([[phys.motor-pathways|motor pathways]]).',
            'Stroking the sole normally curls the big toe down. An upgoing toe in an adult is an upper motor neuron sign.',
            'Test light touch and a sharp sensation, and joint position in the toes and fingers. Map any loss against [[anat.dermatomes-and-myotomes|dermatomes]]: a clear upper edge on the trunk is a "sensory level" and points to the cord.',
            'Loss in both feet and then hands, in a glove-and-stocking pattern, points to [[cond.peripheral-neuropathy|peripheral neuropathy]].',
          ],
        },
        {
          title: 'Coordination and gait',
          body: [
            'Finger-to-nose and heel-to-shin test the [[anat.cerebellum|cerebellum]]. Overshooting, a tremor that worsens near the target, or a wide-based walk is [[find.ataxia|ataxia]].',
            'Weakness alone can make these tests look clumsy, so test power first.',
            'Leg weakness with loss of bladder or bowel control, or numbness around the anus and genitals, suggests cord or [[cond.cauda-equina-syndrome|cauda equina]] compression and is an emergency.',
          ],
        },
      ],
      activity: {
        id: 'tool.dermatome-reflex-lab',
        prompt: 'In lesion mode set a cord lesion in the mid chest and then a single L5 root lesion. Compare the pattern of weakness, sensory loss and reflexes each produces.',
      },
      checks: [
        check(`${ASSESSMENT}.limbs-and-coordination`, 1, 'Limb examination', 'recall', 1,
          'A patient can lift the arm off the bed against gravity but cannot hold it against any resistance. What power grade is this?',
          ['2', '3', '4', '5'],
          1,
          'Grade 3 is movement against gravity but not against resistance. Grade 4 holds against some resistance and grade 2 moves only with gravity removed.',
          ['proc.neurological-examination'], [OPENSTAX]),
        check(`${ASSESSMENT}.limbs-and-coordination`, 2, 'Limb examination', 'interpretation', 2,
          'Both legs are weak, sensation is lost below the level of the navel, and the patient cannot pass urine. Where is the lesion most likely to be?',
          ['The right cerebral hemisphere', 'The cerebellum', 'A single peripheral nerve', 'The spinal cord'],
          3,
          'Weakness of both legs with a sensory level on the trunk and bladder failure points to the spinal cord. A hemisphere lesion would affect one side of the body.',
          ['anat.spinal-cord', 'anat.dermatomes-and-myotomes', 'cond.spinal-cord-injury'], [OPENSTAX]),
        check(`${ASSESSMENT}.limbs-and-coordination`, 3, 'Limb examination', 'interpretation', 2,
          'With eyes closed and arms held out palms up, a patient\'s right arm slowly turns inward and sinks. What does this suggest?',
          ['Mild right-sided weakness from a lesion in the left side of the brain', 'A cerebellar lesion on the left', 'Loss of the right biceps reflex arc only', 'A normal finding in older adults'],
          0,
          'Pronator drift is a sensitive sign of mild upper motor neuron weakness; the drifting arm is opposite the affected hemisphere.',
          ['find.hemiparesis', 'proc.neurological-examination'], [OPENSTAX, KANDEL]),
      ],
      summary: [
        'Look, tone, power, reflexes, sensation, coordination, gait: the same order every time, comparing sides.',
        'One side of the body suggests the brain; both legs with a sensory level suggests the cord; glove-and-stocking suggests nerves.',
        'Leg weakness with bladder or saddle symptoms is an emergency.',
      ],
    },
    // 4 ─ stroke scales
    {
      id: `${ASSESSMENT}.stroke-scales`,
      title: 'Prehospital stroke scales and the NIH Stroke Scale',
      objectives: [
        'Use a prehospital stroke screen and say what a positive result means.',
        'Record the time last known well and explain why it is not the time of discovery.',
        'Describe what the NIH Stroke Scale measures and its limits.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Why a screen',
          body: [
            'Treatments for [[cond.ischemic-stroke|ischemic stroke]] work better the sooner they are given. A quick, repeatable screen lets the first person on scene recognize a possible stroke and start the system moving.',
            'Screens are built to be fast, not perfect. A positive screen means "treat as stroke and move"; a negative screen does not rule a stroke out.',
          ],
        },
        {
          title: 'The prehospital screens',
          body: [
            'The [[proc.stroke-scales|prehospital stroke scales]] test the same three things. Face: ask for a smile and look for [[find.facial-droop|one side that does not move]]. Arms: both held out for ten seconds; one drifts or falls ([[find.hemiparesis|weakness]]). Speech: a simple sentence repeated; slurred ([[find.dysarthria|dysarthria]]), wrong words or none ([[find.aphasia|aphasia]]).',
            'The Cincinnati scale uses these three signs; any one new abnormality is a positive screen. FAST adds T for time. BE-FAST adds Balance and Eyes to catch strokes at the back of the brain, which can present with [[find.vertigo|vertigo]], [[find.ataxia|unsteadiness]] or visual loss.',
            'Some services add a severity scale to estimate whether a large artery is blocked. Which scale is used, and what it triggers, is set locally.',
          ],
        },
        {
          title: 'Three things to do with a positive screen',
          body: [
            'Check [[lab.glucose|glucose]]. [[cond.hypoglycemia|Low glucose]] is a common and quickly reversible mimic.',
            'Establish the time last known well: the last moment someone can confirm the patient was normal. For a patient found on waking, that is when they went to bed, not when they were found.',
            'Tell the receiving hospital early (pre-alert), bring a witness or their phone number, and bring the medicine list, especially any anticoagulant.',
          ],
        },
        {
          title: 'The NIH Stroke Scale',
          body: [
            'In hospital the [[proc.nihss|NIH Stroke Scale]] turns a structured examination into a number from 0 to 42; higher means a more severe deficit. It covers consciousness, gaze, visual fields, face, arms, legs, coordination, sensation, language, speech clarity and neglect.',
            'It gives teams a shared language, tracks change, and informs decisions about [[proc.stroke-thrombolysis|thrombolysis]] and [[proc.mechanical-thrombectomy|thrombectomy]] together with imaging.',
            'It weights left-hemisphere (language) deficits more than right, and it can score low in a disabling stroke of the brainstem or cerebellum. A low score is not the same as a minor stroke.',
            'Scoring needs training; score what the patient does, not what you think they could do.',
          ],
        },
      ],
      activity: {
        id: 'proc.stroke-scales',
        prompt: 'Open the stroke scales page and compare FAST, BE-FAST and Cincinnati. Which strokes would the three-item screens be most likely to miss?',
      },
      checks: [
        check(`${ASSESSMENT}.stroke-scales`, 1, 'Stroke scales', 'recall', 1,
          'Which three signs make up the Cincinnati Prehospital Stroke Scale?',
          ['Pupil size, grip strength and headache', 'Balance, eyes and time', 'Facial droop, arm drift and abnormal speech', 'Eye opening, verbal response and motor response'],
          2,
          'Cincinnati tests facial droop, arm drift and speech. Eye, verbal and motor responses belong to the Glasgow Coma Scale.',
          ['proc.stroke-scales'], [AIS]),
        check(`${ASSESSMENT}.stroke-scales`, 2, 'Stroke scales', 'decision', 2,
          'A man went to bed well at 23:00 and was found by his wife at 06:30 with right-sided weakness. What is his time last known well?',
          ['06:30, when he was found', '23:00, when he was last seen normal', 'The midpoint, about 02:45', 'It cannot be recorded'],
          1,
          'Last known well is the last time the patient was confirmed normal, not the time of discovery. Treatment decisions are based on it, sometimes refined by imaging.',
          ['proc.stroke-scales', 'cond.ischemic-stroke', 'proc.stroke-thrombolysis'], [AIS]),
        check(`${ASSESSMENT}.stroke-scales`, 3, 'Stroke scales', 'safety', 2,
          'A patient with sudden severe vertigo, vomiting and inability to walk has a normal face, arm and speech screen. What is the safest conclusion?',
          ['Stroke is excluded', 'The symptoms must be from the inner ear', 'The patient can be left at home', 'A stroke at the back of the brain is still possible and needs assessment'],
          3,
          'Three-item screens miss many posterior circulation strokes, which is why BE-FAST adds balance and eyes. A negative screen does not rule out stroke.',
          ['proc.stroke-scales', 'find.vertigo', 'find.ataxia'], [AIS]),
      ],
      summary: [
        'Face, arm, speech: any one new abnormality is a positive screen; balance and eyes catch posterior strokes.',
        'Check glucose, fix the time last known well, pre-alert.',
        'The NIH Stroke Scale (0 to 42) measures severity but under-scores posterior strokes.',
      ],
    },
    // 5 ─ red flags
    {
      id: `${ASSESSMENT}.red-flags`,
      title: 'Red flags in headache, weakness and confusion',
      objectives: [
        'List the features of a headache that require urgent assessment.',
        'Recognize patterns of weakness that threaten breathing, the cord or the brain.',
        'Separate acute confusion from long-standing memory loss and name the first checks.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'What a red flag is',
          body: [
            'Most headaches, dizzy spells and episodes of forgetfulness are not dangerous. A red flag is a feature that makes a serious cause likely enough that the patient needs urgent assessment rather than reassurance.',
            'Red flags do not make a diagnosis. They decide how fast and how far to investigate.',
          ],
        },
        {
          title: 'Headache',
          body: [
            'Sudden and severe, reaching its peak within about a minute ("thunderclap"): think [[cond.subarachnoid-hemorrhage|subarachnoid hemorrhage]].',
            'With fever and [[find.neck-stiffness|neck stiffness]], a rash or confusion: think [[cond.meningitis|meningitis]] or [[cond.encephalitis|encephalitis]].',
            'With a new neurological deficit, a seizure, or a change in personality or alertness.',
            'Worse lying down, on coughing or straining, or with morning vomiting: possible [[cond.raised-intracranial-pressure|raised intracranial pressure]], for example from a [[cond.brain-tumor|tumor]].',
            'After a head injury, especially on an anticoagulant; a new headache after about age 50; in pregnancy or soon after delivery; or with a weakened immune system or cancer. The full list is under [[find.headache|headache and its red flags]].',
          ],
        },
        {
          title: 'Weakness',
          body: [
            'Sudden one-sided weakness, facial droop or speech change: stroke until proved otherwise ([[proc.stroke-scales|screen]], glucose, time last known well).',
            'Both legs, with back pain, a sensory level, or bladder or bowel change: cord or [[cond.cauda-equina-syndrome|cauda equina]] compression.',
            'Weakness climbing from the legs over days with lost reflexes: [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]], which can reach the breathing muscles.',
            'Any weakness with trouble swallowing, a weak cough or shortness of breath is urgent whatever the cause.',
          ],
        },
        {
          title: 'Confusion',
          body: [
            'Confusion that began over hours or days, fluctuates and impairs attention is [[find.delirium|delirium]]. It is a sign of acute illness, often outside the brain: infection, drugs, low oxygen, low or high [[lab.glucose|glucose]], abnormal [[lab.sodium|sodium]], pain, urine retention.',
            '[[cond.dementia|Dementia]] develops over months to years with preserved alertness. A person with dementia who suddenly worsens has delirium until proved otherwise.',
            'Confusion with fever, headache, a seizure, a head injury, a focal deficit or a falling [[proc.glasgow-coma-scale|Glasgow Coma Scale]] score needs urgent assessment.',
            'Ask the family or carers what is normal for this person. A baseline is the most useful single piece of history.',
          ],
        },
      ],
      activity: {
        id: 'find.headache',
        prompt: 'Open the headache page. For each red flag, name the serious condition it is meant to catch.',
      },
      checks: [
        check(`${ASSESSMENT}.red-flags`, 1, 'Red flags', 'safety', 1,
          'Which headache feature most strongly suggests a subarachnoid hemorrhage?',
          ['A band-like ache at the end of a working day', 'A one-sided throbbing headache like the patient\'s usual ones', 'A headache that improves with rest', 'A severe headache reaching its peak within about a minute'],
          3,
          'A thunderclap onset is the classic red flag for subarachnoid hemorrhage and needs same-day assessment even if the patient then looks well.',
          ['find.headache', 'cond.subarachnoid-hemorrhage'], [ICHD]),
        check(`${ASSESSMENT}.red-flags`, 2, 'Red flags', 'interpretation', 2,
          'An 82-year-old with mild memory problems for two years becomes drowsy, inattentive and muddled over 24 hours. What is the best description?',
          ['Delirium on top of dementia, needing a search for an acute cause', 'Expected progression of dementia', 'A normal effect of being in hospital', 'Depression'],
          0,
          'An acute, fluctuating change with poor attention is delirium. Dementia changes over months, so a sudden worsening points to a new illness, drug or metabolic problem.',
          ['find.delirium', 'cond.dementia', 'find.altered-mental-status'], [OPENSTAX]),
        check(`${ASSESSMENT}.red-flags`, 3, 'Red flags', 'safety', 2,
          'A patient has severe low back pain, new difficulty passing urine and numbness around the anus. What should happen?',
          ['Advice to rest and return in two weeks', 'Routine physiotherapy referral', 'Emergency assessment for cauda equina compression', 'A stroke pre-alert'],
          2,
          'Bladder dysfunction and saddle numbness with back pain suggest cauda equina syndrome, where delay risks permanent loss of bladder, bowel and sexual function.',
          ['cond.cauda-equina-syndrome', 'proc.mri-brain'], [OPENSTAX]),
      ],
      summary: [
        'Headache: thunderclap, fever with stiff neck, new deficit, worse lying or straining, trauma, new after 50, pregnancy, immune suppression.',
        'Weakness: sudden and one-sided, both legs with bladder change, ascending, or with breathing or swallowing trouble.',
        'Confusion: acute and fluctuating is delirium; find the cause and get a baseline.',
      ],
    },
    // 6 ─ documentation and handover
    {
      id: `${ASSESSMENT}.documentation-and-handover`,
      title: 'Documenting and handing over a neurological assessment',
      objectives: [
        'Record a neurological assessment so that another clinician can detect change.',
        'Give a structured neurological handover with the time-critical facts first.',
        'Know which changes in serial observations require immediate escalation.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'The point of writing it down',
          body: [
            'A neurological assessment is most useful as a series. The second examiner can only tell that a patient is worse if the first recorded exactly what they found and when.',
            'Describe what you saw, in plain words. "Opens eyes to voice, says single words, pulls hand away from fingertip pressure" is better than "drowsy" or "responsive".',
          ],
        },
        {
          title: 'The minimum set',
          body: [
            'Time of the assessment, and for sudden symptoms the time of onset or time last known well, with who confirmed it.',
            '[[proc.glasgow-coma-scale|Glasgow Coma Scale]] by component (E, V, M), with anything that prevented testing.',
            '[[proc.pupil-assessment|Pupils]]: size in millimeters and reaction, right and left.',
            'Limb movement and power for each of the four limbs, and face and speech. If a stroke scale was used, the items that were abnormal ([[proc.stroke-scales|prehospital scales]], [[proc.nihss|NIH Stroke Scale]]).',
            'Vital signs and fingerstick [[lab.glucose|glucose]]; any seizure activity with its duration and description; baseline function; anticoagulant or antiplatelet medicines; and for trauma, the mechanism and whether [[proc.spinal-motion-restriction|spinal motion restriction]] is in place.',
          ],
        },
        {
          title: 'Handing over',
          body: [
            'Use the structure your service teaches (many use Situation, Background, Assessment, Recommendation). Lead with the time-critical line: "possible stroke, last known well 14:10, on an anticoagulant".',
            'State what has changed since you first saw the patient and what you have done. Say what you could not assess and why.',
            'Hand over the witness: a name and phone number for the person who saw the onset can decide whether a treatment is possible.',
          ],
        },
        {
          title: 'Serial observations and escalation',
          body: [
            'Repeat the same assessment the same way at the interval ordered, and compare with the previous entry, ideally examined together at shift change.',
            'Escalate at once for: a fall of two or more points in the Glasgow Coma Scale or any fall in the motor score; a new unequal or unreactive pupil ([[find.pupil-abnormalities|abnormal pupils]]); new limb weakness; a seizure; a new severe headache or repeated vomiting.',
            'A slowing pulse with rising blood pressure and irregular breathing ([[find.cushing-triad|Cushing\'s triad]]) is a late sign of [[cond.raised-intracranial-pressure|raised intracranial pressure]]; do not wait for it.',
            'Do not let a patient "sleep it off" without checking that they can be roused to their previous level.',
          ],
        },
      ],
      activity: {
        id: 'tool.gcs-pupil-trainer',
        prompt: 'Pick one patient in the trainer and write a four-line handover: time and situation, GCS by component, pupils, what changed. Read it aloud in under 30 seconds.',
      },
      checks: [
        check(`${ASSESSMENT}.documentation-and-handover`, 1, 'Documentation and handover', 'decision', 1,
          'Which entry best allows the next clinician to detect a change?',
          ['"Neuro obs stable"', '"E3 V4 M6, pupils 3 mm equal and reactive, right arm drifts, 10:40"', '"GCS 13"', '"Drowsy but rousable"'],
          1,
          'Components, pupil sizes, a specific limb finding and a time can be compared directly with the next assessment. Totals and words such as "stable" hide change.',
          ['proc.glasgow-coma-scale', 'proc.pupil-assessment'], [GCS]),
        check(`${ASSESSMENT}.documentation-and-handover`, 2, 'Documentation and handover', 'decision', 2,
          'When handing over a patient with a suspected stroke, which fact should come first?',
          ['The patient\'s occupation', 'The cholesterol result from last year', 'The time last known well and any anticoagulant use', 'The family history of migraine'],
          2,
          'Eligibility for time-limited stroke treatments depends on the time last known well and on bleeding risk, so these lead the handover.',
          ['cond.ischemic-stroke', 'proc.stroke-thrombolysis', 'proc.stroke-scales'], [AIS]),
        check(`${ASSESSMENT}.documentation-and-handover`, 3, 'Documentation and handover', 'safety', 2,
          'Which change on serial observations after a head injury needs immediate escalation?',
          ['A motor score that falls from obeying commands to localizing', 'A pulse that changes from 78 to 82 per minute', 'A patient who asks for a drink', 'Pupils that remain 3 mm and reactive'],
          0,
          'Any fall in the motor component is a significant deterioration and may signal an expanding hematoma or rising pressure.',
          ['proc.glasgow-coma-scale', 'cond.traumatic-brain-injury', 'cond.subdural-hematoma'], [GCS]),
      ],
      summary: [
        'Record what you saw, with the time: GCS by component, pupils in millimeters, each limb, glucose.',
        'Lead a handover with the time-critical facts and hand over the witness.',
        'Escalate a falling GCS, a new pupil change, new weakness or a seizure without waiting for late signs.',
      ],
    },
  ],
};

// ─── Course 3: Common neurological conditions ────────────────────────────────
const common: ModuleCourse = {
  id: COMMON,
  system: 'nervous',
  title: 'Common neurological conditions',
  summary:
    'The neurological conditions most learners will meet: stroke and transient ischemic attack, seizures, headache disorders, nerve disease, and the long-term conditions of movement, memory and myelin. Each lesson covers what happens, how it presents and the reasoning behind care.',
  audience:
    'Students and clinicians of every role. Assumes the Foundations and Assessment courses; treatment is described as an approach, not a protocol.',
  level: 'core',
  prerequisites: [FOUNDATIONS, ASSESSMENT],
  sources: [OPENSTAX, KANDEL, AIS, PREVENTION, ILAE, ILAE_STATUS, ICHD, MS],
  review: 'draft',
  lessons: [
    // 1 ─ stroke and TIA
    {
      id: `${COMMON}.stroke-and-tia`,
      title: 'Ischemic stroke and transient ischemic attack',
      objectives: [
        'Explain how an ischemic stroke injures the brain and why time matters.',
        'Distinguish a transient ischemic attack from a stroke and explain why it is urgent.',
        'Outline the reasoning behind reperfusion treatment and secondary prevention.',
      ],
      minutes: 14,
      sections: [
        {
          title: 'A blocked artery',
          body: [
            'In an [[cond.ischemic-stroke|ischemic stroke]] an artery to part of the brain is blocked, most often by a clot that formed on diseased artery wall or travelled from the heart, for example in [[atrial-fibrillation|atrial fibrillation]].',
            'The tissue at the center of the territory dies quickly. Around it is tissue that has stopped working but is still alive, kept going by neighboring vessels. Restoring flow can save it; that is why "time is brain".',
            'The deficits match the artery ([[anat.cerebral-circulation|cerebral arteries]]): commonly sudden [[find.hemiparesis|one-sided weakness]], [[find.facial-droop|facial droop]], [[find.aphasia|aphasia]] or [[find.dysarthria|slurred speech]], visual loss, or [[find.vertigo|vertigo]] and [[find.ataxia|ataxia]] in posterior strokes.',
          ],
        },
        {
          title: 'Transient ischemic attack',
          body: [
            'A [[cond.transient-ischemic-attack|transient ischemic attack]] is a brief episode of the same symptoms caused by a temporary loss of flow, without permanent tissue injury. Most last minutes.',
            'It is a warning. The risk of a stroke is highest in the days that follow, so a suspected attack needs urgent assessment and preventive treatment, not a routine appointment.',
            'While symptoms are present, no one can tell an attack from a stroke at the bedside. Treat ongoing symptoms as a stroke.',
          ],
        },
        {
          title: 'The first hours',
          body: [
            'Recognize ([[proc.stroke-scales|stroke screen]]), check [[lab.glucose|glucose]], fix the time last known well and pre-alert the hospital.',
            'A [[proc.ct-head|CT of the head]] comes first because examination cannot tell a blocked artery from a bleed ([[cond.intracerebral-hemorrhage|intracerebral hemorrhage]]), and the treatments are opposite. Antiplatelet and clot-dissolving drugs are held until bleeding is excluded.',
            '[[proc.stroke-thrombolysis|Intravenous thrombolysis]] dissolves clot in eligible patients within a limited time from onset (commonly quoted as up to 4.5 hours), after a check of bleeding risks.',
            '[[proc.mechanical-thrombectomy|Mechanical thrombectomy]] removes a clot from a large artery through a catheter; selected patients can benefit many hours after onset, guided by imaging. Eligibility rules change as evidence grows; follow the current local pathway.',
          ],
        },
        {
          title: 'After the first day',
          body: [
            'Stroke-unit care prevents complications: a swallow screen before any food or drink ([[find.dysphagia|dysphagia]] causes aspiration), early mobilization, and control of temperature, glucose and blood pressure.',
            'Prevention depends on the cause. In general: an antiplatelet drug such as [[aspirin|aspirin]] for artery disease, an anticoagulant for atrial fibrillation, a statin, blood pressure control, stopping smoking, and surgery or stenting for some tight carotid narrowings.',
            'Rehabilitation starts early. Recovery relies on surviving brain taking over lost functions, which practice drives.',
          ],
        },
      ],
      activity: {
        id: 'tool.stroke-localization-lab',
        prompt: 'In quiz mode, work out the artery territory for three patients from their deficits. For each, say which side of the brain is affected.',
      },
      checks: [
        check(`${COMMON}.stroke-and-tia`, 1, 'Stroke', 'decision', 1,
          'Why is brain imaging done before giving a clot-dissolving or antiplatelet drug in suspected stroke?',
          ['To measure the size of the heart', 'To confirm the patient\'s age', 'Because examination cannot reliably tell a blocked artery from a bleed', 'Because imaging itself dissolves clot'],
          2,
          'Ischemic stroke and intracerebral hemorrhage can look identical at the bedside but need opposite treatments, so bleeding is excluded first.',
          ['proc.ct-head', 'cond.ischemic-stroke', 'cond.intracerebral-hemorrhage'], [AIS]),
        check(`${COMMON}.stroke-and-tia`, 2, 'Stroke', 'safety', 2,
          'A woman had 15 minutes of right arm weakness and lost speech this morning and is now completely normal. What is the right plan?',
          ['Reassure her; nothing needs to be done', 'Urgent assessment, because early stroke risk is high after a transient ischemic attack', 'A routine appointment in three months', 'Thrombolysis now'],
          1,
          'A transient ischemic attack is a warning of stroke, with the highest risk in the following days. Thrombolysis is not given when there is no deficit.',
          ['cond.transient-ischemic-attack', 'cond.ischemic-stroke'], [PREVENTION]),
        check(`${COMMON}.stroke-and-tia`, 3, 'Stroke', 'safety', 2,
          'Why is a swallow screen done before a patient with a stroke eats or drinks?',
          ['Food interferes with CT images', 'Fasting lowers blood pressure', 'Swallowing uses up oxygen', 'Stroke commonly impairs swallowing, and food or fluid can enter the airway'],
          3,
          'Dysphagia is common after stroke and causes aspiration pneumonia, a major preventable complication.',
          ['find.dysphagia', 'cond.ischemic-stroke'], [AIS]),
      ],
      summary: [
        'Ischemic stroke = blocked artery; some tissue can be saved if flow returns quickly.',
        'A transient ischemic attack is a warning that needs urgent assessment.',
        'Image first, reperfuse eligible patients, then prevent complications and the next stroke.',
      ],
    },
    // 2 ─ seizures
    {
      id: `${COMMON}.seizures-and-epilepsy`,
      title: 'Seizures and epilepsy',
      objectives: [
        'Define a seizure and epilepsy, and distinguish focal from generalized onset.',
        'Give safe first aid for a convulsive seizure and say when it becomes an emergency.',
        'List provoking causes to look for and features that separate a seizure from a faint.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'What a seizure is',
          body: [
            'A [[cond.seizure|seizure]] is a brief episode of signs or symptoms caused by abnormal, excessive and synchronized firing of neurons in the brain. In broad terms excitation has overcome inhibition ([[phys.neurotransmitters|neurotransmitters]]).',
            'Seizures are classed by where they start. Focal onset: in one area of one hemisphere, with awareness kept or impaired; the features reflect the area (a jerking hand, a rising feeling in the stomach, a blank stare with fumbling). Generalized onset: both hemispheres from the start, such as tonic-clonic or absence seizures. A focal seizure can spread to become tonic-clonic.',
            'Epilepsy is a lasting tendency to have unprovoked seizures. One seizure, or seizures only when provoked, is not epilepsy.',
          ],
        },
        {
          title: 'Provoked seizures',
          body: [
            'Many seizures are a symptom of something acute. Look for: low [[lab.glucose|glucose]] ([[cond.hypoglycemia|hypoglycemia]]), low [[lab.sodium|sodium]], low oxygen, alcohol or sedative withdrawal, drug toxicity, [[cond.meningitis|infection of the brain or meninges]], [[cond.traumatic-brain-injury|head injury]], [[cond.ischemic-stroke|stroke]], a [[cond.brain-tumor|tumor]] and, in pregnancy, eclampsia.',
            'In a person with known epilepsy, the usual triggers are missed medicine, illness, lack of sleep and alcohol.',
          ],
        },
        {
          title: 'During and after',
          body: [
            'First aid: note the time, protect the head, move hazards away, put nothing in the mouth and do not restrain. When jerking stops, place the person on their side and check breathing.',
            'Most convulsive seizures stop on their own within a few minutes. One lasting five minutes or more, or repeated seizures without recovery between them, is treated as [[cond.status-epilepticus|status epilepticus]]: an emergency in which a [[drug.benzodiazepines|benzodiazepine]] is the usual first drug, given by trained staff.',
            'Afterwards a period of drowsiness and confusion (the postictal state) is expected and should steadily improve. Temporary weakness of one side can follow a focal seizure and imitate a stroke.',
            'A tongue bitten at the side, incontinence and muscle aching support a seizure, but none is proof.',
          ],
        },
        {
          title: 'Seizure or faint, and what follows',
          body: [
            '[[find.syncope|Syncope]] is a brief loss of consciousness from reduced blood flow to the brain. It often has a warning (lightheaded, pale, sweaty), a trigger such as standing or pain, and quick recovery. A few jerks can occur in a faint, so jerking alone does not mean a seizure. A witness account is the key evidence.',
            'After a first seizure, assessment usually includes blood tests, an electrocardiogram, brain imaging ([[proc.mri-brain|MRI]] or CT) and often an [[proc.eeg|EEG]]. A normal EEG does not exclude epilepsy.',
            'Long-term [[drug.antiseizure-medications|antiseizure medication]] is chosen by seizure type and by the person (other illnesses, other drugs, pregnancy plans). Safety advice covers driving (rules differ by place), bathing, heights and water.',
          ],
        },
      ],
      activity: {
        id: 'cond.seizure',
        prompt: 'Open the seizures page and list the provoking causes. Which of them can be found with a fingerstick test in under a minute?',
      },
      checks: [
        check(`${COMMON}.seizures-and-epilepsy`, 1, 'Seizures', 'safety', 1,
          'A person is having a convulsive seizure on the floor. Which action is correct?',
          ['Protect the head, time the seizure and put nothing in the mouth', 'Hold the limbs still', 'Place a spoon between the teeth', 'Give a drink of water'],
          0,
          'Protect from injury and time the seizure. Objects in the mouth and restraint cause injury, and nothing should be given by mouth.',
          ['cond.seizure'], [ILAE]),
        check(`${COMMON}.seizures-and-epilepsy`, 2, 'Seizures', 'decision', 2,
          'A convulsive seizure has continued for six minutes. How should it be regarded?',
          ['As a normal seizure that will stop soon', 'As a faint', 'As a postictal state', 'As status epilepticus needing emergency treatment'],
          3,
          'A convulsive seizure lasting five minutes or more is unlikely to stop by itself and is treated as status epilepticus.',
          ['cond.status-epilepticus', 'drug.benzodiazepines'], [ILAE_STATUS]),
        check(`${COMMON}.seizures-and-epilepsy`, 3, 'Seizures', 'interpretation', 2,
          'After standing in a hot queue a young man felt lightheaded, turned pale, collapsed with a few brief jerks and was fully alert within a minute. What is most likely?',
          ['A generalized tonic-clonic seizure', 'Status epilepticus', 'Syncope with brief jerking', 'A stroke'],
          2,
          'A trigger, a warning with pallor and rapid full recovery point to syncope; brief jerks are common in faints. A tonic-clonic seizure is usually followed by prolonged confusion.',
          ['find.syncope', 'cond.seizure'], [OPENSTAX]),
      ],
      summary: [
        'A seizure is abnormal synchronized firing; epilepsy is a lasting tendency to unprovoked seizures.',
        'Protect, time, nothing in the mouth; five minutes or more is status epilepticus.',
        'Look for a provoking cause, starting with glucose, and get a witness account.',
      ],
    },
    // 3 ─ migraine and headaches
    {
      id: `${COMMON}.migraine-and-headaches`,
      title: 'Migraine and other headaches',
      objectives: [
        'Distinguish primary from secondary headache.',
        'Describe the typical features of migraine, tension-type and cluster headache.',
        'Outline the approach to treatment and the problem of medication overuse.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Primary and secondary',
          body: [
            'A primary headache is the disorder itself: migraine, tension-type headache, cluster headache. A secondary headache is a symptom of something else: bleeding, infection, raised pressure, an inflamed artery, a medicine.',
            'The first task is always to look for [[find.headache|red flags]] that suggest a secondary cause. If there are none and the pattern fits, a primary headache can be diagnosed from the history; scans are not routinely needed.',
            'The brain itself does not feel pain. Headache comes from the [[anat.meninges|meninges]], blood vessels, and nerves of the head and neck ([[phys.pain-pathways|pain pathways]]).',
          ],
        },
        {
          title: 'Migraine',
          body: [
            '[[cond.migraine|Migraine]] is a recurrent, disabling headache disorder. A typical untreated attack lasts 4 to 72 hours, is often one-sided and throbbing, is moderate or severe, and is made worse by routine activity.',
            'It comes with nausea or vomiting, or dislike of light and sound. People want to lie still in a dark room.',
            'About a third of people have aura: fully reversible neurological symptoms, most often spreading zigzag lines or blind patches, sometimes tingling or speech difficulty, building over minutes and usually lasting under an hour.',
            'Aura spreads gradually and is often "positive" (lights, tingling). A [[cond.transient-ischemic-attack|transient ischemic attack]] is sudden and "negative" (loss of vision, strength or feeling). A first or unusual aura is assessed as a possible stroke.',
          ],
        },
        {
          title: 'Tension-type and cluster',
          body: [
            'Tension-type headache is the most common: a pressing band on both sides, mild to moderate, not worsened by activity and without vomiting.',
            'Cluster headache is rare and severe: strictly one-sided pain around the eye lasting 15 minutes to 3 hours, with a red watering eye, a blocked nostril or a drooping lid on that side, and restlessness. Attacks come in bouts over weeks.',
          ],
        },
        {
          title: 'Treatment in outline',
          body: [
            'Acute migraine treatment works best taken early: a simple analgesic or [[drug.nsaids|anti-inflammatory drug]], an anti-nausea drug if needed, and a [[drug.triptans|triptan]] for attacks that do not respond.',
            'Triptans narrow blood vessels and are generally avoided in people with coronary disease, previous stroke or uncontrolled high blood pressure.',
            'Preventive treatment is considered when attacks are frequent or disabling, together with regular sleep, meals and identification of triggers.',
            'Taking acute headache medicines on many days each month can itself cause daily headache (medication-overuse headache). Opioids are poorly suited to migraine for this and other reasons.',
          ],
        },
      ],
      activity: {
        id: 'cond.migraine',
        prompt: 'Open the migraine page and write down the features that separate migraine aura from a transient ischemic attack.',
      },
      checks: [
        check(`${COMMON}.migraine-and-headaches`, 1, 'Headache', 'interpretation', 1,
          'Which description best fits migraine?',
          ['A mild pressing band on both sides, unchanged by walking', 'A one-sided throbbing headache for a day with nausea and dislike of light, worse on moving', 'Pain around one eye for 30 minutes with a watering eye, several times a day', 'A headache that peaks within a minute'],
          1,
          'Migraine is typically one-sided, throbbing, lasts 4 to 72 hours, worsens with activity and comes with nausea or sensitivity to light and sound. The third option describes cluster headache.',
          ['cond.migraine', 'find.headache'], [ICHD]),
        check(`${COMMON}.migraine-and-headaches`, 2, 'Headache', 'interpretation', 2,
          'Which feature favors migraine aura over a transient ischemic attack?',
          ['Sudden loss of vision in one eye, maximal at once', 'Sudden weakness of one arm', 'Symptoms in a patient with atrial fibrillation', 'Shimmering zigzag lines that spread across vision over 20 minutes'],
          3,
          'Aura builds gradually and is typically a positive visual phenomenon; transient ischemic attacks are sudden with loss of function.',
          ['cond.migraine', 'cond.transient-ischemic-attack'], [ICHD]),
        check(`${COMMON}.migraine-and-headaches`, 3, 'Headache', 'safety', 2,
          'In which patient are triptans generally avoided?',
          ['A person with coronary artery disease', 'A person with seasonal allergies', 'A person with a previous ankle fracture', 'A person who also has tension-type headache'],
          0,
          'Triptans constrict blood vessels, so they are generally avoided in coronary disease, previous stroke and uncontrolled hypertension.',
          ['drug.triptans', 'cond.migraine'], [ICHD]),
      ],
      summary: [
        'Exclude red flags first; primary headaches are diagnosed from the pattern.',
        'Migraine: 4 to 72 hours, throbbing, nausea, light and sound sensitivity, sometimes a gradual aura.',
        'Treat early, prevent when frequent, and beware medication-overuse headache.',
      ],
    },
    // 4 ─ neuropathy and Bell's palsy
    {
      id: `${COMMON}.neuropathy-and-bells-palsy`,
      title: 'Peripheral neuropathy and Bell\'s palsy',
      objectives: [
        'Describe the length-dependent pattern of the common neuropathies and its main causes.',
        'Recognize the patterns that need urgent assessment.',
        'Distinguish Bell\'s palsy from a stroke and outline its care.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'When peripheral nerves fail',
          body: [
            '[[cond.peripheral-neuropathy|Peripheral neuropathy]] is damage to [[anat.peripheral-nerves|peripheral nerves]]. Sensory fibers give numbness, tingling, burning pain and unsteadiness; motor fibers give weakness and wasting; autonomic fibers give dizziness on standing, and bladder, bowel or sexual problems.',
            'The most common pattern affects the longest nerves first: both feet, creeping up the shins, then the fingertips ("glove and stocking"). Ankle reflexes are lost early.',
            'One nerve alone (a mononeuropathy) is usually compression, such as the median nerve at the wrist.',
          ],
        },
        {
          title: 'Causes and assessment',
          body: [
            'Diabetes is the leading cause where it is common ([[cond.type-2-diabetes|type 2 diabetes]], [[lab.hba1c|HbA1c]]). Others include alcohol, [[lab.vitamin-b12|vitamin B12]] deficiency, kidney failure, [[cond.hypothyroidism|underactive thyroid]], some chemotherapy and other drugs, and inherited conditions. Often no cause is found.',
            'Numb feet are injured without the person noticing. Daily foot checks, well-fitting shoes and prompt care of any wound prevent ulcers and amputation.',
            'Nerve pain responds poorly to ordinary analgesics. [[drug.gabapentinoids|Gabapentinoids]] and some antidepressants are used, with attention to drowsiness, falls and dependence.',
          ],
        },
        {
          title: 'Neuropathy that cannot wait',
          body: [
            'Weakness that rises from the legs over days with lost reflexes suggests [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]], an immune attack on nerves that often follows an infection. It can paralyze the breathing and swallowing muscles and upset heart rate and blood pressure, so patients are admitted and monitored.',
            'Rapidly worsening weakness, marked asymmetry, or weakness with bladder change does not fit a slow glove-and-stocking neuropathy and needs urgent assessment.',
          ],
        },
        {
          title: 'Bell\'s palsy',
          body: [
            '[[cond.bells-palsy|Bell\'s palsy]] is a sudden weakness of one facial nerve with no other cause found. Over hours to a couple of days one whole side of the face weakens: the forehead will not wrinkle, the eye will not close, the mouth droops. There may be pain behind the ear, altered taste and sounds seeming loud.',
            'Because the forehead is involved, the pattern differs from the usual [[find.facial-droop|stroke]] (see the forehead rule in the assessment course). But any limb weakness, speech or swallowing change, double vision, [[find.vertigo|vertigo]] or a truly sudden onset means stroke assessment.',
            'Care: a short course of corticosteroids started early improves the chance of full recovery; the role of antiviral drugs is less certain. The eye that cannot close must be protected with lubricating drops, ointment and taping at night.',
            'Most people recover over weeks to months. No improvement, a rash in the ear, or gradual onset calls for review to look for another cause.',
          ],
        },
      ],
      activity: {
        id: 'tool.dermatome-reflex-lab',
        prompt: 'Compare a single nerve-root lesion with what you would expect from a glove-and-stocking neuropathy. Which reflexes are lost in each?',
      },
      checks: [
        check(`${COMMON}.neuropathy-and-bells-palsy`, 1, 'Peripheral nerves', 'interpretation', 1,
          'A person with long-standing diabetes has numbness and burning in both feet and absent ankle reflexes. Which pattern is this?',
          ['A cord lesion with a sensory level', 'A stroke', 'A length-dependent peripheral neuropathy', 'A single nerve root lesion'],
          2,
          'Symmetrical loss starting in the feet with lost ankle reflexes is the typical length-dependent neuropathy, of which diabetes is a leading cause.',
          ['cond.peripheral-neuropathy', 'cond.type-2-diabetes'], [OPENSTAX]),
        check(`${COMMON}.neuropathy-and-bells-palsy`, 2, 'Peripheral nerves', 'safety', 2,
          'Two weeks after a diarrheal illness a man has leg weakness that has climbed to his thighs over four days, with absent knee and ankle reflexes. What is the main immediate danger?',
          ['Permanent loss of taste', 'Weakness of the breathing and swallowing muscles', 'Loss of the sense of smell', 'A skin ulcer on the foot'],
          1,
          'This is the pattern of Guillain–Barré syndrome, which can progress to respiratory failure and autonomic instability and needs hospital monitoring.',
          ['cond.guillain-barre-syndrome'], ['src.gbs-2019']),
        check(`${COMMON}.neuropathy-and-bells-palsy`, 3, 'Peripheral nerves', 'decision', 2,
          'Which part of care is essential for a patient with Bell\'s palsy who cannot close one eye?',
          ['Bed rest for two weeks', 'A cervical collar', 'An urgent lumbar puncture', 'Protecting the eye with lubricants and night-time taping'],
          3,
          'An eye that cannot close dries out and the cornea can be damaged, so eye protection is essential alongside early corticosteroids.',
          ['cond.bells-palsy', 'find.facial-droop'], [OPENSTAX]),
      ],
      summary: [
        'Common neuropathies start in the feet and climb; diabetes, alcohol and B12 deficiency are leading causes.',
        'Rapidly ascending weakness with lost reflexes is an emergency.',
        'Bell\'s palsy weakens the whole half of the face: early steroids, protect the eye, and assess as stroke if anything else is abnormal.',
      ],
    },
    // 5 ─ Parkinson and dementia
    {
      id: `${COMMON}.parkinson-and-dementia`,
      title: 'Parkinson disease and dementia',
      objectives: [
        'Describe the core features of Parkinson disease and the principle of its drug treatment.',
        'Explain why medicine timing and certain drugs matter when a person with Parkinson disease is unwell.',
        'Define dementia, name its common types and separate it from delirium and reversible causes.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Parkinson disease',
          body: [
            'In [[cond.parkinson-disease|Parkinson disease]] the dopamine-producing neurons that supply the [[anat.basal-ganglia|basal ganglia]] are gradually lost.',
            'The core feature is slowness with decreasing size of movement (bradykinesia): small handwriting, a reduced arm swing, short shuffling steps, a still face and quiet voice. With it come stiffness (rigidity) and often a tremor at rest that eases with action; balance fails later.',
            'It usually starts on one side. Non-movement symptoms are common and often come first: loss of smell, constipation, acting out dreams, low mood, and later dizziness on standing and memory problems.',
          ],
        },
        {
          title: 'Treatment and its traps',
          body: [
            '[[drug.levodopa|Levodopa]] is converted to dopamine in the brain and is the most effective treatment for the movement symptoms. Over years its effect can wear off between doses and involuntary movements can appear.',
            'Doses must be given on time. Missed or late doses in hospital can leave a patient rigid, unable to swallow and at risk of aspiration and falls; a patient who cannot take tablets needs an early plan from the pharmacy or specialist team.',
            'Drugs that block dopamine worsen the condition: many [[drug.antipsychotics|antipsychotics]] and some common anti-nausea drugs. Check before giving them.',
          ],
        },
        {
          title: 'Dementia',
          body: [
            '[[cond.dementia|Dementia]] is a decline in memory, language, reasoning or behavior, acquired over months to years, that is enough to interfere with everyday independence. It is a syndrome with several causes, not part of normal aging ([[phys.language-and-memory|language and memory]]).',
            'Alzheimer disease is the most common cause: early loss of recent memory. Vascular dementia follows strokes or small-vessel disease and may progress in steps. Dementia with Lewy bodies brings fluctuating alertness, visual hallucinations and parkinsonism, with severe reactions to antipsychotics. Frontotemporal dementia begins with behavior or language change, often at a younger age.',
            'Assessment looks for treatable contributors: depression, medicines, [[lab.vitamin-b12|vitamin B12]] deficiency, thyroid disease ([[lab.tsh|TSH]]), a chronic [[cond.subdural-hematoma|subdural hematoma]] and [[cond.hydrocephalus|normal pressure hydrocephalus]].',
          ],
        },
        {
          title: 'Dementia, delirium and care',
          body: [
            '[[find.delirium|Delirium]] is acute, fluctuating and marked by poor attention; dementia is gradual with preserved alertness. Dementia is the strongest risk factor for delirium, and a sudden change in a person with dementia means a new illness until proved otherwise.',
            'Good care is mostly not drugs: a familiar routine, glasses and hearing aids, orientation, pain control, sleep, and involving the family. Distressed behavior usually has a cause such as pain, constipation, infection or fear.',
            'Sedatives and antipsychotics carry real harms in this group and are reserved for severe distress or risk, at the lowest effect and for the shortest time.',
          ],
        },
      ],
      activity: {
        id: 'cond.parkinson-disease',
        prompt: 'Open the Parkinson disease page and list the drug groups that can worsen it. Then open the delirium page and compare its onset and attention with dementia.',
      },
      checks: [
        check(`${COMMON}.parkinson-and-dementia`, 1, 'Movement and memory', 'recall', 1,
          'Loss of neurons producing which transmitter underlies the movement symptoms of Parkinson disease?',
          ['Dopamine', 'GABA', 'Acetylcholine', 'Glutamate'],
          0,
          'Parkinson disease results from loss of dopamine-producing neurons supplying the basal ganglia, which is why levodopa, a dopamine precursor, helps.',
          ['cond.parkinson-disease', 'anat.basal-ganglia', 'drug.levodopa'], [KANDEL]),
        check(`${COMMON}.parkinson-and-dementia`, 2, 'Movement and memory', 'safety', 2,
          'A patient with Parkinson disease is admitted with a hip fracture and is fasting for surgery. Which point most needs attention?',
          ['Stopping all Parkinson medicines until discharge', 'Giving an antipsychotic to keep the patient calm', 'Making sure dopaminergic medicine continues on time, by another route if needed', 'Restricting fluids'],
          2,
          'Missed doses can cause severe rigidity, swallowing failure and aspiration. Dopamine-blocking drugs such as many antipsychotics worsen the condition.',
          ['cond.parkinson-disease', 'drug.levodopa', 'drug.antipsychotics'], [KANDEL]),
        check(`${COMMON}.parkinson-and-dementia`, 3, 'Movement and memory', 'interpretation', 2,
          'Which feature points to delirium instead of dementia?',
          ['Gradual memory loss over three years', 'Getting lost on familiar routes for a year', 'Difficulty finding words over many months', 'Inattention and drowsiness that began yesterday and fluctuate'],
          3,
          'Delirium is acute and fluctuating with impaired attention and often altered alertness; dementia develops over months to years.',
          ['find.delirium', 'cond.dementia'], [OPENSTAX]),
      ],
      summary: [
        'Parkinson disease: dopamine loss causing slowness, stiffness and rest tremor; levodopa on time, avoid dopamine blockers.',
        'Dementia: acquired, progressive decline that affects independence; look for treatable contributors.',
        'A sudden change is delirium until proved otherwise; care is mostly non-drug.',
      ],
    },
    // 6 ─ MS and motor neuron disease
    {
      id: `${COMMON}.ms-and-motor-neuron-disease`,
      title: 'Multiple sclerosis and motor neuron disease',
      objectives: [
        'Explain what "separated in time and space" means in multiple sclerosis and name typical attacks.',
        'Describe how multiple sclerosis is diagnosed and treated in outline.',
        'Recognize the mixed upper and lower motor neuron pattern of amyotrophic lateral sclerosis and its main risks.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Multiple sclerosis',
          body: [
            'In [[cond.multiple-sclerosis|multiple sclerosis]] the immune system attacks myelin in the brain, optic nerves and [[anat.spinal-cord|spinal cord]], leaving patches of damage. Conduction through them slows or fails ([[phys.action-potential|action potential]]).',
            'It typically begins in young adults, more often women. Most people start with relapses: new symptoms that develop over days, last at least a day and improve over weeks. Some later worsen steadily, and a minority progress from the start.',
            'Typical attacks: painful loss of vision in one eye (optic neuritis); numbness or weakness with a sensory level and bladder urgency from a cord lesion; double vision, [[find.vertigo|vertigo]] or [[find.ataxia|ataxia]] from a brainstem or cerebellar lesion.',
            'Fatigue is common, and heat or fever can briefly bring back old symptoms without new damage.',
          ],
        },
        {
          title: 'Diagnosis and treatment',
          body: [
            'The diagnosis rests on showing damage at different places in the central nervous system (space) and at different times, with other causes excluded. [[proc.mri-brain|MRI]] shows the lesions; [[proc.lumbar-puncture|cerebrospinal fluid]] can show antibody bands made within the nervous system, which support the diagnosis.',
            'A disabling relapse is usually treated with a short course of high-dose corticosteroids, which speeds recovery. Infection, especially of the urine, is looked for first because it can imitate a relapse.',
            'Disease-modifying therapies reduce relapses and new lesions. They differ widely in strength and risk and are chosen by specialists; several weaken the immune system.',
            'Symptom care matters: stiffness, bladder and bowel problems, pain, mood and mobility.',
          ],
        },
        {
          title: 'Motor neuron disease',
          body: [
            'Motor neuron disease is a group of conditions in which motor neurons die. The most common form is [[cond.amyotrophic-lateral-sclerosis|amyotrophic lateral sclerosis]], which affects both upper and lower motor neurons ([[phys.motor-pathways|motor pathways]]).',
            'The result is a mixture found in few other diseases: wasting and twitching muscles (lower) together with stiffness and brisk reflexes (upper), spreading from one region to the next. Sensation, and usually eye movements and bladder control, are spared.',
            'It may start in a hand or foot, or in the speech and swallowing muscles ([[find.dysarthria|dysarthria]], [[find.dysphagia|dysphagia]]). Some people develop changes in behavior or thinking.',
          ],
        },
        {
          title: 'Living with motor neuron disease',
          body: [
            'There is no cure. Weakness of the breathing muscles is the main cause of death, often first showing as poor sleep, morning headache and breathlessness lying flat.',
            'Care is delivered by a team: breathing support with [[cpap-niv|non-invasive ventilation]], help with cough and secretions, feeding support when swallowing is unsafe, communication aids and equipment.',
            'High-flow oxygen without ventilatory support can worsen carbon dioxide retention in respiratory muscle weakness; it is used cautiously and with monitoring.',
            'People should be offered early, honest conversations about what they would want as the disease advances, and their recorded wishes should be looked for in an emergency.',
          ],
        },
      ],
      activity: {
        id: 'cond.multiple-sclerosis',
        prompt: 'Open the multiple sclerosis page and match three typical attacks to the part of the central nervous system affected.',
      },
      checks: [
        check(`${COMMON}.ms-and-motor-neuron-disease`, 1, 'Chronic conditions', 'recall', 1,
          'What is the basic process in multiple sclerosis?',
          ['Loss of dopamine neurons in the basal ganglia', 'Immune-mediated damage to myelin in the central nervous system', 'Antibodies against the acetylcholine receptor on muscle', 'Blockage of a cerebral artery'],
          1,
          'Multiple sclerosis is immune-mediated demyelination of the brain, optic nerves and spinal cord. Antibodies to the muscle acetylcholine receptor cause myasthenia gravis.',
          ['cond.multiple-sclerosis', 'anat.neurons-and-glia'], [MS, KANDEL]),
        check(`${COMMON}.ms-and-motor-neuron-disease`, 2, 'Chronic conditions', 'interpretation', 2,
          'A man has wasted, twitching hand muscles, stiff legs with brisk reflexes and normal sensation. Which condition does this combination suggest?',
          ['Peripheral neuropathy', 'Guillain–Barré syndrome', 'Amyotrophic lateral sclerosis', 'Migraine'],
          2,
          'Lower motor neuron signs (wasting, fasciculation) together with upper motor neuron signs (stiffness, brisk reflexes) and normal sensation are characteristic of amyotrophic lateral sclerosis.',
          ['cond.amyotrophic-lateral-sclerosis', 'phys.motor-pathways'], [KANDEL]),
        check(`${COMMON}.ms-and-motor-neuron-disease`, 3, 'Chronic conditions', 'decision', 2,
          'A woman with multiple sclerosis reports that her old leg weakness has returned today, with a fever and burning on passing urine. What is the most useful first step?',
          ['Look for and treat infection, which can bring back old symptoms without a new relapse', 'Start high-dose corticosteroids at once', 'Arrange thrombolysis', 'Stop all her usual medicines'],
          0,
          'Fever and infection can temporarily unmask old deficits. Infection is excluded before a relapse is treated with corticosteroids, which could worsen an untreated infection.',
          ['cond.multiple-sclerosis'], [MS]),
      ],
      summary: [
        'Multiple sclerosis: immune attacks on central myelin, separated in time and place; MRI and cerebrospinal fluid support the diagnosis.',
        'Check for infection before treating a relapse.',
        'Amyotrophic lateral sclerosis mixes upper and lower motor neuron signs with normal sensation; breathing support and planning ahead are central.',
      ],
    },
  ],
};

export const PART: ModuleCourse[] = [foundations, assessment, common];

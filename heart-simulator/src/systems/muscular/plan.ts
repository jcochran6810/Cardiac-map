import type { ModulePlan } from '@/platform/modules/types';

/**
 * The planned content of the muscular module: canonical ids only, no content. Every id is unique across the platform
 * and each concept has exactly one owner (see docs/full-body/AUTHORING_GUIDE.md §1.8).
 */
export const PLAN: ModulePlan = {
  system: 'muscular',
  articles: [
    // anatomy — Muscle structure
    { id: 'anat.skeletal-muscle-structure', title: 'Skeletal muscle structure', kind: 'anatomy', group: 'Muscle structure' },
    { id: 'anat.sarcomere', title: 'Sarcomere', kind: 'anatomy', group: 'Muscle structure' },
    { id: 'anat.muscle-fiber-types', title: 'Muscle fiber types', kind: 'anatomy', group: 'Muscle structure' },
    { id: 'anat.smooth-and-cardiac-muscle', title: 'Smooth and cardiac muscle compared', kind: 'anatomy', group: 'Muscle structure' },
    // anatomy — Nerve supply and connective tissue
    { id: 'anat.motor-unit', title: 'Motor unit', kind: 'anatomy', group: 'Nerve supply and connective tissue' },
    { id: 'anat.neuromuscular-junction', title: 'Neuromuscular junction', kind: 'anatomy', group: 'Nerve supply and connective tissue' },
    { id: 'anat.tendons', title: 'Tendons and aponeuroses', kind: 'anatomy', group: 'Nerve supply and connective tissue' },
    { id: 'anat.fascia-and-compartments', title: 'Fascia and muscle compartments', kind: 'anatomy', group: 'Nerve supply and connective tissue' },
    // anatomy — Muscle groups
    { id: 'anat.muscles-of-head-and-neck', title: 'Muscles of the head and neck', kind: 'anatomy', group: 'Muscle groups' },
    { id: 'anat.muscles-of-shoulder-and-arm', title: 'Muscles of the shoulder and arm', kind: 'anatomy', group: 'Muscle groups' },
    { id: 'anat.muscles-of-forearm-and-hand', title: 'Muscles of the forearm and hand', kind: 'anatomy', group: 'Muscle groups' },
    { id: 'anat.muscles-of-back-and-trunk', title: 'Muscles of the back and trunk', kind: 'anatomy', group: 'Muscle groups' },
    { id: 'anat.muscles-of-hip-and-thigh', title: 'Muscles of the hip and thigh', kind: 'anatomy', group: 'Muscle groups' },
    { id: 'anat.muscles-of-leg-and-foot', title: 'Muscles of the leg and foot', kind: 'anatomy', group: 'Muscle groups' },
    // physiology — Contraction
    { id: 'phys.neuromuscular-transmission', title: 'Neuromuscular transmission', kind: 'physiology', group: 'Contraction' },
    { id: 'phys.excitation-contraction-coupling', title: 'Excitation–contraction coupling', kind: 'physiology', group: 'Contraction' },
    { id: 'phys.cross-bridge-cycle', title: 'Cross-bridge cycle and sliding filaments', kind: 'physiology', group: 'Contraction' },
    { id: 'phys.smooth-muscle-contraction', title: 'Smooth muscle contraction', kind: 'physiology', group: 'Contraction' },
    // physiology — Force and movement
    { id: 'phys.motor-unit-recruitment', title: 'Motor unit recruitment and force grading', kind: 'physiology', group: 'Force and movement' },
    { id: 'phys.length-tension-relationship', title: 'Force–length and force–velocity relationships', kind: 'physiology', group: 'Force and movement' },
    { id: 'phys.contraction-types', title: 'Isometric, concentric and eccentric contraction', kind: 'physiology', group: 'Force and movement' },
    { id: 'phys.agonists-and-levers', title: 'Agonists, antagonists and levers', kind: 'physiology', group: 'Force and movement' },
    { id: 'phys.muscle-tone-and-spindles', title: 'Muscle spindles, tendon organs and tone', kind: 'physiology', group: 'Force and movement' },
    // physiology — Energy and adaptation
    { id: 'phys.muscle-metabolism', title: 'Muscle energy metabolism', kind: 'physiology', group: 'Energy and adaptation' },
    { id: 'phys.muscle-fatigue', title: 'Muscle fatigue', kind: 'physiology', group: 'Energy and adaptation' },
    { id: 'phys.muscle-hypertrophy-and-atrophy', title: 'Muscle hypertrophy and atrophy', kind: 'physiology', group: 'Energy and adaptation' },
    { id: 'phys.muscle-repair', title: 'Muscle injury and repair', kind: 'physiology', group: 'Energy and adaptation' },
    // finding — Weakness
    { id: 'find.muscle-weakness', title: 'Muscle weakness', kind: 'finding', group: 'Weakness' },
    { id: 'find.proximal-weakness', title: 'Proximal muscle weakness', kind: 'finding', group: 'Weakness' },
    { id: 'find.fatigable-weakness', title: 'Fatigable weakness, ptosis and double vision', kind: 'finding', group: 'Weakness' },
    { id: 'find.bulbar-weakness', title: 'Bulbar weakness', kind: 'finding', group: 'Weakness' },
    { id: 'find.respiratory-muscle-weakness', title: 'Respiratory muscle weakness', kind: 'finding', group: 'Weakness' },
    // finding — Pain and involuntary activity
    { id: 'find.myalgia', title: 'Muscle pain (myalgia)', kind: 'finding', group: 'Pain and involuntary activity' },
    { id: 'find.muscle-cramps', title: 'Muscle cramps', kind: 'finding', group: 'Pain and involuntary activity' },
    { id: 'find.fasciculations', title: 'Fasciculations', kind: 'finding', group: 'Pain and involuntary activity' },
    { id: 'find.myotonia', title: 'Myotonia', kind: 'finding', group: 'Pain and involuntary activity' },
    { id: 'find.spasticity-and-rigidity', title: 'Spasticity and rigidity', kind: 'finding', group: 'Pain and involuntary activity' },
    // finding — Signs of muscle damage
    { id: 'find.muscle-atrophy', title: 'Muscle wasting', kind: 'finding', group: 'Signs of muscle damage' },
    { id: 'find.myoglobinuria', title: 'Dark urine from myoglobin', kind: 'finding', group: 'Signs of muscle damage' },
    { id: 'find.pain-on-passive-stretch', title: 'Pain out of proportion and pain on passive stretch', kind: 'finding', group: 'Signs of muscle damage' },
    // condition — Injury
    { id: 'cond.muscle-strain', title: 'Muscle strain and tear', kind: 'condition', group: 'Injury' },
    { id: 'cond.muscle-contusion', title: 'Muscle contusion', kind: 'condition', group: 'Injury' },
    { id: 'cond.delayed-onset-muscle-soreness', title: 'Delayed-onset muscle soreness', kind: 'condition', group: 'Injury' },
    { id: 'cond.tendinopathy', title: 'Tendinopathy', kind: 'condition', group: 'Injury' },
    { id: 'cond.tendon-rupture', title: 'Tendon rupture', kind: 'condition', group: 'Injury' },
    { id: 'cond.rotator-cuff-tear', title: 'Rotator cuff tear', kind: 'condition', group: 'Injury' },
    { id: 'cond.low-back-strain', title: 'Mechanical low back strain', kind: 'condition', group: 'Injury' },
    // condition — Muscle breakdown and pressure
    { id: 'cond.rhabdomyolysis', title: 'Rhabdomyolysis', kind: 'condition', group: 'Muscle breakdown and pressure' },
    { id: 'cond.crush-syndrome', title: 'Crush syndrome', kind: 'condition', group: 'Muscle breakdown and pressure' },
    { id: 'cond.compartment-syndrome', title: 'Acute compartment syndrome', kind: 'condition', group: 'Muscle breakdown and pressure' },
    // condition — Neuromuscular junction
    { id: 'cond.myasthenia-gravis', title: 'Myasthenia gravis', kind: 'condition', group: 'Neuromuscular junction' },
    { id: 'cond.myasthenic-crisis', title: 'Myasthenic crisis', kind: 'condition', group: 'Neuromuscular junction' },
    { id: 'cond.lambert-eaton-syndrome', title: 'Lambert–Eaton myasthenic syndrome', kind: 'condition', group: 'Neuromuscular junction' },
    { id: 'cond.botulism', title: 'Botulism', kind: 'condition', group: 'Neuromuscular junction' },
    { id: 'cond.organophosphate-poisoning', title: 'Organophosphate poisoning', kind: 'condition', group: 'Neuromuscular junction' },
    { id: 'cond.tetanus', title: 'Tetanus', kind: 'condition', group: 'Neuromuscular junction' },
    // condition — Myopathies
    { id: 'cond.muscular-dystrophy', title: 'Duchenne and Becker muscular dystrophy', kind: 'condition', group: 'Myopathies' },
    { id: 'cond.myotonic-dystrophy', title: 'Myotonic dystrophy', kind: 'condition', group: 'Myopathies' },
    { id: 'cond.inflammatory-myopathy', title: 'Inflammatory myopathies (polymyositis and dermatomyositis)', kind: 'condition', group: 'Myopathies' },
    { id: 'cond.drug-induced-myopathy', title: 'Drug-induced myopathy', kind: 'condition', group: 'Myopathies' },
    { id: 'cond.metabolic-myopathy', title: 'Metabolic myopathies', kind: 'condition', group: 'Myopathies' },
    { id: 'cond.periodic-paralysis', title: 'Periodic paralysis', kind: 'condition', group: 'Myopathies' },
    { id: 'cond.icu-acquired-weakness', title: 'ICU-acquired weakness', kind: 'condition', group: 'Myopathies' },
    { id: 'cond.sarcopenia', title: 'Sarcopenia', kind: 'condition', group: 'Myopathies' },
    // condition — Hyperthermic and pain syndromes
    { id: 'cond.malignant-hyperthermia', title: 'Malignant hyperthermia', kind: 'condition', group: 'Hyperthermic and pain syndromes' },
    { id: 'cond.neuroleptic-malignant-syndrome', title: 'Neuroleptic malignant syndrome', kind: 'condition', group: 'Hyperthermic and pain syndromes' },
    { id: 'cond.fibromyalgia', title: 'Fibromyalgia', kind: 'condition', group: 'Hyperthermic and pain syndromes' },
    { id: 'cond.polymyalgia-rheumatica', title: 'Polymyalgia rheumatica', kind: 'condition', group: 'Hyperthermic and pain syndromes' },
    // procedure — Examination
    { id: 'proc.manual-muscle-testing', title: 'Strength testing and the MRC scale', kind: 'procedure', group: 'Examination' },
    { id: 'proc.range-of-motion-assessment', title: 'Range-of-motion assessment', kind: 'procedure', group: 'Examination' },
    { id: 'proc.gait-assessment', title: 'Gait assessment', kind: 'procedure', group: 'Examination' },
    { id: 'proc.bedside-respiratory-muscle-testing', title: 'Bedside respiratory muscle testing (vital capacity and inspiratory force)', kind: 'procedure', group: 'Examination' },
    { id: 'proc.ice-pack-test', title: 'Ice pack test', kind: 'procedure', group: 'Examination' },
    // procedure — Tests
    { id: 'proc.electromyography', title: 'Electromyography and nerve conduction studies', kind: 'procedure', group: 'Tests' },
    { id: 'proc.repetitive-nerve-stimulation', title: 'Repetitive nerve stimulation', kind: 'procedure', group: 'Tests' },
    { id: 'proc.train-of-four-monitoring', title: 'Train-of-four monitoring', kind: 'procedure', group: 'Tests' },
    { id: 'proc.muscle-biopsy', title: 'Muscle biopsy', kind: 'procedure', group: 'Tests' },
    { id: 'proc.musculoskeletal-ultrasound', title: 'Musculoskeletal ultrasound', kind: 'procedure', group: 'Tests' },
    { id: 'proc.compartment-pressure-measurement', title: 'Compartment pressure measurement', kind: 'procedure', group: 'Tests' },
    // procedure — Treatment
    { id: 'proc.soft-tissue-injury-first-aid', title: 'First aid for soft-tissue injury', kind: 'procedure', group: 'Treatment' },
    { id: 'proc.entrapped-limb-care', title: 'Care of the crushed or entrapped limb', kind: 'procedure', group: 'Treatment' },
    { id: 'proc.fasciotomy', title: 'Fasciotomy', kind: 'procedure', group: 'Treatment' },
    { id: 'proc.intramuscular-injection', title: 'Intramuscular injection', kind: 'procedure', group: 'Treatment' },
    { id: 'proc.physical-therapy', title: 'Physical therapy and rehabilitation exercise', kind: 'procedure', group: 'Treatment' },
    // device — Equipment
    { id: 'dev.mobility-aids', title: 'Mobility aids (crutches, canes and walkers)', kind: 'device', group: 'Equipment' },
    // drug — Neuromuscular junction
    { id: 'drug.acetylcholinesterase-inhibitors', title: 'Acetylcholinesterase inhibitors', kind: 'drug', group: 'Neuromuscular junction' },
    { id: 'drug.neuromuscular-blocker-reversal', title: 'Reversal of neuromuscular blockade', kind: 'drug', group: 'Neuromuscular junction' },
    { id: 'drug.botulinum-toxin', title: 'Botulinum toxin (therapeutic)', kind: 'drug', group: 'Neuromuscular junction' },
    // drug — Antidotes
    { id: 'drug.pralidoxime', title: 'Pralidoxime', kind: 'drug', group: 'Antidotes' },
    { id: 'drug.botulism-antitoxin', title: 'Botulism antitoxin', kind: 'drug', group: 'Antidotes' },
    // drug — Tone and hyperthermia
    { id: 'drug.muscle-relaxants', title: 'Skeletal muscle relaxants', kind: 'drug', group: 'Tone and hyperthermia' },
    { id: 'drug.dantrolene', title: 'Dantrolene', kind: 'drug', group: 'Tone and hyperthermia' },
  ],
  tools: [
    {
      id: 'tool.muscle-action-explorer',
      title: 'Muscle action explorer',
      summary: 'Choose a joint movement and see which muscles produce it, oppose it and stabilise it.',
      aliases: ['agonist', 'antagonist', 'synergist', 'flexion', 'extension', 'muscle actions'],
      brief:
        'A schematic SVG limb and trunk model with the major joints (shoulder, elbow, wrist, hip, knee, ankle, spine). The learner picks a joint and a movement; the tool animates the movement and highlights the prime movers, antagonists and key synergists, with each muscle\'s nerve supply and root level. A contraction-type toggle shows concentric, eccentric and isometric work for the same movement, and a quiz mode asks which muscle or nerve is affected when a given movement is weak. The movement-to-muscle table is pure TypeScript with tests; drawings are simple inline SVG, not anatomical images. Education only; it does not assess a real person\'s strength.',
    },
    {
      id: 'tool.rhabdo-ck-trends',
      title: 'Rhabdomyolysis trend lab',
      summary: 'Step through the hours after muscle injury and watch creatine kinase, potassium, urine and kidney function change with the choices made.',
      aliases: ['rhabdomyolysis', 'creatine kinase', 'CK', 'crush injury', 'myoglobin'],
      brief:
        'A time-stepped teaching model of a synthetic adult after exertional or crush muscle injury. Charts show the qualitative course of creatine kinase, potassium, calcium, creatinine and urine color and output over several days. The learner toggles events (early versus delayed fluids, ongoing compression, release of a crushed limb, development of compartment syndrome) and sees how the curves and the ECG risk note change, with explanations of each mechanism and links to the lab pages. Curves come from a deterministic, documented pure-TypeScript model with tests, labeled as illustrative shapes and not predictions. It must not output fluid rates, volumes or urine-output targets as instructions for a patient.',
    },
    {
      id: 'tool.neuromuscular-junction-lab',
      title: 'Neuromuscular junction lab',
      summary: 'Change what happens at the nerve–muscle synapse and see how the muscle response and repeated stimulation change.',
      aliases: ['NMJ', 'acetylcholine', 'myasthenia', 'train-of-four', 'neuromuscular blockade', 'botulism'],
      brief:
        'An SVG synapse showing the nerve terminal, acetylcholine release, receptors and acetylcholinesterase. Toggles model myasthenia gravis (fewer receptors), Lambert–Eaton syndrome and botulism (less release), organophosphate exposure and acetylcholinesterase inhibitors (less breakdown), and depolarising versus non-depolarising blockade. For each state the tool plots a simulated response to repetitive stimulation and a train-of-four, showing decrement, increment or fade, and explains the bedside signs it produces. The response model is a simple deterministic pure-TypeScript function with tests. It must not give drug doses or guide reversal or extubation decisions; education only.',
    },
  ],
  courses: [
    {
      id: 'muscular.course.foundations',
      title: 'Foundations: how muscle is built and contracts',
      lessons: [
        'Three kinds of muscle',
        'From muscle to sarcomere',
        'The motor unit and the neuromuscular junction',
        'Excitation–contraction coupling and the cross-bridge cycle',
        'Force: recruitment, length and velocity',
        'Energy, fatigue and adaptation',
      ],
    },
    {
      id: 'muscular.course.assessment',
      title: 'Assessing muscle and strength',
      lessons: [
        'History of weakness, pain and cramps',
        'Strength testing and the MRC scale',
        'Patterns of weakness: proximal, distal, fatigable and bulbar',
        'Tone, reflexes and telling nerve from muscle',
        'Gait and functional assessment',
        'Creatine kinase, urine and electromyography in context',
      ],
    },
    {
      id: 'muscular.course.common-conditions',
      title: 'Common muscle and tendon conditions',
      lessons: [
        'Strains, contusions and delayed-onset soreness',
        'Tendinopathy, tendon rupture and the rotator cuff',
        'Mechanical low back strain',
        'Drug-induced myopathy',
        'Sarcopenia and deconditioning',
        'Fibromyalgia and polymyalgia rheumatica',
      ],
    },
    {
      id: 'muscular.course.emergencies',
      title: 'Muscle emergencies',
      lessons: [
        'Rhabdomyolysis',
        'Crush injury and crush syndrome',
        'Acute compartment syndrome',
        'Myasthenic crisis and failing respiratory muscles',
        'Botulism, tetanus and organophosphate poisoning',
        'Malignant hyperthermia and neuroleptic malignant syndrome',
      ],
    },
    {
      id: 'muscular.course.diagnostics-and-treatment',
      title: 'Muscle diagnostics and treatment',
      lessons: [
        'Electromyography, nerve conduction and repetitive stimulation',
        'Muscle biopsy and ultrasound',
        'Measuring compartment pressure and fasciotomy',
        'Drugs that act at the neuromuscular junction',
        'First aid, physical therapy and return to activity',
        'Intramuscular injection: sites and safety',
      ],
    },
    {
      id: 'muscular.course.integration',
      title: 'Muscle and the rest of the body',
      lessons: [
        'Muscle and the kidney: myoglobin and acute kidney injury',
        'Muscle and electrolytes: potassium, calcium and phosphate',
        'Muscle and breathing: the diaphragm and ventilatory failure',
        'Muscle and the heart: what cardiac and skeletal muscle share',
        'Muscle, heat and metabolism',
        'Immobility, critical illness and recovery',
      ],
    },
  ],
  cases: [
    { id: 'muscular.case.exertional-rhabdomyolysis', title: 'Collapse after an endurance event in the heat', focus: 'Exertional rhabdomyolysis: dark urine, creatine kinase, fluids and potassium.' },
    { id: 'muscular.case.crush-injury-entrapment', title: 'Leg trapped under machinery for hours', focus: 'Crush syndrome: preparing for release, hyperkalemia risk and early fluids.' },
    { id: 'muscular.case.compartment-syndrome-forearm', title: 'Increasing forearm pain after a cast was applied', focus: 'Pain out of proportion, releasing constrictive dressings and urgent surgical review.' },
    { id: 'muscular.case.myasthenic-crisis', title: 'Known myasthenia with a weak voice and shallow breathing', focus: 'Failing respiratory muscles: serial vital capacity and early ventilatory support.' },
    { id: 'muscular.case.statin-myopathy-clinic', title: 'Aching thighs after starting a new medicine', focus: 'Drug-induced myopathy, creatine kinase testing and reviewing medicines.' },
    { id: 'muscular.case.achilles-rupture', title: 'Sudden pop in the calf during sport', focus: 'Examination for tendon rupture, immobilisation and referral.' },
    { id: 'muscular.case.malignant-hyperthermia', title: 'Rising temperature and rigid muscles under anesthesia', focus: 'Recognising malignant hyperthermia, stopping the trigger and the role of dantrolene.' },
    { id: 'muscular.case.organophosphate-exposure', title: 'Farm worker with sweating, pinpoint pupils and twitching', focus: 'Decontamination, the cholinergic picture and antidotes as a concept.' },
    { id: 'muscular.case.icu-weakness-ward', title: 'Unable to lift the arms after a long intensive care stay', focus: 'ICU-acquired weakness, rehabilitation and swallowing and breathing checks.' },
    { id: 'muscular.case.long-lie-older-adult', title: 'Found on the floor after a fall the night before', focus: 'Pressure-related muscle injury, hidden rhabdomyolysis and skin checks.' },
  ],
};

import type { Question } from '@/platform/learning/types';

/**
 * Muscular question bank, part A: muscle structure, nerve supply, muscle groups, contraction, force, energy and
 * the bedside findings of muscle disease. Every keyed answer rests on the canonical page(s) in `refs`
 * (draft: awaiting clinical review). Patients are synthetic.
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
): Question => ({ id: `muscular.q.${slug}`, topic, type, stem, options, answer, explanation, refs, difficulty, sources });

const STRUCTURE = 'Muscle structure';
const SUPPLY = 'Nerve supply and connective tissue';
const GROUPS = 'Muscle groups';
const CONTRACTION = 'Contraction';
const FORCE = 'Force and movement';
const ENERGY = 'Energy and adaptation';
const WEAKNESS = 'Weakness';
const PAIN = 'Pain and involuntary activity';
const DAMAGE = 'Signs of muscle damage';

const OPENSTAX = 'src.openstax-ap2e';
const KANDEL = 'src.kandel-neural-science';
const RHABDO = 'src.rhabdo-2009';
const MG = 'src.myasthenia-2020';
const ATLS = 'src.atls-10';

export const PART: Question[] = [
  // ─── Muscle structure (4) ─────────────────────────────────────────────────
  q(
    'sarcomere-band-that-keeps-its-length', STRUCTURE, 'recall', 1,
    'When a skeletal muscle fiber shortens, which part of the sarcomere keeps the same length?',
    ['The I band', 'The H zone', 'The A band', 'The distance between Z discs'],
    2,
    'The A band is the length of the thick (myosin) filaments, which do not change length; the thin filaments slide over them. The I band and H zone narrow and the Z discs move closer together ([[phys.cross-bridge-cycle|sliding filaments]]).',
    ['anat.sarcomere', 'phys.cross-bridge-cycle'], [OPENSTAX],
  ),
  q(
    'fiber-type-of-a-postural-muscle', STRUCTURE, 'interpretation', 2,
    'A postural muscle that works for hours without tiring is examined under the microscope. Which description fits most of its fibers?',
    ['Large fibers with few mitochondria and little myoglobin', 'Fibers that rely mainly on stored creatine phosphate', 'Fibers with no capillaries around them', 'Slow fibers rich in mitochondria, myoglobin and capillaries'],
    3,
    'Slow oxidative (type I) fibers make ATP aerobically and resist fatigue, which suits posture and endurance. Fast glycolytic fibers are larger and stronger for a short burst but tire quickly ([[phys.muscle-fatigue]]).',
    ['anat.muscle-fiber-types', 'phys.muscle-metabolism', 'phys.muscle-fatigue'], [OPENSTAX],
  ),
  q(
    'what-smooth-muscle-lacks', STRUCTURE, 'recall', 2,
    'Which feature of skeletal muscle is absent in smooth muscle?',
    ['Actin and myosin filaments', 'Dependence on calcium to start contraction', 'Sarcomeres and troponin', 'The ability to produce force'],
    2,
    'Smooth muscle has actin and myosin but no sarcomeres (so no stripes) and no troponin; calcium acts through calmodulin instead ([[phys.smooth-muscle-contraction]]).',
    ['anat.smooth-and-cardiac-muscle', 'phys.smooth-muscle-contraction'], [OPENSTAX],
  ),
  q(
    'why-cardiac-muscle-contracts-as-one', STRUCTURE, 'recall', 1,
    'Which structure lets an electrical impulse pass directly from one cardiac muscle cell to the next, so the heart muscle contracts as a unit?',
    ['Gap junctions in the intercalated discs', 'A neuromuscular junction on every cell', 'Tendons between neighboring cells', 'Transverse tubules shared by several cells'],
    0,
    'Cardiac muscle cells are joined end to end by intercalated discs that contain gap junctions, which pass the impulse from cell to cell. Skeletal muscle fibers are electrically separate, and each needs its own [[anat.neuromuscular-junction|neuromuscular junction]].',
    ['anat.smooth-and-cardiac-muscle'], [OPENSTAX],
  ),

  // ─── Nerve supply and connective tissue (4) ───────────────────────────────
  q(
    'definition-of-a-motor-unit', SUPPLY, 'recall', 1,
    'What is a motor unit?',
    ['One muscle and the tendon that attaches it to bone', 'One motor neuron and all the muscle fibers it supplies', 'One muscle fiber and all the nerves that reach it', 'One sarcomere and its two Z discs'],
    1,
    'A motor unit is a single motor neuron with every muscle fiber it supplies; all of those fibers contract together. Muscles that need fine control, such as those that move the eye, have small units with few fibers each.',
    ['anat.motor-unit', 'phys.motor-unit-recruitment'], [OPENSTAX],
  ),
  q(
    'receptor-on-the-motor-end-plate', SUPPLY, 'recall', 1,
    'Which receptor on the motor end plate of a skeletal muscle fiber binds the transmitter released by the motor nerve?',
    ['Muscarinic acetylcholine receptor', 'Beta-2 adrenergic receptor', 'Glycine receptor', 'Nicotinic acetylcholine receptor'],
    3,
    'The motor nerve releases acetylcholine, which opens nicotinic receptors (ion channels) on the end plate. Muscarinic receptors are found on glands, smooth muscle and the heart, which is why they explain the secretions and slow pulse of [[cond.organophosphate-poisoning|organophosphate poisoning]] but not its muscle weakness.',
    ['anat.neuromuscular-junction', 'phys.neuromuscular-transmission'], [OPENSTAX],
  ),
  q(
    'tendon-versus-aponeurosis', SUPPLY, 'recall', 1,
    'What is an aponeurosis?',
    ['A fluid-filled sac that reduces friction under a tendon', 'A band that joins one bone to another', 'A broad, flat sheet of tendon that attaches muscle', 'The sheath of fascia around a muscle compartment'],
    2,
    'An aponeurosis is a flat, sheet-like tendon, as in the abdominal wall. A band joining bone to bone is a ligament, and a friction-reducing sac is a bursa.',
    ['anat.tendons'], [OPENSTAX],
  ),
  q(
    'why-a-compartment-cannot-swell', SUPPLY, 'interpretation', 2,
    'Why does bleeding or swelling inside a muscle compartment of the lower leg raise the pressure there so quickly?',
    ['The muscles in a compartment have no veins', 'The fascia around the compartment stretches very little', 'The skin of the leg is thicker than elsewhere', 'The compartment contains no lymph vessels'],
    1,
    'Each compartment is enclosed by bone and tough, inelastic fascia, so extra volume raises pressure instead of expanding the space. Rising pressure can stop blood flow through the small vessels: [[cond.compartment-syndrome|acute compartment syndrome]].',
    ['anat.fascia-and-compartments', 'cond.compartment-syndrome'], [OPENSTAX, ATLS],
  ),

  // ─── Muscle groups (6) ────────────────────────────────────────────────────
  q(
    'sternocleidomastoid-one-side', GROUPS, 'recall', 2,
    'When the right sternocleidomastoid muscle contracts alone, which way does the face turn?',
    ['To the right', 'Straight up', 'To the left', 'It does not move the head'],
    2,
    'One sternocleidomastoid turns the face to the opposite side and tilts the head toward its own side; both together flex the neck. It is supplied by the accessory nerve (cranial nerve XI).',
    ['anat.muscles-of-head-and-neck'], [OPENSTAX],
  ),
  q(
    'muscle-that-starts-shoulder-abduction', GROUPS, 'recall', 2,
    'Which rotator cuff muscle helps start lifting the arm out to the side (abduction) before the deltoid takes over most of the work?',
    ['Subscapularis', 'Teres minor', 'Infraspinatus', 'Supraspinatus'],
    3,
    'Supraspinatus assists the first part of abduction and holds the head of the humerus in its socket; its tendon is the one most often involved in a [[cond.rotator-cuff-tear|rotator cuff tear]]. Subscapularis turns the arm inward; infraspinatus and teres minor turn it outward.',
    ['anat.muscles-of-shoulder-and-arm', 'cond.rotator-cuff-tear'], [OPENSTAX],
  ),
  q(
    'wrist-drop-nerve', GROUPS, 'interpretation', 2,
    'After sleeping with an arm draped over a chair back, a person cannot lift the wrist or straighten the fingers at the knuckles. Which nerve supplies the affected muscles?',
    ['Radial nerve', 'Median nerve', 'Ulnar nerve', 'Musculocutaneous nerve'],
    0,
    'The radial nerve supplies the extensor muscles on the back of the forearm, so pressure on it causes a wrist drop. The median and ulnar nerves supply the flexors and most of the small muscles of the hand.',
    ['anat.muscles-of-forearm-and-hand', 'find.muscle-weakness'], [OPENSTAX],
  ),
  q(
    'nerve-of-the-diaphragm', GROUPS, 'recall', 1,
    'Which nerve supplies the diaphragm, and from which spinal segments does it arise?',
    ['Vagus nerve, from the brainstem', 'Phrenic nerve, from C3 to C5', 'Intercostal nerves, from T1 to T6', 'Long thoracic nerve, from C5 to C7'],
    1,
    'The phrenic nerve (C3–C5) drives the diaphragm, the main muscle of quiet breathing. This is why a high neck injury can stop breathing, and why diseases of nerve or muscle can cause [[find.respiratory-muscle-weakness|respiratory muscle weakness]].',
    ['anat.muscles-of-back-and-trunk', 'find.respiratory-muscle-weakness'], [OPENSTAX],
  ),
  q(
    'pelvis-drops-on-the-swing-side', GROUPS, 'interpretation', 2,
    'When a patient stands on the right leg alone, the left side of the pelvis drops. Weakness of which muscle group best explains this?',
    ['Left hip adductors', 'Right quadriceps', 'Right hip abductors (gluteus medius and minimus)', 'Left hamstrings'],
    2,
    'The hip abductors of the standing leg hold the pelvis level; when they are weak the opposite side drops (a positive Trendelenburg sign) and the walk becomes waddling. See [[proc.gait-assessment|gait assessment]].',
    ['anat.muscles-of-hip-and-thigh', 'proc.gait-assessment'], [OPENSTAX],
  ),
  q(
    'foot-drop-compartment', GROUPS, 'interpretation', 2,
    'A patient’s toes catch the ground with each step, and they lift the knee high to clear the foot. The muscles of which compartment of the leg are weak?',
    ['Superficial posterior compartment (gastrocnemius and soleus)', 'Deep posterior compartment (tibialis posterior and toe flexors)', 'Lateral compartment (fibularis longus and brevis)', 'Anterior compartment (tibialis anterior and toe extensors)'],
    3,
    'The anterior compartment lifts the foot (dorsiflexion); when it is weak the foot drops and the patient walks with a high-stepping gait. The posterior compartments point the foot down, as in standing on tiptoe.',
    ['anat.muscles-of-leg-and-foot', 'proc.gait-assessment', 'anat.fascia-and-compartments'], [OPENSTAX],
  ),

  // ─── Contraction (3) ──────────────────────────────────────────────────────
  q(
    'trigger-for-acetylcholine-release', CONTRACTION, 'recall', 1,
    'What directly triggers the release of acetylcholine from the motor nerve terminal?',
    ['Sodium leaving the nerve terminal', 'Potassium entering the muscle fiber', 'Calcium entering the nerve terminal through voltage-gated channels', 'Acetylcholinesterase breaking down in the cleft'],
    2,
    'The arriving action potential opens voltage-gated calcium channels; calcium entry makes vesicles fuse and release acetylcholine. Antibodies against these channels cause [[cond.lambert-eaton-syndrome|Lambert–Eaton syndrome]].',
    ['phys.neuromuscular-transmission', 'anat.neuromuscular-junction', 'cond.lambert-eaton-syndrome'], [OPENSTAX, KANDEL],
  ),
  q(
    'where-contraction-calcium-comes-from', CONTRACTION, 'recall', 2,
    'In skeletal muscle, where does most of the calcium that starts a contraction come from?',
    ['The fluid outside the fiber, through the end plate', 'The sarcoplasmic reticulum inside the fiber', 'The mitochondria', 'The nerve terminal'],
    1,
    'The action potential travels down the transverse tubules and opens calcium release channels (ryanodine receptors) in the sarcoplasmic reticulum. Uncontrolled release through these channels is the fault in [[cond.malignant-hyperthermia|malignant hyperthermia]].',
    ['phys.excitation-contraction-coupling', 'cond.malignant-hyperthermia'], [OPENSTAX],
  ),
  q(
    'why-muscles-stiffen-after-death', CONTRACTION, 'interpretation', 2,
    'Muscles become stiff some hours after death (rigor mortis). Which step of the cross-bridge cycle explains this?',
    ['Without ATP, myosin heads cannot detach from actin', 'Without ATP, calcium cannot bind troponin', 'Without oxygen, actin filaments shorten permanently', 'Without nerve impulses, tropomyosin is destroyed'],
    0,
    'A new ATP molecule must bind the myosin head before it lets go of actin. When ATP runs out, the cross-bridges stay locked and the muscle is rigid.',
    ['phys.cross-bridge-cycle', 'phys.muscle-metabolism'], [OPENSTAX],
  ),

  // ─── Force and movement (5) ───────────────────────────────────────────────
  q(
    'order-of-motor-unit-recruitment', FORCE, 'recall', 2,
    'As a person slowly increases the force of a contraction, in what order are motor units brought in?',
    ['Large, fast units first, then small ones', 'In random order', 'All units at once, each firing faster', 'Small, slow units first, then larger ones'],
    3,
    'Small motor units with slow, fatigue-resistant fibers are recruited first and larger, faster units are added as more force is needed (the size principle). Force also rises as each unit fires faster.',
    ['phys.motor-unit-recruitment', 'anat.motor-unit', 'anat.muscle-fiber-types'], [OPENSTAX, KANDEL],
  ),
  q(
    'why-an-overstretched-fiber-is-weak', FORCE, 'interpretation', 2,
    'A muscle fiber stretched far beyond its resting length develops little active force. Why?',
    ['The fiber has used up its stored calcium', 'Thick and thin filaments overlap too little to form many cross-bridges', 'The motor neuron stops firing at long lengths', 'Stretch removes troponin from the thin filament'],
    1,
    'Active force depends on the number of cross-bridges, which is greatest at an intermediate sarcomere length. Too much stretch pulls the filaments apart; too much shortening makes them crowd each other.',
    ['phys.length-tension-relationship', 'anat.sarcomere'], [OPENSTAX],
  ),
  q(
    'lowering-a-weight-slowly', FORCE, 'interpretation', 1,
    'A person slowly lowers a heavy box from chest height to the floor. What type of contraction are the elbow flexors performing?',
    ['Concentric', 'Isometric', 'Eccentric', 'No contraction; gravity does the work'],
    2,
    'The elbow flexors are active while they lengthen, which is an eccentric contraction; it controls the descent. Unaccustomed eccentric work is the usual cause of [[cond.delayed-onset-muscle-soreness|delayed-onset muscle soreness]].',
    ['phys.contraction-types', 'cond.delayed-onset-muscle-soreness', 'tool.muscle-action-explorer'], [OPENSTAX],
  ),
  q(
    'antagonist-of-elbow-flexion', FORCE, 'recall', 1,
    'During elbow flexion the biceps brachii and brachialis are the prime movers (agonists). Which muscle is the antagonist?',
    ['Brachioradialis', 'Triceps brachii', 'Deltoid', 'Pronator teres'],
    1,
    'The antagonist produces the opposite movement, here elbow extension by the triceps; it relaxes or lengthens under control as the agonist works. Brachioradialis assists flexion, so it is a synergist.',
    ['phys.agonists-and-levers', 'anat.muscles-of-shoulder-and-arm', 'tool.muscle-action-explorer'], [OPENSTAX],
  ),
  q(
    'what-a-muscle-spindle-senses', FORCE, 'recall', 2,
    'What does a muscle spindle mainly sense?',
    ['The tension in the tendon', 'The temperature of the muscle', 'The oxygen content of the muscle', 'The length of the muscle and how fast it is changing'],
    3,
    'Spindles lie alongside the muscle fibers and report stretch; they are the sensor of the stretch reflex ([[phys.spinal-reflexes]]). Tendon tension is sensed by Golgi tendon organs.',
    ['phys.muscle-tone-and-spindles', 'phys.spinal-reflexes'], [OPENSTAX, KANDEL],
  ),

  // ─── Energy and adaptation (3) ────────────────────────────────────────────
  q(
    'fuel-for-the-first-seconds', ENERGY, 'recall', 1,
    'Which store regenerates ATP fastest during the first few seconds of an all-out sprint?',
    ['Fatty acids burned in mitochondria', 'Creatine phosphate', 'Liver glycogen', 'Amino acids from muscle protein'],
    1,
    'Creatine phosphate passes its phosphate to ADP in a single step catalyzed by creatine kinase, the enzyme measured in blood as a marker of muscle damage ([[lab.creatine-kinase]]). The store lasts only seconds; glycolysis and then oxidative metabolism take over.',
    ['phys.muscle-metabolism', 'lab.creatine-kinase'], [OPENSTAX],
  ),
  q(
    'what-grows-with-strength-training', ENERGY, 'recall', 2,
    'Months of resistance training enlarge a muscle mainly by which change?',
    ['A large increase in the number of muscle fibers', 'Replacement of muscle fibers by connective tissue', 'An increase in the size of existing fibers', 'A switch from skeletal to smooth muscle'],
    2,
    'Hypertrophy adds contractile protein to existing fibers so each becomes thicker; the number of fibers changes little. Disuse does the reverse within weeks ([[find.muscle-atrophy|muscle wasting]]).',
    ['phys.muscle-hypertrophy-and-atrophy', 'find.muscle-atrophy'], [OPENSTAX],
  ),
  q(
    'cell-that-repairs-muscle', ENERGY, 'recall', 2,
    'Which cells divide and fuse to repair a damaged skeletal muscle fiber?',
    ['Fibroblasts', 'Schwann cells', 'Osteoblasts', 'Satellite cells'],
    3,
    'Satellite cells are muscle stem cells that lie beside each fiber; after injury they multiply and fuse with the fiber or form new ones. After a large injury fibroblasts lay down scar instead, which does not contract.',
    ['phys.muscle-repair', 'cond.muscle-strain'], [OPENSTAX],
  ),

  // ─── Weakness (4) ─────────────────────────────────────────────────────────
  q(
    'cannot-rise-from-a-chair', WEAKNESS, 'interpretation', 1,
    'A patient has increasing difficulty climbing stairs, rising from a low chair and lifting things onto a shelf. Grip and sensation are normal. Which pattern is this, and what does it most often suggest?',
    ['Distal weakness; a disease of the peripheral nerves', 'One-sided weakness; a stroke', 'Proximal weakness; a disease of the muscle itself', 'Fatigable weakness; a disease of the spinal cord'],
    2,
    'Weakness of the shoulder and hip girdles with normal sensation points to a myopathy. Distal weakness with sensory loss is more typical of [[cond.peripheral-neuropathy|peripheral neuropathy]].',
    ['find.proximal-weakness', 'cond.inflammatory-myopathy', 'cond.drug-induced-myopathy'], [OPENSTAX],
  ),
  q(
    'eyelids-droop-by-evening', WEAKNESS, 'interpretation', 1,
    'A patient’s eyelids droop and double vision appears toward the end of the day or after reading, and both improve after rest. Where is the fault most likely to be?',
    ['In the motor cortex', 'In the spinal cord', 'In the peripheral sensory nerves', 'At the neuromuscular junction'],
    3,
    'Weakness that worsens with use and recovers with rest, starting in the eyelids and eye muscles, is the hallmark of [[cond.myasthenia-gravis|myasthenia gravis]]. The pupils and sensation are normal.',
    ['find.fatigable-weakness', 'cond.myasthenia-gravis', 'proc.ice-pack-test'], [MG],
  ),
  q(
    'bulbar-weakness-main-danger', WEAKNESS, 'safety', 2,
    'A patient with a neuromuscular disease has developed slurred, nasal speech and coughs when drinking. What is the most important immediate risk?',
    ['Loss of vision', 'Food or fluid entering the airway', 'A broken bone', 'A low blood sugar'],
    1,
    'Weak muscles of the throat and tongue cannot protect the airway, so [[cond.aspiration|aspiration]] and choking are the danger; oral intake is held until swallowing has been assessed. Bulbar weakness often travels with [[find.respiratory-muscle-weakness|weak breathing muscles]].',
    ['find.bulbar-weakness', 'cond.aspiration', 'find.respiratory-muscle-weakness'], [MG],
  ),
  q(
    'normal-saturation-does-not-reassure', WEAKNESS, 'safety', 2,
    'A patient with worsening generalized weakness breathes fast and shallowly, speaks in short phrases and cannot lie flat. The oxygen saturation is 96% on room air. How should the saturation be interpreted?',
    ['It shows the breathing muscles are coping', 'It means a blood gas is unnecessary', 'It can stay normal until late, so it does not exclude failing breathing muscles', 'It proves the problem is anxiety'],
    2,
    'In neuromuscular weakness the first failure is of ventilation; saturation and even carbon dioxide can look acceptable until the patient is close to collapse. The trend of bedside measures such as vital capacity, together with the clinical signs, guides escalation.',
    ['find.respiratory-muscle-weakness', 'proc.bedside-respiratory-muscle-testing', 'cond.myasthenic-crisis'], [MG],
  ),

  // ─── Pain and involuntary activity (4) ────────────────────────────────────
  q(
    'twitching-under-the-skin', PAIN, 'interpretation', 2,
    'Fine, flickering twitches are seen under the skin of a resting, wasted, weak muscle. A lesion of which structure do they suggest?',
    ['The lower motor neuron', 'The upper motor neuron', 'The cerebellum', 'The neuromuscular junction'],
    0,
    'Fasciculations are spontaneous discharges of single motor units; together with wasting and weakness they point to the lower motor neuron, as in [[cond.amyotrophic-lateral-sclerosis|amyotrophic lateral sclerosis]]. Twitches in a strong, normal-sized muscle are common and usually harmless.',
    ['find.fasciculations', 'find.muscle-atrophy', 'anat.motor-unit'], [KANDEL],
  ),
  q(
    'cannot-let-go-of-the-handshake', PAIN, 'recall', 2,
    'After a firm handshake a patient cannot let go for several seconds. What is this sign called?',
    ['Spasticity', 'Fasciculation', 'Cramp', 'Myotonia'],
    3,
    'Myotonia is delayed relaxation of a muscle after it contracts or is tapped; grip myotonia is typical of [[cond.myotonic-dystrophy|myotonic dystrophy]]. A cramp is a painful involuntary contraction, not a failure to relax after a willed one.',
    ['find.myotonia', 'cond.myotonic-dystrophy'], [KANDEL],
  ),
  q(
    'catch-then-give-versus-lead-pipe', PAIN, 'interpretation', 3,
    'On quick passive stretching of the elbow the examiner feels a catch and then a sudden give; slow stretching meets little resistance. Which term describes this tone?',
    ['Rigidity', 'Spasticity', 'Flaccidity', 'Myotonia'],
    1,
    'Spasticity is resistance that depends on the speed of stretch and follows damage to upper motor neuron pathways. Rigidity is the same throughout the movement at any speed, as in Parkinson disease or [[cond.neuroleptic-malignant-syndrome|neuroleptic malignant syndrome]].',
    ['find.spasticity-and-rigidity', 'phys.muscle-tone-and-spindles'], [KANDEL],
  ),
  q(
    'aching-plus-weakness-or-dark-urine', PAIN, 'decision', 2,
    'An adult has had aching thighs for a week. Which added finding most strongly calls for prompt blood and urine tests and not simple reassurance?',
    ['The ache followed a new exercise class two days earlier', 'The ache is eased by gentle movement', 'New weakness on climbing stairs, or dark urine', 'The ache is felt in both legs'],
    2,
    'Muscle pain with true weakness or [[find.myoglobinuria|dark urine]] suggests muscle damage, so [[lab.creatine-kinase|creatine kinase]], kidney function and a urine test are needed. Soreness one to three days after unaccustomed exercise that eases with movement fits [[cond.delayed-onset-muscle-soreness|delayed-onset muscle soreness]].',
    ['find.myalgia', 'find.myoglobinuria', 'cond.rhabdomyolysis'], [RHABDO],
  ),

  // ─── Signs of muscle damage (2) ───────────────────────────────────────────
  q(
    'dipstick-blood-but-no-red-cells', DAMAGE, 'interpretation', 2,
    'After a long entrapment a patient passes tea-colored urine. The dipstick is strongly positive for blood, but microscopy shows almost no red blood cells. What is the most likely explanation?',
    ['Bleeding from the bladder', 'A urinary tract infection', 'Bilirubin from liver disease', 'Myoglobin released from damaged muscle'],
    3,
    'The dipstick reacts to the heme in myoglobin as well as in hemoglobin, so a positive test without red cells suggests pigment in the urine ([[lab.urinalysis]]). With muscle injury the cause is [[cond.rhabdomyolysis|rhabdomyolysis]]; a normal dipstick does not exclude it.',
    ['find.myoglobinuria', 'cond.rhabdomyolysis', 'lab.urinalysis'], [RHABDO],
  ),
  q(
    'pain-when-the-toes-are-moved', DAMAGE, 'interpretation', 2,
    'Six hours after a tibial fracture was splinted, the patient reports severe, increasing pain that strong pain relief does not control. Gently bending the toes makes it much worse. The foot pulses are present. What does this suggest?',
    ['Normal pain after a fracture', 'Acute compartment syndrome', 'A blocked main artery', 'Deep vein thrombosis'],
    1,
    'Pain out of proportion to the injury and pain when the muscles of the compartment are passively stretched are the earliest signs of [[cond.compartment-syndrome|acute compartment syndrome]]. Pulses are usually still present, because compartment pressure rarely exceeds arterial pressure.',
    ['find.pain-on-passive-stretch', 'cond.compartment-syndrome', 'anat.fascia-and-compartments'], [ATLS],
  ),
];

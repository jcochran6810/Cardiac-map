import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Muscular courses A: "Foundations: how muscle is built and contracts" (foundation), "Assessing muscle and strength"
 * (core) and "Common muscle and tendon conditions" (core). The lessons teach from the module's canonical pages and
 * link to them for the detail. Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const RHABDO = 'src.rhabdo-2009';
const MG = 'src.myasthenia-2020';
const MH = 'src.malignant-hyperthermia-2020';
const STATIN = 'src.statin-muscle-eas-2015';
const ICU = 'src.icu-weakness-ats-2014';
const SARC = 'src.sarcopenia-ewgsop2-2019';
const FIBRO = 'src.fibromyalgia-eular-2017';
const PMR = 'src.pmr-2015';
const LBP = 'src.low-back-pain-acp-2017';

const FOUND = 'muscular.course.foundations';
const ASSESS = 'muscular.course.assessment';
const COMMON = 'muscular.course.common-conditions';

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

export const PART: ModuleCourse[] = [
  // ─── Course 1: Foundations ────────────────────────────────────────────────
  {
    id: FOUND,
    system: 'muscular',
    title: 'Foundations: how muscle is built and contracts',
    summary:
      'From the three kinds of muscle down to the sarcomere and back up to whole-muscle force. Each lesson ties a structure or step of contraction to the disease that appears when it fails.',
    audience:
      'Everyone, including general learners with no clinical background. No prior anatomy is assumed; technical terms are explained as they appear.',
    level: 'foundation',
    prerequisites: [],
    sources: [OPENSTAX],
    review: 'draft',
    lessons: [
      // 1 ─ three kinds of muscle
      {
        id: `${FOUND}.three-kinds-of-muscle`,
        title: 'Three kinds of muscle',
        objectives: [
          'Name the three kinds of muscle and say where each is found.',
          'Compare how each kind is controlled and what it looks like under a microscope.',
          'List the jobs of skeletal muscle beyond moving the body.',
        ],
        minutes: 8,
        sections: [
          {
            title: 'One tissue, three designs',
            body: [
              'Muscle is tissue that turns chemical energy into force. The body uses three designs: skeletal, cardiac and smooth. All three shorten by the same basic machinery, protein filaments of actin and myosin sliding past each other, but they are wired and controlled differently.',
              'This module is mostly about skeletal muscle. The page [[anat.smooth-and-cardiac-muscle]] sets the other two beside it.',
            ],
          },
          {
            title: 'Skeletal muscle',
            body: [
              'Skeletal muscle attaches to bone through [[anat.tendons|tendons]] and moves the skeleton. Its cells (muscle fibers) are long, have many nuclei and look striped (striated) because the filaments are lined up in repeating units, the [[anat.sarcomere|sarcomeres]].',
              'It is voluntary: a fiber contracts only when its motor nerve tells it to. Cut the nerve and the muscle is paralysed and wastes. See [[anat.skeletal-muscle-structure]].',
              'Not all skeletal muscle moves limbs. The [[anat.diaphragm|diaphragm]] and the other [[anat.respiratory-muscles|respiratory muscles]] are skeletal muscle, which is why diseases of nerve and muscle can stop breathing.',
            ],
          },
          {
            title: 'Cardiac and smooth muscle',
            body: [
              'Cardiac muscle is striated like skeletal muscle, but its cells are short, branched and joined end to end by intercalated discs that pass the electrical signal from cell to cell. It beats without a nerve command because pacemaker cells start each beat; nerves and hormones only change the rate and force.',
              'Smooth muscle has no stripes. Its small spindle-shaped cells line blood vessels, airways, the gut, the bladder and the uterus. It is involuntary, driven by the autonomic nerves, hormones, stretch and local chemicals, and it can hold tension for a long time at little energy cost. See [[phys.smooth-muscle-contraction]].',
              'Misconception: "involuntary muscle is weak muscle." The uterus in labor and the heart are both involuntary and both powerful.',
            ],
          },
          {
            title: 'What skeletal muscle does besides move',
            body: [
              'Holds posture and stabilises joints, even when nothing appears to move.',
              'Makes heat. Shivering is skeletal muscle contracting only to warm the body; uncontrolled heat production by muscle is the danger in [[cond.malignant-hyperthermia|malignant hyperthermia]].',
              'Stores fuel and protein. Muscle holds glycogen and takes up glucose after a meal, and it is the body’s main protein reserve in illness ([[phys.muscle-metabolism]]).',
              'Holds potassium and other cell contents. When many fibers break down at once these spill into the blood: [[cond.rhabdomyolysis|rhabdomyolysis]].',
            ],
          },
        ],
        activity: {
          id: 'tool.body-atlas',
          prompt:
            'Open the muscular system in the body atlas. Find one muscle that moves a limb and one skeletal muscle used for breathing, then name an organ whose wall is smooth muscle.',
        },
        checks: [
          check(`${FOUND}.three-kinds-of-muscle`, 1, 'Kinds of muscle', 'recall', 1,
            'Which kind of muscle is striated, has cells joined by intercalated discs and contracts without a nerve command?',
            ['Skeletal muscle', 'Smooth muscle', 'Cardiac muscle', 'The diaphragm'],
            2,
            'Cardiac muscle is striated, electrically coupled through intercalated discs and paced from within. The diaphragm is tempting because it works without thought, but it is skeletal muscle and stops if its nerve supply fails.',
            ['anat.smooth-and-cardiac-muscle', 'anat.skeletal-muscle-structure'], [OPENSTAX]),
          check(`${FOUND}.three-kinds-of-muscle`, 2, 'Kinds of muscle', 'interpretation', 1,
            'A disease that blocks the signal from motor nerves to muscle can stop a person breathing. Why?',
            [
              'The muscles of breathing are skeletal muscle and contract only on a nerve command',
              'The lungs are made of smooth muscle that the disease also paralyses',
              'The heart needs motor nerves to beat, so oxygen delivery stops',
              'Breathing muscle is a fourth kind of muscle with its own nerves',
            ],
            0,
            'The diaphragm and intercostal muscles are skeletal muscle, so they depend on their motor nerves and the neuromuscular junction. The lungs themselves do not pull air in, and the heart paces itself.',
            ['anat.respiratory-muscles', 'find.respiratory-muscle-weakness'], [OPENSTAX]),
          check(`${FOUND}.three-kinds-of-muscle`, 3, 'Kinds of muscle', 'recall', 1,
            'Which statement about smooth muscle is correct?',
            [
              'It is striated and under voluntary control',
              'It is found only in the heart',
              'It attaches to bone through tendons',
              'It lines blood vessels and hollow organs and can hold tension for long periods',
            ],
            3,
            'Smooth muscle is unstriated, involuntary and built for slow, sustained contraction in the walls of vessels, airways, gut, bladder and uterus.',
            ['phys.smooth-muscle-contraction', 'anat.smooth-and-cardiac-muscle'], [OPENSTAX]),
        ],
        summary: [
          'Skeletal muscle is striated and voluntary; cardiac is striated and self-paced; smooth is unstriated and involuntary.',
          'The breathing muscles are skeletal muscle, so nerve and muscle disease can cause respiratory failure.',
          'Skeletal muscle also holds posture, makes heat and stores fuel, protein and potassium.',
        ],
      },
      // 2 ─ muscle to sarcomere
      {
        id: `${FOUND}.muscle-to-sarcomere`,
        title: 'From muscle to sarcomere',
        objectives: [
          'Describe the levels of organisation from a whole muscle down to the sarcomere.',
          'Name the connective tissue layers and explain why fascia matters clinically.',
          'Identify the parts of a sarcomere and say which change length when a muscle shortens.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Bundles within bundles',
            body: [
              'A skeletal muscle is built like a rope. The whole muscle is wrapped in a sheath (epimysium). Inside are bundles of fibers called fascicles, each wrapped in perimysium. Each fiber is a single long cell wrapped in a fine layer (endomysium) that carries capillaries and nerve endings. See [[anat.skeletal-muscle-structure]].',
              'The wrappings merge at each end into the [[anat.tendons|tendon]], so the pull of every fiber reaches the bone.',
              'Groups of muscles are enclosed in tough sheets of [[anat.fascia-and-compartments|fascia]], forming compartments. Fascia stretches very little: swelling inside a compartment raises the pressure and can cut off the blood supply, the mechanism of [[cond.compartment-syndrome|acute compartment syndrome]].',
            ],
          },
          {
            title: 'Inside the fiber',
            body: [
              'Each fiber is packed with myofibrils, long rods made of sarcomeres joined end to end.',
              'The cell membrane (sarcolemma) dips into the fiber as transverse tubules (T-tubules), which carry the electrical signal deep inside. Next to them lies the sarcoplasmic reticulum, a store of calcium. The next lessons show how the two work together ([[phys.excitation-contraction-coupling]]).',
              'A protein called dystrophin anchors the internal skeleton of the fiber to its membrane. Without it the membrane tears during contraction: this is the fault in [[cond.muscular-dystrophy|Duchenne and Becker muscular dystrophy]].',
            ],
          },
          {
            title: 'The sarcomere',
            body: [
              'A [[anat.sarcomere|sarcomere]] runs from one Z disc to the next. Thin filaments (mainly actin) are anchored to the Z discs; thick filaments (myosin) sit in the middle, held at the M line.',
              'The A band is the length of the thick filaments and looks dark. The I band, light, is the part with thin filaments only. The H zone is the centre of the A band where there are thick filaments only.',
              'The giant spring-like protein titin ties each thick filament to the Z disc and gives resting muscle its elastic recoil.',
            ],
          },
          {
            title: 'What moves when muscle shortens',
            body: [
              'The filaments do not shorten. They slide: thin filaments are pulled toward the centre of the sarcomere ([[phys.cross-bridge-cycle]]).',
              'So the Z discs come closer, and the I band and H zone narrow. The A band keeps its length because the thick filaments have not changed.',
              'Millions of sarcomeres shortening a little each, in series, add up to visible movement.',
              'Misconception: "muscles can push." A muscle can only pull on its attachments; pushing movements are other muscles pulling ([[phys.agonists-and-levers]]).',
            ],
          },
        ],
        checks: [
          check(`${FOUND}.muscle-to-sarcomere`, 1, 'Muscle structure', 'recall', 1,
            'Put these in order from largest to smallest.',
            [
              'Fascicle, muscle, myofibril, fiber, sarcomere',
              'Muscle, fascicle, fiber, myofibril, sarcomere',
              'Muscle, fiber, fascicle, sarcomere, myofibril',
              'Muscle, myofibril, fascicle, fiber, sarcomere',
            ],
            1,
            'A muscle is made of fascicles, a fascicle of fibers (cells), a fiber of myofibrils, and a myofibril of sarcomeres in series.',
            ['anat.skeletal-muscle-structure', 'anat.sarcomere'], [OPENSTAX]),
          check(`${FOUND}.muscle-to-sarcomere`, 2, 'Muscle structure', 'interpretation', 2,
            'When a sarcomere shortens, which measurement stays the same?',
            [
              'The distance between Z discs',
              'The width of the I band',
              'The width of the H zone',
              'The width of the A band',
            ],
            3,
            'The A band is the length of the thick filaments, which do not change. Sliding of the thin filaments narrows the I band and H zone and brings the Z discs together.',
            ['anat.sarcomere', 'phys.cross-bridge-cycle'], [OPENSTAX]),
          check(`${FOUND}.muscle-to-sarcomere`, 3, 'Muscle structure', 'interpretation', 2,
            'Why can swelling inside a limb muscle group threaten the muscle itself?',
            [
              'The fascia around a compartment barely stretches, so swelling raises the pressure and reduces blood flow',
              'Swollen fibers pull the tendons off the bone',
              'Swelling dilutes the calcium store inside the fibers',
              'The epimysium dissolves when it is stretched',
            ],
            0,
            'Compartments are closed by inelastic fascia; rising pressure inside compresses small vessels and starves muscle and nerve. This is acute compartment syndrome, a surgical emergency.',
            ['anat.fascia-and-compartments', 'cond.compartment-syndrome'], [OPENSTAX]),
        ],
        summary: [
          'Muscle, fascicle, fiber, myofibril, sarcomere: each level is wrapped or anchored so that force reaches the tendon.',
          'Fascia makes closed compartments; pressure inside them can stop blood flow.',
          'In shortening the filaments slide: I band and H zone narrow, the A band does not.',
        ],
      },
      // 3 ─ motor unit and NMJ
      {
        id: `${FOUND}.motor-unit-and-junction`,
        title: 'The motor unit and the neuromuscular junction',
        objectives: [
          'Define a motor unit and explain why unit size differs between muscles.',
          'Describe the steps of transmission at the neuromuscular junction.',
          'Match each step to a disease, toxin or drug that interferes with it.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'The motor unit',
            body: [
              'A [[anat.motor-unit|motor unit]] is one motor neuron and all the muscle fibers it supplies. The cell body lies in the [[anat.spinal-cord|spinal cord]] or brainstem; its axon runs in a [[anat.peripheral-nerves|peripheral nerve]] and branches inside the muscle.',
              'When the neuron fires, every fiber in its unit contracts. The unit is the smallest amount of muscle the nervous system can switch on.',
              'Muscles for fine control, such as those moving the eye, have small units with few fibers per neuron. Powerful muscles such as the thigh have large units with many fibers per neuron.',
            ],
          },
          {
            title: 'The junction, step by step',
            body: [
              'The [[anat.neuromuscular-junction|neuromuscular junction]] is the synapse between the nerve ending and the muscle fiber. The full sequence is on [[phys.neuromuscular-transmission]].',
              'The nerve impulse reaches the ending and opens voltage-gated calcium channels. Calcium entering the ending makes vesicles release the transmitter acetylcholine into the gap.',
              'Acetylcholine binds nicotinic receptors on the folded muscle membrane (the motor end plate). The receptors open, sodium enters and the end plate depolarises.',
              'If the end-plate potential reaches threshold, a muscle action potential spreads along the fiber. Normally far more acetylcholine is released than is needed, a reserve called the safety factor.',
              'The enzyme acetylcholinesterase in the gap breaks acetylcholine down within milliseconds, so one nerve impulse gives one muscle impulse.',
            ],
          },
          {
            title: 'Where it fails',
            body: [
              'Less release: [[cond.botulism|botulism]] toxin stops vesicles from releasing acetylcholine; in [[cond.lambert-eaton-syndrome|Lambert–Eaton syndrome]] antibodies attack the calcium channels of the nerve ending.',
              'Fewer working receptors: in [[cond.myasthenia-gravis|myasthenia gravis]] antibodies, most often against the acetylcholine receptor, reduce the safety factor, so repeated use fails ([[find.fatigable-weakness|fatigable weakness]]).',
              'No breakdown: [[cond.organophosphate-poisoning|organophosphates]] block acetylcholinesterase; acetylcholine builds up, causing twitching ([[find.fasciculations|fasciculations]]) and then weakness.',
              'Drugs use the same steps on purpose: [[drug.acetylcholinesterase-inhibitors]] raise acetylcholine in myasthenia, and neuromuscular blocking drugs such as [[rocuronium]] and [[succinylcholine]] act at the receptor during anesthesia.',
            ],
          },
          {
            title: 'What junction disease looks like',
            body: [
              'Pure weakness: sensation is normal because sensory nerves do not use this synapse.',
              'Often the eyes, face, speech and swallowing are affected early ([[find.bulbar-weakness|bulbar weakness]]), and the breathing muscles can follow.',
              'Misconception: "a nerve shocks the muscle directly." The signal crosses the gap chemically, which is exactly why toxins, antibodies and drugs can interrupt it.',
            ],
          },
        ],
        activity: {
          id: 'tool.neuromuscular-junction-lab',
          prompt:
            'Start with the normal synapse and watch one impulse cross. Then switch on myasthenia gravis, then botulism, then organophosphate exposure. For each, say which step changed and how the response to repeated stimulation differs.',
        },
        checks: [
          check(`${FOUND}.motor-unit-and-junction`, 1, 'Neuromuscular junction', 'recall', 1,
            'What is a motor unit?',
            [
              'One muscle and the tendon it pulls on',
              'One sarcomere and its filaments',
              'One motor neuron and all the muscle fibers it supplies',
              'All the motor neurons that supply one muscle',
            ],
            2,
            'A motor unit is a single motor neuron with every fiber it innervates; all those fibers contract together. All the neurons to one muscle form its motor neuron pool, a different idea.',
            ['anat.motor-unit', 'phys.motor-unit-recruitment'], [OPENSTAX]),
          check(`${FOUND}.motor-unit-and-junction`, 2, 'Neuromuscular junction', 'recall', 2,
            'What triggers release of acetylcholine from the nerve ending?',
            [
              'Calcium entering the nerve ending through voltage-gated channels',
              'Sodium leaving the muscle fiber',
              'Acetylcholinesterase binding to the vesicles',
              'Calcium released from the sarcoplasmic reticulum of the muscle',
            ],
            0,
            'The arriving impulse opens calcium channels in the nerve ending and calcium entry drives vesicle release. Calcium from the sarcoplasmic reticulum acts later, inside the muscle fiber, to start contraction.',
            ['phys.neuromuscular-transmission', 'anat.neuromuscular-junction'], [OPENSTAX]),
          check(`${FOUND}.motor-unit-and-junction`, 3, 'Neuromuscular junction', 'interpretation', 2,
            'A toxin blocks acetylcholinesterase. What happens at the junction first?',
            [
              'No acetylcholine is released, so the muscle is flaccid from the start',
              'Acetylcholine accumulates and overstimulates the receptors, causing twitching before weakness',
              'Receptors are destroyed by antibodies',
              'The muscle action potential cannot enter the T-tubules',
            ],
            1,
            'Without the enzyme, acetylcholine stays in the gap and keeps the end plate depolarised: twitching, then weakness as the fiber stops responding. Blocked release is the pattern of botulism instead.',
            ['cond.organophosphate-poisoning', 'find.fasciculations', 'tool.neuromuscular-junction-lab'], [OPENSTAX]),
        ],
        summary: [
          'A motor unit is one neuron plus its fibers; small units give fine control, large units give power.',
          'Impulse, calcium entry, acetylcholine release, receptor binding, muscle impulse, enzyme breakdown.',
          'Botulism and Lambert–Eaton reduce release, myasthenia reduces working receptors, organophosphates stop breakdown.',
        ],
      },
      // 4 ─ ECC and cross-bridge cycle
      {
        id: `${FOUND}.coupling-and-cross-bridges`,
        title: 'Excitation–contraction coupling and the cross-bridge cycle',
        objectives: [
          'Explain how a muscle action potential leads to calcium release inside the fiber.',
          'Describe the steps of the cross-bridge cycle and the two jobs of ATP.',
          'Explain why relaxation needs energy and what happens when calcium control is lost.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'From electrical signal to calcium',
            body: [
              'The muscle action potential runs along the membrane and down the T-tubules. There a voltage-sensing protein in the tubule wall is linked to a calcium release channel (the ryanodine receptor) on the sarcoplasmic reticulum.',
              'When the sensor detects the impulse, the channel opens and calcium floods out of the store into the fluid around the filaments. This link between excitation and contraction is [[phys.excitation-contraction-coupling|excitation–contraction coupling]].',
              'Skeletal muscle uses its own internal calcium store. Cardiac muscle also needs calcium entering from outside the cell, one of the differences set out on [[anat.smooth-and-cardiac-muscle]].',
            ],
          },
          {
            title: 'Calcium uncovers the binding sites',
            body: [
              'At rest a strand of protein, tropomyosin, lies over the sites on actin where myosin would attach.',
              'Calcium binds to troponin, a protein complex on the thin filament. Troponin changes shape and moves tropomyosin aside, exposing the sites.',
              'Cardiac muscle has its own forms of troponin. When heart muscle is injured they leak into the blood, which is why [[lab.troponin|troponin]] is a blood test for the heart and [[lab.creatine-kinase|creatine kinase]] is the usual one for skeletal muscle.',
            ],
          },
          {
            title: 'The cross-bridge cycle',
            body: [
              'Attach: an energised myosin head binds actin, forming a cross-bridge.',
              'Pull: the head swings (the power stroke) and drags the thin filament toward the centre of the [[anat.sarcomere|sarcomere]].',
              'Release: a new molecule of ATP binds to the head, which lets go of actin.',
              'Re-cock: the head splits the ATP and returns to its energised position, ready to attach further along.',
              'The cycle repeats many times a second for as long as calcium and ATP are present. Details are on [[phys.cross-bridge-cycle]].',
            ],
          },
          {
            title: 'Relaxation costs energy',
            body: [
              'To relax, pumps in the sarcoplasmic reticulum move calcium back into the store, using ATP. Calcium leaves troponin, tropomyosin covers the sites and the cycle stops.',
              'ATP therefore has two jobs: powering the pull, and allowing release and calcium re-uptake. After death ATP runs out, heads cannot detach and the muscles stiffen (rigor mortis).',
              'In [[cond.malignant-hyperthermia|malignant hyperthermia]], certain anesthetic drugs trigger uncontrolled calcium release in susceptible people. Muscle contracts and burns fuel without stopping, producing rigidity, heat, acid and carbon dioxide. [[drug.dantrolene|Dantrolene]] treats it by reducing calcium release from the store.',
              'Misconception: "calcium supplies the energy for contraction." Calcium is the switch; ATP is the fuel.',
            ],
          },
        ],
        checks: [
          check(`${FOUND}.coupling-and-cross-bridges`, 1, 'Contraction', 'recall', 2,
            'What does calcium do to start contraction in skeletal muscle?',
            [
              'It binds myosin and splits ATP',
              'It binds troponin, which moves tropomyosin off the binding sites on actin',
              'It carries the action potential down the T-tubules',
              'It breaks down acetylcholine at the junction',
            ],
            1,
            'Calcium is the switch: bound to troponin it shifts tropomyosin and exposes the myosin-binding sites. The energy comes from ATP split by the myosin head.',
            ['phys.excitation-contraction-coupling', 'phys.cross-bridge-cycle'], [OPENSTAX]),
          check(`${FOUND}.coupling-and-cross-bridges`, 2, 'Contraction', 'interpretation', 2,
            'Why do muscles stiffen some hours after death?',
            [
              'Calcium can no longer leave the sarcoplasmic reticulum',
              'The nerves keep firing without oxygen',
              'The filaments shorten permanently as they dry',
              'Without ATP the myosin heads cannot detach from actin',
            ],
            3,
            'Detaching a cross-bridge requires a fresh ATP molecule. When ATP is gone the heads stay bound and the muscle is rigid until the proteins break down.',
            ['phys.cross-bridge-cycle', 'phys.muscle-metabolism'], [OPENSTAX]),
          check(`${FOUND}.coupling-and-cross-bridges`, 3, 'Contraction', 'interpretation', 3,
            'Under general anesthesia a patient develops rigid muscles, a rising carbon dioxide level and a climbing temperature. Which step of contraction has lost control?',
            [
              'Release of calcium from the sarcoplasmic reticulum',
              'Release of acetylcholine from the nerve ending',
              'Breakdown of acetylcholine in the synaptic gap',
              'Conduction along the motor nerve',
            ],
            0,
            'This is the picture of malignant hyperthermia: triggering anesthetics cause unregulated calcium release inside the fiber, so contraction and metabolism run unchecked. Dantrolene acts on that release.',
            ['cond.malignant-hyperthermia', 'drug.dantrolene'], [OPENSTAX, MH]),
        ],
        summary: [
          'The impulse in the T-tubule opens the calcium store; calcium on troponin uncovers actin.',
          'Myosin heads attach, pull, release with a new ATP and re-cock.',
          'Relaxation needs ATP to pump calcium back; losing calcium control causes rigidity and heat.',
        ],
      },
      // 5 ─ force
      {
        id: `${FOUND}.force`,
        title: 'Force: recruitment, length and velocity',
        objectives: [
          'Explain the two ways the nervous system grades the force of a muscle.',
          'Describe how muscle length and speed of shortening change the force available.',
          'Distinguish isometric, concentric and eccentric contraction with everyday examples.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Grading force: how many units, how fast',
            body: [
              'A single fiber is all or nothing for each impulse, yet you can lift a pen or a suitcase with the same arm. The grading is done by the nervous system ([[phys.motor-unit-recruitment]]).',
              'Recruitment: more [[anat.motor-unit|motor units]] are switched on as more force is needed. Small, fatigue-resistant units come first and large, powerful units last (the size principle).',
              'Rate coding: each unit is fired faster. Twitches arriving before the fiber has relaxed add together (summation); at high rates they fuse into a smooth, strong contraction (tetanus, the physiological term, not the disease [[cond.tetanus|tetanus]]).',
            ],
          },
          {
            title: 'Length matters',
            body: [
              'Force depends on how many cross-bridges can form. That depends on the overlap of thick and thin filaments, and so on the length of the [[anat.sarcomere|sarcomere]].',
              'Near resting length overlap is best and force is greatest. Stretched far, the filaments barely overlap; shortened far, they crowd each other. Both give less active force ([[phys.length-tension-relationship]]).',
              'This is why grip is weak with the wrist fully bent forward, and why strength is tested with the joint in a standard mid position ([[proc.manual-muscle-testing]]).',
            ],
          },
          {
            title: 'Speed matters',
            body: [
              'The faster a muscle shortens, the less force it can produce: a light load can be moved quickly, a heavy one only slowly.',
              'At zero speed the muscle holds its maximum isometric force. If the load is greater still, the muscle is lengthened while active and can resist with even more force.',
            ],
          },
          {
            title: 'Three kinds of contraction',
            body: [
              'Isometric: tension without a change in length, as in holding a bag still or gripping.',
              'Concentric: the muscle shortens while pulling, as the biceps does when lifting the bag.',
              'Eccentric: the muscle lengthens while resisting, as the biceps does when lowering the bag, or the thigh does walking downhill. See [[phys.contraction-types]].',
              'Eccentric work gives high force with fewer active fibers, so each fiber is loaded harder. It is the usual setting for [[cond.muscle-strain|muscle strain]] and for [[cond.delayed-onset-muscle-soreness|delayed-onset muscle soreness]].',
              'Misconception: "a muscle is only working when the joint moves." Posture is held by isometric contraction all day.',
            ],
          },
        ],
        activity: {
          id: 'tool.muscle-action-explorer',
          prompt:
            'Choose the elbow and the movement flexion. Note the prime mover, the antagonist and the synergists. Then use the contraction-type toggle to see the same muscle working concentrically, eccentrically and isometrically, and say which everyday action matches each.',
        },
        checks: [
          check(`${FOUND}.force`, 1, 'Force', 'recall', 1,
            'How does the nervous system make a muscle pull harder?',
            [
              'It makes each impulse in the muscle fiber larger',
              'It releases calcium directly from the nerve into the fiber',
              'It lengthens the thick filaments',
              'It recruits more motor units and fires them at a higher rate',
            ],
            3,
            'Force is graded by recruitment and by firing rate. The action potential of a fiber is all or nothing and the filaments have a fixed length.',
            ['phys.motor-unit-recruitment', 'anat.motor-unit'], [OPENSTAX]),
          check(`${FOUND}.force`, 2, 'Force', 'interpretation', 2,
            'Which describes the quadriceps (front of thigh) while a person slowly sits down into a chair?',
            [
              'Relaxed, because gravity does the work',
              'Concentric contraction',
              'Eccentric contraction',
              'Isometric contraction',
            ],
            2,
            'The knee bends while the quadriceps resists gravity, so the muscle lengthens under tension: eccentric. It would be concentric when standing up and isometric when holding a half squat.',
            ['phys.contraction-types', 'tool.muscle-action-explorer'], [OPENSTAX]),
          check(`${FOUND}.force`, 3, 'Force', 'interpretation', 2,
            'Why is active force lower when a muscle is stretched well beyond its resting length?',
            [
              'Thick and thin filaments overlap less, so fewer cross-bridges can form',
              'The motor units stop firing when stretched',
              'ATP cannot reach stretched sarcomeres',
              'Titin breaks at long lengths',
            ],
            0,
            'Active force follows filament overlap. At long sarcomere lengths few myosin heads can reach actin; passive elastic tension rises, but active force falls.',
            ['phys.length-tension-relationship', 'anat.sarcomere'], [OPENSTAX]),
        ],
        summary: [
          'Force is graded by recruiting more motor units, small first, and by firing them faster.',
          'Force is greatest near resting length and falls as shortening speed rises.',
          'Isometric holds, concentric shortens, eccentric lengthens under load and is where most strains and soreness arise.',
        ],
      },
      // 6 ─ energy, fatigue, adaptation
      {
        id: `${FOUND}.energy-fatigue-adaptation`,
        title: 'Energy, fatigue and adaptation',
        objectives: [
          'Describe the energy systems muscle uses and when each dominates.',
          'Compare the main fiber types.',
          'Explain how muscle responds to training, disuse and injury.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Three ways to make ATP',
            body: [
              'Muscle stores only enough ATP for a few seconds of hard work, so it must be remade continuously ([[phys.muscle-metabolism]]).',
              'Creatine phosphate hands its phosphate to make ATP at once. It covers the first seconds of maximal effort. The enzyme that does this, [[lab.creatine-kinase|creatine kinase]], leaks into blood when muscle is damaged.',
              'Anaerobic glycolysis breaks glucose or stored glycogen down without oxygen. It is fast but yields little ATP and produces [[lab.lactate|lactate]]; it dominates in efforts lasting from seconds to a minute or two.',
              'Aerobic metabolism in mitochondria burns glucose and fat with oxygen. It is slower but yields far more ATP and sustains long activity.',
              'The systems overlap rather than switch. Inherited faults in these pathways cause exercise intolerance and cramps: the [[cond.metabolic-myopathy|metabolic myopathies]].',
            ],
          },
          {
            title: 'Fiber types',
            body: [
              'Slow (type I) fibers are rich in mitochondria and in myoglobin, the oxygen-holding protein of muscle. They contract slowly, resist fatigue and suit posture and endurance.',
              'Fast (type II) fibers contract quickly and powerfully. Some are fairly fatigue-resistant; the fastest rely on glycolysis and tire quickly.',
              'Every muscle is a mix, and all fibers of one motor unit are the same type ([[anat.muscle-fiber-types]]).',
            ],
          },
          {
            title: 'Fatigue',
            body: [
              '[[phys.muscle-fatigue|Fatigue]] is a reversible fall in the force a muscle can produce. It has several causes acting together: changes in ions and metabolites inside the fiber that impair calcium release and cross-bridges, fuel depletion in long efforts, and reduced drive from the nervous system.',
              'Misconception: "lactic acid causes the soreness two days later." Lactate clears within about an hour of exercise. Soreness that peaks a day or two later is [[cond.delayed-onset-muscle-soreness|delayed-onset muscle soreness]] from microscopic strain.',
              'Normal fatigue recovers with rest in minutes to hours. Weakness that appears with brief repeated use and recovers with short rest suggests a junction problem ([[find.fatigable-weakness]]).',
            ],
          },
          {
            title: 'Use it, lose it, repair it',
            body: [
              'Resistance training enlarges fibers by adding contractile protein (hypertrophy). Endurance training adds mitochondria and capillaries more than size.',
              'Unused muscle shrinks (atrophy) within days to weeks: after a cast, bed rest or critical illness ([[cond.icu-acquired-weakness|ICU-acquired weakness]]), and gradually with age ([[cond.sarcopenia|sarcopenia]]). Muscle that has lost its nerve wastes faster still. See [[phys.muscle-hypertrophy-and-atrophy]].',
              'Skeletal muscle fibers do not divide. Repair depends on satellite cells, stem cells lying beside the fibers, which multiply and fuse with damaged fibers. Large injuries heal partly with scar ([[phys.muscle-repair]]).',
            ],
          },
        ],
        checks: [
          check(`${FOUND}.energy-fatigue-adaptation`, 1, 'Energy and adaptation', 'recall', 1,
            'Which energy source supplies most of the ATP during a walk lasting an hour?',
            [
              'Stored ATP alone',
              'Aerobic metabolism of glucose and fat',
              'Creatine phosphate',
              'Anaerobic glycolysis',
            ],
            1,
            'Sustained activity runs on aerobic metabolism. Stored ATP and creatine phosphate last only seconds, and anaerobic glycolysis dominates only brief intense efforts.',
            ['phys.muscle-metabolism'], [OPENSTAX]),
          check(`${FOUND}.energy-fatigue-adaptation`, 2, 'Energy and adaptation', 'recall', 2,
            'Which fibers best suit holding posture for hours?',
            [
              'Fast glycolytic fibers, because they are strongest',
              'Any fiber, because posture needs no energy',
              'Slow oxidative (type I) fibers, rich in mitochondria and myoglobin',
              'Cardiac fibers',
            ],
            2,
            'Type I fibers make ATP aerobically and resist fatigue, which suits continuous low-force work. Fast glycolytic fibers are powerful but tire quickly.',
            ['anat.muscle-fiber-types', 'phys.muscle-fatigue'], [OPENSTAX]),
          check(`${FOUND}.energy-fatigue-adaptation`, 3, 'Energy and adaptation', 'interpretation', 2,
            'A leg comes out of a cast after six weeks visibly thinner. What best explains this?',
            [
              'The number of muscle fibers has halved',
              'The motor nerve was cut by the cast',
              'Satellite cells have turned the muscle into scar',
              'Fibers have lost contractile protein through disuse and can regain it with loading',
            ],
            3,
            'Disuse atrophy is shrinkage of fibers, not loss of fibers, and it is largely reversible with progressive exercise. Denervation would give weakness in the pattern of one nerve.',
            ['phys.muscle-hypertrophy-and-atrophy', 'find.muscle-atrophy', 'proc.physical-therapy'], [OPENSTAX]),
        ],
        summary: [
          'Creatine phosphate for seconds, glycolysis for short hard efforts, aerobic metabolism for endurance.',
          'Slow fibers resist fatigue; fast fibers give power.',
          'Fibers enlarge with loading, shrink with disuse and are repaired by satellite cells.',
        ],
      },
    ],
  },
  // ─── Course 2: Assessing muscle and strength ──────────────────────────────
  {
    id: ASSESS,
    system: 'muscular',
    title: 'Assessing muscle and strength',
    summary:
      'How to take a history of weakness, pain and cramps, grade strength, read the pattern of weakness and use creatine kinase, urine tests and electromyography without over-reading them.',
    audience:
      'Students and clinicians of every role who examine patients, from EMT to physician. Assumes the foundations course or equivalent knowledge of the motor unit and neuromuscular junction.',
    level: 'core',
    prerequisites: [FOUND],
    sources: [OPENSTAX, RHABDO, MG, ICU, SARC, STATIN],
    review: 'draft',
    lessons: [
      // 1 ─ history
      {
        id: `${ASSESS}.history`,
        title: 'History of weakness, pain and cramps',
        objectives: [
          'Separate true weakness from tiredness, pain and breathlessness by the questions asked.',
          'Use time course, distribution and function to narrow the cause.',
          'Recognize the answers that call for urgent escalation.',
        ],
        minutes: 9,
        sections: [
          {
            title: 'What does "weak" mean to this person?',
            body: [
              'People say "weak" for several different things. True [[find.muscle-weakness|muscle weakness]] is loss of force: a task cannot be done even on the first try. Fatigue is a sense of tiredness with normal force on testing. Pain, stiffness, breathlessness and low mood can each stop an activity without weakness.',
              'Ask for a concrete task that has become impossible, and what stops it: "the leg will not lift" is different from "it hurts too much" or "I run out of breath".',
            ],
          },
          {
            title: 'Time course and distribution',
            body: [
              'Onset over minutes to hours suggests a vascular, toxic or electrolyte cause, for example [[cond.ischemic-stroke|stroke]] or [[cond.periodic-paralysis|periodic paralysis]] with a low [[lab.potassium|potassium]]. Days: [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]], [[cond.botulism|botulism]], [[cond.rhabdomyolysis|rhabdomyolysis]]. Weeks to months: [[cond.inflammatory-myopathy|inflammatory]], endocrine or [[cond.drug-induced-myopathy|drug-induced myopathy]]. Years: [[cond.muscular-dystrophy|dystrophies]].',
              'Shoulder and hip muscles ([[find.proximal-weakness|proximal weakness]]): trouble rising from a low chair, climbing stairs, washing or combing hair.',
              'Hands and feet (distal): tripping on kerbs, trouble with buttons, jars and keys.',
              'Variation through the day, worse with use and better after rest, with drooping eyelids or double vision: [[find.fatigable-weakness|fatigable weakness]].',
            ],
          },
          {
            title: 'Pain, cramps and urine',
            body: [
              '[[find.myalgia|Muscle pain]] is common and usually benign: unaccustomed exercise, viral illness. Ask whether there is weakness as well, and about swelling.',
              '[[find.muscle-cramps|Cramps]] are sudden, painful, visible contractions. Ask about triggers (exercise, night, heat, fluid loss) and medicines; cramps or pain that reliably appear during exercise raise the question of a [[cond.metabolic-myopathy|metabolic myopathy]].',
              'Always ask the color of the urine. Tea- or cola-colored urine after exertion, a long lie, a seizure or a crush injury suggests [[find.myoglobinuria|myoglobin in the urine]].',
              'Medicines and substances: statins, glucocorticoids, new drug combinations, alcohol, recreational drugs. Family history: similar weakness, early cataracts or heart rhythm problems ([[cond.myotonic-dystrophy|myotonic dystrophy]]), reactions to anesthesia ([[cond.malignant-hyperthermia|malignant hyperthermia]]).',
            ],
          },
          {
            title: 'Answers that change the pace',
            body: [
              'Breathlessness lying flat, a weak cough, or speaking in short phrases: possible [[find.respiratory-muscle-weakness|respiratory muscle weakness]].',
              'Choking on drinks, a nasal or slurred voice, trouble chewing: [[find.bulbar-weakness|bulbar weakness]] with a risk of aspiration.',
              'Rapid progression over hours to days, dark urine, or severe limb pain with a tight swollen compartment ([[find.pain-on-passive-stretch]]).',
              'New trouble passing urine or numbness around the saddle area with back pain points to the spinal cord or nerve roots ([[cond.cauda-equina-syndrome|cauda equina syndrome]]), not to muscle.',
            ],
          },
        ],
        checks: [
          check(`${ASSESS}.history`, 1, 'History', 'interpretation', 1,
            'A patient says the legs are "weak". Which answer most suggests true proximal muscle weakness?',
            [
              '"I feel tired all day but can do everything if I push"',
              '"My knees hurt too much on the stairs"',
              '"I have to push off with my arms to get out of a low chair"',
              '"I get out of breath after one flight"',
            ],
            2,
            'Needing the arms to rise from a chair is loss of force in the hip and thigh muscles. The other answers describe fatigue, pain and breathlessness, each of which limits activity without weakness.',
            ['find.proximal-weakness', 'find.muscle-weakness'], [OPENSTAX]),
          check(`${ASSESS}.history`, 2, 'History', 'safety', 2,
            'Which answer from a patient with several days of worsening weakness needs the most urgent response?',
            [
              '"I can only say a few words before I need another breath"',
              '"My thighs ache after the gym"',
              '"I get calf cramps at night"',
              '"It has been slowly getting harder to open jars this year"',
            ],
            0,
            'Speaking in short phrases suggests failing respiratory muscles, which can worsen quickly and silently. The other answers describe benign or slowly progressive problems.',
            ['find.respiratory-muscle-weakness', 'proc.bedside-respiratory-muscle-testing'], [MG]),
          check(`${ASSESS}.history`, 3, 'History', 'interpretation', 2,
            'After a first military-style fitness session a young adult has very painful, swollen thighs and passes cola-colored urine. What does the urine suggest?',
            [
              'Dehydration only; no test is needed',
              'A urinary infection from exercise',
              'Normal clearance of lactate',
              'Myoglobin from broken-down muscle, which calls for prompt medical assessment',
            ],
            3,
            'Dark urine with severe muscle pain and swelling after unaccustomed exertion suggests rhabdomyolysis with myoglobin in the urine, which can injure the kidneys. Ordinary soreness does not darken the urine.',
            ['find.myoglobinuria', 'cond.rhabdomyolysis'], [RHABDO]),
        ],
        summary: [
          'Pin down what "weak" means with a task that cannot be done.',
          'Time course and distribution narrow the cause; always ask about urine color, medicines and family.',
          'Breathing, swallowing, rapid progression and dark urine set the pace.',
        ],
      },
      // 2 ─ MRC scale
      {
        id: `${ASSESS}.strength-testing`,
        title: 'Strength testing and the MRC scale',
        objectives: [
          'Grade muscle power from 0 to 5 on the Medical Research Council (MRC) scale.',
          'Test a muscle group in a way that is repeatable and compares sides.',
          'State the limits of manual strength testing.',
        ],
        minutes: 9,
        sections: [
          {
            title: 'The six grades',
            body: [
              'The Medical Research Council scale is the common language for power. It is described in full on [[proc.manual-muscle-testing]].',
              '0: no contraction. 1: a flicker of contraction seen or felt, but no movement.',
              '2: movement only when gravity is taken away, for example sliding the limb along the bed.',
              '3: movement against gravity but not against added resistance.',
              '4: movement against gravity and some resistance, but weaker than expected. 5: normal power.',
              'The key bedside steps are therefore: any contraction? Can it beat gravity? Can it beat me?',
            ],
          },
          {
            title: 'A repeatable technique',
            body: [
              'Look first: wasting ([[find.muscle-atrophy]]), twitching ([[find.fasciculations]]), posture.',
              'Fix the joint above, place the limb in a mid position, and ask the person to hold while you try to overcome them ("do not let me move you"). Apply force gradually, near the end of the lever.',
              'Compare left with right, and proximal with distal. Use the same muscles each time; a common screen is shoulder abduction, elbow flexion and extension, wrist extension, grip, hip flexion, knee extension and ankle dorsiflexion.',
              'Record the movement and the grade, for example "hip flexion 4/5 both sides". Knowing which muscle and nerve root make each movement turns a weak movement into a location ([[phys.agonists-and-levers]]).',
            ],
          },
          {
            title: 'Things that mislead',
            body: [
              'Pain: a painful joint or muscle gives way before true power is reached. Record "limited by pain".',
              'Effort and understanding: fear, confusion and sedation all lower the grade.',
              'Your own strength: a strong examiner may miss mild weakness in a large muscle such as the quadriceps. Functional tests, rising from a chair or from a squat, standing on toes and heels, are more sensitive there.',
              'Grade 4 covers a very wide range, from barely beating resistance to nearly normal, so the scale is coarse for following small changes.',
            ],
          },
          {
            title: 'Where it is used',
            body: [
              'Following a patient over hours or days: a falling grade in [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]] or [[cond.myasthenic-crisis|myasthenic crisis]] is a warning even before breathing changes.',
              'In intensive care, a sum of MRC grades over standard muscle groups in an awake, cooperative patient is a recognised way to identify [[cond.icu-acquired-weakness|ICU-acquired weakness]].',
              'Limb power does not measure the breathing muscles. Those need their own tests ([[proc.bedside-respiratory-muscle-testing]]).',
            ],
          },
        ],
        activity: {
          id: 'tool.muscle-action-explorer',
          prompt:
            'For each movement in the screening list (shoulder abduction, elbow flexion, wrist extension, hip flexion, knee extension, ankle dorsiflexion) find the prime mover, its nerve and root level. Then try the quiz mode: given a weak movement, name the muscle or nerve affected.',
        },
        checks: [
          check(`${ASSESS}.strength-testing`, 1, 'Strength testing', 'interpretation', 1,
            'A patient lying on the back can slide the heel up the bed to bend the hip but cannot lift the leg off the bed. What is the MRC grade for hip flexion?',
            ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4'],
            1,
            'Movement with gravity eliminated but not against gravity is grade 2. Lifting the leg off the bed would be at least grade 3.',
            ['proc.manual-muscle-testing'], [ICU]),
          check(`${ASSESS}.strength-testing`, 2, 'Strength testing', 'interpretation', 2,
            'An examiner cannot overcome a patient’s knee extension on the couch, yet the patient cannot rise from a squat. What is the best interpretation?',
            [
              'The patient is not trying',
              'Power is normal; the problem must be balance',
              'The squat test is unreliable and should be ignored',
              'Mild weakness of a large muscle can be missed by manual testing; the functional test is more sensitive',
            ],
            3,
            'The quadriceps is stronger than an examiner’s arm, so manual testing detects only marked weakness. Functional tests load the muscle with body weight and reveal milder loss.',
            ['proc.manual-muscle-testing', 'find.proximal-weakness'], [OPENSTAX]),
          check(`${ASSESS}.strength-testing`, 3, 'Strength testing', 'safety', 2,
            'A patient with myasthenia gravis has limb power of 4+/5 and says breathing feels harder. Which statement is correct?',
            [
              'Limb power does not predict respiratory muscle strength; breathing needs its own assessment',
              'Good limb power rules out respiratory muscle weakness',
              'Oxygen saturation is the earliest sign of respiratory muscle failure',
              'Strength testing should be repeated in a week',
            ],
            0,
            'Respiratory and bulbar muscles can fail while the limbs remain fairly strong, and oxygen saturation often falls late. Vital capacity and clinical signs are followed instead.',
            ['proc.bedside-respiratory-muscle-testing', 'cond.myasthenic-crisis', 'find.respiratory-muscle-weakness'], [MG]),
        ],
        summary: [
          'MRC grades: 0 none, 1 flicker, 2 gravity removed, 3 against gravity, 4 against some resistance, 5 normal.',
          'Test in a standard position, compare sides and record the movement with the grade.',
          'Pain, effort and examiner strength mislead; limb power says nothing about breathing muscles.',
        ],
      },
      // 3 ─ patterns
      {
        id: `${ASSESS}.patterns-of-weakness`,
        title: 'Patterns of weakness: proximal, distal, fatigable and bulbar',
        objectives: [
          'Recognize the main patterns of weakness at the bedside.',
          'Link each pattern to the most likely level of the problem.',
          'Describe simple bedside tests for fatigable weakness.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Proximal',
            body: [
              '[[find.proximal-weakness|Proximal weakness]] is symmetrical weakness of the shoulder and hip muscles. It is the typical pattern of muscle disease (myopathy).',
              'Causes to think of: [[cond.inflammatory-myopathy|inflammatory myopathy]], [[cond.drug-induced-myopathy|drug-induced myopathy]] (statins, glucocorticoids), endocrine disease such as [[cond.hypothyroidism|hypothyroidism]] and [[cond.cushing-syndrome|Cushing syndrome]], and the [[cond.muscular-dystrophy|muscular dystrophies]].',
              'Signs: arms needed to stand from a chair, a waddling walk, and in children climbing up the legs with the hands to stand (Gowers sign).',
            ],
          },
          {
            title: 'Distal',
            body: [
              'Weakness of the hands and feet, often with numbness or tingling, usually means a problem of the long nerves ([[cond.peripheral-neuropathy|peripheral neuropathy]]) rather than of muscle.',
              'Signs: foot drop, weak grip, wasting of the small hand muscles.',
              'Exceptions exist. [[cond.myotonic-dystrophy|Myotonic dystrophy]] is a muscle disease that affects the face, forearms, hands and ankles first, with slow relaxation of grip ([[find.myotonia|myotonia]]).',
            ],
          },
          {
            title: 'Fatigable',
            body: [
              '[[find.fatigable-weakness|Fatigable weakness]] gets worse over seconds to minutes of use and recovers with brief rest. It points to the [[anat.neuromuscular-junction|neuromuscular junction]], above all [[cond.myasthenia-gravis|myasthenia gravis]].',
              'The eyes usually declare it: a drooping eyelid (ptosis) and double vision that vary through the day.',
              'Bedside tests: sustained upward gaze for about a minute makes ptosis worse; repeated shoulder abduction weakens; counting aloud makes the voice fade. In the [[proc.ice-pack-test|ice pack test]] cooling a drooping eyelid for a few minutes improves it.',
              '[[cond.lambert-eaton-syndrome|Lambert–Eaton syndrome]] differs: proximal leg weakness, reduced reflexes and a dry mouth, with strength that may briefly improve after a short effort.',
            ],
          },
          {
            title: 'Bulbar and respiratory',
            body: [
              '[[find.bulbar-weakness|Bulbar weakness]] affects the muscles of speech, chewing and swallowing: a nasal or slurred voice, fluid coming back through the nose, coughing on drinks, a jaw that tires during a meal. The danger is aspiration and loss of the airway ([[find.dysphagia|dysphagia]]).',
              '[[find.respiratory-muscle-weakness|Respiratory muscle weakness]] shows as fast shallow breathing, breathlessness lying flat, a weak cough, use of neck muscles and, with a weak diaphragm, the abdomen moving inward on inspiration.',
              'Both can occur in junction disease, [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]], [[cond.amyotrophic-lateral-sclerosis|amyotrophic lateral sclerosis]] and [[cond.botulism|botulism]], and both can outpace limb weakness.',
              'Misconception: "a normal oxygen saturation means the breathing muscles are coping." Saturation often stays normal until late; carbon dioxide rises first.',
            ],
          },
        ],
        activity: {
          id: 'tool.neuromuscular-junction-lab',
          prompt:
            'Select myasthenia gravis and run repetitive stimulation: watch the response fall with each stimulus (decrement). Then select Lambert–Eaton syndrome and compare. Relate each trace to what you would see at the bedside.',
        },
        checks: [
          check(`${ASSESS}.patterns-of-weakness`, 1, 'Patterns of weakness', 'interpretation', 2,
            'Symmetrical difficulty climbing stairs and lifting the arms above the head, with normal sensation and normal reflexes, most suggests a problem at which level?',
            ['Muscle', 'Peripheral nerve', 'Spinal cord', 'Brain'],
            0,
            'Symmetrical proximal weakness without sensory change and with preserved reflexes is the pattern of myopathy. Nerve disease usually starts distally with sensory symptoms and reduced reflexes.',
            ['find.proximal-weakness', 'cond.inflammatory-myopathy', 'cond.drug-induced-myopathy'], [OPENSTAX]),
          check(`${ASSESS}.patterns-of-weakness`, 2, 'Patterns of weakness', 'interpretation', 2,
            'A patient has a drooping eyelid and double vision that are absent on waking and worse by evening. Which bedside finding would support a neuromuscular junction disorder?',
            [
              'Numbness of the forehead on the same side',
              'A fixed, dilated pupil',
              'Ptosis that worsens during a minute of sustained upward gaze and improves after rest or cooling',
              'Weakness of one arm and one leg on the opposite side',
            ],
            2,
            'Variation with use and rest is the mark of junction disease; sustained upgaze and the ice pack test bring it out. Pupil or sensory changes point elsewhere, because the junction disorder myasthenia gravis spares both.',
            ['find.fatigable-weakness', 'proc.ice-pack-test', 'cond.myasthenia-gravis'], [MG]),
          check(`${ASSESS}.patterns-of-weakness`, 3, 'Patterns of weakness', 'safety', 2,
            'A patient with new generalized weakness has a wet, gurgling voice and coughs each time they sip water. What is the most important immediate concern?',
            [
              'Dehydration from not drinking enough',
              'Anxiety about swallowing',
              'A sore throat',
              'Bulbar weakness with risk of aspiration and airway compromise',
            ],
            3,
            'A wet voice and coughing on fluids mean secretions and drinks are reaching the airway. Oral intake is stopped and the airway and breathing are assessed urgently.',
            ['find.bulbar-weakness', 'find.dysphagia', 'find.respiratory-muscle-weakness'], [MG]),
        ],
        summary: [
          'Proximal and symmetrical suggests muscle; distal with sensory change suggests nerve.',
          'Weakness that worsens with use, with ptosis and double vision, suggests the neuromuscular junction.',
          'Bulbar and respiratory weakness can outrun limb weakness and oxygen saturation.',
        ],
      },
      // 4 ─ tone and reflexes
      {
        id: `${ASSESS}.tone-and-reflexes`,
        title: 'Tone, reflexes and telling nerve from muscle',
        objectives: [
          'Explain what muscle tone and a tendon reflex test.',
          'Distinguish upper motor neuron, lower motor neuron, junction and muscle patterns.',
          'Distinguish spasticity from rigidity.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Tone and the stretch reflex',
            body: [
              'Tone is the resistance felt when a relaxed limb is moved by the examiner. It reflects the stiffness of the muscle itself and the activity of the stretch reflex.',
              'Stretch sensors inside muscle (spindles) signal length; sensors in tendons signal tension. A tap on a tendon stretches the spindles and the [[anat.spinal-cord|spinal cord]] answers with a brief contraction: the tendon reflex ([[phys.muscle-tone-and-spindles]], [[phys.spinal-reflexes]]).',
              'Pathways from the brain normally restrain this reflex ([[phys.motor-pathways]]).',
            ],
          },
          {
            title: 'Four levels, four patterns',
            body: [
              'Upper motor neuron (brain or spinal cord, for example [[cond.ischemic-stroke|stroke]] or [[cond.spinal-cord-injury|spinal cord injury]]): increased tone, brisk reflexes, an upgoing big toe when the sole is stroked, little wasting at first. Reflexes can be reduced in the first hours to days.',
              'Lower motor neuron (the motor neuron or its axon, for example [[cond.peripheral-neuropathy|neuropathy]] or [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]]): low tone, reduced or absent reflexes, wasting and sometimes [[find.fasciculations|fasciculations]]; sensory loss when a mixed nerve is involved.',
              'Neuromuscular junction: normal tone and sensation, reflexes usually preserved in [[cond.myasthenia-gravis|myasthenia gravis]], weakness that varies with use.',
              'Muscle: proximal weakness, normal sensation, reflexes preserved until weakness is advanced.',
            ],
          },
          {
            title: 'Spasticity and rigidity',
            body: [
              'Both are increased tone ([[find.spasticity-and-rigidity]]). Spasticity depends on speed: a quick stretch meets a catch that then gives way. It accompanies upper motor neuron damage.',
              'Rigidity is the same at any speed and throughout the movement, like bending a lead pipe. It is typical of [[cond.parkinson-disease|Parkinson disease]].',
              'Severe generalized rigidity with fever is an emergency pattern: [[cond.neuroleptic-malignant-syndrome|neuroleptic malignant syndrome]], [[cond.malignant-hyperthermia|malignant hyperthermia]]. Painful spasms set off by noise or touch with a locked jaw suggest [[cond.tetanus|tetanus]].',
            ],
          },
          {
            title: 'Putting it together',
            body: [
              'Ask four questions: where is the weakness, what is the tone, what are the reflexes, is sensation normal?',
              'Wasting with fasciculations and reduced reflexes points to the lower motor neuron; wasting alone, in proportion to weakness, can be muscle disease or disuse ([[find.muscle-atrophy]]).',
              'Mixed upper and lower motor neuron signs without sensory loss raise [[cond.amyotrophic-lateral-sclerosis|amyotrophic lateral sclerosis]].',
              'Misconception: "fasciculations mean motor neuron disease." Twitches of the eyelid or calf are common in healthy people; they matter when weakness or wasting accompanies them.',
            ],
          },
        ],
        activity: {
          id: 'tool.dermatome-reflex-lab',
          prompt:
            'Test the biceps, triceps, knee and ankle reflexes in the lab and note the root level of each. Then decide what you would expect at each reflex in a pure muscle disease compared with a nerve root lesion.',
        },
        checks: [
          check(`${ASSESS}.tone-and-reflexes`, 1, 'Tone and reflexes', 'interpretation', 2,
            'Weak legs with low tone, absent ankle and knee reflexes and tingling feet, developing over five days. Which level is most likely?',
            [
              'Muscle',
              'Peripheral nerve (lower motor neuron)',
              'Neuromuscular junction',
              'Brain',
            ],
            1,
            'Low tone, lost reflexes and sensory symptoms place the problem in the peripheral nerves; over days this pattern raises Guillain–Barré syndrome. Muscle and junction disease spare sensation and usually keep reflexes.',
            ['cond.guillain-barre-syndrome', 'phys.spinal-reflexes', 'find.muscle-weakness'], [OPENSTAX]),
          check(`${ASSESS}.tone-and-reflexes`, 2, 'Tone and reflexes', 'recall', 2,
            'What distinguishes spasticity from rigidity on examination?',
            [
              'Spasticity is painless and rigidity is painful',
              'Spasticity affects only the arms',
              'Spasticity increases with the speed of stretch and may suddenly give way; rigidity is constant at any speed',
              'Rigidity disappears when the patient is distracted',
            ],
            2,
            'Spasticity is velocity-dependent resistance from an overactive stretch reflex after upper motor neuron damage. Rigidity is uniform resistance throughout the movement.',
            ['find.spasticity-and-rigidity', 'phys.muscle-tone-and-spindles'], [OPENSTAX]),
          check(`${ASSESS}.tone-and-reflexes`, 3, 'Tone and reflexes', 'interpretation', 2,
            'Which set of findings best fits a primary muscle disease?',
            [
              'Proximal weakness, normal sensation, reflexes present',
              'Distal weakness, glove-and-stocking numbness, absent reflexes',
              'Weakness of one side of the body with brisk reflexes',
              'Wasting with widespread fasciculations and brisk reflexes',
            ],
            0,
            'Myopathy weakens proximal muscles and leaves sensation and, until late, reflexes intact. The other sets describe neuropathy, an upper motor neuron lesion and mixed motor neuron disease.',
            ['find.proximal-weakness', 'find.fasciculations', 'cond.peripheral-neuropathy'], [OPENSTAX]),
        ],
        summary: [
          'Tone and tendon reflexes test the stretch reflex and the pathways that restrain it.',
          'Upper motor neuron: stiff and brisk. Lower motor neuron: floppy, wasted, reflexes lost. Junction and muscle: sensation normal, reflexes usually kept.',
          'Spasticity depends on speed of stretch; rigidity does not.',
        ],
      },
      // 5 ─ gait and function
      {
        id: `${ASSESS}.gait-and-function`,
        title: 'Gait and functional assessment',
        objectives: [
          'Describe gait patterns caused by weak muscle groups.',
          'Use simple functional tests of strength and performance.',
          'Relate the findings to fall risk and the choice of support.',
        ],
        minutes: 9,
        sections: [
          {
            title: 'Why watch someone walk',
            body: [
              'Walking loads many muscles in a fixed order ([[phys.gait-cycle]]), so it reveals weakness that a couch examination misses. It also shows what matters to the patient: can they move safely?',
              'Watch rising from the chair, the first steps, the turn and sitting down, not only the straight line ([[proc.gait-assessment]]). Stay close enough to steady the person.',
            ],
          },
          {
            title: 'Gaits of muscle weakness',
            body: [
              'Waddling gait: weak hip abductors cannot hold the pelvis level, so it drops on the side of the lifted leg and the trunk leans over the standing leg (Trendelenburg sign). Seen with [[find.proximal-weakness|proximal weakness]] ([[anat.muscles-of-hip-and-thigh]]).',
              'High-stepping gait: weak ankle dorsiflexors let the foot drop, so the knee is lifted high and the foot slaps down. Usually a nerve or root problem ([[anat.muscles-of-leg-and-foot]]).',
              'Weak quadriceps: the knee is locked straight or pushed back with the hand, and stairs are descended one at a time.',
              'Weak calf: no push-off, and the person cannot rise onto the toes of one leg.',
              'Not every abnormal gait is muscle: stiff scissoring legs suggest spasticity, small shuffling steps [[cond.parkinson-disease|Parkinson disease]], a wide unsteady base the [[anat.cerebellum|cerebellum]] or loss of position sense, and a short stance on one leg pain.',
            ],
          },
          {
            title: 'Simple functional tests',
            body: [
              'Chair rise: stand from a chair several times with arms folded. Slowness or needing the arms shows weak hips and thighs.',
              'Walk on heels (dorsiflexors) and on toes (calf); rise from a squat; step onto a stool.',
              'Grip strength, timed chair stands and walking speed are the kinds of measures used in the European consensus definition of [[cond.sarcopenia|sarcopenia]], where low strength is the first criterion.',
              'In a child, watch getting up from the floor for Gowers sign ([[cond.muscular-dystrophy]]).',
            ],
          },
          {
            title: 'From findings to safety',
            body: [
              'Weakness, slow walking and trouble rising predict falls, and falls in older adults bring fractures such as [[cond.hip-fracture|hip fracture]].',
              'Findings guide [[proc.physical-therapy|physical therapy]] and the choice of [[dev.mobility-aids|mobility aid]]; an aid that is the wrong height or wrongly used can itself cause falls.',
              'Record what the person can do and with what help, for example "walks 10 m with a frame and one person". This is more useful over time than a single grade.',
            ],
          },
        ],
        checks: [
          check(`${ASSESS}.gait-and-function`, 1, 'Gait', 'interpretation', 2,
            'When a patient stands on the left leg, the right side of the pelvis drops. Which muscles are weak?',
            [
              'Right hip abductors',
              'Left quadriceps',
              'Left hip abductors',
              'Right ankle dorsiflexors',
            ],
            2,
            'The hip abductors of the standing leg hold the pelvis level. If the left abductors are weak, the unsupported right side drops: a positive Trendelenburg sign.',
            ['proc.gait-assessment', 'anat.muscles-of-hip-and-thigh'], [OPENSTAX]),
          check(`${ASSESS}.gait-and-function`, 2, 'Gait', 'interpretation', 1,
            'A patient lifts one knee high with each step and the foot slaps the floor. Which movement is weak?',
            [
              'Ankle dorsiflexion (lifting the foot)',
              'Hip extension',
              'Knee flexion',
              'Ankle plantar flexion (pushing off)',
            ],
            0,
            'Foot drop from weak dorsiflexors forces a high step so the toes clear the ground. Weak plantar flexion would instead remove push-off.',
            ['proc.gait-assessment', 'anat.muscles-of-leg-and-foot'], [OPENSTAX]),
          check(`${ASSESS}.gait-and-function`, 3, 'Gait', 'recall', 2,
            'In the revised European consensus on sarcopenia, which finding comes first in identifying probable sarcopenia?',
            [
              'Low body weight',
              'A raised creatine kinase',
              'Slow walking speed alone',
              'Low muscle strength, for example grip strength or chair rise',
            ],
            3,
            'The consensus puts low muscle strength first; low muscle quantity or quality confirms the diagnosis and poor physical performance marks it as severe.',
            ['cond.sarcopenia'], [SARC]),
        ],
        summary: [
          'Gait shows weakness in action: waddling for hip abductors, high-stepping for foot drop.',
          'Chair rise, heel and toe walking and grip are quick functional tests.',
          'Record function and help needed; use it to plan therapy, aids and fall prevention.',
        ],
      },
      // 6 ─ CK, urine, EMG
      {
        id: `${ASSESS}.ck-urine-emg`,
        title: 'Creatine kinase, urine and electromyography in context',
        objectives: [
          'Interpret a creatine kinase result in the light of its many harmless causes.',
          'Explain what a urine dipstick positive for blood without red cells suggests.',
          'Say what electromyography and nerve conduction studies add, and what they cannot show.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Creatine kinase',
            body: [
              '[[lab.creatine-kinase|Creatine kinase]] (CK) is an enzyme inside muscle fibers. A raised blood level means fibers have leaked or broken down; it does not say why.',
              'Harmless rises are common: hard or unaccustomed exercise, an [[proc.intramuscular-injection|intramuscular injection]], a fall, a seizure. Typical values also vary with muscle mass, sex and ancestry, so a mild rise needs context ([[phys.reference-intervals]]).',
              'Very high values, many times the upper limit, occur in [[cond.rhabdomyolysis|rhabdomyolysis]], where the trend over days matters more than one number.',
              'A normal CK does not exclude muscle or junction disease: it is usually normal in glucocorticoid myopathy and [[cond.myasthenia-gravis|myasthenia gravis]].',
              'Muscle also contains [[lab.ast|AST]], [[lab.alt|ALT]] and [[lab.ldh|LDH]]. Raised "liver enzymes" with a raised CK may be coming from muscle.',
            ],
          },
          {
            title: 'Urine and the companion tests',
            body: [
              'Myoglobin released from damaged muscle is filtered by the kidney and can turn the urine dark ([[find.myoglobinuria]]).',
              'A dipstick cannot tell myoglobin from hemoglobin: both read as "blood". A dipstick positive for blood with few or no red cells on [[lab.urine-microscopy|microscopy]] suggests myoglobin or free hemoglobin ([[lab.urinalysis]]). Dark urine is not always present, so a clear sample does not exclude rhabdomyolysis.',
              'When muscle breakdown is suspected, CK is read with [[lab.potassium|potassium]], [[lab.creatinine|creatinine]], [[lab.calcium|calcium]] and [[lab.phosphate|phosphate]], and an ECG if potassium is high ([[hyperkalemia]]). The kidney is the organ at risk ([[cond.acute-kidney-injury|acute kidney injury]]).',
              'For unexplained proximal weakness, [[lab.tsh|thyroid function]] and a medicine review come before specialised tests.',
            ],
          },
          {
            title: 'Electrical tests',
            body: [
              'Nerve conduction studies stimulate a nerve and record the response, showing whether the nerve conducts normally. [[proc.electromyography|Electromyography]] (EMG) records electrical activity from a fine needle in the muscle.',
              'Together they help place the problem: nerve, junction or muscle. In myopathy motor unit signals tend to be small and brief; after nerve damage, surviving units are large.',
              '[[proc.repetitive-nerve-stimulation|Repetitive nerve stimulation]] looks for a falling response (decrement) in junction disease.',
              'They are specialist tests, depend on the operator and timing, and can be normal early. They guide, and do not replace, the bedside pattern. A [[proc.muscle-biopsy|muscle biopsy]] or genetic test may be needed for a final diagnosis.',
            ],
          },
          {
            title: 'A sensible order',
            body: [
              'Pattern from history and examination first; then CK, electrolytes, kidney function, urine and thyroid tests; then electrical tests, imaging or biopsy if the question remains.',
              'Misconception: "a high CK means a heart attack." Cardiac injury is identified with [[lab.troponin|troponin]]; most raised CK comes from skeletal muscle.',
            ],
          },
        ],
        activity: {
          id: 'tool.rhabdo-ck-trends',
          prompt:
            'Run the exertional injury scenario without changing anything and note when creatine kinase peaks compared with potassium and creatinine. Then compare early with delayed fluids. Which curve changes most, and why? The curves are illustrative shapes, not predictions.',
        },
        checks: [
          check(`${ASSESS}.ck-urine-emg`, 1, 'Tests', 'interpretation', 2,
            'A healthy adult has a mildly raised creatine kinase on a routine blood test the morning after a hard weight-training session. They feel well. What is the most reasonable interpretation?',
            [
              'Definite inflammatory myopathy',
              'A recent heart attack',
              'An expected rise after strenuous exercise; repeat after some days of rest if confirmation is wanted',
              'Kidney failure',
            ],
            2,
            'Strenuous exercise commonly raises CK for several days in healthy people. The result is interpreted with symptoms and repeated after rest rather than treated as disease.',
            ['lab.creatine-kinase', 'cond.delayed-onset-muscle-soreness'], [STATIN]),
          check(`${ASSESS}.ck-urine-emg`, 2, 'Tests', 'interpretation', 2,
            'Urine dipstick: strongly positive for blood. Microscopy: no red cells. The patient was found on the floor after many hours. What does this combination suggest?',
            [
              'Myoglobin from muscle breakdown',
              'A kidney stone',
              'A contaminated sample that should be discarded',
              'A urinary tract infection',
            ],
            0,
            'The dipstick reacts to heme in both hemoglobin and myoglobin. Without red cells, and after a long lie, myoglobin from pressure-damaged muscle is likely and CK should be measured.',
            ['find.myoglobinuria', 'lab.urinalysis', 'cond.rhabdomyolysis'], [RHABDO]),
          check(`${ASSESS}.ck-urine-emg`, 3, 'Tests', 'recall', 2,
            'Which statement about a normal creatine kinase is correct?',
            [
              'It excludes all muscle disease',
              'It proves the weakness is psychological',
              'It means electromyography is unnecessary',
              'It can be normal in neuromuscular junction disease and in some myopathies, such as that caused by glucocorticoids',
            ],
            3,
            'CK reflects fiber breakdown, not strength. Disorders that weaken muscle without destroying fibers, including myasthenia gravis and glucocorticoid myopathy, usually leave it normal.',
            ['lab.creatine-kinase', 'cond.drug-induced-myopathy', 'cond.myasthenia-gravis'], [OPENSTAX]),
        ],
        summary: [
          'CK shows muscle fiber leak, not its cause; exercise, injections and falls raise it, and it can be normal in real disease.',
          'Dipstick blood without red cells suggests myoglobin; check potassium and kidney function.',
          'Electrical tests help place the problem at nerve, junction or muscle, after the bedside pattern.',
        ],
      },
    ],
  },
  // ─── Course 3: Common muscle and tendon conditions ────────────────────────
  {
    id: COMMON,
    system: 'muscular',
    title: 'Common muscle and tendon conditions',
    summary:
      'The everyday muscle and tendon problems of clinics, sports fields and wards: what each is, how it presents, what to look for so that a serious cause is not missed, and the reasoning behind usual care.',
    audience:
      'Students and clinicians of every role. Assumes the foundations course; the assessment course is helpful for the examination terms used.',
    level: 'core',
    prerequisites: [FOUND, ASSESS],
    sources: [OPENSTAX, STATIN, SARC, FIBRO, PMR, LBP, RHABDO, ICU],
    review: 'draft',
    lessons: [
      // 1 ─ strains, contusions, DOMS
      {
        id: `${COMMON}.strains-contusions-soreness`,
        title: 'Strains, contusions and delayed-onset soreness',
        objectives: [
          'Distinguish a strain, a contusion and delayed-onset muscle soreness by mechanism and timing.',
          'Describe the principles of early care and graded return to activity.',
          'Recognize features that suggest compartment syndrome or rhabdomyolysis instead.',
        ],
        minutes: 9,
        sections: [
          {
            title: 'Strain: torn from within',
            body: [
              'A [[cond.muscle-strain|muscle strain]] is a tear of muscle fibers from overstretch or overload, usually where muscle meets tendon. It typically happens during a forceful eccentric contraction ([[phys.contraction-types]]): the hamstrings in sprinting, the calf in a sudden push-off.',
              'The person feels a sudden sharp pain or a pull. Severity runs from a few torn fibers (mild pain, full power) through a partial tear (pain, weakness, bruising) to a complete tear (a gap or bunching of muscle and loss of the movement).',
              'A strain injures muscle or tendon; a [[cond.sprain|sprain]] injures a ligament.',
            ],
          },
          {
            title: 'Contusion: crushed from outside',
            body: [
              'A [[cond.muscle-contusion|muscle contusion]] is a bruise from a direct blow, most often to the thigh. Fibers and small vessels are crushed against the bone and blood collects in the muscle.',
              'Most settle over days to weeks. A large collection can limit movement for longer, and occasionally bone forms within the injured muscle during healing.',
              'Bleeding into a closed compartment can raise pressure. Pain that keeps increasing, pain on gently stretching the muscle and a tense limb are warning signs of [[cond.compartment-syndrome|acute compartment syndrome]] ([[find.pain-on-passive-stretch]]). People taking anticoagulants bleed more.',
            ],
          },
          {
            title: 'Delayed-onset muscle soreness',
            body: [
              '[[cond.delayed-onset-muscle-soreness|Delayed-onset muscle soreness]] is the aching, stiff, tender muscle that follows unaccustomed exercise, especially eccentric work such as downhill running. It starts hours later, peaks at about one to three days and clears within about a week.',
              'It reflects microscopic disruption and repair ([[phys.muscle-repair]]), not retained lactate. It needs no treatment beyond gentle activity, and the same exercise causes less soreness next time.',
              'It is not rhabdomyolysis. Severe pain, marked swelling, real weakness or dark urine after exertion need assessment for [[cond.rhabdomyolysis|rhabdomyolysis]] with a [[lab.creatine-kinase|creatine kinase]] and kidney tests.',
            ],
          },
          {
            title: 'Principles of care',
            body: [
              'Early: protect the injured part, limit bleeding and swelling with relative rest, cooling, compression and elevation ([[proc.soft-tissue-injury-first-aid]]). Advice on the details of icing and rest has changed over time and sources differ.',
              'Then: early, pain-guided movement and progressive loading. Long immobilisation weakens muscle and stiffens joints ([[proc.physical-therapy]]).',
              'Pain relief such as [[drug.acetaminophen|acetaminophen]] or [[drug.nsaids|NSAIDs]] is used according to the person and local guidance; NSAIDs have kidney, stomach and bleeding cautions.',
              'Return to sport when movement and strength are restored and sport-specific actions are pain free; returning too early is the main cause of re-injury.',
              'Refer when a complete tear is suspected, a joint cannot be used, or pain and swelling are out of proportion.',
            ],
          },
        ],
        activity: {
          id: 'tool.muscle-action-explorer',
          prompt:
            'Choose the knee and hip and find the hamstrings. Use the contraction-type toggle to see when they work eccentrically during leg swing. Explain why this is the moment a sprinter strains them.',
        },
        checks: [
          check(`${COMMON}.strains-contusions-soreness`, 1, 'Muscle injury', 'interpretation', 1,
            'Two days after a first long downhill hike, both thighs are stiff and tender. Walking is uncomfortable but possible, strength is normal and the urine is its usual color. What is this most likely to be?',
            [
              'A complete quadriceps tear',
              'Delayed-onset muscle soreness',
              'Acute compartment syndrome',
              'Rhabdomyolysis',
            ],
            1,
            'Bilateral soreness peaking one to three days after unaccustomed eccentric exercise, with normal strength and urine, is delayed-onset muscle soreness. Dark urine, severe swelling or weakness would change the picture.',
            ['cond.delayed-onset-muscle-soreness', 'cond.rhabdomyolysis'], [OPENSTAX]),
          check(`${COMMON}.strains-contusions-soreness`, 2, 'Muscle injury', 'safety', 2,
            'A player was kneed in the thigh three hours ago. The pain is now much worse despite rest and ice, the thigh is hard and tense, and gently bending the knee causes severe pain. What should happen?',
            [
              'Reassure; contusions always hurt more on the first day',
              'Apply a tighter compression bandage and review tomorrow',
              'Start stretching exercises to prevent stiffness',
              'Arrange urgent medical assessment for possible acute compartment syndrome',
            ],
            3,
            'Increasing pain out of proportion, a tense compartment and pain on passive stretch are the warning signs of compartment syndrome, which needs urgent surgical assessment. Tighter bandaging would raise the pressure further.',
            ['cond.compartment-syndrome', 'find.pain-on-passive-stretch', 'cond.muscle-contusion'], [OPENSTAX]),
          check(`${COMMON}.strains-contusions-soreness`, 3, 'Muscle injury', 'recall', 1,
            'During which kind of muscle action do most hamstring strains occur?',
            [
              'Forceful eccentric contraction, as the muscle lengthens under load',
              'Complete rest',
              'Slow concentric contraction against a light load',
              'Isometric holding at mid length',
            ],
            0,
            'Eccentric contraction combines high force with lengthening, which overloads the fibers near the muscle–tendon junction.',
            ['cond.muscle-strain', 'phys.contraction-types'], [OPENSTAX]),
        ],
        summary: [
          'Strain: a tear from overload, usually eccentric. Contusion: a bruise from a blow. Soreness: delayed, bilateral and self-limiting.',
          'Protect early, then move and load progressively.',
          'Escalate for worsening pain with a tense limb, loss of function or dark urine.',
        ],
      },
      // 2 ─ tendon
      {
        id: `${COMMON}.tendon-problems`,
        title: 'Tendinopathy, tendon rupture and the rotator cuff',
        objectives: [
          'Explain tendinopathy as a problem of tendon load and repair.',
          'Describe the history and examination of an Achilles tendon rupture.',
          'Recognize the features of a rotator cuff tear.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Tendons and load',
            body: [
              'A [[anat.tendons|tendon]] is a cord of collagen that carries muscle force to bone. It has a sparse blood supply and adapts to load slowly.',
              '[[cond.tendinopathy|Tendinopathy]] is a painful, sometimes thickened tendon that has been loaded beyond its capacity to repair: the Achilles, the patellar tendon, the tendons at the elbow, the rotator cuff.',
              'Pain is localised to the tendon, worse when starting activity and after it. The tissue shows disordered repair more than inflammation, which is why the older word "tendinitis" has fallen out of favor.',
              'The mainstay of care is adjusting load, not complete rest, followed by progressive strengthening guided by [[proc.physical-therapy|physical therapy]]. Recovery commonly takes months.',
            ],
          },
          {
            title: 'Tendon rupture',
            body: [
              'A [[cond.tendon-rupture|tendon rupture]] often happens in a tendon already weakened. The classic case is the Achilles tendon in a middle-aged person playing a sport with sudden push-off.',
              'History: a sudden pop or the feeling of being kicked in the back of the ankle, then difficulty pushing off. Pain may be mild afterwards, and some ankle movement remains through other muscles, so ruptures are missed.',
              'Examination: a gap in the tendon, inability to rise onto the toes of that leg, and the calf squeeze test: with the patient kneeling or lying face down, squeezing the calf normally points the foot; no movement suggests a complete rupture ([[anat.muscles-of-leg-and-foot]]).',
              'Risk factors include fluoroquinolone antibiotics and glucocorticoids.',
              'Suspected rupture is immobilised and referred promptly; treatment may be surgical or a structured non-surgical program, a decision for the specialist team. [[proc.musculoskeletal-ultrasound|Ultrasound]] can confirm the diagnosis.',
            ],
          },
          {
            title: 'The rotator cuff',
            body: [
              'Four muscles form a cuff of tendons around the [[anat.shoulder-joint|shoulder joint]], holding the ball of the humerus in its shallow socket while larger muscles move the arm ([[anat.muscles-of-shoulder-and-arm]]).',
              'A [[cond.rotator-cuff-tear|rotator cuff tear]] may follow a fall in a younger person or develop gradually with age; many tears in older adults cause few symptoms.',
              'Typical features: pain over the outer upper arm, worse at night and on reaching overhead; a painful arc as the arm is raised sideways; weakness of lifting the arm sideways or turning it outward.',
              'After an injury, real weakness, especially an inability to lift the arm, needs early assessment and imaging by [[proc.musculoskeletal-ultrasound|ultrasound]] or [[proc.musculoskeletal-mri|MRI]], because some acute tears are repaired.',
            ],
          },
          {
            title: 'Do not miss',
            body: [
              'A fracture or dislocation after trauma ([[cond.fracture]]).',
              'A hot, swollen joint with fever: joint infection is an emergency ([[find.joint-effusion]]).',
              'Shoulder or arm pain with exertion, breathlessness or sweating can come from the heart, not the shoulder.',
              'Misconception: "if the ankle still moves, the Achilles is intact." Other muscles can still point the foot weakly.',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.tendon-problems`, 1, 'Tendon conditions', 'interpretation', 2,
            'A 45-year-old felt a pop behind the ankle while playing badminton. They can walk flat-footed and can point the foot a little while sitting. Squeezing the calf of that leg produces no foot movement. What is the most likely diagnosis?',
            [
              'Ankle sprain',
              'Calf muscle soreness',
              'Complete Achilles tendon rupture',
              'Achilles tendinopathy',
            ],
            2,
            'A sudden pop with a calf squeeze that fails to point the foot indicates a complete Achilles rupture. Weak active plantar flexion can persist through other muscles and must not reassure.',
            ['cond.tendon-rupture', 'anat.tendons'], [OPENSTAX]),
          check(`${COMMON}.tendon-problems`, 2, 'Tendon conditions', 'recall', 2,
            'What is the main principle of treating tendinopathy?',
            [
              'Complete rest until all pain has gone',
              'Managing load and then strengthening progressively over weeks to months',
              'Stretching hard through the pain every day',
              'Immediate surgery in most cases',
            ],
            1,
            'Tendons adapt to graded load; complete rest weakens them and sudden overload aggravates them. Exercise-based rehabilitation is the usual first approach.',
            ['cond.tendinopathy', 'proc.physical-therapy'], [OPENSTAX]),
          check(`${COMMON}.tendon-problems`, 3, 'Tendon conditions', 'decision', 2,
            'After a fall onto the shoulder a 50-year-old has no fracture on X-ray but still cannot lift the arm sideways a week later. What is the appropriate next step?',
            [
              'Reassure that a normal X-ray excludes important injury',
              'Keep the arm in a sling for six weeks, then review',
              'Start heavy overhead exercise',
              'Arrange early assessment and imaging of the rotator cuff',
            ],
            3,
            'Persistent weakness after trauma suggests an acute rotator cuff tear, which X-ray does not show. Early imaging matters because repair of an acute tear is considered in suitable patients.',
            ['cond.rotator-cuff-tear', 'proc.musculoskeletal-ultrasound', 'proc.musculoskeletal-mri'], [OPENSTAX]),
        ],
        summary: [
          'Tendinopathy is failed adaptation to load; treat with load management and progressive strengthening.',
          'A pop, lost push-off and a negative calf squeeze response mean Achilles rupture until proved otherwise.',
          'Weakness after shoulder trauma needs early cuff imaging.',
        ],
      },
      // 3 ─ low back strain
      {
        id: `${COMMON}.low-back-strain`,
        title: 'Mechanical low back strain',
        objectives: [
          'Describe the usual course of mechanical low back pain.',
          'List the red flags that suggest a serious cause.',
          'Explain why staying active is preferred to bed rest and why routine imaging is not.',
        ],
        minutes: 9,
        sections: [
          {
            title: 'What it is',
            body: [
              '[[cond.low-back-strain|Mechanical low back strain]] is pain from the muscles, ligaments and joints of the lower spine, usually after lifting, twisting or an awkward movement, sometimes with no clear trigger ([[anat.muscles-of-back-and-trunk]]).',
              'The pain is in the low back, sometimes spreading to the buttock or thigh, worse with movement and eased by changing position. The back muscles may be in spasm.',
              'In most people no single damaged structure can be identified, and it does not need to be. The diagnosis is made by the pattern and by the absence of red flags ([[find.back-pain]]).',
            ],
          },
          {
            title: 'Red flags',
            body: [
              'Numbness around the anus or genitals, new difficulty passing urine or loss of bowel or bladder control, or weakness in both legs: possible [[cond.cauda-equina-syndrome|cauda equina syndrome]], a surgical emergency.',
              'Significant trauma, or minor trauma in a person with [[cond.osteoporosis|osteoporosis]] or on long-term glucocorticoids: [[cond.spinal-fracture|spinal fracture]].',
              'Fever, recent infection, injection drug use or a weakened immune system: spinal infection.',
              'A history of cancer, unexplained weight loss, pain at night or at rest that does not ease.',
              'Progressive leg weakness, or pain shooting below the knee with numbness in a strip of skin: a compressed nerve root, often from a [[cond.disc-herniation|disc herniation]].',
              'Not every back pain is from the back: a torn or leaking aorta ([[aortic-dissection]]) and [[cond.kidney-stones|kidney stones]] also present this way.',
            ],
          },
          {
            title: 'Usual course and care',
            body: [
              'Most acute episodes improve substantially within a few weeks whatever is done, though recurrences are common.',
              'Staying active within the limits of pain and returning to normal activities early is preferred; prolonged bed rest slows recovery and weakens muscle.',
              'The American College of Physicians guideline recommends non-drug measures first for acute low back pain, such as superficial heat. If a medicine is wanted, it names [[drug.nsaids|NSAIDs]] or [[drug.muscle-relaxants|skeletal muscle relaxants]]; the latter cause drowsiness and are used for short periods.',
              'For pain that persists, exercise-based rehabilitation is central ([[proc.physical-therapy]]).',
            ],
          },
          {
            title: 'Why not image everyone?',
            body: [
              'In mechanical back pain without red flags, early X-ray or MRI does not improve recovery.',
              'Scans often show disc bulges and wear in people with no pain at all. Such findings can worry the patient and lead to further tests and procedures that do not help.',
              'Imaging is for red flags, for progressive neurological loss, or when pain persists and the result would change treatment.',
              'Misconception: "back pain means something is out of place and needs rest until it heals." Movement is part of the treatment.',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.low-back-strain`, 1, 'Low back pain', 'safety', 2,
            'A patient with three days of low back pain mentions they have not been able to pass urine properly since this morning and the skin between the legs feels numb. What should happen?',
            [
              'Emergency assessment for cauda equina syndrome',
              'Advice to stay active and review in two weeks',
              'A short course of muscle relaxants',
              'Routine physical therapy referral',
            ],
            0,
            'Urinary retention with saddle numbness means the nerve roots at the base of the spine may be compressed. This needs emergency imaging and surgical review; delay risks permanent loss of bladder, bowel and leg function.',
            ['cond.cauda-equina-syndrome', 'find.back-pain'], [LBP]),
          check(`${COMMON}.low-back-strain`, 2, 'Low back pain', 'decision', 1,
            'A fit 30-year-old strained the back lifting a box yesterday. There are no red flags and the legs are normal. Which advice fits current guidance?',
            [
              'Strict bed rest for a week',
              'An urgent MRI before moving',
              'Keep moving within the limits of pain, use heat, and expect improvement over days to weeks',
              'Avoid all bending for three months',
            ],
            2,
            'Guidance favors staying active and simple non-drug measures such as superficial heat for acute mechanical back pain. Bed rest and early imaging do not speed recovery.',
            ['cond.low-back-strain', 'proc.physical-therapy'], [LBP]),
          check(`${COMMON}.low-back-strain`, 3, 'Low back pain', 'interpretation', 2,
            'Why is routine early imaging discouraged in mechanical low back pain without red flags?',
            [
              'X-rays cannot show the spine',
              'It does not improve outcomes, and incidental findings are common in people without pain',
              'Imaging makes the pain worse',
              'Back pain never has a serious cause',
            ],
            1,
            'Disc bulges and degenerative changes are frequent in pain-free adults, so scans often find things that are not the cause and can lead to unhelpful treatment. Red flags change this.',
            ['cond.low-back-strain', 'cond.disc-herniation', 'anat.intervertebral-discs'], [LBP]),
        ],
        summary: [
          'Mechanical low back strain is diagnosed by its pattern and the absence of red flags.',
          'Bladder or bowel change, saddle numbness, bilateral weakness, fever, cancer and trauma need urgent assessment.',
          'Stay active, use simple measures first and image only when it would change care.',
        ],
      },
      // 4 ─ drug-induced myopathy
      {
        id: `${COMMON}.drug-induced-myopathy`,
        title: 'Drug-induced myopathy',
        objectives: [
          'Name the medicines that most often affect muscle and the pattern each produces.',
          'Describe the range of statin-associated muscle symptoms and the factors that raise risk.',
          'Outline a safe approach to a patient with muscle symptoms on a statin.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Medicines are a common cause',
            body: [
              'When muscles ache or weaken, the medicine list is one of the first things to check ([[cond.drug-induced-myopathy]]). The pattern differs by drug.',
              'Statins: aching, heaviness or cramps, usually symmetrical in the thighs, buttocks and calves, with or without a raised [[lab.creatine-kinase|creatine kinase]].',
              'Glucocorticoids: painless [[find.proximal-weakness|proximal weakness]] and wasting over weeks to months of treatment, with a normal creatine kinase. Other steroid effects may be visible ([[find.cushingoid-features]]).',
              'Others include colchicine, some antiviral drugs, and alcohol. Critical illness with prolonged ventilation is a separate setting ([[cond.icu-acquired-weakness]]).',
            ],
          },
          {
            title: 'The statin spectrum',
            body: [
              'Most muscle symptoms reported on statins are mild and come with a normal or slightly raised creatine kinase. Muscle aches are also common in people not taking statins, so not every ache on a statin is caused by it.',
              'Less often, creatine kinase is clearly raised with symptoms (myopathy). Rarely, muscle breaks down severely: [[cond.rhabdomyolysis|rhabdomyolysis]], with a very high creatine kinase, [[find.myoglobinuria|dark urine]] and a risk of [[cond.acute-kidney-injury|kidney injury]].',
              'Very rarely a statin triggers an autoimmune muscle disease in which weakness and a high creatine kinase persist or progress after the drug is stopped. This needs specialist assessment ([[cond.inflammatory-myopathy]]).',
            ],
          },
          {
            title: 'What raises the risk',
            body: [
              'A higher statin dose, and other medicines that raise statin levels by blocking its breakdown; examples include some macrolide antibiotics and azole antifungals, and combination with some other lipid-lowering drugs.',
              'Older age, small body size, kidney or liver disease, heavy alcohol use.',
              'Untreated [[cond.hypothyroidism|hypothyroidism]], which itself causes muscle symptoms and a raised creatine kinase, and low vitamin D.',
              'Symptoms typically begin within weeks to months of starting, increasing the dose or adding an interacting drug.',
            ],
          },
          {
            title: 'A safe approach',
            body: [
              'Ask about onset, distribution, weakness and urine color; look for another cause such as unaccustomed exercise.',
              'Measure creatine kinase and, where relevant, [[lab.tsh|thyroid function]], kidney function and [[lab.urinalysis|urine]].',
              'Dark urine, marked weakness or a very high creatine kinase need same-day medical assessment.',
              'Otherwise the prescriber weighs symptoms and creatine kinase against the benefit of the statin, which for people at high cardiovascular risk is large. Options include a pause and re-trial, a lower dose or a different statin. Patients should not be told to stop on their own without that review.',
              'Symptoms caused by the statin usually improve within weeks of stopping. If they do not, look again for another diagnosis.',
              'Misconception: "a normal creatine kinase means the statin is not responsible." Statin-associated symptoms often occur with a normal value.',
            ],
          },
        ],
        activity: {
          id: 'tool.lab-explorer',
          prompt:
            'Open creatine kinase in the lab explorer. Read the causes of a high result and the interferences, and list three reasons other than a medicine for a raised value in someone taking a statin.',
        },
        checks: [
          check(`${COMMON}.drug-induced-myopathy`, 1, 'Drug-induced myopathy', 'interpretation', 2,
            'A patient taking prednisone for four months finds it hard to rise from a chair. The thighs are thin, there is no pain and creatine kinase is normal. What is the most likely explanation?',
            [
              'Statin myopathy',
              'Rhabdomyolysis',
              'Polymyalgia rheumatica',
              'Glucocorticoid myopathy',
            ],
            3,
            'Painless proximal weakness and wasting with a normal creatine kinase during prolonged glucocorticoid treatment is the typical steroid myopathy. Rhabdomyolysis would be painful with a very high value.',
            ['cond.drug-induced-myopathy', 'find.proximal-weakness', 'lab.creatine-kinase'], [OPENSTAX]),
          check(`${COMMON}.drug-induced-myopathy`, 2, 'Drug-induced myopathy', 'safety', 2,
            'A patient on a long-standing statin was started on a macrolide antibiotic last week. Today they report severe thigh pain, weakness and brown urine. What is the priority?',
            [
              'Same-day medical assessment with creatine kinase, potassium and kidney function',
              'Reassurance that aches are common on statins',
              'A routine appointment in a month',
              'Advice to drink less fluid',
            ],
            0,
            'An interacting drug can raise statin levels sharply. Severe pain, weakness and dark urine suggest rhabdomyolysis, which threatens the kidneys and can raise potassium.',
            ['cond.rhabdomyolysis', 'cond.drug-induced-myopathy', 'find.myoglobinuria'], [STATIN, RHABDO]),
          check(`${COMMON}.drug-induced-myopathy`, 3, 'Drug-induced myopathy', 'decision', 2,
            'A patient at high cardiovascular risk has mild calf aching two months after starting a statin. Strength is normal and creatine kinase is normal. Which approach fits the consensus guidance?',
            [
              'Stop all lipid-lowering treatment permanently',
              'Ignore the symptoms because the blood test is normal',
              'Review other causes and interactions, then consider a pause and re-trial, a lower dose or another statin, keeping the cardiovascular benefit in view',
              'Arrange an urgent muscle biopsy',
            ],
            2,
            'The consensus approach is to assess the likelihood that the statin is responsible and to try to keep the patient on some effective lipid-lowering treatment, rather than to dismiss the symptoms or abandon treatment.',
            ['cond.drug-induced-myopathy', 'lab.creatine-kinase'], [STATIN]),
        ],
        summary: [
          'Statins usually cause aching with a normal or mildly raised creatine kinase; glucocorticoids cause painless proximal weakness.',
          'Dose, interacting drugs, age, kidney disease and hypothyroidism raise statin risk.',
          'Dark urine or marked weakness is urgent; otherwise the prescriber balances symptoms against benefit.',
        ],
      },
      // 5 ─ sarcopenia
      {
        id: `${COMMON}.sarcopenia-and-deconditioning`,
        title: 'Sarcopenia and deconditioning',
        objectives: [
          'Define sarcopenia and explain how it is identified.',
          'Describe how quickly muscle is lost with bed rest and illness.',
          'Explain the roles of resistance exercise, nutrition and early mobilisation.',
        ],
        minutes: 9,
        sections: [
          {
            title: 'What sarcopenia is',
            body: [
              '[[cond.sarcopenia|Sarcopenia]] is a progressive, generalized loss of muscle strength and mass. It is most common in older adults but can begin earlier, especially with chronic disease, inactivity or poor nutrition.',
              'The revised European consensus treats it as a muscle disease in which low strength is the leading feature: low strength makes sarcopenia probable, low muscle quantity or quality confirms it, and poor physical performance marks it as severe.',
              'Strength is assessed with simple measures such as grip strength or timed chair stands; performance with walking speed and similar tests. Cut-off values depend on the population and the tool.',
            ],
          },
          {
            title: 'Why muscle is lost',
            body: [
              'With age, motor neurons are lost and fast fibers shrink; muscle responds less to protein and exercise ([[phys.muscle-hypertrophy-and-atrophy]]).',
              'Inactivity adds to this at any age. Muscle that is not loaded loses protein within days.',
              'Illness accelerates it: inflammation, poor intake, glucocorticoids, and bed rest together. After intensive care this can amount to [[cond.icu-acquired-weakness|ICU-acquired weakness]].',
              'Deconditioning is the wider loss of fitness from inactivity: weaker muscle, a faster heart rate on effort, dizziness on standing and stiff joints.',
            ],
          },
          {
            title: 'Why it matters',
            body: [
              'Weak legs mean falls, and falls with fragile bone mean fractures ([[cond.osteoporosis]], [[cond.hip-fracture]]).',
              'Loss of independence: rising from a chair, climbing stairs and carrying shopping fail in turn.',
              'A person who cannot shift position is at risk of [[cond.pressure-injury|pressure injury]]; weak breathing and swallowing muscles add to chest infection risk.',
              'Muscle is the protein reserve for illness, so people with little muscle recover more slowly from surgery and infection.',
            ],
          },
          {
            title: 'What helps',
            body: [
              'Progressive resistance exercise is the best-supported treatment and works at any age, including in the very old ([[proc.physical-therapy]]).',
              'Adequate energy and protein intake supports it; needs and limits vary, for example in kidney disease, so advice is individual.',
              'In hospital: sit out of bed, walk as early as it is safe, and avoid unnecessary bed rest, sedation and immobilising lines. Use the right [[dev.mobility-aids|mobility aid]].',
              'Look for treatable contributors: medicines, [[cond.hypothyroidism|thyroid disease]], low vitamin D ([[cond.osteomalacia]]), pain and low mood.',
              'Misconception: "getting weaker is just age and nothing can be done." Strength improves with training in the ninth decade and beyond.',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.sarcopenia-and-deconditioning`, 1, 'Sarcopenia', 'recall', 2,
            'Which treatment has the best support for improving strength in sarcopenia?',
            [
              'Bed rest to conserve energy',
              'Progressive resistance exercise',
              'Skeletal muscle relaxants',
              'Routine glucocorticoids',
            ],
            1,
            'Loading muscle against resistance stimulates protein synthesis and improves strength at any age. Bed rest and glucocorticoids both accelerate muscle loss.',
            ['cond.sarcopenia', 'proc.physical-therapy'], [SARC]),
          check(`${COMMON}.sarcopenia-and-deconditioning`, 2, 'Sarcopenia', 'decision', 2,
            'An 82-year-old recovering from pneumonia on the ward is medically stable but has stayed in bed for five days "to rest". What is the best plan for the team?',
            [
              'Continue bed rest until discharge',
              'Wait for the patient to ask to get up',
              'Restrict food so walking is easier',
              'Assess for safe mobilisation now: sit out, walk with help and involve physical therapy',
            ],
            3,
            'Muscle and fitness are lost within days of bed rest, most quickly in older adults. Early, supervised mobilisation limits deconditioning and fall risk at discharge.',
            ['cond.sarcopenia', 'proc.physical-therapy', 'dev.mobility-aids'], [SARC]),
          check(`${COMMON}.sarcopenia-and-deconditioning`, 3, 'Sarcopenia', 'interpretation', 2,
            'In the revised European consensus, what confirms sarcopenia once low muscle strength has been found?',
            [
              'Low muscle quantity or quality',
              'A raised creatine kinase',
              'Age over 65 years',
              'A history of one fall',
            ],
            0,
            'Low strength makes sarcopenia probable; documented low muscle quantity or quality confirms it; poor physical performance in addition marks it as severe.',
            ['cond.sarcopenia'], [SARC]),
        ],
        summary: [
          'Sarcopenia is loss of muscle strength and mass; low strength is the leading criterion.',
          'Age, inactivity, illness and poor intake combine; bed rest costs muscle within days.',
          'Resistance exercise, adequate nutrition and early mobilisation are the core responses.',
        ],
      },
      // 6 ─ fibromyalgia and PMR
      {
        id: `${COMMON}.fibromyalgia-and-pmr`,
        title: 'Fibromyalgia and polymyalgia rheumatica',
        objectives: [
          'Contrast fibromyalgia and polymyalgia rheumatica by age, symptoms and blood tests.',
          'Explain why each causes pain without true muscle weakness.',
          'Recognize the symptoms of giant cell arteritis in a patient with polymyalgia rheumatica.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Two causes of widespread aching',
            body: [
              'Both conditions cause [[find.myalgia|muscle pain]] in many areas, and in both the muscle itself is structurally normal: strength is preserved when pain allows a full effort, and [[lab.creatine-kinase|creatine kinase]] is normal. They differ in almost everything else.',
            ],
          },
          {
            title: 'Fibromyalgia',
            body: [
              '[[cond.fibromyalgia|Fibromyalgia]] is chronic widespread pain, present for months, with fatigue, unrefreshing sleep and often poor concentration. It can start at any adult age and is diagnosed more often in women.',
              'It is understood as a disorder of pain processing: the nervous system amplifies pain signals. The pain is real; the muscles and joints are not being damaged.',
              'Examination shows tenderness in many places but no joint swelling and no weakness. Inflammatory markers ([[lab.esr|ESR]], [[lab.crp|CRP]]) are normal. A limited set of tests looks for conditions that mimic it, such as [[cond.hypothyroidism|hypothyroidism]] and inflammatory disease.',
              'European recommendations start with a prompt diagnosis and explanation, then non-drug treatment, with graded aerobic and strengthening exercise carrying the strongest recommendation. Medicines and psychological therapies are added according to the dominant problem: pain, sleep or mood.',
            ],
          },
          {
            title: 'Polymyalgia rheumatica',
            body: [
              '[[cond.polymyalgia-rheumatica|Polymyalgia rheumatica]] is an inflammatory condition of people over about 50. Aching and marked morning stiffness affect both shoulders and often the hips and neck, coming on over days to weeks.',
              'Patients describe being unable to turn in bed, raise the arms to dress or rise from a chair in the morning, improving through the day. The limit is pain and stiffness around the joints, not loss of muscle power.',
              'ESR and CRP are usually raised. Symptoms respond quickly to a low dose of glucocorticoid, which is then reduced slowly over many months with attention to bone protection ([[cond.osteoporosis]]). Doses and tapering follow the guideline and the treating clinician.',
              'Mimics to consider include [[cond.rheumatoid-arthritis|rheumatoid arthritis]], [[cond.inflammatory-myopathy|inflammatory myopathy]] (true weakness, raised creatine kinase), thyroid disease, infection and cancer.',
            ],
          },
          {
            title: 'The emergency hidden behind it',
            body: [
              'Some people with polymyalgia rheumatica have or develop giant cell arteritis, inflammation of large arteries including those to the scalp and eye.',
              'Warning symptoms: a new headache, scalp tenderness, jaw pain on chewing, or any visual disturbance. Untreated, it can cause sudden permanent blindness, so these symptoms need same-day medical assessment.',
              'Misconception: "normal blood tests mean the pain is imagined." In fibromyalgia normal results are expected; they exclude other diseases, not the pain.',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.fibromyalgia-and-pmr`, 1, 'Pain syndromes', 'interpretation', 2,
            'A 72-year-old has three weeks of aching and an hour of morning stiffness in both shoulders and hips. Power is full once pain allows, creatine kinase is normal and ESR and CRP are raised. What is the most likely diagnosis?',
            [
              'Fibromyalgia',
              'Statin myopathy',
              'Polymyalgia rheumatica',
              'Inflammatory myopathy',
            ],
            2,
            'Age over 50, bilateral shoulder and hip girdle stiffness and raised inflammatory markers with normal power and creatine kinase fit polymyalgia rheumatica. Fibromyalgia has normal inflammatory markers; inflammatory myopathy causes true weakness with a raised creatine kinase.',
            ['cond.polymyalgia-rheumatica', 'lab.esr', 'lab.crp'], [PMR]),
          check(`${COMMON}.fibromyalgia-and-pmr`, 2, 'Pain syndromes', 'safety', 2,
            'A patient being treated for polymyalgia rheumatica reports a new headache on one side, a tender scalp and aching of the jaw when chewing. What should happen?',
            [
              'Advise simple pain relief and review in a week',
              'Same-day medical assessment for giant cell arteritis because of the risk to vision',
              'Refer for a routine dental check',
              'Reduce the glucocorticoid dose',
            ],
            1,
            'Headache, scalp tenderness and jaw pain on chewing suggest giant cell arteritis, which is associated with polymyalgia rheumatica and can cause sudden irreversible visual loss if treatment is delayed.',
            ['cond.polymyalgia-rheumatica'], [PMR]),
          check(`${COMMON}.fibromyalgia-and-pmr`, 3, 'Pain syndromes', 'recall', 2,
            'In the European recommendations for fibromyalgia, which treatment carries the strongest recommendation?',
            [
              'Graded aerobic and strengthening exercise',
              'Long-term strong opioids',
              'Glucocorticoids',
              'Prolonged rest',
            ],
            0,
            'The recommendations place non-drug management first, with exercise the only treatment given a strong recommendation. Strong opioids and glucocorticoids are recommended against.',
            ['cond.fibromyalgia', 'proc.physical-therapy'], [FIBRO]),
        ],
        summary: [
          'Both cause widespread aching with normal muscle power and creatine kinase.',
          'Fibromyalgia: any adult age, normal inflammatory markers, education and exercise first.',
          'Polymyalgia rheumatica: over 50, shoulder and hip stiffness, raised markers, glucocorticoid response; watch for giant cell arteritis.',
        ],
      },
    ],
  },
];

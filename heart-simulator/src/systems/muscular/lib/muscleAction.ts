/**
 * Muscle action explorer: a movement-to-muscle table, a schematic stick-figure pose model and a small quiz builder.
 *
 * Education only. This is a simplified teaching table, not validated and not reviewed by a clinician. It does not
 * assess a real person's strength.
 *
 * WHAT THE MODEL IS
 *   - MUSCLES: a short list of the muscles (or muscle groups) usually taught for each movement, each with ONE nerve
 *     and the spinal root levels commonly given for it. Textbooks differ by a level here and there.
 *   - MOVEMENTS: for each joint movement, its prime movers and its key synergists (helpers and stabilisers).
 *     Antagonists are not stored: they are DERIVED as the prime movers of the opposite movement.
 *   - CONTRACTION TYPES: the same prime movers shorten (concentric), hold (isometric) or lengthen under load
 *     (eccentric). In eccentric work the joint moves in the OPPOSITE direction while the same muscles stay active.
 *   - POSE: a two-dimensional stick figure (side view or front view) with one angle per joint, interpolated linearly
 *     between two angles. It is a drawing aid, not biomechanics: no forces, moment arms or ranges of motion.
 *   - QUIZ: questions are built from the table with a seeded generator, so a seed always gives the same quiz.
 *
 * WHAT IT LEAVES OUT: forearm rotation (pronation and supination), fingers, thumb, toes, neck, jaw, scapular
 * movements as movements of their own, hip rotation, side-bending and rotation of the trunk, the way a muscle's
 * action changes with joint position, two-joint muscle effects, individual variation in nerve supply, and any
 * measure of force. See the hand-off for the simulation register.
 */

/* ───────────────────────────── named constants ───────────────────────────── */

/** localStorage key for the small practice state (best quiz score) */
export const STORAGE_KEY = 'cardiosim.muscular.muscleAction';
/** questions in one quiz round */
export const QUIZ_LENGTH = 8;
/** answer options per question */
export const QUIZ_OPTION_COUNT = 4;
/** where the figure is held for isometric work (fraction of the way through the movement) */
export const ISOMETRIC_HOLD = 0.5;
/** seconds for one sweep of the animation */
export const ANIMATION_SECONDS = 2.2;
/** seconds the figure rests at the end of a sweep before it starts again */
export const ANIMATION_PAUSE_SECONDS = 0.9;

/** stick-figure segment lengths, in drawing units (the drawing is FIGURE_WIDTH × FIGURE_HEIGHT) */
export const FIGURE_WIDTH = 200;
export const FIGURE_HEIGHT = 262;
export const SEGMENT_LENGTH = { trunk: 68, upperArm: 36, forearm: 32, hand: 12, thigh: 46, shank: 44, foot: 18, neck: 8 } as const;
export const HEAD_RADIUS = 11;
/** where the hip sits in the drawing; everything else is placed from it */
export const HIP_ORIGIN = { x: 100, y: 150 } as const;
/** front view: how far the shoulder and hip joints sit from the midline */
export const SHOULDER_HALF_WIDTH = 18;
export const HIP_HALF_WIDTH = 10;
/** how far a muscle band is drawn from the middle of its segment, per unit of `side` */
export const BAND_OFFSET = 6;

export const SOURCE_IDS = ['src.openstax-ap2e'];

export const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

/* ───────────────────────────── types ───────────────────────────── */

export type JointId = 'shoulder' | 'elbow' | 'wrist' | 'hip' | 'knee' | 'ankle' | 'spine';
export type View = 'side' | 'front';
export type Role = 'prime' | 'antagonist' | 'synergist';
export type ContractionType = 'concentric' | 'isometric' | 'eccentric';
export type BodyArea = 'upper' | 'lower' | 'trunk';

export type MovementId =
  | 'shoulder.flexion' | 'shoulder.extension' | 'shoulder.abduction' | 'shoulder.adduction'
  | 'shoulder.medial-rotation' | 'shoulder.lateral-rotation'
  | 'elbow.flexion' | 'elbow.extension'
  | 'wrist.flexion' | 'wrist.extension'
  | 'hip.flexion' | 'hip.extension' | 'hip.abduction' | 'hip.adduction'
  | 'knee.flexion' | 'knee.extension'
  | 'ankle.dorsiflexion' | 'ankle.plantarflexion' | 'ankle.inversion' | 'ankle.eversion'
  | 'spine.flexion' | 'spine.extension';

export type NerveId =
  | 'axillary' | 'musculocutaneous' | 'radial' | 'median' | 'ulnar' | 'suprascapular' | 'subscapular'
  | 'thoracodorsal' | 'pectoral' | 'long-thoracic' | 'accessory'
  | 'lumbar-plexus' | 'femoral' | 'obturator' | 'superior-gluteal' | 'inferior-gluteal' | 'sciatic' | 'tibial'
  | 'deep-fibular' | 'superficial-fibular'
  | 'thoracoabdominal' | 'posterior-rami';

export type RegionId =
  | 'shoulder-front' | 'shoulder-top' | 'shoulder-back' | 'scapula' | 'scapula-deep' | 'chest' | 'back-upper'
  | 'neck-shoulder' | 'ribs-side' | 'arm-front' | 'arm-back' | 'forearm-front' | 'forearm-lateral' | 'forearm-back'
  | 'hip-front' | 'buttock' | 'hip-side' | 'thigh-front' | 'thigh-back' | 'thigh-inner'
  | 'shin-front' | 'calf' | 'calf-deep' | 'leg-outer' | 'abdomen' | 'back-lower';

export type SegmentId = 'trunk' | 'upperArm' | 'forearm' | 'thigh' | 'shank';

export interface Nerve {
  id: NerveId;
  name: string;
  area: BodyArea;
  /** one line a learner can keep */
  note: string;
  /** nerves that are its parent or its branches: never offered as wrong answers against it */
  related: NerveId[];
}

export interface Muscle {
  id: string;
  name: string;
  nerve: NerveId;
  /** the named branch, where it is usually taught */
  branch?: string;
  /** discrete root levels as commonly taught; empty when the supply is segmental or cranial */
  roots: string[];
  /** shown instead of the list when `roots` is empty, or to qualify it */
  rootNote?: string;
  region: RegionId;
  area: BodyArea;
  /** the page that describes this muscle group */
  pageId: string;
}

export interface Synergist {
  muscle: string;
  /** 'assists' adds force to the movement; 'stabilises' holds a joint or bone still so the prime movers can work */
  how: 'assists' | 'stabilises';
  note: string;
}

export interface Motion {
  view: View;
  /** which joint angle changes */
  joint: keyof Pose;
  from: number;
  to: number;
  /** joint angles held fixed for this movement, where they differ from the resting pose */
  base?: Partial<Pose>;
  /** what the drawing shows, in words (the text alternative for the animation) */
  describe: string;
}

export interface Movement {
  id: MovementId;
  joint: JointId;
  name: string;
  /** the movement in plain words */
  plain: string;
  opposite: MovementId;
  primeMovers: string[];
  synergists: Synergist[];
  /** an everyday task for each contraction type of THIS movement's prime movers */
  tasks: Record<ContractionType, string>;
  /** linked text: what weakness of this movement can point to */
  weakness: string;
  motion: Motion;
}

/** joint angles in degrees; see `skeleton` for what each one means in each view */
export interface Pose { trunk: number; shoulder: number; elbow: number; wrist: number; hip: number; knee: number; ankle: number }
export interface Point { x: number; y: number }
export type SkeletonPoint = 'head' | 'neck' | 'shoulder' | 'elbow' | 'wrist' | 'hand' | 'hip' | 'knee' | 'ankle' | 'toe' | 'heel' | 'shoulderCentre' | 'hipCentre';
export type Skeleton = Record<SkeletonPoint, Point>;

export interface BandSpec { segment: SegmentId; from: number; to: number; side: number }
export interface Region { id: RegionId; label: string; views: Partial<Record<View, BandSpec>> }

/* ───────────────────────────── joints ───────────────────────────── */

export const JOINTS: { id: JointId; name: string; note: string }[] = [
  { id: 'shoulder', name: 'Shoulder', note: 'A shallow ball-and-socket joint: very mobile, held in place mostly by muscle.' },
  { id: 'elbow', name: 'Elbow', note: 'A hinge. Turning the palm up and down happens between the forearm bones and is not modelled here.' },
  { id: 'wrist', name: 'Wrist', note: 'Shown with the elbow bent and the palm up, so flexion lifts the hand.' },
  { id: 'hip', name: 'Hip', note: 'A deep ball-and-socket joint that carries body weight.' },
  { id: 'knee', name: 'Knee', note: 'Mostly a hinge. Several muscles that move it also cross the hip.' },
  { id: 'ankle', name: 'Ankle and foot', note: 'Up-and-down movement is at the ankle; tilting the sole in and out is at the joints just below it.' },
  { id: 'spine', name: 'Spine (trunk)', note: 'Many small joints moving together. Only bending forward and backward is shown.' },
];

/* ───────────────────────────── nerves ───────────────────────────── */

export const NERVES: Nerve[] = [
  { id: 'axillary', name: 'Axillary nerve', area: 'upper', related: [], note: 'Wraps around the neck of the humerus, where a shoulder dislocation or fracture can injure it.' },
  { id: 'musculocutaneous', name: 'Musculocutaneous nerve', area: 'upper', related: [], note: 'Supplies the front of the upper arm.' },
  { id: 'radial', name: 'Radial nerve', area: 'upper', related: [], note: 'Supplies the extensors of the elbow, wrist and fingers; injury classically gives a wrist drop.' },
  { id: 'median', name: 'Median nerve', area: 'upper', related: [], note: 'Supplies most of the forearm flexors and the muscles at the base of the thumb.' },
  { id: 'ulnar', name: 'Ulnar nerve', area: 'upper', related: [], note: 'Supplies flexor carpi ulnaris and most of the small muscles of the hand.' },
  { id: 'suprascapular', name: 'Suprascapular nerve', area: 'upper', related: [], note: 'Supplies supraspinatus and infraspinatus, two of the rotator cuff muscles.' },
  { id: 'subscapular', name: 'Subscapular nerves (upper and lower)', area: 'upper', related: [], note: 'Supply subscapularis and teres major.' },
  { id: 'thoracodorsal', name: 'Thoracodorsal nerve', area: 'upper', related: [], note: 'Supplies latissimus dorsi.' },
  { id: 'pectoral', name: 'Pectoral nerves (medial and lateral)', area: 'upper', related: [], note: 'Supply pectoralis major and minor.' },
  { id: 'long-thoracic', name: 'Long thoracic nerve', area: 'upper', related: [], note: 'Supplies serratus anterior; injury lets the shoulder blade lift off the chest wall (a winged scapula).' },
  { id: 'accessory', name: 'Accessory nerve (cranial nerve XI)', area: 'upper', related: [], note: 'A cranial nerve: the motor supply of trapezius and sternocleidomastoid.' },
  { id: 'lumbar-plexus', name: 'Lumbar plexus branches (L1 to L3) and the femoral nerve', area: 'lower', related: ['femoral', 'obturator'], note: 'Psoas major is supplied directly from the lumbar plexus; iliacus by the femoral nerve.' },
  { id: 'femoral', name: 'Femoral nerve', area: 'lower', related: ['lumbar-plexus'], note: 'Supplies the front of the thigh; it carries the knee-jerk reflex.' },
  { id: 'obturator', name: 'Obturator nerve', area: 'lower', related: ['lumbar-plexus'], note: 'Supplies the inner thigh (the adductors).' },
  { id: 'superior-gluteal', name: 'Superior gluteal nerve', area: 'lower', related: [], note: 'Supplies gluteus medius, gluteus minimus and tensor fasciae latae.' },
  { id: 'inferior-gluteal', name: 'Inferior gluteal nerve', area: 'lower', related: [], note: 'Supplies gluteus maximus.' },
  { id: 'sciatic', name: 'Sciatic nerve', area: 'lower', related: ['tibial', 'deep-fibular', 'superficial-fibular'], note: 'Supplies the hamstrings, then divides into the tibial and common fibular nerves.' },
  { id: 'tibial', name: 'Tibial nerve', area: 'lower', related: ['sciatic'], note: 'Supplies the back of the leg (the calf) and the sole of the foot.' },
  { id: 'deep-fibular', name: 'Deep fibular (peroneal) nerve', area: 'lower', related: ['sciatic', 'superficial-fibular'], note: 'A branch of the common fibular nerve; supplies the front of the leg.' },
  { id: 'superficial-fibular', name: 'Superficial fibular (peroneal) nerve', area: 'lower', related: ['sciatic', 'deep-fibular'], note: 'A branch of the common fibular nerve; supplies the outer side of the leg.' },
  { id: 'thoracoabdominal', name: 'Thoracoabdominal and subcostal nerves', area: 'trunk', related: [], note: 'The lower intercostal nerves (T7 to T11) continue into the abdominal wall, with the subcostal nerve (T12).' },
  { id: 'posterior-rami', name: 'Posterior rami of the spinal nerves', area: 'trunk', related: [], note: 'Each spinal nerve sends a posterior branch to the deep back muscles at its own level.' },
];

/* ───────────────────────────── muscles ───────────────────────────── */

const SHOULDER_PAGE = 'anat.muscles-of-shoulder-and-arm';
const FOREARM_PAGE = 'anat.muscles-of-forearm-and-hand';
const HIP_PAGE = 'anat.muscles-of-hip-and-thigh';
const LEG_PAGE = 'anat.muscles-of-leg-and-foot';
const TRUNK_PAGE = 'anat.muscles-of-back-and-trunk';

export const MUSCLES: Muscle[] = [
  // shoulder and arm
  { id: 'deltoid-anterior', name: 'Deltoid (front fibers)', nerve: 'axillary', roots: ['C5', 'C6'], region: 'shoulder-front', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'deltoid-middle', name: 'Deltoid (middle fibers)', nerve: 'axillary', roots: ['C5', 'C6'], region: 'shoulder-top', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'deltoid-posterior', name: 'Deltoid (back fibers)', nerve: 'axillary', roots: ['C5', 'C6'], region: 'shoulder-back', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'pectoralis-major', name: 'Pectoralis major', nerve: 'pectoral', roots: ['C5', 'C6', 'C7', 'C8', 'T1'], rootNote: 'upper (clavicular) part mainly C5, C6; lower part C7 to T1', region: 'chest', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'coracobrachialis', name: 'Coracobrachialis', nerve: 'musculocutaneous', roots: ['C5', 'C6', 'C7'], region: 'arm-front', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'biceps-brachii', name: 'Biceps brachii', nerve: 'musculocutaneous', roots: ['C5', 'C6'], region: 'arm-front', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'brachialis', name: 'Brachialis', nerve: 'musculocutaneous', roots: ['C5', 'C6'], rootNote: 'a small part is also supplied by the radial nerve', region: 'arm-front', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'triceps-brachii', name: 'Triceps brachii', nerve: 'radial', roots: ['C6', 'C7', 'C8'], rootNote: 'mainly C7', region: 'arm-back', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'anconeus', name: 'Anconeus', nerve: 'radial', roots: ['C7', 'C8'], region: 'arm-back', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'latissimus-dorsi', name: 'Latissimus dorsi', nerve: 'thoracodorsal', roots: ['C6', 'C7', 'C8'], region: 'back-upper', area: 'upper', pageId: TRUNK_PAGE },
  { id: 'teres-major', name: 'Teres major', nerve: 'subscapular', branch: 'lower subscapular nerve', roots: ['C5', 'C6'], region: 'back-upper', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'supraspinatus', name: 'Supraspinatus', nerve: 'suprascapular', roots: ['C5', 'C6'], region: 'scapula', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'infraspinatus', name: 'Infraspinatus', nerve: 'suprascapular', roots: ['C5', 'C6'], region: 'scapula', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'teres-minor', name: 'Teres minor', nerve: 'axillary', roots: ['C5', 'C6'], region: 'shoulder-back', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'subscapularis', name: 'Subscapularis', nerve: 'subscapular', branch: 'upper and lower subscapular nerves', roots: ['C5', 'C6'], rootNote: 'some texts add C7', region: 'scapula-deep', area: 'upper', pageId: SHOULDER_PAGE },
  { id: 'trapezius', name: 'Trapezius', nerve: 'accessory', roots: [], rootNote: 'cranial nerve XI for movement; C3 and C4 carry its sensation', region: 'neck-shoulder', area: 'upper', pageId: TRUNK_PAGE },
  { id: 'serratus-anterior', name: 'Serratus anterior', nerve: 'long-thoracic', roots: ['C5', 'C6', 'C7'], region: 'ribs-side', area: 'upper', pageId: SHOULDER_PAGE },
  // forearm
  { id: 'brachioradialis', name: 'Brachioradialis', nerve: 'radial', roots: ['C5', 'C6'], region: 'forearm-lateral', area: 'upper', pageId: FOREARM_PAGE },
  { id: 'flexor-carpi-radialis', name: 'Flexor carpi radialis', nerve: 'median', roots: ['C6', 'C7'], region: 'forearm-front', area: 'upper', pageId: FOREARM_PAGE },
  { id: 'flexor-carpi-ulnaris', name: 'Flexor carpi ulnaris', nerve: 'ulnar', roots: ['C7', 'C8'], region: 'forearm-front', area: 'upper', pageId: FOREARM_PAGE },
  { id: 'palmaris-longus', name: 'Palmaris longus', nerve: 'median', roots: ['C7', 'C8'], rootNote: 'absent in some people', region: 'forearm-front', area: 'upper', pageId: FOREARM_PAGE },
  { id: 'flexor-digitorum-superficialis', name: 'Flexor digitorum superficialis', nerve: 'median', roots: ['C7', 'C8', 'T1'], region: 'forearm-front', area: 'upper', pageId: FOREARM_PAGE },
  { id: 'extensor-carpi-radialis', name: 'Extensor carpi radialis longus and brevis', nerve: 'radial', branch: 'radial nerve and its deep branch', roots: ['C6', 'C7', 'C8'], region: 'forearm-back', area: 'upper', pageId: FOREARM_PAGE },
  { id: 'extensor-carpi-ulnaris', name: 'Extensor carpi ulnaris', nerve: 'radial', branch: 'posterior interosseous branch', roots: ['C7', 'C8'], region: 'forearm-back', area: 'upper', pageId: FOREARM_PAGE },
  { id: 'extensor-digitorum', name: 'Extensor digitorum', nerve: 'radial', branch: 'posterior interosseous branch', roots: ['C7', 'C8'], region: 'forearm-back', area: 'upper', pageId: FOREARM_PAGE },
  // hip and thigh
  { id: 'iliopsoas', name: 'Iliopsoas (psoas major and iliacus)', nerve: 'lumbar-plexus', roots: ['L1', 'L2', 'L3'], region: 'hip-front', area: 'lower', pageId: HIP_PAGE },
  { id: 'rectus-femoris', name: 'Rectus femoris (the part of quadriceps that crosses the hip)', nerve: 'femoral', roots: ['L2', 'L3', 'L4'], region: 'thigh-front', area: 'lower', pageId: HIP_PAGE },
  { id: 'quadriceps-femoris', name: 'Quadriceps femoris', nerve: 'femoral', roots: ['L2', 'L3', 'L4'], region: 'thigh-front', area: 'lower', pageId: HIP_PAGE },
  { id: 'sartorius', name: 'Sartorius', nerve: 'femoral', roots: ['L2', 'L3'], region: 'thigh-front', area: 'lower', pageId: HIP_PAGE },
  { id: 'tensor-fasciae-latae', name: 'Tensor fasciae latae', nerve: 'superior-gluteal', roots: ['L4', 'L5', 'S1'], region: 'hip-side', area: 'lower', pageId: HIP_PAGE },
  { id: 'gluteus-maximus', name: 'Gluteus maximus', nerve: 'inferior-gluteal', roots: ['L5', 'S1', 'S2'], region: 'buttock', area: 'lower', pageId: HIP_PAGE },
  { id: 'gluteus-medius-minimus', name: 'Gluteus medius and minimus', nerve: 'superior-gluteal', roots: ['L4', 'L5', 'S1'], region: 'hip-side', area: 'lower', pageId: HIP_PAGE },
  { id: 'hamstrings', name: 'Hamstrings (biceps femoris, semitendinosus, semimembranosus)', nerve: 'sciatic', branch: 'mostly its tibial division', roots: ['L5', 'S1', 'S2'], region: 'thigh-back', area: 'lower', pageId: HIP_PAGE },
  { id: 'adductors', name: 'Adductor group (longus, brevis, magnus)', nerve: 'obturator', roots: ['L2', 'L3', 'L4'], rootNote: 'the hamstring part of adductor magnus is supplied by the sciatic nerve', region: 'thigh-inner', area: 'lower', pageId: HIP_PAGE },
  { id: 'gracilis', name: 'Gracilis', nerve: 'obturator', roots: ['L2', 'L3'], region: 'thigh-inner', area: 'lower', pageId: HIP_PAGE },
  { id: 'pectineus', name: 'Pectineus', nerve: 'femoral', roots: ['L2', 'L3'], rootNote: 'sometimes also the obturator nerve', region: 'thigh-inner', area: 'lower', pageId: HIP_PAGE },
  // leg and foot
  { id: 'gastrocnemius', name: 'Gastrocnemius', nerve: 'tibial', roots: ['S1', 'S2'], region: 'calf', area: 'lower', pageId: LEG_PAGE },
  { id: 'soleus', name: 'Soleus', nerve: 'tibial', roots: ['S1', 'S2'], region: 'calf', area: 'lower', pageId: LEG_PAGE },
  { id: 'popliteus', name: 'Popliteus', nerve: 'tibial', roots: ['L4', 'L5', 'S1'], region: 'calf', area: 'lower', pageId: LEG_PAGE },
  { id: 'tibialis-anterior', name: 'Tibialis anterior', nerve: 'deep-fibular', roots: ['L4', 'L5'], region: 'shin-front', area: 'lower', pageId: LEG_PAGE },
  { id: 'extensor-hallucis-longus', name: 'Extensor hallucis longus', nerve: 'deep-fibular', roots: ['L5', 'S1'], rootNote: 'mainly L5', region: 'shin-front', area: 'lower', pageId: LEG_PAGE },
  { id: 'extensor-digitorum-longus', name: 'Extensor digitorum longus', nerve: 'deep-fibular', roots: ['L5', 'S1'], region: 'shin-front', area: 'lower', pageId: LEG_PAGE },
  { id: 'tibialis-posterior', name: 'Tibialis posterior', nerve: 'tibial', roots: ['L4', 'L5'], region: 'calf-deep', area: 'lower', pageId: LEG_PAGE },
  { id: 'fibularis', name: 'Fibularis (peroneus) longus and brevis', nerve: 'superficial-fibular', roots: ['L5', 'S1', 'S2'], region: 'leg-outer', area: 'lower', pageId: LEG_PAGE },
  // trunk
  { id: 'rectus-abdominis', name: 'Rectus abdominis', nerve: 'thoracoabdominal', roots: ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'], region: 'abdomen', area: 'trunk', pageId: TRUNK_PAGE },
  { id: 'abdominal-obliques', name: 'External and internal obliques (both sides together)', nerve: 'thoracoabdominal', roots: ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'], rootNote: 'the internal oblique also receives L1', region: 'abdomen', area: 'trunk', pageId: TRUNK_PAGE },
  { id: 'erector-spinae', name: 'Erector spinae', nerve: 'posterior-rami', roots: [], rootNote: 'segmental: each level of the muscle is supplied by its own spinal nerve', region: 'back-lower', area: 'trunk', pageId: TRUNK_PAGE },
  { id: 'multifidus', name: 'Multifidus and the other deep back muscles', nerve: 'posterior-rami', roots: [], rootNote: 'segmental: each level is supplied by its own spinal nerve', region: 'back-lower', area: 'trunk', pageId: TRUNK_PAGE },
];

/* ───────────────────────────── movements ───────────────────────────── */

export const MOVEMENTS: Movement[] = [
  {
    id: 'shoulder.flexion', joint: 'shoulder', name: 'Shoulder flexion', plain: 'Raising the arm forward.', opposite: 'shoulder.extension',
    primeMovers: ['deltoid-anterior', 'pectoralis-major'],
    synergists: [
      { muscle: 'coracobrachialis', how: 'assists', note: 'Adds a little force at the start of the lift.' },
      { muscle: 'biceps-brachii', how: 'assists', note: 'Crosses the shoulder as well as the elbow, so it helps weakly.' },
      { muscle: 'serratus-anterior', how: 'stabilises', note: 'Holds the shoulder blade on the chest wall and turns it upward as the arm rises.' },
    ],
    tasks: { concentric: 'Lifting a box forward onto a shelf.', isometric: 'Holding the box out in front of you.', eccentric: 'Lowering the box slowly back down.' },
    weakness: 'Weak forward lifting with a weak deltoid suggests the axillary nerve or the C5 root; pain and weakness together are more often a tendon problem such as a [[cond.rotator-cuff-tear]] or [[cond.tendinopathy]]. Only the upper (clavicular) part of pectoralis major flexes the shoulder.',
    motion: { view: 'side', joint: 'shoulder', from: 0, to: 150, base: { elbow: 5 }, describe: 'Side view: the arm swings forward and up from the side of the body to above the head.' },
  },
  {
    id: 'shoulder.extension', joint: 'shoulder', name: 'Shoulder extension', plain: 'Moving the arm backward.', opposite: 'shoulder.flexion',
    primeMovers: ['latissimus-dorsi', 'deltoid-posterior'],
    synergists: [
      { muscle: 'teres-major', how: 'assists', note: 'Works with latissimus dorsi; sometimes called its little helper.' },
      { muscle: 'triceps-brachii', how: 'assists', note: 'Only its long head crosses the shoulder.' },
    ],
    tasks: { concentric: 'Pulling a rowing handle toward you.', isometric: 'Holding the handle at your side.', eccentric: 'Letting the handle return forward under control.' },
    weakness: 'Latissimus dorsi is tested by pulling the arm down and back against resistance, or by feeling it tighten with a cough. Isolated weakness is uncommon; it is one of the muscles people with [[cond.spinal-cord-injury]] rely on for transfers and crutch walking.',
    motion: { view: 'side', joint: 'shoulder', from: 0, to: -45, base: { elbow: 5 }, describe: 'Side view: the arm swings backward behind the body.' },
  },
  {
    id: 'shoulder.abduction', joint: 'shoulder', name: 'Shoulder abduction', plain: 'Raising the arm out to the side.', opposite: 'shoulder.adduction',
    primeMovers: ['deltoid-middle', 'supraspinatus'],
    synergists: [
      { muscle: 'trapezius', how: 'stabilises', note: 'Turns the shoulder blade upward so the arm can go above shoulder height.' },
      { muscle: 'serratus-anterior', how: 'stabilises', note: 'Pulls the shoulder blade around the chest wall and turns it upward with trapezius.' },
      { muscle: 'infraspinatus', how: 'stabilises', note: 'With the other rotator cuff muscles, keeps the head of the humerus centered in its socket while deltoid lifts.' },
    ],
    tasks: { concentric: 'Lifting a bag out to the side.', isometric: 'Holding the arm out level with the shoulder.', eccentric: 'Lowering the arm slowly to the side.' },
    weakness: 'Supraspinatus is traditionally taught as starting the movement and deltoid as continuing it, although both are active throughout. Painful or weak abduction is typical of a [[cond.rotator-cuff-tear]]; a weak deltoid with numbness over the outer shoulder suggests the axillary nerve; both muscles share the C5 root (see [[anat.dermatomes-and-myotomes]]).',
    motion: { view: 'front', joint: 'shoulder', from: 5, to: 150, describe: 'Front view: the arm rises out to the side and on above shoulder height.' },
  },
  {
    id: 'shoulder.adduction', joint: 'shoulder', name: 'Shoulder adduction', plain: 'Bringing the arm back down to the side.', opposite: 'shoulder.abduction',
    primeMovers: ['pectoralis-major', 'latissimus-dorsi'],
    synergists: [
      { muscle: 'teres-major', how: 'assists', note: 'Pulls the arm toward the body with latissimus dorsi.' },
      { muscle: 'coracobrachialis', how: 'assists', note: 'A weak adductor.' },
      { muscle: 'triceps-brachii', how: 'assists', note: 'Its long head helps hold the arm in.' },
    ],
    tasks: { concentric: 'Pulling a cable down to your side, or a pull-up on the way up.', isometric: 'Squeezing a ball between the arm and the chest.', eccentric: 'Lowering yourself slowly from a pull-up.' },
    weakness: 'Against gravity the arm is usually lowered by the abductors working eccentrically, not by the adductors; the adductors are needed when pulling down against resistance, as in climbing or using crutches (see [[dev.mobility-aids]]).',
    motion: { view: 'front', joint: 'shoulder', from: 90, to: 5, describe: 'Front view: the arm comes down from shoulder height to the side of the body.' },
  },
  {
    id: 'shoulder.medial-rotation', joint: 'shoulder', name: 'Shoulder medial (internal) rotation', plain: 'Turning the upper arm inward, as when reaching behind the back.', opposite: 'shoulder.lateral-rotation',
    primeMovers: ['subscapularis', 'pectoralis-major', 'latissimus-dorsi'],
    synergists: [
      { muscle: 'teres-major', how: 'assists', note: 'Turns the humerus inward with latissimus dorsi.' },
      { muscle: 'deltoid-anterior', how: 'assists', note: 'The front fibers add a little inward turn.' },
    ],
    tasks: { concentric: 'The forward part of a throw.', isometric: 'Pressing the palm against the abdomen.', eccentric: 'Slowing the arm as it is drawn back before a throw.' },
    weakness: 'The medial rotators are large and many, so they overpower the lateral rotators when the upper trunk of the brachial plexus (C5, C6) is injured: the arm then hangs turned inward. Subscapularis is the only rotator cuff muscle that turns the arm inward.',
    motion: { view: 'front', joint: 'elbow', from: 85, to: -60, base: { shoulder: 90 }, describe: 'Front view, with the arm held out to the side and the elbow bent to a right angle: the forearm swings from pointing up to pointing down as the upper arm turns inward.' },
  },
  {
    id: 'shoulder.lateral-rotation', joint: 'shoulder', name: 'Shoulder lateral (external) rotation', plain: 'Turning the upper arm outward, as when reaching to comb the hair.', opposite: 'shoulder.medial-rotation',
    primeMovers: ['infraspinatus', 'teres-minor'],
    synergists: [
      { muscle: 'deltoid-posterior', how: 'assists', note: 'The back fibers add a little outward turn.' },
    ],
    tasks: { concentric: 'Drawing the arm back before a throw.', isometric: 'Holding a door open with the back of the hand, elbow at the side.', eccentric: 'Slowing the arm at the end of a throw.' },
    weakness: 'Only two small muscles turn the arm outward, so weakness shows early: think of a [[cond.rotator-cuff-tear]] involving infraspinatus, the suprascapular nerve, or the C5 root.',
    motion: { view: 'front', joint: 'elbow', from: -60, to: 85, base: { shoulder: 90 }, describe: 'Front view, with the arm held out to the side and the elbow bent to a right angle: the forearm swings from pointing down to pointing up as the upper arm turns outward.' },
  },
  {
    id: 'elbow.flexion', joint: 'elbow', name: 'Elbow flexion', plain: 'Bending the elbow.', opposite: 'elbow.extension',
    primeMovers: ['brachialis', 'biceps-brachii'],
    synergists: [
      { muscle: 'brachioradialis', how: 'assists', note: 'Strongest with the forearm half-way between palm up and palm down, as when holding a mug.' },
      { muscle: 'deltoid-anterior', how: 'stabilises', note: 'With the other shoulder muscles, holds the upper arm still so the pull moves the forearm and not the shoulder.' },
    ],
    tasks: { concentric: 'Lifting a cup to the mouth.', isometric: 'Holding the cup half-way up.', eccentric: 'Lowering the cup slowly to the table: the elbow straightens, but the flexors are still the muscles working.' },
    weakness: 'Both prime movers are supplied by the musculocutaneous nerve from C5 and C6, the roots of the biceps reflex (see [[phys.spinal-reflexes]] and [[tool.dermatome-reflex-lab]]). Brachioradialis, supplied by the radial nerve, can still bend the elbow weakly. A sudden bulge in the arm after a pop suggests a biceps [[cond.tendon-rupture]].',
    motion: { view: 'side', joint: 'elbow', from: 5, to: 140, describe: 'Side view: the forearm swings up toward the shoulder as the elbow bends.' },
  },
  {
    id: 'elbow.extension', joint: 'elbow', name: 'Elbow extension', plain: 'Straightening the elbow.', opposite: 'elbow.flexion',
    primeMovers: ['triceps-brachii'],
    synergists: [
      { muscle: 'anconeus', how: 'assists', note: 'A small muscle behind the elbow that helps triceps and steadies the joint.' },
      { muscle: 'pectoralis-major', how: 'stabilises', note: 'In a push, the shoulder muscles hold the upper arm steady so triceps can straighten the elbow.' },
    ],
    tasks: { concentric: 'Pushing up from the floor in a push-up.', isometric: 'Holding a push-up half-way down.', eccentric: 'Lowering the chest to the floor slowly: the elbow bends, but triceps is still the muscle working.' },
    weakness: 'Triceps is supplied by the radial nerve, mainly from C7, the root of the triceps reflex. Weak elbow extension with normal elbow flexion points to C7 or the radial nerve high in the arm (see [[anat.peripheral-nerves]]). Triceps is what lets a person push up from a chair.',
    motion: { view: 'side', joint: 'elbow', from: 140, to: 5, describe: 'Side view: the forearm swings down and away from the shoulder as the elbow straightens.' },
  },
  {
    id: 'wrist.flexion', joint: 'wrist', name: 'Wrist flexion', plain: 'Bending the wrist toward the palm.', opposite: 'wrist.extension',
    primeMovers: ['flexor-carpi-radialis', 'flexor-carpi-ulnaris'],
    synergists: [
      { muscle: 'palmaris-longus', how: 'assists', note: 'A weak wrist flexor.' },
      { muscle: 'flexor-digitorum-superficialis', how: 'assists', note: 'The long finger flexors cross the wrist and flex it once the fingers are closed.' },
    ],
    tasks: { concentric: 'Curling a weight up with the palm facing up.', isometric: 'Holding a full pan level by its handle, palm up.', eccentric: 'Letting the weight roll slowly down toward the fingertips.' },
    weakness: 'The two prime movers have different nerves (median and ulnar), so one nerve injury weakens wrist flexion and pulls the hand to one side without abolishing it.',
    motion: { view: 'side', joint: 'wrist', from: 0, to: 70, base: { elbow: 90 }, describe: 'Side view, elbow bent with the palm facing up: the hand curls upward at the wrist.' },
  },
  {
    id: 'wrist.extension', joint: 'wrist', name: 'Wrist extension', plain: 'Bending the wrist toward the back of the hand.', opposite: 'wrist.flexion',
    primeMovers: ['extensor-carpi-radialis', 'extensor-carpi-ulnaris'],
    synergists: [
      { muscle: 'extensor-digitorum', how: 'assists', note: 'The long finger extensor crosses the wrist and helps extend it.' },
    ],
    tasks: { concentric: 'Lifting the hand off the table, palm down.', isometric: 'Holding the wrist cocked back while gripping a hammer: the extensors hold the wrist so the finger flexors can grip hard.', eccentric: 'Lowering the hand slowly back to the table.' },
    weakness: 'All the wrist extensors are supplied by the radial nerve, so a radial nerve injury gives a wrist drop, and the grip becomes weak because the wrist can no longer be held back. Roots: mainly C6 and C7 (see [[anat.peripheral-nerves]]).',
    motion: { view: 'side', joint: 'wrist', from: 0, to: -65, base: { elbow: 90 }, describe: 'Side view, elbow bent with the palm facing up: the hand bends downward, toward the back of the hand.' },
  },
  {
    id: 'hip.flexion', joint: 'hip', name: 'Hip flexion', plain: 'Lifting the thigh forward.', opposite: 'hip.extension',
    primeMovers: ['iliopsoas'],
    synergists: [
      { muscle: 'rectus-femoris', how: 'assists', note: 'The one part of quadriceps that crosses the hip.' },
      { muscle: 'sartorius', how: 'assists', note: 'A long strap muscle that helps flex the hip and the knee.' },
      { muscle: 'tensor-fasciae-latae', how: 'assists', note: 'Helps at the front and side of the hip.' },
      { muscle: 'rectus-abdominis', how: 'stabilises', note: 'The abdominal muscles hold the pelvis and lower back steady so iliopsoas lifts the thigh instead of arching the back.' },
    ],
    tasks: { concentric: 'Lifting the knee to climb a step.', isometric: 'Holding the knee up while standing on the other leg.', eccentric: 'Lowering the straight leg slowly to the bed.' },
    weakness: 'Hip flexion is the usual test of the L1 and L2 myotomes (see [[anat.dermatomes-and-myotomes]]). Weak hip flexors on both sides, with trouble climbing stairs, is a pattern of [[find.proximal-weakness]].',
    motion: { view: 'side', joint: 'hip', from: 0, to: 95, base: { knee: 15 }, describe: 'Side view: the thigh swings forward and up at the hip.' },
  },
  {
    id: 'hip.extension', joint: 'hip', name: 'Hip extension', plain: 'Moving the thigh backward, or straightening up from a bent hip.', opposite: 'hip.flexion',
    primeMovers: ['gluteus-maximus', 'hamstrings'],
    synergists: [
      { muscle: 'adductors', how: 'assists', note: 'The back (hamstring) part of adductor magnus extends the hip.' },
      { muscle: 'erector-spinae', how: 'stabilises', note: 'Holds the trunk upright on the pelvis as the hip extends.' },
    ],
    tasks: { concentric: 'Standing up from a chair, or climbing a stair.', isometric: 'Holding a bridge with the hips lifted off the floor.', eccentric: 'Bending forward slowly from the hips to pick something up.' },
    weakness: 'Gluteus maximus is needed for powerful extension (rising from a chair, stairs, running); in easy walking the hamstrings do most of the work. Trouble rising from a chair without using the arms is a classic sign of [[find.proximal-weakness]].',
    motion: { view: 'side', joint: 'hip', from: 0, to: -25, describe: 'Side view: the thigh swings backward at the hip.' },
  },
  {
    id: 'hip.abduction', joint: 'hip', name: 'Hip abduction', plain: 'Moving the leg out to the side.', opposite: 'hip.adduction',
    primeMovers: ['gluteus-medius-minimus'],
    synergists: [
      { muscle: 'tensor-fasciae-latae', how: 'assists', note: 'Shares the superior gluteal nerve and helps at the front of the hip.' },
    ],
    tasks: { concentric: 'Lifting the leg sideways while lying on your side.', isometric: 'Standing on one leg: the abductors of the standing leg hold the pelvis level. This is their main job in walking.', eccentric: 'Lowering the leg slowly back down.' },
    weakness: 'When the abductors are weak the pelvis drops on the opposite side each time the weak leg takes the weight (a Trendelenburg sign or gait; see [[proc.gait-assessment]]). Causes include the superior gluteal nerve, the L5 root and hip disease.',
    motion: { view: 'front', joint: 'hip', from: 3, to: 40, describe: 'Front view: the leg swings out to the side at the hip.' },
  },
  {
    id: 'hip.adduction', joint: 'hip', name: 'Hip adduction', plain: 'Bringing the leg back toward, or across, the midline.', opposite: 'hip.abduction',
    primeMovers: ['adductors'],
    synergists: [
      { muscle: 'gracilis', how: 'assists', note: 'A thin strap on the inner thigh that also crosses the knee.' },
      { muscle: 'pectineus', how: 'assists', note: 'A small muscle at the top of the inner thigh.' },
    ],
    tasks: { concentric: 'Squeezing the knees together against a ball.', isometric: 'Gripping a horse or a ball between the knees.', eccentric: 'Letting the legs part slowly against resistance, as when stopping a sideways slide.' },
    weakness: 'The adductors are supplied by the obturator nerve (L2 to L4). They are a common site of [[cond.muscle-strain]] (a groin strain) in sports with sudden changes of direction.',
    motion: { view: 'front', joint: 'hip', from: 40, to: -8, describe: 'Front view: the leg swings in from the side to just across the midline.' },
  },
  {
    id: 'knee.flexion', joint: 'knee', name: 'Knee flexion', plain: 'Bending the knee.', opposite: 'knee.extension',
    primeMovers: ['hamstrings'],
    synergists: [
      { muscle: 'gastrocnemius', how: 'assists', note: 'Crosses the back of the knee as well as the ankle.' },
      { muscle: 'popliteus', how: 'assists', note: 'Unlocks the fully straight knee so that bending can begin.' },
      { muscle: 'sartorius', how: 'assists', note: 'Helps bend the knee, with gracilis.' },
    ],
    tasks: { concentric: 'Bringing the heel toward the buttock while standing.', isometric: 'Holding the heel half-way up.', eccentric: 'Slowing the swinging shin just before the foot lands in a sprint, the moment hamstring strains typically happen.' },
    weakness: 'The hamstrings are supplied by the sciatic nerve (L5, S1, S2) and are the most often strained muscle group in sprinting (see [[cond.muscle-strain]]).',
    motion: { view: 'side', joint: 'knee', from: 0, to: 125, describe: 'Side view: the shin swings backward and up as the knee bends.' },
  },
  {
    id: 'knee.extension', joint: 'knee', name: 'Knee extension', plain: 'Straightening the knee.', opposite: 'knee.flexion',
    primeMovers: ['quadriceps-femoris'],
    synergists: [
      { muscle: 'tensor-fasciae-latae', how: 'stabilises', note: 'Through the iliotibial tract it helps steady the straight knee.' },
      { muscle: 'gluteus-maximus', how: 'stabilises', note: 'In standing up, the hip extensors work at the same time so the whole leg straightens.' },
    ],
    tasks: { concentric: 'Standing up from a chair.', isometric: 'Holding a half squat against a wall.', eccentric: 'Sitting down slowly, or walking downstairs: the knee bends, but quadriceps is still the muscle working.' },
    weakness: 'Quadriceps is supplied by the femoral nerve (L2 to L4) and is the muscle of the knee-jerk reflex. A weak quadriceps makes the knee give way, most of all on stairs. Long downhill walks load it eccentrically, a common cause of [[cond.delayed-onset-muscle-soreness]].',
    motion: { view: 'side', joint: 'knee', from: 90, to: 0, base: { hip: 80 }, describe: 'Side view, sitting with the thigh level: the shin swings forward and up as the knee straightens.' },
  },
  {
    id: 'ankle.dorsiflexion', joint: 'ankle', name: 'Ankle dorsiflexion', plain: 'Pulling the foot and toes up toward the shin.', opposite: 'ankle.plantarflexion',
    primeMovers: ['tibialis-anterior'],
    synergists: [
      { muscle: 'extensor-hallucis-longus', how: 'assists', note: 'Lifts the big toe and helps lift the foot.' },
      { muscle: 'extensor-digitorum-longus', how: 'assists', note: 'Lifts the other toes and helps lift the foot.' },
    ],
    tasks: { concentric: 'Lifting the toes clear of the ground as the leg swings forward.', isometric: 'Standing on the heels with the toes held up.', eccentric: 'Lowering the foot gently to the ground after the heel lands.' },
    weakness: 'Weak dorsiflexion gives a foot drop: the toes catch, and the foot slaps down after the heel lands (see [[proc.gait-assessment]]). Common causes are the common fibular (peroneal) nerve at the outer side of the knee and the L5 root; in an L5 root problem, turning the foot inward and hip abduction are usually weak as well. The front of the leg is also the commonest site of [[cond.compartment-syndrome]].',
    motion: { view: 'side', joint: 'ankle', from: 0, to: 20, describe: 'Side view: the front of the foot lifts toward the shin.' },
  },
  {
    id: 'ankle.plantarflexion', joint: 'ankle', name: 'Ankle plantarflexion', plain: 'Pointing the foot down, as when standing on tiptoe.', opposite: 'ankle.dorsiflexion',
    primeMovers: ['gastrocnemius', 'soleus'],
    synergists: [
      { muscle: 'tibialis-posterior', how: 'assists', note: 'A deep calf muscle that helps weakly and supports the arch.' },
      { muscle: 'fibularis', how: 'assists', note: 'Helps weakly and steadies the outer side of the ankle.' },
    ],
    tasks: { concentric: 'Rising onto tiptoe.', isometric: 'Standing still on tiptoe.', eccentric: 'Lowering the heels slowly from tiptoe, or landing from a jump.' },
    weakness: 'The calf muscles are supplied by the tibial nerve (S1, S2) and act through the Achilles tendon, the tendon of the ankle-jerk reflex. Being unable to rise onto tiptoe on one leg suggests the S1 root, the tibial nerve or an Achilles [[cond.tendon-rupture]].',
    motion: { view: 'side', joint: 'ankle', from: 0, to: -45, describe: 'Side view: the front of the foot points downward.' },
  },
  {
    id: 'ankle.inversion', joint: 'ankle', name: 'Foot inversion', plain: 'Turning the sole of the foot inward.', opposite: 'ankle.eversion',
    primeMovers: ['tibialis-anterior', 'tibialis-posterior'],
    synergists: [
      { muscle: 'extensor-hallucis-longus', how: 'assists', note: 'A weak invertor.' },
    ],
    tasks: { concentric: 'Turning the sole inward to look at it.', isometric: 'Holding the arch up while standing on one leg.', eccentric: 'Controlling the foot as it rolls outward onto uneven ground.' },
    weakness: 'The two invertors have different nerves: tibialis anterior the deep fibular nerve, tibialis posterior the tibial nerve, both mainly from L4 and L5. That is why inversion is often spared in a common fibular nerve injury but weak in an L5 root problem, a useful (not absolute) bedside distinction in a foot drop.',
    motion: { view: 'front', joint: 'ankle', from: 0, to: -30, describe: 'Front view: the sole tilts to face inward, toward the other foot.' },
  },
  {
    id: 'ankle.eversion', joint: 'ankle', name: 'Foot eversion', plain: 'Turning the sole of the foot outward.', opposite: 'ankle.inversion',
    primeMovers: ['fibularis'],
    synergists: [
      { muscle: 'extensor-digitorum-longus', how: 'assists', note: 'With the small fibularis tertius, helps turn the sole outward.' },
    ],
    tasks: { concentric: 'Turning the sole outward.', isometric: 'Holding the foot level on a side slope.', eccentric: 'Resisting the foot as it rolls inward, the movement of the usual ankle sprain.' },
    weakness: 'The evertors are supplied by the superficial fibular nerve (L5, S1). They protect the ankle from rolling inward; weakness after a sprain or a fibular nerve injury makes repeated sprains more likely.',
    motion: { view: 'front', joint: 'ankle', from: 0, to: 22, describe: 'Front view: the sole tilts to face outward, away from the other foot.' },
  },
  {
    id: 'spine.flexion', joint: 'spine', name: 'Trunk flexion', plain: 'Bending the trunk forward.', opposite: 'spine.extension',
    primeMovers: ['rectus-abdominis'],
    synergists: [
      { muscle: 'abdominal-obliques', how: 'assists', note: 'Working on both sides together, they help curl the trunk and tighten the abdominal wall.' },
      { muscle: 'iliopsoas', how: 'assists', note: 'With the legs fixed, as in a sit-up, it pulls the trunk up at the hips.' },
    ],
    tasks: { concentric: 'Curling up from lying, as in a sit-up.', isometric: 'Holding a half sit-up.', eccentric: 'Lowering the trunk slowly back to the floor.' },
    weakness: 'In standing, bending forward is mostly gravity, controlled by the back extensors working eccentrically; the abdominal muscles are needed to flex against resistance, as when sitting up from lying. They are also muscles of forced breathing out and coughing (see [[find.respiratory-muscle-weakness]]).',
    motion: { view: 'side', joint: 'trunk', from: 0, to: 65, describe: 'Side view: the trunk bends forward at the waist.' },
  },
  {
    id: 'spine.extension', joint: 'spine', name: 'Trunk extension', plain: 'Straightening up, or bending the trunk backward.', opposite: 'spine.flexion',
    primeMovers: ['erector-spinae'],
    synergists: [
      { muscle: 'multifidus', how: 'stabilises', note: 'Short deep muscles that steady one vertebra on the next.' },
      { muscle: 'gluteus-maximus', how: 'assists', note: 'When straightening up from a forward bend, the hip extensors do much of the lifting.' },
      { muscle: 'hamstrings', how: 'assists', note: 'Extend the hips with gluteus maximus as the trunk comes up.' },
    ],
    tasks: { concentric: 'Straightening up from a forward bend.', isometric: 'Holding the trunk level while leaning forward over a sink.', eccentric: 'Bending forward slowly to touch the toes: the trunk flexes, but the back extensors are the muscles working.' },
    weakness: 'The erector spinae are supplied level by level by the posterior rami, so no single nerve injury paralyzes them. They work hardest when holding or controlling a forward lean, the position in which a [[cond.low-back-strain]] typically occurs.',
    motion: { view: 'side', joint: 'trunk', from: 0, to: -25, describe: 'Side view: the trunk leans backward.' },
  },
];

/* ───────────────────────────── contraction types ───────────────────────────── */

export const CONTRACTION_TYPES: { id: ContractionType; name: string; length: string; summary: string }[] = [
  { id: 'concentric', name: 'Concentric', length: 'shorten', summary: 'The muscle makes more force than the load, so it shortens and the joint moves in the direction of the muscle\'s action.' },
  { id: 'isometric', name: 'Isometric', length: 'stay the same length', summary: 'The muscle\'s force equals the load, so it is active but the joint does not move.' },
  { id: 'eccentric', name: 'Eccentric', length: 'lengthen', summary: 'The load is greater than the muscle\'s force, so the active muscle is pulled longer. It acts as a brake while the joint moves the opposite way.' },
];

export const ROLE_LABEL: Record<Role, { name: string; plain: string }> = {
  prime: { name: 'Prime movers (agonists)', plain: 'The muscles that produce most of the force for the movement.' },
  antagonist: { name: 'Antagonists', plain: 'The muscles that produce the opposite movement. They relax to allow this one, and can brake or steady it.' },
  synergist: { name: 'Synergists and stabilisers', plain: 'Muscles that add a little force, or hold a nearby joint or bone still so the prime movers pull efficiently.' },
};

/* ───────────────────────────── muscle bands on the drawing ───────────────────────────── */

/**
 * Where each muscle region is drawn: a band beside a segment of the stick figure. `from` and `to` are fractions along
 * the segment (trunk: shoulder to hip; limbs: from the joint nearer the trunk). `side` is how many BAND_OFFSETs to the
 * side: side view, positive is the front of the body; front view, positive is the outer side of the limb.
 * A region missing from a view is not visible in that view; the text list always shows every muscle.
 */
export const REGIONS: Region[] = [
  { id: 'shoulder-front', label: 'front of the shoulder', views: { side: { segment: 'upperArm', from: 0, to: 0.3, side: 1 }, front: { segment: 'upperArm', from: 0, to: 0.3, side: 1 } } },
  { id: 'shoulder-top', label: 'point of the shoulder', views: { side: { segment: 'upperArm', from: 0, to: 0.3, side: 0 }, front: { segment: 'upperArm', from: 0, to: 0.32, side: 1 } } },
  { id: 'shoulder-back', label: 'back of the shoulder', views: { side: { segment: 'upperArm', from: 0, to: 0.3, side: -1 }, front: { segment: 'upperArm', from: 0, to: 0.3, side: -1 } } },
  { id: 'scapula', label: 'back of the shoulder blade', views: { side: { segment: 'trunk', from: 0.04, to: 0.26, side: -1.2 }, front: { segment: 'trunk', from: 0, to: 0.12, side: 2.2 } } },
  { id: 'scapula-deep', label: 'front of the shoulder blade (deep)', views: { side: { segment: 'trunk', from: 0.06, to: 0.26, side: 0 }, front: { segment: 'trunk', from: 0.16, to: 0.3, side: 2.2 } } },
  { id: 'chest', label: 'chest', views: { side: { segment: 'trunk', from: 0.08, to: 0.35, side: 1.2 }, front: { segment: 'trunk', from: 0.1, to: 0.32, side: 1 } } },
  { id: 'back-upper', label: 'side and back of the chest', views: { side: { segment: 'trunk', from: 0.3, to: 0.62, side: -1.2 }, front: { segment: 'trunk', from: 0.36, to: 0.62, side: 1.9 } } },
  { id: 'neck-shoulder', label: 'between neck and shoulder', views: { side: { segment: 'trunk', from: -0.1, to: 0.04, side: -1 }, front: { segment: 'trunk', from: -0.08, to: 0.02, side: 1.4 } } },
  { id: 'ribs-side', label: 'side of the ribs', views: { side: { segment: 'trunk', from: 0.28, to: 0.5, side: 0 }, front: { segment: 'trunk', from: 0.34, to: 0.55, side: 1 } } },
  { id: 'arm-front', label: 'front of the upper arm', views: { side: { segment: 'upperArm', from: 0.32, to: 0.95, side: 1 }, front: { segment: 'upperArm', from: 0.35, to: 0.95, side: 0 } } },
  { id: 'arm-back', label: 'back of the upper arm', views: { side: { segment: 'upperArm', from: 0.32, to: 0.95, side: -1 }, front: { segment: 'upperArm', from: 0.35, to: 0.95, side: -1 } } },
  { id: 'forearm-front', label: 'front (palm side) of the forearm', views: { side: { segment: 'forearm', from: 0.05, to: 0.7, side: 1 } } },
  { id: 'forearm-lateral', label: 'thumb side of the forearm', views: { side: { segment: 'forearm', from: 0, to: 0.5, side: 0 } } },
  { id: 'forearm-back', label: 'back of the forearm', views: { side: { segment: 'forearm', from: 0.05, to: 0.7, side: -1 } } },
  { id: 'hip-front', label: 'front of the hip', views: { side: { segment: 'thigh', from: 0, to: 0.22, side: 1 } } },
  { id: 'buttock', label: 'buttock', views: { side: { segment: 'thigh', from: 0, to: 0.24, side: -1.2 } } },
  { id: 'hip-side', label: 'side of the hip', views: { side: { segment: 'thigh', from: 0, to: 0.2, side: 0 }, front: { segment: 'thigh', from: 0, to: 0.24, side: 1.2 } } },
  { id: 'thigh-front', label: 'front of the thigh', views: { side: { segment: 'thigh', from: 0.26, to: 0.95, side: 1 }, front: { segment: 'thigh', from: 0.3, to: 0.95, side: 0 } } },
  { id: 'thigh-back', label: 'back of the thigh', views: { side: { segment: 'thigh', from: 0.28, to: 0.95, side: -1 } } },
  { id: 'thigh-inner', label: 'inner thigh', views: { side: { segment: 'thigh', from: 0.22, to: 0.8, side: 0 }, front: { segment: 'thigh', from: 0.08, to: 0.8, side: -1 } } },
  { id: 'shin-front', label: 'front of the leg', views: { side: { segment: 'shank', from: 0.1, to: 0.8, side: 1 }, front: { segment: 'shank', from: 0.1, to: 0.8, side: 0 } } },
  { id: 'calf', label: 'calf', views: { side: { segment: 'shank', from: 0.05, to: 0.7, side: -1 } } },
  { id: 'calf-deep', label: 'deep calf, inner side of the leg', views: { side: { segment: 'shank', from: 0.2, to: 0.9, side: 0 }, front: { segment: 'shank', from: 0.2, to: 0.9, side: -1 } } },
  { id: 'leg-outer', label: 'outer side of the leg', views: { side: { segment: 'shank', from: 0.15, to: 0.85, side: 0 }, front: { segment: 'shank', from: 0.15, to: 0.85, side: 1 } } },
  { id: 'abdomen', label: 'abdominal wall', views: { side: { segment: 'trunk', from: 0.42, to: 0.98, side: 1.2 }, front: { segment: 'trunk', from: 0.42, to: 0.98, side: 0 } } },
  { id: 'back-lower', label: 'along the spine', views: { side: { segment: 'trunk', from: 0.3, to: 0.98, side: -1.2 } } },
];

/* ───────────────────────────── lookups ───────────────────────────── */

function indexBy<T extends { id: string }>(list: T[]): Record<string, T> {
  const out: Record<string, T> = {};
  list.forEach((item) => { out[item.id] = item; });
  return out;
}

export const MUSCLE_BY_ID: Record<string, Muscle> = indexBy(MUSCLES);
export const NERVE_BY_ID = indexBy(NERVES) as Record<NerveId, Nerve>;
export const MOVEMENT_BY_ID = indexBy(MOVEMENTS) as Record<MovementId, Movement>;
export const REGION_BY_ID = indexBy(REGIONS) as Record<RegionId, Region>;

export const movementsOfJoint = (joint: JointId): Movement[] => MOVEMENTS.filter((m) => m.joint === joint);

/** antagonists are derived, never stored: the prime movers of the opposite movement */
export function antagonistsOf(id: MovementId): string[] {
  return MOVEMENT_BY_ID[MOVEMENT_BY_ID[id].opposite].primeMovers.slice();
}

export interface RoleEntry { muscle: Muscle; role: Role; how?: Synergist['how']; note?: string }

/** every muscle with a role in a movement: prime movers first, then antagonists, then synergists */
export function rolesFor(id: MovementId): RoleEntry[] {
  const m = MOVEMENT_BY_ID[id];
  const out: RoleEntry[] = [];
  m.primeMovers.forEach((mid) => out.push({ muscle: MUSCLE_BY_ID[mid], role: 'prime' }));
  antagonistsOf(id).forEach((mid) => out.push({ muscle: MUSCLE_BY_ID[mid], role: 'antagonist' }));
  m.synergists.forEach((s) => out.push({ muscle: MUSCLE_BY_ID[s.muscle], role: 'synergist', how: s.how, note: s.note }));
  return out;
}

export function roleOf(id: MovementId, muscleId: string): Role | null {
  const hit = rolesFor(id).filter((e) => e.muscle.id === muscleId)[0];
  return hit ? hit.role : null;
}

const ROLE_PRIORITY: Record<Role, number> = { prime: 3, antagonist: 2, synergist: 1 };

/** which role to draw on each region; where roles share a region the prime mover wins, then the antagonist */
export function regionRoles(id: MovementId): Partial<Record<RegionId, Role>> {
  const out: Partial<Record<RegionId, Role>> = {};
  rolesFor(id).forEach((e) => {
    const current = out[e.muscle.region];
    if (!current || ROLE_PRIORITY[e.role] > ROLE_PRIORITY[current]) out[e.muscle.region] = e.role;
  });
  return out;
}

/** the bands to draw for a movement in its own view */
export function bandsFor(id: MovementId): { region: Region; role: Role; spec: BandSpec }[] {
  const view = MOVEMENT_BY_ID[id].motion.view;
  const roles = regionRoles(id);
  const out: { region: Region; role: Role; spec: BandSpec }[] = [];
  REGIONS.forEach((region) => {
    const role = roles[region.id];
    const spec = region.views[view];
    if (role && spec) out.push({ region, role, spec });
  });
  return out;
}

const ROOT_ORDER = ['C', 'T', 'L', 'S'];
function rootRank(root: string): number {
  return ROOT_ORDER.indexOf(root.charAt(0)) * 100 + Number(root.slice(1));
}

/** the root levels of a set of muscles, without repeats, in order from the neck down */
export function rootsOfMuscles(muscleIds: string[]): string[] {
  const seen: Record<string, true> = {};
  muscleIds.forEach((mid) => MUSCLE_BY_ID[mid].roots.forEach((r) => { seen[r] = true; }));
  return Object.keys(seen).sort((a, b) => rootRank(a) - rootRank(b));
}

/** "C5, C6" for a muscle, or its note when it has no discrete levels */
export function rootText(muscle: Muscle): string {
  if (!muscle.roots.length) return muscle.rootNote ?? 'not given';
  return muscle.roots.join(', ') + (muscle.rootNote ? ` (${muscle.rootNote})` : '');
}

/** the nerves of a movement's prime movers, without repeats, in table order */
export function primeNerves(id: MovementId): NerveId[] {
  const out: NerveId[] = [];
  MOVEMENT_BY_ID[id].primeMovers.forEach((mid) => {
    const n = MUSCLE_BY_ID[mid].nerve;
    if (out.indexOf(n) < 0) out.push(n);
  });
  return out;
}

/** movements that have a prime mover supplied by this nerve: the ones expected to weaken if it is injured */
export function movementsWeakWithNerve(nerve: NerveId): Movement[] {
  return MOVEMENTS.filter((m) => primeNerves(m.id).indexOf(nerve) >= 0);
}

/** the muscles in the table supplied by a nerve */
export const musclesOfNerve = (nerve: NerveId): Muscle[] => MUSCLES.filter((m) => m.nerve === nerve);

/* ───────────────────────────── contraction types ───────────────────────────── */

export interface ContractionWork {
  type: ContractionType;
  /** the muscles doing the work: always this movement's prime movers */
  working: string[];
  /** the movement the joint is seen to make; null when it is held still */
  jointMovement: MovementId | null;
  lengthChange: 'shortens' | 'unchanged' | 'lengthens';
  task: string;
  explanation: string;
}

/** what the prime movers of a movement do in each type of contraction */
export function contractionWork(id: MovementId, type: ContractionType): ContractionWork {
  const m = MOVEMENT_BY_ID[id];
  const opposite = MOVEMENT_BY_ID[m.opposite];
  const working = m.primeMovers.slice();
  if (type === 'concentric') {
    return {
      type, working, jointMovement: m.id, lengthChange: 'shortens', task: m.tasks.concentric,
      explanation: `The prime movers shorten and the joint moves into ${m.name.toLowerCase()}.`,
    };
  }
  if (type === 'isometric') {
    return {
      type, working, jointMovement: null, lengthChange: 'unchanged', task: m.tasks.isometric,
      explanation: 'The prime movers are active but the joint is held still: force without movement.',
    };
  }
  return {
    type, working, jointMovement: opposite.id, lengthChange: 'lengthens', task: m.tasks.eccentric,
    explanation: `The joint moves the opposite way (${opposite.name.toLowerCase()}), but the muscles working are still the prime movers of ${m.name.toLowerCase()}: they lengthen under load and act as a brake. The muscles of ${opposite.name.toLowerCase()} are not needed, because the load does the moving.`,
  };
}

/* ───────────────────────────── pose and stick figure ───────────────────────────── */

/** the resting pose in each view: standing, arms by the sides */
export const REST_POSE: Record<View, Pose> = {
  side: { trunk: 0, shoulder: 0, elbow: 8, wrist: 0, hip: 0, knee: 0, ankle: 0 },
  front: { trunk: 0, shoulder: 6, elbow: 0, wrist: 0, hip: 3, knee: 0, ankle: 0 },
};

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const round2 = (x: number) => Math.round(x * 100) / 100;

/** the figure's joint angles a fraction `progress` (0 to 1) of the way through a movement */
export function poseAt(id: MovementId, progress: number): Pose {
  const motion = MOVEMENT_BY_ID[id].motion;
  const p = clamp01(progress);
  const pose: Pose = { ...REST_POSE[motion.view], ...(motion.base ?? {}) };
  pose[motion.joint] = motion.from + (motion.to - motion.from) * p;
  return pose;
}

/**
 * How far through the movement the figure is, `phase` (0 to 1) of the way through one sweep of the animation.
 * Concentric runs start to end; eccentric runs end to start (the joint moves the opposite way); isometric holds.
 */
export function progressFor(type: ContractionType, phase: number): number {
  const p = clamp01(phase);
  // ease in and out so the limb does not jerk
  const eased = p * p * (3 - 2 * p);
  if (type === 'isometric') return ISOMETRIC_HOLD;
  return type === 'concentric' ? eased : 1 - eased;
}

const RAD = Math.PI / 180;
/** a limb segment: angle 0 points straight down; positive swings toward +x (forward in the side view, outward in the front view) */
function limbEnd(start: Point, length: number, angle: number): Point {
  return { x: round2(start.x + length * Math.sin(angle * RAD)), y: round2(start.y + length * Math.cos(angle * RAD)) };
}

/**
 * Stick-figure joint positions for a pose.
 * Side view (figure faces right): trunk = forward bend; shoulder = forward lift of the arm; elbow = bend; wrist = bend
 * toward the palm; hip = forward lift of the thigh; knee = bend; ankle = toes up (positive) or down (negative).
 * Front view (the moving limbs are on the right of the drawing): shoulder and hip = lift out to the side; elbow = swing
 * of the forearm (used to show shoulder rotation with the arm out and the elbow bent); ankle = tilt of the sole, outer
 * edge up (positive, eversion) or inner edge up (negative, inversion). `toe` and `heel` are then the outer and inner
 * edges of the sole.
 */
export function skeleton(view: View, pose: Pose): Skeleton {
  const L = SEGMENT_LENGTH;
  const hipCentre: Point = { x: HIP_ORIGIN.x, y: HIP_ORIGIN.y };
  const trunk = view === 'side' ? pose.trunk : 0;
  const up = (from: Point, length: number): Point => ({
    x: round2(from.x + length * Math.sin(trunk * RAD)), y: round2(from.y - length * Math.cos(trunk * RAD)),
  });
  const shoulderCentre = up(hipCentre, L.trunk);
  const neck = up(hipCentre, L.trunk + L.neck);
  const head = up(hipCentre, L.trunk + L.neck + HEAD_RADIUS);
  const shoulder: Point = view === 'side' ? shoulderCentre : { x: shoulderCentre.x + SHOULDER_HALF_WIDTH, y: shoulderCentre.y };
  const hip: Point = view === 'side' ? hipCentre : { x: hipCentre.x + HIP_HALF_WIDTH, y: hipCentre.y };

  const upperArmAngle = pose.shoulder;
  const forearmAngle = upperArmAngle + pose.elbow;
  const elbow = limbEnd(shoulder, L.upperArm, upperArmAngle);
  const wrist = limbEnd(elbow, L.forearm, forearmAngle);
  const hand = limbEnd(wrist, L.hand, forearmAngle + pose.wrist);

  const thighAngle = pose.hip;
  const shankAngle = thighAngle - pose.knee;
  const knee = limbEnd(hip, L.thigh, thighAngle);
  const ankle = limbEnd(knee, L.shank, shankAngle);
  const footAngle = shankAngle + 90 + pose.ankle;
  const toe = limbEnd(ankle, view === 'side' ? L.foot : L.foot / 2, footAngle);
  const heel = limbEnd(ankle, view === 'side' ? L.foot / 4 : L.foot / 2, footAngle + 180);

  return { head, neck, shoulder, elbow, wrist, hand, hip, knee, ankle, toe, heel, shoulderCentre, hipCentre };
}

/** the two ends of a body segment, from the end nearer the trunk (trunk: shoulder to hip) */
export function segmentEnds(sk: Skeleton, segment: SegmentId): [Point, Point] {
  switch (segment) {
    case 'trunk': return [sk.shoulderCentre, sk.hipCentre];
    case 'upperArm': return [sk.shoulder, sk.elbow];
    case 'forearm': return [sk.elbow, sk.wrist];
    case 'thigh': return [sk.hip, sk.knee];
    default: return [sk.knee, sk.ankle];
  }
}

/** the line to draw for a muscle band: part of a segment, shifted sideways */
export function bandLine(sk: Skeleton, spec: BandSpec): [Point, Point] {
  const ends = segmentEnds(sk, spec.segment);
  const a = ends[0], b = ends[1];
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  // for a segment pointing down the drawing, the normal points to +x: the front (side view) or the outer side (front view)
  const nx = (dy / len) * spec.side * BAND_OFFSET, ny = (-dx / len) * spec.side * BAND_OFFSET;
  const at = (f: number): Point => ({ x: round2(a.x + dx * f + nx), y: round2(a.y + dy * f + ny) });
  return [at(spec.from), at(spec.to)];
}

/* ───────────────────────────── quiz ───────────────────────────── */

export type QuizKind = 'nerve' | 'muscle' | 'root';
export interface QuizOption { id: string; label: string }
export interface QuizQuestion {
  id: string;
  kind: QuizKind;
  movementId: MovementId;
  prompt: string;
  options: QuizOption[];
  answerId: string;
  /** linked text */
  explanation: string;
}

/** a small deterministic random-number generator (mulberry32): the same seed always gives the same sequence */
export function seededRandom(seed: number): () => number {
  let a = (Math.floor(seed) >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(list: T[], rand: () => number): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
  }
  return out;
}

const areaOfMovement = (id: MovementId): BodyArea => MUSCLE_BY_ID[MOVEMENT_BY_ID[id].primeMovers[0]].area;

/** movements whose prime movers all share one nerve: the only ones a "which nerve?" question is fair for */
export function singleNerveMovements(): Movement[] {
  return MOVEMENTS.filter((m) => primeNerves(m.id).length === 1);
}

/** movements whose prime movers all have discrete root levels */
export function rootQuizMovements(): Movement[] {
  return MOVEMENTS.filter((m) => m.primeMovers.every((mid) => MUSCLE_BY_ID[mid].roots.length > 0));
}

/** wrong answers: nearby ones (same part of the body) first, so the question is not given away */
function pickDistractors<T extends { area: BodyArea }>(pool: T[], area: BodyArea, rand: () => number): T[] {
  const near = shuffled(pool.filter((x) => x.area === area), rand);
  const far = shuffled(pool.filter((x) => x.area !== area), rand);
  return near.concat(far).slice(0, QUIZ_OPTION_COUNT - 1);
}

const muscleLine = (mid: string): string => {
  const mu = MUSCLE_BY_ID[mid];
  return `${mu.name}: ${NERVE_BY_ID[mu.nerve].name.toLowerCase()}${mu.roots.length ? `, ${mu.roots.join(', ')}` : ''}`;
};

/** build one question of a kind for a movement; throws if that kind is not fair for that movement */
export function buildQuestion(kind: QuizKind, movementId: MovementId, rand: () => number): QuizQuestion {
  const m = MOVEMENT_BY_ID[movementId];
  const area = areaOfMovement(movementId);
  const involved = m.primeMovers.concat(m.synergists.map((s) => s.muscle));
  const lower = m.name.toLowerCase();
  const table = `Prime movers of ${lower}: ${m.primeMovers.map(muscleLine).join('; ')}.`;
  let options: QuizOption[];
  let answerId: string;
  let prompt: string;
  let explanation: string;

  if (kind === 'nerve') {
    const nerves = primeNerves(movementId);
    if (nerves.length !== 1) throw new Error(`${movementId}: prime movers have more than one nerve`);
    const answer = NERVE_BY_ID[nerves[0]];
    const involvedNerves = involved.map((mid) => MUSCLE_BY_ID[mid].nerve);
    const pool = NERVES.filter((n) => n.id !== answer.id && involvedNerves.indexOf(n.id) < 0 && answer.related.indexOf(n.id) < 0 && n.related.indexOf(answer.id) < 0);
    options = [answer].concat(pickDistractors(pool, area, rand)).map((n) => ({ id: n.id, label: n.name }));
    answerId = answer.id;
    prompt = `${m.name} is weak on one side; the muscles are not painful. Which nerve supplies the prime movers of this movement?`;
    explanation = `${table} ${answer.note} ${m.weakness}`;
  } else if (kind === 'muscle') {
    const answer = MUSCLE_BY_ID[m.primeMovers[Math.floor(rand() * m.primeMovers.length)]];
    const pool = MUSCLES.filter((mu) => involved.indexOf(mu.id) < 0);
    options = [answer].concat(pickDistractors(pool, area, rand)).map((mu) => ({ id: mu.id, label: mu.name }));
    answerId = answer.id;
    prompt = `${m.name} is weak. Which of these muscles is a prime mover of this movement?`;
    explanation = `${table} ${m.weakness}`;
  } else {
    const roots = rootsOfMuscles(m.primeMovers);
    if (!roots.length || rootQuizMovements().indexOf(m) < 0) throw new Error(`${movementId}: no discrete root levels`);
    const label = roots.join(', ');
    const seen: Record<string, true> = {};
    seen[label] = true;
    const pool: { id: string; label: string; area: BodyArea }[] = [];
    rootQuizMovements().forEach((other) => {
      const otherRoots = rootsOfMuscles(other.primeMovers);
      const otherLabel = otherRoots.join(', ');
      const overlaps = otherRoots.some((r) => roots.indexOf(r) >= 0);
      if (overlaps || seen[otherLabel]) return;
      seen[otherLabel] = true;
      pool.push({ id: otherLabel, label: otherLabel, area: areaOfMovement(other.id) });
    });
    // root sets from the same limb overlap, so here the wrong answers come from other parts of the body
    options = [{ id: label, label }].concat(shuffled(pool, rand).slice(0, QUIZ_OPTION_COUNT - 1).map((o) => ({ id: o.id, label: o.label })));
    answerId = label;
    prompt = `${m.name} is weak. Which spinal root levels are usually given for its prime movers?`;
    explanation = `${table} Textbooks differ by a level here and there; see [[anat.dermatomes-and-myotomes]]. ${m.weakness}`;
  }
  return { id: `${kind}:${movementId}`, kind, movementId, prompt, options: shuffled(options, rand), answerId, explanation };
}

/** every (kind, movement) pair a question can fairly be built for */
export function quizPool(): { kind: QuizKind; movementId: MovementId }[] {
  const out: { kind: QuizKind; movementId: MovementId }[] = [];
  singleNerveMovements().forEach((m) => out.push({ kind: 'nerve', movementId: m.id }));
  MOVEMENTS.forEach((m) => out.push({ kind: 'muscle', movementId: m.id }));
  rootQuizMovements().forEach((m) => out.push({ kind: 'root', movementId: m.id }));
  return out;
}

/** a quiz round: `count` different questions, no movement asked twice, fixed by the seed */
export function buildQuiz(seed: number, count: number = QUIZ_LENGTH): QuizQuestion[] {
  const rand = seededRandom(seed);
  const used: Record<string, true> = {};
  const out: QuizQuestion[] = [];
  shuffled(quizPool(), rand).forEach((item) => {
    if (out.length >= count || used[item.movementId]) return;
    used[item.movementId] = true;
    out.push(buildQuestion(item.kind, item.movementId, rand));
  });
  return out;
}

export const isCorrect = (q: QuizQuestion, optionId: string): boolean => q.answerId === optionId;

/** score of a round: answers[i] is the option chosen for questions[i] (or undefined) */
export function scoreQuiz(questions: QuizQuestion[], answers: (string | undefined)[]): { correct: number; answered: number; total: number } {
  let correct = 0, answered = 0;
  questions.forEach((q, i) => {
    const a = answers[i];
    if (a === undefined) return;
    answered += 1;
    if (isCorrect(q, a)) correct += 1;
  });
  return { correct, answered, total: questions.length };
}

/* ───────────────────────────── practice state ───────────────────────────── */

export interface PracticeState { rounds: number; best: number }
export const EMPTY_PRACTICE: PracticeState = { rounds: 0, best: 0 };

/** read the stored practice state; anything malformed gives the empty state */
export function parsePractice(raw: string | null | undefined): PracticeState {
  if (!raw) return { ...EMPTY_PRACTICE };
  try {
    const v = JSON.parse(raw) as Partial<PracticeState> | null;
    const rounds = v && typeof v.rounds === 'number' && isFinite(v.rounds) ? Math.max(0, Math.floor(v.rounds)) : 0;
    const best = v && typeof v.best === 'number' && isFinite(v.best) ? Math.min(QUIZ_LENGTH, Math.max(0, Math.floor(v.best))) : 0;
    return { rounds, best };
  } catch {
    return { ...EMPTY_PRACTICE };
  }
}

export function recordRound(state: PracticeState, correct: number): PracticeState {
  return { rounds: state.rounds + 1, best: Math.max(state.best, Math.min(QUIZ_LENGTH, Math.max(0, Math.floor(correct)))) };
}

/** every linked-text string in the table, for the link check in the test */
export function allLinkedText(): string[] {
  return MOVEMENTS.map((m) => m.weakness);
}

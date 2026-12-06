import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Skeletal question bank, part A: bone tissue, the axial and limb skeleton, joints, bone physiology, healing,
 * bedside findings and musculoskeletal assessment. Every keyed answer rests on a statement of the canonical page(s)
 * in `refs` (preview: awaiting clinical review).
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
): Question => ({ id: `skeletal.q.${slug}`, topic, type, stem, options, answer, explanation, refs, ...(roles ? { roles } : {}), difficulty, sources });

const BONE = 'Bone tissue and the skeleton';
const JOINTS = 'Joints, cartilage and ligaments';
const TURNOVER = 'Bone turnover and growth';
const HEALING = 'Healing and mechanics';
const FINDINGS = 'Bedside findings';

const OPENSTAX = 'src.openstax-ap2e';
const ATLS = 'src.atls-10';
const BHOF = 'src.osteoporosis-bhof-2022';

const ACUTE_ROLES: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor'];

export const PART: Question[] = [
  // ─── Bone tissue and the skeleton (10) ────────────────────────────────────
  q(
    'bone-matrix-mineral-and-collagen', BONE, 'recall', 1,
    'Bone is both hard and slightly flexible. Which pair of matrix components gives it these two properties?',
    ['Elastin for hardness and keratin for flexibility', 'Hydroxyapatite (calcium phosphate) for hardness and type I collagen for flexibility', 'Type II collagen for hardness and proteoglycans for flexibility', 'Calcium carbonate for hardness and fibrin for flexibility'],
    1,
    'The mineral, mostly calcium phosphate as hydroxyapatite, resists compression, while type I collagen fibers resist tension and stop bone shattering like chalk. Type II collagen and proteoglycans are the main matrix of [[anat.articular-cartilage|articular cartilage]], not of [[anat.bone-tissue|bone]].',
    ['anat.bone-tissue', 'phys.bone-mineralization'], [OPENSTAX],
  ),
  q(
    'spongy-bone-red-marrow', BONE, 'recall', 1,
    'In an adult, where is most of the red, blood-forming marrow found?',
    ['In the medullary cavity of the tibial and radial shafts', 'In the spongy bone of the axial skeleton, such as the pelvis, vertebrae, sternum and ribs', 'In the compact bone of the skull vault only', 'In the articular cartilage at the ends of long bones'],
    1,
    'In adults red marrow sits mainly in the spaces of spongy (trabecular) bone in the axial skeleton and the upper ends of the femur and humerus; the shafts of long bones fill with yellow, fatty marrow. This is why the pelvis is a usual site for [[proc.bone-marrow-biopsy|marrow sampling]] and why [[phys.hematopoiesis|blood formation]] depends on the skeleton.',
    ['anat.bone-tissue', 'anat.bone-marrow', 'phys.hematopoiesis'], [OPENSTAX],
  ),
  q(
    'growth-plate-cartilage-weak-point', BONE, 'recall', 2,
    'Why does a twisting injury near the knee of a 12-year-old often damage the growth plate rather than the ligaments?',
    ['The growth plate is cartilage and is weaker than the surrounding ligaments and bone', 'Children have no ligaments around the knee until puberty', 'The growth plate is the hardest part of a child’s bone and transmits all the force', 'Ligaments in children are attached to the growth plate itself'],
    0,
    'The [[anat.growth-plate|growth plate]] (physis) is a disc of cartilage between the epiphysis and metaphysis and is mechanically weaker than ligament in a growing child. That is why a [[cond.growth-plate-injury|growth-plate injury]] is common where an adult would sprain a ligament, and why it can disturb later growth.',
    ['anat.growth-plate', 'cond.growth-plate-injury'], [OPENSTAX],
  ),
  q(
    'pterion-middle-meningeal-artery', BONE, 'interpretation', 2,
    'A blow to the side of the head fractures the thin bone where the frontal, parietal, temporal and sphenoid bones meet. Which vessel lies under this point and can bleed into an epidural hematoma?',
    ['Middle meningeal artery', 'Internal carotid artery', 'Superior sagittal sinus', 'Vertebral artery'],
    0,
    'The pterion is one of the thinnest areas of the [[anat.skull|skull]], and the anterior branch of the middle meningeal artery runs just beneath it. A fracture here can tear the artery and cause an epidural hematoma; the superior sagittal sinus runs in the midline, not at the side.',
    ['anat.skull'], [OPENSTAX, ATLS],
  ),
  q(
    'vertebral-counts', BONE, 'recall', 1,
    'How many vertebrae are there in each movable region of the typical adult vertebral column?',
    ['5 cervical, 12 thoracic, 7 lumbar', '7 cervical, 12 thoracic, 5 lumbar', '7 cervical, 10 thoracic, 7 lumbar', '8 cervical, 12 thoracic, 4 lumbar'],
    1,
    'The typical [[anat.vertebral-column|vertebral column]] has 7 cervical, 12 thoracic (one for each pair of ribs) and 5 lumbar vertebrae above the fused sacrum and coccyx. There are eight cervical nerve roots but only seven cervical vertebrae, a common source of confusion.',
    ['anat.vertebral-column'], [OPENSTAX],
  ),
  q(
    'cord-ends-l1-l2', BONE, 'interpretation', 2,
    'At about which vertebral level does the spinal cord end in most adults, below which the canal contains the cauda equina?',
    ['C7–T1', 'T6–T7', 'L1–L2', 'S1–S2'],
    2,
    'The [[anat.spinal-cord|spinal cord]] usually ends around the L1–L2 level; below it the canal holds the nerve roots of the cauda equina. A [[cond.disc-herniation|lumbar disc herniation]] therefore compresses roots, and a large central one can cause [[cond.cauda-equina-syndrome|cauda equina syndrome]] rather than a cord injury.',
    ['anat.vertebral-column', 'anat.spinal-cord', 'cond.cauda-equina-syndrome'], [OPENSTAX],
  ),
  q(
    'disc-posterolateral-herniation', BONE, 'interpretation', 2,
    'In which direction does the nucleus pulposus of a lumbar disc most often herniate, and why?',
    ['Straight forward, because the anterior annulus is thinnest', 'Posterolaterally, where the annulus is thinner and the posterior longitudinal ligament is narrow', 'Upward into the vertebral body, because the end plate is absent', 'Laterally outside the spine, because the facet joints push it there'],
    1,
    'The annulus fibrosus is thinner at the back, and the posterior longitudinal ligament covers only the midline, so the nucleus usually escapes posterolaterally toward the exiting or traversing nerve root. This explains the root pain of [[cond.disc-herniation|sciatica]]; see [[anat.intervertebral-discs]].',
    ['anat.intervertebral-discs', 'cond.disc-herniation'], [OPENSTAX, 'src.disc-herniation-nass-2014'],
  ),
  q(
    'pelvic-ring-breaks-twice', BONE, 'interpretation', 2,
    'Why does finding one break in the pelvic ring on an X-ray prompt a search for a second injury?',
    ['A ring of bone and ligament usually breaks or disrupts in at least two places', 'The pelvis is formed of a single bone that always fractures completely', 'A single break always involves the hip joint as well', 'The sacrum cannot be seen on any X-ray'],
    0,
    'The [[anat.pelvis|bony pelvis]] — the sacrum and two hip bones joined by strong ligaments — behaves as a ring, and like a rigid ring it usually breaks in two places; the second disruption may be a ligament injury at the sacroiliac joint or pubic symphysis. Missed posterior injury matters because it is linked to the bleeding of [[cond.pelvic-fracture|pelvic fracture]].',
    ['anat.pelvis', 'cond.pelvic-fracture'], [OPENSTAX, ATLS],
  ),
  q(
    'humeral-shaft-radial-nerve', BONE, 'interpretation', 2,
    'After a fracture of the middle of the humerus, a patient cannot extend the wrist or fingers (wrist drop). Which nerve is most likely injured?',
    ['Ulnar nerve', 'Median nerve', 'Axillary nerve', 'Radial nerve'],
    3,
    'The radial nerve winds around the back of the humeral shaft in the spiral groove, so a mid-shaft fracture can injure it and cause wrist drop. The axillary nerve wraps around the surgical neck higher up, which is why it is the one checked after [[cond.shoulder-dislocation|shoulder dislocation]].',
    ['anat.bones-of-upper-limb', 'proc.limb-neurovascular-assessment'], [OPENSTAX],
  ),
  q(
    'fibular-neck-foot-drop', BONE, 'interpretation', 2,
    'A tight below-knee cast presses on the outer side of the leg just below the knee. The patient later cannot lift the foot and drags the toes. Which nerve was compressed?',
    ['Tibial nerve behind the knee', 'Femoral nerve in the thigh', 'Common fibular (peroneal) nerve at the neck of the fibula', 'Sural nerve at the ankle'],
    2,
    'The common fibular nerve winds superficially around the neck of the fibula, where a cast, splint edge or fracture can compress it and cause foot drop. Padding this point is part of [[proc.casting|cast care]]; see [[anat.bones-of-lower-limb]].',
    ['anat.bones-of-lower-limb', 'proc.casting'], [OPENSTAX],
  ),

  // ─── Joints, cartilage and ligaments (6) ──────────────────────────────────
  q(
    'articular-cartilage-avascular', JOINTS, 'recall', 1,
    'Why does damaged articular cartilage in an adult heal so poorly?',
    ['It has a rich blood supply that washes away repair cells', 'It has no blood vessels and few cells, and is nourished by diffusion from synovial fluid', 'It is replaced by bone every few weeks', 'It is made mostly of type I collagen, which cannot be repaired'],
    1,
    '[[anat.articular-cartilage|Articular cartilage]] is hyaline cartilage with no blood vessels or nerves and sparse chondrocytes; it relies on diffusion from synovial fluid helped by joint loading. Without a blood supply, deep defects tend to fill with weaker fibrocartilage ([[phys.cartilage-physiology]]).',
    ['anat.articular-cartilage', 'phys.cartilage-physiology'], [OPENSTAX],
  ),
  q(
    'shoulder-mobility-vs-stability', JOINTS, 'recall', 1,
    'Why is the shoulder (glenohumeral joint) the large joint that dislocates most often?',
    ['Its ball sits in a shallow socket, trading stability for a wide range of movement', 'It has no ligaments or joint capsule', 'Its socket is deeper than the hip’s, so the ball is levered out', 'It bears more body weight than the hip or knee'],
    0,
    'The large humeral head sits against a small, shallow glenoid, deepened only by the labrum and held mainly by the rotator cuff muscles and capsule, so it moves widely but dislocates easily. The [[anat.hip-joint|hip]], with its deep acetabulum, is the opposite trade-off; see [[anat.shoulder-joint]].',
    ['anat.shoulder-joint', 'anat.hip-joint', 'cond.shoulder-dislocation'], [OPENSTAX],
  ),
  q(
    'ligament-slow-healing', JOINTS, 'recall', 2,
    'Which feature of ligaments best explains why a sprain can take many weeks to heal?',
    ['Ligaments are made of loose, highly cellular tissue with many vessels', 'Ligaments are dense regular collagen tissue with a poor blood supply', 'Ligaments are lined with hyaline cartilage', 'Ligaments contain smooth muscle that keeps tearing'],
    1,
    '[[anat.ligaments|Ligaments]] are dense regular connective tissue — parallel collagen bundles with few cells and a modest blood supply — so repair is slow and the scar is initially weaker than the original tissue ([[phys.ligament-healing]]). This is why graded return to load matters after a [[cond.sprain|sprain]].',
    ['anat.ligaments', 'phys.ligament-healing', 'cond.sprain'], [OPENSTAX],
  ),
  q(
    'synovial-joint-features', JOINTS, 'recall', 1,
    'Which set of features defines a synovial joint?',
    ['Bones joined directly by fibrous tissue with no cavity', 'Bones joined by a pad of fibrocartilage with no cavity', 'A joint cavity, articular cartilage, a capsule lined by synovial membrane, and synovial fluid', 'A joint cavity filled with blood that nourishes the bone ends'],
    2,
    '[[anat.synovial-joints|Synovial joints]] such as the knee and shoulder have a cavity enclosed by a capsule whose synovial lining makes lubricating fluid, with [[anat.articular-cartilage|articular cartilage]] on the bone ends. Skull sutures are fibrous joints and the pubic symphysis and intervertebral joints are cartilaginous.',
    ['anat.synovial-joints', 'anat.articular-cartilage'], [OPENSTAX],
  ),
  q(
    'femoral-head-blood-supply', JOINTS, 'interpretation', 3,
    'Why can a displaced fracture of the femoral neck lead to collapse of the femoral head months later?',
    ['The fracture always enters the knee joint', 'The main vessels to the femoral head run along the neck and can be torn, leaving the head without blood', 'The femoral head is supplied by the obturator nerve, which is cut', 'Synovial fluid cannot reach the head once the neck is broken'],
    1,
    'Most blood reaches the femoral head through branches of the medial circumflex femoral artery running up the neck inside the capsule, and a displaced intracapsular fracture can disrupt them. The head may then die and collapse ([[cond.avascular-necrosis|avascular necrosis]]), one reason displaced intracapsular [[cond.hip-fracture|hip fractures]] are often treated with [[proc.joint-replacement|replacement]].',
    ['anat.hip-joint', 'cond.avascular-necrosis', 'cond.hip-fracture'], [OPENSTAX, 'src.hip-fracture-aaos-2022'],
  ),
  q(
    'knee-menisci-role', JOINTS, 'recall', 2,
    'What is the main job of the menisci of the knee?',
    ['To produce synovial fluid', 'To spread load between the curved femur and the flatter tibia and add stability', 'To attach the quadriceps tendon to the tibia', 'To limit forward movement of the tibia, as the main ligament does'],
    1,
    'The C-shaped fibrocartilage menisci deepen the tibial surface, spread load across the [[anat.knee-joint|knee]] and help stability. Limiting forward glide of the tibia is the job of the anterior cruciate ligament, a different structure; a torn meniscus can cause [[find.joint-locking|locking]].',
    ['anat.knee-joint', 'cond.knee-ligament-injury', 'find.joint-locking'], [OPENSTAX],
  ),

  // ─── Bone turnover and growth (5) ─────────────────────────────────────────
  q(
    'osteoclast-resorbs', TURNOVER, 'recall', 1,
    'Which cell breaks down (resorbs) bone during remodeling?',
    ['Osteoblast', 'Osteocyte', 'Chondrocyte', 'Osteoclast'],
    3,
    'Osteoclasts are large multinucleated cells from the monocyte–macrophage line that dissolve mineral and digest matrix; osteoblasts then lay down new bone, and osteocytes are former osteoblasts buried in the matrix that sense load ([[phys.bone-remodeling]]). [[drug.bisphosphonates|Bisphosphonates]] work by slowing osteoclasts.',
    ['phys.bone-remodeling', 'anat.bone-tissue', 'drug.bisphosphonates'], [OPENSTAX],
  ),
  q(
    'menopause-resorption', TURNOVER, 'interpretation', 2,
    'Why does bone loss usually speed up in the years after menopause?',
    ['Estrogen falls, and resorption by osteoclasts increases more than formation', 'Estrogen rises and blocks osteoblasts', 'Calcium absorption from the gut stops completely', 'Growth plates reopen and draw calcium from bone'],
    0,
    'Estrogen restrains osteoclast activity; when it falls after [[phys.puberty-and-menopause|menopause]], resorption outpaces formation and bone mass falls fastest in the first years. This is a key step toward [[cond.osteoporosis|osteoporosis]] ([[phys.bone-mass-across-lifespan]]).',
    ['phys.bone-mass-across-lifespan', 'phys.bone-remodeling', 'cond.osteoporosis'], [OPENSTAX, BHOF],
  ),
  q(
    'peak-bone-mass-timing', TURNOVER, 'recall', 1,
    'When is peak bone mass usually reached?',
    ['Before age 5', 'At puberty, around age 12', 'In early adulthood, by about the late twenties or early thirties', 'In the sixties, just before bone loss begins'],
    2,
    'Bone mass builds through childhood and adolescence and peaks in early adulthood; after that, slow net loss begins and speeds up in women after menopause. A higher peak, helped by exercise and adequate calcium and vitamin D in youth, gives more reserve later ([[phys.bone-mass-across-lifespan]]).',
    ['phys.bone-mass-across-lifespan', 'phys.mechanical-loading'], [OPENSTAX, BHOF],
  ),
  q(
    'bed-rest-bone-loss', TURNOVER, 'interpretation', 2,
    'An adult is immobilized in bed for several weeks after a spinal injury. What happens to bone, and why?',
    ['Bone mass rises because the bones are rested', 'Nothing changes in adults because remodeling stops after growth ends', 'Bone mass rises only in the legs', 'Bone is lost, because reduced mechanical loading lets resorption exceed formation'],
    3,
    'Osteocytes sense strain; when loading falls, the balance of [[phys.bone-remodeling|remodeling]] tips toward resorption and bone is lost, sometimes with a rise in blood and urine calcium ([[phys.mechanical-loading]]). Adult bone keeps remodeling throughout life, which is also how it adapts upward to exercise.',
    ['phys.mechanical-loading', 'phys.bone-remodeling', 'lab.calcium'], [OPENSTAX],
  ),
  q(
    'vitamin-d-calcium-absorption', TURNOVER, 'recall', 2,
    'What is the main way vitamin D supports mineralization of new bone?',
    ['It forms the collagen framework of osteoid', 'It increases absorption of calcium and phosphate from the gut', 'It blocks parathyroid hormone completely', 'It converts cartilage directly into bone'],
    1,
    'Active vitamin D (calcitriol) raises intestinal absorption of calcium and phosphate, supplying the mineral that [[phys.bone-mineralization|mineralizes]] osteoid. When it is lacking, osteoid stays poorly mineralized — [[cond.osteomalacia|osteomalacia]] in adults and rickets in children ([[phys.calcium-homeostasis]]).',
    ['phys.bone-mineralization', 'phys.calcium-homeostasis', 'phys.vitamin-d-synthesis', 'cond.osteomalacia'], [OPENSTAX],
  ),

  // ─── Healing and mechanics (6) ────────────────────────────────────────────
  q(
    'fracture-healing-order', HEALING, 'recall', 1,
    'What is the usual order of stages in healing of a fracture that is not rigidly fixed?',
    ['Hard callus, hematoma, remodeling, soft callus', 'Hematoma and inflammation, soft (cartilage) callus, hard (bony) callus, remodeling', 'Remodeling, hematoma, soft callus, hard callus', 'Soft callus, remodeling, hematoma, hard callus'],
    1,
    'A hematoma forms and inflammation recruits repair cells; a soft callus of fibrous tissue and cartilage bridges the gap, is replaced by woven bone (hard callus), and is remodeled over months toward the original shape ([[phys.fracture-healing]]). Rigid surgical fixation can allow direct bone healing with little callus.',
    ['phys.fracture-healing', 'proc.open-reduction-internal-fixation'], [OPENSTAX],
  ),
  q(
    'fracture-healing-impairers', HEALING, 'interpretation', 2,
    'Which factor is well known to slow fracture healing?',
    ['Moderate early weight bearing when the surgeon allows it', 'A good blood supply to the fracture ends', 'Smoking', 'Adequate dietary protein'],
    2,
    'Smoking impairs blood flow and bone formation and is linked to slower union and nonunion; poor blood supply, infection, excessive movement at the fracture, diabetes and malnutrition also slow healing. Controlled loading, when allowed, can help callus form ([[phys.fracture-healing]]).',
    ['phys.fracture-healing', 'cond.fracture'], [OPENSTAX],
  ),
  q(
    'synovial-fluid-lubricants', HEALING, 'recall', 2,
    'Which components of synovial fluid are chiefly responsible for its lubricating properties?',
    ['Hyaluronic acid and lubricin', 'Hemoglobin and fibrinogen', 'Urate and calcium pyrophosphate', 'Neutrophils and immunoglobulins'],
    0,
    'Hyaluronic acid gives synovial fluid its viscosity, and the glycoprotein lubricin coats cartilage surfaces to cut friction ([[phys.joint-lubrication]]). Crystals and many neutrophils in the fluid are signs of disease, which is why [[lab.synovial-fluid-analysis|synovial fluid analysis]] looks for them.',
    ['phys.joint-lubrication', 'lab.synovial-fluid-analysis'], [OPENSTAX],
  ),
  q(
    'lifting-disc-load', HEALING, 'interpretation', 2,
    'Why is lifting a heavy box with the trunk bent forward and the load held far from the body more stressful for the lumbar discs than lifting it close to the body?',
    ['The discs bear less load when the trunk is bent', 'A longer lever arm requires much greater back-muscle force, which compresses the discs, and flexion pushes the nucleus backward', 'The facet joints carry all the load in flexion', 'Holding the load away from the body relaxes the back muscles'],
    1,
    'The back extensors act close to the spine, so a load held far forward on a long lever arm demands a large muscle force that compresses the discs; flexion also pushes the nucleus toward the posterior annulus ([[phys.spinal-biomechanics]]). This links everyday lifting to [[cond.disc-herniation|disc herniation]].',
    ['phys.spinal-biomechanics', 'anat.intervertebral-discs', 'cond.disc-herniation'], [OPENSTAX],
  ),
  q(
    'trendelenburg-gait', HEALING, 'interpretation', 3,
    'While a patient stands on the right leg only, the left side of the pelvis drops. Weakness of which muscle group on which side explains this?',
    ['Right hip flexors', 'Left hip abductors', 'Left quadriceps', 'Right hip abductors (gluteus medius and minimus)'],
    3,
    'The hip abductors of the stance leg hold the pelvis level during single-leg stance; if the right abductors are weak, the unsupported left side drops (a positive Trendelenburg sign). The same weakness shows as a lurching walk during stance phase of the [[phys.gait-cycle|gait cycle]], for example after [[proc.joint-replacement|hip surgery]].',
    ['phys.gait-cycle', 'anat.hip-joint', 'phys.joint-mechanics'], [OPENSTAX],
  ),
  q(
    'antalgic-gait-stance', HEALING, 'interpretation', 1,
    'A patient with a painful left ankle walks with a limp. How does the gait cycle typically change on the painful side (an antalgic gait)?',
    ['The stance phase on the left is shortened to limit time bearing weight', 'The swing phase on the left disappears', 'Both legs spend longer in stance at the same time', 'Step length on the left becomes much longer'],
    0,
    'In an antalgic gait the person spends as little time as possible on the painful leg, so stance on that side is shortened and the step of the other leg is quicker ([[phys.gait-cycle]]). Being unable to take weight at all is a different, more significant finding ([[find.inability-to-bear-weight]]).',
    ['phys.gait-cycle', 'find.inability-to-bear-weight'], [OPENSTAX],
  ),

  // ─── Bedside findings (8) ─────────────────────────────────────────────────
  q(
    'morning-stiffness-inflammatory', FINDINGS, 'interpretation', 1,
    'Which pattern of morning stiffness most suggests an inflammatory arthritis rather than osteoarthritis?',
    ['Stiffness lasting under 10 minutes that eases quickly', 'No stiffness at all, but pain at the end of the day', 'Stiffness only after a long walk', 'Stiffness lasting more than an hour, easing with activity'],
    3,
    'Prolonged [[find.morning-stiffness|morning stiffness]], often over an hour and easing as the person moves, points to inflammatory arthritis such as [[cond.rheumatoid-arthritis|rheumatoid arthritis]]. [[cond.osteoarthritis|Osteoarthritis]] typically causes brief stiffness after rest and pain that worsens with use.',
    ['find.morning-stiffness', 'cond.rheumatoid-arthritis', 'cond.osteoarthritis'], [OPENSTAX, 'src.ra-acr-2021'],
  ),
  q(
    'rapid-hemarthrosis-acl', FINDINGS, 'interpretation', 2,
    'A soccer player feels a pop while pivoting, and the knee swells tensely within two hours. What does rapid swelling like this most suggest?',
    ['Bleeding into the joint (hemarthrosis), for example from an anterior cruciate ligament tear or fracture', 'A slowly forming reactive effusion from a minor bruise', 'Gout, because swelling after trauma is always crystal-related', 'Bursitis outside the joint capsule'],
    0,
    'Swelling within a few hours of injury is usually blood in the joint; common causes are an anterior cruciate ligament tear and an intra-articular fracture. A meniscal tear alone more often swells slowly over a day ([[find.joint-effusion]], [[cond.knee-ligament-injury]]).',
    ['find.joint-effusion', 'cond.knee-ligament-injury'], [OPENSTAX, 'src.ottawa-knee-1996'],
  ),
  q(
    'true-locking-meniscus', FINDINGS, 'interpretation', 2,
    'A patient’s knee intermittently gets stuck and cannot fully straighten until they wiggle it free. What does this true locking most suggest?',
    ['Patellar tendon rupture', 'A mechanical block such as a torn meniscus fragment or loose body', 'Pain inhibition alone, with nothing in the joint', 'Femoral shaft fracture'],
    1,
    'True [[find.joint-locking|locking]] — a sudden block to full extension that is freed by manoeuvring — suggests something caught in the joint, such as a displaced meniscal flap or a loose body. "Giving way" without a block points more to [[find.joint-instability|instability]], for example after ligament injury.',
    ['find.joint-locking', 'find.joint-instability', 'cond.knee-ligament-injury'], [OPENSTAX],
  ),
  q(
    'shortened-externally-rotated', FINDINGS, 'interpretation', 1,
    'An older woman cannot get up after a fall. Her right leg lies shortened and turned outward. Which injury does this classic appearance suggest?',
    ['Anterior cruciate ligament tear', 'Ankle fracture', 'Hip fracture (proximal femur)', 'Patellar dislocation'],
    2,
    'A [[find.shortened-rotated-leg|shortened, externally rotated leg]] after a fall is the classic sign of a displaced [[cond.hip-fracture|hip fracture]]; muscle pull shortens the limb and the leg falls outward. An undisplaced hip fracture may show no deformity, so a normal-looking leg does not exclude it.',
    ['find.shortened-rotated-leg', 'cond.hip-fracture'], [OPENSTAX, 'src.hip-fracture-aaos-2022'],
  ),
  q(
    'posterior-hip-dislocation-posture', FINDINGS, 'interpretation', 3,
    'After a car crash in which the knee struck the dashboard, a driver’s leg is shortened, flexed, adducted and internally rotated. What is the most likely injury?',
    ['Posterior hip dislocation', 'Intertrochanteric fracture', 'Anterior shoulder dislocation', 'Isolated patellar fracture'],
    0,
    'A dashboard blow drives the femur backward out of the acetabulum; the posterior [[cond.dislocation|hip dislocation]] holds the leg flexed, adducted and internally rotated. External rotation is the usual picture of a [[cond.hip-fracture|hip fracture]], and the sciatic nerve must be checked ([[proc.limb-neurovascular-assessment]]).',
    ['find.shortened-rotated-leg', 'cond.dislocation', 'proc.limb-neurovascular-assessment'], [OPENSTAX, ATLS], ACUTE_ROLES,
  ),
  q(
    'do-not-elicit-crepitus', FINDINGS, 'safety', 1,
    'While assessing a suspected limb fracture, a student wants to move the limb to feel for grating of bone ends (crepitus). What is the right approach?',
    ['Move the limb back and forth until crepitus is felt, to confirm the fracture', 'Ask the patient to move the limb against resistance', 'Do not try to produce crepitus; note it if felt and immobilize the limb', 'Tap the bone firmly with a reflex hammer'],
    2,
    'Deliberately grating bone ends adds pain and can damage vessels, nerves and soft tissue; [[find.bony-crepitus|crepitus]] is recorded if noticed, not sought. Point tenderness, deformity and loss of function are enough to treat as a fracture and [[proc.splinting|splint]].',
    ['find.bony-crepitus', 'proc.splinting', 'cond.fracture'], [ATLS], ACUTE_ROLES,
  ),
  q(
    'pulses-present-compartment', FINDINGS, 'safety', 2,
    'Six hours after casting of a tibial fracture, the patient has severe pain not relieved by analgesia and worse when the toes are passively stretched. The foot pulses are present. What is the right interpretation?',
    ['Compartment syndrome is excluded because the pulses are present', 'This is expected cast pain; give more analgesia and recheck tomorrow', 'Elevate the leg high above the heart and wait', 'This may be compartment syndrome; split or loosen the cast and escalate urgently'],
    3,
    'Pain out of proportion and pain on passive stretch are early warnings of [[cond.compartment-syndrome|compartment syndrome]]; pulses often persist because compartment pressure rarely exceeds arterial pressure until late. Loosening constriction and urgent senior review come first ([[find.distal-neurovascular-compromise]]).',
    ['find.distal-neurovascular-compromise', 'cond.compartment-syndrome', 'proc.casting', 'tool.neurovascular-exam-trainer'], [ATLS], ['paramedic', 'er-nurse', 'er-doctor', 'nursing-student'],
  ),
  q(
    'back-pain-red-flags', FINDINGS, 'safety', 2,
    'Which feature in an adult with new low back pain is a red flag that needs urgent further assessment?',
    ['Pain that started after gardening and eases when lying down', 'Muscle tightness on one side of the lower back', 'Pain that improves over a few days with gentle activity', 'New difficulty passing urine with numbness around the anus and genitals'],
    3,
    'Urinary retention with saddle numbness suggests [[cond.cauda-equina-syndrome|cauda equina syndrome]] and needs emergency imaging; other red flags include fever, a history of cancer, unexplained weight loss, significant trauma and progressive weakness. Most mechanical [[find.back-pain|back pain]] settles with activity and simple measures.',
    ['find.back-pain', 'cond.cauda-equina-syndrome', 'cond.spinal-fracture'], [OPENSTAX, 'src.low-back-pain-acp-2017'],
  ),
];

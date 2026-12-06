import type { ModulePlan } from '@/platform/modules/types';

/**
 * The planned content of the skeletal module: canonical ids only, no content. Every id is unique across the platform
 * and each concept has exactly one owner (see docs/full-body/AUTHORING_GUIDE.md §1.8).
 */
export const PLAN: ModulePlan = {
  system: 'skeletal',
  articles: [
    // anatomy — Bone tissue
    { id: 'anat.bone-tissue', title: 'Bone tissue (compact and spongy bone)', kind: 'anatomy', group: 'Bone tissue' },
    { id: 'anat.growth-plate', title: 'Growth plate', kind: 'anatomy', group: 'Bone tissue' },
    // anatomy — Axial skeleton
    { id: 'anat.skull', title: 'Skull', kind: 'anatomy', group: 'Axial skeleton' },
    { id: 'anat.vertebral-column', title: 'Vertebral column', kind: 'anatomy', group: 'Axial skeleton' },
    { id: 'anat.intervertebral-discs', title: 'Intervertebral discs', kind: 'anatomy', group: 'Axial skeleton' },
    { id: 'anat.pelvis', title: 'Bony pelvis', kind: 'anatomy', group: 'Axial skeleton' },
    // anatomy — Limbs
    { id: 'anat.bones-of-upper-limb', title: 'Bones of the upper limb', kind: 'anatomy', group: 'Limbs' },
    { id: 'anat.bones-of-lower-limb', title: 'Bones of the lower limb', kind: 'anatomy', group: 'Limbs' },
    // anatomy — Joints and soft tissue
    { id: 'anat.synovial-joints', title: 'Synovial joints', kind: 'anatomy', group: 'Joints and soft tissue' },
    { id: 'anat.articular-cartilage', title: 'Articular cartilage', kind: 'anatomy', group: 'Joints and soft tissue' },
    { id: 'anat.ligaments', title: 'Ligaments', kind: 'anatomy', group: 'Joints and soft tissue' },
    { id: 'anat.shoulder-joint', title: 'Shoulder joint', kind: 'anatomy', group: 'Joints and soft tissue' },
    { id: 'anat.hip-joint', title: 'Hip joint', kind: 'anatomy', group: 'Joints and soft tissue' },
    { id: 'anat.knee-joint', title: 'Knee joint', kind: 'anatomy', group: 'Joints and soft tissue' },
    // physiology — Bone turnover and growth
    { id: 'phys.bone-remodeling', title: 'Bone remodeling', kind: 'physiology', group: 'Bone turnover and growth' },
    { id: 'phys.ossification', title: 'Bone formation and growth', kind: 'physiology', group: 'Bone turnover and growth' },
    { id: 'phys.bone-mineralization', title: 'Bone mineralization', kind: 'physiology', group: 'Bone turnover and growth' },
    { id: 'phys.mechanical-loading', title: 'Mechanical loading and bone adaptation', kind: 'physiology', group: 'Bone turnover and growth' },
    { id: 'phys.bone-mass-across-lifespan', title: 'Bone mass across the lifespan', kind: 'physiology', group: 'Bone turnover and growth' },
    // physiology — Healing
    { id: 'phys.fracture-healing', title: 'Fracture healing', kind: 'physiology', group: 'Healing' },
    { id: 'phys.ligament-healing', title: 'Ligament healing', kind: 'physiology', group: 'Healing' },
    { id: 'phys.cartilage-physiology', title: 'Cartilage nutrition and repair', kind: 'physiology', group: 'Healing' },
    // physiology — Joint and spine mechanics
    { id: 'phys.joint-lubrication', title: 'Synovial fluid and joint lubrication', kind: 'physiology', group: 'Joint and spine mechanics' },
    { id: 'phys.joint-mechanics', title: 'Joint stability and range of motion', kind: 'physiology', group: 'Joint and spine mechanics' },
    { id: 'phys.spinal-biomechanics', title: 'Spinal biomechanics', kind: 'physiology', group: 'Joint and spine mechanics' },
    { id: 'phys.gait-cycle', title: 'The gait cycle', kind: 'physiology', group: 'Joint and spine mechanics' },
    // finding — Joint findings
    { id: 'find.joint-pain', title: 'Joint pain (arthralgia)', kind: 'finding', group: 'Joint findings' },
    { id: 'find.joint-effusion', title: 'Joint swelling and effusion', kind: 'finding', group: 'Joint findings' },
    { id: 'find.morning-stiffness', title: 'Morning stiffness', kind: 'finding', group: 'Joint findings' },
    { id: 'find.joint-instability', title: 'Joint instability', kind: 'finding', group: 'Joint findings' },
    { id: 'find.joint-locking', title: 'Joint locking and giving way', kind: 'finding', group: 'Joint findings' },
    // finding — Injury findings
    { id: 'find.limb-deformity', title: 'Limb deformity and angulation', kind: 'finding', group: 'Injury findings' },
    { id: 'find.bony-crepitus', title: 'Bony crepitus', kind: 'finding', group: 'Injury findings' },
    { id: 'find.bony-point-tenderness', title: 'Bony point tenderness', kind: 'finding', group: 'Injury findings' },
    { id: 'find.shortened-rotated-leg', title: 'Shortened and rotated leg', kind: 'finding', group: 'Injury findings' },
    { id: 'find.inability-to-bear-weight', title: 'Inability to bear weight', kind: 'finding', group: 'Injury findings' },
    { id: 'find.distal-neurovascular-compromise', title: 'Distal neurovascular compromise', kind: 'finding', group: 'Injury findings' },
    // finding — Spine and bone
    { id: 'find.back-pain', title: 'Back pain and its red flags', kind: 'finding', group: 'Spine and bone' },
    { id: 'find.spinal-curvature', title: 'Abnormal spinal curvature', kind: 'finding', group: 'Spine and bone' },
    { id: 'find.bone-pain', title: 'Bone pain', kind: 'finding', group: 'Spine and bone' },
    // condition — Fractures
    { id: 'cond.fracture', title: 'Fractures: types and principles', kind: 'condition', group: 'Fractures' },
    { id: 'cond.open-fracture', title: 'Open fracture', kind: 'condition', group: 'Fractures' },
    { id: 'cond.hip-fracture', title: 'Hip fracture', kind: 'condition', group: 'Fractures' },
    { id: 'cond.femoral-shaft-fracture', title: 'Femoral shaft fracture', kind: 'condition', group: 'Fractures' },
    { id: 'cond.pelvic-fracture', title: 'Pelvic fracture', kind: 'condition', group: 'Fractures' },
    { id: 'cond.distal-radius-fracture', title: 'Distal radius fracture', kind: 'condition', group: 'Fractures' },
    { id: 'cond.ankle-fracture', title: 'Ankle fracture', kind: 'condition', group: 'Fractures' },
    { id: 'cond.rib-fractures', title: 'Rib fractures', kind: 'condition', group: 'Fractures' },
    { id: 'cond.spinal-fracture', title: 'Spinal fractures', kind: 'condition', group: 'Fractures' },
    { id: 'cond.stress-fracture', title: 'Stress fracture', kind: 'condition', group: 'Fractures' },
    { id: 'cond.pathological-fracture', title: 'Pathological fracture', kind: 'condition', group: 'Fractures' },
    { id: 'cond.growth-plate-injury', title: 'Growth-plate injury', kind: 'condition', group: 'Fractures' },
    // condition — Joint and ligament injury
    { id: 'cond.dislocation', title: 'Joint dislocation', kind: 'condition', group: 'Joint and ligament injury' },
    { id: 'cond.shoulder-dislocation', title: 'Shoulder dislocation', kind: 'condition', group: 'Joint and ligament injury' },
    { id: 'cond.sprain', title: 'Ligament sprain', kind: 'condition', group: 'Joint and ligament injury' },
    { id: 'cond.knee-ligament-injury', title: 'Knee ligament and meniscal injury', kind: 'condition', group: 'Joint and ligament injury' },
    // condition — Trauma complications
    { id: 'cond.fat-embolism-syndrome', title: 'Fat embolism syndrome', kind: 'condition', group: 'Trauma complications' },
    { id: 'cond.traumatic-amputation', title: 'Traumatic amputation', kind: 'condition', group: 'Trauma complications' },
    { id: 'cond.avascular-necrosis', title: 'Avascular necrosis', kind: 'condition', group: 'Trauma complications' },
    // condition — Metabolic bone disease
    { id: 'cond.osteoporosis', title: 'Osteoporosis', kind: 'condition', group: 'Metabolic bone disease' },
    { id: 'cond.osteomalacia', title: 'Osteomalacia and rickets', kind: 'condition', group: 'Metabolic bone disease' },
    // condition — Infection
    { id: 'cond.osteomyelitis', title: 'Osteomyelitis', kind: 'condition', group: 'Infection' },
    { id: 'cond.septic-arthritis', title: 'Septic arthritis', kind: 'condition', group: 'Infection' },
    // condition — Arthritis and spine
    { id: 'cond.osteoarthritis', title: 'Osteoarthritis', kind: 'condition', group: 'Arthritis and spine' },
    { id: 'cond.rheumatoid-arthritis', title: 'Rheumatoid arthritis', kind: 'condition', group: 'Arthritis and spine' },
    { id: 'cond.gout', title: 'Gout', kind: 'condition', group: 'Arthritis and spine' },
    { id: 'cond.ankylosing-spondylitis', title: 'Ankylosing spondylitis', kind: 'condition', group: 'Arthritis and spine' },
    { id: 'cond.disc-herniation', title: 'Disc herniation and sciatica', kind: 'condition', group: 'Arthritis and spine' },
    // procedure — Assessment
    { id: 'proc.musculoskeletal-examination', title: 'Musculoskeletal examination (look, feel, move)', kind: 'procedure', group: 'Assessment' },
    { id: 'proc.limb-neurovascular-assessment', title: 'Limb neurovascular assessment', kind: 'procedure', group: 'Assessment' },
    { id: 'proc.ottawa-rules', title: 'Ottawa ankle and knee rules', kind: 'procedure', group: 'Assessment' },
    // procedure — Imaging and tests
    { id: 'proc.skeletal-radiography', title: 'Bone and joint radiographs', kind: 'procedure', group: 'Imaging and tests' },
    { id: 'proc.musculoskeletal-mri', title: 'CT and MRI of bones and joints', kind: 'procedure', group: 'Imaging and tests' },
    { id: 'proc.bone-density-scan', title: 'Bone density scan (DXA)', kind: 'procedure', group: 'Imaging and tests' },
    { id: 'proc.joint-aspiration', title: 'Joint aspiration (arthrocentesis)', kind: 'procedure', group: 'Imaging and tests' },
    // procedure — Immobilisation and reduction
    { id: 'proc.splinting', title: 'Splinting', kind: 'procedure', group: 'Immobilisation and reduction' },
    { id: 'proc.casting', title: 'Casting and cast care', kind: 'procedure', group: 'Immobilisation and reduction' },
    { id: 'proc.traction-splinting', title: 'Traction splinting', kind: 'procedure', group: 'Immobilisation and reduction' },
    { id: 'proc.closed-reduction', title: 'Closed reduction of fractures and dislocations', kind: 'procedure', group: 'Immobilisation and reduction' },
    // procedure — Surgery and access
    { id: 'proc.open-reduction-internal-fixation', title: 'Open reduction and internal fixation', kind: 'procedure', group: 'Surgery and access' },
    { id: 'proc.external-fixation', title: 'External fixation', kind: 'procedure', group: 'Surgery and access' },
    { id: 'proc.joint-replacement', title: 'Hip and knee replacement', kind: 'procedure', group: 'Surgery and access' },
    { id: 'proc.intraosseous-access', title: 'Intraosseous access', kind: 'procedure', group: 'Surgery and access' },
    // procedure — Hemorrhage control
    { id: 'proc.limb-hemorrhage-control', title: 'Limb hemorrhage control', kind: 'procedure', group: 'Hemorrhage control' },
    // device — Equipment
    { id: 'dev.pelvic-binder', title: 'Pelvic binder', kind: 'device', group: 'Equipment' },
    { id: 'dev.tourniquet', title: 'Tourniquet', kind: 'device', group: 'Equipment' },
    // drug — Pain relief
    { id: 'drug.nsaids', title: 'Nonsteroidal anti-inflammatory drugs', kind: 'drug', group: 'Pain relief' },
    { id: 'drug.acetaminophen', title: 'Acetaminophen', kind: 'drug', group: 'Pain relief' },
    { id: 'drug.inhaled-analgesia', title: 'Inhaled analgesia (nitrous oxide and methoxyflurane)', kind: 'drug', group: 'Pain relief' },
    // drug — Bone health
    { id: 'drug.bisphosphonates', title: 'Bisphosphonates', kind: 'drug', group: 'Bone health' },
    { id: 'drug.calcium-and-vitamin-d-supplements', title: 'Calcium and vitamin D supplements', kind: 'drug', group: 'Bone health' },
    // drug — Arthritis
    { id: 'drug.urate-lowering-therapy', title: 'Urate-lowering therapy', kind: 'drug', group: 'Arthritis' },
    { id: 'drug.dmards', title: 'Disease-modifying antirheumatic drugs', kind: 'drug', group: 'Arthritis' },
  ],
  tools: [
    {
      id: 'tool.fracture-description-trainer',
      title: 'Fracture description trainer',
      summary: 'Look at a schematic fracture and describe it the way clinicians do: bone, site, pattern, displacement and skin.',
      aliases: ['fracture patterns', 'transverse', 'oblique', 'spiral', 'comminuted', 'displacement', 'angulation'],
      brief:
        'Draws schematic long-bone fractures as generated inline SVG (not radiographs): the learner sees a bone outline with a fracture line and fragments. For each, they choose the site (proximal, shaft, distal, intra-articular), the pattern (transverse, oblique, spiral, comminuted, segmental, greenstick, avulsion), displacement, angulation, shortening and open versus closed from a described wound. The tool compares the description with the generating parameters, gives a model one-sentence handover, and explains the mechanism each pattern suggests. An explore mode lets the learner adjust parameters and watch the drawing change. Generator and scoring are pure TypeScript with tests. It must be labeled as schematic teaching drawings and must not claim to train radiograph reporting or guide treatment.',
    },
    {
      id: 'tool.neurovascular-exam-trainer',
      title: 'Limb neurovascular exam trainer',
      summary: 'Check pulse, color, warmth, sensation and movement on a synthetic injured limb and decide whether it is threatened.',
      aliases: ['neurovascular check', '5 Ps', 'pulses', 'limb ischemia', 'compartment syndrome'],
      brief:
        'Presents synthetic limb injuries on an SVG arm or leg. The learner taps to check each element (pain, pulses at named sites, capillary refill, color and temperature, sensation in named nerve territories, movement) and the tool reveals the scripted finding. They then judge the limb as intact, at risk or threatened and choose the next step from a fixed list (re-check after splinting, loosen a dressing, urgent senior review). A time-step shows findings evolving after a splint or cast, and the debrief explains which nerve or vessel each finding points to and why pulses can persist in compartment syndrome. Case scripts and scoring are pure TypeScript with tests. Education only; it does not replace supervised examination or local escalation policy.',
    },
    {
      id: 'tool.bone-remodeling-lab',
      title: 'Bone remodeling lab',
      summary: 'Change loading, hormones and age and watch the balance of bone formation and resorption shift.',
      aliases: ['bone remodeling', 'osteoblast', 'osteoclast', 'osteoporosis', 'bone density', 'fracture healing'],
      brief:
        'An animated SVG cross-section of trabecular bone with osteoclasts resorbing and osteoblasts forming bone. Sliders set age, mechanical loading, estrogen status, calcium and vitamin D availability, glucocorticoid exposure and an antiresorptive drug on or off. A simple deterministic model shows the direction and relative size of change in formation, resorption and modeled bone mass over years, and thins or thickens the drawn trabeculae. A second view steps through the stages of fracture healing on a timeline. The model is pure TypeScript with tests and is explicitly qualitative. It must not output a bone density value, T-score or fracture-risk estimate for a person, or any drug dose.',
    },
  ],
  courses: [
    {
      id: 'skeletal.course.foundations',
      title: 'Foundations: bones, joints and the spine',
      lessons: [
        'What bone is made of',
        'The axial skeleton: skull, spine, ribs and pelvis',
        'The limbs and their joints',
        'Cartilage, ligaments and synovial joints',
        'Bone growth and remodeling',
        'How fractures heal',
      ],
    },
    {
      id: 'skeletal.course.assessment',
      title: 'Assessing bone and joint problems',
      lessons: [
        'Mechanism of injury and the musculoskeletal history',
        'Look, feel, move',
        'The limb neurovascular check',
        'Describing a fracture',
        'Decision rules for imaging',
        'Assessing back pain and its red flags',
      ],
    },
    {
      id: 'skeletal.course.common-conditions',
      title: 'Common bone and joint conditions',
      lessons: [
        'Sprains and common fractures of the wrist and ankle',
        'Hip fracture in older adults',
        'Osteoporosis and fragility fractures',
        'Osteoarthritis',
        'Rheumatoid arthritis and ankylosing spondylitis',
        'Gout',
        'Disc herniation and sciatica',
      ],
    },
    {
      id: 'skeletal.course.emergencies',
      title: 'Orthopedic emergencies',
      lessons: [
        'Pelvic fracture and hidden bleeding',
        'Open fractures and traumatic amputation',
        'Femoral shaft fracture and traction',
        'Dislocations with a threatened limb',
        'Spinal fractures',
        'Septic arthritis and osteomyelitis',
        'Fat embolism syndrome',
      ],
    },
    {
      id: 'skeletal.course.diagnostics-and-treatment',
      title: 'Orthopedic diagnostics and treatment',
      lessons: [
        'Radiographs, CT and MRI of bones and joints',
        'Splinting and casting',
        'Reduction and procedural analgesia',
        'Internal and external fixation',
        'Joint aspiration and joint replacement',
        'Analgesia and bone-protecting medicines',
      ],
    },
    {
      id: 'skeletal.course.integration',
      title: 'The skeleton and the rest of the body',
      lessons: [
        'Fractures and blood loss',
        'Bone, calcium and the endocrine system',
        'Bone marrow and blood',
        'Fractures, immobility and clots',
        'The spine and the spinal cord',
        'Falls, frailty and recovery after fracture',
      ],
    },
  ],
  cases: [
    { id: 'skeletal.case.pelvic-fracture-hemorrhage', title: 'Pedestrian struck with an unstable pelvis', focus: 'Hidden bleeding from a pelvic fracture: binder, blood and avoiding repeated examination.' },
    { id: 'skeletal.case.open-tibia-fracture', title: 'Bone visible through a lower-leg wound', focus: 'Open fracture care: bleeding control, covering the wound, splinting and early antibiotics as a concept.' },
    { id: 'skeletal.case.femoral-shaft-fracture', title: 'Deformed thigh after a road crash', focus: 'Blood loss into the thigh, traction splinting and neurovascular checks before and after.' },
    { id: 'skeletal.case.hip-fracture-older-adult', title: 'Fall at home with a shortened, rotated leg', focus: 'Hip fracture recognition, pain relief, and the medical problems that surround it.' },
    { id: 'skeletal.case.shoulder-dislocation', title: 'Shoulder out of place after a tackle', focus: 'Examination, axillary nerve check, reduction principles and imaging.' },
    { id: 'skeletal.case.wrist-fracture-clinic', title: 'Painful wrist after a fall onto an outstretched hand', focus: 'Describing the fracture, cast care and what a fragility fracture means.' },
    { id: 'skeletal.case.septic-arthritis', title: 'Hot, swollen knee with fever', focus: 'A single hot joint is infected until shown otherwise: aspiration before antibiotics.' },
    { id: 'skeletal.case.gout-flare', title: 'Sudden painful big toe at night', focus: 'Recognising gout, its mimics, and flare treatment versus long-term urate lowering.' },
    { id: 'skeletal.case.spinal-fracture-fall', title: 'Fall from a ladder with midline back pain', focus: 'Spinal motion restriction, neurological examination and imaging choices.' },
    { id: 'skeletal.case.fat-embolism-ward', title: 'Breathless and confused two days after a femur fracture', focus: 'Fat embolism syndrome: the triad and supportive care.' },
  ],
};

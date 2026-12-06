import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Skeletal question bank, part B: assessment and imaging, fractures and dislocations, trauma complications,
 * metabolic bone disease, infection, arthritis and the spine, treatment procedures, equipment and drugs. Every keyed
 * answer rests on a statement of the canonical page(s) in `refs` (preview: awaiting clinical review).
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

const ASSESS = 'Assessment and imaging';
const FRACTURES = 'Fractures and dislocations';
const TRAUMA = 'Trauma emergencies';
const METABOLIC = 'Metabolic bone disease';
const INFECTION = 'Bone and joint infection';
const ARTHRITIS = 'Arthritis and the spine';
const TREAT = 'Treatment procedures';
const DRUGS = 'Medicines';

const OPENSTAX = 'src.openstax-ap2e';
const ATLS = 'src.atls-10';
const BHOF = 'src.osteoporosis-bhof-2022';
const GOUT = 'src.gout-acr-2020';

const ACUTE_ROLES: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor'];

export const PART: Question[] = [
  // ─── Assessment and imaging (5) ───────────────────────────────────────────
  q(
    'ottawa-ankle-criteria', ASSESS, 'decision', 2,
    'Under the Ottawa ankle rule, which finding means an ankle radiograph is indicated after a twisting injury?',
    ['Swelling over the lateral ligaments with normal walking', 'Bruising on the dorsum of the foot', 'Bone tenderness at the posterior edge or tip of the lateral malleolus', 'Pain on passive movement of the toes only'],
    2,
    'The [[proc.ottawa-rules|Ottawa ankle rule]] calls for X-rays when there is malleolar-zone pain with bone tenderness at the posterior edge or tip of either malleolus, or inability to take four steps both immediately and when examined. Swelling and bruising alone are not criteria.',
    ['proc.ottawa-rules', 'cond.ankle-fracture', 'find.bony-point-tenderness'], ['src.ottawa-ankle-1993'],
  ),
  q(
    'ottawa-knee-criteria', ASSESS, 'decision', 2,
    'Which finding is one of the criteria in the Ottawa knee rule for ordering a knee radiograph?',
    ['Inability to flex the knee to 90 degrees', 'Age under 30', 'Tenderness over the medial joint line', 'A history of a pop at the time of injury'],
    0,
    'The [[proc.ottawa-rules|Ottawa knee rule]] criteria are age 55 or over, isolated tenderness of the patella, tenderness at the head of the fibula, inability to flex to 90 degrees, and inability to bear weight for four steps both immediately and when examined. A pop suggests ligament injury but is not a criterion.',
    ['proc.ottawa-rules', 'anat.knee-joint'], ['src.ottawa-knee-1996'],
  ),
  q(
    'two-views-joint-above-below', ASSESS, 'recall', 1,
    'What is the basic rule for plain radiographs of a suspected long-bone fracture?',
    ['A single front view is enough if it looks normal', 'At least two views at right angles, including the joints above and below', 'Only the most painful point needs to be imaged', 'Always image both limbs for comparison in adults'],
    1,
    'A fracture or displacement can be invisible on one view, so [[proc.skeletal-radiography|radiographs]] are taken in at least two planes, and long-bone films include the joint above and below to catch associated injuries. Comparison views are mainly useful in children with open [[anat.growth-plate|growth plates]].',
    ['proc.skeletal-radiography', 'cond.fracture'], [ATLS],
  ),
  q(
    'occult-hip-fracture-mri', ASSESS, 'decision', 3,
    'An older adult cannot bear weight after a fall and has groin pain, but the hip radiographs look normal. What is the usual next step?',
    ['Discharge with advice, as the X-rays are normal', 'Repeat the same X-rays in six weeks', 'Bone density scan before any other imaging', 'Further imaging, usually MRI (or CT if MRI is unavailable), to look for an occult fracture'],
    3,
    'A hidden (occult) [[cond.hip-fracture|hip fracture]] can be missed on plain films; MRI is the most sensitive test, with CT an alternative ([[proc.musculoskeletal-mri]]). A [[proc.bone-density-scan|DXA scan]] estimates fracture risk, not whether a fracture is present.',
    ['proc.musculoskeletal-mri', 'cond.hip-fracture', 'find.inability-to-bear-weight'], ['src.hip-fracture-aaos-2022'],
  ),
  q(
    'neurovascular-check-before-after', ASSESS, 'safety', 1,
    'When should distal pulses, capillary refill, sensation and movement be checked in a limb that is being splinted?',
    ['Before and after splinting, and again at intervals', 'Only before splinting', 'Only once the patient reaches hospital', 'Only if the patient complains of numbness'],
    0,
    'A [[proc.limb-neurovascular-assessment|neurovascular check]] before splinting sets a baseline, the check after shows whether the splint or movement harmed circulation or nerves, and repeated checks catch swelling under the splint. A change is treated as [[find.distal-neurovascular-compromise|compromise]] until shown otherwise.',
    ['proc.limb-neurovascular-assessment', 'proc.splinting', 'tool.neurovascular-exam-trainer'], [ATLS], ACUTE_ROLES,
  ),

  // ─── Fractures and dislocations (6) ───────────────────────────────────────
  q(
    'spiral-fracture-mechanism', FRACTURES, 'interpretation', 2,
    'A radiograph shows a fracture line that winds around the shaft of the tibia. Which mechanism does this spiral pattern suggest?',
    ['A direct blow perpendicular to the bone', 'A twisting (rotational) force on the limb', 'Repeated low-level loading over weeks', 'A pull from a tendon at its attachment'],
    1,
    'A spiral fracture results from torsion — the foot planted while the body turns. A direct bending blow tends to make a transverse fracture, repeated loading a [[cond.stress-fracture|stress fracture]], and a tendon pull an avulsion ([[cond.fracture]]). In a young child who is not yet walking, a spiral fracture should raise the question of non-accidental injury.',
    ['cond.fracture', 'cond.stress-fracture', 'tool.fracture-description-trainer'], [OPENSTAX],
  ),
  q(
    'colles-dinner-fork', FRACTURES, 'interpretation', 1,
    'An older woman falls onto her outstretched hand. Her wrist has a "dinner fork" deformity. What is the usual fracture?',
    ['Distal radius fracture with the distal fragment displaced toward the back of the hand (dorsally)', 'Distal radius fracture with the fragment displaced toward the palm', 'Fracture of the shaft of the ulna alone', 'Dislocation of the elbow'],
    0,
    'A fall on an outstretched hand commonly breaks the distal radius with dorsal displacement and angulation of the distal fragment (the Colles pattern), giving the dinner-fork shape. In an older adult it is often a fragility fracture and a prompt to assess for [[cond.osteoporosis|osteoporosis]] ([[cond.distal-radius-fracture]]).',
    ['cond.distal-radius-fracture', 'cond.osteoporosis', 'anat.bones-of-upper-limb'], [OPENSTAX, BHOF],
  ),
  q(
    'scaphoid-snuffbox', FRACTURES, 'decision', 3,
    'A young adult falls on an outstretched hand and is tender in the anatomical snuffbox, but the wrist radiographs are normal. Why should this injury still be treated as a possible scaphoid fracture?',
    ['Scaphoid fractures always show on the first X-ray, so this is a sprain', 'The scaphoid has no blood supply at all', 'Scaphoid fractures can be invisible at first, and the proximal part’s blood supply makes nonunion and avascular necrosis a risk', 'Snuffbox tenderness only occurs with radial nerve injury'],
    2,
    'Scaphoid fractures are often occult on early films, and blood enters the bone mainly from its distal end, so a missed fracture of the waist can leave the proximal pole without blood ([[cond.avascular-necrosis]]). The usual approach is immobilization with further imaging such as MRI or repeat radiographs, depending on local practice.',
    ['anat.bones-of-upper-limb', 'cond.avascular-necrosis', 'proc.musculoskeletal-mri'], [OPENSTAX],
  ),
  q(
    'salter-harris-growth-disturbance', FRACTURES, 'recall', 2,
    'Why are fractures through the growth plate in children followed up even when they heal well?',
    ['They always need surgery', 'Injury to the growth plate can cause early closure, leading to shortening or angular deformity', 'The growth plate becomes infected in most cases', 'They prevent fracture healing elsewhere in the body'],
    1,
    'Damage to the germinal cells of the [[anat.growth-plate|growth plate]] can cause a bony bar or early closure, so the limb may grow short or angled; risk is higher when the fracture crosses the plate into the joint. The Salter–Harris types describe this ([[cond.growth-plate-injury]]).',
    ['cond.growth-plate-injury', 'anat.growth-plate', 'phys.ossification'], [OPENSTAX],
  ),
  q(
    'axillary-nerve-after-dislocation', FRACTURES, 'decision', 2,
    'After an anterior shoulder dislocation, which sensory area should be tested before and after reduction to check the axillary nerve?',
    ['The tip of the little finger', 'The skin over the lateral (outer) upper arm over the deltoid', 'The web space between thumb and index finger on the back of the hand', 'The palm at the base of the thumb'],
    1,
    'The axillary nerve wraps around the surgical neck of the humerus and is stretched in anterior [[cond.shoulder-dislocation|shoulder dislocation]]; it supplies the deltoid and the skin over the outer upper arm (the "regimental badge" area). Testing before and after [[proc.closed-reduction|reduction]] documents whether any deficit pre-dated the procedure.',
    ['cond.shoulder-dislocation', 'proc.closed-reduction', 'proc.limb-neurovascular-assessment'], [OPENSTAX, ATLS],
  ),
  q(
    'knee-dislocation-popliteal', FRACTURES, 'safety', 3,
    'A knee dislocation reduces spontaneously before arrival. The foot is warm with palpable pulses. Why is vascular assessment still required?',
    ['A reduced knee cannot injure any vessel', 'Pulses prove the popliteal artery is normal', 'Only the common fibular nerve is at risk', 'The popliteal artery is tethered behind the knee and can have an intimal injury despite present pulses'],
    3,
    'The popliteal artery is fixed above and below the knee, so a [[cond.dislocation|dislocation]] can damage it even if the joint has reduced and pulses are felt; serial checks and an ankle–brachial index or vascular imaging are used to look for injury. A missed arterial injury can threaten the limb ([[find.distal-neurovascular-compromise]]).',
    ['cond.dislocation', 'anat.knee-joint', 'find.distal-neurovascular-compromise'], [ATLS], ['paramedic', 'er-nurse', 'er-doctor'],
  ),

  // ─── Trauma emergencies (6) ───────────────────────────────────────────────
  q(
    'pelvic-binder-position', TRAUMA, 'safety', 2,
    'Where should a pelvic binder be centered on a patient with a suspected unstable pelvic fracture?',
    ['Over the iliac crests at the waist', 'Over the greater trochanters of the femurs', 'Across the lower ribs', 'Around the mid-thighs'],
    1,
    'A [[dev.pelvic-binder|pelvic binder]] is centered over the greater trochanters, which closes the pelvic ring most effectively; placed at the iliac crests it is too high and can widen the fracture. Repeatedly springing the pelvis to test stability is avoided because it can disturb clot ([[cond.pelvic-fracture]]).',
    ['dev.pelvic-binder', 'cond.pelvic-fracture', 'cond.hemorrhagic-shock'], [ATLS, 'src.pelvic-trauma-wses-2017'], ACUTE_ROLES,
  ),
  q(
    'pelvic-bleeding-source', TRAUMA, 'recall', 3,
    'In most unstable pelvic fractures, where does most of the bleeding come from?',
    ['The abdominal aorta', 'The femoral arteries in the groin', 'The pelvic venous plexus and the fractured bone surfaces', 'The bladder wall'],
    2,
    'Most bleeding in [[cond.pelvic-fracture|pelvic fracture]] is venous, from the presacral venous plexus and raw cancellous bone, with an arterial source in a smaller share of patients. Reducing pelvic volume with a [[dev.pelvic-binder|binder]] helps tamponade venous bleeding; arterial bleeding may need angioembolization or surgery.',
    ['cond.pelvic-fracture', 'dev.pelvic-binder', 'cond.hemorrhagic-shock'], [ATLS, 'src.pelvic-trauma-wses-2017'],
  ),
  q(
    'traction-splint-contraindication', TRAUMA, 'safety', 2,
    'A motorcyclist has an obviously deformed mid-thigh and also an open fracture of the ankle on the same leg. What is the concern about applying a traction splint?',
    ['None: traction splints are indicated for every leg injury', 'An injury at the ankle on the same limb is a contraindication, because the ankle strap pulls through the injured joint', 'Traction splints may only be used on the arm', 'Traction must be applied only after surgery'],
    1,
    'A [[proc.traction-splinting|traction splint]] pulls through an ankle hitch, so an ankle or lower-leg injury on that limb is a contraindication, as are pelvic and hip fractures and knee injury. The femur is then splinted another way, with checks before and after ([[cond.femoral-shaft-fracture]]).',
    ['proc.traction-splinting', 'cond.femoral-shaft-fracture', 'cond.ankle-fracture'], [ATLS], ACUTE_ROLES,
  ),
  q(
    'tourniquet-placement', TRAUMA, 'safety', 1,
    'Bright red blood is spurting from a deep wound of the lower leg and does not stop with firm direct pressure. Where is a limb tourniquet placed?',
    ['Directly over the wound', 'Just below the wound', 'Proximal to the wound, about 5–7 cm (2–3 inches) above it, not over a joint', 'Around the ankle of the opposite leg'],
    2,
    'A [[dev.tourniquet|tourniquet]] goes on the limb proximal to the bleeding, a few centimeters above the wound and not over a joint, or "high and tight" if the site is unclear; it is tightened until bleeding stops and the time is recorded. Pain under a correctly applied tourniquet is expected ([[proc.limb-hemorrhage-control]]).',
    ['dev.tourniquet', 'proc.limb-hemorrhage-control', 'cond.traumatic-amputation'], [ATLS], ACUTE_ROLES,
  ),
  q(
    'amputated-part-care', TRAUMA, 'decision', 2,
    'How should a cleanly amputated finger be prepared for transport with the patient?',
    ['Placed directly in a bag of ice water', 'Wrapped in sterile gauze moistened with saline, sealed in a bag, and the bag kept on ice without the part touching ice', 'Wrapped in a dry towel at room temperature', 'Placed in alcohol to prevent infection'],
    1,
    'The part is kept clean, moist and cool: wrapped in saline-moistened gauze, sealed in a plastic bag, and the bag placed on ice or in ice water. Direct contact with ice causes freezing injury that can prevent replantation ([[cond.traumatic-amputation]]). Hemorrhage control at the stump comes first ([[proc.limb-hemorrhage-control]]).',
    ['cond.traumatic-amputation', 'proc.limb-hemorrhage-control'], [ATLS], ACUTE_ROLES,
  ),
  q(
    'fat-embolism-triad', TRAUMA, 'interpretation', 2,
    'Two days after a femoral shaft fracture, a young man becomes breathless and confused and has small red spots in his armpits and on his conjunctivae. What is the most likely diagnosis?',
    ['Fat embolism syndrome', 'Hemorrhagic shock from the fracture', 'Opioid overdose', 'Septic arthritis of the knee'],
    0,
    'The triad of breathing difficulty, neurological change and a petechial rash 24–72 hours after a long-bone or pelvic fracture is classic [[cond.fat-embolism-syndrome|fat embolism syndrome]]. Treatment is supportive (oxygen, ventilation if needed); early fracture stabilization is thought to reduce the risk. [[pulmonary-embolism|Pulmonary embolism]] from a clot is an important differential.',
    ['cond.fat-embolism-syndrome', 'cond.femoral-shaft-fracture', 'pulmonary-embolism'], [ATLS],
  ),

  // ─── Metabolic bone disease (3) ───────────────────────────────────────────
  q(
    'osteoporosis-t-score', METABOLIC, 'recall', 2,
    'On a DXA scan of a postmenopausal woman, which result meets the densitometric definition of osteoporosis?',
    ['A Z-score of −1.0', 'A T-score of −1.5', 'A T-score of +1.0', 'A T-score of −2.5 or lower at the hip or spine'],
    3,
    'A [[proc.bone-density-scan|DXA]] T-score compares bone density with a young adult reference; −2.5 or lower defines [[cond.osteoporosis|osteoporosis]], and between −1 and −2.5 is low bone mass. A fragility fracture of the hip or spine can establish the diagnosis whatever the T-score.',
    ['proc.bone-density-scan', 'cond.osteoporosis'], [BHOF],
  ),
  q(
    'glucocorticoid-bone-loss', METABOLIC, 'interpretation', 2,
    'Which long-term medicine is a well-recognized cause of secondary osteoporosis?',
    ['Oral glucocorticoids such as prednisone', 'Acetaminophen', 'Inhaled short-acting bronchodilators', 'Topical antibiotics'],
    0,
    'Long-term oral glucocorticoids reduce bone formation and increase resorption, causing bone loss and fractures, sometimes within months; other causes include [[cond.hyperparathyroidism|hyperparathyroidism]] and hypogonadism. Patients on long courses are assessed for bone protection ([[cond.osteoporosis]], [[cond.cushing-syndrome]]).',
    ['cond.osteoporosis', 'cond.cushing-syndrome', 'phys.bone-remodeling'], [BHOF],
  ),
  q(
    'osteomalacia-labs', METABOLIC, 'interpretation', 3,
    'Which pattern of blood tests best fits osteomalacia caused by vitamin D deficiency?',
    ['High calcium, high phosphate, low alkaline phosphatase', 'Low or normal calcium, low phosphate, high alkaline phosphatase and high parathyroid hormone', 'Normal calcium, phosphate and alkaline phosphatase in all cases', 'High calcium, low parathyroid hormone, normal phosphate'],
    1,
    'Lack of vitamin D lowers calcium absorption; parathyroid hormone rises to hold calcium up, wasting phosphate in the urine, and [[lab.alp|alkaline phosphatase]] rises with osteoblast activity. Typical osteoporosis, by contrast, has normal routine bone chemistry ([[cond.osteomalacia]], [[lab.phosphate]]).',
    ['cond.osteomalacia', 'lab.alp', 'lab.calcium', 'lab.phosphate'], [OPENSTAX],
  ),

  // ─── Bone and joint infection (3) ─────────────────────────────────────────
  q(
    'hot-joint-aspirate-first', INFECTION, 'decision', 1,
    'A 60-year-old has a hot, swollen, painful knee and a fever. What is the most important early step?',
    ['Give an intra-articular steroid injection', 'Aspirate the joint for cell count, Gram stain, culture and crystals, ideally before antibiotics', 'Prescribe an NSAID and review in a week', 'Order a bone density scan'],
    1,
    'A single hot joint is [[cond.septic-arthritis|septic arthritis]] until proven otherwise; [[proc.joint-aspiration|aspiration]] before antibiotics gives the best chance of identifying the organism, and blood cultures are taken too. Antibiotics are not delayed if aspiration cannot be done promptly, and a steroid injection into an infected joint would be harmful.',
    ['cond.septic-arthritis', 'proc.joint-aspiration', 'lab.synovial-fluid-analysis', 'lab.blood-culture'], ['src.septic-arthritis-jama-2007'],
  ),
  q(
    'crystals-do-not-exclude-infection', INFECTION, 'safety', 3,
    'Synovial fluid from a hot knee contains urate crystals and a very high white cell count. What is the correct interpretation?',
    ['Gout is confirmed, so infection is excluded', 'The white cell count is irrelevant once crystals are seen', 'Crystals and infection can coexist, so cultures are still needed and infection is not excluded', 'Crystals mean the sample is contaminated and must be discarded'],
    2,
    '[[cond.gout|Gout]] and [[cond.septic-arthritis|septic arthritis]] can occur in the same joint, and a very high synovial white cell count raises concern for infection. Gram stain and culture results guide the decision ([[lab.synovial-fluid-analysis]]).',
    ['lab.synovial-fluid-analysis', 'cond.septic-arthritis', 'cond.gout'], ['src.septic-arthritis-jama-2007', GOUT],
  ),
  q(
    'vertebral-osteomyelitis-mri', INFECTION, 'decision', 2,
    'A person who injects drugs has fever and worsening constant back pain with tenderness over one vertebra. Plain radiographs are normal. Which test is most useful to look for vertebral osteomyelitis?',
    ['MRI of the spine', 'Repeat plain radiographs the same day', 'Bone density scan', 'Ottawa rule assessment'],
    0,
    'MRI is the preferred imaging for vertebral [[cond.osteomyelitis|osteomyelitis]] and can show an epidural abscess; plain radiographs can stay normal for weeks. Blood cultures and inflammatory markers such as [[lab.crp|CRP]] and [[lab.esr|ESR]] are also sent ([[find.back-pain]]).',
    ['cond.osteomyelitis', 'proc.musculoskeletal-mri', 'find.back-pain', 'lab.blood-culture'], ['src.vertebral-osteomyelitis-idsa-2015'],
  ),

  // ─── Arthritis and the spine (4) ──────────────────────────────────────────
  q(
    'oa-vs-ra-hands', ARTHRITIS, 'interpretation', 2,
    'Which hand pattern favors osteoarthritis over rheumatoid arthritis?',
    ['Symmetric swelling of the knuckles (MCP joints) and wrists', 'Bony enlargement of the finger-tip joints (Heberden nodes) with brief stiffness', 'Morning stiffness lasting several hours', 'Soft, warm swelling of many small joints on both sides'],
    1,
    '[[cond.osteoarthritis|Osteoarthritis]] affects the distal and proximal finger joints and the thumb base with hard bony swelling; [[cond.rheumatoid-arthritis|rheumatoid arthritis]] typically causes soft, symmetric synovitis of the MCP, PIP and wrist joints, usually sparing the distal joints, with long [[find.morning-stiffness|morning stiffness]].',
    ['cond.osteoarthritis', 'cond.rheumatoid-arthritis', 'find.joint-pain'], ['src.osteoarthritis-acr-2019', 'src.ra-acr-2021'],
  ),
  q(
    'gout-crystal-features', ARTHRITIS, 'recall', 2,
    'Under polarized light microscopy, what do gout crystals look like?',
    ['Rhomboid and weakly positively birefringent', 'Spherical and non-birefringent', 'Needle-shaped and negatively birefringent', 'Envelope-shaped and colorless'],
    2,
    'Monosodium urate crystals in [[cond.gout|gout]] are needle-shaped and strongly negatively birefringent. Rhomboid, weakly positively birefringent crystals are calcium pyrophosphate (pseudogout) ([[lab.synovial-fluid-analysis]]).',
    ['cond.gout', 'lab.synovial-fluid-analysis', 'proc.joint-aspiration'], [GOUT],
  ),
  q(
    'ankylosing-spondylitis-minor-trauma', ARTHRITIS, 'safety', 3,
    'A man with long-standing ankylosing spondylitis has new neck pain after a minor fall. His radiographs are hard to interpret. Why is a low threshold for CT kept?',
    ['A fused, brittle spine can fracture after minor trauma, and the fracture is easily missed and unstable', 'Ankylosing spondylitis protects the spine from fractures', 'Neck pain in ankylosing spondylitis is always inflammatory', 'CT is needed only to measure bone density'],
    0,
    'In [[cond.ankylosing-spondylitis|ankylosing spondylitis]] the spine stiffens into a long lever of brittle bone, so low-energy falls can cause unstable [[cond.spinal-fracture|spinal fractures]] that are hard to see on plain films. Spinal motion restriction and CT, with MRI if needed, are commonly used ([[proc.musculoskeletal-mri]]).',
    ['cond.ankylosing-spondylitis', 'cond.spinal-fracture', 'proc.musculoskeletal-mri'], ['src.axial-spa-2022', ATLS],
  ),
  q(
    'l5-root-great-toe', ARTHRITIS, 'interpretation', 3,
    'A patient with sciatica has weakness lifting the big toe and numbness on the top of the foot, with a normal ankle reflex. Which nerve root is most likely compressed?',
    ['L3', 'L4', 'S1', 'L5'],
    3,
    'The L5 root supplies big-toe extension and the skin of the top of the foot; S1 compression typically weakens plantar flexion and reduces the ankle reflex. An L4–L5 posterolateral [[cond.disc-herniation|disc herniation]] usually compresses L5 ([[anat.intervertebral-discs]]).',
    ['cond.disc-herniation', 'anat.intervertebral-discs', 'find.back-pain'], ['src.disc-herniation-nass-2014', OPENSTAX],
  ),

  // ─── Treatment procedures (3) ─────────────────────────────────────────────
  q(
    'splint-joint-above-below', TREAT, 'recall', 1,
    'When splinting a suspected fracture of the shaft of the forearm, what should the splint immobilize?',
    ['Only the fracture site itself', 'The joints above and below the fracture: the elbow and the wrist', 'The shoulder only', 'The fingers only'],
    1,
    'A shaft fracture is [[proc.splinting|splinted]] to include the joint above and below so the fragments cannot move with joint motion; for a joint injury the bones above and below are immobilized. Checks of circulation, sensation and movement are repeated afterward ([[proc.limb-neurovascular-assessment]]).',
    ['proc.splinting', 'anat.bones-of-upper-limb', 'proc.limb-neurovascular-assessment'], [ATLS], ACUTE_ROLES,
  ),
  q(
    'external-fixation-damage-control', TREAT, 'decision', 3,
    'Why might a surgeon choose external fixation rather than definitive internal fixation for a contaminated open tibial fracture in a patient in shock?',
    ['External fixation is always the definitive treatment for every fracture', 'It stabilizes the bone quickly with little extra surgical trauma and keeps hardware away from the contaminated wound until the patient and soft tissues recover', 'It removes the need for antibiotics', 'It avoids the need for any wound care'],
    1,
    '[[proc.external-fixation|External fixation]] is a damage-control option: pins and a frame outside the skin give rapid stability with limited blood loss and soft-tissue disruption. Definitive [[proc.open-reduction-internal-fixation|internal fixation]] can follow when the patient and wound allow ([[cond.open-fracture]]).',
    ['proc.external-fixation', 'proc.open-reduction-internal-fixation', 'cond.open-fracture'], [ATLS, 'src.open-fracture-gustilo-1976'],
  ),
  q(
    'io-site-not-fractured-bone', TREAT, 'safety', 2,
    'An adult in shock with a fractured right tibia needs intraosseous access. Which site should be avoided?',
    ['The proximal left tibia', 'The proximal right humerus', 'The proximal left humerus', 'The proximal right tibia'],
    3,
    'An [[proc.intraosseous-access|intraosseous]] needle is not placed in a fractured bone, because fluid and drugs can leak out through the fracture; other contraindications include a recent attempt in the same bone and infection at the site. The humerus or the opposite tibia can be used instead.',
    ['proc.intraosseous-access', 'cond.fracture'], [ATLS], ['paramedic', 'er-nurse', 'er-doctor'],
  ),

  // ─── Medicines (5) ────────────────────────────────────────────────────────
  q(
    'oral-bisphosphonate-administration', DRUGS, 'safety', 2,
    'What instruction is given to reduce esophageal irritation from an oral bisphosphonate such as alendronate?',
    ['Take with a calcium-rich breakfast and lie down afterward', 'Take on an empty stomach with a full glass of plain water and stay upright for at least 30 minutes', 'Crush the tablet and mix it with juice', 'Take at bedtime with milk'],
    1,
    'Oral [[drug.bisphosphonates|bisphosphonates]] are poorly absorbed and can irritate the esophagus, so they are taken fasting with plain water, staying upright and waiting before food, drink or other medicines; calcium blocks absorption. Exact timing follows the drug label.',
    ['drug.bisphosphonates', 'cond.osteoporosis'], [BHOF], ['nursing-student', 'medical-student', 'general'],
  ),
  q(
    'nsaid-risks', DRUGS, 'safety', 2,
    'Which patient group needs particular caution with nonsteroidal anti-inflammatory drugs?',
    ['Healthy young adults with an ankle sprain', 'Older adults with kidney disease, heart failure or a history of peptic ulcer', 'Patients with a viral cold', 'People with mild tension headache only'],
    1,
    '[[drug.nsaids|NSAIDs]] can cause gastrointestinal bleeding, reduce kidney blood flow and cause fluid retention, so risks are higher in older adults and those with [[cond.chronic-kidney-disease|kidney disease]], heart failure or [[cond.peptic-ulcer-disease|peptic ulcer]]. Topical NSAIDs carry less systemic exposure for knee osteoarthritis.',
    ['drug.nsaids', 'cond.peptic-ulcer-disease', 'cond.chronic-kidney-disease'], ['src.osteoarthritis-acr-2019'],
  ),
  q(
    'nitrous-oxide-contraindication', DRUGS, 'safety', 3,
    'Why is nitrous oxide avoided for pain relief in a patient with a suspected pneumothorax?',
    ['It causes severe hypertension', 'It diffuses into air-filled spaces faster than nitrogen leaves, so the pneumothorax can enlarge', 'It is too weak to relieve fracture pain', 'It reacts with oxygen to form a toxic gas'],
    1,
    'Nitrous oxide is much more soluble than nitrogen and enters closed gas spaces faster than nitrogen can leave, enlarging a pneumothorax, bowel obstruction or trapped gas after diving ([[drug.inhaled-analgesia]]). These contraindications are part of safe use alongside local protocols.',
    ['drug.inhaled-analgesia', 'cond.rib-fractures'], [ATLS],
  ),
  q(
    'continue-allopurinol-in-flare', DRUGS, 'decision', 2,
    'A patient already taking allopurinol develops an acute gout flare. What is generally recommended for the allopurinol?',
    ['Stop it until the flare settles, then restart', 'Double the dose immediately', 'Continue it, and treat the flare separately', 'Replace it with aspirin'],
    2,
    'Guidelines advise continuing [[drug.urate-lowering-therapy|urate-lowering therapy]] during a flare, treating the flare itself with an anti-inflammatory approach. Stopping and restarting causes swings in urate that can provoke further flares ([[cond.gout]]).',
    ['drug.urate-lowering-therapy', 'cond.gout'], [GOUT],
  ),
  q(
    'tb-screen-before-biologic', DRUGS, 'safety', 3,
    'Before a patient with rheumatoid arthritis starts a tumor necrosis factor inhibitor, which screening is standard?',
    ['Screening for latent tuberculosis', 'A bone density scan', 'Synovial fluid crystal analysis', 'An Ottawa knee rule assessment'],
    0,
    'Tumor necrosis factor helps contain tuberculosis, so blocking it can reactivate latent infection; patients are screened and treated for latent tuberculosis before starting these biologic [[drug.dmards|DMARDs]]. Hepatitis B screening is also common ([[cond.rheumatoid-arthritis]]).',
    ['drug.dmards', 'cond.rheumatoid-arthritis'], ['src.ra-acr-2021'],
  ),
];

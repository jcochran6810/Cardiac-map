import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Skeletal courses A: "Foundations: bones, joints and the spine" (foundation), "Assessing bone and joint
 * problems" (core) and "Common bone and joint conditions" (core).
 * The lessons teach from the canonical pages of the module and link to them for the detail.
 * Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const ATLS = 'src.atls-10';
const OTTAWA_ANKLE = 'src.ottawa-ankle-1993';
const OTTAWA_KNEE = 'src.ottawa-knee-1996';
const HIP = 'src.hip-fracture-aaos-2022';
const OSTEOPOROSIS = 'src.osteoporosis-bhof-2022';
const OA = 'src.osteoarthritis-acr-2019';
const RA = 'src.ra-acr-2021';
const GOUT = 'src.gout-acr-2020';
const AXSPA = 'src.axial-spa-2022';
const DISC = 'src.disc-herniation-nass-2014';

const FOUNDATIONS = 'skeletal.course.foundations';
const ASSESSMENT = 'skeletal.course.assessment';
const COMMON = 'skeletal.course.common-conditions';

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

// ─── Course 1: Foundations: bones, joints and the spine ─────────────────────
const COURSE_FOUNDATIONS: ModuleCourse = {
  id: FOUNDATIONS,
  system: 'skeletal',
  title: 'Foundations: bones, joints and the spine',
  summary:
    'What bone is, how the skeleton is laid out, how joints are built to move and stay stable, and how bone grows, renews itself and heals. Each lesson ties the structure to the injury or disease that follows when it fails.',
  audience:
    'Everyone, including general learners with no clinical background. No prior anatomy is assumed; technical terms are explained as they appear.',
  level: 'foundation',
  prerequisites: [],
  sources: [OPENSTAX],
  review: 'draft',
  lessons: [
    // 1 ─ bone tissue
    {
      id: `${FOUNDATIONS}.what-bone-is-made-of`,
      title: 'What bone is made of',
      objectives: [
        'Describe bone as a living tissue made of a protein framework hardened by mineral.',
        'Distinguish compact bone from spongy bone and say where each is found.',
        'Name the three main bone cells and the job of each.',
        'Explain why a broken bone bleeds and hurts.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'Not a dry scaffold',
          body: [
            'The bones in a museum case are dead mineral. Living bone is wet, pink and full of blood vessels, nerves and cells. It bleeds when it breaks, and it repairs itself.',
            'The skeleton does five jobs: it supports the body, protects organs, gives muscles levers to pull on, stores calcium and phosphate, and houses the [[anat.bone-marrow|bone marrow]] that makes blood cells.',
            'This lesson covers the material. The page on [[anat.bone-tissue|bone tissue]] holds the detail.',
          ],
        },
        {
          title: 'Two ingredients: rope and rock',
          body: [
            'About one third of bone matrix is protein, mostly collagen fibers. Collagen resists pulling and bending, like the steel rods in reinforced concrete.',
            'About two thirds is mineral: crystals of calcium phosphate (hydroxyapatite) laid on the collagen. Mineral resists squeezing, like the concrete itself. See [[phys.bone-mineralization|bone mineralization]].',
            'Bone needs both. Too little mineral gives soft bone that bends ([[cond.osteomalacia|osteomalacia, and rickets in children]]). Too little bone of normal quality gives thin bone that breaks ([[cond.osteoporosis|osteoporosis]]).',
          ],
        },
        {
          title: 'Compact and spongy bone',
          body: [
            'Compact (cortical) bone is the dense outer shell. It is built from tightly packed cylinders called osteons, each with a central canal carrying blood vessels. It forms the thick walls of long-bone shafts.',
            'Spongy (cancellous or trabecular) bone is a lattice of thin struts called trabeculae, lined up along the lines of stress. It fills the ends of long bones and the bodies of the vertebrae, and its spaces hold marrow.',
            'Spongy bone has far more surface, so it is renewed faster and is lost first when [[phys.bone-remodeling|remodeling]] falls out of balance. This is why fragility fractures cluster at the spine, hip and wrist.',
            'The periosteum is a tough, well-innervated membrane around the outside of the bone. It carries blood vessels and bone-forming cells, and it is the main reason a fracture is so painful.',
          ],
        },
        {
          title: 'Three cells',
          body: [
            'Osteoblasts build: they lay down new collagen matrix, which then mineralizes.',
            'Osteocytes are osteoblasts that became walled into the matrix. Linked by tiny channels, they sense load and direct where bone is added or removed ([[phys.mechanical-loading|mechanical loading]]).',
            'Osteoclasts are large cells that dissolve bone. They are related to blood cells, not to osteoblasts.',
            'Misconception: "adult bone is finished." It is not. Osteoclasts and osteoblasts replace the adult skeleton continuously, and the balance between them decides whether bone is gained or lost.',
          ],
        },
        {
          title: 'Why this matters at the bedside',
          body: [
            'Bone has a rich blood supply, so a [[cond.fracture|fracture]] bleeds into the surrounding tissue. Large bones such as the femur and pelvis can hide enough blood to cause [[cond.hemorrhagic-shock|hemorrhagic shock]].',
            'Marrow is a direct route into the circulation. That is how [[proc.intraosseous-access|intraosseous access]] works, and also how marrow fat can reach the lungs in [[cond.fat-embolism-syndrome|fat embolism syndrome]].',
          ],
        },
      ],
      activity: {
        id: 'tool.bone-remodeling-lab',
        prompt:
          'Open the bone remodeling lab and look at the cross-section of spongy bone before changing anything. Find the trabeculae, the cells that build and the cells that resorb. Then lower mechanical loading and watch which way the struts change.',
      },
      checks: [
        check(`${FOUNDATIONS}.what-bone-is-made-of`, 1, 'Bone tissue', 'recall', 1,
          'Which pairing of bone cell and job is correct?',
          [
            'Osteoclast: lays down new collagen matrix',
            'Osteocyte: dissolves old bone with acid and enzymes',
            'Osteoblast: builds new bone matrix that then mineralizes',
            'Osteoblast: makes red blood cells inside the marrow',
          ],
          2,
          'Osteoblasts build, osteoclasts resorb, and osteocytes are the load-sensing cells embedded in the matrix. Blood cells are made by the marrow, which bone houses but bone cells do not produce.',
          ['anat.bone-tissue', 'phys.bone-remodeling'], [OPENSTAX]),
        check(`${FOUNDATIONS}.what-bone-is-made-of`, 2, 'Bone tissue', 'interpretation', 1,
          'Fragility fractures are most common in the vertebral bodies, the hip and the wrist. What do these sites have in common?',
          [
            'They contain a large share of spongy bone, which has a large surface and is lost fastest',
            'They are made only of compact bone, which cannot be renewed',
            'They have no periosteum, so they cannot heal',
            'They have no blood supply in adults',
          ],
          0,
          'Spongy bone turns over faster than compact bone because of its large surface, so it thins first when resorption outpaces formation. All of these sites have periosteum or a blood supply; that is not what sets them apart.',
          ['anat.bone-tissue', 'cond.osteoporosis'], [OPENSTAX]),
        check(`${FOUNDATIONS}.what-bone-is-made-of`, 3, 'Bone tissue', 'interpretation', 2,
          'A child has bones with a normal amount of collagen framework but too little mineral laid on it. What would you expect?',
          [
            'Bones that are brittle and shatter like glass',
            'Bones that are unusually dense on a radiograph',
            'No effect, because collagen alone gives bone its hardness',
            'Bones that are soft and bend under load, with bowing of the legs',
          ],
          3,
          'Mineral gives stiffness; without it the collagen framework bends, which is rickets in a growing child and osteomalacia in an adult. Brittleness is the opposite problem, seen when the collagen framework is faulty.',
          ['phys.bone-mineralization', 'cond.osteomalacia'], [OPENSTAX]),
      ],
      summary: [
        'Bone is living tissue: collagen for toughness, calcium phosphate mineral for stiffness, with its own blood and nerve supply.',
        'Compact bone is the dense shell; spongy bone is the lattice inside the ends and the vertebrae, and it is lost first.',
        'Osteoblasts build, osteoclasts resorb, osteocytes sense load.',
      ],
    },

    // 2 ─ axial skeleton
    {
      id: `${FOUNDATIONS}.axial-skeleton`,
      title: 'The axial skeleton: skull, spine, ribs and pelvis',
      objectives: [
        'Name the regions of the vertebral column and the number of vertebrae in each.',
        'Explain how the skull, rib cage and pelvis protect the organs inside them.',
        'Explain why the pelvis is a ring and why that matters when it breaks.',
        'Relate the level of a spinal injury to the spinal cord inside it.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'The central column',
          body: [
            'The axial skeleton is the midline: skull, vertebral column, ribs and breastbone (sternum). The limbs hang from it. The pelvis links the spine to the legs; anatomists count it with the lower limb, but it is taught here because it behaves like part of the trunk in trauma.',
            'Its bones are protective cases. Each one is a clue: when the case breaks, ask what was inside it.',
          ],
        },
        {
          title: 'Skull',
          body: [
            'The [[anat.skull|skull]] has two parts. The cranium is a closed box around the brain; the facial skeleton frames the eyes, nose and mouth and holds the entrance to the airway.',
            'Because the adult cranium cannot expand, bleeding or swelling inside it raises the pressure on the brain ([[cond.raised-intracranial-pressure|raised intracranial pressure]]).',
            'A skull fracture matters mainly for what lies under it: see [[cond.traumatic-brain-injury|traumatic brain injury]] and [[cond.epidural-hematoma|epidural hematoma]].',
          ],
        },
        {
          title: 'Vertebral column and discs',
          body: [
            'The [[anat.vertebral-column|vertebral column]] has 7 cervical (neck), 12 thoracic (chest) and 5 lumbar (lower back) vertebrae, then the sacrum (5 fused) and the coccyx (tailbone).',
            'Seen from the side it has gentle curves: inward at the neck and lower back, outward at the chest. Changes in these curves are described on the page about [[find.spinal-curvature|abnormal spinal curvature]].',
            'Each vertebra has a weight-bearing body in front and a bony arch behind. Stacked together the arches form the canal that carries the [[anat.spinal-cord|spinal cord]]. In adults the cord ends at about the first or second lumbar vertebra; below that the canal holds nerve roots.',
            'Between the bodies sit the [[anat.intervertebral-discs|intervertebral discs]]: a tough fibrous ring around a gel-like center. They share load and allow movement ([[phys.spinal-biomechanics|spinal biomechanics]]).',
            'A [[cond.spinal-fracture|spinal fracture]] is dangerous when it is unstable, because moving bone can injure the cord ([[cond.spinal-cord-injury|spinal cord injury]]).',
          ],
        },
        {
          title: 'Rib cage',
          body: [
            'Twelve pairs of ribs join the thoracic vertebrae behind. Most reach the sternum in front through flexible cartilage. The cage protects the heart and lungs and also moves with every breath.',
            '[[cond.rib-fractures|Rib fractures]] hurt with each breath, so people breathe shallowly and avoid coughing. In older adults especially, that can lead to lung collapse and infection.',
            'Low ribs overlie the liver, spleen and kidneys, so a low rib fracture raises the question of injury to those organs.',
          ],
        },
        {
          title: 'Pelvis: a ring',
          body: [
            'The [[anat.pelvis|bony pelvis]] is a ring: two hip bones joined to the sacrum behind and to each other in front at the pubic symphysis. Strong ligaments hold it together.',
            'A rigid ring rarely breaks in only one place. If you find one break, look for a second break or a torn joint elsewhere in the ring.',
            'Large veins and arteries run along the inner wall of the pelvis, and the bladder and urethra lie just inside it. A [[cond.pelvic-fracture|pelvic fracture]] can therefore cause major hidden bleeding; a [[dev.pelvic-binder|pelvic binder]] holds the ring closed.',
            'Misconception: "a broken pelvis is obvious." It often is not. The blood stays inside the body, and the first sign may be falling blood pressure.',
          ],
        },
      ],
      activity: {
        id: 'tool.body-atlas',
        prompt:
          'Open the skeletal system in the body atlas. Count down the regions of the spine, then find the pelvis and trace the ring with your finger: sacrum, hip bone, pubic symphysis, hip bone, back to the sacrum. Note which organs sit inside the rib cage and inside the pelvis.',
      },
      checks: [
        check(`${FOUNDATIONS}.axial-skeleton`, 1, 'Axial skeleton', 'recall', 1,
          'How many vertebrae are in the cervical, thoracic and lumbar regions, in that order?',
          ['5, 12 and 7', '7, 12 and 5', '7, 10 and 7', '12, 7 and 5'],
          1,
          'There are 7 cervical, 12 thoracic (one for each pair of ribs) and 5 lumbar vertebrae, followed by the fused sacrum and the coccyx.',
          ['anat.vertebral-column'], [OPENSTAX]),
        check(`${FOUNDATIONS}.axial-skeleton`, 2, 'Axial skeleton', 'interpretation', 2,
          'A radiograph of an injured pelvis shows a fracture at the front of the ring. Why should the clinician look carefully at the back of the ring as well?',
          [
            'The back of the pelvis has no ligaments, so it always fails first',
            'Fractures of the front of the pelvis always heal poorly',
            'A rigid ring that breaks in one place has usually broken or opened in a second place too',
            'The spinal cord runs through the back of the pelvis',
          ],
          2,
          'Like a hard pretzel, a rigid ring seldom breaks at a single point, so one visible break should prompt a search for another break or a disrupted joint. The spinal cord ends well above the pelvis in adults.',
          ['anat.pelvis', 'cond.pelvic-fracture'], [OPENSTAX, ATLS]),
        check(`${FOUNDATIONS}.axial-skeleton`, 3, 'Axial skeleton', 'interpretation', 2,
          'An adult has an isolated injury to the bony canal at the level of the fourth lumbar vertebra. Which structures lie inside the canal there?',
          [
            'Nerve roots, because the spinal cord has already ended higher up',
            'The lower end of the spinal cord itself',
            'The brainstem',
            'No nervous tissue at all',
          ],
          0,
          'In adults the cord ends at about the first or second lumbar vertebra; below it the canal contains the bundle of nerve roots (cauda equina). Injury here can still cause weakness, numbness and bladder problems.',
          ['anat.vertebral-column', 'anat.spinal-cord', 'cond.cauda-equina-syndrome'], [OPENSTAX]),
      ],
      summary: [
        'The axial bones are protective cases: when one breaks, think about what it was protecting.',
        'The spine has 7 cervical, 12 thoracic and 5 lumbar vertebrae; the adult spinal cord ends near the top of the lumbar spine.',
        'The pelvis is a ring that tends to break in two places and can bleed heavily without any outward sign.',
      ],
    },

    // 3 ─ limbs
    {
      id: `${FOUNDATIONS}.limbs-and-their-joints`,
      title: 'The limbs and their joints',
      objectives: [
        'Name the main bones of the upper and lower limb in order.',
        'Compare the shoulder and the hip as a trade-off between movement and stability.',
        'Identify places where a nerve or a blood supply is at risk when a bone breaks.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'One plan, two purposes',
          body: [
            'Arm and leg follow the same plan: a girdle that attaches the limb to the trunk, one bone, then two bones, then a cluster of small bones, then the digits.',
            'The arm is built to place the hand anywhere; it gives up stability for reach. The leg is built to carry body weight; it gives up range for strength.',
          ],
        },
        {
          title: 'Upper limb',
          body: [
            'From the trunk outward: collarbone (clavicle) and shoulder blade (scapula), then the humerus, then the radius (thumb side) and ulna, eight small wrist bones (carpals), metacarpals and finger bones (phalanges). See [[anat.bones-of-upper-limb|bones of the upper limb]].',
            'The [[anat.shoulder-joint|shoulder joint]] is a large ball on a small, shallow socket. It has the widest range of any joint and depends on muscles and soft tissue for stability, so it is the large joint most often dislocated ([[cond.shoulder-dislocation|shoulder dislocation]]).',
            'A fall onto an outstretched hand sends force up the limb. Common results are a [[cond.distal-radius-fracture|distal radius fracture]] at the wrist or a fracture of the scaphoid, a small wrist bone on the thumb side.',
          ],
        },
        {
          title: 'Lower limb',
          body: [
            'From the trunk outward: hip bone, femur (thigh bone), kneecap (patella), tibia (shin bone) and the slender fibula, seven ankle bones (tarsals) including the talus and the heel bone (calcaneus), metatarsals and phalanges. See [[anat.bones-of-lower-limb|bones of the lower limb]].',
            'The [[anat.hip-joint|hip joint]] is a ball held deep in a socket with strong ligaments: stable, and hard to dislocate without great force.',
            'The [[anat.knee-joint|knee joint]] is two rounded surfaces resting on a nearly flat one. Its bones give little stability; four main ligaments and two cartilage pads (menisci) do the work, which is why [[cond.knee-ligament-injury|knee ligament and meniscal injuries]] are common in sport.',
            'The ankle is a mortise: the talus sits in a bracket formed by the lower ends of the tibia and fibula, bound by ligaments. An [[cond.ankle-fracture|ankle fracture]] that widens the bracket makes the joint unstable.',
          ],
        },
        {
          title: 'Where bone injury threatens something else',
          body: [
            'Nerves and vessels run close to bone, so certain fractures put a named structure at risk. Check it every time ([[proc.limb-neurovascular-assessment|limb neurovascular assessment]]).',
            'Shoulder dislocation or a break at the top of the humerus: the axillary nerve (feeling over the outer shoulder, lifting the arm sideways). Mid-shaft humerus: the radial nerve (wrist drop).',
            'Neck of the fibula, just below the outer knee: the common peroneal nerve (foot drop). Knee dislocation: the artery behind the knee.',
            'Some bone has a blood supply that enters from one end only. The head of the femur and the scaphoid are the classic examples: a fracture can cut the supply and part of the bone dies ([[cond.avascular-necrosis|avascular necrosis]]).',
            'In children the [[anat.growth-plate|growth plate]] near the end of a long bone is weaker than the nearby ligaments, so an injury that would sprain an adult joint may instead cause a [[cond.growth-plate-injury|growth-plate injury]].',
          ],
        },
      ],
      activity: {
        id: 'tool.body-atlas',
        prompt:
          'In the body atlas, compare the shoulder and the hip. Look at how much of the ball each socket covers. Then find the neck of the fibula on the outer side of the knee and the scaphoid at the base of the thumb.',
      },
      checks: [
        check(`${FOUNDATIONS}.limbs-and-their-joints`, 1, 'Limb anatomy', 'interpretation', 1,
          'Why does the shoulder dislocate far more often than the hip?',
          [
            'The shoulder has no ligaments or joint capsule',
            'The hip is not a ball-and-socket joint',
            'The bones of the arm are weaker than the bones of the leg',
            'The shoulder socket is small and shallow, trading stability for range of movement',
          ],
          3,
          'The shallow shoulder socket covers little of the humeral head, so stability comes from muscle and soft tissue; the hip socket is deep and tightly bound. Both are ball-and-socket joints and both have a capsule and ligaments.',
          ['anat.shoulder-joint', 'anat.hip-joint', 'cond.shoulder-dislocation'], [OPENSTAX]),
        check(`${FOUNDATIONS}.limbs-and-their-joints`, 2, 'Limb anatomy', 'decision', 2,
          'A person has a direct blow to the outer side of the leg just below the knee and now cannot lift the foot upward at the ankle. Which structure is most likely injured?',
          [
            'The axillary nerve',
            'The common peroneal nerve where it winds around the neck of the fibula',
            'The radial nerve',
            'The spinal cord',
          ],
          1,
          'The common peroneal nerve lies against the neck of the fibula with little padding, and injury there causes foot drop. The axillary and radial nerves belong to the arm.',
          ['anat.bones-of-lower-limb', 'proc.limb-neurovascular-assessment', 'anat.peripheral-nerves'], [OPENSTAX]),
        check(`${FOUNDATIONS}.limbs-and-their-joints`, 3, 'Limb anatomy', 'interpretation', 2,
          'Why can a fracture through the neck of the femur lead to death of the bone in the femoral head?',
          [
            'Much of the blood supply to the head travels along the neck and can be torn by the fracture',
            'The femoral head has no bone cells',
            'The femoral head is made of cartilage only',
            'The fracture always becomes infected',
          ],
          0,
          'The vessels that feed the femoral head run back along the neck from its base, so a displaced neck fracture can interrupt them and cause avascular necrosis. This is one reason such fractures are often treated by replacing the head.',
          ['anat.hip-joint', 'cond.avascular-necrosis', 'cond.hip-fracture'], [OPENSTAX]),
      ],
      summary: [
        'Both limbs follow one plan: girdle, one bone, two bones, small bones, digits.',
        'The shoulder favors movement and dislocates; the hip favors stability; the knee and ankle rely on ligaments.',
        'Know the structure at risk beside each common fracture, and remember that the femoral head and scaphoid can lose their blood supply.',
      ],
    },

    // 4 ─ cartilage, ligaments, synovial joints
    {
      id: `${FOUNDATIONS}.cartilage-ligaments-synovial-joints`,
      title: 'Cartilage, ligaments and synovial joints',
      objectives: [
        'Name the parts of a synovial joint and the job of each.',
        'Explain why articular cartilage and ligaments heal slowly or poorly.',
        'Distinguish a ligament from a tendon, and a sprain from a strain.',
        'Describe what gives a joint its stability.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'The parts of a moving joint',
          body: [
            'Most joints of the limbs are [[anat.synovial-joints|synovial joints]]: the bone ends do not touch directly but meet inside a sealed, fluid-filled space.',
            'Each bone end is capped with smooth [[anat.articular-cartilage|articular cartilage]]. A fibrous capsule encloses the joint, and its inner lining (the synovium) makes a small amount of slippery synovial fluid.',
            '[[anat.ligaments|Ligaments]] are strong bands that tie bone to bone and limit movement in the wrong direction. Some joints add fibrocartilage pads, such as the menisci of the knee.',
            'Small fluid-filled sacs called bursae reduce friction where tendons or skin slide over bone.',
          ],
        },
        {
          title: 'Cartilage: smooth, tough and slow to repair',
          body: [
            'Articular cartilage is a firm, water-rich gel reinforced with collagen. It spreads load and, with synovial fluid, lets the surfaces glide with very little friction ([[phys.joint-lubrication|joint lubrication]]).',
            'It has no blood vessels and no nerves. Its cells are fed by fluid squeezed in and out as the joint is loaded and unloaded ([[phys.cartilage-physiology|cartilage nutrition and repair]]). Movement feeds cartilage.',
            'With no blood supply, damaged cartilage repairs poorly. Gradual failure of this tissue, with changes in the bone and lining around it, is [[cond.osteoarthritis|osteoarthritis]].',
            'Because cartilage has no nerves, joint pain comes from the capsule, the synovium, the bone under the cartilage and the surrounding soft tissue.',
          ],
        },
        {
          title: 'Ligaments and tendons',
          body: [
            'A ligament joins bone to bone. A [[anat.tendons|tendon]] joins muscle to bone. Both are dense, parallel collagen with a modest blood supply.',
            'A stretched or torn ligament is a [[cond.sprain|sprain]]. A stretched or torn muscle or tendon is a [[cond.muscle-strain|strain]]. The two words are often mixed up.',
            'Ligaments heal by scar, slowly, over weeks to months, and the scar is weaker than the original tissue ([[phys.ligament-healing|ligament healing]]). Some ligaments inside joints, such as the anterior cruciate ligament of the knee, heal particularly poorly.',
          ],
        },
        {
          title: 'What keeps a joint in place',
          body: [
            'Three things: the shape of the bones, the ligaments and capsule (passive restraints), and the muscles crossing the joint (active restraints). See [[phys.joint-mechanics|joint stability and range of motion]].',
            'Joints differ in which they rely on. The hip relies on bone shape, the knee on ligaments, the shoulder on muscle.',
            'When restraints fail the joint surfaces can separate completely, a [[cond.dislocation|dislocation]], or the joint can feel loose or give way afterwards ([[find.joint-instability|joint instability]]).',
            'Extra fluid in the joint space is an [[find.joint-effusion|effusion]]. It may be synovial fluid, blood or pus, and telling them apart may need [[proc.joint-aspiration|joint aspiration]].',
          ],
        },
      ],
      checks: [
        check(`${FOUNDATIONS}.cartilage-ligaments-synovial-joints`, 1, 'Joints', 'recall', 1,
          'Which statement correctly separates a ligament from a tendon?',
          [
            'A ligament joins muscle to bone; a tendon joins bone to bone',
            'A ligament joins bone to bone; a tendon joins muscle to bone',
            'Ligaments are found only in the spine; tendons only in the limbs',
            'They are two names for the same structure',
          ],
          1,
          'Ligaments tie bone to bone and restrain joints; tendons transmit the pull of muscle to bone. An injured ligament is a sprain and an injured muscle or tendon is a strain.',
          ['anat.ligaments', 'anat.tendons', 'cond.sprain'], [OPENSTAX]),
        check(`${FOUNDATIONS}.cartilage-ligaments-synovial-joints`, 2, 'Joints', 'interpretation', 2,
          'Why does damaged articular cartilage repair so poorly compared with bone?',
          [
            'It has no cells',
            'It is made of mineral that cannot be replaced',
            'It has no blood supply, so healing cells and nutrients reach it only slowly through the joint fluid',
            'It is constantly dissolved by synovial fluid',
          ],
          2,
          'Bone heals well because it is richly supplied with blood; cartilage has no vessels and depends on diffusion from synovial fluid. Cartilage does contain living cells, and synovial fluid nourishes it rather than dissolving it.',
          ['anat.articular-cartilage', 'phys.cartilage-physiology', 'cond.osteoarthritis'], [OPENSTAX]),
        check(`${FOUNDATIONS}.cartilage-ligaments-synovial-joints`, 3, 'Joints', 'interpretation', 2,
          'Articular cartilage has no nerve supply. What follows from this?',
          [
            'Joint disease is never painful',
            'Pain from a diseased joint arises from other tissues, such as the capsule, synovium and underlying bone',
            'Cartilage damage is always felt immediately',
            'Joints cannot sense their own position',
          ],
          1,
          'Cartilage itself cannot generate pain, so cartilage loss may be silent until the capsule, synovium or bone are involved. Position sense comes from receptors in the capsule, ligaments and muscles, which are intact.',
          ['anat.articular-cartilage', 'find.joint-pain'], [OPENSTAX]),
      ],
      summary: [
        'A synovial joint is cartilage-capped bone ends in a fluid-filled capsule, held by ligaments and moved by muscle.',
        'Cartilage has no blood or nerve supply: it relies on movement for nutrition and repairs poorly.',
        'Ligament joins bone to bone (sprain); tendon joins muscle to bone (strain).',
      ],
    },

    // 5 ─ growth and remodeling
    {
      id: `${FOUNDATIONS}.bone-growth-and-remodeling`,
      title: 'Bone growth and remodeling',
      objectives: [
        'Explain how long bones grow in length at the growth plate and why growth stops.',
        'Describe the remodeling cycle and what shifts its balance.',
        'Explain how load, hormones, calcium and vitamin D affect bone mass.',
        'Describe how bone mass changes across life.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'How bone is first made',
          body: [
            'Most of the skeleton starts as a cartilage model that is gradually replaced by bone. The flat bones of the skull form directly within a membrane. Both routes are described under [[phys.ossification|bone formation and growth]].',
            'A long bone grows in length at the [[anat.growth-plate|growth plate]], a disc of cartilage near each end. Cartilage cells multiply on one side and are replaced by bone on the other, pushing the end of the bone away from the shaft.',
            'Bones grow wider by adding new bone under the periosteum.',
            'At the end of puberty sex hormones close the growth plates: cartilage is replaced by bone and growth in length stops. An injury that damages a plate before then can stop or skew growth ([[cond.growth-plate-injury|growth-plate injury]]). [[phys.growth-hormone|Growth hormone]] and thyroid hormone drive growth through childhood.',
          ],
        },
        {
          title: 'Remodeling: constant renewal',
          body: [
            'Adult bone is replaced piece by piece throughout life. In each small patch, osteoclasts dig out old bone over a few weeks, then osteoblasts refill the pit over a few months. This is [[phys.bone-remodeling|bone remodeling]].',
            'Remodeling repairs microscopic damage, reshapes bone to the loads it meets, and releases or stores calcium.',
            'If the pit is refilled completely, bone mass holds steady. If resorption outpaces formation, a little is lost each cycle. The more cycles running, the faster the loss.',
          ],
        },
        {
          title: 'What shifts the balance',
          body: [
            'Load: bone that is loaded is strengthened and bone that is not is removed ([[phys.mechanical-loading|mechanical loading]]). Bed rest, paralysis, a cast and spaceflight all thin bone; weight-bearing and resistance exercise maintain it.',
            'Sex hormones: estrogen restrains osteoclasts in both women and men. Its fall at menopause speeds resorption for several years.',
            'Calcium and vitamin D: blood calcium is held steady by [[phys.calcium-homeostasis|calcium homeostasis]]. When intake or vitamin D is low, parathyroid hormone rises and takes calcium from bone to keep the blood level normal.',
            'Glucocorticoid medicines (steroids such as prednisone) reduce bone formation and are a common cause of bone loss. Excess thyroid hormone and [[cond.hyperparathyroidism|excess parathyroid hormone]] speed resorption.',
          ],
        },
        {
          title: 'Bone mass across life',
          body: [
            'Bone mass rises through childhood and adolescence and reaches its peak in early adulthood. After a plateau it declines slowly with age in everyone, with a faster phase in women after menopause ([[phys.bone-mass-across-lifespan|bone mass across the lifespan]]).',
            'Two things therefore decide the bone a person has in later life: the peak reached when young and the rate of loss afterwards.',
            'When bone becomes thin and its internal structure weak enough to break with minor force, the condition is [[cond.osteoporosis|osteoporosis]]. It is silent until a bone breaks.',
            'Misconception: "calcium tablets alone build strong bones." Calcium and vitamin D are needed raw materials, but load on the skeleton and hormones set how much bone is kept.',
          ],
        },
      ],
      activity: {
        id: 'tool.bone-remodeling-lab',
        prompt:
          'In the bone remodeling lab, change one slider at a time: lower loading, then switch estrogen status to low, then add glucocorticoid exposure. For each, note whether formation, resorption or both change and which way modeled bone mass drifts. The model is qualitative: read directions, not values.',
      },
      checks: [
        check(`${FOUNDATIONS}.bone-growth-and-remodeling`, 1, 'Bone growth and remodeling', 'recall', 1,
          'Where does a long bone grow in length during childhood?',
          [
            'In the middle of the shaft',
            'At the joint surface, by adding articular cartilage',
            'Under the periosteum along the shaft',
            'At the growth plates near each end, where cartilage is made and then replaced by bone',
          ],
          3,
          'Length comes from the growth plates; growth under the periosteum adds width, not length. Once the plates close after puberty no further lengthening is possible.',
          ['anat.growth-plate', 'phys.ossification'], [OPENSTAX]),
        check(`${FOUNDATIONS}.bone-growth-and-remodeling`, 2, 'Bone growth and remodeling', 'interpretation', 2,
          'A previously active adult spends many weeks in bed after a serious illness. What happens to the bones of the legs, and why?',
          [
            'They lose bone, because unloaded bone is resorbed faster than it is formed',
            'They gain bone, because rest allows osteoblasts to catch up',
            'Nothing changes, because adult bone is inert',
            'They lengthen, because the growth plates reopen',
          ],
          0,
          'Bone adapts to the load placed on it: without weight-bearing the remodeling balance tips toward resorption. Adult bone is constantly renewed, and closed growth plates do not reopen.',
          ['phys.mechanical-loading', 'phys.bone-remodeling'], [OPENSTAX]),
        check(`${FOUNDATIONS}.bone-growth-and-remodeling`, 3, 'Bone growth and remodeling', 'interpretation', 2,
          'Why does bone loss speed up in women in the years after menopause?',
          [
            'Calcium can no longer be absorbed from food',
            'Osteoblasts disappear from the skeleton',
            'Falling estrogen removes a brake on osteoclasts, so resorption outpaces formation',
            'The growth plates close',
          ],
          2,
          'Estrogen restrains bone resorption; when it falls, more remodeling cycles start and each removes slightly more bone than it replaces. Growth plates closed decades earlier, and osteoblasts remain present.',
          ['phys.bone-mass-across-lifespan', 'phys.bone-remodeling', 'cond.osteoporosis'], [OPENSTAX, OSTEOPOROSIS]),
      ],
      summary: [
        'Bones lengthen at cartilage growth plates, which close after puberty.',
        'Adult bone is renewed continuously; mass depends on the balance of resorption and formation.',
        'Load, sex hormones, calcium, vitamin D and some medicines shift that balance; peak bone mass and later rate of loss decide fracture risk in old age.',
      ],
    },

    // 6 ─ fracture healing
    {
      id: `${FOUNDATIONS}.how-fractures-heal`,
      title: 'How fractures heal',
      objectives: [
        'Describe the stages of fracture healing in order.',
        'Explain what a healing fracture needs: blood supply, contact and the right amount of stability.',
        'List factors that slow healing and name the main ways healing fails.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'Bone heals with bone',
          body: [
            'Most tissues repair with scar. Bone is unusual: given the right conditions it rebuilds itself as bone and can regain its original strength. The process is described on the page about [[phys.fracture-healing|fracture healing]].',
            'The stages overlap, and the times below are rough guides for a healthy adult. Children heal faster; large bones and older adults take longer.',
          ],
        },
        {
          title: 'The stages',
          body: [
            'Inflammation (the first days): torn vessels bleed and a clot (fracture hematoma) fills the gap. Inflammatory cells clear debris and release signals that call in repair cells. The area is swollen, warm and painful.',
            'Soft callus (the first weeks): cells from the periosteum and marrow form a cuff of cartilage and fibrous tissue that bridges the break. It limits movement but is not yet strong, and it does not show on a radiograph.',
            'Hard callus (weeks to a few months): the soft callus mineralizes into woven bone. The fracture becomes firm and no longer tender, and callus becomes visible on a [[proc.skeletal-radiography|radiograph]].',
            'Remodeling (months to years): woven bone is replaced by organized compact and spongy bone, shaped by the loads placed on it ([[phys.bone-remodeling|bone remodeling]]).',
          ],
        },
        {
          title: 'What healing needs',
          body: [
            'Blood supply. Bone ends that have lost their supply cannot contribute to healing, and badly damaged soft tissue around the fracture slows it.',
            'Contact. The ends must be close enough to bridge. Putting them back is reduction ([[proc.closed-reduction|closed reduction]] or surgery).',
            'The right amount of stability. A little movement at the fracture stimulates callus; too much tears it apart. A [[proc.casting|cast]] allows slight movement and heals with visible callus; rigid plates and screws ([[proc.open-reduction-internal-fixation|internal fixation]]) allow direct healing with little callus.',
            'Freedom from infection. This is the special danger of an [[cond.open-fracture|open fracture]].',
          ],
        },
        {
          title: 'What slows healing, and how it fails',
          body: [
            'Factors that slow healing include smoking, diabetes, poor nutrition, older age, severe soft-tissue injury, infection and some medicines such as glucocorticoids.',
            'Delayed union is healing that is slower than expected. Nonunion is healing that has stopped with the gap unbridged. Malunion is healing in the wrong position.',
            'Sites with a fragile blood supply, such as the femoral neck and the scaphoid, are prone to nonunion and to [[cond.avascular-necrosis|avascular necrosis]].',
            'A break through bone weakened by disease is a [[cond.pathological-fracture|pathological fracture]]; a break from repeated load without time to repair is a [[cond.stress-fracture|stress fracture]]. In both, the cause must be addressed for healing to succeed.',
            'Misconception: "a healed fracture is always a weak spot." Once remodeling is complete, healed bone is usually as strong as before.',
          ],
        },
      ],
      activity: {
        id: 'tool.bone-remodeling-lab',
        prompt:
          'Switch the bone remodeling lab to its fracture-healing view and step along the timeline. At each stage say what fills the gap, whether the break would feel firm, and whether callus would show on a radiograph.',
      },
      checks: [
        check(`${FOUNDATIONS}.how-fractures-heal`, 1, 'Fracture healing', 'recall', 1,
          'Which sequence gives the stages of fracture healing in the correct order?',
          [
            'Hard callus, soft callus, inflammation, remodeling',
            'Remodeling, inflammation, hard callus, soft callus',
            'Inflammation with hematoma, soft callus, hard callus, remodeling',
            'Soft callus, inflammation, remodeling, hard callus',
          ],
          2,
          'Bleeding and inflammation come first, then a cartilage and fibrous soft callus, then mineralized hard callus, and finally slow remodeling into organized bone.',
          ['phys.fracture-healing'], [OPENSTAX]),
        check(`${FOUNDATIONS}.how-fractures-heal`, 2, 'Fracture healing', 'interpretation', 2,
          'Two weeks after a forearm fracture treated in a cast, a radiograph shows the fracture line but no new bone. The arm is less painful. What is the best interpretation?',
          [
            'Healing has failed and the fracture is a nonunion',
            'The cast should be removed because the bone has healed',
            'The fracture must be infected',
            'This is expected: early soft callus is not mineralized and does not show on a radiograph',
          ],
          3,
          'Soft callus is cartilage and fibrous tissue, which radiographs do not show; visible callus appears as it mineralizes over the following weeks. Nonunion is a diagnosis made over months, not at two weeks.',
          ['phys.fracture-healing', 'proc.skeletal-radiography', 'proc.casting'], [OPENSTAX]),
        check(`${FOUNDATIONS}.how-fractures-heal`, 3, 'Fracture healing', 'recall', 1,
          'A fracture has healed solidly but with the bone angled. What is this called?',
          ['Malunion', 'Nonunion', 'Delayed union', 'Avascular necrosis'],
          0,
          'Malunion is union in a wrong position. Nonunion is failure to unite, delayed union is slow union, and avascular necrosis is death of bone from loss of its blood supply.',
          ['phys.fracture-healing', 'cond.fracture'], [OPENSTAX]),
      ],
      summary: [
        'Fractures heal through inflammation, soft callus, hard callus and remodeling, ending in bone rather than scar.',
        'Healing needs blood supply, contact between the ends, suitable stability and no infection.',
        'Failure takes three forms: delayed union, nonunion and malunion.',
      ],
    },
  ],
};

// ─── Course 2: Assessing bone and joint problems ────────────────────────────
const COURSE_ASSESSMENT: ModuleCourse = {
  id: ASSESSMENT,
  system: 'skeletal',
  title: 'Assessing bone and joint problems',
  summary:
    'How to take a musculoskeletal history, examine a limb by looking, feeling and moving, check the circulation and nerves beyond an injury, describe a fracture in words a colleague can picture, decide who needs imaging, and pick out the back pain that is dangerous.',
  audience:
    'EMTs, paramedics, nurses, students and junior clinicians who assess injured or painful limbs and backs. Assumes the foundations course or equivalent anatomy.',
  level: 'core',
  prerequisites: [FOUNDATIONS],
  sources: [OPENSTAX, ATLS, OTTAWA_ANKLE, OTTAWA_KNEE, DISC],
  review: 'draft',
  lessons: [
    // 1 ─ mechanism and history
    {
      id: `${ASSESSMENT}.mechanism-and-history`,
      title: 'Mechanism of injury and the musculoskeletal history',
      objectives: [
        'Use the mechanism of injury to predict which bones and joints are likely to be hurt.',
        'Take a focused history of a painful joint or limb, including the questions that point to infection or inflammation.',
        'Recognize when a small mechanism and a large injury suggest weak bone.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'The mechanism tells you where to look',
          body: [
            'The force, its direction and where it landed predict the injury. A fall on an outstretched hand loads the wrist, forearm, elbow and shoulder; a twisted ankle loads the ankle ligaments and malleoli.',
            'Direct blows tend to break bone across (transverse); twisting tends to give spiral breaks. The [[cond.fracture|fracture principles]] page links each pattern to its force.',
            'High-energy mechanisms (a road crash, a fall from height) can injure several regions at once. Treat them as major trauma first: airway, breathing and circulation before limbs, and think of the [[cond.pelvic-fracture|pelvis]] and [[cond.spinal-fracture|spine]].',
          ],
        },
        {
          title: 'Energy versus injury',
          body: [
            'Compare the force with the damage. A [[cond.hip-fracture|hip fracture]] from a fall from standing height means the bone was weak: think of [[cond.osteoporosis|osteoporosis]] or, if the history fits, a [[cond.pathological-fracture|pathological fracture]] through a tumor.',
            'Repeated loading without a single injury, such as a new running program, suggests a [[cond.stress-fracture|stress fracture]].',
            'An injury that does not fit the story, especially in a child or a dependent adult, raises the possibility of abuse and must be escalated under local safeguarding policy.',
          ],
        },
        {
          title: 'The questions for a painful joint',
          body: [
            'Onset: sudden (injury, crystal, infection) or gradual (wear, inflammation). Site: one joint, a few or many; large or small; symmetrical or not.',
            'Pattern: [[find.joint-pain|joint pain]] worse with use and better with rest suggests mechanical disease such as [[cond.osteoarthritis|osteoarthritis]]; [[find.morning-stiffness|morning stiffness]] lasting longer than about half an hour suggests inflammation.',
            'Function: can they bear weight, does the joint lock or give way ([[find.joint-locking|locking and giving way]])?',
            'Systemic clues: fever, weight loss, rash, eye inflammation, diarrhea or urinary symptoms, and a history of cancer, steroid use or injecting drugs.',
          ],
        },
        {
          title: 'Do not miss',
          body: [
            'A single hot, swollen joint is [[cond.septic-arthritis|septic arthritis]] until proved otherwise, even if [[cond.gout|gout]] seems likely.',
            'Ask about anticoagulants (bleeding into a joint or around a fracture), previous fractures, and what the person could do before the injury, which shapes every later decision.',
          ],
        },
      ],
      checks: [
        check(`${ASSESSMENT}.mechanism-and-history`, 1, 'History and mechanism', 'interpretation', 1,
          'An 80-year-old breaks her hip after slipping while standing in her kitchen. What does the mechanism suggest?',
          [
            'The force was large enough to break healthy bone',
            'The bone was weakened, for example by osteoporosis',
            'A spiral fracture is impossible',
            'She does not need any further assessment of bone health',
          ],
          1,
          'A fall from standing height or less should not break healthy adult bone, so a fracture from it is a fragility fracture and should prompt assessment for osteoporosis.',
          ['cond.hip-fracture', 'cond.osteoporosis'], [OPENSTAX, OSTEOPOROSIS]),
        check(`${ASSESSMENT}.mechanism-and-history`, 2, 'History and mechanism', 'interpretation', 2,
          'Which history most suggests an inflammatory arthritis rather than osteoarthritis?',
          [
            'Knee pain after a long walk that eases with rest',
            'Hip pain that is worst at the end of the day',
            'A single joint that clicks when it is loaded',
            'Several small hand joints stiff for over an hour each morning',
          ],
          3,
          'Prolonged morning stiffness in several small joints is the pattern of inflammation, as in rheumatoid arthritis. Pain that builds with use and eases with rest is the mechanical pattern of osteoarthritis.',
          ['find.morning-stiffness', 'cond.rheumatoid-arthritis', 'cond.osteoarthritis'], [OPENSTAX]),
        check(`${ASSESSMENT}.mechanism-and-history`, 3, 'History and mechanism', 'safety', 2,
          'A man has a single hot, swollen, painful knee and a history of gout. What is the safest working assumption?',
          [
            'Septic arthritis until joint fluid shows otherwise',
            'Another gout flare, so no further tests are needed',
            'Osteoarthritis, because he is over 40',
            'A sprain, because the knee is swollen',
          ],
          0,
          'Infection can destroy a joint quickly and can coexist with gout, so a hot single joint is treated as possibly septic until aspiration answers the question.',
          ['cond.septic-arthritis', 'cond.gout', 'proc.joint-aspiration'], ['src.septic-arthritis-jama-2007']),
      ],
      summary: [
        'The mechanism predicts the injury; high-energy mechanisms are major trauma first.',
        'A big injury from a small force means weak bone.',
        'A single hot, swollen joint is septic until proved otherwise.',
      ],
    },

    // 2 ─ look, feel, move
    {
      id: `${ASSESSMENT}.look-feel-move`,
      title: 'Look, feel, move',
      objectives: [
        'Examine a joint or limb in the order look, feel, move, comparing with the other side.',
        'Recognize deformity, effusion, point tenderness and crepitus.',
        'Distinguish active from passive movement and explain what a difference between them means.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'A routine that does not miss things',
          body: [
            'The [[proc.musculoskeletal-examination|musculoskeletal examination]] follows the same order for every joint: look, feel, move, then special tests and the neurovascular check beyond it.',
            'Expose the area and the joint above and below. Always compare with the uninjured side; normal varies between people.',
            'Start where it does not hurt. Ask the person to show you the painful spot with one finger.',
          ],
        },
        {
          title: 'Look',
          body: [
            'Swelling, bruising, wounds and skin color. A wound over a fracture makes it an [[cond.open-fracture|open fracture]] until shown otherwise.',
            'Shape: [[find.limb-deformity|deformity and angulation]], a step, a lost contour such as the flattened shoulder of a [[cond.shoulder-dislocation|dislocation]], or a [[find.shortened-rotated-leg|shortened and externally rotated leg]].',
            'Wasting of muscles above a joint suggests a longer-standing problem.',
          ],
        },
        {
          title: 'Feel',
          body: [
            'Warmth: compare with the back of your hand on both sides. A hot joint suggests infection, crystals or active inflammation.',
            'Tenderness: [[find.bony-point-tenderness|bony point tenderness]] over bone points to a fracture; tenderness over a ligament points to a [[cond.sprain|sprain]].',
            'Swelling: a [[find.joint-effusion|joint effusion]] fills the joint and can be balloted; swelling outside the joint does not.',
            'Do not try to provoke [[find.bony-crepitus|bony crepitus]] in an obvious fracture; it hurts and can do harm.',
          ],
        },
        {
          title: 'Move',
          body: [
            'Active movement (the person moves) tests muscles, tendons, nerves and the joint together. Passive movement (you move the limb) tests the joint itself. See [[proc.range-of-motion-assessment|range of motion]].',
            'Active limited but passive full suggests a tendon, muscle or nerve problem, such as a [[cond.rotator-cuff-tear|rotator cuff tear]]. Both limited suggests the joint or a block inside it.',
            'Do not move a limb with an obvious fracture or dislocation to test its range. Splint it and check the circulation and nerves instead.',
            'Watch the person walk if they can: the [[proc.gait-assessment|gait assessment]] shows pain, weakness and stiffness in action. [[find.inability-to-bear-weight|Inability to bear weight]] matters for the imaging rules.',
          ],
        },
      ],
      checks: [
        check(`${ASSESSMENT}.look-feel-move`, 1, 'Examination', 'recall', 1,
          'What is the usual order of the musculoskeletal examination?',
          ['Move, feel, look', 'Look, feel, move', 'Feel, move, look', 'Special tests first, then look'],
          1,
          'Look, feel, move is the standard order: inspection costs the patient nothing, palpation localizes the problem, and movement, which can hurt, comes last.',
          ['proc.musculoskeletal-examination'], [OPENSTAX]),
        check(`${ASSESSMENT}.look-feel-move`, 2, 'Examination', 'interpretation', 2,
          'A patient cannot lift the arm sideways herself, but you can move it through a full range without a block. What does this suggest?',
          [
            'A problem inside the joint, such as a loose body',
            'A dislocated shoulder',
            'A problem with the muscle, tendon or nerve that moves the joint',
            'Normal findings',
          ],
          2,
          'Full passive but reduced active movement means the joint itself moves freely, so the fault lies in what powers it: a tendon such as the rotator cuff, the muscle or its nerve.',
          ['proc.range-of-motion-assessment', 'cond.rotator-cuff-tear'], [OPENSTAX]),
        check(`${ASSESSMENT}.look-feel-move`, 3, 'Examination', 'safety', 1,
          'A leg is visibly angulated midway down the shin. What should you not do?',
          [
            'Check the pulse and sensation in the foot',
            'Look for a wound over the deformity',
            'Compare with the other leg',
            'Bend the leg to test the range of motion',
          ],
          3,
          'Moving an obviously fractured limb to test range causes pain and can damage vessels, nerves and skin. Look for wounds, check distal circulation and nerves, and splint.',
          ['find.limb-deformity', 'proc.splinting', 'proc.limb-neurovascular-assessment'], [ATLS]),
      ],
      summary: [
        'Look, feel, move, always against the other side, and always the joint above and below.',
        'Point tenderness over bone suggests fracture; a hot joint suggests infection or inflammation.',
        'Active versus passive movement separates the joint from what moves it; never range an obvious fracture.',
      ],
    },

    // 3 ─ neurovascular check
    {
      id: `${ASSESSMENT}.neurovascular-check`,
      title: 'The limb neurovascular check',
      objectives: [
        'Check circulation, sensation and movement beyond an injury and record the findings.',
        'Name the nerve and vessel most at risk with common injuries.',
        'Explain why a pulse can still be present in compartment syndrome.',
        'Know when a limb is threatened and needs urgent senior review.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Why check, and when',
          body: [
            'Bone fragments, swelling, a tight cast and a dislocated joint can all press on the arteries and nerves that run beside bone. [[find.distal-neurovascular-compromise|Distal neurovascular compromise]] can threaten the limb within hours.',
            'Check before and after any [[proc.splinting|splinting]], [[proc.casting|casting]], [[proc.closed-reduction|reduction]] or move, and repeat at intervals. A single normal check is not enough.',
          ],
        },
        {
          title: 'The elements',
          body: [
            'Circulation: pulses beyond the injury, [[proc.capillary-refill-test|capillary refill]], color and temperature compared with the other side.',
            'Sensation: light touch in each named nerve territory, not just "can you feel this?".',
            'Movement: ask for the movement each nerve controls. Pain on passive stretch of the muscles is also recorded.',
            'The [[proc.limb-neurovascular-assessment|limb neurovascular assessment]] page lists the territories and the tests. Write each finding down so the next person can compare.',
          ],
        },
        {
          title: 'Injuries and what they threaten',
          body: [
            'Shoulder dislocation: the axillary nerve (numb patch over the outer upper arm). Elbow fractures in children: the brachial artery and median nerve. Knee dislocation: the popliteal artery, even after the knee goes back. Fibular neck: the peroneal nerve (foot drop). See [[anat.peripheral-nerves|peripheral nerves]].',
            'Pelvic and femoral fractures threaten circulation as a whole through blood loss, which shows in the vital signs, not only in the limb.',
          ],
        },
        {
          title: 'Compartment syndrome: the pulse can mislead',
          body: [
            'In [[cond.compartment-syndrome|compartment syndrome]] rising pressure inside a closed muscle compartment squeezes the small vessels that feed the muscle. Main-artery pressure is higher, so a pulse often persists until late.',
            'The early warnings are pain out of proportion to the injury and [[find.pain-on-passive-stretch|pain on passive stretch]]. Loss of the pulse is a late sign.',
            'If suspected, loosen or split any cast or dressing to the skin and get urgent senior review; [[proc.fasciotomy|fasciotomy]] relieves the pressure.',
          ],
        },
      ],
      activity: {
        id: 'tool.neurovascular-exam-trainer',
        prompt:
          'Work through a synthetic injury in the neurovascular exam trainer. Check every element before you judge the limb, then step time forward after the splint and see which findings change first.',
      },
      checks: [
        check(`${ASSESSMENT}.neurovascular-check`, 1, 'Neurovascular check', 'safety', 2,
          'Six hours after a tibial fracture is put in a cast, the patient has worsening pain despite analgesia and pain when you move the toes. The foot pulse is present. What is the right step?',
          [
            'Reassure him, because a pulse rules out compartment syndrome',
            'Loosen the cast to the skin and get urgent senior review',
            'Elevate the leg as high as possible and recheck tomorrow',
            'Give more analgesia and recheck in four hours',
          ],
          1,
          'Pain out of proportion and pain on passive stretch are early signs of compartment syndrome, and the pulse often stays until late. Releasing the cast and urgent review are needed; delay risks muscle death.',
          ['cond.compartment-syndrome', 'find.pain-on-passive-stretch', 'proc.casting'], [ATLS]),
        check(`${ASSESSMENT}.neurovascular-check`, 2, 'Neurovascular check', 'recall', 2,
          'After a shoulder dislocation, which nerve should you check, and how?',
          [
            'The median nerve, by testing the thumb pinch',
            'The sciatic nerve, by testing ankle movement',
            'The axillary nerve, by testing sensation over the outer upper arm',
            'The facial nerve, by asking the patient to smile',
          ],
          2,
          'The axillary nerve wraps around the neck of the humerus and is stretched by a dislocation; its sensory patch is over the outer upper arm. Check it before and after reduction.',
          ['cond.shoulder-dislocation', 'anat.peripheral-nerves', 'proc.limb-neurovascular-assessment'], [OPENSTAX]),
        check(`${ASSESSMENT}.neurovascular-check`, 3, 'Neurovascular check', 'interpretation', 2,
          'Why must the neurovascular check be repeated after splinting?',
          [
            'Swelling and the splint itself can compress vessels and nerves that were fine before',
            'The first check is never accurate',
            'Splinting always damages the nerves',
            'It is not needed if the first check was normal',
          ],
          0,
          'Swelling increases over hours and a splint, cast or dressing can tighten around it, so a limb that was intact can become threatened. Compare each check with the last.',
          ['proc.splinting', 'find.distal-neurovascular-compromise'], [ATLS]),
      ],
      summary: [
        'Check circulation, sensation and movement in named territories before and after every intervention, and write it down.',
        'Each injury has a nerve and vessel at risk; know them.',
        'In compartment syndrome the pulse often persists; pain out of proportion and pain on passive stretch come first.',
      ],
    },

    // 4 ─ describing a fracture
    {
      id: `${ASSESSMENT}.describing-a-fracture`,
      title: 'Describing a fracture',
      objectives: [
        'Describe a fracture by bone, site, pattern, displacement and skin.',
        'Name the common fracture patterns and the forces that cause them.',
        'Give a one-sentence fracture handover a colleague can picture.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'Why a standard description',
          body: [
            'A clear description lets a colleague picture the injury without the image and decide how urgent it is. It also makes the next radiograph easy to compare.',
            'The order: which bone and side, where on it, what pattern, how displaced, and whether the skin is broken. [[proc.skeletal-radiography|Radiographs]] in two views at right angles are needed to judge displacement.',
          ],
        },
        {
          title: 'Site and pattern',
          body: [
            'Site: proximal, shaft (middle) or distal, and whether the break enters the joint (intra-articular). Joint involvement matters because a step in the joint surface leads to arthritis.',
            'Pattern: transverse (straight across, from a direct blow), oblique (angled), spiral (twisting), comminuted (more than two fragments, high energy), segmental (a separate middle piece), avulsion (a fragment pulled off by a ligament or tendon).',
            'Children: greenstick (one side bends, the other breaks), buckle, and [[cond.growth-plate-injury|growth-plate injuries]] through the [[anat.growth-plate|growth plate]].',
          ],
        },
        {
          title: 'Displacement',
          body: [
            'Describe where the far fragment has gone relative to the near one: translation (sideways shift), angulation (tilt, named by the direction the far end points), rotation and shortening.',
            'Displacement and angulation decide whether a [[proc.closed-reduction|reduction]] is needed. Rotation is easy to miss on a radiograph and is often best seen clinically.',
          ],
        },
        {
          title: 'Skin and soft tissue',
          body: [
            'Closed or [[cond.open-fracture|open]]: any wound near a fracture may connect with it. Open fractures need urgent antibiotics and surgical cleaning per local protocol.',
            'Add the neurovascular status: "distally intact" or what is not.',
            'Example handover: "Closed, displaced, transverse fracture of the left radial shaft, angulated dorsally, distally neurovascularly intact."',
          ],
        },
      ],
      activity: {
        id: 'tool.fracture-description-trainer',
        prompt:
          'Describe five schematic fractures in the fracture description trainer, then compare your handover sentence with the model one. Use explore mode to see how a twisting force changes the line from transverse to spiral.',
      },
      checks: [
        check(`${ASSESSMENT}.describing-a-fracture`, 1, 'Fracture description', 'recall', 1,
          'A skier twists her leg and the tibia breaks with a long line winding around the shaft. What is the pattern?',
          ['Transverse', 'Avulsion', 'Greenstick', 'Spiral'],
          3,
          'A twisting (torsional) force produces a spiral fracture. Transverse breaks come from bending or a direct blow; avulsions are fragments pulled off by a ligament or tendon.',
          ['cond.fracture'], [OPENSTAX]),
        check(`${ASSESSMENT}.describing-a-fracture`, 2, 'Fracture description', 'interpretation', 2,
          'Why does it matter that a fracture line enters a joint?',
          [
            'Intra-articular fractures never heal',
            'A step in the joint surface can lead to later arthritis, so alignment of the surface matters',
            'Joint fractures cannot be seen on radiographs',
            'It does not change management',
          ],
          1,
          'An uneven joint surface wears abnormally and can lead to post-traumatic osteoarthritis, so intra-articular fractures often need the surface restored, sometimes with surgery.',
          ['cond.fracture', 'cond.osteoarthritis', 'anat.articular-cartilage'], [OPENSTAX]),
        check(`${ASSESSMENT}.describing-a-fracture`, 3, 'Fracture description', 'safety', 1,
          'A forearm fracture has a small puncture wound a few centimeters away from it. How should it be treated until assessed?',
          [
            'As a possible open fracture',
            'As a closed fracture, because the wound is not directly over it',
            'As a sprain',
            'As a minor skin injury that needs no further thought',
          ],
          0,
          'Any wound near a fracture may communicate with it. Treating it as open until a clinician excludes this means antibiotics and cleaning are not delayed.',
          ['cond.open-fracture'], [ATLS, 'src.open-fracture-east-2011']),
      ],
      summary: [
        'Bone and side, site, pattern, displacement, skin, then neurovascular status.',
        'Pattern hints at the force: transverse from a blow, spiral from a twist, comminuted from high energy.',
        'Joint involvement and any wound change management.',
      ],
    },

    // 5 ─ imaging rules
    {
      id: `${ASSESSMENT}.imaging-decision-rules`,
      title: 'Decision rules for imaging',
      objectives: [
        'Explain what a clinical decision rule is and why it is used.',
        'Apply the Ottawa ankle and knee rules in outline.',
        'Recognize the patients in whom the rules should not be applied.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'Why rules',
          body: [
            'Most twisted ankles and knees are not broken. Imaging everyone costs time and radiation and finds little. A decision rule picks out, from simple findings, the patients who can safely skip a radiograph.',
            'The rules are built to be highly sensitive: they rarely miss a significant fracture, at the price of still imaging many people who turn out to be uninjured.',
          ],
        },
        {
          title: 'The Ottawa ankle rules',
          body: [
            'An ankle radiograph is needed if there is pain around the malleoli and either bone tenderness along the back edge or tip of either malleolus, or inability to bear weight for four steps both straight after the injury and when examined.',
            'A foot radiograph is needed if there is midfoot pain and either tenderness at the base of the fifth metatarsal or the navicular, or the same inability to bear weight.',
            'Detail and exact sites are on the [[proc.ottawa-rules|Ottawa rules]] page. They help sort [[cond.ankle-fracture|ankle fractures]] from [[cond.sprain|sprains]].',
          ],
        },
        {
          title: 'The Ottawa knee rule',
          body: [
            'A knee radiograph is needed after acute injury if any one applies: age 55 or over, tenderness at the head of the fibula, isolated tenderness of the patella, inability to bend the knee to 90 degrees, or inability to bear weight for four steps straight after the injury and when examined.',
            'A normal radiograph does not exclude a [[cond.knee-ligament-injury|ligament or meniscal injury]]; those are clinical and MRI diagnoses.',
          ],
        },
        {
          title: 'When not to use them',
          body: [
            'The rules assume a reliable examination. Do not rely on them when the person is intoxicated, has a head injury or reduced consciousness, has reduced sensation in the limb, or has other distracting painful injuries.',
            'They were derived in adults; their use in children differs and follows local guidance. Clinical concern can always override a rule.',
            'Separate decision rules exist for imaging the neck after injury; they are taught with [[proc.spinal-motion-restriction|spinal motion restriction]]. The rule supports judgment, it does not replace it.',
          ],
        },
      ],
      checks: [
        check(`${ASSESSMENT}.imaging-decision-rules`, 1, 'Imaging rules', 'decision', 2,
          'An adult twisted his ankle, walked four steps unaided at the scene and in the department, and has tenderness only over the ligament in front of the lateral malleolus. No bone is tender. Under the Ottawa ankle rules, what follows?',
          [
            'An ankle radiograph is required',
            'A CT scan is required',
            'An ankle radiograph is not required by the rule',
            'The rules cannot be used for ankles',
          ],
          2,
          'He has no bone tenderness at the rule sites and can bear weight, so the rule does not call for a radiograph. Tenderness over the ligament fits a sprain.',
          ['proc.ottawa-rules', 'cond.sprain'], [OTTAWA_ANKLE]),
        check(`${ASSESSMENT}.imaging-decision-rules`, 2, 'Imaging rules', 'safety', 2,
          'In which patient should the Ottawa ankle rules not be relied on?',
          [
            'A sober 30-year-old with an isolated ankle injury',
            'A 40-year-old who is intoxicated after a fall down stairs',
            'A 25-year-old athlete who can walk normally',
            'A 50-year-old with tenderness at the base of the fifth metatarsal',
          ],
          1,
          'Intoxication makes the examination unreliable, so the rule cannot safely exclude a fracture. The last patient has a positive finding and needs a foot radiograph by the rule itself.',
          ['proc.ottawa-rules'], [OTTAWA_ANKLE]),
        check(`${ASSESSMENT}.imaging-decision-rules`, 3, 'Imaging rules', 'recall', 1,
          'Which finding alone calls for a knee radiograph under the Ottawa knee rule?',
          [
            'Age 55 or over',
            'Swelling of the knee',
            'Pain on the inside of the knee',
            'A click when the knee bends',
          ],
          0,
          'Age 55 or over is one of the five criteria. Swelling, medial pain and clicking are not criteria in the rule.',
          ['proc.ottawa-rules', 'anat.knee-joint'], [OTTAWA_KNEE]),
      ],
      summary: [
        'Decision rules safely reduce imaging for ankle and knee injuries by relying on bone tenderness and weight bearing.',
        'They need a reliable examination: not with intoxication, head injury, numbness or distracting injuries.',
        'A normal radiograph does not exclude a ligament injury; clinical concern overrides any rule.',
      ],
    },

    // 6 ─ back pain
    {
      id: `${ASSESSMENT}.back-pain-red-flags`,
      title: 'Assessing back pain and its red flags',
      objectives: [
        'Sort back pain into nonspecific, radicular and possibly serious.',
        'List the red flags that suggest fracture, infection, cancer or nerve compression.',
        'Recognize cauda equina syndrome as an emergency.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Most back pain is not dangerous',
          body: [
            '[[find.back-pain|Back pain]] is very common. Most cases are nonspecific: no single structure can be blamed, and most improve over weeks with staying active. See [[cond.low-back-strain|low back strain]] and [[phys.spinal-biomechanics|spinal biomechanics]].',
            'The task is to find the few with a serious cause without imaging everyone.',
          ],
        },
        {
          title: 'Three groups',
          body: [
            'Nonspecific back pain: in the back, varies with movement and posture, no nerve signs.',
            'Radicular pain: a nerve root is irritated, usually by a [[cond.disc-herniation|disc herniation]]. Pain shoots down the leg, often below the knee, sometimes with numbness or weakness in that root.',
            'Possibly serious: red flags present. Assess with the flags in mind, not with a scan alone.',
          ],
        },
        {
          title: 'Red flags and what they point to',
          body: [
            'Fracture: significant trauma, or minor trauma with [[cond.osteoporosis|osteoporosis]], long-term steroid use or older age. See [[cond.spinal-fracture|spinal fractures]].',
            'Cancer: previous cancer, unexplained weight loss, pain at night or at rest. Bone metastases and [[cond.multiple-myeloma|myeloma]] can cause [[cond.pathological-fracture|pathological fractures]].',
            'Infection: fever, injecting drug use, recent infection or immune suppression. Consider [[cond.osteomyelitis|vertebral osteomyelitis]] or an abscess; [[lab.crp|C-reactive protein]] and [[lab.esr|ESR]] are often raised.',
            'Inflammation: younger onset, morning stiffness, improves with exercise: [[cond.ankylosing-spondylitis|ankylosing spondylitis]].',
            'Not the spine at all: [[aortic-dissection|aortic dissection]] or a leaking aneurysm, [[cond.kidney-stones|kidney stones]] and pyelonephritis can present as back pain.',
          ],
        },
        {
          title: 'Cauda equina syndrome',
          body: [
            'Compression of the bundle of nerve roots below the end of the spinal cord. [[cond.cauda-equina-syndrome|Cauda equina syndrome]] can cause numbness in the saddle area, new difficulty passing urine or loss of bladder or bowel control, sexual dysfunction, and leg weakness, often on both sides.',
            'It is a surgical emergency: same-day emergency MRI and spinal surgical review. Ask every patient with back pain about saddle sensation and bladder and bowel function, in plain words.',
            'Progressive leg weakness or a worsening [[proc.neurological-examination|neurological examination]] is also urgent.',
          ],
        },
      ],
      checks: [
        check(`${ASSESSMENT}.back-pain-red-flags`, 1, 'Back pain', 'safety', 2,
          'A 45-year-old with two days of low back pain now has numbness between his legs and has not passed urine since the morning. What is the right course?',
          [
            'Advise rest and review in two weeks',
            'Start physical therapy',
            'Arrange outpatient MRI in six weeks',
            'Treat as possible cauda equina syndrome: emergency MRI and urgent spinal review',
          ],
          3,
          'Saddle numbness and urinary retention are features of cauda equina syndrome, a surgical emergency in which delay risks permanent bladder, bowel and leg dysfunction.',
          ['cond.cauda-equina-syndrome', 'find.back-pain'], [DISC]),
        check(`${ASSESSMENT}.back-pain-red-flags`, 2, 'Back pain', 'interpretation', 2,
          'Which combination of features most suggests an infective cause of back pain?',
          [
            'Pain after lifting that eases on lying down',
            'Fever, injecting drug use and constant pain with spinal tenderness',
            'Pain in both buttocks that is worse after sitting',
            'Stiffness for ten minutes in the morning in a 60-year-old',
          ],
          1,
          'Fever, a route for bacteria into the blood such as injecting drugs, and constant pain point toward vertebral osteomyelitis or an epidural abscess, which need urgent assessment.',
          ['cond.osteomyelitis', 'find.back-pain', 'lab.crp'], ['src.vertebral-osteomyelitis-idsa-2015']),
        check(`${ASSESSMENT}.back-pain-red-flags`, 3, 'Back pain', 'interpretation', 1,
          'Back pain with pain shooting down one leg below the knee most suggests what?',
          [
            'A nerve root irritated, often by a disc herniation',
            'Nonspecific back pain with no nerve involvement',
            'Osteoarthritis of the hip',
            'A rib fracture',
          ],
          0,
          'Pain radiating below the knee in the distribution of a nerve root is radicular pain, most often from a lumbar disc herniation pressing on the root.',
          ['cond.disc-herniation'], [DISC]),
      ],
      summary: [
        'Sort back pain into nonspecific, radicular and red-flag groups.',
        'Red flags point to fracture, cancer, infection, inflammation or a cause outside the spine.',
        'Saddle numbness or new bladder or bowel trouble means possible cauda equina syndrome: emergency.',
      ],
    },
  ],
};

// ─── Course 3: Common bone and joint conditions ─────────────────────────────
const COURSE_COMMON: ModuleCourse = {
  id: COMMON,
  system: 'skeletal',
  title: 'Common bone and joint conditions',
  summary:
    'The bone and joint problems seen every day: wrist and ankle injuries, hip fracture, osteoporosis, osteoarthritis, the inflammatory arthritides, gout and sciatica. Each lesson covers how the condition presents, what must not be missed and the principles of care, and links to the full condition page.',
  audience:
    'Nurses, paramedics, students, junior clinicians and interested general learners. Assumes the foundations and assessment courses or equivalent.',
  level: 'core',
  prerequisites: [FOUNDATIONS, ASSESSMENT],
  sources: [OPENSTAX, OTTAWA_ANKLE, HIP, OSTEOPOROSIS, OA, RA, AXSPA, GOUT, DISC],
  review: 'draft',
  lessons: [
    // 1 ─ wrist and ankle
    {
      id: `${COMMON}.wrist-and-ankle`,
      title: 'Sprains and common fractures of the wrist and ankle',
      objectives: [
        'Distinguish a sprain from a fracture at the ankle using tenderness and weight bearing.',
        'Describe the common distal radius fracture after a fall on an outstretched hand.',
        'Recognize the wrist injury that can be missed on the first radiograph.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Sprain: a ligament injury',
          body: [
            'A [[cond.sprain|sprain]] is a stretched or torn [[anat.ligaments|ligament]]. The common ankle sprain is an inversion injury (the sole turns inward) that injures the ligaments on the outside of the ankle.',
            'It causes swelling, bruising and tenderness over the ligament rather than over bone. Most heal with early protected movement and a gradual return to load; see [[phys.ligament-healing|ligament healing]].',
            'A badly torn ligament can leave the joint unstable ([[find.joint-instability|joint instability]]) and needs follow-up.',
          ],
        },
        {
          title: 'Ankle fractures',
          body: [
            'The [[proc.ottawa-rules|Ottawa ankle rules]] pick out who needs a radiograph: bone tenderness at the back edge or tip of a malleolus, or inability to bear weight.',
            'An [[cond.ankle-fracture|ankle fracture]] can be stable (one malleolus, joint aligned) or unstable (both sides injured, or the talus shifted). Unstable fractures often need [[proc.open-reduction-internal-fixation|surgical fixation]].',
            'A dislocated ankle with a pale or numb foot needs prompt realignment and [[proc.splinting|splinting]] to protect the skin and circulation, by a trained clinician per local protocol.',
          ],
        },
        {
          title: 'The distal radius fracture',
          body: [
            'A fall on an outstretched hand commonly breaks the end of the radius just above the wrist. The [[cond.distal-radius-fracture|distal radius fracture]] often tilts the hand backward, giving a "dinner fork" shape.',
            'In an older adult this is often the first [[cond.osteoporosis|fragility fracture]], and an opportunity to assess bone health.',
            'Check the median nerve (sensation of the thumb, index and middle fingers). Many are treated with [[proc.closed-reduction|reduction]] and a [[proc.casting|cast]]; some need fixation.',
          ],
        },
        {
          title: 'The one that hides',
          body: [
            'A fall on the outstretched hand in a young adult can break the scaphoid, a small wrist bone. Tenderness in the hollow at the base of the thumb is the clue, and the first radiograph can look normal.',
            'Because a missed scaphoid fracture can fail to heal or lose its blood supply ([[cond.avascular-necrosis|avascular necrosis]]), suspected cases are usually immobilized and re-imaged or scanned per local pathway.',
          ],
        },
      ],
      activity: {
        id: 'tool.fracture-description-trainer',
        prompt:
          'In the fracture description trainer, set up a distal fracture of a long bone with backward angulation and describe it as you would for a wrist fracture handover.',
      },
      checks: [
        check(`${COMMON}.wrist-and-ankle`, 1, 'Wrist and ankle', 'interpretation', 1,
          'After an inversion injury, the swelling and tenderness are over the soft tissue in front of the lateral malleolus and she can walk. What is most likely?',
          ['An unstable ankle fracture', 'A distal radius fracture', 'A lateral ankle ligament sprain', 'An Achilles tendon rupture'],
          2,
          'Tenderness over ligament rather than bone, with the ability to bear weight, fits a lateral ankle sprain, and the Ottawa rules would not call for a radiograph.',
          ['cond.sprain', 'proc.ottawa-rules'], [OTTAWA_ANKLE]),
        check(`${COMMON}.wrist-and-ankle`, 2, 'Wrist and ankle', 'safety', 2,
          'A 22-year-old fell on his outstretched hand. He is tender in the hollow at the base of the thumb, but the wrist radiograph is normal. What is the safest approach?',
          [
            'Discharge with no follow-up because the radiograph is normal',
            'Immobilize and arrange repeat imaging or a scan per local pathway, because a scaphoid fracture may be hidden',
            'Massage the wrist to reduce swelling',
            'Treat as a sprain and advise him to return to sport the next day',
          ],
          1,
          'Scaphoid fractures can be invisible at first, and a missed one risks nonunion and avascular necrosis, so suspected cases are protected and re-imaged.',
          ['cond.avascular-necrosis', 'proc.skeletal-radiography'], [OPENSTAX]),
        check(`${COMMON}.wrist-and-ankle`, 3, 'Wrist and ankle', 'decision', 2,
          'A 70-year-old woman has a distal radius fracture after tripping on a curb. Beyond treating the fracture, what should follow?',
          [
            'Assessment for osteoporosis, because this is a fragility fracture',
            'No further action; wrist fractures are common',
            'Routine whole-body imaging for other fractures',
            'Advice to stop walking outdoors',
          ],
          0,
          'A fracture from a fall from standing height in an older adult is a fragility fracture and should lead to a bone health assessment to prevent the next, often a hip.',
          ['cond.distal-radius-fracture', 'cond.osteoporosis', 'proc.bone-density-scan'], [OSTEOPOROSIS]),
      ],
      summary: [
        'Ligament tenderness and weight bearing suggest a sprain; bone tenderness or no weight bearing calls for a radiograph.',
        'A distal radius fracture in an older adult is a fragility fracture: treat the bone health too.',
        'Snuffbox tenderness with a normal radiograph still needs protection and follow-up.',
      ],
    },

    // 2 ─ hip fracture
    {
      id: `${COMMON}.hip-fracture`,
      title: 'Hip fracture in older adults',
      objectives: [
        'Recognize a hip fracture from the history and the position of the leg.',
        'Explain why early surgery, pain relief and attention to delirium matter.',
        'Describe how the type of hip fracture shapes the operation.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'The typical story',
          body: [
            'An older adult falls from standing height and cannot get up or bear weight. The leg is often [[find.shortened-rotated-leg|shortened and externally rotated]], with pain in the groin.',
            'Some can still walk with an undisplaced fracture, so a normal-looking leg does not exclude a [[cond.hip-fracture|hip fracture]]. If the radiograph is normal and suspicion remains, further imaging such as [[proc.musculoskeletal-mri|MRI]] follows local practice.',
            'Ask why they fell: a faint, a stroke, an infection or a medicine can be the cause, and long lies bring [[cond.rhabdomyolysis|muscle breakdown]], pressure injury and hypothermia.',
          ],
        },
        {
          title: 'Two kinds of hip fracture',
          body: [
            'Intracapsular fractures (the femoral neck, inside the joint capsule) can tear the vessels that feed the femoral head, risking [[cond.avascular-necrosis|avascular necrosis]] and nonunion. Displaced ones are often treated by replacing the head ([[proc.joint-replacement|hemiarthroplasty or total hip replacement]]).',
            'Extracapsular fractures (below the capsule, through the trochanters) keep the head blood supply and are usually fixed with a screw or nail ([[proc.open-reduction-internal-fixation|internal fixation]]). See [[anat.hip-joint|the hip joint]].',
          ],
        },
        {
          title: 'Care in the first hours and days',
          body: [
            'Good pain relief from the start; a regional nerve block is often used and reduces the need for opioids. See [[drug.acetaminophen|acetaminophen]] and local analgesia protocols.',
            'Surgery is usually best done early, once the patient is medically optimized; guidelines favor surgery within a day or two of admission. Reversible problems (dehydration, anticoagulation) are corrected without long delay.',
            'Watch for [[find.delirium|delirium]], pressure injury, [[cond.deep-vein-thrombosis|venous thromboembolism]] and chest infection. Early mobilization after surgery helps prevent all of them.',
          ],
        },
        {
          title: 'After the fracture',
          body: [
            'Many people do not regain their former mobility, so rehabilitation and [[proc.physical-therapy|physical therapy]] begin early.',
            'A hip fracture is a fragility fracture: assess for [[cond.osteoporosis|osteoporosis]], consider bone-protecting treatment such as [[drug.bisphosphonates|bisphosphonates]], and review falls risk and [[cond.sarcopenia|muscle loss]].',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.hip-fracture`, 1, 'Hip fracture', 'recall', 1,
          'Which leg position is typical of a displaced hip fracture?',
          [
            'Lengthened and internally rotated',
            'Normal length with the foot pointing straight up',
            'Bent at the knee and locked',
            'Shortened and externally rotated',
          ],
          3,
          'Muscle pull across the broken femoral neck draws the leg up and rotates it outward, giving the shortened, externally rotated leg.',
          ['find.shortened-rotated-leg', 'cond.hip-fracture'], [HIP]),
        check(`${COMMON}.hip-fracture`, 2, 'Hip fracture', 'interpretation', 2,
          'Why is a displaced femoral neck (intracapsular) fracture often treated by replacing the femoral head rather than fixing it?',
          [
            'Intracapsular fractures cannot be seen on radiographs',
            'The fracture can disrupt the blood supply to the head, risking avascular necrosis and nonunion',
            'Screws cannot be used in older adults',
            'Replacement avoids the need for anesthesia',
          ],
          1,
          'The vessels to the femoral head run along the neck inside the capsule and are torn by displacement, so a fixed head may die or fail to unite; replacement avoids this.',
          ['cond.avascular-necrosis', 'proc.joint-replacement', 'anat.hip-joint'], [HIP]),
        check(`${COMMON}.hip-fracture`, 3, 'Hip fracture', 'safety', 2,
          'On the second day after hip fracture surgery, an 86-year-old is newly confused and inattentive. What is the best interpretation?',
          [
            'Probable delirium, which needs a search for a cause such as infection, pain, retention or medicines',
            'Normal aging, needing no action',
            'Dementia, which should be diagnosed now',
            'A reason to stop all mobilization',
          ],
          0,
          'Acute confusion with inattention after hip fracture is delirium until proved otherwise. It is common and has treatable causes, so look for them.',
          ['find.delirium', 'cond.hip-fracture'], [HIP]),
      ],
      summary: [
        'An older adult who cannot bear weight after a fall has a hip fracture until imaging says otherwise.',
        'Intracapsular fractures threaten the femoral head blood supply and are often replaced; extracapsular ones are fixed.',
        'Early pain relief, early surgery, delirium prevention, rehabilitation and bone health care.',
      ],
    },

    // 3 ─ osteoporosis
    {
      id: `${COMMON}.osteoporosis`,
      title: 'Osteoporosis and fragility fractures',
      objectives: [
        'Define osteoporosis and a fragility fracture.',
        'List the main risk factors and how bone density is measured.',
        'Outline the principles of prevention and treatment.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'What it is',
          body: [
            '[[cond.osteoporosis|Osteoporosis]] is low bone mass with damaged bone structure, so bones break with little force. It causes no symptoms until a fracture.',
            'It results from [[phys.bone-remodeling|remodeling]] in which resorption outpaces formation, on top of the peak bone mass reached in early adulthood ([[phys.bone-mass-across-lifespan|bone mass across the lifespan]]).',
            'A fragility fracture is one caused by a fall from standing height or less. The typical sites are the vertebrae, hip, wrist and upper arm.',
          ],
        },
        {
          title: 'Who is at risk',
          body: [
            'Older age, female sex and loss of estrogen at menopause ([[phys.puberty-and-menopause|menopause]]), a previous fragility fracture, a parent with hip fracture, low body weight, smoking and heavy alcohol use.',
            'Secondary causes: long-term glucocorticoids ([[cond.cushing-syndrome|Cushing syndrome]] shows the same effect), [[cond.hyperparathyroidism|hyperparathyroidism]], [[cond.chronic-kidney-disease|chronic kidney disease]], [[cond.rheumatoid-arthritis|rheumatoid arthritis]] and immobility.',
            'Vertebral fractures can be silent: height loss and a new forward curve ([[find.spinal-curvature|abnormal spinal curvature]]) may be the only signs.',
          ],
        },
        {
          title: 'Measuring bone',
          body: [
            'A [[proc.bone-density-scan|bone density scan (DXA)]] measures density at the hip and spine and reports a T-score, the number of standard deviations from a young adult average. A T-score of −2.5 or lower defines osteoporosis.',
            'A fragility fracture of the hip or spine supports the diagnosis whatever the scan shows. Fracture-risk calculators combine density with clinical risk factors.',
            'Blood tests such as [[lab.calcium|calcium]], kidney function and vitamin D look for secondary causes, not for osteoporosis itself.',
          ],
        },
        {
          title: 'Prevention and treatment',
          body: [
            'For everyone: weight-bearing and muscle-strengthening exercise ([[phys.mechanical-loading|mechanical loading]]), adequate dietary calcium and vitamin D ([[drug.calcium-and-vitamin-d-supplements|supplements]] when intake is low), stopping smoking, limiting alcohol and preventing falls.',
            'For those at high fracture risk, medicines reduce fractures. [[drug.bisphosphonates|Bisphosphonates]] slow osteoclasts and are commonly used first; other agents exist and the choice is specialist-guided.',
            'Treatment decisions use guideline thresholds and individual risk; this course does not give doses.',
          ],
        },
      ],
      activity: {
        id: 'tool.bone-remodeling-lab',
        prompt:
          'In the bone remodeling lab, switch estrogen off and raise age, then add glucocorticoid exposure. Watch formation and resorption separate. Then turn the antiresorptive drug on and see which side of the balance it changes.',
      },
      checks: [
        check(`${COMMON}.osteoporosis`, 1, 'Osteoporosis', 'recall', 1,
          'On a DXA scan, which T-score defines osteoporosis?',
          ['+1.0 or higher', 'Between −1.0 and −2.5', '−2.5 or lower', 'Exactly 0'],
          2,
          'A T-score of −2.5 or lower defines osteoporosis. Between −1.0 and −2.5 is low bone mass (osteopenia).',
          ['proc.bone-density-scan', 'cond.osteoporosis'], [OSTEOPOROSIS]),
        check(`${COMMON}.osteoporosis`, 2, 'Osteoporosis', 'interpretation', 2,
          'A 68-year-old has lost 4 cm in height and developed a rounded upper back, but recalls no fracture. What is the likely explanation?',
          [
            'Normal aging that needs no assessment',
            'Disc herniation with sciatica',
            'Ankylosing spondylitis starting late in life',
            'Silent vertebral compression fractures from osteoporosis',
          ],
          3,
          'Vertebral fragility fractures often occur without a fall or remembered injury, showing only as height loss and a forward curve. They count as fragility fractures and warrant assessment.',
          ['cond.osteoporosis', 'cond.spinal-fracture', 'find.spinal-curvature'], [OSTEOPOROSIS]),
        check(`${COMMON}.osteoporosis`, 3, 'Osteoporosis', 'interpretation', 2,
          'How do bisphosphonates reduce fracture risk?',
          [
            'They slow bone resorption by osteoclasts',
            'They dissolve old bone faster',
            'They replace calcium in the diet',
            'They increase estrogen levels',
          ],
          0,
          'Bisphosphonates bind to bone and inhibit osteoclasts, so less bone is removed in each remodeling cycle and density and strength are better preserved.',
          ['drug.bisphosphonates', 'phys.bone-remodeling'], [OSTEOPOROSIS]),
      ],
      summary: [
        'Osteoporosis is weak bone that breaks from a fall from standing height or less; it is silent until a fracture.',
        'DXA T-score of −2.5 or lower, or a hip or spine fragility fracture, makes the diagnosis.',
        'Exercise, calcium and vitamin D, falls prevention, and medicines such as bisphosphonates for those at high risk.',
      ],
    },

    // 4 ─ osteoarthritis
    {
      id: `${COMMON}.osteoarthritis`,
      title: 'Osteoarthritis',
      objectives: [
        'Describe osteoarthritis as a disease of the whole joint, not just "wear and tear".',
        'Recognize its typical pattern and how it differs from inflammatory arthritis.',
        'Outline management from exercise to joint replacement.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'A whole-joint disease',
          body: [
            '[[cond.osteoarthritis|Osteoarthritis]] is the most common arthritis. [[anat.articular-cartilage|Articular cartilage]] thins and breaks down, the bone beneath thickens and forms spurs (osteophytes), and the lining and capsule are affected too.',
            'Cartilage has no blood supply and repairs poorly ([[phys.cartilage-physiology|cartilage repair]]), so damage accumulates. Age, obesity, previous joint injury, joint shape and genes all contribute.',
          ],
        },
        {
          title: 'How it presents',
          body: [
            'Pain on use that eases with rest, short stiffness after rest (usually under half an hour), reduced movement and sometimes creaking. It favors the knees, hips, hands and spine.',
            'In the hands, bony swellings form at the finger joints nearest the nails and the base of the thumb.',
            'The diagnosis is mostly clinical. Radiographs show joint-space narrowing and osteophytes but match symptoms poorly; blood tests are normal and are used only to look for other causes.',
            'A hot, very swollen joint is not typical: think of [[cond.septic-arthritis|infection]] or [[cond.gout|crystals]].',
          ],
        },
        {
          title: 'Management',
          body: [
            'The core is exercise and, where relevant, weight loss. Strengthening and aerobic exercise reduce pain and improve function; [[proc.physical-therapy|physical therapy]] helps people start.',
            'Topical [[drug.nsaids|NSAIDs]] are recommended for knee and hand disease; oral NSAIDs help but carry stomach, kidney and heart risks. [[drug.acetaminophen|Acetaminophen]] gives modest benefit at best.',
            'Joint injections can give short-term relief. When pain and disability remain severe despite these, [[proc.joint-replacement|hip or knee replacement]] is very effective.',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.osteoarthritis`, 1, 'Osteoarthritis', 'interpretation', 1,
          'Which pattern is most typical of knee osteoarthritis?',
          [
            'Morning stiffness lasting three hours',
            'Pain on walking that eases with rest, and brief stiffness after sitting',
            'A suddenly hot, red, swollen knee with fever',
            'Symmetrical swelling of many small hand joints',
          ],
          1,
          'Osteoarthritis pain is mechanical: it builds with use and eases with rest, with short-lived stiffness. Long morning stiffness and many small joints suggest rheumatoid arthritis; a hot joint with fever suggests infection.',
          ['cond.osteoarthritis', 'find.joint-pain'], [OA]),
        check(`${COMMON}.osteoarthritis`, 2, 'Osteoarthritis', 'decision', 2,
          'Which first-line measure is recommended for almost everyone with knee osteoarthritis?',
          ['Opioid analgesia', 'Immediate knee replacement', 'Regular exercise', 'Long-term bed rest'],
          2,
          'Exercise is recommended for nearly everyone with osteoarthritis and improves pain and function. Replacement is for severe disease after other measures; rest worsens stiffness and weakness.',
          ['cond.osteoarthritis', 'proc.physical-therapy'], [OA]),
        check(`${COMMON}.osteoarthritis`, 3, 'Osteoarthritis', 'recall', 2,
          'Why does damaged articular cartilage repair poorly?',
          [
            'It has no blood supply and few cells',
            'It is made mostly of mineral',
            'It is constantly replaced by osteoclasts',
            'It has a dense nerve supply',
          ],
          0,
          'Adult articular cartilage has no blood vessels and sparse cells and is fed by diffusion from joint fluid, so it has little capacity to repair.',
          ['anat.articular-cartilage', 'phys.cartilage-physiology'], [OPENSTAX]),
      ],
      summary: [
        'Osteoarthritis involves the whole joint: cartilage loss, bone change and osteophytes.',
        'Mechanical pain, short stiffness, knees, hips, hands and spine; the diagnosis is mostly clinical.',
        'Exercise and weight loss first, topical then oral NSAIDs, and replacement for severe disease.',
      ],
    },

    // 5 ─ RA and AS
    {
      id: `${COMMON}.ra-and-as`,
      title: 'Rheumatoid arthritis and ankylosing spondylitis',
      objectives: [
        'Recognize the joint pattern of rheumatoid arthritis and of ankylosing spondylitis.',
        'Explain why early disease-modifying treatment matters in rheumatoid arthritis.',
        'Know the extra-articular features and the risks of a stiff spine after injury.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Inflammatory arthritis',
          body: [
            'In inflammatory arthritis the immune system attacks the joint. The clues are [[find.morning-stiffness|morning stiffness]] lasting more than about half an hour, warm soft swelling, fatigue and raised [[lab.crp|C-reactive protein]] or [[lab.esr|ESR]].',
            'Two common forms show two patterns: rheumatoid arthritis in the peripheral joints and ankylosing spondylitis in the spine.',
          ],
        },
        {
          title: 'Rheumatoid arthritis',
          body: [
            '[[cond.rheumatoid-arthritis|Rheumatoid arthritis]] typically affects the small joints of the hands and feet on both sides. The inflamed synovium ([[anat.synovial-joints|synovial lining]]) erodes cartilage and bone, causing deformity if uncontrolled.',
            'It can affect the lungs, eyes, blood vessels and heart, and increases cardiovascular risk. Long-standing disease can make the upper cervical spine unstable, which matters for airway management and neck injuries.',
            'Treatment aims at remission, started early: [[drug.dmards|disease-modifying antirheumatic drugs]], with methotrexate as the usual first choice, adjusted to a target. Short courses of glucocorticoids may bridge the start.',
          ],
        },
        {
          title: 'Ankylosing spondylitis',
          body: [
            '[[cond.ankylosing-spondylitis|Ankylosing spondylitis]] inflames the sacroiliac joints and spine, usually starting before age 45. Inflammatory back pain is worse after rest and at night, and improves with exercise.',
            'Over years the spine can fuse into a rigid column. Associated features include eye inflammation (uveitis), psoriasis and inflammatory bowel disease.',
            'First-line treatment is exercise and [[drug.nsaids|NSAIDs]]; biological agents are used when these are not enough.',
          ],
        },
        {
          title: 'The fused spine after a fall',
          body: [
            'A rigid spine breaks like a long bone, sometimes from minor trauma, and the fracture can be unstable and easy to miss. See [[cond.spinal-fracture|spinal fractures]] and [[cond.spinal-cord-injury|spinal cord injury]].',
            'New neck or back pain after any fall in someone with ankylosing spondylitis needs careful imaging. Support the spine in its usual posture, which may be bent forward, rather than forcing it flat ([[proc.spinal-motion-restriction|spinal motion restriction]]).',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.ra-and-as`, 1, 'Inflammatory arthritis', 'interpretation', 2,
          'A 28-year-old man has two years of low back pain that is worst in the early morning and improves after exercise. What does this suggest?',
          [
            'Mechanical low back strain',
            'Osteoporosis',
            'Disc herniation with sciatica',
            'Inflammatory back pain, as in ankylosing spondylitis',
          ],
          3,
          'Onset before 45, pain worse with rest and better with activity is the pattern of inflammatory back pain. Mechanical pain is the opposite, worse with activity.',
          ['cond.ankylosing-spondylitis', 'find.back-pain'], [AXSPA]),
        check(`${COMMON}.ra-and-as`, 2, 'Inflammatory arthritis', 'decision', 2,
          'Why are disease-modifying drugs started early in rheumatoid arthritis?',
          [
            'They control inflammation and limit irreversible joint erosion and deformity',
            'They give immediate pain relief within an hour',
            'They cure the disease so treatment can stop',
            'They are cheaper than NSAIDs',
          ],
          0,
          'Joint damage starts early and is largely irreversible, so treating to a target of low disease activity with DMARDs from the start preserves function.',
          ['drug.dmards', 'cond.rheumatoid-arthritis'], [RA]),
        check(`${COMMON}.ra-and-as`, 3, 'Inflammatory arthritis', 'safety', 3,
          'A man with long-standing ankylosing spondylitis falls from a chair and has new neck pain. His neck is normally bent forward. What is the safest approach?',
          [
            'Straighten the neck to fit a standard collar and lie him flat',
            'Support the neck in its usual position and arrange careful imaging for a fracture',
            'Reassure him: a fall from a chair cannot fracture the spine',
            'Ask him to move his neck through a full range to test it',
          ],
          1,
          'A fused spine can fracture from minor trauma, and forcing it into a neutral position can displace the fracture and injure the cord. Immobilize it as it is and image it.',
          ['cond.ankylosing-spondylitis', 'cond.spinal-fracture', 'proc.spinal-motion-restriction'], [AXSPA, ATLS]),
      ],
      summary: [
        'Inflammatory arthritis: long morning stiffness, soft swelling, raised inflammatory markers.',
        'Rheumatoid arthritis: symmetrical small joints; treat early with DMARDs to a target.',
        'Ankylosing spondylitis: young inflammatory back pain; a fused spine fractures easily, so immobilize it as it lies.',
      ],
    },

    // 6 ─ gout
    {
      id: `${COMMON}.gout`,
      title: 'Gout',
      objectives: [
        'Explain how urate crystals cause gout and what triggers a flare.',
        'Recognize a typical flare and know why joint aspiration matters.',
        'Distinguish treating a flare from lowering urate long term.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'Crystals in the joint',
          body: [
            '[[cond.gout|Gout]] happens when uric acid in the blood is high for long enough that monosodium urate crystals form in and around joints. When the immune system reacts to them, the result is intense inflammation.',
            'High urate comes from reduced excretion by the kidneys more often than from overproduction. Risks include [[cond.chronic-kidney-disease|chronic kidney disease]], diuretics, alcohol (especially beer), meat and seafood, sugary drinks, obesity and genes. Urate also forms [[cond.kidney-stones|kidney stones]].',
          ],
        },
        {
          title: 'The flare',
          body: [
            'Pain builds over hours to a peak within a day: a hot, red, very tender, swollen joint, often the base of the big toe, the ankle or the knee. Even a bedsheet hurts.',
            'Triggers include alcohol, a large meal, dehydration, surgery or illness, and starting or changing urate-lowering treatment.',
            'Serum urate can be normal during a flare, so a normal result does not exclude gout.',
          ],
        },
        {
          title: 'Confirm, and exclude infection',
          body: [
            '[[proc.joint-aspiration|Joint aspiration]] confirms gout: [[lab.synovial-fluid-analysis|synovial fluid analysis]] shows needle-shaped crystals that are negatively birefringent under polarized light.',
            'It also excludes [[cond.septic-arthritis|septic arthritis]], which can look the same and can coexist. Fever and a hot joint need the fluid sent for Gram stain and culture.',
          ],
        },
        {
          title: 'Treat the flare, then the cause',
          body: [
            'A flare is treated early with anti-inflammatory medicine: [[drug.nsaids|NSAIDs]], colchicine or glucocorticoids, chosen by the person\'s kidney function, stomach and heart risks. Rest, ice and elevation help.',
            '[[drug.urate-lowering-therapy|Urate-lowering therapy]], usually allopurinol first, prevents flares and dissolves crystals over time. It is for people with frequent flares, tophi (chalky deposits) or joint damage, and is adjusted to a target urate level.',
            'Starting it can trigger flares, so anti-inflammatory cover is commonly given at first. Doses follow the label and kidney function; this course does not give them.',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.gout`, 1, 'Gout', 'recall', 1,
          'What does joint fluid show in gout?',
          [
            'Rhomboid, positively birefringent crystals',
            'Gram-positive cocci in clusters',
            'Clear fluid with no cells',
            'Needle-shaped, negatively birefringent crystals',
          ],
          3,
          'Monosodium urate crystals are needle-shaped and negatively birefringent. Rhomboid, positively birefringent crystals are calcium pyrophosphate (pseudogout).',
          ['cond.gout', 'lab.synovial-fluid-analysis'], [GOUT]),
        check(`${COMMON}.gout`, 2, 'Gout', 'interpretation', 2,
          'A man has a typical red, swollen big-toe joint, but his serum urate today is normal. What follows?',
          [
            'Gout is excluded',
            'Gout is still possible: urate can fall during a flare',
            'He must have septic arthritis',
            'He should start allopurinol immediately at a high dose',
          ],
          1,
          'Serum urate is often normal during a flare and does not exclude gout. Joint fluid crystals confirm it; urate is better measured some weeks later.',
          ['cond.gout'], [GOUT]),
        check(`${COMMON}.gout`, 3, 'Gout', 'decision', 2,
          'What is the purpose of urate-lowering therapy such as allopurinol?',
          [
            'To lower urate long term, preventing flares and dissolving crystals',
            'To relieve the pain of an acute flare within hours',
            'To treat septic arthritis',
            'To replace NSAIDs in every flare',
          ],
          0,
          'Urate-lowering therapy treats the cause by keeping urate below the level at which crystals form. Flares themselves are treated with anti-inflammatory medicines.',
          ['drug.urate-lowering-therapy', 'cond.gout'], [GOUT]),
      ],
      summary: [
        'Gout is inflammation from urate crystals; flares are sudden, hot and very painful, often at the big toe.',
        'Aspirate to confirm crystals and exclude infection; a normal urate in a flare does not exclude gout.',
        'Anti-inflammatories treat the flare; urate-lowering therapy to a target prevents the next.',
      ],
    },

    // 7 ─ disc herniation
    {
      id: `${COMMON}.disc-herniation`,
      title: 'Disc herniation and sciatica',
      objectives: [
        'Explain how a herniated disc compresses a nerve root.',
        'Recognize sciatica and the findings of a lumbar radiculopathy.',
        'Outline the usual course, when imaging helps and when it is urgent.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'How a disc herniates',
          body: [
            'Each [[anat.intervertebral-discs|intervertebral disc]] has a tough outer ring (annulus fibrosus) around a gel core (nucleus pulposus). With age and load, the ring can tear and the core bulge or escape backward and to one side.',
            'That is where the nerve roots leave the [[anat.vertebral-column|spinal canal]]. A [[cond.disc-herniation|disc herniation]] presses on and inflames the root. Most lumbar herniations are at the two lowest levels.',
          ],
        },
        {
          title: 'Sciatica',
          body: [
            'Sciatica is pain along the sciatic nerve: from the buttock down the back of the leg, often below the knee and into the foot. Leg pain is often worse than back pain, and coughing or sitting can worsen it.',
            'The root involved decides where numbness, weakness and reflex changes appear. Raising the straight leg stretches the lower roots and reproduces the leg pain.',
            'A [[proc.neurological-examination|neurological examination]] of both legs records power, sensation and reflexes, and asks about saddle sensation and the bladder.',
          ],
        },
        {
          title: 'The usual course',
          body: [
            'Most people improve over weeks without surgery. Staying active within the pain, simple analgesia such as [[drug.nsaids|NSAIDs]] and [[proc.physical-therapy|physical therapy]] are the usual first steps.',
            'Imaging is not needed early unless red flags are present. [[proc.musculoskeletal-mri|MRI]] is used when symptoms persist and procedures are being considered, because disc bulges are common in people without symptoms.',
            'Surgery to remove the herniated part (discectomy) can speed relief of leg pain for persistent, disabling sciatica.',
          ],
        },
        {
          title: 'When it is urgent',
          body: [
            'Saddle numbness, new bladder or bowel dysfunction, or weakness in both legs suggests [[cond.cauda-equina-syndrome|cauda equina syndrome]]: emergency MRI and spinal review.',
            'Severe or progressive weakness, such as a new foot drop, also needs urgent assessment. Revisit the red flags in [[find.back-pain|back pain]].',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.disc-herniation`, 1, 'Disc herniation', 'recall', 1,
          'Which part of the intervertebral disc herniates to press on a nerve root?',
          ['The vertebral end plate', 'The spinal cord', 'The nucleus pulposus', 'The facet joint capsule'],
          2,
          'The gel-like nucleus pulposus escapes through a tear in the annulus fibrosus, usually backward and to one side, where it meets the nerve root.',
          ['anat.intervertebral-discs', 'cond.disc-herniation'], [DISC, OPENSTAX]),
        check(`${COMMON}.disc-herniation`, 2, 'Disc herniation', 'decision', 2,
          'A 38-year-old has had sciatica for one week, with normal power, sensation, saddle sensation and bladder function. What is the usual approach?',
          [
            'Stay active, use simple analgesia and review; most improve over weeks',
            'Immediate MRI and surgery',
            'Strict bed rest for a month',
            'Emergency transfer for cauda equina syndrome',
          ],
          0,
          'Without red flags or significant weakness, sciatica from a disc usually settles, and early imaging rarely changes management.',
          ['cond.disc-herniation', 'proc.physical-therapy'], [DISC]),
        check(`${COMMON}.disc-herniation`, 3, 'Disc herniation', 'safety', 2,
          'A patient with sciatica develops weakness in both legs and new difficulty passing urine. What is needed?',
          [
            'Routine physical therapy referral',
            'A higher dose of the same analgesic',
            'Review in six weeks',
            'Emergency MRI and urgent spinal surgical review',
          ],
          3,
          'Bilateral weakness and bladder dysfunction suggest cauda equina syndrome, a surgical emergency in which delay risks permanent loss of function.',
          ['cond.cauda-equina-syndrome', 'proc.musculoskeletal-mri'], [DISC]),
      ],
      summary: [
        'A herniated nucleus pulposus presses on a lumbar nerve root, causing sciatica below the knee.',
        'Most improve over weeks with activity, analgesia and therapy; MRI is for red flags or persistent symptoms.',
        'Saddle numbness, bladder or bowel change, or bilateral weakness means cauda equina syndrome: emergency.',
      ],
    },
  ],
};

export const PART: ModuleCourse[] = [COURSE_FOUNDATIONS, COURSE_ASSESSMENT, COURSE_COMMON];

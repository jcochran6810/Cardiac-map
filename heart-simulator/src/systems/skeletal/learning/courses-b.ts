import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Skeletal courses B: "Orthopedic emergencies" (core), "Orthopedic diagnostics and treatment" (core) and
 * "The skeleton and the rest of the body" (advanced). Lessons teach from the canonical pages and link to them for
 * detail. No drug doses: medicines are named by class and purpose only.
 * Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const ATLS = 'src.atls-10';
const PELVIS = 'src.pelvic-trauma-wses-2017';
const BLEEDING = 'src.trauma-bleeding-eu-2023';
const CRASH2 = 'src.crash2-2010';
const OPEN_EAST = 'src.open-fracture-east-2011';
const GUSTILO = 'src.open-fracture-gustilo-1976';
const SEPTIC = 'src.septic-arthritis-jama-2007';
const VERT_OM = 'src.vertebral-osteomyelitis-idsa-2015';
const HIP = 'src.hip-fracture-aaos-2022';
const OSTEOPOROSIS = 'src.osteoporosis-bhof-2022';
const OA = 'src.osteoarthritis-acr-2019';
const GOUT = 'src.gout-acr-2020';
const RA = 'src.ra-acr-2021';
const PTH = 'src.hyperparathyroidism-2022';
const VTE = 'src.vte-chest-2021';
const SARCOPENIA = 'src.sarcopenia-ewgsop2-2019';
const DISC = 'src.disc-herniation-nass-2014';
const OTTAWA_ANKLE = 'src.ottawa-ankle-1993';
const OTTAWA_KNEE = 'src.ottawa-knee-1996';
const RHABDO = 'src.rhabdo-2009';

const EMERG = 'skeletal.course.emergencies';
const DXTX = 'skeletal.course.diagnostics-and-treatment';
const INTEG = 'skeletal.course.integration';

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

const L_PELVIS = `${EMERG}.pelvic-fracture-bleeding`;
const L_OPEN = `${EMERG}.open-fracture-amputation`;
const L_FEMUR = `${EMERG}.femoral-shaft-traction`;
const L_DISLOC = `${EMERG}.threatened-limb-dislocation`;
const L_SPINE = `${EMERG}.spinal-fractures`;
const L_INFECT = `${EMERG}.bone-joint-infection`;
const L_FES = `${EMERG}.fat-embolism`;

export const PART: ModuleCourse[] = [
  // ─── Course 4: Orthopedic emergencies ─────────────────────────────────────
  {
    id: EMERG,
    system: 'skeletal',
    title: 'Orthopedic emergencies',
    summary:
      'The bone and joint injuries and infections that threaten life or limb in hours: hidden bleeding, open wounds, limbs without a pulse, unstable spines, infected joints and fat embolism. Each lesson pairs recognition with the first actions and the reasons for them.',
    audience:
      'EMTs, paramedics, nurses, students and junior doctors who assess injured or acutely unwell patients. Assumes the foundations and assessment courses: bone anatomy, look-feel-move and the neurovascular check.',
    level: 'core',
    prerequisites: ['skeletal.course.foundations', 'skeletal.course.assessment'],
    sources: [ATLS, PELVIS, BLEEDING, CRASH2, OPEN_EAST, GUSTILO, SEPTIC, VERT_OM, OPENSTAX],
    review: 'draft',
    lessons: [
      // 1 ─ pelvic fracture
      {
        id: L_PELVIS,
        title: 'Pelvic fracture and hidden bleeding',
        objectives: [
          'Explain why a broken pelvis can bleed enough to cause shock with no blood visible.',
          'Recognize the mechanisms and signs that should make you suspect an unstable pelvic fracture.',
          'Describe how a pelvic binder works, where it goes and why the pelvis should not be repeatedly "sprung".',
          'Outline the hospital options for stopping pelvic bleeding.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Bleeding you cannot see',
            body: [
              'A pedestrian struck by a car has no open wounds, yet their heart rate climbs and their skin turns pale and cold. The blood is going somewhere: into the space behind the abdominal lining around a broken [[anat.pelvis|pelvis]].',
              'The pelvic ring is surrounded by large veins (a venous plexus), branches of the internal iliac arteries and broken cancellous bone, all of which bleed. Most pelvic bleeding is venous or from bone; a smaller share is arterial and may need a different fix.',
              'The space can hold a large volume before it tamponades, especially when the ring is opened and its volume increases. This is why a [[cond.pelvic-fracture|pelvic fracture]] is one of the classic hidden sources of [[cond.hemorrhagic-shock|hemorrhagic shock]].',
            ],
          },
          {
            title: 'Who to suspect',
            body: [
              'High-energy mechanisms: pedestrian struck, motorcycle crash, fall from height, crush or ejection. Older adults with fragile bone can break the ring from lower energy, but those fractures are usually stable.',
              'Clues: pain in the pelvis, groin or lower back; bruising of the perineum or scrotum; blood at the urethral opening; leg-length difference or rotation without an obvious leg fracture; and unexplained shock.',
              'Do not rock or compress the pelvis repeatedly to "test" it. If it moves, you may disturb clots; if it does not, you have not excluded injury. Suspicion from the mechanism and the patient\'s condition is enough to act. Imaging confirms the injury ([[proc.skeletal-radiography|pelvic radiograph]] or CT).',
            ],
          },
          {
            title: 'The pelvic binder',
            body: [
              'A [[dev.pelvic-binder|pelvic binder]] squeezes an opened ring back toward its normal shape. That reduces the volume available to fill with blood, brings bone ends together and helps clots form.',
              'It goes around the greater trochanters (the bony points at the sides of the upper thighs), not around the waist or the iliac crests. Placed too high, it can open the ring further and does little.',
              'Apply it early when an unstable fracture is suspected in a shocked or high-risk patient, following local protocol; tying the knees and ankles together adds a little stability. Record the time it went on.',
              'A binder is a temporary measure. It does not replace blood, surgery or a stop to arterial bleeding.',
            ],
          },
          {
            title: 'Blood, warmth and a definitive stop',
            body: [
              'Shocked patients need blood products, not large volumes of clear fluid, which dilute clotting factors and cool the patient. Many trauma systems run a [[proc.massive-transfusion|massive transfusion]] protocol with balanced blood products.',
              '[[drug.tranexamic-acid|Tranexamic acid]], an antifibrinolytic, reduced death from bleeding in injured adults when given early in the CRASH-2 trial; when and how it is given follows local protocol.',
              'Keep the patient warm: cold, acidosis and [[cond.trauma-induced-coagulopathy|trauma-induced coagulopathy]] feed each other.',
              'Definitive control may involve angioembolization (blocking a bleeding artery from inside), packing the space around the bladder at surgery, or an external frame ([[proc.external-fixation|external fixation]]). Which comes first depends on the patient and the center.',
            ],
          },
        ],
        activity: {
          id: 'tool.body-atlas',
          prompt:
            'Open the skeleton in the body atlas and find the pelvis. Locate the greater trochanters on the femurs and compare their level with the iliac crests: that difference is why a binder placed at the waist does not close the ring.',
        },
        checks: [
          check(L_PELVIS, 1, 'Pelvic fracture', 'decision', 2,
            'A motorcyclist has pelvic pain, a heart rate of 128/min and cool skin, with no external bleeding. Where should a pelvic binder be placed?',
            [
              'Around the waist, at the level of the umbilicus',
              'Around the iliac crests, so it grips the top of the pelvis',
              'Around the greater trochanters at the sides of the upper thighs',
              'Around the mid-thighs, so it does not press on the pelvis itself',
            ],
            2,
            'Centering the binder on the greater trochanters closes an opened ring and reduces pelvic volume. The iliac crests are the tempting answer, but a binder there sits too high and can widen the fracture rather than close it.',
            ['dev.pelvic-binder', 'cond.pelvic-fracture', 'anat.pelvis'], [ATLS, PELVIS]),
          check(L_PELVIS, 2, 'Pelvic fracture', 'safety', 1,
            'Why is repeatedly compressing or rocking the pelvis to "check for instability" discouraged in a suspected pelvic fracture?',
            [
              'It can dislodge clots and worsen bleeding, and a negative test does not exclude injury',
              'It is painful but otherwise harmless, so it is only discouraged for comfort',
              'It damages the binder if one has already been applied',
              'It is only discouraged in children, whose pelvis is more elastic',
            ],
            0,
            'Movement at the fracture can disturb clot and restart bleeding, and the test is not reliable enough to rule injury out, so suspicion from mechanism and shock guides treatment instead. Pain matters, but it is not the main reason.',
            ['cond.pelvic-fracture', 'cond.hemorrhagic-shock'], [ATLS, PELVIS]),
          check(L_PELVIS, 3, 'Pelvic fracture', 'interpretation', 3,
            'A patient with an unstable pelvic fracture remains in shock despite a binder and blood products. What is the best explanation for why a binder alone may not be enough?',
            [
              'Binders only work in fractures of the sacrum',
              'Blood products make pelvic bleeding worse, so they should be stopped',
              'The binder is stopping venous bleeding too well and causing back-pressure',
              'Some bleeding is arterial and needs a definitive stop such as angioembolization or surgical packing',
            ],
            3,
            'A binder reduces pelvic volume and helps venous and bony bleeding clot, but bleeding arteries usually need angioembolization or surgery. Blood products are part of the treatment, not the cause.',
            ['cond.pelvic-fracture', 'proc.massive-transfusion', 'proc.external-fixation'], [PELVIS, BLEEDING, CRASH2]),
        ],
        summary: [
          'A broken pelvis can hide enough bleeding to cause shock; suspect it from the mechanism and the patient\'s condition.',
          'A binder centered on the greater trochanters closes the ring; do not spring the pelvis.',
          'Blood products, early tranexamic acid per protocol, warming and a definitive stop (embolization, packing, fixation) complete the care.',
        ],
      },

      // 2 ─ open fracture and amputation
      {
        id: L_OPEN,
        title: 'Open fractures and traumatic amputation',
        objectives: [
          'Define an open fracture and explain why infection is its central danger.',
          'List the first steps of open-fracture care: bleeding control, wound cover, splinting and early antibiotics.',
          'Describe how to care for a traumatic amputation and the amputated part.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'A wound that reaches the bone',
            body: [
              'An [[cond.open-fracture|open fracture]] is any fracture where a break in the skin communicates with the fracture or its blood clot. The bone may be visible, or the wound may be a small puncture made from inside by a bone spike.',
              'Any wound near a fracture is treated as open until a clinician decides otherwise. A small wound can still let bacteria reach the bone.',
              'The danger is infection of the bone ([[cond.osteomyelitis|osteomyelitis]]), which can prevent healing and threaten the limb. The Gustilo–Anderson grading, developed from a large series of open long-bone fractures, describes wound size, contamination and soft-tissue damage; higher grades carry more risk.',
            ],
          },
          {
            title: 'First steps',
            body: [
              'Stop major bleeding first, with direct pressure and, for life-threatening limb bleeding, a [[dev.tourniquet|tourniquet]] ([[proc.limb-hemorrhage-control|limb hemorrhage control]]).',
              'Remove gross contamination only; do not probe the wound or push protruding bone back in. Photograph the wound if local policy allows, so it is not repeatedly uncovered.',
              'Cover it with a sterile dressing moistened with saline and [[proc.splinting|splint]] the limb, checking circulation, sensation and movement before and after.',
              'Early intravenous antibiotics matter: guidelines recommend giving them as soon as practical after injury, with the choice depending on the wound grade and local protocol. Check tetanus immunization status.',
              'Definitive care is surgical cleaning (debridement) and stabilization, sometimes with [[proc.external-fixation|external fixation]] first and [[proc.open-reduction-internal-fixation|internal fixation]] later.',
            ],
          },
          {
            title: 'Traumatic amputation',
            body: [
              'A [[cond.traumatic-amputation|traumatic amputation]] can bleed catastrophically, although a cleanly cut or torn artery sometimes goes into spasm and bleeds less than expected at first. Do not be reassured by that.',
              'Apply a tourniquet high and tight on the limb above the injury if direct pressure fails or is impractical, and note the time. Treat shock as in any major bleed.',
              'The amputated part: rinse off gross dirt, wrap it in moist sterile gauze, seal it in a plastic bag and place that bag in water with ice. The part must not touch ice directly or be frozen.',
              'Whether reattachment is possible is a specialist decision. Never delay the patient\'s care to search for or prepare the part.',
            ],
          },
          {
            title: 'Common errors',
            body: [
              'Calling a small puncture wound near a fracture "just a graze" and missing an open fracture.',
              'Repeatedly removing the dressing to show each new clinician, which adds contamination.',
              'Delaying antibiotics until the patient reaches the operating room.',
              'Loosening a tourniquet to "check" the bleeding in the field; removal is a hospital decision.',
            ],
          },
        ],
        activity: {
          id: 'tool.fracture-description-trainer',
          prompt:
            'In the fracture description trainer, describe several fractures where the wound is open. Practise saying "open" first in your handover, before the pattern, because it changes the urgency of treatment.',
        },
        checks: [
          check(L_OPEN, 1, 'Open fracture', 'interpretation', 1,
            'A patient has a closed-looking deformed lower leg with a 5 mm puncture wound over the tibia that oozes blood with fat droplets. How should this injury be treated?',
            [
              'As a closed fracture, because the wound is too small to matter',
              'As an open fracture until a clinician decides otherwise',
              'As a skin wound only, to be stitched before the leg is splinted',
              'As a closed fracture unless bone can be seen in the wound',
            ],
            1,
            'Any wound that may communicate with a fracture is managed as open, and fat droplets suggest blood from the marrow. Waiting to see bone is the tempting error: inside-out puncture wounds are often small.',
            ['cond.open-fracture', 'cond.fracture'], [ATLS, GUSTILO]),
          check(L_OPEN, 2, 'Open fracture', 'decision', 2,
            'After bleeding control and splinting of an open tibial fracture, which step most reduces the risk of deep infection while awaiting surgery?',
            [
              'Pushing the protruding bone back under the skin',
              'Irrigating the wound with large volumes in the field',
              'Giving intravenous antibiotics as early as practical, per local protocol',
              'Uncovering the wound for each new clinician so it can be assessed',
            ],
            2,
            'Early antibiotics are central to preventing infection in open fractures. Pushing bone back drags contamination inside, and repeated uncovering adds contamination; definitive cleaning happens at surgery.',
            ['cond.open-fracture', 'drug.antibiotic-classes', 'cond.osteomyelitis'], [OPEN_EAST, ATLS]),
          check(L_OPEN, 3, 'Traumatic amputation', 'safety', 1,
            'How should an amputated finger be transported with the patient?',
            [
              'Wrapped in moist sterile gauze, sealed in a plastic bag, with the bag placed in ice water',
              'Placed directly on ice so it cools as fast as possible',
              'Dry in a cup, so it does not become waterlogged',
              'Immersed directly in saline in an open container',
            ],
            0,
            'Cooling slows tissue damage, but direct contact with ice can freeze and destroy the part, so it is wrapped, bagged and then cooled. Placing it directly on ice is the tempting but harmful choice.',
            ['cond.traumatic-amputation', 'proc.limb-hemorrhage-control'], [ATLS]),
        ],
        summary: [
          'Any wound near a fracture is open until proved otherwise; infection is the main threat.',
          'Control bleeding, cover with a moist sterile dressing, splint, and give antibiotics early per protocol.',
          'For amputation: tourniquet if needed, and wrap, bag and cool the part without direct ice contact.',
        ],
      },

      // 3 ─ femoral shaft fracture
      {
        id: L_FEMUR,
        title: 'Femoral shaft fracture and traction',
        objectives: [
          'Explain why a broken femur causes pain, muscle spasm, shortening and blood loss into the thigh.',
          'Describe what a traction splint does and when it must not be used.',
          'Perform and document a neurovascular check before and after splinting.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'The strongest bone, broken',
            body: [
              'The femur is the longest and strongest bone of the [[anat.bones-of-lower-limb|lower limb]]. Breaking its shaft usually takes high energy, such as a road crash or a fall from height, so look for other injuries too.',
              'Exceptions: a [[cond.pathological-fracture|pathological fracture]] through bone weakened by tumor, or an atypical fracture after long-term [[drug.bisphosphonates|bisphosphonate]] use, can occur with little force.',
              'The thigh muscles are powerful. After a [[cond.femoral-shaft-fracture|femoral shaft fracture]] they spasm and pull the fragments past each other, so the thigh looks short, swollen and deformed ([[find.limb-deformity|limb deformity]]).',
            ],
          },
          {
            title: 'Blood into the thigh',
            body: [
              'The thigh can hold a large volume of blood, commonly taught as a liter or more, before swelling is obvious. A patient with one femoral fracture can develop [[cond.hemorrhagic-shock|shock]]; bilateral fractures or other injuries make it more likely.',
              'Watch the heart rate, skin, mental state and blood pressure, and remember that a normal blood pressure does not exclude significant blood loss.',
              'Later complications include [[cond.fat-embolism-syndrome|fat embolism syndrome]] and [[cond.deep-vein-thrombosis|deep vein thrombosis]]; early fixation reduces some of these risks.',
            ],
          },
          {
            title: 'What traction does',
            body: [
              'A [[proc.traction-splinting|traction splint]] pulls steadily along the leg against a fixed point at the hip. That counters the muscle spasm, brings the fragments toward their normal length and alignment, reduces pain and may reduce bleeding by restoring the thigh\'s shape.',
              'It is for an isolated mid-shaft femoral fracture. Do not use it when there is a suspected [[cond.hip-fracture|hip]] or [[cond.pelvic-fracture|pelvic fracture]], a knee injury, an ankle or lower-leg injury on the same side, or a partial amputation, because traction would pull through or pivot on another injury.',
              'If traction is not appropriate, splint the leg in a position of comfort, often strapped to the other leg, with padding.',
            ],
          },
          {
            title: 'Check, splint, re-check',
            body: [
              'Before splinting, check the pulses at the foot, capillary refill, color, warmth, sensation and movement ([[proc.limb-neurovascular-assessment|neurovascular assessment]]). Record the findings and the time.',
              'Repeat the same checks after the splint is on and whenever the patient is moved. A change after splinting may mean the splint is too tight or the fracture has shifted.',
              'Analgesia comes early, alongside splinting, by the routes local protocol allows ([[drug.inhaled-analgesia|inhaled analgesia]], intravenous opioids such as [[fentanyl]], or a nerve block in hospital).',
            ],
          },
        ],
        activity: {
          id: 'tool.neurovascular-exam-trainer',
          prompt:
            'Run a lower-limb case in the neurovascular exam trainer. Record a full set of findings, apply the splint step, then repeat the check and compare the two sets of findings.',
        },
        checks: [
          check(L_FEMUR, 1, 'Femoral shaft fracture', 'safety', 2,
            'A patient has a deformed mid-thigh and also an obviously deformed ankle on the same leg. Why is a traction splint inappropriate?',
            [
              'Traction splints are only for upper-limb fractures',
              'The traction strap at the ankle would pull through the injured ankle',
              'Traction splints worsen bleeding from every femoral fracture',
              'The splint would hide the thigh so it could not be examined',
            ],
            1,
            'A traction splint anchors at the ankle and pulls along the whole leg, so an ankle or lower-leg injury on the same side is a contraindication. Traction is used for isolated femoral shaft fractures, and it may reduce bleeding rather than worsen it.',
            ['proc.traction-splinting', 'cond.femoral-shaft-fracture', 'cond.ankle-fracture'], [ATLS]),
          check(L_FEMUR, 2, 'Femoral shaft fracture', 'interpretation', 2,
            'A patient with an isolated femoral shaft fracture has a heart rate of 120/min and a blood pressure of 118/76 mmHg. What is the best interpretation?',
            [
              'The pulse is from pain alone; a normal blood pressure excludes significant bleeding',
              'The fracture cannot explain the tachycardia, so look only for a head injury',
              'A rising heart rate with cool skin means the splint should be removed',
              'Significant blood loss into the thigh is possible; a normal blood pressure does not exclude it',
            ],
            3,
            'The thigh can hide a large volume of blood, and blood pressure often holds until late, so tachycardia must be treated as possible bleeding. Pain is a tempting explanation, but assuming it delays recognition of shock.',
            ['cond.femoral-shaft-fracture', 'cond.hemorrhagic-shock'], [ATLS]),
          check(L_FEMUR, 3, 'Femoral shaft fracture', 'decision', 1,
            'After a traction splint is applied, the foot that had a palpable pulse is now pale and pulseless. What should be done first?',
            [
              'Reassess the splint and limb position urgently and call for senior help, since the splint or fracture may be compromising the artery',
              'Leave it, as pulses often disappear after splinting',
              'Increase the traction to straighten the leg further',
              'Elevate the leg as high as possible',
            ],
            0,
            'A new loss of pulse after an intervention is a threatened limb until proved otherwise: check the splint, alignment and straps and escalate. Increasing traction is the tempting reflex, but it may make the cause worse.',
            ['proc.limb-neurovascular-assessment', 'find.distal-neurovascular-compromise', 'proc.traction-splinting'], [ATLS]),
        ],
        summary: [
          'A femoral shaft fracture can hide a large blood loss in the thigh; watch for shock.',
          'Traction splints counter spasm and restore length, but only for an isolated mid-shaft fracture.',
          'Check circulation, sensation and movement before and after every splint, and record the times.',
        ],
      },

      // 4 ─ dislocations with a threatened limb
      {
        id: L_DISLOC,
        title: 'Dislocations with a threatened limb',
        objectives: [
          'Name the nerves and arteries at risk in common dislocations.',
          'Explain why some dislocations need reduction within hours.',
          'Recognize that a palpable pulse does not exclude arterial injury after a knee dislocation.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Why a dislocation is urgent',
            body: [
              'In a [[cond.dislocation|dislocation]] the joint surfaces have lost contact. The displaced bone end stretches or presses on nearby nerves and arteries, and the [[anat.ligaments|ligaments]] and capsule are torn.',
              'The longer a joint stays out, the more the soft tissues swell, the harder reduction becomes and the longer nerves and vessels are compromised.',
              'Assess the limb beyond the joint first and record it: pulses, capillary refill, color, warmth, sensation in named nerve territories and movement ([[proc.limb-neurovascular-assessment|neurovascular assessment]]).',
            ],
          },
          {
            title: 'Joint by joint',
            body: [
              'Shoulder ([[cond.shoulder-dislocation|shoulder dislocation]]): the axillary nerve can be stretched; test sensation over the outer upper arm (the "regimental badge" area).',
              'Elbow: the brachial artery and the median and ulnar nerves are close by.',
              'Hip: a posterior dislocation, often from a knee striking a dashboard, can stretch the sciatic nerve. Delay also threatens the blood supply of the femoral head, raising the risk of [[cond.avascular-necrosis|avascular necrosis]], so reduction is treated as urgent.',
              'Knee: dislocation can tear the popliteal artery behind the knee. Some knee dislocations reduce on their own before arrival, so a straight-looking knee with a history of major instability needs the same vascular assessment.',
              'Ankle fracture-dislocation: the skin over the displaced bone can become white and tight ("tented") and die if the joint is not realigned promptly.',
            ],
          },
          {
            title: 'A pulse is not proof',
            body: [
              'After a knee dislocation the popliteal artery can have an inner-wall tear that still lets some blood through, so a foot pulse may be felt at first and then lost as a clot forms.',
              'Hospitals therefore compare blood pressures at the ankle and the arm (the ankle-brachial index) and use vascular imaging according to local pathways. Serial checks matter more than a single one.',
              'A cold, pale, pulseless limb after any dislocation is an emergency: early reduction by a trained clinician, and urgent senior and vascular help.',
            ],
          },
          {
            title: 'Reduction, then check again',
            body: [
              'Prehospital teams may realign a grossly deformed, pulseless limb with gentle traction where their protocol allows; otherwise splint in the position found and transport.',
              'In hospital, [[proc.closed-reduction|closed reduction]] is done with analgesia or sedation, then the limb is re-checked and imaged ([[proc.skeletal-radiography|radiographs]]) to confirm the joint is in place and to look for fractures.',
              'Document neurovascular findings before and after every manipulation. A deficit that appears after reduction needs urgent senior review.',
            ],
          },
        ],
        activity: {
          id: 'tool.neurovascular-exam-trainer',
          prompt:
            'Choose an upper-limb case in the neurovascular exam trainer. Name the nerve each sensory test checks, then decide whether the limb is intact, at risk or threatened before you open the debrief.',
        },
        checks: [
          check(L_DISLOC, 1, 'Dislocation', 'recall', 1,
            'After an anterior shoulder dislocation, which sensory area should be tested to check the axillary nerve?',
            [
              'The palm at the base of the thumb',
              'The tip of the little finger',
              'The skin over the outer upper arm, over the deltoid muscle',
              'The back of the hand between thumb and index finger',
            ],
            2,
            'The axillary nerve supplies the deltoid and the skin over it, and it is the nerve most often stretched in anterior shoulder dislocation. The other areas test the median, ulnar and radial nerves.',
            ['cond.shoulder-dislocation', 'anat.shoulder-joint', 'anat.peripheral-nerves'], [ATLS, OPENSTAX]),
          check(L_DISLOC, 2, 'Dislocation', 'safety', 3,
            'A knee dislocation reduced itself before arrival. The foot pulses are palpable. What is the safest interpretation?',
            [
              'Arterial injury is excluded by the palpable pulses',
              'Only the nerves need checking because the joint is now in place',
              'No further assessment is needed if the patient can bear weight',
              'An inner-wall arterial tear is still possible; vascular assessment and repeated checks are needed',
            ],
            3,
            'Popliteal artery injury can coexist with palpable pulses at first, so measured blood-pressure comparison, imaging per local pathway and serial examination are used. Treating a pulse as proof is the classic trap.',
            ['cond.dislocation', 'anat.knee-joint', 'find.distal-neurovascular-compromise'], [ATLS]),
          check(L_DISLOC, 3, 'Dislocation', 'decision', 2,
            'Why is a posterior hip dislocation reduced as soon as it safely can be?',
            [
              'Delay increases the risk of losing the blood supply to the femoral head and prolongs pressure on the sciatic nerve',
              'Hip dislocations always cause fatal bleeding within an hour',
              'The hip will heal in the dislocated position if left too long',
              'Imaging cannot be done until the hip is reduced',
            ],
            0,
            'The femoral head\'s blood supply is vulnerable when the joint is out, so delay raises the risk of avascular necrosis, and the sciatic nerve may be stretched. Bleeding is a concern in the associated high-energy trauma, not the main reason for urgency.',
            ['anat.hip-joint', 'cond.avascular-necrosis', 'proc.closed-reduction'], [ATLS]),
        ],
        summary: [
          'Each dislocation has typical nerves and arteries at risk; check and record them before and after reduction.',
          'A palpable pulse does not exclude arterial injury after a knee dislocation.',
          'A cold, pulseless limb or tented skin means reduction cannot wait.',
        ],
      },

      // 5 ─ spinal fractures
      {
        id: L_SPINE,
        title: 'Spinal fractures',
        objectives: [
          'Recognize mechanisms and findings that suggest a spinal fracture.',
          'Explain the purpose of spinal motion restriction and a focused neurological examination.',
          'Describe why CT and MRI answer different questions, and why the whole spine is imaged after one fracture is found.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Bone and cord together',
            body: [
              'The [[anat.vertebral-column|vertebral column]] carries load and protects the [[anat.spinal-cord|spinal cord]]. A [[cond.spinal-fracture|spinal fracture]] matters because of what it can do to the cord and nerve roots, now or if the spine moves.',
              'Mechanisms: falls from height, road crashes, diving, and in older adults or people with [[cond.osteoporosis|osteoporosis]] or [[cond.ankylosing-spondylitis|ankylosing spondylitis]], even a fall from standing.',
              'Fused, stiff spines (as in ankylosing spondylitis) break like a long bone and are often unstable, so a minor-looking fall in such a patient deserves imaging.',
            ],
          },
          {
            title: 'At the scene',
            body: [
              'Look for midline [[find.back-pain|back or neck pain]] or tenderness, a step in the line of the spinous processes, new weakness, numbness or tingling, and a reduced level of consciousness or intoxication that makes the examination unreliable.',
              '[[proc.spinal-motion-restriction|Spinal motion restriction]] means minimizing movement of the spine during assessment and transfer, by manual stabilization, a collar where protocol uses one, and careful handling. Many systems now use selective criteria rather than immobilizing everyone; follow local protocol.',
              'Hypotension with a slow or normal heart rate and warm skin suggests [[cond.neurogenic-shock|neurogenic shock]] from a cord injury, but bleeding must still be excluded first.',
            ],
          },
          {
            title: 'The neurological examination',
            body: [
              'Record power in key muscle groups, sensation by [[anat.dermatomes-and-myotomes|dermatome]] to light touch and pinprick, and the lowest normal level. Repeat it, because a deficit can progress.',
              'Ask about bladder and bowel control and test perianal sensation when indicated; these point to injury of the lowest cord or the cauda equina ([[cond.cauda-equina-syndrome|cauda equina syndrome]]).',
              'High cervical injuries can weaken the diaphragm and intercostal muscles; watch breathing closely.',
            ],
          },
          {
            title: 'Imaging and associated injuries',
            body: [
              'CT is the usual first test for suspected bony spinal injury in significant trauma; MRI shows the cord, discs and ligaments and is used when there is a neurological deficit or a suspected ligament injury ([[proc.musculoskeletal-mri|CT and MRI]]).',
              'One spinal fracture raises the chance of another elsewhere in the spine, so the whole spine is usually imaged.',
              'A lap-belt flexion injury of the lumbar spine (a Chance fracture) is associated with injury to the bowel and other abdominal organs. A heel ([[anat.bones-of-lower-limb|calcaneus]]) fracture from a fall should prompt a look at the lumbar spine.',
              'Ongoing care links to the nervous system pages on [[cond.spinal-cord-injury|spinal cord injury]] and [[cond.autonomic-dysreflexia|autonomic dysreflexia]].',
            ],
          },
        ],
        activity: {
          id: 'tool.dermatome-reflex-lab',
          prompt:
            'In the dermatome and reflex lab, find the dermatomes at the nipple line, the umbilicus and the big toe. Use them to describe a sensory level as you would in a handover after a spinal injury.',
        },
        checks: [
          check(L_SPINE, 1, 'Spinal fractures', 'interpretation', 2,
            'A man in his 70s with long-standing ankylosing spondylitis falls from standing and has new neck pain but no deficit. Why does he need imaging even though the fall was minor?',
            [
              'Ankylosing spondylitis makes all neck pain muscular',
              'A fused, stiff spine can fracture from low energy and the fracture is often unstable',
              'Older adults cannot feel spinal tenderness',
              'Imaging is required for every fall regardless of findings',
            ],
            1,
            'A fused spine behaves like a long rigid bone: it breaks with little force and the fracture can be unstable, so the threshold for imaging is low. "Muscular pain" is the reassuring assumption that misses these fractures.',
            ['cond.ankylosing-spondylitis', 'cond.spinal-fracture', 'anat.vertebral-column'], [ATLS]),
          check(L_SPINE, 2, 'Spinal fractures', 'recall', 2,
            'A patient has a lumbar flexion fracture from a lap belt in a car crash. Which associated injury should be actively sought?',
            [
              'Injury to the bowel or other abdominal organs',
              'A fractured clavicle',
              'A dislocated shoulder',
              'A wrist fracture',
            ],
            0,
            'The lap belt acts as a fulcrum, so flexion-distraction (Chance) fractures are associated with hollow-organ and other abdominal injuries. The limb injuries listed are not specifically linked to this mechanism.',
            ['cond.spinal-fracture', 'find.abdominal-pain'], [ATLS]),
          check(L_SPINE, 3, 'Spinal fractures', 'decision', 3,
            'After a fall, a patient has hypotension, a heart rate of 58/min, warm feet and no leg movement. What should guide the next step?',
            [
              'This must be neurogenic shock, so bleeding can be ignored',
              'This must be bleeding, so the neurological findings can be ignored',
              'Neurogenic shock is likely, but hemorrhage must still be actively excluded and treated if found',
              'The low heart rate means the patient is stable',
            ],
            2,
            'Warm skin and a slow pulse with a cord deficit fit neurogenic shock, but injured patients can have both, and bleeding is the more immediately correctable cause. Accepting one explanation too early is the trap.',
            ['cond.neurogenic-shock', 'cond.hemorrhagic-shock', 'cond.spinal-cord-injury'], [ATLS]),
        ],
        summary: [
          'Suspect a spinal fracture from the mechanism, midline pain and any neurological symptom; fused or osteoporotic spines break from low energy.',
          'Minimize spinal movement per protocol and record a repeatable neurological examination.',
          'CT shows bone, MRI shows cord and ligaments; one fracture means looking at the whole spine.',
        ],
      },

      // 6 ─ septic arthritis and osteomyelitis
      {
        id: L_INFECT,
        title: 'Septic arthritis and osteomyelitis',
        objectives: [
          'Treat a single hot, swollen, painful joint as infected until shown otherwise.',
          'Explain why joint fluid (and, for bone, blood or tissue cultures) should be taken before antibiotics when that does not cause dangerous delay.',
          'Describe how bone becomes infected and which imaging shows it best.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'A joint destroyed in days',
            body: [
              'In [[cond.septic-arthritis|septic arthritis]], bacteria in the joint trigger an intense inflammatory response whose enzymes can damage [[anat.articular-cartilage|articular cartilage]] within days. The infection can also spread to the blood and cause [[cond.sepsis|sepsis]].',
              'Bacteria usually arrive through the blood; less often through a wound, an injection or surgery. Staphylococcus aureus is the most common cause in adults; gonococcal infection is a consideration in sexually active younger adults.',
              'Risk is higher with existing joint disease such as [[cond.rheumatoid-arthritis|rheumatoid arthritis]], a joint replacement, diabetes, injected drug use, older age and immune suppression.',
            ],
          },
          {
            title: 'Recognizing it',
            body: [
              'Typical: one joint, most often the knee, that is hot, swollen ([[find.joint-effusion|effusion]]) and very painful to move. Fever is common but not always present, and blood tests can be only mildly abnormal.',
              'Mimics include [[cond.gout|gout]] and pseudogout. Crystals in the fluid do not exclude infection: both can occur together.',
              'Because no single bedside finding or blood test reliably excludes infection, the answer comes from the joint fluid.',
            ],
          },
          {
            title: 'Aspirate before antibiotics',
            body: [
              '[[proc.joint-aspiration|Joint aspiration]] gives fluid for cell count, Gram stain, culture and crystal microscopy ([[lab.synovial-fluid-analysis|synovial fluid analysis]]). A very high white-cell count raises the likelihood of infection but no cut-off is perfect.',
              'Take joint fluid and [[lab.blood-culture|blood cultures]] before antibiotics when possible, because antibiotics can make cultures negative and leave the cause unknown. In a patient with sepsis or shock, antibiotics are not delayed for the procedure.',
              'Treatment is antibiotics guided by cultures plus removal of pus from the joint (repeated aspiration, arthroscopic washout or open surgery). A prosthetic joint infection is managed with orthopedic specialists.',
            ],
          },
          {
            title: 'Infection of bone',
            body: [
              '[[cond.osteomyelitis|Osteomyelitis]] is infection of bone. It arises from the blood (common in children\'s long bones and in adults\' vertebrae), from nearby infection such as a diabetic foot ulcer, or directly after an [[cond.open-fracture|open fracture]] or surgery.',
              'It can be slow and subtle: bone pain, local tenderness, a sinus draining to the skin, or back pain with fever in vertebral infection.',
              'Plain radiographs may be normal early. MRI ([[proc.musculoskeletal-mri|CT and MRI]]) shows marrow changes sooner. Inflammatory markers such as [[lab.crp|CRP]] and [[lab.esr|ESR]] help follow the response.',
              'For vertebral osteomyelitis in a stable patient, guidelines favor obtaining blood cultures and, if those are negative, a tissue sample before starting antibiotics, so that long treatment is targeted.',
            ],
          },
        ],
        checks: [
          check(L_INFECT, 1, 'Bone and joint infection', 'decision', 2,
            'A 60-year-old with a hot, swollen knee and a temperature of 38.4 °C is otherwise stable. What is the best next step?',
            [
              'Start oral antibiotics and review in a week',
              'Give an anti-inflammatory and diagnose gout clinically',
              'Arrange an outpatient MRI before any other test',
              'Aspirate the joint and take blood cultures, then start antibiotics',
            ],
            3,
            'In a stable patient, joint fluid and blood cultures taken first identify the organism and guide treatment, and antibiotics follow promptly. Treating as gout without fluid risks missing an infection that can destroy cartilage within days.',
            ['cond.septic-arthritis', 'proc.joint-aspiration', 'lab.synovial-fluid-analysis'], [SEPTIC]),
          check(L_INFECT, 2, 'Bone and joint infection', 'interpretation', 3,
            'Fluid from a hot knee shows urate crystals and a high white-cell count. What is the safest conclusion?',
            [
              'Gout is likely, but infection is not excluded until the Gram stain and culture are known',
              'The crystals prove gout and exclude infection',
              'The high white-cell count proves infection and the crystals are an artifact',
              'The sample is invalid and should be discarded',
            ],
            0,
            'Crystals and infection can coexist, and both cause high joint-fluid white-cell counts, so culture decides. Assuming crystals exclude infection is the tempting error.',
            ['cond.gout', 'cond.septic-arthritis', 'lab.synovial-fluid-analysis'], [SEPTIC, GOUT]),
          check(L_INFECT, 3, 'Bone and joint infection', 'recall', 1,
            'Which imaging test usually shows osteomyelitis earliest?',
            [
              'Plain radiograph',
              'Bone density scan (DXA)',
              'MRI',
              'Chest radiograph',
            ],
            2,
            'MRI shows marrow swelling and soft-tissue changes early, while plain radiographs may stay normal for some time. A DXA scan measures bone density and does not look for infection.',
            ['cond.osteomyelitis', 'proc.musculoskeletal-mri', 'proc.skeletal-radiography'], [VERT_OM]),
        ],
        summary: [
          'A single hot, swollen joint is septic arthritis until joint fluid says otherwise.',
          'Take joint fluid and blood cultures before antibiotics when it is safe; never delay antibiotics in sepsis.',
          'Osteomyelitis may be subtle; MRI and cultures (blood or bone) guide long, targeted treatment.',
        ],
      },

      // 7 ─ fat embolism syndrome
      {
        id: L_FES,
        title: 'Fat embolism syndrome',
        objectives: [
          'Describe the typical timing and triad of fat embolism syndrome after a long-bone or pelvic fracture.',
          'Distinguish it from other causes of breathlessness and confusion after injury.',
          'Explain why care is supportive and why early fracture stabilization matters.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'A deterioration after the injury',
            body: [
              'A young adult with a [[cond.femoral-shaft-fracture|femoral shaft fracture]] seems well on arrival. A day or two later they become breathless, confused and have a fine rash. This pattern is [[cond.fat-embolism-syndrome|fat embolism syndrome]].',
              'Fat droplets from the marrow of broken long bones or the [[anat.pelvis|pelvis]] enter the veins. Small amounts of embolized fat are common after such fractures; the syndrome occurs in a minority.',
              'It usually appears about 24–72 hours after injury, but can follow orthopedic surgery that pressurizes the marrow cavity, such as reaming or cemented joint replacement.',
            ],
          },
          {
            title: 'The triad',
            body: [
              'Lungs: [[find.hypoxemia|low oxygen]], breathlessness and fast breathing; severe cases resemble [[cond.ards|acute respiratory distress syndrome]].',
              'Brain: confusion, agitation, drowsiness or focal signs, often out of proportion to the low oxygen ([[find.delirium|delirium]]).',
              'Skin: tiny pinpoint bleeds (petechiae) over the upper chest, armpits, neck and the conjunctivae, often appearing last and fading quickly.',
              'Not every patient has all three. Diagnosis is clinical and by exclusion; several criteria sets exist and none is a perfect test.',
            ],
          },
          {
            title: 'What else it could be',
            body: [
              '[[pulmonary-embolism|Pulmonary embolism]] from a leg clot, [[cond.pneumonia|pneumonia]] or aspiration, fluid overload, a missed chest injury, sepsis and a delayed head injury can all look similar.',
              'Bleeding and pain-relief side effects can also cause confusion. Check blood glucose and medicines before attributing it to fat embolism.',
              'Imaging and blood tests are used mainly to find or exclude these alternatives; there is no single confirming blood test.',
            ],
          },
          {
            title: 'Care and prevention',
            body: [
              'Treatment is supportive: oxygen ([[drug.oxygen|oxygen therapy]]), and ventilatory support when needed; fluids and circulatory support; and close neurological observation. Most patients recover with good supportive care, though severe cases can be fatal.',
              'Early stabilization of long-bone fractures (splinting at the scene, then early fixation when the patient is fit) is associated with fewer cases.',
              'For nurses on an orthopedic ward: new confusion or falling oxygen saturation in the days after a long-bone fracture is a reason to escalate, not to reassure.',
            ],
          },
        ],
        checks: [
          check(L_FES, 1, 'Fat embolism', 'recall', 1,
            'Which combination forms the classic triad of fat embolism syndrome?',
            [
              'Chest pain, fever and joint swelling',
              'Respiratory distress, altered mental state and a petechial rash',
              'Hypotension, bradycardia and warm skin',
              'Abdominal pain, jaundice and dark urine',
            ],
            1,
            'Lung, brain and skin involvement make up the triad, usually 24–72 hours after a long-bone or pelvic fracture. Hypotension with bradycardia and warm skin describes neurogenic shock instead.',
            ['cond.fat-embolism-syndrome', 'find.hypoxemia', 'find.delirium'], [ATLS]),
          check(L_FES, 2, 'Fat embolism', 'interpretation', 2,
            'Two days after a tibial and femoral fracture, a patient becomes breathless with falling oxygen saturation. Why is fat embolism not assumed straight away?',
            [
              'Fat embolism never happens after lower-limb fractures',
              'Fat embolism can be confirmed only at autopsy',
              'Fat embolism always starts within the first hour',
              'Pulmonary embolism, pneumonia and fluid overload look similar and change management',
            ],
            3,
            'Fat embolism is a diagnosis of exclusion, and its mimics, especially pulmonary embolism from a clot, need different treatment. The timing fits fat embolism, which is why it is tempting to stop looking.',
            ['cond.fat-embolism-syndrome', 'pulmonary-embolism', 'cond.deep-vein-thrombosis'], [ATLS]),
          check(L_FES, 3, 'Fat embolism', 'decision', 2,
            'What is the main treatment for fat embolism syndrome?',
            [
              'Supportive care: oxygen, ventilatory and circulatory support, and close observation',
              'A specific antidote that dissolves fat droplets',
              'Routine high-dose anticoagulation',
              'Removing the fracture fixation',
            ],
            0,
            'No specific treatment reverses fat embolism; care supports the lungs, circulation and brain while it resolves. Early fracture stabilization is associated with prevention rather than being a treatment to undo.',
            ['cond.fat-embolism-syndrome', 'drug.oxygen', 'proc.open-reduction-internal-fixation'], [ATLS]),
        ],
        summary: [
          'Fat embolism syndrome usually appears 24–72 hours after a long-bone or pelvic fracture.',
          'Look for breathlessness, confusion and a petechial rash; exclude pulmonary embolism and other mimics.',
          'Care is supportive; early fracture stabilization is associated with prevention.',
        ],
      },
    ],
  },

  // ─── Course 5: Orthopedic diagnostics and treatment ───────────────────────
  {
    id: DXTX,
    system: 'skeletal',
    title: 'Orthopedic diagnostics and treatment',
    summary:
      'How bone and joint problems are imaged, immobilized, realigned, fixed and treated with medicines, and what each choice can go wrong. The focus is on why a test or treatment is chosen and what to watch for afterwards.',
    audience:
      'Nursing and medical students, paramedics, emergency nurses and junior doctors. Assumes the foundations and assessment courses; procedures are described for understanding, not as a substitute for supervised training.',
    level: 'core',
    prerequisites: ['skeletal.course.foundations', 'skeletal.course.assessment'],
    sources: [ATLS, OPENSTAX, OTTAWA_ANKLE, OTTAWA_KNEE, SEPTIC, OPEN_EAST, OA, OSTEOPOROSIS, HIP, GOUT, RA],
    review: 'draft',
    lessons: [
      // 1 ─ imaging
      {
        id: `${DXTX}.imaging`,
        title: 'Radiographs, CT and MRI of bones and joints',
        objectives: [
          'Explain the rules for a useful radiograph series: two views and the joints above and below.',
          'Choose between radiograph, CT, MRI and ultrasound for common questions.',
          'Recognize fractures that are often missed on first radiographs.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'The radiograph: still the first test',
            body: [
              '[[proc.skeletal-radiography|Radiographs]] (X-rays) show bone well because calcium absorbs X-rays. They are quick, cheap and widely available, and are the first test for most suspected limb fractures.',
              'Rule of two: at least two views at right angles, because a displaced fracture can look aligned on one view. Include the joint above and below a long-bone fracture, because force travels along the limb.',
              'Soft tissue cannot be judged well, but indirect signs help, such as fluid in the elbow joint lifting a fat pad.',
              'Decision rules such as the [[proc.ottawa-rules|Ottawa ankle and knee rules]] help decide who needs a radiograph after a low-energy injury.',
            ],
          },
          {
            title: 'Easy to miss',
            body: [
              'Scaphoid fractures of the wrist and some [[cond.hip-fracture|hip fractures]] in older adults may not show on the first radiograph. If symptoms point to a fracture, the patient is treated as having one and is re-imaged or has MRI or CT.',
              'In children, injuries through the [[anat.growth-plate|growth plate]] can look subtle ([[cond.growth-plate-injury|growth-plate injury]]).',
              '[[cond.stress-fracture|Stress fractures]] are often invisible at first and appear later as new bone forms.',
              'A normal radiograph does not exclude a fracture. Persisting [[find.bony-point-tenderness|bony point tenderness]] or [[find.inability-to-bear-weight|inability to bear weight]] deserves follow-up.',
            ],
          },
          {
            title: 'CT and MRI answer different questions',
            body: [
              'CT ([[proc.musculoskeletal-mri|CT and MRI]]) shows bone in fine detail and in three dimensions. It is used for complex fractures into joints, the [[cond.pelvic-fracture|pelvis]] and the [[cond.spinal-fracture|spine]], and for planning surgery. It uses more radiation than a plain radiograph.',
              'MRI shows soft tissue and bone marrow: ligaments, menisci, cartilage, the spinal cord, discs, bone bruising, hidden fractures, infection and tumors. It takes longer, needs the patient to lie still and has safety screening for metal implants and devices.',
              '[[proc.musculoskeletal-ultrasound|Ultrasound]] shows joint fluid, tendons and soft tissues and guides needles, without radiation.',
              'Bone density ([[proc.bone-density-scan|DXA]]) is a different question again: it measures how much mineral bone holds, not whether it is broken.',
            ],
          },
          {
            title: 'Describing what you see',
            body: [
              'A clear report names the bone and side, the site, the pattern, displacement and angulation, whether it enters a joint, and whether the skin is broken ([[cond.fracture|fracture principles]]).',
              'Comparison with the uninjured side or with earlier images helps, particularly in children.',
            ],
          },
        ],
        activity: {
          id: 'tool.fracture-description-trainer',
          prompt:
            'In explore mode, set a displaced oblique shaft fracture and view it in one plane only. Note how alignment can look acceptable, then imagine the second view: this is why two views at right angles are required.',
        },
        checks: [
          check(`${DXTX}.imaging`, 1, 'Imaging', 'recall', 1,
            'Why is a single radiograph view not enough for a suspected limb fracture?',
            [
              'One view uses too much radiation to repeat',
              'A displaced fracture can look aligned, or be invisible, on one view',
              'Radiographs cannot show bone, only soft tissue',
              'A second view is needed only in children',
            ],
            1,
            'Displacement and some fracture lines only show in a second view at right angles. The other options are wrong: radiographs show bone well, and the rule applies at all ages.',
            ['proc.skeletal-radiography', 'cond.fracture'], [ATLS]),
          check(`${DXTX}.imaging`, 2, 'Imaging', 'decision', 2,
            'An 82-year-old cannot bear weight after a fall and has groin pain, but the hip radiograph is reported as normal. What is the best next step?',
            [
              'Discharge, since the radiograph excludes a fracture',
              'Arrange a bone density scan to look for the fracture',
              'Treat as a possible occult hip fracture and arrange MRI or CT',
              'Repeat the same radiograph immediately from the same angle',
            ],
            2,
            'Some hip fractures are not visible on initial radiographs; MRI (or CT if MRI is unavailable) is used when suspicion persists. DXA measures bone density and does not look for fractures.',
            ['cond.hip-fracture', 'proc.musculoskeletal-mri', 'find.inability-to-bear-weight'], [HIP]),
          check(`${DXTX}.imaging`, 3, 'Imaging', 'interpretation', 2,
            'Which question is MRI better suited to answer than CT?',
            [
              'Is there a torn knee ligament or a bone bruise?',
              'How many fragments does a complex pelvic fracture have?',
              'Is there a fracture line through the tibial plateau, for surgical planning?',
              'Is there a fracture of the cervical spine in major trauma, as the first test?',
            ],
            0,
            'MRI shows ligaments, cartilage and marrow; CT is the stronger tool for fine bony detail and for rapid first imaging of the spine in major trauma.',
            ['proc.musculoskeletal-mri', 'cond.knee-ligament-injury', 'anat.ligaments'], [ATLS, OTTAWA_KNEE]),
        ],
        summary: [
          'Radiographs first, in two views, with the joints above and below.',
          'A normal radiograph does not exclude scaphoid, hip, stress or growth-plate fractures.',
          'CT for bony detail; MRI for soft tissue and marrow; ultrasound for fluid and tendons; DXA for density.',
        ],
      },

      // 2 ─ splinting and casting
      {
        id: `${DXTX}.splinting-casting`,
        title: 'Splinting and casting',
        objectives: [
          'State the principles of a good splint: immobilize the joints above and below, pad, and check before and after.',
          'Explain why a splint or half-cast is often used before a full cast.',
          'Teach a patient the warning signs of a cast that is too tight.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Why immobilize',
            body: [
              'Holding a fracture still reduces pain, limits further damage to vessels, nerves and skin, reduces bleeding and lets healing begin ([[phys.fracture-healing|fracture healing]]).',
              '[[proc.splinting|Splinting]] in the field: immobilize the joint above and below a shaft fracture, or the bones above and below a joint injury. Pad bony points and hollows.',
              'Splint in the position found unless the limb is pulseless or the position makes transport impossible; gentle realignment is then done only where protocol allows.',
            ],
          },
          {
            title: 'Splint first, cast later',
            body: [
              'Injured limbs swell most over the first day or two. A rigid circumferential cast cannot expand, so many fractures are first held in a splint or half-cast (backslab) that allows swelling.',
              'A full [[proc.casting|cast]] may follow once swelling settles, or after [[proc.closed-reduction|closed reduction]] when it holds alignment.',
              'Casts are made of plaster or fiberglass over padding. Plaster gives off heat as it sets; it should not be covered or set on a pillow that traps heat.',
            ],
          },
          {
            title: 'Watch for trouble',
            body: [
              'Pain that is increasing, out of proportion, or worse on passive stretch of the fingers or toes ([[find.pain-on-passive-stretch|pain on passive stretch]]) can mean [[cond.compartment-syndrome|compartment syndrome]]. Split the cast and padding down to skin per protocol and escalate urgently.',
              'Numbness, tingling, pale or blue digits and slow capillary refill point to [[find.distal-neurovascular-compromise|neurovascular compromise]].',
              'A burning spot under the cast can be a pressure sore starting ([[cond.pressure-injury|pressure injury]]).',
              'Leg casts and immobility raise the risk of [[cond.deep-vein-thrombosis|deep vein thrombosis]]; whether preventive treatment is used depends on individual risk and local policy.',
            ],
          },
          {
            title: 'Patient instructions',
            body: [
              'Elevate the limb above heart level for the first days and move the fingers or toes often.',
              'Keep the cast dry and do not push objects inside it to scratch.',
              'Return urgently for worsening pain, numbness, color change, a cast that feels too tight, a bad smell or discharge, or calf pain and breathlessness.',
            ],
          },
        ],
        activity: {
          id: 'tool.neurovascular-exam-trainer',
          prompt:
            'Choose a case with a cast in the neurovascular exam trainer and use the time step. Watch how the findings change and decide at which point the limb moves from "at risk" to "threatened".',
        },
        checks: [
          check(`${DXTX}.splinting-casting`, 1, 'Splinting and casting', 'recall', 1,
            'Why is a fresh fracture often held in a splint or backslab rather than a full circumferential cast?',
            [
              'Full casts are too heavy for the first week',
              'Splints heal fractures faster',
              'Backslabs are easier to remove for daily washing',
              'The limb will swell, and a splint allows for that swelling',
            ],
            3,
            'Swelling peaks over the first day or two; a rigid circumferential cast cannot expand and can compress the limb. Speed of healing is not the reason.',
            ['proc.casting', 'proc.splinting', 'cond.compartment-syndrome'], [ATLS]),
          check(`${DXTX}.splinting-casting`, 2, 'Splinting and casting', 'safety', 2,
            'A patient in a forearm cast has increasing pain that is worse when the fingers are passively straightened. What should happen?',
            [
              'Raise the arm, give more analgesia and review in the morning',
              'Split the cast and padding per protocol and seek urgent senior review for possible compartment syndrome',
              'Reassure the patient that pain is normal after casting',
              'Remove the cast and send the patient home without one',
            ],
            1,
            'Pain out of proportion and pain on passive stretch are early warnings of compartment syndrome; releasing the cast and urgent review are needed. Analgesia alone can hide progression.',
            ['cond.compartment-syndrome', 'find.pain-on-passive-stretch', 'proc.casting'], [ATLS]),
          check(`${DXTX}.splinting-casting`, 3, 'Splinting and casting', 'decision', 1,
            'Which joints should a splint for a mid-shaft tibial fracture immobilize?',
            [
              'Only the ankle',
              'Only the knee',
              'Both the knee and the ankle',
              'The hip and the knee',
            ],
            2,
            'A shaft fracture is controlled by immobilizing the joint above and the joint below, here the knee and ankle. Immobilizing only one leaves the fragments free to move.',
            ['proc.splinting', 'anat.bones-of-lower-limb'], [ATLS]),
        ],
        summary: [
          'Immobilize the joint above and below, pad well, and check circulation and nerves before and after.',
          'Swelling is why fresh fractures are often splinted before casting.',
          'Increasing pain or pain on passive stretch under a cast is compartment syndrome until proved otherwise.',
        ],
      },

      // 3 ─ reduction and procedural analgesia
      {
        id: `${DXTX}.reduction-analgesia`,
        title: 'Reduction and procedural analgesia',
        objectives: [
          'Explain what closed reduction aims to achieve and why it can be urgent.',
          'Compare the main ways of providing analgesia or sedation for a reduction.',
          'List the checks needed after every reduction.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'What reduction does',
            body: [
              '[[proc.closed-reduction|Closed reduction]] realigns a fracture or relocates a [[cond.dislocation|dislocation]] without opening the skin, usually by traction along the limb, reversing the deforming force, then holding the position with a splint or cast.',
              'It relieves pain, takes pressure off skin, nerves and vessels, and restores alignment for healing. When the limb is pulseless or the skin is tented, it is urgent.',
              'Some injuries cannot be held by closed means and need [[proc.open-reduction-internal-fixation|surgery]].',
            ],
          },
          {
            title: 'Making it bearable',
            body: [
              'Muscle spasm resists reduction, so good analgesia and muscle relaxation make it easier and safer as well as kinder.',
              'Local and regional anesthesia: injection into the fracture hematoma (a hematoma block, used for some wrist fractures), or a regional nerve block, such as a fascia iliaca block for a [[cond.hip-fracture|hip fracture]] in hospital.',
              '[[drug.inhaled-analgesia|Inhaled analgesia]] can bridge short procedures where available.',
              'Procedural sedation uses drugs such as [[ketamine]] or [[propofol]], given by trained clinicians with airway skills, monitoring and capnography ([[proc.capnography|capnography]]). Doses and drug choice follow local protocol.',
            ],
          },
          {
            title: 'Safety during sedation',
            body: [
              'Sedation can depress breathing and blood pressure. One person gives sedation and watches the patient; another does the reduction.',
              'Fasting status, airway assessment, other illnesses and the patient\'s consent are considered before starting.',
              'Equipment for airway support ([[dev.bag-valve-mask|bag-valve-mask]], suction, oxygen) is ready before the first dose.',
            ],
          },
          {
            title: 'After the reduction',
            body: [
              'Repeat the neurovascular examination ([[proc.limb-neurovascular-assessment|neurovascular assessment]]) and compare it with the findings before.',
              'Image the joint or fracture again to confirm position and look for fractures missed or caused by the reduction.',
              'Monitor until the patient has recovered from sedation, then give splint or cast care advice and follow-up.',
            ],
          },
        ],
        checks: [
          check(`${DXTX}.reduction-analgesia`, 1, 'Reduction', 'safety', 2,
            'During procedural sedation for a shoulder reduction, why should one clinician be dedicated to watching the patient?',
            [
              'Sedation can depress breathing and circulation, which must be spotted and treated at once',
              'Shoulder reductions require four hands',
              'It shortens the procedure',
              'Sedation drugs must be given continuously by hand',
            ],
            0,
            'Respiratory depression and hypotension are the main sedation risks; a dedicated observer with monitoring and capnography catches them early. Speed and manpower for the reduction are not the reason.',
            ['proc.closed-reduction', 'proc.capnography', 'cond.shoulder-dislocation'], [ATLS]),
          check(`${DXTX}.reduction-analgesia`, 2, 'Reduction', 'decision', 2,
            'After a successful reduction of an ankle fracture-dislocation, what must happen next?',
            [
              'Discharge once the pain has settled',
              'Apply a full cast immediately and avoid further imaging',
              'Wait 48 hours before any examination',
              'Repeat the neurovascular check and image the ankle again',
            ],
            3,
            'Reduction can trap a nerve or vessel or displace fragments, so neurovascular findings are compared with the pre-reduction check and position is confirmed by imaging.',
            ['proc.closed-reduction', 'proc.limb-neurovascular-assessment', 'cond.ankle-fracture'], [ATLS]),
          check(`${DXTX}.reduction-analgesia`, 3, 'Reduction', 'recall', 1,
            'Why does good analgesia make a reduction more likely to succeed, not just more comfortable?',
            [
              'It shortens the bone',
              'It relaxes the muscle spasm that holds the fragments out of place',
              'It increases the blood supply to the fracture',
              'It hardens the fracture hematoma',
            ],
            1,
            'Painful muscle spasm pulls fragments past each other and resists traction; relieving pain and spasm lets the bone be realigned with less force.',
            ['proc.closed-reduction', 'drug.inhaled-analgesia'], [ATLS]),
        ],
        summary: [
          'Closed reduction realigns bone or joint to relieve pain and free nerves, vessels and skin.',
          'Options range from hematoma and nerve blocks to procedural sedation with monitoring by a trained team.',
          'Always re-check nerves and circulation and re-image after a reduction.',
        ],
      },

      // 4 ─ internal and external fixation
      {
        id: `${DXTX}.fixation`,
        title: 'Internal and external fixation',
        objectives: [
          'Explain why some fractures need surgery instead of a cast.',
          'Compare plates and screws, intramedullary nails and external fixators.',
          'Recognize the main complications of fixation and how pin sites and wounds are watched.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'When a cast is not enough',
            body: [
              'Surgery is considered when a fracture cannot be held in good position without it, enters a joint and leaves a step in the surface, is open, involves several fractures in one patient, or when early movement matters, as in a [[cond.hip-fracture|hip fracture]] in an older adult.',
              'The aims: restore alignment (and the joint surface exactly), hold it while the bone heals, and allow early movement and weight bearing.',
              'Healing still depends on biology: blood supply, the soft tissues, nutrition and smoking all matter ([[phys.fracture-healing|fracture healing]]).',
            ],
          },
          {
            title: 'Inside the body',
            body: [
              '[[proc.open-reduction-internal-fixation|Open reduction and internal fixation]] exposes the fracture, realigns it under direct vision and holds it with plates and screws. It is used for many joint fractures where the surface must be smooth.',
              'An intramedullary nail is a rod passed down the hollow center of a long bone such as the femur or tibia. It is the common treatment for a [[cond.femoral-shaft-fracture|femoral shaft fracture]] and lets many patients bear weight early.',
              'Hip fractures are fixed with screws or a sliding hip screw, or the femoral head is replaced, depending on the fracture type and the patient ([[proc.joint-replacement|joint replacement]]).',
            ],
          },
          {
            title: 'Outside the body',
            body: [
              '[[proc.external-fixation|External fixation]] uses pins or wires through the skin into the bone, joined by bars outside the limb.',
              'It is used for temporary control: in [[cond.open-fracture|open fractures]] with badly damaged soft tissue, in an unstable [[cond.pelvic-fracture|pelvic fracture]], and in a severely injured patient who is not yet fit for long surgery ("damage control"). Definitive fixation can follow once the patient and tissues recover.',
              'Pin sites need regular inspection and cleaning per local protocol; redness, discharge, pain or a loosening pin can mean infection.',
            ],
          },
          {
            title: 'Complications to know',
            body: [
              'Infection of the wound or the bone ([[cond.osteomyelitis|osteomyelitis]]), which can require removal of the metalwork.',
              'Failure to heal (non-union), healing in a poor position (malunion), and implant loosening or breakage.',
              'General risks: bleeding, [[cond.deep-vein-thrombosis|deep vein thrombosis]] and [[pulmonary-embolism|pulmonary embolism]], [[cond.fat-embolism-syndrome|fat embolism]] with reaming of long bones, and [[cond.compartment-syndrome|compartment syndrome]].',
            ],
          },
        ],
        checks: [
          check(`${DXTX}.fixation`, 1, 'Fixation', 'decision', 2,
            'A polytrauma patient with an open tibial fracture with heavy soft-tissue damage is unstable. Which fixation is most suitable at first?',
            [
              'A full cast and discharge planning',
              'Immediate definitive plating regardless of physiology',
              'External fixation as temporary control',
              'No stabilization until the wound has healed',
            ],
            2,
            'External fixation stabilizes quickly with little additional injury, buying time for the patient and soft tissues; definitive fixation can follow. Long definitive surgery in an unstable patient is the tempting but riskier option.',
            ['proc.external-fixation', 'cond.open-fracture'], [ATLS, OPEN_EAST]),
          check(`${DXTX}.fixation`, 2, 'Fixation', 'recall', 1,
            'What is the usual definitive treatment of an adult femoral shaft fracture?',
            [
              'Long-term traction in bed',
              'An intramedullary nail',
              'A short leg cast',
              'A sling',
            ],
            1,
            'An intramedullary nail inside the femur gives stable fixation and allows early movement; prolonged traction is now rarely used because of the complications of long bed rest.',
            ['cond.femoral-shaft-fracture', 'proc.open-reduction-internal-fixation'], [ATLS]),
          check(`${DXTX}.fixation`, 3, 'Fixation', 'safety', 1,
            'A patient with an external fixator has redness, pain and cloudy discharge around one pin. What does this suggest?',
            [
              'Normal healing, needing no action',
              'A sign the fracture has healed and the frame can be removed',
              'An allergy to the cleaning solution only',
              'Pin-site infection, which should be reported for assessment',
            ],
            3,
            'Redness, pain and discharge around a pin suggest infection, which can spread to bone if ignored. Pin sites are checked routinely for exactly this.',
            ['proc.external-fixation', 'cond.osteomyelitis'], [ATLS]),
        ],
        summary: [
          'Surgery holds fractures that casts cannot, restores joint surfaces and allows early movement.',
          'Plates and screws, intramedullary nails and external fixators each have their place.',
          'Watch for infection, poor healing, clots and compartment syndrome after fixation.',
        ],
      },

      // 5 ─ joint aspiration and joint replacement
      {
        id: `${DXTX}.aspiration-replacement`,
        title: 'Joint aspiration and joint replacement',
        objectives: [
          'Describe what joint aspiration is used for and what the fluid is tested for.',
          'Explain who is offered a hip or knee replacement and why.',
          'List the main complications of joint replacement, including infection and dislocation.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Joint aspiration',
            body: [
              '[[proc.joint-aspiration|Joint aspiration]] (arthrocentesis) passes a needle into a joint to remove fluid. It answers the question "why is this joint swollen?" and can relieve pressure from a large [[find.joint-effusion|effusion]].',
              'The fluid goes for cell count, Gram stain and culture, and crystal microscopy ([[lab.synovial-fluid-analysis|synovial fluid analysis]]). Blood in the fluid after injury suggests a ligament tear or fracture into the joint.',
              'It is done with sterile technique, avoiding skin that is infected. Ultrasound guidance helps for deep or small joints ([[proc.musculoskeletal-ultrasound|musculoskeletal ultrasound]]).',
              'A suspected infected joint replacement is usually aspirated by, or with, the orthopedic team, because contaminating the prosthesis has serious consequences.',
            ],
          },
          {
            title: 'Why replace a joint',
            body: [
              '[[proc.joint-replacement|Hip and knee replacement]] (arthroplasty) replaces the worn joint surfaces with metal, plastic or ceramic parts.',
              'The commonest reason is advanced [[cond.osteoarthritis|osteoarthritis]] with pain and loss of function that persist despite exercise, weight management and medicines. Guidelines recommend these non-surgical measures first.',
              'Other reasons: some [[cond.hip-fracture|hip fractures]] (by partial or total hip replacement), [[cond.avascular-necrosis|avascular necrosis]] of the femoral head and inflammatory arthritis.',
            ],
          },
          {
            title: 'Complications and what to watch',
            body: [
              'Infection: early (in the weeks after surgery) or late (from bacteria in the blood). It can need further surgery and long antibiotic treatment.',
              'Clots: [[cond.deep-vein-thrombosis|deep vein thrombosis]] and [[pulmonary-embolism|pulmonary embolism]]; [[proc.vte-prophylaxis|prevention]] is part of routine care.',
              'Dislocation of a hip replacement, often with a sudden pain, a click and a shortened, rotated leg.',
              'Others: bleeding, nerve injury, fracture around the implant, loosening and wear over the years.',
            ],
          },
          {
            title: 'Recovery',
            body: [
              'Most patients are helped out of bed on the day of surgery or the next day; early movement reduces clots, chest infection and loss of strength.',
              'Analgesia that allows physiotherapy, and attention to delirium in older adults, shape recovery.',
            ],
          },
        ],
        checks: [
          check(`${DXTX}.aspiration-replacement`, 1, 'Joint aspiration', 'recall', 1,
            'Which tests are routinely requested on fluid from a hot, swollen joint?',
            [
              'Cell count, Gram stain and culture, and crystal microscopy',
              'Glucose only',
              'Hemoglobin and platelet count',
              'Bone density',
            ],
            0,
            'Cell count, Gram stain, culture and crystal examination together separate infection, crystal disease and other causes. The other options do not answer the question of why the joint is inflamed.',
            ['lab.synovial-fluid-analysis', 'proc.joint-aspiration'], [SEPTIC]),
          check(`${DXTX}.aspiration-replacement`, 2, 'Joint replacement', 'interpretation', 2,
            'Six weeks after a hip replacement, a patient bends to put on shoes, feels a clunk, and now has a shortened, rotated leg with severe pain. What is most likely?',
            [
              'Muscle cramp',
              'Sciatica',
              'Dislocation of the hip replacement',
              'Stress fracture of the foot',
            ],
            2,
            'A hip replacement can dislocate with deep flexion and rotation, producing sudden pain and a shortened, rotated leg; it needs urgent review. Cramp and sciatica do not change limb length.',
            ['proc.joint-replacement', 'find.shortened-rotated-leg', 'anat.hip-joint'], [OA]),
          check(`${DXTX}.aspiration-replacement`, 3, 'Joint replacement', 'decision', 2,
            'A patient with knee osteoarthritis asks about a knee replacement. What do guidelines recommend first for most patients?',
            [
              'Immediate surgery to prevent further wear',
              'Exercise, weight management where relevant and medicines, with surgery when these fail',
              'Repeated joint aspiration every week',
              'Complete rest of the knee',
            ],
            1,
            'Exercise, weight management and medicines are recommended first; replacement is for persistent severe pain and loss of function despite them. Complete rest tends to worsen stiffness and weakness.',
            ['cond.osteoarthritis', 'proc.joint-replacement'], [OA]),
        ],
        summary: [
          'Joint aspiration tells infection from crystals and other causes; culture before antibiotics when safe.',
          'Joint replacement is mainly for advanced osteoarthritis after non-surgical care, and for some hip fractures.',
          'Infection, clots and dislocation are the complications to watch for.',
        ],
      },

      // 6 ─ analgesia and bone-protecting medicines
      {
        id: `${DXTX}.analgesia-bone-medicines`,
        title: 'Analgesia and bone-protecting medicines',
        objectives: [
          'Explain multimodal analgesia and the main cautions for acetaminophen, NSAIDs and opioids.',
          'Describe how bisphosphonates, calcium and vitamin D protect bone, and their main safety issues.',
          'Name the long-term medicines used in gout and rheumatoid arthritis and what they aim to do.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Pain relief that works together',
            body: [
              'Multimodal analgesia combines medicines that act in different ways, plus splinting, positioning, ice and nerve blocks, so that each is needed in smaller amounts.',
              '[[drug.acetaminophen|Acetaminophen]] (paracetamol) is a common base. Its main risk is liver injury in overdose; count all products a patient takes, because many combination medicines contain it.',
              '[[drug.nsaids|NSAIDs]] reduce pain and inflammation. Cautions: stomach and gut bleeding, [[cond.acute-kidney-injury|kidney injury]] (especially with dehydration or certain blood-pressure medicines), heart failure, and asthma in people sensitive to aspirin. Their effect on fracture healing is debated.',
              'Opioids such as [[fentanyl]] treat severe pain but cause drowsiness, breathing depression, nausea, constipation and, in older adults, [[find.delirium|delirium]] and falls.',
              'Doses follow the drug label and local protocol and are adjusted for age, weight, kidney and liver function.',
            ],
          },
          {
            title: 'Protecting bone',
            body: [
              '[[drug.bisphosphonates|Bisphosphonates]] bind to bone and slow the osteoclasts that resorb it, which reduces fracture risk in [[cond.osteoporosis|osteoporosis]] ([[phys.bone-remodeling|bone remodeling]]).',
              'Tablets must be taken exactly as instructed, on an empty stomach and staying upright, to avoid esophageal irritation. Kidney function is checked.',
              'Rare but important effects with long-term use: osteonecrosis of the jaw and atypical femoral fractures; new thigh or groin pain on treatment should be reported.',
              '[[drug.calcium-and-vitamin-d-supplements|Calcium and vitamin D]] correct deficiency and support other bone treatments; they are not enough on their own for established osteoporosis.',
              'Other options (such as denosumab or bone-building agents) are chosen by specialists based on fracture risk.',
            ],
          },
          {
            title: 'Long-term arthritis medicines',
            body: [
              '[[drug.urate-lowering-therapy|Urate-lowering therapy]] lowers blood urate so crystals dissolve and [[cond.gout|gout]] flares become rarer. It is different from flare treatment, and flares can increase when it starts, so preventive cover is often used.',
              '[[drug.dmards|Disease-modifying antirheumatic drugs]] suppress the immune process in [[cond.rheumatoid-arthritis|rheumatoid arthritis]] to prevent joint damage. Many need blood monitoring and raise infection risk.',
              'Long-term [[drug.systemic-corticosteroids|systemic corticosteroids]] control inflammation but cause bone loss; bone protection is considered for patients on prolonged courses.',
            ],
          },
        ],
        activity: {
          id: 'tool.bone-remodeling-lab',
          prompt:
            'In the bone remodeling lab, set an older adult with low estrogen, then switch the antiresorptive drug on. Watch which side of the balance changes: resorption falls, and modeled bone mass stops declining as fast.',
        },
        checks: [
          check(`${DXTX}.analgesia-bone-medicines`, 1, 'Medicines', 'safety', 2,
            'An older adult with dehydration and chronic kidney disease after a hip fracture has pain. Which medicine needs the most caution?',
            [
              'Acetaminophen at a label dose',
              'Topical cooling',
              'A regional nerve block given by a trained clinician',
              'An NSAID',
            ],
            3,
            'NSAIDs reduce kidney blood flow and can cause acute kidney injury, particularly with dehydration and existing kidney disease. Acetaminophen at label doses and nerve blocks are generally preferred options in this setting.',
            ['drug.nsaids', 'cond.acute-kidney-injury', 'cond.chronic-kidney-disease'], [HIP]),
          check(`${DXTX}.analgesia-bone-medicines`, 2, 'Medicines', 'recall', 1,
            'How do bisphosphonates reduce fracture risk?',
            [
              'They slow bone resorption by osteoclasts',
              'They add calcium directly to the blood',
              'They make muscles stronger',
              'They speed up the formation of new cartilage',
            ],
            0,
            'Bisphosphonates bind to bone mineral and inhibit osteoclasts, tipping the remodeling balance toward preserving bone. They do not act as a calcium supplement.',
            ['drug.bisphosphonates', 'phys.bone-remodeling', 'cond.osteoporosis'], [OSTEOPOROSIS]),
          check(`${DXTX}.analgesia-bone-medicines`, 3, 'Medicines', 'interpretation', 2,
            'A patient started on urate-lowering therapy has a gout flare two weeks later and wants to stop the medicine. What is the best explanation?',
            [
              'The medicine has failed and should be stopped',
              'Flares can increase when urate starts to fall; preventive cover and continuing treatment are usually advised',
              'The flare proves the diagnosis was wrong',
              'Urate-lowering therapy is a flare treatment and should only be taken during attacks',
            ],
            1,
            'Changing urate levels can mobilize crystals and trigger flares early in treatment, which is why preventive cover is commonly used; long-term treatment aims to dissolve crystals. Stopping is the tempting response that undermines the plan.',
            ['drug.urate-lowering-therapy', 'cond.gout'], [GOUT]),
        ],
        summary: [
          'Combine analgesics and non-drug measures; know the liver, gut, kidney and breathing risks of each.',
          'Bisphosphonates slow resorption; calcium and vitamin D support but do not replace them.',
          'Urate-lowering therapy and DMARDs are long-term disease control, distinct from flare treatment.',
        ],
      },
    ],
  },

  // ─── Course 6: The skeleton and the rest of the body ──────────────────────
  {
    id: INTEG,
    system: 'skeletal',
    title: 'The skeleton and the rest of the body',
    summary:
      'Bones are not just a frame: they bleed, store calcium, make blood, shield the spinal cord and set the course of recovery in frail adults. This course follows those links into the circulatory, endocrine, blood, nervous and other systems.',
    audience:
      'Learners who have finished the emergencies or common-conditions course: paramedics, nurses, students and junior doctors who want the whole-patient view. Some lessons go beyond the skeleton and link to other modules.',
    level: 'advanced',
    prerequisites: ['skeletal.course.foundations', 'skeletal.course.emergencies'],
    sources: [ATLS, OPENSTAX, BLEEDING, CRASH2, PTH, OSTEOPOROSIS, RA, VTE, SARCOPENIA, HIP, RHABDO, DISC],
    review: 'draft',
    lessons: [
      // 1 ─ fractures and blood loss
      {
        id: `${INTEG}.fractures-blood-loss`,
        title: 'Fractures and blood loss',
        objectives: [
          'Name the places where an injured patient can lose a large volume of blood.',
          'Explain why early signs of shock can be subtle, especially in older adults and people on certain medicines.',
          'Describe how bleeding, cold, acidosis and clotting failure reinforce each other.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Bone bleeds',
            body: [
              'Bone has a rich blood supply, and the marrow and surrounding muscle bleed when it breaks. Larger bones and more fractures mean more blood loss.',
              'A common teaching list of places to look: external bleeding ("on the floor"), the chest, the abdomen, the [[cond.pelvic-fracture|pelvis]] and the long bones, especially the femur ([[cond.femoral-shaft-fracture|femoral shaft fracture]]).',
              'Several closed fractures together can add up to [[cond.hemorrhagic-shock|hemorrhagic shock]] without any one looking dramatic.',
            ],
          },
          {
            title: 'Recognizing shock early',
            body: [
              'The body first defends blood pressure by narrowing blood vessels and raising heart rate. Early signs are a fast pulse, cool pale skin, slow capillary refill ([[proc.capillary-refill-test|capillary refill test]]), anxiety and fast breathing.',
              'Blood pressure often falls late. Older adults may not mount a fast heart rate, and beta-blockers can blunt it; a "normal" pulse in such a patient is not reassuring.',
              '[[lab.hemoglobin|Hemoglobin]] can be normal early, because whole blood is lost before fluid shifts dilute what remains. [[lab.lactate|Lactate]] and base deficit ([[panel.vbg|blood gas]]) reflect poor tissue perfusion.',
              'Anticoagulant medicines raise the risk of bleeding and of [[cond.anticoagulant-associated-bleeding|serious bleeding]] from minor falls; ask early.',
            ],
          },
          {
            title: 'A vicious circle',
            body: [
              'Major bleeding lowers body temperature, poor perfusion causes acidosis, and both impair clotting enzymes. Clotting factors are also consumed and diluted: [[cond.trauma-induced-coagulopathy|trauma-induced coagulopathy]].',
              'Coagulopathy causes more bleeding, which deepens the cold and acidosis. Breaking the circle means stopping the bleeding, warming, and replacing blood with balanced products ([[proc.massive-transfusion|massive transfusion]]) rather than large volumes of clear fluid.',
              '[[drug.tranexamic-acid|Tranexamic acid]] slows clot breakdown and, given early, reduced deaths from bleeding in a large trauma trial (CRASH-2).',
              'Bone-specific steps support this: splinting long bones, a pelvic binder, and early fixation.',
            ],
          },
          {
            title: 'Beyond the bleeding',
            body: [
              'Shock reduces blood flow to the kidneys ([[cond.acute-kidney-injury|acute kidney injury]]); crushed muscle adds [[cond.rhabdomyolysis|rhabdomyolysis]].',
              'After transfusion, watch for [[cond.transfusion-reactions|transfusion reactions]], low calcium and high potassium.',
            ],
          },
        ],
        activity: {
          id: 'tool.coagulation-cascade-lab',
          prompt:
            'In the coagulation cascade lab, lower the temperature and the pH and watch how clot formation slows. Link what you see to why trauma patients are warmed while bleeding is controlled.',
        },
        checks: [
          check(`${INTEG}.fractures-blood-loss`, 1, 'Blood loss', 'interpretation', 2,
            'A 78-year-old on a beta-blocker has bilateral femoral fractures, a heart rate of 76/min, cool skin and confusion. What is the best interpretation?',
            [
              'The normal heart rate excludes significant bleeding',
              'The confusion is certainly from dementia',
              'Significant blood loss is likely; the beta-blocker and age can mask tachycardia',
              'The cool skin is due to the room temperature only',
            ],
            2,
            'Two femoral fractures can hide a large blood loss, and beta-blockers and age blunt the heart-rate response, so skin and mental state matter more. Relying on the pulse is the trap.',
            ['cond.hemorrhagic-shock', 'cond.femoral-shaft-fracture'], [ATLS]),
          check(`${INTEG}.fractures-blood-loss`, 2, 'Blood loss', 'recall', 2,
            'Why can the hemoglobin be near normal soon after major bleeding?',
            [
              'Hemoglobin rises during bleeding',
              'Whole blood is lost, so the concentration does not fall until fluid shifts or infusions dilute it',
              'The laboratory cannot measure hemoglobin in trauma',
              'Bone marrow replaces lost red cells within minutes',
            ],
            1,
            'Losing whole blood removes cells and plasma together, so the concentration changes little at first. The marrow takes days, not minutes, to respond.',
            ['lab.hemoglobin', 'cond.hemorrhagic-shock'], [ATLS, BLEEDING]),
          check(`${INTEG}.fractures-blood-loss`, 3, 'Blood loss', 'decision', 3,
            'Which approach best breaks the cycle of cold, acidosis and coagulopathy in a bleeding trauma patient?',
            [
              'Large volumes of cold clear fluid to raise the blood pressure quickly',
              'Waiting for laboratory results before any blood product',
              'Avoiding pelvic binders to allow examination',
              'Stopping the bleeding, warming the patient and replacing blood with balanced blood products',
            ],
            3,
            'Bleeding control, warming and balanced blood products treat the cause and the coagulopathy together. Large volumes of cold clear fluid dilute clotting factors and cool the patient, worsening the cycle.',
            ['cond.trauma-induced-coagulopathy', 'proc.massive-transfusion', 'dev.pelvic-binder'], [BLEEDING]),
        ],
        summary: [
          'Look for blood in the chest, abdomen, pelvis, long bones and on the floor.',
          'Early shock signs are subtle; age and beta-blockers mask tachycardia, and hemoglobin falls late.',
          'Stop bleeding, keep warm and give balanced blood products to break the lethal cycle.',
        ],
      },

      // 2 ─ bone, calcium and the endocrine system
      {
        id: `${INTEG}.calcium-endocrine`,
        title: 'Bone, calcium and the endocrine system',
        objectives: [
          'Explain how parathyroid hormone and vitamin D keep blood calcium steady by drawing on bone.',
          'Describe how estrogen loss, glucocorticoids, thyroid excess and kidney disease affect bone.',
          'Recognize bone diseases that show up as abnormal blood calcium, and the reverse.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'The calcium bank',
            body: [
              'About 99% of the body\'s calcium is in bone. Blood calcium is held in a narrow range because nerves, muscles and the heart depend on it ([[phys.calcium-homeostasis|calcium homeostasis]]).',
              'When blood calcium falls, the [[anat.parathyroid-glands|parathyroid glands]] release parathyroid hormone (PTH). It increases bone resorption, reduces calcium loss in urine and activates vitamin D in the kidney.',
              'Active vitamin D increases calcium absorption from the gut ([[phys.vitamin-d-synthesis|vitamin D synthesis]]). Without enough of it, bone is poorly mineralized: [[cond.osteomalacia|osteomalacia]] in adults and rickets in children ([[phys.bone-mineralization|bone mineralization]]).',
            ],
          },
          {
            title: 'Hormones that remove bone',
            body: [
              'Estrogen restrains osteoclasts. Its fall at menopause speeds bone loss, which is why postmenopausal women are at highest risk of [[cond.osteoporosis|osteoporosis]] ([[phys.puberty-and-menopause|puberty and menopause]]). Low testosterone in men has a similar effect.',
              'Long-term glucocorticoids (from medicines or [[cond.cushing-syndrome|Cushing syndrome]]) reduce bone formation and are a leading cause of secondary osteoporosis.',
              'Too much thyroid hormone speeds bone turnover ([[phys.thyroid-hormone-physiology|thyroid hormone]]), including from over-replacement.',
              'In [[cond.hyperparathyroidism|hyperparathyroidism]], excess PTH can cause bone loss, [[cond.hypercalcemia|high calcium]] and kidney stones.',
            ],
          },
          {
            title: 'Kidneys, cancer and calcium',
            body: [
              '[[cond.chronic-kidney-disease|Chronic kidney disease]] disturbs phosphate, vitamin D activation and PTH, and can damage bone (often called CKD–mineral and bone disorder).',
              'Cancer can destroy bone, releasing calcium: bone metastases and [[cond.multiple-myeloma|multiple myeloma]] can present as [[find.bone-pain|bone pain]], a [[cond.pathological-fracture|pathological fracture]] or hypercalcemia.',
              'Low calcium ([[cond.hypocalcemia|hypocalcemia]]) can follow parathyroid surgery or severe vitamin D deficiency, and can cause tingling, cramps and, in severe cases, seizures and heart rhythm problems.',
              'Blood tests: [[lab.calcium|calcium]] (interpret with [[lab.albumin|albumin]] or measure [[lab.ionized-calcium|ionized calcium]]), [[lab.phosphate|phosphate]] and [[lab.alp|alkaline phosphatase]], which rises with bone formation.',
            ],
          },
        ],
        activity: {
          id: 'tool.bone-remodeling-lab',
          prompt:
            'In the bone remodeling lab, switch glucocorticoid exposure on, then separately lower estrogen. Compare which side of the balance each one shifts and how the modeled bone mass changes over the years.',
        },
        checks: [
          check(`${INTEG}.calcium-endocrine`, 1, 'Calcium and hormones', 'recall', 1,
            'What does parathyroid hormone do when blood calcium falls?',
            [
              'Stores more calcium in bone',
              'Increases calcium loss in urine',
              'Increases bone resorption and activates vitamin D, raising blood calcium',
              'Stops the gut from absorbing calcium',
            ],
            2,
            'PTH releases calcium from bone, conserves it in the kidney and activates vitamin D, which raises gut absorption. The other options would lower blood calcium further.',
            ['phys.calcium-homeostasis', 'anat.parathyroid-glands', 'phys.vitamin-d-synthesis'], [OPENSTAX, PTH]),
          check(`${INTEG}.calcium-endocrine`, 2, 'Calcium and hormones', 'interpretation', 2,
            'A patient with long-term rheumatoid arthritis has taken oral glucocorticoids for years and breaks a vertebra bending over. What links these?',
            [
              'Glucocorticoids reduce bone formation and cause secondary osteoporosis',
              'Glucocorticoids strengthen bone, so the fracture must be from cancer',
              'Rheumatoid arthritis never affects bone density',
              'The fracture is unrelated to medicines',
            ],
            0,
            'Long-term glucocorticoids are a leading cause of secondary osteoporosis, and inflammation itself adds bone loss; a low-energy vertebral fracture is a typical result. Cancer is worth considering but is not the most direct link.',
            ['cond.osteoporosis', 'drug.systemic-corticosteroids', 'cond.rheumatoid-arthritis'], [OSTEOPOROSIS, RA]),
          check(`${INTEG}.calcium-endocrine`, 3, 'Calcium and hormones', 'decision', 3,
            'An older adult has new back pain, a raised blood calcium, anemia and kidney impairment. Which condition should be specifically considered?',
            [
              'Simple mechanical back pain',
              'Osteoarthritis of the spine',
              'Vitamin D deficiency',
              'Multiple myeloma',
            ],
            3,
            'Bone pain with high calcium, anemia and kidney problems is a classic pattern for myeloma, which destroys bone from within the marrow. Vitamin D deficiency tends to lower, not raise, calcium.',
            ['cond.multiple-myeloma', 'cond.hypercalcemia', 'find.bone-pain'], [OPENSTAX]),
        ],
        summary: [
          'Bone is the calcium bank: PTH and vitamin D draw on it to keep blood calcium steady.',
          'Estrogen loss, glucocorticoids, thyroid excess, hyperparathyroidism and kidney disease all cost bone.',
          'Abnormal calcium can be the first sign of bone disease, including cancer in bone.',
        ],
      },

      // 3 ─ bone marrow and blood
      {
        id: `${INTEG}.marrow-and-blood`,
        title: 'Bone marrow and blood',
        objectives: [
          'Describe where blood is made in adults and how that changes with age.',
          'Explain how marrow disease shows up in the skeleton and in blood counts.',
          'Explain why bone is used for intraosseous access and marrow biopsy.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'A factory inside bone',
            body: [
              'Red [[anat.bone-marrow|bone marrow]] makes red cells, white cells and platelets from [[anat.hematopoietic-stem-cells|stem cells]] ([[phys.hematopoiesis|hematopoiesis]]).',
              'In children, most bones contain red marrow. In adults it is mostly in the flat and central bones (pelvis, spine, ribs, sternum, skull) and the upper ends of the femur and humerus; elsewhere it is replaced by fatty yellow marrow.',
              'The marrow sits within [[anat.bone-tissue|spongy bone]], which is why this bone has such a rich blood supply.',
            ],
          },
          {
            title: 'Using the marrow cavity',
            body: [
              'The marrow cavity connects to the circulation and does not collapse in shock. [[proc.intraosseous-access|Intraosseous access]] uses this: a needle into the tibia or humerus lets fluids and drugs reach the circulation when veins cannot be found.',
              '[[proc.bone-marrow-biopsy|Bone marrow biopsy]], usually from the back of the iliac crest of the pelvis, samples the factory directly when blood counts are unexplained.',
            ],
          },
          {
            title: 'When the marrow fails or is crowded out',
            body: [
              'Cancers can fill the marrow: [[cond.multiple-myeloma|multiple myeloma]], [[cond.acute-leukemia|leukemia]] and metastases. Normal blood production is crowded out, causing [[find.anemia|anemia]], infections and bleeding from [[find.thrombocytopenia|low platelets]].',
              'The same diseases cause [[find.bone-pain|bone pain]], weaken bone and can cause [[cond.pathological-fracture|pathological fractures]].',
              'Chronic inflammation, as in [[cond.rheumatoid-arthritis|rheumatoid arthritis]] or long-standing infection such as [[cond.osteomyelitis|osteomyelitis]], suppresses red-cell production: [[cond.anemia-of-chronic-disease|anemia of chronic disease]].',
              'A [[panel.cbc|complete blood count]] and [[lab.blood-smear|blood smear]] are the first window into the marrow.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'In the CBC and smear trainer, find a case with low counts in more than one cell line. Ask yourself whether the marrow could be crowded out, and which bone symptoms you would ask about.',
        },
        checks: [
          check(`${INTEG}.marrow-and-blood`, 1, 'Bone marrow', 'recall', 1,
            'In adults, where is most blood-forming red marrow found?',
            [
              'In the shafts of the long bones of the hands and feet',
              'In the flat and central bones such as the pelvis, spine, ribs and sternum',
              'Only in the skull',
              'In the articular cartilage',
            ],
            1,
            'With age, red marrow retreats to the axial skeleton and the upper ends of the femur and humerus. Cartilage contains no marrow.',
            ['anat.bone-marrow', 'phys.hematopoiesis'], [OPENSTAX]),
          check(`${INTEG}.marrow-and-blood`, 2, 'Bone marrow', 'interpretation', 2,
            'A patient has back pain, a vertebral fracture with little trauma, anemia and low platelets. What process links these findings?',
            [
              'Osteoarthritis of the spine',
              'A simple muscle strain',
              'Disease filling the marrow, crowding out blood production and weakening bone',
              'Dehydration',
            ],
            2,
            'Marrow infiltration by myeloma, leukemia or metastases both weakens bone and reduces blood cell production, linking a pathological fracture to low counts.',
            ['cond.pathological-fracture', 'cond.multiple-myeloma', 'find.thrombocytopenia'], [OPENSTAX]),
          check(`${INTEG}.marrow-and-blood`, 3, 'Bone marrow', 'decision', 2,
            'Why can intraosseous access deliver fluids and drugs in a shocked patient whose veins have collapsed?',
            [
              'Bone absorbs drugs and stores them',
              'The needle enters a large artery inside the bone',
              'Intraosseous fluid is filtered by the kidneys directly',
              'The marrow cavity drains into the venous circulation and does not collapse',
            ],
            3,
            'The marrow\'s venous channels are held open by rigid bone and drain into the central circulation, so infused fluids and drugs reach the heart. There is no large artery targeted.',
            ['proc.intraosseous-access', 'anat.bone-marrow'], [ATLS]),
        ],
        summary: [
          'Adult red marrow lives mainly in the axial skeleton and the ends of the femur and humerus.',
          'Marrow disease can cause bone pain, fractures and low blood counts together.',
          'The marrow cavity is used for intraosseous access and biopsy.',
        ],
      },

      // 4 ─ fractures, immobility and clots
      {
        id: `${INTEG}.immobility-and-clots`,
        title: 'Fractures, immobility and clots',
        objectives: [
          'Use the three factors of clot formation to explain why fractures and orthopedic surgery raise clot risk.',
          'Recognize the signs of deep vein thrombosis and pulmonary embolism after injury.',
          'Describe the principles of clot prevention and how it is balanced against bleeding.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Three ingredients for a clot',
            body: [
              'Clots form in veins when blood flows slowly (stasis), the vessel wall is damaged, and the blood clots more easily than usual. This is often called Virchow\'s triad ([[phys.coagulation-cascade|coagulation cascade]]).',
              'A lower-limb fracture brings all three: a still, splinted leg in bed; damaged veins at the injury and surgery site; and injury and surgery that make blood more ready to clot.',
              'Hip and pelvic fractures and hip and knee replacement ([[proc.joint-replacement|joint replacement]]) are among the highest-risk situations. A leg cast and reduced walking also raise risk.',
            ],
          },
          {
            title: 'Recognizing a clot',
            body: [
              '[[cond.deep-vein-thrombosis|Deep vein thrombosis]] can cause calf or thigh pain, swelling, warmth and redness, but after a fracture these signs overlap with the injury itself, and many clots cause no symptoms.',
              '[[pulmonary-embolism|Pulmonary embolism]], a clot carried to the lungs, can cause sudden breathlessness, chest pain on breathing in, a fast heart rate, low oxygen, collapse or cardiac arrest.',
              'Tests: [[proc.dvt-ultrasound|compression ultrasound]] for a leg clot and CT pulmonary angiography for the lungs. [[lab.d-dimer|D-dimer]] is often raised after injury or surgery anyway, which limits its use here.',
              'Fat embolism ([[cond.fat-embolism-syndrome|fat embolism syndrome]]) is a different process with overlapping symptoms; both can occur.',
            ],
          },
          {
            title: 'Prevention',
            body: [
              '[[proc.vte-prophylaxis|Clot prevention]] combines early movement, mechanical methods (compression devices) and, for many patients, anticoagulant medicines such as [[enoxaparin]], [[heparin]] or oral agents, started and timed per protocol.',
              'Risk is assessed for each patient ([[proc.vte-risk-scores|VTE risk scores]]) and balanced against bleeding risk, for example in head, spinal or ongoing bleeding injuries.',
              'Duration after surgery varies; guidelines give options and local protocols choose among them.',
              'Fixing fractures early, so the patient can get up, is itself one of the best preventive measures.',
            ],
          },
        ],
        activity: {
          id: 'tool.coagulation-cascade-lab',
          prompt:
            'In the coagulation cascade lab, find where heparin-type anticoagulants act. Then explain why a patient after hip fracture surgery is given clot prevention even though they have just had an operation.',
        },
        checks: [
          check(`${INTEG}.immobility-and-clots`, 1, 'Clots', 'recall', 1,
            'Which three factors together make clots likely after a lower-limb fracture?',
            [
              'Fever, rash and joint pain',
              'Slow blood flow, damage to the vessel wall and blood that clots more readily',
              'High blood pressure, high cholesterol and smoking only',
              'Low platelets, low fibrinogen and anemia',
            ],
            1,
            'Stasis, vessel injury and hypercoagulability (Virchow\'s triad) are all present after a lower-limb fracture and its surgery. Low platelets and fibrinogen make bleeding, not clotting, more likely.',
            ['cond.deep-vein-thrombosis', 'phys.coagulation-cascade'], [VTE]),
          check(`${INTEG}.immobility-and-clots`, 2, 'Clots', 'decision', 2,
            'Three days after hip fracture surgery, a patient suddenly becomes breathless with chest pain, a heart rate of 118/min and falling oxygen saturation. What should be suspected and done?',
            [
              'Anxiety; reassure and reassess in the morning',
              'Pneumonia only; start oral antibiotics',
              'A muscle strain from physiotherapy',
              'Pulmonary embolism; escalate urgently for assessment and imaging',
            ],
            3,
            'Sudden breathlessness, pleuritic pain, tachycardia and low oxygen after hip surgery fit pulmonary embolism, which is a medical emergency. Attributing it to anxiety delays diagnosis.',
            ['pulmonary-embolism', 'cond.hip-fracture', 'cond.deep-vein-thrombosis'], [VTE]),
          check(`${INTEG}.immobility-and-clots`, 3, 'Clots', 'interpretation', 3,
            'Why is a raised D-dimer of limited use for diagnosing a clot in the days after a major fracture?',
            [
              'D-dimer cannot be measured after surgery',
              'D-dimer is always normal after injury',
              'Injury and surgery raise D-dimer anyway, so a high value is not specific for a clot',
              'D-dimer only detects fat emboli',
            ],
            2,
            'D-dimer reflects clot breakdown anywhere in the body, so injury and surgery raise it; a high value adds little, and imaging is usually needed. A normal value is more informative, but is uncommon in this setting.',
            ['lab.d-dimer', 'proc.dvt-ultrasound', 'cond.deep-vein-thrombosis'], [VTE]),
        ],
        summary: [
          'Fractures and orthopedic surgery bring stasis, vessel injury and readier clotting together.',
          'Clot signs overlap with the injury; sudden breathlessness after a fracture is pulmonary embolism until excluded.',
          'Prevention combines early movement, mechanical methods and anticoagulants balanced against bleeding.',
        ],
      },

      // 5 ─ spine and spinal cord
      {
        id: `${INTEG}.spine-and-cord`,
        title: 'The spine and the spinal cord',
        objectives: [
          'Relate the level of the vertebrae to the level of the spinal cord and the cauda equina.',
          'Predict effects of cord injury at different levels on breathing, circulation, bladder and bowel.',
          'Recognize red flags of cauda equina syndrome in a patient with back pain.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Bone around nerve',
            body: [
              'The [[anat.vertebral-column|vertebral column]] surrounds the [[anat.spinal-cord|spinal cord]]. In adults the cord usually ends around the first or second lumbar vertebra; below that, the canal holds a bundle of nerve roots, the cauda equina.',
              'So an injury to the lower thoracic spine can damage the cord itself, while a lumbar injury or a large [[cond.disc-herniation|disc herniation]] damages roots, giving a different pattern of signs.',
              'Each nerve root supplies a skin strip and muscle group ([[anat.dermatomes-and-myotomes|dermatomes and myotomes]]); the examination uses this map to find the level.',
            ],
          },
          {
            title: 'What a cord injury does elsewhere',
            body: [
              'Breathing: the diaphragm is supplied from the third to fifth cervical segments. High cervical injury can stop breathing; lower cervical and upper thoracic injury weakens the chest and abdominal muscles and the cough ([[find.respiratory-muscle-weakness|respiratory muscle weakness]]).',
              'Circulation: injury above about the sixth thoracic level can cut sympathetic outflow, causing low blood pressure, a slow heart rate and warm skin ([[cond.neurogenic-shock|neurogenic shock]]) ([[phys.autonomic-control|autonomic control]]).',
              'Later, people with injury at or above that level can develop [[cond.autonomic-dysreflexia|autonomic dysreflexia]]: a dangerous rise in blood pressure triggered by a stimulus below the injury, such as a full bladder.',
              'Bladder and bowel: control is lost or altered ([[cond.neurogenic-bladder|neurogenic bladder]]), and skin below the level is at risk of [[cond.pressure-injury|pressure injury]].',
            ],
          },
          {
            title: 'Cauda equina syndrome',
            body: [
              'Compression of the cauda equina, most often by a large central disc herniation, can cause [[cond.cauda-equina-syndrome|cauda equina syndrome]].',
              'Red flags: numbness in the saddle area (perineum, buttocks, inner thighs), new difficulty passing urine or loss of bladder or bowel control, sexual dysfunction, and leg weakness or symptoms in both legs ([[find.back-pain|back pain red flags]]).',
              'It needs urgent MRI and surgical assessment. Early signs can be subtle, and outcomes are better when it is caught before bladder function is lost; give patients with sciatica clear advice on when to return.',
              'Other spinal emergencies with back pain include infection ([[cond.osteomyelitis|vertebral osteomyelitis]]) and cancer in the spine.',
            ],
          },
        ],
        activity: {
          id: 'tool.dermatome-reflex-lab',
          prompt:
            'In the dermatome and reflex lab, compare a lesion of the cord in the thoracic region with a lesion of several lumbar and sacral roots. Note which reflexes and sensory areas change in each.',
        },
        checks: [
          check(`${INTEG}.spine-and-cord`, 1, 'Spinal cord', 'recall', 2,
            'At about which vertebral level does the adult spinal cord usually end?',
            [
              'At the first or second lumbar vertebra',
              'At the seventh cervical vertebra',
              'At the sacrum',
              'At the twelfth thoracic rib',
            ],
            0,
            'The adult cord usually ends around L1–L2, and the cauda equina continues below. That is why lumbar injuries and disc herniations affect roots rather than the cord.',
            ['anat.spinal-cord', 'anat.vertebral-column'], [OPENSTAX]),
          check(`${INTEG}.spine-and-cord`, 2, 'Spinal cord', 'safety', 2,
            'A patient with sciatica reports new numbness around the anus and difficulty passing urine. What does this suggest and need?',
            [
              'Worsening simple sciatica; increase analgesia and review in six weeks',
              'A urinary tract infection; send a urine sample only',
              'Possible cauda equina syndrome; urgent MRI and surgical assessment',
              'Normal recovery from a disc herniation',
            ],
            2,
            'Saddle numbness and new bladder dysfunction are red flags for cauda equina compression, which needs emergency imaging and surgical review. Treating it as routine sciatica risks permanent loss of bladder and bowel function.',
            ['cond.cauda-equina-syndrome', 'cond.disc-herniation', 'find.back-pain'], [DISC]),
          check(`${INTEG}.spine-and-cord`, 3, 'Spinal cord', 'interpretation', 3,
            'A person with a long-standing injury at the fifth cervical level has a pounding headache, flushing above the injury and a very high blood pressure. Their urinary catheter is blocked. What is happening?',
            [
              'A stroke unrelated to the injury',
              'Autonomic dysreflexia triggered by a full bladder',
              'Neurogenic shock',
              'A panic attack',
            ],
            1,
            'A stimulus below a high cord injury, such as a full bladder, triggers uncontrolled sympathetic activity and dangerous hypertension; relieving the trigger is key. Neurogenic shock causes low, not high, blood pressure.',
            ['cond.autonomic-dysreflexia', 'cond.spinal-cord-injury', 'cond.neurogenic-bladder'], [OPENSTAX]),
        ],
        summary: [
          'The adult cord usually ends around L1–L2; below lies the cauda equina.',
          'Cord injury affects breathing, circulation, bladder, bowel and skin depending on its level.',
          'Saddle numbness or new bladder problems with back pain need emergency assessment.',
        ],
      },

      // 6 ─ falls, frailty and recovery
      {
        id: `${INTEG}.falls-frailty-recovery`,
        title: 'Falls, frailty and recovery after fracture',
        objectives: [
          'Ask why an older person fell, not only what they broke.',
          'Describe the medical problems that surround a hip fracture: the long lie, delirium, pressure injury and clots.',
          'Explain why early surgery, rehabilitation and treatment to prevent the next fracture matter.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Why did they fall?',
            body: [
              'A [[cond.hip-fracture|hip fracture]] in an older adult is usually the meeting of a fall and fragile bone ([[cond.osteoporosis|osteoporosis]]). Both need explaining.',
              'Ask about the fall itself: a trip, dizziness on standing, palpitations or a blackout, new weakness or confusion. Causes include low blood pressure on standing, heart rhythm problems, [[cond.ischemic-stroke|stroke]], infection, low blood glucose and medicines such as sedatives and blood-pressure tablets.',
              'Loss of muscle mass and strength ([[cond.sarcopenia|sarcopenia]]), poor vision, and home hazards add to the risk ([[dev.mobility-aids|mobility aids]]).',
            ],
          },
          {
            title: 'The long lie and the hospital stay',
            body: [
              'Someone who lies on the floor for hours can develop muscle breakdown ([[cond.rhabdomyolysis|rhabdomyolysis]]), dehydration and [[cond.acute-kidney-injury|kidney injury]], hypothermia, pressure damage to the skin ([[cond.pressure-injury|pressure injury]]) and [[cond.pneumonia|pneumonia]].',
              '[[find.delirium|Delirium]], an acute confusional state, is common after hip fracture. Pain, infection, dehydration, constipation, urinary retention and some medicines provoke it. Preventing it uses good analgesia, hydration, sleep, glasses and hearing aids, and early mobilization.',
              'Good pain control often includes a nerve block, which can reduce opioid needs and delirium.',
              'Clots are a major risk ([[cond.deep-vein-thrombosis|deep vein thrombosis]]); [[proc.vte-prophylaxis|prevention]] is routine.',
            ],
          },
          {
            title: 'Getting back up',
            body: [
              'Guidelines favor surgery within a short time of admission for most patients, because early fixation or replacement allows early standing and reduces complications of bed rest.',
              'Care shared between orthopedic surgeons and geriatric medicine (orthogeriatric care) addresses the whole patient: medicines, nutrition, cognition and discharge planning.',
              'Rehabilitation starts the day after surgery. Many patients do not regain their previous mobility, which is why prevention matters.',
            ],
          },
          {
            title: 'Preventing the next fracture',
            body: [
              'A low-energy fracture after about age 50 is a fragility fracture, and it raises the risk of another. It should trigger an osteoporosis assessment, often with a [[proc.bone-density-scan|bone density scan]], and treatment such as [[drug.bisphosphonates|bisphosphonates]] where indicated.',
              'Falls prevention: strength and balance exercise, medicine review, vision, footwear and home safety.',
              '[[drug.calcium-and-vitamin-d-supplements|Calcium and vitamin D]] are corrected where low.',
            ],
          },
        ],
        activity: {
          id: 'tool.bone-remodeling-lab',
          prompt:
            'In the bone remodeling lab, set an older adult with low loading and low vitamin D, then raise loading and correct vitamin D. Note how the modeled balance shifts, and link it to falls-prevention exercise after a fracture.',
        },
        checks: [
          check(`${INTEG}.falls-frailty-recovery`, 1, 'Falls and frailty', 'decision', 2,
            'An 84-year-old with a hip fracture says she "blacked out" before falling. What does this change?',
            [
              'Nothing; the fracture is the only problem',
              'Only the type of hip operation',
              'Whether she should receive analgesia',
              'The cause of the blackout, such as a heart rhythm problem, needs investigating alongside the fracture',
            ],
            3,
            'A fall with loss of consciousness suggests syncope, which may come from the heart or low blood pressure, and needs its own assessment. Treating only the fracture can miss a dangerous cause and a repeat fall.',
            ['cond.hip-fracture', 'find.delirium'], [HIP]),
          check(`${INTEG}.falls-frailty-recovery`, 2, 'Falls and frailty', 'recall', 2,
            'An older man was found on the floor after lying there overnight. Which problem should be specifically checked for because of the long lie?',
            [
              'Muscle breakdown with risk of kidney injury',
              'Gout',
              'Rheumatoid arthritis',
              'Osteoarthritis',
            ],
            0,
            'Prolonged pressure on muscles can cause rhabdomyolysis, which can lead to acute kidney injury; creatine kinase and kidney function are checked. The arthritis options are not caused by a long lie.',
            ['cond.rhabdomyolysis', 'cond.acute-kidney-injury', 'lab.creatine-kinase'], [RHABDO]),
          check(`${INTEG}.falls-frailty-recovery`, 3, 'Falls and frailty', 'interpretation', 2,
            'A 67-year-old woman breaks her wrist falling from standing. Why should this prompt more than a cast?',
            [
              'Wrist fractures always need surgery',
              'It is a fragility fracture that predicts future fractures, so bone health should be assessed',
              'She must stop all exercise',
              'It means she has rheumatoid arthritis',
            ],
            1,
            'A low-energy fracture after about age 50 suggests fragile bone and raises the risk of later hip and spine fractures, so osteoporosis assessment and falls prevention follow. Stopping exercise would increase falls risk.',
            ['cond.distal-radius-fracture', 'cond.osteoporosis', 'proc.bone-density-scan'], [OSTEOPOROSIS]),
        ],
        summary: [
          'Ask why the person fell as well as what they broke.',
          'The long lie, delirium, pressure injury and clots shape recovery after hip fracture.',
          'Early surgery, rehabilitation and fragility-fracture prevention change outcomes.',
        ],
      },
    ],
  },
];

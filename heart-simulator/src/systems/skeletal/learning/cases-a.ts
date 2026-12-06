import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Skeletal cases, part A: five injuries, from the roadside to the ward. Patients are synthetic and every value is a
 * teaching value. Each case follows its canonical condition page (same priorities and cautions).
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const HOSPITAL_IV: PlatformRole[] = ['er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 1. Unstable pelvis with hidden bleeding ─────────────────────────
  {
    id: 'skeletal.case.pelvic-fracture-hemorrhage',
    system: 'skeletal',
    title: 'Pedestrian struck with an unstable pelvis',
    teaser: 'A 46-year-old hit by a van, pale and quiet, with no obvious bleeding',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 3,
    patient: [
      '46-year-old man, a delivery driver, struck from the side by a van at moderate speed while crossing a road. He was thrown a short distance.',
      'History: none known. Medicines: none known. Allergies: none known (from his partner by phone).',
      'Bystanders say he was briefly confused and then talking. He is lying on his back on the road; nobody has moved him.',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'He is pale, sweaty and anxious, and keeps saying his "hips and lower back" hurt. There is no external bleeding and no obvious limb deformity.',
          'His right leg lies slightly shortened and rolled outward. He has bruising across the lower abdomen and the right side of the pelvis, and there is blood at the tip of the penis.',
          'His radial pulse is fast and weak.',
        ],
        vitals: { hr: 124, bp: '94/62', rr: 26, spo2: 96, on: 'room air', gcs: 14, other: ['Skin pale, cool and clammy', 'Capillary refill 4 seconds'] },
        question: 'What do you do first, after making the scene safe?',
        options: [
          {
            text: 'Spring the pelvis (push the iliac wings together and apart) to confirm the fracture before deciding on a binder',
            quality: 'harmful',
            feedback: 'Rocking or springing an unstable pelvis can disturb clots on torn pelvic veins and fracture surfaces and restart bleeding, and it adds little: the mechanism, the pain and the signs of shock already justify treating this as a [[cond.pelvic-fracture|pelvic fracture]]. If the pelvis is examined at all, it is one gentle look, once, by one person.',
          },
          {
            text: 'Treat this as a pelvic fracture with [[cond.hemorrhagic-shock|hemorrhagic shock]]: apply a [[dev.pelvic-binder|pelvic binder]] centered over the greater trochanters with minimal handling, keep him flat with [[proc.spinal-motion-restriction|spinal motion restriction]] as indicated, give oxygen and request the nearest trauma center',
            quality: 'best',
            feedback: 'A high-energy side impact, pelvic pain, a fast weak pulse, cool skin and a falling blood pressure point to bleeding into the pelvis, which you cannot see or press on. A binder placed at the level of the greater trochanters (not the iliac crests) closes the pelvic ring, steadies the bone ends and may reduce venous bleeding. The definitive treatment is in a trauma center, so the destination decision is part of the first minutes.',
          },
          {
            text: 'Start a large-volume crystalloid infusion on scene to bring his systolic pressure back to normal before moving him',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'Delaying transport to give fluid costs time he does not have, and large volumes of crystalloid dilute clotting factors and can raise the pressure enough to dislodge fresh clot. Many trauma systems accept a lower blood pressure target before bleeding is controlled (not in head injury), though targets and practice vary. Vascular access belongs on the way, not instead of moving.',
          },
          {
            text: 'Cut away his clothing and log-roll him to examine the back and buttocks fully before applying anything',
            quality: 'acceptable',
            feedback: 'A full look at the back matters, and the binder needs the outer clothing out of the way, so exposure is part of good care. But each log-roll moves the fractured pelvis. Many services slide the binder under in the same single, careful movement used to check the back, or examine the back once at hospital, so that the pelvis is moved as little as possible.',
          },
        ],
        after: 'The binder goes on at the level of the greater trochanters with his knees and ankles padded and tied together. His legs now lie straight. You leave for the trauma center.',
      },
      {
        id: 'transport',
        situation: [
          'In the ambulance he is more drowsy and keeps asking the same question. His pulse is still fast.',
          'Your partner has placed a large-bore intravenous cannula. The trauma center is 18 minutes away.',
        ],
        vitals: { hr: 132, bp: '84/56', rr: 28, spo2: 95, on: '15 L/min non-rebreather', gcs: 13, other: ['Peripheral pulses weak', 'Temperature 35.8 °C'] },
        question: 'What matters most on the way?',
        options: [
          {
            text: 'Give small fluid boluses only as protocol directs, give [[drug.tranexamic-acid|tranexamic acid]] if your protocol includes it, keep him warm, pre-alert the trauma team with "suspected pelvic bleeding, shocked", and give prehospital blood if your service carries it',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Tranexamic acid helps most when given early in bleeding trauma, and its benefit is lost if it is given late; many protocols set a window from the time of injury. Cold worsens clotting, so blankets and a warm cabin are treatment, not comfort. A clear pre-alert lets the hospital have blood, the trauma team and the plan for bleeding control ready on arrival.',
          },
          {
            text: 'Keep him warm and covered, recheck his vital signs every few minutes and give a concise pre-alert to the trauma center',
            quality: 'acceptable',
            feedback: 'Warmth, close monitoring and an early pre-alert are the core of this transport, and roles without medication scope do exactly this while asking a paramedic or the hospital for the rest. On its own it leaves out the treatments that slow bleeding (tranexamic acid, blood) where they are available.',
          },
          {
            text: 'Loosen the binder slightly, because his blood pressure has dropped since it went on and it may be restricting blood flow',
            quality: 'harmful',
            feedback: 'The pressure is falling because he is still bleeding, not because of the binder. Loosening it lets the pelvic ring spring open again and can increase bleeding. A binder stays on until imaging and a senior trauma decision say otherwise.',
          },
          {
            text: 'Divert to the closer community hospital because he is getting worse',
            quality: 'poor',
            feedback: 'A shocked patient with suspected pelvic bleeding needs surgery, interventional radiology or both, which a small hospital may not provide. Diverting there usually adds a second transfer and hours of delay. Regional trauma triage rules decide this, and the trauma center is close.',
          },
        ],
        after: 'You hand over to the trauma team in the resuscitation room. The binder is in place; he has received tranexamic acid and his first unit of blood in the ambulance.',
      },
      {
        id: 'trauma-bay',
        situation: [
          'The primary survey finds a clear airway, equal breath sounds and no external bleeding. The [[proc.fast-exam|focused ultrasound (FAST)]] shows no free fluid in the abdomen or around the heart.',
          'A portable pelvic radiograph shows the pelvic ring disrupted at the front and back. Blood is at the urethral opening.',
          'A colleague suggests passing a urinary catheter to measure urine output.',
        ],
        vitals: { hr: 128, bp: '82/50', rr: 26, spo2: 98, on: '15 L/min non-rebreather', gcs: 13, other: ['Temperature 35.6 °C'] },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '10.1 g/dL', note: 'an early value; it falls later as blood is lost and replaced' },
          { id: 'lab.lactate', label: 'Lactate', value: '5.2 mmol/L', note: 'raised: poor tissue perfusion' },
          { id: 'lab.base-excess', label: 'Base excess', value: '−8 mEq/L' },
          { id: 'lab.pt-inr', label: 'INR', value: '1.4', note: 'early coagulopathy is possible' },
        ],
        question: 'What is the right next step?',
        options: [
          {
            text: 'Pass a urinary catheter now so urine output can guide resuscitation',
            quality: 'poor',
            feedback: 'Blood at the urethral opening with a pelvic fracture suggests a urethral injury. A blind catheter can turn a partial tear into a complete one. Urology, or imaging of the urethra, comes first; urine output can wait a few minutes. See [[proc.urinary-catheterization]].',
          },
          {
            text: 'Send him to CT now for a full assessment, because the FAST was negative',
            quality: 'acceptable',
            feedback: 'CT is very useful once a patient responds to resuscitation, and a negative FAST does point the bleeding toward the pelvis or retroperitoneum. But a patient whose pressure stays low despite blood is at risk in the scanner. Whether to scan or go straight to bleeding control is a senior trauma decision made at the bedside.',
          },
          {
            text: 'Activate the [[proc.massive-transfusion|massive transfusion protocol]] (balanced red cells, plasma and platelets), keep the binder on, warm him, and call for urgent pelvic bleeding control (angiographic embolization, preperitoneal packing or external fixation, per local resources)',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'He is still shocked after prehospital blood, the FAST is negative, and the pelvic ring is broken front and back: the pelvis is the likely source. Balanced blood products treat both the blood loss and [[cond.trauma-induced-coagulopathy|trauma-induced coagulopathy]]. Bleeding from a pelvic fracture is stopped by a procedure, and which one depends on the center and the patient; the team leader decides quickly.',
          },
          {
            text: 'Give two liters of warmed crystalloid and reassess before deciding on blood',
            quality: 'harmful',
            scope: HOSPITAL_IV,
            feedback: 'Large crystalloid volumes in a bleeding patient dilute clotting factors and red cells, worsen acidosis when chloride-rich fluids are used, and do not carry oxygen. In hemorrhagic shock, blood products are the resuscitation fluid. Reassessment should not wait for liters of fluid.',
          },
        ],
        after: 'Blood products run through a warmer. Interventional radiology is ready, and he goes to the angiography suite with the trauma surgeon.',
      },
      {
        id: 'after-control',
        situation: [
          'A bleeding pelvic artery branch has been embolized. Back in the trauma unit his pulse has slowed to 98 and his pressure is 112/70.',
          'Six hours later the nurse notes that his right calf is tense and he is asking for more pain relief than before, even for small movements of his foot.',
        ],
        vitals: { hr: 104, bp: '116/72', rr: 20, spo2: 97, on: '2 L/min nasal cannula', gcs: 15, other: ['Pain on passive stretch of the right toes', 'Right foot pulses present'] },
        question: 'What do you think and do?',
        options: [
          {
            text: 'Reassure him that pain is expected after this injury and increase his opioid',
            quality: 'harmful',
            feedback: 'Pain out of proportion and [[find.pain-on-passive-stretch|pain on stretching the muscles]] are early signs of [[cond.compartment-syndrome|compartment syndrome]], and more opioid can hide them until the muscle dies. Present pulses do not rule it out; pressure inside a compartment can stop capillary flow well before it stops the large arteries.',
          },
          {
            text: 'Recognize possible compartment syndrome: remove any tight dressing, keep the limb at heart level, and call the surgical team for urgent assessment (with [[proc.compartment-pressure-measurement|compartment pressure measurement]] where the diagnosis is unclear)',
            quality: 'best',
            feedback: 'After massive transfusion and reperfusion, swelling in a limb compartment can rise quickly. The diagnosis is clinical first; pressure measurement helps when the examination is unreliable. Raising the limb above the heart reduces arterial inflow and can make things worse, so it is kept level. If confirmed, the treatment is urgent surgical decompression.',
          },
          {
            text: 'Order a [[proc.dvt-ultrasound|venous ultrasound]] of the leg for a deep vein thrombosis',
            quality: 'poor',
            feedback: 'A [[cond.deep-vein-thrombosis|deep vein thrombosis]] is a real risk after a pelvic fracture, but pain on passive stretch and a tense compartment point to a time-critical problem first. An ultrasound can wait; a surgical review cannot.',
          },
          {
            text: 'Repeat the [[proc.limb-neurovascular-assessment|neurovascular assessment]] in one hour and escalate if the pulses disappear',
            quality: 'acceptable',
            feedback: 'Repeated, documented neurovascular checks are part of the plan, so the instinct is right. Waiting for loss of pulses is not: that is a late sign. Escalate now and keep checking while the surgeon is on the way.',
          },
        ],
        after: 'The surgeon confirms an anterior compartment syndrome and performs fasciotomy. His pelvis is later fixed definitively.',
      },
      {
        id: 'ward',
        situation: [
          'On day 4 his pelvis has been fixed. He is on the ward, sore but comfortable, and the team is planning the next weeks.',
          'He asks why he is getting daily injections in his abdomen and why physiotherapists keep coming.',
        ],
        vitals: { hr: 86, bp: '128/76', rr: 16, spo2: 97, on: 'room air', temp: 37.3, gcs: 15 },
        question: 'Which explanation fits his care best?',
        options: [
          {
            text: '"Pelvic fractures and lying in bed raise the risk of clots in the leg and lung veins, so you get a blood thinner when the bleeding risk allows; we will also watch your bladder, wound and skin, and get you moving as early as the fixation allows."',
            quality: 'best',
            feedback: 'Venous thromboembolism ([[cond.deep-vein-thrombosis|deep vein thrombosis]] and [[pulmonary-embolism|pulmonary embolism]]) is a major preventable complication after pelvic fracture, and prophylaxis starts once bleeding is controlled (timing is a team decision). Urethral injury follow-up, [[cond.pressure-injury|pressure injury]] prevention and early mobilization round out the plan.',
          },
          {
            text: '"The injections are routine for every hospital patient; there is nothing special about your injury."',
            quality: 'poor',
            feedback: 'Prophylaxis is common in hospital, but pelvic trauma carries a particularly high clot risk, and explaining that helps him accept the injections and recognize warning symptoms such as a swollen leg or sudden breathlessness.',
          },
          {
            text: '"You need to stay in bed until the bone has fully healed, which takes about three months."',
            quality: 'harmful',
            feedback: 'Prolonged bed rest increases the risks of clots, pressure injuries, pneumonia, muscle loss and deconditioning. Internal fixation is done partly so patients can move early; how much weight he may put through the leg is set by the surgeon.',
          },
          {
            text: '"The injections prevent clots. The physiotherapists will tell you how much weight you can take."',
            quality: 'acceptable',
            feedback: 'Accurate and brief. It misses the chance to tell him what symptoms to report and why moving early matters to his recovery.',
          },
        ],
        after: 'He is discharged to rehabilitation with a plan for clot prevention, weight bearing and urology follow-up.',
      },
    ],
    debrief: {
      diagnosis: 'Unstable [[cond.pelvic-fracture|pelvic fracture]] with [[cond.hemorrhagic-shock|hemorrhagic shock]] from pelvic arterial bleeding, a suspected urethral injury and later [[cond.compartment-syndrome|compartment syndrome]] of the leg.',
      points: [
        'High-energy trauma with pelvic pain and shock is pelvic bleeding until shown otherwise; the bleeding cannot be seen or compressed by hand.',
        'Apply a [[dev.pelvic-binder|pelvic binder]] early, centered over the greater trochanters, with minimal handling, and leave it on until a senior decision.',
        'Resuscitate with blood products rather than large crystalloid volumes, give [[drug.tranexamic-acid|tranexamic acid]] early where protocol includes it, and prevent cooling.',
        'A negative FAST in a shocked patient with a broken pelvic ring points to the pelvis: bleeding control is by embolization, packing or fixation.',
        'Blood at the urethral opening means no blind catheter until the urethra is assessed.',
        'Pain out of proportion after resuscitation can be [[cond.compartment-syndrome|compartment syndrome]]: pulses may still be present.',
      ],
      pitfalls: [
        'Springing or repeatedly examining the pelvis.',
        'Placing the binder over the iliac crests or the abdomen, where it does not close the ring.',
        'Being reassured by an early, near-normal [[lab.hemoglobin|hemoglobin]]: it falls only as blood is lost and replaced.',
        'Diverting a shocked trauma patient to a hospital that cannot stop pelvic bleeding.',
      ],
    },
    refs: [
      'cond.pelvic-fracture', 'cond.hemorrhagic-shock', 'cond.trauma-induced-coagulopathy', 'cond.compartment-syndrome', 'cond.deep-vein-thrombosis',
      'dev.pelvic-binder', 'drug.tranexamic-acid', 'proc.massive-transfusion', 'proc.fast-exam', 'proc.spinal-motion-restriction', 'proc.urinary-catheterization',
      'anat.pelvis', 'lab.lactate', 'lab.hemoglobin', 'tool.neurovascular-exam-trainer',
    ],
    sources: ['src.atls-10', 'src.pelvic-trauma-wses-2017', 'src.trauma-bleeding-eu-2023', 'src.crash2-2010', 'src.proppr-2015'],
    review: 'draft',
  },

  // ───────────────────────── 2. Open tibial fracture ─────────────────────────
  {
    id: 'skeletal.case.open-tibia-fracture',
    system: 'skeletal',
    title: 'Bone visible through a lower-leg wound',
    teaser: 'A 31-year-old motorcyclist with a bleeding shin and a bent lower leg',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '31-year-old woman who came off her motorcycle at low speed on a country road and struck the curb with her left lower leg.',
      'History: well. Medicines: an oral contraceptive. Allergies: says she "came out in a rash" with penicillin as a child; no breathing problems.',
      'Tetanus vaccination: she thinks her last booster was "at school".',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'She is sitting up against a wall, alert, wearing a helmet, and has no neck pain or other injury on a quick survey.',
          'Her left jeans are soaked with blood over the shin. Through a torn hole you see a 4 cm wound with a pointed end of bone and some road grit in it. Blood oozes steadily; it is not spurting.',
          'The lower leg is angled outward below the knee.',
        ],
        vitals: { hr: 108, bp: '122/78', rr: 22, spo2: 98, on: 'room air', gcs: 15, other: ['Pain 9 out of 10'] },
        question: 'What is your first action at the leg?',
        options: [
          {
            text: 'Push the exposed bone back under the skin so the wound can be closed with a dressing',
            quality: 'harmful',
            feedback: 'Pushing contaminated bone back inside carries dirt deep into the wound and the marrow cavity, raising the risk of infection, and hides the contamination from the surgeon. The bone end is covered, not reduced through the wound. Realigning a limb by gentle traction is a different matter (later, for a threatened limb).',
          },
          {
            text: 'Apply a [[dev.tourniquet|tourniquet]] high on the thigh straight away, as for any open fracture',
            quality: 'poor',
            feedback: 'A tourniquet is for life-threatening limb bleeding that direct pressure cannot control (or when pressure is impossible). Steady oozing from an open fracture usually stops with pressure and a dressing. An unnecessary tourniquet is painful and carries its own risks of nerve and muscle injury.',
          },
          {
            text: 'Control the bleeding with direct pressure around (not on) the bone end using a sterile, saline-moistened dressing, after taking a quick photo of the wound if your service allows it',
            quality: 'best',
            feedback: 'Pressure around the protruding bone controls the ooze without driving the bone in. A moist sterile dressing protects the wound from further contamination and drying. A photograph lets the surgical team see the wound without repeatedly lifting the dressing, which each time exposes it to more bacteria. See [[proc.limb-hemorrhage-control]] and [[proc.wound-dressing]].',
          },
          {
            text: 'Irrigate the wound thoroughly with bottled water from your kit to wash out the grit before covering it',
            quality: 'acceptable',
            feedback: 'Removing gross, loose contamination from the surface is reasonable in some protocols, and a long delay to definitive care makes it more important. Formal washout and removal of dead tissue happen in the operating room. Keep it brief and do not probe the wound. See [[proc.wound-irrigation]].',
          },
        ],
        after: 'Pressure controls the ooze and the wound is covered with a moist sterile dressing.',
      },
      {
        id: 'splint',
        situation: [
          'With the bleeding controlled you check the foot: it is pale and cool compared with the right, the pulse behind the inner ankle (posterior tibial) is faint, and capillary refill is 4 seconds. She can feel you touching her toes and can wiggle them.',
          'The lower leg is still angulated.',
        ],
        vitals: { hr: 112, bp: '118/76', rr: 22, spo2: 98, on: 'room air', gcs: 15, other: ['Left foot pale and cool', 'Pain 9 out of 10'] },
        question: 'How do you splint this limb?',
        options: [
          {
            text: 'Splint it exactly as it lies, because moving an open fracture is never allowed',
            quality: 'poor',
            feedback: 'Splinting in position is the default when the distal circulation is intact. Here the foot is poorly perfused, and the angulation may be kinking the vessels. Leaving it may prolong ischemia; local protocol usually allows one gentle attempt at alignment in this situation.',
          },
          {
            text: 'Give analgesia, then gently realign the leg toward its normal axis with steady in-line traction (one attempt, stopping for resistance or a marked rise in pain), splint it including the knee and ankle, and recheck the foot',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'A deformed limb with poor distal perfusion is a [[find.distal-neurovascular-compromise|threatened limb]]. Gentle realignment often restores flow by unkinking the vessels, and a [[proc.splinting|splint]] that includes the joints above and below stops the bone ends moving, which relieves pain and limits further damage. A [[proc.limb-neurovascular-assessment|neurovascular check]] before and after shows whether it worked.',
          },
          {
            text: 'Splint it as it lies, keep the foot warm, and tell the receiving hospital the foot is cool so they can act on arrival',
            quality: 'acceptable',
            feedback: 'For roles not trained to realign a limb, splinting in position and escalating early is correct, and the pre-alert matters. Ask for advanced help if it is close; reduced blood flow to the foot is time-critical.',
          },
          {
            text: 'Wrap the leg firmly from foot to knee with an elastic bandage to support it and limit swelling',
            quality: 'harmful',
            feedback: 'A tight circumferential bandage over a swelling, already poorly perfused limb can further reduce blood flow and contribute to [[cond.compartment-syndrome|compartment syndrome]]. Rigid support comes from a splint, padded and secured without constriction.',
          },
        ],
        after: 'After gentle realignment the leg sits straighter in a padded splint. The foot is pinker, the posterior tibial pulse is easier to feel and capillary refill is 2 seconds.',
      },
      {
        id: 'analgesia-transport',
        situation: [
          'She is still in severe pain despite the splint. Transport time is 35 minutes.',
          'She asks for "something strong" and says she feels sick.',
        ],
        vitals: { hr: 104, bp: '120/78', rr: 20, spo2: 98, on: 'room air', gcs: 15, other: ['Pain 8 out of 10'] },
        question: 'What do you give for pain on the way?',
        options: [
          {
            text: 'Nothing until the hospital has examined the leg, so the findings are not masked',
            quality: 'poor',
            feedback: 'Good analgesia does not hide the diagnosis, which is already obvious, and severe pain raises heart rate, stress and distress. Withholding it is outdated. Monitoring for compartment syndrome relies on regular checks, not on leaving the patient in pain.',
          },
          {
            text: 'Titrated intravenous opioid such as [[fentanyl]] or [[morphine]] per protocol, an antiemetic such as [[ondansetron]] if needed, with monitoring of breathing and sedation',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Small, repeated intravenous doses titrated to effect give fast control with less risk of over-sedation than one large dose. Treating nausea makes the journey safer. [[ketamine|Ketamine]] in analgesic doses is an alternative in many services. Doses follow the local protocol.',
          },
          {
            text: '[[drug.inhaled-analgesia|Inhaled analgesia]] (such as methoxyflurane or nitrous oxide, where carried) while vascular access is obtained',
            quality: 'acceptable',
            feedback: 'Inhaled agents work quickly, need no cannula and are within the scope of many basic and advanced providers. They may not be enough for a severe open fracture over a 35-minute trip, so plan the next step.',
          },
          {
            text: 'Oral [[drug.nsaids|ibuprofen]] and [[drug.acetaminophen|acetaminophen]] tablets with water',
            quality: 'harmful',
            feedback: 'Tablets work slowly and are too weak for a severe open fracture. Giving food or drink by mouth to someone who is likely to need an anesthetic soon is generally avoided. Anti-inflammatory drugs also affect platelets in a bleeding trauma patient.',
          },
        ],
        after: 'Her pain settles to 4 out of 10 and the nausea passes. She arrives at the emergency department comfortable and talking.',
      },
      {
        id: 'ed',
        situation: [
          'The emergency team confirms an isolated open fracture of the left tibia and fibula. The radiograph shows a displaced fracture of the tibial shaft.',
          'The wound remains covered; the photo from the scene is on the record. Her penicillin "rash" allergy is noted.',
        ],
        vitals: { hr: 96, bp: '124/80', rr: 18, spo2: 99, on: 'room air', temp: 36.8, gcs: 15 },
        question: 'Which set of actions is most important now?',
        options: [
          {
            text: 'Give intravenous antibiotics as soon as possible (choice adjusted for her allergy history per local guideline), check and update her tetanus protection, keep the limb splinted, and refer for urgent surgical debridement',
            quality: 'best',
            scope: HOSPITAL_IV,
            feedback: 'Early antibiotics reduce infection in [[cond.open-fracture|open fractures]], and delay is associated with more infection, so they are given in the emergency department, not on the ward. Agent choice depends on wound grade and allergy and follows local guidance ([[drug.antibiotic-classes]]). [[cond.tetanus|Tetanus]] protection is checked for every open wound. Surgical debridement and stabilization are the definitive treatment.',
          },
          {
            text: 'Hold antibiotics until a wound swab has been taken and the culture result is back',
            quality: 'harmful',
            feedback: 'Antibiotics in an open fracture are prophylaxis against contamination, not treatment of a known infection, and are not delayed for cultures. A swab taken now does not predict later infection well. Waiting removes much of their benefit.',
          },
          {
            text: 'Remove the dressing so each new team member can inspect the wound',
            quality: 'poor',
            feedback: 'Repeated uncovering exposes the wound to hospital bacteria. The scene photo and one documented inspection by the senior clinician are enough until the operating room.',
          },
          {
            text: 'Give antibiotics and arrange the operation, and check tetanus status after surgery',
            quality: 'acceptable',
            feedback: 'The two most important steps are done. Tetanus protection should be checked and given in the emergency department, though, where it is easily forgotten later.',
          },
        ],
        after: 'Antibiotics and a tetanus booster are given. She goes to the operating room that evening for debridement and stabilization with an [[proc.external-fixation|external fixator]].',
      },
      {
        id: 'post-op',
        situation: [
          'The morning after surgery she reports a deep, burning pain in the left calf that is worse than yesterday and not touched by her pain relief.',
          'Moving her toes up and down is very painful. The foot is warm and the pulses are present. Some numbness has started between her first and second toes.',
        ],
        vitals: { hr: 102, bp: '132/84', rr: 18, spo2: 98, on: 'room air', temp: 37.4, gcs: 15, other: ['Pain 9 out of 10, increasing'] },
        question: 'What is your concern and response?',
        options: [
          {
            text: 'Wound infection: send a wound swab and start a second antibiotic',
            quality: 'poor',
            feedback: 'Infection usually develops over days, with redness, discharge and fever. Rapidly increasing pain, pain on stretch and new numbness the day after surgery point to raised compartment pressure.',
          },
          {
            text: 'An open wound cannot develop compartment syndrome, so reassure her and give extra analgesia',
            quality: 'harmful',
            feedback: 'An open fracture does not reliably decompress the muscle compartments. Tibial fractures are among the injuries most often complicated by compartment syndrome, open or closed. Masking pain while muscle dies leads to permanent damage.',
          },
          {
            text: 'Tell the nurse in charge and document the findings for the next ward round',
            quality: 'acceptable',
            feedback: 'Documentation and telling the nurse in charge are correct but too slow. This needs the surgical team now.',
          },
          {
            text: 'Suspect [[cond.compartment-syndrome|compartment syndrome]]: loosen any dressings to skin, keep the leg level with the heart, and call the orthopedic surgeon urgently',
            quality: 'best',
            feedback: 'Pain out of proportion, [[find.pain-on-passive-stretch|pain on passive stretch]] and numbness in the first web space (deep peroneal nerve, which runs in the anterior compartment) point to anterior compartment syndrome. Pulses are usually preserved until late. Releasing anything constrictive and getting a surgeon for fasciotomy are the steps that save the muscle.',
          },
        ],
        after: 'The surgeon confirms compartment syndrome and performs a fasciotomy the same morning. Her wounds are later closed, and the fracture goes on to heal.',
      },
    ],
    debrief: {
      diagnosis: 'Open, displaced fracture of the tibial shaft ([[cond.open-fracture|open fracture]]) with initial limb threat from angulation, followed by postoperative [[cond.compartment-syndrome|compartment syndrome]].',
      points: [
        'Control bleeding by pressure around, not on, the bone end; a [[dev.tourniquet|tourniquet]] is for bleeding that pressure cannot control.',
        'Do not push bone back in. Remove only gross loose debris, cover with a moist sterile dressing, photograph if allowed, and keep it covered.',
        'Check the limb before and after any movement. A pale, cool foot with a weak pulse in a deformed limb justifies one gentle realignment by a trained provider.',
        'Give adequate analgesia early; it does not hide the diagnosis.',
        'Intravenous antibiotics as early as possible and tetanus protection are part of emergency care of every open fracture; surgery provides debridement and stabilization.',
        'An open fracture can still develop compartment syndrome; pain out of proportion is the early sign.',
      ],
      pitfalls: [
        'Repeatedly lifting the dressing to look at the wound.',
        'Delaying antibiotics for cultures or until admission to the ward.',
        'A tight circumferential bandage over a swelling limb.',
        'Assuming that present pulses rule out compartment syndrome.',
      ],
    },
    refs: [
      'cond.open-fracture', 'cond.fracture', 'cond.compartment-syndrome', 'cond.tetanus', 'proc.limb-hemorrhage-control', 'proc.splinting', 'proc.limb-neurovascular-assessment',
      'proc.wound-dressing', 'proc.external-fixation', 'dev.tourniquet', 'drug.antibiotic-classes', 'drug.inhaled-analgesia', 'fentanyl',
      'find.distal-neurovascular-compromise', 'tool.neurovascular-exam-trainer', 'tool.fracture-description-trainer',
    ],
    sources: ['src.atls-10', 'src.open-fracture-east-2011', 'src.open-fracture-gustilo-1976'],
    review: 'draft',
  },

  // ───────────────────────── 3. Femoral shaft fracture ─────────────────────────
  {
    id: 'skeletal.case.femoral-shaft-fracture',
    system: 'skeletal',
    title: 'Deformed thigh after a road crash',
    teaser: 'A 22-year-old driver trapped briefly, with a thigh that bends where it should not',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '22-year-old man, the restrained driver of a car that left the road and hit a tree. Freed by the fire service after 15 minutes.',
      'History: well. Medicines: none. Allergies: none known.',
      'He was not knocked out and remembers the whole event.',
    ],
    stages: [
      {
        id: 'primary-survey',
        situation: [
          'He is alert and talking in full sentences. His airway is clear and the chest moves equally. There is no external bleeding.',
          'His right thigh is swollen, shortened and angled midway along its length, and he screams if anyone touches it. His pelvis is not tender when gently examined once; his abdomen is soft.',
          'The right knee and lower leg look normal.',
        ],
        vitals: { hr: 118, bp: '116/74', rr: 22, spo2: 98, on: 'room air', gcs: 15, other: ['Pain 10 out of 10', 'Skin pale'] },
        question: 'Why is his heart rate 118, and what does that change?',
        options: [
          {
            text: 'It is pain and fear; once analgesia works it will settle, so circulation can be ignored for now',
            quality: 'harmful',
            feedback: 'Pain does raise the heart rate, but a [[cond.femoral-shaft-fracture|femoral shaft fracture]] can lose a large volume of blood into the thigh, enough to cause shock. Assuming the tachycardia is pain alone is the classic way hidden bleeding is missed. Young adults keep a normal blood pressure until they have lost a lot.',
          },
          {
            text: 'It may be early [[cond.hemorrhagic-shock|hemorrhagic shock]] from bleeding into the thigh; it does not change the immediate plan',
            quality: 'acceptable',
            feedback: 'Recognizing the possible blood loss is the key insight. It should change the plan, though: it calls for early vascular access, a trauma center destination and a pre-alert, alongside splinting.',
          },
          {
            text: 'It is anxiety; coach his breathing and recheck in fifteen minutes',
            quality: 'poor',
            feedback: 'Coaching helps, but a pale young man with a broken femur and a heart rate of 118 needs treatment for possible bleeding and a fast trip, not a fifteen-minute wait.',
          },
          {
            text: 'Treat it as possible blood loss into the thigh: plan early splinting (which reduces bleeding), vascular access and analgesia, rapid transport to a trauma center, and repeated vital signs',
            quality: 'best',
            feedback: 'The thigh can hide a large hematoma. Splinting restores length, which reduces the space the blood can fill and the movement of bone ends that tears vessels, so it is both pain relief and bleeding control. Frequent reassessment catches the trend; one blood pressure reading does not.',
          },
        ],
        after: 'You plan a traction splint and ask your partner to prepare analgesia and access. Before anything touches the leg, you check the foot.',
      },
      {
        id: 'before-splint',
        situation: [
          'You check the right foot: warm, pink, capillary refill 2 seconds, both foot pulses present. He can feel light touch on the top and sole of the foot and can move his toes and ankle.',
          'Your partner has the [[proc.traction-splinting|traction splint]] ready. He is in severe pain.',
        ],
        vitals: { hr: 120, bp: '112/72', rr: 24, spo2: 98, on: 'room air', gcs: 15, other: ['Pain 10 out of 10'] },
        question: 'What do you do next?',
        options: [
          {
            text: 'Give analgesia first (intravenous opioid, [[ketamine]] or [[drug.inhaled-analgesia|inhaled analgesia]] per protocol), document the neurovascular findings, check for contraindications to traction, then apply the splint',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'Analgesia before handling makes the application humane and easier. Recording the pulses, color, sensation and movement before the splint gives you a baseline to compare against afterwards. Traction is contraindicated when the hip, pelvis, knee, lower leg or ankle on that side is also injured, or with a partial amputation; none is present here.',
          },
          {
            text: 'Apply the traction splint immediately; the traction itself is the best analgesia',
            quality: 'acceptable',
            feedback: 'Traction does relieve a lot of femoral fracture pain, and for roles without drug scope the splint is the main pain treatment. Where analgesia is available it is given first or at the same time, because applying the device is very painful.',
          },
          {
            text: 'Apply the traction splint without the neurovascular check, since you can do it in the ambulance',
            quality: 'poor',
            feedback: 'Without a baseline you cannot tell whether a later change was caused by the splint or was there all along. The check takes under a minute and is part of applying any [[proc.splinting|splint]].',
          },
          {
            text: 'Straighten the leg by pulling hard on the foot until it looks normal, then strap both legs together',
            quality: 'harmful',
            feedback: 'Uncontrolled forceful pulling can damage nerves and vessels near the broken bone ends and is very painful. Gentle manual traction is held steadily while a traction device is applied; strapping legs together does not hold a femoral fracture at length.',
          },
        ],
        after: 'With pain controlled, the traction splint is applied and tightened gradually. The thigh looks less swollen and he says the pain is "much better".',
      },
      {
        id: 'after-splint',
        situation: [
          'Ten minutes into transport he says his foot is "tingling" and feels cold. The strap at the ankle hitch looks very tight.',
          'The foot is paler than before and the pulse on the top of the foot is now faint.',
        ],
        vitals: { hr: 112, bp: '110/70', rr: 20, spo2: 98, on: 'room air', gcs: 15, other: ['Right foot pale, capillary refill 4 seconds'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Note the change and hand it over at hospital; the splint must stay as it is',
            quality: 'poor',
            feedback: 'A new deficit after splint application is the reason for the before-and-after check. Recording it without acting leaves a reversible problem untreated for the rest of the transport.',
          },
          {
            text: 'Remove the splint completely and let the leg rest',
            quality: 'harmful',
            feedback: 'Taking the splint off lets the thigh shorten again, the bone ends move, pain returns and bleeding can increase. Adjust the device; do not abandon it.',
          },
          {
            text: 'Recheck the ankle hitch and straps: loosen and re-pad any tight strap, check that traction is not excessive, and repeat the [[proc.limb-neurovascular-assessment|neurovascular check]]; if it does not improve, tell the receiving team now',
            quality: 'best',
            feedback: 'A too-tight ankle strap or excessive traction can compress skin, nerves and vessels. Correcting it usually restores the foot within minutes. If the foot stays poorly perfused, the problem may be a vessel injury at the fracture, which is an emergency for the receiving team.',
          },
          {
            text: 'Increase the traction a little more to straighten the leg completely, as this usually restores pulses',
            quality: 'acceptable',
            feedback: 'Better alignment can restore flow when angulation is kinking a vessel, but here the change followed application of the strap and traction. Check for a tight strap first; excessive traction can itself stretch nerves and vessels.',
          },
        ],
        after: 'Loosening and re-padding the ankle hitch brings the color back and the pulse becomes easy to feel. The tingling fades.',
      },
      {
        id: 'ed',
        situation: [
          'In the emergency department the radiograph shows a displaced midshaft femoral fracture. There are no other injuries on the trauma survey.',
          'He has had two doses of opioid and is comfortable. The orthopedic team plans fixation.',
        ],
        vitals: { hr: 104, bp: '118/72', rr: 18, spo2: 97, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '12.2 g/dL', note: 'early value; may fall further' },
          { id: 'lab.lactate', label: 'Lactate', value: '2.4 mmol/L' },
        ],
        question: 'What is the main reason for early surgical fixation?',
        options: [
          {
            text: 'Early stabilization (usually an intramedullary nail) allows early mobilization and is associated with fewer lung complications, such as [[cond.fat-embolism-syndrome|fat embolism syndrome]] and pneumonia, in a patient stable enough for surgery',
            quality: 'best',
            feedback: 'In a patient who has been resuscitated and is stable, early [[proc.open-reduction-internal-fixation|internal fixation]] of the femur lets him sit up and move, eases pain and reduces the complications of lying in traction. In unstable patients with many injuries, temporary [[proc.external-fixation|external fixation]] first ("damage control") may be chosen; that is a senior team decision.',
          },
          {
            text: 'Surgery should wait until the swelling settles, usually about a week',
            quality: 'poor',
            feedback: 'Waiting for swelling is a principle in some fractures around joints, such as some ankle and tibial plateau fractures, not in femoral shaft fractures. A week in traction raises the risks of clots, pressure injuries, lung complications and deconditioning.',
          },
          {
            text: 'Fixation stops the bleeding, so fluid and blood are no longer needed',
            quality: 'acceptable',
            feedback: 'Stabilizing the fracture does reduce ongoing bleeding, which is one benefit. He still needs his blood count, vital signs and fluid needs followed around and after surgery, because blood loss continues during and after the operation.',
          },
          {
            text: 'Fixation is only for comfort; long-term traction in bed gives the same result for adults',
            quality: 'harmful',
            feedback: 'Prolonged traction in adults is associated with more complications and slower recovery than fixation and is not standard care where surgery is available.',
          },
        ],
        after: 'He has an intramedullary nail inserted the next morning and is sitting out of bed the following day.',
      },
      {
        id: 'day-two',
        situation: [
          'Thirty-six hours after the injury the nurse calls you: he has become confused and restless, and is breathing fast.',
          'His oxygen saturation has dropped. She noticed a few tiny red-purple spots across his upper chest and in his armpits.',
        ],
        vitals: { hr: 122, bp: '124/76', rr: 30, spo2: 88, on: 'room air', temp: 38.1, gcs: 13, other: ['Petechiae on upper chest and axillae'] },
        question: 'What is the most likely diagnosis and first step?',
        options: [
          {
            text: 'Alcohol withdrawal: give a [[drug.benzodiazepines|benzodiazepine]] to settle him',
            quality: 'harmful',
            feedback: 'Withdrawal can cause confusion and a fast heart rate, but it does not explain low oxygen and a petechial rash. Sedating a hypoxic, confused patient can depress his breathing and delay the real diagnosis.',
          },
          {
            text: '[[cond.fat-embolism-syndrome|Fat embolism syndrome]]: give oxygen to correct the [[find.hypoxemia|hypoxemia]], call the senior doctor and critical care, and provide supportive care while other causes such as [[pulmonary-embolism|pulmonary embolism]] are considered',
            quality: 'best',
            feedback: 'Breathing difficulty with low oxygen, new confusion and a petechial rash one to three days after a long-bone fracture is the classic triad of fat embolism syndrome. There is no specific antidote; treatment is supportive (oxygen, ventilatory support if needed, fluids and monitoring). Pulmonary embolism, pneumonia and other causes of confusion are still considered.',
          },
          {
            text: 'Hospital-acquired pneumonia: send a sputum culture and start antibiotics, then review in the morning',
            quality: 'poor',
            feedback: 'Pneumonia is possible after an operation, but the timing, the rash and the confusion fit another diagnosis better. Reviewing "in the morning" is not enough for a saturation of 88% and new confusion.',
          },
          {
            text: 'Give oxygen and reassess; he probably had too much opioid',
            quality: 'acceptable',
            feedback: 'Oxygen is the right first treatment and opioid effect is worth checking. Opioid excess usually causes slow, shallow breathing and small pupils, not fast breathing with a rash, so the diagnosis has to be looked for actively.',
          },
        ],
        after: 'With oxygen and close monitoring in a high-dependency unit he improves over the following days without needing a ventilator.',
      },
    ],
    debrief: {
      diagnosis: 'Closed displaced [[cond.femoral-shaft-fracture|femoral shaft fracture]] with early blood loss, a splint-related neurovascular change, and [[cond.fat-embolism-syndrome|fat embolism syndrome]] on day two.',
      points: [
        'A femoral shaft fracture can hide a large blood loss in the thigh; a fast heart rate is not "just pain" until proven.',
        'Check pulses, color, warmth, sensation and movement before and after any splint, and act on a change ([[proc.limb-neurovascular-assessment]]).',
        'A [[proc.traction-splinting|traction splint]] restores length, eases pain and limits bleeding; it is contraindicated with injuries of the pelvis, hip, knee, lower leg or ankle on that side, or a partial amputation.',
        'Give analgesia before handling the limb.',
        'Early fixation, in a patient stable enough, allows early movement and is associated with fewer lung complications.',
        'Low oxygen, confusion and a petechial rash one to three days after a long-bone fracture suggest fat embolism syndrome; treatment is supportive.',
      ],
      pitfalls: [
        'Pulling hard on the leg, or over-tightening the ankle hitch.',
        'Removing the splint when a strap problem can be corrected.',
        'Sedating a confused, hypoxic patient after a fracture.',
        'Looking only for the petechial rash: it is often faint and may be missing.',
      ],
    },
    refs: [
      'cond.femoral-shaft-fracture', 'cond.hemorrhagic-shock', 'cond.fat-embolism-syndrome', 'proc.traction-splinting', 'proc.splinting', 'proc.limb-neurovascular-assessment',
      'proc.open-reduction-internal-fixation', 'proc.external-fixation', 'anat.bones-of-lower-limb', 'find.limb-deformity', 'find.distal-neurovascular-compromise',
      'drug.inhaled-analgesia', 'ketamine', 'tool.neurovascular-exam-trainer', 'tool.fracture-description-trainer',
    ],
    sources: ['src.atls-10', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 4. Hip fracture in an older adult ─────────────────────────
  {
    id: 'skeletal.case.hip-fracture-older-adult',
    system: 'skeletal',
    title: 'Fall at home with a shortened, rotated leg',
    teaser: 'An 84-year-old found on the kitchen floor by her daughter in the morning',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '84-year-old woman who lives alone. Her daughter found her on the kitchen floor at 8 a.m.; she thinks she fell at about midnight getting a glass of water.',
      'History: [[atrial-fibrillation|atrial fibrillation]], high blood pressure, mild memory problems (manages at home with help for shopping). A wrist fracture after a trip five years ago.',
      'Medicines: [[apixaban]], amlodipine, a diuretic. Allergies: none known.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'She is on a trolley, cold to touch, a little muddled about the time but knows where she is. She complains of pain in the left groin.',
          'Her left leg is [[find.shortened-rotated-leg|shortened and turned outward]], and she cannot lift it off the bed. She has a small bruise on the left side of her forehead.',
          'She says she "just went over" and is not sure whether she tripped or felt dizzy first.',
        ],
        vitals: { hr: 96, bp: '108/64', rr: 18, spo2: 95, on: 'room air', temp: 35.4, gcs: 14, other: ['Irregular pulse', 'Dry mouth'] },
        question: 'Apart from the hip, what else must the first assessment cover?',
        options: [
          {
            text: 'The hip only; the rest can be reviewed after the radiograph confirms the fracture',
            quality: 'poor',
            feedback: 'The [[cond.hip-fracture|hip fracture]] is likely, but in an older adult the fall and the hours on the floor are often more dangerous than the bone. Missing a head injury in someone on an anticoagulant, a cause of collapse, or a long-lie complication changes her outcome.',
          },
          {
            text: 'Why she fell and what the long lie has done: a possible collapse (heart rhythm, blood pressure, glucose), head injury while on [[apixaban]], low body temperature, dehydration, muscle breakdown and pressure damage to the skin',
            quality: 'best',
            feedback: 'A fall needs a cause: [[find.syncope|a faint]], an arrhythmia, low blood pressure from her medicines or infection all change management. She has a head bruise and takes an anticoagulant, which lowers the threshold for brain imaging under head injury rules. Hours on the floor can cause [[cond.hypothermia|hypothermia]], dehydration, [[cond.rhabdomyolysis|rhabdomyolysis]] and [[cond.pressure-injury|pressure injury]].',
          },
          {
            text: 'Her medicines list, so that apixaban can be reversed immediately in preparation for surgery',
            quality: 'acceptable',
            feedback: 'The anticoagulant matters for surgery and for her head, so noting it early is right. Reversal is not automatic: it is reserved for serious bleeding or urgent surgery decided by the team ([[proc.anticoagulant-reversal]]). The wider assessment still comes first.',
          },
          {
            text: 'A full range-of-motion test of the left hip to confirm the fracture clinically',
            quality: 'harmful',
            feedback: 'Moving a fractured hip through its range is very painful and can displace the fracture further. A shortened, externally rotated leg with groin pain and inability to lift it is enough to treat as a fracture until the radiograph.',
          },
        ],
        after: 'An electrocardiogram shows atrial fibrillation at a controlled rate. A head CT is requested under the head injury rules. Blood is drawn and she is warmed.',
      },
      {
        id: 'pain',
        situation: [
          'The radiograph shows a displaced fracture of the left femoral neck. The head CT shows no bleeding.',
          'She grimaces with every movement of the trolley and asks for "something for the pain". She was given acetaminophen by the paramedics.',
        ],
        vitals: { hr: 94, bp: '112/66', rr: 18, spo2: 95, on: 'room air', temp: 36.2, gcs: 14, other: ['Pain 8 out of 10 on movement'] },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.5 mg/dL', note: 'higher than her baseline of 1.0 mg/dL last year' },
          { id: 'lab.creatine-kinase', label: 'Creatine kinase', value: '1,850 U/L', note: 'raised after a long lie' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '11.4 g/dL' },
          { id: 'lab.sodium', label: 'Sodium', value: '133 mmol/L' },
        ],
        question: 'What is the best approach to her pain?',
        options: [
          {
            text: 'Avoid strong pain relief because it may make her confused',
            quality: 'harmful',
            feedback: 'Untreated pain is itself a cause of [[find.delirium|delirium]] in older adults with hip fracture. The aim is effective analgesia that limits sedation, not withholding it.',
          },
          {
            text: 'Regular [[drug.acetaminophen|acetaminophen]], a regional nerve block of the hip (such as a fascia iliaca block) by a trained clinician, and small titrated opioid doses for breakthrough pain, with monitoring',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Combining regular acetaminophen with a nerve block reduces opioid needs and the sedation, constipation and delirium that come with them; hip fracture guidelines support regional analgesia. Small titrated opioid doses cover breakthrough pain. [[drug.nsaids|NSAIDs]] are generally avoided here because of her kidney function and anticoagulant.',
          },
          {
            text: 'Intravenous [[morphine]] titrated to effect, with regular acetaminophen',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Titrated opioid with acetaminophen is effective and widely used. Older patients with reduced kidney function are more sensitive to morphine and its metabolites, so doses are small and monitoring close; adding a nerve block where available spares opioid.',
          },
          {
            text: 'A regular nonsteroidal anti-inflammatory drug, since it avoids opioids',
            quality: 'poor',
            feedback: 'Avoiding opioids is a good aim, but [[drug.nsaids|NSAIDs]] can worsen her kidney injury (creatinine already up) and raise bleeding risk with apixaban. They are usually avoided in this setting.',
          },
        ],
        after: 'After a fascia iliaca block and regular acetaminophen her pain on movement is 3 out of 10. Intravenous fluids are running for the dehydration and raised creatine kinase.',
      },
      {
        id: 'surgery-plan',
        situation: [
          'The orthopedic resident asks when she can go to the operating room. Her last apixaban dose was the evening before the fall.',
          'Her daughter asks whether "at her age, an operation is worth it".',
        ],
        vitals: { hr: 88, bp: '118/70', rr: 16, spo2: 96, on: 'room air', temp: 36.8, gcs: 14 },
        question: 'What is the best plan?',
        options: [
          {
            text: 'Treat her without surgery in bed traction for several weeks because of her age',
            quality: 'harmful',
            feedback: 'Weeks of bed rest in an older adult bring pneumonia, clots, pressure injuries, delirium and loss of independence. Age alone is not a reason to avoid surgery; nonoperative care is reserved for selected patients, such as those near the end of life, after shared decision-making.',
          },
          {
            text: 'Wait until all her blood tests are completely normal, however long it takes',
            quality: 'poor',
            feedback: 'Correcting reversible problems (fluid, sodium, kidney function) matters, but waiting for perfect numbers delays surgery, and delay is associated with worse outcomes. The team optimizes in parallel.',
          },
          {
            text: 'Plan surgery as soon as she is medically optimized, ideally within about 24 to 48 hours, with anesthesia deciding timing around her last apixaban dose; explain to her and her daughter that surgery is usually the best way to relieve pain and get her moving',
            quality: 'best',
            feedback: 'Hip fracture guidelines favor surgery within 24 to 48 hours of admission because longer delay is associated with more complications. For a displaced femoral neck fracture in an older adult, a [[proc.joint-replacement|hip replacement]] (partial or total) is commonly chosen; the surgeon decides. Anticoagulant timing is planned with anesthesia, not used as a reason for long delay. Her wishes and her daughter\'s concerns belong in the discussion.',
          },
          {
            text: 'Book surgery for the next available list and reverse the apixaban now so nothing delays it',
            quality: 'acceptable',
            feedback: 'Prompt surgery is the right aim. Routine reversal of apixaban for a planned hip operation is generally not needed, and reversal agents carry their own risks; the anesthesia team decides based on timing and the type of anesthetic.',
          },
        ],
        after: 'She has a hemiarthroplasty (partial hip replacement) the next afternoon under spinal anesthesia.',
      },
      {
        id: 'delirium',
        situation: [
          'On the first night after surgery she is awake, pulling at her intravenous line and calling for her late husband. In the daytime she had been calm and chatting.',
          'She has not passed urine for eight hours and has not opened her bowels since admission. Her glasses and hearing aids are in her bag.',
        ],
        vitals: { hr: 102, bp: '132/74', rr: 20, spo2: 93, on: 'room air', temp: 37.6, gcs: 13, other: ['Inattentive, fluctuating', 'Bladder palpable'] },
        question: 'What is the best response?',
        options: [
          {
            text: 'Treat it as [[find.delirium|delirium]]: look for causes (pain, urinary retention, constipation, low oxygen, infection, medicines, sodium), return her glasses and hearing aids, involve her daughter, and avoid sedatives unless she is at risk of harm',
            quality: 'best',
            feedback: 'Delirium is common after hip fracture and is a sign of an underlying problem, not a diagnosis to sedate. Here a full bladder and constipation are likely contributors, and a [[proc.bladder-scan|bladder scan]] confirms retention. Orientation aids, familiar people and good sleep help. Sedatives can worsen delirium and are kept for danger.',
          },
          {
            text: 'Give a [[drug.benzodiazepines|benzodiazepine]] so she sleeps through the night',
            quality: 'harmful',
            feedback: 'Benzodiazepines can worsen delirium in older adults (except in specific settings such as alcohol withdrawal) and increase the risk of falls and breathing problems. They do nothing for the causes.',
          },
          {
            text: 'Restrain her arms so she cannot pull out the line',
            quality: 'poor',
            feedback: 'Physical restraint tends to increase agitation and injury and is a last resort under local policy. Removing the cause and having someone stay with her are safer.',
          },
          {
            text: 'Call the doctor to review her, check her oxygen and bladder, and stay with her',
            quality: 'acceptable',
            scope: ['nursing-student', 'er-nurse', 'er-doctor', 'medical-student'],
            feedback: 'Escalating, checking the obvious causes and staying with her are exactly what a nurse does first. A full search for causes and nonmedication measures follows.',
          },
        ],
        after: 'A bladder scan shows retention; a catheter drains a large volume and she settles. Constipation is treated. Her confusion fades over two days.',
      },
      {
        id: 'discharge',
        situation: [
          'On day 6 she is walking with a frame and physiotherapy. She is going to a rehabilitation unit before returning home.',
          'Her daughter asks how to stop "this happening again".',
        ],
        vitals: { hr: 78, bp: '134/76', rr: 16, spo2: 97, on: 'room air', temp: 36.8, gcs: 15 },
        question: 'What should the discharge plan include?',
        options: [
          {
            text: 'A falls assessment (including a review of medicines that cause dizziness), home safety and strength work, and treatment for [[cond.osteoporosis|osteoporosis]] such as a [[drug.bisphosphonates|bisphosphonate]] with [[drug.calcium-and-vitamin-d-supplements|calcium and vitamin D]] where appropriate',
            quality: 'best',
            feedback: 'A hip fracture after a fall from standing height is a fragility fracture: it signals osteoporosis, and she has had one before (the wrist). Osteoporosis guidelines recommend offering treatment after a hip fracture to reduce the risk of the next fracture; a [[proc.bone-density-scan|bone density scan]] can help but should not delay starting. Preventing the next fall matters just as much.',
          },
          {
            text: 'A bone density scan in a year, and decide about treatment then',
            quality: 'poor',
            feedback: 'After a hip fracture the next fracture can come soon. Postponing a decision for a year loses the period of highest risk; treatment is usually started or planned before discharge.',
          },
          {
            text: 'Calcium and vitamin D supplements alone',
            quality: 'acceptable',
            feedback: 'Correcting calcium and vitamin D is part of the plan and often needed before some osteoporosis drugs. On their own they are not enough to treat osteoporosis after a hip fracture.',
          },
          {
            text: 'Advise her to stay in bed or a chair as much as possible to avoid falling again',
            quality: 'harmful',
            feedback: 'Inactivity weakens muscle and bone and increases future falls and fractures. Safe, supported activity and balance training reduce falls.',
          },
        ],
        after: 'She leaves for rehabilitation with a falls plan and bone-protection treatment, and her primary care physician is informed.',
      },
    ],
    debrief: {
      diagnosis: 'Displaced femoral neck [[cond.hip-fracture|hip fracture]] after a fall with a long lie, in an older adult on an anticoagulant, complicated by postoperative [[find.delirium|delirium]] from urinary retention; underlying [[cond.osteoporosis|osteoporosis]].',
      points: [
        'Assess the fall and the long lie, not only the hip: cause of the fall, head injury on an anticoagulant, temperature, fluids, kidney function, creatine kinase and skin.',
        'Give good analgesia: regular acetaminophen, a regional nerve block where available and small titrated opioid doses; untreated pain contributes to delirium.',
        'Surgery within about 24 to 48 hours, once optimized, is the aim; anticoagulant timing is planned rather than used as a reason for long delay.',
        'Delirium after hip fracture means a cause: look for retention, constipation, pain, low oxygen, infection and medicines before any sedative.',
        'A hip fracture from a standing-height fall is a fragility fracture: start bone protection and falls prevention before discharge.',
      ],
      pitfalls: [
        'Withholding pain relief to "avoid confusion".',
        'Delaying surgery for perfect blood tests or routinely reversing a direct oral anticoagulant.',
        'Sedating a delirious patient without looking for a cause.',
        'Discharging without bone protection or a falls plan.',
      ],
    },
    refs: [
      'cond.hip-fracture', 'cond.osteoporosis', 'cond.rhabdomyolysis', 'cond.pressure-injury', 'cond.hypothermia', 'find.shortened-rotated-leg', 'find.delirium',
      'proc.joint-replacement', 'proc.bone-density-scan', 'drug.acetaminophen', 'drug.bisphosphonates', 'drug.calcium-and-vitamin-d-supplements',
      'anat.hip-joint', 'apixaban', 'lab.creatine-kinase',
    ],
    sources: ['src.hip-fracture-aaos-2022', 'src.osteoporosis-bhof-2022', 'src.rhabdo-2009'],
    review: 'draft',
  },

  // ───────────────────────── 5. Anterior shoulder dislocation ─────────────────────────
  {
    id: 'skeletal.case.shoulder-dislocation',
    system: 'skeletal',
    title: 'Shoulder out of place after a tackle',
    teaser: 'A 19-year-old rugby player holding his arm against his body',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 1,
    patient: [
      '19-year-old man, a university rugby player, tackled with his right arm stretched out and pulled backward.',
      'History: well; no previous shoulder injury. Medicines: none. Allergies: none known.',
      'He arrived by car 40 minutes after the injury and last ate three hours ago.',
    ],
    stages: [
      {
        id: 'look-feel',
        situation: [
          'He holds his right forearm with his left hand, the arm slightly away from his side and turned outward. He will not let anyone move it.',
          'The right shoulder looks squared off: the normal rounded outline is lost, and there is a fullness at the front below the collarbone.',
          'He has no neck pain and no other injury.',
        ],
        vitals: { hr: 98, bp: '134/78', rr: 18, spo2: 99, on: 'room air', gcs: 15, other: ['Pain 8 out of 10'] },
        question: 'What must you check and record before anything else is done to the arm?',
        options: [
          {
            text: 'The radial pulse only',
            quality: 'acceptable',
            feedback: 'The pulse is part of the check, and vessel injury is possible, especially in older patients. The nerve most often injured in an anterior dislocation is the axillary nerve, which a pulse check does not test.',
          },
          {
            text: 'Range of movement of the shoulder, by gently moving it in each direction',
            quality: 'harmful',
            feedback: 'Moving a dislocated shoulder through its range is painful and can injure the nerves and vessels stretched around the displaced humeral head. Range of movement is assessed after reduction.',
          },
          {
            text: 'Distal neurovascular status, including sensation over the outer upper arm (the "regimental badge" area supplied by the axillary nerve), the radial pulse, and hand sensation and movement',
            quality: 'best',
            feedback: 'In an anterior [[cond.shoulder-dislocation|shoulder dislocation]] the humeral head sits below and in front of the socket, where it can stretch the [[anat.peripheral-nerves|axillary nerve]]. Testing and recording sensation over the outer upper arm, plus the rest of the [[proc.limb-neurovascular-assessment|limb neurovascular check]], before any reduction shows whether a deficit was caused by the injury or by the treatment.',
          },
          {
            text: 'Nothing yet; a quick reduction now will relieve his pain fastest',
            quality: 'poor',
            feedback: 'Early reduction does help, but without a documented baseline any deficit found later cannot be attributed. The check takes a minute.',
          },
        ],
        after: 'Sensation over the outer upper arm is normal, the radial pulse is strong, and hand sensation and movement are normal. You document all of it.',
      },
      {
        id: 'imaging',
        situation: [
          'This is his first dislocation, from a significant tackle. A colleague wants to reduce it straight away without radiographs to save time.',
        ],
        vitals: { hr: 96, bp: '132/80', rr: 18, spo2: 99, on: 'room air', gcs: 15, other: ['Pain 8 out of 10'] },
        question: 'What is the usual approach to imaging here?',
        options: [
          {
            text: 'A CT scan of the shoulder to plan reduction',
            quality: 'poor',
            feedback: 'CT is used for complex fractures, not routinely before reducing a simple dislocation. It adds radiation and delay without changing the immediate plan here.',
          },
          {
            text: 'Plain [[proc.skeletal-radiography|radiographs]] before reduction to confirm the direction of dislocation and look for an associated fracture, and again after reduction',
            quality: 'best',
            feedback: 'A first-time dislocation after significant force can come with a fracture of the humeral head, neck or the rim of the socket, and some fractures change how, or whether, reduction is attempted in the department. Practice varies: some clinicians skip pre-reduction films in recurrent, low-energy dislocations. Post-reduction films confirm the joint is back in place.',
          },
          {
            text: 'No imaging at all; the clinical picture is clear',
            quality: 'harmful',
            feedback: 'Reducing an undetected fracture-dislocation can displace the fracture, and a missed posterior dislocation is a known error. Imaging confirms the diagnosis and documents the result.',
          },
          {
            text: 'Analgesia now, and radiographs once the pain is controlled',
            quality: 'acceptable',
            feedback: 'Analgesia should not wait for imaging, so this ordering is sensible; give pain relief and send for films. The plan still needs to name post-reduction films.',
          },
        ],
        after: 'Radiographs show an anterior dislocation of the shoulder with no fracture.',
      },
      {
        id: 'reduction',
        situation: [
          'He is still in a lot of pain and very tense. The doctor plans a [[proc.closed-reduction|closed reduction]].',
        ],
        vitals: { hr: 94, bp: '130/78', rr: 18, spo2: 99, on: 'room air', gcs: 15, other: ['Muscle spasm around the shoulder'] },
        question: 'Which approach is safest and most likely to work?',
        options: [
          {
            text: 'Adequate analgesia (and, where needed, procedural sedation or an intra-articular local anesthetic injection by trained staff with monitoring), then a gentle, slow technique such as external rotation or scapular manipulation',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Muscle spasm is the main thing holding the head out of the socket. Relaxation through analgesia, calm coaching and, when needed, sedation with monitoring and airway skills allows gentle techniques to work. Several gentle techniques exist; the choice depends on the clinician\'s experience.',
          },
          {
            text: 'Strong, quick traction on the arm with a foot in the armpit while he is fully awake, to get it done fast',
            quality: 'harmful',
            feedback: 'Forceful techniques without relaxation are painful and can injure nerves, vessels and bone, particularly in older patients. Gentle, slow techniques are preferred.',
          },
          {
            text: 'Intravenous opioid and a gentle technique without sedation, coaching him to relax',
            quality: 'acceptable',
            scope: HOSPITAL_IV,
            feedback: 'Many anterior dislocations reduce with analgesia, coaching and a gentle technique, and this avoids the risks of sedation. If it fails, the next step is better relaxation, not more force.',
          },
          {
            text: 'Put the arm in a sling and refer to the orthopedic clinic next week',
            quality: 'poor',
            feedback: 'The longer a shoulder stays out, the harder it is to reduce and the longer nerves and vessels are stretched. Uncomplicated dislocations are reduced promptly in the emergency department.',
          },
        ],
        after: 'Under procedural sedation with monitoring the shoulder reduces with a gentle external rotation technique and a soft clunk. The rounded contour returns.',
      },
      {
        id: 'after-reduction',
        situation: [
          'He is awake and comfortable. The repeat radiograph shows the humeral head back in the socket.',
          'You repeat the neurovascular check. He now reports reduced sensation over the outer upper arm on the right.',
        ],
        vitals: { hr: 82, bp: '126/76', rr: 16, spo2: 98, on: 'room air', gcs: 15 },
        question: 'What do you do with this new finding?',
        options: [
          {
            text: 'Ignore it; it is from the sedation',
            quality: 'harmful',
            feedback: 'Sedation wears off evenly; it does not produce a patch of numbness over one nerve territory. The finding must be recorded and followed up.',
          },
          {
            text: 'Document it clearly, tell the treating doctor, and arrange orthopedic follow-up so axillary nerve function (sensation and deltoid strength) is reassessed',
            quality: 'best',
            feedback: 'An axillary nerve stretch injury after dislocation is usually a neurapraxia that recovers over weeks to months, but it must be documented and followed. Shoulder movement is limited by pain at first, so deltoid strength is checked again at follow-up. The pre-reduction record shows whether it came from the injury or the reduction.',
          },
          {
            text: 'Redislocate and reduce again with a different technique',
            quality: 'poor',
            feedback: 'The joint is in place on imaging. Repeating the reduction would only add the chance of more injury.',
          },
          {
            text: 'Document it and ask him to mention it at his next appointment',
            quality: 'acceptable',
            feedback: 'Documentation is the essential part. Telling the doctor now, and making sure follow-up specifically checks the nerve, makes it more likely the finding is acted on.',
          },
        ],
        after: 'The deficit is recorded and an orthopedic clinic review is booked.',
      },
      {
        id: 'discharge',
        situation: [
          'He wants to know when he can play again and whether it will happen again.',
        ],
        vitals: { hr: 76, bp: '124/74', rr: 14, spo2: 99, on: 'room air', gcs: 15 },
        question: 'What advice is most accurate?',
        options: [
          {
            text: '"It is fixed now, so you can go back to rugby next weekend."',
            quality: 'harmful',
            feedback: 'The capsule and ligaments that hold the shoulder in need time to heal; an early return to contact sport risks redislocation. Return to play is guided by the orthopedic or sports medicine team after rehabilitation.',
          },
          {
            text: '"Wear the sling for comfort, take simple pain relief, keep your elbow and hand moving, and attend the orthopedic clinic; young people who play contact sport have a higher chance of it happening again, and the clinic will discuss rehabilitation and whether surgery would help."',
            quality: 'best',
            feedback: 'A short period in a sling for comfort, simple analgesia such as [[drug.acetaminophen|acetaminophen]] or an [[drug.nsaids|NSAID]], and early movement of the elbow and hand prevent stiffness. Recurrence is more common in younger patients who play contact sports, and some are offered stabilization surgery; this is a specialist discussion. His nerve finding is followed at the same visit.',
          },
          {
            text: '"Keep the arm strapped to your body without moving it for six weeks."',
            quality: 'poor',
            feedback: 'Long, strict immobilization has not been shown to prevent recurrence reliably and can cause stiffness. The duration of sling use is set by local guidance and the orthopedic team.',
          },
          {
            text: '"Use a sling and follow up in the clinic; they will advise about sport."',
            quality: 'acceptable',
            feedback: 'Correct and safe, but it misses advice about moving the elbow and hand, pain relief, warning signs, and his recurrence risk, all of which he asked about.',
          },
        ],
        after: 'He leaves with a sling, written advice and a clinic appointment that includes a nerve check.',
      },
    ],
    debrief: {
      diagnosis: 'First-time anterior [[cond.shoulder-dislocation|shoulder dislocation]] without fracture, with an axillary nerve sensory deficit found after reduction.',
      points: [
        'Anterior dislocation: arm held slightly away from the body and turned out, a squared-off shoulder and a fullness at the front.',
        'Before any reduction, test and record sensation over the outer upper arm (axillary nerve), the radial pulse, and hand function; repeat afterwards.',
        'Radiographs before and after reduction are usual for a first, high-energy dislocation to exclude fracture; practice varies for recurrent dislocations.',
        'Reduction works through relaxation: analgesia, coaching and procedural sedation where needed, with gentle techniques, never force ([[proc.closed-reduction]]).',
        'Young contact-sport players have a higher recurrence risk; return to play and possible stabilization are specialist decisions.',
      ],
      pitfalls: [
        'Reducing without a documented pre-reduction nerve check.',
        'Using forceful traction on an awake, tense patient.',
        'Missing a posterior dislocation or an associated fracture by not imaging.',
        'Dismissing a new patch of numbness as a sedation effect.',
      ],
    },
    refs: [
      'cond.shoulder-dislocation', 'cond.dislocation', 'anat.shoulder-joint', 'anat.peripheral-nerves', 'proc.closed-reduction', 'proc.skeletal-radiography',
      'proc.limb-neurovascular-assessment', 'proc.musculoskeletal-examination', 'find.joint-instability', 'drug.acetaminophen', 'propofol', 'ketamine',
      'tool.neurovascular-exam-trainer',
    ],
    sources: ['src.atls-10', 'src.openstax-ap2e'],
    review: 'draft',
  },
];

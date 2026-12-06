import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Skeletal cases, part B (plan cases 6–10). Patients are synthetic and every value is a teaching value.
 * Each case follows its canonical condition page. `scope` is typical only: what a role may do varies by
 * jurisdiction, agency, credential, standing order and protocol. No doses: "per local protocol / the drug label".
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 6. Distal radius fracture: description, cast care, fragility ─────────────────────────
  {
    id: 'skeletal.case.wrist-fracture-clinic',
    system: 'skeletal',
    title: 'Painful wrist after a fall onto an outstretched hand',
    teaser: 'A 67-year-old who slipped on a wet kitchen floor and put her hand out',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 1,
    patient: [
      '67-year-old woman, a retired librarian, who walks into an urgent care clinic holding her right forearm against her chest.',
      'History: menopause at 49; mild [[cond.osteoarthritis|osteoarthritis]] of the knees; no previous fractures that she knows of. Her mother had a [[cond.hip-fracture|hip fracture]] at 78.',
      'Medicines: [[drug.acetaminophen|acetaminophen]] for knee pain when needed. No blood thinners.',
      'Allergies: none known. She does not smoke and drinks one glass of wine a week.',
      'Mechanism: slipped on a wet floor an hour ago and landed on her outstretched right hand. She did not hit her head and did not black out.',
    ],
    stages: [
      {
        id: 'first-look',
        situation: [
          'The wrist has a "dinner-fork" shape: a step just above the wrist with the hand shifted backwards ([[find.limb-deformity|deformity]]). It is swollen and bruising is starting.',
          'She has [[find.bony-point-tenderness|bony tenderness]] over the end of the radius. The skin is intact. She is wearing two rings on the right hand.',
          'She rates her pain 7 out of 10 and is otherwise well.',
        ],
        vitals: { hr: 88, bp: '146/84', rr: 16, spo2: 98, on: 'room air', other: ['Fingers pink and warm', 'Alert and oriented'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Send her straight to radiography so the fracture can be seen before anyone touches the arm',
            quality: 'poor',
            feedback: 'Imaging is needed, but the arm must be examined first: the circulation and nerves of the hand, the elbow and the rest of the limb, and the rings that will soon be stuck. A radiograph does not show a [[find.distal-neurovascular-compromise|threatened hand]], and sending an unsplinted, painful arm away delays comfort and safety.',
          },
          {
            text: 'Take off the rings, check the radial pulse, capillary refill and median nerve sensation and movement, examine the elbow and the rest of the arm, then splint, elevate, give analgesia and request radiographs',
            quality: 'best',
            feedback: 'This is [[proc.musculoskeletal-examination|look, feel, move]] plus a documented [[proc.limb-neurovascular-assessment|neurovascular check]] before and after any splint. Rings come off now, before swelling makes that impossible. A [[proc.splinting|splint]] and elevation reduce pain and swelling, and the elbow is examined because a fall on the outstretched hand can injure it too.',
          },
          {
            text: 'Put the arm in a sling, give [[drug.acetaminophen|acetaminophen]], and examine the hand once the radiograph is back',
            quality: 'acceptable',
            feedback: 'Pain relief and support are right and nothing harmful is done. The gap is the order: the neurovascular check and ring removal belong before imaging, so that a change later can be compared with a baseline and the rings are not trapped by swelling.',
          },
          {
            text: 'Pull firmly on the hand to straighten the wrist before the radiograph, so it is less deformed when imaged',
            quality: 'harmful',
            feedback: 'An unplanned pull without imaging, anesthesia or training causes severe pain, can displace the fracture further and can injure the median nerve. [[proc.closed-reduction|Reduction]] is a planned procedure done after imaging, with adequate anesthesia, by someone trained to do it.',
          },
        ],
        after: 'The rings are off, the hand is pink with normal sensation and movement, and the wrist rests in a padded splint on a pillow while she waits for radiographs.',
      },
      {
        id: 'describe-it',
        situation: [
          'The [[proc.skeletal-radiography|radiographs]] (front and side views) are back. You need to hand her over to the orthopedic team by phone.',
          'The radius is broken about 2 cm above the wrist joint; the fracture line does not enter the joint. The far fragment is tilted and shifted towards the back of the hand and the radius is a little shorter than normal. The tip of the ulna (ulnar styloid) is also broken.',
        ],
        results: [
          { label: 'Wrist radiographs', value: 'Distal radius fracture, extra-articular, dorsal angulation and displacement, mild shortening; ulnar styloid fracture', note: 'teaching description' },
        ],
        question: 'Which handover describes the fracture best?',
        options: [
          {
            text: '"She has a Colles\' fracture of the right wrist."',
            quality: 'acceptable',
            feedback: 'The eponym is widely understood and is not wrong here, but it leaves out what decides treatment: displacement, angulation, shortening, joint involvement and whether the skin is intact. Eponyms are also used loosely; a structured description is safer.',
          },
          {
            text: '"She has a broken wrist; please can you come and see the films."',
            quality: 'poor',
            feedback: 'The listener cannot judge urgency or plan from this. A good handover lets the person picture the fracture without seeing it: bone, site, pattern, displacement, open or closed, and the state of the hand.',
          },
          {
            text: '"Undisplaced wrist sprain with a small chip; I plan to discharge her in a wrist support."',
            quality: 'harmful',
            feedback: 'This misreads a displaced, angulated fracture as minor. Discharged in a support, the fracture can heal in a poor position (malunion), with lasting pain, stiffness and weakness. When in doubt, describe what you see and ask.',
          },
          {
            text: '"Closed, extra-articular fracture of the distal right radius about 2 cm above the joint, with dorsal angulation, dorsal displacement and some shortening, plus an ulnar styloid fracture. The hand is neurovascularly intact."',
            quality: 'best',
            feedback: 'This follows the structure taught in [[cond.distal-radius-fracture]] and [[cond.fracture]]: skin (closed), bone and side, site, joint involvement, displacement, angulation, shortening, associated injuries and the neurovascular state. Practice the habit in [[tool.fracture-description-trainer]].',
          },
        ],
        after: 'The orthopedic resident agrees it needs reducing and asks you to arrange it in the department.',
      },
      {
        id: 'reduction',
        situation: [
          'Her pain is controlled with the splint and analgesia. The hand is still neurovascularly intact.',
          'The emergency physician, trained in the procedure, will perform a [[proc.closed-reduction|closed reduction]].',
        ],
        vitals: { hr: 84, bp: '140/80', rr: 16, spo2: 98, on: 'room air' },
        question: 'How is the reduction best done and finished?',
        options: [
          {
            text: 'Reduce it with an appropriate block (for example a hematoma block with a [[drug.local-anesthetics|local anesthetic]], or a regional technique per local practice), hold it in a padded plaster backslab, then repeat the neurovascular check and the radiographs',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Adequate anesthesia makes the reduction possible and humane. A backslab (an incomplete cast held on with a bandage) allows room for swelling in the first days, unlike a full circular cast. Checking the hand and imaging after reduction confirms the position and that nothing was injured in the process.',
          },
          {
            text: 'Splint the wrist as it is and ask orthopedics to reduce it on the next fracture list',
            quality: 'acceptable',
            feedback: 'For an intact hand this can be reasonable in some services, and a delayed reduction is still possible within days. A displaced fracture is usually reduced on the day, though, because the position is easier to restore early and pressure on the median nerve is relieved.',
          },
          {
            text: 'Reduce it and apply a full, tight circular plaster cast at once so the position cannot slip',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'A complete cast applied over a fresh, swelling fracture has no room to expand. Swelling inside it can compress nerves and vessels and, rarely, cause [[cond.compartment-syndrome|compartment syndrome]]. A tight cast is not what holds a reduction; good molding and a split or incomplete cast are.',
          },
          {
            text: 'Reduce it with a quick pull while she breathes [[drug.inhaled-analgesia|inhaled analgesia]], then discharge her without repeat imaging if it looks straighter',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Inhaled analgesia can help short procedures but alone may not allow a controlled reduction. Without a post-reduction radiograph no one knows whether the position is acceptable, and a fracture that slipped back would be found late.',
          },
        ],
        after: 'Post-reduction radiographs show an acceptable position. Her hand is pink and sensation is normal. She goes home in a backslab with written cast-care advice and a fracture clinic appointment in a week.',
      },
      {
        id: 'tight-cast',
        situation: [
          'The next evening she phones the clinic. Her fingers are swollen and tingling, the thumb and index finger feel numb, and the pain is worse than yesterday despite her painkillers.',
          'She has had the arm hanging down by her side most of the day while doing housework.',
        ],
        question: 'What do you tell her?',
        options: [
          {
            text: 'Take more analgesia, keep the hand moving and come to fracture clinic as planned next week',
            quality: 'harmful',
            feedback: 'Rising pain with numbness after a cast are warning signs of [[find.distal-neurovascular-compromise|neurovascular compromise]]: pressure on the median nerve or, rarely, compartment syndrome. More analgesia can mask the one symptom that warns of it. This needs assessment now, not next week.',
          },
          {
            text: 'Raise the hand above heart level and move the fingers, and call back in the morning if it is no better',
            quality: 'poor',
            feedback: 'Elevation and finger movement help ordinary swelling, so the advice itself is good. Numbness and pain out of proportion are not ordinary swelling, though, and waiting overnight risks lasting nerve damage.',
          },
          {
            text: 'Raise the hand above heart level and come back now; on arrival the bandage over the backslab is loosened down to the skin, the hand is re-examined, and if numbness or pain does not settle quickly the orthopedic team reviews her urgently',
            quality: 'best',
            feedback: 'Releasing every layer down to the skin relieves external pressure, and the [[proc.limb-neurovascular-assessment|neurovascular check]] is repeated against yesterday\'s baseline. Pain out of proportion, [[find.pain-on-passive-stretch|pain on passive finger stretch]] or numbness that persists after release needs urgent senior review for nerve compression or [[cond.compartment-syndrome|compartment syndrome]]. Explore how findings evolve in [[tool.neurovascular-exam-trainer]].',
          },
          {
            text: 'Book her into tomorrow afternoon\'s clinic and advise elevation in the meantime',
            quality: 'acceptable',
            feedback: 'She will be seen and the elevation advice is right, so this is better than waiting a week. With numbness already present, though, the delay is longer than it should be; the safer plan is to be seen tonight.',
          },
        ],
        after: 'She returns within the hour. Once the bandage is released her fingers pink up and the numbness fades over 20 minutes. The backslab is re-bandaged loosely and she is reminded to keep the hand raised.',
      },
      {
        id: 'bone-health',
        situation: [
          'One week later at fracture clinic the position has held. She asks, "Was this just bad luck on a wet floor?"',
          'She fell from standing height onto her hand. Her mother had a hip fracture, and she went through menopause at 49.',
        ],
        vitals: { hr: 76, bp: '138/82', other: ['Height today 2 cm less than she remembers'] },
        question: 'What else should this visit include?',
        options: [
          {
            text: 'Explain that a fracture from a standing-height fall is a fragility fracture, and arrange bone-health assessment: risk factors, a [[proc.bone-density-scan|bone density scan]] and treatment discussion per guideline, plus a falls assessment',
            quality: 'best',
            feedback: 'A fall from standing height should not break a healthy adult wrist, so this fracture is a warning sign of [[cond.osteoporosis|osteoporosis]] and of future fractures, including of the hip. Bone-health assessment (with treatment such as [[drug.bisphosphonates|bisphosphonates]] where indicated, and adequate [[drug.calcium-and-vitamin-d-supplements|calcium and vitamin D]]) and falls prevention reduce that risk.',
          },
          {
            text: 'Write to her primary care clinician suggesting a bone-health review when convenient',
            quality: 'acceptable',
            feedback: 'The message is right, and many services work this way. Without a named plan and timescale, though, many patients after a fragility fracture are never assessed; services that arrange it directly (fracture liaison services) close that gap.',
          },
          {
            text: 'Reassure her that it was an accident on a wet floor and that no further tests are needed',
            quality: 'poor',
            feedback: 'The slip explains why she fell, not why the bone broke. Missing the fragility fracture misses the chance to prevent the next one, which may be a [[cond.hip-fracture|hip fracture]].',
          },
          {
            text: 'Advise her to avoid weight-bearing exercise and walking outside to protect her bones from another fall',
            quality: 'harmful',
            feedback: 'Bone responds to load ([[phys.mechanical-loading|mechanical loading]]): inactivity speeds bone loss and muscle weakness, which raises the risk of falling. Safe weight-bearing and balance exercise is part of prevention.',
          },
        ],
        after: 'A bone density scan and falls assessment are booked. The fracture unites in a good position over the following weeks.',
      },
    ],
    debrief: {
      diagnosis: 'Closed, displaced, extra-articular [[cond.distal-radius-fracture|distal radius fracture]] with an ulnar styloid fracture after a standing-height fall: a fragility fracture suggesting [[cond.osteoporosis|osteoporosis]].',
      points: [
        'Examine before imaging: remove rings, record pulse, capillary refill and median nerve function, and check the elbow and the rest of the limb.',
        'Describe a fracture in a fixed order: open or closed, bone and side, site, joint involvement, pattern, displacement, angulation, shortening, associated injuries, neurovascular state.',
        'A [[proc.closed-reduction|reduction]] needs adequate anesthesia, a cast that allows swelling, and a check of the hand and a radiograph afterwards.',
        'Increasing pain or numbness under a cast means: come back now, release the dressing to the skin and re-examine ([[proc.casting|cast care]]).',
        'A fracture from a standing-height fall in an adult over about 50 is a fragility fracture until shown otherwise: arrange bone-health and falls assessment.',
      ],
      pitfalls: [
        'Leaving rings on a swelling hand.',
        'Handing over "a broken wrist" without displacement, angulation or the skin and nerve status.',
        'Treating rising pain in a cast with more analgesia.',
        'Accepting "she slipped" as the full explanation of a fracture in an older adult.',
      ],
    },
    refs: [
      'cond.distal-radius-fracture', 'cond.fracture', 'cond.osteoporosis', 'cond.compartment-syndrome', 'proc.musculoskeletal-examination',
      'proc.limb-neurovascular-assessment', 'proc.skeletal-radiography', 'proc.closed-reduction', 'proc.splinting', 'proc.casting',
      'proc.bone-density-scan', 'drug.bisphosphonates', 'drug.calcium-and-vitamin-d-supplements', 'find.distal-neurovascular-compromise',
      'tool.fracture-description-trainer', 'tool.neurovascular-exam-trainer',
    ],
    sources: ['src.osteoporosis-bhof-2022', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 7. Septic arthritis of the knee ─────────────────────────
  {
    id: 'skeletal.case.septic-arthritis',
    system: 'skeletal',
    title: 'Hot, swollen knee with fever',
    teaser: 'A 63-year-old with gout who says "it is just another attack, but worse"',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '63-year-old man, a self-employed plumber, brought in by his wife.',
      'History: [[cond.gout|gout]] for 8 years with flares in the big toe and once in the ankle; type 2 diabetes; a knee [[cond.osteoarthritis|osteoarthritis]] injection in the same knee six weeks ago.',
      'Medicines: metformin, [[drug.urate-lowering-therapy|allopurinol]] (taken irregularly), [[drug.nsaids|ibuprofen]] he bought for this pain.',
      'Allergies: none known.',
      'This episode: the right knee became painful and swollen two days ago and he now cannot bend it or put weight on it. He has felt hot and shivery since last night.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'The right knee is swollen, warm and red, with a tense [[find.joint-effusion|effusion]]. He holds it slightly bent and resists any movement because of pain.',
          'There is no wound or skin break over the knee. Other joints are normal. He is sweaty and looks unwell.',
          'He says, "It is gout. I just need the strong anti-inflammatories."',
        ],
        vitals: { hr: 104, bp: '132/78', rr: 20, spo2: 97, on: 'room air', temp: 38.6, gcs: 15, other: ['Capillary glucose 14 mmol/L (252 mg/dL)'] },
        question: 'How do you approach this knee?',
        options: [
          {
            text: 'Treat it as gout because of his history: give an anti-inflammatory and arrange review in a few days',
            quality: 'poor',
            feedback: 'A history of gout makes a flare plausible, but a single hot joint with fever is [[cond.septic-arthritis|septic arthritis]] until shown otherwise. Infection destroys cartilage within days, and a recent joint injection and diabetes are risk factors. Labelling it gout without sampling the fluid is how septic joints are missed.',
          },
          {
            text: 'Take blood tests and blood cultures now, and ask the orthopedic team to see him later today about the knee',
            quality: 'acceptable',
            feedback: 'Blood tests ([[panel.cbc]], [[lab.crp]], [[lab.creatinine]], [[lab.lactate]]) and [[lab.blood-culture|blood cultures]] are right and quick. The missing piece is urgency: the joint fluid is the key test, and it should be obtained promptly, not "later today".',
          },
          {
            text: 'Inject a corticosteroid into the knee to settle what is probably a gout flare',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'A corticosteroid injected into an infected joint suppresses the local defenses and can let the infection spread. A joint is never injected while infection is possible; it is aspirated and the fluid examined first.',
          },
          {
            text: 'Treat it as septic arthritis until shown otherwise: screen for sepsis, take blood tests and blood cultures, and arrange urgent [[proc.joint-aspiration|joint aspiration]] before antibiotics if it can be done promptly',
            quality: 'best',
            feedback: 'Aspirating before antibiotics gives the best chance of identifying the organism ([[lab.synovial-fluid-analysis|Gram stain, culture, cell count and crystals]]). Because he is febrile and tachycardic, a [[proc.sepsis-screening|sepsis screen]] is done at the same time: if he is septic or the tap will be delayed, antibiotics are not held back.',
          },
        ],
        after: 'Blood cultures and bloods are taken. The emergency physician, trained in knee aspiration, prepares to tap the joint within the next 20 minutes.',
      },
      {
        id: 'aspirate',
        situation: [
          'The knee is aspirated under sterile conditions. The fluid is cloudy and yellow-grey.',
          'The first results come back within the hour.',
        ],
        vitals: { hr: 108, bp: '126/74', rr: 20, spo2: 97, on: 'room air', temp: 38.8 },
        results: [
          { id: 'lab.synovial-fluid-analysis', label: 'Synovial fluid appearance', value: 'Turbid' },
          { id: 'lab.synovial-fluid-analysis', label: 'Synovial fluid white cell count', value: 'Markedly raised, mostly neutrophils' },
          { id: 'lab.synovial-fluid-analysis', label: 'Gram stain', value: 'No organisms seen' },
          { id: 'lab.synovial-fluid-analysis', label: 'Polarized light microscopy', value: 'A few needle-shaped, negatively birefringent (urate) crystals' },
          { id: 'lab.wbc-count', label: 'Blood white cell count', value: 'Raised' },
          { id: 'lab.crp', label: 'CRP', value: 'Markedly raised' },
        ],
        question: 'How do you read these results?',
        options: [
          {
            text: 'Urate crystals confirm a gout flare, so infection is excluded: start [[colchicine]] and discharge',
            quality: 'harmful',
            feedback: 'Crystals and infection can exist in the same joint, and a negative Gram stain does not exclude infection: many infected joints show no organisms on the stain. Sending him home on gout treatment could cost him the joint or his life if this is septic arthritis.',
          },
          {
            text: 'Infection is still possible: crystals do not exclude it and a negative Gram stain is common in septic arthritis. Start empirical intravenous antibiotics now (choice per local guideline), and refer to orthopedics for joint drainage while cultures are pending',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Turbid fluid with a very high neutrophil count, fever and a recent injection make infection likely whatever the crystals show. Antibiotics start once the samples are taken, and the infected fluid must be removed, by surgical washout or repeated aspiration depending on local practice. Antibiotics are later narrowed to the culture result ([[proc.antimicrobial-stewardship|stewardship]]).',
          },
          {
            text: 'Wait for the culture result before deciding on antibiotics, since the Gram stain is negative',
            quality: 'poor',
            feedback: 'Cultures take a day or more, and an infected joint loses cartilage meanwhile. The decision to treat rests on the whole picture, not on the stain alone.',
          },
          {
            text: 'Start antibiotics, but by mouth, and arrange outpatient orthopedic review tomorrow',
            quality: 'acceptable',
            feedback: 'Starting antibiotics after sampling is the key step, so this is better than waiting. But a febrile patient with a probably infected joint needs intravenous treatment, drainage and admission; an outpatient plan loses the joint washout and the close watch on sepsis.',
          },
        ],
        after: 'The first antibiotic dose is running. While orthopedics are on their way, the nurse reports a change in his observations.',
      },
      {
        id: 'sepsis',
        situation: [
          'He is now shivering violently ([[find.rigors|rigors]]), is slow to answer and has passed little urine since arrival.',
          'His hands are cool and mottled at the fingertips.',
        ],
        vitals: { hr: 122, bp: '88/52', rr: 26, spo2: 94, on: 'room air', temp: 39.4, gcs: 14, other: ['Little urine since arrival'] },
        results: [
          { id: 'lab.lactate', label: 'Lactate', value: '4.1 mmol/L', note: 'raised' },
          { id: 'lab.creatinine', label: 'Creatinine', value: 'Raised compared with his result three months ago' },
        ],
        question: 'What do you do now?',
        options: [
          {
            text: 'Give [[drug.acetaminophen|acetaminophen]] for the fever and recheck the observations in an hour',
            quality: 'poor',
            feedback: 'Treating the temperature does nothing for the low blood pressure, the raised lactate or the falling urine output. An hour of watching is an hour of untreated shock.',
          },
          {
            text: 'Recognize [[cond.sepsis|sepsis]] with hypotension: call the senior clinician, give intravenous [[drug.crystalloids|crystalloid]] boluses with reassessment after each, monitor urine output, repeat the lactate, and involve critical care if the blood pressure does not respond',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Hypotension, a raised [[lab.lactate|lactate]], confusion and little urine mean organ dysfunction from infection ([[proc.sepsis-bundle|sepsis bundle]]). Fluids are given in measured boluses with reassessment, and a vasopressor is considered if the blood pressure stays low despite fluids ([[cond.septic-shock|septic shock]]). The infected joint is the source, so drainage stays urgent ([[proc.source-control|source control]]).',
          },
          {
            text: 'Increase his [[drug.nsaids|ibuprofen]] to control the fever and inflammation',
            quality: 'harmful',
            feedback: 'NSAIDs reduce kidney blood flow and can worsen the [[cond.acute-kidney-injury|acute kidney injury]] that sepsis and low blood pressure are already causing. They also mask fever without treating anything.',
          },
          {
            text: 'Start a bag of intravenous fluid at a maintenance rate and ask the ward team to review him on admission',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Fluid is the right direction, but a maintenance rate is too slow for septic hypotension and handing over without senior review delays escalation. He needs active resuscitation and a senior clinician now.',
          },
        ],
        after: 'After two fluid boluses his blood pressure is 104/64 and he is more alert. The orthopedic team reviews him in the department.',
      },
      {
        id: 'disposition',
        situation: [
          'The orthopedic surgeon agrees septic arthritis is likely. Blood and joint cultures are pending.',
          'His wife asks what happens next and whether his knee will recover.',
        ],
        vitals: { hr: 102, bp: '106/66', rr: 20, spo2: 96, on: 'room air', temp: 38.4, gcs: 15 },
        question: 'What is the right plan?',
        options: [
          {
            text: 'Admit to the ward on intravenous antibiotics alone; drainage only if he does not improve over a week',
            quality: 'poor',
            feedback: 'Antibiotics alone do not clear pus from a closed joint, and a week of infected fluid damages cartilage. Drainage is part of first-line treatment, not a rescue.',
          },
          {
            text: 'Arrange washout tomorrow on the elective list and keep him on oral antibiotics overnight',
            quality: 'acceptable',
            feedback: 'Drainage is planned, which is the essential step. The delay and the oral route are the weaknesses for a patient who was in septic shock an hour ago: intravenous antibiotics and drainage as soon as safely possible are preferred.',
          },
          {
            text: 'Admit him for urgent joint drainage (surgical washout or repeated needle aspiration per the surgeon and local practice), intravenous antibiotics adjusted to the cultures, close sepsis monitoring, glucose control and early physiotherapy; tell his wife honestly that some loss of joint function is possible',
            quality: 'best',
            feedback: 'Removing infected fluid, treating with antibiotics guided by culture, and supporting the organs are the three parts of care. Blood glucose control helps infection control in diabetes, and early movement after drainage limits stiffness. Honest information about the possible outcome is part of good care.',
          },
          {
            text: 'Send him home on oral antibiotics now that his blood pressure is better, with clinic follow-up',
            quality: 'harmful',
            feedback: 'He was in septic shock an hour ago and the joint has not been drained. Discharging him risks recurrent shock and destruction of the joint.',
          },
        ],
        after: 'He goes to theater that evening for arthroscopic washout. Cultures grow Staphylococcus aureus and his antibiotics are adjusted.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.septic-arthritis|Septic arthritis]] of the right knee with coexisting urate crystals, complicated by [[cond.sepsis|sepsis]] with hypotension, in a man with [[cond.gout|gout]], diabetes and a recent joint injection.',
      points: [
        'A single hot, swollen joint is infected until shown otherwise, even in someone with known gout.',
        'Aspirate before antibiotics when it can be done promptly; if the patient is septic or aspiration will be delayed, take blood cultures and start antibiotics without waiting.',
        'Crystals in the fluid and a negative Gram stain do not exclude infection.',
        'Treatment is drainage plus antibiotics guided by culture, with sepsis care when organs are failing.',
        'Never inject a corticosteroid into a joint that might be infected.',
      ],
      pitfalls: [
        'Labelling a hot joint "gout" from the history alone.',
        'Being reassured by a negative Gram stain or by finding crystals.',
        'Using NSAIDs in a septic patient with falling urine output.',
        'Treating fever while missing hypotension and a rising lactate.',
      ],
    },
    refs: [
      'cond.septic-arthritis', 'cond.gout', 'cond.sepsis', 'cond.septic-shock', 'cond.acute-kidney-injury', 'proc.joint-aspiration',
      'lab.synovial-fluid-analysis', 'lab.blood-culture', 'lab.lactate', 'lab.crp', 'proc.sepsis-screening', 'proc.sepsis-bundle',
      'proc.source-control', 'drug.antibiotic-classes', 'drug.crystalloids', 'find.joint-effusion',
    ],
    sources: ['src.septic-arthritis-jama-2007', 'src.sepsis3-2016', 'src.ssc-2021', 'src.stewardship-idsa-2016'],
    review: 'draft',
  },

  // ───────────────────────── 8. Gout flare and long-term urate lowering ─────────────────────────
  {
    id: 'skeletal.case.gout-flare',
    system: 'skeletal',
    title: 'Sudden painful big toe at night',
    teaser: 'A 54-year-old who woke at 3 a.m. unable to bear the bedsheet on his toe',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 1,
    patient: [
      '54-year-old man, a bus driver, seen at his primary care clinic the same morning.',
      'History: high blood pressure; [[cond.chronic-kidney-disease|chronic kidney disease]] (stage 3, stable); a bleeding stomach ulcer five years ago. Two similar but milder toe attacks in the past year that settled on their own.',
      'Medicines: hydrochlorothiazide (a [[drug.thiazide-diuretics|thiazide diuretic]]) and amlodipine for blood pressure.',
      'Allergies: none known. He drinks three or four pints of beer most evenings and is overweight.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'The joint at the base of the right big toe (first metatarsophalangeal joint) is red, shiny, swollen and exquisitely tender. The pain peaked within 12 hours.',
          'He feels well otherwise. There is no skin break, the redness does not spread up the foot, and no other joint is affected.',
        ],
        vitals: { hr: 82, bp: '148/90', rr: 14, spo2: 98, on: 'room air', temp: 37.3 },
        question: 'What matters most in this assessment?',
        options: [
          {
            text: 'Order a serum urate today; if it is normal, gout is ruled out',
            quality: 'poor',
            feedback: 'Serum urate can be normal or even low during a flare, so a normal result does not exclude gout. Urate is most useful measured a few weeks after the flare settles, to guide long-term treatment.',
          },
          {
            text: 'Look actively for features of infection (fever, feeling unwell, a skin break, spreading redness, a prosthetic joint) and of other mimics such as [[cond.cellulitis|cellulitis]]; if infection cannot be excluded, arrange [[proc.joint-aspiration|joint aspiration]]',
            quality: 'best',
            feedback: 'A sudden, very painful, red first toe joint in a man with risk factors is classic [[cond.gout|gout]], and a clinical diagnosis is often reasonable. The one thing not to miss is [[cond.septic-arthritis|septic arthritis]]: when fever, systemic illness or other doubt is present, the joint fluid is examined for crystals and bacteria ([[lab.synovial-fluid-analysis]]).',
          },
          {
            text: 'Diagnose gout from the classic picture and start flare treatment, with advice to return if he develops fever or spreading redness',
            quality: 'acceptable',
            feedback: 'The picture is typical and he is well, so a clinical diagnosis with safety-net advice is common practice. Saying explicitly what would change the diagnosis, and checking for it, makes the decision safer.',
          },
          {
            text: 'Inject a corticosteroid into the toe joint straight away without first considering infection',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Injecting a joint that might be infected can make the infection worse. Joint injection is a reasonable flare treatment only once infection has been reasonably excluded.',
          },
        ],
        after: 'He has no features of infection. You make a clinical diagnosis of a gout flare and turn to treatment.',
      },
      {
        id: 'flare-treatment',
        situation: [
          'His most recent blood tests, three months ago, showed a stable reduced kidney function.',
          'He asks for "the strongest anti-inflammatory you have, like last time a friend gave me".',
        ],
        results: [
          { id: 'lab.egfr', label: 'eGFR (three months ago)', value: '48 mL/min/1.73 m²', note: 'stable reduced kidney function' },
          { label: 'Serum urate today', value: '6.4 mg/dL (381 µmol/L)', note: 'can be falsely reassuring during a flare' },
        ],
        question: 'Which flare treatment plan fits him best?',
        options: [
          {
            text: 'Rest, ice and [[drug.acetaminophen|acetaminophen]] only, and review in a few days',
            quality: 'poor',
            feedback: 'These help but rarely control a severe flare. Effective anti-inflammatory treatment started early shortens the flare; the task is to choose one that suits his kidneys and stomach, not to avoid treatment.',
          },
          {
            text: 'A full-dose [[drug.nsaids|NSAID]] for two weeks, since it worked for his friend',
            quality: 'harmful',
            feedback: 'NSAIDs can worsen kidney function in chronic kidney disease, especially with a diuretic, and his previous bleeding ulcer makes another bleed more likely. This is the option to avoid in him.',
          },
          {
            text: 'Start allopurinol today on its own to bring the urate down',
            quality: 'acceptable',
            feedback: 'He will probably need [[drug.urate-lowering-therapy|urate-lowering therapy]], and some guidelines allow starting it during a flare, but only with anti-inflammatory cover. On its own it does not treat the flare, and starting it can briefly make flares more likely.',
          },
          {
            text: 'Avoid NSAIDs; choose a short course of oral corticosteroid, or low-dose [[colchicine]] with the dose adjusted for his kidney function and checked against his other medicines (doses per the drug label), plus ice and rest, and review once the flare settles',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Colchicine, NSAIDs and corticosteroids all treat flares; the choice depends on the patient. With [[cond.chronic-kidney-disease|chronic kidney disease]] and a past ulcer, NSAIDs are best avoided, colchicine needs kidney-adjusted dosing and an interaction check, and a short corticosteroid course is often suitable. Treatment works best started early.',
          },
        ],
        after: 'He takes a short course of oral corticosteroid and the flare settles over five days. He returns four weeks later.',
      },
      {
        id: 'urate-lowering',
        situation: [
          'This was his third flare in 12 months. He has no visible tophi (lumps of urate under the skin).',
          'A repeat urate now, with the flare settled, is clearly raised. Kidney function is unchanged.',
        ],
        vitals: { bp: '146/88', other: ['Weight unchanged'] },
        results: [
          { label: 'Serum urate (four weeks after the flare)', value: '8.9 mg/dL (529 µmol/L)', note: 'above the usual treatment target' },
          { id: 'lab.egfr', label: 'eGFR', value: '47 mL/min/1.73 m²' },
        ],
        question: 'What do you recommend about long-term treatment?',
        options: [
          {
            text: 'Start allopurinol at a high dose straight away so the urate falls quickly',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'A high starting dose raises the risk of serious allopurinol hypersensitivity, especially with kidney disease, and a rapid fall in urate triggers flares. Guidelines advise a low starting dose with gradual increases.',
          },
          {
            text: 'Treat each flare as it comes and avoid long-term medicines',
            quality: 'poor',
            feedback: 'Frequent flares are an indication for urate lowering in major guidelines. Without it, urate crystals keep building up in joints, with more flares, joint damage, tophi and urate [[cond.kidney-stones|kidney stones]].',
          },
          {
            text: 'Offer [[drug.urate-lowering-therapy|urate-lowering therapy]]: allopurinol started at a low dose and increased gradually to reach a target serum urate (commonly below 6 mg/dL), with flare prophylaxis for the first months, and continued during any flare',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Two or more flares a year is an indication for urate lowering. "Start low, go slow" with a treat-to-target urate dissolves crystals over time while limiting hypersensitivity risk. Low-dose anti-inflammatory prophylaxis covers the early months when flares are more common, and the drug is not stopped during a flare. In some ancestries a genetic test (HLA-B*58:01) is advised before allopurinol.',
          },
          {
            text: 'Refer him to rheumatology to decide on long-term treatment',
            quality: 'acceptable',
            feedback: 'Referral is never wrong, and is right for complicated gout. Uncomplicated recurrent gout is usually started on treatment in primary care, though, and a long wait leaves him having flares in the meantime.',
          },
        ],
        after: 'He starts low-dose allopurinol with low-dose colchicine prophylaxis and a plan to check his urate and kidney function regularly.',
      },
      {
        id: 'risk-factors',
        situation: [
          'He asks what else he can do. "Do I have to give up all meat for ever?"',
          'His blood pressure is above target and he is still taking the thiazide.',
        ],
        question: 'What advice and changes go with his urate-lowering treatment?',
        options: [
          {
            text: 'Review his blood pressure treatment with his prescriber (a thiazide raises urate, and an alternative may suit him), cut down on beer, aim for gradual weight loss, and check his cardiovascular risk',
            quality: 'best',
            feedback: 'Thiazide diuretics raise urate; switching to another blood pressure medicine is often considered. Beer and other alcohol, sugary drinks and excess weight raise urate. Gout travels with high blood pressure, kidney disease and cardiovascular disease, so each deserves attention. Diet helps but rarely replaces medicine.',
          },
          {
            text: 'Explain that a strict purine-free diet can replace his allopurinol',
            quality: 'poor',
            feedback: 'Diet changes lower urate only modestly and strict diets are hard to keep up. They support, but rarely replace, urate-lowering therapy in someone with recurrent flares.',
          },
          {
            text: 'Give general healthy-eating advice and leave his other medicines unchanged',
            quality: 'acceptable',
            feedback: 'Healthy-eating advice is reasonable, but it misses the most specific, changeable factor: the thiazide that is raising his urate, and the beer.',
          },
          {
            text: 'Tell him to stop his blood pressure tablets himself because they cause gout',
            quality: 'harmful',
            feedback: 'Stopping blood pressure treatment without a replacement leaves his hypertension and kidney disease untreated. Any change is made with his prescriber, swapping to an alternative, not stopping.',
          },
        ],
        after: 'His prescriber switches the thiazide to another blood pressure medicine. Over the following months his urate reaches target and the flares stop.',
      },
    ],
    debrief: {
      diagnosis: 'Recurrent [[cond.gout|gout]] presenting as an acute flare of the first metatarsophalangeal joint, in a man with [[cond.chronic-kidney-disease|chronic kidney disease]], a thiazide diuretic and heavy beer intake.',
      points: [
        'A sudden, very painful, red joint, often the big toe, is typical of gout; the mimic not to miss is [[cond.septic-arthritis|septic arthritis]], so aspirate when infection is possible.',
        'Serum urate can be normal during a flare; measure it again a few weeks after the flare settles.',
        'Flare treatment (colchicine, NSAID or corticosteroid) is chosen by the patient\'s kidneys, stomach, heart and other medicines; doses per the drug label.',
        'Recurrent flares, tophi or joint damage call for [[drug.urate-lowering-therapy|urate-lowering therapy]]: start low, increase gradually to a target urate, cover the first months with prophylaxis, and do not stop during a flare.',
        'Look at the causes: thiazide diuretics, alcohol (especially beer), sugary drinks, weight and kidney function.',
      ],
      pitfalls: [
        'Ruling out gout because the urate was normal during the flare.',
        'Prescribing NSAIDs to someone with kidney disease or a past bleeding ulcer.',
        'Starting allopurinol at a high dose, or stopping it during a flare.',
        'Relying on diet alone for recurrent gout.',
      ],
    },
    refs: [
      'cond.gout', 'cond.septic-arthritis', 'cond.cellulitis', 'cond.chronic-kidney-disease', 'cond.kidney-stones', 'drug.urate-lowering-therapy',
      'drug.nsaids', 'colchicine', 'drug.thiazide-diuretics', 'proc.joint-aspiration', 'lab.synovial-fluid-analysis', 'lab.egfr', 'find.joint-pain',
    ],
    sources: ['src.gout-acr-2020', 'src.kdigo-ckd-2024', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 9. Thoracolumbar fracture after a fall from a ladder ─────────────────────────
  {
    id: 'skeletal.case.spinal-fracture-fall',
    system: 'skeletal',
    title: 'Fall from a ladder with midline back pain',
    teaser: 'A 61-year-old found lying in his garden beside a ladder, complaining of back pain',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'medical-student'],
    difficulty: 2,
    patient: [
      '61-year-old man who was clearing a gutter. His neighbor saw him fall about 3 meters (10 feet) and land on his feet, then fall backwards onto his back.',
      'History: high blood pressure. No known [[cond.osteoporosis|osteoporosis]].',
      'Medicines: lisinopril. No blood thinners.',
      'Allergies: penicillin (rash).',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'He is lying on his back on the lawn, awake and talking in full sentences. He did not hit his head and remembers the fall.',
          'He has severe pain in the middle of his back and in both heels. He says, "Let me just get up, I can move my legs."',
          'The scene is safe.',
        ],
        vitals: { hr: 96, bp: '152/88', rr: 20, spo2: 97, on: 'room air', gcs: 15, other: ['Pain 8 out of 10 in mid-back and both heels'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Help him stand and walk slowly to the ambulance, since he can move his legs',
            quality: 'harmful',
            feedback: 'Moving his legs now does not mean the spine is stable. A fall from height with landing on the feet (axial loading) can fracture the spine and the heel bones; walking on an unstable fracture can push bone fragments against the spinal cord or nerve roots and cause permanent damage.',
          },
          {
            text: 'Ask him to lie still, hold his head in line by hand, and do a structured primary survey (airway, breathing, circulation, disability, exposure) before deciding how to move him',
            quality: 'best',
            feedback: 'Life threats come first, and the primary survey finds them. Manual in-line stabilization and a calm instruction not to move limit spinal movement while you assess. The mechanism (a fall from height onto the feet) and pain in the back and heels point to a possible [[cond.spinal-fracture|spinal fracture]].',
          },
          {
            text: 'Fit a cervical collar and strap him onto a long board straight away, then do the assessment in the ambulance',
            quality: 'acceptable',
            feedback: 'He is protected, but the primary survey is delayed and the equipment is chosen before the assessment. Many protocols now use [[proc.spinal-motion-restriction|spinal motion restriction]] guided by assessment, with a scoop stretcher or vacuum mattress for moving rather than prolonged time on a hard board, which causes pain and [[cond.pressure-injury|pressure injury]].',
          },
          {
            text: 'Roll him onto his front to look at his back properly before anything else',
            quality: 'poor',
            feedback: 'The back must be examined, but with a coordinated log roll by a team once the primary survey is done, not by rolling him onto his front. Uncoordinated movement twists the spine and adds nothing urgent.',
          },
        ],
        after: 'The primary survey finds no airway, breathing or circulation problem. His airway is clear, his chest and abdomen are not tender, and his pelvis is not tender.',
      },
      {
        id: 'secondary',
        situation: [
          'A coordinated log roll shows midline tenderness and a small step over the junction of the chest and lumbar spine. There is no bruising elsewhere.',
          'Both heels are swollen and very tender ([[find.inability-to-bear-weight|he could not stand on them]]).',
          'He has full strength in both legs and normal sensation, including around the buttocks and genitals.',
        ],
        vitals: { hr: 92, bp: '148/86', rr: 18, spo2: 98, on: 'room air', gcs: 15 },
        question: 'How do you move him and manage the journey?',
        options: [
          {
            text: 'Keep him lying flat with spinal motion restriction (for example a scoop stretcher onto a vacuum mattress, per protocol), give analgesia per protocol, document a full [[proc.neurological-examination|neurological examination]], pad the heels, and take him to a trauma center',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'Midline tenderness with a palpable step after a significant fall means a possible unstable [[cond.spinal-fracture|thoracolumbar fracture]]: he cannot be cleared at the scene. A documented baseline neurological examination lets everyone see any change later. Good analgesia ([[fentanyl]] or another opioid per protocol) is humane and keeps him still. Heel fractures from axial loading travel with spinal fractures, so a trauma center that can image the whole spine is the right destination.',
          },
          {
            text: 'Restrict movement and transport, giving analgesia but recording only "moves all four limbs"',
            quality: 'acceptable',
            feedback: 'He is moved safely and pain is treated. "Moves all four limbs" is not a neurological examination, though: without recorded strength and sensation levels, a later deterioration cannot be recognized or timed.',
          },
          {
            text: 'Sit him up on the stretcher, because lying flat is painful and his legs work normally',
            quality: 'harmful',
            feedback: 'Sitting flexes and loads the thoracolumbar junction, exactly where the fracture probably is. Normal neurology now does not protect him from a fragment shifting.',
          },
          {
            text: 'Withhold analgesia so the emergency department can examine him without a masked picture',
            quality: 'poor',
            feedback: 'Adequate analgesia does not hide a spinal injury from imaging or a careful examination, and severe pain makes him restless, which increases spinal movement. Pain relief is part of good spinal care.',
          },
        ],
        after: 'He arrives at the trauma center lying flat on a vacuum mattress, comfortable, with an unchanged neurological examination.',
      },
      {
        id: 'imaging',
        situation: [
          'In the emergency department the trauma team repeats the primary survey and the neurological examination: both unchanged.',
          'He still has midline tenderness at the thoracolumbar junction and both heels are swollen.',
        ],
        vitals: { hr: 88, bp: '144/84', rr: 16, spo2: 98, on: 'room air', gcs: 15 },
        question: 'Which imaging plan is best?',
        options: [
          {
            text: 'Plain radiographs of the thoracolumbar spine first, and CT only if they show a fracture',
            quality: 'acceptable',
            feedback: 'Radiographs can show many fractures and remain in use. After a high-energy fall with midline tenderness, CT is more sensitive and shows the fracture pattern needed to judge stability, so many trauma centers go straight to CT.',
          },
          {
            text: 'No imaging is needed because his legs are strong and sensation is normal',
            quality: 'harmful',
            feedback: 'A normal neurological examination does not exclude a fracture, and midline tenderness after a fall from height is exactly the patient who needs imaging. A missed unstable fracture can cause cord injury later.',
          },
          {
            text: 'CT of the spine (with the whole spine imaged, because a second fracture at another level is not rare), radiographs or CT of the heels, and MRI if there is a neurological deficit or concern about the ligaments',
            quality: 'best',
            feedback: '[[proc.musculoskeletal-mri|CT]] shows the bony injury and whether the back of the vertebra is involved, which is central to stability. Fractures at more than one spinal level occur after high-energy falls, so the whole spine is examined. MRI shows the spinal cord, discs and ligaments when they matter for decisions. The heels need their own [[proc.skeletal-radiography|imaging]].',
          },
          {
            text: 'MRI of the lumbar spine only, because it is the most detailed test',
            quality: 'poor',
            feedback: 'MRI is excellent for soft tissue and the cord, but CT is faster and better for bone in acute trauma, and imaging one region alone can miss a second fracture. MRI follows when the cord, nerve roots or ligaments need to be seen.',
          },
        ],
        after: 'CT shows a burst fracture of the first lumbar vertebra (L1), with a fragment of bone pushed back into the spinal canal, and fractures of both heel bones (calcanei). No other spinal fracture is seen. The spine surgeons plan review within hours.',
      },
      {
        id: 'deterioration',
        situation: [
          'Two hours later, while he waits for the spine team, he tells the nurse that his bottom "feels numb" and he has not been able to pass urine despite wanting to.',
          'On examination there is new reduced sensation around the anus and buttocks (saddle area) and some weakness of ankle movements on both sides.',
        ],
        vitals: { hr: 90, bp: '146/86', rr: 16, spo2: 98, on: 'room air', gcs: 15, other: ['Bladder scan shows a large residual volume'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Give high-dose intravenous [[methylprednisolone]] to protect the nerves',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'High-dose corticosteroid for acute spinal cord injury is not routine in most current guidance; its benefit is uncertain and it carries risks such as infection and high blood glucose. Any decision belongs to the spinal team. The time-critical step is decompression assessment.',
          },
          {
            text: 'Insert a urinary catheter and document the findings for the spine team\'s routine review',
            quality: 'acceptable',
            feedback: 'Relieving urinary retention is needed ([[proc.urinary-catheterization|catheterization]]) and documentation is right. Treating the change as routine misses the point: new saddle numbness, retention and leg weakness mean the neural tissue is being compressed now.',
          },
          {
            text: 'Treat this as an emergency: keep strict spinal precautions, repeat and record the full neurological examination including saddle sensation, relieve the bladder by catheter, and call the spine surgeon now for urgent MRI and decompression decision',
            quality: 'best',
            feedback: 'New saddle numbness, urinary retention and bilateral leg weakness point to compression of the lower end of the spinal cord or the [[cond.cauda-equina-syndrome|cauda equina]] by the bone fragment. Outcome depends on time to decompression, so the surgeon is called at once. A recorded examination shows exactly what changed and when ([[cond.spinal-cord-injury|spinal cord injury]]).',
          },
          {
            text: 'Sit him up on a bedpan to help him pass urine',
            quality: 'harmful',
            feedback: 'Sitting him up loads an unstable burst fracture that is already compressing the neural tissue, and could make the deficit worse. The bladder is drained by catheter with him lying flat.',
          },
        ],
        after: 'Urgent MRI confirms compression at L1. He goes to theater the same night for decompression and fixation. Over the following weeks his saddle sensation and bladder function partly recover.',
      },
    ],
    debrief: {
      diagnosis: 'Unstable L1 burst [[cond.spinal-fracture|spinal fracture]] with retropulsed bone causing delayed compression of the lower spinal cord and cauda equina, with bilateral calcaneal fractures, after a fall from height.',
      points: [
        'A fall from height onto the feet loads the spine along its length: look for thoracolumbar and heel fractures together.',
        'Primary survey first; restrict spinal movement guided by assessment, with a scoop stretcher or vacuum mattress for transfers per local protocol.',
        'Midline tenderness or a step after a significant mechanism means the spine cannot be cleared clinically, whatever the leg function.',
        'Record a full [[proc.neurological-examination|neurological examination]] early and repeat it; new saddle numbness, urinary retention or leg weakness is a surgical emergency.',
        'CT is usually the first test after high-energy trauma; image the whole spine because a second fracture can be present. MRI shows the cord and ligaments.',
      ],
      pitfalls: [
        'Letting a patient walk because "the legs work".',
        'Recording "moves all limbs" instead of strength and sensation levels.',
        'Withholding analgesia to "keep the examination clear".',
        'Sitting a patient up to pass urine with a suspected unstable fracture.',
      ],
    },
    refs: [
      'cond.spinal-fracture', 'cond.spinal-cord-injury', 'cond.cauda-equina-syndrome', 'proc.spinal-motion-restriction', 'proc.neurological-examination',
      'proc.musculoskeletal-mri', 'proc.skeletal-radiography', 'proc.urinary-catheterization', 'proc.bladder-scan', 'anat.vertebral-column',
      'phys.spinal-biomechanics', 'find.back-pain', 'fentanyl', 'methylprednisolone',
    ],
    sources: ['src.atls-10', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 10. Fat embolism syndrome on the ward ─────────────────────────
  {
    id: 'skeletal.case.fat-embolism-ward',
    system: 'skeletal',
    title: 'Breathless and confused two days after a femur fracture',
    teaser: 'A 22-year-old on the orthopedic ward who has become muddled and short of breath',
    setting: 'ward',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor', 'respiratory-therapist'],
    difficulty: 3,
    patient: [
      '22-year-old man, a motorcyclist, admitted 40 hours ago with a closed [[cond.femoral-shaft-fracture|femoral shaft fracture]] of the left thigh. No other injuries were found.',
      'The fracture is held in skeletal traction while he waits for fixation, which was postponed because the operating list overran.',
      'Medicines: regular [[drug.acetaminophen|acetaminophen]] and an opioid as needed; [[enoxaparin]] for clot prevention was due to start after surgery.',
      'Allergies: none known. Previously fit and well.',
    ],
    stages: [
      {
        id: 'ward-call',
        situation: [
          'At the 6 a.m. observations the nurse finds him restless, pulling at his traction and not sure where he is ([[find.delirium|acute confusion]]). Last night he was chatting normally.',
          'He is breathing fast and says he cannot get his breath.',
        ],
        vitals: { hr: 124, bp: '118/70', rr: 30, spo2: 86, on: 'room air', temp: 38.1, gcs: 13, other: ['Capillary glucose normal', 'Last opioid dose 7 hours ago'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Assume the opioid has made him confused, hold the next dose and recheck in an hour',
            quality: 'poor',
            feedback: 'Opioids can cause confusion, but his last dose was seven hours ago and opioids slow breathing rather than speed it up. Fast breathing with a low saturation is a new, serious problem that needs assessment now.',
          },
          {
            text: 'Give a dose of a sedative ([[drug.antipsychotics|antipsychotic]] or [[drug.benzodiazepines|benzodiazepine]]) so he stops pulling at the traction',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'His agitation is very likely caused by low oxygen and the illness behind it. Sedating him blunts his breathing and hides the deterioration. Treat the cause; sedation for delirium is a last resort after assessment.',
          },
          {
            text: 'Give oxygen, then ask the doctor to review him on the morning round',
            quality: 'acceptable',
            feedback: 'Oxygen is right and will raise his saturation. Waiting for the round is too slow for new confusion, a breathing rate of 30 and a saturation of 86%: these meet the threshold for an urgent call in most early-warning systems.',
          },
          {
            text: 'Call the rapid response team, sit him up as far as the traction allows, give [[drug.oxygen|oxygen]] to a target saturation, and work through airway, breathing, circulation and disability, including a look at the skin',
            quality: 'best',
            feedback: 'New confusion with fast breathing and [[find.hypoxemia|hypoxemia]] is a deterioration that needs senior help now. A structured assessment finds the cause; the glucose has been checked, and looking at the skin is part of exposure. Oxygen is titrated to a target rather than left at maximum without a plan.',
          },
        ],
        after: 'On oxygen his saturation rises to 93%. Looking at his skin, you find something new.',
      },
      {
        id: 'recognize',
        situation: [
          'There are tiny red-brown spots that do not fade on pressure ([[find.petechiae-and-purpura|petechiae]]) in both armpits, across the upper chest and on the inside of the lower eyelids.',
          'There are fine crackles at both lung bases. The left calf is soft. The thigh dressing is clean.',
        ],
        vitals: { hr: 118, bp: '116/68', rr: 28, spo2: 93, on: '10 L/min via mask', temp: 38.2, gcs: 13 },
        results: [
          { id: 'lab.pao2', label: 'PaO2 (on oxygen)', value: '64 mmHg', note: 'low for the oxygen he is breathing' },
          { id: 'lab.paco2', label: 'PaCO2', value: '31 mmHg', note: 'low: he is breathing fast' },
          { id: 'lab.platelet-count', label: 'Platelets', value: 'Fallen since admission' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: 'Lower than on admission' },
          { label: 'Portable chest radiograph', value: 'Patchy opacities in both lungs', note: 'teaching description' },
        ],
        question: 'How do you put this together, and what next?',
        options: [
          {
            text: 'Recognize the pattern of [[cond.fat-embolism-syndrome|fat embolism syndrome]] (breathing failure, confusion and a petechial rash after a long-bone fracture), while still excluding other causes: arrange imaging for [[pulmonary-embolism|pulmonary embolism]] when he is stable enough, and escalate to critical care',
            quality: 'best',
            feedback: 'The triad after a femoral fracture fits fat embolism, which is a clinical diagnosis with no single confirming test. Pulmonary embolism, pneumonia, aspiration and sepsis can look similar and are treated differently, so they are still looked for ([[proc.chest-ct|CT pulmonary angiography]] when safe). His oxygen need is rising, so critical care is told now.',
          },
          {
            text: 'Arrange a [[proc.ct-head|CT head]] first to explain the confusion',
            quality: 'acceptable',
            feedback: 'A CT head may be needed if confusion persists or focal signs appear, and fat embolism can show changes on brain imaging. But his confusion is explained by the whole picture, and the breathing problem is the immediate danger; brain imaging should not delay respiratory care.',
          },
          {
            text: 'Start full-dose anticoagulation for presumed pulmonary embolism before any imaging',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Pulmonary embolism is a real possibility, but treatment-dose anticoagulation in a patient with a fresh, unfixed femoral fracture and falling hemoglobin carries a bleeding risk, and it does not treat fat embolism. The decision should follow a confirmed diagnosis or a senior risk-benefit judgment.',
          },
          {
            text: 'Send him to the radiology department for a CT scan with a porter and a portable oxygen cylinder',
            quality: 'harmful',
            feedback: 'He is hypoxemic, confused and getting worse. Leaving the ward without monitoring and a clinician able to manage his airway risks an unwitnessed collapse in the scanner. Transfer happens only when he is stable enough, with appropriate escort.',
          },
        ],
        after: 'Critical care is called. While they are on their way, he tires.',
      },
      {
        id: 'worsening',
        situation: [
          'His breathing is now labored, he is more drowsy and he no longer follows instructions reliably.',
        ],
        vitals: { hr: 128, bp: '110/64', rr: 34, spo2: 86, on: '15 L/min non-rebreather mask', gcs: 11, other: ['Using neck muscles to breathe'] },
        question: 'What is the right next step?',
        options: [
          {
            text: 'Transfer to the intensive care unit now with an airway-skilled clinician; prepare for [[proc.endotracheal-intubation|intubation]] and lung-protective [[proc.mechanical-ventilation|mechanical ventilation]], because a falling level of consciousness makes noninvasive support unsafe',
            quality: 'best',
            feedback: 'Severe hypoxemia despite high-flow oxygen, exhaustion and a falling GCS mean his breathing and airway need to be supported. With a GCS of 11 and confusion, mask-based support is risky. The lung injury behaves like [[cond.ards|ARDS]], so ventilation uses small tidal volumes and limited pressures.',
          },
          {
            text: 'Try [[dev.high-flow-nasal-cannula|high-flow nasal oxygen]] on the ward while waiting for the intensive care bed',
            quality: 'acceptable',
            scope: ['er-nurse', 'er-doctor', 'respiratory-therapist'],
            feedback: 'High-flow oxygen can help hypoxemic respiratory failure and is reasonable as a bridge. On a general ward, with a falling consciousness level, it can delay intubation until he is in extremis; it is safest where the team can intubate at once.',
          },
          {
            text: 'Give a high-dose corticosteroid as the specific treatment for fat embolism and continue observation on the ward',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Corticosteroids have been studied to prevent fat embolism, but there is no established specific drug treatment once it develops; care is supportive. Using one in place of escalation delays the support he needs.',
          },
          {
            text: 'Lie him flat to rest and give a sedative to help him tolerate the mask',
            quality: 'harmful',
            feedback: 'Lying flat worsens his oxygenation and a sedative removes the effort that is keeping him breathing; this combination can lead to arrest. Airway and breathing support come from the intensive care team, not sedation on the ward.',
          },
        ],
        after: 'He is intubated in the intensive care unit and ventilated with small tidal volumes. His oxygenation slowly improves over 24 hours.',
      },
      {
        id: 'icu-plan',
        situation: [
          'On day 2 in intensive care his oxygen needs are falling and his blood pressure is stable without support. The petechiae are fading.',
          'The orthopedic and intensive care teams meet to plan his fracture care and the rest of his supportive care.',
        ],
        vitals: { hr: 96, bp: '124/72', rr: 18, spo2: 95, on: 'ventilator, 40% oxygen', other: ['Sedated, ventilated'] },
        results: [
          { id: 'lab.platelet-count', label: 'Platelets', value: 'Recovering' },
          { label: 'CT pulmonary angiography (day 1, once stable)', value: 'No pulmonary embolism; patchy changes in both lungs', note: 'teaching description' },
        ],
        question: 'Which plan is best?',
        options: [
          {
            text: 'Stabilize the femur at a time the orthopedic and intensive care teams agree is safe (temporary [[proc.external-fixation|external fixation]] if he is still unstable, definitive [[proc.open-reduction-internal-fixation|internal fixation]] when physiology allows); continue lung-protective ventilation, give fluids by assessed need, start [[proc.vte-prophylaxis|clot prevention]] when bleeding risk allows, and plan early nutrition and rehabilitation',
            quality: 'best',
            feedback: 'Early stabilization of long-bone fractures is associated with fewer fat embolism and lung complications, and in an unstable patient a quick external fixator can bridge to definitive surgery ("damage control"). Care is otherwise supportive. Immobility after a femoral fracture raises the risk of [[cond.deep-vein-thrombosis|deep vein thrombosis]], so prevention starts as soon as it is safe.',
          },
          {
            text: 'Keep him in traction until he has fully recovered and left intensive care, then fix the femur',
            quality: 'poor',
            feedback: 'Prolonged traction keeps him immobile, prolongs the period when marrow fat can enter the circulation and adds clot, pressure-injury and lung risks. Waiting for full recovery before any stabilization is not the usual approach.',
          },
          {
            text: 'Give generous repeated fluid boluses to keep a high urine output while his lungs recover',
            quality: 'harmful',
            feedback: 'Injured, leaky lungs fill with fluid easily; extra fluid beyond his needs worsens oxygenation and prolongs ventilation. Fluids are given by assessed need, not to a high urine target.',
          },
          {
            text: 'Leave the timing of fixation entirely to the orthopedic team while intensive care focuses only on the lungs',
            quality: 'acceptable',
            feedback: 'Both teams have their expertise, but the decision about when surgery is safe depends on his breathing and circulation as much as on the bone. A joint decision avoids operating too early or waiting too long.',
          },
        ],
        after: 'He has an external fixator placed on day 3 and an intramedullary nail a few days later. He is extubated on day 5 and recovers without lasting neurological problems.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.fat-embolism-syndrome|Fat embolism syndrome]] after a closed [[cond.femoral-shaft-fracture|femoral shaft fracture]] with delayed fixation: hypoxemic respiratory failure, delirium and a petechial rash, with [[pulmonary-embolism|pulmonary embolism]] excluded.',
      points: [
        'Fat embolism usually appears one to three days after a long-bone or pelvic fracture: breathing difficulty, confusion and petechiae in the armpits, upper chest and conjunctivae.',
        'It is a clinical diagnosis of exclusion: still look for pulmonary embolism, pneumonia, aspiration, sepsis and head injury.',
        'New confusion with fast breathing and low saturation on a ward calls for an urgent senior response, not sedation.',
        'Care is supportive: oxygen, early escalation, lung-protective ventilation when needed, careful fluids. There is no proven specific drug.',
        'Early stabilization of long-bone fractures is part of prevention; immobility also raises clot risk, so start prophylaxis when safe.',
      ],
      pitfalls: [
        'Blaming confusion on opioids or "sundowning" in a young patient who is breathing fast.',
        'Sedating an agitated, hypoxemic patient.',
        'Anchoring on pulmonary embolism and anticoagulating without imaging in a patient with a fresh fracture.',
        'Missing the petechiae because the skin and eyelids were not examined.',
      ],
    },
    refs: [
      'cond.fat-embolism-syndrome', 'cond.femoral-shaft-fracture', 'pulmonary-embolism', 'cond.ards', 'cond.deep-vein-thrombosis', 'find.delirium',
      'find.petechiae-and-purpura', 'find.hypoxemia', 'proc.traction-splinting', 'proc.external-fixation', 'proc.open-reduction-internal-fixation',
      'proc.mechanical-ventilation', 'proc.vte-prophylaxis', 'proc.chest-ct', 'lab.platelet-count', 'panel.abg',
    ],
    sources: ['src.atls-10', 'src.ards-berlin-2012', 'src.ardsnet-2000', 'src.pe-esc-2019', 'src.bts-oxygen-2017'],
    review: 'draft',
  },
];

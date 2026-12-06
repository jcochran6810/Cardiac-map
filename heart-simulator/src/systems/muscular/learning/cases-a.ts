import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Muscular cases, part A: five simulated patients. Patients are synthetic and every value is a teaching value.
 * Each case follows its canonical condition page (same priorities and cautions); no drug doses are given.
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const BREATHING_TESTS: PlatformRole[] = ['er-nurse', 'er-doctor', 'respiratory-therapist'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 1. Exertional rhabdomyolysis ─────────────────────────
  {
    id: 'muscular.case.exertional-rhabdomyolysis',
    system: 'muscular',
    title: 'Collapse after an endurance event in the heat',
    teaser: 'A 26-year-old runner with thighs too painful to stand on and urine the color of tea',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '26-year-old man brought by ambulance from the finish area of a half-marathon run on a hot, humid day.',
      'History: healthy; he trained for only four weeks and had a cold last week. No kidney disease, no sickle cell trait that he knows of.',
      'Medicines: ibuprofen taken before the race "to get ahead of the pain". No supplements or other drugs reported.',
      'Allergies: none known.',
      'This episode: his legs gave way after the finish line. The event medical team cooled him and found a temperature of 38.9 °C before transport.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'He is awake, oriented and sweating. He cannot stand because of pain in both thighs ([[find.myalgia|muscle pain]]); the thighs are swollen, firm and tender but the feet are warm with good pulses.',
          'He says he drank "a lot of water" during the race and has not passed urine since the morning.',
          'A capillary glucose taken by the ambulance crew was normal.',
        ],
        vitals: { hr: 118, bp: '104/66', rr: 22, spo2: 98, on: 'room air', temp: 38.4, gcs: 15, other: ['Dry mouth, slow capillary refill', 'No urine passed for about eight hours'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Give him oral fluids and simple pain relief, and let him rest in the waiting area until he can walk',
            quality: 'poor',
            feedback: 'Severe thigh pain with swelling after unaccustomed exertion in heat is more than ordinary [[cond.delayed-onset-muscle-soreness|soreness]], and soreness of that kind starts a day later, not at the finish line. Without blood tests, a monitor and intravenous fluid, [[cond.rhabdomyolysis|muscle breakdown]] and a dangerous potassium level would be found late.',
          },
          {
            text: 'Attach a cardiac monitor and record a 12-lead ECG, place an intravenous line, send blood for [[lab.creatine-kinase|creatine kinase]], [[lab.potassium|potassium]], [[lab.sodium|sodium]] and [[lab.creatinine|creatinine]], ask for a urine sample, and start intravenous [[drug.crystalloids|crystalloid]] per protocol',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'The history points to exertional [[cond.rhabdomyolysis|rhabdomyolysis]] with [[find.hypovolemia|volume depletion]]. The early dangers are a high potassium, which the ECG and the laboratory find, and kidney injury, which early fluid helps to prevent. Sodium is checked at the start because a collapsed endurance athlete who drank a lot of water can also have a low sodium ([[cond.hyponatremia|hyponatremia]]), which changes the fluid plan.',
          },
          {
            text: 'Continue active cooling and recheck his temperature and mental state every few minutes before doing anything else',
            quality: 'acceptable',
            feedback: 'Watching temperature and mental state is right, because [[cond.heat-illness|heat illness]] and muscle breakdown often travel together. He has already been cooled, is fully oriented and is at 38.4 °C, so cooling alone is not enough now: the monitor, blood tests and fluids should start alongside it.',
          },
          {
            text: 'Give another dose of ibuprofen for the thigh pain before any tests are sent',
            quality: 'harmful',
            feedback: 'He is volume depleted and may be releasing myoglobin, and both threaten the kidney. A [[drug.nsaids|nonsteroidal anti-inflammatory drug]] reduces blood flow to the kidney in this state and adds a third injury. Pain is treated with other analgesics while kidney function is unknown.',
          },
        ],
        after: 'He is on a monitor with fluid running. The first ECG shows a fast regular rhythm. He passes 60 mL of urine into a bottle.',
      },
      {
        id: 'urine',
        situation: [
          'The urine is dark brown, like tea or cola ([[find.myoglobinuria|dark urine]]).',
          'The nurse reports the dipstick and the microscopy together.',
        ],
        results: [
          { id: 'lab.urinalysis', label: 'Urine dipstick', value: 'Blood: large. Protein: trace. Leukocytes and nitrite: negative', note: 'the dipstick pad reacts to heme, not only to red cells' },
          { id: 'lab.urine-microscopy', label: 'Urine microscopy', value: 'No red blood cells seen; pigmented granular casts', note: 'heme without red cells' },
        ],
        question: 'How do you read a dipstick that is strongly positive for blood with no red cells under the microscope?',
        options: [
          {
            text: 'As bleeding from a [[cond.kidney-stones|kidney stone]]: arrange imaging of the urinary tract and treat as renal colic',
            quality: 'poor',
            feedback: 'Bleeding in the urinary tract ([[find.hematuria|hematuria]]) puts red cells in the urine, and none were seen. His pain is in the thigh muscles, not the flank. Chasing a stone delays the diagnosis that fits everything.',
          },
          {
            text: 'As a contaminated or faulty sample: discard it and wait for the next one',
            quality: 'poor',
            feedback: 'The mismatch is the finding, not an error. Throwing it away loses the earliest bedside clue and the time that goes with it.',
          },
          {
            text: 'As a [[cond.urinary-tract-infection|urinary tract infection]]: start an antibiotic',
            quality: 'harmful',
            feedback: 'Leukocytes and nitrite are negative and he has no urinary symptoms, so nothing supports infection. An unnecessary antibiotic, some of which are cleared by or harm the kidney, adds risk and gives false reassurance that the dark urine is explained.',
          },
          {
            text: 'As heme pigment in the urine, most likely myoglobin from injured muscle: continue fluids, chase the [[lab.creatine-kinase|creatine kinase]] and [[lab.potassium|potassium]], and measure urine output',
            quality: 'best',
            feedback: 'The dipstick reacts to the heme in myoglobin and in hemoglobin as well as to red cells. Heme without red cells, with painful swollen muscles, means [[find.myoglobinuria|myoglobin in the urine]] until proved otherwise. Myoglobin can injure the kidney tubules ([[cond.acute-tubular-necrosis|acute tubular necrosis]]), more so when urine flow is low, which is why fluid and a measured urine output matter.',
          },
        ],
        after: 'Fluids continue and his urine output is charted hourly. The laboratory telephones with the blood results.',
      },
      {
        id: 'results',
        situation: [
          'He feels a little better but says his lips are tingling and his legs feel heavy.',
          'A repeat ECG shows tall, narrow, pointed T waves in the chest leads that were not present on arrival.',
        ],
        vitals: { hr: 104, bp: '112/70', rr: 20, spo2: 98, on: 'room air', temp: 37.9, gcs: 15 },
        results: [
          { id: 'lab.creatine-kinase', label: 'Creatine kinase', value: '48,000 U/L', note: 'many times the upper limit of the illustrative interval' },
          { id: 'lab.potassium', label: 'Potassium', value: '6.3 mmol/L', note: 'sample not hemolyzed' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.8 mg/dL', note: 'no earlier value to compare' },
          { id: 'lab.sodium', label: 'Sodium', value: '139 mmol/L' },
          { id: 'lab.calcium', label: 'Calcium (total)', value: '7.6 mg/dL', note: 'low' },
          { id: 'lab.phosphate', label: 'Phosphate', value: '5.6 mg/dL', note: 'raised' },
        ],
        question: 'Which result needs action in the next few minutes, and what action?',
        options: [
          {
            text: 'The potassium with ECG changes: treat as [[hyperkalemia]] now per protocol (intravenous calcium to protect the heart, then treatment that moves potassium into cells), keep him on the monitor and call the senior clinician',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'Injured muscle cells release potassium, and an injured kidney cannot clear it. A raised potassium with new peaked T waves is the result that can kill within minutes through an arrhythmia. Calcium ([[calcium-chloride|calcium chloride]] or gluconate, per protocol) steadies the heart muscle without lowering potassium; [[insulin-dextrose|insulin with glucose]] and [[albuterol]] shift potassium into cells for a few hours. Roles that cannot give these call for them at once.',
          },
          {
            text: 'The creatine kinase: it is the highest number, so send a repeat urgently and wait for it before treating anything',
            quality: 'poor',
            feedback: 'Creatine kinase confirms the diagnosis and is followed over days, but the enzyme itself harms nothing. Waiting on it while the potassium and the ECG are abnormal spends the minutes that matter.',
          },
          {
            text: 'The potassium: repeat the sample to confirm it before giving any treatment, in case it is a laboratory artifact',
            quality: 'poor',
            feedback: 'A falsely high potassium from a [[lab.potassium#interferences|hemolyzed sample]] is common, and a repeat is reasonable. Here the sample was not hemolyzed and the ECG has changed, so the result is believed and treated while the repeat is sent.',
          },
          {
            text: 'The calcium: give intravenous calcium until the calcium level is back in the normal interval',
            quality: 'harmful',
            feedback: 'Early in rhabdomyolysis calcium moves into damaged muscle, so the blood level falls ([[cond.hypocalcemia|hypocalcemia]]). During recovery it comes back out. Correcting the number for its own sake risks calcium deposition in muscle and a high calcium later. Calcium is given here for the heart in hyperkalemia or for symptoms such as [[find.tetany|tetany]], not to normalize a value.',
          },
        ],
        after: 'After treatment the T waves become less pointed and a repeat potassium is 5.4 mmol/L. Fluids continue. The senior clinician reviews the plan with you.',
      },
      {
        id: 'ongoing-care',
        situation: [
          'Two hours after arrival his urine is lighter brown and he is passing more of it. His thighs remain swollen and sore, but passive movement of the knees is tolerable and sensation in the feet is normal.',
          'A colleague asks what else belongs in the plan for the next hours.',
        ],
        vitals: { hr: 96, bp: '118/72', rr: 18, spo2: 98, on: 'room air', temp: 37.6, gcs: 15, other: ['Urine output rising, charted hourly'] },
        question: 'Which plan fits best?',
        options: [
          {
            text: 'Add a [[furosemide|loop diuretic]] now to force a higher urine output',
            quality: 'harmful',
            feedback: 'He arrived volume depleted. A diuretic given before the circulation is refilled lowers kidney blood flow further and can worsen the injury. Diuretics have no established role in preventing kidney injury from myoglobin; they are a specialist decision for fluid overload.',
          },
          {
            text: 'Continue fluids and repeat the potassium and creatinine in the morning',
            quality: 'poor',
            feedback: 'The temporary treatments for potassium wear off within hours while muscle keeps releasing it, so a morning check is far too late. A swelling thigh is also not something to leave unexamined overnight.',
          },
          {
            text: 'Continue fluids guided by urine output and repeated examination, repeat [[lab.potassium|potassium]], [[lab.creatinine|creatinine]] and [[lab.creatine-kinase|creatine kinase]] at set intervals, stop anything that harms the kidney, and re-examine the thighs for [[cond.compartment-syndrome|compartment syndrome]]',
            quality: 'best',
            feedback: 'The plan follows the three threats. Potassium can rebound, so it is rechecked within hours with the monitor on. The kidney is protected by fluid, by a watched urine output and by avoiding drugs that injure it; watch also for [[find.fluid-overload|fluid overload]] if urine output falls. Swollen injured muscle inside tight [[anat.fascia-and-compartments|fascia]] can develop compartment syndrome, found by [[find.pain-on-passive-stretch|pain on passive stretch]] and pain out of proportion.',
          },
          {
            text: 'Continue fluids with close monitoring and also ask the senior clinician whether to add sodium bicarbonate to make the urine alkaline',
            quality: 'acceptable',
            feedback: 'The monitoring is right. Alkalinizing the urine with [[sodium-bicarbonate|sodium bicarbonate]] is used in some centers, but its benefit over fluid alone is not established and practice varies, so it is a senior decision and never a substitute for adequate fluid.',
          },
        ],
        after: 'Repeat tests at two hours show potassium 5.1 mmol/L and creatinine 1.7 mg/dL. He asks whether he can go home tonight because he feels better.',
      },
      {
        id: 'disposition',
        situation: [
          'He is comfortable at rest, drinking, and his urine is the color of weak tea.',
          'His partner has arrived and offers to drive him home.',
        ],
        question: 'Where should he be cared for, and what should he hear before he leaves hospital?',
        options: [
          {
            text: 'Admit him, but to a bed without cardiac monitoring because his potassium is now improving',
            quality: 'acceptable',
            feedback: 'Admission is right. The potassium was treated with measures that last only hours and the source is still active, so most teams keep the monitor on until repeated values are stable without treatment.',
          },
          {
            text: 'Discharge him with advice to drink plenty of water and see his own doctor next week',
            quality: 'harmful',
            feedback: 'Creatine kinase often keeps rising for a day or more after the injury, kidney function can worsen after an early improvement, and his potassium has already affected his ECG once. At home none of that would be seen until he was seriously ill.',
          },
          {
            text: 'Admit him to a monitored bed for continued fluids and serial blood tests until creatine kinase is clearly falling and kidney function is stable; before discharge, teach a gradual return to exercise, avoidance of NSAIDs around hard exertion and the warning signs that need urgent review',
            quality: 'best',
            feedback: 'The course is followed by trend, not by one value: creatine kinase peaks and falls over days, and the kidney is watched until it is stable ([[cond.acute-kidney-injury|acute kidney injury]] can need [[proc.hemodialysis|dialysis]] in severe cases). Teaching matters because the triggers here were avoidable: little training, heat, a recent illness and an anti-inflammatory drug. Repeated or unexplained episodes are a reason to look for an underlying [[cond.metabolic-myopathy|metabolic myopathy]].',
          },
          {
            text: 'Keep him in the emergency department for a few more hours of fluid, then discharge if he still feels well',
            quality: 'poor',
            feedback: 'How he feels does not track the risk. A few more hours cannot show whether creatine kinase has peaked or the kidney has recovered.',
          },
        ],
        after: 'He is admitted to a monitored bed. Over three days his creatine kinase falls, his creatinine returns to 1.0 mg/dL and his urine clears.',
      },
    ],
    debrief: {
      diagnosis: 'Exertional [[cond.rhabdomyolysis|rhabdomyolysis]] with [[hyperkalemia]] and early [[cond.acute-kidney-injury|acute kidney injury]], after unaccustomed exertion in heat with volume depletion and NSAID use.',
      points: [
        'Severe muscle pain, swelling and dark urine after exertion mean muscle breakdown until proved otherwise: send [[lab.creatine-kinase|creatine kinase]], [[lab.potassium|potassium]] and [[lab.creatinine|creatinine]] and record an ECG.',
        'A dipstick positive for blood with no red cells on microscopy points to heme pigment, here [[find.myoglobinuria|myoglobin]].',
        'Potassium is the early killer. Treat a raised value with ECG changes at once per protocol and recheck it, because the first treatments only buy hours.',
        'Early intravenous fluid with a watched urine output is the main protection for the kidney; follow the mechanisms in [[tool.rhabdo-ck-trends]].',
        'A low calcium early in the illness is expected and is not corrected for its own sake.',
        'Re-examine swollen muscle for [[cond.compartment-syndrome|compartment syndrome]].',
      ],
      pitfalls: [
        'Calling it ordinary soreness and sending the patient home without a creatine kinase or potassium.',
        'Reading the positive dipstick as bleeding or infection.',
        'Giving NSAIDs or a diuretic to a volume-depleted patient with myoglobin in the urine.',
        'Giving large volumes of fluid to a collapsed endurance athlete without checking the sodium.',
      ],
    },
    refs: ['cond.rhabdomyolysis', 'find.myoglobinuria', 'find.myalgia', 'lab.creatine-kinase', 'lab.potassium', 'lab.urinalysis', 'hyperkalemia', 'cond.acute-kidney-injury', 'cond.compartment-syndrome', 'cond.heat-illness', 'drug.crystalloids', 'tool.rhabdo-ck-trends'],
    sources: ['src.rhabdo-2009', 'src.hyperkalemia-kdigo-2020', 'src.kdigo-aki-2012'],
    review: 'draft',
  },

  // ───────────────────────── 2. Crush injury with entrapment ─────────────────────────
  {
    id: 'muscular.case.crush-injury-entrapment',
    system: 'muscular',
    title: 'Leg trapped under machinery for hours',
    teaser: 'A 41-year-old who is talking calmly with his thigh pinned under a press, and a rescue team ready to lift',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 3,
    patient: [
      '41-year-old man, a factory maintenance worker, found by the morning shift with his left thigh and knee pinned under a fallen machine frame.',
      'He was working alone and thinks he has been trapped for about four hours.',
      'History: healthy. Medicines: none. Allergies: none known.',
      'The technical rescue team has made the frame safe and says it can lift it within minutes of being told to.',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'He is alert and talking, with moderate pain. There is no external bleeding. The trapped leg cannot be seen above mid-calf; the foot is cool, mottled and numb.',
          'The rescue team leader says, "He is stable. We can have this off him in two minutes. Ready?"',
        ],
        vitals: { hr: 96, bp: '132/84', rr: 20, spo2: 98, on: 'room air', gcs: 15, other: ['Trapped about four hours', 'No external bleeding seen'] },
        question: 'What do you tell the rescue team?',
        options: [
          {
            text: '"Lift it now. The sooner the pressure is off the muscle, the better."',
            quality: 'harmful',
            feedback: 'After hours of compression a large muscle mass is injured and its blood flow is cut off. Release lets blood return: fluid pours into the damaged muscle and potassium, acid and myoglobin wash into the circulation. A patient who looked stable can collapse or arrest within minutes. Release is prepared for, not rushed, unless an immediate threat to life forces it.',
          },
          {
            text: '"Hold the lift. I need access to him, a monitor on and fluid running first. We release together on my word."',
            quality: 'best',
            feedback: 'He is stable because the compression is isolating the injured limb. [[cond.crush-syndrome|Crush syndrome]] is the body-wide illness that follows release: [[cond.hemorrhagic-shock|low circulating volume]] as fluid moves into the limb, [[hyperkalemia]] and later kidney injury. A short planned delay to get a monitor, intravenous or [[proc.intraosseous-access|intraosseous]] access and fluid started is the core of [[proc.entrapped-limb-care|care of the entrapped limb]].',
          },
          {
            text: '"Hold the lift until a physician team arrives on scene, however long that takes."',
            quality: 'poor',
            feedback: 'Calling for advanced help early is right, but an open-ended wait adds compression time and more muscle death. Preparation takes minutes. If advanced help is far away, the crew prepares with what its scope allows and takes advice by radio or telephone.',
          },
          {
            text: '"Hold the lift while we give him pain relief and splint what we can reach."',
            quality: 'acceptable',
            feedback: 'Holding the lift is the key decision and analgesia is humane and helps the extrication. The preparation that changes the outcome is still missing: monitoring, access and fluid before the release.',
          },
        ],
        after: 'The lift is held. You reach him from the side, attach the monitor and look for a vein in his free arm.',
      },
      {
        id: 'before-release',
        situation: [
          'The monitor shows a regular rhythm at 96 per minute with normal-looking complexes. A large intravenous line is placed in the right arm.',
          'Medical control is on the telephone. The rescue team is waiting.',
        ],
        vitals: { hr: 96, bp: '130/82', rr: 20, spo2: 98, on: 'room air', gcs: 15 },
        question: 'What do you do before the frame is lifted?',
        options: [
          {
            text: 'Start intravenous isotonic [[drug.crystalloids|crystalloid]] per the crush protocol or medical control, record a baseline ECG rhythm strip, have the treatments for a high potassium drawn up or at hand, apply defibrillator pads, and brief the team on what may happen at release',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'Fluid started before release supports the circulation when plasma moves into the limb and begins to protect the kidney from myoglobin. Many protocols prefer a potassium-free fluid such as normal saline for this reason; follow the local one. A baseline rhythm makes a change at release easy to see, and having treatment for [[hyperkalemia]] and a [[defibrillation|defibrillator]] ready turns a predicted crisis into a rehearsed one. EMT crews monitor, give [[drug.oxygen|oxygen]] as needed and call for advanced care.',
          },
          {
            text: 'Give analgesia, keep him warm, and start the fluid once he is in the ambulance where it is easier',
            quality: 'poor',
            feedback: 'Warmth and analgesia are good care, but the fluid is wanted before and during release, which is the moment the circulation empties into the limb. In the ambulance it is already late.',
          },
          {
            text: 'Apply a [[dev.tourniquet|tourniquet]] high on the thigh and release the frame without any other preparation',
            quality: 'poor',
            feedback: 'Some services apply a tourniquet before release when fluid and monitoring are impossible, to stage the washout; others do not, and evidence is limited. It is never a replacement for access, fluid and a monitor when those can be obtained, and it adds ischemic time. Its clear role is uncontrolled bleeding ([[proc.limb-hemorrhage-control|limb hemorrhage control]]).',
          },
          {
            text: 'Start a fluid that contains potassium at a slow keep-open rate, because his blood pressure is normal',
            quality: 'acceptable',
            feedback: 'Having access and fluid running is far better than nothing. His blood pressure is normal only until release, so protocols give volume ahead of it, and many avoid potassium-containing fluid in crush injury, although practice differs. Ask medical control.',
          },
        ],
        after: 'Fluid is running, pads are on and the team has been briefed. You give the word and the frame is lifted clear.',
      },
      {
        id: 'release',
        situation: [
          'The thigh is pale, tense and swollen with pressure marks and blisters; there is no wound.',
          'Ninety seconds after release he says he feels sick and faint. The monitor complexes become wide, with tall pointed T waves, and the rate slows.',
        ],
        vitals: { hr: 54, bp: '84/50', rr: 24, spo2: 96, on: 'room air', gcs: 14, other: ['Wide complexes and peaked T waves on the monitor', 'Pale and clammy'] },
        question: 'What is happening, and what do you do?',
        options: [
          {
            text: 'Treat it as a faint from pain: lay him flat, raise his legs and wait for it to pass',
            quality: 'poor',
            feedback: 'A simple faint does not widen the complexes or make T waves tall and pointed. The timing, straight after release, and the monitor together point to potassium. Waiting risks cardiac arrest.',
          },
          {
            text: 'Treat presumed [[hyperkalemia]] from the released limb now, per protocol and medical control: intravenous calcium to protect the heart, then treatment that shifts potassium into cells, and give the fluid faster',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'No laboratory is available and none is needed: slowing with wide complexes and peaked T waves just after a crushed limb is released is life-threatening hyperkalemia until proved otherwise. Calcium ([[calcium-chloride|calcium chloride]] or gluconate) acts on the heart within minutes. [[albuterol|Nebulized albuterol]], [[insulin-dextrose|insulin with glucose]] and, in some protocols, [[sodium-bicarbonate|sodium bicarbonate]] move potassium into cells. Fluid treats the fall in blood pressure as plasma enters the limb.',
          },
          {
            text: 'Give [[atropine]] for the slow heart rate',
            quality: 'poor',
            scope: ADVANCED,
            feedback: 'The slow rate is a sign of potassium poisoning the conduction system, not of excess vagal tone. Atropine is unlikely to help and delays the treatment that works.',
          },
          {
            text: 'Give a further large dose of opioid because he is distressed',
            quality: 'harmful',
            scope: ADVANCED,
            feedback: 'His distress comes from a failing circulation. More opioid lowers the blood pressure and breathing further and treats nothing that is wrong.',
          },
        ],
        after: 'Within minutes of calcium and the other treatments the complexes narrow and the rate rises to 88. His blood pressure improves to 104/62 with fluid.',
      },
      {
        id: 'limb-and-transport',
        situation: [
          'He is on the stretcher, more comfortable, with a narrow regular rhythm.',
          'The thigh is tight and very tender. The foot is cool with a weak pulse and reduced sensation.',
          'The nearest hospital is a small community emergency department 10 minutes away; a trauma center with surgical and dialysis services is 30 minutes away.',
        ],
        vitals: { hr: 88, bp: '104/62', rr: 20, spo2: 98, on: 'oxygen by mask', gcs: 15 },
        question: 'How do you care for the limb and where do you take him?',
        options: [
          {
            text: 'Wrap the thigh firmly in an elastic bandage and raise the leg high on pillows to limit swelling',
            quality: 'harmful',
            feedback: 'Injured muscle swelling inside its [[anat.fascia-and-compartments|fascial compartments]] is already short of blood. Compression from outside and raising the limb well above the heart both lower the pressure driving blood into it and can bring on or worsen [[cond.compartment-syndrome|compartment syndrome]].',
          },
          {
            text: 'Go to the nearest emergency department without a pre-alert, since he is now stable',
            quality: 'poor',
            feedback: 'He is stable for now on treatments that last a few hours. He is likely to need repeated potassium treatment, large volumes of fluid, surgical assessment of the limb and possibly dialysis. A hospital that cannot provide these, reached without warning, means a second transfer and lost time. Local trauma triage rules decide; where they allow, he goes to the center that can do all of it.',
          },
          {
            text: 'Pack the limb in ice for the journey to slow the damage',
            quality: 'poor',
            feedback: 'Cooling a limb with poor blood flow narrows the vessels that remain open and can injure the skin. It does not reverse what compression has done.',
          },
          {
            text: 'Splint the limb loosely at about heart level, remove anything tight, record a [[proc.limb-neurovascular-assessment|neurovascular assessment]] and repeat it, keep the monitor and fluid going, and take him to the trauma center with a pre-alert that says "crush injury, four hours, treated for hyperkalemia at release"',
            quality: 'best',
            feedback: 'Heart level keeps blood flowing into the limb without adding swelling. Repeated checks catch a compartment syndrome early; its treatment is [[proc.fasciotomy|fasciotomy]], a surgical decision. The pre-alert gives the hospital the three facts that set its priorities: mechanism, duration and the potassium event. The kidney threat ([[cond.acute-kidney-injury|acute kidney injury]]) comes next and may need [[proc.hemodialysis|dialysis]].',
          },
        ],
        after: 'He is delivered to the trauma center on a monitor with fluid running. His first potassium there is 5.9 mmol/L and his urine is dark brown.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.crush-syndrome|Crush syndrome]]: reperfusion of a thigh compressed for about four hours, with life-threatening [[hyperkalemia]] and low blood pressure at release, and [[cond.rhabdomyolysis|rhabdomyolysis]] with risk of kidney injury and compartment syndrome.',
      points: [
        'A trapped patient who looks stable may be stable because of the compression. The dangerous moment is release.',
        'Prepare before release: monitor, access, fluid started, treatments for a high potassium at hand, pads on, team briefed. See [[proc.entrapped-limb-care]].',
        'Slowing, wide complexes and peaked T waves after release are treated as hyperkalemia at once, without waiting for a laboratory value.',
        'Keep the limb at heart level with nothing tight around it, and repeat the neurovascular checks.',
        'Take the patient where surgery, critical care and dialysis are available, and pre-alert with mechanism, duration and events.',
      ],
      pitfalls: [
        'Letting an eager rescue team lift before anything is in place.',
        'Open-ended waiting on scene for help while compression time grows.',
        'Reading the collapse at release as a faint or as pain.',
        'Bandaging tightly, raising the limb high or icing it.',
      ],
    },
    refs: ['cond.crush-syndrome', 'proc.entrapped-limb-care', 'cond.rhabdomyolysis', 'hyperkalemia', 'cond.compartment-syndrome', 'proc.fasciotomy', 'drug.crystalloids', 'proc.limb-neurovascular-assessment', 'dev.tourniquet', 'lab.potassium', 'tool.rhabdo-ck-trends'],
    sources: ['src.rhabdo-2009', 'src.atls-10', 'src.hyperkalemia-kdigo-2020'],
    review: 'draft',
  },

  // ───────────────────────── 3. Compartment syndrome of the forearm ─────────────────────────
  {
    id: 'muscular.case.compartment-syndrome-forearm',
    system: 'muscular',
    title: 'Increasing forearm pain after a cast was applied',
    teaser: 'A 34-year-old whose pain keeps climbing through the night despite everything on the chart',
    setting: 'ward',
    roles: ['nursing-student', 'medical-student', 'emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '34-year-old woman admitted for observation after a fall from a horse.',
      'Injury: closed [[cond.fracture|fracture]] of both forearm bones on the left, treated eight hours ago with [[proc.closed-reduction|closed reduction]] and a full above-elbow [[proc.casting|cast]].',
      'History: healthy. Medicines: none regular; she has had intravenous [[morphine]] and oral analgesics as charted. Allergies: none known.',
      'It is 02:00 and she has pressed the call bell for the third time in an hour.',
    ],
    stages: [
      {
        id: 'call-bell',
        situation: [
          'She is sitting up holding the cast, tearful, and rates her pain 9 out of 10, "deep, tight and getting worse". An hour ago it was 5 out of 10.',
          'The last opioid dose was 40 minutes ago and "did nothing". The arm is resting on two pillows.',
          'The evening note reads: "Anxious patient, low pain threshold. Fingers pink."',
        ],
        vitals: { hr: 112, bp: '138/86', rr: 20, spo2: 98, on: 'room air', temp: 37.1, gcs: 15 },
        question: 'What do you do now?',
        options: [
          {
            text: 'Examine the hand and fingers now: color, warmth, capillary refill, sensation, active movement, and whether gently straightening her fingers brings on the pain',
            quality: 'best',
            feedback: 'Pain that rises after a fracture has been reduced and held, and that no longer answers to opioid, is [[find.pain-on-passive-stretch|pain out of proportion]]: the earliest and most reliable warning of [[cond.compartment-syndrome|acute compartment syndrome]]. The bedside test is passive stretch of the muscles in the suspect compartment; for the forearm flexors that means straightening the fingers. The examination takes two minutes and decides everything that follows.',
          },
          {
            text: 'Give the next charted opioid dose early and review her in an hour',
            quality: 'harmful',
            feedback: 'More analgesia without an examination hides the one symptom that is warning you, and an hour is a long time for muscle and nerve without blood flow. Analgesia is not withheld from a patient in pain, but it goes with an urgent assessment, never in place of one.',
          },
          {
            text: 'Raise the arm higher on a third pillow, apply an ice pack over the cast and reassure her',
            quality: 'poor',
            feedback: 'Routine elevation helps ordinary swelling. Once compartment syndrome is possible, raising the limb above the heart lowers the pressure pushing blood into the muscle, and reassurance without examination repeats the evening note.',
          },
          {
            text: 'Telephone the on-call orthopedic resident straight away to report escalating pain',
            quality: 'acceptable',
            feedback: 'Escalating early is right and should not be delayed for long. A call that includes your findings on passive stretch, sensation and perfusion is far more likely to bring someone to the bedside quickly, and the examination takes only a couple of minutes.',
          },
        ],
        after: 'You examine her hand under good light.',
      },
      {
        id: 'findings',
        situation: [
          'The fingers are swollen but pink and warm, with a capillary refill of two seconds. You can feel a radial pulse through the cast window.',
          'She has tingling over the palm and the fingers. She can wiggle the fingers a little. When you gently straighten them she cries out and pulls away.',
          'The exposed forearm at the edge of the cast feels tense.',
        ],
        question: 'What is the right action at the bedside?',
        options: [
          {
            text: 'Record "pulse present, fingers pink" and continue hourly observations',
            quality: 'harmful',
            feedback: 'A pulse and pink fingers do not exclude compartment syndrome. Pressure inside the compartment stops flow through the small vessels of muscle and nerve long before it is high enough to close a main artery. Loss of the pulse and paralysis are late signs, seen when damage is already done.',
          },
          {
            text: 'Lower the arm to heart level and call the orthopedic team, leaving the cast untouched until they arrive',
            quality: 'acceptable',
            feedback: 'Positioning and the urgent call are right. Leaving a rigid, encircling cast in place while waiting keeps the pressure on; releasing it is the one thing at the bedside that can lower compartment pressure, and it is done as soon as someone permitted to do it is present.',
          },
          {
            text: 'Lower the arm to heart level, have the cast and all the padding under it split along its whole length down to skin per local policy, and call the orthopedic surgeon to the bedside urgently',
            quality: 'best',
            feedback: 'Anything that encircles a swelling limb adds to the pressure, and the padding and stockinette can constrict as much as the plaster, so the split goes through every layer until skin is seen. Heart level keeps blood flowing in without adding swelling. Who may split a cast differs between hospitals; if it is not within your role, the person who can is called at the same moment as the surgeon. The fracture position matters less than the muscle.',
          },
          {
            text: 'Ask for a [[proc.skeletal-radiography|radiograph]] to see whether the fracture has slipped inside the cast',
            quality: 'poor',
            feedback: 'A slipped fracture can hurt, but it does not explain tingling, a tense forearm and severe pain on passive stretch. A trip to radiology spends time and leaves the constriction in place.',
          },
        ],
        after: 'The cast and padding are split down to skin and spread. The forearm is swollen and hard. Her pain eases from 9 to 7 for a few minutes, then climbs again.',
      },
      {
        id: 'not-settling',
        situation: [
          'Twenty minutes after the cast was split the pain is 9 out of 10 again. The tingling has spread and she now cannot feel light touch on the fingertips; finger movement is weaker.',
          'The orthopedic resident answers by telephone from the operating room: "If she has a pulse it can wait until I finish this case, maybe two hours. Or get a pressure measurement first."',
        ],
        vitals: { hr: 116, bp: '134/84', rr: 22, spo2: 98, on: 'room air', gcs: 15 },
        question: 'How do you respond?',
        options: [
          {
            text: 'State the findings plainly: pain out of proportion, pain on passive stretch, a tense compartment and worsening sensation and movement despite splitting the cast. Say that you are concerned about compartment syndrome and need a surgeon at the bedside now, and escalate to the attending surgeon and the charge nurse if no one can come',
            quality: 'best',
            feedback: 'This is a clinical diagnosis and a surgical emergency: muscle and nerve damage becomes permanent within hours, and the clock started before the call bell. [[proc.compartment-pressure-measurement|Pressure measurement]] helps when the examination is unreliable, for example in an unconscious patient; with a clear picture like this, waiting for a number only delays [[proc.fasciotomy|fasciotomy]]. Using the escalation pathway when the first answer is unsafe is part of the job.',
          },
          {
            text: 'Accept the plan and recheck the pulse every 15 minutes until the resident is free',
            quality: 'harmful',
            feedback: 'The pulse is the wrong sign to watch, and two more hours on top of the hours already passed can mean dead forearm muscle, a contracted, weak hand and [[cond.rhabdomyolysis|rhabdomyolysis]]. A plan that rests on "she has a pulse" has to be challenged.',
          },
          {
            text: 'Arrange a compartment pressure measurement and call the resident back with the number',
            quality: 'poor',
            feedback: 'On a ward at night the equipment and a trained operator are rarely at hand, and the result would not change what a clear examination already shows. The time is better spent getting a surgeon to the bedside.',
          },
          {
            text: 'Ask the anesthesia team for a nerve block of the arm so that she is comfortable while she waits',
            quality: 'poor',
            feedback: 'A dense nerve block takes away pain and sensation, which are the signs being followed, and does nothing for the pressure. Regional anesthesia in a limb at risk is a decision for the surgical and anesthesia teams together, not a way to make waiting easier.',
          },
        ],
        after: 'The attending surgeon is called and comes to the ward within fifteen minutes. She examines the arm and books the operating room.',
      },
      {
        id: 'preparing',
        situation: [
          'The surgeon confirms acute compartment syndrome of the forearm and plans an emergency fasciotomy.',
          'The operating room will be ready in 30 minutes. The patient last ate at 19:00.',
        ],
        question: 'How do you look after her in the meantime?',
        options: [
          {
            text: 'Rewrap the split cast firmly with an elastic bandage so that the fracture stays in position for surgery',
            quality: 'harmful',
            feedback: 'Rewrapping puts back the constriction that was just removed. The fracture can be stabilized again in the operating room; lost muscle cannot be recovered.',
          },
          {
            text: 'Keep her nil by mouth, the arm at heart level with nothing encircling it, give analgesia as prescribed, keep intravenous fluid running as ordered, repeat and record the [[proc.limb-neurovascular-assessment|neurovascular assessment]] with times, and have the preoperative checks ready',
            quality: 'best',
            feedback: 'Every item either protects the muscle or shortens the path to surgery. With the decision made, pain is treated fully. A timed record of findings matters for care and for the later account of events. Fluid supports blood pressure, which is half of the pressure difference that perfuses the compartment, and protects the kidney if muscle is already breaking down.',
          },
          {
            text: 'Keep her nil by mouth and comfortable, and stop the limb checks since the diagnosis has been made',
            quality: 'acceptable',
            feedback: 'Preparation for surgery is right. Checks still matter: a change such as a cold, pale hand would mean arterial injury or progression and should reach the surgeon before the operation, not during it.',
          },
          {
            text: 'Raise the arm high in a sling on a drip stand to reduce the swelling before surgery',
            quality: 'poor',
            feedback: 'High elevation lowers arterial pressure in the limb and so lowers perfusion of a compartment that is already short of blood. Heart level is the position until the fascia is opened.',
          },
        ],
        after: 'She goes to the operating room 35 minutes later. The forearm compartments are opened; the muscle bulges out, dusky but contracting, and it pinks up over minutes.',
      },
      {
        id: 'after-surgery',
        situation: [
          'Six hours after surgery she is back on the ward with the wounds left open under dressings. Her pain is controlled and sensation in the fingers is returning.',
          'Her urine in the catheter bag is dark, the color of tea, and the volume over the last two hours is low.',
        ],
        vitals: { hr: 98, bp: '116/70', rr: 18, spo2: 98, on: 'room air', temp: 37.4, gcs: 15, other: ['Urine output low for two hours', 'Dark brown urine'] },
        question: 'What does the urine mean and what do you do?',
        options: [
          {
            text: 'It is concentrated urine after fasting for surgery: encourage oral fluids and check again in the morning',
            quality: 'poor',
            feedback: 'Concentrated urine is dark yellow, not brown. After hours of muscle ischemia the safer reading is pigment from muscle, and the morning is too late to find a rising potassium.',
          },
          {
            text: 'It suggests bleeding from the catheter: flush the catheter and observe',
            quality: 'poor',
            feedback: 'Catheter trauma gives red or pink urine, often with clots. Brown urine with a low output after muscle injury needs a blood test and a dipstick, not a flush.',
          },
          {
            text: 'It suggests myoglobin from injured muscle: tell the surgical team now, and expect [[lab.creatine-kinase|creatine kinase]], [[lab.potassium|potassium]] and [[lab.creatinine|creatinine]], a urine dipstick, an ECG if potassium is raised, and more intravenous fluid with hourly urine output',
            quality: 'best',
            feedback: 'Muscle that was without blood flow releases myoglobin and potassium when flow returns after fasciotomy, the same reperfusion problem as in [[cond.crush-syndrome|crush syndrome]] on a smaller scale. [[find.myoglobinuria|Dark urine]] with [[find.oliguria|low urine output]] is the cue to look for [[cond.rhabdomyolysis|rhabdomyolysis]] and to protect the kidney early with fluid.',
          },
          {
            text: 'Ask for a diuretic to bring the urine output back up',
            quality: 'harmful',
            feedback: 'A low output here is more likely to mean too little circulating volume and pigment in the tubules than too much fluid. A diuretic without assessment can worsen [[cond.acute-kidney-injury|kidney injury]].',
          },
        ],
        after: 'Creatine kinase is markedly raised and potassium is at the upper end of the interval. With more fluid her urine output recovers and clears over two days. The wounds are closed later in the week.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.compartment-syndrome|Acute compartment syndrome]] of the forearm after a both-bone fracture and a full cast, treated by emergency [[proc.fasciotomy|fasciotomy]], with mild [[cond.rhabdomyolysis|rhabdomyolysis]] afterwards.',
      points: [
        'Pain out of proportion to the injury, rising despite opioid, and [[find.pain-on-passive-stretch|pain on passive stretch]] are the early signs. Believe them.',
        'A pulse, warm fingers and normal capillary refill do not exclude compartment syndrome; pulselessness and paralysis are late.',
        'First aid is to remove everything that encircles the limb, through all layers to skin, and to keep the limb at heart level: not raised high.',
        'It is a clinical diagnosis. Pressure measurement is for unclear cases and patients who cannot report pain, and must not delay surgery when the picture is clear.',
        'Escalate past an unsafe answer, and record findings with times.',
        'After fasciotomy, watch the urine, creatine kinase and potassium for reperfusion injury.',
      ],
      pitfalls: [
        'Labeling the patient anxious or as having a low pain threshold without examining the limb.',
        'Giving more analgesia or a nerve block in place of an assessment.',
        'Splitting the plaster but leaving the padding intact.',
        'Elevating and icing a limb that may have compartment syndrome.',
      ],
    },
    refs: ['cond.compartment-syndrome', 'find.pain-on-passive-stretch', 'anat.fascia-and-compartments', 'proc.compartment-pressure-measurement', 'proc.fasciotomy', 'proc.limb-neurovascular-assessment', 'proc.casting', 'cond.fracture', 'cond.rhabdomyolysis', 'find.myoglobinuria', 'lab.creatine-kinase'],
    sources: ['src.atls-10', 'src.rhabdo-2009'],
    review: 'draft',
  },

  // ───────────────────────── 4. Myasthenic crisis ─────────────────────────
  {
    id: 'muscular.case.myasthenic-crisis',
    system: 'muscular',
    title: 'Known myasthenia with a weak voice and shallow breathing',
    teaser: 'A 58-year-old who looks calm, speaks softly through her nose and has a normal oxygen saturation',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor', 'respiratory-therapist'],
    difficulty: 3,
    patient: [
      '58-year-old woman brought by her husband because her speech and swallowing have worsened over three days.',
      'History: generalized [[cond.myasthenia-gravis|myasthenia gravis]] for four years, with [[find.fatigable-weakness|drooping eyelids and double vision]] at the end of the day. One previous admission, without ventilation.',
      'Medicines: an [[drug.acetylcholinesterase-inhibitors|acetylcholinesterase inhibitor]] (pyridostigmine) and a low dose of a corticosteroid. Five days ago an urgent care clinic started a fluoroquinolone antibiotic for a [[cond.urinary-tract-infection|urinary tract infection]].',
      'Allergies: none known. She does not smoke.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'She sits upright and still. Her voice is quiet and nasal, and she pauses to breathe in the middle of sentences. Both eyelids droop. Saliva pools in her mouth and she dabs it with a tissue ([[find.bulbar-weakness|bulbar weakness]]).',
          'Her breaths are fast and shallow. When she lies back for the ECG her abdomen moves inward as she breathes in, and she asks to sit up again.',
          'The triage note reads: "Saturation 96%, no distress. Suitable for the waiting room."',
        ],
        vitals: { hr: 104, bp: '142/86', rr: 28, spo2: 96, on: 'room air', temp: 37.6, gcs: 15, other: ['Counts aloud to 12 on one breath', 'Cannot lift her head off the pillow against light resistance'] },
        question: 'How do you assess her breathing?',
        options: [
          {
            text: 'Rely on [[proc.pulse-oximetry|pulse oximetry]] and observe her in the waiting room, since her saturation is normal and she is not struggling',
            quality: 'harmful',
            feedback: 'Weak muscles cannot produce the visible struggle that other breathless patients show, so calm does not mean safe. Saturation stays normal until late because the first failure is of ventilation, with carbon dioxide rising, not of oxygenation. Patients in [[cond.myasthenic-crisis|myasthenic crisis]] can stop breathing with little warning.',
          },
          {
            text: 'Give high-concentration oxygen by mask and reassess her saturation in 30 minutes',
            quality: 'poor',
            feedback: 'Her saturation is already normal, so oxygen adds nothing now and makes the number even less useful as a warning. The question is how strong the breathing muscles are, and oxygen does not answer it.',
          },
          {
            text: 'Send an arterial blood gas and base the decision on that result alone',
            quality: 'acceptable',
            feedback: 'A gas ([[panel.abg]]) is useful and a raised [[lab.paco2|PaCO2]] would confirm failure. But carbon dioxide rises late in neuromuscular weakness, so a normal gas does not show she is safe. It is read with bedside measurements of muscle strength, repeated over time.',
          },
          {
            text: 'Move her to a monitored resuscitation bay, sit her upright, and measure [[proc.bedside-respiratory-muscle-testing|vital capacity and inspiratory force]] now, to be repeated at set intervals; call the senior clinician and have suction ready',
            quality: 'best',
            scope: BREATHING_TESTS,
            feedback: 'Nasal speech, pooled saliva, a weak neck, a short single-breath count and the abdomen moving inward on inspiration (a weak [[find.respiratory-muscle-weakness|diaphragm]]) all say the breathing and swallowing muscles are failing. Vital capacity and inspiratory force measure this directly, and the trend over hours is what guides the decision to ventilate. Weak facial muscles can cause a mask leak and a falsely low reading, so technique matters. Roles that do not perform the tests count her single-breath number, stay with her and call for them.',
          },
        ],
        after: 'She is moved to a monitored bay. The respiratory therapist measures her breathing with a tight-fitting mask.',
      },
      {
        id: 'trend',
        situation: [
          'Her first vital capacity is 1.6 L (she weighs 70 kg). Ninety minutes later it is 1.2 L and her single-breath count has fallen from 12 to 8.',
          'She is using a suction catheter herself for saliva and coughs weakly. She is tired but fully alert.',
        ],
        vitals: { hr: 110, bp: '146/88', rr: 30, spo2: 95, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.ph', label: 'Arterial pH', value: '7.38' },
          { id: 'lab.paco2', label: 'PaCO2', value: '44 mmHg', note: 'inside the interval, while breathing 30 times a minute' },
          { id: 'lab.pao2', label: 'PaO2', value: '78 mmHg', note: 'room air' },
        ],
        question: 'How do you read the trend, and what follows?',
        options: [
          {
            text: 'The gas is normal, so continue observation and repeat the gas in four hours',
            quality: 'harmful',
            feedback: 'A PaCO2 in the middle of the interval at 30 breaths a minute means she is working hard just to stay level, and it is a late measure in any case. Four hours of unobserved decline could end in an emergency intubation after [[cond.aspiration|aspiration]] or arrest.',
          },
          {
            text: 'A falling vital capacity with a weak cough and poor secretion control means she is heading for ventilatory failure: arrange intensive care now and prepare for a planned [[proc.endotracheal-intubation|intubation]] before she collapses',
            quality: 'best',
            feedback: 'The direction matters more than any single value. A commonly taught guide puts concern at a vital capacity under about 20 mL per kg (about 1.4 L for her) and a weak inspiratory force, but thresholds vary and the whole picture decides. She is below that guide, falling, and cannot protect her airway from her own saliva. A planned intubation in good conditions is far safer than a crash one. This is [[cond.myasthenic-crisis|myasthenic crisis]].',
          },
          {
            text: 'Start bilevel [[cpap-niv|noninvasive ventilation]] by mask on the ward and avoid intensive care',
            quality: 'poor',
            feedback: 'Noninvasive ventilation is used in some patients in crisis as a bridge, in a critical care setting. It needs a patient who can clear secretions and protect the airway, and she is pooling saliva with a weak cough, so the risk of aspiration is high. On a general ward its failure would be found late.',
          },
          {
            text: 'Arrange intensive care review and repeat the measurements every hour meanwhile',
            quality: 'acceptable',
            feedback: 'Involving intensive care and continuing to measure are both right. With a clear fall over 90 minutes and failing secretion control, hourly checks are too far apart and "review" should be a request for a bed and for airway preparation now.',
          },
        ],
        after: 'Intensive care accepts her. While the team gathers, the physician reviews her medicines and a colleague makes two suggestions.',
      },
      {
        id: 'medicines',
        situation: [
          'A colleague suggests: "She is weak because she needs more pyridostigmine. Give an extra dose now." Another has written an order for intravenous magnesium because her [[lab.magnesium|magnesium]] is at the lower end of the interval.',
          'Her urine culture from the clinic grew an organism sensitive to several antibiotics. Her temperature is 37.6 °C.',
        ],
        question: 'What do you do about her medicines?',
        options: [
          {
            text: 'Give the extra pyridostigmine and the magnesium as suggested',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Magnesium reduces acetylcholine release at the [[anat.neuromuscular-junction|neuromuscular junction]] and can turn severe weakness into paralysis in myasthenia. Extra acetylcholinesterase inhibitor in a patient already drowning in saliva adds secretions and can itself cause weakness (a cholinergic crisis); crisis care usually reduces or holds it once ventilation is supported.',
          },
          {
            text: 'Hold the magnesium, stop the fluoroquinolone and ask for an antibiotic that is safer in myasthenia to treat the infection, and do not escalate the acetylcholinesterase inhibitor: leave its handling to the neurology and intensive care teams',
            quality: 'best',
            feedback: 'Crises usually have a trigger, most often infection or a drug. Fluoroquinolones, aminoglycosides, macrolides and intravenous [[magnesium-sulfate|magnesium]] are among the drugs known to worsen [[phys.neuromuscular-transmission|neuromuscular transmission]] in myasthenia. Removing the offending drug and treating the infection with a safer agent addresses the cause. Every new prescription for a patient with myasthenia is checked against this list.',
          },
          {
            text: 'Stop all her regular medicines, including the corticosteroid, until the crisis is over',
            quality: 'poor',
            feedback: 'Stopping a long-term [[drug.systemic-corticosteroids|corticosteroid]] abruptly risks [[cond.adrenal-crisis|adrenal crisis]] and loses control of the disease. Changes to immunotherapy in a crisis are specialist decisions; note also that starting or sharply increasing a corticosteroid can cause a temporary worsening.',
          },
          {
            text: 'Stop the fluoroquinolone and give no antibiotic at all, to avoid any risk from drugs',
            quality: 'poor',
            feedback: 'Stopping the offending drug is right, but the infection is itself a trigger and remains untreated. Safer antibiotic choices exist; pharmacy and neurology can advise.',
          },
        ],
        after: 'The magnesium order is cancelled and the antibiotic is changed. Her vital capacity is now 1.0 L and she is too tired to hold the suction catheter.',
      },
      {
        id: 'airway',
        situation: [
          'The decision is made to intubate in the resuscitation bay with the intensive care and anesthesia teams present.',
          'The physician preparing the drugs asks the team what is different about this airway.',
        ],
        vitals: { hr: 116, bp: '150/90', rr: 32, spo2: 94, on: 'oxygen by mask for preoxygenation', gcs: 15, other: ['Vital capacity 1.0 L', 'Weak cough, pooled secretions'] },
        question: 'Which statement should guide the plan?',
        options: [
          {
            text: 'Use the standard [[rapid-sequence-intubation|rapid sequence]] drugs at standard doses; myasthenia makes no difference to paralytic drugs',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Myasthenia changes the response to both classes of neuromuscular blocker, so a standard recipe can under-dose one or badly over-dose the other.',
          },
          {
            text: 'Avoid intubation and keep her breathing with a bag-valve-mask until the neurology team has started treatment',
            quality: 'harmful',
            feedback: 'Disease treatments take days to work. Prolonged [[proc.bag-mask-ventilation|bag-mask ventilation]] of a patient with pooled secretions and a weak swallow inflates the stomach and invites aspiration. The airway needs securing now.',
          },
          {
            text: 'Give a large dose of a non-depolarizing blocker to be sure of good conditions, and plan to reverse it afterwards',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'With fewer working acetylcholine receptors she is very sensitive to non-depolarizing blockers such as [[rocuronium]], and a large dose can paralyze her for a long time. Reversal with an acetylcholinesterase inhibitor is unpredictable in a patient already taking one ([[drug.neuromuscular-blocker-reversal]]).',
          },
          {
            text: 'Expect an abnormal response to paralytic drugs: she is resistant to [[succinylcholine]] and very sensitive to non-depolarizing blockers, so the most experienced operator chooses whether to use one at all and in what amount, with suction ready and [[proc.train-of-four-monitoring|neuromuscular monitoring]] afterwards',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Fewer functioning receptors means a depolarizing drug has less to act on, while a small amount of a competitive blocker occupies a large share of what is left. Many operators intubate a patient in crisis with little or no blocker. The choice and the amount belong to the airway specialist; what the whole team needs to know is that the usual assumptions do not hold. Explore why in [[tool.neuromuscular-junction-lab]].',
          },
        ],
        after: 'She is intubated without difficulty and moved to intensive care on a [[proc.mechanical-ventilation|ventilator]]. Her husband asks what happens next.',
      },
      {
        id: 'what-next',
        situation: [
          'In intensive care she is comfortable on the ventilator. The neurology team has seen her.',
          'Her husband asks: "Will her usual tablets fix this, or is there something stronger?"',
        ],
        question: 'What is the treatment of the crisis itself?',
        options: [
          {
            text: 'A rapid immune treatment chosen by the neurology team, either [[proc.therapeutic-plasma-exchange|plasma exchange]] or [[drug.intravenous-immunoglobulin|intravenous immunoglobulin]], with supportive intensive care, treatment of the infection and a review of longer-term immunotherapy',
            quality: 'best',
            feedback: 'The weakness comes from antibodies against the receptor side of the neuromuscular junction. Plasma exchange removes antibodies and immunoglobulin modulates the immune response; both act over days and either is used in crisis, the choice depending on the patient and the hospital. Ventilation and good supportive care (prevention of clots, pressure injury and pneumonia) carry her through until they work.',
          },
          {
            text: 'A high dose of corticosteroid alone, started today, expecting improvement by tomorrow',
            quality: 'poor',
            feedback: 'Corticosteroids are part of longer-term control, but they act slowly and a sharp increase can make weakness worse for a time. On their own they are not the rapid treatment of a crisis.',
          },
          {
            text: 'Increasing doses of pyridostigmine through the feeding tube until she can breathe unaided',
            quality: 'poor',
            feedback: 'Acetylcholinesterase inhibitors ease symptoms but do not change the immune attack, and high doses add secretions and can cause cholinergic weakness. They are usually reduced or paused during ventilation and restarted before weaning.',
          },
          {
            text: 'Removing the breathing tube tomorrow morning whatever the measurements show, to avoid ventilator complications',
            quality: 'harmful',
            feedback: 'Extubation follows recovery of measured respiratory muscle strength, cough and swallow, not the calendar. Removing the tube before then leads to failure, aspiration and reintubation.',
          },
        ],
        after: 'She has a course of rapid immune treatment. Her vital capacity rises over a week, she passes a breathing trial and is extubated on day eight.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.myasthenic-crisis|Myasthenic crisis]]: respiratory and [[find.bulbar-weakness|bulbar]] muscle failure in [[cond.myasthenia-gravis|myasthenia gravis]], triggered by infection and a fluoroquinolone antibiotic.',
      points: [
        'In neuromuscular weakness, calm and a normal saturation are not reassuring. Look for nasal speech, pooled saliva, a weak neck, a short single-breath count and paradoxical abdominal movement.',
        'Measure [[proc.bedside-respiratory-muscle-testing|vital capacity and inspiratory force]] and repeat them. The trend, with cough and secretion control, guides ventilation; a blood gas changes late.',
        'Intubate electively when the trend is clear. Response to neuromuscular blockers is abnormal: resistance to [[succinylcholine]], great sensitivity to non-depolarizing drugs.',
        'Find the trigger. Infection and drugs (fluoroquinolones, aminoglycosides, macrolides, magnesium) are the common ones.',
        'The crisis itself is treated with [[proc.therapeutic-plasma-exchange|plasma exchange]] or [[drug.intravenous-immunoglobulin|intravenous immunoglobulin]], which act over days.',
      ],
      pitfalls: [
        'Sending a quiet patient with myasthenia to the waiting room on the strength of a saturation.',
        'Being reassured by a "normal" PaCO2 in a patient breathing 30 times a minute.',
        'Giving magnesium, or more acetylcholinesterase inhibitor, to a weak patient with heavy secretions.',
        'Using noninvasive ventilation in a patient who cannot clear secretions.',
      ],
    },
    refs: ['cond.myasthenic-crisis', 'cond.myasthenia-gravis', 'find.respiratory-muscle-weakness', 'find.bulbar-weakness', 'find.fatigable-weakness', 'proc.bedside-respiratory-muscle-testing', 'drug.acetylcholinesterase-inhibitors', 'anat.neuromuscular-junction', 'phys.neuromuscular-transmission', 'cond.hypercapnic-respiratory-failure', 'proc.endotracheal-intubation', 'proc.therapeutic-plasma-exchange', 'drug.intravenous-immunoglobulin', 'tool.neuromuscular-junction-lab'],
    sources: ['src.myasthenia-2020', 'src.nmb-asa-2023', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 5. Statin-associated muscle symptoms ─────────────────────────
  {
    id: 'muscular.case.statin-myopathy-clinic',
    system: 'muscular',
    title: 'Aching thighs after starting a new medicine',
    teaser: 'A 63-year-old who now needs his arms to get out of a chair',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 1,
    patient: [
      '63-year-old man attending a primary care clinic with three weeks of aching in both thighs and upper arms.',
      'History: a heart attack ([[nstemi|NSTEMI]]) treated with a stent ten weeks ago; high blood pressure. He walks daily for cardiac rehabilitation and has not changed his exercise.',
      'Medicines: [[aspirin]], [[ticagrelor]], [[metoprolol]], [[lisinopril]] and a high-intensity statin ([[atorvastatin]]), all started ten weeks ago. Two weeks ago another clinic prescribed a macrolide antibiotic (clarithromycin) for a chest infection; he is on the last days of the course.',
      'Allergies: none known. He drinks little alcohol.',
    ],
    stages: [
      {
        id: 'history',
        situation: [
          'He describes a dull, symmetrical ache and heaviness in the thighs and shoulders, worse on stairs. He has started pushing off with his arms to rise from a chair.',
          'He says, "I read that the cholesterol tablet does this, so I was going to just stop everything."',
          'He looks well. His temperature, pulse and blood pressure are normal.',
        ],
        vitals: { hr: 64, bp: '128/78', rr: 14, spo2: 98, on: 'room air', temp: 36.7 },
        question: 'What matters most in the history and examination today?',
        options: [
          {
            text: 'Agree that he should stop all his heart medicines for a few weeks and see whether the ache goes',
            quality: 'harmful',
            feedback: 'Stopping [[aspirin]] and [[ticagrelor]] ten weeks after a stent risks a clot in the stent and another heart attack. Only one or two of his medicines are plausible causes of [[find.myalgia|muscle pain]]; the others stay.',
          },
          {
            text: 'Ask when the symptoms began relative to each medicine, including the new antibiotic; ask about urine color, weakness, fever and unusual exertion; test strength at the hips and shoulders and look for tenderness and rash',
            quality: 'best',
            feedback: 'Timing links symptoms to a drug: the ache began after the antibiotic was added to a statin he had tolerated for weeks. Dark urine would point to [[cond.rhabdomyolysis|rhabdomyolysis]]. [[proc.manual-muscle-testing|Strength testing]] separates pain alone from true [[find.proximal-weakness|proximal weakness]], which makes a [[cond.drug-induced-myopathy|myopathy]] more likely and widens the search to conditions such as [[cond.inflammatory-myopathy|inflammatory myopathy]] (where a rash may be seen) and [[cond.hypothyroidism|an underactive thyroid]].',
          },
          {
            text: 'Explain that muscle aches are common at his age and with exercise, and suggest stretching and review in three months',
            quality: 'poor',
            feedback: 'Many aches in people taking statins are not caused by the statin, but new symmetrical proximal symptoms with difficulty rising from a chair, soon after a second drug was added, deserve a proper look and a blood test, not three months of waiting.',
          },
          {
            text: 'Order a broad set of blood tests and bring him back for the results without examining him',
            quality: 'acceptable',
            feedback: 'The right tests will help, but without a history of timing, urine color and a strength examination you cannot tell how urgent this is or read the results in context.',
          },
        ],
        after: 'The ache began four days after the antibiotic was started. His urine has been normal in color. Hip flexion is slightly weak on both sides (he needs one push of the hands to rise); the thighs are mildly tender. There is no rash.',
      },
      {
        id: 'tests',
        situation: [
          'You have a plausible cause: a statin whose blood level has been raised by an interacting antibiotic.',
          'He asks which tests he needs and whether he should keep taking the tablets while he waits.',
        ],
        question: 'Which plan do you make today?',
        options: [
          {
            text: 'Send [[lab.creatine-kinase|creatine kinase]], [[lab.creatinine|creatinine]], [[lab.tsh|thyroid-stimulating hormone]] and a [[lab.urinalysis|urine dipstick]] today with a same-day or next-day result; pause the statin until the result is known and tell the antibiotic prescriber about the interaction; continue every other medicine; give clear advice to return at once for dark urine or worsening weakness',
            quality: 'best',
            feedback: 'Creatine kinase shows whether muscle is actually being damaged and how much. Creatinine and the urine check the kidney, and thyroid testing looks for a common, treatable contributor to muscle symptoms on a statin. With objective weakness and an interacting drug on board, a short pause of the statin while the result comes back is low risk; the antiplatelet drugs are not paused. Some macrolide antibiotics slow the breakdown of certain statins, which is a recognized cause of [[cond.drug-induced-myopathy|statin myopathy]].',
          },
          {
            text: 'Send the same tests but continue the statin and the antibiotic until the results are back next week',
            quality: 'poor',
            feedback: 'He already has measurable weakness and the interacting drug is still raising the statin level. A week more of exposure with no result risks progression to rhabdomyolysis.',
          },
          {
            text: 'Send him to the emergency department by ambulance for intravenous fluids',
            quality: 'poor',
            feedback: 'He is well, with normal observations, normal urine and mild weakness. Urgent outpatient testing answers the question. Emergency care is for dark urine, severe weakness or a very high creatine kinase.',
          },
          {
            text: 'Pause the statin and arrange the creatine kinase and creatinine, without the thyroid test or the urine check',
            quality: 'acceptable',
            feedback: 'The essential steps are there. Thyroid testing is inexpensive and finds a contributor that would otherwise make the problem return, and a dipstick is a quick screen for pigment in the urine.',
          },
        ],
        after: 'Blood is taken before he leaves. The results are available the next morning.',
      },
      {
        id: 'results',
        situation: [
          'He returns the next day. His symptoms are unchanged. He finished the antibiotic last night.',
          'He has seen the liver results on the patient portal and asks if the statin has damaged his liver.',
        ],
        results: [
          { id: 'lab.creatine-kinase', label: 'Creatine kinase', value: '1,450 U/L', note: 'several times the upper limit of the illustrative interval' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '0.9 mg/dL' },
          { id: 'lab.tsh', label: 'Thyroid-stimulating hormone', value: '2.1 mIU/L', note: 'inside the illustrative interval' },
          { id: 'lab.urinalysis', label: 'Urine dipstick', value: 'Negative for blood' },
          { id: 'lab.ast', label: 'AST', value: '88 U/L', note: 'raised' },
          { id: 'lab.alt', label: 'ALT', value: '52 U/L', note: 'slightly raised' },
          { id: 'lab.ggt', label: 'GGT', value: '28 U/L', note: 'inside the illustrative interval' },
        ],
        question: 'How do you interpret these results and what do you advise?',
        options: [
          {
            text: 'The raised AST and ALT show statin liver injury: stop statins permanently and refer to a liver clinic',
            quality: 'poor',
            feedback: 'Muscle contains both enzymes, AST especially. A raised [[lab.ast|AST]] with a smaller rise in [[lab.alt|ALT]], a normal [[lab.ggt|GGT]] and a raised creatine kinase points to muscle as the source, not the liver. Labeling him as unable to take statins for life on this basis would cost him an important treatment.',
          },
          {
            text: 'The creatine kinase is only modestly raised and the kidney is fine: restart the statin today at the same dose',
            quality: 'poor',
            feedback: 'He has symptoms, weakness and a clearly raised creatine kinase, and the interacting antibiotic was in his system until last night. Restarting at once, at the same dose, before anything has settled invites a worse episode.',
          },
          {
            text: 'Muscle injury without kidney involvement, most likely from the statin and antibiotic together: keep the statin paused, keep all other medicines, repeat creatine kinase and review symptoms and strength in about two weeks, and repeat the warning signs',
            quality: 'best',
            feedback: 'A raised [[lab.creatine-kinase|creatine kinase]] with weakness, normal creatinine and a clean dipstick is a [[cond.drug-induced-myopathy|drug-induced myopathy]] short of rhabdomyolysis. Consensus guidance uses the size of the rise, in multiples of the upper limit, together with symptoms to decide whether to pause the statin; the exact cut-offs differ between guidelines. Recovery after stopping, shown by a falling creatine kinase and returning strength, confirms the cause.',
          },
          {
            text: 'Keep the statin paused and also advise complete bed rest until the creatine kinase is normal',
            quality: 'acceptable',
            feedback: 'Pausing and rechecking are right, and avoiding hard exertion for now is sensible. Complete bed rest is not needed and costs strength quickly at his age ([[phys.muscle-hypertrophy-and-atrophy|disuse atrophy]]); gentle walking can continue.',
          },
        ],
        after: 'Two weeks later the ache has gone, he rises from a chair without using his hands and his creatine kinase is 180 U/L.',
      },
      {
        id: 'rechallenge',
        situation: [
          'He feels well and says, "So I am allergic to statins. I will manage my cholesterol with diet from now on."',
          'He had a heart attack twelve weeks ago.',
        ],
        question: 'What do you advise about lipid-lowering treatment?',
        options: [
          {
            text: 'Agree: record a statin allergy and rely on diet alone',
            quality: 'harmful',
            feedback: 'This was a dose-related side effect made worse by an interaction, not an allergy, and the label would follow him for life. After a heart attack, lipid-lowering treatment reduces the chance of another one; diet alone rarely achieves the same reduction.',
          },
          {
            text: 'Restart the same statin at the same high dose now that he has recovered, with no other change',
            quality: 'acceptable',
            feedback: 'This is defensible, since the antibiotic has gone and he tolerated the dose for eight weeks before it. Many clinicians would step more carefully after a creatine kinase rise with weakness, and he needs a clear plan for what to do if symptoms return and before any future antibiotic.',
          },
          {
            text: 'Leave him off lipid-lowering treatment and review the question at his cardiology visit in six months',
            quality: 'poor',
            feedback: 'Six months without treatment in the year after a heart attack is a long gap in protection. The discussion belongs now, with cardiology involved if needed.',
          },
          {
            text: 'Explain that the interaction was the likely trigger; agree a cautious restart (the same statin at a lower dose or a different statin, with the dose raised as tolerated) after discussion with his cardiology team; recheck symptoms and creatine kinase; record the interaction so that future prescribers avoid it; and name the non-statin options if a restart fails',
            quality: 'best',
            feedback: 'Most people with statin-associated muscle symptoms can take a statin again by changing the dose or the drug. The record should say what happened ("myopathy with a raised creatine kinase while taking a macrolide"), not "statin allergy". If weakness or a raised creatine kinase persists or worsens long after the statin has been stopped, a rare immune-mediated myopathy is considered and he is referred for specialist assessment, which can include [[proc.electromyography|electromyography]] or [[proc.muscle-biopsy|muscle biopsy]].',
          },
        ],
        after: 'After a call with his cardiology team he restarts a statin at a lower dose. At six weeks he has no symptoms, a normal creatine kinase and a lipid result on target, and the dose is raised a step.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.drug-induced-myopathy|Drug-induced myopathy]]: statin-associated muscle injury with a raised creatine kinase, brought on by an interacting macrolide antibiotic, without rhabdomyolysis.',
      points: [
        'Ask about timing against every medicine, including short courses from other prescribers. Interactions that raise statin levels are a classic trigger.',
        'Separate pain from weakness by examination, and ask about urine color.',
        'Test [[lab.creatine-kinase|creatine kinase]], creatinine and thyroid function; a urine dipstick screens for pigment.',
        'Raised AST and ALT with a raised creatine kinase and a normal GGT usually come from muscle, not liver.',
        'Pause the suspected drug only. Antiplatelet and other heart medicines continue.',
        'After recovery, most patients can restart a statin at a lower dose or with a different drug. Record the event accurately, not as an allergy.',
      ],
      pitfalls: [
        'Letting the patient stop every medicine, including antiplatelet drugs after a stent.',
        'Dismissing new proximal symptoms as age or exercise.',
        'Diagnosing liver injury from AST and ALT without a creatine kinase.',
        'Writing "statin allergy" and abandoning lipid-lowering treatment.',
      ],
    },
    refs: ['cond.drug-induced-myopathy', 'find.myalgia', 'find.proximal-weakness', 'proc.manual-muscle-testing', 'lab.creatine-kinase', 'lab.tsh', 'lab.ast', 'lab.alt', 'atorvastatin', 'cond.rhabdomyolysis', 'cond.inflammatory-myopathy', 'cond.hypothyroidism'],
    sources: ['src.statin-muscle-eas-2015', 'src.rhabdo-2009', 'src.tietz'],
    review: 'draft',
  },
];

import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Nervous system cases, part A: five simulated patients (stroke in the field, a stroke mimic, a thunderclap headache,
 * status epilepticus and a first seizure in clinic). Patients are synthetic and every value is a teaching value.
 * Each case follows its canonical condition page. `scope` is typical only: what a role may do varies by jurisdiction,
 * agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 1. Stroke recognised at home ─────────────────────────
  {
    id: 'nervous.case.stroke-fast-positive',
    system: 'nervous',
    title: 'Sudden facial droop and arm weakness at home',
    teaser: 'A 68-year-old man who dropped his coffee cup at breakfast',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 1,
    patient: [
      '68-year-old man, a retired bus driver, at home with his wife, who called the emergency number.',
      'History: high blood pressure and type 2 diabetes. No previous stroke, no recent surgery, injury or bleeding.',
      'Medicines: amlodipine and metformin. He takes no anticoagulant ("blood thinner").',
      'Allergies: none known.',
      'This episode: his wife heard a cup break in the kitchen and found him slumped in his chair, unable to speak clearly.',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'He sits in a kitchen chair, awake and looking at you. The right side of his mouth sags ([[find.facial-droop|facial droop]]).',
          'When he tries to speak the words are few and wrong, although he seems to understand you ([[find.aphasia|aphasia]]).',
          'His right arm lies in his lap. His airway is clear and he is breathing easily.',
        ],
        vitals: { hr: 84, bp: '186/102', rr: 16, spo2: 96, on: 'room air', gcs: 13, other: ['Pulse regular', 'Skin warm and dry'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Lay him flat on the floor, give high-flow oxygen and start a full head-to-toe examination before anything else',
            quality: 'poor',
            feedback: 'He is awake, protecting his airway and saturating at 96%, so oxygen adds nothing; stroke guidance gives oxygen only when the saturation is low. A long examination at the scene spends minutes that matter more than detail does. A short, structured stroke screen and a glucose answer the question you need answered.',
          },
          {
            text: 'Run a prehospital stroke scale (face, arm, speech) and check a [[proc.capillary-glucose-testing|capillary glucose]] while your partner prepares to move',
            quality: 'best',
            feedback: 'A [[proc.stroke-scales|prehospital stroke scale]] takes under a minute and turns an impression into a finding you can report. Glucose is checked in every suspected stroke because [[cond.hypoglycemia|hypoglycemia]] can copy one exactly and is fixed in minutes. Doing both while the stretcher is readied keeps the scene time short.',
          },
          {
            text: 'Move him straight to the ambulance and do the stroke scale and glucose once you are rolling',
            quality: 'acceptable',
            feedback: 'Short scene time is the right instinct, and the assessment still happens. The cost is that a low glucose would be found a few minutes later, and that questions for his wife are harder to ask once the doors are shut. Screen, glucose and the key history fit into the time it takes to bring the stretcher in.',
          },
          {
            text: 'Give him a glass of water and his morning tablets, since his blood pressure is high',
            quality: 'harmful',
            feedback: 'A stroke can weaken the swallow, so anything by mouth may go into the lungs ([[cond.aspiration|aspiration]]). He stays nil by mouth until his swallow has been screened in hospital. The high blood pressure is the body defending flow to the brain and is not treated in the field.',
          },
        ],
        after: 'The stroke scale is positive: right facial droop, right arm drift and abnormal speech. His glucose is 142 mg/dL (7.9 mmol/L).',
      },
      {
        id: 'history',
        situation: [
          'His wife says, "I found him like this at five past eight, when I heard the cup break."',
          'It is now 08:22. Your partner has the stretcher at the kitchen door.',
          'He cannot give you a history himself.',
        ],
        vitals: { hr: 82, bp: '184/100', rr: 16, spo2: 96, on: 'room air', gcs: 13, other: ['Glucose 142 mg/dL (7.9 mmol/L)'] },
        question: 'Which piece of history matters most before you leave?',
        options: [
          {
            text: 'Ask her exactly when she last saw or heard him completely normal, and bring her (or her phone number) with you',
            quality: 'best',
            feedback: 'Treatment windows are counted from the time he was last known to be well, not from the time he was found. She tells you they were talking normally at 07:40, so that is the time you report. A witness who can be reached by the stroke team is worth as much as the time itself, because they will ask about medicines, recent surgery and bleeding.',
          },
          {
            text: 'Record 08:05 as the time of onset, since that is when the symptoms were noticed',
            quality: 'poor',
            feedback: 'The time he was found is only the latest moment the stroke could have started. Here the gap is small, but after a night asleep or a day alone it can be many hours, and treatment decisions depend on it. Always ask for the last moment he was known to be normal and report that.',
          },
          {
            text: 'Collect his medicine boxes and ask about blood thinners, recent operations and bleeding, then leave',
            quality: 'acceptable',
            feedback: 'These are exactly the questions the stroke team will ask, and the medicine boxes are useful evidence. The one item you cannot recover later is the last-known-well time, so it comes first. Get both when you can; it takes less than a minute.',
          },
          {
            text: 'Take a full family and social history from his wife in the kitchen before moving him',
            quality: 'poor',
            feedback: 'None of this changes what happens in the next hour, and each minute at the scene delays the scan. Brain tissue short of blood is being lost while you talk. Limit the scene history to what the stroke team needs for a treatment decision.',
          },
        ],
        after: 'Last known well: 07:40, confirmed by his wife, who travels with you. He takes no anticoagulant and has had no recent surgery or bleeding.',
      },
      {
        id: 'en-route',
        situation: [
          'In the ambulance he is unchanged: awake, right face and arm weak, speech still wrong.',
          'His wife asks whether you can give him "an aspirin or something for that blood pressure".',
        ],
        vitals: { hr: 86, bp: '188/104', rr: 16, spo2: 96, on: 'room air', gcs: 13, other: ['Cardiac monitor: regular rhythm'] },
        question: 'How do you treat him on the way?',
        options: [
          {
            text: 'Give [[aspirin]] now so that it is working by the time he arrives',
            quality: 'harmful',
            feedback: 'Nobody can tell an [[cond.ischemic-stroke|ischemic stroke]] from an [[cond.intracerebral-hemorrhage|intracerebral hemorrhage]] without a scan, and aspirin makes bleeding worse. It also has to be swallowed by a man whose swallow has not been tested. Antiplatelet treatment is a hospital decision after imaging.',
          },
          {
            text: 'Lower his blood pressure toward normal with whatever the protocol offers',
            quality: 'harmful',
            scope: ['paramedic', 'er-doctor'],
            feedback: 'Around a blocked artery the brain has lost its [[phys.cerebral-autoregulation|autoregulation]], so flow to the threatened tissue depends directly on blood pressure. Dropping the pressure in the field can enlarge the stroke. Blood pressure is managed in hospital, once the type of stroke is known.',
          },
          {
            text: 'Keep him nil by mouth, monitor him, give oxygen only if his saturation falls, place an intravenous line if it does not delay transport, and repeat the stroke scale',
            quality: 'best',
            feedback: 'Prehospital stroke care is mostly about not doing harm and not losing time: protect the airway, keep oxygen and glucose normal, leave the blood pressure alone and watch for change. An intravenous line saves time in hospital but is not worth stopping for. A repeated scale tells the team whether he is improving, stable or worsening.',
          },
          {
            text: 'Transport him and watch him, without repeating the assessment',
            quality: 'acceptable',
            feedback: 'Nothing harmful is done, and he gets to hospital promptly. What is lost is the trend: symptoms that clear on the way suggest a [[cond.transient-ischemic-attack|transient ischemic attack]], and a falling level of consciousness suggests bleeding or swelling. Both change how the team prepares.',
          },
        ],
        after: 'He stays nil by mouth with monitoring. A repeat stroke scale after ten minutes is unchanged.',
      },
      {
        id: 'destination',
        situation: [
          'A small community hospital without a stroke service is 6 minutes away. A designated stroke centre with scanning and thrombolysis around the clock is 16 minutes away.',
          'It is 08:31, which is 51 minutes after he was last known to be well.',
        ],
        question: 'Where do you take him, and what do you tell them?',
        options: [
          {
            text: 'Go to the stroke centre and call ahead: age, stroke scale findings, last known well 07:40, glucose, no anticoagulant, and your arrival time',
            quality: 'best',
            feedback: 'A pre-alert lets the stroke team meet him at the door and take him straight to the scanner, which shortens the time to treatment more than fast driving does. The few extra minutes of travel are repaid by a hospital that can scan and treat at once. Destination rules are set by regional protocol, and this is what most of them direct.',
          },
          {
            text: 'Go to the stroke centre without calling, and give a full handover on arrival',
            quality: 'acceptable',
            feedback: 'The destination is right, but the team starts from nothing when you walk in. The scanner may be occupied and the stroke clinician elsewhere. A thirty-second call during transport saves many minutes at the door.',
          },
          {
            text: 'Go to the nearest hospital, because nearest is always fastest in an emergency',
            quality: 'poor',
            feedback: 'A hospital that cannot give [[proc.stroke-thrombolysis|thrombolysis]] can only arrange a second transfer, which usually costs far more than ten minutes. Nearest is right for a patient you cannot keep alive on the way, such as one with an airway you cannot manage. He is stable, so he goes to the place that can treat him.',
          },
          {
            text: 'Wait at the scene for a second crew so that his wife can be driven separately',
            quality: 'poor',
            feedback: 'Waiting adds delay with no benefit to him. His wife is the witness the stroke team needs, so she travels with you or follows with a phone number in your notes. Time lost before the scan cannot be made up later.',
          },
        ],
        after: 'The stroke team meets you at the door. He goes straight to the scanner on your stretcher.',
      },
      {
        id: 'hospital',
        situation: [
          'In the emergency department his [[proc.nihss|NIH Stroke Scale]] score is 11. It is 08:55, 75 minutes after he was last known well.',
          'His blood pressure is within the limit the thrombolysis protocol sets, and no exclusion is found in his history.',
        ],
        vitals: { hr: 84, bp: '176/94', rr: 16, spo2: 96, on: 'room air', gcs: 13 },
        results: [
          { label: 'CT of the head without contrast', value: 'No hemorrhage; no large established infarct' },
          { id: 'lab.glucose', label: 'Glucose', value: '138 mg/dL (7.7 mmol/L)' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: 'inside the illustrative adult interval' },
        ],
        question: 'What is the next step?',
        options: [
          {
            text: 'Admit him for observation and repeat the scan tomorrow, since the first scan is normal',
            quality: 'poor',
            feedback: 'An early scan in ischemic stroke is often normal: its job at this point is to exclude bleeding, and it has. A clear disabling deficit inside the treatment window with a scan free of blood is the situation reperfusion treatment exists for. Waiting gives up the benefit.',
          },
          {
            text: 'Give a full treatment dose of heparin to stop the clot growing',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Urgent full anticoagulation is not a treatment for acute ischemic stroke and raises the risk of bleeding into the injured brain. It would also rule him out of thrombolysis. Reperfusion, not anticoagulation, is the early treatment.',
          },
          {
            text: 'Wait for the full coagulation panel and a neurology clinic opinion before deciding on thrombolysis',
            quality: 'poor',
            feedback: 'He takes no anticoagulant and has no history that suggests a clotting problem, so stroke pathways do not hold treatment for these results. The benefit of thrombolysis shrinks with every minute of delay. The decision belongs to the stroke team at the bedside, now.',
          },
          {
            text: 'Offer [[proc.stroke-thrombolysis|intravenous thrombolysis]] now under the stroke protocol, and get vessel imaging without delaying it to see whether he is a candidate for [[proc.mechanical-thrombectomy|thrombectomy]]',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'He is well inside the standard 4.5-hour window from last known well, the [[proc.ct-head|CT]] shows no blood and no exclusion has been found. A clot-dissolving drug ([[alteplase]] or [[tenecteplase]], per protocol) is given as early as possible. Vessel imaging runs alongside, because a blocked large artery can also be opened mechanically. Other roles support this by confirming the history, weight and blood pressure and by frequent neurological checks afterwards.',
          },
        ],
        after: 'Thrombolysis is given 88 minutes after he was last known well. Vessel imaging shows no large-vessel occlusion, and he is admitted to the stroke unit for close neurological and blood pressure checks.',
      },
    ],
    debrief: {
      diagnosis: 'Acute [[cond.ischemic-stroke|ischemic stroke]] of the left hemisphere (right face and arm weakness with [[find.aphasia|aphasia]]), recognised in the field and treated with intravenous thrombolysis.',
      points: [
        'A positive [[proc.stroke-scales|prehospital stroke scale]] plus a normal glucose is enough to call a stroke alert; the scan decides the type.',
        'Report the time the patient was last known well, not the time they were found, and bring the witness or their phone number.',
        'In the field: nil by mouth, oxygen only for a low saturation, no aspirin and no blood pressure lowering.',
        'Pre-alerting a stroke-capable hospital shortens the time to the scanner and to treatment.',
        'An early [[proc.ct-head|CT]] is done to exclude hemorrhage; a normal scan does not exclude ischemic stroke.',
      ],
      pitfalls: [
        'Recording the time of discovery as the time of onset.',
        'Giving aspirin or tablets by mouth before imaging and a swallow screen.',
        'Treating the high blood pressure of acute stroke in the field.',
        'Choosing the nearest hospital over one that can give reperfusion treatment for a stable patient.',
      ],
    },
    refs: [
      'cond.ischemic-stroke', 'proc.stroke-scales', 'proc.nihss', 'proc.ct-head', 'proc.stroke-thrombolysis', 'proc.mechanical-thrombectomy',
      'find.facial-droop', 'find.aphasia', 'find.hemiparesis', 'anat.cerebral-circulation', 'phys.cerebral-autoregulation', 'tool.stroke-localization-lab',
    ],
    sources: ['src.ais-aha-2026', 'src.openstax-ap2e'],
    review: 'draft',
  },
  // ───────────────────────── 2. A stroke mimic: hypoglycemia ─────────────────────────
  {
    id: 'nervous.case.hypoglycemia-stroke-mimic',
    system: 'nervous',
    title: 'Slurred speech and one-sided weakness with a low glucose',
    teaser: 'A 59-year-old woman whose daughter says "she is having a stroke"',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 1,
    patient: [
      '59-year-old woman, a school cook, walked into the emergency department on her daughter\'s arm.',
      'History: type 2 diabetes for eleven years and high blood pressure. No previous stroke or seizure.',
      'Medicines: metformin, glipizide (a [[drug.sulfonylureas|sulfonylurea]]) and lisinopril.',
      'Allergies: none known.',
      'This episode: vomiting and diarrhea for two days with very little to eat, but she kept taking her tablets. Her daughter found her "talking funny" and clumsy about 40 minutes ago.',
    ],
    stages: [
      {
        id: 'triage',
        situation: [
          'At the triage desk her speech is slurred ([[find.dysarthria|dysarthria]]) and her right arm drifts down when she holds both arms out.',
          'She is pale and sweaty and seems slow to follow what you say.',
          'A colleague reaches for the phone: "Face, arm, speech. I am calling the stroke alert."',
        ],
        vitals: { hr: 108, bp: '148/86', rr: 18, spo2: 98, on: 'room air', gcs: 14, other: ['Sweaty, fine tremor of the hands'] },
        question: 'What do you do now?',
        options: [
          {
            text: 'Take her straight to the scanner; the glucose can be checked with the other bloods afterwards',
            quality: 'poor',
            feedback: 'A glucose takes less than a minute and is the one test that must come before stroke imaging. If it is low, the scan is the wrong treatment and the brain goes on starving of fuel while she lies in the scanner. Check first, then scan if the deficit is still unexplained.',
          },
          {
            text: 'Check a [[proc.capillary-glucose-testing|capillary glucose]] immediately, while she is moved to a monitored bed and the stroke alert goes ahead',
            quality: 'best',
            feedback: 'Every patient with a new focal deficit gets a glucose at once: [[cond.hypoglycemia|hypoglycemia]] can produce [[find.hemiparesis|one-sided weakness]], slurred speech and confusion that are indistinguishable from stroke at the bedside. Sweating, tremor, a sulfonylurea and two days without food make it likely here. Letting the stroke pathway start in parallel costs nothing if the glucose turns out to be normal.',
          },
          {
            text: 'Tell your colleague to cancel the alert: with diabetes and vomiting this is certainly a sugar problem',
            quality: 'poor',
            feedback: 'The suspicion is good, but it is a guess until the number is on the meter. People with diabetes are also at higher risk of stroke, so the two can coexist. Measure first; cancel the alert only when the glucose is low and the deficit clears with treatment.',
          },
          {
            text: 'Give her a cup of sweet tea to drink at the desk while you wait for a bed',
            quality: 'harmful',
            feedback: 'She is drowsy with slurred speech, so her swallow cannot be trusted and a drink may be inhaled ([[cond.aspiration|aspiration]]). It also treats before measuring, which leaves the team without the number that explains everything. Glucose by mouth is for patients who are alert and swallowing safely.',
          },
        ],
        after: 'She is moved to a monitored bed. The meter reads 38 mg/dL (2.1 mmol/L).',
      },
      {
        id: 'low-glucose',
        situation: [
          'In the two minutes it took to move her she has become drowsier. She opens her eyes to voice and mumbles.',
          'Saliva pools at the corner of her mouth. A nurse has placed an intravenous line.',
        ],
        vitals: { hr: 112, bp: '150/88', rr: 18, spo2: 98, on: 'room air', gcs: 12, other: ['Capillary glucose 38 mg/dL (2.1 mmol/L)'] },
        question: 'How do you treat her?',
        options: [
          {
            text: 'Give intravenous [[dextrose]] per protocol, then recheck the glucose and her neurological signs within about ten minutes',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'She is too drowsy to swallow safely, so glucose goes into a vein, where it acts within minutes. The recheck matters as much as the dose: it confirms the number has risen and shows whether the weakness and speech recover with it. Roles that do not give intravenous drugs call for this and prepare the recheck.',
          },
          {
            text: 'Squeeze oral glucose gel into her mouth and follow it with orange juice',
            quality: 'harmful',
            feedback: 'With a falling level of consciousness and pooling saliva she cannot protect her airway, and gel or juice can end up in her lungs. Oral treatment is the first choice only for a patient who is awake and swallowing. Here the safe routes are a vein or a muscle.',
          },
          {
            text: 'Give intramuscular [[glucagon]] per protocol',
            quality: 'acceptable',
            feedback: 'Glucagon is the right choice when there is no intravenous access, and it avoids the mouth. It works more slowly than dextrose and depends on the liver having stored glycogen, which may be low after two days without food. With a working line already in place, dextrose is quicker and more reliable.',
          },
          {
            text: 'Send a laboratory [[lab.glucose|glucose]] to confirm the meter reading before treating',
            quality: 'poor',
            feedback: 'A confirmatory sample is reasonable, but it is drawn as treatment starts, not instead of it. A reading this low in a patient with matching symptoms is treated on the meter result. Long or repeated hypoglycemia can injure the brain.',
          },
        ],
        after: 'Dextrose is given through the line. Within minutes she opens her eyes and asks where she is.',
      },
      {
        id: 'reassess',
        situation: [
          'Ten minutes later she is sitting up, speaking clearly and asking for her daughter.',
          'Both arms hold steady when outstretched, her smile is even and she names objects correctly.',
          'A colleague asks, "The scanner is free. Do we still take her?"',
        ],
        vitals: { hr: 92, bp: '138/82', rr: 16, spo2: 98, on: 'room air', gcs: 15, other: ['Capillary glucose 146 mg/dL (8.1 mmol/L)'] },
        question: 'What now?',
        options: [
          {
            text: 'Proceed with thrombolysis anyway, since she arrived inside the treatment window with a clear deficit',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'She has no deficit left to treat, and the one she had is fully explained. Thrombolysis carries a real risk of serious bleeding and is given only for a disabling deficit thought to be caused by a blocked artery. Treating a mimic exposes her to that risk for no benefit.',
          },
          {
            text: 'Discharge her at once with advice to eat regularly',
            quality: 'poor',
            feedback: 'The deficit has cleared, but the cause has not gone. A sulfonylurea goes on driving insulin release for many hours, long after one dose of dextrose has been used up. She needs food, repeated glucose checks and a plan for her tablets before anyone talks about home.',
          },
          {
            text: 'Send her for the scan as planned, because a stroke alert was called',
            quality: 'acceptable',
            feedback: 'Imaging is not wrong, and some teams will still want it if any doubt remains. With a complete recovery that tracked the glucose, most would stand the alert down and avoid the radiation and the delay to the next patient. The decision belongs to the stroke clinician, made on a repeat examination.',
          },
          {
            text: 'Repeat a full neurological examination, document that every sign has resolved, give her a meal, and review the stroke alert with the physician',
            quality: 'best',
            feedback: 'A deficit that disappears completely as the glucose corrects was a stroke mimic, and a careful repeat [[proc.neurological-examination|examination]] is the evidence. A meal with slow-release carbohydrate holds the glucose up after the dextrose is spent. If any weakness or speech problem had remained with a normal glucose, she would go on down the stroke pathway.',
          },
        ],
        after: 'Her examination is normal and she eats a sandwich. The stroke alert is stood down by the physician, and she is kept for observation with glucose checks.',
      },
      {
        id: 'recurrence',
        situation: [
          'Ninety minutes later she presses the call bell. She is sweaty and shaky again and says her lips are tingling.',
          'She is alert, speaking clearly and able to swallow. Her daughter asks whether they can go home after this.',
        ],
        vitals: { hr: 104, bp: '142/84', rr: 16, spo2: 98, on: 'room air', gcs: 15, other: ['Capillary glucose 51 mg/dL (2.8 mmol/L)'] },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: 'above the illustrative adult interval', note: 'two days of vomiting and diarrhea; a sulfonylurea lasts longer when the kidneys clear less of it' },
          { id: 'lab.glucose', label: 'Laboratory glucose (on arrival)', value: '36 mg/dL (2.0 mmol/L)', note: 'confirms the meter reading' },
        ],
        question: 'How do you manage this second fall?',
        options: [
          {
            text: 'Treat it now with oral glucose (she is alert and swallowing), recheck in 15 minutes, hold the glipizide and arrange admission for frequent glucose checks',
            quality: 'best',
            feedback: 'Recurrence is expected with [[drug.sulfonylureas|sulfonylurea]] hypoglycemia, because the drug outlasts each treatment, and reduced kidney function prolongs it further. She can now take glucose safely by mouth. She needs monitoring until the drug has worn off, and some physicians add [[drug.octreotide|octreotide]], which blocks insulin release, per local protocol.',
          },
          {
            text: 'Give another intravenous dose of [[dextrose]] and recheck in 15 minutes',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'This corrects the number and is the right route if she could not swallow. In an alert patient the oral route works well and avoids the rebound insulin release that a concentrated dextrose bolus can provoke. Either way, one treatment is not the end: plan the next checks and admission.',
          },
          {
            text: 'Treat the low glucose, then let her go home once it is back above normal, with her daughter watching her',
            quality: 'harmful',
            feedback: 'The next fall is likely to happen overnight at home, asleep, with nobody measuring. Hypoglycemia from a long-acting sulfonylurea is a recognised reason for admission, however well the patient looks after treatment. A normal reading soon after glucose says nothing about the next few hours.',
          },
          {
            text: 'Reopen the stroke alert, since her neurological symptoms have come back',
            quality: 'poor',
            feedback: 'Tingling lips, sweating and tremor with a glucose of 51 are warning [[find.hypoglycemia-symptoms|symptoms of hypoglycemia]], and she has no focal deficit this time. The pattern has already been explained once today. Treat the glucose and reassess; a stroke alert is for a deficit that persists with a normal glucose.',
          },
        ],
        after: 'Her glucose rises to 118 mg/dL after oral glucose and a meal. She is admitted for glucose monitoring, her glipizide is held and her diabetes medicines are reviewed before discharge.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.hypoglycemia|Hypoglycemia]] caused by a [[drug.sulfonylureas|sulfonylurea]] taken during an illness with poor intake, presenting as a stroke mimic (slurred speech and right arm weakness that resolved completely with glucose).',
      points: [
        'Check a glucose in every patient with a new focal deficit or [[find.altered-mental-status|altered mental status]], before imaging and before calling the deficit a stroke.',
        'Hypoglycemia can cause [[find.hemiparesis|focal weakness]], [[find.dysarthria|dysarthria]], [[find.aphasia|aphasia]], confusion and seizures; the signs clear when the glucose is corrected.',
        'Choose the route by the swallow: by mouth if alert and swallowing, intravenous dextrose or intramuscular glucagon if not.',
        'A deficit that persists once the glucose is normal is still treated as a possible stroke.',
        'Sulfonylurea hypoglycemia recurs for hours, and for longer when kidney function is reduced: observe, recheck and find the cause.',
      ],
      pitfalls: [
        'Sending a patient to the scanner, or giving thrombolysis, without a glucose.',
        'Putting gel or drink into the mouth of a drowsy patient.',
        'Discharging after one normal reading when a long-acting drug caused the fall.',
        'Assuming that a known diabetic cannot also be having a stroke.',
      ],
    },
    refs: [
      'cond.hypoglycemia', 'cond.ischemic-stroke', 'proc.capillary-glucose-testing', 'proc.hypoglycemia-treatment', 'drug.sulfonylureas', 'lab.glucose',
      'find.hemiparesis', 'find.dysarthria', 'find.altered-mental-status', 'proc.stroke-scales', 'proc.neurological-examination',
    ],
    sources: ['src.ais-aha-2026', 'src.openstax-ap2e'],
    review: 'draft',
  },
  // ───────────────────────── 3. Thunderclap headache ─────────────────────────
  {
    id: 'nervous.case.thunderclap-headache',
    system: 'nervous',
    title: 'Worst headache of her life',
    teaser: 'A 44-year-old woman whose headache arrived in an instant at the gym',
    setting: 'emergency department',
    roles: ['paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '44-year-old woman, an accountant, brought to the emergency department by a friend from the gym.',
      'History: high blood pressure, and she smokes. Occasional mild tension-type headaches; no history of [[cond.migraine|migraine]].',
      'Medicines: lisinopril. No anticoagulant.',
      'Allergies: none known.',
      'This episode: nine hours ago, while lifting weights, a headache struck "like being hit with a bat" and was at its worst within a minute. She vomited twice, went home to sleep it off and woke with it unchanged.',
    ],
    stages: [
      {
        id: 'triage',
        situation: [
          'She lies still on the stretcher with her eyes shut against the light and says the pain is at the back of her head and neck.',
          'She is alert and oriented, moves all four limbs normally and her pupils are equal and reactive.',
          'Bending her neck forward is painful and limited ([[find.neck-stiffness|neck stiffness]]). She has no fever and no rash.',
        ],
        vitals: { hr: 88, bp: '168/96', rr: 16, spo2: 98, on: 'room air', temp: 37.1, gcs: 15, other: ['Pain 9 out of 10', 'Photophobia'] },
        question: 'How do you triage this headache?',
        options: [
          {
            text: 'Treat it as a red-flag headache: urgent physician review, a monitored bed and a [[proc.ct-head|CT of the head]] without contrast as soon as possible',
            quality: 'best',
            feedback: 'A headache that reaches full strength within about a minute is a thunderclap headache, and [[cond.subarachnoid-hemorrhage|subarachnoid hemorrhage]] must be excluded whatever the examination shows. Onset on exertion, vomiting and a stiff neck add to the concern. A normal neurological examination is common in the patients who do best if the bleed is found now.',
          },
          {
            text: 'Give simple pain relief and an [[drug.antiemetics|antiemetic]], and reassess in an hour before deciding on a scan',
            quality: 'poor',
            feedback: 'Treating her pain is right, but waiting to see whether it works is not a test: the pain of a bleed can ease with ordinary analgesia. The decision to scan rests on how the headache began, not on how it responds. An hour is a long time for an unsecured aneurysm.',
          },
          {
            text: 'Diagnose a first [[cond.migraine|migraine]], give a [[drug.triptans|triptan]] and discharge her with a headache diary',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'A first severe headache with instant onset in a woman of 44 is not migraine until a bleed has been excluded. Triptans narrow blood vessels and are not given when a vascular cause is possible. Sending her home risks a second, often far worse, bleed away from help.',
          },
          {
            text: 'Arrange an urgent [[proc.lumbar-puncture|lumbar puncture]] first, because the stiff neck suggests [[cond.meningitis|meningitis]]',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'Recognising that this needs urgent investigation is correct, and meningitis belongs on the list. But an instant onset without fever points to bleeding, and CT is the first test for that: it is fast, non-invasive and usually gives the answer. Lumbar puncture follows when the CT does not.',
          },
        ],
        after: 'She is moved to a monitored bed, given pain relief and an antiemetic, and scanned within 30 minutes.',
      },
      {
        id: 'ct-normal',
        situation: [
          'The scan was taken about ten hours after the headache began. She is unchanged: alert, neck stiff, pain now 6 out of 10.',
          'A colleague says, "The CT is clear, so she can go home."',
        ],
        vitals: { hr: 82, bp: '158/92', rr: 16, spo2: 98, on: 'room air', gcs: 15 },
        results: [
          { label: 'CT of the head without contrast', value: 'Reported as normal: no blood seen, ventricles normal in size' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: 'inside the illustrative adult interval' },
          { id: 'lab.pt-inr', label: 'INR', value: 'inside the illustrative adult interval' },
        ],
        question: 'The CT is normal. What next?',
        options: [
          {
            text: 'Discharge her with pain relief and an outpatient [[proc.mri-brain|MRI]] in a few weeks',
            quality: 'harmful',
            feedback: 'CT is very sensitive in the first hours, but its sensitivity falls as blood is cleared, and hers was taken about ten hours after onset. A small "warning" bleed missed today can be followed by a major one within days. A thunderclap headache is not closed by a single normal late scan.',
          },
          {
            text: 'Repeat the same CT in six hours to see whether blood has appeared',
            quality: 'poor',
            feedback: 'Blood becomes harder, not easier, to see on CT as time passes, so a repeat of the same test adds radiation without adding an answer. The question needs a different test: one that looks at the cerebrospinal fluid or at the arteries.',
          },
          {
            text: 'Go on to a [[proc.lumbar-puncture|lumbar puncture]] to look for blood and its breakdown products in the cerebrospinal fluid',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'When suspicion stays high after a normal CT taken many hours after onset, the classic next step is a lumbar puncture. Red cells that do not clear from the first tube to the last, and the yellow tint of xanthochromia (pigment from broken-down red cells, which takes hours to form), point to a bleed. Her platelet count and clotting are normal and the CT shows no mass, so the procedure is safe to do.',
          },
          {
            text: 'Arrange CT angiography of the brain arteries instead of a lumbar puncture',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'Some centres take this route, and it finds most aneurysms. Its weakness is that it shows an aneurysm but not whether it has bled, and small incidental aneurysms are fairly common. Practice varies; many teams use lumbar puncture first and angiography once bleeding is confirmed.',
          },
        ],
        after: 'After consent, the physician performs a lumbar puncture about twelve hours after the headache began. Four tubes are sent.',
      },
      {
        id: 'csf-result',
        situation: [
          'The fluid looked faintly pink in every tube. She remains alert, with a persistent headache.',
          'The laboratory telephones the result.',
        ],
        vitals: { hr: 80, bp: '172/98', rr: 16, spo2: 98, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.csf-analysis', label: 'Cerebrospinal fluid red cells', value: 'High in tube 1 and equally high in tube 4', note: 'a traumatic tap usually clears from the first tube to the last' },
          { id: 'lab.csf-analysis', label: 'Xanthochromia', value: 'Present' },
          { id: 'lab.csf-analysis', label: 'White cells, protein, glucose', value: 'No pattern of infection' },
        ],
        question: 'What does this mean, and what do you do?',
        options: [
          {
            text: 'Put it down to a traumatic tap, since some red cells are expected, and discharge her',
            quality: 'harmful',
            feedback: 'Blood from a needle injury usually thins from tube to tube and does not produce xanthochromia, because that pigment needs hours inside the body to form. Red cells that stay constant plus xanthochromia mean blood was already in the fluid. Explaining this away sends a ruptured aneurysm home.',
          },
          {
            text: 'Treat as [[cond.subarachnoid-hemorrhage|subarachnoid hemorrhage]]: urgent vessel imaging and neurosurgical referral, strict bed rest with frequent neurological checks, and blood pressure and pain control per protocol',
            quality: 'best',
            feedback: 'The fluid confirms a bleed that the late CT missed. The priorities are to find the aneurysm and have it secured early, because rebleeding is the most dangerous early complication. Until then the team keeps her calm and pain-free, avoids surges in blood pressure, and checks her [[proc.glasgow-coma-scale|Glasgow Coma Scale]] and pupils often. [[drug.nimodipine|Nimodipine]] is started by the treating team to reduce later ischemia.',
          },
          {
            text: 'Refer her to neurosurgery and continue routine four-hourly observations while waiting',
            quality: 'acceptable',
            feedback: 'The referral is the essential step, and it is made. Four-hourly checks are too far apart, though: rebleeding and [[cond.hydrocephalus|hydrocephalus]] can change her within minutes, and the earliest sign is a fall in alertness. She needs a monitored area and frequent neurological observations.',
          },
          {
            text: 'Start antibiotics for bacterial meningitis and wait for cultures',
            quality: 'poor',
            feedback: 'The fluid shows blood without the white cell, protein and glucose pattern of infection, and she has no fever. Antibiotics do no direct harm, but treating the wrong diagnosis delays imaging and neurosurgical care. Read the whole [[lab.csf-analysis|cerebrospinal fluid]] result, not only the stiff neck.',
          },
        ],
        after: 'CT angiography shows an aneurysm on the anterior communicating artery, part of the [[anat.cerebral-circulation|circle of Willis]]. Neurosurgery accepts her for transfer.',
      },
      {
        id: 'deterioration',
        situation: [
          'While she waits for transfer, her friend calls you: "She just grabbed her head and now she will not wake up properly."',
          'She opens her eyes only to pain, makes sounds but no words and pulls her hand away from a pinch. She has vomited.',
          'Both pupils are equal and react, but slowly.',
        ],
        vitals: { hr: 54, bp: '198/104', rr: 12, spo2: 95, on: 'room air', gcs: 8, other: ['Eyes 2, verbal 2, motor 4', 'Breathing irregular'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Give more pain relief and dim the lights; a severe headache is expected with this diagnosis',
            quality: 'harmful',
            feedback: 'A sudden fall from a Glasgow Coma Scale of 15 to 8 is not pain; it is a new intracranial event until proven otherwise. Sedating analgesia hides the neurological signs and depresses breathing that is already irregular. Minutes spent here are minutes of unrelieved pressure on the brain.',
          },
          {
            text: 'Lower her blood pressure quickly to normal as the first and only action',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'A rising blood pressure with a slow pulse and irregular breathing is [[find.cushing-triad|Cushing\'s triad]]: the body is forcing blood into a skull under pressure. Removing that response without treating its cause can cut [[phys.cerebral-perfusion-pressure|cerebral perfusion]]. Blood pressure is managed carefully by the treating team after the airway and the cause are dealt with.',
          },
          {
            text: 'Call for help, protect her airway and support breathing, raise the head of the bed, and get an immediate repeat CT with neurosurgery informed',
            quality: 'best',
            feedback: 'This is rebleeding or acute [[cond.hydrocephalus|hydrocephalus]] with [[cond.raised-intracranial-pressure|raised intracranial pressure]]. At a Glasgow Coma Scale of 8 with vomiting she cannot protect her airway, so airway and breathing come first, by the most skilled person available. The repeat scan separates the two causes; hydrocephalus is relieved by an [[proc.external-ventricular-drain|external ventricular drain]].',
          },
          {
            text: 'Repeat her observations in 15 minutes to confirm the change before calling anyone',
            quality: 'poor',
            feedback: 'The change is already unmistakable: three components of the scale have dropped and her vital signs have shifted. Waiting to confirm it risks an obstructed airway or a respiratory arrest. A fall of two or more points on the Glasgow Coma Scale is itself the trigger to escalate.',
          },
        ],
        after: 'Her airway is secured by the physician. The repeat CT shows new blood in the ventricles with hydrocephalus; a drain is placed and the aneurysm is secured the same day.',
      },
      {
        id: 'day-six',
        situation: [
          'Six days later on the neurosurgical unit she has been awake, talking and eating.',
          'This morning she is muddled about where she is, and her left arm drifts when she holds both arms out. She has no new headache.',
          'A colleague suggests she is "just tired after a bad night".',
        ],
        vitals: { hr: 86, bp: '134/78', rr: 16, spo2: 97, on: 'room air', temp: 37.3, gcs: 14 },
        results: [
          { id: 'lab.sodium', label: 'Sodium', value: 'slightly below the illustrative adult interval', note: 'a low sodium is common after subarachnoid hemorrhage' },
        ],
        question: 'How do you respond to this change?',
        options: [
          {
            text: 'Let her rest and reassess after lunch',
            quality: 'poor',
            feedback: 'New confusion with a new focal sign is never explained by tiredness in the second week after a subarachnoid hemorrhage. This is the period when narrowed arteries can starve part of the brain, and the injury becomes permanent if it is left. Hours matter.',
          },
          {
            text: 'Report it to the neurosurgical team at once as possible delayed cerebral ischemia, with a full set of neurological observations and a glucose',
            quality: 'best',
            feedback: 'Between roughly day 4 and day 14 the arteries bathed in blood can narrow (vasospasm) and cause delayed cerebral ischemia, which shows itself as new confusion or a new focal deficit. It is treatable when caught early, so the bedside observer who reports a subtle change is the main safeguard. [[cond.hyponatremia|Low sodium]], hydrocephalus, seizures and infection are checked at the same time.',
          },
          {
            text: 'Send a [[panel.bmp|basic metabolic panel]] and urine sample and await the results before telling the team',
            quality: 'acceptable',
            feedback: 'These tests are part of the work-up, since a low sodium and infection can both cause confusion. But they do not explain an arm drift, and waiting for results delays the team who can treat ischemia. Send the tests and make the call together.',
          },
          {
            text: 'Hold her [[drug.nimodipine|nimodipine]] because she is confused',
            quality: 'harmful',
            feedback: 'Nimodipine is given after aneurysmal subarachnoid hemorrhage to improve outcome through exactly this risk period. Stopping it on your own removes that protection when it is most needed. A dose is withheld only on the treating team\'s instruction, for example for low blood pressure.',
          },
        ],
        after: 'The team reviews her within minutes and imaging confirms narrowed arteries. With treatment in the intensive care unit her arm strength recovers over the next two days.',
      },
    ],
    debrief: {
      diagnosis: 'Aneurysmal [[cond.subarachnoid-hemorrhage|subarachnoid hemorrhage]] presenting as a thunderclap headache, with a normal late CT, a positive [[proc.lumbar-puncture|lumbar puncture]], early rebleeding with [[cond.hydrocephalus|hydrocephalus]] and later delayed cerebral ischemia.',
      points: [
        'A headache that peaks within about a minute is a red flag by itself ([[find.headache]]); a normal examination does not clear it.',
        '[[proc.ct-head|CT without contrast]] is the first test and is most sensitive early; its sensitivity falls with time from onset.',
        'After a normal CT with continuing suspicion, lumbar puncture (red cells that do not clear, xanthochromia) or vessel imaging follows; practice varies.',
        'Once the bleed is confirmed: early securing of the aneurysm, frequent neurological checks, calm, pain control and nimodipine.',
        'Three complications to watch for: rebleeding (early), hydrocephalus (any time) and delayed cerebral ischemia (roughly days 4 to 14).',
      ],
      pitfalls: [
        'Calling a first thunderclap headache migraine, or judging it by its response to pain relief.',
        'Reading constant red cells with xanthochromia as a traumatic tap.',
        'Putting new confusion in the second week down to tiredness.',
        'Treating the high blood pressure of [[find.cushing-triad|Cushing\'s triad]] instead of the pressure inside the skull.',
      ],
    },
    refs: [
      'cond.subarachnoid-hemorrhage', 'find.headache', 'find.neck-stiffness', 'proc.ct-head', 'proc.lumbar-puncture', 'lab.csf-analysis', 'drug.nimodipine',
      'cond.hydrocephalus', 'proc.external-ventricular-drain', 'cond.raised-intracranial-pressure', 'find.cushing-triad', 'proc.glasgow-coma-scale', 'anat.cerebral-circulation',
    ],
    sources: ['src.sah-aha-2023', 'src.ichd-3', 'src.openstax-ap2e'],
    review: 'draft',
  },
  // ───────────────────────── 4. Status epilepticus ─────────────────────────
  {
    id: 'nervous.case.status-epilepticus',
    system: 'nervous',
    title: 'A seizure that does not stop',
    teaser: 'A 31-year-old man still convulsing when you arrive at his workplace',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '31-year-old man, a warehouse worker, on the floor of the staff room. A co-worker called the emergency number.',
      'History: epilepsy since his teens with a tonic-clonic [[cond.seizure|seizure]] about twice a year. No diabetes, no head injury today.',
      'Medicines: an [[drug.antiseizure-medications|antiseizure medication]] twice a day. His co-worker says he ran out "a few days ago" and has been working double shifts.',
      'Allergies: none known.',
      'This episode: he cried out, went stiff and fell, then began jerking. The co-worker timed the call: the convulsion started six minutes before you walked in.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'He lies on his back between a table and a row of metal lockers, with rhythmic jerking of all four limbs.',
          'His jaw is clenched, there is frothy saliva at his lips and his breathing is noisy and irregular. His lips look dusky.',
          'A co-worker is trying to push a folded wallet between his teeth "so he does not swallow his tongue".',
        ],
        vitals: { hr: 138, spo2: 86, on: 'room air', gcs: 3, other: ['Convulsing: blood pressure and breathing rate not measurable', 'Convulsion time so far: 6 minutes'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Stop the co-worker, clear the space around him, pad his head, turn him toward his side as far as the jerking allows, suction what you can see, give high-concentration [[drug.oxygen|oxygen]] and keep timing',
            quality: 'best',
            feedback: 'Nothing goes into the mouth of a convulsing patient: the tongue cannot be swallowed, and objects break teeth and block the airway. Protecting him from injury, letting saliva drain and giving oxygen are what can be done for the airway while the jaw is clenched. The clock matters because a convulsion that has passed five minutes is unlikely to stop without drugs.',
          },
          {
            text: 'Hold his arms and legs firmly to stop the jerking while your partner prepares equipment',
            quality: 'harmful',
            feedback: 'Restraint does not shorten a seizure, because the jerking is driven by the brain, not by the limbs. Forcing against it can dislocate a shoulder or break a bone, and it injures rescuers. Guide him away from hard objects and protect his head instead.',
          },
          {
            text: 'Help the co-worker place the wallet, then insert an oral airway between his teeth',
            quality: 'harmful',
            feedback: 'Forcing anything through clenched teeth breaks teeth, cuts the mouth and can push fragments or the object itself into the airway. An oral airway cannot be placed during the clenched phase. If an adjunct is needed, a soft nasal airway is the option, with positioning and suction.',
          },
          {
            text: 'Stand back, keep him safe and wait for the seizure to end, as most seizures stop by themselves',
            quality: 'poor',
            feedback: 'Safety and waiting are correct in the first minutes, and most seizures do stop within two or three. He is already at six minutes with a low saturation, which is beyond that point. He needs oxygen, airway care and preparation for drug treatment now.',
          },
        ],
        after: 'The space is cleared, he is rolled toward his side and oxygen is running. His saturation rises to 92%. He is still convulsing.',
      },
      {
        id: 'first-line',
        situation: [
          'Eight minutes since the convulsion began. The jerking is as strong as before and he has not regained awareness at any point.',
          'Your partner has checked a capillary glucose. Finding a vein in a jerking arm looks difficult.',
        ],
        vitals: { hr: 140, spo2: 92, on: '15 L/min non-rebreather mask', gcs: 3, other: ['Capillary glucose 104 mg/dL (5.8 mmol/L)', 'Convulsion time: 8 minutes'] },
        question: 'What treatment now?',
        options: [
          {
            text: 'Spend as long as it takes to place an intravenous line, since seizure drugs work best in a vein',
            quality: 'poor',
            feedback: 'Minutes spent searching for a vein are minutes of continuing seizure, and the longer a seizure runs the harder it is to stop. A [[drug.benzodiazepines|benzodiazepine]] given into a muscle works well and needs no line. Try for access after the first dose, or have a second person try while it is given.',
          },
          {
            text: 'Give a [[drug.benzodiazepines|benzodiazepine]] now by the fastest route available, here intramuscular [[midazolam]] per protocol, and note the time',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'A tonic-clonic seizure lasting five minutes or more is treated as [[cond.status-epilepticus|status epilepticus]], and a benzodiazepine is the first-line drug. Without a line, the intramuscular route is quick and effective; with one, an intravenous benzodiazepine is used. The time of the dose guides when the next step is due. Roles that do not give these drugs continue airway care and call for someone who can.',
          },
          {
            text: 'Give intravenous [[dextrose]] in case the glucose reading is wrong',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'Checking glucose early was exactly right, because [[cond.hypoglycemia|hypoglycemia]] is a cause of seizures that is fixed in minutes. But the reading is normal, so dextrose treats nothing and still needs the line you do not have. The measured cause here is a seizure that needs a benzodiazepine.',
          },
          {
            text: 'Load him and drive to hospital at once, and leave drug treatment to the emergency department',
            quality: 'acceptable',
            feedback: 'For a crew that cannot give a benzodiazepine this is the right plan, with oxygen and airway care on the way and a pre-alert. For a crew that can, it gives up the most effective minutes: the first-line drug works best early. Treat, then move.',
          },
        ],
        after: 'The first benzodiazepine dose is given into the thigh at 9 minutes. You move him to the stretcher and start for hospital.',
      },
      {
        id: 'second-dose',
        situation: [
          'Five minutes after the first dose the jerking is weaker but has not stopped. He does not respond to voice or touch.',
          'Your partner now has an intravenous line in place. Hospital is 12 minutes away.',
        ],
        vitals: { hr: 132, bp: '158/92', rr: 22, spo2: 94, on: '15 L/min non-rebreather mask', etco2: 48, gcs: 3, other: ['Convulsion time: 14 minutes'] },
        question: 'He is still seizing after one dose. What now?',
        options: [
          {
            text: 'Give no more medication, because a second dose might stop his breathing',
            quality: 'poor',
            feedback: 'The concern is real, and it is why breathing is watched closely. But an uncontrolled seizure threatens his breathing and his brain more than a second protocol dose does. Under-treating is one of the commonest errors in status epilepticus.',
          },
          {
            text: 'Give a second benzodiazepine dose per protocol, watch his breathing with [[proc.capnography|capnography]] and a [[dev.bag-valve-mask|bag-valve-mask]] ready, and pre-alert the hospital',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Protocols allow one repeat dose when the first has not stopped the seizure. Benzodiazepines can slow breathing, more so after a long seizure, so ventilation is monitored and you are ready to assist it. The pre-alert lets the department prepare the next line of drugs and an airway team.',
          },
          {
            text: 'Keep giving benzodiazepine doses every couple of minutes until the jerking stops',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'Beyond two doses, more benzodiazepine adds little seizure control and a great deal of respiratory depression and low blood pressure. A seizure that has resisted two doses needs a different class of drug, not more of the same. Stacked doses are a recognised cause of avoidable respiratory arrest.',
          },
          {
            text: 'Continue oxygen and airway care, pre-alert the hospital and transport without a second dose',
            quality: 'acceptable',
            feedback: 'Supportive care and the pre-alert are right, and this is the correct course if your protocol allows only one dose. Where a second dose is permitted, it should be given: the seizure is now past 14 minutes and each further minute makes it more resistant to drugs.',
          },
        ],
        after: 'A second dose is given through the line. His breathing stays adequate with oxygen. On arrival at the emergency department he is still jerking, less forcefully.',
      },
      {
        id: 'second-line',
        situation: [
          'In the resuscitation room it is 28 minutes since the seizure began. Fine rhythmic jerking of the face and arms continues and he remains unresponsive.',
          'He has had two benzodiazepine doses. The airway team is at the bedside.',
        ],
        vitals: { hr: 126, bp: '146/88', rr: 20, spo2: 95, on: '15 L/min non-rebreather mask', temp: 38.1, etco2: 50, gcs: 3 },
        results: [
          { id: 'lab.glucose', label: 'Glucose', value: '112 mg/dL (6.2 mmol/L)' },
          { id: 'lab.sodium', label: 'Sodium', value: 'inside the illustrative adult interval' },
          { id: 'lab.lactate', label: 'Lactate', value: 'raised', note: 'expected after prolonged convulsive muscle activity' },
        ],
        question: 'What is the next step in seizure control?',
        options: [
          {
            text: 'Give a muscle relaxant so that the jerking stops, and observe him',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'A paralysing drug stops the movements but not the seizure: the brain goes on seizing, unseen and untreated. Paralysis also stops his breathing, so it is used only as part of intubation by an airway team, and then the brain must be watched with an [[proc.eeg|EEG]].',
          },
          {
            text: 'Send him for a [[proc.ct-head|CT of the head]] before giving any further drugs',
            quality: 'poor',
            feedback: 'Imaging has a place once the seizure is controlled, especially if the cause is unclear. A convulsing patient cannot be scanned safely or usefully, and the delay lets the seizure become harder to stop. Control first, then look for the cause.',
          },
          {
            text: 'Give a third and fourth benzodiazepine dose, since the first two weakened the seizure',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'The response to further benzodiazepine falls off while the sedation and respiratory depression add up. Established status needs a drug that works differently. More of the first-line drug mainly delays that step.',
          },
          {
            text: 'Give an intravenous second-line [[drug.antiseizure-medications|antiseizure medication]] now (dose per protocol), with the team prepared to intubate if it fails or his breathing does',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'A seizure that continues after adequate benzodiazepine doses is established status epilepticus, and the next step is a loading dose of an intravenous antiseizure medication such as levetiracetam, fosphenytoin or valproate. No one of these is clearly better than the others, so the choice follows the patient and the local protocol. If this also fails, the third line is anesthetic drugs with [[proc.endotracheal-intubation|intubation]] in intensive care.',
          },
        ],
        after: 'The second-line drug is infused over several minutes. The jerking stops 36 minutes after the seizure began.',
      },
      {
        id: 'not-waking',
        situation: [
          'Thirty minutes after the movements stopped he still does not open his eyes or respond to his name.',
          'Looking closely, you see brief twitches of his eyelids and his eyes drifting repeatedly to the left.',
          'A colleague says, "He is just post-ictal and full of sedatives. Let him sleep it off."',
        ],
        vitals: { hr: 104, bp: '128/76', rr: 16, spo2: 97, on: '4 L/min nasal cannula', temp: 37.8, gcs: 6 },
        question: 'How do you interpret this, and what do you do?',
        options: [
          {
            text: 'Agree that this is the expected recovery phase and reassess him in a few hours',
            quality: 'poor',
            feedback: 'Drowsiness after a seizure and after benzodiazepines is expected, but it should lighten steadily. No improvement at all after half an hour, with eyelid twitching and repeated eye deviation, suggests the seizure is continuing without convulsions. Waiting hours lets a treatable seizure go on injuring the brain.',
          },
          {
            text: 'Give flumazenil to reverse the benzodiazepines and see whether he wakes',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Reversing the benzodiazepines removes the drug that is helping to hold the seizure down and can bring the convulsions straight back. In a patient with epilepsy who has just been in status this is a recognised danger. If sedation is a concern, support his breathing and wait; do not reverse it.',
          },
          {
            text: 'Raise the possibility of non-convulsive status epilepticus with the physician, ask for an urgent [[proc.eeg|EEG]] and keep him monitored with airway care',
            quality: 'best',
            feedback: 'After convulsive status, electrical seizure activity can continue with few or no movements; subtle twitching and eye deviation are the clues. Only an EEG can confirm or exclude it, and it is treated as actively as the convulsions were. The team also looks for what set the episode off: here missed medication and lost sleep, with infection considered because of his temperature.',
          },
          {
            text: 'Arrange a CT of the head and blood tests to look for a cause, and review him when they are back',
            quality: 'acceptable',
            feedback: 'Looking for a cause is part of the plan, and a scan is reasonable in someone who is not waking. But a normal scan would not exclude ongoing seizure activity, which is the most urgent treatable explanation. Ask for the EEG at the same time.',
          },
        ],
        after: 'The EEG shows continuing seizure activity. He is treated further in the intensive care unit, wakes the next day, and his antiseizure medication is restarted with a plan so that he does not run out again.',
      },
    ],
    debrief: {
      diagnosis: 'Convulsive [[cond.status-epilepticus|status epilepticus]] in a man with known epilepsy, provoked by missed [[drug.antiseizure-medications|antiseizure medication]] and sleep loss, followed by non-convulsive status epilepticus.',
      points: [
        'A tonic-clonic seizure that lasts five minutes or more, or seizures without recovery between them, is treated as status epilepticus.',
        'First: protect from injury, position, suction, oxygen, nothing in the mouth, no restraint, and time the seizure.',
        'Check a glucose early in every seizure; treat it only if it is low.',
        'Treatment is stepwise: a [[drug.benzodiazepines|benzodiazepine]] by the fastest route (one repeat), then an intravenous antiseizure medication, then anesthetic drugs with intubation and EEG monitoring.',
        'A patient who does not wake after the movements stop may still be seizing: ask for an [[proc.eeg|EEG]].',
      ],
      pitfalls: [
        'Putting objects in the mouth or holding the limbs down.',
        'Delaying the first benzodiazepine dose while looking for a vein.',
        'Under-dosing from fear of respiratory depression, or stacking benzodiazepine doses instead of moving to the second line.',
        'Paralysing a seizing patient without EEG monitoring, or reversing benzodiazepines with flumazenil.',
      ],
    },
    refs: [
      'cond.status-epilepticus', 'cond.seizure', 'drug.benzodiazepines', 'drug.antiseizure-medications', 'proc.eeg', 'proc.capillary-glucose-testing',
      'proc.capnography', 'dev.bag-valve-mask', 'proc.endotracheal-intubation', 'find.coma', 'proc.glasgow-coma-scale',
    ],
    sources: ['src.status-aes-2016', 'src.ilae-status-2015', 'src.openstax-ap2e'],
    review: 'draft',
  },
  // ───────────────────────── 5. First seizure in clinic ─────────────────────────
  {
    id: 'nervous.case.first-seizure-clinic',
    system: 'nervous',
    title: 'First unprovoked seizure seen in clinic',
    teaser: 'A 22-year-old student who "blacked out" in her kitchen last week',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor', 'paramedic'],
    difficulty: 2,
    patient: [
      '22-year-old woman, a university student, attending a first-seizure clinic with her roommate eight days after the event.',
      'History: previously well. No head injury, no febrile seizures in childhood, no family history of epilepsy or of sudden death at a young age.',
      'Medicines: a combined oral contraceptive pill. No recreational drugs; a glass or two of wine at weekends, none that week.',
      'Allergies: none known.',
      'This episode: she remembers making toast at about 8 in the morning after an ordinary night, then waking on the floor with paramedics beside her. She was seen in an emergency department and sent home the same day.',
    ],
    stages: [
      {
        id: 'history',
        situation: [
          'She is well today and a little embarrassed. "I do not really know what happened. I probably just fainted. I had not eaten yet."',
          'Her neurological examination is normal. Her roommate, who was in the kitchen at the time, is sitting in the waiting room.',
        ],
        vitals: { hr: 72, bp: '112/70', rr: 14, spo2: 99, on: 'room air', gcs: 15, other: ['No drop in blood pressure on standing'] },
        question: 'What is the most useful next step?',
        options: [
          {
            text: 'Order an [[proc.eeg|EEG]] and an [[proc.mri-brain|MRI]] straight away and decide what happened when the results are back',
            quality: 'poor',
            feedback: 'Tests support a diagnosis here; they do not make it. An EEG between events is often normal in people with epilepsy and can show minor changes in people without it. Without a clear account of the event, the results cannot be interpreted.',
          },
          {
            text: 'Accept her explanation of a faint, reassure her and discharge her from the clinic',
            quality: 'harmful',
            feedback: 'She was unconscious and cannot describe what her body did, so her explanation is a guess. Closing the question without a witness account risks missing a first seizure, with consequences for driving, safety and the chance of another event. The person who saw it is a few metres away.',
          },
          {
            text: 'Invite the roommate in (with the patient\'s agreement) and take a step-by-step account of what she saw before, during and after',
            quality: 'best',
            feedback: 'The diagnosis of a seizure rests on the description of the event, and the patient was not there for most of it. A witness can describe the onset, the movements, colour, duration and recovery, which is what separates a seizure from [[find.syncope|syncope]]. Ask the patient, too, about earlier unexplained events such as brief blanks or jerks on waking.',
          },
          {
            text: 'Take a more detailed history from the patient alone, covering the days before the event',
            quality: 'acceptable',
            feedback: 'Sleep, alcohol, illness, new medicines and warning sensations are all worth asking about, and only she can report them. It still leaves a gap exactly where she lost awareness. Take her history and then bring in the witness.',
          },
        ],
        after: 'With the patient\'s agreement, her roommate joins the consultation.',
      },
      {
        id: 'witness-account',
        situation: [
          'The roommate says: "She was standing at the counter and stopped answering me. She made a strange cry, went completely stiff and fell straight backwards."',
          '"Then her arms and legs jerked, hard and in rhythm, for about two minutes. Her face went bluish. Afterwards she breathed heavily and did not know who I was for a good twenty minutes."',
          'The patient adds that the side of her tongue was sore for days and every muscle ached. She had no warning of lightheadedness, sweating or vision closing in.',
        ],
        question: 'How do you read this account?',
        options: [
          {
            text: 'A faint with a few brief jerks, which is common and harmless',
            quality: 'poor',
            feedback: 'Brief jerks do occur in fainting, but they last seconds, follow a warning of lightheadedness and greying vision, and are followed by quick recovery. Two minutes of stiffening and rhythmic jerking, blueness, a bitten side of the tongue and twenty minutes of confusion do not fit. The length of the recovery is one of the most reliable clues.',
          },
          {
            text: 'A generalized tonic-clonic [[cond.seizure|seizure]], with no provoking cause identified so far',
            quality: 'best',
            feedback: 'The sequence is typical: a cry and stiffening (tonic phase), rhythmic jerking (clonic phase), blueness, then prolonged confusion. A bite on the side of the tongue and muscle aches support it. With no fever, head injury, drug, alcohol withdrawal or metabolic cause found, it is called unprovoked, which matters for the risk of another.',
          },
          {
            text: 'A heart rhythm problem until proven otherwise, so she needs cardiology and not neurology',
            quality: 'acceptable',
            feedback: 'Keeping a cardiac cause in mind is good practice, because a dangerous rhythm can cause collapse with jerking and an ECG (a recording of the heart\'s electrical activity) is part of every first-seizure assessment. But rhythm-related collapse is usually brief, with pallor and rapid recovery. This account points to a seizure; check the ECG and go on with the neurological work-up.',
          },
          {
            text: 'A psychological event, since she is a student under stress and all the first tests were normal',
            quality: 'harmful',
            feedback: 'Nothing in the account suggests this, and normal first tests are the usual finding after a first seizure. Attributing a typical tonic-clonic seizure to stress stops the investigation and the safety advice she needs. Functional events are a positive diagnosis made on their own features, not a label for normal tests.',
          },
        ],
        after: 'You explain to her that the account describes a generalized tonic-clonic seizure, and that the next step is to look for a cause.',
      },
      {
        id: 'investigations',
        situation: [
          'She asks, "So what tests do I need? They took some blood in the emergency department and said it was fine."',
          'The emergency department record shows a normal glucose and electrolytes, and a negative pregnancy test.',
        ],
        results: [
          { id: 'lab.glucose', label: 'Glucose (emergency department)', value: 'inside the illustrative adult interval' },
          { id: 'lab.sodium', label: 'Sodium (emergency department)', value: 'inside the illustrative adult interval' },
          { id: 'lab.hcg', label: 'Pregnancy test', value: 'negative' },
        ],
        question: 'Which investigations do you arrange?',
        options: [
          {
            text: 'A 12-lead ECG, an [[proc.eeg|EEG]] and an [[proc.mri-brain|MRI of the brain]]',
            quality: 'best',
            feedback: 'The ECG screens for the inherited rhythm disorders that can imitate a seizure. The EEG may show a pattern that points to a type of epilepsy and to a higher chance of recurrence, although a normal recording does not exclude one. MRI looks for a structural cause such as a scar, a malformation or a [[cond.brain-tumor|tumor]]. Her blood tests have already excluded the common metabolic causes.',
          },
          {
            text: 'No further tests, since the blood tests were normal and she has recovered fully',
            quality: 'poor',
            feedback: 'Blood tests exclude causes such as a low glucose or sodium; they say nothing about the structure or electrical behaviour of the brain. Recovery between seizures is the rule, so feeling well is not reassurance. The remaining tests guide both the risk of recurrence and treatment.',
          },
          {
            text: 'An [[proc.eeg|EEG]] and MRI, without an ECG, because the event was clearly a seizure',
            quality: 'acceptable',
            feedback: 'These are the two main neurological tests and both are indicated. Leaving out the ECG saves almost nothing and gives up a quick screen for a rare but dangerous mimic. Add it; it takes five minutes.',
          },
          {
            text: 'A [[proc.lumbar-puncture|lumbar puncture]] today to exclude [[cond.encephalitis|encephalitis]]',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'A lumbar puncture is for a seizure with fever, a persisting change in behaviour or alertness, or other signs of brain infection. She was well before, recovered completely and has been well for eight days. An invasive test with no indication exposes her to its risks for no gain.',
          },
        ],
        after: 'Three weeks later she returns: the ECG, EEG and MRI are all normal.',
      },
      {
        id: 'treatment-decision',
        situation: [
          'She has had no further events. "If everything is normal, do I have epilepsy? Do I have to take tablets for the rest of my life?"',
          'Her roommate asks whether she should be on medication "just to be safe".',
        ],
        question: 'How do you answer?',
        options: [
          {
            text: 'Prescribe a daily [[drug.benzodiazepines|benzodiazepine]] for a few months as a precaution',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Benzodiazepines stop a seizure in progress; they are not a routine preventive for someone who has had one. Daily use brings sedation, tolerance and dependence, and stopping them can itself provoke seizures. If prevention is chosen, it is with a regular antiseizure medication.',
          },
          {
            text: 'Tell her she has epilepsy and must start an [[drug.antiseizure-medications|antiseizure medication]] today',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'A single unprovoked seizure with normal tests does not by itself meet the usual definition of epilepsy, and treatment after one is a choice, not a rule. Starting medication lowers the chance of an early second seizure but brings side effects and has not been shown to change the long-term outlook. If medication is chosen, the choice of drug takes into account her contraceptive pill and any future pregnancy, because some of these drugs interact with the pill or can harm a developing baby.',
          },
          {
            text: 'Explain that many people never have a second seizure, that treatment after a first is a shared decision, and that a second unprovoked seizure would change the advice; arrange neurology follow-up',
            quality: 'best',
            feedback: 'Epilepsy is usually diagnosed after two unprovoked seizures more than a day apart, or after one when tests show a high risk of more. With a normal examination, EEG and MRI her risk is at the lower end, and many neurologists would not start medication, though practice varies. An honest account of the benefits and costs lets her decide, and follow-up gives a route back if anything changes.',
          },
          {
            text: 'Tell her the normal tests prove it was not a seizure and that she needs no follow-up',
            quality: 'poor',
            feedback: 'Normal tests between events are common after a real seizure; the diagnosis rests on the witness account, which has not changed. Withdrawing the diagnosis also withdraws the safety advice. She needs a clear explanation and a plan, not false reassurance.',
          },
        ],
        after: 'After discussion she decides not to start medication for now and to return at once if anything further happens.',
      },
      {
        id: 'safety-advice',
        situation: [
          'Before she leaves she mentions that she drives to a weekend job, swims lengths twice a week and often takes long baths.',
          'Her roommate asks, "And what do I do if it happens again?"',
        ],
        question: 'What advice do you give?',
        options: [
          {
            text: 'Advise her to stay at home and avoid exercise, study and screens until a year has passed without a seizure',
            quality: 'poor',
            feedback: 'Restrictions should match real risks. Exercise, study and ordinary screen use are safe for nearly everyone after a seizure, and blanket limits cause isolation and low mood without preventing anything. Target the few situations where a sudden loss of awareness would be dangerous.',
          },
          {
            text: 'Tell her not to drive until she is cleared under local rules; to shower rather than bathe, swim only with someone who knows, and avoid unprotected heights; to keep regular sleep and limit alcohol; and teach her roommate seizure first aid',
            quality: 'best',
            feedback: 'The dangers after a seizure come from losing awareness in the wrong place: at the wheel, in water or at a height. Driving rules after a seizure are set by law and differ between jurisdictions, so she follows the local rule. Sleep loss and alcohol lower the seizure threshold. Her roommate should know to protect her head, turn her on her side afterwards, put nothing in her mouth, time the seizure and call for help if it passes five minutes.',
          },
          {
            text: 'Give her a printed leaflet on seizures and suggest she read it at home',
            quality: 'acceptable',
            feedback: 'Written information is valuable and people remember little of what they are told in clinic. A leaflet handed over without discussion, though, may never be read, and it cannot answer her questions about her own job, pool and bath. Go through the main points together and give the leaflet as a reminder.',
          },
          {
            text: 'Tell her that since her tests are normal she can carry on exactly as before, including driving',
            quality: 'harmful',
            feedback: 'Normal tests do not remove the risk of a second seizure, which is highest in the first months. A seizure while driving, swimming alone or in a bath can kill her or someone else. Driving against the legal restriction also has consequences for her licence and insurance.',
          },
        ],
        after: 'She arranges lifts to work for now, swaps baths for showers and swims with a friend who knows what to do. Her roommate practises the recovery position before they leave.',
      },
    ],
    debrief: {
      diagnosis: 'A first unprovoked generalized tonic-clonic [[cond.seizure|seizure]] with a normal examination, ECG, [[proc.eeg|EEG]] and [[proc.mri-brain|MRI]]; not treated with medication after shared discussion.',
      points: [
        'The diagnosis comes from the witness account: get it step by step, covering before, during and after.',
        'Seizure rather than [[find.syncope|syncope]]: no faint-like warning, stiffening then rhythmic jerking for a minute or more, blueness, a bitten side of the tongue, and confusion lasting many minutes.',
        'First-seizure work-up: glucose and electrolytes, a pregnancy test where relevant, an ECG, an EEG and brain imaging (MRI preferred).',
        'Normal tests do not exclude a seizure; an abnormal EEG or MRI raises the risk of recurrence.',
        'Medication after a single unprovoked seizure is a shared decision and practice varies; safety advice (driving, water, heights, sleep, alcohol) is for everyone.',
      ],
      pitfalls: [
        'Accepting the patient\'s own explanation for an event she was unconscious for.',
        'Calling the event a faint because of normal blood tests, or "not a seizure" because the EEG is normal.',
        'Forgetting the ECG.',
        'Giving no driving and water-safety advice, or giving blanket restrictions on normal life.',
      ],
    },
    refs: [
      'cond.seizure', 'find.syncope', 'proc.eeg', 'proc.mri-brain', 'drug.antiseizure-medications', 'drug.benzodiazepines', 'proc.neurological-examination',
      'cond.status-epilepticus', 'lab.glucose', 'lab.sodium',
    ],
    sources: ['src.ilae-seizures-2017', 'src.kandel-neural-science', 'src.openstax-ap2e'],
    review: 'draft',
  },
];

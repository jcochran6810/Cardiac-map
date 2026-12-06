import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Integumentary cases, part B (planned cases 6–10). Patients are synthetic and every value is a teaching value.
 * Each case follows its canonical condition page. `scope` is typical only: what a role may do varies by jurisdiction,
 * agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const PRESCRIBER: PlatformRole[] = ['er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 6. Pressure injury on the ward ─────────────────────────
  {
    id: 'integumentary.case.pressure-injury-ward',
    system: 'integumentary',
    title: 'Sacral skin damage in an immobile patient',
    teaser: 'An 84-year-old, four days after hip surgery, with a sore patch at the base of the spine',
    setting: 'ward',
    roles: ['general', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 1,
    patient: [
      '84-year-old man on an orthopedic ward, four days after surgery for a [[cond.hip-fracture|hip fracture]] sustained in a fall at home.',
      'Since surgery he has been drowsy and intermittently confused ([[find.delirium|delirium]]), eats less than half of each meal and has had episodes of [[find.urinary-incontinence|urinary incontinence]].',
      'History: type 2 diabetes, mild heart failure. He lies mostly on his back with the head of the bed raised because he says it eases his breathing.',
      'Medicines: regular pain relief after surgery, metformin and a diuretic. Allergies: none known.',
    ],
    stages: [
      {
        id: 'discovery',
        situation: [
          'During a wash, the student nurse finds an area of redness over the sacrum (the bony base of the spine) about 6 cm across. In its center is a shallow open patch.',
          'He winces when the area is touched. The sheet under him is damp.',
          'His heels have not yet been checked today.',
        ],
        vitals: { hr: 88, bp: '128/70', rr: 18, spo2: 95, on: 'room air', temp: 37.2, other: ['Drowsy but rousable, confused about the date'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Turn him off the sacrum onto his side with a small tilt, check whether the red skin blanches under light finger pressure, inspect every bony area including both heels, then report it and record what you see',
            quality: 'best',
            feedback: 'Removing pressure is the first treatment of any [[cond.pressure-injury|pressure injury]]: blood flow returns only when the load comes off. The blanching test separates reversible redness from tissue damage, and a full head-to-toe [[proc.skin-examination|skin check]] matters because a patient with one injury often has others, heels being the next most common site.',
          },
          {
            text: 'Put a protective foam dressing over the area, tell the nurse in charge, and turn him at the next scheduled repositioning',
            quality: 'acceptable',
            feedback: 'Reporting and protecting the skin are both right, and a foam dressing can reduce friction. But a dressing does not take pressure off: he stays on the injured area until the next turn, and the rest of his skin has still not been checked.',
          },
          {
            text: 'Apply a barrier cream for the moisture and record "red sacrum" in the notes',
            quality: 'poor',
            feedback: 'Moisture does make skin fragile, and a barrier product has a place, but this record gives no size, stage or wound description that the next shift could compare against, and nothing has been done about the pressure that caused the damage.',
          },
          {
            text: 'Massage the red area firmly to bring the circulation back, then settle him on his back again',
            quality: 'harmful',
            feedback: 'Massaging reddened skin over a bony area is advised against: it adds friction and deforming force to tissue that is already injured. Returning him to his back puts the full load straight back on the sacrum.',
          },
        ],
        after: 'He is tilted onto his left side with pillows behind him. The sacral area and both heels are examined in good light.',
      },
      {
        id: 'staging',
        situation: [
          'Over the sacrum: a 3 cm by 2 cm shallow open area with a pink, moist wound bed. There is no yellow or black tissue, and fat cannot be seen. The skin around it is red and does not blanch.',
          'Right heel: intact skin with a patch of redness that does not blanch when pressed.',
          'Left heel: normal skin that blanches.',
        ],
        question: 'How do you stage and record these findings?',
        options: [
          {
            text: 'Record the sacrum as stage 2 and ask the wound care nurse to assess the heel later in the week',
            quality: 'acceptable',
            feedback: 'The sacral stage is correct. The heel already meets the definition of a stage 1 injury, so it should be recorded and offloaded now rather than waiting; a specialist review is useful, but it does not replace recognizing what is in front of you.',
          },
          {
            text: 'Record the sacrum as stage 3 because the skin is broken',
            quality: 'poor',
            feedback: 'Broken skin alone does not make a wound stage 3. Stage 3 is full-thickness loss in which fat may be visible; this bed is pink dermis. Overstaging distorts the record and the picture of how the wound is changing.',
          },
          {
            text: 'Sacrum: stage 2 (partial-thickness loss with exposed pink dermis). Right heel: stage 1 (intact, non-blanchable redness). Record the size, wound bed, edges and surrounding skin of each, and report them as injuries that developed in hospital per local policy',
            quality: 'best',
            feedback: 'The staging system describes what the tissue shows: stage 1 is intact skin with non-blanchable redness, stage 2 is partial-thickness loss with a viable pink or red bed and no visible fat or slough. A measured description lets anyone see later whether the wound is healing, and reporting supports the review of how it happened. The [[tool.wound-staging-trainer]] practices these distinctions.',
          },
          {
            text: 'Record both areas as moisture damage from incontinence only, so no pressure-injury plan is needed',
            quality: 'harmful',
            feedback: 'Incontinence-associated dermatitis is a real mimic, but it usually affects the skin in contact with urine or stool in a diffuse pattern, not a defined area over a bony point; a lesion on the heel cannot be explained by incontinence at all. Labelling these as moisture damage stops the offloading that would let them heal.',
          },
        ],
        after: 'Both injuries are recorded with measurements, and the medical team and the wound care nurse are informed.',
      },
      {
        id: 'care-plan',
        situation: [
          'At the team huddle the nurse in charge asks for a plan for the next days.',
          'He is still drowsy for much of the day and does not shift his own weight. He eats poorly and is incontinent at times.',
        ],
        question: 'Which plan best protects his skin?',
        options: [
          {
            text: 'Order the special mattress and start two-hourly turns, and leave nutrition and continence for when he is more alert',
            quality: 'acceptable',
            feedback: 'Pressure redistribution and repositioning are the core of the plan. Poor intake and wet skin are present now, though, and both slow healing and raise the risk of new damage, so they belong in today\'s plan.',
          },
          {
            text: 'A [[dev.pressure-redistribution-surfaces|pressure-redistributing mattress]], a written repositioning schedule using side tilts, heels floated off the bed, the head of the bed kept as low as his breathing allows, prompt incontinence care, a dietitian review and a moist dressing on the sacral wound',
            quality: 'best',
            feedback: 'Pressure injuries come from pressure and shear acting on skin made vulnerable by immobility, moisture and poor nutrition, so [[proc.pressure-injury-prevention|prevention]] tackles each of them. A raised head of the bed makes him slide and adds shear over the sacrum. Treating the [[find.delirium|delirium]] and getting him moving with physiotherapy also helps, because a patient who moves protects his own skin.',
          },
          {
            text: 'Leave the sacral wound open to the air so it dries out, and sit him out in a chair for most of the day',
            quality: 'poor',
            feedback: 'Shallow wounds heal faster in a moist, protected environment than when left to dry. Getting out of bed is good, but long periods sitting load the sacrum and buttocks; seated time needs a pressure-redistributing cushion and a limit agreed with the team.',
          },
          {
            text: 'Sit him on a ring-shaped (donut) cushion and keep the head of the bed raised steeply all day',
            quality: 'harmful',
            feedback: 'Ring cushions concentrate pressure on the tissue under the ring and reduce blood flow to the center, so they are not used to prevent or treat pressure injuries. A steeply raised bed adds shear across the sacrum. Together they make the injury worse.',
          },
        ],
        after: 'The plan is written into his care record and the mattress arrives that afternoon.',
      },
      {
        id: 'change',
        situation: [
          'Six days later the sacral wound looks different. Its base is covered with yellow, stringy tissue (slough), so the depth can no longer be seen.',
          'The redness around the wound has spread by 2 cm beyond yesterday\'s marked edge and feels warm. The dressing has a new unpleasant odor.',
          'He is more confused than yesterday.',
        ],
        vitals: { hr: 104, bp: '112/64', rr: 22, spo2: 94, on: 'room air', temp: 38.4, other: ['More confused than yesterday'] },
        question: 'What do you do now?',
        options: [
          {
            text: 'Record the change in detail and ask the wound care nurse to review it on tomorrow\'s visit',
            quality: 'acceptable',
            feedback: 'The record and the specialist review are both needed, and the wound nurse will help plan [[proc.debridement|debridement]]. But fever, a raised heart rate and new confusion change this from a wound question into a possible systemic infection, which cannot wait a day.',
          },
          {
            text: 'Keep recording it as a healing stage 2 because that was its first stage',
            quality: 'poor',
            feedback: 'The stage records the deepest tissue seen or the reason it cannot be seen; it is not frozen at the first assessment. A wound that has become unstageable and possibly infected recorded as "healing stage 2" hides the deterioration from everyone reading the notes.',
          },
          {
            text: 'Scrape the slough off at the bedside with forceps and scissors to see the base before calling anyone',
            quality: 'harmful',
            feedback: 'Debridement is a skilled procedure chosen and performed by trained clinicians, with attention to bleeding risk, pain relief and the type of tissue. Cutting at the wound without that training can cause bleeding and deeper injury, and it delays the escalation he needs now.',
          },
          {
            text: 'Re-describe the wound as unstageable (base hidden by slough), recognize spreading redness, fever and new confusion as signs of possible infection, and escalate to the medical team now',
            quality: 'best',
            feedback: 'When slough or eschar hides the base, the depth cannot be known, so the wound is recorded as unstageable rather than guessed. Spreading redness, warmth, odor, fever and new confusion are [[find.wound-infection-signs|signs of infection]] that may be spreading into deeper tissue or the bloodstream ([[cond.sepsis|sepsis]]), which needs medical review now, not at the next wound round.',
          },
        ],
        after: 'The medical team assess him promptly, take [[lab.blood-culture|blood cultures]], start treatment for a wound infection and arrange surgical review of the wound.',
      },
    ],
    debrief: {
      diagnosis: 'Hospital-acquired [[cond.pressure-injury|pressure injuries]] (sacral stage 2 that later became unstageable with infection; right heel stage 1) in an older adult with reduced mobility, delirium, incontinence and poor intake.',
      points: [
        'Offloading pressure is the first treatment; dressings and creams do not replace it.',
        'Stage by what the tissue shows: intact non-blanchable redness is stage 1, a pink partial-thickness bed is stage 2, a hidden base is unstageable.',
        'Check every bony area, especially heels, once one injury is found.',
        'Prevention is a team plan covering surfaces, repositioning, shear, moisture, nutrition and mobility.',
        'Spreading redness, fever or new confusion around a wound mean possible infection and need prompt medical review.',
      ],
      pitfalls: [
        'Massaging red skin over bony areas or using ring cushions.',
        'Calling every sacral lesion moisture damage, or calling every open wound stage 3.',
        'Keeping the first stage in the notes after the wound has changed.',
      ],
    },
    refs: ['cond.pressure-injury', 'proc.pressure-injury-prevention', 'dev.pressure-redistribution-surfaces', 'proc.wound-assessment', 'proc.wound-dressing', 'proc.debridement', 'find.skin-ulcer', 'find.wound-infection-signs', 'tool.wound-staging-trainer', 'find.delirium'],
    sources: ['src.pressure-injury-staging-2016', 'src.pressure-injury-guideline-2019', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 7. Exertional heat stroke ─────────────────────────
  {
    id: 'integumentary.case.heat-stroke-field',
    system: 'integumentary',
    title: 'Collapse and confusion at an outdoor event in a heat wave',
    teaser: 'A runner who fell near the finish line and now does not know where he is',
    setting: 'prehospital',
    roles: ['general', 'emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '27-year-old man running a charity 10 km race on a hot, humid afternoon during a heat wave.',
      'He trained for the race but has been unwell with a cold this week and drank little before the start.',
      'No known medical conditions, no regular medicines, no known allergies. His friend says he took nothing else before the race.',
    ],
    stages: [
      {
        id: 'collapse',
        situation: [
          'He stumbled and fell about 200 m before the finish. At the medical tent he is restless, swearing and trying to get up, and cannot say where he is.',
          'His skin is hot, flushed and wet with sweat. He is breathing fast.',
          'A cold-water immersion tub is set up at the tent. A rectal thermometer is available.',
        ],
        vitals: { hr: 148, bp: '102/58', rr: 30, spo2: 97, on: 'room air', temp: 41.6, gcs: 12, other: ['Rectal temperature 41.6 °C', 'Capillary glucose 6.1 mmol/L (110 mg/dL)'] },
        question: 'What is your first priority?',
        options: [
          {
            text: 'Move him to shade, strip off his kit, cover him with ice-water-soaked towels rotated every few minutes and fan him while you arrange transport',
            quality: 'acceptable',
            feedback: 'Wet towels, ice and moving air all cool, and this is a reasonable method where immersion is not possible. It is slower than immersion, so with a tub ready a few meters away it is second choice; keep checking the core temperature either way.',
          },
          {
            text: 'Treat as heat stroke: put him into the cold-water tub now, keeping his head and airway supported, and cool on site before transport while monitoring rectal temperature',
            quality: 'best',
            feedback: 'A very high core temperature with altered mental state after exertion in heat is [[cond.heat-illness|heat stroke]] until proved otherwise. Damage depends on how high and how long the temperature stays up, so rapid cooling comes first; whole-body cold-water immersion is the fastest field method, and where it is available the usual teaching is "cool first, transport second". Sweating does not exclude heat stroke after exercise.',
          },
          {
            text: 'Load him into the ambulance right away and start cooling at the hospital',
            quality: 'poor',
            feedback: 'Transport without cooling means the temperature stays dangerously high for the whole journey and handover. The harm from heat stroke builds with every minute above the critical range, so effective cooling on scene, when it is available, is the better choice.',
          },
          {
            text: 'Give him a dose of [[drug.acetaminophen|acetaminophen]] with a large drink of water and let him sit in the shade to recover',
            quality: 'harmful',
            feedback: 'Fever drugs lower a temperature set point that is raised by infection; in heat stroke the set point is normal and the body is simply overwhelmed, so they do not work, and acetaminophen adds strain to a liver that heat may already be injuring. A confused patient also cannot protect his airway when drinking.',
          },
        ],
        after: 'He is lowered into the tub with two helpers holding his head and shoulders above the water. Cooling begins within minutes of his collapse.',
      },
      {
        id: 'cooling',
        situation: [
          'He has been in the tub for about ten minutes. He is calmer and answers some questions. He has started to shiver.',
          'The rectal probe now reads 39.4 °C and is still falling.',
        ],
        vitals: { hr: 118, bp: '108/64', rr: 22, spo2: 98, on: 'room air', temp: 39.4, gcs: 14 },
        question: 'How do you manage the rest of the cooling?',
        options: [
          {
            text: 'Take him out now that he is talking, then recheck his rectal temperature in a few minutes',
            quality: 'acceptable',
            feedback: 'His improving mental state is a good sign and rechecking is right, but he is still above the usual stop point; a temperature that rebounds can bring the confusion back. A few more minutes of cooling with monitoring is safer.',
          },
          {
            text: 'Stop as soon as his skin feels cool to the touch, without further temperature checks',
            quality: 'poor',
            feedback: 'Skin in cold water feels cold long before the core has cooled. Only a core measurement such as a [[proc.temperature-measurement|rectal temperature]] tells you where he is; oral, ear and forehead readings are unreliable in this setting.',
          },
          {
            text: 'Keep him in the ice water until his temperature reads 36.5 °C',
            quality: 'harmful',
            feedback: 'Cooling to normal in the tub overshoots: the temperature keeps falling after he comes out and can drop into hypothermia, with shivering, arrhythmia risk and confusion of its own.',
          },
          {
            text: 'Keep cooling with continuous rectal temperature readings, take him out when he reaches the stop point in your protocol (commonly about 39 °C), dry him and keep checking, because the temperature keeps falling after removal',
            quality: 'best',
            feedback: 'Cooling is stopped a little above normal because core temperature continues to drop after leaving the water; continuing to normal risks overshooting into [[cond.hypothermia|hypothermia]]. Exact stop points vary between protocols. Shivering is expected during immersion and is not, on its own, a reason to stop early.',
          },
        ],
        after: 'He comes out at 39.0 °C, is dried and covered lightly, and his temperature settles at 38.4 °C. He is taken by ambulance to the emergency department.',
      },
      {
        id: 'emergency-department',
        situation: [
          'In the emergency department he is alert but tired and aches all over. His temperature is 38.1 °C.',
          'He has passed a small amount of dark urine. His mucous membranes are dry.',
          'First blood results are back.',
        ],
        vitals: { hr: 104, bp: '112/66', rr: 18, spo2: 98, on: 'room air', temp: 38.1, gcs: 15 },
        results: [
          { id: 'lab.creatine-kinase', label: 'Creatine kinase', value: '9,800 U/L', note: 'raised' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.9 mg/dL (168 µmol/L)', note: 'raised; no previous result' },
          { id: 'lab.potassium', label: 'Potassium', value: '5.3 mmol/L', note: 'mildly raised' },
          { id: 'lab.ast', label: 'AST', value: '210 U/L', note: 'raised' },
          { id: 'lab.platelet-count', label: 'Platelets', value: '140 × 10⁹/L' },
        ],
        question: 'What does he need now?',
        options: [
          {
            text: 'Give intravenous [[drug.crystalloids|crystalloid]] guided by his volume status and urine output, run an ECG, and repeat creatine kinase, kidney function, potassium, liver tests and clotting over the next hours',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Heat stroke can injure muscle ([[cond.rhabdomyolysis|rhabdomyolysis]]), kidneys ([[cond.acute-kidney-injury|acute kidney injury]]), liver and clotting, and some of these peak a day or more after the event. Fluids correct his dehydration and protect the kidneys, an ECG looks for effects of potassium, and repeated tests show the trend; the [[tool.rhabdo-ck-trends]] tool shows why one value is not enough.',
          },
          {
            text: 'Encourage oral fluids now that he is alert and recheck the bloods tomorrow morning',
            quality: 'acceptable',
            feedback: 'Drinking is safe now he is fully alert, but with dark urine, a raised creatinine and a high creatine kinase he needs more fluid, more reliably, than he is likely to drink, and the bloods need repeating sooner than tomorrow.',
          },
          {
            text: 'Discharge him home because his temperature has come down and he is talking normally',
            quality: 'poor',
            feedback: 'A normal temperature and normal speech do not mean the organs are safe. His results already show muscle and kidney injury, which can worsen over the following hours; heat stroke is normally observed in hospital.',
          },
          {
            text: 'Give a regular [[drug.nsaids|anti-inflammatory painkiller]] for his muscle aches and send him to the waiting room',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Anti-inflammatory drugs reduce blood flow within the kidney and can worsen kidney injury that is already present. His aches come from muscle breakdown, which needs fluids and monitoring, not a drug that adds kidney risk.',
          },
        ],
        after: 'He is admitted to a monitored bed with intravenous fluids and hourly urine output recorded.',
      },
      {
        id: 'overnight',
        situation: [
          'Twelve hours later his urine is still tea-colored and he has passed little of it in the last few hours despite fluids.',
          'The nurse notices oozing around his cannula and a few new bruises on his arms.',
        ],
        vitals: { hr: 98, bp: '118/70', rr: 18, spo2: 97, on: 'room air', temp: 37.6, gcs: 15, other: ['Urine output low for the last 3 hours'] },
        results: [
          { id: 'lab.creatine-kinase', label: 'Creatine kinase', value: '31,000 U/L', note: 'rising' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '2.6 mg/dL (230 µmol/L)', note: 'rising' },
          { id: 'lab.potassium', label: 'Potassium', value: '5.8 mmol/L' },
          { id: 'lab.platelet-count', label: 'Platelets', value: '62 × 10⁹/L', note: 'falling' },
          { id: 'lab.pt-inr', label: 'INR', value: '1.8', note: 'prolonged' },
        ],
        question: 'What is the most important next step?',
        options: [
          {
            text: 'Increase his fluid rate, put him on a cardiac monitor and repeat the bloods in two hours before calling anyone',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'More fluid and cardiac monitoring are sensible, but with low urine output extra fluid may not be excreted and can build up, and the combination of rising potassium and a clotting problem needs a senior decision now rather than after another set of results.',
          },
          {
            text: 'Put a pressure dressing on the cannula site and review the bruising at the morning ward round',
            quality: 'poor',
            feedback: 'The dressing deals with the ooze but not its cause. New bleeding with falling platelets is a sign of a systemic clotting problem and should be reported now.',
          },
          {
            text: 'Escalate now to the senior and critical care teams: worsening kidney injury with a rising potassium, and falling platelets with prolonged clotting suggesting [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]]',
            quality: 'best',
            feedback: 'Heat stroke can cause late multi-organ injury: muscle breakdown feeding kidney injury, and a clotting disturbance that shows as bleeding from lines and bruising. Rising potassium and falling urine output may need kidney replacement therapy, and the clotting picture needs specialist management; both belong in a critical care setting.',
          },
          {
            text: 'Give [[furosemide]] to force more urine out and stop the intravenous fluids',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'A diuretic does not treat kidney injury from muscle breakdown and, in a patient who may still be short of fluid, can make the kidneys worse. Fluid and diuretic decisions here belong to the senior team with the whole picture.',
          },
        ],
        after: 'He is moved to intensive care, where his kidney function and clotting are supported. Over the next week both recover.',
      },
    ],
    debrief: {
      diagnosis: 'Exertional [[cond.heat-illness|heat stroke]] complicated by [[cond.rhabdomyolysis|rhabdomyolysis]], [[cond.acute-kidney-injury|acute kidney injury]] and a clotting disturbance consistent with [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]].',
      points: [
        'Heat stroke is a high core temperature with brain dysfunction; after exertion the skin is often still sweaty.',
        'Measure core temperature (rectal in the field) and cool rapidly; cold-water immersion is the fastest method.',
        'Stop cooling a little above normal (protocols differ) because the temperature keeps falling.',
        'Antipyretics do not treat heat stroke.',
        'Organ injury (muscle, kidney, liver, clotting) can appear or worsen hours later, so admit and trend the results.',
        'Return to exercise after heat stroke is gradual and follows medical review.',
      ],
      pitfalls: [
        'Ruling out heat stroke because the patient is sweating or because an oral or ear temperature is lower.',
        'Transporting without cooling when effective cooling is available on scene.',
        'Discharging once the temperature and speech are normal.',
      ],
    },
    refs: ['cond.heat-illness', 'phys.thermoregulation', 'phys.sweating', 'proc.temperature-measurement', 'cond.rhabdomyolysis', 'cond.acute-kidney-injury', 'cond.disseminated-intravascular-coagulation', 'lab.creatine-kinase', 'tool.rhabdo-ck-trends', 'cond.malignant-hyperthermia'],
    sources: ['src.heat-illness-wms-2024', 'src.rhabdo-2009', 'src.kdigo-aki-2012', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 8. Accidental hypothermia ─────────────────────────
  {
    id: 'integumentary.case.hypothermia-found-outdoors',
    system: 'integumentary',
    title: 'Older adult found cold and drowsy',
    teaser: 'A 79-year-old found in her back garden early on a frosty morning',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'medical-student'],
    difficulty: 2,
    patient: [
      '79-year-old woman who lives alone. A neighbor found her lying on the frozen lawn at 7 a.m.; she was last seen the previous evening.',
      'History (from the neighbor and her medication list): underactive thyroid, high blood pressure, mild memory problems.',
      'Medicines: levothyroxine, an antihypertensive and a sleeping tablet. Allergies: none known.',
      'Overnight air temperature was just below freezing. She is wearing a damp nightdress and a cardigan.',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'She is lying on her side on wet grass. She mumbles when spoken to but does not open her eyes fully. She is not shivering.',
          'Her skin is pale and very cold to touch, including the abdomen. She has a slow, faint radial pulse.',
          'Her left leg looks shortened and turned outward.',
        ],
        vitals: { hr: 46, bp: '96/58', rr: 10, spo2: 91, on: 'room air', gcs: 10, other: ['Pulse oximeter signal weak and intermittent', 'Low-reading thermometer: about 30 °C (epitympanic estimate)', 'Capillary glucose 4.8 mmol/L (86 mg/dL)'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Cover her where she lies with blankets and move her quickly into the ambulance before removing anything',
            quality: 'acceptable',
            feedback: 'Covering her and getting her into a warm vehicle limits further cooling, and in bad weather a quick move first can be the right call. Wet clothing keeps drawing heat out, though, so it should come off as soon as she is sheltered, and the move itself must stay gentle and horizontal.',
          },
          {
            text: 'Handle her gently and keep her horizontal, move her off the wet ground, cut away the wet clothes, wrap her in dry insulation with a vapor barrier and head cover, give oxygen, and prepare to transport lying flat',
            quality: 'best',
            feedback: 'Drowsiness without shivering in a cold, exposed person suggests moderate [[cond.hypothermia|hypothermia]]. A cold heart is irritable: rough handling or sitting her up can trigger [[ventricular-fibrillation|ventricular fibrillation]]. Stopping further heat loss (off the ground, out of wet clothes, insulated) is the first rewarming step, and cutting clothes avoids moving her limbs. Her leg position also suggests a [[cond.hip-fracture|hip fracture]], another reason to move her carefully.',
          },
          {
            text: 'Sit her up and give her a hot, sweet drink to warm her from the inside',
            quality: 'poor',
            feedback: 'She is too drowsy to swallow safely, so a drink risks [[cond.aspiration|aspiration]], and a warm drink adds very little heat anyway. Sitting a moderately hypothermic patient upright can also drop her blood pressure.',
          },
          {
            text: 'Rub her arms and legs briskly and help her walk to the ambulance to get her circulation going',
            quality: 'harmful',
            feedback: 'Rubbing and exercising cold limbs sends cold, acidic blood from the limbs back to the core, and the jostling can trigger ventricular fibrillation in a cold heart. Walking is also impossible with a likely hip fracture.',
          },
        ],
        after: 'She is moved flat onto a scoop stretcher into the warm ambulance, wet clothes cut away and wrapped in dry blankets, a foil layer and a hat.',
      },
      {
        id: 'transport',
        situation: [
          'In the ambulance her monitor shows a slow regular rhythm with a small extra hump at the end of each QRS complex (J or Osborn waves).',
          'She is still drowsy and not shivering. The nearest emergency department is 20 minutes away; the hospital with extracorporeal rewarming is 45 minutes away.',
        ],
        vitals: { hr: 44, bp: '94/56', rr: 10, spo2: 94, on: '4 L/min oxygen by nasal cannula', gcs: 10 },
        question: 'How do you rewarm her on the way?',
        options: [
          {
            text: 'Rely on passive rewarming in blankets and a warm cab, and monitor her closely',
            quality: 'acceptable',
            feedback: 'Insulation alone works when the patient can generate heat by shivering. She is no longer shivering, so she warms very slowly without an added heat source, but this approach is safe and is reasonable if no heat packs or blankets are available.',
          },
          {
            text: 'Stop for ten minutes before leaving so she can rewarm in the stationary ambulance',
            quality: 'poor',
            feedback: 'Rewarming in the field is slow, and a delay keeps her from definitive care and from treatment of the other problems that may explain the fall. Warming continues during transport.',
          },
          {
            text: 'Add active external warming to the trunk only (wrapped chemical heat packs or a heating blanket on chest, armpits and back, never directly on skin), keep the cab warm, keep handling gentle and alert the receiving hospital',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'Heat applied to the trunk warms the core where it matters while limbs stay vasoconstricted. Heat sources placed directly on cold, poorly perfused skin can burn it. A perfusing rhythm in moderate hypothermia means transport to an appropriate emergency department with an early call; the choice of a center that can offer extracorporeal rewarming depends mostly on cardiac instability or arrest and local systems. Warmed intravenous fluids, if given, follow protocol.',
          },
          {
            text: 'Place unwrapped heat packs on her hands and feet and massage her limbs to improve circulation',
            quality: 'harmful',
            feedback: 'Heating and rubbing the limbs opens up cold peripheral vessels, can lower core temperature and blood pressure further and may trigger arrhythmias. Direct heat packs on cold skin can also cause [[cond.thermal-burns|burns]] that she cannot feel.',
          },
        ],
        after: 'She arrives at the emergency department with her rhythm and blood pressure unchanged. Her core temperature by esophageal probe is 29.6 °C.',
      },
      {
        id: 'arrest',
        situation: [
          'While she is being moved from the stretcher onto the hospital bed, the monitor changes to a chaotic rhythm and she stops breathing. No pulse can be felt.',
          'The rhythm is [[ventricular-fibrillation|ventricular fibrillation]].',
        ],
        vitals: { hr: 0, bp: 'unrecordable', rr: 0, gcs: 3, other: ['Core temperature 29.6 °C'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Start high-quality chest compressions, defibrillate, call the resuscitation team and ask early about extracorporeal rewarming; follow your guideline\'s hypothermia changes to repeated shocks and drug timing',
            quality: 'best',
            feedback: 'A hypothermic arrest is treated with CPR and [[defibrillation]]; current guidance differs on how many shocks and how much medication to give below about 30 °C, so local protocol applies. The cold brain tolerates low flow better than at normal temperature, and patients have recovered well after long resuscitation, which is why [[ecmo-cannulation|extracorporeal rewarming]] is considered early in cardiac arrest from hypothermia.',
          },
          {
            text: 'Start chest compressions and call for help, and leave defibrillation until her temperature is above 30 °C',
            quality: 'acceptable',
            feedback: 'Compressions and calling for help are right. Some older guidance advised limiting shocks until rewarmed, but current guidelines support attempting defibrillation when the rhythm is shockable; withholding it entirely gives up a treatment that may work.',
          },
          {
            text: 'Check for a pulse for a full two minutes before starting anything, because a cold patient\'s pulse is hard to feel',
            quality: 'poor',
            feedback: 'In hypothermia a longer pulse check than usual is reasonable before CPR (guidance commonly suggests up to about a minute) because a weak, slow pulse is easy to miss. Here the monitor already shows ventricular fibrillation, which has no output, so compressions start at once.',
          },
          {
            text: 'Stop resuscitation because she is cold, unresponsive and her pupils are fixed',
            quality: 'harmful',
            feedback: 'Cold alone can cause fixed pupils, no detectable pulse and the appearance of death. Hypothermic patients are not declared dead on these signs while cold unless there are injuries incompatible with life or other clear criteria in local guidance.',
          },
        ],
        after: 'After CPR and a shock, a slow organized rhythm with a pulse returns. She is warmed actively in intensive care and her temperature rises steadily.',
      },
      {
        id: 'why',
        situation: [
          'The next day she is warm and awake. She remembers going outside to fetch the cat and her leg "giving way".',
          'An X-ray confirms a hip fracture. On her sacrum and left hip, where she lay on the ground, there are patches of red skin that do not blanch, one of them with a blister.',
        ],
        vitals: { hr: 78, bp: '132/76', rr: 16, spo2: 96, on: 'room air', temp: 36.8, gcs: 15 },
        results: [
          { id: 'lab.creatine-kinase', label: 'Creatine kinase', value: '4,200 U/L', note: 'raised' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.3 mg/dL (115 µmol/L)', note: 'slightly above her previous result' },
          { id: 'lab.tsh', label: 'TSH', value: 'within the laboratory\'s interval' },
          { id: 'lab.glucose', label: 'Glucose', value: '6.4 mmol/L (115 mg/dL)' },
        ],
        question: 'Which plan covers what the long lie on the ground has done?',
        options: [
          {
            text: 'Focus on the hip fracture surgery and leave the skin and medication review to the orthopedic ward',
            quality: 'acceptable',
            feedback: 'The fracture does need prompt surgery, and the orthopedic team will continue care. Recording the pressure damage and reviewing the sleeping tablet now costs little and prevents both from being lost in the handover.',
          },
          {
            text: 'Treat the red patches as cold injury from the frost and warm them with a heat pad',
            quality: 'poor',
            feedback: 'The pattern over bony areas where she lay matches pressure damage, not frostbite; true [[cond.frostbite|frostbite]] needs freezing tissue and usually affects exposed extremities. Heat pads on damaged skin add a burn risk and do nothing about the pressure.',
          },
          {
            text: 'Discharge her home once the fracture is fixed, since her thyroid test is normal and the cause is explained',
            quality: 'harmful',
            feedback: 'A normal thyroid test removes only one contributor. She lives alone, has fallen, lay on the ground all night, takes a sedative and now has a fracture: sending her home without a plan for falls, alarms and support puts her at risk of the same event.',
          },
          {
            text: 'Treat the hip fracture, monitor kidney function and creatine kinase for muscle breakdown, record and offload the pressure damage, review the sleeping tablet, and plan falls prevention and help at home before discharge',
            quality: 'best',
            feedback: 'A long lie after a fall causes its own injuries: [[cond.rhabdomyolysis|muscle breakdown]] that can affect the kidneys, [[cond.pressure-injury|pressure injuries]] over the parts in contact with the ground, and hypothermia. Sedative medicines, thyroid disease, infection, low glucose and stroke are among the causes and contributors to check. Preventing the next long lie (alarm pendant, home support) is part of treatment.',
          },
        ],
        after: 'She has her hip repaired, the sleeping tablet is stopped, and she goes home with a personal alarm and daily support visits.',
      },
    ],
    debrief: {
      diagnosis: 'Moderate accidental [[cond.hypothermia|hypothermia]] after a fall with a [[cond.hip-fracture|hip fracture]] and a long lie, complicated by [[ventricular-fibrillation|ventricular fibrillation]] during handling, mild [[cond.rhabdomyolysis|rhabdomyolysis]] and [[cond.pressure-injury|pressure injuries]].',
      points: [
        'Drowsiness and the loss of shivering suggest moderate hypothermia; use a low-reading core thermometer where available.',
        'Handle gently and keep the patient horizontal: a cold heart fibrillates easily.',
        'Stop heat loss first (shelter, remove wet clothes, insulate), then add heat to the trunk, not the limbs.',
        'Hypothermic cardiac arrest is treated with CPR and defibrillation with guideline-specific changes, and extracorporeal rewarming is considered early.',
        'Look for why the person got cold, and for the injuries of a long lie.',
      ],
      pitfalls: [
        'Rubbing or warming the limbs, or walking a cold patient.',
        'Declaring death in a cold patient on fixed pupils and absent pulse alone.',
        'Applying heat packs directly to cold skin.',
      ],
    },
    refs: ['cond.hypothermia', 'proc.rewarming', 'phys.thermoregulation', 'proc.temperature-measurement', 'ventricular-fibrillation', 'defibrillation', 'ecmo-cannulation', 'cond.hip-fracture', 'cond.rhabdomyolysis', 'cond.pressure-injury', 'cond.frostbite'],
    sources: ['src.hypothermia-wms-2019', 'src.aha-ecc-2025', 'src.pressure-injury-guideline-2019', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 9. Hand laceration ─────────────────────────
  {
    id: 'integumentary.case.laceration-clinic',
    system: 'integumentary',
    title: 'Deep cut to the hand from a kitchen knife',
    teaser: 'A cook who slipped while boning chicken and cut the palm side of his finger',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '34-year-old right-handed man who works as a cook. Twenty minutes ago a boning knife slipped and cut the palm side of his right index finger.',
      'He walked into the urgent care clinic holding a kitchen towel around the finger.',
      'No medical conditions, no regular medicines, no known allergies. He thinks his last tetanus shot was "about twelve years ago" after a cut at work, and he had all his childhood vaccines.',
    ],
    stages: [
      {
        id: 'first-look',
        situation: [
          'Under the towel the cut is still bleeding steadily, a dark, even flow without spurting.',
          'He holds the finger straight and does not want to move it.',
        ],
        vitals: { hr: 92, bp: '134/82', rr: 16, spo2: 99, on: 'room air' },
        question: 'What do you do first?',
        options: [
          {
            text: 'Wrap the finger firmly in a pressure dressing and ask him to wait for the clinician',
            quality: 'acceptable',
            feedback: 'A pressure dressing controls the bleeding and is a safe holding step. Someone still needs to look at the wound and check the circulation in the finger soon, rather than leave it wrapped in the waiting room.',
          },
          {
            text: 'Apply firm direct pressure with gauze for several minutes with the hand raised, then check the color and capillary refill of the fingertip before any anesthetic is given',
            quality: 'best',
            feedback: 'Direct pressure with elevation controls almost all bleeding from finger wounds. Checking circulation, and then movement and sensation, before numbing the finger is the key order: once [[drug.local-anesthetics|local anesthetic]] is in, the sensory examination is lost and a nerve injury can be missed.',
          },
          {
            text: 'Numb the finger straight away so he is comfortable, then examine the wound',
            quality: 'poor',
            feedback: 'Pain relief matters, but numbing first removes the chance to test sensation, the only way to detect a cut digital nerve in a clinic. Test first, then numb.',
          },
          {
            text: 'Reach into the wound with a clamp to grab whatever is bleeding',
            quality: 'harmful',
            feedback: 'In the finger, the digital artery runs right next to the digital nerve. Blind clamping can crush or cut the nerve and adds injury to a wound that pressure would control.',
          },
        ],
        after: 'After five minutes of pressure the bleeding slows to an ooze. The fingertip is pink with brisk capillary refill.',
      },
      {
        id: 'examination',
        situation: [
          'The 2 cm cut runs across the palm side of the index finger between the two finger creases closest to the palm.',
          'At rest, the index finger lies straighter than the other fingers instead of in the usual gentle curl.',
          'With the middle joint of the finger held still, he cannot bend the fingertip joint. He can bend the middle joint when the other fingers are held flat.',
          'Light touch and two-point discrimination are reduced along the thumb-side half of the fingertip; the other half is normal.',
        ],
        question: 'What do these findings mean, and what is the next step?',
        options: [
          {
            text: 'Close the skin, splint the finger and send a referral for a routine hand clinic appointment',
            quality: 'acceptable',
            feedback: 'Closing and splinting is often part of the plan, and some services do arrange early clinic review this way. But a routine slot may come too late for a primary tendon repair; the referral should be made today, by phone, so the surgeon can set the timing.',
          },
          {
            text: 'Reassure him that numbness and stiffness are expected after a deep cut, close the wound and review in a week',
            quality: 'poor',
            feedback: 'Numbness in a defined area and loss of a specific movement are signs of structural injury, not of pain or swelling. Waiting a week risks a retracted tendon and a harder, less successful repair.',
          },
          {
            text: 'Close the skin tightly and tell him to go back to work and grip normally to stop the finger stiffening',
            quality: 'harmful',
            feedback: 'Strong gripping on a partly or fully cut tendon can complete the tear or pull the ends further apart, and a missed tendon and nerve injury in a cook\'s dominant hand can mean lasting loss of function.',
          },
          {
            text: 'A likely cut deep flexor tendon (flexor digitorum profundus) and radial digital nerve: discuss with the hand surgery team today, then irrigate, cover and splint as they advise',
            quality: 'best',
            feedback: 'A finger that falls out of the normal resting curl suggests a flexor tendon injury, and loss of active fingertip bending with the middle joint held isolates the deep tendon. Reduced sensation on one side of the tip points to the [[anat.peripheral-nerves|digital nerve]] on that side. Both are usually repaired by a hand surgeon, and timing matters because cut tendons retract; the [[proc.limb-neurovascular-assessment|neurovascular examination]] is what found them.',
          },
        ],
        after: 'The hand surgeon on call agrees to see him in the hand trauma clinic in two days for repair and asks for the wound to be cleaned, the skin closed loosely and the finger splinted.',
      },
      {
        id: 'wound-care',
        situation: [
          'The sensory and motor findings are documented. He is anxious about the needle.',
          'The wound edges are clean and straight. There is no visible dirt and no suspicion of a retained fragment.',
        ],
        question: 'How do you prepare and close the wound?',
        options: [
          {
            text: 'Irrigate with a small syringe of saline, then close with adhesive strips and splint',
            quality: 'acceptable',
            feedback: 'Adhesive strips can work for small, low-tension wounds, and any irrigation is better than none. Over a finger crease that will move, strips tend to lift, and a small volume cleans less well than generous irrigation.',
          },
          {
            text: 'Give a digital nerve block with [[drug.local-anesthetics|local anesthetic]], irrigate with plenty of clean running tap water or saline under gentle pressure, inspect the wound in a dry field, then close the skin loosely with simple interrupted sutures and apply a dressing and splint',
            quality: 'best',
            scope: ['er-nurse', 'er-doctor'],
            feedback: 'Thorough [[proc.wound-irrigation|irrigation]] is the most effective way to reduce infection: the volume and pressure of fluid matter more than what is in it, and drinkable tap water works as well as saline for simple wounds. A ring block numbs the finger after the examination is recorded. Simple sutures are a common [[proc.wound-closure|closure]] choice; skin glue is less suited to the palm side of a mobile finger.',
          },
          {
            text: 'Pour hydrogen peroxide and full-strength povidone-iodine into the wound to sterilize it before closing',
            quality: 'poor',
            feedback: 'These solutions are toxic to the cells that heal the wound and add little over plain water or saline irrigation for a clean cut. Antiseptics belong on the intact skin around the wound, not inside it.',
          },
          {
            text: 'Use a rubber band around the base of the finger as a tourniquet and leave it under the dressing to stop the oozing',
            quality: 'harmful',
            feedback: 'A brief, monitored finger tourniquet can help visualize a wound, but one left under a dressing cuts off blood flow to the whole finger and can lead to loss of the fingertip. Every tourniquet must be removed and counted before the dressing goes on.',
          },
        ],
        after: 'The wound is irrigated, inspected and loosely closed. The finger is dressed and splinted as the surgeon asked.',
      },
      {
        id: 'discharge',
        situation: [
          'Before he leaves, you review his vaccination status and the follow-up plan.',
          'His last tetanus-containing vaccine was about twelve years ago, and he completed the childhood series.',
        ],
        question: 'Which discharge plan is right?',
        options: [
          {
            text: 'Give the tetanus booster and also start a course of oral antibiotics "to be safe"',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'The booster is right. For a clean, promptly irrigated cut, routine antibiotics add side effects without a clear benefit; some hand surgeons do prescribe them for wounds involving tendons, and practice varies, so follow the surgeon\'s advice rather than starting them by default ([[proc.antimicrobial-stewardship|antimicrobial stewardship]]).',
          },
          {
            text: 'Skip the booster because the wound is clean and he was vaccinated as a child',
            quality: 'poor',
            feedback: 'Protection from childhood vaccines wanes, which is why boosters are given. A clean wound lowers the risk but does not remove it, and ten years since his last dose meets the usual threshold for a booster.',
          },
          {
            text: 'Give a tetanus-containing booster now (his last dose was more than ten years ago), confirm the hand clinic appointment, keep the splint on, keep the dressing dry and return at once if the finger becomes hot, swollen, red or more painful',
            quality: 'best',
            scope: ['er-nurse', 'er-doctor'],
            feedback: 'Adults who completed the primary series need a booster for a clean minor wound if the last dose was ten or more years ago (and for other wounds after five years), so he needs one. Tetanus immune globulin is for people with an incomplete or unknown series and a higher-risk wound. Clear safety-netting about [[find.wound-infection-signs|infection signs]] is part of every wound discharge. See [[cond.tetanus]] and [[proc.vaccination]].',
          },
          {
            text: 'Tell him throbbing, spreading redness and pus are a normal part of healing and he only needs to come back for the stitches to be removed',
            quality: 'harmful',
            feedback: 'Those are signs of wound infection, and an infection in the finger can spread along the flexor tendon sheath and threaten the finger\'s function. Telling him to ignore them removes the safety net that early treatment depends on.',
          },
        ],
        after: 'He receives the booster and goes home with written advice. Two days later the tendon and nerve are repaired in the hand trauma clinic.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.lacerations|Laceration]] of the palm side of the right index finger with a cut deep flexor tendon and radial digital nerve.',
      points: [
        'Control bleeding with direct pressure and elevation; never clamp blindly.',
        'Examine circulation, each tendon and sensation before giving local anesthetic.',
        'A finger out of the normal resting curl, or a movement that cannot be done against a held joint, suggests a tendon injury; a strip of reduced sensation suggests a nerve injury.',
        'Generous irrigation with clean water or saline is the main defense against infection.',
        'Check tetanus status in every wound and give a booster by the time since the last dose and the type of wound.',
      ],
      pitfalls: [
        'Numbing the finger before testing sensation.',
        'Closing over a tendon injury without a same-day surgical referral.',
        'Leaving a digital tourniquet in place under a dressing.',
      ],
    },
    refs: ['cond.lacerations', 'proc.wound-assessment', 'proc.wound-irrigation', 'proc.wound-closure', 'proc.wound-dressing', 'drug.local-anesthetics', 'proc.limb-neurovascular-assessment', 'anat.tendons', 'cond.tetanus', 'proc.vaccination', 'tool.neurovascular-exam-trainer'],
    sources: ['src.atls-10', 'src.ssti-idsa-2014', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 10. Severe drug reaction with mucosal involvement ─────────────────────────
  {
    id: 'integumentary.case.drug-rash-mucosal',
    system: 'integumentary',
    title: 'Widespread rash with mouth sores after a new medicine',
    teaser: 'A 52-year-old with a painful rash, sore mouth and gritty eyes three weeks after starting a new tablet',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 3,
    patient: [
      '52-year-old man with [[cond.gout|gout]], started on allopurinol ([[drug.urate-lowering-therapy|urate-lowering therapy]]) by his primary care clinician three weeks ago.',
      'Other history: high blood pressure and mild [[cond.chronic-kidney-disease|chronic kidney disease]]. Medicines: allopurinol, an antihypertensive. No known allergies before this.',
      'For three days he has felt feverish and achy with a sore throat. Yesterday his mouth became painful, and this morning a rash appeared on his chest and spread quickly.',
    ],
    stages: [
      {
        id: 'triage',
        situation: [
          'He has red-purple patches on his chest, back and upper arms, some with dark centers, and a few flaccid blisters. He says the skin "burns" and hurts to touch.',
          'His lips are crusted and bleeding, and there are painful erosions inside his mouth. Both eyes are red and he says they feel gritty.',
          'He has kept taking allopurinol, including this morning.',
        ],
        vitals: { hr: 116, bp: '108/68', rr: 20, spo2: 97, on: 'room air', temp: 38.9, gcs: 15, other: ['Pain 7/10, mainly the skin'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Recognize a possible severe skin reaction ([[cond.stevens-johnson-syndrome|Stevens-Johnson syndrome]] or toxic epidermal necrolysis), stop the allopurinol, and get an urgent senior review in a resuscitation or monitored area',
            quality: 'best',
            feedback: 'Painful, dusky skin with blisters plus erosions of two or more mucosal surfaces after a recently started high-risk drug is the pattern of this disease. Stopping the culprit drug as early as possible is the single most important step; continuing it lets the reaction progress. Fever, a fast heart rate and pain this severe also need close monitoring.',
          },
          {
            text: 'Ask the senior clinician to see him urgently and take photographs of the rash while you wait',
            quality: 'acceptable',
            feedback: 'Urgent senior review and photographs for comparison are both useful. The key additional step is to make sure no further doses of allopurinol are given, including any on the medication chart.',
          },
          {
            text: 'Treat it as a viral rash with sore throat: give an antihistamine and discharge him with follow-up from his primary care clinician',
            quality: 'poor',
            feedback: 'A fever and sore throat often come first in this reaction, which is why it is mistaken for a viral illness. Mucosal erosions, skin pain and blisters are [[cond.drug-eruption|drug eruption]] red flags that a simple viral rash does not have.',
          },
          {
            text: 'Continue the allopurinol, because stopping it could trigger a gout flare',
            quality: 'harmful',
            feedback: 'A gout flare is treatable; continued exposure to the drug that caused this reaction can extend the skin loss and the risk of death. The drug is stopped now and never restarted.',
          },
        ],
        after: 'The allopurinol is stopped and recorded as the suspected cause. He is moved to a monitored bed and the senior physician and dermatology team are called.',
      },
      {
        id: 'extent',
        situation: [
          'Gentle sideways pressure on red skin makes the top layer slide off (a positive Nikolsky sign).',
          'Using the palm method, the team estimates detached or detachable skin at about 8% of the body surface, mostly on the trunk.',
          'He finds it hard to swallow and has drunk little for a day.',
        ],
        vitals: { hr: 118, bp: '104/66', rr: 20, spo2: 97, on: 'room air', temp: 38.7, gcs: 15 },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.8 mg/dL (159 µmol/L)', note: 'up from his usual 1.4 mg/dL' },
          { id: 'lab.wbc-count', label: 'White cells', value: '11.2 × 10⁹/L' },
          { id: 'lab.glucose', label: 'Glucose', value: '7.8 mmol/L (140 mg/dL)' },
        ],
        question: 'How should his care be organized?',
        options: [
          {
            text: 'Admit to the general medical ward under dermatology and plan a [[proc.skin-biopsy|skin biopsy]] to confirm the diagnosis before deciding on transfer',
            quality: 'acceptable',
            feedback: 'A biopsy is used to confirm the diagnosis and exclude mimics, and dermatology involvement is right. Transfer and supportive care should not wait for the result, however; ward nursing may not be able to provide the warm room, skin care and fluid monitoring he needs if the reaction extends.',
          },
          {
            text: 'Wait for the skin to settle before involving ophthalmology',
            quality: 'poor',
            feedback: 'The eyes are often affected early, and damage to the surface of the eye can cause lasting scarring and visual loss. Guidelines advise eye assessment early in the illness, often within a day of admission, with regular review.',
          },
          {
            text: 'Manage him like a patient with a [[cond.thermal-burns|burn]]: refer to a burn or specialist skin failure unit, keep him warm, give intravenous fluids guided by urine output, give adequate pain relief, use non-adherent dressings, and request urgent eye and mouth care',
            quality: 'best',
            feedback: 'Less than 10% detachment is classed as Stevens-Johnson syndrome, 10–30% as overlap and more than 30% as toxic epidermal necrolysis, but any of these can extend over the next days. Lost epidermis means lost barrier: fluid and heat leak out and infection gets in, just as in a burn, so burn units often provide this care. The [[tool.burn-surface-area-trainer]] practices the palm method used here.',
          },
          {
            text: 'Burst and strip all the blisters, then cover the skin with adhesive dressings and tape',
            quality: 'harmful',
            feedback: 'Detached epidermis can act as a natural dressing, and practice on whether and how to debride varies between centers, but aggressive stripping on an open ward increases pain, fluid loss and infection risk. Adhesive dressings and tape tear the fragile skin when removed; non-adherent dressings are used instead ([[proc.burn-dressing]]).',
          },
        ],
        after: 'He is transferred to the regional burn unit that afternoon, and ophthalmology examines his eyes the same day.',
      },
      {
        id: 'treatment',
        situation: [
          'On the unit, the detached area extends to about 12% by the next morning. His eyes are being lubricated and his mouth cleaned regularly.',
          'A junior colleague notices his temperature is still 38.5 °C and suggests starting treatment.',
        ],
        vitals: { hr: 108, bp: '112/70', rr: 18, spo2: 97, on: 'room air', temp: 38.5, gcs: 15 },
        question: 'Which statement about further treatment is most accurate?',
        options: [
          {
            text: 'Supportive care is the foundation; any specific immune-modifying treatment is a specialist decision because the evidence is uncertain, and antibiotics are given for signs of infection with cultures, not routinely for fever',
            quality: 'best',
            feedback: 'Fever is part of the disease itself, so it does not prove infection. Skin swabs and [[lab.blood-culture|blood cultures]] guide antibiotics when infection is suspected ([[cond.sepsis|sepsis]] is a major cause of death in this condition). Treatments such as corticosteroids, ciclosporin or intravenous immunoglobulin are used by some centers, but their benefit is not established and practice varies.',
          },
          {
            text: 'Start broad-spectrum antibiotics now because a fever in someone with open skin must be infection',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'The worry about infection is well founded, and if he were unstable, empirical antibiotics after cultures would be right. Routine prophylactic antibiotics are not recommended in stable patients, though, because they add drug exposure and resistant organisms without proven benefit.',
          },
          {
            text: 'Give an antihistamine regularly, since this is an allergic reaction',
            quality: 'poor',
            feedback: 'This reaction is driven mainly by immune cells that attack skin cells, not by the histamine release behind hives and [[cond.anaphylaxis|anaphylaxis]]. An antihistamine may ease itch but does not treat the disease, and treating it as a simple allergy can falsely reassure.',
          },
          {
            text: 'Start a sulfonamide antibiotic for the fever',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Sulfonamide antibiotics are among the drugs most often linked to this very reaction. During the illness any new drug, especially a high-risk one, is avoided unless clearly needed, to prevent a second trigger and to keep the culprit clear.',
          },
        ],
        after: 'The detached area stops extending at about 12% (an overlap of Stevens-Johnson syndrome and toxic epidermal necrolysis). Over the next two weeks his skin re-epithelializes with supportive care.',
      },
      {
        id: 'discharge',
        situation: [
          'He is ready to go home. His mouth and skin have healed; his eyes are still dry and he will see ophthalmology again.',
          'He asks what this means for his gout and whether he can "try the tablet again at a lower dose".',
        ],
        question: 'What is the right plan before discharge?',
        options: [
          {
            text: 'Record the allopurinol allergy in the hospital notes and tell him to avoid it',
            quality: 'acceptable',
            feedback: 'The advice is right, but a note only in the hospital record may not reach his primary care clinician or pharmacy, where allopurinol was first prescribed. Severe reactions need to be recorded everywhere, with the reaction type, and handed to him in writing.',
          },
          {
            text: 'Record allopurinol as the cause of Stevens-Johnson syndrome/toxic epidermal necrolysis in every record (hospital, primary care, pharmacy), explain that he must never take it again, give him a written warning card, and ask the gout team to choose a different treatment',
            quality: 'best',
            feedback: 'Re-exposure to the culprit can cause a faster and more severe reaction, so the drug name and the reaction type must be recorded precisely and shared with everyone who prescribes or dispenses for him. Some guidelines suggest genetic testing for a known risk marker (HLA-B*58:01) before starting allopurinol in certain ancestry groups, which may matter for his relatives; this is a specialist discussion. See [[cond.drug-allergy]].',
          },
          {
            text: 'Record it as "intolerance to allopurinol (rash)"',
            quality: 'poor',
            feedback: 'A vague label like this reads as a minor side effect and can lead someone to restart the drug. The record should name the reaction as Stevens-Johnson syndrome/toxic epidermal necrolysis so that its severity is clear.',
          },
          {
            text: 'Arrange a supervised re-challenge with a low dose of allopurinol in clinic to confirm it was the cause',
            quality: 'harmful',
            feedback: 'Drug challenges are never done after Stevens-Johnson syndrome or toxic epidermal necrolysis: re-exposure can cause a rapid, severe recurrence. Causality is judged from timing and the drug\'s known risk, not by re-challenge.',
          },
        ],
        after: 'He goes home with a written warning card, the allergy recorded in all his records and a gout clinic appointment.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.stevens-johnson-syndrome|Stevens-Johnson syndrome/toxic epidermal necrolysis overlap]] caused by allopurinol, with eye and mouth involvement.',
      points: [
        'Fever and malaise often come first; skin pain, dusky patches, blisters and erosions of two or more mucosal sites are the red flags.',
        'Stop the suspected drug immediately; most cases follow a drug started in the previous weeks.',
        'Estimate detached skin like a burn and treat the loss of skin barrier like a burn, often in a burn or specialist unit.',
        'Eyes need early specialist review because scarring can be permanent.',
        'Specific immune treatments are uncertain; supportive care is the foundation.',
        'Record the culprit drug and the reaction everywhere, and never re-challenge.',
      ],
      pitfalls: [
        'Calling it a viral rash because of the sore throat and fever.',
        'Continuing the culprit drug, or starting another high-risk drug during the illness.',
        'Treating fever alone as proof of infection, or using adhesive dressings on fragile skin.',
      ],
    },
    refs: ['cond.stevens-johnson-syndrome', 'cond.drug-eruption', 'cond.drug-allergy', 'find.blisters', 'find.rash-morphology', 'cond.gout', 'drug.urate-lowering-therapy', 'proc.burn-dressing', 'tool.burn-surface-area-trainer', 'proc.skin-biopsy'],
    sources: ['src.sjs-ten-uk-2016', 'src.drug-allergy-2022', 'src.gout-acr-2020', 'src.burn-care-isbi-2016'],
    review: 'draft',
  },
];

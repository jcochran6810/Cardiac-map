import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Muscular courses B: "Muscle emergencies" (core), "Muscle diagnostics and treatment" (core) and
 * "Muscle and the rest of the body" (advanced). The lessons teach from the module's canonical pages and link to
 * them for the detail. No drug doses: those belong to local protocols and the drug label.
 * Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const MICRO = 'src.openstax-microbiology';
const KANDEL = 'src.kandel-neural-science';
const RHABDO = 'src.rhabdo-2009';
const ATLS = 'src.atls-10';
const MG = 'src.myasthenia-2020';
const BOTULISM = 'src.botulism-cdc-2021';
const MH = 'src.malignant-hyperthermia-2020';
const NMB = 'src.nmb-asa-2023';
const ICUAW = 'src.icu-weakness-ats-2014';
const KDIGO_AKI = 'src.kdigo-aki-2012';
const HYPERK = 'src.hyperkalemia-kdigo-2020';
const HEAT = 'src.heat-illness-wms-2024';
const SARCOPENIA = 'src.sarcopenia-ewgsop2-2019';
const PRESSURE = 'src.pressure-injury-guideline-2019';

const EMERG = 'muscular.course.emergencies';
const DIAG = 'muscular.course.diagnostics-and-treatment';
const INTEG = 'muscular.course.integration';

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

// ─── Course 4: Muscle emergencies ───────────────────────────────────────────
const EMERGENCIES: ModuleCourse = {
  id: EMERG,
  system: 'muscular',
  title: 'Muscle emergencies',
  summary:
    'Six situations in which muscle threatens life or limb: muscle breakdown, crush, pressure inside a compartment, failing breathing muscles, toxins at the nerve–muscle synapse and drug-triggered hyperthermia. Each lesson teaches what to recognize early and why the first actions work.',
  audience:
    'Clinical learners from EMT to physician. Assumes the foundations course (how muscle contracts and how the neuromuscular junction works) and basic vital-sign assessment.',
  level: 'core',
  prerequisites: ['muscular.course.foundations', 'muscular.course.assessment'],
  sources: [RHABDO, ATLS, MG, BOTULISM, MH, MICRO, KANDEL, OPENSTAX],
  review: 'draft',
  lessons: [
    // 1 ─ rhabdomyolysis
    {
      id: `${EMERG}.rhabdomyolysis`,
      title: 'Rhabdomyolysis',
      objectives: [
        'Explain what leaks out of damaged muscle and what each substance does to the body.',
        'Recognize rhabdomyolysis from the history, the urine and the creatine kinase result.',
        'Explain why early intravenous fluid and potassium checks come first.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'When muscle cells break open',
          body: [
            '[[cond.rhabdomyolysis|Rhabdomyolysis]] is the breakdown of skeletal muscle fibers with release of their contents into the blood. It is a final common pathway, not a single disease.',
            'Causes group into three: physical (crush, prolonged lying on a limb, extreme exertion, [[cond.heat-illness|heat illness]], seizures), chemical ([[cond.drug-induced-myopathy|medicines such as statins]], alcohol, stimulants) and metabolic or inherited ([[cond.metabolic-myopathy|metabolic myopathies]], severe [[cond.hypokalemia|low potassium]]).',
            'Whatever the trigger, the muscle cell runs out of energy or its membrane is torn. Calcium floods in, enzymes digest the cell from inside, and the contents spill out.',
          ],
        },
        {
          title: 'What leaks, and what it does',
          body: [
            'Potassium: muscle holds most of the body store. A sudden release can cause [[hyperkalemia]] and dangerous heart rhythms, sometimes before any other sign.',
            'Myoglobin: the oxygen-carrying muscle pigment is filtered by the kidney and turns the urine tea or cola colored ([[find.myoglobinuria|myoglobinuria]]). In concentrated, acidic urine it can injure the kidney tubules and cause [[cond.acute-kidney-injury|acute kidney injury]].',
            '[[lab.creatine-kinase|Creatine kinase]] (CK): harmless itself, but the most useful marker. It rises within hours, usually peaks over one to three days and then falls if the injury has stopped.',
            'Phosphate and acids also leak. Calcium moves the other way, into the damaged muscle, so [[lab.calcium|blood calcium]] is often low early and may rebound high during recovery.',
            'Water follows: liters of fluid can shift into swollen muscle, leaving the circulation short of volume and the limb at risk of [[cond.compartment-syndrome|compartment syndrome]].',
          ],
        },
        {
          title: 'Recognizing it',
          body: [
            'The classic picture is [[find.myalgia|muscle pain]], [[find.muscle-weakness|weakness]] and dark urine, but many patients do not have all three. The setting (a long lie, a marathon in the heat, a new drug) is often the best clue.',
            'A urine dipstick that reads positive for blood while [[lab.urine-microscopy|microscopy]] shows few or no red cells suggests myoglobin, because the dipstick reacts to both pigments.',
            'A CK many times the upper limit of normal confirms muscle injury. A level of more than five times the upper limit is a commonly used definition, but definitions differ and a single value does not predict kidney injury reliably.',
            'Check [[lab.potassium|potassium]], [[lab.creatinine|creatinine]], calcium, [[lab.phosphate|phosphate]] and an ECG early, and repeat them: the trend matters more than one result.',
          ],
        },
        {
          title: 'First actions and their reasons',
          body: [
            'Stop the cause where possible: cool the hot patient, free the trapped limb, stop the suspect drug.',
            'Early, generous [[proc.intravenous-fluid-therapy|intravenous isotonic fluid]] restores the circulation and dilutes myoglobin in the tubules. Teams usually titrate to urine output with [[proc.fluid-balance-monitoring|fluid balance monitoring]], with caution in heart or kidney failure.',
            'Treat hyperkalemia as the emergency it is. Early low calcium is usually left alone unless it causes symptoms or the potassium is dangerous, because the calcium returns later.',
            'Adding bicarbonate or mannitol to fluid is used in some centers; the evidence that either improves outcomes is weak, and practice varies.',
            'Kidney replacement such as [[proc.hemodialysis|hemodialysis]] is for the complications (uncontrolled potassium, acidosis, fluid overload), not for the CK number.',
          ],
        },
      ],
      activity: {
        id: 'tool.rhabdo-ck-trends',
        prompt:
          'Run the exertional injury scenario twice: once with early fluids and once with fluids delayed. Compare when creatine kinase peaks with when potassium and creatinine change, and note which of them is dangerous first.',
      },
      checks: [
        check(`${EMERG}.rhabdomyolysis`, 1, 'Muscle breakdown', 'interpretation', 2,
          'A man found on the floor after 14 hours has dark brown urine. The dipstick is strongly positive for blood, but microscopy shows no red blood cells. What best explains this?',
          [
            'Bleeding from the bladder that has already stopped',
            'Concentrated urine from dehydration alone',
            'Myoglobin from damaged muscle, which the dipstick cannot tell apart from hemoglobin',
            'A urinary tract infection',
          ],
          2,
          'The dipstick reacts to the heme in both hemoglobin and myoglobin; a positive result without red cells points to pigment in the urine, and the long lie makes muscle the likely source. Dehydration darkens urine but does not make the blood pad positive.',
          ['find.myoglobinuria', 'cond.rhabdomyolysis', 'lab.urinalysis'], [RHABDO]),
        check(`${EMERG}.rhabdomyolysis`, 2, 'Muscle breakdown', 'safety', 2,
          'In the first hours of severe rhabdomyolysis, which complication is most likely to kill the patient quickly?',
          [
            'High potassium causing a dangerous heart rhythm',
            'A very high creatine kinase level',
            'Low blood calcium causing cramps',
            'Dark urine staining the kidney',
          ],
          0,
          'Potassium released from muscle can stop the heart within minutes to hours, so it is checked and treated first. Creatine kinase is a marker of injury and does no harm itself; kidney injury develops over hours to days.',
          ['hyperkalemia', 'lab.potassium', 'cond.rhabdomyolysis'], [RHABDO, HYPERK]),
        check(`${EMERG}.rhabdomyolysis`, 3, 'Muscle breakdown', 'decision', 2,
          'A runner with exertional rhabdomyolysis has a calcium result a little below the reference interval, no symptoms, a normal potassium and a normal ECG. What is the usual approach to the calcium?',
          [
            'Give intravenous calcium until the result is normal',
            'Stop intravenous fluids until the calcium recovers',
            'Start dialysis to correct it',
            'Monitor it and leave it untreated, because calcium deposited in muscle returns to the blood during recovery',
          ],
          3,
          'Early low calcium reflects calcium moving into injured muscle; replacing it without need adds to the deposits and to a later rebound high calcium. It is treated when it causes symptoms or when calcium is needed to protect the heart from high potassium.',
          ['cond.rhabdomyolysis', 'lab.calcium', 'cond.hypocalcemia'], [RHABDO]),
      ],
      summary: [
        'Rhabdomyolysis releases potassium, myoglobin, creatine kinase, phosphate and acid, and draws fluid and calcium into muscle.',
        'Suspect it from the setting; dark urine that is dipstick-positive without red cells and a high creatine kinase support it.',
        'Potassium kills early and the kidney fails later: early fluid, repeated electrolytes and an ECG come first.',
      ],
    },
    // 2 ─ crush
    {
      id: `${EMERG}.crush-syndrome`,
      title: 'Crush injury and crush syndrome',
      objectives: [
        'Distinguish a crush injury (local) from crush syndrome (whole-body).',
        'Explain why the moment of release is dangerous.',
        'Describe the priorities before, during and after freeing a trapped limb.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Local injury, systemic syndrome',
          body: [
            'A crush injury is direct damage to a limb or trunk from sustained pressure. [[cond.crush-syndrome|Crush syndrome]] is what happens to the rest of the body afterwards: traumatic [[cond.rhabdomyolysis|rhabdomyolysis]] with shock, [[hyperkalemia|high potassium]] and [[cond.acute-kidney-injury|kidney injury]].',
            'The risk grows with the mass of muscle involved and the time under pressure. A thigh trapped for hours is a far greater threat than a hand trapped for minutes.',
            'It does not need a collapsed building. A person who lies on a hard floor for many hours after a fall, stroke or overdose crushes their own muscle with their body weight.',
          ],
        },
        {
          title: 'Why release is the dangerous moment',
          body: [
            'While the limb is compressed, blood barely flows through it. Dying muscle fills with potassium, acid and myoglobin, but these stay in the limb.',
            'When the weight comes off, blood returns (reperfusion). The stored potassium and acid wash into the circulation in a surge, and plasma pours into the damaged muscle.',
            'The result can be a sudden fall in blood pressure and a lethal heart rhythm in a patient who was talking moments before. Rescuers have long called this pattern "rescue death".',
          ],
        },
        {
          title: 'Before and during release',
          body: [
            'Scene safety and access come first. Treat life-threatening bleeding and the airway as in any trauma ([[cond.hemorrhagic-shock|blood loss]] may coexist).',
            'Where it can be done safely, start [[proc.intravenous-fluid-therapy|intravenous isotonic fluid]] before the limb is freed, attach a cardiac monitor and prepare the treatments for high potassium. The steps are on the page for [[proc.entrapped-limb-care|care of the crushed or entrapped limb]].',
            'Fluids that contain potassium are generally avoided in this setting. Release is coordinated with the rescue team so that the clinical team is ready for the surge.',
            'A [[dev.tourniquet|tourniquet]] is for life-threatening bleeding. Applying one before release only to hold back the toxins is debated and not routine; follow local protocol.',
            'Do not delay extrication of a patient who is in immediate danger in order to complete these steps.',
          ],
        },
        {
          title: 'After release',
          body: [
            'Watch the monitor: tall peaked T waves, a widening QRS or a slowing rate suggest rising potassium and need immediate treatment per protocol.',
            'Continue fluids and track urine color and volume. Dark urine or a falling output are early signs that the kidney is under threat.',
            'Reassess the limb repeatedly. Swelling after reperfusion can cause [[cond.compartment-syndrome|compartment syndrome]]; record pain, sensation, movement and pulses with a [[proc.limb-neurovascular-assessment|neurovascular assessment]].',
            'In hospital, the same patient needs repeated [[lab.potassium|potassium]], [[lab.creatine-kinase|creatine kinase]] and [[lab.creatinine|creatinine]] and early discussion with critical care and kidney teams.',
          ],
        },
      ],
      activity: {
        id: 'tool.rhabdo-ck-trends',
        prompt:
          'Choose the crush scenario. Trigger release with and without fluids started beforehand and watch what happens to potassium in the first hour compared with creatine kinase over the following days.',
      },
      checks: [
        check(`${EMERG}.crush-syndrome`, 1, 'Muscle breakdown', 'recall', 1,
          'What is the main reason a patient can deteriorate suddenly just after a heavy object is lifted off a limb that was trapped for hours?',
          [
            'Pain from the limb causes fainting',
            'Blood returning to the limb washes stored potassium and acid into the circulation while fluid shifts into the muscle',
            'Air enters the veins of the crushed limb',
            'The limb cools quickly once exposed',
          ],
          1,
          'Reperfusion releases the potassium and acid that built up in the ischemic muscle and draws plasma into the limb, so arrhythmia and low blood pressure can follow within minutes.',
          ['cond.crush-syndrome', 'proc.entrapped-limb-care', 'hyperkalemia'], [ATLS, RHABDO]),
        check(`${EMERG}.crush-syndrome`, 2, 'Muscle breakdown', 'decision', 2,
          'A worker has had one thigh pinned under machinery for three hours. He is alert, the scene is safe and the rescue team needs ten minutes to prepare the lift. What is the best use of that time?',
          [
            'Give nothing by vein so the limb does not swell',
            'Apply ice to the trapped limb',
            'Ask the rescue team to lift immediately without preparation',
            'Start intravenous isotonic fluid, attach a cardiac monitor and prepare for high potassium before the lift',
          ],
          3,
          'Fluid before release supports the circulation and the kidney, and monitoring lets the team treat the potassium surge at once. An unprepared lift is right only when the patient is in immediate danger where he lies.',
          ['proc.entrapped-limb-care', 'cond.crush-syndrome', 'proc.intravenous-fluid-therapy'], [ATLS, RHABDO]),
        check(`${EMERG}.crush-syndrome`, 3, 'Muscle breakdown', 'interpretation', 2,
          'An 82-year-old woman is found on her kitchen floor 20 hours after a fall. She has no fracture. Why does she still need a creatine kinase, a potassium level and a urine check?',
          [
            'Her own body weight on a hard surface can crush muscle and cause rhabdomyolysis',
            'All older adults have a high creatine kinase',
            'These tests diagnose the cause of the fall',
            'A long lie always causes a urinary infection',
          ],
          0,
          'Prolonged pressure from lying still injures muscle and skin in the same way as an external weight, so a long lie carries the risks of rhabdomyolysis and pressure injury even without trauma.',
          ['cond.crush-syndrome', 'cond.rhabdomyolysis', 'cond.pressure-injury'], [RHABDO]),
      ],
      summary: [
        'Crush syndrome is rhabdomyolysis with shock, high potassium and kidney injury after sustained pressure on muscle.',
        'Release brings reperfusion: prepare with fluids, monitoring and potassium treatments before the limb is freed when it is safe to do so.',
        'Afterwards, watch the ECG, the urine and the limb compartments.',
      ],
    },
    // 3 ─ compartment syndrome
    {
      id: `${EMERG}.compartment-syndrome`,
      title: 'Acute compartment syndrome',
      objectives: [
        'Explain how rising pressure inside a closed compartment stops blood flow while pulses remain.',
        'Recognize the early findings and name the late ones that must not be waited for.',
        'State the first actions and why elevation above the heart is avoided.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'A closed box with no room to swell',
          body: [
            'Limb muscles are wrapped in groups by tough, inelastic sheets of [[anat.fascia-and-compartments|fascia]]. Each group, with its nerves and vessels, sits in a compartment that cannot stretch.',
            'Bleeding or swelling inside the compartment raises the pressure. Thin-walled veins and capillaries are squeezed shut first, so blood cannot leave or flow through, even though the artery is still open.',
            'Muscle and nerve become ischemic, swell further and raise the pressure again: a vicious circle. This is [[cond.compartment-syndrome|acute compartment syndrome]]. Irreversible damage can follow within hours.',
            'Typical settings: a [[cond.fracture|fracture]] (classically the tibia or forearm), crush, reperfusion after a blocked artery is opened, burns that encircle a limb, and tight [[proc.casting|casts]] or dressings.',
          ],
        },
        {
          title: 'What you find early',
          body: [
            'Pain that is worse than the injury explains, that keeps increasing and that does not settle with usual analgesia: [[find.pain-on-passive-stretch|pain out of proportion]].',
            'Pain when the examiner gently stretches the muscles of the compartment, for example extending the fingers after a forearm injury.',
            'A tense, firm compartment on palpation. Tingling or altered sensation follows as the nerve suffers.',
            'Pulses and capillary refill are usually normal, because arterial pressure is far higher than compartment pressure. A good pulse does not rule the condition out.',
            'Pallor, paralysis and a pulseless limb are late or point to arterial injury. Waiting for them means waiting for dead muscle.',
          ],
        },
        {
          title: 'First actions',
          body: [
            'Remove or split every constricting layer down to the skin: cast, padding and bandage. This alone can lower the pressure.',
            'Keep the limb at heart level. Raising it higher lowers the arterial pressure reaching the compartment; letting it hang adds swelling.',
            'Call for urgent surgical review; do not wait for tests. Support blood pressure, because low pressure reduces the flow that remains.',
            'Record a [[proc.limb-neurovascular-assessment|neurovascular assessment]] and repeat it often. Take special care with patients who cannot report pain: unconscious, sedated, or with a nerve block or epidural.',
          ],
        },
        {
          title: 'Confirming and treating',
          body: [
            'The diagnosis is clinical. [[proc.compartment-pressure-measurement|Compartment pressure measurement]] helps when the examination is unreliable or unclear.',
            'The definitive treatment is [[proc.fasciotomy|fasciotomy]]: the surgeon opens the fascia along the compartment so the muscle can swell without strangling itself.',
            'Missed or late cases lead to muscle death, permanent contracture and nerve loss, and the dead muscle can cause [[cond.rhabdomyolysis|rhabdomyolysis]].',
          ],
        },
      ],
      activity: {
        id: 'tool.neurovascular-exam-trainer',
        prompt:
          'Work through a limb check and note which findings change first when swelling rises inside a compartment and which stay normal until late.',
      },
      checks: [
        check(`${EMERG}.compartment-syndrome`, 1, 'Compartment syndrome', 'safety', 2,
          'Six hours after a forearm fracture was put in a full cast, a patient has severe, increasing pain and cries out when the fingers are gently straightened. The radial pulse is strong. What does the pulse tell you?',
          [
            'Compartment syndrome is excluded',
            'The cast is the correct size',
            'Nothing reassuring: pulses usually persist in compartment syndrome because arterial pressure exceeds compartment pressure',
            'The pain must come from the fracture alone',
          ],
          2,
          'Compartment pressure closes capillaries and veins long before it can stop flow in a main artery, so a normal pulse is expected early. Pain out of proportion and pain on passive stretch are the findings to act on.',
          ['cond.compartment-syndrome', 'find.pain-on-passive-stretch', 'proc.limb-neurovascular-assessment'], [ATLS]),
        check(`${EMERG}.compartment-syndrome`, 2, 'Compartment syndrome', 'decision', 2,
          'For the same patient, which first action is most appropriate while the surgical team is called?',
          [
            'Split the cast and all padding down to the skin and keep the limb at heart level',
            'Raise the arm as high as possible on pillows',
            'Apply an ice pack over the cast and review in the morning',
            'Wrap an elastic bandage firmly over the cast',
          ],
          0,
          'Releasing every constricting layer can lower the pressure at once. High elevation reduces arterial inflow to a compartment that is already short of perfusion, and added compression or delay makes ischemia worse.',
          ['cond.compartment-syndrome', 'proc.casting', 'proc.fasciotomy'], [ATLS]),
        check(`${EMERG}.compartment-syndrome`, 3, 'Compartment syndrome', 'recall', 1,
          'Why does swelling inside a muscle compartment stop blood flow, when the same swelling under loose skin would not?',
          [
            'The muscles in a compartment have no veins',
            'The fascia around the compartment does not stretch, so swelling raises the pressure and closes small vessels',
            'Fascia releases chemicals that constrict arteries',
            'Bone in the compartment presses on the artery',
          ],
          1,
          'Fascia is inelastic, so any added volume becomes added pressure; once it exceeds the pressure in capillaries and veins, the tissue is no longer perfused.',
          ['anat.fascia-and-compartments', 'cond.compartment-syndrome'], [OPENSTAX, ATLS]),
      ],
      summary: [
        'Swelling inside inelastic fascia raises pressure, shuts small vessels and starves muscle and nerve while pulses remain.',
        'Act on pain out of proportion and pain on passive stretch; pallor, paralysis and pulselessness are late.',
        'Release constricting layers, keep the limb at heart level and get urgent surgical review; fasciotomy is the treatment.',
      ],
    },
    // 4 ─ myasthenic crisis
    {
      id: `${EMERG}.myasthenic-crisis`,
      title: 'Myasthenic crisis and failing respiratory muscles',
      objectives: [
        'Recognize the signs that breathing and swallowing muscles are failing.',
        'Explain why oxygen saturation and blood gases are late warnings and what is measured instead.',
        'Outline the approach to myasthenic crisis and the drug cautions around it.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Weakness that reaches the breathing muscles',
          body: [
            'In [[cond.myasthenia-gravis|myasthenia gravis]] antibodies reduce the working acetylcholine receptors at the [[anat.neuromuscular-junction|neuromuscular junction]], so muscles weaken with use ([[find.fatigable-weakness|fatigable weakness]]).',
            '[[cond.myasthenic-crisis|Myasthenic crisis]] is worsening severe enough that the patient needs, or is about to need, help with breathing. Two things fail together: the pump (the [[anat.diaphragm|diaphragm]] and chest wall) and the upper airway and swallow ([[find.bulbar-weakness|bulbar weakness]]).',
            'Common triggers are infection, surgery, pregnancy or the weeks after delivery, reducing immune-suppressing treatment too quickly, and medicines that impair transmission (for example aminoglycoside and fluoroquinolone antibiotics, and magnesium).',
            'The same pattern of [[find.respiratory-muscle-weakness|respiratory muscle weakness]] occurs in [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]], [[cond.botulism|botulism]] and other neuromuscular diseases, and the monitoring is the same.',
          ],
        },
        {
          title: 'Signs at the bedside',
          body: [
            'A weak, nasal or wet voice; trouble swallowing saliva; coughing on drinks; a weak cough. These threaten the airway and predict [[cond.aspiration|aspiration]].',
            'Fast, shallow breathing; speaking only a few words per breath; breathlessness lying flat; use of neck muscles; the abdomen moving inward on breathing in (paradox) when the diaphragm is weak.',
            'Neck flexion weakness tends to go with diaphragm weakness and is quick to test. Counting aloud on a single breath gives a rough, repeatable guide.',
            'The patient may look calm. Weak muscles cannot produce the heaving effort of an asthma attack, so distress is easily underestimated.',
          ],
        },
        {
          title: 'Measure the pump, not just the gas',
          body: [
            'Oxygen saturation stays normal until late, especially on supplemental oxygen, and a rising [[lab.paco2|carbon dioxide]] on a blood gas means the muscles have already failed ([[cond.hypercapnic-respiratory-failure|hypercapnic respiratory failure]]).',
            'Serial [[proc.bedside-respiratory-muscle-testing|vital capacity and inspiratory force]] measure the muscles directly. A downward trend calls for intensive care review even when each value looks tolerable.',
            'Widely taught thresholds exist for considering ventilatory support (for vital capacity, around 15–20 mL/kg), but they are guides: bulbar failure, exhaustion or a steep trend are reasons to act earlier. A poor mouth seal from facial weakness can make readings falsely low.',
          ],
        },
        {
          title: 'Approach to treatment',
          body: [
            'Early, planned ventilatory support is safer than an emergency rescue. Depending on swallow and secretions this may be [[cpap-niv|non-invasive ventilation]] or [[proc.endotracheal-intubation|intubation]] and [[proc.mechanical-ventilation|mechanical ventilation]].',
            'Rapid immune treatments, plasma exchange or intravenous immunoglobulin, are the standard for crisis, alongside treating the trigger. Corticosteroids and other long-term agents act more slowly and are managed by specialists.',
            'Too much [[drug.acetylcholinesterase-inhibitors|acetylcholinesterase inhibitor]] can itself cause weakness with excess secretions (cholinergic crisis). In practice this is uncommon; many teams pause the drug while the patient is ventilated.',
            'Muscle relaxants behave differently in myasthenia: patients are very sensitive to non-depolarizing drugs such as [[rocuronium]] and relatively resistant to [[succinylcholine]]. Always check new medicines against the diagnosis.',
          ],
        },
      ],
      activity: {
        id: 'tool.neuromuscular-junction-lab',
        prompt:
          'Switch on the myasthenia setting and apply repeated stimulation. Watch the response fade, then add an acetylcholinesterase inhibitor and see how much it recovers. Then raise the inhibitor further and note what happens.',
      },
      checks: [
        check(`${EMERG}.myasthenic-crisis`, 1, 'Neuromuscular emergencies', 'safety', 2,
          'A woman with myasthenia gravis and a chest infection has a soft nasal voice and breathes 28 times a minute. Her oxygen saturation is 97% on 2 L/min of oxygen. What is the best interpretation?',
          [
            'A normal saturation shows her breathing is adequate',
            'She is anxious and needs reassurance',
            'She only needs a higher oxygen flow',
            'Saturation is a late sign in muscle weakness; her voice and breathing pattern suggest impending failure, and vital capacity should be measured and repeated',
          ],
          3,
          'Weak respiratory muscles first reduce the size of each breath and the cough; saturation, especially on oxygen, falls late. Bulbar signs and rapid shallow breathing call for direct measurement of respiratory muscle strength and senior review.',
          ['cond.myasthenic-crisis', 'proc.bedside-respiratory-muscle-testing', 'find.respiratory-muscle-weakness'], [MG]),
        check(`${EMERG}.myasthenic-crisis`, 2, 'Neuromuscular emergencies', 'recall', 2,
          'Which treatments are used to improve strength quickly in myasthenic crisis?',
          [
            'Plasma exchange or intravenous immunoglobulin',
            'A fluoroquinolone antibiotic',
            'Intravenous magnesium',
            'A non-depolarizing muscle relaxant',
          ],
          0,
          'Plasma exchange removes the antibodies and immunoglobulin modulates them; both act within days. Fluoroquinolones and magnesium can worsen myasthenic weakness, and a muscle relaxant would paralyze the patient.',
          ['cond.myasthenic-crisis', 'cond.myasthenia-gravis'], [MG]),
        check(`${EMERG}.myasthenic-crisis`, 3, 'Neuromuscular emergencies', 'interpretation', 2,
          'A patient with a neuromuscular disease has a vital capacity that has fallen at each of three measurements over six hours, though every value is still above the usual threshold for ventilation. What does this mean?',
          [
            'No action is needed until the threshold is crossed',
            'The spirometer is faulty',
            'The downward trend itself signals failing muscles and needs urgent senior or intensive care review',
            'The patient is not trying hard enough',
          ],
          2,
          'Thresholds are guides; a steady decline predicts failure and allows a planned, safer intervention. Technique and mouth seal should be checked, but a consistent fall must not be explained away.',
          ['proc.bedside-respiratory-muscle-testing', 'cond.myasthenic-crisis'], [MG]),
      ],
      summary: [
        'In neuromuscular weakness the airway (bulbar muscles) and the pump (diaphragm) fail quietly; the patient may not look distressed.',
        'Saturation and carbon dioxide change late: follow voice, swallow, cough, breathing pattern and serial vital capacity.',
        'Crisis care is early ventilatory support, plasma exchange or immunoglobulin, treating the trigger and avoiding drugs that worsen transmission.',
      ],
    },
    // 5 ─ toxins
    {
      id: `${EMERG}.toxins-at-the-synapse`,
      title: 'Botulism, tetanus and organophosphate poisoning',
      objectives: [
        'Match each of the three poisons to its site of action and to flaccid or rigid muscles.',
        'Recognize the bedside pattern of each.',
        'Name the specific treatment for each and the supportive care they share.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'One synapse, three ways to break it',
          body: [
            'Normal [[phys.neuromuscular-transmission|neuromuscular transmission]]: the nerve releases acetylcholine, it binds receptors on the muscle, and the enzyme acetylcholinesterase clears it within milliseconds.',
            '[[cond.botulism|Botulism]]: the toxin stops the nerve ending from releasing acetylcholine. Too little transmitter means flaccid (limp) paralysis.',
            '[[cond.organophosphate-poisoning|Organophosphate poisoning]]: the enzyme is blocked, so acetylcholine piles up. Muscles twitch and then fail, and glands and smooth muscle are overstimulated.',
            '[[cond.tetanus|Tetanus]]: the toxin travels up the nerve to the spinal cord and blocks the inhibitory signals that normally quieten motor neurons. The junction itself works, but the motor neurons fire unchecked: rigidity and spasms.',
          ],
        },
        {
          title: 'Botulism: descending and limp',
          body: [
            'Sources include improperly preserved food, wounds (including injection drug use) and, in infants, spores in the gut.',
            'The pattern is symmetric weakness that starts in the head and descends: double vision, drooping lids, slurred speech, trouble swallowing, then arms, breathing muscles and legs.',
            'There is typically no fever, sensation is intact and the patient is alert. The pupils may be large and slow to react.',
            '[[drug.botulism-antitoxin|Antitoxin]] neutralizes toxin still in the blood and stops progression; it does not undo paralysis already present, so it is given on clinical suspicion without waiting for confirmation. Suspected cases are reported urgently to public health.',
          ],
        },
        {
          title: 'Tetanus: rigid and awake',
          body: [
            'Spores of Clostridium tetani enter through a wound, sometimes a trivial one. It is rare where [[proc.vaccination|vaccination]] is routine and occurs mainly in people who are unvaccinated or overdue for boosters.',
            'Early signs are a stiff jaw (lockjaw), stiff neck and trouble swallowing. Painful generalized spasms follow, set off by noise, light or touch, while the patient stays fully conscious.',
            'Spasm of the larynx and chest wall can stop breathing, and swings in heart rate and blood pressure occur in severe disease.',
            'Care combines wound cleaning, tetanus immune globulin and antibiotics with control of spasms (usually [[drug.benzodiazepines|benzodiazepines]]), a quiet room and intensive care when the airway is threatened.',
          ],
        },
        {
          title: 'Organophosphates: wet, small pupils, twitching',
          body: [
            'These insecticides (and the related nerve agents) are absorbed through the skin, lungs and gut. Rescuer protection and removing contaminated clothing come before treatment.',
            'Excess acetylcholine at glands and smooth muscle causes salivation, tears, sweating, vomiting, diarrhea, urination, pinpoint pupils, a slow pulse, and wheeze with airways full of secretions.',
            'At muscle it causes [[find.fasciculations|fasciculations]] and then weakness, including the breathing muscles. The brain is affected too: agitation, seizures, coma.',
            'Death is mainly respiratory. [[atropine|Atropine]] blocks the gland and smooth-muscle effects and is titrated to dry lungs, not to pupil size or heart rate. It does nothing at the muscle receptor.',
            '[[drug.pralidoxime|Pralidoxime]] can reactivate the enzyme if given early, per protocol; its benefit in pesticide poisoning is debated. Seizures are treated with benzodiazepines. [[succinylcholine|Succinylcholine]] lasts much longer in these patients.',
          ],
        },
      ],
      activity: {
        id: 'tool.neuromuscular-junction-lab',
        prompt:
          'Compare the botulism setting (less release) with the organophosphate setting (enzyme blocked). For each, predict whether the first response is larger or smaller than normal and what repeated stimulation does, then check.',
      },
      checks: [
        check(`${EMERG}.toxins-at-the-synapse`, 1, 'Neuromuscular emergencies', 'interpretation', 2,
          'A man who ate home-preserved vegetables has double vision, drooping eyelids and slurred speech, followed by weak arms. He is alert, has no fever and feels touch normally. Which diagnosis fits best?',
          [
            'Tetanus',
            'Botulism',
            'Organophosphate poisoning',
            'Malignant hyperthermia',
          ],
          1,
          'Symmetric flaccid weakness that starts with the cranial nerves and descends, with a clear mind, no fever and normal sensation, is the classic pattern of botulism. Tetanus causes rigidity; organophosphates cause secretions and small pupils.',
          ['cond.botulism', 'drug.botulism-antitoxin', 'find.bulbar-weakness'], [BOTULISM]),
        check(`${EMERG}.toxins-at-the-synapse`, 2, 'Neuromuscular emergencies', 'decision', 2,
          'A farm worker is brought in drenched in sweat with pinpoint pupils, a slow pulse, noisy wet breathing and twitching muscles. Staff are wearing protective equipment. What comes first?',
          [
            'Give a sedative and wait for blood results',
            'Dilate the pupils with eye drops',
            'Restrict fluids to dry the secretions',
            'Remove contaminated clothing, wash the skin, support the airway and breathing, and give atropine titrated to drying of the lungs per protocol',
          ],
          3,
          'Decontamination stops further absorption and protects staff, and atropine reverses the secretions and airway narrowing that kill. The dose endpoint is clear lungs rather than pupil size.',
          ['cond.organophosphate-poisoning', 'atropine', 'drug.pralidoxime'], [KANDEL]),
        check(`${EMERG}.toxins-at-the-synapse`, 3, 'Neuromuscular emergencies', 'recall', 1,
          'Why does tetanus cause rigid muscles and spasms, while botulism causes limp paralysis?',
          [
            'Tetanus toxin blocks inhibitory signals in the spinal cord so motor neurons fire unchecked; botulinum toxin blocks acetylcholine release at the junction',
            'Tetanus toxin destroys muscle fibers; botulinum toxin destroys nerves',
            'Both block acetylcholine release, but tetanus acts faster',
            'Tetanus toxin blocks acetylcholinesterase; botulinum toxin blocks the receptor',
          ],
          0,
          'The two clostridial toxins work in a similar way inside nerve endings but in different neurons: tetanus toxin in inhibitory spinal neurons, botulinum toxin in motor nerve endings. Loss of inhibition gives spasm; loss of transmitter release gives flaccid weakness.',
          ['cond.tetanus', 'cond.botulism', 'phys.neuromuscular-transmission'], [MICRO, KANDEL]),
      ],
      summary: [
        'Botulism: no acetylcholine release, descending flaccid paralysis, antitoxin early.',
        'Tetanus: lost spinal inhibition, lockjaw and spasms in an awake patient; wound care, immune globulin, spasm control; prevented by vaccination.',
        'Organophosphates: enzyme blocked, wet patient with pinpoint pupils and twitching; decontaminate, support breathing, atropine to dry lungs, pralidoxime per protocol.',
      ],
    },
    // 6 ─ hyperthermic syndromes
    {
      id: `${EMERG}.hyperthermic-syndromes`,
      title: 'Malignant hyperthermia and neuroleptic malignant syndrome',
      objectives: [
        'Explain how muscle itself can generate a life-threatening rise in temperature.',
        'Recognize the early signs of malignant hyperthermia under anesthesia.',
        'Contrast malignant hyperthermia with neuroleptic malignant syndrome by trigger, timing and treatment.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Muscle as a furnace',
          body: [
            'Contracting muscle turns most of its fuel into heat. If a large mass of muscle contracts continuously, heat and carbon dioxide production outrun what the body can lose.',
            'Sustained contraction also uses up energy, so fibers break down: [[cond.rhabdomyolysis|rhabdomyolysis]] with [[hyperkalemia|high potassium]], acidosis and a rising [[lab.creatine-kinase|creatine kinase]].',
            'Two drug-triggered syndromes work this way. They differ in where the fault lies: inside the muscle fiber in malignant hyperthermia, in the brain in neuroleptic malignant syndrome.',
          ],
        },
        {
          title: 'Malignant hyperthermia',
          body: [
            '[[cond.malignant-hyperthermia|Malignant hyperthermia]] is an inherited susceptibility, usually in the calcium release channel of the sarcoplasmic reticulum (see [[phys.excitation-contraction-coupling|excitation–contraction coupling]]).',
            'The triggers are the volatile anesthetic gases and [[succinylcholine]]. In a susceptible person they cause uncontrolled calcium release, so the muscle contracts and burns energy without any nerve signal.',
            'Early signs under anesthesia: end-tidal carbon dioxide ([[proc.capnography|capnography]]) that climbs despite increased ventilation, an unexplained fast heart rate, and jaw or generalized rigidity. The temperature rise can come later, so a normal temperature does not exclude it.',
            'A previous uneventful anesthetic does not rule out susceptibility. A family history of an anesthetic death or reaction is an important warning.',
          ],
        },
        {
          title: 'Treating a malignant hyperthermia crisis',
          body: [
            'Call for help and stop the trigger: turn off the volatile agent and continue anesthesia with intravenous drugs.',
            'Give high-flow oxygen and increase ventilation to clear carbon dioxide.',
            'Give [[drug.dantrolene|dantrolene]] without delay. It reduces calcium release inside the fiber and is the specific treatment; dosing follows the local emergency guideline.',
            'Cool actively, and treat high potassium, acidosis and arrhythmias. Monitor urine for myoglobin and the limbs for [[cond.compartment-syndrome|compartment syndrome]].',
            'Afterwards the patient needs intensive care observation (it can recur), referral to a testing center, and a clear warning for the patient and blood relatives.',
          ],
        },
        {
          title: 'Neuroleptic malignant syndrome',
          body: [
            '[[cond.neuroleptic-malignant-syndrome|Neuroleptic malignant syndrome]] follows drugs that block dopamine, mainly [[drug.antipsychotics|antipsychotics]] and some anti-nausea drugs, or sudden withdrawal of dopamine-boosting drugs for Parkinson disease.',
            'It develops over days, not minutes: fever, severe generalized stiffness often described as lead-pipe [[find.spasticity-and-rigidity|rigidity]], confusion or reduced consciousness ([[find.delirium|delirium]]), and unstable pulse, blood pressure and sweating. Creatine kinase is usually raised.',
            'Treatment is to stop the drug and support: cooling, fluids, monitoring for rhabdomyolysis and kidney injury, and intensive care when severe. Dantrolene and dopamine-acting drugs are used in some severe cases, but the evidence is limited.',
            'Other causes of a hot, stiff or agitated patient must be considered, including infection, [[cond.heat-illness|heat stroke]], [[cond.thyroid-storm|thyroid storm]] and serotonin toxicity (faster onset, with tremor, brisk reflexes and clonus).',
          ],
        },
      ],
      checks: [
        check(`${EMERG}.hyperthermic-syndromes`, 1, 'Hyperthermic syndromes', 'interpretation', 3,
          'Thirty minutes into a general anesthetic with a volatile agent, the end-tidal carbon dioxide keeps rising although ventilation has been increased, the heart rate is 130 and the jaw is stiff. Temperature is 37.2 °C. What should the team think of?',
          [
            'Light anesthesia only, because the temperature is normal',
            'A faulty temperature probe',
            'Malignant hyperthermia: rising carbon dioxide, tachycardia and rigidity come before the temperature rise',
            'Neuroleptic malignant syndrome',
          ],
          2,
          'Hypermetabolic muscle produces carbon dioxide first; fever can lag behind. Waiting for a high temperature delays dantrolene. Neuroleptic malignant syndrome develops over days after dopamine-blocking drugs.',
          ['cond.malignant-hyperthermia', 'proc.capnography', 'drug.dantrolene'], [MH]),
        check(`${EMERG}.hyperthermic-syndromes`, 2, 'Hyperthermic syndromes', 'recall', 2,
          'How does dantrolene work in malignant hyperthermia?',
          [
            'It blocks acetylcholine receptors at the neuromuscular junction',
            'It reduces calcium release from the sarcoplasmic reticulum inside the muscle fiber',
            'It resets the temperature set point in the brain',
            'It blocks dopamine receptors',
          ],
          1,
          'The fault is uncontrolled calcium release within the fiber, beyond the junction, so a junction blocker does not stop it. Dantrolene acts on that release. It is not a fever-reducing drug acting on the brain.',
          ['drug.dantrolene', 'phys.excitation-contraction-coupling', 'cond.malignant-hyperthermia'], [MH]),
        check(`${EMERG}.hyperthermic-syndromes`, 3, 'Hyperthermic syndromes', 'interpretation', 2,
          'Four days after an antipsychotic was started, a patient has a temperature of 39.5 °C, stiff limbs that resist movement throughout their range, confusion and a swinging blood pressure. Which single step is essential in every such case?',
          [
            'Increase the antipsychotic to treat the confusion',
            'Give succinylcholine to relax the muscles',
            'Wait for the creatine kinase result before acting',
            'Stop the dopamine-blocking drug and begin supportive care with cooling and fluids',
          ],
          3,
          'Removing the trigger and supporting the patient are the core of treatment for neuroleptic malignant syndrome; other drug treatments are optional and less certain. More antipsychotic worsens it.',
          ['cond.neuroleptic-malignant-syndrome', 'drug.antipsychotics', 'cond.rhabdomyolysis'], [KANDEL]),
      ],
      summary: [
        'Continuously contracting muscle makes heat, carbon dioxide, acid and potassium and then breaks down.',
        'Malignant hyperthermia: anesthetic trigger, minutes, rising carbon dioxide first; stop the trigger, dantrolene, cool.',
        'Neuroleptic malignant syndrome: dopamine blockade, days, rigidity with fever and confusion; stop the drug and support.',
      ],
    },
  ],
};

// ─── Course 5: Muscle diagnostics and treatment ─────────────────────────────
const DIAGNOSTICS: ModuleCourse = {
  id: DIAG,
  system: 'muscular',
  title: 'Muscle diagnostics and treatment',
  summary:
    'What the main muscle tests actually measure, when they mislead, and how the common treatments work: electrical studies, biopsy and ultrasound, compartment pressure and fasciotomy, drugs at the neuromuscular junction, first aid and rehabilitation, and safe intramuscular injection.',
  audience:
    'Clinical learners who have taken the foundations and assessment courses. Written for students, nurses, paramedics and physicians; each lesson marks what is specialist practice.',
  level: 'core',
  prerequisites: ['muscular.course.foundations', 'muscular.course.assessment'],
  sources: [KANDEL, NMB, MG, ATLS, OPENSTAX],
  review: 'draft',
  lessons: [
    // 1 ─ electrodiagnosis
    {
      id: `${DIAG}.electrodiagnosis`,
      title: 'Electromyography, nerve conduction and repetitive stimulation',
      objectives: [
        'Explain what nerve conduction studies, needle electromyography and repetitive stimulation each measure.',
        'Describe the typical result when the fault is in the nerve, the junction or the muscle.',
        'List the limits of the tests and what a normal result does not exclude.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Three tests, three questions',
          body: [
            'Weakness can arise in the motor nerve, at the [[anat.neuromuscular-junction|neuromuscular junction]] or in the muscle fiber. The examination narrows it down; [[proc.electromyography|electrodiagnostic tests]] extend the examination with electrodes.',
            'Nerve conduction studies ask: does the nerve carry a signal, how fast and how large?',
            'Needle electromyography (EMG) asks: what are the muscle fibers and [[anat.motor-unit|motor units]] doing at rest and during effort?',
            '[[proc.repetitive-nerve-stimulation|Repetitive nerve stimulation]] asks: does transmission across the junction hold up when it is used again and again?',
          ],
        },
        {
          title: 'Nerve conduction studies',
          body: [
            'A nerve is stimulated through the skin and the response is recorded further along the nerve or over a muscle it supplies.',
            'The size (amplitude) of the response reflects how many nerve fibers, or muscle fibers, respond. A small response suggests lost axons or, for motor studies, a problem at the junction or in the muscle.',
            'The speed reflects the myelin sheath: slow conduction or block points to demyelination, as in [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]].',
            'In a pure muscle disease, sensory responses are normal. That is a useful clue against a [[cond.peripheral-neuropathy|peripheral neuropathy]].',
          ],
        },
        {
          title: 'Needle electromyography',
          body: [
            'A fine needle electrode records from inside the muscle. Healthy muscle at rest is electrically silent.',
            'Spontaneous activity at rest (fibrillation potentials) means fibers have lost their nerve supply or the fiber membrane is irritable, as in denervation or an active inflammatory or necrotizing myopathy. The discharges of [[find.myotonia|myotonia]] have a characteristic waxing and waning sound.',
            'During effort, a myopathy gives small, brief motor unit potentials, and many units are recruited early for little force, because each unit has lost fibers.',
            'A chronic nerve problem gives the opposite: fewer units firing fast, each abnormally large, because surviving nerve fibers have adopted orphaned muscle fibers.',
            'EMG shows a pattern, not a cause. It also guides where a [[proc.muscle-biopsy|muscle biopsy]] is likely to be informative.',
          ],
        },
        {
          title: 'Stressing the junction',
          body: [
            'Slow repetitive stimulation (a few per second) uses up readily released acetylcholine. A healthy junction has a large safety margin and the response stays the same.',
            'In [[cond.myasthenia-gravis|myasthenia gravis]] the margin is thin, so successive responses shrink (a decrement). A fall of more than about one tenth is the usual cut-off for abnormal.',
            'In [[cond.lambert-eaton-syndrome|Lambert–Eaton syndrome]] and [[cond.botulism|botulism]] the first response is small because little transmitter is released; after brief exercise or fast stimulation it grows (an increment), most strikingly in Lambert–Eaton syndrome.',
            'Single-fiber EMG is the most sensitive test of the junction but is not specific and needs special skill. [[proc.train-of-four-monitoring|Train-of-four monitoring]] in anesthesia uses the same principle of fade.',
          ],
        },
        {
          title: 'Limits',
          body: [
            'The tests are uncomfortable and depend on the operator, the muscles sampled, limb temperature and the patient being able to cooperate.',
            'Timing matters: signs of denervation on EMG take a few weeks to appear, so early studies in acute disease can look near normal.',
            'A normal repetitive stimulation test does not exclude myasthenia, particularly when weakness is limited to the eyes. Results are read with the examination, antibodies and [[lab.creatine-kinase|creatine kinase]].',
            'Needle EMG causes minor muscle injury: creatine kinase can rise a little afterwards, and bleeding risk is considered in people on anticoagulants.',
          ],
        },
      ],
      activity: {
        id: 'tool.neuromuscular-junction-lab',
        prompt:
          'Apply slow repetitive stimulation in the normal, myasthenia and Lambert–Eaton settings. For each, describe the first response and what happens over the next few, in the words used in this lesson (decrement, increment).',
      },
      checks: [
        check(`${DIAG}.electrodiagnosis`, 1, 'Muscle tests', 'interpretation', 2,
          'Slow repetitive stimulation of a hand muscle shows each response smaller than the one before, falling by about a fifth by the fourth stimulus. Which site of disease does this suggest?',
          [
            'The sensory nerve',
            'The neuromuscular junction, as in myasthenia gravis',
            'The tendon',
            'The spinal cord',
          ],
          1,
          'A decrement on slow repetitive stimulation means the safety margin of transmission is reduced, the typical finding in myasthenia gravis. Nerve and muscle diseases do not usually produce this fade.',
          ['proc.repetitive-nerve-stimulation', 'cond.myasthenia-gravis', 'phys.neuromuscular-transmission'], [KANDEL, MG]),
        check(`${DIAG}.electrodiagnosis`, 2, 'Muscle tests', 'interpretation', 3,
          'Needle electromyography of a weak thigh muscle shows small, brief motor unit potentials, with many units recruited for a weak contraction. Sensory nerve studies are normal. What pattern is this?',
          [
            'A chronic nerve (neurogenic) pattern',
            'A normal study',
            'Demyelination of the nerve',
            'A muscle (myopathic) pattern',
          ],
          3,
          'When each motor unit has lost muscle fibers its potential is small and short, and more units must fire to make force. A chronic nerve problem gives few, large units; demyelination shows as slowed conduction.',
          ['proc.electromyography', 'anat.motor-unit', 'find.proximal-weakness'], [KANDEL]),
        check(`${DIAG}.electrodiagnosis`, 3, 'Muscle tests', 'safety', 2,
          'A patient with drooping eyelids and double vision that worsen through the day has a normal repetitive nerve stimulation test. What is the correct conclusion?',
          [
            'Myasthenia gravis is not excluded; the test is often normal when weakness is limited to the eyes, and other tests are needed',
            'Myasthenia gravis is excluded',
            'The symptoms must be psychological',
            'The test should be repeated daily until it is abnormal',
          ],
          0,
          'Repetitive stimulation is insensitive in ocular myasthenia; antibody tests, single-fiber studies and bedside tests such as the ice pack test add information. A normal test must not overrule a typical history.',
          ['proc.repetitive-nerve-stimulation', 'find.fatigable-weakness', 'proc.ice-pack-test'], [MG]),
      ],
      summary: [
        'Nerve conduction measures the size and speed of the signal; needle EMG shows fibers at rest and motor units in effort; repetitive stimulation stresses the junction.',
        'Myopathy: small, brief units recruited early. Chronic nerve disease: few, large units. Myasthenia: decrement. Lambert–Eaton syndrome: small first response, then increment.',
        'Results depend on timing and technique and never stand alone.',
      ],
    },
    // 2 ─ biopsy and ultrasound
    {
      id: `${DIAG}.biopsy-and-ultrasound`,
      title: 'Muscle biopsy and ultrasound',
      objectives: [
        'State when a muscle biopsy adds to blood tests, electromyography and genetic tests.',
        'Explain how the muscle to sample is chosen.',
        'Describe what ultrasound shows in muscle and tendon injury and where it falls short.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'Why look at the tissue',
          body: [
            'A [[proc.muscle-biopsy|muscle biopsy]] is a small sample of muscle examined under the microscope with special stains. It is used when history, examination, [[lab.creatine-kinase|creatine kinase]], antibodies and [[proc.electromyography|electromyography]] leave the cause of a myopathy open.',
            'It can show inflammation and where it sits ([[cond.inflammatory-myopathy|inflammatory myopathies]]), dying and regenerating fibers, stored glycogen or fat ([[cond.metabolic-myopathy|metabolic myopathies]]), abnormal mitochondria, or a missing structural protein.',
            'Groups of fibers of the same [[anat.muscle-fiber-types|fiber type]] clustered together suggest that the nerve supply was lost and regrown, a nerve problem and not a primary muscle disease.',
            'For many inherited conditions, including [[cond.muscular-dystrophy|Duchenne and Becker muscular dystrophy]] and [[cond.myotonic-dystrophy|myotonic dystrophy]], a genetic blood test now usually gives the diagnosis without a biopsy.',
          ],
        },
        {
          title: 'Choosing the muscle',
          body: [
            'The best sample comes from a muscle that is clearly affected but not destroyed. A muscle at the end stage is mostly fat and scar and shows little of the disease process.',
            'Avoid a muscle recently studied with an EMG needle, injected, or injured: the needle itself causes local inflammation that can be mistaken for disease. A common plan is EMG on one side and biopsy on the other.',
            'Imaging can help pick the site. The sample needs correct handling for the laboratory, which is arranged in advance.',
            'Risks are those of a small operation: pain, bleeding or bruising, infection and a scar. The result can still be non-specific or miss patchy disease.',
          ],
        },
        {
          title: 'Ultrasound of muscle and tendon',
          body: [
            '[[proc.musculoskeletal-ultrasound|Musculoskeletal ultrasound]] shows superficial muscles and [[anat.tendons|tendons]] in real time, at the bedside and without radiation.',
            'Its particular strength is movement: the examiner can watch a tendon glide, or see the ends of a [[cond.tendon-rupture|ruptured tendon]] separate as the joint is moved.',
            'It can show a gap or blood collection in a [[cond.muscle-strain|muscle tear]], thickening and altered texture in [[cond.tendinopathy|tendinopathy]], tears of the [[cond.rotator-cuff-tear|rotator cuff]], and fluid collections, and it can guide a needle.',
            'It can also show movement and thickening of the [[anat.diaphragm|diaphragm]] when its weakness is suspected.',
          ],
        },
        {
          title: 'Limits of ultrasound',
          body: [
            'The image depends heavily on the skill of the operator and is harder to review later than other scans.',
            'Deep structures, and those behind bone, are seen poorly; magnetic resonance imaging is usually preferred for deep muscle, for whole-limb patterns of disease and before surgery.',
            'A scan supports the examination and does not replace it. A clear clinical tendon rupture or a suspected [[cond.compartment-syndrome|compartment syndrome]] should not wait for imaging.',
          ],
        },
      ],
      checks: [
        check(`${DIAG}.biopsy-and-ultrasound`, 1, 'Muscle tests', 'decision', 2,
          'A patient with suspected inflammatory myopathy had needle electromyography of the right thigh yesterday. A biopsy is planned. Which site is most suitable?',
          [
            'The same spot in the right thigh, because it is known to be abnormal',
            'The most wasted muscle in the body',
            'A clearly weak but not severely wasted muscle on the left side that has not been needled',
            'A muscle of normal strength',
          ],
          2,
          'Needle tracks cause local inflammation that can mimic disease, and end-stage muscle is mostly fat and scar. A moderately affected, untouched muscle gives the most informative sample.',
          ['proc.muscle-biopsy', 'proc.electromyography', 'cond.inflammatory-myopathy'], [KANDEL]),
        check(`${DIAG}.biopsy-and-ultrasound`, 2, 'Muscle tests', 'recall', 1,
          'What is the particular advantage of ultrasound over other imaging for a suspected tendon rupture?',
          [
            'The tendon can be watched while the joint is moved, showing whether the ends separate',
            'It sees through bone',
            'It does not depend on the operator',
            'It shows deep muscles better than magnetic resonance imaging',
          ],
          0,
          'Ultrasound is dynamic and done at the bedside, so a gap that opens with movement can be seen directly. Its weaknesses are operator dependence and poor views of deep structures.',
          ['proc.musculoskeletal-ultrasound', 'cond.tendon-rupture', 'anat.tendons'], [OPENSTAX]),
        check(`${DIAG}.biopsy-and-ultrasound`, 3, 'Muscle tests', 'interpretation', 2,
          'A boy with calf enlargement, difficulty rising from the floor and a very high creatine kinase is suspected of having Duchenne muscular dystrophy. What is now usually the first confirmatory test?',
          [
            'An urgent muscle biopsy',
            'Genetic testing on a blood sample',
            'Repetitive nerve stimulation',
            'Compartment pressure measurement',
          ],
          1,
          'Most cases are confirmed by finding the change in the dystrophin gene, which avoids an operation; biopsy is kept for cases where genetic testing does not give the answer.',
          ['cond.muscular-dystrophy', 'proc.muscle-biopsy', 'lab.creatine-kinase'], ['src.dmd-care-2018']),
      ],
      summary: [
        'Biopsy answers what is happening in the tissue when other tests cannot; genetic tests have replaced it for many inherited diseases.',
        'Sample a moderately affected muscle that has not been needled or injected.',
        'Ultrasound is quick and dynamic for superficial muscle and tendon, but operator dependent and weak for deep structures.',
      ],
    },
    // 3 ─ compartment pressure and fasciotomy
    {
      id: `${DIAG}.compartment-pressure-and-fasciotomy`,
      title: 'Measuring compartment pressure and fasciotomy',
      objectives: [
        'State when compartment pressure is measured and when it is not needed.',
        'Explain why the pressure is compared with the diastolic blood pressure.',
        'Describe what a fasciotomy does and what care follows it.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'A clinical diagnosis first',
          body: [
            '[[cond.compartment-syndrome|Acute compartment syndrome]] is diagnosed at the bedside from the setting, [[find.pain-on-passive-stretch|pain out of proportion and pain on passive stretch]] and a tense compartment.',
            'When that picture is clear, the surgeon proceeds to treatment. Measuring pressure would only add delay.',
            '[[proc.compartment-pressure-measurement|Compartment pressure measurement]] earns its place when the examination cannot be trusted: an unconscious or sedated patient, a nerve block or epidural, a spinal cord or nerve injury, a young child, or findings that are unclear.',
          ],
        },
        {
          title: 'How it is measured and read',
          body: [
            'A needle or fine catheter connected to a pressure transducer is placed, with sterile technique, into the compartment, close to the level of the injury. Each compartment at risk is measured separately.',
            'Resting muscle pressure is normally only a few millimeters of mercury.',
            'What matters is the perfusion pressure: the gap between the blood pressure pushing blood in and the tissue pressure pushing back. Many surgeons use the diastolic pressure minus the compartment pressure and regard a gap of 30 mmHg or less as supporting the diagnosis. Thresholds differ between centers.',
            'This is why the same compartment pressure is more dangerous in a patient in shock: a low blood pressure narrows the gap.',
            'One reading is a snapshot. Technique, needle position and timing all affect it, so a reading that conflicts with a worrying examination does not close the question; repeat or continuous measurement may be used.',
          ],
        },
        {
          title: 'Fasciotomy',
          body: [
            'A [[proc.fasciotomy|fasciotomy]] is an operation in which the skin and the [[anat.fascia-and-compartments|fascia]] are cut along the length of the compartment so that swollen muscle can expand and blood flow returns.',
            'All the compartments involved are opened. The lower leg has four, usually released through two long incisions; the forearm, thigh, hand and foot have their own patterns.',
            'The surgeon inspects the muscle, removes any that is dead, and leaves the wounds open under dressings.',
            'Time is muscle: the longer ischemia lasts, the less recovers. A very late fasciotomy on muscle that is already dead brings a high risk of infection, so the decision in late cases is a specialist one.',
          ],
        },
        {
          title: 'Care afterwards and role limits',
          body: [
            'The wounds are reviewed in the operating room and closed in stages or covered with a skin graft once swelling settles. [[proc.negative-pressure-wound-therapy|Negative-pressure dressings]] are often used in between.',
            'Nursing care includes repeated [[proc.limb-neurovascular-assessment|neurovascular checks]], wound and fluid-loss monitoring, pain control and watching the urine and [[lab.creatine-kinase|creatine kinase]] for [[cond.rhabdomyolysis|rhabdomyolysis]].',
            'Complications include infection, nerve injury, scarring, chronic swelling and weakness.',
            'Measurement and fasciotomy are done by trained surgical teams. Everyone else has a different, vital role: recognizing the condition, releasing constricting casts and dressings, and calling early.',
          ],
        },
      ],
      checks: [
        check(`${DIAG}.compartment-pressure-and-fasciotomy`, 1, 'Compartment syndrome', 'decision', 2,
          'In which patient is compartment pressure measurement most useful?',
          [
            'An alert adult with a tibial fracture, severe increasing pain and marked pain on passive toe movement',
            'A patient with a mild calf strain and no swelling',
            'A patient with long-standing cramps on running',
            'A sedated, ventilated patient with a tibial fracture and a swollen, tense leg',
          ],
          3,
          'Measurement helps most when pain cannot be reported and the examination is unreliable. The alert patient with classic findings needs urgent surgical decision, not a test that delays it.',
          ['proc.compartment-pressure-measurement', 'cond.compartment-syndrome'], [ATLS]),
        check(`${DIAG}.compartment-pressure-and-fasciotomy`, 2, 'Compartment syndrome', 'interpretation', 3,
          'Two patients have the same measured compartment pressure. One has a blood pressure of 130/85 mmHg, the other 85/45 mmHg. Why is the second at greater risk?',
          [
            'A low blood pressure makes the fascia tighter',
            'The pressure reading is less accurate in shock',
            'The gap between diastolic pressure and compartment pressure is smaller, so less blood is driven through the muscle',
            'Shock stops muscle from swelling',
          ],
          2,
          'Tissue blood flow depends on the difference between the pressure driving blood in and the pressure in the compartment. With a lower diastolic pressure that difference shrinks, so ischemia occurs at a lower compartment pressure.',
          ['proc.compartment-pressure-measurement', 'cond.compartment-syndrome'], [ATLS]),
        check(`${DIAG}.compartment-pressure-and-fasciotomy`, 3, 'Compartment syndrome', 'recall', 1,
          'Why are fasciotomy wounds left open at the end of the operation?',
          [
            'The swollen muscle needs room; closing the skin at once could raise the pressure again',
            'The skin cannot be stitched after it is cut',
            'To let myoglobin drain out',
            'To avoid the need for dressings',
          ],
          0,
          'The purpose of the operation is to give the muscle space. The wounds are closed or grafted days later when the swelling has gone down.',
          ['proc.fasciotomy', 'anat.fascia-and-compartments', 'proc.negative-pressure-wound-therapy'], [ATLS]),
      ],
      summary: [
        'Compartment syndrome is a clinical diagnosis; pressure is measured when the examination is unreliable or unclear.',
        'The gap between diastolic pressure and compartment pressure matters more than the absolute number, and thresholds vary.',
        'Fasciotomy opens every involved compartment; wounds stay open and are closed later.',
      ],
    },
    // 4 ─ drugs at the junction
    {
      id: `${DIAG}.junction-drugs`,
      title: 'Drugs that act at the neuromuscular junction',
      objectives: [
        'Classify drugs by the step of neuromuscular transmission they change.',
        'Explain how muscle relaxants are monitored and reversed.',
        'Recognize the effects of too much acetylcholine from an acetylcholinesterase inhibitor.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'A map of the targets',
          body: [
            '[[phys.neuromuscular-transmission|Neuromuscular transmission]] has three steps a drug can change: release of acetylcholine from the nerve, binding to the receptor on the muscle, and breakdown by acetylcholinesterase.',
            'Release: [[drug.botulinum-toxin|botulinum toxin]] blocks it. Injected in tiny amounts into a chosen muscle it weakens that muscle for months, which treats focal overactivity such as [[find.spasticity-and-rigidity|spasticity]] and dystonia.',
            'Receptor: the neuromuscular blocking drugs used in anesthesia and intensive care.',
            'Breakdown: [[drug.acetylcholinesterase-inhibitors|acetylcholinesterase inhibitors]] slow it, so each release of acetylcholine lasts longer and reaches more receptors.',
            'Not everything that relaxes muscle acts here. [[drug.dantrolene|Dantrolene]] acts inside the fiber, and most [[drug.muscle-relaxants|oral muscle relaxants]] act on the brain and spinal cord.',
          ],
        },
        {
          title: 'Neuromuscular blocking drugs',
          body: [
            '[[succinylcholine|Succinylcholine]] is a depolarizing blocker: it activates the receptor and holds the muscle membrane depolarized, causing brief twitching and then paralysis. It acts fast and briefly, and it raises blood potassium a little in everyone.',
            'That rise can be dangerous where extra receptors have spread over the muscle surface: days after major burns, denervation, spinal cord injury or prolonged immobility. It is also a trigger of [[cond.malignant-hyperthermia|malignant hyperthermia]].',
            'Non-depolarizing blockers such as [[rocuronium]] occupy the receptor without activating it and compete with acetylcholine.',
            'These drugs paralyze; they do not sedate or relieve pain. A paralyzed patient cannot breathe or show distress, so they are used only with airway control, ventilation and adequate sedation, as in [[rapid-sequence-intubation|rapid sequence intubation]].',
          ],
        },
        {
          title: 'Monitoring and reversal',
          body: [
            '[[proc.train-of-four-monitoring|Train-of-four monitoring]] gives four stimuli to a nerve and compares the fourth twitch with the first. Fade shows remaining non-depolarizing block.',
            'Looking or feeling for fade misses mild block. Guidelines recommend a measuring (quantitative) monitor and a train-of-four ratio of at least 0.9 before the breathing tube is removed.',
            'Residual weakness after anesthesia impairs swallowing and breathing and raises the risk of [[cond.aspiration|aspiration]] and low oxygen.',
            '[[drug.neuromuscular-blocker-reversal|Reversal]] takes two forms. Neostigmine, an acetylcholinesterase inhibitor, raises acetylcholine to out-compete the blocker; it works only when the block is already partly worn off and is paired with a drug that prevents a slow heart rate and secretions.',
            'Sugammadex binds rocuronium and vecuronium directly and removes them from the junction, so it can reverse deeper block; it does not work for other classes.',
          ],
        },
        {
          title: 'Acetylcholinesterase inhibitors and antidotes',
          body: [
            'In [[cond.myasthenia-gravis|myasthenia gravis]], pyridostigmine improves strength for a few hours per dose. It treats symptoms and does not change the immune disease.',
            'Too much acetylcholine causes cramps, diarrhea, sweating, salivation, a slow pulse and, in excess, weakness. The same picture in extreme form is [[cond.organophosphate-poisoning|organophosphate poisoning]].',
            'There, [[atropine]] blocks the gland and smooth-muscle (muscarinic) effects, and [[drug.pralidoxime|pralidoxime]] aims to free the enzyme. Neither replaces support of breathing.',
            '[[drug.botulism-antitoxin|Botulism antitoxin]] works outside the nerve, mopping up toxin before it enters; once inside, the block lasts until the nerve ending recovers over weeks.',
          ],
        },
      ],
      activity: {
        id: 'tool.neuromuscular-junction-lab',
        prompt:
          'Add a non-depolarizing blocker and run a train-of-four. Note the fade, then apply an acetylcholinesterase inhibitor at light and at deep block and compare how well each is reversed.',
      },
      checks: [
        check(`${DIAG}.junction-drugs`, 1, 'Neuromuscular drugs', 'safety', 2,
          'A patient given a neuromuscular blocking drug lies still with a fast pulse, a high blood pressure and tears. What must the team consider?',
          [
            'The blocker has caused an allergic reaction only',
            'The patient is comfortable, because they are not moving',
            'More blocker is needed',
            'The patient may be awake or in pain: the drug paralyzes but gives no sedation or pain relief',
          ],
          3,
          'Neuromuscular blockers act only at the muscle receptor and leave awareness and pain intact; signs of stress in a paralyzed patient call for a check of sedation and analgesia.',
          ['rocuronium', 'rapid-sequence-intubation', 'phys.neuromuscular-transmission'], [NMB]),
        check(`${DIAG}.junction-drugs`, 2, 'Neuromuscular drugs', 'recall', 2,
          'According to current anesthesia guidance, what should be confirmed before removing the breathing tube after a non-depolarizing muscle relaxant?',
          [
            'A train-of-four ratio of at least 0.9 on a quantitative monitor',
            'That the patient can lift an arm briefly',
            'Four twitches that look equal to the eye',
            'That one hour has passed since the last dose',
          ],
          0,
          'Clinical tests and judging fade by eye or touch miss clinically important residual block; a measured ratio of 0.9 or more is the recommended standard.',
          ['proc.train-of-four-monitoring', 'drug.neuromuscular-blocker-reversal'], [NMB]),
        check(`${DIAG}.junction-drugs`, 3, 'Neuromuscular drugs', 'interpretation', 2,
          'A patient with myasthenia gravis who has increased her own pyridostigmine reports abdominal cramps, diarrhea, sweating and a watery mouth. What explains these symptoms?',
          [
            'Too little acetylcholine at the junction',
            'Excess acetylcholine acting on glands and smooth muscle',
            'An infection triggering a myasthenic crisis',
            'Blocked acetylcholine release',
          ],
          1,
          'Acetylcholinesterase inhibitors raise acetylcholine everywhere it is used, including the gut and glands; these muscarinic effects are a sign of too much drug and need review by her treating team.',
          ['drug.acetylcholinesterase-inhibitors', 'cond.myasthenia-gravis', 'cond.myasthenic-crisis'], [MG]),
      ],
      summary: [
        'Drugs act on acetylcholine release (botulinum toxin), the receptor (muscle relaxants) or its breakdown (acetylcholinesterase inhibitors).',
        'Muscle relaxants paralyze without sedating; residual block is measured with a quantitative train-of-four and reversed with neostigmine or sugammadex.',
        'Too much acetylcholine gives a wet, crampy, slow-pulsed patient, mild with drug excess and extreme in organophosphate poisoning.',
      ],
    },
    // 5 ─ first aid and rehab
    {
      id: `${DIAG}.first-aid-and-rehabilitation`,
      title: 'First aid, physical therapy and return to activity',
      objectives: [
        'Describe first aid for a muscle or tendon injury and the reasoning behind it.',
        'Explain why graded loading, not prolonged rest, restores muscle and tendon.',
        'Recognize the injuries that need urgent assessment, and name criteria for returning to activity.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'The first hours',
          body: [
            'After a [[cond.muscle-strain|strain]] or [[cond.muscle-contusion|contusion]], torn fibers and small vessels bleed into the muscle. [[proc.soft-tissue-injury-first-aid|First aid]] aims to limit bleeding and pain and to protect the tissue from a second injury.',
            'The usual elements are protection and relative rest, cooling with a wrapped ice pack for short periods, compression with an elastic bandage and elevation.',
            'Cooling and compression ease pain and are widely used; the evidence that they speed healing is limited, and advice has changed over the years. Ice is not applied directly to skin or for long periods.',
            'Check sensation, movement and circulation beyond a bandage, and loosen it if pain increases or the limb tingles.',
            '[[drug.nsaids|Anti-inflammatory drugs]] reduce pain in the short term. Whether they slow tissue repair is debated, and they carry stomach, kidney and bleeding risks.',
          ],
        },
        {
          title: 'When it is not a simple strain',
          body: [
            'A sudden pop with immediate loss of a movement, a visible gap or a change in muscle shape suggests a [[cond.tendon-rupture|tendon rupture]] or complete tear and needs prompt assessment.',
            'Pain that keeps increasing and is out of proportion, especially with a tense limb, suggests [[cond.compartment-syndrome|compartment syndrome]].',
            'Numbness, a cold or pale limb, or inability to bear any weight point to nerve, vessel or bone injury (see [[cond.fracture|fracture]]).',
            'A large thigh contusion in a person on anticoagulants, or dark urine after extreme exertion, also needs medical review.',
          ],
        },
        {
          title: 'Loading is the treatment',
          body: [
            'Muscle and tendon remodel in response to load (see [[phys.muscle-repair|muscle injury and repair]]). Long immobilization brings [[phys.muscle-hypertrophy-and-atrophy|atrophy]], stiffness and weak scar.',
            'After a short protective phase, [[proc.physical-therapy|physical therapy]] progresses in steps: pain-free movement, then gentle [[phys.contraction-types|isometric]] work, then strengthening through range, then fast and sport-specific tasks.',
            'Pain guides the pace: mild discomfort that settles quickly is acceptable; sharp or lasting pain means the step was too large.',
            'For [[cond.tendinopathy|tendinopathy]], progressive loading programs, including slow lowering (eccentric) exercises, are the mainstay; rest alone seldom resolves it.',
            'The same principle applies to [[cond.low-back-strain|mechanical low back strain]]: staying active within comfort is recommended over bed rest.',
          ],
        },
        {
          title: 'Returning to activity',
          body: [
            'Time alone is a poor guide. Useful criteria are full pain-free [[proc.range-of-motion-assessment|range of motion]], strength close to the uninjured side on [[proc.manual-muscle-testing|testing]], and completing the demands of the activity without pain.',
            'Returning too early is the main cause of re-injury, particularly for hamstring and calf strains.',
            '[[dev.mobility-aids|Mobility aids]] such as crutches protect the limb early on; they need correct fitting and teaching, and are withdrawn as walking normalizes (see [[proc.gait-assessment|gait assessment]]).',
          ],
        },
      ],
      activity: {
        id: 'tool.muscle-action-explorer',
        prompt:
          'Pick knee flexion and hip extension. Identify the prime movers and their antagonists, then explain why a hamstring strain hurts both when the knee is bent against resistance and when the leg is swung forward in a sprint.',
      },
      checks: [
        check(`${DIAG}.first-aid-and-rehabilitation`, 1, 'Injury care', 'safety', 1,
          'A player feels a sudden pop at the back of the ankle, as if kicked, and then cannot push off on that foot. What is the right response?',
          [
            'Stretch the calf firmly to stop it tightening',
            'Carry on playing if the pain allows',
            'Treat as a possible tendon rupture: stop activity, protect the leg and arrange prompt assessment',
            'Massage the area and review in two weeks',
          ],
          2,
          'A pop with immediate loss of push-off is typical of an Achilles tendon rupture, which is easily missed because some ankle movement remains. Stretching or loading could widen the gap.',
          ['cond.tendon-rupture', 'proc.soft-tissue-injury-first-aid', 'anat.tendons'], [OPENSTAX]),
        check(`${DIAG}.first-aid-and-rehabilitation`, 2, 'Injury care', 'recall', 1,
          'Why is prolonged complete rest avoided after an uncomplicated muscle strain?',
          [
            'Rest causes the muscle to bleed more',
            'Muscle and tendon need graded load to rebuild strength; immobility causes wasting, stiffness and weak scar',
            'Rest raises the creatine kinase',
            'Rest prevents ice from working',
          ],
          1,
          'Healing tissue organizes along the lines of load placed on it. A short protective phase followed by progressive loading gives a stronger repair than long immobilization.',
          ['proc.physical-therapy', 'phys.muscle-repair', 'cond.muscle-strain'], [OPENSTAX]),
        check(`${DIAG}.first-aid-and-rehabilitation`, 3, 'Injury care', 'decision', 2,
          'Three weeks after a hamstring strain, a sprinter asks whether she can race. Which finding best supports a return?',
          [
            'Full pain-free range, strength close to the other leg, and sprint drills completed without pain',
            'Three weeks have passed',
            'The bruise has faded',
            'She can walk without a limp',
          ],
          0,
          'Function-based criteria predict readiness better than the calendar or the appearance of the skin; walking tests far less than sprinting demands.',
          ['cond.muscle-strain', 'proc.physical-therapy', 'proc.manual-muscle-testing'], [OPENSTAX]),
      ],
      summary: [
        'First aid protects the injury and limits pain and swelling; its parts ease symptoms more than they speed healing.',
        'A pop with lost function, pain out of proportion, or nerve and circulation changes are not simple strains.',
        'Recovery comes from graded loading, and return is judged by function, not by time.',
      ],
    },
    // 6 ─ intramuscular injection
    {
      id: `${DIAG}.intramuscular-injection`,
      title: 'Intramuscular injection: sites and safety',
      objectives: [
        'Explain why some drugs are given into muscle.',
        'Locate the main injection sites and name the structure each site is chosen to avoid.',
        'List the checks that prevent injury and the complications to recognize.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'Why muscle',
          body: [
            'Skeletal muscle has a rich blood supply, so a drug placed in it is absorbed faster and more predictably than from the fat under the skin, and it tolerates larger volumes and more irritant drugs.',
            '[[proc.intramuscular-injection|Intramuscular injection]] is used for most [[proc.vaccination|vaccines]], for some emergency drugs and for slow-release (depot) preparations.',
            'The best-known emergency example is [[epinephrine]] for anaphylaxis, given into the outer mid-thigh, where absorption is reliable.',
            'Absorption depends on blood flow. In shock, muscle blood flow falls and absorption becomes slow and unreliable, which is one reason the intravenous route is preferred in a collapsed patient for most drugs.',
          ],
        },
        {
          title: 'The sites',
          body: [
            'Deltoid (upper arm, see [[anat.muscles-of-shoulder-and-arm|muscles of the shoulder and arm]]): the thickest part of the muscle, a few finger-widths below the bony point of the shoulder. Small volumes only. Too high risks the shoulder joint and its bursa; too low or too far back risks the radial and axillary nerves.',
            'Vastus lateralis (outer middle third of the thigh, see [[anat.muscles-of-hip-and-thigh|muscles of the hip and thigh]]): large, free of major nerves and vessels, easy to reach. Preferred in infants and for self-injection.',
            'Ventrogluteal (side of the hip, over gluteus medius): a thick muscle away from large nerves and vessels; suited to larger or depot injections in adults.',
            'Dorsogluteal (upper outer buttock): the traditional site, now generally avoided because of the sciatic nerve and a thick, variable fat layer that leads to injection into fat.',
          ],
        },
        {
          title: 'Doing it safely',
          body: [
            'Check the patient, the drug, the dose, the route, allergies and the limb: avoid a limb with infection, injury, lymph swelling or wasted muscle ([[find.muscle-atrophy|muscle wasting]]).',
            'Choose a needle long enough to reach muscle through the fat layer for that patient and site. A needle that is too short delivers the drug into fat.',
            'Volume limits depend on the site and the patient and are set by local policy and the product information; large doses may be divided between sites.',
            'Drawing back on the plunger before injecting is no longer advised for vaccines; for other drugs, practice varies and local policy applies. A sideways skin pull before insertion (Z-track) helps seal irritant or depot drugs in the muscle.',
            'Dispose of the sharp at once and observe the patient as the drug requires.',
          ],
        },
        {
          title: 'What can go wrong',
          body: [
            'Pain and a small bruise are common. Persistent pain, numbness or weakness in a nerve territory suggests nerve injury and needs review.',
            'Bleeding into the muscle is a risk in people on anticoagulants or with bleeding disorders; the route is often avoided or modified for them according to local guidance.',
            'Infection or an abscess can follow poor technique. A hard, painful, swollen limb after injection needs assessment; injection drug use into muscle is also a route for wound [[cond.botulism|botulism]] and [[cond.tetanus|tetanus]].',
            'An injection is a small muscle injury: [[lab.creatine-kinase|creatine kinase]] can rise for a day or two afterwards, which matters when the test is being used to look for muscle disease.',
          ],
        },
      ],
      checks: [
        check(`${DIAG}.intramuscular-injection`, 1, 'Injection', 'recall', 1,
          'Why is the upper outer buttock (dorsogluteal site) now generally avoided for intramuscular injection?',
          [
            'The muscle there is too small to absorb drugs',
            'It is the most painful site',
            'Drugs are absorbed too quickly from it',
            'The sciatic nerve lies nearby and the thick fat layer often prevents the needle reaching muscle',
          ],
          3,
          'Sciatic nerve injury and unintended injection into fat are the two recognized problems of this site; the ventrogluteal site and the outer thigh avoid both.',
          ['proc.intramuscular-injection', 'anat.muscles-of-hip-and-thigh'], [OPENSTAX]),
        check(`${DIAG}.intramuscular-injection`, 2, 'Injection', 'interpretation', 2,
          'A patient has a creatine kinase about twice the upper reference limit the morning after two intramuscular injections. He has no muscle symptoms. What is the most sensible reading?',
          [
            'It proves a muscle disease',
            'The injections are a likely cause; repeat the test after a few days before drawing conclusions',
            'It shows a heart attack',
            'The laboratory has made an error',
          ],
          1,
          'Minor muscle injury from injections, needle electromyography or hard exercise can raise creatine kinase briefly. A result is interpreted with what happened to the muscle in the preceding days.',
          ['lab.creatine-kinase', 'proc.intramuscular-injection'], ['src.tietz']),
        check(`${DIAG}.intramuscular-injection`, 3, 'Injection', 'decision', 1,
          'Where is intramuscular epinephrine given for anaphylaxis in an adult?',
          [
            'The outer middle part of the thigh',
            'The upper outer buttock',
            'The abdomen',
            'The forearm',
          ],
          0,
          'The outer mid-thigh (vastus lateralis) is a large, well-perfused muscle that is quick to reach, even through clothing with an auto-injector, and gives reliable absorption.',
          ['epinephrine', 'proc.intramuscular-injection', 'anat.muscles-of-hip-and-thigh'], [OPENSTAX]),
      ],
      summary: [
        'Muscle absorbs drugs quickly and predictably unless the circulation has failed.',
        'Deltoid for small volumes, outer thigh and ventrogluteal for larger ones; each landmark is chosen to keep clear of a nerve, vessel or joint.',
        'Right needle length, right site, and awareness of bleeding risk, nerve symptoms and infection keep it safe.',
      ],
    },
  ],
};

// ─── Course 6: Muscle and the rest of the body ──────────────────────────────
const INTEGRATION: ModuleCourse = {
  id: INTEG,
  system: 'muscular',
  title: 'Muscle and the rest of the body',
  summary:
    'Skeletal muscle is the largest organ by mass, the main store of potassium, the main consumer of glucose after a meal and the main source of heat in exercise. This course follows muscle into the kidney, the blood electrolytes, breathing, the heart, temperature and metabolism, and through immobility and critical illness to recovery.',
  audience:
    'Learners who have completed the core muscle courses: senior students, nurses, paramedics and physicians who want to connect muscle disease with the other systems it affects.',
  level: 'advanced',
  prerequisites: ['muscular.course.foundations', 'muscular.course.emergencies'],
  sources: [OPENSTAX, RHABDO, KDIGO_AKI, HYPERK, ICUAW, HEAT, MH, SARCOPENIA, PRESSURE, KANDEL],
  review: 'draft',
  lessons: [
    // 1 ─ kidney
    {
      id: `${INTEG}.kidney`,
      title: 'Muscle and the kidney: myoglobin and acute kidney injury',
      objectives: [
        'Explain three ways in which myoglobin and muscle breakdown injure the kidney.',
        'Explain why creatinine depends on muscle mass as well as on kidney function.',
        'Describe how fluid and kidney replacement fit into the care of pigment-related kidney injury.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'A small protein the kidney cannot handle in bulk',
          body: [
            'Myoglobin is a small oxygen-binding protein inside muscle fibers. When muscle breaks down in [[cond.rhabdomyolysis|rhabdomyolysis]] or [[cond.crush-syndrome|crush syndrome]], it enters the blood and, being small, passes freely through the [[anat.glomerulus|glomerulus]] into the tubules ([[phys.glomerular-filtration|glomerular filtration]]).',
            'Hemoglobin, by contrast, is mostly carried bound to haptoglobin and is filtered only when that binding capacity is used up. This is why muscle breakdown so readily colors the urine ([[find.myoglobinuria|myoglobinuria]]).',
          ],
        },
        {
          title: 'Three routes to kidney injury',
          body: [
            'Too little blood flow: fluid pours into swollen muscle, so the circulation runs short of volume, and the kidney\'s own vessels constrict. This is the [[cond.prerenal-azotemia|prerenal]] part, and the part fluid treats best.',
            'Blocked tubules: in concentrated, acidic urine, myoglobin precipitates with tubular proteins to form pigment casts that obstruct the [[anat.proximal-tubule|proximal]] and distal tubules.',
            'Direct toxicity: the iron-containing heme in myoglobin generates oxidative injury inside tubular cells. Together these produce [[cond.acute-tubular-necrosis|acute tubular necrosis]] and [[cond.acute-kidney-injury|acute kidney injury]] (AKI), often with [[find.oliguria|falling urine output]].',
            'Uric acid and phosphate released from muscle add to the load on the tubules.',
          ],
        },
        {
          title: 'Creatinine is a muscle product',
          body: [
            '[[lab.creatinine|Creatinine]] comes from the steady breakdown of creatine in muscle. Its blood level reflects both how fast muscle makes it and how fast the kidney clears it, and the [[lab.egfr|estimated GFR]] equations assume an average muscle mass.',
            'In rhabdomyolysis, creatinine can rise faster than kidney injury alone explains, because damaged muscle releases extra creatine.',
            'In people with little muscle (older adults with [[cond.sarcopenia|sarcopenia]], people after long immobility or with [[cond.muscular-dystrophy|muscular dystrophy]]), a "normal" creatinine can hide reduced kidney function. Other markers, measured clearance or careful drug dosing review may be needed; local practice varies.',
          ],
        },
        {
          title: 'Protecting the kidney',
          body: [
            'Early [[proc.intravenous-fluid-therapy|intravenous]] [[drug.crystalloids|isotonic fluid]] restores the circulation and dilutes myoglobin in the tubules; teams follow the response with [[proc.fluid-balance-monitoring|fluid balance monitoring]] and stop or slow fluid if urine does not come or the lungs fill.',
            'Avoid further kidney insults where possible: review nephrotoxic medicines such as [[drug.nsaids|NSAIDs]] and intravenous contrast.',
            '[[proc.hemodialysis|Hemodialysis]] or [[proc.continuous-renal-replacement-therapy|continuous kidney replacement]] treats complications such as dangerous [[hyperkalemia|potassium]], acidosis or fluid overload; it does not remove much myoglobin with standard filters. Most survivors recover kidney function, though some do not fully.',
            'The kidney side of the story, including how tubules recover, is on the [[cond.acute-kidney-injury|acute kidney injury]] and [[cond.chronic-kidney-disease|chronic kidney disease]] pages.',
          ],
        },
      ],
      activity: {
        id: 'tool.rhabdo-ck-trends',
        prompt:
          'Compare the early-fluid and delayed-fluid scenarios. Watch the urine color and creatinine curves and explain which of the three routes to kidney injury the early fluid mainly addresses.',
      },
      checks: [
        check(`${INTEG}.kidney`, 1, 'Muscle and kidney', 'recall', 2,
          'Why does myoglobin appear in the urine so readily after muscle injury?',
          [
            'It is actively secreted by the distal tubule',
            'It is a small protein that is freely filtered by the glomerulus',
            'It is only released when the kidney is already damaged',
            'It binds to haptoglobin, which carries it into the urine',
          ],
          1,
          'Myoglobin is small enough to pass through the glomerular filter. Haptoglobin binds hemoglobin, not myoglobin, which is why hemoglobin reaches the urine only when haptoglobin is saturated.',
          ['find.myoglobinuria', 'phys.glomerular-filtration', 'cond.rhabdomyolysis'], [RHABDO, OPENSTAX]),
        check(`${INTEG}.kidney`, 2, 'Muscle and kidney', 'interpretation', 3,
          'An 84-year-old woman who weighs 42 kg and has marked muscle wasting has a creatinine at the bottom of the reference interval. What is the most important caution?',
          [
            'Her kidney function is certainly better than average',
            'Her creatinine proves she is dehydrated',
            'Her creatinine is low partly because she has little muscle, so it may overestimate her kidney function',
            'Creatinine cannot be measured reliably in older adults',
          ],
          2,
          'Creatinine production depends on muscle mass. With little muscle, a low creatinine can coexist with reduced filtration, so estimated GFR and drug dosing based on it may be misleading.',
          ['lab.creatinine', 'lab.egfr', 'cond.sarcopenia'], [SARCOPENIA, OPENSTAX]),
        check(`${INTEG}.kidney`, 3, 'Muscle and kidney', 'decision', 2,
          'A patient with rhabdomyolysis and acute kidney injury has a creatine kinase that is still very high. Potassium, acid–base status and fluid balance are under control. Is dialysis indicated to clear the creatine kinase?',
          [
            'No: kidney replacement is for complications such as high potassium, acidosis or fluid overload, not for the creatine kinase number',
            'Yes: dialysis is the main way to remove creatine kinase',
            'Yes: dialysis should start whenever creatine kinase is above five times the upper limit',
            'No: dialysis is never used in rhabdomyolysis',
          ],
          0,
          'Creatine kinase is a marker and does no harm itself. Dialysis is started for the complications of kidney injury, which can occur in rhabdomyolysis.',
          ['proc.hemodialysis', 'cond.acute-kidney-injury', 'lab.creatine-kinase'], [RHABDO, KDIGO_AKI]),
      ],
      summary: [
        'Myoglobin is freely filtered and injures the kidney through low blood flow, tubular casts and direct heme toxicity.',
        'Creatinine is made by muscle: it rises fast in rhabdomyolysis and can read falsely reassuring when muscle mass is low.',
        'Early isotonic fluid with close monitoring protects the kidney; dialysis treats complications, not the creatine kinase.',
      ],
    },
    // 2 ─ electrolytes
    {
      id: `${INTEG}.electrolytes`,
      title: 'Muscle and electrolytes: potassium, calcium and phosphate',
      objectives: [
        'Explain why skeletal muscle is the body\'s potassium reservoir and how potassium moves in and out of it.',
        'Explain why low calcium makes nerves and muscles irritable.',
        'Recognize the muscle effects of low phosphate and low magnesium.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Potassium: the muscle reservoir',
          body: [
            'Most of the body\'s potassium is inside cells, and most of that is in skeletal muscle. The sodium–potassium pump holds it there; the small amount in the blood is what the heart and nerves feel ([[phys.potassium-balance|potassium balance]]).',
            'Insulin and beta-agonists drive the pump and move potassium into muscle. This is why [[insulin-dextrose|insulin with dextrose]] and [[albuterol|albuterol]] lower blood potassium temporarily in [[hyperkalemia]], while removal from the body still has to follow.',
            'Hard exercise releases potassium from working muscle; muscle breakdown releases it in bulk ([[cond.rhabdomyolysis|rhabdomyolysis]], [[cond.crush-syndrome|crush syndrome]]).',
            'Denervated, burned, crushed or long-immobilized muscle grows extra acetylcholine receptors outside the junction. [[succinylcholine|Succinylcholine]] opens them all at once and can release enough potassium to stop the heart; anesthetists avoid it in these patients.',
          ],
        },
        {
          title: 'Potassium too low or too high',
          body: [
            '[[cond.hypokalemia|Low potassium]] makes the resting muscle membrane harder to excite: [[find.muscle-weakness|weakness]], [[find.muscle-cramps|cramps]], constipation from slowed gut smooth muscle, and in severe cases paralysis and rhabdomyolysis. [[cond.periodic-paralysis|Periodic paralysis]] is an inherited or thyroid-related form in which potassium shifts suddenly into muscle.',
            'High potassium first makes membranes more excitable and then inactivates them: weakness that can ascend, and dangerous changes on the ECG. The heart is the emergency; the muscle weakness is a warning.',
          ],
        },
        {
          title: 'Calcium and magnesium: the membrane stabilizers',
          body: [
            'Extracellular calcium raises the threshold at which nerve and muscle membranes fire. When [[lab.ionized-calcium|ionized calcium]] falls ([[cond.hypocalcemia|hypocalcemia]]), nerves fire spontaneously: tingling around the mouth and fingers, cramps and [[find.tetany|tetany]], and in severe cases laryngeal spasm or seizures.',
            'This is the opposite of what happens inside the muscle cell, where calcium released from the sarcoplasmic reticulum triggers contraction ([[phys.excitation-contraction-coupling|excitation–contraction coupling]]). The two roles are easy to confuse.',
            '[[cond.hypercalcemia|High calcium]] dampens excitability: fatigue, weakness and reduced reflexes.',
            'Low magnesium ([[cond.hypomagnesemia|hypomagnesemia]]) also causes cramps, tremor and tetany, and it makes low potassium and low calcium hard to correct until [[lab.magnesium|magnesium]] is replaced.',
          ],
        },
        {
          title: 'Phosphate: the energy currency',
          body: [
            'Muscle needs phosphate to make ATP and creatine phosphate ([[phys.muscle-metabolism|muscle energy metabolism]]).',
            'Severe [[cond.hypophosphatemia|low phosphate]], classically when feeding restarts after starvation (refeeding), can cause profound weakness, failure of the breathing muscles, poor heart contraction and rhabdomyolysis.',
            'Muscle breakdown does the opposite: phosphate leaks out, blood [[lab.phosphate|phosphate]] rises and binds calcium, which deepens early hypocalcemia.',
          ],
        },
      ],
      activity: {
        id: 'tool.rhabdo-ck-trends',
        prompt:
          'Run the crush-and-release scenario. Follow the potassium, calcium and phosphate curves after release and explain why calcium falls while phosphate rises.',
      },
      checks: [
        check(`${INTEG}.electrolytes`, 1, 'Electrolytes', 'recall', 2,
          'Why does insulin with dextrose lower blood potassium in hyperkalemia?',
          [
            'Insulin makes the kidney excrete potassium faster',
            'Dextrose binds potassium in the blood',
            'Insulin blocks potassium release from the heart',
            'Insulin stimulates the sodium–potassium pump, moving potassium into cells, mainly skeletal muscle',
          ],
          3,
          'The effect is a shift into cells, largely muscle, so it is temporary; potassium still has to be removed from the body. Dextrose is given to prevent low glucose.',
          ['insulin-dextrose', 'hyperkalemia', 'phys.potassium-balance'], [HYPERK, OPENSTAX]),
        check(`${INTEG}.electrolytes`, 2, 'Electrolytes', 'interpretation', 2,
          'After thyroid surgery a patient reports tingling around the mouth and has spasm of the hand when a blood pressure cuff is inflated. What best explains the muscle signs?',
          [
            'Low ionized calcium lowers the firing threshold of nerves, causing tetany',
            'High calcium inside the muscle cell causes sustained contraction',
            'High potassium makes the muscle membrane unexcitable',
            'Low phosphate prevents ATP production',
          ],
          0,
          'Extracellular calcium stabilizes nerve membranes; when it falls, nerves fire spontaneously. Damage to the parathyroid glands during thyroid surgery is a classic cause.',
          ['cond.hypocalcemia', 'find.tetany', 'lab.ionized-calcium'], [OPENSTAX]),
        check(`${INTEG}.electrolytes`, 3, 'Electrolytes', 'safety', 3,
          'A patient who has been bed-bound for three weeks after a spinal cord injury needs emergency intubation. Why is succinylcholine usually avoided?',
          [
            'It is too slow to act',
            'Immobilized and denervated muscle grows extra acetylcholine receptors, and succinylcholine can release a dangerous amount of potassium',
            'It causes low potassium and weakness',
            'It cannot be reversed by any means',
          ],
          1,
          'Receptors spread across the whole fiber surface after denervation, burns, crush or prolonged immobility. Depolarizing them all at once can raise potassium suddenly enough to cause cardiac arrest.',
          ['succinylcholine', 'hyperkalemia', 'rapid-sequence-intubation', 'cond.spinal-cord-injury'], [NMB, HYPERK]),
      ],
      summary: [
        'Skeletal muscle holds most of the body\'s potassium; insulin and beta-agonists push it in, exercise and injury let it out.',
        'Low calcium or magnesium makes nerves and muscle irritable (tetany); high calcium and low potassium make them sluggish.',
        'Phosphate fuels ATP: severe deficiency can cause respiratory muscle failure, while muscle breakdown floods the blood with it.',
      ],
    },
    // 3 ─ breathing
    {
      id: `${INTEG}.breathing`,
      title: 'Muscle and breathing: the diaphragm and ventilatory failure',
      objectives: [
        'Describe the muscles of breathing and coughing and their nerve supply.',
        'Recognize the bedside signs of failing respiratory muscles, and why oxygen saturation is a late sign.',
        'Explain how bulbar weakness adds aspiration to ventilatory failure.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'The breathing pump',
          body: [
            'The lungs do not move on their own. The [[anat.diaphragm|diaphragm]], supplied by the phrenic nerves from cervical roots 3 to 5, does most of the work of quiet breathing; the intercostal and neck [[anat.respiratory-muscles|accessory muscles]] join in when demand rises ([[phys.ventilation|ventilation]]).',
            'Breathing out is passive at rest. A cough needs a deep breath in, a closed larynx and a forceful squeeze by the abdominal muscles, so weakness of any of these makes secretions hard to clear.',
            'The upper airway is held open and protected by the [[find.bulbar-weakness|bulbar]] muscles of the tongue, palate and throat.',
          ],
        },
        {
          title: 'How the pump fails',
          body: [
            'Weak muscles produce small breaths. The patient breathes faster to compensate, but small breaths waste a larger share on [[phys.dead-space|dead space]], so carbon dioxide climbs: [[find.hypercapnia|hypercapnia]], [[find.respiratory-acidosis|respiratory acidosis]] and finally [[cond.hypercapnic-respiratory-failure|hypercapnic respiratory failure]].',
            'Causes span the whole motor pathway: [[cond.guillain-barre-syndrome|Guillain–Barré syndrome]] and [[cond.amyotrophic-lateral-sclerosis|motor neuron disease]] in the nerves, [[cond.myasthenic-crisis|myasthenic crisis]], [[cond.botulism|botulism]] and [[cond.organophosphate-poisoning|organophosphate poisoning]] at the junction, and [[cond.muscular-dystrophy|muscular dystrophy]], severe [[cond.hypophosphatemia|low phosphate]] and [[cond.icu-acquired-weakness|ICU-acquired weakness]] in the muscle.',
            'In slowly progressive disease, breathing fails first during sleep, when accessory muscle help is lost: morning headache, poor sleep and daytime sleepiness are early clues.',
          ],
        },
        {
          title: 'What to look for',
          body: [
            '[[find.respiratory-muscle-weakness|Respiratory muscle weakness]] shows as rapid shallow breathing, short sentences, a weak cough, breathlessness lying flat, and paradoxical breathing in which the abdomen moves inward as the chest rises because the diaphragm is not pulling down.',
            '[[proc.pulse-oximetry|Pulse oximetry]] can stay normal until late, especially on supplemental oxygen, because the problem is ventilation rather than gas exchange. Carbon dioxide measured by [[proc.capnography|capnography]] or a blood gas ([[lab.paco2|PaCO2]]) and serial [[proc.bedside-respiratory-muscle-testing|vital capacity and inspiratory force]] are more useful; the trend matters more than one value, and teams use locally agreed thresholds.',
            'Facial weakness can spoil the mouthpiece seal and give falsely low readings; record how the test was done.',
          ],
        },
        {
          title: 'Bulbar weakness and support',
          body: [
            'When bulbar muscles are weak, the patient cannot swallow saliva safely or protect the airway, adding [[cond.aspiration|aspiration]] to the failing pump. A wet voice, drooling and coughing on swallowing are warning signs; nothing by mouth until swallowing is assessed.',
            'Support ranges from [[cpap-niv|noninvasive ventilation]] (used in selected patients, less suitable when bulbar weakness or secretions are severe) to [[proc.endotracheal-intubation|intubation]] and [[proc.mechanical-ventilation|mechanical ventilation]]. Early, planned intubation is safer than a crash intubation at the point of exhaustion.',
            'In chronic neuromuscular disease, overnight noninvasive ventilation and assisted cough techniques can extend and improve life; these decisions are made with the patient in specialist care.',
          ],
        },
      ],
      activity: {
        id: 'tool.abg-trainer',
        prompt:
          'Work through a blood gas showing acute respiratory acidosis. Then explain why a patient with myasthenic crisis could have this gas while the pulse oximeter on supplemental oxygen reads normal.',
      },
      checks: [
        check(`${INTEG}.breathing`, 1, 'Breathing muscles', 'safety', 2,
          'A patient with Guillain–Barré syndrome on supplemental oxygen has an oxygen saturation of 97 %, is speaking in short phrases and has a falling vital capacity. What is the right reading?',
          [
            'Breathing is adequate because the saturation is normal',
            'The vital capacity readings are unreliable and can be ignored',
            'He is anxious, and reassurance is the main need',
            'Ventilatory failure is developing; saturation is a late sign, and carbon dioxide and the vital capacity trend need urgent escalation',
          ],
          3,
          'Weak muscles cause hypoventilation, which raises carbon dioxide well before oxygen saturation falls, especially when extra oxygen is given. Falling vital capacity and short phrases are earlier warnings.',
          ['find.respiratory-muscle-weakness', 'proc.bedside-respiratory-muscle-testing', 'cond.guillain-barre-syndrome'], [KANDEL, 'src.gbs-2019']),
        check(`${INTEG}.breathing`, 2, 'Breathing muscles', 'recall', 1,
          'Which nerve roots supply the diaphragm through the phrenic nerves?',
          [
            'Thoracic 1 to 3',
            'Cervical 3 to 5',
            'Cervical 7 to thoracic 1',
            'Lumbar 1 to 3',
          ],
          1,
          'The phrenic nerves arise from cervical roots 3, 4 and 5, which is why a high cervical spinal cord injury can stop diaphragmatic breathing.',
          ['anat.diaphragm', 'anat.respiratory-muscles', 'cond.spinal-cord-injury'], [OPENSTAX]),
        check(`${INTEG}.breathing`, 3, 'Breathing muscles', 'interpretation', 2,
          'Lying flat, a patient\'s abdomen moves inward each time the chest rises. What does this suggest?',
          [
            'Diaphragm weakness: the diaphragm is drawn upward instead of pulling down',
            'Normal breathing in a relaxed patient',
            'Upper airway obstruction from the tongue only',
            'Increased lung compliance',
          ],
          0,
          'A working diaphragm descends and pushes the abdomen out. When it is weak, the negative pressure created by the chest wall muscles sucks it upward, and the abdomen moves in: paradoxical breathing.',
          ['anat.diaphragm', 'find.respiratory-muscle-weakness'], [OPENSTAX]),
      ],
      summary: [
        'The diaphragm (cervical roots 3 to 5) is the main breathing muscle; coughing needs inspiratory, laryngeal and abdominal muscles together.',
        'Weak breathing muscles cause hypoventilation and rising carbon dioxide; oxygen saturation is a late, misleading sign.',
        'Bulbar weakness adds aspiration; serial measurements and early, planned ventilatory support are safer than waiting for exhaustion.',
      ],
    },
    // 4 ─ heart
    {
      id: `${INTEG}.heart`,
      title: 'Muscle and the heart: what cardiac and skeletal muscle share',
      objectives: [
        'Compare the structure and control of cardiac and skeletal muscle.',
        'Name muscle diseases that also affect the heart, and why they need heart checks.',
        'Explain why creatine kinase and troponin results must be read with skeletal muscle in mind.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'The same engine',
          body: [
            'Cardiac and skeletal muscle are both striated: their fibers contain [[anat.sarcomere|sarcomeres]] in which myosin pulls on actin ([[phys.cross-bridge-cycle|cross-bridge cycle]]), switched on when calcium binds troponin and moves tropomyosin aside ([[phys.excitation-contraction-coupling|excitation–contraction coupling]]).',
            'Both use creatine phosphate as an energy buffer and contain creatine kinase and myoglobin. Many genes for structural and contractile proteins are shared, so a single faulty gene can weaken both.',
          ],
        },
        {
          title: 'Different control',
          body: [
            'Skeletal muscle contracts only when a motor nerve tells it to, at the [[anat.neuromuscular-junction|neuromuscular junction]]. The [[myocardium|myocardium]] starts its own beat in the [[sa-node|sinus node]], and the impulse spreads cell to cell through gap junctions in the intercalated discs, so the heart works as one unit ([[anat.smooth-and-cardiac-muscle|smooth and cardiac muscle compared]]).',
            'Cardiac muscle has a long refractory period, so it cannot be held in a sustained (tetanic) contraction and the heart can refill between beats. Skeletal muscle grades force by recruiting motor units and summing twitches ([[phys.motor-unit-recruitment|motor unit recruitment]]).',
            'Cardiac contraction depends more on calcium entering from outside the cell to trigger release from the sarcoplasmic reticulum; skeletal muscle couples the voltage sensor mechanically to its release channel. Adult cardiac muscle has very little ability to regenerate; skeletal muscle has satellite cells for repair ([[phys.muscle-repair|muscle repair]]).',
          ],
        },
        {
          title: 'Diseases that reach both',
          body: [
            '[[cond.muscular-dystrophy|Duchenne and Becker muscular dystrophy]]: the missing or faulty dystrophin also weakens heart muscle, causing [[dilated-cardiomyopathy|dilated cardiomyopathy]], sometimes before the limbs are badly affected in Becker. Regular heart assessment is part of standard care.',
            '[[cond.myotonic-dystrophy|Myotonic dystrophy]]: disease of the conduction system can cause [[third-degree-av-block|complete heart block]] and sudden death, so ECG surveillance and a low threshold for cardiology review matter even when the patient feels well.',
            '[[cond.inflammatory-myopathy|Inflammatory myopathies]] can involve the heart as myocarditis. Some inherited and [[cond.metabolic-myopathy|metabolic myopathies]] cause thickened heart muscle that can resemble [[hcm|hypertrophic cardiomyopathy]].',
            'Electrolytes link the two: the potassium released from damaged skeletal muscle acts on the heart ([[hyperkalemia]]).',
          ],
        },
        {
          title: 'Reading the blood tests',
          body: [
            '[[lab.creatine-kinase|Creatine kinase]] comes overwhelmingly from skeletal muscle. The CK-MB fraction was once used for heart injury, but it is also present in skeletal muscle, especially regenerating muscle, so it can mislead.',
            'Cardiac [[lab.troponin|troponin]] I and T are heart-specific forms and are the preferred markers of myocardial injury. Even so, some troponin T assays can read raised in chronic skeletal muscle disease; when a result does not fit the clinical picture, discuss it with the laboratory or cardiology.',
            'Statins such as [[atorvastatin|atorvastatin]] protect the heart but can cause muscle symptoms ([[cond.drug-induced-myopathy|drug-induced myopathy]]): weigh the benefit before stopping them, and review rather than simply stop.',
          ],
        },
      ],
      activity: {
        id: 'tool.heart-3d',
        prompt:
          'Find the myocardium, the papillary muscles and the sinus node. For each, name the matching skeletal-muscle feature from this lesson and one way they differ.',
      },
      checks: [
        check(`${INTEG}.heart`, 1, 'Cardiac and skeletal muscle', 'recall', 2,
          'Why cannot cardiac muscle be held in a sustained (tetanic) contraction the way skeletal muscle can?',
          [
            'It has no troponin',
            'It has no sarcoplasmic reticulum',
            'Its long refractory period prevents a new contraction before the last one has largely relaxed',
            'It is not striated',
          ],
          2,
          'The cardiac action potential has a long plateau and refractory period, which lets the heart refill between beats. Both muscle types are striated and use troponin and calcium.',
          ['anat.smooth-and-cardiac-muscle', 'myocardium', 'phys.excitation-contraction-coupling'], [OPENSTAX]),
        check(`${INTEG}.heart`, 2, 'Cardiac and skeletal muscle', 'safety', 2,
          'A 35-year-old with myotonic dystrophy feels well. Which heart check is most important to keep up?',
          [
            'Regular ECG surveillance for conduction disease, with referral for new block or symptoms',
            'None: myotonic dystrophy affects only skeletal muscle',
            'Yearly creatine kinase measurement',
            'Blood pressure only',
          ],
          0,
          'Myotonic dystrophy affects the conduction system and can cause complete heart block and sudden death, sometimes without warning symptoms.',
          ['cond.myotonic-dystrophy', 'third-degree-av-block'], [OPENSTAX]),
        check(`${INTEG}.heart`, 3, 'Cardiac and skeletal muscle', 'interpretation', 3,
          'A man with severe exertional rhabdomyolysis and no chest pain has a raised CK-MB and a normal cardiac troponin I. What is the best interpretation?',
          [
            'He has had a heart attack',
            'He has myocarditis',
            'The troponin I is falsely normal',
            'CK-MB is also present in skeletal muscle; a normal troponin I does not support heart injury',
          ],
          3,
          'CK-MB is not specific to the heart and rises with large skeletal muscle injury. Cardiac troponin I is the heart-specific marker; the whole clinical picture and an ECG are still considered.',
          ['lab.creatine-kinase', 'lab.troponin', 'cond.rhabdomyolysis'], ['src.udmi-2018', RHABDO]),
      ],
      summary: [
        'Cardiac and skeletal muscle share sarcomeres, troponin-controlled contraction and many genes.',
        'They differ in control: skeletal muscle obeys its nerve; the heart paces itself, works as one unit and cannot be tetanized.',
        'Dystrophies and myotonic dystrophy reach the heart; read CK-MB and troponin results with skeletal muscle in mind.',
      ],
    },
    // 5 ─ heat and metabolism
    {
      id: `${INTEG}.heat-and-metabolism`,
      title: 'Muscle, heat and metabolism',
      objectives: [
        'Explain how muscle produces heat and how the body gets rid of it.',
        'Distinguish heat illness from the drug-triggered hyperthermic syndromes by mechanism.',
        'Describe the role of muscle in glucose control and in the thyroid disorders.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Muscle as a furnace',
          body: [
            'Only a fraction of the energy muscle uses becomes movement; the rest is released as heat. In hard exercise, working muscle produces most of the body\'s heat, and the skin and sweat glands must dump it ([[phys.thermoregulation|thermoregulation]], [[phys.sweating|sweating]]).',
            'Shivering uses this deliberately: rapid involuntary contractions that generate heat in the cold. In [[cond.hypothermia|hypothermia]] shivering eventually stops, and heat production falls with it.',
            'When heat production outruns heat loss, as in exertion in hot humid weather, core temperature climbs to [[cond.heat-illness|heat illness]] and heat stroke. Exertional heat stroke and exertional [[cond.rhabdomyolysis|rhabdomyolysis]] often occur together; rapid cooling treats both.',
          ],
        },
        {
          title: 'Muscle that cannot switch off',
          body: [
            'In [[cond.malignant-hyperthermia|malignant hyperthermia]], a genetic fault in the muscle calcium-release channel lets volatile anesthetics and [[succinylcholine|succinylcholine]] release calcium uncontrollably. Muscle contracts and burns fuel nonstop: rising carbon dioxide, rigidity, fast heart rate, then fever, acidosis and high potassium. [[drug.dantrolene|Dantrolene]] works by blocking that release inside the muscle.',
            '[[cond.neuroleptic-malignant-syndrome|Neuroleptic malignant syndrome]] starts in the brain: dopamine blockade by [[drug.antipsychotics|antipsychotics]] leads to rigidity and disturbed temperature control over days. The muscle generates the heat, but the trigger is central.',
            'In both, ordinary antipyretics do little, because the heat comes from muscle, not from a reset thermostat; cooling and stopping the trigger come first.',
          ],
        },
        {
          title: 'Muscle and glucose',
          body: [
            'Skeletal muscle is the largest site of glucose uptake after a meal, under the control of insulin ([[phys.insulin-action|insulin action]], [[phys.glucose-homeostasis|glucose homeostasis]]). Working muscle also takes up glucose without insulin.',
            'This is why exercise lowers blood glucose and improves insulin sensitivity in [[cond.type-2-diabetes|type 2 diabetes]], and why people treated with insulin can develop [[find.hypoglycemia-symptoms|hypoglycemia]] during or hours after exercise. Low muscle mass ([[cond.sarcopenia|sarcopenia]]) is linked with insulin resistance.',
            'Hard anaerobic work produces lactate ([[lab.lactate|lactate]]), which the liver turns back into glucose. A raised lactate after a seizure or extreme exertion often clears quickly; a persistent one needs another explanation ([[phys.muscle-metabolism|muscle energy metabolism]]).',
          ],
        },
        {
          title: 'Thyroid and muscle',
          body: [
            'Thyroid hormone sets the metabolic rate of muscle ([[phys.thyroid-hormone-physiology|thyroid hormone physiology]]).',
            'Too much ([[cond.hyperthyroidism|hyperthyroidism]]) causes heat intolerance, tremor, muscle wasting and [[find.proximal-weakness|proximal weakness]]; in some people it triggers [[cond.periodic-paralysis|periodic paralysis]], and [[cond.thyroid-storm|thyroid storm]] can mimic the hyperthermic syndromes.',
            'Too little ([[cond.hypothyroidism|hypothyroidism]]) causes cold intolerance, stiffness, cramps, slow-relaxing reflexes and often a raised [[lab.creatine-kinase|creatine kinase]]. Checking thyroid function ([[lab.tsh|TSH]]) is routine in unexplained myopathy or a high creatine kinase.',
          ],
        },
      ],
      checks: [
        check(`${INTEG}.heat-and-metabolism`, 1, 'Heat and metabolism', 'interpretation', 2,
          'Why does acetaminophen do little for the high temperature of malignant hyperthermia?',
          [
            'The patient is already anesthetized',
            'The heat comes from uncontrolled muscle metabolism, not from a raised hypothalamic set point',
            'Acetaminophen is broken down too quickly during surgery',
            'Acetaminophen makes calcium release worse',
          ],
          1,
          'Antipyretics lower the set point raised by fever. In malignant hyperthermia the set point is normal and muscle is producing excess heat, so the treatment is stopping the trigger, dantrolene and active cooling.',
          ['cond.malignant-hyperthermia', 'phys.thermoregulation', 'drug.dantrolene'], [MH]),
        check(`${INTEG}.heat-and-metabolism`, 2, 'Heat and metabolism', 'safety', 2,
          'A man with type 1 diabetes plans a long hike. Which effect of muscle activity puts him at risk?',
          [
            'Exercise makes muscle resistant to insulin for a day',
            'Exercise stops the liver releasing glucose permanently',
            'Working muscle takes up glucose even without insulin, so glucose can fall during and for hours after exercise',
            'Exercise raises blood glucose dangerously in everyone with diabetes',
          ],
          2,
          'Contraction moves glucose transporters to the muscle surface independently of insulin and increases insulin sensitivity afterwards, so hypoglycemia can occur during or well after exercise. Plans are made with the diabetes team.',
          ['phys.insulin-action', 'find.hypoglycemia-symptoms', 'cond.type-1-diabetes'], ['src.ada-standards', OPENSTAX]),
        check(`${INTEG}.heat-and-metabolism`, 3, 'Heat and metabolism', 'decision', 1,
          'An adult has muscle aches, cramps, feels the cold and has a moderately raised creatine kinase. Which blood test belongs in the first assessment?',
          [
            'Thyroid function (TSH)',
            'Troponin only',
            'Blood culture',
            'Lipase',
          ],
          0,
          'Hypothyroidism is a common, treatable cause of myopathy with a raised creatine kinase, and it is routinely checked in unexplained muscle symptoms.',
          ['cond.hypothyroidism', 'lab.tsh', 'lab.creatine-kinase'], ['src.hypothyroidism-ata-2014']),
      ],
      summary: [
        'Most of the energy muscle uses becomes heat; exertion in the heat, shivering and the hyperthermic syndromes all follow from it.',
        'Malignant hyperthermia starts in the muscle, neuroleptic malignant syndrome in the brain; neither responds to antipyretics.',
        'Muscle is the main destination of glucose and is tuned by thyroid hormone: exercise, diabetes and thyroid disease all show in muscle.',
      ],
    },
    // 6 ─ immobility and recovery
    {
      id: `${INTEG}.immobility-and-recovery`,
      title: 'Immobility, critical illness and recovery',
      objectives: [
        'Explain why muscle wastes quickly with bed rest and critical illness.',
        'Describe ICU-acquired weakness and how it is recognized.',
        'Link immobility to pressure injury, bone loss and falls, and outline how recovery is supported.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Use it or lose it',
          body: [
            'Muscle is constantly built and broken down. Without load, breakdown wins: strength and bulk fall within days of bed rest, fastest in the antigravity muscles of the legs and back ([[phys.muscle-hypertrophy-and-atrophy|hypertrophy and atrophy]], [[find.muscle-atrophy|muscle wasting]]).',
            'Illness speeds this up. Inflammation, stress hormones and low intake turn muscle protein into fuel and amino acids for the liver and immune system, so a long acute illness can strip a large share of muscle.',
            'Older adults start with less reserve. Hospital stays can tip [[cond.sarcopenia|sarcopenia]] into dependence, falls and fractures such as [[cond.hip-fracture|hip fracture]]; unloaded bone loses mineral too ([[phys.mechanical-loading|mechanical loading]], [[cond.osteoporosis|osteoporosis]]).',
          ],
        },
        {
          title: 'ICU-acquired weakness',
          body: [
            '[[cond.icu-acquired-weakness|ICU-acquired weakness]] is symmetric, mostly limb and breathing-muscle weakness that develops during critical illness with no other cause. It includes critical illness myopathy and polyneuropathy, which often coexist and can be told apart with [[proc.electromyography|electrical studies]].',
            'Risk rises with sepsis, multiple organ failure, prolonged [[proc.mechanical-ventilation|mechanical ventilation]], immobility and high blood glucose; the roles of corticosteroids and neuromuscular blockers are debated.',
            'At the bedside it is recognized by [[proc.manual-muscle-testing|strength testing]] in an awake, cooperative patient; a summed MRC score is commonly used. Weak breathing muscles, including a diaphragm weakened by the ventilator itself, slow weaning.',
            'Swallowing muscles weaken too: after extubation, check swallowing before eating and drinking to reduce [[cond.aspiration|aspiration]].',
          ],
        },
        {
          title: 'Pressure on muscle',
          body: [
            'A person who cannot move, or who lies on the floor after a fall, compresses muscle between bone and the surface. Muscle is more sensitive to pressure than skin, so damage can begin deep and appear at the skin only later ([[cond.pressure-injury|pressure injury]]).',
            'A long lie can also cause [[cond.rhabdomyolysis|rhabdomyolysis]] and even [[cond.compartment-syndrome|compartment syndrome]]; check creatine kinase, kidney function and potassium in anyone found down for hours.',
            'Prevention means regular repositioning, [[dev.pressure-redistribution-surfaces|pressure-redistributing surfaces]], skin checks and nutrition ([[proc.pressure-injury-prevention|pressure injury prevention]]).',
          ],
        },
        {
          title: 'Getting back up',
          body: [
            'Early mobilization, from sitting up in bed to standing and walking as safety allows, is part of modern intensive care; teams adapt it to each patient\'s stability.',
            '[[proc.physical-therapy|Physical therapy]] builds strength progressively, with [[dev.mobility-aids|mobility aids]] and [[proc.gait-assessment|gait assessment]] guiding safe walking. Adequate protein and energy support rebuilding.',
            'Recovery can take months. Many survivors of critical illness have lasting weakness, fatigue and low mood; follow-up and rehabilitation after discharge matter as much as the hospital stay.',
          ],
        },
      ],
      activity: {
        id: 'tool.muscle-action-explorer',
        prompt:
          'Pick hip extension, knee extension and ankle plantarflexion: the movements of rising from a chair and walking. Note the prime movers; these antigravity muscles waste fastest with bed rest and are the focus of early rehabilitation.',
      },
      checks: [
        check(`${INTEG}.immobility-and-recovery`, 1, 'Immobility', 'recall', 1,
          'Which muscles tend to lose strength fastest during bed rest?',
          [
            'The muscles of the hand',
            'The muscles of the face',
            'The external eye muscles',
            'The antigravity muscles of the legs and back',
          ],
          3,
          'Muscles that normally work against gravity all day lose the most load when lying down and waste fastest, which is why standing and walking are early rehabilitation goals.',
          ['phys.muscle-hypertrophy-and-atrophy', 'find.muscle-atrophy', 'anat.muscles-of-hip-and-thigh'], [OPENSTAX]),
        check(`${INTEG}.immobility-and-recovery`, 2, 'Immobility', 'interpretation', 2,
          'After 12 days of ventilation for septic shock, a patient is awake and follows commands but has symmetric weakness of all limbs with preserved facial movement. What is the most likely explanation?',
          [
            'ICU-acquired weakness',
            'A new stroke',
            'Myasthenia gravis',
            'Normal tiredness after sedation',
          ],
          0,
          'Symmetric limb weakness that develops during critical illness, with face usually spared, fits ICU-acquired weakness. Asymmetric weakness or new facial weakness would point elsewhere and needs assessment.',
          ['cond.icu-acquired-weakness', 'proc.manual-muscle-testing'], [ICUAW]),
        check(`${INTEG}.immobility-and-recovery`, 3, 'Immobility', 'safety', 2,
          'An older woman is found on the floor having lain there overnight. Her skin looks intact. Why are blood tests for muscle injury still needed?',
          [
            'Intact skin rules out all pressure damage',
            'Muscle is more sensitive to pressure than skin, and a long lie can cause rhabdomyolysis with high potassium and kidney injury',
            'Blood tests are only needed if she has a fracture',
            'Creatine kinase measures her bone density',
          ],
          1,
          'Pressure injury can start deep in muscle before the skin changes, and compressed muscle can break down. Creatine kinase, potassium and kidney function are checked in anyone found after a long lie.',
          ['cond.pressure-injury', 'cond.rhabdomyolysis', 'lab.creatine-kinase'], [PRESSURE, RHABDO]),
      ],
      summary: [
        'Unloaded and inflamed muscle wastes within days; the antigravity muscles go first and older adults have least reserve.',
        'ICU-acquired weakness is symmetric limb and breathing-muscle weakness of critical illness; check swallowing after extubation.',
        'Long lies injure muscle before skin; early mobilization, rehabilitation and follow-up drive recovery over months.',
      ],
    },
  ],
};

export const PART: ModuleCourse[] = [EMERGENCIES, DIAGNOSTICS, INTEGRATION];

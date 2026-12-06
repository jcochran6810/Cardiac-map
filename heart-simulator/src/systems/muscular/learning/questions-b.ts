import type { Question } from '@/platform/learning/types';

/**
 * Muscular question bank, part B: injuries, muscle breakdown and pressure, neuromuscular junction disease,
 * myopathies, hyperthermic and pain syndromes, examination, tests, treatment and drugs. Every keyed answer rests on
 * the canonical page(s) in `refs` (draft: awaiting clinical review). Patients are synthetic; no doses are given.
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
): Question => ({ id: `muscular.q.${slug}`, topic, type, stem, options, answer, explanation, refs, difficulty, sources });

const INJURY = 'Muscle and tendon injury';
const BREAKDOWN = 'Muscle breakdown and pressure';
const NMJ = 'Neuromuscular junction disorders';
const MYOPATHY = 'Myopathies';
const SYNDROMES = 'Hyperthermic and pain syndromes';
const EXAM = 'Examination';
const TESTS = 'Tests';
const TREATMENT = 'Treatment and equipment';
const DRUGS = 'Drugs';

const OPENSTAX = 'src.openstax-ap2e';
const KANDEL = 'src.kandel-neural-science';
const ATLS = 'src.atls-10';
const RHABDO = 'src.rhabdo-2009';
const MG = 'src.myasthenia-2020';
const MH = 'src.malignant-hyperthermia-2020';
const NMB = 'src.nmb-asa-2023';
const BOTULISM = 'src.botulism-cdc-2021';
const DMD = 'src.dmd-care-2018';
const MYOSITIS = 'src.myositis-criteria-2017';
const STATIN = 'src.statin-muscle-eas-2015';
const ICUAW = 'src.icu-weakness-ats-2014';
const SARCOPENIA = 'src.sarcopenia-ewgsop2-2019';
const FIBRO = 'src.fibromyalgia-eular-2017';
const PMR = 'src.pmr-2015';
const LBP = 'src.low-back-pain-acp-2017';

export const PART: Question[] = [
  // ─── Muscle and tendon injury (5) ─────────────────────────────────────────
  q(
    'where-a-strain-usually-tears', INJURY, 'recall', 1,
    'A sprinter feels a sudden sharp pain at the back of the thigh. Where do muscle strains most often occur?',
    ['In the middle of the tendon', 'At the junction between muscle and tendon', 'In the bone under the muscle', 'In the skin over the muscle'],
    1,
    'Strains usually happen at the muscle–tendon junction while the muscle is contracting as it lengthens ([[phys.contraction-types|eccentric contraction]]); muscles that cross two joints, such as the hamstrings, are most at risk.',
    ['cond.muscle-strain', 'phys.contraction-types', 'anat.muscles-of-hip-and-thigh'], [OPENSTAX],
  ),
  q(
    'soreness-two-days-after-exercise', INJURY, 'interpretation', 1,
    'Two days after a first downhill hike, an adult has stiff, tender thighs that ease with gentle walking. The urine is a normal color and strength is intact. What is the most likely cause?',
    ['Rhabdomyolysis', 'A complete muscle tear', 'Delayed-onset muscle soreness', 'Deep vein thrombosis'],
    2,
    'Soreness that peaks one to three days after unaccustomed eccentric exercise and settles within days is [[cond.delayed-onset-muscle-soreness|delayed-onset muscle soreness]]. Dark urine, marked swelling or weakness would raise concern for [[cond.rhabdomyolysis|rhabdomyolysis]].',
    ['cond.delayed-onset-muscle-soreness', 'find.myalgia', 'cond.rhabdomyolysis'], [OPENSTAX],
  ),
  q(
    'calf-squeeze-and-no-foot-movement', INJURY, 'interpretation', 2,
    'A player felt a “pop” at the back of the ankle while pushing off. With the patient lying face down, squeezing the calf does not move the foot. What does this indicate?',
    ['A calf muscle cramp', 'An ankle sprain', 'A fracture of the heel bone', 'A complete rupture of the Achilles tendon'],
    3,
    'Squeezing the calf normally pulls on the Achilles tendon and points the foot; no movement means the tendon is no longer continuous ([[cond.tendon-rupture|tendon rupture]]). Some ability to point the foot can remain through other muscles, which is why the injury is missed.',
    ['cond.tendon-rupture', 'anat.muscles-of-leg-and-foot', 'anat.tendons'], [OPENSTAX],
  ),
  q(
    'what-tendinopathy-is', INJURY, 'recall', 2,
    'Which description best fits long-standing tendinopathy, such as pain at the Achilles tendon in a runner?',
    ['A sudden complete tear of the tendon', 'A bacterial infection of the tendon sheath', 'A failed healing response to repeated load, with disordered tendon tissue', 'A disease of the muscle fibers that attach to the tendon'],
    2,
    'Chronic tendinopathy is mainly a failed repair response to repeated loading, more than a classic inflammation, which is why treatment centers on adjusting load and graded strengthening ([[proc.physical-therapy|physical therapy]]).',
    ['cond.tendinopathy', 'anat.tendons', 'proc.physical-therapy'], [OPENSTAX],
  ),
  q(
    'back-strain-red-flags', INJURY, 'safety', 2,
    'An adult has low back pain after lifting. Which added finding means this should not be managed as a simple back strain?',
    ['Pain that is worse on bending', 'New difficulty passing urine with numbness between the legs', 'Tender muscles beside the spine', 'Pain that eased a little with walking'],
    1,
    'Urinary retention with numbness in the saddle area suggests [[cond.cauda-equina-syndrome|cauda equina syndrome]], which needs emergency assessment. Most [[cond.low-back-strain|mechanical low back strain]] improves with time and staying active.',
    ['cond.low-back-strain', 'cond.cauda-equina-syndrome', 'anat.muscles-of-back-and-trunk'], [LBP],
  ),

  // ─── Muscle breakdown and pressure (5) ────────────────────────────────────
  q(
    'most-sensitive-test-for-muscle-breakdown', BREAKDOWN, 'recall', 1,
    'Which blood test is the most sensitive marker of skeletal muscle breakdown in suspected rhabdomyolysis?',
    ['Troponin', 'Creatine kinase', 'Lactate', 'Alkaline phosphatase'],
    1,
    '[[lab.creatine-kinase|Creatine kinase]] leaks from damaged muscle fibers and rises to many times the upper reference limit in [[cond.rhabdomyolysis|rhabdomyolysis]]. The level reflects the amount of muscle injured; kidney function and potassium show the danger to the patient.',
    ['cond.rhabdomyolysis', 'lab.creatine-kinase', 'tool.rhabdo-ck-trends'], [RHABDO],
  ),
  q(
    'early-killer-in-rhabdomyolysis', BREAKDOWN, 'safety', 2,
    'In the first hours of severe rhabdomyolysis, which complication is most likely to cause sudden death?',
    ['Low blood sugar', 'Anemia', 'A high blood potassium causing a dangerous heart rhythm', 'A high blood sodium'],
    2,
    'Dying muscle cells release potassium, and failing kidneys cannot clear it; [[hyperkalemia]] can cause fatal arrhythmias, so the [[lab.potassium|potassium]] and a 12-lead ECG are checked early and repeated. [[cond.acute-kidney-injury|Acute kidney injury]] follows over hours to days.',
    ['cond.rhabdomyolysis', 'hyperkalemia', 'lab.potassium', 'cond.acute-kidney-injury'], [RHABDO],
  ),
  q(
    'mainstay-of-early-rhabdomyolysis-care', BREAKDOWN, 'decision', 2,
    'What is the mainstay of early hospital treatment to protect the kidneys in rhabdomyolysis?',
    ['Restricting fluids until the urine clears', 'Early, generous intravenous fluid with close monitoring', 'Immediate dialysis for every patient', 'Antibiotics'],
    1,
    'Early intravenous fluid restores circulating volume lost into the injured muscle and keeps urine flowing, which lowers the risk of myoglobin injuring the kidney. Amounts and targets are set by local protocol and the patient’s heart and kidney function; dialysis is for specific complications.',
    ['cond.rhabdomyolysis', 'cond.acute-kidney-injury', 'find.myoglobinuria', 'tool.rhabdo-ck-trends'], [RHABDO],
  ),
  q(
    'danger-at-the-moment-of-release', BREAKDOWN, 'safety', 2,
    'A worker’s thigh has been trapped under a heavy beam for five hours. He is awake and stable. Why is the moment of release dangerous?',
    ['The limb will immediately become infected', 'Potassium, acid and myoglobin from the crushed muscle return to the circulation, and fluid moves into the limb', 'The trapped muscle suddenly uses up the body’s oxygen', 'Release causes the blood sugar to fall'],
    1,
    'Reperfusion washes the contents of dead muscle into the blood and lets plasma leak into the limb, so collapse from [[hyperkalemia]] and low circulating volume can follow release ([[cond.crush-syndrome|crush syndrome]]). This is why intravenous access, fluids and monitoring are arranged before the limb is freed where possible.',
    ['cond.crush-syndrome', 'proc.entrapped-limb-care', 'hyperkalemia'], [ATLS, RHABDO],
  ),
  q(
    'first-action-for-pain-under-a-cast', BREAKDOWN, 'decision', 2,
    'A patient in a new forearm cast has severe, increasing pain that is worse when the fingers are straightened. Which first actions fit suspected compartment syndrome?',
    ['Raise the arm high above the heart and review in the morning', 'Give more pain relief and apply ice over the cast', 'Wait until the pulse at the wrist is lost before calling', 'Split the cast and padding down to skin, keep the limb at heart level and call the surgical team urgently'],
    3,
    'Releasing every constricting layer lowers the pressure at once, and heart level preserves blood flow into the limb; high elevation lowers perfusion pressure. Loss of the pulse is a late sign, and the definitive treatment is [[proc.fasciotomy|fasciotomy]].',
    ['cond.compartment-syndrome', 'find.pain-on-passive-stretch', 'proc.fasciotomy'], [ATLS],
  ),

  // ─── Neuromuscular junction disorders (6) ─────────────────────────────────
  q(
    'target-of-antibodies-in-myasthenia', NMJ, 'recall', 1,
    'In most patients with generalized myasthenia gravis, antibodies are directed against which structure?',
    ['Voltage-gated calcium channels on the nerve terminal', 'Acetylcholinesterase in the cleft', 'Acetylcholine receptors on the muscle side of the junction', 'Myosin in the thick filament'],
    2,
    'Antibodies reduce the number of working acetylcholine receptors on the end plate, so repeated nerve impulses produce a shrinking response ([[find.fatigable-weakness|fatigable weakness]]). Antibodies to the calcium channels of the nerve terminal cause [[cond.lambert-eaton-syndrome|Lambert–Eaton syndrome]].',
    ['cond.myasthenia-gravis', 'anat.neuromuscular-junction', 'tool.neuromuscular-junction-lab'], [MG],
  ),
  q(
    'what-to-follow-in-myasthenic-crisis', NMJ, 'decision', 2,
    'A patient with myasthenia gravis and a chest infection has a weak voice, a weak cough and shallow breathing. Which approach best guides the decision about ventilatory support?',
    ['Wait for the oxygen saturation to fall', 'Repeat bedside breathing measurements and clinical signs, and act on a falling trend', 'Rely on a single normal blood gas', 'Wait until the patient asks for help'],
    1,
    'In [[cond.myasthenic-crisis|myasthenic crisis]] the breathing muscles can fail quickly; serial vital capacity and inspiratory force, with bulbar function and the work of breathing, show the trend before the gases change. Support is started early, in a monitored setting, by a team able to secure the airway.',
    ['cond.myasthenic-crisis', 'proc.bedside-respiratory-muscle-testing', 'find.respiratory-muscle-weakness'], [MG],
  ),
  q(
    'strength-that-improves-briefly-with-effort', NMJ, 'interpretation', 3,
    'A long-term smoker has weakness of the thighs, a dry mouth and reduced reflexes. Reflexes and strength improve for a short time straight after a brief maximal effort. Which diagnosis fits best?',
    ['Lambert–Eaton myasthenic syndrome', 'Myasthenia gravis', 'Polymyalgia rheumatica', 'Duchenne muscular dystrophy'],
    0,
    'In [[cond.lambert-eaton-syndrome|Lambert–Eaton syndrome]] too little acetylcholine is released; brief effort lets calcium build up in the nerve terminal and release improves for a moment. It is often linked to [[cond.lung-cancer|small-cell lung cancer]], and dry mouth reflects autonomic involvement.',
    ['cond.lambert-eaton-syndrome', 'phys.neuromuscular-transmission', 'proc.repetitive-nerve-stimulation'], [KANDEL],
  ),
  q(
    'pattern-of-botulism', NMJ, 'interpretation', 2,
    'Which pattern is typical of botulism?',
    ['Ascending weakness with loss of sensation and fever', 'Painful muscle spasms and a locked jaw', 'One-sided weakness with confusion', 'Descending, symmetric, flaccid weakness that starts with the eyes and throat, in an alert patient without fever'],
    3,
    'Botulinum toxin blocks acetylcholine release, causing cranial nerve palsies (blurred or double vision, drooping eyelids, slurred speech, trouble swallowing) and then descending flaccid paralysis with clear thinking and normal sensation. Spasms and lockjaw describe [[cond.tetanus|tetanus]].',
    ['cond.botulism', 'find.bulbar-weakness', 'drug.botulism-antitoxin'], [BOTULISM],
  ),
  q(
    'first-step-with-a-pesticide-soaked-patient', NMJ, 'safety', 2,
    'A farm worker soaked in pesticide has pinpoint pupils, drooling, wheeze, sweating and twitching muscles. What should responders do first?',
    ['Begin examining the patient in ordinary clothing', 'Give an acetylcholinesterase inhibitor', 'Protect themselves, then remove the patient’s clothing and wash the skin', 'Induce vomiting'],
    2,
    'Organophosphates are absorbed through skin and contaminate rescuers, so protective equipment and decontamination come first, with airway support and antidotes (atropine and [[drug.pralidoxime|pralidoxime]]) per protocol. The poison already blocks acetylcholinesterase; adding an inhibitor would make it worse.',
    ['cond.organophosphate-poisoning', 'drug.pralidoxime', 'find.fasciculations'], [KANDEL],
  ),
  q(
    'how-tetanus-toxin-causes-spasm', NMJ, 'recall', 3,
    'How does tetanus toxin cause muscle spasms?',
    ['It blocks the release of inhibitory transmitters onto motor neurons in the spinal cord and brainstem', 'It blocks acetylcholine release at the neuromuscular junction', 'It opens calcium channels in the sarcoplasmic reticulum', 'It destroys acetylcholine receptors on muscle'],
    0,
    'Tetanus toxin travels up motor nerves and stops inhibitory nerve cells from releasing glycine and GABA, so motor neurons fire unchecked: lockjaw, stiffness and painful spasms. Blocking acetylcholine release is the action of botulinum toxin, which causes the opposite, flaccid picture ([[cond.botulism]]).',
    ['cond.tetanus', 'find.spasticity-and-rigidity', 'cond.botulism'], [KANDEL],
  ),

  // ─── Myopathies (6) ───────────────────────────────────────────────────────
  q(
    'boy-who-climbs-up-his-legs', MYOPATHY, 'interpretation', 2,
    'A 4-year-old boy runs slowly, has large calves and gets up from the floor by pushing his hands up his thighs. Which protein is most likely missing from his muscle?',
    ['Myosin', 'Troponin', 'Acetylcholinesterase', 'Dystrophin'],
    3,
    'Duchenne muscular dystrophy is an X-linked lack of dystrophin, which links the fiber’s internal skeleton to its membrane. The rising maneuver (Gowers sign) shows proximal weakness, and [[lab.creatine-kinase|creatine kinase]] is very high from early life.',
    ['cond.muscular-dystrophy', 'find.proximal-weakness', 'lab.creatine-kinase'], [DMD],
  ),
  q(
    'what-else-to-check-in-myotonic-dystrophy', MYOPATHY, 'safety', 3,
    'An adult with myotonic dystrophy has mild hand weakness and grip myotonia. Which other organ needs regular checking because it can cause sudden death?',
    ['The liver', 'The heart, for conduction block and arrhythmia', 'The spleen', 'The skin'],
    1,
    '[[cond.myotonic-dystrophy|Myotonic dystrophy]] affects many organs; disease of the heart’s conduction system can be silent, so regular ECGs are part of care. Cataracts, daytime sleepiness and sensitivity to anesthetic and sedative drugs are also common.',
    ['cond.myotonic-dystrophy', 'find.myotonia'], [KANDEL],
  ),
  q(
    'rash-on-the-knuckles-with-weak-thighs', MYOPATHY, 'interpretation', 2,
    'An adult has weeks of increasing difficulty rising from a chair, a purplish rash on the eyelids and scaly red patches over the knuckles. Creatine kinase is raised. Beyond treating the muscle disease, what should the team also look for?',
    ['A parasitic infection', 'A vitamin deficiency', 'An underlying cancer', 'A hidden fracture'],
    2,
    'The picture is dermatomyositis, an [[cond.inflammatory-myopathy|inflammatory myopathy]] with typical skin signs; in adults it is associated with cancer, so age-appropriate screening is part of the work-up. Lung involvement is also sought.',
    ['cond.inflammatory-myopathy', 'find.proximal-weakness', 'proc.muscle-biopsy'], [MYOSITIS],
  ),
  q(
    'muscle-ache-after-starting-a-statin', MYOPATHY, 'decision', 2,
    'Three weeks after starting a statin, an adult has aching thighs but normal strength and normal-colored urine. Which first step is most appropriate?',
    ['Reassure and take no history or tests', 'Arrange a muscle biopsy', 'Stop all medicines permanently without review', 'Review medicines for interactions and other causes, and measure creatine kinase'],
    3,
    'Assessment of statin-associated muscle symptoms starts with the [[lab.creatine-kinase|creatine kinase]] and a search for contributors such as interacting medicines, [[cond.hypothyroidism|hypothyroidism]] and heavy exercise. The prescriber then decides, with the patient, whether to pause, lower or change the statin.',
    ['cond.drug-induced-myopathy', 'find.myalgia', 'lab.creatine-kinase'], [STATIN],
  ),
  q(
    'weak-after-a-large-meal-and-rest', MYOPATHY, 'interpretation', 3,
    'A young adult wakes unable to lift the legs after a large carbohydrate-rich meal and a day of hard exercise. Sensation, speech and breathing are normal, and strength returns over hours. Which blood test is most useful during the attack?',
    ['Creatine kinase alone', 'Potassium', 'Hemoglobin', 'Bilirubin'],
    1,
    'Attacks of hypokalemic [[cond.periodic-paralysis|periodic paralysis]] come with a low [[lab.potassium|potassium]] as it shifts into cells; an ECG and monitoring are needed because of the rhythm risk ([[cond.hypokalemia]]). Thyroid function is also checked, since an overactive thyroid can cause the same picture.',
    ['cond.periodic-paralysis', 'lab.potassium', 'cond.hypokalemia'], [KANDEL],
  ),
  q(
    'weak-limbs-after-weeks-in-intensive-care', MYOPATHY, 'interpretation', 2,
    'After three weeks of ventilation for sepsis, an awake patient can barely lift the arms or legs off the bed. The weakness is symmetric and the facial muscles are fairly well preserved. What is the most likely cause?',
    ['A new stroke', 'Myasthenia gravis', 'ICU-acquired weakness', 'Fibromyalgia'],
    2,
    '[[cond.icu-acquired-weakness|ICU-acquired weakness]] is symmetric, flaccid limb and breathing-muscle weakness that appears during critical illness with no other cause; it slows weaning from the ventilator. Asymmetry or new cranial nerve signs would call for another explanation.',
    ['cond.icu-acquired-weakness', 'proc.manual-muscle-testing', 'proc.physical-therapy'], [ICUAW],
  ),

  // ─── Hyperthermic and pain syndromes (5) ──────────────────────────────────
  q(
    'early-sign-of-malignant-hyperthermia', SYNDROMES, 'interpretation', 2,
    'Minutes after a volatile anesthetic is started, a patient’s exhaled carbon dioxide climbs steadily despite increased ventilation, the heart rate rises and the jaw is rigid. Which condition must be considered at once?',
    ['Malignant hyperthermia', 'Neuroleptic malignant syndrome', 'Light anesthesia only', 'Anaphylaxis'],
    0,
    'An unexplained, rising end-tidal carbon dioxide ([[proc.capnography|capnography]]) with fast heart rate and rigidity is an early picture of [[cond.malignant-hyperthermia|malignant hyperthermia]]; a high temperature can come later. The trigger is stopped, help is called and [[drug.dantrolene|dantrolene]] is given per protocol.',
    ['cond.malignant-hyperthermia', 'drug.dantrolene', 'proc.capnography'], [MH],
  ),
  q(
    'triggers-of-malignant-hyperthermia', SYNDROMES, 'recall', 2,
    'Which drugs trigger malignant hyperthermia in susceptible people?',
    ['Propofol and opioids', 'Local anesthetics', 'Non-depolarizing neuromuscular blockers such as rocuronium', 'Volatile anesthetic gases and succinylcholine'],
    3,
    'Volatile anesthetics and [[succinylcholine]] can set off uncontrolled calcium release in the muscle of susceptible people ([[phys.excitation-contraction-coupling]]). Intravenous anesthetics, opioids, local anesthetics and non-depolarizing blockers are not triggers.',
    ['cond.malignant-hyperthermia', 'phys.excitation-contraction-coupling', 'succinylcholine'], [MH],
  ),
  q(
    'rigid-and-hot-after-an-antipsychotic', SYNDROMES, 'interpretation', 2,
    'Several days after an antipsychotic dose was increased, a patient develops fever, “lead-pipe” muscle rigidity, confusion and an unstable pulse and blood pressure. Creatine kinase is very high. What is the most likely diagnosis?',
    ['Malignant hyperthermia', 'Tetanus', 'Neuroleptic malignant syndrome', 'Fibromyalgia'],
    2,
    '[[cond.neuroleptic-malignant-syndrome|Neuroleptic malignant syndrome]] follows drugs that block dopamine (or the sudden withdrawal of dopamine-boosting drugs) and develops over days. The offending drug is stopped and supportive care started; rigid muscle can break down ([[cond.rhabdomyolysis|rhabdomyolysis]]).',
    ['cond.neuroleptic-malignant-syndrome', 'find.spasticity-and-rigidity', 'cond.rhabdomyolysis'], [KANDEL],
  ),
  q(
    'what-helps-most-in-fibromyalgia', SYNDROMES, 'decision', 2,
    'An adult has years of widespread pain, unrefreshing sleep and fatigue, with normal strength, normal inflammatory markers and a normal creatine kinase. Which element of management has the strongest support?',
    ['Long-term strong opioids', 'Graded aerobic and strengthening exercise', 'Long-term glucocorticoids', 'Strict bed rest'],
    1,
    'Exercise is the best-supported treatment for [[cond.fibromyalgia|fibromyalgia]], alongside education and attention to sleep and mood. It is not an inflammatory or muscle-destroying disease, so glucocorticoids have no role and strong opioids are advised against.',
    ['cond.fibromyalgia', 'find.myalgia', 'proc.physical-therapy'], [FIBRO],
  ),
  q(
    'stiff-shoulders-and-hips-after-fifty', SYNDROMES, 'safety', 2,
    'A 72-year-old has a month of aching and morning stiffness of both shoulders and hips, with a raised erythrocyte sedimentation rate and normal strength. Which new symptom needs same-day assessment?',
    ['Stiffness lasting more than an hour each morning', 'Difficulty turning over in bed', 'Mild tiredness', 'New headache, jaw pain on chewing or loss of vision'],
    3,
    '[[cond.polymyalgia-rheumatica|Polymyalgia rheumatica]] can occur with giant cell arteritis, an inflammation of arteries that can cause permanent loss of vision; headache, jaw pain on chewing or any visual symptom need urgent assessment. The other options are typical of polymyalgia itself ([[lab.esr]]).',
    ['cond.polymyalgia-rheumatica', 'lab.esr', 'find.myalgia'], [PMR],
  ),

  // ─── Examination (3) ──────────────────────────────────────────────────────
  q(
    'grade-three-on-the-mrc-scale', EXAM, 'recall', 1,
    'A patient can lift the forearm fully against gravity but not against any added resistance from the examiner. What is the Medical Research Council (MRC) grade?',
    ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4'],
    2,
    'Grade 3 is full movement against gravity but not against resistance. Grade 2 is movement only with gravity removed, and grade 4 is movement against some resistance; grade 5 is normal power.',
    ['proc.manual-muscle-testing', 'find.muscle-weakness'], [KANDEL],
  ),
  q(
    'active-limited-passive-full', EXAM, 'interpretation', 2,
    'A patient can raise the arm to only 60 degrees unaided, but the examiner can move the relaxed shoulder through its full range without stiffness. What does this pattern suggest?',
    ['A stiff, scarred joint capsule', 'A problem of the muscle, tendon or nerve that moves the joint', 'A bony block inside the joint', 'A normal shoulder'],
    1,
    'When passive range is full but active range is reduced, the joint itself is free and the fault lies in the motor unit or tendon, for example a [[cond.rotator-cuff-tear|rotator cuff tear]]. A stiff joint limits active and passive movement equally.',
    ['proc.range-of-motion-assessment', 'cond.rotator-cuff-tear', 'anat.muscles-of-shoulder-and-arm'], [OPENSTAX],
  ),
  q(
    'ice-on-a-drooping-eyelid', EXAM, 'interpretation', 2,
    'An ice pack is held on a drooping eyelid for about two minutes, and the lid then opens clearly wider. What does this result support?',
    ['Myasthenia gravis', 'A third cranial nerve palsy', 'Horner syndrome', 'Botulism'],
    0,
    'Cooling improves transmission at the neuromuscular junction, so a clear improvement in the drooping lid supports [[cond.myasthenia-gravis|myasthenia gravis]]. The [[proc.ice-pack-test|ice pack test]] is a quick bedside clue, not a final diagnosis, and a negative result does not exclude the disease.',
    ['proc.ice-pack-test', 'find.fatigable-weakness', 'cond.myasthenia-gravis'], [MG],
  ),

  // ─── Tests (4) ────────────────────────────────────────────────────────────
  q(
    'decrement-on-slow-repetitive-stimulation', TESTS, 'interpretation', 3,
    'A motor nerve is stimulated a few times per second and the recorded muscle response becomes smaller with each of the first few stimuli. Which disorder does this decrement suggest?',
    ['A myopathy such as muscular dystrophy', 'A cut nerve', 'Fibromyalgia', 'A neuromuscular junction disorder such as myasthenia gravis'],
    3,
    'Each impulse releases a little less acetylcholine; with few working receptors some fibers fail to fire, so the response shrinks ([[proc.repetitive-nerve-stimulation|repetitive nerve stimulation]]). In [[cond.lambert-eaton-syndrome|Lambert–Eaton syndrome]] the first response is small and grows after brief exercise or fast stimulation.',
    ['proc.repetitive-nerve-stimulation', 'cond.myasthenia-gravis', 'tool.neuromuscular-junction-lab'], [KANDEL, MG],
  ),
  q(
    'train-of-four-ratio-before-extubation', TESTS, 'safety', 3,
    'At the end of an operation in which rocuronium was used, the patient is breathing and lifts the head briefly. According to the 2023 American Society of Anesthesiologists guideline, what confirms adequate recovery from the blockade before the breathing tube is removed?',
    ['A sustained head lift alone', 'Four visible twitches judged by eye', 'A measured train-of-four ratio of at least 0.9', 'A normal oxygen saturation'],
    2,
    'Clinical signs and looking at or feeling the twitches cannot exclude residual blockade; the guideline recommends quantitative [[proc.train-of-four-monitoring|train-of-four monitoring]] and a ratio of 0.9 or more. Residual weakness impairs swallowing and breathing after extubation.',
    ['proc.train-of-four-monitoring', 'drug.neuromuscular-blocker-reversal', 'rocuronium'], [NMB],
  ),
  q(
    'what-electromyography-separates', TESTS, 'recall', 2,
    'What is the main use of needle electromyography with nerve conduction studies in a weak patient?',
    ['To measure the pressure in a muscle compartment', 'To help tell whether weakness comes from nerve, junction or muscle', 'To measure the strength of a muscle in kilograms', 'To image a torn tendon'],
    1,
    '[[proc.electromyography|Electromyography]] records the electrical activity of motor units: small, brief units suggest a myopathy and large, sparse units a nerve problem. It guides, and does not replace, the examination, blood tests and sometimes [[proc.muscle-biopsy|muscle biopsy]].',
    ['proc.electromyography', 'proc.muscle-biopsy', 'anat.motor-unit'], [KANDEL],
  ),
  q(
    'pressure-reading-does-not-overrule-the-bedside', TESTS, 'decision', 3,
    'A conscious patient has classic, worsening signs of acute compartment syndrome of the leg. A colleague suggests waiting for a pressure measurement before calling the surgeon. Which statement is most accurate?',
    ['A pressure reading is required before any surgical review', 'A single normal reading excludes the diagnosis for 24 hours', 'Pressure readings are only useful once the pulses are lost', 'The diagnosis is mainly clinical; measurement helps most when the examination is unreliable or unclear'],
    3,
    'Clear clinical signs are enough to act on, and delay costs muscle. [[proc.compartment-pressure-measurement|Compartment pressure measurement]] is most useful in unconscious, sedated or unclear cases, interpreted against the diastolic pressure; thresholds vary between centers.',
    ['proc.compartment-pressure-measurement', 'cond.compartment-syndrome', 'proc.fasciotomy'], [ATLS],
  ),

  // ─── Treatment and equipment (3) ──────────────────────────────────────────
  q(
    'buttock-site-that-avoids-the-sciatic-nerve', TREATMENT, 'safety', 2,
    'Which site for an intramuscular injection in the buttock region is preferred in adults because it is clear of the sciatic nerve and large vessels?',
    ['The dorsogluteal site (upper outer buttock)', 'The ventrogluteal site (over gluteus medius, on the side of the hip)', 'The center of the buttock', 'The fold below the buttock'],
    1,
    'The ventrogluteal site lies over gluteus medius, away from the sciatic nerve and major vessels, and has a thin fat layer. The dorsogluteal site is closer to the sciatic nerve and the superior gluteal vessels. Site and volume follow local policy and the product information ([[proc.intramuscular-injection]]).',
    ['proc.intramuscular-injection', 'anat.muscles-of-hip-and-thigh'], [OPENSTAX],
  ),
  q(
    'which-hand-holds-the-cane', TREATMENT, 'recall', 1,
    'A patient with a weak, painful left hip is given a single cane. In which hand should it be held?',
    ['The left hand', 'Either hand; it makes no difference', 'The right hand', 'Both hands together'],
    2,
    'A cane is held on the side opposite the weak leg and moves forward with that leg, which widens the base of support and reduces the load the hip abductors must carry ([[dev.mobility-aids|mobility aids]]).',
    ['dev.mobility-aids', 'proc.gait-assessment', 'anat.muscles-of-hip-and-thigh'], [OPENSTAX],
  ),
  q(
    'early-movement-after-critical-illness', TREATMENT, 'decision', 2,
    'An older adult is recovering on the ward after two weeks in bed with pneumonia and has lost strength. Which plan best addresses the muscle loss?',
    ['Bed rest until strength returns by itself', 'Early, progressive mobilization and resistance exercise with adequate nutrition', 'Sedatives to improve sleep', 'A wheelchair for all movement'],
    1,
    'Muscle is lost quickly with bed rest, more so in older adults ([[cond.sarcopenia|sarcopenia]]); progressive, supervised exercise is the main treatment and is started as soon as it is safe ([[proc.physical-therapy|physical therapy]]).',
    ['proc.physical-therapy', 'cond.sarcopenia', 'phys.muscle-hypertrophy-and-atrophy', 'cond.muscle-contusion'], [SARCOPENIA],
  ),

  // ─── Drugs (7) ────────────────────────────────────────────────────────────
  q(
    'what-dantrolene-does', DRUGS, 'recall', 2,
    'How does dantrolene work in malignant hyperthermia?',
    ['It blocks acetylcholine receptors at the end plate', 'It lowers the temperature set point in the brain', 'It reduces calcium release from the sarcoplasmic reticulum of skeletal muscle', 'It reactivates acetylcholinesterase'],
    2,
    '[[drug.dantrolene|Dantrolene]] acts on the ryanodine receptor to limit calcium release, which stops the runaway contraction and heat production at its source. Cooling and treatment of [[hyperkalemia]] support it but do not replace it.',
    ['drug.dantrolene', 'cond.malignant-hyperthermia', 'phys.excitation-contraction-coupling'], [MH],
  ),
  q(
    'too-much-pyridostigmine', DRUGS, 'safety', 3,
    'A patient with myasthenia gravis who has been taking extra acetylcholinesterase inhibitor tablets becomes weaker, with abdominal cramps, diarrhea, heavy salivation and small pupils. What does this picture suggest?',
    ['Too little medicine; the dose should be doubled at home', 'An allergy to the tablets', 'A stroke', 'Cholinergic excess from too much medicine, which can itself cause weakness'],
    3,
    'Excess acetylcholine overstimulates glands and gut (muscarinic effects) and can block the junction, causing weakness. Because this can look like worsening myasthenia, any patient with increasing weakness needs urgent assessment of breathing and swallowing, not self-adjusted doses.',
    ['drug.acetylcholinesterase-inhibitors', 'cond.myasthenic-crisis', 'cond.myasthenia-gravis'], [MG],
  ),
  q(
    'why-neostigmine-needs-a-partner', DRUGS, 'recall', 3,
    'When neostigmine is used to reverse a non-depolarizing neuromuscular blocker, why is an antimuscarinic drug such as glycopyrrolate given with it?',
    ['To make the reversal faster', 'To prevent slow heart rate and heavy secretions from extra acetylcholine at muscarinic receptors', 'To prevent malignant hyperthermia', 'To bind the blocker directly'],
    1,
    'Neostigmine raises acetylcholine everywhere, including at the heart, gut and glands, so an antimuscarinic covers those effects. Binding the blocker directly is how sugammadex works, and only for rocuronium and vecuronium ([[drug.neuromuscular-blocker-reversal]]).',
    ['drug.neuromuscular-blocker-reversal', 'drug.acetylcholinesterase-inhibitors', 'proc.train-of-four-monitoring'], [NMB],
  ),
  q(
    'what-antitoxin-can-and-cannot-do', DRUGS, 'interpretation', 3,
    'A patient with botulism receives antitoxin. What should the team expect?',
    ['Paralysis already present reverses within minutes', 'No further monitoring of breathing is needed', 'Progression is halted, but existing weakness recovers slowly as nerve endings regrow', 'The toxin inside nerve endings is destroyed'],
    2,
    '[[drug.botulism-antitoxin|Antitoxin]] neutralizes toxin still circulating; it cannot reach toxin already inside nerve terminals. It is therefore given as early as possible on clinical suspicion, and breathing support may be needed for weeks.',
    ['drug.botulism-antitoxin', 'cond.botulism', 'find.respiratory-muscle-weakness'], [BOTULISM],
  ),
  q(
    'what-pralidoxime-adds-to-atropine', DRUGS, 'recall', 3,
    'In organophosphate poisoning, what does pralidoxime do that atropine does not?',
    ['It dries secretions', 'It reactivates acetylcholinesterase, helping muscle weakness, if given before the bond becomes permanent', 'It widens the pupils', 'It removes the poison from the skin'],
    1,
    'Atropine blocks muscarinic receptors (secretions, slow pulse, wheeze) but has no effect at the nicotinic receptors of muscle. [[drug.pralidoxime|Pralidoxime]] can free the enzyme before the organophosphate bond “ages”; how much it improves outcomes is debated, and it is used per poison center and local protocol.',
    ['drug.pralidoxime', 'cond.organophosphate-poisoning', 'phys.neuromuscular-transmission'], [KANDEL],
  ),
  q(
    'main-caution-with-muscle-relaxants', DRUGS, 'safety', 2,
    'An older adult is prescribed a skeletal muscle relaxant for a few days for acute back spasm. Which adverse effect most needs a warning?',
    ['High blood pressure', 'Drowsiness and dizziness, with a risk of falls', 'Dark urine from muscle breakdown', 'Permanent weakness'],
    1,
    'Most [[drug.muscle-relaxants|skeletal muscle relaxants]] act on the central nervous system and are sedating, more so with alcohol, opioids or other sedatives. Baclofen taken long-term must not be stopped abruptly because of a withdrawal syndrome.',
    ['drug.muscle-relaxants', 'cond.low-back-strain', 'find.muscle-cramps'], [LBP],
  ),
  q(
    'how-therapeutic-botulinum-toxin-works', DRUGS, 'recall', 2,
    'Botulinum toxin injected into an overactive muscle reduces spasticity for a few months. How?',
    ['It blocks the release of acetylcholine from the nerve endings in that muscle', 'It destroys the muscle fibers', 'It blocks sodium channels along the whole nerve', 'It blocks calcium release inside the muscle'],
    0,
    'The toxin stops vesicles from releasing acetylcholine, so the injected muscle weakens until new nerve endings form ([[drug.botulinum-toxin]]). Spread beyond the target can weaken nearby muscles, including those of swallowing.',
    ['drug.botulinum-toxin', 'find.spasticity-and-rigidity', 'phys.neuromuscular-transmission'], [KANDEL, BOTULISM],
  ),
];

import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Renal courses B: "Renal and electrolyte emergencies" (core), "Renal diagnostics and treatment" (core) and
 * "The kidney and the rest of the body" (advanced). The lessons teach from the module's canonical pages and link
 * to them for detail; they name approaches and reasons, never doses or patient-specific targets.
 * Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const TIETZ = 'src.tietz';
const KDIGO_AKI = 'src.kdigo-aki-2012';
const KDIGO_CKD = 'src.kdigo-ckd-2024';
const KDIGO_K = 'src.hyperkalemia-kdigo-2020';
const HYPONATREMIA = 'src.hyponatremia-2014';
const KDOQI_ACCESS = 'src.kdoqi-access-2019';
const STONES_SURGICAL = 'src.stones-surgical-aua-2016';
const CAUTI = 'src.cauti-idsa-2009';
const CONTRAST = 'src.contrast-acr-nkf-2020';
const ICA_AKI = 'src.aki-cirrhosis-ica-2015';
const ASCITES = 'src.ascites-aasld-2021';
const SSC = 'src.ssc-2021';
const HF = 'src.hf-2022';
const WEST = 'src.west-respiratory';

const EMERG = 'renal.course.emergencies';
const DIAG = 'renal.course.diagnostics-and-treatment';
const INTEG = 'renal.course.integration';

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

export const PART: ModuleCourse[] = [
  // ─── Course 4: Renal and electrolyte emergencies ──────────────────────────
  {
    id: EMERG,
    system: 'renal',
    title: 'Renal and electrolyte emergencies',
    summary:
      'The kidney problems that cannot wait: a sudden fall in kidney function, a dangerous potassium or sodium, fluid that has nowhere to go, an infected blocked kidney and the patient who has missed dialysis. Each lesson gives the recognition pattern, the order of priorities and the reasons behind them.',
    audience:
      'Learners who know the basic anatomy and physiology of the kidney (the foundations course) and can read a basic metabolic panel. Written for nursing and medical students, EMTs, paramedics and emergency staff; actions are described as concepts within each role, not as protocols.',
    level: 'core',
    prerequisites: ['renal.course.foundations', 'renal.course.assessment'],
    sources: [KDIGO_AKI, KDIGO_K, HYPONATREMIA, STONES_SURGICAL, KDOQI_ACCESS, SSC, OPENSTAX],
    review: 'draft',
    lessons: [
      // 1 ─ AKI
      {
        id: `${EMERG}.aki-three-causes`,
        title: 'Acute kidney injury: prerenal, intrinsic and postrenal',
        objectives: [
          'State how acute kidney injury is recognized from creatinine and urine output.',
          'Sort the causes into prerenal, intrinsic and postrenal and give an example of each.',
          'Name the first bedside steps that separate the three groups.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'What counts as acute kidney injury',
            body: [
              '[[cond.acute-kidney-injury|Acute kidney injury]] is a fall in kidney function over hours to days. It is found by a rise in [[lab.creatinine|serum creatinine]] or a fall in urine output ([[find.oliguria|oliguria]]), often before the patient feels anything.',
              'The widely used KDIGO definition is any one of: creatinine up by 0.3 mg/dL or more within 48 hours; creatinine 1.5 times baseline or more within 7 days; or urine output below 0.5 mL/kg/h for 6 hours.',
              'Creatinine lags. It rises a day or more after the injury and depends on muscle mass, so a "normal" value in a frail person, or early after an insult, can hide a real fall in [[phys.glomerular-filtration|filtration]].',
            ],
          },
          {
            title: 'Three places the problem can sit',
            body: [
              'Before the kidney ([[cond.prerenal-azotemia|prerenal]]): too little blood flow reaches healthy kidneys. Causes include [[find.hypovolemia|volume depletion]], bleeding, [[cond.sepsis|sepsis]], heart failure and drugs that upset [[phys.renal-autoregulation|autoregulation]] such as [[drug.nsaids|NSAIDs]].',
              'In the kidney (intrinsic): the tissue itself is damaged. [[cond.acute-tubular-necrosis|Acute tubular necrosis]] from prolonged poor perfusion or toxins is the most common; [[cond.acute-interstitial-nephritis|interstitial nephritis]] and [[cond.glomerulonephritis|glomerulonephritis]] are less common but need specific treatment.',
              'After the kidney (postrenal): urine cannot drain. Think of [[cond.urinary-retention|retention]] from an enlarged prostate, stones, or a tumor pressing on the ureters ([[cond.obstructive-uropathy|obstructive uropathy]]).',
              'The groups overlap in time: prerenal injury that is not corrected can progress to tubular necrosis, and a long obstruction damages the kidney itself.',
            ],
          },
          {
            title: 'Sorting them at the bedside',
            body: [
              'History and [[proc.volume-status-assessment|volume status]] come first: losses, intake, blood pressure, new medicines, recent contrast, urinary symptoms.',
              'Look at the urine. A [[lab.urinalysis|dipstick]] and [[lab.urine-microscopy|microscopy]] that are bland fit prerenal or postrenal causes; muddy brown granular casts suggest tubular necrosis; blood and protein with red cell casts suggest glomerular disease.',
              'Exclude obstruction early because it is fixable: a [[proc.bladder-scan|bladder scan]] at the bedside, and a [[proc.renal-ultrasound|kidney ultrasound]] to look for hydronephrosis.',
              '[[lab.urine-electrolytes|Urine sodium and related indices]] can support a prerenal picture but are unreliable after diuretics and in several other settings; they add to the clinical picture and never replace it.',
            ],
          },
          {
            title: 'Priorities while the cause is found',
            body: [
              'Restore perfusion where it is low, stop or avoid nephrotoxic medicines, relieve any obstruction, and review every drug that the kidney clears.',
              'Watch for the complications that kill: [[hyperkalemia]], [[find.fluid-overload|fluid overload]], severe [[find.metabolic-acidosis|metabolic acidosis]] and [[find.uremia|uremia]]. These, not the creatinine number, decide whether [[proc.hemodialysis|dialysis]] is needed.',
              'Chart intake and output ([[proc.fluid-balance-monitoring|fluid balance]]) and repeat the [[panel.bmp|basic metabolic panel]]; the trend tells more than one value.',
            ],
          },
        ],
        activity: {
          id: 'tool.urinalysis-trainer',
          prompt:
            'Work through three urinalysis reports. For each, decide whether the urine is bland or "active" (cells, casts, protein) and say which group of acute kidney injury that would fit, and why one report alone cannot make the diagnosis.',
        },
        checks: [
          check(`${EMERG}.aki-three-causes`, 1, 'Acute kidney injury', 'interpretation', 2,
            'A 78-year-old man has had a creatinine rise over two days and has passed almost no urine since morning. His lower abdomen is distended and dull to percussion. Which step is most useful first?',
            [
              'A large bolus of intravenous fluid, because most acute kidney injury is prerenal',
              'A diuretic to restart urine flow',
              'A bladder scan, because a full bladder points to a postrenal cause that can be relieved at once',
              'A kidney biopsy to identify intrinsic disease',
            ],
            2,
            'A distended lower abdomen with little urine suggests retention; a bladder scan confirms it in a minute and a catheter relieves it. Fluids or diuretics given into an obstructed system do not fix the cause.',
            ['cond.acute-kidney-injury', 'proc.bladder-scan', 'cond.urinary-retention'], [KDIGO_AKI]),
          check(`${EMERG}.aki-three-causes`, 2, 'Acute kidney injury', 'recall', 1,
            'Which of these is an example of a prerenal cause of acute kidney injury?',
            [
              'Severe vomiting and diarrhea with low blood pressure',
              'A stone blocking the ureter of a single kidney',
              'An allergic reaction in the kidney tissue to an antibiotic',
              'Inflammation of the glomeruli after an infection',
            ],
            0,
            'Volume loss lowers blood flow to otherwise healthy kidneys, which is the prerenal pattern. A blocked ureter is postrenal; interstitial nephritis and glomerulonephritis are intrinsic.',
            ['cond.prerenal-azotemia', 'find.hypovolemia'], [KDIGO_AKI]),
          check(`${EMERG}.aki-three-causes`, 3, 'Acute kidney injury', 'safety', 2,
            'Why can a serum creatinine inside the reference interval be falsely reassuring soon after a major insult to the kidneys?',
            [
              'Creatinine is only produced by the liver, so it does not reflect the kidney',
              'The laboratory cannot measure creatinine when urine output is low',
              'Creatinine falls, rather than rises, in the first days of kidney injury',
              'Creatinine rises with a delay and depends on muscle mass, so filtration can already have fallen a lot',
            ],
            3,
            'Creatinine accumulates slowly after filtration falls and starts from a low baseline in people with little muscle, which is why urine output and the trend matter as much as a single value.',
            ['lab.creatinine', 'cond.acute-kidney-injury', 'lab.egfr'], [KDIGO_AKI, TIETZ]),
        ],
        summary: [
          'Acute kidney injury is defined by a creatinine rise or low urine output; creatinine lags behind the injury.',
          'Ask where the problem sits: before the kidney (perfusion), in it (tubules, interstitium, glomeruli) or after it (obstruction).',
          'Restore perfusion, remove toxins, relieve obstruction, and watch potassium, fluid, acid and uremia.',
        ],
      },
      // 2 ─ hyperkalemia
      {
        id: `${EMERG}.hyperkalemia-ecg`,
        title: 'Hyperkalemia and the ECG',
        objectives: [
          'Explain why a high potassium threatens the heart.',
          'Recognize the typical order of ECG changes and state why a normal ECG does not exclude danger.',
          'Describe the three aims of emergency treatment: protect the heart, shift potassium into cells, remove it from the body.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Why potassium is dangerous',
            body: [
              'Nearly all of the body’s potassium is inside cells; the small amount outside sets the resting voltage of nerve and muscle membranes ([[phys.potassium-balance|potassium balance]]).',
              'The kidney excretes most of the daily potassium load, so [[hyperkalemia]] is most often seen when kidney function is poor ([[cond.acute-kidney-injury|acute kidney injury]], [[cond.end-stage-kidney-disease|end-stage kidney disease]]), often together with medicines that block the [[phys.raas|renin–angiotensin–aldosterone system]] or with potassium leaving damaged cells ([[cond.rhabdomyolysis|rhabdomyolysis]], [[cond.tumor-lysis-syndrome|tumor lysis]]).',
              'A high result in a well patient with normal kidneys may be false: red cells broken during a difficult draw release potassium into the sample (see [[lab.potassium]]). Repeat it promptly, but do not wait for the repeat if the ECG is abnormal.',
            ],
          },
          {
            title: 'What the ECG shows',
            body: [
              'The classic order as potassium rises: tall, narrow, peaked T waves; then a longer PR interval and flattening of the P wave; then widening of the QRS; finally a sine-wave pattern, [[ventricular-fibrillation|ventricular fibrillation]] or asystole.',
              'Slow rhythms and conduction blocks also occur, especially in patients on dialysis.',
              'The order is a teaching pattern, not a rule. Some patients go from a near-normal ECG to a lethal rhythm, and the ECG can look normal at a dangerous level. Treat the level and the clinical setting, and use the ECG to judge urgency.',
            ],
          },
          {
            title: 'Three aims of treatment',
            body: [
              'Protect the heart: intravenous calcium ([[calcium-chloride|calcium chloride]] or calcium gluconate) stabilizes the heart-muscle membrane within minutes when the ECG is abnormal. It does not lower potassium, and its effect is short.',
              'Shift potassium into cells: [[insulin-dextrose|insulin with glucose]] and inhaled [[albuterol]] move potassium into cells for a few hours. Glucose must be checked afterward because insulin can cause hypoglycemia, especially in kidney failure. [[sodium-bicarbonate|Sodium bicarbonate]] has a limited role, mainly when there is marked acidosis.',
              'Remove potassium: only this fixes the problem. Options are urine (if the kidneys still work, with diuretics where appropriate), the gut ([[drug.potassium-binders|potassium binders]], which act slowly) and [[proc.hemodialysis|hemodialysis]], the definitive route when kidney function is absent.',
              'Throughout: continuous cardiac monitoring, stop potassium supplements and potassium-raising medicines, and recheck [[lab.potassium|potassium]] and glucose. Doses and thresholds follow local protocol.',
            ],
          },
        ],
        activity: {
          id: 'tool.ecg-12-lead',
          prompt:
            'Display the moderate and then the severe hyperkalemia tracings. Compare the T waves, the P waves and the QRS width with normal sinus rhythm, and say which finding would make you call for intravenous calcium first.',
        },
        checks: [
          check(`${EMERG}.hyperkalemia-ecg`, 1, 'Hyperkalemia', 'recall', 1,
            'What does intravenous calcium do in hyperkalemia with ECG changes?',
            [
              'It lowers serum potassium by driving it into cells',
              'It stabilizes the heart-muscle membrane without changing the potassium level',
              'It removes potassium through the kidneys',
              'It binds potassium in the gut',
            ],
            1,
            'Calcium counters the effect of potassium on the heart membrane within minutes but leaves the level unchanged, so shifting and removal must follow.',
            ['hyperkalemia', 'calcium-chloride', 'lab.potassium'], [KDIGO_K]),
          check(`${EMERG}.hyperkalemia-ecg`, 2, 'Hyperkalemia', 'safety', 2,
            'A dialysis patient has a markedly raised potassium but an ECG that looks normal. Which statement is correct?',
            [
              'A normal ECG proves the laboratory result is false',
              'Treatment can wait until the ECG changes',
              'Only peaked T waves are dangerous, so monitoring is unnecessary',
              'The ECG can be normal at a dangerous level, so the patient still needs monitoring and potassium-lowering treatment',
            ],
            3,
            'ECG changes are not reliably present even in severe hyperkalemia, and deterioration can be abrupt; the level and the setting drive treatment.',
            ['hyperkalemia', 'cond.end-stage-kidney-disease', 'tool.ecg-12-lead'], [KDIGO_K]),
          check(`${EMERG}.hyperkalemia-ecg`, 3, 'Hyperkalemia', 'decision', 2,
            'After insulin with glucose and inhaled albuterol, a patient with no kidney function has a lower potassium. What must still be arranged?',
            [
              'Nothing more: the potassium has been removed from the body',
              'A potassium supplement to prevent rebound hypokalemia',
              'Removal of potassium, usually by hemodialysis, and repeat glucose and potassium checks, because shifted potassium returns',
              'An intravenous fluid bolus to flush potassium through the kidneys',
            ],
            2,
            'Insulin and albuterol only move potassium into cells for a few hours. Without kidney function, dialysis is the route of removal, and insulin carries a risk of delayed hypoglycemia.',
            ['insulin-dextrose', 'albuterol', 'proc.hemodialysis', 'drug.potassium-binders'], [KDIGO_K]),
        ],
        summary: [
          'Hyperkalemia is mostly a kidney and medicine problem, and it kills through the heart.',
          'Peaked T waves, a fading P wave and a wide QRS show rising danger, but the ECG can be normal.',
          'Protect the heart with calcium, shift with insulin–glucose and albuterol, then remove potassium: shifting only buys time.',
        ],
      },
      // 3 ─ sodium
      {
        id: `${EMERG}.severe-sodium-disorders`,
        title: 'Severe hyponatremia and hypernatremia',
        objectives: [
          'Explain how a change in serum sodium moves water into or out of brain cells.',
          'Recognize the symptoms that make a sodium disorder an emergency.',
          'Explain why correction that is too fast can injure the brain, in both directions.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Sodium is about water',
            body: [
              '[[lab.sodium|Serum sodium]] is a concentration. It mostly reflects how much water there is relative to sodium, not how much sodium the body holds ([[phys.water-balance|water balance]]).',
              'Sodium and its anions make up most of the effective [[phys.osmolality-and-tonicity|osmolality]] outside cells. When it falls, water moves into cells and they swell; when it rises, water leaves and they shrink.',
              'The brain sits in a rigid skull, so brain cells are where swelling or shrinking shows first. Over about two days brain cells adapt by losing or gaining solutes, which is why slow changes cause fewer symptoms than fast ones.',
            ],
          },
          {
            title: 'Severe hyponatremia',
            body: [
              'Mild [[cond.hyponatremia|hyponatremia]] may cause nausea, headache or unsteadiness. Vomiting, marked drowsiness, [[cond.seizure|seizures]] or coma suggest brain swelling and are an emergency, whatever the cause.',
              'Common settings: [[cond.siadh|inappropriate ADH secretion]], [[drug.thiazide-diuretics|thiazide diuretics]], heart failure, cirrhosis, and heavy water intake with low solute intake. Check [[lab.glucose|glucose]] and [[lab.osmolality|serum osmolality]]: a very high glucose lowers the measured sodium without low tonicity.',
              'With severe symptoms, the usual approach is a small, controlled rise in sodium using [[drug.hypertonic-saline|hypertonic saline]] under close monitoring, aiming only to stop the symptoms, then a slower plan based on the cause.',
            ],
          },
          {
            title: 'Severe hypernatremia',
            body: [
              '[[cond.hypernatremia|Hypernatremia]] almost always means a water deficit: losses not replaced in someone who cannot feel thirst or cannot reach water (older, confused or intubated patients, infants), or large dilute urine losses in [[cond.diabetes-insipidus|diabetes insipidus]].',
              'Features are thirst, weakness, confusion, and in severe cases seizures or coma. Signs of [[find.hypovolemia|volume depletion]] may coexist and are treated first if the circulation is compromised.',
              'Treatment replaces water gradually, by mouth or tube where possible or with hypotonic fluid, with repeated sodium checks.',
            ],
          },
          {
            title: 'Why speed is the hazard',
            body: [
              'A brain that has adapted to a chronically low sodium has lost solutes. Raising sodium quickly then pulls water out of cells and can cause osmotic demyelination, a delayed and sometimes permanent brain-stem injury. Risk is higher with alcohol use disorder, malnutrition, liver disease and low potassium.',
              'A brain adapted to a chronically high sodium has gained solutes; lowering sodium quickly makes cells swell (cerebral edema).',
              'Guidelines therefore set a limit on the change in sodium per 24 hours (limits differ slightly between guidelines and are lower for high-risk patients). Frequent measurement matters more than any formula, because the kidney can suddenly start excreting water and overshoot the plan.',
              'Unsure whether the disorder is acute or chronic? Treat it as chronic unless there is clear evidence it developed within about 48 hours.',
            ],
          },
        ],
        activity: {
          id: 'tool.fluid-sodium-lab',
          prompt:
            'Apply "pure water gain" and watch which compartment takes most of the water and what happens to the modeled sodium. Then reset and apply "water loss". Explain in one sentence each why cells swell in the first and shrink in the second.',
        },
        checks: [
          check(`${EMERG}.severe-sodium-disorders`, 1, 'Sodium disorders', 'recall', 1,
            'What does a low serum sodium most often reflect?',
            [
              'Too much water relative to sodium in the body',
              'A diet that contains too little salt',
              'Loss of sodium into the cells',
              'Failure of the laboratory analyzer',
            ],
            0,
            'Serum sodium is a concentration; hyponatremia usually means water has been retained in excess of sodium, most often because antidiuretic hormone is acting.',
            ['cond.hyponatremia', 'phys.water-balance', 'lab.sodium'], [HYPONATREMIA]),
          check(`${EMERG}.severe-sodium-disorders`, 2, 'Sodium disorders', 'safety', 2,
            'A malnourished patient with alcohol use disorder has had a very low sodium for at least several days and is only mildly confused. What is the main danger of raising the sodium quickly to normal?',
            [
              'Brain swelling from water entering cells',
              'A dangerous rise in potassium',
              'Osmotic demyelination from water leaving adapted brain cells too fast',
              'Kidney stones from concentrated urine',
            ],
            2,
            'Brain cells adapted to chronic hyponatremia have shed solutes; a rapid rise in sodium shrinks them and can cause osmotic demyelination, and this patient has several risk factors for it.',
            ['cond.hyponatremia', 'drug.hypertonic-saline', 'phys.osmolality-and-tonicity'], [HYPONATREMIA]),
          check(`${EMERG}.severe-sodium-disorders`, 3, 'Sodium disorders', 'decision', 2,
            'A patient with a very low sodium has a seizure. Which approach matches current teaching?',
            [
              'Restrict fluids only and recheck the sodium the next day',
              'Give a small controlled amount of hypertonic saline under close monitoring to stop the symptoms, then correct slowly',
              'Correct the sodium fully to the reference interval within a few hours',
              'Give a large volume of hypotonic fluid',
            ],
            1,
            'Severe symptoms mean brain swelling, which needs a prompt but small rise in sodium; full rapid correction risks demyelination and hypotonic fluid would worsen the swelling.',
            ['cond.hyponatremia', 'drug.hypertonic-saline', 'cond.seizure'], [HYPONATREMIA]),
        ],
        summary: [
          'Sodium disorders are water disorders, and the brain is the organ at risk.',
          'Seizures, coma or marked drowsiness make either disorder an emergency.',
          'Correct enough to make the patient safe, then slowly, with frequent sodium checks: overcorrection injures an adapted brain.',
        ],
      },
      // 4 ─ fluid overload / cannot pass urine
      {
        id: `${EMERG}.fluid-overload-and-no-urine`,
        title: 'Fluid overload and the patient who cannot pass urine',
        objectives: [
          'Distinguish a bladder that cannot empty from kidneys that are not making urine.',
          'Recognize fluid overload that threatens breathing.',
          'Explain why treatment differs when the kidneys can still respond to a diuretic and when they cannot.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'No urine: two different problems',
            body: [
              '"Not passing urine" can mean the bladder is full and cannot empty ([[cond.urinary-retention|acute urinary retention]]) or that little urine is being made ([[find.oliguria|oliguria or anuria]]). The treatments are opposite, so separate them first.',
              'Retention is usually painful, with a strong urge and a palpable, dull lower abdominal swelling; it can be painless in [[cond.neurogenic-bladder|neurogenic bladder]] or after spinal injury. A [[proc.bladder-scan|bladder scan]] shows a large volume.',
              'An empty bladder on scanning in a patient who is not passing urine points upstream: poor perfusion, intrinsic kidney injury, or blockage of both ureters.',
              'A catheter that suddenly stops draining is blocked or kinked until proved otherwise: check the tubing before blaming the kidneys.',
            ],
          },
          {
            title: 'Relieving retention',
            body: [
              '[[proc.urinary-catheterization|Catheterization]] relieves pain at once and protects the kidneys. Record the volume drained.',
              'After a long obstruction the kidneys may pass very large volumes for hours to days (post-obstructive diuresis). Monitor urine output, blood pressure and [[panel.bmp|electrolytes]], because some patients become depleted of water, sodium and potassium.',
              'Look for the cause: [[cond.benign-prostatic-hyperplasia|prostate enlargement]], constipation, infection, clot, and medicines with anticholinergic or opioid effects. New retention with leg weakness, numbness around the anus or loss of bowel control suggests spinal cord or cauda equina compression and is an emergency.',
            ],
          },
          {
            title: 'Fluid with nowhere to go',
            body: [
              'When the kidneys cannot excrete salt and water, it collects: weight gain, [[find.edema|edema]], raised neck veins, high blood pressure and, most dangerously, [[cond.pulmonary-edema|pulmonary edema]] with breathlessness, [[find.crackles|crackles]] and falling oxygen saturation ([[find.fluid-overload|volume overload]]).',
              'First actions support breathing: sit the patient upright, give [[drug.oxygen|oxygen]] if saturation is low, and consider [[cpap-niv|CPAP or non-invasive ventilation]]. Stop intravenous fluids that are still running.',
              'If the kidneys still make urine, a loop diuretic such as [[furosemide]] may remove fluid; patients with reduced kidney function often need larger doses and may not respond.',
              'If there is no kidney function, as in an anuric dialysis patient, diuretics will not remove fluid. The fluid has to be taken off by ultrafiltration during [[proc.hemodialysis|hemodialysis]] or [[proc.continuous-renal-replacement-therapy|continuous renal replacement therapy]]; the job at the bedside is to support breathing and arrange it urgently.',
            ],
          },
        ],
        checks: [
          check(`${EMERG}.fluid-overload-and-no-urine`, 1, 'Urine output', 'interpretation', 1,
            'A patient has passed no urine for 10 hours. A bladder scan shows an almost empty bladder. What does this tell you?',
            [
              'The patient has acute urinary retention and needs a catheter',
              'The bladder scanner must be faulty',
              'The kidneys are making little urine or both ureters are blocked; the problem is above the bladder',
              'The patient is well hydrated',
            ],
            2,
            'Retention gives a full bladder. An empty bladder with no urine passed means urine is not reaching it, so perfusion, intrinsic kidney injury or upper-tract obstruction must be considered.',
            ['find.oliguria', 'proc.bladder-scan', 'cond.acute-kidney-injury'], [KDIGO_AKI]),
          check(`${EMERG}.fluid-overload-and-no-urine`, 2, 'Fluid overload', 'decision', 2,
            'An anuric hemodialysis patient arrives breathless with crackles to the mid-zones and low oxygen saturation after missing a session. Besides supporting breathing, what will actually remove the fluid?',
            [
              'Ultrafiltration by urgent dialysis',
              'Repeated doses of a loop diuretic',
              'A potassium binder',
              'An intravenous fluid challenge to improve kidney perfusion',
            ],
            0,
            'A diuretic needs working nephrons to act on. With no urine production, fluid can only be removed by ultrafiltration, so dialysis is arranged while oxygen and positive-pressure support buy time.',
            ['find.fluid-overload', 'cond.pulmonary-edema', 'proc.hemodialysis', 'cpap-niv'], [KDIGO_AKI]),
          check(`${EMERG}.fluid-overload-and-no-urine`, 3, 'Urinary retention', 'safety', 2,
            'A man drains a very large volume when catheterized after two days of retention. What should be watched for over the next hours?',
            [
              'Nothing: once the bladder is empty the problem is over',
              'Very large urine volumes with falling blood pressure and electrolyte loss (post-obstructive diuresis)',
              'Immediate fluid overload, so fluids must be restricted',
              'A rapid rise in serum sodium from the catheter',
            ],
            1,
            'After prolonged obstruction the kidneys can pass large volumes of dilute urine; output, blood pressure and electrolytes are monitored and losses replaced only as needed.',
            ['cond.urinary-retention', 'proc.urinary-catheterization', 'cond.obstructive-uropathy'], [OPENSTAX]),
        ],
        summary: [
          'Scan the bladder: full means retention and a catheter; empty means the problem is in or above the kidneys.',
          'After relieving a long obstruction, watch for post-obstructive diuresis.',
          'Fluid overload that threatens breathing needs upright posture, oxygen and pressure support; removal is by diuretic only if the kidneys can respond, otherwise by dialysis.',
        ],
      },
      // 5 ─ obstructed infected kidney
      {
        id: `${EMERG}.obstructed-infected-kidney`,
        title: 'Obstructed, infected kidney',
        objectives: [
          'Explain why infection above a blocked ureter is a surgical emergency.',
          'Recognize the combination of findings that should raise the alarm in a patient with a stone.',
          'State why drainage comes before definitive stone treatment.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Pus under pressure',
            body: [
              'A [[cond.kidney-stones|stone]] lodged in the [[anat.ureters|ureter]] usually causes pain and little else. If the urine trapped above it is infected, the kidney becomes a closed, pressurized space full of bacteria.',
              'Pressure pushes bacteria and their toxins into the blood. [[cond.sepsis|Sepsis]] and [[cond.septic-shock|septic shock]] can develop within hours, and the kidney itself can be destroyed.',
              'Antibiotics reach a blocked, poorly perfused kidney badly. They are necessary, but they do not replace drainage.',
              'Stones are the usual cause; strictures, tumors and pregnancy can obstruct the same way ([[cond.obstructive-uropathy|obstructive uropathy]]).',
            ],
          },
          {
            title: 'Recognizing it',
            body: [
              'Suspect it when [[find.flank-pain|flank pain]] or known stone disease comes with fever, rigors, a fast heart rate, low blood pressure, confusion, or [[find.costovertebral-angle-tenderness|costovertebral angle tenderness]] that seems out of proportion.',
              'Older, diabetic, immunosuppressed or pregnant patients may have few symptoms. A single kidney or a transplant raises the stakes further.',
              'Tests: [[lab.urinalysis|urinalysis]] and urine culture, [[lab.blood-culture|blood cultures]], [[lab.lactate|lactate]], [[lab.creatinine|creatinine]] and a blood count. Urine below the blockage can look clean, so a negative dipstick does not exclude infection above it.',
              'Imaging shows the obstruction: [[proc.renal-ultrasound|ultrasound]] for hydronephrosis at the bedside, [[proc.ct-kidneys-ureters-bladder|non-contrast CT]] to find the stone and its level.',
            ],
          },
          {
            title: 'Priorities',
            body: [
              'Treat as sepsis: early cultures, prompt broad antibiotics per local guidance ([[drug.antibiotics-urinary]]), fluids for poor perfusion and close monitoring ([[proc.sepsis-bundle|sepsis bundle]]).',
              'Call urology early. The kidney is decompressed urgently by a ureteral stent placed from below or a [[proc.nephrostomy|percutaneous nephrostomy]] placed through the skin; which is chosen depends on the patient and local expertise.',
              'Breaking up or removing the stone ([[proc.lithotripsy|lithotripsy or ureteroscopy]]) waits until the infection has been treated, because working on a stone in infected urine can worsen sepsis.',
              'Patients can deteriorate briefly after drainage as bacteria enter the blood, so observation continues.',
            ],
          },
        ],
        checks: [
          check(`${EMERG}.obstructed-infected-kidney`, 1, 'Stones and infection', 'decision', 2,
            'A woman with a known ureteral stone develops fever, rigors and a falling blood pressure. Imaging shows hydronephrosis. Besides antibiotics and resuscitation, what is needed?',
            [
              'Stronger pain relief and discharge with a urine strainer',
              'Immediate shock-wave lithotripsy to break the stone',
              'Observation for 48 hours to see whether the stone passes',
              'Urgent drainage of the kidney by ureteral stent or nephrostomy',
            ],
            3,
            'Infection behind an obstruction needs source control: the collecting system is decompressed urgently, and definitive stone treatment is delayed until the infection has resolved.',
            ['cond.kidney-stones', 'cond.pyelonephritis', 'proc.nephrostomy', 'cond.sepsis'], [STONES_SURGICAL]),
          check(`${EMERG}.obstructed-infected-kidney`, 2, 'Stones and infection', 'interpretation', 2,
            'Why can the urine dipstick be negative in a patient with an infected, completely obstructed kidney?',
            [
              'Dipsticks cannot detect white cells',
              'Infected urine is trapped above the blockage, and the urine reaching the bladder comes from the other kidney',
              'Fever destroys the nitrite on the test pad',
              'Kidney infection never changes the urine',
            ],
            1,
            'With complete obstruction the infected urine does not drain to the bladder, so a clean sample does not exclude infection above the stone.',
            ['lab.urinalysis', 'cond.obstructive-uropathy', 'cond.pyelonephritis'], [STONES_SURGICAL]),
          check(`${EMERG}.obstructed-infected-kidney`, 3, 'Stones and infection', 'recall', 1,
            'Why are antibiotics alone not enough for an infected obstructed kidney?',
            [
              'The trapped infected urine is under pressure and antibiotics penetrate poorly, so the infection keeps seeding the blood until it is drained',
              'Antibiotics do not work against urinary bacteria',
              'Antibiotics dissolve the stone and release more bacteria',
              'Antibiotics are only effective when given by mouth',
            ],
            0,
            'An undrained collection behaves like an abscess: source control is what stops the ongoing spread, with antibiotics as the necessary partner.',
            ['cond.obstructive-uropathy', 'drug.antibiotics-urinary', 'proc.nephrostomy'], [STONES_SURGICAL, SSC]),
        ],
        summary: [
          'Stone plus fever or signs of sepsis is an emergency until proved otherwise.',
          'Give sepsis care and antibiotics, but the kidney must be drained urgently by stent or nephrostomy.',
          'The stone itself is dealt with later, once the infection is controlled.',
        ],
      },
      // 6 ─ missed dialysis
      {
        id: `${EMERG}.missed-dialysis-and-complications`,
        title: 'Missed dialysis and dialysis complications',
        objectives: [
          'Predict the three main dangers of a missed dialysis session.',
          'Recognize common complications during and after hemodialysis and peritoneal dialysis.',
          'Describe how to protect a dialysis access and what findings need urgent review.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'What builds up between sessions',
            body: [
              'A person with [[cond.end-stage-kidney-disease|end-stage kidney disease]] on [[proc.hemodialysis|hemodialysis]] typically dialyzes three times a week. Between sessions, everything the kidneys would have removed accumulates.',
              'Potassium: [[hyperkalemia]] can cause weakness, a slow pulse or sudden cardiac arrest. Any dialysis patient who is weak, slow or collapsed needs an ECG early.',
              'Salt and water: [[find.fluid-overload|fluid overload]] with high blood pressure and [[cond.pulmonary-edema|pulmonary edema]].',
              'Acid and wastes: [[find.metabolic-acidosis|metabolic acidosis]] and [[find.uremia|uremia]] with nausea, confusion, or chest pain from pericarditis ([[acute-pericarditis]]), which can progress to [[cardiac-tamponade|tamponade]].',
              'The longest gap in the weekly schedule is the highest-risk period even without a missed session.',
            ],
          },
          {
            title: 'Problems during and after hemodialysis',
            body: [
              'Low blood pressure during a session (intradialytic hypotension) is the most common: fluid is removed from the blood faster than it refills from the tissues. Staff slow or stop fluid removal, lay the patient back and look for other causes such as bleeding, infection or a heart problem.',
              'Muscle cramps, headache and nausea are common. Dialysis disequilibrium (headache, confusion, rarely seizures) can follow rapid removal of urea, mainly in first sessions.',
              'Bleeding from the needle sites is prolonged by the anticoagulant used in the circuit. Fever or rigors during dialysis suggests bloodstream infection, especially with a dialysis catheter.',
              'Chest pain, breathlessness or collapse on dialysis is managed as in any patient, with the team stopping the session safely.',
            ],
          },
          {
            title: 'Protecting the access',
            body: [
              'The [[proc.dialysis-access|dialysis access]] is the lifeline: a fistula or graft in the arm, or a tunneled central venous catheter.',
              'A working fistula has a buzz you can feel (thrill) and hear (bruit). Loss of the thrill suggests clotting and needs same-day vascular review.',
              'Avoid blood pressure cuffs, tourniquets, needles and intravenous lines in the fistula arm unless there is no alternative in a life-threatening emergency.',
              'Bleeding from a fistula can be heavy: apply firm, direct pressure with a fingertip-sized pad over the bleeding point and call for help. Redness, pus or pain at any access is infection until proved otherwise.',
            ],
          },
          {
            title: 'Peritoneal dialysis',
            body: [
              '[[proc.peritoneal-dialysis|Peritoneal dialysis]] is done daily at home through a catheter in the abdomen. The key emergency is peritonitis: cloudy drained fluid, abdominal pain, sometimes fever.',
              'The cloudy bag is the specimen: it goes with the patient for cell count and culture, and the dialysis unit is contacted early.',
              'Poor drainage, leaks and exit-site infection are the other common problems.',
            ],
          },
        ],
        checks: [
          check(`${EMERG}.missed-dialysis-and-complications`, 1, 'Dialysis', 'decision', 1,
            'A hemodialysis patient who missed two sessions is weak with a slow, irregular pulse. Which test is most urgent?',
            [
              'A urine dipstick',
              'A chest radiograph',
              'A 12-lead ECG with cardiac monitoring, looking for signs of hyperkalemia',
              'A kidney ultrasound',
            ],
            2,
            'Weakness and a slow pulse after missed dialysis suggest hyperkalemia, which can be acted on from the ECG before the laboratory result returns.',
            ['hyperkalemia', 'cond.end-stage-kidney-disease', 'tool.ecg-12-lead'], [KDIGO_K]),
          check(`${EMERG}.missed-dialysis-and-complications`, 2, 'Dialysis access', 'safety', 1,
            'Which action protects an arm with a dialysis fistula?',
            [
              'Using that arm for routine blood pressure measurement so readings are consistent',
              'Placing intravenous lines in the fistula because it is a large vessel',
              'Applying a tourniquet above the fistula before taking blood',
              'Avoiding cuffs, tourniquets and needles in that arm and checking for a thrill',
            ],
            3,
            'Compression and needle injury can clot or damage a fistula; the thrill shows that blood is flowing through it.',
            ['proc.dialysis-access', 'proc.hemodialysis'], [KDOQI_ACCESS]),
          check(`${EMERG}.missed-dialysis-and-complications`, 3, 'Dialysis', 'interpretation', 2,
            'A patient on peritoneal dialysis reports abdominal pain and notices the drained fluid is cloudy. What is the most likely problem?',
            [
              'Peritonitis related to the dialysis catheter',
              'Normal fluid appearance after a large meal',
              'Intradialytic hypotension',
              'Dialysis disequilibrium',
            ],
            0,
            'Cloudy effluent with abdominal pain is the typical presentation of peritoneal dialysis peritonitis; the fluid is sent for cell count and culture and the dialysis unit is contacted.',
            ['proc.peritoneal-dialysis', 'cond.end-stage-kidney-disease'], [OPENSTAX]),
        ],
        summary: [
          'Missed dialysis means potassium, fluid and acid: get an ECG early and expect pulmonary edema.',
          'During dialysis, low blood pressure is the commonest problem; fever suggests access infection.',
          'Protect the fistula arm, check the thrill, press directly on a bleeding access, and treat cloudy peritoneal fluid as peritonitis.',
        ],
      },
    ],
  },
  // ─── Course 5: Renal diagnostics and treatment ────────────────────────────
  {
    id: DIAG,
    system: 'renal',
    title: 'Renal diagnostics and treatment',
    summary:
      'How the kidney and urinary tract are imaged, how intravenous fluids and diuretics are chosen and watched, how a blocked system is drained, and how dialysis and transplantation replace lost kidney function. The lessons explain what each tool does and what to monitor, not how to prescribe it.',
    audience:
      'Learners who have completed the foundations and assessment courses. Suited to nursing and medical students, paramedics and ward or emergency staff who look after patients having these tests and treatments.',
    level: 'core',
    prerequisites: ['renal.course.foundations', 'renal.course.assessment'],
    sources: [KDIGO_AKI, KDIGO_CKD, CONTRAST, CAUTI, KDOQI_ACCESS, STONES_SURGICAL, OPENSTAX],
    review: 'draft',
    lessons: [
      // 1 ─ imaging
      {
        id: `${DIAG}.imaging`,
        title: 'Ultrasound, CT and when to image',
        objectives: [
          'Match the clinical question to ultrasound, non-contrast CT, cystoscopy or biopsy.',
          'List what an ultrasound of the kidneys and bladder can and cannot show.',
          'Explain how the risk of contrast to the kidney is weighed against the need for the scan.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Start with the question',
            body: [
              'Imaging answers a question; it does not replace history, examination, [[lab.creatinine|creatinine]] and [[lab.urinalysis|urinalysis]]. The common questions are: is there obstruction, is there a stone, is the bladder emptying, are the kidneys chronically damaged, and is there a mass.',
              'Choose the test that answers the question with the least harm: no radiation and no contrast where that is enough.',
            ],
          },
          {
            title: 'Ultrasound',
            body: [
              '[[proc.renal-ultrasound|Kidney and bladder ultrasound]] uses sound waves: no radiation, no contrast, and it can be done at the bedside and in pregnancy.',
              'It shows hydronephrosis (a dilated [[anat.renal-pelvis-and-calyces|collecting system]], the sign of obstruction), kidney size and texture, cysts and many masses, and bladder volume before and after voiding.',
              'Small kidneys with a thin, bright cortex suggest long-standing disease ([[cond.chronic-kidney-disease|chronic kidney disease]]); normal-sized kidneys with a raised creatinine fit a more recent problem, with exceptions such as diabetes and [[cond.polycystic-kidney-disease|polycystic kidneys]].',
              'Limits: small stones and stones in the mid-ureter are often missed, results depend on the operator and the patient’s build, and early obstruction or obstruction in a volume-depleted patient may show little dilatation.',
              'A [[proc.bladder-scan|bladder scanner]] is a simplified automated ultrasound that only estimates bladder volume.',
            ],
          },
          {
            title: 'CT and contrast',
            body: [
              '[[proc.ct-kidneys-ureters-bladder|Non-contrast CT]] shows almost all [[cond.kidney-stones|stones]], their size and level, and signs of obstruction, and may show another cause of the pain. Its cost is ionizing radiation, which matters most in young patients, repeat scans and pregnancy, where ultrasound is preferred first.',
              'Contrast-enhanced CT is needed for questions about masses, blood vessels, trauma and many abdominal emergencies. Iodinated contrast can be followed by a creatinine rise ([[cond.contrast-associated-kidney-injury|contrast-associated acute kidney injury]]).',
              'Current consensus is that the risk from intravenous contrast is lower than was once taught and is concentrated in patients with severely reduced [[lab.egfr|eGFR]] or acute kidney injury. A scan that is needed to find a life-threatening diagnosis should not be withheld on kidney grounds alone; the decision is shared between the clinician and radiology.',
              'Sensible precautions: know the kidney function when time allows, avoid volume depletion, and review other nephrotoxic medicines.',
            ],
          },
          {
            title: 'Looking inside and taking tissue',
            body: [
              '[[proc.cystoscopy|Cystoscopy]] passes a camera through the [[anat.urethra|urethra]] to inspect the bladder lining. It is central to investigating visible [[find.hematuria|hematuria]] and suspected [[cond.bladder-cancer|bladder cancer]], which imaging can miss.',
              '[[proc.kidney-biopsy|Kidney biopsy]] takes a core of tissue through the back under ultrasound guidance when the type of glomerular or interstitial disease will change treatment, for example in [[cond.nephrotic-syndrome|nephrotic syndrome]] or unexplained intrinsic kidney injury. Bleeding is the main risk, so blood pressure and clotting are checked first.',
            ],
          },
        ],
        checks: [
          check(`${DIAG}.imaging`, 1, 'Imaging', 'decision', 1,
            'A pregnant woman has flank pain suggesting a kidney stone. Which imaging test is usually tried first?',
            [
              'Non-contrast CT of the abdomen and pelvis',
              'Kidney and bladder ultrasound',
              'Contrast-enhanced CT',
              'Cystoscopy',
            ],
            1,
            'Ultrasound uses no ionizing radiation and can show hydronephrosis, so it is the usual first test in pregnancy; CT is reserved for cases where it is essential.',
            ['proc.renal-ultrasound', 'proc.ct-kidneys-ureters-bladder', 'cond.kidney-stones'], [STONES_SURGICAL]),
          check(`${DIAG}.imaging`, 2, 'Imaging', 'interpretation', 2,
            'An ultrasound in a patient with a raised creatinine shows two small kidneys with thin, bright cortex. What does this suggest?',
            [
              'Acute obstruction of both ureters',
              'A normal study',
              'Acute tubular necrosis that began this week',
              'Long-standing kidney disease',
            ],
            3,
            'Shrunken, echogenic kidneys reflect scarring over months to years; acute problems usually leave kidney size normal, and obstruction shows a dilated collecting system.',
            ['proc.renal-ultrasound', 'cond.chronic-kidney-disease'], [KDIGO_CKD]),
          check(`${DIAG}.imaging`, 3, 'Imaging', 'safety', 2,
            'A patient with reduced kidney function may have a life-threatening abdominal emergency that needs a contrast-enhanced CT to diagnose. Which statement reflects current consensus?',
            [
              'The need for the scan is weighed against a contrast risk that is lower than once taught; a necessary scan is not withheld on kidney grounds alone',
              'Contrast must never be given when the eGFR is below the reference interval',
              'Contrast has no effect on the kidney, so kidney function need not be considered',
              'The scan should be delayed until the creatinine returns to baseline',
            ],
            0,
            'Consensus statements describe the risk as real but smaller than historically believed and concentrated at very low eGFR or in acute kidney injury; missing a lethal diagnosis is usually the greater harm.',
            ['cond.contrast-associated-kidney-injury', 'lab.egfr'], [CONTRAST]),
        ],
        summary: [
          'Ultrasound first for obstruction, bladder emptying and kidney size; non-contrast CT for stones.',
          'Contrast risk is weighed, not treated as an absolute bar.',
          'Cystoscopy looks at the bladder lining; biopsy names intrinsic kidney disease when that changes treatment.',
        ],
      },
      // 2 ─ IV fluids
      {
        id: `${DIAG}.intravenous-fluids`,
        title: 'Choosing and monitoring intravenous fluids',
        objectives: [
          'State the reason a fluid is being given: resuscitation, replacement or maintenance.',
          'Predict where an isotonic crystalloid, a hypotonic fluid and a hypertonic fluid distribute in the body.',
          'List what to monitor so that fluid helps without causing overload or electrolyte harm.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'A fluid is a drug',
            body: [
              '[[proc.intravenous-fluid-therapy|Intravenous fluid]] has an indication, a dose, adverse effects and a stopping point. The first question is why it is being given.',
              'Resuscitation: restoring the circulation in shock or severe [[find.hypovolemia|volume depletion]], given quickly and reassessed after each amount.',
              'Replacement: making up a deficit or continuing losses (vomiting, diarrhea, drains, burns), matched to what is being lost.',
              'Maintenance: meeting daily water and electrolyte needs in someone who cannot eat or drink. If the patient can drink safely, the gut is the better route.',
            ],
          },
          {
            title: 'Where the fluid goes',
            body: [
              'Body water sits about two thirds inside cells and one third outside; the outside part is mostly between cells, with roughly a quarter of it in the plasma ([[phys.body-fluid-compartments|body fluid compartments]]).',
              'Isotonic [[drug.crystalloids|crystalloids]] (0.9% sodium chloride, balanced solutions such as lactated Ringer’s) stay outside cells because their sodium keeps the water there. Only a fraction remains in the blood vessels; the rest moves into the tissues, which is why large volumes cause [[find.edema|edema]].',
              'Fluids that are effectively free water once their glucose is used (5% dextrose) spread across all body water, so they expand the circulation very little and lower [[lab.sodium|sodium]]. Hypotonic fluid given to an ill patient with high ADH is a classic cause of hospital-acquired [[cond.hyponatremia|hyponatremia]].',
              '[[drug.hypertonic-saline|Hypertonic saline]] draws water out of cells; it is a specialist treatment for severe symptomatic hyponatremia and raised pressure in the skull.',
              '[[drug.albumin-and-colloids|Albumin and other colloids]] contain large molecules intended to stay in the vessels. Albumin has specific uses (for example in cirrhosis); for general resuscitation crystalloids are the usual first choice.',
            ],
          },
          {
            title: 'Saline or balanced',
            body: [
              '0.9% sodium chloride contains much more chloride than plasma. Large volumes can cause a high [[lab.chloride|chloride]] with a [[find.metabolic-acidosis|metabolic acidosis]].',
              'Balanced solutions are closer to plasma. Many guidelines now favor them for large-volume resuscitation, while saline keeps roles such as in brain injury and with a low chloride from vomiting. Practice varies; follow local guidance.',
            ],
          },
          {
            title: 'Monitoring',
            body: [
              'Before and after each bolus: heart rate, blood pressure, capillary refill, mental state, urine output and breathing ([[proc.volume-status-assessment|volume status assessment]]). No response, or new [[find.crackles|crackles]], means stop and rethink.',
              'Daily: weight, intake and output ([[proc.fluid-balance-monitoring|fluid balance chart]]) and a [[panel.bmp|basic metabolic panel]]. Weight is often the most honest measure.',
              'Extra caution in heart failure, [[cond.chronic-kidney-disease|kidney disease]] and older adults, who tolerate excess poorly ([[find.fluid-overload|volume overload]]).',
            ],
          },
        ],
        activity: {
          id: 'tool.fluid-sodium-lab',
          prompt:
            'Give the teaching infusion "isotonic crystalloid" and note which compartments expand. Reset and give "hypotonic fluid". Compare how much of each stays in the plasma box and what happens to the modeled sodium.',
        },
        checks: [
          check(`${DIAG}.intravenous-fluids`, 1, 'Intravenous fluids', 'recall', 1,
            'Where does most of an infused isotonic crystalloid end up after it has distributed?',
            [
              'Inside cells',
              'Entirely within the blood vessels',
              'In the extracellular space, most of it in the tissues between cells rather than in the plasma',
              'In the bladder within minutes',
            ],
            2,
            'Sodium holds the water outside cells, and the extracellular space is mostly interstitial, so only a fraction stays in the circulation and the rest can appear as edema.',
            ['drug.crystalloids', 'phys.body-fluid-compartments', 'find.edema'], [OPENSTAX]),
          check(`${DIAG}.intravenous-fluids`, 2, 'Intravenous fluids', 'safety', 2,
            'Why is routine maintenance with hypotonic fluid a recognized hazard in acutely ill hospital patients?',
            [
              'It raises the serum potassium',
              'Illness, pain and nausea raise ADH, so the free water is retained and the serum sodium falls',
              'It causes a high chloride and acidosis',
              'It stays entirely in the plasma and overloads the heart',
            ],
            1,
            'Hypotonic fluid supplies free water; when ADH is high the kidney cannot excrete it and hyponatremia develops, which is why sodium is monitored in patients on maintenance fluids.',
            ['cond.hyponatremia', 'phys.water-balance', 'proc.intravenous-fluid-therapy'], [HYPONATREMIA]),
          check(`${DIAG}.intravenous-fluids`, 3, 'Intravenous fluids', 'decision', 2,
            'After a second fluid bolus a patient’s blood pressure is unchanged and new crackles are heard at the lung bases. What is the best next step?',
            [
              'Give a third, larger bolus',
              'Switch to a hypotonic fluid',
              'Start maintenance fluid at a higher rate',
              'Stop further boluses and reassess the cause of the low blood pressure',
            ],
            3,
            'No improvement plus signs of lung congestion means more fluid is likely to harm; the cause of shock and other treatments need reconsidering.',
            ['proc.intravenous-fluid-therapy', 'find.fluid-overload', 'proc.volume-status-assessment'], [SSC]),
        ],
        summary: [
          'Name the purpose first: resuscitation, replacement or maintenance.',
          'Isotonic crystalloid expands the space outside cells; free water spreads everywhere and lowers sodium.',
          'Reassess after every bolus, and track weight, fluid balance and electrolytes daily.',
        ],
      },
      // 3 ─ diuretics
      {
        id: `${DIAG}.diuretics`,
        title: 'Diuretics and where they act',
        objectives: [
          'Place each diuretic class on the nephron segment where it acts.',
          'Predict the main electrolyte effects of loop, thiazide and potassium-sparing diuretics from their site of action.',
          'List what to monitor in a patient taking a diuretic.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'One idea: block sodium, water follows',
            body: [
              'Most diuretics block a sodium transporter in one segment of the [[anat.nephron|nephron]]. Sodium that is not reabsorbed stays in the tubule and holds water with it ([[phys.tubular-reabsorption-and-secretion|tubular transport]]).',
              'The earlier and larger the sodium-reabsorbing step that is blocked, the stronger the effect, although segments downstream reabsorb part of what arrives and blunt it.',
              'Most diuretics act from inside the tubule and must be secreted into it, so they work less well when kidney function is low.',
            ],
          },
          {
            title: 'Class by segment',
            body: [
              '[[anat.proximal-tubule|Proximal tubule]]: SGLT2 inhibitors such as [[empagliflozin]] block glucose and sodium uptake; their diuretic effect is mild, and they are used mainly to protect the heart and kidneys. Carbonic anhydrase inhibitors act here too and cause bicarbonate loss.',
              'Thick ascending limb of the [[anat.loop-of-henle|loop of Henle]]: loop diuretics such as [[furosemide]] block the sodium–potassium–chloride transporter. They are the most powerful class and also weaken the kidney’s ability to concentrate urine ([[phys.urine-concentration|countercurrent mechanism]]).',
              '[[anat.distal-tubule|Distal convoluted tubule]]: [[drug.thiazide-diuretics|thiazides]] block the sodium–chloride transporter. They are weaker, longer acting and mainly used for high blood pressure.',
              '[[anat.collecting-duct|Collecting duct]]: potassium-sparing drugs either block aldosterone ([[spironolactone]]) or block the sodium channel directly. They are weak diuretics but reduce potassium and acid loss.',
            ],
          },
          {
            title: 'Predicting the side effects',
            body: [
              'Loop and thiazide diuretics deliver more sodium to the collecting duct, where it is exchanged for potassium and hydrogen ions: expect a low potassium ([[cond.hypokalemia|hypokalemia]]) and a [[find.metabolic-alkalosis|metabolic alkalosis]], and often a low magnesium ([[cond.hypomagnesemia|hypomagnesemia]]).',
              'Calcium differs: loop diuretics increase calcium loss in urine, thiazides reduce it. Thiazides are also a leading drug cause of [[cond.hyponatremia|hyponatremia]], especially in older adults.',
              'Potassium-sparing drugs do the opposite on potassium: [[hyperkalemia]], particularly with kidney disease or other [[phys.raas|renin–angiotensin–aldosterone]] blockers.',
              'All can cause [[find.hypovolemia|volume depletion]] and a prerenal rise in creatinine if they remove more fluid than the patient has to spare.',
            ],
          },
          {
            title: 'What to watch',
            body: [
              'Daily weight, urine output, lying and standing blood pressure, and a [[panel.bmp|basic metabolic panel]] for sodium, potassium and creatinine; magnesium where relevant.',
              'Timing matters to patients: a dose late in the day means night-time urination and falls.',
              'This lesson gives no doses or drug choices for a patient; those follow the prescriber, the drug label and local protocol.',
            ],
          },
        ],
        activity: {
          id: 'tool.nephron-transport-lab',
          prompt:
            'Apply each diuretic class in turn and watch which segment lights up. For loop, thiazide and potassium-sparing drugs, note the direction of the potassium and acid arrows and explain the difference from the site of action.',
        },
        checks: [
          check(`${DIAG}.diuretics`, 1, 'Diuretics', 'recall', 1,
            'Where do loop diuretics such as furosemide act?',
            [
              'On the sodium–potassium–chloride transporter in the thick ascending limb of the loop of Henle',
              'On the sodium–chloride transporter in the distal convoluted tubule',
              'On aldosterone receptors in the collecting duct',
              'On the glomerular filtration barrier',
            ],
            0,
            'Loop diuretics block the transporter of the thick ascending limb, a segment that reabsorbs a large share of filtered sodium, which explains their potency.',
            ['furosemide', 'anat.loop-of-henle', 'tool.nephron-transport-lab'], [OPENSTAX]),
          check(`${DIAG}.diuretics`, 2, 'Diuretics', 'interpretation', 2,
            'A patient taking an aldosterone blocker together with an ACE inhibitor has reduced kidney function. Which electrolyte problem is the main concern?',
            [
              'Low potassium',
              'Low calcium',
              'High potassium',
              'High magnesium',
            ],
            2,
            'Blocking aldosterone reduces potassium secretion in the collecting duct; combined with another renin–angiotensin blocker and reduced kidney function, hyperkalemia is the predictable risk.',
            ['spironolactone', 'lisinopril', 'hyperkalemia', 'phys.potassium-balance'], [KDIGO_K]),
          check(`${DIAG}.diuretics`, 3, 'Diuretics', 'interpretation', 2,
            'Why do loop and thiazide diuretics tend to lower serum potassium?',
            [
              'They block potassium absorption from the gut',
              'They move potassium into cells',
              'They reduce aldosterone release',
              'More sodium and flow reach the collecting duct, where sodium uptake drives potassium secretion',
            ],
            3,
            'Sodium that escapes reabsorption upstream is taken up in the collecting duct in exchange for potassium (and hydrogen ions), and volume loss raises aldosterone, which adds to the effect.',
            ['cond.hypokalemia', 'drug.thiazide-diuretics', 'anat.collecting-duct'], [OPENSTAX]),
        ],
        summary: [
          'Each class blocks sodium reabsorption in one segment: proximal, loop, distal or collecting duct.',
          'Loop and thiazide drugs waste potassium; potassium-sparing drugs retain it.',
          'Monitor weight, blood pressure, sodium, potassium and creatinine.',
        ],
      },
      // 4 ─ catheters and drainage
      {
        id: `${DIAG}.relieving-obstruction`,
        title: 'Catheters, nephrostomy and relieving obstruction',
        objectives: [
          'Match the level of a urinary obstruction to the device that drains it.',
          'State the accepted reasons for a urinary catheter and why it should be removed as soon as possible.',
          'Describe basic care and warning signs for a nephrostomy tube or ureteral stent.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'The level decides the drain',
            body: [
              'Urine flows kidney, [[anat.ureters|ureter]], [[anat.bladder|bladder]], [[anat.urethra|urethra]]. A drain must sit above the blockage ([[cond.obstructive-uropathy|obstructive uropathy]]).',
              'Blockage at or below the bladder outlet (for example [[cond.benign-prostatic-hyperplasia|prostate enlargement]]): a urethral catheter, or a suprapubic catheter placed through the lower abdominal wall when the urethra cannot be used.',
              'Blockage of a ureter (stone, stricture, tumor): a ureteral stent placed from the bladder with a cystoscope, or a [[proc.nephrostomy|percutaneous nephrostomy]] placed through the skin of the back into the kidney under imaging.',
              'A [[proc.bladder-scan|bladder scan]] and [[proc.renal-ultrasound|ultrasound]] identify the level before a device is chosen.',
            ],
          },
          {
            title: 'Urinary catheters',
            body: [
              'Accepted reasons for [[proc.urinary-catheterization|catheterization]] include [[cond.urinary-retention|acute retention]] or obstruction, accurate hourly urine measurement in critical illness, some operations, and comfort at the end of life. Incontinence alone and convenience are not reasons.',
              'Every catheter day adds risk of catheter-associated urinary infection, a common [[cond.healthcare-associated-infection|healthcare-associated infection]]. Insert with aseptic technique, keep a closed system with the bag below the bladder and off the floor, secure the tube, and review the need daily.',
              'Bacteria in the urine of a catheterized patient without symptoms is expected and is usually not treated; treatment is for symptoms or signs of infection.',
              'Do not force a catheter against resistance and never inflate the balloon unless urine is draining: a balloon inflated in the urethra causes injury. Blood at the urethral opening after pelvic trauma means stop and ask for specialist help.',
            ],
          },
          {
            title: 'Nephrostomy tubes and stents',
            body: [
              'A nephrostomy drains one kidney to a bag on the flank. Record its output separately, keep the dressing secure and the tube free of kinks, and flush only as instructed by the team that placed it.',
              'Warning signs: no drainage, a tube that has moved or fallen out, fever or rigors, heavy bleeding, or new flank pain. A displaced tube needs urgent review because the track can close quickly.',
              'A ureteral stent is internal, running from kidney to bladder. Frequency, urgency, flank discomfort on voiding and some blood in the urine are common. Stents are temporary and must be removed or exchanged on schedule; a forgotten stent can encrust and block.',
              'Drainage treats the pressure, not the cause. Stones are dealt with later by [[proc.lithotripsy|lithotripsy or ureteroscopy]], and other causes by their own treatment.',
            ],
          },
        ],
        checks: [
          check(`${DIAG}.relieving-obstruction`, 1, 'Relieving obstruction', 'decision', 2,
            'A stone is blocking the left ureter and the urine above it is infected. Which device can drain the kidney?',
            [
              'A urethral catheter',
              'A suprapubic catheter',
              'A percutaneous nephrostomy or a ureteral stent',
              'A bladder scanner',
            ],
            2,
            'The drain has to be above the blockage. Bladder catheters drain only the bladder; a nephrostomy or stent bypasses the blocked ureter.',
            ['proc.nephrostomy', 'cond.obstructive-uropathy', 'cond.kidney-stones'], [STONES_SURGICAL]),
          check(`${DIAG}.relieving-obstruction`, 2, 'Urinary catheters', 'safety', 1,
            'Which measure most reduces catheter-associated urinary infection?',
            [
              'Giving antibiotics to every catheterized patient',
              'Using a catheter only for an accepted reason and removing it as soon as it is no longer needed',
              'Disconnecting the bag daily to wash the tubing',
              'Hanging the drainage bag above the level of the bladder',
            ],
            1,
            'Risk rises with every day a catheter stays in, so avoiding unnecessary catheters and early removal matter most; the system stays closed and the bag stays below the bladder.',
            ['proc.urinary-catheterization', 'cond.healthcare-associated-infection'], [CAUTI]),
          check(`${DIAG}.relieving-obstruction`, 3, 'Relieving obstruction', 'safety', 2,
            'A patient’s nephrostomy tube has fallen out at home an hour ago. What is the right response?',
            [
              'Urgent review the same day, because the track can close quickly and the kidney is no longer draining',
              'Wait for the next routine clinic appointment',
              'Push the old tube back in through the skin',
              'Cover the site and increase oral fluids for a week',
            ],
            0,
            'A displaced nephrostomy leaves the kidney undrained and the track narrows within hours to days, so prompt replacement by the specialist team is needed; reinserting it blindly risks injury.',
            ['proc.nephrostomy', 'cond.obstructive-uropathy'], [OPENSTAX]),
        ],
        summary: [
          'Find the level of the blockage: bladder catheters for the outlet, stent or nephrostomy for the ureter.',
          'A catheter needs a reason, clean technique and a daily question: can it come out?',
          'Nephrostomies and stents need output charts, tube care and prompt review if they stop draining or move.',
        ],
      },
      // 5 ─ dialysis modalities
      {
        id: `${DIAG}.dialysis-modalities`,
        title: 'Hemodialysis, peritoneal dialysis and continuous therapy',
        objectives: [
          'Explain diffusion, convection and ultrafiltration in plain terms.',
          'Compare intermittent hemodialysis, peritoneal dialysis and continuous renal replacement therapy.',
          'List the usual reasons to start dialysis urgently.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'What dialysis does and does not replace',
            body: [
              'Dialysis replaces part of the kidney’s filtering: it removes wastes, potassium, acid and excess water. It does not replace the kidney’s hormone work, so anemia and bone disease need separate treatment.',
              'Diffusion: solutes move across a membrane from high to low concentration. Blood on one side, a prepared fluid (dialysate) on the other; potassium and urea leave the blood, bicarbonate enters.',
              'Ultrafiltration: pressure pushes water across the membrane, which is how excess fluid is removed. Convection: solutes are carried along with that water, which helps clear larger molecules.',
            ],
          },
          {
            title: 'Three ways to deliver it',
            body: [
              '[[proc.hemodialysis|Intermittent hemodialysis]]: blood is pumped through a filter outside the body ([[dev.dialysis-machine|dialysis machine and dialyzer]]) for a few hours, typically three times a week, through a fistula, graft or catheter ([[proc.dialysis-access|dialysis access]]). It is fast and efficient, but rapid fluid and solute shifts can drop the blood pressure.',
              '[[proc.peritoneal-dialysis|Peritoneal dialysis]]: dialysate is run into the abdomen through a soft catheter and the lining of the abdomen (peritoneum) acts as the membrane. Glucose in the fluid draws water out. It is done at home every day, is gentler on the circulation and preserves blood vessels, but depends on the patient or a carer and carries a risk of peritonitis.',
              '[[proc.continuous-renal-replacement-therapy|Continuous renal replacement therapy]]: a slow form run around the clock in intensive care through a central venous catheter. Slow removal is better tolerated by patients in shock; it needs anticoagulation of the circuit and specialist nursing.',
              'No approach has been shown to be best for every patient. The choice follows the patient’s stability, the problem to be solved, their life at home and what the unit can provide.',
            ],
          },
          {
            title: 'When dialysis is started urgently',
            body: [
              'In [[cond.acute-kidney-injury|acute kidney injury]] or [[cond.end-stage-kidney-disease|kidney failure]], the urgent reasons are complications that other treatment cannot control:',
              'refractory [[hyperkalemia]]; [[find.fluid-overload|fluid overload]] with [[cond.pulmonary-edema|pulmonary edema]] not responding to diuretics; severe [[find.metabolic-acidosis|metabolic acidosis]]; and [[find.uremia|uremic]] complications such as pericarditis or encephalopathy.',
              'Some poisonings (for example certain [[lab.toxic-alcohols|toxic alcohols]], lithium and severe [[lab.salicylate-level|salicylate]] toxicity) are treated with hemodialysis because the toxin is small enough to be removed.',
              'The creatinine or urea value alone is not the trigger; the timing of dialysis in acute kidney injury without these complications remains a matter of clinical judgment.',
            ],
          },
          {
            title: 'At the bedside',
            body: [
              'Before a session: weight, blood pressure, access check, and a review of medicines, since some drugs are removed by dialysis and are given afterward.',
              'After: weight again, blood pressure lying and standing, bleeding from the access, and how the patient feels. The "dry weight" is the target weight without excess fluid, set and revised by the dialysis team.',
            ],
          },
        ],
        checks: [
          check(`${DIAG}.dialysis-modalities`, 1, 'Dialysis', 'recall', 1,
            'In peritoneal dialysis, what serves as the dialysis membrane?',
            [
              'An artificial filter outside the body',
              'The lining of the abdominal cavity (peritoneum)',
              'The wall of the bladder',
              'The glomeruli of the remaining kidney tissue',
            ],
            1,
            'Dialysate dwells in the abdomen and exchange takes place across the peritoneum, with glucose in the fluid drawing water out.',
            ['proc.peritoneal-dialysis', 'proc.hemodialysis'], [OPENSTAX]),
          check(`${DIAG}.dialysis-modalities`, 2, 'Dialysis', 'decision', 2,
            'A patient in septic shock on vasopressors develops acute kidney injury with fluid overload. Why is continuous renal replacement therapy often chosen over intermittent hemodialysis?',
            [
              'It needs no vascular access',
              'It clears potassium faster than any other method',
              'It can be done at home',
              'Slow, continuous removal of fluid and solutes is better tolerated by an unstable circulation',
            ],
            3,
            'Continuous therapy removes fluid gradually over 24 hours, avoiding the rapid shifts that can worsen low blood pressure, though no modality has been shown to be superior for every patient.',
            ['proc.continuous-renal-replacement-therapy', 'cond.septic-shock', 'cond.acute-kidney-injury'], [KDIGO_AKI]),
          check(`${DIAG}.dialysis-modalities`, 3, 'Dialysis', 'interpretation', 2,
            'Which finding in acute kidney injury is a recognized reason for urgent dialysis?',
            [
              'Pulmonary edema from fluid overload that has not responded to diuretics',
              'A creatinine that is twice the baseline in a comfortable patient who is passing urine',
              'Mild ankle swelling',
              'A urine dipstick positive for protein',
            ],
            0,
            'Urgent dialysis is for complications that cannot otherwise be controlled: refractory fluid overload, hyperkalemia, severe acidosis and uremic complications, not a creatinine value by itself.',
            ['proc.hemodialysis', 'find.fluid-overload', 'cond.acute-kidney-injury'], [KDIGO_AKI]),
        ],
        summary: [
          'Dialysis clears solutes by diffusion and convection and removes water by ultrafiltration; it does not replace kidney hormones.',
          'Intermittent hemodialysis is fast, peritoneal dialysis is daily and home-based, continuous therapy is slow and suits unstable patients.',
          'Urgent reasons: uncontrolled potassium, fluid, acid or uremic complications, and some poisonings.',
        ],
      },
      // 6 ─ transplant
      {
        id: `${DIAG}.kidney-transplantation`,
        title: 'Kidney transplantation in outline',
        objectives: [
          'Describe where a transplanted kidney is placed and where its donors come from.',
          'Explain why lifelong immunosuppression is needed and what it costs the patient.',
          'Recognize findings in a transplant recipient that need urgent contact with the transplant team.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'The operation in outline',
            body: [
              '[[proc.kidney-transplant|Kidney transplantation]] is the preferred treatment for many people with [[cond.end-stage-kidney-disease|end-stage kidney disease]] who are fit for surgery: on average it offers longer survival and better quality of life than staying on dialysis.',
              'Kidneys come from living donors (a healthy person can live with one kidney) or deceased donors. Donor and recipient are matched for blood group and tissue type, and the recipient is tested for antibodies against the donor.',
              'The new kidney is placed low in the abdomen, in the groin area (iliac fossa), joined to the pelvic blood vessels and the [[anat.bladder|bladder]]. The person’s own kidneys are usually left in place. A transplant can therefore be felt, and is examined, in the lower abdomen and not in the flank.',
            ],
          },
          {
            title: 'Immunosuppression',
            body: [
              'The immune system recognizes the new kidney as foreign. Without treatment it attacks it ([[cond.transplant-rejection|transplant rejection]]).',
              'Recipients take a combination of [[drug.immunosuppressants|immunosuppressants]] for as long as the kidney works. Missed doses are a major cause of graft loss.',
              'Costs: more infections, including unusual ones ([[find.opportunistic-infections|opportunistic infections]]), a higher risk of some cancers (notably skin cancer), diabetes, high blood pressure, and kidney toxicity from some of the drugs themselves.',
              'Several of these drugs have narrow safe ranges and many interactions, so blood levels are measured ([[lab.drug-levels|drug levels]]) and any new medicine, including common antibiotics and antifungals, is checked with the transplant team or a pharmacist first.',
            ],
          },
          {
            title: 'When to call the transplant team',
            body: [
              'A rise in [[lab.creatinine|creatinine]], a fall in urine output, new swelling or a rise in blood pressure can signal rejection, obstruction, a blood-vessel problem, drug toxicity or infection of the graft. Rejection often has no symptoms, which is why regular blood tests matter.',
              'Fever in a transplant recipient is taken seriously even when the patient looks well: signs of infection are muted by immunosuppression. [[cond.urinary-tract-infection|Urinary infection]] is the most common infection and can involve the graft ([[cond.pyelonephritis|pyelonephritis]]).',
              'Pain or tenderness over the graft, vomiting or diarrhea that stops the patient keeping medicines down, and any plan to give contrast or a potentially nephrotoxic drug are also reasons for early contact.',
              'Never stop or hold immunosuppressants without transplant advice.',
            ],
          },
        ],
        checks: [
          check(`${DIAG}.kidney-transplantation`, 1, 'Transplantation', 'recall', 1,
            'Where would you examine for tenderness over a transplanted kidney?',
            [
              'In the flank, below the ribs at the back',
              'In the upper abdomen under the liver',
              'In the lower abdomen on one side, in the iliac fossa',
              'In the midline above the pubic bone',
            ],
            2,
            'The graft is placed in the iliac fossa and joined to pelvic vessels and the bladder; the native kidneys usually stay where they are.',
            ['proc.kidney-transplant', 'anat.kidneys'], [OPENSTAX]),
          check(`${DIAG}.kidney-transplantation`, 2, 'Transplantation', 'safety', 2,
            'A kidney transplant recipient has a mild fever and feels slightly unwell but looks comfortable. What is the safest interpretation?',
            [
              'Possible serious infection, because immunosuppression blunts the usual signs; assess promptly and involve the transplant team',
              'A minor viral illness that needs no assessment',
              'A normal reaction to immunosuppressant medicines',
              'A sign that the immunosuppressants should be stopped at home',
            ],
            0,
            'Immunosuppressed patients can have severe infection with few signs, so fever is assessed early; stopping immunosuppression without advice risks rejection.',
            ['proc.kidney-transplant', 'drug.immunosuppressants', 'find.opportunistic-infections'], [OPENSTAX]),
          check(`${DIAG}.kidney-transplantation`, 3, 'Transplantation', 'safety', 2,
            'Why should a new prescription for a transplant recipient be checked with the transplant team or a pharmacist?',
            [
              'Transplant recipients cannot absorb tablets',
              'All antibiotics are forbidden after transplantation',
              'New medicines always cause rejection',
              'Many drugs change the blood levels of immunosuppressants, risking toxicity or rejection',
            ],
            3,
            'Several immunosuppressants have narrow safe ranges and are affected by common drugs, so interactions can cause kidney toxicity or under-immunosuppression.',
            ['drug.immunosuppressants', 'lab.drug-levels', 'cond.transplant-rejection'], [OPENSTAX]),
        ],
        summary: [
          'A transplanted kidney sits in the lower abdomen and needs lifelong immunosuppression.',
          'Immunosuppression trades rejection for infection, cancer risk and drug interactions.',
          'Rising creatinine, fever, graft pain or inability to take medicines: contact the transplant team early.',
        ],
      },
    ],
  },
  // ─── Course 6: The kidney and the rest of the body ────────────────────────
  {
    id: INTEG,
    system: 'renal',
    title: 'The kidney and the rest of the body',
    summary:
      'The kidney rarely fails alone. These lessons follow its two-way links with the heart, lungs, bone, blood and liver, show what shock and medicines do to it, and end with one synthetic patient whose problems cross several systems.',
    audience:
      'Learners who have completed the earlier renal courses and have met heart failure, acid–base balance and sepsis elsewhere on the platform. Aimed at senior students and practicing clinicians; general learners can follow the main ideas.',
    level: 'advanced',
    prerequisites: ['renal.course.foundations', 'renal.course.assessment', 'renal.course.common-conditions', EMERG],
    sources: [KDIGO_AKI, KDIGO_CKD, KDIGO_K, HF, ICA_AKI, ASCITES, SSC, WEST, OPENSTAX],
    review: 'draft',
    lessons: [
      // 1 ─ cardiorenal
      {
        id: `${INTEG}.kidney-and-heart`,
        title: 'The kidney and the heart: cardiorenal interactions',
        objectives: [
          'Explain how a failing heart reduces kidney function through low forward flow and high venous pressure.',
          'Explain how kidney disease damages the heart and blood vessels.',
          'Describe the trade-offs when treating a patient who has both heart failure and kidney disease.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Heart failure seen from the kidney',
            body: [
              'The kidneys receive about a fifth of the heart’s output. When the heart pumps poorly ([[hfref|heart failure with reduced ejection fraction]], [[cardiogenic-shock|cardiogenic shock]]), the kidney senses under-filling of the arteries even when the body holds too much fluid.',
              'It responds as it would to bleeding: [[phys.raas|renin, angiotensin and aldosterone]] rise, the sympathetic nerves fire, and salt and water are retained ([[phys.sodium-balance|sodium balance]]). This worsens congestion and loads the heart further: a harmful compensation.',
              'High venous pressure matters as much as low forward flow. Congested kidney veins raise the pressure inside the kidney and lower filtration, so a patient with raised neck veins and [[find.edema|edema]] can have a rising creatinine that improves when fluid is removed.',
              'The combination is called cardiorenal syndrome: disease of one organ worsening the other, in either direction.',
            ],
          },
          {
            title: 'Kidney disease seen from the heart',
            body: [
              '[[cond.chronic-kidney-disease|Chronic kidney disease]] is a strong risk factor for heart attack, heart failure, stroke and sudden death; many patients die of cardiovascular disease before they reach dialysis.',
              'Mechanisms include long-standing high blood pressure and fluid excess (thickening the left ventricle), calcification of vessels and valves from disordered calcium and phosphate, anemia, and inflammation.',
              'Electrolytes link the organs acutely: [[hyperkalemia]] and [[cond.hypokalemia|hypokalemia]] cause arrhythmias, and fluid overload causes [[cond.pulmonary-edema|pulmonary edema]].',
              'Tests need care: [[lab.troponin|troponin]] and [[lab.bnp|natriuretic peptides]] are often chronically raised in kidney disease, so the change over time and the clinical picture carry the meaning.',
            ],
          },
          {
            title: 'Treating both at once',
            body: [
              'Decongestion: loop diuretics such as [[furosemide]] relieve congestion. A modest creatinine rise during successful decongestion is common and does not by itself mean harm; a rise with persisting congestion is more worrying.',
              'Protective medicines: ACE inhibitors such as [[lisinopril]] (and related drugs, including [[sacubitril-valsartan]]), aldosterone blockers such as [[spironolactone]] and SGLT2 inhibitors such as [[empagliflozin]] benefit both heart and kidney in the right patients.',
              'The price is predictable: a small early fall in [[lab.egfr|eGFR]] because pressure inside the glomerulus drops, and a higher [[lab.potassium|potassium]]. Both are monitored after starting or changing doses; stopping these drugs for good after a small change can lose long-term benefit, so the decision belongs to the prescriber.',
              'During acute illness with volume depletion the balance changes, and some of these medicines may be paused temporarily; see the lesson on medicines and the kidney.',
            ],
          },
        ],
        checks: [
          check(`${INTEG}.kidney-and-heart`, 1, 'Cardiorenal', 'interpretation', 2,
            'A patient with heart failure has raised neck veins, leg edema and a rising creatinine. Which mechanism can explain a fall in kidney function here even without low blood pressure?',
            [
              'Too little fluid in the body',
              'Obstruction of both ureters by edema',
              'High venous pressure congesting the kidneys and lowering filtration',
              'Excess erythropoietin production',
            ],
            2,
            'Raised pressure in the kidney veins reduces the pressure gradient for filtration; in such patients kidney function can improve as congestion is relieved.',
            ['hfref', 'find.fluid-overload', 'phys.glomerular-filtration'], [HF]),
          check(`${INTEG}.kidney-and-heart`, 2, 'Cardiorenal', 'recall', 2,
            'Why does the kidney retain salt and water in heart failure, even though the body is already overloaded?',
            [
              'It senses reduced effective arterial filling and activates the renin–angiotensin–aldosterone and sympathetic systems',
              'Heart failure destroys the nephrons directly',
              'The bladder cannot empty in heart failure',
              'Natriuretic peptides instruct the kidney to retain sodium',
            ],
            0,
            'Low cardiac output is read by the kidney as under-filling, triggering the same salt-retaining response as volume loss; natriuretic peptides act in the opposite direction but are overwhelmed.',
            ['phys.raas', 'phys.sodium-balance', 'hfref'], [OPENSTAX, HF]),
          check(`${INTEG}.kidney-and-heart`, 3, 'Cardiorenal', 'safety', 2,
            'After starting an ACE inhibitor in a patient with heart failure and chronic kidney disease, what should be checked?',
            [
              'Nothing; these drugs do not affect laboratory tests',
              'Liver enzymes only',
              'Urine culture',
              'Creatinine (eGFR) and potassium',
            ],
            3,
            'Blocking angiotensin lowers pressure in the glomerulus, so eGFR may dip, and reduces aldosterone, so potassium may rise; both are monitored after starting or changing the dose.',
            ['lisinopril', 'lab.potassium', 'lab.egfr', 'hyperkalemia'], [HF, KDIGO_K]),
        ],
        summary: [
          'A failing heart harms the kidney through low forward flow and, importantly, venous congestion.',
          'Kidney disease harms the heart through pressure, fluid, mineral, anemia and electrolyte effects.',
          'Shared treatments help both organs but need creatinine and potassium monitoring.',
        ],
      },
      // 2 ─ lungs / acid-base
      {
        id: `${INTEG}.kidney-and-lungs`,
        title: 'The kidney and the lungs: acid–base compensation',
        objectives: [
          'Describe the division of labor between lungs and kidneys in keeping blood pH stable.',
          'Predict the direction and speed of compensation for a metabolic and a respiratory disorder.',
          'Recognize the breathing pattern and blood gas of a patient compensating for metabolic acidosis from kidney failure.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Two organs, one equation',
            body: [
              'Blood pH depends on the ratio of bicarbonate, which the kidneys control, to carbon dioxide, which the lungs control ([[phys.acid-base-balance|acid–base balance]]).',
              'The lungs remove the large daily load of carbon dioxide and can change it within minutes by changing ventilation.',
              'The kidneys reclaim filtered bicarbonate and excrete the smaller daily load of non-volatile acid from protein metabolism, mostly as ammonium, making new bicarbonate as they do ([[phys.renal-acid-base|renal acid excretion]]). They adjust over hours to days.',
            ],
          },
          {
            title: 'When the kidney is the problem',
            body: [
              'In kidney failure acid is retained and bicarbonate falls: a [[find.metabolic-acidosis|metabolic acidosis]]. In advanced disease retained anions raise the [[lab.anion-gap|anion gap]]; in [[cond.renal-tubular-acidosis|renal tubular acidosis]] and early kidney disease the gap is normal and chloride is high.',
              'The lungs compensate at once ([[phys.respiratory-compensation|respiratory compensation]]): breathing becomes deeper and then faster to lower carbon dioxide. Deep, sighing [[find.kussmaul-breathing|Kussmaul breathing]] in a patient with clear lungs is a sign of acidosis, not of lung disease.',
              'The blood gas ([[panel.abg|arterial blood gas]]) shows a low [[lab.ph|pH]], low [[lab.bicarbonate|bicarbonate]] and a low [[lab.paco2|PaCO2]]. Compensation moves pH toward normal but does not fully restore it.',
              'A patient who tires, is sedated or is placed on a ventilator at an ordinary rate loses that compensation, and pH can fall sharply. Fluid overload in the same patient ([[cond.pulmonary-edema|pulmonary edema]]) attacks the lungs from the other side.',
            ],
          },
          {
            title: 'When the lung is the problem',
            body: [
              'In chronic carbon dioxide retention, for example severe [[cond.copd|COPD]], the kidneys compensate for the [[find.respiratory-acidosis|respiratory acidosis]] by retaining bicarbonate over several days.',
              'A high bicarbonate on a [[panel.bmp|metabolic panel]] may therefore be the kidney’s response to a chronic lung problem and not a primary [[find.metabolic-alkalosis|metabolic alkalosis]].',
              'Timing is the clue: in an acute respiratory acidosis the kidneys have not had time, so bicarbonate is nearly normal and pH is low.',
              'Rule of thumb: compensation moves bicarbonate and PaCO2 in the same direction as each other, and it does not overshoot. A pH on the "wrong" side, or values that move in opposite directions, mean a second disorder is present.',
            ],
          },
        ],
        activity: {
          id: 'tool.abg-trainer',
          prompt:
            'Work through a metabolic acidosis case and a chronic respiratory acidosis case. In each, name the primary disorder, then say which organ is compensating and whether the compensation is fast or slow.',
        },
        checks: [
          check(`${INTEG}.kidney-and-lungs`, 1, 'Acid–base', 'interpretation', 2,
            'A patient with kidney failure and clear lungs is breathing deeply and rapidly. The arterial blood gas shows low pH, low bicarbonate and low PaCO2. What does the low PaCO2 represent?',
            [
              'A primary lung disease',
              'Respiratory compensation for a metabolic acidosis',
              'A laboratory error',
              'Renal compensation for a respiratory alkalosis',
            ],
            1,
            'The low bicarbonate with low pH marks a metabolic acidosis; the lungs lower carbon dioxide to move pH back toward normal, which is seen as deep, fast breathing.',
            ['find.metabolic-acidosis', 'phys.respiratory-compensation', 'find.kussmaul-breathing', 'panel.abg'], [WEST]),
          check(`${INTEG}.kidney-and-lungs`, 2, 'Acid–base', 'recall', 1,
            'How quickly do the kidneys compensate for a respiratory acid–base disorder?',
            [
              'Within seconds',
              'Within a few minutes',
              'They never compensate',
              'Over hours to days',
            ],
            3,
            'Renal compensation needs changes in bicarbonate reabsorption and acid excretion that develop over hours and are complete only after several days, unlike the near-immediate response of the lungs.',
            ['phys.renal-acid-base', 'phys.acid-base-balance'], [WEST, OPENSTAX]),
          check(`${INTEG}.kidney-and-lungs`, 3, 'Acid–base', 'safety', 3,
            'A patient with severe metabolic acidosis who has been breathing very hard is sedated and ventilated at an ordinary rate and volume. What is the risk?',
            [
              'Loss of respiratory compensation, with a rise in PaCO2 and a sharp fall in pH',
              'A sudden rise in bicarbonate',
              'Immediate correction of the acidosis',
              'Overcorrection to alkalosis because the ventilator removes acid',
            ],
            0,
            'The patient’s own high ventilation was holding the pH up; replacing it with ordinary ventilation lets carbon dioxide rise and the acidosis worsen abruptly.',
            ['phys.respiratory-compensation', 'find.metabolic-acidosis', 'proc.mechanical-ventilation'], [WEST]),
        ],
        summary: [
          'Lungs set carbon dioxide in minutes; kidneys set bicarbonate over days.',
          'Kidney failure gives metabolic acidosis with deep breathing as compensation; chronic lung disease gives a high bicarbonate as compensation.',
          'Compensation never overshoots, and taking it away can be dangerous.',
        ],
      },
      // 3 ─ bone and blood
      {
        id: `${INTEG}.kidney-bone-and-blood`,
        title: 'The kidney, bone and blood: mineral disease and anemia',
        objectives: [
          'Explain how failing kidneys disturb phosphate, calcium, vitamin D and parathyroid hormone.',
          'Explain why chronic kidney disease causes anemia.',
          'Name the main treatments and what each is intended to correct.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'The kidney as a hormone gland',
            body: [
              'Beyond filtering, the kidney activates vitamin D ([[phys.vitamin-d-synthesis|vitamin D synthesis]]), excretes phosphate, and makes erythropoietin, the hormone that tells the [[anat.bone-marrow|bone marrow]] to make red cells ([[phys.erythropoiesis|erythropoiesis]]).',
              'As [[cond.chronic-kidney-disease|chronic kidney disease]] advances, all three jobs fail. The results appear in the bones, the blood vessels and the blood count, usually once eGFR is clearly reduced.',
            ],
          },
          {
            title: 'Mineral and bone disorder',
            body: [
              'Phosphate is retained, so [[lab.phosphate|phosphate]] rises. Less active vitamin D is made, so less calcium is absorbed from the gut and [[lab.calcium|calcium]] tends to fall ([[phys.calcium-homeostasis|calcium homeostasis]]).',
              'The [[anat.parathyroid-glands|parathyroid glands]] respond to both signals by releasing more parathyroid hormone: secondary [[cond.hyperparathyroidism|hyperparathyroidism]]. The hormone keeps blood calcium up by taking it from bone.',
              'Over years bone becomes weak and painful ([[find.bone-pain|bone pain]], fractures), and calcium and phosphate deposit in blood vessels and heart valves, adding to cardiovascular risk. Itching ([[find.pruritus|pruritus]]) is common in advanced disease.',
              'Treatment aims at the chain: less phosphate in the diet, [[drug.phosphate-binders|phosphate binders]] taken with meals to stop absorption, vitamin D preparations, and other measures directed by the kidney team. Targets vary between guidelines.',
            ],
          },
          {
            title: 'Anemia of kidney disease',
            body: [
              'With too little erythropoietin the marrow under-produces red cells: a [[find.anemia|anemia]] with normal-sized cells and a low [[lab.reticulocyte-count|reticulocyte count]]. Inflammation and poor iron availability add to it ([[cond.anemia-of-chronic-disease|anemia of chronic disease]]).',
              'It causes tiredness and breathlessness on effort and makes the heart work harder.',
              'Before blaming the kidney, other causes are sought: iron deficiency (with [[panel.iron-studies|iron studies]]; [[lab.ferritin|ferritin]] can be misleadingly high in inflammation), blood loss, and vitamin deficiency.',
              'Treatment is iron first where it is lacking, then [[drug.erythropoiesis-stimulating-agents|erythropoiesis-stimulating agents]] in selected patients. The aim is a partial correction of [[lab.hemoglobin|hemoglobin]]: pushing it to normal with these agents has been linked to more strokes and clots.',
            ],
          },
          {
            title: 'Bleeding and clotting',
            body: [
              'Uremia impairs platelet function, so patients with advanced kidney failure can bleed more easily even with a normal [[lab.platelet-count|platelet count]] and normal clotting tests.',
              'In contrast, heavy protein loss in [[cond.nephrotic-syndrome|nephrotic syndrome]] raises the risk of clots. Kidney disease can therefore push the blood either way, depending on the condition.',
            ],
          },
        ],
        checks: [
          check(`${INTEG}.kidney-bone-and-blood`, 1, 'Mineral and bone', 'interpretation', 2,
            'In advanced chronic kidney disease, which pattern is expected before treatment?',
            [
              'Low phosphate, high calcium, low parathyroid hormone',
              'High phosphate, low or low-normal calcium, high parathyroid hormone',
              'Normal phosphate, high calcium, high vitamin D',
              'Low phosphate, low calcium, low parathyroid hormone',
            ],
            1,
            'Retained phosphate and reduced vitamin D activation lower calcium and drive the parathyroid glands to secrete more hormone (secondary hyperparathyroidism).',
            ['cond.chronic-kidney-disease', 'cond.hyperparathyroidism', 'lab.phosphate', 'lab.calcium'], [KDIGO_CKD, OPENSTAX]),
          check(`${INTEG}.kidney-bone-and-blood`, 2, 'Anemia', 'recall', 1,
            'What is the main reason chronic kidney disease causes anemia?',
            [
              'Red cells are filtered into the urine',
              'The kidney destroys red cells',
              'The damaged kidney makes too little erythropoietin',
              'Dialysis removes hemoglobin',
            ],
            2,
            'Erythropoietin from the kidney drives red cell production; with less of it the marrow under-produces, and iron problems and inflammation add to the effect.',
            ['phys.erythropoiesis', 'find.anemia', 'cond.chronic-kidney-disease'], [OPENSTAX, KDIGO_CKD]),
          check(`${INTEG}.kidney-bone-and-blood`, 3, 'Mineral and bone', 'recall', 2,
            'How do phosphate binders work, and when are they taken?',
            [
              'They increase phosphate excretion by the kidney and are taken at bedtime',
              'They move phosphate into bone and are injected weekly',
              'They block parathyroid hormone and are taken once a month',
              'They bind phosphate from food in the gut so less is absorbed, and are taken with meals',
            ],
            3,
            'Binders act only on phosphate in the gut at the time of eating, so taking them away from meals makes them ineffective.',
            ['drug.phosphate-binders', 'lab.phosphate'], [KDIGO_CKD]),
        ],
        summary: [
          'Failing kidneys retain phosphate and activate less vitamin D; the parathyroid glands respond at the expense of bone and vessels.',
          'Too little erythropoietin causes anemia; iron is checked first and correction is partial.',
          'Uremia promotes bleeding, nephrotic syndrome promotes clotting.',
        ],
      },
      // 4 ─ liver
      {
        id: `${INTEG}.kidney-and-liver`,
        title: 'The kidney and the liver: hepatorenal syndrome',
        objectives: [
          'Explain how advanced liver disease reduces blood flow to structurally normal kidneys.',
          'List the commoner causes of acute kidney injury in cirrhosis that must be excluded first.',
          'Explain why creatinine underestimates kidney impairment in cirrhosis.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'A circulation problem, not a kidney disease',
            body: [
              'In advanced [[cond.cirrhosis|cirrhosis]] with [[cond.portal-hypertension|portal hypertension]], the arteries of the gut circulation dilate widely. Blood pools there, and the rest of the circulation behaves as if under-filled, even though total body fluid is high with [[find.ascites|ascites]] and edema.',
              'The body responds with intense activation of the [[phys.raas|renin–angiotensin–aldosterone system]], sympathetic nerves and ADH. The kidneys retain salt and water, and their own arteries constrict.',
              'When that constriction becomes severe, filtration falls: [[cond.hepatorenal-syndrome|hepatorenal syndrome]]. The kidneys are structurally normal; the urine is bland and urine sodium is very low. It is a severe functional form of [[cond.prerenal-azotemia|prerenal]] injury that does not respond to fluid alone.',
            ],
          },
          {
            title: 'Exclude the commoner causes first',
            body: [
              'Most [[cond.acute-kidney-injury|acute kidney injury]] in cirrhosis is not hepatorenal syndrome. Hepatorenal syndrome is diagnosed only after other causes are excluded.',
              'Look for volume loss: over-diuresis, vomiting, diarrhea (including from lactulose), [[cond.variceal-bleeding|bleeding]], and large-volume [[proc.paracentesis|paracentesis]] without albumin.',
              'Look for infection, especially [[cond.spontaneous-bacterial-peritonitis|spontaneous bacterial peritonitis]], a frequent trigger: ascitic fluid is sampled ([[lab.ascitic-fluid-analysis|ascitic fluid analysis]]).',
              'Look for nephrotoxins ([[drug.nsaids|NSAIDs]], contrast, some antibiotics), obstruction, and intrinsic disease, using [[lab.urinalysis|urinalysis]], [[lab.urine-microscopy|microscopy]] and [[proc.renal-ultrasound|ultrasound]].',
              'The usual first steps are to stop diuretics and nephrotoxins, treat infection and expand the plasma volume with [[drug.albumin-and-colloids|albumin]]. Failure to improve supports the diagnosis.',
            ],
          },
          {
            title: 'Creatinine misleads in cirrhosis',
            body: [
              'People with advanced liver disease have little muscle and make less creatinine, so [[lab.creatinine|serum creatinine]] sits low and overestimates kidney function ([[lab.egfr|eGFR]] equations inherit the error).',
              'A creatinine still inside the reference interval can hide a large fall in filtration. Current definitions therefore use the change from the patient’s own baseline.',
            ],
          },
          {
            title: 'Treatment in outline',
            body: [
              'Specific treatment combines a vasoconstrictor, to counter the dilated gut circulation, with albumin; the choice of agent depends on the setting and country, and is a specialist decision.',
              'These measures are a bridge. The underlying cure is recovery of liver function or liver transplantation, after which kidney function often returns. [[proc.continuous-renal-replacement-therapy|Renal replacement therapy]] may support selected patients.',
              'Prevention matters more: albumin with large-volume paracentesis and with spontaneous bacterial peritonitis, careful diuretic dosing and avoiding NSAIDs.',
            ],
          },
        ],
        checks: [
          check(`${INTEG}.kidney-and-liver`, 1, 'Hepatorenal', 'recall', 2,
            'What is the underlying mechanism of hepatorenal syndrome?',
            [
              'Widespread dilation of gut arteries leading to intense constriction of kidney arteries in structurally normal kidneys',
              'Direct destruction of kidney tubules by bilirubin',
              'Obstruction of the ureters by ascites',
              'Immune attack on the glomeruli by liver antibodies',
            ],
            0,
            'Splanchnic vasodilation lowers effective arterial filling; the compensating vasoconstrictor systems clamp down on the kidney circulation and filtration falls without structural damage.',
            ['cond.hepatorenal-syndrome', 'cond.cirrhosis', 'cond.portal-hypertension'], [ICA_AKI, ASCITES]),
          check(`${INTEG}.kidney-and-liver`, 2, 'Hepatorenal', 'decision', 2,
            'A patient with cirrhosis and ascites has a rising creatinine. Which approach comes first?',
            [
              'Diagnose hepatorenal syndrome immediately and list for transplant',
              'Increase the diuretic dose to improve urine output',
              'Look for and treat volume loss, infection, nephrotoxins and obstruction, stop diuretics and give albumin as directed',
              'Give an NSAID for abdominal discomfort',
            ],
            2,
            'Hepatorenal syndrome is a diagnosis of exclusion; commoner and reversible causes are sought and treated first, and diuretics and NSAIDs worsen kidney perfusion in this setting.',
            ['cond.hepatorenal-syndrome', 'cond.spontaneous-bacterial-peritonitis', 'drug.albumin-and-colloids', 'cond.acute-kidney-injury'], [ICA_AKI, ASCITES]),
          check(`${INTEG}.kidney-and-liver`, 3, 'Hepatorenal', 'interpretation', 2,
            'Why can a serum creatinine within the reference interval be misleading in a patient with advanced cirrhosis?',
            [
              'The liver converts creatinine into urea',
              'Low muscle mass lowers creatinine production, so kidney function is overestimated',
              'Ascites dilutes the laboratory sample',
              'Creatinine is not filtered by the kidney in liver disease',
            ],
            1,
            'With little muscle the baseline creatinine is low; a value that looks normal may already represent a substantial fall in filtration, so the change from baseline is used.',
            ['lab.creatinine', 'lab.egfr', 'cond.cirrhosis'], [ICA_AKI]),
        ],
        summary: [
          'Hepatorenal syndrome is kidney failure from circulatory changes of advanced liver disease, in structurally normal kidneys.',
          'It is diagnosed only after volume loss, infection, toxins, obstruction and intrinsic disease are excluded.',
          'Creatinine reads low in cirrhosis; watch the change from baseline.',
        ],
      },
      // 5 ─ sepsis and shock
      {
        id: `${INTEG}.sepsis-shock-and-kidney`,
        title: 'Sepsis, shock and the kidney',
        objectives: [
          'Explain how each type of shock reduces kidney function.',
          'Use urine output as a sign of organ perfusion and state its limits.',
          'Describe how to protect the kidney during resuscitation without causing fluid overload.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'The kidney as a window on perfusion',
            body: [
              'The kidney can hold its blood flow and filtration steady across a range of blood pressures ([[phys.renal-autoregulation|autoregulation]]). Below that range, filtration falls with pressure.',
              'In any shock the body also diverts blood from the kidneys to the heart and brain. Falling urine output ([[find.oliguria|oliguria]]) is therefore an early, visible sign that organs are under-perfused.',
              'Limits: urine output also falls from obstruction or a blocked catheter and from the normal ADH response to pain and surgery, and it is misleadingly maintained by diuretics or high glucose.',
            ],
          },
          {
            title: 'Different shocks, same organ',
            body: [
              'Volume loss and bleeding ([[cond.hemorrhagic-shock|hemorrhagic shock]]): low filling, low flow. Early restoration of volume and control of bleeding usually restores the kidney ([[cond.prerenal-azotemia|prerenal injury]]).',
              'Pump failure ([[cardiogenic-shock|cardiogenic shock]]): low flow with high venous pressure; more fluid makes it worse.',
              '[[cond.sepsis|Sepsis]] and [[cond.septic-shock|septic shock]]: the commonest cause of [[cond.acute-kidney-injury|acute kidney injury]] in intensive care. Low pressure is only part of it; inflammation and disturbed flow within the kidney’s small vessels injure the tubules even when total kidney blood flow is maintained ([[phys.host-response-in-sepsis|host response in sepsis]]).',
              'If poor perfusion lasts, functional impairment becomes structural: [[cond.acute-tubular-necrosis|acute tubular necrosis]], which recovers over days to weeks if the patient survives.',
              'Muscle breakdown after crush or a long lie ([[cond.rhabdomyolysis|rhabdomyolysis]]) adds pigment injury and a rapid rise in potassium.',
            ],
          },
          {
            title: 'Protecting the kidney',
            body: [
              'Treat the cause fast: antibiotics and source control in sepsis, hemorrhage control in bleeding ([[proc.sepsis-bundle|sepsis bundle]]).',
              'Restore perfusion: fluid where the patient is under-filled, guided by repeated assessment and [[lab.lactate|lactate]], and vasopressors such as [[norepinephrine]] when pressure stays low despite fluid. Fluid given beyond need congests the kidney and lungs and is itself linked to worse kidney outcomes.',
              'Avoid second hits: hold [[drug.nsaids|NSAIDs]] and other nephrotoxins where possible, adjust kidney-cleared drugs, and measure levels of drugs such as aminoglycosides and vancomycin ([[lab.drug-levels|drug levels]]).',
              'No drug has been shown to prevent or reverse acute kidney injury in shock. Diuretics treat fluid overload; they do not treat the kidney.',
              'Monitor hourly urine output, [[lab.creatinine|creatinine]] and [[lab.potassium|potassium]]; involve the kidney team early if complications develop and [[proc.continuous-renal-replacement-therapy|renal replacement therapy]] may be needed.',
            ],
          },
        ],
        checks: [
          check(`${INTEG}.sepsis-shock-and-kidney`, 1, 'Shock', 'interpretation', 1,
            'Why is falling hourly urine output a useful early sign in a patient with suspected shock?',
            [
              'The bladder stops contracting in shock',
              'Urine output is unaffected by anything except kidney perfusion',
              'Urine output only falls after the kidneys are permanently damaged',
              'The kidney’s filtration depends on perfusion, and blood is diverted away from the kidneys early',
            ],
            3,
            'Reduced perfusion pressure and redistribution of blood flow lower filtration early, so urine output acts as a visible marker of organ perfusion, though obstruction, ADH and diuretics can confound it.',
            ['find.oliguria', 'phys.renal-autoregulation', 'cond.acute-kidney-injury'], [KDIGO_AKI]),
          check(`${INTEG}.sepsis-shock-and-kidney`, 2, 'Shock', 'decision', 2,
            'A patient in septic shock remains hypotensive with poor urine output after initial fluid, and now has crackles and rising oxygen needs. What is the reasoning for the next step?',
            [
              'Keep giving fluid boluses until urine output returns',
              'Give a diuretic to make the kidneys work',
              'Support blood pressure with a vasopressor and avoid further fluid loading, since excess fluid harms lungs and kidneys',
              'Stop all treatment and observe',
            ],
            2,
            'When fluid no longer improves perfusion and congestion appears, pressure is supported with vasopressors; pushing more fluid adds venous congestion and worsens kidney and lung function.',
            ['cond.septic-shock', 'norepinephrine', 'find.fluid-overload', 'proc.sepsis-bundle'], [SSC]),
          check(`${INTEG}.sepsis-shock-and-kidney`, 3, 'Shock', 'recall', 2,
            'Which statement about preventing acute kidney injury in shock is correct?',
            [
              'No drug reliably prevents or reverses it; the measures that help are treating the cause, restoring perfusion and avoiding nephrotoxins',
              'Loop diuretics prevent kidney injury if given early',
              'High-volume fluid always protects the kidney',
              'NSAIDs improve kidney blood flow in shock',
            ],
            0,
            'Guidelines do not support diuretics or other drugs to prevent or treat acute kidney injury; supportive care and avoiding further insults are what protect the kidney.',
            ['cond.acute-kidney-injury', 'cond.acute-tubular-necrosis', 'drug.nsaids'], [KDIGO_AKI]),
        ],
        summary: [
          'Urine output is an early, imperfect sign of organ perfusion.',
          'Shock injures the kidney by low flow, congestion and, in sepsis, inflammation; prolonged injury becomes tubular necrosis.',
          'Protect it by treating the cause, restoring perfusion without overloading, and avoiding nephrotoxins.',
        ],
      },
      // 6 ─ medicines
      {
        id: `${INTEG}.medicines-and-kidney`,
        title: 'Medicines and the kidney: nephrotoxins and dose awareness',
        objectives: [
          'Group common nephrotoxic medicines by how they harm the kidney.',
          'Explain why some medicines accumulate when kidney function falls and name examples.',
          'Describe safe habits: check kidney function, review the list in acute illness, ask a pharmacist.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Why the kidney is exposed',
            body: [
              'The kidneys receive a large share of the blood flow, concentrate what they filter, and actively secrete many drugs through the tubule cells. Drugs therefore reach high concentrations there.',
              'Risk is higher in older adults, [[cond.chronic-kidney-disease|chronic kidney disease]], [[find.hypovolemia|volume depletion]], heart failure, cirrhosis, sepsis, and when several risky drugs are combined.',
            ],
          },
          {
            title: 'Four ways drugs harm the kidney',
            body: [
              'By changing blood flow within the kidney. [[drug.nsaids|NSAIDs]] narrow the vessel feeding the glomerulus; ACE inhibitors such as [[lisinopril]] and related drugs widen the vessel leaving it. Each is tolerated when perfusion is good, but in a volume-depleted patient, especially together with a diuretic, filtration pressure can collapse ([[phys.renal-autoregulation|autoregulation]], [[cond.prerenal-azotemia|prerenal injury]]).',
              'By direct injury to tubule cells: aminoglycoside antibiotics, some antiviral and chemotherapy drugs, and iodinated contrast in high-risk patients ([[cond.acute-tubular-necrosis|acute tubular necrosis]], [[cond.contrast-associated-kidney-injury|contrast-associated injury]]).',
              'By an allergic-type inflammation: [[cond.acute-interstitial-nephritis|acute interstitial nephritis]], classically from antibiotics, proton pump inhibitors and NSAIDs, days to weeks after starting. It is unrelated to dose, and stopping the drug is the key step.',
              'By blocking the tubules with crystals, as some antiviral and other drugs do in concentrated urine.',
            ],
          },
          {
            title: 'Drugs that accumulate',
            body: [
              'When [[phys.glomerular-filtration|filtration]] falls, drugs and active breakdown products that the kidney clears build up ([[phys.renal-clearance|renal clearance]]). The drug may be harmless to the kidney yet toxic elsewhere.',
              'Examples to recognize: [[digoxin]] (arrhythmias), [[enoxaparin]] and several oral anticoagulants (bleeding), [[morphine]] (active metabolites cause sedation and slow breathing), [[drug.metformin|metformin]] (lactic acidosis risk at low kidney function), lithium, and many antibiotics.',
              'Potassium-raising drugs become more dangerous as kidney function falls ([[hyperkalemia]]): potassium supplements, [[spironolactone]], ACE inhibitors and related drugs.',
              'Dose adjustment uses an estimate of kidney function ([[lab.egfr|eGFR]] or creatinine clearance, as the drug label specifies). In acute kidney injury the creatinine is still changing, so any estimate overstates function. This lesson gives no adjusted doses: follow the label and a pharmacist.',
            ],
          },
          {
            title: 'Safe habits',
            body: [
              'Know the kidney function before prescribing, giving contrast or giving a kidney-cleared drug, and ask whether it has changed.',
              'In acute illness with vomiting, diarrhea or low blood pressure, review the medicine list. Temporarily holding drugs such as NSAIDs, diuretics, ACE inhibitors and metformin is widely taught ("sick-day" guidance), although the evidence is limited and advice varies; the plan should say when to restart.',
              'Ask about over-the-counter NSAIDs and herbal products; patients often do not count them as medicines.',
              'Use measured [[lab.drug-levels|drug levels]] where they exist, and involve a pharmacist for patients with kidney disease or on dialysis.',
            ],
          },
        ],
        checks: [
          check(`${INTEG}.medicines-and-kidney`, 1, 'Nephrotoxins', 'interpretation', 2,
            'An older patient taking an ACE inhibitor and a diuretic starts an over-the-counter NSAID, then develops vomiting and diarrhea. Why is this combination dangerous for the kidney?',
            [
              'All three drugs crystallize in the urine',
              'Volume loss lowers perfusion while the drugs remove the kidney’s two ways of holding up filtration pressure',
              'The drugs cause an allergic reaction in combination',
              'They block the ureters',
            ],
            1,
            'The NSAID narrows the vessel feeding the glomerulus, the ACE inhibitor widens the one leaving it, and the diuretic and illness reduce volume, so filtration pressure falls.',
            ['drug.nsaids', 'lisinopril', 'cond.prerenal-azotemia', 'phys.renal-autoregulation'], [KDIGO_AKI]),
          check(`${INTEG}.medicines-and-kidney`, 2, 'Nephrotoxins', 'recall', 2,
            'A patient develops a rising creatinine two weeks after starting a new antibiotic, with white cells in the urine and no infection. Which mechanism fits best?',
            [
              'Prerenal injury from volume loss',
              'Obstruction from a stone',
              'Acute interstitial nephritis, an allergic-type reaction unrelated to dose',
              'Accumulation of the antibiotic in the liver',
            ],
            2,
            'Interstitial nephritis typically appears days to weeks after a culprit drug, with sterile white cells in the urine; stopping the drug is the key action.',
            ['cond.acute-interstitial-nephritis', 'find.pyuria', 'cond.acute-kidney-injury'], [KDIGO_AKI]),
          check(`${INTEG}.medicines-and-kidney`, 3, 'Drug accumulation', 'safety', 2,
            'A patient with a sudden fall in kidney function is taking regular morphine and becomes drowsy with slow breathing. What is the likely explanation?',
            [
              'Morphine directly damages the kidney',
              'The patient has developed tolerance',
              'Morphine is no longer absorbed',
              'Active morphine metabolites cleared by the kidney have accumulated',
            ],
            3,
            'Morphine metabolites are excreted in urine; when filtration falls they build up and deepen sedation and respiratory depression at a previously tolerated dose.',
            ['morphine', 'phys.renal-clearance', 'cond.opioid-respiratory-depression'], [OPENSTAX]),
        ],
        summary: [
          'Drugs harm the kidney by altering its blood flow, injuring tubules, provoking interstitial nephritis or forming crystals.',
          'Kidney-cleared drugs accumulate when filtration falls and cause harm elsewhere.',
          'Check kidney function, review medicines in acute illness, and use the label and a pharmacist for dosing.',
        ],
      },
      // 7 ─ synthesis
      {
        id: `${INTEG}.patient-across-systems`,
        title: 'Putting it together: a patient across systems',
        objectives: [
          'Trace how one illness spreads through kidney, heart, lung and metabolic systems in a single synthetic patient.',
          'Set priorities when several kidney-related problems are present at once.',
          'Explain how treating one organ can help or harm another.',
        ],
        minutes: 13,
        sections: [
          {
            title: 'The patient (synthetic)',
            body: [
              'A 74-year-old woman with [[cond.type-2-diabetes|type 2 diabetes]], [[cond.diabetic-kidney-disease|diabetic kidney disease]] at a moderately reduced eGFR, and heart failure ([[hfref]]) takes an ACE inhibitor, [[spironolactone]], [[furosemide]] and [[drug.metformin|metformin]]. She has been using an over-the-counter NSAID for knee pain.',
              'After three days of vomiting and diarrhea she is weak, light-headed and drowsy, and has passed little urine. This is a teaching scenario, not a real person.',
            ],
          },
          {
            title: 'Follow the chain',
            body: [
              'Gut losses cause [[find.hypovolemia|volume depletion]]. Her diuretic keeps removing fluid, and the NSAID and ACE inhibitor together block the kidney’s defenses of filtration pressure: [[cond.prerenal-azotemia|prerenal acute kidney injury]] on top of chronic disease.',
              'With filtration down, potassium is retained, and two of her medicines reduce potassium excretion: [[hyperkalemia]], a threat to the heart.',
              'Acid is retained, bicarbonate has been lost in diarrhea, and metformin accumulates: [[find.metabolic-acidosis|metabolic acidosis]]. Her lungs compensate with deep breathing ([[find.kussmaul-breathing|Kussmaul breathing]]).',
              'Low perfusion and accumulating drugs explain the drowsiness; low blood sugar must also be checked, because her diabetes medicines last longer when the kidney fails.',
            ],
          },
          {
            title: 'Priorities',
            body: [
              'First, threats to life: airway, breathing and circulation, a 12-lead ECG and monitoring, and bedside glucose. An ECG showing hyperkalemic changes is acted on before laboratory confirmation.',
              'Then tests that sort the problem: [[panel.bmp|metabolic panel]] with [[lab.potassium|potassium]], [[lab.creatinine|creatinine]] and [[lab.bicarbonate|bicarbonate]], a blood gas with [[lab.lactate|lactate]], [[lab.urinalysis|urinalysis]], and a [[proc.bladder-scan|bladder scan]] so that obstruction is not missed.',
              'Restore perfusion with intravenous fluid, but in measured amounts with reassessment ([[proc.volume-status-assessment|volume status]]): her heart cannot handle excess, and overshoot means [[cond.pulmonary-edema|pulmonary edema]].',
              'Review every medicine: hold the NSAID, and temporarily the ACE inhibitor, aldosterone blocker, diuretic and metformin, with a clear plan for who restarts them and when.',
              'Decide early what would trigger [[proc.hemodialysis|dialysis]]: potassium, acidosis or fluid overload that does not respond.',
            ],
          },
          {
            title: 'What the case teaches',
            body: [
              'One trigger (gut losses) crossed four systems because her medicines and chronic conditions removed the safety margins.',
              'Each treatment has a cost in another organ: fluid helps the kidney and may flood the lungs; heart-failure drugs protect the heart for years and endanger the kidney during a few days of illness.',
              'Recovery is also a risk period. Restarting heart and kidney protective drugs once she is eating, drinking and stable matters as much as stopping them did, and she needs plain advice about NSAIDs and what to do when next unwell.',
              'The other modules continue the thread: the heart failure and ECG pages of CardioSim, and the acid–base pages in the respiratory module ([[phys.acid-base-balance|acid–base balance]]).',
            ],
          },
        ],
        activity: {
          id: 'tool.lab-explorer',
          prompt:
            'Open the basic metabolic panel. For potassium, creatinine and bicarbonate, read the "high" or "low" section and say which direction you would expect each to move in this patient and why.',
        },
        checks: [
          check(`${INTEG}.patient-across-systems`, 1, 'Integration', 'decision', 2,
            'In the scenario, which test should not wait for laboratory results because it can show an immediately life-threatening complication?',
            [
              'A 12-lead ECG, looking for changes of hyperkalemia',
              'A urine culture',
              'A kidney ultrasound',
              'Hemoglobin A1c',
            ],
            0,
            'Acute kidney injury plus two potassium-retaining medicines makes hyperkalemia likely, and its ECG changes can be treated before the potassium result is back.',
            ['hyperkalemia', 'cond.acute-kidney-injury', 'tool.ecg-12-lead'], [KDIGO_K]),
          check(`${INTEG}.patient-across-systems`, 2, 'Integration', 'safety', 2,
            'Why must intravenous fluid be given to this patient in measured amounts with reassessment after each?',
            [
              'Fluid raises potassium',
              'Fluid is ineffective in prerenal kidney injury',
              'Fluid worsens metabolic acidosis in every patient',
              'She has heart failure and reduced kidney function, so excess fluid can cause pulmonary edema',
            ],
            3,
            'She needs volume to restore kidney perfusion but has little ability to excrete or pump any excess, so each amount is followed by a check of circulation and breathing.',
            ['proc.intravenous-fluid-therapy', 'find.fluid-overload', 'hfref', 'cond.prerenal-azotemia'], [KDIGO_AKI, HF]),
          check(`${INTEG}.patient-across-systems`, 3, 'Integration', 'decision', 3,
            'She recovers over four days and is eating and drinking with stable kidney function. What is the most important medicines step before discharge?',
            [
              'Leave all held medicines stopped permanently to protect the kidney',
              'Restart the NSAID first because her knee pain has returned',
              'Make a clear plan to restart heart and kidney protective medicines with follow-up blood tests, and advise her to avoid NSAIDs',
              'Double the diuretic dose to prevent readmission',
            ],
            2,
            'The held drugs give long-term heart and kidney benefit, so stopping them indefinitely causes harm; they are reintroduced with monitoring of creatinine and potassium, while NSAIDs are avoided.',
            ['lisinopril', 'spironolactone', 'drug.nsaids', 'cond.diabetic-kidney-disease'], [HF, KDIGO_CKD]),
        ],
        summary: [
          'Chronic disease and medicines remove safety margins, so one trigger can cross several systems.',
          'Treat threats to life first: ECG, potassium, glucose, perfusion.',
          'Every treatment has a cost elsewhere; hold medicines with a plan to restart them.',
        ],
      },
    ],
  },
];

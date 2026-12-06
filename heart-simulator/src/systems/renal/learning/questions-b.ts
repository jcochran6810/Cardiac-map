import type { Question } from '@/platform/learning/types';

/**
 * Renal question bank, part B: kidney and urinary tract conditions, electrolyte disorders, procedures and drugs.
 * Every keyed answer rests on a statement of the canonical page(s) in `refs` (draft: awaiting clinical review).
 * All numbers in stems are synthetic teaching values; no drug doses are given.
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
): Question => ({ id: `renal.q.${slug}`, topic, type, stem, options, answer, explanation, refs, difficulty, sources });

const AKI = 'Acute kidney injury';
const CKD = 'Chronic and glomerular kidney disease';
const UROLOGY = 'Stones, obstruction and infection';
const LYTES = 'Sodium, potassium and other electrolytes';
const PROCEDURES = 'Procedures and renal replacement';
const DRUGS = 'Fluids and drugs';

const OPENSTAX = 'src.openstax-ap2e';
const TIETZ = 'src.tietz';
const KDIGO_AKI = 'src.kdigo-aki-2012';
const KDIGO_CKD = 'src.kdigo-ckd-2024';
const KDIGO_GN = 'src.kdigo-glomerular-2021';
const KDIGO_K = 'src.hyperkalemia-kdigo-2020';
const HYPONA = 'src.hyponatremia-2014';
const CAUTI = 'src.cauti-idsa-2009';

export const PART: Question[] = [
  // ─── Acute kidney injury (7) ──────────────────────────────────────────────
  q(
    'aki-kdigo-creatinine-criterion', AKI, 'recall', 2,
    'Under the KDIGO definition, which change is enough on its own to diagnose acute kidney injury in an adult?',
    ['Any creatinine above the laboratory reference range', 'A rise in serum creatinine of at least 0.3 mg/dL within 48 hours', 'A urine output below 1 mL/kg per hour for one hour', 'A blood urea nitrogen that doubles over a month'],
    1,
    'KDIGO defines [[cond.acute-kidney-injury|acute kidney injury]] by a creatinine rise of at least 0.3 mg/dL within 48 hours, a rise to at least 1.5 times baseline within seven days, or urine output below 0.5 mL/kg per hour for six hours. The definition is based on change, so a single [[lab.creatinine|creatinine]] must be compared with a baseline.',
    ['cond.acute-kidney-injury', 'lab.creatinine', 'find.oliguria'], [KDIGO_AKI],
  ),
  q(
    'prerenal-urine-findings', AKI, 'interpretation', 2,
    'A volume-depleted patient who is not taking diuretics has a rising creatinine. Which urine findings fit kidneys that are underperfused but structurally intact?',
    ['Dilute urine with a high sodium concentration and granular casts', 'Red cell casts and heavy protein', 'Concentrated urine with a low sodium concentration and a bland sediment', 'White cell casts and eosinophils'],
    2,
    'Healthy tubules respond to low perfusion by holding on to sodium and water, so the urine is concentrated, low in sodium (a low fractional excretion of sodium) and free of cells and casts. These indices are guides, not proof, and diuretics make urine sodium unreliable ([[cond.prerenal-azotemia]], [[lab.urine-electrolytes]]).',
    ['cond.prerenal-azotemia', 'lab.urine-electrolytes', 'lab.urine-osmolality'], [KDIGO_AKI, TIETZ],
  ),
  q(
    'muddy-brown-casts-tubular-necrosis', AKI, 'interpretation', 2,
    'After a prolonged period of septic shock a patient\'s creatinine keeps rising despite restored blood pressure. Urine microscopy shows many coarse, pigmented ("muddy brown") granular casts. What is the most likely diagnosis?',
    ['Prerenal acute kidney injury', 'Acute interstitial nephritis', 'Nephrotic syndrome', 'Acute tubular necrosis'],
    3,
    'Muddy brown granular casts are shed, damaged tubular cells and point to [[cond.acute-tubular-necrosis|acute tubular necrosis]], the usual result of prolonged ischemia or a tubular toxin. Unlike prerenal injury, it does not reverse promptly when perfusion is restored ([[lab.urine-microscopy]]).',
    ['cond.acute-tubular-necrosis', 'lab.urine-microscopy', 'tool.urinalysis-trainer'], [KDIGO_AKI, TIETZ],
  ),
  q(
    'interstitial-nephritis-new-drug', AKI, 'decision', 2,
    'Ten days after starting a new antibiotic a patient develops a rash, low-grade fever and a rising creatinine; the urine contains white cells and white cell casts but the culture is sterile. What is the most important first step?',
    ['Add a second antibiotic for presumed infection', 'Stop the suspected drug', 'Give a large fluid bolus and repeat the creatinine in a week', 'Restrict dietary protein'],
    1,
    'Rash, fever and sterile white cells in the urine after a new drug suggest [[cond.acute-interstitial-nephritis|acute interstitial nephritis]], an allergic-type inflammation of the kidney tissue; the full triad is often absent. Withdrawing the offending drug is the key step, and a [[proc.kidney-biopsy|kidney biopsy]] confirms the diagnosis when it is in doubt.',
    ['cond.acute-interstitial-nephritis', 'find.pyuria', 'proc.kidney-biopsy'], [KDIGO_AKI],
  ),
  q(
    'contrast-kidney-injury-prevention', AKI, 'decision', 3,
    'A patient with severely reduced kidney function who is not on dialysis needs a contrast-enhanced CT that will change management. Which approach reflects current consensus thinking?',
    ['Refuse the scan, because contrast always causes permanent kidney failure', 'Give a loop diuretic beforehand to flush the contrast through', 'Proceed if the scan is needed, and consider intravenous isotonic fluid beforehand if the patient can tolerate it', 'Give the contrast and start dialysis immediately afterward in every patient'],
    2,
    'The risk from modern intravenous contrast is lower than once believed, so a needed scan should not be withheld; for those at highest risk the main preventive measure is volume expansion with isotonic fluid when it is safe. See [[cond.contrast-associated-kidney-injury]].',
    ['cond.contrast-associated-kidney-injury', 'drug.crystalloids', 'lab.egfr'], ['src.contrast-acr-nkf-2020'],
  ),
  q(
    'hepatorenal-syndrome-recognition', AKI, 'interpretation', 3,
    'A patient with cirrhosis and tense ascites has a rising creatinine. Diuretics have been stopped and albumin given for two days without improvement; there is no shock, no nephrotoxic drug, the urine sediment is bland and the ultrasound is normal. Which diagnosis fits?',
    ['Obstructive uropathy', 'Acute glomerulonephritis', 'Acute interstitial nephritis', 'Hepatorenal syndrome'],
    3,
    '[[cond.hepatorenal-syndrome|Hepatorenal syndrome]] is a functional kidney failure of advanced liver disease: the kidneys are structurally normal but intensely vasoconstricted. It is diagnosed only after volume depletion, shock, toxins and structural kidney disease have been excluded.',
    ['cond.hepatorenal-syndrome', 'drug.albumin-and-colloids', 'cond.acute-kidney-injury'], ['src.aki-cirrhosis-ica-2015', 'src.ascites-aasld-2021'],
  ),
  q(
    'hemolytic-uremic-syndrome-triad', AKI, 'recall', 2,
    'A child develops pallor and reduced urine output a week after an illness with bloody diarrhea. Which combination defines hemolytic uremic syndrome?',
    ['Hemolytic anemia with fragmented red cells, a low platelet count and acute kidney injury', 'Heavy proteinuria, low albumin and edema', 'Fever, flank pain and pyuria', 'High calcium, kidney stones and bone pain'],
    0,
    '[[cond.hemolytic-uremic-syndrome|Hemolytic uremic syndrome]] is the triad of microangiopathic hemolytic anemia, thrombocytopenia and kidney injury, classically after infection with Shiga toxin-producing bacteria. This question concerns a child; the page explains how adult presentations differ.',
    ['cond.hemolytic-uremic-syndrome', 'cond.acute-kidney-injury'], [KDIGO_AKI, OPENSTAX],
  ),

  // ─── Chronic and glomerular kidney disease (7) ────────────────────────────
  q(
    'ckd-needs-three-months', CKD, 'recall', 1,
    'What must be true before reduced kidney function or kidney damage is called chronic kidney disease?',
    ['The creatinine has doubled in one week', 'The patient needs dialysis', 'The abnormality has been present for more than three months', 'Both kidneys are small on ultrasound'],
    2,
    '[[cond.chronic-kidney-disease|Chronic kidney disease]] is an abnormality of kidney structure or function present for more than three months, such as an eGFR below 60 mL/min/1.73 m² or persistent albuminuria. A single abnormal result cannot distinguish it from acute kidney injury.',
    ['cond.chronic-kidney-disease', 'lab.egfr', 'lab.uacr'], [KDIGO_CKD],
  ),
  q(
    'ckd-gfr-category', CKD, 'interpretation', 2,
    'A stable outpatient has had an eGFR of about 38 mL/min/1.73 m² for a year. Which GFR category is this?',
    ['G2', 'G3b', 'G4', 'G5'],
    1,
    'G3b covers an eGFR of 30–44; G3a is 45–59, G4 is 15–29 and G5 is below 15. Staging is completed by adding the albuminuria category from the [[lab.uacr|urine albumin-to-creatinine ratio]], because both predict risk ([[cond.chronic-kidney-disease]], [[lab.egfr]]).',
    ['cond.chronic-kidney-disease', 'lab.egfr', 'lab.uacr'], [KDIGO_CKD],
  ),
  q(
    'anemia-of-kidney-failure', CKD, 'recall', 1,
    'Anemia is common in advanced chronic kidney disease. What is the main reason?',
    ['The kidneys destroy red cells in the glomeruli', 'Blood is lost into the urine every day', 'Vitamin B12 cannot be absorbed', 'The failing kidneys make too little erythropoietin'],
    3,
    'The kidney is the main source of erythropoietin, the hormone that drives red cell production, and output falls as kidney tissue is lost. Iron deficiency often adds to it. The same loss of kidney tissue disturbs phosphate, calcium and vitamin D handling ([[cond.end-stage-kidney-disease]], [[drug.phosphate-binders]]).',
    ['cond.chronic-kidney-disease', 'cond.end-stage-kidney-disease'], [KDIGO_CKD, OPENSTAX],
  ),
  q(
    'renal-artery-stenosis-after-ace-inhibitor', CKD, 'interpretation', 3,
    'An older smoker with hard-to-control hypertension and vascular disease starts an angiotensin-converting enzyme inhibitor. Two weeks later the creatinine has risen markedly. Which underlying condition should be suspected?',
    ['Polycystic kidney disease', 'Minimal change disease', 'Kidney stones', 'Narrowing of the renal arteries on both sides'],
    3,
    'Behind a tight [[cond.renal-artery-stenosis|renal artery stenosis]], filtration depends on angiotensin II constricting the efferent arteriole; removing that constriction drops the filtration pressure. A large creatinine rise after starting such a drug is therefore a clue to stenosis affecting both kidneys or a single working kidney.',
    ['cond.renal-artery-stenosis', 'phys.raas', 'phys.glomerular-filtration'], ['src.kdigo-bp-ckd-2021', OPENSTAX],
  ),
  q(
    'nephrotic-syndrome-features', CKD, 'recall', 2,
    'Which set of features defines the nephrotic syndrome?',
    ['Heavy proteinuria, low plasma albumin and edema, often with raised lipids', 'Visible hematuria, hypertension and red cell casts', 'Fever, flank pain and white cell casts', 'Low urine sodium, concentrated urine and a bland sediment'],
    0,
    '[[cond.nephrotic-syndrome|Nephrotic syndrome]] is heavy protein loss (more than about 3.5 g a day in adults) with low albumin and edema; raised lipids and an increased risk of blood clots accompany it. Hematuria, hypertension and red cell casts describe the nephritic pattern instead.',
    ['cond.nephrotic-syndrome', 'find.proteinuria', 'find.edema'], [KDIGO_GN],
  ),
  q(
    'nephritic-syndrome-after-throat-infection', CKD, 'interpretation', 2,
    'Two weeks after a sore throat a child passes cola-colored urine and has puffy eyes and a raised blood pressure. Urinalysis shows blood, moderate protein and red cell casts. Which pattern of kidney disease is this?',
    ['Nephrotic syndrome', 'Acute pyelonephritis', 'Nephritic syndrome from glomerulonephritis', 'Renal tubular acidosis'],
    2,
    'Hematuria with red cell casts, hypertension, some edema and reduced filtration make up the nephritic syndrome, here following a streptococcal infection. Inflammation of the glomeruli lets red cells through, whereas the nephrotic pattern is dominated by protein loss ([[cond.glomerulonephritis]], [[find.hematuria]]).',
    ['cond.glomerulonephritis', 'find.hematuria', 'lab.urine-microscopy'], [KDIGO_GN],
  ),
  q(
    'renal-tubular-acidosis-normal-gap', CKD, 'interpretation', 3,
    'A patient has a low bicarbonate, a high chloride and a normal anion gap, with no diarrhea. Kidney filtration is only mildly reduced. Which kidney disorder should be considered?',
    ['Lactic acidosis from shock', 'Renal tubular acidosis', 'Diabetic ketoacidosis', 'Nephrotic syndrome'],
    1,
    'In [[cond.renal-tubular-acidosis|renal tubular acidosis]] the tubules fail to excrete acid or to reclaim bicarbonate, and chloride rises to fill the gap, so the [[lab.anion-gap|anion gap]] stays normal. Lactic acidosis and ketoacidosis add unmeasured anions and widen the gap.',
    ['cond.renal-tubular-acidosis', 'lab.anion-gap', 'phys.renal-acid-base'], [TIETZ, OPENSTAX],
  ),

  // ─── Stones, obstruction and infection (3) ────────────────────────────────
  q(
    'infected-obstructed-kidney-emergency', UROLOGY, 'safety', 2,
    'A patient with a known 8 mm stone lodged in the ureter develops fever, rigors and a falling blood pressure. What does this combination require?',
    ['Stronger pain relief and discharge with a urine strainer', 'Oral antibiotics and review in one week', 'A planned shock-wave lithotripsy session next month', 'Urgent antibiotics and drainage of the blocked kidney'],
    3,
    'Infected urine trapped behind an obstruction is a form of undrained pus and can cause rapidly progressive sepsis; antibiotics alone are not enough. The kidney is decompressed urgently by a [[proc.nephrostomy|nephrostomy or ureteral stent]], and the stone is dealt with later ([[cond.kidney-stones]], [[cond.pyelonephritis]]).',
    ['cond.kidney-stones', 'proc.nephrostomy', 'cond.pyelonephritis', 'cond.obstructive-uropathy'], ['src.stones-surgical-aua-2016', 'src.ssc-2021'],
  ),
  q(
    'post-obstructive-diuresis-watch', UROLOGY, 'safety', 2,
    'An older man with acute urinary retention has a catheter placed and drains 1.4 liters at once. Over the next hours he continues to pass very large volumes of urine. What is the main concern?',
    ['The catheter balloon is too small', 'The bladder will rupture as it empties', 'He may become volume depleted and lose electrolytes, so output and blood tests need close monitoring', 'The urine will become infected within the hour'],
    2,
    'After a long-standing blockage is relieved, the kidneys can pass large volumes of salt and water (post-obstructive diuresis). Most cases settle, but output, blood pressure, sodium and potassium are watched and losses replaced per local protocol ([[cond.urinary-retention]], [[cond.obstructive-uropathy]], [[proc.fluid-balance-monitoring]]).',
    ['cond.urinary-retention', 'cond.obstructive-uropathy', 'proc.fluid-balance-monitoring', 'proc.urinary-catheterization'], ['src.bph-aua-2023', OPENSTAX],
  ),
  q(
    'catheter-bacteriuria-without-symptoms', UROLOGY, 'decision', 2,
    'A routine urine sample from a comfortable, afebrile nursing-home resident with a long-term catheter grows bacteria. She is not pregnant, has no new symptoms and no urological procedure is planned. What is the recommended approach?',
    ['Start a broad-spectrum intravenous antibiotic', 'Do not treat with antibiotics; bacteria without symptoms are expected with a long-term catheter', 'Irrigate the bladder with antiseptic daily', 'Repeat the culture every day until it is negative'],
    1,
    'Almost every long-term catheter becomes colonized, and treating bacteria in the absence of symptoms does not help and promotes resistance. Antibiotics are for symptomatic [[cond.urinary-tract-infection|urinary tract infection]]; the main exceptions for treating symptom-free bacteriuria are pregnancy and before urological procedures that breach the lining ([[proc.urinary-catheterization]]).',
    ['cond.urinary-tract-infection', 'proc.urinary-catheterization', 'drug.antibiotics-urinary'], [CAUTI],
  ),

  // ─── Sodium, potassium and other electrolytes (3) ─────────────────────────
  q(
    'hyponatremia-overcorrection-risk', LYTES, 'safety', 2,
    'A patient with long-standing severe hyponatremia is being treated. Why must the sodium concentration be raised in a controlled way with frequent rechecks?',
    ['Rapid correction causes kidney stones', 'Rapid correction makes the potassium rise dangerously', 'Rapid correction can cause osmotic demyelination, a serious brain injury', 'Rapid correction causes the sodium to fall again within the hour'],
    2,
    'Brain cells adapt to chronic low sodium by shedding solutes; raising the sodium too fast then pulls water out of them and can damage myelin (osmotic demyelination). Guidelines set a limit on the rise in the first 24 hours (commonly around 8 to 10 mmol/L; guidelines differ), with the exact target per local protocol ([[cond.hyponatremia]], [[lab.sodium]]).',
    ['cond.hyponatremia', 'lab.sodium', 'drug.hypertonic-saline', 'tool.fluid-sodium-lab'], [HYPONA],
  ),
  q(
    'hypernatremia-is-a-water-deficit', LYTES, 'interpretation', 2,
    'A frail older adult with a chest infection who has been too drowsy to drink has a sodium of 158 mmol/L. What does this result most often represent?',
    ['Too much dietary salt', 'A deficit of water relative to sodium', 'Excess antidiuretic hormone', 'Laboratory error from a hemolyzed sample'],
    1,
    '[[cond.hypernatremia|Hypernatremia]] almost always means water has been lost or not replaced, typically in someone who cannot sense thirst or reach water. It is corrected by replacing water gradually, since rapid correction of a chronic disturbance risks brain swelling ([[phys.water-balance]], [[find.hypovolemia]]).',
    ['cond.hypernatremia', 'phys.water-balance', 'lab.sodium', 'tool.fluid-sodium-lab'], [OPENSTAX, TIETZ],
  ),
  q(
    'hypokalemia-resistant-check-magnesium', LYTES, 'decision', 2,
    'A patient taking a diuretic has a potassium that stays low despite two days of potassium replacement. Which other blood test should be checked and corrected?',
    ['Magnesium', 'Bilirubin', 'Troponin', 'Uric acid'],
    0,
    'Low magnesium increases potassium loss in the urine, so [[cond.hypokalemia|hypokalemia]] often cannot be corrected until [[cond.hypomagnesemia|hypomagnesemia]] is treated. The two commonly occur together with diuretics, diarrhea and alcohol use disorder ([[lab.magnesium]]).',
    ['cond.hypokalemia', 'cond.hypomagnesemia', 'lab.magnesium', 'drug.potassium-chloride'], [KDIGO_K, TIETZ],
  ),

  // ─── Procedures and renal replacement (8) ─────────────────────────────────
  q(
    'bladder-scan-before-catheter', PROCEDURES, 'decision', 1,
    'A postoperative patient has not passed urine for eight hours and has lower abdominal discomfort. Which bedside step best answers whether the bladder is full without an invasive procedure?',
    ['Insert a urinary catheter straight away', 'Send a 24-hour urine collection', 'Perform a bladder scan', 'Give a diuretic and wait'],
    2,
    'A [[proc.bladder-scan|bladder scan]] estimates the urine volume with ultrasound in under a minute, separating [[cond.urinary-retention|retention]] (a full bladder) from low urine production (an empty one). It avoids unnecessary catheters and the infections that follow them.',
    ['proc.bladder-scan', 'cond.urinary-retention', 'find.oliguria'], [CAUTI],
  ),
  q(
    'catheter-remove-when-not-needed', PROCEDURES, 'safety', 1,
    'Which single practice does most to prevent catheter-associated urinary tract infection?',
    ['Changing the catheter every day', 'Removing the catheter as soon as it is no longer needed, and not placing one without a clear indication', 'Giving every catheterized patient preventive antibiotics', 'Disconnecting the bag from the catheter twice a day to rinse the tubing'],
    1,
    'Infection risk rises with each day a catheter stays in, so the strongest measures are avoiding unnecessary catheters and reviewing the need daily. Aseptic insertion and a closed drainage system kept below the bladder matter too; routine preventive antibiotics are not recommended ([[proc.urinary-catheterization]]).',
    ['proc.urinary-catheterization', 'cond.urinary-tract-infection'], [CAUTI],
  ),
  q(
    'catheter-urine-sample-from-port', PROCEDURES, 'safety', 1,
    'A urine culture is needed from a patient with an indwelling catheter. Where should the specimen be taken from?',
    ['The drainage bag, by opening the outlet tap', 'The tubing, after disconnecting it from the catheter', 'The catheter tip, after removal', 'The sampling port, using aseptic technique'],
    3,
    'Urine in the bag has been standing and grows bacteria that do not reflect the bladder, and breaking the closed system invites infection. A fresh sample is drawn aseptically from the sampling port ([[proc.urine-specimen-collection]]); a non-catheterized patient gives a midstream clean-catch sample.',
    ['proc.urine-specimen-collection', 'proc.urinary-catheterization', 'lab.urinalysis'], [CAUTI, TIETZ],
  ),
  q(
    'ultrasound-first-for-obstruction', PROCEDURES, 'decision', 2,
    'A patient has acute kidney injury with no obvious cause. Which imaging test is the usual first choice to look for a blockage to urine flow?',
    ['Ultrasound of the kidneys and bladder', 'Contrast angiography of the renal arteries', 'Magnetic resonance imaging of the brain', 'A nuclear medicine bone scan'],
    0,
    '[[proc.renal-ultrasound|Ultrasound]] shows a dilated collecting system (hydronephrosis), kidney size and a full bladder at the bedside, with no radiation or contrast. Finding obstruction matters because it is a reversible cause of kidney injury ([[cond.obstructive-uropathy]]).',
    ['proc.renal-ultrasound', 'cond.obstructive-uropathy', 'cond.acute-kidney-injury'], [KDIGO_AKI],
  ),
  q(
    'urgent-dialysis-indications', PROCEDURES, 'decision', 3,
    'Which situation in a patient with acute kidney injury is a recognized reason to start dialysis urgently?',
    ['A creatinine that has risen but with normal potassium, normal pH and no fluid overload', 'A urine output of 40 mL per hour', 'Severe hyperkalemia that persists despite medical treatment', 'A mildly low hemoglobin'],
    2,
    'Dialysis is started urgently for life-threatening problems that medical treatment has not controlled: refractory [[hyperkalemia]], severe acidosis, fluid overload with pulmonary edema, uremic complications such as pericarditis or encephalopathy, and some poisonings. A creatinine number alone is not an indication ([[proc.hemodialysis]], [[cond.acute-kidney-injury]]).',
    ['proc.hemodialysis', 'cond.acute-kidney-injury', 'find.uremia', 'find.fluid-overload'], [KDIGO_AKI, KDIGO_K],
  ),
  q(
    'protect-the-fistula-arm', PROCEDURES, 'safety', 1,
    'A patient on hemodialysis has an arteriovenous fistula in the left forearm. Which instruction protects it?',
    ['Use the left arm for all blood pressure readings so the fistula is monitored', 'Do not take blood pressure, draw blood or place intravenous lines in the left arm', 'Apply a tight bandage over the fistula between sessions', 'Draw routine blood samples from the fistula to spare other veins'],
    1,
    'Cuff pressure, needles and tight dressings can clot or damage a fistula, which is the patient\'s lifeline. A working fistula has a palpable buzz (thrill) and an audible bruit; loss of either needs urgent review ([[proc.dialysis-access]]).',
    ['proc.dialysis-access', 'proc.hemodialysis'], ['src.kdoqi-access-2019'],
  ),
  q(
    'peritoneal-dialysis-cloudy-fluid', PROCEDURES, 'interpretation', 2,
    'A patient on peritoneal dialysis notices that the drained fluid is cloudy and has abdominal pain. What should be assumed until proved otherwise?',
    ['Normal fibrin that needs no action', 'Too much glucose in the dialysis solution', 'A blocked urinary catheter', 'Peritonitis related to the dialysis'],
    3,
    'Cloudy effluent with abdominal pain is peritoneal dialysis peritonitis until shown otherwise; the fluid is sent for cell count and culture and treatment started per local protocol. It is the main infectious complication of [[proc.peritoneal-dialysis|peritoneal dialysis]].',
    ['proc.peritoneal-dialysis', 'cond.end-stage-kidney-disease'], [KDIGO_CKD],
  ),
  q(
    'daily-weight-tracks-fluid', PROCEDURES, 'interpretation', 1,
    'A patient with heart and kidney disease weighs 2 kg more than yesterday on the same scale at the same time of day. What is the most likely meaning?',
    ['A gain of about 2 kg of muscle', 'Retention of about 2 liters of fluid', 'A laboratory error', 'A gain of about 200 mL of fluid'],
    1,
    'Short-term weight change is almost entirely water, and one liter of water weighs one kilogram, so daily weight is often more accurate than an intake–output chart with missed entries. See [[proc.fluid-balance-monitoring]] and [[find.fluid-overload]].',
    ['proc.fluid-balance-monitoring', 'find.fluid-overload', 'proc.volume-status-assessment'], [OPENSTAX],
  ),

  // ─── Fluids and drugs (7) ─────────────────────────────────────────────────
  q(
    'saline-large-volume-hyperchloremic-acidosis', DRUGS, 'interpretation', 3,
    'After several liters of 0.9 % sodium chloride a patient\'s bicarbonate has fallen and the chloride has risen, with a normal anion gap. What is the likely explanation?',
    ['Lactic acidosis from the fluid itself', 'Ketoacidosis triggered by the sodium', 'A hyperchloremic acidosis caused by the high chloride content of the fluid', 'Laboratory contamination'],
    2,
    'So-called normal saline contains far more chloride than plasma, and large volumes can produce a normal anion gap (hyperchloremic) acidosis. Balanced crystalloids have a chloride content closer to plasma; which fluid is better in which patient is still debated ([[drug.crystalloids]], [[proc.intravenous-fluid-therapy]]).',
    ['drug.crystalloids', 'proc.intravenous-fluid-therapy', 'lab.chloride', 'lab.anion-gap'], [KDIGO_AKI, TIETZ],
  ),
  q(
    'hypertonic-saline-when', DRUGS, 'decision', 2,
    'For which patient is hypertonic (3 %) saline most clearly indicated?',
    ['A comfortable outpatient with a mildly low sodium found on routine testing', 'A patient with volume overload and a normal sodium', 'A patient with a high sodium who is thirsty', 'A patient with severe hyponatremia who is having a seizure'],
    3,
    '[[drug.hypertonic-saline|Hypertonic saline]] is reserved for hyponatremia with severe symptoms such as seizures or coma, where a small prompt rise in sodium reduces brain swelling. It is given under close monitoring per local protocol because overcorrection is dangerous ([[cond.hyponatremia]]).',
    ['drug.hypertonic-saline', 'cond.hyponatremia', 'lab.sodium'], [HYPONA],
  ),
  q(
    'thiazide-site-and-effects', DRUGS, 'recall', 2,
    'Where do thiazide diuretics act, and which electrolyte pattern do they characteristically cause?',
    ['The thick ascending limb; high potassium and low calcium', 'The distal convoluted tubule; low sodium and low potassium, with a tendency to raise calcium', 'The collecting duct; high potassium', 'The proximal tubule; high bicarbonate and high sodium'],
    1,
    '[[drug.thiazide-diuretics|Thiazides]] block the sodium–chloride transporter of the [[anat.distal-tubule|distal convoluted tubule]]. They can cause [[cond.hyponatremia|hyponatremia]] and [[cond.hypokalemia|hypokalemia]] and reduce urinary calcium, the last of which is put to use in preventing some [[cond.kidney-stones|kidney stones]].',
    ['drug.thiazide-diuretics', 'anat.distal-tubule', 'cond.hyponatremia', 'cond.hypokalemia'], [OPENSTAX, 'src.stones-medical-aua-2014'],
  ),
  q(
    'intravenous-potassium-never-pushed', DRUGS, 'safety', 1,
    'Which statement about intravenous potassium chloride is a core safety rule?',
    ['It is never given as a rapid undiluted push; it is diluted and infused at a controlled rate', 'It should be given as fast as possible when the potassium is low', 'It can be mixed at the bedside from concentrated ampoules without checks', 'It is safe to give without monitoring when kidney function is poor'],
    0,
    'A rapid bolus of concentrated potassium can stop the heart, so intravenous [[drug.potassium-chloride|potassium]] is diluted, infused through a pump at a limited rate per local protocol, and treated as a high-alert medicine. Oral replacement is preferred when the deficit is not urgent ([[cond.hypokalemia]]).',
    ['drug.potassium-chloride', 'cond.hypokalemia', 'lab.potassium'], [KDIGO_K],
  ),
  q(
    'potassium-binders-are-slow', DRUGS, 'interpretation', 2,
    'A patient has a potassium of 6.8 mmol/L with electrocardiogram changes. Where do potassium binders fit in treatment?',
    ['They are the first and only treatment needed', 'They stabilize the heart muscle within minutes', 'They remove potassium through the gut over hours, so they do not replace emergency measures', 'They shift potassium into cells within minutes'],
    2,
    '[[drug.potassium-binders|Potassium binders]] exchange potassium in the bowel and lower the level over hours to days. Emergency [[hyperkalemia]] treatment relies first on protecting the heart, shifting potassium into cells and, if needed, [[proc.hemodialysis|dialysis]].',
    ['drug.potassium-binders', 'proc.hemodialysis', 'lab.potassium'], [KDIGO_K],
  ),
  q(
    'phosphate-binders-with-meals', DRUGS, 'recall', 1,
    'A patient on dialysis asks when to take the prescribed phosphate binder. What is the correct advice, and why?',
    ['At bedtime, so it works overnight', 'First thing in the morning on an empty stomach', 'Only on dialysis days, after the session', 'With meals, because it works by binding phosphate in food'],
    3,
    '[[drug.phosphate-binders|Phosphate binders]] trap dietary phosphate in the gut so that it is not absorbed; taken away from food they have nothing to bind. Failing kidneys cannot excrete phosphate, which is why it accumulates in [[cond.end-stage-kidney-disease|end-stage kidney disease]] ([[lab.phosphate]]).',
    ['drug.phosphate-binders', 'cond.end-stage-kidney-disease', 'lab.phosphate'], [KDIGO_CKD],
  ),
  q(
    'cystitis-drug-not-for-pyelonephritis', DRUGS, 'decision', 3,
    'Some oral antibiotics used for simple bladder infection reach high concentrations in urine but low concentrations in blood and kidney tissue. What follows from this?',
    ['They are the best choice for pyelonephritis with sepsis', 'They are suitable for uncomplicated cystitis but not for pyelonephritis', 'They should be given intravenously for cystitis', 'They treat bacteria in the blood better than in the bladder'],
    1,
    'An infection of kidney tissue needs a drug that reaches effective levels in tissue and blood, so agents that concentrate only in urine (nitrofurantoin is the usual example) are kept for [[cond.urinary-tract-infection|cystitis]]. Choice also depends on local resistance, culture results and kidney function ([[drug.antibiotics-urinary]], [[cond.pyelonephritis]]).',
    ['drug.antibiotics-urinary', 'cond.pyelonephritis', 'cond.urinary-tract-infection'], ['src.uti-idsa-2010'],
  ),
];

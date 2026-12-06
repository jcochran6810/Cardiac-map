import type { Question } from '@/platform/learning/types';

/**
 * Renal question bank, part A: structure, kidney physiology, fluid and electrolyte physiology, and bedside findings.
 * Every keyed answer rests on a statement of the canonical page(s) in `refs` (draft: awaiting clinical review).
 * All numbers in stems are synthetic teaching values.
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

const ANATOMY = 'Kidney and urinary tract anatomy';
const FILTRATION = 'Filtration, clearance and tubular function';
const FLUIDS = 'Body water, sodium, potassium and acid–base';
const SIGNS = 'Signs and symptoms';

const OPENSTAX = 'src.openstax-ap2e';
const TIETZ = 'src.tietz';
const KDIGO_AKI = 'src.kdigo-aki-2012';

export const PART: Question[] = [
  // ─── Anatomy (9) ──────────────────────────────────────────────────────────
  q(
    'right-kidney-sits-lower', ANATOMY, 'recall', 1,
    'The two kidneys lie behind the peritoneum on either side of the spine. Why does the right kidney usually sit slightly lower than the left?',
    ['The right renal artery is shorter than the left', 'The right ureter is longer and pulls the kidney down', 'The liver occupies the space above it', 'The spleen pushes the left kidney upward'],
    2,
    'The large right lobe of the liver sits above the right kidney, so that kidney lies a little lower. Both [[anat.kidneys|kidneys]] are retroperitoneal and partly protected by the lower ribs, which is why kidney pain is felt in the flank and back.',
    ['anat.kidneys'], [OPENSTAX],
  ),
  q(
    'glomeruli-live-in-cortex', ANATOMY, 'recall', 1,
    'A kidney is cut in half lengthwise. In which region are the glomeruli (the filtering tufts of capillaries) found?',
    ['The renal pyramids of the medulla', 'The cortex, the outer layer', 'The renal pelvis', 'The renal sinus fat'],
    1,
    'Glomeruli and the convoluted tubules lie in the cortex; the medulla holds the loops of Henle and collecting ducts arranged in pyramids. See [[anat.renal-cortex-and-medulla]] and [[anat.glomerulus]].',
    ['anat.renal-cortex-and-medulla', 'anat.glomerulus'], [OPENSTAX],
  ),
  q(
    'efferent-arteriole-feeds-peritubular-capillaries', ANATOMY, 'recall', 2,
    'Blood leaving a glomerulus has not yet given up its oxygen to the tubules. Through which vessel does it leave, and where does it go next?',
    ['The afferent arteriole, then the interlobular vein', 'The arcuate vein, then the renal vein', 'The vasa recta, then the afferent arteriole', 'The efferent arteriole, then the peritubular capillaries'],
    3,
    'The kidney has two capillary beds in series: the glomerular capillaries drain into an efferent arteriole, which then breaks up into peritubular capillaries (and the vasa recta in the medulla) around the tubules. This arrangement, described in [[anat.renal-blood-supply]], lets the tone of the two arterioles set filtration pressure.',
    ['anat.renal-blood-supply', 'anat.glomerulus'], [OPENSTAX],
  ),
  q(
    'filtration-barrier-holds-back-albumin', ANATOMY, 'recall', 2,
    'Which description best matches the glomerular filtration barrier that normally keeps albumin out of the urine?',
    ['Fenestrated endothelium, a basement membrane and podocyte foot processes joined by slit diaphragms', 'A continuous endothelium with tight junctions and a thick smooth muscle coat', 'A single layer of tubular cells with a brush border', 'Mesangial cells alone, which engulf every filtered protein'],
    0,
    'The barrier has three layers: fenestrated endothelium, the glomerular basement membrane and the podocyte slit diaphragms; together they restrict molecules by size and by charge. Damage to it is the common pathway to [[find.proteinuria|proteinuria]] and [[cond.nephrotic-syndrome|nephrotic syndrome]].',
    ['anat.glomerulus', 'find.proteinuria'], [OPENSTAX],
  ),
  q(
    'proximal-tubule-bulk-reabsorption', ANATOMY, 'recall', 1,
    'Which segment of the nephron reabsorbs the largest share of the filtered sodium and water, and normally almost all of the filtered glucose?',
    ['Collecting duct', 'Distal convoluted tubule', 'Proximal tubule', 'Thin descending limb of the loop of Henle'],
    2,
    'The [[anat.proximal-tubule|proximal tubule]] does the bulk work: roughly two thirds of the filtered sodium and water and nearly all glucose and amino acids are reclaimed there. Later segments handle smaller amounts but do the fine adjustment.',
    ['anat.proximal-tubule', 'phys.tubular-reabsorption-and-secretion', 'tool.nephron-transport-lab'], [OPENSTAX],
  ),
  q(
    'thick-ascending-limb-salt-without-water', ANATOMY, 'interpretation', 2,
    'The thick ascending limb of the loop of Henle pumps sodium, potassium and chloride out of the tubule but its wall does not let water follow. What is the direct result for the fluid leaving this segment?',
    ['It is more concentrated than plasma', 'It is more dilute than plasma', 'It has the same concentration as plasma', 'It contains no sodium at all'],
    1,
    'Removing salt without water dilutes the tubular fluid and loads the medulla with solute, which is the engine of the [[phys.urine-concentration|countercurrent mechanism]]. The transporter responsible is the one blocked by loop diuretics such as [[furosemide]].',
    ['anat.loop-of-henle', 'phys.urine-concentration'], [OPENSTAX],
  ),
  q(
    'macula-densa-senses-chloride-delivery', ANATOMY, 'recall', 2,
    'The juxtaglomerular apparatus sits where the distal tubule touches its own glomerulus. What do its macula densa cells sense?',
    ['The oxygen content of blood in the afferent arteriole', 'The plasma potassium concentration', 'The stretch of the bladder wall', 'The delivery of sodium chloride in the tubular fluid'],
    3,
    'Macula densa cells sample the salt content of tubular fluid and signal to the afferent arteriole and the renin-releasing granular cells (tubuloglomerular feedback). The [[anat.juxtaglomerular-apparatus|juxtaglomerular apparatus]] is therefore the starting point of the [[phys.raas|renin–angiotensin–aldosterone system]].',
    ['anat.juxtaglomerular-apparatus', 'phys.raas', 'phys.renal-autoregulation'], [OPENSTAX],
  ),
  q(
    'ureter-narrow-points', ANATOMY, 'interpretation', 2,
    'A small stone passes down the ureter and causes pain that moves from the flank toward the groin, then urinary urgency. At which of these points is a stone especially likely to lodge?',
    ['The middle of the renal cortex', 'The dome of the bladder', 'Where the ureter enters the bladder wall', 'The bulbar urethra'],
    2,
    'The [[anat.ureters|ureter]] narrows where it leaves the renal pelvis, where it crosses the pelvic brim over the iliac vessels, and where it tunnels through the bladder wall; stones tend to stop at these points. A stone at the bladder end often causes frequency and urgency as well as pain ([[cond.kidney-stones]]).',
    ['anat.ureters', 'cond.kidney-stones', 'find.flank-pain'], [OPENSTAX],
  ),
  q(
    'short-female-urethra-and-cystitis', ANATOMY, 'recall', 1,
    'Bladder infection is much more common in women than in men. Which anatomical fact is the main explanation usually given?',
    ['The female bladder has no internal sphincter muscle at all', 'The female urethra is short and opens close to the vagina and anus', 'The female ureters are wider', 'The female kidney filters less plasma'],
    1,
    'A short [[anat.urethra|urethra]] with its opening near the bowel flora gives bacteria a short path to the bladder. This is why uncomplicated [[cond.urinary-tract-infection|cystitis]] is common in women, while infection in men more often prompts a search for an underlying cause.',
    ['anat.urethra', 'cond.urinary-tract-infection'], [OPENSTAX],
  ),

  // ─── Filtration, clearance and tubular function (7) ───────────────────────
  q(
    'normal-gfr-and-daily-filtrate', FILTRATION, 'recall', 1,
    'In a healthy young adult the glomerular filtration rate is roughly 125 mL per minute. About how much filtrate is that in a day, and how much of it is normally reabsorbed?',
    ['About 18 liters; about half', 'About 1.5 liters; none', 'About 180 liters; about 99 %', 'About 1,800 liters; about 10 %'],
    2,
    'Roughly 180 liters are filtered each day and all but one to two liters are reabsorbed, so small changes in tubular reabsorption produce large changes in urine volume. See [[phys.glomerular-filtration]] and [[phys.tubular-reabsorption-and-secretion]].',
    ['phys.glomerular-filtration', 'phys.tubular-reabsorption-and-secretion'], [OPENSTAX],
  ),
  q(
    'nsaid-afferent-arteriole-low-flow', FILTRATION, 'interpretation', 2,
    'An older adult who is volume depleted after several days of vomiting has been taking a non-steroidal anti-inflammatory drug for back pain, and the creatinine has risen. By which mechanism does the drug lower filtration in this setting?',
    ['It blocks the sodium–potassium–chloride transporter in the loop of Henle', 'It removes the prostaglandins that keep the afferent arteriole open', 'It dilates the efferent arteriole by blocking angiotensin II', 'It obstructs the collecting ducts with crystals'],
    1,
    'When kidney perfusion is low, prostaglandins dilate the afferent arteriole to protect filtration; blocking their synthesis removes that protection and [[phys.glomerular-filtration|GFR]] falls. This is a classic contributor to [[cond.prerenal-azotemia|prerenal acute kidney injury]].',
    ['phys.renal-autoregulation', 'cond.prerenal-azotemia', 'cond.acute-kidney-injury'], [OPENSTAX, KDIGO_AKI],
  ),
  q(
    'angiotensin-ii-efferent-tone', FILTRATION, 'interpretation', 2,
    'Angiotensin II constricts the efferent arteriole more than the afferent arteriole. What is the expected effect on the glomerulus of starting a drug that blocks angiotensin II formation?',
    ['Glomerular capillary pressure rises and filtration rises sharply', 'Renal blood flow stops', 'The filtration barrier becomes freely permeable to albumin', 'Glomerular capillary pressure falls, usually with a small fall in filtration'],
    3,
    'Relaxing the efferent arteriole lowers the pressure inside the glomerular capillaries; filtration dips slightly, and the lower pressure is thought to protect the glomerulus over time. A large fall in filtration after starting such a drug (for example [[lisinopril]]) raises the question of [[cond.renal-artery-stenosis|renal artery stenosis]] or volume depletion.',
    ['phys.raas', 'phys.glomerular-filtration', 'cond.renal-artery-stenosis'], [OPENSTAX],
  ),
  q(
    'creatinine-clearance-overestimates-gfr', FILTRATION, 'recall', 3,
    'Creatinine clearance is used as an estimate of glomerular filtration rate. Why does it tend to read slightly higher than the true filtration rate?',
    ['A small amount of creatinine is secreted by the tubules as well as filtered', 'Creatinine is reabsorbed in the proximal tubule', 'Creatinine is bound to albumin and cannot be filtered', 'Creatinine is made in the kidney itself'],
    0,
    'An ideal filtration marker is freely filtered and neither secreted nor reabsorbed. Creatinine is also secreted a little by the proximal tubule, so its clearance overestimates GFR, and the error grows as kidney function falls ([[phys.renal-clearance]], [[lab.creatinine]]).',
    ['phys.renal-clearance', 'lab.creatinine', 'lab.egfr'], [TIETZ, OPENSTAX],
  ),
  q(
    'clearance-formula-worked', FILTRATION, 'interpretation', 2,
    'In a teaching example, the urine creatinine is 100 mg/dL, the urine flow is 1 mL per minute and the plasma creatinine is 1 mg/dL. What is the creatinine clearance?',
    ['1 mL per minute', '10 mL per minute', '100 mL per minute', '1,000 mL per minute'],
    2,
    'Clearance = (urine concentration × urine flow) ÷ plasma concentration = (100 × 1) ÷ 1 = 100 mL per minute. Clearance is the volume of plasma completely cleared of a substance per unit time ([[phys.renal-clearance]]).',
    ['phys.renal-clearance', 'lab.creatinine'], [OPENSTAX],
  ),
  q(
    'adh-opens-collecting-duct-water-channels', FILTRATION, 'recall', 1,
    'Antidiuretic hormone (ADH, vasopressin) makes the urine concentrated. What does it do in the kidney?',
    ['It increases the glomerular filtration rate', 'It inserts water channels into the collecting duct so water can leave the tubule', 'It blocks sodium reabsorption in the proximal tubule', 'It makes the thick ascending limb permeable to water'],
    1,
    'ADH adds aquaporin water channels to the wall of the [[anat.collecting-duct|collecting duct]], so water moves out into the salty medulla and the urine becomes concentrated. Without ADH, or without a kidney response to it, large volumes of dilute urine are passed ([[cond.diabetes-insipidus]]).',
    ['phys.urine-concentration', 'phys.water-balance', 'anat.collecting-duct'], [OPENSTAX],
  ),
  q(
    'aldosterone-sodium-in-potassium-out', FILTRATION, 'recall', 2,
    'Aldosterone acts on the principal cells of the late distal tubule and collecting duct. What is its combined effect?',
    ['Sodium and potassium are both excreted', 'Water is reabsorbed without any sodium', 'Calcium is reabsorbed and phosphate is excreted', 'Sodium is reabsorbed and potassium is secreted'],
    3,
    'Aldosterone increases sodium reabsorption and, linked to it, potassium (and hydrogen ion) secretion. Too little aldosterone effect, as with [[spironolactone]] or adrenal failure, therefore tends toward [[hyperkalemia]]; too much causes [[cond.hypokalemia|hypokalemia]].',
    ['phys.raas', 'phys.potassium-balance', 'phys.sodium-balance'], [OPENSTAX],
  ),

  // ─── Body water, sodium, potassium and acid–base (6) ──────────────────────
  q(
    'isotonic-saline-stays-extracellular', FLUIDS, 'interpretation', 2,
    'One liter of isotonic (0.9 %) sodium chloride is infused into an adult. Once it has distributed, where is most of it?',
    ['Spread evenly through total body water, two thirds inside cells', 'Entirely inside the blood vessels', 'Entirely inside the cells', 'In the extracellular fluid, with roughly a quarter of it in plasma'],
    3,
    'Sodium is held outside cells, so isotonic saline stays in the extracellular compartment, and plasma is only about a quarter of that compartment. This is why crystalloid volumes given for shock are larger than the blood volume they replace ([[phys.body-fluid-compartments]], [[drug.crystalloids]]).',
    ['phys.body-fluid-compartments', 'drug.crystalloids', 'tool.fluid-sodium-lab'], [OPENSTAX],
  ),
  q(
    'urea-is-an-ineffective-osmole', FLUIDS, 'interpretation', 3,
    'A patient with kidney failure has a high measured plasma osmolality because the urea is very high, yet water does not shift out of the cells. Why?',
    ['Urea is too large to dissolve in plasma', 'Urea is actively pumped into cells by insulin', 'Urea crosses cell membranes, so it does not create a lasting osmotic pull across them', 'Urea binds sodium and removes it from solution'],
    2,
    'Tonicity counts only solutes that stay on one side of the cell membrane, such as sodium. Urea raises [[lab.osmolality|osmolality]] but equilibrates across membranes, so it is an "ineffective" osmole ([[phys.osmolality-and-tonicity]]).',
    ['phys.osmolality-and-tonicity', 'lab.osmolality'], [OPENSTAX, TIETZ],
  ),
  q(
    'calculated-osmolality-worked', FLUIDS, 'interpretation', 2,
    'In a teaching example the sodium is 140 mmol/L, glucose 90 mg/dL and blood urea nitrogen 14 mg/dL. Using the usual bedside formula (2 × sodium + glucose ÷ 18 + urea nitrogen ÷ 2.8), what is the calculated osmolality?',
    ['About 140 mOsm/kg', 'About 290 mOsm/kg', 'About 330 mOsm/kg', 'About 420 mOsm/kg'],
    1,
    '2 × 140 = 280, plus 90 ÷ 18 = 5, plus 14 ÷ 2.8 = 5, gives about 290 mOsm/kg. The result shows that sodium and its anions account for nearly all of normal plasma [[lab.osmolality|osmolality]].',
    ['phys.osmolality-and-tonicity', 'lab.osmolality', 'lab.sodium'], [TIETZ],
  ),
  q(
    'plasma-sodium-reflects-water-not-salt', FLUIDS, 'interpretation', 2,
    'Which statement about the plasma sodium concentration is the most useful starting point at the bedside?',
    ['It measures the total amount of sodium in the body', 'It is controlled mainly by aldosterone', 'It mainly reflects the balance of water relative to sodium', 'It falls whenever the patient is volume depleted'],
    2,
    'Sodium concentration is governed mostly by water balance (thirst and ADH), while the total amount of sodium sets extracellular volume. A patient can therefore have a low sodium concentration while being volume depleted, normal or overloaded ([[phys.water-balance]], [[phys.sodium-balance]], [[cond.hyponatremia]]).',
    ['phys.water-balance', 'phys.sodium-balance', 'cond.hyponatremia', 'tool.fluid-sodium-lab'], [OPENSTAX, 'src.hyponatremia-2014'],
  ),
  q(
    'insulin-shifts-potassium-into-cells', FLUIDS, 'recall', 1,
    'Most of the body\'s potassium is inside cells. Which of the following moves potassium from the blood into cells within minutes?',
    ['Acidemia from a mineral acid', 'Severe exercise', 'Insulin', 'Breakdown of muscle cells'],
    2,
    'Insulin (and beta-2 adrenergic stimulation) drives potassium into cells by stimulating the sodium–potassium pump, which is why they are used as temporizing measures in [[hyperkalemia]]. Cell breakdown and some forms of acidemia move potassium the other way ([[phys.potassium-balance]]).',
    ['phys.potassium-balance', 'lab.potassium'], [OPENSTAX, 'src.hyperkalemia-kdigo-2020'],
  ),
  q(
    'kidney-acid-excretion-ammonium', FLUIDS, 'recall', 3,
    'The lungs remove carbon dioxide; the kidneys remove the day\'s load of non-volatile acid. In what form is most of that acid excreted in the urine?',
    ['As ammonium and as acid buffered by phosphate (titratable acid)', 'As free hydrogen ions, giving a urine pH below 2', 'As bicarbonate', 'As lactic acid'],
    0,
    'Free hydrogen ions can lower urine pH only to about 4.5, so nearly all acid leaves bound to buffers: ammonium and phosphate. Each hydrogen ion excreted this way returns a new bicarbonate to the blood ([[phys.renal-acid-base]]); failure of the process causes [[cond.renal-tubular-acidosis|renal tubular acidosis]].',
    ['phys.renal-acid-base', 'cond.renal-tubular-acidosis', 'lab.bicarbonate'], [OPENSTAX],
  ),

  // ─── Signs and symptoms (13) ──────────────────────────────────────────────
  q(
    'micturition-detrusor-parasympathetic', SIGNS, 'recall', 2,
    'Which nerve supply makes the bladder muscle (detrusor) contract during voiding?',
    ['Sympathetic fibers from the lower thoracic and upper lumbar cord', 'The phrenic nerve', 'Somatic fibers of the pudendal nerve', 'Parasympathetic fibers from the sacral cord (S2–S4)'],
    3,
    'Sacral parasympathetic fibers contract the detrusor; sympathetic fibers relax the bladder and tighten the outlet during filling, and the pudendal nerve gives voluntary control of the external sphincter. Damage to these pathways causes a [[cond.neurogenic-bladder|neurogenic bladder]] ([[phys.micturition]]).',
    ['phys.micturition', 'anat.bladder', 'cond.neurogenic-bladder'], [OPENSTAX],
  ),
  q(
    'oliguria-working-definition', SIGNS, 'recall', 1,
    'Which urine output in an adult is commonly used as the threshold for oliguria on a ward chart?',
    ['Less than 5 mL/kg per hour', 'Less than 0.5 mL/kg per hour', 'Less than 2 liters per day', 'No urine at all for one hour'],
    1,
    'Less than 0.5 mL/kg per hour is the usual working threshold on an hourly chart (a daily total under about 400–500 mL is the other common definition), and the same figure sustained for six hours is part of the KDIGO definition of [[cond.acute-kidney-injury|acute kidney injury]]. See [[find.oliguria]].',
    ['find.oliguria', 'cond.acute-kidney-injury', 'proc.fluid-balance-monitoring'], [KDIGO_AKI],
  ),
  q(
    'sudden-anuria-check-the-catheter', SIGNS, 'safety', 2,
    'A postoperative patient with a urinary catheter was passing 60 mL per hour; for the last two hours the bag has collected nothing at all. Blood pressure and heart rate are unchanged. What should be checked first?',
    ['The serum phosphate', 'Whether a kidney biopsy can be arranged', 'Whether the catheter is kinked or blocked and whether the bladder is full', 'The 24-hour urine protein'],
    2,
    'An abrupt drop to zero output points to obstruction until proved otherwise, and the commonest cause in a catheterized patient is the catheter itself. Inspect and flush the system per local protocol and confirm with a [[proc.bladder-scan|bladder scan]] before assuming the kidneys have failed ([[find.oliguria]], [[cond.obstructive-uropathy]]).',
    ['find.oliguria', 'proc.bladder-scan', 'cond.obstructive-uropathy', 'proc.urinary-catheterization'], [KDIGO_AKI],
  ),
  q(
    'polyuria-water-or-solute', SIGNS, 'interpretation', 3,
    'A patient passes five liters of urine a day. The urine osmolality is very low (well below that of plasma) and the urine contains no glucose. Which type of polyuria is this?',
    ['A water diuresis, as in diabetes insipidus or very high water intake', 'A solute (osmotic) diuresis from glucose', 'Urinary frequency without a raised volume', 'Post-obstructive diuresis driven by retained urea'],
    0,
    'Large volumes of dilute urine mean water is being lost: either ADH is absent or ineffective ([[cond.diabetes-insipidus]]) or the patient is drinking a great deal. In a solute diuresis, such as glucose in uncontrolled diabetes, the [[lab.urine-osmolality|urine osmolality]] is close to or above that of plasma ([[find.polyuria]]).',
    ['find.polyuria', 'lab.urine-osmolality', 'phys.water-balance'], [OPENSTAX, TIETZ],
  ),
  q(
    'red-cell-casts-point-to-glomerulus', SIGNS, 'interpretation', 2,
    'Urine microscopy in a patient with cola-colored urine shows misshapen (dysmorphic) red cells and red cell casts. Where is the bleeding coming from?',
    ['The urethra', 'The bladder wall', 'The prostate', 'The glomeruli'],
    3,
    'Casts form in the tubules, so a red cell cast proves that the red cells entered the urine within the kidney; with dysmorphic cells and protein this indicates [[cond.glomerulonephritis|glomerulonephritis]]. Bleeding from the bladder or urethra gives normal-shaped red cells and no casts ([[find.hematuria]], [[lab.urine-microscopy]]).',
    ['find.hematuria', 'lab.urine-microscopy', 'cond.glomerulonephritis', 'tool.urinalysis-trainer'], [TIETZ, 'src.kdigo-glomerular-2021'],
  ),
  q(
    'painless-visible-hematuria-older-smoker', SIGNS, 'decision', 2,
    'A 68-year-old long-term smoker reports two episodes of visible blood in the urine with no pain, fever or burning. A urine culture is negative. What does this presentation call for?',
    ['Reassurance, because painless bleeding is rarely important', 'Evaluation for a urinary tract cancer, including imaging and cystoscopy', 'A repeat course of antibiotics', 'A low-protein diet and review in one year'],
    1,
    'Painless visible hematuria in an older adult, particularly a smoker, is treated as possible [[cond.bladder-cancer|bladder cancer]] (or [[cond.renal-cell-carcinoma|kidney cancer]]) until investigated, usually with upper-tract imaging and [[proc.cystoscopy|cystoscopy]]. See [[find.hematuria]].',
    ['find.hematuria', 'cond.bladder-cancer', 'proc.cystoscopy', 'cond.renal-cell-carcinoma'], [OPENSTAX],
  ),
  q(
    'dipstick-protein-mainly-albumin', SIGNS, 'interpretation', 2,
    'A urine dipstick is negative for protein in a patient later shown to be excreting large amounts of immunoglobulin light chains. What explains the negative dipstick?',
    ['The dipstick only reacts when the urine is infected', 'Light chains are destroyed by urine within seconds', 'The dipstick pad responds mainly to albumin', 'Dipsticks cannot detect any protein in acidic urine'],
    2,
    'The protein pad detects mainly albumin, so other proteins can be missed, and the reading also depends on how concentrated the urine is. A [[lab.uacr|urine albumin-to-creatinine ratio]] corrects for concentration and is the preferred way to quantify albumin loss ([[find.proteinuria]], [[lab.urinalysis]]).',
    ['find.proteinuria', 'lab.urinalysis', 'lab.uacr', 'tool.urinalysis-trainer'], [TIETZ, 'src.kdigo-ckd-2024'],
  ),
  q(
    'costovertebral-angle-tenderness-meaning', SIGNS, 'interpretation', 1,
    'A woman with fever and burning on urination winces when the examiner gently percusses the angle between her lowest rib and spine on the right. What does this finding suggest?',
    ['Infection confined to the urethra', 'Inflammation of the kidney on that side', 'A full bladder', 'A normal finding in most adults'],
    1,
    'Tenderness at the costovertebral angle suggests inflammation or stretching of the kidney and its capsule; with fever and urinary symptoms it points to [[cond.pyelonephritis|pyelonephritis]] rather than simple cystitis. See [[find.costovertebral-angle-tenderness]].',
    ['find.costovertebral-angle-tenderness', 'cond.pyelonephritis', 'find.dysuria'], [OPENSTAX],
  ),
  q(
    'renal-colic-cannot-lie-still', SIGNS, 'interpretation', 2,
    'Two patients have severe abdominal or flank pain. One lies rigidly still; the other paces and cannot find a comfortable position, with pain coming in waves and spreading to the groin. What does the second pattern suggest?',
    ['Ureteric colic from a stone', 'Peritonitis', 'Musculoskeletal back strain', 'Urinary retention'],
    0,
    'Colic from a ureteric stone comes in waves and the patient typically cannot keep still, whereas peritonitis hurts with any movement. An older patient with a first episode of apparent colic also needs a vascular cause such as [[aortic-dissection]] or an aneurysm considered ([[find.flank-pain]], [[cond.kidney-stones]]).',
    ['find.flank-pain', 'cond.kidney-stones'], ['src.stones-medical-aua-2014', OPENSTAX],
  ),
  q(
    'nephrotic-edema-distribution', SIGNS, 'interpretation', 2,
    'A young adult has puffy eyelids on waking, swollen ankles by evening and frothy urine. The dipstick shows heavy protein and no blood. Which explanation fits best?',
    ['Lymphatic obstruction in both legs', 'Deep vein thrombosis', 'Heavy urinary protein loss with a low plasma albumin', 'An allergic reaction to food'],
    2,
    'Heavy protein loss lowers plasma albumin and the kidney retains sodium, producing soft pitting [[find.edema|edema]] that collects around the eyes overnight and in the legs by day. The combination defines [[cond.nephrotic-syndrome|nephrotic syndrome]].',
    ['find.edema', 'cond.nephrotic-syndrome', 'find.proteinuria'], ['src.kdigo-glomerular-2021', OPENSTAX],
  ),
  q(
    'volume-depletion-bedside-signs', SIGNS, 'interpretation', 1,
    'After three days of diarrhea an adult feels dizzy on standing. Which set of findings best supports loss of extracellular volume?',
    ['Raised jugular venous pressure and ankle swelling', 'Slow pulse, warm hands and a bounding pulse pressure', 'Crackles at both lung bases and a weight gain of 3 kg', 'A fall in blood pressure and rise in heart rate on standing, with dry mucous membranes'],
    3,
    'Postural changes in pulse and blood pressure, dry mucous membranes, low urine output and weight loss point to [[find.hypovolemia|volume depletion]]. No single sign is reliable, so they are read together ([[proc.volume-status-assessment]]).',
    ['find.hypovolemia', 'proc.volume-status-assessment', 'cond.prerenal-azotemia'], [OPENSTAX],
  ),
  q(
    'uremic-pericardial-rub', SIGNS, 'decision', 3,
    'A patient with advanced kidney failure who has not yet started dialysis develops nausea, itching, drowsiness and a scratchy pericardial friction rub. What does the rub mean for management?',
    ['It is expected and needs no action', 'It should be treated with a higher dose of diuretic alone', 'It indicates uremic pericarditis, a recognized reason to start dialysis urgently', 'It shows that the potassium is low'],
    2,
    'Pericarditis and encephalopathy are complications of [[find.uremia|uremia]] that medicines do not reverse; they are classic indications for urgent [[proc.hemodialysis|dialysis]]. Pericardial fluid can also accumulate and cause [[cardiac-tamponade]].',
    ['find.uremia', 'proc.hemodialysis', 'cond.end-stage-kidney-disease'], ['src.kdigo-ckd-2024', KDIGO_AKI],
  ),
  q(
    'stress-versus-urge-incontinence', SIGNS, 'interpretation', 1,
    'A woman leaks a small amount of urine when she coughs, laughs or lifts, with no sudden urge beforehand. Which type of incontinence is this?',
    ['Urge incontinence', 'Stress incontinence', 'Overflow incontinence', 'Functional incontinence'],
    1,
    'Leakage with a rise in abdominal pressure and no urge is stress incontinence, caused by a weak outlet. Urge incontinence follows a sudden strong desire to void, and overflow incontinence is dribbling from a bladder that does not empty ([[find.urinary-incontinence]], [[cond.urinary-retention]]).',
    ['find.urinary-incontinence', 'find.urinary-frequency-and-urgency', 'phys.micturition'], [OPENSTAX],
  ),
];

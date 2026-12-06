import type { ModulePlan } from '@/platform/modules/types';

/**
 * The planned content of the renal module: canonical ids only, no content. Every id is unique across the platform
 * and each concept has exactly one owner (see docs/full-body/AUTHORING_GUIDE.md §1.8).
 */
export const PLAN: ModulePlan = {
  system: 'renal',
  articles: [
    // anatomy — Kidney
    { id: 'anat.kidneys', title: 'Kidneys', kind: 'anatomy', group: 'Kidney' },
    { id: 'anat.renal-cortex-and-medulla', title: 'Renal cortex and medulla', kind: 'anatomy', group: 'Kidney' },
    { id: 'anat.renal-blood-supply', title: 'Renal arteries, veins and microcirculation', kind: 'anatomy', group: 'Kidney' },
    // anatomy — Nephron
    { id: 'anat.nephron', title: 'The nephron', kind: 'anatomy', group: 'Nephron' },
    { id: 'anat.glomerulus', title: 'Glomerulus and filtration barrier', kind: 'anatomy', group: 'Nephron' },
    { id: 'anat.proximal-tubule', title: 'Proximal tubule', kind: 'anatomy', group: 'Nephron' },
    { id: 'anat.loop-of-henle', title: 'Loop of Henle', kind: 'anatomy', group: 'Nephron' },
    { id: 'anat.distal-tubule', title: 'Distal convoluted tubule', kind: 'anatomy', group: 'Nephron' },
    { id: 'anat.collecting-duct', title: 'Collecting duct', kind: 'anatomy', group: 'Nephron' },
    { id: 'anat.juxtaglomerular-apparatus', title: 'Juxtaglomerular apparatus', kind: 'anatomy', group: 'Nephron' },
    // anatomy — Urinary tract
    { id: 'anat.renal-pelvis-and-calyces', title: 'Renal pelvis and calyces', kind: 'anatomy', group: 'Urinary tract' },
    { id: 'anat.ureters', title: 'Ureters', kind: 'anatomy', group: 'Urinary tract' },
    { id: 'anat.bladder', title: 'Urinary bladder', kind: 'anatomy', group: 'Urinary tract' },
    { id: 'anat.urethra', title: 'Urethra', kind: 'anatomy', group: 'Urinary tract' },
    // physiology — Filtration and transport
    { id: 'phys.glomerular-filtration', title: 'Glomerular filtration and GFR', kind: 'physiology', group: 'Filtration and transport' },
    { id: 'phys.tubular-reabsorption-and-secretion', title: 'Tubular reabsorption and secretion', kind: 'physiology', group: 'Filtration and transport' },
    { id: 'phys.renal-clearance', title: 'Renal clearance', kind: 'physiology', group: 'Filtration and transport' },
    { id: 'phys.renal-autoregulation', title: 'Renal blood flow and autoregulation', kind: 'physiology', group: 'Filtration and transport' },
    { id: 'phys.urine-concentration', title: 'Urine concentration and the countercurrent mechanism', kind: 'physiology', group: 'Filtration and transport' },
    // physiology — Water and salt
    { id: 'phys.body-fluid-compartments', title: 'Body fluid compartments', kind: 'physiology', group: 'Water and salt' },
    { id: 'phys.osmolality-and-tonicity', title: 'Osmolality and tonicity', kind: 'physiology', group: 'Water and salt' },
    { id: 'phys.water-balance', title: 'Water balance, ADH and thirst', kind: 'physiology', group: 'Water and salt' },
    { id: 'phys.sodium-balance', title: 'Sodium and extracellular volume', kind: 'physiology', group: 'Water and salt' },
    { id: 'phys.raas', title: 'Renin–angiotensin–aldosterone system', kind: 'physiology', group: 'Water and salt' },
    // physiology — Electrolytes and acid
    { id: 'phys.potassium-balance', title: 'Potassium balance', kind: 'physiology', group: 'Electrolytes and acid' },
    { id: 'phys.renal-acid-base', title: 'Renal acid excretion and bicarbonate handling', kind: 'physiology', group: 'Electrolytes and acid' },
    // physiology — Lower urinary tract
    { id: 'phys.micturition', title: 'Micturition (bladder filling and emptying)', kind: 'physiology', group: 'Lower urinary tract' },
    // finding — Urine output
    { id: 'find.oliguria', title: 'Oliguria and anuria', kind: 'finding', group: 'Urine output' },
    { id: 'find.polyuria', title: 'Polyuria', kind: 'finding', group: 'Urine output' },
    // finding — Urine abnormalities
    { id: 'find.hematuria', title: 'Hematuria', kind: 'finding', group: 'Urine abnormalities' },
    { id: 'find.proteinuria', title: 'Proteinuria', kind: 'finding', group: 'Urine abnormalities' },
    { id: 'find.pyuria', title: 'Pyuria', kind: 'finding', group: 'Urine abnormalities' },
    // finding — Urinary symptoms
    { id: 'find.dysuria', title: 'Dysuria', kind: 'finding', group: 'Urinary symptoms' },
    { id: 'find.urinary-frequency-and-urgency', title: 'Urinary frequency and urgency', kind: 'finding', group: 'Urinary symptoms' },
    { id: 'find.urinary-incontinence', title: 'Urinary incontinence', kind: 'finding', group: 'Urinary symptoms' },
    { id: 'find.flank-pain', title: 'Flank pain', kind: 'finding', group: 'Urinary symptoms' },
    { id: 'find.costovertebral-angle-tenderness', title: 'Costovertebral angle tenderness', kind: 'finding', group: 'Urinary symptoms' },
    // finding — Volume and uremia
    { id: 'find.edema', title: 'Edema', kind: 'finding', group: 'Volume and uremia' },
    { id: 'find.hypovolemia', title: 'Volume depletion (hypovolemia and dehydration)', kind: 'finding', group: 'Volume and uremia' },
    { id: 'find.fluid-overload', title: 'Volume overload', kind: 'finding', group: 'Volume and uremia' },
    { id: 'find.uremia', title: 'Uremia', kind: 'finding', group: 'Volume and uremia' },
    // condition — Acute kidney injury
    { id: 'cond.acute-kidney-injury', title: 'Acute kidney injury', kind: 'condition', group: 'Acute kidney injury' },
    { id: 'cond.prerenal-azotemia', title: 'Prerenal acute kidney injury', kind: 'condition', group: 'Acute kidney injury' },
    { id: 'cond.acute-tubular-necrosis', title: 'Acute tubular necrosis', kind: 'condition', group: 'Acute kidney injury' },
    { id: 'cond.acute-interstitial-nephritis', title: 'Acute interstitial nephritis', kind: 'condition', group: 'Acute kidney injury' },
    { id: 'cond.contrast-associated-kidney-injury', title: 'Contrast-associated acute kidney injury', kind: 'condition', group: 'Acute kidney injury' },
    { id: 'cond.hepatorenal-syndrome', title: 'Hepatorenal syndrome', kind: 'condition', group: 'Acute kidney injury' },
    { id: 'cond.hemolytic-uremic-syndrome', title: 'Hemolytic uremic syndrome', kind: 'condition', group: 'Acute kidney injury' },
    // condition — Chronic kidney disease
    { id: 'cond.chronic-kidney-disease', title: 'Chronic kidney disease', kind: 'condition', group: 'Chronic kidney disease' },
    { id: 'cond.end-stage-kidney-disease', title: 'End-stage kidney disease', kind: 'condition', group: 'Chronic kidney disease' },
    { id: 'cond.diabetic-kidney-disease', title: 'Diabetic kidney disease', kind: 'condition', group: 'Chronic kidney disease' },
    { id: 'cond.polycystic-kidney-disease', title: 'Polycystic kidney disease', kind: 'condition', group: 'Chronic kidney disease' },
    { id: 'cond.renal-artery-stenosis', title: 'Renal artery stenosis', kind: 'condition', group: 'Chronic kidney disease' },
    // condition — Glomerular and tubular disease
    { id: 'cond.nephrotic-syndrome', title: 'Nephrotic syndrome', kind: 'condition', group: 'Glomerular and tubular disease' },
    { id: 'cond.glomerulonephritis', title: 'Glomerulonephritis and the nephritic syndrome', kind: 'condition', group: 'Glomerular and tubular disease' },
    { id: 'cond.renal-tubular-acidosis', title: 'Renal tubular acidosis', kind: 'condition', group: 'Glomerular and tubular disease' },
    // condition — Stones, obstruction and infection
    { id: 'cond.kidney-stones', title: 'Kidney stones', kind: 'condition', group: 'Stones, obstruction and infection' },
    { id: 'cond.obstructive-uropathy', title: 'Urinary tract obstruction and hydronephrosis', kind: 'condition', group: 'Stones, obstruction and infection' },
    { id: 'cond.urinary-retention', title: 'Acute urinary retention', kind: 'condition', group: 'Stones, obstruction and infection' },
    { id: 'cond.neurogenic-bladder', title: 'Neurogenic bladder', kind: 'condition', group: 'Stones, obstruction and infection' },
    { id: 'cond.urinary-tract-infection', title: 'Urinary tract infection (cystitis)', kind: 'condition', group: 'Stones, obstruction and infection' },
    { id: 'cond.pyelonephritis', title: 'Pyelonephritis', kind: 'condition', group: 'Stones, obstruction and infection' },
    // condition — Electrolyte disorders
    { id: 'cond.hyponatremia', title: 'Hyponatremia', kind: 'condition', group: 'Electrolyte disorders' },
    { id: 'cond.hypernatremia', title: 'Hypernatremia', kind: 'condition', group: 'Electrolyte disorders' },
    { id: 'cond.hypokalemia', title: 'Hypokalemia', kind: 'condition', group: 'Electrolyte disorders' },
    { id: 'cond.hypomagnesemia', title: 'Hypomagnesemia', kind: 'condition', group: 'Electrolyte disorders' },
    { id: 'cond.hypophosphatemia', title: 'Hypophosphatemia', kind: 'condition', group: 'Electrolyte disorders' },
    // condition — Tumors
    { id: 'cond.renal-cell-carcinoma', title: 'Renal cell carcinoma', kind: 'condition', group: 'Tumors' },
    { id: 'cond.bladder-cancer', title: 'Bladder cancer', kind: 'condition', group: 'Tumors' },
    // procedure — Bedside assessment
    { id: 'proc.volume-status-assessment', title: 'Volume status assessment', kind: 'procedure', group: 'Bedside assessment' },
    { id: 'proc.fluid-balance-monitoring', title: 'Fluid balance charting (intake and output)', kind: 'procedure', group: 'Bedside assessment' },
    { id: 'proc.urine-specimen-collection', title: 'Urine specimen collection', kind: 'procedure', group: 'Bedside assessment' },
    { id: 'proc.bladder-scan', title: 'Bladder scanning', kind: 'procedure', group: 'Bedside assessment' },
    { id: 'proc.urinary-catheterization', title: 'Urinary catheterization', kind: 'procedure', group: 'Bedside assessment' },
    // procedure — Imaging and biopsy
    { id: 'proc.renal-ultrasound', title: 'Kidney and bladder ultrasound', kind: 'procedure', group: 'Imaging and biopsy' },
    { id: 'proc.ct-kidneys-ureters-bladder', title: 'Non-contrast CT for kidney stones', kind: 'procedure', group: 'Imaging and biopsy' },
    { id: 'proc.cystoscopy', title: 'Cystoscopy', kind: 'procedure', group: 'Imaging and biopsy' },
    { id: 'proc.kidney-biopsy', title: 'Kidney biopsy', kind: 'procedure', group: 'Imaging and biopsy' },
    // procedure — Fluids and renal replacement
    { id: 'proc.intravenous-fluid-therapy', title: 'Intravenous fluid therapy', kind: 'procedure', group: 'Fluids and renal replacement' },
    { id: 'proc.hemodialysis', title: 'Hemodialysis', kind: 'procedure', group: 'Fluids and renal replacement' },
    { id: 'proc.peritoneal-dialysis', title: 'Peritoneal dialysis', kind: 'procedure', group: 'Fluids and renal replacement' },
    { id: 'proc.continuous-renal-replacement-therapy', title: 'Continuous renal replacement therapy', kind: 'procedure', group: 'Fluids and renal replacement' },
    { id: 'proc.dialysis-access', title: 'Dialysis access (fistula, graft and catheter)', kind: 'procedure', group: 'Fluids and renal replacement' },
    { id: 'proc.kidney-transplant', title: 'Kidney transplantation', kind: 'procedure', group: 'Fluids and renal replacement' },
    // procedure — Relieving obstruction
    { id: 'proc.nephrostomy', title: 'Percutaneous nephrostomy and ureteral stenting', kind: 'procedure', group: 'Relieving obstruction' },
    { id: 'proc.lithotripsy', title: 'Lithotripsy and ureteroscopy', kind: 'procedure', group: 'Relieving obstruction' },
    // device — Equipment
    { id: 'dev.dialysis-machine', title: 'Dialysis machine and dialyzer', kind: 'device', group: 'Equipment' },
    // drug — Fluids
    { id: 'drug.crystalloids', title: 'Intravenous crystalloids', kind: 'drug', group: 'Fluids' },
    { id: 'drug.albumin-and-colloids', title: 'Albumin and colloids', kind: 'drug', group: 'Fluids' },
    { id: 'drug.hypertonic-saline', title: 'Hypertonic saline', kind: 'drug', group: 'Fluids' },
    // drug — Diuretics and electrolytes
    { id: 'drug.thiazide-diuretics', title: 'Thiazide diuretics', kind: 'drug', group: 'Diuretics and electrolytes' },
    { id: 'drug.potassium-chloride', title: 'Potassium replacement', kind: 'drug', group: 'Diuretics and electrolytes' },
    { id: 'drug.potassium-binders', title: 'Potassium binders', kind: 'drug', group: 'Diuretics and electrolytes' },
    { id: 'drug.phosphate-binders', title: 'Phosphate binders', kind: 'drug', group: 'Diuretics and electrolytes' },
    // drug — Infection
    { id: 'drug.antibiotics-urinary', title: 'Antibiotics for urinary tract infection', kind: 'drug', group: 'Infection' },
  ],
  tools: [
    {
      id: 'tool.nephron-transport-lab',
      title: 'Nephron transport lab',
      summary: 'Follow filtrate along the nephron and see what each segment reabsorbs, secretes and how diuretics and hormones change it.',
      aliases: ['nephron', 'tubule', 'diuretic sites', 'countercurrent', 'aldosterone', 'ADH'],
      brief:
        'An SVG nephron with labeled segments (glomerulus, proximal tubule, loop of Henle, distal tubule, collecting duct). Tapping a segment shows its main transporters and what moves in plain language. Sliders or toggles apply ADH, aldosterone, a fall in renal perfusion, and each diuretic class by site of action; a simple qualitative model then updates relative urine volume, urine concentration and the direction of sodium, potassium and acid changes. Outputs are arrows and relative bars, never patient values. Model logic is pure TypeScript with tests; no external assets. It must not suggest drug doses or choices for any patient; education only.',
    },
    {
      id: 'tool.fluid-sodium-lab',
      title: 'Fluid and sodium lab',
      summary: 'Move water and salt between body compartments and watch sodium, osmolality and volume status respond.',
      aliases: ['fluid compartments', 'hyponatremia', 'hypernatremia', 'tonicity', 'dehydration', 'IV fluids'],
      brief:
        'Shows intracellular and extracellular (plasma and interstitial) compartments as proportional boxes for a standard adult teaching model. The learner applies events (water loss, isotonic loss, salt and water gain, pure water gain, ADH excess) or teaching infusions (isotonic crystalloid, hypotonic fluid, hypertonic saline) and sees the direction and relative size of shifts, the modeled serum sodium and osmolality, and expected volume findings. A scenarios mode asks the learner to classify hyponatremia by volume status and tonicity. All calculations are a documented compartment model in pure TypeScript with tests. It must state that it is a simplified model and must not output infusion rates, correction targets or volumes for a real patient.',
    },
    {
      id: 'tool.urinalysis-trainer',
      title: 'Urinalysis trainer',
      summary: 'Read a synthetic dipstick and microscopy report and decide what pattern it shows.',
      aliases: ['urine dipstick', 'urine microscopy', 'casts', 'UTI', 'hematuria', 'proteinuria'],
      brief:
        'Renders a synthetic urine dipstick as colored SVG pads with a reference chart, plus a short text microscopy report (cells, casts, crystals, bacteria) and a one-line history. The learner reads each pad, then picks the best-fitting pattern (for example contaminated sample, lower urinary infection, glomerular bleeding, concentrated urine in dehydration, ketonuria, myoglobin versus blood). Feedback explains each pad, false positives and negatives, and links to the canonical lab pages. Case data and the interpretation rules are pure TypeScript with tests; the color rendering must include text labels so it does not depend on color vision. It must not diagnose from one result or recommend antibiotics; education only.',
    },
  ],
  courses: [
    {
      id: 'renal.course.foundations',
      title: 'Foundations: the kidney and urinary tract',
      lessons: [
        'Kidneys, ureters, bladder and urethra',
        'The nephron, segment by segment',
        'Filtration: the glomerulus and GFR',
        'Reabsorption, secretion and clearance',
        'Concentrating and diluting urine',
        'Storing and passing urine',
      ],
    },
    {
      id: 'renal.course.assessment',
      title: 'Assessing kidney function and fluid status',
      lessons: [
        'History and examination for kidney and urinary problems',
        'Judging volume status at the bedside',
        'Urine output and fluid balance charts',
        'Creatinine, urea and eGFR in context',
        'Urinalysis and urine microscopy',
        'Electrolytes and the metabolic panel',
      ],
    },
    {
      id: 'renal.course.common-conditions',
      title: 'Common kidney and urinary conditions',
      lessons: [
        'Urinary tract infection and pyelonephritis',
        'Kidney stones and renal colic',
        'Urinary retention and obstruction',
        'Chronic kidney disease and its stages',
        'Diabetic and hypertensive kidney damage',
        'Nephrotic and nephritic syndromes',
      ],
    },
    {
      id: 'renal.course.emergencies',
      title: 'Renal and electrolyte emergencies',
      lessons: [
        'Acute kidney injury: prerenal, intrinsic and postrenal',
        'Hyperkalemia and the ECG',
        'Severe hyponatremia and hypernatremia',
        'Fluid overload and the patient who cannot pass urine',
        'Obstructed, infected kidney',
        'Missed dialysis and dialysis complications',
      ],
    },
    {
      id: 'renal.course.diagnostics-and-treatment',
      title: 'Renal diagnostics and treatment',
      lessons: [
        'Ultrasound, CT and when to image',
        'Choosing and monitoring intravenous fluids',
        'Diuretics and where they act',
        'Catheters, nephrostomy and relieving obstruction',
        'Hemodialysis, peritoneal dialysis and continuous therapy',
        'Kidney transplantation in outline',
      ],
    },
    {
      id: 'renal.course.integration',
      title: 'The kidney and the rest of the body',
      lessons: [
        'The kidney and the heart: cardiorenal interactions',
        'The kidney and the lungs: acid–base compensation',
        'The kidney, bone and blood: mineral disease and anemia',
        'The kidney and the liver: hepatorenal syndrome',
        'Sepsis, shock and the kidney',
        'Medicines and the kidney: nephrotoxins and dose awareness',
        'Putting it together: a patient across systems',
      ],
    },
  ],
  cases: [
    { id: 'renal.case.hyperkalemia-missed-dialysis', title: 'Weakness after two missed dialysis sessions', focus: 'Hyperkalemia with ECG changes: recognising it, stabilising the heart and arranging dialysis.' },
    { id: 'renal.case.dehydration-aki', title: 'Vomiting, diarrhea and a rising creatinine', focus: 'Prerenal acute kidney injury, volume assessment and stopping nephrotoxic medicines.' },
    { id: 'renal.case.obstructive-uropathy', title: 'Older man who cannot pass urine', focus: 'Acute retention, bladder scanning, catheterization and post-obstructive diuresis.' },
    { id: 'renal.case.renal-colic', title: 'Sudden severe flank pain', focus: 'Kidney stone presentation, analgesia, imaging and the danger of an infected obstructed kidney.' },
    { id: 'renal.case.pyelonephritis-sepsis', title: 'Fever, flank pain and low blood pressure', focus: 'Urinary source sepsis: early recognition, cultures, antibiotics and source control.' },
    { id: 'renal.case.hyponatremia-confusion', title: 'Confusion with a low sodium', focus: 'Classifying hyponatremia by volume and tonicity and why correction must be controlled.' },
    { id: 'renal.case.ckd-clinic', title: 'Routine review with a falling eGFR', focus: 'Staging chronic kidney disease, albuminuria, blood pressure and slowing progression.' },
    { id: 'renal.case.nephrotic-edema', title: 'Swollen legs and foamy urine', focus: 'Nephrotic syndrome: proteinuria, low albumin, edema and clot risk.' },
    { id: 'renal.case.dialysis-hypotension', title: 'Dizziness during hemodialysis', focus: 'Intradialytic hypotension, access checks and fluid removal targets as concepts.' },
    { id: 'renal.case.rhabdomyolysis-aki', title: 'Dark urine after a long lie on the floor', focus: 'Pigment kidney injury seen from the kidney\'s side, with early fluids and potassium monitoring.' },
  ],
};

import type { LabPanelDefinition } from '@/platform/labs/types';

const TIETZ = 'src.tietz';

/**
 * The panels tests are ordered and reported in (preview: awaiting qualified laboratory review).
 * `tests` lists members in the usual reporting order; `calculated` says how derived values are worked out and when
 * not to trust them. Which tests a panel holds differs a little between laboratories.
 */
export const LAB_PANELS: LabPanelDefinition[] = [
  {
    id: 'panel.cbc',
    name: 'Complete blood count (CBC) with differential',
    aliases: ['CBC', 'CBC with diff', 'full blood count', 'FBC', 'hemogram'],
    summary: 'Counts and sizes of the three blood cell lines from one EDTA tube: white blood cells (with the types of white cell when a differential is ordered), red blood cells with hemoglobin and the red cell indices, and platelets.',
    tests: [
      'lab.wbc-count', 'lab.rbc-count', 'lab.hemoglobin', 'lab.hematocrit', 'lab.mcv', 'lab.mch', 'lab.mchc', 'lab.rdw',
      'lab.platelet-count', 'lab.wbc-differential', 'lab.absolute-neutrophil-count',
    ],
    calculated: [
      { name: 'Hematocrit', formula: 'On most automated analyzers: red blood cell count multiplied by the mean cell volume (MCV).', caveat: 'Wrong whenever the count or the MCV is wrong, for example with red cell clumping (cold agglutinins) or very high glucose swelling the cells in the analyzer.' },
      { name: 'Mean cell hemoglobin (MCH)', formula: 'Hemoglobin divided by the red blood cell count.', caveat: 'Falsely high when hemoglobin is over-read (lipemia, very high white cell count) or the red cell count is under-read (clumping).' },
      { name: 'Mean cell hemoglobin concentration (MCHC)', formula: 'Hemoglobin divided by the hematocrit.', caveat: 'A value above what is physically plausible usually signals an artifact (clumping, lipemia, hemolysis in the tube) and prompts a check of the sample.' },
      { name: 'Absolute neutrophil count (ANC)', formula: 'White blood cell count multiplied by the percentage of neutrophils (segmented plus band forms).', caveat: 'Only as good as the differential: an automated differential flagged for abnormal cells needs a manual review of the blood smear.' },
    ],
    sourceIds: [TIETZ],
    review: 'draft',
  },
  {
    id: 'panel.bmp',
    name: 'Basic metabolic panel (BMP)',
    aliases: ['BMP', 'chem 7', 'chem 8', 'basic chemistry', 'electrolytes and kidney function', 'U&E'],
    summary: 'Eight measured chemistry tests on serum or plasma — the main electrolytes, the blood’s bicarbonate, two markers of kidney function, glucose and calcium — plus the calculated anion gap and estimated GFR.',
    tests: [
      'lab.sodium', 'lab.potassium', 'lab.chloride', 'lab.bicarbonate', 'lab.anion-gap', 'lab.bun', 'lab.creatinine', 'lab.egfr',
      'lab.glucose', 'lab.calcium',
    ],
    calculated: [
      { name: 'Anion gap', formula: 'Sodium minus the sum of chloride and bicarbonate (some laboratories add potassium to the sodium).', caveat: 'The expected value depends on the laboratory’s methods and falls when albumin is low, which can hide a raised gap; an error in any of the three measurements carries into it.' },
      { name: 'Estimated glomerular filtration rate (eGFR)', formula: 'The 2021 CKD-EPI creatinine equation: from serum creatinine, age and sex, without a race term, expressed per 1.73 m² of body surface area.', caveat: 'Valid only when creatinine is stable; unreliable in acute kidney injury, at extremes of muscle mass, in pregnancy and in acute illness.' },
      { name: 'Calculated serum osmolality', formula: 'Two times sodium, plus glucose divided by 18, plus urea nitrogen (BUN) divided by 2.8, with sodium in mEq/L and glucose and BUN in mg/dL.', caveat: 'An estimate that counts only sodium salts, glucose and urea. The difference from measured osmolality (the osmolal gap) suggests other solutes such as alcohols, but a normal gap does not exclude them.' },
      { name: 'BUN-to-creatinine ratio', formula: 'Urea nitrogen divided by creatinine, both in mg/dL.', caveat: 'A rough clue only: it is shifted by protein intake, bleeding into the gut, corticosteroids, liver disease and muscle mass.' },
    ],
    sourceIds: [TIETZ, 'src.ckd-epi-2021', 'src.kdigo-ckd-2024'],
    review: 'draft',
  },
  {
    id: 'panel.cmp',
    name: 'Comprehensive metabolic panel (CMP)',
    aliases: ['CMP', 'chem 14', 'comprehensive chemistry'],
    summary: 'The basic metabolic panel plus tests related to the liver: albumin and total protein, bilirubin, and the enzymes ALP, AST and ALT. Total protein has no separate page yet.',
    tests: [
      'lab.sodium', 'lab.potassium', 'lab.chloride', 'lab.bicarbonate', 'lab.anion-gap', 'lab.bun', 'lab.creatinine', 'lab.egfr',
      'lab.glucose', 'lab.calcium', 'lab.albumin', 'lab.bilirubin', 'lab.alp', 'lab.ast', 'lab.alt',
    ],
    calculated: [
      { name: 'Anion gap', formula: 'Sodium minus the sum of chloride and bicarbonate.', caveat: 'Falls when albumin is low; with albumin on the same panel the expected gap can be adjusted, but the adjustment is approximate.' },
      { name: 'Estimated glomerular filtration rate (eGFR)', formula: 'The 2021 CKD-EPI creatinine equation: from serum creatinine, age and sex, without a race term.', caveat: 'Valid only when creatinine is stable; unreliable at extremes of muscle mass, in pregnancy and in acute illness.' },
      { name: 'Globulin', formula: 'Total protein minus albumin.', caveat: 'A subtraction that inherits the error of both measurements and does not say which globulins are raised or low; protein electrophoresis does.' },
      { name: 'Albumin-adjusted ("corrected") calcium', formula: 'Total calcium plus 0.8 mg/dL for each 1 g/dL that albumin is below 4 g/dL (reported by some laboratories only).', caveat: 'A rough estimate that is often wrong in critical illness, kidney failure and acid–base disturbance; ionized calcium is measured when the answer matters.' },
    ],
    sourceIds: [TIETZ, 'src.ckd-epi-2021'],
    review: 'draft',
  },
  {
    id: 'panel.coagulation',
    name: 'Coagulation screen',
    aliases: ['coags', 'coagulation profile', 'clotting screen', 'PT/INR and aPTT', 'DIC screen'],
    summary: 'Clotting tests on citrate plasma: prothrombin time with INR and activated partial thromboplastin time, with fibrinogen and D-dimer added when widespread clotting or bleeding is suspected. A platelet count from the CBC is read alongside.',
    tests: ['lab.pt-inr', 'lab.aptt', 'lab.fibrinogen', 'lab.d-dimer'],
    calculated: [
      { name: 'International normalized ratio (INR)', formula: 'The patient’s prothrombin time divided by the laboratory’s mean normal prothrombin time, raised to the power of the reagent’s international sensitivity index.', caveat: 'Designed and validated for people on stable vitamin K antagonist treatment; in liver disease and other settings it is not comparable between laboratories in the same way. An under-filled citrate tube or a high hematocrit falsifies every clotting time.' },
    ],
    sourceIds: [TIETZ],
    review: 'draft',
  },
  {
    id: 'panel.abg',
    name: 'Arterial blood gas (ABG)',
    aliases: ['ABG', 'arterial gas', 'blood gas', 'arterial blood gases'],
    summary: 'Measured on heparinized arterial blood within minutes of collection: pH, the partial pressures of carbon dioxide and oxygen, with calculated bicarbonate, base excess and oxygen saturation. Many analyzers add lactate and co-oximetry.',
    tests: ['lab.ph', 'lab.paco2', 'lab.pao2', 'lab.bicarbonate', 'lab.base-excess', 'lab.sao2', 'lab.lactate', 'lab.co-oximetry'],
    calculated: [
      { name: 'Bicarbonate (calculated)', formula: 'Worked out from the measured pH and carbon dioxide pressure with the Henderson–Hasselbalch equation.', caveat: 'Not a separate measurement, so it cannot be used to cross-check the pH; it usually differs slightly from the bicarbonate (total carbon dioxide) measured on a chemistry panel.' },
      { name: 'Base excess', formula: 'The amount of acid or base that would return the blood to pH 7.40 at a carbon dioxide pressure of 40 mmHg, calculated from pH, carbon dioxide pressure and hemoglobin.', caveat: 'Summarizes the metabolic component only; it does not identify the cause, and mixed disorders can cancel out to a normal value.' },
      { name: 'Oxygen saturation (calculated)', formula: 'Estimated from the oxygen pressure and pH using a standard oxygen–hemoglobin dissociation curve, on analyzers without co-oximetry.', caveat: 'Wrong when the curve is shifted or hemoglobin is abnormal — carbon monoxide poisoning, methemoglobin — where only co-oximetry measures saturation.' },
      { name: 'Alveolar–arterial (A–a) oxygen gradient', formula: 'The oxygen pressure expected in the air sacs (inspired oxygen fraction × (barometric pressure − water vapor pressure), minus arterial carbon dioxide pressure divided by the respiratory quotient, about 0.8) minus the measured arterial oxygen pressure.', caveat: 'A concept for separating under-breathing from lung gas-exchange problems; it needs the true inspired oxygen fraction, widens with age and with supplemental oxygen, and is unreliable when the inspired fraction is only estimated (nasal cannula, masks).' },
    ],
    sourceIds: [TIETZ, 'src.west-respiratory'],
    review: 'draft',
  },
  {
    id: 'panel.vbg',
    name: 'Venous blood gas (VBG)',
    aliases: ['VBG', 'venous gas', 'venous blood gases'],
    summary: 'The same analyzer measurements made on venous blood. Venous pH, carbon dioxide pressure, bicarbonate and lactate are useful for acid–base assessment; venous oxygen values do not describe how well the lungs oxygenate the blood.',
    tests: ['lab.ph', 'lab.paco2', 'lab.bicarbonate', 'lab.base-excess', 'lab.lactate'],
    calculated: [
      { name: 'Bicarbonate (calculated)', formula: 'Worked out from the measured pH and carbon dioxide pressure with the Henderson–Hasselbalch equation.', caveat: 'Venous values run close to arterial ones in stable patients but are less reliable in shock and in mixed acid–base disorders.' },
      { name: 'Base excess', formula: 'Calculated from pH, carbon dioxide pressure and hemoglobin, as for an arterial sample.', caveat: 'Summarizes the metabolic component only and does not identify the cause.' },
    ],
    sourceIds: [TIETZ],
    review: 'draft',
  },
  {
    id: 'panel.liver',
    name: 'Liver panel (hepatic function panel)',
    aliases: ['LFTs', 'liver function tests', 'hepatic panel', 'hepatic function panel', 'liver enzymes'],
    summary: 'Three kinds of information that are often lumped together as "liver function tests": liver cell injury (AST, ALT), cholestasis (ALP, GGT, bilirubin) and true synthetic function (albumin and PT / INR). GGT and PT / INR are ordered in addition by many laboratories.',
    tests: ['lab.ast', 'lab.alt', 'lab.alp', 'lab.ggt', 'lab.bilirubin', 'lab.albumin', 'lab.pt-inr'],
    calculated: [
      { name: 'Indirect (unconjugated) bilirubin', formula: 'Total bilirubin minus direct bilirubin.', caveat: 'A subtraction, not a measurement: the direct reaction also picks up some unconjugated and albumin-bound bilirubin, so the split is approximate.' },
      { name: 'Pattern of injury (ratio of ALT to ALP)', formula: 'ALT and ALP are each expressed as multiples of their own upper reference limit and compared: ALT dominant suggests a hepatocellular pattern, ALP dominant a cholestatic pattern.', caveat: 'A way to organize the differential, not a diagnosis; patterns overlap and change over the course of an illness.' },
      { name: 'AST-to-ALT ratio', formula: 'AST divided by ALT.', caveat: 'A ratio of about 2 or more supports alcohol-associated injury but is also seen with muscle injury, hemolysis and advanced scarring of any cause.' },
    ],
    sourceIds: [TIETZ],
    review: 'draft',
  },
  {
    id: 'panel.iron-studies',
    name: 'Iron studies',
    aliases: ['iron panel', 'iron profile', 'iron, TIBC and ferritin'],
    summary: 'Tests of iron stores and iron transport: ferritin (stores), total iron-binding capacity (how much iron the carrier protein transferrin could hold) and transferrin saturation (how much it is holding). Serum iron is measured too but has no separate page yet.',
    tests: ['lab.ferritin', 'lab.tibc', 'lab.transferrin-saturation'],
    calculated: [
      { name: 'Transferrin saturation', formula: 'Serum iron divided by total iron-binding capacity, multiplied by 100.', caveat: 'Serum iron swings through the day and after iron tablets or iron-rich meals, so the saturation does too; a morning fasting sample is most comparable. Inflammation lowers both iron and binding capacity.' },
      { name: 'Total iron-binding capacity (when calculated)', formula: 'Some laboratories measure the unsaturated binding capacity and add serum iron; others calculate it from the measured transferrin concentration.', caveat: 'Methods are not interchangeable; follow one laboratory for serial results.' },
    ],
    sourceIds: [TIETZ],
    review: 'draft',
  },
  {
    id: 'panel.hemolysis',
    name: 'Hemolysis work-up',
    aliases: ['hemolysis screen', 'hemolytic panel', 'hemolysis labs'],
    summary: 'Tests that together show whether red blood cells are being destroyed faster than normal and whether the immune system is responsible: hemoglobin, reticulocytes, LDH, haptoglobin, bilirubin (indirect fraction), the direct antiglobulin test and the blood smear.',
    tests: ['lab.hemoglobin', 'lab.reticulocyte-count', 'lab.ldh', 'lab.haptoglobin', 'lab.bilirubin', 'lab.direct-antiglobulin-test', 'lab.blood-smear'],
    calculated: [
      { name: 'Indirect (unconjugated) bilirubin', formula: 'Total bilirubin minus direct bilirubin.', caveat: 'Approximate; also raised in Gilbert syndrome and liver disease, so it is read with the other markers.' },
      { name: 'Absolute reticulocyte count', formula: 'Reticulocyte percentage multiplied by the red blood cell count.', caveat: 'More informative than the percentage in anemia; some laboratories also report a reticulocyte index corrected for the degree of anemia, using formulas that vary.' },
    ],
    sourceIds: [TIETZ, 'src.aabb-technical-manual'],
    review: 'draft',
  },
  {
    id: 'panel.thyroid',
    name: 'Thyroid function tests',
    aliases: ['TFTs', 'thyroid panel', 'TSH with reflex free T4', 'thyroid function panel'],
    summary: 'TSH as the first test, with free T4 added when TSH is abnormal or when pituitary disease is suspected. Total or free T3 and thyroid antibodies are added for specific questions and have no separate pages yet.',
    tests: ['lab.tsh', 'lab.free-t4'],
    calculated: [],
    sourceIds: [TIETZ],
    review: 'draft',
  },
];

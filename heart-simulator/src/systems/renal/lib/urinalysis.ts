/**
 * Urinalysis trainer: a synthetic dipstick, a structured microscopy report and a small rule set that names the
 * PATTERN a report shows.
 *
 * Education only. Simplified, not validated, not reviewed by a clinician, not for patient care. A pattern is not a
 * diagnosis: a single urine result is read with the history, the examination, how the sample was collected and,
 * where it matters, a repeat sample or a laboratory test. The trainer never recommends a treatment.
 *
 * THE MODEL
 *   - Ten pads, each with an ordered list of semi-quantitative levels. The pad colors are a schematic drawn for this
 *     page; they are NOT any manufacturer's color chart, and every pad is always labelled in words.
 *   - A pad is "abnormal" from its `abnormalFrom` level upward. pH and specific gravity are context pads: they are
 *     read, not flagged.
 *   - `classifyReport` applies the rules below IN ORDER and returns the first pattern that fits:
 *       1 contaminated          squamous epithelial cells 'many'  (nothing else on the report can be trusted)
 *       2 pigment-no-red-cells  blood pad >= BLOOD_PAD_PIGMENT_MIN and red cells <= RBC_UPPER_NORMAL_PER_HPF
 *       3 glomerular-bleeding   red cells above normal WITH red cell casts or dysmorphic red cells
 *       4 tubular-injury        granular ("muddy brown") casts or renal tubular epithelial cell casts
 *       5 infection-pattern     white cells above normal AND bacteria seen AND (leukocyte esterase or nitrite positive)
 *       6 sterile-pyuria        white cells above normal, no bacteria seen, nitrite negative
 *       7 non-glomerular-bleeding  red cells above normal, no red cell casts, normal red cell shape
 *       8 heavy-proteinuria     protein pad >= PROTEIN_PAD_HEAVY_MIN
 *       9 ketonuria             ketone pad >= KETONE_PAD_MIN
 *      10 concentrated          specific gravity >= SG_CONCENTRATED_MIN with nothing above
 *      11 unremarkable          none of the above
 *   The cut-offs are common teaching values; laboratories differ in their reference ranges and reporting units.
 */

/* ───────────────────────────── constants ───────────────────────────── */

/** Upper limit of red cells per high-power field treated as normal here (laboratories vary, roughly 2 to 5) */
export const RBC_UPPER_NORMAL_PER_HPF = 3;
/** Upper limit of white cells per high-power field treated as normal here (laboratories vary) */
export const WBC_UPPER_NORMAL_PER_HPF = 5;
/** Blood pad level index (2 = "2+") from which a positive pad without red cells is called a pigment pattern */
export const BLOOD_PAD_PIGMENT_MIN = 2;
/** Protein pad level index (4 = "3+") from which the trainer calls proteinuria heavy */
export const PROTEIN_PAD_HEAVY_MIN = 4;
/** Ketone pad level index (2 = "small") from which the trainer calls the pattern ketonuria */
export const KETONE_PAD_MIN = 2;
/** Specific gravity from which the trainer calls the urine concentrated */
export const SG_CONCENTRATED_MIN = 1.025;
/** Specific gravity close to that of plasma filtrate ("isosthenuria"), quoted in the feedback */
export const SG_ISOSTHENURIA = 1.01;
/** localStorage key for the small practice record */
export const STORAGE_KEY = 'cardiosim.renal.urinalysis';
export const TEACHING_BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

/* ───────────────────────────── the pads ───────────────────────────── */

export type PadId =
  | 'leukocytes' | 'nitrite' | 'urobilinogen' | 'protein' | 'ph'
  | 'blood' | 'specific-gravity' | 'ketones' | 'bilirubin' | 'glucose';

export interface PadLevel {
  /** the words printed under the pad: the reading never depends on color */
  label: string;
  /** schematic color, drawn for this page (not a manufacturer's chart) */
  color: string;
  /** numeric value for pH and specific gravity */
  value?: number;
}

export interface Pad {
  id: PadId;
  title: string;
  /** short name that fits under a pad on a 360 px screen */
  short: string;
  /** 'graded' pads are flagged normal / abnormal; 'context' pads (pH, specific gravity) are read, not flagged */
  kind: 'graded' | 'context';
  levels: PadLevel[];
  /** first level index that counts as abnormal (graded pads); null for context pads */
  abnormalFrom: number | null;
  /** linked text */
  detects: string;
  /** linked text: reasons the pad can be positive (or high) without the disease it suggests */
  falsePositives: string[];
  /** linked text: reasons the pad can be negative (or low) despite disease */
  falseNegatives: string[];
  /** canonical page for more */
  linkId: string;
}

const graded = (labels: string[], colors: string[]): PadLevel[] => labels.map((label, i) => ({ label, color: colors[i] }));
const PLUS = ['negative', 'trace', '1+', '2+', '3+'];

export const PADS: Pad[] = [
  {
    id: 'leukocytes', title: 'Leukocyte esterase', short: 'Leukocytes', kind: 'graded', abnormalFrom: 1,
    levels: graded(PLUS, ['#f1ead2', '#e3d6cf', '#cdb1cf', '#a97fbd', '#7d4fa3']),
    detects: 'An enzyme released by neutrophils, so a positive pad suggests white cells in the urine ([[find.pyuria]]). It shows inflammation, not infection by itself.',
    falsePositives: [
      'Contamination with vaginal or skin secretions: look at the squamous cells on microscopy and at how the sample was taken ([[proc.urine-specimen-collection]]).',
      'Any inflammation of the urinary tract that is not bacterial infection, for example a stone or [[cond.acute-interstitial-nephritis]], gives a true positive for white cells that is easily over-read as infection.',
    ],
    falseNegatives: [
      'Very concentrated urine, or a lot of glucose or protein in the sample, can blunt the reaction.',
      'The pad needs time to react; reading it too early under-reads it.',
      'A negative pad does not exclude white cells: microscopy counts them directly.',
    ],
    linkId: 'find.pyuria',
  },
  {
    id: 'nitrite', title: 'Nitrite', short: 'Nitrite', kind: 'graded', abnormalFrom: 1,
    levels: graded(['negative', 'positive'], ['#f6f1e4', '#f2a7bd']),
    detects: 'Nitrite made by bacteria that convert dietary nitrate, typically the gut bacteria that cause most [[cond.urinary-tract-infection|urinary tract infections]]. A positive pad makes bacteria in the sample likely.',
    falsePositives: [
      'A sample left standing at room temperature lets contaminating bacteria multiply and make nitrite.',
      'Dyes that color the urine red or orange can make the pad look positive.',
    ],
    falseNegatives: [
      'Some bacteria do not make nitrite, for example Enterococcus and Staphylococcus saprophyticus.',
      'Urine that has spent only a short time in the bladder (frequent voiding) has had no time for the conversion, which is said to need hours.',
      'Dilute urine, little nitrate in the diet and large amounts of vitamin C all reduce the reaction.',
      'So a negative nitrite never excludes infection.',
    ],
    linkId: 'cond.urinary-tract-infection',
  },
  {
    id: 'urobilinogen', title: 'Urobilinogen', short: 'Urobilinogen', kind: 'graded', abnormalFrom: 1,
    levels: graded(['normal', 'raised', 'high'], ['#f7dcc0', '#f2b094', '#e07f6c']),
    detects: 'A colorless product of bilirubin made by gut bacteria and partly reabsorbed. A small amount is normal; more appears with increased red cell breakdown or liver disease.',
    falsePositives: ['Some drugs and colored urine interfere with the color reaction.'],
    falseNegatives: [
      'The strip cannot show that urobilinogen is ABSENT (as in complete blockage of bile flow): "normal" is its lowest reading.',
      'Urobilinogen breaks down in light, so an old sample reads low.',
    ],
    linkId: 'lab.urinalysis',
  },
  {
    id: 'protein', title: 'Protein', short: 'Protein', kind: 'graded', abnormalFrom: 2,
    levels: graded(PLUS, ['#e9e27a', '#cfdc76', '#a9cf7c', '#7dbd8d', '#4fa79a']),
    detects: 'Mainly albumin ([[find.proteinuria]]). The pad reads a concentration, so the same daily protein loss reads higher in concentrated urine and lower in dilute urine; a measured ratio to urine [[lab.creatinine|creatinine]] corrects for this.',
    falsePositives: [
      'Very alkaline urine and very concentrated urine.',
      'Visible blood in the sample, and some antiseptics used for cleaning.',
      'A trace in concentrated urine is often of no significance, which is why this trainer flags protein only from 1+.',
    ],
    falseNegatives: [
      'Dilute urine.',
      'Proteins other than albumin (for example immunoglobulin light chains) are missed.',
      'Small but important amounts of albumin are below what the pad can detect, so screening for [[cond.diabetic-kidney-disease]] uses a laboratory albumin measurement.',
    ],
    linkId: 'find.proteinuria',
  },
  {
    id: 'ph', title: 'pH', short: 'pH', kind: 'context', abnormalFrom: null,
    levels: [
      { label: '5.0', value: 5, color: '#e9843c' }, { label: '6.0', value: 6, color: '#e3b23c' }, { label: '6.5', value: 6.5, color: '#c3c04a' },
      { label: '7.0', value: 7, color: '#8fb556' }, { label: '8.0', value: 8, color: '#3f9c8c' },
    ],
    detects: 'How acid the urine is. Healthy urine ranges from about 4.5 to 8 with diet and with how the kidney is handling acid ([[phys.renal-acid-base]]), so pH is context, not a finding to flag.',
    falsePositives: ['A sample left standing turns alkaline as bacteria split urea into ammonia.'],
    falseNegatives: ['Persistently alkaline fresh urine with signs of infection raises the question of urea-splitting bacteria, which are linked to some [[cond.kidney-stones|stones]].'],
    linkId: 'phys.renal-acid-base',
  },
  {
    id: 'blood', title: 'Blood', short: 'Blood', kind: 'graded', abnormalFrom: 1,
    levels: graded(PLUS, ['#f1c84b', '#d3c552', '#a9b85a', '#6f9b5b', '#3f7556']),
    detects: 'Heme. The pad turns for intact red cells ([[find.hematuria]]), for free hemoglobin and for myoglobin from muscle: it cannot tell them apart. Microscopy can: red cells are either there or not.',
    falsePositives: [
      'Hemoglobin from red cells broken down in the bloodstream, and myoglobin from muscle breakdown ([[cond.rhabdomyolysis]]): pad positive, few or no red cells.',
      'Menstrual blood in the sample.',
      'Oxidizing cleaning agents in the container, and enzymes from heavy bacterial growth.',
    ],
    falseNegatives: ['Large amounts of vitamin C can blunt the reaction.', 'Red cells that have settled in an unmixed sample are missed by a pad dipped at the top.'],
    linkId: 'find.hematuria',
  },
  {
    id: 'specific-gravity', title: 'Specific gravity', short: 'Sp. gravity', kind: 'context', abnormalFrom: null,
    levels: [
      { label: '1.005', value: 1.005, color: '#2f6f7a' }, { label: '1.010', value: 1.01, color: '#4f8a6c' }, { label: '1.015', value: 1.015, color: '#7fa25c' },
      { label: '1.020', value: 1.02, color: '#a9b04f' }, { label: '1.025', value: 1.025, color: '#c9b446' }, { label: '1.030', value: 1.03, color: '#d9a53c' },
    ],
    detects: 'How concentrated the urine is ([[phys.urine-concentration]]): a rough stand-in for [[lab.urine-osmolality]]. It is read against the patient: concentrated urine is the expected response to too little water, and every other pad reads a concentration.',
    falsePositives: ['Protein in the sample nudges the strip reading up.'],
    falseNegatives: [
      'Alkaline urine reads falsely low on a strip.',
      'A value fixed near 1.010 whatever the patient drinks means the kidney is neither concentrating nor diluting.',
    ],
    linkId: 'phys.urine-concentration',
  },
  {
    id: 'ketones', title: 'Ketones', short: 'Ketones', kind: 'graded', abnormalFrom: 1,
    levels: graded(['negative', 'trace', 'small', 'moderate', 'large'], ['#f0d9c2', '#e8bfb4', '#d896ad', '#b9619a', '#8a3a7c']),
    detects: 'Acetoacetate, a ketone made when the body burns fat instead of glucose: fasting, vomiting, low-carbohydrate diets, alcohol-related ketosis and [[cond.diabetic-ketoacidosis]]. See [[lab.ketones]].',
    falsePositives: ['Some drugs containing sulfur groups, and very concentrated, strongly colored urine.'],
    falseNegatives: [
      'The pad does NOT detect beta-hydroxybutyrate, the main ketone in ketoacidosis, so urine can under-read a severe ketosis; blood ketone tests measure it directly.',
      'Urine ketones lag behind the blood: they can stay positive while the patient is improving.',
    ],
    linkId: 'lab.ketones',
  },
  {
    id: 'bilirubin', title: 'Bilirubin', short: 'Bilirubin', kind: 'graded', abnormalFrom: 1,
    levels: graded(['negative', '1+', '2+', '3+'], ['#f4ecd0', '#e6cfa4', '#d3a97f', '#b98463']),
    detects: 'Conjugated (water-soluble) bilirubin, which reaches urine only when the liver or bile ducts are not clearing it ([[lab.bilirubin]], [[find.jaundice]]). Normal urine has none.',
    falsePositives: ['Drugs and dyes that color the urine orange or red.'],
    falseNegatives: ['Bilirubin breaks down in light, so an old sample reads low.', 'Large amounts of vitamin C.'],
    linkId: 'lab.bilirubin',
  },
  {
    id: 'glucose', title: 'Glucose', short: 'Glucose', kind: 'graded', abnormalFrom: 1,
    levels: graded(PLUS, ['#6fc3c9', '#7fc79a', '#9bbf5d', '#b59a45', '#9a6a36']),
    detects: 'Glucose. It appears when blood glucose is above what the [[anat.proximal-tubule|proximal tubule]] can reabsorb ([[find.hyperglycemia]]), or when the tubule reabsorbs less: some diabetes drugs are designed to do exactly this, and it can also occur in pregnancy and in tubular disorders.',
    falsePositives: ['Oxidizing cleaning agents in the container.'],
    falseNegatives: ['Large amounts of vitamin C.', 'Urine glucose says nothing reliable about the blood glucose now: measure [[lab.glucose|blood glucose]].'],
    linkId: 'lab.glucose',
  },
];

export const PAD_BY_ID: Record<PadId, Pad> = PADS.reduce((m, p) => { m[p.id] = p; return m; }, {} as Record<PadId, Pad>);
export const PAD_IDS: PadId[] = PADS.map((p) => p.id);
export const GRADED_PAD_IDS: PadId[] = PADS.filter((p) => p.kind === 'graded').map((p) => p.id);

/** A dipstick reading: the level index of every pad */
export type Dipstick = Record<PadId, number>;

/** The all-normal strip (pH 6.0, specific gravity 1.015) that cases start from */
export const NORMAL_DIPSTICK: Dipstick = {
  leukocytes: 0, nitrite: 0, urobilinogen: 0, protein: 0, ph: 1, blood: 0, 'specific-gravity': 2, ketones: 0, bilirubin: 0, glucose: 0,
};

/* ───────────────────────────── microscopy ───────────────────────────── */

export type Amount = 'none' | 'few' | 'moderate' | 'many';
export type CastType = 'hyaline' | 'red-cell' | 'white-cell' | 'granular' | 'tubular-cell' | 'fatty';
export type CrystalType = 'calcium-oxalate' | 'uric-acid' | 'struvite';

export interface Microscopy {
  /** red cells per high-power field (upper end of the reported range) */
  rbcPerHpf: number;
  /** red cells of distorted shape, a sign they crossed the glomerulus */
  dysmorphicRbc: boolean;
  /** white cells per high-power field */
  wbcPerHpf: number;
  /** squamous epithelial cells: from skin and the genital tract, a marker of contamination */
  squamous: Amount;
  bacteria: Amount;
  casts: CastType[];
  crystals: CrystalType[];
}

export const NORMAL_MICROSCOPY: Microscopy = {
  rbcPerHpf: 1, dysmorphicRbc: false, wbcPerHpf: 2, squamous: 'few', bacteria: 'none', casts: [], crystals: [],
};

export const CAST_LABEL: Record<CastType, string> = {
  hyaline: 'hyaline casts',
  'red-cell': 'red cell casts',
  'white-cell': 'white cell casts',
  granular: 'granular ("muddy brown") casts',
  'tubular-cell': 'renal tubular epithelial cell casts',
  fatty: 'fatty casts and oval fat bodies',
};
export const CAST_MEANING: Record<CastType, string> = {
  hyaline: 'Hyaline casts are plain protein moulds of the tubule. A few are seen in concentrated urine and after exercise and do not by themselves mean kidney disease.',
  'red-cell': 'Red cell casts are red cells moulded inside a tubule, so the bleeding came from the kidney itself, classically the glomerulus.',
  'white-cell': 'White cell casts are white cells moulded inside a tubule: the inflammation is in the kidney, not only the bladder.',
  granular: 'Coarse, pigmented granular casts are the debris of injured tubular cells.',
  'tubular-cell': 'Renal tubular epithelial cell casts are shed tubule lining: a sign of tubular injury.',
  fatty: 'Fatty casts and oval fat bodies are fat-laden tubular cells, seen when a lot of protein and lipid is being filtered.',
};
export const CRYSTAL_LABEL: Record<CrystalType, string> = {
  'calcium-oxalate': 'calcium oxalate crystals',
  'uric-acid': 'uric acid crystals',
  struvite: 'struvite ("triple phosphate") crystals',
};

/** A count as the range a report would give: 0 → "none seen", 3 → "0 to 3", 40 → "28 to 40" */
export const countWords = (n: number): string =>
  n <= 0 ? 'none seen' : n >= 100 ? 'more than 100 per high-power field' : `${n <= 5 ? 0 : Math.round(n * 0.7)} to ${n} per high-power field`;

/** The microscopy report as lines of text, in a fixed order (this is the whole report: there is no image to read) */
export function microscopyLines(m: Microscopy): string[] {
  return [
    `Red blood cells: ${countWords(m.rbcPerHpf)}${m.rbcPerHpf > 0 ? (m.dysmorphicRbc ? ', many of distorted shape (dysmorphic)' : ', normal shape') : ''}`,
    `White blood cells: ${countWords(m.wbcPerHpf)}`,
    `Squamous epithelial cells: ${m.squamous}`,
    `Bacteria: ${m.bacteria === 'none' ? 'none seen' : m.bacteria}`,
    `Casts: ${m.casts.length ? m.casts.map((c) => CAST_LABEL[c]).join('; ') : 'none seen'}`,
    `Crystals: ${m.crystals.length ? m.crystals.map((c) => CRYSTAL_LABEL[c]).join('; ') : 'none seen'}`,
  ];
}

/* ───────────────────────────── reading a strip ───────────────────────────── */

export interface UrineReport { dipstick: Dipstick; microscopy: Microscopy }

const clampLevel = (pad: Pad, level: number): number => Math.min(pad.levels.length - 1, Math.max(0, Math.round(level)));

/** The words under a pad for a level index (out-of-range indexes are clamped) */
export function padLabel(id: PadId, level: number): string {
  const pad = PAD_BY_ID[id];
  return pad.levels[clampLevel(pad, level)].label;
}

/** Whether a graded pad is at an abnormal level; context pads (pH, specific gravity) are never "abnormal" */
export function isAbnormal(id: PadId, level: number): boolean {
  const pad = PAD_BY_ID[id];
  return pad.abnormalFrom !== null && clampLevel(pad, level) >= pad.abnormalFrom;
}

/** The graded pads at an abnormal level, in strip order */
export function abnormalPads(d: Dipstick): PadId[] {
  return GRADED_PAD_IDS.filter((id) => isAbnormal(id, d[id]));
}

export function specificGravity(d: Dipstick): number {
  const pad = PAD_BY_ID['specific-gravity'];
  return pad.levels[clampLevel(pad, d['specific-gravity'])].value as number;
}

/** A one-line text alternative for the whole strip */
export function stripSummary(d: Dipstick): string {
  return PADS.map((p) => `${p.title} ${padLabel(p.id, d[p.id])}`).join('; ');
}

/* ───────────────────────────── patterns and rules ───────────────────────────── */

export type PatternId =
  | 'contaminated' | 'pigment-no-red-cells' | 'glomerular-bleeding' | 'tubular-injury' | 'infection-pattern' | 'sterile-pyuria'
  | 'non-glomerular-bleeding' | 'heavy-proteinuria' | 'ketonuria' | 'concentrated' | 'unremarkable';

export interface Pattern {
  id: PatternId;
  title: string;
  /** one line shown on the answer button */
  short: string;
  /** linked text: what the pattern means and what it does NOT establish */
  meaning: string;
  /** linked text: the usual next question (never a treatment) */
  nextQuestion: string;
  links: string[];
}

/** In rule order: classifyReport returns the first that fits */
export const PATTERNS: Pattern[] = [
  {
    id: 'contaminated', title: 'Contaminated sample', short: 'Many squamous cells: the sample cannot be interpreted',
    meaning: 'Many squamous epithelial cells come from skin and the genital tract, not the bladder. White cells, bacteria and even blood on this sample may have come from outside the urinary tract, so nothing else on the report can be trusted.',
    nextQuestion: 'Can a better sample be collected? See [[proc.urine-specimen-collection]].',
    links: ['proc.urine-specimen-collection', 'lab.urine-microscopy'],
  },
  {
    id: 'pigment-no-red-cells', title: 'Heme pigment without red cells', short: 'Blood pad positive, but microscopy finds almost no red cells',
    meaning: 'The blood pad reacts to heme, not to cells. A clearly positive pad with few or no red cells means free hemoglobin (red cells broken down in the bloodstream) or myoglobin from injured muscle ([[cond.rhabdomyolysis]]). The urine cannot tell the two apart.',
    nextQuestion: 'Does the history fit muscle injury or red cell breakdown? [[lab.creatine-kinase]] and kidney function ([[lab.creatinine]]) are the usual next tests, because pigment can injure the kidney ([[cond.acute-kidney-injury]]).',
    links: ['cond.rhabdomyolysis', 'lab.creatine-kinase', 'cond.acute-kidney-injury'],
  },
  {
    id: 'glomerular-bleeding', title: 'Glomerular bleeding', short: 'Red cells with red cell casts or distorted (dysmorphic) red cells',
    meaning: 'Red cells that are distorted, or packed into casts, were squeezed through a damaged [[anat.glomerulus|glomerulus]] and moulded in a tubule. With protein on the strip this is the "nephritic" pattern of [[cond.glomerulonephritis]].',
    nextQuestion: 'What are the blood pressure and the kidney function, and are they changing? The pattern points to where the blood comes from, not to which disease.',
    links: ['cond.glomerulonephritis', 'find.hematuria', 'anat.glomerulus'],
  },
  {
    id: 'tubular-injury', title: 'Tubular injury', short: 'Granular ("muddy brown") or tubular cell casts',
    meaning: 'Coarse granular casts and tubular cell casts are the debris of injured tubule cells. In a patient whose kidney function has fallen quickly they support [[cond.acute-tubular-necrosis]] over a purely flow-related cause ([[cond.prerenal-azotemia]]), whose sediment is bland.',
    nextQuestion: 'What injured the tubules (a period of low blood pressure, a toxin, pigment), and what is the urine output? See [[cond.acute-kidney-injury]].',
    links: ['cond.acute-tubular-necrosis', 'cond.acute-kidney-injury', 'lab.urine-microscopy'],
  },
  {
    id: 'infection-pattern', title: 'Pattern consistent with urinary infection', short: 'White cells and bacteria, with leukocyte esterase or nitrite positive',
    meaning: 'White cells with bacteria on a clean sample fit [[cond.urinary-tract-infection]] when the patient has urinary symptoms. The same urine in a person with no symptoms is bacteria without illness, which is common (especially in older adults and with catheters) and is not by itself a diagnosis of infection.',
    nextQuestion: 'Does the patient have urinary symptoms? Is there fever, flank pain or [[find.costovertebral-angle-tenderness]] suggesting the kidney is involved ([[cond.pyelonephritis]])? White cell casts would place the inflammation in the kidney.',
    links: ['cond.urinary-tract-infection', 'cond.pyelonephritis', 'find.pyuria', 'find.dysuria'],
  },
  {
    id: 'sterile-pyuria', title: 'White cells without bacteria', short: 'White cells raised, no bacteria seen, nitrite negative',
    meaning: 'White cells show inflammation somewhere along the urinary tract ([[find.pyuria]]) but no bacteria are seen. Causes taught for this pattern include a recently treated infection, infections that ordinary culture misses (including sexually transmitted ones), [[cond.kidney-stones|stones]] and [[cond.acute-interstitial-nephritis]].',
    nextQuestion: 'What does the history offer: recent antibiotics, a new drug, urethral discharge, stone pain?',
    links: ['find.pyuria', 'cond.acute-interstitial-nephritis', 'cond.kidney-stones'],
  },
  {
    id: 'non-glomerular-bleeding', title: 'Non-glomerular bleeding', short: 'Normal-shaped red cells, no casts',
    meaning: 'Red cells of normal shape, with no casts and little protein, entered the urine below the glomerulus: from a stone, an infection, the prostate, an injury or a tumor of the kidney or bladder ([[find.hematuria]]).',
    nextQuestion: 'Is there pain (pointing to [[cond.kidney-stones]])? Painless visible blood in an older adult or a smoker needs the urinary tract examined for [[cond.bladder-cancer]] and [[cond.renal-cell-carcinoma]]. Could it be menstrual blood?',
    links: ['find.hematuria', 'cond.kidney-stones', 'cond.bladder-cancer'],
  },
  {
    id: 'heavy-proteinuria', title: 'Heavy proteinuria', short: 'Protein 3+ with a bland sediment or fatty casts',
    meaning: 'A strongly positive protein pad without many cells suggests the glomerular filter is leaking albumin ([[find.proteinuria]]). With [[find.edema]] and low blood albumin this is [[cond.nephrotic-syndrome]]; fatty casts go with it.',
    nextQuestion: 'How much protein is really being lost? The pad reads a concentration, so the loss is measured against urine creatinine. Is there swelling?',
    links: ['find.proteinuria', 'cond.nephrotic-syndrome', 'find.edema'],
  },
  {
    id: 'ketonuria', title: 'Ketonuria', short: 'Ketones small or more',
    meaning: 'Ketones mean the body is burning fat for fuel. Without glucose in the urine this is usually fasting or vomiting. WITH glucose it raises [[cond.diabetic-ketoacidosis]], but urine cannot confirm or exclude it: the pad misses the main ketone and says nothing about acid-base status.',
    nextQuestion: 'Is glucose also present? What are the blood glucose ([[lab.glucose]]), the blood ketones ([[lab.ketones]]) and the acid-base status?',
    links: ['lab.ketones', 'cond.diabetic-ketoacidosis', 'find.hyperglycemia'],
  },
  {
    id: 'concentrated', title: 'Concentrated urine', short: 'High specific gravity, otherwise bland',
    meaning: 'A high specific gravity with nothing else abnormal is a healthy kidney saving water ([[phys.urine-concentration]]): the expected finding when intake is low or losses are high ([[find.hypovolemia]]). A trace of protein, a trace of ketones or a few hyaline casts can come with it.',
    nextQuestion: 'Does the patient look dry ([[proc.volume-status-assessment]])? Is the urine output low ([[find.oliguria]])?',
    links: ['phys.urine-concentration', 'find.hypovolemia', 'proc.volume-status-assessment'],
  },
  {
    id: 'unremarkable', title: 'No abnormal pattern', short: 'Nothing on the strip or microscopy stands out',
    meaning: 'A bland strip and sediment. This does not exclude disease: early infection, intermittent bleeding and small amounts of albumin can all be missed by one sample.',
    nextQuestion: 'Do the symptoms still need explaining another way?',
    links: ['lab.urinalysis', 'lab.urine-microscopy'],
  },
];

export const PATTERN_BY_ID: Record<PatternId, Pattern> = PATTERNS.reduce((m, p) => { m[p.id] = p; return m; }, {} as Record<PatternId, Pattern>);
export const PATTERN_IDS: PatternId[] = PATTERNS.map((p) => p.id);

const has = (m: Microscopy, c: CastType): boolean => m.casts.indexOf(c) >= 0;

/** The interpretation rules, applied in the order given at the top of this file */
export function classifyReport(r: UrineReport): PatternId {
  const d = r.dipstick, m = r.microscopy;
  const redCells = m.rbcPerHpf > RBC_UPPER_NORMAL_PER_HPF;
  const whiteCells = m.wbcPerHpf > WBC_UPPER_NORMAL_PER_HPF;
  if (m.squamous === 'many') return 'contaminated';
  if (d.blood >= BLOOD_PAD_PIGMENT_MIN && !redCells) return 'pigment-no-red-cells';
  if (redCells && (has(m, 'red-cell') || m.dysmorphicRbc)) return 'glomerular-bleeding';
  if (has(m, 'granular') || has(m, 'tubular-cell')) return 'tubular-injury';
  if (whiteCells && m.bacteria !== 'none' && (isAbnormal('leukocytes', d.leukocytes) || isAbnormal('nitrite', d.nitrite))) return 'infection-pattern';
  if (whiteCells && m.bacteria === 'none' && !isAbnormal('nitrite', d.nitrite)) return 'sterile-pyuria';
  if (redCells) return 'non-glomerular-bleeding';
  if (d.protein >= PROTEIN_PAD_HEAVY_MIN) return 'heavy-proteinuria';
  if (d.ketones >= KETONE_PAD_MIN) return 'ketonuria';
  if (specificGravity(d) >= SG_CONCENTRATED_MIN) return 'concentrated';
  return 'unremarkable';
}

/** Linked sentences that explain WHY the rules chose the pattern for this report, plus cautions the report raises */
export function reasoning(r: UrineReport): string[] {
  const d = r.dipstick, m = r.microscopy;
  const pattern = classifyReport(r);
  const out: string[] = [];
  const sg = specificGravity(d);
  switch (pattern) {
    case 'contaminated':
      out.push('Squamous epithelial cells are reported as many: the sample picked up material from outside the urinary tract, so this rule comes first and stops the reading.');
      if (m.bacteria !== 'none' || m.wbcPerHpf > WBC_UPPER_NORMAL_PER_HPF) out.push('The white cells and bacteria look like infection, and that is exactly the trap: they may be contaminants.');
      break;
    case 'pigment-no-red-cells':
      out.push(`The blood pad reads ${padLabel('blood', d.blood)} but microscopy finds ${m.rbcPerHpf <= 0 ? 'no red cells' : `only up to ${m.rbcPerHpf} red cells per field`}: the pad is reacting to dissolved heme pigment, not to cells.`);
      break;
    case 'glomerular-bleeding':
      out.push(`Red cells are raised (up to ${m.rbcPerHpf} per field) and ${has(m, 'red-cell') ? 'red cell casts are present' : 'many are dysmorphic'}: the blood crossed the glomerulus.`);
      if (isAbnormal('protein', d.protein)) out.push(`Protein ${padLabel('protein', d.protein)} alongside supports a glomerular source.`);
      break;
    case 'tubular-injury':
      out.push(`The casts decide this one: ${m.casts.map((c) => CAST_LABEL[c]).join(' and ')}.`);
      if (Math.abs(sg - SG_ISOSTHENURIA) < 0.0001) out.push('The specific gravity of 1.010 fits tubules that can no longer concentrate the urine.');
      break;
    case 'infection-pattern':
      out.push(`White cells are raised (up to ${m.wbcPerHpf} per field), bacteria are seen, and the strip agrees (leukocyte esterase ${padLabel('leukocytes', d.leukocytes)}, nitrite ${padLabel('nitrite', d.nitrite)}); squamous cells are ${m.squamous}, so the sample is usable.`);
      if (!isAbnormal('nitrite', d.nitrite)) out.push('Nitrite is negative: that does not argue against infection, because some bacteria make no nitrite and urine may not have been in the bladder long enough.');
      if (has(m, 'white-cell')) out.push('White cell casts place the inflammation in the kidney itself ([[cond.pyelonephritis]] or interstitial nephritis), not only the bladder.');
      break;
    case 'sterile-pyuria':
      out.push(`White cells are raised (up to ${m.wbcPerHpf} per field) but no bacteria are seen and nitrite is negative.`);
      if (has(m, 'white-cell')) out.push('White cell casts place the inflammation in the kidney itself.');
      break;
    case 'non-glomerular-bleeding':
      out.push(`Red cells are raised (up to ${m.rbcPerHpf} per field), of normal shape, with no red cell casts${isAbnormal('protein', d.protein) ? '' : ' and no significant protein'}: bleeding from below the glomerulus.`);
      if (m.crystals.length) out.push(`The ${m.crystals.map((c) => CRYSTAL_LABEL[c]).join(' and ')} fit a stone, but crystals are also seen in healthy urine and do not prove one.`);
      break;
    case 'heavy-proteinuria':
      out.push(`Protein reads ${padLabel('protein', d.protein)} with few cells in the sediment.`);
      if (has(m, 'fatty')) out.push(CAST_MEANING.fatty);
      break;
    case 'ketonuria':
      out.push(`Ketones read ${padLabel('ketones', d.ketones)}.`);
      out.push(isAbnormal('glucose', d.glucose)
        ? `Glucose reads ${padLabel('glucose', d.glucose)} as well: ketones WITH glucose is the combination that must prompt a blood test for [[cond.diabetic-ketoacidosis]].`
        : 'Glucose is negative, which fits fasting or vomiting. Note that some people with diabetes can develop ketoacidosis without a high glucose, so the history still matters.');
      break;
    case 'concentrated':
      out.push(`Specific gravity is ${padLabel('specific-gravity', d['specific-gravity'])} and nothing else reaches an abnormal pattern.`);
      if (d.protein === 1 || d.ketones === 1) out.push('The trace readings are what concentrated urine and a poor intake produce.');
      if (has(m, 'hyaline')) out.push(CAST_MEANING.hyaline);
      break;
    case 'unremarkable':
      out.push('No pad is at an abnormal level that makes a pattern, the cell counts are within the usual limits and there are no casts of concern.');
      break;
  }
  if (pattern !== 'concentrated' && pattern !== 'contaminated' && sg >= SG_CONCENTRATED_MIN) out.push(`The urine is also concentrated (specific gravity ${padLabel('specific-gravity', d['specific-gravity'])}), which makes every pad read higher than it would in dilute urine.`);
  if (pattern !== 'ketonuria' && isAbnormal('glucose', d.glucose)) out.push(`Glucose reads ${padLabel('glucose', d.glucose)}: check a blood glucose and the drug list rather than reading it from the urine.`);
  return out;
}

/* ───────────────────────────── the practice cases (all synthetic) ───────────────────────────── */

export interface UrineCase {
  id: string;
  /** one-line synthetic history */
  history: string;
  dipstick: Dipstick;
  microscopy: Microscopy;
  /** the answer; must equal classifyReport(case) (tested) */
  pattern: PatternId;
  /** a tempting wrong answer and why it is wrong (linked text) */
  trap: { pattern: PatternId; why: string };
  /** linked text: the single point to take away */
  takeaway: string;
}

const strip = (over: Partial<Dipstick>): Dipstick => ({ ...NORMAL_DIPSTICK, ...over });
const micro = (over: Partial<Microscopy>): Microscopy => ({ ...NORMAL_MICROSCOPY, ...over });

export const URINE_CASES: UrineCase[] = [
  {
    id: 'cystitis',
    history: 'A 26-year-old woman with two days of burning on passing urine and frequency. No fever, no flank pain. Midstream sample.',
    dipstick: strip({ leukocytes: 3, nitrite: 1, blood: 1, ph: 2, 'specific-gravity': 3 }),
    microscopy: micro({ wbcPerHpf: 40, rbcPerHpf: 3, bacteria: 'many' }),
    pattern: 'infection-pattern',
    trap: { pattern: 'contaminated', why: 'Squamous cells are only few, so this sample is usable. Contamination is called on the squamous cells, not on the presence of bacteria.' },
    takeaway: 'Symptoms plus white cells plus bacteria on a clean sample: the urine supports the clinical picture of [[cond.urinary-tract-infection]]. The symptoms ([[find.dysuria]], [[find.urinary-frequency-and-urgency]]) are what make it an infection.',
  },
  {
    id: 'contaminated',
    history: 'A 34-year-old woman at a routine check, no urinary symptoms. The sample was not collected midstream.',
    dipstick: strip({ leukocytes: 2, blood: 1, protein: 1 }),
    microscopy: micro({ wbcPerHpf: 15, rbcPerHpf: 3, bacteria: 'moderate', squamous: 'many' }),
    pattern: 'contaminated',
    trap: { pattern: 'infection-pattern', why: 'White cells and bacteria are present, but with many squamous cells they may all come from skin and the genital tract. She also has no symptoms.' },
    takeaway: 'Read the squamous cells first. Many means repeat the sample ([[proc.urine-specimen-collection]]) before believing anything else on the report.',
  },
  {
    id: 'rhabdo',
    history: 'A 41-year-old man found on the floor after about 14 hours, with a swollen, tender thigh. He passed a small amount of tea-colored urine.',
    dipstick: strip({ blood: 4, protein: 2, ph: 0, 'specific-gravity': 4 }),
    microscopy: micro({ rbcPerHpf: 1, wbcPerHpf: 3 }),
    pattern: 'pigment-no-red-cells',
    trap: { pattern: 'non-glomerular-bleeding', why: 'Bleeding means red cells, and microscopy finds almost none. A strongly positive blood pad with no cells is pigment.' },
    takeaway: 'Blood pad 3+ and no red cells: think myoglobin from crushed muscle ([[cond.rhabdomyolysis]]) or free hemoglobin. Urine cannot separate them; the history and [[lab.creatine-kinase]] can.',
  },
  {
    id: 'nephritic',
    history: 'A 19-year-old man with cola-colored urine, puffy eyelids and a raised blood pressure, two weeks after a sore throat.',
    dipstick: strip({ blood: 4, protein: 3, 'specific-gravity': 3 }),
    microscopy: micro({ rbcPerHpf: 60, dysmorphicRbc: true, wbcPerHpf: 6, casts: ['red-cell'] }),
    pattern: 'glomerular-bleeding',
    trap: { pattern: 'non-glomerular-bleeding', why: 'The red cells are dysmorphic and there are red cell casts, both of which form inside the kidney. A stone or bladder source gives normal-shaped cells and no casts.' },
    takeaway: 'Red cell casts or dysmorphic red cells, with protein: the glomerulus is the source ([[cond.glomerulonephritis]]). Blood pressure and kidney function decide the urgency.',
  },
  {
    id: 'stone',
    history: 'A 38-year-old man with sudden severe pain in the left flank moving toward the groin, unable to keep still.',
    dipstick: strip({ blood: 3, ph: 0, 'specific-gravity': 4 }),
    microscopy: micro({ rbcPerHpf: 50, wbcPerHpf: 4, crystals: ['calcium-oxalate'] }),
    pattern: 'non-glomerular-bleeding',
    trap: { pattern: 'glomerular-bleeding', why: 'The red cells are of normal shape, there are no casts and no protein. Nothing here points to the glomerulus.' },
    takeaway: 'Normal-shaped red cells without casts, in a patient with colic ([[find.flank-pain]]): bleeding from the urinary tract, as with [[cond.kidney-stones]]. A stone can also be present with no blood at all.',
  },
  {
    id: 'dehydration',
    history: 'A 78-year-old woman with three days of diarrhea, drinking little, with a dry mouth and dizziness on standing.',
    dipstick: strip({ protein: 1, ketones: 1, ph: 0, 'specific-gravity': 5 }),
    microscopy: micro({ casts: ['hyaline'] }),
    pattern: 'concentrated',
    trap: { pattern: 'heavy-proteinuria', why: 'Protein is only a trace, and the urine is very concentrated: the pad reads a concentration, so a trace here carries little weight.' },
    takeaway: 'A specific gravity of 1.030 with a bland sediment is the kidney working properly: holding on to water in [[find.hypovolemia]]. Compare with tubular injury, where the kidney cannot concentrate. See also [[cond.prerenal-azotemia]].',
  },
  {
    id: 'starvation-ketosis',
    history: 'A 24-year-old woman, eight weeks pregnant, vomiting for three days and keeping down very little food.',
    dipstick: strip({ ketones: 4, 'specific-gravity': 4, ph: 0 }),
    microscopy: micro({}),
    pattern: 'ketonuria',
    trap: { pattern: 'concentrated', why: 'The urine is concentrated, but large ketones are a finding in their own right and come first.' },
    takeaway: 'Ketones without glucose after days of poor intake: the body is burning fat. The amount on the pad is only a rough guide, because the pad misses the main ketone ([[lab.ketones]]).',
  },
  {
    id: 'dka',
    history: 'A 17-year-old with a week of thirst, passing large volumes of urine and weight loss, now vomiting and breathing deeply.',
    dipstick: strip({ glucose: 4, ketones: 4, ph: 0, 'specific-gravity': 4, protein: 1 }),
    microscopy: micro({}),
    pattern: 'ketonuria',
    trap: { pattern: 'unremarkable', why: 'The sediment is bland, but the strip is not: glucose 3+ with large ketones is the combination that needs a blood test straight away.' },
    takeaway: 'Glucose plus ketones raises [[cond.diabetic-ketoacidosis]], but the urine neither confirms nor excludes it: that takes blood glucose, blood ketones and acid-base measurement. The passing of large volumes is [[find.polyuria]] from glucose dragging water with it.',
  },
  {
    id: 'nephrotic',
    history: 'A 52-year-old man with three weeks of swollen ankles and frothy urine.',
    dipstick: strip({ protein: 4, 'specific-gravity': 3 }),
    microscopy: micro({ casts: ['fatty', 'hyaline'] }),
    pattern: 'heavy-proteinuria',
    trap: { pattern: 'glomerular-bleeding', why: 'The glomerulus is leaking protein, but there are no red cells or red cell casts: this is the "nephrotic" picture, not the "nephritic" one.' },
    takeaway: 'Protein 3+ with a bland or fatty sediment and [[find.edema]]: think [[cond.nephrotic-syndrome]], and measure the protein loss properly.',
  },
  {
    id: 'atn',
    history: 'A 67-year-old woman on a ward, two days after emergency surgery with a long period of low blood pressure. Urine output is falling and creatinine is rising.',
    dipstick: strip({ protein: 2, blood: 1, 'specific-gravity': 1 }),
    microscopy: micro({ rbcPerHpf: 3, wbcPerHpf: 4, casts: ['granular', 'tubular-cell'] }),
    pattern: 'tubular-injury',
    trap: { pattern: 'concentrated', why: 'The specific gravity is 1.010, not high: these tubules have lost the ability to concentrate. A kidney that is only short of blood flow makes concentrated urine with a bland sediment.' },
    takeaway: 'Muddy brown granular casts with a specific gravity near 1.010 in a patient with [[cond.acute-kidney-injury]]: tubular injury ([[cond.acute-tubular-necrosis]]). The sediment helps separate it from [[cond.prerenal-azotemia]].',
  },
  {
    id: 'sterile-pyuria',
    history: 'A 58-year-old man, ten days into a new antibiotic course for a skin infection, with a rash, a low fever and a rising creatinine.',
    dipstick: strip({ leukocytes: 2, protein: 2, 'specific-gravity': 2 }),
    microscopy: micro({ wbcPerHpf: 30, rbcPerHpf: 3, casts: ['white-cell'] }),
    pattern: 'sterile-pyuria',
    trap: { pattern: 'infection-pattern', why: 'There are white cells but no bacteria and no nitrite, and he has no urinary symptoms. White cells mean inflammation, which is not always infection.' },
    takeaway: 'White cells and white cell casts without bacteria, after a new drug: one cause to raise is [[cond.acute-interstitial-nephritis]]. The urine suggests; it does not make that diagnosis.',
  },
  {
    id: 'nitrite-negative-infection',
    history: 'A 31-year-old woman with burning and frequency since last night, passing urine every 30 minutes. Midstream sample.',
    dipstick: strip({ leukocytes: 2, blood: 1, 'specific-gravity': 0 }),
    microscopy: micro({ wbcPerHpf: 25, rbcPerHpf: 2, bacteria: 'moderate' }),
    pattern: 'infection-pattern',
    trap: { pattern: 'sterile-pyuria', why: 'Nitrite is negative, but bacteria ARE seen on microscopy. The nitrite pad is negative here for good reasons: dilute urine that has spent minutes, not hours, in the bladder.' },
    takeaway: 'A negative nitrite does not rule out infection ([[cond.urinary-tract-infection]]): the pad needs the right bacteria and enough time in the bladder.',
  },
  {
    id: 'normal',
    history: 'A 45-year-old man at a pre-employment check, feeling well, with no urinary symptoms.',
    dipstick: strip({ ph: 2, 'specific-gravity': 2 }),
    microscopy: micro({ crystals: ['calcium-oxalate'] }),
    pattern: 'unremarkable',
    trap: { pattern: 'non-glomerular-bleeding', why: 'A few calcium oxalate crystals are common in healthy urine. With no red cells and no pain they are not evidence of a stone.' },
    takeaway: 'Know what normal looks like: up to a few cells per field, few squamous cells, no bacteria, and crystals that mean nothing without symptoms. See [[lab.urinalysis]] and [[lab.urine-microscopy]].',
  },
  {
    id: 'asymptomatic-bacteriuria',
    history: 'An 84-year-old woman in a care home with a long-term catheter, at her usual self: no fever, no pain, no new confusion. A sample was sent "because the urine looked cloudy".',
    dipstick: strip({ leukocytes: 2, nitrite: 1, ph: 4, 'specific-gravity': 2 }),
    microscopy: micro({ wbcPerHpf: 20, rbcPerHpf: 2, bacteria: 'many', crystals: ['struvite'] }),
    pattern: 'infection-pattern',
    trap: { pattern: 'unremarkable', why: 'The urine is not bland: it shows white cells and bacteria. The teaching point is what that pattern does and does not mean in someone with no symptoms.' },
    takeaway: 'The urine pattern is the same as in an infection, but she has no symptoms. Bacteria and white cells are expected in a long-term catheter ([[proc.urinary-catheterization]]); the pattern alone is not a diagnosis of infection. That judgment is clinical.',
  },
];

export const CASE_BY_ID: Record<string, UrineCase> = URINE_CASES.reduce((m, c) => { m[c.id] = c; return m; }, {} as Record<string, UrineCase>);

/* ───────────────────────────── marking an attempt ───────────────────────────── */

export interface PadMark { id: PadId; label: string; abnormal: boolean; flagged: boolean; correct: boolean }
export interface AttemptMark {
  pads: PadMark[];
  /** graded pads marked correctly */
  padsCorrect: number;
  padsTotal: number;
  /** abnormal pads the learner did not flag */
  missed: PadId[];
  /** normal pads the learner flagged */
  overcalled: PadId[];
  patternCorrect: boolean;
  expected: PatternId;
  /** whether the learner chose the case's named trap */
  fellForTrap: boolean;
}

/** Mark the pads the learner flagged as abnormal and the pattern they chose */
export function markAttempt(c: UrineCase, flagged: PadId[], chosen: PatternId | null): AttemptMark {
  const pads: PadMark[] = GRADED_PAD_IDS.map((id) => {
    const abnormal = isAbnormal(id, c.dipstick[id]);
    const isFlagged = flagged.indexOf(id) >= 0;
    return { id, label: padLabel(id, c.dipstick[id]), abnormal, flagged: isFlagged, correct: abnormal === isFlagged };
  });
  return {
    pads,
    padsCorrect: pads.filter((p) => p.correct).length,
    padsTotal: pads.length,
    missed: pads.filter((p) => p.abnormal && !p.flagged).map((p) => p.id),
    overcalled: pads.filter((p) => !p.abnormal && p.flagged).map((p) => p.id),
    patternCorrect: chosen === c.pattern,
    expected: c.pattern,
    fellForTrap: chosen !== null && chosen !== c.pattern && chosen === c.trap.pattern,
  };
}

/** The answer buttons for a case: the answer, the trap and others up to `count`, in the fixed rule order (no randomness) */
export function patternOptions(c: UrineCase, count = 6): PatternId[] {
  const keep: PatternId[] = [c.pattern, c.trap.pattern];
  const start = PATTERN_IDS.indexOf(c.pattern);
  for (let i = 1; keep.length < Math.min(count, PATTERN_IDS.length) && i < PATTERN_IDS.length; i++) {
    const id = PATTERN_IDS[(start + i * 3) % PATTERN_IDS.length];
    if (keep.indexOf(id) < 0) keep.push(id);
  }
  return PATTERN_IDS.filter((id) => keep.indexOf(id) >= 0);
}

/* ───────────────────────────── practice record ───────────────────────────── */

/** case id → true when the pattern was chosen correctly at the first check */
export type PracticeRecord = Record<string, boolean>;

/** Parse the stored record defensively: unknown case ids and non-boolean values are dropped */
export function parseRecord(raw: string | null): PracticeRecord {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    const out: PracticeRecord = {};
    Object.keys(data as Record<string, unknown>).forEach((k) => {
      const v = (data as Record<string, unknown>)[k];
      if (CASE_BY_ID[k] && typeof v === 'boolean') out[k] = v;
    });
    return out;
  } catch {
    return {};
  }
}

export function recordSummary(r: PracticeRecord): { attempted: number; correct: number; total: number } {
  const ids = Object.keys(r).filter((k) => !!CASE_BY_ID[k]);
  return { attempted: ids.length, correct: ids.filter((k) => r[k]).length, total: URINE_CASES.length };
}

/** Every linked text in this file (for the link test) */
export function allLinkedText(): string[] {
  const out: string[] = [];
  PADS.forEach((p) => { out.push(p.detects); p.falsePositives.forEach((t) => out.push(t)); p.falseNegatives.forEach((t) => out.push(t)); });
  PATTERNS.forEach((p) => { out.push(p.meaning, p.nextQuestion); });
  URINE_CASES.forEach((c) => { out.push(c.takeaway, c.trap.why); reasoning(c).forEach((t) => out.push(t)); });
  (Object.keys(CAST_MEANING) as CastType[]).forEach((k) => out.push(CAST_MEANING[k]));
  return out;
}

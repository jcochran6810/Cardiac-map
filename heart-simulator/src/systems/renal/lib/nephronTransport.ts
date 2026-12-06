/**
 * Nephron transport lab: segment facts and a small QUALITATIVE flow-through model of one "average" nephron.
 *
 * Education only. Simplified, not validated, not reviewed by a clinician, not for patient care. The model gives
 * directions and relative sizes (arrows and bars). Its numbers are teaching units, never patient values, and it must
 * not be used to choose or dose a drug.
 *
 * THE MODEL
 *   Filtrate starts as FILTERED_LOAD units of sodium and of water (a concentration of 1 = the same as plasma),
 *   scaled by GFR_FACTOR for the chosen renal perfusion. Each segment then reabsorbs a FRACTION of the sodium that
 *   reaches it, limited by a CAPACITY (so a blocked upstream segment overloads the ones downstream, which can only
 *   partly compensate):
 *     proximal tubule   reabsorbs PT_FRACTION, with water following (the fluid stays at plasma concentration)
 *     loop of Henle     reabsorbs LOOP_FRACTION without water in the thick limb, so the fluid leaves dilute, and the
 *                       salt it adds to the medulla builds the concentrating gradient (gradient = thick limb activity²)
 *     distal tubule     reabsorbs DCT_FRACTION without water (dilutes further)
 *     collecting duct   reabsorbs CD_FRACTION, set by aldosterone; water leaves only as far as ADH allows, toward the
 *                       concentration of the medulla: final = start + ADH_PERMEABILITY × (medulla − start)
 *   Urine volume = (sodium left + other solute) / final concentration.
 *   Potassium secretion and acid secretion in the collecting duct rise and fall with the sodium reabsorbed there
 *   (which makes the tubule fluid electrically negative), with aldosterone, and (potassium only) with the amount of
 *   sodium delivered to it, standing in for flow.
 *   A fall in renal perfusion lowers filtration, raises proximal reabsorption and, through the body's own reflexes,
 *   raises aldosterone and ADH (PERFUSION_HORMONE_BUMP) unless the learner has set that hormone to "none".
 *
 * LEFT OUT (see NEPHRON_MODEL_OMISSIONS): everything quantitative about a real patient.
 */

export type SegmentId = 'glomerulus' | 'proximal-tubule' | 'loop-of-henle' | 'distal-tubule' | 'collecting-duct';
export const SEGMENT_ORDER: SegmentId[] = ['glomerulus', 'proximal-tubule', 'loop-of-henle', 'distal-tubule', 'collecting-duct'];

/** 0 = none / blocked, 1 = normal, 2 = high */
export type HormoneLevel = 0 | 1 | 2;
/** 0 = normal, 1 = reduced, 2 = markedly reduced */
export type PerfusionLevel = 0 | 1 | 2;

export type DiureticId =
  | 'carbonic-anhydrase-inhibitor' | 'sglt2-inhibitor' | 'osmotic' | 'loop' | 'thiazide' | 'enac-blocker' | 'mineralocorticoid-antagonist';
export const DIURETIC_ORDER: DiureticId[] = [
  'carbonic-anhydrase-inhibitor', 'sglt2-inhibitor', 'osmotic', 'loop', 'thiazide', 'enac-blocker', 'mineralocorticoid-antagonist',
];

export interface NephronInputs {
  adh: HormoneLevel;
  aldosterone: HormoneLevel;
  perfusion: PerfusionLevel;
  diuretics: Record<DiureticId, boolean>;
}

export const NO_DIURETICS: Record<DiureticId, boolean> = {
  'carbonic-anhydrase-inhibitor': false, 'sglt2-inhibitor': false, osmotic: false, loop: false, thiazide: false,
  'enac-blocker': false, 'mineralocorticoid-antagonist': false,
};
export const BASELINE_INPUTS: NephronInputs = { adh: 1, aldosterone: 1, perfusion: 0, diuretics: NO_DIURETICS };

export const ADH_LABELS: Record<HormoneLevel, string> = { 0: 'None', 1: 'Normal', 2: 'High' };
export const ALDOSTERONE_LABELS: Record<HormoneLevel, string> = { 0: 'None', 1: 'Normal', 2: 'High' };
export const PERFUSION_LABELS: Record<PerfusionLevel, string> = { 0: 'Normal', 1: 'Reduced', 2: 'Markedly reduced' };

/* ------------------------------------------------------------------ model constants (teaching units, not patient values) */

/** sodium and water filtered at normal perfusion; every bar is a share of this */
export const FILTERED_LOAD = 100;
/** filtration relative to normal, by perfusion level (autoregulation protects it at first) */
export const GFR_FACTOR: Record<PerfusionLevel, number> = { 0: 1, 1: 0.85, 2: 0.5 };
/** fraction of delivered sodium the proximal tubule reabsorbs, by perfusion level (rises when perfusion falls) */
export const PT_FRACTION: Record<PerfusionLevel, number> = { 0: 0.67, 1: 0.72, 2: 0.8 };
/** how much each proximally acting class lowers that fraction */
export const PT_CAI_REDUCTION = 0.05;
export const PT_SGLT2_REDUCTION = 0.03;
export const PT_OSMOTIC_REDUCTION = 0.07;
/** solute that stays in the tubule and holds water with it (units at normal filtration) */
export const OSMOTIC_SOLUTE = 6;
export const GLUCOSE_SOLUTE = 2;
export const BICARBONATE_SOLUTE = 1;
/** loop of Henle (thick ascending limb): fraction of delivered sodium reabsorbed, and the most it can carry */
export const LOOP_FRACTION = 0.75;
export const LOOP_FRACTION_BLOCKED = 0.3;
export const LOOP_FRACTION_OSMOTIC = 0.65;
export const LOOP_CAPACITY = 34;
/** how far a fully working thick limb dilutes the fluid below plasma concentration (1 − this) */
export const TAL_MAX_DILUTION = 0.65;
/** distal convoluted tubule */
export const DCT_FRACTION = 0.6;
export const DCT_FRACTION_BLOCKED = 0.1;
export const DCT_CAPACITY = 8;
/** collecting duct: fraction of delivered sodium reabsorbed and its ceiling, by aldosterone effect (none, normal, high) */
export const CD_FRACTION: [number, number, number] = [0.3, 0.65, 0.9];
export const CD_CAPACITY: [number, number, number] = [1.5, 3.5, 5];
/** a blocked sodium channel leaves this share of the collecting duct's sodium reabsorption */
export const ENAC_BLOCK_FACTOR = 0.3;
/** urea and other solute that must be excreted (units at normal filtration) */
export const OTHER_SOLUTE = 1;
/** concentration of the deepest medulla, relative to plasma, when the loop works fully */
export const MAX_MEDULLA_CONCENTRATION = 4;
/** an osmotic diuretic raises medullary blood flow and washes out part of the gradient */
export const OSMOTIC_WASHOUT = 0.6;
/** how far the collecting duct fluid moves toward the medulla's concentration, by ADH effect (none, normal, high) */
export const ADH_PERMEABILITY: [number, number, number] = [0.03, 0.5, 1];
/** how much a fall in perfusion raises aldosterone and ADH (in hormone levels), by perfusion level */
export const PERFUSION_HORMONE_BUMP: Record<PerfusionLevel, number> = { 0: 0, 1: 0.5, 2: 1 };
/** collecting duct potassium secretion = (sodium reabsorbed there)^K_SODIUM_EXPONENT × (sodium delivered there)^K_DELIVERY_EXPONENT, relative to baseline */
export const K_SODIUM_EXPONENT = 0.6;
export const K_DELIVERY_EXPONENT = 0.4;
/** acid secretion = (sodium reabsorbed there)^H_SODIUM_EXPONENT × ALDOSTERONE_ACID_FACTOR, relative to baseline */
export const H_SODIUM_EXPONENT = 0.6;
export const ALDOSTERONE_ACID_FACTOR: [number, number, number] = [0.8, 1, 1.2];
/** bicarbonate lost in the urine with a carbonic anhydrase inhibitor, as a share of baseline net acid excretion */
export const CAI_BICARBONATE_LOSS = 0.6;
/** a ratio to baseline at or beyond these counts as a change (mild) or a large change (strong) */
export const TREND_MILD = 1.1;
export const TREND_STRONG = 2.5;
/** urine between these concentrations (relative to plasma) is called "about the same as plasma" */
export const ISOTONIC_BAND: [number, number] = [0.75, 1.35];

export const NEPHRON_MODEL_OMISSIONS: string[] = [
  'Real values: no urine volume, osmolality, electrolyte level, filtration rate or drug dose is calculated or implied.',
  'Time: every result is a new steady direction. Onset, duration, tolerance to diuretics and the "braking" that follows the first doses are not modeled.',
  'Aldosterone escape, pressure natriuresis, atrial natriuretic peptide and sympathetic nerves.',
  'Tubuloglomerular feedback (the fall in filtration when more salt reaches the macula densa), and the difference between cortical and juxtamedullary nephrons.',
  'Urea recycling in detail, calcium, magnesium, phosphate, chloride and uric acid (described in the segment notes but not calculated).',
  'What the person eats and drinks, thirst, and the effect of serum potassium and acid-base state on the kidney itself.',
  'Kidney disease: every nephron here is healthy. Diuretic resistance, protein binding and tubular secretion of the drugs are left out.',
  'Blood-side effects are shown only as a tendency ("tends to lower serum potassium"), not as a level.',
];

/* ------------------------------------------------------------------ the model */

export type Trend = -2 | -1 | 0 | 1 | 2;
export type UrineConcentrationClass = 'dilute' | 'isotonic' | 'concentrated';

export interface SegmentFlow {
  id: SegmentId;
  /** sodium and water still in the tubule at the end of the segment, as a share (%) of the normal filtered load */
  sodiumLeaving: number;
  waterLeaving: number;
  /** concentration of the fluid leaving the segment, relative to plasma (1 = the same as plasma) */
  concentration: number;
}

export interface NephronResult {
  segments: SegmentFlow[];
  /** hormone effect actually acting on the collecting duct (0 to 2), after the perfusion reflex and any blocker */
  effectiveAdh: number;
  effectiveAldosterone: number;
  /** medullary concentrating gradient, 0 (washed out) to 1 (full) */
  gradient: number;
  /** final urine, in teaching units and relative to plasma */
  urineVolume: number;
  urineSodium: number;
  urineConcentration: number;
  concentrationClass: UrineConcentrationClass;
  /** ratios to the baseline run (1 = unchanged) */
  volumeRatio: number;
  sodiumRatio: number;
  potassiumRatio: number;
  acidRatio: number;
  /** directions against baseline */
  volumeTrend: Trend;
  concentrationTrend: Trend;
  sodiumTrend: Trend;
  potassiumTrend: Trend;
  acidTrend: Trend;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** linear interpolation in a three-point table indexed by level 0 to 2 */
export function byLevel(table: [number, number, number], level: number): number {
  const l = clamp(level, 0, 2);
  return l <= 1 ? table[0] + (table[1] - table[0]) * l : table[1] + (table[2] - table[1]) * (l - 1);
}

/** direction of a ratio to baseline */
export function trendOf(ratio: number): Trend {
  if (ratio >= TREND_STRONG) return 2;
  if (ratio >= TREND_MILD) return 1;
  if (ratio <= 1 / TREND_STRONG) return -2;
  if (ratio <= 1 / TREND_MILD) return -1;
  return 0;
}

export function concentrationClassOf(concentration: number): UrineConcentrationClass {
  return concentration < ISOTONIC_BAND[0] ? 'dilute' : concentration > ISOTONIC_BAND[1] ? 'concentrated' : 'isotonic';
}

/** the hormone effect on the collecting duct: the set level, raised by the perfusion reflex unless the level is "none" */
export function effectiveHormones(inputs: NephronInputs): { adh: number; aldosterone: number } {
  const bump = PERFUSION_HORMONE_BUMP[inputs.perfusion];
  const adh = inputs.adh === 0 ? 0 : Math.min(2, inputs.adh + bump);
  const made = inputs.aldosterone === 0 ? 0 : Math.min(2, inputs.aldosterone + bump);
  return { adh, aldosterone: inputs.diuretics['mineralocorticoid-antagonist'] ? 0 : made };
}

interface RawRun {
  segments: SegmentFlow[];
  adh: number; aldosterone: number; gradient: number;
  urineVolume: number; urineSodium: number; urineConcentration: number;
  potassium: number; acid: number;
}

function run(inputs: NephronInputs): RawRun {
  const d = inputs.diuretics;
  const gfr = GFR_FACTOR[inputs.perfusion];
  const { adh, aldosterone } = effectiveHormones(inputs);

  // glomerulus
  const filtered = FILTERED_LOAD * gfr;
  // solute that cannot be reabsorbed and so holds water in the tubule all the way down
  const trapped = gfr * ((d.osmotic ? OSMOTIC_SOLUTE : 0) + (d['sglt2-inhibitor'] ? GLUCOSE_SOLUTE : 0) + (d['carbonic-anhydrase-inhibitor'] ? BICARBONATE_SOLUTE : 0));

  // proximal tubule: sodium out, water follows
  const ptFraction = PT_FRACTION[inputs.perfusion]
    - (d['carbonic-anhydrase-inhibitor'] ? PT_CAI_REDUCTION : 0) - (d['sglt2-inhibitor'] ? PT_SGLT2_REDUCTION : 0) - (d.osmotic ? PT_OSMOTIC_REDUCTION : 0);
  const sodiumPt = filtered * (1 - ptFraction);
  const waterPt = sodiumPt + trapped;

  // loop of Henle: sodium out of the thick limb without water
  const loopFraction = d.loop ? LOOP_FRACTION_BLOCKED : d.osmotic ? LOOP_FRACTION_OSMOTIC : LOOP_FRACTION;
  const loopReabsorbed = Math.min(sodiumPt * loopFraction, LOOP_CAPACITY);
  const sodiumLoop = sodiumPt - loopReabsorbed;
  const talActivity = sodiumPt > 0 ? loopReabsorbed / sodiumPt / LOOP_FRACTION : 0;
  const concentrationLoop = 1 - TAL_MAX_DILUTION * talActivity;
  const waterLoop = Math.min(waterPt, (sodiumLoop + trapped) / concentrationLoop);
  const gradient = clamp(talActivity * talActivity * (d.osmotic ? OSMOTIC_WASHOUT : 1), 0, 1);

  // distal convoluted tubule: sodium out, no water
  const dctReabsorbed = Math.min(sodiumLoop * (d.thiazide ? DCT_FRACTION_BLOCKED : DCT_FRACTION), DCT_CAPACITY);
  const sodiumDct = sodiumLoop - dctReabsorbed;
  const waterDct = waterLoop;

  // collecting duct: sodium by aldosterone, water by ADH
  const cdFraction = byLevel(CD_FRACTION, aldosterone) * (d['enac-blocker'] ? ENAC_BLOCK_FACTOR : 1);
  const cdReabsorbed = Math.min(sodiumDct * cdFraction, byLevel(CD_CAPACITY, aldosterone));
  const urineSodium = sodiumDct - cdReabsorbed;
  const solute = urineSodium + trapped + OTHER_SOLUTE * gfr;
  const start = solute / waterDct;
  const medulla = 1 + (MAX_MEDULLA_CONCENTRATION - 1) * gradient;
  const urineConcentration = start + byLevel(ADH_PERMEABILITY, adh) * Math.max(0, medulla - start);
  const urineVolume = Math.min(waterDct, solute / urineConcentration);

  const potassium = Math.pow(cdReabsorbed, K_SODIUM_EXPONENT) * Math.pow(sodiumDct, K_DELIVERY_EXPONENT);
  const acid = Math.pow(cdReabsorbed, H_SODIUM_EXPONENT) * byLevel(ALDOSTERONE_ACID_FACTOR, aldosterone);

  const share = (v: number) => (v / FILTERED_LOAD) * 100;
  return {
    segments: [
      { id: 'glomerulus', sodiumLeaving: share(filtered), waterLeaving: share(filtered), concentration: 1 },
      { id: 'proximal-tubule', sodiumLeaving: share(sodiumPt), waterLeaving: share(waterPt), concentration: 1 },
      { id: 'loop-of-henle', sodiumLeaving: share(sodiumLoop), waterLeaving: share(waterLoop), concentration: (sodiumLoop + trapped) / waterLoop },
      { id: 'distal-tubule', sodiumLeaving: share(sodiumDct), waterLeaving: share(waterDct), concentration: start },
      { id: 'collecting-duct', sodiumLeaving: share(urineSodium), waterLeaving: share(urineVolume), concentration: urineConcentration },
    ],
    adh, aldosterone, gradient, urineVolume, urineSodium, urineConcentration, potassium, acid,
  };
}

let baselineRun: RawRun | null = null;
const baseline = (): RawRun => baselineRun ?? (baselineRun = run(BASELINE_INPUTS));

/** Run the model. Every "ratio" and "trend" compares with the baseline (normal hormones and perfusion, no diuretic). */
export function nephronModel(inputs: NephronInputs): NephronResult {
  const r = run(inputs);
  const b = baseline();
  const volumeRatio = r.urineVolume / b.urineVolume;
  const sodiumRatio = r.urineSodium / b.urineSodium;
  const potassiumRatio = r.potassium / b.potassium;
  // net acid excretion: hydrogen ion secreted, less any bicarbonate lost in the urine
  const acidRatio = r.acid / b.acid - (inputs.diuretics['carbonic-anhydrase-inhibitor'] ? CAI_BICARBONATE_LOSS : 0);
  return {
    segments: r.segments,
    effectiveAdh: r.adh, effectiveAldosterone: r.aldosterone, gradient: r.gradient,
    urineVolume: r.urineVolume, urineSodium: r.urineSodium, urineConcentration: r.urineConcentration,
    concentrationClass: concentrationClassOf(r.urineConcentration),
    volumeRatio, sodiumRatio, potassiumRatio, acidRatio,
    volumeTrend: trendOf(volumeRatio),
    concentrationTrend: trendOf(r.urineConcentration / b.urineConcentration),
    sodiumTrend: trendOf(sodiumRatio),
    potassiumTrend: trendOf(potassiumRatio),
    acidTrend: acidRatio <= 0 ? -2 : trendOf(acidRatio),
  };
}

export const TREND_ARROW: Record<Trend, string> = { '-2': '↓↓', '-1': '↓', 0: '↔', 1: '↑', 2: '↑↑' };
export const TREND_WORDS: Record<Trend, string> = { '-2': 'much less', '-1': 'less', 0: 'about the same', 1: 'more', 2: 'much more' };
export const CONCENTRATION_WORDS: Record<UrineConcentrationClass, string> = {
  dilute: 'dilute (more watery than plasma)',
  isotonic: 'about the same concentration as plasma',
  concentrated: 'concentrated (stronger than plasma)',
};

/** what losing more or less of something in the urine tends to do to the blood, in words (a tendency, not a level) */
export function bloodTendency(kind: 'potassium' | 'acid', trend: Trend): string {
  if (trend === 0) return kind === 'potassium' ? 'No push on serum potassium' : 'No push on blood acid-base balance';
  if (kind === 'potassium') return trend > 0 ? 'Tends to lower serum potassium' : 'Tends to raise serum potassium';
  return trend > 0 ? 'Tends toward metabolic alkalosis (acid is lost)' : 'Tends toward metabolic acidosis (acid is kept, or bicarbonate is lost)';
}

/* ------------------------------------------------------------------ segment facts (linked text) */

export interface Transporter {
  name: string;
  /** which side of the cell, or which cell */
  where: string;
  /** what it moves, in plain language */
  moves: string;
}

export interface NephronSegment {
  id: SegmentId;
  title: string;
  /** canonical page to link */
  linkId: string;
  seeAlso: string[];
  /** one sentence: the job of the segment */
  job: string;
  transporters: Transporter[];
  /** linked text */
  reabsorbs: string[];
  secretes: string[];
  /** hormones and drugs that act here (linked text) */
  controls: string[];
  /** share of the filtered sodium normally reabsorbed here, in words */
  share: string;
}

export const NEPHRON_SEGMENTS: NephronSegment[] = [
  {
    id: 'glomerulus', title: 'Glomerulus', linkId: 'anat.glomerulus',
    seeAlso: ['phys.glomerular-filtration', 'phys.renal-autoregulation', 'anat.juxtaglomerular-apparatus', 'find.proteinuria'],
    job: 'A tuft of capillaries that filters plasma into the tubule: the starting point for everything downstream.',
    transporters: [
      { name: 'Filtration barrier (no transporter)', where: 'Capillary wall, basement membrane and podocytes', moves: 'Blood pressure pushes water and small solutes through; cells and large proteins such as albumin stay in the blood.' },
      { name: 'Afferent and efferent arterioles', where: 'The vessels into and out of the tuft', moves: 'Their width sets the filtering pressure. Narrowing the way out (angiotensin II) holds the pressure up when blood flow falls.' },
    ],
    reabsorbs: ['Nothing is reabsorbed here. The filtrate has the same sodium, potassium, glucose and bicarbonate concentration as plasma (see [[phys.glomerular-filtration]]).'],
    secretes: ['Nothing is secreted here. Protein or red cells in the urine point to a damaged filter ([[find.proteinuria]], [[find.hematuria]]).'],
    controls: [
      'A fall in renal perfusion lowers filtration once [[phys.renal-autoregulation|autoregulation]] is exhausted.',
      'Renin from the [[anat.juxtaglomerular-apparatus]] starts the [[phys.raas|renin-angiotensin-aldosterone system]], which defends filtration and tells the tubule to keep salt.',
    ],
    share: 'Filters everything; reabsorbs none.',
  },
  {
    id: 'proximal-tubule', title: 'Proximal tubule', linkId: 'anat.proximal-tubule',
    seeAlso: ['phys.tubular-reabsorption-and-secretion', 'phys.renal-acid-base', 'cond.renal-tubular-acidosis'],
    job: 'The bulk reclaimer: takes back most of the filtered salt and water and nearly all the glucose, amino acids and bicarbonate.',
    transporters: [
      { name: 'Sodium-hydrogen exchanger (NHE3)', where: 'Tubule side', moves: 'Sodium in, hydrogen ion out. The hydrogen ion is what lets filtered bicarbonate be reclaimed.' },
      { name: 'Carbonic anhydrase', where: 'Brush border and inside the cell', moves: 'An enzyme, not a transporter: turns bicarbonate into carbon dioxide and water and back, so bicarbonate can cross.' },
      { name: 'Sodium-glucose cotransporter (SGLT2)', where: 'Tubule side, early segment', moves: 'Sodium and glucose in together. It reclaims most filtered glucose until it is saturated.' },
      { name: 'Sodium-potassium pump (Na⁺/K⁺-ATPase)', where: 'Blood side', moves: 'Pumps sodium out to the blood, keeping cell sodium low so the other carriers can run. Present in every segment.' },
      { name: 'Aquaporin-1 water channels', where: 'Both sides', moves: 'Water follows the reabsorbed solute, so the fluid stays at plasma concentration.' },
      { name: 'Organic anion and cation transporters', where: 'Blood side to tubule side', moves: 'Secrete many drugs and waste products into the tubule, including most diuretics.' },
    ],
    reabsorbs: [
      'About two thirds of the filtered sodium and water, with chloride.',
      'Nearly all glucose and amino acids, and most bicarbonate and phosphate ([[phys.tubular-reabsorption-and-secretion]]).',
    ],
    secretes: [
      'Hydrogen ions (to reclaim bicarbonate) and ammonium made in these cells ([[phys.renal-acid-base]]).',
      'Organic acids and bases, which is how many drugs reach the urine.',
    ],
    controls: [
      'Angiotensin II raises sodium reabsorption here, so a fall in renal perfusion makes the proximal tubule keep more.',
      'Carbonic anhydrase inhibitors, SGLT2 inhibitors and osmotic diuretics act here. Their effect on sodium is small because the segments downstream reabsorb much of what is sent on.',
    ],
    share: 'About two thirds of the filtered sodium.',
  },
  {
    id: 'loop-of-henle', title: 'Loop of Henle', linkId: 'anat.loop-of-henle',
    seeAlso: ['phys.urine-concentration', 'anat.renal-cortex-and-medulla', 'cond.hypomagnesemia'],
    job: 'Separates salt from water: it makes the medulla salty and sends dilute fluid onward, which is what allows urine to be either concentrated or dilute.',
    transporters: [
      { name: 'Aquaporin-1 water channels', where: 'Thin descending limb', moves: 'Water leaves into the salty medulla; salt stays, so the fluid becomes concentrated on the way down.' },
      { name: 'Sodium-potassium-2 chloride cotransporter (NKCC2)', where: 'Thick ascending limb, tubule side', moves: 'One sodium, one potassium and two chloride ions in together. This wall does not let water follow.' },
      { name: 'Potassium channel (ROMK)', where: 'Thick ascending limb, tubule side', moves: 'Leaks potassium back to the tubule, which keeps NKCC2 supplied and makes the tubule fluid electrically positive.' },
      { name: 'Paracellular path (between the cells)', where: 'Thick ascending limb', moves: 'The positive charge pushes calcium and magnesium out of the tubule between the cells.' },
    ],
    reabsorbs: [
      'About a quarter of the filtered sodium, in the thick ascending limb, without water.',
      'Water from the thin descending limb, and much of the filtered calcium and magnesium.',
      'The salt added to the medulla builds the gradient that the collecting duct uses to concentrate urine ([[phys.urine-concentration]]).',
    ],
    secretes: ['No net secretion that matters here; potassium is recycled across the tubule side of the cell.'],
    controls: [
      'Loop diuretics (for example [[furosemide]]) block NKCC2. More salt and water stay in the tubule, the medullary gradient fades, and the urine can be neither well concentrated nor well diluted.',
      'Losing the positive charge also means more calcium and magnesium are lost in the urine.',
    ],
    share: 'About a quarter of the filtered sodium.',
  },
  {
    id: 'distal-tubule', title: 'Distal convoluted tubule', linkId: 'anat.distal-tubule',
    seeAlso: ['drug.thiazide-diuretics', 'cond.hyponatremia', 'phys.sodium-balance'],
    job: 'Keeps removing salt without water, finishing the dilution of the fluid, and fine-tunes calcium.',
    transporters: [
      { name: 'Sodium-chloride cotransporter (NCC)', where: 'Tubule side', moves: 'Sodium and chloride in together. Water cannot follow, so the fluid becomes more dilute.' },
      { name: 'Calcium channel (TRPV5)', where: 'Tubule side', moves: 'Calcium in; parathyroid hormone increases it. Blocking NCC increases calcium reabsorption here.' },
    ],
    reabsorbs: [
      'About one twentieth of the filtered sodium, with chloride, without water.',
      'Calcium, under the control of parathyroid hormone.',
    ],
    secretes: ['Little here; potassium secretion begins in the last part and continues in the collecting duct.'],
    controls: [
      '[[drug.thiazide-diuretics|Thiazide diuretics]] block NCC. Because this is a diluting segment and the medullary gradient is untouched, the kidney can still concentrate urine but dilutes it less well, one reason thiazides are linked with [[cond.hyponatremia]].',
      'When a loop diuretic sends a flood of sodium here, this segment reabsorbs more. Blocking both sites together gives a much larger effect.',
    ],
    share: 'About one twentieth of the filtered sodium.',
  },
  {
    id: 'collecting-duct', title: 'Collecting duct', linkId: 'anat.collecting-duct',
    seeAlso: ['phys.water-balance', 'phys.potassium-balance', 'phys.renal-acid-base', 'phys.raas'],
    job: 'The final adjustment: small amounts, but this is where hormones set the sodium, potassium, acid and water content of the urine.',
    transporters: [
      { name: 'Epithelial sodium channel (ENaC)', where: 'Principal cells, tubule side', moves: 'Sodium in, without chloride, leaving the tubule fluid electrically negative. Aldosterone adds channels.' },
      { name: 'Potassium channels (ROMK and flow-activated channels)', where: 'Principal cells, tubule side', moves: 'Potassium out into the urine, pulled by the negative charge and washed away faster when flow is high.' },
      { name: 'Aquaporin-2 water channels', where: 'Principal cells, tubule side', moves: 'Water out into the salty medulla, but only when ADH has placed the channels in the membrane.' },
      { name: 'Hydrogen pumps (H⁺-ATPase and H⁺/K⁺-ATPase)', where: 'Type A intercalated cells', moves: 'Hydrogen ions out into the urine, where they are carried by ammonia and phosphate; new bicarbonate goes to the blood.' },
      { name: 'Urea transporters', where: 'Inner medulla', moves: 'Urea out into the medulla (more with ADH), adding to the concentrating gradient.' },
    ],
    reabsorbs: [
      'The last few percent of the filtered sodium, through ENaC, set by aldosterone ([[phys.sodium-balance]]).',
      'Water, set by ADH: almost none without it, most of what arrives with it ([[phys.water-balance]]).',
    ],
    secretes: [
      'Potassium: most of the potassium in urine is secreted here ([[phys.potassium-balance]]). It needs sodium to arrive and be reabsorbed.',
      'Hydrogen ions: the kidney\'s way of excreting the daily acid load ([[phys.renal-acid-base]]).',
    ],
    controls: [
      'Aldosterone (part of [[phys.raas|RAAS]]): more sodium kept, more potassium and acid lost.',
      'ADH (vasopressin): more water kept, so less and more concentrated urine. None gives the picture of [[cond.diabetes-insipidus]]; too much gives that of [[cond.siadh|SIADH]].',
      'Sodium channel blockers (amiloride) and mineralocorticoid receptor antagonists (for example [[spironolactone]]) act here: a little more sodium lost, potassium and acid kept.',
    ],
    share: 'The last few percent of the filtered sodium.',
  },
];
export const SEGMENT_BY_ID = NEPHRON_SEGMENTS.reduce((acc, s) => { acc[s.id] = s; return acc; }, {} as Record<SegmentId, NephronSegment>);

/* ------------------------------------------------------------------ diuretic classes by site of action */

export interface DiureticClass {
  id: DiureticId;
  title: string;
  short: string;
  segment: SegmentId;
  /** the transporter or mechanism it blocks */
  target: string;
  /** examples by name only, never doses */
  examples: string;
  /** linked text: what the model shows and why */
  effect: string;
  linkId?: string;
}

export const DIURETIC_CLASSES: DiureticClass[] = [
  {
    id: 'carbonic-anhydrase-inhibitor', title: 'Carbonic anhydrase inhibitor', short: 'Carbonic anhydrase inhibitor', segment: 'proximal-tubule',
    target: 'Carbonic anhydrase', examples: 'acetazolamide',
    effect: 'Bicarbonate cannot be reclaimed, so it is lost in the urine with some sodium. A weak diuretic, because the loop and distal segments reabsorb most of the extra sodium. The lost bicarbonate pushes the blood toward metabolic acidosis, and potassium loss rises.',
  },
  {
    id: 'sglt2-inhibitor', title: 'SGLT2 inhibitor', short: 'SGLT2 inhibitor', segment: 'proximal-tubule',
    target: 'Sodium-glucose cotransporter 2', examples: 'empagliflozin, dapagliflozin',
    effect: 'Glucose stays in the tubule and holds water with it (a mild osmotic diuresis) with a little sodium. Not usually classed as a diuretic, but it acts at this site ([[empagliflozin]]).',
    linkId: 'empagliflozin',
  },
  {
    id: 'osmotic', title: 'Osmotic diuretic', short: 'Osmotic', segment: 'proximal-tubule',
    target: 'No transporter: a filtered solute that cannot be reabsorbed', examples: 'mannitol',
    effect: 'The solute holds water in the proximal tubule and the descending limb and washes out part of the medullary gradient. Much more water than sodium is lost, so the urine is plentiful and close to plasma concentration ([[drug.mannitol]]).',
    linkId: 'drug.mannitol',
  },
  {
    id: 'loop', title: 'Loop diuretic', short: 'Loop', segment: 'loop-of-henle',
    target: 'NKCC2 in the thick ascending limb', examples: 'furosemide, bumetanide, torsemide',
    effect: 'The strongest class: a quarter of the filtered sodium normally leaves here and the segments downstream cannot absorb the flood. The medullary gradient fades, so urine is neither concentrated nor dilute. More sodium reaching the collecting duct means more potassium and acid lost ([[furosemide]]).',
    linkId: 'furosemide',
  },
  {
    id: 'thiazide', title: 'Thiazide diuretic', short: 'Thiazide', segment: 'distal-tubule',
    target: 'NCC in the distal convoluted tubule', examples: 'hydrochlorothiazide, chlorthalidone, metolazone',
    effect: 'A moderate effect on sodium. Dilution is impaired but concentration is not, and more sodium reaching the collecting duct means more potassium and acid lost ([[drug.thiazide-diuretics]]).',
    linkId: 'drug.thiazide-diuretics',
  },
  {
    id: 'enac-blocker', title: 'Sodium channel blocker (potassium-sparing)', short: 'Sodium channel blocker', segment: 'collecting-duct',
    target: 'ENaC in the principal cells', examples: 'amiloride, triamterene',
    effect: 'A small rise in sodium loss. Without sodium entry the tubule fluid loses its negative charge, so potassium and hydrogen ions are held back: the blood tends toward high potassium and acidosis ([[hyperkalemia]]).',
  },
  {
    id: 'mineralocorticoid-antagonist', title: 'Mineralocorticoid receptor antagonist (potassium-sparing)', short: 'Aldosterone blocker', segment: 'collecting-duct',
    target: 'The aldosterone receptor in the principal cells', examples: 'spironolactone, eplerenone',
    effect: 'Removes the effect of aldosterone, however high it is: a little more sodium lost, potassium and acid kept ([[spironolactone]]). In the model this is the same as setting aldosterone to none.',
    linkId: 'spironolactone',
  },
];
export const DIURETIC_BY_ID = DIURETIC_CLASSES.reduce((acc, c) => { acc[c.id] = c; return acc; }, {} as Record<DiureticId, DiureticClass>);

/** what is acting on each segment right now, as short labels (for the drawing and its text alternative) */
export function activeSites(inputs: NephronInputs): Record<SegmentId, string[]> {
  const out: Record<SegmentId, string[]> = { glomerulus: [], 'proximal-tubule': [], 'loop-of-henle': [], 'distal-tubule': [], 'collecting-duct': [] };
  if (inputs.perfusion > 0) {
    out.glomerulus.push('less filtration');
    out['proximal-tubule'].push('reabsorbs more (low perfusion)');
  }
  DIURETIC_CLASSES.forEach((c) => { if (inputs.diuretics[c.id]) out[c.segment].push(`${c.short} acting`); });
  const h = effectiveHormones(inputs);
  if (h.aldosterone !== 1) out['collecting-duct'].push(h.aldosterone > 1 ? 'aldosterone effect high' : h.aldosterone === 0 ? 'no aldosterone effect' : 'aldosterone effect low');
  if (h.adh !== 1) out['collecting-duct'].push(h.adh > 1 ? 'ADH effect high' : h.adh === 0 ? 'no ADH effect' : 'ADH effect low');
  return out;
}

/** Plain-language reasons for the current result, one per active input, plus the interactions worth noticing (linked text) */
export function explain(inputs: NephronInputs): string[] {
  const d = inputs.diuretics;
  const out: string[] = [];
  if (inputs.perfusion > 0) {
    out.push(`${inputs.perfusion === 2 ? 'A marked fall' : 'A fall'} in renal perfusion: less is filtered, the proximal tubule keeps a larger share, and the body's own reflexes raise aldosterone and ADH. The urine becomes scanty, concentrated and low in sodium, the pattern of [[cond.prerenal-azotemia]]. So little sodium reaches the collecting duct that potassium secretion falls even though aldosterone is high.`);
    if (inputs.adh === 0 || inputs.aldosterone === 0) out.push('A hormone set to "none" cannot respond to the fall in perfusion, so that part of the defense is missing.');
  }
  if (inputs.adh === 0) out.push('No ADH effect: the collecting duct stays almost watertight, so the dilute fluid made by the loop and distal tubule is passed as a large volume of dilute urine ([[cond.diabetes-insipidus]], [[find.polyuria]]). Sodium excretion hardly changes: this is water, not salt.');
  if (inputs.adh === 2) out.push('High ADH: water channels open and water leaves into the medulla until the urine is as concentrated as the gradient allows. Volume falls; sodium excretion hardly changes. When ADH stays high without a reason, the retained water dilutes the blood ([[cond.siadh]], [[cond.hyponatremia]]).');
  if (inputs.aldosterone === 2 && !d['mineralocorticoid-antagonist']) out.push('High aldosterone: more sodium channels in the collecting duct, so more sodium is kept and more potassium and acid are lost ([[phys.raas]]). The blood tends toward low potassium and alkalosis ([[cond.hypokalemia]]).');
  if (inputs.aldosterone === 0 && !d['mineralocorticoid-antagonist']) out.push('No aldosterone effect: sodium is lost and potassium and acid are held back, so the blood tends toward high potassium and acidosis ([[hyperkalemia]]).');
  DIURETIC_CLASSES.forEach((c) => { if (d[c.id]) out.push(`${c.title} (${SEGMENT_BY_ID[c.segment].title.toLowerCase()}): ${c.effect}`); });
  if (d.loop && d.thiazide) out.push('Loop plus thiazide: the distal tubule normally absorbs part of the flood a loop diuretic sends it. Blocking both sites removes that compensation, so sodium, potassium and water losses are larger than with either alone.');
  if ((d.loop || d.thiazide) && (d['enac-blocker'] || d['mineralocorticoid-antagonist'])) out.push('Adding a potassium-sparing class at the collecting duct offsets the potassium loss caused by the upstream diuretic.');
  if (d.loop && inputs.adh !== 1) out.push('With the loop blocked the medullary gradient is weak, so ADH has little to work with: the urine stays near plasma concentration whether ADH is high or absent.');
  if (out.length === 0) out.push('Baseline: normal hormones and perfusion, no diuretic. Of what is filtered, about 1% of the sodium and water reaches the urine; the rest is reabsorbed along the way.');
  return out;
}

/* ------------------------------------------------------------------ presets */

export interface NephronPreset {
  id: string;
  title: string;
  inputs: NephronInputs;
  /** what to look for (linked text) */
  lookFor: string;
}

const withDiuretics = (...ids: DiureticId[]): Record<DiureticId, boolean> => {
  const out = { ...NO_DIURETICS };
  ids.forEach((id) => { out[id] = true; });
  return out;
};

export const NEPHRON_PRESETS: NephronPreset[] = [
  { id: 'baseline', title: 'Baseline', inputs: BASELINE_INPUTS, lookFor: 'Follow the bars: most of the work is done before the collecting duct, but the last few percent decide what the urine looks like.' },
  { id: 'low-perfusion', title: 'Low renal perfusion', inputs: { adh: 1, aldosterone: 1, perfusion: 2, diuretics: NO_DIURETICS }, lookFor: 'Scanty, concentrated, sodium-poor urine: healthy tubules defending volume ([[cond.prerenal-azotemia]], [[find.oliguria]]).' },
  { id: 'no-adh', title: 'No ADH effect', inputs: { adh: 0, aldosterone: 1, perfusion: 0, diuretics: NO_DIURETICS }, lookFor: 'A large volume of dilute urine with little change in sodium ([[cond.diabetes-insipidus]]).' },
  { id: 'high-adh', title: 'High ADH', inputs: { adh: 2, aldosterone: 1, perfusion: 0, diuretics: NO_DIURETICS }, lookFor: 'A small volume of concentrated urine; sodium excretion is not the problem ([[cond.siadh]]).' },
  { id: 'high-aldosterone', title: 'High aldosterone', inputs: { adh: 1, aldosterone: 2, perfusion: 0, diuretics: NO_DIURETICS }, lookFor: 'Sodium kept, potassium and acid lost.' },
  { id: 'loop-and-thiazide', title: 'Loop plus thiazide', inputs: { adh: 1, aldosterone: 1, perfusion: 0, diuretics: withDiuretics('loop', 'thiazide') }, lookFor: 'Compare with either class alone: blocking two sites in a row removes the downstream compensation.' },
];

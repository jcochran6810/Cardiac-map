/**
 * CBC and smear trainer: the logic. Pure TypeScript, no React, no browser APIs.
 *
 * A TEACHING MODEL. Every count is invented, the reference intervals are illustrative (real laboratories set their own,
 * by analyzer, age, sex, pregnancy and altitude), and the "blood film" is a schematic drawing made from a handful of
 * parameters, not a micrograph. An ordered rule set names a PATTERN; a pattern is not a diagnosis. Nothing here has been
 * validated or reviewed by a clinician, and it must not be used to read a real patient's results.
 */

export const STORAGE_KEY = 'cardiosim.hematology-labs.cbcSmear';
export const TEACHING_BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';
export const INTERVAL_NOTE =
  'The reference intervals shown are illustrative adult values chosen for this exercise. Real intervals differ between laboratories, analyzers, ages and sexes, and in pregnancy and at altitude: always read a result against the interval printed on its own report.';
export const NO_DIAGNOSIS_NOTE =
  'This trainer names a pattern in invented results. It cannot diagnose and must not be used to interpret a real blood count or film.';

/* ───────────────────────────── reference intervals (illustrative) ───────────────────────────── */

export type Sex = 'female' | 'male';
export type Flag = 'low' | 'normal' | 'high';
export interface Interval { low: number; high: number }

export type AnalyteId =
  | 'hb' | 'hct' | 'rbc' | 'mcv' | 'mch' | 'mchc' | 'rdw'
  | 'wbc' | 'neutrophils' | 'bands' | 'lymphocytes' | 'monocytes' | 'eosinophils' | 'basophils' | 'blasts'
  | 'platelets';

export interface Analyte {
  id: AnalyteId;
  label: string;
  unit: string;
  /** decimal places shown */
  dp: number;
  /** one interval for all adults, or one per sex */
  interval: Interval | Record<Sex, Interval>;
  group: 'red' | 'white' | 'platelet';
  /** the Lab Explorer page for this line, when there is one */
  linkId?: string;
}

/** Illustrative adult intervals. Not taken from, or valid for, any particular laboratory. */
export const ANALYTES: Analyte[] = [
  { id: 'hb', label: 'Hemoglobin', unit: 'g/dL', dp: 1, interval: { female: { low: 12.0, high: 16.0 }, male: { low: 13.5, high: 17.5 } }, group: 'red', linkId: 'lab.hemoglobin' },
  { id: 'hct', label: 'Hematocrit', unit: '%', dp: 1, interval: { female: { low: 36, high: 46 }, male: { low: 41, high: 53 } }, group: 'red', linkId: 'lab.hematocrit' },
  { id: 'rbc', label: 'Red cell count', unit: '×10¹²/L', dp: 2, interval: { female: { low: 3.8, high: 5.2 }, male: { low: 4.5, high: 5.9 } }, group: 'red', linkId: 'lab.rbc-count' },
  { id: 'mcv', label: 'MCV (mean cell volume)', unit: 'fL', dp: 0, interval: { low: 80, high: 100 }, group: 'red', linkId: 'lab.mcv' },
  { id: 'mch', label: 'MCH (hemoglobin per cell)', unit: 'pg', dp: 1, interval: { low: 27, high: 33 }, group: 'red', linkId: 'lab.mch' },
  { id: 'mchc', label: 'MCHC (hemoglobin concentration in cells)', unit: 'g/dL', dp: 1, interval: { low: 32, high: 36 }, group: 'red', linkId: 'lab.mchc' },
  { id: 'rdw', label: 'RDW (spread of red cell size)', unit: '%', dp: 1, interval: { low: 11.5, high: 14.5 }, group: 'red', linkId: 'lab.rdw' },
  { id: 'wbc', label: 'White cell count', unit: '×10⁹/L', dp: 1, interval: { low: 4.0, high: 11.0 }, group: 'white', linkId: 'lab.wbc-count' },
  { id: 'neutrophils', label: 'Neutrophils (segmented)', unit: '×10⁹/L', dp: 2, interval: { low: 2.0, high: 7.5 }, group: 'white', linkId: 'lab.absolute-neutrophil-count' },
  { id: 'bands', label: 'Band forms', unit: '×10⁹/L', dp: 2, interval: { low: 0, high: 0.7 }, group: 'white' },
  { id: 'lymphocytes', label: 'Lymphocytes', unit: '×10⁹/L', dp: 2, interval: { low: 1.0, high: 4.0 }, group: 'white' },
  { id: 'monocytes', label: 'Monocytes', unit: '×10⁹/L', dp: 2, interval: { low: 0.2, high: 1.0 }, group: 'white' },
  { id: 'eosinophils', label: 'Eosinophils', unit: '×10⁹/L', dp: 2, interval: { low: 0, high: 0.5 }, group: 'white' },
  { id: 'basophils', label: 'Basophils', unit: '×10⁹/L', dp: 2, interval: { low: 0, high: 0.2 }, group: 'white' },
  { id: 'blasts', label: 'Blasts', unit: '×10⁹/L', dp: 2, interval: { low: 0, high: 0 }, group: 'white' },
  { id: 'platelets', label: 'Platelets', unit: '×10⁹/L', dp: 0, interval: { low: 150, high: 400 }, group: 'platelet', linkId: 'lab.platelet-count' },
];
export const ANALYTE_BY_ID: Record<AnalyteId, Analyte> = ANALYTES.reduce((m, a) => { m[a.id] = a; return m; }, {} as Record<AnalyteId, Analyte>);

/* ───────────────────────────── model constants ───────────────────────────── */

/** An MCHC above this is treated as physically implausible: suspect the sample (agglutination, lipemia, hemolysis in the tube) */
export const SPURIOUS_MCHC_G_DL = 38;
/** Blasts at or above this share of the differential make the "possible acute leukemia" pattern. A teaching threshold, not a diagnostic criterion. */
export const BLAST_PATTERN_MIN_PERCENT = 5;
/** A shape variant counts as "present on the film" from this fraction of red cells */
export const SHAPE_PRESENT_MIN_FRACTION = 0.03;
/** Mentzer index (MCV ÷ red cell count): below this a thalassemia trait is more likely than iron deficiency. A rough screen only. */
export const MENTZER_CUTOFF = 13;
/** Rule of thumb used for the drawing: one platelet in the drawn field stands for about this many ×10⁹/L */
export const PLATELET_COUNT_PER_DRAWN_PLATELET = 15;
/** Most platelets drawn in one field, however high the count */
export const PLATELETS_DRAWN_MAX = 40;
/** The drawing: a square view box with a round field of view */
export const FIELD_SIZE = 300;
export const FIELD_RADIUS = 140;
/** Distance between red cell positions on the drawing's grid */
export const SLOT_SPACING = 21;
/** Drawn radius of a red cell with an MCV of MCV_DRAWN_NORMAL */
export const RBC_BASE_RADIUS = 7.5;
export const MCV_DRAWN_NORMAL = 90;
/** Size differences are exaggerated by this factor so that they can be seen in a small drawing */
export const SIZE_EXAGGERATION = 1.2;
/** Red cells drawn per 1.0 ×10¹²/L of red cell count, and the limits */
export const RBC_DRAWN_PER_UNIT = 20;
export const RED_CELLS_DRAWN_MIN = 12;
export const RED_CELLS_DRAWN_MAX = 112;
/** White cells drawn per 1.0 ×10⁹/L of white cell count, and the limits (a real field shows far fewer: schematic) */
export const WBC_DRAWN_PER_UNIT = 0.5;
export const WBC_DRAWN_MIN = 1;
export const WBC_DRAWN_MAX = 14;
/**
 * Drawn radius of each white cell. The drawing's scale is set by the red cell: a radius of RBC_BASE_RADIUS (7.5) stands for a
 * diameter of about 7.5 µm, so one unit of radius is one micrometre of diameter. Books differ by a few micrometres on each cell
 * (a dried, stained film spreads the cells), so each value is chosen inside the range that general texts and film atlases share:
 * small lymphocyte a little wider than a red cell, the granulocytes about one and a half times a red cell, and the monocyte
 * (up to 20 µm) the largest normal blood cell. The order of sizes, not the exact figure, is what the drawing teaches.
 */
export const WHITE_CELL_RADIUS: Record<WhiteCellKind, number> = {
  neutrophils: 12, bands: 12, lymphocytes: 9, monocytes: 16, eosinophils: 12, basophils: 10, blasts: 13.5,
};
/** The lymphocyte nucleus is drawn at this fraction of the cell, which makes it as wide as a normal red cell: the size reference on a film */
export const LYMPHOCYTE_NUCLEUS_FRACTION = 0.83;
/** Platelets are about 2 to 4 µm across; a large platelet is drawn clearly above that but still smaller than a red cell */
export const PLATELET_RADIUS = 2.2;
export const LARGE_PLATELET_RADIUS = 5;
/** Points for the pattern step (the reading steps score one point per item) */
export const PATTERN_POINTS = 3;

/* ───────────────────────────── a case ───────────────────────────── */

/** Differential as percentages of the white cell count; must add up to 100 */
export interface Differential {
  neutrophils: number; bands: number; lymphocytes: number; monocytes: number; eosinophils: number; basophils: number; blasts: number;
}
export type WhiteCellKind = keyof Differential;
export const WHITE_CELL_KINDS: WhiteCellKind[] = ['neutrophils', 'bands', 'lymphocytes', 'monocytes', 'eosinophils', 'basophils', 'blasts'];

/** What the analyzer measured. Hematocrit, MCH and MCHC are calculated from these, as an analyzer does. */
export interface MeasuredCbc {
  hb: number; rbc: number; mcv: number; rdw: number; wbc: number; platelets: number; differential: Differential;
}

export type ShapeVariant = 'sickle' | 'spherocyte' | 'fragment' | 'target' | 'polychromatic' | 'oval' | 'pencil';
export const SHAPE_VARIANTS: ShapeVariant[] = ['sickle', 'spherocyte', 'fragment', 'target', 'polychromatic', 'oval', 'pencil'];
export const SHAPE_LABEL: Record<ShapeVariant, string> = {
  sickle: 'sickle cells (curved, pointed at both ends)',
  spherocyte: 'spherocytes (small, round, dark, no pale center)',
  fragment: 'red cell fragments (schistocytes: small, angular pieces)',
  target: 'target cells (a dark spot inside the pale center)',
  polychromatic: 'polychromatic cells (larger, blue-gray young red cells)',
  oval: 'oval macrocytes (large, egg-shaped red cells)',
  pencil: 'pencil cells (long, thin red cells)',
};

/** What a person looking down the microscope would add to the analyzer's numbers */
export interface Morphology {
  /** fraction of red cells drawn as each variant (0–1); the rest are ordinary discs */
  shapes?: Partial<Record<ShapeVariant, number>>;
  hypersegmented?: boolean;
  toxicGranulation?: boolean;
  /** clumps of platelets drawn */
  plateletClumps?: number;
  largePlatelets?: boolean;
  /** red cells stuck together in clumps (agglutination) */
  agglutination?: boolean;
  /** when the analyzer is wrong: the size the cells really are on the film */
  trueMcv?: number;
  /** when the analyzer is wrong: the platelet count the film really suggests */
  truePlatelets?: number;
}

export type PatternId =
  | 'normal' | 'microcytic-anemia' | 'normocytic-anemia' | 'macrocytic-anemia' | 'hemolysis' | 'microangiopathic'
  | 'pancytopenia' | 'isolated-thrombocytopenia' | 'leukocytosis-left-shift' | 'possible-acute-leukemia'
  | 'spurious-thrombocytopenia' | 'spurious-red-cell-indices';

export interface TestChoice { id: string; why: string }

export interface CbcCase {
  id: string;
  sex: Sex;
  age: number;
  history: string;
  cbc: MeasuredCbc;
  morphology: Morphology;
  pattern: PatternId;
  /** the tempting wrong pattern and why it is wrong */
  trap: { pattern: PatternId; why: string };
  /** sensible next tests from the Lab Explorer list, each with its reason */
  nextTests: TestChoice[];
  /** tests offered that are not a useful first step here, each with its reason */
  lowValueTests: TestChoice[];
  takeaway: string;
  /** pages worth reading after this case */
  links: string[];
}

/* ───────────────────────────── the count ───────────────────────────── */

export const round = (n: number, dp: number): number => { const f = Math.pow(10, dp); return Math.round(n * f) / f; };

export function intervalFor(id: AnalyteId, sex: Sex): Interval {
  const iv = ANALYTE_BY_ID[id].interval;
  return 'low' in iv ? iv : iv[sex];
}

/** Low, normal or high against the illustrative interval, after rounding to the precision shown */
export function flagValue(id: AnalyteId, value: number, sex: Sex): Flag {
  const iv = intervalFor(id, sex);
  const v = round(value, ANALYTE_BY_ID[id].dp);
  return v < iv.low ? 'low' : v > iv.high ? 'high' : 'normal';
}

/** The calculated indices, as an analyzer derives them: Hct = MCV × RBC ÷ 10, MCH = Hb ÷ RBC × 10, MCHC = Hb ÷ Hct × 100 */
export function deriveIndices(m: Pick<MeasuredCbc, 'hb' | 'rbc' | 'mcv'>): { hct: number; mch: number; mchc: number } {
  const hct = (m.mcv * m.rbc) / 10;
  return { hct, mch: (m.hb / m.rbc) * 10, mchc: (m.hb / hct) * 100 };
}

/** Absolute count of one white cell type: the percentage applied to the total. The absolute number is what is interpreted. */
export const absoluteCount = (wbc: number, percent: number): number => (wbc * percent) / 100;

export const differentialTotal = (d: Differential): number => WHITE_CELL_KINDS.reduce((s, k) => s + d[k], 0);

/** Every reported value of the count, measured and calculated */
export function fullCbc(m: MeasuredCbc): Record<AnalyteId, number> {
  const ix = deriveIndices(m);
  const out = { hb: m.hb, hct: ix.hct, rbc: m.rbc, mcv: m.mcv, mch: ix.mch, mchc: ix.mchc, rdw: m.rdw, wbc: m.wbc, platelets: m.platelets } as Record<AnalyteId, number>;
  WHITE_CELL_KINDS.forEach((k) => { out[k] = absoluteCount(m.wbc, m.differential[k]); });
  return out;
}

export interface CbcRow {
  id: AnalyteId; label: string; unit: string; value: number; text: string; interval: string; flag: Flag;
  /** the differential percentage, for white cell types */
  percent?: number;
  group: Analyte['group']; linkId?: string;
}

export function formatInterval(id: AnalyteId, sex: Sex): string {
  const iv = intervalFor(id, sex);
  const dp = ANALYTE_BY_ID[id].dp;
  return iv.high === 0 ? 'none expected' : `${iv.low.toFixed(dp)}–${iv.high.toFixed(dp)}`;
}

/** The report as rows, in the order a count is printed */
export function cbcRows(c: Pick<CbcCase, 'cbc' | 'sex'>): CbcRow[] {
  const all = fullCbc(c.cbc);
  return ANALYTES.map((a) => {
    const value = all[a.id];
    const row: CbcRow = {
      id: a.id, label: a.label, unit: a.unit, value, text: value.toFixed(a.dp), interval: formatInterval(a.id, c.sex),
      flag: flagValue(a.id, value, c.sex), group: a.group, linkId: a.linkId,
    };
    if (WHITE_CELL_KINDS.indexOf(a.id as WhiteCellKind) >= 0) row.percent = c.cbc.differential[a.id as WhiteCellKind];
    return row;
  });
}

export function flagsOf(c: Pick<CbcCase, 'cbc' | 'sex'>): Record<AnalyteId, Flag> {
  return cbcRows(c).reduce((m, r) => { m[r.id] = r.flag; return m; }, {} as Record<AnalyteId, Flag>);
}

/** MCV ÷ red cell count. Meaningful only in a microcytic count, and only as a rough pointer. */
export const mentzerIndex = (m: Pick<MeasuredCbc, 'mcv' | 'rbc'>): number => m.mcv / m.rbc;

/* ───────────────────────────── spurious results ───────────────────────────── */

export type SpuriousFlagId = 'platelet-clumps' | 'implausible-mchc';
export interface SpuriousFlag { id: SpuriousFlagId; text: string }

/** Reasons to distrust the printed numbers before interpreting them */
export function spuriousFlags(c: Pick<CbcCase, 'cbc' | 'sex' | 'morphology'>): SpuriousFlag[] {
  const out: SpuriousFlag[] = [];
  const f = flagsOf(c);
  if ((c.morphology.plateletClumps ?? 0) > 0 && f.platelets === 'low') {
    out.push({
      id: 'platelet-clumps',
      text: 'Platelet clumps are drawn on the film while the analyzer reports a low count. An analyzer counts a clump as one particle or none, so the printed count is falsely low ([[find.spurious-results|pseudothrombocytopenia]]). The usual cause is clumping in the EDTA tube ([[dev.blood-collection-tubes]]) or a slow, difficult draw. The count is repeated on a fresh sample as the laboratory advises, often in a different anticoagulant, before anyone acts on it.',
    });
  }
  const mchc = deriveIndices(c.cbc).mchc;
  if (mchc > SPURIOUS_MCHC_G_DL || c.morphology.agglutination) {
    out.push({
      id: 'implausible-mchc',
      text: `The [[lab.mchc|MCHC]] is ${mchc.toFixed(1)} g/dL. Red cells cannot hold much more hemoglobin than about 36 to 37 g/dL, so a value above ${SPURIOUS_MCHC_G_DL} g/dL in this model means the red cell count, the MCV or the hemoglobin was measured wrongly ([[find.spurious-results]]). Red cells clumped by a cold antibody are counted as a few very large cells: the red cell count reads falsely low and the MCV falsely high. Lipemia or hemolysis in the tube can raise the measured hemoglobin instead. The laboratory repeats the count after correcting the cause, for clumping by warming the sample.`,
    });
  }
  return out;
}

/* ───────────────────────────── the film: drawing parameters ───────────────────────────── */

export interface FilmParams {
  /** number of red cells drawn */
  redCells: number;
  /** drawn radius of an ordinary red cell */
  redRadius: number;
  size: 'small' | 'normal' | 'large';
  /** central pale area as a fraction of the cell radius: about a third normally, wider when cells are pale (hypochromic) */
  pallor: number;
  hypochromic: boolean;
  /** how much drawn cell size varies (0–0.3), from the RDW */
  sizeVariation: number;
  shapes: Record<ShapeVariant, number>;
  agglutination: boolean;
  white: Record<WhiteCellKind, number>;
  hypersegmented: boolean;
  toxicGranulation: boolean;
  platelets: number;
  plateletClumps: number;
  largePlatelets: boolean;
  /** the platelet count that the drawn platelets stand for (differs from the analyzer's when the count is spurious) */
  plateletEstimate: number;
}

const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));

/** Share out `total` whole cells by percentage (largest remainder), so the drawn cells add up exactly */
export function apportion(total: number, d: Differential): Record<WhiteCellKind, number> {
  const sum = differentialTotal(d) || 1;
  const exact = WHITE_CELL_KINDS.map((k) => (total * d[k]) / sum);
  const whole = exact.map((x) => Math.floor(x));
  let left = total - whole.reduce((s, x) => s + x, 0);
  const order = exact.map((x, i) => ({ i, rest: x - Math.floor(x) })).sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (let j = 0; j < order.length && left > 0; j++, left--) whole[order[j].i] += 1;
  return WHITE_CELL_KINDS.reduce((m, k, i) => { m[k] = whole[i]; return m; }, {} as Record<WhiteCellKind, number>);
}

/** Drawn radius of a red cell of a given MCV; differences from normal are exaggerated so that they show */
export function drawnRadius(mcv: number): number {
  return RBC_BASE_RADIUS * clamp(1 + (SIZE_EXAGGERATION * (mcv - MCV_DRAWN_NORMAL)) / MCV_DRAWN_NORMAL, 0.55, 1.5);
}

/** Everything the drawing needs, worked out from the count and the morphology notes */
export function filmParams(c: Pick<CbcCase, 'cbc' | 'sex' | 'morphology'>): FilmParams {
  const m = c.morphology;
  const ix = deriveIndices(c.cbc);
  const mcv = m.trueMcv ?? c.cbc.mcv;
  const mcvIv = intervalFor('mcv', c.sex);
  const hypochromic = !m.agglutination && (flagValue('mchc', ix.mchc, c.sex) === 'low' || flagValue('mch', ix.mch, c.sex) === 'low');
  const shapes = SHAPE_VARIANTS.reduce((s, v) => { s[v] = clamp(m.shapes?.[v] ?? 0, 0, 1); return s; }, {} as Record<ShapeVariant, number>);
  const plateletEstimate = m.truePlatelets ?? c.cbc.platelets;
  const whiteTotal = clamp(Math.round(c.cbc.wbc * WBC_DRAWN_PER_UNIT), WBC_DRAWN_MIN, WBC_DRAWN_MAX);
  const white = apportion(whiteTotal, c.cbc.differential);
  // a type that is in the differential at all is drawn at least once when it carries the pattern
  if (c.cbc.differential.blasts > 0 && white.blasts === 0) white.blasts = 1;
  if (absoluteCount(c.cbc.wbc, c.cbc.differential.bands) > intervalFor('bands', c.sex).high && white.bands === 0) white.bands = 1;
  // an agglutinated sample has a falsely low red cell count: draw from the hemoglobin instead
  const redCount = m.agglutination ? c.cbc.hb / 3 : c.cbc.rbc;
  return {
    redCells: clamp(Math.round(redCount * RBC_DRAWN_PER_UNIT), RED_CELLS_DRAWN_MIN, RED_CELLS_DRAWN_MAX),
    redRadius: drawnRadius(mcv),
    size: mcv < mcvIv.low ? 'small' : mcv > mcvIv.high ? 'large' : 'normal',
    pallor: hypochromic ? 0.62 : 0.34,
    hypochromic,
    sizeVariation: clamp(0.05 + (c.cbc.rdw - 13) * 0.035, 0.05, 0.3),
    shapes,
    agglutination: !!m.agglutination,
    white,
    hypersegmented: !!m.hypersegmented,
    toxicGranulation: !!m.toxicGranulation,
    platelets: clamp(Math.round(plateletEstimate / PLATELET_COUNT_PER_DRAWN_PLATELET), 0, PLATELETS_DRAWN_MAX),
    plateletClumps: m.plateletClumps ?? 0,
    largePlatelets: !!m.largePlatelets,
    plateletEstimate,
  };
}

/* ───────────────────────────── the film: layout ───────────────────────────── */

/** A small seeded random number generator (mulberry32), so the same case always draws the same film */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedOf(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export type DrawnKind = 'red' | 'white' | 'platelet' | 'clump';
export interface DrawnCell {
  kind: DrawnKind;
  x: number; y: number; r: number;
  /** rotation in degrees */
  rot: number;
  /** red cells: 'disc' or a shape variant; white cells: the cell type */
  variant: ShapeVariant | 'disc' | WhiteCellKind | 'platelet' | 'large-platelet' | 'clump';
}

/** Grid positions inside the round field, in a fixed order */
export function fieldSlots(): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const c = FIELD_SIZE / 2;
  const rowH = SLOT_SPACING * 0.866;
  const limit = FIELD_RADIUS - SLOT_SPACING / 2;
  let row = 0;
  for (let y = c - FIELD_RADIUS; y <= c + FIELD_RADIUS; y += rowH, row++) {
    for (let x = c - FIELD_RADIUS + (row % 2 ? SLOT_SPACING / 2 : 0); x <= c + FIELD_RADIUS; x += SLOT_SPACING) {
      if (Math.sqrt((x - c) * (x - c) + (y - c) * (y - c)) <= limit) out.push({ x, y });
    }
  }
  return out;
}

/** Place every cell of the film. Deterministic for a given seed; every cell lies inside the round field. */
export function layoutFilm(p: FilmParams, seed: number): DrawnCell[] {
  const rand = seededRandom(seed);
  const slots = fieldSlots();
  // Fisher–Yates shuffle
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = slots[i]; slots[i] = slots[j]; slots[j] = t;
  }
  const cells: DrawnCell[] = [];
  const c = FIELD_SIZE / 2;
  let next = 0;
  const jitter = (amount: number) => (rand() - 0.5) * 2 * amount;

  // white cells first: each takes a grid position, the first one in the shuffled order where the whole cell lies inside the field
  // and clear of the white cells already placed (a white cell is wider than one grid step)
  const whites: DrawnCell[] = [];
  const takeWhiteSlot = (r: number): { x: number; y: number } => {
    let pick = 0;
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      const inside = Math.sqrt((s.x - c) * (s.x - c) + (s.y - c) * (s.y - c)) + r <= FIELD_RADIUS + 2;
      if (inside && whites.every((w) => Math.sqrt((w.x - s.x) * (w.x - s.x) + (w.y - s.y) * (w.y - s.y)) >= w.r + r + 1)) { pick = i; break; }
    }
    return slots.splice(pick, 1)[0];
  };
  WHITE_CELL_KINDS.forEach((k) => {
    for (let i = 0; i < p.white[k] && slots.length > 0; i++) {
      const s = takeWhiteSlot(WHITE_CELL_RADIUS[k]);
      whites.push({ kind: 'white', x: s.x, y: s.y, r: WHITE_CELL_RADIUS[k], rot: Math.round(rand() * 360), variant: k });
    }
  });

  // red cells: ordinary discs and the shape variants, in the stated fractions
  const redTotal = Math.min(p.redCells, slots.length - next);
  const variants: (ShapeVariant | 'disc')[] = [];
  SHAPE_VARIANTS.forEach((v) => {
    const n = p.shapes[v] > 0 ? Math.max(1, Math.round(p.shapes[v] * redTotal)) : 0;
    for (let i = 0; i < n && variants.length < redTotal; i++) variants.push(v);
  });
  while (variants.length < redTotal) variants.push('disc');
  // agglutinated cells are pulled into a few clumps instead of lying apart
  const centers = p.agglutination ? [0, 1, 2, 3, 4].map(() => { const a = rand() * Math.PI * 2, d = rand() * (FIELD_RADIUS - 45); return { x: c + Math.cos(a) * d, y: c + Math.sin(a) * d }; }) : [];
  variants.forEach((v, i) => {
    const scale = 1 + jitter(p.sizeVariation);
    const r = p.redRadius * scale * (v === 'spherocyte' ? 0.78 : v === 'fragment' ? 0.6 : v === 'polychromatic' ? 1.2 : 1);
    let x = slots[next].x + jitter(3), y = slots[next].y + jitter(3);
    next++;
    if (centers.length) {
      const g = centers[i % centers.length];
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * 26;
      x = g.x + Math.cos(a) * d; y = g.y + Math.sin(a) * d;
    }
    // a red cell never lies under a white cell: it is moved straight out to the white cell's edge, and kept inside the field
    whites.forEach((w) => {
      const dx = x - w.x, dy = y - w.y, d = Math.sqrt(dx * dx + dy * dy), min = w.r + r + 0.5;
      if (d < min) { x = w.x + (d > 0.01 ? (dx / d) * min : min); y = w.y + (d > 0.01 ? (dy / d) * min : 0); }
    });
    const fromCenter = Math.sqrt((x - c) * (x - c) + (y - c) * (y - c));
    if (fromCenter > FIELD_RADIUS - 2) { x = c + ((x - c) / fromCenter) * (FIELD_RADIUS - 2); y = c + ((y - c) / fromCenter) * (FIELD_RADIUS - 2); }
    cells.push({ kind: 'red', x, y, r, rot: Math.round(rand() * 360), variant: v });
  });
  whites.forEach((w) => cells.push(w));

  // platelets and clumps lie anywhere between the cells
  const anywhere = (margin: number) => { const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * (FIELD_RADIUS - margin); return { x: c + Math.cos(a) * d, y: c + Math.sin(a) * d }; };
  for (let i = 0; i < p.platelets; i++) {
    const pt = anywhere(6);
    const large = p.largePlatelets && i % 2 === 0;
    cells.push({ kind: 'platelet', x: pt.x, y: pt.y, r: large ? LARGE_PLATELET_RADIUS : PLATELET_RADIUS, rot: 0, variant: large ? 'large-platelet' : 'platelet' });
  }
  for (let i = 0; i < p.plateletClumps; i++) {
    const pt = anywhere(16);
    cells.push({ kind: 'clump', x: pt.x, y: pt.y, r: 9, rot: Math.round(rand() * 360), variant: 'clump' });
  }
  return cells.map((d) => ({ ...d, x: round(d.x, 1), y: round(d.y, 1), r: round(d.r, 2) }));
}

/* ───────────────────────────── the film: findings and words ───────────────────────────── */

export type FilmFindingId =
  | 'small-pale-cells' | 'large-cells' | 'sickle-cells' | 'spherocytes' | 'fragments' | 'target-cells' | 'polychromasia'
  | 'agglutination' | 'hypersegmented' | 'left-shift' | 'blasts' | 'platelet-clumps' | 'few-platelets';

export interface FilmFinding { id: FilmFindingId; label: string; meaning: string }

export const FILM_FINDINGS: FilmFinding[] = [
  { id: 'small-pale-cells', label: 'Small or pale red cells', meaning: 'Small red cells with a wide pale center (microcytic, hypochromic) mean too little hemoglobin is being made per cell: see [[find.microcytosis]]. Pencil cells often accompany [[cond.iron-deficiency-anemia|iron deficiency]].' },
  { id: 'large-cells', label: 'Large or oval red cells', meaning: 'Large red cells are [[find.macrocytosis|macrocytes]]. Oval macrocytes point to slowed DNA synthesis ([[cond.megaloblastic-anemia]]); round macrocytes are more typical of alcohol, liver disease or a high reticulocyte count.' },
  { id: 'sickle-cells', label: 'Sickle cells', meaning: 'Curved, pointed cells are red cells deformed by polymerised hemoglobin S: see [[cond.sickle-cell-disease]].' },
  { id: 'spherocytes', label: 'Spherocytes', meaning: 'Small, dense, round cells with no pale center have lost membrane. They are seen in immune hemolysis ([[cond.autoimmune-hemolytic-anemia]]) and in hereditary spherocytosis; the [[lab.direct-antiglobulin-test]] helps to tell these apart.' },
  { id: 'fragments', label: 'Red cell fragments (schistocytes)', meaning: 'Angular fragments are red cells cut inside the circulation, for example on fibrin strands in small vessels. With a low platelet count they suggest a thrombotic microangiopathy such as [[cond.thrombotic-thrombocytopenic-purpura]] or [[cond.disseminated-intravascular-coagulation]]: an urgent finding.' },
  { id: 'target-cells', label: 'Target cells', meaning: 'A dark spot inside the pale center. Target cells are seen in [[cond.thalassemia]] and other hemoglobin disorders, in liver disease, in iron deficiency and after loss of the spleen. They are not specific.' },
  { id: 'polychromasia', label: 'Polychromasia (blue-gray young red cells)', meaning: 'Larger, blue-gray red cells are young cells released early (reticulocytes on a routine stain). They show that the marrow is responding, as after bleeding or in hemolysis; the [[lab.reticulocyte-count]] measures it.' },
  { id: 'agglutination', label: 'Red cells stuck together in clumps', meaning: 'Irregular clumps of red cells (agglutination) are usually caused by an antibody that binds in the cold. The analyzer then miscounts: a falsely low red cell count, a falsely high MCV and an impossible MCHC ([[find.spurious-results]]).' },
  { id: 'hypersegmented', label: 'Hypersegmented neutrophils', meaning: 'Neutrophils with too many nuclear lobes (a common teaching rule: any with six, or several with five) support a megaloblastic cause: see [[phys.b12-and-folate-metabolism]].' },
  { id: 'left-shift', label: 'Band forms or toxic granulation (left shift)', meaning: 'Band forms are neutrophils released before the nucleus has segmented. Many bands, often with dark "toxic" granules, mean the marrow is pushing out neutrophils fast, most often for bacterial infection or severe inflammation: see [[find.leukocytosis]].' },
  { id: 'blasts', label: 'Blasts', meaning: 'Large immature cells with a big nucleus, a visible nucleolus and a thin rim of cytoplasm. Blasts do not normally circulate; seeing them calls for same-day specialist review: see [[cond.acute-leukemia]].' },
  { id: 'platelet-clumps', label: 'Platelet clumps', meaning: 'Platelets stuck together in the tube. The analyzer undercounts them, so a low printed count may be false ([[find.spurious-results]]).' },
  { id: 'few-platelets', label: 'Few platelets', meaning: 'Clearly fewer platelets than expected between the red cells confirms that a low printed count is real: see [[find.thrombocytopenia]].' },
];
export const FILM_FINDING_BY_ID: Record<FilmFindingId, FilmFinding> = FILM_FINDINGS.reduce((m, f) => { m[f.id] = f; return m; }, {} as Record<FilmFindingId, FilmFinding>);

/** The abnormal features that the drawing of this case shows */
export function filmFindings(c: Pick<CbcCase, 'cbc' | 'sex' | 'morphology'>): FilmFindingId[] {
  const p = filmParams(c);
  const has = (v: ShapeVariant) => p.shapes[v] >= SHAPE_PRESENT_MIN_FRACTION;
  const on: Record<FilmFindingId, boolean> = {
    'small-pale-cells': p.size === 'small' || p.hypochromic || has('pencil'),
    'large-cells': p.size === 'large' || has('oval'),
    'sickle-cells': has('sickle'),
    spherocytes: has('spherocyte'),
    fragments: has('fragment'),
    'target-cells': has('target'),
    polychromasia: has('polychromatic'),
    agglutination: p.agglutination,
    hypersegmented: p.hypersegmented,
    'left-shift': p.toxicGranulation || absoluteCount(c.cbc.wbc, c.cbc.differential.bands) > intervalFor('bands', c.sex).high,
    blasts: p.white.blasts > 0,
    'platelet-clumps': p.plateletClumps > 0,
    'few-platelets': p.plateletEstimate < intervalFor('platelets', c.sex).low,
  };
  return FILM_FINDINGS.map((f) => f.id).filter((id) => on[id]);
}

const WHITE_WORD: Record<WhiteCellKind, [string, string]> = {
  neutrophils: ['neutrophil', 'neutrophils'], bands: ['band form', 'band forms'], lymphocytes: ['lymphocyte', 'lymphocytes'],
  monocytes: ['monocyte', 'monocytes'], eosinophils: ['eosinophil', 'eosinophils'], basophils: ['basophil', 'basophils'], blasts: ['blast', 'blasts'],
};

/** The drawing in words: the text alternative of the film, one sentence per cell line */
export function filmDescription(c: Pick<CbcCase, 'cbc' | 'sex' | 'morphology'>): string[] {
  const p = filmParams(c);
  const size = p.size === 'small' ? 'smaller than the nucleus of a small lymphocyte' : p.size === 'large' ? 'larger than the nucleus of a small lymphocyte' : 'about the size of the nucleus of a small lymphocyte';
  const density = p.redCells < 60 ? 'Red cells are sparse' : p.redCells > 105 ? 'Red cells are crowded' : 'Red cells are present in ordinary numbers';
  const shapes = SHAPE_VARIANTS.filter((v) => p.shapes[v] >= SHAPE_PRESENT_MIN_FRACTION).map((v) => SHAPE_LABEL[v]);
  const red = [
    `${density}. Most are ${size}, with ${p.hypochromic ? 'a wide pale center (hypochromic)' : 'a pale center of about a third of the cell'}; size varies ${p.sizeVariation > 0.14 ? 'a lot' : 'little'} from cell to cell.`,
    p.agglutination ? 'The red cells are stuck together in irregular clumps (agglutination).' : '',
    shapes.length ? `Abnormal shapes: ${shapes.join('; ')}.` : 'No abnormal red cell shapes.',
  ].filter((t) => t).join(' ');
  const seen = WHITE_CELL_KINDS.filter((k) => p.white[k] > 0).map((k) => `${p.white[k]} ${WHITE_WORD[k][p.white[k] === 1 ? 0 : 1]}`);
  const white = `White cells drawn: ${seen.length ? seen.join(', ') : 'none'}.${p.hypersegmented ? ' The neutrophils have six nuclear lobes (hypersegmented).' : ''}${p.toxicGranulation ? ' The neutrophils contain dark toxic granules.' : ''}${p.white.blasts > 0 ? ' The blasts are large cells with a big nucleus, a nucleolus and little cytoplasm.' : ''}`;
  const count = p.platelets === 0 ? 'No single platelets are drawn' : p.platelets < 10 ? `Only ${p.platelets} single platelet${p.platelets === 1 ? ' is' : 's are'} drawn (few)` : `${p.platelets} single platelets are drawn (an adequate number)`;
  const platelets = `${count}${p.largePlatelets ? ', some of them large' : ''}.${p.plateletClumps > 0 ? ` There ${p.plateletClumps === 1 ? 'is 1 clump' : `are ${p.plateletClumps} clumps`} of platelets stuck together.` : ''}`;
  return [red, white, platelets];
}

/* ───────────────────────────── patterns ───────────────────────────── */

export interface Pattern {
  id: PatternId;
  title: string;
  /** one line shown under the title in the answer list */
  short: string;
  /** what the pattern means and what it does not */
  meaning: string;
  links: string[];
}

export const PATTERNS: Pattern[] = [
  {
    id: 'normal', title: 'No abnormal pattern', short: 'Every key value is inside its interval and the film is unremarkable.',
    meaning: 'Nothing in this count or film is outside the illustrative intervals. A normal count does not rule out illness: it answers only the questions a count can answer, and a value near a limit is read against the person\'s own earlier results ([[phys.reference-intervals]]).',
    links: ['panel.cbc', 'phys.reference-intervals'],
  },
  {
    id: 'microcytic-anemia', title: 'Microcytic anemia', short: 'Low hemoglobin with small red cells (low MCV).',
    meaning: 'Low hemoglobin with a low [[lab.mcv|MCV]]: too little hemoglobin is made per cell. The common causes are [[cond.iron-deficiency-anemia|iron deficiency]], a [[cond.thalassemia|thalassemia]] trait and some cases of [[cond.anemia-of-chronic-disease]]. The red cell count and [[lab.rdw|RDW]] give a pointer, and iron studies decide; iron deficiency in an adult always needs its cause found.',
    links: ['find.microcytosis', 'find.anemia', 'cond.iron-deficiency-anemia', 'cond.thalassemia', 'panel.iron-studies'],
  },
  {
    id: 'normocytic-anemia', title: 'Normocytic anemia', short: 'Low hemoglobin with red cells of normal size and no sign of destruction.',
    meaning: 'Low hemoglobin with a normal [[lab.mcv|MCV]] and an unremarkable film. The list is long: [[cond.anemia-of-chronic-disease|anemia of chronic disease]], kidney disease (too little erythropoietin, see [[phys.erythropoiesis]]), recent bleeding, early or mixed deficiencies and marrow disorders. The [[lab.reticulocyte-count]] separates a marrow that is not responding from one that is.',
    links: ['find.anemia', 'cond.anemia-of-chronic-disease', 'lab.reticulocyte-count', 'phys.erythropoiesis'],
  },
  {
    id: 'macrocytic-anemia', title: 'Macrocytic anemia', short: 'Low hemoglobin with large red cells (high MCV).',
    meaning: 'Low hemoglobin with a high [[lab.mcv|MCV]]. Oval macrocytes and hypersegmented neutrophils point to a megaloblastic cause, [[cond.megaloblastic-anemia|vitamin B12 or folate deficiency]]. Without them, think of alcohol, liver disease, an underactive thyroid, some drugs, a high reticulocyte count and marrow disorders.',
    links: ['find.macrocytosis', 'find.anemia', 'cond.megaloblastic-anemia', 'phys.b12-and-folate-metabolism'],
  },
  {
    id: 'hemolysis', title: 'Anemia with signs of red cell destruction (hemolysis)', short: 'Low hemoglobin with spherocytes, sickle cells or other damaged cells, and young red cells.',
    meaning: 'Low hemoglobin with damaged red cells on the film and polychromasia (the marrow is replacing cells fast). The count cannot prove hemolysis: a high [[lab.reticulocyte-count|reticulocyte count]], raised [[lab.ldh|LDH]] and indirect [[lab.bilirubin|bilirubin]] and a low [[lab.haptoglobin|haptoglobin]] support it ([[panel.hemolysis]]), and the cell shape points to the cause ([[phys.red-cell-lifecycle]]).',
    links: ['panel.hemolysis', 'cond.autoimmune-hemolytic-anemia', 'cond.sickle-cell-disease', 'cond.g6pd-deficiency', 'phys.red-cell-lifecycle'],
  },
  {
    id: 'microangiopathic', title: 'Fragmentation hemolysis with a low platelet count', short: 'Anemia, red cell fragments and few platelets together.',
    meaning: 'Red cell fragments with anemia and a low platelet count mean red cells are being cut and platelets used up in small vessels (a microangiopathic picture). The causes include [[cond.thrombotic-thrombocytopenic-purpura]], [[cond.disseminated-intravascular-coagulation]] and [[cond.hemolytic-uremic-syndrome]]. It is reported and escalated urgently ([[proc.critical-result-communication]]); clotting tests help to separate the causes.',
    links: ['cond.thrombotic-thrombocytopenic-purpura', 'cond.disseminated-intravascular-coagulation', 'cond.hemolytic-uremic-syndrome', 'panel.coagulation'],
  },
  {
    id: 'pancytopenia', title: 'Pancytopenia', short: 'Red cells, white cells and platelets are all low, with no blasts seen.',
    meaning: 'All three cell lines are low: see [[find.pancytopenia]]. Either the marrow is not producing ([[cond.aplastic-anemia]], infiltration, drugs, severe [[cond.megaloblastic-anemia|B12 or folate deficiency]]) or cells are being destroyed or pooled outside it. No blasts on the film does not exclude leukemia; the marrow usually has to be examined ([[proc.bone-marrow-biopsy]]). A low neutrophil count makes fever an emergency ([[find.neutropenia]]).',
    links: ['find.pancytopenia', 'cond.aplastic-anemia', 'find.neutropenia', 'proc.bone-marrow-biopsy'],
  },
  {
    id: 'isolated-thrombocytopenia', title: 'Isolated thrombocytopenia', short: 'A low platelet count confirmed on the film; hemoglobin and white cells normal.',
    meaning: 'Only the platelets are low, and the film confirms it (few platelets, no clumps, no fragments, no blasts): see [[find.thrombocytopenia]]. Causes include [[cond.immune-thrombocytopenia]], drugs (including [[cond.heparin-induced-thrombocytopenia|heparin]]), infections, liver disease and pregnancy. Bleeding risk is judged from the patient, not from the number alone.',
    links: ['find.thrombocytopenia', 'cond.immune-thrombocytopenia', 'find.petechiae-and-purpura'],
  },
  {
    id: 'leukocytosis-left-shift', title: 'Leukocytosis with a left shift', short: 'High white cell and neutrophil counts with many band forms; no blasts.',
    meaning: 'A high neutrophil count with band forms above their interval: the marrow is releasing neutrophils early ([[find.leukocytosis]]). Bacterial infection is the usual reason; severe inflammation, tissue injury and corticosteroids (which raise mature neutrophils more than bands) are others. The count does not locate or prove an infection: the patient does ([[proc.sepsis-screening]]).',
    links: ['find.leukocytosis', 'anat.leukocyte-lineages', 'cond.sepsis'],
  },
  {
    id: 'possible-acute-leukemia', title: 'Possible acute leukemia', short: 'Blasts on the film, usually with anemia and a low platelet count.',
    meaning: `Blasts in the blood, here at ${BLAST_PATTERN_MIN_PERCENT}% or more of the differential, with failing normal cell lines suggest [[cond.acute-leukemia]]. That is a pattern, not a diagnosis: specialists classify leukemia from the marrow, the cell markers ([[lab.flow-cytometry]]) and genetic tests. The film is escalated the same day ([[proc.critical-result-communication]]) because bleeding, infection, clotting failure and [[cond.tumor-lysis-syndrome]] can follow quickly.`,
    links: ['cond.acute-leukemia', 'lab.flow-cytometry', 'cond.tumor-lysis-syndrome', 'proc.bone-marrow-biopsy'],
  },
  {
    id: 'spurious-thrombocytopenia', title: 'Spurious low platelet count (platelet clumping)', short: 'The analyzer reports few platelets, but the film shows clumps and plenty of platelets.',
    meaning: 'The printed platelet count is low because platelets clumped in the tube and the analyzer could not count them ([[find.spurious-results]]). The person\'s real count is probably higher. The answer is a repeat count on a fresh sample handled as the laboratory advises, not treatment and not a search for a platelet disorder.',
    links: ['find.spurious-results', 'dev.blood-collection-tubes', 'lab.platelet-count'],
  },
  {
    id: 'spurious-red-cell-indices', title: 'Spurious red cell indices (red cell clumping)', short: 'An impossible MCHC with clumped red cells: the analyzer miscounted.',
    meaning: `An [[lab.mchc|MCHC]] above ${SPURIOUS_MCHC_G_DL} g/dL cannot be real, so at least one measured value is wrong ([[find.spurious-results]]). With clumped red cells on the film the red cell count is falsely low and the MCV falsely high; the hemoglobin is the value least affected. The indices are read only after the laboratory has repeated the count on a corrected sample. A cold antibody that clumps cells can also cause [[cond.autoimmune-hemolytic-anemia|hemolysis]], which is a separate question.`,
    links: ['find.spurious-results', 'lab.mchc', 'lab.direct-antiglobulin-test'],
  },
];
export const PATTERN_BY_ID: Record<PatternId, Pattern> = PATTERNS.reduce((m, p) => { m[p.id] = p; return m; }, {} as Record<PatternId, Pattern>);
export const PATTERN_IDS: PatternId[] = PATTERNS.map((p) => p.id);

/**
 * Name the pattern with ordered rules: sample problems first, then the most dangerous finding, then the cell lines.
 * 'unclassified' means an abnormal count that fits none of this trainer's patterns (for example an isolated high platelet count).
 */
export function classifyCase(c: Pick<CbcCase, 'cbc' | 'sex' | 'morphology'>): PatternId | 'unclassified' {
  const f = flagsOf(c);
  const m = c.morphology;
  const has = (v: ShapeVariant) => (m.shapes?.[v] ?? 0) >= SHAPE_PRESENT_MIN_FRACTION;
  const anemia = f.hb === 'low';
  if ((m.plateletClumps ?? 0) > 0 && f.platelets === 'low') return 'spurious-thrombocytopenia';
  if (m.agglutination || deriveIndices(c.cbc).mchc > SPURIOUS_MCHC_G_DL) return 'spurious-red-cell-indices';
  if (c.cbc.differential.blasts >= BLAST_PATTERN_MIN_PERCENT) return 'possible-acute-leukemia';
  if (anemia && has('fragment') && f.platelets === 'low') return 'microangiopathic';
  if (anemia && (has('sickle') || has('spherocyte') || has('fragment'))) return 'hemolysis';
  if (anemia && f.platelets === 'low' && (f.wbc === 'low' || f.neutrophils === 'low')) return 'pancytopenia';
  if (anemia) return f.mcv === 'low' ? 'microcytic-anemia' : f.mcv === 'high' ? 'macrocytic-anemia' : 'normocytic-anemia';
  if (f.wbc === 'high' && f.neutrophils === 'high' && f.bands === 'high') return 'leukocytosis-left-shift';
  if (f.platelets === 'low' && f.wbc === 'normal') return 'isolated-thrombocytopenia';
  if (f.hb === 'normal' && f.mcv === 'normal' && f.wbc === 'normal' && f.platelets === 'normal' && c.cbc.differential.blasts === 0) return 'normal';
  return 'unclassified';
}

/** How many of the three cell lines are low (red cells by hemoglobin, white cells by total or neutrophils, platelets) */
export function linesLow(c: Pick<CbcCase, 'cbc' | 'sex'>): number {
  const f = flagsOf(c);
  return (f.hb === 'low' ? 1 : 0) + (f.wbc === 'low' || f.neutrophils === 'low' ? 1 : 0) + (f.platelets === 'low' ? 1 : 0);
}

/* ───────────────────────────── next tests ───────────────────────────── */

/** The tests offered, all from the Lab Explorer list, with the wording used on the answer list */
export const TEST_LABEL: Record<string, string> = {
  'lab.ferritin': 'Ferritin',
  'panel.iron-studies': 'Iron studies',
  'lab.reticulocyte-count': 'Reticulocyte count',
  'lab.vitamin-b12': 'Vitamin B12',
  'lab.folate': 'Folate',
  'lab.direct-antiglobulin-test': 'Direct antiglobulin test',
  'panel.hemolysis': 'Hemolysis work-up (LDH, haptoglobin, bilirubin)',
  'panel.coagulation': 'Coagulation screen',
  'lab.flow-cytometry': 'Flow cytometry',
  'lab.blood-culture': 'Blood cultures',
  'lab.lactate': 'Lactate',
  'lab.crp': 'C-reactive protein',
  'lab.type-and-screen': 'Type and screen',
  'lab.creatinine': 'Creatinine',
  'lab.tsh': 'Thyroid-stimulating hormone',
  'lab.d-dimer': 'D-dimer',
  'lab.troponin': 'Cardiac troponin',
  'lab.platelet-count': 'Repeat platelet count on a fresh sample',
  'panel.cbc': 'Repeat blood count after the laboratory corrects the sample',
  'lab.antigen-antibody-tests': 'Infection serology (antigen and antibody tests)',
  'panel.bmp': 'Basic metabolic panel',
  'panel.liver': 'Liver panel',
  'lab.hba1c': 'Hemoglobin A1c',
  'lab.lipase': 'Lipase',
};

/* ───────────────────────────── the cases (all invented) ───────────────────────────── */

const diff = (neutrophils: number, bands: number, lymphocytes: number, monocytes: number, eosinophils: number, basophils: number, blasts = 0): Differential =>
  ({ neutrophils, bands, lymphocytes, monocytes, eosinophils, basophils, blasts });
const NOT_FIRST = 'Not a first step here: it does not answer a question this count raises.';

export const CBC_CASES: CbcCase[] = [
  {
    id: 'iron-deficiency', sex: 'female', age: 34,
    history: 'A 34-year-old woman has been tired for months and gets breathless on stairs. Her periods are heavy. She looks pale.',
    cbc: { hb: 8.6, rbc: 4.3, mcv: 68, rdw: 18.5, wbc: 6.8, platelets: 465, differential: diff(60, 1, 29, 7, 2.5, 0.5) },
    morphology: { shapes: { pencil: 0.08 } },
    pattern: 'microcytic-anemia',
    trap: { pattern: 'normocytic-anemia', why: 'The [[lab.mcv|MCV]] of 68 fL is well below the interval, so the cells are small, not normal-sized. Size is the first branch point in any [[find.anemia|anemia]].' },
    nextTests: [
      { id: 'lab.ferritin', why: 'A low [[lab.ferritin|ferritin]] confirms empty iron stores. Ferritin also rises with inflammation, so a normal value does not always exclude deficiency.' },
      { id: 'panel.iron-studies', why: '[[panel.iron-studies|Iron studies]] ([[lab.transferrin-saturation|transferrin saturation]], [[lab.tibc|binding capacity]]) help when ferritin is hard to read.' },
      { id: 'lab.crp', why: 'A marker of inflammation such as [[lab.crp|CRP]] helps to read the ferritin.' },
    ],
    lowValueTests: [
      { id: 'lab.direct-antiglobulin-test', why: 'Nothing here suggests immune hemolysis: no spherocytes and no polychromasia.' },
      { id: 'lab.flow-cytometry', why: 'There are no abnormal white cells to characterise.' },
      { id: 'lab.d-dimer', why: NOT_FIRST },
    ],
    takeaway: 'Small pale cells, a high [[lab.rdw|RDW]] and a mildly raised platelet count fit [[cond.iron-deficiency-anemia|iron deficiency]], which iron studies confirm. The more important question is why the iron was lost ([[phys.iron-metabolism]]).',
    links: ['cond.iron-deficiency-anemia', 'phys.iron-metabolism', 'find.microcytosis', 'drug.iron-therapy'],
  },
  {
    id: 'thalassemia-trait', sex: 'male', age: 28,
    history: 'A 28-year-old man feels well. This count was taken at a routine employment check. His father was once told he had "small blood cells".',
    cbc: { hb: 12.4, rbc: 6.1, mcv: 63, rdw: 13.8, wbc: 7.2, platelets: 260, differential: diff(58, 1, 32, 6.5, 2, 0.5) },
    morphology: { shapes: { target: 0.2 } },
    pattern: 'microcytic-anemia',
    trap: { pattern: 'normal', why: 'He feels well and the hemoglobin is only just low, but an [[lab.mcv|MCV]] of 63 fL is far outside the interval. A very low MCV with a mild anemia is itself the clue.' },
    nextTests: [
      { id: 'lab.ferritin', why: 'Iron deficiency is the commonest cause of small cells and must be excluded first; it can also coexist with a thalassemia trait.' },
      { id: 'panel.iron-studies', why: 'Normal [[panel.iron-studies|iron studies]] with this picture make a hemoglobin disorder more likely. Hemoglobin analysis, the test that then follows, is not in the Lab Explorer list.' },
    ],
    lowValueTests: [
      { id: 'lab.vitamin-b12', why: 'B12 deficiency makes red cells large, not small.' },
      { id: 'lab.flow-cytometry', why: 'There are no abnormal white cells to characterise.' },
      { id: 'lab.troponin', why: NOT_FIRST },
    ],
    takeaway: `A very low MCV with a HIGH red cell count, a normal [[lab.rdw|RDW]] and target cells suggests a [[cond.thalassemia|thalassemia]] trait rather than iron deficiency. The Mentzer index (MCV ÷ red cell count, below ${MENTZER_CUTOFF} here) is only a rough pointer; iron studies and hemoglobin analysis decide.`,
    links: ['cond.thalassemia', 'anat.hemoglobin-molecule', 'find.microcytosis'],
  },
  {
    id: 'b12-deficiency', sex: 'female', age: 71,
    history: 'A 71-year-old woman has numb, tingling feet, a sore smooth tongue and increasing tiredness. Her skin has a faint lemon-yellow tint.',
    cbc: { hb: 8.9, rbc: 2.25, mcv: 118, rdw: 17, wbc: 4.2, platelets: 155, differential: diff(55, 0, 35, 8, 2, 0) },
    morphology: { shapes: { oval: 0.35 }, hypersegmented: true },
    pattern: 'macrocytic-anemia',
    trap: { pattern: 'pancytopenia', why: 'The white cell and platelet counts are at the bottom of their intervals but not below them. Severe [[cond.megaloblastic-anemia|megaloblastic anemia]] can lower all three lines; here only the red cells are low.' },
    nextTests: [
      { id: 'lab.vitamin-b12', why: 'Oval macrocytes and hypersegmented neutrophils point to a megaloblastic cause; [[lab.vitamin-b12|B12]] is measured before any replacement is given.' },
      { id: 'lab.folate', why: '[[lab.folate|Folate]] deficiency gives the same blood picture and is measured with B12.' },
      { id: 'lab.reticulocyte-count', why: 'A low [[lab.reticulocyte-count|reticulocyte count]] shows the marrow is failing to produce, rather than responding to blood loss or hemolysis.' },
    ],
    lowValueTests: [
      { id: 'lab.ferritin', why: 'Iron deficiency makes cells small. (It can coexist, and is looked for if the MCV falls to normal on treatment.)' },
      { id: 'lab.blood-culture', why: 'Nothing suggests bloodstream infection.' },
      { id: 'lab.d-dimer', why: NOT_FIRST },
    ],
    takeaway: 'Large oval red cells with hypersegmented neutrophils are a megaloblastic picture: see [[cond.megaloblastic-anemia]]. Nerve symptoms point to B12 rather than folate, and they matter because nerve damage can become permanent ([[phys.b12-and-folate-metabolism]]).',
    links: ['cond.megaloblastic-anemia', 'phys.b12-and-folate-metabolism', 'find.macrocytosis'],
  },
  {
    id: 'immune-hemolysis', sex: 'female', age: 52,
    history: 'A 52-year-old woman has become tired and breathless over a week. Her eyes are yellow and her urine is dark. The tip of the spleen can be felt.',
    cbc: { hb: 7.8, rbc: 2.23, mcv: 96, rdw: 19, wbc: 9.8, platelets: 310, differential: diff(64, 2, 25, 7, 1.5, 0.5) },
    morphology: { shapes: { spherocyte: 0.3, polychromatic: 0.15 } },
    pattern: 'hemolysis',
    trap: { pattern: 'normocytic-anemia', why: 'The MCV is normal, but the film adds more than the number does: spherocytes and polychromasia show red cells being destroyed and replaced. The more specific pattern is the answer.' },
    nextTests: [
      { id: 'lab.reticulocyte-count', why: 'A high [[lab.reticulocyte-count|reticulocyte count]] confirms that the marrow is responding.' },
      { id: 'panel.hemolysis', why: 'Raised [[lab.ldh|LDH]] and indirect [[lab.bilirubin|bilirubin]] with a low [[lab.haptoglobin|haptoglobin]] support red cell destruction.' },
      { id: 'lab.direct-antiglobulin-test', why: 'A positive [[lab.direct-antiglobulin-test]] shows antibody or complement on the red cells: an immune cause.' },
      { id: 'lab.type-and-screen', why: 'Transfusion may be needed, and antibodies can make compatible blood slow to find: the [[lab.type-and-screen|sample]] goes early.' },
    ],
    lowValueTests: [
      { id: 'lab.ferritin', why: 'The cells are not small or pale.' },
      { id: 'lab.flow-cytometry', why: 'There are no abnormal white cells to characterise.' },
      { id: 'lab.lipase', why: NOT_FIRST },
    ],
    takeaway: 'Spherocytes with polychromasia, jaundice and a slightly high MCHC suggest hemolysis; the [[lab.direct-antiglobulin-test]] separates [[cond.autoimmune-hemolytic-anemia|immune hemolysis]] from inherited spherocytosis. The MCV is normal partly because large young cells balance small spherocytes.',
    links: ['cond.autoimmune-hemolytic-anemia', 'panel.hemolysis', 'phys.red-cell-lifecycle', 'find.jaundice'],
  },
  {
    id: 'sickle-cell', sex: 'male', age: 19,
    history: 'A 19-year-old man with known sickle cell disease has had severe pain in both thighs and his lower back since last night. He has no fever and no chest symptoms.',
    cbc: { hb: 7.4, rbc: 2.47, mcv: 88, rdw: 21, wbc: 13.5, platelets: 480, differential: diff(68, 2, 22, 6, 1.5, 0.5) },
    morphology: { shapes: { sickle: 0.15, target: 0.1, polychromatic: 0.12 } },
    pattern: 'hemolysis',
    trap: { pattern: 'leukocytosis-left-shift', why: 'The white cell count is high, but band forms are inside their interval, so there is no left shift. White cell and platelet counts are often raised at baseline in [[cond.sickle-cell-disease]]; they do not prove infection.' },
    nextTests: [
      { id: 'lab.reticulocyte-count', why: 'The [[lab.reticulocyte-count|reticulocyte count]] shows whether the marrow is keeping up. A LOW count with a falling hemoglobin is an alarm (an aplastic crisis).' },
      { id: 'panel.hemolysis', why: 'Markers of hemolysis are compared with his usual values.' },
      { id: 'lab.type-and-screen', why: 'He may need transfusion, and people transfused often can have red cell antibodies: the [[lab.type-and-screen|sample]] goes early.' },
    ],
    lowValueTests: [
      { id: 'lab.flow-cytometry', why: 'The white cells are mature and normal in type.' },
      { id: 'lab.vitamin-b12', why: 'The cells are not large.' },
      { id: 'lab.tsh', why: NOT_FIRST },
    ],
    takeaway: 'Sickle cells, target cells and polychromasia show a chronic hemolytic anemia. Results are compared with the person\'s own baseline, and the count never replaces watching for [[cond.acute-chest-syndrome]] and treating pain promptly.',
    links: ['cond.sickle-cell-disease', 'cond.acute-chest-syndrome', 'anat.hemoglobin-molecule', 'drug.hydroxyurea'],
  },
  {
    id: 'microangiopathy', sex: 'female', age: 41,
    history: 'A 41-year-old woman is brought in confused, with a fever, new bruises and a headache. She was well a week ago and takes no medicines.',
    cbc: { hb: 8.1, rbc: 2.63, mcv: 92, rdw: 18, wbc: 10.2, platelets: 14, differential: diff(70, 2, 20, 7, 1, 0) },
    morphology: { shapes: { fragment: 0.12, polychromatic: 0.1 } },
    pattern: 'microangiopathic',
    trap: { pattern: 'isolated-thrombocytopenia', why: 'The low platelet count is not isolated: there is anemia, and the film shows red cell fragments. Fragments change the whole meaning of a low platelet count.' },
    nextTests: [
      { id: 'panel.coagulation', why: 'A near-normal [[panel.coagulation|coagulation screen]] favours [[cond.thrombotic-thrombocytopenic-purpura|TTP]]; prolonged clotting times and a low fibrinogen favour [[cond.disseminated-intravascular-coagulation|DIC]].' },
      { id: 'panel.hemolysis', why: 'A very high [[lab.ldh|LDH]] and low [[lab.haptoglobin|haptoglobin]] confirm red cell destruction.' },
      { id: 'lab.creatinine', why: 'The kidneys are often affected in a thrombotic microangiopathy: see [[lab.creatinine]].' },
      { id: 'lab.direct-antiglobulin-test', why: 'A negative [[lab.direct-antiglobulin-test]] shows the hemolysis is mechanical, not immune.' },
    ],
    lowValueTests: [
      { id: 'lab.ferritin', why: 'The cells are not small or pale.' },
      { id: 'lab.vitamin-b12', why: 'The cells are not large.' },
      { id: 'lab.hba1c', why: NOT_FIRST },
    ],
    takeaway: 'Anemia, fragments and a very low platelet count with confusion is treated as possible [[cond.thrombotic-thrombocytopenic-purpura]] until shown otherwise: senior help is called at once, and treatment ([[proc.therapeutic-plasma-exchange]]) is not delayed for the confirming enzyme test, which is not in the Lab Explorer list.',
    links: ['cond.thrombotic-thrombocytopenic-purpura', 'cond.disseminated-intravascular-coagulation', 'proc.therapeutic-plasma-exchange', 'proc.critical-result-communication'],
  },
  {
    id: 'marrow-failure', sex: 'male', age: 58,
    history: 'A 58-year-old man has had three chest infections in two months, bruises easily and is tired. He has no enlarged glands and the spleen cannot be felt.',
    cbc: { hb: 7.2, rbc: 2.19, mcv: 98, rdw: 14, wbc: 1.8, platelets: 22, differential: diff(28, 0, 64, 6, 2, 0) },
    morphology: {},
    pattern: 'pancytopenia',
    trap: { pattern: 'possible-acute-leukemia', why: 'Leukemia is on the list, but no blasts are drawn on this film, so the pattern to name is [[find.pancytopenia|pancytopenia]]. The marrow still has to be examined, because leukemia can present without blasts in the blood.' },
    nextTests: [
      { id: 'lab.reticulocyte-count', why: 'A low [[lab.reticulocyte-count|reticulocyte count]] points to a marrow that is not producing.' },
      { id: 'lab.vitamin-b12', why: 'Severe B12 deficiency is a treatable cause of pancytopenia.' },
      { id: 'lab.folate', why: 'Measured with B12 for the same reason.' },
      { id: 'panel.liver', why: 'Liver disease with a large spleen, and hepatitis before marrow failure, are both looked for: see [[panel.liver]].' },
      { id: 'lab.antigen-antibody-tests', why: 'Several viral infections suppress the marrow: see [[lab.antigen-antibody-tests]].' },
    ],
    lowValueTests: [
      { id: 'lab.d-dimer', why: NOT_FIRST },
      { id: 'lab.troponin', why: NOT_FIRST },
      { id: 'lab.hba1c', why: NOT_FIRST },
    ],
    takeaway: 'Lymphocytes are 64% of the white cells but their absolute number is normal: the neutrophils (0.50 ×10⁹/L) are what is missing. Always read the differential as absolute counts. Fever with a neutrophil count this low is an emergency ([[find.neutropenia]]), and the marrow needs examining ([[proc.bone-marrow-biopsy]]).',
    links: ['find.pancytopenia', 'cond.aplastic-anemia', 'find.neutropenia', 'proc.bone-marrow-biopsy'],
  },
  {
    id: 'immune-thrombocytopenia', sex: 'female', age: 29,
    history: 'A 29-year-old woman noticed pinpoint red spots on her shins and bruises on her arms over three days. She is otherwise well, takes no medicines and is not pregnant.',
    cbc: { hb: 13.4, rbc: 4.5, mcv: 89, rdw: 12.8, wbc: 7.1, platelets: 9, differential: diff(60, 1, 30, 6.5, 2, 0.5) },
    morphology: { largePlatelets: true },
    pattern: 'isolated-thrombocytopenia',
    trap: { pattern: 'spurious-thrombocytopenia', why: 'Always ask whether a low platelet count is real, but here the film shows very few platelets and no clumps, and she has [[find.petechiae-and-purpura|petechiae]]. The count is real.' },
    nextTests: [
      { id: 'panel.coagulation', why: 'A normal [[panel.coagulation|coagulation screen]] helps to exclude a consumptive process.' },
      { id: 'lab.antigen-antibody-tests', why: 'Some chronic viral infections cause immune thrombocytopenia and are tested for: see [[lab.antigen-antibody-tests]].' },
    ],
    lowValueTests: [
      { id: 'lab.ferritin', why: 'The hemoglobin and red cell indices are normal.' },
      { id: 'lab.flow-cytometry', why: 'The film shows no abnormal white cells; this is not a routine first test for an isolated low platelet count.' },
      { id: 'lab.d-dimer', why: NOT_FIRST },
      { id: 'lab.troponin', why: NOT_FIRST },
    ],
    takeaway: 'A low platelet count with normal red and white cells and a film showing only few, large platelets fits [[cond.immune-thrombocytopenia]], which is a diagnosis made by excluding other causes. The film is the key step: it rules out clumps, fragments and blasts.',
    links: ['cond.immune-thrombocytopenia', 'find.thrombocytopenia', 'find.petechiae-and-purpura', 'anat.platelets'],
  },
  {
    id: 'platelet-clumping', sex: 'male', age: 47,
    history: 'A 47-year-old man has a count taken before a planned hernia repair. He has never bled abnormally, has no bruises and takes no medicines. The draw was slow and difficult.',
    cbc: { hb: 14.8, rbc: 4.9, mcv: 90, rdw: 13, wbc: 6.4, platelets: 58, differential: diff(59, 1, 31, 6.5, 2, 0.5) },
    morphology: { plateletClumps: 5, truePlatelets: 240 },
    pattern: 'spurious-thrombocytopenia',
    trap: { pattern: 'isolated-thrombocytopenia', why: 'The printed number is low, but the film shows clumps and plenty of single platelets. A person with no bleeding and a clumped film probably has a normal count: check the sample before labelling the patient.' },
    nextTests: [
      { id: 'lab.platelet-count', why: 'The [[lab.platelet-count|count]] is repeated on a fresh, cleanly drawn sample, often in a different anticoagulant as the laboratory advises.' },
    ],
    lowValueTests: [
      { id: 'panel.coagulation', why: 'Nothing suggests a clotting disorder; the first question is whether the count is real.' },
      { id: 'lab.flow-cytometry', why: 'There are no abnormal cells to characterise.' },
      { id: 'lab.antigen-antibody-tests', why: 'Looking for causes of a low platelet count comes after showing that the count is truly low.' },
      { id: 'lab.type-and-screen', why: 'No transfusion is in question.' },
    ],
    takeaway: 'An unexpected low platelet count in a well person is checked on the film before anything else. Platelet clumping in the tube is a classic [[find.spurious-results|spurious result]]; acting on it could cancel surgery or lead to needless treatment.',
    links: ['find.spurious-results', 'dev.blood-collection-tubes', 'proc.venipuncture', 'proc.order-of-draw'],
  },
  {
    id: 'bacterial-infection', sex: 'male', age: 66,
    history: 'A 66-year-old man has had a fever, shaking chills and a cough with rusty sputum for two days. He is breathing fast and looks unwell.',
    cbc: { hb: 13.9, rbc: 4.6, mcv: 90, rdw: 13.2, wbc: 19.6, platelets: 380, differential: diff(72, 14, 8, 5, 0.5, 0.5) },
    morphology: { toxicGranulation: true },
    pattern: 'leukocytosis-left-shift',
    trap: { pattern: 'possible-acute-leukemia', why: 'A high white cell count is not leukemia by itself. These cells are mature neutrophils and band forms, there are no blasts, and the hemoglobin and platelets are normal.' },
    nextTests: [
      { id: 'lab.blood-culture', why: '[[lab.blood-culture|Blood cultures]] are taken before antibiotics when that causes no delay.' },
      { id: 'lab.lactate', why: '[[lab.lactate|Lactate]] is part of looking for [[cond.sepsis]] in an unwell patient with infection.' },
      { id: 'lab.crp', why: 'A baseline inflammatory marker helps to follow the response.' },
      { id: 'panel.bmp', why: 'Kidney function and electrolytes show organ effects and guide treatment: see [[panel.bmp]].' },
    ],
    lowValueTests: [
      { id: 'lab.flow-cytometry', why: 'The white cells are mature; there are no blasts or abnormal lymphocytes to characterise.' },
      { id: 'lab.ferritin', why: 'The hemoglobin is normal, and ferritin rises with inflammation anyway.' },
      { id: 'lab.direct-antiglobulin-test', why: 'Nothing suggests hemolysis.' },
    ],
    takeaway: 'Lymphocytes are only 8% here, yet their absolute count is normal: the percentage fell because neutrophils rose. A neutrophil leukocytosis with band forms and toxic granulation supports bacterial infection, but the patient, not the count, decides how urgent it is ([[proc.sepsis-screening]]).',
    links: ['find.leukocytosis', 'cond.sepsis', 'proc.sepsis-screening', 'anat.leukocyte-lineages'],
  },
  {
    id: 'acute-leukemia', sex: 'female', age: 24,
    history: 'A 24-year-old woman has had two weeks of tiredness, bleeding gums, bruises on her legs and a fever since yesterday.',
    cbc: { hb: 7.9, rbc: 2.51, mcv: 94, rdw: 15, wbc: 48, platelets: 18, differential: diff(3, 0, 6, 1, 0, 0, 90) },
    morphology: {},
    pattern: 'possible-acute-leukemia',
    trap: { pattern: 'leukocytosis-left-shift', why: 'The white cell count is high, but 90% of the cells are blasts, not neutrophils or bands. The neutrophil count is actually LOW (1.44 ×10⁹/L), with anemia and few platelets: normal cell production is failing.' },
    nextTests: [
      { id: 'panel.coagulation', why: 'Some acute leukemias cause [[cond.disseminated-intravascular-coagulation|DIC]] with dangerous bleeding; the [[panel.coagulation|clotting screen]] is urgent.' },
      { id: 'lab.flow-cytometry', why: '[[lab.flow-cytometry|Flow cytometry]] identifies what kind of blasts these are.' },
      { id: 'panel.bmp', why: 'Potassium and kidney function are watched for [[cond.tumor-lysis-syndrome]]: see [[panel.bmp]].' },
      { id: 'lab.type-and-screen', why: 'Red cells and platelets are likely to be needed.' },
      { id: 'lab.blood-culture', why: 'Fever with a low neutrophil count is treated as infection until shown otherwise.' },
    ],
    lowValueTests: [
      { id: 'lab.ferritin', why: 'Iron deficiency does not explain blasts or a low platelet count.' },
      { id: 'lab.vitamin-b12', why: 'The cells are not large, and B12 deficiency does not put blasts in the blood.' },
      { id: 'lab.tsh', why: NOT_FIRST },
    ],
    takeaway: 'Blasts on a film with anemia, a low neutrophil count and few platelets suggest [[cond.acute-leukemia]] and need same-day specialist review ([[proc.critical-result-communication]]). The total white cell count hides a shortage of working neutrophils.',
    links: ['cond.acute-leukemia', 'cond.tumor-lysis-syndrome', 'proc.bone-marrow-biopsy', 'proc.critical-result-communication'],
  },
  {
    id: 'kidney-disease', sex: 'male', age: 63,
    history: 'A 63-year-old man with long-standing chronic kidney disease and diabetes is more tired than a year ago. He has no bleeding, and his weight is steady.',
    cbc: { hb: 10.1, rbc: 3.67, mcv: 82, rdw: 13.5, wbc: 7.5, platelets: 290, differential: diff(62, 1, 28, 6.5, 2, 0.5) },
    morphology: {},
    pattern: 'normocytic-anemia',
    trap: { pattern: 'microcytic-anemia', why: 'An MCV of 82 fL is near the lower limit but inside the 80–100 interval, so the cells are normal in size. (A value drifting down over time would still be worth following.)' },
    nextTests: [
      { id: 'lab.reticulocyte-count', why: 'A low [[lab.reticulocyte-count|reticulocyte count]] fits under-production.' },
      { id: 'lab.ferritin', why: 'Iron deficiency is common in kidney disease and is corrected before other treatment is considered.' },
      { id: 'panel.iron-studies', why: 'Ferritin is hard to read with inflammation; [[lab.transferrin-saturation|transferrin saturation]] helps.' },
      { id: 'lab.creatinine', why: 'Kidney function is compared with earlier values: see [[lab.creatinine]] and [[lab.egfr]].' },
      { id: 'lab.vitamin-b12', why: 'A mixed deficiency can leave the average cell size normal.' },
    ],
    lowValueTests: [
      { id: 'lab.flow-cytometry', why: 'The white cells and film are unremarkable.' },
      { id: 'lab.direct-antiglobulin-test', why: 'Nothing suggests hemolysis: no spherocytes and no polychromasia.' },
      { id: 'lab.d-dimer', why: NOT_FIRST },
    ],
    takeaway: 'A mild anemia with normal-sized cells and an unremarkable film has many causes. In [[cond.chronic-kidney-disease]] the kidneys make too little erythropoietin ([[phys.erythropoiesis]]), but that explanation is accepted only after iron deficiency, blood loss and other causes have been looked for.',
    links: ['cond.anemia-of-chronic-disease', 'cond.chronic-kidney-disease', 'phys.erythropoiesis', 'drug.erythropoiesis-stimulating-agents'],
  },
  {
    id: 'cold-agglutinin', sex: 'female', age: 68,
    history: 'A 68-year-old woman has a routine count on a winter morning. The sample waited in a cold collection box for some hours. Her fingertips turn blue in the cold; she is otherwise well.',
    cbc: { hb: 12.6, rbc: 2.4, mcv: 112, rdw: 16, wbc: 6.9, platelets: 265, differential: diff(60, 1, 30, 6.5, 2, 0.5) },
    morphology: { agglutination: true, trueMcv: 92 },
    pattern: 'spurious-red-cell-indices',
    trap: { pattern: 'macrocytic-anemia', why: 'A low red cell count with a high MCV looks macrocytic, but the hemoglobin is normal and an MCHC near 47 g/dL is impossible. The film shows clumped red cells of ordinary size: the analyzer miscounted.' },
    nextTests: [
      { id: 'panel.cbc', why: 'The laboratory repeats the [[panel.cbc|count]] after warming the sample; only those indices are interpreted.' },
      { id: 'lab.direct-antiglobulin-test', why: 'A [[lab.direct-antiglobulin-test]] helps to show an antibody (here usually with complement) on the red cells.' },
      { id: 'panel.hemolysis', why: 'A cold antibody can also destroy red cells, so hemolysis is looked for.' },
    ],
    lowValueTests: [
      { id: 'lab.vitamin-b12', why: 'The high MCV is an artifact; the cells on the film are of ordinary size.' },
      { id: 'lab.folate', why: 'As for B12: there is no real macrocytosis to explain yet.' },
      { id: 'lab.tsh', why: NOT_FIRST },
    ],
    takeaway: 'Check that the numbers are possible before interpreting them. A hematocrit far below three times the hemoglobin with a very high MCHC points to a measurement problem, here red cells clumped by a cold antibody ([[find.spurious-results]]).',
    links: ['find.spurious-results', 'cond.autoimmune-hemolytic-anemia', 'lab.mchc'],
  },
  {
    id: 'normal-count', sex: 'female', age: 37,
    history: 'A 37-year-old woman has a count taken at a routine health check. She feels well, exercises regularly and takes no medicines.',
    cbc: { hb: 13.6, rbc: 4.5, mcv: 90, rdw: 12.9, wbc: 6.2, platelets: 162, differential: diff(58, 1, 32, 6.5, 2, 0.5) },
    morphology: {},
    pattern: 'normal',
    trap: { pattern: 'isolated-thrombocytopenia', why: 'A platelet count of 162 is near the lower limit but inside the interval, and the film shows platelets in adequate numbers. A result near a limit is compared with earlier counts, not labelled abnormal.' },
    nextTests: [],
    lowValueTests: [
      { id: 'lab.ferritin', why: 'Nothing in this count asks for it. (Iron stores can be low with a normal count, but that is a question from the history, not from these results.)' },
      { id: 'lab.vitamin-b12', why: 'Nothing in this count asks for it.' },
      { id: 'panel.coagulation', why: 'Nothing in this count or history asks for it.' },
      { id: 'lab.flow-cytometry', why: 'There are no abnormal cells to characterise.' },
    ],
    takeaway: 'Recognising a normal count matters as much as recognising an abnormal one. Every extra test in a well person raises the chance of a false alarm ([[phys.sensitivity-and-specificity]], [[phys.reference-intervals]]).',
    links: ['phys.reference-intervals', 'phys.sensitivity-and-specificity', 'anat.blood-composition'],
  },
];
export const CASE_BY_ID: Record<string, CbcCase> = CBC_CASES.reduce((m, c) => { m[c.id] = c; return m; }, {} as Record<string, CbcCase>);

/* ───────────────────────────── the stepwise reading ───────────────────────────── */

export interface ReadingStep { title: string; text: string }

const valueText = (r: CbcRow): string => `${r.text} ${r.unit}`;
const flagWord = (f: Flag): string => (f === 'normal' ? 'inside' : f === 'low' ? 'below' : 'above');

/** The method this trainer teaches, applied to one case: the same seven steps in the same order every time */
export function readingSteps(c: CbcCase): ReadingStep[] {
  const rows = cbcRows(c);
  const by = rows.reduce((m, r) => { m[r.id] = r; return m; }, {} as Record<AnalyteId, CbcRow>);
  const spurious = spuriousFlags(c);
  const findings = filmFindings(c);
  const p = filmParams(c);
  const steps: ReadingStep[] = [];

  steps.push({
    title: '1. Check the sample before the numbers',
    text: spurious.length
      ? spurious.map((s) => s.text).join(' ')
      : 'Nothing here suggests a sample problem: the MCHC is physically possible and no clumps are drawn. On a real report also check the patient\'s identity, the time of the sample and whether it was drawn near a drip, clotted or delayed ([[find.spurious-results]], [[proc.order-of-draw]]).',
  });

  steps.push({
    title: '2. Hemoglobin: is there anemia?',
    text: `[[lab.hemoglobin|Hemoglobin]] is ${valueText(by.hb)}, ${flagWord(by.hb.flag)} the interval of ${by.hb.interval} used here for an adult ${c.sex}. ${by.hb.flag === 'low' ? 'That is [[find.anemia|anemia]]: go on to cell size.' : by.hb.flag === 'high' ? 'A high value raises the question of [[find.erythrocytosis]] or a concentrated sample.' : 'There is no anemia.'}`,
  });

  const micro = by.mcv.flag === 'low';
  steps.push({
    title: '3. Red cell size, spread and color',
    text: `[[lab.mcv|MCV]] is ${valueText(by.mcv)} (${flagWord(by.mcv.flag)} the interval): the cells are reported as ${micro ? 'small (microcytic)' : by.mcv.flag === 'high' ? 'large (macrocytic)' : 'normal in size (normocytic)'}. [[lab.rdw|RDW]] is ${by.rdw.text}% (${by.rdw.flag === 'high' ? 'high: cell sizes are mixed' : 'not raised: the cells are uniform'}). [[lab.mch|MCH]] is ${valueText(by.mch)} and [[lab.mchc|MCHC]] ${valueText(by.mchc)}${by.mchc.flag === 'low' || by.mch.flag === 'low' ? ': the cells carry little hemoglobin (hypochromic)' : by.mchc.value > SPURIOUS_MCHC_G_DL ? ': not a possible value, so the indices cannot be trusted' : ''}.${micro ? ` The red cell count is ${valueText(by.rbc)}, giving a Mentzer index (MCV ÷ red cell count) of ${mentzerIndex(c.cbc).toFixed(1)}: ${mentzerIndex(c.cbc) < MENTZER_CUTOFF ? `below ${MENTZER_CUTOFF}, a rough pointer towards a thalassemia trait` : `above ${MENTZER_CUTOFF}, a rough pointer towards iron deficiency`}. Iron studies, not this index, decide.` : ''}`,
  });

  const whiteAbnormal = rows.filter((r) => r.group === 'white' && r.id !== 'wbc' && r.flag !== 'normal');
  steps.push({
    title: '4. White cells: the total, then each type as an absolute count',
    text: `The [[lab.wbc-count|white cell count]] is ${valueText(by.wbc)} (${flagWord(by.wbc.flag)} the interval). Percentages mislead, so read the [[lab.wbc-differential|differential]] as absolute counts: ${whiteAbnormal.length ? whiteAbnormal.map((r) => `${r.label.toLowerCase()} ${r.text} (${r.percent}%, ${r.flag})`).join('; ') : 'every type is inside its interval'}. ${c.cbc.differential.blasts > 0 ? 'Blasts are never expected in the blood.' : 'No blasts are reported.'}`,
  });

  const clumps = p.plateletClumps > 0;
  steps.push({
    title: '5. Platelets: the count, then the film',
    text: `The [[lab.platelet-count|platelet count]] is ${valueText(by.platelets)} (${flagWord(by.platelets.flag)} the interval). ${clumps ? `The film disagrees: clumps are drawn, and the single platelets alone suggest about ${p.plateletEstimate} ×10⁹/L. The printed count is not reliable.` : by.platelets.flag === 'low' ? 'The film agrees: few platelets and no clumps, so the low count is real.' : 'The film agrees with the count.'} A low platelet count is always confirmed on a film before it is believed.`,
  });

  steps.push({
    title: '6. The film: what do the cells look like?',
    text: findings.length
      ? `The drawing shows: ${findings.map((id) => FILM_FINDING_BY_ID[id].label.toLowerCase()).join('; ')}. Each is explained below. A real [[lab.blood-smear|film]] is read by trained laboratory staff; this drawing only shows what their report means.`
      : 'The drawing shows red cells of even size with a normal pale center, mature white cells and platelets in adequate numbers: nothing abnormal. A real [[lab.blood-smear|film]] is read by trained laboratory staff.',
  });

  const low = linesLow(c);
  const pattern = PATTERN_BY_ID[c.pattern];
  steps.push({
    title: '7. Count the cell lines and name the pattern',
    text: `${spurious.length ? 'Taking the printed values as they stand: ' : ''}${low === 0 ? 'No cell line is low' : low === 1 ? 'One cell line is low' : low === 2 ? 'Two cell lines are low' : 'All three cell lines are low'}. Sample problems are considered first, then dangerous findings (blasts, fragments), then the cell lines. That order gives: ${pattern.title}. A pattern narrows the causes; the history, the examination and further tests find the cause.`,
  });
  return steps;
}

/* ───────────────────────────── marking ───────────────────────────── */

/** The four values the learner grades as low, normal or high */
export const KEY_ANALYTES: AnalyteId[] = ['hb', 'mcv', 'wbc', 'platelets'];

export interface Answer {
  flags: Partial<Record<AnalyteId, Flag>>;
  findings: FilmFindingId[];
  pattern: PatternId | null;
  tests: string[];
}
export const EMPTY_ANSWER: Answer = { flags: {}, findings: [], pattern: null, tests: [] };

export interface KeyMark { id: AnalyteId; label: string; expected: Flag; given: Flag | null; correct: boolean }
export interface FindingMark { id: FilmFindingId; label: string; present: boolean; ticked: boolean; correct: boolean }
export interface TestMark { id: string; label: string; sensible: boolean; chosen: boolean; why: string }
export interface AttemptMark {
  keys: KeyMark[]; keyPoints: number; keyMax: number;
  /** only findings that are present or were ticked */
  findings: FindingMark[]; findingPoints: number; findingMax: number;
  patternCorrect: boolean; fellForTrap: boolean; patternPoints: number;
  tests: TestMark[]; testPoints: number; testMax: number;
  points: number; max: number;
}

/** The tests offered for a case: its sensible ones and its distractors together, in alphabetical order of their labels */
export function testOptions(c: CbcCase): TestChoice[] {
  return c.nextTests.concat(c.lowValueTests).slice().sort((a, b) => (TEST_LABEL[a.id] < TEST_LABEL[b.id] ? -1 : TEST_LABEL[a.id] > TEST_LABEL[b.id] ? 1 : 0));
}

export function markAttempt(c: CbcCase, a: Answer): AttemptMark {
  const expectedFlags = flagsOf(c);
  const keys: KeyMark[] = KEY_ANALYTES.map((id) => {
    const given = a.flags[id] ?? null;
    return { id, label: ANALYTE_BY_ID[id].label, expected: expectedFlags[id], given, correct: given === expectedFlags[id] };
  });
  const keyPoints = keys.filter((k) => k.correct).length;

  const present = filmFindings(c);
  const findings: FindingMark[] = FILM_FINDINGS
    .map((f) => { const isPresent = present.indexOf(f.id) >= 0, ticked = a.findings.indexOf(f.id) >= 0; return { id: f.id, label: f.label, present: isPresent, ticked, correct: isPresent === ticked }; })
    .filter((f) => f.present || f.ticked);
  const found = findings.filter((f) => f.present && f.ticked).length;
  const overcalled = findings.filter((f) => !f.present && f.ticked).length;
  const findingMax = Math.max(1, present.length);
  // a normal film scores its one point when nothing is ticked
  const findingPoints = present.length === 0 ? (overcalled === 0 ? 1 : 0) : Math.max(0, found - overcalled);

  const patternCorrect = a.pattern === c.pattern;
  const sensibleIds = c.nextTests.map((t) => t.id);
  const tests: TestMark[] = testOptions(c).map((t) => ({ id: t.id, label: TEST_LABEL[t.id], sensible: sensibleIds.indexOf(t.id) >= 0, chosen: a.tests.indexOf(t.id) >= 0, why: t.why }));
  const goodChosen = tests.filter((t) => t.sensible && t.chosen).length;
  const poorChosen = tests.filter((t) => !t.sensible && t.chosen).length;
  const testMax = Math.max(1, sensibleIds.length);
  const testPoints = sensibleIds.length === 0 ? (poorChosen === 0 ? 1 : 0) : Math.max(0, goodChosen - poorChosen);

  const patternPoints = patternCorrect ? PATTERN_POINTS : 0;
  return {
    keys, keyPoints, keyMax: keys.length,
    findings, findingPoints, findingMax,
    patternCorrect, fellForTrap: a.pattern === c.trap.pattern, patternPoints,
    tests, testPoints, testMax,
    points: keyPoints + findingPoints + patternPoints + testPoints,
    max: keys.length + findingMax + PATTERN_POINTS + testMax,
  };
}

/** The answer list for the pattern step: the right pattern, the trap and others, in the fixed order of PATTERNS */
export function patternOptions(c: CbcCase, count = 6): PatternId[] {
  const chosen: PatternId[] = [c.pattern];
  if (chosen.indexOf(c.trap.pattern) < 0) chosen.push(c.trap.pattern);
  const start = PATTERN_IDS.indexOf(c.pattern);
  // step through the list by a stride that visits every pattern, so the fillers differ from case to case
  for (let i = 1; chosen.length < Math.min(count, PATTERN_IDS.length) && i <= PATTERN_IDS.length * 5; i++) {
    const id = PATTERN_IDS[(start + i * 5) % PATTERN_IDS.length];
    if (chosen.indexOf(id) < 0) chosen.push(id);
  }
  return PATTERN_IDS.filter((id) => chosen.indexOf(id) >= 0);
}

/* ───────────────────────────── practice record ───────────────────────────── */

/** case id → true when the pattern was named correctly at the first check */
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
  return { attempted: ids.length, correct: ids.filter((k) => r[k]).length, total: CBC_CASES.length };
}

/** Background reading from the source register. The numbers and intervals in this trainer are NOT taken from these. */
export const BACKGROUND_SOURCES: string[] = ['src.tietz', 'src.openstax-ap2e', 'src.iron-deficiency-bsg-2021', 'src.itp-ash-2019', 'src.ttp-isth-2020', 'src.sickle-cell-nhlbi-2014'];

/** Every linked text in this file (for the link test) */
export function allLinkedText(): string[] {
  const out: string[] = [];
  FILM_FINDINGS.forEach((f) => out.push(f.meaning));
  PATTERNS.forEach((p) => out.push(p.meaning));
  CBC_CASES.forEach((c) => {
    out.push(c.takeaway, c.trap.why);
    c.nextTests.concat(c.lowValueTests).forEach((t) => out.push(t.why));
    readingSteps(c).forEach((s) => out.push(s.text));
    spuriousFlags(c).forEach((s) => out.push(s.text));
  });
  return out;
}

/** Every plain id this file points to (chips and test options) */
export function allLinkedIds(): string[] {
  const out: string[] = Object.keys(TEST_LABEL);
  ANALYTES.forEach((a) => { if (a.linkId) out.push(a.linkId); });
  PATTERNS.forEach((p) => p.links.forEach((id) => out.push(id)));
  CBC_CASES.forEach((c) => c.links.forEach((id) => out.push(id)));
  return out;
}

/**
 * Liver panel interpreter: the pure logic.
 *
 * TEACHING MODEL: simplified, not validated, not reviewed by a clinician, not for patient care.
 *
 * The learner sets each enzyme and bilirubin as a MULTIPLE of an illustrative upper reference limit, plus albumin and
 * the INR, and an ordered rule set names the pattern of the panel. Two questions are answered separately:
 *   1. which pattern do the enzymes and bilirubin make (hepatocellular, cholestatic, mixed, isolated
 *      hyperbilirubinemia, isolated alkaline phosphatase, or none), and
 *   2. are the two markers of synthetic function (albumin, INR) abnormal.
 * A pattern is a way of narrowing a list of causes. It is never a diagnosis.
 *
 * Every number the rules use is a named, exported constant below. Reference limits are illustrative: real ones belong
 * to each laboratory, assay, sex and age group.
 */

// ── Illustrative upper reference limits (the same teaching values as the canonical lab pages) ──────────────────────
/** Illustrative adult upper limit for AST, U/L */
export const AST_UPPER_U_L = 40;
/** Illustrative adult upper limit for ALT, U/L */
export const ALT_UPPER_U_L = 40;
/** Illustrative adult upper limit for alkaline phosphatase, U/L */
export const ALP_UPPER_U_L = 130;
/** Illustrative adult upper limit for GGT, U/L */
export const GGT_UPPER_U_L = 60;
/** Illustrative adult upper limit for total bilirubin, mg/dL */
export const BILIRUBIN_UPPER_MG_DL = 1.2;
/** Illustrative adult lower limit for albumin, g/dL: below this the model calls albumin low */
export const ALBUMIN_LOWER_G_DL = 3.5;
/** Illustrative adult upper limit for albumin, g/dL (only used to draw the scale) */
export const ALBUMIN_UPPER_G_DL = 5;
/** Illustrative upper limit of the INR in an adult not taking an anticoagulant: above this the model calls it raised */
export const INR_UPPER = 1.2;

// ── Rule thresholds ────────────────────────────────────────────────────────────────────────────────────────────────
/** A value is "raised" when it is above this multiple of the upper limit */
export const RAISED_ABOVE_MULTIPLE = 1;
/** R factor (ALT multiple ÷ ALP multiple) at or above this: hepatocellular */
export const R_HEPATOCELLULAR_MIN = 5;
/** R factor at or below this: cholestatic. Between the two limits: mixed */
export const R_CHOLESTATIC_MAX = 2;
/** Highest aminotransferase at or above this multiple: "moderate" rise (below it: "mild"). Sources band these differently */
export const AMINOTRANSFERASE_MODERATE_MIN = 5;
/** Highest aminotransferase above this multiple: "marked" rise */
export const AMINOTRANSFERASE_MARKED_ABOVE = 15;
/** AST:ALT ratio (in U/L) at or above this, with AST raised, is flagged as AST-predominant */
export const AST_ALT_RATIO_FLAG = 2;
/** INR at or above this, with liver injury, is the coagulation threshold used in the definition of acute liver failure */
export const INR_ACUTE_FAILURE_MIN = 1.5;
/** Total bilirubin (mg/dL) above which yellowing of the eyes and skin is usually visible (approximate) */
export const JAUNDICE_VISIBLE_MG_DL = 2.5;

// ── Slider scales ──────────────────────────────────────────────────────────────────────────────────────────────────
/** Steps of each logarithmic slider (position 0 … SLIDER_STEPS) */
export const SLIDER_STEPS = 60;

export const STORAGE_KEY = 'cardiosim.digestive.liver-panel';
export const TEACHING_BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';
export const INTERVAL_NOTE =
  'The reference limits here are illustrative. Real limits are set by each laboratory for its own method, and differ with sex, age and pregnancy. This tool names a pattern for learning; it never gives a diagnosis for a real patient.';

/** The register sources the rules and texts were written from */
export const LIVER_PANEL_SOURCES = ['src.tietz', 'src.alf-acg-2023', 'src.openstax-ap2e'];

// ── The panel ──────────────────────────────────────────────────────────────────────────────────────────────────────
/** The five values entered as multiples of the upper reference limit */
export type MultipleId = 'ast' | 'alt' | 'alp' | 'ggt' | 'bilirubin';
export type BilirubinFraction = 'conjugated' | 'unconjugated';

export interface LiverPanel {
  /** × upper limit */
  ast: number;
  /** × upper limit */
  alt: number;
  /** × upper limit */
  alp: number;
  /** × upper limit */
  ggt: number;
  /** total bilirubin, × upper limit */
  bilirubin: number;
  /** which fraction makes up most of a raised bilirubin */
  bilirubinFraction: BilirubinFraction;
  /** g/dL */
  albumin: number;
  inr: number;
}

export interface Analyte {
  id: MultipleId;
  title: string;
  short: string;
  /** canonical lab page */
  linkId: string;
  upper: number;
  unit: string;
  /** decimals when the absolute value is shown */
  decimals: number;
  /** slider range, × upper limit (logarithmic) */
  min: number;
  max: number;
  /** one line: where it comes from */
  about: string;
}

export const ANALYTES: Analyte[] = [
  {
    id: 'ast', title: 'AST (aspartate aminotransferase)', short: 'AST', linkId: 'lab.ast', upper: AST_UPPER_U_L, unit: 'U/L', decimals: 0, min: 0.3, max: 80,
    about: 'An enzyme inside liver cells, and also in heart muscle, skeletal muscle and red cells, so it is less specific to the liver than ALT.',
  },
  {
    id: 'alt', title: 'ALT (alanine aminotransferase)', short: 'ALT', linkId: 'lab.alt', upper: ALT_UPPER_U_L, unit: 'U/L', decimals: 0, min: 0.3, max: 80,
    about: 'An enzyme found mostly inside liver cells. It leaks into blood when liver cells are injured.',
  },
  {
    id: 'alp', title: 'ALP (alkaline phosphatase)', short: 'ALP', linkId: 'lab.alp', upper: ALP_UPPER_U_L, unit: 'U/L', decimals: 0, min: 0.3, max: 15,
    about: 'An enzyme made by liver and bile duct cells where bile is secreted, and also by bone and the placenta. It rises when bile flow is blocked or slowed.',
  },
  {
    id: 'ggt', title: 'GGT (gamma-glutamyl transferase)', short: 'GGT', linkId: 'lab.ggt', upper: GGT_UPPER_U_L, unit: 'U/L', decimals: 0, min: 0.3, max: 30,
    about: 'A liver and bile duct enzyme that bone does not make. It is used to tell whether a raised ALP comes from the liver. Alcohol and some medicines raise it on their own.',
  },
  {
    id: 'bilirubin', title: 'Total bilirubin', short: 'Bilirubin', linkId: 'lab.bilirubin', upper: BILIRUBIN_UPPER_MG_DL, unit: 'mg/dL', decimals: 1, min: 0.3, max: 25,
    about: 'The yellow pigment from broken-down red cells. The liver takes it up, joins it to a sugar acid (conjugation) and excretes it in bile.',
  },
];
export const ANALYTE_BY_ID: Record<MultipleId, Analyte> = ANALYTES.reduce((m, a) => { m[a.id] = a; return m; }, {} as Record<MultipleId, Analyte>);
export const MULTIPLE_IDS: MultipleId[] = ANALYTES.map((a) => a.id);

/** Slider ranges of the two values entered in their own units (linear) */
export const ALBUMIN_RANGE = { min: 1.5, max: 5, step: 0.1 };
export const INR_RANGE = { min: 0.8, max: 6, step: 0.1 };

export const NORMAL_PANEL: LiverPanel = {
  ast: 0.6, alt: 0.6, alp: 0.6, ggt: 0.5, bilirubin: 0.5, bilirubinFraction: 'unconjugated', albumin: 4.2, inr: 1,
};

// ── Numbers ────────────────────────────────────────────────────────────────────────────────────────────────────────
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Round to two significant figures (0.56, 2.4, 13, 60), so slider values read cleanly */
export function roundSig2(x: number): number {
  if (!isFinite(x) || x <= 0) return 0;
  const mag = Math.pow(10, Math.floor(Math.log(x) / Math.LN10) - 1);
  return Number((Math.round(x / mag) * mag).toPrecision(2));
}

/** Slider position (0 … SLIDER_STEPS) → multiple of the upper limit, on a logarithmic scale */
export function sliderToMultiple(id: MultipleId, position: number): number {
  const a = ANALYTE_BY_ID[id];
  const p = clamp(Math.round(position), 0, SLIDER_STEPS);
  return roundSig2(a.min * Math.pow(a.max / a.min, p / SLIDER_STEPS));
}

/** Multiple of the upper limit → the nearest slider position */
export function multipleToSlider(id: MultipleId, multiple: number): number {
  const a = ANALYTE_BY_ID[id];
  const m = clamp(multiple, a.min, a.max);
  return clamp(Math.round((Math.log(m / a.min) / Math.log(a.max / a.min)) * SLIDER_STEPS), 0, SLIDER_STEPS);
}

/** The absolute value a multiple stands for, with the illustrative upper limit */
export function absoluteValue(id: MultipleId, multiple: number): number {
  const a = ANALYTE_BY_ID[id];
  const f = Math.pow(10, a.decimals);
  return Math.round(multiple * a.upper * f) / f;
}

/** "3 × upper limit" */
export function formatMultiple(multiple: number): string {
  return `${roundSig2(multiple)} × upper limit`;
}

/** "about 120 U/L" */
export function formatAbsolute(id: MultipleId, multiple: number): string {
  const a = ANALYTE_BY_ID[id];
  return `about ${absoluteValue(id, multiple).toFixed(a.decimals)} ${a.unit}`;
}

/** A panel with every value forced into the range of its control (bad numbers become the normal panel's value) */
export function clampPanel(p: LiverPanel): LiverPanel {
  const num = (v: number, fallback: number, lo: number, hi: number) => (typeof v === 'number' && isFinite(v) ? clamp(v, lo, hi) : fallback);
  const out: LiverPanel = { ...NORMAL_PANEL };
  MULTIPLE_IDS.forEach((id) => { out[id] = num(p[id], NORMAL_PANEL[id], ANALYTE_BY_ID[id].min, ANALYTE_BY_ID[id].max); });
  out.albumin = num(p.albumin, NORMAL_PANEL.albumin, ALBUMIN_RANGE.min, ALBUMIN_RANGE.max);
  out.inr = num(p.inr, NORMAL_PANEL.inr, INR_RANGE.min, INR_RANGE.max);
  out.bilirubinFraction = p.bilirubinFraction === 'conjugated' ? 'conjugated' : 'unconjugated';
  return out;
}

// ── Classification ─────────────────────────────────────────────────────────────────────────────────────────────────
export type PatternId = 'none' | 'hepatocellular' | 'cholestatic' | 'mixed' | 'isolated-hyperbilirubinemia' | 'isolated-alp';
export type SyntheticId = 'preserved' | 'albumin-low' | 'inr-raised' | 'both';
export type AminotransferaseGrade = 'none' | 'mild' | 'moderate' | 'marked';
export type FlagId =
  | 'ast-predominant' | 'ast-only' | 'alp-without-ggt' | 'ggt-only' | 'conjugated-bilirubin' | 'unconjugated-bilirubin'
  | 'jaundice-visible' | 'injury-with-raised-inr' | 'cholestasis-with-raised-inr';

export interface Classification {
  pattern: PatternId;
  synthetic: SyntheticId;
  /** ALT multiple ÷ ALP multiple; null when neither ALT nor ALP is raised (the ratio then means nothing) */
  rFactor: number | null;
  /** AST ÷ ALT in U/L; null when neither is raised */
  astAltRatio: number | null;
  aminotransferaseGrade: AminotransferaseGrade;
  flags: FlagId[];
}

const EPS = 1e-9;
/** Above the upper reference limit */
export const isRaised = (multiple: number): boolean => multiple > RAISED_ABOVE_MULTIPLE + EPS;
export const albuminLow = (gPerDl: number): boolean => gPerDl < ALBUMIN_LOWER_G_DL - EPS;
export const inrRaised = (inr: number): boolean => inr > INR_UPPER + EPS;

/** R factor: how many times its limit ALT is, divided by how many times its limit ALP is */
export function rFactor(p: LiverPanel): number | null {
  if (!isRaised(p.alt) && !isRaised(p.alp)) return null;
  if (p.alp <= 0) return null;
  return Math.round((p.alt / p.alp) * 100) / 100;
}

/** AST:ALT ratio from the absolute values */
export function astAltRatio(p: LiverPanel): number | null {
  if (!isRaised(p.ast) && !isRaised(p.alt)) return null;
  const alt = p.alt * ALT_UPPER_U_L;
  if (alt <= 0) return null;
  return Math.round(((p.ast * AST_UPPER_U_L) / alt) * 100) / 100;
}

export function gradeAminotransferases(p: LiverPanel): AminotransferaseGrade {
  const top = Math.max(p.ast, p.alt);
  if (!isRaised(top)) return 'none';
  if (top > AMINOTRANSFERASE_MARKED_ABOVE + EPS) return 'marked';
  if (top >= AMINOTRANSFERASE_MODERATE_MIN - EPS) return 'moderate';
  return 'mild';
}

export function syntheticState(p: LiverPanel): SyntheticId {
  const a = albuminLow(p.albumin), i = inrRaised(p.inr);
  return a && i ? 'both' : a ? 'albumin-low' : i ? 'inr-raised' : 'preserved';
}

/**
 * The enzyme and bilirubin pattern. The rules, in order:
 *  1. An aminotransferase (ALT or AST) raised and ALP not raised → hepatocellular.
 *  2. ALP raised and neither aminotransferase raised → cholestatic; but when GGT and bilirubin are also not raised,
 *     the ALP may not come from the liver at all → isolated ALP.
 *  3. Both raised → the R factor decides: ≥ 5 hepatocellular, ≤ 2 cholestatic, in between mixed.
 *  4. None of the three raised but bilirubin raised → isolated hyperbilirubinemia.
 *  5. Otherwise → no enzyme or bilirubin pattern (GGT alone is flagged, not called a pattern).
 */
export function classifyPattern(p: LiverPanel): PatternId {
  const amino = isRaised(p.alt) || isRaised(p.ast);
  const alp = isRaised(p.alp);
  if (amino && !alp) return 'hepatocellular';
  if (alp && !amino) return !isRaised(p.ggt) && !isRaised(p.bilirubin) ? 'isolated-alp' : 'cholestatic';
  if (amino && alp) {
    const r = p.alt / p.alp;
    if (r >= R_HEPATOCELLULAR_MIN - EPS) return 'hepatocellular';
    if (r <= R_CHOLESTATIC_MAX + EPS) return 'cholestatic';
    return 'mixed';
  }
  return isRaised(p.bilirubin) ? 'isolated-hyperbilirubinemia' : 'none';
}

export function classify(p: LiverPanel): Classification {
  const pattern = classifyPattern(p);
  const synthetic = syntheticState(p);
  const ratio = astAltRatio(p);
  const flags: FlagId[] = [];
  if (isRaised(p.ast) && ratio !== null && ratio >= AST_ALT_RATIO_FLAG - EPS) flags.push('ast-predominant');
  if (isRaised(p.ast) && !isRaised(p.alt)) flags.push('ast-only');
  if (isRaised(p.alp) && !isRaised(p.ggt)) flags.push('alp-without-ggt');
  if (isRaised(p.ggt) && !isRaised(p.alp) && !isRaised(p.alt) && !isRaised(p.ast)) flags.push('ggt-only');
  if (isRaised(p.bilirubin)) {
    flags.push(p.bilirubinFraction === 'conjugated' ? 'conjugated-bilirubin' : 'unconjugated-bilirubin');
    if (p.bilirubin * BILIRUBIN_UPPER_MG_DL > JAUNDICE_VISIBLE_MG_DL + EPS) flags.push('jaundice-visible');
  }
  if ((pattern === 'hepatocellular' || pattern === 'mixed') && p.inr >= INR_ACUTE_FAILURE_MIN - EPS) flags.push('injury-with-raised-inr');
  if (pattern === 'cholestatic' && inrRaised(p.inr)) flags.push('cholestasis-with-raised-inr');
  return { pattern, synthetic, rFactor: rFactor(p), astAltRatio: ratio, aminotransferaseGrade: gradeAminotransferases(p), flags };
}

// ── What each pattern means ────────────────────────────────────────────────────────────────────────────────────────
export interface Pattern {
  id: PatternId;
  title: string;
  /** one line for the answer list */
  short: string;
  /** linked text */
  meaning: string;
  /** linked text: common causes to consider — a differential, never a diagnosis */
  causes: string[];
  /** linked text: what a clinician looks at next (no treatment) */
  next: string;
  links: string[];
}

export const PATTERNS: Pattern[] = [
  {
    id: 'none', title: 'No enzyme or bilirubin pattern', short: 'AST, ALT, ALP and bilirubin are all within their limits.',
    meaning: 'None of the aminotransferases, ALP or bilirubin is above its limit, so there is no injury or cholestasis pattern to name. That does not prove the [[anat.liver|liver]] is healthy: long-standing [[cond.cirrhosis]] can have near-normal enzymes.',
    causes: [
      'A healthy liver.',
      'Chronic liver disease in a quiet phase: enzymes can be normal in [[cond.cirrhosis]] or [[cond.steatotic-liver-disease|steatotic liver disease]], so the history, examination, platelet count and synthetic markers still matter.',
    ],
    next: 'Read [[lab.albumin]] and the [[lab.pt-inr|INR]] separately, and go back to the reason the panel was requested.',
    links: ['panel.liver', 'phys.liver-metabolism'],
  },
  {
    id: 'hepatocellular', title: 'Hepatocellular (liver cell injury)', short: 'Aminotransferases (ALT, AST) raised out of proportion to ALP.',
    meaning: 'ALT and AST sit inside liver cells (hepatocytes) and leak out when the cells are injured. When they rise far more than [[lab.alp|ALP]], the injury is mainly to the liver cells rather than to bile flow. The height of the rise shows how much injury is happening now, not how well the liver still works.',
    causes: [
      '[[cond.viral-hepatitis]] (acute or chronic).',
      '[[cond.alcohol-related-liver-disease]]: typically a modest rise with AST higher than ALT.',
      '[[cond.steatotic-liver-disease|Metabolic dysfunction-associated steatotic liver disease]]: usually a mild rise with ALT higher than AST.',
      'Medicines, herbal products and toxins, including [[drug.acetaminophen]] overdose, which can cause a very high rise.',
      'Too little blood flow to the liver (ischemic hepatitis) after shock or cardiac arrest, for example [[cardiogenic-shock]]: a very high rise that falls quickly if flow returns.',
      'Less common: autoimmune hepatitis, and inherited iron or copper overload.',
      'Not the liver: AST, and to a lesser degree ALT, also rise with muscle injury such as [[cond.rhabdomyolysis]]; [[lab.creatine-kinase]] helps to tell.',
    ],
    next: 'Clinicians look at how high and how fast the enzymes rose, the AST to ALT ratio, alcohol and medicine history, viral tests, and above all the [[lab.pt-inr|INR]] and mental state, which show whether the liver is failing.',
    links: ['lab.alt', 'lab.ast', 'cond.viral-hepatitis', 'cond.alcohol-related-liver-disease', 'cond.steatotic-liver-disease', 'cond.acute-liver-failure'],
  },
  {
    id: 'cholestatic', title: 'Cholestatic (impaired bile flow)', short: 'ALP (with GGT) raised out of proportion to the aminotransferases.',
    meaning: 'Cholestasis means bile is not flowing normally, because a duct is blocked or because liver cells cannot secrete bile. The liver then makes more [[lab.alp|ALP]] and [[lab.ggt|GGT]], and conjugated [[lab.bilirubin|bilirubin]] can back up into blood. See [[phys.bile-and-enterohepatic-circulation]].',
    causes: [
      'A stone in the bile duct, a complication of [[cond.gallstones]].',
      '[[cond.acute-cholangitis]]: blocked bile that has become infected, with fever and pain. This is an emergency.',
      'A tumor or stricture narrowing the [[anat.biliary-tree|bile duct]], for example a mass in the head of the [[anat.pancreas|pancreas]].',
      'Medicines that slow bile secretion.',
      'Diseases of the small bile ducts inside the liver, such as primary biliary cholangitis and primary sclerosing cholangitis.',
      '[[cond.sepsis]] and other severe illness, and cholestasis of pregnancy.',
      'Tumors or other disease spread through the liver (infiltration) can raise ALP with little change in bilirubin.',
    ],
    next: 'The first question is whether the bile ducts are widened, which is usually answered with an ultrasound scan. Widened ducts point to a blockage that may need relief, for example by [[proc.ercp|ERCP]].',
    links: ['lab.alp', 'lab.ggt', 'lab.bilirubin', 'cond.gallstones', 'cond.acute-cholangitis', 'find.jaundice'],
  },
  {
    id: 'mixed', title: 'Mixed', short: 'Aminotransferases and ALP both raised, neither clearly dominant.',
    meaning: 'Both liver cell injury and impaired bile flow are present, and the R factor falls between the two limits. The causes of either pattern stay on the list.',
    causes: [
      'Medicines and herbal products: drug-induced liver injury can be hepatocellular, cholestatic or mixed.',
      'A stone passing through the bile duct: the aminotransferases can spike early, before ALP climbs. See [[cond.gallstones]].',
      '[[cond.viral-hepatitis]] with a cholestatic phase.',
      '[[cond.alcohol-related-liver-disease|Alcohol-related hepatitis]].',
      '[[cond.sepsis]] and disease spread through the liver.',
    ],
    next: 'Repeating the panel shows which way it is moving. Imaging of the bile ducts and a careful list of every medicine and supplement are the usual next steps.',
    links: ['lab.alt', 'lab.alp', 'cond.gallstones', 'cond.viral-hepatitis'],
  },
  {
    id: 'isolated-hyperbilirubinemia', title: 'Isolated hyperbilirubinemia', short: 'Bilirubin raised while AST, ALT and ALP are within their limits.',
    meaning: 'Bilirubin is raised but there is no sign of liver cell injury or blocked bile flow. The next step is to ask which fraction is raised: unconjugated (not yet processed by the liver) or conjugated (processed, but not excreted). See [[phys.bilirubin-metabolism]].',
    causes: [
      'Mostly unconjugated: more red cells being broken down (hemolysis), for example [[cond.autoimmune-hemolytic-anemia]] or [[cond.sickle-cell-disease]]. [[lab.reticulocyte-count]], [[lab.haptoglobin]] and [[lab.ldh]] help to show it.',
      'Mostly unconjugated: Gilbert syndrome, a common and harmless inherited slowness of conjugation, where bilirubin rises with fasting or illness.',
      'Mostly unconjugated: a large bruise or hematoma being reabsorbed.',
      'Mostly conjugated: rare inherited disorders of bilirubin excretion (Dubin-Johnson and Rotor syndromes), or early cholestasis before the enzymes rise.',
    ],
    next: 'Clinicians ask for the bilirubin to be split into fractions, then look at the blood count and markers of hemolysis. Conjugated bilirubin appears in urine and darkens it; unconjugated bilirubin does not.',
    links: ['lab.bilirubin', 'phys.bilirubin-metabolism', 'find.jaundice', 'lab.reticulocyte-count', 'lab.haptoglobin'],
  },
  {
    id: 'isolated-alp', title: 'Isolated ALP with normal GGT', short: 'ALP raised alone; GGT, aminotransferases and bilirubin within limits.',
    meaning: '[[lab.alp|ALP]] is also made by bone and by the placenta. When it is raised alone and [[lab.ggt|GGT]] is normal, the ALP may not be coming from the liver, so calling this cholestasis could mislead.',
    causes: [
      'Bone turnover: a healing fracture, Paget disease of bone, [[cond.osteomalacia]], or cancer that has spread to bone.',
      'Late pregnancy: the placenta makes ALP.',
      'Growth: adolescents normally have a higher ALP than adults.',
      'Still possible from the liver: GGT is not perfectly sensitive, so the result is read with the history.',
    ],
    next: 'A raised GGT, or ALP isoenzyme testing where it is available, supports a liver source. A bone source leads to questions about bone pain, fractures, calcium and vitamin D.',
    links: ['lab.alp', 'lab.ggt', 'cond.osteomalacia'],
  },
];
export const PATTERN_BY_ID: Record<PatternId, Pattern> = PATTERNS.reduce((m, p) => { m[p.id] = p; return m; }, {} as Record<PatternId, Pattern>);
export const PATTERN_IDS: PatternId[] = PATTERNS.map((p) => p.id);

export interface SyntheticInfo {
  id: SyntheticId;
  title: string;
  /** linked text */
  meaning: string;
  /** linked text */
  causes: string[];
}

export const SYNTHETIC: Record<SyntheticId, SyntheticInfo> = {
  preserved: {
    id: 'preserved', title: 'Synthetic markers within limits',
    meaning: 'Albumin and the INR are within their limits, so on these two tests the liver is still making proteins. Albumin lasts about three weeks in blood, so it can stay normal for days in a sudden, severe injury; the INR changes sooner.',
    causes: [],
  },
  'albumin-low': {
    id: 'albumin-low', title: 'Albumin low, INR within limits',
    meaning: 'A low [[lab.albumin|albumin]] with a normal INR is not specific to the liver. Because albumin lasts about three weeks, a low value from liver disease suggests a long-standing problem.',
    causes: [
      'Chronic liver disease such as [[cond.cirrhosis]]: the liver makes less albumin.',
      'Loss in urine: [[cond.nephrotic-syndrome]]. Loss from the gut or from large burns.',
      'Inflammation and severe illness such as [[cond.sepsis]]: the liver makes less albumin during inflammation, and albumin leaks out of the circulation.',
      'Poor nutrition, and dilution by a large volume of intravenous fluid.',
    ],
  },
  'inr-raised': {
    id: 'inr-raised', title: 'INR raised, albumin within limits',
    meaning: 'The liver makes most clotting factors, and some last only hours, so the [[lab.pt-inr|INR]] rises within about a day when the liver stops making them. A raised INR is the earliest routine sign of failing synthetic function, but the liver is not the only cause.',
    causes: [
      'Liver failure: [[cond.acute-liver-failure]], or decompensated [[cond.cirrhosis]].',
      'An anticoagulant such as [[warfarin]], which works by blocking vitamin K.',
      'Vitamin K deficiency: poor intake, long antibiotic courses, or cholestasis, because bile is needed to absorb vitamin K.',
      'Clotting factors being used up: [[cond.disseminated-intravascular-coagulation]].',
    ],
  },
  both: {
    id: 'both', title: 'Albumin low and INR raised',
    meaning: 'Both markers of synthetic function are abnormal. In a person with liver disease this suggests the liver is no longer keeping up, as in decompensated [[cond.cirrhosis]]. Each marker still has non-liver causes, so the pair is read with the history. See [[phys.liver-metabolism]].',
    causes: [
      'Decompensated [[cond.cirrhosis]], often with [[find.ascites]], [[find.jaundice]] or [[cond.hepatic-encephalopathy]].',
      'Severe [[cond.alcohol-related-liver-disease|alcohol-related hepatitis]] on top of chronic liver disease.',
      'Severe illness with poor nutrition, [[cond.sepsis]] or [[cond.disseminated-intravascular-coagulation]].',
      'Two separate causes at once, for example low albumin from [[cond.nephrotic-syndrome]] in a person who takes [[warfarin]].',
    ],
  },
};

export const FLAG_TEXT: Record<FlagId, string> = {
  'ast-predominant': `AST is at least ${AST_ALT_RATIO_FLAG} times ALT. With a modest rise this ratio is typical of [[cond.alcohol-related-liver-disease]]; it is also seen in [[cond.cirrhosis]] of any cause and when AST comes from muscle. It supports a cause, it does not prove one.`,
  'ast-only': 'AST is raised but ALT is not. AST also comes from heart muscle, skeletal muscle and red cells, so think beyond the liver: [[lab.creatine-kinase]] rises with muscle injury such as [[cond.rhabdomyolysis]].',
  'alp-without-ggt': 'ALP is raised but [[lab.ggt|GGT]] is not. GGT normally rises with ALP when the liver or bile ducts are the source, so part of this ALP may come from bone or the placenta.',
  'ggt-only': '[[lab.ggt|GGT]] alone is raised. This is sensitive but not specific: alcohol, several medicines that speed up liver enzymes, and [[cond.steatotic-liver-disease|steatotic liver disease]] all raise it. On its own it does not make a pattern.',
  'conjugated-bilirubin': 'The raised bilirubin is mostly conjugated: the liver has processed it but it is not reaching the gut. This fits cholestasis or liver cell disease. Conjugated bilirubin dissolves in water, so it darkens the urine, and less pigment reaches the stool.',
  'unconjugated-bilirubin': 'The raised bilirubin is mostly unconjugated: it is being made faster than the liver takes it up and conjugates it, as in hemolysis or Gilbert syndrome. It is bound to albumin and does not appear in urine.',
  'jaundice-visible': `Total bilirubin is above about ${JAUNDICE_VISIBLE_MG_DL} mg/dL, a level at which [[find.jaundice|yellowing of the eyes and skin]] is usually visible.`,
  'injury-with-raised-inr': `Liver cell injury with an INR of ${INR_ACUTE_FAILURE_MIN} or more. In a person without known cirrhosis, new liver injury with this INR and any confusion ([[cond.hepatic-encephalopathy]]) is how [[cond.acute-liver-failure]] is defined: an emergency that needs senior help and early contact with a transplant center. Confirm the INR is not explained by an anticoagulant.`,
  'cholestasis-with-raised-inr': 'Cholestasis with a raised INR: bile is needed to absorb vitamin K, so a long blockage can raise the INR even when the liver cells still work. Clinicians tell the two apart by whether the INR corrects after vitamin K is given.',
};

const GRADE_TEXT: Record<Exclude<AminotransferaseGrade, 'none'>, string> = {
  mild: `a mild rise (under ${AMINOTRANSFERASE_MODERATE_MIN} times the limit), the range of most chronic causes such as [[cond.steatotic-liver-disease|steatotic liver disease]], alcohol and chronic [[cond.viral-hepatitis]]`,
  moderate: `a moderate rise (${AMINOTRANSFERASE_MODERATE_MIN} to ${AMINOTRANSFERASE_MARKED_ABOVE} times the limit)`,
  marked: `a marked rise (more than ${AMINOTRANSFERASE_MARKED_ABOVE} times the limit). Rises this high come from a short list: acute [[cond.viral-hepatitis]], medicines and toxins such as [[drug.acetaminophen]] overdose, ischemic hepatitis after shock, and less often a stone suddenly blocking the bile duct or autoimmune hepatitis`,
};

const x = (multiple: number) => `${roundSig2(multiple)} times its upper limit`;

/** Linked text: which values drove the pattern, in the order the rules used them */
export function drivers(p: LiverPanel): string[] {
  const c = classify(p);
  const out: string[] = [];
  const amino = isRaised(p.alt) || isRaised(p.ast);
  const alp = isRaised(p.alp);

  if (amino) {
    const which = isRaised(p.alt) && isRaised(p.ast) ? `[[lab.alt|ALT]] is ${x(p.alt)} and [[lab.ast|AST]] is ${x(p.ast)}`
      : isRaised(p.alt) ? `[[lab.alt|ALT]] is ${x(p.alt)}; AST is within its limit`
        : `[[lab.ast|AST]] is ${x(p.ast)}; ALT is within its limit`;
    if (c.aminotransferaseGrade !== 'none') out.push(`${which}: ${GRADE_TEXT[c.aminotransferaseGrade]}.`);
  } else {
    out.push('ALT and AST are both within their limits: no sign of active liver cell injury on this panel.');
  }

  if (alp) out.push(`[[lab.alp|ALP]] is ${x(p.alp)}${isRaised(p.ggt) ? `, and [[lab.ggt|GGT]] is raised too (${x(p.ggt)}), which supports a liver or bile duct source` : ', but GGT is within its limit'}.`);
  else out.push('ALP is within its limit: no enzyme sign of impaired bile flow.');

  if (amino && alp && c.rFactor !== null) {
    const verdict = c.pattern === 'hepatocellular' ? `at or above ${R_HEPATOCELLULAR_MIN}, so the liver cell injury dominates`
      : c.pattern === 'cholestatic' ? `at or below ${R_CHOLESTATIC_MAX}, so the cholestasis dominates`
        : `between ${R_CHOLESTATIC_MAX} and ${R_HEPATOCELLULAR_MIN}, so neither dominates`;
    out.push(`Both are raised, so the R factor decides: ALT multiple ÷ ALP multiple = ${roundSig2(p.alt)} ÷ ${roundSig2(p.alp)} = ${c.rFactor}, ${verdict}.`);
  } else if (amino && !alp) {
    out.push('An aminotransferase is raised and ALP is not, so the pattern is hepatocellular without needing the R factor.');
  } else if (alp && !amino) {
    out.push(c.pattern === 'isolated-alp'
      ? 'ALP is the only abnormal value: with GGT and bilirubin within limits, the rules do not call this cholestasis.'
      : 'ALP is raised and the aminotransferases are not, so the pattern is cholestatic.');
  }

  if (isRaised(p.bilirubin)) {
    out.push(`[[lab.bilirubin|Bilirubin]] is ${x(p.bilirubin)} (${formatAbsolute('bilirubin', p.bilirubin)}), mostly ${p.bilirubinFraction}.${!amino && !alp ? ' It is the only abnormal value among the enzymes and bilirubin.' : ''}`);
  } else if (c.pattern !== 'none') {
    out.push('Bilirubin is within its limit.');
  }
  if (c.pattern === 'none') out.push('Nothing among AST, ALT, ALP and bilirubin is above its limit, so no pattern is named.');
  return out;
}

/** Linked text: the extra reading points raised by this panel */
export function flagNotes(p: LiverPanel): string[] {
  return classify(p).flags.map((f) => FLAG_TEXT[f]);
}

/** Linked text: how albumin and the INR were read */
export function syntheticDrivers(p: LiverPanel): string[] {
  const out: string[] = [];
  out.push(albuminLow(p.albumin)
    ? `[[lab.albumin|Albumin]] is ${p.albumin.toFixed(1)} g/dL, below the illustrative lower limit of ${ALBUMIN_LOWER_G_DL} g/dL.`
    : `Albumin is ${p.albumin.toFixed(1)} g/dL, within the illustrative interval (${ALBUMIN_LOWER_G_DL} to ${ALBUMIN_UPPER_G_DL} g/dL).`);
  out.push(inrRaised(p.inr)
    ? `The [[lab.pt-inr|INR]] is ${p.inr.toFixed(1)}, above the illustrative upper limit of ${INR_UPPER} for a person not taking an anticoagulant.`
    : `The INR is ${p.inr.toFixed(1)}, within the illustrative limit (up to ${INR_UPPER}).`);
  return out;
}

/** One sentence naming both readings, for the result heading and for screen readers */
export function headline(p: LiverPanel): string {
  const c = classify(p);
  return `${PATTERN_BY_ID[c.pattern].title}. ${SYNTHETIC[c.synthetic].title}.`;
}

/** A plain-text reading of the whole panel (the text alternative of the chart) */
export function panelSummary(p: LiverPanel): string {
  const parts = ANALYTES.map((a) => `${a.short} ${roundSig2(p[a.id])} times its upper limit${a.id === 'bilirubin' && isRaised(p.bilirubin) ? `, mostly ${p.bilirubinFraction}` : ''}`);
  parts.push(`albumin ${p.albumin.toFixed(1)} grams per deciliter`, `INR ${p.inr.toFixed(1)}`);
  return parts.join('; ');
}

// ── Synthetic cases (invented panels; no real patients) ────────────────────────────────────────────────────────────
export interface LiverCase {
  id: string;
  /** a neutral label for the menu: it must not give the pattern away */
  label: string;
  history: string;
  panel: LiverPanel;
  /** linked text: the one thing to take from this panel */
  takeaway: string;
}

const panel = (ast: number, alt: number, alp: number, ggt: number, bilirubin: number, bilirubinFraction: BilirubinFraction, albumin: number, inr: number): LiverPanel =>
  ({ ast, alt, alp, ggt, bilirubin, bilirubinFraction, albumin, inr });

export const LIVER_CASES: LiverCase[] = [
  {
    id: 'traveler', label: 'Nausea and dark urine after travel',
    history: 'A 26-year-old returned from travel three weeks ago. One week of tiredness, nausea and poor appetite, then dark urine and yellow eyes. Takes no medicines and drinks no alcohol. Alert and oriented.',
    panel: panel(22, 30, 1.4, 2, 5, 'conjugated', 4.1, 1),
    takeaway: 'Aminotransferases in the tens of times the limit with only a small ALP rise is a marked hepatocellular pattern, as in acute [[cond.viral-hepatitis]]. A normal INR and a clear mind show that the liver is still working despite the height of the enzymes.',
  },
  {
    id: 'colicky-pain', label: 'Upper abdominal pain and pale stools',
    history: 'A 58-year-old with two days of right upper abdominal pain that comes in waves, itching, dark urine and pale stools. No fever. Known gallstones.',
    panel: panel(2, 2.5, 4.5, 8, 6, 'conjugated', 4, 1.1),
    takeaway: 'ALP and GGT are raised well out of proportion to the aminotransferases, with conjugated bilirubin: a cholestatic pattern. With pain and known [[cond.gallstones]] the question is whether a stone is blocking the bile duct, which imaging answers.',
  },
  {
    id: 'heavy-drinking', label: 'Jaundice after weeks of heavy drinking',
    history: 'A 47-year-old who has drunk heavily for years and more over the last month. Two weeks of jaundice, poor appetite and a tender, enlarged liver.',
    panel: panel(5, 2.2, 0.9, 9, 4, 'conjugated', 3, 1.6),
    takeaway: 'A modest aminotransferase rise with AST at least twice ALT and a high GGT fits [[cond.alcohol-related-liver-disease]]. The enzymes look unimpressive, but the low albumin and raised INR show the liver is struggling: enzyme height does not measure severity.',
  },
  {
    id: 'fasting-student', label: 'Yellow eyes during a viral illness',
    history: 'A 22-year-old noticed slightly yellow eyes while eating little during a viral illness. Feels otherwise well. Urine is a normal color. Blood count is normal.',
    panel: panel(0.6, 0.5, 0.6, 0.4, 2.3, 'unconjugated', 4.5, 1),
    takeaway: 'Bilirubin is the only abnormal value and it is unconjugated: isolated hyperbilirubinemia. With a normal blood count and normal urine color, a harmless slowness of conjugation (Gilbert syndrome) is a common explanation; hemolysis is what clinicians exclude. See [[phys.bilirubin-metabolism]].',
  },
  {
    id: 'swollen-abdomen', label: 'Swollen abdomen and easy bruising',
    history: 'A 61-year-old with long-standing hepatitis C that was never treated. Three months of a swelling abdomen, ankle swelling and easy bruising. Stopped drinking alcohol years ago.',
    panel: panel(1, 0.8, 0.9, 0.9, 1, 'conjugated', 2.6, 1.8),
    takeaway: 'Every enzyme is within its limit, yet albumin is low and the INR is raised. In advanced [[cond.cirrhosis]] few working liver cells are left to release enzymes, so a "normal" enzyme panel can hide a failing liver. Always read the synthetic markers separately.',
  },
  {
    id: 'late-overdose', label: 'Vomiting two days after an overdose',
    history: 'A 19-year-old brought in 48 hours after taking a large number of acetaminophen tablets. Vomiting and right upper abdominal pain. Drowsy and slow to answer.',
    panel: panel(50, 55, 1.1, 1.5, 3, 'conjugated', 3.9, 3.2),
    takeaway: 'A very high aminotransferase rise with a raised INR and drowsiness is the picture of [[cond.acute-liver-failure]], here after [[drug.acetaminophen]] overdose. The INR and mental state, not the enzyme level, show how serious it is. Albumin is still normal because it falls slowly.',
  },
  {
    id: 'new-medicine', label: 'Itching two weeks after a new medicine',
    history: 'A 66-year-old finished a course of an antibiotic two weeks ago. Now has itching, tiredness and mild jaundice. No pain or fever. Ultrasound shows bile ducts of normal width.',
    panel: panel(4.5, 6, 2.5, 5, 3.5, 'conjugated', 4, 1),
    takeaway: 'ALT and ALP are both clearly raised and the R factor (6 ÷ 2.5 = 2.4) falls between 2 and 5: a mixed pattern. Medicines are a common cause, so the full list of medicines and supplements with their start dates is part of reading the panel.',
  },
  {
    id: 'healing-fracture', label: 'Routine blood test after a wrist fracture',
    history: 'A 72-year-old had a wrist fracture five weeks ago and now has a routine blood test. No abdominal symptoms, no itching, no jaundice.',
    panel: panel(0.7, 0.6, 2.2, 0.8, 0.6, 'unconjugated', 4.1, 1),
    takeaway: 'ALP is raised alone and GGT is normal, so the ALP probably comes from bone, here a healing fracture, rather than from the bile ducts. [[lab.ggt|GGT]] is the quick check of where a raised [[lab.alp|ALP]] comes from.',
  },
  {
    id: 'frothy-urine', label: 'Leg swelling and frothy urine',
    history: 'A 38-year-old with four weeks of swollen legs and frothy urine. Urine dipstick shows heavy protein. No history of liver disease or alcohol excess.',
    panel: panel(0.7, 0.7, 0.8, 0.6, 0.5, 'unconjugated', 2.2, 1),
    takeaway: 'Albumin is low but the INR and every liver enzyme are normal. A liver that could not make albumin would usually not keep the INR normal, so look for loss instead: here protein lost in urine, as in [[cond.nephrotic-syndrome]].',
  },
  {
    id: 'on-anticoagulant', label: 'Routine check in a person with atrial fibrillation',
    history: 'A 70-year-old who takes warfarin for atrial fibrillation has a routine check. Feels well. No signs of liver disease.',
    panel: panel(0.8, 0.7, 0.7, 0.9, 0.6, 'unconjugated', 4.3, 2.6),
    takeaway: 'The INR is raised because of [[warfarin]], which is the intended effect, not because the liver is failing. An INR only reflects liver synthetic function when anticoagulants and vitamin K deficiency are not the explanation.',
  },
  {
    id: 'routine-check', label: 'Routine check with obesity and type 2 diabetes',
    history: 'A 52-year-old with obesity and type 2 diabetes has a routine check. No symptoms. Drinks alcohol rarely. Takes no new medicines.',
    panel: panel(1.2, 1.8, 0.9, 1.6, 0.6, 'unconjugated', 4.4, 1),
    takeaway: 'A mild rise with ALT higher than AST and normal ALP is a hepatocellular pattern. In a person with obesity and diabetes, [[cond.steatotic-liver-disease]] is the most common cause, but a mild rise still deserves a proper look for other causes.',
  },
  {
    id: 'painless-jaundice', label: 'Painless jaundice and weight loss',
    history: 'A 68-year-old with six weeks of painless, deepening jaundice, itching, pale stools and weight loss. Ultrasound shows widened bile ducts.',
    panel: panel(1.8, 2, 6, 12, 10, 'conjugated', 3.8, 1.5),
    takeaway: 'A strongly cholestatic pattern with widened ducts means a blockage outside the liver. The raised INR here need not mean liver failure: without bile in the gut, vitamin K is poorly absorbed, and the INR usually corrects when vitamin K is given.',
  },
];
export const CASE_BY_ID: Record<string, LiverCase> = LIVER_CASES.reduce((m, c) => { m[c.id] = c; return m; }, {} as Record<string, LiverCase>);

// ── Quiz ───────────────────────────────────────────────────────────────────────────────────────────────────────────
export interface QuizMark {
  patternCorrect: boolean;
  syntheticCorrect: boolean;
  correct: boolean;
  expectedPattern: PatternId;
  /** true when albumin is low or the INR is raised */
  expectedSyntheticAbnormal: boolean;
}

/** Mark a quiz answer: the pattern, and whether either synthetic marker is abnormal */
export function markAnswer(c: LiverCase, pattern: PatternId | null, syntheticAbnormal: boolean | null): QuizMark {
  const k = classify(c.panel);
  const expectedSyntheticAbnormal = k.synthetic !== 'preserved';
  const patternCorrect = pattern === k.pattern;
  const syntheticCorrect = syntheticAbnormal === expectedSyntheticAbnormal;
  return { patternCorrect, syntheticCorrect, correct: patternCorrect && syntheticCorrect, expectedPattern: k.pattern, expectedSyntheticAbnormal };
}

/** case id → true when both answers were right at the first check */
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
  return { attempted: ids.length, correct: ids.filter((k) => r[k]).length, total: LIVER_CASES.length };
}

/** Every linked text in this file (for the link test) */
export function allLinkedText(): string[] {
  const out: string[] = [];
  PATTERNS.forEach((p) => { out.push(p.meaning, p.next); p.causes.forEach((t) => out.push(t)); });
  (Object.keys(SYNTHETIC) as SyntheticId[]).forEach((k) => { out.push(SYNTHETIC[k].meaning); SYNTHETIC[k].causes.forEach((t) => out.push(t)); });
  (Object.keys(FLAG_TEXT) as FlagId[]).forEach((k) => out.push(FLAG_TEXT[k]));
  (Object.keys(GRADE_TEXT) as (keyof typeof GRADE_TEXT)[]).forEach((k) => out.push(GRADE_TEXT[k]));
  LIVER_CASES.forEach((c) => {
    out.push(c.takeaway);
    drivers(c.panel).forEach((t) => out.push(t));
    syntheticDrivers(c.panel).forEach((t) => out.push(t));
  });
  return out;
}

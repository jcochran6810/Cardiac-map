/**
 * Menstrual cycle hormone lab: a deterministic teaching model of one ovarian and uterine cycle.
 *
 * Education only. It draws TYPICAL SHAPES in relative units (0 to 100, where 100 is roughly the highest value that
 * hormone reaches on this screen). It is not a concentration, not a reference interval, and not a prediction for any
 * person: real cycles vary in length, in timing and in hormone levels, between people and from one cycle to the next.
 * It must never be used to time ovulation, to plan or avoid pregnancy, or to track a cycle.
 *
 * THE MODEL
 *   Time is counted in days; day 1 is the first day of bleeding. Ovulation is placed LUTEAL_PHASE_DAYS before the end
 *   of the cycle (ovulation day = cycle length − 14), so a longer or shorter cycle changes the follicular phase only.
 *   With x = day − ovulation day, each curve is a baseline plus bell-shaped bumps:
 *     estradiol    = base + follicular peak (centred 2 days before ovulation) + a lower, broader luteal bump
 *     LH           = base + a narrow surge (centred 1 day before ovulation) − a small luteal dip
 *     FSH          = base + a small mid-cycle surge + an early-follicular bump (which begins late in the luteal phase)
 *                    − a small luteal dip
 *     progesterone = base + a luteal bump centred 7 days after ovulation
 *   The typical and perimenopause cycles repeat (the day after the last day equals day 1). The other scenarios change
 *   the terms above: see SCENARIOS.
 */

export type ScenarioId = 'typical' | 'anovulatory' | 'combined-contraception' | 'early-pregnancy' | 'perimenopause';
export type HormoneId = 'fsh' | 'lh' | 'estradiol' | 'progesterone' | 'hcg';
export type Levels = Record<HormoneId, number>;
export interface CycleParams { scenario: ScenarioId; cycleLength: number }

// ── Constants (all exported; relative units unless a name says days) ─────────────────────────────────────────────
export const MIN_CYCLE_LENGTH = 21;
export const MAX_CYCLE_LENGTH = 35;
export const DEFAULT_CYCLE_LENGTH = 28;
/** Days from ovulation to the next bleed. Held fixed here; in people it is the less variable phase, not a constant. */
export const LUTEAL_PHASE_DAYS = 14;
/** Days of bleeding drawn at the start of the cycle */
export const MENSES_DAYS = 5;
/** Extra days shown in the early-pregnancy scenario, past the day the next bleed would have started */
export const PREGNANCY_EXTRA_DAYS = 14;
/** Days after ovulation at which the model starts hCG (implantation; commonly taught as roughly 6 to 10 days) */
export const IMPLANTATION_DAYS_AFTER_OVULATION = 8;
/** Days for hCG to double in the model (commonly taught as roughly every 2 to 3 days in the first weeks) */
export const HCG_DOUBLING_DAYS = 2;
/** Day (relative to ovulation) of each peak */
export const ESTRADIOL_PEAK_OFFSET = -2;
export const LH_PEAK_OFFSET = -1;
export const PROGESTERONE_PEAK_OFFSET = 7;
/** Day of the cycle on which the early-follicular FSH bump is centred */
export const FSH_EARLY_BUMP_DAY = 3;

export const CURVE = {
  estradiol: { base: 8, follicularPeak: 82, lutealBump: 38, lutealSigma: 3.5, riseSigmaFraction: 0.2, riseSigmaMin: 2, fallSigma: 1 },
  lh: { base: 10, surge: 88, surgeSigma: 0.8, lutealDip: 5, dipSigma: 4 },
  fsh: { base: 12, surge: 28, surgeSigma: 0.9, earlyBump: 14, earlySigma: 3.5, lutealDip: 6, dipSigma: 4 },
  progesterone: { base: 3, lutealPeak: 90, lutealSigma: 3.2 },
} as const;
/** Flat levels used when the ovary is not cycling */
export const ANOVULATORY = { fsh: 12, lh: 12, estradiol: 30, estradiolSwing: 6, progesterone: 3 } as const;
export const CONTRACEPTION = { fsh: 4, lh: 4, estradiol: 6, progesterone: 2 } as const;
/** Multipliers applied to the typical curve in the perimenopause scenario */
export const PERIMENOPAUSE = { fshBase: 2.5, fshEarlyBump: 1.8, lhBase: 1.6, progesteronePeak: 0.65 } as const;
/** Early pregnancy: slopes after the mid-luteal peak, relative units per day */
export const PREGNANCY = { estradiolRisePerDay: 2, progesteroneRisePerDay: 0.3 } as const;
/** Lining thickness, relative units */
export const ENDOMETRIUM = { afterShedding: 10, atOvulation: 65, secretoryPeak: 100, beforeShedding: 80, thinOnContraception: 15, anovulatoryStart: 30, anovulatoryEnd: 85 } as const;
/** A change smaller than this (relative units) counts as "stays about the same" */
export const TREND_THRESHOLD = 5;
/** Curves are sampled this many times per day for drawing */
export const SAMPLES_PER_DAY = 4;

export const MODEL_SOURCES = ['src.openstax-ap2e'];

export const MODEL_NOTE =
  'Typical shapes in relative units, not measured concentrations. Real cycles vary between people and from cycle to cycle. This screen cannot tell anyone when they ovulate, whether they are pregnant, or how to plan or avoid a pregnancy, and it is not a cycle tracker.';

export const HORMONES: { id: HormoneId; label: string; short: string; madeBy: string }[] = [
  { id: 'fsh', label: 'Follicle-stimulating hormone (FSH)', short: 'FSH', madeBy: 'anterior pituitary' },
  { id: 'lh', label: 'Luteinizing hormone (LH)', short: 'LH', madeBy: 'anterior pituitary' },
  { id: 'estradiol', label: 'Estradiol (the main estrogen)', short: 'Estradiol', madeBy: 'growing follicles, then the corpus luteum' },
  { id: 'progesterone', label: 'Progesterone', short: 'Progesterone', madeBy: 'corpus luteum' },
  { id: 'hcg', label: 'Human chorionic gonadotropin (hCG)', short: 'hCG', madeBy: 'the implanting embryo (trophoblast)' },
];

// ── Helpers ──────────────────────────────────────────────────────────────────────────────────────────────────────
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const gauss = (x: number, mu: number, sigma: number) => Math.exp(-0.5 * ((x - mu) / sigma) * ((x - mu) / sigma));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp(t, 0, 1);
const round1 = (v: number) => Math.round(v * 10) / 10;

export function clampCycleLength(length: number): number {
  if (!isFinite(length)) return DEFAULT_CYCLE_LENGTH;
  return clamp(Math.round(length), MIN_CYCLE_LENGTH, MAX_CYCLE_LENGTH);
}

/** The day ovulation is drawn on (also used as the phase boundary in scenarios where no ovulation happens) */
export function ovulationDay(cycleLength: number): number {
  return clampCycleLength(cycleLength) - LUTEAL_PHASE_DAYS;
}

export const ovulates = (scenario: ScenarioId): boolean =>
  scenario === 'typical' || scenario === 'early-pregnancy' || scenario === 'perimenopause';

/** Number of days on the timeline */
export function timelineDays(p: CycleParams): number {
  const length = clampCycleLength(p.cycleLength);
  return p.scenario === 'early-pregnancy' ? length + PREGNANCY_EXTRA_DAYS : length;
}

/** Relative level (0 to 100) of every hormone on a day (fractions of a day are allowed) */
export function levelsAt(p: CycleParams, day: number): Levels {
  const length = clampCycleLength(p.cycleLength);
  const ov = ovulationDay(length);
  const x = day - ov;
  const out: Levels = { fsh: 0, lh: 0, estradiol: 0, progesterone: 0, hcg: 0 };

  if (p.scenario === 'anovulatory') {
    out.fsh = ANOVULATORY.fsh;
    out.lh = ANOVULATORY.lh;
    out.estradiol = ANOVULATORY.estradiol + ANOVULATORY.estradiolSwing * Math.sin((2 * Math.PI * (day - 1)) / length);
    out.progesterone = ANOVULATORY.progesterone;
    return finish(out);
  }
  if (p.scenario === 'combined-contraception') {
    out.fsh = CONTRACEPTION.fsh;
    out.lh = CONTRACEPTION.lh;
    out.estradiol = CONTRACEPTION.estradiol;
    out.progesterone = CONTRACEPTION.progesterone;
    return finish(out);
  }

  const peri = p.scenario === 'perimenopause';
  const pregnant = p.scenario === 'early-pregnancy';
  const follicularDays = ov - 1;
  const riseSigma = Math.max(CURVE.estradiol.riseSigmaMin, follicularDays * CURVE.estradiol.riseSigmaFraction);
  const fshBase = CURVE.fsh.base * (peri ? PERIMENOPAUSE.fshBase : 1);
  const fshEarly = CURVE.fsh.earlyBump * (peri ? PERIMENOPAUSE.fshEarlyBump : 1);
  const lhBase = CURVE.lh.base * (peri ? PERIMENOPAUSE.lhBase : 1);
  const p4Peak = CURVE.progesterone.lutealPeak * (peri ? PERIMENOPAUSE.progesteronePeak : 1);

  // one cycle's contribution, as a function of days from that cycle's ovulation
  const e2 = (d: number) =>
    CURVE.estradiol.follicularPeak * gauss(d, ESTRADIOL_PEAK_OFFSET, d < ESTRADIOL_PEAK_OFFSET ? riseSigma : CURVE.estradiol.fallSigma)
    + CURVE.estradiol.lutealBump * gauss(d, PROGESTERONE_PEAK_OFFSET, CURVE.estradiol.lutealSigma);
  const lh = (d: number) => CURVE.lh.surge * gauss(d, LH_PEAK_OFFSET, CURVE.lh.surgeSigma) - CURVE.lh.lutealDip * gauss(d, PROGESTERONE_PEAK_OFFSET, CURVE.lh.dipSigma);
  const fsh = (d: number) =>
    CURVE.fsh.surge * gauss(d, LH_PEAK_OFFSET, CURVE.fsh.surgeSigma)
    + fshEarly * gauss(d, FSH_EARLY_BUMP_DAY - ov, CURVE.fsh.earlySigma)
    - CURVE.fsh.lutealDip * gauss(d, PROGESTERONE_PEAK_OFFSET, CURVE.fsh.dipSigma);
  const p4 = (d: number) => p4Peak * gauss(d, PROGESTERONE_PEAK_OFFSET, CURVE.progesterone.lutealSigma);

  if (pregnant) {
    // the previous cycle's tail and this cycle; no next cycle follows
    const both = (f: (d: number) => number) => f(x) + f(x + length);
    const after = Math.max(0, x - PROGESTERONE_PEAK_OFFSET);
    if (x <= PROGESTERONE_PEAK_OFFSET) {
      out.estradiol = CURVE.estradiol.base + both(e2);
      out.lh = lhBase + both(lh);
      out.fsh = fshBase + both(fsh);
      out.progesterone = CURVE.progesterone.base + both(p4);
    } else {
      // the corpus luteum is kept going: the luteal values hold (and creep up) instead of falling away
      out.estradiol = CURVE.estradiol.base + CURVE.estradiol.lutealBump + PREGNANCY.estradiolRisePerDay * after;
      out.progesterone = CURVE.progesterone.base + p4Peak + PREGNANCY.progesteroneRisePerDay * after;
      out.lh = lhBase - CURVE.lh.lutealDip;
      out.fsh = fshBase - CURVE.fsh.lutealDip;
    }
    out.hcg = x < IMPLANTATION_DAYS_AFTER_OVULATION ? 0
      : 100 * Math.pow(2, (x - (LUTEAL_PHASE_DAYS + PREGNANCY_EXTRA_DAYS)) / HCG_DOUBLING_DAYS);
    return finish(out);
  }

  // repeating cycle: add the cycle before and the cycle after so the last day runs smoothly into day 1
  const cyclic = (f: (d: number) => number) => f(x - length) + f(x) + f(x + length);
  out.estradiol = CURVE.estradiol.base + cyclic(e2);
  out.lh = lhBase + cyclic(lh);
  out.fsh = fshBase + cyclic(fsh);
  out.progesterone = CURVE.progesterone.base + cyclic(p4);
  return finish(out);
}

function finish(l: Levels): Levels {
  return {
    fsh: round1(clamp(l.fsh, 0, 100)), lh: round1(clamp(l.lh, 0, 100)), estradiol: round1(clamp(l.estradiol, 0, 100)),
    progesterone: round1(clamp(l.progesterone, 0, 100)), hcg: round1(clamp(l.hcg, 0, 100)),
  };
}

/** Points for drawing one hormone across the whole timeline */
export function curve(p: CycleParams, hormone: HormoneId): { day: number; value: number }[] {
  const days = timelineDays(p);
  const points: { day: number; value: number }[] = [];
  for (let i = 0; i <= (days - 1) * SAMPLES_PER_DAY; i++) {
    const day = 1 + i / SAMPLES_PER_DAY;
    points.push({ day, value: levelsAt(p, day)[hormone] });
  }
  return points;
}

/** The whole-number day on which a hormone is highest (first such day) */
export function peakDay(p: CycleParams, hormone: HormoneId): number {
  let best = 1, bestValue = -1;
  for (let d = 1; d <= timelineDays(p); d++) {
    const v = levelsAt(p, d)[hormone];
    if (v > bestValue) { bestValue = v; best = d; }
  }
  return best;
}

export type Trend = 'rises' | 'falls' | 'stays';
export const TREND_LABEL: Record<Trend, string> = { rises: 'It rises', falls: 'It falls', stays: 'It stays about the same' };

/** Direction of change of one hormone between two days, by the model */
export function trendOver(p: CycleParams, hormone: HormoneId, fromDay: number, toDay: number): Trend {
  const change = levelsAt(p, toDay)[hormone] - levelsAt(p, fromDay)[hormone];
  return change > TREND_THRESHOLD ? 'rises' : change < -TREND_THRESHOLD ? 'falls' : 'stays';
}

/** A word for a relative level, for the text read-out */
export function levelWord(value: number): string {
  return value < 1 ? 'not detectable' : value < 15 ? 'low' : value < 40 ? 'moderate' : value < 75 ? 'high' : 'near its peak';
}

// ── Phases ───────────────────────────────────────────────────────────────────────────────────────────────────────
export type PhaseId =
  | 'menstrual' | 'follicular' | 'late-follicular' | 'ovulation' | 'luteal' | 'late-luteal'
  | 'early-pregnancy' | 'no-ovulation' | 'suppressed';

export interface Phase { id: PhaseId; title: string; /** linked text */ text: string }

const PHASE_TEXT: Record<PhaseId, { title: string; text: string }> = {
  menstrual: {
    title: 'Menstrual phase (early follicular)',
    text: 'Estradiol and progesterone are low, so the lining of the [[anat.uterus|uterus]] that was built last cycle is shed. With little ovarian hormone holding it back, the pituitary releases more FSH, which recruits a new group of follicles in the [[anat.ovaries|ovary]].',
  },
  follicular: {
    title: 'Follicular phase (proliferative lining)',
    text: 'The growing follicles make estradiol. Estradiol (with inhibin) feeds back to lower FSH, so only the most sensitive follicle keeps growing: the dominant follicle. Estradiol also regrows the lining.',
  },
  'late-follicular': {
    title: 'Late follicular phase',
    text: 'The dominant follicle pushes estradiol high. Once estradiol has stayed high for about two days, its effect on the hypothalamus and pituitary switches from negative to positive [[phys.hormone-feedback|feedback]], and the LH surge begins.',
  },
  ovulation: {
    title: 'Ovulation',
    text: 'The LH surge makes the dominant follicle release its egg, roughly a day or so after the surge begins. Estradiol dips as the follicle ruptures. What is left of the follicle becomes the corpus luteum. See [[phys.oogenesis]].',
  },
  luteal: {
    title: 'Luteal phase (secretory lining)',
    text: 'The corpus luteum makes progesterone and some estradiol. Progesterone turns the lining secretory, ready for implantation, and together these hormones hold FSH and LH down by negative feedback.',
  },
  'late-luteal': {
    title: 'Late luteal phase',
    text: 'With no hCG signal, the corpus luteum fades after about ten days. Progesterone and estradiol fall, the lining loses its support and will shed, and FSH starts to rise for the next cycle.',
  },
  'early-pregnancy': {
    title: 'Early pregnancy',
    text: 'The implanting embryo makes hCG, which acts on the LH receptor and keeps the corpus luteum working. Progesterone stays high, the lining is kept, FSH and LH stay low and the expected bleed does not come. See [[phys.fertilization-and-implantation]]; later the [[anat.placenta|placenta]] takes over hormone production.',
  },
  'no-ovulation': {
    title: 'No ovulation',
    text: 'Follicles grow and make estradiol, but there is no LH surge, no egg is released and no corpus luteum forms, so progesterone stays low. The lining keeps growing under estradiol alone and sheds at unpredictable times: see [[find.abnormal-vaginal-bleeding]] and [[find.amenorrhea]].',
  },
  suppressed: {
    title: 'Axis held down by the contraceptive',
    text: 'The estrogen and progestogen in the pill, patch or ring give steady negative feedback. GnRH, FSH and LH stay low, no dominant follicle grows, there is no LH surge and no ovulation. The body’s own estradiol and progesterone stay low and the lining stays thin. See [[drug.hormonal-contraceptives]].',
  },
};

/** Days before ovulation at which estradiol feedback is drawn as positive */
export const POSITIVE_FEEDBACK_DAYS = 3;
/** Days after ovulation at which the corpus luteum starts to regress when there is no pregnancy */
export const LUTEAL_REGRESSION_AFTER_DAYS = 10;

export function phaseAt(p: CycleParams, day: number): Phase {
  const id = phaseIdAt(p, day);
  return { id, title: PHASE_TEXT[id].title, text: PHASE_TEXT[id].text };
}

function phaseIdAt(p: CycleParams, day: number): PhaseId {
  if (p.scenario === 'anovulatory') return 'no-ovulation';
  if (p.scenario === 'combined-contraception') return 'suppressed';
  const length = clampCycleLength(p.cycleLength);
  // a repeating cycle wraps; the pregnancy timeline runs on
  const d = p.scenario === 'early-pregnancy' ? day : ((((day - 1) % length) + length) % length) + 1;
  const x = d - ovulationDay(length);
  if (x >= 0 && x < 1) return 'ovulation';
  if (x < 0) {
    if (x >= -POSITIVE_FEEDBACK_DAYS) return 'late-follicular';
    return d <= MENSES_DAYS ? 'menstrual' : 'follicular';
  }
  if (p.scenario === 'early-pregnancy' && x >= IMPLANTATION_DAYS_AFTER_OVULATION) return 'early-pregnancy';
  return x >= LUTEAL_REGRESSION_AFTER_DAYS ? 'late-luteal' : 'luteal';
}

// ── Ovary ────────────────────────────────────────────────────────────────────────────────────────────────────────
export type OvaryStage = 'cohort' | 'dominant-follicle' | 'ovulation' | 'corpus-luteum' | 'regressing-corpus-luteum' | 'corpus-luteum-of-pregnancy' | 'persistent-follicle' | 'quiescent';
export interface OvaryState {
  stage: OvaryStage;
  /** size of the leading follicle, 0 to 1 (0 when there is none) */
  follicleSize: number;
  /** size of the corpus luteum, 0 to 1 (0 when there is none) */
  corpusLuteumSize: number;
  description: string;
}

const OVARY_TEXT: Record<OvaryStage, string> = {
  cohort: 'Several small follicles are growing under FSH. None leads yet.',
  'dominant-follicle': 'One dominant follicle is growing fast and making most of the estradiol; the others are shrinking away.',
  ovulation: 'The dominant follicle has ruptured and released its egg toward the uterine tube.',
  'corpus-luteum': 'The emptied follicle has become the corpus luteum, a temporary gland making progesterone.',
  'regressing-corpus-luteum': 'With no hCG to support it, the corpus luteum is shrinking and its hormone output is falling.',
  'corpus-luteum-of-pregnancy': 'hCG keeps the corpus luteum large and active; it goes on making progesterone.',
  'persistent-follicle': 'Follicles grow part of the way but none ruptures. No egg is released and no corpus luteum forms.',
  quiescent: 'Follicles stay small: with FSH and LH held low, no dominant follicle develops.',
};

export function ovaryAt(p: CycleParams, day: number): OvaryState {
  const length = clampCycleLength(p.cycleLength);
  const ov = ovulationDay(length);
  const make = (stage: OvaryStage, follicleSize: number, corpusLuteumSize: number): OvaryState =>
    ({ stage, follicleSize: round2(follicleSize), corpusLuteumSize: round2(corpusLuteumSize), description: OVARY_TEXT[stage] });
  if (p.scenario === 'combined-contraception') return make('quiescent', 0.15, 0);
  if (p.scenario === 'anovulatory') {
    const t = (day - 1) / Math.max(1, length - 1);
    return t < 0.3 ? make('cohort', lerp(0.15, 0.35, t / 0.3), 0) : make('persistent-follicle', lerp(0.35, 0.6, (t - 0.3) / 0.7), 0);
  }
  const d = p.scenario === 'early-pregnancy' ? day : ((((day - 1) % length) + length) % length) + 1;
  const x = d - ov;
  if (x < 0) {
    const t = (d - 1) / Math.max(1, ov - 1);
    // growth speeds up as the dominant follicle takes over
    const size = 0.15 + 0.85 * t * t;
    return make(t < 0.45 ? 'cohort' : 'dominant-follicle', size, 0);
  }
  if (x < 1) return make('ovulation', 0, 0.3);
  const growing = lerp(0.5, 1, (x - 1) / (PROGESTERONE_PEAK_OFFSET - 1));
  if (p.scenario === 'early-pregnancy' && x >= IMPLANTATION_DAYS_AFTER_OVULATION) return make('corpus-luteum-of-pregnancy', 0, 1);
  if (x < LUTEAL_REGRESSION_AFTER_DAYS) return make('corpus-luteum', 0, growing);
  return make('regressing-corpus-luteum', 0, lerp(1, 0.4, (x - LUTEAL_REGRESSION_AFTER_DAYS) / (LUTEAL_PHASE_DAYS - LUTEAL_REGRESSION_AFTER_DAYS)));
}
const round2 = (v: number) => Math.round(v * 100) / 100;

// ── Endometrium ──────────────────────────────────────────────────────────────────────────────────────────────────
export type EndometriumStage = 'shedding' | 'proliferative' | 'secretory' | 'breaking-down' | 'decidua' | 'unopposed-proliferative' | 'thin';
export interface EndometriumState { stage: EndometriumStage; /** relative thickness, 0 to 100 */ thickness: number; description: string }

const ENDOMETRIUM_TEXT: Record<EndometriumStage, string> = {
  shedding: 'The surface layer of the lining is breaking away and leaving as menstrual blood. The deep layer stays to regrow it.',
  proliferative: 'Estradiol is regrowing the lining: glands and blood vessels lengthen and the layer thickens.',
  secretory: 'Progesterone has made the lining secretory: glands coil and fill, and spiral arteries grow, ready for implantation.',
  'breaking-down': 'Progesterone is falling. The spiral arteries tighten, the surface layer loses its blood supply and is about to shed.',
  decidua: 'Progesterone stays high, so the lining is kept and deepens into the decidua that supports the pregnancy.',
  'unopposed-proliferative': 'Estradiol keeps the lining growing, but with no progesterone it never turns secretory. It becomes thick and fragile and bleeds irregularly.',
  thin: 'Under the steady progestogen effect the lining stays thin and inactive.',
};

export function endometriumAt(p: CycleParams, day: number): EndometriumState {
  const length = clampCycleLength(p.cycleLength);
  const ov = ovulationDay(length);
  const make = (stage: EndometriumStage, thickness: number): EndometriumState =>
    ({ stage, thickness: round1(clamp(thickness, 0, 100)), description: ENDOMETRIUM_TEXT[stage] });
  if (p.scenario === 'combined-contraception') return make('thin', ENDOMETRIUM.thinOnContraception);
  if (p.scenario === 'anovulatory') {
    return make('unopposed-proliferative', lerp(ENDOMETRIUM.anovulatoryStart, ENDOMETRIUM.anovulatoryEnd, (day - 1) / Math.max(1, length - 1)));
  }
  const d = p.scenario === 'early-pregnancy' ? day : ((((day - 1) % length) + length) % length) + 1;
  const x = d - ov;
  if (d < MENSES_DAYS + 1) return make('shedding', lerp(ENDOMETRIUM.beforeShedding, ENDOMETRIUM.afterShedding, (d - 1) / MENSES_DAYS));
  if (x < 0) return make('proliferative', lerp(ENDOMETRIUM.afterShedding, ENDOMETRIUM.atOvulation, (d - MENSES_DAYS - 1) / Math.max(1, ov - MENSES_DAYS - 1)));
  // The day of ovulation still belongs to the proliferative phase: progesterone has only begun to rise, and the first
  // secretory change in the glands appears a day or two later. The lining is called secretory from the next day on.
  if (x <= PROGESTERONE_PEAK_OFFSET) return make(x < 1 ? 'proliferative' : 'secretory', lerp(ENDOMETRIUM.atOvulation, ENDOMETRIUM.secretoryPeak, x / PROGESTERONE_PEAK_OFFSET));
  if (p.scenario === 'early-pregnancy') return make(x >= IMPLANTATION_DAYS_AFTER_OVULATION ? 'decidua' : 'secretory', ENDOMETRIUM.secretoryPeak);
  if (x < LUTEAL_REGRESSION_AFTER_DAYS + 1) return make('secretory', ENDOMETRIUM.secretoryPeak);
  return make('breaking-down', lerp(ENDOMETRIUM.secretoryPeak, ENDOMETRIUM.beforeShedding, (x - LUTEAL_REGRESSION_AFTER_DAYS - 1) / (LUTEAL_PHASE_DAYS - LUTEAL_REGRESSION_AFTER_DAYS - 1)));
}

// ── Feedback arrows ──────────────────────────────────────────────────────────────────────────────────────────────
export type AxisNode = 'hypothalamus' | 'pituitary' | 'ovary' | 'embryo' | 'contraceptive';
export type ArrowId = 'gnrh' | 'gonadotropins' | 'estradiol-negative' | 'estradiol-positive' | 'progesterone-negative' | 'hcg' | 'exogenous';
export interface FeedbackArrow {
  id: ArrowId;
  from: AxisNode;
  to: AxisNode | 'hypothalamus-and-pituitary';
  effect: 'stimulates' | 'inhibits';
  label: string;
  /** true when this signal is the one doing the work at this moment */
  active: boolean;
  /** what the arrow is doing at this moment */
  why: string;
}

export const AXIS_NODE_LABEL: Record<AxisNode, string> = {
  hypothalamus: 'Hypothalamus', pituitary: 'Anterior pituitary', ovary: 'Ovary', embryo: 'Implanting embryo', contraceptive: 'Pill, patch or ring',
};

/** The signals between hypothalamus, pituitary and ovary, with the ones that matter at this moment marked active */
export function feedbackAt(p: CycleParams, day: number): FeedbackArrow[] {
  const phase = phaseIdAt(p, day);
  const suppressed = phase === 'suppressed';
  const pregnant = phase === 'early-pregnancy';
  const surge = phase === 'late-follicular' || phase === 'ovulation';
  const luteal = phase === 'luteal' || phase === 'late-luteal';
  const arrows: FeedbackArrow[] = [
    {
      id: 'gnrh', from: 'hypothalamus', to: 'pituitary', effect: 'stimulates', label: 'GnRH (in pulses)', active: !suppressed && !pregnant,
      why: suppressed ? 'Held low by the contraceptive hormones.'
        : pregnant ? 'Held low by the high progesterone and estradiol of pregnancy.'
          : surge ? 'Pulses come faster and the pituitary responds more strongly: the drive behind the LH surge.'
            : luteal ? 'Pulses are slowed by progesterone.'
              : 'Pulses of gonadotropin-releasing hormone tell the pituitary to release FSH and LH.',
    },
    {
      id: 'gonadotropins', from: 'pituitary', to: 'ovary', effect: 'stimulates', label: 'FSH and LH', active: !suppressed && !pregnant,
      why: suppressed ? 'Too little FSH to grow a dominant follicle and no LH surge to release an egg.'
        : pregnant ? 'Low. The corpus luteum is now being driven by hCG instead of LH.'
          : phase === 'no-ovulation' ? 'FSH and LH are present and follicles grow, but the LH surge never comes.'
            : surge ? 'The LH surge triggers ovulation; a smaller FSH surge comes with it.'
              : luteal ? 'Low, steady LH keeps the corpus luteum working for a limited time.'
                : 'FSH grows the follicles; LH drives the cells that make the raw material for estradiol.',
    },
    {
      id: 'estradiol-negative', from: 'ovary', to: 'hypothalamus-and-pituitary', effect: 'inhibits', label: 'Estradiol (negative feedback)',
      active: phase === 'follicular' || phase === 'no-ovulation' || luteal || pregnant,
      why: phase === 'menstrual' ? 'Weak: estradiol is low, which is why FSH is able to rise.'
        : surge ? 'Overridden for a short time by positive feedback.'
          : suppressed ? 'The body’s own estradiol is low; the contraceptive is providing the feedback instead.'
            : 'Moderate estradiol (with inhibin) holds FSH down, so only the dominant follicle keeps growing.',
    },
    {
      id: 'estradiol-positive', from: 'ovary', to: 'hypothalamus-and-pituitary', effect: 'stimulates', label: 'Estradiol (positive feedback)', active: surge,
      why: surge ? 'High estradiol sustained for about two days flips the feedback to positive and sets off the LH surge.'
        : phase === 'no-ovulation' ? 'Never switches on: estradiol does not reach and hold the level needed, so there is no LH surge.'
          : 'Off. It only switches on when estradiol is high and sustained, just before ovulation.',
    },
    {
      id: 'progesterone-negative', from: 'ovary', to: 'hypothalamus-and-pituitary', effect: 'inhibits', label: 'Progesterone (negative feedback)', active: luteal || pregnant,
      why: luteal || pregnant ? 'Progesterone from the corpus luteum slows GnRH pulses and keeps FSH and LH low, so no new follicle is recruited.'
        : phase === 'no-ovulation' ? 'Absent: with no corpus luteum there is almost no progesterone.'
          : suppressed ? 'The body’s own progesterone is low; the progestogen in the contraceptive does this job.'
            : 'Off: there is no corpus luteum yet, so progesterone is low.',
    },
  ];
  if (p.scenario === 'early-pregnancy') {
    arrows.push({
      id: 'hcg', from: 'embryo', to: 'ovary', effect: 'stimulates', label: 'hCG', active: pregnant,
      why: pregnant ? 'hCG acts like LH on the corpus luteum and rescues it, so progesterone does not fall.'
        : 'Not yet: hCG appears only once the embryo has implanted.',
    });
  }
  if (p.scenario === 'combined-contraception') {
    arrows.push({
      id: 'exogenous', from: 'contraceptive', to: 'hypothalamus-and-pituitary', effect: 'inhibits', label: 'Estrogen and progestogen from the contraceptive', active: true,
      why: 'Steady hormone from outside the body gives constant negative feedback, so the axis never builds toward a surge.',
    });
  }
  return arrows;
}

// ── Scenarios ────────────────────────────────────────────────────────────────────────────────────────────────────
export interface ScenarioChange { hormone: HormoneId | 'lining' | 'ovary'; change: string; why: string }
export interface Scenario {
  id: ScenarioId;
  title: string;
  short: string;
  /** linked text */
  summary: string;
  /** what differs from the typical cycle, and why */
  changes: ScenarioChange[];
  /** what this scenario's drawing leaves out */
  caveat: string;
  seeAlso: string[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'typical', title: 'Typical ovulatory cycle', short: 'Typical cycle',
    summary: 'The reference pattern described in [[phys.menstrual-cycle]]: a follicular phase, an LH surge with ovulation, and a luteal phase that ends in bleeding when no pregnancy begins. The control loop is the [[phys.hpg-axis]].',
    changes: [],
    caveat: 'A 28-day cycle with ovulation on day 14 is a teaching convention, not a norm that every cycle follows.',
    seeAlso: ['phys.menstrual-cycle', 'phys.hpg-axis', 'phys.sex-hormones', 'anat.ovaries', 'anat.uterus'],
  },
  {
    id: 'anovulatory', title: 'A cycle with no ovulation', short: 'No ovulation',
    summary: 'A stretch of time in which no egg is released. It is common in the first years after periods start and in the years before [[phys.puberty-and-menopause|menopause]], and it is a feature of conditions such as [[cond.polycystic-ovary-syndrome]].',
    changes: [
      { hormone: 'lh', change: 'No surge', why: 'Estradiol never reaches and holds the level that flips feedback to positive, so the pituitary never releases the surge.' },
      { hormone: 'progesterone', change: 'Stays low throughout', why: 'Progesterone comes from the corpus luteum, and a corpus luteum forms only after ovulation.' },
      { hormone: 'estradiol', change: 'Wanders at a moderate level, with no sharp peak', why: 'Follicles grow part of the way and make estradiol, but no dominant follicle carries through to ovulation.' },
      { hormone: 'fsh', change: 'No mid-cycle surge', why: 'The small FSH surge is part of the same positive-feedback event as the LH surge.' },
      { hormone: 'lining', change: 'Keeps thickening, never turns secretory', why: 'Estradiol grows the lining; without progesterone nothing stabilizes it, so bleeding is irregular and can be heavy.' },
    ],
    caveat: 'The causes of not ovulating differ, and so do the real hormone patterns (for example LH is often raised in polycystic ovary syndrome, and all the hormones are low when the hypothalamus is suppressed). This drawing shows only what the causes share.',
    seeAlso: ['cond.polycystic-ovary-syndrome', 'find.amenorrhea', 'find.abnormal-vaginal-bleeding', 'cond.infertility'],
  },
  {
    id: 'combined-contraception', title: 'Combined hormonal contraception', short: 'Combined contraception',
    summary: 'A pill, patch or ring that supplies an estrogen and a progestogen: see [[drug.hormonal-contraceptives]]. The curves show the body’s own hormones, not the ones in the product.',
    changes: [
      { hormone: 'fsh', change: 'Low and flat', why: 'Steady estrogen and progestogen give constant negative feedback on the hypothalamus and pituitary.' },
      { hormone: 'lh', change: 'Low and flat, no surge', why: 'The same negative feedback; without a surge there is no ovulation.' },
      { hormone: 'estradiol', change: 'The body’s own estradiol stays low', why: 'With little FSH, no dominant follicle grows to make it.' },
      { hormone: 'progesterone', change: 'The body’s own progesterone stays low', why: 'No ovulation means no corpus luteum.' },
      { hormone: 'lining', change: 'Stays thin', why: 'The progestogen keeps the lining from building up. A bleed in hormone-free days is a withdrawal bleed, not a period that follows ovulation.' },
    ],
    caveat: 'Regimens differ (hormone-free days or none), suppression depends on taking the product as directed, and the withdrawal bleed is not drawn. Progestogen-only methods work differently and are not modelled.',
    seeAlso: ['drug.hormonal-contraceptives', 'drug.emergency-contraception', 'phys.hormone-feedback'],
  },
  {
    id: 'early-pregnancy', title: 'Early pregnancy', short: 'Early pregnancy',
    summary: 'The same cycle up to ovulation, then fertilization and implantation: see [[phys.fertilization-and-implantation]]. The timeline runs two weeks past the day the next bleed would have started. hCG is what a pregnancy test measures: [[lab.hcg]].',
    changes: [
      { hormone: 'hcg', change: 'Appears after implantation and rises steeply', why: 'The outer cells of the implanting embryo make it; early on the level roughly doubles every two to three days.' },
      { hormone: 'progesterone', change: 'Stays high instead of falling', why: 'hCG acts on the LH receptor and keeps the corpus luteum working.' },
      { hormone: 'estradiol', change: 'Stays up and climbs', why: 'The rescued corpus luteum keeps making it; the placenta adds more later.' },
      { hormone: 'fsh', change: 'Stays low, no rise for a next cycle', why: 'Sustained progesterone and estradiol keep up the negative feedback.' },
      { hormone: 'lh', change: 'Stays low', why: 'The same negative feedback. hCG, not LH, now supports the corpus luteum.' },
      { hormone: 'lining', change: 'Kept, not shed', why: 'Progesterone never falls, so the lining is maintained and becomes the decidua.' },
    ],
    caveat: 'Timing of implantation and the rate of hCG rise vary. A rising hCG does not show where a pregnancy is or that it is progressing normally: see [[cond.ectopic-pregnancy]] and [[cond.miscarriage]].',
    seeAlso: ['phys.fertilization-and-implantation', 'lab.hcg', 'phys.placental-function', 'phys.maternal-adaptations-to-pregnancy', 'tool.pregnancy-timeline'],
  },
  {
    id: 'perimenopause', title: 'Perimenopause', short: 'Perimenopause',
    summary: 'The years of transition before the final period: see [[phys.puberty-and-menopause]] and [[find.menopausal-symptoms]]. One possible ovulatory cycle is drawn; in reality cycles in this stage vary widely and some have no ovulation.',
    changes: [
      { hormone: 'fsh', change: 'Higher, most clearly early in the cycle', why: 'Fewer follicles remain, so they make less inhibin and there is less negative feedback on FSH.' },
      { hormone: 'lh', change: 'Somewhat higher baseline', why: 'Less overall ovarian feedback on the pituitary.' },
      { hormone: 'estradiol', change: 'Unpredictable: can still peak high, or be low', why: 'High FSH can drive the remaining follicles hard in one cycle and fail to in the next.' },
      { hormone: 'progesterone', change: 'Lower luteal peak in many cycles', why: 'Ovulation is less reliable and the corpus luteum is often less active.' },
    ],
    caveat: 'A single drawn cycle cannot show the main feature of this stage, which is variation from cycle to cycle. Hormone levels on one day do not diagnose it.',
    seeAlso: ['phys.puberty-and-menopause', 'find.menopausal-symptoms', 'drug.menopausal-hormone-therapy', 'find.abnormal-vaginal-bleeding'],
  },
];

export const SCENARIO_BY_ID: Record<ScenarioId, Scenario> = SCENARIOS.reduce((acc, s) => { acc[s.id] = s; return acc; }, {} as Record<ScenarioId, Scenario>);

// ── Prediction prompts ───────────────────────────────────────────────────────────────────────────────────────────
export interface QuizPrompt {
  id: string;
  scenario: ScenarioId;
  /** all prompts use this cycle length */
  cycleLength: number;
  /** the day the learner is shown */
  day: number;
  hormone: HormoneId;
  /** how many days ahead the question looks */
  horizonDays: number;
  stem: string;
  /** what the model does (the test checks this against trendOver) */
  expected: Trend;
  /** linked text */
  explanation: string;
}

export const TREND_OPTIONS: Trend[] = ['rises', 'falls', 'stays'];

export const QUIZ_PROMPTS: QuizPrompt[] = [
  {
    id: 'follicular-estradiol', scenario: 'typical', cycleLength: 28, day: 8, hormone: 'estradiol', horizonDays: 4, expected: 'rises',
    stem: 'Day 8 of a typical cycle. A dominant follicle has been selected. What happens to estradiol over the next 4 days?',
    explanation: 'The dominant follicle grows quickly and its cells make more and more estradiol, which peaks just before the LH surge.',
  },
  {
    id: 'lh-surge', scenario: 'typical', cycleLength: 28, day: 11, hormone: 'lh', horizonDays: 2, expected: 'rises',
    stem: 'Day 11. Estradiol is high and has been for about two days. What happens to LH over the next 2 days?',
    explanation: 'Sustained high estradiol switches its effect on the hypothalamus and pituitary to positive [[phys.hormone-feedback|feedback]]. The pituitary releases the LH surge that triggers ovulation.',
  },
  {
    id: 'lh-after-surge', scenario: 'typical', cycleLength: 28, day: 14, hormone: 'lh', horizonDays: 2, expected: 'falls',
    stem: 'Day 14: the egg has just been released. What happens to LH over the next 2 days?',
    explanation: 'The surge is brief. Estradiol drops as the follicle ruptures, positive feedback ends, and rising progesterone restores negative feedback.',
  },
  {
    id: 'luteal-progesterone', scenario: 'typical', cycleLength: 28, day: 14, hormone: 'progesterone', horizonDays: 7, expected: 'rises',
    stem: 'Day 14: ovulation. What happens to progesterone over the next 7 days?',
    explanation: 'The emptied follicle becomes the corpus luteum, whose main product is progesterone. It peaks about a week after ovulation.',
  },
  {
    id: 'late-luteal-progesterone', scenario: 'typical', cycleLength: 28, day: 22, hormone: 'progesterone', horizonDays: 5, expected: 'falls',
    stem: 'Day 22 of a typical cycle. No pregnancy has begun. What happens to progesterone over the next 5 days?',
    explanation: 'Without hCG the corpus luteum regresses after about ten days. Progesterone falls, and the lining it was supporting will shed.',
  },
  {
    id: 'late-luteal-fsh', scenario: 'typical', cycleLength: 28, day: 26, hormone: 'fsh', horizonDays: 4, expected: 'rises',
    stem: 'Day 26. Progesterone and estradiol are falling. What happens to FSH over the next 4 days (into the start of the next cycle)?',
    explanation: 'Falling ovarian hormones release the pituitary from negative feedback. FSH rises across the turn of the cycle and recruits the next group of follicles.',
  },
  {
    id: 'anovulatory-progesterone', scenario: 'anovulatory', cycleLength: 28, day: 14, hormone: 'progesterone', horizonDays: 7, expected: 'stays',
    stem: 'A cycle with no ovulation, day 14. What happens to progesterone over the next 7 days?',
    explanation: 'No ovulation means no corpus luteum, and the corpus luteum is the source of progesterone. It stays low, so the lining is never stabilized: [[find.abnormal-vaginal-bleeding]].',
  },
  {
    id: 'contraception-lh', scenario: 'combined-contraception', cycleLength: 28, day: 11, hormone: 'lh', horizonDays: 3, expected: 'stays',
    stem: 'Combined hormonal contraception, day 11. What happens to LH over the next 3 days?',
    explanation: 'Constant negative feedback from the contraceptive hormones keeps LH low. No dominant follicle, no estradiol peak, no surge: [[drug.hormonal-contraceptives]].',
  },
  {
    id: 'pregnancy-progesterone', scenario: 'early-pregnancy', cycleLength: 28, day: 24, hormone: 'progesterone', horizonDays: 6, expected: 'stays',
    stem: 'Early pregnancy, day 24: the embryo implanted about two days ago. What happens to progesterone over the next 6 days?',
    explanation: 'hCG from the embryo keeps the corpus luteum working, so progesterone stays high instead of falling, and the lining is kept. Compare the same days in the typical cycle.',
  },
  {
    id: 'pregnancy-hcg', scenario: 'early-pregnancy', cycleLength: 28, day: 34, hormone: 'hcg', horizonDays: 6, expected: 'rises',
    stem: 'Early pregnancy, day 34: the expected bleed is about a week late. What happens to hCG over the next 6 days?',
    explanation: 'In early pregnancy hCG rises steeply, roughly doubling every two to three days. The rate varies, and the trend alone does not show where the pregnancy is: [[cond.ectopic-pregnancy]].',
  },
];

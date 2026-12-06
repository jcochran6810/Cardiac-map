/**
 * Spirometry lab: a small TEACHING model of one forced breath out and the breath back in.
 *
 * It draws plausible volume–time curves and flow–volume loops from a handful of numbers so a learner can see what
 * the patterns look like and how the report numbers come off the curves. It is not a spirometer, it does not model
 * a real patient's airways, and nothing here may be used to interpret a real test.
 *
 * THE MODEL (all of it):
 *   v = exhaled volume / FVC (0 → 1), r = 1 − v (the fraction still to come out)
 *   expiratory flow = FVC × min(cap, rise(v) × D(r)) × notch(v)                      [L/s]
 *     rise(v) = sqrt(1 − (1 − v/v0)²) for v < v0, else 1          the effort-dependent start (v0 = RISE_FRACTION)
 *     D(r)    = (1/τ) · r^TAIL_EXP · ((1 − s) + s · r^SCOOP_EXP) + p · r^SPIKE_EXP
 *               τ: emptying time constant · s: "scooping" 0–1 (slow-emptying lung units) · p: early effort spike
 *     cap     : a flow ceiling (a flat-topped limb), used when the requested peak is lower than the lungs' own
 *     notch(v): a brief dip, only for the cough artefact
 *   time comes from t(v) = ∫ FVC dv / flow, and the volume–time curve is that relation read the other way.
 *   The solver chooses τ (bisection) so that the volume at 1 s is the requested FEV1, and p or cap so the peak is the
 *   requested PEF. FVC is exact by construction (flow reaches zero at v = 1 in finite time because TAIL_EXP < 1).
 *   If the lungs would still be emptying at MAX_EXPIRATORY_TIME the blow is ended there, as a real test is, and the
 *   requested FVC is the volume out by then.
 *   After flow reaches zero the patient is taken to hold the effort for END_HOLD seconds (the plateau).
 *   A hesitant start adds a dribble first: the first `hesitation` fraction of FVC leaves at HESITATION_FLOW.
 *   inspiratory flow = −min(limit, PIF × sqrt(4·v·(1 − v)))   a symmetrical dome back to full inflation.
 * Time zero is the start of the modelled blow; a real spirometer sets time zero by back-extrapolation.
 */

export const RISE_FRACTION = 0.1;
export const TAIL_EXP = 0.8;
export const SCOOP_EXP = 2;
export const SPIKE_EXP = 12;
/** seconds the effort is held after flow reaches zero (the end-of-test plateau) */
export const END_HOLD = 1;
/** flow during a hesitant start, as a fraction of FVC per second */
export const HESITATION_FLOW = 0.12;
/** fraction of the breath, from the end, integrated with a substitution that removes the end-point singularity */
const TAIL_ZONE = 0.05;
/** cough artefact: where in the breath (fraction of FVC), how wide and how deep the dip in flow is */
const COUGH = { at: 0.32, width: 0.035, depth: 0.85 };
/** the fixed post-bronchodilator ratio the COPD strategy document uses */
export const FIXED_RATIO = 0.7;
/** quality limits taken from the 2019 ATS/ERS standard (src.spirometry-2019) */
export const BEV_LIMIT_FRACTION = 0.05;
export const BEV_LIMIT_LITERS = 0.1;
export const PLATEAU_LITERS = 0.025;
export const MAX_EXPIRATORY_TIME = 15;
/** bronchodilator response as commonly taught for adults (src.gina): both must be met */
export const BDR_PERCENT = 12;
export const BDR_LITERS = 0.2;
/** shape detection used by this model only (not clinical criteria) */
export const PLATEAU_BAND = 0.9;
export const EXP_PLATEAU_MIN = 0.25;
export const INSP_PLATEAU_MIN = 0.6;

export interface SpiroParams {
  /** forced vital capacity, L */
  fvc: number;
  /** volume exhaled in the first second, L */
  fev1: number;
  /** peak expiratory flow, L/s */
  pef: number;
  /** 0 (straight or bulging limb) … 1 (deeply scooped limb) */
  scoop: number;
  /** peak inspiratory flow, L/s */
  pif: number;
  /** a ceiling on inspiratory flow, L/s (a flattened inspiratory limb), or null */
  inspLimit: number | null;
  /** fraction of the breath spent reaching peak flow; larger = a hesitant, submaximal start */
  rise?: number;
  /** fraction of FVC that dribbles out before the real blow begins (a hesitant start) */
  hesitation?: number;
  /** a cough in the first second */
  cough?: boolean;
  /** the patient stops blowing at this time, s */
  stopAt?: number | null;
}

export interface SpiroCurve {
  /** volume–time samples (s, L) with the flow at each (L/s) */
  time: number[];
  volume: number[];
  flowAtTime: number[];
  /** expiratory limb of the loop: exhaled volume (L) and flow (L/s, positive) */
  expVolume: number[];
  expFlow: number[];
  /** inspiratory limb: volume (L, from FVC back to 0) and flow (L/s, negative) */
  inspVolume: number[];
  inspFlow: number[];
  /** what a report would read off these curves */
  measured: { fvc: number; fev1: number; ratio: number; pef: number; pif: number; fet: number; fef2575: number };
  /** seconds until flow reaches zero (before the end-of-test hold) */
  emptyingTime: number;
  /** the lungs were still emptying at the maximum expiratory time, where the blow was ended */
  endedAtTimeLimit: boolean;
  /** false when the requested numbers cannot belong to one blow in this model (the curve is the nearest it can do) */
  feasible: boolean;
  /** the solved internals, for the model register */
  solved: { tau: number; spike: number; cap: number | null };
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

interface Shape { tau: number; p: number; cap: number; s: number; v0: number; hes: number; cough: boolean }

const drive = (r: number, sh: Shape) =>
  (1 / sh.tau) * Math.pow(r, TAIL_EXP) * ((1 - sh.s) + sh.s * Math.pow(r, SCOOP_EXP)) + sh.p * Math.pow(r, SPIKE_EXP);
const riseOf = (v: number, v0: number) => (v >= v0 ? 1 : Math.sqrt(Math.max(0, 1 - (1 - v / v0) * (1 - v / v0))));
const notch = (v: number, sh: Shape) => (sh.cough ? 1 - COUGH.depth * Math.exp(-Math.pow((v - COUGH.at) / COUGH.width, 2)) : 1);
/** normalized expiratory flow (per second, as a fraction of FVC) at exhaled fraction v */
const flowN = (v: number, sh: Shape) => (v <= 0 || v >= 1 ? 0
  : v < sh.hes ? Math.min(sh.cap, HESITATION_FLOW)
    : Math.min(sh.cap, riseOf(v - sh.hes, sh.v0) * drive(1 - v, sh)) * notch(v, sh));

/** the peak of the uncapped limb (scanned; the peak always lies in the first part of the breath) */
function peakN(sh: Shape): number {
  let best = 0;
  const end = Math.min(0.9, sh.v0 * 2 + 0.1);
  for (let i = 1; i <= 160; i++) {
    const v = sh.hes + (end * i) / 160;
    const f = riseOf(v - sh.hes, sh.v0) * drive(1 - v, sh);
    if (f > best) best = f;
  }
  return best;
}

const N_RISE = 48, N_MID = 260, N_TAIL = 48;

/** nodes of the limb: exhaled fraction, time (s) and normalized flow */
function integrate(sh: Shape): { v: number[]; t: number[]; f: number[] } {
  const v: number[] = [0], t: number[] = [0], f: number[] = [0];
  let time = 0;
  if (sh.hes > 0) {
    const fl = Math.min(sh.cap, HESITATION_FLOW);
    for (let i = 1; i <= 6; i++) { time += sh.hes / 6 / fl; v.push((sh.hes * i) / 6); t.push(time); f.push(fl); }
  }
  const vRise = sh.hes + sh.v0;
  // start: v = v0 (1 − cos θ) makes rise(v) = sin θ, which cancels the 1/sqrt singularity at the start
  const dTheta = Math.PI / 2 / N_RISE;
  for (let i = 0; i < N_RISE; i++) {
    const thM = (i + 0.5) * dTheta;
    const vM = sh.hes + sh.v0 * (1 - Math.cos(thM));
    time += (sh.v0 * Math.sin(thM) * dTheta) / flowN(vM, sh);
    const vE = sh.hes + sh.v0 * (1 - Math.cos((i + 1) * dTheta));
    v.push(vE); t.push(time); f.push(flowN(vE, sh));
  }
  const vTail = 1 - TAIL_ZONE;
  const dv = (vTail - vRise) / N_MID;
  for (let i = 0; i < N_MID; i++) {
    time += dv / flowN(vRise + (i + 0.5) * dv, sh);
    const vE = vRise + (i + 1) * dv;
    v.push(vE); t.push(time); f.push(flowN(vE, sh));
  }
  // end: r = TAIL_ZONE · u^a with a = 1/(1 − TAIL_EXP) makes the integrand smooth down to r = 0
  const a = 1 / (1 - TAIL_EXP);
  const du = 1 / N_TAIL;
  for (let i = 0; i < N_TAIL; i++) {
    const uM = 1 - (i + 0.5) * du;
    const rM = TAIL_ZONE * Math.pow(uM, a);
    time += (TAIL_ZONE * a * Math.pow(uM, a - 1) * du) / flowN(1 - rM, sh);
    const uE = 1 - (i + 1) * du;
    const vE = i === N_TAIL - 1 ? 1 : 1 - TAIL_ZONE * Math.pow(uE, a);
    v.push(vE); t.push(time); f.push(flowN(vE, sh));
  }
  return { v, t, f };
}

/** linear interpolation of ys at x in the rising xs */
function interp(xs: number[], ys: number[], x: number): number {
  if (x <= xs[0]) return ys[0];
  const n = xs.length;
  if (x >= xs[n - 1]) return ys[n - 1];
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (xs[mid] <= x) lo = mid; else hi = mid;
  }
  const span = xs[hi] - xs[lo];
  return span <= 0 ? ys[hi] : ys[lo] + ((ys[hi] - ys[lo]) * (x - xs[lo])) / span;
}

/** the spike or the cap that gives the requested peak for this time constant */
function shapeFor(tau: number, peakTarget: number, s: number, v0: number, hes: number, cough: boolean): Shape {
  const base: Shape = { tau, p: 0, cap: Infinity, s, v0, hes, cough };
  const natural = peakN(base);
  if (peakTarget <= natural) return { ...base, cap: peakTarget };
  let lo = 0, hi = peakTarget * 4;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2;
    if (peakN({ ...base, p: mid }) < peakTarget) lo = mid; else hi = mid;
  }
  return { ...base, p: (lo + hi) / 2 };
}

/** Generate the curves for one maneuver */
export function generateSpirometry(input: SpiroParams): SpiroCurve {
  const fvc = Math.max(0.3, input.fvc);
  const fev1 = clamp(input.fev1, 0.05, fvc);
  const pef = Math.max(0.2, input.pef);
  const s = clamp(input.scoop, 0, 0.95);
  const v0 = clamp(input.rise ?? RISE_FRACTION, 0.04, 0.45);
  const hes = clamp(input.hesitation ?? 0, 0, 0.2);
  const cough = !!input.cough;
  const ratioTarget = fev1 / fvc;
  const peakTarget = pef / fvc;

  // One candidate time constant. A blow that would outlast MAX_EXPIRATORY_TIME is ended there, and FVC is the volume
  // out by then (vEnd < 1 of the lung's own emptying), so the peak target is rescaled until the two agree.
  const at1s = (tau: number) => {
    let vEnd = 1;
    let sh = shapeFor(tau, peakTarget, s, v0, hes, cough);
    let g = integrate(sh);
    for (let k = 0; k < 3; k++) {
      const ve = g.t[g.t.length - 1] > MAX_EXPIRATORY_TIME ? interp(g.t, g.v, MAX_EXPIRATORY_TIME) : 1;
      const done = Math.abs(ve - vEnd) < 1e-4;
      vEnd = ve;
      if (done) break;
      sh = shapeFor(tau, peakTarget * vEnd, s, v0, hes, cough);
      g = integrate(sh);
    }
    return { sh, g, vEnd, v1: interp(g.t, g.v, 1) / vEnd };
  };
  // a longer time constant always empties less in the first second: bisection on log τ
  let lo = Math.log(0.02), hi = Math.log(80);
  let best = at1s(Math.exp((lo + hi) / 2));
  for (let i = 0; i < 34; i++) {
    const mid = (lo + hi) / 2;
    best = at1s(Math.exp(mid));
    if (Math.abs(best.v1 - ratioTarget) < 1e-5) break;
    if (best.v1 > ratioTarget) lo = mid; else hi = mid;
  }
  const { sh, g } = best;
  const scale = fvc / best.vEnd; // liters per unit of the lung's own emptying
  const tOwn = g.t[g.t.length - 1];
  const truncated = tOwn > MAX_EXPIRATORY_TIME;
  const tEmpty = truncated ? MAX_EXPIRATORY_TIME : tOwn;
  const stop = input.stopAt && input.stopAt > 0 && input.stopAt < tEmpty ? input.stopAt : null;
  const fet = stop ?? (truncated ? MAX_EXPIRATORY_TIME : tOwn + END_HOLD);
  const vEnd = stop ? interp(g.t, g.v, stop) : best.vEnd;
  const cut = stop !== null || truncated;

  // volume–time samples
  const time: number[] = [], volume: number[] = [], flowAtTime: number[] = [];
  const dt = fet > 8 ? 0.02 : 0.01;
  const steps = Math.floor(fet / dt + 1e-9);
  for (let i = 0; i <= steps; i++) {
    const tt = i * dt;
    const vv = Math.min(vEnd, interp(g.t, g.v, tt));
    time.push(tt); volume.push(scale * vv); flowAtTime.push(scale * flowN(vv, sh));
  }
  if (time[time.length - 1] < fet - 1e-9) { time.push(fet); volume.push(scale * vEnd); flowAtTime.push(cut ? scale * flowN(vEnd, sh) : 0); }

  // expiratory limb from the integration nodes (so the peak is exact), cut where the blow ended
  const expVolume: number[] = [], expFlow: number[] = [];
  let peak = 0;
  for (let i = 0; i < g.v.length; i++) {
    if (g.v[i] > vEnd) break;
    expVolume.push(scale * g.v[i]); expFlow.push(scale * g.f[i]);
    if (g.f[i] > peak) peak = g.f[i];
  }
  if (cut) { expVolume.push(scale * vEnd); expFlow.push(scale * flowN(vEnd, sh)); expVolume.push(scale * vEnd); expFlow.push(0); }

  // inspiratory limb back from the end of the blow
  const fvcMeasured = scale * vEnd;
  const pif = Math.max(0.2, input.pif);
  const limit = input.inspLimit && input.inspLimit > 0 ? input.inspLimit : Infinity;
  const inspVolume: number[] = [], inspFlow: number[] = [];
  let pifMeasured = 0;
  for (let i = 0; i <= 80; i++) {
    const x = 1 - i / 80;
    const fl = Math.min(limit, pif * Math.sqrt(Math.max(0, 4 * x * (1 - x))));
    inspVolume.push(fvcMeasured * x); inspFlow.push(-fl);
    if (fl > pifMeasured) pifMeasured = fl;
  }

  const fev1Measured = scale * Math.min(vEnd, interp(g.t, g.v, 1));
  const t25 = interp(g.v, g.t, 0.25 * vEnd), t75 = interp(g.v, g.t, 0.75 * vEnd);
  const pefMeasured = scale * peak;
  return {
    time, volume, flowAtTime, expVolume, expFlow, inspVolume, inspFlow,
    measured: {
      fvc: fvcMeasured, fev1: fev1Measured, ratio: fev1Measured / fvcMeasured, pef: pefMeasured, pif: pifMeasured, fet,
      fef2575: t75 > t25 ? (0.5 * fvcMeasured) / (t75 - t25) : 0,
    },
    emptyingTime: stop ?? tEmpty,
    endedAtTimeLimit: truncated && stop === null,
    feasible: Math.abs(best.v1 - ratioTarget) <= 0.01 * ratioTarget && Math.abs(pefMeasured - pef) <= 0.01 * pef,
    solved: { tau: sh.tau, spike: sh.p, cap: sh.cap === Infinity ? null : sh.cap * scale },
  };
}

// ── quality of the maneuver ────────────────────────────────────────────────────────────────────────────────────────

export type QualityProblem = 'hesitant-start' | 'cough' | 'early-termination';
export interface QualityReport {
  acceptable: boolean;
  problems: QualityProblem[];
  /** back-extrapolated volume, L, and the limit it is held to */
  bev: number;
  bevLimit: number;
  /** volume still being exhaled in the last second, L */
  lastSecondVolume: number;
}

export const QUALITY_TEXT: Record<QualityProblem, { title: string; text: string }> = {
  'hesitant-start': {
    title: 'Slow, hesitant start',
    text: 'The blow builds up slowly instead of exploding out, so the peak is low and rounded and the first-second volume is not a true FEV1. The 2019 standard checks this with the back-extrapolated volume (no more than 5% of FVC or 0.100 L, whichever is greater).',
  },
  cough: {
    title: 'Cough in the first second',
    text: 'A cough interrupts the flow during the first second, so FEV1 from this blow cannot be trusted.',
  },
  'early-termination': {
    title: 'Stopped too early',
    text: 'The patient stopped while air was still coming out: the volume–time curve has no plateau and the loop drops straight to zero. FVC is underestimated, which pushes FEV1/FVC falsely high and can imitate a restrictive pattern.',
  },
};

/** Check one maneuver the way a technologist would look at it: the start, the first second and the end */
export function assessQuality(c: SpiroCurve): QualityReport {
  const problems: QualityProblem[] = [];
  // back-extrapolation: the tangent at peak flow, carried back to zero volume, gives the new time zero
  let iPeak = 0;
  for (let i = 1; i < c.time.length; i++) if (c.flowAtTime[i] > c.flowAtTime[iPeak]) iPeak = i;
  const peak = c.flowAtTime[iPeak];
  const t0 = peak > 0 ? c.time[iPeak] - c.volume[iPeak] / peak : 0;
  const bev = t0 > 0 ? interp(c.time, c.volume, t0) : 0;
  const bevLimit = Math.max(BEV_LIMIT_FRACTION * c.measured.fvc, BEV_LIMIT_LITERS);
  if (bev > bevLimit) problems.push('hesitant-start');
  // cough: after the peak, within the first second, flow dips and then climbs again
  let low = peak, rebound = 0;
  for (let i = iPeak; i < c.time.length && c.time[i] <= 1; i++) {
    const fl = c.flowAtTime[i];
    if (fl < low) low = fl;
    if (fl - low > rebound) rebound = fl - low;
  }
  if (rebound > 0.1 * peak) problems.push('cough');
  // end of the blow: a plateau (almost no volume in the last second) or the maximum time
  const n = c.time.length;
  const fet = c.time[n - 1];
  const lastSecondVolume = c.volume[n - 1] - interp(c.time, c.volume, Math.max(0, fet - 1));
  if (fet < MAX_EXPIRATORY_TIME && (lastSecondVolume > PLATEAU_LITERS || fet < 1)) problems.push('early-termination');
  return { acceptable: problems.length === 0, problems, bev, bevLimit, lastSecondVolume };
}

// ── loop shape ─────────────────────────────────────────────────────────────────────────────────────────────────────

export interface LoopShape {
  /** fraction of the breath out during which flow stays within 10% of its peak */
  expPlateauFraction: number;
  inspPlateauFraction: number;
  expFlat: boolean;
  inspFlat: boolean;
}

function plateauFraction(vol: number[], flow: number[]): number {
  let peak = 0;
  for (let i = 0; i < flow.length; i++) peak = Math.max(peak, Math.abs(flow[i]));
  if (peak <= 0) return 0;
  let span = 0, total = 0;
  for (let i = 1; i < vol.length; i++) {
    const w = Math.abs(vol[i] - vol[i - 1]);
    total += w;
    if ((Math.abs(flow[i]) + Math.abs(flow[i - 1])) / 2 >= PLATEAU_BAND * peak) span += w;
  }
  return total > 0 ? span / total : 0;
}

/** Is either limb of the loop flat-topped? (a model-only rule of thumb, not a clinical criterion) */
export function loopShape(c: SpiroCurve): LoopShape {
  const e = plateauFraction(c.expVolume, c.expFlow), i = plateauFraction(c.inspVolume, c.inspFlow);
  return { expPlateauFraction: e, inspPlateauFraction: i, expFlat: e >= EXP_PLATEAU_MIN, inspFlat: i >= INSP_PLATEAU_MIN };
}

// ── predicted values (illustrative) ────────────────────────────────────────────────────────────────────────────────

export type Sex = 'female' | 'male';
export const HEIGHT_BANDS = ['150–159 cm', '160–169 cm', '170–179 cm', '180–189 cm'] as const;
export const AGE_BANDS = ['20–39 years', '40–59 years', '60–79 years'] as const;

export const PREDICTED_NOTE =
  'Illustrative values for teaching, for adults by sex, height band and age band. Real laboratories use population reference equations such as GLI, which give a predicted value and a lower limit of normal (the 5th percentile) for the exact age, height and sex.';

/** [FVC, FEV1] in liters for each height band (rows) and age band (columns). ILLUSTRATIVE, not a reference equation. */
const TABLE: Record<Sex, [number, number][][]> = {
  female: [
    [[3.3, 2.9], [3.0, 2.5], [2.5, 1.9]],
    [[3.9, 3.4], [3.5, 2.9], [2.9, 2.2]],
    [[4.5, 3.9], [4.1, 3.3], [3.4, 2.6]],
    [[5.1, 4.4], [4.6, 3.7], [3.9, 3.0]],
  ],
  male: [
    [[4.0, 3.4], [3.6, 2.9], [3.1, 2.3]],
    [[4.6, 3.9], [4.2, 3.4], [3.6, 2.7]],
    [[5.3, 4.4], [4.8, 3.8], [4.1, 3.1]],
    [[6.0, 5.0], [5.5, 4.3], [4.7, 3.5]],
  ],
};
/** illustrative simplifications for the lower limits of normal: 80% of predicted for the volumes, predicted − 0.10 for the ratio */
export const LLN_VOLUME_FACTOR = 0.8;
export const LLN_RATIO_OFFSET = 0.1;
/** illustrative peak flows for the overlay curve only: predicted PEF = 2 × predicted FEV1 (L/s), PIF = 0.72 × PEF */
export const PEF_PER_FEV1 = 2;
export const PIF_PER_PEF = 0.72;

export interface Predicted {
  fvc: number; fev1: number; ratio: number;
  fvcLln: number; fev1Lln: number; ratioLln: number;
  /** where the numbers came from, shown next to them */
  label: string;
  illustrative: true;
}

/** Predicted values typed by the learner (or taken from a table row): the lower limits use the labelled simplifications unless given */
export function predictedFrom(fvc: number, fev1: number, label: string, ratioLln?: number): Predicted {
  const ratio = fev1 / fvc;
  return {
    fvc, fev1, ratio, fvcLln: fvc * LLN_VOLUME_FACTOR, fev1Lln: fev1 * LLN_VOLUME_FACTOR,
    ratioLln: ratioLln ?? Math.round((ratio - LLN_RATIO_OFFSET) * 100) / 100, label, illustrative: true,
  };
}

export function illustrativePredicted(sex: Sex, heightBand: number, ageBand: number): Predicted {
  const h = clamp(Math.round(heightBand), 0, HEIGHT_BANDS.length - 1), a = clamp(Math.round(ageBand), 0, AGE_BANDS.length - 1);
  const [fvc, fev1] = TABLE[sex][h][a];
  return predictedFrom(fvc, fev1, `Illustrative: adult ${sex}, ${HEIGHT_BANDS[h]}, ${AGE_BANDS[a]}`);
}

/** The "expected" curve drawn behind the measured one */
export function predictedParams(p: Predicted): SpiroParams {
  const pef = PEF_PER_FEV1 * p.fev1;
  return { fvc: p.fvc, fev1: p.fev1, pef, scoop: 0.15, pif: PIF_PER_PEF * pef, inspLimit: null };
}

// ── interpretation ─────────────────────────────────────────────────────────────────────────────────────────────────

export type SpiroPattern =
  | 'normal' | 'obstruction' | 'restriction-pattern' | 'mixed'
  | 'variable-extrathoracic' | 'variable-intrathoracic' | 'fixed-upper-airway' | 'unacceptable';

export const PATTERN_LABEL: Record<SpiroPattern, string> = {
  normal: 'Normal spirometry',
  obstruction: 'Obstruction',
  'restriction-pattern': 'Restrictive pattern (not confirmed)',
  mixed: 'Obstruction with a low FVC (possible mixed pattern)',
  'variable-extrathoracic': 'Variable extrathoracic upper airway obstruction',
  'variable-intrathoracic': 'Variable intrathoracic large airway obstruction',
  'fixed-upper-airway': 'Fixed upper airway obstruction',
  unacceptable: 'Unacceptable maneuver: repeat, do not interpret',
};
export const PATTERNS = Object.keys(PATTERN_LABEL) as SpiroPattern[];

export interface SeverityBand { id: 'mild' | 'moderate' | 'severe' | 'very-severe'; words: string; range: string }
/** GOLD's grading of airflow obstruction in COPD by post-bronchodilator FEV1 as a percentage of predicted (src.gold) */
export const SEVERITY_BANDS: SeverityBand[] = [
  { id: 'mild', words: 'mild', range: '80% of predicted or more' },
  { id: 'moderate', words: 'moderate', range: '50% to 79% of predicted' },
  { id: 'severe', words: 'severe', range: '30% to 49% of predicted' },
  { id: 'very-severe', words: 'very severe', range: 'below 30% of predicted' },
];
export function severityBand(fev1PercentPredicted: number): SeverityBand {
  const p = Math.round(fev1PercentPredicted);
  return SEVERITY_BANDS[p >= 80 ? 0 : p >= 50 ? 1 : p >= 30 ? 2 : 3];
}

export interface InterpretInput {
  fev1: number;
  fvc: number;
  predicted: Predicted;
  /** values after an inhaled bronchodilator, when the test was repeated */
  post?: { fev1: number; fvc: number };
  /** from assessQuality; an unacceptable maneuver is never interpreted */
  quality?: QualityReport;
  /** from loopShape; flat-topped limbs are read before the numbers */
  shape?: LoopShape;
}

export interface InterpretStep { title: string; text: string; sources?: string[] }
export interface Interpretation {
  pattern: SpiroPattern;
  label: string;
  ratio: number;
  fev1Percent: number;
  fvcPercent: number;
  /** the two conventions for "is the ratio low?", always both reported */
  criteria: {
    lln: { threshold: number; obstructed: boolean };
    /** obstructed: this blow's ratio against 0.70; afterBronchodilator: the repeat blow's, when there is one (the value GOLD uses) */
    fixed: { threshold: number; obstructed: boolean; afterBronchodilator: boolean | null };
    agree: boolean;
  };
  severity: (SeverityBand & { source: 'src.gold' }) | null;
  bronchodilator: { changeLiters: number; changePercent: number; significant: boolean; ratioAfter: number } | null;
  /** linked text, in reading order */
  steps: InterpretStep[];
}

const pct = (x: number) => `${Math.round(x)}%`;
const f2 = (x: number) => x.toFixed(2);

/**
 * Read a set of results in the order a report is read: quality, loop shape, the ratio (both conventions), FVC,
 * severity, bronchodilator response. The pattern follows the lower limit of normal; the fixed ratio is reported
 * beside it, and the text says so when the two disagree.
 */
export function interpretSpirometry(input: InterpretInput): Interpretation {
  const { fev1, fvc, predicted: pred, post, quality, shape } = input;
  const ratio = fev1 / fvc;
  const fev1Percent = (fev1 / pred.fev1) * 100, fvcPercent = (fvc / pred.fvc) * 100;
  const llnObstructed = ratio < pred.ratioLln;
  const fixedObstructed = ratio < FIXED_RATIO;
  const postRatio = post ? post.fev1 / post.fvc : null;
  const persists = postRatio === null ? null : postRatio < FIXED_RATIO;
  const criteria: Interpretation['criteria'] = {
    lln: { threshold: pred.ratioLln, obstructed: llnObstructed },
    fixed: { threshold: FIXED_RATIO, obstructed: fixedObstructed, afterBronchodilator: persists },
    agree: llnObstructed === fixedObstructed,
  };
  const steps: InterpretStep[] = [];
  const base = { ratio, fev1Percent, fvcPercent, criteria };

  // 1 quality
  if (quality && !quality.acceptable) {
    steps.push({
      title: 'Step 1: quality. Not acceptable',
      text: `${quality.problems.map((p) => `${QUALITY_TEXT[p].title}. ${QUALITY_TEXT[p].text}`).join(' ')} An unacceptable blow is repeated with coaching, not interpreted: the numbers below are shown only so you can see how they mislead. See [[proc.spirometry#how-it-works|how spirometry is read]].`,
      sources: ['src.spirometry-2019'],
    });
    return { ...base, pattern: 'unacceptable', label: PATTERN_LABEL.unacceptable, severity: null, bronchodilator: null, steps };
  }
  steps.push({
    title: 'Step 1: quality',
    text: 'The blow has a sharp start, no cough in the first second and a plateau at the end, so it can be read. A real test needs at least three acceptable blows whose best two FVC and FEV1 values agree closely; one curve is never a test.',
    sources: ['src.spirometry-2019'],
  });

  // 2 loop shape: large-airway patterns are read from the shape, not from the numbers
  if (shape && (shape.expFlat || shape.inspFlat)) {
    const pattern: SpiroPattern = shape.expFlat && shape.inspFlat ? 'fixed-upper-airway' : shape.inspFlat ? 'variable-extrathoracic' : 'variable-intrathoracic';
    const why = pattern === 'fixed-upper-airway'
      ? 'Both limbs are flat-topped: flow is capped breathing out and breathing in, as with a narrowing that does not change size with the breath (a fixed stenosis of the trachea, for example).'
      : pattern === 'variable-extrathoracic'
        ? 'Only the inspiratory limb is flat-topped. A floppy narrowing outside the chest (at the larynx or upper trachea) is sucked inward during a forced breath in and blown open during the breath out.'
        : 'Only the expiratory limb is flat-topped. A floppy narrowing inside the chest is squeezed by the positive pressure around it during a forced breath out and pulled open during the breath in.';
    steps.push({
      title: 'Step 2: shape of the loop. A flat-topped limb',
      text: `${why} This points to [[cond.upper-airway-obstruction|large airway obstruction]], which the FEV1/FVC ratio (${f2(ratio)}) can miss or mislabel. A submaximal effort can also flatten the expiratory limb, so the finding counts only if it repeats on well-performed blows. It needs clinical assessment and usually imaging or [[proc.bronchoscopy|endoscopy]]; [[find.stridor|stridor]] or distress is an emergency, not a reason for spirometry.`,
      sources: ['src.spirometry-2019'],
    });
    return { ...base, pattern, label: PATTERN_LABEL[pattern], severity: null, bronchodilator: null, steps };
  }
  steps.push({ title: 'Step 2: shape of the loop', text: 'Neither limb is flat-topped, so there is no sign of a large airway narrowing. Go on to the numbers.' });

  // 3 the ratio, by both conventions
  const fixedPhrase = postRatio !== null
    ? `the fixed 0.70, it is ${fixedObstructed ? 'below' : 'not below'}; after the bronchodilator, which is the value the COPD strategy document uses, the ratio is ${f2(postRatio)} (${persists ? 'still below 0.70' : 'not below 0.70'})`
    : `the fixed 0.70, it is ${fixedObstructed ? 'below' : 'not below'} (the COPD strategy document applies 0.70 to the ratio after a bronchodilator; this is a pre-bronchodilator value)`;
  let ratioText = `FEV1/FVC is ${f2(ratio)}. Lower limit of normal for this person (illustrative): ${f2(pred.ratioLln)}, so by that convention the ratio is ${llnObstructed ? 'low: airflow obstruction' : 'not low'}. By the other convention, ${fixedPhrase}.`;
  if (!criteria.agree) {
    ratioText += llnObstructed
      ? ' The two conventions disagree here: the ratio is below this person’s lower limit of normal but above 0.70. This happens mostly in younger adults, in whom a fixed 0.70 can miss obstruction.'
      : ' The two conventions disagree here: the ratio is below 0.70 but not below this person’s lower limit of normal. The ratio falls with healthy aging, so a fixed 0.70 can label older adults without disease as obstructed.';
    ratioText += ' Neither is "the" answer: laboratories that follow the technical standards report against the lower limit of normal, while the [[cond.copd|COPD]] strategy document uses the fixed post-bronchodilator ratio for simplicity. A report should say which was used.';
  }
  steps.push({ title: 'Step 3: the ratio, by two conventions', text: ratioText, sources: ['src.spirometry-2019', 'src.gold'] });

  // 4 FVC
  const fvcLow = fvc < pred.fvcLln;
  let pattern: SpiroPattern;
  if (llnObstructed && fvcLow) {
    pattern = 'mixed';
    steps.push({
      title: 'Step 4: FVC. Low as well',
      text: `FVC is ${pct(fvcPercent)} of predicted, below the lower limit of normal, together with a low ratio. That can be a mixed obstructive and restrictive problem, but more often in obstruction it is trapped air: gas that cannot be exhaled raises residual volume and squeezes the FVC. Only measured [[phys.lung-volumes|lung volumes]] (total lung capacity) can tell the two apart.`,
      sources: ['src.spirometry-2019'],
    });
  } else if (llnObstructed) {
    pattern = 'obstruction';
    steps.push({
      title: 'Step 4: FVC',
      text: `FVC is ${pct(fvcPercent)} of predicted, within the normal range. With the low ratio this is an obstructive pattern: narrowed airways slow emptying, so FEV1 falls more than FVC (see [[phys.compliance-and-resistance|airway resistance]]). Common causes are [[cond.asthma|asthma]] and [[cond.copd|COPD]].`,
    });
  } else if (fvcLow) {
    pattern = 'restriction-pattern';
    steps.push({
      title: 'Step 4: FVC. Low with a preserved ratio',
      text: `FVC is ${pct(fvcPercent)} of predicted, below the lower limit of normal, with a normal or high ratio. This suggests restriction (small or stiff lungs such as [[cond.interstitial-lung-disease|interstitial lung disease]], a stiff chest wall, weak muscles), but spirometry cannot confirm it: true restriction means a low total lung capacity, which needs [[phys.lung-volumes|lung-volume measurement]]. A blow that ended early gives the same numbers.`,
      sources: ['src.spirometry-2019'],
    });
  } else {
    pattern = 'normal';
    steps.push({
      title: 'Step 4: FVC',
      text: `FVC is ${pct(fvcPercent)} of predicted and FEV1 ${pct(fev1Percent)}, both within the normal range. Spirometry is normal. Normal spirometry between attacks does not exclude [[cond.asthma|asthma]].`,
    });
  }

  // 5 severity, in words, only where the ratio is low
  let severity: Interpretation['severity'] = null;
  if (pattern === 'obstruction' || pattern === 'mixed') {
    const graded = post ? (post.fev1 / pred.fev1) * 100 : fev1Percent;
    if (post && persists === false) {
      steps.push({
        title: 'Step 5: how severe',
        text: `FEV1 was ${pct(fev1Percent)} of predicted before the bronchodilator and ${pct(graded)} after it. The GOLD severity bands grade obstruction that persists after a bronchodilator (ratio below 0.70); here the ratio recovers, so no band is given.`,
        sources: ['src.gold'],
      });
    } else {
      severity = { ...severityBand(graded), source: 'src.gold' };
      steps.push({
        title: 'Step 5: how severe',
        text: `${post ? 'Post-bronchodilator ' : ''}FEV1 is ${pct(graded)} of predicted. In the GOLD grading of airflow obstruction in COPD (post-bronchodilator FEV1, in people whose ratio is below 0.70) that is the ${severity.words} band (${severity.range}).${post ? '' : ' This is a pre-bronchodilator value, so the band is only indicative.'} The band describes the airflow number only: it does not measure symptoms or risk, and it was written for COPD, not for every cause of obstruction.`,
        sources: ['src.gold'],
      });
    }
  }

  // 6 bronchodilator response
  let bronchodilator: Interpretation['bronchodilator'] = null;
  if (post) {
    const dFev1 = post.fev1 - fev1, dFvc = post.fvc - fvc;
    const pFev1 = (dFev1 / fev1) * 100, pFvc = (dFvc / fvc) * 100;
    const significant = (pFev1 >= BDR_PERCENT && dFev1 >= BDR_LITERS) || (pFvc >= BDR_PERCENT && dFvc >= BDR_LITERS);
    bronchodilator = { changeLiters: dFev1, changePercent: pFev1, significant, ratioAfter: post.fev1 / post.fvc };
    const after = post.fev1 / post.fvc;
    steps.push({
      title: 'Step 6: after the bronchodilator',
      text: `FEV1 changed by ${dFev1 >= 0 ? '+' : ''}${f2(dFev1)} L (${pFev1 >= 0 ? '+' : ''}${pct(pFev1)}). The commonly taught adult threshold for a significant response is a rise in FEV1 or FVC of at least 12% and 200 mL from baseline; newer interpretation standards express the change relative to the predicted value instead. This response is ${significant ? 'significant' : 'not significant'}. ${
        significant
          ? `Reversible obstruction supports [[cond.asthma|asthma]] when the history fits${after >= Math.max(pred.ratioLln, FIXED_RATIO) ? ', and here the ratio returns to normal' : ', although the ratio stays low here, which can also be seen in COPD'}.`
          : `Obstruction that persists after a bronchodilator (ratio ${f2(after)}) is what confirms [[cond.copd|COPD]] in a person with symptoms and exposure; a small response on one day does not exclude asthma or mean that bronchodilators will not help symptoms.`
      } The test drug is usually a short-acting bronchodilator such as [[albuterol]].`,
      sources: ['src.gina', 'src.gold'],
    });
  }

  return { ...base, pattern, label: PATTERN_LABEL[pattern], severity, bronchodilator, steps };
}

/** Everything the lab shows for one set of sliders */
export function readManeuver(params: SpiroParams, predicted: Predicted, postParams?: SpiroParams) {
  const curve = generateSpirometry(params);
  const post = postParams ? generateSpirometry(postParams) : null;
  const quality = assessQuality(curve);
  const shape = loopShape(curve);
  const interpretation = interpretSpirometry({
    fev1: curve.measured.fev1, fvc: curve.measured.fvc, predicted, quality, shape,
    post: post ? { fev1: post.measured.fev1, fvc: post.measured.fvc } : undefined,
  });
  return { curve, post, quality, shape, interpretation };
}

// ── presets ────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface SpiroPreset {
  id: string;
  title: string;
  group: 'Patterns' | 'Large airway' | 'Quality problems';
  /** the pattern the interpretation function must return for it */
  pattern: SpiroPattern;
  /** honest description: what the curve shows and what it cannot tell you (linked text) */
  description: string;
  /** one sentence describing the loop's shape, for the text alternative and the quiz feedback */
  shapeText: string;
  /** the illustrative person the predicted values are for: sex, height band, age band */
  person: { sex: Sex; heightBand: number; ageBand: number };
  params: SpiroParams;
  /** the repeat blow after a bronchodilator, where the preset shows one */
  post?: SpiroParams;
  sources: string[];
}

const MAN: SpiroPreset['person'] = { sex: 'male', heightBand: 2, ageBand: 1 }; // predicted FVC 4.8 L, FEV1 3.8 L

export const SPIRO_PRESETS: SpiroPreset[] = [
  {
    id: 'normal', title: 'Normal', group: 'Patterns', pattern: 'normal', person: MAN,
    description: 'A healthy blow: flow jumps to a sharp peak almost at once, then falls in a nearly straight line as the lungs empty. About four-fifths of the breath leaves in the first second. Normal spirometry does not exclude [[cond.asthma|asthma]] between attacks.',
    shapeText: 'A tall triangle: a sharp early peak and a nearly straight descent to zero flow at the full volume, with a rounded inspiratory dome below.',
    params: { fvc: 4.8, fev1: 3.8, pef: 7.6, scoop: 0.15, pif: 5.6, inspLimit: null },
    sources: ['src.spirometry-2019'],
  },
  {
    id: 'normal-small', title: 'Normal, smaller person', group: 'Patterns', pattern: 'normal', person: { sex: 'female', heightBand: 0, ageBand: 0 },
    description: 'Every number is smaller than in the first example, and every number is normal: the person is shorter, so her predicted values are smaller too. Results are judged against that person’s predicted values and lower limit of normal, never against one fixed volume.',
    shapeText: 'The same triangular shape as a normal loop, smaller in both height and width, and sitting on top of this person’s own predicted loop.',
    params: { fvc: 3.2, fev1: 2.75, pef: 5.6, scoop: 0.12, pif: 4.2, inspLimit: null },
    sources: ['src.spirometry-2019'],
  },
  {
    id: 'asthma', title: 'Obstruction that reverses (asthma)', group: 'Patterns', pattern: 'obstruction', person: MAN,
    description: 'Narrowed small and medium airways slow emptying: FEV1 falls more than FVC, the ratio is low and the falling limb sags ("scooping"). After an inhaled bronchodilator the curve moves most of the way back to normal. Reversibility supports [[cond.asthma|asthma]] with a fitting history; it is not unique to it.',
    shapeText: 'A lower peak followed by a limb that sags toward the volume axis; the post-bronchodilator loop is taller and straighter, close to the predicted loop.',
    params: { fvc: 4.3, fev1: 2.6, pef: 5.6, scoop: 0.6, pif: 5.2, inspLimit: null },
    post: { fvc: 4.7, fev1: 3.5, pef: 7, scoop: 0.25, pif: 5.6, inspLimit: null },
    sources: ['src.gina', 'src.spirometry-2019'],
  },
  {
    id: 'copd', title: 'Obstruction that is largely fixed (COPD)', group: 'Patterns', pattern: 'obstruction', person: MAN,
    description: 'A brief peak, then flow collapses and a long, slow tail follows as floppy and narrowed airways empty poorly ventilated lung. The bronchodilator changes little: obstruction that persists afterwards is what spirometry contributes to the diagnosis of [[cond.copd|COPD]]. A small response does not mean bronchodilators are useless for symptoms.',
    shapeText: 'A short spike at the start, then a deeply scooped limb that runs low and long toward the full volume; the post-bronchodilator loop is almost the same.',
    params: { fvc: 4.0, fev1: 1.7, pef: 4, scoop: 0.6, pif: 4.6, inspLimit: null },
    post: { fvc: 4.1, fev1: 1.8, pef: 4.2, scoop: 0.58, pif: 4.6, inspLimit: null },
    sources: ['src.gold', 'src.spirometry-2019'],
  },
  {
    id: 'restriction', title: 'Restrictive pattern', group: 'Patterns', pattern: 'restriction-pattern', person: MAN,
    description: 'The lungs hold less but empty quickly: FVC is low, FEV1 is low in proportion or less, and the ratio is normal or high. Causes include [[cond.interstitial-lung-disease|interstitial lung disease]], chest wall disease and muscle weakness. Spirometry only suggests restriction: confirming it needs lung-volume measurement showing a low total lung capacity ([[phys.lung-volumes]]).',
    shapeText: 'A tall, narrow loop: the shape of a normal loop squeezed along the volume axis, with a steep descent and a peak close to the predicted one.',
    params: { fvc: 2.9, fev1: 2.5, pef: 6.6, scoop: 0.05, pif: 5, inspLimit: null },
    sources: ['src.spirometry-2019'],
  },
  {
    id: 'mixed', title: 'Obstruction with a low FVC (mixed?)', group: 'Patterns', pattern: 'mixed', person: MAN,
    description: 'The ratio is low and the FVC is low too. This may be obstruction plus restriction, but trapped air in obstruction alone gives the same spirometry. Lung-volume measurement is needed before calling it mixed.',
    shapeText: 'A small loop that is both narrow and scooped: a low peak, a sagging limb and an early end on the volume axis.',
    params: { fvc: 2.9, fev1: 1.6, pef: 4.2, scoop: 0.7, pif: 4, inspLimit: null },
    sources: ['src.spirometry-2019'],
  },
  {
    id: 'variable-extrathoracic', title: 'Variable extrathoracic obstruction', group: 'Large airway', pattern: 'variable-extrathoracic', person: MAN,
    description: 'A floppy narrowing above the chest (for example at the vocal cords) is drawn inward by a forced breath in, so the inspiratory limb is cut off flat while the expiratory limb looks normal. FEV1 and FVC can be normal. See [[cond.upper-airway-obstruction]].',
    shapeText: 'A normal expiratory triangle above the axis, with the inspiratory limb below cut off into a flat plateau.',
    params: { fvc: 4.7, fev1: 3.6, pef: 7.4, scoop: 0.15, pif: 5.6, inspLimit: 2 },
    sources: ['src.spirometry-2019'],
  },
  {
    id: 'variable-intrathoracic', title: 'Variable intrathoracic obstruction', group: 'Large airway', pattern: 'variable-intrathoracic', person: MAN,
    description: 'A floppy narrowing of the trachea or a main bronchus inside the chest is compressed during a forced breath out, so the expiratory limb is cut off flat while the inspiratory limb is preserved. A submaximal effort can look similar, so the shape must repeat. See [[cond.upper-airway-obstruction]].',
    shapeText: 'The expiratory limb rises to a low flat plateau instead of a peak, then falls late; the inspiratory dome below is normal.',
    params: { fvc: 4.7, fev1: 3.0, pef: 3.3, scoop: 0, pif: 5.8, inspLimit: null },
    sources: ['src.spirometry-2019'],
  },
  {
    id: 'fixed-upper-airway', title: 'Fixed upper airway obstruction', group: 'Large airway', pattern: 'fixed-upper-airway', person: MAN,
    description: 'A rigid narrowing (such as a tracheal stenosis) limits flow equally in both directions: both limbs are flat-topped and the loop looks like a box. See [[cond.upper-airway-obstruction]].',
    shapeText: 'A box: a flat plateau above the axis and a matching flat plateau below it.',
    params: { fvc: 4.6, fev1: 2.75, pef: 3, scoop: 0, pif: 5.6, inspLimit: 3 },
    sources: ['src.spirometry-2019'],
  },
  {
    id: 'poor-effort', title: 'Poor effort: slow start', group: 'Quality problems', pattern: 'unacceptable', person: MAN,
    description: 'The blow starts with a hesitant dribble and builds slowly: the peak is low, late and blunt. FEV1 and peak flow are underestimated and the result can imitate obstruction. This maneuver is unacceptable: coach and repeat it, do not interpret it.',
    shapeText: 'After a flat dribble at the start, a low hill with a blunt top, well to the right of where a sharp peak should be.',
    params: { fvc: 4.4, fev1: 1.7, pef: 4, scoop: 0.15, pif: 4.6, inspLimit: null, rise: 0.3, hesitation: 0.07 },
    sources: ['src.spirometry-2019'],
  },
  {
    id: 'early-termination', title: 'Early termination', group: 'Quality problems', pattern: 'unacceptable', person: MAN,
    description: 'The patient stops blowing too soon. The volume–time curve never flattens into a plateau, FVC is underestimated and the ratio is pushed falsely high, which can imitate a restrictive pattern. Unacceptable for FVC: repeat it.',
    shapeText: 'A normal start and descent that suddenly drops straight down to zero flow before the limb has reached the volume axis on its own.',
    params: { fvc: 4.8, fev1: 3.6, pef: 7.6, scoop: 0.25, pif: 5.4, inspLimit: null, stopAt: 1.5 },
    sources: ['src.spirometry-2019'],
  },
  {
    id: 'cough', title: 'Cough in the first second', group: 'Quality problems', pattern: 'unacceptable', person: MAN,
    description: 'A cough breaks the flow early in the blow: the loop has a sharp notch and the volume–time curve a step. FEV1 from this blow cannot be trusted. Unacceptable: repeat it.',
    shapeText: 'A normal peak, then a sharp notch in the falling limb where flow dips almost to zero and recovers.',
    params: { fvc: 4.7, fev1: 3.5, pef: 7.4, scoop: 0.15, pif: 5.6, inspLimit: null, cough: true },
    sources: ['src.spirometry-2019'],
  },
];

export const presetPredicted = (p: SpiroPreset): Predicted => illustrativePredicted(p.person.sex, p.person.heightBand, p.person.ageBand);

// ── quiz ───────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface SpiroQuizItem {
  id: string;
  presetId: string;
  prompt: string;
  options: { pattern: SpiroPattern; label: string; correct: boolean }[];
  /** why the correct answer is correct */
  reason: string;
}

const QUIZ_REASON: Record<string, string> = {
  normal: 'A sharp early peak, a nearly straight descent and a loop that matches the predicted one in height and width.',
  'normal-small': 'The loop is small but sits on this person’s own predicted loop: the shape is normal and so are the numbers for her size.',
  asthma: 'The falling limb sags (scooping) while the loop is nearly as wide as predicted: obstruction. The second loop shows it reversing after a bronchodilator.',
  copd: 'A brief spike then a deeply scooped, long low tail, with a width close to predicted: obstruction, and the post-bronchodilator loop barely moves.',
  restriction: 'The shape is normal but squeezed along the volume axis: a much smaller FVC with brisk emptying. That is a restrictive pattern, to be confirmed by lung volumes.',
  mixed: 'The limb is scooped and the loop is also much narrower than predicted: obstruction with a low FVC. Lung volumes decide whether that is true restriction or trapped air.',
  'variable-extrathoracic': 'Only the inspiratory limb is flat: a narrowing outside the chest that collapses on forced breathing in.',
  'variable-intrathoracic': 'Only the expiratory limb is flat: a large-airway narrowing inside the chest that is compressed on forced breathing out.',
  'fixed-upper-airway': 'Both limbs are flat: a rigid narrowing limits flow in both directions.',
  'poor-effort': 'The loop starts with a dribble and its peak is low, late and blunt: a hesitant, submaximal start. The blow is unacceptable and must be repeated, not interpreted.',
  'early-termination': 'The loop drops straight to zero before emptying is complete: the patient stopped early, so FVC is not valid. Repeat it.',
  cough: 'The notch in the falling limb is a cough in the first second: FEV1 is not valid. Repeat it.',
};

export const SPIRO_QUIZ: SpiroQuizItem[] = SPIRO_PRESETS.map((p) => ({
  id: `quiz-${p.id}`,
  presetId: p.id,
  prompt: p.post
    ? 'Solid line: the first blow. Second line: after a bronchodilator. Dashed: predicted. Which pattern is this?'
    : 'Solid line: the measured loop. Dashed: predicted for this person. Which pattern is this?',
  options: PATTERNS.map((pattern) => ({ pattern, label: PATTERN_LABEL[pattern], correct: pattern === p.pattern })),
  reason: QUIZ_REASON[p.id],
}));

/** A small seeded generator (mulberry32) so one session's order can be replayed from its seed */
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

/** The quiz items in a shuffled order that depends only on the seed (Fisher–Yates) */
export function quizOrder(seed: number): SpiroQuizItem[] {
  const rnd = seededRandom(seed);
  const out = SPIRO_QUIZ.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
  }
  return out;
}

// ── text alternative ───────────────────────────────────────────────────────────────────────────────────────────────

/** Key points of the curves for the visually hidden table */
export function keyPoints(c: SpiroCurve): { label: string; value: string }[] {
  const at = (t: number) => (t <= c.measured.fet ? `${interp(c.time, c.volume, t).toFixed(2)} L` : 'blow already ended');
  let iPeak = 0;
  for (let i = 1; i < c.expFlow.length; i++) if (c.expFlow[i] > c.expFlow[iPeak]) iPeak = i;
  const flowAt = (frac: number) => `${interp(c.expVolume, c.expFlow, frac * c.measured.fvc).toFixed(1)} L/s`;
  return [
    { label: 'Volume exhaled at 0.5 s', value: at(0.5) },
    { label: 'Volume exhaled at 1 s (FEV1)', value: `${c.measured.fev1.toFixed(2)} L` },
    { label: 'Volume exhaled at 3 s', value: at(3) },
    { label: 'Final volume (FVC)', value: `${c.measured.fvc.toFixed(2)} L after ${c.measured.fet.toFixed(1)} s` },
    { label: 'Peak expiratory flow', value: `${c.measured.pef.toFixed(1)} L/s at ${c.expVolume[iPeak].toFixed(2)} L exhaled` },
    { label: 'Expiratory flow at 25% of FVC', value: flowAt(0.25) },
    { label: 'Expiratory flow at 50% of FVC', value: flowAt(0.5) },
    { label: 'Expiratory flow at 75% of FVC', value: flowAt(0.75) },
    { label: 'Peak inspiratory flow', value: `${c.measured.pif.toFixed(1)} L/s` },
  ];
}

/** One sentence describing the loop that is on screen (for sliders, where no preset text applies) */
export function describeLoop(c: SpiroCurve, shape: LoopShape, quality: QualityReport): string {
  if (!quality.acceptable) return `Unacceptable blow (${quality.problems.map((p) => QUALITY_TEXT[p].title.toLowerCase()).join(', ')}).`;
  const mid = interp(c.expVolume, c.expFlow, 0.5 * c.measured.fvc) / c.measured.pef;
  const exp = shape.expFlat ? 'a flat-topped expiratory limb' : mid < 0.3 ? 'a sharp peak followed by a deeply scooped expiratory limb' : mid < 0.45 ? 'a peak followed by a mildly scooped expiratory limb' : 'a sharp peak followed by a nearly straight descent';
  return `The loop has ${exp} and ${shape.inspFlat ? 'a flat-topped inspiratory limb' : 'a rounded inspiratory limb'}; ${c.measured.fvc.toFixed(1)} L is exhaled in ${c.measured.fet.toFixed(1)} s, ${Math.round(c.measured.ratio * 100)}% of it in the first second.`;
}

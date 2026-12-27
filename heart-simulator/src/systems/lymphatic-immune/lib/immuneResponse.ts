/**
 * Immune response timeline: a small deterministic model of one infection played forward over four weeks.
 *
 * Education only. Every curve is an ILLUSTRATIVE SHAPE in relative units (0 = none, 1 = the scale used on the
 * chart), not measured data, and the model does not predict the course of any real infection in any real person.
 * It has no named organism, no treatment, no tissue damage and no organ dysfunction.
 *
 * THE MODEL (seven state variables, forward Euler, fixed step STEP_HOURS, so it is exactly repeatable):
 *   stimulus(P, h)  = P / (P + h)                                   a saturating "how much is there to see" signal
 *   pathogen P      dP/dt = GROWTH_RATE·P·(1 − P) − P·(innate kill + T-cell kill + antibody kill)
 *                   innate kill   = INNATE_KILL · N
 *                   T-cell kill   = TCELL_KILL · T
 *                   antibody kill = ANTIBODY_KILL · (IGM_POTENCY·M + G) · (COMPLEMENT_SHARE + (1 − COMPLEMENT_SHARE)·N)
 *                                   · antibodyClearance   (antibody works largely through phagocytes and the spleen)
 *                   P below EXTINCTION_LOAD is set to 0 (cleared)
 *   innate cells N  dN/dt = (innateCapacity · stimulus(P, INNATE_HALF_LOAD) − N) / INNATE_TAU_HOURS
 *   cytokines C     dC/dt = ((RESIDENT_SHARE + (1 − RESIDENT_SHARE)·N) · stimulus(P, CYTOKINE_HALF_LOAD) − C) / CYTOKINE_TAU_HOURS
 *   presentation X  a two-step delay of stimulus(P, PRESENTATION_HALF_LOAD), each step presentationDelayHours long
 *                   (antigen has to be carried to a lymph node and shown to the rare matching lymphocytes)
 *   T cells T       dT/dt = CLONAL_GROWTH·X·(tCellSeed + T)·(1 − T/tCellCapacity) − EFFECTOR_DECAY·(1 − X)·T
 *   IgM, IgG        plasma-cell pools grow the same way from their seeds. The IgG pool also needs T-cell help
 *                   (help = T / (T + HELP_HALF_T)) and is driven by a slower-fading copy of X (falls with
 *                   GERMINAL_TAU_HOURS: antigen kept in the lymph node keeps the response going after the pathogen
 *                   falls). Antibody is secreted by the pools and decays with IGM_TAU_HOURS and IGG_TAU_HOURS
 *   memory          dMem/dt = MEMORY_RATE · (T + IgG pool) · (1 − Mem)
 *   temperature     NORMAL_TEMP_C + FEVER_MAX_RISE_C · C² / (C² + FEVER_HALF_CYTOKINE²)
 *
 * A scenario only changes the host constants (seeds, delay, capacities, starting antibody). Memory responses are
 * faster and larger because they start from a bigger seed with a shorter delay, not because a curve was drawn so.
 */

// ── Time ──────────────────────────────────────────────────────────────────────────────────────────────────────────
export const TIMELINE_HOURS = 28 * 24;
export const STEP_HOURS = 0.25;
export const SAMPLE_HOURS = 1;
/** the scrubber is warped so the first hours get room: hours = TIMELINE_HOURS × position ^ TIME_WARP */
export const TIME_WARP = 2;

// ── Pathogen ──────────────────────────────────────────────────────────────────────────────────────────────────────
export const INOCULUM = 0.01;
export const GROWTH_RATE = 0.12;
export const EXTINCTION_LOAD = 0.002;
export const OVERWHELMING_LOAD = 0.8;
export const INNATE_KILL = 0.105;
export const TCELL_KILL = 0.13;
export const ANTIBODY_KILL = 0.3;
export const IGM_POTENCY = 0.5;
export const COMPLEMENT_SHARE = 0.5;

// ── Innate arm, cytokines, fever ──────────────────────────────────────────────────────────────────────────────────
export const INNATE_HALF_LOAD = 0.05;
export const INNATE_TAU_HOURS = 12;
export const RESIDENT_SHARE = 0.35;
export const CYTOKINE_HALF_LOAD = 0.1;
export const CYTOKINE_TAU_HOURS = 6;
export const NORMAL_TEMP_C = 37;
export const FEVER_MAX_RISE_C = 3;
export const FEVER_HALF_CYTOKINE = 0.35;
/** a modelled temperature at or above this is called a fever in the captions (a common teaching threshold) */
export const FEVER_THRESHOLD_C = 38;

// ── Adaptive arm ──────────────────────────────────────────────────────────────────────────────────────────────────
export const PRESENTATION_HALF_LOAD = 0.01;
export const CLONAL_GROWTH = 0.06;
export const EFFECTOR_DECAY = 0.012;
export const HELP_HALF_T = 0.4;
export const IGM_SECRETION = 0.008;
export const IGG_SECRETION = 0.009;
/** antigen held in the lymph node keeps the IgG (germinal centre) response going after the pathogen falls */
export const GERMINAL_TAU_HOURS = 150;
export const IGM_TAU_HOURS = 170;
export const IGG_TAU_HOURS = 730;
export const MEMORY_RATE = 0.004;
/** the IgG axis is taller than the others so a boosted response fits */
export const IGG_AXIS_MAX = 3;
/** level (relative units) above which a trace is called "detectable" in summaries */
export const DETECTABLE = 0.1;

export type ScenarioId = 'first-exposure' | 're-exposure' | 'vaccinated' | 'absent-spleen' | 'neutropenia' | 't-cell-deficiency';

export interface HostParams {
  /** share of the normal recruitable innate cells (neutrophils, monocytes) */
  innateCapacity: number;
  /** starting pool of T cells that recognise this pathogen (naive: tiny; memory: large) */
  tCellSeed: number;
  tCellCapacity: number;
  /** starting pools of B cells able to make IgM / IgG against it */
  igmSeed: number;
  igmCapacity: number;
  iggSeed: number;
  iggCapacity: number;
  /** IgG already circulating at time zero */
  startingIgG: number;
  /** memory already present at time zero, 0–1 */
  startingMemory: number;
  /** hours for each of the two presentation-delay steps */
  presentationDelayHours: number;
  /** how well antibody-coated pathogen is removed (the spleen filters it from blood), 0–1 */
  antibodyClearance: number;
}

export interface Scenario {
  id: ScenarioId;
  title: string;
  short: string;
  /** linked text */
  description: string;
  /** linked text: what to look for on the chart */
  lookFor: string[];
  /** linked text: what the simplification leaves out for this host */
  caveat: string;
  host: HostParams;
  seeAlso: string[];
}

export const NAIVE_HOST: HostParams = {
  innateCapacity: 1,
  tCellSeed: 0.001,
  tCellCapacity: 1,
  igmSeed: 0.012,
  igmCapacity: 1,
  iggSeed: 0.006,
  iggCapacity: 1,
  startingIgG: 0,
  startingMemory: 0,
  presentationDelayHours: 30,
  antibodyClearance: 1,
};

export const SCENARIOS: Scenario[] = [
  {
    id: 'first-exposure',
    title: 'First exposure',
    short: 'A healthy adult meets this pathogen for the first time.',
    description:
      'A healthy adult with no [[phys.immune-memory|memory]] of this pathogen. The [[phys.innate-immunity|innate response]] starts within hours and holds the line; the [[phys.t-cell-responses|T-cell]] and [[phys.antibody-response|antibody]] responses have to be built from a handful of matching cells, which takes days.',
    lookFor: [
      'The pathogen climbs for several days: innate cells slow it but do not clear it.',
      '[[phys.cytokines|Cytokines]] and [[find.fever|fever]] follow the innate cells, hours after the pathogen starts to rise.',
      'IgM appears first; IgG follows once T cells are helping B cells, and outlasts everything else.',
    ],
    caveat: 'Real first infections range from unnoticed to fatal, depending on the organism, the dose and the person. This is one illustrative course.',
    host: NAIVE_HOST,
    seeAlso: ['phys.innate-immunity', 'phys.inflammation', 'phys.antigen-presentation', 'phys.t-cell-responses', 'phys.antibody-response'],
  },
  {
    id: 're-exposure',
    title: 'Re-exposure',
    short: 'The same adult meets the same pathogen again, years later.',
    description:
      'The same person, years after recovering. Little antibody is left in the blood, but [[phys.immune-memory|memory]] B and T cells are many times more numerous than the naive cells were, and they respond with a shorter delay.',
    lookFor: [
      'The adaptive traces start to rise within a day or two instead of nearly a week.',
      'IgG, not IgM, dominates, and it climbs higher than in the first response.',
      'The pathogen peak is far lower, so fewer cytokines are released and the illness is shorter and milder.',
    ],
    caveat: 'Memory against some pathogens fades, and some pathogens change their surface so that memory no longer fits. The model assumes a perfect match.',
    host: { ...NAIVE_HOST, tCellSeed: 0.1, igmSeed: 0.012, iggSeed: 0.1, iggCapacity: 2.2, startingIgG: 0.15, startingMemory: 0.7, presentationDelayHours: 8 },
    seeAlso: ['phys.immune-memory', 'phys.antibody-response', 'phys.t-cell-responses'],
  },
  {
    id: 'vaccinated',
    title: 'Vaccinated host',
    short: 'A healthy adult who was vaccinated against this pathogen and then meets it.',
    description:
      '[[proc.vaccination|Vaccination]] built memory cells and circulating IgG without the illness. When the real pathogen arrives, antibody is already there to coat it and memory cells boost quickly.',
    lookFor: [
      'IgG is above zero at time zero: the pathogen is being removed from the first hour.',
      'The pathogen never rises, so the innate and cytokine traces stay close to flat and there is no fever.',
      'So little antigen is seen that T cells and antibody are hardly boosted: the protection was already in place.',
    ],
    caveat: 'No vaccine protects everyone, protection wanes at different rates for different [[drug.vaccines|vaccines]], and some prevent severe illness better than they prevent infection. The model shows a good response.',
    host: { ...NAIVE_HOST, tCellSeed: 0.08, igmSeed: 0.012, iggSeed: 0.1, iggCapacity: 2.2, startingIgG: 0.9, startingMemory: 0.6, presentationDelayHours: 8 },
    seeAlso: ['proc.vaccination', 'drug.vaccines', 'phys.immune-memory'],
  },
  {
    id: 'absent-spleen',
    title: 'Absent spleen',
    short: 'First exposure in an adult whose spleen has been removed or does not work.',
    description:
      'The [[anat.spleen|spleen]] filters antibody-coated organisms from the blood and is the main source of the fast, early IgM response to capsules of some bacteria. Without it ([[cond.asplenia|asplenia]]) the innate cells in the tissues are normal, but the bloodstream is poorly defended.',
    lookFor: [
      'The innate traces look like the first-exposure host: the missing piece is not there.',
      'IgM is slower and smaller, and antibody clears the pathogen less well, so the load stays up for longer.',
      'Compare with "First exposure" to see the same innate response ending in a very different pathogen curve.',
    ],
    caveat: 'The danger in real life is mostly from encapsulated bacteria, where illness can become overwhelming within hours; the model has a single generic pathogen and no bloodstream compartment, so it understates the speed.',
    host: { ...NAIVE_HOST, igmSeed: 0.003, igmCapacity: 0.4, antibodyClearance: 0.3 },
    seeAlso: ['cond.asplenia', 'anat.spleen', 'proc.splenectomy', 'cond.sepsis'],
  },
  {
    id: 'neutropenia',
    title: 'Neutropenia',
    short: 'First exposure in an adult with very few neutrophils, for example after chemotherapy.',
    description:
      'Neutrophils are the most numerous [[anat.phagocytes|phagocytes]] and the first cells recruited. With very few of them the early brake on the pathogen is missing, and antibody has few cells to hand the coated pathogen to.',
    lookFor: [
      'The pathogen rises almost unopposed in the first two days.',
      'Cytokines still rise, because resident macrophages still sound the alarm: fever may be the only sign.',
      'The innate-cell trace stays low: little pus, redness or swelling forms, so the usual local signs are missing.',
    ],
    caveat: 'In a real patient this is [[cond.febrile-neutropenia|febrile neutropenia]], an emergency treated urgently; the model has no treatment and simply lets the infection run.',
    host: { ...NAIVE_HOST, innateCapacity: 0.12 },
    seeAlso: ['cond.febrile-neutropenia', 'anat.phagocytes', 'cond.sepsis', 'find.fever'],
  },
  {
    id: 't-cell-deficiency',
    title: 'T-cell deficiency',
    short: 'First exposure in an adult with very few working T cells.',
    description:
      'T cells kill infected cells and give B cells the help they need to switch from IgM to IgG and to form memory. With few T cells (as in advanced [[cond.hiv|HIV infection]], some [[cond.primary-immunodeficiency|inherited immune deficiencies]] or strong [[drug.immunosuppressants|immunosuppression]]) the innate response is intact but the adaptive response is weak.',
    lookFor: [
      'The first days look normal: innate immunity does not need T cells.',
      'The T-cell trace stays low, some IgM is made, but IgG hardly appears.',
      'The pathogen is held but not cleared, and almost no memory is left behind.',
    ],
    caveat: 'T-cell deficiency matters most for viruses, fungi and organisms that live inside cells, which cause [[find.opportunistic-infections|opportunistic infections]]; a single generic pathogen cannot show that pattern.',
    host: { ...NAIVE_HOST, tCellSeed: 0.0002, tCellCapacity: 0.06, igmCapacity: 0.4 },
    seeAlso: ['cond.hiv', 'cond.primary-immunodeficiency', 'cond.secondary-immunodeficiency', 'find.opportunistic-infections'],
  },
];

export const SCENARIO_BY_ID: Record<ScenarioId, Scenario> = SCENARIOS.reduce((acc, s) => { acc[s.id] = s; return acc; }, {} as Record<ScenarioId, Scenario>);

// ── Traces ────────────────────────────────────────────────────────────────────────────────────────────────────────
export type TraceId = 'pathogen' | 'innate' | 'cytokines' | 'tcells' | 'igm' | 'igg';

export interface TraceInfo {
  id: TraceId;
  label: string;
  what: string;
  axisMax: number;
  /** page that explains it */
  linkId: string;
}

export const TRACES: TraceInfo[] = [
  { id: 'pathogen', label: 'Pathogen load', what: 'How much pathogen is in the body, as a share of the most the tissue could hold.', axisMax: 1, linkId: 'phys.innate-immunity' },
  { id: 'innate', label: 'Innate cells', what: 'Neutrophils and monocytes recruited to the site.', axisMax: 1, linkId: 'anat.phagocytes' },
  { id: 'cytokines', label: 'Cytokines and fever', what: 'Alarm signals released by macrophages and recruited cells; they reset the temperature set point.', axisMax: 1, linkId: 'phys.cytokines' },
  { id: 'tcells', label: 'T-cell response', what: 'Effector T cells that recognise this pathogen.', axisMax: 1, linkId: 'phys.t-cell-responses' },
  { id: 'igm', label: 'IgM', what: 'The first antibody class made; short lived.', axisMax: 1, linkId: 'phys.antibody-response' },
  { id: 'igg', label: 'IgG', what: 'The later, better-fitting, long-lived antibody class; needs T-cell help.', axisMax: IGG_AXIS_MAX, linkId: 'phys.antibody-response' },
];

export interface Sample {
  hours: number;
  pathogen: number;
  innate: number;
  cytokines: number;
  tcells: number;
  igm: number;
  igg: number;
  memory: number;
  /** antigen presentation drive after the delay, 0–1 */
  presentation: number;
  temperatureC: number;
}

export function stimulus(load: number, half: number): number {
  return load <= 0 ? 0 : load / (load + half);
}

export function temperatureFor(cytokines: number): number {
  const c2 = Math.max(0, cytokines) * Math.max(0, cytokines);
  return NORMAL_TEMP_C + (FEVER_MAX_RISE_C * c2) / (c2 + FEVER_HALF_CYTOKINE * FEVER_HALF_CYTOKINE);
}

/** Run the model for one host. Pure and deterministic: the same host always gives the same samples. */
export function simulate(host: HostParams, hours: number = TIMELINE_HOURS): Sample[] {
  let P = INOCULUM, N = 0, C = 0, X1 = 0, X2 = 0, X3 = 0, T = 0, Bm = 0, Bg = 0, M = 0;
  let G = host.startingIgG, mem = host.startingMemory;
  const out: Sample[] = [];
  const stepsPerSample = Math.round(SAMPLE_HOURS / STEP_HOURS);
  const total = Math.round(hours / STEP_HOURS);
  const dt = STEP_HOURS;
  for (let i = 0; i <= total; i++) {
    if (i % stepsPerSample === 0) {
      out.push({ hours: i * STEP_HOURS, pathogen: P, innate: N, cytokines: C, tcells: T, igm: M, igg: G, memory: mem, presentation: X2, temperatureC: temperatureFor(C) });
    }
    const antibodyKill = ANTIBODY_KILL * (IGM_POTENCY * M + G) * (COMPLEMENT_SHARE + (1 - COMPLEMENT_SHARE) * N) * host.antibodyClearance;
    const dP = GROWTH_RATE * P * (1 - P) - P * (INNATE_KILL * N + TCELL_KILL * T + antibodyKill);
    const dN = (host.innateCapacity * stimulus(P, INNATE_HALF_LOAD) - N) / INNATE_TAU_HOURS;
    const dC = ((RESIDENT_SHARE + (1 - RESIDENT_SHARE) * N) * stimulus(P, CYTOKINE_HALF_LOAD) - C) / CYTOKINE_TAU_HOURS;
    const dX1 = (stimulus(P, PRESENTATION_HALF_LOAD) - X1) / host.presentationDelayHours;
    const dX2 = (X1 - X2) / host.presentationDelayHours;
    const dT = CLONAL_GROWTH * X2 * (host.tCellSeed + T) * (1 - T / host.tCellCapacity) - EFFECTOR_DECAY * (1 - X2) * T;
    const help = T / (T + HELP_HALF_T);
    const dBm = CLONAL_GROWTH * X2 * (host.igmSeed + Bm) * (1 - Bm / host.igmCapacity) - EFFECTOR_DECAY * (1 - X2) * Bm;
    const dX3 = (X2 - X3) / (X2 > X3 ? host.presentationDelayHours : GERMINAL_TAU_HOURS);
    const dBg = CLONAL_GROWTH * X3 * help * (host.iggSeed + Bg) * (1 - Bg / host.iggCapacity) - EFFECTOR_DECAY * (1 - X3) * Bg;
    const dM = IGM_SECRETION * Bm - M / IGM_TAU_HOURS;
    const dG = IGG_SECRETION * Bg - G / IGG_TAU_HOURS;
    const dMem = MEMORY_RATE * (T + Bg) * (1 - mem);
    P += dP * dt; N += dN * dt; C += dC * dt; X1 += dX1 * dt; X2 += dX2 * dt; X3 += dX3 * dt; T += dT * dt;
    Bm += dBm * dt; Bg += dBg * dt; M += dM * dt; G += dG * dt; mem += dMem * dt;
    if (P < EXTINCTION_LOAD) P = 0;
    if (P > 1) P = 1;
    if (N < 0) N = 0;
    if (C < 0) C = 0;
    if (T < 0) T = 0;
    if (Bm < 0) Bm = 0;
    if (Bg < 0) Bg = 0;
    if (M < 0) M = 0;
    if (G < 0) G = 0;
    if (mem > 1) mem = 1;
  }
  return out;
}

const cache: Partial<Record<ScenarioId, Sample[]>> = {};
/** The scenario's curve, one sample per SAMPLE_HOURS (computed once, then reused) */
export function scenarioCurve(id: ScenarioId): Sample[] {
  let curve = cache[id];
  if (!curve) { curve = simulate(SCENARIO_BY_ID[id].host); cache[id] = curve; }
  return curve;
}

/** Scrubber position (0–1) to hours and back; warped so the first day is not squeezed into a sliver. */
export function positionToHours(position: number): number {
  const p = Math.min(1, Math.max(0, position));
  return TIMELINE_HOURS * Math.pow(p, TIME_WARP);
}
export function hoursToPosition(hours: number): number {
  const h = Math.min(TIMELINE_HOURS, Math.max(0, hours));
  return Math.pow(h / TIMELINE_HOURS, 1 / TIME_WARP);
}

/** Linear interpolation between the stored samples */
export function sampleAt(curve: Sample[], hours: number): Sample {
  const last = curve[curve.length - 1];
  const h = Math.min(last.hours, Math.max(0, hours));
  const x = h / SAMPLE_HOURS;
  const i = Math.min(curve.length - 2, Math.floor(x));
  const f = x - i;
  const a = curve[i], b = curve[i + 1];
  const mix = (u: number, v: number) => u + (v - u) * f;
  return {
    hours: h,
    pathogen: mix(a.pathogen, b.pathogen), innate: mix(a.innate, b.innate), cytokines: mix(a.cytokines, b.cytokines),
    tcells: mix(a.tcells, b.tcells), igm: mix(a.igm, b.igm), igg: mix(a.igg, b.igg), memory: mix(a.memory, b.memory),
    presentation: mix(a.presentation, b.presentation), temperatureC: mix(a.temperatureC, b.temperatureC),
  };
}

export function formatTime(hours: number): string {
  if (hours < 1) return 'Exposure (hour 0)';
  if (hours < 48) return `Hour ${Math.round(hours)}`;
  const days = hours / 24;
  return `Day ${days < 10 ? (Math.round(days * 10) / 10).toFixed(1) : String(Math.round(days))}`;
}

/** Words for a relative level, so nobody reads the numbers as measurements */
export function levelWord(value: number, axisMax: number = 1): 'none' | 'trace' | 'low' | 'moderate' | 'high' | 'very high' {
  const share = value / axisMax;
  if (share <= 0.001) return 'none';
  if (share < 0.05) return 'trace';
  if (share < 0.25) return 'low';
  if (share < 0.55) return 'moderate';
  if (share < 0.85) return 'high';
  return 'very high';
}

// ── Summary of a whole curve ──────────────────────────────────────────────────────────────────────────────────────
export interface CurveSummary {
  peakPathogen: number;
  peakPathogenHours: number;
  /** first hour at which the pathogen is gone, or null if it is still present at the end */
  clearedAtHours: number | null;
  peakTemperatureC: number;
  /** hours spent at or above FEVER_THRESHOLD_C */
  feverHours: number;
  /** first hour the trace is at or above DETECTABLE (IgG: above its starting level by DETECTABLE), or null */
  tCellsDetectableHours: number | null;
  igmDetectableHours: number | null;
  iggDetectableHours: number | null;
  peakIgM: number;
  peakIgG: number;
  finalMemory: number;
}

export function summarize(curve: Sample[]): CurveSummary {
  const s: CurveSummary = {
    peakPathogen: 0, peakPathogenHours: 0, clearedAtHours: null, peakTemperatureC: NORMAL_TEMP_C, feverHours: 0,
    tCellsDetectableHours: null, igmDetectableHours: null, iggDetectableHours: null, peakIgM: 0, peakIgG: 0,
    finalMemory: curve[curve.length - 1].memory,
  };
  const startIgG = curve[0].igg;
  for (let i = 0; i < curve.length; i++) {
    const c = curve[i];
    if (c.pathogen > s.peakPathogen) { s.peakPathogen = c.pathogen; s.peakPathogenHours = c.hours; }
    if (c.pathogen === 0 && s.clearedAtHours === null) s.clearedAtHours = c.hours;
    if (c.temperatureC > s.peakTemperatureC) s.peakTemperatureC = c.temperatureC;
    if (c.temperatureC >= FEVER_THRESHOLD_C) s.feverHours += SAMPLE_HOURS;
    if (s.tCellsDetectableHours === null && c.tcells >= DETECTABLE) s.tCellsDetectableHours = c.hours;
    if (s.igmDetectableHours === null && c.igm >= DETECTABLE) s.igmDetectableHours = c.hours;
    if (s.iggDetectableHours === null && c.igg - startIgG >= DETECTABLE) s.iggDetectableHours = c.hours;
    if (c.igm > s.peakIgM) s.peakIgM = c.igm;
    if (c.igg > s.peakIgG) s.peakIgG = c.igg;
  }
  return s;
}

// ── What is happening at one moment ───────────────────────────────────────────────────────────────────────────────
export type PhaseId = 'silent' | 'innate' | 'adaptive' | 'overwhelming' | 'held' | 'resolving' | 'memory';

export const PHASE_TITLE: Record<PhaseId, string> = {
  silent: 'Silent start',
  innate: 'Innate response and inflammation',
  adaptive: 'The adaptive response arrives',
  overwhelming: 'Overwhelming infection',
  held: 'Held, not cleared',
  resolving: 'Clearing up',
  memory: 'Recovered, with memory',
};

/** cytokine level below which the patient is taken to notice nothing */
export const QUIET_CYTOKINES = 0.06;
/** adaptive activity (T cells + new antibody) above which the adaptive arm is "in play" */
export const ADAPTIVE_IN_PLAY = 0.1;

export function adaptiveActivity(sample: Sample, startingIgG: number): number {
  return sample.tcells + sample.igm + Math.max(0, sample.igg - startingIgG);
}

export function phaseAt(sample: Sample, host: HostParams): PhaseId {
  const adaptive = adaptiveActivity(sample, host.startingIgG);
  if (sample.pathogen === 0) return sample.cytokines >= QUIET_CYTOKINES / 2 || sample.tcells >= 0.5 * host.tCellCapacity ? 'resolving' : 'memory';
  if (sample.pathogen >= OVERWHELMING_LOAD) return 'overwhelming';
  if (sample.cytokines < QUIET_CYTOKINES && adaptive < ADAPTIVE_IN_PLAY) return 'silent';
  if (adaptive < ADAPTIVE_IN_PLAY) return 'innate';
  // late in the course with the pathogen still present and no longer falling fast: a stalemate
  if (sample.hours >= 14 * 24) return 'held';
  return 'adaptive';
}

export type CellId = 'barrier' | 'pathogen' | 'macrophage' | 'neutrophil' | 'dendritic' | 'tcell' | 'plasma' | 'igm' | 'igg' | 'memory';

export interface CellActivity {
  id: CellId;
  label: string;
  /** 0–1 */
  level: number;
  active: boolean;
  doing: string;
}

/** Which cells are active at this moment: drives the tissue drawing and its text alternative */
export function cellActivity(sample: Sample, host: HostParams): CellActivity[] {
  const present = sample.pathogen > 0;
  const alarm = stimulus(sample.pathogen, CYTOKINE_HALF_LOAD);
  const carrying = stimulus(sample.pathogen, PRESENTATION_HALF_LOAD);
  const list: CellActivity[] = [
    { id: 'barrier', label: 'Barrier (skin or mucosa)', level: present ? 1 : 0, active: present, doing: present ? 'breached: pathogen is in the tissue' : 'intact again' },
    { id: 'pathogen', label: 'Pathogen', level: sample.pathogen, active: present, doing: present ? `${levelWord(sample.pathogen)} load` : 'none left' },
    { id: 'macrophage', label: 'Resident macrophages', level: alarm, active: alarm >= 0.05, doing: alarm >= 0.05 ? 'engulfing pathogen and releasing cytokines' : 'on watch' },
    { id: 'neutrophil', label: 'Neutrophils', level: sample.innate, active: sample.innate >= 0.05, doing: sample.innate >= 0.05 ? 'leaving the blood, engulfing and killing' : host.innateCapacity < 0.5 && present ? 'too few to recruit' : 'not recruited' },
    { id: 'dendritic', label: 'Dendritic cells', level: carrying, active: carrying >= 0.05, doing: carrying >= 0.05 ? 'carrying antigen to the lymph node' : 'sampling the tissue' },
    { id: 'tcell', label: 'T cells', level: sample.tcells / Math.max(1, host.tCellCapacity), active: sample.tcells >= 0.05, doing: sample.tcells >= 0.05 ? (present ? 'multiplying, killing infected cells and helping B cells' : 'no longer needed: most die off') : 'matching cells are still rare' },
    { id: 'plasma', label: 'Plasma cells', level: Math.min(1, (sample.igm + sample.igg) / 2), active: sample.igm + Math.max(0, sample.igg - host.startingIgG) >= 0.05, doing: sample.igm + Math.max(0, sample.igg - host.startingIgG) >= 0.05 ? 'secreting antibody' : sample.igg >= 0.05 ? 'no new ones forming; long-lived ones, mostly in the bone marrow, keep IgG in the blood' : 'not yet formed' },
    { id: 'igm', label: 'IgM', level: sample.igm, active: sample.igm >= 0.05, doing: sample.igm >= 0.05 ? (present ? 'binding pathogen and switching on complement' : 'still in the blood with no pathogen left to bind; it is short lived and fades over the following weeks') : 'none yet' },
    { id: 'igg', label: 'IgG', level: Math.min(1, sample.igg / IGG_AXIS_MAX), active: sample.igg >= 0.05, doing: sample.igg >= 0.05 ? (present ? 'coating pathogen so phagocytes can take it up' : 'circulating, ready for next time') : 'none yet' },
    { id: 'memory', label: 'Memory cells', level: sample.memory, active: sample.memory >= 0.1, doing: sample.memory >= 0.1 ? 'waiting in lymph nodes, blood and tissues' : 'none yet' },
  ];
  return list;
}

export interface Caption {
  phase: PhaseId;
  title: string;
  /** linked text: what the immune system is doing */
  immune: string;
  /** what the patient would notice */
  patient: string;
  temperatureText: string;
}

const IMMUNE_TEXT: Record<PhaseId, string> = {
  silent: 'The pathogen has crossed the [[anat.mucosal-barriers|barrier]] and is multiplying. Resident macrophages have started to engulf it, but too few alarm signals have been released to change anything the person can feel.',
  innate: 'Macrophages release [[phys.cytokines|cytokines]]; nearby vessels widen and leak, and neutrophils pour in ([[phys.inflammation|inflammation]]). This slows the pathogen within hours. Meanwhile [[anat.dendritic-cells|dendritic cells]] carry pieces of it to the [[anat.lymph-nodes|lymph node]], where the rare matching lymphocytes are being found ([[phys.antigen-presentation|antigen presentation]]).',
  adaptive: 'Matching T and B cells have multiplied into large clones. [[phys.t-cell-responses|T cells]] kill infected cells and help B cells; plasma cells release [[phys.antibody-response|antibody]] that coats the pathogen so that phagocytes and [[phys.complement-system|complement]] remove it far faster than before.',
  overwhelming: 'The pathogen is multiplying faster than the available defenses can remove it. In a real person this is the setting for [[cond.sepsis|sepsis]]: a dysregulated response that injures the body’s own organs. The model does not simulate that harm or any treatment.',
  held: 'The pathogen has been pushed down but not eliminated: the arm that should finish the job is missing or too weak. The infection persists or relapses, which is how many [[find.recurrent-infections|recurrent]] and [[find.opportunistic-infections|opportunistic infections]] behave.',
  resolving: 'The pathogen is gone. Cytokines fall, neutrophils stop arriving and die, macrophages clear the debris, and most effector T cells die off because nothing is left to stimulate them.',
  memory: 'What remains is [[phys.immune-memory|memory]]: long-lived plasma cells that keep some IgG in the blood, and memory B and T cells that will respond sooner and harder next time.',
};

/** Caption for one moment in one scenario */
export function captionAt(scenarioId: ScenarioId, sample: Sample): Caption {
  const scenario = SCENARIO_BY_ID[scenarioId];
  const phase = phaseAt(sample, scenario.host);
  const t = sample.temperatureC;
  const rise = t - NORMAL_TEMP_C;
  const temperatureText = `${t.toFixed(1)} °C (illustrative)`;
  let patient: string;
  if (phase === 'silent') {
    patient = sample.hours < 1 ? 'Nothing. The exposure itself is not felt.' : scenarioId === 'vaccinated' ? 'Nothing: antibody that was already there is removing the pathogen before it can cause symptoms.' : 'Nothing yet. This symptom-free gap is the incubation period.';
  } else if (phase === 'memory') {
    patient = 'Back to normal. If the same pathogen returns, the illness is likely to be shorter and milder, or not noticed at all.';
  } else if (phase === 'resolving') {
    patient = rise >= 0.3 ? 'The fever is settling and energy is returning; tiredness can outlast the infection.' : 'Feeling well again, perhaps still tired.';
  } else if (phase === 'overwhelming') {
    patient = 'Very unwell: high fever or shivering, a fast pulse and fast breathing, and possibly confusion. A person like this needs urgent assessment.';
  } else if (rise < 0.3) {
    patient = 'Little or nothing: perhaps slightly off-color.';
  } else if (t < FEVER_THRESHOLD_C) {
    patient = 'Tired and achy with a mildly raised temperature; the site may be sore, warm or swollen.';
  } else if (rise < 2.2) {
    patient = 'Fever, chills, muscle aches, poor appetite and tiredness, plus soreness, redness and swelling at the site.';
  } else {
    patient = 'A high fever with shivering, marked aches and exhaustion; the person feels properly ill.';
  }
  if (phase === 'held') patient = `${rise >= 0.3 ? 'A lingering, grumbling illness: low fever, tiredness and weight loss.' : 'A lingering illness that never quite goes away.'} Symptoms that persist like this need investigation.`;
  // host-specific notes
  if (scenarioId === 'neutropenia' && (phase === 'innate' || phase === 'adaptive' || phase === 'overwhelming')) {
    patient += ' With so few neutrophils there is little pus, redness or swelling: fever may be the only sign.';
  }
  if (scenarioId === 'absent-spleen' && (phase === 'innate' || phase === 'adaptive')) {
    patient += ' Without a spleen, a fever is treated as urgent, because some infections can become overwhelming within hours.';
  }
  if (scenarioId === 'vaccinated' && phase !== 'silent' && phase !== 'memory' && rise < 0.3) {
    patient = 'Probably nothing at all: the infection is being dealt with before it causes symptoms.';
  }
  return { phase, title: PHASE_TITLE[phase], immune: IMMUNE_TEXT[phase], patient, temperatureText };
}

/** One-sentence text alternative for the tissue drawing */
export function describeScene(scenarioId: ScenarioId, sample: Sample): string {
  const scenario = SCENARIO_BY_ID[scenarioId];
  const cells = cellActivity(sample, scenario.host);
  const active = cells.filter((c) => c.active && c.id !== 'barrier' && c.id !== 'pathogen').map((c) => c.label.toLowerCase());
  const load = levelWord(sample.pathogen);
  const head = `${scenario.title}, ${formatTime(sample.hours).toLowerCase()}: pathogen load ${load}`;
  return active.length ? `${head}; active: ${active.join(', ')}.` : `${head}; no immune cells active yet.`;
}

/** Plain-language comparison of two scenarios (A against B) for compare mode */
export function compareSentences(a: ScenarioId, b: ScenarioId): string[] {
  const sa = summarize(scenarioCurve(a)), sb = summarize(scenarioCurve(b));
  const ta = SCENARIO_BY_ID[a].title, tb = SCENARIO_BY_ID[b].title;
  const out: string[] = [];
  const when = (h: number | null) => (h === null ? 'never within four weeks' : formatTime(h).toLowerCase());
  const ratio = sa.peakPathogen > 0 ? sb.peakPathogen / sa.peakPathogen : 1;
  if (ratio < 0.8) out.push(`Peak pathogen load is lower in ${tb} (${levelWord(sb.peakPathogen)}) than in ${ta} (${levelWord(sa.peakPathogen)}).`);
  else if (ratio > 1.25) out.push(`Peak pathogen load is higher in ${tb} (${levelWord(sb.peakPathogen)}) than in ${ta} (${levelWord(sa.peakPathogen)}).`);
  else out.push(`Peak pathogen load is similar in both (${levelWord(sa.peakPathogen)}).`);
  out.push(`Pathogen cleared: ${ta}, ${when(sa.clearedAtHours)}; ${tb}, ${when(sb.clearedAtHours)}.`);
  out.push(`IgG rises by a detectable amount: ${ta}, ${when(sa.iggDetectableHours)}; ${tb}, ${when(sb.iggDetectableHours)}.`);
  out.push(`Peak IgG: ${ta}, ${levelWord(sa.peakIgG, IGG_AXIS_MAX)}; ${tb}, ${levelWord(sb.peakIgG, IGG_AXIS_MAX)}.`);
  out.push(`Time with a modelled fever: ${ta}, about ${Math.round(sa.feverHours / 24)} days; ${tb}, about ${Math.round(sb.feverHours / 24)} days.`);
  return out;
}

export const MODEL_LIMITS: string[] = [
  'One generic pathogen: no difference between bacteria, viruses, fungi and parasites, and no toxins.',
  'Relative units on every axis. Nothing here is a measured count, concentration or titer, and the timings are typical teaching figures, not data.',
  'No treatment, no tissue damage, no organ dysfunction and no death: an uncontrolled infection simply stays high.',
  'One site and one lymph node; no bloodstream, so spread through the blood is not shown.',
  'The temperature is a smooth function of the cytokine trace. Real fever varies through the day and can be absent in older or immunosuppressed people.',
  'Each host differs from the healthy adult in one or two constants only; real immune deficiencies are mixed and vary in degree.',
];

export const TOOL_SOURCES = ['src.janeway-immunobiology', 'src.openstax-microbiology', 'src.openstax-ap2e'];

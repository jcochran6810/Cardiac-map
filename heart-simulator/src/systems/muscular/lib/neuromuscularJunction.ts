/**
 * Neuromuscular junction lab: a small deterministic teaching model of transmission across the nerve–muscle synapse.
 *
 * Education only. Simplified, not validated, not reviewed by a clinician, not for patient care. The numbers are
 * illustrative shapes that show WHY a decrement, an increment or a fade appears; they are not predictions for any
 * patient, any drug or any monitor. The model gives no drug doses and must not be used to judge reversal of a
 * neuromuscular blocker, readiness for extubation or any other decision.
 *
 * THE MODEL (one "average" junction stands for the whole muscle; every stimulus n of a train is worked out in order):
 *   1. Release. The nerve terminal holds a store of ready vesicles (store, 0–1). A stimulus releases the fraction p:
 *        p = min(RELEASE_PROBABILITY_MAX, RELEASE_PROBABILITY_NORMAL × releaseProbability × facilitation)
 *        facilitation = min(FACILITATION_MAX, 1 + FACILITATION_GAIN × residualCalcium)
 *      residualCalcium rises by 1 with each stimulus and decays with FACILITATION_TAU_S, so it only builds up at fast
 *      rates. The store refills between stimuli with REFILL_TAU_S, faster when residual calcium is high
 *      (MOBILISATION_GAIN) and slower when a non-depolarising blocker occupies the nerve terminal's own receptors
 *      (PRESYNAPTIC_BLOCK_GAIN).
 *        release (relative to a healthy first stimulus) = releaseSites × store × p / RELEASE_PROBABILITY_NORMAL
 *   2. End-plate potential, in multiples of the firing threshold:
 *        epp = SAFETY_FACTOR × release × receptorFraction × (1 − competitiveBlock) × (1 + ACHE_EPP_GAIN × (1 − acheActivity))
 *   3. Depolarisation block. Acetylcholine (or a depolarising drug) that lingers keeps the end plate depolarised and
 *      the muscle membrane around it unexcitable:
 *        load = depolarisingLoad + tonic load (TONIC_LOAD × (1/acheActivity − 1) × release capacity × open receptors)
 *               + what is left of earlier stimuli (PHASIC_LOAD_GAIN × release × open receptors × (1 − acheActivity),
 *                 cleared with the time constant CLEARANCE_TAU_S / acheActivity)
 *        blocked = smoothstep((load − BLOCK_LOAD_ONSET) / (BLOCK_LOAD_FULL − BLOCK_LOAD_ONSET))
 *   4. Response (fraction of the healthy maximal muscle response, 0–1). Fibers differ a little in threshold, so the
 *      fraction that fires is a smooth step around epp = 1:
 *        response = (1 − blocked) × 1 / (1 + exp(−(epp − 1) / FIRING_SPREAD))
 */

/* ───────────────────────── constants ───────────────────────── */

/** End-plate potential of a healthy first stimulus, in multiples of the firing threshold (the "margin of safety") */
export const SAFETY_FACTOR = 4;
/** Fraction of the ready vesicle store a healthy terminal releases per stimulus */
export const RELEASE_PROBABILITY_NORMAL = 0.25;
/** Ceiling on the released fraction, however much calcium has built up */
export const RELEASE_PROBABILITY_MAX = 0.5;
/** How strongly residual calcium raises the release probability */
export const FACILITATION_GAIN = 1.2;
/** Ceiling on facilitation (a multiple of the resting release probability) */
export const FACILITATION_MAX = 4;
/** Time constant with which residual calcium in the terminal decays, seconds */
export const FACILITATION_TAU_S = 0.1;
/** Time constant with which the ready vesicle store refills at rest, seconds */
export const REFILL_TAU_S = 0.6;
/** How strongly residual calcium speeds the refilling (mobilisation) of the store */
export const MOBILISATION_GAIN = 1;
/** How strongly a non-depolarising blocker slows refilling through the terminal's own receptors */
export const PRESYNAPTIC_BLOCK_GAIN = 1;
/** Extra end-plate potential when acetylcholinesterase is fully inhibited (acetylcholine acts for longer) */
export const ACHE_EPP_GAIN = 0.6;
/** Standing depolarising load per unit of lost enzyme activity (resting leak of acetylcholine) */
export const TONIC_LOAD = 0.04;
/** Depolarising load each stimulus leaves behind when the enzyme is fully inhibited */
export const PHASIC_LOAD_GAIN = 0.3;
/** Time constant for clearing acetylcholine from the cleft with a normal enzyme, seconds */
export const CLEARANCE_TAU_S = 0.008;
/** Depolarising load at which fibers start to become unexcitable */
export const BLOCK_LOAD_ONSET = 0.4;
/** Depolarising load at which every fiber is unexcitable */
export const BLOCK_LOAD_FULL = 1.6;
/** Spread of firing thresholds between fibers (in multiples of the threshold) */
export const FIRING_SPREAD = 0.15;
/** A response smaller than this fraction of the healthy maximum counts as absent (not seen or felt) */
export const DETECTION_THRESHOLD = 0.05;
/** Fall from the first to the fourth response that is conventionally called an abnormal decrement, percent */
export const DECREMENT_SIGNIFICANT_PERCENT = 10;
/** Rise during fast stimulation that is classically called a presynaptic-type increment, percent (some laboratories use 60) */
export const INCREMENT_SIGNIFICANT_PERCENT = 100;
/** Train-of-four ratio below which the model reports fade */
export const TOF_FADE_RATIO = 0.9;
/** Lowest enzyme activity the model accepts (avoids dividing by zero) */
export const ACHE_ACTIVITY_FLOOR = 0.01;

/* ───────────────────────── state ───────────────────────── */

/** What the junction is like. Every value is a fraction of normal unless stated. */
export interface JunctionState {
  /** functional acetylcholine receptors on the muscle (1 = normal) */
  receptorFraction: number;
  /** working release sites in the nerve terminal (1 = normal) */
  releaseSites: number;
  /** resting release probability as a fraction of normal (1 = normal) */
  releaseProbability: number;
  /** acetylcholinesterase activity (1 = normal, near 0 = fully inhibited) */
  acheActivity: number;
  /** fraction of receptors occupied by a non-depolarising (competitive) blocker, 0–1 */
  competitiveBlock: number;
  /** standing depolarising load from a depolarising blocker (0 = none) */
  depolarisingLoad: number;
}

export const NORMAL_JUNCTION: JunctionState = {
  receptorFraction: 1, releaseSites: 1, releaseProbability: 1, acheActivity: 1, competitiveBlock: 0, depolarisingLoad: 0,
};

export type Severity = 'mild' | 'moderate' | 'marked';
export const SEVERITIES: Severity[] = ['mild', 'moderate', 'marked'];
export const SEVERITY_LABEL: Record<Severity, string> = { mild: 'Mild', moderate: 'Moderate', marked: 'Marked' };

export type ConditionId =
  | 'myasthenia-gravis' | 'lambert-eaton' | 'botulism' | 'organophosphate' | 'ache-inhibitor'
  | 'non-depolarising-block' | 'depolarising-block';

export type SynapseSite = 'nerve terminal' | 'synaptic cleft' | 'muscle membrane';

/** The model values each toggle sets, by severity. Illustrative; chosen so the taught pattern appears. */
export const MYASTHENIA_RECEPTOR_FRACTION: Record<Severity, number> = { mild: 0.38, moderate: 0.33, marked: 0.27 };
export const LAMBERT_EATON_RELEASE_PROBABILITY: Record<Severity, number> = { mild: 0.24, moderate: 0.2, marked: 0.16 };
export const BOTULISM_RELEASE_SITES: Record<Severity, number> = { mild: 0.7, moderate: 0.5, marked: 0.15 };
export const BOTULISM_RELEASE_PROBABILITY = 0.45;
export const ORGANOPHOSPHATE_ACHE_ACTIVITY: Record<Severity, number> = { mild: 0.1, moderate: 0.05, marked: 0.03 };
/** A treatment-like, partial and reversible inhibition; the same at every severity setting */
export const ACHE_INHIBITOR_ACTIVITY = 0.4;
export const NON_DEPOLARISING_OCCUPANCY: Record<Severity, number> = { mild: 0.66, moderate: 0.74, marked: 0.82 };
export const DEPOLARISING_LOAD: Record<Severity, number> = { mild: 0.7, moderate: 1, marked: 1.5 };

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Combine the toggles that are switched on into one junction. Effects on the same step multiply. */
export function buildState(active: ConditionId[], severity: Severity): JunctionState {
  const s: JunctionState = { ...NORMAL_JUNCTION };
  const on = (id: ConditionId) => active.indexOf(id) >= 0;
  if (on('myasthenia-gravis')) s.receptorFraction *= MYASTHENIA_RECEPTOR_FRACTION[severity];
  if (on('lambert-eaton')) s.releaseProbability *= LAMBERT_EATON_RELEASE_PROBABILITY[severity];
  if (on('botulism')) { s.releaseSites *= BOTULISM_RELEASE_SITES[severity]; s.releaseProbability *= BOTULISM_RELEASE_PROBABILITY; }
  if (on('organophosphate')) s.acheActivity *= ORGANOPHOSPHATE_ACHE_ACTIVITY[severity];
  if (on('ache-inhibitor')) s.acheActivity *= ACHE_INHIBITOR_ACTIVITY;
  if (on('non-depolarising-block')) s.competitiveBlock = NON_DEPOLARISING_OCCUPANCY[severity];
  if (on('depolarising-block')) s.depolarisingLoad = DEPOLARISING_LOAD[severity];
  return s;
}

/* ───────────────────────── stimulation ───────────────────────── */

export type ProtocolId = 'slow' | 'fast' | 'tof';
export interface Protocol { id: ProtocolId; title: string; short: string; rateHz: number; count: number; what: string }

export const PROTOCOLS: Record<ProtocolId, Protocol> = {
  slow: {
    id: 'slow', title: 'Slow repetitive stimulation', short: '3 per second, 10 stimuli', rateHz: 3, count: 10,
    what: 'The slow rate used in [[proc.repetitive-nerve-stimulation]]. Each stimulus releases a little less acetylcholine than the one before, so a junction with no margin of safety shows a falling response (a decrement).',
  },
  fast: {
    id: 'fast', title: 'Fast repetitive stimulation', short: '30 per second for 1 second', rateHz: 30, count: 30,
    what: 'Fast stimulation, or a few seconds of maximal voluntary effort, lets calcium build up in the nerve terminal. A terminal that releases too little releases more, and the response grows (an increment).',
  },
  tof: {
    id: 'tof', title: 'Train-of-four', short: '2 per second, 4 stimuli', rateHz: 2, count: 4,
    what: 'Four stimuli half a second apart, as in [[proc.train-of-four-monitoring]]. The number of responses (the count) and the fourth compared with the first (the ratio) describe a neuromuscular block.',
  },
};
export const PROTOCOL_ORDER: ProtocolId[] = ['slow', 'fast', 'tof'];

export interface TrainResult {
  rateHz: number;
  /** muscle response to each stimulus, fraction of the healthy maximum (0–1) */
  responses: number[];
  /** end-plate potential at each stimulus, multiples of the firing threshold */
  endplatePotentials: number[];
  /** acetylcholine released at each stimulus, relative to a healthy first stimulus */
  releases: number[];
  /** fraction of fibers made unexcitable by lingering depolarisation at each stimulus */
  blocked: number[];
}

/** Fraction of muscle fibers whose end-plate potential reaches threshold */
export function firingFraction(epp: number): number {
  return 1 / (1 + Math.exp(-(epp - 1) / FIRING_SPREAD));
}

/** Fraction of fibers made unexcitable by a standing depolarising load */
export function blockedFraction(load: number): number {
  const t = clamp((load - BLOCK_LOAD_ONSET) / (BLOCK_LOAD_FULL - BLOCK_LOAD_ONSET), 0, 1);
  return t * t * (3 - 2 * t);
}

function sanitise(state: JunctionState): JunctionState {
  return {
    receptorFraction: clamp(state.receptorFraction, 0, 1),
    releaseSites: clamp(state.releaseSites, 0, 1),
    releaseProbability: clamp(state.releaseProbability, 0, 1),
    acheActivity: clamp(state.acheActivity, ACHE_ACTIVITY_FLOOR, 1),
    competitiveBlock: clamp(state.competitiveBlock, 0, 1),
    depolarisingLoad: Math.max(0, state.depolarisingLoad),
  };
}

/** Run one train of stimuli through the model. Deterministic: the same inputs always give the same train. */
export function simulateTrain(input: JunctionState, rateHz: number, count: number): TrainResult {
  const state = sanitise(input);
  const n = Math.max(0, Math.floor(count));
  const dt = 1 / Math.max(0.1, rateHz);
  const openReceptors = state.receptorFraction * (1 - state.competitiveBlock);
  const lost = 1 - state.acheActivity;
  const tonic = state.depolarisingLoad
    + TONIC_LOAD * (1 / state.acheActivity - 1) * state.releaseSites * state.releaseProbability * openReceptors;
  const clearance = Math.exp(-dt * state.acheActivity / CLEARANCE_TAU_S);
  const calciumDecay = Math.exp(-dt / FACILITATION_TAU_S);

  let store = 1;
  let calcium = 0;
  let phasic = 0;
  const out: TrainResult = { rateHz, responses: [], endplatePotentials: [], releases: [], blocked: [] };
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      // the interval since the last stimulus: refill the store, clear calcium and lingering acetylcholine
      calcium *= calciumDecay;
      const refillRate = (1 + MOBILISATION_GAIN * calcium) / (REFILL_TAU_S * (1 + PRESYNAPTIC_BLOCK_GAIN * state.competitiveBlock));
      store = 1 - (1 - store) * Math.exp(-refillRate * dt);
      phasic *= clearance;
    }
    const facilitation = Math.min(FACILITATION_MAX, 1 + FACILITATION_GAIN * calcium);
    const p = Math.min(RELEASE_PROBABILITY_MAX, RELEASE_PROBABILITY_NORMAL * state.releaseProbability * facilitation);
    const release = state.releaseSites * store * p / RELEASE_PROBABILITY_NORMAL;
    const epp = SAFETY_FACTOR * release * openReceptors * (1 + ACHE_EPP_GAIN * lost);
    const blocked = blockedFraction(tonic + phasic);
    out.releases.push(release);
    out.endplatePotentials.push(epp);
    out.blocked.push(blocked);
    out.responses.push((1 - blocked) * firingFraction(epp));
    store -= store * p;
    calcium += 1;
    phasic += PHASIC_LOAD_GAIN * release * openReceptors * lost;
  }
  return out;
}

export const runProtocol = (state: JunctionState, id: ProtocolId): TrainResult =>
  simulateTrain(state, PROTOCOLS[id].rateHz, PROTOCOLS[id].count);

/* ───────────────────────── measurements ───────────────────────── */

/** Fall from the first to the fourth response, percent of the first (negative = it grew). Null if the first is absent. */
export function decrementPercent(responses: number[]): number | null {
  if (responses.length < 4 || responses[0] < DETECTION_THRESHOLD) return null;
  return (1 - responses[3] / responses[0]) * 100;
}

/** Change from the first to the last response, percent of the first (positive = increment). Null if the first is absent. */
export function changePercent(responses: number[]): number | null {
  if (responses.length < 2 || responses[0] < DETECTION_THRESHOLD) return null;
  return (responses[responses.length - 1] / responses[0] - 1) * 100;
}

/** Train-of-four count: how many of the four responses can be detected (they disappear from the fourth backwards) */
export function tofCount(responses: number[]): number {
  let c = 0;
  for (let i = 0; i < Math.min(4, responses.length); i++) if (responses[i] >= DETECTION_THRESHOLD) c++;
  return c;
}

/** Train-of-four ratio: fourth response ÷ first. Null unless all four responses are present. */
export function tofRatio(responses: number[]): number | null {
  if (tofCount(responses) < 4) return null;
  return responses[3] / responses[0];
}

export type Pattern = 'normal' | 'decrement' | 'increment' | 'uniform-reduction' | 'no-response';

export const PATTERN_LABEL: Record<Pattern, string> = {
  normal: 'Normal: full, steady responses',
  decrement: 'Decrement and fade: each response smaller than the last',
  increment: 'Low at rest, then an increment with fast stimulation',
  'uniform-reduction': 'Reduced but steady: no decrement, no fade',
  'no-response': 'No response to any stimulus',
};

export const PATTERN_MEANING: Record<Pattern, string> = {
  normal: 'The end-plate potential is about four times what a fiber needs, so the normal run-down of acetylcholine release during a train is invisible. This spare capacity is the margin of safety.',
  decrement: 'The margin of safety is gone, so the normal run-down of release during a train now drops fibers out one by one. This is the pattern of too few working receptors: myasthenia gravis, or a non-depolarising blocker, where it is called fade.',
  increment: 'Too little acetylcholine is released, so the first response is small. Fast stimulation builds calcium up in the nerve terminal, release rises and the response grows. This is the presynaptic pattern, typical of Lambert–Eaton syndrome and seen less reliably in botulism.',
  'uniform-reduction': 'Some fibers do not respond at all, and the rest respond normally to every stimulus. Fibers held depolarised by a depolarising blocker or by acetylcholine that is not broken down behave like this; so does a nerve terminal with fewer working release sites.',
  'no-response': 'Transmission fails at every stimulus. No pattern can be read from an absent response.',
};

export interface Summary {
  slow: { first: number; fourth: number; decrementPercent: number | null };
  fast: { first: number; last: number; peak: number; changePercent: number | null };
  tof: { count: number; ratio: number | null; fade: boolean };
  pattern: Pattern;
  /** true when the response falls by the significant amount during fast stimulation even though the pattern is named for something else */
  fastDecrement: boolean;
}

export function summarise(state: JunctionState): Summary {
  const slow = runProtocol(state, 'slow').responses;
  const fast = runProtocol(state, 'fast').responses;
  const tof = runProtocol(state, 'tof').responses;
  const dec = decrementPercent(slow);
  const chg = changePercent(fast);
  const peak = Math.max.apply(null, fast);
  const last = fast[fast.length - 1];
  const ratio = tofRatio(tof);
  const count = tofCount(tof);

  let pattern: Pattern;
  const grew = chg !== null ? chg >= INCREMENT_SIGNIFICANT_PERCENT : last >= 2 * DETECTION_THRESHOLD;
  if (grew) pattern = 'increment';
  else if (dec === null) pattern = 'no-response';
  else if (dec !== null && dec >= DECREMENT_SIGNIFICANT_PERCENT) pattern = 'decrement';
  else if (slow[0] < 0.9) pattern = 'uniform-reduction';
  else pattern = 'normal';

  return {
    slow: { first: slow[0], fourth: slow[3], decrementPercent: dec },
    fast: { first: fast[0], last, peak, changePercent: chg },
    tof: { count, ratio, fade: count < 4 || (ratio !== null && ratio < TOF_FADE_RATIO) },
    pattern,
    fastDecrement: chg !== null && chg <= -DECREMENT_SIGNIFICANT_PERCENT,
  };
}

/* ───────────────────────── the drawing ───────────────────────── */

export const DRAWN_VESICLES = 8;
export const DRAWN_RECEPTORS = 10;
export const DRAWN_ENZYMES = 5;

/** Counts the synapse drawing uses, so the picture always agrees with the model */
export interface SynapseView {
  /** vesicles shown releasing on a first stimulus, out of DRAWN_VESICLES */
  vesiclesReleasing: number;
  /** receptors shown open, blocked by a competitive drug, or missing; they add up to DRAWN_RECEPTORS */
  receptorsOpen: number;
  receptorsBlocked: number;
  receptorsMissing: number;
  /** enzyme molecules shown working, out of DRAWN_ENZYMES */
  enzymesActive: number;
  /** true when calcium entry into the terminal is impaired (release probability reduced) */
  calciumEntryReduced: boolean;
  /** true when release sites are disabled */
  releaseSitesDisabled: boolean;
  /** true when a depolarising drug is holding receptors open */
  depolarisingAgent: boolean;
  /** true when acetylcholine lingers in the cleft */
  transmitterLingers: boolean;
  description: string;
}

export function synapseView(input: JunctionState): SynapseView {
  const s = sanitise(input);
  const releaseScale = s.releaseSites * s.releaseProbability;
  const vesiclesReleasing = releaseScale >= 1 ? DRAWN_VESICLES : Math.max(releaseScale > 0 ? 1 : 0, Math.min(DRAWN_VESICLES - 1, Math.round(DRAWN_VESICLES * releaseScale)));
  const present = s.receptorFraction >= 1 ? DRAWN_RECEPTORS : Math.min(DRAWN_RECEPTORS - 1, Math.round(DRAWN_RECEPTORS * s.receptorFraction));
  const receptorsBlocked = s.competitiveBlock <= 0 ? 0 : Math.max(1, Math.round(present * s.competitiveBlock));
  const receptorsOpen = present - receptorsBlocked;
  const enzymesActive = s.acheActivity >= 1 ? DRAWN_ENZYMES : Math.min(DRAWN_ENZYMES - 1, Math.round(DRAWN_ENZYMES * s.acheActivity));
  const view = {
    vesiclesReleasing, receptorsOpen, receptorsBlocked, receptorsMissing: DRAWN_RECEPTORS - present, enzymesActive,
    calciumEntryReduced: s.releaseProbability < 1, releaseSitesDisabled: s.releaseSites < 1,
    depolarisingAgent: s.depolarisingLoad > 0, transmitterLingers: s.acheActivity < 1,
  };
  const parts: string[] = [];
  parts.push(view.calciumEntryReduced || view.releaseSitesDisabled
    ? `The nerve terminal releases acetylcholine from ${vesiclesReleasing} of ${DRAWN_VESICLES} drawn vesicles${view.calciumEntryReduced ? '; calcium entry is reduced' : ''}${view.releaseSitesDisabled ? '; some release sites are disabled' : ''}.`
    : `The nerve terminal releases acetylcholine from all ${DRAWN_VESICLES} drawn vesicles.`);
  parts.push(enzymesActive === DRAWN_ENZYMES
    ? 'In the cleft, acetylcholinesterase breaks acetylcholine down normally.'
    : `In the cleft, only ${enzymesActive} of ${DRAWN_ENZYMES} drawn acetylcholinesterase molecules are working, so acetylcholine lingers.`);
  parts.push(`On the muscle membrane, ${receptorsOpen} of ${DRAWN_RECEPTORS} drawn receptors are free to open`
    + (view.receptorsMissing ? `, ${view.receptorsMissing} are missing` : '')
    + (receptorsBlocked ? `, ${receptorsBlocked} are occupied by a non-depolarising blocker` : '')
    + (view.depolarisingAgent ? '; a depolarising drug is holding receptors open and the membrane depolarised' : '') + '.');
  return { ...view, description: parts.join(' ') };
}

/* ───────────────────────── teaching content ───────────────────────── */

export interface ConditionInfo {
  id: ConditionId;
  title: string;
  label: string;
  site: SynapseSite;
  change: string;
  usesSeverity: boolean;
  mechanism: string;
  onStimulation: string;
  bedside: string[];
  linkId: string;
  seeAlso: string[];
  sources: string[];
}

export const CONDITIONS: ConditionInfo[] = [
  {
    id: 'myasthenia-gravis', title: 'Myasthenia gravis', label: 'Myasthenia gravis', site: 'muscle membrane',
    change: 'fewer working receptors', usesSeverity: true,
    mechanism: 'In [[cond.myasthenia-gravis]] antibodies, most often against the acetylcholine receptor, reduce the number of working receptors and flatten the folds of the muscle membrane. The nerve releases a normal amount of acetylcholine, but each release produces a smaller end-plate potential, so the margin of safety is lost.',
    onStimulation: 'A decrement at slow rates: the first response may be near normal, then responses fall over the first four or five stimuli and level off. A fall of more than about 10% is the usual laboratory criterion in [[proc.repetitive-nerve-stimulation]]. Switch on the acetylcholinesterase inhibitor as well to see the decrement shrink.',
    bedside: [
      '[[find.fatigable-weakness|Fatigable weakness]]: strength falls with repeated or sustained effort and recovers with rest, the bedside form of the decrement.',
      'Drooping eyelids and double vision that vary through the day; ptosis may improve with cooling ([[proc.ice-pack-test]]).',
      '[[find.bulbar-weakness]] (nasal or slurred speech, trouble chewing and swallowing) and, in [[cond.myasthenic-crisis]], [[find.respiratory-muscle-weakness]].',
      'Pupils, sensation and tendon reflexes stay normal, because the fault is at the muscle side of the junction only.',
    ],
    linkId: 'cond.myasthenia-gravis', seeAlso: ['cond.myasthenic-crisis', 'proc.ice-pack-test', 'proc.repetitive-nerve-stimulation'],
    sources: ['src.myasthenia-2020', 'src.openstax-ap2e'],
  },
  {
    id: 'lambert-eaton', title: 'Lambert-Eaton myasthenic syndrome', label: 'Lambert-Eaton syndrome', site: 'nerve terminal',
    change: 'less calcium entry, so less release', usesSeverity: true,
    mechanism: 'In [[cond.lambert-eaton-syndrome]] antibodies block the voltage-gated calcium channels of the nerve terminal. Less calcium enters with each nerve impulse, so fewer vesicles of acetylcholine are released. The receptors and the enzyme are normal.',
    onStimulation: 'A small response at rest that grows markedly (an increment) with fast stimulation or straight after a few seconds of maximal effort, because calcium builds up in the terminal faster than it is cleared. At slow rates the response stays small and may fall a little.',
    bedside: [
      '[[find.proximal-weakness]], usually of the legs first, that may briefly improve after a few seconds of effort before tiring.',
      'Reduced or absent tendon reflexes that can return for a short time after the muscle is contracted hard.',
      'Dry mouth and other autonomic symptoms, because the same calcium channels serve autonomic nerve endings.',
      'It is often linked to an underlying cancer, classically small-cell lung cancer, so the diagnosis prompts a search for one.',
    ],
    linkId: 'cond.lambert-eaton-syndrome', seeAlso: ['proc.repetitive-nerve-stimulation', 'proc.electromyography', 'find.proximal-weakness'],
    sources: ['src.openstax-ap2e'],
  },
  {
    id: 'botulism', title: 'Botulism', label: 'Botulism', site: 'nerve terminal',
    change: 'release machinery disabled', usesSeverity: true,
    mechanism: 'In [[cond.botulism]] the toxin enters the nerve terminal and cuts the proteins that let vesicles fuse with the membrane, so acetylcholine cannot be released. Affected release sites stay out of action until the terminal regrows, which takes weeks. [[drug.botulinum-toxin]] uses the same effect locally and on purpose.',
    onStimulation: 'Small responses. Fast stimulation may give a modest increment, usually smaller than in Lambert-Eaton syndrome, and none when the block is severe: with the marked setting the model gives no response at all.',
    bedside: [
      'A descending, symmetrical, flaccid paralysis that starts in the cranial nerves: blurred or double vision, drooping eyelids, slurred speech and trouble swallowing ([[find.bulbar-weakness]]).',
      'Large, poorly reactive pupils, dry mouth and constipation, because autonomic nerve endings that use acetylcholine are blocked too.',
      'No sensory loss, usually no fever, and a clear mind.',
      'Weakness can descend to the breathing muscles: [[find.respiratory-muscle-weakness]] is the danger.',
    ],
    linkId: 'cond.botulism', seeAlso: ['drug.botulism-antitoxin', 'drug.botulinum-toxin', 'proc.bedside-respiratory-muscle-testing'],
    sources: ['src.botulism-cdc-2021', 'src.openstax-ap2e'],
  },
  {
    id: 'organophosphate', title: 'Organophosphate exposure', label: 'Organophosphate exposure', site: 'synaptic cleft',
    change: 'enzyme almost fully inhibited', usesSeverity: true,
    mechanism: 'In [[cond.organophosphate-poisoning]] the insecticide or nerve agent binds acetylcholinesterase, and the bond becomes permanent with time. Acetylcholine is not broken down, so it builds up at every synapse that uses it. At the muscle it first over-stimulates the end plate and then holds it depolarised, which makes the muscle fibers unexcitable.',
    onStimulation: 'With a mild setting the slow train looks near normal but the response falls during fast stimulation, as acetylcholine accumulates faster than it is cleared. With stronger settings fibers are already unexcitable at rest and every response is small.',
    bedside: [
      'A cholinergic picture from too much acetylcholine at other synapses: watery eyes, drooling, sweating, tight chest and wheeze, abdominal cramps, vomiting, diarrhoea and small pupils.',
      'Muscle twitching ([[find.fasciculations]]), cramps and then weakness as the end plates move from over-stimulated to blocked.',
      'The breathing muscles can fail while the airway fills with secretions: [[find.respiratory-muscle-weakness]] is the main threat.',
      '[[drug.pralidoxime]] can pull the agent off the enzyme, but only before the bond has set.',
    ],
    linkId: 'cond.organophosphate-poisoning', seeAlso: ['drug.pralidoxime', 'drug.acetylcholinesterase-inhibitors', 'find.fasciculations'],
    sources: ['src.openstax-ap2e'],
  },
  {
    id: 'ache-inhibitor', title: 'Acetylcholinesterase inhibitor', label: 'Cholinesterase inhibitor (treatment)', site: 'synaptic cleft',
    change: 'enzyme partly inhibited', usesSeverity: false,
    mechanism: 'An [[drug.acetylcholinesterase-inhibitors|acetylcholinesterase inhibitor]] slows the breakdown of acetylcholine, so each release acts on the receptors for longer. Where receptors are scarce, as in myasthenia gravis, that larger, longer signal can restore the margin of safety. It is the same mechanism as organophosphate poisoning but partial and reversible.',
    onStimulation: 'On its own it changes little in a normal junction. Combine it with the myasthenia or the non-depolarising-block toggle and watch the slow decrement shrink, because the longer-acting acetylcholine props up the end-plate potential.',
    bedside: [
      'In myasthenia, better and longer-lasting strength after a dose; it treats the symptom, not the antibody.',
      'Too much causes a cholinergic picture (watery eyes, drooling, cramps, small pupils, fasciculations) that itself looks like weakness, so dosing is a balance.',
      'It also reverses a non-depolarising blocker, which is the other everyday use of these drugs.',
    ],
    linkId: 'drug.acetylcholinesterase-inhibitors', seeAlso: ['cond.myasthenia-gravis', 'drug.neuromuscular-blocker-reversal'],
    sources: ['src.myasthenia-2020', 'src.openstax-ap2e'],
  },
  {
    id: 'non-depolarising-block', title: 'Non-depolarising blockade', label: 'Non-depolarising blocker', site: 'muscle membrane',
    change: 'receptors competitively occupied', usesSeverity: true,
    mechanism: 'A non-depolarising neuromuscular blocker sits on the acetylcholine receptor without opening it and competes with the transmitter. Enough acetylcholine can still outcompete it, so the block is surmountable: that is why an acetylcholinesterase inhibitor or sugammadex can reverse it ([[drug.neuromuscular-blocker-reversal]]).',
    onStimulation: 'Fade: a decrement at slow rates and across the train-of-four, where the fourth twitch is clearly smaller than the first. The train-of-four ratio and count fall as the block deepens; they are the everyday measure in [[proc.train-of-four-monitoring]]. Add the inhibitor to see fade lessen.',
    bedside: [
      'Flaccid weakness with no twitching beforehand, used on purpose during anaesthesia.',
      'Fade on the train-of-four and on sustained effort; recovery of the ratio towards normal tracks reversal.',
      'Residual block after surgery shows as a weak grip, trouble lifting the head and swallowing problems.',
    ],
    linkId: 'proc.train-of-four-monitoring', seeAlso: ['drug.neuromuscular-blocker-reversal', 'drug.acetylcholinesterase-inhibitors'],
    sources: ['src.nmb-asa-2023', 'src.openstax-ap2e'],
  },
  {
    id: 'depolarising-block', title: 'Depolarising blockade', label: 'Depolarising blocker', site: 'muscle membrane',
    change: 'receptors held open, membrane depolarised', usesSeverity: true,
    mechanism: 'A depolarising blocker opens the acetylcholine receptors and keeps them open. The end plate and the membrane around it stay depolarised, so after a first contraction the fibers cannot fire again until the drug wears off. Giving an acetylcholinesterase inhibitor does not help and can make it worse, because more acetylcholine deepens the depolarisation.',
    onStimulation: 'A reduced but steady response: every stimulus gives the same smaller twitch, with no fade and little decrement, until the fibers are fully blocked and stop responding. Adding the inhibitor does not restore the response in this model.',
    bedside: [
      'Brief muscle twitching as the drug first acts, then flaccid paralysis.',
      'No fade on the train-of-four early on, which separates it from a non-depolarising block.',
      'With repeated or large exposure it can take on fade-like features; this simplified model does not show that change.',
    ],
    linkId: 'proc.train-of-four-monitoring', seeAlso: ['drug.neuromuscular-blocker-reversal'],
    sources: ['src.nmb-asa-2023', 'src.openstax-ap2e'],
  },
];

export const CONDITION_BY_ID: Record<ConditionId, ConditionInfo> = CONDITIONS.reduce((m, c) => {
  m[c.id] = c; return m;
}, {} as Record<ConditionId, ConditionInfo>);

export const CONDITION_ORDER: ConditionId[] = CONDITIONS.map((c) => c.id);

/** A plain line naming where in the junction a given state acts, for the drawing's text alternative */
export const SITE_LABEL: Record<SynapseSite, string> = {
  'nerve terminal': 'Nerve terminal (release)',
  'synaptic cleft': 'Synaptic cleft (breakdown)',
  'muscle membrane': 'Muscle membrane (receptors)',
};

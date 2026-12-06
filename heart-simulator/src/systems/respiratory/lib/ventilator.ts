/**
 * Ventilator lab: a single-compartment lung driven by a ventilator.
 *
 * TEACHING MODEL — not a ventilator, not a patient simulator and not decision support. Pure and deterministic: no
 * clock, no randomness, no browser APIs. The same inputs always give the same samples.
 *
 * ── The model ───────────────────────────────────────────────────────────────────────────────────────────────────────
 * One balloon (compliance C) on one straw (resistance R). The equation of motion of the respiratory system:
 *
 *     Paw + Pmus = flow × R + V / C
 *
 *   Paw   pressure at the airway opening, cmH2O (what the ventilator's pressure trace shows)
 *   Pmus  pressure made by the patient's inspiratory muscles, cmH2O (0 in a passive patient; a spontaneous effort is
 *         a pull, i.e. a negative pleural pressure — written here as a positive number on the left-hand side)
 *   flow  gas flow into the lung, L/s (negative while breathing out)
 *   V     lung volume above the relaxed volume at zero airway pressure, L
 *   R     airway + tube resistance, cmH2O per L/s (one value for inspiration, one for expiration)
 *   C     compliance of the whole respiratory system (lung + chest wall), L/cmH2O
 *
 * V / C is the alveolar pressure. At the end of expiration it is the TOTAL PEEP; the part of it above the set PEEP is
 * auto-PEEP (intrinsic PEEP). Writing V = V(end-expiration) + volume of this breath gives the textbook form
 *
 *     Paw = flow × R + (volume of this breath) / C + total PEEP          (passive patient)
 *
 * so in volume control: peak = flow × R + VT / C + total PEEP, plateau (no flow) = VT / C + total PEEP, and
 * peak − plateau = flow × R.
 *
 * ── Integration ─────────────────────────────────────────────────────────────────────────────────────────────────────
 * Fixed step DT = 5 ms. Every phase is advanced with the backward-Euler (implicit) form of dV/dt, e.g. for a pressure
 * target P:  V' = (V + DT × (P + Pmus) / R) / (1 + DT / (R × C)).  That update is unconditionally stable, so it cannot
 * oscillate or blow up for any allowed R × C (the shortest allowed time constant is 2 × 0.010 = 0.02 s = 4 steps).
 *
 * ── Assumptions and their limits (all deliberate simplifications) ───────────────────────────────────────────────────
 *  1. ONE compartment. Real lungs have many units with different time constants; regional over-distension, recruitment
 *     and pendelluft are not represented.
 *  2. LINEAR compliance and resistance. The real pressure–volume curve is S-shaped and resistance depends on flow and
 *     lung volume; the loops here are therefore straight-sided. Valid as a first approximation for tidal breaths only.
 *  3. Expiration is passive through the expiratory resistance to an ideal PEEP valve (airway pressure reads exactly the
 *     set PEEP during expiration). There is no flow limitation / dynamic airway collapse: air trapping here comes only
 *     from a long time constant (R × C) and a short expiratory time. Because resistance is linear, the first instant
 *     of expiratory flow is (alveolar pressure − PEEP) / R, which is unrealistically high when R is set very low.
 *  4. The patient is passive unless a spontaneous effort is configured (rate + strength). An effort is a half-sine of
 *     muscle pressure on its own fixed clock; it does not react to the ventilator, to blood gases or to discomfort.
 *  5. Triggering is a pressure trigger: a breath starts when the effort exceeds the elastic recoil still above PEEP
 *     (the auto-PEEP at that instant) plus the set sensitivity. That is why trapped gas causes missed triggers.
 *  6. The square (constant) flow pattern is the only volume-control pattern; pressure breaths rise instantly to the
 *     target but the machine's flow is capped at MAX_PRESSURE_FLOW.
 *  7. The high-pressure ALARM limit only alarms. A real ventilator also ends the breath at that limit; here the breath
 *     continues so that peak and plateau stay comparable, and only a fixed relief valve (RELIEF_PRESSURE) ends it.
 *  8. A leak is a fixed conductance from the circuit to the room that acts while the circuit is above PEEP (inspiration
 *     and holds); the ventilator is assumed to make up for it at PEEP. Volume control does not compensate for the
 *     leak, pressure modes do.
 *  9. Pressure support has no backup ventilation: with no effort there are no breaths and only the apnea alarm.
 * 10. Gas exchange is NOT simulated. The only relation offered is the steady-state proportionality
 *     PaCO2 ∝ 1 / alveolar ventilation (see gasExchangeEstimate), to teach the direction of change. Oxygenation is
 *     never given a number. Hemodynamics are not modelled at all.
 * 11. Adults only. Predicted body weight 40–100 kg.
 */

/* ────────────────────────────────────────────── constants ──────────────────────────────────────────────────────── */

/** Integration step, seconds */
export const DT = 0.005;
/** Highest inspiratory flow volume control may use, L/s (120 L/min); the inspiratory time is lengthened to respect it */
export const MAX_VC_FLOW = 2;
/** Highest flow the machine can give in a pressure breath (lung + any leak), L/s (180 L/min) */
export const MAX_PRESSURE_FLOW = 3;
/** Fixed safety relief: inspiration ends if airway pressure reaches this, cmH2O */
export const RELIEF_PRESSURE = 80;
/** Pressure support cycles to expiration when flow falls to this fraction of the breath's peak flow */
export const PS_CYCLE_FRACTION = 0.25;
/** Pressure support: shortest and longest inspiration, seconds */
export const PS_MIN_TI = 0.2;
export const PS_MAX_TI = 3;
/** Shortest expiration before a new breath may be triggered, and the shortest the settings may leave, seconds */
export const MIN_EXPIRATORY_TIME = 0.25;
/** An end-inspiratory pause shorter than this is not read as a plateau, seconds */
export const MIN_PLATEAU_PAUSE = 0.2;
/** Anatomic dead space used by default: about 2.2 mL per kg predicted body weight (about 150 mL at 70 kg) */
export const DEAD_SPACE_ML_PER_KG = 2.2;
/**
 * Reference alveolar ventilation for the PaCO2 proportionality: 60 mL/kg predicted body weight per minute
 * (4.2 L/min at 70 kg — e.g. (450 − 154 mL) × 14 breaths/min), paired with a reference PaCO2 of 40 mmHg.
 */
export const BASELINE_ALVEOLAR_VENTILATION_ML_PER_KG_MIN = 60;
export const REFERENCE_PACO2_MMHG = 40;
/** Exhaling about 95 % of a breath takes about three time constants (1 − e⁻³ = 0.95); one takes about 63 % */
export const TIME_CONSTANTS_FOR_95_PERCENT = 3;

/** Teaching thresholds used by the explanations (they agree with the mechanical-ventilation and compliance pages) */
export const TEACHING = {
  /** Tidal volume commonly used for lung protection, mL/kg predicted body weight */
  vtProtectiveLow: 6,
  vtProtectiveHigh: 8,
  /** Lowest tidal volume of the lung-protective range, mL/kg */
  vtFloor: 4,
  /** Plateau pressure commonly kept at or below this, cmH2O */
  plateauLimit: 30,
  /** Driving pressure often quoted as a level to stay below, cmH2O */
  drivingPressureLimit: 15,
} as const;

/* ────────────────────────────────────────────── types ──────────────────────────────────────────────────────────── */

export type VentMode = 'vc' | 'pc' | 'ps';

export const MODE_LABEL: Record<VentMode, string> = {
  vc: 'Volume control',
  pc: 'Pressure control',
  ps: 'Pressure support',
};

export interface Patient {
  /** Respiratory-system compliance, mL/cmH2O */
  compliance: number;
  /** Inspiratory resistance (airways + tube), cmH2O per L/s */
  rInsp: number;
  /** Expiratory resistance, cmH2O per L/s */
  rExp: number;
  /** Predicted body weight, kg */
  pbwKg: number;
  /** Spontaneous efforts per minute (0 = passive) */
  effortRate: number;
  /** Peak inspiratory muscle pressure of each effort, cmH2O */
  effortStrength: number;
  /** Length of each effort, seconds */
  effortDuration: number;
  /** Dead space in mL; null = DEAD_SPACE_ML_PER_KG × predicted body weight */
  deadSpaceMl: number | null;
  /** Leak from the circuit / around the cuff, L/s per cmH2O (0 = none) */
  leak: number;
  /** The circuit has come apart from the patient */
  disconnected: boolean;
}

export interface VentSettings {
  mode: VentMode;
  /** Set (mandatory) breaths per minute; not used by pressure support */
  rate: number;
  /** Set tidal volume, mL (volume control) */
  tidalVolumeMl: number;
  /** Inspiratory pressure above PEEP, cmH2O (pressure control and pressure support) */
  inspiratoryPressure: number;
  /** Positive end-expiratory pressure, cmH2O */
  peep: number;
  /** Fraction of inspired oxygen, 0.21–1.0 (displayed and discussed only — oxygenation is not computed) */
  fio2: number;
  /** Inspiratory time including any pause, seconds (volume and pressure control) */
  inspiratoryTime: number;
  /** End-inspiratory pause, seconds, part of the inspiratory time (volume control) */
  pauseTime: number;
  /** Pressure trigger sensitivity, cmH2O below the end-expiratory pressure */
  triggerSensitivity: number;
}

export interface Range { min: number; max: number; step: number; def: number; unit: string; label: string }

/** Allowed ("safe for the model") ranges of the ventilator settings */
export const SETTING_RANGES: Record<Exclude<keyof VentSettings, 'mode'>, Range> = {
  rate: { min: 4, max: 40, step: 1, def: 14, unit: 'breaths/min', label: 'Rate' },
  tidalVolumeMl: { min: 200, max: 1000, step: 10, def: 450, unit: 'mL', label: 'Tidal volume' },
  inspiratoryPressure: { min: 5, max: 40, step: 1, def: 8, unit: 'cmH2O', label: 'Inspiratory pressure above PEEP' },
  peep: { min: 0, max: 24, step: 1, def: 5, unit: 'cmH2O', label: 'PEEP' },
  fio2: { min: 0.21, max: 1, step: 0.01, def: 0.4, unit: '', label: 'FiO2' },
  inspiratoryTime: { min: 0.3, max: 3, step: 0.05, def: 1, unit: 's', label: 'Inspiratory time' },
  pauseTime: { min: 0, max: 1, step: 0.1, def: 0, unit: 's', label: 'End-inspiratory pause' },
  triggerSensitivity: { min: 0.5, max: 10, step: 0.5, def: 2, unit: 'cmH2O', label: 'Trigger sensitivity' },
};

/** Allowed ranges of the adjustable patient values */
export const PATIENT_RANGES = {
  compliance: { min: 10, max: 150, step: 1, def: 60, unit: 'mL/cmH2O', label: 'Compliance' },
  rInsp: { min: 2, max: 60, step: 1, def: 8, unit: 'cmH2O/L/s', label: 'Inspiratory resistance' },
  rExp: { min: 2, max: 60, step: 1, def: 8, unit: 'cmH2O/L/s', label: 'Expiratory resistance' },
  pbwKg: { min: 40, max: 100, step: 1, def: 70, unit: 'kg', label: 'Predicted body weight' },
  effortRate: { min: 0, max: 40, step: 1, def: 0, unit: 'efforts/min', label: 'Patient effort rate' },
  effortStrength: { min: 0, max: 20, step: 1, def: 0, unit: 'cmH2O', label: 'Patient effort strength' },
  effortDuration: { min: 0.4, max: 2, step: 0.1, def: 1, unit: 's', label: 'Effort length' },
  deadSpaceMl: { min: 50, max: 400, step: 5, def: 154, unit: 'mL', label: 'Dead space' },
  leak: { min: 0, max: 0.05, step: 0.005, def: 0, unit: 'L/s per cmH2O', label: 'Leak' },
} as const satisfies Record<string, Range>;

export type PresetId = 'normal' | 'ards' | 'obstructive';

export interface PatientPreset { id: PresetId; label: string; note: string; patient: Patient }

const passive = { effortRate: 0, effortStrength: 0, effortDuration: 1, deadSpaceMl: null, leak: 0, disconnected: false };

/**
 * Patient presets. Illustrative values for an intubated adult of 70 kg predicted body weight; resistance includes the
 * endotracheal tube. Real patients vary widely.
 */
export const PATIENT_PRESETS: PatientPreset[] = [
  {
    id: 'normal',
    label: 'Normal lungs',
    note: 'Compliance 60 mL/cmH2O, resistance 8 cmH2O/L/s in and out (tube included).',
    patient: { compliance: 60, rInsp: 8, rExp: 8, pbwKg: 70, ...passive },
  },
  {
    id: 'ards',
    label: 'ARDS (stiff lungs)',
    note: 'Low compliance, 25 mL/cmH2O; resistance 10 cmH2O/L/s. Short time constant: fills and empties fast.',
    patient: { compliance: 25, rInsp: 10, rExp: 10, pbwKg: 70, ...passive },
  },
  {
    id: 'obstructive',
    label: 'Asthma / COPD (narrow airways)',
    note: 'High resistance, 20 cmH2O/L/s in and 30 out; compliance 60 mL/cmH2O. Long time constant: slow to empty, traps gas.',
    patient: { compliance: 60, rInsp: 20, rExp: 30, pbwKg: 70, ...passive },
  },
];

export function presetPatient(id: PresetId): Patient {
  for (let i = 0; i < PATIENT_PRESETS.length; i++) if (PATIENT_PRESETS[i].id === id) return { ...PATIENT_PRESETS[i].patient };
  return { ...PATIENT_PRESETS[0].patient };
}

export const DEFAULT_SETTINGS: VentSettings = {
  mode: 'vc',
  rate: SETTING_RANGES.rate.def,
  tidalVolumeMl: SETTING_RANGES.tidalVolumeMl.def,
  inspiratoryPressure: SETTING_RANGES.inspiratoryPressure.def,
  peep: SETTING_RANGES.peep.def,
  fio2: SETTING_RANGES.fio2.def,
  inspiratoryTime: SETTING_RANGES.inspiratoryTime.def,
  pauseTime: SETTING_RANGES.pauseTime.def,
  triggerSensitivity: SETTING_RANGES.triggerSensitivity.def,
};

/* ────────────────────────────────────────────── helpers ────────────────────────────────────────────────────────── */

const finite = (v: number, fallback: number) => (typeof v === 'number' && isFinite(v) ? v : fallback);
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const inRange = (v: number, r: Range) => clamp(finite(v, r.def), r.min, r.max);

/**
 * Predicted body weight (kg) from height and sex, the ARDS Network formula:
 * men 50 + 2.3 × (height in inches − 60); women 45.5 + 2.3 × (height in inches − 60).
 */
export function predictedBodyWeightKg(heightCm: number, sex: 'male' | 'female'): number {
  const inches = heightCm / 2.54;
  return (sex === 'male' ? 50 : 45.5) + 2.3 * (inches - 60);
}

/** Every patient value forced into its allowed range */
export function normalizePatient(p: Patient): Patient {
  const R = PATIENT_RANGES;
  return {
    compliance: inRange(p.compliance, R.compliance),
    rInsp: inRange(p.rInsp, R.rInsp),
    rExp: inRange(p.rExp, R.rExp),
    pbwKg: inRange(p.pbwKg, R.pbwKg),
    effortRate: inRange(p.effortRate, R.effortRate),
    effortStrength: inRange(p.effortStrength, R.effortStrength),
    effortDuration: inRange(p.effortDuration, R.effortDuration),
    deadSpaceMl: p.deadSpaceMl === null || p.deadSpaceMl === undefined ? null : inRange(p.deadSpaceMl, R.deadSpaceMl),
    leak: inRange(p.leak, R.leak),
    disconnected: !!p.disconnected,
  };
}

export interface EffectiveSettings extends VentSettings {
  /** Seconds per mandatory breath (60 / rate) */
  cycleTime: number;
  /** Volume control: seconds of inspiratory flow (inspiratory time − pause) */
  flowTime: number;
  /** Volume control: the constant inspiratory flow, L/s */
  flow: number;
}

/**
 * Settings forced into their allowed ranges and made consistent with each other:
 *  - the inspiratory time always leaves at least MIN_EXPIRATORY_TIME of expiration at the set rate;
 *  - the pause always leaves at least 0.2 s of inspiratory flow;
 *  - in volume control the flow never exceeds MAX_VC_FLOW (the pause is shortened first, then inspiration lengthened).
 */
export function normalizeSettings(s: VentSettings): EffectiveSettings {
  const R = SETTING_RANGES;
  const mode: VentMode = s.mode === 'pc' || s.mode === 'ps' ? s.mode : 'vc';
  const rate = inRange(s.rate, R.rate);
  const cycleTime = 60 / rate;
  const tidalVolumeMl = inRange(s.tidalVolumeMl, R.tidalVolumeMl);
  let ti = Math.min(inRange(s.inspiratoryTime, R.inspiratoryTime), cycleTime - MIN_EXPIRATORY_TIME);
  let pause = mode === 'vc' ? Math.min(inRange(s.pauseTime, R.pauseTime), ti - 0.2) : 0;
  if (pause < 0) pause = 0;
  let flowTime = ti - pause;
  if (mode === 'vc') {
    const minFlowTime = tidalVolumeMl / 1000 / MAX_VC_FLOW;
    if (flowTime < minFlowTime) {
      pause = Math.max(0, ti - minFlowTime);
      flowTime = ti - pause;
      if (flowTime < minFlowTime) { ti = minFlowTime; flowTime = ti; }
    }
  }
  return {
    mode,
    rate,
    tidalVolumeMl,
    inspiratoryPressure: inRange(s.inspiratoryPressure, R.inspiratoryPressure),
    peep: inRange(s.peep, R.peep),
    fio2: inRange(s.fio2, R.fio2),
    inspiratoryTime: ti,
    pauseTime: pause,
    triggerSensitivity: inRange(s.triggerSensitivity, R.triggerSensitivity),
    cycleTime,
    flowTime,
    flow: tidalVolumeMl / 1000 / flowTime,
  };
}

/** Tidal volume in mL per kg predicted body weight */
export const mlPerKg = (volumeMl: number, pbwKg: number) => volumeMl / pbwKg;

/** Time constants (seconds): resistance × compliance. About three are needed to exhale ~95 % of a breath. */
export function timeConstants(p: Patient): { inspiratory: number; expiratory: number; expiratoryTimeFor95: number } {
  const c = p.compliance / 1000;
  return { inspiratory: p.rInsp * c, expiratory: p.rExp * c, expiratoryTimeFor95: TIME_CONSTANTS_FOR_95_PERCENT * p.rExp * c };
}

/** "1:2.3" (or "1.5:1" when inspiration is the longer part) */
export function ieText(ti: number, te: number): string {
  if (!(ti > 0) || !(te > 0)) return '—';
  return te >= ti ? `1:${(te / ti).toFixed(1)}` : `${(ti / te).toFixed(1)}:1`;
}

/** The patient's inspiratory muscle pressure at time t (cmH2O, ≥ 0): a half-sine once per effort period */
export function musclePressure(p: Patient, t: number): number {
  if (!(p.effortRate > 0) || !(p.effortStrength > 0)) return 0;
  const period = 60 / p.effortRate;
  const dur = Math.min(p.effortDuration, period * 0.8);
  const tau = t - Math.floor(t / period) * period;
  return tau < dur ? p.effortStrength * Math.sin((Math.PI * tau) / dur) : 0;
}

/* ────────────────────────────────────────────── the simulator ──────────────────────────────────────────────────── */

export type Phase = 'insp' | 'pause' | 'hold-insp' | 'exp' | 'hold-exp';

export interface VentSample {
  /** Seconds since the simulation began */
  t: number;
  /** Airway (circuit) pressure, cmH2O */
  paw: number;
  /** Flow at the ventilator's sensors, L/s: delivered flow in inspiration (+), measured exhaled flow in expiration (−) */
  flow: number;
  /** The ventilator's volume trace, mL: delivered minus exhaled volume since the breath began */
  volume: number;
  /** Alveolar pressure, V / C − Pmus, cmH2O (the model knows it; a real ventilator only sees it when flow is stopped) */
  palv: number;
  /** Patient muscle pressure, cmH2O */
  pmus: number;
  phase: Phase;
  /** Index of the breath this sample belongs to (−1 before the first breath) */
  breath: number;
}

export interface BreathSummary {
  index: number;
  tStart: number;
  mode: VentMode;
  /** Started by the patient's effort rather than by the timer */
  triggered: boolean;
  /** Inspiratory time including any pause (holds excluded), s */
  ti: number;
  /** Expiratory time (holds excluded), s */
  te: number;
  /** Whole breath, s, and the rate it corresponds to (60 / cycleTime) */
  cycleTime: number;
  rate: number;
  /** "1:x" */
  ie: string;
  /** Highest airway pressure, cmH2O */
  peakPressure: number;
  /** Airway pressure at the end of an end-inspiratory pause or inspiratory hold; null when there was none */
  plateauPressure: number | null;
  /** Time-averaged airway pressure over the breath, cmH2O */
  meanAirwayPressure: number;
  /** Alveolar pressure when the breath began (total PEEP before it), cmH2O */
  totalPeepStart: number;
  /** Alveolar pressure at the end of this breath's expiration (total PEEP), cmH2O */
  totalPeep: number;
  /** Total PEEP − set PEEP at the end of expiration, cmH2O (never below 0) */
  autoPeep: number;
  /** Plateau − total PEEP at the start of the breath; null without a plateau */
  drivingPressure: number | null;
  /** Volume the ventilator delivered into the circuit, mL */
  vtDeliveredMl: number;
  /** Volume that entered the lung, mL */
  vtLungMl: number;
  /** Volume measured coming back through the expiratory limb, mL */
  vtExhaledMl: number;
  /** Exhaled tidal volume × rate, L/min */
  minuteVentilation: number;
  /** Highest inspiratory flow into the lung, L/s */
  peakFlow: number;
  /** Flow still leaving the lung at the very end of expiration, L/s (0 = exhalation complete; positive = still exhaling) */
  endExpiratoryFlow: number;
  /** Patient efforts during this breath's expiration that failed to trigger */
  ineffectiveEfforts: number;
  /** The relief valve opened and ended inspiration early */
  reliefOpened: boolean;
}

export interface HoldResult { kind: 'insp' | 'exp'; pressure: number; t: number; breath: number }

interface BreathAcc {
  index: number; tStart: number; mode: VentMode; triggered: boolean; totalPeepStart: number;
  tInspEnd: number; holdTime: number; pawInt: number; time: number; peak: number; plateau: number | null;
  vIn: number; vLung: number; vExh: number; peakFlow: number; endExpFlow: number; ineffective: number; relief: boolean;
}

const MAX_BREATHS_KEPT = 60;

/**
 * The stateful simulator. Call step() for one 5 ms sample or advance() for a span; change settings or the patient at
 * any time (they take effect on the next step). Nothing here reads a clock: time only moves when you step.
 */
export class VentilatorSim {
  t = 0;
  /** Lung volume above the relaxed volume, L */
  private v: number;
  private p: Patient;
  private s: EffectiveSettings;
  private phase: Phase = 'exp';
  private phaseStart = 0;
  private cur: BreathAcc | null = null;
  private count = 0;
  private lastLungFlow = 0;
  private lastPaw = 0;
  private holdUntil = 0;
  private pendingInspHold = 0;
  private pendingExpHold = 0;
  private heldTrigger = false;
  private effortPending = false;
  private lastTau = 0;
  /** Completed breaths, oldest first (the last MAX_BREATHS_KEPT) */
  breaths: BreathSummary[] = [];
  /** The most recent hold measurement */
  lastHold: HoldResult | null = null;
  /** Total untriggered efforts since the start */
  ineffectiveEfforts = 0;

  constructor(patient: Patient, settings: VentSettings) {
    this.p = normalizePatient(patient);
    this.s = normalizeSettings(settings);
    this.v = (this.s.peep * this.p.compliance) / 1000;
    this.lastPaw = this.s.peep;
  }

  get patient(): Patient { return this.p; }
  get settings(): EffectiveSettings { return this.s; }
  get currentPhase(): Phase { return this.phase; }
  /** Seconds since the current (or last) breath began; since the start if there has been none */
  get secondsSinceBreath(): number { return this.cur ? this.t - this.cur.tStart : this.t; }
  get lastBreath(): BreathSummary | null { return this.breaths.length ? this.breaths[this.breaths.length - 1] : null; }
  get holdPending(): 'insp' | 'exp' | null {
    if (this.phase === 'hold-insp' || this.pendingInspHold > 0) return 'insp';
    if (this.phase === 'hold-exp' || this.pendingExpHold > 0) return 'exp';
    return null;
  }

  setPatient(patient: Patient) { this.p = normalizePatient(patient); }
  setSettings(settings: VentSettings) { this.s = normalizeSettings(settings); }

  /** Close both valves at the end of the next inspiration for `seconds` (0.5–5): airway pressure settles at the plateau */
  requestInspiratoryHold(seconds = 1) { this.pendingInspHold = clamp(seconds, 0.5, 5); this.pendingExpHold = 0; }
  /** Close both valves at the end of the next expiration: airway pressure settles at the total PEEP */
  requestExpiratoryHold(seconds = 1.5) { this.pendingExpHold = clamp(seconds, 0.5, 5); this.pendingInspHold = 0; }

  private beginBreath(triggered: boolean) {
    this.finishBreath();
    this.cur = {
      index: this.count++, tStart: this.t, mode: this.s.mode, triggered, totalPeepStart: this.v / (this.p.compliance / 1000),
      tInspEnd: this.t, holdTime: 0, pawInt: 0, time: 0, peak: -Infinity, plateau: null,
      vIn: 0, vLung: 0, vExh: 0, peakFlow: 0, endExpFlow: 0, ineffective: 0, relief: false,
    };
    this.phase = 'insp';
    this.phaseStart = this.t;
    if (triggered) this.effortPending = false;
  }

  private finishBreath() {
    const b = this.cur;
    if (!b) return;
    const c = this.p.compliance / 1000;
    const cycle = Math.max(DT, b.time);
    const ti = Math.max(DT, b.tInspEnd - b.tStart);
    const te = Math.max(0, cycle - ti);
    const rate = 60 / cycle;
    const totalPeep = this.p.disconnected ? 0 : this.v / c;
    const vtExhaledMl = b.vExh * 1000;
    this.breaths.push({
      index: b.index, tStart: b.tStart, mode: b.mode, triggered: b.triggered, ti, te, cycleTime: cycle, rate, ie: ieText(ti, te),
      peakPressure: b.peak === -Infinity ? this.lastPaw : b.peak,
      plateauPressure: b.plateau,
      meanAirwayPressure: b.pawInt / cycle,
      totalPeepStart: b.totalPeepStart,
      totalPeep,
      autoPeep: Math.max(0, totalPeep - this.s.peep),
      drivingPressure: b.plateau === null ? null : b.plateau - b.totalPeepStart,
      vtDeliveredMl: b.vIn * 1000,
      vtLungMl: b.vLung * 1000,
      vtExhaledMl,
      minuteVentilation: (vtExhaledMl * rate) / 1000,
      peakFlow: b.peakFlow,
      endExpiratoryFlow: Math.max(0, -b.endExpFlow),
      ineffectiveEfforts: b.ineffective,
      reliefOpened: b.relief,
    });
    if (this.breaths.length > MAX_BREATHS_KEPT) this.breaths.shift();
  }

  private endInspiration() {
    if (this.cur) this.cur.tInspEnd = this.t - this.cur.holdTime;
    if (this.pendingInspHold > 0) {
      this.phase = 'hold-insp';
      this.holdUntil = this.t + this.pendingInspHold;
      this.pendingInspHold = 0;
    } else {
      this.phase = 'exp';
    }
    this.phaseStart = this.t;
  }

  /** Phase changes that are due at the current time */
  private transitions(pm: number) {
    const s = this.s;
    const eps = DT / 2;
    for (let guard = 0; guard < 4; guard++) {
      const inPhase = this.t - this.phaseStart;
      if (this.phase === 'exp') {
        const b = this.cur;
        const due = s.mode !== 'ps' && (!b || b.time >= s.cycleTime - eps);
        const recoil = this.p.disconnected ? 0 : Math.max(0, this.v / (this.p.compliance / 1000) - s.peep);
        const trig = !!b || s.mode === 'ps'
          ? pm > 0 && (!b || inPhase >= MIN_EXPIRATORY_TIME - eps) && pm - recoil >= s.triggerSensitivity
          : false;
        if (!due && !trig) return;
        if (this.pendingExpHold > 0 && b) {
          this.phase = 'hold-exp';
          this.phaseStart = this.t;
          this.holdUntil = this.t + this.pendingExpHold;
          this.pendingExpHold = 0;
          this.heldTrigger = trig && !due;
          return;
        }
        this.beginBreath(trig && !due);
      } else if (this.phase === 'insp') {
        if (s.mode === 'vc') {
          if (inPhase < s.flowTime - eps) return;
          if (s.pauseTime > 0) { this.phase = 'pause'; this.phaseStart = this.t; } else this.endInspiration();
        } else if (s.mode === 'pc') {
          if (inPhase < s.inspiratoryTime - eps) return;
          this.endInspiration();
        } else {
          const peak = this.cur ? this.cur.peakFlow : 0;
          const cycled = inPhase >= PS_MIN_TI - eps && this.lastLungFlow <= PS_CYCLE_FRACTION * peak && !this.p.disconnected;
          if (!cycled && inPhase < PS_MAX_TI - eps) return;
          this.endInspiration();
        }
      } else if (this.phase === 'pause') {
        if (inPhase < s.pauseTime - eps) return;
        if (this.cur && s.pauseTime >= MIN_PLATEAU_PAUSE - eps) this.cur.plateau = this.lastPaw;
        this.endInspiration();
      } else if (this.phase === 'hold-insp') {
        if (this.t < this.holdUntil - eps) return;
        if (this.cur) {
          this.cur.plateau = this.lastPaw;
          this.lastHold = { kind: 'insp', pressure: this.lastPaw, t: this.t, breath: this.cur.index };
        }
        this.phase = 'exp';
        this.phaseStart = this.t;
      } else {
        if (this.t < this.holdUntil - eps) return;
        this.lastHold = { kind: 'exp', pressure: this.lastPaw, t: this.t, breath: this.cur ? this.cur.index : -1 };
        this.beginBreath(this.heldTrigger);
      }
    }
  }

  /** Advance one time step and return the sample at the new time */
  step(): VentSample {
    const p = this.p;
    const c = p.compliance / 1000;
    const g = p.leak;
    const tNew = this.t + DT;
    const pm = musclePressure(p, tNew);
    this.transitions(musclePressure(p, this.t));
    const s = this.s;
    const v0 = this.v;
    let v1 = v0;
    let paw = 0;
    let sensorFlow = 0;
    let phase = this.phase;

    if (p.disconnected) {
      // open to the room: the lung empties to atmospheric pressure, the circuit reads zero, nothing comes back
      v1 = (v0 + (DT * pm) / p.rExp) / (1 + DT / (p.rExp * c));
      paw = 0;
      if (phase === 'insp') sensorFlow = s.mode === 'vc' ? s.flow : MAX_PRESSURE_FLOW;
    } else if (phase === 'insp' && s.mode === 'vc') {
      // constant flow from the machine; a leak takes its share before the lung
      const q = (s.flow - g * (v0 / c - pm)) / (1 + g * p.rInsp + (g * DT) / c);
      v1 = v0 + q * DT;
      paw = q * p.rInsp + v1 / c - pm;
      sensorFlow = s.flow;
      if (paw >= RELIEF_PRESSURE) {
        // relief valve: this step becomes the first step of expiration
        if (this.cur) this.cur.relief = true;
        this.endInspiration();
        this.pendingInspHold = 0;
        this.phase = 'exp';
        phase = 'exp';
      }
    } else if (phase === 'insp') {
      // pressure target (pressure control / pressure support)
      const target = s.peep + s.inspiratoryPressure;
      v1 = (v0 + (DT * (target + pm)) / p.rInsp) / (1 + DT / (p.rInsp * c));
      paw = target;
      let q = (v1 - v0) / DT;
      sensorFlow = q + g * target;
      if (sensorFlow > MAX_PRESSURE_FLOW) {
        // the machine cannot give more flow (lung + leak): it becomes a constant-flow source and pressure lags the target
        sensorFlow = MAX_PRESSURE_FLOW;
        q = (sensorFlow - g * (v0 / c - pm)) / (1 + g * p.rInsp + (g * DT) / c);
        v1 = v0 + q * DT;
        paw = Math.min(target, q * p.rInsp + v1 / c - pm);
      }
    } else if (phase === 'pause' || phase === 'hold-insp' || phase === 'hold-exp') {
      // valves closed: no flow, airway pressure equals alveolar pressure (a leak lets it sag)
      v1 = (v0 + g * DT * pm) / (1 + (g * DT) / c);
      paw = v1 / c - pm;
    }
    if (phase === 'exp' && !p.disconnected) {
      // passive expiration to the PEEP valve
      v1 = (v0 + (DT * (s.peep + pm)) / p.rExp) / (1 + DT / (p.rExp * c));
      paw = s.peep;
      if (v1 > v0) {
        // an effort (or a raised PEEP) is pulling inward: nothing flows until a breath is triggered, and the airway
        // pressure dips below PEEP by the amount the effort exceeds the lung's recoil — the dip the trigger looks for
        v1 = v0;
        paw = Math.min(s.peep, v0 / c - pm);
      }
      sensorFlow = (v1 - v0) / DT;
    }

    const q = (v1 - v0) / DT;
    this.v = v1;
    this.t = tNew;
    this.lastLungFlow = q;
    this.lastPaw = paw;

    // patient efforts that never trigger (counted when the effort ends)
    if (p.effortRate > 0 && p.effortStrength > 0) {
      const period = 60 / p.effortRate;
      const dur = Math.min(p.effortDuration, period * 0.8);
      const tau = tNew - Math.floor(tNew / period) * period;
      if (this.lastTau < dur / 2 && tau >= dur / 2 && phase === 'exp') this.effortPending = true;
      if (this.lastTau < dur && tau >= dur && this.effortPending) {
        this.effortPending = false;
        if (phase === 'exp') { this.ineffectiveEfforts++; if (this.cur) this.cur.ineffective++; }
      }
      this.lastTau = tau;
    } else {
      this.effortPending = false;
    }

    const b = this.cur;
    if (b) {
      const holding = phase === 'hold-insp' || phase === 'hold-exp';
      if (holding) {
        b.holdTime += DT;
      } else {
        b.time += DT;
        b.pawInt += paw * DT;
        if (paw > b.peak) b.peak = paw;
      }
      if (phase === 'insp') {
        if (sensorFlow > 0) b.vIn += sensorFlow * DT;
        if (q > b.peakFlow) b.peakFlow = q;
      }
      if (phase === 'insp' || phase === 'pause') b.vLung += q * DT;
      if (phase === 'exp') {
        if (q < 0 && !p.disconnected) b.vExh += -q * DT;
        b.endExpFlow = p.disconnected ? 0 : q;
      }
    }
    return {
      t: tNew, paw, flow: sensorFlow, volume: b ? (b.vIn - b.vExh) * 1000 : 0, palv: v1 / c - pm, pmus: pm, phase, breath: b ? b.index : -1,
    };
  }

  /** Advance by `seconds`; every sample is passed to `each` when given */
  advance(seconds: number, each?: (sample: VentSample) => void) {
    const n = Math.max(0, Math.round(seconds / DT));
    for (let i = 0; i < n; i++) {
      const sample = this.step();
      if (each) each(sample);
    }
  }
}

/** Run from rest for `seconds` and return every sample and every completed breath */
export function simulate(patient: Patient, settings: VentSettings, seconds: number): { samples: VentSample[]; breaths: BreathSummary[] } {
  const sim = new VentilatorSim(patient, settings);
  const samples: VentSample[] = [];
  sim.advance(seconds, (x) => { samples.push(x); });
  return { samples, breaths: sim.breaths.slice() };
}

/**
 * Run until successive breaths repeat (trapped gas has built up to its steady level) or `maxSeconds` have passed.
 * Returns the simulator and its last completed breath (null when no breath completed, e.g. apnea in pressure support).
 */
export function steadyState(patient: Patient, settings: VentSettings, maxSeconds = 150): { sim: VentilatorSim; breath: BreathSummary | null } {
  const sim = new VentilatorSim(patient, settings);
  let seen = 0;
  while (sim.t < maxSeconds) {
    sim.step();
    const n = sim.breaths.length;
    if (n !== seen || (sim.lastBreath && sim.lastBreath.index + 1 !== seen)) {
      seen = sim.lastBreath ? sim.lastBreath.index + 1 : n;
      if (n >= 3) {
        const a = sim.breaths[n - 1];
        const b = sim.breaths[n - 2];
        if (Math.abs(a.totalPeep - b.totalPeep) < 0.01 && Math.abs(a.vtExhaledMl - b.vtExhaledMl) < 0.5 && Math.abs(a.cycleTime - b.cycleTime) < DT) break;
      }
    }
  }
  return { sim, breath: sim.lastBreath };
}

export interface Measurement {
  /** A steady breath without any hold (null in apnea) */
  breath: BreathSummary | null;
  /** Plateau from a 1 s inspiratory hold, cmH2O (null if no breath could be held) */
  plateau: number | null;
  /** Total PEEP from a 1.5 s expiratory hold, cmH2O */
  totalPeep: number | null;
  /** Total PEEP − set PEEP (never below 0) */
  autoPeep: number | null;
  /** Peak − plateau: the pressure spent on resistance, cmH2O */
  resistiveGap: number | null;
  /** Plateau − total PEEP, cmH2O */
  drivingPressure: number | null;
  /** Untriggered patient efforts per minute over the last 30 s of the run */
  ineffectivePerMinute: number;
}

/** What a careful clinician would read at the bedside: a steady breath, then an inspiratory and an expiratory hold */
export function measure(patient: Patient, settings: VentSettings): Measurement {
  const { sim, breath } = steadyState(patient, settings);
  const before = sim.ineffectiveEfforts;
  sim.advance(30);
  const ineffectivePerMinute = (sim.ineffectiveEfforts - before) * 2;
  const steady = sim.lastBreath || breath;
  const hold = (kind: 'insp' | 'exp'): number | null => {
    if (kind === 'insp') sim.requestInspiratoryHold(1); else sim.requestExpiratoryHold(1.5);
    const mark = sim.lastHold;
    const limit = sim.t + 30;
    while (sim.t < limit && sim.lastHold === mark) sim.step();
    return sim.lastHold !== mark && sim.lastHold ? sim.lastHold.pressure : null;
  };
  const plateau = steady ? hold('insp') : null;
  if (steady) sim.advance(3 * steady.cycleTime);
  const totalPeep = steady ? hold('exp') : null;
  const peep = sim.settings.peep;
  return {
    breath: steady,
    plateau,
    totalPeep,
    autoPeep: totalPeep === null ? null : Math.max(0, totalPeep - peep),
    resistiveGap: steady && plateau !== null ? steady.peakPressure - plateau : null,
    drivingPressure: plateau !== null && totalPeep !== null ? plateau - totalPeep : null,
    ineffectivePerMinute,
  };
}

/* ────────────────────────────────────────────── gas exchange (direction only) ──────────────────────────────────── */

export interface GasExchangeEstimate {
  deadSpaceMl: number;
  /** (exhaled tidal volume − dead space) × rate, L/min (never below 0) */
  alveolarVentilation: number;
  /** The reference it is compared with, L/min (60 mL/kg predicted body weight per minute) */
  baselineAlveolarVentilation: number;
  /** baseline ÷ current alveolar ventilation: above 1 means PaCO2 would tend to rise. Capped at 4. */
  paco2Ratio: number;
  /** 40 mmHg × ratio — an ILLUSTRATION of the proportionality, not a prediction of any patient's blood gas */
  paco2IllustrativeMmHg: number;
  direction: 'rise' | 'fall' | 'steady';
  /** The breath is no larger than the dead space: essentially no alveolar ventilation */
  noAlveolarVentilation: boolean;
}

/**
 * Steady-state proportionality for teaching the DIRECTION of change only:
 *   alveolar ventilation = (tidal volume − dead space) × rate, and PaCO2 ∝ 1 / alveolar ventilation
 * if carbon dioxide production and dead space stay the same. It ignores the minutes a real PaCO2 takes to settle,
 * changes in dead space with disease or PEEP, and changes in carbon dioxide production.
 */
export function gasExchangeEstimate(patient: Patient, exhaledTidalVolumeMl: number, rate: number): GasExchangeEstimate {
  const deadSpaceMl = patient.deadSpaceMl === null ? DEAD_SPACE_ML_PER_KG * patient.pbwKg : patient.deadSpaceMl;
  const alveolarVentilation = Math.max(0, ((exhaledTidalVolumeMl - deadSpaceMl) * rate) / 1000);
  const baselineAlveolarVentilation = (BASELINE_ALVEOLAR_VENTILATION_ML_PER_KG_MIN * patient.pbwKg) / 1000;
  const noAlveolarVentilation = alveolarVentilation <= 0.01;
  const paco2Ratio = noAlveolarVentilation ? 4 : clamp(baselineAlveolarVentilation / alveolarVentilation, 0.25, 4);
  return {
    deadSpaceMl,
    alveolarVentilation,
    baselineAlveolarVentilation,
    paco2Ratio,
    paco2IllustrativeMmHg: REFERENCE_PACO2_MMHG * paco2Ratio,
    direction: paco2Ratio > 1.1 ? 'rise' : paco2Ratio < 0.9 ? 'fall' : 'steady',
    noAlveolarVentilation,
  };
}

/** Oxygenation is never computed: these are the only statements the lab makes about it */
export const OXYGENATION_NOTES: string[] = [
  'Oxygenation is not calculated in this lab. In general, raising PEEP or FiO2 tends to raise oxygenation, and FiO2 is lowered to the least that meets the saturation target.',
  'PEEP can lower blood pressure by reducing the return of venous blood to the heart, more so when the patient is short of circulating volume.',
];

/* ────────────────────────────────────────────── alarms ─────────────────────────────────────────────────────────── */

export interface AlarmLimits {
  /** High peak airway pressure, cmH2O */
  highPressure: number;
  /** Low peak airway pressure (possible disconnection), cmH2O */
  lowPressure: number;
  /** Low exhaled tidal volume, mL */
  lowExhaledVtMl: number;
  /** Low exhaled minute ventilation, L/min */
  lowMinuteVentilation: number;
  /** High total respiratory rate, breaths/min */
  highRate: number;
  /** Seconds without a breath (pressure support) */
  apneaSeconds: number;
  /** Auto-PEEP advisory threshold, cmH2O */
  autoPeep: number;
}

export const DEFAULT_ALARM_LIMITS: AlarmLimits = {
  highPressure: 40, lowPressure: 5, lowExhaledVtMl: 250, lowMinuteVentilation: 3, highRate: 35, apneaSeconds: 20, autoPeep: 1,
};

export const ALARM_LIMIT_RANGES: Record<keyof AlarmLimits, Range> = {
  highPressure: { min: 15, max: 80, step: 1, def: 40, unit: 'cmH2O', label: 'High pressure' },
  lowPressure: { min: 2, max: 20, step: 1, def: 5, unit: 'cmH2O', label: 'Low pressure' },
  lowExhaledVtMl: { min: 50, max: 800, step: 10, def: 250, unit: 'mL', label: 'Low exhaled tidal volume' },
  lowMinuteVentilation: { min: 1, max: 15, step: 0.5, def: 3, unit: 'L/min', label: 'Low minute ventilation' },
  highRate: { min: 10, max: 60, step: 1, def: 35, unit: 'breaths/min', label: 'High rate' },
  apneaSeconds: { min: 10, max: 60, step: 5, def: 20, unit: 's', label: 'Apnea time' },
  autoPeep: { min: 0.5, max: 10, step: 0.5, def: 1, unit: 'cmH2O', label: 'Auto-PEEP advisory' },
};

export type AlarmId =
  | 'high-pressure' | 'disconnection' | 'apnea' | 'low-tidal-volume' | 'low-minute-ventilation' | 'high-rate' | 'leak' | 'auto-peep';

export interface Alarm {
  id: AlarmId;
  /** high: act now · medium: act soon · advisory: a teaching hint a real ventilator may not give */
  priority: 'high' | 'medium' | 'advisory';
  label: string;
  detail: string;
}

export interface AlarmInput {
  /** The last completed breath (null if there has been none) */
  breath: BreathSummary | null;
  mode: VentMode;
  /** Seconds since the last breath began */
  secondsSinceBreath: number;
}

const r0 = (v: number) => String(Math.round(v));
const r1 = (v: number) => v.toFixed(1);

/** The alarms that are active: a pure function of the last breath and the limits. Highest priority first. */
export function evaluateAlarms(input: AlarmInput, limits: AlarmLimits): Alarm[] {
  const out: Alarm[] = [];
  const b = input.breath;
  const apnea = input.mode === 'ps' && input.secondsSinceBreath > limits.apneaSeconds;
  if (apnea) {
    out.push({ id: 'apnea', priority: 'high', label: 'Apnea', detail: `No breath for more than ${r0(limits.apneaSeconds)} s. Pressure support only helps breaths the patient starts.` });
  }
  if (b && !apnea) {
    const disconnected = b.peakPressure < limits.lowPressure;
    if (b.peakPressure > limits.highPressure) {
      out.push({ id: 'high-pressure', priority: 'high', label: 'High airway pressure', detail: `Peak ${r0(b.peakPressure)} cmH2O, limit ${r0(limits.highPressure)} cmH2O.` });
    }
    if (disconnected) {
      out.push({ id: 'disconnection', priority: 'high', label: 'Low pressure: check for disconnection', detail: `Peak pressure only ${r0(b.peakPressure)} cmH2O: pressure is not rising with the breath.` });
    }
    if (b.vtExhaledMl < limits.lowExhaledVtMl) {
      out.push({ id: 'low-tidal-volume', priority: 'medium', label: 'Low exhaled tidal volume', detail: `Exhaled ${r0(b.vtExhaledMl)} mL, limit ${r0(limits.lowExhaledVtMl)} mL.` });
    }
    if (b.minuteVentilation < limits.lowMinuteVentilation) {
      out.push({ id: 'low-minute-ventilation', priority: 'medium', label: 'Low minute ventilation', detail: `Exhaled ${r1(b.minuteVentilation)} L/min, limit ${r1(limits.lowMinuteVentilation)} L/min.` });
    }
    if (b.rate > limits.highRate) {
      out.push({ id: 'high-rate', priority: 'medium', label: 'High respiratory rate', detail: `${r0(b.rate)} breaths/min, limit ${r0(limits.highRate)}.` });
    }
    if (!disconnected && b.vtDeliveredMl > 0 && b.vtExhaledMl < 0.85 * b.vtDeliveredMl && b.autoPeep < 0.5) {
      out.push({ id: 'leak', priority: 'advisory', label: 'Leak: exhaled volume below delivered', detail: `Delivered ${r0(b.vtDeliveredMl)} mL, exhaled ${r0(b.vtExhaledMl)} mL.` });
    }
    if (b.autoPeep >= limits.autoPeep) {
      out.push({ id: 'auto-peep', priority: 'advisory', label: 'Air trapping (auto-PEEP)', detail: 'Expiratory flow has not returned to zero before the next breath. An expiratory hold measures the trapped pressure.' });
    }
  }
  const rank = { high: 0, medium: 1, advisory: 2 };
  return out.sort((x, y) => rank[x.priority] - rank[y.priority]);
}

/* ────────────────────────────────────────────── faults and scenarios ───────────────────────────────────────────── */

export type FaultId =
  | 'bronchospasm' | 'secretions' | 'kinked-tube' | 'pulmonary-edema' | 'pneumothorax' | 'mainstem-intubation'
  | 'leak' | 'disconnection' | 'auto-peep' | 'asynchrony';

export type Change = 'up' | 'same' | 'down';

/** What a fault does to the bedside readings, compared with the same patient before it */
export interface FaultPattern {
  peak: Change;
  /** From an inspiratory hold */
  plateau: Change;
  /** Peak − plateau */
  gap: Change;
  /** Exhaled volume clearly below the delivered volume */
  exhaledBelowDelivered: boolean;
  /** More than 1 cmH2O of auto-PEEP on an expiratory hold */
  autoPeep: boolean;
  /** Patient efforts that fail to trigger */
  ineffectiveEfforts: boolean;
}

export interface Fault {
  id: FaultId;
  /** The answer as the learner sees it */
  title: string;
  group: 'resistance' | 'compliance' | 'leak' | 'trapping';
  /** The model change */
  apply: (patient: Patient, settings: VentSettings) => { patient: Patient; settings: VentSettings };
  pattern: FaultPattern;
  /** One sentence: the pressure signature (used as feedback for a wrong pick too) */
  signature: string;
  /** Teaching explanation, with [[links]] */
  explanation: string[];
}

const same = (patient: Patient, settings: VentSettings) => ({ patient: { ...patient }, settings: { ...settings } });
const scaleR = (k: number) => (patient: Patient, settings: VentSettings) => {
  const out = same(patient, settings);
  out.patient.rInsp = clamp(patient.rInsp * k, PATIENT_RANGES.rInsp.min, PATIENT_RANGES.rInsp.max);
  out.patient.rExp = clamp(patient.rExp * k, PATIENT_RANGES.rExp.min, PATIENT_RANGES.rExp.max);
  return out;
};
const scaleC = (k: number, rk = 1) => (patient: Patient, settings: VentSettings) => {
  const out = scaleR(rk)(patient, settings);
  out.patient.compliance = clamp(patient.compliance * k, PATIENT_RANGES.compliance.min, PATIENT_RANGES.compliance.max);
  return out;
};

const RESISTANCE_PATTERN: FaultPattern = { peak: 'up', plateau: 'same', gap: 'up', exhaledBelowDelivered: false, autoPeep: false, ineffectiveEfforts: false };
const COMPLIANCE_PATTERN: FaultPattern = { peak: 'up', plateau: 'up', gap: 'same', exhaledBelowDelivered: false, autoPeep: false, ineffectiveEfforts: false };

const PEAK_ONLY = 'Peak pressure is up but the plateau is nearly unchanged: the extra pressure is being spent on pushing gas through a narrowing (flow × resistance), not on stretching the lung.';
const BOTH_UP = 'Peak and plateau pressure are both up by about the same amount: the pressure stays high even with flow stopped, so the lung and chest wall have become harder to stretch (lower compliance).';

/**
 * The faults. Sizes are illustrative, chosen so the pattern is easy to see: resistance × 2.5–4, compliance × 0.45–0.55.
 * 'auto-peep' and 'asynchrony' are meant for the obstructive preset.
 */
export const FAULTS: Record<FaultId, Fault> = {
  bronchospasm: {
    id: 'bronchospasm',
    title: 'Bronchospasm',
    group: 'resistance',
    apply: scaleR(3),
    pattern: RESISTANCE_PATTERN,
    signature: PEAK_ONLY,
    explanation: [
      'Narrowed bronchi raise airway resistance, as in [[cond.asthma]] or [[cond.copd|COPD]]; [[find.wheeze|wheeze]] and a long, slow expiratory flow curve go with it.',
      'Resistance only costs pressure while gas is moving, so it shows in the peak and vanishes during an inspiratory hold ([[phys.compliance-and-resistance|compliance and resistance]]).',
      'The slower emptying can also trap gas: check the end of the expiratory flow curve and, if it has not reached zero, do an expiratory hold.',
    ],
  },
  secretions: {
    id: 'secretions',
    title: 'Secretions in the tube or airways',
    group: 'resistance',
    apply: scaleR(2.5),
    pattern: RESISTANCE_PATTERN,
    signature: PEAK_ONLY,
    explanation: [
      'Mucus partly blocking the tube or large airways raises resistance. Coarse sounds over the trachea and a saw-tooth edge on the flow curve are typical clues.',
      'The plateau is unchanged because the lung itself is no stiffer. [[proc.airway-suctioning|Suctioning]] by a trained clinician is the usual remedy.',
    ],
  },
  'kinked-tube': {
    id: 'kinked-tube',
    title: 'Kinked or bitten tube',
    group: 'resistance',
    apply: scaleR(4),
    pattern: RESISTANCE_PATTERN,
    signature: PEAK_ONLY,
    explanation: [
      'A kink, a bite or a plug in the tube is a fixed narrowing between the ventilator and the lung: the "O" (obstruction) of DOPE.',
      'It often appears suddenly, for example after the patient is turned. A suction catheter that will not pass confirms a blocked or kinked tube.',
    ],
  },
  'pulmonary-edema': {
    id: 'pulmonary-edema',
    title: 'Worsening compliance: pulmonary edema',
    group: 'compliance',
    apply: scaleC(0.5),
    pattern: COMPLIANCE_PATTERN,
    signature: BOTH_UP,
    explanation: [
      'Fluid-filled, heavy lungs are stiffer ([[cond.pulmonary-edema]], [[cond.ards|ARDS]], pneumonia): each mL of volume now needs more pressure.',
      'Driving pressure (plateau − total PEEP) rises with it. It usually builds over minutes to hours rather than breath to breath, often with crackles and falling oxygen saturation.',
    ],
  },
  pneumothorax: {
    id: 'pneumothorax',
    title: 'Pneumothorax',
    group: 'compliance',
    apply: scaleC(0.45),
    pattern: COMPLIANCE_PATTERN,
    signature: BOTH_UP,
    explanation: [
      'Air in the pleural space compresses the lung, so the same tidal volume needs more pressure ([[cond.pneumothorax]]). Positive-pressure breaths can push more air into the space with every breath.',
      'With falling blood pressure, distended neck veins or one-sided absent breath sounds, suspect [[cond.tension-pneumothorax|tension pneumothorax]]: an emergency treated on clinical grounds by trained clinicians, without waiting for imaging.',
    ],
  },
  'mainstem-intubation': {
    id: 'mainstem-intubation',
    title: 'Tube in the right main bronchus',
    group: 'compliance',
    apply: scaleC(0.55, 1.3),
    pattern: COMPLIANCE_PATTERN,
    signature: BOTH_UP,
    explanation: [
      'A tube that has slipped too deep usually enters the right main bronchus, so the whole tidal volume goes into one lung: roughly half the compliance, with a little more resistance.',
      'Clues: the depth mark at the teeth has changed, the left chest moves less and is quiet. It is the "D" (displacement) of DOPE; the tube is repositioned by a clinician trained in [[proc.endotracheal-intubation|airway management]].',
    ],
  },
  leak: {
    id: 'leak',
    title: 'Circuit leak or cuff leak',
    group: 'leak',
    apply: (patient, settings) => { const out = same(patient, settings); out.patient.leak = 0.02; return out; },
    pattern: { peak: 'down', plateau: 'down', gap: 'same', exhaledBelowDelivered: true, autoPeep: false, ineffectiveEfforts: false },
    signature: 'Pressures are lower, not higher, and the exhaled tidal volume is well below the delivered volume: gas is escaping before it can be measured coming back.',
    explanation: [
      'Part of each breath escapes through a loose connection or past an under-inflated cuff. The volume trace does not return to zero, and the plateau sags during an inspiratory hold.',
      'In volume control the lung receives less than the set volume, so the low exhaled volume and low minute ventilation alarms follow. A pressure mode keeps its pressure and hides the leak better.',
    ],
  },
  disconnection: {
    id: 'disconnection',
    title: 'Disconnection',
    group: 'leak',
    apply: (patient, settings) => { const out = same(patient, settings); out.patient.disconnected = true; return out; },
    pattern: { peak: 'down', plateau: 'down', gap: 'down', exhaledBelowDelivered: true, autoPeep: false, ineffectiveEfforts: false },
    signature: 'Airway pressure does not rise at all with the breath and nothing is exhaled back: the ventilator is blowing into the room.',
    explanation: [
      'The circuit has come apart, most often at the connection to the tube. The pressure trace is flat near zero, PEEP is lost and the exhaled volume is zero.',
      'The patient is not being ventilated: look at the patient and the circuit first, reconnect, and ventilate by hand if the cause is not immediately clear ([[proc.bag-mask-ventilation|manual ventilation]]).',
    ],
  },
  'auto-peep': {
    id: 'auto-peep',
    title: 'Air trapping (auto-PEEP) from a high rate',
    group: 'trapping',
    apply: (patient, settings) => { const out = same(patient, settings); out.settings.rate = Math.max(settings.rate, 26); return out; },
    pattern: { peak: 'up', plateau: 'up', gap: 'same', exhaledBelowDelivered: false, autoPeep: true, ineffectiveEfforts: false },
    signature: 'Expiratory flow is cut off by the next breath before it reaches zero, and an expiratory hold shows a total PEEP well above the set PEEP: gas is trapped, which lifts peak and plateau together.',
    explanation: [
      'Narrow airways empty slowly: the time constant (resistance × compliance) is long, and about three time constants are needed to exhale about 95 % of a breath.',
      'At a high rate the expiratory time is shorter than that, so each breath stacks on the last. The trapped pressure (auto-PEEP) raises peak and plateau and can lower blood pressure by reducing venous return.',
      'The fix is more time to breathe out: a lower rate and a shorter inspiratory time, with treatment of the bronchospasm ([[cond.asthma]], [[cond.copd|COPD]]). See [[proc.mechanical-ventilation|mechanical ventilation]].',
    ],
  },
  asynchrony: {
    id: 'asynchrony',
    title: 'Missed triggers (patient–ventilator asynchrony)',
    group: 'trapping',
    apply: (patient, settings) => {
      const out = same(patient, settings);
      out.patient.effortRate = 18;
      out.patient.effortStrength = 3;
      out.settings.rate = Math.max(settings.rate, 22);
      return out;
    },
    pattern: { peak: 'up', plateau: 'up', gap: 'same', exhaledBelowDelivered: false, autoPeep: true, ineffectiveEfforts: true },
    signature: 'Small dents appear in the expiratory flow curve with no breath following them: the patient is trying to breathe and the ventilator is not answering, because trapped gas (auto-PEEP) must be overcome before the trigger is reached.',
    explanation: [
      'To trigger a breath the patient must first cancel the auto-PEEP and then pull a further amount equal to the trigger sensitivity. Weak efforts against trapped gas never get there: ineffective triggering.',
      'It is exhausting and distressing work for the patient. Reducing the trapping (lower rate, longer expiratory time, bronchodilators) helps more than making the trigger more sensitive.',
    ],
  },
};

export const FAULT_IDS: FaultId[] = [
  'bronchospasm', 'secretions', 'kinked-tube', 'pulmonary-edema', 'pneumothorax', 'mainstem-intubation', 'leak', 'disconnection', 'auto-peep', 'asynchrony',
];

export interface Scenario {
  id: string;
  title: string;
  /** The task */
  prompt: string;
  /** What the bedside looks like (words only — the synthetic patient) */
  clues: string[];
  /** What to do in the lab */
  hint: string;
  preset: PresetId;
  /** Settings before the fault */
  settings: VentSettings;
  limits: AlarmLimits;
  fault: FaultId;
  /** The answers offered (the fault is one of them) */
  choices: FaultId[];
}

const SCENARIO_SETTINGS: VentSettings = { ...DEFAULT_SETTINGS, mode: 'vc', rate: 12, tidalVolumeMl: 450, inspiratoryTime: 0.75, pauseTime: 0, peep: 5 };
/** The high-pressure limit sits about 5 cmH2O above the peak before the fault (17 cmH2O), as it would be set at a bedside */
const SCENARIO_LIMITS: AlarmLimits = { ...DEFAULT_ALARM_LIMITS, highPressure: 22, lowExhaledVtMl: 300, lowMinuteVentilation: 4 };
const HOLD_HINT = 'Press "Inspiratory hold" and compare the plateau with the peak; compare both with the values from before.';

/** Guided troubleshooting tasks: one per fault. Volume control, so the pressures carry the information. */
export const SCENARIOS: Scenario[] = [
  {
    id: 'high-pressure-wheeze', title: 'High-pressure alarm 1',
    prompt: 'The high-pressure alarm is sounding: find out why.',
    clues: ['The chest is rising with each breath on both sides.', 'Breathing out sounds long and musical.', 'A suction catheter passes easily.'],
    hint: HOLD_HINT, preset: 'normal', settings: SCENARIO_SETTINGS, limits: SCENARIO_LIMITS, fault: 'bronchospasm',
    choices: ['bronchospasm', 'pneumothorax', 'pulmonary-edema', 'leak'],
  },
  {
    id: 'high-pressure-coarse', title: 'High-pressure alarm 2',
    prompt: 'The high-pressure alarm is sounding and the flow curve has a ragged, saw-tooth edge: find out why.',
    clues: ['Coarse rattling sounds over the windpipe.', 'Both sides of the chest move.', 'The tube depth at the teeth is unchanged.'],
    hint: HOLD_HINT, preset: 'normal', settings: SCENARIO_SETTINGS, limits: SCENARIO_LIMITS, fault: 'secretions',
    choices: ['secretions', 'mainstem-intubation', 'pulmonary-edema', 'auto-peep'],
  },
  {
    id: 'high-pressure-sudden', title: 'High-pressure alarm 3',
    prompt: 'The high-pressure alarm started the moment the patient was turned: find out why.',
    clues: ['The patient is biting down and restless.', 'A suction catheter will not pass beyond the teeth.', 'Breath sounds are faint but equal.'],
    hint: HOLD_HINT, preset: 'normal', settings: SCENARIO_SETTINGS, limits: SCENARIO_LIMITS, fault: 'kinked-tube',
    choices: ['kinked-tube', 'pneumothorax', 'mainstem-intubation', 'pulmonary-edema'],
  },
  {
    id: 'high-pressure-wet', title: 'High-pressure alarm 4',
    prompt: 'Pressures have crept up over the last hour and the alarm is now sounding: find out why.',
    clues: ['Fine crackles on both sides.', 'Pink frothy fluid in the tube.', 'Both sides of the chest move equally.'],
    hint: HOLD_HINT, preset: 'normal', settings: SCENARIO_SETTINGS, limits: SCENARIO_LIMITS, fault: 'pulmonary-edema',
    choices: ['pulmonary-edema', 'bronchospasm', 'kinked-tube', 'pneumothorax'],
  },
  {
    id: 'high-pressure-one-side', title: 'High-pressure alarm 5',
    prompt: 'The high-pressure alarm is sounding and the blood pressure is falling: find out why.',
    clues: ['No breath sounds on the left; the left chest is not moving.', 'Neck veins are distended.', 'The tube depth at the teeth is unchanged.'],
    hint: HOLD_HINT, preset: 'normal', settings: SCENARIO_SETTINGS, limits: SCENARIO_LIMITS, fault: 'pneumothorax',
    choices: ['pneumothorax', 'bronchospasm', 'secretions', 'mainstem-intubation'],
  },
  {
    id: 'high-pressure-deep-tube', title: 'High-pressure alarm 6',
    prompt: 'The high-pressure alarm began after the patient was moved across to the scanner table: find out why.',
    clues: ['The tube mark at the teeth is 4 cm deeper than charted.', 'The left chest moves less and is quiet.', 'Blood pressure is unchanged; neck veins are flat.'],
    hint: HOLD_HINT, preset: 'normal', settings: SCENARIO_SETTINGS, limits: SCENARIO_LIMITS, fault: 'mainstem-intubation',
    choices: ['mainstem-intubation', 'kinked-tube', 'bronchospasm', 'leak'],
  },
  {
    id: 'low-volume', title: 'Low exhaled volume alarm',
    prompt: 'The low exhaled tidal volume alarm is sounding: find out why.',
    clues: ['A gurgling sound at the mouth with each breath.', 'The chest still rises, a little less than before.', 'The pilot balloon of the cuff feels soft.'],
    hint: 'Compare delivered and exhaled tidal volume, look at where the volume trace ends, and watch the pressure during an inspiratory hold.',
    preset: 'normal', settings: SCENARIO_SETTINGS, limits: SCENARIO_LIMITS, fault: 'leak',
    choices: ['leak', 'disconnection', 'bronchospasm', 'pulmonary-edema'],
  },
  {
    id: 'low-pressure', title: 'Low-pressure alarm',
    prompt: 'The low-pressure and low-volume alarms are both sounding: find out why.',
    clues: ['The chest is not rising.', 'Air can be heard hissing near the pillow.'],
    hint: 'Look at the pressure trace: does it rise at all with the breath? Is anything exhaled?',
    preset: 'normal', settings: SCENARIO_SETTINGS, limits: SCENARIO_LIMITS, fault: 'disconnection',
    choices: ['disconnection', 'leak', 'kinked-tube', 'auto-peep'],
  },
  {
    id: 'stacking', title: 'Rising pressures after a rate change',
    prompt: 'A patient with severe asthma: the rate was raised to "blow off" carbon dioxide. Pressures rose and the blood pressure fell. Find out why.',
    clues: ['Wheeze throughout, as before.', 'The chest looks over-inflated and barely falls between breaths.', 'Breath sounds are equal on both sides.'],
    hint: 'Look at the end of the expiratory flow curve, then press "Expiratory hold" and compare the total PEEP with the set PEEP.',
    preset: 'obstructive', settings: { ...SCENARIO_SETTINGS, inspiratoryTime: 0.9 }, limits: { ...SCENARIO_LIMITS, highPressure: 27 }, fault: 'auto-peep',
    choices: ['auto-peep', 'kinked-tube', 'leak', 'pulmonary-edema'],
  },
  {
    id: 'missed-triggers', title: 'The patient is "fighting the ventilator"',
    prompt: 'A patient with COPD is waking up, looks distressed and is using the neck muscles, but the ventilator shows only the set rate. Find out why.',
    clues: ['The chest and abdomen tug inward between ventilator breaths.', 'Small dents interrupt the expiratory flow curve.', 'Breath sounds are equal with a long wheezy expiration.'],
    hint: 'Count the dents in expiratory flow that are not followed by a breath, then press "Expiratory hold".',
    preset: 'obstructive', settings: { ...SCENARIO_SETTINGS, inspiratoryTime: 0.9 }, limits: { ...SCENARIO_LIMITS, highPressure: 40 }, fault: 'asynchrony',
    choices: ['asynchrony', 'leak', 'disconnection', 'secretions'],
  },
];

/** A scenario's patient and settings before and after its fault */
export function scenarioStates(sc: Scenario): { before: { patient: Patient; settings: VentSettings }; after: { patient: Patient; settings: VentSettings } } {
  const patient = presetPatient(sc.preset);
  const before = { patient, settings: { ...sc.settings } };
  return { before, after: FAULTS[sc.fault].apply(patient, sc.settings) };
}

/**
 * The first response to a ventilated patient who suddenly deteriorates, in words. Education only: it describes the
 * usual order of thought, it is not a protocol.
 */
export const DOPE_FIRST_RESPONSE: { summary: string; steps: { letter: string; word: string; text: string }[]; roleLimits: string[] } = {
  summary:
    'When a ventilated patient suddenly worsens and the cause is not obvious: call for help, look at the patient before the screen, take the patient off the ventilator and ventilate by hand with 100 % oxygen, then work through DOPE.',
  steps: [
    { letter: 'D', word: 'Displacement', text: 'Is the tube still in the windpipe and at the right depth? Check the depth mark, chest movement on both sides and the [[proc.capnography|capnography]] waveform.' },
    { letter: 'O', word: 'Obstruction', text: 'Is the tube open? A kink, a bite or a plug of mucus: feel how the bag squeezes and whether a suction catheter passes.' },
    { letter: 'P', word: 'Pneumothorax', text: 'Unequal chest movement or breath sounds, with falling blood pressure, suggests a [[cond.tension-pneumothorax|tension pneumothorax]]: a time-critical emergency.' },
    { letter: 'E', word: 'Equipment', text: 'If the patient is easy to ventilate by hand, the problem is in the machine or circuit: disconnection, leak, oxygen supply, settings.' },
  ],
  roleLimits: [
    'Some teachers add S for stacked breaths: disconnecting to ventilate by hand also lets trapped gas (auto-PEEP) escape.',
    'Who may disconnect a ventilator, reposition a tube, suction, change settings or decompress a chest depends on training, role and local protocol. Everyone at the bedside can look at the patient, call for help early and say what they see.',
    'This lab teaches the reasoning. It does not replace supervised training with real equipment ([[proc.mechanical-ventilation|mechanical ventilation]]).',
  ],
};

/* ────────────────────────────────────────────── "What am I seeing?" ────────────────────────────────────────────── */

export interface Insight {
  id: string;
  /** info: neutral · caution: worth noticing · warning: outside what is commonly accepted */
  tone: 'info' | 'caution' | 'warning';
  /** Plain language with [[links]] */
  text: string;
}

export interface DescribeInput {
  patient: Patient;
  settings: VentSettings;
  breath: BreathSummary | null;
  /** Plateau the learner has measured (pause or inspiratory hold), if any */
  plateau?: number | null;
  /** Total PEEP the learner has measured with an expiratory hold, if any */
  totalPeep?: number | null;
  /** False while a scenario hides the patient's mechanics */
  revealMechanics?: boolean;
}

/** The current state in plain language. Pure: the same inputs give the same sentences. */
export function describeState(input: DescribeInput): Insight[] {
  const p = normalizePatient(input.patient);
  const s = normalizeSettings(input.settings);
  const b = input.breath;
  const reveal = input.revealMechanics !== false;
  const out: Insight[] = [];

  if (s.mode === 'vc') {
    out.push({ id: 'mode', tone: 'info', text: `Volume control: every breath delivers the set ${r0(s.tidalVolumeMl)} mL at a constant flow of ${r0(s.flow * 60)} L/min. The pressure is whatever that takes, so the pressure trace is where changes in the lungs show up ([[proc.mechanical-ventilation|mechanical ventilation]]).` });
  } else if (s.mode === 'pc') {
    out.push({ id: 'mode', tone: 'info', text: `Pressure control: every breath holds ${r0(s.inspiratoryPressure)} cmH2O above PEEP for ${s.inspiratoryTime.toFixed(2)} s. Flow starts high and decelerates; the tidal volume is whatever that pressure delivers, so it falls if the lungs stiffen or the airways narrow ([[phys.compliance-and-resistance|compliance and resistance]]).` });
  } else {
    out.push({ id: 'mode', tone: 'info', text: `Pressure support: the patient starts every breath, the ventilator adds ${r0(s.inspiratoryPressure)} cmH2O above PEEP and stops when flow has fallen to 25 % of its peak. There is no set rate: no effort, no breath.` });
    if (!(p.effortRate > 0 && p.effortStrength > 0)) {
      out.push({ id: 'ps-no-effort', tone: 'warning', text: 'This patient is making no effort, so pressure support delivers nothing. Give the patient an effort rate and strength, or choose a mode with a set rate.' });
    }
  }

  if (!b) {
    out.push({ id: 'waiting', tone: 'info', text: 'Waiting for the first complete breath.' });
    return out.concat(oxygenInsights(s));
  }

  // tidal volume per kg predicted body weight
  const vt = s.mode === 'vc' ? s.tidalVolumeMl : b.vtExhaledMl;
  const perKg = mlPerKg(vt, p.pbwKg);
  const perKgText = `${perKg.toFixed(1)} mL/kg predicted body weight`;
  if (perKg > TEACHING.vtProtectiveHigh) {
    out.push({ id: 'vt', tone: 'warning', text: `Tidal volume is ${perKgText} — above the 6–8 mL/kg usually used for lung protection; in [[cond.ards|ARDS]] about 6 mL/kg is the usual starting point ([[proc.mechanical-ventilation|mechanical ventilation]]).` });
  } else if (perKg >= TEACHING.vtProtectiveLow) {
    out.push({ id: 'vt', tone: 'info', text: `Tidal volume is ${perKgText} — within the 6–8 mL/kg usually used for lung protection. In [[cond.ards|ARDS]] about 6 mL/kg is the usual starting point.` });
  } else if (perKg >= TEACHING.vtFloor) {
    out.push({ id: 'vt', tone: 'info', text: `Tidal volume is ${perKgText} — at the low end of the lung-protective range (about 4–8 mL/kg). Small breaths protect the lung but waste more of each breath on [[phys.dead-space|dead space]], so watch carbon dioxide.` });
  } else {
    out.push({ id: 'vt', tone: 'caution', text: `Tidal volume is ${perKgText} — below the lung-protective range (about 4–8 mL/kg). Much of so small a breath only fills [[phys.dead-space|dead space]].` });
  }

  // peak, plateau, driving pressure
  const plateau = input.plateau === undefined || input.plateau === null ? b.plateauPressure : input.plateau;
  const totalPeep = input.totalPeep === undefined ? null : input.totalPeep;
  if (plateau === null) {
    if (s.mode === 'vc') {
      out.push({ id: 'plateau-missing', tone: 'info', text: `Peak pressure is ${r0(b.peakPressure)} cmH2O. Peak includes the pressure spent pushing gas through the tube and airways; press "Inspiratory hold" to stop the flow and see the plateau, the pressure that actually stretches the lung.` });
    }
  } else {
    const gap = b.peakPressure - plateau;
    const dp = plateau - (totalPeep === null ? s.peep : totalPeep);
    if (s.mode === 'vc') {
      out.push({ id: 'gap', tone: gap > 10 ? 'caution' : 'info', text: `Peak ${r0(b.peakPressure)}, plateau ${r0(plateau)} cmH2O. The gap of ${r0(gap)} cmH2O is flow × resistance; the plateau is tidal volume ÷ compliance + total PEEP. A wide gap points to the airways or the tube; a high plateau points to stiff lungs or chest wall ([[phys.compliance-and-resistance|compliance and resistance]]).` });
    }
    if (plateau > TEACHING.plateauLimit) {
      out.push({ id: 'plateau-high', tone: 'warning', text: `Plateau pressure is ${r0(plateau)} cmH2O — above the 30 cmH2O commonly used as the upper limit in lung-protective ventilation. A smaller tidal volume lowers it.` });
    }
    out.push({ id: 'driving', tone: dp > TEACHING.drivingPressureLimit ? 'caution' : 'info', text: `Driving pressure (plateau − ${totalPeep === null ? 'PEEP' : 'total PEEP'}) is ${r0(dp)} cmH2O: the stretch applied with each breath.${dp > TEACHING.drivingPressureLimit ? ' Values below about 15 cmH2O are often quoted as the aim in [[cond.ards|ARDS]].' : ''}` });
  }
  if (b.reliefOpened) {
    out.push({ id: 'relief', tone: 'warning', text: `The model's relief valve opened at ${RELIEF_PRESSURE} cmH2O and ended the breath early, so the set volume was not delivered.` });
  }

  // air trapping
  const tc = timeConstants(p);
  const trapping = b.endExpiratoryFlow > 0.03 || b.autoPeep >= 1;
  if (totalPeep !== null && totalPeep - s.peep >= 1) {
    out.push({ id: 'auto-peep', tone: 'warning', text: `Expiratory hold: total PEEP ${r1(totalPeep)} cmH2O against a set PEEP of ${r0(s.peep)}, so auto-PEEP is ${r1(totalPeep - s.peep)} cmH2O. Trapped gas raises every pressure and can lower blood pressure. More time to breathe out (a lower rate, a shorter inspiratory time) lets it escape.` });
  } else if (trapping && !p.disconnected) {
    out.push({ id: 'trapping', tone: 'caution', text: `Expiratory flow is still ${r0(b.endExpiratoryFlow * 60)} L/min when the next breath starts: the lung has not finished emptying and gas is being trapped. Press "Expiratory hold" to measure it (auto-PEEP). Typical of [[cond.asthma]] and [[cond.copd|COPD]] at a high rate.` });
  }
  if (reveal) {
    out.push({ id: 'time-constant', tone: trapping ? 'caution' : 'info', text: `Expiratory time constant (resistance × compliance) is ${tc.expiratory.toFixed(2)} s. About three time constants, ${r1(tc.expiratoryTimeFor95)} s, are needed to exhale about 95 % of a breath; the expiratory time is ${r1(b.te)} s (I:E ${b.ie}).` });
  }
  if (b.ineffectiveEfforts > 0) {
    out.push({ id: 'ineffective', tone: 'warning', text: 'Some of the patient\'s efforts are not triggering a breath: look for dents in the expiratory flow curve. The effort must first overcome any auto-PEEP and then the trigger sensitivity.' });
  }

  // leak / disconnection
  if (p.disconnected || b.peakPressure < s.peep + 1) {
    out.push({ id: 'disconnected', tone: 'warning', text: 'Airway pressure is not rising with the breath and nothing is being exhaled back: the pattern of a disconnection.' });
  } else if (b.vtDeliveredMl > 0 && b.vtExhaledMl < 0.85 * b.vtDeliveredMl && b.autoPeep < 0.5) {
    out.push({ id: 'leak', tone: 'caution', text: `Exhaled volume (${r0(b.vtExhaledMl)} mL) is below delivered volume (${r0(b.vtDeliveredMl)} mL) and the volume trace does not return to zero: gas is leaking from the circuit or past the cuff.` });
  }

  // carbon dioxide: direction only
  const g = gasExchangeEstimate(p, b.vtExhaledMl, b.rate);
  const va = `Minute ventilation is ${r1(b.minuteVentilation)} L/min; after ${r0(g.deadSpaceMl)} mL of [[phys.dead-space|dead space]] per breath, alveolar ventilation is about ${r1(g.alveolarVentilation)} L/min`;
  if (g.noAlveolarVentilation) {
    out.push({ id: 'co2', tone: 'warning', text: `Each breath is no bigger than the dead space, so almost none of it reaches the alveoli: carbon dioxide would climb steadily ([[phys.ventilation|ventilation]]).` });
  } else if (g.direction === 'rise') {
    out.push({ id: 'co2', tone: 'caution', text: `${va}, below the reference of ${r1(g.baselineAlveolarVentilation)} L/min. [[lab.paco2|PaCO2]] varies inversely with alveolar ventilation, so it would tend to rise (to roughly ${g.paco2Ratio.toFixed(1)} times the starting value at steady state, if carbon dioxide production is unchanged). A direction, not a prediction.` });
  } else if (g.direction === 'fall') {
    out.push({ id: 'co2', tone: 'caution', text: `${va}, above the reference of ${r1(g.baselineAlveolarVentilation)} L/min. [[lab.paco2|PaCO2]] varies inversely with alveolar ventilation, so it would tend to fall (to roughly ${g.paco2Ratio.toFixed(1)} times the starting value at steady state). A direction, not a prediction.` });
  } else {
    out.push({ id: 'co2', tone: 'info', text: `${va}, close to the reference of ${r1(g.baselineAlveolarVentilation)} L/min, so [[lab.paco2|PaCO2]] would tend to stay about where it started ([[phys.ventilation|ventilation]]).` });
  }

  return out.concat(oxygenInsights(s));
}

function oxygenInsights(s: EffectiveSettings): Insight[] {
  const out: Insight[] = [];
  out.push({ id: 'oxygen', tone: 'info', text: `FiO2 ${r0(s.fio2 * 100)} %, PEEP ${r0(s.peep)} cmH2O. ${OXYGENATION_NOTES[0]}` });
  if (s.peep >= 10) out.push({ id: 'peep-bp', tone: 'caution', text: OXYGENATION_NOTES[1] });
  return out;
}

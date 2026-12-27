/**
 * Lung sounds for the auscultation trainer: what each sound IS (a pure, testable description of when and at what
 * pitch things happen in a breath) and a small player that turns such a description into Web Audio nodes.
 *
 * There are no recordings in the app. Every sound is synthesized from the standard textbook descriptions
 * (computerized respiratory sound analysis nomenclature, and bedside teaching texts). All the numbers below are
 * APPROXIMATE TEACHING VALUES: real breath sounds vary with the patient, the stethoscope and the place listened to.
 * They are kept in one table (`ACOUSTICS`) so a clinical reviewer can read and correct them.
 *
 * Nothing in this file touches `window` at import time, so the schedules can be tested without a browser.
 */

/* ------------------------------------------------------------------------------------------------------------------
 * Types
 * ---------------------------------------------------------------------------------------------------------------- */

export type BreathPhase = 'inspiration' | 'expiration';

export const LUNG_SOUND_IDS = [
  'vesicular', 'bronchial', 'wheeze', 'rhonchi', 'fine-crackles', 'coarse-crackles', 'stridor', 'pleural-rub',
  'diminished', 'absent',
] as const;
export type LungSoundId = (typeof LUNG_SOUND_IDS)[number];

/** One thing to be heard (or drawn) in a breath */
export interface SoundEvent {
  /** start, seconds from the start of the schedule */
  t: number;
  /** length in seconds (a click's nominal length: a few milliseconds) */
  duration: number;
  /** noise: band-limited hiss · tone: a musical note · click: a very short decaying pop */
  kind: 'noise' | 'tone' | 'click';
  /** centre (noise), pitch (tone) or ringing frequency (click), Hz */
  frequency: number;
  /** noise only: the pass band [low, high] in Hz */
  band?: [number, number];
  /** peak loudness, 0–1 */
  gain: number;
  phase: BreathPhase;
  /** breath: the breath sound itself · added: an added (adventitious) sound on top of it */
  layer: 'breath' | 'added';
  /** loudness over the event. swell: builds, then falls · fade: loud at once, dying away · flat: even */
  shape: 'swell' | 'fade' | 'flat';
  /** tone only: the pitch it slides to by its end, Hz */
  glideTo?: number;
  /** tone only: sine = pure whistle; sawtooth = harsh or snoring */
  wave?: 'sine' | 'triangle' | 'sawtooth';
  /** tone only: flutter of the loudness, Hz (the rattle of a rhonchus) */
  flutter?: number;
}

export interface BreathTiming {
  /** one whole breath, s */
  period: number;
  inspiration: number;
  /** expiration including the pause before the next breath, s */
  expiration: number;
}

export interface ScheduleOptions {
  /** expiration : inspiration, e.g. 2 for the resting 1:2 (default: the sound's typical value) */
  ie?: number;
  /** multiplies every loudness (0–1.5); results stay within 0–1 */
  intensity?: number;
  /** wheeze only: several notes at once, and a short inspiratory wheeze */
  polyphonic?: boolean;
  /** changes where the crackles and creaks fall, repeatably */
  seed?: number;
}

/* ------------------------------------------------------------------------------------------------------------------
 * Acoustic parameters (approximate teaching values — for the model register and clinical review)
 * ---------------------------------------------------------------------------------------------------------------- */

export const RATE_MIN = 8;
export const RATE_MAX = 36;
export const RATE_DEFAULT = 14;
/** resting inspiration : expiration of about 1 : 2 */
export const IE_DEFAULT = 2;

export const ACOUSTICS = {
  /** Soft and low: most energy about 100–400 Hz (band widened upward a little so small speakers carry it). */
  vesicular: {
    band: [150, 500] as [number, number],
    inspirationGain: 0.3,
    /** heard through all of inspiration */
    inspirationPart: 1,
    expirationGain: 0.13,
    /** expiration fades early: only its first third is heard */
    expirationPart: 0.33,
  },
  /** Louder, higher, hollow: energy reaching about 1,000 Hz and above; a silent gap; expiration ≥ inspiration. */
  bronchial: {
    band: [300, 1600] as [number, number],
    inspirationGain: 0.5,
    /** inspiration stops short, leaving the gap */
    inspirationPart: 0.8,
    expirationGain: 0.55,
    /** of expiration (never shorter than the inspiratory sound) */
    expirationPart: 0.6,
  },
  /** Continuous and musical: dominant pitch about 400 Hz or more, each note lasting well over 100 ms. */
  wheeze: {
    frequency: 440,
    glideTo: 400,
    gain: 0.38,
    /** of expiration: from → to */
    expiration: [0.05, 0.65] as [number, number],
    /** the polyphonic option: several notes starting and stopping at different moments */
    polyphonic: [
      { frequency: 340, glideTo: 320, gain: 0.3, from: 0.04, to: 0.62 },
      { frequency: 480, glideTo: 440, gain: 0.32, from: 0.1, to: 0.66 },
      { frequency: 650, glideTo: 600, gain: 0.24, from: 0.16, to: 0.5 },
    ],
    /** polyphonic only: a short, quieter wheeze at the end of inspiration */
    inspiratory: { frequency: 520, glideTo: 560, gain: 0.18, from: 0.62, to: 0.97 },
    /** obstructed airways empty slowly: expiration is prolonged */
    ie: 3,
    breath: 0.6,
  },
  /** Continuous and low: dominant pitch about 200 Hz or less, with a snoring, rattling quality. */
  rhonchi: {
    frequency: 150,
    glideTo: 135,
    flutter: 28,
    expirationGain: 0.36,
    expiration: [0.03, 0.6] as [number, number],
    inspirationGain: 0.22,
    inspiration: [0.12, 0.85] as [number, number],
    breath: 0.7,
  },
  /** Brief, high pops (about 650 Hz, about 5 ms each), many, in the second half of inspiration. */
  fineCrackles: {
    frequency: 650,
    duration: 0.005,
    gain: [0.3, 0.5] as [number, number],
    perBreath: 10,
    inspiration: [0.58, 0.98] as [number, number],
    breath: 0.8,
  },
  /** Longer, lower pops (about 350 Hz, about 15 ms each), fewer and louder, early in inspiration and in expiration. */
  coarseCrackles: {
    frequency: 350,
    duration: 0.015,
    gain: [0.45, 0.65] as [number, number],
    perInspiration: 5,
    inspiration: [0.04, 0.45] as [number, number],
    perExpiration: 3,
    expiration: [0.04, 0.4] as [number, number],
    breath: 0.8,
  },
  /** Loud, harsh, one note, usually above 500 Hz, in inspiration; over turbulent (tracheal-type) breath noise. */
  stridor: {
    frequency: 620,
    glideTo: 580,
    gain: 0.6,
    inspiration: [0.04, 0.94] as [number, number],
    breath: 0.5,
  },
  /** Non-musical creaks (mostly below about 350–650 Hz, each tens of milliseconds) in BOTH phases. */
  pleuralRub: {
    band: [150, 650] as [number, number],
    duration: [0.04, 0.09] as [number, number],
    gain: [0.34, 0.5] as [number, number],
    perPhase: 5,
    /** late inspiration, and mirrored in early expiration */
    inspiration: [0.45, 0.96] as [number, number],
    expiration: [0.02, 0.4] as [number, number],
    breath: 0.7,
  },
  /** The normal sound at a quarter of its loudness. */
  diminished: { breath: 0.25 },
} as const;

/* ------------------------------------------------------------------------------------------------------------------
 * The sounds, in words (the written alternative to hearing them)
 * ---------------------------------------------------------------------------------------------------------------- */

export interface LungSound {
  id: LungSoundId;
  name: string;
  /** breath: a breath sound · added: an added sound heard over the breath sound */
  group: 'breath' | 'added';
  pitch: string;
  timing: string;
  quality: string;
  /** what causes it (links allowed) */
  cause: string;
  /** where it is heard (links allowed) */
  where: string;
  /** a danger sign that must not be missed */
  danger?: string;
}

export const LUNG_SOUNDS: LungSound[] = [
  {
    id: 'vesicular',
    name: 'Normal (vesicular) breath sounds',
    group: 'breath',
    pitch: 'Low: most of the sound is roughly between 100 and 400 Hz.',
    timing: 'Heard through all of inspiration and only the first part of expiration, with no gap between them. Inspiration sounds longer and louder; expiration fades early.',
    quality: 'Soft and rustling, like wind in leaves.',
    cause: 'Turbulent air in the [[anat.bronchial-tree|larger airways]], heard after the air-filled lung and the [[anat.chest-wall|chest wall]] have filtered out the higher pitches.',
    where: 'Over most of both lungs. This is the normal sound: knowing it well is what makes the others stand out (see [[proc.auscultation]]).',
  },
  {
    id: 'bronchial',
    name: 'Bronchial breath sounds',
    group: 'breath',
    pitch: 'Higher and louder than normal lung sounds, reaching about 1,000 Hz and above.',
    timing: 'Inspiration and expiration are both clearly heard, with a short silent gap between them. Expiration is as long and as loud as inspiration, or more.',
    quality: 'Harsh and hollow ("tubular"), like air blown through a tube.',
    cause: 'Normal over the [[anat.trachea|trachea]]. Over the lung it means the tissue under the stethoscope is solid or airless and passes the higher pitches, as in the consolidation of [[cond.pneumonia]].',
    where: 'Normally only over the trachea and the large airways near it. Anywhere else over the lung it is abnormal.',
  },
  {
    id: 'wheeze',
    name: 'Wheeze',
    group: 'added',
    pitch: 'Musical and usually high: about 400 Hz or more.',
    timing: 'Continuous: each note lasts well over a tenth of a second. Mostly in expiration, which is prolonged; with worse narrowing it can also be heard in inspiration.',
    quality: 'Whistling or squeaking. One note at a time is monophonic; several notes together are polyphonic (many airways narrowed).',
    cause: 'Air passing through narrowed lower airways, as in [[cond.asthma]] and [[cond.copd]]. Other causes exist: see [[find.wheeze]].',
    where: 'Often across both lungs. A wheeze fixed to one spot can mean a local blockage.',
    danger: 'A wheezy chest that goes quiet in a tiring patient with asthma (a "silent chest") can mean very little air is moving. It is a danger sign, not an improvement.',
  },
  {
    id: 'rhonchi',
    name: 'Rhonchi',
    group: 'added',
    pitch: 'Low: about 200 Hz or less.',
    timing: 'Continuous, in either phase and often louder in expiration.',
    quality: 'Snoring, rattling or gurgling.',
    cause: 'Secretions or narrowing in the larger airways, for example in [[cond.copd]], [[cond.bronchiectasis]] or a chest infection.',
    where: 'Over the larger, central airways; the sound can carry widely. Rhonchi often change or clear after a cough, which fine crackles do not.',
  },
  {
    id: 'fine-crackles',
    name: 'Fine crackles',
    group: 'added',
    pitch: 'High: each pop rings at about 650 Hz.',
    timing: 'Very brief (about 5 milliseconds each) and many, clustered in the second half of inspiration. They come back at the same point breath after breath and do not clear with a cough.',
    quality: 'Like hair rolled between the fingers beside the ear, or Velcro being pulled apart.',
    cause: 'Small airways that closed in expiration snapping open: [[cond.pulmonary-edema]] (for example in [[hfref|heart failure]]), [[cond.interstitial-lung-disease]], [[cond.atelectasis]] and early [[cond.pneumonia]]. See [[find.crackles]].',
    where: 'Usually at the lung bases first, best heard at the back. In pulmonary edema they can rise higher up the chest as it worsens.',
  },
  {
    id: 'coarse-crackles',
    name: 'Coarse crackles',
    group: 'added',
    pitch: 'Lower than fine crackles: about 350 Hz.',
    timing: 'Longer (about 15 milliseconds each), fewer and louder. They start early in inspiration and are also heard in expiration; they may change after a cough.',
    quality: 'Bubbling or popping.',
    cause: 'Air bubbling through secretions and larger airways opening and closing: [[cond.pneumonia]], [[cond.bronchiectasis]], [[cond.copd]] and severe [[cond.pulmonary-edema]]. See [[find.crackles]].',
    where: 'Over the affected part of the lung.',
  },
  {
    id: 'stridor',
    name: 'Stridor',
    group: 'added',
    pitch: 'High and loud: one harsh note, usually above 500 Hz.',
    timing: 'Mainly in inspiration. Heard in both phases it suggests a fixed or more severe narrowing.',
    quality: 'Harsh and crowing; often heard without a stethoscope.',
    cause: 'Turbulent air through a narrowed [[anat.upper-airway|upper airway]]: see [[cond.upper-airway-obstruction]], for example swelling in [[cond.anaphylaxis]] or [[cond.epiglottitis]], or a foreign body.',
    where: 'Loudest over the neck ([[anat.larynx|larynx]] and [[anat.trachea|trachea]]) and fainter over the chest, which helps tell it from a wheeze.',
    danger: 'Stridor signals a threatened airway until proven otherwise: an emergency. Get experienced airway help early rather than listening longer (see [[find.stridor]]).',
  },
  {
    id: 'pleural-rub',
    name: 'Pleural rub',
    group: 'added',
    pitch: 'Low and non-musical: mostly below about 350 Hz.',
    timing: 'In both inspiration and expiration, often at the end of inspiration and the start of expiration, at the same point in each breath. It does not clear with a cough and stops when the breath is held.',
    quality: 'Creaking or grating, like leather bending or footsteps on fresh snow.',
    cause: 'Inflamed, roughened layers of the [[anat.pleura|pleura]] moving over each other, for example with [[cond.pneumonia]] or a [[pulmonary-embolism|pulmonary embolism]] that has reached the pleura.',
    where: 'Over one small area, often the lower side of the chest, and often where breathing in hurts.',
  },
  {
    id: 'diminished',
    name: 'Diminished breath sounds',
    group: 'breath',
    pitch: 'The same low pitch as normal breath sounds.',
    timing: 'The normal pattern, but much quieter.',
    quality: 'Faint; always compared with the same place on the other side.',
    cause: 'Less air moving (shallow breathing, severe [[cond.asthma]] or [[cond.copd]]), or something between the lung and the stethoscope: air ([[cond.pneumothorax]]), fluid ([[cond.pleural-effusion]], [[cond.hemothorax]]) or collapsed lung ([[cond.atelectasis]]).',
    where: 'On one side or at one base when the cause is local; over the whole chest when little air is moving anywhere.',
  },
  {
    id: 'absent',
    name: 'Absent breath sounds',
    group: 'breath',
    pitch: 'Nothing to hear.',
    timing: 'No sound in either phase, although the chest may be seen to move.',
    quality: 'Silence: check the stethoscope is on skin and facing the right way, then compare with the other side.',
    cause: 'No air moving under the stethoscope: a large [[cond.pneumothorax]] or [[cond.pleural-effusion]], a blocked or collapsed lung ([[cond.atelectasis]]), or a breathing tube lying in one main bronchus.',
    where: 'Usually over one side or one base.',
    danger: 'Absent sounds on one side with severe distress, low oxygen and low blood pressure are treated as a [[cond.tension-pneumothorax]] until proven otherwise.',
  },
];

export function lungSound(id: LungSoundId): LungSound {
  for (const s of LUNG_SOUNDS) if (s.id === id) return s;
  return LUNG_SOUNDS[0];
}

/* ------------------------------------------------------------------------------------------------------------------
 * The schedule (pure)
 * ---------------------------------------------------------------------------------------------------------------- */

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

/** How long inspiration and expiration last at a breathing rate (breaths/min) and an I:E of 1:`ie` */
export function breathTiming(rate: number, ie: number = IE_DEFAULT): BreathTiming {
  const r = clamp(rate, 4, 60);
  const k = clamp(ie, 0.5, 5);
  const period = 60 / r;
  const inspiration = period / (1 + k);
  return { period, inspiration, expiration: period - inspiration };
}

/** The I:E a sound is normally taught with (obstructed airways: prolonged expiration) */
export function typicalIE(sound: LungSoundId): number {
  return sound === 'wheeze' ? ACOUSTICS.wheeze.ie : IE_DEFAULT;
}

/** A small repeatable random number generator (mulberry32): the same seed always gives the same crackles */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

interface BreathNoise {
  band: readonly [number, number] | [number, number];
  inspirationGain: number;
  inspirationPart: number;
  expirationGain: number;
  expirationPart: number;
}

/** The breath sound of one breath starting at `t0` */
function breathNoise(out: SoundEvent[], t0: number, tm: BreathTiming, n: BreathNoise, level: number, hollow: boolean) {
  if (level <= 0) return;
  const band: [number, number] = [n.band[0], n.band[1]];
  const frequency = Math.round(Math.sqrt(band[0] * band[1]));
  const insp = tm.inspiration * n.inspirationPart;
  // a bronchial expiration is at least as long as its inspiration (and never runs into the next breath)
  const exp = hollow ? Math.min(tm.expiration * 0.95, Math.max(insp, tm.expiration * n.expirationPart)) : tm.expiration * n.expirationPart;
  out.push({ t: t0, duration: insp, kind: 'noise', frequency, band, gain: n.inspirationGain * level, phase: 'inspiration', layer: 'breath', shape: 'swell' });
  out.push({ t: t0 + tm.inspiration, duration: exp, kind: 'noise', frequency, band, gain: n.expirationGain * level, phase: 'expiration', layer: 'breath', shape: hollow ? 'swell' : 'fade' });
}

function tone(out: SoundEvent[], start: number, length: number, phase: BreathPhase, from: number, to: number,
  p: { frequency: number; glideTo: number; gain: number; wave?: SoundEvent['wave']; flutter?: number }) {
  out.push({
    t: start + length * from, duration: length * (to - from), kind: 'tone', frequency: p.frequency, glideTo: p.glideTo, gain: p.gain,
    phase, layer: 'added', shape: 'flat', wave: p.wave ?? 'sine', flutter: p.flutter,
  });
}

/**
 * Everything to be heard over `cycles` breaths of one sound at a breathing rate: a list of timed events in time order.
 * Pure and repeatable — the same arguments always give the same list.
 */
export function breathSchedule(sound: LungSoundId, rate: number, cycles: number, options: ScheduleOptions = {}): SoundEvent[] {
  if (sound === 'absent') return [];
  const tm = breathTiming(rate, options.ie ?? typicalIE(sound));
  const level = clamp(options.intensity ?? 1, 0, 1.5);
  const random = rng(hash(sound) + (options.seed ?? 0) * 7919);
  const between = (r: readonly [number, number]) => r[0] + (r[1] - r[0]) * random();
  const out: SoundEvent[] = [];
  const n = Math.max(0, Math.floor(cycles));
  const A = ACOUSTICS;

  for (let c = 0; c < n; c++) {
    const t0 = c * tm.period;
    const tE = t0 + tm.inspiration;
    switch (sound) {
      case 'vesicular':
        breathNoise(out, t0, tm, A.vesicular, 1, false);
        break;
      case 'diminished':
        breathNoise(out, t0, tm, A.vesicular, A.diminished.breath, false);
        break;
      case 'bronchial':
        breathNoise(out, t0, tm, A.bronchial, 1, true);
        break;
      case 'wheeze': {
        breathNoise(out, t0, tm, A.vesicular, A.wheeze.breath, false);
        if (options.polyphonic) {
          tone(out, t0, tm.inspiration, 'inspiration', A.wheeze.inspiratory.from, A.wheeze.inspiratory.to, A.wheeze.inspiratory);
          for (const w of A.wheeze.polyphonic) tone(out, tE, tm.expiration, 'expiration', w.from, w.to, w);
        } else {
          tone(out, tE, tm.expiration, 'expiration', A.wheeze.expiration[0], A.wheeze.expiration[1], A.wheeze);
        }
        break;
      }
      case 'rhonchi': {
        breathNoise(out, t0, tm, A.vesicular, A.rhonchi.breath, false);
        const r = A.rhonchi;
        tone(out, t0, tm.inspiration, 'inspiration', r.inspiration[0], r.inspiration[1], { frequency: r.frequency, glideTo: r.glideTo, gain: r.inspirationGain, wave: 'sawtooth', flutter: r.flutter });
        tone(out, tE, tm.expiration, 'expiration', r.expiration[0], r.expiration[1], { frequency: r.frequency, glideTo: r.glideTo, gain: r.expirationGain, wave: 'sawtooth', flutter: r.flutter });
        break;
      }
      case 'stridor': {
        // the breath noise under a stridor is the turbulent, tracheal kind
        breathNoise(out, t0, tm, A.bronchial, A.stridor.breath, true);
        const s = A.stridor;
        tone(out, t0, tm.inspiration, 'inspiration', s.inspiration[0], s.inspiration[1], { frequency: s.frequency, glideTo: s.glideTo, gain: s.gain, wave: 'sawtooth' });
        break;
      }
      case 'fine-crackles': {
        breathNoise(out, t0, tm, A.vesicular, A.fineCrackles.breath, false);
        const f = A.fineCrackles;
        for (let i = 0; i < f.perBreath; i++) {
          // evenly spread through late inspiration, each nudged a little
          const at = f.inspiration[0] + (f.inspiration[1] - f.inspiration[0]) * ((i + 0.15 + 0.7 * random()) / f.perBreath);
          out.push({ t: t0 + tm.inspiration * at, duration: f.duration, kind: 'click', frequency: Math.round(f.frequency * (0.9 + 0.2 * random())), gain: between(f.gain), phase: 'inspiration', layer: 'added', shape: 'fade' });
        }
        break;
      }
      case 'coarse-crackles': {
        breathNoise(out, t0, tm, A.vesicular, A.coarseCrackles.breath, false);
        const k = A.coarseCrackles;
        for (let i = 0; i < k.perInspiration; i++) {
          const at = k.inspiration[0] + (k.inspiration[1] - k.inspiration[0]) * ((i + 0.15 + 0.7 * random()) / k.perInspiration);
          out.push({ t: t0 + tm.inspiration * at, duration: k.duration, kind: 'click', frequency: Math.round(k.frequency * (0.85 + 0.3 * random())), gain: between(k.gain), phase: 'inspiration', layer: 'added', shape: 'fade' });
        }
        for (let i = 0; i < k.perExpiration; i++) {
          const at = k.expiration[0] + (k.expiration[1] - k.expiration[0]) * ((i + 0.15 + 0.7 * random()) / k.perExpiration);
          out.push({ t: tE + tm.expiration * at, duration: k.duration, kind: 'click', frequency: Math.round(k.frequency * (0.85 + 0.3 * random())), gain: between(k.gain), phase: 'expiration', layer: 'added', shape: 'fade' });
        }
        break;
      }
      case 'pleural-rub': {
        breathNoise(out, t0, tm, A.vesicular, A.pleuralRub.breath, false);
        const p = A.pleuralRub;
        const band: [number, number] = [p.band[0], p.band[1]];
        const frequency = Math.round(Math.sqrt(band[0] * band[1]));
        const phases: [BreathPhase, number, number, readonly [number, number]][] = [
          ['inspiration', t0, tm.inspiration, p.inspiration], ['expiration', tE, tm.expiration, p.expiration],
        ];
        for (const [phase, start, length, part] of phases) {
          for (let i = 0; i < p.perPhase; i++) {
            const at = part[0] + (part[1] - part[0]) * ((i + 0.1 + 0.6 * random()) / p.perPhase);
            const duration = between(p.duration);
            // a creak never runs past the end of its phase
            const t = Math.min(start + length * at, start + length - duration);
            out.push({ t, duration, kind: 'noise', frequency, band, gain: between(p.gain), phase, layer: 'added', shape: 'flat' });
          }
        }
        break;
      }
    }
  }
  for (const e of out) e.gain = clamp(e.gain * level, 0, 1);
  return out.filter((e) => e.gain > 0).sort((a, b) => a.t - b.t);
}

/** Events with a loudness a listener could hear */
export const AUDIBLE = 0.01;
export const audible = (events: SoundEvent[]) => events.filter((e) => e.gain >= AUDIBLE);

/** Where in its phase an event starts, 0 (start) to 1 (end) */
export function positionInPhase(e: SoundEvent, tm: BreathTiming): number {
  const inCycle = e.t - Math.floor(e.t / tm.period + 1e-9) * tm.period;
  return e.phase === 'inspiration' ? clamp(inCycle / tm.inspiration, 0, 1) : clamp((inCycle - tm.inspiration) / tm.expiration, 0, 1);
}

/**
 * The first breath of a schedule in words, without naming the sound (it is the label of the timing diagram, and the
 * quiz shows that diagram before the answer).
 */
export function describeSchedule(events: SoundEvent[], tm: BreathTiming): string {
  const first = events.filter((e) => e.t < tm.period - 1e-6);
  if (!audible(first).length) return 'Nothing is heard in inspiration or in expiration.';
  const part = (xs: SoundEvent[]) => {
    const mean = xs.reduce((s, e) => s + positionInPhase(e, tm), 0) / xs.length;
    return mean < 0.34 ? 'early' : mean < 0.6 ? 'in the middle' : 'late';
  };
  const pitch = (f: number) => (f >= 600 ? 'high-pitched' : f >= 300 ? 'medium-pitched' : 'low-pitched');
  const phases: BreathPhase[] = ['inspiration', 'expiration'];
  return phases.map((phase) => {
    const xs = first.filter((e) => e.phase === phase);
    const bits: string[] = [];
    const breath = xs.filter((e) => e.layer === 'breath');
    if (breath.length) {
      const b = breath[0];
      const length = phase === 'inspiration' ? tm.inspiration : tm.expiration;
      const loud = b.gain >= 0.4 ? 'loud' : b.gain >= 0.2 ? 'moderate' : b.gain >= 0.1 ? 'soft' : 'very faint';
      bits.push(`${loud}, ${pitch(b.band ? b.band[1] / 2 : b.frequency)} breath noise for ${b.duration / length > 0.9 ? 'the whole phase' : `the first ${Math.round((b.duration / length) * 100)}%`}`);
    }
    const tones = xs.filter((e) => e.kind === 'tone');
    if (tones.length) bits.push(`${tones.length === 1 ? 'one continuous' : `${tones.length} overlapping`} ${pitch(tones[0].frequency)} ${tones[0].wave === 'sine' ? 'musical' : 'harsh'} ${tones.length === 1 ? 'note' : 'notes'}`);
    const clicks = xs.filter((e) => e.kind === 'click');
    if (clicks.length) bits.push(`${clicks.length} ${clicks[0].duration < 0.01 ? 'very brief' : 'longer'} ${pitch(clicks[0].frequency)} pops, ${part(clicks)}`);
    const creaks = xs.filter((e) => e.kind === 'noise' && e.layer === 'added');
    if (creaks.length) bits.push(`${creaks.length} short low-pitched creaks, ${part(creaks)}`);
    return `${phase === 'inspiration' ? 'Inspiration' : 'Expiration'}: ${bits.length ? bits.join('; ') : 'nothing heard'}.`;
  }).join(' ');
}

/* ------------------------------------------------------------------------------------------------------------------
 * Auscultation sites
 * ---------------------------------------------------------------------------------------------------------------- */

export type ChestView = 'anterior' | 'posterior';

export interface AuscultationSite {
  id: string;
  view: ChestView;
  /** the PATIENT's side */
  side: 'right' | 'left' | 'midline';
  /** 0 neck · 1 upper · 2 middle · 3 lower: the order to listen in, top to bottom */
  level: 0 | 1 | 2 | 3;
  name: string;
  /** what lies under the stethoscope there: a lobe of a lung, or the trachea (see LOBES for the surface markings used) */
  under: string;
  /** position on the torso diagram, 0–1 from its left and top edges (as the viewer sees it) */
  x: number;
  y: number;
}

/**
 * Seven places on the front (seen from the front, the patient's right is on the viewer's left) and six on the back
 * (seen from behind, the patient's left is on the viewer's left), listed in the order they are examined:
 * top to bottom, comparing one side with the other at each level.
 *
 * Where they sit on the diagram (which is drawn to scale, see CHEST_DIAGRAM), and so which lobe is under each:
 *   front  upper   about the 2nd rib and the space below it, near the midclavicular line: the upper lobes
 *          middle  the 4th intercostal space, just inside the midclavicular line: the right MIDDLE lobe, and on the
 *                  left the lingula, which is part of the upper lobe (the left lung has no middle lobe)
 *          lower   the 6th–7th intercostal space at the anterior axillary line: the only part of the lower lobes
 *                  that reaches the front
 *   back   upper   beside the spine above the spine of the shoulder blade (about T2–T3): the upper lobes
 *          middle  between the shoulder blades (about T5–T6): already the lower lobes, whose top is at about T3
 *          lower   below the tip of the shoulder blade (about T8–T9): the lower lobes
 * A test checks that each site lies inside the outline of the lobe it names.
 */
export const SITES: AuscultationSite[] = [
  { id: 'a-neck', view: 'anterior', side: 'midline', level: 0, name: 'trachea, front of the neck', under: 'trachea', x: 0.5, y: 0.09 },
  { id: 'a-ru', view: 'anterior', side: 'right', level: 1, name: 'right upper zone, anterior', under: 'right upper lobe', x: 0.315, y: 0.276 },
  { id: 'a-lu', view: 'anterior', side: 'left', level: 1, name: 'left upper zone, anterior', under: 'left upper lobe', x: 0.685, y: 0.276 },
  { id: 'a-rm', view: 'anterior', side: 'right', level: 2, name: 'right middle zone, anterior', under: 'right middle lobe', x: 0.352, y: 0.412 },
  { id: 'a-lm', view: 'anterior', side: 'left', level: 2, name: 'left middle zone, anterior', under: 'left upper lobe (its lingula)', x: 0.648, y: 0.412 },
  { id: 'a-rl', view: 'anterior', side: 'right', level: 3, name: 'right lower zone, anterior', under: 'right lower lobe', x: 0.224, y: 0.496 },
  { id: 'a-ll', view: 'anterior', side: 'left', level: 3, name: 'left lower zone, anterior', under: 'left lower lobe', x: 0.776, y: 0.496 },
  { id: 'p-lu', view: 'posterior', side: 'left', level: 1, name: 'left upper zone, posterior', under: 'left upper lobe', x: 0.389, y: 0.178 },
  { id: 'p-ru', view: 'posterior', side: 'right', level: 1, name: 'right upper zone, posterior', under: 'right upper lobe', x: 0.611, y: 0.178 },
  { id: 'p-lm', view: 'posterior', side: 'left', level: 2, name: 'left middle zone, posterior', under: 'left lower lobe', x: 0.4, y: 0.315 },
  { id: 'p-rm', view: 'posterior', side: 'right', level: 2, name: 'right middle zone, posterior', under: 'right lower lobe', x: 0.6, y: 0.315 },
  { id: 'p-ll', view: 'posterior', side: 'left', level: 3, name: 'left lower zone (base), posterior', under: 'left lower lobe', x: 0.327, y: 0.483 },
  { id: 'p-rl', view: 'posterior', side: 'right', level: 3, name: 'right lower zone (base), posterior', under: 'right lower lobe', x: 0.673, y: 0.483 },
];
export const SITE_IDS = SITES.map((s) => s.id);
export const sitesOf = (view: ChestView) => SITES.filter((s) => s.view === view);

/** The site on the other side at the same level (none for the neck) */
export function partnerOf(id: string): AuscultationSite | null {
  const s = SITES.filter((x) => x.id === id)[0];
  if (!s || s.side === 'midline') return null;
  return SITES.filter((x) => x.view === s.view && x.level === s.level && x.side !== s.side && x.side !== 'midline')[0] ?? null;
}

/* ------------------------------------------------------------------------------------------------------------------
 * Where the lungs and their lobes lie under the chest wall (for the torso diagram)
 * ---------------------------------------------------------------------------------------------------------------- */

/**
 * The torso diagram is 300 × 360 units and is drawn to ONE scale in both directions, 7.4 units to the centimetre of
 * an average adult, with the jugular (suprasternal) notch at (150, 58). Positions below are given the way anatomy
 * texts give them: centimetres out from the midline and centimetres below the notch (negative = above it).
 */
export const CHEST_DIAGRAM = { width: 300, height: 360, unitsPerCm: 7.4, notchX: 150, notchY: 58 } as const;

type Cm = [number, number];

/** A point given in cm (out from the midline towards the patient's `side`, down from the notch) in diagram units */
export function chestPoint(view: ChestView, side: 'right' | 'left', outCm: number, downCm: number): [number, number] {
  // from the front the patient's right is on the viewer's left; from behind it is on the viewer's right
  const toViewerLeft = view === 'anterior' ? side === 'right' : side === 'left';
  const k = CHEST_DIAGRAM.unitsPerCm;
  return [CHEST_DIAGRAM.notchX + (toViewerLeft ? -1 : 1) * outCm * k, CHEST_DIAGRAM.notchY + downCm * k];
}

/**
 * SURFACE MARKINGS OF THE LUNGS in quiet breathing, as standard anatomy texts give them (for example Gray's Anatomy
 * and Moore's Clinically Oriented Anatomy). They vary with build and move down about two rib spaces in a deep breath.
 *  - apex: about 2.5 cm above the inner third of the collar bone
 *  - lower border: crosses the 6th rib in the midclavicular line and the 8th rib in the midaxillary line, and
 *    reaches the 10th rib beside the spine (the level of the 10th thoracic spinous process)
 *  - oblique fissure, both lungs: from beside the 3rd thoracic spinous process, round the chest across the 5th rib
 *    in the midaxillary line, to the 6th rib at the midclavicular line
 *  - horizontal fissure, right lung only: from the 4th costal cartilage at the breastbone, level, to meet the
 *    oblique fissure at the 5th rib in the midaxillary line
 *  - front of the left lung: turns outwards at the 4th costal cartilage to make room for the heart (the cardiac
 *    notch); the tongue of upper lobe below the notch is the lingula
 * So the upper lobes lie mainly at the front, the right middle lobe only at the front, and the lower lobes mainly
 * at the back, reaching the front only at the outer base.
 *
 * In cm: the midclavicular line is taken as 9 cm out, and the inside of the rib cage at the midaxillary line as
 * 13.4 cm out. Levels below the notch used here: 4th costal cartilage at the breastbone 10 · 5th rib in the
 * midaxillary line 10.5 · 6th rib in the midclavicular line 17 · 8th rib in the midaxillary line 19 ·
 * 3rd thoracic spinous process 2 · 10th thoracic spinous process 18.5.
 */
const APEX: Cm = [3.6, -3];
/** outer border from the apex down to where the fissures meet it at the 5th rib, then on down to the base */
const OUTER_UPPER: Cm[] = [APEX, [5.2, -2.2], [7, 0], [9, 2.1], [11.1, 4.9], [12.4, 7.7], [13.25, 10.5]];
const OUTER_LOWER: Cm[] = [[13.25, 10.5], [13.4, 13], [13.45, 16], [13.4, 19]];
const FISSURES_MEET: Cm = [13.25, 10.5];
/** where the oblique fissure reaches the lower border at the front (6th rib, just inside the midclavicular line) */
const OBLIQUE_FRONT_END: Cm = [8.3, 16.75];
const BASE_FRONT_INNER: Cm[] = [[1, 14.3], [3, 14.8], [5, 15.4], OBLIQUE_FRONT_END];
const BASE_FRONT_OUTER: Cm[] = [OBLIQUE_FRONT_END, [9, 17], [11.2, 18], [13.4, 19]];
const FRONT_INNER_UPPER: Cm[] = [APEX, [2.2, -1], [1.2, 2], [0.8, 5], [0.9, 10]];
const HORIZONTAL_FISSURE_INNER: Cm = [0.9, 10];
const FRONT_INNER_MIDDLE: Cm[] = [HORIZONTAL_FISSURE_INNER, [0.95, 12], [1, 14.3]];
/** the left lung's front border with the cardiac notch, down to the tip of the lingula */
const FRONT_INNER_LEFT: Cm[] = [APEX, [2.2, -1], [1.2, 2], [0.8, 5], [1.2, 10], [3.2, 11.5], [4.3, 13.5], [4.4, 15.2]];
const BASE_FRONT_LEFT: Cm[] = [[4.4, 15.2], [5, 15.45], OBLIQUE_FRONT_END];
/** at the back: the border beside the spine, the top of the oblique fissure, and the base */
const BACK_INNER_UPPER: Cm[] = [APEX, [2, -1.5], [1.6, 1], [1.6, 2]];
const OBLIQUE_BACK_START: Cm = [1.6, 2];
const BACK_INNER_LOWER: Cm[] = [OBLIQUE_BACK_START, [1.6, 10], [1.6, 18.5]];
const BASE_BACK: Cm[] = [[1.6, 18.5], [7, 18.8], [13.4, 19]];

/** A smooth line through the points (Catmull–Rom), as a list of closely spaced points; the end points are kept */
function smoothLine(points: Cm[], steps = 6): Cm[] {
  if (points.length < 3) return points.slice();
  const out: Cm[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}
const backwards = (points: Cm[]) => points.slice().reverse();

export type LobeId = 'right-upper' | 'right-middle' | 'right-lower' | 'left-upper' | 'left-lower';
export const LOBE_NAMES: Record<LobeId, string> = {
  'right-upper': 'right upper lobe', 'right-middle': 'right middle lobe', 'right-lower': 'right lower lobe',
  'left-upper': 'left upper lobe', 'left-lower': 'left lower lobe',
};

export interface LobeRegion {
  lobe: LobeId;
  view: ChestView;
  /** its outline on the torso diagram, in diagram units, as a closed polygon */
  outline: [number, number][];
}

function lobeRegion(view: ChestView, lobe: LobeId, ...borders: Cm[][]): LobeRegion {
  const side = lobe.indexOf('right') === 0 ? 'right' : 'left';
  const outline: [number, number][] = [];
  for (const border of borders) for (const p of border) outline.push(chestPoint(view, side, p[0], p[1]));
  return { lobe, view, outline };
}

const outerUpper = smoothLine(OUTER_UPPER);
const outerLower = smoothLine(OUTER_LOWER);
const lowerFront = (lobe: LobeId) => lobeRegion('anterior', lobe, [FISSURES_MEET, OBLIQUE_FRONT_END], smoothLine(BASE_FRONT_OUTER), backwards(outerLower));
const upperBack = (lobe: LobeId) => lobeRegion('posterior', lobe, smoothLine(BACK_INNER_UPPER), [OBLIQUE_BACK_START, FISSURES_MEET], backwards(outerUpper));
const lowerBack = (lobe: LobeId) => lobeRegion('posterior', lobe, BACK_INNER_LOWER, smoothLine(BASE_BACK), backwards(outerLower), [FISSURES_MEET, OBLIQUE_BACK_START]);

/** The lobes as they are outlined on the torso diagram: five from the front, four from the back (no middle lobe there) */
export const LOBES: LobeRegion[] = [
  lobeRegion('anterior', 'right-upper', smoothLine(FRONT_INNER_UPPER), [HORIZONTAL_FISSURE_INNER, FISSURES_MEET], backwards(outerUpper)),
  lobeRegion('anterior', 'right-middle', FRONT_INNER_MIDDLE, smoothLine(BASE_FRONT_INNER), [OBLIQUE_FRONT_END, FISSURES_MEET], [FISSURES_MEET, HORIZONTAL_FISSURE_INNER]),
  lowerFront('right-lower'),
  lobeRegion('anterior', 'left-upper', smoothLine(FRONT_INNER_LEFT), smoothLine(BASE_FRONT_LEFT), [OBLIQUE_FRONT_END, FISSURES_MEET], backwards(outerUpper)),
  lowerFront('left-lower'),
  upperBack('left-upper'), lowerBack('left-lower'), upperBack('right-upper'), lowerBack('right-lower'),
];
export const lobesOf = (view: ChestView) => LOBES.filter((l) => l.view === view);

/** The lobe whose outline contains a point of the diagram (diagram units), or null outside the lungs */
export function lobeAt(view: ChestView, x: number, y: number): LobeId | null {
  for (const region of lobesOf(view)) {
    const o = region.outline;
    let inside = false;
    for (let i = 0, j = o.length - 1; i < o.length; j = i++) {
      if ((o[i][1] > y) !== (o[j][1] > y) && x < ((o[j][0] - o[i][0]) * (y - o[i][1])) / (o[j][1] - o[i][1]) + o[i][0]) inside = !inside;
    }
    if (inside) return region.lobe;
  }
  return null;
}

export interface ExamReview {
  visited: number;
  total: number;
  allVisited: boolean;
  /** levels at which one side was listened to straight after the other */
  pairsCompared: number;
  pairsTotal: number;
  /** on each of the front and the back, no level was first reached before a higher one */
  topToBottom: boolean;
  /** everything visited, every level compared side with side, top to bottom */
  systematic: boolean;
}

/** How systematic an examination was, from the order the sites were listened to (repeats allowed) */
export function reviewExam(visits: string[]): ExamReview {
  const known = visits.filter((id) => SITE_IDS.indexOf(id) >= 0);
  const firstAt: Record<string, number> = {};
  known.forEach((id, i) => { if (firstAt[id] === undefined) firstAt[id] = i; });
  const visited = Object.keys(firstAt).length;
  let pairsCompared = 0;
  let pairsTotal = 0;
  for (const s of SITES) {
    if (s.side !== 'right') continue;
    const other = partnerOf(s.id);
    if (!other) continue;
    pairsTotal++;
    let adjacent = false;
    for (let i = 1; i < known.length; i++) {
      if ((known[i] === s.id && known[i - 1] === other.id) || (known[i] === other.id && known[i - 1] === s.id)) adjacent = true;
    }
    if (adjacent) pairsCompared++;
  }
  let topToBottom = true;
  const views: ChestView[] = ['anterior', 'posterior'];
  for (const view of views) {
    // the first time each level is reached, in the order it happened: the levels must not go back up
    const firstOfLevel: Record<number, number> = {};
    for (const s of sitesOf(view)) {
      const at = firstAt[s.id];
      if (at !== undefined && (firstOfLevel[s.level] === undefined || at < firstOfLevel[s.level])) firstOfLevel[s.level] = at;
    }
    const levels = Object.keys(firstOfLevel).map(Number).sort((a, b) => firstOfLevel[a] - firstOfLevel[b]);
    for (let i = 1; i < levels.length; i++) if (levels[i] < levels[i - 1]) topToBottom = false;
  }
  const allVisited = visited === SITES.length;
  return { visited, total: SITES.length, allVisited, pairsCompared, pairsTotal, topToBottom, systematic: allVisited && topToBottom && pairsCompared === pairsTotal };
}

/* ------------------------------------------------------------------------------------------------------------------
 * Scenarios: what is heard where
 * ---------------------------------------------------------------------------------------------------------------- */

export interface SoundLayer {
  sound: LungSoundId;
  /** loudness relative to the sound's own level, 0–1 */
  intensity: number;
  polyphonic?: boolean;
}

/** What one site sounds like: the first layer is the breath sound there; any others are added sounds on top of it */
export type SiteFinding = SoundLayer[];

export const SCENARIO_IDS = [
  'normal', 'pneumothorax-left', 'pneumonia-right-lower', 'asthma', 'asthma-silent-chest', 'pulmonary-edema',
  'pleural-effusion-right', 'copd', 'upper-airway-obstruction', 'interstitial-lung-disease',
] as const;
export type ScenarioId = (typeof SCENARIO_IDS)[number];

export interface LungScenario {
  id: ScenarioId;
  title: string;
  /** breaths per minute, and the I:E (1 : ie) of this patient */
  rate: number;
  ie: number;
  /** the pattern, in a sentence (links allowed) */
  pattern: string;
  /** what the pattern teaches (links allowed) */
  teaching: string[];
  danger?: string;
  /** the canonical pages this scenario is about */
  links: string[];
  sites: Record<string, SiteFinding>;
}

const L = (sound: LungSoundId, intensity = 1, polyphonic?: boolean): SoundLayer => (polyphonic ? { sound, intensity, polyphonic } : { sound, intensity });
const NORMAL_LUNG: SiteFinding = [L('vesicular')];
/** bronchial breathing is the normal sound over the trachea */
const NORMAL_NECK: SiteFinding = [L('bronchial', 0.9)];

/** A chest that is the same everywhere, then changed site by site */
function chest(lung: SiteFinding, neck: SiteFinding, changes: Record<string, SiteFinding> = {}): Record<string, SiteFinding> {
  const out: Record<string, SiteFinding> = {};
  for (const s of SITES) out[s.id] = changes[s.id] ?? (s.level === 0 ? neck : lung);
  return out;
}

export const SCENARIOS: LungScenario[] = [
  {
    id: 'normal',
    title: 'Normal chest',
    rate: 14,
    ie: 2,
    pattern: 'Soft vesicular breath sounds, equal on both sides at every level; bronchial sounds only over the trachea.',
    teaching: [
      'Equal air entry on both sides with no added sounds is the baseline every abnormal chest is compared with.',
      'Bronchial breathing over the [[anat.trachea|trachea]] is normal. The same sound over the lung would not be (see [[proc.auscultation]]).',
      'A normal-sounding chest does not rule out serious disease: a [[pulmonary-embolism|pulmonary embolism]], for example, can leave the breath sounds unchanged.',
    ],
    links: ['proc.auscultation', 'anat.lungs-and-lobes'],
    sites: chest(NORMAL_LUNG, NORMAL_NECK),
  },
  {
    id: 'pneumothorax-left',
    title: 'Left-sided pneumothorax',
    rate: 22,
    ie: 2,
    pattern: 'Breath sounds absent or much reduced over the whole left side; normal on the right.',
    teaching: [
      'Air in the pleural space lies between the lung and the stethoscope and the lung beneath moves less air, so the sounds on that side fade or vanish: [[cond.pneumothorax]].',
      'The clue is the difference between the two sides at the same level, which is why each level is compared side with side.',
      'Reduced sounds on one side can also be fluid ([[cond.pleural-effusion]], [[cond.hemothorax]]) or collapse ([[cond.atelectasis]]): percussion and imaging such as [[proc.lung-ultrasound]] or [[proc.chest-radiography]] help tell them apart.',
    ],
    danger: 'Absent sounds on one side with severe distress, low oxygen and low blood pressure are treated as a [[cond.tension-pneumothorax]] until proven otherwise: call for immediate help.',
    links: ['cond.pneumothorax', 'cond.tension-pneumothorax'],
    sites: chest(NORMAL_LUNG, NORMAL_NECK, {
      'a-lu': [L('absent', 1)], 'a-lm': [L('absent', 1)], 'a-ll': [L('diminished', 0.6)],
      'p-lu': [L('absent', 1)], 'p-lm': [L('diminished', 0.5)], 'p-ll': [L('diminished', 0.8)],
    }),
  },
  {
    id: 'pneumonia-right-lower',
    title: 'Right lower-lobe pneumonia',
    rate: 24,
    ie: 2,
    pattern: 'Bronchial breathing and coarse crackles at the right base at the back, with a few crackles around it; the rest of the chest is normal.',
    teaching: [
      'Lung filled with inflammatory fluid (consolidation) carries the higher pitches from the airways to the chest wall, so bronchial breathing is heard where vesicular sounds should be: [[cond.pneumonia]].',
      'Coarse [[find.crackles|crackles]] over the same area come from secretions and airways opening and closing.',
      'The lower lobes lie mostly at the back. A chest listened to only from the front can miss a lower-lobe pneumonia.',
    ],
    links: ['cond.pneumonia', 'find.crackles'],
    sites: chest(NORMAL_LUNG, NORMAL_NECK, {
      'p-rl': [L('bronchial', 0.8), L('coarse-crackles', 1)],
      'p-rm': [L('vesicular', 1), L('coarse-crackles', 0.5)],
      'a-rl': [L('vesicular', 0.9), L('coarse-crackles', 0.4)],
    }),
  },
  {
    id: 'asthma',
    title: 'Asthma attack: widespread wheeze',
    rate: 24,
    ie: 3,
    pattern: 'Polyphonic wheeze through a long expiration at every lung site, on both sides.',
    teaching: [
      'Many narrowed airways each give their own note, so the [[find.wheeze|wheeze]] is polyphonic and heard all over the chest: [[cond.asthma]].',
      'Narrowed airways empty slowly: expiration is much longer than inspiration.',
      'How loud the wheeze is does not measure how severe the attack is. The work of breathing, the ability to speak, the oxygen saturation and a measurement such as [[proc.peak-flow]] say more.',
    ],
    danger: 'If the wheeze fades while the patient is tiring, less air is moving: a "silent chest" is a sign of a life-threatening attack.',
    links: ['cond.asthma', 'find.wheeze'],
    sites: chest([L('vesicular', 0.7), L('wheeze', 1, true)], [L('bronchial', 0.9), L('wheeze', 0.5, true)]),
  },
  {
    id: 'asthma-silent-chest',
    title: 'Life-threatening asthma: the silent chest',
    rate: 30,
    ie: 3,
    pattern: 'Fast breathing with very quiet breath sounds on both sides and no wheeze.',
    teaching: [
      'A wheeze needs airflow. When the airways are so narrow, or the patient so exhausted, that little air moves, the wheeze disappears and the chest goes quiet: [[cond.asthma]].',
      'A quiet chest in a breathless, tiring patient is a danger sign, not an improvement. It goes with a rising carbon dioxide ([[find.hypercapnia]]) and can come just before breathing stops.',
      'The quiet is the same on both sides, which separates it from a one-sided [[cond.pneumothorax]] (itself a complication to think of in severe asthma).',
    ],
    danger: 'A silent chest in asthma is life-threatening: escalate immediately; do not wait for more findings.',
    links: ['cond.asthma', 'cond.hypercapnic-respiratory-failure'],
    sites: chest([L('diminished', 0.6)], [L('bronchial', 0.4)]),
  },
  {
    id: 'pulmonary-edema',
    title: 'Pulmonary edema',
    rate: 26,
    ie: 2,
    pattern: 'Fine late-inspiratory crackles at both bases, reaching up to the middle zones at the back; clear at the top.',
    teaching: [
      'Fluid in and around the air sacs lets small airways close in expiration and snap open late in inspiration: fine [[find.crackles|crackles]] on both sides, lowest first: [[cond.pulmonary-edema]].',
      'As the edema worsens the crackles are heard higher up the chest; a wheeze can join them.',
      'The commonest cause is a failing left heart (for example [[hfref]]); the same sound at both bases is also heard in [[cond.interstitial-lung-disease]], so the history and the other findings decide.',
    ],
    links: ['cond.pulmonary-edema', 'hfref'],
    sites: chest(NORMAL_LUNG, NORMAL_NECK, {
      'a-rl': [L('vesicular', 0.9), L('fine-crackles', 0.8)], 'a-ll': [L('vesicular', 0.9), L('fine-crackles', 0.8)],
      'p-rl': [L('vesicular', 0.9), L('fine-crackles', 1)], 'p-ll': [L('vesicular', 0.9), L('fine-crackles', 1)],
      'p-rm': [L('vesicular', 1), L('fine-crackles', 0.6)], 'p-lm': [L('vesicular', 1), L('fine-crackles', 0.6)],
    }),
  },
  {
    id: 'pleural-effusion-right',
    title: 'Right pleural effusion',
    rate: 20,
    ie: 2,
    pattern: 'Breath sounds much reduced at the right base, front and back; normal above it and on the left.',
    teaching: [
      'Fluid collects at the bottom of the pleural space in an upright patient and lies between the lung and the stethoscope, so the sounds fade at that base: [[cond.pleural-effusion]].',
      'Sounds return above the level of the fluid, unlike a [[cond.pneumothorax]], where the quiet area is usually higher and wider.',
      'Listening alone cannot separate fluid from collapse or a raised [[anat.diaphragm|diaphragm]]: percussion, [[proc.lung-ultrasound]] and [[proc.chest-radiography]] do.',
    ],
    links: ['cond.pleural-effusion', 'proc.thoracentesis'],
    sites: chest(NORMAL_LUNG, NORMAL_NECK, {
      'p-rl': [L('absent', 1)], 'a-rl': [L('diminished', 0.6)], 'p-rm': [L('vesicular', 0.8)],
    }),
  },
  {
    id: 'copd',
    title: 'COPD',
    rate: 20,
    ie: 3.5,
    pattern: 'Quiet breath sounds everywhere with a long expiration, and scattered wheeze and rhonchi.',
    teaching: [
      'Over-inflated lungs and damaged air sacs move less air and pass sound poorly: the whole chest is quiet: [[cond.copd]].',
      'Narrowed, secretion-filled airways add a scattered [[find.wheeze|wheeze]] and low-pitched rhonchi, which can shift after a cough.',
      'Expiration is prolonged. Because the chest is quiet on both sides to begin with, a new one-sided difference matters all the more.',
    ],
    links: ['cond.copd', 'find.wheeze'],
    sites: chest([L('diminished', 1.5)], [L('bronchial', 0.8)], {
      'a-ru': [L('diminished', 1.5), L('wheeze', 0.5)], 'a-lm': [L('diminished', 1.5), L('rhonchi', 0.6)],
      'p-lu': [L('diminished', 1.5), L('rhonchi', 0.5)], 'p-rm': [L('diminished', 1.5), L('wheeze', 0.55)],
      'p-ll': [L('diminished', 1.5), L('wheeze', 0.45)], 'p-rl': [L('diminished', 1.5), L('rhonchi', 0.6)],
    }),
  },
  {
    id: 'upper-airway-obstruction',
    title: 'Upper-airway obstruction',
    rate: 24,
    ie: 1.5,
    pattern: 'A harsh inspiratory stridor, loudest over the neck and fainter the further down the chest you listen.',
    teaching: [
      'A narrowed [[anat.larynx|larynx]] or [[anat.trachea|trachea]] makes one loud, harsh note in inspiration: [[find.stridor|stridor]], the sound of [[cond.upper-airway-obstruction]].',
      'It is loudest at the neck and only carried down to the chest, where a wheeze would be loudest. Listening over the neck is what separates them.',
      'Causes include swelling ([[cond.anaphylaxis]], [[cond.epiglottitis]]), a foreign body and injury from [[cond.smoke-inhalation]].',
    ],
    danger: 'Stridor means the airway is threatened: an emergency. Experienced airway help is called early, and the patient is kept calm in the position they find easiest.',
    links: ['cond.upper-airway-obstruction', 'find.stridor'],
    sites: chest([L('vesicular', 0.8), L('stridor', 0.3)], [L('bronchial', 0.9), L('stridor', 1)], {
      'a-ru': [L('vesicular', 0.8), L('stridor', 0.55)], 'a-lu': [L('vesicular', 0.8), L('stridor', 0.55)],
      'p-ru': [L('vesicular', 0.8), L('stridor', 0.45)], 'p-lu': [L('vesicular', 0.8), L('stridor', 0.45)],
      'a-rl': [L('vesicular', 0.8), L('stridor', 0.15)], 'a-ll': [L('vesicular', 0.8), L('stridor', 0.15)],
      'p-rl': [L('vesicular', 0.8), L('stridor', 0.15)], 'p-ll': [L('vesicular', 0.8), L('stridor', 0.15)],
    }),
  },
  {
    id: 'interstitial-lung-disease',
    title: 'Interstitial lung disease',
    rate: 22,
    ie: 2,
    pattern: 'Fine "Velcro" crackles late in inspiration at both bases, front and back; no crackles higher up.',
    teaching: [
      'Stiff, scarred lung lets small airways close and reopen with every breath: fine, dry, "Velcro-like" [[find.crackles|crackles]] at both bases that do not clear with a cough: [[cond.interstitial-lung-disease]].',
      'They are the same breath after breath and visit after visit, which helps separate them from the crackles of [[cond.pulmonary-edema]], which change with treatment.',
      'Sound alone cannot make the diagnosis: the history, [[proc.spirometry]] and [[proc.chest-ct]] do.',
    ],
    links: ['cond.interstitial-lung-disease', 'find.crackles'],
    sites: chest(NORMAL_LUNG, NORMAL_NECK, {
      'a-rl': [L('vesicular', 0.9), L('fine-crackles', 0.9)], 'a-ll': [L('vesicular', 0.9), L('fine-crackles', 0.9)],
      'p-rl': [L('vesicular', 0.9), L('fine-crackles', 1.2)], 'p-ll': [L('vesicular', 0.9), L('fine-crackles', 1.2)],
    }),
  },
];

export function scenarioById(id: string): LungScenario {
  for (const s of SCENARIOS) if (s.id === id) return s;
  return SCENARIOS[0];
}

/** What is heard at a site, in words: "Bronchial breath sounds + coarse crackles" */
export function findingText(finding: SiteFinding): string {
  return finding.map((l, i) => {
    const name = lungSound(l.sound).name;
    const quiet = i === 0 && l.sound !== 'diminished' && l.sound !== 'absent' && l.intensity < 0.75 ? ' (quieter)' : '';
    const faint = i > 0 && l.intensity < 0.4 ? 'faint ' : '';
    return (i === 0 ? name : faint + name.toLowerCase()) + quiet;
  }).join(' + ');
}

/** The schedule of a site: its breath sound, with the added sounds of the other layers laid over it */
export function siteSchedule(finding: SiteFinding, rate: number, cycles: number, ie?: number): SoundEvent[] {
  let out: SoundEvent[] = [];
  finding.forEach((layer, i) => {
    const events = breathSchedule(layer.sound, rate, cycles, { ie: ie ?? IE_DEFAULT, intensity: layer.intensity, polyphonic: layer.polyphonic, seed: i });
    // an added sound brings its own soft breath noise: over another breath sound only the added part is kept
    out = out.concat(i === 0 ? events : events.filter((e) => e.layer === 'added'));
  });
  return out.sort((a, b) => a.t - b.t);
}

/* ------------------------------------------------------------------------------------------------------------------
 * Quiz
 * ---------------------------------------------------------------------------------------------------------------- */

/** The sounds a quiz can ask for: "diminished" and "absent" are judged against the other side, not by ear alone */
export const QUIZ_SOUNDS: LungSoundId[] = ['vesicular', 'bronchial', 'wheeze', 'rhonchi', 'fine-crackles', 'coarse-crackles', 'stridor', 'pleural-rub'];
export const QUIZ_LENGTH = 10;

export interface QuizItem {
  sound: LungSoundId;
  rate: number;
  polyphonic: boolean;
  /** four names to choose from, exactly one of them `sound` */
  options: LungSoundId[];
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

/** Ten questions: every quiz sound once and two of them again at another breathing rate, in a seeded random order */
export function buildQuiz(seed: number): QuizItem[] {
  const random = rng(seed);
  const rates = [12, 14, 16, 18, 20];
  const picks = QUIZ_SOUNDS.concat(shuffled(QUIZ_SOUNDS, random).slice(0, QUIZ_LENGTH - QUIZ_SOUNDS.length));
  return shuffled(picks, random).map((sound, i) => {
    const others = shuffled(QUIZ_SOUNDS.filter((s) => s !== sound), random).slice(0, 3);
    return {
      sound,
      rate: rates[Math.floor(random() * rates.length)],
      polyphonic: sound === 'wheeze' && i % 2 === 1,
      options: shuffled([sound].concat(others), random),
    };
  });
}

/* ------------------------------------------------------------------------------------------------------------------
 * Playing a schedule (Web Audio)
 * ---------------------------------------------------------------------------------------------------------------- */

const SILENT = 0.0001;
/**
 * A narrow band of white noise keeps only a small part of the noise's energy, so breath noise is brought back up by
 * this factor to sit at a believable level under the tones and pops (which are not filtered).
 */
const NOISE_MAKEUP = 2.5;

/**
 * Build the audio nodes for a schedule, starting at `startAt` on the context's clock, and connect them to `out`.
 * Noise is a looped random buffer through a high-pass and a low-pass filter with a loudness envelope; a tone is an
 * oscillator (gliding, optionally fluttering); a click is a very short decaying burst at its ringing frequency.
 * Returns the sources so the caller can stop them.
 */
export function playSchedule(ctx: AudioContext, out: AudioNode, noise: AudioBuffer, events: SoundEvent[], startAt: number): AudioScheduledSourceNode[] {
  const sources: AudioScheduledSourceNode[] = [];
  for (const e of events) {
    if (e.gain < AUDIBLE || e.duration <= 0) continue;
    const at = startAt + e.t;
    const end = at + e.duration;
    const g = ctx.createGain();
    g.gain.setValueAtTime(SILENT, at);
    const peak = e.kind === 'noise' ? e.gain * NOISE_MAKEUP : e.gain;
    if (e.kind === 'click') {
      // a damped ring: full loudness within half a millisecond, gone a few lengths later
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(e.frequency, at);
      osc.frequency.exponentialRampToValueAtTime(e.frequency * 0.7, at + e.duration * 3);
      g.gain.exponentialRampToValueAtTime(e.gain, at + 0.0005);
      g.gain.exponentialRampToValueAtTime(SILENT, at + e.duration * 3);
      osc.connect(g).connect(out);
      osc.start(at);
      osc.stop(at + e.duration * 3 + 0.01);
      sources.push(osc);
      continue;
    }
    // the envelope: swell peaks past the middle, fade peaks at once, flat holds
    const ramp = Math.min(0.04, e.duration / 3);
    if (e.shape === 'swell') {
      g.gain.linearRampToValueAtTime(peak, at + e.duration * 0.55);
      g.gain.linearRampToValueAtTime(SILENT, end);
    } else if (e.shape === 'fade') {
      g.gain.linearRampToValueAtTime(peak, at + Math.min(0.12, e.duration * 0.2));
      g.gain.linearRampToValueAtTime(SILENT, end);
    } else {
      g.gain.linearRampToValueAtTime(peak, at + ramp);
      g.gain.setValueAtTime(peak, end - ramp);
      g.gain.linearRampToValueAtTime(SILENT, end);
    }
    if (e.kind === 'noise') {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      src.loop = true;
      const band = e.band ?? [e.frequency * 0.6, e.frequency * 1.6];
      const high = ctx.createBiquadFilter();
      high.type = 'highpass';
      high.frequency.value = band[0];
      high.Q.value = 0.7;
      const low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = band[1];
      low.Q.value = 0.7;
      src.connect(high).connect(low).connect(g).connect(out);
      // start somewhere different in the noise each time so breaths do not sound identical
      src.start(at, Math.random() * Math.max(0.1, noise.duration - 0.5));
      src.stop(end + 0.02);
      sources.push(src);
      continue;
    }
    const osc = ctx.createOscillator();
    osc.type = e.wave ?? 'sine';
    osc.frequency.setValueAtTime(e.frequency, at);
    if (e.glideTo && e.glideTo !== e.frequency) osc.frequency.linearRampToValueAtTime(e.glideTo, end);
    let head: AudioNode = osc;
    if (osc.type !== 'sine') {
      // take the edge off a harsh wave, keeping enough overtones for small speakers
      const soften = ctx.createBiquadFilter();
      soften.type = 'lowpass';
      soften.frequency.value = Math.min(5000, e.frequency * 5);
      head = osc.connect(soften);
    }
    if (e.flutter) {
      // the loudness rattles between about 30% and 100%
      const rattle = ctx.createGain();
      rattle.gain.value = 0.65;
      const lfo = ctx.createOscillator();
      lfo.type = 'square';
      lfo.frequency.value = e.flutter;
      const depth = ctx.createGain();
      depth.gain.value = 0.35;
      lfo.connect(depth).connect(rattle.gain);
      lfo.start(at);
      lfo.stop(end + 0.02);
      sources.push(lfo);
      head = head.connect(rattle);
    }
    head.connect(g).connect(out);
    osc.start(at);
    osc.stop(end + 0.02);
    sources.push(osc);
  }
  return sources;
}

type AudioCtor = typeof AudioContext;
function audioCtor(): AudioCtor | null {
  if (typeof window === 'undefined') return null;
  return window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext ?? null;
}

/** Whether this browser can make sound at all (the trainer still works through its diagrams when it cannot) */
export const audioAvailable = (): boolean => audioCtor() !== null;

/** how long before a block of breaths ends the next block is handed to the audio clock, s */
const AHEAD = 0.6;

/**
 * The trainer's loudspeaker: one sound at a time, repeated until stopped. The audio context is only created or
 * resumed inside `start`, which must be called from a tap, click or key press; nothing ever plays by itself.
 */
class LungAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private bus: GainNode | null = null;
  private sources: AudioScheduledSourceNode[] = [];
  private timer = 0;
  private volume = 0.8;
  private blockStart = 0;
  private blockLength = 0;

  private enable(): boolean {
    try {
      if (!this.ctx) {
        const AC = audioCtor();
        if (!AC) return false;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume;
        // a gentle limiter so overlapping sounds never clip
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.ratio.value = 6;
        this.master.connect(comp).connect(this.ctx.destination);
        const len = this.ctx.sampleRate * 2;
        this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noise.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return true;
    } catch {
      return false;
    }
  }

  /** 0–1 */
  setVolume(v: number) {
    this.volume = clamp(v, 0, 1);
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
  }

  get playing(): boolean {
    return this.bus !== null;
  }

  /** Seconds into the repeating block of breaths now playing, or -1 when silent (for a moving marker on a diagram) */
  position(): number {
    if (!this.ctx || !this.bus || this.blockLength <= 0) return -1;
    const t = this.ctx.currentTime - this.blockStart;
    return t < 0 ? 0 : t % this.blockLength;
  }

  /**
   * Play a block of breaths (`events`, lasting `length` seconds) again and again until `stop`.
   * Call from a user gesture. False when the browser has no usable audio.
   */
  start(events: SoundEvent[], length: number): boolean {
    this.stop();
    if (!this.enable() || !this.ctx || !this.master || !this.noise || length <= 0) return false;
    const ctx = this.ctx;
    const bus = ctx.createGain();
    bus.gain.value = 1;
    bus.connect(this.master);
    this.bus = bus;
    this.blockStart = ctx.currentTime + 0.08;
    this.blockLength = length;
    let next = this.blockStart;
    const queue = () => {
      if (this.bus !== bus || !this.noise) return;
      // (a block's sources have all ended by the time the one after it is queued: only the newest two are kept)
      this.sources = this.sources.slice(-events.length * 3).concat(playSchedule(ctx, bus, this.noise, events, next));
      next += length;
      this.timer = window.setTimeout(queue, Math.max(50, (next - ctx.currentTime - AHEAD) * 1000));
    };
    queue();
    return true;
  }

  /** Silence at once, and let the audio hardware rest */
  stop() {
    if (typeof window !== 'undefined') window.clearTimeout(this.timer);
    const ctx = this.ctx;
    const bus = this.bus;
    this.bus = null;
    if (!ctx || !bus) return;
    try {
      bus.gain.setTargetAtTime(SILENT, ctx.currentTime, 0.01);
    } catch { /* a closed context: nothing is sounding */ }
    const old = this.sources;
    this.sources = [];
    window.setTimeout(() => {
      for (const s of old) {
        try { s.stop(); } catch { /* not started yet, or already ended */ }
      }
      bus.disconnect();
      // nothing else started meanwhile: suspend, as the heart sounds do when they are switched off
      if (!this.bus && ctx.state === 'running') void ctx.suspend();
    }, 80);
  }
}

export const lungAudio = new LungAudio();

/**
 * Glasgow Coma Scale and pupil trainer: scoring logic, synthetic vignettes and a small pupil light-reflex model.
 *
 * Education only. All patients are synthetic. Nothing here is a patient assessment record or a treatment rule.
 *
 * THE SCALE: eye opening 1–4, verbal response 1–5, motor response 1–6, each scored as the BEST response seen.
 * A component that cannot be tested (a tube in the airway, eyes swollen shut, a paralysed patient) is recorded as
 * "not testable" (NT) with the reason, and the trainer then shows NO total: a sum with a missing part misleads.
 * (Some services still write "1" with a suffix such as "T" for an intubated patient; local practice varies.)
 *
 * THE PUPIL MODEL (a simplification, not a prediction of any eye):
 *   Each pupil has a resting diameter and one of three reactivities. Light in EITHER eye makes BOTH pupils try to
 *   constrict (the direct and the consensual reflex), each by a fixed fraction of its own resting diameter:
 *   brisk × BRISK_CONSTRICTION, sluggish × SLUGGISH_CONSTRICTION, fixed × 0, never below MIN_PUPIL_MM.
 *   The sensory (afferent) side of the reflex is assumed intact in both eyes.
 */

// ---------------------------------------------------------------------------------------------------------------
// Glasgow Coma Scale
// ---------------------------------------------------------------------------------------------------------------

export type GcsComponent = 'eye' | 'verbal' | 'motor';
export const GCS_COMPONENTS: GcsComponent[] = ['eye', 'verbal', 'motor'];
export const GCS_MAX: Record<GcsComponent, number> = { eye: 4, verbal: 5, motor: 6 };
export const GCS_MIN_COMPONENT = 1;
export const GCS_TOTAL_MIN = 3;
export const GCS_TOTAL_MAX = 15;
export const GCS_LETTER: Record<GcsComponent, string> = { eye: 'E', verbal: 'V', motor: 'M' };
export const GCS_COMPONENT_TITLE: Record<GcsComponent, string> = { eye: 'Eye opening', verbal: 'Verbal response', motor: 'Motor response' };

/** a component score, or "not testable" */
export type GcsValue = number | 'NT';
export const NOT_TESTABLE: GcsValue = 'NT';
export type GcsScore = Record<GcsComponent, GcsValue>;

export interface GcsLevel { score: number; label: string; /** what it looks like at the bedside; older wording where it differs */ detail: string }

export const GCS_LEVELS: Record<GcsComponent, GcsLevel[]> = {
  eye: [
    { score: 4, label: 'Spontaneous', detail: 'Eyes are open before you do anything.' },
    { score: 3, label: 'To sound', detail: 'Eyes open when you speak or call out.' },
    { score: 2, label: 'To pressure', detail: 'Eyes open only to a pressure stimulus (older wording: "to pain").' },
    { score: 1, label: 'None', detail: 'Eyes stay closed with any stimulus, and nothing is physically holding them shut.' },
  ],
  verbal: [
    { score: 5, label: 'Oriented', detail: 'Gives name, place and date correctly.' },
    { score: 4, label: 'Confused', detail: 'Talks in sentences but gets name, place or date wrong.' },
    { score: 3, label: 'Words', detail: 'Single understandable words, no sentences (older wording: "inappropriate words").' },
    { score: 2, label: 'Sounds', detail: 'Moans or groans only, no words (older wording: "incomprehensible sounds").' },
    { score: 1, label: 'None', detail: 'No sound with any stimulus, and nothing is physically preventing speech.' },
  ],
  motor: [
    { score: 6, label: 'Obeys commands', detail: 'Does a two-part action on request, such as grip and release.' },
    { score: 5, label: 'Localizing', detail: 'Brings a hand above the collarbone toward a stimulus on the head or neck.' },
    { score: 4, label: 'Normal flexion', detail: 'Bends the arm quickly at the elbow, away from the body (older wording: "withdrawal").' },
    { score: 3, label: 'Abnormal flexion', detail: 'Bends the arm slowly across the chest, wrist flexed, thumb clenched (older wording: "decorticate").' },
    { score: 2, label: 'Extension', detail: 'Straightens the arm at the elbow, often turned inward (older wording: "decerebrate").' },
    { score: 1, label: 'None', detail: 'No arm or leg movement with any stimulus, and nothing is physically preventing it.' },
  ],
};

export const NT_LABEL = 'Not testable';
export const NT_DETAIL = 'Something other than the brain prevents the response; record the reason instead of a number.';

export function isValidGcsValue(component: GcsComponent, value: unknown): value is GcsValue {
  if (value === 'NT') return true;
  return typeof value === 'number' && Math.floor(value) === value && value >= GCS_MIN_COMPONENT && value <= GCS_MAX[component];
}

export function gcsLabel(component: GcsComponent, value: GcsValue): string {
  if (value === 'NT') return NT_LABEL;
  const level = GCS_LEVELS[component].filter((l) => l.score === value)[0];
  return level ? level.label : 'Unknown';
}

/** The sum, or null when any component is not testable (or invalid): no total is shown for an incomplete scale. */
export function gcsTotal(score: GcsScore): number | null {
  let sum = 0;
  for (let i = 0; i < GCS_COMPONENTS.length; i++) {
    const c = GCS_COMPONENTS[i];
    const v = score[c];
    if (v === 'NT' || !isValidGcsValue(c, v)) return null;
    sum += v;
  }
  return sum;
}

/** "E3 V4 M5 = 12", or "E3 V NT M5, no total" */
export function formatGcs(score: GcsScore): string {
  const parts = GCS_COMPONENTS.map((c) => (score[c] === 'NT' ? `${GCS_LETTER[c]} NT` : `${GCS_LETTER[c]}${score[c]}`)).join(' ');
  const total = gcsTotal(score);
  return total === null ? `${parts}, no total` : `${parts} = ${total}`;
}

/** The motor score is the BEST response of any limb; a worse side is recorded separately as a focal sign. */
export function bestResponse(responses: number[]): number | null {
  if (!responses.length) return null;
  return responses.reduce((best, r) => (r > best ? r : best), responses[0]);
}

/**
 * Bands commonly taught for describing the severity of a HEAD INJURY by the total score. They describe; they do not
 * decide. No band is an order to do anything, and the trend and the three parts matter more than the sum.
 */
export type SeverityBand = 'mild' | 'moderate' | 'severe';
export const HEAD_INJURY_BANDS: { band: SeverityBand; min: number; max: number; label: string }[] = [
  { band: 'mild', min: 13, max: 15, label: 'Commonly described as a mild head injury (13–15)' },
  { band: 'moderate', min: 9, max: 12, label: 'Commonly described as a moderate head injury (9–12)' },
  { band: 'severe', min: 3, max: 8, label: 'Commonly described as a severe head injury (3–8)' },
];

export function headInjuryBand(total: number | null): SeverityBand | null {
  if (total === null || total < GCS_TOTAL_MIN || total > GCS_TOTAL_MAX) return null;
  for (let i = 0; i < HEAD_INJURY_BANDS.length; i++) {
    if (total >= HEAD_INJURY_BANDS[i].min && total <= HEAD_INJURY_BANDS[i].max) return HEAD_INJURY_BANDS[i].band;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------------
// Scoring traps
// ---------------------------------------------------------------------------------------------------------------

export type TrapId = 'intubated' | 'aphasia' | 'best-side' | 'eyes-swollen' | 'flexion-types' | 'confused-fluent' | 'sedation' | 'total-hides-parts';

/** linked text */
export const TRAPS: Record<TrapId, { title: string; text: string }> = {
  intubated: {
    title: 'Tube in the airway',
    text: 'A breathing tube prevents speech, so the verbal response cannot be tested. Record it as not testable with the reason and report the eye and motor parts; do not score it "1" as if the patient had been asked and stayed silent. Some services write the verbal part with a suffix such as "T"; follow the local convention.',
  },
  aphasia: {
    title: 'Aphasia',
    text: 'A language disorder ([[find.aphasia]]) lowers the verbal score in a patient who is fully awake. Score what you observe, and record the reason, because the number alone would suggest a drowsier patient than the one in front of you.',
  },
  'best-side': {
    title: 'Best side, not worst side',
    text: 'The motor score is the best response of any limb, because the scale measures the level of consciousness. A weaker or posturing side is a focal sign ([[find.hemiparesis]], [[find.abnormal-posturing]]): record it separately so it is not lost.',
  },
  'eyes-swollen': {
    title: 'Eyes held shut',
    text: 'Swelling or a dressing that holds the eyelids closed makes eye opening not testable. That is different from eyes that could open and do not (score 1).',
  },
  'flexion-types': {
    title: 'Normal versus abnormal flexion',
    text: 'Normal flexion is quick, varied and moves the arm away from the body. Abnormal flexion is slow and stereotyped: forearm across the chest, wrist flexed, thumb clenched, legs often straightening ([[find.abnormal-posturing]]). When unsure, the convention is to give the higher score.',
  },
  'confused-fluent': {
    title: 'Fluent but wrong',
    text: 'A patient who chats in full sentences can still score 4 for verbal response. Ask name, place and date every time; fluent speech with a wrong answer is "confused" ([[find.delirium]] is one cause).',
  },
  sedation: {
    title: 'Sedatives and paralysing drugs',
    text: 'Sedatives, alcohol and paralysing drugs lower the responses without telling you about the brain. A paralysed patient\'s motor response is not testable. Record what was given alongside the score; a low score under such drugs says little about outcome.',
  },
  'total-hides-parts': {
    title: 'The total hides the parts',
    text: 'Different patients share the same total. Hand over the three parts ("E2 V2 M4") and the trend, not just the sum; the motor part carries the most information about a deeply unresponsive patient ([[find.coma]]).',
  },
};
export const TRAP_IDS = Object.keys(TRAPS) as TrapId[];

// ---------------------------------------------------------------------------------------------------------------
// Pupils
// ---------------------------------------------------------------------------------------------------------------

export type Reactivity = 'brisk' | 'sluggish' | 'fixed';
export type Side = 'right' | 'left';
export const SIDES: Side[] = ['right', 'left'];
export type Light = 'off' | Side;

export interface PupilEye { /** resting diameter in room light, mm */ restMm: number; reactivity: Reactivity }
export type PupilPair = Record<Side, PupilEye>;

/** the smallest and largest diameters the model draws, mm */
export const MIN_PUPIL_MM = 1;
export const MAX_PUPIL_MM = 9;
/** a resting pupil in ordinary room light is commonly taught as about 2–5 mm */
export const NORMAL_REST_MIN_MM = 2;
export const NORMAL_REST_MAX_MM = 5;
/** the model calls a pupil "pinpoint" below this diameter */
export const PINPOINT_BELOW_MM = 2;
/** the model calls a pupil "dilated" at or above this diameter */
export const DILATED_FROM_MM = 6;
/** a difference in resting size of at least this much is called unequal; a smaller difference is common in healthy people */
export const UNEQUAL_FROM_MM = 1;
/** fraction of the resting diameter a pupil loses when light is shone in either eye */
export const BRISK_CONSTRICTION = 0.4;
export const SLUGGISH_CONSTRICTION = 0.2;
/** how long the drawn pupil takes to change size, ms (for the animation only) */
export const BRISK_MS = 250;
export const SLUGGISH_MS = 1600;
/** a change smaller than this is treated as not visible to the naked eye, mm */
export const VISIBLE_CHANGE_MM = 0.3;

const round1 = (v: number) => Math.round(v * 10) / 10;
const clampMm = (v: number) => Math.min(MAX_PUPIL_MM, Math.max(MIN_PUPIL_MM, v));

export function constrictionFraction(reactivity: Reactivity): number {
  return reactivity === 'brisk' ? BRISK_CONSTRICTION : reactivity === 'sluggish' ? SLUGGISH_CONSTRICTION : 0;
}

export function responseMs(reactivity: Reactivity): number {
  return reactivity === 'sluggish' ? SLUGGISH_MS : BRISK_MS;
}

/** Diameter of one pupil, mm, with the light off or shone in either eye. */
export function pupilDiameter(eye: PupilEye, light: Light): number {
  const rest = clampMm(eye.restMm);
  if (light === 'off') return round1(rest);
  return round1(clampMm(rest * (1 - constrictionFraction(eye.reactivity))));
}

export interface PupilView { mm: number; /** change from rest, mm (0 or negative) */ changeMm: number; visiblyConstricts: boolean }

export function pupilResponse(pair: PupilPair, light: Light): Record<Side, PupilView> {
  const view = (eye: PupilEye): PupilView => {
    const rest = pupilDiameter(eye, 'off');
    const mm = pupilDiameter(eye, light);
    const changeMm = round1(mm - rest);
    return { mm, changeMm, visiblyConstricts: rest - mm >= VISIBLE_CHANGE_MM };
  };
  return { right: view(pair.right), left: view(pair.left) };
}

export function sizeDifferenceMm(pair: PupilPair): number {
  return round1(Math.abs(clampMm(pair.right.restMm) - clampMm(pair.left.restMm)));
}

export function pupilsEqual(pair: PupilPair): boolean {
  return sizeDifferenceMm(pair) < UNEQUAL_FROM_MM;
}

export type PupilPatternId = 'normal' | 'unilateral-fixed-dilated' | 'pinpoint' | 'sluggish' | 'bilateral-fixed-dilated' | 'other';

const fixedDilated = (eye: PupilEye) => eye.reactivity === 'fixed' && eye.restMm >= DILATED_FROM_MM;

/** Name the pattern the model draws. Anything outside the taught patterns is "other". */
export function classifyPupils(pair: PupilPair): PupilPatternId {
  const r = pair.right, l = pair.left;
  if (fixedDilated(r) && fixedDilated(l)) return 'bilateral-fixed-dilated';
  if (fixedDilated(r) !== fixedDilated(l)) return 'unilateral-fixed-dilated';
  if (r.restMm < PINPOINT_BELOW_MM && l.restMm < PINPOINT_BELOW_MM) return 'pinpoint';
  const normalSize = (e: PupilEye) => e.restMm >= NORMAL_REST_MIN_MM && e.restMm <= NORMAL_REST_MAX_MM;
  if (!pupilsEqual(pair) || !normalSize(r) || !normalSize(l)) return 'other';
  if (r.reactivity === 'sluggish' && l.reactivity === 'sluggish') return 'sluggish';
  if (r.reactivity === 'brisk' && l.reactivity === 'brisk') return 'normal';
  return 'other';
}

/** The patterns the learner chooses between, in display order. */
export const PUPIL_CHOICES: PupilPatternId[] = ['normal', 'sluggish', 'pinpoint', 'unilateral-fixed-dilated', 'bilateral-fixed-dilated'];

/** linked text; "can" and "may" throughout: a pupil pattern never makes a diagnosis alone */
export const PUPIL_PATTERNS: Record<PupilPatternId, { label: string; describe: string; meaning: string[] }> = {
  normal: {
    label: 'Equal and reactive',
    describe: 'Both pupils are the same size, in the usual range, and both constrict briskly whichever eye the light is in.',
    meaning: [
      'This is the expected finding, often charted as "equal and reactive to light".',
      'Normal pupils do not rule out a serious brain problem; many causes of [[find.altered-mental-status]] leave the pupils alone.',
    ],
  },
  sluggish: {
    label: 'Equal but sluggish',
    describe: 'Both pupils are the same size and both constrict, but slowly and only a little.',
    meaning: [
      'A soft, non-specific sign: sedative drugs, low oxygen, low body temperature and earlier eye disease or surgery can all slow the reaction.',
      'In a patient with a brain injury a reaction that is becoming slower can be an early sign of [[cond.raised-intracranial-pressure]]; the trend matters more than one look.',
    ],
  },
  pinpoint: {
    label: 'Pinpoint, both sides',
    describe: 'Both pupils are very small. They usually still react, but the change is too small to see without magnification.',
    meaning: [
      'Opioids are the common cause, usually with slow, shallow breathing and a reduced level of consciousness.',
      'Bleeding or a stroke in the pons (part of the [[anat.brainstem]]), some poisons such as organophosphates, and some glaucoma eye drops can also produce very small pupils.',
    ],
  },
  'unilateral-fixed-dilated': {
    label: 'One pupil fixed and dilated',
    describe: 'One pupil is large and does not constrict whichever eye the light is in; the other is a normal size and reacts.',
    meaning: [
      'In a patient with a reduced level of consciousness this can mean the third cranial nerve ([[anat.cranial-nerves]]) is being compressed as the brain shifts ([[cond.brain-herniation]]); it is treated as an emergency until shown otherwise.',
      'In an alert, well patient other causes are more likely: dilating eye drops, an earlier eye injury or operation, or a third nerve palsy from another cause. See [[find.pupil-abnormalities]].',
    ],
  },
  'bilateral-fixed-dilated': {
    label: 'Both pupils fixed and dilated',
    describe: 'Both pupils are large and neither constricts to light in either eye.',
    meaning: [
      'Can be seen with severe injury to the brain or brainstem, for example after a long period without oxygen.',
      'Drugs with atropine-like effects, dilating eye drops and severe low body temperature can also do this, so it is never read as a sign of outcome on its own.',
    ],
  },
  other: {
    label: 'Another pattern',
    describe: 'The pupils do not fit one of the patterns taught here.',
    meaning: ['Describe each pupil plainly: size in millimeters, shape, and whether it reacts. See [[proc.pupil-assessment]].'],
  },
};

const REACTIVITY_WORD: Record<Reactivity, string> = { brisk: 'constricts briskly', sluggish: 'constricts slowly and only slightly', fixed: 'does not change' };

/** Text alternative for the drawing: what is seen with the light off or in one eye. */
export function describePupils(pair: PupilPair, light: Light): string {
  const view = pupilResponse(pair, light);
  if (light === 'off') {
    return `Light off. Patient's right pupil ${view.right.mm} mm, left pupil ${view.left.mm} mm; ${pupilsEqual(pair) ? 'equal' : 'unequal'}.`;
  }
  const one = (side: Side) => {
    const v = view[side];
    const how = pair[side].reactivity !== 'fixed' && !v.visiblyConstricts ? 'shows no visible change' : REACTIVITY_WORD[pair[side].reactivity];
    return `the ${side} pupil ${how}${v.changeMm !== 0 ? ` to ${v.mm} mm` : ` and stays ${v.mm} mm`}`;
  };
  return `Light in the patient's ${light} eye: ${one('right')}; ${one('left')}.`;
}

export interface PupilDrill { id: string; context: string; pupils: PupilPair; note: string }

const eye = (restMm: number, reactivity: Reactivity): PupilEye => ({ restMm, reactivity });

export const PUPIL_DRILLS: PupilDrill[] = [
  { id: 'pd-normal', context: 'An alert adult being checked after a minor fall.', pupils: { right: eye(3.5, 'brisk'), left: eye(3.5, 'brisk') }, note: 'Both pupils constrict together whichever eye is lit: the lit eye shows the direct reflex, the other the consensual reflex.' },
  { id: 'pd-left-blown', context: 'An adult who became drowsy and then unresponsive an hour after a blow to the left side of the head.', pupils: { right: eye(3, 'brisk'), left: eye(7, 'fixed') }, note: 'The right pupil constricts even when the light is in the left eye, so the left eye still senses light: the fault is on the way out to the left pupil, as in third nerve compression.' },
  { id: 'pd-pinpoint', context: 'An adult found unresponsive, breathing slowly and shallowly.', pupils: { right: eye(1.2, 'brisk'), left: eye(1.2, 'brisk') }, note: 'At this size the model cannot show the reaction: the pupils are already at the smallest diameter it draws.' },
  { id: 'pd-sluggish', context: 'A drowsy adult the day after a head injury; the pupils were brisk at the last check.', pupils: { right: eye(4.5, 'sluggish'), left: eye(4.5, 'sluggish') }, note: 'The change from the last check is the finding to report, more than the single observation.' },
  { id: 'pd-right-blown', context: 'An unresponsive adult with a large bleed in the right side of the brain on the scan.', pupils: { right: eye(7.5, 'fixed'), left: eye(3.5, 'brisk') }, note: 'Light in the right eye still makes the left pupil constrict: only the right pupil cannot respond.' },
  { id: 'pd-both-fixed', context: 'An adult with no response to any stimulus after a prolonged cardiac arrest.', pupils: { right: eye(7, 'fixed'), left: eye(7, 'fixed') }, note: 'Neither pupil moves with the light in either eye. Drugs given during resuscitation and low body temperature are checked before this is given any weight.' },
  { id: 'pd-normal-large', context: 'An anxious, fully alert young adult in a dim room.', pupils: { right: eye(5, 'brisk'), left: eye(4.6, 'brisk') }, note: 'Largish pupils in dim light and a difference of well under a millimeter are both within normal.' },
];

// ---------------------------------------------------------------------------------------------------------------
// Synthetic vignettes
// ---------------------------------------------------------------------------------------------------------------

export interface GcsCase {
  id: string;
  title: string;
  /** one-line setting */
  scene: string;
  /** what is observed, per component */
  observed: Record<GcsComponent, string>;
  correct: GcsScore;
  /** why, per component (linked text) */
  reasoning: Record<GcsComponent, string>;
  traps: TrapId[];
  /** null when the pupils cannot be examined */
  pupils: PupilPair | null;
  pupilNote: string;
  /** how the findings fit together (linked text) */
  together: string;
}

const NORMAL_PUPILS: PupilPair = { right: eye(3.5, 'brisk'), left: eye(3.5, 'brisk') };

export const GCS_CASES: GcsCase[] = [
  {
    id: 'gcs-alert-fall',
    title: 'Tripped on a curb',
    scene: 'A 34-year-old tripped and hit their forehead. They are sitting up when you arrive.',
    observed: {
      eye: 'Eyes are open and follow you as you approach.',
      verbal: 'Gives their name, the street they are on and today\'s date correctly.',
      motor: 'Squeezes and then releases your fingers with each hand when asked.',
    },
    correct: { eye: 4, verbal: 5, motor: 6 },
    reasoning: {
      eye: 'Eyes open before any stimulus: spontaneous, 4.',
      verbal: 'Name, place and date are all right: oriented, 5.',
      motor: 'A two-part action on request: obeys commands, 6.',
    },
    traps: ['total-hides-parts'],
    pupils: NORMAL_PUPILS,
    pupilNote: 'Equal and briskly reactive.',
    together: 'A full score and normal pupils are a baseline, not a discharge decision: the value of the [[proc.glasgow-coma-scale]] is in repeating it and spotting a fall. See [[cond.concussion]].',
  },
  {
    id: 'gcs-confused-infection',
    title: 'Not herself today',
    scene: 'An 81-year-old with a fever. Her daughter says she has been "muddled since this morning".',
    observed: {
      eye: 'Eyes are open and she watches the people in the room.',
      verbal: 'Talks in full sentences, knows her name, but says it is 1987 and that she is at her sister\'s house.',
      motor: 'Lifts both arms and then lowers them when asked.',
    },
    correct: { eye: 4, verbal: 4, motor: 6 },
    reasoning: {
      eye: 'Open without a stimulus: spontaneous, 4.',
      verbal: 'Sentences, but the place and the date are wrong: confused, 4. Fluent speech does not make it 5.',
      motor: 'Does what is asked: obeys commands, 6.',
    },
    traps: ['confused-fluent', 'total-hides-parts'],
    pupils: NORMAL_PUPILS,
    pupilNote: 'Equal and briskly reactive.',
    together: 'A total of 14 with normal pupils fits a widespread disturbance of brain function such as [[find.delirium]] rather than a focal lesion. The scale was not designed to detect delirium, and a patient can score 15 and still have it.',
  },
  {
    id: 'gcs-opioid',
    title: 'Found on the bathroom floor',
    scene: 'A 29-year-old found unresponsive, breathing slowly and shallowly.',
    observed: {
      eye: 'Eyes stay closed when you call their name; they open briefly when you press on the fingertip.',
      verbal: 'Groans with the stimulus. No words.',
      motor: 'With fingertip pressure the arm bends quickly at the elbow and pulls away. With pressure on the shoulder muscle the hands do not come up toward it.',
    },
    correct: { eye: 2, verbal: 2, motor: 4 },
    reasoning: {
      eye: 'No opening to voice, opening to pressure: 2.',
      verbal: 'Sounds without words: 2.',
      motor: 'A quick bend of the elbow away from the stimulus, without reaching for a stimulus on the neck: normal flexion, 4, not localizing.',
    },
    traps: ['flexion-types', 'sedation', 'total-hides-parts'],
    pupils: { right: eye(1.2, 'brisk'), left: eye(1.2, 'brisk') },
    pupilNote: 'Both pinpoint; no reaction visible to the naked eye.',
    together: 'A low score, equal pinpoint pupils and slow breathing together point toward an opioid effect, a drug cause rather than a structural one, but they do not prove it. Breathing comes before the score. See [[find.pupil-abnormalities]].',
  },
  {
    id: 'gcs-intubated',
    title: 'Ventilated after a crash',
    scene: 'A 45-year-old in intensive care with a head injury. A breathing tube is in place and the sedation has been off for some hours.',
    observed: {
      eye: 'Eyes are closed and open when the nurse says the patient\'s name.',
      verbal: 'The breathing tube passes between the vocal cords. No sound is possible.',
      motor: 'Does not follow requests. With pressure on the shoulder muscle the left hand comes up above the collarbone and pushes at your hand.',
    },
    correct: { eye: 3, verbal: 'NT', motor: 5 },
    reasoning: {
      eye: 'Opens to a spoken name: to sound, 3.',
      verbal: 'The tube, not the brain, prevents speech: not testable. Record "NT (intubated)".',
      motor: 'A hand brought above the collarbone to the stimulus: localizing, 5.',
    },
    traps: ['intubated', 'sedation'],
    pupils: NORMAL_PUPILS,
    pupilNote: 'Equal and briskly reactive.',
    together: 'With one part not testable there is no total to compare: follow the eye and motor parts and the pupils over time. A drop in the motor part or a change in a pupil would raise concern about [[cond.raised-intracranial-pressure]] in [[cond.traumatic-brain-injury]].',
  },
  {
    id: 'gcs-aphasia-stroke',
    title: 'Words will not come',
    scene: 'A 68-year-old whose speech and right arm stopped working 40 minutes ago.',
    observed: {
      eye: 'Eyes are open and look at you when you speak.',
      verbal: 'Tries hard to answer. Produces single words such as "yes" and "chair" that do not answer the questions. No sentences.',
      motor: 'The right arm lies still. With the left hand the patient holds up two fingers and then makes a fist when asked.',
    },
    correct: { eye: 4, verbal: 3, motor: 6 },
    reasoning: {
      eye: 'Open without a stimulus: spontaneous, 4.',
      verbal: 'Understandable single words, no sentences: words, 3. The cause is a language disorder, not drowsiness, so write that next to the score.',
      motor: 'The best limb, the left arm, obeys commands: 6. The right arm weakness is a focal sign recorded separately.',
    },
    traps: ['aphasia', 'best-side', 'total-hides-parts'],
    pupils: NORMAL_PUPILS,
    pupilNote: 'Equal and briskly reactive.',
    together: 'A total of 13 here describes a fully awake patient with [[find.aphasia]] and right-sided [[find.hemiparesis]]. The scale measures consciousness, not stroke severity; that is what [[proc.stroke-scales]] are for. See [[cond.ischemic-stroke]].',
  },
  {
    id: 'gcs-herniation',
    title: 'Talked, then stopped',
    scene: 'A 52-year-old struck on the left temple. Spoke at the scene, then became unresponsive in the ambulance.',
    observed: {
      eye: 'Eyes stay closed to voice and to firm pressure. The eyelids are not swollen.',
      verbal: 'No sound with any stimulus. No tube or mask is in the way.',
      motor: 'With pressure, the right arm straightens and turns inward. The left arm bends slowly across the chest with the wrist flexed and the thumb clenched.',
    },
    correct: { eye: 1, verbal: 1, motor: 3 },
    reasoning: {
      eye: 'No opening to any stimulus, nothing holding the eyes shut: none, 1.',
      verbal: 'No sound, nothing preventing it: none, 1.',
      motor: 'Score the better limb: the left arm shows abnormal flexion, 3. The right arm\'s extension (2) is recorded as a difference between the sides.',
    },
    traps: ['best-side', 'flexion-types'],
    pupils: { right: eye(3, 'brisk'), left: eye(7, 'fixed') },
    pupilNote: 'Left pupil large and fixed; right pupil normal and reactive.',
    together: 'A falling score, [[find.abnormal-posturing]] and one fixed, dilated pupil together are the classic picture of [[cond.brain-herniation]], here after a lucid interval that suggests an [[cond.epidural-hematoma]]. This is a time-critical emergency.',
  },
  {
    id: 'gcs-post-arrest',
    title: 'Pulse is back',
    scene: 'A 61-year-old twenty minutes after the return of a pulse following a cardiac arrest. No sedative or paralysing drug has been given.',
    observed: {
      eye: 'Eyes stay closed to voice and to pressure. The eyelids are not swollen.',
      verbal: 'No sound. An airway device sits above the vocal cords; no attempt to make sound is seen with any stimulus.',
      motor: 'No movement of any limb with pressure on the fingertips, the shoulder muscle or the rim of the eye socket.',
    },
    correct: { eye: 1, verbal: 'NT', motor: 1 },
    reasoning: {
      eye: 'No opening to any stimulus: none, 1.',
      verbal: 'An airway device is in the way, so speech cannot be tested fairly: not testable, with the reason.',
      motor: 'No response at any site and no paralysing drug: none, 1.',
    },
    traps: ['intubated', 'sedation'],
    pupils: { right: eye(7, 'fixed'), left: eye(7, 'fixed') },
    pupilNote: 'Both large and fixed.',
    together: 'Minutes after an arrest, a very low score and fixed pupils describe the present state only. Resuscitation drugs and body temperature affect both, and neither finding predicts outcome this early. See [[find.coma]].',
  },
  {
    id: 'gcs-eyes-swollen',
    title: 'Both eyes swollen shut',
    scene: 'A 40-year-old after an assault, with heavy bruising and swelling around both eyes.',
    observed: {
      eye: 'Both eyelids are swollen tightly closed. The patient says "I can\'t open them".',
      verbal: 'Gives name, the name of the hospital and the date correctly.',
      motor: 'Wiggles the toes and then stops, and grips and releases with both hands, when asked.',
    },
    correct: { eye: 'NT', verbal: 5, motor: 6 },
    reasoning: {
      eye: 'Swelling, not the brain, keeps the eyes closed: not testable. Record "NT (swelling)".',
      verbal: 'Name, place and date right: oriented, 5.',
      motor: 'Does what is asked: obeys commands, 6.',
    },
    traps: ['eyes-swollen'],
    pupils: null,
    pupilNote: 'The pupils cannot be examined until the eyelids can be opened safely; say so rather than leaving the chart blank.',
    together: 'Scoring the eyes "1" would turn a fully conscious patient into a total of 12. Recording not testable keeps the picture honest: verbal and motor parts are both at their maximum.',
  },
  {
    id: 'gcs-postictal',
    title: 'After the shaking stopped',
    scene: 'A 23-year-old five minutes after a generalized seizure ended. Blood glucose is in the normal range.',
    observed: {
      eye: 'Eyes are closed and open when you say their name loudly.',
      verbal: 'Says "no" and "stop" and "tired". No sentences, and no answer to questions.',
      motor: 'Does not follow requests. Reaches up and pushes your hand off the shoulder muscle when you press on it.',
    },
    correct: { eye: 3, verbal: 3, motor: 5 },
    reasoning: {
      eye: 'Opens to a loud voice: to sound, 3.',
      verbal: 'Understandable single words, no sentences: words, 3.',
      motor: 'A hand brought above the collarbone to remove the stimulus: localizing, 5.',
    },
    traps: ['total-hides-parts'],
    pupils: NORMAL_PUPILS,
    pupilNote: 'Equal and briskly reactive.',
    together: 'After a [[cond.seizure]] the score is expected to climb over minutes to hours. A score that stays low or falls, or a new difference between the pupils, does not fit simple recovery and prompts a search for another cause.',
  },
  {
    id: 'gcs-bleed-posturing',
    title: 'Sudden headache, then collapse',
    scene: 'A 57-year-old with high blood pressure who complained of a sudden headache and collapsed.',
    observed: {
      eye: 'Eyes stay closed to voice and open briefly with pressure on the fingertip.',
      verbal: 'Moans with the stimulus. No words.',
      motor: 'With pressure, both arms bend slowly, forearms drawn across the chest, wrists flexed and thumbs clenched, while the legs straighten.',
    },
    correct: { eye: 2, verbal: 2, motor: 3 },
    reasoning: {
      eye: 'Opens only to pressure: 2.',
      verbal: 'Sounds without words: 2.',
      motor: 'Slow, stereotyped bending across the chest with the legs straightening: abnormal flexion, 3, not normal flexion.',
    },
    traps: ['flexion-types', 'total-hides-parts'],
    pupils: { right: eye(4.5, 'sluggish'), left: eye(4.5, 'sluggish') },
    pupilNote: 'Equal; both react slowly and only slightly.',
    together: 'Abnormal flexion with slowly reacting pupils after a sudden collapse suggests a structural problem such as [[cond.intracerebral-hemorrhage]] with rising pressure in the skull ([[phys.intracranial-pressure]]). The same total with brisk localizing would be a different patient.',
  },
  {
    id: 'gcs-brainstem-bleed',
    title: 'Small pupils, but not a drug',
    scene: 'A 63-year-old who collapsed at work. Breathing is irregular. Colleagues say there was no drug use, and no sedative has been given.',
    observed: {
      eye: 'Eyes stay closed to voice and to firm pressure. The eyelids are not swollen.',
      verbal: 'No sound with any stimulus. Nothing is in the mouth or airway.',
      motor: 'With pressure, both arms straighten at the elbows and turn inward, and the legs straighten. No bending of either arm is seen.',
    },
    correct: { eye: 1, verbal: 1, motor: 2 },
    reasoning: {
      eye: 'No opening to any stimulus, nothing holding the eyes shut: none, 1.',
      verbal: 'No sound, nothing preventing it: none, 1.',
      motor: 'Both arms straighten and neither bends: extension, 2. A response is present, so it is not 1.',
    },
    traps: ['total-hides-parts', 'sedation'],
    pupils: { right: eye(1.2, 'brisk'), left: eye(1.2, 'brisk') },
    pupilNote: 'Both pinpoint; no reaction visible to the naked eye.',
    together: 'Pinpoint pupils are not always opioids. With extension ([[find.abnormal-posturing]]) and irregular breathing they can point to bleeding in the pons, part of the [[anat.brainstem]]. The pupils look the same as in the opioid patient; the motor response and the history tell them apart.',
  },
];

// ---------------------------------------------------------------------------------------------------------------
// Grading and the running tally
// ---------------------------------------------------------------------------------------------------------------

export type GcsAnswer = Record<GcsComponent, GcsValue | null>;
export const EMPTY_ANSWER: GcsAnswer = { eye: null, verbal: null, motor: null };

export function answerComplete(answer: GcsAnswer): answer is GcsScore {
  return GCS_COMPONENTS.every((c) => answer[c] !== null && isValidGcsValue(c, answer[c]));
}

export interface GcsGrade {
  perComponent: Record<GcsComponent, boolean>;
  correctCount: number;
  allCorrect: boolean;
  /** learner's value minus the correct value; null when either is not testable */
  difference: Record<GcsComponent, number | null>;
  learnerTotal: number | null;
  correctTotal: number | null;
}

export function gradeGcs(correct: GcsScore, answer: GcsScore): GcsGrade {
  const perComponent = { eye: false, verbal: false, motor: false };
  const difference: Record<GcsComponent, number | null> = { eye: null, verbal: null, motor: null };
  let correctCount = 0;
  GCS_COMPONENTS.forEach((c) => {
    const a = answer[c], k = correct[c];
    perComponent[c] = a === k;
    if (perComponent[c]) correctCount += 1;
    difference[c] = typeof a === 'number' && typeof k === 'number' ? a - k : null;
  });
  return { perComponent, correctCount, allCorrect: correctCount === GCS_COMPONENTS.length, difference, learnerTotal: gcsTotal(answer), correctTotal: gcsTotal(correct) };
}

/** One sentence on a wrong component, pointing at the kind of slip. */
export function componentFeedback(component: GcsComponent, correct: GcsValue, answer: GcsValue): string {
  const title = GCS_COMPONENT_TITLE[component];
  if (answer === correct) return `${title}: correct, ${gcsLabel(component, correct)}${correct === 'NT' ? '' : ` (${correct})`}.`;
  if (correct === 'NT') return `${title}: this could not be tested, so a number would describe the obstacle rather than the patient.`;
  if (answer === 'NT') return `${title}: nothing prevented this response from being tested, so it gets a number: ${gcsLabel(component, correct)} (${correct}).`;
  const direction = answer > correct ? 'too high' : 'too low';
  return `${title}: you chose ${gcsLabel(component, answer)} (${answer}), which is ${direction}. The response described is ${gcsLabel(component, correct)} (${correct}).`;
}

export interface Tally { gcsAttempts: number; gcsAllCorrect: number; componentsCorrect: number; pupilAttempts: number; pupilCorrect: number }
export const EMPTY_TALLY: Tally = { gcsAttempts: 0, gcsAllCorrect: 0, componentsCorrect: 0, pupilAttempts: 0, pupilCorrect: 0 };
export const STORAGE_KEY = 'cardiosim.nervous.gcsPupil';

export function recordGcs(tally: Tally, grade: GcsGrade): Tally {
  return { ...tally, gcsAttempts: tally.gcsAttempts + 1, gcsAllCorrect: tally.gcsAllCorrect + (grade.allCorrect ? 1 : 0), componentsCorrect: tally.componentsCorrect + grade.correctCount };
}

export function recordPupil(tally: Tally, correct: boolean): Tally {
  return { ...tally, pupilAttempts: tally.pupilAttempts + 1, pupilCorrect: tally.pupilCorrect + (correct ? 1 : 0) };
}

/** Read a stored tally defensively: anything malformed or inconsistent gives an empty tally. */
export function parseTally(raw: string | null | undefined): Tally {
  if (!raw) return { ...EMPTY_TALLY };
  try {
    const p = JSON.parse(raw) as Partial<Tally> | null;
    if (!p || typeof p !== 'object') return { ...EMPTY_TALLY };
    const keys = Object.keys(EMPTY_TALLY) as (keyof Tally)[];
    const out: Tally = { ...EMPTY_TALLY };
    for (let i = 0; i < keys.length; i++) {
      const v = p[keys[i]];
      if (typeof v !== 'number' || !isFinite(v) || v < 0 || Math.floor(v) !== v) return { ...EMPTY_TALLY };
      out[keys[i]] = v;
    }
    if (out.gcsAllCorrect > out.gcsAttempts || out.componentsCorrect > out.gcsAttempts * GCS_COMPONENTS.length || out.pupilCorrect > out.pupilAttempts) return { ...EMPTY_TALLY };
    return out;
  } catch {
    return { ...EMPTY_TALLY };
  }
}

export function tallySummary(tally: Tally): string {
  const gcs = tally.gcsAttempts ? `${tally.gcsAllCorrect} of ${tally.gcsAttempts} patients fully correct (${tally.componentsCorrect} of ${tally.gcsAttempts * GCS_COMPONENTS.length} parts)` : 'no patients scored yet';
  const pupils = tally.pupilAttempts ? `${tally.pupilCorrect} of ${tally.pupilAttempts} pupil patterns named correctly` : 'no pupil patterns named yet';
  return `Coma scale: ${gcs}. Pupils: ${pupils}.`;
}

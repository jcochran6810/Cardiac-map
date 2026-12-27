/**
 * Dermatome and reflex lab: the mapping tables and a small rule-based lesion model.
 *
 * Education only. Real dermatome maps differ between people and between published sources, neighbouring dermatomes
 * overlap, and most muscles and reflexes are supplied by more than one root. The tables below follow the commonly
 * taught "key sensory point / key muscle" scheme and the usual bedside reflex root levels.
 *
 * THE LESION MODEL (rules, not a prediction for any patient). Segments are spinal CORD segments (C2 to S5), ordered
 * head to tail; "level" is the highest damaged segment.
 *   Complete cord lesion at level L:
 *     sensation: every modality lost at L and below, both sides
 *     key muscles: above L normal; at L weak with lower motor neuron (LMN) signs; below L no movement, upper motor
 *       neuron (UMN) signs
 *     reflexes: arc entirely above L normal; arc passing through L reduced; arc entirely below L brisk
 *     plantar response: upgoing when L is above the arc (S1); mute when L is at S1; normal below
 *     acute phase ("spinal shock"): reflexes below L absent, tone flaccid, plantar mute
 *   Hemisection (Brown-Séquard pattern) at L on one side:
 *     same side: motor and reflex changes as above; vibration and joint position lost at L and below; every modality
 *       lost in the band at L itself
 *     other side: pain and temperature lost from SPINOTHALAMIC_CROSSING_OFFSET segments below L downward
 *   Single nerve root R on one side: sensation reduced (not lost: overlap) in dermatome R, key muscle of R weak (LMN),
 *     any reflex whose arc uses R reduced. No UMN signs.
 *   Length-dependent peripheral neuropathy (three grades): symmetric "stocking then glove" loss, ankle reflex first,
 *     distal weakness only in the severe grade. No UMN signs.
 */

export type RootId =
  | 'C2' | 'C3' | 'C4' | 'C5' | 'C6' | 'C7' | 'C8'
  | 'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6' | 'T7' | 'T8' | 'T9' | 'T10' | 'T11' | 'T12'
  | 'L1' | 'L2' | 'L3' | 'L4' | 'L5'
  | 'S1' | 'S2' | 'S3' | 'S4' | 'S5';

/** Head to tail. C1 is left out: it has no dermatome that can be tested. */
export const ROOTS: RootId[] = [
  'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8',
  'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12',
  'L1', 'L2', 'L3', 'L4', 'L5',
  'S1', 'S2', 'S3', 'S4', 'S5',
];

export const ROOT_INDEX: Record<RootId, number> = ROOTS.reduce((acc, r, i) => { acc[r] = i; return acc; }, {} as Record<RootId, number>);

export type ReflexId = 'biceps' | 'brachioradialis' | 'triceps' | 'knee' | 'ankle';

export interface ReflexInfo {
  id: ReflexId;
  title: string;
  /** roots usually quoted for the arc, head to tail */
  roots: RootId[];
  /** the root most often named as the main one */
  mainRoot: RootId;
  /** how it is tested and what a normal response looks like */
  how: string;
}

export const REFLEXES: ReflexInfo[] = [
  { id: 'biceps', title: 'Biceps reflex', roots: ['C5', 'C6'], mainRoot: 'C5', how: 'Tap the biceps tendon at the front of the elbow (through a thumb placed on it). The elbow flexes.' },
  { id: 'brachioradialis', title: 'Brachioradialis (supinator) reflex', roots: ['C5', 'C6'], mainRoot: 'C6', how: 'Tap the radius a few centimetres above the wrist. The elbow flexes and the forearm turns slightly.' },
  { id: 'triceps', title: 'Triceps reflex', roots: ['C7', 'C8'], mainRoot: 'C7', how: 'Tap the triceps tendon just above the point of the elbow with the arm supported. The elbow extends.' },
  { id: 'knee', title: 'Knee (patellar) reflex', roots: ['L3', 'L4'], mainRoot: 'L4', how: 'Tap the patellar tendon just below the kneecap with the knee bent. The knee extends.' },
  { id: 'ankle', title: 'Ankle (Achilles) reflex', roots: ['S1', 'S2'], mainRoot: 'S1', how: 'Tap the Achilles tendon with the ankle held slightly bent upward. The foot pushes down.' },
];

export const REFLEX_BY_ID: Record<ReflexId, ReflexInfo> = REFLEXES.reduce((acc, r) => { acc[r.id] = r; return acc; }, {} as Record<ReflexId, ReflexInfo>);

/** The plantar response is tested on the sole; the arc is usually given as L5 to S2. The model uses S1 as its level. */
export const PLANTAR_ARC_ROOT: RootId = 'S1';

/** Pain and temperature fibres climb about one to two segments before they cross; the model uses two. */
export const SPINOTHALAMIC_CROSSING_OFFSET = 2;

/** Roots that supply the diaphragm through the phrenic nerve. */
export const PHRENIC_ROOTS: RootId[] = ['C3', 'C4', 'C5'];
/** Cord lesions at or above this segment are the ones classically linked with autonomic dysreflexia and neurogenic shock. */
export const AUTONOMIC_RISK_LEVEL: RootId = 'T6';
/** Sacral segments for bladder, bowel and sexual function. */
export const SACRAL_AUTONOMIC_ROOTS: RootId[] = ['S2', 'S3', 'S4'];

export interface RootInfo {
  id: RootId;
  /** where light touch and pinprick are usually tested for this root */
  dermatome: string;
  /** key muscle action, when the root has one that is routinely tested */
  myotome: { action: string; muscles: string } | null;
  /** a teaching point */
  note?: string;
}

export const ROOT_TABLE: RootInfo[] = [
  { id: 'C2', dermatome: 'Back of the head (scalp behind the ears)', myotome: null, note: 'The face is supplied by the trigeminal nerve (a cranial nerve), not by a spinal root.' },
  { id: 'C3', dermatome: 'Side and front of the neck, down to the hollow above the collarbone', myotome: null, note: 'C3, C4 and C5 supply the diaphragm through the phrenic nerve.' },
  { id: 'C4', dermatome: 'Top of the shoulder (over the joint between collarbone and shoulder blade)', myotome: null, note: 'On the front of the chest the C4 dermatome meets T2: C5 to T1 have gone out to the arm.' },
  { id: 'C5', dermatome: 'Outer side of the upper arm and elbow', myotome: { action: 'Bending the elbow (also lifting the arm out to the side)', muscles: 'biceps, brachialis; deltoid' } },
  { id: 'C6', dermatome: 'Outer forearm and the thumb', myotome: { action: 'Bending the wrist back (wrist extension)', muscles: 'wrist extensors' } },
  { id: 'C7', dermatome: 'Middle finger', myotome: { action: 'Straightening the elbow', muscles: 'triceps' } },
  { id: 'C8', dermatome: 'Little finger and the inner side of the hand and lower forearm', myotome: { action: 'Bending the fingertips (grip)', muscles: 'long finger flexors' } },
  { id: 'T1', dermatome: 'Inner side of the elbow and upper forearm', myotome: { action: 'Spreading the fingers', muscles: 'small muscles of the hand' } },
  { id: 'T2', dermatome: 'Armpit and inner upper arm; a band across the upper chest', myotome: null },
  { id: 'T3', dermatome: 'Band around the chest at the third space between the ribs', myotome: null },
  { id: 'T4', dermatome: 'Band around the chest at the level of the nipples', myotome: null, note: 'A useful landmark: T4 is the nipple line.' },
  { id: 'T5', dermatome: 'Band around the chest just below the nipples', myotome: null },
  { id: 'T6', dermatome: 'Band at the lower end of the breastbone', myotome: null, note: 'Cord lesions at T6 or above can cause autonomic dysreflexia later on.' },
  { id: 'T7', dermatome: 'Band across the upper abdomen', myotome: null },
  { id: 'T8', dermatome: 'Band across the upper abdomen, midway between breastbone and navel', myotome: null },
  { id: 'T9', dermatome: 'Band just above the navel', myotome: null },
  { id: 'T10', dermatome: 'Band around the abdomen at the navel', myotome: null, note: 'A useful landmark: T10 is the navel.' },
  { id: 'T11', dermatome: 'Band just below the navel', myotome: null },
  { id: 'T12', dermatome: 'Band across the lowest abdomen, just above the groin crease', myotome: null },
  { id: 'L1', dermatome: 'Groin crease and the very top of the thigh', myotome: null },
  { id: 'L2', dermatome: 'Front of the upper thigh', myotome: { action: 'Bending the hip', muscles: 'iliopsoas' } },
  { id: 'L3', dermatome: 'Front of the lower thigh and inner side of the knee', myotome: { action: 'Straightening the knee', muscles: 'quadriceps' } },
  { id: 'L4', dermatome: 'Inner side of the lower leg and inner ankle', myotome: { action: 'Pulling the foot up (ankle dorsiflexion)', muscles: 'tibialis anterior' } },
  { id: 'L5', dermatome: 'Outer side of the lower leg, top of the foot and the big toe', myotome: { action: 'Lifting the big toe', muscles: 'extensor hallucis longus' }, note: 'L5 has no reflex that is routinely tested, so an L5 root lesion usually leaves the knee and ankle reflexes normal.' },
  { id: 'S1', dermatome: 'Outer edge of the foot, the heel and the outer calf', myotome: { action: 'Pushing the foot down (standing on tiptoe)', muscles: 'gastrocnemius, soleus' } },
  { id: 'S2', dermatome: 'Back of the thigh and the hollow behind the knee', myotome: null, note: 'S2, S3 and S4 control the bladder, the bowel and sexual function.' },
  { id: 'S3', dermatome: 'Inner buttock, over the sitting bone', myotome: null },
  { id: 'S4', dermatome: 'Skin around the anus (with S5): the "saddle" area', myotome: null, note: 'Numbness here ("saddle anesthesia") is a red flag for cauda equina syndrome.' },
  { id: 'S5', dermatome: 'Skin immediately around the anus (with S4)', myotome: null },
];

export const ROOT_BY_ID: Record<RootId, RootInfo> = ROOT_TABLE.reduce((acc, r) => { acc[r.id] = r; return acc; }, {} as Record<RootId, RootInfo>);

/** Roots with a routinely tested key muscle, head to tail. */
export const KEY_MUSCLE_ROOTS: RootId[] = ROOT_TABLE.filter((r) => r.myotome !== null).map((r) => r.id);
/** Key-muscle roots of the arm; the rest belong to the leg. */
export const ARM_MUSCLE_ROOTS: RootId[] = ['C5', 'C6', 'C7', 'C8', 'T1'];

export const reflexesForRoot = (root: RootId): ReflexInfo[] => REFLEXES.filter((r) => r.roots.indexOf(root) >= 0);

/* ------------------------------------------------------------------ body map geometry (schematic) */

export type MapView = 'front' | 'back';
export type DistalZone = 'foot' | 'lowerLeg' | 'hand' | 'forearm';

/**
 * One rectangle of the schematic HALF body. x is the distance from the midline; the other half is its mirror image.
 * The tool clips the rectangles to a body outline (arms by the sides, palms forward), so only the part inside the
 * outline shows. Later rectangles lie on top of earlier ones.
 */
export interface MapRegion {
  view: MapView;
  root: RootId;
  x: number; y: number; w: number; h: number;
  /** set for regions that the neuropathy pattern can involve */
  zone?: DistalZone;
}

export const MAP_WIDTH = 104;
export const MAP_HEIGHT = 322;
export const MAP_MIDLINE = 52;

/**
 * Landmarks of the drawn body, in the same units (y from the top; x from the midline). The bands are placed so that
 * T4 lies on the nipple line and T10 on the navel, and the arm strips change at the elbow and the wrist.
 */
export const MAP_LANDMARKS = {
  chin: 40, shoulderTop: 50, nippleY: 75.5, nippleX: 14, navelY: 117.5, groin: 135, crotch: 150,
  elbow: 110, wrist: 150, fingertips: 182, knee: 222, ankle: 294, sole: 308,
} as const;

const TRUNK_ROOTS: RootId[] = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
const TRUNK_TOP = 58;
const TRUNK_BAND = 7;
const TRUNK_HALF = 25;
const ARM_INNER = 25;
const ARM_MID = 32;
const ARM_OUTER = 43;

function sharedRegions(view: MapView): MapRegion[] {
  const out: MapRegion[] = [];
  // C4: the "cape" over the top of the shoulders, down to the collarbones
  out.push({ view, root: 'C4', x: 0, y: MAP_LANDMARKS.shoulderTop, w: ARM_OUTER, h: TRUNK_TOP - MAP_LANDMARKS.shoulderTop });
  TRUNK_ROOTS.forEach((root, i) => out.push({ view, root, x: 0, y: TRUNK_TOP + i * TRUNK_BAND, w: TRUNK_HALF, h: TRUNK_BAND }));
  // Arm in the anatomical position (palm forward): the outer strip is the thumb side.
  // Outer strip: C5 from the shoulder to just below the elbow crease, then C6 down the forearm to the thumb.
  out.push({ view, root: 'C5', x: ARM_MID, y: TRUNK_TOP, w: ARM_OUTER - ARM_MID, h: MAP_LANDMARKS.elbow + 2 - TRUNK_TOP });
  out.push({ view, root: 'C6', x: ARM_MID, y: MAP_LANDMARKS.elbow + 2, w: ARM_OUTER - ARM_MID, h: MAP_LANDMARKS.wrist - MAP_LANDMARKS.elbow - 2, zone: 'forearm' });
  // Inner strip: T2 from the armpit, T1 across the inner elbow, C8 down the inner forearm to the little finger.
  out.push({ view, root: 'T2', x: ARM_INNER, y: TRUNK_TOP, w: ARM_MID - ARM_INNER, h: 30 });
  out.push({ view, root: 'T1', x: ARM_INNER, y: 88, w: ARM_MID - ARM_INNER, h: MAP_LANDMARKS.elbow - 88 });
  out.push({ view, root: 'T1', x: ARM_INNER, y: MAP_LANDMARKS.elbow, w: ARM_MID - ARM_INNER, h: 16, zone: 'forearm' });
  out.push({ view, root: 'C8', x: ARM_INNER, y: 126, w: ARM_MID - ARM_INNER, h: MAP_LANDMARKS.wrist - 126, zone: 'forearm' });
  // Hand: little and ring fingers C8, middle finger C7, index finger and thumb C6.
  const hand = MAP_LANDMARKS.fingertips - MAP_LANDMARKS.wrist;
  out.push({ view, root: 'C8', x: ARM_INNER, y: MAP_LANDMARKS.wrist, w: 5.4, h: hand, zone: 'hand' });
  out.push({ view, root: 'C7', x: ARM_INNER + 5.4, y: MAP_LANDMARKS.wrist, w: 3.8, h: hand, zone: 'hand' });
  out.push({ view, root: 'C6', x: ARM_INNER + 9.2, y: MAP_LANDMARKS.wrist, w: ARM_OUTER - ARM_INNER - 9.2, h: hand, zone: 'hand' });
  return out;
}

const LEG_HALF = 25;
const LEG_MID = 12;
const SHIN = MAP_LANDMARKS.ankle - MAP_LANDMARKS.knee - 6;
const FOOT = MAP_LANDMARKS.sole - MAP_LANDMARKS.ankle;

export const MAP_REGIONS: MapRegion[] = sharedRegions('front').concat([
  // front of the neck, below the face (the face itself is the trigeminal nerve, not a spinal root)
  { view: 'front', root: 'C2', x: 0, y: MAP_LANDMARKS.chin, w: 9, h: 5 },
  { view: 'front', root: 'C3', x: 0, y: 45, w: 16, h: 5 },
  { view: 'front', root: 'L1', x: 0, y: MAP_LANDMARKS.groin, w: LEG_HALF, h: 10 },
  { view: 'front', root: 'L2', x: 0, y: 145, w: LEG_HALF, h: 40 },
  { view: 'front', root: 'L3', x: 0, y: 185, w: LEG_HALF, h: MAP_LANDMARKS.knee + 6 - 185 },
  { view: 'front', root: 'L4', x: 0, y: MAP_LANDMARKS.knee + 6, w: LEG_MID, h: SHIN, zone: 'lowerLeg' },
  { view: 'front', root: 'L5', x: LEG_MID, y: MAP_LANDMARKS.knee + 6, w: LEG_HALF - LEG_MID, h: SHIN, zone: 'lowerLeg' },
  // foot from the front: L5 over the top of the foot and the big toe, L4 at the inner ankle, S1 along the outer edge
  { view: 'front', root: 'L5', x: 0, y: MAP_LANDMARKS.ankle, w: 16, h: FOOT, zone: 'foot' },
  { view: 'front', root: 'L4', x: 0, y: MAP_LANDMARKS.ankle, w: 9.5, h: 6, zone: 'foot' },
  { view: 'front', root: 'S1', x: 16, y: MAP_LANDMARKS.ankle, w: LEG_HALF - 16, h: FOOT, zone: 'foot' },
], sharedRegions('back'), [
  { view: 'back', root: 'C2', x: 0, y: 4, w: 14, h: MAP_LANDMARKS.chin - 4 },
  { view: 'back', root: 'C3', x: 0, y: MAP_LANDMARKS.chin, w: 16, h: MAP_LANDMARKS.shoulderTop - MAP_LANDMARKS.chin },
  { view: 'back', root: 'L1', x: 0, y: MAP_LANDMARKS.groin, w: LEG_HALF, h: 5 },
  { view: 'back', root: 'L2', x: 0, y: MAP_LANDMARKS.groin + 5, w: LEG_HALF, h: 5 },
  // back of the thigh down to the hollow of the knee
  { view: 'back', root: 'S2', x: 0, y: 145, w: LEG_HALF, h: MAP_LANDMARKS.knee + 6 - 145 },
  // saddle area, centred just above the crotch: S3 on the inner buttock, S4 and S5 around the anus
  // (the tool also shows these enlarged)
  { view: 'back', root: 'S3', x: 0, y: 138, w: 9.5, h: 22 },
  { view: 'back', root: 'S4', x: 0, y: 141.5, w: 5.5, h: 12 },
  { view: 'back', root: 'S5', x: 0, y: 144.5, w: 2.5, h: 5.5 },
  { view: 'back', root: 'S2', x: 0, y: MAP_LANDMARKS.knee + 6, w: LEG_MID, h: SHIN, zone: 'lowerLeg' },
  { view: 'back', root: 'S1', x: LEG_MID, y: MAP_LANDMARKS.knee + 6, w: LEG_HALF - LEG_MID, h: SHIN, zone: 'lowerLeg' },
  { view: 'back', root: 'S1', x: 0, y: MAP_LANDMARKS.ankle, w: LEG_HALF, h: FOOT, zone: 'foot' },
]);

/** The part of the back view that the tool repeats enlarged, because S3 to S5 are too small to label at body scale. */
export const MAP_SADDLE_INSET = { x: 11.5, y: 135.5, h: 27 } as const;

/**
 * Where each root is named on the map. x is the distance from the midline; `sides` says whether the name is written
 * on both halves or once. A label with a target (tx, ty) sits outside the body and points at that spot.
 * `inset` labels are written in the enlarged saddle view only.
 */
export interface MapLabel {
  view: MapView;
  root: RootId;
  x: number; y: number;
  sides: 'both' | 'once';
  tx?: number; ty?: number;
  inset?: boolean;
}

const armLabels = (view: MapView): MapLabel[] => [
  { view, root: 'C4', x: 18, y: 56.6, sides: 'both' },
  { view, root: 'C5', x: 34.8, y: 90, sides: 'both' },
  { view, root: 'T2', x: 29.1, y: 80, sides: 'both' },
  { view, root: 'T1', x: 29.2, y: 104, sides: 'both' },
  { view, root: 'C6', x: 34.7, y: 134, sides: 'both' },
  { view, root: 'C8', x: 29.3, y: 141, sides: 'both' },
  { view, root: 'C6', x: 47.5, y: 163, sides: 'both', tx: 40.5, ty: 161 },
  { view, root: 'C7', x: 35.5, y: 191.5, sides: 'both', tx: 32.3, ty: 178 },
  { view, root: 'C8', x: 27.6, y: 187.5, sides: 'both', tx: 28.4, ty: 177 },
];

export const MAP_LABELS: MapLabel[] = armLabels('front').concat(
  TRUNK_ROOTS.map((root, i): MapLabel => ({ view: 'front', root, x: 7, y: TRUNK_TOP + i * TRUNK_BAND + 5.3, sides: 'once' })),
  [
    { view: 'front', root: 'C2', x: 0, y: 44.3, sides: 'once' },
    { view: 'front', root: 'C3', x: 0, y: 49.3, sides: 'once' },
    { view: 'front', root: 'L1', x: 12, y: 142, sides: 'both' },
    { view: 'front', root: 'L2', x: 12.5, y: 168, sides: 'both' },
    { view: 'front', root: 'L3', x: 12.5, y: 208, sides: 'both' },
    { view: 'front', root: 'L4', x: 8.9, y: 252, sides: 'both' },
    { view: 'front', root: 'L5', x: 15.6, y: 252, sides: 'both' },
    { view: 'front', root: 'L5', x: 10.5, y: 315, sides: 'both', tx: 11, ty: 304 },
    { view: 'front', root: 'S1', x: 27.5, y: 304.5, sides: 'both', tx: 19, ty: 302 },
  ],
  armLabels('back'),
  TRUNK_ROOTS.map((root, i): MapLabel => ({ view: 'back', root, x: 0, y: TRUNK_TOP + i * TRUNK_BAND + 5.3, sides: 'once' })),
  [
    { view: 'back', root: 'C2', x: 0, y: 25, sides: 'once' },
    { view: 'back', root: 'C3', x: 0, y: 47, sides: 'once' },
    { view: 'back', root: 'L1', x: 16, y: 139.2, sides: 'both' },
    { view: 'back', root: 'L2', x: 16, y: 144.2, sides: 'both' },
    { view: 'back', root: 'S2', x: 14.5, y: 196, sides: 'both' },
    { view: 'back', root: 'S2', x: 8.9, y: 252, sides: 'both' },
    { view: 'back', root: 'S1', x: 15.6, y: 252, sides: 'both' },
    { view: 'back', root: 'S1', x: 10.5, y: 315, sides: 'both', tx: 11, ty: 304 },
    { view: 'back', root: 'S3', x: 0, y: 140.8, sides: 'once', inset: true },
    { view: 'back', root: 'S4', x: 0, y: 144, sides: 'once', inset: true },
    { view: 'back', root: 'S5', x: 0, y: 148.2, sides: 'once', inset: true },
  ],
);

/** The root drawn on top at a point of the half body (x from the midline), or null where nothing is drawn. */
export function rootAt(view: MapView, x: number, y: number): RootId | null {
  let found: RootId | null = null;
  for (const r of MAP_REGIONS) {
    if (r.view === view && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) found = r.root;
  }
  return found;
}

/* ------------------------------------------------------------------ lesions and findings */

export type Side = 'left' | 'right';
export const SIDES: Side[] = ['left', 'right'];
export const otherSide = (s: Side): Side => (s === 'left' ? 'right' : 'left');

export type Phase = 'established' | 'acute';
export type NeuropathyGrade = 1 | 2 | 3;

export type Lesion =
  | { kind: 'cord-complete'; level: RootId; phase: Phase }
  | { kind: 'hemisection'; level: RootId; side: Side; phase: Phase }
  | { kind: 'root'; root: RootId; side: Side }
  | { kind: 'neuropathy'; grade: NeuropathyGrade };

export type LesionKind = Lesion['kind'];

export const LESION_KINDS: { kind: LesionKind; title: string; short: string }[] = [
  { kind: 'cord-complete', title: 'Complete cord lesion', short: 'The whole width of the cord is damaged at one level.' },
  { kind: 'hemisection', title: 'Cord hemisection', short: 'One half of the cord is damaged (the Brown-Séquard pattern).' },
  { kind: 'root', title: 'Single nerve root', short: 'One root is compressed or damaged on one side (radiculopathy).' },
  { kind: 'neuropathy', title: 'Peripheral neuropathy', short: 'The longest nerves fail first, on both sides (stocking and glove).' },
];

export const NEUROPATHY_GRADES: { grade: NeuropathyGrade; title: string }[] = [
  { grade: 1, title: 'Mild (toes and feet)' },
  { grade: 2, title: 'Moderate (up to the knees)' },
  { grade: 3, title: 'Severe (legs and hands)' },
];

export type Sensation = 'normal' | 'reduced' | 'lost';
export interface SensoryFinding {
  /** pain and temperature: the spinothalamic pathway */
  painTemp: Sensation;
  /** vibration and joint position: the dorsal columns */
  vibration: Sensation;
}

export type Strength = 'normal' | 'weak' | 'none';
export type MotorSign = 'none' | 'lmn' | 'umn';
export interface MotorFinding { strength: Strength; sign: MotorSign }

export type ReflexGrade = 'absent' | 'reduced' | 'normal' | 'brisk';
export type Plantar = 'down' | 'up' | 'mute';
export type Tone = 'normal' | 'spastic' | 'flaccid';

export interface SideFindings {
  sensation: Record<RootId, SensoryFinding>;
  /** keyed by root; only KEY_MUSCLE_ROOTS are present */
  muscles: Partial<Record<RootId, MotorFinding>>;
  reflexes: Record<ReflexId, ReflexGrade>;
  plantar: Plantar;
  tone: { arm: Tone; leg: Tone };
  /** set only by the neuropathy pattern; overrides the root map inside these zones */
  distal: Partial<Record<DistalZone, SensoryFinding>>;
}

export interface Findings { left: SideFindings; right: SideFindings }

const NORMAL_SENSE: SensoryFinding = { painTemp: 'normal', vibration: 'normal' };

export function normalSide(): SideFindings {
  const sensation = {} as Record<RootId, SensoryFinding>;
  ROOTS.forEach((r) => { sensation[r] = { painTemp: 'normal', vibration: 'normal' }; });
  const muscles: Partial<Record<RootId, MotorFinding>> = {};
  KEY_MUSCLE_ROOTS.forEach((r) => { muscles[r] = { strength: 'normal', sign: 'none' }; });
  const reflexes = {} as Record<ReflexId, ReflexGrade>;
  REFLEXES.forEach((r) => { reflexes[r.id] = 'normal'; });
  return { sensation, muscles, reflexes, plantar: 'down', tone: { arm: 'normal', leg: 'normal' }, distal: {} };
}

export const normalFindings = (): Findings => ({ left: normalSide(), right: normalSide() });

/** Motor, reflex, tone and plantar changes on one side for a cord lesion that involves that side at `level`. */
function applyCordMotor(side: SideFindings, level: RootId, phase: Phase, complete: boolean): void {
  const L = ROOT_INDEX[level];
  const shock = phase === 'acute';
  KEY_MUSCLE_ROOTS.forEach((r) => {
    const i = ROOT_INDEX[r];
    if (i === L) side.muscles[r] = { strength: 'weak', sign: 'lmn' };
    else if (i > L) side.muscles[r] = { strength: complete ? 'none' : 'weak', sign: 'umn' };
  });
  REFLEXES.forEach((r) => {
    const first = ROOT_INDEX[r.roots[0]];
    const last = ROOT_INDEX[r.roots[r.roots.length - 1]];
    if (last < L) return; // the whole arc is above the lesion
    if (first <= L) side.reflexes[r.id] = shock ? 'absent' : 'reduced'; // the arc passes through the lesion
    else side.reflexes[r.id] = shock ? 'absent' : 'brisk';
  });
  const arc = ROOT_INDEX[PLANTAR_ARC_ROOT];
  if (L < arc) side.plantar = shock ? 'mute' : 'up';
  else if (L === arc) side.plantar = 'mute';
  const umn = (roots: RootId[]) => roots.some((r) => side.muscles[r] !== undefined && (side.muscles[r] as MotorFinding).sign === 'umn');
  const legRoots = KEY_MUSCLE_ROOTS.filter((r) => ARM_MUSCLE_ROOTS.indexOf(r) < 0);
  if (umn(ARM_MUSCLE_ROOTS)) side.tone.arm = shock ? 'flaccid' : 'spastic';
  if (umn(legRoots)) side.tone.leg = shock ? 'flaccid' : 'spastic';
}

/** The predicted examination for a lesion, by the rules at the top of this file. */
export function predictFindings(lesion: Lesion): Findings {
  const f = normalFindings();
  if (lesion.kind === 'cord-complete') {
    const L = ROOT_INDEX[lesion.level];
    SIDES.forEach((s) => {
      ROOTS.forEach((r, i) => { if (i >= L) f[s].sensation[r] = { painTemp: 'lost', vibration: 'lost' }; });
      applyCordMotor(f[s], lesion.level, lesion.phase, true);
    });
  } else if (lesion.kind === 'hemisection') {
    const L = ROOT_INDEX[lesion.level];
    const same = f[lesion.side];
    const other = f[otherSide(lesion.side)];
    ROOTS.forEach((r, i) => {
      if (i === L) same.sensation[r] = { painTemp: 'lost', vibration: 'lost' };
      else if (i > L) same.sensation[r] = { painTemp: 'normal', vibration: 'lost' };
      if (i >= L + SPINOTHALAMIC_CROSSING_OFFSET) other.sensation[r] = { painTemp: 'lost', vibration: 'normal' };
    });
    applyCordMotor(same, lesion.level, lesion.phase, false);
  } else if (lesion.kind === 'root') {
    const side = f[lesion.side];
    side.sensation[lesion.root] = { painTemp: 'reduced', vibration: 'reduced' };
    if (side.muscles[lesion.root]) side.muscles[lesion.root] = { strength: 'weak', sign: 'lmn' };
    reflexesForRoot(lesion.root).forEach((r) => { side.reflexes[r.id] = 'reduced'; });
  } else {
    const g = lesion.grade;
    SIDES.forEach((s) => {
      const side = f[s];
      if (g === 1) {
        side.distal.foot = { painTemp: 'reduced', vibration: 'reduced' };
        side.reflexes.ankle = 'reduced';
      } else if (g === 2) {
        side.distal.foot = { painTemp: 'lost', vibration: 'lost' };
        side.distal.lowerLeg = { painTemp: 'reduced', vibration: 'reduced' };
        side.reflexes.ankle = 'absent';
      } else {
        side.distal.foot = { painTemp: 'lost', vibration: 'lost' };
        side.distal.lowerLeg = { painTemp: 'lost', vibration: 'lost' };
        side.distal.hand = { painTemp: 'reduced', vibration: 'reduced' };
        side.reflexes.ankle = 'absent';
        side.reflexes.knee = 'reduced';
        side.muscles.L4 = { strength: 'weak', sign: 'lmn' };
        side.muscles.L5 = { strength: 'weak', sign: 'lmn' };
      }
    });
  }
  return f;
}

/** Sensation to draw in one rectangle of the body map. */
export function regionSensation(f: Findings, region: MapRegion, side: Side): SensoryFinding {
  const s = f[side];
  if (region.zone && s.distal[region.zone]) return s.distal[region.zone] as SensoryFinding;
  return s.sensation[region.root];
}

export type SenseClass = 'normal' | 'all' | 'pain-temp' | 'vibration';
/** Which pathway is affected, for colouring and for words. */
export function senseClass(s: SensoryFinding): SenseClass {
  const pt = s.painTemp !== 'normal';
  const vib = s.vibration !== 'normal';
  return pt && vib ? 'all' : pt ? 'pain-temp' : vib ? 'vibration' : 'normal';
}
export const isPartial = (s: SensoryFinding): boolean => s.painTemp !== 'lost' && s.vibration !== 'lost' && senseClass(s) !== 'normal';

/* ------------------------------------------------------------------ words */

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function lesionLabel(lesion: Lesion): string {
  switch (lesion.kind) {
    case 'cord-complete':
      return `Complete cord lesion at ${lesion.level}${lesion.phase === 'acute' ? ', first days (spinal shock)' : ', established'}`;
    case 'hemisection':
      return `Hemisection of the ${lesion.side} half of the cord at ${lesion.level}${lesion.phase === 'acute' ? ', first days (spinal shock)' : ''}`;
    case 'root':
      return `${cap(lesion.side)} ${lesion.root} nerve root lesion`;
    default:
      return `Length-dependent peripheral neuropathy, ${NEUROPATHY_GRADES[lesion.grade - 1].title.toLowerCase()}`;
  }
}

const SENSE_WORDS: Record<Exclude<SenseClass, 'normal'>, string> = {
  all: 'all sensation',
  'pain-temp': 'pain and temperature (light touch largely kept)',
  vibration: 'vibration and joint position',
};

/** Runs of neighbouring roots with the same sensory finding, as "T10 to S5" phrases. */
function sensoryRuns(side: SideFindings): string[] {
  const out: string[] = [];
  let start = -1;
  let key = '';
  const flush = (end: number) => {
    if (start < 0) return;
    const s = side.sensation[ROOTS[start]];
    const range = start === end ? ROOTS[start] : `${ROOTS[start]} to ${ROOTS[end]}`;
    out.push(`${SENSE_WORDS[senseClass(s) as Exclude<SenseClass, 'normal'>]} ${isPartial(s) ? 'reduced' : 'lost'} in ${range}`);
    start = -1;
  };
  ROOTS.forEach((r, i) => {
    const s = side.sensation[r];
    const k = senseClass(s) === 'normal' ? '' : `${s.painTemp}/${s.vibration}`;
    if (k !== key) { flush(i - 1); key = k; if (k) start = i; }
  });
  flush(ROOTS.length - 1);
  return out;
}

const ZONE_WORDS: Record<DistalZone, string> = { foot: 'feet', lowerLeg: 'lower legs', hand: 'hands', forearm: 'forearms' };
const ZONE_ORDER: DistalZone[] = ['foot', 'lowerLeg', 'hand', 'forearm'];

function sideLines(side: SideFindings): { sensory: string[]; motor: string[]; reflex: string[] } {
  const sensory = sensoryRuns(side);
  ZONE_ORDER.forEach((z) => {
    const s = side.distal[z];
    if (s && senseClass(s) !== 'normal') sensory.push(`all sensation ${isPartial(s) ? 'reduced' : 'lost'} in the ${ZONE_WORDS[z]}`);
  });
  const motor: string[] = [];
  KEY_MUSCLE_ROOTS.forEach((r) => {
    const m = side.muscles[r];
    if (!m || m.strength === 'normal') return;
    const action = (ROOT_BY_ID[r].myotome as { action: string }).action.split(' (')[0].toLowerCase();
    motor.push(`${r} ${action}: ${m.strength === 'none' ? 'no movement' : 'weak'} (${m.sign === 'umn' ? 'upper' : 'lower'} motor neuron pattern)`);
  });
  if (side.tone.arm !== 'normal') motor.push(`arm tone ${side.tone.arm}`);
  if (side.tone.leg !== 'normal') motor.push(`leg tone ${side.tone.leg}`);
  const reflex: string[] = [];
  REFLEXES.forEach((r) => { if (side.reflexes[r.id] !== 'normal') reflex.push(`${r.id} reflex ${side.reflexes[r.id]}`); });
  if (side.plantar === 'up') reflex.push('plantar response upgoing (Babinski sign)');
  if (side.plantar === 'mute') reflex.push('plantar response absent');
  return { sensory, motor, reflex };
}

export interface FindingsSummary { sensory: string[]; motor: string[]; reflex: string[] }

/** The findings in words: the text alternative to the body map, and what the quiz shows. */
export function describeFindings(f: Findings): FindingsSummary {
  const l = sideLines(f.left);
  const r = sideLines(f.right);
  const merge = (a: string[], b: string[], normal: string): string[] => {
    if (!a.length && !b.length) return [normal];
    if (a.join('|') === b.join('|')) return a.map((t) => `Both sides: ${t}`);
    return a.map((t) => `Left: ${t}`).concat(b.map((t) => `Right: ${t}`));
  };
  return {
    sensory: merge(l.sensory, r.sensory, 'Sensation normal everywhere.'),
    motor: merge(l.motor, r.motor, 'Strength and tone normal in every key muscle.'),
    reflex: merge(l.reflex, r.reflex, 'Reflexes normal; plantar responses downgoing.'),
  };
}

/** A stable string for comparing two sets of findings. */
export const findingsKey = (f: Findings): string => JSON.stringify(f);

/** Teaching points for a lesion (linked text). */
export function lesionNotes(lesion: Lesion): string[] {
  const notes: string[] = [];
  if (lesion.kind === 'cord-complete' || lesion.kind === 'hemisection') {
    const L = ROOT_INDEX[lesion.level];
    notes.push('Below a cord lesion the reflex arcs are intact but have lost their control from the brain, so the signs are upper motor neuron: stiffness (spasticity), brisk reflexes and an upgoing plantar response. At the level itself the motor neurons are damaged, so the signs there are lower motor neuron. See [[phys.motor-pathways]] and [[phys.spinal-reflexes]].');
    if (lesion.phase === 'acute') notes.push('In the first days to weeks after a sudden cord injury the limbs below the level are often limp with absent reflexes ("spinal shock"). How long this lasts varies widely; the brisk reflexes and stiffness appear later.');
    if (lesion.kind === 'hemisection') notes.push(`Pain and temperature fibres cross to the other side within about one or two segments of entering the cord, while vibration and joint position fibres stay on the same side until the brainstem. Half a cord therefore gives weakness and loss of joint position on the side of the lesion, and loss of pain and temperature on the other side, starting about ${SPINOTHALAMIC_CROSSING_OFFSET} segments lower. See [[phys.sensory-pathways]]. A pure hemisection is rare; partial versions are more usual.`);
    if (lesion.kind === 'cord-complete') {
      if (L <= ROOT_INDEX[PHRENIC_ROOTS[PHRENIC_ROOTS.length - 1]]) notes.push('C3, C4 and C5 supply the diaphragm. A complete lesion at or above C5 threatens breathing; the higher the level, the greater the threat.');
      if (L <= ROOT_INDEX[AUTONOMIC_RISK_LEVEL]) notes.push(`A lesion at ${AUTONOMIC_RISK_LEVEL} or above cuts the brain off from most of the sympathetic outflow: low blood pressure with a slow pulse early on (see [[cond.spinal-cord-injury]]), and later a risk of [[cond.autonomic-dysreflexia]].`);
      notes.push('Any complete cord lesion also disconnects the sacral segments (S2 to S4) that control the bladder and bowel.');
    }
    notes.push('Cord segments are not at the same height as the bones of the same name: the cord ends at about the first or second lumbar vertebra, so the lumbar and sacral segments lie behind the lowest thoracic and first lumbar vertebrae. See [[anat.spinal-cord]].');
  } else if (lesion.kind === 'root') {
    notes.push('A root lesion is a lower motor neuron lesion: weakness limited to that root\'s muscles, a reduced reflex if the root carries one, and no stiffness and no upgoing plantar response. See [[anat.dermatomes-and-myotomes]].');
    notes.push('Because neighbouring dermatomes overlap, one damaged root usually gives a patch of reduced, not absent, sensation, often smaller than the textbook dermatome. Pain running down the limb is frequently the main complaint.');
    if (reflexesForRoot(lesion.root).length === 0 && ROOT_BY_ID[lesion.root].myotome) notes.push(`${lesion.root} carries no routinely tested reflex, so the reflexes stay normal.`);
    if (SACRAL_AUTONOMIC_ROOTS.indexOf(lesion.root) >= 0 || lesion.root === 'S5') notes.push('Numbness around the anus or genitals on both sides, with new bladder or bowel trouble, suggests several sacral roots are compressed together: see [[cond.cauda-equina-syndrome]].');
  } else {
    notes.push('The longest nerve fibres fail first, so the loss starts in the toes on both sides, climbs the legs, and reaches the fingertips at about the time it reaches the knees ("stocking and glove"). It does not follow dermatomes. See [[cond.peripheral-neuropathy]].');
    notes.push('The ankle reflexes go first. There are no upper motor neuron signs: no stiffness, no brisk reflexes, no upgoing plantar response.');
    notes.push('A rapidly climbing weakness with lost reflexes over days is a different pattern: see [[cond.guillain-barre-syndrome]].');
  }
  return notes;
}

export const VARIATION_NOTE = 'Real dermatome maps differ between people and between published sources, and neighbouring dermatomes overlap. This map is a simplified schematic of one scheme, built around the key sensory points of the international spinal cord injury standard (ISNCSCI, the ASIA chart). It is not an exact chart.';

/** Why the face is left blank on the map. */
export const FACE_NOTE = 'The face is supplied by the trigeminal nerve (cranial nerve V), not by a spinal root, so it is left blank. C2 starts at the back of the head and under the jaw.';

export const RELATED_IDS: string[] = [
  'anat.dermatomes-and-myotomes', 'anat.spinal-cord', 'phys.spinal-reflexes', 'phys.motor-pathways', 'phys.sensory-pathways',
  'proc.neurological-examination', 'cond.spinal-cord-injury', 'cond.cauda-equina-syndrome', 'cond.peripheral-neuropathy',
];

/* ------------------------------------------------------------------ quiz */

export interface QuizCase {
  id: string;
  answer: Lesion;
  /** exactly three */
  distractors: { lesion: Lesion; whyNot: string }[];
  /** why the answer fits (linked text) */
  explanation: string;
}

const cord = (level: RootId, phase: Phase = 'established'): Lesion => ({ kind: 'cord-complete', level, phase });
const hemi = (level: RootId, side: Side): Lesion => ({ kind: 'hemisection', level, side, phase: 'established' });
const root = (r: RootId, side: Side): Lesion => ({ kind: 'root', root: r, side });
const neuropathy = (grade: NeuropathyGrade): Lesion => ({ kind: 'neuropathy', grade });

export const QUIZ_CASES: QuizCase[] = [
  {
    id: 'cord-t10', answer: cord('T10'),
    explanation: 'Sensation stops at a line around the navel (T10) on both sides, the arms are normal, and the legs show upper motor neuron signs. A sharp sensory level on the trunk with normal arms points to the thoracic cord.',
    distractors: [
      { lesion: cord('T4'), whyNot: 'A T4 lesion would put the sensory level at the nipples, not the navel.' },
      { lesion: hemi('T10', 'right'), whyNot: 'A hemisection gives different findings on the two sides; here both sides match.' },
      { lesion: neuropathy(3), whyNot: 'Neuropathy gives stocking and glove loss with lost reflexes, not a level on the trunk with brisk reflexes.' },
    ],
  },
  {
    id: 'cord-c6', answer: cord('C6'),
    explanation: 'Elbow bending (C5) is kept, wrist extension (C6) is weak with reduced biceps and brachioradialis reflexes, and everything below is paralysed with a brisk triceps reflex. Reduced reflexes at the level with brisk ones below is the mark of a cord lesion at that level.',
    distractors: [
      { lesion: cord('C4'), whyNot: 'At C4 the elbow flexors (C5) would be paralysed too, and sensation would be lost from the shoulder down.' },
      { lesion: cord('T1'), whyNot: 'At T1 the arm reflexes and almost all arm strength would be normal.' },
      { lesion: root('C6', 'right'), whyNot: 'A root lesion affects one arm only and never the legs.' },
    ],
  },
  {
    id: 'hemi-t8-left', answer: hemi('T8', 'left'),
    explanation: 'The left leg is weak and stiff with lost vibration and joint position, while the right leg has lost pain and temperature. Weakness on one side with pain and temperature loss on the other is the Brown-Séquard pattern; the weak side is the side of the lesion. See [[phys.sensory-pathways]].',
    distractors: [
      { lesion: hemi('T8', 'right'), whyNot: 'The lesion is on the side of the weakness and joint position loss, which here is the left.' },
      { lesion: cord('T8'), whyNot: 'A complete lesion gives the same loss of every modality on both sides.' },
      { lesion: hemi('T12', 'left'), whyNot: 'At T12 the band of complete loss and the start of the changes would sit at the groin, not the upper abdomen.' },
    ],
  },
  {
    id: 'root-l5-right', answer: root('L5', 'right'),
    explanation: 'Reduced sensation over the outer lower leg and top of the foot with a weak big toe, and normal knee and ankle reflexes, fits L5: it carries no routinely tested reflex.',
    distractors: [
      { lesion: root('L4', 'right'), whyNot: 'L4 would weaken ankle dorsiflexion and reduce the knee reflex.' },
      { lesion: root('S1', 'right'), whyNot: 'S1 would weaken the push-down of the foot and reduce the ankle reflex.' },
      { lesion: neuropathy(1), whyNot: 'Neuropathy is symmetric and reduces the ankle reflexes on both sides.' },
    ],
  },
  {
    id: 'root-s1-left', answer: root('S1', 'left'),
    explanation: 'Reduced sensation along the outer edge of the foot, weak push-down of the foot and a reduced ankle reflex on one side fit S1.',
    distractors: [
      { lesion: root('L5', 'left'), whyNot: 'L5 leaves the ankle reflex normal and weakens the big toe instead.' },
      { lesion: root('L4', 'left'), whyNot: 'L4 reduces the knee reflex, not the ankle reflex.' },
      { lesion: cord('S1'), whyNot: 'A cord lesion affects both sides and all the sacral segments below, including the saddle area.' },
    ],
  },
  {
    id: 'root-c7-right', answer: root('C7', 'right'),
    explanation: 'A numb middle finger, weak elbow straightening and a reduced triceps reflex in one arm fit C7.',
    distractors: [
      { lesion: root('C6', 'right'), whyNot: 'C6 involves the thumb, wrist extension and the biceps and brachioradialis reflexes.' },
      { lesion: root('C8', 'right'), whyNot: 'C8 involves the little finger and grip, not elbow straightening.' },
      { lesion: hemi('C7', 'right'), whyNot: 'A hemisection would also give a stiff weak right leg and loss of pain and temperature on the left.' },
    ],
  },
  {
    id: 'neuropathy-2', answer: neuropathy(2),
    explanation: 'Loss in both feet fading out up the lower legs, with absent ankle reflexes and no stiffness, does not follow any dermatome or cord level: it is the stocking pattern of a length-dependent neuropathy. See [[cond.peripheral-neuropathy]].',
    distractors: [
      { lesion: cord('L5'), whyNot: 'A cord lesion would give a sharp level and involve the saddle area.' },
      { lesion: root('S1', 'right'), whyNot: 'One root gives findings in one leg only.' },
      { lesion: neuropathy(3), whyNot: 'The severe grade would also involve the hands, reduce the knee reflexes and weaken the feet.' },
    ],
  },
  {
    id: 'cord-t4-acute', answer: cord('T4', 'acute'),
    explanation: 'There is a sharp sensory level at the nipple line (T4) with paralysed legs, yet the legs are limp with absent reflexes. Soon after a sudden cord injury this is spinal shock; the sensory level, not the reflexes, gives the diagnosis.',
    distractors: [
      { lesion: cord('T4'), whyNot: 'An established lesion shows stiff legs, brisk reflexes and upgoing plantar responses.' },
      { lesion: neuropathy(3), whyNot: 'Neuropathy does not produce a sensory level on the chest or complete paralysis of the legs.' },
      { lesion: cord('C5', 'acute'), whyNot: 'A C5 lesion would involve the arms and put the sensory level at the outer upper arm.' },
    ],
  },
  {
    id: 'root-c6-left', answer: root('C6', 'left'),
    explanation: 'A numb thumb with weak wrist extension and reduced biceps and brachioradialis reflexes in one arm fits C6.',
    distractors: [
      { lesion: root('C5', 'left'), whyNot: 'C5 involves the outer upper arm and elbow bending, not the thumb and wrist.' },
      { lesion: root('C7', 'left'), whyNot: 'C7 involves the middle finger and the triceps reflex.' },
      { lesion: root('C8', 'left'), whyNot: 'C8 involves the little finger and grip.' },
    ],
  },
  {
    id: 'hemi-c5-right', answer: hemi('C5', 'right'),
    explanation: 'The right arm and leg are weak with lost joint position, and the left side has lost pain and temperature from about two segments lower. The lesion is on the weak side, and the highest weak muscle (elbow bending, C5) gives the level.',
    distractors: [
      { lesion: hemi('C5', 'left'), whyNot: 'The lesion is on the side of the weakness, which is the right.' },
      { lesion: cord('C5'), whyNot: 'A complete lesion would paralyse and numb both sides equally.' },
      { lesion: root('C5', 'right'), whyNot: 'A root lesion would not affect the leg or the opposite side.' },
    ],
  },
  {
    id: 'root-l4-right', answer: root('L4', 'right'),
    explanation: 'Reduced sensation over the inner lower leg and ankle, weak pulling-up of the foot and a reduced knee reflex on one side fit L4.',
    distractors: [
      { lesion: root('L3', 'right'), whyNot: 'L3 involves the front of the thigh and knee straightening.' },
      { lesion: root('L5', 'right'), whyNot: 'L5 leaves the knee reflex normal and weakens the big toe.' },
      { lesion: root('S1', 'right'), whyNot: 'S1 reduces the ankle reflex and involves the outer foot.' },
    ],
  },
];

export interface QuizOption { label: string; correct: boolean; feedback: string }

/** The four options of a case in a fixed order that depends on the case's position, so the answer moves around. */
export function quizOptions(index: number): QuizOption[] {
  const c = QUIZ_CASES[index];
  const options: QuizOption[] = c.distractors.map((d) => ({ label: lesionLabel(d.lesion), correct: false, feedback: d.whyNot }));
  options.splice(index % (options.length + 1), 0, { label: lesionLabel(c.answer), correct: true, feedback: c.explanation });
  return options;
}

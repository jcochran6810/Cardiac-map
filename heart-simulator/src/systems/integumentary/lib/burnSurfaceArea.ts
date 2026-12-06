/**
 * Burn surface-area trainer: the adult body chart, the area arithmetic and the practice cases.
 *
 * Education only. Simplified, not validated, not reviewed by a clinician, not for patient care.
 *
 * THE MODEL
 *   - The adult "rule of nines": head and neck 9%, each arm 9%, front of the trunk 18%, back of the trunk 18%
 *     (buttocks included), each leg 18%, perineum 1%. Total 100%.
 *   - Each rule-of-nines area is split into finer sub-regions (for example upper arm, forearm, hand). THE SUB-REGION
 *     SHARES ARE A TEACHING SPLIT chosen so that they add up to the rule-of-nines figure; they are not taken from a
 *     published chart and they differ a little from a Lund and Browder chart.
 *   - A burn is a map of sub-regions, each with a depth and the fraction of that sub-region that is burned.
 *   - The burned total (often written TBSA, total body surface area burned) counts partial-thickness and
 *     full-thickness burns only. Superficial burns (redness without blistering) are NOT counted.
 *   - Patchy burns can be estimated with the patient's own palm including the fingers, taken as about 1%.
 *
 * WHAT IT LEAVES OUT: children's proportions, body shape and obesity, the split of partial thickness into
 * superficial and deep, change of depth over the first days, inhalation injury, and every fluid calculation.
 * This file deliberately contains NO fluid volume or rate arithmetic.
 */

// ── Constants ────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Rule-of-nines share of each area, in percent of adult body surface */
export const RULE_OF_NINES = {
  head: 9,
  'right-arm': 9,
  'left-arm': 9,
  'anterior-trunk': 18,
  'posterior-trunk': 18,
  'right-leg': 18,
  'left-leg': 18,
  perineum: 1,
} as const;

/** The patient's own palm INCLUDING the fingers, as a share of their body surface (percent); a rough teaching figure */
export const PALM_WITH_FINGERS_PERCENT = 1;

/** An estimate within this many percentage points of the chart figure is graded "close" */
export const CLOSE_TOLERANCE_POINTS = 2;
/** An estimate within this many percentage points is graded "near"; beyond it, "off" */
export const NEAR_TOLERANCE_POINTS = 5;

/** Fractions of a sub-region that can be painted */
export const COVERAGE_STEPS = [0.5, 1] as const;

export const TOTAL_BODY_PERCENT = 100;

// ── Types ────────────────────────────────────────────────────────────────────────────────────────────────────────────

export type NinesGroupId = keyof typeof RULE_OF_NINES;
export type BodyView = 'front' | 'back';
export type BurnDepth = 'superficial' | 'partial' | 'full';
export type RegionId =
  | 'head-front' | 'neck-front' | 'head-back' | 'neck-back'
  | 'chest' | 'abdomen' | 'upper-back' | 'lower-back' | 'buttocks' | 'perineum'
  | 'right-upper-arm-front' | 'right-forearm-front' | 'right-hand-front'
  | 'right-upper-arm-back' | 'right-forearm-back' | 'right-hand-back'
  | 'left-upper-arm-front' | 'left-forearm-front' | 'left-hand-front'
  | 'left-upper-arm-back' | 'left-forearm-back' | 'left-hand-back'
  | 'right-thigh-front' | 'right-lower-leg-front' | 'right-foot-front'
  | 'right-thigh-back' | 'right-lower-leg-back' | 'right-foot-back'
  | 'left-thigh-front' | 'left-lower-leg-front' | 'left-foot-front'
  | 'left-thigh-back' | 'left-lower-leg-back' | 'left-foot-back';

export interface BodyRegion {
  id: RegionId;
  label: string;
  view: BodyView;
  group: NinesGroupId;
  /** percent of adult body surface (teaching split of the rule of nines) */
  percent: number;
}

export interface PaintedRegion { depth: BurnDepth; fraction: number }
export type BurnMap = Partial<Record<RegionId, PaintedRegion>>;

export interface NinesGroup { id: NinesGroupId; label: string; percent: number }

export interface GroupBreakdown {
  group: NinesGroupId;
  label: string;
  /** the whole area's rule-of-nines share */
  ofPercent: number;
  /** partial plus full thickness: counted */
  counted: number;
  /** superficial: not counted */
  superficial: number;
}

export interface BurnTotals {
  /** partial plus full thickness, percent of body surface */
  counted: number;
  partial: number;
  full: number;
  /** superficial, percent of body surface: reported but never added to `counted` */
  superficialNotCounted: number;
}

export type EstimateGrade = 'close' | 'near' | 'off';
export interface EstimateResult {
  grade: EstimateGrade;
  /** estimate minus the chart figure, percentage points */
  difference: number;
  direction: 'over' | 'under' | 'exact';
}

// ── The chart ────────────────────────────────────────────────────────────────────────────────────────────────────────

export const NINES_GROUPS: NinesGroup[] = [
  { id: 'head', label: 'Head and neck', percent: RULE_OF_NINES.head },
  { id: 'anterior-trunk', label: 'Front of the trunk', percent: RULE_OF_NINES['anterior-trunk'] },
  { id: 'posterior-trunk', label: 'Back of the trunk (with buttocks)', percent: RULE_OF_NINES['posterior-trunk'] },
  { id: 'right-arm', label: 'Right arm', percent: RULE_OF_NINES['right-arm'] },
  { id: 'left-arm', label: 'Left arm', percent: RULE_OF_NINES['left-arm'] },
  { id: 'right-leg', label: 'Right leg', percent: RULE_OF_NINES['right-leg'] },
  { id: 'left-leg', label: 'Left leg', percent: RULE_OF_NINES['left-leg'] },
  { id: 'perineum', label: 'Perineum', percent: RULE_OF_NINES.perineum },
];

/** Teaching split of one face (front or back) of an arm: 4.5% */
export const ARM_FACE_SPLIT = { upperArm: 2, forearm: 1.5, hand: 1 } as const;
/** Teaching split of one face (front or back) of a leg: 9% */
export const LEG_FACE_SPLIT = { thigh: 4.5, lowerLeg: 3, foot: 1.5 } as const;
/** Teaching split of one face of the head and neck: 4.5% */
export const HEAD_FACE_SPLIT = { head: 3.5, neck: 1 } as const;
/** Teaching split of the trunk */
export const TRUNK_SPLIT = { chest: 9, abdomen: 9, upperBack: 9, lowerBack: 4.5, buttocks: 4.5 } as const;

function limb(side: 'right' | 'left', view: BodyView): BodyRegion[] {
  const Side = side === 'right' ? 'Right' : 'Left';
  const face = view === 'front' ? 'front' : 'back';
  const arm = `${side}-arm` as NinesGroupId;
  const leg = `${side}-leg` as NinesGroupId;
  const r = (part: string, label: string, group: NinesGroupId, percent: number): BodyRegion =>
    ({ id: `${side}-${part}-${face}` as RegionId, label, view, group, percent });
  return [
    r('upper-arm', `${Side} upper arm, ${face}`, arm, ARM_FACE_SPLIT.upperArm),
    r('forearm', `${Side} forearm, ${face}`, arm, ARM_FACE_SPLIT.forearm),
    r('hand', view === 'front' ? `${Side} hand, palm side` : `${Side} hand, back`, arm, ARM_FACE_SPLIT.hand),
    r('thigh', `${Side} thigh, ${face}`, leg, LEG_FACE_SPLIT.thigh),
    r('lower-leg', `${Side} lower leg, ${face}`, leg, LEG_FACE_SPLIT.lowerLeg),
    r('foot', view === 'front' ? `${Side} foot, top` : `${Side} foot, sole`, leg, LEG_FACE_SPLIT.foot),
  ];
}

export const BODY_REGIONS: BodyRegion[] = [
  { id: 'head-front', label: 'Face and front of the scalp', view: 'front', group: 'head', percent: HEAD_FACE_SPLIT.head },
  { id: 'neck-front', label: 'Front of the neck', view: 'front', group: 'head', percent: HEAD_FACE_SPLIT.neck },
  { id: 'chest', label: 'Chest', view: 'front', group: 'anterior-trunk', percent: TRUNK_SPLIT.chest },
  { id: 'abdomen', label: 'Abdomen', view: 'front', group: 'anterior-trunk', percent: TRUNK_SPLIT.abdomen },
  { id: 'perineum', label: 'Perineum', view: 'front', group: 'perineum', percent: RULE_OF_NINES.perineum },
  ...limb('right', 'front'),
  ...limb('left', 'front'),
  { id: 'head-back', label: 'Back of the head', view: 'back', group: 'head', percent: HEAD_FACE_SPLIT.head },
  { id: 'neck-back', label: 'Back of the neck', view: 'back', group: 'head', percent: HEAD_FACE_SPLIT.neck },
  { id: 'upper-back', label: 'Upper back', view: 'back', group: 'posterior-trunk', percent: TRUNK_SPLIT.upperBack },
  { id: 'lower-back', label: 'Lower back', view: 'back', group: 'posterior-trunk', percent: TRUNK_SPLIT.lowerBack },
  { id: 'buttocks', label: 'Buttocks', view: 'back', group: 'posterior-trunk', percent: TRUNK_SPLIT.buttocks },
  ...limb('right', 'back'),
  ...limb('left', 'back'),
];

export const REGION_BY_ID: Record<RegionId, BodyRegion> = BODY_REGIONS.reduce((acc, r) => {
  acc[r.id] = r;
  return acc;
}, {} as Record<RegionId, BodyRegion>);

export const DEPTH_ORDER: BurnDepth[] = ['superficial', 'partial', 'full'];

export interface DepthInfo {
  id: BurnDepth;
  label: string;
  /** counted in the burned total? */
  counted: boolean;
  appearance: string;
  sensation: string;
  capillaryRefill: string;
  note: string;
}

export const DEPTHS: Record<BurnDepth, DepthInfo> = {
  superficial: {
    id: 'superficial', label: 'Superficial', counted: false,
    appearance: 'Red and dry, with no blisters; the surface is intact. On darker skin the redness can be subtle: look for warmth, tenderness and a change from the surrounding skin.',
    sensation: 'Painful and tender.',
    capillaryRefill: 'Blanches with pressure and refills briskly.',
    note: 'Only the epidermis is injured (a typical sunburn). It is NOT counted in the burned percentage.',
  },
  partial: {
    id: 'partial', label: 'Partial thickness', counted: true,
    appearance: 'Blisters, or a moist pink or red base where blisters have come off. Deeper partial-thickness burns look paler, mottled and drier.',
    sensation: 'Usually very painful; a deeper partial-thickness burn may have dulled sensation.',
    capillaryRefill: 'Blanches and refills; refill becomes sluggish as the burn gets deeper.',
    note: 'The epidermis and part of the dermis are injured. Counted. Clinicians split this band into superficial partial and deep partial thickness; this trainer keeps one band.',
  },
  full: {
    id: 'full', label: 'Full thickness', counted: true,
    appearance: 'White, waxy, leathery, brown or charred and dry; no blisters. Clotted vessels may be visible.',
    sensation: 'Little or no feeling to light touch or pinprick in the burn itself (the edges often still hurt).',
    capillaryRefill: 'Does not blanch and does not refill.',
    note: 'The whole dermis is destroyed. Counted. Burned skin that forms a stiff shell is called eschar.',
  },
};

// ── Arithmetic ───────────────────────────────────────────────────────────────────────────────────────────────────────

/** Avoids binary floating-point noise such as 4.499999: areas are kept to two decimal places */
export function round2(x: number): number {
  return Math.round(x * 100) / 100;
}

export function clampFraction(f: number): number {
  if (!isFinite(f)) return 0;
  return Math.min(1, Math.max(0, f));
}

/** Percent of body surface for one painted sub-region (whatever its depth) */
export function regionArea(id: RegionId, fraction = 1): number {
  const region = REGION_BY_ID[id];
  if (!region) return 0;
  return round2(region.percent * clampFraction(fraction));
}

export function isCounted(depth: BurnDepth): boolean {
  return DEPTHS[depth].counted;
}

const paintedIds = (map: BurnMap): RegionId[] =>
  BODY_REGIONS.map((r) => r.id).filter((id) => { const p = map[id]; return !!p && clampFraction(p.fraction) > 0; });

/** Totals for a burn map. Superficial burns are reported separately and never added to `counted`. */
export function burnTotals(map: BurnMap): BurnTotals {
  let partial = 0, full = 0, superficial = 0;
  paintedIds(map).forEach((id) => {
    const p = map[id] as PaintedRegion;
    const area = regionArea(id, p.fraction);
    if (p.depth === 'partial') partial += area;
    else if (p.depth === 'full') full += area;
    else superficial += area;
  });
  return { counted: round2(partial + full), partial: round2(partial), full: round2(full), superficialNotCounted: round2(superficial) };
}

/** The burned percentage: partial plus full thickness only */
export function countedPercent(map: BurnMap): number {
  return burnTotals(map).counted;
}

/** The burn broken down by rule-of-nines area (every area is listed, including untouched ones) */
export function breakdownByGroup(map: BurnMap): GroupBreakdown[] {
  return NINES_GROUPS.map((g) => {
    let counted = 0, superficial = 0;
    paintedIds(map).forEach((id) => {
      if (REGION_BY_ID[id].group !== g.id) return;
      const p = map[id] as PaintedRegion;
      const area = regionArea(id, p.fraction);
      if (isCounted(p.depth)) counted += area; else superficial += area;
    });
    return { group: g.id, label: g.label, ofPercent: g.percent, counted: round2(counted), superficial: round2(superficial) };
  });
}

/** The palmar method: number of patient-palm-sized (palm with fingers) patches times about 1% */
export function palmarEstimate(palms: number): number {
  if (!isFinite(palms) || palms <= 0) return 0;
  return round2(palms * PALM_WITH_FINGERS_PERCENT);
}

/** Grades a learner's estimate against the chart figure. Returns null when the estimate is not a number from 0 to 100. */
export function gradeEstimate(estimate: number, actual: number): EstimateResult | null {
  if (typeof estimate !== 'number' || !isFinite(estimate) || estimate < 0 || estimate > TOTAL_BODY_PERCENT) return null;
  const difference = round2(estimate - actual);
  const gap = Math.abs(difference);
  const grade: EstimateGrade = gap <= CLOSE_TOLERANCE_POINTS ? 'close' : gap <= NEAR_TOLERANCE_POINTS ? 'near' : 'off';
  return { grade, difference, direction: difference === 0 ? 'exact' : difference > 0 ? 'over' : 'under' };
}

/** Reads what a learner typed. Accepts "18", "18.5", "18,5" and "18 %"; anything else is null. */
export function parseEstimate(text: string): number | null {
  const cleaned = text.trim().replace(/%$/, '').trim().replace(',', '.');
  if (!/^\d{1,3}(\.\d+)?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return n >= 0 && n <= TOTAL_BODY_PERCENT ? n : null;
}

/**
 * Paints one sub-region with the brush and returns a NEW map. Painting a region that already has exactly this depth
 * and coverage clears it (so a second tap undoes the first); `erase` always clears.
 */
export function paintRegion(map: BurnMap, id: RegionId, brush: BurnDepth | 'erase', fraction = 1): BurnMap {
  const next: BurnMap = {};
  BODY_REGIONS.forEach((r) => { const p = map[r.id]; if (p) next[r.id] = { depth: p.depth, fraction: p.fraction }; });
  if (!REGION_BY_ID[id]) return next;
  const f = clampFraction(fraction);
  const current = next[id];
  if (brush === 'erase' || f === 0 || (current && current.depth === brush && current.fraction === f)) {
    delete next[id];
    return next;
  }
  next[id] = { depth: brush, fraction: f };
  return next;
}

const fractionWords = (f: number) => (f >= 1 ? '' : f === 0.5 ? 'about half of the ' : `about ${Math.round(f * 100)}% of the `);

/** One plain-language line per painted sub-region: the text alternative to the drawing */
export function describeBurn(map: BurnMap, withPercent: boolean): string[] {
  return paintedIds(map).map((id) => {
    const p = map[id] as PaintedRegion;
    const region = REGION_BY_ID[id];
    const where = p.fraction >= 1 ? region.label : `${fractionWords(p.fraction)}${region.label.charAt(0).toLowerCase()}${region.label.slice(1)}`;
    const text = `${where.charAt(0).toUpperCase()}${where.slice(1)}: ${DEPTHS[p.depth].label.toLowerCase()}`;
    if (!withPercent) return text;
    return `${text}, ${formatPercent(regionArea(id, p.fraction))}${isCounted(p.depth) ? '' : ' (not counted)'}`;
  });
}

export function formatPercent(x: number): string {
  const r = round2(x);
  return `${r % 1 === 0 ? r.toFixed(0) : String(r)}%`;
}

// ── Practice cases (synthetic) ───────────────────────────────────────────────────────────────────────────────────────

export interface DepthVignette {
  /** which part of the burn the description is about */
  site: string;
  appearance: string;
  sensation: string;
  capillaryRefill: string;
  answer: BurnDepth;
  explanation: string;
}

export interface BurnCase {
  id: string;
  title: string;
  stem: string;
  /** the pre-drawn burn */
  map: BurnMap;
  /** patchy burns measured in patient-palm-sized patches (palm with fingers), in addition to `map` */
  palmPatches?: { count: number; where: string };
  vignette: DepthVignette;
  teachingPoint: string;
}

const whole = (depth: BurnDepth): PaintedRegion => ({ depth, fraction: 1 });
const half = (depth: BurnDepth): PaintedRegion => ({ depth, fraction: 0.5 });

export const BURN_CASES: BurnCase[] = [
  {
    id: 'kettle-scald',
    title: 'Kettle scald to the front of the trunk',
    stem: 'A synthetic adult pulled a kettle of just-boiled water onto themselves. The whole chest and the whole abdomen are blistered. Nothing else is burned.',
    map: { chest: whole('partial'), abdomen: whole('partial') },
    vignette: {
      site: 'The chest',
      appearance: 'Large blisters, some broken, over a moist pink base.',
      sensation: 'Very painful, even to moving air.',
      capillaryRefill: 'Blanches with pressure and refills quickly.',
      answer: 'partial',
      explanation: 'Blisters over a moist, painful base that still blanches and refills mean the epidermis and part of the dermis are injured: partial thickness.',
    },
    teachingPoint: 'The front of the trunk is 18% in the rule of nines: chest 9% plus abdomen 9%.',
  },
  {
    id: 'sunburn-and-heater',
    title: 'Sunburn, then a burn from a heater',
    stem: 'A synthetic adult fell asleep in the sun and later leaned against a hot heater. The whole upper back and the back of the neck are red and dry with no blisters. The whole lower back is blistered.',
    map: { 'upper-back': whole('superficial'), 'neck-back': whole('superficial'), 'lower-back': whole('partial') },
    vignette: {
      site: 'The upper back',
      appearance: 'Evenly red and dry. No blisters and no broken skin.',
      sensation: 'Tender and stinging.',
      capillaryRefill: 'Blanches with light pressure and refills at once.',
      answer: 'superficial',
      explanation: 'Redness without blistering, with an intact dry surface, is a superficial burn: only the epidermis is injured.',
    },
    teachingPoint: 'Superficial burns are not counted. Only the blistered lower back counts here. Counting simple redness is a common cause of overestimates.',
  },
  {
    id: 'sleeve-fire',
    title: 'Clothing fire along the right arm',
    stem: 'A synthetic adult\'s right sleeve caught fire. The right forearm is burned all the way round, the back of the right hand is burned, and about half of the right upper arm is burned on both its front and its back. The palm is spared.',
    map: {
      'right-forearm-front': whole('full'), 'right-forearm-back': whole('full'), 'right-hand-back': whole('partial'),
      'right-upper-arm-front': half('partial'), 'right-upper-arm-back': half('partial'),
    },
    vignette: {
      site: 'The right forearm',
      appearance: 'Dry, white and leathery with a brown edge. No blisters.',
      sensation: 'Cannot feel light touch or pinprick in the pale area; the edges are painful.',
      capillaryRefill: 'Does not blanch and does not refill.',
      answer: 'full',
      explanation: 'A dry, leathery, insensate burn that does not blanch is full thickness: the whole dermis, with its nerve endings and vessels, is destroyed.',
    },
    teachingPoint: 'A whole arm is 9%, so part of an arm must be less. Estimating each face and each segment separately stops a "whole limb" overestimate. A full-thickness burn right round a limb can tighten as swelling develops; see [[proc.escharotomy]].',
  },
  {
    id: 'both-lower-legs',
    title: 'Hot liquid into both boots',
    stem: 'A synthetic adult at work had hot liquid run into both boots. Both lower legs are burned all the way round below the knee, and both feet are burned on the top and the sole.',
    map: {
      'right-lower-leg-front': whole('partial'), 'right-lower-leg-back': whole('partial'), 'right-foot-front': whole('partial'), 'right-foot-back': whole('partial'),
      'left-lower-leg-front': whole('partial'), 'left-lower-leg-back': whole('partial'), 'left-foot-front': whole('partial'), 'left-foot-back': whole('partial'),
    },
    vignette: {
      site: 'The left lower leg',
      appearance: 'Blisters with a wet, red base underneath.',
      sensation: 'Severe pain.',
      capillaryRefill: 'Blanches and refills.',
      answer: 'partial',
      explanation: 'Blistering with a moist, painful base that refills is partial thickness.',
    },
    teachingPoint: 'Each whole leg is 18%. On this chart the lower leg and foot together are half of that: 9% a side.',
  },
  {
    id: 'flash-burn',
    title: 'Flash burn to the face, chest and arms',
    stem: 'A synthetic adult was caught by a flash of flame while lighting a barbecue with fuel. The face, the front of the neck, the whole chest and the front of both whole arms (palms included) are burned.',
    map: {
      'head-front': whole('partial'), 'neck-front': whole('partial'), chest: whole('full'),
      'right-upper-arm-front': whole('partial'), 'right-forearm-front': whole('partial'), 'right-hand-front': whole('partial'),
      'left-upper-arm-front': whole('partial'), 'left-forearm-front': whole('partial'), 'left-hand-front': whole('partial'),
    },
    vignette: {
      site: 'The centre of the chest',
      appearance: 'Waxy white and dry, with a charred patch. No blisters.',
      sensation: 'No feeling to pinprick.',
      capillaryRefill: 'No blanching; no refill.',
      answer: 'full',
      explanation: 'Waxy, dry, charred and insensate skin that does not blanch is full thickness.',
    },
    teachingPoint: 'The front of the head and neck is 4.5%, the chest 9% and the front of each arm 4.5%. Burns of the face and neck after a flame or flash raise the question of airway and inhalation injury, which matters more than the percentage: see [[cond.thermal-burns]].',
  },
  {
    id: 'oil-splashes',
    title: 'Scattered splashes of hot oil',
    stem: 'A synthetic adult was splashed with hot cooking oil. There are separate blistered patches on the left forearm, the abdomen and the front of the left thigh. Laid side by side, the patches would be covered by about five of the patient\'s own hands (palm and fingers).',
    map: {},
    palmPatches: { count: 5, where: 'left forearm, abdomen and front of the left thigh' },
    vignette: {
      site: 'The largest patch, on the thigh',
      appearance: 'A tense blister; the skin around it is red.',
      sensation: 'Painful.',
      capillaryRefill: 'The base blanches and refills quickly.',
      answer: 'partial',
      explanation: 'Blistering makes this at least partial thickness. The red, unblistered skin around the blister is superficial and is not counted.',
    },
    teachingPoint: 'For patchy burns the rule of nines overestimates. Use the patient\'s own palm including the fingers as about 1% and count how many it would take to cover the burn.',
  },
];

/** The chart figure for a case: painted sub-regions plus any palm-sized patches */
export function caseAnswer(c: BurnCase): number {
  return round2(countedPercent(c.map) + (c.palmPatches ? palmarEstimate(c.palmPatches.count) : 0));
}

export function gradeDepth(c: BurnCase, chosen: BurnDepth): boolean {
  return c.vignette.answer === chosen;
}

// ── Debrief text (may contain [[id]] links) ──────────────────────────────────────────────────────────────────────────

export const DEBRIEF: { title: string; points: string[] }[] = [
  {
    title: 'What is counted',
    points: [
      'Count partial-thickness and full-thickness burns only. Simple redness without blistering (a superficial burn) is left out of the percentage.',
      'Depth is a judgement from appearance, sensation and capillary refill, and it can change over the first days as the injured zones of the burn recover or progress: see [[phys.burn-response]]. Early estimates of depth are often revised.',
      'Estimates of area made at the scene differ from later ones, in both directions. Write down how the figure was reached and expect it to be redone on a chart: see [[proc.burn-assessment]].',
    ],
  },
  {
    title: 'The palmar method for patchy burns',
    points: [
      `The patient's own palm including the fingers covers about ${PALM_WITH_FINGERS_PERCENT}% of their body surface. The palm alone is roughly half of that.`,
      'Use the patient\'s hand, not yours: it scales with the patient\'s size.',
      'It suits small or scattered burns. For very large burns it is quicker to estimate the unburned skin the same way and subtract from 100%.',
    ],
  },
  {
    title: 'Why adult proportions do not apply to children',
    points: [
      'A baby\'s head is a much larger share of the body surface than an adult\'s, and the legs are a smaller share. The proportions move towards the adult pattern through childhood.',
      'Using the adult rule of nines on a small child therefore underestimates head burns and overestimates leg burns. An age-adjusted chart (the Lund and Browder chart is the usual one) is used instead.',
      'This trainer draws an adult only.',
    ],
  },
  {
    title: 'What this trainer does not do',
    points: [
      'It does not calculate fluid volumes or rates for anyone. The burned percentage is one input to fluid planning in larger burns; the ideas behind the formulas are on [[proc.burn-fluid-resuscitation]].',
      'The percentage is only part of the assessment. The airway, the cause, burns right round a limb or the chest, and burns of the face, hands, feet, perineum and joints matter whatever the figure: see [[cond.thermal-burns]] and [[proc.burn-dressing]].',
      'The finer sub-region figures on this chart are a teaching split of the rule of nines, not a published chart.',
    ],
  },
];

export const SEE_ALSO = ['proc.burn-assessment', 'cond.thermal-burns', 'phys.burn-response', 'proc.burn-fluid-resuscitation', 'proc.burn-dressing', 'cond.sunburn'];

export const BURN_TRAINER_SOURCES = ['src.burn-care-isbi-2016', 'src.atls-10'];

export const TEACHING_BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

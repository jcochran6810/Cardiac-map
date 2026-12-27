/**
 * Fracture description trainer: generator, wording and scoring (pure, no React).
 *
 * A TEACHING MODEL. It draws SCHEMATIC long-bone fractures (flat outlines, not radiographs) from a
 * few parameters and compares a learner's description with those parameters. Every number below is
 * a drawing constant chosen so the picture reads clearly on a phone; none is a clinical measurement
 * or threshold. The tool does not train radiograph reporting and does not guide treatment.
 *
 * What the model leaves out is listed in MODEL_LIMITS (shown in the tool).
 */

// ── Vocabulary ──────────────────────────────────────────────────────────────

export type Bone = 'humerus' | 'radius' | 'femur' | 'tibia' | 'fibula';
export type FractureSite = 'proximal' | 'shaft' | 'distal' | 'intra-articular';
export type FracturePattern = 'transverse' | 'oblique' | 'spiral' | 'comminuted' | 'segmental' | 'greenstick' | 'avulsion';
export type Displacement = 'none' | 'partial' | 'complete';
export type Skin = 'closed' | 'open';
export type BoneEnd = 'proximal' | 'distal';

export const BONES: Bone[] = ['humerus', 'radius', 'femur', 'tibia', 'fibula'];
export const SITES: FractureSite[] = ['proximal', 'shaft', 'distal', 'intra-articular'];
export const PATTERNS: FracturePattern[] = ['transverse', 'oblique', 'spiral', 'comminuted', 'segmental', 'greenstick', 'avulsion'];
export const DISPLACEMENTS: Displacement[] = ['none', 'partial', 'complete'];
export const SKINS: Skin[] = ['closed', 'open'];

/** The parameters a drawing is generated from */
export interface FractureParams {
  site: FractureSite;
  pattern: FracturePattern;
  displacement: Displacement;
  /** tilt of the distal fragment, degrees (0 = straight) */
  angulationDeg: number;
  shortening: boolean;
  /** which end of the bone an intra-articular fracture is drawn at (ignored for the other sites) */
  articularEnd: BoneEnd;
}

/** What the learner is asked to say about a drawing */
export interface FractureDescription {
  site: FractureSite;
  pattern: FracturePattern;
  displacement: Displacement;
  angulated: boolean;
  shortened: boolean;
  skin: Skin;
}
export type DescriptionField = keyof FractureDescription;
export const DESCRIPTION_FIELDS: DescriptionField[] = ['site', 'pattern', 'displacement', 'angulated', 'shortened', 'skin'];

// ── Model constants (drawing constants, not clinical thresholds) ────────────

/** Base drawing area, SVG user units. The view grows if displaced fragments leave it. */
export const VIEW = { width: 200, height: 340 };
/** The schematic bone: upright, proximal end at the top */
export const BONE_GEOMETRY = {
  centerX: 100,
  top: 30,
  bottom: 310,
  shaftHalfWidth: 13,
  endHalfWidth: 27,
  /** length of each widened end */
  flareLength: 46,
  /** how far the joint surface bulges past the end */
  capDome: 7,
};
/** Height of the fracture centre for each site */
export const SITE_LEVEL: Record<Exclude<FractureSite, 'intra-articular'>, number> = { proximal: 88, shaft: 170, distal: 252 };
/** Sideways shift of the distal fragment as a fraction of the shaft width */
export const DISPLACEMENT_FRACTION: Record<Displacement, number> = { none: 0, partial: 0.4, complete: 1.15 };
/** Overlap drawn when a fracture is shortened */
export const SHORTENING_UNITS = 16;
/** Smallest tilt the model calls "angulated" (below this the drawing looks straight) */
export const ANGULATION_VISIBLE_DEG = 5;
export const MAX_ANGULATION_DEG = 40;
export const ANGULATION_STEP_DEG = 5;
/** A greenstick fracture is drawn bent by at least this much, or it could not be seen */
export const GREENSTICK_MIN_ANGLE_DEG = 10;
/**
 * Half the height an oblique line climbs across the bone. Across the 26-unit shaft the line climbs 30 units, so it lies
 * about 50° from the transverse plane, which is about 40° from the long axis (see `obliqueAngleToLongAxisDeg`).
 */
export const OBLIQUE_HALF_RISE = 15;
/** The angle, in degrees, between the drawn oblique break line and the long axis of the shaft */
export function obliqueAngleToLongAxisDeg(): number {
  return (Math.atan2(2 * BONE_GEOMETRY.shaftHalfWidth, 2 * OBLIQUE_HALF_RISE) * 180) / Math.PI;
}
/** Half the height of the long S-curved line used for a spiral fracture */
export const SPIRAL_HALF_RISE = 36;
/** Half the height of the shattered zone of a comminuted fracture */
export const COMMINUTED_HALF_ZONE = 14;
/** Half the length of the free middle piece of a segmental fracture */
export const SEGMENT_HALF_LENGTH = 38;
/** Thickness of an avulsed chip, and how far it is pulled away */
export const AVULSION_THICKNESS = 7;
export const AVULSION_PULL: Record<Displacement, { dx: number; dy: number }> = {
  none: { dx: 0, dy: 0 }, partial: { dx: 5, dy: 3 }, complete: { dx: 12, dy: 8 },
};
/** Step in the joint surface for an intra-articular fragment */
export const ARTICULAR_STEP: Record<Displacement, { dx: number; dy: number }> = {
  none: { dx: 0, dy: 0 }, partial: { dx: 2, dy: 4 }, complete: { dx: 6, dy: 10 },
};
const EDGE_STEP = 6;
const VIEW_PADDING = 10;

/**
 * Which patterns the DRAWING can show at each site. This is a limit of the schematic, not a
 * statement about where fractures can occur.
 */
export const PATTERNS_BY_SITE: Record<FractureSite, FracturePattern[]> = {
  proximal: ['transverse', 'oblique', 'spiral', 'comminuted', 'avulsion'],
  shaft: ['transverse', 'oblique', 'spiral', 'comminuted', 'segmental', 'greenstick'],
  distal: ['transverse', 'oblique', 'spiral', 'comminuted', 'greenstick', 'avulsion'],
  'intra-articular': ['oblique', 'comminuted'],
};

export const TEACHING_BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';
export const SCHEMATIC_NOTE =
  'These are schematic teaching drawings generated from a few parameters, not radiographs. They practice the vocabulary of fracture description; they do not train radiograph reporting and do not guide treatment.';
export const MODEL_LIMITS: string[] = [
  'One generic long bone stands in for every bone; real bones differ in shape and each has its own named fracture types.',
  'One flat view. Real description needs at least two views at right angles, and rotation cannot be judged from a single flat drawing, so rotation is left out.',
  'Displacement, angulation and shortening are shown in fixed steps; their direction (for example dorsal or medial) and their measurement in degrees or millimeters are left out.',
  'Children’s growth-plate injuries, dislocations, joint-specific classifications and grading of open fractures are left out.',
  'Soft tissue is not drawn. Open or closed comes only from the written wound description, and nerve and blood-vessel status is not modeled at all.',
  'The mechanism named for each pattern is the typical one; real fractures often result from mixed forces.',
];
/** Sources for the vocabulary (ids in the platform source register) */
export const FRACTURE_SOURCES: string[] = ['src.openstax-ap2e', 'src.atls-10'];
export const RELATED_PAGES: string[] = [
  'cond.fracture', 'cond.open-fracture', 'phys.fracture-healing', 'proc.skeletal-radiography',
  'proc.limb-neurovascular-assessment', 'proc.splinting', 'tool.neurovascular-exam-trainer',
];

// ── Explanations ────────────────────────────────────────────────────────────

export interface TermInfo { label: string; meaning: string }

export const SITE_INFO: Record<FractureSite, TermInfo> = {
  proximal: { label: 'Proximal', meaning: 'In the end of the bone nearer the trunk, without reaching the joint surface.' },
  shaft: { label: 'Shaft', meaning: 'In the long middle part of the bone (the diaphysis).' },
  distal: { label: 'Distal', meaning: 'In the end of the bone farther from the trunk, without reaching the joint surface.' },
  'intra-articular': {
    label: 'Intra-articular',
    meaning: 'The fracture line runs into the joint surface. A step in that surface matters because the joint cartilage ([[anat.articular-cartilage]]) heals poorly.',
  },
};

export interface PatternInfo extends TermInfo {
  /** how it looks in these schematic drawings */
  looks: string;
  /** the force the pattern typically suggests */
  mechanism: string;
}

export const PATTERN_INFO: Record<FracturePattern, PatternInfo> = {
  transverse: {
    label: 'Transverse',
    meaning: 'A single line straight across the bone, at about a right angle to its long axis.',
    looks: 'One short line straight across.',
    mechanism: 'Typically a direct blow or a bending force applied at one point. A transverse break after trivial force, or after weeks of repeated loading, raises the question of weak bone ([[cond.pathological-fracture]]) or a [[cond.stress-fracture]].',
  },
  oblique: {
    label: 'Oblique',
    meaning: 'A single straight line running at a slant across the bone.',
    looks: 'One short, straight, slanted line.',
    mechanism: 'Typically bending combined with a load along the bone (an angled force). The slanted ends can slide past each other, so oblique fractures tend to shorten.',
  },
  spiral: {
    label: 'Spiral',
    meaning: 'A long line that winds around the bone, leaving long pointed ends.',
    looks: 'One long S-curved line, much longer than the bone is wide.',
    mechanism: 'Typically a twisting force with the hand or foot held still, for example a ski that does not release. The long sharp ends can damage nearby soft tissue.',
  },
  comminuted: {
    label: 'Comminuted',
    meaning: 'The bone is broken into three or more pieces at one level.',
    looks: 'Several small pieces lying between the two main fragments.',
    mechanism: 'Typically high energy (a crush, a high-speed crash, a fall from height), or lower energy in weak bone ([[cond.osteoporosis]]). Expect more soft-tissue injury and slower [[phys.fracture-healing]].',
  },
  segmental: {
    label: 'Segmental',
    meaning: 'Two separate breaks in the same bone, leaving a free middle piece.',
    looks: 'Two break lines well apart, with an intact length of shaft between them.',
    mechanism: 'Typically high energy. The free piece may lose much of its blood supply, so healing can be slow.',
  },
  greenstick: {
    label: 'Greenstick',
    meaning: 'An incomplete fracture of a child’s flexible bone: one side breaks, the other side bends but stays in one piece.',
    looks: 'A wedge-shaped gap on one side only; the other side of the bone stays joined, and the bone is bent.',
    mechanism: 'A bending force on a child’s bone, often a fall on an outstretched hand. Children’s bones also break at the growth plate ([[cond.growth-plate-injury]]), which this tool does not draw.',
  },
  avulsion: {
    label: 'Avulsion',
    meaning: 'A small piece of bone is pulled off where a tendon or ligament attaches.',
    looks: 'A small chip at the side of one end of the bone; the rest of the bone is whole.',
    mechanism: 'A sudden strong pull by a muscle through its tendon, or by a ligament when a joint is forced the wrong way (for example an ankle that rolls over). The chip marks an injury to that tendon or ligament ([[cond.sprain]]).',
  },
};

export const DISPLACEMENT_INFO: Record<Displacement, TermInfo> = {
  none: { label: 'Undisplaced', meaning: 'The fragments still sit in their normal position.' },
  partial: { label: 'Partly displaced', meaning: 'The fragments have shifted but the broken surfaces still touch.' },
  complete: { label: 'Completely displaced', meaning: 'The fragments have shifted so far that the broken surfaces no longer meet (also called "off-ended").' },
};
export const ANGULATION_INFO: Record<'yes' | 'no', TermInfo> = {
  yes: { label: 'Angulated', meaning: 'The fragment beyond the break is tilted, so the bone is no longer straight.' },
  no: { label: 'Not angulated', meaning: 'The long axes of the fragments stay parallel.' },
};
export const SHORTENING_INFO: Record<'yes' | 'no', TermInfo> = {
  yes: { label: 'Shortened', meaning: 'The fragments overlap, pulled past each other by muscle, so the bone is shorter overall.' },
  no: { label: 'Not shortened', meaning: 'The fragments do not overlap; the bone keeps its length.' },
};
export const SKIN_INFO: Record<Skin, TermInfo> = {
  closed: { label: 'Closed', meaning: 'The skin over the fracture is intact.' },
  open: {
    label: 'Open',
    meaning: 'A wound connects the fracture with the outside. Any wound near a fracture is treated as an [[cond.open-fracture]] until proven otherwise.',
  },
};
/** Pairs that learners commonly mix up, with the feature that separates them */
export const PATTERN_CONFUSIONS: { pair: [FracturePattern, FracturePattern]; hint: string }[] = [
  { pair: ['oblique', 'spiral'], hint: 'Oblique is a short straight slant; spiral is a long curved line from twisting.' },
  { pair: ['comminuted', 'segmental'], hint: 'Comminuted: several small pieces at one level. Segmental: two separate breaks with a length of intact shaft between them.' },
  { pair: ['transverse', 'oblique'], hint: 'Transverse runs straight across; oblique runs at a clear slant.' },
  { pair: ['transverse', 'greenstick'], hint: 'In a greenstick fracture the line stops part-way: one side of the bone stays joined.' },
  { pair: ['oblique', 'avulsion'], hint: 'An avulsion is a small chip at a tendon or ligament attachment; the main bone is still whole.' },
];

// ── Rules: which combinations the drawing supports ──────────────────────────

/** Fragments can only override when their ends no longer block each other */
export function shorteningPossible(pattern: FracturePattern, displacement: Displacement, site: FractureSite): boolean {
  if (site === 'intra-articular' || pattern === 'greenstick' || pattern === 'avulsion') return false;
  if (displacement === 'complete') return true;
  return displacement === 'partial' && (pattern === 'oblique' || pattern === 'spiral' || pattern === 'comminuted');
}

export function angulationPossible(pattern: FracturePattern, site: FractureSite): boolean {
  return site !== 'intra-articular' && pattern !== 'avulsion';
}

export const DEFAULT_PARAMS: FractureParams = {
  site: 'shaft', pattern: 'transverse', displacement: 'none', angulationDeg: 0, shortening: false, articularEnd: 'distal',
};

/**
 * Turn any parameter set into one the drawing supports, and say what was changed and why.
 * Idempotent: normalising a normalised set changes nothing.
 */
export function normalizeFracture(input: FractureParams): { params: FractureParams; notes: string[] } {
  const p: FractureParams = { ...input };
  const notes: string[] = [];
  if (PATTERNS_BY_SITE[p.site].indexOf(p.pattern) < 0) {
    const fallback = PATTERNS_BY_SITE[p.site].indexOf('transverse') >= 0 ? 'transverse' : 'oblique';
    notes.push(`This drawing cannot show a ${PATTERN_INFO[p.pattern].label.toLowerCase()} fracture at the ${SITE_INFO[p.site].label.toLowerCase()} site, so it shows ${fallback} instead.`);
    p.pattern = fallback;
  }
  let angle = Math.round(Number.isFinite(p.angulationDeg) ? p.angulationDeg : 0);
  angle = Math.max(0, Math.min(MAX_ANGULATION_DEG, angle));
  if (p.pattern === 'greenstick') {
    if (p.displacement !== 'none') { notes.push('A greenstick fracture is incomplete: one side of the bone is still joined, so it cannot be displaced. It can only bend.'); p.displacement = 'none'; }
    if (angle < GREENSTICK_MIN_ANGLE_DEG) { notes.push(`A greenstick fracture is drawn bent by at least ${GREENSTICK_MIN_ANGLE_DEG}°, otherwise the break could not be seen.`); angle = GREENSTICK_MIN_ANGLE_DEG; }
  }
  if (!angulationPossible(p.pattern, p.site) && angle !== 0) {
    notes.push(p.pattern === 'avulsion'
      ? 'The main bone is whole in an avulsion fracture, so there is nothing to angulate; only the chip moves.'
      : 'For an intra-articular fracture this drawing shows only the step in the joint surface, not angulation.');
    angle = 0;
  }
  p.angulationDeg = angle;
  if (p.shortening && !shorteningPossible(p.pattern, p.displacement, p.site)) {
    notes.push(p.site === 'intra-articular' || p.pattern === 'greenstick' || p.pattern === 'avulsion'
      ? 'Shortening is not shown for this kind of fracture.'
      : 'The fragments cannot overlap while their ends still block each other: shortening needs more displacement (or a slanted break).');
    p.shortening = false;
  }
  if (p.site !== 'intra-articular' && p.articularEnd !== 'distal') p.articularEnd = 'distal';
  return { params: p, notes };
}

export const isAngulated = (p: FractureParams) => p.angulationDeg >= ANGULATION_VISIBLE_DEG;

/** The correct description for a drawing (the wound text supplies the skin) */
export function trueDescription(params: FractureParams, skin: Skin): FractureDescription {
  const p = normalizeFracture(params).params;
  return { site: p.site, pattern: p.pattern, displacement: p.displacement, angulated: isAngulated(p), shortened: p.shortening, skin };
}

// ── Geometry ────────────────────────────────────────────────────────────────

export interface Point { x: number; y: number }
export type FragmentRole = 'proximal' | 'distal' | 'middle' | 'piece' | 'chip' | 'articular' | 'whole';
export interface Fragment { id: string; role: FragmentRole; points: Point[]; d: string }
export interface FractureDrawing {
  params: FractureParams;
  fragments: Fragment[];
  /** where the two sides of a greenstick fracture stay joined */
  hinge: Point | null;
  /** height of the fracture centre before any displacement */
  level: number;
  viewBox: { x: number; y: number; width: number; height: number };
}

type Profile = [number, number][];
type Boundary = { kind: 'end'; which: 'top' | 'bottom' } | { kind: 'cut'; y0: number; profile: Profile };
interface Transform { dx: number; dy: number; angleDeg: number; pivot: Point }

const G = BONE_GEOMETRY;
const SHAFT_WIDTH = G.shaftHalfWidth * 2;
const round1 = (n: number) => Math.round(n * 10) / 10;

/** Half the width of the intact bone at height y: a straight shaft that widens smoothly into each end */
export function halfWidth(y: number): number {
  const d = Math.max(0, Math.min(y - G.top, G.bottom - y));
  if (d >= G.flareLength) return G.shaftHalfWidth;
  const u = 1 - d / G.flareLength;
  return G.shaftHalfWidth + (G.endHalfWidth - G.shaftHalfWidth) * (1 - Math.cos(Math.PI * u)) / 2;
}

function capPoint(which: 'top' | 'bottom', t: number): Point {
  const bulge = G.capDome * (1 - t * t);
  return { x: G.centerX + t * G.endHalfWidth, y: which === 'top' ? G.top - bulge : G.bottom + bulge };
}

function profileAt(profile: Profile, t: number): number {
  for (let i = 1; i < profile.length; i++) {
    if (t <= profile[i][0]) {
      const [t0, d0] = profile[i - 1], [t1, d1] = profile[i];
      return d0 + (d1 - d0) * (t - t0) / (t1 - t0);
    }
  }
  return profile[profile.length - 1][1];
}

function cutPoint(y0: number, profile: Profile, t: number): Point {
  const y = y0 + profileAt(profile, t);
  return { x: G.centerX + t * halfWidth(y), y };
}

/** Points of a boundary from the left edge to the right edge */
function boundaryPoints(b: Boundary, from = -1, to = 1): Point[] {
  const ts: number[] = [];
  if (b.kind === 'end') { for (let i = 0; i <= 8; i++) ts.push(from + (to - from) * i / 8); return ts.map((t) => capPoint(b.which, t)); }
  ts.push(from);
  for (const [t] of b.profile) if (t > from && t < to) ts.push(t);
  ts.push(to);
  return ts.map((t) => cutPoint(b.y0, b.profile, t));
}

/** A length of bone between two boundaries (joint surface or break line) */
function section(top: Boundary, bottom: Boundary): Point[] {
  const tp = boundaryPoints(top), bp = boundaryPoints(bottom);
  const pts = tp.slice();
  for (let y = tp[tp.length - 1].y + EDGE_STEP; y < bp[bp.length - 1].y; y += EDGE_STEP) pts.push({ x: G.centerX + halfWidth(y), y });
  for (let i = bp.length - 1; i >= 0; i--) pts.push(bp[i]);
  for (let y = bp[0].y - EDGE_STEP; y > tp[0].y; y -= EDGE_STEP) pts.push({ x: G.centerX - halfWidth(y), y });
  return pts;
}

function applyTransform(points: Point[], t: Transform): Point[] {
  const a = t.angleDeg * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  return points.map((p) => {
    const rx = p.x - t.pivot.x, ry = p.y - t.pivot.y;
    return { x: t.pivot.x + rx * cos - ry * sin + t.dx, y: t.pivot.y + rx * sin + ry * cos + t.dy };
  });
}

export function centroid(points: Point[]): Point {
  let x = 0, y = 0;
  for (const p of points) { x += p.x; y += p.y; }
  return { x: x / points.length, y: y / points.length };
}

function shrink(points: Point[], factor: number): Point[] {
  const c = centroid(points);
  return points.map((p) => ({ x: c.x + (p.x - c.x) * factor, y: c.y + (p.y - c.y) * factor }));
}

const mirror = (points: Point[]): Point[] => points.map((p) => ({ x: p.x, y: G.top + G.bottom - p.y }));

function fragment(id: string, role: FragmentRole, points: Point[]): Fragment {
  const pts = points.map((p) => ({ x: round1(p.x), y: round1(p.y) }));
  return { id, role, points: pts, d: `M${pts.map((p) => `${p.x} ${p.y}`).join('L')}Z` };
}

const TOP_END: Boundary = { kind: 'end', which: 'top' };
const BOTTOM_END: Boundary = { kind: 'end', which: 'bottom' };

const CUT_PROFILE: Record<'transverse' | 'oblique' | 'spiral', Profile> = {
  transverse: [[-1, -1], [-0.3, 1.5], [0.3, -1.5], [1, 1]],
  oblique: [[-1, -OBLIQUE_HALF_RISE], [1, OBLIQUE_HALF_RISE]],
  spiral: [[-1, -SPIRAL_HALF_RISE], [-0.5, -SPIRAL_HALF_RISE * 0.82], [-0.15, -SPIRAL_HALF_RISE * 0.33], [0.15, SPIRAL_HALF_RISE * 0.33], [0.5, SPIRAL_HALF_RISE * 0.82], [1, SPIRAL_HALF_RISE]],
};
/** a clean straight crack, so the joined side reads as one piece */
const GREENSTICK_PROFILE: Profile = [[-1, 0], [1, 0]];
const COMMINUTED_UPPER: Profile = [[-1, -6], [-0.25, 4], [0.35, -5], [1, 3]];
const COMMINUTED_LOWER: Profile = [[-1, 4], [-0.25, -4], [0.35, 6], [1, -3]];
const COMMINUTED_BREAKS = [-1, -0.25, 0.35, 1];
const SEGMENT_UPPER: Profile = [[-1, -5], [1, 5]];
const SEGMENT_LOWER: Profile = [[-1, 4], [1, -4]];

function twoPart(p: FractureParams, level: number, profile: Profile, hingeAtCortex: boolean): { fragments: Fragment[]; hinge: Point | null } {
  const cut: Boundary = { kind: 'cut', y0: level, profile };
  const hinge = hingeAtCortex ? cutPoint(level, profile, -1) : null;
  const move: Transform = {
    dx: DISPLACEMENT_FRACTION[p.displacement] * SHAFT_WIDTH,
    dy: p.shortening ? -SHORTENING_UNITS : 0,
    angleDeg: p.angulationDeg,
    pivot: hinge ?? { x: G.centerX, y: level },
  };
  return {
    fragments: [fragment('proximal', 'proximal', section(TOP_END, cut)), fragment('distal', 'distal', applyTransform(section(cut, BOTTOM_END), move))],
    hinge: hinge ? { x: round1(hinge.x), y: round1(hinge.y) } : null,
  };
}

function comminuted(p: FractureParams, level: number): Fragment[] {
  const upper: Boundary = { kind: 'cut', y0: level - COMMINUTED_HALF_ZONE, profile: COMMINUTED_UPPER };
  const lower: Boundary = { kind: 'cut', y0: level + COMMINUTED_HALF_ZONE, profile: COMMINUTED_LOWER };
  const shift = DISPLACEMENT_FRACTION[p.displacement] * SHAFT_WIDTH, lift = p.shortening ? -SHORTENING_UNITS : 0;
  const out: Fragment[] = [fragment('proximal', 'proximal', section(TOP_END, upper))];
  for (let k = 0; k < COMMINUTED_BREAKS.length - 1; k++) {
    const a = boundaryPoints(upper, COMMINUTED_BREAKS[k], COMMINUTED_BREAKS[k + 1]);
    const b = boundaryPoints(lower, COMMINUTED_BREAKS[k], COMMINUTED_BREAKS[k + 1]);
    const piece = shrink(a.concat(b.reverse()), 0.84);
    out.push(fragment(`piece-${k + 1}`, 'piece', applyTransform(piece, {
      dx: shift * (0.3 + 0.3 * k), dy: lift / 2,
      angleDeg: p.angulationDeg / 2 + (p.displacement === 'none' ? 0 : (k - 1) * 9),
      pivot: centroid(piece),
    })));
  }
  out.push(fragment('distal', 'distal', applyTransform(section(lower, BOTTOM_END), { dx: shift, dy: lift, angleDeg: p.angulationDeg, pivot: { x: G.centerX, y: level } })));
  return out;
}

function segmental(p: FractureParams, level: number): Fragment[] {
  const upper: Boundary = { kind: 'cut', y0: level - SEGMENT_HALF_LENGTH, profile: SEGMENT_UPPER };
  const lower: Boundary = { kind: 'cut', y0: level + SEGMENT_HALF_LENGTH, profile: SEGMENT_LOWER };
  const shift = DISPLACEMENT_FRACTION[p.displacement] * SHAFT_WIDTH, lift = p.shortening ? -SHORTENING_UNITS : 0;
  return [
    fragment('proximal', 'proximal', section(TOP_END, upper)),
    fragment('middle', 'middle', applyTransform(section(upper, lower), { dx: shift, dy: lift / 2, angleDeg: p.angulationDeg / 2, pivot: { x: G.centerX, y: level - SEGMENT_HALF_LENGTH } })),
    fragment('distal', 'distal', applyTransform(section(lower, BOTTOM_END), { dx: 0, dy: lift, angleDeg: p.angulationDeg, pivot: { x: G.centerX, y: level + SEGMENT_HALF_LENGTH } })),
  ];
}

/** Built at the distal end; mirrored for the proximal end */
function avulsion(p: FractureParams, end: BoneEnd): Fragment[] {
  const y1 = G.bottom - 32, y2 = G.bottom - 8;
  const whole = section(TOP_END, BOTTOM_END).map((pt) => (pt.x > G.centerX && pt.y >= y1 && pt.y <= y2 ? { x: pt.x - AVULSION_THICKNESS, y: pt.y } : pt));
  const outer: Point[] = [], inner: Point[] = [];
  for (let y = y1; y <= y2; y += EDGE_STEP) { outer.push({ x: G.centerX + halfWidth(y), y }); inner.push({ x: G.centerX + halfWidth(y) - AVULSION_THICKNESS, y }); }
  const pull = AVULSION_PULL[p.displacement];
  const chip = applyTransform(shrink(outer.concat(inner.reverse()), 0.9), { dx: pull.dx, dy: pull.dy, angleDeg: 0, pivot: { x: 0, y: 0 } });
  const flip = (pts: Point[]) => (end === 'proximal' ? mirror(pts) : pts);
  return [fragment('whole', 'whole', flip(whole)), fragment('chip', 'chip', flip(chip))];
}

/** A split running from the side of the bone into the joint surface. Built distally; mirrored for the proximal end. */
function articular(p: FractureParams, end: BoneEnd): Fragment[] {
  const ys = G.bottom - 52, tSplit = 0.1, tWedge = -0.25;
  const many = p.pattern === 'comminuted';
  const start: Point = { x: G.centerX + halfWidth(ys), y: ys };
  const finish = capPoint('bottom', tSplit);
  const wedgeTip: Point = { x: G.centerX - 3, y: G.bottom - 20 };
  const main: Point[] = boundaryPoints(TOP_END);
  for (let y = main[main.length - 1].y + EDGE_STEP; y < ys; y += EDGE_STEP) main.push({ x: G.centerX + halfWidth(y), y });
  main.push(start);
  // with several pieces, a wedge of joint surface next to the split is also broken off the main bone
  const tMain = many ? tWedge : tSplit;
  if (many) main.push(wedgeTip);
  for (let i = 0; i <= 6; i++) main.push(capPoint('bottom', tMain + (-1 - tMain) * i / 6));
  for (let y = G.bottom - EDGE_STEP; y > G.top; y -= EDGE_STEP) main.push({ x: G.centerX - halfWidth(y), y });

  const rightEdge = (from: number, to: number): Point[] => {
    const pts: Point[] = [];
    for (let y = from; y < to; y += EDGE_STEP) pts.push({ x: G.centerX + halfWidth(y), y });
    return pts;
  };
  const cap: Point[] = [];
  for (let i = 0; i <= 5; i++) cap.push(capPoint('bottom', 1 + (tSplit - 1) * i / 5));
  const step = ARTICULAR_STEP[p.displacement];
  const still = { x: 0, y: 0 };
  const flip = (pts: Point[]) => (end === 'proximal' ? mirror(pts) : pts);
  const out: Fragment[] = [fragment('main', 'whole', flip(main))];
  if (many) {
    const ym = G.bottom - 24, s = (ym - start.y) / (finish.y - start.y);
    const mid: Point = { x: start.x + (finish.x - start.x) * s, y: ym };
    const upper = shrink(rightEdge(ys, ym).concat([{ x: G.centerX + halfWidth(ym), y: ym }, mid]), 0.9);
    const lower = shrink(rightEdge(ym, G.bottom).concat(cap, [mid]), 0.9);
    out.push(fragment('articular-1', 'articular', flip(applyTransform(upper, { dx: step.dx + 2, dy: step.dy / 2, angleDeg: p.displacement === 'none' ? 0 : -8, pivot: centroid(upper) }))));
    out.push(fragment('articular-2', 'articular', flip(applyTransform(lower, { dx: step.dx, dy: step.dy, angleDeg: 0, pivot: still }))));
    const wedge = shrink([finish, capPoint('bottom', tWedge), wedgeTip], 0.9);
    out.push(fragment('articular-3', 'articular', flip(applyTransform(wedge, { dx: -step.dx / 3, dy: step.dy * 0.7, angleDeg: 0, pivot: still }))));
  } else {
    out.push(fragment('articular-1', 'articular', flip(applyTransform(rightEdge(ys, G.bottom).concat(cap), { dx: step.dx, dy: step.dy, angleDeg: 0, pivot: still }))));
  }
  return out;
}

export function drawingBounds(fragments: Fragment[]): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const f of fragments) for (const p of f.points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}

/** Generate the schematic drawing for a parameter set (normalised first) */
export function drawFracture(input: FractureParams): FractureDrawing {
  const p = normalizeFracture(input).params;
  const end: BoneEnd = p.site === 'intra-articular' ? p.articularEnd : p.site === 'proximal' ? 'proximal' : 'distal';
  const level = p.site === 'intra-articular' ? (end === 'proximal' ? G.top + 26 : G.bottom - 26) : SITE_LEVEL[p.site];
  let fragments: Fragment[];
  let hinge: Point | null = null;
  if (p.site === 'intra-articular') fragments = articular(p, end);
  else if (p.pattern === 'avulsion') fragments = avulsion(p, end);
  else if (p.pattern === 'comminuted') fragments = comminuted(p, level);
  else if (p.pattern === 'segmental') fragments = segmental(p, level);
  else {
    const profile = p.pattern === 'greenstick' ? GREENSTICK_PROFILE : CUT_PROFILE[p.pattern as 'transverse' | 'oblique' | 'spiral'];
    const made = twoPart(p, level, profile, p.pattern === 'greenstick');
    fragments = made.fragments;
    hinge = made.hinge;
  }
  const b = drawingBounds(fragments);
  const x0 = Math.floor(Math.min(0, b.minX - VIEW_PADDING)), y0 = Math.floor(Math.min(0, b.minY - VIEW_PADDING));
  const x1 = Math.ceil(Math.max(VIEW.width, b.maxX + VIEW_PADDING)), y1 = Math.ceil(Math.max(VIEW.height, b.maxY + VIEW_PADDING));
  return { params: p, fragments, hinge, level, viewBox: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } };
}

// ── Words ───────────────────────────────────────────────────────────────────

const SITE_WORDS: Record<Exclude<FractureSite, 'intra-articular'>, string> = {
  proximal: 'the upper (proximal) end', shaft: 'the middle of the shaft', distal: 'the lower (distal) end',
};

/**
 * A text alternative for the drawing that describes the SHAPES without naming the answer, so a
 * learner who cannot see the drawing can still do the exercise.
 */
export function geometryDescription(input: FractureParams): string {
  const p = normalizeFracture(input).params;
  const parts: string[] = ['Schematic long bone drawn upright with the proximal end at the top.'];
  if (p.site === 'intra-articular') {
    const where = p.articularEnd === 'proximal' ? 'upper' : 'lower';
    parts.push(p.pattern === 'comminuted'
      ? `At the ${where} end, break lines run from the side of the bone into the joint surface and split that end into several pieces.`
      : `At the ${where} end, one slanted break line runs from the side of the bone into the joint surface and splits off a corner of that end.`);
    parts.push(p.displacement === 'none' ? 'The joint surface is still level.'
      : p.displacement === 'partial' ? 'The split piece has moved a little, leaving a small step in the joint surface.'
        : 'The split piece has moved well away, leaving a large step and gap in the joint surface.');
    return parts.join(' ');
  }
  const where = SITE_WORDS[p.site];
  if (p.pattern === 'avulsion') {
    parts.push(`A small chip of bone is separated from the side of ${where}; the rest of the bone is in one piece.`);
    parts.push(p.displacement === 'none' ? 'The chip still sits in its bed.' : p.displacement === 'partial' ? 'The chip is pulled a little away from its bed.' : 'The chip is pulled well away from its bed.');
    return parts.join(' ');
  }
  if (p.pattern === 'greenstick') {
    parts.push(`At ${where} a break opens as a wedge-shaped gap on one side only; on the other side the bone is still joined. The bone is bent there by about ${p.angulationDeg} degrees.`);
    return parts.join(' ');
  }
  const line: Record<'transverse' | 'oblique' | 'spiral' | 'comminuted' | 'segmental', string> = {
    transverse: `One short break line crosses ${where} at a right angle to the long axis.`,
    oblique: `One short, straight break line crosses ${where} at a slant of about ${Math.round(obliqueAngleToLongAxisDeg() / 10) * 10} degrees to the long axis.`,
    spiral: `One long S-curved break line crosses ${where}; it is almost three times as long as the bone is wide and leaves long pointed ends.`,
    comminuted: `At ${where} the bone is in several pieces: three small pieces lie between the two main fragments.`,
    segmental: `Two separate break lines cross the shaft, well apart, with an unbroken length of shaft between them.`,
  };
  parts.push(line[p.pattern as keyof typeof line]);
  const moved = p.pattern === 'segmental' ? 'The middle piece' : 'The lower fragment';
  parts.push(p.displacement === 'none' ? 'The fragments have not shifted sideways.'
    : p.displacement === 'partial' ? `${moved} is shifted sideways by less than half the width of the bone; the broken surfaces still touch.`
      : `${moved} is shifted sideways by more than the full width of the bone; the broken surfaces no longer meet.`);
  parts.push(isAngulated(p) ? `The lower fragment is tilted by about ${p.angulationDeg} degrees.` : 'The fragments are in a straight line, not tilted.');
  parts.push(p.shortening ? 'The fragments overlap, so the bone is shorter overall.' : 'The fragments do not overlap.');
  return parts.join(' ');
}

export function placeName(bone: Bone, site: FractureSite, articularEnd: BoneEnd): string {
  if (site === 'shaft') return `shaft of the ${bone}`;
  return `${site === 'intra-articular' ? articularEnd : site} ${bone}`;
}

/** The model one-sentence handover: skin, pattern, place, then position */
export function handoverSentence(bone: Bone, d: FractureDescription, articularEnd: BoneEnd = 'distal'): string {
  const skin = SKIN_INFO[d.skin].label;
  const pattern = PATTERN_INFO[d.pattern].label.toLowerCase();
  const joint = d.site === 'intra-articular' ? ', intra-articular' : '';
  const position = d.displacement === 'none' && !d.angulated && !d.shortened
    ? 'undisplaced'
    : [DISPLACEMENT_INFO[d.displacement].label.toLowerCase(), d.angulated ? 'angulated' : 'not angulated', d.shortened ? 'shortened' : 'not shortened'].join(', ');
  return `${skin} ${pattern}${joint} fracture of the ${placeName(bone, d.site, articularEnd)}, ${position}.`;
}

/** What a real handover adds that this drawing cannot show */
export const HANDOVER_ADDS =
  'A real handover also gives the side, the mechanism, and the nerve and blood-vessel status beyond the injury ([[proc.limb-neurovascular-assessment]]), before and after any [[proc.splinting]].';

export function valueLabel(field: DescriptionField, value: FractureDescription[DescriptionField]): string {
  switch (field) {
    case 'site': return SITE_INFO[value as FractureSite].label;
    case 'pattern': return PATTERN_INFO[value as FracturePattern].label;
    case 'displacement': return DISPLACEMENT_INFO[value as Displacement].label;
    case 'angulated': return ANGULATION_INFO[value ? 'yes' : 'no'].label;
    case 'shortened': return SHORTENING_INFO[value ? 'yes' : 'no'].label;
    default: return SKIN_INFO[value as Skin].label;
  }
}

function valueMeaning(field: DescriptionField, value: FractureDescription[DescriptionField]): string {
  switch (field) {
    case 'site': return SITE_INFO[value as FractureSite].meaning;
    case 'pattern': return PATTERN_INFO[value as FracturePattern].meaning;
    case 'displacement': return DISPLACEMENT_INFO[value as Displacement].meaning;
    case 'angulated': return ANGULATION_INFO[value ? 'yes' : 'no'].meaning;
    case 'shortened': return SHORTENING_INFO[value ? 'yes' : 'no'].meaning;
    default: return SKIN_INFO[value as Skin].meaning;
  }
}

export const FIELD_LABEL: Record<DescriptionField, string> = {
  site: 'Site', pattern: 'Pattern', displacement: 'Displacement', angulated: 'Angulation', shortened: 'Shortening', skin: 'Skin',
};

// ── Scoring ─────────────────────────────────────────────────────────────────

export type DescriptionAnswer = Partial<FractureDescription>;
export interface FieldResult {
  field: DescriptionField;
  answered: boolean;
  correct: boolean;
  chosenLabel: string | null;
  correctLabel: string;
  /** why the correct answer is correct (may contain [[links]]) */
  explanation: string;
}
export interface DescriptionScore { fields: FieldResult[]; correct: number; total: number; complete: boolean }

export function confusionHint(a: FracturePattern, b: FracturePattern): string | null {
  for (const c of PATTERN_CONFUSIONS) if ((c.pair[0] === a && c.pair[1] === b) || (c.pair[0] === b && c.pair[1] === a)) return c.hint;
  return null;
}

/** Compare a learner's description with the true one, one point per element */
export function scoreDescription(answer: DescriptionAnswer, truth: FractureDescription): DescriptionScore {
  const fields = DESCRIPTION_FIELDS.map((field): FieldResult => {
    const chosen = answer[field];
    const answered = chosen !== undefined;
    const correct = answered && chosen === truth[field];
    let explanation = valueMeaning(field, truth[field]);
    if (field === 'pattern' && answered && !correct) {
      const hint = confusionHint(chosen as FracturePattern, truth.pattern);
      if (hint) explanation += ` ${hint}`;
    }
    return { field, answered, correct, chosenLabel: answered ? valueLabel(field, chosen as FractureDescription[DescriptionField]) : null, correctLabel: valueLabel(field, truth[field]), explanation };
  });
  return { fields, correct: fields.filter((f) => f.correct).length, total: fields.length, complete: fields.every((f) => f.answered) };
}

// ── Practice cases (synthetic) ──────────────────────────────────────────────

export interface FractureCase {
  id: string;
  bone: Bone;
  /** who and how: a synthetic one-line story */
  story: string;
  /** what the skin over the injury looks like; the learner decides open or closed from this */
  wound: string;
  skin: Skin;
  params: FractureParams;
  /** one teaching point for the debrief (may contain [[links]]) */
  teaching: string;
}

const params = (site: FractureSite, pattern: FracturePattern, displacement: Displacement, angulationDeg: number, shortening: boolean, articularEnd: BoneEnd = 'distal'): FractureParams =>
  ({ site, pattern, displacement, angulationDeg, shortening, articularEnd });

export const FRACTURE_CASES: FractureCase[] = [
  {
    id: 'shin-direct-blow', bone: 'tibia',
    story: 'Adult struck on the shin by a hockey stick.',
    wound: 'The skin is intact, with a bruise and swelling over the shin.',
    skin: 'closed', params: params('shaft', 'transverse', 'none', 0, false),
    teaching: 'A direct blow at one point typically gives a transverse line. "Undisplaced" is still a [[cond.fracture]]: it can shift later if it is not supported.',
  },
  {
    id: 'ski-twist', bone: 'tibia',
    story: 'Adult skier whose ski did not release in a twisting fall.',
    wound: 'The skin is intact; the lower leg is swollen.',
    skin: 'closed', params: params('distal', 'spiral', 'partial', 0, true),
    teaching: 'Twisting with the foot held still gives a long spiral line. Slanted and spiral breaks can slide and shorten even while the surfaces still touch.',
  },
  {
    id: 'motorcycle-thigh', bone: 'femur',
    story: 'Adult thrown from a motorcycle; the thigh is swollen and visibly deformed.',
    wound: 'The skin of the thigh is intact, tense and bruised.',
    skin: 'closed', params: params('shaft', 'oblique', 'complete', 20, true),
    teaching: 'The strong thigh muscles pull the fragments past each other, so a [[cond.femoral-shaft-fracture]] is often shortened. A closed thigh can still hide a large blood loss.',
  },
  {
    id: 'pedestrian-bumper', bone: 'tibia',
    story: 'Adult pedestrian hit on the leg by a car bumper.',
    wound: 'There is a 6 cm wound over the shin with bone visible in it.',
    skin: 'open', params: params('shaft', 'comminuted', 'complete', 15, true),
    teaching: 'Many pieces mean high energy, and bone seen in a wound makes this an [[cond.open-fracture]]: "open" goes first in the handover because it changes the urgency.',
  },
  {
    id: 'child-outstretched-hand', bone: 'radius',
    story: 'Child aged 7 who fell from a climbing frame onto an outstretched hand.',
    wound: 'The skin is intact; the forearm looks bent just above the wrist.',
    skin: 'closed', params: params('distal', 'greenstick', 'none', 20, false),
    teaching: 'A child’s bone bends before it breaks through. A greenstick fracture is incomplete, so it is angulated but not displaced. See also [[cond.growth-plate-injury]].',
  },
  {
    id: 'ankle-roll', bone: 'fibula',
    story: 'Adult who rolled the ankle inward stepping off a curb.',
    wound: 'The skin is intact, with swelling and bruising below the outer ankle.',
    skin: 'closed', params: params('distal', 'avulsion', 'none', 0, false),
    teaching: 'The ligament held and pulled off a chip of bone instead. An avulsion fracture is a ligament or tendon injury with a bony marker ([[cond.sprain]], [[proc.ottawa-rules]]).',
  },
  {
    id: 'crush-two-level', bone: 'tibia',
    story: 'Adult whose leg was trapped under a fallen pallet of bricks.',
    wound: 'A 1 cm puncture wound over the shin, level with the injury, keeps oozing dark blood.',
    skin: 'open', params: params('shaft', 'segmental', 'partial', 0, false),
    teaching: 'A small wound that keeps oozing near a fracture is treated as an [[cond.open-fracture]] until proven otherwise: it may have been made from the inside by a bone end. Two break levels mean high energy.',
  },
  {
    id: 'knee-side-impact', bone: 'tibia',
    story: 'Adult struck on the outer side of the knee by a car bumper.',
    wound: 'The skin is intact; the knee is swollen and tense.',
    skin: 'closed', params: params('intra-articular', 'oblique', 'partial', 0, false, 'proximal'),
    teaching: 'The line reaches the joint surface of the [[anat.knee-joint]], so "intra-articular" is the key word: a step in the surface matters more than the pattern. Blood in the joint gives a rapid [[find.joint-effusion]].',
  },
  {
    id: 'ladder-wrist', bone: 'radius',
    story: 'Adult who fell from a ladder onto the hand.',
    wound: 'The skin is intact; the wrist is swollen and deformed.',
    skin: 'closed', params: params('intra-articular', 'comminuted', 'complete', 0, false, 'distal'),
    teaching: 'Several pieces involving the joint surface: high energy for this bone. Compare the common, simpler [[cond.distal-radius-fracture]], and check the hand ([[proc.limb-neurovascular-assessment]]).',
  },
  {
    id: 'arm-wrestle', bone: 'humerus',
    story: 'Adult who felt a crack in the upper arm while arm wrestling.',
    wound: 'The skin is intact, with swelling of the upper arm.',
    skin: 'closed', params: params('shaft', 'spiral', 'none', 0, false),
    teaching: 'A pure twisting force gives a spiral line. A nerve runs close against the shaft of the humerus, so wrist and finger movement and sensation are checked and recorded ([[proc.limb-neurovascular-assessment]]).',
  },
  {
    id: 'forearm-tented-skin', bone: 'radius',
    story: 'Adult who fell from a bicycle onto the forearm.',
    wound: 'The skin is unbroken but stretched white over a sharp bony point.',
    skin: 'closed', params: params('shaft', 'transverse', 'complete', 25, true),
    teaching: 'Unbroken skin means closed. But skin stretched white over a bone end is under threat and can break down: say so in the handover, because it makes the injury urgent ([[find.limb-deformity]]).',
  },
  {
    id: 'trivial-force-arm', bone: 'humerus',
    story: 'Adult aged 70 with known cancer who felt the upper arm give way near the shoulder while lifting a shopping bag.',
    wound: 'The skin is intact, with mild swelling.',
    skin: 'closed', params: params('proximal', 'transverse', 'none', 0, false),
    teaching: 'The description is simple; the mismatch is the point. A fracture after a force too small to break healthy bone suggests a [[cond.pathological-fracture]], and the mechanism belongs in the handover.',
  },
];

export const CASE_BY_ID: Record<string, FractureCase> = FRACTURE_CASES.reduce((m, c) => { m[c.id] = c; return m; }, {} as Record<string, FractureCase>);

export const caseTruth = (c: FractureCase): FractureDescription => trueDescription(c.params, c.skin);
export const caseHandover = (c: FractureCase): string => handoverSentence(c.bone, caseTruth(c), c.params.articularEnd);

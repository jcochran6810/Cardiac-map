/**
 * Skin lesion describer: the vocabulary of rashes, as data plus small pure functions.
 *
 * Education only. This file teaches WORDS (macule, plaque, vesicle …), not diagnoses: nothing here maps a described
 * rash to a disease, and the quiz never asks for one. Every "patient" is synthetic.
 *
 * WHAT IS MODELED (all of it a simplification):
 *   - Size words switch at one cut-off, SIZE_CUTOFF_MM (10 mm). Textbooks differ: some use SIZE_CUTOFF_ALT_MM (5 mm)
 *     for some pairs. Petechiae are taken as up to PETECHIA_MAX_MM (2 mm); some texts use 3 or 4 mm.
 *   - Four skin tones stand in for a continuous range. For each, three colors say how redness, extra pigment and
 *     blood in the skin tend to look. They are drawing colors chosen for teaching, not measurements.
 *   - Pressing with a glass is drawn as the redness fading by BLANCH_FADE toward the skin color.
 *   - Blanching is reduced to three answers: color from blood inside widened vessels fades under pressure; blood or
 *     pigment lying in the skin does not; for fluid, surface debris and lost skin the test is not the useful one.
 */

// ── Constants ──────────────────────────────────────────────────────────────────────────────────────────────────────

/** Size (greatest diameter, mm) at which the "small" word gives way to the "large" word in this tool */
export const SIZE_CUTOFF_MM = 10;
/** The other cut-off some textbooks use for some pairs (for example vesicle and bulla). Shown, not used for scoring */
export const SIZE_CUTOFF_ALT_MM = 5;
/** Largest dot still called a petechia in this tool, mm (conventions vary from 2 to 4 mm) */
export const PETECHIA_MAX_MM = 2;
/** A single wheal usually fades within this many hours */
export const WHEAL_MAX_HOURS = 24;
/** Range of the size slider in explore mode, mm */
export const SIZE_SLIDER_MIN_MM = 1;
export const SIZE_SLIDER_MAX_MM = 50;
/** Each quiz item asks three things: the term, the distribution word and the blanching answer */
export const POINTS_PER_ITEM = 3;
/** Answer choices offered for the term question */
export const TERM_OPTION_COUNT = 4;
/** localStorage key for the small practice record (best quiz score) */
export const STORAGE_KEY = 'cardiosim.integumentary.skinLesion';

export const TEACHING_BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';
export const NO_DIAGNOSIS_NOTE =
  'A description is not a diagnosis. The same words fit many different causes, so this tool stops at the description and never names a cause.';
export const SIZE_CONVENTION_NOTE =
  `This tool uses one cut-off of ${SIZE_CUTOFF_MM} mm (1 cm). Textbooks differ: some use ${SIZE_CUTOFF_ALT_MM} mm for some pairs. When it matters, write the measured size as well as the word.`;

/** Pages of the platform this tool points to */
export const RELATED_IDS = ['find.rash-morphology', 'find.skin-tone-assessment', 'find.erythema', 'proc.skin-examination', 'anat.epidermis', 'anat.dermis'];
/** The register has no dermatology morphology text; the general anatomy text covers the skin layers drawn here */
export const SOURCE_IDS = ['src.openstax-ap2e'];

// ── Skin tones ─────────────────────────────────────────────────────────────────────────────────────────────────────

export type SkinToneId = 'light' | 'medium' | 'brown' | 'deep';

export interface SkinTone {
  id: SkinToneId;
  label: string;
  /** drawing color of unaffected skin */
  skin: string;
  /** drawing color of inflamed skin (color from widened vessels seen through the epidermis) */
  redness: string;
  /** drawing color of extra melanin pigment */
  pigment: string;
  /** drawing color of blood lying in the skin */
  blood: string;
  rednessWords: string;
  rednessNote: string;
  pigmentNote: string;
  blanchNote: string;
}

export const SKIN_TONES: SkinTone[] = [
  {
    id: 'light', label: 'Light',
    skin: '#f0cdb2', redness: '#e0655a', pigment: '#a87450', blood: '#a3202d',
    rednessWords: 'pink to bright red',
    rednessNote: 'Inflamed skin usually looks pink or red, and the edge of the color change is easy to see.',
    pigmentNote: 'Marks left after inflammation are often pink at first and fade; darker or lighter marks are less striking than on darker skin.',
    blanchNote: 'Blanching is easy to see: pressed skin turns pale, then the color returns.',
  },
  {
    id: 'medium', label: 'Medium',
    skin: '#d3a37d', redness: '#c0483f', pigment: '#8a5a3a', blood: '#84202b',
    rednessWords: 'red to dull red',
    rednessNote: 'Inflamed skin looks red or dull red-brown. Mild redness is easier to miss than on light skin.',
    pigmentNote: 'Darker marks after inflammation are common and can outlast the rash by months.',
    blanchNote: 'Blanching is usually visible; good light and a clear glass or slide help.',
  },
  {
    id: 'brown', label: 'Brown',
    skin: '#9b6744', redness: '#7b3040', pigment: '#5c3820', blood: '#4a1622',
    rednessWords: 'dusky red, red-brown or violet',
    rednessNote: 'Inflamed skin often looks dusky, red-brown or violet rather than red. Compare with the same area on the other side and feel for warmth, swelling and a change in texture.',
    pigmentNote: 'Darker or lighter marks after inflammation are common, obvious and often what the person notices most.',
    blanchNote: 'Blanching is harder to see. Press with a clear glass in good light, and check paler areas such as the palms.',
  },
  {
    id: 'deep', label: 'Dark brown',
    skin: '#5b3926', redness: '#4a2439', pigment: '#2c190f', blood: '#22090f',
    rednessWords: 'purple, gray-violet or simply darker than the skin around it',
    rednessNote: 'Redness may not be visible at all: inflamed skin can look purple, gray-violet or just darker. Rely on warmth, swelling, tenderness, texture and what the person tells you.',
    pigmentNote: 'Darker or lighter marks after inflammation are very noticeable and can last a long time. Loss of pigment stands out strongly.',
    blanchNote: 'Blanching may be impossible to see on the skin. Look where pigment is lighter: the palms, soles, inside the lips and the inner eyelids.',
  },
];

export const TONE_BY_ID: Record<SkinToneId, SkinTone> = SKIN_TONES.reduce((m, t) => { m[t.id] = t; return m; }, {} as Record<SkinToneId, SkinTone>);
export const DEFAULT_TONE: SkinToneId = 'brown';

/** What gives a drawn lesion its color */
export type LesionColorKind = 'redness' | 'pigment' | 'skin' | 'clear-fluid' | 'pus' | 'scale' | 'crust' | 'wound-bed' | 'blood';

/** Colors that do not depend on skin tone: fluid, pus, flakes, dried exudate and the exposed deeper skin (which has no pigment) */
export const FIXED_COLORS = { clearFluid: '#e6f1fb', pus: '#e8db88', scale: '#eef2f6', crust: '#b8862e', woundBed: '#c8544c' } as const;
/** How much of the skin's own color shows through a clear blister, 0 to 1 */
export const FLUID_SHOW_THROUGH = 0.35;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const hex2 = (n: number) => { const s = Math.round(n).toString(16); return s.length < 2 ? `0${s}` : s; };

/** Mix two '#rrggbb' colors: t = 0 gives a, t = 1 gives b */
export function mixHex(a: string, b: string, t: number): string {
  const k = clamp01(t);
  const part = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => hex2(part(a, i) + (part(b, i) - part(a, i)) * k)).join('')}`;
}

/** Drawing color of a lesion on a given skin tone */
export function lesionColor(kind: LesionColorKind, toneId: SkinToneId): string {
  const tone = TONE_BY_ID[toneId];
  switch (kind) {
    case 'redness': return tone.redness;
    case 'pigment': return tone.pigment;
    case 'blood': return tone.blood;
    case 'skin': return tone.skin;
    case 'clear-fluid': return mixHex(FIXED_COLORS.clearFluid, tone.skin, FLUID_SHOW_THROUGH);
    case 'pus': return FIXED_COLORS.pus;
    case 'scale': return FIXED_COLORS.scale;
    case 'crust': return FIXED_COLORS.crust;
    case 'wound-bed': return FIXED_COLORS.woundBed;
  }
}

/** Share of the redness that fades when a blanching lesion is pressed in the drawing, 0 to 1 */
export const BLANCH_FADE = 0.8;

/** Drawing color while a clear glass is pressed on the lesion: only color from blood inside vessels fades */
export function pressedColor(kind: LesionColorKind, toneId: SkinToneId): string {
  const c = lesionColor(kind, toneId);
  return kind === 'redness' ? mixHex(c, TONE_BY_ID[toneId].skin, BLANCH_FADE) : c;
}

/** What pressing shows for this kind of color */
export function pressResult(kind: LesionColorKind): BlanchingId {
  return kind === 'redness' ? 'blanches' : kind === 'pigment' || kind === 'blood' ? 'does-not-blanch' : 'not-useful';
}

/** One sentence on how a lesion's color reads on a tone (used next to the drawing and in its text alternative) */
export function colorNote(kind: LesionColorKind, toneId: SkinToneId): string {
  const tone = TONE_BY_ID[toneId];
  switch (kind) {
    case 'redness': return `On ${tone.label.toLowerCase()} skin the color of inflammation is ${tone.rednessWords}. ${tone.rednessNote}`;
    case 'pigment': return `Extra pigment looks darker than the skin around it on every tone. ${tone.pigmentNote}`;
    case 'blood': return toneId === 'light' || toneId === 'medium'
      ? 'Blood in the skin looks red to purple and stands out.'
      : 'Blood in the skin looks dark purple to black and is easy to miss; look at the palms, soles, inside the mouth and the inner eyelids as well.';
    case 'skin': return 'The surface keeps the color of the skin around it, so you find this lesion by touch and by the shadow it casts in side lighting.';
    case 'clear-fluid': return 'Clear fluid looks much the same on every tone; the roof of the blister carries the skin\'s own pigment.';
    case 'pus': return 'Pus is white to yellow on every tone, so it stands out more against darker skin.';
    case 'scale': return toneId === 'light'
      ? 'Flakes are white or silvery and can be hard to see against light skin; side lighting helps.'
      : 'Flakes are white, silvery or gray and stand out against darker skin, where dry scale can give an ashen look.';
    case 'crust': return 'Dried fluid is yellow-brown (serum), green-yellow (pus) or dark red-brown (blood) on every tone.';
    case 'wound-bed': return 'The exposed deeper skin has no pigment, so the base is pink to red on every tone. Surrounding inflammation still follows the tone rules.';
  }
}

// ── Lesions ────────────────────────────────────────────────────────────────────────────────────────────────────────

export type LesionId =
  | 'macule' | 'patch' | 'papule' | 'plaque' | 'nodule' | 'vesicle' | 'bulla' | 'pustule' | 'wheal'
  | 'scale' | 'crust' | 'erosion' | 'ulcer' | 'petechiae';

/** How the lesion is drawn in cross-section and from above */
export type LesionProfile =
  | 'flat' | 'dome' | 'plateau' | 'deep-dome' | 'fluid-dome' | 'pus-dome' | 'wheal' | 'flakes' | 'crust' | 'shallow-loss' | 'deep-loss' | 'dots';

export interface Lesion {
  id: LesionId;
  term: string;
  plural: string;
  /** primary: appears as the first change. secondary: follows from a primary lesion, scratching, healing or infection */
  kind: 'primary' | 'secondary';
  definition: string;
  /** the size rule, in words */
  sizeRule: string;
  /** what you check at the bedside to choose this word */
  howToTell: string;
  /** the three terms most often confused with it (the quiz's wrong answers) */
  confusedWith: LesionId[];
  /** what separates it from those */
  contrast: string;
  /** deepest skin layer drawn as involved */
  layer: 'surface' | 'epidermis' | 'dermis' | 'subcutaneous fat';
  drawing: { profile: LesionProfile; widthMm: number; color: LesionColorKind };
  /** a page of the platform about this kind of finding, if there is one */
  linkId?: string;
}

export const LESIONS: Lesion[] = [
  {
    id: 'macule', term: 'Macule', plural: 'macules', kind: 'primary',
    definition: 'A flat spot of changed color. It is level with the skin around it, so you cannot feel it.',
    sizeRule: `Smaller than ${SIZE_CUTOFF_MM} mm across. At ${SIZE_CUTOFF_MM} mm or more the same flat change is a patch.`,
    howToTell: 'Close your eyes and run a finger over it: if you cannot find it by touch, it is flat.',
    confusedWith: ['patch', 'papule', 'petechiae'],
    contrast: 'A patch is the same thing but larger; a papule can be felt; petechiae are pinpoint dots of blood that do not blanch.',
    layer: 'epidermis', drawing: { profile: 'flat', widthMm: 4, color: 'pigment' },
  },
  {
    id: 'patch', term: 'Patch', plural: 'patches', kind: 'primary',
    definition: 'A flat area of changed color, level with the skin around it.',
    sizeRule: `${SIZE_CUTOFF_MM} mm across or more. Below ${SIZE_CUTOFF_MM} mm the same flat change is a macule.`,
    howToTell: 'It cannot be felt. If the area is raised, even slightly, it is a plaque.',
    confusedWith: ['macule', 'plaque', 'wheal'],
    contrast: 'A macule is smaller; a plaque is raised; a wheal is raised, swollen and gone within a day.',
    // redness is blood in widened vessels, and the epidermis has none: the color of a red patch lies in the upper dermis
    layer: 'dermis', drawing: { profile: 'flat', widthMm: 40, color: 'redness' }, linkId: 'find.erythema',
  },
  {
    id: 'papule', term: 'Papule', plural: 'papules', kind: 'primary',
    definition: 'A small, solid, raised bump. Solid means there is no fluid inside.',
    sizeRule: `Smaller than ${SIZE_CUTOFF_MM} mm across. A solid raised lesion of ${SIZE_CUTOFF_MM} mm or more is a plaque (broad and flat-topped) or a nodule (rounded and deep).`,
    howToTell: 'You can feel it. Nothing clear or cloudy is visible inside it.',
    confusedWith: ['macule', 'vesicle', 'pustule'],
    contrast: 'A macule is flat; a vesicle holds clear fluid; a pustule holds visible pus.',
    layer: 'dermis', drawing: { profile: 'dome', widthMm: 3, color: 'redness' },
  },
  {
    id: 'plaque', term: 'Plaque', plural: 'plaques', kind: 'primary',
    definition: 'A raised, flat-topped area that is much wider than it is high, like a plateau.',
    sizeRule: `${SIZE_CUTOFF_MM} mm across or more. Plaques often form when papules merge.`,
    howToTell: 'You can feel the edge as your finger steps up onto it, and the top is broad and level.',
    confusedWith: ['patch', 'nodule', 'wheal'],
    contrast: 'A patch is flat; a nodule is rounded and reaches deeper than it is wide on the surface; a wheal is soft swelling that moves on within a day.',
    layer: 'dermis', drawing: { profile: 'plateau', widthMm: 40, color: 'redness' },
  },
  {
    id: 'nodule', term: 'Nodule', plural: 'nodules', kind: 'primary',
    definition: 'A solid, rounded lump that extends down into the dermis or the fat beneath it.',
    sizeRule: `${SIZE_CUTOFF_MM} mm across or more in this tool (some texts use ${SIZE_CUTOFF_ALT_MM} mm). Depth matters more than width: you feel more of it than you see.`,
    howToTell: 'Pinch gently around it: a nodule has substance below the surface. The skin over it may look normal.',
    confusedWith: ['papule', 'plaque', 'bulla'],
    contrast: 'A papule is smaller and superficial; a plaque is broad and flat-topped; a bulla is fluid, not solid.',
    layer: 'subcutaneous fat', drawing: { profile: 'deep-dome', widthMm: 15, color: 'skin' },
  },
  {
    id: 'vesicle', term: 'Vesicle', plural: 'vesicles', kind: 'primary',
    definition: 'A small blister: a raised pocket of clear fluid within or just under the epidermis.',
    sizeRule: `Smaller than ${SIZE_CUTOFF_MM} mm across (some texts use ${SIZE_CUTOFF_ALT_MM} mm). At the cut-off or above, a blister is a bulla.`,
    howToTell: 'The fluid is clear and you can see into it. The roof is thin and breaks easily.',
    confusedWith: ['bulla', 'pustule', 'papule'],
    contrast: 'A bulla is a larger blister; a pustule holds cloudy pus; a papule is solid.',
    layer: 'epidermis', drawing: { profile: 'fluid-dome', widthMm: 3, color: 'clear-fluid' }, linkId: 'find.blisters',
  },
  {
    id: 'bulla', term: 'Bulla', plural: 'bullae', kind: 'primary',
    definition: 'A large blister: a raised pocket of clear fluid within or under the epidermis.',
    sizeRule: `${SIZE_CUTOFF_MM} mm across or more (some texts use ${SIZE_CUTOFF_ALT_MM} mm). Smaller blisters are vesicles.`,
    howToTell: 'Clear fluid under a roof. Note whether the roof is tense or floppy, and whether the fluid is clear or bloodstained.',
    confusedWith: ['vesicle', 'pustule', 'nodule'],
    contrast: 'A vesicle is the same thing but smaller; a pustule holds pus; a nodule is solid.',
    layer: 'epidermis', drawing: { profile: 'fluid-dome', widthMm: 25, color: 'clear-fluid' }, linkId: 'find.blisters',
  },
  {
    id: 'pustule', term: 'Pustule', plural: 'pustules', kind: 'primary',
    definition: 'A small raised pocket of pus: cloudy white or yellow fluid that you can see through the roof.',
    sizeRule: `Usually smaller than ${SIZE_CUTOFF_MM} mm across. The contents, not the size, make it a pustule.`,
    howToTell: 'The fluid is cloudy, not clear. Pus means white blood cells have gathered; it does not by itself prove infection.',
    confusedWith: ['vesicle', 'papule', 'crust'],
    contrast: 'A vesicle holds clear fluid; a papule is solid; a crust is dried material lying on the surface.',
    layer: 'epidermis', drawing: { profile: 'pus-dome', widthMm: 4, color: 'pus' },
  },
  {
    id: 'wheal', term: 'Wheal', plural: 'wheals', kind: 'primary',
    definition: 'A raised, smooth, often itchy swelling caused by fluid leaking into the upper dermis. The surface is intact.',
    sizeRule: `Any size, from a few millimeters to many centimeters. Time defines it: one wheal usually fades within ${WHEAL_MAX_HOURS} hours while new ones appear elsewhere.`,
    howToTell: 'Draw around one with a pen and look again later: a wheal has moved or gone. The center is often paler than the rim.',
    confusedWith: ['plaque', 'patch', 'bulla'],
    contrast: 'A plaque stays in place for days or longer and is often scaly; a patch is flat; a bulla has a roof over a pocket of fluid.',
    layer: 'dermis', drawing: { profile: 'wheal', widthMm: 30, color: 'redness' }, linkId: 'find.urticaria',
  },
  {
    id: 'scale', term: 'Scale', plural: 'scale', kind: 'secondary',
    definition: 'Visible flakes of the outermost, dead layer of the epidermis lifting from the surface.',
    sizeRule: 'No size rule. Describe the flakes: fine and powdery, or thick and silvery.',
    howToTell: 'Dry flakes that brush or scratch off, leaving intact skin beneath.',
    confusedWith: ['crust', 'plaque', 'erosion'],
    contrast: 'Crust is dried fluid, not dry skin; a plaque is the raised area that scale may sit on; an erosion is missing skin, not extra.',
    layer: 'surface', drawing: { profile: 'flakes', widthMm: 30, color: 'scale' },
  },
  {
    id: 'crust', term: 'Crust', plural: 'crusts', kind: 'secondary',
    definition: 'Dried serum, pus or blood stuck to the surface: what is left when a wet lesion dries. A scab is a crust.',
    sizeRule: 'No size rule. Describe the color: yellow-brown, green-yellow or dark red-brown.',
    howToTell: 'It was wet before it was dry. Lifting it leaves a moist or raw surface.',
    confusedWith: ['scale', 'pustule', 'ulcer'],
    contrast: 'Scale is dry skin flaking from an intact surface; a pustule is still fluid; an ulcer is the hole a crust may cover.',
    layer: 'surface', drawing: { profile: 'crust', widthMm: 12, color: 'crust' },
  },
  {
    id: 'erosion', term: 'Erosion', plural: 'erosions', kind: 'secondary',
    definition: 'A shallow loss of part or all of the epidermis. The dermis is not breached, so it usually heals without a scar.',
    sizeRule: 'No size rule. Depth defines it: no deeper than the epidermis.',
    howToTell: 'Moist, glistening and level with or just below the surface. It oozes clear fluid and does not bleed much.',
    confusedWith: ['ulcer', 'crust', 'vesicle'],
    contrast: 'An ulcer goes deeper, into the dermis or beyond; a crust is dried fluid on top; a vesicle is the intact blister that may leave an erosion when it breaks.',
    layer: 'epidermis', drawing: { profile: 'shallow-loss', widthMm: 20, color: 'wound-bed' },
  },
  {
    id: 'ulcer', term: 'Ulcer', plural: 'ulcers', kind: 'secondary',
    definition: 'A loss of skin that goes through the epidermis into the dermis or deeper. It heals with a scar.',
    sizeRule: 'No size rule. Depth defines it: into the dermis or beyond. Record width, depth, base and edge.',
    howToTell: 'A crater with a base and an edge. It may bleed, because the dermis holds the blood vessels.',
    confusedWith: ['erosion', 'crust', 'nodule'],
    contrast: 'An erosion stops within the epidermis; a crust is dried fluid on the surface; a nodule is a solid lump, not a defect.',
    layer: 'dermis', drawing: { profile: 'deep-loss', widthMm: 20, color: 'wound-bed' }, linkId: 'find.skin-ulcer',
  },
  {
    id: 'petechiae', term: 'Petechiae', plural: 'petechiae', kind: 'primary',
    definition: 'Pinpoint flat dots made by blood that has leaked out of tiny vessels into the skin.',
    sizeRule: `Up to about ${PETECHIA_MAX_MM} mm each in this tool (texts vary from 2 to 4 mm). Larger areas of leaked blood are called purpura, and larger still, ecchymoses (bruises).`,
    howToTell: 'Press a clear glass on them: the dots stay, because the blood is outside the vessels and cannot be pushed away.',
    confusedWith: ['macule', 'papule', 'vesicle'],
    contrast: 'A macule of redness blanches and a pigmented macule is brown, not blood-colored; papules can be felt; vesicles hold clear fluid.',
    layer: 'dermis', drawing: { profile: 'dots', widthMm: 2, color: 'blood' },
  },
];

export const LESION_BY_ID: Record<LesionId, Lesion> = LESIONS.reduce((m, l) => { m[l.id] = l; return m; }, {} as Record<LesionId, Lesion>);

/** Text alternative for an explore-mode drawing (names the term) */
export function drawingDescription(id: LesionId, toneId: SkinToneId): string {
  const l = LESION_BY_ID[id];
  return `Schematic drawing of ${l.term.toLowerCase()} on ${TONE_BY_ID[toneId].label.toLowerCase()} skin, seen from above and in cross-section. ${l.definition} Deepest layer drawn as involved: ${l.layer}. ${colorNote(l.drawing.color, toneId)}`;
}

// ── Size words ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** Families of lesions whose name depends on size */
export type SizeFamily = 'flat' | 'raised-solid' | 'deep-solid' | 'clear-fluid';

export const SIZE_FAMILIES: { id: SizeFamily; label: string; small: LesionId; large: LesionId }[] = [
  { id: 'flat', label: 'Flat color change', small: 'macule', large: 'patch' },
  { id: 'raised-solid', label: 'Solid, raised, flat-topped', small: 'papule', large: 'plaque' },
  { id: 'deep-solid', label: 'Solid, rounded, deep', small: 'papule', large: 'nodule' },
  { id: 'clear-fluid', label: 'Clear fluid under a roof', small: 'vesicle', large: 'bulla' },
];

/** The word for a lesion of this family and size. cutoffMm defaults to this tool's convention */
export function termForSize(family: SizeFamily, sizeMm: number, cutoffMm: number = SIZE_CUTOFF_MM): LesionId {
  const f = SIZE_FAMILIES.filter((x) => x.id === family)[0];
  return sizeMm >= cutoffMm ? f.large : f.small;
}

/** True when the two conventions (10 mm and 5 mm) would give different words: the reason to write the size down */
export function conventionsDisagree(sizeMm: number): boolean {
  return sizeMm >= SIZE_CUTOFF_ALT_MM && sizeMm < SIZE_CUTOFF_MM;
}

// ── Distribution and blanching ─────────────────────────────────────────────────────────────────────────────────────

export type DistributionId = 'localized' | 'dermatomal' | 'symmetrical' | 'photodistributed';

export const DISTRIBUTIONS: { id: DistributionId; label: string; meaning: string }[] = [
  { id: 'localized', label: 'Localized', meaning: 'Confined to one area of the body.' },
  { id: 'dermatomal', label: 'Dermatomal', meaning: 'In a band on one side of the body that follows the skin supplied by one spinal nerve and stops at the midline.' },
  { id: 'symmetrical', label: 'Symmetrical', meaning: 'On matching areas of the left and right sides.' },
  { id: 'photodistributed', label: 'Photodistributed', meaning: 'On skin that sunlight reaches (face, the V of the neck, backs of the hands and forearms), sparing covered and shaded skin.' },
];

export type BlanchingId = 'blanches' | 'does-not-blanch' | 'not-useful';

export const BLANCHING: { id: BlanchingId; label: string; meaning: string }[] = [
  { id: 'blanches', label: 'Blanches', meaning: 'The color fades under pressure and returns: it comes from blood inside widened vessels.' },
  { id: 'does-not-blanch', label: 'Does not blanch', meaning: 'The color stays under pressure: it is blood or pigment lying in the skin itself.' },
  { id: 'not-useful', label: 'Not the useful test here', meaning: 'There is no color from blood to press away: the finding is fluid, surface material, lost skin or a skin-colored lump.' },
];

// ── Quiz ───────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface QuizItem {
  id: string;
  lesion: LesionId;
  /** drawing: the learner sees the schematic. description: the learner reads the finding */
  shownAs: 'drawing' | 'description';
  /** the lesion in plain words, never using the term (shown for description items; the text alternative for drawings) */
  finding: string;
  /** where on the body, in plain words, never using a distribution word */
  where: string;
  distribution: DistributionId;
  blanching: BlanchingId;
  termWhy: string;
  distributionWhy: string;
  blanchingWhy: string;
}

export const QUIZ_ITEMS: QuizItem[] = [
  {
    id: 'q-macule', lesion: 'macule', shownAs: 'drawing',
    finding: 'Flat, evenly brown spots, each about 4 mm across. With your eyes closed you cannot feel them.',
    where: 'A dozen on the nose and cheeks, the backs of the hands and the forearms. None on skin that clothing covers.',
    distribution: 'photodistributed', blanching: 'does-not-blanch',
    termWhy: 'Flat and under 10 mm: a macule. It cannot be a papule because it cannot be felt.',
    distributionWhy: 'Only skin that sunlight reaches is involved, and covered skin is spared.',
    blanchingWhy: 'The color is pigment in the skin, not blood in vessels, so pressure does not move it.',
  },
  {
    id: 'q-patch', lesion: 'patch', shownAs: 'description',
    finding: 'A flat, warm area of color change about 6 cm across: red on light skin, dusky or violet-brown on dark skin. The surface is smooth and your finger feels no step at its edge.',
    where: 'One area on the front of the left shin. The rest of the skin is clear.',
    distribution: 'localized', blanching: 'blanches',
    termWhy: 'Flat and 10 mm or more: a patch. No step at the edge rules out a plaque.',
    distributionWhy: 'One area of one limb, nowhere else.',
    blanchingWhy: 'Warm color change from widened vessels fades when the blood is pressed out and then returns.',
  },
  {
    id: 'q-papule', lesion: 'papule', shownAs: 'drawing',
    finding: 'Many small, solid, raised bumps about 3 mm across, inflamed in color. Nothing clear or cloudy is visible inside them.',
    where: 'Scattered over both forearms and both lower legs, in the same pattern on the left and the right.',
    distribution: 'symmetrical', blanching: 'blanches',
    termWhy: 'Raised, solid and under 10 mm: a papule. No visible fluid rules out a vesicle or pustule.',
    distributionWhy: 'Matching areas on both sides of the body.',
    blanchingWhy: 'The color of inflammation is blood inside widened vessels, so it fades under pressure.',
  },
  {
    id: 'q-plaque', lesion: 'plaque', shownAs: 'description',
    finding: 'Raised, flat-topped areas 3 to 5 cm across with sharp edges. Your finger steps up onto each one. The inflamed surface carries silvery-white flakes.',
    where: 'Over both elbows and both knees, the same on the left and the right.',
    distribution: 'symmetrical', blanching: 'blanches',
    termWhy: 'Raised, flat-topped and 10 mm or more: a plaque. The flakes are a secondary change (scale) on top of it.',
    distributionWhy: 'Matching areas on both sides of the body.',
    blanchingWhy: 'Under the flakes, the color of the raised skin comes from widened vessels and fades under pressure.',
  },
  {
    id: 'q-nodule', lesion: 'nodule', shownAs: 'drawing',
    finding: 'A firm, rounded, solid lump about 15 mm across. You can feel it reaching well below the surface. The skin over it is the same color as the skin around it.',
    where: 'A single lump on the back of the right shoulder.',
    distribution: 'localized', blanching: 'not-useful',
    termWhy: 'Solid, rounded, 10 mm or more and deep: a nodule. A plaque would be broad and flat-topped.',
    distributionWhy: 'One lesion at one site.',
    blanchingWhy: 'The lump is skin-colored: there is no color from blood to press away.',
  },
  {
    id: 'q-vesicle', lesion: 'vesicle', shownAs: 'description',
    finding: 'Groups of small, tense blisters, each 2 to 3 mm across, filled with clear fluid.',
    where: 'A band on the right side of the chest that runs from the spine round toward the breastbone and stops at the midline.',
    distribution: 'dermatomal', blanching: 'not-useful',
    termWhy: 'Clear fluid under a roof and under 10 mm: vesicles.',
    distributionWhy: 'A one-sided band that follows the territory of one spinal nerve and does not cross the midline.',
    blanchingWhy: 'The blisters hold clear fluid, not blood. Pressing tells you nothing about color and may break them.',
  },
  {
    id: 'q-bulla', lesion: 'bulla', shownAs: 'drawing',
    finding: 'Three tense, dome-shaped blisters of clear fluid, each 2 to 3 cm across.',
    where: 'Only on the back of the left heel.',
    distribution: 'localized', blanching: 'not-useful',
    termWhy: 'Clear fluid under a roof and 10 mm or more: bullae.',
    distributionWhy: 'One small area, nowhere else.',
    blanchingWhy: 'The contents are clear fluid, not blood in vessels.',
  },
  {
    id: 'q-pustule', lesion: 'pustule', shownAs: 'description',
    finding: 'Small raised bumps 2 to 4 mm across, each with cloudy white-yellow fluid visible at the top.',
    where: 'Across both cheeks and both sides of the forehead, about equally.',
    distribution: 'symmetrical', blanching: 'not-useful',
    termWhy: 'Visible cloudy fluid makes these pustules. Clear fluid would make them vesicles; no fluid, papules.',
    distributionWhy: 'Matching areas on both sides of the face.',
    blanchingWhy: 'What you are describing is pus under a roof; there is no color from blood to press away.',
  },
  {
    id: 'q-wheal', lesion: 'wheal', shownAs: 'drawing',
    finding: 'Raised, smooth, itchy swellings 1 to 4 cm across with a pale center and a rim of inflamed color. Each one fades within a few hours and new ones appear nearby. The surface is intact and dry.',
    where: 'On both sides of the trunk and both thighs, in a roughly matching pattern.',
    distribution: 'symmetrical', blanching: 'blanches',
    termWhy: 'Smooth swelling that comes and goes within a day: wheals. A plaque would stay put; a bulla has a fluid pocket under a roof.',
    distributionWhy: 'Matching areas on both sides of the body.',
    blanchingWhy: 'The rim is widened vessels, so it fades under pressure.',
  },
  {
    id: 'q-scale', lesion: 'scale', shownAs: 'description',
    finding: 'Dry, thin, white flakes of the outermost skin layer lifting from the surface. The skin beneath the flakes is intact and dry.',
    where: 'On the back of the neck, the V of the upper chest and the backs of the forearms, with a sharp line where the collar and sleeves end.',
    distribution: 'photodistributed', blanching: 'not-useful',
    termWhy: 'Dry flakes of the outer epidermis: scale. It was never wet, so it is not crust.',
    distributionWhy: 'It stops where clothing starts: only skin that sunlight reaches is involved.',
    blanchingWhy: 'Flakes are dead surface skin, with no blood in them.',
  },
  {
    id: 'q-crust', lesion: 'crust', shownAs: 'drawing',
    finding: 'Yellow-brown dried material stuck to the surface where fluid has oozed and dried. Lifting an edge shows a moist surface beneath.',
    where: 'One area beside the right nostril.',
    distribution: 'localized', blanching: 'not-useful',
    termWhy: 'Dried fluid on the surface: crust. Scale is dry skin and leaves an intact, dry surface.',
    distributionWhy: 'One small area, nowhere else.',
    blanchingWhy: 'Dried surface material has no blood flowing in it.',
  },
  {
    id: 'q-erosion', lesion: 'erosion', shownAs: 'description',
    finding: 'Shallow, moist, glistening areas where the top layer of the skin has been lost. The base is level and pink-red, oozes clear fluid and does not reach the deeper layer. Small blisters were here three days ago.',
    where: 'A stripe on the left side of the forehead and scalp that stops at the midline.',
    distribution: 'dermatomal', blanching: 'not-useful',
    termWhy: 'Loss of skin no deeper than the epidermis: erosions. They are a secondary change, here left by broken blisters.',
    distributionWhy: 'A one-sided stripe that follows one nerve territory and does not cross the midline.',
    blanchingWhy: 'This is missing skin, described by depth and base, not by a blanching test.',
  },
  {
    id: 'q-ulcer', lesion: 'ulcer', shownAs: 'drawing',
    finding: 'A crater 2 cm across with a defined edge. It goes through the top layer of the skin into the layer beneath, and its base bleeds a little when cleaned.',
    where: 'A single lesion just above the inner left ankle.',
    distribution: 'localized', blanching: 'not-useful',
    termWhy: 'Skin loss into the dermis: an ulcer. An erosion stops within the epidermis and barely bleeds.',
    distributionWhy: 'One lesion at one site.',
    blanchingWhy: 'This is missing skin, described by width, depth, base and edge.',
  },
  {
    id: 'q-petechiae', lesion: 'petechiae', shownAs: 'description',
    finding: 'Pinpoint flat dots 1 to 2 mm across: red-purple on light skin, dark purple-black on dark skin. They cannot be felt.',
    where: 'Over both lower legs and both ankles, equally on the two sides.',
    distribution: 'symmetrical', blanching: 'does-not-blanch',
    termWhy: 'Pinpoint flat dots of leaked blood: petechiae. Size and color separate them from other flat spots.',
    distributionWhy: 'Matching areas on both sides of the body.',
    blanchingWhy: 'The blood is outside the vessels, lying in the skin, so pressure cannot push it away.',
  },
];

export interface QuizAnswer { term: LesionId | null; distribution: DistributionId | null; blanching: BlanchingId | null }
export interface ItemScore { term: boolean; distribution: boolean; blanching: boolean; points: number; max: number }

export const EMPTY_ANSWER: QuizAnswer = { term: null, distribution: null, blanching: null };

export const answerComplete = (a: QuizAnswer): boolean => a.term !== null && a.distribution !== null && a.blanching !== null;

/** One point for each of the three parts */
export function scoreItem(item: QuizItem, answer: QuizAnswer): ItemScore {
  const term = answer.term === item.lesion;
  const distribution = answer.distribution === item.distribution;
  const blanching = answer.blanching === item.blanching;
  return { term, distribution, blanching, points: (term ? 1 : 0) + (distribution ? 1 : 0) + (blanching ? 1 : 0), max: POINTS_PER_ITEM };
}

export interface QuizTotal { points: number; max: number; percent: number; termCorrect: number; distributionCorrect: number; blanchingCorrect: number; items: number }

export function scoreQuiz(scores: ItemScore[]): QuizTotal {
  let points = 0, max = 0, t = 0, d = 0, b = 0;
  for (let i = 0; i < scores.length; i++) {
    points += scores[i].points; max += scores[i].max;
    if (scores[i].term) t++;
    if (scores[i].distribution) d++;
    if (scores[i].blanching) b++;
  }
  return { points, max, percent: max ? Math.round((points / max) * 100) : 0, termCorrect: t, distributionCorrect: d, blanchingCorrect: b, items: scores.length };
}

/** The right term plus the three terms most often confused with it, in the fixed order of LESIONS */
export function termOptions(item: QuizItem): LesionId[] {
  const want = [item.lesion].concat(LESION_BY_ID[item.lesion].confusedWith);
  return LESIONS.map((l) => l.id).filter((id) => want.indexOf(id) >= 0);
}

/** A repeatable shuffle of the quiz items (the same seed always gives the same order) */
export function quizOrder(seed: number): number[] {
  const order = QUIZ_ITEMS.map((_, i) => i);
  let s = (Math.floor(Math.abs(seed)) % 2147483646) + 1;
  for (let i = order.length - 1; i > 0; i--) {
    s = (s * 48271) % 2147483647;
    const j = s % (i + 1);
    const tmp = order[i]; order[i] = order[j]; order[j] = tmp;
  }
  return order;
}

/** Text alternative for a quiz drawing: the finding in words, without the term */
export function quizDrawingDescription(item: QuizItem, toneId: SkinToneId): string {
  return `Schematic drawing on ${TONE_BY_ID[toneId].label.toLowerCase()} skin, seen from above and in cross-section. ${item.finding}`;
}

// ── Final exercise: assemble a one-sentence description ────────────────────────────────────────────────────────────

export type SlotId = 'distribution' | 'morphology' | 'color' | 'secondary' | 'site';

/** The order the sentence is built in, and why each part is there */
export const SENTENCE_SLOTS: { id: SlotId; label: string; why: string }[] = [
  { id: 'distribution', label: 'Distribution', why: 'The overall pattern on the body comes first: it frames everything else.' },
  { id: 'morphology', label: 'Lesion and size', why: 'The primary lesion, in the right term, with a measured size.' },
  { id: 'color', label: 'Color', why: 'The color you actually see on this person\'s skin, not the color a textbook photo led you to expect.' },
  { id: 'secondary', label: 'Secondary change', why: 'Scale, crust, erosion or ulcer on top of the primary lesion. If there is none, leave it out.' },
  { id: 'site', label: 'Site', why: 'The exact places, so that the next examiner can find them and judge change.' },
];

export interface SlotOption { id: string; label: string; /** the words that go into the sentence ('' = left out) */ text: string }

export interface SentenceExercise {
  id: string;
  tone: SkinToneId;
  /** what the learner is told, in plain words */
  findings: string;
  options: Record<SlotId, SlotOption[]>;
  correct: Record<SlotId, string>;
  /** one line per slot explaining the right choice */
  why: Record<SlotId, string>;
}

export type SentencePicks = Record<SlotId, string | null>;
export const EMPTY_PICKS: SentencePicks = { distribution: null, morphology: null, color: null, secondary: null, site: null };

const NONE: SlotOption = { id: 'none', label: 'None (leave it out)', text: '' };

export const SENTENCE_EXERCISES: SentenceExercise[] = [
  {
    id: 's-elbows-knees', tone: 'brown',
    findings: 'A person with brown skin shows you raised, flat-topped areas over both elbows and both knees. Each is 3 to 5 cm across with a sharp edge. They are violet-brown rather than red, and covered with silvery-white flakes that scratch off.',
    options: {
      distribution: [{ id: 'localized', label: 'Localized', text: 'localized' }, { id: 'symmetrical', label: 'Symmetrical', text: 'symmetrical' }, { id: 'dermatomal', label: 'Dermatomal', text: 'dermatomal' }],
      morphology: [
        { id: 'papules', label: 'Papules, 3 to 5 mm', text: 'papules 3 to 5 mm across' },
        { id: 'patches', label: 'Patches, 3 to 5 cm', text: 'patches 3 to 5 cm across' },
        { id: 'plaques', label: 'Plaques, 3 to 5 cm', text: 'plaques 3 to 5 cm across' },
        { id: 'nodules', label: 'Nodules, 3 to 5 cm', text: 'nodules 3 to 5 cm across' },
      ],
      color: [{ id: 'bright-red', label: 'Bright red', text: 'bright red' }, { id: 'violet-brown', label: 'Violet-brown', text: 'violet-brown' }, { id: 'skin', label: 'Skin-colored', text: 'skin-colored' }],
      secondary: [{ id: 'scale', label: 'Silvery scale', text: 'with silvery scale' }, { id: 'crust', label: 'Yellow-brown crust', text: 'with yellow-brown crust' }, NONE],
      site: [
        { id: 'right-elbow', label: 'Right elbow only', text: 'on the right elbow' },
        { id: 'elbows-knees', label: 'Both elbows and both knees', text: 'on both elbows and both knees' },
        { id: 'face-hands', label: 'Face and backs of the hands', text: 'on the face and the backs of the hands' },
      ],
    },
    correct: { distribution: 'symmetrical', morphology: 'plaques', color: 'violet-brown', secondary: 'scale', site: 'elbows-knees' },
    why: {
      distribution: 'Matching areas on the left and the right.',
      morphology: 'Raised, flat-topped and over 10 mm: plaques. Patches would be flat; nodules rounded and deep.',
      color: 'Write the color you see. On brown skin inflammation is often violet-brown; writing "red" would describe a different person.',
      secondary: 'Dry flakes that scratch off are scale. Crust is dried fluid.',
      site: 'Both elbows and both knees, named exactly.',
    },
  },
  {
    id: 's-chest-band', tone: 'light',
    findings: 'A person with light skin has small clear blisters, each 2 to 3 mm across, in groups on a pink-red base. They form a band from the spine round the right side of the chest that stops at the midline. A few have dried yellow-brown material on them.',
    options: {
      distribution: [{ id: 'symmetrical', label: 'Symmetrical', text: 'symmetrical' }, { id: 'dermatomal', label: 'Dermatomal', text: 'dermatomal' }, { id: 'photodistributed', label: 'Photodistributed', text: 'photodistributed' }],
      morphology: [
        { id: 'vesicles', label: 'Grouped vesicles, 2 to 3 mm', text: 'grouped vesicles 2 to 3 mm across' },
        { id: 'bullae', label: 'Grouped bullae, 2 to 3 cm', text: 'grouped bullae 2 to 3 cm across' },
        { id: 'pustules', label: 'Grouped pustules, 2 to 3 mm', text: 'grouped pustules 2 to 3 mm across' },
        { id: 'papules', label: 'Grouped papules, 2 to 3 mm', text: 'grouped papules 2 to 3 mm across' },
      ],
      color: [{ id: 'pink-red-base', label: 'On a pink-red base', text: 'on a pink-red base' }, { id: 'brown-base', label: 'On a dark brown base', text: 'on a dark brown base' }, { id: 'no-base', label: 'On skin of normal color', text: 'on skin of normal color' }],
      secondary: [{ id: 'scale', label: 'Scale', text: 'with fine scale' }, { id: 'crust', label: 'Some crust', text: 'with some crust' }, NONE],
      site: [
        { id: 'both-sides', label: 'Both sides of the chest', text: 'on both sides of the chest' },
        { id: 'right-forearm', label: 'Right forearm', text: 'on the right forearm' },
        { id: 'right-band', label: 'A band round the right chest, stopping at the midline', text: 'in a band round the right side of the chest, stopping at the midline' },
      ],
    },
    correct: { distribution: 'dermatomal', morphology: 'vesicles', color: 'pink-red-base', secondary: 'crust', site: 'right-band' },
    why: {
      distribution: 'A one-sided band that stops at the midline follows one spinal nerve territory.',
      morphology: 'Clear fluid and under 10 mm: vesicles. "Grouped" records the arrangement.',
      color: 'The blisters are clear; the color to record is that of the base, which is pink-red on this person.',
      secondary: 'Dried fluid on a blister is crust.',
      site: 'Naming the side and the midline stop lets the next examiner confirm the pattern.',
    },
  },
  {
    id: 's-shin-dots', tone: 'deep',
    findings: 'A person with dark brown skin has pinpoint flat dots, 1 to 2 mm across, over both shins and both ankles. They are dark purple and hard to see. A clear glass pressed on them does not make them fade. The surface is smooth: no flaking, crusting or broken skin.',
    options: {
      distribution: [{ id: 'localized', label: 'Localized', text: 'localized' }, { id: 'photodistributed', label: 'Photodistributed', text: 'photodistributed' }, { id: 'symmetrical', label: 'Symmetrical', text: 'symmetrical' }],
      morphology: [
        { id: 'macules', label: 'Macules, 1 to 2 cm', text: 'macules 1 to 2 cm across' },
        { id: 'petechiae', label: 'Petechiae, 1 to 2 mm', text: 'petechiae 1 to 2 mm across' },
        { id: 'papules', label: 'Papules, 1 to 2 mm', text: 'papules 1 to 2 mm across' },
        { id: 'vesicles', label: 'Vesicles, 1 to 2 mm', text: 'vesicles 1 to 2 mm across' },
      ],
      color: [
        { id: 'red-blanching', label: 'Bright red, blanching', text: 'bright red and blanching' },
        { id: 'purple-fixed', label: 'Dark purple, not blanching', text: 'dark purple and not blanching' },
        { id: 'skin', label: 'Skin-colored', text: 'skin-colored' },
      ],
      secondary: [{ id: 'scale', label: 'Scale', text: 'with fine scale' }, { id: 'crust', label: 'Crust', text: 'with crust' }, NONE],
      site: [
        { id: 'left-shin', label: 'Left shin only', text: 'on the left shin' },
        { id: 'face-hands', label: 'Face and backs of the hands', text: 'on the face and the backs of the hands' },
        { id: 'shins-ankles', label: 'Both shins and both ankles', text: 'over both shins and both ankles' },
      ],
    },
    correct: { distribution: 'symmetrical', morphology: 'petechiae', color: 'purple-fixed', secondary: 'none', site: 'shins-ankles' },
    why: {
      distribution: 'Both legs, equally.',
      morphology: 'Pinpoint, flat and made of leaked blood: petechiae.',
      color: 'Dark purple on this person, and the result of the glass test belongs in the sentence.',
      secondary: 'The surface is smooth, so there is no secondary change to report. Leaving it out keeps the sentence true.',
      site: 'Both shins and both ankles, named exactly.',
    },
  },
];

const slotOption = (ex: SentenceExercise, slot: SlotId, id: string | null): SlotOption | null => {
  if (id === null) return null;
  const hit = ex.options[slot].filter((o) => o.id === id);
  return hit.length ? hit[0] : null;
};

export const picksComplete = (picks: SentencePicks): boolean => SENTENCE_SLOTS.every((s) => picks[s.id] !== null);

/**
 * Build the sentence from the picks, in the order of SENTENCE_SLOTS: distribution and lesion run together, then each
 * further part follows a comma; a part with empty text is left out. Missing picks show as a gap ("…").
 */
export function assembleSentence(ex: SentenceExercise, picks: SentencePicks): string {
  const text = (slot: SlotId): string => {
    if (picks[slot] === null) return '…';
    const o = slotOption(ex, slot, picks[slot]);
    return o ? o.text : '…';
  };
  const head = `${text('distribution')} ${text('morphology')}`;
  const tail = [text('color'), text('secondary'), text('site')].filter((t) => t !== '');
  const s = [head].concat(tail).join(', ');
  return `${s.charAt(0).toUpperCase()}${s.slice(1)}.`;
}

export interface SentenceResult { slots: Record<SlotId, boolean>; correctCount: number; total: number; allCorrect: boolean }

export function checkSentence(ex: SentenceExercise, picks: SentencePicks): SentenceResult {
  const slots = {} as Record<SlotId, boolean>;
  let n = 0;
  for (let i = 0; i < SENTENCE_SLOTS.length; i++) {
    const id = SENTENCE_SLOTS[i].id;
    slots[id] = picks[id] === ex.correct[id];
    if (slots[id]) n++;
  }
  return { slots, correctCount: n, total: SENTENCE_SLOTS.length, allCorrect: n === SENTENCE_SLOTS.length };
}

/** The model sentence for an exercise */
export const modelSentence = (ex: SentenceExercise): string => assembleSentence(ex, ex.correct);

// ── Practice record (kept small; the component stores it under STORAGE_KEY) ─────────────────────────────────────────

export interface PracticeRecord { bestPercent: number; quizzesFinished: number }
export const EMPTY_RECORD: PracticeRecord = { bestPercent: 0, quizzesFinished: 0 };

/** Read a stored record defensively: anything malformed gives the empty record */
export function parseRecord(raw: string | null): PracticeRecord {
  if (!raw) return EMPTY_RECORD;
  try {
    const v = JSON.parse(raw) as Partial<PracticeRecord> | null;
    if (!v || typeof v.bestPercent !== 'number' || typeof v.quizzesFinished !== 'number') return EMPTY_RECORD;
    if (!isFinite(v.bestPercent) || !isFinite(v.quizzesFinished)) return EMPTY_RECORD;
    return { bestPercent: Math.min(100, Math.max(0, Math.round(v.bestPercent))), quizzesFinished: Math.max(0, Math.floor(v.quizzesFinished)) };
  } catch {
    return EMPTY_RECORD;
  }
}

export function updateRecord(rec: PracticeRecord, percent: number): PracticeRecord {
  return { bestPercent: Math.max(rec.bestPercent, Math.min(100, Math.max(0, Math.round(percent)))), quizzesFinished: rec.quizzesFinished + 1 };
}

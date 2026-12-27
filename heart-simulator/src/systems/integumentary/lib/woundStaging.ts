/**
 * Wound and pressure-injury staging trainer: case data, the staging rule, scoring and drawing geometry.
 *
 * Education only. Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.
 * It does not replace a validated risk-assessment tool, a wound specialist or local wound-care policy.
 *
 * THE STAGING RULE (a simplification of the 2016 revised pressure-injury staging system, applied to tidy synthetic
 * findings; real wounds are examined, cleaned and often re-examined before a stage is recorded):
 *   1. base hidden by slough or eschar                              -> unstageable
 *   2. persistent deep red, maroon or purple color, or a blood-filled blister -> deep tissue injury
 *   3. skin intact: serum-filled blister -> stage 2; non-blanchable color change -> stage 1; otherwise no injury
 *   4. skin open: deepest tissue EVER seen or felt: dermis -> stage 2; fat -> stage 3; muscle or bone -> stage 4
 *   "Ever" is the point of step 4: a healing wound keeps its deepest stage (no reverse staging).
 * The rule applies only to wounds caused by pressure, or pressure with shear. Other wounds are named, not staged.
 *
 * WHAT THE MODEL LEAVES OUT: fascia, tendon, ligament and cartilage (folded into "muscle"), mucosal-membrane
 * injuries, differences in tissue thickness between body sites, wound measurement, exudate amount, infection,
 * pain scoring, and every decision about treatment.
 */

/* ------------------------------------------------------------------ skin layers and drawing geometry */

export type LayerId = 'epidermis' | 'dermis' | 'fat' | 'muscle' | 'bone';

export interface SkinLayer {
  id: LayerId;
  label: string;
  /** schematic thickness in drawing units: NOT to scale (real epidermis is far thinner than drawn) */
  thickness: number;
  /** linked page */
  linkId: string | null;
  note: string;
}

/** Drawing units: the SVG viewBox is DRAWING_WIDTH x DRAWING_HEIGHT; the skin surface sits at SURFACE_Y. */
export const DRAWING_WIDTH = 320;
export const DRAWING_HEIGHT = 196;
export const SURFACE_Y = 36;
/** width of the column at the left that holds the layer names; the tissue is drawn to the right of it */
export const LABEL_GUTTER = 92;
/** x of the middle of the wound */
export const WOUND_CENTER_X = 206;
/** how far a covered (unstageable) wound might reach: drawn as a dashed outline with question marks */
export const UNKNOWN_DEPTH: { layer: LayerId; fraction: number } = { layer: 'muscle', fraction: 0.7 };

export const SKIN_LAYERS: SkinLayer[] = [
  { id: 'epidermis', label: 'Epidermis', thickness: 10, linkId: 'anat.epidermis', note: 'The thin outer layer. It has no blood vessels of its own.' },
  { id: 'dermis', label: 'Dermis', thickness: 26, linkId: 'anat.dermis', note: 'The strong, living layer with vessels, nerves and glands. An exposed dermis is pink or red and moist.' },
  { id: 'fat', label: 'Fat (subcutaneous)', thickness: 44, linkId: 'anat.hypodermis', note: 'Seeing fat means the full thickness of the skin has been lost.' },
  { id: 'muscle', label: 'Muscle and fascia', thickness: 40, linkId: null, note: 'In this model, fascia, muscle and tendon are drawn as one layer.' },
  { id: 'bone', label: 'Bone', thickness: 30, linkId: null, note: 'Bone that is seen or can be felt at the base means the deepest stage.' },
];

export const LAYER_ORDER: LayerId[] = SKIN_LAYERS.map((l) => l.id);

export interface LayerBounds { id: LayerId; top: number; bottom: number }

/** Top and bottom y of each layer, stacked from the surface downward */
export function layerBounds(): LayerBounds[] {
  let y = SURFACE_Y;
  return SKIN_LAYERS.map((l) => {
    const b = { id: l.id, top: y, bottom: y + l.thickness };
    y += l.thickness;
    return b;
  });
}

/** 0 for the epidermis … 4 for bone */
export const layerIndex = (id: LayerId): number => LAYER_ORDER.indexOf(id);

/** The deeper of two layers (either may be null) */
export function deeperLayer(a: LayerId | null, b: LayerId | null): LayerId | null {
  if (a === null) return b;
  if (b === null) return a;
  return layerIndex(a) >= layerIndex(b) ? a : b;
}

/** How far into a layer a crater reaches when no fraction is given */
export const DEFAULT_DEPTH_FRACTION = 0.5;

/** y of the floor of a crater that reaches `fraction` (0–1, clamped) of the way through `layer` */
export function craterBottomY(layer: LayerId, fraction: number = DEFAULT_DEPTH_FRACTION): number {
  const b = layerBounds()[layerIndex(layer)];
  const f = Math.min(1, Math.max(0, isFinite(fraction) ? fraction : DEFAULT_DEPTH_FRACTION));
  return b.top + (b.bottom - b.top) * f;
}

/* ------------------------------------------------------------------ skin tones, wound beds */

export type SkinToneId = 'light' | 'medium' | 'dark';
export interface SkinTone { id: SkinToneId; label: string; /** fill of the epidermis in the drawing */ fill: string; /** how early pressure damage tends to show */ earlySign: string }

export const SKIN_TONES: Record<SkinToneId, SkinTone> = {
  light: { id: 'light', label: 'light skin', fill: '#f1c7a5', earlySign: 'redness that does not fade when pressed' },
  medium: { id: 'medium', label: 'medium-brown skin', fill: '#b98058', earlySign: 'a duller red or darker patch; blanching is harder to see' },
  dark: { id: 'dark', label: 'dark brown skin', fill: '#6f4630', earlySign: 'a patch darker than the skin around it, with a change in warmth, firmness or tenderness; redness and blanching may not be visible' },
};

export type BedId = 'pink' | 'granulation' | 'slough' | 'eschar' | 'pale';
export interface WoundBed { id: BedId; label: string; color: string; meaning: string }

export const WOUND_BEDS: Record<BedId, WoundBed> = {
  pink: { id: 'pink', label: 'Pink, moist dermis', color: '#f08aa0', meaning: 'Living dermis exposed by a partial-thickness loss. It heals by new epidermis growing across it.' },
  granulation: { id: 'granulation', label: 'Granulation tissue', color: '#c8323c', meaning: 'Red, bumpy, moist new tissue rich in small vessels: the wound is filling in from the base.' },
  slough: { id: 'slough', label: 'Slough', color: '#e3cf73', meaning: 'Soft, moist dead tissue: yellow, tan, grey or green, often stringy.' },
  eschar: { id: 'eschar', label: 'Eschar', color: '#3a2a22', meaning: 'Dead tissue that is black, brown or tan and may be dry and leathery or soft.' },
  pale: { id: 'pale', label: 'Pale, dry base', color: '#d9cbb8', meaning: 'A base with little blood supply: little bleeding, little granulation.' },
};

/* ------------------------------------------------------------------ classifications */

export type PressureStage = 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4' | 'unstageable' | 'dti';
export type OtherWound = 'moisture-damage' | 'skin-tear' | 'venous-ulcer' | 'arterial-ulcer' | 'diabetic-foot-ulcer';
export type ClassificationId = PressureStage | OtherWound;
export type WoundFamily = 'pressure' | 'other';

export interface Classification {
  id: ClassificationId;
  family: WoundFamily;
  label: string;
  /** one sentence: the feature that defines it */
  definingFeature: string;
  /** linked text: what else to know */
  detail: string[];
}

export const CLASSIFICATIONS: Classification[] = [
  {
    id: 'stage-1', family: 'pressure', label: 'Stage 1',
    definingFeature: 'Intact skin with a local area of color change that does not blanch (fade) when pressed.',
    detail: [
      'On light skin this is redness ([[find.erythema]]) that stays when pressed. On dark skin redness and blanching may not be visible: compare with the skin around it for a darker patch and for a change in warmth, firmness or tenderness ([[find.skin-tone-assessment]]).',
      'Purple or maroon color is not stage 1: it suggests a deep tissue injury.',
      'Redness that fades when pressed and settles after the pressure is taken off is a warning, not yet an injury.',
    ],
  },
  {
    id: 'stage-2', family: 'pressure', label: 'Stage 2',
    definingFeature: 'Partial-thickness skin loss with exposed dermis: a shallow, pink or red, moist wound, or a serum-filled blister.',
    detail: [
      'Fat is not visible, and there is no granulation tissue, slough or eschar. If any of those is present, the wound is deeper than stage 2.',
      'A blister ([[find.blisters]]) filled with clear fluid is stage 2; a blister filled with blood suggests a deep tissue injury.',
      'Stage 2 is not the name for moisture damage, skin tears, tape injuries, burns or grazes, even though they can look similar.',
    ],
  },
  {
    id: 'stage-3', family: 'pressure', label: 'Stage 3',
    definingFeature: 'Full-thickness skin loss: fat is visible in the wound, but muscle, tendon and bone are not.',
    detail: [
      'Granulation tissue and rolled wound edges are common. Slough or eschar may be present as long as it does not hide the base.',
      'The wound may extend sideways under the skin edge (undermining) or as a narrow track (tunneling).',
      'How deep a stage 3 injury is depends on the site: where there is little fat, such as the ear, the bridge of the nose or the ankle, it can be shallow.',
    ],
  },
  {
    id: 'stage-4', family: 'pressure', label: 'Stage 4',
    definingFeature: 'Full-thickness skin and tissue loss with fascia, muscle, tendon, ligament, cartilage or bone exposed or directly felt in the wound.',
    detail: [
      'Undermining and tunneling are common, and slough or eschar may be present.',
      'Exposed bone raises concern for bone infection; that is assessed by the treating team ([[find.wound-infection-signs]]).',
    ],
  },
  {
    id: 'unstageable', family: 'pressure', label: 'Unstageable',
    definingFeature: 'Full-thickness loss whose base is hidden by slough or eschar, so its depth cannot be seen.',
    detail: [
      'Once the dead tissue is removed ([[proc.debridement]]), a stage 3 or stage 4 injury is revealed. It is never stage 1 or 2 underneath.',
      'Dry, firmly attached, intact eschar on a heel or on a limb with poor blood supply, with no redness or softness around it, is usually left in place; that decision belongs to the wound team ([[find.skin-necrosis-and-eschar]]).',
    ],
  },
  {
    id: 'dti', family: 'pressure', label: 'Deep tissue injury',
    definingFeature: 'Persistent non-blanchable deep red, maroon or purple color, or a blood-filled blister: damage that started deep, near the bone, under skin that may still be intact.',
    detail: [
      'Pain and a change in temperature often come before the color change. The area may feel boggy (soft and waterlogged) or firm.',
      'On dark skin the color is harder to see: look for an area clearly darker than the surrounding skin and feel for warmth, coolness or bogginess ([[find.skin-tone-assessment]]).',
      'It can open quickly to show its true depth, or it can resolve without tissue loss. It is watched closely and re-staged if it opens.',
    ],
  },
  {
    id: 'moisture-damage', family: 'other', label: 'Moisture-associated skin damage',
    definingFeature: 'Inflamed, sometimes eroded skin caused by prolonged wetness (urine, stool, sweat), with diffuse irregular edges, not centered on a bony point.',
    detail: [
      'It is superficial and often burns or itches. It tends to follow skin folds and the area that is wet.',
      'Wet skin is also more easily damaged by pressure and shear, so both problems can be present together ([[proc.pressure-injury-prevention]]).',
    ],
  },
  {
    id: 'skin-tear', family: 'other', label: 'Skin tear',
    definingFeature: 'A traumatic wound from friction, shear or a knock, in which a flap of skin separates; typical on the arms and shins of people with thin, fragile skin.',
    detail: [
      'The cause is a single event (a bump, a fall, tape being pulled off), not sustained pressure ([[phys.skin-aging]]).',
    ],
  },
  {
    id: 'venous-ulcer', family: 'other', label: 'Venous leg ulcer',
    definingFeature: 'A shallow, irregular, wet ulcer on the lower leg, usually above the inner ankle, with leg swelling and brown skin staining.',
    detail: [
      'It is caused by high pressure in the leg veins, not by pressure on the skin from outside ([[cond.leg-ulcers]]).',
    ],
  },
  {
    id: 'arterial-ulcer', family: 'other', label: 'Arterial ulcer',
    definingFeature: 'A painful, "punched-out" ulcer with a pale, dry base on the toes, foot or outer ankle of a cool limb with weak pulses.',
    detail: [
      'It is caused by too little blood reaching the tissue ([[cond.leg-ulcers]]). The blood supply is assessed before any dead tissue is removed.',
    ],
  },
  {
    id: 'diabetic-foot-ulcer', family: 'other', label: 'Diabetic (neuropathic) foot ulcer',
    definingFeature: 'A usually painless ulcer on a weight-bearing part of the sole, ringed by thick callus, in a foot that has lost protective sensation.',
    detail: [
      'Repeated pressure from walking plays a part, but these ulcers are described with diabetic-foot classification systems, not with pressure-injury stages ([[cond.diabetic-foot-ulcer]]).',
    ],
  },
];

export const CLASSIFICATION_BY_ID: Record<ClassificationId, Classification> = CLASSIFICATIONS.reduce((m, c) => {
  m[c.id] = c;
  return m;
}, {} as Record<ClassificationId, Classification>);

export const PRESSURE_STAGES: PressureStage[] = ['stage-1', 'stage-2', 'stage-3', 'stage-4', 'unstageable', 'dti'];
export const OTHER_WOUNDS: OtherWound[] = ['moisture-damage', 'skin-tear', 'venous-ulcer', 'arterial-ulcer', 'diabetic-foot-ulcer'];

/* ------------------------------------------------------------------ the staging rule */

export interface PressureFindings {
  /** the skin surface is unbroken */
  skinIntact: boolean;
  /** a color change that does not fade when pressed (or, on dark skin, a persistent darker patch with a change in feel) */
  nonBlanchable: boolean;
  /** persistent deep red, maroon or purple color */
  deepDiscoloration: boolean;
  blister: 'none' | 'serum' | 'blood';
  /** slough or eschar hides the base */
  baseObscured: boolean;
  /** deepest tissue seen or felt in the wound today (null when the skin is intact or the base is hidden) */
  deepestVisible: LayerId | null;
  /** deepest tissue recorded at any earlier assessment, for a healing wound */
  deepestDocumented?: LayerId | null;
}

/**
 * The simplified staging rule described at the top of this file. Returns null when the findings do not amount to a
 * pressure injury (intact skin whose color change blanches).
 */
export function classifyPressureInjury(f: PressureFindings): PressureStage | null {
  if (f.baseObscured) return 'unstageable';
  if (f.deepDiscoloration || f.blister === 'blood') return 'dti';
  if (f.skinIntact) {
    if (f.blister === 'serum') return 'stage-2';
    return f.nonBlanchable ? 'stage-1' : null;
  }
  const deepest = deeperLayer(f.deepestVisible, f.deepestDocumented ?? null);
  if (deepest === null) return null;
  if (deepest === 'muscle' || deepest === 'bone') return 'stage-4';
  if (deepest === 'fat') return 'stage-3';
  return 'stage-2';
}

/* ------------------------------------------------------------------ the "deepest tissue" question */

export type TissueAnswer = 'intact' | LayerId | 'hidden';

export const TISSUE_OPTIONS: { id: TissueAnswer; label: string }[] = [
  { id: 'intact', label: 'None: the skin is not broken' },
  { id: 'epidermis', label: 'Epidermis only' },
  { id: 'dermis', label: 'Dermis' },
  { id: 'fat', label: 'Fat' },
  { id: 'muscle', label: 'Muscle or fascia' },
  { id: 'bone', label: 'Bone' },
  { id: 'hidden', label: 'Cannot be seen yet' },
];

export const TISSUE_LABEL: Record<TissueAnswer, string> = TISSUE_OPTIONS.reduce((m, o) => {
  m[o.id] = o.label;
  return m;
}, {} as Record<TissueAnswer, string>);

/* ------------------------------------------------------------------ drawings */

export interface CraterSpec { layer: LayerId; /** 0–1 of the way through that layer */ fraction: number; /** half the width at the surface, drawing units */ halfWidth: number }

export interface WoundDrawing {
  surface: 'intact' | 'open' | 'blister-serum' | 'blister-blood' | 'flap';
  /** color change under or in the skin */
  discolor: 'none' | 'red' | 'purple' | 'darker';
  /** the open wound as it is today (null when the skin is intact) */
  crater: CraterSpec | null;
  /** what lines the visible base, in order from most to least */
  bed: BedId[];
  /** dead tissue that hides the base */
  cover: 'none' | 'slough' | 'eschar';
  /** the wound extends sideways under the skin edge */
  undermining: boolean;
  /** for a healing wound: the depth it once reached, now filled with new tissue */
  healedFrom: { layer: LayerId; fraction: number } | null;
}

/* ------------------------------------------------------------------ cases (all synthetic) */

export interface WoundCase {
  id: string;
  title: string;
  /** one line: who and the setting (synthetic) */
  patient: string;
  site: string;
  skinTone: SkinToneId;
  /** what is seen and felt */
  appearance: string[];
  answer: ClassificationId;
  /** present for wounds caused by pressure: the tidy findings the staging rule reads */
  findings?: PressureFindings;
  acceptedTissues: TissueAnswer[];
  drawing: WoundDrawing;
  /** linked text: why this is the answer */
  explanation: string;
  /** linked text: why the tissue answer is what it is */
  tissueNote: string;
  /** linked text: the point to take away */
  takeaway: string;
  /** which general teaching notes to show with the feedback */
  notes: TeachingNoteId[];
}

export type TeachingNoteId = 'reverse-staging' | 'skin-tone' | 'not-everything-is-pressure' | 'depth-varies';

export const TEACHING_NOTES: Record<TeachingNoteId, { title: string; text: string }> = {
  'reverse-staging': {
    title: 'Why a stage never goes backward',
    text: 'A deep wound does not rebuild the layers it lost. It fills with granulation tissue and then scar ([[phys.wound-healing]], [[phys.scar-formation]]), which is weaker than the fat and muscle that were there. So a stage 4 injury that is nearly closed is a "healing stage 4", never a stage 2, and when closed it is a "healed stage 4". Recording the deepest stage also warns the next team that this site breaks down easily.',
  },
  'skin-tone': {
    title: 'Early injury on darker skin',
    text: 'The teaching sign "redness that does not blanch" was described on light skin. On dark skin, early damage may show as a patch that is darker, or has a purple, blue or grey tint, compared with the skin around it, and blanching may not be visible at all. Use good light, compare with the same site on the other side, and use touch: warmth or coolness, firmness or bogginess, and tenderness ([[find.skin-tone-assessment]]). Missing these signs means damage is found later and deeper.',
  },
  'not-everything-is-pressure': {
    title: 'Stages are only for pressure injuries',
    text: 'The stage numbers describe wounds caused by pressure, or pressure with shear, usually over a bony point or under a medical device. A wound with another cause is named for that cause and described by its depth and bed ([[proc.wound-assessment]]). Calling moisture damage or a skin tear "stage 2" points the care plan at the wrong cause.',
  },
  'depth-varies': {
    title: 'Depth depends on the site',
    text: 'The stage is set by which tissue is exposed, not by how many millimetres deep the wound is. Over the sacrum or buttock, with a thick layer of fat ([[anat.hypodermis]]), a stage 3 injury can be deep; over the heel, ankle or ear there is so little fat that deep structures are close to the surface.',
  },
};

const NO_FINDING: Pick<PressureFindings, 'nonBlanchable' | 'deepDiscoloration' | 'blister' | 'baseObscured' | 'deepestVisible'> = {
  nonBlanchable: false, deepDiscoloration: false, blister: 'none', baseObscured: false, deepestVisible: null,
};
const INTACT_DRAWING: WoundDrawing = { surface: 'intact', discolor: 'none', crater: null, bed: [], cover: 'none', undermining: false, healedFrom: null };
const OPEN_DRAWING: WoundDrawing = { surface: 'open', discolor: 'none', crater: null, bed: [], cover: 'none', undermining: false, healedFrom: null };

export const WOUND_CASES: WoundCase[] = [
  {
    id: 'sacrum-red-light', title: 'A red patch that stays red',
    patient: 'A 79-year-old woman, three days in bed with pneumonia.',
    site: 'Sacrum (the base of the spine)', skinTone: 'light',
    appearance: [
      'A red patch about the size of a coin over the sacrum. The skin is unbroken.',
      'Pressing it with a finger for a few seconds does not make it turn pale: the redness stays.',
      'It is slightly warmer than the skin around it and tender. There is no purple or maroon tint and no blister.',
    ],
    answer: 'stage-1',
    findings: { ...NO_FINDING, skinIntact: true, nonBlanchable: true },
    acceptedTissues: ['intact'],
    drawing: { ...INTACT_DRAWING, discolor: 'red' },
    explanation: 'Intact skin with redness that does not blanch is stage 1. The pressure has already damaged the small vessels of the skin, so the red color no longer empties when pressed.',
    tissueNote: 'No tissue has been lost: the skin surface is intact.',
    takeaway: 'Stage 1 is the stage at which the damage can still be turned around by taking the pressure off ([[proc.pressure-injury-prevention]]).',
    notes: [],
  },
  {
    id: 'hip-darker-dark', title: 'No redness to see',
    patient: 'A 66-year-old man with dark brown skin, lying mostly on his right side after a stroke.',
    site: 'Right hip (over the greater trochanter, the bony point of the upper thigh bone)', skinTone: 'dark',
    appearance: [
      'No redness is visible. In good light there is a patch slightly darker than the skin around it and darker than the same place on the left hip. It has no purple or maroon tint.',
      'The patch feels warmer and firmer than the nearby skin, and he pulls away when it is touched.',
      'Pressing it makes no visible change. The skin is unbroken; there is no blister.',
    ],
    answer: 'stage-1',
    findings: { ...NO_FINDING, skinIntact: true, nonBlanchable: true },
    acceptedTissues: ['intact'],
    drawing: { ...INTACT_DRAWING, discolor: 'darker' },
    explanation: 'This is stage 1 as it appears on dark skin: intact skin over a bony point with a persistent color difference from the surrounding skin and a change in warmth, firmness and tenderness. Waiting for "redness" would miss it.',
    tissueNote: 'No tissue has been lost: the skin surface is intact.',
    takeaway: 'On dark skin, compare with the surrounding skin and the opposite side, and use touch as well as sight.',
    notes: ['skin-tone'],
  },
  {
    id: 'sacrum-shallow-pink', title: 'A shallow, pink, open area',
    patient: 'A 71-year-old man recovering from abdominal surgery, sitting propped up in bed most of the day.',
    site: 'Sacrum', skinTone: 'medium',
    appearance: [
      'A shallow open area with a pink-red, moist, shiny base, centered over the bone.',
      'No yellow or black tissue, no bumpy red granulation tissue, and no fat is visible.',
      'The edges are distinct and flat. The skin around it is dry; he is continent.',
    ],
    answer: 'stage-2',
    findings: { ...NO_FINDING, skinIntact: false, nonBlanchable: true, deepestVisible: 'dermis' },
    acceptedTissues: ['dermis'],
    drawing: { ...OPEN_DRAWING, crater: { layer: 'dermis', fraction: 0.45, halfWidth: 34 }, bed: ['pink'] },
    explanation: 'A shallow wound over a bony point whose base is pink, moist dermis, with no slough, eschar, granulation tissue or fat, is stage 2: a partial-thickness loss.',
    tissueNote: 'The epidermis is gone and the dermis is exposed, but the wound does not pass through it: no fat is seen.',
    takeaway: 'Stage 2 has a clean pink bed. Slough, eschar or visible fat always means a deeper stage.',
    notes: [],
  },
  {
    id: 'heel-serum-blister', title: 'A clear blister on the heel',
    patient: 'A 58-year-old woman on bed rest with a leg in a splint.',
    site: 'Back of the left heel', skinTone: 'light',
    appearance: [
      'An unbroken blister filled with clear, straw-colored fluid, where the heel has been resting on the mattress.',
      'The skin around it is slightly red. There is no purple or maroon color and no blood in the blister.',
    ],
    answer: 'stage-2',
    findings: { ...NO_FINDING, skinIntact: true, nonBlanchable: true, blister: 'serum' },
    acceptedTissues: ['dermis', 'epidermis'],
    drawing: { ...INTACT_DRAWING, surface: 'blister-serum', discolor: 'red' },
    explanation: 'A serum-filled blister caused by pressure is stage 2: the epidermis has lifted off the dermis, a partial-thickness injury, even though the blister roof is still in place. Compare [[find.blisters]].',
    tissueNote: 'The split is between the epidermis and the dermis, so the dermis is the deepest layer involved.',
    takeaway: 'Look at what fills a pressure blister: clear fluid is stage 2, blood suggests a deep tissue injury.',
    notes: [],
  },
  {
    id: 'buttock-fat-visible', title: 'A crater with yellow fat in it',
    patient: 'A 45-year-old man who uses a wheelchair, seen in clinic.',
    site: 'Left buttock, over the ischial tuberosity (the "sitting bone")', skinTone: 'medium',
    appearance: [
      'A crater with rolled edges. Globules of yellow fat are visible in its walls, and the base is mostly red, bumpy granulation tissue with a few strands of yellow slough that do not hide it.',
      'A gloved finger slides a short way under the skin edge on one side (undermining).',
      'No muscle, tendon or bone can be seen or felt at the base.',
    ],
    answer: 'stage-3',
    findings: { ...NO_FINDING, skinIntact: false, nonBlanchable: true, deepestVisible: 'fat' },
    acceptedTissues: ['fat'],
    drawing: { ...OPEN_DRAWING, crater: { layer: 'fat', fraction: 0.6, halfWidth: 40 }, bed: ['granulation', 'slough'], undermining: true },
    explanation: 'Fat is visible, so the full thickness of the skin has been lost, but no muscle, tendon or bone is exposed or felt: stage 3. A little slough does not change the stage as long as the base can still be seen.',
    tissueNote: 'The wound has passed through the epidermis and dermis into the fat and stops there.',
    takeaway: 'Visible fat is the line between stage 2 and stage 3; exposed or felt muscle, tendon or bone is the line between stage 3 and stage 4.',
    notes: ['depth-varies'],
  },
  {
    id: 'sacrum-bone-felt', title: 'Something hard at the base',
    patient: 'An 84-year-old woman admitted from home, where she had been unable to get out of bed for some weeks.',
    site: 'Sacrum', skinTone: 'light',
    appearance: [
      'A deep crater. The walls show fat and dark red muscle; part of the base is covered with slough, but the rest is clearly visible.',
      'A probe touches smooth, hard bone at the base.',
      'The wound extends under the skin edge all the way around.',
    ],
    answer: 'stage-4',
    findings: { ...NO_FINDING, skinIntact: false, nonBlanchable: true, deepestVisible: 'bone' },
    acceptedTissues: ['bone'],
    drawing: { ...OPEN_DRAWING, crater: { layer: 'bone', fraction: 0.05, halfWidth: 46 }, bed: ['slough', 'granulation'], undermining: true },
    explanation: 'Bone can be felt directly in the wound: stage 4. The slough here covers only part of the base, so the depth is known and the wound is not "unstageable".',
    tissueNote: 'The wound passes through skin, fat and muscle and reaches bone.',
    takeaway: 'Stage 4 is defined by what is exposed or directly felt: fascia, muscle, tendon, ligament, cartilage or bone.',
    notes: [],
  },
  {
    id: 'sacrum-slough-covered', title: 'A base nobody can see',
    patient: 'A 77-year-old man transferred from another hospital after a long stay in intensive care.',
    site: 'Sacrum', skinTone: 'medium',
    appearance: [
      'An open wound whose whole base is covered by a thick layer of yellow-tan slough with a patch of soft black eschar in the middle.',
      'Nothing under that layer can be seen or felt. The surrounding skin is red and swollen.',
    ],
    answer: 'unstageable',
    findings: { ...NO_FINDING, skinIntact: false, nonBlanchable: true, baseObscured: true },
    acceptedTissues: ['hidden'],
    drawing: { ...OPEN_DRAWING, crater: { layer: 'dermis', fraction: 0.8, halfWidth: 42 }, bed: ['slough', 'eschar'], cover: 'slough' },
    explanation: 'Slough and eschar hide the whole base, so the depth cannot be determined: unstageable. Dead tissue of this kind only forms in full-thickness wounds, so a stage 3 or stage 4 injury lies underneath.',
    tissueNote: 'The honest answer is that the deepest tissue cannot be seen yet. It will be known after the dead tissue is removed ([[proc.debridement]]).',
    takeaway: 'Unstageable does not mean "not serious": it means at least stage 3, depth unknown.',
    notes: [],
  },
  {
    id: 'heel-dry-eschar', title: 'A dry black cap on the heel',
    patient: 'An 81-year-old man with poor leg circulation, in a nursing home.',
    site: 'Back of the right heel', skinTone: 'light',
    appearance: [
      'A dry, hard, black cap of eschar, firmly attached, with intact edges.',
      'The skin around it is not red, swollen or soft, and nothing is draining from under it.',
      'What lies under the eschar cannot be seen.',
    ],
    answer: 'unstageable',
    findings: { ...NO_FINDING, skinIntact: false, nonBlanchable: false, baseObscured: true },
    acceptedTissues: ['hidden'],
    drawing: { ...OPEN_DRAWING, crater: { layer: 'dermis', fraction: 0.6, halfWidth: 36 }, bed: ['eschar'], cover: 'eschar' },
    explanation: 'Eschar hides the base, so this is unstageable. On a heel, or on a limb with poor blood supply, dry stable eschar like this acts as a natural cover and is usually left alone rather than softened or removed; the wound team decides ([[find.skin-necrosis-and-eschar]]).',
    tissueNote: 'The depth is hidden under the eschar. The heel has almost no fat, so bone is not far below.',
    takeaway: 'Do not guess a number for a covered wound, and do not assume that all eschar should come off.',
    notes: ['depth-varies'],
  },
  {
    id: 'heel-purple-light', title: 'A purple, boggy heel',
    patient: 'A 69-year-old woman, the morning after a six-hour operation lying on her back.',
    site: 'Back of the left heel', skinTone: 'light',
    appearance: [
      'A maroon-to-purple patch with an indistinct edge. The skin over it is unbroken.',
      'It does not blanch. It feels boggy (soft and waterlogged) and cooler than the other heel, and it is painful.',
    ],
    answer: 'dti',
    findings: { ...NO_FINDING, skinIntact: true, nonBlanchable: true, deepDiscoloration: true },
    acceptedTissues: ['hidden', 'intact'],
    drawing: { ...INTACT_DRAWING, discolor: 'purple' },
    explanation: 'Persistent maroon or purple color under intact skin, with a boggy feel and pain, is a deep tissue injury. The damage began where muscle is squeezed against bone and is showing through to the surface; stage 1 never has purple or maroon color.',
    tissueNote: 'The skin is intact, so no tissue loss can be seen, but the injured tissue is deep and its extent is not yet known. Either "the skin is not broken" or "cannot be seen yet" is a fair answer; the second is the more useful warning.',
    takeaway: 'Purple is not "a bad stage 1". It may open within days to show a deep wound, so it is offloaded and watched closely.',
    notes: [],
  },
  {
    id: 'buttock-blood-blister-dark', title: 'A dark blister',
    patient: 'A 73-year-old woman with dark brown skin, found on the floor at home after a fall many hours earlier.',
    site: 'Right buttock', skinTone: 'dark',
    appearance: [
      'A blister filled with dark blood, on an area that looks deep purple-black and clearly darker than the skin around it.',
      'The area is cooler than the surrounding skin, feels boggy and is very tender.',
    ],
    answer: 'dti',
    findings: { ...NO_FINDING, skinIntact: true, nonBlanchable: true, deepDiscoloration: true, blister: 'blood' },
    acceptedTissues: ['hidden'],
    drawing: { ...INTACT_DRAWING, surface: 'blister-blood', discolor: 'purple' },
    explanation: 'A blood-filled blister over a deeply discolored, boggy area is a deep tissue injury, not stage 2. Blood in the blister means the damage reaches below the epidermis into tissue with blood vessels, and the color and feel point to injury deeper still.',
    tissueNote: 'The depth of the damage cannot be seen yet. It will declare itself over the following days.',
    takeaway: 'On dark skin a deep tissue injury is found by comparing with the surrounding skin and by feel: temperature, bogginess and pain.',
    notes: ['skin-tone'],
  },
  {
    id: 'sacrum-healing-deep', title: 'Nearly closed',
    patient: 'A 62-year-old man with a spinal cord injury, at a follow-up visit.',
    site: 'Sacrum', skinTone: 'medium',
    appearance: [
      'Six weeks ago the record described a deep pressure injury with muscle visible at the base.',
      'Today the wound is shallow: its base is level, red granulation tissue, and a rim of thin new pink skin is growing in from the edges.',
      'No slough or eschar. No fat or muscle can be seen now.',
    ],
    answer: 'stage-4',
    findings: { ...NO_FINDING, skinIntact: false, nonBlanchable: true, deepestVisible: 'dermis', deepestDocumented: 'muscle' },
    acceptedTissues: ['muscle'],
    drawing: { ...OPEN_DRAWING, crater: { layer: 'dermis', fraction: 0.4, halfWidth: 30 }, bed: ['granulation'], healedFrom: { layer: 'muscle', fraction: 0.4 } },
    explanation: 'This is a healing stage 4 pressure injury. It looks shallow today, but the crater has filled with granulation tissue, not with new fat and muscle. The stage stays at the deepest level the wound reached.',
    tissueNote: 'The deepest tissue involved is the muscle recorded earlier, even though it is now covered by new tissue.',
    takeaway: 'Describe progress with measurements and the look of the bed ("healing stage 4, granulating"), never by counting the stage back down.',
    notes: ['reverse-staging'],
  },
  {
    id: 'perineum-moisture', title: 'Sore, wet skin',
    patient: 'An 88-year-old woman with urinary and fecal incontinence, who walks with a frame.',
    site: 'Inner buttocks, the crease between them and the upper inner thighs', skinTone: 'light',
    appearance: [
      'Bright red, shiny, wet-looking skin spread across both sides, with patchy shallow raw areas and irregular, blurred edges.',
      'It follows the skin folds and the area that is in contact with urine and stool. It is not centered on a bony point.',
      'She says it burns and stings.',
    ],
    answer: 'moisture-damage',
    acceptedTissues: ['epidermis', 'dermis'],
    drawing: { ...OPEN_DRAWING, discolor: 'red', crater: { layer: 'epidermis', fraction: 0.9, halfWidth: 58 }, bed: ['pink'] },
    explanation: 'Diffuse, superficial, burning damage that follows wet skin and skin folds, away from a bony point, is moisture-associated skin damage (here from incontinence). It is not staged, although it is often mislabelled "stage 2".',
    tissueNote: 'The damage is superficial: the epidermis is eroded in patches, at most exposing the top of the dermis.',
    takeaway: 'Ask what caused the wound. Moisture damage is treated by keeping the skin clean, dry and protected; it also makes pressure injury more likely.',
    notes: ['not-everything-is-pressure'],
  },
  {
    id: 'forearm-skin-tear', title: 'A flap of skin on the forearm',
    patient: 'A 90-year-old man with thin, fragile skin, who knocked his arm on a bed rail.',
    site: 'Back of the right forearm', skinTone: 'light',
    appearance: [
      'A flap of thin skin has been pushed back like a lid, leaving a moist pink-red area that oozes a little blood.',
      'It happened in a moment, during a move. There is purple bruising of fragile skin nearby.',
    ],
    answer: 'skin-tear',
    acceptedTissues: ['dermis'],
    drawing: { ...OPEN_DRAWING, surface: 'flap', crater: { layer: 'dermis', fraction: 0.25, halfWidth: 36 }, bed: ['pink'] },
    explanation: 'A skin flap raised by a single knock on fragile skin, on the forearm rather than over a pressure point, is a skin tear: a traumatic wound, not a pressure injury, so it has no stage.',
    tissueNote: 'The epidermis has separated and been pushed back, exposing the dermis.',
    takeaway: 'Skin tears are prevented by gentle handling, padding of rails and care with tapes ([[phys.skin-aging]]).',
    notes: ['not-everything-is-pressure'],
  },
  {
    id: 'ankle-venous', title: 'A wet ulcer above the ankle',
    patient: 'A 67-year-old woman with long-standing varicose veins and swollen legs.',
    site: 'Inner side of the left lower leg, just above the ankle bone', skinTone: 'medium',
    appearance: [
      'A shallow ulcer with an irregular edge and a red base with some slough. It produces a lot of fluid.',
      'The leg is swollen, and the skin around the ulcer is stained brown, thickened and itchy.',
      'The foot is warm with easily felt pulses. The ache eases when the leg is raised.',
    ],
    answer: 'venous-ulcer',
    acceptedTissues: ['dermis'],
    drawing: { ...OPEN_DRAWING, discolor: 'darker', crater: { layer: 'dermis', fraction: 0.7, halfWidth: 46 }, bed: ['granulation', 'slough'] },
    explanation: 'A shallow, wet, irregular ulcer above the inner ankle in a swollen leg with brown staining is a venous leg ulcer. Its cause is high pressure inside the leg veins, so the pressure-injury stages do not apply ([[cond.leg-ulcers]]).',
    tissueNote: 'Venous ulcers are typically shallow: this one lies within the dermis.',
    takeaway: 'Site, swelling, skin staining and a warm foot with good pulses point to a venous cause.',
    notes: ['not-everything-is-pressure'],
  },
  {
    id: 'toe-arterial', title: 'A punched-out ulcer on a cold foot',
    patient: 'A 74-year-old man who smokes and gets calf pain when walking.',
    site: 'Tip of the right second toe', skinTone: 'light',
    appearance: [
      'A small, round ulcer with a sharp "punched-out" edge and a pale, dry base that goes down to the fat. It hardly bleeds.',
      'The foot is cool, shiny and hairless, and the foot pulses cannot be felt.',
      'The pain is worse in bed at night and eases when he hangs the leg down.',
    ],
    answer: 'arterial-ulcer',
    acceptedTissues: ['fat'],
    drawing: { ...OPEN_DRAWING, crater: { layer: 'fat', fraction: 0.35, halfWidth: 22 }, bed: ['pale'] },
    explanation: 'A painful, punched-out ulcer with a pale dry base at the far end of a cool, pulseless limb is an arterial ulcer, caused by too little blood supply ([[cond.leg-ulcers]]). It is named for its cause, not staged.',
    tissueNote: 'As described, the pale base reaches the fat.',
    takeaway: 'A cool foot, absent pulses and pain eased by hanging the leg down point to an arterial cause, which changes what is safe to do to the wound.',
    notes: ['not-everything-is-pressure'],
  },
  {
    id: 'sole-neuropathic', title: 'A painless hole in the sole',
    patient: 'A 59-year-old man with type 2 diabetes for twenty years, who noticed fluid on his sock.',
    site: 'Sole of the left foot, under the ball of the big toe', skinTone: 'dark',
    appearance: [
      'A round ulcer surrounded by a thick ring of hard callus. The base is red granulation tissue down to the fat.',
      'He feels no pain from it and cannot feel light touch on the sole.',
      'The foot is warm and the foot pulses are present.',
    ],
    answer: 'diabetic-foot-ulcer',
    acceptedTissues: ['fat'],
    drawing: { ...OPEN_DRAWING, crater: { layer: 'fat', fraction: 0.45, halfWidth: 26 }, bed: ['granulation'] },
    explanation: 'A painless ulcer ringed by callus on a weight-bearing part of the sole, in a foot without protective sensation, is a diabetic (neuropathic) foot ulcer ([[cond.diabetic-foot-ulcer]]). Walking pressure contributes, but it is described with diabetic-foot systems, not pressure-injury stages.',
    tissueNote: 'As described, the base reaches the fat. In a real foot the depth is checked by gentle probing, because these ulcers are often deeper than they look.',
    takeaway: 'Loss of sensation removes the warning of pain; site, callus and numbness identify this ulcer.',
    notes: ['not-everything-is-pressure'],
  },
];

export const CASE_BY_ID: Record<string, WoundCase> = WOUND_CASES.reduce((m, c) => {
  m[c.id] = c;
  return m;
}, {} as Record<string, WoundCase>);

/** The case whose drawing illustrates each pressure stage on the reference tab */
export const REFERENCE_CASE: Record<PressureStage, string> = {
  'stage-1': 'sacrum-red-light',
  'stage-2': 'sacrum-shallow-pink',
  'stage-3': 'buttock-fat-visible',
  'stage-4': 'sacrum-bone-felt',
  unstageable: 'sacrum-slough-covered',
  dti: 'heel-purple-light',
};

/**
 * The same case drawn on another skin tone (used by the reference tab). On dark skin the red of early injury is not
 * drawn as red: it becomes "darker than the surrounding skin", which is the point being taught.
 */
export function withSkinTone(c: WoundCase, tone: SkinToneId): WoundCase {
  const discolor = tone === 'dark' && c.drawing.discolor === 'red' ? 'darker' : c.drawing.discolor;
  return { ...c, skinTone: tone, drawing: { ...c.drawing, discolor } };
}

/* ------------------------------------------------------------------ text alternative for a drawing */

const LAYER_WORDS: Record<LayerId, string> = { epidermis: 'the epidermis', dermis: 'the dermis', fat: 'the fat layer', muscle: 'the muscle layer', bone: 'the bone' };
const BED_WORDS: Record<BedId, string> = { pink: 'pink, moist dermis', granulation: 'red granulation tissue', slough: 'yellow slough', eschar: 'black eschar', pale: 'a pale, dry surface' };
const DISCOLOR_WORDS: Record<Exclude<WoundDrawing['discolor'], 'none'>, string> = {
  red: 'a red area in and under the skin',
  purple: 'a deep purple area under the skin that is widest where the muscle meets the bone and narrows toward the surface',
  darker: 'an area darker than the skin beside it',
};

/** A sentence-by-sentence description of the schematic cross-section, for screen readers and as a caption */
export function drawingAltText(c: WoundCase): string {
  const d = c.drawing;
  const parts: string[] = [`Schematic cross-section of ${SKIN_TONES[c.skinTone].label} with five layers from the surface down: epidermis, dermis, fat, muscle and bone.`];
  if (d.surface === 'intact') parts.push('The skin surface is unbroken.');
  if (d.surface === 'blister-serum') parts.push('A dome-shaped blister: the epidermis is lifted off the dermis as an unbroken roof, and clear fluid fills the space between them.');
  if (d.surface === 'blister-blood') parts.push('A dome-shaped blister: the epidermis is lifted off the dermis as an unbroken roof, and dark blood fills the space between them.');
  if (d.surface === 'flap') parts.push('A thin flap of the top layer is lifted and folded back at one side of the wound.');
  if (d.discolor !== 'none') parts.push(`There is ${DISCOLOR_WORDS[d.discolor]}.`);
  if (d.crater) {
    if (d.cover !== 'none') {
      parts.push(`An open wound is filled with ${d.bed.map((b) => BED_WORDS[b]).join(' and ')}, which hides its base. A dashed outline with question marks shows that its true depth is unknown and may reach the fat, muscle or bone.`);
    } else {
      parts.push(`An open wound reaches into ${LAYER_WORDS[d.crater.layer]}${d.bed.length ? `; its base is lined with ${d.bed.map((b) => BED_WORDS[b]).join(' and ')}` : ''}.`);
    }
  }
  if (d.undermining) parts.push('The wound extends sideways under the skin edge (undermining).');
  if (d.healedFrom) parts.push(`A dotted outline shows that the wound once reached ${LAYER_WORDS[d.healedFrom.layer]}; that space is now filled with granulation and scar tissue, not with the original layers.`);
  return parts.join(' ');
}

/* ------------------------------------------------------------------ scoring a staging answer */

/** Points for naming the classification exactly */
export const POINTS_CLASSIFICATION = 2;
/** Points for recognising that a wound is not a pressure injury but naming the wrong kind */
export const POINTS_FAMILY_ONLY = 1;
/** Points for the deepest tissue involved */
export const POINTS_TISSUE = 1;
export const MAX_CASE_POINTS = POINTS_CLASSIFICATION + POINTS_TISSUE;

export interface StagingAnswer { classification: ClassificationId; tissue: TissueAnswer }

export interface StagingResult {
  classificationCorrect: boolean;
  classificationPoints: number;
  tissueCorrect: boolean;
  tissuePoints: number;
  points: number;
  max: number;
  /** linked text: one paragraph on the classification choice */
  classificationFeedback: string;
  /** linked text: one paragraph on the tissue choice */
  tissueFeedback: string;
}

export function scoreStaging(c: WoundCase, a: StagingAnswer): StagingResult {
  const right = CLASSIFICATION_BY_ID[c.answer];
  const picked = CLASSIFICATION_BY_ID[a.classification];
  const classificationCorrect = a.classification === c.answer;
  let classificationPoints = 0;
  let classificationFeedback: string;
  if (classificationCorrect) {
    classificationPoints = POINTS_CLASSIFICATION;
    classificationFeedback = `Correct: ${right.label}. ${c.explanation}`;
  } else if (right.family === 'other' && picked.family === 'other') {
    classificationPoints = POINTS_FAMILY_ONLY;
    classificationFeedback = `Partly right: this is not a pressure injury, but it is a ${right.label.toLowerCase()}, not a ${picked.label.toLowerCase()}. ${c.explanation}`;
  } else if (right.family === 'other') {
    classificationFeedback = `This wound was not caused by pressure, so it is not given a stage. It is a ${right.label.toLowerCase()}. ${c.explanation}`;
  } else if (picked.family === 'other') {
    classificationFeedback = `This wound lies over a pressure point and was caused by pressure, so it is staged: ${right.label}. ${c.explanation}`;
  } else {
    classificationFeedback = `The answer is ${right.label}, not ${picked.label}. ${picked.label} is defined by: ${picked.definingFeature} ${c.explanation}`;
  }
  const tissueCorrect = c.acceptedTissues.indexOf(a.tissue) >= 0;
  const tissueFeedback = `${tissueCorrect ? 'Correct.' : `Not quite: the answer is "${TISSUE_LABEL[c.acceptedTissues[0]]}".`} ${c.tissueNote}`;
  const tissuePoints = tissueCorrect ? POINTS_TISSUE : 0;
  return {
    classificationCorrect, classificationPoints, tissueCorrect, tissuePoints,
    points: classificationPoints + tissuePoints, max: MAX_CASE_POINTS, classificationFeedback, tissueFeedback,
  };
}

/* ------------------------------------------------------------------ prevention mode */

export type RiskFactorId = 'immobility' | 'sensation' | 'moisture' | 'nutrition' | 'shear' | 'perfusion' | 'device' | 'previous';

export interface RiskFactor { id: RiskFactorId; label: string; /** linked text */ why: string }

export const RISK_FACTORS: RiskFactor[] = [
  { id: 'immobility', label: 'Cannot change position without help', why: 'Healthy people shift their weight every few minutes, even asleep. Without movement the same skin stays squeezed between bone and surface and its blood supply is cut off.' },
  { id: 'sensation', label: 'Reduced sensation or awareness', why: 'Discomfort is the signal to move. Nerve damage, sedation, or reduced consciousness removes it ([[phys.cutaneous-sensation]]).' },
  { id: 'moisture', label: 'Skin often wet (urine, stool, sweat, wound fluid)', why: 'Wet skin is softer, is damaged by smaller forces and sticks to the sheet, which increases friction ([[phys.skin-barrier]]).' },
  { id: 'nutrition', label: 'Poor food or fluid intake, or weight loss', why: 'Tissue that lacks protein, energy and fluid tolerates pressure less well and repairs more slowly ([[phys.wound-healing]]).' },
  { id: 'shear', label: 'Friction and shear', why: 'When the body slides while the skin stays stuck to the surface, the deeper layers are stretched and their vessels kinked. Sliding down a raised bed and being dragged during a move are typical causes.' },
  { id: 'perfusion', label: 'Poor blood flow or oxygen delivery to the skin', why: 'Skin that is already short of blood (shock, blood-vessel disease, medicines that narrow vessels) is injured by less pressure for less time ([[phys.cutaneous-blood-flow]]).' },
  { id: 'device', label: 'A medical device pressing on the skin', why: 'Tubes, masks, splints, collars and catheters press on small areas, often where there is little padding, and hide the skin beneath them.' },
  { id: 'previous', label: 'A previous or current pressure injury', why: 'A healed injury is scar, which is weaker than the tissue it replaced ([[phys.scar-formation]]), and the conditions that caused the first injury are often still present.' },
];

export const RISK_FACTOR_BY_ID: Record<RiskFactorId, RiskFactor> = RISK_FACTORS.reduce((m, r) => {
  m[r.id] = r;
  return m;
}, {} as Record<RiskFactorId, RiskFactor>);

export interface PreventionPatient {
  id: string;
  title: string;
  /** synthetic description */
  story: string[];
  /** the factors that apply, each with the words in the story that show it */
  present: Partial<Record<RiskFactorId, string>>;
  /** for factors that do not apply: the words in the story that rule them out */
  absent: Partial<Record<RiskFactorId, string>>;
  /** linked text */
  debrief: string;
}

export const PREVENTION_PATIENTS: PreventionPatient[] = [
  {
    id: 'hip-fracture', title: 'Two days after a hip fracture repair',
    story: [
      'An 83-year-old woman, two days after surgery for a broken hip. She lies on her back and needs two staff to turn her; they use a slide sheet and keep the bed nearly flat.',
      'She has eaten about a quarter of each meal since admission and says she has lost weight this year.',
      'A urinary catheter tube runs under her left thigh. Her skin is dry and she is continent of stool.',
      'She is alert, feels touch normally and tells staff when her heels hurt. Her feet are warm with good pulses. She has never had a pressure injury.',
    ],
    present: {
      immobility: 'She needs two staff to turn her.',
      nutrition: 'She eats a quarter of each meal and has lost weight.',
      device: 'The catheter tube runs under her thigh, where she lies on it.',
    },
    absent: {
      sensation: 'She is alert, feels touch normally and reports heel pain.',
      moisture: 'Her skin is dry; the catheter drains the urine and she is continent of stool.',
      shear: 'She is moved with a slide sheet and the bed is kept nearly flat.',
      perfusion: 'Her feet are warm with good pulses.',
      previous: 'She has never had a pressure injury.',
    },
    debrief: 'Three factors apply, and her heels and sacrum are the sites to watch. Note that she can feel and report pain: listen to it. Tubing is moved from under the body at every turn. See [[proc.pressure-injury-prevention]] and [[dev.pressure-redistribution-surfaces]].',
  },
  {
    id: 'wheelchair', title: 'A full-time wheelchair user',
    story: [
      'A 34-year-old man with a spinal cord injury at chest level sits in his wheelchair about ten hours a day. He cannot move or feel his body below the chest.',
      'He transfers on his own with a board and admits that he often drags his buttocks across it.',
      'Two years ago he had a pressure injury on the sacrum that has healed as a scar.',
      'He eats well and his weight is steady. He manages his bladder and bowel on a routine and his skin stays dry. His circulation is normal, and he wears no splints or tubes.',
    ],
    present: {
      immobility: 'He cannot move his lower body and sits for about ten hours a day.',
      sensation: 'He cannot feel below the chest.',
      shear: 'He drags his buttocks across the transfer board.',
      previous: 'He has a healed sacral pressure injury.',
    },
    absent: {
      moisture: 'His bladder and bowel routine keeps his skin dry.',
      nutrition: 'He eats well and his weight is steady.',
      perfusion: 'His circulation is normal.',
      device: 'He wears no splints or tubes.',
    },
    debrief: 'Four factors apply. Because he cannot feel, he has to replace the missing warning with habits: regular weight shifts, a daily skin check with a mirror, a fitted cushion and lifting rather than dragging during transfers ([[dev.pressure-redistribution-surfaces]]). The scar over the sacrum is a weak point for life.',
  },
  {
    id: 'intensive-care', title: 'Sedated in intensive care',
    story: [
      'A 71-year-old man is sedated and on a breathing machine for septic shock. He does not move or respond to touch.',
      'He needs a medicine that narrows blood vessels to support his blood pressure; his hands and feet are cool and mottled.',
      'The head of the bed is raised and he slides toward the foot of the bed between repositioning. He has frequent loose stools.',
      'The breathing tube is tied at the corner of his mouth and an oxygen probe is clipped to one ear. Tube feeding meets his calculated needs. He had no skin damage on admission and has no history of pressure injury.',
    ],
    present: {
      immobility: 'He is sedated and does not move.',
      sensation: 'He does not respond to touch.',
      moisture: 'He has frequent loose stools.',
      shear: 'He slides down the raised bed.',
      perfusion: 'He is in shock, on a vessel-narrowing medicine, with cool mottled hands and feet.',
      device: 'A breathing tube is tied at his mouth and a probe is clipped to his ear.',
    },
    absent: {
      nutrition: 'Tube feeding meets his calculated needs.',
      previous: 'He had no skin damage on admission and no history of pressure injury.',
    },
    debrief: 'Six of the eight apply at once, which is why critically ill patients are among those at highest risk. Skin under every device is checked and the device moved where that is safe. Cool, mottled skin ([[find.mottling]]) is a sign of the poor blood flow that makes the skin vulnerable.',
  },
  {
    id: 'day-surgery', title: 'Walking in for a short procedure',
    story: [
      'A 68-year-old woman walks into the day unit for a twenty-minute eye operation under local anesthetic.',
      'She is independent, eats normally, is continent and has normal sensation in her feet on testing. Her feet are warm with good pulses.',
      'She has no tubes or splints and has never had a pressure injury.',
    ],
    present: {},
    absent: {
      immobility: 'She walks in and is independent.',
      sensation: 'Her sensation is normal on testing.',
      moisture: 'She is continent.',
      nutrition: 'She eats normally.',
      shear: 'Nothing in the description suggests sliding or dragging.',
      perfusion: 'Her feet are warm with good pulses.',
      device: 'She has no tubes or splints.',
      previous: 'She has never had a pressure injury.',
    },
    debrief: 'None of these factors applies today. Risk is not fixed, though: it is reassessed whenever the situation changes, for example if a short procedure became a long operation or an unplanned stay in bed.',
  },
];

/** Points are decisions made correctly: one per factor, whether ticked or correctly left unticked */
export interface PreventionResult {
  /** factors that apply and were chosen */
  hits: RiskFactorId[];
  /** factors that apply and were not chosen */
  missed: RiskFactorId[];
  /** factors chosen that do not apply */
  falseAlarms: RiskFactorId[];
  points: number;
  max: number;
}

export function scorePrevention(p: PreventionPatient, chosen: RiskFactorId[]): PreventionResult {
  const hits: RiskFactorId[] = [];
  const missed: RiskFactorId[] = [];
  const falseAlarms: RiskFactorId[] = [];
  RISK_FACTORS.forEach((r) => {
    const applies = p.present[r.id] !== undefined;
    const picked = chosen.indexOf(r.id) >= 0;
    if (applies && picked) hits.push(r.id);
    else if (applies) missed.push(r.id);
    else if (picked) falseAlarms.push(r.id);
  });
  const max = RISK_FACTORS.length;
  return { hits, missed, falseAlarms, points: max - missed.length - falseAlarms.length, max };
}

export const PREVENTION_NOTE =
  'This exercise practices noticing risk factors in a description. It is not a risk score. In practice a structured, validated risk-assessment tool is used together with a skin inspection and clinical judgement, as local policy sets out.';

/* ------------------------------------------------------------------ small practice tally (localStorage) */

export const STORAGE_KEY = 'cardiosim.integumentary.woundStaging';

export interface Tally { stagingCases: number; stagingPoints: number; preventionPatients: number; preventionPoints: number }
export const EMPTY_TALLY: Tally = { stagingCases: 0, stagingPoints: 0, preventionPatients: 0, preventionPoints: 0 };

/** Read a stored tally defensively: anything malformed or impossible gives an empty tally */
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
    if (out.stagingPoints > out.stagingCases * MAX_CASE_POINTS || out.preventionPoints > out.preventionPatients * RISK_FACTORS.length) return { ...EMPTY_TALLY };
    return out;
  } catch {
    return { ...EMPTY_TALLY };
  }
}

export const addStagingResult = (t: Tally, r: StagingResult): Tally => ({ ...t, stagingCases: t.stagingCases + 1, stagingPoints: t.stagingPoints + r.points });
export const addPreventionResult = (t: Tally, r: PreventionResult): Tally => ({ ...t, preventionPatients: t.preventionPatients + 1, preventionPoints: t.preventionPoints + r.points });

/* ------------------------------------------------------------------ page text and sources */

export const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

export const SCOPE_NOTE =
  'All patients and wounds here are invented, and the drawings are schematic, not photographs. Real wounds are staged after cleaning, in good light, by touch as well as sight, and local wound-care policy and the wound team decide what is recorded and done.';

export const SOURCE_IDS: string[] = ['src.pressure-injury-staging-2016', 'src.pressure-injury-guideline-2019', 'src.openstax-ap2e'];

/** Pages worth opening next */
export const RELATED_IDS: string[] = ['cond.pressure-injury', 'proc.wound-assessment', 'proc.pressure-injury-prevention', 'find.skin-tone-assessment', 'find.skin-ulcer', 'proc.wound-dressing'];

/** Every piece of linked text in this file, for the link test */
export function allLinkedText(): string[] {
  const out: string[] = [];
  CLASSIFICATIONS.forEach((c) => { out.push(c.definingFeature); c.detail.forEach((t) => out.push(t)); });
  (Object.keys(TEACHING_NOTES) as TeachingNoteId[]).forEach((k) => out.push(TEACHING_NOTES[k].text));
  WOUND_CASES.forEach((c) => { out.push(c.explanation, c.tissueNote, c.takeaway); c.appearance.forEach((t) => out.push(t)); });
  RISK_FACTORS.forEach((r) => out.push(r.why));
  PREVENTION_PATIENTS.forEach((p) => { out.push(p.debrief); p.story.forEach((t) => out.push(t)); });
  out.push(PREVENTION_NOTE, SCOPE_NOTE);
  return out;
}

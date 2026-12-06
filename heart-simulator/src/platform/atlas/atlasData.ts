/**
 * What the body atlas shows. The geometry is BodyParts3D 4.0 (CC BY 4.0, see heart-simulator/THIRD_PARTY_NOTICES.md and
 * docs/full-body/ANATOMY_ASSET_REGISTER.md), built by scripts/build-body-atlas.py into one model per system:
 * public/models/body/<layer>.glb, each part a named node. manifest.json is written by the same script.
 */
import manifest from './manifest.json';
import manifestFemale from './manifest-female.json';
import { LAYER_IDS, type LayerId, type SystemId } from '@/platform/registry/types';

export interface AtlasPart { id: string; label: string; elements: number; triangles: number; center: number[]; min: number[]; max: number[] }

export const ATLAS = manifest as unknown as {
  source: string; attribution: string; license: string; units: string; height: number;
  layers: Record<LayerId, { file: string; parts: AtlasPart[] }>;
};

export const layerUrl = (layer: LayerId, sex: BodySex = 'male') => `${BODIES[sex].base}/${layer}.glb`;

export const LAYER_LABEL: Record<LayerId, string> = {
  integumentary: 'Skin', muscular: 'Muscles', skeletal: 'Skeleton', cardiovascular: 'Heart & vessels', nervous: 'Brain & eyes',
  respiratory: 'Airway', digestive: 'Digestive organs', renal: 'Kidneys & bladder', endocrine: 'Glands',
  'lymphatic-immune': 'Spleen & thymus', reproductive: 'Reproductive organs',
};

/** Tissue colours (always paired with a text label; never the only cue) */
export const PART_COLOR: Record<string, string> = {
  'integumentary/skin': '#d9a988',
  'muscular/muscles': '#a8463d',
  'skeletal/skeleton': '#e6dfcf', 'skeletal/teeth': '#f4f1ea',
  'cardiovascular/heart': '#c0392b', 'cardiovascular/arteries': '#d64545', 'cardiovascular/veins': '#3f6fb5',
  'nervous/brain': '#e2b6b0', 'nervous/eyes': '#e9e6df', 'nervous/nerves': '#e8cf6a',
  'respiratory/airway': '#7fb7d9', 'respiratory/diaphragm': '#b5655a',
  'digestive/mouth': '#d98a8a', 'digestive/esophagus': '#c98b6b', 'digestive/stomach': '#d99a7a', 'digestive/liver': '#8a3b2a',
  'digestive/biliary': '#5f8f3e', 'digestive/pancreas': '#e0b96a', 'digestive/small-intestine': '#d9a08c', 'digestive/large-intestine': '#b9806e',
  'renal/kidneys': '#9c4a3c', 'renal/ureters': '#d9c77a', 'renal/bladder': '#d9c77a',
  'endocrine/adrenals': '#e0a23a', 'endocrine/pituitary': '#e0a23a', 'endocrine/pineal': '#e0a23a',
  'lymphatic-immune/spleen': '#6d3a5c', 'lymphatic-immune/thymus': '#9fbf7a',
  'reproductive/male-organs': '#c9879a',
  // parts only the female model has
  'integumentary/breast': '#e2b39a', 'respiratory/lungs': '#d9a3a8', 'digestive/tonsils': '#d98a8a',
  'lymphatic-immune/lymph-nodes': '#8fbf8a', 'nervous/spinal-cord': '#e8cf6a', 'reproductive/uterus': '#c9879a',
  'reproductive/ovaries': '#e0a9b6', 'skeletal/spine': '#e6dfcf', 'skeletal/pelvis': '#e6dfcf', 'skeletal/sternum': '#e6dfcf',
  'skeletal/knees': '#e6dfcf',
};

/** Where each system's label points: a point on the model's own surface, in metres (Y up, anatomical left is +X) */
export const SYSTEM_ANCHOR: Record<SystemId, [number, number, number]> = {
  skeletal: [-0.0933, 0.468, 0.0205],
  muscular: [0.1071, 0.7087, 0.0504],
  integumentary: [-0.1889, 1.3845, 0.0214],
  'hematology-labs': [0.2344, 1.1234, -0.0051],
  cardiovascular: [0.029, 1.298, 0.05],
  nervous: [0.0283, 1.6782, 0.0449],
  respiratory: [-0.0551, 1.3403, 0.0425],
  renal: [0.0631, 1.1063, -0.0029],
  digestive: [-0.0267, 1.0017, 0.0748],
  endocrine: [-0.0446, 1.1573, -0.0085],
  'lymphatic-immune': [0.1014, 1.1653, 0.0217],
  reproductive: [0.0005, 0.8174, 0.0762],
};

/** Which side of the picture each label sits on (the viewer's left shows the body's right), top to bottom */
export const LABEL_COLUMNS: { left: SystemId[]; right: SystemId[] } = {
  left: ['integumentary', 'respiratory', 'endocrine', 'digestive', 'reproductive', 'skeletal'],
  right: ['nervous', 'cardiovascular', 'lymphatic-immune', 'hematology-labs', 'renal', 'muscular'],
};
/** The female model's organs sit differently: its labels are ordered by where they point, top to bottom */
const LABEL_COLUMNS_FEMALE: { left: SystemId[]; right: SystemId[] } = {
  left: ['endocrine', 'integumentary', 'respiratory', 'digestive', 'skeletal', 'reproductive'],
  right: ['nervous', 'cardiovascular', 'lymphatic-immune', 'hematology-labs', 'renal', 'muscular'],
};

export type LayerSet = Record<LayerId, boolean>;

const only = (...on: LayerId[]): LayerSet => LAYER_IDS.reduce((acc, id) => { acc[id] = on.indexOf(id) >= 0; return acc; }, {} as LayerSet);

const ORGANS: LayerId[] = ['cardiovascular', 'nervous', 'respiratory', 'digestive', 'renal', 'endocrine', 'lymphatic-immune', 'reproductive'];

/** Layer presets, from the surface inwards. Muscles are the largest model (3.4 MB) and load only when asked for. */
export const LAYER_PRESETS: { id: string; label: string; hint: string; layers: LayerSet }[] = [
  { id: 'overview', label: 'Overview', hint: 'Skin outline, skeleton and organs', layers: only('integumentary', 'skeletal', ...ORGANS) },
  { id: 'skin', label: 'Skin', hint: 'The body surface', layers: only('integumentary') },
  { id: 'muscles', label: 'Muscles', hint: 'Skeletal muscles over the skeleton', layers: only('muscular', 'skeletal') },
  { id: 'skeleton', label: 'Skeleton', hint: 'Bones, cartilages and teeth', layers: only('skeletal') },
  { id: 'organs', label: 'Organs', hint: 'Organs and vessels without the skeleton', layers: only('integumentary', ...ORGANS) },
];

/** The system a model part belongs to (a layer and its system share one id) */
export const systemOfLayer = (layer: LayerId): SystemId => layer;

/** Layers that must show for a system's anatomy to be seen */
export const LAYERS_OF_SYSTEM: Record<SystemId, LayerId[]> = {
  cardiovascular: ['cardiovascular'], nervous: ['nervous'], respiratory: ['respiratory'], renal: ['renal'], digestive: ['digestive'],
  muscular: ['muscular'], skeletal: ['skeletal'], integumentary: ['integumentary'], endocrine: ['endocrine'],
  'lymphatic-immune': ['lymphatic-immune'], reproductive: ['reproductive'], 'hematology-labs': ['cardiovascular'],
};

/**
 * What the source dataset does not contain. Shown on the atlas, so nothing missing is mistaken for anatomy.
 * (One adult male specimen; see ANATOMY_ASSET_REGISTER.md for the full list.)
 */
export const ATLAS_GAPS = [
  'One adult male body. Female anatomy, children, pregnancy and normal variation are not shown yet.',
  'The lungs appear as the airway tree and its vessels (no lung surface); the liver as its segments; the heart as atria, valves and coronary arteries without the ventricular wall.',
  'Not in the model: thyroid, spinal cord, peripheral nerves, lymph nodes and lymph vessels, breast.',
];

// ─── The two bodies ────────────────────────────────────────────────────────

export type BodySex = 'male' | 'female';

export interface BodyVariant {
  id: BodySex;
  label: string;
  /** folder of the layer models */
  base: string;
  source: string;
  attribution: string;
  height: number;
  /** layers this body has a model for */
  layers: LayerId[];
  anchors: Record<SystemId, [number, number, number]>;
  columns: { left: SystemId[]; right: SystemId[] };
  /** what this body does not show, said on the page */
  gaps: string[];
}

const FEMALE = manifestFemale as unknown as {
  source: string; attribution: string; height: number;
  layers: Partial<Record<LayerId, { file: string; parts: AtlasPart[] }>>;
  anchors: Record<SystemId, [number, number, number]>;
};

export const BODIES: Record<BodySex, BodyVariant> = {
  male: {
    id: 'male', label: 'Male', base: '/models/body', source: ATLAS.source, attribution: ATLAS.attribution, height: ATLAS.height,
    layers: LAYER_IDS.filter((id) => !!ATLAS.layers[id]), anchors: SYSTEM_ANCHOR, columns: LABEL_COLUMNS, gaps: ATLAS_GAPS,
  },
  female: {
    id: 'female', label: 'Female', base: '/models/body-female', source: FEMALE.source, attribution: FEMALE.attribution, height: FEMALE.height,
    layers: LAYER_IDS.filter((id) => !!FEMALE.layers[id]), anchors: FEMALE.anchors, columns: LABEL_COLUMNS_FEMALE,
    gaps: [
      'One adult female body (the Visible Human Female), from a different source than the male body, so the two are not a matched pair.',
      'Organs are complete, but of the skeleton only the spine, pelvis, sternum and leg bones are present, and there are no skeletal muscles: the Skeleton and Muscles layers are thin or empty.',
      'Not in the model: stomach and esophagus, thyroid, adrenal and pituitary glands, peripheral nerves. The labels for systems without an organ here point at the skin.',
      'Children, pregnancy and normal variation are not shown yet.',
    ],
  },
};

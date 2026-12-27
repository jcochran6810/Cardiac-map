/**
 * What the body atlas shows. The geometry is BodyParts3D 4.0 (CC BY 4.0), with the lungs and the spinal cord — which
 * BodyParts3D lacks — taken from the Human Reference Atlas (Visible Human Male, CC BY 4.0) and fitted into the same
 * body. See heart-simulator/THIRD_PARTY_NOTICES.md and docs/full-body/ANATOMY_ASSET_REGISTER.md. It is built by
 * scripts/build-body-atlas.py (+ atlas_fit.py) into one model per system: public/models/body/<layer>.glb, each part a
 * named node. manifest.json is written by the same script.
 */
import manifest from './manifest.json';
import { LAYER_IDS, type LayerId, type SystemId } from '@/platform/registry/types';

export interface AtlasPart {
  id: string; label: string; source: string; elements: number; triangles: number; center: number[]; min: number[]; max: number[];
  /** solid organs taken from the second donor: volume and how well the fit sits in this body */
  volumeCm3?: number; lengthCm?: number; fit?: Record<string, unknown>;
}

export const ATLAS = manifest as unknown as {
  source: string; attribution: string; license: string; units: string; height: number; version: string;
  layers: Record<LayerId, { file: string; parts: AtlasPart[] }>;
};

/** every part of the model by "<layer>/<part id>" */
export const PART_BY_KEY: Record<string, AtlasPart> = {};
LAYER_IDS.forEach((layer) => (ATLAS.layers[layer]?.parts ?? []).forEach((part) => { PART_BY_KEY[`${layer}/${part.id}`] = part; }));

/** parts that come from the second donor (fitted into this body), not from BodyParts3D */
export const isFitted = (part: AtlasPart): boolean => part.source.indexOf('BodyParts3D') !== 0;

/**
 * The model file of a layer. The address carries the build's version: the service worker keeps model files across
 * releases (cache first), so a rebuilt atlas must have a new address or returning devices would keep the old anatomy.
 */
export const layerUrl = (layer: LayerId) => `/models/body/${layer}.glb?v=${ATLAS.version}`;

/** layers the model has */
export const BODY_LAYERS: LayerId[] = LAYER_IDS.filter((id) => !!ATLAS.layers[id]);

export const LAYER_LABEL: Record<LayerId, string> = {
  integumentary: 'Skin & hair', muscular: 'Muscles & tendons', skeletal: 'Skeleton', cardiovascular: 'Heart & vessels',
  nervous: 'Brain, spinal cord & eyes', respiratory: 'Lungs & airway', digestive: 'Digestive organs', renal: 'Kidneys & bladder',
  endocrine: 'Glands', 'lymphatic-immune': 'Spleen & thymus', reproductive: 'Reproductive organs',
};

/**
 * Tissue colours (always paired with a text label; never the only cue). Vessels follow the teaching convention by
 * what the blood carries: red = rich in oxygen (systemic arteries, pulmonary veins), blue = low in oxygen (systemic
 * veins, pulmonary arteries), purple = the portal system.
 */
export const PART_COLOR: Record<string, string> = {
  'integumentary/skin': '#d9a988', 'integumentary/hair': '#3b2d24',
  'muscular/muscles': '#a8463d', 'muscular/tendons': '#e9e2d3',
  'skeletal/skeleton': '#e6dfcf', 'skeletal/cartilage': '#b9d2dc', 'skeletal/ligaments': '#d9cdb2', 'skeletal/teeth': '#f4f1ea',
  'cardiovascular/heart': '#b8382d', 'cardiovascular/heart-valves': '#f1dccb',
  'cardiovascular/arteries': '#d64545', 'cardiovascular/veins': '#3f6fb5',
  'cardiovascular/pulmonary-arteries': '#5b8fd9', 'cardiovascular/pulmonary-veins': '#e2695c', 'cardiovascular/portal-veins': '#7d5fb0',
  'nervous/brain': '#e2b6b0', 'nervous/cerebellum': '#d59f98', 'nervous/brainstem': '#cfa78f', 'nervous/ventricles': '#7fb2d6',
  'nervous/dura': '#c9c2b8', 'nervous/eyes': '#e9e6df', 'nervous/nerves': '#e8cf6a', 'nervous/spinal-cord': '#ecd98a',
  'respiratory/lung-right-upper': '#eaa3a0', 'respiratory/lung-right-middle': '#f2c0a6', 'respiratory/lung-right-lower': '#d98b98',
  'respiratory/lung-left-upper': '#eaa3a0', 'respiratory/lung-left-lower': '#d98b98',
  'respiratory/larynx': '#a9c7d6', 'respiratory/airway': '#7fb7d9', 'respiratory/diaphragm': '#b5655a',
  'digestive/mouth': '#d98a8a', 'digestive/salivary-glands': '#e3b98f', 'digestive/esophagus': '#c98b6b', 'digestive/stomach': '#d99a7a',
  'digestive/liver': '#8a3b2a', 'digestive/biliary': '#5f8f3e', 'digestive/pancreas': '#e0b96a',
  'digestive/small-intestine': '#d9a08c', 'digestive/large-intestine': '#b9806e', 'digestive/mesentery': '#e6cf9a',
  'renal/kidneys': '#9c4a3c', 'renal/ureters': '#d9c77a', 'renal/bladder': '#d9c77a',
  'endocrine/adrenals': '#e0a23a', 'endocrine/pituitary': '#e0a23a', 'endocrine/pineal': '#e0a23a',
  'lymphatic-immune/spleen': '#6d3a5c', 'lymphatic-immune/thymus': '#9fbf7a',
  'reproductive/male-organs': '#c9879a',
};

/**
 * Parts drawn see-through, so what lies inside them can be seen: the lungs hold the bronchial tree and the pulmonary
 * vessels, and cover most of the heart from the front. This is a drawing choice, said so on the page.
 */
export const PART_OPACITY: Record<string, number> = {
  'respiratory/lung-right-upper': 0.58, 'respiratory/lung-right-middle': 0.58, 'respiratory/lung-right-lower': 0.58,
  'respiratory/lung-left-upper': 0.58, 'respiratory/lung-left-lower': 0.58,
};

/** Where each system's label points: a point on the model's own surface, in metres (Y up, anatomical left is +X) */
export const SYSTEM_ANCHOR: Record<SystemId, [number, number, number]> = {
  skeletal: [-0.0933, 0.468, 0.0205],
  muscular: [0.1071, 0.7087, 0.0504],
  integumentary: [-0.1889, 1.3845, 0.0214],
  'hematology-labs': [0.2344, 1.1234, -0.0051],
  cardiovascular: [0.029, 1.298, 0.05],
  nervous: [0.0283, 1.6782, 0.0449],
  respiratory: [-0.0721, 1.353, 0.0478],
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

export type LayerSet = Record<LayerId, boolean>;

const only = (...on: LayerId[]): LayerSet => LAYER_IDS.reduce((acc, id) => { acc[id] = on.indexOf(id) >= 0; return acc; }, {} as LayerSet);

const ORGANS: LayerId[] = ['cardiovascular', 'nervous', 'respiratory', 'digestive', 'renal', 'endocrine', 'lymphatic-immune', 'reproductive'];

/** Layer presets, from the surface inwards. Muscles are the largest model (2.4 MB) and load only when asked for. */
export const LAYER_PRESETS: { id: string; label: string; hint: string; layers: LayerSet }[] = [
  { id: 'overview', label: 'Overview', hint: 'Skin outline, skeleton and organs', layers: only('integumentary', 'skeletal', ...ORGANS) },
  { id: 'skin', label: 'Skin', hint: 'The body surface', layers: only('integumentary') },
  { id: 'muscles', label: 'Muscles', hint: 'Skeletal muscles and tendons over the skeleton', layers: only('muscular', 'skeletal') },
  { id: 'skeleton', label: 'Skeleton', hint: 'Bones, cartilages, ligaments and teeth', layers: only('skeletal') },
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
 * What the model does not contain, and what was done to it. Shown on the atlas, so nothing missing is mistaken for
 * anatomy. (See ANATOMY_ASSET_REGISTER.md for the full list.)
 */
export const ATLAS_GAPS = [
  'One adult body, from a male donor: female reproductive organs and the breast are not in the model. Where anatomy differs between the sexes, picking that system lists both, with links.',
  'Children, pregnancy and normal variation are not shown.',
  'The lungs and the spinal cord come from a second donor (the Visible Human Male) because the main dataset has neither. They were fitted into this body: the lungs fill the space inside its ribs, diaphragm and heart, and the cord lies in its vertebral canal. They are drawn where they belong, but they are not this person\'s own lungs and cord.',
  'The lungs are drawn see-through so the airways and vessels inside them, and the heart behind them, can be seen.',
  'The lungs fill the space this body has. Their lower edge sits one to two ribs higher than the textbook surface marking (6th, 8th and 10th rib), because this body, like most scanned bodies, was imaged breathed out. A few of this body\'s own small airways end just outside the fitted lungs.',
  'Not in the model: the pleura, thyroid and parathyroid glands, peripheral nerves and nerve roots, lymph nodes and lymph vessels, the pharynx, the parotid gland, the coccyx, the ear ossicles, the muscles of the face and of chewing, and several trunk muscles (latissimus dorsi, rectus abdominis, internal oblique, transversus abdominis, quadratus lumborum).',
  'Pulmonary arteries are blue and pulmonary veins red: the colour shows how much oxygen the blood carries, not the kind of vessel.',
];

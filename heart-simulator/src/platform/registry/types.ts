/**
 * The full-body platform's registry contracts (see docs/full-body/FULL_BODY_ARCHITECTURE.md).
 *
 * A *system* is one of the 11 standard anatomical systems, or the dedicated Hematology & Laboratory Medicine module
 * (a cross-system discipline with the same depth and release gates, not a twelfth anatomical system).
 * A *specialty* is a curated pathway across systems. Both are data: menus are built from these registries.
 */

/** Stable ids: never renamed, never reused (progress and links are keyed by them) */
export const SYSTEM_IDS = [
  'cardiovascular', 'nervous', 'respiratory', 'renal', 'digestive', 'muscular', 'skeletal',
  'integumentary', 'endocrine', 'lymphatic-immune', 'reproductive', 'hematology-labs',
] as const;
export type SystemId = (typeof SYSTEM_IDS)[number];

/**
 * How far a module or pathway is. Never conflate them:
 *  planned   – scoped in the roadmap; its page says what it will hold. Nothing to study yet.
 *  preview   – built and software-tested, but not yet checked by a qualified clinical reviewer; labelled as such.
 *  released  – reviewed and released.
 */
export type Readiness = 'planned' | 'preview' | 'released';

/** Content review states (spec §10). Clinical review needs a real, qualified person: software cannot sign it. */
export type ReviewStatus = 'draft' | 'technical-review' | 'clinical-review' | 'approved' | 'retired';

/** What a module offers (the parity matrix's rows, coarsely) */
export type Capability =
  | 'atlas' | 'physiology' | 'library' | 'courses' | 'diagnostics' | 'treatment' | 'cases'
  | 'drills' | 'procedures' | 'audio' | 'labs' | 'flowcharts' | 'tutor' | 'quiz';

/**
 * Layers of the body atlas: one lazily loaded model per anatomical system (public/models/body/<layer>.glb), so a
 * tissue layer and the system it teaches share one id. Skin = 'integumentary', muscles = 'muscular',
 * skeleton = 'skeletal', vessels = 'cardiovascular', viscera = 'respiratory' + 'digestive' + 'renal'.
 */
export const LAYER_IDS = [
  'integumentary', 'muscular', 'skeletal', 'cardiovascular', 'nervous', 'respiratory', 'digestive', 'renal',
  'endocrine', 'lymphatic-immune', 'reproductive',
] as const;
export type LayerId = (typeof LAYER_IDS)[number];

export interface SystemManifest {
  id: SystemId;
  /** the landing page's label, e.g. "Cardiology / Cardiovascular" */
  label: string;
  /** a short name for tight spaces */
  short: string;
  /** the module's working name (only CardioSim's is final) */
  module: string;
  /** other words people search for */
  aliases: string[];
  /** one or two plain sentences for the list and the preview */
  description: string;
  readiness: Readiness;
  /** true: one of the 11 anatomical systems; false: the cross-system Hematology & Laboratory Medicine module */
  anatomical: boolean;
  capabilities: Capability[];
  /** atlas layers that show this system, most representative first */
  layers: LayerId[];
  /** atlas part the landing label points at: '<layer>/<part id>' from the atlas manifest */
  anchor: string;
  /** for distributed systems (skin, skeleton, nerves): select the whole layer as well as the anchor */
  layerWide?: boolean;
  /** what the module will teach (the spec's scope), shown on a planned module's page */
  scope: { anatomy: string; physiology: string; conditions: string; tools: string; cases: string };
  /** the roadmap phase that delivers it */
  phase: 1 | 2 | 3 | 4 | 5;
  /** version of the module's content, for progress keys */
  contentVersion: number;
  /** a CSS colour used with a text label and an icon shape, never alone */
  accent: string;
}

export interface SpecialtyManifest {
  /** 'spec.<slug>' */
  id: string;
  name: string;
  aliases: string[];
  /** what kind of discipline it is: psychology, for one, is not a physician specialty */
  discipline: 'physician specialty' | 'behavioral-health discipline' | 'practice pathway' | 'diagnostic discipline' | 'population pathway';
  /** one or two sentences */
  description: string;
  systems: SystemId[];
  /** explicit learning objectives of the pathway */
  objectives: string[];
  /** what this pathway does not claim to teach or decide */
  limits?: string;
  /** canonical content ids curated into the pathway (never copies) */
  curated: string[];
  readiness: Readiness;
  group: 'Organ-system specialties' | 'Cross-system medicine' | 'Acute care' | 'Surgery & musculoskeletal' | 'Diagnostics' | 'Mind & behavior' | 'Life stages & prevention';
}

/**
 * Learner roles of the platform. The first seven are CardioSim's roles (its LearningLevel 1–7, unchanged); the rest
 * are platform roles for the new modules. Scope of practice varies by jurisdiction, agency, credential and
 * supervision: a role changes emphasis and what a simulated action allows, never clinical truth.
 */
export const PLATFORM_ROLES = [
  { id: 'general', label: 'General learner', cardio: null },
  { id: 'nursing-student', label: 'Nursing student', cardio: null },
  { id: 'medical-student', label: 'Medical student', cardio: null },
  { id: 'emt', label: 'EMT', cardio: 1 },
  { id: 'paramedic', label: 'Paramedic', cardio: 2 },
  { id: 'er-nurse', label: 'ER Nurse', cardio: 6 },
  { id: 'er-doctor', label: 'ER Doctor', cardio: 7 },
  { id: 'respiratory-therapist', label: 'Respiratory therapist', cardio: null },
  { id: 'cath-tech', label: 'Cath Lab Tech', cardio: 3 },
  { id: 'cath-rn', label: 'Cath Lab RN', cardio: 4 },
  { id: 'cardiologist', label: 'Cardiologist', cardio: 5 },
] as const;
export type PlatformRole = (typeof PLATFORM_ROLES)[number]['id'];

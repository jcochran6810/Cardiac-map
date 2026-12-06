/**
 * The shared knowledge graph (spec §21): every teachable concept is one canonical node with a stable id, reachable
 * from wherever it is mentioned. Navigation relations are typed and directed; a backlink never implies the inverse
 * medical claim.
 *
 * Ids: CardioSim's library keeps its bare ids ('atrial-fibrillation', 'left-ventricle', 'aspirin', 'cl-…');
 * everything new is '<kind prefix>.<slug>': cond. anat. phys. find. lab. panel. drug. proc. dev. tool. sys. spec.
 */
import type { ReviewStatus, SystemId } from '@/platform/registry/types';

export type ConceptKind =
  | 'condition' | 'anatomy' | 'physiology' | 'finding' | 'lab' | 'drug' | 'procedure' | 'device'
  | 'lesson' | 'case' | 'tool' | 'glossary' | 'specialty' | 'system';

export const ID_PREFIX: Partial<Record<ConceptKind, string>> = {
  condition: 'cond', anatomy: 'anat', physiology: 'phys', finding: 'find', lab: 'lab', drug: 'drug',
  procedure: 'proc', device: 'dev', tool: 'tool', specialty: 'spec', system: 'sys', case: 'case', lesson: 'lesson',
};

export interface KnowledgeNode {
  id: string;
  kind: ConceptKind;
  title: string;
  /** other names, abbreviations and spellings — for search and for linking */
  aliases: string[];
  systemIds: SystemId[];
  specialtyIds: string[];
  /** a short definition for the link preview (reviewed with the page it comes from) */
  summary: string;
  /** section anchors a link may point at */
  anchors: string[];
  /** 'published': in a released or preview module; 'draft': registered but not shown (links to it are errors) */
  publicationStatus: 'published' | 'draft';
  review: ReviewStatus;
  /** where it lives: CardioSim's library, a platform article, a lab definition, a tool … (decides how it opens) */
  home: 'cardio' | 'article' | 'lab' | 'tool' | 'system' | 'specialty' | 'glossary';
}

/**
 * Typed, directed relations. Read them forwards only:
 * "X treats Y" does not make Y a cause of X, and "finding suggests condition" lists one of several possibilities.
 */
export type Relation =
  | 'causes' | 'may-cause' | 'complication-of' | 'associated-with' | 'differential-of' | 'suggests'
  | 'treats' | 'contraindicated-in' | 'measures' | 'monitors' | 'compensates-for'
  | 'part-of' | 'supplies' | 'located-in' | 'prerequisite-of' | 'teaches' | 'used-in' | 'see-also';

export interface KnowledgeEdge {
  from: string;
  to: string;
  relation: Relation;
  /** a few words on how they relate, shown in the related panel */
  context?: string;
  qualifiers?: string[];
  sourceIds: string[];
  reviewStatus: ReviewStatus;
}

/** A link inside text, written as [[id]], [[id|label]] or [[id#anchor|label]] */
export interface InlineReference { targetId: string; anchor?: string; label: string }

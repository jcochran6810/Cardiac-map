/**
 * Articles: the reading pages of every module after CardioSim (whose library keeps its own schema behind an adapter).
 * One canonical article per concept; systems and specialties link to it, never copy it.
 *
 * Text is plain strings with typed inline links: [[id]], [[id|label]] or [[id#anchor|label]] — no HTML.
 */
import type { PlatformRole, ReviewStatus, SystemId } from '@/platform/registry/types';
import type { ConceptKind, Relation } from '@/platform/knowledge/types';

export interface ArticleSection {
  /** kebab-case; a deep-link anchor */
  id: string;
  title: string;
  /** short self-contained bullets (or paragraphs) */
  body: string[];
}

export interface ArticleRelation {
  to: string;
  relation: Relation;
  context?: string;
  qualifiers?: string[];
  sourceIds?: string[];
}

export interface Article {
  /** '<prefix>.<slug>' (see knowledge/types.ts) */
  id: string;
  kind: Exclude<ConceptKind, 'lab' | 'lesson' | 'case' | 'tool' | 'glossary' | 'specialty' | 'system'>;
  title: string;
  /** other names, abbreviations, lay terms */
  aliases: string[];
  /** the module that owns the page first, then the others it belongs to */
  systemIds: SystemId[];
  specialtyIds?: string[];
  /** the heading it is listed under in its module's library */
  group: string;
  /** one or two plain sentences: also the link preview */
  summary: string;
  /** findings that demand immediate escalation (conditions) */
  redFlags?: string[];
  sections: ArticleSection[];
  /** one focused note per role, each inside that role's scope */
  roleNotes?: Partial<Record<PlatformRole, string>>;
  /** typed outgoing relations to other canonical ids (edges of the knowledge graph) */
  relations: ArticleRelation[];
  /** 'src.…' ids */
  sources: string[];
  review: ReviewStatus;
  /** who the page describes when not "adults" */
  population?: string;
}

/** Section ids a condition article must have, in order */
export const CONDITION_SECTIONS = ['overview', 'pathophysiology', 'presentation', 'differential', 'diagnostics', 'management', 'complications', 'pearls'] as const;
/** Section ids an anatomy article must have */
export const ANATOMY_SECTIONS = ['overview', 'structure', 'function', 'clinical'] as const;
/** Section ids a physiology article must have */
export const PHYSIOLOGY_SECTIONS = ['overview', 'mechanism', 'numbers', 'clinical'] as const;
/** Section ids a drug article must have */
export const DRUG_SECTIONS = ['overview', 'mechanism', 'indications', 'contraindications', 'adverse-effects', 'monitoring'] as const;
/** Section ids a procedure or device article must have */
export const PROCEDURE_SECTIONS = ['overview', 'indications', 'contraindications', 'how-it-works', 'complications', 'role-limits'] as const;
/** Section ids a finding article must have */
export const FINDING_SECTIONS = ['overview', 'mechanism', 'causes', 'assessment'] as const;

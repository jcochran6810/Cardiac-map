/**
 * Condition-level multisystem flowcharts (spec §17): one authored, versioned graph per canonical condition.
 * Graphs explain mechanisms; they are not numerical patient simulations and are never generated at runtime.
 */
import type { ReviewStatus, SystemId } from '@/platform/registry/types';

export type ImpactNodeKind = 'trigger' | 'mechanism' | 'compensation' | 'finding' | 'complication' | 'intervention';

/**
 *  causes       – an established causal step
 *  contributes  – one of several causes; worsens or promotes
 *  compensates  – the body's response that offsets the source (may itself harm: say so in the label or a qualifier)
 *  associated   – seen together; causation not established
 *  conditional  – happens only in the circumstances named in `qualifiers`
 */
export type ImpactRelation = 'causes' | 'contributes' | 'compensates' | 'associated' | 'conditional';

export type TimeScale = 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'chronic';

export interface ImpactNode {
  /** unique within the graph, kebab-case */
  id: string;
  /** the body system where this happens */
  system: SystemId;
  kind: ImpactNodeKind;
  /** a short label (≤ 60 characters) */
  title: string;
  /** one or two plain sentences */
  plain: string;
  /** the deeper mechanism (cellular physiology, numbers with their context), shown on request */
  advanced?: string;
  /** when or in whom this applies, e.g. "large infarcts", "untreated", "not in every patient" */
  qualifiers?: string[];
  /** canonical knowledge ids this node opens: conditions, anatomy, drugs, procedures, lab tests ('lab.…'), tools */
  refs?: string[];
  /** 'overview': part of the default concise graph · 'advanced': shown with "Show advanced mechanisms" */
  tier: 'overview' | 'advanced';
  /** source ids ('src.…'); a node without its own inherits the graph's */
  sources?: string[];
}

export interface ImpactEdge {
  from: string;
  to: string;
  relation: ImpactRelation;
  /** a causal verb or mechanism, e.g. "raises", "reduces filling of", "triggers" (≤ 48 characters) */
  label: string;
  qualifiers?: string[];
  timeScale?: TimeScale;
  sources?: string[];
}

export interface ConditionImpactGraph {
  /** 'impact.<conditionId>' */
  graphId: string;
  /** canonical condition id (a knowledge node of kind 'condition') */
  conditionId: string;
  version: number;
  reviewStatus: ReviewStatus;
  /** who the graph describes, e.g. "Adults" */
  population: string;
  /** sources for the graph as a whole ('src.…') */
  sourceRefs: string[];
  nodes: ImpactNode[];
  edges: ImpactEdge[];
  /** where reading starts (the primary condition, trigger or mechanism) */
  entryNodeIds: string[];
  /** a paragraph that tells the whole pathway in words, for screen readers and the text alternative */
  accessibleSummary: string;
  /**
   * For a localized condition with few or no systemic branches: why more systems are not shown
   * (required when the graph touches fewer than two systems).
   */
  localizedReason?: string;
}

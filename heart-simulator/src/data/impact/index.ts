import type { ConditionImpactGraph } from '@/platform/impact/types';
import { IMPACT_CARDIAC_A } from './cardiac-a';
import { IMPACT_CARDIAC_B } from './cardiac-b';
import { IMPACT_CARDIAC_C } from './cardiac-c';
import { IMPACT_RESPIRATORY_A } from './respiratory-a';
import { IMPACT_RESPIRATORY_B } from './respiratory-b';

/** Every authored multisystem flowchart, by canonical condition id. Loaded on demand (its own chunk). */
export const IMPACT_GRAPH_LIST: ConditionImpactGraph[] = [
  ...IMPACT_CARDIAC_A, ...IMPACT_CARDIAC_B, ...IMPACT_CARDIAC_C, ...IMPACT_RESPIRATORY_A, ...IMPACT_RESPIRATORY_B,
];
export const IMPACT_GRAPHS: Record<string, ConditionImpactGraph> = Object.fromEntries(IMPACT_GRAPH_LIST.map((g) => [g.conditionId, g]));

import type { ConditionImpactGraph } from '@/platform/impact/types';
import { PART as a } from './a';
import { PART as b } from './b';

/** The multisystem flowcharts of this module's conditions */
export const GRAPHS: ConditionImpactGraph[] = [...a, ...b];

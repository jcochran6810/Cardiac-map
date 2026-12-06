/** The whole platform library, built for the tests exactly as the app builds it (respiratory, labs, every module). */
import { CATHLAB, CONDITIONS, MEDICATIONS, PROCEDURES, STRUCTURES } from '@/data/content';
import { RESPIRATORY_ARTICLES } from '@/systems/respiratory/content';
import { RESPIRATORY_CASES, RESPIRATORY_COURSES, RESPIRATORY_QUESTIONS } from '@/systems/respiratory/learning';
import { LAB_PANEL_BY_ID, LAB_TEST_BY_ID } from '@/platform/labs/catalog';
import { IMPACT_GRAPHS, IMPACT_GRAPH_LIST } from '@/data/impact';
import { BUILT } from '@/systems/all';
import { PLANS } from '@/systems/plans';
import { COMPLETE_MODULES } from '@/platform/modules/complete';
import type { Article } from '@/platform/content/types';
import type { ConditionImpactGraph } from '@/platform/impact/types';
import type { ModuleCase, ModuleCourse, Question } from '@/platform/learning/types';
import type { PlatformLibrary } from '@/platform/library';
import type { ContentLibrary } from '@/lib/content';

export const ALL_ARTICLES: Article[] = BUILT.reduce((acc, m) => acc.concat(m.articles), RESPIRATORY_ARTICLES.slice());
export const ALL_GRAPHS: ConditionImpactGraph[] = BUILT.reduce((acc, m) => acc.concat(m.graphs), IMPACT_GRAPH_LIST.slice());
export const ALL_COURSES: ModuleCourse[] = BUILT.reduce((acc, m) => acc.concat(m.courses), RESPIRATORY_COURSES.slice());
export const ALL_CASES: ModuleCase[] = BUILT.reduce((acc, m) => acc.concat(m.cases), RESPIRATORY_CASES.slice());
export const ALL_QUESTIONS: Question[] = BUILT.reduce((acc, m) => acc.concat(m.questions), RESPIRATORY_QUESTIONS.slice());

const articles: PlatformLibrary['articles'] = {};
ALL_ARTICLES.forEach((a) => { articles[a.id] = a; });
const graphs: Record<string, ConditionImpactGraph> = { ...IMPACT_GRAPHS };
BUILT.forEach((m) => m.graphs.forEach((g) => { graphs[g.conditionId] = g; }));

export const PLAT: PlatformLibrary = { articles, labs: LAB_TEST_BY_ID, panels: LAB_PANEL_BY_ID, graphs };
export const CARDIO = { structures: STRUCTURES, conditions: CONDITIONS, procedures: PROCEDURES, medications: MEDICATIONS, cathlab: CATHLAB } as unknown as ContentLibrary;

/** Planned pages of modules that are still being written: a link to one of these is not broken yet */
export const PENDING: Record<string, true> = {};
PLANS.forEach((p) => {
  if (COMPLETE_MODULES.indexOf(p.system) >= 0) return;
  p.articles.forEach((a) => { if (!articles[a.id]) PENDING[a.id] = true; });
});

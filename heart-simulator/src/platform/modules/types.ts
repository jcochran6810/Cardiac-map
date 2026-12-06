/**
 * A module's plan: the canonical ids it will hold, registered before the content is written so that every page on the
 * platform can link to every other one. One plan per system in src/systems/<id>/plan.ts; the tests check that the
 * content implements exactly these ids.
 */
import type { SystemId } from '@/platform/registry/types';
import type { Article } from '@/platform/content/types';

export interface PlannedArticle {
  /** '<prefix>.<slug>': anat, phys, find, cond, proc, dev or drug */
  id: string;
  title: string;
  kind: Article['kind'];
  /** the heading it is listed under in the module's library */
  group: string;
}

export interface PlannedTool {
  /** 'tool.<slug>' */
  id: string;
  title: string;
  /** one sentence: what the learner does with it */
  summary: string;
  aliases: string[];
  /** what the tool must do, for its builder (not shown to learners) */
  brief: string;
}

export interface PlannedCourse {
  /** '<system>.course.<slug>' */
  id: string;
  title: string;
  /** 4–8 lesson titles */
  lessons: string[];
}

export interface PlannedCase {
  /** '<system>.case.<slug>' */
  id: string;
  title: string;
  /** the teaching point, one line */
  focus: string;
}

export interface ModulePlan {
  system: SystemId;
  articles: PlannedArticle[];
  tools: PlannedTool[];
  courses: PlannedCourse[];
  cases: PlannedCase[];
}

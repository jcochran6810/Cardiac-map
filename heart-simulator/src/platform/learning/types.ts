/**
 * Courses, cases and question banks of every module after CardioSim (whose own courses and simulator keep their
 * engines). All text may use typed inline links ([[id]], [[id|label]]); everything is 'draft' until a qualified
 * reviewer signs it (docs/full-body/CLINICAL_REVIEW_QUEUE.md).
 */
import type { PlatformRole, ReviewStatus, SystemId } from '@/platform/registry/types';

/** A check question inside a lesson, or an item of a module's question bank */
export interface Question {
  /** unique in its module: '<system>.q.<slug>' for bank items, '<lessonId>.c<n>' for lesson checks */
  id: string;
  /** the heading it is filed under in the bank (e.g. "Gas exchange", "Asthma and COPD", "Ventilation") */
  topic: string;
  /** what kind of thinking it asks for */
  type: 'recall' | 'interpretation' | 'decision' | 'safety';
  stem: string;
  /** 3–5 options; exactly one is correct */
  options: string[];
  /** index into options */
  answer: number;
  /** why the answer is right and, where it teaches something, why a tempting option is wrong */
  explanation: string;
  /** canonical pages to read or tools to try (ids) */
  refs: string[];
  /** roles the question suits; omit for everyone */
  roles?: PlatformRole[];
  /** 1 foundation, 2 applied, 3 advanced */
  difficulty: 1 | 2 | 3;
  sources: string[];
}

export interface LessonSection {
  title: string;
  /** short paragraphs or bullets, with inline links */
  body: string[];
}

export interface Lesson {
  /** '<courseId>.<slug>' */
  id: string;
  title: string;
  /** 2–4 things the learner can do afterwards ("Explain…", "Recognize…") */
  objectives: string[];
  minutes: number;
  /** 3–6 sections */
  sections: LessonSection[];
  /** something to do: a tool or page to open, with what to look for there */
  activity?: { id: string; prompt: string };
  /** 2–4 check questions */
  checks: Question[];
  /** what to take away, in 2–4 lines */
  summary: string[];
}

export interface ModuleCourse {
  /** '<system>.course.<slug>' */
  id: string;
  system: SystemId;
  title: string;
  /** one or two sentences */
  summary: string;
  /** who it is for and what it assumes */
  audience: string;
  level: 'foundation' | 'core' | 'advanced';
  /** course ids to take first */
  prerequisites: string[];
  /** 4–8 lessons */
  lessons: Lesson[];
  sources: string[];
  review: ReviewStatus;
}

/** A simulated patient's observations at one moment (teaching values; never a real patient) */
export interface CaseVitals {
  hr?: number;
  /** 'systolic/diastolic' mmHg */
  bp?: string;
  rr?: number;
  spo2?: number;
  /** what the patient is breathing, e.g. 'room air', '15 L/min non-rebreather' */
  on?: string;
  temp?: number;
  /** end-tidal CO2, mmHg */
  etco2?: number;
  gcs?: number;
  /** anything else worth a line: glucose, peak flow, mental state */
  other?: string[];
}

export interface CaseOption {
  text: string;
  /** best: what an expert within scope does now; acceptable: reasonable but not first; poor: delays or misses; harmful: makes the patient worse */
  quality: 'best' | 'acceptable' | 'poor' | 'harmful';
  /** what happens and why, shown after choosing */
  feedback: string;
  /** roles that may do this within typical scope; omit when every role may. Others are told to call for it instead. */
  scope?: PlatformRole[];
}

export interface CaseStage {
  id: string;
  /** what the learner sees and hears now */
  situation: string[];
  vitals?: CaseVitals;
  /** results that have come back by now: lab ids with a value, or free findings */
  results?: { id?: string; label: string; value: string; note?: string }[];
  question: string;
  /** 3–5 options, exactly one 'best' */
  options: CaseOption[];
  /** what the best action leads to (the next stage opens with it) */
  after: string;
}

export interface ModuleCase {
  /** '<system>.case.<slug>' */
  id: string;
  system: SystemId;
  title: string;
  /** shown in the list without giving the diagnosis away, e.g. "A 24-year-old who cannot finish a sentence" */
  teaser: string;
  setting: 'prehospital' | 'emergency department' | 'ward' | 'intensive care' | 'clinic';
  /** roles the case is written for */
  roles: PlatformRole[];
  difficulty: 1 | 2 | 3;
  /** the synthetic patient: age, sex, history, medicines, allergies */
  patient: string[];
  /** 4–7 stages in order: assessment, first treatment, reassessment, deterioration or twist, disposition */
  stages: CaseStage[];
  /** the diagnosis and the 3–6 points to remember */
  debrief: { diagnosis: string; points: string[]; pitfalls: string[] };
  /** canonical pages behind the case (conditions, drugs, procedures, labs, tools) */
  refs: string[];
  sources: string[];
  review: ReviewStatus;
}

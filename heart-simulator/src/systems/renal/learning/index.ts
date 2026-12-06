import type { ModuleCase, ModuleCourse, Question } from '@/platform/learning/types';
import { PART as coursesA } from './courses-a';
import { PART as coursesB } from './courses-b';
import { PART as casesA } from './cases-a';
import { PART as casesB } from './cases-b';
import { PART as questionsA } from './questions-a';
import { PART as questionsB } from './questions-b';

export const COURSES: ModuleCourse[] = [...coursesA, ...coursesB];
export const CASES: ModuleCase[] = [...casesA, ...casesB];
export const QUESTIONS: Question[] = [...questionsA, ...questionsB];

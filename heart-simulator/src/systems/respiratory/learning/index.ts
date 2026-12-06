import type { ModuleCase, ModuleCourse, Question } from '@/platform/learning/types';
import { RESP_COURSES_A } from './courses-a';
import { RESP_COURSES_B } from './courses-b';
import { RESP_COURSES_C } from './courses-c';
import { RESP_CASES_A } from './cases-a';
import { RESP_CASES_B } from './cases-b';
import { RESP_QUESTIONS_A } from './questions-a';
import { RESP_QUESTIONS_B } from './questions-b';

/** The respiratory module's courses, cases and question bank (its own chunk) */
export const RESPIRATORY_COURSES: ModuleCourse[] = [...RESP_COURSES_A, ...RESP_COURSES_B, ...RESP_COURSES_C];
export const RESPIRATORY_CASES: ModuleCase[] = [...RESP_CASES_A, ...RESP_CASES_B];
export const RESPIRATORY_QUESTIONS: Question[] = [...RESP_QUESTIONS_A, ...RESP_QUESTIONS_B];

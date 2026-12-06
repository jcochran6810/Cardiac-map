import { describe, expect, it } from 'vitest';
import { RESPIRATORY_CASES, RESPIRATORY_COURSES, RESPIRATORY_QUESTIONS } from '@/systems/respiratory/learning';
import { validateCase, validateCourse, validateQuestion } from '@/platform/learning/validate';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const ctx = { knows: knownId, source: (id: string) => !!SOURCE_BY_ID[id] };

describe('module courses, cases and question banks', () => {
  it('every course is valid', () => {
    expect(RESPIRATORY_COURSES.flatMap((c) => validateCourse(c, ctx))).toEqual([]);
  });
  it('every case is valid', () => {
    expect(RESPIRATORY_CASES.flatMap((c) => validateCase(c, ctx))).toEqual([]);
  });
  it('every bank question is valid', () => {
    expect(RESPIRATORY_QUESTIONS.flatMap((q) => validateQuestion(q, ctx))).toEqual([]);
  });
  it('ids are unique', () => {
    const ids = [
      ...RESPIRATORY_COURSES.map((c) => c.id), ...RESPIRATORY_CASES.map((c) => c.id), ...RESPIRATORY_QUESTIONS.map((q) => q.id),
      ...RESPIRATORY_COURSES.flatMap((c) => c.lessons.flatMap((l) => [l.id, ...l.checks.map((q) => q.id)])),
    ];
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });
  it('the correct answer is not always in the same place', () => {
    if (RESPIRATORY_QUESTIONS.length < 20) return;
    const first = RESPIRATORY_QUESTIONS.filter((q) => q.answer === 0).length / RESPIRATORY_QUESTIONS.length;
    expect(first).toBeLessThan(0.45);
  });
});

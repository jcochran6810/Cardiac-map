import { describe, expect, it } from 'vitest';
import {
  DAY, MINUTE, PROGRESS_KEY, PROGRESS_VERSION, WRONG_DELAY, WRONG_GAP,
  completeLesson, continuePoint, courseCompletion, dueQuestions, emptyProgress, intervalFor, isDue, loadProgress,
  markVisited, masteryByTopic, moduleSummary, parseProgress, recordAnswer, recordCaseRun, resetProgress, saveProgress,
  systemOf, touchLesson, useProgressStore, weakTopics, type PlatformProgress, type ProgressStorage,
} from '@/platform/learning/progress';
import type { Lesson, ModuleCase, ModuleCourse, Question } from '@/platform/learning/types';

const T0 = 1_800_000_000_000;
const SYS = 'respiratory';

const question = (id: string, topic: string): Question => ({
  id, topic, type: 'recall', stem: `Stem of ${id}, long enough to read`, options: ['a', 'b', 'c', 'd'], answer: 0,
  explanation: 'Because a is right and the others are not.', refs: [], difficulty: 1, sources: [],
});
const lesson = (id: string): Lesson => ({
  id, title: id, objectives: ['One', 'Two'], minutes: 5, sections: [], checks: [question(`${id}.c1`, 'x'), question(`${id}.c2`, 'x')], summary: [],
});
const course = (slug: string, lessons: number, system: ModuleCourse['system'] = 'respiratory'): ModuleCourse => {
  const id = `${system}.course.${slug}`;
  return {
    id, system, title: slug, summary: '', audience: '', level: 'foundation', prerequisites: [],
    lessons: Array.from({ length: lessons }, (_, i) => lesson(`${id}.l${i + 1}`)), sources: [], review: 'draft',
  };
};
const caseOf = (slug: string): ModuleCase => ({
  id: `respiratory.case.${slug}`, system: 'respiratory', title: slug, teaser: '', setting: 'ward', roles: ['paramedic'], difficulty: 1,
  patient: [], stages: [], debrief: { diagnosis: '', points: [], pitfalls: [] }, refs: [], sources: [], review: 'draft',
});

const memory = (initial?: string): ProgressStorage & { data: Record<string, string> } => {
  const data: Record<string, string> = {};
  if (initial !== undefined) data[PROGRESS_KEY] = initial;
  return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = v; } };
};
const frozen = <T>(v: T): T => {
  if (v && typeof v === 'object') {
    Object.keys(v as object).forEach((k) => frozen((v as Record<string, unknown>)[k]));
    Object.freeze(v);
  }
  return v;
};

describe('platform progress: reducers', () => {
  it('are pure: the input is never changed', () => {
    let p = frozen(emptyProgress());
    p = frozen(touchLesson(p, SYS, 'l1', T0));
    p = frozen(completeLesson(p, SYS, 'l1', { checks: 3, correct: 2 }, T0 + 1));
    p = frozen(recordCaseRun(p, SYS, 'c1', 80, T0 + 2));
    p = frozen(recordAnswer(p, SYS, 'q1', false, T0 + 3));
    p = frozen(recordAnswer(p, SYS, 'q1', true, T0 + 4));
    p = frozen(markVisited(p, SYS, 'cond.asthma', T0 + 5));
    p = frozen(resetProgress(p, 'renal'));
    expect(systemOf(p, SYS).lessons.l1).toEqual({ done: true, checks: 3, correct: 2, at: T0 + 1 });
    expect(systemOf(p, SYS).cases.c1).toEqual({ runs: 1, best: 80, last: 80, at: T0 + 2 });
    expect(systemOf(p, SYS).visited['cond.asthma']).toBe(T0 + 5);
    expect(systemOf(p, SYS).answered).toBe(2);
  });

  it('give the same result for the same input', () => {
    const a = recordAnswer(emptyProgress(), SYS, 'q1', true, T0);
    const b = recordAnswer(emptyProgress(), SYS, 'q1', true, T0);
    expect(a).toEqual(b);
  });

  it('finishing a lesson is idempotent and keeps the best first-try count', () => {
    const once = completeLesson(emptyProgress(), SYS, 'l1', { checks: 3, correct: 2 }, T0);
    const twice = completeLesson(once, SYS, 'l1', { checks: 3, correct: 2 }, T0);
    expect(twice).toEqual(once);
    const worse = completeLesson(once, SYS, 'l1', { checks: 3, correct: 0 }, T0 + 9);
    expect(systemOf(worse, SYS).lessons.l1).toEqual({ done: true, checks: 3, correct: 2, at: T0 + 9 });
    const better = completeLesson(once, SYS, 'l1', { checks: 3, correct: 3 }, T0 + 9);
    expect(systemOf(better, SYS).lessons.l1.correct).toBe(3);
    // nonsense in is clamped
    expect(systemOf(completeLesson(emptyProgress(), SYS, 'l2', { checks: 2, correct: 9 }, T0), SYS).lessons.l2.correct).toBe(2);
  });

  it('opening a lesson again does not un-finish it; marking a page read twice changes nothing', () => {
    const done = completeLesson(emptyProgress(), SYS, 'l1', { checks: 2, correct: 2 }, T0);
    expect(systemOf(touchLesson(done, SYS, 'l1', T0 + 5), SYS).lessons.l1).toEqual({ done: true, checks: 2, correct: 2, at: T0 + 5 });
    expect(systemOf(touchLesson(emptyProgress(), SYS, 'l9', T0), SYS).lessons.l9).toEqual({ done: false, checks: 0, correct: 0, at: T0 });
    const read = markVisited(emptyProgress(), SYS, 'n1', T0);
    expect(markVisited(read, SYS, 'n1', T0)).toBe(read);
  });

  it('case runs count up, keep the best score and clamp to 0–100', () => {
    let p = recordCaseRun(emptyProgress(), SYS, 'c1', 60, T0);
    p = recordCaseRun(p, SYS, 'c1', 90, T0 + 1);
    p = recordCaseRun(p, SYS, 'c1', 40.4, T0 + 2);
    expect(systemOf(p, SYS).cases.c1).toEqual({ runs: 3, best: 90, last: 40, at: T0 + 2 });
    expect(systemOf(recordCaseRun(emptyProgress(), SYS, 'c2', 250, T0), SYS).cases.c2.best).toBe(100);
    expect(systemOf(recordCaseRun(emptyProgress(), SYS, 'c2', -5, T0), SYS).cases.c2.last).toBe(0);
    expect(systemOf(recordCaseRun(emptyProgress(), SYS, 'c2', NaN, T0), SYS).cases.c2.last).toBe(0);
  });

  it('reset of one system leaves the others alone; reset of all empties everything', () => {
    let p = recordAnswer(emptyProgress(), 'respiratory', 'q1', true, T0);
    p = recordAnswer(p, 'renal', 'q2', true, T0);
    const one = resetProgress(p, 'respiratory');
    expect(one.systems.respiratory).toBeUndefined();
    expect(one.systems.renal).toEqual(p.systems.renal);
    expect(p.systems.respiratory).toBeDefined(); // the input is untouched
    expect(resetProgress(p, 'nervous')).toBe(p);
    expect(resetProgress(p).systems).toEqual({});
    expect(resetProgress(p).version).toBe(PROGRESS_VERSION);
  });
});

describe('platform progress: spaced repetition', () => {
  it('a wrong answer is due after 10 minutes, or after 3 other answers', () => {
    let p = recordAnswer(emptyProgress(), SYS, 'q1', false, T0);
    const r = () => systemOf(p, SYS).questions.q1;
    expect(r().due).toBe(T0 + WRONG_DELAY);
    expect(WRONG_DELAY).toBe(10 * MINUTE);
    expect(isDue(r(), T0 + 1, systemOf(p, SYS).answered)).toBe(false);
    expect(isDue(r(), T0 + WRONG_DELAY - 1, systemOf(p, SYS).answered)).toBe(false);
    expect(isDue(r(), T0 + WRONG_DELAY, systemOf(p, SYS).answered)).toBe(true);
    // well inside the 10 minutes: only the count of other answers can make it due
    for (let i = 1; i <= WRONG_GAP; i++) {
      expect(isDue(r(), T0 + 100, systemOf(p, SYS).answered)).toBe(false);
      p = recordAnswer(p, SYS, `other${i}`, true, T0 + i);
    }
    expect(isDue(r(), T0 + 100, systemOf(p, SYS).answered)).toBe(true);
  });

  it('each right answer in a row doubles the interval from 1 day; a wrong answer starts over', () => {
    let p = emptyProgress();
    let now = T0;
    [1, 2, 4, 8, 16].forEach((days, i) => {
      p = recordAnswer(p, SYS, 'q1', true, now);
      const r = systemOf(p, SYS).questions.q1;
      expect(r.streak).toBe(i + 1);
      expect(r.due - now).toBe(days * DAY);
      expect(r.dueAfter).toBeUndefined();
      expect(isDue(r, r.due - 1, 10_000)).toBe(false); // however many other questions were answered
      expect(isDue(r, r.due, 0)).toBe(true);
      now = r.due;
    });
    p = recordAnswer(p, SYS, 'q1', false, now);
    expect(systemOf(p, SYS).questions.q1.streak).toBe(0);
    p = recordAnswer(p, SYS, 'q1', true, now + MINUTE);
    const again = systemOf(p, SYS).questions.q1;
    expect(again.due - (now + MINUTE)).toBe(DAY);
    expect(again).toMatchObject({ seen: 7, correct: 6, last: true, streak: 1 });
  });

  it('the interval is capped, and a question never seen is not "due"', () => {
    expect(intervalFor(1)).toBe(DAY);
    expect(intervalFor(3)).toBe(4 * DAY);
    expect(intervalFor(40)).toBe(64 * DAY);
    expect(isDue(undefined, T0, 99)).toBe(false);
  });

  it('dueQuestions lists what is due now, most overdue first', () => {
    const bank = [question('q1', 'A'), question('q2', 'A'), question('q3', 'B'), question('q4', 'B')];
    let p = recordAnswer(emptyProgress(), SYS, 'q1', true, T0); // due T0 + 1 day
    p = recordAnswer(p, SYS, 'q3', false, T0 + MINUTE); // due T0 + 11 min
    p = recordAnswer(p, SYS, 'q2', false, T0 + 2 * MINUTE); // due T0 + 12 min
    expect(dueQuestions(p, SYS, bank, T0 + 3 * MINUTE)).toEqual([]);
    expect(dueQuestions(p, SYS, bank, T0 + 30 * MINUTE).map((q) => q.id)).toEqual(['q3', 'q2']);
    expect(dueQuestions(p, SYS, bank, T0 + 2 * DAY).map((q) => q.id)).toEqual(['q3', 'q2', 'q1']);
    expect(dueQuestions(p, 'renal', bank, T0 + 2 * DAY)).toEqual([]);
  });
});

describe('platform progress: storage', () => {
  it('corrupt or foreign data gives empty progress and never throws', () => {
    const bad = ['', 'not json', '{', 'null', '42', '"text"', '[]', '{}', '{"version":"1"}', '{"version":0,"systems":{}}',
      '{"version":1,"systems":[1,2]}', '{"version":1,"systems":"x"}', '{"systems":{"respiratory":{}}}'];
    bad.forEach((text) => {
      const p = loadProgress(memory(text));
      expect(p.systems).toEqual({});
      expect(p.version).toBe(PROGRESS_VERSION);
    });
    expect(loadProgress(null)).toEqual(emptyProgress());
    expect(loadProgress(memory())).toEqual(emptyProgress());
    const throwing: ProgressStorage = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('full'); } };
    expect(loadProgress(throwing)).toEqual(emptyProgress());
    expect(saveProgress(throwing, emptyProgress())).toBe(false);
    expect(saveProgress(null, emptyProgress())).toBe(false);
    [undefined, null, 3, 'x', [], () => 1].forEach((v) => expect(parseProgress(v)).toEqual(emptyProgress()));
  });

  it('broken records are dropped, good ones next to them are kept', () => {
    const text = JSON.stringify({
      version: 1,
      systems: {
        respiratory: {
          lessons: { ok: { done: true, checks: 2, correct: 1, at: 5 }, bad: { done: 'yes' }, worse: null },
          cases: { ok: { runs: 1, best: 70, last: 70, at: 5 }, bad: { runs: 1, best: 700, last: 1, at: 5 } },
          questions: { ok: { seen: 2, correct: 1, last: true, at: 5, due: 9 }, bad: { seen: -1, correct: 0, last: false, at: 1, due: 1 }, odd: 'x' },
          visited: { 'cond.asthma': 7, bad: 'yesterday' },
          answered: 'many',
        },
        renal: 'nothing',
        __proto__: { lessons: {} },
      },
    });
    const p = loadProgress(memory(text));
    const s = systemOf(p, SYS);
    expect(Object.keys(p.systems)).toEqual(['respiratory']);
    expect(Object.keys(s.lessons)).toEqual(['ok']);
    expect(Object.keys(s.cases)).toEqual(['ok']);
    expect(s.questions).toEqual({ ok: { seen: 2, correct: 1, last: true, at: 5, due: 9, streak: 1 } });
    expect(s.visited).toEqual({ 'cond.asthma': 7 });
    expect(s.answered).toBe(0);
    expect(() => recordAnswer(p, SYS, 'ok', true, T0)).not.toThrow();
  });

  it('round-trips, and fields of a newer version survive a write', () => {
    const newer = {
      version: 3,
      syncedAt: 123,
      systems: {
        respiratory: {
          lessons: { l1: { done: true, checks: 2, correct: 2, at: 5, notes: 'mine' } },
          cases: {}, questions: {}, visited: {}, answered: 4, streakDays: 12,
        },
        'future-system': { lessons: {}, cases: {}, questions: {}, visited: {}, answered: 0, flashcards: { a: 1 } },
      },
    };
    const store = memory(JSON.stringify(newer));
    let p = loadProgress(store);
    p = recordAnswer(p, SYS, 'q1', true, T0);
    p = completeLesson(p, SYS, 'l1', { checks: 2, correct: 2 }, T0);
    p = resetProgress(p, 'nervous');
    expect(saveProgress(store, p)).toBe(true);
    const written = JSON.parse(store.data[PROGRESS_KEY]);
    expect(written.version).toBe(3);
    expect(written.syncedAt).toBe(123);
    expect(written.systems.respiratory.streakDays).toBe(12);
    expect(written.systems.respiratory.lessons.l1.notes).toBe('mine');
    expect(written.systems.respiratory.answered).toBe(5);
    expect(written.systems['future-system'].flashcards).toEqual({ a: 1 });
    expect(loadProgress(store)).toEqual(p);
  });

  it('the store works without a browser (nothing is saved, nothing throws)', () => {
    const store = useProgressStore.getState();
    expect(useProgressStore.getState().progress).toEqual(emptyProgress());
    store.touchLesson(SYS, 'l1');
    store.completeLesson(SYS, 'l1', { checks: 2, correct: 1 });
    store.recordAnswer(SYS, 'q1', true);
    store.recordCaseRun(SYS, 'c1', 75);
    store.markVisited(SYS, 'cond.asthma');
    store.recordAnswer('renal', 'q9', false);
    const s = systemOf(useProgressStore.getState().progress, SYS);
    expect(s.lessons.l1.done).toBe(true);
    expect(s.questions.q1.seen).toBe(1);
    expect(s.cases.c1.best).toBe(75);
    useProgressStore.getState().resetProgress(SYS);
    expect(useProgressStore.getState().progress.systems.respiratory).toBeUndefined();
    expect(useProgressStore.getState().progress.systems.renal).toBeDefined();
    useProgressStore.getState().resetProgress();
    expect(useProgressStore.getState().progress.systems).toEqual({});
  });
});

describe('platform progress: selectors', () => {
  const a = course('a', 4);
  const b = course('b', 5);
  const finish = (p: PlatformProgress, c: ModuleCourse, n: number, at: number) =>
    c.lessons.slice(0, n).reduce((acc, l, i) => completeLesson(acc, c.system, l.id, { checks: 2, correct: 1 }, at + i), p);

  it('course completion', () => {
    expect(courseCompletion(emptyProgress(), a)).toEqual({ done: 0, total: 4, percent: 0 });
    const p = finish(emptyProgress(), a, 3, T0);
    expect(courseCompletion(p, a)).toEqual({ done: 3, total: 4, percent: 75 });
    expect(courseCompletion(p, b)).toEqual({ done: 0, total: 5, percent: 0 });
    // a lesson only opened is not done
    expect(courseCompletion(touchLesson(emptyProgress(), SYS, a.lessons[0].id, T0), a).done).toBe(0);
    // progress is per system
    expect(courseCompletion(p, { ...a, system: 'renal' }).done).toBe(0);
  });

  it('module summary', () => {
    const cases = [caseOf('one'), caseOf('two')];
    const questions = [question('q1', 'A'), question('q2', 'A'), question('q3', 'B'), question('q4', 'B')];
    const content = { courses: [a, b], cases, questions };
    const none = moduleSummary(emptyProgress(), SYS, content);
    expect(none).toMatchObject({ empty: true, percent: 0, lessons: { done: 0, total: 9 }, cases: { done: 0, total: 2, average: null }, questions: { done: 0, total: 4, accuracy: null } });
    let p = finish(emptyProgress(), a, 4, T0);
    p = finish(p, b, 1, T0 + 100);
    p = recordCaseRun(p, SYS, cases[0].id, 60, T0);
    p = recordCaseRun(p, SYS, cases[0].id, 80, T0);
    p = recordAnswer(p, SYS, 'q1', true, T0);
    p = recordAnswer(p, SYS, 'q1', false, T0);
    p = recordAnswer(p, SYS, 'q3', true, T0);
    p = recordAnswer(p, SYS, 'not-in-the-bank', true, T0);
    const s = moduleSummary(p, SYS, content);
    expect(s.lessons).toEqual({ done: 5, total: 9, percent: 56 });
    expect(s.courses).toEqual({ done: 1, total: 2, percent: 50 });
    expect(s.cases).toEqual({ done: 1, total: 2, percent: 50, average: 80 });
    expect(s.questions).toEqual({ done: 2, total: 4, percent: 50, answers: 3, correct: 2, accuracy: 67 });
    expect(s.percent).toBe(Math.round((8 / 15) * 100));
    expect(s.empty).toBe(false);
    expect(moduleSummary(p, 'renal', content).empty).toBe(true);
    expect(moduleSummary(emptyProgress(), SYS, { courses: [], cases: [], questions: [] }).percent).toBe(0);
  });

  it('mastery by topic and weak topics', () => {
    const bank = [question('q1', 'Gas exchange'), question('q2', 'Gas exchange'), question('q3', 'Asthma'), question('q4', 'Ventilation'), question('q5', 'Airway')];
    let p = emptyProgress();
    p = recordAnswer(p, SYS, 'q1', true, T0);
    p = recordAnswer(p, SYS, 'q1', true, T0);
    p = recordAnswer(p, SYS, 'q2', false, T0);
    p = recordAnswer(p, SYS, 'q3', false, T0);
    p = recordAnswer(p, SYS, 'q3', false, T0);
    p = recordAnswer(p, SYS, 'q3', true, T0);
    p = recordAnswer(p, SYS, 'q5', false, T0);
    expect(masteryByTopic(p, SYS, bank)).toEqual([
      { topic: 'Gas exchange', total: 2, tried: 2, seen: 3, correct: 2, percent: 67 },
      { topic: 'Asthma', total: 1, tried: 1, seen: 3, correct: 1, percent: 33 },
      { topic: 'Ventilation', total: 1, tried: 0, seen: 0, correct: 0, percent: null },
      { topic: 'Airway', total: 1, tried: 1, seen: 1, correct: 0, percent: 0 },
    ]);
    // weakest first; one answer is not enough to call a topic weak; untried topics are not weak
    expect(weakTopics(p, SYS, bank).map((m) => m.topic)).toEqual(['Asthma', 'Gas exchange']);
    expect(weakTopics(p, SYS, bank, { minSeen: 1 }).map((m) => m.topic)).toEqual(['Airway', 'Asthma', 'Gas exchange']);
    expect(weakTopics(p, SYS, bank, { below: 50 }).map((m) => m.topic)).toEqual(['Asthma']);
    expect(weakTopics(emptyProgress(), SYS, bank)).toEqual([]);
    // a topic called like an Object method is just a topic
    expect(masteryByTopic(emptyProgress(), SYS, [question('q', 'constructor')])[0].topic).toBe('constructor');
  });

  it('continue where you left off', () => {
    expect(continuePoint(emptyProgress(), [a, b])).toBeNull();
    let p = finish(emptyProgress(), a, 2, T0);
    expect(continuePoint(p, [a, b])).toMatchObject({ courseId: a.id, lessonId: a.lessons[2].id });
    // b is touched later: it wins, at its first unfinished lesson
    p = touchLesson(p, SYS, b.lessons[0].id, T0 + 1000);
    expect(continuePoint(p, [a, b])).toMatchObject({ courseId: b.id, lessonId: b.lessons[0].id });
    // a gap is filled first: lesson 3 done, lesson 1 not
    p = completeLesson(p, SYS, b.lessons[2].id, { checks: 2, correct: 2 }, T0 + 2000);
    expect(continuePoint(p, [a, b])).toMatchObject({ courseId: b.id, lessonId: b.lessons[0].id, at: T0 + 2000 });
    // b finished: back to the unfinished course touched before it
    p = finish(p, b, 5, T0 + 3000);
    expect(continuePoint(p, [a, b])).toMatchObject({ courseId: a.id, lessonId: a.lessons[2].id });
    p = finish(p, a, 4, T0 + 4000);
    expect(continuePoint(p, [a, b])).toBeNull();
  });
});

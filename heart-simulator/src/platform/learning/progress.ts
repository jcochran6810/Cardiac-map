/**
 * What a learner has done in the modules after CardioSim (whose own progress keeps its stores): lessons finished,
 * cases played, questions answered and pages read, per system. Kept on this device only.
 *
 * Storage: localStorage['cardiosim.platform.progress.v1'] holds one JSON object
 *   { version: 1, systems: { [systemId]: { lessons, cases, questions, visited, answered } } }
 * Reading never throws: anything that is not that shape is ignored (empty progress), single broken records are
 * dropped, and fields this version does not know (written by a newer one) are carried along and written back.
 *
 * Spaced repetition of bank questions (recordAnswer / isDue):
 *   - a wrong answer is due again after 10 minutes, or as soon as 3 other answers have been given, whichever is first;
 *   - a right answer is due after 1 day; each further right answer in a row doubles that (1, 2, 4, 8 … days, at most 64);
 *   - a wrong answer ends the run: the next right answer starts again at 1 day.
 *
 * Everything above the store is pure: reducers return a new object and take the time as `now` (ms since 1970).
 */
import { create } from 'zustand';
import type { ModuleCase, ModuleCourse, Question } from './types';

export const PROGRESS_KEY = 'cardiosim.platform.progress.v1';
export const PROGRESS_VERSION = 1;

export const MINUTE = 60 * 1000;
export const DAY = 24 * 60 * MINUTE;
/** a wrong answer comes back after this long … */
export const WRONG_DELAY = 10 * MINUTE;
/** … or after this many other answers, whichever is first */
export const WRONG_GAP = 3;
/** the first interval after a right answer; doubled by each further right answer in a row */
export const FIRST_INTERVAL = DAY;
export const MAX_INTERVAL = 64 * DAY;

export interface LessonRecord {
  done: boolean;
  /** check questions in the lesson when it was last finished */
  checks: number;
  /** of those, answered right at the first try (the best finished run) */
  correct: number;
  /** last opened or finished */
  at: number;
}

export interface CaseRecord {
  runs: number;
  /** best score, 0–100 */
  best: number;
  /** the latest score, 0–100 */
  last: number;
  at: number;
}

export interface QuestionRecord {
  /** times answered */
  seen: number;
  /** times answered right */
  correct: number;
  /** was the latest answer right? */
  last: boolean;
  at: number;
  /** due again from this time on */
  due: number;
  /** right answers in a row (sets the interval) */
  streak: number;
  /** after a wrong answer: also due once the system's `answered` count reaches this */
  dueAfter?: number;
}

export interface SystemProgress {
  lessons: Record<string, LessonRecord>;
  cases: Record<string, CaseRecord>;
  questions: Record<string, QuestionRecord>;
  /** pages read: node id → when */
  visited: Record<string, number>;
  /** bank answers given so far in this system (the clock of "after 3 other questions") */
  answered: number;
}

export interface PlatformProgress {
  version: number;
  /** by system id */
  systems: Record<string, SystemProgress>;
}

// ─── Reading and writing ───────────────────────────────────────────────────

export const emptyProgress = (): PlatformProgress => ({ version: PROGRESS_VERSION, systems: {} });
export const emptySystem = (): SystemProgress => ({ lessons: {}, cases: {}, questions: {}, visited: {}, answered: 0 });

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && isFinite(v);
const isCount = (v: unknown): v is number => isNum(v) && v >= 0;
const safeKey = (k: string) => k !== '__proto__' && k !== 'constructor' && k !== 'prototype';

const isLesson = (v: unknown): boolean => isObj(v) && typeof v.done === 'boolean' && isCount(v.checks) && isCount(v.correct) && isNum(v.at);
const isCase = (v: unknown): boolean => isObj(v) && isCount(v.runs) && isNum(v.best) && v.best >= 0 && v.best <= 100
  && isNum(v.last) && v.last >= 0 && v.last <= 100 && isNum(v.at);
const isQuestion = (v: unknown): boolean => isObj(v) && isCount(v.seen) && isCount(v.correct) && typeof v.last === 'boolean'
  && isNum(v.at) && isNum(v.due) && (v.streak === undefined || isCount(v.streak)) && (v.dueAfter === undefined || isNum(v.dueAfter));

function cleanMap<T>(raw: unknown, ok: (v: unknown) => boolean, fix?: (v: Obj) => Obj): Record<string, T> {
  const out: Record<string, T> = {};
  if (!isObj(raw)) return out;
  Object.keys(raw).forEach((k) => {
    const v = raw[k];
    if (safeKey(k) && ok(v)) out[k] = (fix ? fix(v as Obj) : v) as T;
  });
  return out;
}

function parseSystem(raw: Obj): SystemProgress {
  const extra: Obj = {};
  Object.keys(raw).forEach((k) => { if (safeKey(k)) extra[k] = raw[k]; });
  return {
    ...extra,
    lessons: cleanMap<LessonRecord>(raw.lessons, isLesson),
    cases: cleanMap<CaseRecord>(raw.cases, isCase),
    // a record without a streak (hand-edited or older) counts its last answer only
    questions: cleanMap<QuestionRecord>(raw.questions, isQuestion, (v) => (v.streak === undefined ? { ...v, streak: v.last ? 1 : 0 } : v)),
    visited: cleanMap<number>(raw.visited, isNum),
    answered: isCount(raw.answered) ? raw.answered : 0,
  };
}

/** Whatever was stored, as progress. Never throws; anything that is not ours gives empty progress. */
export function parseProgress(raw: unknown): PlatformProgress {
  try {
    if (!isObj(raw) || !isNum(raw.version) || raw.version < 1) return emptyProgress();
    const extra: Obj = {};
    Object.keys(raw).forEach((k) => { if (safeKey(k)) extra[k] = raw[k]; });
    const systems: Record<string, SystemProgress> = {};
    const rawSystems = raw.systems;
    if (isObj(rawSystems)) {
      Object.keys(rawSystems).forEach((k) => {
        const v = rawSystems[k];
        if (safeKey(k) && isObj(v)) systems[k] = parseSystem(v);
      });
    }
    // a newer version keeps its number, so writing back does not pass its data off as ours
    return { ...extra, version: Math.max(raw.version, PROGRESS_VERSION), systems };
  } catch {
    return emptyProgress();
  }
}

/** The part of Storage this file uses (window.localStorage, or a stand-in in tests) */
export interface ProgressStorage { getItem: (key: string) => string | null; setItem: (key: string, value: string) => void }

export function loadProgress(storage: ProgressStorage | null | undefined): PlatformProgress {
  if (!storage) return emptyProgress();
  try {
    const text = storage.getItem(PROGRESS_KEY);
    return text ? parseProgress(JSON.parse(text)) : emptyProgress();
  } catch {
    return emptyProgress();
  }
}

/** False when it could not be written (private mode, full storage): progress then lasts for this visit only */
export function saveProgress(storage: ProgressStorage | null | undefined, progress: PlatformProgress): boolean {
  if (!storage) return false;
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

// ─── Reducers (pure) ───────────────────────────────────────────────────────

export const systemOf = (p: PlatformProgress, system: string): SystemProgress => p.systems[system] ?? emptySystem();

function withSystem(p: PlatformProgress, system: string, change: (s: SystemProgress) => SystemProgress): PlatformProgress {
  if (!safeKey(system)) return p;
  return { ...p, systems: { ...p.systems, [system]: change(systemOf(p, system)) } };
}

/** A lesson was opened: remembered for "continue where you left off". Leaves a finished lesson finished. */
export function touchLesson(p: PlatformProgress, system: string, lessonId: string, now: number): PlatformProgress {
  return withSystem(p, system, (s) => {
    const prev = s.lessons[lessonId];
    return { ...s, lessons: { ...s.lessons, [lessonId]: prev ? { ...prev, at: now } : { done: false, checks: 0, correct: 0, at: now } } };
  });
}

/**
 * A lesson was finished with `correct` of its `checks` answered right at the first try. Finishing it again keeps the
 * best first-try count, so repeating the same call changes nothing.
 */
export function completeLesson(p: PlatformProgress, system: string, lessonId: string, result: { checks: number; correct: number }, now: number): PlatformProgress {
  const checks = Math.max(0, Math.floor(result.checks) || 0);
  const correct = Math.min(checks, Math.max(0, Math.floor(result.correct) || 0));
  return withSystem(p, system, (s) => {
    const prev = s.lessons[lessonId];
    const best = prev && prev.done ? Math.min(checks, Math.max(prev.correct, correct)) : correct;
    return { ...s, lessons: { ...s.lessons, [lessonId]: { ...prev, done: true, checks, correct: best, at: now } } };
  });
}

/** A case was played to its end with this score (0–100). Every call is one more run. */
export function recordCaseRun(p: PlatformProgress, system: string, caseId: string, score: number, now: number): PlatformProgress {
  const value = Math.min(100, Math.max(0, Math.round(isNum(score) ? score : 0)));
  return withSystem(p, system, (s) => {
    const prev = s.cases[caseId];
    return { ...s, cases: { ...s.cases, [caseId]: { ...prev, runs: (prev ? prev.runs : 0) + 1, best: Math.max(prev ? prev.best : 0, value), last: value, at: now } } };
  });
}

/** The interval after `streak` right answers in a row (1 → 1 day, 2 → 2 days, 3 → 4 days …) */
export const intervalFor = (streak: number): number => Math.min(MAX_INTERVAL, FIRST_INTERVAL * Math.pow(2, Math.max(0, streak - 1)));

/** A bank question was answered: counts it and schedules when it is due again (the rule at the top of this file) */
export function recordAnswer(p: PlatformProgress, system: string, questionId: string, correct: boolean, now: number): PlatformProgress {
  return withSystem(p, system, (s) => {
    const prev = s.questions[questionId];
    const answered = s.answered + 1;
    const streak = correct ? (prev && prev.last ? prev.streak : 0) + 1 : 0;
    const next: QuestionRecord = {
      ...prev,
      seen: (prev ? prev.seen : 0) + 1,
      correct: (prev ? prev.correct : 0) + (correct ? 1 : 0),
      last: correct,
      at: now,
      due: now + (correct ? intervalFor(streak) : WRONG_DELAY),
      streak,
      // "3 other questions": the count stands at `answered` once this answer is in
      dueAfter: correct ? undefined : answered + WRONG_GAP,
    };
    if (correct) delete next.dueAfter;
    return { ...s, answered, questions: { ...s.questions, [questionId]: next } };
  });
}

/** A page was read */
export function markVisited(p: PlatformProgress, system: string, nodeId: string, now: number): PlatformProgress {
  if (systemOf(p, system).visited[nodeId] === now) return p;
  return withSystem(p, system, (s) => ({ ...s, visited: { ...s.visited, [nodeId]: now } }));
}

/** Forget one system's progress, or everything. Other systems (and fields of a newer version) are left alone. */
export function resetProgress(p: PlatformProgress, system?: string): PlatformProgress {
  if (system === undefined) return { ...p, systems: {} };
  if (!p.systems[system]) return p;
  const systems: Record<string, SystemProgress> = {};
  Object.keys(p.systems).forEach((k) => { if (k !== system) systems[k] = p.systems[k]; });
  return { ...p, systems };
}

// ─── Selectors (pure) ──────────────────────────────────────────────────────

/** Is this question due for review? (Never-seen questions are not "due": they are new.) */
export function isDue(record: QuestionRecord | undefined, now: number, answered: number): boolean {
  if (!record) return false;
  return now >= record.due || (record.dueAfter !== undefined && answered >= record.dueAfter);
}

const percentOf = (part: number, whole: number): number => (whole > 0 ? Math.round((part / whole) * 100) : 0);

export interface Completion { done: number; total: number; percent: number }

/** Lessons of a course finished */
export function courseCompletion(p: PlatformProgress, course: ModuleCourse): Completion {
  const lessons = systemOf(p, course.system).lessons;
  const done = course.lessons.filter((l) => lessons[l.id] && lessons[l.id].done).length;
  return { done, total: course.lessons.length, percent: percentOf(done, course.lessons.length) };
}

export interface ModuleContent { courses: ModuleCourse[]; cases: ModuleCase[]; questions: Question[] }

export interface ModuleSummary {
  lessons: Completion;
  /** courses with every lesson finished */
  courses: Completion;
  /** cases played at least once, and the average of their best scores */
  cases: Completion & { average: number | null };
  /** bank questions answered at least once; `accuracy` is right answers of all answers given (null: none yet) */
  questions: Completion & { answers: number; correct: number; accuracy: number | null };
  /** lessons finished + cases played + questions tried, of everything the module holds */
  percent: number;
  /** nothing done here yet */
  empty: boolean;
}

export function moduleSummary(p: PlatformProgress, system: string, content: ModuleContent): ModuleSummary {
  const s = systemOf(p, system);
  let lessonsDone = 0;
  let lessonsTotal = 0;
  let coursesDone = 0;
  content.courses.forEach((c) => {
    const done = c.lessons.filter((l) => s.lessons[l.id] && s.lessons[l.id].done).length;
    lessonsDone += done;
    lessonsTotal += c.lessons.length;
    if (c.lessons.length > 0 && done === c.lessons.length) coursesDone += 1;
  });
  const played = content.cases.filter((c) => s.cases[c.id] && s.cases[c.id].runs > 0);
  const bestSum = played.reduce((sum, c) => sum + s.cases[c.id].best, 0);
  let seen = 0;
  let answers = 0;
  let correct = 0;
  content.questions.forEach((q) => {
    const r = s.questions[q.id];
    if (!r || r.seen === 0) return;
    seen += 1;
    answers += r.seen;
    correct += r.correct;
  });
  const done = lessonsDone + played.length + seen;
  const total = lessonsTotal + content.cases.length + content.questions.length;
  return {
    lessons: { done: lessonsDone, total: lessonsTotal, percent: percentOf(lessonsDone, lessonsTotal) },
    courses: { done: coursesDone, total: content.courses.length, percent: percentOf(coursesDone, content.courses.length) },
    cases: { done: played.length, total: content.cases.length, percent: percentOf(played.length, content.cases.length), average: played.length ? Math.round(bestSum / played.length) : null },
    questions: { done: seen, total: content.questions.length, percent: percentOf(seen, content.questions.length), answers, correct, accuracy: answers ? percentOf(correct, answers) : null },
    percent: percentOf(done, total),
    empty: done === 0 && Object.keys(s.lessons).length === 0 && Object.keys(s.visited).length === 0,
  };
}

export interface TopicMastery {
  topic: string;
  /** questions filed under the topic, and how many of them have been answered at least once */
  total: number;
  tried: number;
  /** answers given, and how many were right */
  seen: number;
  correct: number;
  /** correct / seen as a percentage; null when nothing has been answered */
  percent: number | null;
}

/** Right answers of all answers given, per Question.topic, in the bank's order of topics */
export function masteryByTopic(p: PlatformProgress, system: string, bank: Question[]): TopicMastery[] {
  const records = systemOf(p, system).questions;
  const order: string[] = [];
  const by: Record<string, TopicMastery> = {};
  bank.forEach((q) => {
    const key = `t:${q.topic}`;
    if (!by[key]) {
      by[key] = { topic: q.topic, total: 0, tried: 0, seen: 0, correct: 0, percent: null };
      order.push(key);
    }
    const m = by[key];
    m.total += 1;
    const r = records[q.id];
    if (r && r.seen > 0) {
      m.tried += 1;
      m.seen += r.seen;
      m.correct += r.correct;
    }
  });
  return order.map((key) => {
    const m = by[key];
    return { ...m, percent: m.seen > 0 ? percentOf(m.correct, m.seen) : null };
  });
}

/** Topics answered at least `minSeen` times with less than `below` % right, weakest first */
export function weakTopics(p: PlatformProgress, system: string, bank: Question[], options: { below?: number; minSeen?: number } = {}): TopicMastery[] {
  const below = options.below ?? 70;
  const minSeen = options.minSeen ?? 2;
  return masteryByTopic(p, system, bank)
    .map((m, i) => ({ m, i }))
    .filter((x) => x.m.percent !== null && x.m.seen >= minSeen && x.m.percent < below)
    .sort((a, b) => ((a.m.percent as number) - (b.m.percent as number)) || (a.i - b.i))
    .map((x) => x.m);
}

/** Questions of the bank that are due for review now, most overdue first */
export function dueQuestions(p: PlatformProgress, system: string, bank: Question[], now: number): Question[] {
  const s = systemOf(p, system);
  return bank
    .map((q, i) => ({ q, i }))
    .filter((x) => isDue(s.questions[x.q.id], now, s.answered))
    .sort((a, b) => (s.questions[a.q.id].due - s.questions[b.q.id].due) || (a.i - b.i))
    .map((x) => x.q);
}

export interface ContinuePoint { courseId: string; lessonId: string; at: number }

/**
 * "Continue where you left off": the first unfinished lesson of the most recently touched course. A course that is
 * finished is skipped for the next most recent; null when no course has been started (or all started ones are done).
 */
export function continuePoint(p: PlatformProgress, courses: ModuleCourse[]): ContinuePoint | null {
  let best: ContinuePoint | null = null;
  courses.forEach((c) => {
    const lessons = systemOf(p, c.system).lessons;
    let at = -Infinity;
    c.lessons.forEach((l) => { if (lessons[l.id] && lessons[l.id].at > at) at = lessons[l.id].at; });
    if (at === -Infinity) return;
    const next = c.lessons.filter((l) => !(lessons[l.id] && lessons[l.id].done))[0];
    if (next && (!best || at > best.at)) best = { courseId: c.id, lessonId: next.id, at };
  });
  return best;
}

// ─── The store ─────────────────────────────────────────────────────────────

function browserStorage(): ProgressStorage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null; // storage blocked
  }
}

interface ProgressState {
  progress: PlatformProgress;
  touchLesson: (system: string, lessonId: string) => void;
  completeLesson: (system: string, lessonId: string, result: { checks: number; correct: number }) => void;
  recordCaseRun: (system: string, caseId: string, score: number) => void;
  recordAnswer: (system: string, questionId: string, correct: boolean) => void;
  markVisited: (system: string, nodeId: string) => void;
  /** one system, or everything when none is named */
  resetProgress: (system?: string) => void;
  /** read the device's copy again (another tab may have written it) */
  reload: () => void;
}

export const useProgressStore = create<ProgressState>((set, get) => {
  const apply = (change: (p: PlatformProgress, now: number) => PlatformProgress) => {
    const before = get().progress;
    const progress = change(before, Date.now());
    if (progress === before) return;
    saveProgress(browserStorage(), progress);
    set({ progress });
  };
  return {
    progress: loadProgress(browserStorage()),
    touchLesson: (system, lessonId) => apply((p, now) => touchLesson(p, system, lessonId, now)),
    completeLesson: (system, lessonId, result) => apply((p, now) => completeLesson(p, system, lessonId, result, now)),
    recordCaseRun: (system, caseId, score) => apply((p, now) => recordCaseRun(p, system, caseId, score, now)),
    recordAnswer: (system, questionId, correct) => apply((p, now) => recordAnswer(p, system, questionId, correct, now)),
    markVisited: (system, nodeId) => apply((p, now) => markVisited(p, system, nodeId, now)),
    resetProgress: (system) => apply((p) => resetProgress(p, system)),
    reload: () => set({ progress: loadProgress(browserStorage()) }),
  };
});

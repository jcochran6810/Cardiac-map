'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { IconBack, IconCheck, IconChevron, IconClose, IconList, IconPlay } from '@/components/ui/icons';
import { plainText } from '@/platform/knowledge/markup';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import { TOOL_BY_ID } from '@/platform/knowledge/tools';
import { continuePoint, courseCompletion, systemOf, useProgressStore } from '@/platform/learning/progress';
import { shuffleOptions, type ShuffledQuestion } from '@/platform/learning/scoring';
import type { Lesson, ModuleCourse, Question } from '@/platform/learning/types';
import { openNode } from '@/platform/nav';
import { PLATFORM_ROLES, type PlatformRole, type SystemId } from '@/platform/registry/types';
import { LinkedBullets, LinkedText, NodeChips } from './LinkedText';
import { useGraph } from './useGraph';

// ─── Shared by the course, case and quiz players ───────────────────────────

export const CARD = 'rounded-xl border border-slate-700 bg-cardiac-panel p-4';
export const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300';
export const BTN_PRIMARY = `inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-sky-500 text-slate-950 text-sm font-semibold hover:bg-sky-400 disabled:opacity-40 disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:cursor-not-allowed ${FOCUS}`;
export const OVERLINE = 'text-xs uppercase tracking-wider text-slate-400';
/** a filter chip (a toggle button: say which one is on with aria-pressed) */
export const chipClass = (active: boolean): string =>
  `inline-flex items-center gap-1.5 min-h-[36px] touch:min-h-[44px] px-3 py-1 rounded-full border text-xs font-medium ${FOCUS} ${
    active ? 'border-sky-400 bg-sky-500/15 text-sky-100' : 'border-slate-600 bg-slate-800/60 text-slate-300 hover:border-slate-400 hover:text-white'}`;

export const roleLabel = (role: PlatformRole): string => {
  const found = PLATFORM_ROLES.filter((r) => r.id === role)[0];
  return found ? found.label : role;
};

/** A random seed for one visit (option order). Only ever called in the browser, after a click or on mount. */
export const newSeed = (): number => Math.floor(Math.random() * 0x7fffffff);

/** Move keyboard and screen-reader focus to a heading (tabIndex -1) when `key` changes, and bring it into view */
export function useFocusOnChange<T extends HTMLElement>(key: unknown, skipFirst = false) {
  const ref = useRef<T>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (skipFirst) return;
    }
    const el = ref.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    if (el.scrollIntoView) el.scrollIntoView({ block: 'start' });
  }, [key, skipFirst]);
  return ref;
}

/** A filled bar; the number it shows is always written next to it by the caller */
export function Bar({ percent, tone = 'sky' }: { percent: number; tone?: 'sky' | 'emerald' | 'amber' }) {
  const fill = tone === 'emerald' ? 'bg-emerald-400' : tone === 'amber' ? 'bg-amber-400' : 'bg-sky-400';
  return (
    <div className="h-2 rounded-full bg-slate-700 overflow-hidden" aria-hidden>
      <div className={`h-full rounded-full ${fill}`} style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
    </div>
  );
}

/**
 * One multiple-choice question: the stem, the options and — once answered — whether it was right, why, and what to
 * read. `picks` are the options chosen so far (indices as shown). `single`: one attempt, then the right option is
 * shown (quiz); otherwise the learner may try again until right (lesson checks; the caller counts only picks[0]).
 * Feedback sits below the options in a live region, so nothing above it moves when it appears.
 */
export function QuestionCard({ question, view, picks, single, onPick, graph, labelId }: {
  question: Question;
  view: ShuffledQuestion;
  picks: number[];
  single: boolean;
  onPick: (shown: number) => void;
  graph: KnowledgeGraph;
  /** id for the stem, so a caller can point at it */
  labelId: string;
}) {
  const feedbackRef = useRef<HTMLDivElement>(null);
  const answered = picks.length > 0;
  const solved = picks.indexOf(view.answer) !== -1;
  const locked = single ? answered : solved;
  const lastRight = answered && picks[picks.length - 1] === view.answer;
  const titleOf = (id: string) => (graph.nodes[id] ? graph.nodes[id].title : undefined);

  useEffect(() => {
    const el = feedbackRef.current;
    if (picks.length > 0 && el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }, [picks.length]);

  return (
    <div>
      <p id={labelId} className="text-base text-white leading-relaxed"><LinkedText text={question.stem} graph={graph} /></p>
      <ul role="group" aria-labelledby={labelId} className="mt-3 space-y-2">
        {view.options.map((text, i) => {
          const picked = picks.indexOf(i) !== -1;
          const right = i === view.answer;
          const state = picked ? (right ? 'right' : 'wrong') : locked && right ? 'reveal' : 'idle';
          const off = locked || picked;
          const tone = state === 'right' ? 'border-emerald-400 bg-emerald-500/10 text-white'
            : state === 'wrong' ? 'border-rose-400 bg-rose-500/10 text-white'
              : state === 'reveal' ? 'border-emerald-400 border-dashed text-white'
                : off ? 'border-slate-700 text-slate-400'
                  : 'border-slate-600 bg-slate-800/60 text-slate-100 hover:border-sky-400 hover:bg-slate-800';
          return (
            <li key={i}>
              <button
                type="button"
                aria-disabled={off || undefined}
                onClick={() => { if (!off) onPick(i); }}
                className={`w-full flex items-start gap-3 text-left min-h-[48px] px-3 py-2.5 rounded-lg border ${tone} ${off ? 'cursor-default' : ''} ${FOCUS}`}
              >
                <span className="shrink-0 w-6 h-6 rounded border border-slate-500 text-xs tabular-nums flex items-center justify-center text-slate-300" aria-hidden>{i + 1}</span>
                <span className="flex-1 min-w-0 text-sm leading-relaxed">{plainText(text, titleOf)}</span>
                {state === 'right' && <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-emerald-300"><IconCheck size={14} />Correct</span>}
                {state === 'wrong' && <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-rose-300"><IconClose size={14} />Not correct</span>}
                {state === 'reveal' && <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-emerald-300"><IconCheck size={14} />Correct answer</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div ref={feedbackRef} aria-live="polite" className="mt-3 scroll-mb-24">
        {answered && (
          <div className={`rounded-lg border p-3 ${lastRight ? 'border-emerald-500/60 bg-emerald-500/5' : 'border-rose-500/60 bg-rose-500/5'}`}>
            <p className={`flex items-center gap-1.5 text-sm font-semibold ${lastRight ? 'text-emerald-300' : 'text-rose-300'}`}>
              {lastRight ? <IconCheck size={16} /> : <IconClose size={16} />}
              {lastRight ? (picks.length > 1 ? 'Correct this time.' : 'Correct.') : locked ? 'Not correct.' : 'Not correct. You can try again — only your first answer counts.'}
            </p>
            <p className="mt-1.5 text-sm text-slate-200 leading-relaxed"><LinkedText text={question.explanation} graph={graph} /></p>
            <NodeChips ids={question.refs} graph={graph} label="Read more" />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── The list of courses ───────────────────────────────────────────────────

const LEVEL_LABEL: Record<ModuleCourse['level'], string> = { foundation: 'Foundation', core: 'Core', advanced: 'Advanced' };
const minutesOf = (course: ModuleCourse): number => course.lessons.reduce((sum, l) => sum + l.minutes, 0);

/**
 * A module's courses as cards. With `onOpen` the shell decides what opening a course means (a location, a history
 * entry); without it the list shows the course itself, in place.
 */
export function CourseList({ courses, system, onOpen }: {
  courses: ModuleCourse[];
  system: SystemId;
  onOpen?: (courseId: string, lessonId?: string) => void;
}) {
  const progress = useProgressStore((s) => s.progress);
  const [local, setLocal] = useState<{ courseId: string; lessonId?: string } | null>(null);
  const mine = useMemo(() => courses.filter((c) => c.system === system), [courses, system]);
  const byId = useMemo(() => {
    const map: Record<string, ModuleCourse> = {};
    courses.forEach((c) => { map[c.id] = c; });
    return map;
  }, [courses]);
  const open = (courseId: string, lessonId?: string) => {
    if (onOpen) onOpen(courseId, lessonId);
    else setLocal({ courseId, lessonId });
  };

  if (local && byId[local.courseId]) {
    return (
      <CoursePlayer
        course={byId[local.courseId]}
        lessonId={local.lessonId}
        onExit={() => setLocal(null)}
        onOpenLesson={(lessonId) => setLocal({ courseId: local.courseId, lessonId: lessonId ?? undefined })}
      />
    );
  }

  const resume = continuePoint(progress, mine);
  const resumeCourse = resume ? byId[resume.courseId] : undefined;
  const resumeLesson = resume && resumeCourse ? resumeCourse.lessons.filter((l) => l.id === resume.lessonId)[0] : undefined;

  return (
    <section className="w-full max-w-5xl mx-auto px-3 sm:px-4 py-4 text-sm text-slate-300" aria-labelledby="course-list-title">
      <h2 id="course-list-title" className="text-lg font-semibold text-white">Courses</h2>
      {mine.length === 0 && <p className="mt-2 text-slate-400">No courses here yet.</p>}

      {resume && resumeCourse && resumeLesson && (
        <div className={`${CARD} mt-3 flex flex-wrap items-center gap-3 border-sky-500/50`}>
          <div className="flex-1 min-w-[12rem]">
            <div className={OVERLINE}>Continue where you left off</div>
            <div className="mt-0.5 text-white font-medium">{resumeLesson.title}</div>
            <div className="text-xs text-slate-400">{resumeCourse.title}</div>
          </div>
          <button type="button" className={BTN_PRIMARY} onClick={() => open(resume.courseId, resume.lessonId)}>
            <IconPlay size={14} />Continue
          </button>
        </div>
      )}

      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {mine.map((c) => {
          const done = courseCompletion(progress, c);
          const lessons = systemOf(progress, c.system).lessons;
          const started = c.lessons.some((l) => !!lessons[l.id]);
          const finished = done.total > 0 && done.done === done.total;
          const next = c.lessons.filter((l) => !(lessons[l.id] && lessons[l.id].done))[0];
          const headingId = `course-card-${c.id.replace(/[^a-z0-9]/gi, '-')}`;
          return (
            <li key={c.id} className={`${CARD} flex flex-col`}>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                <span className="px-2 py-0.5 rounded border border-slate-600 text-slate-200">{LEVEL_LABEL[c.level]}</span>
                <span>{c.lessons.length} lessons · about {minutesOf(c)} min</span>
                {c.review !== 'approved' && <span>· draft, not yet clinically reviewed</span>}
              </div>
              <h3 id={headingId} className="mt-2 text-base font-semibold text-white">{c.title}</h3>
              <p className="mt-1 leading-relaxed">{c.summary}</p>
              <p className="mt-2 text-xs text-slate-400"><span className="text-slate-300 font-medium">For: </span>{c.audience}</p>
              {c.prerequisites.length > 0 && (
                <p className="mt-2 text-xs text-slate-400">
                  <span className="text-slate-300 font-medium">Take first: </span>
                  {c.prerequisites.map((id, i) => {
                    const pre = byId[id];
                    if (!pre) return null;
                    const preDone = courseCompletion(progress, pre);
                    const complete = preDone.total > 0 && preDone.done === preDone.total;
                    return (
                      <span key={id}>
                        {i > 0 && ', '}
                        <button
                          type="button"
                          onClick={() => open(pre.id)}
                          className={`inline-flex items-center min-h-[24px] touch:min-h-[40px] text-sky-300 underline decoration-sky-300/40 underline-offset-2 hover:decoration-sky-300 rounded-sm ${FOCUS}`}
                        >
                          {pre.title}
                        </button>
                        {complete ? ' (done)' : ` (${preDone.done} of ${preDone.total} lessons done)`}
                      </span>
                    );
                  })}
                </p>
              )}
              <div className="mt-3 flex-1" />
              <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1">
                  {finished && <IconCheck size={14} className="text-emerald-300" />}
                  {done.done} of {done.total} lessons done{finished ? ' — complete' : ''}
                </span>
                <span className="tabular-nums text-slate-400">{done.percent}%</span>
              </div>
              <div className="mt-1"><Bar percent={done.percent} tone={finished ? 'emerald' : 'sky'} /></div>
              <div className="mt-3">
                <button
                  type="button"
                  className={`${BTN_PRIMARY} w-full sm:w-auto`}
                  aria-describedby={headingId}
                  onClick={() => open(c.id, finished || !next ? undefined : next.id)}
                >
                  {finished ? 'Review' : started ? 'Continue' : 'Start'}
                  <IconChevron size={14} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ─── One course ────────────────────────────────────────────────────────────

/**
 * A course, one lesson at a time. `lessonId` names the lesson to show (none: the course's overview). The player
 * moves between lessons itself and tells the shell through `onOpenLesson` (null: back to the overview), so the shell
 * can keep the place in its location and history.
 */
export default function CoursePlayer({ course, lessonId, onExit, onOpenLesson }: {
  course: ModuleCourse;
  lessonId?: string | null;
  onExit: () => void;
  onOpenLesson?: (lessonId: string | null) => void;
}) {
  const graph = useGraph();
  const progress = useProgressStore((s) => s.progress);
  const [current, setCurrent] = useState<string | null>(lessonId ?? null);
  const [outlineOpen, setOutlineOpen] = useState(false);
  useEffect(() => { setCurrent(lessonId ?? null); }, [lessonId, course.id]);

  const index = course.lessons.map((l) => l.id).indexOf(current ?? '');
  const lesson = index >= 0 ? course.lessons[index] : null;
  const records = systemOf(progress, course.system).lessons;
  const completion = courseCompletion(progress, course);
  const go = (id: string | null) => {
    setCurrent(id);
    setOutlineOpen(false);
    if (onOpenLesson) onOpenLesson(id);
  };
  const headingRef = useFocusOnChange<HTMLHeadingElement>(`${course.id}|${current ?? ''}`);

  const outline = (
    <nav aria-label="Lessons of this course" className="lg:sticky lg:top-4">
      <button
        type="button"
        aria-expanded={outlineOpen}
        aria-controls="course-outline"
        onClick={() => setOutlineOpen((v) => !v)}
        className={`lg:hidden w-full flex items-center gap-2 min-h-[44px] px-3 rounded-lg border border-slate-600 bg-slate-800/60 text-sm text-slate-200 ${FOCUS}`}
      >
        <IconList size={16} />
        <span className="flex-1 text-left">Lessons ({completion.done} of {completion.total} done)</span>
        <IconChevron size={14} className={outlineOpen ? '-rotate-90' : 'rotate-90'} />
      </button>
      <div id="course-outline" className={`${outlineOpen ? 'block' : 'hidden'} lg:block mt-2 lg:mt-0`}>
        <div className={`${OVERLINE} hidden lg:block mb-2`}>Lessons · {completion.done} of {completion.total} done</div>
        <ol className="space-y-1">
          {course.lessons.map((l, i) => {
            const done = !!(records[l.id] && records[l.id].done);
            const here = l.id === current;
            return (
              <li key={l.id}>
                <button
                  type="button"
                  aria-current={here ? 'step' : undefined}
                  onClick={() => go(l.id)}
                  className={`w-full flex items-start gap-2 text-left min-h-[44px] px-2.5 py-2 rounded-lg border text-sm ${FOCUS} ${
                    here ? 'border-sky-400 bg-sky-500/10 text-white' : 'border-transparent text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                >
                  <span
                    className={`shrink-0 mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center text-[11px] tabular-nums ${done ? 'border-emerald-400 text-emerald-300' : 'border-slate-500 text-slate-400'}`}
                    aria-hidden
                  >
                    {done ? <IconCheck size={12} /> : i + 1}
                  </span>
                  <span className="flex-1 min-w-0">
                    {l.title}
                    <span className="block text-xs text-slate-400">{l.minutes} min{done ? ' · done' : ''}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );

  return (
    <section className="w-full max-w-6xl mx-auto px-3 sm:px-4 py-4 text-sm text-slate-300">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Button variant="outline" onClick={onExit}><IconBack size={14} />All courses</Button>
        {lesson && <Button variant="quiet" onClick={() => go(null)}>Course overview</Button>}
      </div>
      <div className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
        {outline}
        <div className="min-w-0">
          {!lesson && (
            <div className={CARD}>
              <div className={OVERLINE}>{LEVEL_LABEL[course.level]} course · {course.lessons.length} lessons · about {minutesOf(course)} min</div>
              <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-xl font-semibold text-white focus:outline-none scroll-mt-4">{course.title}</h2>
              <p className="mt-2 leading-relaxed">{course.summary}</p>
              <p className="mt-2 text-slate-400"><span className="text-slate-300 font-medium">For: </span>{course.audience}</p>
              {course.review !== 'approved' && (
                <p className="mt-2 text-xs text-slate-400">Draft content — not yet reviewed by a clinician.</p>
              )}
              <div className="mt-3 flex items-center justify-between text-xs">
                <span>{completion.done} of {completion.total} lessons done</span>
                <span className="tabular-nums text-slate-400">{completion.percent}%</span>
              </div>
              <div className="mt-1"><Bar percent={completion.percent} tone={completion.done === completion.total && completion.total > 0 ? 'emerald' : 'sky'} /></div>
              {course.lessons.length > 0 && (() => {
                const next = course.lessons.filter((l) => !(records[l.id] && records[l.id].done))[0];
                const target = next ?? course.lessons[0];
                return (
                  <button type="button" className={`${BTN_PRIMARY} mt-4`} onClick={() => go(target.id)}>
                    <IconPlay size={14} />
                    {next ? (completion.done > 0 ? `Continue: ${target.title}` : `Start: ${target.title}`) : `Again from the start: ${target.title}`}
                  </button>
                );
              })()}
            </div>
          )}
          {lesson && (
            <LessonView
              key={lesson.id}
              course={course}
              lesson={lesson}
              index={index}
              graph={graph}
              headingRef={headingRef}
              onNext={index + 1 < course.lessons.length ? () => go(course.lessons[index + 1].id) : undefined}
              onOverview={() => go(null)}
            />
          )}
        </div>
      </div>
    </section>
  );
}

function LessonView({ course, lesson, index, graph, headingRef, onNext, onOverview }: {
  course: ModuleCourse;
  lesson: Lesson;
  index: number;
  graph: KnowledgeGraph;
  headingRef: React.RefObject<HTMLHeadingElement>;
  onNext?: () => void;
  onOverview: () => void;
}) {
  const wasDone = useProgressStore((s) => !!(systemOf(s.progress, course.system).lessons[lesson.id] && systemOf(s.progress, course.system).lessons[lesson.id].done));
  const [seed] = useState(newSeed);
  const views = useMemo(() => lesson.checks.map((q) => shuffleOptions(q, seed)), [lesson, seed]);
  /** per check: the options picked, as shown */
  const [picks, setPicks] = useState<number[][]>(() => lesson.checks.map(() => []));
  const [check, setCheck] = useState(0);
  const [activityMissing, setActivityMissing] = useState(false);
  const checkRef = useFocusOnChange<HTMLDivElement>(check, true);

  // opening a lesson is remembered, so the course list can offer to continue here
  useEffect(() => { useProgressStore.getState().touchLesson(course.system, lesson.id); }, [course.system, lesson.id]);

  const total = lesson.checks.length;
  const answeredAll = picks.every((p) => p.length > 0);
  const firstTry = picks.filter((p, i) => p.length > 0 && p[0] === views[i].answer).length;
  const finishedNow = total > 0 && answeredAll;

  const pick = (shown: number) => {
    const next = picks.map((p, i) => (i === check ? p.concat(shown) : p));
    setPicks(next);
    // the lesson is finished when its last unanswered check gets its first answer
    if (next.every((p) => p.length > 0) && !picks.every((p) => p.length > 0)) {
      const right = next.filter((p, i) => p[0] === views[i].answer).length;
      useProgressStore.getState().completeLesson(course.system, lesson.id, { checks: total, correct: right });
    }
  };

  const q: Question | undefined = lesson.checks[check];
  const activityTitle = lesson.activity
    ? (graph.nodes[lesson.activity.id] ? graph.nodes[lesson.activity.id].title : TOOL_BY_ID[lesson.activity.id] ? TOOL_BY_ID[lesson.activity.id].title : null)
    : null;

  return (
    <article aria-labelledby="lesson-title">
      <div className={OVERLINE}>{course.title} · lesson {index + 1} of {course.lessons.length} · {lesson.minutes} min</div>
      <h2 id="lesson-title" ref={headingRef} tabIndex={-1} className="mt-1 text-xl font-semibold text-white focus:outline-none scroll-mt-4">
        {lesson.title}
        {wasDone && <span className="ml-2 align-middle inline-flex items-center gap-1 text-xs font-medium text-emerald-300"><IconCheck size={14} />Done</span>}
      </h2>

      <div className={`${CARD} mt-3`}>
        <h3 className="text-sm font-semibold text-white">After this lesson you can</h3>
        <div className="mt-2"><LinkedBullets items={lesson.objectives} graph={graph} /></div>
      </div>

      {lesson.sections.map((s, i) => (
        <section key={i} className="mt-5">
          <h3 className="text-base font-semibold text-white">{s.title}</h3>
          <div className="mt-2"><LinkedBullets items={s.body} graph={graph} /></div>
        </section>
      ))}

      {lesson.activity && (
        <div className={`${CARD} mt-5 border-sky-500/50`}>
          <h3 className="text-sm font-semibold text-white">Try it</h3>
          <p className="mt-1.5 leading-relaxed"><LinkedText text={lesson.activity.prompt} graph={graph} /></p>
          <button
            type="button"
            className={`${BTN_PRIMARY} mt-3`}
            onClick={() => { if (lesson.activity && !openNode(lesson.activity.id)) setActivityMissing(true); }}
          >
            <IconPlay size={14} />Open {activityTitle ?? 'the activity'}
          </button>
          <p className="mt-2 text-xs text-slate-400" aria-live="polite">
            {activityMissing ? 'This activity is not available yet.' : 'It opens in place of this lesson; use Back to return here.'}
          </p>
        </div>
      )}

      <section className={`${CARD} mt-5`} aria-labelledby="lesson-checks-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 id="lesson-checks-title" className="text-sm font-semibold text-white">Check your understanding</h3>
          {total > 0 && <span className="text-xs text-slate-400 tabular-nums">Question {check + 1} of {total}</span>}
        </div>
        {total === 0 && (
          <div className="mt-2">
            <p>This lesson has no check questions.</p>
            {!wasDone && (
              <button type="button" className={`${BTN_PRIMARY} mt-3`} onClick={() => useProgressStore.getState().completeLesson(course.system, lesson.id, { checks: 0, correct: 0 })}>
                <IconCheck size={14} />Mark the lesson as done
              </button>
            )}
          </div>
        )}
        {q && (
          <div ref={checkRef} tabIndex={-1} className="mt-3 focus:outline-none scroll-mt-4">
            <QuestionCard question={q} view={views[check]} picks={picks[check]} single={false} onPick={pick} graph={graph} labelId={`lesson-check-${check}`} />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {check > 0 && <Button variant="outline" onClick={() => setCheck(check - 1)}>Previous question</Button>}
              {check + 1 < total && (
                <button
                  type="button"
                  className={BTN_PRIMARY}
                  aria-disabled={picks[check].length === 0 || undefined}
                  onClick={() => { if (picks[check].length > 0) setCheck(check + 1); }}
                >
                  Next question<IconChevron size={14} />
                </button>
              )}
              {picks[check].length === 0 && <span className="text-xs text-slate-400">Answer to continue.</span>}
            </div>
          </div>
        )}
      </section>

      <div aria-live="polite">
        {(finishedNow || wasDone) && (
          <section className={`${CARD} mt-5 border-emerald-500/40`} aria-labelledby="lesson-summary-title">
            <h3 id="lesson-summary-title" className="flex items-center gap-1.5 text-sm font-semibold text-white">
              <IconCheck size={16} className="text-emerald-300" />Summary
            </h3>
            {finishedNow && <p className="mt-1.5 text-slate-200">Lesson done. You answered {firstTry} of {total} check questions correctly at the first try.</p>}
            <div className="mt-2"><LinkedBullets items={lesson.summary} graph={graph} /></div>
            <div className="mt-4 flex flex-wrap gap-2">
              {onNext && <button type="button" className={BTN_PRIMARY} onClick={onNext}>Next lesson<IconChevron size={14} /></button>}
              <Button variant="outline" onClick={onOverview}>Back to the course</Button>
            </div>
          </section>
        )}
      </div>
      {!(finishedNow || wasDone) && total > 0 && (
        <p className="mt-3 text-xs text-slate-400">The summary and the next lesson open once every check question has an answer.</p>
      )}
    </article>
  );
}

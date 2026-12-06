'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { IconBack, IconCheck, IconChevron, IconClose, IconPlay, IconRotate } from '@/components/ui/icons';
import { plainText } from '@/platform/knowledge/markup';
import { dueQuestions, masteryByTopic, systemOf, useProgressStore, weakTopics } from '@/platform/learning/progress';
import { nextQuestions, shuffleOptions, suitsRole } from '@/platform/learning/scoring';
import type { Question } from '@/platform/learning/types';
import type { SystemId } from '@/platform/registry/types';
import { usePlatformStore } from '@/store/usePlatformStore';
import { BTN_PRIMARY, Bar, CARD, FOCUS, OVERLINE, QuestionCard, chipClass, newSeed, roleLabel, useFocusOnChange } from './CoursePlayer';
import { NodeChips } from './LinkedText';
import { useGraph } from './useGraph';

const COUNTS = [5, 10, 20];
const TYPE_LABEL: Record<Question['type'], string> = { recall: 'Recall', interpretation: 'Interpretation', decision: 'Decision', safety: 'Safety' };

interface Session {
  seed: number;
  questions: Question[];
  index: number;
  /** per question: the option picked, as shown (null: not answered yet) */
  picks: (number | null)[];
  review: boolean;
}

const toneOf = (percent: number): 'emerald' | 'sky' | 'amber' => (percent >= 80 ? 'emerald' : percent >= 50 ? 'sky' : 'amber');

/**
 * A module's question bank as a quiz: choose how many and what about, answer one at a time (keys 1–5, then Enter),
 * see the result by topic. What is asked adapts: questions due for review and ones never seen come first, weak
 * topics more often (scoring.ts); every answer is kept on this device (progress.ts).
 */
export default function QuizPlayer({ bank, system, onExit }: { bank: Question[]; system: SystemId; onExit: () => void }) {
  const graph = useGraph();
  const role = usePlatformStore((s) => s.role);
  const progress = useProgressStore((s) => s.progress);
  const [count, setCount] = useState(10);
  const [topic, setTopic] = useState('');
  const [mineOnly, setMineOnly] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const topics = useMemo(() => {
    const seen: Record<string, true> = {};
    const out: string[] = [];
    bank.forEach((q) => {
      if (!seen[`t:${q.topic}`]) {
        seen[`t:${q.topic}`] = true;
        out.push(q.topic);
      }
    });
    return out;
  }, [bank]);
  const pool = useMemo(
    () => bank.filter((q) => (!topic || q.topic === topic) && suitsRole(q, mineOnly ? role : null)),
    [bank, topic, mineOnly, role],
  );
  const due = useMemo(() => dueQuestions(progress, system, pool, now), [progress, system, pool, now]);
  const mastery = useMemo(() => masteryByTopic(progress, system, bank), [progress, system, bank]);

  const question = session && session.index < session.questions.length ? session.questions[session.index] : null;
  const view = useMemo(() => (question && session ? shuffleOptions(question, session.seed) : null), [question, session]);
  const pickedNow = session && question ? session.picks[session.index] : null;
  const phase = !session ? 'start' : question ? 'question' : 'result';
  const headingRef = useFocusOnChange<HTMLHeadingElement>(`${phase}|${session ? `${session.seed}|${session.index}` : ''}`);

  const start = (review: boolean) => {
    const at = Date.now();
    const seed = newSeed();
    const from = review ? dueQuestions(progress, system, pool, at) : pool;
    const questions = nextQuestions(from, systemOf(progress, system), { count, now: at, seed });
    if (!questions.length) return;
    setSession({ seed, questions, index: 0, picks: questions.map(() => null), review });
  };
  const pick = (shown: number) => {
    if (!session || !question || !view || pickedNow !== null) return;
    if (shown < 0 || shown >= view.options.length) return;
    useProgressStore.getState().recordAnswer(system, question.id, shown === view.answer);
    setSession({ ...session, picks: session.picks.map((p, i) => (i === session.index ? shown : p)) });
  };
  const next = () => {
    if (!session || pickedNow === null) return;
    setSession({ ...session, index: session.index + 1 });
  };
  const toStart = () => {
    setNow(Date.now());
    setSession(null);
  };

  // keyboard: 1–5 answer, Enter goes on (a focused button or link keeps its own Enter)
  useEffect(() => {
    if (phase !== 'question') return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      const tag = target && target.tagName ? target.tagName : '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key >= '1' && e.key <= '5' && e.key.length === 1) {
        if (pickedNow === null && view && Number(e.key) <= view.options.length) {
          e.preventDefault();
          pick(Number(e.key) - 1);
        }
      } else if (e.key === 'Enter' && tag !== 'BUTTON' && tag !== 'A' && tag !== 'SUMMARY' && pickedNow !== null) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // ─── Start ───────────────────────────────────────────────────────────────
  if (!session) {
    const willAsk = Math.min(count, pool.length);
    return (
      <section className="w-full max-w-3xl mx-auto px-3 sm:px-4 py-4 text-sm text-slate-300" aria-labelledby="quiz-start-title">
        <div className="mb-3"><Button variant="outline" onClick={onExit}><IconBack size={14} />Back</Button></div>
        <h2 id="quiz-start-title" ref={headingRef} tabIndex={-1} className="text-xl font-semibold text-white focus:outline-none scroll-mt-4">Question bank</h2>
        <p className="mt-1 text-slate-400">
          {bank.length} questions. Ones you got wrong come back first, then ones you have not seen; topics you find hard come up more often.
          Draft content — not yet reviewed by a clinician.
        </p>

        <div className={`${CARD} mt-3 space-y-4`}>
          <div role="group" aria-labelledby="quiz-count-label">
            <div id="quiz-count-label" className={OVERLINE}>Number of questions</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {COUNTS.map((n) => (
                <button key={n} type="button" aria-pressed={count === n} onClick={() => setCount(n)} className={chipClass(count === n)}>
                  {count === n && <IconCheck size={12} />}{n}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="quiz-topic" className={`${OVERLINE} block`}>Topic</label>
            <select
              id="quiz-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className={`mt-1.5 w-full sm:w-auto max-w-full min-h-[44px] rounded-lg border border-slate-600 bg-slate-800 text-slate-100 px-3 text-sm ${FOCUS}`}
            >
              <option value="">All topics</option>
              {topics.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2.5 min-h-[44px] cursor-pointer">
            <input type="checkbox" className={`h-5 w-5 accent-sky-400 rounded ${FOCUS}`} checked={mineOnly} onChange={(e) => setMineOnly(e.target.checked)} />
            <span>Only questions for my role <span className="text-slate-400">({roleLabel(role)})</span></span>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={BTN_PRIMARY} aria-disabled={willAsk === 0 || undefined} onClick={() => start(false)}>
              <IconPlay size={14} />Start {willAsk} {willAsk === 1 ? 'question' : 'questions'}
            </button>
            {due.length > 0 && (
              <Button variant="outline" className="!whitespace-normal text-left" onClick={() => start(true)}>
                <IconRotate size={14} />Review what I got wrong ({due.length} due)
              </Button>
            )}
          </div>
          <p className="text-xs text-slate-400" aria-live="polite">
            {pool.length} {pool.length === 1 ? 'question fits' : 'questions fit'} these choices.
            {pool.length === 0 ? ' Change the topic or turn the role filter off.' : ''}
            {due.length > 0 ? ` ${due.length} due for review: answered wrong, or answered right long enough ago to check again.` : ''}
          </p>
        </div>

        <div className={`${CARD} mt-3`}>
          <h3 className="text-sm font-semibold text-white">Mastery by topic</h3>
          <p className="mt-0.5 text-xs text-slate-400">Right answers of all the answers you have given, on this device.</p>
          <ul className="mt-3 space-y-3">
            {mastery.map((m) => (
              <li key={m.topic}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                  <span className="text-slate-200">{m.topic}</span>
                  <span className="text-xs text-slate-300 tabular-nums">
                    {m.percent === null ? `Not tried yet (${m.total} questions)` : `${m.percent}% — ${m.correct} of ${m.seen} answers right · ${m.tried} of ${m.total} questions tried`}
                  </span>
                </div>
                <div className="mt-1"><Bar percent={m.percent ?? 0} tone={toneOf(m.percent ?? 0)} /></div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  // ─── A question ──────────────────────────────────────────────────────────
  if (question && view) {
    const right = session.picks.filter((p, i) => p !== null && p === shuffleOptions(session.questions[i], session.seed).answer).length;
    const last = session.index + 1 === session.questions.length;
    return (
      <section className="w-full max-w-3xl mx-auto px-3 sm:px-4 py-4 text-sm text-slate-300" aria-labelledby="quiz-question-title">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Button variant="outline" onClick={toStart}><IconBack size={14} />End the quiz</Button>
          <span className="ml-auto text-xs text-slate-400 tabular-nums">Score {right} of {session.picks.filter((p) => p !== null).length}</span>
        </div>
        <h2 id="quiz-question-title" ref={headingRef} tabIndex={-1} className="text-sm font-semibold text-white focus:outline-none scroll-mt-4">
          {session.review ? 'Review: question' : 'Question'} {session.index + 1} of {session.questions.length}
        </h2>
        <div className="mt-1.5"><Bar percent={(session.index / session.questions.length) * 100} /></div>
        <p className="mt-1.5 text-xs text-slate-400">{question.topic} · {TYPE_LABEL[question.type]}</p>

        <div className={`${CARD} mt-3`}>
          <QuestionCard
            question={question}
            view={view}
            picks={pickedNow === null ? [] : [pickedNow]}
            single
            onPick={pick}
            graph={graph}
            labelId="quiz-stem"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" className={BTN_PRIMARY} aria-disabled={pickedNow === null || undefined} onClick={next}>
              {last ? 'See the result' : 'Next question'}<IconChevron size={14} />
            </button>
            <span className="text-xs text-slate-400 touch:hidden">
              {pickedNow === null ? `Keys 1–${view.options.length} answer.` : 'Enter goes on.'}
            </span>
          </div>
        </div>
      </section>
    );
  }

  // ─── The result ──────────────────────────────────────────────────────────
  const answers = session.questions.map((q, i) => ({ q, ok: session.picks[i] !== null && session.picks[i] === shuffleOptions(q, session.seed).answer }));
  const rightCount = answers.filter((a) => a.ok).length;
  const percent = answers.length ? Math.round((rightCount / answers.length) * 100) : 0;
  const order: string[] = [];
  const byTopic: Record<string, { topic: string; asked: number; right: number; refs: string[] }> = {};
  answers.forEach((a) => {
    const key = `t:${a.q.topic}`;
    if (!byTopic[key]) {
      byTopic[key] = { topic: a.q.topic, asked: 0, right: 0, refs: [] };
      order.push(key);
    }
    const t = byTopic[key];
    t.asked += 1;
    if (a.ok) t.right += 1;
    else a.q.refs.forEach((r) => { if (t.refs.indexOf(r) === -1 && t.refs.length < 8) t.refs.push(r); });
  });
  const breakdown = order.map((key) => byTopic[key]);
  // weak: missed in this round, or weak over everything answered so far
  const weakOverall = weakTopics(progress, system, bank).map((m) => m.topic);
  const weak = breakdown.filter((t) => t.right < t.asked || weakOverall.indexOf(t.topic) !== -1);
  const missed = answers.filter((a) => !a.ok);
  const titleOf = (id: string) => (graph.nodes[id] ? graph.nodes[id].title : undefined);

  return (
    <section className="w-full max-w-3xl mx-auto px-3 sm:px-4 py-4 text-sm text-slate-300" aria-labelledby="quiz-result-title">
      <h2 id="quiz-result-title" ref={headingRef} tabIndex={-1} className="text-xl font-semibold text-white focus:outline-none scroll-mt-4">
        {session.review ? 'Review result' : 'Quiz result'}
      </h2>
      <div className={`${CARD} mt-3`} aria-live="polite">
        <p className="text-white">
          <span className="text-3xl font-semibold tabular-nums">{rightCount} of {answers.length}</span>
          <span className="ml-2 text-sm text-slate-300">correct ({percent}%)</span>
        </p>
        <div className="mt-2"><Bar percent={percent} tone={toneOf(percent)} /></div>
      </div>

      <div className={`${CARD} mt-3`}>
        <h3 className="text-sm font-semibold text-white">By topic</h3>
        <ul className="mt-3 space-y-3">
          {breakdown.map((t) => {
            const p = Math.round((t.right / t.asked) * 100);
            return (
              <li key={t.topic}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                  <span className="text-slate-200">{t.topic}</span>
                  <span className="text-xs text-slate-300 tabular-nums">{t.right} of {t.asked} correct ({p}%)</span>
                </div>
                <div className="mt-1"><Bar percent={p} tone={toneOf(p)} /></div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={`${CARD} mt-3`}>
        <h3 className="text-sm font-semibold text-white">Topics to work on</h3>
        {weak.length === 0 && (
          <p className="mt-1.5 flex items-center gap-1.5 text-emerald-300"><IconCheck size={16} />Nothing missed in this round.</p>
        )}
        <ul className="mt-2 space-y-3">
          {weak.map((t) => (
            <li key={t.topic}>
              <p className="flex items-start gap-1.5 text-slate-200">
                <IconClose size={14} className="shrink-0 mt-0.5 text-rose-300" />
                <span>
                  <span className="font-medium text-white">{t.topic}</span>
                  {t.right < t.asked ? ` — ${t.asked - t.right} of ${t.asked} missed in this round` : ' — right this time, but weak over all your answers so far'}
                </span>
              </p>
              <NodeChips ids={t.refs} graph={graph} label="Read" />
            </li>
          ))}
        </ul>
        {missed.length > 0 && (
          <details className="mt-3">
            <summary className={`cursor-pointer text-sm text-sky-300 rounded-sm min-h-[28px] touch:min-h-[40px] inline-flex items-center ${FOCUS}`}>
              The {missed.length === 1 ? 'question' : `${missed.length} questions`} you missed
            </summary>
            <ul className="mt-2 space-y-2">
              {missed.map((a) => (
                <li key={a.q.id} className="rounded-lg border border-slate-700 p-3">
                  <p className="text-slate-200">{plainText(a.q.stem, titleOf)}</p>
                  <p className="mt-1 text-xs text-slate-300"><span className="font-semibold text-emerald-300">Answer: </span>{plainText(a.q.options[a.q.answer], titleOf)}</p>
                </li>
              ))}
            </ul>
          </details>
        )}
        {missed.length > 0 && <p className="mt-2 text-xs text-slate-400">Missed questions come back in about 10 minutes, or after three other questions.</p>}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={BTN_PRIMARY} onClick={() => start(false)}><IconRotate size={14} />Retry with new questions</button>
        <Button variant="outline" onClick={toStart}>Change the settings</Button>
        <Button variant="outline" onClick={onExit}>Done</Button>
      </div>
    </section>
  );
}

'use client';

import React, { useEffect, useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  ANIMATION_PAUSE_SECONDS, ANIMATION_SECONDS, BANNER, CONTRACTION_TYPES, EMPTY_PRACTICE, FIGURE_HEIGHT, FIGURE_WIDTH, HEAD_RADIUS, JOINTS,
  MOVEMENT_BY_ID, MUSCLE_BY_ID, NERVES, NERVE_BY_ID, QUIZ_LENGTH, REST_POSE, ROLE_LABEL, SOURCE_IDS, STORAGE_KEY,
  bandLine, bandsFor, buildQuiz, contractionWork, isCorrect, movementsOfJoint, movementsWeakWithNerve, musclesOfNerve, parsePractice,
  poseAt, progressFor, recordRound, rolesFor, rootText, scoreQuiz, skeleton,
  type ContractionType, type JointId, type MovementId, type NerveId, type Point, type PracticeState, type QuizQuestion, type Role,
  type RoleEntry, type Skeleton, type SkeletonPoint,
} from '../lib/muscleAction';

/* Role colors are paired with a line pattern and a word, so they never carry the meaning alone. */
const ROLE_STYLE: Record<Role, { color: string; dash?: string; word: string }> = {
  prime: { color: '#f59e0b', word: 'solid line' },
  antagonist: { color: '#38bdf8', dash: '6 4', word: 'dashed line' },
  synergist: { color: '#c4b5fd', dash: '1 5', word: 'dotted line' },
};
const ROLE_ORDER: Role[] = ['prime', 'antagonist', 'synergist'];
const BONE = '#475569';
const READ_MORE = ['phys.agonists-and-levers', 'phys.contraction-types', 'proc.manual-muscle-testing', 'anat.dermatomes-and-myotomes', 'anat.peripheral-nerves', 'find.muscle-weakness'];
const JOINT_POINT: Record<JointId, SkeletonPoint> = { shoulder: 'shoulder', elbow: 'elbow', wrist: 'wrist', hip: 'hip', knee: 'knee', ankle: 'ankle', spine: 'hipCentre' };
const LENGTH_WORD = { shortens: 'shortening', unchanged: 'active, same length', lengthens: 'lengthening under load' } as const;
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';

const names = (ids: string[]) => ids.map((id) => MUSCLE_BY_ID[id].name).join(', ');

function RoleSwatch({ role }: { role: Role }) {
  const s = ROLE_STYLE[role];
  return (
    <svg viewBox="0 0 28 8" className="h-2 w-7 shrink-0" aria-hidden>
      <line x1="2" y1="4" x2="26" y2="4" stroke={s.color} strokeWidth={4} strokeLinecap="round" strokeDasharray={s.dash} />
    </svg>
  );
}

/* ------------------------------------------------------------------ figure */

function Bones({ sk, front, faded = false }: { sk: Skeleton; front: boolean; faded?: boolean }) {
  const line = (a: Point, b: Point, width = 7) => <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={width} />;
  return (
    <g stroke={BONE} strokeLinecap="round" fill="none" opacity={faded ? 0.45 : 1}>
      {line(sk.shoulder, sk.elbow)}{line(sk.elbow, sk.wrist)}{line(sk.wrist, sk.hand, 5)}
      {line(sk.hip, sk.knee, 8)}{line(sk.knee, sk.ankle)}
      {front ? line(sk.heel, sk.toe, 5) : line(sk.heel, sk.toe, 6)}
    </g>
  );
}

function Figure({ movementId, progress, label }: { movementId: MovementId; progress: number; label: string }) {
  const movement = MOVEMENT_BY_ID[movementId];
  const view = movement.motion.view;
  const front = view === 'front';
  const sk = skeleton(view, poseAt(movementId, progress));
  // front view: the limbs on the other side stay at rest, mirrored across the midline
  const other = useMemo(() => {
    const rest = skeleton('front', REST_POSE.front);
    const out = {} as Skeleton;
    (Object.keys(rest) as SkeletonPoint[]).forEach((k) => { out[k] = { x: FIGURE_WIDTH - rest[k].x, y: rest[k].y }; });
    return out;
  }, []);
  const bands = bandsFor(movementId);
  const joint = sk[JOINT_POINT[movement.joint]];
  // The foot never goes through the floor: when the foot points down the whole figure rises, as on tiptoe.
  const restFoot = useMemo(() => { const r = skeleton(view, REST_POSE[view]); return Math.max(r.toe.y, r.heel.y); }, [view]);
  const lift = Math.max(0, Math.max(sk.toe.y, sk.heel.y) - restFoot);
  return (
    <svg viewBox={`0 0 ${FIGURE_WIDTH} ${FIGURE_HEIGHT}`} className="mx-auto h-auto w-full max-w-[280px]" role="img" aria-label={label}>
      <line x1="10" y1={FIGURE_HEIGHT - 12} x2={FIGURE_WIDTH - 10} y2={FIGURE_HEIGHT - 12} stroke="#334155" strokeWidth={1} strokeDasharray="3 4" />
      <g transform={`translate(0 ${-lift})`}>
        {front && <Bones sk={other} front faded />}
        <g stroke={BONE} strokeLinecap="round" fill="none">
          <line x1={sk.hipCentre.x} y1={sk.hipCentre.y} x2={sk.neck.x} y2={sk.neck.y} strokeWidth={front ? 16 : 11} />
          {front && <line x1={other.shoulder.x} y1={other.shoulder.y} x2={sk.shoulder.x} y2={sk.shoulder.y} strokeWidth={8} />}
          {front && <line x1={other.hip.x} y1={other.hip.y} x2={sk.hip.x} y2={sk.hip.y} strokeWidth={9} />}
        </g>
        <circle cx={sk.head.x} cy={sk.head.y} r={HEAD_RADIUS} fill="#1e293b" stroke={BONE} strokeWidth={3} />
        {/* a small mark for the way the figure faces in the side view */}
        {!front && <circle cx={sk.head.x + HEAD_RADIUS * 0.55} cy={sk.head.y - 1} r={1.4} fill="#cbd5e1" />}
        <Bones sk={sk} front={front} />
        {bands.map((b) => {
          const l = bandLine(sk, b.spec);
          const s = ROLE_STYLE[b.role];
          return <line key={b.region.id} x1={l[0].x} y1={l[0].y} x2={l[1].x} y2={l[1].y} stroke={s.color} strokeWidth={4} strokeLinecap="round" strokeDasharray={s.dash} />;
        })}
        <circle cx={joint.x} cy={joint.y} r={5.5} fill="#0f172a" stroke="#f8fafc" strokeWidth={1.5} />
      </g>
      <text x={FIGURE_WIDTH / 2} y={FIGURE_HEIGHT - 2} textAnchor="middle" fontSize={9} fill="#94a3b8">
        {front ? 'front view, facing you (its left limb moves)' : 'side view (facing right)'}
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ explore */

function RoleList({ role, entries, working }: { role: Role; entries: RoleEntry[]; working?: string }) {
  const label = ROLE_LABEL[role];
  return (
    <section className={PANEL} aria-label={label.name}>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
        <RoleSwatch role={role} />{label.name}
      </h3>
      <p className="mt-0.5 text-xs text-slate-400">{label.plain} Drawn as a {ROLE_STYLE[role].word}.</p>
      {entries.length === 0 ? <p className="mt-2 text-sm text-slate-300">None listed for this movement.</p> : (
        <ul className="mt-2 space-y-2">
          {entries.map((e) => (
            <li key={e.muscle.id} className="rounded-lg border border-slate-700 bg-slate-950/50 p-2 text-sm">
              <div className="font-semibold text-slate-100">
                {e.muscle.name}
                {working && <span className="ml-2 rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-normal text-amber-100">{working}</span>}
                {e.how && <span className="ml-2 rounded bg-slate-700/70 px-1.5 py-0.5 text-[11px] font-normal text-slate-200">{e.how}</span>}
              </div>
              {e.note && <p className="mt-0.5 text-slate-300">{e.note}</p>}
              <dl className="mt-1 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 text-xs text-slate-300">
                <dt className="text-slate-400">Nerve</dt>
                <dd>{NERVE_BY_ID[e.muscle.nerve].name}{e.muscle.branch ? ` (${e.muscle.branch})` : ''}</dd>
                <dt className="text-slate-400">Roots</dt>
                <dd>{rootText(e.muscle)}</dd>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function NerveLookup({ onPick }: { onPick: (id: MovementId) => void }) {
  const id = useId();
  const [nerve, setNerve] = useState<NerveId>('radial');
  const info = NERVE_BY_ID[nerve];
  const weak = movementsWeakWithNerve(nerve);
  return (
    <section className={PANEL} aria-label="Look up a nerve">
      <h2 className="text-sm font-semibold text-white">Work backward from a nerve</h2>
      <label htmlFor={id} className="mt-2 block text-sm text-slate-200">Nerve</label>
      <select
        id={id} value={nerve} onChange={(e) => setNerve(e.target.value as NerveId)}
        className={`mt-1 w-full max-w-md rounded-md border border-slate-600 bg-slate-900 px-2 py-2 text-sm text-slate-100 ${FOCUS}`}
      >
        {NERVES.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
      </select>
      <p className="mt-2 text-sm text-slate-300">{info.note}</p>
      <p className="mt-2 text-xs text-slate-400">Muscles in this table that it supplies: {musclesOfNerve(nerve).map((m) => m.name).join('; ')}.</p>
      <h3 className="mt-3 text-xs uppercase tracking-wider text-slate-400">Movements whose prime movers it supplies</h3>
      {weak.length === 0
        ? <p className="mt-1 text-sm text-slate-300">None: in this table its muscles only assist or stabilise, so one of the listed movements would be weakened a little, not lost.</p>
        : (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {weak.map((m) => <Button key={m.id} variant="outline" onClick={() => onPick(m.id)}>{m.name}</Button>)}
          </div>
        )}
      <p className="mt-2 text-xs text-slate-400">A weak movement can also come from the muscle, its tendon, the nerve root, the spinal cord or the brain, or from pain. This table cannot tell them apart.</p>
    </section>
  );
}

function Explore({ graph, movementId, setMovementId }: { graph: KnowledgeGraph; movementId: MovementId; setMovementId: (id: MovementId) => void }) {
  const sliderId = useId();
  const [type, setType] = useState<ContractionType>('concentric');
  const [playing, setPlaying] = useState(false);
  const [phase, setPhase] = useState(1);
  const movement = MOVEMENT_BY_ID[movementId];
  const work = contractionWork(movementId, type);
  const typeInfo = CONTRACTION_TYPES.filter((c) => c.id === type)[0];
  const roles = rolesFor(movementId);
  const progress = progressFor(type, phase);

  // start moving on its own unless the reader has asked the device for less motion
  useEffect(() => {
    const mq = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (!mq || !mq.matches) setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing || type === 'isometric') return undefined;
    let raf = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      if (start === null) start = now;
      const t = ((now - start) / 1000) % (ANIMATION_SECONDS + ANIMATION_PAUSE_SECONDS);
      setPhase(Math.min(1, t / ANIMATION_SECONDS));
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [playing, type, movementId]);

  const seen = work.jointMovement ? MOVEMENT_BY_ID[work.jointMovement] : null;
  const figureLabel = [
    `Schematic stick figure. ${movement.motion.describe}`,
    type === 'eccentric' ? 'In eccentric work the drawing runs the other way: the joint returns from the end position to the start.' : type === 'isometric' ? 'In isometric work the figure is held still half-way through the movement.' : '',
    `Prime movers (solid line): ${names(movement.primeMovers)}.`,
    `Antagonists (dashed line): ${names(MOVEMENT_BY_ID[movement.opposite].primeMovers)}.`,
    movement.synergists.length ? `Synergists and stabilisers (dotted line): ${names(movement.synergists.map((s) => s.muscle))}.` : '',
  ].filter(Boolean).join(' ');

  return (
    <div className="space-y-3">
      <section className={PANEL} aria-label="Choose a joint and a movement">
        <h2 className="text-sm font-semibold text-white">1. Joint</h2>
        <div role="group" aria-label="Joint" className="mt-1.5 flex flex-wrap gap-1.5">
          {JOINTS.map((j) => (
            <Button key={j.id} variant="outline" active={movement.joint === j.id} aria-pressed={movement.joint === j.id} onClick={() => setMovementId(movementsOfJoint(j.id)[0].id)}>{j.name}</Button>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-slate-400">{JOINTS.filter((j) => j.id === movement.joint)[0].note}</p>
        <h2 className="mt-3 text-sm font-semibold text-white">2. Movement</h2>
        <div role="group" aria-label="Movement" className="mt-1.5 flex flex-wrap gap-1.5">
          {movementsOfJoint(movement.joint).map((m) => (
            <Button key={m.id} variant="outline" active={m.id === movementId} aria-pressed={m.id === movementId} onClick={() => setMovementId(m.id)}>{m.name}</Button>
          ))}
        </div>
        <h2 className="mt-3 text-sm font-semibold text-white">3. Type of contraction</h2>
        <div role="group" aria-label="Type of contraction" className="mt-1.5 flex flex-wrap gap-1.5">
          {CONTRACTION_TYPES.map((c) => (
            <Button key={c.id} variant="outline" active={c.id === type} aria-pressed={c.id === type} onClick={() => setType(c.id)}>{c.name}</Button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="space-y-3">
          <section className={PANEL} aria-label="Drawing of the movement">
            <h2 className="text-base font-semibold text-white">{movement.name}</h2>
            <p className="text-sm text-slate-300">{movement.plain}</p>
            <div className="mt-2 rounded-lg bg-slate-950/60 p-1">
              <Figure movementId={movementId} progress={progress} label={figureLabel} />
            </div>
            <ul className="mt-2 space-y-1 text-xs text-slate-300" aria-label="Key to the drawing">
              {ROLE_ORDER.map((r) => (
                <li key={r} className="flex items-center gap-2"><RoleSwatch role={r} />{ROLE_LABEL[r].name} ({ROLE_STYLE[r].word})</li>
              ))}
              <li className="flex items-center gap-2">
                <svg viewBox="0 0 28 8" className="h-2 w-7 shrink-0" aria-hidden><circle cx="14" cy="4" r="3" fill="#0f172a" stroke="#f8fafc" strokeWidth={1.2} /></svg>
                The joint that moves
              </li>
            </ul>
            <p className="mt-2 text-xs text-slate-400">{movement.motion.describe} Bands show roughly where each muscle group lies; muscles hidden in this view are still in the lists.</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button variant="outline" disabled={type === 'isometric'} onClick={() => setPlaying((p) => !p)}>
                {playing && type !== 'isometric' ? 'Pause' : 'Play'}
              </Button>
              <span className="text-xs text-slate-400">{type === 'isometric' ? 'Held still: nothing to play.' : playing ? 'Repeating.' : 'Paused: use the slider.'}</span>
            </div>
            <div className="mt-2">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor={sliderId} className="text-sm text-slate-200">Position in the sweep</label>
                <span className="text-sm tabular-nums text-white">{Math.round(phase * 100)}%</span>
              </div>
              <input
                id={sliderId} type="range" min={0} max={100} step={5} value={Math.round(phase * 100)} disabled={type === 'isometric'}
                onChange={(e) => { setPlaying(false); setPhase(Number(e.target.value) / 100); }}
                className="h-6 w-full accent-sky-500 touch:h-10 disabled:opacity-40"
              />
            </div>
          </section>

          <section className={PANEL} aria-label="Type of contraction" aria-live="polite">
            <h2 className="text-sm font-semibold text-white">{typeInfo.name}: the prime movers {typeInfo.length}</h2>
            <p className="mt-1 text-sm text-slate-300">{typeInfo.summary}</p>
            <dl className="mt-2 space-y-1.5 text-sm">
              <div><dt className="text-xs uppercase tracking-wider text-slate-400">Working muscles</dt><dd className="text-slate-200">{names(work.working)}</dd></div>
              <div><dt className="text-xs uppercase tracking-wider text-slate-400">What the joint is seen to do</dt><dd className="text-slate-200">{seen ? seen.name : 'Nothing: it is held still'}</dd></div>
              <div><dt className="text-xs uppercase tracking-wider text-slate-400">Everyday example</dt><dd className="text-slate-200">{work.task}</dd></div>
            </dl>
            <p className="mt-2 text-sm text-slate-300">{work.explanation}</p>
          </section>
        </div>

        <div className="min-w-0 space-y-3">
          {ROLE_ORDER.map((r) => (
            <RoleList key={r} role={r} entries={roles.filter((e) => e.role === r)} working={r === 'prime' ? LENGTH_WORD[work.lengthChange] : undefined} />
          ))}
          <section className={PANEL} aria-label="If this movement is weak">
            <h2 className="text-sm font-semibold text-white">If {movement.name.toLowerCase()} is weak</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-300"><LinkedText text={movement.weakness} graph={graph} /></p>
            <p className="mt-2 text-xs text-slate-400">Root levels are the ones commonly taught; textbooks differ by a level, and people vary. Strength in a real person is examined and graded by a clinician (see the strength-testing page below).</p>
          </section>
        </div>
      </div>

      <NerveLookup onPick={setMovementId} />
      <NodeChips ids={READ_MORE} graph={graph} label="Read more" />
    </div>
  );
}

/* ------------------------------------------------------------------ quiz */

function Quiz({ graph, onShow }: { graph: KnowledgeGraph; onShow: (id: MovementId) => void }) {
  // the first round is fixed so the page renders the same on the server and in the browser
  const [seed, setSeed] = useState(1);
  const questions = useMemo<QuizQuestion[]>(() => buildQuiz(seed), [seed]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(string | undefined)[]>([]);
  const [practice, setPractice] = useState<PracticeState>(EMPTY_PRACTICE);

  useEffect(() => {
    try { setPractice(parsePractice(window.localStorage.getItem(STORAGE_KEY))); } catch { /* storage unavailable: practice is simply not kept */ }
  }, []);

  const score = scoreQuiz(questions, answers);
  const done = index >= questions.length;
  const q = done ? null : questions[index];
  const chosen = q ? answers[index] : undefined;

  const choose = (optionId: string) => {
    if (!q || chosen !== undefined) return;
    const next = answers.slice();
    next[index] = optionId;
    setAnswers(next);
    if (index === questions.length - 1) {
      const updated = recordRound(practice, scoreQuiz(questions, next).correct);
      setPractice(updated);
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch { /* storage unavailable */ }
    }
  };
  const restart = () => { setSeed(Date.now() % 2147483647 || 1); setIndex(0); setAnswers([]); };

  return (
    <section className={PANEL} aria-label="Quiz">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Quiz: which muscle, nerve or root?</h2>
        <p className="text-xs text-slate-400">Best round on this device: {practice.best} of {QUIZ_LENGTH} · rounds finished: {practice.rounds}</p>
      </div>
      <p className="mt-1 text-xs text-slate-400">Made-up practice questions built from the table on this page. They do not describe real patients.</p>

      {q && (
        <div className="mt-3">
          <p className="text-xs uppercase tracking-wider text-slate-400">Question {index + 1} of {questions.length} · score {score.correct}</p>
          <p className="mt-1 text-sm font-semibold text-slate-100" id={`q-${q.id}`}>{q.prompt}</p>
          <div role="group" aria-labelledby={`q-${q.id}`} className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {q.options.map((o) => {
              const picked = chosen === o.id;
              const right = chosen !== undefined && isCorrect(q, o.id);
              const tone = chosen === undefined ? 'border-slate-600 bg-slate-900/60 hover:border-slate-400'
                : right ? 'border-emerald-400 bg-emerald-500/10' : picked ? 'border-rose-400 bg-rose-500/10' : 'border-slate-700 bg-slate-900/40 opacity-70';
              return (
                <button
                  key={o.id} type="button" aria-pressed={picked} aria-disabled={chosen !== undefined} onClick={() => choose(o.id)}
                  className={`min-h-[44px] rounded-lg border px-3 py-2 text-left text-sm text-slate-100 ${tone} ${FOCUS}`}
                >
                  {o.label}
                  {right && <span className="ml-2 text-xs text-emerald-200">✓ correct answer</span>}
                  {picked && !right && <span className="ml-2 text-xs text-rose-200">✗ your answer</span>}
                </button>
              );
            })}
          </div>
          <div role="status" aria-live="polite" className="mt-3">
            {chosen !== undefined && (
              <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2 text-sm">
                <p className="font-semibold text-white">{isCorrect(q, chosen) ? 'Correct.' : `Not quite. The answer is: ${q.options.filter((o) => o.id === q.answerId)[0].label}.`}</p>
                <p className="mt-1 leading-relaxed text-slate-300"><LinkedText text={q.explanation} graph={graph} /></p>
              </div>
            )}
          </div>
          {chosen !== undefined && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" active onClick={() => setIndex(index + 1)}>{index === questions.length - 1 ? 'See the result' : 'Next question'}</Button>
              <Button variant="outline" onClick={() => onShow(q.movementId)}>Show this movement</Button>
            </div>
          )}
        </div>
      )}

      {done && (
        <div className="mt-3" role="status" aria-live="polite">
          <p className="text-lg font-semibold text-white">{score.correct} of {score.total} correct</p>
          <p className="mt-1 text-sm text-slate-300">
            {score.correct === score.total ? 'Every one right.' : 'Open any movement you missed in the explorer and read its nerve and root rows again.'}
          </p>
          <ul className="mt-2 space-y-1 text-sm text-slate-300">
            {questions.map((item, i) => (
              <li key={item.id} className="flex flex-wrap items-center gap-2">
                <span className={isCorrect(item, answers[i] ?? '') ? 'text-emerald-200' : 'text-rose-200'}>{isCorrect(item, answers[i] ?? '') ? '✓ right' : '✗ missed'}</span>
                <span>{MOVEMENT_BY_ID[item.movementId].name} ({item.kind})</span>
                <Button variant="outline" onClick={() => onShow(item.movementId)} aria-label={`Show ${MOVEMENT_BY_ID[item.movementId].name} in the explorer`}>Show</Button>
              </li>
            ))}
          </ul>
          <div className="mt-3"><Button variant="outline" active onClick={restart}>New round</Button></div>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ page */

type Mode = 'explore' | 'quiz';
const MODES: { id: Mode; title: string }[] = [{ id: 'explore', title: 'Explore' }, { id: 'quiz', title: 'Quiz' }];

export default function MuscleActionExplorer() {
  const graph = useGraph();
  const [mode, setMode] = useState<Mode>('explore');
  const [movementId, setMovementId] = useState<MovementId>('elbow.flexion');
  const sources = SOURCE_IDS.map((s) => SOURCE_BY_ID[s]).filter(Boolean).map((s) => `${s.title} (${s.year})`).join(' · ');
  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-6xl space-y-3 p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Muscle action explorer</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Choose a joint movement and see which muscles produce it, oppose it and stabilise it, with each muscle's nerve and root levels. Background: [[phys.agonists-and-levers]], [[phys.contraction-types]] and [[proc.manual-muscle-testing]]." graph={graph} />
          </p>
        </header>
        <p role="note" className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">{BANNER}</p>
        <div role="group" aria-label="Mode" className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <Button key={m.id} variant="outline" active={mode === m.id} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.title}</Button>
          ))}
        </div>
        {mode === 'explore' && <Explore graph={graph} movementId={movementId} setMovementId={setMovementId} />}
        {mode === 'quiz' && <Quiz graph={graph} onShow={(id) => { setMovementId(id); setMode('explore'); }} />}
        <footer className="border-t border-slate-800 pt-3 text-xs text-slate-400">
          Education only. {BANNER} The drawings are schematic, not anatomical images, and the tool does not assess a real person&apos;s strength.
          {sources ? ` General source for muscle actions and nerve supply: ${sources}.` : ''} Nerve and root levels are as commonly taught and vary between textbooks.
        </footer>
      </div>
    </div>
  );
}

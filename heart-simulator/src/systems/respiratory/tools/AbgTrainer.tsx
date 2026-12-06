'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import { LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  ABG_CASES, ABG_LIMITS, ABG_REFERENCE, CATEGORY_LABEL, buildAbgQuestions, hco3FromPhAndPaco2, interpretAbg, stepOf,
  type AbgCase, type AbgInput, type AbgInterpretation, type AbgQuestion, type AbgStep,
} from '@/systems/respiratory/lib/abg';

/**
 * Blood-gas trainer: practice cases answered step by step, and a sandbox where every value can be changed and the
 * engine's reading updates live. All interpretation comes from `lib/abg.ts`; this file only shows it.
 * Education only: rules of thumb for learning, not for interpreting a real patient's results.
 */

const STORAGE_KEY = 'cardiosim.resp.abg';
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';
const PANEL = 'rounded-xl border border-slate-700 bg-cardiac-panel p-3 sm:p-4';
const HEADING = 'text-[11px] font-semibold uppercase tracking-wider text-slate-400';

interface Progress { done: string[]; best: number }

function loadProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { done: [], best: 0 };
    const parsed = JSON.parse(raw) as Partial<Progress> | null;
    const known: Record<string, true> = {};
    ABG_CASES.forEach((c) => { known[c.id] = true; });
    const done = parsed && Array.isArray(parsed.done) ? parsed.done.filter((id, i, all) => typeof id === 'string' && known[id] && all.indexOf(id) === i) : [];
    const best = parsed && typeof parsed.best === 'number' && isFinite(parsed.best) && parsed.best > 0 ? Math.floor(parsed.best) : 0;
    return { done, best };
  } catch {
    return { done: [], best: 0 };
  }
}

function saveProgress(p: Progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // private browsing or a full store: progress simply is not kept
  }
}

const fmt = (v: number, digits: number) => v.toFixed(digits);
const interval = (r: { low: number; high: number; unit: string }, digits = 0) => `${fmt(r.low, digits)}–${fmt(r.high, digits)} ${r.unit}`;

// ───────────────────────────── shared pieces ─────────────────────────────

function StepCard({ step, graph }: { step: AbgStep; graph: KnowledgeGraph }) {
  return (
    <div className="mt-2 rounded-lg border border-slate-700 bg-slate-900/50 p-3">
      <p className="text-sm font-semibold text-white">{step.finding}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-300"><LinkedText text={step.explanation} graph={graph} /></p>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{step.rule}</p>
      <NodeChips ids={step.refs} graph={graph} label="Read more" />
    </div>
  );
}

function ResultTable({ values, caption }: { values: AbgInput; caption: string }) {
  const rows: { name: string; value: string; reference: string }[] = [
    { name: 'pH', value: fmt(values.ph, 2), reference: `${fmt(ABG_REFERENCE.ph.low, 2)}–${fmt(ABG_REFERENCE.ph.high, 2)}` },
    { name: 'PaCO2', value: `${fmt(values.paco2, values.paco2 % 1 ? 1 : 0)} mmHg`, reference: interval(ABG_REFERENCE.paco2) },
    { name: 'HCO3 (bicarbonate)', value: `${fmt(values.hco3, values.hco3 % 1 ? 1 : 0)} mEq/L`, reference: interval(ABG_REFERENCE.hco3) },
  ];
  if (values.pao2 !== undefined) rows.push({ name: 'PaO2', value: `${fmt(values.pao2, 0)} mmHg`, reference: `${interval(ABG_REFERENCE.pao2)} (room air, sea level)` });
  if (values.fio2 !== undefined) rows.push({ name: 'FiO2 (inspired oxygen)', value: values.fio2 <= 0.215 ? '0.21 (room air)' : `${fmt(values.fio2, 2)} (${fmt(values.fio2 * 100, 0)} %)`, reference: '0.21 is room air' });
  if (values.na !== undefined) rows.push({ name: 'Sodium', value: `${fmt(values.na, 0)} mEq/L`, reference: interval(ABG_REFERENCE.na) });
  if (values.cl !== undefined) rows.push({ name: 'Chloride', value: `${fmt(values.cl, 0)} mEq/L`, reference: interval(ABG_REFERENCE.cl) });
  if (values.albumin !== undefined) rows.push({ name: 'Albumin', value: `${fmt(values.albumin, 1)} g/dL`, reference: `${fmt(ABG_REFERENCE.albumin.low, 1)}–${fmt(ABG_REFERENCE.albumin.high, 1)} g/dL` });
  if (values.age !== undefined) rows.push({ name: 'Age', value: `${fmt(values.age, 0)} years`, reference: 'used for the expected A–a gradient' });
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="mb-1 text-left text-xs text-slate-400">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-600 text-[11px] uppercase tracking-wider text-slate-400">
            <th scope="col" className="py-1.5 pr-3 font-semibold">Test</th>
            <th scope="col" className="py-1.5 pr-3 font-semibold">Result</th>
            <th scope="col" className="py-1.5 font-semibold">Illustrative reference interval</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-b border-slate-700/60 last:border-0">
              <th scope="row" className="py-1.5 pr-3 font-medium text-slate-200">{r.name}</th>
              <td className="py-1.5 pr-3 font-mono text-white">{r.value}</td>
              <td className="py-1.5 text-slate-400">{r.reference}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ───────────────────────────── practice ─────────────────────────────

function QuestionBlock({ index, question, chosen, interp, graph, onAnswer }: {
  index: number; question: AbgQuestion; chosen: string | undefined; interp: AbgInterpretation; graph: KnowledgeGraph;
  onAnswer: (value: string) => void;
}) {
  const answered = chosen !== undefined;
  const correct = chosen === question.answer;
  const step = stepOf(interp, question.stepId);
  const delta = question.stepId === 'anion-gap' ? stepOf(interp, 'delta-ratio') : undefined;
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold text-white">
        <span className="text-sky-300">Step {index + 1}.</span> {question.prompt}
      </legend>
      <div className="mt-2 grid gap-1.5">
        {question.options.map((o) => {
          const isAnswer = o.value === question.answer;
          const isChosen = o.value === chosen;
          const tone = !answered
            ? 'border-slate-600 bg-slate-800/60 text-slate-200 hover:border-sky-400 hover:text-white'
            : isAnswer
              ? 'border-emerald-400 bg-emerald-500/10 text-white'
              : isChosen
                ? 'border-rose-400 bg-rose-500/10 text-white'
                : 'border-slate-700 bg-transparent text-slate-500';
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={isChosen}
              aria-disabled={answered}
              onClick={() => { if (!answered) onAnswer(o.value); }}
              onKeyDown={(e) => { if (e.key === ' ') e.stopPropagation(); }}
              className={`w-full rounded-lg border px-3 py-2 touch:py-3 touch:min-h-[44px] text-left text-sm leading-snug ${answered ? 'cursor-default' : 'cursor-pointer'} ${tone} ${FOCUS}`}
            >
              {o.label}
              {answered && isAnswer && <span className="ml-2 text-xs font-semibold text-emerald-300">(correct answer)</span>}
              {answered && isChosen && !isAnswer && <span className="ml-2 text-xs font-semibold text-rose-300">(your answer)</span>}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <>
            <p className={`mt-2 text-sm font-semibold ${correct ? 'text-emerald-300' : 'text-rose-300'}`}>
              {correct ? 'Correct.' : 'Not quite. The explanation below shows how the rule gives the answer.'}
            </p>
            {step && <StepCard step={step} graph={graph} />}
            {delta && (
              <details className="mt-2 rounded-lg border border-slate-700 bg-slate-900/30 px-3 py-2">
                <summary className={`cursor-pointer rounded text-sm text-sky-300 ${FOCUS}`}>Optional advanced step: delta ratio</summary>
                <StepCard step={delta} graph={graph} />
              </details>
            )}
          </>
        )}
      </div>
    </fieldset>
  );
}

function Practice({ graph }: { graph: KnowledgeGraph }) {
  const [caseIndex, setCaseIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [session, setSession] = useState({ correct: 0, answered: 0 });
  const [progress, setProgress] = useState<Progress>({ done: [], best: 0 });
  const caseHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { setProgress(loadProgress()); }, []);

  const current: AbgCase = ABG_CASES[caseIndex];
  const interp = useMemo(() => interpretAbg(current.values), [current]);
  const questions = useMemo(() => buildAbgQuestions(interp), [interp]);
  const finished = answers.length >= questions.length;

  const answer = useCallback((value: string) => {
    const q = questions[answers.length];
    if (!q) return;
    const right = value === q.answer;
    const nextAnswers = answers.concat([value]);
    const nextSession = { correct: session.correct + (right ? 1 : 0), answered: session.answered + 1 };
    setAnswers(nextAnswers);
    setSession(nextSession);
    const caseDone = nextAnswers.length >= questions.length;
    if (caseDone || nextSession.correct > progress.best) {
      const done = caseDone && progress.done.indexOf(current.id) < 0 ? progress.done.concat([current.id]) : progress.done;
      const next = { done, best: Math.max(progress.best, nextSession.correct) };
      setProgress(next);
      saveProgress(next);
    }
  }, [answers, questions, session, progress, current]);

  const openCase = useCallback((i: number) => {
    setCaseIndex(i);
    setAnswers([]);
    // move focus (and the scroll position) to the top of the new case
    window.requestAnimationFrame(() => caseHeading.current?.focus());
  }, []);

  const nextIndex = useMemo(() => {
    for (let k = 1; k <= ABG_CASES.length; k++) {
      const i = (caseIndex + k) % ABG_CASES.length;
      if (progress.done.indexOf(ABG_CASES[i].id) < 0) return i;
    }
    return (caseIndex + 1) % ABG_CASES.length;
  }, [caseIndex, progress.done]);

  const caseCorrect = answers.filter((a, i) => questions[i] && a === questions[i].answer).length;

  return (
    <div className="grid gap-4">
      <div className={`${PANEL} flex flex-wrap items-center gap-x-5 gap-y-1 text-sm`} role="status">
        <span><span className="text-slate-400">This session:</span> <span className="font-semibold text-white">{session.correct} of {session.answered}</span> steps correct</span>
        <span><span className="text-slate-400">Cases completed:</span> <span className="font-semibold text-white">{progress.done.length} of {ABG_CASES.length}</span></span>
        <span><span className="text-slate-400">Best session:</span> <span className="font-semibold text-white">{progress.best}</span> steps correct</span>
      </div>

      <div className="grid gap-4 min-[900px]:grid-cols-2 min-[900px]:items-start">
        <section className={PANEL} aria-labelledby="abg-case-title">
          <div className={HEADING}>Case {caseIndex + 1} of {ABG_CASES.length} · synthetic patient</div>
          <h3 id="abg-case-title" ref={caseHeading} tabIndex={-1} className="mt-1 text-lg font-semibold text-white outline-none">{current.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">{current.vignette}</p>
          <div className="mt-3">
            <ResultTable values={current.values} caption="Arterial blood gas and, where given, electrolytes from the same draw" />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Reference intervals are illustrative adult values for teaching. Real intervals belong to each laboratory.
          </p>
        </section>

        <section className={PANEL} aria-label="Questions">
          <div className={HEADING}>Interpret it step by step</div>
          <div className="mt-2 grid gap-5">
            {questions.slice(0, Math.min(questions.length, answers.length + 1)).map((q, i) => (
              <QuestionBlock key={`${current.id}-${q.stepId}`} index={i} question={q} chosen={answers[i]} interp={interp} graph={graph} onAnswer={answer} />
            ))}
          </div>
          {finished && (
            <div className="mt-5 rounded-lg border border-sky-400/50 bg-sky-500/10 p-3" aria-live="polite">
              <div className={HEADING}>Putting it together · {caseCorrect} of {questions.length} steps correct</div>
              <p className="mt-1 text-sm font-semibold text-white">{CATEGORY_LABEL[interp.category]}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">{interp.summary}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-200"><span className="font-semibold text-white">Teaching point: </span><LinkedText text={current.teachingPoint} graph={graph} /></p>
              <NodeChips ids={current.refs} graph={graph} label="Read more" />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" active onClick={() => openCase(nextIndex)}>Next case</Button>
                <Button variant="outline" onClick={() => openCase(caseIndex)}>Try this case again</Button>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className={PANEL} aria-labelledby="abg-case-list">
        <h3 id="abg-case-list" className={HEADING}>All cases</h3>
        <ol className="mt-2 grid gap-1.5 sm:grid-cols-2 min-[900px]:grid-cols-3">
          {ABG_CASES.map((c, i) => {
            const done = progress.done.indexOf(c.id) >= 0;
            const active = i === caseIndex;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  aria-current={active ? 'true' : undefined}
                  onClick={() => openCase(i)}
                  onKeyDown={(e) => { if (e.key === ' ') e.stopPropagation(); }}
                  className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 touch:min-h-[44px] text-left text-sm ${active ? 'border-sky-400 bg-sky-500/10 text-white' : 'border-slate-700 bg-slate-800/40 text-slate-300 hover:border-slate-500 hover:text-white'} ${FOCUS}`}
                >
                  <span className="w-6 shrink-0 font-mono text-xs text-slate-400">{i + 1}</span>
                  <span className="min-w-0 flex-1">{c.title}</span>
                  <span className={`shrink-0 text-[11px] font-semibold ${done ? 'text-emerald-300' : 'text-slate-500'}`}>{done ? 'Done' : 'To do'}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

// ───────────────────────────── sandbox ─────────────────────────────

function NumberField({ label, unit, value, min, max, step, digits, reference, onChange, disabled }: {
  label: string; unit: string; value: number; min: number; max: number; step: number; digits: number; reference?: string;
  onChange: (v: number) => void; disabled?: boolean;
}) {
  const id = useId();
  const [text, setText] = useState(fmt(value, digits));
  const editing = useRef(false);
  // keep the box in step with the slider, but never rewrite what is being typed
  useEffect(() => { if (!editing.current) setText(fmt(value, digits)); }, [value, digits]);
  return (
    <div className={disabled ? 'opacity-50' : ''}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={`${id}-n`} className="text-sm font-medium text-slate-200">{label} <span className="font-normal text-slate-400">({unit})</span></label>
        {reference && <span className="text-[11px] text-slate-400">{reference}</span>}
      </div>
      <div className="mt-1 flex items-center gap-2">
        <input
          type="range" min={min} max={max} step={step} value={value} disabled={disabled}
          aria-label={`${label} slider, ${unit}`}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`h-8 min-w-0 flex-1 cursor-pointer accent-sky-400 touch:h-11 ${FOCUS}`}
        />
        <input
          id={`${id}-n`} type="number" inputMode="decimal" min={min} max={max} step={step} value={text} disabled={disabled}
          onFocus={() => { editing.current = true; }}
          onChange={(e) => {
            setText(e.target.value);
            const v = Number(e.target.value);
            if (e.target.value !== '' && isFinite(v) && v >= min && v <= max) onChange(v);
          }}
          onBlur={() => {
            editing.current = false;
            const v = Number(text);
            const clamped = text !== '' && isFinite(v) ? Math.min(max, Math.max(min, v)) : value;
            onChange(clamped);
            setText(fmt(clamped, digits));
          }}
          className={`w-20 rounded-md border border-slate-600 bg-slate-900 px-2 py-1.5 touch:min-h-[44px] text-right font-mono text-sm text-white ${FOCUS}`}
        />
      </div>
    </div>
  );
}

const MAP = { w: 340, h: 250, left: 40, right: 12, top: 16, bottom: 34, phMin: 6.9, phMax: 7.8, bicMin: 0, bicMax: 50 };
const ISOBARS = [20, 40, 60, 80];

/** A Davenport-style acid–base map: pH across, bicarbonate up, and curved lines of equal PaCO2 */
function AcidBaseMap({ ph, hco3, paco2 }: { ph: number; hco3: number; paco2: number }) {
  const id = useId();
  const plotW = MAP.w - MAP.left - MAP.right;
  const plotH = MAP.h - MAP.top - MAP.bottom;
  const x = (p: number) => MAP.left + ((p - MAP.phMin) / (MAP.phMax - MAP.phMin)) * plotW;
  const y = (b: number) => MAP.top + (1 - (b - MAP.bicMin) / (MAP.bicMax - MAP.bicMin)) * plotH;

  const curves = useMemo(() => ISOBARS.map((co2) => {
    let d = '';
    let labelPh = MAP.phMax;
    for (let k = 0; k <= 90; k++) {
      const p = MAP.phMin + (k * (MAP.phMax - MAP.phMin)) / 90;
      const b = hco3FromPhAndPaco2(p, co2);
      if (b > MAP.bicMax) { labelPh = p; break; }
      d += `${d ? 'L' : 'M'}${x(p).toFixed(1)} ${y(b).toFixed(1)} `;
    }
    const labelBic = Math.min(MAP.bicMax, hco3FromPhAndPaco2(labelPh, co2));
    return { co2, d, lx: Math.min(x(labelPh), MAP.w - MAP.right - 4), ly: Math.max(y(labelBic), MAP.top) };
    // x and y depend only on constants
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);

  const offChart = ph < MAP.phMin || ph > MAP.phMax || hco3 > MAP.bicMax;
  const px = x(Math.min(MAP.phMax, Math.max(MAP.phMin, ph)));
  const py = y(Math.min(MAP.bicMax, Math.max(MAP.bicMin, hco3)));
  const R = ABG_REFERENCE;
  const side = ph < R.ph.low ? 'to the acid side (left) of the normal region' : ph > R.ph.high ? 'to the alkaline side (right) of the normal region' : 'within the normal pH band';
  const height = hco3 < R.hco3.low ? 'below the normal bicarbonate band' : hco3 > R.hco3.high ? 'above the normal bicarbonate band' : 'within the normal bicarbonate band';
  const description = `Acid–base map with pH from ${MAP.phMin} to ${MAP.phMax} across and bicarbonate from ${MAP.bicMin} to ${MAP.bicMax} mEq/L up. Curved lines mark PaCO2 of 20, 40, 60 and 80 mmHg; a shaded box marks the normal region (pH ${R.ph.low}–${R.ph.high}, bicarbonate ${R.hco3.low}–${R.hco3.high} mEq/L). The current point is at pH ${fmt(ph, 2)} and bicarbonate ${fmt(hco3, 1)} mEq/L, ${side} and ${height}; the entered PaCO2 is ${fmt(paco2, 0)} mmHg${offChart ? '. The point lies beyond the edge of the chart and is drawn at the edge' : ''}.`;
  const phTicks = [7.0, 7.2, 7.4, 7.6, 7.8];
  const bicTicks = [0, 10, 20, 30, 40, 50];

  return (
    <figure>
      <svg viewBox={`0 0 ${MAP.w} ${MAP.h}`} role="img" aria-labelledby={`${id}-t ${id}-d`} className="h-auto w-full max-w-[520px]">
        <title id={`${id}-t`}>Acid–base map</title>
        <desc id={`${id}-d`}>{description}</desc>
        <rect x={MAP.left} y={MAP.top} width={plotW} height={plotH} fill="#0f172a" stroke="#475569" strokeWidth={1} />
        {phTicks.map((t) => (
          <g key={`p${t}`}>
            <line x1={x(t)} x2={x(t)} y1={MAP.top} y2={MAP.top + plotH} stroke="#334155" strokeWidth={0.6} />
            <text x={x(t)} y={MAP.top + plotH + 12} textAnchor="middle" fontSize={9} fill="#94a3b8">{t.toFixed(1)}</text>
          </g>
        ))}
        {bicTicks.map((t) => (
          <g key={`b${t}`}>
            <line x1={MAP.left} x2={MAP.left + plotW} y1={y(t)} y2={y(t)} stroke="#334155" strokeWidth={0.6} />
            <text x={MAP.left - 5} y={y(t) + 3} textAnchor="end" fontSize={9} fill="#94a3b8">{t}</text>
          </g>
        ))}
        <rect
          x={x(R.ph.low)} y={y(R.hco3.high)} width={x(R.ph.high) - x(R.ph.low)} height={y(R.hco3.low) - y(R.hco3.high)}
          fill="#34d399" fillOpacity={0.28} stroke="#6ee7b7" strokeWidth={1}
        />
        {curves.map((c) => (
          <g key={c.co2}>
            <path d={c.d} fill="none" stroke={c.co2 === 40 ? '#e2e8f0' : '#94a3b8'} strokeWidth={c.co2 === 40 ? 1.4 : 1} strokeDasharray={c.co2 === 40 ? undefined : '4 3'} />
            <text x={c.lx - 3} y={c.ly + 10} textAnchor="end" fontSize={9} fontWeight={600} fill="#e2e8f0">{c.co2}</text>
          </g>
        ))}
        <circle cx={px} cy={py} r={6} fill="#38bdf8" stroke="#ffffff" strokeWidth={2} />
        <text x={MAP.left + plotW / 2} y={MAP.h - 6} textAnchor="middle" fontSize={10} fill="#cbd5e1">pH</text>
        <text x={11} y={MAP.top + plotH / 2} textAnchor="middle" fontSize={10} fill="#cbd5e1" transform={`rotate(-90 11 ${MAP.top + plotH / 2})`}>HCO3 (mEq/L)</text>
      </svg>
      <figcaption className="mt-1 text-xs leading-relaxed text-slate-400">
        Dot: the current gas{offChart ? ' (beyond the chart, drawn at the edge)' : ''}. Green box: normal region. Curves: PaCO2 of 20, 40, 60 and 80 mmHg
        (the solid line is 40), calculated from the Henderson–Hasselbalch relation. The point is {side} and {height}.
      </figcaption>
    </figure>
  );
}

interface SandboxValues { ph: number; paco2: number; hco3: number; pao2: number; fio2Percent: number; na: number; cl: number; albumin: number; age: number }
const SANDBOX_START: SandboxValues = { ph: 7.4, paco2: 40, hco3: 24, pao2: 95, fio2Percent: 21, na: 140, cl: 104, albumin: 4, age: 40 };

function Sandbox({ graph }: { graph: KnowledgeGraph }) {
  const [v, setV] = useState<SandboxValues>(SANDBOX_START);
  const [withOxygen, setWithOxygen] = useState(true);
  const [withGap, setWithGap] = useState(true);
  const set = useCallback((key: keyof SandboxValues) => (value: number) => setV((old) => ({ ...old, [key]: value })), []);

  const interp = useMemo(() => {
    const input: AbgInput = { ph: v.ph, paco2: v.paco2, hco3: v.hco3 };
    if (withOxygen) { input.pao2 = v.pao2; input.fio2 = v.fio2Percent / 100; input.age = v.age; }
    if (withGap) { input.na = v.na; input.cl = v.cl; input.albumin = v.albumin; }
    return interpretAbg(input);
  }, [v, withOxygen, withGap]);

  const L = ABG_LIMITS;
  const R = ABG_REFERENCE;
  const check = `h-5 w-5 shrink-0 accent-sky-400 ${FOCUS}`;

  return (
    <div className="grid gap-4 min-[900px]:grid-cols-2 min-[900px]:items-start">
      <section className={PANEL} aria-labelledby="abg-sandbox-inputs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="abg-sandbox-inputs" className={HEADING}>Values</h3>
          <Button variant="outline" onClick={() => setV(SANDBOX_START)}>Reset to normal</Button>
        </div>
        <div className="mt-3 grid gap-3">
          <NumberField label="pH" unit="pH units" value={v.ph} min={L.ph.min} max={L.ph.max} step={L.ph.step} digits={2} reference={`${fmt(R.ph.low, 2)}–${fmt(R.ph.high, 2)}`} onChange={set('ph')} />
          <NumberField label="PaCO2" unit="mmHg" value={v.paco2} min={L.paco2.min} max={L.paco2.max} step={L.paco2.step} digits={0} reference={interval(R.paco2)} onChange={set('paco2')} />
          <NumberField label="HCO3" unit="mEq/L" value={v.hco3} min={L.hco3.min} max={L.hco3.max} step={L.hco3.step} digits={1} reference={interval(R.hco3)} onChange={set('hco3')} />
          <p className="text-xs leading-relaxed text-slate-400">
            The three values are set independently, so they can disagree: the first step reports when they do not fit together.
          </p>

          <label className="mt-1 flex cursor-pointer items-center gap-2 text-sm font-semibold text-white touch:min-h-[44px]">
            <input type="checkbox" className={check} checked={withOxygen} onChange={(e) => setWithOxygen(e.target.checked)} />
            Include oxygenation
          </label>
          <NumberField label="PaO2" unit="mmHg" value={v.pao2} min={L.pao2.min} max={L.pao2.max} step={L.pao2.step} digits={0} reference={`${interval(R.pao2)} on room air`} onChange={set('pao2')} disabled={!withOxygen} />
          <NumberField label="FiO2" unit="percent" value={v.fio2Percent} min={21} max={100} step={1} digits={0} reference="21 is room air" onChange={set('fio2Percent')} disabled={!withOxygen} />
          <NumberField label="Age" unit="years" value={v.age} min={L.age.min} max={L.age.max} step={L.age.step} digits={0} reference="adults only" onChange={set('age')} disabled={!withOxygen} />

          <label className="mt-1 flex cursor-pointer items-center gap-2 text-sm font-semibold text-white touch:min-h-[44px]">
            <input type="checkbox" className={check} checked={withGap} onChange={(e) => setWithGap(e.target.checked)} />
            Include anion gap
          </label>
          <NumberField label="Sodium" unit="mEq/L" value={v.na} min={L.na.min} max={L.na.max} step={L.na.step} digits={0} reference={interval(R.na)} onChange={set('na')} disabled={!withGap} />
          <NumberField label="Chloride" unit="mEq/L" value={v.cl} min={L.cl.min} max={L.cl.max} step={L.cl.step} digits={0} reference={interval(R.cl)} onChange={set('cl')} disabled={!withGap} />
          <NumberField label="Albumin" unit="g/dL" value={v.albumin} min={L.albumin.min} max={L.albumin.max} step={L.albumin.step} digits={1} reference={`${fmt(R.albumin.low, 1)}–${fmt(R.albumin.high, 1)} g/dL`} onChange={set('albumin')} disabled={!withGap} />
        </div>
      </section>

      <div className="grid gap-4">
        <section className={PANEL} aria-labelledby="abg-sandbox-map">
          <h3 id="abg-sandbox-map" className={HEADING}>Acid–base map</h3>
          <div className="mt-2"><AcidBaseMap ph={v.ph} hco3={v.hco3} paco2={v.paco2} /></div>
        </section>

        <section className={PANEL} aria-labelledby="abg-sandbox-reading">
          <h3 id="abg-sandbox-reading" className={HEADING}>Step-by-step reading</h3>
          <div className="mt-2 rounded-lg border border-sky-400/50 bg-sky-500/10 p-3" role="status">
            <p className="text-sm font-semibold text-white">{CATEGORY_LABEL[interp.category]}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">{interp.summary}</p>
          </div>
          <ol className="mt-3 grid gap-3">
            {interp.steps.map((s, i) => (
              <li key={s.id}>
                <h4 className="text-sm font-semibold text-sky-300">{i + 1}. {s.title}</h4>
                <StepCard step={s} graph={graph} />
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

// ───────────────────────────── shell ─────────────────────────────

type Mode = 'practice' | 'sandbox';
const MODES: { id: Mode; label: string }[] = [{ id: 'practice', label: 'Practice' }, { id: 'sandbox', label: 'Sandbox' }];

export default function AbgTrainer() {
  const graph = useGraph();
  const [mode, setMode] = useState<Mode>('practice');
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onTabKey = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    let to = -1;
    if (e.key === 'ArrowRight') to = (i + 1) % MODES.length;
    else if (e.key === 'ArrowLeft') to = (i + MODES.length - 1) % MODES.length;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = MODES.length - 1;
    if (to < 0) return;
    e.preventDefault();
    e.stopPropagation();
    setMode(MODES[to].id);
    tabs.current[to]?.focus();
  };

  return (
    <div className="h-full overflow-y-auto bg-cardiac-dark text-slate-300">
      <div className="mx-auto max-w-6xl px-3 py-4 sm:px-5">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-white">Blood-gas trainer</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
              Read an arterial blood gas the same way every time: check the numbers fit, name the pH, find the primary disorder,
              test the compensation, then the anion gap and the oxygenation.
            </p>
          </div>
          <div role="tablist" aria-label="Trainer mode" className="flex gap-1 rounded-lg border border-slate-700 bg-cardiac-panel p-1">
            {MODES.map((m, i) => (
              <button
                key={m.id}
                ref={(el) => { tabs.current[i] = el; }}
                type="button"
                role="tab"
                id={`abg-tab-${m.id}`}
                aria-selected={mode === m.id}
                aria-controls={`abg-panel-${m.id}`}
                tabIndex={mode === m.id ? 0 : -1}
                onClick={() => setMode(m.id)}
                onKeyDown={(e) => { if (e.key === ' ') e.stopPropagation(); onTabKey(e, i); }}
                className={`rounded-md px-4 py-2 touch:min-h-[44px] text-sm font-semibold ${mode === m.id ? 'bg-sky-500/20 text-white' : 'text-slate-400 hover:text-white'} ${FOCUS}`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </header>

        {/* both panels stay mounted so the practice session and the sandbox values survive a change of tab */}
        <div id="abg-panel-practice" role="tabpanel" aria-labelledby="abg-tab-practice" hidden={mode !== 'practice'} className="mt-4">
          <Practice graph={graph} />
        </div>
        <div id="abg-panel-sandbox" role="tabpanel" aria-labelledby="abg-tab-sandbox" hidden={mode !== 'sandbox'} className="mt-4">
          <Sandbox graph={graph} />
        </div>

        <footer className="mt-6 border-t border-slate-700 pt-3 text-xs leading-relaxed text-slate-400">
          <p>Education only: rules of thumb for learning, not for interpreting a real patient&apos;s results.</p>
          <p className="mt-1">
            All patients are synthetic. The rules assume an adult at sea level with a single, steady disorder, and the reference
            intervals are illustrative; each laboratory sets its own.
          </p>
        </footer>
      </div>
    </div>
  );
}

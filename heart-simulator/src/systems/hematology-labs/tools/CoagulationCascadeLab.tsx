'use client';

import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips, NodeLink } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  EFFECT_LABEL, EFFECT_MARK, GROUPS, GROUP_LABEL, INTERVENTION_BY_ID, MODEL_LIMITS, PATHWAYS, QUIZ_ITEMS, RELATED_PAGES, SOURCES, STEPS,
  TESTS, TEST_IDS,
  affectedPathways, describeDiagram, directionArrow, directionLabel, gradeQuiz, interventionsInGroup, patternText, quizOptions, resultsFor, stepStatus,
  type Direction, type InterventionId, type PathwayId, type Pattern, type StepEffect, type StepId,
} from '../lib/coagulationCascade';

const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3 sm:p-4';
const HEADING = 'text-[11px] font-semibold uppercase tracking-wider text-slate-400';

// Box outlines by pathway. Color is a second cue only: every group has a written heading in the drawing.
const PATHWAY_COLOR: Record<PathwayId, string> = {
  primary: '#f59e0b', intrinsic: '#38bdf8', extrinsic: '#a78bfa', common: '#34d399', anticoagulant: '#94a3b8', fibrinolysis: '#f472b6',
};
const C_AFFECTED = '#fb7185';
const C_INCREASED = '#fbbf24';
const C_LINE = '#94a3b8';

type Status = StepEffect | 'normal';

/** Where each step is drawn (viewBox units). Helpers (cofactors) are the narrow boxes to the left of the step they assist. */
const BOX: Record<StepId, { x: number; y: number; w: number }> = {
  vwf: { x: 8, y: 24, w: 92 },
  'platelet-plug': { x: 8, y: 66, w: 92 },
  fxii: { x: 116, y: 24, w: 108 },
  fxi: { x: 116, y: 66, w: 108 },
  fix: { x: 116, y: 108, w: 108 },
  fviii: { x: 62, y: 108, w: 46 },
  'tf-fvii': { x: 240, y: 66, w: 92 },
  fx: { x: 116, y: 160, w: 108 },
  fv: { x: 62, y: 160, w: 46 },
  thrombin: { x: 116, y: 212, w: 108 },
  fibrinogen: { x: 116, y: 264, w: 108 },
  fxiii: { x: 62, y: 316, w: 46 },
  antithrombin: { x: 240, y: 204, w: 92 },
  'protein-c-s': { x: 240, y: 246, w: 92 },
  plasmin: { x: 240, y: 368, w: 92 },
};
const BOX_H = 28;

/** Arrows: `from` is the step whose loss dims the arrow. */
const ARROWS: Array<{ d: string; from?: StepId; dashed?: boolean; head?: boolean }> = [
  { d: 'M54 52V64', from: 'vwf' },
  { d: 'M16 94V366', from: 'platelet-plug' },
  { d: 'M170 52V64', from: 'fxii' },
  { d: 'M170 94V106', from: 'fxi' },
  { d: 'M170 136V158', from: 'fix' },
  { d: 'M108 122H114', from: 'fviii' },
  { d: 'M286 94V168H226', from: 'tf-fvii' },
  { d: 'M170 188V210', from: 'fx' },
  { d: 'M108 174H114', from: 'fv' },
  { d: 'M170 240V262', from: 'thrombin' },
  { d: 'M170 292V314', from: 'fibrinogen' },
  { d: 'M108 330H114', from: 'fxiii' },
  { d: 'M170 344V366' },
  { d: 'M170 396V418' },
  // brakes and breakdown: dashed, ending in a bar rather than an arrowhead (the brake on factor Xa enters below the tissue factor arrow so the two cannot be confused)
  { d: 'M240 210H234V181H229', from: 'antithrombin', dashed: true, head: false },
  { d: 'M240 222H228', from: 'antithrombin', dashed: true, head: false },
  { d: 'M240 382H228', from: 'plasmin', dashed: true, head: false },
];

function Diagram({ selected }: { selected: InterventionId | null }) {
  const status = stepStatus(selected);
  const label = (x: number, y: number, text: string, anchor: 'start' | 'middle' = 'middle') => (
    <text x={x} y={y} fontSize={9} fill="#94a3b8" textAnchor={anchor}>{text}</text>
  );
  const staticBox = (x: number, y: number, w: number, text: string) => (
    <g>
      <rect x={x} y={y} width={w} height={BOX_H} rx={5} fill="#1e293b" stroke="#cbd5e1" strokeWidth={1} />
      <text x={x + w / 2} y={y + 18} fontSize={10.5} fill="#f1f5f9" textAnchor="middle">{text}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 340 456" className="mx-auto h-auto w-full max-w-md" role="img" aria-label={describeDiagram(selected)}>
      <defs>
        <marker id="coag-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0L8 4L0 8z" fill={C_LINE} />
        </marker>
      </defs>
      {label(54, 16, 'Primary hemostasis')}
      {label(170, 16, 'Intrinsic: read by aPTT')}
      {label(286, 58, 'Extrinsic: read by PT')}
      {label(24, 232, 'Common', 'start')}
      {label(24, 244, 'pathway:', 'start')}
      {label(24, 256, 'PT and aPTT', 'start')}
      {label(289, 196, 'Natural anticoagulants')}
      {label(286, 288, 'C + S switch off Va, VIIIa')}
      {label(286, 360, 'Fibrinolysis')}
      {label(286, 410, 'breaks down fibrin')}

      {ARROWS.map((a) => {
        const s: Status = a.from ? status[a.from] : 'normal';
        const weak = s === 'reduced' || s === 'blocked' || s === 'consumed';
        return (
          <path
            key={a.d} d={a.d} fill="none" stroke={C_LINE} strokeWidth={s === 'increased' ? 2.5 : 1.5} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={a.dashed ? '4 3' : undefined} opacity={weak ? 0.25 : 1} markerEnd={a.head === false ? undefined : 'url(#coag-arrow)'}
          />
        );
      })}
      {/* bars at the end of the brake lines */}
      <path d="M228 176.5V185.5M228 217V227M228 377V387" fill="none" stroke={C_LINE} strokeWidth={2} strokeLinecap="round" />

      {STEPS.map((step) => {
        const b = BOX[step.id];
        const s = status[step.id];
        const weak = s === 'reduced' || s === 'blocked' || s === 'consumed';
        const stroke = weak ? C_AFFECTED : s === 'increased' ? C_INCREASED : PATHWAY_COLOR[step.pathway];
        return (
          <g key={step.id}>
            <rect
              x={b.x} y={b.y} width={b.w} height={BOX_H} rx={5} fill="#0f172a" fillOpacity={weak ? 0.4 : 1}
              stroke={stroke} strokeWidth={s === 'normal' ? 1.5 : 2.5} strokeDasharray={weak ? '5 3' : undefined} strokeOpacity={weak ? 0.8 : 1}
            />
            <text x={b.x + b.w / 2} y={b.y + 18} fontSize={10.5} fill={weak ? '#fda4af' : s === 'increased' ? '#fde68a' : '#f1f5f9'} textAnchor="middle" fontWeight={s === 'normal' ? 400 : 700}>
              {step.label}{s === 'normal' ? '' : ` ${EFFECT_MARK[s]}`}
            </text>
          </g>
        );
      })}
      {staticBox(116, 316, 108, 'Fibrin')}
      {staticBox(8, 368, 216, 'Stable clot (platelets + fibrin)')}
      {staticBox(116, 420, 108, 'D-dimer fragments')}
    </svg>
  );
}

const DIRECTION_CLASS: Record<Direction, string> = {
  normal: 'border-slate-500 bg-slate-800 text-slate-200',
  up: 'border-amber-400 bg-amber-500/15 text-amber-100',
  down: 'border-sky-400 bg-sky-500/15 text-sky-100',
  'up-or-normal': 'border-dashed border-amber-400/80 bg-slate-800 text-amber-100',
  'down-or-normal': 'border-dashed border-sky-400/80 bg-slate-800 text-sky-100',
};

function PatternTable({ pattern, notes, caption }: { pattern: Pattern; notes?: Partial<Record<string, string>>; caption: string }) {
  const graph = useGraph();
  return (
    <table className="w-full border-collapse text-left text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="text-xs text-slate-400">
          <th scope="col" className="py-1 pr-2 font-medium">Test</th>
          <th scope="col" className="py-1 font-medium">Expected direction</th>
        </tr>
      </thead>
      <tbody>
        {TEST_IDS.map((t) => (
          <tr key={t} className="border-t border-slate-700 align-top">
            <th scope="row" className="w-[38%] py-2 pr-2 font-medium text-slate-100">
              <NodeLink id={TESTS[t].linkId} graph={graph}>{TESTS[t].label}</NodeLink>
            </th>
            <td className="py-2">
              <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 ${DIRECTION_CLASS[pattern[t]]}`}>
                <span aria-hidden className="tabular-nums">{directionArrow(pattern[t])}</span>
                <span>{directionLabel(t, pattern[t])}</span>
              </span>
              {notes && notes[t] && <p className="mt-1 text-xs leading-snug text-slate-400">{notes[t]}</p>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Explore() {
  const graph = useGraph();
  const [selected, setSelected] = useState<InterventionId | null>(null);
  const item = selected ? INTERVENTION_BY_ID[selected] : null;
  const pattern = resultsFor(selected);
  const status = stepStatus(selected);
  const changed = STEPS.filter((s) => status[s.id] !== 'normal');
  const pathways = affectedPathways(selected);

  return (
    <div className="space-y-4">
      <section className={PANEL} aria-label="Choose what to change">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-white">Change one thing</h2>
          <Button variant="outline" disabled={!selected} onClick={() => setSelected(null)}>Reset to normal</Button>
        </div>
        <div className="mt-2 space-y-3">
          {GROUPS.map((g) => (
            <fieldset key={g}>
              <legend className={HEADING}>{GROUP_LABEL[g]}</legend>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {interventionsInGroup(g).map((i) => (
                  <Button
                    key={i.id} variant="outline" active={selected === i.id} aria-pressed={selected === i.id} title={i.label}
                    onClick={() => setSelected(selected === i.id ? null : i.id)} className="!whitespace-normal text-left"
                  >
                    {i.short}
                  </Button>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className={PANEL} aria-label="Diagram of hemostasis">
          <h2 className="text-sm font-semibold text-white">{item ? item.label : 'Normal hemostasis'}</h2>
          <div className="mt-2"><Diagram selected={selected} /></div>
          <p className="mt-2 text-[11px] leading-snug text-slate-400">
            Marks on a step: {EFFECT_MARK.reduced} reduced or missing, {EFFECT_MARK.blocked} blocked by a drug, {EFFECT_MARK.consumed} used up, {EFFECT_MARK.increased} more active.
            Affected steps are also faded with a broken outline. Dashed lines ending in a bar are brakes.
          </p>
          <div aria-live="polite">
            <h3 className={`mt-3 ${HEADING}`}>What changed</h3>
            {changed.length === 0 ? (
              <p className="mt-1 text-sm text-slate-300">Nothing: every step is working. Choose something above to switch it off.</p>
            ) : (
              <>
                <p className="mt-1 text-sm text-slate-300">Affected: {pathways.map((p) => PATHWAYS[p].label.toLowerCase()).join(', ')}.</p>
                <ul className="mt-1 space-y-1 text-sm text-slate-200">
                  {changed.map((s) => (
                    <li key={s.id}>
                      <span className="font-semibold text-white">{EFFECT_MARK[status[s.id] as StepEffect]} {s.name}:</span>{' '}
                      {EFFECT_LABEL[status[s.id] as StepEffect]}. <span className="text-slate-400">{s.role}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        <section className={PANEL} aria-label="Expected test results">
          <h2 className="text-sm font-semibold text-white">Expected test results</h2>
          <p className="sr-only" aria-live="polite">{item ? item.label : 'Normal'}. {patternText(pattern)}.</p>
          <div className="mt-1">
            <PatternTable pattern={pattern} notes={item?.testNotes} caption={`Expected direction of five tests: ${item ? item.label : 'normal hemostasis'}`} />
          </div>
          <p className="mt-1 text-[11px] leading-snug text-slate-400">Directions only. A broken outline means the result depends on severity, drug level or the laboratory reagent.</p>
          {item ? (
            <div className="mt-3 space-y-3 text-sm leading-relaxed">
              <div>
                <h3 className={HEADING}>Why</h3>
                <p className="mt-1 text-slate-200"><LinkedText text={item.explanation} graph={graph} /></p>
              </div>
              <div className="rounded-lg border border-slate-600 bg-slate-900/60 p-2.5">
                <h3 className={HEADING}>What these tests do not show</h3>
                <p className="mt-1 text-slate-200"><LinkedText text={item.notDetected} graph={graph} /></p>
              </div>
              <NodeChips ids={item.related} graph={graph} label="Read next" />
            </div>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              With nothing changed all five tests are normal. Start with factor VII, then factor VIII, then factor X, and watch which clotting time moves:
              that is the whole logic of the PT and the aPTT. Then try factor XIII and an antiplatelet drug to see what the tests miss.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function Quiz() {
  const graph = useGraph();
  const [round, setRound] = useState(1);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, InterventionId>>({});
  const q = QUIZ_ITEMS[index];
  const options = useMemo(() => quizOptions(q, round * 1000 + index), [q, round, index]);
  const chosen = answers[q.id];
  const answered = chosen !== undefined;
  const grade = answered ? gradeQuiz(q, chosen) : null;
  const answer = INTERVENTION_BY_ID[q.answer];
  const done = Object.keys(answers).length;
  const score = QUIZ_ITEMS.filter((x) => answers[x.id] === x.answer).length;

  return (
    <section className={PANEL} aria-label="Quiz: name the likely cause">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-white">Pattern {index + 1} of {QUIZ_ITEMS.length}</h2>
        <span className="text-sm text-slate-300" aria-live="polite">{score} right of {done} answered</span>
      </div>
      <p className="mt-2 leading-relaxed text-slate-200">{q.stem}</p>
      <div className="mt-2 max-w-md">
        <PatternTable pattern={answer.results} caption="Result pattern for this question" />
      </div>
      <p className="mt-3 text-sm text-slate-300" id={`coag-quiz-${q.id}`}>Which cause fits best?</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2" role="group" aria-labelledby={`coag-quiz-${q.id}`}>
        {options.map((id) => {
          const picked = chosen === id;
          const reveal = answered && id === q.answer;
          return (
            <Button
              key={id} variant="outline" aria-pressed={picked} disabled={answered && !picked && !reveal}
              onClick={() => { if (!answered) setAnswers((a) => ({ ...a, [q.id]: id })); }}
              className={`!justify-start !whitespace-normal text-left ${reveal ? '!border-emerald-400 !text-emerald-200' : picked ? '!border-rose-400 !text-rose-200' : ''}`}
            >
              {answered && (reveal ? '✓ ' : picked ? '✗ ' : '')}{INTERVENTION_BY_ID[id].label}
            </Button>
          );
        })}
      </div>
      <div aria-live="polite">
        {grade && (
          <div className="mt-3 space-y-2 rounded-lg border border-slate-600 bg-slate-900/60 p-3 text-sm leading-relaxed">
            <p className="font-semibold text-white">{grade.correct ? 'Yes.' : `Not the best fit. The likely cause: ${answer.label}.`}</p>
            <p className="text-slate-200">{q.reasoning}</p>
            {!grade.correct && (
              <p className="text-slate-300">
                <span className="text-slate-100">{INTERVENTION_BY_ID[chosen].label} would give: </span>
                {patternText(INTERVENTION_BY_ID[chosen].results)}.
              </p>
            )}
            <p className="text-slate-300"><LinkedText text={answer.explanation} graph={graph} /></p>
            {grade.alsoFits.length > 0 && (
              <p className="text-slate-300">
                <span className="text-slate-100">The same results could also come from: </span>
                {grade.alsoFits.map((id) => INTERVENTION_BY_ID[id].short).join(', ')}. The pattern narrows the list; the history and the medicines choose.
              </p>
            )}
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>Previous</Button>
        <Button variant="outline" disabled={index === QUIZ_ITEMS.length - 1} onClick={() => setIndex((i) => Math.min(QUIZ_ITEMS.length - 1, i + 1))}>Next pattern</Button>
        {done > 0 && <Button onClick={() => { setAnswers({}); setIndex(0); setRound((r) => r + 1); }}>Start again</Button>}
      </div>
      <p className="mt-2 text-[11px] leading-snug text-slate-400">Synthetic settings written for teaching. Nothing is saved.</p>
    </section>
  );
}

export default function CoagulationCascadeLab() {
  const graph = useGraph();
  const [mode, setMode] = useState<'explore' | 'quiz'>('explore');
  return (
    <div className="space-y-4 text-slate-200">
      <p className="max-w-3xl text-sm text-slate-300">
        <LinkedText text="Switch off one part of clotting and see which steps fade and which of five routine tests should move. Background: [[phys.primary-hemostasis]], [[phys.coagulation-cascade]] and [[find.prolonged-clotting-times]]." graph={graph} />
      </p>
      <p role="note" className="rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-sm text-amber-100">{BANNER}</p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Mode">
        <Button variant="outline" active={mode === 'explore'} aria-pressed={mode === 'explore'} onClick={() => setMode('explore')}>Explore the cascade</Button>
        <Button variant="outline" active={mode === 'quiz'} aria-pressed={mode === 'quiz'} onClick={() => setMode('quiz')}>Quiz: name the cause</Button>
      </div>

      {mode === 'explore' ? <Explore /> : <Quiz />}

      <section className={PANEL} aria-label="What each test reads">
        <h2 className="text-sm font-semibold text-white">What each test reads, and what it cannot see</h2>
        <dl className="mt-2 grid gap-2 text-sm md:grid-cols-2">
          {TEST_IDS.map((t) => (
            <div key={t} className="rounded-lg border border-slate-600 bg-slate-900/60 p-2.5">
              <dt className="font-semibold text-white">{TESTS[t].label}</dt>
              <dd className="mt-0.5 leading-relaxed text-slate-200"><LinkedText text={TESTS[t].measures} graph={graph} /></dd>
              <dd className="mt-1 leading-relaxed text-slate-400"><span className="text-slate-300">Does not see: </span><LinkedText text={TESTS[t].blindTo} graph={graph} /></dd>
            </div>
          ))}
        </dl>
        <h3 className={`mt-3 ${HEADING}`}>The parts of the diagram</h3>
        <dl className="mt-1 space-y-1.5 text-sm">
          {(Object.keys(PATHWAYS) as PathwayId[]).map((p) => (
            <div key={p}>
              <dt className="inline font-semibold text-white">
                <span aria-hidden className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm border-2" style={{ borderColor: PATHWAY_COLOR[p] }} />
                {PATHWAYS[p].label} <span className="font-normal text-slate-400">(read by: {PATHWAYS[p].readBy})</span>.{' '}
              </dt>
              <dd className="inline leading-relaxed text-slate-300"><LinkedText text={PATHWAYS[p].text} graph={graph} /></dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-slate-400">
          Vitamin K is needed to make prothrombin (factor II), factors VII, IX and X, and the anticoagulant proteins C and S.
        </p>
      </section>

      <section className={PANEL} aria-label="Limits of this model">
        <h2 className="text-sm font-semibold text-white">What this model leaves out</h2>
        <div className="mt-1 text-sm text-slate-300"><LinkedBullets items={MODEL_LIMITS} graph={graph} /></div>
        <div className="mt-2"><NodeChips ids={RELATED_PAGES} graph={graph} label="Related pages" /></div>
        <p className="mt-2 text-[11px] leading-snug text-slate-400">
          Background reading: {SOURCES.map((s) => SOURCE_BY_ID[s]).filter(Boolean).map((s) => `${s.title} (${s.year})`).join(' · ')}.
          Education only: no anticoagulant dosing and no reversal doses. Real results are read with the laboratory&apos;s own intervals, the history and local guidance.
        </p>
      </section>
    </div>
  );
}

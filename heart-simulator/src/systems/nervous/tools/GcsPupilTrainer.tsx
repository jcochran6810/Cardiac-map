'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import {
  BRISK_CONSTRICTION, DILATED_FROM_MM, EMPTY_ANSWER, EMPTY_TALLY, GCS_CASES, GCS_COMPONENTS, GCS_COMPONENT_TITLE, GCS_LETTER, GCS_LEVELS,
  HEAD_INJURY_BANDS, MIN_PUPIL_MM, NT_DETAIL, NT_LABEL, PINPOINT_BELOW_MM, PUPIL_CHOICES, PUPIL_DRILLS, PUPIL_PATTERNS, SIDES,
  SLUGGISH_CONSTRICTION, STORAGE_KEY, TRAPS, TRAP_IDS, UNEQUAL_FROM_MM,
  answerComplete, classifyPupils, componentFeedback, describePupils, formatGcs, gradeGcs, parseTally, pupilResponse, recordGcs, recordPupil,
  responseMs, tallySummary,
  type GcsAnswer, type GcsComponent, type GcsGrade, type GcsValue, type Light, type PupilPair, type PupilPatternId, type Side, type Tally,
} from '../lib/gcsPupil';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3 sm:p-4';
const HEADING = 'text-[11px] font-semibold uppercase tracking-wider text-slate-400';
const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

type Mode = 'gcs' | 'pupils' | 'reference';
const MODES: { id: Mode; label: string }[] = [
  { id: 'gcs', label: 'Coma scale' },
  { id: 'pupils', label: 'Pupils' },
  { id: 'reference', label: 'Reference' },
];

const stopSpace = (e: React.KeyboardEvent) => { if (e.key === ' ') e.stopPropagation(); };

// ---------------------------------------------------------------------------------------------------------------
// Pupil drawing with a simulated light
// ---------------------------------------------------------------------------------------------------------------

const EYE_X: Record<Side, number> = { right: 70, left: 210 }; // the patient faces you: their right eye is on your left
const PX_PER_MM = 2.4; // radius in drawing units per millimeter of diameter
const IRIS_MM = 11.7; // visible iris diameter of an adult eye; the pupil is drawn to the same scale
const EYE_HALF_WIDTH = 64;
/** The opening between the eyelids. The lids cover the top and bottom edge of the iris, as in a real eye. */
const eyeOpening = (x: number) => `M${x - EYE_HALF_WIDTH} 60Q${x} 12 ${x + EYE_HALF_WIDTH} 60Q${x} 108 ${x - EYE_HALF_WIDTH} 60Z`;

function PupilDrawing({ pupils, light }: { pupils: PupilPair; light: Light }) {
  const view = pupilResponse(pupils, light);
  const clip = `gp-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg viewBox="0 0 280 120" className="mx-auto block h-auto w-full max-w-[420px]" role="img" aria-label={`Drawing of the patient's two pupils, the patient facing you. ${describePupils(pupils, light)}`}>
      <defs>
        {SIDES.map((side) => <clipPath key={side} id={`${clip}-${side}`}><path d={eyeOpening(EYE_X[side])} /></clipPath>)}
      </defs>
      {/* the patient faces you, so the patient's right eye is on your left; the bridge of the nose lies between the eyes */}
      <path d="M134 34Q140 62 133 96M146 34Q140 62 147 96" fill="none" stroke="#64748b" strokeWidth={1.2} strokeLinecap="round" />
      <text x={6} y={16} fontSize={13} fontWeight={700} fill="#cbd5e1">R</text>
      <text x={274} y={16} fontSize={13} fontWeight={700} fill="#cbd5e1" textAnchor="end">L</text>
      {SIDES.map((side) => {
        const x = EYE_X[side];
        const lit = light === side;
        return (
          <g key={side}>
            {lit && <path d={`M${x - 16} 0L${x + 16} 0L${x + 34} 52L${x - 34} 52Z`} fill="#fde68a" opacity={0.28} />}
            <path d={eyeOpening(x)} fill="#e2e8f0" />
            <g clipPath={`url(#${clip}-${side})`}>
              <circle cx={x} cy={60} r={IRIS_MM * PX_PER_MM} fill="#3b6b8f" stroke="#1e3a52" strokeWidth={1.5} />
              <circle
                cx={x} cy={60} r={view[side].mm * PX_PER_MM} fill="#020617"
                className="motion-reduce:!transition-none"
                style={{ transition: `r ${responseMs(pupils[side].reactivity)}ms ease-out` }}
              />
              <circle cx={x - 9} cy={50} r={3} fill="#f8fafc" opacity={0.7} />
            </g>
            <path d={eyeOpening(x)} fill="none" stroke={lit ? '#fde68a' : '#94a3b8'} strokeWidth={lit ? 2.5 : 1.5} />
          </g>
        );
      })}
    </svg>
  );
}

function PupilExam({ pupils, light, onLight, tested }: { pupils: PupilPair; light: Light; onLight: (l: Light) => void; tested?: Record<Side, boolean> }) {
  const view = pupilResponse(pupils, light);
  const lights: { id: Light; label: string }[] = [
    { id: 'right', label: 'Light in right eye' },
    { id: 'off', label: 'Light off' },
    { id: 'left', label: 'Light in left eye' },
  ];
  return (
    <div>
      <PupilDrawing pupils={pupils} light={light} />
      <div className="mx-auto mt-1 grid max-w-[420px] grid-cols-2 gap-2 text-center text-xs text-slate-300">
        {SIDES.map((side) => (
          <div key={side}>
            <div className="text-slate-400">Patient&apos;s {side} pupil</div>
            <div className="text-sm font-semibold tabular-nums text-white">{view[side].mm.toFixed(1)} mm</div>
          </div>
        ))}
      </div>
      <div role="group" aria-label="Simulated light" className="mt-2 flex flex-wrap justify-center gap-2">
        {lights.map((l) => (
          <Button key={l.id} variant="outline" active={light === l.id} aria-pressed={light === l.id} onClick={() => onLight(l.id)} className="touch:min-h-[44px] whitespace-normal">
            {l.label}{tested && l.id !== 'off' && tested[l.id] ? ' ✓' : ''}
          </Button>
        ))}
      </div>
      <p role="status" aria-live="polite" className="mt-2 text-center text-[13px] leading-relaxed text-slate-200">{describePupils(pupils, light)}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Coma scale practice
// ---------------------------------------------------------------------------------------------------------------

function ComponentPicker({ component, value, disabled, onChange, grade, correct }: {
  component: GcsComponent; value: GcsValue | null; disabled: boolean; onChange: (v: GcsValue) => void; grade: GcsGrade | null; correct: GcsValue;
}) {
  const name = useId();
  const options: { value: GcsValue; label: string; detail: string }[] = GCS_LEVELS[component]
    .map((l) => ({ value: l.score as GcsValue, label: `${l.score} · ${l.label}`, detail: l.detail }))
    .concat([{ value: 'NT', label: NT_LABEL, detail: NT_DETAIL }]);
  return (
    <fieldset className="min-w-0 rounded-lg border border-slate-600 p-2 sm:p-3" disabled={disabled}>
      <legend className="px-1 text-sm font-semibold text-white">
        {GCS_COMPONENT_TITLE[component]} ({GCS_LETTER[component]})
        {grade && <span className={grade.perComponent[component] ? ' text-emerald-300' : ' text-amber-300'}>{grade.perComponent[component] ? ' — correct' : ' — not quite'}</span>}
      </legend>
      <div className="space-y-1" onKeyDown={stopSpace}>
        {options.map((o) => {
          const chosen = value === o.value;
          const isKey = grade !== null && correct === o.value;
          const tone = isKey ? 'border-emerald-400/70 bg-emerald-500/10' : chosen && grade ? 'border-amber-400/70 bg-amber-500/10' : chosen ? 'border-sky-400 bg-sky-500/15' : 'border-slate-700';
          return (
            <label key={String(o.value)} className={`flex cursor-pointer items-start gap-2 rounded-md border px-2 py-1.5 touch:min-h-[44px] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sky-400 ${tone} ${disabled ? 'cursor-default' : 'hover:border-slate-400'}`}>
              <input type="radio" name={name} className="mt-1 shrink-0 accent-sky-500" checked={chosen} onChange={() => onChange(o.value)} />
              <span className="min-w-0">
                <span className="block text-sm text-slate-200">{o.label}{isKey ? ' (correct answer)' : chosen && grade ? ' (your answer)' : ''}</span>
                <span className="block text-[11px] leading-snug text-slate-400">{o.detail}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function GcsPractice({ graph, onGrade }: { graph: KnowledgeGraph; onGrade: (g: GcsGrade) => void }) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<GcsAnswer>(EMPTY_ANSWER);
  const [grade, setGrade] = useState<GcsGrade | null>(null);
  const [light, setLight] = useState<Light>('off');
  const feedback = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLHeadingElement>(null);
  const c = GCS_CASES[index];
  const ready = answerComplete(answer);

  const open = (i: number) => {
    setIndex(i); setAnswer(EMPTY_ANSWER); setGrade(null); setLight('off');
    window.setTimeout(() => top.current?.focus(), 0);
  };
  const check = () => {
    if (!answerComplete(answer)) return;
    const g = gradeGcs(c.correct, answer);
    setGrade(g);
    onGrade(g);
    window.setTimeout(() => feedback.current?.focus(), 0);
  };

  return (
    <div className="space-y-4">
      <section className={PANEL} aria-labelledby="gcs-case-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 id="gcs-case-title" ref={top} tabIndex={-1} className={`text-lg font-semibold text-white ${FOCUS}`}>{c.title}</h3>
          <span className="text-xs text-slate-400">Synthetic patient {index + 1} of {GCS_CASES.length}</span>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-slate-200">{c.scene}</p>
        <dl className="mt-3 space-y-2 text-sm">
          {GCS_COMPONENTS.map((k) => (
            <div key={k}>
              <dt className={HEADING}>{k === 'eye' ? 'Eyes' : k === 'verbal' ? 'Voice' : 'Movement'}</dt>
              <dd className="leading-relaxed text-slate-200">{c.observed[k]}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 border-t border-slate-700 pt-3">
          <h4 className={HEADING}>Pupils</h4>
          {c.pupils
            ? <div className="mt-2"><PupilExam pupils={c.pupils} light={light} onLight={setLight} /></div>
            : <p className="mt-1 text-sm leading-relaxed text-slate-200">{c.pupilNote}</p>}
        </div>
      </section>

      <section className={PANEL} aria-label="Score each part of the Glasgow Coma Scale">
        <h3 className={HEADING}>Score each part</h3>
        <div className="mt-2 grid gap-3 lg:grid-cols-3">
          {GCS_COMPONENTS.map((k) => (
            <ComponentPicker key={`${c.id}-${k}`} component={k} value={answer[k]} disabled={grade !== null} grade={grade} correct={c.correct[k]} onChange={(v) => setAnswer((a) => ({ ...a, [k]: v }))} />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {!grade && <Button variant="outline" active={ready} disabled={!ready} onClick={check} className="touch:min-h-[44px]">Check my score</Button>}
          <p className="text-sm text-slate-200" role="status">
            {ready ? <>Your score: <span className="font-semibold tabular-nums text-white">{formatGcs(answer)}</span></> : 'Choose one answer in each of the three parts.'}
          </p>
        </div>
      </section>

      {grade && (
        <section ref={feedback} tabIndex={-1} className={`${PANEL} ${FOCUS}`} aria-labelledby="gcs-feedback-title">
          <h3 id="gcs-feedback-title" className="text-base font-semibold text-white">
            {grade.allCorrect ? 'All three parts correct' : `${grade.correctCount} of 3 parts correct`}
          </h3>
          <p className="mt-1 text-sm text-slate-200">
            Correct score: <span className="font-semibold tabular-nums text-white">{formatGcs(c.correct)}</span>
            {grade.correctTotal === null && ' — one part cannot be tested, so no total is given.'}
          </p>
          <ul className="mt-3 space-y-3 text-sm">
            {GCS_COMPONENTS.map((k) => (
              <li key={k} className={`rounded-lg border p-2 ${grade.perComponent[k] ? 'border-emerald-400/40' : 'border-amber-400/50'}`}>
                <p className="text-slate-200">{componentFeedback(k, c.correct[k], answer[k] as GcsValue)}</p>
                <p className="mt-1 leading-relaxed text-slate-300"><LinkedText text={c.reasoning[k]} graph={graph} /></p>
              </li>
            ))}
          </ul>
          <h4 className={`${HEADING} mt-4`}>Pupils</h4>
          <p className="mt-1 text-sm leading-relaxed text-slate-200">
            {c.pupilNote}{c.pupils ? ` Pattern: ${PUPIL_PATTERNS[classifyPupils(c.pupils)].label.toLowerCase()}.` : ''}
          </p>
          <h4 className={`${HEADING} mt-4`}>How the findings fit together</h4>
          <p className="mt-1 text-sm leading-relaxed text-slate-200"><LinkedText text={c.together} graph={graph} /></p>
          <h4 className={`${HEADING} mt-4`}>Scoring traps in this patient</h4>
          <dl className="mt-1 space-y-2 text-sm">
            {c.traps.map((t) => (
              <div key={t}>
                <dt className="font-semibold text-slate-200">{TRAPS[t].title}</dt>
                <dd className="leading-relaxed text-slate-300"><LinkedText text={TRAPS[t].text} graph={graph} /></dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" active onClick={() => open((index + 1) % GCS_CASES.length)} className="touch:min-h-[44px]">Next patient</Button>
            <Button variant="outline" onClick={() => open(index)} className="touch:min-h-[44px]">Try this patient again</Button>
          </div>
        </section>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Pupil practice
// ---------------------------------------------------------------------------------------------------------------

const NOT_TESTED: Record<Side, boolean> = { right: false, left: false };

function PupilPractice({ graph, onAnswer }: { graph: KnowledgeGraph; onAnswer: (correct: boolean) => void }) {
  const [index, setIndex] = useState(0);
  const [light, setLight] = useState<Light>('off');
  const [tested, setTested] = useState<Record<Side, boolean>>(NOT_TESTED);
  const [choice, setChoice] = useState<PupilPatternId | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLHeadingElement>(null);
  const drill = PUPIL_DRILLS[index];
  const key = classifyPupils(drill.pupils);
  const bothTested = tested.right && tested.left;

  const shine = (l: Light) => {
    setLight(l);
    if (l !== 'off') setTested((t) => ({ ...t, [l]: true }));
  };
  const open = (i: number) => {
    setIndex(i); setLight('off'); setTested(NOT_TESTED); setChoice(null);
    window.setTimeout(() => top.current?.focus(), 0);
  };
  const pick = (p: PupilPatternId) => {
    if (choice !== null || !bothTested) return;
    setChoice(p);
    onAnswer(p === key);
    window.setTimeout(() => feedback.current?.focus(), 0);
  };

  return (
    <div className="space-y-4">
      <section className={PANEL} aria-labelledby="pupil-drill-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 id="pupil-drill-title" ref={top} tabIndex={-1} className={`text-lg font-semibold text-white ${FOCUS}`}>Examine the pupils</h3>
          <span className="text-xs text-slate-400">Synthetic patient {index + 1} of {PUPIL_DRILLS.length}</span>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-slate-200">{drill.context}</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Look at the size and equality with the light off, then shine the light in each eye in turn and watch both pupils.
        </p>
        <div className="mt-3"><PupilExam pupils={drill.pupils} light={light} onLight={shine} tested={tested} /></div>
      </section>

      <section className={PANEL} aria-labelledby="pupil-name-title">
        <h3 id="pupil-name-title" className={HEADING}>Name the pattern</h3>
        {!bothTested && <p className="mt-1 text-sm text-slate-300" role="status">Shine the light in each eye before you answer.</p>}
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {PUPIL_CHOICES.map((p) => {
            const isKey = choice !== null && p === key;
            const isWrong = choice === p && p !== key;
            return (
              <Button
                key={p} variant="outline" active={choice === p} aria-pressed={choice === p} disabled={!bothTested || (choice !== null && !isKey && !isWrong)}
                onClick={() => pick(p)}
                className={`touch:min-h-[44px] justify-start whitespace-normal text-left ${isKey ? '!border-emerald-400' : isWrong ? '!border-amber-400' : ''}`}
              >
                {PUPIL_PATTERNS[p].label}{isKey ? ' (correct answer)' : isWrong ? ' (your answer)' : ''}
              </Button>
            );
          })}
        </div>
      </section>

      {choice !== null && (
        <section ref={feedback} tabIndex={-1} className={`${PANEL} ${FOCUS}`} aria-labelledby="pupil-feedback-title">
          <h3 id="pupil-feedback-title" className="text-base font-semibold text-white">
            {choice === key ? 'Correct' : 'Not quite'}: {PUPIL_PATTERNS[key].label.toLowerCase()}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-200">{PUPIL_PATTERNS[key].describe}</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">{drill.note}</p>
          <h4 className={`${HEADING} mt-3`}>What it can mean</h4>
          <div className="mt-1 text-sm"><LinkedBullets items={PUPIL_PATTERNS[key].meaning} graph={graph} /></div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" active onClick={() => open((index + 1) % PUPIL_DRILLS.length)} className="touch:min-h-[44px]">Next patient</Button>
            <Button variant="outline" onClick={() => open(index)} className="touch:min-h-[44px]">Try this patient again</Button>
          </div>
        </section>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Reference
// ---------------------------------------------------------------------------------------------------------------

function Reference({ graph }: { graph: KnowledgeGraph }) {
  return (
    <div className="space-y-4">
      <section className={PANEL} aria-labelledby="ref-scale">
        <h3 id="ref-scale" className="text-base font-semibold text-white">The scale</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-300">
          <LinkedText text="Score the best response seen in each part of the [[proc.glasgow-coma-scale]]: check for anything that prevents a response, observe, stimulate (voice, then pressure), then rate." graph={graph} />
        </p>
        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          {GCS_COMPONENTS.map((k) => (
            <div key={k} className="min-w-0">
              <h4 className="text-sm font-semibold text-slate-200">{GCS_COMPONENT_TITLE[k]} ({GCS_LETTER[k]})</h4>
              <ul className="mt-1 space-y-1 text-[13px]">
                {GCS_LEVELS[k].map((l) => (
                  <li key={l.score} className="leading-snug text-slate-300"><span className="font-semibold tabular-nums text-white">{l.score} {l.label}.</span> {l.detail}</li>
                ))}
                <li className="leading-snug text-slate-300"><span className="font-semibold text-white">{NT_LABEL}.</span> {NT_DETAIL}</li>
              </ul>
            </div>
          ))}
        </div>
        <h4 className={`${HEADING} mt-4`}>Words used for the total after a head injury</h4>
        <ul className="mt-1 space-y-0.5 text-[13px] text-slate-300">
          {HEAD_INJURY_BANDS.map((b) => <li key={b.band}>{b.label}</li>)}
        </ul>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          These words describe; they do not decide. No number on this page is an order to do anything, and the three parts and their trend say more than the sum.
        </p>
      </section>

      <section className={PANEL} aria-labelledby="ref-traps">
        <h3 id="ref-traps" className="text-base font-semibold text-white">Scoring traps</h3>
        <dl className="mt-2 space-y-2 text-sm">
          {TRAP_IDS.map((t) => (
            <div key={t}>
              <dt className="font-semibold text-slate-200">{TRAPS[t].title}</dt>
              <dd className="leading-relaxed text-slate-300"><LinkedText text={TRAPS[t].text} graph={graph} /></dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={PANEL} aria-labelledby="ref-pupils">
        <h3 id="ref-pupils" className="text-base font-semibold text-white">Pupil patterns</h3>
        <dl className="mt-2 space-y-3 text-sm">
          {PUPIL_CHOICES.map((p) => (
            <div key={p}>
              <dt className="font-semibold text-slate-200">{PUPIL_PATTERNS[p].label}</dt>
              <dd className="leading-relaxed text-slate-300">
                <p>{PUPIL_PATTERNS[p].describe}</p>
                <div className="mt-1"><LinkedBullets items={PUPIL_PATTERNS[p].meaning} graph={graph} /></div>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={PANEL} aria-labelledby="ref-model">
        <h3 id="ref-model" className="text-base font-semibold text-white">What the pupil model does and leaves out</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-slate-300">
          <li>Light in either eye makes both pupils try to constrict: a brisk pupil by {Math.round(BRISK_CONSTRICTION * 100)}% of its resting size, a sluggish one by {Math.round(SLUGGISH_CONSTRICTION * 100)}%, a fixed one not at all. Nothing is drawn smaller than {MIN_PUPIL_MM} mm.</li>
          <li>The model calls a pupil pinpoint below {PINPOINT_BELOW_MM} mm, dilated from {DILATED_FROM_MM} mm, and two pupils unequal from a {UNEQUAL_FROM_MM} mm difference. These cut-offs are for teaching; sources differ.</li>
          <li>Left out: an eye that cannot sense light (the swinging-light test), pupil shape, the near response, eye movements, room brightness, age, and the effect of individual drugs.</li>
          <li>The patients are invented, and the coma scale here is for adults who could speak before they became ill.</li>
        </ul>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------

export default function GcsPupilTrainer() {
  const graph = useGraph();
  const [mode, setMode] = useState<Mode>('gcs');
  const [tally, setTally] = useState<Tally>(EMPTY_TALLY);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    try { setTally(parseTally(window.localStorage.getItem(STORAGE_KEY))); } catch { /* storage unavailable: start empty */ }
  }, []);

  const update = (next: Tally) => {
    setTally(next);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* private browsing or a full store: the tally is not kept */ }
  };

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

  const practised = tally.gcsAttempts + tally.pupilAttempts > 0;

  return (
    <div className="h-full overflow-y-auto bg-cardiac-dark text-slate-300">
      <div className="mx-auto max-w-6xl px-3 py-4 sm:px-5">
        <header>
          <h2 className="text-xl font-semibold text-white">Glasgow Coma Scale and pupil trainer</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
            Score eye, verbal and motor responses and read the pupils on invented patients, then see how the findings fit together.
          </p>
        </header>

        <p role="note" className="mt-3 rounded-lg border border-amber-400/60 bg-amber-500/10 px-3 py-2 text-sm font-medium leading-relaxed text-amber-100">{BANNER}</p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Trainer mode" className="flex max-w-full gap-1 overflow-x-auto rounded-lg border border-slate-600 bg-cardiac-panel p-1">
            {MODES.map((m, i) => (
              <button
                key={m.id}
                ref={(el) => { tabs.current[i] = el; }}
                type="button"
                role="tab"
                id={`gcs-tab-${m.id}`}
                aria-selected={mode === m.id}
                aria-controls={`gcs-panel-${m.id}`}
                tabIndex={mode === m.id ? 0 : -1}
                onClick={() => setMode(m.id)}
                onKeyDown={(e) => { stopSpace(e); onTabKey(e, i); }}
                className={`whitespace-nowrap rounded-md px-3 py-2 touch:min-h-[44px] text-sm font-semibold ${mode === m.id ? 'bg-sky-500/20 text-white' : 'text-slate-400 hover:text-white'} ${FOCUS}`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <p role="status" className="text-xs leading-relaxed text-slate-300">{tallySummary(tally)}</p>
            {practised && <Button variant="outline" onClick={() => update({ ...EMPTY_TALLY })} className="touch:min-h-[44px]">Reset tally</Button>}
          </div>
        </div>

        {/* the practice panels stay mounted so a half-scored patient survives a change of tab */}
        <div id="gcs-panel-gcs" role="tabpanel" aria-labelledby="gcs-tab-gcs" hidden={mode !== 'gcs'} className="mt-4">
          <GcsPractice graph={graph} onGrade={(g) => update(recordGcs(tally, g))} />
        </div>
        <div id="gcs-panel-pupils" role="tabpanel" aria-labelledby="gcs-tab-pupils" hidden={mode !== 'pupils'} className="mt-4">
          <PupilPractice graph={graph} onAnswer={(ok) => update(recordPupil(tally, ok))} />
        </div>
        <div id="gcs-panel-reference" role="tabpanel" aria-labelledby="gcs-tab-reference" hidden={mode !== 'reference'} className="mt-4">
          {mode === 'reference' && <Reference graph={graph} />}
        </div>

        <footer className="mt-6 border-t border-slate-700 pt-3 text-xs leading-relaxed text-slate-400">
          <p>Education only. All patients are synthetic. This page is not an assessment record and gives no treatment thresholds.</p>
          <p className="mt-1">The tally of your practice answers is kept on this device only.</p>
        </footer>
      </div>
    </div>
  );
}

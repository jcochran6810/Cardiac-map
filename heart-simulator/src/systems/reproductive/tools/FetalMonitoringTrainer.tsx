'use client';

import React, { useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  BASELINE_EXPLORE_MAX, BASELINE_EXPLORE_MIN, BASELINE_NORMAL_MAX, BASELINE_NORMAL_MIN, BASELINE_STEP, CONTRACTIONS_MAX, DECELERATION_TEACHING,
  EXPLORE_DEFAULT, FHR_AXIS_MAX, FHR_AXIS_MIN, FHR_GRID_MAJOR_BPM, FHR_GRID_MINOR_BPM, INTRO, MODEL_LIMITS, PAPER_BPM_PER_CM, PAPER_CM_PER_MINUTE,
  PRACTICE_STRIPS, SCOPE_NOTE, SOURCES, STEPS, STEP_BY_ID, STRIP_SECONDS, TIME_GRID_MINOR_S,
  clock, describeStrip, descriptionComplete, generateStrip, markDescription, summarizeTrace,
  type DecelerationType, type Description, type StepId, type Strip, type StripParams, type Variability,
} from '../lib/fetalMonitoring';

/* ------------------------------------------------------------------ the strip, drawn as SVG */

// trace colours: checked against the dark panel; each trace also has its own labelled panel, so colour is never the only cue
const C_FHR = '#7dd3fc';
const C_TOCO = '#fbbf24';
const C_GRID = '#334155';
const C_GRID_MAJOR = '#475569';
const C_LABEL = '#94a3b8';
const C_GUIDE = '#e2e8f0';

const W = 720, LEFT = 34, RIGHT = 8;
const PLOT_W = W - LEFT - RIGHT;
// The heart-rate grid keeps the proportions of North American paper (3 cm per minute across, 30 beats per minute to the centimetre up),
// so a small square (10 seconds by 10 beats per minute) is one and a half times as wide as it is tall, as on the paper.
const PX_PER_CM = PLOT_W / ((STRIP_SECONDS / 60) * PAPER_CM_PER_MINUTE);
const FHR_TOP = 14, FHR_H = Math.round(((FHR_AXIS_MAX - FHR_AXIS_MIN) / PAPER_BPM_PER_CM) * PX_PER_CM), GAP = 22, TOCO_H = 76;
const TOCO_TOP = FHR_TOP + FHR_H + GAP;
const H = TOCO_TOP + TOCO_H + 20;

const xOf = (seconds: number) => LEFT + (seconds / STRIP_SECONDS) * PLOT_W;
const yFhr = (bpm: number) => FHR_TOP + ((FHR_AXIS_MAX - bpm) / (FHR_AXIS_MAX - FHR_AXIS_MIN)) * FHR_H;
const yToco = (v: number) => TOCO_TOP + ((100 - v) / 100) * TOCO_H;
const pathOf = (t: number[], v: number[], y: (value: number) => number) =>
  t.map((time, i) => `${i === 0 ? 'M' : 'L'}${xOf(time).toFixed(1)} ${y(v[i]).toFixed(1)}`).join('');

function StripDrawing({ strip, name, guides }: { strip: Strip; name: string; guides: boolean }) {
  const minutes: number[] = [];
  for (let m = 0; m <= STRIP_SECONDS / 60; m++) minutes.push(m);
  const rates: number[] = [];
  for (let r = FHR_AXIS_MIN; r <= FHR_AXIS_MAX; r += FHR_GRID_MINOR_BPM) rates.push(r);
  const isMajor = (r: number) => (r - FHR_AXIS_MIN) % FHR_GRID_MAJOR_BPM === 0;
  const minorTimes: number[] = [];
  for (let t = TIME_GRID_MINOR_S; t < STRIP_SECONDS; t += TIME_GRID_MINOR_S) if (t % 60 !== 0) minorTimes.push(t);
  const fhrPath = useMemo(() => pathOf(strip.t, strip.fhr, yFhr), [strip]);
  const tocoPath = useMemo(() => pathOf(strip.t, strip.toco, yToco), [strip]);
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img"
      aria-label={`${name}: synthetic strip, 10 minutes. Fetal heart rate trace above on a grid from ${FHR_AXIS_MIN} to ${FHR_AXIS_MAX} beats per minute, contraction trace below on a relative scale from 0 to 100. The table under the drawing gives the same traces as numbers.`}
    >
      {/* normal baseline range, as a faint band */}
      <rect x={LEFT} y={yFhr(BASELINE_NORMAL_MAX)} width={PLOT_W} height={yFhr(BASELINE_NORMAL_MIN) - yFhr(BASELINE_NORMAL_MAX)} fill="#0f766e" opacity={0.14} />
      {/* grids */}
      {minutes.map((m) => (
        <g key={m}>
          <line x1={xOf(m * 60)} x2={xOf(m * 60)} y1={FHR_TOP} y2={FHR_TOP + FHR_H} stroke={C_GRID_MAJOR} strokeWidth={0.75} />
          <line x1={xOf(m * 60)} x2={xOf(m * 60)} y1={TOCO_TOP} y2={TOCO_TOP + TOCO_H} stroke={C_GRID_MAJOR} strokeWidth={0.75} />
          <text x={xOf(m * 60)} y={H - 6} fontSize={10} fill={C_LABEL} textAnchor={m === 0 ? 'start' : m === 10 ? 'end' : 'middle'}>{m} min</text>
        </g>
      ))}
      {/* light vertical line every 10 seconds, in both channels (the gap between them is left clear) */}
      {minorTimes.map((t) => (
        <g key={t}>
          <line x1={xOf(t)} x2={xOf(t)} y1={FHR_TOP} y2={FHR_TOP + FHR_H} stroke={C_GRID} strokeWidth={0.4} />
          <line x1={xOf(t)} x2={xOf(t)} y1={TOCO_TOP} y2={TOCO_TOP + TOCO_H} stroke={C_GRID} strokeWidth={0.4} />
        </g>
      ))}
      {/* light horizontal line every 10 beats per minute, heavy line and number every 30 */}
      {rates.map((r) => (
        <g key={r}>
          <line x1={LEFT} x2={W - RIGHT} y1={yFhr(r)} y2={yFhr(r)} stroke={isMajor(r) ? C_GRID_MAJOR : C_GRID} strokeWidth={isMajor(r) ? 0.75 : 0.4} />
          {isMajor(r) && <text x={LEFT - 4} y={yFhr(r) + 3.5} fontSize={10} fill={C_LABEL} textAnchor="end">{r}</text>}
        </g>
      ))}
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={LEFT} x2={W - RIGHT} y1={yToco(v)} y2={yToco(v)} stroke={v % 50 === 0 ? C_GRID_MAJOR : C_GRID} strokeWidth={v % 50 === 0 ? 0.75 : 0.4} />
          <text x={LEFT - 4} y={yToco(v) + 3.5} fontSize={10} fill={C_LABEL} textAnchor="end">{v}</text>
        </g>
      ))}
      {/* timing guides: the peak of each contraction carried up through the heart rate trace, and the lowest point of each fall */}
      {guides && strip.contractions.map((c, i) => (
        <line key={`c${i}`} x1={xOf(c.peak)} x2={xOf(c.peak)} y1={FHR_TOP} y2={TOCO_TOP + TOCO_H} stroke={C_GUIDE} strokeWidth={0.9} strokeDasharray="4 3" />
      ))}
      {guides && strip.decelerations.filter((d) => d.extreme <= STRIP_SECONDS).map((d, i) => {
        const x = xOf(d.extreme), y = yFhr(strip.params.baseline - d.size) + 12;
        return <path key={`d${i}`} d={`M${x} ${y - 7}l5 8h-10z`} fill={C_GUIDE} />;
      })}

      <path d={fhrPath} fill="none" stroke={C_FHR} strokeWidth={1.3} strokeLinejoin="round" />
      <path d={tocoPath} fill="none" stroke={C_TOCO} strokeWidth={1.3} strokeLinejoin="round" />

      {/* channel names last, on a wide dark outline that also closes the gaps between words, so that no grid line or timing guide runs through them */}
      <g fontSize={10} stroke="#020617" strokeWidth={7} strokeLinejoin="round" paintOrder="stroke">
        <text x={LEFT + 4} y={FHR_TOP + 11} fill={C_LABEL}>Fetal heart rate, beats per minute</text>
        <text x={LEFT + 4} y={TOCO_TOP + 11} fill={C_LABEL}>Contractions, relative units</text>
        <text x={W - RIGHT - 4} y={FHR_TOP + 11} fill="#fcd34d" textAnchor="end" fontWeight={600}>SYNTHETIC: not a patient trace</text>
      </g>
    </svg>
  );
}

function StripFigure({ strip, name, guides, guidesAllowed, onGuides }: { strip: Strip; name: string; guides: boolean; guidesAllowed: boolean; onGuides: (v: boolean) => void }) {
  const guideId = useId();
  const rows = useMemo(() => summarizeTrace(strip, 15), [strip]);
  return (
    <figure className="rounded-xl border border-slate-600 bg-cardiac-panel p-2 sm:p-3">
      <figcaption className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm text-slate-200">
        <span className="font-semibold text-white">{name}</span>
        <span className="text-xs text-amber-200">Synthetic strip: invented by a formula, not from a patient</span>
      </figcaption>
      {/* on a narrow phone the strip keeps a readable width and scrolls sideways; the box can be focused and scrolled with the arrow keys */}
      <div className="overflow-x-auto rounded-md border border-slate-700 bg-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400" tabIndex={0} role="group" aria-label={`${name}: scroll sideways to see all 10 minutes`}>
        <div className="min-w-[600px]"><StripDrawing strip={strip} name={name} guides={guides && guidesAllowed} /></div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
        <span className="flex items-center gap-1.5"><span className="h-0.5 w-5" style={{ background: C_FHR }} aria-hidden />Fetal heart rate</span>
        <span className="flex items-center gap-1.5"><span className="h-0.5 w-5" style={{ background: C_TOCO }} aria-hidden />Contractions</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-5 rounded-sm bg-teal-700/40" aria-hidden />110 to 160 band</span>
        <span>Small squares: {TIME_GRID_MINOR_S} seconds by {FHR_GRID_MINOR_BPM} beats per minute</span>
      </div>
      <p className="mt-1 text-[11px] leading-snug text-slate-400">
        Grid: North American paper convention, {PAPER_CM_PER_MINUTE} cm per minute and {FHR_AXIS_MIN} to {FHR_AXIS_MAX} beats per minute ({PAPER_BPM_PER_CM} to the centimetre), with a heavy line every minute and every {FHR_GRID_MAJOR_BPM} beats.
        Paper elsewhere often runs at 1 cm per minute on a 50 to 210 scale, which makes the same trace look steeper and more crowded.
      </p>
      <div className="mt-2 flex min-h-[28px] items-center gap-2 text-sm text-slate-200">
        <input id={guideId} type="checkbox" className="h-4 w-4 accent-sky-500" checked={guides && guidesAllowed} disabled={!guidesAllowed} onChange={(e) => onGuides(e.target.checked)} />
        <label htmlFor={guideId} className={guidesAllowed ? '' : 'text-slate-500'}>
          Show timing guides (dashed line: peak of each contraction; triangle: lowest point of each fall){guidesAllowed ? '' : ': available after marking'}
        </label>
      </div>
      <details className="mt-2 text-sm text-slate-300">
        <summary className="cursor-pointer text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400">The same strip as a table of numbers (text alternative)</summary>
        <div className="mt-2 max-h-64 overflow-auto rounded-md border border-slate-700" tabIndex={0} role="group" aria-label={`${name} as a table`}>
          <table className="w-full text-left text-xs tabular-nums">
            <caption className="sr-only">{name}: lowest and highest fetal heart rate and the state of the contraction trace in each 15-second window</caption>
            <thead className="sticky top-0 bg-slate-900 text-slate-300">
              <tr><th scope="col" className="px-2 py-1 font-medium">Time</th><th scope="col" className="px-2 py-1 font-medium">Heart rate, lowest to highest</th><th scope="col" className="px-2 py-1 font-medium">Contraction trace</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.from} className="border-t border-slate-800">
                  <th scope="row" className="px-2 py-0.5 font-normal text-slate-400">{clock(r.from)} to {clock(r.to)}</th>
                  <td className="px-2 py-0.5">{r.fhrLow} to {r.fhrHigh}</td>
                  <td className="px-2 py-0.5">{r.contraction}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

/* ------------------------------------------------------------------ shared pieces */

function Physiology({ type }: { type: DecelerationType }) {
  const graph = useGraph();
  const teach = DECELERATION_TEACHING[type];
  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label={`Physiology: ${teach.title}`}>
      <h3 className="text-sm font-semibold text-white">{teach.title}: what is behind it</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-300"><span className="text-slate-400">On the strip: </span>{teach.shape}</p>
      <div className="mt-2 text-sm"><LinkedBullets items={teach.physiology} graph={graph} /></div>
    </section>
  );
}

/* ------------------------------------------------------------------ practice: describe, then mark */

const NO_ANSWERS: Description = {};

function Practice() {
  const graph = useGraph();
  const groupId = useId();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Description>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [guides, setGuides] = useState(true);

  const item = PRACTICE_STRIPS[index];
  const strip = useMemo(() => generateStrip(item.params), [item]);
  const description = answers[item.id] || NO_ANSWERS;
  const isMarked = !!marked[item.id];
  const complete = descriptionComplete(description);
  const marking = useMemo(() => markDescription(strip, description), [strip, description]);
  const name = `Strip ${index + 1} of ${PRACTICE_STRIPS.length}`;

  const tally = useMemo(() => {
    let strips = 0, right = 0, total = 0;
    PRACTICE_STRIPS.forEach((p) => {
      if (!marked[p.id]) return;
      const m = markDescription(generateStrip(p.params), answers[p.id] || {});
      strips += 1; right += m.correct; total += m.total;
    });
    return { strips, right, total };
  }, [answers, marked]);

  const choose = (step: StepId, value: string) => {
    if (isMarked) return;
    setAnswers((prev) => ({ ...prev, [item.id]: { ...(prev[item.id] || {}), [step]: value } as Description }));
  };
  const retry = () => {
    setAnswers((prev) => ({ ...prev, [item.id]: {} }));
    setMarked((prev) => ({ ...prev, [item.id]: false }));
  };
  const go = (to: number) => setIndex((to + PRACTICE_STRIPS.length) % PRACTICE_STRIPS.length);

  return (
    <div className="space-y-3">
      <StripFigure strip={strip} name={name} guides={guides} guidesAllowed={isMarked} onGuides={setGuides} />

      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (complete) setMarked((prev) => ({ ...prev, [item.id]: true })); }}>
        {STEPS.map((step, stepIndex) => {
          const result = marking.results[stepIndex];
          const given = description[step.id] as string | undefined;
          return (
            <fieldset key={step.id} className="rounded-xl border border-slate-600 bg-cardiac-panel p-3">
              <legend className="px-1 text-sm font-semibold text-white">{stepIndex + 1}. {step.title}</legend>
              <p className="text-sm text-slate-200">{step.question}</p>
              <p className="mt-0.5 text-xs leading-snug text-slate-400">{step.howToRead}</p>
              <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {step.options.map((o) => {
                  const id = `${groupId}-${step.id}-${o.value}`;
                  const picked = given === o.value;
                  const isAnswer = isMarked && result.expected === o.value;
                  return (
                    <label
                      key={o.value} htmlFor={id}
                      className={`flex min-h-[44px] cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm ${isAnswer ? 'border-emerald-400 bg-emerald-500/10' : picked && isMarked ? 'border-rose-400 bg-rose-500/10' : picked ? 'border-sky-400 bg-sky-500/10' : 'border-slate-600 bg-slate-900/40'} ${isMarked ? 'cursor-default' : 'hover:border-sky-400'}`}
                    >
                      <input id={id} type="radio" name={`${groupId}-${step.id}`} value={o.value} checked={picked} disabled={isMarked} onChange={() => choose(step.id, o.value)} className="mt-0.5 h-4 w-4 shrink-0 accent-sky-500" />
                      <span>
                        <span className="block text-slate-100">{o.label}{isAnswer ? ' (shown on this strip)' : picked && isMarked ? ' (your answer)' : ''}</span>
                        <span className="block text-xs leading-snug text-slate-400">{o.hint}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {isMarked && (
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  <strong className={result.correct ? 'text-emerald-300' : 'text-rose-300'}>{result.correct ? 'Correct. ' : `Not this one: the strip shows “${result.expectedLabel}”. `}</strong>
                  <LinkedText text={result.explanation} graph={graph} />
                </p>
              )}
            </fieldset>
          );
        })}

        <div className="flex flex-wrap items-center gap-2">
          {!isMarked && <Button type="submit" variant="outline" disabled={!complete}>Mark my description</Button>}
          {isMarked && <Button variant="outline" onClick={retry}>Try this strip again</Button>}
          <Button variant="outline" onClick={() => go(index - 1)}>Previous strip</Button>
          <Button variant="outline" onClick={() => go(index + 1)}>Next strip</Button>
          {!isMarked && !complete && <span className="text-xs text-slate-400">Answer all five steps to mark.</span>}
        </div>
      </form>

      <div aria-live="polite" className="space-y-3">
        {isMarked && (
          <>
            <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Result for this strip">
              <h3 className="text-sm font-semibold text-white">{marking.correct} of {marking.total} features described as drawn</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-300"><span className="text-slate-400">The strip in words: </span>{describeStrip(strip)}</p>
              <p className="mt-1 text-xs leading-snug text-slate-400">{SCOPE_NOTE}</p>
            </section>
            <Physiology type={strip.truth.decelerations} />
          </>
        )}
        {tally.strips > 0 && (
          <p className="text-xs text-slate-400">This visit: {tally.right} of {tally.total} features right across {tally.strips} marked strip{tally.strips === 1 ? '' : 's'}. Nothing is saved.</p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ explore: change one parameter and watch */

const VARIABILITY_CHOICES: Variability[] = ['absent', 'minimal', 'moderate', 'marked'];
const DECELERATION_CHOICES: DecelerationType[] = ['none', 'early', 'variable', 'late', 'prolonged'];

function ChoiceRow<T extends string>({ legend, values, value, labelOf, onChange }: { legend: string; values: T[]; value: T; labelOf: (v: T) => string; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="text-sm text-slate-200">{legend}</legend>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {values.map((v) => (
          <Button key={v} variant="outline" active={v === value} aria-pressed={v === value} onClick={() => onChange(v)}>{labelOf(v)}</Button>
        ))}
      </div>
    </fieldset>
  );
}

function Slider({ label, value, min, max, step, display, onChange }: { label: string; value: number; min: number; max: number; step: number; display: string; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm text-slate-200">{label}</label>
        <span className="text-sm tabular-nums text-white">{display}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={display} onChange={(e) => onChange(Number(e.target.value))} className="h-6 w-full touch:h-10 accent-sky-500" />
    </div>
  );
}

function Explore() {
  const accelId = useId();
  const [params, setParams] = useState<StripParams>(EXPLORE_DEFAULT);
  const [guides, setGuides] = useState(true);
  const strip = useMemo(() => generateStrip(params), [params]);
  const set = (patch: Partial<StripParams>) => setParams((prev) => ({ ...prev, ...patch }));
  const label = (step: StepId) => (v: string) => STEP_BY_ID[step].options.filter((o) => o.value === v)[0].label;
  return (
    <div className="space-y-3">
      <StripFigure strip={strip} name="Explore strip" guides={guides} guidesAllowed onGuides={setGuides} />
      <section className="grid gap-4 rounded-xl border border-slate-600 bg-cardiac-panel p-3 md:grid-cols-2" aria-label="Strip settings">
        <Slider
          label="Contractions in 10 minutes" value={params.contractionsPer10} min={0} max={CONTRACTIONS_MAX} step={1}
          display={`${params.contractionsPer10}${strip.truth.contractions === 'more-than-5' ? ' (tachysystole)' : ''}`} onChange={(v) => set({ contractionsPer10: v })}
        />
        <Slider
          label="Baseline heart rate" value={params.baseline} min={BASELINE_EXPLORE_MIN} max={BASELINE_EXPLORE_MAX} step={BASELINE_STEP}
          display={`${params.baseline} beats per minute${strip.truth.baseline === 'normal' ? '' : ` (${strip.truth.baseline})`}`} onChange={(v) => set({ baseline: v })}
        />
        <ChoiceRow legend="Variability" values={VARIABILITY_CHOICES} value={params.variability} labelOf={label('variability')} onChange={(v) => set({ variability: v })} />
        <ChoiceRow legend="Decelerations" values={DECELERATION_CHOICES} value={params.deceleration} labelOf={label('decelerations')} onChange={(v) => set({ deceleration: v })} />
        <div className="flex min-h-[28px] items-center gap-2 text-sm text-slate-200">
          <input id={accelId} type="checkbox" className="h-4 w-4 accent-sky-500" checked={params.accelerations} onChange={(e) => set({ accelerations: e.target.checked })} />
          <label htmlFor={accelId}>Accelerations</label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => set({ seed: params.seed + 1 })}>Redraw with new fluctuation</Button>
          <Button variant="outline" onClick={() => setParams(EXPLORE_DEFAULT)}>Reset</Button>
        </div>
      </section>
      <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="What this strip shows" aria-live="polite">
        <h3 className="text-sm font-semibold text-white">This strip in words</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-300">{describeStrip(strip)}</p>
        {strip.notes.map((n) => <p key={n} className="mt-1 text-sm leading-relaxed text-amber-100">{n}</p>)}
        <p className="mt-1 text-xs leading-snug text-slate-400">
          Each setting is independent so that one feature can be seen at a time. Some combinations here would be unusual on a real trace. {SCOPE_NOTE}
        </p>
      </section>
      <Physiology type={strip.truth.decelerations} />
    </div>
  );
}

/* ------------------------------------------------------------------ the tool */

type Mode = 'practice' | 'explore';

export default function FetalMonitoringTrainer() {
  const graph = useGraph();
  const [mode, setMode] = useState<Mode>('practice');
  const sources = SOURCES.map((s) => SOURCE_BY_ID[s]).filter(Boolean);
  return (
    <div className="space-y-3 text-slate-200">
      <p className="max-w-3xl text-sm leading-relaxed text-slate-300"><LinkedText text={INTRO} graph={graph} /></p>
      <p role="note" className="rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-sm text-amber-100">
        Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.
      </p>
      <p className="max-w-3xl text-xs leading-relaxed text-slate-400">{SCOPE_NOTE}</p>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Mode">
        <Button variant="outline" active={mode === 'practice'} aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}>Practice: describe a strip</Button>
        <Button variant="outline" active={mode === 'explore'} aria-pressed={mode === 'explore'} onClick={() => setMode('explore')}>Explore: change one feature</Button>
      </div>

      {mode === 'practice' ? <Practice /> : <Explore />}

      <details className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 text-sm text-slate-300">
        <summary className="cursor-pointer font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400">What this model leaves out</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {MODEL_LIMITS.map((m) => <li key={m}>{m}</li>)}
        </ul>
        <p className="mt-2 text-xs text-slate-400">
          Terms and thresholds follow: {sources.map((s) => `${s.title} (${s.year})`).join(' · ')}. The trace shapes are stylised drawings, not data from those sources.
        </p>
      </details>
    </div>
  );
}

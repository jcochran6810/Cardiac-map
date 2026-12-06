'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import {
  CAST_MEANING, PADS, PAD_BY_ID, PATTERN_BY_ID, RBC_UPPER_NORMAL_PER_HPF, STORAGE_KEY, TEACHING_BANNER, URINE_CASES, WBC_UPPER_NORMAL_PER_HPF,
  isAbnormal, markAttempt, microscopyLines, padLabel, parseRecord, patternOptions, reasoning, recordSummary, stripSummary,
  type AttemptMark, type Pad, type PadId, type PatternId, type PracticeRecord, type UrineCase,
} from '../lib/urinalysis';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3 sm:p-4';
const HEADING = 'text-sm font-semibold text-white';

function loadRecord(): PracticeRecord {
  try {
    return parseRecord(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return {};
  }
}
function saveRecord(r: PracticeRecord) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
  } catch {
    // private browsing or a full store: the record simply is not kept
  }
}

/** One pad as it looks on this strip: a colored square. The reading is always printed in words beside it. */
function PadSwatch({ color, size = 36 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" focusable="false" className="shrink-0">
      <rect x="1" y="1" width="34" height="34" rx="4" fill={color} stroke="#0f172a" strokeWidth="1" />
    </svg>
  );
}

/** The reference chart of one pad: every level as a labelled swatch, with this strip's level marked in words */
function ReferenceChart({ pad, level }: { pad: Pad; level: number }) {
  const w = 46, h = 44;
  const width = pad.levels.length * w;
  const text = `Reference chart for ${pad.title}: ${pad.levels.map((l) => l.label).join(', ')}. This strip reads ${padLabel(pad.id, level)}.`;
  return (
    <svg viewBox={`0 0 ${width} ${h}`} width={width} height={h} role="img" aria-label={text} className="max-w-full h-auto">
      {pad.levels.map((l, i) => {
        const on = i === level;
        return (
          <g key={l.label}>
            <rect x={i * w + 4} y={3} width={w - 8} height={18} rx={3} fill={l.color} stroke={on ? '#ffffff' : '#0f172a'} strokeWidth={on ? 2.5 : 1} />
            <text x={i * w + w / 2} y={33} textAnchor="middle" fontSize={10} fontWeight={on ? 700 : 400} fill={on ? '#ffffff' : '#94a3b8'}>{l.label}</text>
            {on && <path d={`M${i * w + w / 2 - 5} 43h10l-5 -6z`} fill="#ffffff" />}
          </g>
        );
      })}
    </svg>
  );
}

function PadRow({ pad, level, checked, flagged, onFlag, showChart, mark }: {
  pad: Pad; level: number; checked: boolean; flagged: boolean; onFlag: (on: boolean) => void; showChart: boolean;
  mark: AttemptMark['pads'][number] | undefined;
}) {
  const id = useId();
  const label = padLabel(pad.id, level);
  return (
    <li className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
      <div className="flex items-center gap-2">
        <PadSwatch color={pad.levels[level].color} />
        <div className="min-w-0 flex-1">
          <div className="text-xs text-slate-400">{pad.title}</div>
          <div className="text-sm font-semibold tabular-nums text-white">{label}</div>
        </div>
        {pad.kind === 'graded' ? (
          <label htmlFor={id} className={`flex shrink-0 items-center gap-1.5 rounded-md px-1.5 text-xs text-slate-200 touch:min-h-[44px] ${checked ? 'opacity-80' : 'cursor-pointer'}`}>
            <input
              id={id} type="checkbox" className={`h-4 w-4 accent-sky-500 ${FOCUS}`} checked={flagged} disabled={checked}
              onChange={(e) => onFlag(e.target.checked)} aria-label={`${pad.title} reads ${label}: mark as abnormal`}
            />
            Abnormal
          </label>
        ) : (
          <span className="shrink-0 text-[11px] text-slate-400">context</span>
        )}
      </div>
      {showChart && <div className="mt-1.5 overflow-x-auto"><ReferenceChart pad={pad} level={level} /></div>}
      {checked && mark && (
        <p className={`mt-1.5 text-xs ${mark.correct ? 'text-emerald-300' : 'text-amber-200'}`}>
          {mark.correct ? '✓ ' : '✗ '}
          {mark.abnormal
            ? (mark.flagged ? 'Correct: abnormal.' : 'Missed: this reading is abnormal.')
            : (mark.flagged ? `Over-called: ${label} is within the expected range for this pad.` : 'Correct: not abnormal.')}
        </p>
      )}
    </li>
  );
}

function PadExplainer({ pad, level, graph }: { pad: Pad; level: number; graph: KnowledgeGraph }) {
  const label = padLabel(pad.id, level);
  const state = pad.kind === 'context' ? 'context reading' : isAbnormal(pad.id, level) ? 'abnormal' : 'not abnormal';
  return (
    <details className="rounded-lg border border-slate-700 bg-slate-950/50">
      <summary className={`flex cursor-pointer items-center gap-2 rounded-lg p-2 text-sm text-slate-200 touch:min-h-[44px] ${FOCUS}`}>
        <PadSwatch color={pad.levels[level].color} size={20} />
        <span className="font-semibold text-white">{pad.title}</span>
        <span className="tabular-nums text-slate-300">{label}</span>
        <span className="ml-auto text-[11px] text-slate-400">{state}</span>
      </summary>
      <div className="space-y-2 border-t border-slate-700 p-2 text-sm">
        <p className="leading-relaxed text-slate-300"><LinkedText text={pad.detects} graph={graph} /></p>
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{pad.kind === 'context' ? 'Misleadingly high or changed' : 'Positive without the disease (false positive)'}</h4>
          <LinkedBullets items={pad.falsePositives} graph={graph} />
        </div>
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{pad.kind === 'context' ? 'Other reading points' : 'Negative despite disease (false negative)'}</h4>
          <LinkedBullets items={pad.falseNegatives} graph={graph} />
        </div>
        <NodeChips ids={[pad.linkId]} graph={graph} label="Read more" />
      </div>
    </details>
  );
}

function Feedback({ c, mark, chosen, graph }: { c: UrineCase; mark: AttemptMark; chosen: PatternId; graph: KnowledgeGraph }) {
  const pattern = PATTERN_BY_ID[c.pattern];
  const why = useMemo(() => reasoning(c), [c]);
  const casts = c.microscopy.casts;
  return (
    <div className="space-y-3">
      <div className={`rounded-lg border p-3 text-sm ${mark.patternCorrect ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-100' : 'border-amber-500/60 bg-amber-500/10 text-amber-100'}`}>
        <p className="font-semibold">
          {mark.patternCorrect ? '✓ Correct pattern: ' : '✗ Not the best fit. The pattern is: '}{pattern.title}.
        </p>
        <p className="mt-1">Pads read correctly: {mark.padsCorrect} of {mark.padsTotal}.
          {mark.missed.length > 0 && ` Missed: ${mark.missed.map((id) => PAD_BY_ID[id].title).join(', ')}.`}
          {mark.overcalled.length > 0 && ` Over-called: ${mark.overcalled.map((id) => PAD_BY_ID[id].title).join(', ')}.`}
        </p>
        {!mark.patternCorrect && (
          <p className="mt-1">
            You chose “{PATTERN_BY_ID[chosen].title}”. {mark.fellForTrap ? <LinkedText text={c.trap.why} graph={graph} /> : 'Follow the rules below in order to see why another pattern comes first.'}
          </p>
        )}
      </div>

      <div>
        <h3 className={HEADING}>Why the rules give this pattern</h3>
        <div className="mt-1 text-sm"><LinkedBullets items={why} graph={graph} /></div>
      </div>
      <div>
        <h3 className={HEADING}>What the pattern means</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-300"><LinkedText text={pattern.meaning} graph={graph} /></p>
        <p className="mt-1 text-sm leading-relaxed text-slate-300"><span className="font-semibold text-slate-100">Next question: </span><LinkedText text={pattern.nextQuestion} graph={graph} /></p>
      </div>
      {mark.patternCorrect && (
        <div>
          <h3 className={HEADING}>The tempting wrong answer: {PATTERN_BY_ID[c.trap.pattern].title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-300"><LinkedText text={c.trap.why} graph={graph} /></p>
        </div>
      )}
      {casts.length > 0 && (
        <div>
          <h3 className={HEADING}>The casts on this report</h3>
          <div className="mt-1 text-sm"><LinkedBullets items={casts.map((k) => CAST_MEANING[k])} graph={graph} /></div>
        </div>
      )}
      <div className="rounded-lg border border-sky-500/50 bg-sky-500/10 p-3 text-sm text-sky-50">
        <span className="font-semibold">Take away: </span><LinkedText text={c.takeaway} graph={graph} />
      </div>
      <p className="text-xs text-slate-400">
        A pattern is not a diagnosis. One urine result is read with the history, the examination and how the sample was collected, and is often repeated. This trainer does not suggest treatment.
      </p>
      <NodeChips ids={pattern.links} graph={graph} label="Pages for this pattern" />
    </div>
  );
}

export default function UrinalysisTrainer() {
  const graph = useGraph();
  const [index, setIndex] = useState(0);
  const [flagged, setFlagged] = useState<PadId[]>([]);
  const [chosen, setChosen] = useState<PatternId | null>(null);
  const [checked, setChecked] = useState(false);
  const [showCharts, setShowCharts] = useState(true);
  const [record, setRecord] = useState<PracticeRecord>({});
  const feedbackRef = useRef<HTMLElement>(null);
  const caseSelectId = useId();
  const groupName = useId();

  useEffect(() => { setRecord(loadRecord()); }, []);

  const c = URINE_CASES[index];
  const options = useMemo(() => patternOptions(c), [c]);
  const lines = useMemo(() => microscopyLines(c.microscopy), [c]);
  const mark = useMemo(() => markAttempt(c, flagged, chosen), [c, flagged, chosen]);
  const summary = recordSummary(record);

  const go = useCallback((i: number) => {
    setIndex((i + URINE_CASES.length) % URINE_CASES.length);
    setFlagged([]); setChosen(null); setChecked(false);
  }, []);
  const check = () => {
    if (chosen === null) return;
    setChecked(true);
    // the record keeps the FIRST check of each case
    if (record[c.id] === undefined) {
      const next = { ...record, [c.id]: mark.patternCorrect };
      setRecord(next);
      saveRecord(next);
    }
    window.setTimeout(() => feedbackRef.current?.focus(), 0);
  };
  const retry = () => { setFlagged([]); setChosen(null); setChecked(false); };
  const resetRecord = () => { setRecord({}); saveRecord({}); };
  const flag = (id: PadId, on: boolean) => setFlagged((f) => (on ? (f.indexOf(id) >= 0 ? f : f.concat(id)) : f.filter((x) => x !== id)));

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-5xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Urinalysis trainer</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Read a synthetic dipstick and microscopy report, mark the abnormal pads, then choose the pattern that fits best. Background: [[lab.urinalysis]], [[lab.urine-microscopy]] and [[proc.urine-specimen-collection]]." graph={graph} />
          </p>
          <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs font-medium text-amber-100">
            {TEACHING_BANNER} All reports are invented. Pad colors are a schematic, not any manufacturer’s chart: read a real strip against its own bottle, at the stated time.
          </p>
        </header>

        <section className={`mt-3 ${PANEL}`} aria-label="Choose a report">
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1">
              <label htmlFor={caseSelectId} className="block text-xs text-slate-400">Report</label>
              <select
                id={caseSelectId} value={index} onChange={(e) => go(Number(e.target.value))}
                className={`mt-0.5 w-full rounded-md border border-slate-600 bg-slate-900 px-2 py-1.5 text-sm text-slate-100 touch:min-h-[44px] ${FOCUS}`}
              >
                {URINE_CASES.map((u, i) => (
                  <option key={u.id} value={i}>Report {i + 1} of {URINE_CASES.length}{record[u.id] === undefined ? '' : record[u.id] ? ' (correct first time)' : ' (attempted)'}</option>
                ))}
              </select>
            </div>
            <Button variant="outline" onClick={() => go(index - 1)}>Previous</Button>
            <Button variant="outline" onClick={() => go(index + 1)}>Next</Button>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Record on this device: {summary.attempted} of {summary.total} attempted, {summary.correct} correct at the first check.{' '}
            {summary.attempted > 0 && <button type="button" onClick={resetRecord} className={`rounded-sm text-sky-300 underline underline-offset-2 touch:min-h-[44px] ${FOCUS}`}>Clear record</button>}
          </p>
        </section>

        <section className={`mt-3 ${PANEL}`} aria-label="History">
          <h2 className={HEADING}>History</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-200">{c.history}</p>
        </section>

        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <section className={PANEL} aria-label="Dipstick">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className={HEADING}>1. Dipstick: tick each abnormal pad</h2>
              <Button variant="outline" active={showCharts} aria-pressed={showCharts} onClick={() => setShowCharts((s) => !s)}>Reference chart</Button>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Each pad shows its color and its reading in words. pH and specific gravity are context: read them, do not tick them.
            </p>
            <p className="sr-only">Whole strip: {stripSummary(c.dipstick)}.</p>
            <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {PADS.map((pad) => (
                <PadRow
                  key={pad.id} pad={pad} level={c.dipstick[pad.id]} checked={checked} showChart={showCharts}
                  flagged={flagged.indexOf(pad.id) >= 0} onFlag={(on) => flag(pad.id, on)}
                  mark={mark.pads.filter((p) => p.id === pad.id)[0]}
                />
              ))}
            </ul>
          </section>

          <div className="min-w-0 space-y-3">
            <section className={PANEL} aria-label="Microscopy report">
              <h2 className={HEADING}>2. Microscopy report</h2>
              <ul className="mt-2 space-y-1 font-mono text-[13px] leading-snug text-slate-200">
                {lines.map((l) => <li key={l} className="break-words">{l}</li>)}
              </ul>
              <p className="mt-2 text-[11px] leading-snug text-slate-400">
                Limits used here: red cells up to {RBC_UPPER_NORMAL_PER_HPF} and white cells up to {WBC_UPPER_NORMAL_PER_HPF} per high-power field count as normal. Laboratories differ.
              </p>
            </section>

            <section className={PANEL} aria-label="Choose the pattern">
              <fieldset disabled={checked}>
                <legend className={HEADING}>3. Which pattern fits best?</legend>
                <div className="mt-2 space-y-1.5">
                  {options.map((id) => {
                    const p = PATTERN_BY_ID[id];
                    const on = chosen === id;
                    const right = checked && id === c.pattern;
                    const wrong = checked && on && id !== c.pattern;
                    return (
                      <label
                        key={id}
                        className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm touch:min-h-[44px] ${right ? 'border-emerald-500/70 bg-emerald-500/10' : wrong ? 'border-amber-500/70 bg-amber-500/10' : on ? 'border-sky-400 bg-sky-500/10' : 'border-slate-700 bg-slate-950/50 hover:border-slate-500'}`}
                      >
                        <input type="radio" name={groupName} className={`mt-1 h-4 w-4 shrink-0 accent-sky-500 ${FOCUS}`} checked={on} onChange={() => setChosen(id)} />
                        <span className="min-w-0">
                          <span className="block font-semibold text-white">{p.title}{right ? ' ✓ (best fit)' : wrong ? ' ✗ (your answer)' : ''}</span>
                          <span className="block text-xs text-slate-400">{p.short}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {!checked ? (
                  <>
                    <Button variant="outline" onClick={check} disabled={chosen === null} aria-disabled={chosen === null}>Check my reading</Button>
                    {chosen === null && <span className="text-xs text-slate-400">Choose a pattern to check.</span>}
                  </>
                ) : (
                  <>
                    <Button variant="outline" onClick={retry}>Try again</Button>
                    <Button variant="outline" onClick={() => go(index + 1)}>Next report</Button>
                  </>
                )}
              </div>
            </section>
          </div>
        </div>

        {checked && chosen !== null && (
          <section ref={feedbackRef} tabIndex={-1} className={`mt-3 ${PANEL} ${FOCUS}`} aria-label="Feedback" aria-live="polite">
            <h2 className={HEADING}>Feedback</h2>
            <div className="mt-2"><Feedback c={c} mark={mark} chosen={chosen} graph={graph} /></div>
            <h3 className={`mt-4 ${HEADING}`}>Pad by pad: what each detects and how it misleads</h3>
            <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
              {PADS.map((pad) => <PadExplainer key={pad.id} pad={pad} level={c.dipstick[pad.id]} graph={graph} />)}
            </div>
          </section>
        )}

        <footer className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400">
          Education only. Synthetic reports; a simplified, ordered rule set names the pattern. It does not diagnose and does not recommend treatment.
        </footer>
      </div>
    </div>
  );
}

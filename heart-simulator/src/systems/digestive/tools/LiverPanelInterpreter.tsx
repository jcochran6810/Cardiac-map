'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import {
  ALBUMIN_LOWER_G_DL, ALBUMIN_RANGE, ALBUMIN_UPPER_G_DL, ANALYTES, CASE_BY_ID, INR_RANGE, INR_UPPER, INTERVAL_NOTE, LIVER_CASES, NORMAL_PANEL,
  PATTERNS, PATTERN_BY_ID, R_CHOLESTATIC_MAX, R_HEPATOCELLULAR_MIN, SLIDER_STEPS, STORAGE_KEY, SYNTHETIC, TEACHING_BANNER,
  albuminLow, classify, drivers, flagNotes, formatAbsolute, formatMultiple, headline, inrRaised, isRaised, markAnswer, multipleToSlider,
  panelSummary, parseRecord, recordSummary, roundSig2, sliderToMultiple, syntheticDrivers,
  type BilirubinFraction, type LiverCase, type LiverPanel, type MultipleId, type PatternId, type PracticeRecord, type QuizMark,
} from '../lib/liverPanel';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3 sm:p-4';
const HEADING = 'text-sm font-semibold text-white';
const SUBHEAD = 'text-[11px] font-semibold uppercase tracking-wider text-slate-400';
const SELECT = `mt-0.5 w-full rounded-md border border-slate-600 bg-slate-900 px-2 py-1.5 text-sm text-slate-100 touch:min-h-[44px] ${FOCUS}`;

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

// ── The chart: each value as a bar on a logarithmic scale of "times the upper limit" ───────────────────────────────
const CHART = { width: 320, rowHeight: 24, top: 18, labelWidth: 62, plotRight: 262, min: 0.25, max: 100 };
const chartX = (multiple: number) => {
  const m = Math.min(CHART.max, Math.max(CHART.min, multiple));
  return CHART.labelWidth + ((Math.log(m) - Math.log(CHART.min)) / (Math.log(CHART.max) - Math.log(CHART.min))) * (CHART.plotRight - CHART.labelWidth);
};

function PanelChart({ panel }: { panel: LiverPanel }) {
  const height = CHART.top + ANALYTES.length * CHART.rowHeight + 6;
  const limitX = chartX(1);
  return (
    <svg
      viewBox={`0 0 ${CHART.width} ${height}`} role="img" className="h-auto w-full max-w-md"
      aria-label={`Bar chart on a logarithmic scale of multiples of the upper limit. ${panelSummary(panel)}.`}
    >
      {[1, 10, 100].map((t) => (
        <g key={t}>
          <line x1={chartX(t)} x2={chartX(t)} y1={CHART.top - 4} y2={height - 4} stroke={t === 1 ? '#e2e8f0' : '#475569'} strokeWidth={t === 1 ? 1.5 : 1} strokeDasharray={t === 1 ? undefined : '2 3'} />
          <text x={chartX(t)} y={10} textAnchor="middle" fontSize={9} fill={t === 1 ? '#e2e8f0' : '#94a3b8'}>{t === 1 ? 'upper limit' : `${t}×`}</text>
        </g>
      ))}
      {ANALYTES.map((a, i) => {
        const y = CHART.top + i * CHART.rowHeight;
        const v = panel[a.id];
        const raised = isRaised(v);
        const x0 = chartX(CHART.min), x1 = chartX(v);
        return (
          <g key={a.id}>
            <text x={CHART.labelWidth - 6} y={y + 15} textAnchor="end" fontSize={11} fill="#e2e8f0">{a.short}</text>
            <rect x={x0} y={y + 5} width={Math.max(2, x1 - x0)} height={13} rx={2} fill={raised ? '#f59e0b' : '#38bdf8'} />
            {/* a raised value is also marked by shape, not only by color: a tick beyond the limit line */}
            {raised && <path d={`M${limitX} ${y + 3}v17`} stroke="#0f172a" strokeWidth={1.5} />}
            <text x={CHART.plotRight + 6} y={y + 15} fontSize={11} fontWeight={raised ? 700 : 400} fill={raised ? '#fcd34d' : '#cbd5e1'}>{roundSig2(v)}×{raised ? ' ▲' : ''}</text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Controls ───────────────────────────────────────────────────────────────────────────────────────────────────────
function MultipleSlider({ id, value, onChange }: { id: MultipleId; value: number; onChange: (v: number) => void }) {
  const a = ANALYTES.filter((x) => x.id === id)[0];
  const inputId = useId();
  const raised = isRaised(value);
  const reading = `${formatMultiple(value)}, ${formatAbsolute(id, value)}${raised ? ', above the limit' : ', within the limit'}`;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <label htmlFor={inputId} className="text-sm font-medium text-slate-100">{a.title}</label>
        <output htmlFor={inputId} className={`text-xs tabular-nums ${raised ? 'font-semibold text-amber-200' : 'text-slate-300'}`}>
          {formatMultiple(value)} <span className="text-slate-400">({formatAbsolute(id, value)})</span>{raised ? ' ▲' : ''}
        </output>
      </div>
      <input
        id={inputId} type="range" min={0} max={SLIDER_STEPS} step={1} value={multipleToSlider(id, value)}
        onChange={(e) => onChange(sliderToMultiple(id, Number(e.target.value)))}
        aria-valuetext={reading}
        className={`mt-1 w-full accent-sky-500 touch:min-h-[36px] ${FOCUS}`}
      />
      <p className="text-[11px] leading-snug text-slate-400">{a.about}</p>
    </div>
  );
}

function LinearSlider({ label, value, range, onChange, reading, flagged, about }: {
  label: string; value: number; range: { min: number; max: number; step: number }; onChange: (v: number) => void; reading: string; flagged: boolean; about: string;
}) {
  const inputId = useId();
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <label htmlFor={inputId} className="text-sm font-medium text-slate-100">{label}</label>
        <output htmlFor={inputId} className={`text-xs tabular-nums ${flagged ? 'font-semibold text-amber-200' : 'text-slate-300'}`}>{reading}</output>
      </div>
      <input
        id={inputId} type="range" min={range.min} max={range.max} step={range.step} value={value}
        onChange={(e) => onChange(Math.round(Number(e.target.value) * 10) / 10)}
        aria-valuetext={reading}
        className={`mt-1 w-full accent-sky-500 touch:min-h-[36px] ${FOCUS}`}
      />
      <p className="text-[11px] leading-snug text-slate-400">{about}</p>
    </div>
  );
}

const albuminReading = (v: number) => `${v.toFixed(1)} g/dL${albuminLow(v) ? ' ▼ low' : ''}`;
const inrReading = (v: number) => `${v.toFixed(1)}${inrRaised(v) ? ' ▲ raised' : ''}`;

/** The values of a panel as a table (used where the learner reads, not sets, the values) */
function PanelTable({ panel }: { panel: LiverPanel }) {
  return (
    <table className="mt-2 w-full text-left text-xs sm:text-sm">
      <caption className="sr-only">Liver panel values</caption>
      <thead>
        <tr className="border-b border-slate-600 text-[11px] uppercase tracking-wider text-slate-400">
          <th scope="col" className="py-1 pr-2 font-semibold">Test</th>
          <th scope="col" className="py-1 pr-2 font-semibold">Result</th>
          <th scope="col" className="py-1 font-semibold">Illustrative limit</th>
        </tr>
      </thead>
      <tbody className="tabular-nums text-slate-200">
        {ANALYTES.map((a) => (
          <tr key={a.id} className="border-b border-slate-800">
            <th scope="row" className="py-1 pr-2 font-medium text-slate-100">{a.short}</th>
            <td className="py-1 pr-2">
              {formatAbsolute(a.id, panel[a.id]).replace('about ', '')} <span className="text-slate-400">({roundSig2(panel[a.id])}×)</span>
              {a.id === 'bilirubin' && isRaised(panel.bilirubin) && <span className="block text-[11px] text-slate-300">mostly {panel.bilirubinFraction}</span>}
            </td>
            <td className="py-1 text-slate-400">up to {a.upper} {a.unit}</td>
          </tr>
        ))}
        <tr className="border-b border-slate-800">
          <th scope="row" className="py-1 pr-2 font-medium text-slate-100">Albumin</th>
          <td className="py-1 pr-2">{panel.albumin.toFixed(1)} g/dL</td>
          <td className="py-1 text-slate-400">{ALBUMIN_LOWER_G_DL} to {ALBUMIN_UPPER_G_DL} g/dL</td>
        </tr>
        <tr>
          <th scope="row" className="py-1 pr-2 font-medium text-slate-100">INR</th>
          <td className="py-1 pr-2">{panel.inr.toFixed(1)}</td>
          <td className="py-1 text-slate-400">up to {INR_UPPER}</td>
        </tr>
      </tbody>
    </table>
  );
}

// ── The reading of a panel ─────────────────────────────────────────────────────────────────────────────────────────
function Reading({ panel, graph }: { panel: LiverPanel; graph: KnowledgeGraph }) {
  const c = useMemo(() => classify(panel), [panel]);
  const pattern = PATTERN_BY_ID[c.pattern];
  const synthetic = SYNTHETIC[c.synthetic];
  const notes = useMemo(() => flagNotes(panel), [panel]);
  const why = useMemo(() => drivers(panel), [panel]);
  const whySynthetic = useMemo(() => syntheticDrivers(panel), [panel]);
  const urgent = c.flags.indexOf('injury-with-raised-inr') >= 0;
  return (
    <div className="space-y-4 text-sm">
      <div>
        <h3 className={SUBHEAD}>Enzymes and bilirubin</h3>
        <p className="mt-0.5 text-base font-semibold text-white">{pattern.title}</p>
        <p className="mt-1 leading-relaxed text-slate-300"><LinkedText text={pattern.meaning} graph={graph} /></p>
        <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
          <div>
            <dt className="inline text-slate-400">R factor (ALT multiple ÷ ALP multiple): </dt>
            <dd className="inline font-semibold tabular-nums text-slate-100">{c.rFactor === null ? 'not used' : c.rFactor}</dd>
          </div>
          <div>
            <dt className="inline text-slate-400">AST:ALT ratio: </dt>
            <dd className="inline font-semibold tabular-nums text-slate-100">{c.astAltRatio === null ? 'not used' : c.astAltRatio}</dd>
          </div>
        </dl>
        <p className="mt-1 text-[11px] leading-snug text-slate-400">
          Rule used here when ALT (or AST) and ALP are both raised: R of {R_HEPATOCELLULAR_MIN} or more is hepatocellular, {R_CHOLESTATIC_MAX} or less is cholestatic, in between is mixed.
        </p>
      </div>

      <div>
        <h3 className={HEADING}>Which values drove this reading</h3>
        <div className="mt-1"><LinkedBullets items={why} graph={graph} /></div>
      </div>

      {notes.length > 0 && (
        <div className={urgent ? 'rounded-lg border border-rose-400/70 bg-rose-500/10 p-3' : ''}>
          <h3 className={HEADING}>{urgent ? 'Warning pattern and other reading points' : 'Other reading points'}</h3>
          <div className="mt-1"><LinkedBullets items={notes} graph={graph} /></div>
        </div>
      )}

      <div>
        <h3 className={HEADING}>Common causes of this pattern to consider</h3>
        <div className="mt-1"><LinkedBullets items={pattern.causes} graph={graph} /></div>
        <p className="mt-2 leading-relaxed text-slate-300"><span className="font-semibold text-slate-100">What is looked at next: </span><LinkedText text={pattern.next} graph={graph} /></p>
        <NodeChips ids={pattern.links} graph={graph} label="Pages for this pattern" />
      </div>

      <div className="border-t border-slate-700 pt-3">
        <h3 className={SUBHEAD}>Synthetic function (albumin and INR)</h3>
        <p className="mt-0.5 text-base font-semibold text-white">{synthetic.title}</p>
        <div className="mt-1"><LinkedBullets items={whySynthetic} graph={graph} /></div>
        <p className="mt-2 leading-relaxed text-slate-300"><LinkedText text={synthetic.meaning} graph={graph} /></p>
        {synthetic.causes.length > 0 && (
          <>
            <h4 className={`mt-2 ${SUBHEAD}`}>Causes to consider, liver and not</h4>
            <div className="mt-1"><LinkedBullets items={synthetic.causes} graph={graph} /></div>
          </>
        )}
        <NodeChips ids={['lab.albumin', 'lab.pt-inr', 'phys.liver-metabolism']} graph={graph} label="Read more" />
      </div>

      <p className="text-xs text-slate-400">
        A pattern is not a diagnosis. It narrows a list of causes, which is then worked through with the history, the examination, repeat tests and imaging. This tool does not suggest treatment.
      </p>
    </div>
  );
}

// ── Explore mode ───────────────────────────────────────────────────────────────────────────────────────────────────
function Explore({ graph }: { graph: KnowledgeGraph }) {
  const [panel, setPanel] = useState<LiverPanel>(NORMAL_PANEL);
  const [caseId, setCaseId] = useState('');
  const selectId = useId();
  const fractionName = useId();
  const loaded: LiverCase | undefined = caseId ? CASE_BY_ID[caseId] : undefined;

  const set = (patch: Partial<LiverPanel>) => { setPanel((p) => ({ ...p, ...patch })); setCaseId(''); };
  const load = (id: string) => {
    setCaseId(id);
    if (CASE_BY_ID[id]) setPanel(CASE_BY_ID[id].panel);
  };
  const reset = () => { setPanel(NORMAL_PANEL); setCaseId(''); };
  const fractions: { id: BilirubinFraction; label: string }[] = [
    { id: 'unconjugated', label: 'Mostly unconjugated (indirect)' },
    { id: 'conjugated', label: 'Mostly conjugated (direct)' },
  ];

  return (
    <>
      <section className={`mt-3 ${PANEL}`} aria-label="Load a synthetic panel">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1 basis-56">
            <label htmlFor={selectId} className="block text-xs text-slate-400">Load a synthetic panel (optional)</label>
            <select id={selectId} value={caseId} onChange={(e) => load(e.target.value)} className={SELECT}>
              <option value="">Your own values</option>
              {LIVER_CASES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <Button variant="outline" onClick={reset}>Reset to normal</Button>
        </div>
        {loaded && (
          <div className="mt-2 text-sm leading-relaxed">
            <p className="text-slate-200"><span className="font-semibold text-white">Invented history: </span>{loaded.history}</p>
            <p className="mt-1 rounded-lg border border-sky-500/50 bg-sky-500/10 p-2 text-sky-50"><span className="font-semibold">Take away: </span><LinkedText text={loaded.takeaway} graph={graph} /></p>
          </div>
        )}
      </section>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <section className={PANEL} aria-label="Set the values">
          <h2 className={HEADING}>Set the values</h2>
          <p className="mt-1 text-xs text-slate-400">
            Enzymes and bilirubin are set as multiples of an illustrative upper limit, on a scale that stretches (logarithmic) so small and very large rises both fit. ▲ marks a value above its limit, ▼ one below.
          </p>
          <div className="mt-3 space-y-4">
            {ANALYTES.map((a) => (
              <React.Fragment key={a.id}>
                <MultipleSlider id={a.id} value={panel[a.id]} onChange={(v) => set({ [a.id]: v } as Partial<LiverPanel>)} />
                {a.id === 'bilirubin' && (
                  <fieldset>
                    <legend className="text-sm font-medium text-slate-100">Bilirubin fraction</legend>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                      {fractions.map((f) => (
                        <label key={f.id} className="flex cursor-pointer items-center gap-1.5 text-sm text-slate-200 touch:min-h-[44px]">
                          <input
                            type="radio" name={fractionName} className={`h-4 w-4 accent-sky-500 ${FOCUS}`}
                            checked={panel.bilirubinFraction === f.id} onChange={() => set({ bilirubinFraction: f.id })}
                          />
                          {f.label}
                        </label>
                      ))}
                    </div>
                    <p className="text-[11px] leading-snug text-slate-400">Only matters when bilirubin is above its limit. Laboratories report the direct fraction; here it is a simple either-or.</p>
                  </fieldset>
                )}
              </React.Fragment>
            ))}
            <LinearSlider
              label="Albumin" value={panel.albumin} range={ALBUMIN_RANGE} onChange={(v) => set({ albumin: v })} reading={albuminReading(panel.albumin)} flagged={albuminLow(panel.albumin)}
              about={`The main blood protein, made only by the liver. It lasts about three weeks, so it falls slowly. Illustrative interval ${ALBUMIN_LOWER_G_DL} to ${ALBUMIN_UPPER_G_DL} g/dL.`}
            />
            <LinearSlider
              label="INR (from the prothrombin time)" value={panel.inr} range={INR_RANGE} onChange={(v) => set({ inr: v })} reading={inrReading(panel.inr)} flagged={inrRaised(panel.inr)}
              about={`How long blood takes to clot, as a ratio. It depends on clotting factors the liver makes, some of which last only hours. Illustrative limit up to ${INR_UPPER} without an anticoagulant.`}
            />
          </div>
        </section>

        <section className={`min-w-0 ${PANEL}`} aria-label="Reading of the panel">
          <h2 className={HEADING}>Reading</h2>
          <p className="sr-only" aria-live="polite">{headline(panel)}</p>
          <div className="mt-2"><PanelChart panel={panel} /></div>
          <p className="mb-3 mt-1 text-xs tabular-nums text-slate-300">
            Albumin {albuminReading(panel.albumin)} · INR {inrReading(panel.inr)}
          </p>
          <Reading panel={panel} graph={graph} />
        </section>
      </div>
    </>
  );
}

// ── Quiz mode ──────────────────────────────────────────────────────────────────────────────────────────────────────
function QuizFeedback({ c, mark, chosen, graph }: { c: LiverCase; mark: QuizMark; chosen: PatternId; graph: KnowledgeGraph }) {
  return (
    <div className="space-y-3">
      <div className={`rounded-lg border p-3 text-sm ${mark.correct ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-100' : 'border-amber-500/60 bg-amber-500/10 text-amber-100'}`}>
        <p className="font-semibold">
          {mark.patternCorrect ? '✓ Pattern correct: ' : `✗ You chose “${PATTERN_BY_ID[chosen].title}”. The rules give: `}{PATTERN_BY_ID[mark.expectedPattern].title}.
        </p>
        <p className="mt-1 font-semibold">
          {mark.syntheticCorrect ? '✓ Synthetic markers correct: ' : '✗ Synthetic markers: '}
          {mark.expectedSyntheticAbnormal ? 'at least one of albumin and INR is outside its limit.' : 'albumin and INR are both within their limits.'}
        </p>
      </div>
      <div className="rounded-lg border border-sky-500/50 bg-sky-500/10 p-3 text-sm text-sky-50">
        <span className="font-semibold">Take away: </span><LinkedText text={c.takeaway} graph={graph} />
      </div>
      <Reading panel={c.panel} graph={graph} />
    </div>
  );
}

function Quiz({ graph }: { graph: KnowledgeGraph }) {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<PatternId | null>(null);
  const [synthetic, setSynthetic] = useState<boolean | null>(null);
  const [checked, setChecked] = useState(false);
  const [record, setRecord] = useState<PracticeRecord>({});
  const feedbackRef = useRef<HTMLElement>(null);
  const selectId = useId();
  const patternName = useId();
  const syntheticName = useId();

  useEffect(() => { setRecord(loadRecord()); }, []);

  const c = LIVER_CASES[index];
  const mark = useMemo(() => markAnswer(c, chosen, synthetic), [c, chosen, synthetic]);
  const summary = recordSummary(record);
  const ready = chosen !== null && synthetic !== null;

  const clear = () => { setChosen(null); setSynthetic(null); setChecked(false); };
  const go = useCallback((i: number) => {
    setIndex((i + LIVER_CASES.length) % LIVER_CASES.length);
    setChosen(null); setSynthetic(null); setChecked(false);
  }, []);
  const check = () => {
    if (!ready) return;
    setChecked(true);
    // the record keeps the FIRST check of each panel
    if (record[c.id] === undefined) {
      const next = { ...record, [c.id]: mark.correct };
      setRecord(next);
      saveRecord(next);
    }
    window.setTimeout(() => feedbackRef.current?.focus(), 0);
  };
  const resetRecord = () => { setRecord({}); saveRecord({}); };
  const optionClass = (on: boolean, right: boolean, wrong: boolean) =>
    `flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm touch:min-h-[44px] ${right ? 'border-emerald-500/70 bg-emerald-500/10' : wrong ? 'border-amber-500/70 bg-amber-500/10' : on ? 'border-sky-400 bg-sky-500/10' : 'border-slate-700 bg-slate-950/50 hover:border-slate-500'}`;
  const syntheticOptions: { value: boolean; label: string }[] = [
    { value: false, label: 'No: both are within their limits' },
    { value: true, label: 'Yes: albumin is low, the INR is raised, or both' },
  ];

  return (
    <>
      <section className={`mt-3 ${PANEL}`} aria-label="Choose a panel">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1 basis-56">
            <label htmlFor={selectId} className="block text-xs text-slate-400">Panel</label>
            <select id={selectId} value={index} onChange={(e) => go(Number(e.target.value))} className={SELECT}>
              {LIVER_CASES.map((k, i) => (
                <option key={k.id} value={i}>Panel {i + 1} of {LIVER_CASES.length}{record[k.id] === undefined ? '' : record[k.id] ? ' (correct first time)' : ' (attempted)'}</option>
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

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <section className={`min-w-0 ${PANEL}`} aria-label="History and panel">
          <h2 className={HEADING}>Invented history</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-200">{c.history}</p>
          <h2 className={`mt-3 ${HEADING}`}>Liver panel</h2>
          <PanelTable panel={c.panel} />
          <div className="mt-2"><PanelChart panel={c.panel} /></div>
        </section>

        <section className={`min-w-0 ${PANEL}`} aria-label="Your reading">
          <fieldset disabled={checked}>
            <legend className={HEADING}>1. Which pattern do the enzymes and bilirubin make?</legend>
            <div className="mt-2 space-y-1.5">
              {PATTERNS.map((p) => {
                const on = chosen === p.id;
                const right = checked && p.id === mark.expectedPattern;
                const wrong = checked && on && !right;
                return (
                  <label key={p.id} className={optionClass(on, right, wrong)}>
                    <input type="radio" name={patternName} className={`mt-1 h-4 w-4 shrink-0 accent-sky-500 ${FOCUS}`} checked={on} onChange={() => setChosen(p.id)} />
                    <span className="min-w-0">
                      <span className="block font-semibold text-white">{p.title}{right ? ' ✓ (the rules give this)' : wrong ? ' ✗ (your answer)' : ''}</span>
                      <span className="block text-xs text-slate-400">{p.short}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <fieldset disabled={checked} className="mt-4">
            <legend className={HEADING}>2. Is a marker of synthetic function (albumin, INR) abnormal?</legend>
            <div className="mt-2 space-y-1.5">
              {syntheticOptions.map((o) => {
                const on = synthetic === o.value;
                const right = checked && o.value === mark.expectedSyntheticAbnormal;
                const wrong = checked && on && !right;
                return (
                  <label key={String(o.value)} className={optionClass(on, right, wrong)}>
                    <input type="radio" name={syntheticName} className={`mt-1 h-4 w-4 shrink-0 accent-sky-500 ${FOCUS}`} checked={on} onChange={() => setSynthetic(o.value)} />
                    <span className="min-w-0 font-semibold text-white">{o.label}{right ? ' ✓' : wrong ? ' ✗ (your answer)' : ''}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {!checked ? (
              <>
                <Button variant="outline" onClick={check} disabled={!ready} aria-disabled={!ready}>Check my reading</Button>
                {!ready && <span className="text-xs text-slate-400">Answer both questions to check.</span>}
              </>
            ) : (
              <>
                <Button variant="outline" onClick={clear}>Try again</Button>
                <Button variant="outline" onClick={() => go(index + 1)}>Next panel</Button>
              </>
            )}
          </div>
        </section>
      </div>

      {checked && chosen !== null && (
        <section ref={feedbackRef} tabIndex={-1} className={`mt-3 ${PANEL} ${FOCUS}`} aria-label="Feedback" aria-live="polite">
          <h2 className={HEADING}>Feedback</h2>
          <div className="mt-2"><QuizFeedback c={c} mark={mark} chosen={chosen} graph={graph} /></div>
        </section>
      )}
    </>
  );
}

export default function LiverPanelInterpreter() {
  const graph = useGraph();
  const [mode, setMode] = useState<'explore' | 'quiz'>('explore');

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-5xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Liver panel interpreter</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Set the liver tests, or load an invented panel, and see which pattern the rules name and why. Background: [[panel.liver]], [[phys.liver-metabolism]] and [[phys.bilirubin-metabolism]]." graph={graph} />
          </p>
          <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs font-medium text-amber-100">
            {TEACHING_BANNER} {INTERVAL_NOTE} All panels and histories are invented.
          </p>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Mode">
            <Button variant="outline" active={mode === 'explore'} aria-pressed={mode === 'explore'} onClick={() => setMode('explore')}>Explore</Button>
            <Button variant="outline" active={mode === 'quiz'} aria-pressed={mode === 'quiz'} onClick={() => setMode('quiz')}>Quiz</Button>
          </div>
        </header>

        {mode === 'explore' ? <Explore graph={graph} /> : <Quiz graph={graph} />}

        <footer className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400">
          Education only. Synthetic panels; a simplified, ordered rule set names the pattern. It does not diagnose, and it does not recommend treatment.
        </footer>
      </div>
    </div>
  );
}

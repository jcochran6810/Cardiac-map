'use client';

import React, { useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  CONDITIONS, CONDITION_BY_ID, DETECTION_THRESHOLD, DRAWN_ENZYMES, DRAWN_RECEPTORS, DRAWN_VESICLES,
  PATTERN_LABEL, PATTERN_MEANING, PROTOCOLS, PROTOCOL_ORDER, SEVERITIES, SEVERITY_LABEL, SITE_LABEL,
  buildState, runProtocol, summarise, synapseView,
  type ConditionId, type ProtocolId, type Severity, type SynapseView,
} from '../lib/neuromuscularJunction';

const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

/* colours checked for separation; every mark is also labelled in words */
const C_ACH = '#38bdf8';
const C_OPEN = '#4ade80';
const C_BLOCKED = '#f59e0b';
const C_MISSING = '#475569';
const C_BAR = '#38bdf8';

const C_ENZYME = '#a78bfa';
const C_NOTE = '#94a3b8';
const C_WARN = '#fbbf24';

/** The fixed part of the drawing's text alternative: what is drawn, in the order the events happen. */
const SYNAPSE_ORDER = 'Schematic of one neuromuscular junction, top to bottom, numbered in the order of events. 1: the nerve impulse arrives down the axon. 2: calcium enters the nerve terminal through voltage-gated channels. 3: vesicles fuse with the terminal membrane and release acetylcholine into the cleft. 4: acetylcholine opens receptors on the folded muscle membrane; sodium flows into the muscle fibre and a little potassium flows out, giving the end-plate potential. 5: acetylcholinesterase in the cleft breaks acetylcholine down.';

/** A labelled schematic of one junction, drawn from the model's own counts so the picture always matches the numbers. */
function SynapseDrawing({ view }: { view: SynapseView }) {
  const arrowId = `nmj-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const text = (x: number, y: number, t: string, fill = C_NOTE, anchor: 'start' | 'middle' | 'end' = 'start') =>
    <text x={x} y={y} fontSize={6} fill={fill} textAnchor={anchor}>{t}</text>;
  const arrow = (x1: number, y1: number, x2: number, y2: number, color: string, dashed = false) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.4} strokeDasharray={dashed ? '2 2' : undefined} markerEnd={`url(#${arrowId}-${color.slice(1)})`} />
  );
  // vesicles: two rows of four; the row docked at the membrane releases first
  const COLS = DRAWN_VESICLES / 2;
  const colX = (c: number) => 40 + c * 40;
  const vesicles: React.ReactNode[] = [];
  const sites: React.ReactNode[] = [];
  for (let i = 0; i < DRAWN_VESICLES; i++) {
    const released = i < view.vesiclesReleasing;
    const docked = i < COLS;
    const cx = colX(i % COLS), cy = docked ? 51 : 34;
    vesicles.push(
      <circle key={`v${i}`} cx={cx} cy={cy} r={5.5}
        fill={released ? C_ACH : 'none'} fillOpacity={0.85} stroke={released ? C_ACH : C_MISSING} strokeWidth={1.4}
        strokeDasharray={released ? undefined : '2 2'} />,
    );
    if (docked) {
      // release site on the terminal membrane under each docked vesicle
      sites.push(released
        ? <path key={`s${i}`} d={`M${cx - 4} 62 Q${cx} 67 ${cx + 4} 62`} fill="none" stroke={C_ACH} strokeWidth={1.4} />
        : view.releaseSitesDisabled
          ? <path key={`s${i}`} d={`M${cx - 3} 59 l6 6 M${cx + 3} 59 l-6 6`} fill="none" stroke={C_WARN} strokeWidth={1.4} />
          : null);
    }
  }
  const ach: React.ReactNode[] = [];
  for (let i = 0; i < view.vesiclesReleasing; i++) {
    ach.push(<circle key={`a${i}`} cx={colX(i % COLS) + (i < COLS ? -5 : 6)} cy={i < COLS ? 76 : 80.5} r={2.6} fill={C_ACH} />);
  }
  const enzymes: React.ReactNode[] = [];
  for (let i = 0; i < DRAWN_ENZYMES; i++) {
    const active = i < view.enzymesActive;
    enzymes.push(
      <path key={`e${i}`} d={`M${26 + i * 36} 83 l5 3 l-5 3`} fill="none" stroke={active ? C_ENZYME : C_MISSING}
        strokeWidth={1.6} strokeDasharray={active ? undefined : '2 2'} />,
    );
  }
  // muscle membrane with junctional folds; one receptor on each crest
  const recX = (i: number) => 19 + i * 18;
  let membrane = 'M2 96';
  for (let i = 0; i < DRAWN_RECEPTORS; i++) {
    const x = recX(i);
    membrane += ` L${x - 6} 96 L${x + 6} 96`;
    if (i < DRAWN_RECEPTORS - 1) membrane += ` C${x + 7} 108 ${x + 11} 108 ${x + 12} 96`;
  }
  membrane += ' L198 96';
  const receptors: React.ReactNode[] = [];
  for (let i = 0; i < DRAWN_RECEPTORS; i++) {
    const x = recX(i);
    let fill = C_OPEN, state = 'open';
    if (i >= view.receptorsOpen + view.receptorsBlocked) { fill = C_MISSING; state = 'missing'; }
    else if (i >= view.receptorsOpen) { fill = C_BLOCKED; state = 'blocked'; }
    receptors.push(
      <g key={`r${i}`}>
        <rect x={x - 4.5} y={90} width={9} height={11} rx={2} fill={state === 'missing' ? '#0b1220' : fill}
          stroke={fill} strokeWidth={1.4} strokeDasharray={state === 'missing' ? '2 2' : undefined} />
        {view.depolarisingAgent && state === 'open' && <circle cx={x} cy={86.5} r={2.6} fill={C_BLOCKED} />}
      </g>,
    );
  }
  const open = view.receptorsOpen;
  return (
    <svg viewBox="0 0 200 150" className="w-full h-auto" role="img" aria-label={`${SYNAPSE_ORDER} ${view.description}`}>
      <defs>
        {[C_NOTE, C_MISSING, C_OPEN, C_WARN, '#e2e8f0'].map((c) => (
          <marker key={c} id={`${arrowId}-${c.slice(1)}`} viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0 0L6 3L0 6Z" fill={c} />
          </marker>
        ))}
      </defs>
      {/* muscle fibre below the folded membrane */}
      <path d={`${membrane} L198 148 L2 148 Z`} fill="#0b1220" stroke="none" />
      {/* axon and nerve terminal */}
      <path d="M86 0 L86 12 C60 14 14 18 12 44 C12 58 20 62 30 62 L170 62 C180 62 188 58 188 44 C186 18 140 14 114 12 L114 0" fill="#0b1220" stroke="#64748b" strokeWidth={1.2} />
      <path d={membrane} fill="none" stroke="#64748b" strokeWidth={1.2} />
      {/* 1: the impulse travels down the axon into the terminal */}
      {arrow(100, 1, 100, 13, '#e2e8f0')}
      {text(118, 8, '1 nerve impulse')}
      {/* 2: calcium enters the terminal through voltage-gated channels in its membrane */}
      <path d="M52 12.6 l3.6 5 M59 11.6 l3.6 5" fill="none" stroke={view.calciumEntryReduced ? C_WARN : '#e2e8f0'} strokeWidth={1.6} />
      {arrow(59, 3, 57.5, 24, view.calciumEntryReduced ? C_MISSING : '#e2e8f0', view.calciumEntryReduced)}
      {text(50, 8, view.calciumEntryReduced ? '2 less Ca²⁺ enters' : '2 Ca²⁺ enters', view.calciumEntryReduced ? C_WARN : C_NOTE, 'end')}
      {text(100, 24, 'nerve terminal', '#64748b', 'middle')}
      {vesicles}{sites}
      {/* 3: acetylcholine crosses the cleft; 5: the enzyme in the cleft breaks it down */}
      {text(4, 72, view.releaseSitesDisabled ? '3 release blocked' : '3 ACh released', view.releaseSitesDisabled ? C_WARN : C_NOTE)}
      {text(196, 72, view.transmitterLingers ? '5 enzyme blocked: ACh stays' : '5 enzyme clears ACh', view.transmitterLingers ? C_WARN : C_NOTE, 'end')}
      {ach}{enzymes}{receptors}
      {/* 4: open receptors let sodium into the muscle fibre and a little potassium out */}
      {open >= 1 && <>{arrow(recX(0), 104, recX(0), 118, C_OPEN)}{text(4, 126, 'Na⁺ in', C_OPEN)}</>}
      {open >= 2 && <>
        {arrow(recX(open - 1), 118, recX(open - 1), 105, C_NOTE)}
        {open - 1 >= 8 ? text(recX(open - 1) + 4, 126, 'K⁺ out (less)', C_NOTE, 'end') : text(recX(open - 1) - 4, 126, 'K⁺ out (less)', C_NOTE)}
      </>}
      {text(4, 136, open >= 1 ? '4 ACh opens receptors' : '4 no receptor free to open', open >= 1 ? C_NOTE : C_WARN)}
      {view.depolarisingAgent && text(196, 136, 'held open and depolarised', C_WARN, 'end')}
      {text(100, 146, 'muscle fibre (folded end plate): end-plate potential', '#64748b', 'middle')}
    </svg>
  );
}

/** A simple SVG bar chart of the response to each stimulus, with a text alternative. */
function ResponseChart({ values, label, baseline }: { values: number[]; label: string; baseline?: number }) {
  const w = 300, h = 96, pad = 16;
  const n = values.length;
  const bw = (w - pad * 2) / n;
  const y = (v: number) => h - pad - v * (h - pad * 2);
  const words = values.map((v, i) => `${i + 1}: ${Math.round(v * 100)}%`).join(', ');
  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" role="img" aria-label={`${label}. Response to each stimulus as a percentage of the healthy maximum: ${words}.`}>
        <line x1={pad} y1={y(0)} x2={w - pad} y2={y(0)} stroke="#334155" strokeWidth={1} />
        {typeof baseline === 'number' && baseline > DETECTION_THRESHOLD && (
          <line x1={pad} y1={y(baseline)} x2={w - pad} y2={y(baseline)} stroke="#64748b" strokeWidth={0.75} strokeDasharray="3 3" />
        )}
        {values.map((v, i) => (
          <rect key={i} x={pad + i * bw + bw * 0.15} y={y(v)} width={bw * 0.7} height={Math.max(0.5, y(0) - y(v))}
            fill={v < DETECTION_THRESHOLD ? C_MISSING : C_BAR} rx={1} />
        ))}
        <text x={pad} y={y(1) - 2} fontSize="7" fill="#64748b">100%</text>
      </svg>
    </figure>
  );
}

function tofText(ratio: number | null, count: number): string {
  if (count < 4) return `${count} of 4 responses present`;
  return ratio === null ? '—' : `ratio ${ratio.toFixed(2)} (fourth ÷ first)`;
}

export default function NeuromuscularJunctionLab() {
  const graph = useGraph();
  const [active, setActive] = useState<ConditionId[]>([]);
  const [severity, setSeverity] = useState<Severity>('moderate');
  const [protocol, setProtocol] = useState<ProtocolId>('slow');
  const headingId = useId();

  const state = useMemo(() => buildState(active, severity), [active, severity]);
  const view = useMemo(() => synapseView(state), [state]);
  const summary = useMemo(() => summarise(state), [state]);
  const train = useMemo(() => runProtocol(state, protocol), [state, protocol]);

  const toggle = (id: ConditionId) =>
    setActive((a) => (a.indexOf(id) >= 0 ? a.filter((x) => x !== id) : a.concat(id)));

  const anySeverity = active.some((id) => CONDITION_BY_ID[id].usesSeverity);
  const selected = active.map((id) => CONDITION_BY_ID[id]);

  return (
    <div className="text-slate-200">
      <p role="note" className="mb-3 rounded-lg border border-amber-500/60 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
        {BANNER}
      </p>
      <p className="mb-4 max-w-3xl text-sm text-slate-300">
        <LinkedText graph={graph} text="Change what happens at the [[anat.neuromuscular-junction|nerve–muscle synapse]] and watch how the muscle responds to repeated stimulation. Background: [[phys.neuromuscular-transmission]] and [[anat.motor-unit]]." />
      </p>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
        {/* ── controls ── */}
        <div className="space-y-4">
          <fieldset className="space-y-2 rounded-xl border border-slate-600 bg-cardiac-panel p-3">
            <legend className="px-1 text-sm font-semibold text-white">What is affected</legend>
            {CONDITIONS.map((c) => {
              const on = active.indexOf(c.id) >= 0;
              return (
                <label key={c.id} className="flex cursor-pointer items-start gap-2 rounded-md px-1 py-1.5 text-sm hover:bg-slate-800/60">
                  <input type="checkbox" className="mt-0.5 h-4 w-4 accent-sky-500" checked={on} onChange={() => toggle(c.id)} />
                  <span>
                    <span className="font-medium text-slate-100">{c.label}</span>
                    <span className="block text-xs text-slate-400">{SITE_LABEL[c.site]} · {c.change}</span>
                  </span>
                </label>
              );
            })}
            <div className="flex flex-wrap gap-2 pt-1">
              <Button variant="outline" onClick={() => setActive([])} aria-label="Reset to a normal junction">Reset to normal</Button>
            </div>
          </fieldset>

          <div className="rounded-xl border border-slate-600 bg-cardiac-panel p-3">
            <div className="text-sm font-semibold text-white">How strong is the effect?</div>
            <div className="mt-2 flex gap-1.5" role="group" aria-label="Effect strength">
              {SEVERITIES.map((s) => (
                <Button key={s} variant="outline" active={severity === s} aria-pressed={severity === s}
                  disabled={!anySeverity} onClick={() => setSeverity(s)}>{SEVERITY_LABEL[s]}</Button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              {anySeverity ? 'Applies to the receptor, release and enzyme changes. The cholinesterase inhibitor is a fixed, partial dose.' : 'Switch on a condition to set its strength.'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-600 bg-cardiac-panel p-3">
            <div className="text-sm font-semibold text-white">Stimulation</div>
            <div className="mt-2 flex flex-col gap-1.5" role="group" aria-label="Stimulation protocol">
              {PROTOCOL_ORDER.map((id) => (
                <Button key={id} variant="outline" active={protocol === id} aria-pressed={protocol === id}
                  className="justify-start text-left" onClick={() => setProtocol(id)}>
                  <span className="font-medium">{PROTOCOLS[id].title}</span>
                  <span className="ml-1 text-xs text-slate-400">({PROTOCOLS[id].short})</span>
                </Button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-300"><LinkedText graph={graph} text={PROTOCOLS[protocol].what} /></p>
          </div>
        </div>

        {/* ── output ── */}
        <div className="min-w-0 space-y-4">
          <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-labelledby={headingId}>
            <h3 id={headingId} className="text-sm font-semibold text-white">The junction now</h3>
            <div className="mt-2 grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem]">
              <SynapseDrawing view={view} />
              <ul className="space-y-1 text-xs text-slate-300" aria-hidden>
                <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full" style={{ background: C_ACH }} />Acetylcholine released</li>
                <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm" style={{ background: C_OPEN }} />Receptor free to open</li>
                <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm" style={{ background: C_BLOCKED }} />Receptor blocked / held open</li>
                <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm border border-slate-500" style={{ background: 'transparent' }} />Receptor missing</li>
                <li className="flex items-center gap-1.5"><span className="h-3 w-3" style={{ color: '#a78bfa' }}>▸</span>Working enzyme</li>
                <li className="flex items-center gap-1.5"><span className="h-3 w-3" style={{ color: C_OPEN }}>↓</span>Ion flow through open receptors</li>
                <li className="flex items-center gap-1.5"><span className="h-3 w-3" style={{ color: C_WARN }}>✕</span>Amber: where a disorder or drug acts</li>
              </ul>
            </div>
            <p className="mt-1 text-xs text-slate-400">{view.description}</p>
          </section>

          <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Response to stimulation">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">{PROTOCOLS[protocol].title}</h3>
              <span className="text-xs text-slate-400">response as % of the healthy maximum</span>
            </div>
            <div className="mt-2">
              <ResponseChart values={train.responses} label={PROTOCOLS[protocol].title}
                baseline={protocol === 'fast' ? train.responses[0] : undefined} />
            </div>
            <dl className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                <dt className="text-slate-400">Slow decrement</dt>
                <dd className="tabular-nums text-white">{summary.slow.decrementPercent === null ? 'no response' : `${Math.round(summary.slow.decrementPercent)}%`}</dd>
              </div>
              <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                <dt className="text-slate-400">Fast change</dt>
                <dd className="tabular-nums text-white">{summary.fast.changePercent === null ? 'no response' : `${summary.fast.changePercent > 0 ? '+' : ''}${Math.round(summary.fast.changePercent)}%`}</dd>
              </div>
              <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                <dt className="text-slate-400">Train-of-four</dt>
                <dd className="tabular-nums text-white">{tofText(summary.tof.ratio, summary.tof.count)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-live="polite" aria-label="Pattern">
            <h3 className="text-sm font-semibold text-white">{PATTERN_LABEL[summary.pattern]}{summary.tof.fade ? ' — fade present' : ''}</h3>
            <p className="mt-1 text-sm text-slate-300">{PATTERN_MEANING[summary.pattern]}</p>
          </section>

          {selected.length > 0 && (
            <section className="space-y-3" aria-label="Explanations">
              {selected.map((c) => (
                <article key={c.id} className="rounded-xl border border-slate-600 bg-cardiac-panel p-3">
                  <h3 className="text-sm font-semibold text-white">{c.title}</h3>
                  <p className="mt-1 text-sm text-slate-300"><LinkedText graph={graph} text={c.mechanism} /></p>
                  <p className="mt-2 text-sm text-slate-300"><span className="font-medium text-slate-100">On stimulation: </span><LinkedText graph={graph} text={c.onStimulation} /></p>
                  <h4 className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">At the bedside</h4>
                  <div className="mt-1 text-sm"><LinkedBullets graph={graph} items={c.bedside} /></div>
                  <NodeChips graph={graph} label="See also" ids={[c.linkId].concat(c.seeAlso)} />
                </article>
              ))}
            </section>
          )}
        </div>
      </div>

      <footer className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400">
        Education only. The response curves are illustrative shapes from a deterministic model, not predictions for any
        patient, drug or monitor. This tool gives no drug doses and must not guide reversal, extubation or any treatment
        decision.
      </footer>
    </div>
  );
}

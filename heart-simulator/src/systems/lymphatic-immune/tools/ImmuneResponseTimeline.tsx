'use client';

import React, { useEffect, useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips, NodeLink } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  FEVER_THRESHOLD_C, MODEL_LIMITS, SCENARIOS, SCENARIO_BY_ID, TIMELINE_HOURS, TOOL_SOURCES, TRACES,
  captionAt, cellActivity, compareSentences, describeScene, formatTime, hoursToPosition, levelWord, positionToHours, sampleAt,
  scenarioCurve, summarize,
  type CellActivity, type CellId, type Sample, type ScenarioId, type TraceId,
} from '../lib/immuneResponse';

// Trace colors (each strip is also labelled in words, and the comparison line is dashed, so color is never the only cue)
const TRACE_COLOR: Record<TraceId, string> = {
  pathogen: '#fb7185', innate: '#a78bfa', cytokines: '#fbbf24', tcells: '#38bdf8', igm: '#2dd4bf', igg: '#a3e635',
};
const COMPARE_COLOR = '#e2e8f0';
const CELL_COLOR: Record<CellId, string> = {
  barrier: '#94a3b8', pathogen: '#fb7185', macrophage: '#f59e0b', neutrophil: '#a78bfa', dendritic: '#34d399',
  tcell: '#38bdf8', plasma: '#f472b6', igm: '#2dd4bf', igg: '#a3e635', memory: '#e2e8f0',
};

/** size of each symbol in the key under the drawing, relative to its size in the drawing */
const KEY_SCALE: Record<CellId, number> = {
  barrier: 0.85, pathogen: 1.9, macrophage: 0.55, neutrophil: 1.3, dendritic: 1.1, tcell: 1.5, plasma: 1.4, igm: 1.5, igg: 1.5, memory: 1.7,
};

const SLIDER_STEPS = 1000;
const PLAY_TICK_MS = 60;
const PLAY_STEP = 4; // slider steps per tick: the whole course in about 15 s
const CHART_POINTS = 240;
const AXIS_TICKS: { hours: number; label: string }[] = [
  { hours: 6, label: '6 h' }, { hours: 24, label: 'day 1' }, { hours: 72, label: '3' }, { hours: 168, label: '7' },
  { hours: 336, label: '14' }, { hours: 504, label: '21' }, { hours: 672, label: '28' },
];

/**
 * Fixed, repeatable scatter of positions for the drawing (a tiny linear congruential generator; no randomness at run time).
 * Symbols of one kind are kept at least `gap` apart so that two of them never sit on top of each other and read as one odd shape.
 */
function scatter(count: number, seed: number, x0: number, y0: number, w: number, h: number, gap: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  let s = seed;
  const next = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const nearest = (p: { x: number; y: number }) => out.reduce((m, q) => Math.min(m, Math.hypot(p.x - q.x, p.y - q.y)), Infinity);
  for (let i = 0; i < count; i++) {
    // take the first candidate that is far enough from the earlier ones; if none of 60 is, take the most isolated one
    let best = { x: x0 + next() * w, y: y0 + next() * h };
    for (let tries = 1; tries < 60 && nearest(best) < gap; tries++) {
      const candidate = { x: x0 + next() * w, y: y0 + next() * h };
      if (nearest(candidate) > nearest(best)) best = candidate;
    }
    out.push(best);
  }
  return out;
}
const POS = {
  pathogen: scatter(24, 7, 14, 40, 172, 92, 10),
  neutrophil: scatter(10, 19, 18, 46, 164, 84, 13),
  cytokine: scatter(12, 31, 20, 40, 160, 90, 8),
  tissueT: scatter(6, 43, 24, 48, 150, 80, 12),
  igm: scatter(5, 59, 22, 44, 156, 84, 14),
  igg: scatter(9, 71, 18, 42, 164, 90, 12),
  nodeT: scatter(8, 83, 236, 62, 60, 34, 10),
  nodePlasma: scatter(6, 97, 236, 100, 60, 24, 12),
  nodeMemory: scatter(6, 113, 238, 128, 56, 18, 9.5),
};
/**
 * How many symbols to draw. Nothing is drawn until `present` is true: the drawing shows a cell or an antibody only when the
 * list under it (and the drawing's text alternative) says it is there, so a trace too small to matter is not drawn as one symbol.
 */
const shown = (present: boolean, level: number, max: number) => (!present || level <= 0 ? 0 : Math.max(1, Math.round(Math.min(1, level) * max)));
/** cytokines have no line of their own in the list; they are drawn from the same level at which the model calls a response active */
const CYTOKINES_SHOWN_FROM = 0.05;

/**
 * One symbol of the drawing, centered on (x, y). The key under the drawing uses the same shapes, so shape (not only color) tells the cells apart:
 * macrophage: large irregular cell with a bean-shaped nucleus; neutrophil: round cell with a nucleus in three joined lobes;
 * dendritic cell: star of branching arms; lymphocyte (T cell, memory cell): small round cell, almost all nucleus;
 * plasma cell: oval cell with its nucleus pushed to one end; IgM: five units in a ring, drawn as a five-armed star; IgG: a single Y.
 */
function CellSymbol({ id, x, y, scale = 1, turn = 0 }: { id: CellId; x: number; y: number; scale?: number; turn?: number }) {
  const c = CELL_COLOR[id];
  const place = `translate(${x} ${y})${scale !== 1 ? ` scale(${scale})` : ''}${turn ? ` rotate(${turn})` : ''}`;
  if (id === 'barrier') return <rect transform={place} x={-8.5} y={-6} width={17} height={12} rx={2} fill="#334155" stroke="#64748b" strokeWidth={1} />;
  if (id === 'pathogen') return <rect transform={place} x={-3} y={-1.6} width={6} height={3.2} rx={1.6} fill={c} />;
  if (id === 'macrophage') {
    return (
      <g transform={place}>
        <path d="M-13 0q2 -12 13 -11q12 -1 13 10q3 11 -11 12q-13 2 -15 -11z" fill={c} fillOpacity={0.25} stroke={c} strokeWidth={1.5} />
        <path d="M-4.5 -0.5c0 -4.5 9 -4.5 9 0c0 3.6 -2.6 4 -4.5 2.2c-1.9 1.8 -4.5 1.4 -4.5 -2.2z" fill={c} />
      </g>
    );
  }
  if (id === 'neutrophil') {
    return (
      <g transform={place}>
        <circle r={5} fill={c} fillOpacity={0.3} stroke={c} strokeWidth={1.2} />
        <path d="M-2.2 -0.7L0 1.5L2.2 -0.7" stroke={c} strokeWidth={0.8} fill="none" />
        <circle cx={-2.2} cy={-0.7} r={1.35} fill={c} /><circle cx={0} cy={1.5} r={1.35} fill={c} /><circle cx={2.2} cy={-0.7} r={1.35} fill={c} />
      </g>
    );
  }
  if (id === 'dendritic') return <path transform={place} d="M-7 0l5 -2l2 -5l2 5l5 2l-5 2l-2 5l-2 -5z" fill={c} />;
  if (id === 'tcell') {
    return (
      <g transform={place}>
        <circle r={4} fill={c} fillOpacity={0.3} stroke={c} strokeWidth={1.2} />
        <circle r={2.4} fill={c} fillOpacity={0.85} />
      </g>
    );
  }
  if (id === 'plasma') {
    return (
      <g transform={place}>
        <ellipse rx={4.8} ry={3.3} fill={c} fillOpacity={0.3} stroke={c} strokeWidth={1.1} />
        <circle cx={-2} cy={0} r={1.7} fill={c} />
      </g>
    );
  }
  if (id === 'igm') {
    let d = '';
    for (let k = 0; k < 5; k++) {
      const a = ((-90 + k * 72) * Math.PI) / 180;
      d += `M0 0L${(4.4 * Math.cos(a)).toFixed(1)} ${(4.4 * Math.sin(a)).toFixed(1)}`;
    }
    return <path transform={place} d={d} stroke={c} strokeWidth={1.3} fill="none" strokeLinecap="round" />;
  }
  if (id === 'igg') return <path transform={place} d="M0 5V0M0 0l-3 -4M0 0l3 -4" stroke={c} strokeWidth={1.4} fill="none" strokeLinecap="round" />;
  // memory cell: a resting lymphocyte, drawn as an open ring
  return (
    <g transform={place}>
      <circle r={3.2} fill="none" stroke={c} strokeWidth={1.4} />
      <circle r={1.1} fill={c} />
    </g>
  );
}

function linePath(id: ScenarioId, trace: TraceId, axisMax: number): string {
  const curve = scenarioCurve(id);
  let d = '';
  for (let i = 0; i <= CHART_POINTS; i++) {
    const p = i / CHART_POINTS;
    const v = sampleAt(curve, positionToHours(p))[trace];
    d += `${i === 0 ? 'M' : 'L'}${(p * 1000).toFixed(1)} ${(100 - Math.min(1, v / axisMax) * 96 - 2).toFixed(1)}`;
  }
  return d;
}

/** The tissue and lymph-node drawing (original schematic, drawn for this page) */
function TissuePanel({ sample, cells, label }: { sample: Sample; cells: CellActivity[]; label: string }) {
  const by = {} as Record<CellId, CellActivity>;
  cells.forEach((c) => { by[c.id] = c; });
  const breached = by.barrier.active;
  const text = (x: number, y: number, t: string, anchor: 'start' | 'middle' = 'start') => <text x={x} y={y} fontSize={9.5} fill="#94a3b8" textAnchor={anchor}>{t}</text>;
  const epithelium: React.ReactNode[] = [];
  for (let i = 0; i < 10; i++) {
    const gap = breached && (i === 4 || i === 5);
    epithelium.push(<rect key={i} x={6 + i * 19} y={16} width={17} height={12} rx={2} fill={gap ? 'none' : '#334155'} stroke={gap ? '#fb7185' : '#64748b'} strokeDasharray={gap ? '2 2' : undefined} strokeWidth={1} />);
  }
  return (
    <svg viewBox="0 0 320 176" className="h-auto w-full" role="img" aria-label={label}>
      {/* tissue */}
      <rect x={2} y={12} width={196} height={160} rx={6} fill="#0f172a" stroke="#334155" />
      {text(6, 9, 'Barrier and tissue at the site')}
      {epithelium}
      {/* blood vessel */}
      <rect x={2} y={146} width={196} height={20} fill="#450a0a" opacity={0.7} />
      {text(100, 159, 'blood vessel', 'middle')}
      {/* resident macrophages */}
      {[{ x: 52, y: 84 }, { x: 142, y: 106 }].map((m, i) => (
        <g key={i} opacity={by.macrophage.active ? 1 : 0.45}><CellSymbol id="macrophage" x={m.x} y={m.y} /></g>
      ))}
      {/* cytokines */}
      {POS.cytokine.slice(0, shown(sample.cytokines >= CYTOKINES_SHOWN_FROM, sample.cytokines, POS.cytokine.length)).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={1.3} fill="#fde68a" />)}
      {/* pathogen */}
      {POS.pathogen.slice(0, shown(by.pathogen.active, sample.pathogen, POS.pathogen.length)).map((p, i) => <CellSymbol key={i} id="pathogen" x={p.x} y={p.y} turn={(i * 47) % 180} />)}
      {/* neutrophils that have left the blood */}
      {POS.neutrophil.slice(0, shown(by.neutrophil.active, sample.innate, POS.neutrophil.length)).map((p, i) => <CellSymbol key={i} id="neutrophil" x={p.x} y={p.y} />)}
      {/* effector T cells that have reached the tissue */}
      {POS.tissueT.slice(0, shown(by.tcell.active, by.tcell.level, POS.tissueT.length)).map((p, i) => <CellSymbol key={i} id="tcell" x={p.x} y={p.y} />)}
      {/* antibody in the tissue fluid */}
      {POS.igm.slice(0, shown(by.igm.active, sample.igm, POS.igm.length)).map((p, i) => <CellSymbol key={i} id="igm" x={p.x} y={p.y} />)}
      {POS.igg.slice(0, shown(by.igg.active, by.igg.level * 1.5, POS.igg.length)).map((p, i) => <CellSymbol key={i} id="igg" x={p.x} y={p.y} />)}
      {/* dendritic cell on its way to the node */}
      <g opacity={by.dendritic.active ? 1 : 0.3}>
        <path d="M200 60h22" stroke={CELL_COLOR.dendritic} strokeWidth={1.2} strokeDasharray="3 2" />
        <path d="M222 60l-5 -3v6z" fill={CELL_COLOR.dendritic} />
        <CellSymbol id="dendritic" x={206} y={60} />
      </g>
      {/* lymph node */}
      {text(226, 9, 'Lymph node')}
      <path d="M266 14c34 0 50 32 50 72c0 44 -18 84 -50 84c-30 0 -40 -36 -40 -78c0 -40 10 -78 40 -78z" fill="#0f172a" stroke="#475569" strokeWidth={1.5} />
      {text(266, 54, 'T cells', 'middle')}
      {/* the few matching T cells are in the node from the start; they multiply once antigen has been presented */}
      {POS.nodeT.slice(0, shown(by.tcell.level > 0, by.tcell.level, POS.nodeT.length)).map((p, i) => <CellSymbol key={i} id="tcell" x={p.x} y={p.y} scale={0.88} />)}
      {POS.nodePlasma.slice(0, shown(by.plasma.active, by.plasma.level * 2, POS.nodePlasma.length)).map((p, i) => <CellSymbol key={i} id="plasma" x={p.x} y={p.y} />)}
      {POS.nodeMemory.slice(0, shown(by.memory.active, sample.memory, POS.nodeMemory.length)).map((p, i) => <CellSymbol key={i} id="memory" x={p.x} y={p.y} />)}
      {text(266, 162, 'memory', 'middle')}
    </svg>
  );
}

function Strip({ trace, a, b, sampleA, sampleB, position }: {
  trace: (typeof TRACES)[number]; a: ScenarioId; b: ScenarioId | null; sampleA: Sample; sampleB: Sample | null; position: number;
}) {
  const pathA = useMemo(() => linePath(a, trace.id, trace.axisMax), [a, trace]);
  const pathB = useMemo(() => (b ? linePath(b, trace.id, trace.axisMax) : null), [b, trace]);
  const word = (s: Sample) => `${levelWord(s[trace.id], trace.axisMax)}${trace.id === 'cytokines' ? `, ${s.temperatureC.toFixed(1)} °C` : ''}`;
  const now = `${SCENARIO_BY_ID[a].title}: ${word(sampleA)}${b && sampleB ? `; ${SCENARIO_BY_ID[b].title}: ${word(sampleB)}` : ''}`;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-xs">
        <span className="font-medium" style={{ color: TRACE_COLOR[trace.id] }}>{trace.label}</span>
        <span className="text-slate-300">
          {word(sampleA)}
          {b && sampleB && <span className="text-slate-400"> · B: {word(sampleB)}</span>}
        </span>
      </div>
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="block h-10 w-full rounded-sm bg-slate-950/60 sm:h-12" role="img" aria-label={`${trace.label} over 28 days, illustrative shape. ${trace.what} At ${formatTime(sampleA.hours).toLowerCase()}: ${now}.`}>
        <path d="M0 98H1000" stroke="#334155" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        {pathB && <path d={pathB} fill="none" stroke={COMPARE_COLOR} strokeWidth={1.5} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />}
        <path d={pathA} fill="none" stroke={TRACE_COLOR[trace.id]} strokeWidth={2} vectorEffect="non-scaling-stroke" />
        <path d={`M${position * 1000} 0V100`} stroke="#f8fafc" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

export default function ImmuneResponseTimeline() {
  const graph = useGraph();
  const sliderId = useId();
  const compareId = useId();
  const compareSelectId = useId();
  const [scenarioId, setScenarioId] = useState<ScenarioId>('first-exposure');
  const [compare, setCompare] = useState(false);
  const [otherId, setOtherId] = useState<ScenarioId>('re-exposure');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;
    const reduce = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // with reduced motion: fewer, larger steps instead of a smooth sweep
    const timer = window.setInterval(() => {
      setStep((s) => Math.min(SLIDER_STEPS, s + (reduce ? PLAY_STEP * 10 : PLAY_STEP)));
    }, reduce ? PLAY_TICK_MS * 10 : PLAY_TICK_MS);
    return () => window.clearInterval(timer);
  }, [playing]);
  useEffect(() => { if (step >= SLIDER_STEPS) setPlaying(false); }, [step]);

  const scenario = SCENARIO_BY_ID[scenarioId];
  const bId = compare && otherId !== scenarioId ? otherId : null;
  const position = step / SLIDER_STEPS;
  const hours = positionToHours(position);
  const sampleA = useMemo(() => sampleAt(scenarioCurve(scenarioId), hours), [scenarioId, hours]);
  const sampleB = useMemo(() => (bId ? sampleAt(scenarioCurve(bId), hours) : null), [bId, hours]);
  const caption = captionAt(scenarioId, sampleA);
  const captionB = bId && sampleB ? captionAt(bId, sampleB) : null;
  const cells = cellActivity(sampleA, scenario.host);
  const summary = useMemo(() => summarize(scenarioCurve(scenarioId)), [scenarioId]);
  const comparison = useMemo(() => (bId ? compareSentences(scenarioId, bId) : []), [scenarioId, bId]);
  const when = (h: number | null) => (h === null ? 'not within the four weeks' : formatTime(h).toLowerCase());
  const jump = (h: number) => { setPlaying(false); setStep(Math.round(hoursToPosition(h) * SLIDER_STEPS)); };

  return (
    <div className="space-y-4 text-slate-200">
      <p role="note" className="rounded-lg border border-amber-500/60 bg-amber-950/40 px-3 py-2 text-sm text-amber-100">
        Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.
      </p>

      <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Choose a host">
        <h2 className="text-base font-semibold text-white">1. Choose who is infected</h2>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Scenario">
          {SCENARIOS.map((s) => (
            <Button key={s.id} variant="outline" active={s.id === scenarioId} aria-pressed={s.id === scenarioId} onClick={() => setScenarioId(s.id)}>{s.title}</Button>
          ))}
        </div>
        <p className="mt-2 text-sm text-slate-300">{scenario.short}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span className="flex items-center gap-2">
            <input id={compareId} type="checkbox" className="h-5 w-5 accent-sky-500" checked={compare} onChange={(e) => setCompare(e.target.checked)} />
            <label htmlFor={compareId}>Compare with another host</label>
          </span>
          {compare && (
            <span className="flex items-center gap-2">
              <label htmlFor={compareSelectId} className="text-slate-300">Host B (dashed line)</label>
              <select id={compareSelectId} value={otherId} onChange={(e) => setOtherId(e.target.value as ScenarioId)} className="min-h-[2.5rem] rounded-md border border-slate-600 bg-slate-900 px-2 py-1 text-slate-200">
                {SCENARIOS.map((s) => <option key={s.id} value={s.id} disabled={s.id === scenarioId}>{s.title}</option>)}
              </select>
            </span>
          )}
        </div>
        {compare && !bId && <p className="mt-1 text-xs text-amber-200">Host B is the same as the first host: choose a different one to compare.</p>}
      </section>

      <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Timeline">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-white">2. Scrub or play the infection</h2>
          <span className="text-lg font-semibold tabular-nums text-white">{formatTime(hours)}</span>
        </div>
        <label htmlFor={sliderId} className="mt-1 block text-sm text-slate-300">Time since exposure (the first days are stretched so the early hours can be seen)</label>
        <input
          id={sliderId} type="range" min={0} max={SLIDER_STEPS} step={1} value={step} aria-valuetext={formatTime(hours)}
          onChange={(e) => { setPlaying(false); setStep(Number(e.target.value)); }}
          className="h-6 w-full touch:h-10 accent-sky-500"
        />
        <div className="mt-1 flex flex-wrap gap-2">
          <Button active={playing} aria-pressed={playing} onClick={() => { if (!playing && step >= SLIDER_STEPS) setStep(0); setPlaying((p) => !p); }}>{playing ? 'Pause' : 'Play'}</Button>
          <Button variant="outline" onClick={() => jump(0)}>Start</Button>
          <Button variant="outline" onClick={() => jump(summary.peakPathogenHours)}>Pathogen peak</Button>
          {summary.iggDetectableHours !== null && <Button variant="outline" onClick={() => jump(summary.iggDetectableHours as number)}>IgG rises</Button>}
          <Button variant="outline" onClick={() => jump(TIMELINE_HOURS)}>Day 28</Button>
        </div>

        <div className="mt-3">
          <p className="text-xs text-slate-400">
            Illustrative shapes in relative units, not measured data. Each strip has its own scale (bottom = none).
            {bId && <> Solid colored line: {scenario.title}. Dashed pale line: {SCENARIO_BY_ID[bId].title}.</>}
          </p>
          <div className="mt-2 space-y-2">
            {TRACES.map((t) => <Strip key={t.id} trace={t} a={scenarioId} b={bId} sampleA={sampleA} sampleB={sampleB} position={position} />)}
          </div>
          <div className="relative mt-1 h-4 text-[10px] text-slate-400" aria-hidden>
            {AXIS_TICKS.map((t) => {
              const left = hoursToPosition(t.hours) * 100;
              return <span key={t.hours} className="absolute whitespace-nowrap" style={left > 97 ? { right: 0 } : { left: `${left}%`, transform: 'translateX(-50%)' }}>{t.label}</span>;
            })}
          </div>
          <p className="sr-only">Time axis from exposure to day 28, with the first days stretched.</p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="What is happening now">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-white">3. {formatTime(hours)}: <span aria-live="polite">{caption.title}</span></h2>
          <span className="text-sm text-slate-300">Modelled temperature {caption.temperatureText}{sampleA.temperatureC >= FEVER_THRESHOLD_C ? ': fever' : ''}</span>
        </div>
        <div className="mt-2 grid gap-3 md:grid-cols-2">
          <div>
            <TissuePanel sample={sampleA} cells={cells} label={`Schematic drawing of the infected tissue and its lymph node. ${describeScene(scenarioId, sampleA)}`} />
            <p className="text-[11px] text-slate-400">Schematic of {scenario.title.toLowerCase()}: the number of each symbol follows the model, not a cell count. Small pale dots are cytokines. The symbols are named in the list below.</p>
          </div>
          <div className="space-y-2 text-sm">
            <div>
              <h3 className="text-xs uppercase tracking-wider text-slate-400">What the immune system is doing</h3>
              <p className="mt-0.5 leading-relaxed text-slate-200"><LinkedText text={caption.immune} graph={graph} /></p>
            </div>
            <div>
              <h3 className="text-xs uppercase tracking-wider text-slate-400">What the patient would notice</h3>
              <p className="mt-0.5 leading-relaxed text-slate-200">{caption.patient}</p>
            </div>
            {captionB && bId && (
              <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                <h3 className="text-xs uppercase tracking-wider text-slate-400">Host B at the same moment: {SCENARIO_BY_ID[bId].title}</h3>
                <p className="mt-0.5 text-slate-200"><span className="font-medium text-white">{captionB.title}.</span> {captionB.patient} Modelled temperature {captionB.temperatureText}.</p>
              </div>
            )}
          </div>
        </div>
        <h3 className="mt-3 text-xs uppercase tracking-wider text-slate-400">Who is active (the drawing in words)</h3>
        <ul className="mt-1 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
          {cells.map((c) => (
            <li key={c.id} className={`flex items-baseline gap-2 ${c.active ? 'text-slate-200' : 'text-slate-500'}`}>
              {/* key: the same symbol as in the drawing, faint while that cell is quiet */}
              <svg aria-hidden viewBox="-9 -9 18 18" className="h-[18px] w-[18px] shrink-0 self-center" opacity={c.active ? 1 : 0.4}>
                <CellSymbol id={c.id} x={0} y={0} scale={KEY_SCALE[c.id]} />
              </svg>
              <span><span className="font-medium">{c.label}</span>: {c.doing}{c.active ? '' : ' (quiet)'}</span>
            </li>
          ))}
        </ul>
      </section>

      {bId && (
        <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Comparison">
          <h2 className="text-base font-semibold text-white">Compare: {scenario.title} against {SCENARIO_BY_ID[bId].title}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-200">
            {comparison.map((line) => <li key={line}>{line}</li>)}
          </ul>
          <p className="mt-2 text-sm text-slate-300">
            The hosts differ only in their starting constants (how many matching cells and how much antibody they begin with, and how well each arm works). A memory response is faster and larger because it starts from many more matching cells, see <NodeLink id="phys.immune-memory" graph={graph}>immune memory</NodeLink>.
          </p>
        </section>
      )}

      <section className="space-y-3 rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label={`About this host: ${scenario.title}`}>
        <h2 className="text-base font-semibold text-white">{scenario.title}: what to look for</h2>
        <p className="text-sm leading-relaxed text-slate-200"><LinkedText text={scenario.description} graph={graph} /></p>
        <div className="text-sm"><LinkedBullets items={scenario.lookFor} graph={graph} /></div>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          {[
            ['Pathogen peak', `${levelWord(summary.peakPathogen)}, at ${formatTime(summary.peakPathogenHours).toLowerCase()}`],
            ['Pathogen cleared', when(summary.clearedAtHours)],
            ['Days with a modelled fever', `about ${Math.round(summary.feverHours / 24)} (peak ${summary.peakTemperatureC.toFixed(1)} °C, illustrative)`],
            ['IgM first detectable', when(summary.igmDetectableHours)],
            ['IgG rises detectably', when(summary.iggDetectableHours)],
            ['Memory at day 28', levelWord(summary.finalMemory)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
              <dt className="text-xs uppercase tracking-wider text-slate-400">{k}</dt>
              <dd className="mt-0.5 text-slate-200">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm leading-relaxed text-slate-300"><span className="text-slate-100">What this leaves out: </span><LinkedText text={scenario.caveat} graph={graph} /></p>
        <NodeChips ids={scenario.seeAlso} graph={graph} label="Related pages" />
      </section>

      <details className="rounded-xl border border-slate-600 bg-cardiac-panel p-3 text-sm">
        <summary className="cursor-pointer font-semibold text-white">How the model works, and its limits</summary>
        <p className="mt-2 leading-relaxed text-slate-300">
          A small set of equations is stepped forward in time: the pathogen multiplies and is removed by innate cells, T cells and antibody; innate cells and cytokines follow the pathogen within hours; T cells and antibody-making cells have to multiply from their starting numbers after a delay for antigen presentation. The same equations run for every host; only the starting constants change. Nothing is random, so the same choice always gives the same curves.
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-300">
          {MODEL_LIMITS.map((l) => <li key={l}>{l}</li>)}
        </ul>
        <p className="mt-2 text-[11px] text-slate-500">
          General background: {TOOL_SOURCES.map((s) => SOURCE_BY_ID[s]).filter(Boolean).map((s) => `${s.title} (${s.year})`).join(' · ')}. The curves are this page’s own illustration and are not taken from these sources.
        </p>
      </details>
    </div>
  );
}

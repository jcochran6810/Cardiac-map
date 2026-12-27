'use client';

import React, { useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedText } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  AGE_BANDS, HEIGHT_BANDS, PREDICTED_NOTE, SPIRO_PRESETS, describeLoop, generateSpirometry, illustrativePredicted, keyPoints,
  predictedFrom, predictedParams, presetPredicted, quizOrder, readManeuver,
  type Predicted, type Sex, type SpiroCurve, type SpiroParams, type SpiroPattern, type SpiroPreset, type SpiroQuizItem,
} from '../lib/spirometry';

// Series colors (checked for color-vision separation on the dark surface); every series also has its own dash
// pattern and a legend entry, so identity never rests on color alone.
const C_MEASURED = '#0ea5e9';
const C_POST = '#d97706';
const C_PREDICTED = '#94a3b8';
const GRID = '#1e293b';
const AXIS = '#475569';
const INK = '#cbd5e1';
const MUTED = '#94a3b8';
/** a dark edge round chart labels, so a curve passing behind one never runs through the letters */
const HALO = { stroke: '#020617', strokeWidth: 3, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const };

interface Series { id: string; label: string; color: string; dash?: string; width: number; curve: SpiroCurve }

const path = (xs: number[], ys: number[], sx: (x: number) => number, sy: (y: number) => number) =>
  xs.map((x, i) => `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(ys[i]).toFixed(1)}`).join('');

function valueAt(xs: number[], ys: number[], x: number): number | null {
  if (!xs.length || x < xs[0] || x > xs[xs.length - 1]) return null;
  for (let i = 1; i < xs.length; i++) {
    if (xs[i] >= x) {
      const span = xs[i] - xs[i - 1];
      return span <= 0 ? ys[i] : ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / span;
    }
  }
  return ys[ys.length - 1];
}

const ticks = (min: number, max: number, step: number) => {
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Math.round(v * 100) / 100);
  return out;
};

/** The frame both charts share: gridlines, axes with units, and a pointer readout */
function Plot({ w, h, xMin, xMax, yMin, yMax, xStep, yStep, xLabel, yLabel, describedBy, title, onHover, children }: {
  w: number; h: number; xMin: number; xMax: number; yMin: number; yMax: number; xStep: number; yStep: number;
  xLabel: string; yLabel: string; describedBy: string; title: string;
  onHover: (x: number | null) => void;
  children: (sx: (x: number) => number, sy: (y: number) => number) => React.ReactNode;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const L = 40, R = 10, T = 12, B = 34;
  const sx = (x: number) => L + ((x - xMin) / (xMax - xMin)) * (w - L - R);
  const sy = (y: number) => T + (1 - (y - yMin) / (yMax - yMin)) * (h - T - B);
  const move = (e: React.PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    const px = ((e.clientX - r.left) / r.width) * w;
    const x = xMin + ((px - L) / (w - L - R)) * (xMax - xMin);
    onHover(x < xMin || x > xMax ? null : x);
  };
  return (
    <svg
      ref={ref} viewBox={`0 0 ${w} ${h}`} className="w-full h-auto select-none touch-pan-y" role="img" aria-label={title} aria-describedby={describedBy}
      onPointerMove={move} onPointerDown={move} onPointerLeave={() => onHover(null)}
    >
      {ticks(xMin, xMax, xStep).map((v) => (
        <g key={`x${v}`}>
          <line x1={sx(v)} x2={sx(v)} y1={T} y2={h - B} stroke={GRID} strokeWidth={1} />
          <text x={sx(v)} y={h - B + 13} textAnchor="middle" fontSize={10} fill={MUTED}>{v}</text>
        </g>
      ))}
      {ticks(yMin, yMax, yStep).map((v) => (
        <g key={`y${v}`}>
          <line x1={L} x2={w - R} y1={sy(v)} y2={sy(v)} stroke={v === 0 ? AXIS : GRID} strokeWidth={1} />
          <text x={L - 5} y={sy(v) + 3.5} textAnchor="end" fontSize={10} fill={MUTED}>{v}</text>
        </g>
      ))}
      <line x1={L} x2={L} y1={T} y2={h - B} stroke={AXIS} strokeWidth={1} />
      <text x={(L + w - R) / 2} y={h - 5} textAnchor="middle" fontSize={11} fill={INK}>{xLabel}</text>
      <text x={11} y={(T + h - B) / 2} textAnchor="middle" fontSize={11} fill={INK} transform={`rotate(-90 11 ${(T + h - B) / 2})`}>{yLabel}</text>
      {children(sx, sy)}
    </svg>
  );
}

function Legend({ series }: { series: Series[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300" aria-label="Legend">
      {series.map((s) => (
        <li key={s.id} className="flex items-center gap-1.5">
          <svg width="26" height="8" aria-hidden><line x1="1" x2="25" y1="4" y2="4" stroke={s.color} strokeWidth={s.width} strokeDasharray={s.dash} /></svg>
          {s.label}
        </li>
      ))}
    </ul>
  );
}

function FlowVolumeChart({ series, describedBy, readout = true }: { series: Series[]; describedBy: string; readout?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  let xMax = 1, yMax = 1, yMin = -1;
  for (const s of series) {
    xMax = Math.max(xMax, s.curve.measured.fvc);
    yMax = Math.max(yMax, s.curve.measured.pef);
    yMin = Math.min(yMin, -s.curve.measured.pif);
  }
  xMax = Math.ceil(xMax + 0.2); yMax = Math.ceil((yMax + 0.3) / 2) * 2; yMin = -Math.ceil((-yMin + 0.3) / 2) * 2;
  const main = series[series.length - 1];
  const hv = hover === null ? null : { exp: valueAt(main.curve.expVolume, main.curve.expFlow, hover), insp: valueAt(main.curve.inspVolume.slice().reverse(), main.curve.inspFlow.slice().reverse(), hover) };
  return (
    <div>
      <Plot w={360} h={300} xMin={0} xMax={xMax} yMin={yMin} yMax={yMax} xStep={1} yStep={2} xLabel="Volume exhaled (L)" yLabel="Flow (L/s)" describedBy={describedBy} title="Flow–volume loop" onHover={setHover}>
        {(sx, sy) => (
          <>
            {series.map((s) => (
              <g key={s.id} fill="none" stroke={s.color} strokeWidth={s.width} strokeDasharray={s.dash} strokeLinejoin="round" strokeLinecap="round">
                <path d={path(s.curve.expVolume, s.curve.expFlow, sx, sy)} />
                <path d={path(s.curve.inspVolume, s.curve.inspFlow, sx, sy)} />
              </g>
            ))}
            <text x={sx(xMax) - 2} y={sy(yMax) + 10} textAnchor="end" fontSize={10} fill={MUTED} {...HALO}>breathing out ↑</text>
            <text x={sx(xMax) - 2} y={sy(yMin) - 4} textAnchor="end" fontSize={10} fill={MUTED} {...HALO}>breathing in ↓</text>
            {hover !== null && hv && (hv.exp !== null || hv.insp !== null) && (
              <g>
                <line x1={sx(hover)} x2={sx(hover)} y1={sy(yMax)} y2={sy(yMin)} stroke={AXIS} strokeWidth={1} strokeDasharray="2 2" />
                {hv.exp !== null && <circle cx={sx(hover)} cy={sy(hv.exp)} r={4} fill={main.color} stroke="#020617" strokeWidth={2} />}
                {hv.insp !== null && <circle cx={sx(hover)} cy={sy(hv.insp)} r={4} fill={main.color} stroke="#020617" strokeWidth={2} />}
              </g>
            )}
          </>
        )}
      </Plot>
      {readout && (
        <p className="min-h-[1.25rem] text-xs text-slate-400" aria-hidden>
          {hover !== null && hv && (hv.exp !== null || hv.insp !== null)
            ? `${main.label}: at ${hover.toFixed(2)} L exhaled, flow out ${hv.exp !== null ? hv.exp.toFixed(1) : '–'} L/s, flow in ${hv.insp !== null ? Math.abs(hv.insp).toFixed(1) : '–'} L/s`
            : 'Point at the loop to read a flow.'}
        </p>
      )}
    </div>
  );
}

function VolumeTimeChart({ series, marked, describedBy }: { series: Series[]; marked: SpiroCurve; describedBy: string }) {
  const [hover, setHover] = useState<number | null>(null);
  let xMax = 6, yMax = 1;
  for (const s of series) { xMax = Math.max(xMax, s.curve.measured.fet); yMax = Math.max(yMax, s.curve.measured.fvc); }
  xMax = Math.ceil(xMax); yMax = Math.ceil(yMax + 0.4);
  const main = series[series.length - 1];
  const hv = hover === null ? null : valueAt(main.curve.time, main.curve.volume, hover);
  const m = marked.measured;
  return (
    <div>
      <Plot w={360} h={260} xMin={0} xMax={xMax} yMin={0} yMax={yMax} xStep={xMax > 10 ? 2 : 1} yStep={1} xLabel="Time (s)" yLabel="Volume exhaled (L)" describedBy={describedBy} title="Volume–time curve" onHover={setHover}>
        {(sx, sy) => (
          <>
            {series.map((s) => (
              <path key={s.id} d={path(s.curve.time, s.curve.volume, sx, sy)} fill="none" stroke={s.color} strokeWidth={s.width} strokeDasharray={s.dash} strokeLinejoin="round" strokeLinecap="round" />
            ))}
            {/* FVC: the final volume */}
            <line x1={sx(0)} x2={sx(xMax)} y1={sy(m.fvc)} y2={sy(m.fvc)} stroke={INK} strokeWidth={1} strokeDasharray="1 3" />
            <text x={sx(xMax) - 3} y={sy(m.fvc) - 4} textAnchor="end" fontSize={10} fill={INK} {...HALO}>FVC {m.fvc.toFixed(2)} L</text>
            {/* FEV1: the volume at one second */}
            {m.fet >= 1 && (
              <g>
                <line x1={sx(1)} x2={sx(1)} y1={sy(0)} y2={sy(m.fev1)} stroke={INK} strokeWidth={1} strokeDasharray="1 3" />
                <line x1={sx(0)} x2={sx(1)} y1={sy(m.fev1)} y2={sy(m.fev1)} stroke={INK} strokeWidth={1} strokeDasharray="1 3" />
                <circle cx={sx(1)} cy={sy(m.fev1)} r={4} fill={C_MEASURED} stroke="#020617" strokeWidth={2} />
                <text x={sx(1) + 7} y={sy(m.fev1) + 12} fontSize={10} fill={INK} {...HALO}>FEV1 {m.fev1.toFixed(2)} L at 1 s</text>
              </g>
            )}
            {hover !== null && hv !== null && (
              <g>
                <line x1={sx(hover)} x2={sx(hover)} y1={sy(0)} y2={sy(yMax)} stroke={AXIS} strokeWidth={1} strokeDasharray="2 2" />
                <circle cx={sx(hover)} cy={sy(hv)} r={4} fill={main.color} stroke="#020617" strokeWidth={2} />
              </g>
            )}
          </>
        )}
      </Plot>
      <p className="min-h-[1.25rem] text-xs text-slate-400" aria-hidden>
        {hover !== null && hv !== null ? `${main.label}: ${hv.toFixed(2)} L exhaled by ${hover.toFixed(1)} s` : 'Point at the curve to read a volume.'}
      </p>
    </div>
  );
}

function Slider({ label, value, min, max, step, unit, note, onChange }: {
  label: string; value: number; min: number; max: number; step: number; unit: string; note?: string; onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm text-slate-200">{label}</label>
        <span className="text-sm tabular-nums text-white">{value.toFixed(step < 0.1 ? 2 : 1)} {unit}</span>
      </div>
      <input
        id={id} type="range" min={min} max={max} step={step} value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-6 touch:h-10 accent-sky-500"
      />
      {note && <p className="text-[11px] text-slate-400 leading-snug">{note}</p>}
    </div>
  );
}

const sourceLine = (ids: string[] | undefined) => (ids ?? []).map((id) => SOURCE_BY_ID[id]).filter(Boolean).map((s) => `${s.title} (${s.year})`).join(' · ');
const GROUPS: SpiroPreset['group'][] = ['Patterns', 'Large airway', 'Quality problems'];
const pctOf = (a: number, b: number) => `${Math.round((a / b) * 100)}%`;

function seriesFor(curve: SpiroCurve, post: SpiroCurve | null, predicted: SpiroCurve | null): Series[] {
  const out: Series[] = [];
  if (predicted) out.push({ id: 'pred', label: 'Predicted (illustrative)', color: C_PREDICTED, dash: '2 4', width: 1.5, curve: predicted });
  if (post) out.push({ id: 'post', label: 'After bronchodilator', color: C_POST, dash: '7 4', width: 2, curve: post });
  out.push({ id: 'measured', label: post ? 'First blow' : 'Measured', color: C_MEASURED, width: 2, curve });
  return out;
}

// ── quiz ───────────────────────────────────────────────────────────────────────────────────────────────────────────

function Quiz({ seed, onExit }: { seed: number; onExit: () => void }) {
  const graph = useGraph();
  const [round, setRound] = useState(0);
  const order = useMemo<SpiroQuizItem[]>(() => quizOrder(seed + round), [seed, round]);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<SpiroPattern | null>(null);
  const [score, setScore] = useState(0);
  const descId = useId();
  const done = index >= order.length;
  const item = done ? null : order[index];
  const preset = item ? SPIRO_PRESETS.find((p) => p.id === item.presetId) ?? SPIRO_PRESETS[0] : null;
  const view = useMemo(() => {
    if (!preset) return null;
    const pred = presetPredicted(preset);
    return {
      curve: generateSpirometry(preset.params),
      post: preset.post ? generateSpirometry(preset.post) : null,
      predicted: generateSpirometry(predictedParams(pred)),
    };
  }, [preset]);

  if (done || !item || !preset || !view) {
    return (
      <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-4" aria-live="polite">
        <h2 className="text-lg font-semibold text-white">Quiz finished</h2>
        <p className="mt-1 text-slate-300">You named {score} of {order.length} loops correctly.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => { setRound((r) => r + 1); setIndex(0); setChosen(null); setScore(0); }}>Another round</Button>
          <Button variant="outline" onClick={onExit}>Back to the lab</Button>
        </div>
      </section>
    );
  }
  const right = item.options.find((o) => o.correct);
  const series = seriesFor(view.curve, view.post, view.predicted);
  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-white">Loop {index + 1} of {order.length}</h2>
        <span className="text-sm text-slate-300">Score {score}</span>
      </div>
      <div className="mt-2 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Legend series={series} />
          <FlowVolumeChart series={series} describedBy={descId} readout={false} />
          <p id={descId} className="sr-only">{preset.shapeText}</p>
        </div>
        <div>
          <p className="text-slate-200">{item.prompt}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2" role="group" aria-label="Choose the pattern">
            {item.options.map((o) => {
              const picked = chosen === o.pattern;
              const reveal = chosen !== null && o.correct;
              return (
                <Button
                  key={o.pattern} variant="outline" disabled={chosen !== null && !picked && !reveal} aria-pressed={picked}
                  onClick={() => { if (chosen !== null) return; setChosen(o.pattern); if (o.correct) setScore((s) => s + 1); }}
                  className={`!whitespace-normal !justify-start text-left ${reveal ? '!border-emerald-400 !text-emerald-200' : picked ? '!border-rose-400 !text-rose-200' : ''}`}
                >
                  {chosen !== null && (reveal ? '✓ ' : picked ? '✗ ' : '')}{o.label}
                </Button>
              );
            })}
          </div>
          <div aria-live="polite" className="mt-3">
            {chosen !== null && right && (
              <div className="rounded-lg border border-slate-700 bg-slate-950/60 p-3 text-sm">
                <p className="font-semibold text-white">{chosen === right.pattern ? 'Correct.' : `Not quite. This is: ${right.label}.`}</p>
                <p className="mt-1 text-slate-300">{item.reason}</p>
                <p className="mt-2 text-slate-300"><LinkedText text={preset.description} graph={graph} /></p>
                <Button variant="outline" className="mt-3" onClick={() => { setIndex((i) => i + 1); setChosen(null); }}>
                  {index + 1 < order.length ? 'Next loop' : 'See the score'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
      <Button className="mt-3" onClick={onExit}>Leave the quiz</Button>
    </section>
  );
}

// ── the lab ────────────────────────────────────────────────────────────────────────────────────────────────────────

export default function SpirometryLab() {
  const graph = useGraph();
  const first = SPIRO_PRESETS[0];
  const [presetId, setPresetId] = useState<string | null>(first.id);
  const [params, setParams] = useState<SpiroParams>(first.params);
  const [post, setPost] = useState<SpiroParams | null>(first.post ?? null);
  const [showPost, setShowPost] = useState(true);
  const [showPredicted, setShowPredicted] = useState(true);
  const [person, setPerson] = useState(first.person);
  const [own, setOwn] = useState<{ on: boolean; fvc: string; fev1: string; lln: string }>({ on: false, fvc: '4.8', fev1: '3.8', lln: '0.69' });
  const [quizSeed, setQuizSeed] = useState<number | null>(null);
  const sessionSeed = useRef<number | null>(null);
  const loopDesc = useId(), vtDesc = useId(), tableId = useId();

  const predicted: Predicted = useMemo(() => {
    if (own.on) {
      const fvc = Number(own.fvc), fev1 = Number(own.fev1), lln = Number(own.lln);
      if (fvc > 0.5 && fvc < 10 && fev1 > 0.3 && fev1 < fvc) return predictedFrom(fvc, fev1, 'Predicted values typed by you', lln > 0.3 && lln < 1 ? lln : undefined);
    }
    return illustrativePredicted(person.sex, person.heightBand, person.ageBand);
  }, [own, person]);
  const predictedCurve = useMemo(() => generateSpirometry(predictedParams(predicted)), [predicted]);
  const activePost = showPost ? post : null;
  const read = useMemo(() => readManeuver(params, predicted, activePost ?? undefined), [params, predicted, activePost]);
  const { curve, quality, shape, interpretation } = read;
  const preset = presetId ? SPIRO_PRESETS.find((p) => p.id === presetId) ?? null : null;

  const choose = (p: SpiroPreset) => { setPresetId(p.id); setParams(p.params); setPost(p.post ?? null); setShowPost(true); setPerson(p.person); setOwn((o) => ({ ...o, on: false })); };
  const tweak = (patch: Partial<SpiroParams>) => {
    setPresetId(null);
    setParams((prev) => {
      const next = { ...prev, ...patch };
      if (next.fev1 > next.fvc) next.fev1 = next.fvc;
      return next;
    });
  };
  const startQuiz = () => {
    // one seed per visit to the lab: the order of every round follows from it
    if (sessionSeed.current === null) sessionSeed.current = Date.now() % 2147483647;
    setQuizSeed(sessionSeed.current);
  };

  const series = seriesFor(curve, read.post, showPredicted ? predictedCurve : null);
  const m = curve.measured, pm = read.post?.measured ?? null;
  const shapeSentence = preset && presetId ? preset.shapeText : describeLoop(curve, shape, quality);
  const points = keyPoints(curve);
  const rows: { name: string; unit: string; measured: string; post: string; predicted: string; percent: string; lln: string }[] = [
    { name: 'FVC', unit: 'L', measured: m.fvc.toFixed(2), post: pm ? pm.fvc.toFixed(2) : '', predicted: predicted.fvc.toFixed(2), percent: pctOf(m.fvc, predicted.fvc), lln: predicted.fvcLln.toFixed(2) },
    { name: 'FEV1', unit: 'L', measured: m.fev1.toFixed(2), post: pm ? pm.fev1.toFixed(2) : '', predicted: predicted.fev1.toFixed(2), percent: pctOf(m.fev1, predicted.fev1), lln: predicted.fev1Lln.toFixed(2) },
    { name: 'FEV1/FVC', unit: 'ratio', measured: m.ratio.toFixed(2), post: pm ? pm.ratio.toFixed(2) : '', predicted: predicted.ratio.toFixed(2), percent: '', lln: predicted.ratioLln.toFixed(2) },
    { name: 'Peak expiratory flow', unit: 'L/s', measured: `${m.pef.toFixed(1)} (${Math.round(m.pef * 60)} L/min)`, post: pm ? pm.pef.toFixed(1) : '', predicted: '', percent: '', lln: '' },
    { name: 'Mid-expiratory flow (FEF25–75)', unit: 'L/s', measured: m.fef2575.toFixed(1), post: pm ? pm.fef2575.toFixed(1) : '', predicted: '', percent: '', lln: '' },
    { name: 'Expiratory time', unit: 's', measured: m.fet.toFixed(1), post: pm ? pm.fet.toFixed(1) : '', predicted: '', percent: '', lln: '' },
  ];
  const fieldClass = 'w-full rounded-md border border-slate-600 bg-slate-900 px-2 py-1.5 touch:min-h-[44px] text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400';

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl p-3 sm:p-4">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold text-white">Spirometry lab</h1>
            <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
              <LinkedText text="One forced breath out and the breath back in, drawn as a flow–volume loop and a volume–time curve. Pick a pattern or move the sliders, then read the result in order. Background: [[proc.spirometry]] and [[phys.lung-volumes]]." graph={graph} />
            </p>
          </div>
          {quizSeed === null
            ? <Button variant="outline" onClick={startQuiz}>Quiz me</Button>
            : <Button variant="outline" onClick={() => setQuizSeed(null)}>Back to the lab</Button>}
        </header>

        {quizSeed !== null ? (
          <div className="mt-4"><Quiz seed={quizSeed} onExit={() => setQuizSeed(null)} /></div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
            {/* controls */}
            <div className="space-y-4">
              <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Pattern presets">
                {GROUPS.map((g) => (
                  <div key={g} className="mb-2 last:mb-0">
                    <h2 className="mb-1 text-[11px] uppercase tracking-wider text-slate-400">{g}</h2>
                    <div className="flex flex-wrap gap-1.5">
                      {SPIRO_PRESETS.filter((p) => p.group === g).map((p) => (
                        <Button key={p.id} variant="outline" active={presetId === p.id} aria-pressed={presetId === p.id} onClick={() => choose(p)} className="!whitespace-normal text-left">
                          {p.title}
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </section>

              <section className="space-y-3 rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Maneuver settings">
                <Slider label="FVC" value={params.fvc} min={1.5} max={7} step={0.1} unit="L" onChange={(v) => tweak({ fvc: v })} />
                <Slider label="FEV1" value={params.fev1} min={0.5} max={Math.max(0.6, params.fvc)} step={0.05} unit="L" note={`FEV1/FVC ${(params.fev1 / params.fvc).toFixed(2)}`} onChange={(v) => tweak({ fev1: v })} />
                <Slider label="Peak expiratory flow" value={params.pef} min={1} max={12} step={0.1} unit="L/s" note={`${Math.round(params.pef * 60)} L/min`} onChange={(v) => tweak({ pef: v })} />
                <Slider label="Scooping of the falling limb" value={params.scoop} min={0} max={0.8} step={0.05} unit="" note="0 = straight descent; higher = slow-emptying lung units sag the limb" onChange={(v) => tweak({ scoop: v })} />
                <label className="flex items-center gap-2 text-sm text-slate-200 touch:min-h-[44px]">
                  <input type="checkbox" className="h-4 w-4 accent-sky-500" checked={params.inspLimit !== null} onChange={(e) => tweak({ inspLimit: e.target.checked ? 2.5 : null })} />
                  Limit inspiratory flow (flat inspiratory limb)
                </label>
                {params.inspLimit !== null && (
                  <Slider label="Inspiratory flow limit" value={params.inspLimit} min={1} max={6} step={0.1} unit="L/s" onChange={(v) => tweak({ inspLimit: v })} />
                )}
                {post && (
                  <label className="flex items-center gap-2 text-sm text-slate-200 touch:min-h-[44px]">
                    <input type="checkbox" className="h-4 w-4 accent-sky-500" checked={showPost} onChange={(e) => setShowPost(e.target.checked)} />
                    Show the blow after a bronchodilator
                  </label>
                )}
                <label className="flex items-center gap-2 text-sm text-slate-200 touch:min-h-[44px]">
                  <input type="checkbox" className="h-4 w-4 accent-sky-500" checked={showPredicted} onChange={(e) => setShowPredicted(e.target.checked)} />
                  Show the predicted curve
                </label>
                {!curve.feasible && (
                  <p role="status" className="rounded-md border border-amber-500/50 bg-amber-500/10 p-2 text-xs text-amber-100">
                    These numbers cannot belong to one blow in this model (for example, FEV1 cannot be larger than the peak flow can deliver in one second). The curve shows the nearest it can draw; the table shows what that curve measures.
                  </p>
                )}
              </section>

              <section className="space-y-2 rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Predicted values">
                <h2 className="text-sm font-semibold text-white">Predicted values</h2>
                <fieldset disabled={own.on} className="grid grid-cols-1 gap-2 disabled:opacity-50">
                  <label className="text-xs text-slate-300">Sex
                    <select className={fieldClass} value={person.sex} onChange={(e) => setPerson({ ...person, sex: e.target.value as Sex })}>
                      <option value="female">Female</option><option value="male">Male</option>
                    </select>
                  </label>
                  <label className="text-xs text-slate-300">Height
                    <select className={fieldClass} value={person.heightBand} onChange={(e) => setPerson({ ...person, heightBand: Number(e.target.value) })}>
                      {HEIGHT_BANDS.map((b, i) => <option key={b} value={i}>{b}</option>)}
                    </select>
                  </label>
                  <label className="text-xs text-slate-300">Age
                    <select className={fieldClass} value={person.ageBand} onChange={(e) => setPerson({ ...person, ageBand: Number(e.target.value) })}>
                      {AGE_BANDS.map((b, i) => <option key={b} value={i}>{b}</option>)}
                    </select>
                  </label>
                </fieldset>
                <label className="flex items-center gap-2 text-sm text-slate-200 touch:min-h-[44px]">
                  <input type="checkbox" className="h-4 w-4 accent-sky-500" checked={own.on} onChange={(e) => setOwn({ ...own, on: e.target.checked })} />
                  Type my own predicted values
                </label>
                {own.on && (
                  <div className="grid grid-cols-3 gap-2">
                    <label className="text-xs text-slate-300">FVC (L)
                      <input className={fieldClass} inputMode="decimal" value={own.fvc} onChange={(e) => setOwn({ ...own, fvc: e.target.value })} />
                    </label>
                    <label className="text-xs text-slate-300">FEV1 (L)
                      <input className={fieldClass} inputMode="decimal" value={own.fev1} onChange={(e) => setOwn({ ...own, fev1: e.target.value })} />
                    </label>
                    <label className="text-xs text-slate-300">Ratio LLN
                      <input className={fieldClass} inputMode="decimal" value={own.lln} onChange={(e) => setOwn({ ...own, lln: e.target.value })} />
                    </label>
                  </div>
                )}
                <p className="text-[11px] leading-snug text-slate-400">{predicted.label}. {PREDICTED_NOTE} The lower limits here are simplified (80% of predicted for volumes, predicted minus 0.10 for the ratio). No race-based adjustment is applied.</p>
              </section>
            </div>

            {/* charts and reading */}
            <div className="min-w-0 space-y-4">
              {preset && (
                <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 text-sm">
                  <h2 className="font-semibold text-white">{preset.title}</h2>
                  <p className="mt-1 text-slate-300 leading-relaxed"><LinkedText text={preset.description} graph={graph} /></p>
                </section>
              )}
              <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3">
                <Legend series={series} />
                <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <figure className="min-w-0">
                    <figcaption className="text-sm font-semibold text-white">Flow–volume loop</figcaption>
                    <FlowVolumeChart series={series} describedBy={loopDesc} />
                  </figure>
                  <figure className="min-w-0">
                    <figcaption className="text-sm font-semibold text-white">Volume–time curve</figcaption>
                    <VolumeTimeChart series={series} marked={curve} describedBy={vtDesc} />
                  </figure>
                </div>
                <p id={loopDesc} className="text-xs text-slate-400">Shape: {shapeSentence}</p>
                <p id={vtDesc} className="sr-only">
                  Volume rises to {m.fev1.toFixed(2)} liters at 1 second (FEV1) and ends at {m.fvc.toFixed(2)} liters (FVC) after {m.fet.toFixed(1)} seconds. Key points are in the table that follows.
                </p>
                <div className="sr-only">
                <table aria-labelledby={tableId}>
                  <caption id={tableId}>Key points of the measured curves</caption>
                  <thead><tr><th scope="col">Point</th><th scope="col">Value</th></tr></thead>
                  <tbody>{points.map((k) => <tr key={k.label}><th scope="row">{k.label}</th><td>{k.value}</td></tr>)}</tbody>
                </table>
                </div>
                {curve.endedAtTimeLimit && (
                  <p className="mt-1 text-xs text-slate-400">The lungs were still emptying at 15 seconds, where a real test ends the blow; FVC is the volume out by then.</p>
                )}
              </section>

              <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Results">
                <h2 className="text-sm font-semibold text-white">Results</h2>
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full min-w-[30rem] text-left text-sm">
                    <thead className="text-xs text-slate-400">
                      <tr>
                        <th scope="col" className="py-1 pr-3 font-medium">Measure</th>
                        <th scope="col" className="py-1 pr-3 font-medium">Measured</th>
                        {pm && <th scope="col" className="py-1 pr-3 font-medium">After bronchodilator</th>}
                        <th scope="col" className="py-1 pr-3 font-medium">Predicted*</th>
                        <th scope="col" className="py-1 pr-3 font-medium">% predicted</th>
                        <th scope="col" className="py-1 font-medium">Lower limit*</th>
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      {rows.map((r) => (
                        <tr key={r.name} className="border-t border-slate-800">
                          <th scope="row" className="py-1.5 pr-3 font-normal text-slate-200">{r.name} <span className="text-slate-500">({r.unit})</span></th>
                          <td className="py-1.5 pr-3 text-white">{r.measured}</td>
                          {pm && <td className="py-1.5 pr-3 text-white">{r.post}</td>}
                          <td className="py-1.5 pr-3 text-slate-300">{r.predicted || '–'}</td>
                          <td className="py-1.5 pr-3 text-slate-300">{r.percent || '–'}</td>
                          <td className="py-1.5 text-slate-300">{r.lln || '–'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-[11px] text-slate-400">* Illustrative values for teaching, not from a reference equation. Time zero is the start of the modelled blow; a spirometer sets it by back-extrapolation.</p>
              </section>

              <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Interpretation" aria-live="polite">
                <h2 className="text-sm font-semibold text-white">Reading it, step by step</h2>
                <p className={`mt-1 inline-block rounded-md border px-2 py-1 text-sm font-semibold ${interpretation.pattern === 'unacceptable' ? 'border-amber-400/60 text-amber-100' : 'border-sky-400/50 text-sky-100'}`}>
                  {interpretation.pattern === 'unacceptable' ? '⚠ ' : ''}{interpretation.label}
                </p>
                <ol className="mt-2 space-y-3">
                  {interpretation.steps.map((s) => (
                    <li key={s.title} className="text-sm">
                      <h3 className="font-semibold text-slate-100">{s.title}</h3>
                      <p className="mt-0.5 text-slate-300 leading-relaxed"><LinkedText text={s.text} graph={graph} /></p>
                      {s.sources && s.sources.length > 0 && <p className="mt-0.5 text-[11px] text-slate-500">Source: {sourceLine(s.sources)}</p>}
                    </li>
                  ))}
                </ol>
                <p className="mt-3 text-xs text-slate-400">
                  A pattern is not a diagnosis. Real interpretation uses several acceptable blows, the laboratory’s reference equations and the patient’s history and examination.
                </p>
              </section>
            </div>
          </div>
        )}

        <footer className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400">
          Teaching curves generated by a simple model; not a spirometer and not for interpreting a real test.
        </footer>
      </div>
    </div>
  );
}

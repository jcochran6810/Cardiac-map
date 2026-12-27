'use client';

import React, { useEffect, useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  AGE_MAX, AGE_MIN, AGE_STEP, CALCIUM_VITAMIN_D_LABELS, DIRECTION_LABELS, ESTROGEN_LABELS, GLUCOCORTICOID_LABELS, HEALING_MODIFIERS, HEALING_STAGES,
  HEALING_TIMELINE_WEEKS, LEVEL_MAX, LOADING_LABELS, LOADING_MAX, LOADING_MIN, MASS_CEILING, MASS_FLOOR, MASS_REFERENCE_PEAK, PROJECTION_YEARS,
  REFERENCE_INPUTS, RELATED_IDS, REMODELING_PRESETS, TURNOVER_LABELS,
  cellCount, describeProjection, describeState, lostStruts, project, referenceProjection, remodel, sameInputs, stageAtWeek, teachingNotes,
  trabecularThickness, weekLabel,
  type HealingStageId, type Level, type LoadingLevel, type ProjectionPoint, type RemodelingInputs, type RemodelingState,
} from '../lib/boneRemodeling';

const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

// Formation (osteoblasts) and resorption (osteoclasts): the two colors are also told apart by shape and by words everywhere they appear
const C_FORMATION = '#2dd4bf';
const C_RESORPTION = '#f472b6';
const C_BONE = '#e7e2d3';
const C_MARROW = '#2b1a22';
const C_CHOSEN = '#38bdf8';
const C_REFERENCE = '#94a3b8';

const keepSpace = (e: React.KeyboardEvent) => { if (e.key === ' ') e.stopPropagation(); };
const times = (v: number) => `×${v.toFixed(2)}`;

/* ───────────────────────── trabecular bone drawing ───────────────────────── */

const COLS = [22, 91, 160, 229, 298];
const ROWS = [18, 72, 128, 182];
// fixed offsets so the lattice looks organic but is the same on every render
const JITTER: [number, number][] = [
  [0, 0], [6, -4], [-5, 3], [4, 5], [0, -2],
  [-4, 6], [7, 2], [-3, -6], [5, -3], [-2, 4],
  [3, -5], [-6, 4], [6, 6], [-4, -2], [2, 5],
  [0, 2], [-5, -3], [4, 2], [-3, 4], [0, 0],
];
const NODES = ROWS.reduce<{ x: number; y: number }[]>((acc, y, r) => acc.concat(COLS.map((x, c) => ({ x: x + JITTER[r * 5 + c][0], y: y + JITTER[r * 5 + c][1] }))), []);
/** Vertical struts carry the cells and are never removed; cross-struts are the ones that disappear */
const VERTICAL: [number, number][] = [];
const CROSS: [number, number][] = [];
for (let r = 0; r < ROWS.length; r++) {
  for (let c = 0; c < COLS.length; c++) {
    const n = r * COLS.length + c;
    if (r < ROWS.length - 1) VERTICAL.push([n, n + COLS.length]);
    if (c < COLS.length - 1) CROSS.push([n, n + 1]);
  }
}
/** The order in which cross-struts disappear from the drawing (indices into CROSS) */
const LOSS_ORDER = [5, 10, 6, 9, 4, 11, 7, 8, 1, 14];
const OSTEOCLAST_SLOTS = [1, 8, 12, 5, 14, 3];
const OSTEOBLAST_SLOTS = [6, 2, 10, 13, 0, 9];
const STRUT_WIDTH = 13;

function strutPath(a: { x: number; y: number }, b: { x: number; y: number }, bend: number) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  return `M${a.x} ${a.y}Q${(mx - (dy / len) * bend).toFixed(1)} ${(my + (dx / len) * bend).toFixed(1)} ${b.x} ${b.y}`;
}

function TrabecularDrawing({ mass, state, playing, label }: { mass: number; state: RemodelingState; playing: boolean; label: string }) {
  const width = STRUT_WIDTH * trabecularThickness(mass);
  const lost = LOSS_ORDER.slice(0, lostStruts(mass, LOSS_ORDER.length));
  const clasts = OSTEOCLAST_SLOTS.slice(0, cellCount(state.resorption));
  const blasts = OSTEOBLAST_SLOTS.slice(0, cellCount(state.formation));
  const mid = (i: number) => {
    const [a, b] = VERTICAL[i];
    return { x: (NODES[a].x + NODES[b].x) / 2, y: (NODES[a].y + NODES[b].y) / 2 };
  };
  return (
    <svg viewBox="0 0 320 200" className="h-auto w-full rounded-lg" role="img" aria-label={label}>
      <rect x="0" y="0" width="320" height="200" fill={C_MARROW} />
      {/* connections that have been lost: shown as ghosts */}
      <g fill="none" stroke="#94a3b8" strokeWidth={1} strokeDasharray="3 4" opacity={0.55}>
        {lost.map((i) => <path key={i} d={strutPath(NODES[CROSS[i][0]], NODES[CROSS[i][1]], i % 2 ? 5 : -5)} />)}
      </g>
      <g fill="none" stroke={C_BONE} strokeLinecap="round" style={{ transition: 'stroke-width 300ms' }} strokeWidth={width}>
        {VERTICAL.map(([a, b], i) => <path key={`v${i}`} d={strutPath(NODES[a], NODES[b], i % 2 ? 4 : -4)} />)}
        {CROSS.map(([a, b], i) => (lost.indexOf(i) >= 0 ? null : <path key={`c${i}`} d={strutPath(NODES[a], NODES[b], i % 2 ? 5 : -5)} strokeWidth={width * 0.8} />))}
      </g>
      {/* osteoclasts: one large cell with several nuclei sitting in the pit it has dissolved */}
      {clasts.map((slot, k) => {
        const p = mid(slot);
        const x = p.x + width / 2 + 1;
        return (
          <g key={`oc${slot}`}>
            <ellipse cx={x - 3} cy={p.y} rx={5} ry={9} fill={C_MARROW}>
              {playing && <animate attributeName="rx" values="3;6;3" dur="4s" begin={`${k * 0.6}s`} repeatCount="indefinite" />}
            </ellipse>
            <ellipse cx={x + 3} cy={p.y} rx={7} ry={10} fill={C_RESORPTION} stroke="#831843" strokeWidth={1}>
              {playing && <animate attributeName="ry" values="10;8.5;10" dur="2s" begin={`${k * 0.6}s`} repeatCount="indefinite" />}
            </ellipse>
            <g fill="#831843"><circle cx={x + 3} cy={p.y - 5} r={1.5} /><circle cx={x + 4.5} cy={p.y} r={1.5} /><circle cx={x + 3} cy={p.y + 5} r={1.5} /></g>
          </g>
        );
      })}
      {/* osteoblasts: a row of small cells laying a seam of new matrix */}
      {blasts.map((slot, k) => {
        const p = mid(slot);
        const x = p.x - width / 2 - 1;
        return (
          <g key={`ob${slot}`}>
            <rect x={x - 2} y={p.y - 13} width={3} height={26} rx={1.5} fill="#fde68a">
              {playing && <animate attributeName="width" values="1;4;1" dur="5s" begin={`${k * 0.7}s`} repeatCount="indefinite" />}
            </rect>
            {[-12, -5.5, 1, 7.5].map((dy) => (
              <rect key={dy} x={x - 8} y={p.y + dy} width={6} height={5} rx={1.2} fill={C_FORMATION} stroke="#134e4a" strokeWidth={0.8} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function DrawingLegend() {
  const item = 'flex items-center gap-1.5';
  return (
    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-300" aria-label="Key to the drawing">
      <li className={item}><svg width="16" height="12" aria-hidden><rect x="0" y="3" width="16" height="6" rx="3" fill={C_BONE} /></svg>trabecula (bone strut)</li>
      <li className={item}><svg width="14" height="14" aria-hidden><ellipse cx="7" cy="7" rx="5" ry="6.5" fill={C_RESORPTION} /><circle cx="7" cy="4" r="1.2" fill="#831843" /><circle cx="7" cy="10" r="1.2" fill="#831843" /></svg>osteoclast in its pit (resorbing)</li>
      <li className={item}><svg width="14" height="14" aria-hidden><rect x="1" y="1" width="5" height="5" rx="1" fill={C_FORMATION} /><rect x="1" y="8" width="5" height="5" rx="1" fill={C_FORMATION} /><rect x="8" y="0" width="3" height="14" rx="1.5" fill="#fde68a" /></svg>osteoblasts on new matrix (forming)</li>
      <li className={item}><svg width="16" height="12" aria-hidden><path d="M0 6h16" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" /></svg>lost connection</li>
      <li className={item}><svg width="14" height="12" aria-hidden><rect width="14" height="12" rx="2" fill={C_MARROW} stroke="#64748b" /></svg>marrow space</li>
    </ul>
  );
}

/* ───────────────────────── controls ───────────────────────── */

function Slider({ label, value, min, max, step, display, note, onChange }: {
  label: string; value: number; min: number; max: number; step: number; display: string; note?: string; onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm text-slate-200">{label}</label>
        <span className="text-right text-sm text-white">{display}</span>
      </div>
      <input
        id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))} onKeyDown={keepSpace}
        className="h-6 w-full touch:h-10 accent-sky-500"
      />
      {note && <p className="text-[11px] leading-snug text-slate-400">{note}</p>}
    </div>
  );
}

/* ───────────────────────── balance bars ───────────────────────── */

const BAR_MAX = 2;

function IndexBar({ label, cell, value, color }: { label: string; cell: string; value: number; color: string }) {
  const word = value > 1.02 ? 'above reference' : value < 0.98 ? 'below reference' : 'at reference';
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-slate-200">{label} <span className="text-xs text-slate-400">({cell})</span></span>
        <span className="tabular-nums text-white">{times(value)} <span className="text-xs text-slate-400">{word}</span></span>
      </div>
      <div className="relative mt-1 h-3 rounded-sm bg-slate-800" aria-hidden>
        <div className="h-3 rounded-sm transition-all duration-300 motion-reduce:transition-none" style={{ width: `${Math.min(100, (value / BAR_MAX) * 100)}%`, background: color }} />
        <div className="absolute top-[-3px] h-[18px] w-px bg-white" style={{ left: `${(1 / BAR_MAX) * 100}%` }} />
      </div>
    </div>
  );
}

function BalancePanel({ state }: { state: RemodelingState }) {
  const tone = state.direction === 'loss' ? 'border-rose-400/60 bg-rose-500/10 text-rose-100'
    : state.direction === 'gain' ? 'border-emerald-400/60 bg-emerald-500/10 text-emerald-100' : 'border-slate-500 bg-slate-800/60 text-slate-100';
  const arrow = state.direction === 'loss' ? '▼' : state.direction === 'gain' ? '▲' : '●';
  return (
    <section className="space-y-3 rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Formation against resorption">
      <h2 className="text-sm font-semibold text-white">Formation against resorption</h2>
      <IndexBar label="Formation" cell="osteoblasts" value={state.formation} color={C_FORMATION} />
      <IndexBar label="Resorption" cell="osteoclasts" value={state.resorption} color={C_RESORPTION} />
      <p className="text-[11px] text-slate-400">The white line marks ×1.00, this model&apos;s healthy adult reference. The numbers are relative teaching indices, not measurements or blood test results.</p>
      <p className={`rounded-md border p-2 text-sm ${tone}`} role="status">
        <span aria-hidden>{arrow} </span>
        <strong>{DIRECTION_LABELS[state.direction]}{state.size !== 'none' ? ` (${state.size})` : ''}</strong>, {TURNOVER_LABELS[state.turnover]}. {describeState(state)}
      </p>
    </section>
  );
}

/* ───────────────────────── projection chart ───────────────────────── */

function ProjectionChart({ chosen, reference, year, summary }: { chosen: ProjectionPoint[]; reference: ProjectionPoint[]; year: number; summary: string }) {
  // the right margin has to hold the longer end label ("your settings") inside the drawing
  const W = 320, H = 170, L = 34, R = 70, T = 10, B = 24;
  const lo = MASS_FLOOR, hi = MASS_CEILING;
  const x = (yr: number) => L + (yr / PROJECTION_YEARS) * (W - L - R);
  const y = (m: number) => T + (1 - (m - lo) / (hi - lo)) * (H - T - B);
  const line = (pts: ProjectionPoint[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.year).toFixed(1)} ${y(p.mass).toFixed(1)}`).join('');
  const endC = chosen[chosen.length - 1], endR = reference[reference.length - 1];
  const now = chosen[Math.min(year, chosen.length - 1)];
  // keep the two end labels from sitting on top of each other
  let yc = y(endC.mass), yr = y(endR.mass);
  if (Math.abs(yc - yr) < 11) { if (yc <= yr) { yc -= 5.5; yr += 5.5; } else { yc += 5.5; yr -= 5.5; } }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Line chart of modeled bone mass over ${PROJECTION_YEARS} years. ${summary}`}>
      {[60, 80, 100].map((m) => (
        <g key={m}>
          <line x1={L} x2={W - R} y1={y(m)} y2={y(m)} stroke="#334155" strokeWidth={m === MASS_REFERENCE_PEAK ? 1 : 0.6} />
          <text x={L - 4} y={y(m) + 3} fontSize={9} fill="#94a3b8" textAnchor="end">{m === MASS_REFERENCE_PEAK ? 'peak' : `${m}%`}</text>
        </g>
      ))}
      {[0, 5, 10, 15, 20].map((t) => (
        <text key={t} x={x(t)} y={H - 8} fontSize={9} fill="#94a3b8" textAnchor="middle">{t === 0 ? 'now' : `+${t} y`}</text>
      ))}
      <path d={line(reference)} fill="none" stroke={C_REFERENCE} strokeWidth={1.5} strokeDasharray="4 3" />
      <path d={line(chosen)} fill="none" stroke={C_CHOSEN} strokeWidth={2.5} strokeLinejoin="round" />
      <line x1={x(now.year)} x2={x(now.year)} y1={T} y2={H - B} stroke="#e2e8f0" strokeWidth={0.75} strokeDasharray="2 3" />
      <circle cx={x(now.year)} cy={y(now.mass)} r={4} fill={C_CHOSEN} stroke="#0f172a" strokeWidth={1.5} />
      <text x={W - R + 4} y={yc + 3} fontSize={9} fill={C_CHOSEN}>your settings</text>
      <text x={W - R + 4} y={yr + 3} fontSize={9} fill={C_REFERENCE}>age alone</text>
    </svg>
  );
}

/* ───────────────────────── fracture healing ───────────────────────── */

function FractureDrawing({ stage, label }: { stage: HealingStageId; label: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const text = (x: number, y: number, t: string, anchor: 'start' | 'middle' | 'end' = 'middle') => <text x={x} y={y} fontSize={9.5} fill="#cbd5e1" textAnchor={anchor}>{t}</text>;
  const lead = (d: string) => <path d={d} fill="none" stroke="#94a3b8" strokeWidth={0.75} />;
  // A straight piece of the shaft cut lengthwise: compact bone (cortex) above and below, the marrow cavity between
  // them and the periosteum as a thin sheet on the outside. The break is at X0.
  const X0 = 160, TOP = 48, BOTTOM = 92, CANAL_TOP = 59, CANAL_BOTTOM = 81;
  const C_CLOT = '#991b1b', C_CARTILAGE = '#bfdbfe', C_WOVEN = '#d6cfb8', C_WOVEN_DARK = '#a8a08a', C_PERIOSTEUM = '#f59e0b';
  // the gap is drawn wider in the soft-callus stage: the dead edges are being resorbed
  const gap = stage === 'soft-callus' ? 9 : 6;
  const jag = (x: number) => `L${x - 1} ${TOP}L${x + 3} 56L${x - 3} 64L${x + 3} 72L${x - 2} 82L${x + 2} ${BOTTOM}`;
  const fragments = stage === 'remodeling'
    ? [`M14 ${TOP}L306 ${TOP}L306 ${BOTTOM}L14 ${BOTTOM}Z`]
    : [`M14 ${TOP}${jag(X0 - gap / 2)}L14 ${BOTTOM}Z`, `M306 ${TOP}${jag(X0 + gap / 2)}L306 ${BOTTOM}Z`];
  // the spindle-shaped cuff round the break (clot, then callus): `half` is half its length, `bulge` its height over the bone
  const arch = (half: number, y: number, peak: number) =>
    `C${X0 - half * 0.5} ${y} ${X0 - half * 0.42} ${peak} ${X0} ${peak}C${X0 + half * 0.42} ${peak} ${X0 + half * 0.5} ${y} ${X0 + half} ${y}`;
  const archBack = (half: number, y: number, peak: number) =>
    `C${X0 + half * 0.5} ${y} ${X0 + half * 0.42} ${peak} ${X0} ${peak}C${X0 - half * 0.42} ${peak} ${X0 - half * 0.5} ${y} ${X0 - half} ${y}`;
  const cuff = (half: number, bulge: number) => `M${X0 - half} ${TOP}${arch(half, TOP, TOP - bulge)}L${X0 + half} ${BOTTOM}${archBack(half, BOTTOM, BOTTOM + bulge)}Z`;
  const size: Record<HealingStageId, [number, number]> = { inflammation: [40, 17], 'soft-callus': [48, 19], 'hard-callus': [46, 17], remodeling: [40, 4] };
  const [half, bulge] = size[stage];
  const cuffFill = stage === 'inflammation' ? C_CLOT : stage === 'soft-callus' ? C_CARTILAGE : stage === 'hard-callus' ? C_WOVEN : C_BONE;
  const cuffStroke = stage === 'soft-callus' ? '#93c5fd' : stage === 'hard-callus' ? C_WOVEN_DARK : 'none';
  const pores: [number, number][] = [[142, 43.5], [151, 38.5], [160, 36], [169, 38.5], [178, 43.5], [160, 43]];
  let labels: React.ReactNode = null;
  switch (stage) {
    case 'inflammation':
      labels = (<>
        {lead('M182 38L232 24')}{text(314, 20, 'blood clot (hematoma)', 'end')}
        {lead('M150 89L140 122')}{text(138, 132, 'broken ends: bone here dies')}
      </>);
      break;
    case 'soft-callus':
      labels = (<>
        {lead('M186 38L232 24')}{text(314, 20, 'soft callus: cartilage', 'end')}
        {lead('M160 87L142 122')}{text(138, 132, 'gap still open, edges resorbing')}
      </>);
      break;
    case 'hard-callus':
      labels = (<>
        {lead('M184 39L228 24')}{text(314, 20, 'hard callus: woven bone', 'end')}
        {lead('M160 87L142 122')}{text(138, 132, 'fracture line fading')}
      </>);
      break;
    case 'remodeling':
      labels = (<>
        {lead('M172 45L226 24')}{text(314, 20, 'slight thickening remains', 'end')}
        {lead('M160 72L142 122')}{text(138, 132, 'marrow cavity open again')}
      </>);
      break;
  }
  return (
    <svg viewBox="0 0 320 140" className="h-auto w-full" role="img" aria-label={label}>
      <defs>
        <clipPath id={`${uid}-bone`}>{fragments.map((d) => <path key={d} d={d} />)}</clipPath>
        <clipPath id={`${uid}-canal`}><rect x={14} y={CANAL_TOP} width={292} height={CANAL_BOTTOM - CANAL_TOP} /></clipPath>
      </defs>
      {/* the cuff lies round the bone and shows through the gap between the broken ends */}
      <path d={cuff(half, bulge)} fill={cuffFill} stroke={cuffStroke} strokeWidth={1} />
      {stage === 'hard-callus' && (
        <g fill={C_WOVEN_DARK}>
          {pores.map(([x, y]) => <circle key={`t${x}-${y}`} cx={x} cy={y} r={1.4} />)}
          {pores.map(([x, y]) => <circle key={`b${x}-${y}`} cx={x} cy={TOP + BOTTOM - y} r={1.4} />)}
        </g>
      )}
      {/* the bone: cortex, then the marrow cavity inside it */}
      {fragments.map((d) => <path key={d} d={d} fill={C_BONE} />)}
      <g clipPath={`url(#${uid}-bone)`}>
        <rect x={14} y={CANAL_TOP} width={292} height={CANAL_BOTTOM - CANAL_TOP} fill="#7f1d1d" opacity={0.55} />
        {/* the bone next to the break has lost its blood supply */}
        {stage === 'inflammation' && <rect x={X0 - 14} y={TOP} width={28} height={BOTTOM - TOP} fill="#475569" opacity={0.5} />}
        {/* what fills the marrow cavity next to the break: clot, then cartilage, then woven bone */}
        {stage !== 'remodeling' && (
          <g clipPath={`url(#${uid}-canal)`}>
            <ellipse cx={X0} cy={(TOP + BOTTOM) / 2} rx={stage === 'inflammation' ? 26 : 22} ry={16} fill={cuffFill} opacity={0.92} />
            {stage === 'hard-callus' && <g fill={C_WOVEN_DARK}><circle cx={150} cy={66} r={1.4} /><circle cx={170} cy={75} r={1.4} /><circle cx={147} cy={76} r={1.4} /><circle cx={172} cy={65} r={1.4} /></g>}
          </g>
        )}
      </g>
      {/* the periosteum, lifted over the cuff; torn over the break at first */}
      {/* each line is symmetrical about the break, so with pathLength 100 a gap in the middle is a tear over the break */}
      <g fill="none" stroke={C_PERIOSTEUM} strokeWidth={1.4} strokeDasharray={stage === 'inflammation' ? '47 6 47' : undefined}>
        <path pathLength={100} d={`M14 ${TOP - 1}L${X0 - half} ${TOP - 1}${arch(half, TOP - 1, TOP - bulge - 1)}L306 ${TOP - 1}`} />
        <path pathLength={100} d={`M14 ${BOTTOM + 1}L${X0 - half} ${BOTTOM + 1}${arch(half, BOTTOM + 1, BOTTOM + bulge + 1)}L306 ${BOTTOM + 1}`} />
      </g>
      {/* fixed labels of the parts */}
      <text x={20} y={56.5} fontSize={7.5} fill="#475569">compact bone</text>
      <text x={20} y={72.5} fontSize={7.5} fill="#fee2e2">marrow cavity</text>
      {lead(`M44 36L50 ${TOP - 1.5}`)}{text(14, 33, 'periosteum', 'start')}
      {labels}
    </svg>
  );
}

function HealingView() {
  const graph = useGraph();
  const [index, setIndex] = useState(0);
  const week = HEALING_TIMELINE_WEEKS[index];
  const stage = stageAtWeek(week);
  const last = HEALING_TIMELINE_WEEKS.length - 1;
  const jump = (id: HealingStageId) => {
    for (let i = 0; i <= last; i++) if (stageAtWeek(HEALING_TIMELINE_WEEKS[i]).id === id) { setIndex(i); return; }
  };
  const fact = (title: string, body: string) => (
    <div>
      <h3 className="mb-0.5 text-xs uppercase tracking-wider text-slate-400">{title}</h3>
      <p className="text-sm leading-relaxed text-slate-300"><LinkedText text={body} graph={graph} /></p>
    </div>
  );
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <div className="space-y-4">
        <section className="space-y-3 rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Fracture healing timeline">
          <h2 className="text-sm font-semibold text-white">Timeline of a healing shaft fracture</h2>
          <FractureDrawing stage={stage.id} label={`Drawing, ${stage.title}: ${stage.drawing}`} />
          <Slider
            label="Time since the injury" value={index} min={0} max={last} step={1} display={weekLabel(week)}
            note="Rough timing for an adult long bone healing in a cast. Real times differ several-fold between bones and people."
            onChange={(v) => setIndex(Math.max(0, Math.min(last, Math.round(v))))}
          />
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Jump to a stage">
            {HEALING_STAGES.map((s, i) => (
              <Button key={s.id} variant="outline" active={s.id === stage.id} aria-pressed={s.id === stage.id} onClick={() => jump(s.id)}>{i + 1}. {s.title}</Button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" disabled={index === 0} onClick={() => setIndex(Math.max(0, index - 1))}>Earlier</Button>
            <Button variant="outline" disabled={index === last} onClick={() => setIndex(Math.min(last, index + 1))}>Later</Button>
          </div>
        </section>
        <section className="space-y-2 rounded-xl border border-slate-600 bg-cardiac-panel p-3 text-sm" aria-label="What changes healing">
          <h2 className="text-sm font-semibold text-white">What changes healing</h2>
          <h3 className="text-xs uppercase tracking-wider text-slate-400">Helps</h3>
          <LinkedBullets items={HEALING_MODIFIERS.helps} graph={graph} />
          <h3 className="text-xs uppercase tracking-wider text-slate-400">Slows or stops it</h3>
          <LinkedBullets items={HEALING_MODIFIERS.slows} graph={graph} />
        </section>
      </div>
      <div className="space-y-4">
        <section className="space-y-3 rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label={`Stage: ${stage.title}`} aria-live="polite">
          <div>
            <h2 className="text-base font-semibold text-white">{stage.title}</h2>
            <p className="text-xs text-slate-400">{stage.timeframe}</p>
          </div>
          <div>
            <h3 className="mb-1 text-xs uppercase tracking-wider text-slate-400">What is happening</h3>
            <div className="text-sm"><LinkedBullets items={stage.whatHappens} graph={graph} /></div>
          </div>
          {fact('Cells doing the work', stage.cells)}
          {fact('What bridges the gap', stage.bridge)}
          {fact('On a radiograph', stage.radiograph)}
          {fact('At the bedside', stage.atTheBedside)}
        </section>
        <section className="space-y-2 rounded-xl border border-slate-600 bg-cardiac-panel p-3 text-sm" aria-label="Limits of this timeline">
          <h2 className="text-sm font-semibold text-white">Limits of this timeline</h2>
          <LinkedBullets items={HEALING_MODIFIERS.caveats} graph={graph} />
          <p className="text-xs text-slate-300">{BANNER} It cannot tell anyone when a fracture has healed or when to bear weight.</p>
          <p className="text-xs text-slate-300">
            <LinkedText text="Read more: [[phys.fracture-healing]], [[cond.fracture]], [[cond.stress-fracture]], [[tool.fracture-description-trainer]]." graph={graph} />
          </p>
        </section>
      </div>
    </div>
  );
}

/* ───────────────────────── remodeling view ───────────────────────── */

function RemodelingView() {
  const graph = useGraph();
  const [inputs, setInputs] = useState<RemodelingInputs>(REFERENCE_INPUTS);
  const [year, setYear] = useState(0);
  const [playing, setPlaying] = useState(false);
  // start the cell animation only for people who have not asked for reduced motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true);
  }, []);

  const state = useMemo(() => remodel(inputs), [inputs]);
  const chosen = useMemo(() => project(inputs), [inputs]);
  const reference = useMemo(() => referenceProjection(inputs.age), [inputs.age]);
  const notes = useMemo(() => teachingNotes(inputs), [inputs]);
  const summary = describeProjection(chosen);
  const point = chosen[Math.min(year, chosen.length - 1)];
  const yearState = useMemo<RemodelingState>(() => ({ ...state, formation: point.formation, resorption: point.resorption }), [state, point]);
  const preset = REMODELING_PRESETS.filter((p) => sameInputs(p.inputs, inputs))[0];
  const set = (patch: Partial<RemodelingInputs>) => setInputs((v) => ({ ...v, ...patch }));
  const lost = lostStruts(point.mass, LOSS_ORDER.length);
  const thickness = trabecularThickness(point.mass);
  const drawingText = `Cross-section of spongy bone ${year === 0 ? 'now' : `after ${year} years`}: struts drawn at ${Math.round(thickness * 100)}% of reference thickness, ${lost === 0 ? 'no connections lost' : `${lost} of ${LOSS_ORDER.length} cross-connections lost`}; ${cellCount(point.resorption)} osteoclasts resorbing and ${cellCount(point.formation)} teams of osteoblasts forming bone.`;
  const antiId = useId();
  const rows = [0, 5, 10, 15, 20].map((t) => chosen[t]).filter(Boolean);

  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <div className="space-y-4">
        <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Spongy bone under the microscope">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-white">Spongy (trabecular) bone, drawn</h2>
            <Button variant="outline" aria-pressed={playing} onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause animation' : 'Play animation'}</Button>
          </div>
          <div className="mt-2"><TrabecularDrawing mass={point.mass} state={yearState} playing={playing} label={drawingText} /></div>
          <DrawingLegend />
          <p className="mt-2 text-xs text-slate-300" aria-live="polite">{drawingText}</p>
          <div className="mt-3">
            <Slider
              label="Years from now" value={year} min={0} max={PROJECTION_YEARS} step={1} display={year === 0 ? 'now' : `+${year} years (age ${point.age})`}
              note="Move forward in time with the settings held. Cross-struts are drawn disappearing before the vertical ones, the pattern described in vertebral bodies. A schematic, not a picture of anyone's bone."
              onChange={(v) => setYear(Math.max(0, Math.min(PROJECTION_YEARS, Math.round(v))))}
            />
          </div>
        </section>
        <BalancePanel state={state} />
        <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Modeled bone mass over time">
          <h2 className="text-sm font-semibold text-white">Modeled bone mass over {PROJECTION_YEARS} years</h2>
          <p className="text-[11px] text-slate-400">Relative units: &quot;peak&quot; is this model&apos;s peak adult mass. This is not a bone density, a T-score or a fracture risk.</p>
          <ProjectionChart chosen={chosen} reference={reference} year={year} summary={summary} />
          <p className="text-xs text-slate-300">
            <span style={{ color: C_CHOSEN }} aria-hidden>━ </span>your settings ·{' '}
            <span style={{ color: C_REFERENCE }} aria-hidden>┅ </span>age alone, everything else at reference. {summary}
          </p>
          <details className="mt-2 text-xs text-slate-300">
            <summary className="cursor-pointer text-slate-200">Show the chart as a table</summary>
            <div className="mt-1 overflow-x-auto">
              <table className="w-full min-w-[280px] text-left tabular-nums">
                <caption className="sr-only">Modeled values at five-year steps, in relative teaching units</caption>
                <thead><tr className="text-slate-400"><th scope="col" className="pr-2 font-normal">Time</th><th scope="col" className="pr-2 font-normal">Mass, % of model peak</th><th scope="col" className="pr-2 font-normal">Formation</th><th scope="col" className="font-normal">Resorption</th></tr></thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.year} className="border-t border-slate-700"><th scope="row" className="pr-2 font-normal">{p.year === 0 ? 'now' : `+${p.year} y`}</th><td className="pr-2">{Math.round(p.mass)}</td><td className="pr-2">{times(p.formation)}</td><td>{times(p.resorption)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>
      </div>

      <div className="space-y-4">
        <section className="space-y-3 rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Change the conditions">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-white">Change the conditions</h2>
            <Button variant="outline" onClick={() => { setInputs(REFERENCE_INPUTS); setYear(0); }}>Reset</Button>
          </div>
          <div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Example situations">
              {REMODELING_PRESETS.map((p) => (
                <Button key={p.id} variant="outline" active={preset?.id === p.id} aria-pressed={preset?.id === p.id} onClick={() => setInputs(p.inputs)}>{p.title}</Button>
              ))}
            </div>
            {preset && <p className="mt-1.5 text-xs text-slate-300"><LinkedText text={preset.lookFor} graph={graph} /></p>}
          </div>
          <Slider label="Age" value={inputs.age} min={AGE_MIN} max={AGE_MAX} step={AGE_STEP} display={`${inputs.age} years`} onChange={(v) => set({ age: v })} />
          <Slider label="Mechanical loading" value={inputs.loading} min={LOADING_MIN} max={LOADING_MAX} step={1} display={LOADING_LABELS[inputs.loading]} onChange={(v) => set({ loading: v as LoadingLevel })} />
          <Slider label="Estrogen status" value={inputs.estrogen} min={0} max={LEVEL_MAX} step={1} display={ESTROGEN_LABELS[inputs.estrogen]} note="Left is deficient, right is replete. Matters for bone in men as well as women." onChange={(v) => set({ estrogen: v as Level })} />
          <Slider label="Calcium and vitamin D availability" value={inputs.calciumVitaminD} min={0} max={LEVEL_MAX} step={1} display={CALCIUM_VITAMIN_D_LABELS[inputs.calciumVitaminD]} onChange={(v) => set({ calciumVitaminD: v as Level })} />
          <Slider label="Glucocorticoid exposure" value={inputs.glucocorticoid} min={0} max={LEVEL_MAX} step={1} display={GLUCOCORTICOID_LABELS[inputs.glucocorticoid]} note="A relative scale only: no drug, dose or duration is modeled." onChange={(v) => set({ glucocorticoid: v as Level })} />
          <div>
            <label htmlFor={antiId} className="flex min-h-[40px] cursor-pointer items-center gap-2 text-sm text-slate-200">
              <input id={antiId} type="checkbox" className="h-4 w-4 accent-sky-500" checked={inputs.antiresorptive} onChange={(e) => set({ antiresorptive: e.target.checked })} onKeyDown={keepSpace} />
              Antiresorptive drug on
            </label>
            <p className="text-[11px] leading-snug text-slate-400">A drug class, on or off. The model has no dose, no named regimen and no side effects.</p>
          </div>
        </section>

        <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Why">
          <h2 className="mb-1 text-sm font-semibold text-white">Why: what each setting is doing</h2>
          <ul className="space-y-2">
            {state.factors.map((f) => {
              const neutral = f.formation === 1 && f.resorption === 1;
              return (
                <li key={f.id} className={`rounded-md border p-2 ${neutral ? 'border-slate-700' : 'border-sky-500/50 bg-sky-500/5'}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                    <span className="font-medium text-white">{f.label}: <span className="font-normal text-slate-200">{f.setting}</span></span>
                    <span className="text-xs tabular-nums text-slate-300">{neutral ? 'no effect' : <>formation {times(f.formation)} · resorption {times(f.resorption)}</>}</span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-300"><LinkedText text={f.why} graph={graph} /></p>
                </li>
              );
            })}
          </ul>
        </section>

        {notes.length > 0 && (
          <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3 text-sm" aria-label="Worth noticing">
            <h2 className="mb-1 text-sm font-semibold text-white">Worth noticing</h2>
            <LinkedBullets items={notes} graph={graph} />
          </section>
        )}

        <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="About this model">
          <h2 className="mb-1 text-sm font-semibold text-white">About this model</h2>
          <p className="text-xs leading-relaxed text-slate-300">
            {BANNER} Each setting multiplies a formation index and a resorption index; the gap between them moves the modeled mass a little each year. The multipliers are round teaching numbers chosen to show direction and rough rank order, not fitted to data. The model starts everyone on the same curve and knows nothing of a person&apos;s history, genes, sex, body size, other illnesses or other medicines.
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            <LinkedText text="It cannot estimate anyone's bone density, T-score or fracture risk. Those come from measurement and clinical assessment ([[proc.bone-density-scan]])." graph={graph} />
          </p>
          <NodeChips ids={RELATED_IDS} graph={graph} label="Read more" />
        </section>
      </div>
    </div>
  );
}

/* ───────────────────────── page ───────────────────────── */

type View = 'remodeling' | 'healing';

export default function BoneRemodelingLab() {
  const graph = useGraph();
  const [view, setView] = useState<View>('remodeling');
  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Bone remodeling lab</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Bone is renewed all through life: osteoclasts dissolve old bone and osteoblasts refill the space ([[phys.bone-remodeling]]). Change loading, hormones and age to see which way the balance tips, then follow a broken bone through the stages of [[phys.fracture-healing|healing]]." graph={graph} />
          </p>
          <p role="note" className="mt-2 max-w-3xl rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs font-medium text-amber-100">
            {BANNER} It shows directions and relative sizes only. It does not give a bone density, a T-score, a fracture risk or a drug dose for anyone.
          </p>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose a view">
            <Button variant="outline" active={view === 'remodeling'} aria-pressed={view === 'remodeling'} onClick={() => setView('remodeling')}>Remodeling balance</Button>
            <Button variant="outline" active={view === 'healing'} aria-pressed={view === 'healing'} onClick={() => setView('healing')}>Fracture healing</Button>
          </div>
        </header>
        {view === 'remodeling' ? <RemodelingView /> : <HealingView />}
      </div>
    </div>
  );
}

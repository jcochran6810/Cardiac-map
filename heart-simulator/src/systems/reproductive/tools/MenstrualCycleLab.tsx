'use client';

import React, { useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  AXIS_NODE_LABEL, DEFAULT_CYCLE_LENGTH, HORMONES, MAX_CYCLE_LENGTH, MENSES_DAYS, MIN_CYCLE_LENGTH, MODEL_NOTE, QUIZ_PROMPTS, SCENARIOS,
  SCENARIO_BY_ID, TREND_LABEL, TREND_OPTIONS, curve, endometriumAt, feedbackAt, levelWord, levelsAt, ovaryAt, ovulates, ovulationDay,
  phaseAt, timelineDays,
  type ArrowId, type CycleParams, type EndometriumState, type FeedbackArrow, type HormoneId, type OvaryState, type ScenarioId, type Trend,
} from '../lib/menstrualCycle';

// Each line has its own color AND its own dash pattern, and is named in the legend, so color is never the only cue
const STYLE: Record<HormoneId, { color: string; dash?: string; width: number }> = {
  fsh: { color: '#38bdf8', width: 1.8 },
  lh: { color: '#fbbf24', dash: '6 3', width: 1.8 },
  estradiol: { color: '#f472b6', width: 2.4 },
  progesterone: { color: '#a78bfa', dash: '2 3', width: 2.4 },
  hcg: { color: '#34d399', dash: '8 3 2 3', width: 2 },
};
const C_STIMULATES = '#34d399';
const C_INHIBITS = '#fb7185';
const C_QUIET = '#475569';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';

const visibleHormones = (scenario: ScenarioId) => HORMONES.filter((h) => h.id !== 'hcg' || scenario === 'early-pregnancy');

function Slider({ label, value, min, max, display, note, onChange }: {
  label: string; value: number; min: number; max: number; display: string; note?: string; onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm text-slate-200">{label}</label>
        <span className="text-sm tabular-nums text-white">{display}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={1} value={value} aria-valuetext={display} onChange={(e) => onChange(Number(e.target.value))} className="h-6 w-full accent-sky-500 touch:h-10" />
      {note && <p className="text-[11px] leading-snug text-slate-400">{note}</p>}
    </div>
  );
}

/** Hormone curves above a strip showing the thickness of the uterine lining, on one shared day axis */
function Chart({ params, day, showTypical, hideAhead }: { params: CycleParams; day: number; showTypical: boolean; hideAhead: boolean }) {
  const days = timelineDays(params);
  const ov = ovulationDay(params.cycleLength);
  const X0 = 30, X1 = 334, Y0 = 10, Y1 = 124, L0 = 144, L1 = 182;
  const x = (d: number) => X0 + ((d - 1) / (days - 1)) * (X1 - X0);
  const y = (v: number) => Y1 - (v / 100) * (Y1 - Y0);
  const limit = hideAhead ? day : days;
  const hormones = visibleHormones(params.scenario);
  const paths = useMemo(() => {
    const line = (p: CycleParams, h: HormoneId) => curve(p, h).filter((pt) => pt.day <= limit && pt.day <= days)
      .map((pt, i) => `${i ? 'L' : 'M'}${x(pt.day).toFixed(1)} ${y(pt.value).toFixed(1)}`).join('');
    const typical: CycleParams = { scenario: 'typical', cycleLength: params.cycleLength };
    return hormones.map((h) => ({ id: h.id, d: line(params, h.id), typical: showTypical && h.id !== 'hcg' ? line(typical, h.id) : '' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.scenario, params.cycleLength, limit, showTypical]);
  const lining = useMemo(() => {
    let top = '';
    const last = Math.min(limit, days);
    for (let d = 1; d <= last; d += 0.5) top += `L${x(d).toFixed(1)} ${(L1 - (endometriumAt(params, d).thickness / 100) * (L1 - L0)).toFixed(1)}`;
    return `M${x(1).toFixed(1)} ${L1}${top}L${x(last).toFixed(1)} ${L1}Z`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.scenario, params.cycleLength, limit]);
  const ticks: number[] = [];
  for (let d = 1; d <= days; d += 7) ticks.push(d);
  const cycling = ovulates(params.scenario);
  const now = levelsAt(params, day);
  const summary = `Chart of relative hormone levels across ${days} days. On day ${day}: ${hormones.map((h) => `${h.short} ${levelWord(now[h.id])}`).join(', ')}. Lining of the uterus: ${endometriumAt(params, day).stage.replace(/-/g, ' ')}.`;
  return (
    <svg viewBox="0 -4 340 214" className="h-auto w-full" role="img" aria-label={summary}>
      {/* bleeding days and the next expected bleed */}
      {cycling && <rect x={x(1)} y={Y0} width={x(MENSES_DAYS + 1) - x(1)} height={L1 - Y0} fill="#fb7185" opacity={0.1} />}
      {[0, 50, 100].map((v) => <line key={v} x1={X0} x2={X1} y1={y(v)} y2={y(v)} stroke="#334155" strokeWidth={0.6} />)}
      <text x={X0 - 4} y={y(100) + 3} fontSize={8} fill="#94a3b8" textAnchor="end">high</text>
      <text x={X0 - 4} y={y(0) + 3} fontSize={8} fill="#94a3b8" textAnchor="end">low</text>
      <text x={X0 - 4} y={L0 + 12} fontSize={8} fill="#94a3b8" textAnchor="end">lining</text>
      <line x1={X0} x2={X1} y1={L1} y2={L1} stroke="#475569" strokeWidth={0.8} />
      {ticks.map((d) => (
        <g key={d}>
          <line x1={x(d)} x2={x(d)} y1={L1} y2={L1 + 3} stroke="#64748b" strokeWidth={0.8} />
          <text x={x(d)} y={L1 + 12} fontSize={8} fill="#94a3b8" textAnchor="middle">{d}</text>
        </g>
      ))}
      {/* the caption sits on its own line under the day numbers, so it can never run into one of them */}
      <text x={X1} y={207} fontSize={8} fill="#94a3b8" textAnchor="end">day (day 1 = first day of bleeding)</text>
      {cycling && (!hideAhead || day >= ov) && (
        <g>
          <line x1={x(ov)} x2={x(ov)} y1={Y0 - 9} y2={L1} stroke="#e2e8f0" strokeWidth={0.8} strokeDasharray="1.5 3" />
          {/* named above the plot, where no curve can run through the word */}
          <text x={x(ov) + 3} y={Y0 - 3} fontSize={8} fill="#e2e8f0">ovulation</text>
        </g>
      )}
      {params.scenario === 'early-pregnancy' && (!hideAhead || day > params.cycleLength) && (
        <g>
          <line x1={x(params.cycleLength + 1)} x2={x(params.cycleLength + 1)} y1={Y0 - 9} y2={L1} stroke="#94a3b8" strokeWidth={0.8} strokeDasharray="1.5 3" />
          <text x={x(params.cycleLength + 1) + 3} y={Y0 - 3} fontSize={8} fill="#94a3b8">bleed expected</text>
        </g>
      )}
      <path d={lining} fill="#be123c" opacity={0.55} />
      {paths.map((p) => p.typical && <path key={`t-${p.id}`} d={p.typical} fill="none" stroke={STYLE[p.id].color} strokeWidth={1} opacity={0.3} />)}
      {paths.map((p) => p.d && (
        <path key={p.id} d={p.d} fill="none" stroke={STYLE[p.id].color} strokeWidth={STYLE[p.id].width} strokeDasharray={STYLE[p.id].dash} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {/* the selected day */}
      <line x1={x(day)} x2={x(day)} y1={Y0 - 4} y2={L1} stroke="#f8fafc" strokeWidth={1.2} />
      {hormones.map((h) => <circle key={h.id} cx={x(day)} cy={y(now[h.id])} r={3} fill={STYLE[h.id].color} stroke="#0f172a" strokeWidth={1} />)}
    </svg>
  );
}

function LineSample({ id }: { id: HormoneId }) {
  return (
    <svg viewBox="0 0 26 8" className="h-2 w-6 shrink-0" aria-hidden>
      <line x1={1} x2={25} y1={4} y2={4} stroke={STYLE[id].color} strokeWidth={STYLE[id].width + 0.6} strokeDasharray={STYLE[id].dash} strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ the ovary and the lining, drawn as schematics */

const C_OVARY = '#1e293b';
const C_FOLLICLE_WALL = '#0369a1';
const C_FOLLICLE_FLUID = '#0c4a6e';
const C_FOLLICLE_LINE = '#38bdf8';
const OVARY = { cx: 92, cy: 54, rx: 70, ry: 40 };
/** where the dominant follicle ends up: against the surface, which it pushes outward before it ruptures */
const SURFACE_SPOT = { cx: 128, cy: 40 };
/** direction of the surface from that spot (up and to the right), in degrees */
const STIGMA_ANGLE = -50;

const polar = (cx: number, cy: number, r: number, degrees: number): [number, number] => {
  const a = (degrees * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
/** most of a circle, leaving an opening of `gap` degrees that faces `toward` */
function openCircle(cx: number, cy: number, r: number, toward: number, gap: number): string {
  const [x0, y0] = polar(cx, cy, r, toward + gap / 2);
  const [x1, y1] = polar(cx, cy, r, toward - gap / 2);
  return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 1 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}
/** a closed, evenly folded outline: the folded wall of a corpus luteum */
function foldedOutline(cx: number, cy: number, r: number, folds: number, depth: number): string {
  const n = folds * 8;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + depth * Math.cos(a * folds));
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}Z`;
}

/**
 * A follicle with a fluid space (antrum): the wall of granulosa and theca cells, the fluid, and the egg on its mound of cells against the wall.
 * `fading` draws a follicle that lost the race and is shrinking away (atresia).
 */
function AntralFollicle({ cx, cy, r, fading = false }: { cx: number; cy: number; r: number; fading?: boolean }) {
  const wall = Math.max(1.2, r * 0.15);
  const mound = Math.max(1.7, r * 0.27);
  const [ex, ey] = polar(cx, cy, r - wall - mound * 0.7, 35);
  return (
    <g opacity={fading ? 0.5 : 1}>
      <circle cx={cx} cy={cy} r={r} fill={C_FOLLICLE_WALL} stroke={C_FOLLICLE_LINE} strokeWidth={r > 10 ? 1.8 : 1.2} strokeDasharray={fading ? '2 2' : undefined} />
      <circle cx={cx} cy={cy} r={r - wall} fill={C_FOLLICLE_FLUID} />
      <circle cx={ex} cy={ey} r={mound} fill={C_FOLLICLE_WALL} />
      <circle cx={ex} cy={ey} r={Math.max(1.1, mound * 0.5)} fill="#f8fafc" />
    </g>
  );
}

/** Schematic ovary (original, drawn for this page) */
function OvaryDrawing({ state }: { state: OvaryState }) {
  const t = state.follicleSize;
  const follicleR = 5 + t * 19;
  // the leading follicle starts deep in the ovary and reaches the surface as it grows
  const fx = 98 + (SURFACE_SPOT.cx - 98) * t, fy = 60 + (SURFACE_SPOT.cy - 60) * t;
  const luteumR = 7 + state.corpusLuteumSize * 15;
  const ovulating = state.stage === 'ovulation';
  const hasLuteum = state.corpusLuteumSize > 0 && !ovulating;
  const regressing = state.stage === 'regressing-corpus-luteum';
  const ruptureR = 21;
  // the part of the outline pushed out by a follicle at the surface (hidden while the follicle is still deep)
  const bulge = ovulating ? { cx: SURFACE_SPOT.cx, cy: SURFACE_SPOT.cy, r: ruptureR + 2.5 } : t > 0 ? { cx: fx, cy: fy, r: follicleR + 2.5 } : null;
  const leading = state.stage === 'dominant-follicle' || state.stage === 'persistent-follicle';
  // the followers of the cohort: growing with the leader at first, shrinking away once one follicle dominates
  const followerScale = state.stage === 'cohort' ? 1 : state.stage === 'dominant-follicle' ? Math.max(0.45, 1 - t * 0.6) : 0;
  const followerBase = state.stage === 'cohort' ? follicleR : 5 + 0.32 * 19;
  const [eggX, eggY] = polar(SURFACE_SPOT.cx, SURFACE_SPOT.cy, ruptureR + 15, STIGMA_ANGLE);
  const [gapX, gapY] = polar(SURFACE_SPOT.cx, SURFACE_SPOT.cy, ruptureR + 1, STIGMA_ANGLE);
  const wallOfLeader = Math.max(1.2, follicleR * 0.15), moundOfLeader = Math.max(1.7, follicleR * 0.27);
  const [leaderEggX, leaderEggY] = polar(fx, fy, follicleR - wallOfLeader - moundOfLeader * 0.7, 35);
  const label = hasLuteum
    ? (state.stage === 'corpus-luteum-of-pregnancy' ? 'corpus luteum of pregnancy' : regressing ? 'corpus luteum, shrinking' : 'corpus luteum')
    : ovulating ? 'ruptured follicle'
      : state.stage === 'quiescent' ? 'small follicles only'
        : state.stage === 'cohort' ? 'several growing follicles'
          : state.stage === 'persistent-follicle' ? 'follicle that has not ruptured' : 'dominant follicle';
  return (
    <svg viewBox="0 0 200 120" className="h-auto w-full" role="img" aria-label={`Schematic ovary. ${state.description}`}>
      {/* outline of the ovary, joined with the bulge of a follicle that has reached the surface */}
      <ellipse cx={OVARY.cx} cy={OVARY.cy} rx={OVARY.rx} ry={OVARY.ry} fill={C_OVARY} stroke="#94a3b8" strokeWidth={1.5} />
      {bulge && (ovulating
        ? <path d={openCircle(bulge.cx, bulge.cy, bulge.r, STIGMA_ANGLE, 44)} fill={C_OVARY} stroke="#94a3b8" strokeWidth={1.5} />
        : <circle cx={bulge.cx} cy={bulge.cy} r={bulge.r} fill={C_OVARY} stroke="#94a3b8" strokeWidth={1.5} />)}
      <ellipse cx={OVARY.cx} cy={OVARY.cy} rx={OVARY.rx - 0.75} ry={OVARY.ry - 0.75} fill={C_OVARY} />
      {bulge && <circle cx={bulge.cx} cy={bulge.cy} r={bulge.r - 0.75} fill={C_OVARY} />}
      {/* resting small follicles: present all the time */}
      <g fill="#0f172a" stroke="#64748b" strokeWidth={1}>
        <circle cx={44} cy={48} r={4} /><circle cx={56} cy={72} r={3.5} /><circle cx={70} cy={30} r={3} /><circle cx={134} cy={78} r={3.5} /><circle cx={94} cy={87} r={3} />
      </g>
      {followerScale > 0 && (
        <g>
          <AntralFollicle cx={62} cy={56} r={followerBase * 0.7 * followerScale} fading={state.stage !== 'cohort'} />
          <AntralFollicle cx={110} cy={77} r={followerBase * 0.6 * followerScale} fading={state.stage !== 'cohort'} />
          <AntralFollicle cx={86} cy={33} r={followerBase * 0.5 * followerScale} fading={state.stage !== 'cohort'} />
        </g>
      )}
      {t > 0 && <AntralFollicle cx={fx} cy={fy} r={follicleR} />}
      {leading && (
        <g>
          <path d={`M${(leaderEggX + 1.5).toFixed(1)} ${(leaderEggY + 1).toFixed(1)}L166 76`} stroke="#e2e8f0" strokeWidth={0.7} />
          <text x={168} y={80} fontSize={10} fill="#e2e8f0">egg</text>
        </g>
      )}
      {ovulating && (
        <g>
          {/* the emptied follicle: its wall is torn where it touched the surface, and the fluid and the egg leave through the tear */}
          <path d={openCircle(SURFACE_SPOT.cx, SURFACE_SPOT.cy, ruptureR, STIGMA_ANGLE, 44)} fill={C_FOLLICLE_WALL} stroke={C_FOLLICLE_LINE} strokeWidth={1.8} />
          <circle cx={SURFACE_SPOT.cx} cy={SURFACE_SPOT.cy} r={ruptureR - 4} fill={C_FOLLICLE_FLUID} />
          <path d={`M${gapX.toFixed(1)} ${gapY.toFixed(1)}L${eggX.toFixed(1)} ${eggY.toFixed(1)}`} stroke={C_FOLLICLE_LINE} strokeWidth={5} strokeLinecap="round" opacity={0.35} />
          <path d={`M${gapX.toFixed(1)} ${gapY.toFixed(1)}L${eggX.toFixed(1)} ${eggY.toFixed(1)}`} stroke="#f8fafc" strokeWidth={1} strokeDasharray="2 2" />
          {/* the egg leaves with a coat of follicle cells around it */}
          <circle cx={eggX} cy={eggY} r={5.2} fill={C_FOLLICLE_WALL} stroke={C_FOLLICLE_LINE} strokeWidth={0.8} strokeDasharray="1.2 1.2" />
          <circle cx={eggX} cy={eggY} r={2.8} fill="#f8fafc" />
          <text x={eggX + 9} y={eggY + 3.5} fontSize={10} fill="#e2e8f0">egg</text>
        </g>
      )}
      {hasLuteum && (
        <g opacity={regressing ? 0.75 : 1}>
          {/* the corpus luteum: the folded wall of the emptied follicle, with the remains of the cavity at its center */}
          <path d={foldedOutline(124, 43, luteumR, 9, 0.07)} fill={regressing ? '#7c5a12' : '#a16207'} stroke="#fde047" strokeWidth={regressing ? 1.2 : 1.8} strokeDasharray={regressing ? '3 2' : undefined} strokeLinejoin="round" />
          <path d={foldedOutline(124, 43, luteumR * 0.6, 7, 0.16)} fill="none" stroke="#fde047" strokeWidth={0.9} opacity={0.55} strokeLinejoin="round" />
          <circle cx={124} cy={43} r={luteumR * 0.22} fill="#713f12" />
        </g>
      )}
      <text x={OVARY.cx} y={111} fontSize={10} fill="#94a3b8" textAnchor="middle">{label}</text>
    </svg>
  );
}

/** a line that winds from side to side as it climbs from y0 up to y1: `step` is the height of one bend */
function windingLine(x: number, y0: number, y1: number, amplitude: number, step: number): string {
  let d = `M${x} ${y0.toFixed(1)}`;
  let y = y0, side = 1;
  while (y - step >= y1) { d += `q${side * amplitude} ${-step / 2} 0 ${-step}`; y -= step; side = -side; }
  return y > y1 ? `${d}L${x} ${y1.toFixed(1)}` : d;
}

/** Schematic slice of the wall of the uterus (original, drawn for this page) */
function LiningDrawing({ state }: { state: EndometriumState }) {
  const X0 = 8, X1 = 128, BASE = 88, BASAL = 7;
  // the basal layer keeps its thickness and is never shed; only the functional layer above it grows and is lost
  const functional = (state.thickness / 100) * 48;
  const basalTop = BASE - BASAL, top = basalTop - functional;
  const stage = state.stage;
  const secretory = stage === 'secretory' || stage === 'decidua' || stage === 'breaking-down';
  const shedding = stage === 'shedding';
  const glands = [20, 44, 68, 92, 116], arteries = [32, 56, 80, 104];
  // how far up the functional layer the spiral arteries reach
  const reach = secretory ? 0.9 : shedding ? 0.55 : stage === 'thin' ? 0.3 : 0.5;
  const arteryTop = basalTop - functional * reach;
  // surface of the lining: smooth, or torn while it is being shed
  let surface = `M${X0} ${basalTop}V${top.toFixed(1)}`;
  if (shedding) {
    for (let x = X0 + 8, i = 0; x <= X1; x += 8, i++) surface += `L${x} ${(top + (i % 2 ? -1 : 1) * Math.min(3.5, functional * 0.35)).toFixed(1)}`;
    surface += `L${X1} ${top.toFixed(1)}`;
  } else surface += `H${X1}`;
  surface += `V${basalTop}Z`;
  // the name of the functional layer takes two lines; it stays clear of the name of the basal layer however thin the layer is
  const labelY = Math.min((top + basalTop) / 2 + 8, basalTop - 4);
  return (
    <svg viewBox="0 0 200 120" className="h-auto w-full" role="img" aria-label={`Schematic lining of the uterus, relative thickness ${Math.round(state.thickness)} of 100. ${state.description}`}>
      <text x={X0 + 2} y={11} fontSize={10} fill="#94a3b8">cavity of the uterus</text>
      {/* muscle wall, then the two layers of the lining */}
      <rect x={X0} y={BASE} width={X1 - X0} height={18} fill="#475569" />
      <text x={(X0 + X1) / 2} y={BASE + 12.5} fontSize={10} fill="#e2e8f0" textAnchor="middle">muscle wall</text>
      <rect x={X0} y={basalTop} width={X1 - X0} height={BASAL} fill="#881337" />
      <path d={surface} fill={secretory ? '#be123c' : '#9f1239'} opacity={stage === 'breaking-down' ? 0.6 : 0.85} />
      {!shedding && <path d={`M${X0} ${top.toFixed(1)}H${X1}`} stroke="#fda4af" strokeWidth={1} />}
      {/* spiral arteries: straight through the basal layer, coiled in the functional layer; drawn broken when they tighten before a bleed */}
      {arteries.map((ax) => (
        <g key={ax} fill="none" stroke="#fb7185" strokeWidth={1.1} strokeLinecap="round" strokeDasharray={stage === 'breaking-down' ? '1.5 2' : undefined}>
          <path d={`M${ax} ${BASE}V${basalTop}`} />
          {functional * reach > 3 && <path d={windingLine(ax, basalTop, arteryTop, 2.2, 3.4)} />}
        </g>
      ))}
      {/* glands: rooted in the basal layer and open at the surface; straight while growing, winding once progesterone acts */}
      {glands.map((gx) => (
        <path
          key={gx} fill="none" stroke="#fecdd3" strokeWidth={1.8} strokeLinecap="round"
          d={secretory && functional > 12 ? windingLine(gx, BASE - 2, top + 1, 3.6, 7.5) : `M${gx} ${BASE - 2}V${(top + (shedding ? 3 : 1)).toFixed(1)}`}
        />
      ))}
      {shedding && (
        <g>
          {/* pieces of the functional layer and blood leaving through the cavity */}
          <g fill="#9f1239" opacity={0.85}>
            <path d={`M26 ${top - 9}l7 -2l3 4l-6 3z`} /><path d={`M70 ${top - 13}l6 1l1 5l-7 1z`} /><path d={`M104 ${top - 8}l7 -3l2 5l-6 2z`} />
          </g>
          <g fill="#fb7185"><circle cx={48} cy={top - 7} r={2} /><circle cx={56} cy={top - 13} r={1.5} /><circle cx={88} cy={top - 7} r={2} /><circle cx={120} cy={top - 14} r={1.5} /></g>
        </g>
      )}
      {/* names of the layers */}
      <g stroke="#94a3b8" strokeWidth={0.8} fill="none">
        <path d={`M${X1 + 3} ${top.toFixed(1)}h3V${(basalTop - 0.8).toFixed(1)}h-3`} />
        <path d={`M${X1 + 3} ${basalTop + 0.8}h3V${BASE - 0.8}h-3`} />
      </g>
      <text x={X1 + 9} y={labelY - 10} fontSize={10} fill="#cbd5e1">functional</text>
      <text x={X1 + 9} y={labelY} fontSize={10} fill="#cbd5e1">layer</text>
      <text x={X1 + 9} y={BASE - BASAL / 2 + 3.5} fontSize={10} fill="#cbd5e1">basal layer</text>
      {/* key */}
      <path d="M10 111h10" stroke="#fecdd3" strokeWidth={1.8} strokeLinecap="round" />
      <text x={24} y={114.5} fontSize={10} fill="#94a3b8">gland</text>
      <path d="M62 111q2 -3 4 0t4 0t4 0t4 0" fill="none" stroke="#fb7185" strokeWidth={1.1} strokeLinecap="round" />
      <text x={82} y={114.5} fontSize={10} fill="#94a3b8">spiral artery</text>
    </svg>
  );
}

/** The hypothalamus, pituitary and ovary with the signals between them; active signals are drawn bold */
function AxisDrawing({ arrows }: { arrows: FeedbackArrow[] }) {
  const byId: Partial<Record<ArrowId, FeedbackArrow>> = {};
  arrows.forEach((a) => { byId[a.id] = a; });
  const stroke = (a: FeedbackArrow) => (a.active ? (a.effect === 'stimulates' ? C_STIMULATES : C_INHIBITS) : C_QUIET);
  const line = (a: FeedbackArrow) => ({ fill: 'none', stroke: stroke(a), strokeWidth: a.active ? 2.6 : 1.2, strokeDasharray: a.active ? undefined : '3 3' });
  // the end of an arrow arriving from the right at (x, y): a head for "stimulates", a bar for "inhibits"
  const endLeft = (a: FeedbackArrow, x: number, y: number) => a.effect === 'stimulates'
    ? <path d={`M${x} ${y}l7 -4v8z`} fill={stroke(a)} />
    : <path d={`M${x + 1} ${y - 5}v10`} stroke={stroke(a)} strokeWidth={a.active ? 3 : 1.6} />;
  const endRight = (a: FeedbackArrow, x: number, y: number) => a.effect === 'stimulates'
    ? <path d={`M${x} ${y}l-7 -4v8z`} fill={stroke(a)} />
    : <path d={`M${x - 1} ${y - 5}v10`} stroke={stroke(a)} strokeWidth={a.active ? 3 : 1.6} />;
  const box = (yTop: number, label: string) => (
    <g>
      <rect x={96} y={yTop} width={112} height={30} rx={5} fill="#1e293b" stroke="#94a3b8" strokeWidth={1.2} />
      <text x={152} y={yTop + 19} fontSize={10.5} fill="#f1f5f9" textAnchor="middle">{label}</text>
    </g>
  );
  const down = (a: FeedbackArrow | undefined, y1: number, y2: number, label: string) => a && (
    <g>
      <path d={`M152 ${y1}V${y2 - 6}`} {...line(a)} />
      <path d={`M152 ${y2}l-4 -7h8z`} fill={stroke(a)} />
      <text x={158} y={(y1 + y2) / 2 + 3} fontSize={9} fill={a.active ? '#f1f5f9' : '#94a3b8'}>{label} +</text>
    </g>
  );
  const lanes: { id: ArrowId; lane: number; from: number; pit: number; hyp: number; short: string }[] = [
    { id: 'estradiol-negative', lane: 236, from: 160, pit: 96, hyp: 28, short: 'E2 −' },
    { id: 'estradiol-positive', lane: 264, from: 168, pit: 90, hyp: 22, short: 'E2 +' },
    { id: 'progesterone-negative', lane: 292, from: 176, pit: 84, hyp: 16, short: 'P4 −' },
  ];
  const hcg = byId.hcg, exo = byId.exogenous;
  const active = arrows.filter((a) => a.active).map((a) => `${a.label}, ${a.effect}`).join('; ');
  return (
    <svg viewBox="0 0 320 196" className="mx-auto h-auto w-full max-w-md" role="img" aria-label={`Diagram of the signals between hypothalamus, anterior pituitary and ovary. Active now: ${active || 'none'}.`}>
      {lanes.map((l) => {
        const a = byId[l.id];
        if (!a) return null;
        return (
          <g key={l.id}>
            <path d={`M208 ${l.from}H${l.lane}V${l.hyp}H216`} {...line(a)} />
            <path d={`M${l.lane} ${l.pit}H216`} {...line(a)} />
            {endLeft(a, 209, l.hyp)}
            {endLeft(a, 209, l.pit)}
            <rect x={l.lane - 13} y={119} width={26} height={13} rx={2} fill="#0f172a" />
            <text x={l.lane} y={129} fontSize={9} fill={a.active ? '#f1f5f9' : '#94a3b8'} textAnchor="middle" fontWeight={a.active ? 700 : 400}>{l.short}</text>
          </g>
        );
      })}
      {down(byId.gnrh, 42, 76, 'GnRH')}
      {down(byId.gonadotropins, 110, 146, 'FSH, LH')}
      {box(12, AXIS_NODE_LABEL.hypothalamus)}
      {box(78, AXIS_NODE_LABEL.pituitary)}
      {box(148, AXIS_NODE_LABEL.ovary)}
      {hcg && (
        <g>
          <rect x={4} y={148} width={66} height={30} rx={5} fill="#1e293b" stroke="#94a3b8" strokeWidth={1.2} />
          <text x={37} y={160} fontSize={9} fill="#f1f5f9" textAnchor="middle">Implanting</text>
          <text x={37} y={171} fontSize={9} fill="#f1f5f9" textAnchor="middle">embryo</text>
          <path d="M70 163H88" {...line(hcg)} />
          {endRight(hcg, 95, 163)}
          <text x={82} y={144} fontSize={9} fill={hcg.active ? '#f1f5f9' : '#94a3b8'} textAnchor="middle">hCG +</text>
        </g>
      )}
      {exo && (
        <g>
          <rect x={4} y={45} width={66} height={30} rx={5} fill="#1e293b" stroke="#94a3b8" strokeWidth={1.2} />
          <text x={37} y={57} fontSize={9} fill="#f1f5f9" textAnchor="middle">Pill, patch</text>
          <text x={37} y={68} fontSize={9} fill="#f1f5f9" textAnchor="middle">or ring</text>
          <path d="M70 52L90 30" {...line(exo)} />
          <path d="M70 68L90 90" {...line(exo)} />
          {endRight(exo, 95, 28)}
          {endRight(exo, 95, 92)}
          <text x={80} y={64} fontSize={11} fill="#f1f5f9" textAnchor="middle">−</text>
        </g>
      )}
    </svg>
  );
}

function Quiz({ onShow }: { onShow: (scenario: ScenarioId, cycleLength: number, day: number, hideAhead: boolean) => void }) {
  const graph = useGraph();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Trend>>({});
  const q = QUIZ_PROMPTS[index];
  const chosen = answers[q.id];
  const answered = chosen !== undefined;
  const done = Object.keys(answers).length;
  const score = QUIZ_PROMPTS.filter((x) => answers[x.id] === x.expected).length;
  const go = (i: number) => {
    const next = QUIZ_PROMPTS[i];
    setIndex(i);
    if (answers[next.id] === undefined) onShow(next.scenario, next.cycleLength, next.day, true);
  };
  const hormone = HORMONES.filter((h) => h.id === q.hormone)[0];
  return (
    <section className={PANEL} aria-label="Predict the next change">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Predict the next change: {index + 1} of {QUIZ_PROMPTS.length}</h2>
        <span className="text-sm text-slate-300">{score} right of {done} answered</span>
      </div>
      <p className="mt-2 leading-relaxed text-slate-200">{q.stem}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => onShow(q.scenario, q.cycleLength, q.day, !answered)}>
          Set the timeline to this moment{answered ? '' : ' (hides the days ahead)'}
        </Button>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3" role="group" aria-label={`What happens to ${hormone.short}?`}>
        {TREND_OPTIONS.map((t) => {
          const picked = chosen === t;
          const reveal = answered && t === q.expected;
          return (
            <Button
              key={t} variant="outline" aria-pressed={picked} disabled={answered && !picked && !reveal}
              onClick={() => { if (!answered) setAnswers((a) => ({ ...a, [q.id]: t })); }}
              className={`!justify-start !whitespace-normal text-left ${reveal ? '!border-emerald-400 !text-emerald-200' : picked ? '!border-rose-400 !text-rose-200' : ''}`}
            >
              {answered && (reveal ? '✓ ' : picked ? '✗ ' : '')}{TREND_LABEL[t]}
            </Button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <div className="mt-3 space-y-2 rounded-lg border border-slate-600 bg-slate-950/60 p-3 text-sm">
            <p className="font-semibold text-white">{chosen === q.expected ? 'Yes.' : 'Not in this model.'} {hormone.short}: {TREND_LABEL[q.expected].toLowerCase()}.</p>
            <p className="leading-relaxed text-slate-300"><LinkedText text={q.explanation} graph={graph} /></p>
            <Button variant="outline" onClick={() => onShow(q.scenario, q.cycleLength, q.day + q.horizonDays, false)}>See it on the timeline</Button>
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" disabled={index === 0} onClick={() => go(index - 1)}>Previous</Button>
        <Button variant="outline" disabled={index === QUIZ_PROMPTS.length - 1} onClick={() => go(index + 1)}>Next question</Button>
        {done > 0 && <Button onClick={() => { setAnswers({}); setIndex(0); }}>Start again</Button>}
      </div>
      <p className="mt-2 text-[11px] leading-snug text-slate-400">Answers describe this model’s typical shapes. They are for learning the feedback loops, not for interpreting anyone’s results.</p>
    </section>
  );
}

export default function MenstrualCycleLab() {
  const graph = useGraph();
  const [scenario, setScenario] = useState<ScenarioId>('typical');
  const [cycleLength, setCycleLength] = useState(DEFAULT_CYCLE_LENGTH);
  const [dayRaw, setDay] = useState(1);
  const [showTypical, setShowTypical] = useState(true);
  const [hideAhead, setHideAhead] = useState(false);

  const params: CycleParams = useMemo(() => ({ scenario, cycleLength }), [scenario, cycleLength]);
  const days = timelineDays(params);
  const day = Math.min(Math.max(1, dayRaw), days);
  const info = SCENARIO_BY_ID[scenario];
  const levels = levelsAt(params, day);
  const phase = phaseAt(params, day);
  const ovary = ovaryAt(params, day);
  const lining = endometriumAt(params, day);
  const arrows = feedbackAt(params, day);
  const hormones = visibleHormones(scenario);
  const ov = ovulationDay(cycleLength);
  const lengthMatters = ovulates(scenario);

  const show = (s: ScenarioId, length: number, d: number, hide: boolean) => {
    const p = { scenario: s, cycleLength: length };
    setScenario(s); setCycleLength(length); setDay(Math.min(d, timelineDays(p))); setHideAhead(hide);
  };

  return (
    <div className="space-y-4 text-slate-200">
      <p className="max-w-3xl text-sm text-slate-300">
        <LinkedText text="Move through the days and watch the pituitary hormones, the ovary and the lining of the uterus change together. Background: [[phys.menstrual-cycle]], [[phys.hpg-axis]], [[phys.sex-hormones]] and [[phys.hormone-feedback]]." graph={graph} />
      </p>
      <p role="note" className="rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-sm text-amber-100">
        Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.
      </p>
      <p className="max-w-3xl text-xs leading-relaxed text-slate-400">{MODEL_NOTE}</p>

      <section className={PANEL} aria-label="Scenario and timeline controls">
        <div className="text-sm text-slate-200" id="mcl-scenario-label">Scenario</div>
        <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby="mcl-scenario-label">
          {SCENARIOS.map((s) => (
            <Button key={s.id} variant="outline" active={s.id === scenario} aria-pressed={s.id === scenario} onClick={() => { setScenario(s.id); setHideAhead(false); }}>{s.short}</Button>
          ))}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-300"><LinkedText text={info.summary} graph={graph} /></p>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Slider
            label="Cycle length" value={cycleLength} min={MIN_CYCLE_LENGTH} max={MAX_CYCLE_LENGTH} display={`${cycleLength} days`} onChange={setCycleLength}
            note={lengthMatters
              ? `Ovulation is drawn on day ${ov}. In this model the days after ovulation are fixed at 14 and the follicular phase takes up the difference; in people both phases vary.`
              : 'With no ovulation there are no phases to shift; this only sets how many days are shown.'}
          />
          <div>
            <Slider
              label="Day" value={day} min={1} max={days} display={`day ${day} of ${days}`} onChange={setDay}
              note="Day 1 is the first day of bleeding. Use the slider, the arrow keys or the buttons."
            />
            <div className="mt-1 flex flex-wrap gap-1.5">
              <Button variant="outline" disabled={day <= 1} onClick={() => setDay(day - 1)}>Previous day</Button>
              <Button variant="outline" disabled={day >= days} onClick={() => setDay(day + 1)}>Next day</Button>
              {lengthMatters && <Button variant="outline" onClick={() => setDay(ov)}>Go to ovulation</Button>}
            </div>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          {scenario !== 'typical' && (
            <label className="flex items-center gap-2 text-sm text-slate-200 touch:min-h-[44px]">
              <input type="checkbox" className="h-4 w-4 accent-sky-500" checked={showTypical} onChange={(e) => setShowTypical(e.target.checked)} />
              Show the typical cycle faintly for comparison
            </label>
          )}
          <label className="flex items-center gap-2 text-sm text-slate-200 touch:min-h-[44px]">
            <input type="checkbox" className="h-4 w-4 accent-sky-500" checked={hideAhead} onChange={(e) => setHideAhead(e.target.checked)} />
            Hide the days ahead (to predict before you look)
          </label>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className={`${PANEL} min-w-0`} aria-label="Hormone curves and lining">
          <h2 className="text-sm font-semibold text-white">Hormones and lining across the {scenario === 'early-pregnancy' ? 'cycle and the two weeks after' : 'cycle'}</h2>
          <Chart params={params} day={day} showTypical={showTypical && scenario !== 'typical'} hideAhead={hideAhead} />
          <ul className="mt-2 grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2" aria-label={`Relative levels on day ${day}`}>
            {hormones.map((h) => (
              <li key={h.id} className="flex items-center gap-2">
                <LineSample id={h.id} />
                <span className="min-w-0 flex-1 text-slate-200">{h.short}: <span className="text-white">{levelWord(levels[h.id])}</span></span>
                <span className="tabular-nums text-xs text-slate-400">{Math.round(levels[h.id])} of 100</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] leading-snug text-slate-400">
            Relative units: 100 is about the highest that hormone reaches on this screen, so the lines cannot be compared with each other or with a lab report.
            The red band at the bottom is the relative thickness of the lining.{showTypical && scenario !== 'typical' ? ' Faint lines: the typical cycle.' : ''}
          </p>
        </section>

        <section className={`${PANEL} min-w-0`} aria-label="What is happening on this day">
          <div aria-live="polite">
            <h2 className="text-sm font-semibold text-white">Day {day}: {phase.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-300"><LinkedText text={phase.text} graph={graph} /></p>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <h3 className="text-xs uppercase tracking-wider text-slate-400">Ovary</h3>
              <div className="mx-auto max-w-[340px]"><OvaryDrawing state={ovary} /></div>
              <p className="text-xs leading-snug text-slate-300">{ovary.description}</p>
            </div>
            <div>
              <h3 className="text-xs uppercase tracking-wider text-slate-400">Lining of the uterus</h3>
              <div className="mx-auto max-w-[340px]"><LiningDrawing state={lining} /></div>
              <p className="text-xs leading-snug text-slate-300">{lining.description}</p>
            </div>
          </div>
        </section>
      </div>

      <section className={PANEL} aria-label="Feedback between hypothalamus, pituitary and ovary">
        <h2 className="text-sm font-semibold text-white">Feedback on day {day}</h2>
        <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <AxisDrawing arrows={arrows} />
            <p className="text-[11px] leading-snug text-slate-400">
              Bold lines are the signals doing the work now; dashed grey lines are quiet. An arrowhead and “+” mean stimulates; a flat bar and “−” mean inhibits. E2 is estradiol, P4 is progesterone.
            </p>
          </div>
          <ul className="space-y-1.5">
            {arrows.map((a) => (
              <li key={a.id} className={`rounded-lg border p-2 text-sm ${a.active ? 'border-sky-400/60 bg-sky-500/5' : 'border-slate-700 bg-slate-950/40'}`}>
                <div className={a.active ? 'font-semibold text-white' : 'text-slate-300'}>
                  {a.label}: {AXIS_NODE_LABEL[a.from]} {a.effect === 'stimulates' ? 'stimulates (+)' : 'inhibits (−)'}{' '}
                  {a.to === 'hypothalamus-and-pituitary' ? 'hypothalamus and pituitary' : AXIS_NODE_LABEL[a.to].toLowerCase()}
                  <span className="font-normal text-slate-400"> · {a.active ? 'active' : 'quiet'}</span>
                </div>
                <p className="mt-0.5 text-xs leading-snug text-slate-300">{a.why}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={PANEL} aria-label={`${info.title}: what changes and why`}>
        <h2 className="text-sm font-semibold text-white">{info.title}: {info.changes.length ? 'what changes from the typical cycle, and why' : 'the reference pattern'}</h2>
        {info.changes.length > 0 && (
          <dl className="mt-2 grid gap-2 md:grid-cols-2">
            {info.changes.map((c) => {
              const h = HORMONES.filter((x) => x.id === c.hormone)[0];
              return (
                <div key={c.hormone} className="rounded-lg border border-slate-700 bg-slate-950/40 p-2 text-sm">
                  <dt className="flex items-center gap-2 font-semibold text-white">
                    {h && <LineSample id={h.id} />}
                    {h ? h.short : c.hormone === 'lining' ? 'Lining of the uterus' : 'Ovary'}: {c.change}
                  </dt>
                  <dd className="mt-0.5 leading-snug text-slate-300">{c.why}</dd>
                </div>
              );
            })}
          </dl>
        )}
        <p className="mt-2 text-xs leading-relaxed text-slate-400"><span className="text-slate-300">What this drawing leaves out: </span><LinkedText text={info.caveat} graph={graph} /></p>
        <NodeChips ids={info.seeAlso} graph={graph} label="Related pages" />
      </section>

      <Quiz onShow={show} />

      <p className="border-t border-slate-700 pt-3 text-xs leading-relaxed text-slate-400">
        Education only. Bodies and cycles differ, and many people who menstruate never have a 28-day cycle. This screen does not estimate ovulation, fertility or pregnancy for anyone and gives no contraceptive advice.
      </p>
    </div>
  );
}

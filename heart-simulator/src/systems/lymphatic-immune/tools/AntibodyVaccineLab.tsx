'use client';

import React, { useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  ANTIBODY_CLASSES, CANNOT_VACCINATE, EVENT_KINDS, EVENT_KIND_BY_ID, GRID_SIDE, GRID_SIZE, MAX_EVENTS, PRESETS, PROTECTIVE_HIGH, PROTECTIVE_LOW,
  R0_DEFAULT, R0_MAX, R0_MIN, R0_PRESETS, SCHEDULE_NOTE, T_MAX, VACCINE_BY_ID, VACCINE_TYPES, ZONE_TEXT,
  clamp, describeAt, herdGrid, peakOf, readingAt, simulate, timeProtected,
  type AntibodyClass, type AntibodyClassId, type EventKind, type PersonState, type Simulation, type TimelineEvent, type VaccineTypeId,
} from '../lib/antibodyVaccine';

const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

// Series colors: checked together for color-vision separation on the dark surface. Each series also has its own
// line style and a legend entry with its name and value, so color is never the only cue.
const C_IGG = '#338ced';
const C_IGM = '#e76624';
const C_PASSIVE = '#00a888';
const C_MEMORY = '#9887ef';
const C_INFECTED = '#eb6263';
const C_INK = '#cbd5e1';
const C_MUTED = '#94a3b8';
const C_GRID = '#334155';

const fmt = (x: number) => (x < 0.005 ? '0' : x < 10 ? x.toFixed(2) : x.toFixed(1));
const pct = (x: number) => `${Math.round(x * 100)}%`;
const SECTION = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';

function Slider({ label, value, min, max, step, display, note, onChange }: {
  label: string; value: number; min: number; max: number; step: number; display: string; note?: string; onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm text-slate-200">{label}</label>
        <span className="text-sm tabular-nums text-white">{display}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-6 w-full accent-sky-500 touch:h-10" />
      {note && <p className="text-[11px] leading-snug text-slate-400">{note}</p>}
    </div>
  );
}

// ── The chart ──

const W = 380, H = 244, PAD_L = 30, PAD_R = 10, PAD_T = 32, PAD_B = 30;
const MEM_H = 98, MEM_T = 22, MEM_B = 22;

function pathOf(t: number[], y: number[], sx: (v: number) => number, sy: (v: number) => number): string {
  let d = '';
  // every second sample is plenty at this size
  for (let i = 0; i < t.length; i += 2) d += `${i === 0 ? 'M' : 'L'}${sx(t[i]).toFixed(1)} ${sy(y[i]).toFixed(1)}`;
  return d;
}

function Chart({ sim, cursor, onCursor }: { sim: Simulation; cursor: number; onCursor: (t: number) => void }) {
  const ref = useRef<SVGSVGElement | null>(null);
  const yMax = Math.max(3, Math.ceil(Math.max(peakOf(sim.iggTotal), peakOf(sim.igm)) * 1.08));
  const sx = (t: number) => PAD_L + (t / T_MAX) * (W - PAD_L - PAD_R);
  const sy = (v: number) => H - PAD_B - (clamp(v, 0, yMax) / yMax) * (H - PAD_T - PAD_B);
  const smy = (v: number) => MEM_H - MEM_B - clamp(v, 0, 1) * (MEM_H - MEM_T - MEM_B);
  const r = readingAt(sim, cursor);
  const yTicks: number[] = [];
  const stepY = yMax > 6 ? 2 : 1;
  for (let v = 0; v <= yMax; v += stepY) yTicks.push(v);
  const hasPassive = peakOf(sim.passive) > 0;
  const paths = useMemo(() => ({
    igg: pathOf(sim.t, sim.iggTotal, sx, sy),
    igm: pathOf(sim.t, sim.igm, sx, sy),
    passive: pathOf(sim.t, sim.passive, sx, sy),
    memory: pathOf(sim.t, sim.memory, sx, smy),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [sim, yMax]);
  const fromPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box || box.width === 0) return;
    const x = ((e.clientX - box.left) / box.width) * W;
    onCursor(clamp(Math.round(((x - PAD_L) / (W - PAD_L - PAD_R)) * T_MAX), 0, T_MAX));
  };
  const summary = `Chart of modeled antibody levels over ${T_MAX} model time units. IgG peaks at ${fmt(peakOf(sim.iggTotal))} and IgM at ${fmt(peakOf(sim.igm))} arbitrary units; `
    + `the illustrative protective band runs from ${PROTECTIVE_LOW} to ${PROTECTIVE_HIGH}. IgG is at or above the lower edge of the band for ${timeProtected(sim)} time units. `
    + `Events: ${sim.events.length ? sim.events.map((e) => `${EVENT_KIND_BY_ID[e.kind].label} at ${e.time}`).join(', ') : 'none'}. The table below the chart gives the values.`;
  return (
    <div className="mx-auto max-w-2xl">
      <svg
        ref={ref} viewBox={`0 0 ${W} ${H}`} className="h-auto w-full touch-none select-none" role="img" aria-label={summary}
        onPointerDown={fromPointer} onPointerMove={(e) => { if (e.pointerType === 'mouse' || e.buttons > 0) fromPointer(e); }}
      >
        {/* illustrative protective band */}
        <rect x={PAD_L} y={sy(PROTECTIVE_HIGH)} width={W - PAD_L - PAD_R} height={sy(PROTECTIVE_LOW) - sy(PROTECTIVE_HIGH)} fill="#94a3b8" opacity={0.16} />
        <line x1={PAD_L} x2={W - PAD_R} y1={sy(PROTECTIVE_LOW)} y2={sy(PROTECTIVE_LOW)} stroke={C_MUTED} strokeWidth={0.75} strokeDasharray="2 3" />
        <line x1={PAD_L} x2={W - PAD_R} y1={sy(PROTECTIVE_HIGH)} y2={sy(PROTECTIVE_HIGH)} stroke={C_MUTED} strokeWidth={0.75} strokeDasharray="2 3" />
        <text x={W - PAD_R - 3} y={sy(PROTECTIVE_HIGH) + 10} textAnchor="end" fontSize={10} fill={C_MUTED}>illustrative protective band</text>
        {/* axes */}
        {yTicks.map((v) => (
          <g key={v}>
            {v > 0 && <line x1={PAD_L} x2={W - PAD_R} y1={sy(v)} y2={sy(v)} stroke={C_GRID} strokeWidth={0.5} />}
            <text x={PAD_L - 5} y={sy(v) + 3} textAnchor="end" fontSize={10} fill={C_MUTED}>{v}</text>
          </g>
        ))}
        <line x1={PAD_L} x2={W - PAD_R} y1={H - PAD_B} y2={H - PAD_B} stroke={C_MUTED} strokeWidth={0.75} />
        {[0, 25, 50, 75, 100].map((v) => (
          <text key={v} x={sx(v)} y={H - PAD_B + 11} textAnchor={v === 0 ? 'start' : v === 100 ? 'end' : 'middle'} fontSize={10} fill={C_MUTED}>{v}</text>
        ))}
        <text x={(PAD_L + W - PAD_R) / 2} y={H - 5} textAnchor="middle" fontSize={10} fill={C_MUTED}>model time units (not days, weeks or months)</text>
        <text x={PAD_L - 24} y={10} fontSize={10} fill={C_MUTED}>antibody, arbitrary units</text>
        {/* events */}
        {sim.events.map((e) => (
          <g key={e.id}>
            <line x1={sx(e.time)} x2={sx(e.time)} y1={PAD_T} y2={H - PAD_B} stroke={C_INK} strokeWidth={0.6} strokeDasharray="1 3" />
            <circle cx={sx(e.time)} cy={PAD_T - 9} r={6.5} fill="#0f172a" stroke={C_INK} strokeWidth={1} />
            <text x={sx(e.time)} y={PAD_T - 6} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={C_INK}>{EVENT_KIND_BY_ID[e.kind].letter}</text>
          </g>
        ))}
        {/* series */}
        {hasPassive && <path d={paths.passive} fill="none" stroke={C_PASSIVE} strokeWidth={2} strokeDasharray="5 3" strokeLinejoin="round" />}
        <path d={paths.igm} fill="none" stroke={C_IGM} strokeWidth={2} strokeDasharray="1.5 2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d={paths.igg} fill="none" stroke={C_IGG} strokeWidth={2} strokeLinejoin="round" />
        {/* cursor */}
        <line x1={sx(r.time)} x2={sx(r.time)} y1={PAD_T} y2={H - PAD_B} stroke="#f8fafc" strokeWidth={0.75} />
        {hasPassive && <circle cx={sx(r.time)} cy={sy(r.passive)} r={3.5} fill={C_PASSIVE} stroke="#0f172a" strokeWidth={1.5} />}
        <circle cx={sx(r.time)} cy={sy(r.igm)} r={3.5} fill={C_IGM} stroke="#0f172a" strokeWidth={1.5} />
        <circle cx={sx(r.time)} cy={sy(r.iggTotal)} r={3.5} fill={C_IGG} stroke="#0f172a" strokeWidth={1.5} />
      </svg>

      {/* memory has its own scale, so it gets its own small chart on the same time axis */}
      <svg viewBox={`0 0 ${W} ${MEM_H}`} className="mt-1 h-auto w-full" role="img" aria-label={`Chart of memory cells on the same time axis: ${pct(sim.memory[sim.memory.length - 1])} of the model's maximum at the end, ${pct(r.memory)} at the cursor.`}>
        <text x={PAD_L - 24} y={10} fontSize={10} fill={C_MUTED}>memory cells, share of the model’s maximum</text>
        <line x1={PAD_L} x2={W - PAD_R} y1={smy(1)} y2={smy(1)} stroke={C_GRID} strokeWidth={0.5} />
        <line x1={PAD_L} x2={W - PAD_R} y1={smy(0.5)} y2={smy(0.5)} stroke={C_GRID} strokeWidth={0.5} />
        <line x1={PAD_L} x2={W - PAD_R} y1={smy(0)} y2={smy(0)} stroke={C_MUTED} strokeWidth={0.75} />
        {/* a little smaller than the other numbers so that the four characters fit in the margin without being cut off */}
        <text x={PAD_L - 4} y={smy(1) + 3} textAnchor="end" fontSize={9} fill={C_MUTED}>100%</text>
        <text x={PAD_L - 5} y={smy(0) + 3} textAnchor="end" fontSize={10} fill={C_MUTED}>0</text>
        {sim.events.map((e) => <line key={e.id} x1={sx(e.time)} x2={sx(e.time)} y1={smy(1)} y2={smy(0)} stroke={C_INK} strokeWidth={0.6} strokeDasharray="1 3" />)}
        <path d={`${paths.memory}L${sx(T_MAX)} ${smy(0)}L${sx(0)} ${smy(0)}Z`} fill={C_MEMORY} opacity={0.18} />
        <path d={paths.memory} fill="none" stroke={C_MEMORY} strokeWidth={2} strokeLinejoin="round" />
        <line x1={sx(r.time)} x2={sx(r.time)} y1={smy(1)} y2={smy(0)} stroke="#f8fafc" strokeWidth={0.75} />
        <circle cx={sx(r.time)} cy={smy(r.memory)} r={3.5} fill={C_MEMORY} stroke="#0f172a" strokeWidth={1.5} />
        {[0, 25, 50, 75, 100].map((v) => (
          <text key={v} x={sx(v)} y={MEM_H - 8} textAnchor={v === 0 ? 'start' : v === 100 ? 'end' : 'middle'} fontSize={10} fill={C_MUTED}>{v}</text>
        ))}
      </svg>
    </div>
  );
}

function LegendRow({ color, dash, name, value, note }: { color: string; dash?: string; name: string; value: string; note?: string }) {
  return (
    <li className="flex items-center gap-2">
      <svg width={26} height={10} aria-hidden className="shrink-0"><line x1={1} x2={25} y1={5} y2={5} stroke={color} strokeWidth={2.5} strokeDasharray={dash} strokeLinecap="round" /></svg>
      <span className="min-w-0 flex-1 text-slate-200">{name}{note && <span className="text-slate-400"> {note}</span>}</span>
      <span className="tabular-nums text-white">{value}</span>
    </li>
  );
}

function ValuesTable({ sim }: { sim: Simulation }) {
  const times: number[] = [];
  for (let t = 0; t <= T_MAX; t += 10) times.push(t);
  return (
    <details className="mt-2 text-sm">
      <summary className="cursor-pointer rounded text-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 touch:min-h-[40px] touch:py-2">Show the values as a table</summary>
      <div className="mt-1 overflow-x-auto">
        <table className="w-full min-w-[20rem] border-collapse text-right text-xs tabular-nums text-slate-300">
          <caption className="sr-only">Modeled levels every 10 model time units. Antibody in arbitrary units; memory as a share of the model’s maximum.</caption>
          <thead>
            <tr className="border-b border-slate-600 text-slate-400">
              <th scope="col" className="py-1 text-left font-normal">Time</th>
              <th scope="col" className="py-1 font-normal">IgM</th>
              <th scope="col" className="py-1 font-normal">IgG (all)</th>
              <th scope="col" className="py-1 font-normal">of which passive</th>
              <th scope="col" className="py-1 font-normal">Memory</th>
            </tr>
          </thead>
          <tbody>
            {times.map((t) => {
              const r = readingAt(sim, t);
              return (
                <tr key={t} className="border-b border-slate-800">
                  <th scope="row" className="py-1 text-left font-normal">{t}</th>
                  <td>{fmt(r.igm)}</td><td>{fmt(r.iggTotal)}</td><td>{fmt(r.passive)}</td><td>{pct(r.memory)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}

// ── Antibody classes ──

/** How one antibody unit is drawn: lengths of an arm and of the stem, stroke widths of the heavy and light chains, and their spacing */
interface UnitShape { arm: number; stem: number; heavy: number; light: number; gap: number; offset: number }
const UNIT_LARGE: UnitShape = { arm: 46, stem: 44, heavy: 5, light: 3, gap: 3.6, offset: 7.5 };
const UNIT_MEDIUM: UnitShape = { arm: 26, stem: 22, heavy: 3.4, light: 2, gap: 2.4, offset: 5 };
const UNIT_SMALL: UnitShape = { arm: 19, stem: 16, heavy: 2.6, light: 1.6, gap: 1.9, offset: 4 };
/** angle between each arm and the line of the stem, in degrees */
const ARM_ANGLE = 35;
const C_BOND = '#e2e8f0';

/**
 * One antibody unit: two identical heavy chains (thick) and two identical light chains (thin).
 * Each heavy chain runs from the tip of an arm, through the fork, down the stem; each light chain lies along the outside of one arm.
 * The fork is at (0,0) and the stem points down; the unit is placed by `transform`. The outer part of each arm (the variable
 * region, where antigen binds) is drawn paler; short pale bars are the disulfide bonds that hold the four chains together.
 */
function AntibodyUnit({ transform, color, shape }: { transform: string; color: string; shape: UnitShape }) {
  const a = (ARM_ANGLE * Math.PI) / 180;
  const tx = shape.arm * Math.sin(a), ty = -shape.arm * Math.cos(a);
  const px = shape.offset * Math.cos(a), py = shape.offset * Math.sin(a);
  const n = (v: number) => v.toFixed(1);
  const sides: (1 | -1)[] = [1, -1];
  const lightFrom = 0.14, variableFrom = 0.55, bondAt = 0.24;
  return (
    <g transform={transform} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {sides.map((k) => (
        <g key={k}>
          {/* heavy chain: arm, fork, stem */}
          <path d={`M${n(k * (shape.gap + tx))} ${n(ty)}L${n(k * shape.gap)} 0V${n(shape.stem)}`} stroke={color} strokeWidth={shape.heavy} />
          {/* light chain: along the outside of the arm only */}
          <path d={`M${n(k * (shape.gap + tx + px))} ${n(ty + py)}L${n(k * (shape.gap + lightFrom * tx + px))} ${n(lightFrom * ty + py)}`} stroke={color} strokeWidth={shape.light} />
          {/* variable region of both chains: the antigen-binding site is at the tip, between them */}
          <path d={`M${n(k * (shape.gap + tx))} ${n(ty)}L${n(k * (shape.gap + variableFrom * tx))} ${n(variableFrom * ty)}`} stroke="#f8fafc" strokeOpacity={0.5} strokeWidth={shape.heavy} />
          <path d={`M${n(k * (shape.gap + tx + px))} ${n(ty + py)}L${n(k * (shape.gap + variableFrom * tx + px))} ${n(variableFrom * ty + py)}`} stroke="#f8fafc" strokeOpacity={0.5} strokeWidth={shape.light} />
          {/* bond between this heavy chain and its light chain */}
          <path d={`M${n(k * (shape.gap + bondAt * tx))} ${n(bondAt * ty)}l${n(k * px)} ${n(py)}`} stroke={C_BOND} strokeWidth={Math.max(0.7, shape.heavy * 0.22)} />
        </g>
      ))}
      {/* bonds between the two heavy chains, just below the fork */}
      {[0.1, 0.24].map((f) => <path key={f} d={`M${n(-shape.gap)} ${n(f * shape.stem)}H${n(shape.gap)}`} stroke={C_BOND} strokeWidth={Math.max(0.7, shape.heavy * 0.22)} />)}
    </g>
  );
}

const DRAWING_NOTE: Record<AntibodyClassId, string> = {
  IgM: 'Five units joined stem to stem in a ring by disulfide bonds and one J chain (green bar). The ten binding sites point outward.',
  IgG: 'Thick lines: the two heavy chains. Thin lines: the two light chains. Pale tips: the variable regions, where antigen binds. Short pale bars: disulfide bonds.',
  IgA: 'Two units joined stem to stem by a J chain (green bar), with the secretory component (violet, dashed) wrapped around the stems.',
  IgE: 'One unit, built like IgG but with a longer stem and no flexible hinge. The stem is the part that attaches to mast cells and basophils.',
  IgD: 'One unit, built like IgG: two heavy chains, two light chains, and a hinge between the arms and the stem.',
};

const VB_W = 180, VB_H = 130;

function ClassDrawing({ c }: { c: AntibodyClass }) {
  const color = c.modelled ? (c.id === 'IgM' ? C_IGM : C_IGG) : C_INK;
  const label = c.units === 5 ? 'five Y-shaped units joined in a ring' : c.units === 2 ? 'two Y-shaped units joined tail to tail' : 'one Y-shaped unit';
  const leader = { stroke: C_MUTED, strokeWidth: 0.7, fill: 'none' };
  let body: React.ReactNode;
  if (c.units === 5) {
    // stems toward the center, arms (and all ten binding sites) outward
    const CX = 90, CY = 60, HINGE_R = 26, inner = HINGE_R - UNIT_SMALL.stem;
    const end = (degrees: number) => {
      const r = (degrees * Math.PI) / 180;
      return `${(CX + inner * Math.cos(r)).toFixed(1)} ${(CY + inner * Math.sin(r)).toFixed(1)}`;
    };
    // the inner ends of the five stems, clockwise from the top; the J chain closes the ring between the two lowest
    const ends = [-90, -18, 54, 126, 198];
    body = (<>
      <path d={`M${end(ends[3])}L${end(ends[4])}L${end(ends[0])}L${end(ends[1])}L${end(ends[2])}`} fill="none" stroke={C_BOND} strokeWidth={0.9} strokeLinejoin="round" />
      {[0, 72, 144, 216, 288].map((r) => <AntibodyUnit key={r} color={color} shape={UNIT_SMALL} transform={`rotate(${r} ${CX} ${CY}) translate(${CX} ${CY - HINGE_R})`} />)}
      <path d={`M${end(ends[3])}L${end(ends[2])}`} stroke={C_PASSIVE} strokeWidth={3.4} strokeLinecap="round" />
      <path d={`M${CX} ${CY + 11.5}V111`} {...leader} />
      <text x={CX} y={121} fontSize={9} fill={C_INK} textAnchor="middle">J chain</text>
    </>);
  } else if (c.units === 2) {
    const LEFT = 56, RIGHT = 124, Y = 62;
    body = (<>
      <AntibodyUnit color={color} shape={UNIT_MEDIUM} transform={`translate(${LEFT} ${Y}) rotate(-90)`} />
      <AntibodyUnit color={color} shape={UNIT_MEDIUM} transform={`translate(${RIGHT} ${Y}) rotate(90)`} />
      <path d={`M${LEFT + UNIT_MEDIUM.stem + 1.5} ${Y}H${RIGHT - UNIT_MEDIUM.stem - 1.5}`} stroke={C_PASSIVE} strokeWidth={3.6} strokeLinecap="round" />
      <ellipse cx={90} cy={Y} rx={29} ry={10.5} fill="none" stroke={C_MEMORY} strokeWidth={1.6} strokeDasharray="4 2.5" />
      <path d={`M90 ${Y - 11.5}V31`} {...leader} />
      <text x={90} y={27} fontSize={9} fill={C_INK} textAnchor="middle">secretory component</text>
      <path d={`M90 ${Y + 2.5}V94`} {...leader} />
      <text x={90} y={104} fontSize={9} fill={C_INK} textAnchor="middle">J chain</text>
    </>);
  } else {
    // IgE has an extra constant domain in place of the hinge, so its stem is drawn longer and no hinge is named
    const hinge = c.id !== 'IgE';
    const shape: UnitShape = hinge ? UNIT_LARGE : { ...UNIT_LARGE, stem: UNIT_LARGE.stem + 8 };
    const FORK_Y = hinge ? 62 : 58;
    const stemEnd = FORK_Y + shape.stem;
    body = (<>
      <AntibodyUnit color={color} shape={shape} transform={`translate(90 ${FORK_Y})`} />
      <text x={90} y={9} fontSize={8.5} fill={C_INK} textAnchor="middle">antigen binds at each tip</text>
      <path d={`M62 12L58.5 ${FORK_Y - 41}`} {...leader} /><path d={`M118 12L121.5 ${FORK_Y - 41}`} {...leader} />
      {/* the two parts of the unit */}
      <path d={`M134 ${FORK_Y - 40}h4V${FORK_Y - 2}h-4`} {...leader} />
      <text x={143} y={FORK_Y - 23} fontSize={9.5} fill={C_INK}>Fab</text>
      <text x={143} y={FORK_Y - 13} fontSize={8} fill={C_MUTED}>each arm</text>
      <path d={`M134 ${FORK_Y + 4}h4V${stemEnd}h-4`} {...leader} />
      <text x={143} y={FORK_Y + 22} fontSize={9.5} fill={C_INK}>Fc</text>
      <text x={143} y={FORK_Y + 32} fontSize={8} fill={C_MUTED}>the stem</text>
      <text x={47} y={FORK_Y - 12} fontSize={8.5} fill={C_INK} textAnchor="end">light chain</text>
      <path d={`M49 ${FORK_Y - 14.5}L63.5 ${FORK_Y - 17}`} {...leader} />
      {hinge && (<>
        <text x={52} y={FORK_Y + 10} fontSize={8.5} fill={C_INK} textAnchor="end">hinge</text>
        <path d={`M54 ${FORK_Y + 7}L84.5 ${FORK_Y + 4}`} {...leader} />
      </>)}
      <text x={72} y={stemEnd - 8} fontSize={8.5} fill={C_INK} textAnchor="end">heavy chain</text>
      <path d={`M74 ${stemEnd - 10.5}H83.5`} {...leader} />
    </>);
  }
  return (
    <figure className="mx-auto w-full max-w-[260px] shrink-0 sm:mx-0 sm:w-[216px]">
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="h-auto w-full" role="img" aria-label={`Schematic of ${c.id}: ${label}. ${DRAWING_NOTE[c.id]}`}>{body}</svg>
      <figcaption className="mt-1 text-[11px] leading-snug text-slate-400">{DRAWING_NOTE[c.id]}</figcaption>
    </figure>
  );
}

function AntibodyClasses() {
  const graph = useGraph();
  const [id, setId] = useState<AntibodyClassId>('IgM');
  const c = ANTIBODY_CLASSES.filter((x) => x.id === id)[0];
  return (
    <section className={SECTION} aria-label="Antibody classes">
      <h2 className="text-base font-semibold text-white">Antibody classes and what each does</h2>
      <p className="mt-0.5 text-sm text-slate-300"><LinkedText text="Five classes share one basic unit ([[anat.antibody-structure]]). The chart above draws only IgM and IgG." graph={graph} /></p>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Choose an antibody class">
        {ANTIBODY_CLASSES.map((x) => (
          <Button key={x.id} variant="outline" active={x.id === id} aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.id}</Button>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row" aria-live="polite">
        <ClassDrawing c={c} />
        <div className="min-w-0 flex-1 space-y-2 text-sm">
          <h3 className="font-semibold text-white">{c.id}{c.crossesPlacenta ? ' · crosses the placenta' : ''}</h3>
          <p className="text-slate-300"><span className="text-slate-100">Form: </span><LinkedText text={c.form} graph={graph} /></p>
          <p className="text-slate-300"><span className="text-slate-100">Where: </span><LinkedText text={c.whereFound} graph={graph} /></p>
        </div>
      </div>
      <div className="mt-2 text-sm"><LinkedBullets items={c.does} graph={graph} /></div>
      <p className="mt-2 text-sm text-slate-300"><span className="text-slate-100">In practice: </span><LinkedText text={c.clinical} graph={graph} /></p>
    </section>
  );
}

// ── Herd protection ──

const PERSON_LABEL: Record<PersonState, string> = {
  immune: 'Vaccinated and protected',
  'vaccinated-not-protected': 'Vaccinated, not protected (no vaccine works in everyone)',
  unvaccinated: 'Not vaccinated',
  'cannot-vaccinate': 'Cannot be vaccinated',
};

/** One person: the SHAPE says which group, a red fill with a cross says infected */
function PersonMark({ state, infected, x, y }: { state: PersonState; infected: boolean; x: number; y: number }) {
  const fill = infected ? C_INFECTED : state === 'immune' ? C_IGG : 'none';
  const stroke = infected ? C_INFECTED : state === 'immune' || state === 'vaccinated-not-protected' ? C_IGG : C_MUTED;
  const shape = state === 'cannot-vaccinate'
    ? <rect x={x - 5.5} y={y - 5.5} width={11} height={11} transform={`rotate(45 ${x} ${y})`} fill={fill} stroke={stroke} strokeWidth={1.6} />
    : state === 'unvaccinated'
      ? <rect x={x - 6} y={y - 6} width={12} height={12} rx={1.5} fill={fill} stroke={stroke} strokeWidth={1.6} />
      : <circle cx={x} cy={y} r={6.5} fill={fill} stroke={stroke} strokeWidth={1.6} />;
  return (
    <g>
      {shape}
      {infected && <path d={`M${x - 3} ${y - 3}l6 6M${x + 3} ${y - 3}l-6 6`} stroke="#0f172a" strokeWidth={1.8} strokeLinecap="round" />}
    </g>
  );
}

function HerdPanel() {
  const [coverage, setCoverage] = useState(60);
  const [effectiveness, setEffectiveness] = useState(90);
  const [r0, setR0] = useState(R0_DEFAULT);
  const g = useMemo(() => herdGrid(coverage / 100, effectiveness / 100, r0), [coverage, effectiveness, r0]);
  const CELL = 20;
  const size = GRID_SIDE * CELL;
  const alt = `Grid of ${GRID_SIZE} people: ${g.counts.immune} vaccinated and protected, ${g.counts['vaccinated-not-protected']} vaccinated but not protected, `
    + `${g.counts.unvaccinated} not vaccinated, ${g.counts['cannot-vaccinate']} who cannot be vaccinated. ${g.infected} infected in the outbreak.`;
  return (
    <section className={SECTION} aria-label="Herd protection">
      <h2 className="text-base font-semibold text-white">Herd protection: a population of {GRID_SIZE}</h2>
      <p className="mt-0.5 text-sm text-slate-300">
        Immune people break chains of transmission. When enough are immune, each case infects fewer than one other person and outbreaks die out, which also
        shields the {CANNOT_VACCINATE} people here who cannot be vaccinated.
      </p>
      <div className="mt-3 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
        <div className="space-y-3">
          <Slider label="Coverage (of those who can be vaccinated)" value={coverage} min={0} max={100} step={1} display={`${coverage}%`} onChange={setCoverage} />
          <Slider label="Share of vaccinated people protected" value={effectiveness} min={50} max={100} step={1} display={`${effectiveness}%`} onChange={setEffectiveness} />
          <Slider
            label="Contagiousness (R0)" value={r0} min={R0_MIN} max={R0_MAX} step={0.5} display={r0.toFixed(1)} onChange={setR0}
            note="R0: how many people one case infects when nobody is immune. Illustrative values; not tied to a named disease."
          />
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Contagiousness presets">
            {R0_PRESETS.map((p) => <Button key={p.label} variant="outline" active={r0 === p.r0} aria-pressed={r0 === p.r0} onClick={() => setR0(p.r0)}>{p.label}</Button>)}
          </div>
          <div aria-live="polite" className="space-y-2">
            <dl className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                <dt className="text-[11px] leading-tight text-slate-400">People immune</dt>
                <dd className="text-lg font-semibold tabular-nums text-white">{pct(g.immuneFraction)}</dd>
              </div>
              <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                <dt className="text-[11px] leading-tight text-slate-400">Needed (1 − 1/R0)</dt>
                <dd className="text-lg font-semibold tabular-nums text-white">{pct(g.threshold)}</dd>
              </div>
              <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                <dt className="text-[11px] leading-tight text-slate-400">New cases per case</dt>
                <dd className="text-lg font-semibold tabular-nums text-white">{g.effectiveR.toFixed(1)}</dd>
              </div>
            </dl>
            <p className={`rounded-md border p-2 text-sm ${g.herdProtection ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-100' : 'border-amber-500/60 bg-amber-500/10 text-amber-100'}`}>
              <span className="font-semibold">{g.herdProtection ? '✓ Herd protection. ' : '⚠ No herd protection. '}</span>{g.summary}
            </p>
            <p className="text-xs text-slate-400">
              {g.criticalCoverage === null
                ? 'At this contagiousness and this level of vaccine protection, even full coverage cannot reach the threshold: other measures would be needed as well.'
                : `With these settings the threshold is reached at about ${pct(g.criticalCoverage)} coverage of those who can be vaccinated.`}
            </p>
          </div>
        </div>
        <div>
          <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto h-auto w-full max-w-[16rem]" role="img" aria-label={alt}>
            {g.people.map((p) => (
              <PersonMark key={p.index} state={p.state} infected={p.infected} x={(p.index % GRID_SIDE) * CELL + CELL / 2} y={Math.floor(p.index / GRID_SIDE) * CELL + CELL / 2} />
            ))}
          </svg>
          <ul className="mt-2 space-y-1 text-xs text-slate-300">
            {(['immune', 'vaccinated-not-protected', 'unvaccinated', 'cannot-vaccinate'] as PersonState[]).map((s) => (
              <li key={s} className="flex items-center gap-2">
                <svg width={16} height={16} viewBox="0 0 20 20" aria-hidden className="shrink-0"><PersonMark state={s} infected={false} x={10} y={10} /></svg>
                <span className="flex-1">{PERSON_LABEL[s]}</span><span className="tabular-nums text-white">{g.counts[s]}</span>
              </li>
            ))}
            <li className="flex items-center gap-2">
              <svg width={16} height={16} viewBox="0 0 20 20" aria-hidden className="shrink-0"><PersonMark state="unvaccinated" infected x={10} y={10} /></svg>
              <span className="flex-1">Infected in the outbreak (red, crossed; any shape)</span><span className="tabular-nums text-white">{g.infected}</span>
            </li>
          </ul>
        </div>
      </div>
      <p className="mt-2 text-[11px] leading-snug text-slate-400">
        The simplest textbook model: everyone mixes evenly, the vaccine either protects a person fully or not at all, and immunity does not wane. Real
        thresholds depend on the infection, the vaccine and how people mix, and are set out by public health bodies, not by this grid.
      </p>
    </section>
  );
}

// ── The lab ──

type Draft = { kind: EventKind; time: number };
const toEvents = (list: Draft[], nextId: () => string): TimelineEvent[] => list.map((e) => ({ id: nextId(), kind: e.kind, time: e.time }));

export default function AntibodyVaccineLab() {
  const graph = useGraph();
  const counter = useRef(0);
  const nextId = () => `event-${++counter.current}`;
  const [vaccine, setVaccine] = useState<VaccineTypeId>('inactivated');
  const [presetId, setPresetId] = useState<string | null>('prime-boost');
  const [events, setEvents] = useState<TimelineEvent[]>(() => toEvents(PRESETS.filter((p) => p.id === 'prime-boost')[0].events, nextId));
  const [cursor, setCursor] = useState(30);
  const sim = useMemo(() => simulate(events, vaccine), [events, vaccine]);
  const reading = readingAt(sim, cursor);
  const type = VACCINE_BY_ID[vaccine];
  const preset = presetId ? PRESETS.filter((p) => p.id === presetId)[0] : null;
  const full = events.length >= MAX_EVENTS;
  const hasPassive = peakOf(sim.passive) > 0;
  const usesVaccine = events.some((e) => e.kind === 'primary-dose' || e.kind === 'booster');

  const edit = (next: TimelineEvent[]) => { setEvents(next); setPresetId(null); };
  const addEvent = (kind: EventKind) => {
    if (full) return;
    const last = events.reduce((m, e) => Math.max(m, e.time), -10);
    edit(events.concat([{ id: nextId(), kind, time: clamp(last + 15, 0, T_MAX - 5) }]));
  };
  const sorted = events.slice().sort((a, b) => a.time - b.time);

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Antibody and vaccine lab</h1>
          <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-sm text-amber-100">{BANNER}</p>
          <p className="mt-2 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Place doses, infections and passive antibody on a timeline and watch modeled IgM, IgG and memory build, wane and boost. Background: [[phys.antibody-response]], [[phys.immune-memory]] and [[drug.vaccines]]. For the first days of an infection, hour by hour, see [[tool.immune-response-timeline]]." graph={graph} />
          </p>
        </header>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-4">
            <section className={SECTION} aria-label="Vaccine type">
              <h2 className="text-sm font-semibold text-white">Vaccine type used for doses and boosters</h2>
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Choose a vaccine type">
                {VACCINE_TYPES.map((v) => (
                  <Button key={v.id} variant="outline" active={v.id === vaccine} aria-pressed={v.id === vaccine} onClick={() => setVaccine(v.id)}>{v.title}</Button>
                ))}
              </div>
              <div className="mt-3 space-y-2 text-sm" aria-live="polite">
                <h3 className="font-semibold text-white">{type.title}: {type.short.charAt(0).toLowerCase() + type.short.slice(1)}</h3>
                <p className="text-slate-300"><span className="text-slate-100">What it contains: </span><LinkedText text={type.contains} graph={graph} /></p>
                <p className="text-slate-300"><span className="text-slate-100">How the immune system sees it: </span><LinkedText text={type.presentation} graph={graph} /></p>
                <div>
                  <h4 className="mb-1 text-xs uppercase tracking-wider text-slate-400">The response</h4>
                  <LinkedBullets items={type.response} graph={graph} />
                </div>
                <div>
                  <h4 className="mb-1 text-xs uppercase tracking-wider text-slate-400">Teaching points</h4>
                  <LinkedBullets items={type.teachingPoints} graph={graph} />
                </div>
                <p className="text-xs text-slate-400"><LinkedText text={type.examples} graph={graph} /></p>
                <p className="text-[11px] text-slate-500">
                  Source: {type.sources.map((s) => SOURCE_BY_ID[s]).filter(Boolean).map((s) => `${s.title} (${s.year})`).join(' · ')}. The curves themselves are illustrative shapes, not data from these books.
                </p>
              </div>
            </section>
          </div>

          <div className="min-w-0 space-y-4">
            <section className={SECTION} aria-label="Timeline of events">
              <h2 className="text-sm font-semibold text-white">Timeline</h2>
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Starting arrangements">
                {PRESETS.map((p) => (
                  <Button key={p.id} variant="outline" active={p.id === presetId} aria-pressed={p.id === presetId} onClick={() => { setEvents(toEvents(p.events, nextId)); setPresetId(p.id); }}>{p.title}</Button>
                ))}
              </div>
              {preset && <p className="mt-2 text-sm text-slate-300"><span className="text-slate-100">Look for: </span>{preset.lookFor}</p>}

              <ol className="mt-3 space-y-2">
                {sorted.map((e, i) => {
                  const info = EVENT_KIND_BY_ID[e.kind];
                  return (
                    <li key={e.id} className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-slate-400 text-xs font-bold text-slate-200" aria-hidden>{info.letter}</span>
                        <label className="sr-only" htmlFor={`${e.id}-kind`}>Event {i + 1}: kind</label>
                        <select
                          id={`${e.id}-kind`} value={e.kind}
                          onChange={(ev) => edit(events.map((x) => (x.id === e.id ? { ...x, kind: ev.target.value as EventKind } : x)))}
                          className="min-w-0 flex-1 rounded border border-slate-600 bg-slate-900 px-2 py-1 text-sm text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 touch:min-h-[40px]"
                        >
                          {EVENT_KINDS.map((k) => <option key={k.kind} value={k.kind}>{k.label}</option>)}
                        </select>
                        <span className="text-xs text-slate-400">{info.immunity} immunity</span>
                        <Button variant="outline" aria-label={`Remove event ${i + 1}: ${info.label} at time ${e.time}`} onClick={() => edit(events.filter((x) => x.id !== e.id))}>Remove</Button>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <label htmlFor={`${e.id}-time`} className="shrink-0 text-xs text-slate-400">Time</label>
                        <input
                          id={`${e.id}-time`} type="range" min={0} max={T_MAX - 1} step={1} value={e.time}
                          onChange={(ev) => edit(events.map((x) => (x.id === e.id ? { ...x, time: Number(ev.target.value) } : x)))}
                          className="h-6 min-w-0 flex-1 accent-sky-500 touch:h-10"
                        />
                        <span className="w-7 shrink-0 text-right text-sm tabular-nums text-white">{e.time}</span>
                      </div>
                    </li>
                  );
                })}
              </ol>
              {events.length === 0 && <p className="mt-2 text-sm text-slate-400">No events. Add one below, or pick a starting arrangement.</p>}

              <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Add an event">
                <span className="text-xs text-slate-400">Add:</span>
                {EVENT_KINDS.map((k) => <Button key={k.kind} variant="outline" disabled={full} onClick={() => addEvent(k.kind)}>{k.label}</Button>)}
                {events.length > 0 && <Button onClick={() => edit([])}>Clear</Button>}
              </div>
              {full && <p className="mt-1 text-xs text-slate-400">The timeline holds at most {MAX_EVENTS} events.</p>}
              <p className="mt-2 text-[11px] leading-snug text-slate-400"><LinkedText text={SCHEDULE_NOTE} graph={graph} /></p>
            </section>

            <section className={SECTION} aria-label="Modeled antibody and memory">
              <h2 className="text-sm font-semibold text-white">Modeled antibody and memory{usesVaccine ? ` (${type.title.toLowerCase()} vaccine)` : ''}</h2>
              <p className="text-[11px] text-slate-400">Illustrative shapes from a simple model, not measured data. D dose · B booster · I infection · P passive antibody.</p>
              <div className="mt-2"><Chart sim={sim} cursor={cursor} onCursor={setCursor} /></div>
              <div className="mt-2">
                <Slider label="Time cursor" value={cursor} min={0} max={T_MAX} step={1} display={`time ${cursor}`} onChange={setCursor} note="Drag, use the arrow keys, or point at the chart." />
              </div>
              <ul className="mt-2 space-y-1 text-sm">
                <LegendRow color={C_IGG} name="IgG" note={hasPassive ? '(own and passive together)' : undefined} value={fmt(reading.iggTotal)} />
                {hasPassive && <LegendRow color={C_PASSIVE} dash="5 3" name="Passive antibody" note="(borrowed IgG)" value={fmt(reading.passive)} />}
                <LegendRow color={C_IGM} dash="1.5 3.5" name="IgM" value={fmt(reading.igm)} />
                <LegendRow color={C_MEMORY} name="Memory cells" note="(lower chart)" value={pct(reading.memory)} />
              </ul>
              <p className="mt-2 rounded-md border border-slate-700 bg-slate-950/50 p-2 text-sm text-slate-200" aria-live="polite">
                <span className="text-slate-400">At time {reading.time}: </span>{describeAt(sim, cursor)}
              </p>
              <ValuesTable sim={sim} />
            </section>

            <section className={SECTION} aria-label="What each event did">
              <h2 className="text-sm font-semibold text-white">What each event did</h2>
              {sim.outcomes.length === 0 && <p className="mt-1 text-sm text-slate-400">Nothing yet.</p>}
              <ol className="mt-2 space-y-2">
                {sim.outcomes.map((o, i) => {
                  const info = EVENT_KIND_BY_ID[o.event.kind];
                  return (
                    <li key={o.event.id} className="rounded-lg border border-slate-700 bg-slate-950/50 p-2 text-sm">
                      <div className="font-semibold text-slate-100">{i + 1}. {info.label} at time {o.event.time} <span className="font-normal text-slate-400">· {info.immunity} immunity</span></div>
                      <p className="mt-0.5 text-slate-300"><LinkedText text={info.explains} graph={graph} /></p>
                      <p className="mt-1 text-slate-300">{o.note}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        Just before: IgG {fmt(o.iggBefore)}, {ZONE_TEXT[o.zoneBefore]}; memory {pct(o.memoryBefore)}.
                        {o.event.kind !== 'passive-antibody' && (o.peakWindow >= 4
                          ? ` Own IgG then peaked at ${fmt(o.peakIgg)}, ${o.timeToPeak} time units later.`
                          : ' Its response merges with the next event’s.')}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </section>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <AntibodyClasses />
          <section className={SECTION} aria-label="Active and passive immunity">
            <h2 className="text-base font-semibold text-white">Active and passive immunity</h2>
            <dl className="mt-2 space-y-2 text-sm">
              <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                <dt className="font-semibold text-white">Active: the person’s own response</dt>
                <dd className="mt-0.5 text-slate-300">After infection or vaccination. Slow to start, because cells must be selected and multiply, but it leaves memory, so later protection can be renewed quickly.</dd>
              </div>
              <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                <dt className="font-semibold text-white">Passive: antibody made elsewhere</dt>
                <dd className="mt-0.5 text-slate-300">
                  <LinkedText text="Across the placenta, in breast milk, or given as [[drug.intravenous-immunoglobulin|immunoglobulin]] or a [[drug.monoclonal-antibodies|monoclonal antibody]]. Immediate, but it only decays, and no memory forms. Used when there is no time to wait for an active response: [[proc.post-exposure-prophylaxis]]." graph={graph} />
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-sm text-slate-300">Try it: load “Passive antibody only”, then “One dose (priming)”, and compare the memory chart.</p>
            <NodeChips ids={['phys.immune-memory', 'phys.antibody-response', 'anat.antibody-structure', 'drug.vaccines', 'proc.vaccination', 'cond.asplenia', 'tool.immune-response-timeline']} graph={graph} label="Related pages" />
          </section>
        </div>

        <div className="mt-4"><HerdPanel /></div>

        <footer className="mt-6 space-y-1 border-t border-slate-800 pt-3 text-xs text-slate-400">
          <p>{BANNER}</p>
          <p>
            What the model leaves out: real schedules and intervals, age and other host factors, differences between pathogens and products, T cells and mucosal
            antibody as separate variables, variants, and adverse effects. For most infections no single antibody level defines protection; the shaded band is an illustration.
          </p>
          <p><LinkedText text={SCHEDULE_NOTE} graph={graph} /></p>
        </footer>
      </div>
    </div>
  );
}

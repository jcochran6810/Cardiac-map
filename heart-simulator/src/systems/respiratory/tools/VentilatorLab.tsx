'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedText } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  ALARM_LIMIT_RANGES,
  DEFAULT_ALARM_LIMITS,
  DEFAULT_SETTINGS,
  DOPE_FIRST_RESPONSE,
  DT,
  FAULTS,
  MODE_LABEL,
  PATIENT_PRESETS,
  PATIENT_RANGES,
  SCENARIOS,
  SETTING_RANGES,
  VentilatorSim,
  clamp,
  describeState,
  evaluateAlarms,
  ieText,
  measure,
  mlPerKg,
  normalizeSettings,
  presetPatient,
  scenarioStates,
  timeConstants,
  type Alarm,
  type AlarmLimits,
  type BreathSummary,
  type FaultId,
  type FaultPattern,
  type Insight,
  type Patient,
  type Phase,
  type PresetId,
  type Range,
  type Scenario,
  type VentMode,
  type VentSample,
  type VentSettings,
} from '../lib/ventilator';

/**
 * Ventilator lab: a ventilator-style screen on top of the one-compartment lung model in ../lib/ventilator.
 * Live pressure / flow / volume waveforms (or pressure–volume and flow–volume loops), read-outs, settings, holds,
 * alarms, guided troubleshooting scenarios and a plain-language "What am I seeing?" panel.
 *
 * The canvas is decoration for a screen reader: the same information is in the read-outs, a throttled polite live
 * summary and the "Describe waveforms" table. Nothing here is a real ventilator or advice for a patient.
 */

/* ───────────────────────────── sample buffer (a ring: the canvas never allocates while it runs) ───────────────── */

const CAP = 4096;
const WINDOW_S = 12;
const PHASES: Phase[] = ['insp', 'pause', 'hold-insp', 'exp', 'hold-exp'];

interface Buf { t: Float64Array; paw: Float32Array; flow: Float32Array; vol: Float32Array; phase: Uint8Array; breath: Int32Array; head: number; n: number }

function newBuf(): Buf {
  return { t: new Float64Array(CAP), paw: new Float32Array(CAP), flow: new Float32Array(CAP), vol: new Float32Array(CAP), phase: new Uint8Array(CAP), breath: new Int32Array(CAP), head: 0, n: 0 };
}
function push(b: Buf, s: VentSample) {
  const i = b.head;
  b.t[i] = s.t; b.paw[i] = s.paw; b.flow[i] = s.flow * 60; b.vol[i] = s.volume; b.phase[i] = PHASES.indexOf(s.phase); b.breath[i] = s.breath;
  b.head = (i + 1) % CAP;
  if (b.n < CAP) b.n++;
}
/** Index of the k-th oldest sample */
const at = (b: Buf, k: number) => (b.head - b.n + k + CAP * 2) % CAP;

/* ───────────────────────────── drawing ─────────────────────────────────────────────────────────────────────────── */

const BG = '#060a10';
const FONT = 'ui-sans-serif, system-ui, sans-serif';
const COLORS = {
  paw: '#fbbf24', flow: '#34d399', vol: '#38bdf8', grid: 'rgba(148,163,184,0.14)', zero: 'rgba(148,163,184,0.4)', text: '#94a3b8',
  hold: 'rgba(250,204,21,0.10)', limit: 'rgba(248,113,113,0.8)', peep: 'rgba(226,232,240,0.45)',
};

function fit(c: HTMLCanvasElement) {
  const r = c.parentElement!.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const W = Math.floor(r.width);
  const H = Math.floor(r.height);
  if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) {
    c.width = Math.round(W * dpr);
    c.height = Math.round(H * dpr);
  }
  const ctx = c.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, W, H };
}

/** Text with a dark halo, so a trace passing behind it never cuts through the letters */
function haloText(c: CanvasRenderingContext2D, text: string, x: number, y: number, color: string) {
  c.lineJoin = 'round';
  c.lineWidth = 3;
  c.strokeStyle = BG;
  c.strokeText(text, x, y);
  c.fillStyle = color;
  c.fillText(text, x, y);
}

const ceilTo = (v: number, step: number) => Math.ceil(v / step) * step;

interface Scales { pMin: number; pMax: number; fMin: number; fMax: number; vMin: number; vMax: number }

/** Round axis limits that hold every sample from index k0 on */
function scales(b: Buf, k0: number, limit: number): Scales {
  let pLo = 0; let pHi = 20; let fLo = -30; let fHi = 30; let vLo = 0; let vHi = 300;
  for (let k = k0; k < b.n; k++) {
    const i = at(b, k);
    if (b.paw[i] < pLo) pLo = b.paw[i];
    if (b.paw[i] > pHi) pHi = b.paw[i];
    if (b.flow[i] < fLo) fLo = b.flow[i];
    if (b.flow[i] > fHi) fHi = b.flow[i];
    if (b.vol[i] < vLo) vLo = b.vol[i];
    if (b.vol[i] > vHi) vHi = b.vol[i];
  }
  // the alarm limit stays in view when the pressure is anywhere near it
  if (limit < pHi * 1.6) pHi = Math.max(pHi, limit);
  return { pMin: -ceilTo(-pLo, 5), pMax: ceilTo(pHi + 1, 10), fMin: -ceilTo(-fLo, 20), fMax: ceilTo(fHi, 20), vMin: -ceilTo(-vLo, 100), vMax: ceilTo(vHi, 100) };
}

interface DrawState { peep: number; limit: number; windowS: number }

/** Ventilator convention, the opposite way up from a spirometry loop: flow INTO the patient is positive (drawn upwards) */
const FLOW_DIRECTION: [string, string] = ['inspiration ↑', 'expiration ↓'];

function drawWaves(canvas: HTMLCanvasElement, b: Buf, st: DrawState) {
  const { ctx, W, H } = fit(canvas);
  if (W < 60 || H < 90) return;
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  const left = 34;
  const right = W - 6;
  const bottom = 14;
  const gap = 5;
  const bandH = (H - 2 - bottom - gap * 2) / 3;
  const tEnd = b.n ? b.t[at(b, b.n - 1)] : 0;
  const t0 = tEnd - st.windowS;
  const pxPerS = (right - left) / st.windowS;
  const X = (t: number) => left + (t - t0) * pxPerS;
  let k0 = 0;
  while (k0 < b.n && b.t[at(b, k0)] < t0) k0++;
  const sc = scales(b, k0, st.limit);
  const stride = Math.max(1, Math.floor((b.n - k0) / ((right - left) * 1.5)));

  // holds: shaded across all three bands, so a plateau or a total PEEP reading is easy to spot
  let holdStart = -1;
  for (let k = k0; k <= b.n; k++) {
    const holding = k < b.n && (b.phase[at(b, k)] === 2 || b.phase[at(b, k)] === 4);
    if (holding && holdStart < 0) holdStart = k;
    if (!holding && holdStart >= 0) {
      const x0 = X(b.t[at(b, holdStart)]);
      const x1 = X(b.t[at(b, k - 1)]);
      ctx.fillStyle = COLORS.hold;
      ctx.fillRect(x0, 2, Math.max(1, x1 - x0), H - 2 - bottom);
      ctx.font = `600 10px ${FONT}`;
      if (x1 - x0 > 26) haloText(ctx, 'HOLD', x0 + 3, H - bottom - 4, '#fde68a');
      holdStart = -1;
    }
  }

  const band = (
    row: number, title: string, color: string, data: Float32Array, lo: number, hi: number,
    extra?: (Y: (v: number) => number) => void, direction?: [string, string],
  ) => {
    const y0 = 2 + row * (bandH + gap);
    const y1 = y0 + bandH;
    const Y = (v: number) => y1 - 2 - ((v - lo) / (hi - lo)) * (bandH - 16);
    ctx.lineWidth = 1;
    ctx.font = `10px ${FONT}`;
    const ticks = lo < 0 ? [lo, 0, hi] : [0, hi / 2, hi];
    for (let i = 0; i < ticks.length; i++) {
      const v = ticks[i];
      const y = Y(v);
      ctx.strokeStyle = v === 0 ? COLORS.zero : COLORS.grid;
      ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
      const label = String(Math.round(v));
      // numbers only where the band is tall enough for them not to print on top of each other
      if (bandH >= 60 || i !== 1) { ctx.fillStyle = COLORS.text; ctx.fillText(label, left - 4 - ctx.measureText(label).width, y + 3); }
    }
    if (extra) extra(Y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    let started = false;
    for (let k = k0; k < b.n; k += stride) {
      const i = at(b, k);
      const x = X(b.t[i]);
      const y = Y(data[i]);
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.font = `600 11px ${FONT}`;
    haloText(ctx, title, left + 4, y0 + 11, color);
    // which way is which: above the zero line gas is going into the patient, below it gas is coming out
    if (direction && bandH >= 60) {
      ctx.font = `10px ${FONT}`;
      haloText(ctx, direction[0], right - 3 - ctx.measureText(direction[0]).width, y0 + 11, COLORS.text);
      haloText(ctx, direction[1], right - 3 - ctx.measureText(direction[1]).width, y1 - 5, COLORS.text);
    }
  };

  band(0, 'Pressure (cmH2O)', COLORS.paw, b.paw, sc.pMin, sc.pMax, (Y) => {
    ctx.setLineDash([4, 4]);
    if (st.peep > 0) {
      ctx.strokeStyle = COLORS.peep;
      ctx.beginPath(); ctx.moveTo(left, Y(st.peep)); ctx.lineTo(right, Y(st.peep)); ctx.stroke();
    }
    if (st.limit <= sc.pMax) {
      ctx.strokeStyle = COLORS.limit;
      ctx.beginPath(); ctx.moveTo(left, Y(st.limit)); ctx.lineTo(right, Y(st.limit)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `10px ${FONT}`;
      const label = 'alarm limit';
      haloText(ctx, label, right - 3 - ctx.measureText(label).width, Y(st.limit) - 3, '#fca5a5');
    }
    ctx.setLineDash([]);
  });
  band(1, 'Flow (L/min)', COLORS.flow, b.flow, sc.fMin, sc.fMax, undefined, FLOW_DIRECTION);
  band(2, 'Volume (mL)', COLORS.vol, b.vol, sc.vMin, sc.vMax);

  // time axis: seconds before now
  ctx.font = `10px ${FONT}`;
  ctx.fillStyle = COLORS.text;
  const every = st.windowS > 16 ? 4 : 2;
  for (let s = 0; s < st.windowS; s += every) {
    const x = right - s * pxPerS;
    ctx.fillRect(x, H - bottom, 1, 3);
    const label = s === 0 ? 'now' : `−${s} s`;
    const w = ctx.measureText(label).width;
    if (x - w / 2 > left) ctx.fillText(label, Math.min(right - w, x - w / 2), H - 2);
  }
}

function drawLoops(canvas: HTMLCanvasElement, b: Buf) {
  const { ctx, W, H } = fit(canvas);
  if (W < 60 || H < 90) return;
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  if (!b.n) return;
  // the breath in progress and the two before it
  const current = b.breath[at(b, b.n - 1)];
  let k0 = b.n - 1;
  while (k0 > 0 && b.breath[at(b, k0 - 1)] >= current - 2 && b.breath[at(b, k0 - 1)] >= 0) k0--;
  const sc = scales(b, k0, Infinity);
  const sideBySide = W >= 420;
  const boxW = sideBySide ? W / 2 : W;
  const boxH = sideBySide ? H : H / 2;

  const plot = (
    ox: number, oy: number, title: string, xTitle: string, color: string,
    xs: Float32Array, ys: Float32Array, xLo: number, xHi: number, yLo: number, yHi: number, direction?: [string, string],
  ) => {
    const padL = 38; const padR = 18; const padT = 20; const padB = 28;
    const X = (v: number) => ox + padL + ((v - xLo) / (xHi - xLo)) * (boxW - padL - padR);
    const Y = (v: number) => oy + boxH - padB - ((v - yLo) / (yHi - yLo)) * (boxH - padT - padB);
    ctx.lineWidth = 1;
    ctx.font = `10px ${FONT}`;
    const xTicks = xLo < 0 ? [xLo, 0, xHi] : [0, xHi / 2, xHi];
    const yTicks = yLo < 0 ? [yLo, 0, yHi] : [0, yHi / 2, yHi];
    for (let i = 0; i < 3; i++) {
      const x = X(xTicks[i]);
      ctx.strokeStyle = xTicks[i] === 0 ? COLORS.zero : COLORS.grid;
      ctx.beginPath(); ctx.moveTo(x, oy + padT); ctx.lineTo(x, oy + boxH - padB); ctx.stroke();
      const xl = String(Math.round(xTicks[i]));
      ctx.fillStyle = COLORS.text;
      ctx.fillText(xl, x - ctx.measureText(xl).width / 2, oy + boxH - padB + 11);
      const y = Y(yTicks[i]);
      ctx.strokeStyle = yTicks[i] === 0 ? COLORS.zero : COLORS.grid;
      ctx.beginPath(); ctx.moveTo(ox + padL, y); ctx.lineTo(ox + boxW - padR, y); ctx.stroke();
      const yl = String(Math.round(yTicks[i]));
      ctx.fillText(yl, ox + padL - 4 - ctx.measureText(yl).width, y + 3);
    }
    ctx.fillText(xTitle, ox + (padL + boxW - padR) / 2 - ctx.measureText(xTitle).width / 2, oy + boxH - 3);
    ctx.lineJoin = 'round';
    for (let k = k0 + 1; k < b.n; k++) {
      const i = at(b, k);
      const j = at(b, k - 1);
      if (b.breath[i] !== b.breath[j]) continue;
      ctx.globalAlpha = b.breath[i] === current ? 1 : 0.3;
      ctx.strokeStyle = color;
      ctx.lineWidth = b.breath[i] === current ? 1.8 : 1.2;
      ctx.beginPath(); ctx.moveTo(X(xs[j]), Y(ys[j])); ctx.lineTo(X(xs[i]), Y(ys[i])); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const last = at(b, b.n - 1);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(X(xs[last]), Y(ys[last]), 3, 0, Math.PI * 2); ctx.fill();
    ctx.font = `600 11px ${FONT}`;
    haloText(ctx, title, ox + padL, oy + 12, color);
    // in the corners the loop leaves free: top right (the breath in ends there) and bottom left (the breath out ends there)
    if (direction) {
      ctx.font = `10px ${FONT}`;
      haloText(ctx, direction[0], ox + boxW - padR - 3 - ctx.measureText(direction[0]).width, oy + padT + 11, COLORS.text);
      haloText(ctx, direction[1], ox + padL + 4, oy + boxH - padB - 5, COLORS.text);
    }
  };

  plot(0, 0, 'Pressure–volume loop · volume (mL)', 'Pressure (cmH2O)', COLORS.paw, b.paw, b.vol, Math.min(0, sc.pMin), sc.pMax, sc.vMin, sc.vMax);
  plot(sideBySide ? boxW : 0, sideBySide ? 0 : boxH, 'Flow–volume loop · flow (L/min)', 'Volume (mL)', COLORS.flow, b.vol, b.flow, sc.vMin, sc.vMax, sc.fMin, sc.fMax, FLOW_DIRECTION);
}

/* ───────────────────────────── small UI pieces ─────────────────────────────────────────────────────────────────── */

const fmt = (v: number | null | undefined, digits = 0) => (v === null || v === undefined || !isFinite(v) ? '—' : v.toFixed(digits));

const STEP_BUTTON =
  'shrink-0 h-10 w-10 touch:h-11 touch:w-11 rounded-lg border border-slate-600 bg-slate-800 text-lg leading-none text-slate-100 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400';

/** One setting: label with unit, − and + buttons, a slider and a number box that all change the same value */
function NumberControl({ id, range, value, onChange, note, digits = 0, disabled = false }: {
  id: string; range: Range; value: number; onChange: (v: number) => void; note?: React.ReactNode; digits?: number; disabled?: boolean;
}) {
  const [draft, setDraft] = useState(value.toFixed(digits));
  useEffect(() => { setDraft(value.toFixed(digits)); }, [value, digits]);
  const set = (v: number) => {
    if (!isFinite(v)) { setDraft(value.toFixed(digits)); return; }
    const snapped = Math.round(clamp(v, range.min, range.max) / range.step) * range.step;
    const next = Number(clamp(snapped, range.min, range.max).toFixed(4));
    setDraft(next.toFixed(digits));
    if (next !== value) onChange(next);
  };
  const unit = range.unit ? ` (${range.unit})` : '';
  return (
    <div className="py-2">
      <label htmlFor={`${id}-n`} className="flex items-baseline justify-between gap-2 text-xs text-slate-200">
        <span className="font-medium">{range.label}<span className="font-normal text-slate-400">{unit}</span></span>
        <span className="text-[11px] text-slate-400 tabular-nums">{range.min}–{range.max}</span>
      </label>
      <div className="mt-1 flex items-center gap-2">
        <button type="button" className={STEP_BUTTON} disabled={disabled || value <= range.min} onClick={() => set(value - range.step)} aria-label={`Decrease ${range.label}`}>−</button>
        <input
          type="range" className="min-w-0 flex-1 h-10 touch:h-11 accent-sky-400" min={range.min} max={range.max} step={range.step} value={value} disabled={disabled}
          onChange={(e) => set(Number(e.target.value))} aria-label={`${range.label}${unit}`}
          onKeyDown={(e) => e.stopPropagation()}
        />
        <input
          id={`${id}-n`} type="number" inputMode="decimal" min={range.min} max={range.max} step={range.step} value={draft} disabled={disabled}
          className="w-[4.5rem] h-10 touch:h-11 rounded-lg border border-slate-600 bg-slate-950 px-2 text-right text-sm tabular-nums text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 disabled:opacity-50"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => set(Number(draft))}
          onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') set(Number(draft)); }}
        />
        <button type="button" className={STEP_BUTTON} disabled={disabled || value >= range.max} onClick={() => set(value + range.step)} aria-label={`Increase ${range.label}`}>+</button>
      </div>
      {note && <p className="mt-1 text-[11px] leading-snug text-slate-400">{note}</p>}
    </div>
  );
}

function Section({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-b border-slate-700/70">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-800/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 [&::-webkit-details-marker]:hidden">
        {title}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
      </summary>
      <div className="px-3 pb-3">{children}</div>
    </details>
  );
}

/** Priority is carried by a shape and a word as well as by color */
function PriorityMark({ priority }: { priority: Alarm['priority'] | Insight['tone'] }) {
  const common = { width: 16, height: 16, viewBox: '0 0 24 24', 'aria-hidden': true as const, className: 'shrink-0' };
  if (priority === 'high' || priority === 'warning') return <svg {...common}><path d="M12 3 22 20H2z" fill="currentColor" /></svg>;
  if (priority === 'medium' || priority === 'caution') return <svg {...common}><path d="M12 2 22 12 12 22 2 12z" fill="currentColor" /></svg>;
  return <svg {...common}><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="3" /></svg>;
}

const ALARM_STYLE: Record<Alarm['priority'], { box: string; word: string }> = {
  high: { box: 'border-red-400 bg-red-950/70 text-red-100', word: 'High priority' },
  medium: { box: 'border-amber-400 bg-amber-950/60 text-amber-100', word: 'Medium priority' },
  advisory: { box: 'border-sky-400/70 bg-sky-950/50 text-sky-100', word: 'Advisory' },
};
const TONE_STYLE: Record<Insight['tone'], { text: string; word: string }> = {
  info: { text: 'text-slate-400', word: 'Note' },
  caution: { text: 'text-amber-300', word: 'Caution' },
  warning: { text: 'text-red-300', word: 'Warning' },
};

function Readout({ label, value, unit, sub }: { label: string; value: string; unit: string; sub?: string }) {
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900/80 px-2 py-1.5">
      <dt className="text-[10px] uppercase leading-tight tracking-wide text-slate-400">{label}</dt>
      <dd className="flex items-baseline gap-1">
        <span className="text-lg font-semibold leading-tight tabular-nums text-white">{value}</span>
        <span className="text-[10px] text-slate-400">{unit}</span>
      </dd>
      {sub && <dd className="truncate text-[10px] leading-tight text-slate-400">{sub}</dd>}
    </div>
  );
}

const CHANGE_WORD = { up: 'higher', same: 'about the same', down: 'lower' } as const;
function patternText(p: FaultPattern): string {
  const parts = [`peak pressure ${CHANGE_WORD[p.peak]}`, `plateau ${CHANGE_WORD[p.plateau]}`];
  if (p.exhaledBelowDelivered) parts.push('exhaled volume below delivered');
  if (p.autoPeep) parts.push('total PEEP above set PEEP on an expiratory hold');
  if (p.ineffectiveEfforts) parts.push('efforts that do not trigger a breath');
  return parts.join(', ');
}

/* ───────────────────────────── the lab ─────────────────────────────────────────────────────────────────────────── */

interface Measured { plateau: number | null; totalPeep: number | null }
const NOTHING_MEASURED: Measured = { plateau: null, totalPeep: null };
const FIO2_RANGE: Range = { min: 21, max: 100, step: 1, def: 40, unit: '%', label: 'FiO2' };
const MODES: VentMode[] = ['vc', 'pc', 'ps'];

export default function VentilatorLab() {
  const graph = useGraph();
  const [preset, setPreset] = useState<PresetId | 'custom'>('normal');
  const [patient, setPatient] = useState<Patient>(() => presetPatient('normal'));
  const [settings, setSettings] = useState<VentSettings>(DEFAULT_SETTINGS);
  const [limits, setLimits] = useState<AlarmLimits>(DEFAULT_ALARM_LIMITS);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [picked, setPicked] = useState<FaultId | null>(null);
  const [scenariosOpen, setScenariosOpen] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [view, setView] = useState<'waves' | 'loops'>('waves');
  const [describe, setDescribe] = useState(false);
  const [tone, setTone] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [breaths, setBreaths] = useState<BreathSummary[]>([]);
  const [measured, setMeasured] = useState<Measured>(NOTHING_MEASURED);
  const [since, setSince] = useState(0);
  const [holding, setHolding] = useState<'insp' | 'exp' | null>(null);
  const [live, setLive] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<VentilatorSim | null>(null);
  if (!simRef.current) simRef.current = new VentilatorSim(patient, settings);
  const bufRef = useRef<Buf | null>(null);
  if (!bufRef.current) bufRef.current = newBuf();
  const seen = useRef({ breath: -1, hold: null as unknown, liveAt: 0, liveText: '' });
  const drawState = useRef<DrawState & { view: 'waves' | 'loops' }>({ peep: settings.peep, limit: limits.highPressure, windowS: WINDOW_S, view });
  const frozenRef = useRef(frozen);
  frozenRef.current = frozen;

  const eff = useMemo(() => normalizeSettings(settings), [settings]);
  const solved = !!scenario && picked === scenario.fault;
  const hidden = !!scenario && !solved;

  const draw = useCallback(() => {
    const c = canvasRef.current;
    const b = bufRef.current;
    if (!c || !b) return;
    if (drawState.current.view === 'loops') drawLoops(c, b); else drawWaves(c, b, drawState.current);
  }, []);

  /** Copy what the model has produced into React state (a few times a second, never every frame) */
  const poll = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    const lastBreath = sim.lastBreath;
    const index = lastBreath ? lastBreath.index : -1;
    if (index !== seen.current.breath) {
      seen.current.breath = index;
      setBreaths(sim.breaths.slice(-6));
      if (lastBreath && lastBreath.plateauPressure !== null) {
        const plateau = lastBreath.plateauPressure;
        setMeasured((m) => (m.plateau === plateau ? m : { ...m, plateau }));
      }
    }
    if (sim.lastHold !== seen.current.hold) {
      seen.current.hold = sim.lastHold;
      const h = sim.lastHold;
      if (h) setMeasured((m) => (h.kind === 'insp' ? { ...m, plateau: h.pressure } : { ...m, totalPeep: h.pressure }));
    }
    setHolding(sim.holdPending);
    setSince(sim.settings.mode === 'ps' ? Math.floor(sim.secondsSinceBreath) : 0);
  }, []);

  const feed = useCallback((seconds: number) => {
    const sim = simRef.current;
    const b = bufRef.current;
    if (sim && b) sim.advance(seconds, (s) => push(b, s));
  }, []);

  /** Start again from rest with these values; `prerun` seconds are simulated first so trapped gas has already built up */
  const restart = useCallback((p: Patient, s: VentSettings, prerun = 0) => {
    const sim = new VentilatorSim(p, s);
    simRef.current = sim;
    bufRef.current = newBuf();
    if (prerun > WINDOW_S) sim.advance(prerun - WINDOW_S);
    if (prerun > 0) feed(Math.min(prerun, WINDOW_S));
    seen.current.breath = -2;
    seen.current.hold = sim.lastHold;
    setMeasured(NOTHING_MEASURED);
    setBreaths([]);
    poll();
    draw();
  }, [draw, feed, poll]);

  // settings and patient reach the running model without restarting it: the traces show the change happen
  useEffect(() => { simRef.current?.setSettings(settings); }, [settings]);
  useEffect(() => { simRef.current?.setPatient(patient); }, [patient]);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);

  /** Reduced motion: how much time one press of Step, or one change, adds to the still picture */
  const breathSpan = useMemo(() => {
    const own = settings.mode === 'ps' ? (patient.effortRate > 0 ? 60 / patient.effortRate : 4) : eff.cycleTime;
    return clamp(own, 1.5, 9);
  }, [settings.mode, patient.effortRate, eff.cycleTime]);

  // live traces: advance the model in real time; stop while the page is hidden
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let last = performance.now();
    let carry = 0;
    let polled = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!frozenRef.current) {
        carry += dt;
        const n = Math.floor(carry / DT);
        carry -= n * DT;
        if (n > 0) feed(n * DT);
      }
      draw();
      if (now - polled > 250) { polled = now; poll(); }
    };
    const start = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); };
    const onVisibility = () => { if (document.visibilityState === 'visible') start(); else cancelAnimationFrame(raf); };
    document.addEventListener('visibilitychange', onVisibility);
    if (document.visibilityState === 'visible') start();
    return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVisibility); };
  }, [reduced, draw, feed, poll]);

  // reduced motion: a still plot of two breaths, redrawn when something changes (and by the Step button)
  useEffect(() => {
    drawState.current = { peep: eff.peep, limit: limits.highPressure, windowS: reduced ? clamp(breathSpan * 2, 4, 18) : WINDOW_S, view };
    if (!reduced) return;
    simRef.current?.setSettings(settings);
    simRef.current?.setPatient(patient);
    feed(breathSpan * 2);
    poll();
    draw();
  }, [reduced, settings, patient, limits.highPressure, eff.peep, view, breathSpan, draw, feed, poll]);

  useEffect(() => {
    const el = canvasRef.current?.parentElement;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => draw());
    ro.observe(el);
    return () => ro.disconnect();
  }, [draw]);

  const changeSettings = (patch: Partial<VentSettings>) => { setSettings((s) => ({ ...s, ...patch })); setMeasured(NOTHING_MEASURED); };
  const changePatient = (patch: Partial<Patient>) => { setPatient((p) => ({ ...p, ...patch })); setPreset('custom'); setMeasured(NOTHING_MEASURED); };
  const choosePreset = (id: PresetId) => {
    // a preset changes the lungs, not the patient's breathing effort or any fault that was switched on
    setPatient((p) => ({ ...presetPatient(id), effortRate: p.effortRate, effortStrength: p.effortStrength, effortDuration: p.effortDuration, leak: p.leak, disconnected: p.disconnected }));
    setPreset(id);
    setMeasured(NOTHING_MEASURED);
  };

  const hold = (kind: 'insp' | 'exp') => {
    const sim = simRef.current;
    if (!sim) return;
    if (kind === 'insp') sim.requestInspiratoryHold(1.5); else sim.requestExpiratoryHold(2);
    setHolding(kind);
    if (reduced) {
      // still picture: run on until the hold has happened, then a little further so it sits inside the plot
      const mark = sim.lastHold;
      for (let i = 0; i < 30 && sim.lastHold === mark; i++) feed(0.5);
      feed(breathSpan * 0.6);
      poll();
      draw();
    }
  };
  const step = () => { feed(breathSpan); poll(); draw(); };

  const startScenario = (sc: Scenario) => {
    const { after } = scenarioStates(sc);
    setScenario(sc);
    setPicked(null);
    setPreset('custom');
    setPatient(after.patient);
    setSettings(after.settings);
    setLimits(sc.limits);
    setFrozen(false);
    setScenariosOpen(false);
    restart(after.patient, after.settings, 60);
  };
  const endScenario = () => {
    const p = presetPatient('normal');
    setScenario(null);
    setPicked(null);
    setPreset('normal');
    setPatient(p);
    setSettings(DEFAULT_SETTINGS);
    setLimits(DEFAULT_ALARM_LIMITS);
    restart(p, DEFAULT_SETTINGS);
  };

  const breath = breaths.length ? breaths[breaths.length - 1] : null;
  const alarms = useMemo(() => evaluateAlarms({ breath, mode: settings.mode, secondsSinceBreath: since }, limits), [breath, settings.mode, since, limits]);
  const insights = useMemo(
    () => describeState({ patient, settings, breath, plateau: measured.plateau, totalPeep: measured.totalPeep, revealMechanics: !hidden }),
    [patient, settings, breath, measured, hidden],
  );
  const before = useMemo(() => {
    if (!scenario) return null;
    const st = scenarioStates(scenario).before;
    return measure(st.patient, st.settings);
  }, [scenario]);

  // a polite, throttled summary for screen readers (the canvas itself says nothing)
  const alarmText = alarms.length ? alarms.map((a) => a.label).join('; ') : 'none';
  useEffect(() => {
    if (!breath) return;
    const text = `${MODE_LABEL[settings.mode]}. Peak pressure ${fmt(breath.peakPressure)}, mean ${fmt(breath.meanAirwayPressure)} cmH2O. Exhaled tidal volume ${fmt(breath.vtExhaledMl)} mL, rate ${fmt(breath.rate)} per minute, minute ventilation ${fmt(breath.minuteVentilation, 1)} L/min. Alarms: ${alarmText}.`;
    const now = Date.now();
    if (text === seen.current.liveText || now - seen.current.liveAt < 8000) return;
    seen.current.liveText = text;
    seen.current.liveAt = now;
    setLive(text);
  }, [breath, settings.mode, alarmText]);

  // optional alarm tone (off unless switched on): a short beep every few seconds while a high or medium alarm is active
  const audible = tone && !frozen && alarms.some((a) => a.priority !== 'advisory');
  const urgent = alarms.some((a) => a.priority === 'high');
  useEffect(() => {
    if (!audible) return;
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const audio = new Ctor();
    const beep = () => {
      if (document.visibilityState !== 'visible') return;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = urgent ? 880 : 660;
      gain.gain.setValueAtTime(0.0001, audio.currentTime);
      gain.gain.linearRampToValueAtTime(0.06, audio.currentTime + 0.02);
      gain.gain.linearRampToValueAtTime(0.0001, audio.currentTime + 0.22);
      osc.connect(gain); gain.connect(audio.destination);
      osc.start(); osc.stop(audio.currentTime + 0.25);
    };
    beep();
    const id = window.setInterval(beep, urgent ? 2000 : 4000);
    return () => { window.clearInterval(id); void audio.close(); };
  }, [audible, urgent]);

  const tc = timeConstants(patient);
  const vtForKg = settings.mode === 'vc' ? eff.tidalVolumeMl : breath ? breath.vtExhaledMl : null;
  const autoPeep = measured.totalPeep === null ? null : Math.max(0, measured.totalPeep - eff.peep);
  const driving = measured.plateau === null ? null : measured.plateau - (measured.totalPeep === null ? eff.peep : measured.totalPeep);
  const noEffort = !(patient.effortRate > 0 && patient.effortStrength > 0);
  const canvasLabel = view === 'waves'
    ? 'Pressure, flow and volume waveforms against time. The numbers are in the read-outs below and in the Describe waveforms table.'
    : 'Pressure–volume and flow–volume loops. The numbers are in the read-outs below and in the Describe waveforms table.';

  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden bg-slate-950 text-sm text-slate-200">
      {/* alarms */}
      <div className="shrink-0 border-b border-slate-700 bg-slate-900 px-2 py-1.5">
        <div className="flex flex-wrap items-center gap-1.5" role="region" aria-label="Alarms">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Alarms</span>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5" aria-live="assertive">
            {alarms.length === 0 && (
              <span className="inline-flex items-center gap-1.5 rounded border border-emerald-500/50 bg-emerald-950/40 px-2 py-1 text-xs text-emerald-200">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6 9 17l-5-5" /></svg>
                None active
              </span>
            )}
            {alarms.map((a) => (
              <span key={a.id} className={`inline-flex items-center gap-1.5 rounded border-2 px-2 py-1 text-xs font-semibold ${ALARM_STYLE[a.priority].box}`} title={a.detail}>
                <PriorityMark priority={a.priority} />
                <span className="sr-only">{ALARM_STYLE[a.priority].word}: </span>
                {a.label}
              </span>
            ))}
          </div>
          <Button variant="outline" active={tone} aria-pressed={tone} onClick={() => setTone((t) => !t)} className="!min-h-[36px] touch:!min-h-[44px] text-xs">
            Alarm tone: {tone ? 'on' : 'off'}
          </Button>
        </div>
        {alarms.length > 0 && <p className="mt-1 text-[11px] leading-snug text-slate-300">{alarms[0].detail}</p>}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1fr)_21rem] lg:overflow-hidden xl:grid-cols-[minmax(0,1fr)_20rem_21rem]">
        {/* ── screen: traces, actions, read-outs ── */}
        <section className="flex min-w-0 flex-col lg:h-full lg:min-h-0 lg:overflow-y-auto" aria-label="Ventilator screen">
          {/* on a wide screen the traces take the spare height of the row, but never more than fits on the screen at once */}
          <div className="relative h-[44vh] min-h-[240px] shrink-0 short:h-[60vh] short:min-h-[200px] lg:h-auto lg:max-h-[78vh] lg:min-h-[280px] lg:flex-1">
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" role="img" aria-label={canvasLabel} />
            {frozen && !reduced && <span className="absolute right-2 top-2 rounded border border-amber-400 bg-slate-950/90 px-2 py-0.5 text-[11px] font-semibold text-amber-200">Frozen</span>}
            {reduced && <span className="absolute right-2 top-2 rounded border border-slate-500 bg-slate-950/90 px-2 py-0.5 text-[11px] text-slate-200">Still picture (reduced motion)</span>}
          </div>

          <div className="flex flex-wrap gap-1.5 border-y border-slate-700 bg-slate-900 px-2 py-1.5">
            {reduced
              ? <Button variant="outline" onClick={step}>Step one breath</Button>
              : <Button variant="outline" active={frozen} aria-pressed={frozen} onClick={() => setFrozen((f) => !f)}>{frozen ? 'Resume' : 'Freeze'}</Button>}
            <Button variant="outline" active={holding === 'insp'} disabled={frozen && !reduced} onClick={() => hold('insp')} title="Stops flow at the end of inspiration: the pressure settles at the plateau">Inspiratory hold</Button>
            <Button variant="outline" active={holding === 'exp'} disabled={frozen && !reduced} onClick={() => hold('exp')} title="Stops flow at the end of expiration: the pressure settles at the total PEEP">Expiratory hold</Button>
            <Button variant="outline" active={view === 'loops'} aria-pressed={view === 'loops'} onClick={() => setView((v) => (v === 'waves' ? 'loops' : 'waves'))}>{view === 'waves' ? 'Show loops' : 'Show waveforms'}</Button>
            <Button variant="outline" active={describe} aria-pressed={describe} aria-expanded={describe} onClick={() => setDescribe((d) => !d)}>Describe waveforms</Button>
            <Button variant="outline" active={scenariosOpen} aria-expanded={scenariosOpen} onClick={() => setScenariosOpen(true)}>Scenarios</Button>
          </div>

          <dl className="grid shrink-0 grid-cols-3 gap-1.5 p-2 sm:grid-cols-4 short:grid-cols-6" aria-label="Measured values">
            <Readout label="Peak pressure" value={fmt(breath?.peakPressure)} unit="cmH2O" />
            <Readout label="Plateau" value={fmt(measured.plateau)} unit="cmH2O" sub={measured.plateau === null ? 'needs insp. hold' : 'flow stopped'} />
            <Readout label="Mean pressure" value={fmt(breath?.meanAirwayPressure, 1)} unit="cmH2O" />
            <Readout label="Driving pressure" value={fmt(driving)} unit="cmH2O" sub={driving === null ? 'needs plateau' : measured.totalPeep === null ? 'plateau − PEEP' : 'plateau − total PEEP'} />
            <Readout label="Total PEEP" value={fmt(measured.totalPeep, 1)} unit="cmH2O" sub={measured.totalPeep === null ? 'needs exp. hold' : `set PEEP ${fmt(eff.peep)}`} />
            <Readout label="Auto-PEEP" value={fmt(autoPeep, 1)} unit="cmH2O" sub={autoPeep === null ? 'needs exp. hold' : 'total − set PEEP'} />
            <Readout label="Exhaled VT" value={fmt(breath?.vtExhaledMl)} unit="mL" sub={breath ? `${fmt(mlPerKg(breath.vtExhaledMl, patient.pbwKg), 1)} mL/kg PBW` : undefined} />
            <Readout label="Delivered VT" value={fmt(breath?.vtDeliveredMl)} unit="mL" />
            <Readout label="Minute ventilation" value={fmt(breath?.minuteVentilation, 1)} unit="L/min" />
            <Readout label="Rate" value={fmt(breath?.rate)} unit="/min" sub={breath ? (breath.triggered ? 'patient-triggered' : 'timed') : undefined} />
            <Readout label="I:E" value={breath ? breath.ie : '—'} unit="" sub={breath ? `Ti ${fmt(breath.ti, 2)} s · Te ${fmt(breath.te, 2)} s` : undefined} />
            <Readout label="End-exp. flow" value={breath ? fmt(breath.endExpiratoryFlow * 60) : '—'} unit="L/min" sub={breath && breath.endExpiratoryFlow > 0.03 ? 'not back to zero' : undefined} />
          </dl>

          {describe && (
            <div className="shrink-0 px-2 pb-2">
              <div className="overflow-x-auto rounded-lg border border-slate-700">
                <table className="w-full min-w-[640px] text-left text-xs tabular-nums">
                  <caption className="px-2 py-1.5 text-left text-[11px] text-slate-400">
                    The last breaths in numbers (the same information the traces draw). Pressures in cmH2O, volumes in mL, flow in L/min.
                  </caption>
                  <thead className="bg-slate-800 text-slate-300">
                    <tr>
                      {['Breath', 'Start', 'Peak', 'Plateau', 'Mean', 'VT in', 'VT out', 'Rate', 'I:E', 'End-exp. flow'].map((h) => <th key={h} scope="col" className="px-2 py-1.5 font-medium">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {breaths.length === 0 && <tr><td colSpan={10} className="px-2 py-2 text-slate-400">No complete breath yet.</td></tr>}
                    {breaths.map((b) => (
                      <tr key={b.index} className="border-t border-slate-800">
                        <th scope="row" className="px-2 py-1.5 font-normal text-slate-300">{b.index + 1} · {b.triggered ? 'patient' : 'timed'}</th>
                        <td className="px-2 py-1.5">{fmt(b.tStart, 1)} s</td>
                        <td className="px-2 py-1.5">{fmt(b.peakPressure, 1)}</td>
                        <td className="px-2 py-1.5">{b.plateauPressure === null ? 'not measured' : fmt(b.plateauPressure, 1)}</td>
                        <td className="px-2 py-1.5">{fmt(b.meanAirwayPressure, 1)}</td>
                        <td className="px-2 py-1.5">{fmt(b.vtDeliveredMl)}</td>
                        <td className="px-2 py-1.5">{fmt(b.vtExhaledMl)}</td>
                        <td className="px-2 py-1.5">{fmt(b.rate)}</td>
                        <td className="px-2 py-1.5">{b.ie}</td>
                        <td className="px-2 py-1.5">{fmt(b.endExpiratoryFlow * 60)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                Shape in words: in volume control, flow is a square block and pressure climbs in a ramp to the peak; in pressure modes, pressure is a square block and flow starts high and decays. Expiratory flow is a downward spike that decays toward zero; if the next breath begins before it gets there, gas is being trapped.
              </p>
            </div>
          )}
          <p className="sr-only" aria-live="polite">{live}</p>
        </section>

        <div className="lg:h-full lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-slate-700 xl:contents">
          {/* ── controls ── */}
          <section className="border-t border-slate-700 bg-slate-900/60 lg:border-t-0 xl:h-full xl:min-h-0 xl:overflow-y-auto xl:border-l xl:border-slate-700" aria-label="Controls">
            <Section title="Ventilator settings" defaultOpen>
              <div className="grid grid-cols-3 gap-1.5 pt-1" role="group" aria-label="Mode">
                {MODES.map((m) => (
                  <Button key={m} variant="outline" active={settings.mode === m} aria-pressed={settings.mode === m} onClick={() => changeSettings({ mode: m })} className="!whitespace-normal !px-1.5 text-center text-xs leading-tight">
                    {MODE_LABEL[m]}
                  </Button>
                ))}
              </div>
              {settings.mode === 'ps' && noEffort && (
                <div className="mt-2 rounded-lg border border-amber-400/60 bg-amber-950/40 p-2 text-xs text-amber-100">
                  <p>Pressure support needs a patient who starts each breath. This patient is making no effort.</p>
                  <Button variant="outline" className="mt-1.5 !whitespace-normal text-left" disabled={hidden} onClick={() => changePatient({ effortRate: 16, effortStrength: 8 })}>Add patient effort: 16 per minute, 8 cmH2O</Button>
                </div>
              )}
              {settings.mode !== 'ps' && (
                <NumberControl id="rate" range={SETTING_RANGES.rate} value={settings.rate} onChange={(v) => changeSettings({ rate: v })} note={`One breath every ${fmt(eff.cycleTime, 1)} s.`} />
              )}
              {settings.mode === 'vc' && (
                <NumberControl
                  id="vt" range={SETTING_RANGES.tidalVolumeMl} value={settings.tidalVolumeMl} onChange={(v) => changeSettings({ tidalVolumeMl: v })}
                  note={`${fmt(mlPerKg(eff.tidalVolumeMl, patient.pbwKg), 1)} mL/kg predicted body weight · inspiratory flow ${fmt(eff.flow * 60)} L/min.`}
                />
              )}
              {settings.mode !== 'vc' && (
                <NumberControl
                  id="pinsp" range={SETTING_RANGES.inspiratoryPressure} value={settings.inspiratoryPressure} onChange={(v) => changeSettings({ inspiratoryPressure: v })}
                  note={`Peak pressure ${fmt(eff.peep + eff.inspiratoryPressure)} cmH2O with PEEP.${vtForKg !== null ? ` Delivering ${fmt(mlPerKg(vtForKg, patient.pbwKg), 1)} mL/kg predicted body weight.` : ''}`}
                />
              )}
              <NumberControl id="peep" range={SETTING_RANGES.peep} value={settings.peep} onChange={(v) => changeSettings({ peep: v })} />
              <NumberControl id="fio2" range={FIO2_RANGE} value={Math.round(settings.fio2 * 100)} onChange={(v) => changeSettings({ fio2: v / 100 })} note="Shown for completeness: this lab does not calculate oxygenation." />
              {settings.mode !== 'ps' && (
                <NumberControl
                  id="ti" range={SETTING_RANGES.inspiratoryTime} value={settings.inspiratoryTime} digits={2} onChange={(v) => changeSettings({ inspiratoryTime: v })}
                  note={`I:E ${ieText(eff.inspiratoryTime, eff.cycleTime - eff.inspiratoryTime)}, expiratory time ${fmt(eff.cycleTime - eff.inspiratoryTime, 2)} s.${Math.abs(eff.inspiratoryTime - settings.inspiratoryTime) > 0.001 ? ` In use: ${fmt(eff.inspiratoryTime, 2)} s (adjusted to fit the rate and the flow limit).` : ''}`}
                />
              )}
              {settings.mode === 'vc' && (
                <NumberControl
                  id="pause" range={SETTING_RANGES.pauseTime} value={settings.pauseTime} digits={1} onChange={(v) => changeSettings({ pauseTime: v })}
                  note={`Part of the inspiratory time. With a pause of 0.2 s or more every breath shows a plateau.${Math.abs(eff.pauseTime - settings.pauseTime) > 0.001 ? ` In use: ${fmt(eff.pauseTime, 2)} s.` : ''}`}
                />
              )}
              <NumberControl id="trigger" range={SETTING_RANGES.triggerSensitivity} value={settings.triggerSensitivity} digits={1} onChange={(v) => changeSettings({ triggerSensitivity: v })} note="How far the patient must pull the pressure below its end-expiratory level to start a breath." />
            </Section>

            <Section title="Patient" defaultOpen={false}>
              {hidden ? (
                <p className="pt-1 text-xs leading-relaxed text-slate-300">Hidden during the scenario: work out what has changed from the pressures, volumes and holds.</p>
              ) : (
                <>
                  <div className="flex flex-col gap-1.5 pt-1" role="group" aria-label="Patient preset">
                    {PATIENT_PRESETS.map((p) => (
                      <Button key={p.id} variant="outline" active={preset === p.id} aria-pressed={preset === p.id} onClick={() => choosePreset(p.id)} className="!h-auto !whitespace-normal !justify-start text-left">
                        <span>
                          <span className="block text-sm text-slate-100">{p.label}</span>
                          <span className="block text-[11px] font-normal leading-snug text-slate-400">{p.note}</span>
                        </span>
                      </Button>
                    ))}
                  </div>
                  <NumberControl id="c" range={PATIENT_RANGES.compliance} value={patient.compliance} onChange={(v) => changePatient({ compliance: v })} />
                  <NumberControl id="ri" range={PATIENT_RANGES.rInsp} value={patient.rInsp} onChange={(v) => changePatient({ rInsp: v })} />
                  <NumberControl
                    id="re" range={PATIENT_RANGES.rExp} value={patient.rExp} onChange={(v) => changePatient({ rExp: v })}
                    note={`Expiratory time constant ${fmt(tc.expiratory, 2)} s; about three (${fmt(tc.expiratoryTimeFor95, 1)} s) are needed to exhale about 95 %.`}
                  />
                  <NumberControl id="pbw" range={PATIENT_RANGES.pbwKg} value={patient.pbwKg} onChange={(v) => changePatient({ pbwKg: v })} note="From height and sex, not actual weight. Dead space is taken as 2.2 mL per kg." />
                  <NumberControl id="er" range={PATIENT_RANGES.effortRate} value={patient.effortRate} onChange={(v) => changePatient({ effortRate: v })} note="0 = a passive patient." />
                  <NumberControl id="es" range={PATIENT_RANGES.effortStrength} value={patient.effortStrength} onChange={(v) => changePatient({ effortStrength: v })} note="Peak pull of the breathing muscles in each effort." />
                  <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Faults">
                    <Button variant="outline" active={patient.leak > 0} aria-pressed={patient.leak > 0} onClick={() => changePatient({ leak: patient.leak > 0 ? 0 : 0.02 })}>Leak</Button>
                    <Button variant="outline" active={patient.disconnected} aria-pressed={patient.disconnected} onClick={() => changePatient({ disconnected: !patient.disconnected })}>Disconnect circuit</Button>
                  </div>
                </>
              )}
            </Section>

            <Section title="Alarm limits">
              <NumberControl id="al-hp" range={ALARM_LIMIT_RANGES.highPressure} value={limits.highPressure} onChange={(v) => setLimits((l) => ({ ...l, highPressure: v }))} note="In this lab the limit only alarms. A real ventilator also ends the breath at this pressure." />
              <NumberControl id="al-vt" range={ALARM_LIMIT_RANGES.lowExhaledVtMl} value={limits.lowExhaledVtMl} onChange={(v) => setLimits((l) => ({ ...l, lowExhaledVtMl: v }))} />
              <NumberControl id="al-mv" range={ALARM_LIMIT_RANGES.lowMinuteVentilation} value={limits.lowMinuteVentilation} digits={1} onChange={(v) => setLimits((l) => ({ ...l, lowMinuteVentilation: v }))} />
              <NumberControl id="al-rr" range={ALARM_LIMIT_RANGES.highRate} value={limits.highRate} onChange={(v) => setLimits((l) => ({ ...l, highRate: v }))} />
              <Button variant="outline" className="mt-1" onClick={() => restart(patient, settings)}>Restart the traces from rest</Button>
            </Section>
          </section>

          {/* ── explanation and scenario ── */}
          <section className="border-t border-slate-700 xl:h-full xl:min-h-0 xl:overflow-y-auto xl:border-l xl:border-t-0" aria-label="Explanation">
            {scenario && (
              <div className="border-b border-slate-700 bg-slate-900 p-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[10px] font-semibold uppercase tracking-wider text-amber-300">Scenario · {scenario.title}</h3>
                  <Button variant="outline" onClick={endScenario} className="!min-h-[36px] touch:!min-h-[44px] text-xs">End scenario</Button>
                </div>
                <p className="mt-1 text-sm font-semibold leading-snug text-white">{scenario.prompt}</p>
                <p className="mt-2 text-[10px] uppercase tracking-wider text-slate-400">At the bedside (a made-up patient)</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs leading-relaxed text-slate-300">
                  {scenario.clues.map((c) => <li key={c}>{c}</li>)}
                </ul>
                {before && before.breath && (
                  <p className="mt-2 rounded border border-slate-700 bg-slate-950/60 p-2 text-xs leading-relaxed text-slate-300">
                    Before the change: peak {fmt(before.breath.peakPressure)} cmH2O, plateau {fmt(before.plateau)} cmH2O, total PEEP {fmt(before.totalPeep, 1)} cmH2O, exhaled tidal volume {fmt(before.breath.vtExhaledMl)} mL at {fmt(before.breath.rate)} breaths/min.
                  </p>
                )}
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{scenario.hint}</p>
                <fieldset className="mt-2">
                  <legend className="text-xs font-semibold text-slate-100">What is the most likely cause?</legend>
                  <div className="mt-1.5 flex flex-col gap-1.5">
                    {scenario.choices.map((id) => (
                      <Button key={id} variant="outline" active={picked === id} aria-pressed={picked === id} disabled={solved && id !== scenario.fault} onClick={() => setPicked(id)} className="!h-auto !whitespace-normal !justify-start text-left">
                        {FAULTS[id].title}
                      </Button>
                    ))}
                  </div>
                </fieldset>
                <div aria-live="polite" className="mt-2">
                  {picked && !solved && (
                    <div className="rounded-lg border border-amber-400/60 bg-amber-950/40 p-2 text-xs leading-relaxed text-amber-50">
                      <p className="font-semibold">Not this one.</p>
                      {FAULTS[picked].group === FAULTS[scenario.fault].group && patternText(FAULTS[picked].pattern) === patternText(FAULTS[scenario.fault].pattern)
                        ? <p className="mt-1">The pressures fit ({patternText(FAULTS[picked].pattern)}), but the bedside findings do not. Read them again: pressures narrow the list, the patient decides.</p>
                        : <p className="mt-1">{FAULTS[picked].title} would give: {patternText(FAULTS[picked].pattern)}. Compare that with what the holds show here and pick again.</p>}
                    </div>
                  )}
                  {solved && (
                    <div className="rounded-lg border border-emerald-400/60 bg-emerald-950/40 p-2 text-xs leading-relaxed text-emerald-50">
                      <p className="font-semibold">Correct: {FAULTS[scenario.fault].title.toLowerCase()}.</p>
                      <p className="mt-1">{FAULTS[scenario.fault].signature}</p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4">
                        {FAULTS[scenario.fault].explanation.map((t) => <li key={t}><LinkedText text={t} graph={graph} /></li>)}
                      </ul>
                      <p className="mt-1.5 text-emerald-100/80">The patient values are now shown under Patient.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="p-3">
              <h3 className="text-sm font-semibold text-white">What am I seeing?</h3>
              <ul className="mt-2 space-y-2.5">
                {insights.map((i) => (
                  <li key={i.id} className="flex gap-2 text-xs leading-relaxed text-slate-300">
                    <span className={`mt-0.5 ${TONE_STYLE[i.tone].text}`}><PriorityMark priority={i.tone} /></span>
                    <span>
                      {i.tone !== 'info' && <span className={`font-semibold ${TONE_STYLE[i.tone].text}`}>{TONE_STYLE[i.tone].word}: </span>}
                      <LinkedText text={i.text} graph={graph} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <Section title="When a ventilated patient suddenly worsens (DOPE)">
              <p className="pt-1 text-xs leading-relaxed text-slate-300">{DOPE_FIRST_RESPONSE.summary}</p>
              <dl className="mt-2 space-y-1.5">
                {DOPE_FIRST_RESPONSE.steps.map((s) => (
                  <div key={s.letter} className="flex gap-2 text-xs leading-relaxed">
                    <dt className="w-24 shrink-0 font-semibold text-slate-100"><span className="text-amber-300">{s.letter}</span>{s.word.slice(1)}</dt>
                    <dd className="text-slate-300"><LinkedText text={s.text} graph={graph} /></dd>
                  </div>
                ))}
              </dl>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-slate-400">
                {DOPE_FIRST_RESPONSE.roleLimits.map((t) => <li key={t}><LinkedText text={t} graph={graph} /></li>)}
              </ul>
            </Section>
          </section>
        </div>
      </div>

      <p className="shrink-0 border-t border-slate-700 bg-slate-900 px-3 py-1.5 text-[11px] leading-snug text-slate-400">
        Teaching model: one-compartment lung with linear mechanics. Not a ventilator, and not for setting one on a patient.
      </p>

      {/* ── scenarios drawer ── */}
      {scenariosOpen && (
        <div className="absolute inset-0 z-40 flex justify-end bg-black/50" onClick={() => setScenariosOpen(false)}>
          <div
            role="dialog" aria-label="Scenarios" className="flex h-full w-full max-w-md flex-col border-l border-slate-600 bg-slate-900 shadow-2xl motion-safe:animate-slide-in-right"
            onClick={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === 'Escape') setScenariosOpen(false); }}
          >
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-700 px-3 py-2">
              <h3 className="text-sm font-semibold text-white">Troubleshooting scenarios</h3>
              <Button variant="outline" autoFocus onClick={() => setScenariosOpen(false)}>Close</Button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              <p className="text-xs leading-relaxed text-slate-300">
                Each task changes one thing about a made-up patient or circuit and hides it. Use the traces, the read-outs and the two holds to work out what happened, then pick the cause.
              </p>
              <ul className="mt-3 space-y-2">
                {SCENARIOS.map((sc) => (
                  <li key={sc.id}>
                    <Button variant="outline" active={scenario?.id === sc.id} onClick={() => startScenario(sc)} className="!h-auto w-full !whitespace-normal !justify-start text-left">
                      <span>
                        <span className="block text-[10px] uppercase tracking-wider text-slate-400">{sc.title}</span>
                        <span className="block text-sm leading-snug text-slate-100">{sc.prompt}</span>
                      </span>
                    </Button>
                  </li>
                ))}
              </ul>
              {scenario && <Button variant="outline" className="mt-3" onClick={() => { endScenario(); setScenariosOpen(false); }}>End the current scenario</Button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

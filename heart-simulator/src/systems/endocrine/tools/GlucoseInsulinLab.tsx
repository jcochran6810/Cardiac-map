'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedText } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  EXERCISE_DURATIONS, HIGH_AFTER_MEAL, LONG_RAMP_MIN, LOW_ALERT, LOW_SIGNIFICANT, MAX_EVENTS, MINUTES_PER_DAY, MODEL_LIMITS, PHYSIOLOGIES, PRESETS,
  RAPID_DURATION_MIN, RAPID_PEAK_HEIGHT, RAPID_PEAK_MIN, SAMPLE_MIN, STRESS_DURATIONS, TIME_GRID_MIN,
  formatTime, insulinShapeAction, normalizeSchedule, sampleAt, simulateDay, toMmol,
  type Annotation, type DayResult, type InsulinShape, type MealSize, type Physiology, type Sample, type ScheduleEvent,
} from '../lib/glucoseInsulin';

// Series colors: checked together for color-vision separation and contrast on the dark chart surface.
// Each series also differs by line style and is named in the legend and the readout, never by color alone.
const C_GLUCOSE = '#00a888';
const C_INSULIN = '#0ea5e9';
const C_GLUCAGON = '#d97706';
const C_GRID = '#334155';
const C_AXIS = '#94a3b8';
const C_MARK = '#cbd5e1';
const DASH_GLUCAGON = '7 4';
const DASH_PLACED = '2 4';

const MEAL_LABEL: Record<MealSize, string> = { snack: 'Snack', meal: 'Meal', large: 'Large meal' };
const SHAPE_LABEL: Record<InsulinShape, string> = { rapid: 'Mealtime (rapid) shape', long: 'Background (long-acting) shape' };
const round1 = (x: number) => Math.round(x * 10) / 10;
const both = (mgdl: number) => `${Math.round(mgdl)} mg/dL (${toMmol(mgdl)} mmol/L)`;
const duration = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`);

function eventName(e: ScheduleEvent): string {
  if (e.kind === 'meal') return MEAL_LABEL[e.size];
  if (e.kind === 'exercise') return `Exercise, ${duration(e.duration)}`;
  if (e.kind === 'stress') return `Stress, ${duration(e.duration)}`;
  return SHAPE_LABEL[e.shape];
}
/** One-letter chart marker; the key under the chart spells each out */
function eventLetter(e: ScheduleEvent): string {
  if (e.kind === 'meal') return 'M';
  if (e.kind === 'exercise') return 'X';
  if (e.kind === 'stress') return 'S';
  return e.shape === 'rapid' ? 'R' : 'B';
}

function useWidth(): [React.RefObject<HTMLDivElement>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(336);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(280, Math.floor(el.clientWidth)));
    measure();
    if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure); }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

function linePath(samples: Sample[], x: (t: number) => number, y: (s: Sample) => number): string {
  let d = '';
  for (let i = 0; i < samples.length; i++) d += `${i ? 'L' : 'M'}${x(samples[i].t).toFixed(1)} ${y(samples[i]).toFixed(1)}`;
  return d;
}

function Charts({ result, events, cursor, onCursor }: { result: DayResult; events: ScheduleEvent[]; cursor: number; onCursor: (t: number) => void }) {
  const [ref, width] = useWidth();
  const { samples, summary } = result;
  const left = 36, right = 10;
  const plotW = width - left - right;
  const x = (t: number) => left + (t / MINUTES_PER_DAY) * plotW;
  const hourStep = width < 520 ? 6 : 3;
  const hours: number[] = [];
  for (let hr = 0; hr <= 24; hr += hourStep) hours.push(hr);

  // glucose panel
  const gTop = 30, gH = 170, gBottom = gTop + gH;
  const gMax = Math.max(200, Math.ceil((summary.max + 10) / 50) * 50);
  const gMin = 40;
  const gy = (v: number) => gBottom - ((Math.max(gMin, Math.min(gMax, v)) - gMin) / (gMax - gMin)) * gH;
  const gTicks: number[] = [];
  const gTickStep = gMax > 300 ? 100 : 50;
  for (let v = 100; v <= gMax; v += gTickStep) gTicks.push(v);

  // hormone panel (one shared scale: both are multiples of their fasting level)
  let hPeak = 4;
  for (let i = 0; i < samples.length; i++) hPeak = Math.max(hPeak, samples[i].insulin, samples[i].glucagon);
  const hMax = Math.ceil(hPeak);
  const hTop = 14, hH = 110, hBottom = hTop + hH;
  const hy = (v: number) => hBottom - (Math.min(hMax, v) / hMax) * hH;
  const hTicks: number[] = [];
  for (let v = 0; v <= hMax; v += hMax > 6 ? 2 : 1) hTicks.push(v);
  const anyPlaced = samples.some((s) => s.placedInsulin > 0.01);

  const at = sampleAt(samples, cursor);
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const t = ((e.clientX - box.left - left) / plotW) * MINUTES_PER_DAY;
    onCursor(Math.max(0, Math.min(MINUTES_PER_DAY, Math.round(t / SAMPLE_MIN) * SAMPLE_MIN)));
  };
  const shown = normalizeSchedule(events);
  const xAxis = (yBase: number) => hours.map((hr) => (
    <text key={hr} x={x(hr * 60)} y={yBase + 13} fontSize={10} fill={C_AXIS} textAnchor={hr === 0 ? 'start' : hr === 24 ? 'end' : 'middle'}>{hr === 24 ? '24:00' : formatTime(hr * 60)}</text>
  ));
  const crosshair = (top: number, bottom: number) => <line x1={x(cursor)} x2={x(cursor)} y1={top} y2={bottom} stroke={C_MARK} strokeWidth={1} opacity={0.7} />;

  return (
    <div ref={ref} className="w-full">
      <h3 className="text-sm font-medium text-white">Blood glucose over the day <span className="font-normal text-slate-400">(mg/dL)</span></h3>
      <svg
        width={width} height={gBottom + 18} role="img" className="block touch-pan-y select-none" onPointerMove={move} onPointerDown={move}
        aria-label={`Line chart of modeled glucose over 24 hours. Lowest ${both(summary.min)} at ${formatTime(summary.minAt)}, highest ${both(summary.max)} at ${formatTime(summary.maxAt)}. ${shown.length ? `Events: ${shown.map((e) => `${eventName(e)} at ${formatTime(e.at)}`).join('; ')}.` : 'No food or other events.'} The table below the charts gives the values.`}
      >
        {/* teaching band 70–180 */}
        <rect x={left} y={gy(HIGH_AFTER_MEAL)} width={plotW} height={gy(LOW_ALERT) - gy(HIGH_AFTER_MEAL)} fill="#94a3b8" opacity={0.08} />
        {gTicks.map((v) => (
          <g key={v}>
            <line x1={left} x2={left + plotW} y1={gy(v)} y2={gy(v)} stroke={C_GRID} strokeWidth={1} />
            <text x={left - 5} y={gy(v) + 3.5} fontSize={10} fill={C_AXIS} textAnchor="end">{v}</text>
          </g>
        ))}
        <line x1={left} x2={left + plotW} y1={gy(LOW_ALERT)} y2={gy(LOW_ALERT)} stroke={C_AXIS} strokeWidth={1} strokeDasharray="3 3" />
        <text x={left - 5} y={gy(LOW_ALERT) + 3.5} fontSize={10} fill={C_AXIS} textAnchor="end">{LOW_ALERT}</text>
        <line x1={left} x2={left + plotW} y1={gy(LOW_SIGNIFICANT)} y2={gy(LOW_SIGNIFICANT)} stroke={C_AXIS} strokeWidth={1} strokeDasharray="1 3" />
        {gy(LOW_SIGNIFICANT) - gy(LOW_ALERT) >= 10 && <text x={left - 5} y={gy(LOW_SIGNIFICANT) + 3.5} fontSize={10} fill={C_AXIS} textAnchor="end">{LOW_SIGNIFICANT}</text>}
        <text x={left + plotW - 2} y={gy(HIGH_AFTER_MEAL) + 11} fontSize={9.5} fill={C_AXIS} textAnchor="end">{LOW_ALERT}–{HIGH_AFTER_MEAL} shaded</text>
        <line x1={left} x2={left + plotW} y1={gBottom} y2={gBottom} stroke={C_AXIS} strokeWidth={1} />
        {xAxis(gBottom)}
        {/* events: a tick with a letter; exercise and stress also show how long they last */}
        {shown.map((e, i) => {
          const ex = x(e.at);
          const span = e.kind === 'exercise' || e.kind === 'stress' ? Math.min(e.duration, MINUTES_PER_DAY - e.at) : 0;
          return (
            <g key={`${e.id}-${i}`}>
              <line x1={ex} x2={ex} y1={gTop - 4} y2={gBottom} stroke={C_MARK} strokeWidth={1} opacity={0.3} />
              {span > 0 && <rect x={ex} y={gTop - 6} width={(span / MINUTES_PER_DAY) * plotW} height={3} rx={1.5} fill={C_MARK} opacity={0.6} />}
              <text x={Math.max(left + 4, Math.min(left + plotW - 4, ex))} y={i % 2 ? gTop - 19 : gTop - 9} fontSize={10} fontWeight={600} fill={C_MARK} textAnchor="middle">{eventLetter(e)}</text>
            </g>
          );
        })}
        <path d={linePath(samples, x, (s) => gy(s.glucose))} fill="none" stroke={C_GLUCOSE} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {crosshair(gTop - 4, gBottom)}
        <circle cx={x(at.t)} cy={gy(at.glucose)} r={4} fill={C_GLUCOSE} stroke="#0f172a" strokeWidth={2} />
      </svg>

      <h3 className="mt-2 text-sm font-medium text-white">Insulin and glucagon <span className="font-normal text-slate-400">(multiples of the fasting level: 1 = fasting)</span></h3>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
        <li className="flex items-center gap-1.5"><svg width={26} height={8} aria-hidden><line x1={0} x2={26} y1={4} y2={4} stroke={C_INSULIN} strokeWidth={2} /></svg>Insulin (total)</li>
        {anyPlaced && <li className="flex items-center gap-1.5"><svg width={26} height={8} aria-hidden><line x1={0} x2={26} y1={4} y2={4} stroke={C_INSULIN} strokeWidth={2} strokeDasharray={DASH_PLACED} strokeLinecap="round" /></svg>of which placed shapes</li>}
        <li className="flex items-center gap-1.5"><svg width={26} height={8} aria-hidden><line x1={0} x2={26} y1={4} y2={4} stroke={C_GLUCAGON} strokeWidth={2} strokeDasharray={DASH_GLUCAGON} /></svg>Glucagon</li>
      </ul>
      <svg
        width={width} height={hBottom + 18} role="img" className="block touch-pan-y select-none" onPointerMove={move} onPointerDown={move}
        aria-label="Line chart of modeled insulin and glucagon over the same 24 hours, as multiples of the fasting level. The table below the charts gives the values."
      >
        {hTicks.map((v) => (
          <g key={v}>
            <line x1={left} x2={left + plotW} y1={hy(v)} y2={hy(v)} stroke={v === 0 ? C_AXIS : C_GRID} strokeWidth={1} />
            <text x={left - 5} y={hy(v) + 3.5} fontSize={10} fill={C_AXIS} textAnchor="end">{v}×</text>
          </g>
        ))}
        {xAxis(hBottom)}
        <path d={linePath(samples, x, (s) => hy(s.glucagon))} fill="none" stroke={C_GLUCAGON} strokeWidth={2} strokeDasharray={DASH_GLUCAGON} strokeLinejoin="round" />
        {anyPlaced && <path d={linePath(samples, x, (s) => hy(s.placedInsulin))} fill="none" stroke={C_INSULIN} strokeWidth={2} strokeDasharray={DASH_PLACED} strokeLinecap="round" />}
        <path d={linePath(samples, x, (s) => hy(s.insulin))} fill="none" stroke={C_INSULIN} strokeWidth={2} strokeLinejoin="round" />
        {crosshair(hTop, hBottom)}
        <circle cx={x(at.t)} cy={hy(at.glucagon)} r={4} fill={C_GLUCAGON} stroke="#0f172a" strokeWidth={2} />
        <circle cx={x(at.t)} cy={hy(at.insulin)} r={4} fill={C_INSULIN} stroke="#0f172a" strokeWidth={2} />
      </svg>
    </div>
  );
}

function Readout({ result, cursor, onCursor }: { result: DayResult; cursor: number; onCursor: (t: number) => void }) {
  const id = useId();
  const s = sampleAt(result.samples, cursor);
  const state = s.glucose < LOW_SIGNIFICANT ? 'Low: brain short of fuel' : s.glucose < LOW_ALERT ? 'Low: warning symptoms' : s.glucose > HIGH_AFTER_MEAL ? 'High: spilling into urine' : 'In the shaded band';
  return (
    <div className="mt-2 rounded-lg border border-slate-700 bg-slate-950/50 p-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm text-slate-200">Inspect a time (or point at the chart)</label>
        <span className="text-sm tabular-nums text-white">{formatTime(s.t === MINUTES_PER_DAY ? 0 : s.t)}{s.t === MINUTES_PER_DAY ? ' (next day)' : ''}</span>
      </div>
      <input
        id={id} type="range" min={0} max={MINUTES_PER_DAY} step={TIME_GRID_MIN} value={cursor} onChange={(e) => onCursor(Number(e.target.value))}
        aria-valuetext={`${formatTime(cursor)}: glucose ${both(s.glucose)}, insulin ${round1(s.insulin)} times fasting, glucagon ${round1(s.glucagon)} times fasting`}
        className="w-full h-6 touch:h-10 accent-sky-500"
      />
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs sm:grid-cols-4">
        <div><dt className="text-slate-400">Glucose</dt><dd className="tabular-nums text-white">{both(s.glucose)}</dd></div>
        <div><dt className="text-slate-400">Insulin</dt><dd className="tabular-nums text-white">{round1(s.insulin)}× fasting{s.placedInsulin > 0.01 ? ` (${round1(s.placedInsulin)}× placed)` : ''}</dd></div>
        <div><dt className="text-slate-400">Glucagon</dt><dd className="tabular-nums text-white">{round1(s.glucagon)}× fasting{s.counterregulation > 0 ? ', adrenaline on' : ''}</dd></div>
        <div><dt className="text-slate-400">State</dt><dd className="text-white">{state}</dd></div>
      </dl>
    </div>
  );
}

function Tile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-2">
      <div className="text-[11px] text-slate-400">{label}</div>
      <div className="text-base font-semibold tabular-nums text-white">{value}</div>
      {note && <div className="text-[11px] tabular-nums text-slate-400">{note}</div>}
    </div>
  );
}

/**
 * The two teaching insulin shapes on one time axis: shape only, no units. The times are the model's constants; they sit
 * inside the ranges usually quoted for a rapid-acting analogue (starts in minutes, peaks at about 1 to 2 hours, lasts
 * about 4 to 6 hours) and a peakless long-acting analogue (builds over a few hours, then flat for about a day).
 */
function ShapeKey() {
  const w = 300, hgt = 88, left = 22, right = 6, top = 8, plotH = 50;
  const x = (min: number) => left + (min / MINUTES_PER_DAY) * (w - left - right);
  const y = (v: number) => top + plotH - (v / 3) * plotH;
  const path = (shape: InsulinShape) => {
    let d = '';
    for (let m = 0; m <= MINUTES_PER_DAY; m += 10) d += `${m ? 'L' : 'M'}${x(m).toFixed(1)} ${y(insulinShapeAction(shape, m)).toFixed(1)}`;
    return d;
  };
  const hours: number[] = [];
  for (let hr = 0; hr <= 24; hr += 2) hours.push(hr);
  const hoursWord = (min: number) => `${min / 60} hour${min === 60 ? '' : 's'}`;
  return (
    <figure className="mt-2">
      <svg viewBox={`0 0 ${w} ${hgt}`} className="h-auto w-full max-w-sm" role="img" aria-label="The two teaching insulin shapes over 24 hours after placing. Mealtime (rapid): rises within minutes, peaks at about one hour and is gone by about six hours. Background (long-acting): rises over two hours, then stays flat at the fasting level for the rest of the day.">
        {[1, 2].map((v) => (
          <g key={v}>
            <line x1={left} x2={w - right} y1={y(v)} y2={y(v)} stroke={C_GRID} strokeWidth={1} />
            <text x={left - 4} y={y(v) + 3} fontSize={9} fill={C_AXIS} textAnchor="end">{v}×</text>
          </g>
        ))}
        <path d={`M${left} ${top}V${y(0)}H${w - right}`} fill="none" stroke={C_AXIS} strokeWidth={1} />
        {hours.map((hr) => <line key={hr} x1={x(hr * 60)} x2={x(hr * 60)} y1={y(0)} y2={y(0) + (hr % 6 === 0 ? 5 : 3)} stroke={C_AXIS} strokeWidth={1} />)}
        {/* where the mealtime shape peaks and where it ends */}
        <line x1={x(RAPID_PEAK_MIN)} x2={x(RAPID_PEAK_MIN)} y1={y(RAPID_PEAK_HEIGHT)} y2={y(0)} stroke={C_MARK} strokeWidth={1} strokeDasharray="2 3" opacity={0.7} />
        <path d={path('long')} fill="none" stroke={C_MARK} strokeWidth={2} strokeDasharray="5 3" />
        <path d={path('rapid')} fill="none" stroke={C_MARK} strokeWidth={2} />
        <circle cx={x(RAPID_PEAK_MIN)} cy={y(RAPID_PEAK_HEIGHT)} r={2.6} fill={C_MARK} />
        <circle cx={x(RAPID_DURATION_MIN)} cy={y(0)} r={2.6} fill={C_MARK} />
        <text x={x(RAPID_PEAK_MIN) + 8} y={y(RAPID_PEAK_HEIGHT) + 4} fontSize={9.5} fill={C_MARK}>mealtime (rapid)</text>
        <text x={x(700)} y={y(1) - 5} fontSize={9.5} fill={C_MARK}>background (long-acting)</text>
        <text x={left} y={y(0) + 15} fontSize={9} fill={C_AXIS}>placed</text>
        {[6, 12, 18].map((hr) => <text key={hr} x={x(hr * 60)} y={y(0) + 15} fontSize={9} fill={C_AXIS} textAnchor="middle">+{hr} h</text>)}
        <text x={w - right} y={y(0) + 15} fontSize={9} fill={C_AXIS} textAnchor="end">+24 h</text>
        <text x={w - right} y={hgt - 2} fontSize={9} fill={C_AXIS} textAnchor="end">time after placing; height in multiples of the fasting level</text>
      </svg>
      <figcaption className="text-[11px] leading-snug text-slate-400">
        Mealtime shape: starts within minutes, peaks about {hoursWord(RAPID_PEAK_MIN)} after it is placed (first dot) and is gone by about {hoursWord(RAPID_DURATION_MIN)} (second dot). Background shape: builds over {hoursWord(LONG_RAMP_MIN)}, then stays flat for a day.
        {' '}Shapes only. They have one fixed size and no units, so nothing here can be read as a dose.
      </figcaption>
    </figure>
  );
}

function EventRow({ event, onChange, onRemove }: { event: ScheduleEvent; onChange: (e: ScheduleEvent) => void; onRemove: () => void }) {
  const timeId = useId(), optId = useId();
  const title = event.kind === 'meal' ? 'Food' : event.kind === 'exercise' ? 'Exercise' : event.kind === 'stress' ? 'Stress' : SHAPE_LABEL[event.shape];
  const select = 'rounded-md border border-slate-600 bg-slate-900 px-2 py-1 text-sm text-slate-100 min-h-[2rem] touch:min-h-[2.75rem]';
  return (
    <li className="rounded-lg border border-slate-700 bg-slate-950/40 p-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm text-slate-100"><span className="mr-1.5 inline-block w-5 rounded bg-slate-700 text-center text-xs font-semibold text-slate-100" aria-hidden>{eventLetter(event)}</span>{title}</span>
        <div className="flex flex-wrap items-center gap-2">
          {event.kind === 'meal' && (
            <>
              <label htmlFor={optId} className="text-xs text-slate-400">Size</label>
              <select id={optId} className={select} value={event.size} onChange={(e) => onChange({ ...event, size: e.target.value as MealSize })}>
                {(['snack', 'meal', 'large'] as MealSize[]).map((s) => <option key={s} value={s}>{MEAL_LABEL[s]}</option>)}
              </select>
            </>
          )}
          {(event.kind === 'exercise' || event.kind === 'stress') && (
            <>
              <label htmlFor={optId} className="text-xs text-slate-400">Lasts</label>
              <select id={optId} className={select} value={event.duration} onChange={(e) => onChange({ ...event, duration: Number(e.target.value) })}>
                {(event.kind === 'exercise' ? EXERCISE_DURATIONS : STRESS_DURATIONS).map((d) => <option key={d} value={d}>{duration(d)}</option>)}
              </select>
            </>
          )}
          <Button variant="outline" onClick={onRemove} aria-label={`Remove ${eventName(event)} at ${formatTime(event.at)}`}>Remove</Button>
        </div>
      </div>
      <div className="mt-1 flex items-center gap-2">
        <label htmlFor={timeId} className="shrink-0 text-xs text-slate-400">Time</label>
        <input
          id={timeId} type="range" min={0} max={MINUTES_PER_DAY - TIME_GRID_MIN} step={TIME_GRID_MIN} value={event.at} aria-valuetext={formatTime(event.at)}
          onChange={(e) => onChange({ ...event, at: Number(e.target.value) })} className="h-6 w-full touch:h-10 accent-sky-500"
        />
        <span className="w-11 shrink-0 text-right text-sm tabular-nums text-white">{formatTime(event.at)}</span>
      </div>
    </li>
  );
}

const TONE_CLASS: Record<Annotation['tone'], string> = {
  info: 'border-slate-700 bg-slate-900/60',
  low: 'border-sky-500/60 bg-sky-500/10',
  high: 'border-amber-500/60 bg-amber-500/10',
};
const TONE_TAG: Record<Annotation['tone'], string> = { info: '', low: 'Low', high: 'High' };

export default function GlucoseInsulinLab() {
  const graph = useGraph();
  const [presetId, setPresetId] = useState<string | null>(PRESETS[0].id);
  const [physiology, setPhysiology] = useState<Physiology>(PRESETS[0].physiology);
  const [events, setEvents] = useState<ScheduleEvent[]>(PRESETS[0].schedule);
  const [cursor, setCursor] = useState(8 * 60);
  const nextId = useRef(1);

  const result = useMemo(() => simulateDay(physiology, events), [physiology, events]);
  const { summary, annotations, samples } = result;
  const preset = presetId ? PRESETS.filter((p) => p.id === presetId)[0] : undefined;
  const sorted = useMemo(() => events.slice().sort((a, b) => a.at - b.at), [events]);
  const full = events.length >= MAX_EVENTS;
  const ignored = events.length - normalizeSchedule(events).length;

  const edit = (next: ScheduleEvent[]) => { setEvents(next); setPresetId(null); };
  const add = (make: (id: string) => ScheduleEvent) => { if (!full) edit(events.concat([make(`u${nextId.current++}`)])); };
  const hourly = samples.filter((s) => s.t % 60 === 0 && s.t < MINUTES_PER_DAY);

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-6xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Glucose–insulin lab</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Schedule food, exercise and stress for a modeled adult, change how the pancreas and tissues behave, and watch glucose, insulin and glucagon over a day. Background: [[phys.glucose-homeostasis]], [[phys.insulin-action]] and [[phys.counterregulatory-hormones]]." graph={graph} />
          </p>
        </header>
        <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs text-amber-100">
          <strong>Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.</strong>{' '}
          The curves show direction and timing only. The insulin shapes have no units: this tool cannot work out or check an insulin dose.
        </p>

        <section className="mt-3" aria-label="Scenarios">
          <h2 className="text-sm font-semibold text-white">Start from a scenario</h2>
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Scenario">
            {PRESETS.map((p) => (
              <Button key={p.id} variant="outline" active={p.id === presetId} aria-pressed={p.id === presetId} onClick={() => { setPresetId(p.id); setPhysiology(p.physiology); setEvents(p.schedule); }}>{p.title}</Button>
            ))}
          </div>
          <p className="mt-1.5 min-h-[2.5em] text-sm text-slate-300" aria-live="polite">
            {preset ? <><span className="text-slate-100">Look for: </span>{preset.lookFor}</> : 'Your own schedule. Change one thing at a time and predict the curve before you look.'}
          </p>
        </section>

        <div className="mt-2 grid gap-3 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0 space-y-3">
            <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Charts">
              <Charts result={result} events={events} cursor={cursor} onCursor={setCursor} />
              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                Markers: <strong className="text-slate-300">M</strong> food · <strong className="text-slate-300">X</strong> exercise · <strong className="text-slate-300">S</strong> stress · <strong className="text-slate-300">R</strong> mealtime (rapid) shape · <strong className="text-slate-300">B</strong> background shape.
                Dashed line {LOW_ALERT} mg/dL, dotted line {LOW_SIGNIFICANT} mg/dL. The band is a teaching band, not a target for any patient. The day repeats, so the right edge joins the left.
              </p>
              <Readout result={result} cursor={cursor} onCursor={setCursor} />
            </section>

            <section className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Summary of the day">
              <Tile label="Lowest" value={`${summary.min} mg/dL`} note={`${toMmol(summary.min)} mmol/L at ${formatTime(summary.minAt)}`} />
              <Tile label="Highest" value={`${summary.max} mg/dL`} note={`${toMmol(summary.max)} mmol/L at ${formatTime(summary.maxAt)}`} />
              <Tile label={`Time below ${LOW_ALERT}`} value={duration(summary.minutesBelowAlert)} note={summary.minutesBelowSignificant ? `${duration(summary.minutesBelowSignificant)} below ${LOW_SIGNIFICANT}` : `none below ${LOW_SIGNIFICANT}`} />
              <Tile label={`Time above ${HIGH_AFTER_MEAL}`} value={duration(summary.minutesAboveHigh)} note={`06:00 value ${summary.early} mg/dL`} />
            </section>

            <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="What is happening">
              <h2 className="text-sm font-semibold text-white">What is happening, and why</h2>
              <ol className="mt-2 space-y-2" aria-live="polite">
                {annotations.map((a, i) => (
                  <li key={`${a.title}-${i}`} className={`rounded-lg border p-2 ${TONE_CLASS[a.tone]}`}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <h3 className="text-sm font-medium text-white">{TONE_TAG[a.tone] && <span className="mr-1.5 rounded bg-slate-700 px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-100">{TONE_TAG[a.tone]}</span>}{a.title}</h3>
                      {a.at > 0 && <Button variant="quiet" onClick={() => setCursor(a.at)} aria-label={`Show ${formatTime(a.at)} on the chart`}>Show on chart</Button>}
                    </div>
                    <p className="text-sm leading-relaxed text-slate-300"><LinkedText text={a.text} graph={graph} /></p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <div className="min-w-0 space-y-3">
            <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Physiology">
              <h2 className="text-sm font-semibold text-white">Physiology</h2>
              <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Physiology of the model">
                {PHYSIOLOGIES.map((p) => (
                  <Button key={p.id} variant="outline" active={p.id === physiology} aria-pressed={p.id === physiology} onClick={() => { setPhysiology(p.id); setPresetId(null); }}>{p.title}</Button>
                ))}
              </div>
              {PHYSIOLOGIES.filter((p) => p.id === physiology).map((p) => (
                <p key={p.id} className="mt-1.5 text-sm text-slate-300" aria-live="polite">{p.description} <span className="text-slate-400">({p.picture})</span></p>
              ))}
            </section>

            <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Schedule">
              <h2 className="text-sm font-semibold text-white">The day&apos;s schedule <span className="font-normal text-slate-400">({events.length} of {MAX_EVENTS})</span></h2>
              <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Add to the schedule">
                <Button variant="outline" disabled={full} onClick={() => add((id) => ({ id, kind: 'meal', at: 12 * 60, size: 'meal' }))}>+ Food</Button>
                <Button variant="outline" disabled={full} onClick={() => add((id) => ({ id, kind: 'exercise', at: 16 * 60, duration: 60 }))}>+ Exercise</Button>
                <Button variant="outline" disabled={full} onClick={() => add((id) => ({ id, kind: 'stress', at: 10 * 60, duration: 120 }))}>+ Stress</Button>
                <Button variant="outline" disabled={!events.some((e) => e.kind === 'meal')} onClick={() => edit(events.filter((e) => e.kind !== 'meal'))}>Fast (remove all food)</Button>
                <Button variant="outline" disabled={!events.length} onClick={() => edit([])}>Clear all</Button>
              </div>
              <h3 className="mt-3 text-sm font-medium text-white">Teaching insulin shapes</h3>
              <p className="text-xs leading-snug text-slate-400">
                <LinkedText text="Optional. They stand in for injected [[drug.insulin]]: unlike a pancreas, a placed shape cannot sense glucose or be taken back." graph={graph} />
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Add a teaching insulin shape">
                <Button variant="outline" disabled={full} onClick={() => add((id) => ({ id, kind: 'insulin', at: 12 * 60, shape: 'rapid' }))}>+ Mealtime shape</Button>
                <Button variant="outline" disabled={full} onClick={() => add((id) => ({ id, kind: 'insulin', at: 22 * 60, shape: 'long' }))}>+ Background shape</Button>
              </div>
              <ShapeKey />
              {full && <p className="mt-2 text-xs text-amber-200" role="status">The schedule is full. Remove something to add more.</p>}
              {ignored > 0 && <p className="mt-2 text-xs text-amber-200" role="status">Two events of the same kind at the same time count once (shapes have one fixed size).</p>}
              {sorted.length === 0
                ? <p className="mt-3 text-sm text-slate-300">Nothing scheduled: a 24-hour fast.</p>
                : (
                  <ul className="mt-3 space-y-2" aria-label="Scheduled events, in time order">
                    {sorted.map((e) => (
                      <EventRow key={e.id} event={e} onChange={(n) => edit(events.map((o) => (o.id === e.id ? n : o)))} onRemove={() => edit(events.filter((o) => o.id !== e.id))} />
                    ))}
                  </ul>
                )}
            </section>
          </div>
        </div>

        <details className="mt-3 rounded-xl border border-slate-700 bg-slate-900/60 p-3">
          <summary className="cursor-pointer text-sm font-semibold text-white">Values as a table (hourly)</summary>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[20rem] text-left text-xs tabular-nums text-slate-300">
              <caption className="sr-only">Modeled glucose, insulin and glucagon at each hour</caption>
              <thead className="text-slate-400">
                <tr><th scope="col" className="py-1 pr-2 font-medium">Time</th><th scope="col" className="py-1 pr-2 font-medium">Glucose mg/dL</th><th scope="col" className="py-1 pr-2 font-medium">mmol/L</th><th scope="col" className="py-1 pr-2 font-medium">Insulin ×</th><th scope="col" className="py-1 font-medium">Glucagon ×</th></tr>
              </thead>
              <tbody>
                {hourly.map((s) => (
                  <tr key={s.t} className="border-t border-slate-800">
                    <th scope="row" className="py-1 pr-2 font-normal text-slate-200">{formatTime(s.t)}</th>
                    <td className="py-1 pr-2">{Math.round(s.glucose)}</td><td className="py-1 pr-2">{toMmol(s.glucose)}</td><td className="py-1 pr-2">{round1(s.insulin)}</td><td className="py-1">{round1(s.glucagon)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        <details className="mt-3 rounded-xl border border-slate-700 bg-slate-900/60 p-3">
          <summary className="cursor-pointer text-sm font-semibold text-white">What this model leaves out</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-300">
            {MODEL_LIMITS.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <p className="mt-2 text-sm text-slate-300">
            <LinkedText text="Real glucose is measured, not modeled: see [[proc.capillary-glucose-testing]] and [[dev.continuous-glucose-monitor]]. For treating a low level see [[proc.hypoglycemia-treatment]]." graph={graph} />
          </p>
        </details>
      </div>
    </div>
  );
}

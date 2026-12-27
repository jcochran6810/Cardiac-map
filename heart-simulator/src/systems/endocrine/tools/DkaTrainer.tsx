'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  ACTION_OPTIONS, DEFAULT_CHOICES, DKA_BANNER, DKA_CONSTANTS as C, DKA_MODEL_LIMITS, DKA_ROLE_NOTE, DKA_SCENARIOS, DKA_SEE_ALSO, DKA_SEQUENCE, DKA_SOURCES,
  FLAG_TEXT, FLUID_OPTIONS, HHS_COMPARISON, HHS_NOTE, MENTAL_LABEL, MONITORING_OPTIONS, SCENARIO_BY_ID, STATUS_LABEL, TOGGLE_OPTIONS,
  applyAction, lastMeasured, scoreRun, soundRun, startRun, stepRun,
  type DkaChoices, type DkaFlag, type DkaRun, type DkaScenarioId, type DkaStepRecord,
} from '../lib/dka';

const STORAGE_KEY = 'cardiosim.endocrine.dka';
type Best = Partial<Record<DkaScenarioId, number>>;

function readBest(): Best {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    const out: Best = {};
    if (parsed && typeof parsed === 'object' && parsed.best && typeof parsed.best === 'object') {
      DKA_SCENARIOS.forEach((s) => {
        const v = parsed.best[s.id];
        if (typeof v === 'number' && v >= 0 && v <= 100) out[s.id] = v;
      });
    }
    return out;
  } catch { return {}; }
}
function writeBest(best: Best) {
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ best })); } catch { /* storage unavailable */ }
}

const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';
// one hue for every trend line (each small chart shows one measure, named in its heading); values stay in text colours
const C_LINE = '#38bdf8';
const C_BAND = '#334155';
const C_SURFACE = '#0f172a';

const fluidWord = (c: DkaChoices) => (c.fluids === 'none' ? 'no fluids' : c.fluids === 'resuscitation' ? 'fast fluids' : 'steady fluids');
function choiceWords(c: DkaChoices | null): string {
  if (!c) return 'Presentation';
  const parts = [fluidWord(c)];
  if (c.insulin) parts.push('insulin');
  if (c.potassium) parts.push('potassium');
  if (c.glucose) parts.push('glucose');
  if (c.monitoring === 'sparse') parts.push('sparse checks');
  return parts.join(', ');
}

function Tile({ label, value, unit, note, tone }: { label: React.ReactNode; value: string; unit?: string; note?: string; tone?: 'warn' }) {
  return (
    <div className={`rounded-lg border p-2 ${tone === 'warn' ? 'border-amber-500/60 bg-amber-500/10' : 'border-slate-700 bg-slate-950/50'}`}>
      <dt className="text-[11px] uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="mt-0.5">
        <span className="text-lg font-semibold tabular-nums text-white">{value}</span>
        {unit && <span className="ml-1 text-xs text-slate-400">{unit}</span>}
        {note && <span className="block text-[11px] leading-snug text-slate-400">{note}</span>}
      </dd>
    </div>
  );
}

interface Series {
  title: string; unit: string; min: number; max: number;
  /** values labelled on the vertical axis, and how many decimals the labels take */
  ticks: number[]; tickDigits: number;
  band: [number, number]; bandLabel: string;
  /** thresholds drawn as dashed lines (the model's constants) */
  lines: number[];
  points: { hour: number; value: number }[]; digits: number; hidden?: string;
}

const HOUR_TICKS = Array.from({ length: C.maxHours / 2 + 1 }, (_, i) => i * 2);
const HOUR_LABELS = [0, 4, 8, 12];

/** One measure over time, with real axes: value up, hours across, the model's thresholds dashed and its target band shaded. The table below carries every number. */
function Trend({ s }: { s: Series }) {
  const W = 150, H = 90, L = 27, R = 6, T = 7, B = 17;
  const x = (h: number) => L + (h / C.maxHours) * (W - L - R);
  const y = (v: number) => H - B - ((Math.min(s.max, Math.max(s.min, v)) - s.min) / (s.max - s.min)) * (H - T - B);
  const first = s.points[0];
  const last = s.points[s.points.length - 1];
  const unit = s.unit ? ` ${s.unit}` : '';
  const summary = s.hidden || !first || !last
    ? `${s.title}: ${s.hidden || 'no values yet'}.`
    : `${s.title}: ${first.value.toFixed(s.digits)}${unit} at presentation, ${last.value.toFixed(s.digits)}${unit} at hour ${last.hour}. Shaded band: ${s.bandLabel}. Vertical axis ${s.min.toFixed(s.tickDigits)} to ${s.max.toFixed(s.tickDigits)}${unit}; horizontal axis hour 0 to ${C.maxHours}.`;
  const axisText = { fontSize: 9, fill: '#94a3b8' } as const;
  // label the ticks from the top down, leaving out a label that would touch the one above it (its tick mark stays)
  const labelled: number[] = [];
  s.ticks.slice().sort((a, b) => b - a).forEach((v) => {
    if (!labelled.length || y(v) - y(labelled[labelled.length - 1]) >= 9.5) labelled.push(v);
  });
  return (
    <figure className="min-w-0 rounded-lg border border-slate-700 bg-slate-950/50 p-2">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="text-xs text-slate-300">{s.title}</span>
        <span className="text-sm font-semibold tabular-nums text-white">{s.hidden || !last ? '—' : last.value.toFixed(s.digits)}{s.unit && <span className="ml-1 text-[10px] font-normal text-slate-400">{s.unit}</span>}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 h-auto w-full" role="img" aria-label={summary}>
        <rect x={L} y={y(s.band[1])} width={W - L - R} height={Math.max(1, y(s.band[0]) - y(s.band[1]))} fill={C_BAND} />
        {s.lines.filter((v) => v > s.min && v < s.max).map((v) => (
          <g key={v}>
            <line x1={L} y1={y(v)} x2={W - R} y2={y(v)} stroke="#94a3b8" strokeWidth={0.8} strokeDasharray="3 3" />
            {s.ticks.indexOf(v) < 0 && <text x={W - R - 1} y={y(v) - 2} textAnchor="end" {...axisText}>{v}</text>}
          </g>
        ))}
        {/* axes */}
        <path d={`M${L} ${T}V${H - B}H${W - R}`} fill="none" stroke="#64748b" strokeWidth={1} />
        {s.ticks.map((v) => (
          <g key={v}>
            <path d={`M${L - 3} ${y(v)}H${L}`} stroke="#64748b" strokeWidth={1} />
            {labelled.indexOf(v) >= 0 && <text x={L - 5} y={y(v) + 3} textAnchor="end" {...axisText}>{v.toFixed(s.tickDigits)}</text>}
          </g>
        ))}
        {HOUR_TICKS.map((h) => <path key={h} d={`M${x(h)} ${H - B}v${h % 4 === 0 ? 4 : 2}`} stroke="#64748b" strokeWidth={1} />)}
        {HOUR_LABELS.map((h) => <text key={h} x={x(h)} y={H - 3} textAnchor="middle" {...axisText}>{h}{h === 12 ? ' h' : ''}</text>)}
        {!s.hidden && s.points.length > 1 && (
          <polyline fill="none" stroke={C_LINE} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" points={s.points.map((p) => `${x(p.hour).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')} />
        )}
        {!s.hidden && s.points.map((p) => (
          <g key={p.hour}>
            <circle cx={x(p.hour)} cy={y(p.value)} r={p === last ? 3.5 : 1.7} fill={C_LINE} stroke={p === last ? C_SURFACE : 'none'} strokeWidth={p === last ? 1.5 : 0} />
            <circle cx={x(p.hour)} cy={y(p.value)} r={6} fill="transparent">
              <title>{`Hour ${p.hour}: ${p.value.toFixed(s.digits)}${unit}`}</title>
            </circle>
          </g>
        ))}
      </svg>
      <p className="text-[10px] leading-snug text-slate-500">{s.hidden ? s.hidden : `Band: ${s.bandLabel}`}</p>
    </figure>
  );
}

function FlagList({ flags, graph }: { flags: DkaFlag[]; graph: ReturnType<typeof useGraph> }) {
  return (
    <ul className="space-y-2">
      {flags.map((f) => (
        <li key={`${f.id}-${f.hour}`} className={`rounded-lg border p-2 text-sm ${f.severity === 'danger' ? 'border-red-400/70 bg-red-500/10' : 'border-amber-500/60 bg-amber-500/10'}`}>
          <div className="font-semibold text-white">
            <span aria-hidden>{f.severity === 'danger' ? '⛔ ' : '⚠ '}</span>
            {f.severity === 'danger' ? 'Dangerous: ' : 'Caution: '}{FLAG_TEXT[f.id].title}
          </div>
          <p className="mt-0.5 leading-relaxed text-slate-200"><LinkedText text={FLAG_TEXT[f.id].text} graph={graph} /></p>
        </li>
      ))}
    </ul>
  );
}

function RadioGroup<T extends string>({ legend, options, value, onChange, disabled }: {
  legend: string; options: { value: T; label: string; hint: string }[]; value: T; onChange: (v: T) => void; disabled: boolean;
}) {
  const name = useId();
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="text-sm font-semibold text-white">{legend}</legend>
      <div className="mt-1 space-y-1">
        {options.map((o) => (
          <label key={o.value} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 touch:min-h-[44px] ${value === o.value ? 'border-sky-400 bg-sky-500/10' : 'border-slate-700 bg-slate-950/40'}`}>
            <input type="radio" name={name} className="mt-1 h-4 w-4 shrink-0 accent-sky-500" checked={value === o.value} onChange={() => onChange(o.value)} />
            <span className="min-w-0"><span className="block text-sm text-slate-100">{o.label}</span><span className="block text-xs text-slate-400">{o.hint}</span></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function History({ records, potassiumKnown }: { records: DkaStepRecord[]; potassiumKnown: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] text-left text-xs tabular-nums">
        <caption className="sr-only">Every hour so far: what was running and the values at the end of the hour</caption>
        <thead className="text-slate-400">
          <tr>
            {['Hour', 'Running during the hour', 'Glucose', 'Ketones', 'K', 'pH', 'HCO3', 'Gap', 'Osm', 'Flags'].map((h) => <th key={h} scope="col" className="px-1.5 py-1 font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody className="text-slate-200">
          {records.map((r) => {
            const lab = (v: string) => (r.labsMeasured ? v : 'not rechecked');
            return (
              <tr key={r.hour} className="border-t border-slate-700">
                <th scope="row" className="px-1.5 py-1 font-medium text-white">{r.hour}</th>
                <td className="px-1.5 py-1">{choiceWords(r.choices)}</td>
                <td className="px-1.5 py-1">{r.state.glucose}</td>
                <td className="px-1.5 py-1">{r.state.ketones.toFixed(1)}</td>
                <td className="px-1.5 py-1">{potassiumKnown ? lab(r.state.potassium.toFixed(1)) : 'not looked at'}</td>
                <td className="px-1.5 py-1">{lab(r.values.ph.toFixed(2))}</td>
                <td className="px-1.5 py-1">{lab(r.values.hco3.toFixed(1))}</td>
                <td className="px-1.5 py-1">{lab(r.values.anionGap.toFixed(0))}</td>
                <td className="px-1.5 py-1">{lab(r.values.osmolality.toFixed(0))}</td>
                <td className="px-1.5 py-1">{r.flags.length ? r.flags.map((f) => FLAG_TEXT[f.id].title).join('; ') : 'none'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function DkaTrainer() {
  const graph = useGraph();
  const [scenarioId, setScenarioId] = useState<DkaScenarioId>('classic');
  const [run, setRun] = useState<DkaRun>(() => startRun('classic'));
  const [choices, setChoices] = useState<DkaChoices>({ ...DEFAULT_CHOICES });
  const [best, setBest] = useState<Best>({});
  const [showSound, setShowSound] = useState(false);
  const statusRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { setBest(readBest()); }, []);

  const scenario = SCENARIO_BY_ID[scenarioId];
  const current = run.records[run.records.length - 1];
  const measured = lastMeasured(run);
  const stale = measured.hour !== current.hour;
  const running = run.status === 'running';
  const score = useMemo(() => scoreRun(run), [run]);
  const sound = useMemo(() => (showSound ? soundRun(scenarioId) : null), [showSound, scenarioId]);

  const restart = (id: DkaScenarioId) => {
    setScenarioId(id);
    setRun(startRun(id));
    setChoices({ ...DEFAULT_CHOICES });
    setShowSound(false);
  };

  const advance = () => {
    const next = stepRun(run, choices);
    setRun(next);
    if (next.status !== 'running') {
      const sc = scoreRun(next).score;
      const prev = best[scenarioId];
      if (prev === undefined || sc > prev) {
        const updated = { ...best, [scenarioId]: sc };
        setBest(updated);
        writeBest(updated);
      }
      // move keyboard and screen-reader users to the result
      window.setTimeout(() => { if (statusRef.current) statusRef.current.focus(); }, 0);
    }
  };

  const labNote = stale ? `from hour ${measured.hour}: not rechecked since` : undefined;
  const v = current.values;
  const mv = measured.values;
  const kText = run.potassiumKnown ? measured.state.potassium.toFixed(1) : '?';
  const kLow = run.potassiumKnown && measured.state.potassium < C.potassiumInsulinFloor;

  const labRecords = run.records.filter((r) => r.labsMeasured);
  // axes stretch if a run leaves the usual range, so a line is never flattened against the edge of its chart
  const glucoseTop = Math.max(600, Math.ceil(Math.max(...run.records.map((r) => r.state.glucose)) / 100) * 100);
  const potassiumValues = labRecords.map((r) => r.state.potassium);
  const potassiumLow = Math.min(2, Math.floor(Math.min(...potassiumValues) * 2) / 2);
  const potassiumTop = Math.max(6.5, Math.ceil(Math.max(...potassiumValues) * 2) / 2);
  const series: Series[] = [
    { title: 'Glucose (bedside)', unit: 'mg/dL', min: 0, max: glucoseTop, ticks: [0, C.glucoseHold, C.glucoseAddThreshold, glucoseTop], tickDigits: 0, band: [C.glucoseHold, C.glucoseAddThreshold], lines: [C.glucoseHold, C.glucoseAddThreshold], bandLabel: `${C.glucoseHold} to ${C.glucoseAddThreshold}, where glucose is held while insulin continues`, digits: 0, points: run.records.map((r) => ({ hour: r.hour, value: r.state.glucose })) },
    { title: 'Ketones (bedside)', unit: 'mmol/L', min: 0, max: C.ketoneMax, ticks: [0, 3, 6, 9], tickDigits: 0, band: [0, C.resolvedKetones], lines: [C.resolvedKetones], bandLabel: `below ${C.resolvedKetones}, cleared`, digits: 1, points: run.records.map((r) => ({ hour: r.hour, value: r.state.ketones })) },
    { title: 'Potassium', unit: 'mEq/L', min: potassiumLow, max: potassiumTop, ticks: [potassiumLow, C.potassiumInsulinFloor, C.potassiumReplaceCeiling, potassiumTop], tickDigits: 1, band: [C.potassiumInsulinFloor, C.potassiumReplaceCeiling], lines: [C.potassiumInsulinFloor, C.potassiumReplaceCeiling], bandLabel: `${C.potassiumInsulinFloor} to ${C.potassiumReplaceCeiling.toFixed(1)}`, digits: 1, hidden: run.potassiumKnown ? undefined : 'not looked at yet', points: labRecords.map((r) => ({ hour: r.hour, value: r.state.potassium })) },
    { title: 'pH (blood gas)', unit: '', min: 6.9, max: 7.5, ticks: [7.0, 7.1, 7.2, 7.3, 7.4, 7.5], tickDigits: 1, band: [C.resolvedPh, 7.45], lines: [C.resolvedPh], bandLabel: `${C.resolvedPh.toFixed(1)} and above`, digits: 2, points: labRecords.map((r) => ({ hour: r.hour, value: r.values.ph })) },
    { title: 'Bicarbonate', unit: 'mEq/L', min: 0, max: 28, ticks: [0, 6, 12, C.resolvedHco3, C.normalHco3], tickDigits: 0, band: [C.resolvedHco3, C.normalHco3 + 2], lines: [C.resolvedHco3], bandLabel: `${C.resolvedHco3} and above`, digits: 1, points: labRecords.map((r) => ({ hour: r.hour, value: r.values.hco3 })) },
    { title: 'Anion gap', unit: 'mEq/L', min: 0, max: 36, ticks: [0, C.gapBaseline, 24, 36], tickDigits: 0, band: [0, C.gapBaseline], lines: [C.gapBaseline], bandLabel: `${C.gapBaseline} or below: the gap has closed`, digits: 0, points: labRecords.map((r) => ({ hour: r.hour, value: r.values.anionGap })) },
  ];

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Diabetic ketoacidosis trainer</h1>
          <p role="note" className="mt-2 rounded-lg border border-amber-500/60 bg-amber-500/10 p-2 text-sm font-medium text-amber-100">{DKA_BANNER}</p>
          <p className="mt-2 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Take an invented adult through [[cond.diabetic-ketoacidosis]] one hour at a time. Choose what runs for the next hour, advance, and watch glucose, ketones, potassium and the acid–base picture respond. The tool flags the classic errors as you make them." graph={graph} />
          </p>
          <p className="mt-1 max-w-3xl text-xs text-slate-400">{DKA_ROLE_NOTE}</p>
        </header>

        <section className="mt-4" aria-label="Choose a patient">
          <h2 className="text-sm font-semibold text-white">Choose a patient</h2>
          <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {DKA_SCENARIOS.map((s) => {
              const on = s.id === scenarioId;
              return (
                <button
                  key={s.id} type="button" aria-pressed={on} onClick={() => restart(s.id)}
                  className={`rounded-xl border p-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 touch:min-h-[44px] ${on ? 'border-sky-400 bg-sky-500/10' : 'border-slate-600 bg-cardiac-panel hover:border-slate-400'}`}
                >
                  <span className="block text-sm font-semibold text-white">{s.title}</span>
                  <span className="block text-xs text-slate-400">{s.short}</span>
                  <span className="mt-1 block text-[11px] text-slate-400">{best[s.id] !== undefined ? `Best practice score: ${best[s.id]}` : 'Not finished yet'}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className={`mt-4 ${PANEL}`} aria-label="The patient">
          <h2 className="text-sm font-semibold text-white">{scenario.title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-300"><LinkedText text={scenario.vignette} graph={graph} /></p>
          {run.triggerFound && (
            <p className="mt-2 rounded-lg border border-slate-700 bg-slate-950/50 p-2 text-sm leading-relaxed text-slate-300">
              <span className="font-semibold text-white">Trigger found: </span><LinkedText text={scenario.trigger} graph={graph} />
            </p>
          )}
        </section>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="min-w-0 space-y-4">
            <section className={PANEL} aria-label="Current values">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 ref={statusRef} tabIndex={-1} className="text-sm font-semibold text-white focus:outline-none">
                  Hour {current.hour}: {current.hour === 0 ? 'presentation' : STATUS_LABEL[run.status].toLowerCase()}
                </h2>
                <span className="text-xs text-slate-400">Practice score so far: <span className="font-semibold tabular-nums text-white">{score.score}</span></span>
              </div>
              <p className="sr-only" aria-live="polite">
                Hour {current.hour}. Glucose {current.state.glucose} milligrams per decilitre. Ketones {current.state.ketones.toFixed(1)} millimoles per litre.
                {run.potassiumKnown ? ` Potassium ${measured.state.potassium.toFixed(1)}${stale ? `, last measured at hour ${measured.hour}` : ''}.` : ' Potassium not looked at.'}
                {` pH ${mv.ph.toFixed(2)}. ${current.flags.length} new ${current.flags.length === 1 ? 'flag' : 'flags'}.`}
              </p>

              <h3 className="mt-3 text-xs uppercase tracking-wider text-slate-400">At the bedside</h3>
              <dl className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
                <Tile label="Heart rate" value={String(v.heartRate)} unit="/min" />
                <Tile label="Systolic pressure" value={String(v.systolic)} unit="mmHg" />
                <Tile label="Breathing rate" value={String(v.respiratoryRate)} unit="/min" note={v.respiratoryRate >= 22 ? 'deep and fast' : undefined} />
                <Tile label="Mental state" value={MENTAL_LABEL[v.mental]} />
                <Tile label="Glucose" value={String(current.state.glucose)} unit="mg/dL" tone={current.state.glucose < C.hypoglycemia ? 'warn' : undefined} />
                <Tile label="Ketones" value={current.state.ketones.toFixed(1)} unit="mmol/L" />
              </dl>

              <h3 className="mt-3 text-xs uppercase tracking-wider text-slate-400">Laboratory and blood gas{stale ? ` (last measured at hour ${measured.hour})` : ''}</h3>
              <dl className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                <Tile label="Potassium" value={kText} unit={run.potassiumKnown ? 'mEq/L' : undefined} tone={kLow || !run.potassiumKnown ? 'warn' : undefined} note={run.potassiumKnown ? labNote : 'Result available but not looked at'} />
                <Tile label="pH" value={mv.ph.toFixed(2)} note={labNote} />
                <Tile label="Bicarbonate" value={mv.hco3.toFixed(1)} unit="mEq/L" note={labNote} />
                <Tile label="Anion gap" value={mv.anionGap.toFixed(0)} unit="mEq/L" note={labNote} />
                <Tile label="Carbon dioxide (PaCO2)" value={mv.paco2.toFixed(0)} unit="mmHg" note={labNote} />
                <Tile label="Sodium" value={mv.sodium.toFixed(0)} unit="mEq/L" note={labNote} />
                <Tile label="Chloride" value={mv.chloride.toFixed(0)} unit="mEq/L" note={labNote} />
                <Tile label="Effective osmolality" value={mv.osmolality.toFixed(0)} unit="mOsm/kg" note={labNote} />
              </dl>
              {mv.deltaRatio !== null && mv.deltaRatio < 0.8 && (
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  The bicarbonate is now lower than the anion gap alone explains: chloride from saline is holding it down. This is why the gap and the ketones, not the bicarbonate alone, show that the ketoacids are clearing.
                </p>
              )}
            </section>

            {current.flags.length > 0 && (
              <section className={PANEL} aria-label="Flags from the last hour" role="status">
                <h2 className="mb-2 text-sm font-semibold text-white">Flags from the last hour</h2>
                <FlagList flags={current.flags} graph={graph} />
              </section>
            )}
            {current.hour > 0 && current.flags.length === 0 && running && (
              <p role="status" className="rounded-lg border border-slate-700 bg-slate-900/60 p-2 text-sm text-slate-300">No flags from the last hour.</p>
            )}

            <section className={PANEL} aria-label="Trends">
              <h2 className="text-sm font-semibold text-white">Trends</h2>
              <div className="mt-2 grid grid-cols-2 gap-2 xl:grid-cols-3">
                {series.map((s) => <Trend key={s.title} s={s} />)}
              </div>
              <p className="mt-1 text-[11px] text-slate-500">Each chart runs from presentation to hour {C.maxHours}. Dots are measured values; dashed lines are the thresholds this model uses. The table below has every number.</p>
              <details className="mt-2">
                <summary className="cursor-pointer rounded text-sm text-sky-300 touch:min-h-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400">Table of every hour</summary>
                <div className="mt-2"><History records={run.records} potassiumKnown={run.potassiumKnown} /></div>
              </details>
            </section>
          </div>

          <div className="min-w-0 space-y-4">
            {running ? (
              <section className={`${PANEL} space-y-4`} aria-label="Decisions for the next hour">
                <h2 className="text-sm font-semibold text-white">Before the next hour</h2>
                <div className="space-y-2">
                  {ACTION_OPTIONS.map((a) => {
                    const done = a.id === 'check-potassium' ? run.potassiumKnown : run.triggerFound;
                    return (
                      <div key={a.id}>
                        <Button variant="outline" active={done} disabled={done} className="w-full justify-start text-left touch:min-h-[44px]" onClick={() => setRun(applyAction(run, a.id))}>
                          {done ? '✓ ' : ''}{a.label}
                        </Button>
                        <p className="mt-0.5 text-xs text-slate-400">{done ? 'Done.' : a.hint}</p>
                      </div>
                    );
                  })}
                </div>

                <h2 className="text-sm font-semibold text-white">Running for the next hour</h2>
                <RadioGroup legend="Fluids" options={FLUID_OPTIONS} value={choices.fluids} onChange={(fluids) => setChoices({ ...choices, fluids })} disabled={false} />
                <fieldset className="min-w-0">
                  <legend className="text-sm font-semibold text-white">Insulin, potassium and glucose</legend>
                  <div className="mt-1 space-y-1">
                    {TOGGLE_OPTIONS.map((t) => (
                      <label key={t.key} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 touch:min-h-[44px] ${choices[t.key] ? 'border-sky-400 bg-sky-500/10' : 'border-slate-700 bg-slate-950/40'}`}>
                        <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-sky-500" checked={choices[t.key]} onChange={(e) => setChoices({ ...choices, [t.key]: e.target.checked })} />
                        <span className="min-w-0"><span className="block text-sm text-slate-100">{t.label}</span><span className="block text-xs text-slate-400">{t.hint}</span></span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <RadioGroup legend="Monitoring" options={MONITORING_OPTIONS} value={choices.monitoring} onChange={(monitoring) => setChoices({ ...choices, monitoring })} disabled={false} />
                <div>
                  <button type="button" onClick={advance} className="ui-button ui-button--active w-full justify-center touch:min-h-[44px]">
                    Advance one hour (to hour {current.hour + C.stepHours})
                  </button>
                  <p className="mt-1 text-xs text-slate-400">Your choices stay set until you change them. The run ends when the ketoacidosis resolves, at hour {C.maxHours}, or if a value becomes dangerous.</p>
                </div>
                <Button variant="outline" className="touch:min-h-[44px]" onClick={() => restart(scenarioId)}>Start this patient again</Button>
              </section>
            ) : (
              <section className={`${PANEL} space-y-3`} aria-label="Debrief">
                <h2 className="text-sm font-semibold text-white">Debrief: {STATUS_LABEL[run.status]}</h2>
                <p className="text-sm text-slate-300">{score.verdict}</p>
                <p className="text-sm text-slate-300">
                  Practice score <span className="text-lg font-semibold tabular-nums text-white">{score.score}</span> out of {C.scoreStart}
                  {' '}({score.dangers} dangerous, {score.cautions} caution). It counts the classic errors in this model only; it does not measure competence.
                </p>
                <p className="rounded-lg border border-slate-700 bg-slate-950/50 p-2 text-sm leading-relaxed text-slate-300">
                  <span className="font-semibold text-white">The point of this patient: </span>{scenario.lesson}
                </p>
                {!run.triggerFound && (
                  <p className="text-sm leading-relaxed text-slate-300"><span className="font-semibold text-white">The trigger you did not look for: </span><LinkedText text={scenario.trigger} graph={graph} /></p>
                )}
                {score.errors.length > 0 ? (
                  <div>
                    <h3 className="text-xs uppercase tracking-wider text-slate-400">What was flagged</h3>
                    <ul className="mt-1 space-y-2">
                      {score.errors.map((e) => (
                        <li key={e.id} className={`rounded-lg border p-2 text-sm ${e.severity === 'danger' ? 'border-red-400/70 bg-red-500/10' : 'border-amber-500/60 bg-amber-500/10'}`}>
                          <div className="font-semibold text-white">{e.severity === 'danger' ? 'Dangerous: ' : 'Caution: '}{FLAG_TEXT[e.id].title}</div>
                          <div className="text-xs text-slate-300">At hour {e.hours.join(', ')}</div>
                          <p className="mt-0.5 leading-relaxed text-slate-200"><LinkedText text={FLAG_TEXT[e.id].text} graph={graph} /></p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : <p className="text-sm text-slate-300">Nothing was flagged.</p>}
                {run.status === 'resolved' && (
                  <p className="text-sm leading-relaxed text-slate-300">
                    Next in real care, and not simulated here: once the patient is eating, long-acting insulin is given under the skin before the infusion stops, so that there is no gap in insulin.
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" active className="touch:min-h-[44px]" onClick={() => restart(scenarioId)}>Try this patient again</Button>
                  <Button variant="outline" className="touch:min-h-[44px]" aria-expanded={showSound} onClick={() => setShowSound(!showSound)}>{showSound ? 'Hide' : 'Show'} one sound sequence</Button>
                </div>
                {sound && (
                  <div>
                    <p className="text-xs text-slate-400">One sequence that raises no flags in this model (potassium looked at and the trigger sought before the first hour). It is not a protocol.</p>
                    <ol className="mt-1 space-y-1 text-sm text-slate-300">
                      {sound.records.slice(1).map((r) => (
                        <li key={r.hour} className="rounded border border-slate-700 bg-slate-950/50 px-2 py-1">
                          <span className="font-semibold text-white">Hour {r.hour - 1} to {r.hour}: </span>{choiceWords(r.choices)}
                          <span className="block text-xs tabular-nums text-slate-400">then glucose {r.state.glucose}, ketones {r.state.ketones.toFixed(1)}, potassium {r.state.potassium.toFixed(1)}, pH {r.values.ph.toFixed(2)}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </section>
            )}

            <section className={PANEL} aria-label="The order of care">
              <h2 className="text-sm font-semibold text-white">The order, and why</h2>
              <ol className="mt-2 space-y-2">
                {DKA_SEQUENCE.map((s, i) => (
                  <li key={s.step} className="text-sm">
                    <div className="font-semibold text-slate-100">{i + 1}. {s.step}</div>
                    <p className="leading-relaxed text-slate-300"><LinkedText text={s.text} graph={graph} /></p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>

        <section className={`mt-4 ${PANEL}`} aria-label="Comparison with the hyperosmolar hyperglycemic state">
          <h2 className="text-sm font-semibold text-white">Ketoacidosis compared with the hyperosmolar hyperglycemic state</h2>
          <p className="mt-1 text-xs text-slate-400">The pattern in words. Diagnostic thresholds are on the condition pages.</p>
          <dl className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
            {HHS_COMPARISON.map((r) => (
              <div key={r.feature} className="rounded-lg border border-slate-700 bg-slate-950/50 p-2 text-sm">
                <dt className="font-semibold text-white">{r.feature}</dt>
                <dd className="mt-1 grid grid-cols-1 gap-1 sm:grid-cols-2 sm:gap-3">
                  <span className="text-slate-300"><span className="block text-[11px] uppercase tracking-wider text-slate-400">Ketoacidosis</span>{r.dka}</span>
                  <span className="text-slate-300"><span className="block text-[11px] uppercase tracking-wider text-slate-400">Hyperosmolar state</span>{r.hhs}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-sm text-slate-300"><LinkedText text={HHS_NOTE} graph={graph} /></p>
        </section>

        <section className={`mt-4 ${PANEL}`} aria-label="About the model">
          <h2 className="text-sm font-semibold text-white">What this model leaves out</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-300">
            {DKA_MODEL_LIMITS.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            The thresholds the flags use (for example holding insulin below a potassium of {C.potassiumInsulinFloor}, adding glucose at {C.glucoseAddThreshold} mg/dL, an osmolality fall of more than {C.osmolalityFallLimit} mOsm/kg in an hour) are illustrative teaching values. Protocols state their own, and they differ.
          </p>
          <div className="mt-3"><NodeChips ids={DKA_SEE_ALSO} graph={graph} label="Read more" /></div>
          <h3 className="mt-3 text-xs uppercase tracking-wider text-slate-400">Background reading</h3>
          <ul className="mt-1 space-y-0.5 text-xs text-slate-400">
            {DKA_SOURCES.map((id) => {
              const src = SOURCE_BY_ID[id];
              return src ? <li key={id}>{src.title}{src.year ? ` (${src.year})` : ''}</li> : null;
            })}
          </ul>
          <p className="mt-1 text-[11px] text-slate-500">These are for reading about the topic. The model’s numbers were not taken from them.</p>
        </section>

        <footer className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400">
          Education only. {DKA_BANNER} Real care follows the local protocol.
        </footer>
      </div>
    </div>
  );
}

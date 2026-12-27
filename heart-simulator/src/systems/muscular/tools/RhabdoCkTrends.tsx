'use client';

import { useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips, NodeLink } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  DEFAULT_SCENARIO, HORIZON_HOURS, RELATED_IDS, SCOPE_NOTE, SERIES, SOURCE_IDS, STEP_HOURS, TAKEAWAYS, URINE_COLORS, URINE_COLOR_LABEL,
  bandOf, choiceEffects, ecgRisk, hourLabel, isReference, normalizeScenario, pointAt, referenceScenario, seriesValue, simulate, summarize,
  timelineEvents,
  type BandTone, type CompartmentCourse, type FluidTiming, type InjuryKind, type RhabdoScenario, type SeriesId, type SeriesMeta,
  type TimelineEvent, type TrendPoint, type UrineColor,
} from '../lib/rhabdoCk';

const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';

// this run and the comparison run differ in dash pattern as well as color; both are named in the legend
const C_RUN = '#38bdf8';
const C_REFERENCE = '#cbd5e1';
const C_EVENT = '#fbbf24';
// urine swatches: each is always shown with its name in words
const URINE_HEX: Record<UrineColor, string> = { pale: '#fef9c3', yellow: '#fde047', 'dark-yellow': '#ca8a04', tea: '#92400e', cola: '#451a03' };
const TONE_CLASS: Record<BandTone, string> = { usual: 'text-slate-200', watch: 'text-amber-200', danger: 'text-rose-200' };
const JUMP_HOURS = 6;
const TABLE_STEP_HOURS = 12;

const W = 320, H = 132, LEFT = 6, RIGHT = 6, TOP = 20, BOTTOM = 18;
const xOf = (hour: number) => LEFT + (hour / HORIZON_HOURS) * (W - LEFT - RIGHT);
const yOf = (meta: SeriesMeta, v: number) => {
  const f = (Math.min(meta.max, Math.max(meta.min, v)) - meta.min) / (meta.max - meta.min);
  return TOP + (1 - f) * (H - TOP - BOTTOM);
};
const pathOf = (meta: SeriesMeta, points: TrendPoint[]) =>
  points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.hour).toFixed(1)} ${yOf(meta, seriesValue(p, meta.id)).toFixed(1)}`).join('');
const DAY_TICKS = [0, 24, 48, 72, 96, 120];

/**
 * Where to write "usual range" so that no curve runs through the words: against the right or left end of the band,
 * just above it, inside it (when it is tall enough) or just below it. Falls back to the first place tried.
 */
const LABEL_WIDTH = 52, LABEL_HEIGHT = 8;
function usualLabelPlace(meta: SeriesMeta, curves: TrendPoint[][], usualTop: number, usualBottom: number): { x: number; y: number; anchor: 'start' | 'end' } {
  const baselines: number[] = [Math.min(H - BOTTOM - 2, usualBottom - 3)];
  if (usualBottom - usualTop >= LABEL_HEIGHT + 4) baselines.push((usualTop + usualBottom) / 2 + 3);
  if (usualTop - LABEL_HEIGHT - 3 >= TOP) baselines.push(usualTop - 3);
  if (usualBottom + LABEL_HEIGHT + 2 <= H - BOTTOM - 1) baselines.push(usualBottom + LABEL_HEIGHT + 1);
  const clear = (x0: number, x1: number, y: number) => curves.every((points) => points.every((p) => {
    const px = xOf(p.hour), py = yOf(meta, seriesValue(p, meta.id));
    return px < x0 - 2 || px > x1 + 2 || py < y - LABEL_HEIGHT - 2 || py > y + 3;
  }));
  for (const y of baselines) {
    if (clear(W - RIGHT - 2 - LABEL_WIDTH, W - RIGHT - 2, y)) return { x: W - RIGHT - 2, y, anchor: 'end' };
    if (clear(LEFT + 2, LEFT + 2 + LABEL_WIDTH, y)) return { x: LEFT + 2, y, anchor: 'start' };
  }
  return { x: W - RIGHT - 2, y: baselines[0], anchor: 'end' };
}

function peakOf(points: TrendPoint[], id: SeriesId, sign: 1 | -1): TrendPoint {
  let best = points[0];
  for (let i = 1; i < points.length; i++) if (sign * seriesValue(points[i], id) > sign * seriesValue(best, id)) best = points[i];
  return best;
}

/** One sentence per chart for people who cannot see it */
function chartDescription(meta: SeriesMeta, points: TrendPoint[], hour: number, compared: boolean): string {
  const now = pointAt(points, hour);
  const low = meta.id === 'calcium' || meta.id === 'urineOutput';
  const extreme = peakOf(points, meta.id, low ? -1 : 1);
  const end = points[points.length - 1];
  return `${meta.title} over ${HORIZON_HOURS / 24} days, ${meta.axis}. ${low ? 'Lowest' : 'Highest'} at ${hourLabel(extreme.hour)}: ${bandOf(meta.id, seriesValue(extreme, meta.id)).label}. `
    + `At the selected ${hourLabel(now.hour)}: ${bandOf(meta.id, seriesValue(now, meta.id)).label}. At the end: ${bandOf(meta.id, seriesValue(end, meta.id)).label}.`
    + (compared ? ' A dashed line shows the comparison run with early fluids and no other problem.' : '');
}

function TrendChart({ meta, points, reference, events, hour }: {
  meta: SeriesMeta; points: TrendPoint[]; reference: TrendPoint[] | null; events: TimelineEvent[]; hour: number;
}) {
  const graph = useGraph();
  const now = pointAt(points, hour);
  const value = seriesValue(now, meta.id);
  const band = bandOf(meta.id, value);
  const usualTop = yOf(meta, meta.usual[1]), usualBottom = yOf(meta, meta.usual[0]);
  const label = usualLabelPlace(meta, reference ? [points, reference] : [points], usualTop, usualBottom);
  return (
    <figure className="min-w-0 rounded-lg border border-slate-700 bg-slate-950/50 p-2">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-2">
        <span className="text-sm font-semibold text-white"><NodeLink id={meta.linkId} graph={graph}>{meta.title}</NodeLink></span>
        <span className={`text-sm ${TONE_CLASS[band.tone]}`}>{band.label}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 h-auto w-full" role="img" aria-label={chartDescription(meta, points, hour, reference !== null)}>
        <rect x={LEFT} y={usualTop} width={W - LEFT - RIGHT} height={Math.max(2, usualBottom - usualTop)} fill="#334155" opacity={0.55} />
        <line x1={LEFT} y1={H - BOTTOM} x2={W - RIGHT} y2={H - BOTTOM} stroke="#475569" strokeWidth={1} />
        {DAY_TICKS.map((h) => (
          <g key={h}>
            <line x1={xOf(h)} y1={H - BOTTOM} x2={xOf(h)} y2={H - BOTTOM + 3} stroke="#475569" strokeWidth={1} />
            <text x={xOf(h)} y={H - 4} fontSize={9} fill="#94a3b8" textAnchor={h === 0 ? 'start' : h === HORIZON_HOURS ? 'end' : 'middle'}>{h === 0 ? 'injury' : `${h} h`}</text>
          </g>
        ))}
        {events.map((e, i) => (e.id === 'injury' ? null : (
          <g key={e.id}>
            <line x1={xOf(e.hour)} y1={TOP - 2} x2={xOf(e.hour)} y2={H - BOTTOM} stroke={C_EVENT} strokeWidth={1} strokeDasharray="2 3" opacity={0.8} />
            <text x={xOf(e.hour)} y={i % 2 === 0 ? 8 : 16} fontSize={9} fill={C_EVENT} textAnchor="middle">{i}</text>
          </g>
        )))}
        {reference && <path d={pathOf(meta, reference)} fill="none" stroke={C_REFERENCE} strokeWidth={1.5} strokeDasharray="5 4" opacity={0.8} />}
        <path d={pathOf(meta, points)} fill="none" stroke={C_RUN} strokeWidth={2.25} strokeLinejoin="round" />
        <line x1={xOf(now.hour)} y1={TOP - 2} x2={xOf(now.hour)} y2={H - BOTTOM} stroke="#f8fafc" strokeWidth={1} />
        <circle cx={xOf(now.hour)} cy={yOf(meta, value)} r={4} fill={C_RUN} stroke="#0f172a" strokeWidth={1.5} />
        <text x={label.x} y={label.y} fontSize={9} fill="#94a3b8" textAnchor={label.anchor} stroke="#0b1220" strokeWidth={2.5} paintOrder="stroke">usual range</text>
      </svg>
      <p className="text-[11px] leading-snug text-slate-400">Vertical axis: {meta.axis}. Shaded band: the usual range.</p>
    </figure>
  );
}

/** Urine color as a strip of hourly swatches, with the selected hour marked */
function UrineStrip({ points, hour }: { points: TrendPoint[]; hour: number }) {
  const now = pointAt(points, hour);
  const s = summarize(points);
  const cell = (W - LEFT - RIGHT) / points.length;
  const description = `Urine color over ${HORIZON_HOURS / 24} days. Darkest: ${URINE_COLOR_LABEL[s.darkestUrine]}. `
    + `Tea-colored or cola-brown for ${s.hoursPigmentedUrine} of ${HORIZON_HOURS} hours. At the selected ${hourLabel(now.hour)}: ${URINE_COLOR_LABEL[now.urineColor]}.`;
  return (
    <figure className="min-w-0 rounded-lg border border-slate-700 bg-slate-950/50 p-2">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-2">
        <span className="text-sm font-semibold text-white">Urine color</span>
        <span className="flex items-center gap-1.5 text-sm text-slate-200">
          <span className="h-3 w-3 rounded-sm border border-slate-400" style={{ background: URINE_HEX[now.urineColor] }} aria-hidden />{URINE_COLOR_LABEL[now.urineColor]}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} 44`} className="mt-1 h-auto w-full" role="img" aria-label={description}>
        {points.map((p, i) => <rect key={p.hour} x={LEFT + i * cell} y={6} width={cell + 0.3} height={20} fill={URINE_HEX[p.urineColor]} />)}
        <rect x={LEFT} y={6} width={W - LEFT - RIGHT} height={20} fill="none" stroke="#94a3b8" strokeWidth={1} />
        <path d={`M${xOf(now.hour)} 2V30`} stroke="#f8fafc" strokeWidth={2} />
        {DAY_TICKS.map((h) => (
          <text key={h} x={xOf(h)} y={40} fontSize={9} fill="#94a3b8" textAnchor={h === 0 ? 'start' : h === HORIZON_HOURS ? 'end' : 'middle'}>{h === 0 ? 'injury' : `${h} h`}</text>
        ))}
      </svg>
      <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-300">
        {URINE_COLORS.map((c) => (
          <li key={c} className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm border border-slate-400" style={{ background: URINE_HEX[c] }} aria-hidden />{URINE_COLOR_LABEL[c]}</li>
        ))}
      </ul>
    </figure>
  );
}

function Choice<T extends string>({ label, hint, value, options, onChange }: {
  label: string; hint?: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div>
      <div id={id} className="text-sm text-slate-200">{label}</div>
      <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby={id}>
        {options.map((o) => (
          <Button key={o.value} variant="outline" active={o.value === value} aria-pressed={o.value === value} onClick={() => onChange(o.value)} className="!whitespace-normal text-left">{o.label}</Button>
        ))}
      </div>
      {hint && <p className="mt-1 text-[11px] leading-snug text-slate-400">{hint}</p>}
    </div>
  );
}

export default function RhabdoCkTrends() {
  const graph = useGraph();
  const hourId = useId();
  const [scenario, setScenario] = useState<RhabdoScenario>(DEFAULT_SCENARIO);
  const [hour, setHour] = useState(6);
  const s = normalizeScenario(scenario);
  const points = useMemo(() => simulate(s), [s.injury, s.fluids, s.prolongedCompression, s.compartment]); // eslint-disable-line react-hooks/exhaustive-deps
  const compared = !isReference(s);
  const reference = useMemo(() => (compared ? simulate(referenceScenario(s)) : null), [compared, s.injury]); // eslint-disable-line react-hooks/exhaustive-deps
  const events = useMemo(() => timelineEvents(s), [s.injury, s.fluids, s.prolongedCompression, s.compartment]); // eslint-disable-line react-hooks/exhaustive-deps
  const effects = useMemo(() => choiceEffects(s), [s.injury, s.fluids, s.prolongedCompression, s.compartment]); // eslint-disable-line react-hooks/exhaustive-deps
  const now = pointAt(points, hour);
  const risk = ecgRisk(now);
  const set = (patch: Partial<RhabdoScenario>) => setScenario((prev) => ({ ...prev, ...patch }));
  const move = (to: number) => setHour(Math.min(HORIZON_HOURS, Math.max(0, to)));
  const state = [
    now.compressed ? 'limb still compressed' : null,
    now.compartmentPressureUp ? 'compartment pressure raised' : null,
    now.fluidsRunning ? 'fluids running' : 'fluids not started',
  ].filter(Boolean).join(' · ');
  const tableRows = points.filter((p) => p.hour % TABLE_STEP_HOURS === 0);

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Rhabdomyolysis trend lab</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Step through the days after a muscle injury in a synthetic adult and watch creatine kinase, potassium, calcium, creatinine and the urine change. Change one event at a time and compare the curves. Background: [[cond.rhabdomyolysis]], [[cond.crush-syndrome]] and [[cond.compartment-syndrome]]." graph={graph} />
          </p>
          <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-sm text-amber-100">{BANNER}</p>
          <p className="mt-1 max-w-3xl text-xs text-slate-400">{SCOPE_NOTE}</p>
        </header>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[21rem_minmax(0,1fr)]">
          <div className="min-w-0 space-y-4">
            <section className={`${PANEL} space-y-3`} aria-label="Events">
              <h2 className="text-sm font-semibold text-white">Events</h2>
              <Choice<InjuryKind>
                label="Muscle injury" value={s.injury} onChange={(injury) => set({ injury })}
                options={[{ value: 'exertional', label: 'Exertional' }, { value: 'crush', label: 'Crush, limb trapped' }]}
              />
              <Choice<FluidTiming>
                label="Intravenous fluids" value={s.fluids} onChange={(fluids) => set({ fluids })}
                options={[{ value: 'early', label: 'Started early' }, { value: 'delayed', label: 'Started late' }]}
                hint={s.injury === 'crush' ? 'Early means before the limb is released; late means many hours after it.' : 'Early means within the first hours; late means most of a day after the injury.'}
              />
              {s.injury === 'crush' && (
                <Choice<'short' | 'long'>
                  label="Compression before the limb is released" value={s.prolongedCompression ? 'long' : 'short'} onChange={(v) => set({ prolongedCompression: v === 'long' })}
                  options={[{ value: 'short', label: 'Short' }, { value: 'long', label: 'Prolonged (ongoing compression)' }]}
                  hint="The release is marked on every chart."
                />
              )}
              <Choice<CompartmentCourse>
                label="Compartment syndrome" value={s.compartment} onChange={(compartment) => set({ compartment })}
                options={[{ value: 'none', label: 'Does not develop' }, { value: 'relieved-early', label: 'Develops, relieved early' }, { value: 'relieved-late', label: 'Develops, relieved late' }]}
              />
              <Button onClick={() => { setScenario(DEFAULT_SCENARIO); setHour(6); }}>Reset</Button>
            </section>

            <section className={`${PANEL} space-y-2`} aria-label="Time">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor={hourId} className="text-sm font-semibold text-white">Time since injury</label>
                <span className="text-sm tabular-nums text-white">{hourLabel(now.hour)}</span>
              </div>
              <input
                id={hourId} type="range" min={0} max={HORIZON_HOURS} step={STEP_HOURS} value={hour} onChange={(e) => move(Number(e.target.value))}
                aria-valuetext={hourLabel(now.hour)} className="h-6 w-full touch:h-10 accent-sky-500"
              />
              <div className="flex flex-wrap gap-1.5">
                <Button variant="outline" disabled={hour <= 0} onClick={() => move(hour - JUMP_HOURS)}>Back {JUMP_HOURS} hours</Button>
                <Button variant="outline" disabled={hour >= HORIZON_HOURS} onClick={() => move(hour + JUMP_HOURS)}>Forward {JUMP_HOURS} hours</Button>
              </div>
              <h3 className="pt-1 text-xs uppercase tracking-wider text-slate-400">Events in this run (numbered on the charts)</h3>
              <ol className="space-y-1.5">
                {events.map((e, i) => (
                  <li key={e.id} className="flex items-start gap-2 text-sm">
                    <span className="mt-1 w-4 shrink-0 text-center text-xs font-semibold text-amber-300" aria-hidden>{e.id === 'injury' ? '' : i}</span>
                    <span className="min-w-0 flex-1 text-slate-300">
                      <span className="text-slate-100">{hourLabel(e.hour)}:</span> {e.label}.{' '}
                      <button type="button" onClick={() => move(e.hour)} className="rounded text-sky-300 underline underline-offset-2 hover:text-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400">
                        Go to this hour<span className="sr-only">: {e.short}</span>
                      </button>
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            <section className={PANEL} aria-label="Values at the selected hour">
              <h2 className="text-sm font-semibold text-white">At {hourLabel(now.hour)}</h2>
              <p className="text-xs text-slate-400">{state}</p>
              <div aria-live="polite">
                <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                  {SERIES.map((meta) => {
                    const band = bandOf(meta.id, seriesValue(now, meta.id));
                    return (
                      <div key={meta.id} className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                        <dt className="text-xs text-slate-400">{meta.title}</dt>
                        <dd className={`mt-0.5 ${TONE_CLASS[band.tone]}`}>{band.label}</dd>
                      </div>
                    );
                  })}
                  <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                    <dt className="text-xs text-slate-400">Urine color</dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 text-slate-200">
                      <span className="h-3 w-3 shrink-0 rounded-sm border border-slate-400" style={{ background: URINE_HEX[now.urineColor] }} aria-hidden />{URINE_COLOR_LABEL[now.urineColor]}
                    </dd>
                  </div>
                </dl>
                <div className={`mt-3 rounded-lg border p-2 text-sm ${risk.level === 'high' ? 'border-rose-400/70 bg-rose-500/10' : risk.level === 'raised' ? 'border-amber-500/60 bg-amber-500/10' : 'border-slate-700 bg-slate-950/50'}`}>
                  <h3 className="font-semibold text-white">ECG risk note: {risk.title}</h3>
                  <p className="mt-1 leading-relaxed text-slate-300"><LinkedText text={risk.text} graph={graph} /></p>
                </div>
              </div>
            </section>
          </div>

          <div className="min-w-0 space-y-4">
            <section className={PANEL} aria-label="Trend charts">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-white">Trends over {HORIZON_HOURS / 24} days</h2>
                <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-300">
                  <li className="flex items-center gap-1"><svg width="22" height="6" aria-hidden><line x1="0" y1="3" x2="22" y2="3" stroke={C_RUN} strokeWidth="2.25" /></svg>this run</li>
                  {compared && <li className="flex items-center gap-1"><svg width="22" height="6" aria-hidden><line x1="0" y1="3" x2="22" y2="3" stroke={C_REFERENCE} strokeWidth="1.5" strokeDasharray="5 4" /></svg>early fluids, nothing else</li>}
                  <li className="flex items-center gap-1"><svg width="8" height="10" aria-hidden><line x1="4" y1="0" x2="4" y2="10" stroke={C_EVENT} strokeWidth="1" strokeDasharray="2 3" /></svg>numbered event</li>
                </ul>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">Illustrative shapes in model units: the charts show direction, order and timing, not laboratory values. The shaded band is the model’s usual range.</p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SERIES.map((meta) => <TrendChart key={meta.id} meta={meta} points={points} reference={reference} events={events} hour={hour} />)}
                <UrineStrip points={points} hour={hour} />
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-sky-300">Show this run as a table</summary>
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full min-w-[34rem] border-collapse text-left text-xs">
                    <caption className="sr-only">This run every {TABLE_STEP_HOURS} hours, in words</caption>
                    <thead>
                      <tr className="border-b border-slate-600 text-slate-400">
                        <th scope="col" className="py-1 pr-2 font-medium">Hour</th>
                        {SERIES.map((meta) => <th key={meta.id} scope="col" className="py-1 pr-2 font-medium">{meta.title}</th>)}
                        <th scope="col" className="py-1 font-medium">Urine color</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableRows.map((p) => (
                        <tr key={p.hour} className="border-b border-slate-800">
                          <th scope="row" className="py-1 pr-2 font-normal tabular-nums text-slate-200">{p.hour}</th>
                          {SERIES.map((meta) => <td key={meta.id} className="py-1 pr-2 text-slate-300">{bandOf(meta.id, seriesValue(p, meta.id)).label}</td>)}
                          <td className="py-1 text-slate-300">{URINE_COLOR_LABEL[p.urineColor]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </section>

            <section className={`${PANEL} space-y-3`} aria-label="What your choices did">
              <h2 className="text-sm font-semibold text-white">What your choices did</h2>
              {effects.map((e) => (
                <div key={e.id}>
                  <h3 className="text-sm font-semibold text-slate-100">{e.title}</h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-slate-300"><LinkedText text={e.text} graph={graph} /></p>
                </div>
              ))}
            </section>

            <section className={`${PANEL} space-y-3`} aria-label="Why each value moves">
              <h2 className="text-sm font-semibold text-white">Why each value moves</h2>
              {SERIES.map((meta) => (
                <div key={meta.id}>
                  <h3 className="text-sm font-semibold text-slate-100">{meta.title}</h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-slate-300"><LinkedText text={meta.mechanism} graph={graph} /></p>
                </div>
              ))}
            </section>

            <section className={PANEL} aria-label="Take-away points">
              <h2 className="mb-2 text-sm font-semibold text-white">Take-away points</h2>
              <div className="text-sm"><LinkedBullets items={TAKEAWAYS} graph={graph} /></div>
              <div className="mt-3"><NodeChips ids={RELATED_IDS} graph={graph} label="Related pages" /></div>
            </section>
          </div>
        </div>

        <footer className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400">
          Education only. {BANNER} {SCOPE_NOTE} Background reading: {SOURCE_IDS.map((id) => SOURCE_BY_ID[id]).filter(Boolean).map((src) => `${src.title} (${src.year})`).join(' · ')}. The curves are not taken from these sources.
        </footer>
      </div>
    </div>
  );
}

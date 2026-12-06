'use client';

import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  BASELINE_TOTAL_WATER_L, CELL_FINDINGS, EVENT_BY_ID, FLUID_EVENTS, HYPONATREMIA_SCENARIOS, MAX_WATER_FRACTION, MODEL_LIMITS,
  OSMOLALITY_HIGH, OSMOLALITY_LOW, PLASMA_FRACTION_OF_ECF, RELATED_PAGES, SODIUM_HIGH, SODIUM_LABEL, SODIUM_LOW, TONICITY_LABEL, TONICITY_OPTIONS, VOLUME_FINDINGS,
  VOLUME_LABEL, VOLUME_OPTIONS,
  applyEvents, baselineState, canApply, gradeScenario, readout, stepEffect,
  type FluidEventId, type FluidReadout, type ScenarioAnswer, type ShiftDirection,
} from '../lib/fluidSodium';

// compartment colors; every box is also named in words in the legend and the table
const C_ICF = '#d97706';
const C_INTERSTITIAL = '#0284c7';
const C_PLASMA = '#e11d48';

const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';

const signed = (v: number, digits = 1) => (Math.abs(v) < 0.5 * Math.pow(10, -digits) ? 'no change' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(digits)} L`);

/** Proportional boxes: cells | interstitial fluid | plasma, with the baseline sizes as dashed outlines */
function CompartmentDrawing({ r, shift }: { r: FluidReadout; shift: ShiftDirection | null }) {
  const W = 320, H = 96, top = 20, boxH = 56;
  const scale = W / (BASELINE_TOTAL_WATER_L * MAX_WATER_FRACTION);
  const base = useMemo(() => readout(baselineState()), []);
  const icfW = r.icfL * scale, intW = r.interstitialL * scale, plW = r.plasmaL * scale;
  const membraneX = icfW;
  const description =
    `Body water drawn as three boxes in proportion to their volume. Cells: ${r.icfL.toFixed(1)} litres (${signed(r.icfChangeL)} from the start). `
    + `Interstitial fluid: ${r.interstitialL.toFixed(1)} litres. Plasma: ${r.plasmaL.toFixed(1)} litres. `
    + `Extracellular fluid in total: ${r.ecfL.toFixed(1)} litres (${signed(r.ecfChangeL)} from the start).`
    + (shift === 'into-cells' ? ' The last step moved water into the cells.' : shift === 'out-of-cells' ? ' The last step moved water out of the cells.' : '');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={description}>
      <rect x={0} y={top} width={icfW} height={boxH} fill={C_ICF} opacity={0.85} />
      <rect x={icfW} y={top} width={intW} height={boxH} fill={C_INTERSTITIAL} opacity={0.85} />
      <rect x={icfW + intW} y={top} width={plW} height={boxH} fill={C_PLASMA} opacity={0.9} />
      {/* baseline outlines */}
      <g fill="none" stroke="#e2e8f0" strokeWidth={1} strokeDasharray="3 3">
        <rect x={0.5} y={top - 3} width={base.icfL * scale} height={boxH + 6} />
        <rect x={base.icfL * scale} y={top - 3} width={base.ecfL * scale} height={boxH + 6} />
      </g>
      {/* cell membrane */}
      <line x1={membraneX} y1={top - 8} x2={membraneX} y2={top + boxH + 8} stroke="#f8fafc" strokeWidth={2} />
      <text x={Math.min(Math.max(membraneX, 44), W - 44)} y={10} fontSize={9} fill="#cbd5e1" textAnchor="middle">cell membrane</text>
      {shift && shift !== 'none' && (
        <g stroke="#f8fafc" strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {shift === 'into-cells'
            ? <path d={`M${membraneX + 22} ${top + boxH / 2}H${membraneX - 22}m8 -7l-8 7l8 7`} />
            : <path d={`M${membraneX - 22} ${top + boxH / 2}H${membraneX + 22}m-8 -7l8 7l-8 7`} />}
        </g>
      )}
      <text x={2} y={H - 4} fontSize={9} fill="#94a3b8">dashed lines: starting sizes</text>
    </svg>
  );
}

function Stat({ label, value, unit, note, flag }: { label: string; value: string; unit: string; note: string; flag: boolean }) {
  return (
    <div className={`rounded-lg border p-2 ${flag ? 'border-amber-400/70 bg-amber-500/10' : 'border-slate-600 bg-slate-900/50'}`}>
      <dt className="text-xs uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="mt-0.5">
        <span className="text-2xl font-semibold tabular-nums text-white">{value}</span> <span className="text-xs text-slate-400">{unit}</span>
        <span className="block text-xs text-slate-300">{flag ? '⚠ ' : ''}{note}</span>
      </dd>
    </div>
  );
}

function EventButtons({ group, legend, history, onApply }: { group: 'event' | 'infusion'; legend: string; history: FluidEventId[]; onApply: (id: FluidEventId) => void }) {
  const state = useMemo(() => applyEvents(history), [history]);
  return (
    <fieldset>
      <legend className="text-xs uppercase tracking-wider text-slate-400">{legend}</legend>
      <div className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {FLUID_EVENTS.filter((e) => e.group === group).map((e) => {
          const ok = canApply(state, e.id);
          const count = history.filter((h) => h === e.id).length;
          return (
            <Button
              key={e.id} variant="outline" disabled={!ok} onClick={() => onApply(e.id)}
              aria-label={`${e.label}: apply one step${count ? ` (applied ${count} time${count === 1 ? '' : 's'})` : ''}${ok ? '' : ' (outside the range the model covers)'}`}
              className="!whitespace-normal text-left touch:min-h-[44px]"
            >
              {e.label}{count > 0 && <span className="ml-1 tabular-nums text-slate-400">×{count}</span>}
            </Button>
          );
        })}
      </div>
    </fieldset>
  );
}

function Lab({ history, setHistory }: { history: FluidEventId[]; setHistory: (h: FluidEventId[]) => void }) {
  const graph = useGraph();
  const state = useMemo(() => applyEvents(history), [history]);
  const r = useMemo(() => readout(state), [state]);
  const lastId = history.length ? history[history.length - 1] : null;
  const last = useMemo(() => (lastId ? stepEffect(applyEvents(history.slice(0, -1)), lastId) : null), [history, lastId]);
  const apply = (id: FluidEventId) => { if (canApply(state, id)) setHistory(history.concat(id)); };
  const blocked = FLUID_EVENTS.some((e) => !canApply(state, e.id));

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-4">
        <section className={`${PANEL} space-y-3`} aria-label="Apply an event or a teaching infusion">
          <h2 className="text-sm font-semibold text-white">Change something</h2>
          <EventButtons group="event" legend="Events" history={history} onApply={apply} />
          <EventButtons group="infusion" legend="Teaching infusions" history={history} onApply={apply} />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={!history.length} onClick={() => setHistory(history.slice(0, -1))}>Undo last step</Button>
            <Button variant="outline" disabled={!history.length} onClick={() => setHistory([])}>Reset to the start</Button>
          </div>
          <p className="text-[11px] leading-snug text-slate-400">
            Each press is one step of the model, sized to make the shift visible. Steps are not clinical volumes, and the model gives no rates, targets or amounts for a patient.
            {blocked ? ' Greyed-out steps would take the model outside the range it covers.' : ''}
          </p>
          <div aria-live="polite" className="space-y-2">
            {last && lastId ? (
              <div className="rounded-lg border border-slate-600 bg-slate-900/50 p-2 text-sm">
                <p className="text-slate-100">{last.text}</p>
                <p className="mt-1 text-slate-300"><LinkedText text={EVENT_BY_ID[lastId].what} graph={graph} /></p>
                <p className="mt-1 text-slate-300"><span className="text-slate-100">Why: </span><LinkedText text={EVENT_BY_ID[lastId].teaches} graph={graph} /></p>
              </div>
            ) : (
              <p className="text-sm text-slate-300">The standard adult of this model: 42 L of water, two thirds of it inside cells. Apply a step and watch where the water goes.</p>
            )}
          </div>
          {history.length > 0 && (
            <p className="text-xs text-slate-400">
              <span className="text-slate-300">Steps so far ({history.length}): </span>
              {history.map((h) => EVENT_BY_ID[h].label).join(' → ')}
            </p>
          )}
        </section>

        <section className={PANEL} aria-label="Model limits">
          <details>
            <summary className="cursor-pointer text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400">What this model leaves out</summary>
            <p className="mt-2 text-sm text-slate-300">
              Two compartments hold fixed stocks of solute; water moves until both have the same osmolality; sodium is a fixed share of that osmolality. Everything else is left out:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-300">
              {MODEL_LIMITS.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </details>
        </section>
      </div>

      <div className="min-w-0 space-y-4">
        <section className={PANEL} aria-label="Body water compartments">
          <h2 className="text-sm font-semibold text-white">Where the water is</h2>
          <div className="mt-2"><CompartmentDrawing r={r} shift={last ? last.shift : null} /></div>
          <table className="mt-2 w-full text-left text-sm">
            <caption className="sr-only">Compartment volumes in the model and their change from the start</caption>
            <thead>
              <tr className="text-xs uppercase tracking-wider text-slate-400">
                <th scope="col" className="py-1 font-normal">Compartment</th>
                <th scope="col" className="py-1 text-right font-normal">Volume</th>
                <th scope="col" className="py-1 text-right font-normal">Change</th>
              </tr>
            </thead>
            <tbody className="tabular-nums text-slate-200">
              {[
                { name: 'Inside cells', color: C_ICF, v: r.icfL, d: r.icfChangeL },
                { name: 'Interstitial fluid', color: C_INTERSTITIAL, v: r.interstitialL, d: r.ecfChangeL * (1 - PLASMA_FRACTION_OF_ECF) },
                { name: 'Plasma', color: C_PLASMA, v: r.plasmaL, d: r.ecfChangeL * PLASMA_FRACTION_OF_ECF },
              ].map((row) => (
                <tr key={row.name} className="border-t border-slate-700">
                  <th scope="row" className="py-1 font-normal"><span className="mr-1.5 inline-block h-3 w-3 rounded-sm align-middle" style={{ background: row.color }} aria-hidden />{row.name}</th>
                  <td className="py-1 text-right">{row.v.toFixed(1)} L</td>
                  <td className="py-1 text-right">{signed(row.d, 2)}</td>
                </tr>
              ))}
              <tr className="border-t border-slate-600 text-slate-100">
                <th scope="row" className="py-1 font-normal">Extracellular (interstitial + plasma)</th>
                <td className="py-1 text-right">{r.ecfL.toFixed(1)} L</td>
                <td className="py-1 text-right">{signed(r.ecfChangeL, 2)}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className={PANEL} aria-label="Modeled results and expected findings">
          <h2 className="text-sm font-semibold text-white">Modeled results</h2>
          <dl className="mt-2 grid grid-cols-2 gap-2">
            <Stat label="Serum sodium" value={r.sodium.toFixed(0)} unit="mmol/L" note={`${SODIUM_LABEL[r.sodiumClass]} (${SODIUM_LOW} to ${SODIUM_HIGH})`} flag={r.sodiumClass !== 'normal'} />
            <Stat label="Osmolality" value={r.osmolality.toFixed(0)} unit="mOsm/kg" note={`${TONICITY_LABEL[r.tonicity]} (lab range about ${OSMOLALITY_LOW} to ${OSMOLALITY_HIGH})`} flag={r.tonicity !== 'isotonic'} />
          </dl>
          <div aria-live="polite">
            <h3 className="mt-3 text-xs uppercase tracking-wider text-slate-400">Extracellular volume: {VOLUME_LABEL[r.volume]}</h3>
            <p className="mt-1 text-sm text-slate-200"><LinkedText text={VOLUME_FINDINGS[r.volume]} graph={graph} /></p>
            <h3 className="mt-3 text-xs uppercase tracking-wider text-slate-400">Cells: {r.cells === 'normal' ? 'unchanged' : r.cells}</h3>
            <p className="mt-1 text-sm text-slate-200">{CELL_FINDINGS[r.cells]}</p>
          </div>
          <p className="mt-2 text-[11px] leading-snug text-slate-400">
            Sodium tells you about water relative to salt. Volume findings tell you about the amount of salt and water outside cells. They are separate questions, and the model lets you change one without the other.
          </p>
        </section>
      </div>
    </div>
  );
}

function ChoiceGroup<T extends string>({ legend, options, chosen, correct, onChoose }: {
  legend: string; options: { id: T; label: string }[]; chosen: T | undefined; correct: T; onChoose: (id: T) => void;
}) {
  const answered = chosen !== undefined;
  return (
    <fieldset className="mt-3">
      <legend className="text-sm font-semibold text-slate-100">{legend}</legend>
      <div className="mt-1.5 grid gap-1.5 sm:grid-cols-3">
        {options.map((o) => {
          const picked = chosen === o.id;
          const reveal = answered && o.id === correct;
          return (
            <Button
              key={o.id} variant="outline" aria-pressed={picked} disabled={answered && !picked && !reveal}
              onClick={() => { if (!answered) onChoose(o.id); }}
              className={`!whitespace-normal !justify-start text-left touch:min-h-[44px] ${reveal ? '!border-emerald-400 !text-emerald-200' : picked ? '!border-rose-400 !text-rose-200' : ''}`}
            >
              {answered && (reveal ? '✓ ' : picked ? '✗ ' : '')}{o.label}
            </Button>
          );
        })}
      </div>
    </fieldset>
  );
}

function Scenarios({ onShowInLab }: { onShowInLab: (events: FluidEventId[]) => void }) {
  const graph = useGraph();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, ScenarioAnswer>>({});
  const s = HYPONATREMIA_SCENARIOS[index];
  const a = answers[s.id] || {};
  const grade = gradeScenario(s, a);
  const set = (patch: ScenarioAnswer) => setAnswers((all) => ({ ...all, [s.id]: { ...(all[s.id] || {}), ...patch } }));
  const grades = HYPONATREMIA_SCENARIOS.map((x) => gradeScenario(x, answers[x.id] || {}));
  const done = grades.filter((g) => g.complete).length;
  const right = grades.filter((g) => g.correct).length;
  const tonicityAnswered = a.tonicity !== undefined;
  const askVolume = tonicityAnswered && s.volume !== null;

  return (
    <section className={PANEL} aria-label="Hyponatremia scenarios">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Scenario {index + 1} of {HYPONATREMIA_SCENARIOS.length}: {s.title}</h2>
        <span className="text-sm text-slate-300">{right} right of {done} completed</span>
      </div>
      <p className="mt-2 leading-relaxed text-slate-200">{s.stem}</p>
      <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg border border-slate-600 bg-slate-900/50 p-2">
          <dt className="text-xs uppercase tracking-wider text-slate-400">Serum sodium</dt>
          <dd className="tabular-nums text-white">{s.sodium} mmol/L (low)</dd>
        </div>
        <div className="rounded-lg border border-slate-600 bg-slate-900/50 p-2">
          <dt className="text-xs uppercase tracking-wider text-slate-400">Measured osmolality</dt>
          <dd className="tabular-nums text-white">{s.measuredOsmolality} mOsm/kg <span className="text-xs text-slate-400">(range about {OSMOLALITY_LOW} to {OSMOLALITY_HIGH})</span></dd>
        </div>
      </dl>
      <ul className="mt-2 list-disc pl-5 text-sm text-slate-300">
        {s.otherResults.map((t) => <li key={t}>{t}</li>)}
      </ul>
      <p className="mt-1 text-[11px] text-slate-500">Synthetic patient and results, written for teaching.</p>

      <ChoiceGroup legend="1. What is the tonicity?" options={TONICITY_OPTIONS} chosen={a.tonicity} correct={s.tonicity} onChoose={(id) => set({ tonicity: id })} />
      <div aria-live="polite">
        {tonicityAnswered && (
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            <span className="text-slate-100">{grade.tonicityCorrect ? 'Right. ' : 'Not quite. '}</span>
            <LinkedText text={s.tonicityWhy} graph={graph} />
          </p>
        )}
      </div>

      {askVolume && s.volume !== null && (
        <ChoiceGroup legend="2. What is the volume status?" options={VOLUME_OPTIONS} chosen={a.volume} correct={s.volume} onChoose={(id) => set({ volume: id })} />
      )}
      <div aria-live="polite">
        {askVolume && a.volume !== undefined && (
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            <span className="text-slate-100">{grade.volumeCorrect ? 'Right. ' : 'Not quite. '}</span>
            <LinkedText text={s.volumeWhy} graph={graph} />
          </p>
        )}
        {grade.complete && (
          <div className="mt-3 space-y-2 rounded-lg border border-slate-600 bg-slate-900/50 p-3 text-sm">
            {s.volume === null && <p className="text-slate-300">Volume status is not asked here: sorting by volume applies to hypotonic hyponatremia.</p>}
            <p className="leading-relaxed text-slate-300"><span className="text-slate-100">Take away: </span><LinkedText text={s.takeaway} graph={graph} /></p>
            {s.modelEvents.length > 0 && (
              <Button variant="outline" onClick={() => onShowInLab(s.modelEvents)}>Show this pattern in the compartment lab</Button>
            )}
            <p className="text-[11px] text-slate-500">Classification practice only. One set of results does not make a diagnosis, and treatment is outside this tool.</p>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>Previous</Button>
        <Button variant="outline" disabled={index === HYPONATREMIA_SCENARIOS.length - 1} onClick={() => setIndex((i) => Math.min(HYPONATREMIA_SCENARIOS.length - 1, i + 1))}>Next scenario</Button>
        {done > 0 && <Button onClick={() => { setAnswers({}); setIndex(0); }}>Start again</Button>}
      </div>
    </section>
  );
}

export default function FluidSodiumLab() {
  const graph = useGraph();
  const [mode, setMode] = useState<'lab' | 'scenarios'>('lab');
  const [history, setHistory] = useState<FluidEventId[]>([]);

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-6xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Fluid and sodium lab</h1>
          <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-sm text-amber-100">{BANNER}</p>
          <p className="mt-2 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Move water and salt between the [[phys.body-fluid-compartments|body fluid compartments]] of one standard adult and see why sodium concentration and volume status are different questions. Then practise sorting [[cond.hyponatremia]] by tonicity and volume status." graph={graph} />
          </p>
        </header>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Mode">
          <Button variant="outline" active={mode === 'lab'} aria-pressed={mode === 'lab'} onClick={() => setMode('lab')}>Compartment lab</Button>
          <Button variant="outline" active={mode === 'scenarios'} aria-pressed={mode === 'scenarios'} onClick={() => setMode('scenarios')}>Hyponatremia scenarios</Button>
        </div>

        <div className="mt-4">
          {mode === 'lab'
            ? <Lab history={history} setHistory={setHistory} />
            : <Scenarios onShowInLab={(events) => { setHistory(events); setMode('lab'); }} />}
        </div>

        <NodeChips ids={RELATED_PAGES} graph={graph} label="Related pages" />
        <footer className="mt-6 border-t border-slate-700 pt-3 text-xs text-slate-400">
          Education only. {BANNER} It gives no infusion rates, correction targets or fluid volumes; fluid and sodium treatment follows local protocols and senior advice.
        </footer>
      </div>
    </div>
  );
}

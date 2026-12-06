'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  ACTIONS, ACTION_DETAIL, ACTION_LABEL, BLEED_SCENARIOS, GENERAL_TRAPS, LOSS_BANDS, MAX_STEPS, MENTAL_LABEL, MODEL_LIMITS, OUTCOME_LABEL,
  RELATED_PAGES, SEVERITIES, SOURCES, SOURCE_LABEL, STEP_MINUTES, STORAGE_KEY,
  applyAction, bloodRunning, debrief, firstHemoglobin, initialState, isOver, parseBest, presentationTrend, recordBest, scenarioSeverity, timeline,
  type ActionId, type ActionVerdict, type BestScores, type BleedScenario, type BleedState, type Observation, type Severity, type SourceId,
} from '../lib/giBleed';

const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3 sm:p-4';
const HEADING = 'text-[11px] font-semibold uppercase tracking-wider text-slate-400';
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';
// chart lines: the two series also differ by dash pattern and are labelled in words; the table below carries the same data
const C_HR = '#f59e0b';
const C_SBP = '#38bdf8';

type Phase = 'assess' | 'act' | 'debrief';

const VERDICT_TEXT: Record<ActionVerdict, string> = {
  done: 'Needed, and done',
  missed: 'Needed, but not done',
  sensible: 'Sensible',
  'not-needed-now': 'Not the priority here',
  'lost-time': 'Lost time',
  'not-chosen': 'Not chosen',
};
const VERDICT_CLASS: Record<ActionVerdict, string> = {
  done: 'border-emerald-500/60 bg-emerald-500/10 text-emerald-100',
  missed: 'border-rose-500/60 bg-rose-500/10 text-rose-100',
  sensible: 'border-sky-500/60 bg-sky-500/10 text-sky-100',
  'not-needed-now': 'border-slate-500 bg-slate-800 text-slate-200',
  'lost-time': 'border-amber-500/60 bg-amber-500/10 text-amber-100',
  'not-chosen': 'border-slate-600 bg-slate-900 text-slate-300',
};

const clock = (minutes: number) => (minutes === 0 ? 'Arrival' : minutes < 0 ? `${-minutes} min before` : `+${minutes} min`);

function ObsTable({ rows, caption }: { rows: Observation[]; caption: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[20rem] border-collapse text-left text-xs sm:text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="text-slate-400">
            <th scope="col" className="py-1 pr-2 font-medium">Time</th>
            <th scope="col" className="py-1 pr-2 font-medium">Pulse</th>
            <th scope="col" className="py-1 pr-2 font-medium">BP</th>
            <th scope="col" className="py-1 pr-2 font-medium">Resp</th>
            <th scope="col" className="py-1 pr-2 font-medium">SpO₂</th>
            <th scope="col" className="py-1 pr-2 font-medium">Mental state</th>
            <th scope="col" className="py-1 font-medium">Cap refill</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.minutes} className="border-t border-slate-700 text-slate-100">
              <th scope="row" className="whitespace-nowrap py-1 pr-2 font-normal text-slate-300">{clock(r.minutes)}</th>
              <td className="py-1 pr-2 tabular-nums">{r.vitals.heartRate}</td>
              <td className="whitespace-nowrap py-1 pr-2 tabular-nums">{r.vitals.systolic}/{r.vitals.diastolic}</td>
              <td className="py-1 pr-2 tabular-nums">{r.vitals.respiratoryRate}</td>
              <td className="py-1 pr-2 tabular-nums">{r.vitals.spo2}%</td>
              <td className="py-1 pr-2">{MENTAL_LABEL[r.vitals.mental]}</td>
              <td className="py-1">{r.vitals.capRefill === 'normal' ? 'Under 2 s' : 'Slow'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Pulse and systolic pressure against time; the observations table beside it is the full text alternative */
function TrendChart({ rows }: { rows: Observation[] }) {
  const W = 320, H = 150, left = 28, right = 8, top = 10, bottom = 24;
  const tMin = rows[0].minutes, tMax = MAX_STEPS * STEP_MINUTES;
  const vMin = 40, vMax = 160;
  const x = (t: number) => left + ((t - tMin) / (tMax - tMin)) * (W - left - right);
  const y = (v: number) => top + (1 - (Math.min(vMax, Math.max(vMin, v)) - vMin) / (vMax - vMin)) * (H - top - bottom);
  const line = (pick: (o: Observation) => number) => rows.map((r) => `${x(r.minutes).toFixed(1)},${y(pick(r)).toFixed(1)}`).join(' ');
  const first = rows[0].vitals, last = rows[rows.length - 1].vitals;
  const description = `Line chart of pulse and systolic blood pressure from ${clock(rows[0].minutes)} to ${clock(rows[rows.length - 1].minutes)}. `
    + `Pulse went from ${first.heartRate} to ${last.heartRate} beats per minute; systolic pressure from ${first.systolic} to ${last.systolic} mmHg. The table lists every reading.`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-md" role="img" aria-label={description}>
      {[40, 80, 120, 160].map((v) => (
        <g key={v}>
          <line x1={left} x2={W - right} y1={y(v)} y2={y(v)} stroke="#334155" strokeWidth={1} />
          <text x={left - 4} y={y(v) + 3} fontSize={9} fill="#94a3b8" textAnchor="end">{v}</text>
        </g>
      ))}
      <line x1={x(0)} x2={x(0)} y1={top} y2={H - bottom} stroke="#64748b" strokeWidth={1} strokeDasharray="2 3" />
      {[tMin, 0, 10, 20, 30].map((t) => (
        <text key={t} x={x(t)} y={H - bottom + 12} fontSize={9} fill="#94a3b8" textAnchor="middle">{t === 0 ? 'arrival' : `${t > 0 ? '+' : ''}${t}`}</text>
      ))}
      <text x={W - right} y={H - 2} fontSize={9} fill="#94a3b8" textAnchor="end">minutes</text>
      <polyline points={line((r) => r.vitals.systolic)} fill="none" stroke={C_SBP} strokeWidth={2} strokeDasharray="6 3" strokeLinejoin="round" />
      <polyline points={line((r) => r.vitals.heartRate)} fill="none" stroke={C_HR} strokeWidth={2} strokeLinejoin="round" />
      {rows.map((r) => (
        <g key={r.minutes}>
          <rect x={x(r.minutes) - 2.5} y={y(r.vitals.systolic) - 2.5} width={5} height={5} fill={C_SBP} />
          <circle cx={x(r.minutes)} cy={y(r.vitals.heartRate)} r={2.8} fill={C_HR} />
        </g>
      ))}
    </svg>
  );
}

function ChartLegend() {
  return (
    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
      <span><svg width="26" height="8" aria-hidden="true" className="mr-1 inline"><line x1="0" y1="4" x2="26" y2="4" stroke={C_HR} strokeWidth="2" /><circle cx="13" cy="4" r="3" fill={C_HR} /></svg>Pulse (beats/min), solid line, round points</span>
      <span><svg width="26" height="8" aria-hidden="true" className="mr-1 inline"><line x1="0" y1="4" x2="26" y2="4" stroke={C_SBP} strokeWidth="2" strokeDasharray="6 3" /><rect x="10" y="1" width="6" height="6" fill={C_SBP} /></svg>Systolic pressure (mmHg), dashed line, square points</span>
    </p>
  );
}

function RadioGroup<T extends string>({ legend, name, options, label, hint, value, onChange, disabled }: {
  legend: string; name: string; options: T[]; label: (o: T) => string; hint?: (o: T) => string; value: T | null; onChange: (o: T) => void; disabled: boolean;
}) {
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="text-sm font-semibold text-white">{legend}</legend>
      <div className="mt-1.5 space-y-1.5">
        {options.map((o) => (
          <label key={o} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm ${value === o ? 'border-sky-400 bg-sky-500/10' : 'border-slate-600 bg-slate-900/60'} ${disabled ? 'cursor-default opacity-80' : 'hover:border-slate-400'}`}>
            <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} className="mt-0.5 h-4 w-4 shrink-0 accent-sky-400" />
            <span>
              <span className="text-slate-100">{label(o)}</span>
              {hint && <span className="block text-xs text-slate-400">{hint(o)}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Mark({ ok, right }: { ok: boolean; right: string }) {
  return (
    <p className={`mt-1.5 rounded-md border p-2 text-sm ${ok ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-100' : 'border-rose-500/60 bg-rose-500/10 text-rose-100'}`}>
      {ok ? '✓ Correct. ' : '✗ Not the best answer. '}{!ok && <>Best answer: <strong>{right}</strong>.</>}
    </p>
  );
}

function StatusChips({ scenario, st }: { scenario: BleedScenario; st: BleedState }) {
  const chips: [string, string][] = [
    ['Airway', st.airwayProtected ? 'protected' : scenario.airwayRisk && st.aspirated ? 'blood inhaled' : 'not protected'],
    ['Access', st.access ? 'in place' : 'none'],
    ['Blood', bloodRunning(st) ? 'running' : st.bloodRequested ? 'asked for, no access' : 'not asked for'],
    ['Endoscopy', st.controlled ? 'bleeding point treated' : st.endoscopyCalledAt !== null ? 'team called' : 'not called'],
    ['Senior', st.seniorCalled ? 'present' : 'not called'],
  ];
  return (
    <dl className="mt-2 grid grid-cols-2 gap-1.5 text-xs sm:grid-cols-5">
      {chips.map(([k, v]) => (
        <div key={k} className="rounded-md border border-slate-600 bg-slate-900/60 px-2 py-1">
          <dt className="text-slate-400">{k}</dt>
          <dd className="text-slate-100">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function GiBleedTriage() {
  const graph = useGraph();
  const [scenarioId, setScenarioId] = useState(BLEED_SCENARIOS[0].id);
  const [phase, setPhase] = useState<Phase>('assess');
  const [source, setSource] = useState<SourceId | null>(null);
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [state, setState] = useState<BleedState>(() => initialState(BLEED_SCENARIOS[0]));
  const [best, setBest] = useState<BestScores>({});

  const scenario = useMemo(() => BLEED_SCENARIOS.filter((s) => s.id === scenarioId)[0] ?? BLEED_SCENARIOS[0], [scenarioId]);
  const trend = useMemo(() => presentationTrend(scenario), [scenario]);
  const rows = useMemo<Observation[]>(
    () => [trend[0]].concat(timeline(scenario, state.picks).map((t) => ({ label: clock(t.minutes), minutes: t.minutes, vitals: t.vitals }))),
    [scenario, state.picks, trend],
  );
  const result = useMemo(() => debrief(scenario, { source, severity }, state), [scenario, source, severity, state]);

  useEffect(() => {
    try { setBest(parseBest(window.localStorage.getItem(STORAGE_KEY))); } catch { /* storage unavailable: nothing is kept */ }
  }, []);

  const load = (s: BleedScenario) => {
    setScenarioId(s.id); setPhase('assess'); setSource(null); setSeverity(null); setState(initialState(s));
  };
  const finish = (final: BleedState) => {
    setPhase('debrief');
    const d = debrief(scenario, { source, severity }, final);
    const next = recordBest(best, scenario.id, d.points);
    if (next !== best) {
      setBest(next);
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* private browsing or a full store: not kept */ }
    }
  };
  const act = (a: ActionId) => {
    const next = applyAction(scenario, state, a);
    setState(next);
    if (isOver(next)) finish(next);
  };

  const assessed = phase !== 'assess';
  const latest = rows[rows.length - 1].vitals;
  const index = BLEED_SCENARIOS.indexOf(scenario);

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-5xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">GI bleed triage trainer</h1>
          <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-sm text-amber-100">{BANNER}</p>
          <p className="mt-2 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Five synthetic patients who are bleeding into the gut. For each: decide where the blood is coming from, judge how much has been lost from the trend in the observations, then choose what happens first and watch the patient respond. Background: [[cond.upper-gi-bleeding]], [[cond.lower-gi-bleeding]] and [[cond.hemorrhagic-shock]]." graph={graph} />
          </p>
        </header>

        <nav className="mt-3" aria-label="Choose a patient">
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {BLEED_SCENARIOS.map((s, i) => (
              <li key={s.id}>
                <Button variant="outline" active={s.id === scenario.id} aria-pressed={s.id === scenario.id} onClick={() => load(s)} className="h-full w-full justify-start text-left">
                  <span>
                    <span className="block text-sm">{i + 1}. {s.title}</span>
                    <span className="block text-xs font-normal text-slate-400">{best[s.id] !== undefined ? `Best so far: ${best[s.id]} points` : 'Not tried yet'}</span>
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        </nav>

        <section className={`mt-4 ${PANEL}`} aria-labelledby="gib-patient">
          <h2 id="gib-patient" className="text-base font-semibold text-white">Patient {index + 1}: {scenario.title}</h2>
          <p className="mt-0.5 text-xs text-slate-400">Synthetic patient, invented for teaching.</p>
          <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <h3 className={HEADING}>History</h3>
              <p className="mt-1 text-sm text-slate-200"><LinkedText text={scenario.history} graph={graph} /></p>
              <h3 className={`mt-3 ${HEADING}`}>What came out</h3>
              <p className="mt-1 text-sm text-slate-200">{scenario.output}</p>
            </div>
            <div>
              <h3 className={HEADING}>First blood results</h3>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-slate-200">
                <li>Hemoglobin: {firstHemoglobin(scenario).toFixed(1)} g/dL (this person&apos;s usual value: {scenario.baselineHemoglobin.toFixed(1)})</li>
                {scenario.labs.map((l) => <li key={l}>{l}</li>)}
              </ul>
              <h3 className={`mt-3 ${HEADING}`}>Observations</h3>
              <ObsTable rows={trend} caption="Observations before arrival and on arrival" />
            </div>
          </div>
        </section>

        <section className={`mt-4 ${PANEL}`} aria-labelledby="gib-assess">
          <h2 id="gib-assess" className="text-base font-semibold text-white">Step 1: source and size of the bleed</h2>
          <form className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (source && severity) setPhase('act'); }}>
            <div>
              <RadioGroup legend="Where is the blood most likely coming from?" name="gib-source" options={SOURCES} label={(o) => SOURCE_LABEL[o]} value={source} onChange={setSource} disabled={assessed} />
              {assessed && <Mark ok={result.sourceCorrect} right={SOURCE_LABEL[scenario.source]} />}
              {assessed && <p className="mt-1.5 text-sm text-slate-200"><LinkedText text={scenario.sourceWhy} graph={graph} /></p>}
            </div>
            <div>
              <RadioGroup
                legend="How much blood has been lost so far?" name="gib-severity" options={SEVERITIES} label={(o) => `${LOSS_BANDS[o].label}: ${LOSS_BANDS[o].range}`}
                hint={(o) => LOSS_BANDS[o].picture} value={severity} onChange={setSeverity} disabled={assessed}
              />
              {assessed && <Mark ok={result.severityCorrect} right={LOSS_BANDS[scenarioSeverity(scenario)].label} />}
              {assessed && <p className="mt-1.5 text-sm text-slate-200">{scenario.severityWhy}</p>}
              <p className="mt-1.5 text-xs text-slate-400">The bands are illustrative classroom bands, not a score. Real patients do not follow them reliably.</p>
            </div>
            {!assessed && (
              <div className="md:col-span-2">
                <Button type="submit" disabled={!source || !severity}>Check answers and start treating</Button>
                {(!source || !severity) && <span className="ml-2 text-xs text-slate-400">Answer both questions first.</span>}
              </div>
            )}
          </form>
        </section>

        {assessed && (
          <section className={`mt-4 ${PANEL}`} aria-labelledby="gib-act">
            <h2 id="gib-act" className="text-base font-semibold text-white">Step 2: what happens first?</h2>
            <p className="mt-1 text-sm text-slate-300">
              Each choice uses one {STEP_MINUTES}-minute step ({MAX_STEPS} steps at most). That is a game rule to make you rank priorities: a real team does these things at the same time.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <div aria-live="polite" className="rounded-lg border border-slate-600 bg-slate-900/60 p-2 text-sm">
                  <span className="font-semibold text-white">{clock(state.step * STEP_MINUTES)}: </span>
                  pulse {latest.heartRate}, blood pressure {latest.systolic}/{latest.diastolic}, breathing {latest.respiratoryRate}, saturation {latest.spo2}%, {MENTAL_LABEL[latest.mental].toLowerCase()}.
                  {state.picks.length > 0 && <span className="block text-xs text-slate-400">Last choice: {ACTION_LABEL[state.picks[state.picks.length - 1]]}.</span>}
                </div>
                <StatusChips scenario={scenario} st={state} />
                {phase === 'act' && (
                  <div className="mt-3" role="group" aria-label="Choose the next action">
                    <ul className="space-y-1.5">
                      {ACTIONS.map((a) => (
                        <li key={a}>
                          <button
                            type="button" onClick={() => act(a)}
                            className={`w-full rounded-lg border border-slate-600 bg-slate-900/60 p-2 text-left hover:border-sky-400 ${FOCUS}`}
                          >
                            <span className="block text-sm font-semibold text-white">{ACTION_LABEL[a]}{state.picks.indexOf(a) >= 0 && <span className="ml-1 text-xs font-normal text-slate-400">(already chosen)</span>}</span>
                            <span className="block text-xs text-slate-300">{ACTION_DETAIL[a]}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2">
                      <Button variant="outline" onClick={() => finish(state)}>Stop here and see the debrief</Button>
                    </div>
                  </div>
                )}
              </div>
              <div>
                <h3 className={HEADING}>Trend</h3>
                <TrendChart rows={rows} />
                <ChartLegend />
                <div className="mt-2"><ObsTable rows={rows} caption="Every set of observations so far" /></div>
              </div>
            </div>
          </section>
        )}

        {phase === 'debrief' && (
          <section className={`mt-4 ${PANEL}`} aria-labelledby="gib-debrief">
            <h2 id="gib-debrief" className="text-base font-semibold text-white">Debrief</h2>
            <p role="status" className="mt-1 text-sm text-slate-100">
              <strong>{OUTCOME_LABEL[result.outcome]}.</strong> {result.points} of {result.maxPoints} points
              <span className="text-slate-400"> (source, size, each needed action, no lost time, patient stabilised). The outcome belongs to this model; it is not a prediction for any patient.</span>
            </p>
            {result.notes.length > 0 && (
              <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-slate-200">{result.notes.map((n) => <li key={n}>{n}</li>)}</ul>
            )}
            <h3 className={`mt-3 ${HEADING}`}>Your choices, in order</h3>
            <p className="mt-1 text-sm text-slate-200">
              {state.picks.length === 0 ? 'No actions were chosen.' : state.picks.map((a, i) => `${i + 1}. ${ACTION_LABEL[a]}`).join('  ·  ')}
            </p>
            <h3 className={`mt-3 ${HEADING}`}>Each decision</h3>
            <ul className="mt-1 space-y-1.5">
              {result.actions.map((a) => (
                <li key={a.id} className={`rounded-lg border p-2 text-sm ${VERDICT_CLASS[a.verdict]}`}>
                  <span className="font-semibold">{ACTION_LABEL[a.id]}: {VERDICT_TEXT[a.verdict]}{a.takenAtStep !== null ? ` (your choice number ${a.takenAtStep})` : ''}.</span>{' '}
                  <LinkedText text={a.why} graph={graph} />
                </li>
              ))}
            </ul>
            <h3 className={`mt-3 ${HEADING}`}>Traps in this patient</h3>
            <div className="mt-1 text-sm text-slate-200"><LinkedBullets items={scenario.traps} graph={graph} /></div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={() => load(scenario)}>Try this patient again</Button>
              {index < BLEED_SCENARIOS.length - 1 && <Button variant="outline" onClick={() => load(BLEED_SCENARIOS[index + 1])}>Next patient</Button>}
            </div>
          </section>
        )}

        <section className={`mt-4 ${PANEL}`} aria-labelledby="gib-traps">
          <h2 id="gib-traps" className="text-base font-semibold text-white">Common traps in any bleed</h2>
          <div className="mt-1 text-sm text-slate-200"><LinkedBullets items={GENERAL_TRAPS} graph={graph} /></div>
          <details className="mt-3 text-sm">
            <summary className={`cursor-pointer text-slate-200 ${FOCUS}`}>What this model leaves out</summary>
            <div className="mt-1 text-slate-300"><LinkedBullets items={MODEL_LIMITS} graph={graph} /></div>
          </details>
        </section>

        <NodeChips ids={RELATED_PAGES} graph={graph} label="Related pages" />
        <footer className="mt-6 border-t border-slate-700 pt-3 text-xs text-slate-400">
          Education only. {BANNER} It gives no transfusion volumes or thresholds, no drug doses and no risk score; care of a bleeding patient follows local protocols and senior advice.
        </footer>
      </div>
    </div>
  );
}

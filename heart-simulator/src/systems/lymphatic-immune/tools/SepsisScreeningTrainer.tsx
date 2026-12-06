'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  CASE_BY_ID, CONSCIOUSNESS_LABEL, GENERAL_LESSONS, JUDGEMENTS, JUDGEMENT_LABEL, JUDGEMENT_SHORT, MODEL_LIMITS, NEWS2_BANDS, NEWS2_BAND_LABEL,
  NEWS2_BAND_RESPONSE, NEWS2_BAND_SHORT, NEWS2_NOT_ALERT_POINTS, NEWS2_OXYGEN_POINTS, NEWS2_PULSE_BANDS, NEWS2_RESP_BANDS, NEWS2_SPO2_SCALE1_BANDS,
  NEWS2_SPO2_SCALE2_LOW_BANDS, NEWS2_SPO2_SCALE2_ON_OXYGEN_BANDS, NEWS2_SYSTOLIC_BANDS, NEWS2_TEMP_BANDS, POINTS_JUDGEMENT, PRIORITY_IDS, PRIORITY_LABEL, PRIORITY_WHY,
  QSOFA_IDS, QSOFA_LABEL, QSOFA_POSITIVE_AT, RELATED_PAGES, RULE_FLAG_RULE, RULE_IDS, RULE_NAME, RULE_NOTES, RULE_ORIGIN, SEPSIS_CASES, SETTING_LABEL,
  SIRS_IDS, SIRS_LABEL, SIRS_POSITIVE_AT, SOURCES, STORAGE_KEY, VERDICT_LABEL,
  describeBands, flagsOf, gradeCase, maxPointsOf, parseBest, recordBest, screen, tallyRules, toFahrenheit,
  type BestScores, type CaseGrade, type Criterion, type Judgement, type News2Band, type PriorityId, type PriorityOutcome, type QsofaCriterionId,
  type Screen, type SepsisCase, type SirsCriterionId,
} from '../lib/sepsisScreening';

const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3 sm:p-4';
const HEADING = 'text-[11px] font-semibold uppercase tracking-wider text-slate-400';
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';
const OPTION = 'flex min-h-[44px] items-start gap-2 rounded-lg border p-2 text-sm';
const INPUT = `mt-0.5 h-4 w-4 shrink-0 accent-sky-400 ${FOCUS}`;

type Phase = 'screen' | 'decide' | 'debrief';

const OUTCOME_TEXT: Record<PriorityOutcome, string> = {
  'chosen-needed': '✓ You chose it',
  'missed-needed': '✗ You left it out',
  'chosen-reasonable': 'You chose it: fine',
  'skipped-reasonable': 'You left it: fine',
  'chosen-not-now': '✗ You chose it',
  'skipped-not-now': '✓ You left it',
};
const OUTCOME_CLASS: Record<PriorityOutcome, string> = {
  'chosen-needed': 'border-emerald-400/60 bg-emerald-500/10',
  'missed-needed': 'border-rose-400/60 bg-rose-500/10',
  'chosen-reasonable': 'border-slate-600 bg-slate-900/50',
  'skipped-reasonable': 'border-slate-600 bg-slate-900/50',
  'chosen-not-now': 'border-rose-400/60 bg-rose-500/10',
  'skipped-not-now': 'border-emerald-400/60 bg-emerald-500/10',
};

function toggle<T>(list: T[], item: T): T[] {
  return list.indexOf(item) >= 0 ? list.filter((x) => x !== item) : list.concat([item]);
}

/** The synthetic patient: story, bedside impression, observations and results */
function PatientCard({ c, number }: { c: SepsisCase; number: number }) {
  const graph = useGraph();
  const o = c.obs;
  const rows: [string, string][] = [
    ['Temperature', `${o.tempC.toFixed(1)} °C (${toFahrenheit(o.tempC).toFixed(1)} °F)`],
    ['Heart rate', `${o.heartRate} per minute`],
    ['Respiratory rate', `${o.respRate} per minute`],
    ['Blood pressure', `${o.systolic}/${o.diastolic} mmHg`],
    ['Oxygen saturation', `${o.spo2}% on ${o.onOxygen ? 'oxygen' : 'air'}${o.spo2Scale === 2 ? ' (prescribed target 88–92%)' : ''}`],
    ['Mental state', `${CONSCIOUSNESS_LABEL[o.consciousness]}; Glasgow Coma Scale ${o.gcs} of 15`],
    ['White cell count', o.wbc !== null ? `${o.wbc} ×10⁹/L${o.bandsPercent !== null ? `, ${o.bandsPercent}% immature forms` : ''}` : 'not measured'],
    ['Lactate', o.lactate !== null ? `${o.lactate} mmol/L` : 'not measured'],
  ];
  if (o.paco2 !== null) rows.push(['Arterial PaCO2', `${o.paco2} mmHg`]);
  return (
    <section className={`mt-3 ${PANEL}`} aria-labelledby="sst-patient">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="sst-patient" className="text-base font-semibold text-white">Patient {number}: {c.title}</h2>
        <span className="rounded border border-slate-600 px-1.5 py-0.5 text-[11px] text-slate-300">{SETTING_LABEL[c.setting]}</span>
      </div>
      <p className="mt-1 text-xs text-amber-200">Invented patient. Education only; not for patient care.</p>
      <p className="mt-2 text-sm leading-relaxed text-slate-200"><LinkedText text={c.history} graph={graph} /></p>
      <p className="mt-2 text-sm leading-relaxed text-slate-200"><span className="text-slate-400">At the bedside: </span><LinkedText text={c.lookAndFeel} graph={graph} /></p>
      <h3 className={`mt-3 ${HEADING}`}>Observations and results</h3>
      <dl className="mt-1 grid grid-cols-1 gap-x-4 text-sm sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 border-b border-slate-700/70 py-1">
            <dt className="text-slate-400">{k}</dt>
            <dd className="text-right font-medium text-slate-100">{v}</dd>
          </div>
        ))}
      </dl>
      {c.otherResults.length > 0 && (
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-slate-200">{c.otherResults.map((t) => <li key={t}>{t}</li>)}</ul>
      )}
    </section>
  );
}

/** One criteria-based rule (SIRS or qSOFA): tick boxes before checking, the rule's verdict after */
function CriteriaRule<Id extends string>({ title, origin, cutoff, ids, labels, ticked, onToggle, checked, result, positive, score, wrong, note }: {
  title: string; origin: string; cutoff: string; ids: Id[]; labels: Record<Id, string>; ticked: Id[]; onToggle: (id: Id) => void;
  checked: boolean; result: Criterion<Id>[]; positive: boolean; score: number; wrong: Id[]; note?: string;
}) {
  return (
    <fieldset className="rounded-lg border border-slate-700 bg-slate-900/50 p-2.5">
      <legend className="px-1 text-sm font-semibold text-white">{title}</legend>
      <p className="text-xs text-slate-400">{origin}. Positive at {cutoff}. Tick each criterion this patient meets.</p>
      <div className="mt-2 space-y-1.5">
        {ids.map((id) => {
          const on = ticked.indexOf(id) >= 0;
          const r = result.filter((x) => x.id === id)[0];
          const bad = checked && wrong.indexOf(id) >= 0;
          return (
            <label key={id} className={`${OPTION} ${!checked ? (on ? 'cursor-pointer border-sky-400 bg-sky-500/10' : 'cursor-pointer border-slate-600 bg-slate-900/60 hover:border-slate-400') : bad ? 'border-rose-400/60 bg-rose-500/10' : 'border-slate-600 bg-slate-900/60'}`}>
              <input type="checkbox" className={INPUT} checked={on} disabled={checked} onChange={() => onToggle(id)} />
              <span className="min-w-0">
                <span className="text-slate-100">{labels[id]}</span>
                {checked && (
                  <span className="block text-xs text-slate-300">
                    {r.met === null ? 'Cannot be judged' : r.met ? 'Met' : 'Not met'}: {r.detail}.{' '}
                    <span className={bad ? 'text-rose-200' : 'text-emerald-200'}>{bad ? (on ? '✗ You ticked it.' : '✗ You did not tick it.') : '✓ Your answer matches.'}</span>
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
      {checked && (
        <p className="mt-2 text-sm text-slate-100">
          <strong>{title}: {score} of {ids.length}, {positive ? 'positive' : 'negative'}.</strong>{note ? ` ${note}` : ''}
        </p>
      )}
    </fieldset>
  );
}

function News2Chart() {
  const rows: [string, string][] = [
    ['Respiratory rate (per minute)', describeBands(NEWS2_RESP_BANDS)],
    ['Oxygen saturation, scale 1 (%)', describeBands(NEWS2_SPO2_SCALE1_BANDS)],
    ['Oxygen saturation, scale 2 (%), only with a prescribed 88–92% target', `${describeBands(NEWS2_SPO2_SCALE2_LOW_BANDS)}; 93 or more on air: 0; on oxygen ${describeBands(NEWS2_SPO2_SCALE2_ON_OXYGEN_BANDS, 1, 93)}`],
    ['Air or oxygen', `air: 0; oxygen: ${NEWS2_OXYGEN_POINTS}`],
    ['Systolic blood pressure (mmHg)', describeBands(NEWS2_SYSTOLIC_BANDS)],
    ['Pulse (per minute)', describeBands(NEWS2_PULSE_BANDS)],
    ['Consciousness', `alert: 0; new confusion, or responds only to voice or pain, or unresponsive: ${NEWS2_NOT_ALERT_POINTS}`],
    ['Temperature (°C)', describeBands(NEWS2_TEMP_BANDS, 0.1)],
  ];
  return (
    <details className="mt-2 text-sm">
      <summary className={`cursor-pointer text-sky-200 ${FOCUS}`}>Show the NEWS2 scoring chart</summary>
      <dl className="mt-1 space-y-1.5">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-slate-300">{k}</dt>
            <dd className="text-slate-100">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-1.5 text-xs text-slate-400">Each line reads &ldquo;value: points&rdquo;. Add the seven scores (one saturation scale only).</p>
    </details>
  );
}

function RuleFlags({ s }: { s: Screen }) {
  const flags = flagsOf(s);
  return (
    <ul className="mt-2 grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-3">
      {RULE_IDS.map((r) => (
        <li key={r} className={`rounded-lg border p-2 ${flags[r] ? 'border-amber-400/70 bg-amber-500/10' : 'border-slate-600 bg-slate-900/50'}`}>
          <span className="block font-semibold text-white">{RULE_NAME[r]}</span>
          <span className="block text-slate-200">
            {r === 'sirs' ? `${s.sirs.score} of 4` : r === 'qsofa' ? `${s.qsofa.score} of 3` : `aggregate ${s.news2.total}, ${NEWS2_BAND_SHORT[s.news2.band]}`}: {flags[r] ? 'flags this patient' : 'does not flag'}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function SepsisScreeningTrainer() {
  const graph = useGraph();
  const uid = useId();
  const [caseId, setCaseId] = useState(SEPSIS_CASES[0].id);
  const [phase, setPhase] = useState<Phase>('screen');
  const [sirsTicks, setSirsTicks] = useState<SirsCriterionId[]>([]);
  const [qsofaTicks, setQsofaTicks] = useState<QsofaCriterionId[]>([]);
  const [band, setBand] = useState<News2Band | null>(null);
  const [judgement, setJudgement] = useState<Judgement | null>(null);
  const [priorities, setPriorities] = useState<PriorityId[]>([]);
  const [finished, setFinished] = useState<string[]>([]);
  const [best, setBest] = useState<BestScores>({});
  const stepRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    try { setBest(parseBest(window.localStorage.getItem(STORAGE_KEY))); } catch { /* storage unavailable: nothing is kept */ }
  }, []);
  // after a step is submitted, move keyboard and screen-reader focus to the heading of what appeared
  useEffect(() => {
    if (moved.current) { stepRef.current?.focus(); moved.current = false; }
  }, [phase, caseId]);

  const c = CASE_BY_ID[caseId];
  const index = SEPSIS_CASES.indexOf(c);
  const s = useMemo(() => screen(c.obs), [c]);
  const answers = { screen: { sirs: sirsTicks, qsofa: qsofaTicks, news2Band: band }, judgement, priorities };
  const grade: CaseGrade = gradeCase(c, answers);
  const tally = useMemo(() => tallyRules(SEPSIS_CASES.filter((x) => finished.indexOf(x.id) >= 0)), [finished]);
  const checked = phase !== 'screen';

  const load = (id: string) => {
    setCaseId(id); setPhase('screen'); setSirsTicks([]); setQsofaTicks([]); setBand(null); setJudgement(null); setPriorities([]);
    moved.current = true;
  };
  const go = (p: Phase) => { moved.current = true; setPhase(p); };
  const finish = () => {
    go('debrief');
    setFinished((f) => (f.indexOf(c.id) >= 0 ? f : f.concat([c.id])));
    const next = recordBest(best, c.id, grade.points);
    if (next !== best) {
      setBest(next);
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* private browsing or a full store: not kept */ }
    }
  };

  const selectId = `${uid}-case`;
  const bandName = `${uid}-band`;
  const judgementName = `${uid}-judgement`;
  const titleOf = (id: string) => CASE_BY_ID[id].title;

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-4xl p-3 sm:p-4">
        <header>
          <p className="max-w-3xl text-sm text-slate-300">
            <LinkedText text="Nine invented patients, seen before hospital, in the emergency department and on the ward. For each one: apply three published screening rules, decide whether [[cond.sepsis|sepsis]] is likely, then choose what should happen in the first hour. The feedback shows what each rule catches and misses. Background: [[proc.sepsis-screening]] and [[proc.sepsis-bundle]]." graph={graph} />
          </p>
          <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-sm text-amber-100">{BANNER}</p>
          <p className="mt-2 text-xs text-slate-400">The trainer has no boxes to type in, so no real patient details can be entered. It gives no antibiotic choices, doses or fluid volumes.</p>
        </header>

        <nav className="mt-3 flex flex-wrap items-end gap-2" aria-label="Choose a patient">
          <div className="min-w-0 flex-1 basis-56">
            <label htmlFor={selectId} className={`block ${HEADING}`}>Patient</label>
            <select
              id={selectId} value={caseId} onChange={(e) => load(e.target.value)}
              className={`mt-1 min-h-[44px] w-full rounded-lg border border-slate-600 bg-slate-900 px-2 py-1.5 text-sm text-slate-100 ${FOCUS}`}
            >
              {SEPSIS_CASES.map((x, i) => (
                <option key={x.id} value={x.id}>
                  {i + 1}. {x.title} ({SETTING_LABEL[x.setting]}){best[x.id] !== undefined ? `: best ${best[x.id]} of ${maxPointsOf(x)}` : ''}
                </option>
              ))}
            </select>
          </div>
          <Button variant="outline" disabled={index === 0} onClick={() => load(SEPSIS_CASES[index - 1].id)}>Previous</Button>
          <Button variant="outline" disabled={index === SEPSIS_CASES.length - 1} onClick={() => load(SEPSIS_CASES[index + 1].id)}>Next</Button>
        </nav>

        <PatientCard c={c} number={index + 1} />

        <section className={`mt-3 ${PANEL}`} aria-labelledby="sst-step1">
          <h2 id="sst-step1" ref={phase === 'screen' ? stepRef : undefined} tabIndex={-1} className="text-base font-semibold text-white outline-none">Step 1 of 3: apply the three rules</h2>
          <p className="mt-1 text-xs text-slate-400">Work each rule out from the observations above. A measurement that was not taken cannot be ticked. Education only.</p>
          <div className="mt-2 space-y-3">
            <CriteriaRule
              title={RULE_NAME.sirs} origin={RULE_ORIGIN.sirs} cutoff={`${SIRS_POSITIVE_AT} or more of 4`} ids={SIRS_IDS} labels={SIRS_LABEL}
              ticked={sirsTicks} onToggle={(id) => setSirsTicks((t) => toggle(t, id))} checked={checked}
              result={s.sirs.criteria} positive={s.sirs.positive} score={s.sirs.score} wrong={grade.screen.sirsWrong}
              note={s.sirs.incomplete ? 'Incomplete: the white cell count is not available yet, so the true count could be one higher.' : undefined}
            />
            <CriteriaRule
              title={RULE_NAME.qsofa} origin={RULE_ORIGIN.qsofa} cutoff={`${QSOFA_POSITIVE_AT} or more of 3`} ids={QSOFA_IDS} labels={QSOFA_LABEL}
              ticked={qsofaTicks} onToggle={(id) => setQsofaTicks((t) => toggle(t, id))} checked={checked}
              result={s.qsofa.criteria} positive={s.qsofa.positive} score={s.qsofa.score} wrong={grade.screen.qsofaWrong}
            />
            <fieldset className="rounded-lg border border-slate-700 bg-slate-900/50 p-2.5">
              <legend className="px-1 text-sm font-semibold text-white">{RULE_NAME.news2}</legend>
              <p className="text-xs text-slate-400">{RULE_ORIGIN.news2}. Seven observations each score 0 to 3. Add them up and choose the band.</p>
              <News2Chart />
              <div className="mt-2 space-y-1.5" role="radiogroup" aria-label="NEWS2 band for this patient">
                {NEWS2_BANDS.map((b) => {
                  const on = band === b;
                  const right = checked && s.news2.band === b;
                  const wrong = checked && on && !right;
                  return (
                    <label key={b} className={`${OPTION} ${right ? 'border-emerald-400/60 bg-emerald-500/10' : wrong ? 'border-rose-400/60 bg-rose-500/10' : on ? 'border-sky-400 bg-sky-500/10' : 'border-slate-600 bg-slate-900/60'} ${checked ? '' : 'cursor-pointer hover:border-slate-400'}`}>
                      <input type="radio" name={bandName} className={INPUT} checked={on} disabled={checked} onChange={() => setBand(b)} />
                      <span className="text-slate-100">{NEWS2_BAND_LABEL[b]}{right ? (on ? ' ✓ (your answer)' : ' ✓ (the chart gives this)') : wrong ? ' ✗ (your answer)' : ''}</span>
                    </label>
                  );
                })}
              </div>
              {checked && (
                <div className="mt-2 text-sm">
                  <table className="w-full text-left">
                    <caption className="sr-only">NEWS2 score for this patient, one row for each observation</caption>
                    <thead className="text-xs text-slate-400">
                      <tr><th scope="col" className="py-1 font-normal">Observation</th><th scope="col" className="py-1 font-normal">Value</th><th scope="col" className="py-1 text-right font-normal">Score</th></tr>
                    </thead>
                    <tbody>
                      {s.news2.parts.map((p) => (
                        <tr key={p.id} className="border-t border-slate-700/70">
                          <th scope="row" className="py-1 pr-2 font-normal text-slate-300">{p.label}</th>
                          <td className="py-1 pr-2 text-slate-100">{p.value}</td>
                          <td className={`py-1 text-right font-semibold ${p.points >= 3 ? 'text-rose-200' : p.points > 0 ? 'text-amber-200' : 'text-slate-300'}`}>{p.points}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="mt-2 text-slate-100">
                    <strong>NEWS2: aggregate {s.news2.total}, {NEWS2_BAND_SHORT[s.news2.band]}.</strong>{' '}
                    The report attaches {NEWS2_BAND_RESPONSE[s.news2.band]} to this band.
                    {band === null ? ' You did not choose a band.' : ''}
                  </p>
                </div>
              )}
            </fieldset>
          </div>
          {!checked && (
            <div className="mt-3">
              <Button onClick={() => go('decide')}>Check my answers</Button>
            </div>
          )}
          <div aria-live="polite">
            {checked && (
              <>
                <p className="mt-3 text-sm text-slate-100">Rules worked out correctly: {grade.screen.points} of {grade.screen.maxPoints}.</p>
                <RuleFlags s={s} />
                <p className="mt-1.5 text-xs text-slate-400">
                  A rule &ldquo;flags&rdquo; at: SIRS criteria {RULE_FLAG_RULE.sirs}; qSOFA {RULE_FLAG_RULE.qsofa}; NEWS2 {RULE_FLAG_RULE.news2}. A flag is a prompt to look harder, not a diagnosis.
                </p>
              </>
            )}
          </div>
        </section>

        {checked && (
          <section className={`mt-3 ${PANEL}`} aria-labelledby="sst-step2">
            <h2 id="sst-step2" ref={phase === 'decide' ? stepRef : undefined} tabIndex={-1} className="text-base font-semibold text-white outline-none">Step 2 of 3: your judgement</h2>
            <p className="mt-1 text-xs text-slate-400">Use the whole picture: the story, the bedside impression, the numbers and what the rules said. Education only.</p>
            <fieldset className="mt-2">
              <legend className="text-sm text-slate-200">What is the best reading of this patient?</legend>
              <div className="mt-1.5 space-y-1.5">
                {JUDGEMENTS.map((j) => {
                  const on = judgement === j;
                  const done = phase === 'debrief';
                  const right = done && c.answer === j;
                  const wrong = done && on && !right;
                  return (
                    <label key={j} className={`${OPTION} ${right ? 'border-emerald-400/60 bg-emerald-500/10' : wrong ? 'border-rose-400/60 bg-rose-500/10' : on ? 'border-sky-400 bg-sky-500/10' : 'border-slate-600 bg-slate-900/60'} ${done ? '' : 'cursor-pointer hover:border-slate-400'}`}>
                      <input type="radio" name={judgementName} className={INPUT} checked={on} disabled={done} onChange={() => setJudgement(j)} />
                      <span className="text-slate-100">{JUDGEMENT_LABEL[j]}{right ? (on ? ' ✓ (your answer)' : ' ✓ (teaching answer)') : wrong ? ' ✗ (your answer)' : ''}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <h2 className="mt-4 text-base font-semibold text-white">Step 3 of 3: the first hour</h2>
            <fieldset className="mt-1">
              <legend className="text-sm text-slate-200">Tick what should happen for this patient in the first hour of care. Leave out what does not fit. {c.setting === 'prehospital' ? 'Some of it will happen at the hospital; choose what you would set in motion.' : ''}</legend>
              <div className="mt-1.5 grid grid-cols-1 gap-1.5 md:grid-cols-2">
                {PRIORITY_IDS.map((p) => {
                  const on = priorities.indexOf(p) >= 0;
                  const done = phase === 'debrief';
                  return (
                    <label key={p} className={`${OPTION} ${on ? 'border-sky-400 bg-sky-500/10' : 'border-slate-600 bg-slate-900/60'} ${done ? '' : 'cursor-pointer hover:border-slate-400'}`}>
                      <input type="checkbox" className={INPUT} checked={on} disabled={done} onChange={() => setPriorities((l) => toggle(l, p))} />
                      <span className="text-slate-100">{PRIORITY_LABEL[p]}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            {phase === 'decide' && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button disabled={judgement === null} onClick={finish}>See the debrief</Button>
                {judgement === null && <span className="text-xs text-slate-400">Choose a reading of the patient first. It is fine to tick no first-hour actions.</span>}
              </div>
            )}
          </section>
        )}

        {phase === 'debrief' && (
          <section className={`mt-3 ${PANEL}`} aria-labelledby="sst-debrief">
            <h2 id="sst-debrief" ref={stepRef} tabIndex={-1} className="text-base font-semibold text-white outline-none">Debrief</h2>
            <p role="status" className="mt-1 text-sm text-slate-100">
              <strong>{grade.points} of {grade.maxPoints} points.</strong>
              <span className="text-slate-400"> Rules {grade.screen.points} of {grade.screen.maxPoints}, judgement {grade.judgementRight ? POINTS_JUDGEMENT : 0} of {POINTS_JUDGEMENT}, first hour {grade.priorities.points} of {grade.priorities.maxPoints}. The points belong to this trainer&rsquo;s script, not to any standard.</span>
            </p>

            <h3 className={`mt-3 ${HEADING}`}>The teaching answer</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-200">
              <strong className="text-white">{JUDGEMENT_SHORT[c.answer]}. {grade.judgementRight ? 'You read it the same way.' : judgement ? `You chose: ${JUDGEMENT_SHORT[judgement]}.` : ''}</strong>{' '}
              <LinkedText text={c.answerWhy} graph={graph} />
            </p>

            <h3 className={`mt-3 ${HEADING}`}>What the rules did</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-200"><LinkedText text={c.rulesLesson} graph={graph} /></p>

            <h3 className={`mt-3 ${HEADING}`}>The first hour, item by item</h3>
            <ul className="mt-1 space-y-1.5">
              {grade.priorities.items.map((i) => (
                <li key={i.id} className={`rounded-lg border p-2 text-sm ${OUTCOME_CLASS[i.outcome]}`}>
                  <span className="font-semibold text-white">{PRIORITY_LABEL[i.id]}</span>
                  <span className="block text-xs text-slate-300">{VERDICT_LABEL[i.verdict]}. {OUTCOME_TEXT[i.outcome]}.</span>
                  <span className="mt-0.5 block text-slate-200"><LinkedText text={i.why} graph={graph} /></span>
                </li>
              ))}
            </ul>

            <h3 className={`mt-3 ${HEADING}`}>What to take from this patient</h3>
            <div className="mt-1 text-sm text-slate-200"><LinkedBullets items={c.lessons} graph={graph} /></div>
            <NodeChips ids={c.links} graph={graph} label="Pages for this patient" />
            <p className="mt-3 text-xs text-slate-400">Teaching feedback on an invented patient. Real decisions follow local sepsis pathways and senior advice.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {index < SEPSIS_CASES.length - 1 && <Button onClick={() => load(SEPSIS_CASES[index + 1].id)}>Next patient</Button>}
              <Button variant="outline" onClick={() => load(c.id)}>Try this patient again</Button>
            </div>
          </section>
        )}

        <section className={`mt-3 ${PANEL}`} aria-labelledby="sst-tally">
          <h2 id="sst-tally" className="text-base font-semibold text-white">What each rule caught and missed</h2>
          {finished.length === 0 ? (
            <p className="mt-1 text-sm text-slate-300">This fills in as you finish patients, so that it does not give the answers away.</p>
          ) : (
            <>
              <p className="mt-1 text-sm text-slate-300">
                Across the {finished.length} of {SEPSIS_CASES.length} patients you have finished in this visit. &ldquo;Sepsis&rdquo; here means the trainer&rsquo;s teaching answer.
              </p>
              <ul className="mt-2 space-y-2 text-sm">
                {tally.map((t) => {
                  const list = (ids: string[]) => (ids.length ? ids.map(titleOf).join('; ') : 'none');
                  return (
                    <li key={t.rule} className="rounded-lg border border-slate-700 bg-slate-900/50 p-2">
                      <span className="font-semibold text-white">{RULE_NAME[t.rule]}</span>
                      <dl className="mt-1 space-y-0.5">
                        <div><dt className="inline text-emerald-200">Flagged, sepsis ({t.caught.length}): </dt><dd className="inline text-slate-200">{list(t.caught)}</dd></div>
                        <div><dt className="inline text-rose-200">Did not flag, sepsis ({t.missed.length}): </dt><dd className="inline text-slate-200">{list(t.missed)}</dd></div>
                        <div><dt className="inline text-amber-200">Flagged, not sepsis ({t.falseAlarms.length}): </dt><dd className="inline text-slate-200">{list(t.falseAlarms)}</dd></div>
                        <div><dt className="inline text-slate-400">Did not flag, not sepsis ({t.quiet.length}): </dt><dd className="inline text-slate-200">{list(t.quiet)}</dd></div>
                      </dl>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-xs text-slate-400">
                These counts describe nine patients written to show each rule failing. They say nothing about how often the rules are right in real populations.
              </p>
            </>
          )}
        </section>

        <section className={`mt-3 ${PANEL}`} aria-labelledby="sst-about">
          <h2 id="sst-about" className="text-base font-semibold text-white">About the rules and the first hour</h2>
          <div className="mt-1 text-sm text-slate-200"><LinkedBullets items={GENERAL_LESSONS} graph={graph} /></div>
          {RULE_IDS.map((r) => (
            <details key={r} className="mt-2 text-sm">
              <summary className={`cursor-pointer text-slate-200 ${FOCUS}`}>{RULE_NAME[r]}: what it reads and where it fails</summary>
              <p className="mt-1 text-xs text-slate-400">{RULE_ORIGIN[r]}.</p>
              <div className="mt-1 text-slate-300"><LinkedBullets items={RULE_NOTES[r]} graph={graph} /></div>
            </details>
          ))}
          <details className="mt-2 text-sm">
            <summary className={`cursor-pointer text-slate-200 ${FOCUS}`}>What each first-hour action is for</summary>
            <dl className="mt-1 space-y-1.5">
              {PRIORITY_IDS.map((p) => (
                <div key={p}>
                  <dt className="text-slate-100">{PRIORITY_LABEL[p]}</dt>
                  <dd className="text-slate-300"><LinkedText text={PRIORITY_WHY[p]} graph={graph} /></dd>
                </div>
              ))}
            </dl>
          </details>
          <details className="mt-2 text-sm">
            <summary className={`cursor-pointer text-slate-200 ${FOCUS}`}>What this trainer leaves out</summary>
            <div className="mt-1 text-slate-300"><LinkedBullets items={MODEL_LIMITS} graph={graph} /></div>
          </details>
        </section>

        <NodeChips ids={RELATED_PAGES} graph={graph} label="Related pages" />
        <footer className="mt-6 border-t border-slate-700 pt-3 text-xs text-slate-400">
          <p>Education only. {BANNER} Screening rules, thresholds and sepsis pathways differ between services; follow your own.</p>
          <p className="mt-1">
            Sources: {SOURCES.map((id) => SOURCE_BY_ID[id]).filter(Boolean).map((src) => `${src.title} (${src.where})`).join('; ')}.
            The SIRS criteria (1992) and NEWS2 (2017) are named above; neither document is in this app&rsquo;s source register yet.
          </p>
        </footer>
      </div>
    </div>
  );
}

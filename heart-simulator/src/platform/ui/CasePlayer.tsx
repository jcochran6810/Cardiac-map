'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { IconBack, IconBell, IconCheck, IconChevron, IconClose, IconFlag, IconPerson, IconRotate } from '@/components/ui/icons';
import { plainText } from '@/platform/knowledge/markup';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import { systemOf, useProgressStore } from '@/platform/learning/progress';
import { QUALITY_LABEL, SCOPE_NOTE, scoreCaseRun, scoreDecision, seededRandom, type CaseQuality, type DecisionScore } from '@/platform/learning/scoring';
import type { CaseStage, CaseVitals, ModuleCase } from '@/platform/learning/types';
import type { PlatformRole, SystemId } from '@/platform/registry/types';
import { usePlatformStore } from '@/store/usePlatformStore';
import { BTN_PRIMARY, Bar, CARD, FOCUS, OVERLINE, chipClass, newSeed, roleLabel, useFocusOnChange } from './CoursePlayer';
import { LinkedBullets, LinkedText, NodeChips, NodeLink } from './LinkedText';
import { useGraph } from './useGraph';

const DIFFICULTY_LABEL: Record<1 | 2 | 3, string> = { 1: 'Foundation', 2: 'Applied', 3: 'Advanced' };
const SETTING_LABEL: Record<ModuleCase['setting'], string> = {
  prehospital: 'Prehospital', 'emergency department': 'Emergency department', ward: 'Ward', 'intensive care': 'Intensive care', clinic: 'Clinic',
};
const SETTINGS: ModuleCase['setting'][] = ['prehospital', 'emergency department', 'ward', 'intensive care', 'clinic'];

/** What each quality means, in words; the colour and the icon only repeat it */
const QUALITY_HINT: Record<CaseQuality, string> = {
  best: 'what an expert within scope does now',
  acceptable: 'reasonable, but not the first thing to do',
  poor: 'it delays or misses what matters',
  harmful: 'it makes the patient worse',
};
const QUALITY_TONE: Record<CaseQuality, { text: string; box: string }> = {
  best: { text: 'text-emerald-300', box: 'border-emerald-500/60 bg-emerald-500/5' },
  acceptable: { text: 'text-sky-300', box: 'border-sky-500/60 bg-sky-500/5' },
  poor: { text: 'text-amber-300', box: 'border-amber-500/60 bg-amber-500/5' },
  harmful: { text: 'text-rose-300', box: 'border-rose-500/60 bg-rose-500/5' },
};

function QualityIcon({ quality, size = 16 }: { quality: CaseQuality; size?: number }) {
  if (quality === 'best') return <IconCheck size={size} />;
  if (quality === 'acceptable') return <IconFlag size={size} />;
  if (quality === 'poor') return <IconBell size={size} />;
  return <IconClose size={size} />;
}

function QualityLabel({ decision }: { decision: DecisionScore }) {
  const tone = QUALITY_TONE[decision.counted];
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold ${tone.text}`}>
      <QualityIcon quality={decision.counted} />
      {decision.outOfScope && decision.quality !== 'harmful' ? 'Outside your scope — scored as a poor choice' : QUALITY_LABEL[decision.counted]}
    </span>
  );
}

export function SyntheticBanner({ review }: { review: ModuleCase['review'] }) {
  return (
    <p role="note" className="flex items-start gap-2 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
      <IconFlag size={14} className="shrink-0 mt-0.5" />
      <span>Synthetic patient for education.{review !== 'approved' ? ' Draft content — not yet reviewed by a clinician.' : ''}</span>
    </p>
  );
}

// ─── The list of cases ─────────────────────────────────────────────────────

/**
 * A module's cases as cards. They show the teaser, never the diagnosis (the case's title may name it, so it only
 * appears once the case has been played). With `onOpen` the shell decides what opening means; without it the case
 * plays in place.
 */
export function CaseList({ cases, system, onOpen }: {
  cases: ModuleCase[];
  system: SystemId;
  onOpen?: (caseId: string) => void;
}) {
  const role = usePlatformStore((s) => s.role);
  const progress = useProgressStore((s) => s.progress);
  const [setting, setSetting] = useState<ModuleCase['setting'] | 'all'>('all');
  const [mineOnly, setMineOnly] = useState(false);
  const [local, setLocal] = useState<string | null>(null);
  const all = useMemo(() => cases.filter((c) => c.system === system), [cases, system]);
  const settings = SETTINGS.filter((s) => all.some((c) => c.setting === s));
  const shown = all.filter((c) => (setting === 'all' || c.setting === setting) && (!mineOnly || c.roles.indexOf(role) !== -1));
  const records = systemOf(progress, system).cases;

  const playing = local ? all.filter((c) => c.id === local)[0] : undefined;
  if (playing) return <CasePlayer case={playing} onExit={() => setLocal(null)} />;

  return (
    <section className="w-full max-w-5xl mx-auto px-3 sm:px-4 py-4 text-sm text-slate-300" aria-labelledby="case-list-title">
      <h2 id="case-list-title" className="text-lg font-semibold text-white">Cases</h2>
      <div className="mt-2"><SyntheticBanner review={all.some((c) => c.review !== 'approved') ? 'draft' : 'approved'} /></div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div role="group" aria-label="Filter by setting" className="flex flex-wrap items-center gap-1.5">
          <span className={`${OVERLINE} mr-1`}>Setting</span>
          <button type="button" aria-pressed={setting === 'all'} onClick={() => setSetting('all')} className={chipClass(setting === 'all')}>All</button>
          {settings.map((s) => (
            <button key={s} type="button" aria-pressed={setting === s} onClick={() => setSetting(s)} className={chipClass(setting === s)}>{SETTING_LABEL[s]}</button>
          ))}
        </div>
        <button type="button" aria-pressed={mineOnly} onClick={() => setMineOnly((v) => !v)} className={chipClass(mineOnly)}>
          {mineOnly && <IconCheck size={12} />}
          <IconPerson size={12} />For my role ({roleLabel(role)})
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-400" aria-live="polite">
        {shown.length} of {all.length} cases shown.
        {mineOnly && shown.length === 0 && all.length > 0 ? ` None is written for ${roleLabel(role)}: turn the filter off to play one in another role.` : ''}
      </p>

      <ul className="mt-2 grid gap-3 md:grid-cols-2">
        {shown.map((c) => {
          const rec = records[c.id];
          const played = !!rec && rec.runs > 0;
          const headingId = `case-card-${c.id.replace(/[^a-z0-9]/gi, '-')}`;
          return (
            <li key={c.id} className={`${CARD} flex flex-col`}>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                <span className="px-2 py-0.5 rounded border border-slate-600 text-slate-200">{SETTING_LABEL[c.setting]}</span>
                <span>{DIFFICULTY_LABEL[c.difficulty]} (level {c.difficulty} of 3)</span>
                <span>· {c.stages.length} decisions</span>
              </div>
              <h3 id={headingId} className="mt-2 text-base font-semibold text-white leading-snug">{c.teaser}</h3>
              {played && <p className="mt-1 text-xs text-slate-400">Played: {c.title}</p>}
              <p className="mt-2 text-xs text-slate-400">
                <span className="text-slate-300 font-medium">Written for: </span>
                {c.roles.map((r) => roleLabel(r)).join(', ')}
                {c.roles.indexOf(role) === -1 ? ` — not ${roleLabel(role)}; you can still play it` : ''}
              </p>
              <div className="mt-3 flex-1" />
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 text-slate-300">
                  {played ? <><IconCheck size={14} className="text-emerald-300" />Best score {rec.best} of 100 · played {rec.runs} {rec.runs === 1 ? 'time' : 'times'}</> : 'Not played yet'}
                </span>
              </div>
              {played && <div className="mt-1"><Bar percent={rec.best} tone={rec.best >= 80 ? 'emerald' : rec.best >= 50 ? 'sky' : 'amber'} /></div>}
              <div className="mt-3">
                <button
                  type="button"
                  className={`${BTN_PRIMARY} w-full sm:w-auto`}
                  aria-describedby={headingId}
                  onClick={() => { if (onOpen) onOpen(c.id); else setLocal(c.id); }}
                >
                  {played ? 'Play again' : 'Start the case'}<IconChevron size={14} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ─── One case ──────────────────────────────────────────────────────────────

function Vitals({ vitals }: { vitals: CaseVitals }) {
  const items: { label: string; value: string; unit: string; note?: string }[] = [];
  if (vitals.hr !== undefined) items.push({ label: 'HR', value: String(vitals.hr), unit: '/min' });
  if (vitals.bp !== undefined) items.push({ label: 'BP', value: vitals.bp, unit: 'mmHg' });
  if (vitals.rr !== undefined) items.push({ label: 'RR', value: String(vitals.rr), unit: '/min' });
  if (vitals.spo2 !== undefined) items.push({ label: 'SpO2', value: String(vitals.spo2), unit: '%', note: vitals.on ? `on ${vitals.on}` : undefined });
  if (vitals.temp !== undefined) items.push({ label: 'Temp', value: String(vitals.temp), unit: '°C' });
  if (vitals.etco2 !== undefined) items.push({ label: 'EtCO2', value: String(vitals.etco2), unit: 'mmHg' });
  if (vitals.gcs !== undefined) items.push({ label: 'GCS', value: String(vitals.gcs), unit: 'of 15' });
  const other = vitals.other ?? [];
  if (!items.length && !other.length && !vitals.on) return null;
  return (
    <div className="mt-3">
      <h4 className={OVERLINE}>Vital signs</h4>
      {items.length > 0 && (
        <dl className="mt-1 grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {items.map((v) => (
            <div key={v.label} className="rounded-lg border border-slate-700 bg-slate-900/60 px-2.5 py-1.5">
              <dt className="text-[11px] uppercase tracking-wider text-slate-400">{v.label}</dt>
              <dd className="text-white">
                <span className="text-lg font-semibold tabular-nums">{v.value}</span>
                <span className="ml-1 text-xs text-slate-300">{v.unit}</span>
                {v.note && <span className="block text-xs text-slate-300 leading-tight">{v.note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {vitals.spo2 === undefined && vitals.on && <p className="mt-1.5 text-xs text-slate-300">Breathing: {vitals.on}</p>}
      {other.length > 0 && (
        <ul className="mt-1.5 text-xs text-slate-300 space-y-0.5">
          {other.map((line, i) => <li key={i}>{line}</li>)}
        </ul>
      )}
    </div>
  );
}

function Results({ results, graph }: { results: NonNullable<CaseStage['results']>; graph: KnowledgeGraph }) {
  if (!results.length) return null;
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className={`${OVERLINE} text-left mb-1`}>Results so far</caption>
        <thead>
          <tr className="text-xs text-slate-400 border-b border-slate-700">
            <th scope="col" className="py-1.5 pr-3 font-medium">Test or finding</th>
            <th scope="col" className="py-1.5 pr-3 font-medium">Result</th>
            <th scope="col" className="py-1.5 font-medium">Note</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => (
            <tr key={i} className="border-b border-slate-800 align-top">
              <th scope="row" className="py-1.5 pr-3 font-normal text-slate-200">
                {r.id ? <NodeLink id={r.id} graph={graph}>{r.label}</NodeLink> : r.label}
              </th>
              <td className="py-1.5 pr-3 text-white tabular-nums">{r.value}</td>
              <td className="py-1.5 text-xs text-slate-400">{r.note ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * One case, stage by stage: read, choose, confirm, see what the choice was worth and what the best one was, go on.
 * The learner plays as the platform role; a choice outside that role's usual scope can still be made (the point is
 * to learn to call for it) and is marked and scored as poor.
 */
export default function CasePlayer({ case: c, onExit }: { case: ModuleCase; onExit: () => void }) {
  const graph = useGraph();
  const role = usePlatformStore((s) => s.role);
  const setRole = usePlatformStore((s) => s.setRole);
  const best = useProgressStore((s) => { const r = systemOf(s.progress, c.system).cases[c.id]; return r ? r.best : null; });
  /** the role the run is played as: fixed at the first confirmed decision */
  const [runRole, setRunRole] = useState<PlatformRole | null>(null);
  const [seed, setSeed] = useState(newSeed);
  /** confirmed choices, by stage: indices into the stage's own options */
  const [choices, setChoices] = useState<number[]>([]);
  const [stageIndex, setStageIndex] = useState(0);
  /** the option ticked but not confirmed yet (index as shown) */
  const [ticked, setTicked] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const headingRef = useFocusOnChange<HTMLHeadingElement>(`${c.id}|${seed}|${finished ? 'end' : stageIndex}`);

  const playRole = runRole ?? role;
  const stage: CaseStage | undefined = c.stages[stageIndex];
  // the options in a different order each run, so the best one is not learned by its place
  const order = useMemo(() => {
    if (!stage) return [];
    const rand = seededRandom(`${seed}|${c.id}|${stage.id}`);
    const idx = stage.options.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const t = idx[i];
      idx[i] = idx[j];
      idx[j] = t;
    }
    return idx;
  }, [c.id, seed, stage]);
  const titleOf = (id: string) => (graph.nodes[id] ? graph.nodes[id].title : undefined);

  const confirmed = choices[stageIndex] !== undefined;
  const decision = stage && confirmed ? scoreDecision(stage, stageIndex, choices[stageIndex], playRole) : null;

  useEffect(() => {
    const el = feedbackRef.current;
    if (!confirmed || !el) return;
    // the Confirm button has gone: keep the keyboard next to what replaced it
    el.focus({ preventScroll: true });
    if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }, [confirmed, stageIndex]);

  const confirm = () => {
    if (!stage || ticked === null || confirmed) return;
    if (!runRole) setRunRole(role);
    const next = choices.slice();
    next[stageIndex] = order[ticked];
    setChoices(next);
  };
  const advance = () => {
    setTicked(null);
    if (stageIndex + 1 < c.stages.length) {
      setStageIndex(stageIndex + 1);
      return;
    }
    useProgressStore.getState().recordCaseRun(c.system, c.id, scoreCaseRun(c, choices, playRole).score);
    setFinished(true);
  };
  const retry = () => {
    setChoices([]);
    setStageIndex(0);
    setTicked(null);
    setFinished(false);
    setRunRole(null);
    setSeed(newSeed());
  };

  const roleChips = (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Play this case as">
      <span className={`${OVERLINE} mr-1`}>Playing as</span>
      {c.roles.map((r) => (
        <button
          key={r}
          type="button"
          aria-pressed={playRole === r}
          aria-disabled={(runRole !== null && playRole !== r) || undefined}
          onClick={() => { if (runRole === null) setRole(r); }}
          className={`${chipClass(playRole === r)} ${runRole !== null && playRole !== r ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {playRole === r && <IconCheck size={12} />}{roleLabel(r)}
        </button>
      ))}
      {c.roles.indexOf(playRole) === -1 && (
        <span className={`${chipClass(true)} cursor-default`}><IconCheck size={12} />{roleLabel(playRole)} (your role)</span>
      )}
    </div>
  );

  const result = finished ? scoreCaseRun(c, choices, playRole) : null;

  return (
    <section className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-4 text-sm text-slate-300">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Button variant="outline" onClick={onExit}><IconBack size={14} />All cases</Button>
      </div>
      <SyntheticBanner review={c.review} />

      <div className="mt-3">
        {roleChips}
        <p className="mt-1 text-xs text-slate-400">
          {runRole !== null
            ? 'The role is fixed once the first decision is made. Retry the case to play it in another role.'
            : c.roles.indexOf(playRole) === -1
              ? `This case is written for ${c.roles.map((r) => roleLabel(r)).join(', ')}. Pick one of them, or play on as ${roleLabel(playRole)}.`
              : 'Scope of practice varies by place and employer: the role changes what counts as yours to do, never what the patient needs.'}
        </p>
      </div>

      {!finished && stage && (
        <>
          <div className="mt-4">
            <div className={OVERLINE}>
              {SETTING_LABEL[c.setting]} · {DIFFICULTY_LABEL[c.difficulty]} · decision {stageIndex + 1} of {c.stages.length}
              {best !== null ? ` · best score so far ${best} of 100` : ''}
            </div>
            <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-xl font-semibold text-white leading-snug focus:outline-none scroll-mt-4">{c.teaser}</h2>
          </div>

          <details className={`${CARD} mt-3 group`} open={stageIndex === 0}>
            <summary className={`cursor-pointer text-sm font-semibold text-white rounded-sm min-h-[28px] touch:min-h-[40px] flex items-center gap-2 ${FOCUS}`}>
              <IconPerson size={16} />The patient
            </summary>
            <div className="mt-2"><LinkedBullets items={c.patient} graph={graph} /></div>
          </details>

          <div className={`${CARD} mt-3`}>
            <h3 className="text-base font-semibold text-white">Now</h3>
            <div className="mt-2 space-y-2">
              {stage.situation.map((line, i) => (
                <p key={i} className="leading-relaxed text-slate-200"><LinkedText text={line} graph={graph} /></p>
              ))}
            </div>
            {stage.vitals && <Vitals vitals={stage.vitals} />}
            {stage.results && <Results results={stage.results} graph={graph} />}
          </div>

          <form className={`${CARD} mt-3`} onSubmit={(e) => { e.preventDefault(); confirm(); }}>
            <fieldset>
              <legend className="text-base font-semibold text-white leading-snug">
                <h3 className="inline"><LinkedText text={stage.question} graph={graph} /></h3>
              </legend>
              <div className="mt-3 space-y-2">
                {order.map((optionIndex, shown) => {
                  const o = stage.options[optionIndex];
                  const chosen = confirmed ? choices[stageIndex] === optionIndex : ticked === shown;
                  const isBest = confirmed && decision !== null && decision.best === optionIndex;
                  const tone = confirmed
                    ? (chosen && decision ? `${QUALITY_TONE[decision.counted].box} text-white` : isBest ? 'border-emerald-400 border-dashed text-white' : 'border-slate-700 text-slate-400')
                    : chosen ? 'border-sky-400 bg-sky-500/10 text-white' : 'border-slate-600 bg-slate-800/60 text-slate-100 hover:border-sky-400';
                  return (
                    <label
                      key={optionIndex}
                      className={`flex items-start gap-3 min-h-[52px] px-3 py-3 rounded-lg border ${tone} ${confirmed ? '' : 'cursor-pointer'} has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky-300`}
                    >
                      <input
                        type="radio"
                        name={`case-${c.id}-${stage.id}`}
                        className="mt-0.5 h-5 w-5 shrink-0 accent-sky-400"
                        checked={chosen}
                        disabled={confirmed && !chosen}
                        onChange={() => { if (!confirmed) setTicked(shown); }}
                      />
                      <span className="flex-1 min-w-0 text-sm leading-relaxed">
                        {plainText(o.text, titleOf)}
                        {confirmed && chosen && <span className="block mt-0.5 text-xs font-semibold text-slate-200">Your choice</span>}
                        {confirmed && !chosen && isBest && (
                          <span className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-emerald-300"><IconCheck size={12} />The best choice</span>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            {!confirmed && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button type="submit" className={BTN_PRIMARY} aria-disabled={ticked === null || undefined}>Confirm my choice</button>
                {ticked === null && <span className="text-xs text-slate-400">Choose one option, then confirm.</span>}
              </div>
            )}

            <div ref={feedbackRef} tabIndex={-1} aria-live="polite" className="scroll-mb-24 focus:outline-none">
              {decision && (
                <div className="mt-4">
                  <div className={`rounded-lg border p-3 ${QUALITY_TONE[decision.counted].box}`}>
                    <p className="text-sm">
                      <QualityLabel decision={decision} />
                      <span className="text-slate-300"> — {decision.outOfScope && decision.quality !== 'harmful' ? 'the action itself was not the problem' : QUALITY_HINT[decision.counted]}.</span>
                    </p>
                    {decision.outOfScope && (
                      <p className="mt-1.5 flex items-start gap-1.5 text-sm text-amber-200">
                        <IconFlag size={14} className="shrink-0 mt-0.5" />
                        <span>{SCOPE_NOTE} You are playing as {roleLabel(playRole)}.</span>
                      </p>
                    )}
                    <p className="mt-1.5 text-sm text-slate-200 leading-relaxed"><LinkedText text={stage.options[decision.choice].feedback} graph={graph} /></p>
                  </div>
                  {decision.choice !== decision.best && (
                    <div className="mt-2 rounded-lg border border-emerald-500/60 bg-emerald-500/5 p-3">
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-300"><IconCheck size={16} />The best choice was</p>
                      <p className="mt-1 text-sm text-white leading-relaxed">{plainText(stage.options[decision.best].text, titleOf)}</p>
                      <p className="mt-1.5 text-sm text-slate-200 leading-relaxed"><LinkedText text={stage.options[decision.best].feedback} graph={graph} /></p>
                    </div>
                  )}
                  <div className="mt-2 rounded-lg border border-slate-600 bg-slate-900/60 p-3">
                    <h4 className={OVERLINE}>What happens next</h4>
                    <p className="mt-1 text-sm text-slate-200 leading-relaxed"><LinkedText text={stage.after} graph={graph} /></p>
                    {decision.choice !== decision.best && <p className="mt-1 text-xs text-slate-400">The case goes on as if the best choice had been made.</p>}
                  </div>
                  <button type="button" className={`${BTN_PRIMARY} mt-3`} onClick={advance}>
                    {stageIndex + 1 < c.stages.length ? 'Continue' : 'See the debrief'}<IconChevron size={14} />
                  </button>
                </div>
              )}
            </div>
          </form>
        </>
      )}

      {finished && result && (
        <div className="mt-4">
          <div className={OVERLINE}>Debrief · {SETTING_LABEL[c.setting]} · played as {roleLabel(playRole)}</div>
          <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-xl font-semibold text-white leading-snug focus:outline-none scroll-mt-4">{c.title}</h2>

          <div className={`${CARD} mt-3`} aria-live="polite">
            <p className="text-white">
              <span className="text-3xl font-semibold tabular-nums">{result.score}</span>
              <span className="ml-1.5 text-sm text-slate-300">of 100</span>
            </p>
            <div className="mt-2"><Bar percent={result.score} tone={result.score >= 80 ? 'emerald' : result.score >= 50 ? 'sky' : 'amber'} /></div>
            <p className="mt-2 text-sm">
              {result.counts.best} best, {result.counts.acceptable} acceptable, {result.counts.poor} poor and {result.counts.harmful} harmful
              {' '}of {c.stages.length} decisions{result.counts.outOfScope > 0 ? ` (${result.counts.outOfScope} outside your role's usual scope)` : ''}.
              {best !== null ? ` Your best score on this case: ${best} of 100.` : ''}
            </p>
          </div>

          <div className={`${CARD} mt-3`}>
            <h3 className="text-base font-semibold text-white">Diagnosis</h3>
            <p className="mt-1.5 text-slate-200 leading-relaxed"><LinkedText text={c.debrief.diagnosis} graph={graph} /></p>
            <h3 className="mt-4 text-base font-semibold text-white">Points to remember</h3>
            <div className="mt-1.5"><LinkedBullets items={c.debrief.points} graph={graph} /></div>
            {c.debrief.pitfalls.length > 0 && (
              <>
                <h3 className="mt-4 text-base font-semibold text-white">Pitfalls</h3>
                <div className="mt-1.5"><LinkedBullets items={c.debrief.pitfalls} graph={graph} /></div>
              </>
            )}
          </div>

          <div className={`${CARD} mt-3`}>
            <h3 className="text-base font-semibold text-white">Your decisions</h3>
            <p className="mt-0.5 text-xs text-slate-400">Harmful and poor choices first: they are the ones to look at again.</p>
            <ol className="mt-2 space-y-2">
              {result.debrief.map((d) => {
                const st = c.stages[d.stage];
                return (
                  <li key={d.stageId} className={`rounded-lg border p-3 ${QUALITY_TONE[d.counted].box}`}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-xs">
                      <span className="text-slate-400">Decision {d.stage + 1}: {plainText(st.question, titleOf)}</span>
                      <QualityLabel decision={d} />
                    </div>
                    <p className="mt-1 text-sm text-white leading-relaxed">You chose: {plainText(d.text, titleOf)}</p>
                    {d.note && <p className="mt-1 text-xs text-amber-200">{d.note}</p>}
                    {d.choice !== d.best && <p className="mt-1 text-xs text-slate-300">Best: {plainText(st.options[d.best].text, titleOf)}</p>}
                  </li>
                );
              })}
            </ol>
          </div>

          <NodeChips ids={c.refs} graph={graph} label="Read about this case" />

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={BTN_PRIMARY} onClick={retry}><IconRotate size={14} />Retry the case</button>
            <Button variant="outline" onClick={onExit}>Back to cases</Button>
          </div>
        </div>
      )}
    </section>
  );
}

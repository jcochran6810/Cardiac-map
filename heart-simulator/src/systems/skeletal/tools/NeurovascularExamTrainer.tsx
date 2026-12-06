'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  ACTION_INFO, ACTION_ORDER, CASE_BY_ID, CATEGORY_LABEL, CATEGORY_ORDER, CHECK_BY_ID, GRADE_LABEL, NV_CASES, POINTS_ACTION,
  POINTS_CHECKS, POINTS_STATUS, STATUS_INFO, STATUS_ORDER, STORAGE_KEY,
  abnormalChecks, casePercent, changesSince, checksFor, findingFor, parseProgress, recordBest, scoreAttempt,
  type ActionId, type AttemptResult, type Dressing, type FindingFlag, type InjurySite, type Limb, type LimbStatus, type NvCase,
  type Progress,
} from '../lib/neurovascularExam';

const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

// ── Drawing ──────────────────────────────────────────────────────────────────────────────────────────────────

/** Where each check's numbered marker sits (m) and the point on the limb it refers to (t), in viewBox units */
const SPOTS: Record<string, { m: [number, number]; t: [number, number] }> = {
  'arm.pain': { m: [30, 26], t: [0, 0] }, // target replaced by the injury site
  'arm.passive-stretch': { m: [75, 26], t: [182, 96] },
  'arm.pulse.radial': { m: [120, 26], t: [228, 91] },
  'arm.sens.radial': { m: [165, 26], t: [248, 82] },
  'arm.move.radial': { m: [210, 26], t: [260, 66] },
  'arm.move.median': { m: [255, 26], t: [274, 87] },
  'arm.sens.median': { m: [300, 26], t: [304, 86] },
  'arm.pulse.brachial': { m: [75, 176], t: [116, 114] },
  'arm.pulse.ulnar': { m: [120, 176], t: [228, 112] },
  'arm.color-temp': { m: [165, 176], t: [252, 108] },
  'arm.move.ulnar': { m: [210, 176], t: [284, 108] },
  'arm.crt': { m: [255, 176], t: [305, 98] },
  'arm.sens.ulnar': { m: [300, 176], t: [305, 118] },
  'leg.pain': { m: [30, 26], t: [0, 0] },
  'leg.passive-stretch': { m: [75, 26], t: [190, 86] },
  'leg.sens.superficial-peroneal': { m: [120, 26], t: [256, 82] },
  'leg.pulse.dorsalis-pedis': { m: [165, 26], t: [258, 70] },
  'leg.move.peroneal': { m: [210, 26], t: [262, 58] },
  'leg.sens.deep-peroneal': { m: [255, 26], t: [267, 50] },
  'leg.crt': { m: [300, 26], t: [273, 48] },
  'leg.pulse.popliteal': { m: [75, 176], t: [128, 121] },
  'leg.pulse.posterior-tibial': { m: [165, 176], t: [250, 114] },
  'leg.color-temp': { m: [210, 176], t: [267, 102] },
  'leg.move.tibial': { m: [255, 176], t: [275, 118] },
  'leg.sens.tibial': { m: [300, 176], t: [282, 84] },
};

const SITE_POINT: Record<InjurySite, [number, number]> = {
  'upper-arm': [64, 100], elbow: [120, 100], wrist: [230, 100], 'lower-leg': [190, 101], ankle: [248, 103],
};
/** The stretch of the limb a splint or cast covers, by injury site: [from x, to x] */
const DRESSING_SPAN: Record<InjurySite, [number, number]> = {
  'upper-arm': [12, 170], elbow: [60, 240], wrist: [150, 268], 'lower-leg': [70, 284], ankle: [140, 284],
};
const SITE_WORDS: Record<InjurySite, string> = {
  'upper-arm': 'the middle of the upper arm', elbow: 'the elbow', wrist: 'the wrist', 'lower-leg': 'the shin', ankle: 'the ankle',
};

const FLAG_WORD: Record<FindingFlag, string> = { ok: 'No concern', soft: 'Abnormal', hard: 'Abnormal: danger sign' };
/** A marker before the debrief is only "to do" or "done"; after it, it carries the model's flag */
type MarkerState = 'todo' | 'done' | FindingFlag;
const MARKER_COLOR: Record<MarkerState, string> = { todo: '#475569', done: '#0f766e', ok: '#0369a1', soft: '#b45309', hard: '#b91c1c' };
const MARKER_MARK: Record<MarkerState, string> = { todo: '', done: '✓', ok: '', soft: '!', hard: '!!' };
const flagMark = (flag: FindingFlag) => MARKER_MARK[flag];

function LimbDrawing({ limb, site, dressing, numbers, flags, selected, onPick }: {
  limb: Limb; site: InjurySite; dressing: Dressing | null;
  /** check id → its number in the list */
  numbers: Record<string, number>;
  /** check id → marker state */
  flags: Record<string, MarkerState>;
  selected: string | null;
  onPick: (id: string) => void;
}) {
  const skin = '#1e293b', line = '#cbd5e1', label = '#94a3b8';
  const [sx, sy] = SITE_POINT[site];
  const span = DRESSING_SPAN[site];
  const ids = Object.keys(numbers);
  const description = `Schematic ${limb === 'arm' ? 'arm, shoulder on the left and hand on the right, palm facing you' : 'leg seen from the side, hip on the left and foot on the right with the toes pointing up'}. The injury is at ${SITE_WORDS[site]}. ${dressing ? `A ${dressing} covers part of the limb.` : 'Nothing is on the limb.'} Numbered markers match the numbered check buttons below the drawing. A tick means checked; after the debrief one exclamation mark means abnormal and two mean a danger sign.`;
  return (
    <svg viewBox="0 0 320 202" className="h-auto w-full" role="img" aria-label={description}>
      <g fill={skin} stroke={line} strokeWidth={1.5} strokeLinejoin="round">
        {limb === 'arm' ? (<>
          <path d="M8 78 Q60 66 120 80 L120 120 Q60 134 8 126 Z" />
          <path d="M120 80 Q180 76 236 88 L236 114 Q180 124 120 120 Z" />
          <path d="M246 84 L258 62 Q264 57 267 65 L258 86 Z" />
          <rect x="236" y="82" width="38" height="40" rx="8" />
          {[83, 93, 103, 113].map((y) => <rect key={y} x="272" y={y} width="36" height="8" rx="4" />)}
        </>) : (<>
          <path d="M8 74 Q70 64 128 80 L128 122 Q70 136 8 130 Z" />
          <path d="M128 80 Q190 78 252 90 L252 116 Q190 126 128 122 Z" />
          <path d="M252 116 L252 90 L262 52 Q270 42 278 52 L283 100 Q285 123 268 123 Z" />
        </>)}
      </g>
      <g fontSize={8.5} fill={label}>
        {limb === 'arm'
          ? (<><text x="10" y="150">shoulder</text><text x="108" y="140">elbow</text><text x="262" y="140">hand</text></>)
          : (<><text x="10" y="152">hip</text><text x="116" y="142">knee</text><text x="288" y="118">sole</text></>)}
      </g>
      {dressing && (
        <g>
          <rect x={span[0]} y={limb === 'arm' ? 68 : 40} width={span[1] - span[0]} height={limb === 'arm' ? 66 : 94} rx="6" fill="#e2e8f0" fillOpacity={0.14} stroke="#e2e8f0" strokeWidth={1.2} strokeDasharray="5 3" />
          <text x={span[0] + 5} y={131} fontSize={8.5} fill="#e2e8f0">{dressing}</text>
        </g>
      )}
      {/* the injury */}
      <path d={`M${sx} ${sy - 17} l-5 8 l9 6 l-8 7 l6 9`} fill="none" stroke="#fbbf24" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      {/* leader lines, then markers on top */}
      {ids.map((id) => {
        const spot = SPOTS[id];
        if (!spot) return null;
        const t = id === `${limb}.pain` ? [sx - 4, sy - 16] : spot.t;
        return <path key={id} d={`M${spot.m[0]} ${spot.m[1]} L${t[0]} ${t[1]}`} stroke={label} strokeWidth={0.7} fill="none" />;
      })}
      {ids.map((id) => {
        const spot = SPOTS[id];
        if (!spot) return null;
        const flag = flags[id];
        const t = id === `${limb}.pain` ? [sx - 4, sy - 16] : spot.t;
        return (
          <g key={id} onClick={() => onPick(id)} style={{ cursor: 'pointer' }}>
            <circle cx={t[0]} cy={t[1]} r={2.2} fill={flag === 'todo' ? label : MARKER_COLOR[flag]} />
            <circle cx={spot.m[0]} cy={spot.m[1]} r={20} fill="transparent" />
            <circle cx={spot.m[0]} cy={spot.m[1]} r={13} fill={MARKER_COLOR[flag]} stroke={selected === id ? '#ffffff' : '#0f172a'} strokeWidth={selected === id ? 2.5 : 1} />
            <text x={spot.m[0]} y={spot.m[1] + 3.5} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#ffffff">{numbers[id]}{MARKER_MARK[flag]}</text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Small pieces ─────────────────────────────────────────────────────────────────────────────────────────────

function RadioGroup<T extends string>({ legend, options, value, onChange, disabled }: {
  legend: string; options: { id: T; label: string; detail: string }[]; value: T | null; onChange: (v: T) => void; disabled: boolean;
}) {
  const name = useId();
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="text-sm font-semibold text-white">{legend}</legend>
      <div className="mt-1.5 space-y-1.5">
        {options.map((o) => {
          const on = value === o.id;
          return (
            <label key={o.id} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm touch:min-h-[44px] ${on ? 'border-sky-400 bg-sky-500/10' : 'border-slate-600 bg-slate-950/40'} ${disabled ? 'cursor-default opacity-80' : 'hover:border-slate-400'}`}>
              <input type="radio" name={name} className="mt-1 h-4 w-4 shrink-0 accent-sky-500" checked={on} onChange={() => onChange(o.id)} />
              <span className="min-w-0">
                <span className="block font-medium text-slate-100">{o.label}</span>
                <span className="block text-xs leading-snug text-slate-400">{o.detail}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function FlagBadge({ flag }: { flag: FindingFlag }) {
  const cls = flag === 'ok' ? 'border-sky-500/60 text-sky-200' : flag === 'soft' ? 'border-amber-500/70 text-amber-200' : 'border-red-500/70 text-red-200';
  return <span className={`inline-block rounded border px-1.5 py-0.5 text-[11px] font-medium ${cls}`}>{flagMark(flag) ? `${flagMark(flag)} ` : ''}{FLAG_WORD[flag]}</span>;
}

const STATUS_OPTIONS = STATUS_ORDER.map((s) => ({ id: s, label: STATUS_INFO[s].label, detail: STATUS_INFO[s].meaning }));
const ACTION_OPTIONS = ACTION_ORDER.map((a) => ({ id: a, label: ACTION_INFO[a].label, detail: ACTION_INFO[a].detail }));

// ── The tool ─────────────────────────────────────────────────────────────────────────────────────────────────

export default function NeurovascularExamTrainer() {
  const graph = useGraph();
  const [caseId, setCaseId] = useState<string>(NV_CASES[0].id);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [checked, setChecked] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [status, setStatus] = useState<LimbStatus | null>(null);
  const [action, setAction] = useState<ActionId | null>(null);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [history, setHistory] = useState<AttemptResult[]>([]);
  const [progress, setProgress] = useState<Progress>({});
  const debriefRef = useRef<HTMLElement | null>(null);
  const topRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    try { setProgress(parseProgress(window.localStorage.getItem(STORAGE_KEY))); } catch { /* storage unavailable: start empty */ }
  }, []);

  const c: NvCase = CASE_BY_ID[caseId];
  const phase = c.phases[phaseIndex];
  const checks = useMemo(() => checksFor(c.limb), [c.limb]);
  const numbers = useMemo(() => {
    const n: Record<string, number> = {};
    checks.forEach((k, i) => { n[k.id] = i + 1; });
    return n;
  }, [checks]);
  const submitted = result !== null;
  const lastPhase = phaseIndex === c.phases.length - 1;

  const flags: Record<string, MarkerState> = {};
  checks.forEach((k) => {
    // before the debrief a marker shows only whether the check was done; the flag is the model's verdict
    flags[k.id] = submitted ? findingFor(c, phaseIndex, k.id).flag : checked.indexOf(k.id) >= 0 ? 'done' : 'todo';
  });

  const resetPhase = () => { setChecked([]); setSelected(null); setStatus(null); setAction(null); setResult(null); };
  const startCase = (id: string) => { setCaseId(id); setPhaseIndex(0); setHistory([]); resetPhase(); };
  const doCheck = (id: string) => {
    setSelected(id);
    if (!submitted && checked.indexOf(id) < 0) setChecked(checked.concat([id]));
  };
  const checkAll = () => { if (!submitted) setChecked(checks.map((k) => k.id)); };

  const submit = () => {
    if (!status || !action || submitted) return;
    const r = scoreAttempt(c, phaseIndex, checked, status, action);
    const nextHistory = history.concat([r]);
    setResult(r);
    setHistory(nextHistory);
    if (lastPhase) {
      const next = recordBest(progress, c.id, casePercent(nextHistory));
      if (next !== progress) {
        setProgress(next);
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* private browsing or a full store: the record is not kept */ }
      }
    }
    window.setTimeout(() => { if (debriefRef.current) debriefRef.current.focus(); }, 0);
  };
  const advance = () => {
    setPhaseIndex(phaseIndex + 1);
    resetPhase();
    window.setTimeout(() => { if (topRef.current) topRef.current.focus(); }, 0);
  };
  const clearRecord = () => {
    setProgress({});
    try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* nothing stored */ }
  };

  const changes = submitted ? changesSince(c, phaseIndex) : [];
  const abnormal = submitted ? abnormalChecks(c, phaseIndex) : [];
  const selectedCheck = selected ? CHECK_BY_ID[selected] : null;
  const selectedFinding = selected && (checked.indexOf(selected) >= 0 || submitted) ? findingFor(c, phaseIndex, selected) : null;

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-6xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Limb neurovascular exam trainer</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Check pain, pulses, capillary refill, color and temperature, sensation and movement on an invented injured limb, decide whether it is intact, at risk or threatened, and choose the next step. Then move time forward and check again. Background: [[proc.limb-neurovascular-assessment]] and [[find.distal-neurovascular-compromise]]." graph={graph} />
          </p>
          <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs font-medium text-amber-100">
            {BANNER} The cases are invented. This does not replace supervised examination or your local escalation policy.
          </p>
        </header>

        <section className="mt-4" aria-label="Choose a case">
          <h2 className="text-xs uppercase tracking-wider text-slate-400">Cases</h2>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {NV_CASES.map((k) => (
              <Button key={k.id} variant="outline" active={k.id === caseId} aria-pressed={k.id === caseId} onClick={() => startCase(k.id)} className="text-left">
                {k.title}{progress[k.id] !== undefined ? ` (best ${progress[k.id]}%)` : ''}
              </Button>
            ))}
          </div>
        </section>

        <section className="mt-4 rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="The case">
          <h2 ref={topRef} tabIndex={-1} className="text-base font-semibold text-white focus:outline-none">{c.title}</h2>
          <p className="mt-1 text-sm text-slate-200"><LinkedText text={c.vignette} graph={graph} /></p>
          <ol className="mt-2 flex flex-wrap gap-1.5 text-xs" aria-label="Time points">
            {c.phases.map((p, i) => (
              <li key={p.id} aria-current={i === phaseIndex ? 'step' : undefined} className={`rounded-full border px-2 py-0.5 ${i === phaseIndex ? 'border-sky-400 bg-sky-500/10 text-white' : i < phaseIndex ? 'border-slate-600 text-slate-300' : 'border-slate-700 text-slate-500'}`}>
                {i + 1}. {i <= phaseIndex ? p.when : 'Later'}{i < phaseIndex && history[i] ? ` (${history[i].points}/${history[i].maxPoints})` : ''}
              </li>
            ))}
          </ol>
          <p className="mt-2 text-sm text-slate-300"><span className="font-semibold text-white">{phase.when}.</span> {phase.context}</p>
        </section>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <section className="min-w-0 rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Examine the limb">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-white">1. Examine the limb</h2>
              <span className="text-xs tabular-nums text-slate-400" aria-live="polite">{checked.length} of {checks.length} checked</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">Tap a numbered marker or a button to do that check. Each one reveals its finding.</p>
            <div className="mt-2 rounded-lg border border-slate-700 bg-slate-950/60 p-1">
              <LimbDrawing limb={c.limb} site={c.site} dressing={phase.dressing} numbers={numbers} flags={flags} selected={selected} onPick={doCheck} />
            </div>
            <p className="mt-1 text-[11px] leading-snug text-slate-500">
              Schematic drawing, not to scale. Zigzag: the injury. Dashed box: splint or cast. {c.limb === 'arm' ? 'The palm faces you, so the radial nerve area on the back of the hand is out of view.' : 'The leg is seen from the side with the patient lying on the back.'}
            </p>

            <div className="mt-2 rounded-lg border border-slate-700 bg-slate-950/60 p-2 text-sm" aria-live="polite">
              {selectedCheck ? (
                <>
                  <div className="font-semibold text-white">{numbers[selectedCheck.id]}. {selectedCheck.label}</div>
                  <p className="mt-0.5 text-xs text-slate-400"><span className="text-slate-300">How:</span> {selectedCheck.how}</p>
                  {selectedFinding && <p className="mt-1 text-slate-100"><span className="text-slate-300">Finding:</span> {selectedFinding.text}</p>}
                  {submitted && selectedFinding && (
                    <p className="mt-1 text-xs text-slate-300"><FlagBadge flag={selectedFinding.flag} /> <LinkedText text={selectedFinding.pointsTo || selectedCheck.tests} graph={graph} /></p>
                  )}
                </>
              ) : <p className="text-slate-400">No check selected yet.</p>}
            </div>

            <div className="mt-3 space-y-3">
              {CATEGORY_ORDER.map((cat) => (
                <div key={cat} role="group" aria-label={CATEGORY_LABEL[cat]}>
                  <h3 className="text-xs uppercase tracking-wider text-slate-400">{CATEGORY_LABEL[cat]}</h3>
                  <ul className="mt-1 space-y-1.5">
                    {checks.filter((k) => k.category === cat).map((k) => {
                      const done = checked.indexOf(k.id) >= 0;
                      const f = done || submitted ? findingFor(c, phaseIndex, k.id) : null;
                      return (
                        <li key={k.id}>
                          <Button
                            variant="outline" active={selected === k.id} aria-pressed={done} onClick={() => doCheck(k.id)}
                            className="w-full justify-start text-left touch:min-h-[44px]"
                            aria-label={`${numbers[k.id]}. ${k.label}${done ? ', checked' : submitted ? ', not checked' : ', not yet checked'}`}
                          >
                            <span className="mr-1.5 inline-block min-w-[1.5rem] tabular-nums text-slate-400">{numbers[k.id]}.</span>{k.label}{done ? ' ✓' : ''}
                          </Button>
                          {f && (
                            <p className="mt-0.5 pl-2 text-xs leading-snug text-slate-300">
                              {!done && <span className="text-amber-200">Not checked. </span>}{f.text}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
            {!submitted && checked.length < checks.length && (
              <Button variant="outline" onClick={checkAll} className="mt-3">Do every remaining check</Button>
            )}
          </section>

          <div className="min-w-0 space-y-4">
            <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Your judgment">
              <h2 className="text-sm font-semibold text-white">2. Judge the limb and choose the next step</h2>
              <div className="mt-2 space-y-4">
                <RadioGroup legend="The limb is:" options={STATUS_OPTIONS} value={status} onChange={setStatus} disabled={submitted} />
                <RadioGroup legend="The most important next step is:" options={ACTION_OPTIONS} value={action} onChange={setAction} disabled={submitted} />
              </div>
              {!submitted && (
                <div className="mt-3">
                  <Button variant="outline" onClick={submit} disabled={!status || !action} className="ui-button--active disabled:opacity-50">Submit and see the debrief</Button>
                  {(!status || !action) && <p className="mt-1 text-xs text-slate-400">Choose a judgment and a next step first. You can submit without doing every check, but unchecked elements lose marks.</p>}
                </div>
              )}
            </section>

            {submitted && result && (
              <section ref={debriefRef} tabIndex={-1} className="rounded-xl border border-sky-500/60 bg-cardiac-panel p-3 focus:outline-none" aria-label="Debrief">
                <h2 className="text-sm font-semibold text-white">3. Debrief: {phase.when.charAt(0).toLowerCase() + phase.when.slice(1)}</h2>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-white">{result.points} <span className="text-sm font-normal text-slate-400">out of {result.maxPoints}</span></p>
                <ul className="mt-1 space-y-0.5 text-xs text-slate-300">
                  <li>Examination: {result.checkPoints} of {POINTS_CHECKS} ({result.checked} of {result.total} checks done)</li>
                  <li>Judgment: {result.statusPoints} of {POINTS_STATUS}</li>
                  <li>Next step: {result.actionPoints} of {POINTS_ACTION}</li>
                </ul>

                {result.missedAbnormal.length > 0 && (
                  <p role="alert" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs text-amber-100">
                    You did not check {result.missedAbnormal.length === 1 ? 'an element that was abnormal' : `${result.missedAbnormal.length} elements that were abnormal`}: {result.missedAbnormal.map((id) => CHECK_BY_ID[id].label.toLowerCase()).join('; ')}. An element that is not checked cannot be found abnormal.
                  </p>
                )}
                {result.missedAbnormal.length === 0 && result.missedCategories.length > 0 && (
                  <p className="mt-2 text-xs text-slate-300">Nothing abnormal was missed this time, but no check was done under: {result.missedCategories.map((cat) => CATEGORY_LABEL[cat].toLowerCase()).join('; ')}.</p>
                )}

                <h3 className="mt-3 text-xs uppercase tracking-wider text-slate-400">The limb</h3>
                <p className="mt-1 text-sm">
                  <span className="font-semibold text-white">{STATUS_INFO[phase.status].label}.</span>{' '}
                  {result.statusCorrect ? 'You judged it correctly.' : result.statusError === 'under'
                    ? `You called it "${STATUS_INFO[result.statusChosen].label.toLowerCase()}", which is better than it is. Under-calling is the dangerous error.`
                    : `You called it "${STATUS_INFO[result.statusChosen].label.toLowerCase()}", which is worse than it is. Over-caution is the safer error, but it has costs too.`}
                </p>
                <p className="mt-1 text-sm text-slate-300"><LinkedText text={phase.why} graph={graph} /></p>

                <h3 className="mt-3 text-xs uppercase tracking-wider text-slate-400">The next step</h3>
                <p className="mt-1 text-sm">
                  <span className="font-semibold text-white">{ACTION_INFO[phase.bestAction].label}.</span>{' '}
                  {result.actionGrade === 'best' ? 'That was your choice.' : `Your choice ("${ACTION_INFO[result.actionChosen].label.toLowerCase()}"): ${GRADE_LABEL[result.actionGrade].toLowerCase()}.`}
                  {result.actionGrade === 'not-applicable' ? ' Nothing is on the limb to loosen.' : ''}
                </p>
                <p className="mt-1 text-sm text-slate-300"><LinkedText text={phase.actionWhy} graph={graph} /></p>

                <h3 className="mt-3 text-xs uppercase tracking-wider text-slate-400">What each abnormal finding points to</h3>
                {abnormal.length === 0 ? <p className="mt-1 text-sm text-slate-300">No abnormal findings at this time point.</p> : (
                  <ul className="mt-1 space-y-2">
                    {abnormal.map((id) => {
                      const f = findingFor(c, phaseIndex, id);
                      return (
                        <li key={id} className="rounded-lg border border-slate-700 bg-slate-950/50 p-2 text-sm">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-semibold text-slate-100">{numbers[id]}. {CHECK_BY_ID[id].label}</span>
                            <FlagBadge flag={f.flag} />
                            {result.missedAbnormal.indexOf(id) >= 0 && <span className="text-[11px] text-amber-200">not checked</span>}
                          </div>
                          <p className="mt-0.5 text-slate-200">{f.text}</p>
                          <p className="mt-0.5 text-xs text-slate-300"><span className="text-slate-400">Points to:</span> <LinkedText text={f.pointsTo || CHECK_BY_ID[id].tests} graph={graph} /></p>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {phaseIndex > 0 && (
                  <>
                    <h3 className="mt-3 text-xs uppercase tracking-wider text-slate-400">Compared with the last time point</h3>
                    {changes.length === 0 ? <p className="mt-1 text-sm text-slate-300">No element has changed.</p> : (
                      <ul className="mt-1 space-y-1 text-sm text-slate-300">
                        {changes.map((ch) => (
                          <li key={ch.checkId}>
                            <span className="font-medium text-slate-100">{CHECK_BY_ID[ch.checkId].label}</span>{' '}
                            <span className={ch.direction === 'worse' ? 'text-red-200' : ch.direction === 'better' ? 'text-sky-200' : 'text-slate-400'}>
                              ({ch.direction === 'worse' ? 'worse ↓' : ch.direction === 'better' ? 'better ↑' : 'changed'})
                            </span>: {ch.after}
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}

                <h3 className="mt-3 text-xs uppercase tracking-wider text-slate-400">Teaching points</h3>
                <div className="mt-1 text-sm"><LinkedBullets items={phase.teaching} graph={graph} /></div>

                <div className="mt-4 border-t border-slate-700 pt-3">
                  {!lastPhase ? (
                    <Button variant="outline" onClick={advance} className="ui-button--active">Move time forward: {c.phases[phaseIndex + 1].when.charAt(0).toLowerCase() + c.phases[phaseIndex + 1].when.slice(1)}</Button>
                  ) : (
                    <>
                      <p className="text-sm text-slate-200">Case complete: <span className="font-semibold tabular-nums text-white">{casePercent(history)}%</span> across {history.length} time points{progress[c.id] !== undefined ? ` (best so far ${progress[c.id]}%)` : ''}.</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Button variant="outline" onClick={() => startCase(c.id)}>Repeat this case</Button>
                        {NV_CASES.length > 1 && (
                          <Button variant="outline" onClick={() => { startCase(NV_CASES[(NV_CASES.indexOf(c) + 1) % NV_CASES.length].id); window.setTimeout(() => { if (topRef.current) topRef.current.focus(); }, 0); }} className="ui-button--active">Next case</Button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </section>
            )}

            <details className="rounded-xl border border-slate-600 bg-cardiac-panel p-3 text-sm">
              <summary className="cursor-pointer font-semibold text-white">How this trainer judges a limb</summary>
              <dl className="mt-2 space-y-2">
                {STATUS_ORDER.map((s) => (
                  <div key={s}>
                    <dt className="font-semibold text-slate-100">{STATUS_INFO[s].label}</dt>
                    <dd className="text-slate-300">{STATUS_INFO[s].meaning}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-xs leading-snug text-slate-400">
                Each scripted finding is marked as no concern, abnormal, or a danger sign (absent inflow, a compartment sign, or a deficit that is getting worse). Any danger sign makes the limb threatened; otherwise any abnormal finding makes it at risk. Marks: {POINTS_CHECKS} for the examination, {POINTS_STATUS} for the judgment, {POINTS_ACTION} for the next step. These three words and the marks are teaching devices, not a validated scale; real limbs do not sort this cleanly and local policy decides who is called and when.
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Your best score for each case is kept on this device only.{' '}
                <button type="button" onClick={clearRecord} className="underline decoration-dotted underline-offset-2 hover:text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400">Clear the record</button>
              </p>
            </details>
          </div>
        </div>

        <footer className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400">
          Education only. {BANNER} Synthetic cases; follow supervised practice and local escalation policy.
        </footer>
      </div>
    </div>
  );
}

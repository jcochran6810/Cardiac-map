'use client';

import React, { useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  AXIS_NODE_LABEL, DEFAULT_CYCLE_LENGTH, HORMONES, MAX_CYCLE_LENGTH, MENSES_DAYS, MIN_CYCLE_LENGTH, MODEL_NOTE, QUIZ_PROMPTS, SCENARIOS,
  SCENARIO_BY_ID, TREND_LABEL, TREND_OPTIONS, curve, endometriumAt, feedbackAt, levelWord, levelsAt, ovaryAt, ovulates, ovulationDay,
  phaseAt, timelineDays,
  type ArrowId, type CycleParams, type EndometriumState, type FeedbackArrow, type HormoneId, type OvaryState, type ScenarioId, type Trend,
} from '../lib/menstrualCycle';

// Each line has its own color AND its own dash pattern, and is named in the legend, so color is never the only cue
const STYLE: Record<HormoneId, { color: string; dash?: string; width: number }> = {
  fsh: { color: '#38bdf8', width: 1.8 },
  lh: { color: '#fbbf24', dash: '6 3', width: 1.8 },
  estradiol: { color: '#f472b6', width: 2.4 },
  progesterone: { color: '#a78bfa', dash: '2 3', width: 2.4 },
  hcg: { color: '#34d399', dash: '8 3 2 3', width: 2 },
};
const C_STIMULATES = '#34d399';
const C_INHIBITS = '#fb7185';
const C_QUIET = '#475569';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';

const visibleHormones = (scenario: ScenarioId) => HORMONES.filter((h) => h.id !== 'hcg' || scenario === 'early-pregnancy');

function Slider({ label, value, min, max, display, note, onChange }: {
  label: string; value: number; min: number; max: number; display: string; note?: string; onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm text-slate-200">{label}</label>
        <span className="text-sm tabular-nums text-white">{display}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={1} value={value} aria-valuetext={display} onChange={(e) => onChange(Number(e.target.value))} className="h-6 w-full accent-sky-500 touch:h-10" />
      {note && <p className="text-[11px] leading-snug text-slate-400">{note}</p>}
    </div>
  );
}

/** Hormone curves above a strip showing the thickness of the uterine lining, on one shared day axis */
function Chart({ params, day, showTypical, hideAhead }: { params: CycleParams; day: number; showTypical: boolean; hideAhead: boolean }) {
  const days = timelineDays(params);
  const ov = ovulationDay(params.cycleLength);
  const X0 = 30, X1 = 334, Y0 = 10, Y1 = 124, L0 = 144, L1 = 182;
  const x = (d: number) => X0 + ((d - 1) / (days - 1)) * (X1 - X0);
  const y = (v: number) => Y1 - (v / 100) * (Y1 - Y0);
  const limit = hideAhead ? day : days;
  const hormones = visibleHormones(params.scenario);
  const paths = useMemo(() => {
    const line = (p: CycleParams, h: HormoneId) => curve(p, h).filter((pt) => pt.day <= limit && pt.day <= days)
      .map((pt, i) => `${i ? 'L' : 'M'}${x(pt.day).toFixed(1)} ${y(pt.value).toFixed(1)}`).join('');
    const typical: CycleParams = { scenario: 'typical', cycleLength: params.cycleLength };
    return hormones.map((h) => ({ id: h.id, d: line(params, h.id), typical: showTypical && h.id !== 'hcg' ? line(typical, h.id) : '' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.scenario, params.cycleLength, limit, showTypical]);
  const lining = useMemo(() => {
    let top = '';
    const last = Math.min(limit, days);
    for (let d = 1; d <= last; d += 0.5) top += `L${x(d).toFixed(1)} ${(L1 - (endometriumAt(params, d).thickness / 100) * (L1 - L0)).toFixed(1)}`;
    return `M${x(1).toFixed(1)} ${L1}${top}L${x(last).toFixed(1)} ${L1}Z`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.scenario, params.cycleLength, limit]);
  const ticks: number[] = [];
  for (let d = 1; d <= days; d += 7) ticks.push(d);
  const cycling = ovulates(params.scenario);
  const now = levelsAt(params, day);
  const summary = `Chart of relative hormone levels across ${days} days. On day ${day}: ${hormones.map((h) => `${h.short} ${levelWord(now[h.id])}`).join(', ')}. Lining of the uterus: ${endometriumAt(params, day).stage.replace(/-/g, ' ')}.`;
  return (
    <svg viewBox="0 0 340 200" className="h-auto w-full" role="img" aria-label={summary}>
      {/* bleeding days and the next expected bleed */}
      {cycling && <rect x={x(1)} y={Y0} width={x(MENSES_DAYS + 1) - x(1)} height={L1 - Y0} fill="#fb7185" opacity={0.1} />}
      {[0, 50, 100].map((v) => <line key={v} x1={X0} x2={X1} y1={y(v)} y2={y(v)} stroke="#334155" strokeWidth={0.6} />)}
      <text x={X0 - 4} y={y(100) + 3} fontSize={8} fill="#94a3b8" textAnchor="end">high</text>
      <text x={X0 - 4} y={y(0) + 3} fontSize={8} fill="#94a3b8" textAnchor="end">low</text>
      <text x={X0 - 4} y={L0 + 12} fontSize={8} fill="#94a3b8" textAnchor="end">lining</text>
      <line x1={X0} x2={X1} y1={L1} y2={L1} stroke="#475569" strokeWidth={0.8} />
      {ticks.map((d) => (
        <g key={d}>
          <line x1={x(d)} x2={x(d)} y1={L1} y2={L1 + 3} stroke="#64748b" strokeWidth={0.8} />
          <text x={x(d)} y={L1 + 12} fontSize={8} fill="#94a3b8" textAnchor="middle">{d}</text>
        </g>
      ))}
      <text x={X1} y={199} fontSize={8} fill="#94a3b8" textAnchor="end">day (day 1 = first day of bleeding)</text>
      {cycling && (!hideAhead || day >= ov) && (
        <g>
          <line x1={x(ov)} x2={x(ov)} y1={Y0} y2={L1} stroke="#e2e8f0" strokeWidth={0.8} strokeDasharray="1.5 3" />
          <text x={x(ov) + 3} y={Y0 + 7} fontSize={8} fill="#e2e8f0">ovulation</text>
        </g>
      )}
      {params.scenario === 'early-pregnancy' && (!hideAhead || day > params.cycleLength) && (
        <g>
          <line x1={x(params.cycleLength + 1)} x2={x(params.cycleLength + 1)} y1={Y0} y2={L1} stroke="#94a3b8" strokeWidth={0.8} strokeDasharray="1.5 3" />
          <text x={x(params.cycleLength + 1) + 3} y={Y0 + 7} fontSize={8} fill="#94a3b8">bleed expected</text>
        </g>
      )}
      <path d={lining} fill="#be123c" opacity={0.55} />
      {paths.map((p) => p.typical && <path key={`t-${p.id}`} d={p.typical} fill="none" stroke={STYLE[p.id].color} strokeWidth={1} opacity={0.3} />)}
      {paths.map((p) => p.d && (
        <path key={p.id} d={p.d} fill="none" stroke={STYLE[p.id].color} strokeWidth={STYLE[p.id].width} strokeDasharray={STYLE[p.id].dash} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {/* the selected day */}
      <line x1={x(day)} x2={x(day)} y1={Y0 - 4} y2={L1} stroke="#f8fafc" strokeWidth={1.2} />
      {hormones.map((h) => <circle key={h.id} cx={x(day)} cy={y(now[h.id])} r={3} fill={STYLE[h.id].color} stroke="#0f172a" strokeWidth={1} />)}
    </svg>
  );
}

function LineSample({ id }: { id: HormoneId }) {
  return (
    <svg viewBox="0 0 26 8" className="h-2 w-6 shrink-0" aria-hidden>
      <line x1={1} x2={25} y1={4} y2={4} stroke={STYLE[id].color} strokeWidth={STYLE[id].width + 0.6} strokeDasharray={STYLE[id].dash} strokeLinecap="round" />
    </svg>
  );
}

/** Schematic ovary (original, drawn for this page) */
function OvaryDrawing({ state }: { state: OvaryState }) {
  const follicleR = 5 + state.follicleSize * 19;
  const luteumR = 7 + state.corpusLuteumSize * 15;
  const hasLuteum = state.corpusLuteumSize > 0 && state.stage !== 'ovulation';
  return (
    <svg viewBox="0 0 200 110" className="h-auto w-full" role="img" aria-label={`Schematic ovary. ${state.description}`}>
      <ellipse cx={92} cy={58} rx={70} ry={42} fill="#1e293b" stroke="#94a3b8" strokeWidth={1.5} />
      {/* resting small follicles */}
      <g fill="#0f172a" stroke="#64748b" strokeWidth={1}>
        <circle cx={44} cy={50} r={4} /><circle cx={56} cy={76} r={3.5} /><circle cx={70} cy={34} r={3} /><circle cx={132} cy={80} r={3.5} /><circle cx={142} cy={52} r={3} />
      </g>
      {state.follicleSize > 0 && (
        <g>
          {state.stage === 'cohort' && <g fill="#0c4a6e" stroke="#38bdf8" strokeWidth={1.2}><circle cx={62} cy={56} r={follicleR * 0.7} /><circle cx={118} cy={38} r={follicleR * 0.6} /></g>}
          <circle cx={98} cy={62} r={follicleR} fill="#0c4a6e" stroke="#38bdf8" strokeWidth={1.8} />
          <circle cx={98 + follicleR * 0.35} cy={62 + follicleR * 0.3} r={Math.max(1.6, follicleR * 0.16)} fill="#f8fafc" />
        </g>
      )}
      {state.stage === 'ovulation' && (
        <g>
          <path d="M112 30a22 22 0 1 0 12 12" fill="#0c4a6e" stroke="#38bdf8" strokeWidth={1.8} />
          <circle cx={150} cy={20} r={3.4} fill="#f8fafc" />
          <path d="M126 30l14 -7" stroke="#f8fafc" strokeWidth={1} strokeDasharray="2 2" />
          <text x={158} y={18} fontSize={9} fill="#e2e8f0">egg</text>
        </g>
      )}
      {hasLuteum && (
        <g>
          <circle cx={100} cy={60} r={luteumR} fill="#a16207" stroke="#fde047" strokeWidth={2} strokeDasharray="5 2" />
          <circle cx={100} cy={60} r={luteumR * 0.3} fill="#713f12" />
        </g>
      )}
      <text x={170} y={102} fontSize={9} fill="#94a3b8" textAnchor="end">
        {hasLuteum ? 'corpus luteum' : state.stage === 'ovulation' ? 'ruptured follicle' : state.stage === 'quiescent' ? 'small follicles only' : 'growing follicle'}
      </text>
    </svg>
  );
}

/** Schematic slice of the wall of the uterus (original, drawn for this page) */
function LiningDrawing({ state }: { state: EndometriumState }) {
  const h = 6 + (state.thickness / 100) * 52;
  const top = 84 - h;
  const secretory = state.stage === 'secretory' || state.stage === 'decidua' || state.stage === 'breaking-down';
  return (
    <svg viewBox="0 0 200 110" className="h-auto w-full" role="img" aria-label={`Schematic lining of the uterus, relative thickness ${Math.round(state.thickness)} of 100. ${state.description}`}>
      <rect x={10} y={84} width={180} height={20} fill="#475569" />
      <text x={100} y={98} fontSize={9} fill="#e2e8f0" textAnchor="middle">muscle wall</text>
      <rect x={10} y={top} width={180} height={h} fill={secretory ? '#be123c' : '#9f1239'} opacity={0.8} />
      {/* glands: straight while proliferating, coiled once progesterone acts */}
      {h > 14 && [30, 60, 90, 120, 150, 180].map((gx) => (
        <path
          key={gx} fill="none" stroke="#fecdd3" strokeWidth={1.2}
          d={secretory ? `M${gx - 8} 84q-5 ${-h / 6} 0 ${-h / 3}q5 ${-h / 6} 0 ${-h / 3}q-5 ${-h / 6} 0 ${-h / 3 + 2}` : `M${gx - 8} 84v${-h + 3}`}
        />
      ))}
      {state.stage === 'shedding' && (
        <g fill="#fb7185"><circle cx={40} cy={top - 6} r={2.5} /><circle cx={84} cy={top - 10} r={2} /><circle cx={126} cy={top - 5} r={2.5} /><circle cx={166} cy={top - 9} r={2} /></g>
      )}
      <text x={12} y={12} fontSize={9} fill="#94a3b8">cavity of the uterus</text>
    </svg>
  );
}

/** The hypothalamus, pituitary and ovary with the signals between them; active signals are drawn bold */
function AxisDrawing({ arrows }: { arrows: FeedbackArrow[] }) {
  const byId: Partial<Record<ArrowId, FeedbackArrow>> = {};
  arrows.forEach((a) => { byId[a.id] = a; });
  const stroke = (a: FeedbackArrow) => (a.active ? (a.effect === 'stimulates' ? C_STIMULATES : C_INHIBITS) : C_QUIET);
  const line = (a: FeedbackArrow) => ({ fill: 'none', stroke: stroke(a), strokeWidth: a.active ? 2.6 : 1.2, strokeDasharray: a.active ? undefined : '3 3' });
  // the end of an arrow arriving from the right at (x, y): a head for "stimulates", a bar for "inhibits"
  const endLeft = (a: FeedbackArrow, x: number, y: number) => a.effect === 'stimulates'
    ? <path d={`M${x} ${y}l7 -4v8z`} fill={stroke(a)} />
    : <path d={`M${x + 1} ${y - 5}v10`} stroke={stroke(a)} strokeWidth={a.active ? 3 : 1.6} />;
  const endRight = (a: FeedbackArrow, x: number, y: number) => a.effect === 'stimulates'
    ? <path d={`M${x} ${y}l-7 -4v8z`} fill={stroke(a)} />
    : <path d={`M${x - 1} ${y - 5}v10`} stroke={stroke(a)} strokeWidth={a.active ? 3 : 1.6} />;
  const box = (yTop: number, label: string) => (
    <g>
      <rect x={96} y={yTop} width={112} height={30} rx={5} fill="#1e293b" stroke="#94a3b8" strokeWidth={1.2} />
      <text x={152} y={yTop + 19} fontSize={10.5} fill="#f1f5f9" textAnchor="middle">{label}</text>
    </g>
  );
  const down = (a: FeedbackArrow | undefined, y1: number, y2: number, label: string) => a && (
    <g>
      <path d={`M152 ${y1}V${y2 - 6}`} {...line(a)} />
      <path d={`M152 ${y2}l-4 -7h8z`} fill={stroke(a)} />
      <text x={158} y={(y1 + y2) / 2 + 3} fontSize={9} fill={a.active ? '#f1f5f9' : '#94a3b8'}>{label} +</text>
    </g>
  );
  const lanes: { id: ArrowId; lane: number; from: number; pit: number; hyp: number; short: string }[] = [
    { id: 'estradiol-negative', lane: 236, from: 160, pit: 96, hyp: 28, short: 'E2 −' },
    { id: 'estradiol-positive', lane: 264, from: 168, pit: 90, hyp: 22, short: 'E2 +' },
    { id: 'progesterone-negative', lane: 292, from: 176, pit: 84, hyp: 16, short: 'P4 −' },
  ];
  const hcg = byId.hcg, exo = byId.exogenous;
  const active = arrows.filter((a) => a.active).map((a) => `${a.label}, ${a.effect}`).join('; ');
  return (
    <svg viewBox="0 0 320 196" className="mx-auto h-auto w-full max-w-md" role="img" aria-label={`Diagram of the signals between hypothalamus, anterior pituitary and ovary. Active now: ${active || 'none'}.`}>
      {lanes.map((l) => {
        const a = byId[l.id];
        if (!a) return null;
        return (
          <g key={l.id}>
            <path d={`M208 ${l.from}H${l.lane}V${l.hyp}H216`} {...line(a)} />
            <path d={`M${l.lane} ${l.pit}H216`} {...line(a)} />
            {endLeft(a, 209, l.hyp)}
            {endLeft(a, 209, l.pit)}
            <rect x={l.lane - 13} y={119} width={26} height={13} rx={2} fill="#0f172a" />
            <text x={l.lane} y={129} fontSize={9} fill={a.active ? '#f1f5f9' : '#94a3b8'} textAnchor="middle" fontWeight={a.active ? 700 : 400}>{l.short}</text>
          </g>
        );
      })}
      {down(byId.gnrh, 42, 76, 'GnRH')}
      {down(byId.gonadotropins, 110, 146, 'FSH, LH')}
      {box(12, AXIS_NODE_LABEL.hypothalamus)}
      {box(78, AXIS_NODE_LABEL.pituitary)}
      {box(148, AXIS_NODE_LABEL.ovary)}
      {hcg && (
        <g>
          <rect x={4} y={148} width={66} height={30} rx={5} fill="#1e293b" stroke="#94a3b8" strokeWidth={1.2} />
          <text x={37} y={160} fontSize={9} fill="#f1f5f9" textAnchor="middle">Implanting</text>
          <text x={37} y={171} fontSize={9} fill="#f1f5f9" textAnchor="middle">embryo</text>
          <path d="M70 163H88" {...line(hcg)} />
          {endRight(hcg, 95, 163)}
          <text x={82} y={144} fontSize={9} fill={hcg.active ? '#f1f5f9' : '#94a3b8'} textAnchor="middle">hCG +</text>
        </g>
      )}
      {exo && (
        <g>
          <rect x={4} y={45} width={66} height={30} rx={5} fill="#1e293b" stroke="#94a3b8" strokeWidth={1.2} />
          <text x={37} y={57} fontSize={9} fill="#f1f5f9" textAnchor="middle">Pill, patch</text>
          <text x={37} y={68} fontSize={9} fill="#f1f5f9" textAnchor="middle">or ring</text>
          <path d="M70 52L90 30" {...line(exo)} />
          <path d="M70 68L90 90" {...line(exo)} />
          {endRight(exo, 95, 28)}
          {endRight(exo, 95, 92)}
          <text x={80} y={64} fontSize={11} fill="#f1f5f9" textAnchor="middle">−</text>
        </g>
      )}
    </svg>
  );
}

function Quiz({ onShow }: { onShow: (scenario: ScenarioId, cycleLength: number, day: number, hideAhead: boolean) => void }) {
  const graph = useGraph();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Trend>>({});
  const q = QUIZ_PROMPTS[index];
  const chosen = answers[q.id];
  const answered = chosen !== undefined;
  const done = Object.keys(answers).length;
  const score = QUIZ_PROMPTS.filter((x) => answers[x.id] === x.expected).length;
  const go = (i: number) => {
    const next = QUIZ_PROMPTS[i];
    setIndex(i);
    if (answers[next.id] === undefined) onShow(next.scenario, next.cycleLength, next.day, true);
  };
  const hormone = HORMONES.filter((h) => h.id === q.hormone)[0];
  return (
    <section className={PANEL} aria-label="Predict the next change">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Predict the next change: {index + 1} of {QUIZ_PROMPTS.length}</h2>
        <span className="text-sm text-slate-300">{score} right of {done} answered</span>
      </div>
      <p className="mt-2 leading-relaxed text-slate-200">{q.stem}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => onShow(q.scenario, q.cycleLength, q.day, !answered)}>
          Set the timeline to this moment{answered ? '' : ' (hides the days ahead)'}
        </Button>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3" role="group" aria-label={`What happens to ${hormone.short}?`}>
        {TREND_OPTIONS.map((t) => {
          const picked = chosen === t;
          const reveal = answered && t === q.expected;
          return (
            <Button
              key={t} variant="outline" aria-pressed={picked} disabled={answered && !picked && !reveal}
              onClick={() => { if (!answered) setAnswers((a) => ({ ...a, [q.id]: t })); }}
              className={`!justify-start !whitespace-normal text-left ${reveal ? '!border-emerald-400 !text-emerald-200' : picked ? '!border-rose-400 !text-rose-200' : ''}`}
            >
              {answered && (reveal ? '✓ ' : picked ? '✗ ' : '')}{TREND_LABEL[t]}
            </Button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <div className="mt-3 space-y-2 rounded-lg border border-slate-600 bg-slate-950/60 p-3 text-sm">
            <p className="font-semibold text-white">{chosen === q.expected ? 'Yes.' : 'Not in this model.'} {hormone.short}: {TREND_LABEL[q.expected].toLowerCase()}.</p>
            <p className="leading-relaxed text-slate-300"><LinkedText text={q.explanation} graph={graph} /></p>
            <Button variant="outline" onClick={() => onShow(q.scenario, q.cycleLength, q.day + q.horizonDays, false)}>See it on the timeline</Button>
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" disabled={index === 0} onClick={() => go(index - 1)}>Previous</Button>
        <Button variant="outline" disabled={index === QUIZ_PROMPTS.length - 1} onClick={() => go(index + 1)}>Next question</Button>
        {done > 0 && <Button onClick={() => { setAnswers({}); setIndex(0); }}>Start again</Button>}
      </div>
      <p className="mt-2 text-[11px] leading-snug text-slate-400">Answers describe this model’s typical shapes. They are for learning the feedback loops, not for interpreting anyone’s results.</p>
    </section>
  );
}

export default function MenstrualCycleLab() {
  const graph = useGraph();
  const [scenario, setScenario] = useState<ScenarioId>('typical');
  const [cycleLength, setCycleLength] = useState(DEFAULT_CYCLE_LENGTH);
  const [dayRaw, setDay] = useState(1);
  const [showTypical, setShowTypical] = useState(true);
  const [hideAhead, setHideAhead] = useState(false);

  const params: CycleParams = useMemo(() => ({ scenario, cycleLength }), [scenario, cycleLength]);
  const days = timelineDays(params);
  const day = Math.min(Math.max(1, dayRaw), days);
  const info = SCENARIO_BY_ID[scenario];
  const levels = levelsAt(params, day);
  const phase = phaseAt(params, day);
  const ovary = ovaryAt(params, day);
  const lining = endometriumAt(params, day);
  const arrows = feedbackAt(params, day);
  const hormones = visibleHormones(scenario);
  const ov = ovulationDay(cycleLength);
  const lengthMatters = ovulates(scenario);

  const show = (s: ScenarioId, length: number, d: number, hide: boolean) => {
    const p = { scenario: s, cycleLength: length };
    setScenario(s); setCycleLength(length); setDay(Math.min(d, timelineDays(p))); setHideAhead(hide);
  };

  return (
    <div className="space-y-4 text-slate-200">
      <p className="max-w-3xl text-sm text-slate-300">
        <LinkedText text="Move through the days and watch the pituitary hormones, the ovary and the lining of the uterus change together. Background: [[phys.menstrual-cycle]], [[phys.hpg-axis]], [[phys.sex-hormones]] and [[phys.hormone-feedback]]." graph={graph} />
      </p>
      <p role="note" className="rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-sm text-amber-100">
        Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.
      </p>
      <p className="max-w-3xl text-xs leading-relaxed text-slate-400">{MODEL_NOTE}</p>

      <section className={PANEL} aria-label="Scenario and timeline controls">
        <div className="text-sm text-slate-200" id="mcl-scenario-label">Scenario</div>
        <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby="mcl-scenario-label">
          {SCENARIOS.map((s) => (
            <Button key={s.id} variant="outline" active={s.id === scenario} aria-pressed={s.id === scenario} onClick={() => { setScenario(s.id); setHideAhead(false); }}>{s.short}</Button>
          ))}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-300"><LinkedText text={info.summary} graph={graph} /></p>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Slider
            label="Cycle length" value={cycleLength} min={MIN_CYCLE_LENGTH} max={MAX_CYCLE_LENGTH} display={`${cycleLength} days`} onChange={setCycleLength}
            note={lengthMatters
              ? `Ovulation is drawn on day ${ov}. In this model the days after ovulation are fixed at 14 and the follicular phase takes up the difference; in people both phases vary.`
              : 'With no ovulation there are no phases to shift; this only sets how many days are shown.'}
          />
          <div>
            <Slider
              label="Day" value={day} min={1} max={days} display={`day ${day} of ${days}`} onChange={setDay}
              note="Day 1 is the first day of bleeding. Use the slider, the arrow keys or the buttons."
            />
            <div className="mt-1 flex flex-wrap gap-1.5">
              <Button variant="outline" disabled={day <= 1} onClick={() => setDay(day - 1)}>Previous day</Button>
              <Button variant="outline" disabled={day >= days} onClick={() => setDay(day + 1)}>Next day</Button>
              {lengthMatters && <Button variant="outline" onClick={() => setDay(ov)}>Go to ovulation</Button>}
            </div>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          {scenario !== 'typical' && (
            <label className="flex items-center gap-2 text-sm text-slate-200 touch:min-h-[44px]">
              <input type="checkbox" className="h-4 w-4 accent-sky-500" checked={showTypical} onChange={(e) => setShowTypical(e.target.checked)} />
              Show the typical cycle faintly for comparison
            </label>
          )}
          <label className="flex items-center gap-2 text-sm text-slate-200 touch:min-h-[44px]">
            <input type="checkbox" className="h-4 w-4 accent-sky-500" checked={hideAhead} onChange={(e) => setHideAhead(e.target.checked)} />
            Hide the days ahead (to predict before you look)
          </label>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className={`${PANEL} min-w-0`} aria-label="Hormone curves and lining">
          <h2 className="text-sm font-semibold text-white">Hormones and lining across the {scenario === 'early-pregnancy' ? 'cycle and the two weeks after' : 'cycle'}</h2>
          <Chart params={params} day={day} showTypical={showTypical && scenario !== 'typical'} hideAhead={hideAhead} />
          <ul className="mt-2 grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2" aria-label={`Relative levels on day ${day}`}>
            {hormones.map((h) => (
              <li key={h.id} className="flex items-center gap-2">
                <LineSample id={h.id} />
                <span className="min-w-0 flex-1 text-slate-200">{h.short}: <span className="text-white">{levelWord(levels[h.id])}</span></span>
                <span className="tabular-nums text-xs text-slate-400">{Math.round(levels[h.id])} of 100</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] leading-snug text-slate-400">
            Relative units: 100 is about the highest that hormone reaches on this screen, so the lines cannot be compared with each other or with a lab report.
            The red band at the bottom is the relative thickness of the lining.{showTypical && scenario !== 'typical' ? ' Faint lines: the typical cycle.' : ''}
          </p>
        </section>

        <section className={`${PANEL} min-w-0`} aria-label="What is happening on this day">
          <div aria-live="polite">
            <h2 className="text-sm font-semibold text-white">Day {day}: {phase.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-300"><LinkedText text={phase.text} graph={graph} /></p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <h3 className="text-xs uppercase tracking-wider text-slate-400">Ovary</h3>
              <OvaryDrawing state={ovary} />
              <p className="text-xs leading-snug text-slate-300">{ovary.description}</p>
            </div>
            <div>
              <h3 className="text-xs uppercase tracking-wider text-slate-400">Lining of the uterus</h3>
              <LiningDrawing state={lining} />
              <p className="text-xs leading-snug text-slate-300">{lining.description}</p>
            </div>
          </div>
        </section>
      </div>

      <section className={PANEL} aria-label="Feedback between hypothalamus, pituitary and ovary">
        <h2 className="text-sm font-semibold text-white">Feedback on day {day}</h2>
        <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <AxisDrawing arrows={arrows} />
            <p className="text-[11px] leading-snug text-slate-400">
              Bold lines are the signals doing the work now; dashed grey lines are quiet. An arrowhead and “+” mean stimulates; a flat bar and “−” mean inhibits. E2 is estradiol, P4 is progesterone.
            </p>
          </div>
          <ul className="space-y-1.5">
            {arrows.map((a) => (
              <li key={a.id} className={`rounded-lg border p-2 text-sm ${a.active ? 'border-sky-400/60 bg-sky-500/5' : 'border-slate-700 bg-slate-950/40'}`}>
                <div className={a.active ? 'font-semibold text-white' : 'text-slate-300'}>
                  {a.label}: {AXIS_NODE_LABEL[a.from]} {a.effect === 'stimulates' ? 'stimulates (+)' : 'inhibits (−)'}{' '}
                  {a.to === 'hypothalamus-and-pituitary' ? 'hypothalamus and pituitary' : AXIS_NODE_LABEL[a.to].toLowerCase()}
                  <span className="font-normal text-slate-400"> · {a.active ? 'active' : 'quiet'}</span>
                </div>
                <p className="mt-0.5 text-xs leading-snug text-slate-300">{a.why}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={PANEL} aria-label={`${info.title}: what changes and why`}>
        <h2 className="text-sm font-semibold text-white">{info.title}: {info.changes.length ? 'what changes from the typical cycle, and why' : 'the reference pattern'}</h2>
        {info.changes.length > 0 && (
          <dl className="mt-2 grid gap-2 md:grid-cols-2">
            {info.changes.map((c) => {
              const h = HORMONES.filter((x) => x.id === c.hormone)[0];
              return (
                <div key={c.hormone} className="rounded-lg border border-slate-700 bg-slate-950/40 p-2 text-sm">
                  <dt className="flex items-center gap-2 font-semibold text-white">
                    {h && <LineSample id={h.id} />}
                    {h ? h.short : c.hormone === 'lining' ? 'Lining of the uterus' : 'Ovary'}: {c.change}
                  </dt>
                  <dd className="mt-0.5 leading-snug text-slate-300">{c.why}</dd>
                </div>
              );
            })}
          </dl>
        )}
        <p className="mt-2 text-xs leading-relaxed text-slate-400"><span className="text-slate-300">What this drawing leaves out: </span><LinkedText text={info.caveat} graph={graph} /></p>
        <NodeChips ids={info.seeAlso} graph={graph} label="Related pages" />
      </section>

      <Quiz onShow={show} />

      <p className="border-t border-slate-700 pt-3 text-xs leading-relaxed text-slate-400">
        Education only. Bodies and cycles differ, and many people who menstruate never have a 28-day cycle. This screen does not estimate ovulation, fertility or pregnancy for anyone and gives no contraceptive advice.
      </p>
    </div>
  );
}

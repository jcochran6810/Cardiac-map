'use client';

import React, { useEffect, useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips, NodeLink } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  AXES, AXIS_BY_ID, BANNER, DEFAULT_PARAMS, DIRECTIONS, DIRECTION_LABEL, MAP_LIMITS, SCOPE_NOTE, STATE_BY_ID,
  describePattern, mapPosition, markPrediction, markReverse, referenceBox, reverseRounds, reverseStates, ruleOfThumb, signalStrength,
  solveState, statesFor, statesMatchingPattern, strengthWord, trophicFor,
  type AxisId, type AxisInfo, type AxisResult, type AxisState, type Direction, type FaultSite, type Pattern,
} from '../lib/thyroidAxis';

type Mode = 'predict' | 'reverse';

// direction colors are always paired with the word, never used alone
const DIRECTION_TEXT: Record<Direction, string> = { low: 'text-sky-300', normal: 'text-emerald-300', high: 'text-amber-300' };
const C_SIGNAL = '#38bdf8';
const C_FEEDBACK = '#f59e0b';
const C_OUTSIDE = '#c084fc';
const C_FAULT = '#fb7185';
const C_BOX = '#0f172a';
const C_LINE = '#94a3b8';
const C_TEXT = '#e2e8f0';
const C_MUTED = '#94a3b8';

const LOOP_NOTE = 'Thicker and faster arrows are stronger signals. The amber line leaves the hormone in the blood, not the tissues: that level is what the hypothalamus and pituitary sense.';

const levelWord = (d: Direction) => (d === 'normal' ? 'within its interval' : d);
const SITE_WORDS: Record<FaultSite, string> = {
  none: 'No fault.',
  gland: 'The fault is at the gland.',
  pituitary: 'The fault is at the pituitary.',
  outside: 'The hormone comes from outside the body.',
  'whole-body': 'The whole axis is reset by illness elsewhere; no gland is at fault.',
};

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(true); // still until we know: safe for server rendering
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    if (mq.addEventListener) { mq.addEventListener('change', update); return () => mq.removeEventListener('change', update); }
    return undefined;
  }, []);
  return reduced;
}

/** What the diagram shows, in words (also the drawing's text alternative). */
function diagramSummary(info: AxisInfo, state: AxisState, result: AxisResult | null): string {
  if (!result) {
    return `Feedback loop: ${info.hypothalamus} releases ${info.releasing}, ${info.pituitary} releases ${info.trophic}, ${info.gland} releases ${info.hormone} into the blood, where it acts on ${info.tissues.toLowerCase()} and feeds back to turn the hypothalamus and pituitary down. ${state.lesion} Signal strengths are hidden until you check your prediction.`;
  }
  const outside = state.params.outsideHormone ? ' Hormone also enters from outside the body.' : '';
  return `${state.title}. ${SITE_WORDS[state.site]} ${info.releasing} signal: ${strengthWord(result.releasing)}. ${info.trophic}: ${strengthWord(result.trophic)} (${levelWord(result.trophicDirection)}). ${info.measuredName} as measured: ${levelWord(result.hormoneDirection)}. Hormone effect on tissues and feedback: ${levelWord(result.tissueDirection)}.${outside}`;
}

/**
 * The loop: four boxes, three downward signals, one feedback line. Arrow width (and dash speed) follows signal strength.
 * The feedback line leaves the hormone in the blood, below the point where any outside hormone joins it: the
 * hypothalamus and pituitary sense the circulating hormone themselves; the target tissues send nothing back.
 */
function LoopDiagram({ info, state, result, animate }: { info: AxisInfo; state: AxisState; result: AxisResult | null; animate: boolean }) {
  const BX = 70, BW = 150, BH = 38, CX = BX + BW / 2;
  const Y_HYPOTHALAMUS = 8, Y_PITUITARY = 88, Y_GLAND = 168, Y_TISSUES = 272;
  const Y_OUTSIDE = 227; // where hormone from outside the body joins the blood
  const Y_BRANCH = 254; // where the feedback line leaves the hormone in the blood
  const boxes = [
    { key: 'hypothalamus', label: info.hypothalamus, y: Y_HYPOTHALAMUS },
    { key: 'pituitary', label: info.pituitary, y: Y_PITUITARY },
    { key: 'gland', label: info.gland, y: Y_GLAND },
    { key: 'tissues', label: info.tissues, y: Y_TISSUES },
  ];
  const faultKey = state.site === 'gland' ? 'gland' : state.site === 'pituitary' ? 'pituitary' : '';
  const trophicWidth = (v: number) => 1 + 7 * signalStrength(v);
  const hormoneWidth = (v: number) => 1 + 7 * Math.min(1, Math.max(0, v / 2));
  const hormoneSpeed = (v: number) => Math.min(1, v / 2);
  const hasOutside = !!state.params.outsideHormone;
  const signals = [
    { key: 'releasing', name: info.releasing, y0: Y_HYPOTHALAMUS + BH, y1: Y_PITUITARY, width: result ? trophicWidth(result.releasing) : 3, word: result ? strengthWord(result.releasing) : '', speed: result ? signalStrength(result.releasing) : 0.5 },
    { key: 'trophic', name: info.trophic, y0: Y_PITUITARY + BH, y1: Y_GLAND, width: result ? trophicWidth(result.trophic) : 3, word: result ? strengthWord(result.trophic) : '', speed: result ? signalStrength(result.trophic) : 0.5 },
    // the gland's own output; with hormone from outside, this part stops where the outside hormone joins
    { key: 'hormone', name: info.hormone, y0: Y_GLAND + BH, y1: Y_TISSUES, width: result ? hormoneWidth(result.glandOutput) : 3, word: result ? `output ${result.glandOutput < 0.8 ? 'low' : result.glandOutput > 1.2 ? 'high' : 'about normal'}` : '', speed: result ? hormoneSpeed(result.glandOutput) : 0.5 },
  ];
  // everything in the blood (the gland's output plus any outside hormone): what the tissues and the feedback sensors see
  const levelWidth = result ? hormoneWidth(result.tissueLevel) : 3;
  const levelSpeed = result ? hormoneSpeed(result.tissueLevel) : 0.5;
  const FX = 302; // x of the feedback line
  const dashes = (speed: number) => result && animate && speed > 0.02 && (
    <animate attributeName="stroke-dashoffset" from="12" to="0" dur={`${(2.4 - 1.9 * speed).toFixed(2)}s`} repeatCount="indefinite" />
  );
  return (
    <svg viewBox="0 0 320 318" className="mx-auto h-auto w-full max-w-sm" role="img" aria-label={diagramSummary(info, state, result)}>
      {/* downward signals */}
      {signals.map((s) => {
        const split = s.key === 'hormone' && hasOutside; // two parts: the gland's own output, then the total in the blood
        return (
          <g key={s.key}>
            <line x1={CX} y1={s.y0 + 2} x2={CX} y2={split ? Y_OUTSIDE : s.y1 - 9} stroke={C_SIGNAL} strokeWidth={s.width} strokeDasharray={result ? '7 5' : undefined} opacity={result ? 1 : 0.45}>
              {dashes(s.speed)}
            </line>
            {split && (
              <line x1={CX} y1={Y_OUTSIDE} x2={CX} y2={s.y1 - 9} stroke={C_SIGNAL} strokeWidth={levelWidth} strokeDasharray={result ? '7 5' : undefined} opacity={result ? 1 : 0.45}>
                {dashes(levelSpeed)}
              </line>
            )}
            <path d={`M${CX - 7} ${s.y1 - 10}L${CX} ${s.y1 - 1}L${CX + 7} ${s.y1 - 10}z`} fill={C_SIGNAL} opacity={result ? 1 : 0.45} />
            <text x={CX - 14} y={(s.y0 + s.y1) / 2 - 1} fontSize={11} fontWeight={600} fill={C_TEXT} textAnchor="end">{s.name}</text>
            {s.word && <text x={CX - 14} y={(s.y0 + s.y1) / 2 + 11} fontSize={9.5} fill={C_MUTED} textAnchor="end">{s.word}</text>}
          </g>
        );
      })}
      {/* feedback: from the hormone in the blood, up the right side, to the two upper levels */}
      <g fill="none" stroke={C_FEEDBACK} strokeWidth={levelWidth} opacity={result ? 0.9 : 0.4} strokeLinejoin="round">
        <path d={`M${CX} ${Y_BRANCH}H${FX}V${Y_HYPOTHALAMUS + BH / 2}H${BX + BW + 12}`} />
        <path d={`M${FX} ${Y_PITUITARY + BH / 2}H${BX + BW + 12}`} />
      </g>
      <circle cx={CX} cy={Y_BRANCH} r={Math.max(3.5, levelWidth / 2 + 1)} fill={C_FEEDBACK} opacity={result ? 1 : 0.5} />
      {/* blunt ends: the feedback inhibits */}
      <g stroke={C_FEEDBACK} strokeWidth={3} opacity={result ? 1 : 0.5}>
        <line x1={BX + BW + 10} y1={Y_HYPOTHALAMUS + 10} x2={BX + BW + 10} y2={Y_HYPOTHALAMUS + 28} />
        <line x1={BX + BW + 10} y1={Y_PITUITARY + 10} x2={BX + BW + 10} y2={Y_PITUITARY + 28} />
      </g>
      <text x={FX - 8} y={62} fontSize={9.5} fill={C_FEEDBACK} textAnchor="end">negative</text>
      <text x={FX - 8} y={73} fontSize={9.5} fill={C_FEEDBACK} textAnchor="end">feedback</text>
      {result && <text x={FX - 8} y={150} fontSize={9.5} fill={C_MUTED} textAnchor="end">level {levelWord(result.tissueDirection).replace('within its interval', 'in interval')}</text>}
      {/* hormone from outside the body */}
      {hasOutside && (
        <g>
          <rect x={186} y={Y_OUTSIDE - 15} width={92} height={30} rx={6} fill={C_BOX} stroke={C_OUTSIDE} strokeWidth={1.5} strokeDasharray="4 3" />
          <text x={232} y={Y_OUTSIDE - 2} fontSize={9.5} fill={C_TEXT} textAnchor="middle">from outside</text>
          <text x={232} y={Y_OUTSIDE + 9} fontSize={9.5} fill={C_MUTED} textAnchor="middle">the body</text>
          <path d={`M186 ${Y_OUTSIDE}H${CX + 16}`} stroke={C_OUTSIDE} strokeWidth={3} fill="none" />
          <path d={`M${CX + 18} ${Y_OUTSIDE - 6}L${CX + 8} ${Y_OUTSIDE}L${CX + 18} ${Y_OUTSIDE + 6}z`} fill={C_OUTSIDE} />
        </g>
      )}
      {/* the four levels */}
      {boxes.map((b) => {
        const fault = b.key === faultKey;
        return (
          <g key={b.key}>
            <rect x={BX} y={b.y} width={BW} height={BH} rx={8} fill={C_BOX} stroke={fault ? C_FAULT : C_LINE} strokeWidth={fault ? 2.5 : 1.25} />
            <text x={CX} y={b.y + (fault ? 17 : 23)} fontSize={12} fontWeight={600} fill={C_TEXT} textAnchor="middle">{b.label}</text>
            {fault && <text x={CX} y={b.y + 31} fontSize={9.5} fill={C_FAULT} textAnchor="middle">✕ fault here</text>}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * The healthy pituitary's answer to each hormone level, in map fractions: the model's own feedback rule
 * (`trophicFor` with nothing broken). On this map (trophic hormone on a log scale, gland hormone on a linear one) it is
 * a straight falling line, the log-linear relation taught for TSH and free T4, flat at the top where the model's
 * central drive reaches its limit. Only the part inside the map is kept.
 */
const RESPONSE_LINE: { x: number; y: number }[] = (() => {
  const points: { x: number; y: number }[] = [];
  const steps = 200;
  for (let i = 0; i <= steps; i++) {
    const level = MAP_LIMITS.hormoneMin + (i / steps) * (MAP_LIMITS.hormoneMax - MAP_LIMITS.hormoneMin);
    const trophic = trophicFor(level, DEFAULT_PARAMS);
    if (trophic < MAP_LIMITS.trophicMin || trophic > MAP_LIMITS.trophicMax) continue;
    points.push(mapPosition({ trophic, measured: level }));
  }
  return points;
})();

const responseNote = (info: AxisInfo) =>
  `Dashed line: where a healthy pituitary would put ${info.trophic} for each hormone level it senses. It is straight because ${info.trophic} is on a log scale (flat at the top, where the model reaches its limit). A fault at the gland moves the point along the line; a point off the line means the pituitary is not answering the measured level.`;

function mapSummary(info: AxisInfo, pattern: Pattern, showResponse: boolean): string {
  const line = showResponse ? ` A dashed line falls from upper left to lower right: where a healthy pituitary would put ${info.trophic} for each hormone level.` : '';
  return `Map of ${info.trophic} (vertical, log scale) against ${info.measuredName.toLowerCase()} (horizontal). The shaded box is where both are inside their illustrative intervals.${line} The marked point: ${describePattern(info.id, pattern)}.`;
}

/**
 * Two-axis map: gland hormone across, trophic hormone up (log). No numbers: positions are illustrative.
 * The four quadrant labels sit where neither the response line nor any modeled state's point falls.
 */
function AxisMap({ info, result, label, showResponse = true }: { info: AxisInfo; result: Pick<AxisResult, 'trophic' | 'measured' | 'trophicDirection' | 'hormoneDirection'>; label: string; showResponse?: boolean }) {
  const X0 = 40, X1 = 292, Y0 = 204, Y1 = 12; // plot area (Y0 is the bottom)
  const px = (f: number) => X0 + f * (X1 - X0);
  const py = (f: number) => Y0 + f * (Y1 - Y0);
  const box = referenceBox();
  const p = mapPosition(result);
  const pattern = { trophic: result.trophicDirection, hormone: result.hormoneDirection };
  const corner = (x: number, y: number, anchor: 'start' | 'end', lines: string[]) => (
    <text x={x} y={y} fontSize={9.5} fill={C_MUTED} textAnchor={anchor}>
      {lines.map((l, i) => <tspan key={l} x={x} dy={i === 0 ? 0 : 11}>{l}</tspan>)}
    </text>
  );
  // the point's label: under the point when it sits at the top edge; otherwise to the right, or to the left when the
  // point is far right or when a label on the right would run across the response line
  const labelBelow = p.y > 0.85;
  const lineAtHeight = RESPONSE_LINE.filter((q) => q.y <= p.y)[0];
  const gapToLine = lineAtHeight ? (lineAtHeight.x - p.x) * (X1 - X0) : -1;
  const labelLeft = p.x > 0.55 || (gapToLine > 4 && gapToLine < 75);
  return (
    <svg viewBox="0 0 300 240" className="mx-auto h-auto w-full max-w-sm" role="img" aria-label={mapSummary(info, pattern, showResponse)}>
      <rect x={X0} y={Y1} width={X1 - X0} height={Y0 - Y1} fill={C_BOX} stroke={C_LINE} strokeWidth={1} />
      {/* interval bands */}
      <rect x={px(box.x0)} y={Y1} width={px(box.x1) - px(box.x0)} height={Y0 - Y1} fill="#334155" opacity={0.35} />
      <rect x={X0} y={py(box.y1)} width={X1 - X0} height={py(box.y0) - py(box.y1)} fill="#334155" opacity={0.35} />
      <rect x={px(box.x0)} y={py(box.y1)} width={px(box.x1) - px(box.x0)} height={py(box.y0) - py(box.y1)} fill="#10b981" opacity={0.3} stroke="#34d399" strokeWidth={1} />
      {corner(X0 + 5, Y1 + 46, 'start', ['gland', 'underactive'])}
      {corner(X1 - 5, Y1 + 13, 'end', ['pituitary', 'overactive'])}
      {corner(X0 + 5, Y0 - 39, 'start', ['pituitary', 'underactive'])}
      {corner(X1 - 5, py(box.y0) + 12, 'end', ['gland overactive', 'or outside', 'hormone'])}
      {/* the healthy pituitary's answer to each hormone level */}
      {showResponse && (
        <path d={RESPONSE_LINE.map((q, i) => `${i ? 'L' : 'M'}${px(q.x).toFixed(1)} ${py(q.y).toFixed(1)}`).join('')} fill="none" stroke={C_TEXT} strokeWidth={1.5} strokeDasharray="5 4" opacity={0.6} />
      )}
      {/* the point */}
      <circle cx={px(p.x)} cy={py(p.y)} r={7} fill="#f8fafc" stroke="#0ea5e9" strokeWidth={3} />
      {labelBelow
        ? <text x={Math.max(X0 + 28, px(p.x))} y={py(p.y) + 20} fontSize={10.5} fontWeight={600} fill={C_TEXT} textAnchor="middle">{label}</text>
        : <text x={px(p.x) + (labelLeft ? -12 : 12)} y={py(p.y) + 4} fontSize={10.5} fontWeight={600} fill={C_TEXT} textAnchor={labelLeft ? 'end' : 'start'}>{label}</text>}
      {/* axes */}
      <text x={(X0 + X1) / 2} y={234} fontSize={10.5} fill={C_TEXT} textAnchor="middle">{info.measuredName} →</text>
      <text x={X0} y={218} fontSize={9.5} fill={C_MUTED} textAnchor="start">low</text>
      <text x={(px(box.x0) + px(box.x1)) / 2} y={218} fontSize={9.5} fill={C_MUTED} textAnchor="middle">interval</text>
      <text x={X1} y={218} fontSize={9.5} fill={C_MUTED} textAnchor="end">high</text>
      <text x={12} y={(Y0 + Y1) / 2} fontSize={10.5} fill={C_TEXT} textAnchor="middle" transform={`rotate(-90 12 ${(Y0 + Y1) / 2})`}>{info.trophic} (log scale) →</text>
      <text x={X0 - 4} y={Y0} fontSize={9.5} fill={C_MUTED} textAnchor="end">low</text>
      <text x={X0 - 4} y={Y1 + 8} fontSize={9.5} fill={C_MUTED} textAnchor="end">high</text>
    </svg>
  );
}

function DirectionPicker({ legend, value, onChange, disabled }: { legend: string; value: Direction | null; onChange: (d: Direction) => void; disabled: boolean }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="min-w-0">
      <div id={id} className="mb-1 text-sm font-medium text-slate-200">{legend}</div>
      <div className="flex flex-wrap gap-1.5">
        {DIRECTIONS.map((d) => (
          <Button key={d} variant="outline" active={value === d} aria-pressed={value === d} disabled={disabled} onClick={() => onChange(d)} className="touch:min-h-[44px]">
            {d === 'low' ? '↓ ' : d === 'high' ? '↑ ' : '↔ '}{DIRECTION_LABEL[d]}
          </Button>
        ))}
      </div>
    </div>
  );
}

function DirectionWord({ d }: { d: Direction }) {
  return <span className={`font-semibold ${DIRECTION_TEXT[d]}`}>{d === 'low' ? '↓ low' : d === 'high' ? '↑ high' : '↔ within its interval'}</span>;
}

const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';

/** Everything shown about a state once it is revealed. */
function StateDetail({ info, state, result }: { info: AxisInfo; state: AxisState; result: AxisResult }) {
  const graph = useGraph();
  return (
    <div className="space-y-3 text-sm">
      <dl className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
          <dt className="text-xs uppercase tracking-wider text-slate-400">{info.trophic}</dt>
          <dd className="mt-0.5"><DirectionWord d={result.trophicDirection} /></dd>
        </div>
        <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
          <dt className="text-xs uppercase tracking-wider text-slate-400">{info.measuredName}</dt>
          <dd className="mt-0.5"><DirectionWord d={result.hormoneDirection} /></dd>
        </div>
      </dl>
      {result.tissueDirection !== result.hormoneDirection && (
        <p className="leading-relaxed text-slate-200">
          Hormone effect on the tissues: <DirectionWord d={result.tissueDirection} />, which is not what the blood test of {info.measuredName.toLowerCase()} shows.
        </p>
      )}
      <div>
        <h4 className="mb-1 text-xs uppercase tracking-wider text-slate-400">Why</h4>
        <p className="leading-relaxed text-slate-200"><LinkedText text={state.explanation} graph={graph} /></p>
      </div>
      <div>
        <h4 className="mb-1 text-xs uppercase tracking-wider text-slate-400">Expected clinical features, as commonly taught</h4>
        <div className="text-slate-200"><LinkedBullets items={state.features} graph={graph} /></div>
      </div>
      <div>
        <h4 className="mb-1 text-xs uppercase tracking-wider text-slate-400">Caution</h4>
        <p className="leading-relaxed text-slate-300"><LinkedText text={state.caveat} graph={graph} /></p>
      </div>
      <p><NodeLink id={state.linkId} graph={graph}>Read the full page</NodeLink></p>
    </div>
  );
}

function PredictMode({ axis, animate, onScore }: { axis: AxisId; animate: boolean; onScore: (correct: boolean) => void }) {
  const info = AXIS_BY_ID[axis];
  const states = useMemo(() => statesFor(axis), [axis]);
  const [stateId, setStateId] = useState(states[1].id);
  const [trophic, setTrophic] = useState<Direction | null>(null);
  const [hormone, setHormone] = useState<Direction | null>(null);
  const [revealed, setRevealed] = useState<'no' | 'checked' | 'shown'>('no');
  const selectId = useId();
  const state = STATE_BY_ID[stateId] ?? states[1];
  const result = useMemo(() => solveState(state), [state]);
  const choose = (id: string) => { setStateId(id); setTrophic(null); setHormone(null); setRevealed('no'); };
  const mark = revealed === 'checked' && trophic && hormone ? markPrediction(state, { trophic, hormone }) : null;
  const index = states.indexOf(state);
  const accepted = (list: Direction[]) => list.map((d) => DIRECTION_LABEL[d].toLowerCase()).join(' or ');
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <section className={PANEL} aria-label="Choose a state and predict">
        <label htmlFor={selectId} className="block text-sm font-medium text-slate-200">1. Break the loop: choose a lesion or state</label>
        <select
          id={selectId} value={state.id} onChange={(e) => choose(e.target.value)}
          className="mt-1 w-full rounded-md border border-slate-600 bg-slate-900 px-2 py-2 touch:min-h-[44px] text-sm text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          {states.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
        </select>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{state.lesion}</p>

        <h3 className="mt-4 text-sm font-medium text-slate-200">2. Predict before you look</h3>
        <div className="mt-2 space-y-3">
          <DirectionPicker legend={`${info.trophic} will be…`} value={trophic} onChange={setTrophic} disabled={revealed !== 'no'} />
          <DirectionPicker legend={`${info.measuredName} will be…`} value={hormone} onChange={setHormone} disabled={revealed !== 'no'} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {revealed === 'no' ? (
            <>
              <Button
                variant="outline" active disabled={!trophic || !hormone} className="touch:min-h-[44px]"
                onClick={() => { if (trophic && hormone) { onScore(markPrediction(state, { trophic, hormone }).allCorrect); setRevealed('checked'); } }}
              >
                Check my prediction
              </Button>
              <Button variant="outline" className="touch:min-h-[44px]" onClick={() => setRevealed('shown')}>Show me without predicting</Button>
            </>
          ) : (
            <>
              <Button variant="outline" className="touch:min-h-[44px]" onClick={() => choose(state.id)}>Try this one again</Button>
              <Button variant="outline" active className="touch:min-h-[44px]" onClick={() => choose(states[(index + 1) % states.length].id)}>Next state</Button>
            </>
          )}
        </div>
        {revealed === 'no' && (!trophic || !hormone) && <p className="mt-2 text-xs text-slate-400">Pick a direction for both results to check your prediction.</p>}
        <div aria-live="polite">
          {mark && (
            <div className={`mt-3 rounded-lg border p-3 text-sm ${mark.allCorrect ? 'border-emerald-400/70 bg-emerald-500/10' : 'border-rose-400/70 bg-rose-500/10'}`}>
              <p className="font-semibold text-white">{mark.allCorrect ? '✓ Both directions match the model.' : mark.trophicCorrect || mark.hormoneCorrect ? '✗ One of the two matches.' : '✗ Neither matches.'}</p>
              <ul className="mt-1 space-y-0.5 text-slate-200">
                <li>{mark.trophicCorrect ? '✓' : '✗'} {info.trophic}: you said {DIRECTION_LABEL[trophic as Direction].toLowerCase()}; expected {accepted(mark.acceptedTrophic)}.</li>
                <li>{mark.hormoneCorrect ? '✓' : '✗'} {info.measuredName}: you said {DIRECTION_LABEL[hormone as Direction].toLowerCase()}; expected {accepted(mark.acceptedHormone)}.</li>
              </ul>
            </div>
          )}
        </div>
      </section>

      <section className={PANEL} aria-label="Feedback loop diagram">
        <h3 className="text-sm font-semibold text-white">The loop{revealed === 'no' ? '' : `: ${state.title}`}</h3>
        <LoopDiagram info={info} state={state} result={revealed === 'no' ? null : result} animate={animate} />
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          {revealed === 'no'
            ? 'Blue arrows are signals passed down; the amber line is the hormone in the blood turning the upper levels down (the tissues send nothing back). Arrow thickness will show signal strength after you check.'
            : LOOP_NOTE}
        </p>
      </section>

      {revealed !== 'no' && (
        <>
          <section className={PANEL} aria-label={`${info.trophic} against ${info.measuredName} map`}>
            <h3 className="text-sm font-semibold text-white">Where it lands on the map</h3>
            <AxisMap info={info} result={result} label="this state" />
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{ruleOfThumb({ trophic: result.trophicDirection, hormone: result.hormoneDirection })} Positions are illustrative, not laboratory values.</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{responseNote(info)}</p>
          </section>
          <section className={PANEL} aria-label={`${state.title}: explanation`}>
            <h3 className="mb-2 text-sm font-semibold text-white">{state.title}</h3>
            <StateDetail info={info} state={state} result={result} />
          </section>
        </>
      )}
    </div>
  );
}

function ReverseMode({ axis, animate, onScore }: { axis: AxisId; animate: boolean; onScore: (correct: boolean) => void }) {
  const graph = useGraph();
  const info = AXIS_BY_ID[axis];
  const rounds = useMemo(() => reverseRounds(axis), [axis]);
  const options = useMemo(() => reverseStates(axis), [axis]);
  const [round, setRound] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const pattern = rounds[round];
  const matches = useMemo(() => statesMatchingPattern(axis, pattern), [axis, pattern]);
  const shown = matches[0];
  const shownResult = useMemo(() => solveState(shown), [shown]);
  const mark = chosen ? markReverse(axis, pattern, chosen) : null;
  const go = (i: number) => { setRound(i); setChosen(null); };
  const detail = mark ? (mark.correct ? STATE_BY_ID[chosen as string] : shown) : null;
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <section className={PANEL} aria-label="Result pattern">
        <h3 className="text-sm font-semibold text-white">Pattern {round + 1} of {rounds.length}</h3>
        <p className="mt-1 text-sm text-slate-200">
          {info.trophic}: <DirectionWord d={pattern.trophic} /> · {info.measuredName}: <DirectionWord d={pattern.hormone} />
        </p>
        {/* the response line would give the answer away, so it appears once an answer is chosen */}
        <AxisMap info={info} result={shownResult} label="this pattern" showResponse={!!chosen} />
        <p className="mt-1 text-xs leading-relaxed text-slate-400">An invented pattern in relative units, not a patient&apos;s result.</p>
        {chosen && <p className="mt-1 text-xs leading-relaxed text-slate-400">{responseNote(info)}</p>}
      </section>

      <section className={PANEL} aria-label="Where is the fault?">
        <h3 className="text-sm font-semibold text-white">Where does the fault lie?</h3>
        <p className="mt-1 text-xs text-slate-400">Choose the state that produces this pattern. Sometimes more than one does.</p>
        <div className="mt-2 grid gap-2" role="group" aria-label="Choose the state that produces this pattern">
          {options.map((o) => {
            const picked = chosen === o.id;
            const isMatch = !!mark && mark.matches.some((m) => m.id === o.id);
            return (
              <Button
                key={o.id} variant="outline" aria-pressed={picked} disabled={!!chosen && !picked && !isMatch}
                onClick={() => { if (!chosen) { setChosen(o.id); onScore(markReverse(axis, pattern, o.id).correct); } }}
                className={`!justify-start !whitespace-normal text-left touch:min-h-[44px] ${isMatch ? '!border-emerald-400 !text-emerald-200' : picked ? '!border-rose-400 !text-rose-200' : ''}`}
              >
                {mark && (isMatch ? '✓ ' : picked ? '✗ ' : '')}{o.title}
              </Button>
            );
          })}
        </div>
        <div aria-live="polite">
          {mark && (
            <div className="mt-3 space-y-2 rounded-lg border border-slate-700 bg-slate-950/60 p-3 text-sm">
              <p className="font-semibold text-white">{mark.correct ? '✓ That fits the pattern.' : '✗ That state gives a different pattern.'}</p>
              {!mark.correct && chosen && (
                <p className="leading-relaxed text-slate-300">
                  {STATE_BY_ID[chosen].title} would give: {describePattern(axis, { trophic: solveState(STATE_BY_ID[chosen]).trophicDirection, hormone: solveState(STATE_BY_ID[chosen]).hormoneDirection })}.
                </p>
              )}
              <p className="leading-relaxed text-slate-300"><span className="text-slate-100">Reading it: </span>{ruleOfThumb(pattern)}</p>
              {mark.matches.length > 1 && (
                <p className="leading-relaxed text-slate-300">
                  <span className="text-slate-100">Look-alikes: </span>{mark.matches.map((m) => m.title).join(' and ')} give the same two directions. These two results alone cannot separate them; the history and further tests do.
                </p>
              )}
            </div>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="outline" className="touch:min-h-[44px]" disabled={round === 0} onClick={() => go(round - 1)}>Previous</Button>
          <Button variant="outline" active={!!chosen} className="touch:min-h-[44px]" onClick={() => go((round + 1) % rounds.length)}>Next pattern</Button>
        </div>
      </section>

      {detail && (
        <>
          <section className={PANEL} aria-label="Feedback loop diagram">
            <h3 className="text-sm font-semibold text-white">The loop: {detail.title}</h3>
            <LoopDiagram info={info} state={detail} result={solveState(detail)} animate={animate} />
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{LOOP_NOTE}</p>
          </section>
          <section className={PANEL} aria-label={`${detail.title}: explanation`}>
            <h3 className="mb-2 text-sm font-semibold text-white">{detail.title}</h3>
            <StateDetail info={info} state={detail} result={solveState(detail)} />
            {mark && mark.matches.filter((m) => m.id !== detail.id).map((m) => (
              <p key={m.id} className="mt-3 border-t border-slate-700 pt-2 text-sm leading-relaxed text-slate-300">
                <span className="text-slate-100">Also fits — {m.title}: </span><LinkedText text={m.explanation} graph={graph} />
              </p>
            ))}
          </section>
        </>
      )}
    </div>
  );
}

export default function ThyroidAxisLab() {
  const graph = useGraph();
  const reduced = useReducedMotion();
  const [axis, setAxis] = useState<AxisId>('thyroid');
  const [mode, setMode] = useState<Mode>('predict');
  const [tally, setTally] = useState({ right: 0, tried: 0 });
  const info = AXIS_BY_ID[axis];
  const score = (correct: boolean) => setTally((t) => ({ right: t.right + (correct ? 1 : 0), tried: t.tried + 1 }));
  return (
    <div className="h-full overflow-y-auto bg-cardiac-dark text-slate-200">
      <div className="mx-auto max-w-5xl px-3 py-4 sm:px-5">
        <header>
          <h2 className="text-xl font-semibold text-white">Thyroid axis lab</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
            Break a hormone feedback loop at different points, predict what the two key blood results will do, then check against a small model.
          </p>
        </header>

        <p role="note" className="mt-3 rounded-lg border border-amber-400/60 bg-amber-500/10 px-3 py-2 text-sm font-medium leading-relaxed text-amber-100">{BANNER}</p>

        <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-3">
          <div role="group" aria-label="Hormone axis">
            <div className="mb-1 text-xs uppercase tracking-wider text-slate-400">Axis</div>
            <div className="flex flex-wrap gap-1.5">
              {AXES.map((a) => (
                <Button key={a.id} variant="outline" active={axis === a.id} aria-pressed={axis === a.id} className="touch:min-h-[44px]" onClick={() => setAxis(a.id)}>{a.title}</Button>
              ))}
            </div>
          </div>
          <div role="group" aria-label="Mode">
            <div className="mb-1 text-xs uppercase tracking-wider text-slate-400">Mode</div>
            <div className="flex flex-wrap gap-1.5">
              <Button variant="outline" active={mode === 'predict'} aria-pressed={mode === 'predict'} className="touch:min-h-[44px]" onClick={() => setMode('predict')}>Predict the results</Button>
              <Button variant="outline" active={mode === 'reverse'} aria-pressed={mode === 'reverse'} className="touch:min-h-[44px]" onClick={() => setMode('reverse')}>Find the fault</Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <p role="status" className="text-xs text-slate-300">{tally.tried === 0 ? 'No answers yet.' : `${tally.right} right of ${tally.tried} answered (this visit only).`}</p>
            {tally.tried > 0 && <Button variant="outline" className="touch:min-h-[44px]" onClick={() => setTally({ right: 0, tried: 0 })}>Reset tally</Button>}
          </div>
        </div>

        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300"><LinkedText text={info.intro} graph={graph} /></p>

        <div className="mt-3">
          {/* the key remounts the mode when the axis changes, so no answer carries over */}
          {mode === 'predict'
            ? <PredictMode key={axis} axis={axis} animate={!reduced} onScore={score} />
            : <ReverseMode key={axis} axis={axis} animate={!reduced} onScore={score} />}
        </div>

        <NodeChips ids={info.seeAlso} graph={graph} label="Related pages" />
        <p className="mt-4 max-w-3xl text-xs leading-relaxed text-slate-400">{SCOPE_NOTE}</p>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-500">
          Left out of the model: time (it shows the settled state only), T3 and its conversion from T4, binding proteins, daily rhythms and stress, assay interference, pregnancy, children, and hormone resistance.
        </p>
      </div>
    </div>
  );
}

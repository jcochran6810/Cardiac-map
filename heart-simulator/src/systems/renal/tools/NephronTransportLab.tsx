'use client';

import { useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips, NodeLink } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  ADH_LABELS, ALDOSTERONE_LABELS, BASELINE_INPUTS, CONCENTRATION_WORDS, DIURETIC_CLASSES, ISOTONIC_BAND, MAX_MEDULLA_CONCENTRATION,
  NEPHRON_MODEL_OMISSIONS, NEPHRON_PRESETS, NEPHRON_SEGMENTS, PERFUSION_LABELS, SEGMENT_BY_ID, TREND_ARROW, TREND_WORDS,
  activeSites, bloodTendency, explain, nephronModel,
  type DiureticId, type HormoneLevel, type NephronInputs, type NephronResult, type PerfusionLevel, type SegmentId, type Trend,
} from '../lib/nephronTransport';

const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

// colors: each is paired with a word or an arrow, so nothing depends on color vision
const C_IDLE = '#94a3b8';
const C_SELECTED = '#38bdf8';
const C_ACTIVE = '#fbbf24';
const C_SODIUM = '#38bdf8';
const C_WATER = '#a78bfa';
/** the ratio bars run from 1/RATIO_SPAN to RATIO_SPAN times baseline, on a log scale */
const RATIO_SPAN = 20;

const sameInputs = (a: NephronInputs, b: NephronInputs) =>
  a.adh === b.adh && a.aldosterone === b.aldosterone && a.perfusion === b.perfusion
  && DIURETIC_CLASSES.every((c) => a.diuretics[c.id] === b.diuretics[c.id]);

const shareText = (v: number) => (v >= 10 ? `${Math.round(v)}%` : v >= 1 ? `${v.toFixed(1)}%` : 'under 1%');

/* ------------------------------------------------------------------ the drawing */

// A long-looped (juxtamedullary) nephron, schematic and not to scale. The layout follows the standard textbook figure of the
// tubular segments (Guyton & Hall, Textbook of Medical Physiology, ch. 26; Boron & Boulpaep, Medical Physiology, ch. 33):
//  - glomerulus, proximal convoluted tubule and distal convoluted tubule lie in the cortex;
//  - the straight end of the proximal tubule runs into the outer medulla, where the thin descending limb begins;
//  - the thin ascending limb becomes the thick ascending limb at the border of the inner and outer medulla;
//  - the thick limb climbs back to its own glomerulus and touches it between the two arterioles (macula densa);
//    the distal convoluted tubule starts just after that contact;
//  - the collecting duct runs from the cortex through the whole medulla.
// Coordinates are in the 330 × 366 viewBox.
const Y_MEDULLA = 150; // border of cortex and medulla
const Y_INNER = 215; // border of outer and inner medulla
const GLOM = { x: 174, y: 73, r: 17 };

const SEGMENT_PATHS: Record<Exclude<SegmentId, 'glomerulus'>, { d: string[]; widths: number[]; label: [number, number, 'start' | 'middle' | 'end'] }> = {
  // leaves the top of the capsule (opposite the arterioles), convolutes, then runs straight down into the outer medulla
  'proximal-tubule': { d: ['M174 56 q-7 -46 -14 -22 t-14 0 t-14 0 t-14 0 t-14 0 c-3 10 -4 14 -4 24 V176'], widths: [9], label: [128, 12, 'middle'] },
  'loop-of-henle': {
    // thin descending limb, the bend and the thin ascending limb; then the thick ascending limb, up to the macula densa
    d: [`M100 176 V306 a30 30 0 0 0 60 0 V${Y_INNER}`, `M160 ${Y_INNER} V108 a14 14 0 0 1 14 -14`],
    widths: [4, 10], label: [172, 330, 'start'],
  },
  'distal-tubule': { d: ['M174 94 c8 0 9 13 18 13 s9 -26 18 -26 s9 26 18 26 s9 -26 18 -26 s9 26 18 26 s9 -13 18 -13'], widths: [9], label: [252, 128, 'middle'] },
  'collecting-duct': { d: ['M282 94 q22 0 22 22 V346'], widths: [9], label: [296, 302, 'end'] },
};

function NephronDrawing({ selected, onSelect, inputs, result }: {
  selected: SegmentId; onSelect: (id: SegmentId) => void; inputs: NephronInputs; result: NephronResult;
}) {
  const sites = activeSites(inputs);
  // the same rule the model uses: the tip of the medulla runs from plasma concentration (no gradient) to the maximum
  const tip = 1 + (MAX_MEDULLA_CONCENTRATION - 1) * result.gradient;
  const tipText = `about ${tip >= 3.95 ? Math.round(tip) : tip.toFixed(1)} × plasma`;
  const gradientWord = result.gradient > 0.7 ? 'saltiest here' : result.gradient > 0.3 ? 'gradient weakened' : 'gradient washed out';
  const description = `Schematic long-looped nephron, not to scale. Filtrate flows from the glomerulus in the cortex through the proximal tubule, down the thin descending limb of the loop of Henle into the inner medulla, round the bend, and up the thin and then the thick ascending limb back to the cortex. There the tubule touches its own glomerulus between the afferent and efferent arterioles (the macula densa). It continues as the distal tubule and then runs down the collecting duct through the medulla to become urine. Selected: ${SEGMENT_BY_ID[selected].title}. ${
    NEPHRON_SEGMENTS.filter((s) => sites[s.id].length).map((s) => `${s.title}: ${sites[s.id].join(', ')}.`).join(' ') || 'Nothing is acting on it beyond normal hormone levels.'
  } Medullary salt gradient: ${Math.round(result.gradient * 100)}% of full; the tip of the medulla is ${tipText}.`;
  const color = (id: SegmentId) => (id === selected ? C_SELECTED : C_IDLE);
  const label = (id: SegmentId, x: number, y: number, anchor: 'start' | 'middle' | 'end') => (
    <text x={x} y={y} textAnchor={anchor} fontSize={11} fontWeight={id === selected ? 700 : 400} fill={id === selected ? '#ffffff' : '#cbd5e1'}>
      {sites[id].length > 0 && <tspan fill={C_ACTIVE}>● </tspan>}
      {SEGMENT_BY_ID[id].title === 'Distal convoluted tubule' ? 'Distal tubule' : SEGMENT_BY_ID[id].title}
    </text>
  );
  const note = { fontSize: 9.5, fill: '#94a3b8' } as const;
  return (
    <svg viewBox="0 0 330 366" className="mx-auto h-auto w-full max-w-md" role="img" aria-label={description}>
      <defs>
        <linearGradient id="nephron-medulla" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f59e0b" stopOpacity="0.03" />
          <stop offset="1" stopColor="#f59e0b" stopOpacity={0.06 + 0.34 * result.gradient} />
        </linearGradient>
      </defs>
      <rect x="0" y={Y_MEDULLA} width="330" height={366 - Y_MEDULLA} fill="url(#nephron-medulla)" />
      <path d={`M0 ${Y_MEDULLA}H330`} stroke="#64748b" strokeWidth={1} strokeDasharray="4 4" />
      <path d={`M0 ${Y_INNER}H330`} stroke="#475569" strokeWidth={1} strokeDasharray="2 5" />
      <text x="6" y={Y_MEDULLA - 8} {...note}>Cortex</text>
      <text x="6" y={Y_MEDULLA + 14} {...note}>Outer medulla</text>
      <text x="6" y={Y_INNER + 14} {...note}>Inner medulla</text>
      <text x="6" y="358" fontSize={9.5} fill="#fcd34d">{gradientWord}: {tipText}</text>
      <text x="90" y="256" textAnchor="end" {...note}>thin descending</text>
      <text x="90" y="267" textAnchor="end" {...note}>limb</text>
      <text x="172" y="186" {...note}>{inputs.diuretics.loop && <tspan fill={C_ACTIVE}>● </tspan>}thick ascending limb</text>
      <text x="172" y="272" {...note}>thin ascending limb</text>
      <text x="296" y="358" textAnchor="end" {...note}>urine ↓</text>
      {/* direction of flow in the loop */}
      <text x="111" y="244" textAnchor="middle" fontSize={12} fill="#94a3b8" aria-hidden>↓</text>
      <text x="149" y="244" textAnchor="middle" fontSize={12} fill="#94a3b8" aria-hidden>↑</text>

      {/* glomerulus: afferent arteriole in on the left, efferent arteriole out on the right, capsule and tuft */}
      <g onClick={() => onSelect('glomerulus')} style={{ cursor: 'pointer' }}>
        <path d="M132 87 L158 79 M190 79 L212 63" stroke={color('glomerulus')} strokeWidth={3} strokeLinecap="round" fill="none" />
        <path d="M142 80.6 l4.6 1.8 l-2.6 4.2 M199.5 67.4 l5.2 -0.4 l-1.2 5" stroke={color('glomerulus')} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx={GLOM.x} cy={GLOM.y} r={GLOM.r} fill="#0f172a" stroke={color('glomerulus')} strokeWidth={3} />
        <path d="M164 67 q10 -10 18 0 q-14 6 -4 12 q-12 6 -14 -12" fill="none" stroke={color('glomerulus')} strokeWidth={2} strokeLinecap="round" />
        <circle cx={GLOM.x} cy={GLOM.y} r={GLOM.r + 3} fill="transparent" />
        {label('glomerulus', 187, 46, 'start')}
      </g>
      <text x="131" y="101" textAnchor="middle" {...note}>afferent</text>
      <text x="216" y="66" {...note}>efferent</text>
      {(Object.keys(SEGMENT_PATHS) as Exclude<SegmentId, 'glomerulus'>[]).map((id) => {
        const p = SEGMENT_PATHS[id];
        return (
          <g key={id} onClick={() => onSelect(id)} style={{ cursor: 'pointer' }}>
            {p.d.map((d, i) => <path key={i} d={d} fill="none" stroke={color(id)} strokeWidth={p.widths[i]} strokeLinecap="round" strokeLinejoin="round" />)}
            {p.d.map((d, i) => <path key={`hit-${i}`} d={d} fill="none" stroke="transparent" strokeWidth={26} />)}
            {label(id, p.label[0], p.label[1], p.label[2])}
          </g>
        );
      })}
      {/* macula densa: the wall of the tubule that lies against its own glomerulus, between the two arterioles */}
      <path d="M167.5 90.6 H180.5" stroke="#f8fafc" strokeWidth={2.4} strokeLinecap="round" pointerEvents="none" />
      <path d="M176 131 V101" stroke="#94a3b8" strokeWidth={0.8} pointerEvents="none" />
      <text x="170" y="141" {...note}>macula densa</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ controls */

function LevelPicker<T extends number>({ label, hint, value, options, onChange }: {
  label: string; hint: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div>
      <div id={id} className="text-sm font-medium text-slate-200">{label}</div>
      <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby={id}>
        {options.map((o) => (
          <Button key={o.value} variant="outline" active={o.value === value} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</Button>
        ))}
      </div>
      <p className="mt-1 text-[11px] leading-snug text-slate-400">{hint}</p>
    </div>
  );
}

const HORMONE_LEVELS: HormoneLevel[] = [0, 1, 2];
const PERFUSION_LEVELS: PerfusionLevel[] = [0, 1, 2];

/* ------------------------------------------------------------------ results */

/** A bar that grows right (more) or left (less) from a baseline mark in the middle, on a log scale */
function RatioRow({ label, ratio, trend, note }: { label: string; ratio: number; trend: Trend; note?: string }) {
  const pos = ratio <= 0 ? -1 : Math.max(-1, Math.min(1, Math.log(ratio) / Math.log(RATIO_SPAN)));
  const width = Math.abs(pos) * 50;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <span className="text-sm text-slate-200">{label}</span>
        <span className="shrink-0 text-sm text-white"><span aria-hidden className="mr-1 font-semibold">{TREND_ARROW[trend]}</span>{TREND_WORDS[trend]}</span>
      </div>
      <div className="relative mt-1 h-3 rounded bg-slate-800" aria-hidden>
        <div
          className="absolute top-0 h-3 rounded-sm transition-all duration-300 motion-reduce:transition-none"
          style={{ left: `${pos < 0 ? 50 - width : 50}%`, width: `${Math.max(width, 0.8)}%`, background: pos < 0 ? '#f59e0b' : '#38bdf8' }}
        />
        <div className="absolute left-1/2 top-[-2px] h-[16px] w-px bg-slate-300" />
      </div>
      <div className="flex justify-between text-[10px] text-slate-500" aria-hidden><span>less</span><span>baseline</span><span>more</span></div>
      {note && <p className="text-xs text-slate-300">{note}</p>}
    </div>
  );
}

function Results({ result }: { result: NephronResult }) {
  const scale = (c: number) => Math.max(0, Math.min(100, (c / MAX_MEDULLA_CONCENTRATION) * 100));
  const concentration = CONCENTRATION_WORDS[result.concentrationClass];
  const summary = `Urine volume: ${TREND_WORDS[result.volumeTrend]}, compared with baseline. Urine is ${concentration}. Sodium in the urine: ${TREND_WORDS[result.sodiumTrend]}. Potassium in the urine: ${TREND_WORDS[result.potassiumTrend]}; ${bloodTendency('potassium', result.potassiumTrend)}. Acid in the urine: ${TREND_WORDS[result.acidTrend]}; ${bloodTendency('acid', result.acidTrend)}.`;
  return (
    <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="What the urine does">
      <h2 className="text-sm font-semibold text-white">What the urine does</h2>
      <p className="text-[11px] text-slate-400">Directions and relative sizes against the baseline. No patient values.</p>
      <p className="sr-only" aria-live="polite">{summary}</p>
      <div className="mt-3 space-y-3">
        <RatioRow label="Urine volume" ratio={result.volumeRatio} trend={result.volumeTrend} />
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <span className="text-sm text-slate-200">Urine concentration</span>
            <span className="text-sm text-white"><span aria-hidden className="mr-1 font-semibold">{TREND_ARROW[result.concentrationTrend]}</span>{concentration}</span>
          </div>
          <div className="relative mt-1 h-3 rounded bg-slate-800" aria-hidden>
            <div className="absolute top-0 h-3 border-x border-slate-400/70 bg-slate-600/60" style={{ left: `${scale(ISOTONIC_BAND[0])}%`, width: `${scale(ISOTONIC_BAND[1]) - scale(ISOTONIC_BAND[0])}%` }} />
            <div className="absolute top-[-2px] h-[16px] w-1.5 -translate-x-1/2 rounded-sm bg-white transition-all duration-300 motion-reduce:transition-none" style={{ left: `${scale(result.urineConcentration)}%` }} />
          </div>
          <div className="relative h-4 text-[10px] text-slate-500" aria-hidden>
            <span className="absolute left-0">dilute</span>
            <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${scale(1)}%` }}>plasma</span>
            <span className="absolute right-0">most concentrated</span>
          </div>
        </div>
        <RatioRow label="Sodium lost in the urine" ratio={result.sodiumRatio} trend={result.sodiumTrend} />
        <RatioRow label="Potassium lost in the urine" ratio={result.potassiumRatio} trend={result.potassiumTrend} note={`${bloodTendency('potassium', result.potassiumTrend)}.`} />
        <RatioRow label="Acid lost in the urine" ratio={result.acidRatio} trend={result.acidTrend} note={`${bloodTendency('acid', result.acidTrend)}.`} />
      </div>
    </section>
  );
}

function AlongTheNephron({ result, selected, onSelect }: { result: NephronResult; selected: SegmentId; onSelect: (id: SegmentId) => void }) {
  return (
    <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="What is left in the tubule after each segment">
      <h2 className="text-sm font-semibold text-white">What is left in the tubule after each segment</h2>
      <p className="text-[11px] text-slate-400">Model shares of the amount a healthy kidney filters. Bars: <span style={{ color: C_SODIUM }}>■</span> sodium, <span style={{ color: C_WATER }}>■</span> water.</p>
      <ul className="mt-2 space-y-2">
        {result.segments.map((s) => {
          const seg = SEGMENT_BY_ID[s.id];
          const tone = s.concentration < ISOTONIC_BAND[0] ? 'dilute' : s.concentration > ISOTONIC_BAND[1] ? 'concentrated' : 'same as plasma';
          return (
            <li key={s.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <button
                  type="button" onClick={() => onSelect(s.id)} aria-pressed={selected === s.id}
                  className={`rounded-sm text-left text-xs underline decoration-slate-500 underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 touch:min-h-[32px] ${selected === s.id ? 'font-semibold text-white' : 'text-slate-200'}`}
                >
                  {seg.title}
                </button>
                <span className="text-[11px] text-slate-400">sodium {shareText(s.sodiumLeaving)} · water {shareText(s.waterLeaving)} · {tone}</span>
              </div>
              <div className="mt-0.5 space-y-0.5" aria-hidden>
                <div className="h-1.5 rounded-sm bg-slate-800"><div className="h-1.5 rounded-sm transition-all duration-300 motion-reduce:transition-none" style={{ width: `${Math.max(0.6, Math.min(100, s.sodiumLeaving))}%`, background: C_SODIUM }} /></div>
                <div className="h-1.5 rounded-sm bg-slate-800"><div className="h-1.5 rounded-sm transition-all duration-300 motion-reduce:transition-none" style={{ width: `${Math.max(0.6, Math.min(100, s.waterLeaving))}%`, background: C_WATER }} /></div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[11px] leading-snug text-slate-400">The last row is the urine. Small changes there are large in proportion: going from 1% to 2% of the filtered water doubles the urine volume.</p>
    </section>
  );
}

/* ------------------------------------------------------------------ segment facts */

function SegmentFacts({ id, acting }: { id: SegmentId; acting: string[] }) {
  const graph = useGraph();
  const seg = SEGMENT_BY_ID[id];
  const block = (title: string, items: string[]) => (
    <div>
      <h3 className="mb-1 text-xs uppercase tracking-wider text-slate-400">{title}</h3>
      <div className="text-sm"><LinkedBullets items={items} graph={graph} /></div>
    </div>
  );
  const here = DIURETIC_CLASSES.filter((c) => c.segment === id);
  return (
    <section className="space-y-3 rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label={`${seg.title}: what it does`}>
      <div>
        <h2 className="text-base font-semibold text-white">{seg.title}</h2>
        <p className="mt-0.5 text-sm text-slate-300">{seg.job}</p>
        <p className="mt-1 text-xs text-slate-400">Share of the work: {seg.share} <NodeLink id={seg.linkId} graph={graph}>Read the full page</NodeLink></p>
      </div>
      {acting.length > 0 && (
        <p className="rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs text-amber-100">Acting here now: {acting.join('; ')}.</p>
      )}
      <div>
        <h3 className="mb-1 text-xs uppercase tracking-wider text-slate-400">Main transporters</h3>
        <dl className="space-y-1.5">
          {seg.transporters.map((t) => (
            <div key={t.name} className="rounded-md border border-slate-700 bg-slate-900/50 p-2">
              <dt className="text-sm font-medium text-slate-100">{t.name} <span className="text-xs font-normal text-slate-400">· {t.where}</span></dt>
              <dd className="mt-0.5 text-sm leading-relaxed text-slate-300">{t.moves}</dd>
            </div>
          ))}
        </dl>
      </div>
      {block('Reabsorbs (tubule to blood)', seg.reabsorbs)}
      {block('Secretes (blood to tubule)', seg.secretes)}
      {block('What controls it', seg.controls)}
      {here.length > 0 && (
        <div>
          <h3 className="mb-1 text-xs uppercase tracking-wider text-slate-400">Diuretic classes that act here</h3>
          <ul className="space-y-1 text-sm text-slate-300">
            {here.map((c) => <li key={c.id}><span className="font-medium text-slate-100">{c.title}</span>: target: {c.target} (examples: {c.examples}).</li>)}
          </ul>
        </div>
      )}
      <NodeChips ids={seg.seeAlso} graph={graph} label="Related pages" />
    </section>
  );
}

/* ------------------------------------------------------------------ the tool */

export default function NephronTransportLab() {
  const graph = useGraph();
  const [inputs, setInputs] = useState<NephronInputs>(BASELINE_INPUTS);
  const [selected, setSelected] = useState<SegmentId>('proximal-tubule');
  const result = useMemo(() => nephronModel(inputs), [inputs]);
  const reasons = useMemo(() => explain(inputs), [inputs]);
  const sites = useMemo(() => activeSites(inputs), [inputs]);
  const preset = NEPHRON_PRESETS.filter((p) => sameInputs(p.inputs, inputs))[0];
  const toggle = (id: DiureticId) => setInputs((v) => ({ ...v, diuretics: { ...v.diuretics, [id]: !v.diuretics[id] } }));
  const reflex = inputs.perfusion > 0 && (inputs.adh !== 0 || inputs.aldosterone !== 0);

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Nephron transport lab</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Follow filtrate along one [[anat.nephron|nephron]]. Pick a segment to see its transporters, then change ADH, aldosterone, renal perfusion or a diuretic class and watch what happens to the urine. Background: [[phys.tubular-reabsorption-and-secretion]], [[phys.urine-concentration]] and [[phys.raas]]." graph={graph} />
          </p>
          <p role="note" className="mt-2 max-w-3xl rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs font-medium text-amber-100">
            {BANNER} It shows directions only and must not be used to choose or dose a drug for anyone.
          </p>
        </header>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="space-y-4">
            <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="The nephron">
              <h2 className="text-sm font-semibold text-white">The nephron</h2>
              <p className="text-[11px] text-slate-400">Tap a segment in the drawing, or use the buttons below it. <span style={{ color: C_ACTIVE }}>●</span> marks a segment something is acting on.</p>
              <NephronDrawing selected={selected} onSelect={setSelected} inputs={inputs} result={result} />
              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                A long-looped (juxtamedullary) nephron, not to scale; most nephrons have shorter loops that turn in the outer medulla. The thick limb climbs back to its own glomerulus and touches it between the afferent arteriole (blood in) and the efferent arteriole (blood out). That contact is the macula densa, where the salt reaching the end of the loop is sensed.
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Choose a segment">
                {NEPHRON_SEGMENTS.map((s, i) => (
                  <Button key={s.id} variant="outline" active={s.id === selected} aria-pressed={s.id === selected} onClick={() => setSelected(s.id)}>
                    {i + 1}. {s.title}{sites[s.id].length > 0 && <span className="sr-only"> (something is acting here)</span>}
                  </Button>
                ))}
              </div>
            </section>
            <SegmentFacts id={selected} acting={sites[selected]} />
          </div>

          <div className="space-y-4">
            <section className="space-y-3 rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Change the conditions">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-white">Change the conditions</h2>
                <Button variant="outline" disabled={sameInputs(inputs, BASELINE_INPUTS)} onClick={() => setInputs(BASELINE_INPUTS)}>Reset to baseline</Button>
              </div>
              <div>
                <div id="nephron-presets" className="text-sm font-medium text-slate-200">Start from an example</div>
                <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby="nephron-presets">
                  {NEPHRON_PRESETS.map((p) => (
                    <Button key={p.id} variant="outline" active={preset?.id === p.id} aria-pressed={preset?.id === p.id} onClick={() => setInputs(p.inputs)}>{p.title}</Button>
                  ))}
                </div>
                {preset && <p className="mt-1 text-xs text-slate-300"><LinkedText text={preset.lookFor} graph={graph} /></p>}
              </div>
              <LevelPicker
                label="ADH (vasopressin) effect" value={inputs.adh} onChange={(adh) => setInputs((v) => ({ ...v, adh }))}
                options={HORMONE_LEVELS.map((l) => ({ value: l, label: ADH_LABELS[l] }))}
                hint="Opens water channels in the collecting duct. “None” stands for no hormone or a duct that cannot respond."
              />
              <LevelPicker
                label="Aldosterone effect" value={inputs.aldosterone} onChange={(aldosterone) => setInputs((v) => ({ ...v, aldosterone }))}
                options={HORMONE_LEVELS.map((l) => ({ value: l, label: ALDOSTERONE_LABELS[l] }))}
                hint="Adds sodium channels in the collecting duct: sodium kept, potassium and acid lost."
              />
              <LevelPicker
                label="Renal perfusion (blood flow to the kidney)" value={inputs.perfusion} onChange={(perfusion) => setInputs((v) => ({ ...v, perfusion }))}
                options={PERFUSION_LEVELS.map((l) => ({ value: l, label: PERFUSION_LABELS[l] }))}
                hint="As in dehydration, blood loss or a failing heart. The kidney itself is healthy."
              />
              {reflex && (
                <p className="rounded-md border border-slate-600 bg-slate-900/60 p-2 text-xs text-slate-300">
                  The body’s own reflexes are now raising {[inputs.aldosterone !== 0 ? 'aldosterone' : '', inputs.adh !== 0 ? 'ADH' : ''].filter(Boolean).join(' and ')} above the level set here.
                </p>
              )}
              <fieldset>
                <legend className="text-sm font-medium text-slate-200">Diuretic classes, by site of action</legend>
                <ul className="mt-1 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {DIURETIC_CLASSES.map((c) => (
                    <li key={c.id}>
                      <label className={`flex min-h-[44px] cursor-pointer items-start gap-2 rounded-md border p-2 text-sm ${inputs.diuretics[c.id] ? 'border-sky-400 bg-sky-500/10' : 'border-slate-600 bg-slate-900/40'}`}>
                        <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-sky-500" checked={inputs.diuretics[c.id]} onChange={() => toggle(c.id)} />
                        <span>
                          <span className="block text-slate-100">{c.title}</span>
                          <span className="block text-[11px] text-slate-400">{SEGMENT_BY_ID[c.segment].title} · e.g. {c.examples}</span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-[11px] leading-snug text-slate-400">Classes are shown to teach where each acts. Nothing here says which drug suits a patient, or how much.</p>
              </fieldset>
            </section>

            <Results result={result} />

            <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Why">
              <h2 className="mb-1 text-sm font-semibold text-white">Why</h2>
              <div className="text-sm"><LinkedBullets items={reasons} graph={graph} /></div>
            </section>

            <AlongTheNephron result={result} selected={selected} onSelect={setSelected} />

            <details className="rounded-xl border border-slate-600 bg-cardiac-panel p-3">
              <summary className="cursor-pointer text-sm font-semibold text-white">What this model leaves out</summary>
              <p className="mt-2 text-xs text-slate-300">{BANNER} Each segment reabsorbs a fixed share of the sodium that reaches it, up to a ceiling; water follows where the wall allows it. The shares are round teaching numbers.</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-300">
                {NEPHRON_MODEL_OMISSIONS.map((t) => <li key={t}>{t}</li>)}
              </ul>
              <p className="mt-2 text-xs text-slate-300">
                <LinkedText text="Related: [[phys.sodium-balance]], [[phys.potassium-balance]], [[phys.renal-acid-base]], [[phys.water-balance]], [[tool.fluid-sodium-lab]]." graph={graph} />
              </p>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}

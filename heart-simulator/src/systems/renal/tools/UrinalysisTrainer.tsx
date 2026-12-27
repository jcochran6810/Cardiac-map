'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import {
  CAST_LABEL, CAST_MEANING, CRYSTAL_LABEL, PADS, PAD_BY_ID, PATTERN_BY_ID, RBC_UPPER_NORMAL_PER_HPF, STORAGE_KEY, TEACHING_BANNER, URINE_CASES, WBC_UPPER_NORMAL_PER_HPF,
  isAbnormal, markAttempt, microscopyLines, padLabel, parseRecord, patternOptions, reasoning, recordSummary, stripSummary,
  type AttemptMark, type CastType, type CrystalType, type Dipstick, type Microscopy, type Pad, type PadId, type PatternId, type PracticeRecord, type UrineCase,
} from '../lib/urinalysis';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3 sm:p-4';
const HEADING = 'text-sm font-semibold text-white';

function loadRecord(): PracticeRecord {
  try {
    return parseRecord(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return {};
  }
}
function saveRecord(r: PracticeRecord) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
  } catch {
    // private browsing or a full store: the record simply is not kept
  }
}

/** One pad as it looks on this strip: a colored square. The reading is always printed in words beside it. */
function PadSwatch({ color, size = 36 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" focusable="false" className="shrink-0">
      <rect x="1" y="1" width="34" height="34" rx="4" fill={color} stroke="#0f172a" strokeWidth="1" />
    </svg>
  );
}

/** The abbreviations printed beside the pads on strip charts and analyzer print-outs */
const PAD_ABBREVIATION: Record<PadId, string> = {
  leukocytes: 'LEU', nitrite: 'NIT', urobilinogen: 'URO', protein: 'PRO', ph: 'pH', blood: 'BLO', 'specific-gravity': 'SG', ketones: 'KET', bilirubin: 'BIL', glucose: 'GLU',
};

/**
 * The ten pads together, as they sit on one strip. Only the pad-bearing part is drawn: which end is held differs by
 * product, and so does the order of the pads, so neither is claimed here. Every reading is given in words in the cards.
 */
function StripDrawing({ dipstick }: { dipstick: Dipstick }) {
  const padW = 24, gap = 9, x0 = 9.5;
  return (
    <svg
      viewBox="0 0 340 50" className="h-auto w-full max-w-xl" role="img"
      aria-label="The whole strip: the ten pads in a row, each in the color it shows on this strip. The readings follow in words."
    >
      <rect x="0.5" y="6" width="339" height="26" rx="3" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1" />
      {PADS.map((pad, i) => {
        const x = x0 + i * (padW + gap);
        return (
          <g key={pad.id}>
            <rect x={x} y={8} width={padW} height={22} rx={2} fill={pad.levels[dipstick[pad.id]].color} stroke="#0f172a" strokeWidth={0.75} />
            <text x={x + padW / 2} y={45} textAnchor="middle" fontSize={10} fill="#cbd5e1">{PAD_ABBREVIATION[pad.id]}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ sediment sketches */

// Schematic shapes of what a microscopy report names, after the standard atlases (Strasinger & Di Lorenzo, Urinalysis and
// Body Fluids; Fogazzi, The Urinary Sediment). Not to scale; colors are added to tell the sketches apart (unstained
// sediment is nearly colorless). The sketches are decoration beside the words: every finding is named in text.
const CAST_OUTLINE = 'M11 8H45a6 6 0 0 1 0 12H11a6 6 0 0 1 0 -12Z';
const RED = '#f87171';
const PALE = '#e2e8f0';

type SketchId = 'rbc' | 'rbc-dysmorphic' | 'wbc' | 'squamous' | 'bacteria' | CastType | CrystalType;

const SKETCH_LOOK: Record<SketchId, string> = {
  rbc: 'small round discs with a paler center and no nucleus',
  'rbc-dysmorphic': 'red cells with blebs or an uneven outline',
  wbc: 'larger than red cells, granular, with a lobed nucleus',
  squamous: 'large, flat, irregular cells with one small central nucleus',
  bacteria: 'tiny rods or dots between the cells',
  hyaline: 'a faint, clear cylinder with parallel sides and rounded ends',
  'red-cell': 'a cylinder packed with red cells',
  'white-cell': 'a cylinder packed with white cells',
  granular: 'a cylinder filled with coarse, dark granules',
  'tubular-cell': 'a cylinder holding larger cells, each with one round nucleus',
  fatty: 'a cylinder, or a single oval cell, filled with bright fat droplets',
  'calcium-oxalate': 'small squares crossed corner to corner, like the back of an envelope',
  'uric-acid': 'yellow-brown diamonds and barrels',
  struvite: 'colorless prisms shaped like a coffin lid',
};

function Sketch({ id }: { id: SketchId }) {
  const cells = (pts: [number, number][], r: number, color: string, inner?: number) => (
    <>
      <g fill={color} fillOpacity={0.25} stroke={color} strokeWidth={1.2}>{pts.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</g>
      {inner !== undefined && <g fill="none" stroke={color} strokeOpacity={0.6} strokeWidth={0.9}>{pts.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={inner} />)}</g>}
    </>
  );
  const lobes = (pts: [number, number][]) => (
    <g fill="#94a3b8">{pts.map(([x, y]) => [<circle key={`a${x}-${y}`} cx={x - 1.6} cy={y - 0.6} r={1.5} />, <circle key={`b${x}-${y}`} cx={x + 0.6} cy={y - 1.6} r={1.5} />, <circle key={`c${x}-${y}`} cx={x + 1.5} cy={y + 1} r={1.5} />])}</g>
  );
  let body: React.ReactNode = null;
  if (id === 'rbc') body = cells([[13, 10], [28, 18], [43, 10]], 5.2, RED, 2.1);
  else if (id === 'rbc-dysmorphic') {
    body = (
      <>
        {cells([[13, 12], [43, 15]], 5, RED, 2)}
        <g fill={RED} fillOpacity={0.25} stroke={RED} strokeWidth={1.1}>
          <circle cx="17.6" cy="7.6" r="2" /><circle cx="7.4" cy="9" r="1.8" /><circle cx="48.6" cy="12.6" r="2" /><circle cx="40.4" cy="20.4" r="1.7" />
          <path d="M24 12q3 -6 8 -2q5 1 2 6q1 5 -5 4q-7 1 -5 -8Z" />
        </g>
      </>
    );
  } else if (id === 'wbc') {
    body = (
      <>
        {cells([[17, 14], [40, 14]], 8, PALE)}
        {lobes([[17, 14], [40, 14]])}
        <g fill={PALE} fillOpacity={0.7}>{[[12, 17], [21, 18], [22, 10], [35, 18], [45, 17], [36, 10]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={0.6} />)}</g>
      </>
    );
  } else if (id === 'squamous') {
    body = (
      <>
        <path d="M5 10L17 4L32 6L46 4L52 13L46 23L30 22L15 26L4 18Z" fill={PALE} fillOpacity={0.1} stroke={PALE} strokeWidth={1.2} strokeLinejoin="round" />
        <path d="M46 4L41 10L46 23" fill="none" stroke={PALE} strokeOpacity={0.5} strokeWidth={1} strokeLinejoin="round" />
        <circle cx="26" cy="14" r="2.8" fill="#94a3b8" />
      </>
    );
  } else if (id === 'bacteria') {
    body = (
      <g stroke={PALE} strokeWidth={1.7} strokeLinecap="round">
        <path d="M8 9l4 2M19 18l4 -2M27 8l1 4M35 17l4 1M44 9l3 -3M13 20l1 -4M46 20l-4 -1" fill="none" />
        <path d="M22 11h0.01M32 22h0.01M39 10h0.01M7 16h0.01M30 15h0.01" fill="none" />
      </g>
    );
  } else if (id === 'hyaline') body = <path d={CAST_OUTLINE} fill={PALE} fillOpacity={0.06} stroke={PALE} strokeOpacity={0.65} strokeWidth={1.2} />;
  else if (id === 'red-cell') {
    body = (
      <>
        <path d={CAST_OUTLINE} fill={RED} fillOpacity={0.08} stroke={PALE} strokeWidth={1.2} />
        {cells([[12, 12], [18, 16], [24, 12], [30, 16], [36, 12], [42, 16], [14, 17], [45, 11]], 2.5, RED)}
      </>
    );
  } else if (id === 'white-cell') {
    body = (
      <>
        <path d={CAST_OUTLINE} fill={PALE} fillOpacity={0.05} stroke={PALE} strokeWidth={1.2} />
        {cells([[13, 14], [23, 14], [33, 14], [43, 14]], 4.2, PALE)}
        <g fill="#94a3b8">{[13, 23, 33, 43].map((x) => [<circle key={`a${x}`} cx={x - 1} cy={13.4} r={1.1} />, <circle key={`b${x}`} cx={x + 1} cy={14.8} r={1.1} />])}</g>
      </>
    );
  } else if (id === 'granular') {
    body = (
      <>
        <path d={CAST_OUTLINE} fill="#a16207" fillOpacity={0.85} stroke="#d6a45c" strokeWidth={1.2} />
        <g fill="#2a1503">{[[10, 12], [13, 16], [16, 11], [19, 15], [22, 12], [25, 17], [28, 11], [31, 15], [34, 12], [37, 17], [40, 11], [43, 15], [46, 13], [15, 18], [29, 18], [41, 18], [21, 9.6], [35, 9.6]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.25} />)}</g>
      </>
    );
  } else if (id === 'tubular-cell') {
    body = (
      <>
        <path d={CAST_OUTLINE} fill={PALE} fillOpacity={0.05} stroke={PALE} strokeWidth={1.2} />
        {cells([[14, 14], [28, 14], [42, 14]], 4.8, PALE)}
        <g fill="#94a3b8">{[14, 28, 42].map((x) => <circle key={x} cx={x} cy={14} r={1.9} />)}</g>
      </>
    );
  } else if (id === 'fatty') {
    body = (
      <>
        <path d="M9 8H31a6 6 0 0 1 0 12H9a6 6 0 0 1 0 -12Z" fill={PALE} fillOpacity={0.05} stroke={PALE} strokeWidth={1.2} />
        <ellipse cx="47" cy="14" rx="6" ry="8" fill={PALE} fillOpacity={0.05} stroke={PALE} strokeWidth={1.2} />
        <g fill="#fde68a" fillOpacity={0.45} stroke="#fde68a" strokeWidth={0.9}>
          {[[10, 13, 2.6], [16, 16, 1.6], [20, 12, 2.9], [26, 16, 1.8], [30, 12, 2.2], [14, 10.6, 1.2], [46, 10.5, 2.4], [48.5, 16, 2.6], [44.6, 17.4, 1.3]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}
        </g>
      </>
    );
  } else if (id === 'calcium-oxalate') {
    body = (
      <g fill={PALE} fillOpacity={0.08} stroke={PALE} strokeWidth={1.2} strokeLinejoin="round">
        <path d="M8 6H24V22H8ZM8 6L24 22M24 6L8 22" />
        <path d="M34 9H46V21H34ZM34 9L46 21M46 9L34 21" />
      </g>
    );
  } else if (id === 'uric-acid') {
    body = (
      <g fill="#d97706" fillOpacity={0.55} stroke="#fbbf24" strokeWidth={1.2} strokeLinejoin="round">
        <path d="M5 14L16 7L27 14L16 21Z" />
        <path d="M34 8q7 -3 14 0V20q-7 3 -14 0Z" />
      </g>
    );
  } else if (id === 'struvite') {
    body = (
      <g fill={PALE} fillOpacity={0.08} stroke={PALE} strokeWidth={1.2} strokeLinejoin="round">
        <path d="M7 5H49V23H7Z" />
        <path d="M16 11H40V17H16ZM7 5L16 11M49 5L40 11M7 23L16 17M49 23L40 17" fill="none" />
      </g>
    );
  }
  return <svg width="64" height="32" viewBox="0 0 56 28" aria-hidden="true" focusable="false" className="shrink-0">{body}</svg>;
}

/** Sketches of what this report names, each with its name and a line on what it looks like */
function SedimentKey({ m }: { m: Microscopy }) {
  const items: { id: SketchId; name: string }[] = [];
  if (m.rbcPerHpf > 0) items.push(m.dysmorphicRbc ? { id: 'rbc-dysmorphic', name: 'Distorted (dysmorphic) red cells' } : { id: 'rbc', name: 'Red blood cells' });
  if (m.wbcPerHpf > 0) items.push({ id: 'wbc', name: 'White blood cells' });
  if (m.squamous !== 'none') items.push({ id: 'squamous', name: 'Squamous epithelial cells' });
  if (m.bacteria !== 'none') items.push({ id: 'bacteria', name: 'Bacteria' });
  m.casts.forEach((k) => items.push({ id: k, name: CAST_LABEL[k] }));
  m.crystals.forEach((k) => items.push({ id: k, name: CRYSTAL_LABEL[k] }));
  if (!items.length) return null;
  return (
    <div className="mt-3 border-t border-slate-700 pt-2">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">What the named findings look like</h3>
      <ul className="mt-1.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {items.map((it) => (
          <li key={it.id} className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950/50 p-1.5">
            <Sketch id={it.id} />
            <span className="min-w-0 text-xs leading-snug text-slate-300">
              <span className="block font-semibold text-slate-100 first-letter:uppercase">{it.name}</span>
              {SKETCH_LOOK[it.id]}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
        Sketches of shape only: not to scale, and the colors are added (unstained sediment is nearly colorless). They show what each name means, not how much was seen.
      </p>
    </div>
  );
}

/** The reference chart of one pad: every level as a labelled swatch, with this strip's level marked in words */
function ReferenceChart({ pad, level }: { pad: Pad; level: number }) {
  const w = 46, h = 44;
  const width = pad.levels.length * w;
  const text = `Reference chart for ${pad.title}: ${pad.levels.map((l) => l.label).join(', ')}. This strip reads ${padLabel(pad.id, level)}.`;
  return (
    <svg viewBox={`0 0 ${width} ${h}`} width={width} height={h} role="img" aria-label={text} className="max-w-full h-auto">
      {pad.levels.map((l, i) => {
        const on = i === level;
        return (
          <g key={l.label}>
            <rect x={i * w + 4} y={3} width={w - 8} height={18} rx={3} fill={l.color} stroke={on ? '#ffffff' : '#0f172a'} strokeWidth={on ? 2.5 : 1} />
            <text x={i * w + w / 2} y={33} textAnchor="middle" fontSize={10} fontWeight={on ? 700 : 400} fill={on ? '#ffffff' : '#94a3b8'}>{l.label}</text>
            {on && <path d={`M${i * w + w / 2 - 5} 43h10l-5 -6z`} fill="#ffffff" />}
          </g>
        );
      })}
    </svg>
  );
}

function PadRow({ pad, level, checked, flagged, onFlag, showChart, mark }: {
  pad: Pad; level: number; checked: boolean; flagged: boolean; onFlag: (on: boolean) => void; showChart: boolean;
  mark: AttemptMark['pads'][number] | undefined;
}) {
  const id = useId();
  const label = padLabel(pad.id, level);
  return (
    <li className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
      <div className="flex items-center gap-2">
        <PadSwatch color={pad.levels[level].color} />
        <div className="min-w-0 flex-1">
          <div className="text-xs text-slate-400">{pad.title}</div>
          <div className="text-sm font-semibold tabular-nums text-white">{label}</div>
        </div>
        {pad.kind === 'graded' ? (
          <label htmlFor={id} className={`flex shrink-0 items-center gap-1.5 rounded-md px-1.5 text-xs text-slate-200 touch:min-h-[44px] ${checked ? 'opacity-80' : 'cursor-pointer'}`}>
            <input
              id={id} type="checkbox" className={`h-4 w-4 accent-sky-500 ${FOCUS}`} checked={flagged} disabled={checked}
              onChange={(e) => onFlag(e.target.checked)} aria-label={`${pad.title} reads ${label}: mark as abnormal`}
            />
            Abnormal
          </label>
        ) : (
          <span className="shrink-0 text-[11px] text-slate-400">context</span>
        )}
      </div>
      {showChart && <div className="mt-1.5 overflow-x-auto"><ReferenceChart pad={pad} level={level} /></div>}
      {checked && mark && (
        <p className={`mt-1.5 text-xs ${mark.correct ? 'text-emerald-300' : 'text-amber-200'}`}>
          {mark.correct ? '✓ ' : '✗ '}
          {mark.abnormal
            ? (mark.flagged ? 'Correct: abnormal.' : 'Missed: this reading is abnormal.')
            : (mark.flagged ? `Over-called: ${label} is within the expected range for this pad.` : 'Correct: not abnormal.')}
        </p>
      )}
    </li>
  );
}

function PadExplainer({ pad, level, graph }: { pad: Pad; level: number; graph: KnowledgeGraph }) {
  const label = padLabel(pad.id, level);
  const state = pad.kind === 'context' ? 'context reading' : isAbnormal(pad.id, level) ? 'abnormal' : 'not abnormal';
  return (
    <details className="rounded-lg border border-slate-700 bg-slate-950/50">
      <summary className={`flex cursor-pointer items-center gap-2 rounded-lg p-2 text-sm text-slate-200 touch:min-h-[44px] ${FOCUS}`}>
        <PadSwatch color={pad.levels[level].color} size={20} />
        <span className="font-semibold text-white">{pad.title}</span>
        <span className="tabular-nums text-slate-300">{label}</span>
        <span className="ml-auto text-[11px] text-slate-400">{state}</span>
      </summary>
      <div className="space-y-2 border-t border-slate-700 p-2 text-sm">
        <p className="leading-relaxed text-slate-300"><LinkedText text={pad.detects} graph={graph} /></p>
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{pad.kind === 'context' ? 'Misleadingly high or changed' : 'Positive without the disease (false positive)'}</h4>
          <LinkedBullets items={pad.falsePositives} graph={graph} />
        </div>
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{pad.kind === 'context' ? 'Other reading points' : 'Negative despite disease (false negative)'}</h4>
          <LinkedBullets items={pad.falseNegatives} graph={graph} />
        </div>
        <NodeChips ids={[pad.linkId]} graph={graph} label="Read more" />
      </div>
    </details>
  );
}

function Feedback({ c, mark, chosen, graph }: { c: UrineCase; mark: AttemptMark; chosen: PatternId; graph: KnowledgeGraph }) {
  const pattern = PATTERN_BY_ID[c.pattern];
  const why = useMemo(() => reasoning(c), [c]);
  const casts = c.microscopy.casts;
  return (
    <div className="space-y-3">
      <div className={`rounded-lg border p-3 text-sm ${mark.patternCorrect ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-100' : 'border-amber-500/60 bg-amber-500/10 text-amber-100'}`}>
        <p className="font-semibold">
          {mark.patternCorrect ? '✓ Correct pattern: ' : '✗ Not the best fit. The pattern is: '}{pattern.title}.
        </p>
        <p className="mt-1">Pads read correctly: {mark.padsCorrect} of {mark.padsTotal}.
          {mark.missed.length > 0 && ` Missed: ${mark.missed.map((id) => PAD_BY_ID[id].title).join(', ')}.`}
          {mark.overcalled.length > 0 && ` Over-called: ${mark.overcalled.map((id) => PAD_BY_ID[id].title).join(', ')}.`}
        </p>
        {!mark.patternCorrect && (
          <p className="mt-1">
            You chose “{PATTERN_BY_ID[chosen].title}”. {mark.fellForTrap ? <LinkedText text={c.trap.why} graph={graph} /> : 'Follow the rules below in order to see why another pattern comes first.'}
          </p>
        )}
      </div>

      <div>
        <h3 className={HEADING}>Why the rules give this pattern</h3>
        <div className="mt-1 text-sm"><LinkedBullets items={why} graph={graph} /></div>
      </div>
      <div>
        <h3 className={HEADING}>What the pattern means</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-300"><LinkedText text={pattern.meaning} graph={graph} /></p>
        <p className="mt-1 text-sm leading-relaxed text-slate-300"><span className="font-semibold text-slate-100">Next question: </span><LinkedText text={pattern.nextQuestion} graph={graph} /></p>
      </div>
      {mark.patternCorrect && (
        <div>
          <h3 className={HEADING}>The tempting wrong answer: {PATTERN_BY_ID[c.trap.pattern].title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-300"><LinkedText text={c.trap.why} graph={graph} /></p>
        </div>
      )}
      {casts.length > 0 && (
        <div>
          <h3 className={HEADING}>The casts on this report</h3>
          <div className="mt-1 text-sm"><LinkedBullets items={casts.map((k) => CAST_MEANING[k])} graph={graph} /></div>
        </div>
      )}
      <div className="rounded-lg border border-sky-500/50 bg-sky-500/10 p-3 text-sm text-sky-50">
        <span className="font-semibold">Take away: </span><LinkedText text={c.takeaway} graph={graph} />
      </div>
      <p className="text-xs text-slate-400">
        A pattern is not a diagnosis. One urine result is read with the history, the examination and how the sample was collected, and is often repeated. This trainer does not suggest treatment.
      </p>
      <NodeChips ids={pattern.links} graph={graph} label="Pages for this pattern" />
    </div>
  );
}

export default function UrinalysisTrainer() {
  const graph = useGraph();
  const [index, setIndex] = useState(0);
  const [flagged, setFlagged] = useState<PadId[]>([]);
  const [chosen, setChosen] = useState<PatternId | null>(null);
  const [checked, setChecked] = useState(false);
  const [showCharts, setShowCharts] = useState(true);
  const [record, setRecord] = useState<PracticeRecord>({});
  const feedbackRef = useRef<HTMLElement>(null);
  const caseSelectId = useId();
  const groupName = useId();

  useEffect(() => { setRecord(loadRecord()); }, []);

  const c = URINE_CASES[index];
  const options = useMemo(() => patternOptions(c), [c]);
  const lines = useMemo(() => microscopyLines(c.microscopy), [c]);
  const mark = useMemo(() => markAttempt(c, flagged, chosen), [c, flagged, chosen]);
  const summary = recordSummary(record);

  const go = useCallback((i: number) => {
    setIndex((i + URINE_CASES.length) % URINE_CASES.length);
    setFlagged([]); setChosen(null); setChecked(false);
  }, []);
  const check = () => {
    if (chosen === null) return;
    setChecked(true);
    // the record keeps the FIRST check of each case
    if (record[c.id] === undefined) {
      const next = { ...record, [c.id]: mark.patternCorrect };
      setRecord(next);
      saveRecord(next);
    }
    window.setTimeout(() => feedbackRef.current?.focus(), 0);
  };
  const retry = () => { setFlagged([]); setChosen(null); setChecked(false); };
  const resetRecord = () => { setRecord({}); saveRecord({}); };
  const flag = (id: PadId, on: boolean) => setFlagged((f) => (on ? (f.indexOf(id) >= 0 ? f : f.concat(id)) : f.filter((x) => x !== id)));

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-5xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Urinalysis trainer</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Read a synthetic dipstick and microscopy report, mark the abnormal pads, then choose the pattern that fits best. Background: [[lab.urinalysis]], [[lab.urine-microscopy]] and [[proc.urine-specimen-collection]]." graph={graph} />
          </p>
          <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs font-medium text-amber-100">
            {TEACHING_BANNER} All reports are invented. Pad colors are a schematic, not any manufacturer’s chart: read a real strip against its own bottle, at the stated time.
          </p>
        </header>

        <section className={`mt-3 ${PANEL}`} aria-label="Choose a report">
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1">
              <label htmlFor={caseSelectId} className="block text-xs text-slate-400">Report</label>
              <select
                id={caseSelectId} value={index} onChange={(e) => go(Number(e.target.value))}
                className={`mt-0.5 w-full rounded-md border border-slate-600 bg-slate-900 px-2 py-1.5 text-sm text-slate-100 touch:min-h-[44px] ${FOCUS}`}
              >
                {URINE_CASES.map((u, i) => (
                  <option key={u.id} value={i}>Report {i + 1} of {URINE_CASES.length}{record[u.id] === undefined ? '' : record[u.id] ? ' (correct first time)' : ' (attempted)'}</option>
                ))}
              </select>
            </div>
            <Button variant="outline" onClick={() => go(index - 1)}>Previous</Button>
            <Button variant="outline" onClick={() => go(index + 1)}>Next</Button>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Record on this device: {summary.attempted} of {summary.total} attempted, {summary.correct} correct at the first check.{' '}
            {summary.attempted > 0 && <button type="button" onClick={resetRecord} className={`rounded-sm text-sky-300 underline underline-offset-2 touch:min-h-[44px] ${FOCUS}`}>Clear record</button>}
          </p>
        </section>

        <section className={`mt-3 ${PANEL}`} aria-label="History">
          <h2 className={HEADING}>History</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-200">{c.history}</p>
        </section>

        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <section className={PANEL} aria-label="Dipstick">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className={HEADING}>1. Dipstick: tick each abnormal pad</h2>
              <Button variant="outline" active={showCharts} aria-pressed={showCharts} onClick={() => setShowCharts((s) => !s)}>Reference chart</Button>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Each pad shows its color and its reading in words. pH and specific gravity are context: read them, do not tick them.
            </p>
            <div className="mt-2">
              <StripDrawing dipstick={c.dipstick} />
              <p className="mt-0.5 text-[11px] leading-snug text-slate-400">The ten pads as one strip, in the order of the cards below. The order is that of one common ten-pad strip; other products arrange the pads differently.</p>
            </div>
            <p className="sr-only">Whole strip: {stripSummary(c.dipstick)}.</p>
            <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {PADS.map((pad) => (
                <PadRow
                  key={pad.id} pad={pad} level={c.dipstick[pad.id]} checked={checked} showChart={showCharts}
                  flagged={flagged.indexOf(pad.id) >= 0} onFlag={(on) => flag(pad.id, on)}
                  mark={mark.pads.filter((p) => p.id === pad.id)[0]}
                />
              ))}
            </ul>
          </section>

          <div className="min-w-0 space-y-3">
            <section className={PANEL} aria-label="Microscopy report">
              <h2 className={HEADING}>2. Microscopy report</h2>
              <ul className="mt-2 space-y-1 font-mono text-[13px] leading-snug text-slate-200">
                {lines.map((l) => <li key={l} className="break-words">{l}</li>)}
              </ul>
              <p className="mt-2 text-[11px] leading-snug text-slate-400">
                Limits used here: red cells up to {RBC_UPPER_NORMAL_PER_HPF} and white cells up to {WBC_UPPER_NORMAL_PER_HPF} per high-power field count as normal. Laboratories differ.
              </p>
              <SedimentKey m={c.microscopy} />
            </section>

            <section className={PANEL} aria-label="Choose the pattern">
              <fieldset disabled={checked}>
                <legend className={HEADING}>3. Which pattern fits best?</legend>
                <div className="mt-2 space-y-1.5">
                  {options.map((id) => {
                    const p = PATTERN_BY_ID[id];
                    const on = chosen === id;
                    const right = checked && id === c.pattern;
                    const wrong = checked && on && id !== c.pattern;
                    return (
                      <label
                        key={id}
                        className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm touch:min-h-[44px] ${right ? 'border-emerald-500/70 bg-emerald-500/10' : wrong ? 'border-amber-500/70 bg-amber-500/10' : on ? 'border-sky-400 bg-sky-500/10' : 'border-slate-700 bg-slate-950/50 hover:border-slate-500'}`}
                      >
                        <input type="radio" name={groupName} className={`mt-1 h-4 w-4 shrink-0 accent-sky-500 ${FOCUS}`} checked={on} onChange={() => setChosen(id)} />
                        <span className="min-w-0">
                          <span className="block font-semibold text-white">{p.title}{right ? ' ✓ (best fit)' : wrong ? ' ✗ (your answer)' : ''}</span>
                          <span className="block text-xs text-slate-400">{p.short}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {!checked ? (
                  <>
                    <Button variant="outline" onClick={check} disabled={chosen === null} aria-disabled={chosen === null}>Check my reading</Button>
                    {chosen === null && <span className="text-xs text-slate-400">Choose a pattern to check.</span>}
                  </>
                ) : (
                  <>
                    <Button variant="outline" onClick={retry}>Try again</Button>
                    <Button variant="outline" onClick={() => go(index + 1)}>Next report</Button>
                  </>
                )}
              </div>
            </section>
          </div>
        </div>

        {checked && chosen !== null && (
          <section ref={feedbackRef} tabIndex={-1} className={`mt-3 ${PANEL} ${FOCUS}`} aria-label="Feedback" aria-live="polite">
            <h2 className={HEADING}>Feedback</h2>
            <div className="mt-2"><Feedback c={c} mark={mark} chosen={chosen} graph={graph} /></div>
            <h3 className={`mt-4 ${HEADING}`}>Pad by pad: what each detects and how it misleads</h3>
            <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
              {PADS.map((pad) => <PadExplainer key={pad.id} pad={pad} level={c.dipstick[pad.id]} graph={graph} />)}
            </div>
          </section>
        )}

        <footer className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400">
          Education only. Synthetic reports; a simplified, ordered rule set names the pattern. It does not diagnose and does not recommend treatment.
        </footer>
      </div>
    </div>
  );
}

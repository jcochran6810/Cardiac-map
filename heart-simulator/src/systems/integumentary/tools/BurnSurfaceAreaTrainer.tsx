'use client';

import React, { useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  BODY_REGIONS, BURN_CASES, BURN_TRAINER_SOURCES, CLOSE_TOLERANCE_POINTS, DEBRIEF, DEPTHS, DEPTH_ORDER, NEAR_TOLERANCE_POINTS,
  PALM_WITH_FINGERS_PERCENT, REGION_BY_ID, SEE_ALSO, TEACHING_BANNER,
  breakdownByGroup, burnTotals, caseAnswer, describeBurn, formatPercent, gradeDepth, gradeEstimate, paintRegion, palmarEstimate, parseEstimate,
  regionArea,
  type BodyView, type BurnDepth, type BurnMap, type RegionId,
} from '../lib/burnSurfaceArea';

type Brush = BurnDepth | 'erase';

// Depth fills: each differs in lightness AND in pattern (dots, hatching, solid), and every painted region is also
// listed in words, so the chart never relies on color alone.
const C_SKIN = '#1e293b';
const C_OUTLINE = '#94a3b8';
const C_SUPERFICIAL = '#fb7185';
const C_PARTIAL = '#f59e0b';
const C_FULL = '#f1f5f9';
const C_FOCUS = '#38bdf8';

const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';
const CARD = 'rounded-lg border border-slate-700 bg-slate-950/50 p-2';

// ── Chart geometry (viewBox 0 0 100 202). Schematic boxes, drawn for this page. ──────────────────────────────────────

interface Box { x: number; y: number; w: number; h: number; rx: number }
const box = (x: number, y: number, w: number, h: number, rx = 3): Box => ({ x, y, w, h, rx });
const mirror = (b: Box): Box => ({ ...b, x: 100 - b.x - b.w });

const CENTRAL: Partial<Record<RegionId, Box>> = {
  'head-front': box(39, 3, 22, 26, 10), 'head-back': box(39, 3, 22, 26, 10),
  'neck-front': box(44, 29, 12, 7, 1), 'neck-back': box(44, 29, 12, 7, 1),
  chest: box(32, 36, 36, 30), abdomen: box(32, 66, 36, 30),
  'upper-back': box(32, 36, 36, 30), 'lower-back': box(32, 66, 36, 15), buttocks: box(32, 81, 36, 15),
  perineum: box(45, 96, 10, 7, 2),
};
// the limb on the viewer's left
const LIMB: Record<string, Box> = {
  'upper-arm': box(18, 37, 13, 33), forearm: box(18, 70, 13, 30), hand: box(16, 100, 15, 14, 5),
  thigh: box(32, 97, 17.5, 46), 'lower-leg': box(34, 143, 14, 44), foot: box(32, 187, 17, 12, 4),
};

function boxOf(id: RegionId): Box {
  const central = CENTRAL[id];
  if (central) return central;
  const m = /^(right|left)-(.+)-(front|back)$/.exec(id);
  if (!m) return box(0, 0, 0, 0);
  const b = LIMB[m[2]];
  // seen from the front the patient's right is on the viewer's left; seen from behind it is on the viewer's right
  const onViewerLeft = (m[1] === 'right') === (m[3] === 'front');
  return onViewerLeft ? b : mirror(b);
}

const fillOf = (depth: BurnDepth, pid: string) =>
  depth === 'full' ? C_FULL : `url(#${pid}-${depth})`;

/** Where the palm-sized patches of a patchy case are drawn (front view), in order */
const PATCH_SPOTS: { x: number; y: number }[] = [
  { x: 75.5, y: 80 }, { x: 44, y: 78 }, { x: 59, y: 112 }, { x: 57, y: 128 }, { x: 60, y: 88 }, { x: 76, y: 92 }, { x: 40, y: 60 }, { x: 60, y: 50 },
];

function BodyChart({ view, map, patches = 0, onPaint, describedBy }: {
  view: BodyView; map: BurnMap; patches?: number; onPaint?: (id: RegionId) => void; describedBy?: string;
}) {
  const pid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [focused, setFocused] = useState<RegionId | null>(null);
  const regions = BODY_REGIONS.filter((r) => r.view === view);
  const interactive = !!onPaint;
  const title = view === 'front' ? 'Front' : 'Back';
  return (
    <figure className="min-w-0">
      <figcaption className="text-center text-xs uppercase tracking-wider text-slate-400">{title}</figcaption>
      <svg
        viewBox="0 0 100 202" className="mx-auto h-auto w-full max-w-[15rem]"
        role={interactive ? 'group' : 'img'}
        aria-label={interactive ? `${title} of the body: regions to paint` : `Body chart, ${title.toLowerCase()} view. The burned areas are listed in words next to the chart.`}
        aria-describedby={describedBy}
      >
        <defs>
          <pattern id={`${pid}-superficial`} width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="4" height="4" fill="#4c1d2a" />
            <circle cx="2" cy="2" r="1" fill={C_SUPERFICIAL} />
          </pattern>
          <pattern id={`${pid}-partial`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="4" height="4" fill="#78350f" />
            <rect width="2" height="4" fill={C_PARTIAL} />
          </pattern>
        </defs>
        {regions.map((r) => {
          const b = boxOf(r.id);
          const painted = map[r.id];
          const isFocused = focused === r.id;
          const state = painted
            ? `${painted.fraction < 1 ? 'about half, ' : ''}${DEPTHS[painted.depth].label.toLowerCase()}`
            : 'not burned';
          const shapes = (
            <>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.rx} fill={painted && painted.fraction >= 1 ? fillOf(painted.depth, pid) : C_SKIN} />
              {painted && painted.fraction < 1 && (
                <rect x={b.x} y={b.y} width={b.w} height={b.h * painted.fraction} rx={Math.min(b.rx, 3)} fill={fillOf(painted.depth, pid)} />
              )}
              <rect
                x={b.x} y={b.y} width={b.w} height={b.h} rx={b.rx} fill="none"
                stroke={isFocused ? C_FOCUS : C_OUTLINE} strokeWidth={isFocused ? 2 : 0.8}
              />
            </>
          );
          if (!interactive) return <g key={r.id}>{shapes}</g>;
          return (
            <g
              key={r.id} role="button" tabIndex={0} aria-pressed={!!painted}
              aria-label={`${r.label}, ${formatPercent(r.percent)} of the body: ${state}`}
              className="cursor-pointer outline-none"
              onClick={() => onPaint(r.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onPaint(r.id); }
              }}
              onFocus={() => setFocused(r.id)} onBlur={() => setFocused((f) => (f === r.id ? null : f))}
            >
              {shapes}
            </g>
          );
        })}
        {view === 'front' && PATCH_SPOTS.slice(0, patches).map((p, i) => (
          <ellipse key={i} cx={p.x} cy={p.y} rx={2.6} ry={3.6} fill={`url(#${pid}-partial)`} stroke={C_PARTIAL} strokeWidth={0.6} />
        ))}
      </svg>
    </figure>
  );
}

function Legend() {
  const swatch = (depth: BurnDepth) => (
    <svg viewBox="0 0 16 12" className="h-3 w-4 shrink-0" aria-hidden>
      <rect width="16" height="12" rx="2" fill={depth === 'full' ? C_FULL : depth === 'partial' ? '#78350f' : '#4c1d2a'} />
      {depth === 'partial' && <path d="M-2 12L8 -2M4 14L14 -2M10 14L18 2" stroke={C_PARTIAL} strokeWidth={2.2} />}
      {depth === 'superficial' && <g fill={C_SUPERFICIAL}><circle cx="4" cy="4" r="1.3" /><circle cx="10" cy="4" r="1.3" /><circle cx="7" cy="9" r="1.3" /><circle cx="13" cy="9" r="1.3" /></g>}
    </svg>
  );
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300" aria-label="Key to the chart">
      {DEPTH_ORDER.map((d) => (
        <li key={d} className="flex items-center gap-1.5">
          {swatch(d)}{DEPTHS[d].label}{d === 'superficial' ? ' (dots; not counted)' : d === 'partial' ? ' (stripes)' : ' (solid pale)'}
        </li>
      ))}
    </ul>
  );
}

function Breakdown({ map, extraLabel, extra = 0 }: { map: BurnMap; extraLabel?: string; extra?: number }) {
  const rows = breakdownByGroup(map).filter((b) => b.counted > 0 || b.superficial > 0);
  const totals = burnTotals(map);
  if (!rows.length && !extra) return <p className="text-sm text-slate-400">Nothing is painted yet.</p>;
  return (
    <div>
      <ul className="space-y-1.5 text-sm">
        {rows.map((b) => (
          <li key={b.group}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-2">
              <span className="text-slate-200">{b.label}</span>
              <span className="tabular-nums text-slate-100">
                {formatPercent(b.counted)} <span className="text-slate-400">of {formatPercent(b.ofPercent)}</span>
              </span>
            </div>
            <div className="mt-0.5 h-1.5 overflow-hidden rounded bg-slate-700" aria-hidden>
              <div className="h-full bg-amber-400" style={{ width: `${Math.min(100, (b.counted / b.ofPercent) * 100)}%` }} />
            </div>
            {b.superficial > 0 && <div className="text-xs text-slate-400">plus {formatPercent(b.superficial)} superficial, not counted</div>}
          </li>
        ))}
        {extra > 0 && (
          <li className="flex flex-wrap items-baseline justify-between gap-x-2">
            <span className="text-slate-200">{extraLabel}</span>
            <span className="tabular-nums text-slate-100">{formatPercent(extra)}</span>
          </li>
        )}
      </ul>
      <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
        <div className={CARD}><dt className="text-xs text-slate-400">Partial thickness</dt><dd className="tabular-nums text-white">{formatPercent(totals.partial + extra)}</dd></div>
        <div className={CARD}><dt className="text-xs text-slate-400">Full thickness</dt><dd className="tabular-nums text-white">{formatPercent(totals.full)}</dd></div>
      </dl>
      {totals.superficialNotCounted > 0 && (
        <p className="mt-2 text-xs text-slate-400">Superficial burn left out of the total: {formatPercent(totals.superficialNotCounted)}.</p>
      )}
    </div>
  );
}

function DepthGuide() {
  return (
    <details className={PANEL}>
      <summary className="cursor-pointer text-sm font-semibold text-white">Depth guide: appearance, sensation and capillary refill</summary>
      <div className="mt-2 grid gap-2 md:grid-cols-3">
        {DEPTH_ORDER.map((d) => (
          <div key={d} className={CARD}>
            <h3 className="text-sm font-semibold text-white">{DEPTHS[d].label}{DEPTHS[d].counted ? '' : ' (not counted)'}</h3>
            <dl className="mt-1 space-y-1 text-sm text-slate-300">
              <div><dt className="inline text-slate-400">Appearance: </dt><dd className="inline">{DEPTHS[d].appearance}</dd></div>
              <div><dt className="inline text-slate-400">Sensation: </dt><dd className="inline">{DEPTHS[d].sensation}</dd></div>
              <div><dt className="inline text-slate-400">Capillary refill: </dt><dd className="inline">{DEPTHS[d].capillaryRefill}</dd></div>
            </dl>
            <p className="mt-1 text-xs text-slate-400">{DEPTHS[d].note}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-400">Capillary refill: press on the skin until it pales, let go, and watch the color return. Depth is hard to judge early and is often revised.</p>
    </details>
  );
}

// ── Practice mode ────────────────────────────────────────────────────────────────────────────────────────────────────

interface Answer { estimate: number; depth: BurnDepth }

function Practice() {
  const graph = useGraph();
  const inputId = useId();
  const listId = useId();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [draft, setDraft] = useState('');
  const [draftDepth, setDraftDepth] = useState<BurnDepth | null>(null);
  const [problem, setProblem] = useState('');
  const c = BURN_CASES[index];
  const answer = answers[c.id];
  const actual = caseAnswer(c);
  const result = answer ? gradeEstimate(answer.estimate, actual) : null;
  const patchPercent = c.palmPatches ? palmarEstimate(c.palmPatches.count) : 0;
  const done = BURN_CASES.filter((x) => answers[x.id]);
  const closeCount = done.filter((x) => gradeEstimate(answers[x.id].estimate, caseAnswer(x))?.grade === 'close').length;
  const depthCount = done.filter((x) => gradeDepth(x, answers[x.id].depth)).length;

  const go = (i: number) => { setIndex(i); setDraft(''); setDraftDepth(null); setProblem(''); };
  const check = () => {
    const estimate = parseEstimate(draft);
    if (estimate === null) { setProblem('Enter your estimate as a number from 0 to 100.'); return; }
    if (!draftDepth) { setProblem('Choose a depth for the described area.'); return; }
    setProblem('');
    setAnswers((a) => ({ ...a, [c.id]: { estimate, depth: draftDepth } }));
  };
  const lines = describeBurn(c.map, !!answer);

  return (
    <section className={PANEL} aria-label="Practice cases">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Case {index + 1} of {BURN_CASES.length}: {c.title}</h2>
        <span className="text-sm text-slate-300">{done.length} answered · area close in {closeCount} · depth right in {depthCount}</span>
      </div>
      <p className="mt-2 leading-relaxed text-slate-200">{c.stem}</p>

      <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div>
          <div className="grid grid-cols-2 gap-2">
            <BodyChart view="front" map={c.map} patches={c.palmPatches ? c.palmPatches.count : 0} describedBy={listId} />
            <BodyChart view="back" map={c.map} describedBy={listId} />
          </div>
          <div className="mt-2"><Legend /></div>
          <div id={listId} className="mt-2">
            <h3 className="text-xs uppercase tracking-wider text-slate-400">The burn in words</h3>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-slate-300">
              {lines.map((l) => <li key={l}>{l}</li>)}
              {c.palmPatches && (
                <li>
                  {c.palmPatches.count} patient-palm-sized blistered patches ({c.palmPatches.where}): partial thickness{answer ? `, ${formatPercent(patchPercent)}` : ''}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          <div className={CARD}>
            <label htmlFor={inputId} className="block text-sm font-semibold text-white">1. What percentage of the body surface is burned?</label>
            <p className="text-xs text-slate-400">Count partial-thickness and full-thickness burn only.</p>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id={inputId} type="text" inputMode="decimal" autoComplete="off" value={answer ? String(answer.estimate) : draft} disabled={!!answer}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') check(); }}
                className="w-24 rounded-md border border-slate-600 bg-slate-950 px-2 py-1.5 text-base tabular-nums text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 disabled:opacity-70 touch:min-h-[44px]"
              />
              <span className="text-slate-300" aria-hidden>%</span>
            </div>
          </div>

          <fieldset className={CARD} disabled={!!answer}>
            <legend className="float-left w-full text-sm font-semibold text-white">2. How deep is this part of the burn?</legend>
            <dl className="clear-both space-y-1 pt-1 text-sm text-slate-300">
              <div><dt className="inline text-slate-400">Where: </dt><dd className="inline">{c.vignette.site}</dd></div>
              <div><dt className="inline text-slate-400">Appearance: </dt><dd className="inline">{c.vignette.appearance}</dd></div>
              <div><dt className="inline text-slate-400">Sensation: </dt><dd className="inline">{c.vignette.sensation}</dd></div>
              <div><dt className="inline text-slate-400">Capillary refill: </dt><dd className="inline">{c.vignette.capillaryRefill}</dd></div>
            </dl>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Depth of the described area">
              {DEPTH_ORDER.map((d) => {
                const picked = (answer ? answer.depth : draftDepth) === d;
                const right = !!answer && c.vignette.answer === d;
                const wrong = !!answer && picked && !right;
                return (
                  <Button
                    key={d} variant="outline" active={picked && !answer} aria-pressed={picked} onClick={() => setDraftDepth(d)}
                    className={right ? '!border-emerald-400 !text-emerald-200' : wrong ? '!border-rose-400 !text-rose-200' : ''}
                  >
                    {answer ? (right ? '✓ ' : wrong ? '✗ ' : '') : ''}{DEPTHS[d].label}
                  </Button>
                );
              })}
            </div>
          </fieldset>

          {!answer && <Button onClick={check} className="ui-button--active">Check my answers</Button>}
          {problem && <p role="alert" className="text-sm text-amber-200">{problem}</p>}

          <div aria-live="polite">
            {answer && result && (
              <div className="space-y-2 rounded-lg border border-slate-600 bg-slate-950/60 p-3 text-sm">
                <p className="font-semibold text-white">
                  Area: the chart gives {formatPercent(actual)}; you said {formatPercent(answer.estimate)}.{' '}
                  {result.grade === 'close'
                    ? `Close (within ${CLOSE_TOLERANCE_POINTS} points).`
                    : `${result.grade === 'near' ? 'Near' : 'Well off'}: ${formatPercent(Math.abs(result.difference))} ${result.direction === 'over' ? 'too high' : 'too low'}.`}
                </p>
                <Breakdown map={c.map} extra={patchPercent} extraLabel={c.palmPatches ? `${c.palmPatches.count} palm-sized patches × ${PALM_WITH_FINGERS_PERCENT}%` : undefined} />
                <p className="font-semibold text-white">
                  Depth: {gradeDepth(c, answer.depth) ? 'correct' : `not quite; you chose ${DEPTHS[answer.depth].label.toLowerCase()}`}. It is {DEPTHS[c.vignette.answer].label.toLowerCase()}.
                </p>
                <p className="leading-relaxed text-slate-300">{c.vignette.explanation} {DEPTHS[c.vignette.answer].counted ? 'This depth is counted in the percentage.' : 'This depth is not counted in the percentage.'}</p>
                <p className="leading-relaxed text-slate-300"><span className="text-slate-100">Take away: </span><LinkedText text={c.teachingPoint} graph={graph} /></p>
                <p className="text-[11px] text-slate-500">
                  Graded against this trainer’s chart: close is within {CLOSE_TOLERANCE_POINTS} points, near within {NEAR_TOLERANCE_POINTS}. Real estimates vary between observers. No fluid calculation is made here.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={index === 0} onClick={() => go(index - 1)}>Previous</Button>
            <Button variant="outline" disabled={index === BURN_CASES.length - 1} onClick={() => go(index + 1)}>Next case</Button>
            {done.length > 0 && <Button variant="outline" onClick={() => { setAnswers({}); go(0); }}>Start again</Button>}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Build mode ───────────────────────────────────────────────────────────────────────────────────────────────────────

const BRUSHES: { id: Brush; label: string }[] = [
  { id: 'partial', label: 'Partial thickness' },
  { id: 'full', label: 'Full thickness' },
  { id: 'superficial', label: 'Superficial' },
  { id: 'erase', label: 'Erase' },
];

function Build() {
  const [map, setMap] = useState<BurnMap>({});
  const [brush, setBrush] = useState<Brush>('partial');
  const [fraction, setFraction] = useState(1);
  const totals = burnTotals(map);
  const paint = (id: RegionId) => setMap((m) => paintRegion(m, id, brush, fraction));
  const lines = describeBurn(map, true);
  const listButton = (id: RegionId) => {
    const r = REGION_BY_ID[id];
    const p = map[id];
    return (
      <li key={id}>
        <Button variant="outline" active={!!p} aria-pressed={!!p} onClick={() => paint(id)} className="!w-full !justify-between !whitespace-normal text-left">
          <span>{r.label}</span>
          <span className="tabular-nums text-slate-300">{p ? `${DEPTHS[p.depth].label}, ${formatPercent(regionArea(id, p.fraction))}` : formatPercent(r.percent)}</span>
        </Button>
      </li>
    );
  };
  return (
    <section className={PANEL} aria-label="Build a burn">
      <h2 className="text-base font-semibold text-white">Build a burn</h2>
      <p className="mt-1 text-sm text-slate-300">Choose a depth and how much of each region is burned, then tap regions on the chart (or use Tab, then Enter or Space). Tapping a region again with the same brush clears it.</p>

      <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div>
          <div className="space-y-2">
            <div>
              <div className="text-sm text-slate-200" id="burn-brush-label">Brush</div>
              <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby="burn-brush-label">
                {BRUSHES.map((b) => (
                  <Button key={b.id} variant="outline" active={brush === b.id} aria-pressed={brush === b.id} onClick={() => setBrush(b.id)}>{b.label}</Button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-sm text-slate-200" id="burn-coverage-label">How much of the region</div>
              <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby="burn-coverage-label">
                <Button variant="outline" active={fraction === 1} aria-pressed={fraction === 1} onClick={() => setFraction(1)}>All of it</Button>
                <Button variant="outline" active={fraction === 0.5} aria-pressed={fraction === 0.5} onClick={() => setFraction(0.5)}>About half</Button>
              </div>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <BodyChart view="front" map={map} onPaint={paint} />
            <BodyChart view="back" map={map} onPaint={paint} />
          </div>
          <p className="mt-1 text-center text-[11px] text-slate-500">Front: the patient’s right is on your left. Back: the patient’s right is on your right.</p>
          <div className="mt-2"><Legend /></div>
          <details className="mt-3">
            <summary className="cursor-pointer text-sm text-sky-300">Paint from a list instead (easier on a small screen)</summary>
            {(['front', 'back'] as BodyView[]).map((v) => (
              <div key={v} className="mt-2">
                <h3 className="text-xs uppercase tracking-wider text-slate-400">{v === 'front' ? 'Front' : 'Back'}</h3>
                <ul className="mt-1 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
                  {BODY_REGIONS.filter((r) => r.view === v).map((r) => listButton(r.id))}
                </ul>
              </div>
            ))}
          </details>
        </div>

        <div className="min-w-0 space-y-3">
          <div className={CARD}>
            <h3 className="text-xs uppercase tracking-wider text-slate-400">Burned body surface (partial + full thickness)</h3>
            <p className="text-3xl font-semibold tabular-nums text-white" aria-live="polite" aria-atomic="true">
              {formatPercent(totals.counted)}
              <span className="sr-only">
                {' '}of the body surface counted. Partial thickness {formatPercent(totals.partial)}, full thickness {formatPercent(totals.full)}, superficial not counted {formatPercent(totals.superficialNotCounted)}.
              </span>
            </p>
            <p className="text-xs text-slate-400">An adult chart estimate for teaching. It is not used to calculate fluids here.</p>
          </div>
          <div>
            <h3 className="mb-1 text-xs uppercase tracking-wider text-slate-400">By rule-of-nines area</h3>
            <Breakdown map={map} />
          </div>
          {lines.length > 0 && (
            <div>
              <h3 className="mb-1 text-xs uppercase tracking-wider text-slate-400">Painted regions</h3>
              <ul className="list-disc space-y-0.5 pl-5 text-sm text-slate-300">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
            </div>
          )}
          <Button variant="outline" disabled={lines.length === 0} onClick={() => setMap({})}>Clear the chart</Button>
        </div>
      </div>
    </section>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

export default function BurnSurfaceAreaTrainer() {
  const graph = useGraph();
  const [mode, setMode] = useState<'practice' | 'build'>('practice');
  const sources = BURN_TRAINER_SOURCES.map((s) => SOURCE_BY_ID[s]).filter(Boolean);
  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-6xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Burn surface-area trainer</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Estimate how much of an adult's body surface is burned with the rule of nines, and judge depth from appearance, sensation and capillary refill. Background: [[proc.burn-assessment]] and [[cond.thermal-burns]]." graph={graph} />
          </p>
          <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-sm text-amber-100">{TEACHING_BANNER}</p>
        </header>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Mode">
          <Button variant="outline" active={mode === 'practice'} aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}>Practice cases</Button>
          <Button variant="outline" active={mode === 'build'} aria-pressed={mode === 'build'} onClick={() => setMode('build')}>Build a burn</Button>
        </div>

        <div className="mt-3 space-y-4">
          {mode === 'practice' ? <Practice /> : <Build />}
          <DepthGuide />

          <section className={PANEL} aria-label="Debrief">
            <h2 className="text-base font-semibold text-white">Debrief</h2>
            <div className="mt-2 grid gap-3 md:grid-cols-2">
              {DEBRIEF.map((d) => (
                <div key={d.title}>
                  <h3 className="mb-1 text-sm font-semibold text-slate-100">{d.title}</h3>
                  <div className="text-sm"><LinkedBullets items={d.points} graph={graph} /></div>
                </div>
              ))}
            </div>
            <NodeChips ids={SEE_ALSO} graph={graph} label="Related pages" />
          </section>
        </div>

        <footer className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400">
          Education only; synthetic cases. An adult chart: do not use it for children. This tool makes no fluid calculation.
          {sources.length > 0 && <> General background: {sources.map((s) => `${s.title} (${s.year})`).join(' · ')}. The sub-region figures are this trainer’s own teaching split of the rule of nines.</>}
        </footer>
      </div>
    </div>
  );
}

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

// ── Chart geometry (viewBox 0 0 100 202) ─────────────────────────────────────────────────────────────────────────────
// An adult standing with the arms a little away from the trunk and the palms facing forward, drawn for this page. The
// proportions are the usual figure-drawing ones: about seven and a half heads tall, shoulders about two heads wide, the
// crotch near half height, the knees a little over a quarter of the height above the floor and the fingertips at mid-thigh. Every
// sub-region is its own closed outline, so it can be painted, and the outlines tile into one figure. The drawing shows
// WHERE each area is; the percentages come from the table in burnSurfaceArea.ts, not from the drawn sizes.
//
// Every path uses only absolute M, L, C and Q commands with "x y" pairs, so a limb is mirrored by reflecting each x.

const HEAD = 'M50 4C55.6 4 59.6 8.6 59.6 15C59.6 22 56 30 50 30C44 30 40.4 22 40.4 15C40.4 8.6 44.4 4 50 4Z';
// the top edge of the neck follows the jaw line (front) or the hairline (back)
const NECK = 'M45.3 28.1Q50 31.9 54.7 28.1L55.6 35L44.4 35Z';
// chest and upper back: from the base of the neck and the tops of the shoulders down to the lower ribs
const UPPER_TRUNK = 'M44.4 35L55.6 35Q60.5 37.2 66.5 38.5L65 54Q64.2 60 64.5 66L35.5 66Q35.8 60 35 54L33.5 38.5Q39.5 37.2 44.4 35Z';
// abdomen: from the lower ribs to the groin creases
const ABDOMEN = 'M35.5 66L64.5 66C64.2 72 63.6 77 64.4 82C65.4 88 67 92 67.5 96L54.5 102L45.5 102L32.5 96C33 92 34.6 88 35.6 82C36.4 77 35.8 72 35.5 66Z';
const PERINEUM = 'M45.5 102L54.5 102L50.7 109.5Q50 110.6 49.3 109.5Z';
// lower back: from the lower ribs to the top of the pelvis
const LOWER_BACK = 'M35.5 66L64.5 66C64.2 72 63.6 77 64.4 82L65.5 87.4L50 90.5L34.5 87.4L35.6 82C36.4 77 35.8 72 35.5 66Z';
// buttocks: from the top of the pelvis to the folds under the buttocks
const BUTTOCKS = 'M34.5 87.4L50 90.5L65.5 87.4C66.6 90.5 67.4 93.4 67.5 96C68.1 99 68.5 103 68.6 107.4Q59.5 111.4 50.7 108.4L49.3 108.4Q40.5 111.4 31.4 107.4C31.5 103 31.9 99 32.5 96C32.6 93.4 33.4 90.5 34.5 87.4Z';

// the limb on the viewer's left
const LIMB: Record<string, string> = {
  // shoulder (with the deltoid) to the elbow
  'upper-arm': 'M33.5 38.5C29.5 38.8 26.4 42 26 47C25.6 55 23.8 63 22.4 71L30.4 73.2C31.6 66 33.6 60 35 54Z',
  forearm: 'M22.4 71L30.4 73.2C29.4 82 26 91 23.4 99.6L17.6 98C17.8 90 19 80 22.4 71Z',
  // the thumb is on the outer side: the palms face forward
  hand: 'M17.6 98C15.4 99.6 13 102.6 11.8 106.4C11.3 108.2 12.9 109.2 13.8 107.8L15.2 105.2C14.4 108.6 13.9 112 14.3 115C14.8 117.8 19.6 118.4 20.6 115.6C21.8 111 23.1 105.4 23.4 99.6Z',
  // front of the thigh: from the groin crease to the knee
  thigh: 'M32.5 96L45.5 102L49.3 109.5C49.2 121 47.6 133 46.6 144L36.2 144C34.5 133 31 121 31.4 108C31.5 103 31.9 99 32.5 96Z',
  'lower-leg': 'M36.2 144L46.6 144C47.7 150 47.8 157 47.2 163C46.6 172 45.6 180 45.6 188L39.6 188C39 180 36 170 35.3 161C34.9 155 35.3 149 36.2 144Z',
  foot: 'M39.6 188L45.6 188C46 191 47.4 194 47.2 196.4C47 198.6 44 199 41.6 199C38.8 199 36.4 198.6 36.2 196.6C36 194 39 191.5 39.6 188Z',
};
// back of the thigh: from the fold under the buttock to the knee
const THIGH_BACK = 'M31.4 107.4Q40.5 111.4 49.3 108.4C49.2 121 47.6 133 46.6 144L36.2 144C34.5 133 31 121 31.4 107.4Z';

const CENTRAL: Partial<Record<RegionId, string>> = {
  'head-front': HEAD, 'head-back': HEAD, 'neck-front': NECK, 'neck-back': NECK,
  chest: UPPER_TRUNK, abdomen: ABDOMEN, 'upper-back': UPPER_TRUNK, 'lower-back': LOWER_BACK, buttocks: BUTTOCKS, perineum: PERINEUM,
};

const mirrorPath = (d: string) =>
  d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_m, x: string, y: string) => `${Math.round((100 - Number(x)) * 10) / 10} ${y}`);

function pathOf(id: RegionId): string {
  const central = CENTRAL[id];
  if (central) return central;
  const m = /^(right|left)-(.+)-(front|back)$/.exec(id);
  if (!m) return '';
  const d = m[2] === 'thigh' && m[3] === 'back' ? THIGH_BACK : LIMB[m[2]];
  // seen from the front the patient's right is on the viewer's left; seen from behind it is on the viewer's right
  const onViewerLeft = (m[1] === 'right') === (m[3] === 'front');
  return onViewerLeft ? d : mirrorPath(d);
}

type Point = [number, number];

/** The outline as a polygon (curves sampled), used only to measure the drawing */
function polygonOf(d: string): Point[] {
  const pts: Point[] = [];
  const re = /([MLCQ])([^MLCQZ]*)/g;
  let cur: Point = [0, 0];
  let m = re.exec(d);
  while (m) {
    const n = m[2].trim().split(/\s+/).map(Number);
    if (m[1] === 'M' || m[1] === 'L') {
      cur = [n[0], n[1]];
      pts.push(cur);
    } else {
      // a quadratic curve is raised to the equivalent cubic
      const p0 = cur;
      const c: number[] = m[1] === 'C' ? n : [p0[0] + (2 / 3) * (n[0] - p0[0]), p0[1] + (2 / 3) * (n[1] - p0[1]), n[2] + (2 / 3) * (n[0] - n[2]), n[3] + (2 / 3) * (n[1] - n[3]), n[2], n[3]];
      for (let i = 1; i <= 8; i++) {
        const t = i / 8, u = 1 - t;
        pts.push([
          u * u * u * p0[0] + 3 * u * u * t * c[0] + 3 * u * t * t * c[2] + t * t * t * c[4],
          u * u * u * p0[1] + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t * t * t * c[5],
        ]);
      }
      cur = [c[4], c[5]];
    }
    m = re.exec(d);
  }
  return pts;
}

const polygonArea = (p: Point[]) => Math.abs(p.reduce((sum, a, i) => { const b = p[(i + 1) % p.length]; return sum + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;

/** The part of a polygon above the horizontal line y = y0 */
function above(p: Point[], y0: number): Point[] {
  const out: Point[] = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const aIn = a[1] <= y0, bIn = b[1] <= y0;
    if (aIn) out.push(a);
    if (aIn !== bIn) out.push([a[0] + ((y0 - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), y0]);
  });
  return out;
}

const splitCache: Record<string, number> = {};

/** The height at which `fraction` of the outline's drawn area lies above: "about half" is painted as half the area */
function splitY(d: string, fraction: number): number {
  const key = `${fraction}|${d}`;
  if (splitCache[key] !== undefined) return splitCache[key];
  const poly = polygonOf(d);
  const total = polygonArea(poly);
  let lo = Math.min(...poly.map((q) => q[1])), hi = Math.max(...poly.map((q) => q[1]));
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (polygonArea(above(poly, mid)) < total * fraction) lo = mid; else hi = mid;
  }
  splitCache[key] = (lo + hi) / 2;
  return splitCache[key];
}

const fillOf = (depth: BurnDepth, pid: string) =>
  depth === 'full' ? C_FULL : `url(#${pid}-${depth})`;

/**
 * Where the palm-sized patches of a patchy case are drawn (front view), in order. One patch stands for the patient's
 * palm with the fingers, about 1% of the body surface, so each is drawn at about 1% of the figure's drawn area (close
 * to the size of the figure's own hand).
 */
const PATCH_SPOTS: { x: number; y: number; rx: number; ry: number; rot: number }[] = [
  { x: 76.6, y: 85.5, rx: 3, ry: 10.8, rot: -12 }, // left forearm (the patient's left is on the viewer's right)
  { x: 43.6, y: 76, rx: 6, ry: 6.4, rot: 0 }, // abdomen
  { x: 59.4, y: 117, rx: 5.4, ry: 7, rot: 0 }, // front of the left thigh
  { x: 58.9, y: 134.2, rx: 4.6, ry: 7.6, rot: 0 }, // front of the left thigh
  { x: 57, y: 89.5, rx: 6, ry: 6.2, rot: 0 }, // abdomen
  { x: 42.4, y: 91, rx: 5.6, ry: 5.8, rot: 0 }, { x: 42.6, y: 51, rx: 6, ry: 6.4, rot: 0 }, { x: 57.4, y: 51, rx: 6, ry: 6.4, rot: 0 },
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
          const d = pathOf(r.id);
          const painted = map[r.id];
          const state = painted
            ? `${painted.fraction < 1 ? 'about half, ' : ''}${DEPTHS[painted.depth].label.toLowerCase()}`
            : 'not burned';
          const shapes = (
            <>
              <path d={d} fill={painted && painted.fraction >= 1 ? fillOf(painted.depth, pid) : C_SKIN} />
              {painted && painted.fraction < 1 && (
                <>
                  <clipPath id={`${pid}-clip-${r.id}`}><path d={d} /></clipPath>
                  {/* part of a sub-region: its upper part, cut where that share of the drawn area lies above */}
                  <rect x={0} y={0} width={100} height={splitY(d, painted.fraction)} fill={fillOf(painted.depth, pid)} clipPath={`url(#${pid}-clip-${r.id})`} />
                </>
              )}
              <path d={d} fill="none" stroke={C_OUTLINE} strokeWidth={0.8} strokeLinejoin="round" />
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
          <ellipse key={i} cx={p.x} cy={p.y} rx={p.rx} ry={p.ry} transform={p.rot ? `rotate(${p.rot} ${p.x} ${p.y})` : undefined} fill={`url(#${pid}-partial)`} stroke={C_PARTIAL} strokeWidth={0.6} />
        ))}
        {/* the keyboard focus ring, drawn last so that no neighbouring region covers it */}
        {focused && <path d={pathOf(focused)} fill="none" stroke={C_FOCUS} strokeWidth={2} strokeLinejoin="round" pointerEvents="none" />}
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

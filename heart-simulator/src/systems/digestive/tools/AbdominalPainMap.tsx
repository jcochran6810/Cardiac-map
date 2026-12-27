'use client';

import React, { useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedText, NodeLink } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import {
  DIFFERENTIAL_REMINDER, DIFFUSE, EMPTY_TALLY, GUT_SEGMENTS, MODEL_OMISSIONS, PAIN_TYPES, QUADRANTS, REGIONS, REGION_BY_ID, VIGNETTES, VIGNETTE_BY_ID,
  causesByGroup, gradeAnswer, isQuadrant, isRegion, mimicsFor, nextVignetteId, organsFor, quadrantsOfRegion, quizOptions, referredFor,
  regionsOfSite, siteAka, siteTitle, tallyAfter,
  type Cause, type CauseGroupId, type OrganId, type QuadrantId, type QuizTally, type ReferredSiteId, type RegionId, type SiteId,
} from '../lib/abdominalPain';

const BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';

// colors: every colored thing is also named in words (labels, lists, badges), so nothing depends on color vision
const C_OUTLINE = '#64748b';
const C_LINE = '#94a3b8';
const C_LABEL = '#cbd5e1';
const C_SELECTED = '#38bdf8';
const C_ORGAN = '#94a3b8';
const C_ORGAN_ON = '#fbbf24';

// The drawing: the front of the trunk at about 7 units to the centimetre (adult proportions). The PATIENT'S right is the viewer's left.
// Surface landmarks follow the usual anatomy-text descriptions: midclavicular lines; subcostal plane through the lowest point of the costal
// margin (L3); navel at L3/L4; transtubercular plane through the tubercles of the iliac crests (L5); transpyloric plane (L1) halfway between
// the jugular notch and the pubic symphysis, where the costal margin crosses the midclavicular line at the tip of the ninth costal cartilage.
type Pt = [number, number];
const VIEW_W = 300;
const VIEW_H = 432;
const MID_X = 150;
const MCL_R = 92;
const MCL_L = VIEW_W - MCL_R;
const Y_TOP = 120;
const Y_TRANSPYLORIC = 217;
const Y_SUBCOSTAL = 256;
const Y_NAVEL = 277;
const Y_TUBERCLES = 309;
const Y_PUBIS = 378;
const ASIS_R: Pt = [59, 330];
const PUBIC_TUBERCLE_R: Pt = [130, Y_PUBIS];
/** where the midclavicular line meets the inguinal ligament (close to the mid-inguinal point) */
const Y_MCL_GROIN = 352;
/** Murphy's point: right costal margin at the midclavicular line (tip of the ninth costal cartilage), over the gallbladder fundus */
const MURPHY: Pt = [MCL_R, Y_TRANSPYLORIC];
/** McBurney's point: one third of the way from the right anterior superior iliac spine to the navel */
const MCBURNEY: Pt = [ASIS_R[0] + (MID_X - ASIS_R[0]) / 3, ASIS_R[1] + (Y_NAVEL - ASIS_R[1]) / 3];

const mirror = (list: Pt[]): Pt[] => list.map(([x, y]) => [VIEW_W - x, y] as Pt).reverse();
const points = (list: Pt[]) => list.map(([x, y]) => `${x},${y}`).join(' ');

// outlines of the sites on the patient's right; the left side is the mirror image
const R_HYPOCHONDRIAC: Pt[] = [[37, Y_TOP], [MCL_R, Y_TOP], [MCL_R, Y_SUBCOSTAL], [45, Y_SUBCOSTAL]];
const R_LUMBAR: Pt[] = [[45, Y_SUBCOSTAL], [MCL_R, Y_SUBCOSTAL], [MCL_R, Y_TUBERCLES], [42, Y_TUBERCLES], [47, Y_NAVEL]];
const R_ILIAC: Pt[] = [[42, Y_TUBERCLES], [MCL_R, Y_TUBERCLES], [MCL_R, Y_MCL_GROIN], ASIS_R];
const R_UPPER: Pt[] = [[37, Y_TOP], [MID_X, Y_TOP], [MID_X, Y_NAVEL], [47, Y_NAVEL], [45, Y_SUBCOSTAL]];
const R_LOWER: Pt[] = [[47, Y_NAVEL], [MID_X, Y_NAVEL], [MID_X, Y_PUBIS], PUBIC_TUBERCLE_R, ASIS_R, [42, Y_TUBERCLES]];

const REGION_SHAPE: Record<RegionId, Pt[]> = {
  'right-hypochondriac': R_HYPOCHONDRIAC,
  epigastric: [[MCL_R, Y_TOP], [MCL_L, Y_TOP], [MCL_L, Y_SUBCOSTAL], [MCL_R, Y_SUBCOSTAL]],
  'left-hypochondriac': mirror(R_HYPOCHONDRIAC),
  'right-lumbar': R_LUMBAR,
  umbilical: [[MCL_R, Y_SUBCOSTAL], [MCL_L, Y_SUBCOSTAL], [MCL_L, Y_TUBERCLES], [MCL_R, Y_TUBERCLES]],
  'left-lumbar': mirror(R_LUMBAR),
  'right-iliac': R_ILIAC,
  hypogastric: [[MCL_R, Y_TUBERCLES], [MCL_L, Y_TUBERCLES], [MCL_L, Y_MCL_GROIN], [VIEW_W - PUBIC_TUBERCLE_R[0], Y_PUBIS], PUBIC_TUBERCLE_R, [MCL_R, Y_MCL_GROIN]],
  'left-iliac': mirror(R_ILIAC),
};
const QUADRANT_SHAPE: Record<QuadrantId, Pt[]> = { ruq: R_UPPER, luq: mirror(R_UPPER), rlq: R_LOWER, llq: mirror(R_LOWER) };

const MAP_LABEL: Record<RegionId, { x: number; y: number; lines: string[] }> = {
  'right-hypochondriac': { x: 65, y: 129, lines: ['R hypo-', 'chondriac'] },
  epigastric: { x: MID_X, y: 130, lines: ['Epigastric'] },
  'left-hypochondriac': { x: 235, y: 129, lines: ['L hypo-', 'chondriac'] },
  'right-lumbar': { x: 68.5, y: 284, lines: ['R lumbar'] },
  umbilical: { x: MID_X, y: 305, lines: ['Umbilical'] },
  'left-lumbar': { x: 231.5, y: 284, lines: ['L lumbar'] },
  'right-iliac': { x: 68, y: 330, lines: ['R iliac'] },
  hypogastric: { x: MID_X, y: 324, lines: ['Hypogastric'] },
  'left-iliac': { x: 232, y: 330, lines: ['L iliac'] },
};
const QUADRANT_LABEL: Record<QuadrantId, Pt> = { ruq: [98, 133], luq: [202, 133], rlq: [98, 291], llq: [202, 291] };

/** half of the trunk outline (the patient's right): neck, shoulder, flank, hip and the top of the thigh; the other half is its mirror image */
const TRUNK_HALF = 'M150 6H116C116 18 108 26 92 30C66 35 40 32 24 38C12 43 8 58 12 74C16 88 28 96 34 110C38 128 40 150 41 172C42 200 44 232 45 256C46 264 47 270 47 277C47 290 44 300 42 309C37 326 34 342 34 360C34 380 36 398 38 414H134C138 408 144 403 150 400';
/** right costal margin: from the xiphisternal joint through the tip of the ninth costal cartilage to its lowest point */
const COSTAL_MARGIN_R = `M150 158C128 178 106 200 ${MCL_R} ${Y_TRANSPYLORIC}S60 246 45 ${Y_SUBCOSTAL}`;
/**
 * A kidney seen from the front (about 10 cm long, 5 cm wide), centred on 0,0, with its hilum facing the midline (drawn for the
 * patient's left). Surface marking used below: the hilum about 5 cm from the midline, at the level of L1 to L2 (the transpyloric
 * plane crosses the upper part of the right hilum and the lower part of the left), the upper pole nearer the midline than the lower.
 */
const KIDNEY = 'M-3.6-36.3C10.8-38.5 19.2-19.8 19.2 0C19.2 19.8 10.8 38.5-3.6 36.3C-15.6 35.2-16.8 19.8-10.8 11C-7.2 4.4-7.2-4.4-10.8-11C-16.8-19.8-15.6-35.2-3.6-36.3z';

/** Schematic organ outlines (original, drawn for this page), placed on their usual surface projections. Dashed: at the back of the abdomen. */
const ORGAN_SHAPE: Record<OrganId, (color: string) => React.ReactNode> = {
  liver: (s) => <path d="M51 249C49 224 49 196 53 172C58 150 74 139 91 140C113 142 132 152 150 156C166 159 182 159 194 164C196 172 187 186 176 194C167 200 158 204 150 206C131 210 111 212 94 215C81 225 67 239 51 249z" fill={s} fillOpacity={0.1} stroke={s} strokeWidth={1.5} />,
  gallbladder: (s) => <ellipse cx={94} cy={213} rx={5} ry={9} transform="rotate(25 94 213)" fill={s} fillOpacity={0.25} stroke={s} strokeWidth={1.5} />,
  stomach: (s) => <path d="M166 173C168 156 182 146 196 146C213 147 224 164 223 186C222 213 206 242 186 247C166 251 150 234 139 224L137 213C150 214 163 212 165 201C167 191 165 182 166 173z" fill={s} fillOpacity={0.1} stroke={s} strokeWidth={1.5} />,
  duodenum: (s) => <path d="M136 218Q122 208 116 221V243Q116 253 128 253H154Q166 252 167 238" fill="none" stroke={s} strokeWidth={5} strokeLinecap="round" opacity={0.8} />,
  pancreas: (s) => <path d="M122 232C122 223 131 219 141 220C156 216 180 209 199 201C209 196 222 191 226 196C229 202 217 208 205 213C187 221 167 227 152 229C149 240 142 248 132 248C124 248 122 240 122 232z" fill="none" stroke={s} strokeWidth={1.5} strokeDasharray="3 2" />,
  spleen: (s) => <ellipse cx={235} cy={188} rx={10} ry={23} transform="rotate(-25 235 188)" fill={s} fillOpacity={0.1} stroke={s} strokeWidth={1.5} />,
  'right-kidney': (s) => (
    <g fill="none" stroke={s}>
      <path d={KIDNEY} transform="translate(107 223) scale(-1 1) rotate(-15)" strokeWidth={1.5} strokeDasharray="3 2" />
      <path d="M115 231C122 270 120 310 139 364" strokeWidth={1} />
    </g>
  ),
  'left-kidney': (s) => (
    <g fill="none" stroke={s}>
      <path d={KIDNEY} transform="translate(193 214) rotate(-15)" strokeWidth={1.5} strokeDasharray="3 2" />
      <path d="M185 222C178 262 180 304 161 364" strokeWidth={1} />
    </g>
  ),
  'small-intestine': (s) => <path d="M110 287q10-9 20 0t20 0t20 0t20 0M106 299q11-9 22 0t22 0t22 0t22 0M110 311q10-9 20 0t20 0t20 0t20 0M126 336q8-8 16 0t16 0t16 0" fill="none" stroke={s} strokeWidth={1.5} strokeLinecap="round" />,
  appendix: (s) => <g fill="none" stroke={s} strokeLinecap="round"><path d="M76 318L77 326" strokeWidth={14} opacity={0.7} /><path d="M85 315q9 9 4 25" strokeWidth={2.5} /></g>,
  'ascending-colon': (s) => <path d="M72 301V258" fill="none" stroke={s} strokeWidth={10} strokeLinecap="round" opacity={0.7} />,
  'transverse-colon': (s) => <path d="M84 246C104 266 130 268 150 266C182 262 214 246 229 219" fill="none" stroke={s} strokeWidth={10} strokeLinecap="round" opacity={0.7} />,
  'descending-colon': (s) => <path d="M234 233V302" fill="none" stroke={s} strokeWidth={9} strokeLinecap="round" opacity={0.7} />,
  'sigmoid-colon': (s) => <path d="M232 315C232 330 220 337 208 333C196 329 188 322 178 328C170 333 168 342 164 350" fill="none" stroke={s} strokeWidth={8} strokeLinecap="round" opacity={0.7} />,
  bladder: (s) => <ellipse cx={150} cy={367} rx={15} ry={8.5} fill={s} fillOpacity={0.1} stroke={s} strokeWidth={1.5} />,
  'uterus-ovaries': (s) => (
    <g fill="none" stroke={s} strokeWidth={1.3}>
      <path d="M142 347q8-8 16 0q-2 11-8 14q-6-3-8-14z" /><path d="M142 346q-14-8-26-3M158 346q14-8 26-3" />
      <circle cx={112} cy={345} r={4.5} /><circle cx={188} cy={345} r={4.5} />
    </g>
  ),
  aorta: (s) => <path d="M154 197V290M154 290l-17 28M154 290l17 28" fill="none" stroke={s} strokeWidth={4} strokeLinecap="round" opacity={0.75} />,
};
const ORGAN_ORDER = Object.keys(ORGAN_SHAPE) as OrganId[];

/** referred-pain sites that can be shown on a drawing of the front of the body */
const REFERRED_MARK: Partial<Record<ReferredSiteId, { points: [number, number][]; label: string; lx: number; ly: number; anchor: 'start' | 'middle' | 'end' }>> = {
  'right-shoulder-tip': { points: [[20, 46]], label: 'R shoulder tip', lx: 30, ly: 68, anchor: 'start' },
  'left-shoulder-tip': { points: [[280, 46]], label: 'L shoulder tip', lx: 270, ly: 68, anchor: 'end' },
  groin: { points: [[118, 378], [182, 378]], label: 'groin', lx: 150, ly: 393, anchor: 'middle' },
};

type MapView = 'regions' | 'quadrants';

function AbdomenMap({ view, selected, showOrgans, interactive, onSelect }: {
  view: MapView; selected: SiteId; showOrgans: boolean; interactive: boolean; onSelect: (id: SiteId) => void;
}) {
  const [focused, setFocused] = useState<SiteId | null>(null);
  const lit = regionsOfSite(selected);
  const organsHere = organsFor(selected).map((o) => o.id);
  const referred = referredFor(selected);
  const hot = (id: SiteId) => (interactive ? {
    role: 'button', tabIndex: 0, 'aria-pressed': selected === id, 'aria-label': `${siteTitle(id)}${selected === id ? ' (selected)' : ''}`,
    onClick: () => onSelect(id),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onSelect(id); } },
    onFocus: () => setFocused(id), onBlur: () => setFocused(null),
    style: { cursor: 'pointer', outline: 'none' } as React.CSSProperties,
  } : { 'aria-hidden': true });
  const summary = `Front view of the trunk from the shoulders to the groin. ${view === 'regions' ? 'The abdomen is divided into nine regions in a three by three grid by the two midclavicular lines, the subcostal plane and the transtubercular plane' : 'The abdomen is divided into four quadrants by the midline and a horizontal line through the navel'}; the patient's right is on the left of the drawing. Highlighted: ${siteTitle(selected)}.${showOrgans ? ` Organs outlined beneath it: ${organsFor(selected).map((o) => o.title).join(', ')}.` : ''}${referred.length ? ` Referred pain sites: ${referred.map((r) => r.site.title).join(', ')}.` : ''} Two surface points are numbered: 1, Murphy's point, on the right costal margin at the midclavicular line; 2, McBurney's point, one third of the way from the right anterior superior iliac spine to the navel.`;
  const outline = (id: SiteId) => ({
    fill: 'transparent', stroke: selected === id ? C_SELECTED : focused === id ? '#ffffff' : 'none',
    strokeWidth: selected === id ? 2.5 : 2, strokeDasharray: focused === id ? '5 3' : undefined, strokeLinejoin: 'round' as const,
  });

  return (
    <div>
      <p className="sr-only" aria-live="polite">{summary}</p>
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="mx-auto block h-auto w-full max-w-sm select-none" role="group" aria-label="Map of the abdomen. Choose a site.">
        {/* trunk and its surface landmarks */}
        <g aria-hidden>
          <path d={`${TRUNK_HALF}z`} fill="#0f172a" />
          <path d={`${TRUNK_HALF}z`} fill="#0f172a" transform={`matrix(-1 0 0 1 ${VIEW_W} 0)`} />
          <g fill="none" stroke={C_OUTLINE} strokeWidth={1.5} strokeLinejoin="round">
            <path d={TRUNK_HALF} />
            <path d={TRUNK_HALF} transform={`matrix(-1 0 0 1 ${VIEW_W} 0)`} />
          </g>
          <g fill="none" stroke={C_OUTLINE} strokeWidth={1} strokeLinecap="round">
            {/* clavicles and jugular notch */}
            <path d="M139 55Q112 51 92 47T44 41M161 55Q188 51 208 47T256 41M139 55Q150 60 161 55" />
            {/* costal margins */}
            <path d={COSTAL_MARGIN_R} strokeDasharray="2 3" />
            <path d={COSTAL_MARGIN_R} strokeDasharray="2 3" transform={`matrix(-1 0 0 1 ${VIEW_W} 0)`} />
          </g>
        </g>

        {/* highlight of the chosen site (always drawn on the nine-region grid so quadrant overlap can be seen) */}
        <g aria-hidden>
          {selected !== 'diffuse' && isQuadrant(selected) && view === 'quadrants'
            ? <polygon points={points(QUADRANT_SHAPE[selected])} fill={C_SELECTED} opacity={0.22} />
            : lit.map((id) => <polygon key={id} points={points(REGION_SHAPE[id])} fill={C_SELECTED} opacity={selected === 'diffuse' ? 0.12 : 0.22} />)}
        </g>

        {showOrgans && (
          <g aria-hidden>
            {ORGAN_ORDER.map((id) => <g key={id}>{ORGAN_SHAPE[id](organsHere.indexOf(id) >= 0 ? C_ORGAN_ON : C_ORGAN)}</g>)}
          </g>
        )}

        {/* the lines that divide the abdomen, and the bony landmarks that define them */}
        <g aria-hidden fill="none" stroke={C_LINE} strokeWidth={1}>
          {/* upper limit under the ribs; iliac crests from tubercle to anterior superior iliac spine; inguinal ligaments; pubic crest */}
          <path d={`M37 ${Y_TOP}H263M42 ${Y_TUBERCLES}Q48 322 ${ASIS_R[0]} ${ASIS_R[1]}L${PUBIC_TUBERCLE_R[0]} ${Y_PUBIS}H${VIEW_W - PUBIC_TUBERCLE_R[0]}L${VIEW_W - ASIS_R[0]} ${ASIS_R[1]}Q252 322 258 ${Y_TUBERCLES}`} />
          {view === 'regions' ? (<>
            <path d={`M${MCL_R} ${Y_TOP}V${Y_MCL_GROIN}M${MCL_L} ${Y_TOP}V${Y_MCL_GROIN}M45 ${Y_SUBCOSTAL}H255M42 ${Y_TUBERCLES}H258`} />
            {/* the midclavicular lines start at the middle of each clavicle */}
            <path d={`M${MCL_R} 47V${Y_TOP}M${MCL_L} 47V${Y_TOP}`} strokeDasharray="1.5 3" />
          </>) : <path d={`M${MID_X} ${Y_TOP}V${Y_PUBIS}M47 ${Y_NAVEL}H253`} />}
          <circle cx={MID_X} cy={Y_NAVEL} r={3} fill="#0f172a" />
          <circle cx={ASIS_R[0]} cy={ASIS_R[1]} r={1.8} fill={C_LINE} stroke="none" />
          <circle cx={VIEW_W - ASIS_R[0]} cy={ASIS_R[1]} r={1.8} fill={C_LINE} stroke="none" />
          {/* the line from the right anterior superior iliac spine to the navel, on which McBurney's point lies */}
          <path d={`M${ASIS_R[0]} ${ASIS_R[1]}L${MID_X - 3} ${Y_NAVEL + 1.7}`} strokeWidth={0.8} strokeDasharray="2 2" />
        </g>
        <g aria-hidden fontSize={7} fill={C_LINE}>
          {view === 'regions' && <><text x={96} y={84}>midclavicular</text><text x={96} y={92}>line</text></>}
          <text x={41} y={251} textAnchor="end">costal</text><text x={41} y={259} textAnchor="end">margin</text>
          <text x={38} y={305} textAnchor="end">iliac</text><text x={38} y={313} textAnchor="end">tubercle</text>
          <text x={38} y={343}>ASIS</text>
        </g>
        <g aria-hidden fontSize={8} fill={C_LABEL} textAnchor="middle" style={{ paintOrder: 'stroke' }} stroke="#0f172a" strokeWidth={2.5}>
          {view === 'regions'
            ? REGIONS.map((r) => MAP_LABEL[r.id].lines.map((line, i) => <text key={`${r.id}-${line}`} x={MAP_LABEL[r.id].x} y={MAP_LABEL[r.id].y + i * 8.5}>{line}</text>))
            : QUADRANTS.map((q) => <text key={q.id} x={QUADRANT_LABEL[q.id][0]} y={QUADRANT_LABEL[q.id][1]} fontSize={10}>{q.short}</text>)}
        </g>

        {/* referred pain sites that are visible from the front */}
        <g aria-hidden>
          {referred.map(({ site }) => {
            const m = REFERRED_MARK[site.id];
            if (!m) return null;
            return (
              <g key={site.id}>
                {m.points.map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r={7} fill="none" stroke={C_ORGAN_ON} strokeWidth={2} strokeDasharray="3 2" />)}
                <text x={m.lx} y={m.ly} fontSize={8} fill={C_ORGAN_ON} textAnchor={m.anchor} style={{ paintOrder: 'stroke' }} stroke="#0f172a" strokeWidth={2.5}>{m.label}</text>
              </g>
            );
          })}
        </g>

        {/* the parts that can be chosen */}
        {view === 'regions'
          ? REGIONS.map((r) => <g key={r.id} {...hot(r.id)}><polygon points={points(REGION_SHAPE[r.id])} {...outline(r.id)} /></g>)
          : QUADRANTS.map((q) => <g key={q.id} {...hot(q.id)}><polygon points={points(QUADRANT_SHAPE[q.id])} {...outline(q.id)} /></g>)}

        {/* two named surface points; the numbers are explained under the drawing (drawn last so the selection outline does not hide them) */}
        <g aria-hidden pointerEvents="none">
          {([[MURPHY, '1', -8.5, -3], [MCBURNEY, '2', 8.5, 5.5]] as [Pt, string, number, number][]).map(([[x, y], n, dx, dy]) => (
            <g key={n}>
              <circle cx={x} cy={y} r={3} fill="#0f172a" stroke="#f8fafc" strokeWidth={1.2} />
              <text x={x + dx} y={y + dy} fontSize={8} fontWeight={700} fill="#f8fafc" textAnchor="middle" style={{ paintOrder: 'stroke' }} stroke="#0f172a" strokeWidth={2.5}>{n}</text>
            </g>
          ))}
        </g>

        <g aria-hidden fontSize={8.5} fill={C_LINE}>
          <text x={4} y={VIEW_H - 4}>Patient’s right</text>
          <text x={VIEW_W - 4} y={VIEW_H - 4} textAnchor="end">Patient’s left</text>
        </g>
      </svg>
    </div>
  );
}

function Badge({ tone, children }: { tone: 'urgent' | 'mimic'; children: React.ReactNode }) {
  return (
    <span className={`ml-1.5 inline-block rounded border px-1 py-px align-middle text-[10px] font-medium leading-tight ${tone === 'urgent' ? 'border-rose-400/70 text-rose-200' : 'border-violet-400/70 text-violet-200'}`}>
      {children}
    </span>
  );
}

function CauseName({ cause, graph }: { cause: Cause; graph: KnowledgeGraph }) {
  return cause.linkId ? <NodeLink id={cause.linkId} graph={graph}>{cause.title}</NodeLink> : <>{cause.title}</>;
}

function CauseItem({ cause, graph }: { cause: Cause; graph: KnowledgeGraph }) {
  return (
    <li className="text-sm leading-snug">
      <span className="font-medium text-slate-100"><CauseName cause={cause} graph={graph} /></span>
      {cause.timeCritical && <Badge tone="urgent">time-critical</Badge>}
      {cause.outsideDigestiveTract && <Badge tone="mimic">not a digestive organ</Badge>}
      <span className="mt-0.5 block text-xs text-slate-400">{cause.clue}</span>
    </li>
  );
}

const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';
const H2 = 'text-sm font-semibold text-white';
const H3 = 'text-[11px] font-semibold uppercase tracking-wider text-slate-400';

function SiteDetails({ site, graph }: { site: SiteId; graph: KnowledgeGraph }) {
  const organs = organsFor(site);
  const groups = causesByGroup(site);
  const referred = referredFor(site);
  const mimics = mimicsFor(site);
  const region = isRegion(site) ? REGION_BY_ID[site] : null;
  const pain = region ? PAIN_TYPES.filter((p) => p.id === region.typicalPain)[0] : null;
  return (
    <section className={PANEL} aria-label="What lies beneath the chosen site" aria-live="polite">
      <h2 className="text-base font-semibold text-white">{siteTitle(site)}</h2>
      <p className="text-xs text-slate-400">Also: {siteAka(site)}.{region ? ` Lies in the ${quadrantsOfRegion(region.id).map((q) => q.toUpperCase()).join(', ')}.` : ''}</p>

      <h3 className={`${H3} mt-3`}>Organs beneath</h3>
      <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-200">
        {site === 'diffuse'
          ? <li>Any abdominal organ, or the whole <NodeLink id="anat.peritoneum" graph={graph}>peritoneum</NodeLink></li>
          : organs.map((o) => <li key={o.id}><NodeLink id={o.linkId} graph={graph}>{o.title}</NodeLink></li>)}
      </ul>

      <h3 className={`${H3} mt-3`}>Type of pain usually felt here</h3>
      <p className="mt-1 text-sm text-slate-300">
        {pain && <span className="font-medium text-slate-100">{pain.title}. </span>}
        {region ? region.painNote : site === 'diffuse' ? DIFFUSE.painNote : 'A quadrant is a coarser way to name the site than a region. Choose one of the nine regions to see whether pain there is more often visceral or parietal.'}
      </p>

      <h3 className={`${H3} mt-3`}>Conditions to consider (not in order of likelihood)</h3>
      <div className="mt-1 space-y-3">
        {groups.map(({ group, causes }) => (
          <div key={group.id}>
            <h4 className="text-xs font-semibold text-sky-200">{group.title}</h4>
            <ul className="mt-1 space-y-1.5 border-l border-slate-700 pl-2.5">
              {causes.map((x) => <CauseItem key={x.id} cause={x} graph={graph} />)}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-3 rounded-md border border-violet-400/40 bg-violet-500/10 p-2 text-xs text-violet-100">
        Do not stop at the abdomen: {mimics.map((x) => x.title.toLowerCase()).join(', ')}.
      </p>

      <h3 className={`${H3} mt-3`}>Where this pain can be referred</h3>
      {referred.length === 0 ? <p className="mt-1 text-sm text-slate-400">No classic referred site for the causes listed here.</p> : (
        <ul className="mt-1 space-y-2">
          {referred.map(({ site: r, causes }) => (
            <li key={r.id} className="text-sm text-slate-300">
              <span className="font-medium text-amber-200">{r.title}</span>: {causes.map((x) => x.title.toLowerCase()).join(', ')}.
              <span className="mt-0.5 block text-xs text-slate-400"><LinkedText text={r.why} graph={graph} /></span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs font-medium text-amber-100">{DIFFERENTIAL_REMINDER}</p>
    </section>
  );
}

function Quiz({ vignetteId, graph, tally, onAnswered, onNext }: {
  vignetteId: string; graph: KnowledgeGraph; tally: QuizTally; onAnswered: (correct: boolean) => void; onNext: () => void;
}) {
  const v = VIGNETTE_BY_ID[vignetteId];
  const name = useId();
  const [choice, setChoice] = useState<CauseGroupId | null>(null);
  const [checked, setChecked] = useState(false);
  const feedback = checked && choice ? gradeAnswer(v, choice) : null;
  const number = VIGNETTES.indexOf(v) + 1;
  return (
    <section className={PANEL} aria-label="Practice vignette">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Vignette {number} of {VIGNETTES.length}</h2>
        <p className="text-xs tabular-nums text-slate-400" aria-live="polite">Best-fit answers: {tally.correct} of {tally.answered}</p>
      </div>
      <p className="mt-0.5 text-xs text-slate-400">An invented patient. No real person is described.</p>
      <p className="mt-2 text-sm font-medium text-slate-100">{v.patient} has abdominal pain.</p>
      <dl className="mt-2 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-2 gap-y-1.5 text-sm">
        <dt className="text-slate-400">Site</dt><dd className="text-slate-200">{v.siteText}</dd>
        <dt className="text-slate-400">Character</dt><dd className="text-slate-200">{v.character}</dd>
        <dt className="text-slate-400">Radiation</dt><dd className="text-slate-200">{v.radiation}</dd>
        <dt className="text-slate-400">Also</dt><dd className="text-slate-200">{v.associated}</dd>
      </dl>

      <fieldset className="mt-3" disabled={checked}>
        <legend className="text-sm font-semibold text-white">Which group of causes fits this story best?</legend>
        <div className="mt-1.5 space-y-1.5">
          {quizOptions(v).map((g) => {
            const on = choice === g.id;
            const mark = feedback ? (g.id === feedback.answer.id ? ' (best fit)' : on ? ' (your choice)' : '') : '';
            return (
              <label key={g.id} className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-sm ${feedback && g.id === feedback.answer.id ? 'border-emerald-400/70 bg-emerald-500/10 text-white' : on ? 'border-sky-400 bg-sky-500/10 text-white' : 'border-slate-600 bg-slate-900/40 text-slate-200'}`}>
                <input type="radio" name={name} className="h-4 w-4 shrink-0 accent-sky-500" checked={on} onChange={() => setChoice(g.id)} />
                <span>{g.title}{mark}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-3 flex flex-wrap gap-2">
        {!checked
          ? <Button variant="outline" disabled={choice === null} onClick={() => { if (choice === null) return; setChecked(true); onAnswered(choice === v.answer); }}>Check answer</Button>
          : <Button variant="outline" onClick={onNext}>Next vignette</Button>}
      </div>

      <div role="status" aria-live="polite">
        {feedback && (
          <div className="mt-3 space-y-2 border-t border-slate-700 pt-3">
            <p className={`text-sm font-semibold ${feedback.correct ? 'text-emerald-200' : 'text-amber-200'}`}>
              {feedback.correct ? '✓ ' : '✗ '}{feedback.verdict}
            </p>
            <p className="text-sm leading-relaxed text-slate-300"><LinkedText text={feedback.explanation} graph={graph} /></p>
            <div>
              <h3 className={H3}>The story points toward</h3>
              <ul className="mt-1 space-y-1.5">{feedback.leading.map((x) => <CauseItem key={x.id} cause={x} graph={graph} />)}</ul>
            </div>
            <div>
              <h3 className={H3}>Still consider, from other groups</h3>
              <ul className="mt-1 space-y-1.5">{feedback.alsoConsider.map((x) => <CauseItem key={x.id} cause={x} graph={graph} />)}</ul>
            </div>
            <p className="text-xs font-medium text-amber-100">{feedback.reminder}</p>
          </div>
        )}
      </div>
    </section>
  );
}

type Mode = 'explore' | 'quiz';

export default function AbdominalPainMap() {
  const graph = useGraph();
  const siteSelectId = useId();
  const organsId = useId();
  const [mode, setMode] = useState<Mode>('explore');
  const [view, setView] = useState<MapView>('regions');
  const [site, setSite] = useState<SiteId>('right-iliac');
  const [showOrgans, setShowOrgans] = useState(true);
  const [vignetteId, setVignetteId] = useState<string>(nextVignetteId(null));
  const [tally, setTally] = useState<QuizTally>(EMPTY_TALLY);

  const choose = (id: SiteId) => {
    setSite(id);
    if (isQuadrant(id)) setView('quadrants'); else if (isRegion(id)) setView('regions');
  };
  const changeView = (next: MapView) => {
    setView(next);
    // keep the selection meaningful in the new view
    if (next === 'quadrants' && isRegion(site)) setSite(quadrantsOfRegion(site)[0]);
    if (next === 'regions' && isQuadrant(site)) setSite(QUADRANTS.filter((q) => q.id === site)[0].causeRegions[0]);
  };
  const quizSite = VIGNETTE_BY_ID[vignetteId].site;

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-6xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Abdominal pain map</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Choose where it hurts to see the organs beneath, the conditions that classically cause pain there and where that pain is referred. Background: [[find.abdominal-pain]], [[find.peritonism]] and [[proc.abdominal-examination]]." graph={graph} />
          </p>
          <p role="note" className="mt-2 max-w-3xl rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs font-medium text-amber-100">
            {BANNER} The lists are differentials to consider, never a diagnosis.
          </p>
        </header>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Mode">
          <Button variant="outline" active={mode === 'explore'} aria-pressed={mode === 'explore'} onClick={() => setMode('explore')}>Explore the map</Button>
          <Button variant="outline" active={mode === 'quiz'} aria-pressed={mode === 'quiz'} onClick={() => setMode('quiz')}>Practice vignettes</Button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-[26rem_minmax(0,1fr)]">
          <div className="space-y-3">
            <section className={PANEL} aria-label="Abdomen map">
              {mode === 'explore' ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2" role="group" aria-label="How the abdomen is divided">
                    <Button variant="outline" active={view === 'regions'} aria-pressed={view === 'regions'} onClick={() => changeView('regions')}>Nine regions</Button>
                    <Button variant="outline" active={view === 'quadrants'} aria-pressed={view === 'quadrants'} onClick={() => changeView('quadrants')}>Four quadrants</Button>
                    <Button variant="outline" active={site === 'diffuse'} aria-pressed={site === 'diffuse'} onClick={() => choose('diffuse')}>Pain all over</Button>
                  </div>
                  <div>
                    <label htmlFor={siteSelectId} className="block text-xs text-slate-300">Where it hurts (or tap the map)</label>
                    <select
                      id={siteSelectId} value={site} onChange={(e) => choose(e.target.value as SiteId)}
                      className="mt-1 min-h-[40px] w-full rounded-md border border-slate-600 bg-slate-900 px-2 py-1.5 text-sm text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
                    >
                      <optgroup label="Nine regions">{REGIONS.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}</optgroup>
                      <optgroup label="Four quadrants">{QUADRANTS.map((q) => <option key={q.id} value={q.id}>{q.title}</option>)}</optgroup>
                      <optgroup label="Not localized"><option value="diffuse">{DIFFUSE.title}</option></optgroup>
                    </select>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-300">The site described in the vignette is highlighted: <span className="font-medium text-white">{siteTitle(quizSite)}</span>.</p>
              )}
              <div className="mt-2">
                <AbdomenMap
                  view={mode === 'quiz' ? 'regions' : view} selected={mode === 'quiz' ? quizSite : site}
                  showOrgans={showOrgans} interactive={mode === 'explore'} onSelect={choose}
                />
              </div>
              <label htmlFor={organsId} className="mt-2 flex min-h-[40px] items-center gap-2 text-sm text-slate-200">
                <input id={organsId} type="checkbox" className="h-4 w-4 accent-sky-500" checked={showOrgans} onChange={(e) => setShowOrgans(e.target.checked)} />
                Show organ outlines
              </label>
              <div className="space-y-1.5 text-[11px] leading-snug text-slate-400">
                <p>
                  Front of the trunk in rough adult proportions; the organ outlines are schematic surface projections. Nine regions: the two midclavicular lines, the subcostal plane (lowest point of the costal margin, L3) and the transtubercular plane (tubercles of the iliac crests, L5). Some books use the transpyloric and interspinous planes instead. Four quadrants: the midline and a horizontal line through the navel.
                </p>
                <ol className="list-decimal space-y-1 pl-4 text-slate-300">
                  <li><span className="font-medium text-slate-100">Murphy’s point:</span> the right costal margin at the midclavicular line (tip of the ninth costal cartilage), over the fundus of the gallbladder. Murphy’s sign is tested here, on the patient’s right.</li>
                  <li><span className="font-medium text-slate-100">McBurney’s point:</span> one third of the way from the right anterior superior iliac spine (ASIS) to the navel, over the base of the appendix.</li>
                </ol>
                <p>
                  Organs the model lists under the highlighted site are drawn in amber. Dashed outlines (pancreas, kidneys) lie at the back of the abdomen. The kidneys are drawn where they lie: high, behind the lower ribs, with the hilum about 5 cm from the midline at the level of L1 to L2 and the right kidney a little lower than the left. Their pain is felt in the loin, so the model lists them under the lumbar regions. Dashed amber rings mark referred-pain sites that can be seen from the front (shoulder tips, groin). The same information is listed in words beside the map.
                </p>
              </div>
            </section>

            <details className={PANEL}>
              <summary className="cursor-pointer text-sm font-semibold text-white">Visceral, parietal and referred pain</summary>
              <dl className="mt-2 space-y-2 text-sm">
                {PAIN_TYPES.map((p) => (
                  <div key={p.id}>
                    <dt className="font-semibold text-slate-100">{p.title}</dt>
                    <dd className="mt-0.5 text-slate-300"><LinkedText text={p.text} graph={graph} /></dd>
                  </div>
                ))}
              </dl>
              <h3 className={`${H3} mt-3`}>Where midline visceral pain is felt</h3>
              <ul className="mt-1 space-y-1 text-sm text-slate-300">
                {GUT_SEGMENTS.map((g) => (
                  <li key={g.id}><span className="font-medium text-slate-100">{g.title}</span> ({g.organs}): {REGION_BY_ID[g.region].title.toLowerCase()}.</li>
                ))}
              </ul>
            </details>
          </div>

          <div className="min-w-0 space-y-3">
            {mode === 'explore'
              ? <SiteDetails site={site} graph={graph} />
              : (
                <Quiz
                  key={vignetteId} vignetteId={vignetteId} graph={graph} tally={tally}
                  onAnswered={(correct) => setTally((t) => tallyAfter(t, correct))}
                  onNext={() => setVignetteId(nextVignetteId(vignetteId))}
                />
              )}

            <details className={PANEL}>
              <summary className="cursor-pointer text-sm font-semibold text-white">What this map leaves out</summary>
              <p className="mt-2 text-xs text-slate-300">{BANNER} It is a lookup table of classic teaching associations, not a decision aid.</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-300">
                {MODEL_OMISSIONS.map((t) => <li key={t}>{t}</li>)}
              </ul>
              <p className="mt-2 text-xs text-slate-300">
                <LinkedText text="Related: [[tool.gi-bleed-triage]], [[tool.liver-panel-interpreter]], [[proc.abdominal-ultrasound]], [[proc.abdominal-ct]]." graph={graph} />
              </p>
            </details>
          </div>
        </div>

        <footer className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400">
          Education only. Synthetic vignettes; no patient data. {DIFFERENTIAL_REMINDER}
        </footer>
      </div>
    </div>
  );
}

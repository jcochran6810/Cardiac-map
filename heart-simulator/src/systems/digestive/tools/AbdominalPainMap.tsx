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

// the drawing: column 0 is the PATIENT'S right, which is the viewer's left
const XS = [45, 115, 185, 255];
const YS = [50, 150, 245, 335];
const MID_X = 150;
const NAVEL_Y = 195;

const MAP_LABEL: Record<RegionId, string> = {
  'right-hypochondriac': 'R hypochondriac', epigastric: 'Epigastric', 'left-hypochondriac': 'L hypochondriac',
  'right-lumbar': 'R lumbar', umbilical: 'Umbilical', 'left-lumbar': 'L lumbar',
  'right-iliac': 'R iliac', hypogastric: 'Hypogastric', 'left-iliac': 'L iliac',
};

const QUADRANT_BOX: Record<QuadrantId, { x: number; y: number; w: number; h: number }> = {
  ruq: { x: XS[0], y: YS[0], w: MID_X - XS[0], h: NAVEL_Y - YS[0] },
  luq: { x: MID_X, y: YS[0], w: XS[3] - MID_X, h: NAVEL_Y - YS[0] },
  rlq: { x: XS[0], y: NAVEL_Y, w: MID_X - XS[0], h: YS[3] - NAVEL_Y },
  llq: { x: MID_X, y: NAVEL_Y, w: XS[3] - MID_X, h: YS[3] - NAVEL_Y },
};

/** Schematic organ outlines (original, drawn for this page). Positions are approximate. */
const ORGAN_SHAPE: Record<OrganId, (color: string) => React.ReactNode> = {
  liver: (s) => <path d="M52 92q30-34 96-22q22 6 20 14q-30 8-52 30q-22 22-58 18q-10-18-6-40z" fill="none" stroke={s} strokeWidth={1.5} />,
  gallbladder: (s) => <ellipse cx={104} cy={128} rx={5} ry={9} fill="none" stroke={s} strokeWidth={1.5} />,
  stomach: (s) => <path d="M172 72q32-10 48 12q8 28-20 40q-22 8-32-2q24-8 20-26q-4-12-16-24z" fill="none" stroke={s} strokeWidth={1.5} />,
  duodenum: (s) => <path d="M168 124q-26-4-28 10q0 14 16 14" fill="none" stroke={s} strokeWidth={4} strokeLinecap="round" opacity={0.8} />,
  pancreas: (s) => <path d="M146 134q8-8 20-4q26 2 52-12q8 2 4 8q-28 16-58 16q-14 2-18-8z" fill="none" stroke={s} strokeWidth={1.5} strokeDasharray="3 2" />,
  spleen: (s) => <ellipse cx={236} cy={100} rx={9} ry={19} transform="rotate(20 236 100)" fill="none" stroke={s} strokeWidth={1.5} />,
  'right-kidney': (s) => <g fill="none" stroke={s} strokeWidth={1.5}><ellipse cx={82} cy={186} rx={11} ry={21} /><path d="M88 206q4 60 48 104" strokeWidth={1} /></g>,
  'left-kidney': (s) => <g fill="none" stroke={s} strokeWidth={1.5}><ellipse cx={218} cy={186} rx={11} ry={21} /><path d="M212 206q-4 60-48 104" strokeWidth={1} /></g>,
  'small-intestine': (s) => <path d="M120 212q15-13 30 0t30 0M120 230q15-13 30 0t30 0M120 248q15-13 30 0t30 0M128 266q11-11 22 0t22 0" fill="none" stroke={s} strokeWidth={1.5} strokeLinecap="round" />,
  appendix: (s) => <g fill="none" stroke={s} strokeLinecap="round"><path d="M64 252V280" strokeWidth={9} opacity={0.7} /><path d="M66 288q12 10 6 22" strokeWidth={2.5} /></g>,
  'ascending-colon': (s) => <path d="M64 240V166" fill="none" stroke={s} strokeWidth={8} strokeLinecap="round" opacity={0.7} />,
  'transverse-colon': (s) => <path d="M72 160q78 34 156 0" fill="none" stroke={s} strokeWidth={8} strokeLinecap="round" opacity={0.7} />,
  'descending-colon': (s) => <path d="M236 166V240" fill="none" stroke={s} strokeWidth={8} strokeLinecap="round" opacity={0.7} />,
  'sigmoid-colon': (s) => <path d="M236 252q-2 30-34 22q-24-6-42 30" fill="none" stroke={s} strokeWidth={7} strokeLinecap="round" opacity={0.7} />,
  bladder: (s) => <ellipse cx={150} cy={320} rx={17} ry={10} fill="none" stroke={s} strokeWidth={1.5} />,
  'uterus-ovaries': (s) => (
    <g fill="none" stroke={s} strokeWidth={1.3}>
      <path d="M142 294q8-10 16 0q-2 10-8 12q-6-2-8-12z" /><path d="M142 293q-16-8-26-5M158 293q16-8 26-5" />
      <circle cx={111} cy={289} r={5} /><circle cx={189} cy={289} r={5} />
    </g>
  ),
  aorta: (s) => <path d="M150 60V226M150 226l-14 30M150 226l14 30" fill="none" stroke={s} strokeWidth={3.5} strokeLinecap="round" opacity={0.75} />,
};
const ORGAN_ORDER = Object.keys(ORGAN_SHAPE) as OrganId[];

/** referred-pain sites that can be shown on a drawing of the front of the body */
const REFERRED_MARK: Partial<Record<ReferredSiteId, { points: [number, number][]; label: string; lx: number; ly: number; anchor: 'start' | 'middle' | 'end' }>> = {
  'right-shoulder-tip': { points: [[34, 22]], label: 'R shoulder tip', lx: 46, ly: 38, anchor: 'start' },
  'left-shoulder-tip': { points: [[266, 22]], label: 'L shoulder tip', lx: 254, ly: 38, anchor: 'end' },
  groin: { points: [[112, 350], [188, 350]], label: 'groin', lx: 150, ly: 353, anchor: 'middle' },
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
  const summary = `Front view of the abdomen. ${view === 'regions' ? 'It is divided into nine regions in a three by three grid' : 'It is divided into four quadrants by lines crossing at the navel'}; the patient's right is on the left of the drawing. Highlighted: ${siteTitle(selected)}.${showOrgans ? ` Organs outlined beneath it: ${organsFor(selected).map((o) => o.title).join(', ')}.` : ''}${referred.length ? ` Referred pain sites: ${referred.map((r) => r.site.title).join(', ')}.` : ''}`;

  return (
    <div>
      <p className="sr-only" aria-live="polite">{summary}</p>
      <svg viewBox="0 0 300 372" className="mx-auto block h-auto w-full max-w-sm select-none" role="group" aria-label="Map of the abdomen. Choose a site.">
        {/* torso */}
        <path d="M20 22q20-14 60-16h140q40 2 60 16l-18 40q-12 60-6 120q10 70 8 150q-114 30-228 0q-2-80 8-150q6-60-6-120z" fill="#0f172a" stroke={C_OUTLINE} strokeWidth={1.5} aria-hidden />
        <path d="M62 142q30-70 88-84q58 14 88 84" fill="none" stroke={C_OUTLINE} strokeWidth={1} strokeDasharray="2 3" aria-hidden />
        <text x={150} y={48} fontSize={7.5} fill={C_OUTLINE} textAnchor="middle" aria-hidden>rib margin</text>

        {/* highlight of the chosen site (always drawn on the nine-region grid so quadrant overlap can be seen) */}
        <g aria-hidden>
          {selected !== 'diffuse' && isQuadrant(selected) && view === 'quadrants'
            ? <rect {...{ x: QUADRANT_BOX[selected].x, y: QUADRANT_BOX[selected].y, width: QUADRANT_BOX[selected].w, height: QUADRANT_BOX[selected].h }} fill={C_SELECTED} opacity={0.22} />
            : lit.map((id) => {
              const r = REGION_BY_ID[id];
              return <rect key={id} x={XS[r.col]} y={YS[r.row]} width={XS[r.col + 1] - XS[r.col]} height={YS[r.row + 1] - YS[r.row]} fill={C_SELECTED} opacity={selected === 'diffuse' ? 0.12 : 0.22} />;
            })}
        </g>

        {showOrgans && (
          <g aria-hidden>
            {ORGAN_ORDER.map((id) => <g key={id}>{ORGAN_SHAPE[id](organsHere.indexOf(id) >= 0 ? C_ORGAN_ON : C_ORGAN)}</g>)}
          </g>
        )}

        {/* grid lines and labels */}
        <g aria-hidden stroke={C_LINE} strokeWidth={1}>
          <rect x={XS[0]} y={YS[0]} width={XS[3] - XS[0]} height={YS[3] - YS[0]} fill="none" />
          {view === 'regions' ? (<>
            <path d={`M${XS[1]} ${YS[0]}V${YS[3]}M${XS[2]} ${YS[0]}V${YS[3]}M${XS[0]} ${YS[1]}H${XS[3]}M${XS[0]} ${YS[2]}H${XS[3]}`} />
          </>) : <path d={`M${MID_X} ${YS[0]}V${YS[3]}M${XS[0]} ${NAVEL_Y}H${XS[3]}`} />}
          <circle cx={MID_X} cy={NAVEL_Y} r={3} fill="#0f172a" />
        </g>
        <g aria-hidden fontSize={8} fill={C_LABEL} textAnchor="middle" style={{ paintOrder: 'stroke' }} stroke="#0f172a" strokeWidth={2.5}>
          {view === 'regions'
            ? REGIONS.map((r) => <text key={r.id} x={(XS[r.col] + XS[r.col + 1]) / 2} y={YS[r.row] + 11}>{MAP_LABEL[r.id]}</text>)
            : QUADRANTS.map((q) => <text key={q.id} x={QUADRANT_BOX[q.id].x + QUADRANT_BOX[q.id].w / 2} y={QUADRANT_BOX[q.id].y + 12} fontSize={10}>{q.short}</text>)}
        </g>

        {/* referred pain sites that are visible from the front */}
        <g aria-hidden>
          {referred.map(({ site }) => {
            const m = REFERRED_MARK[site.id];
            if (!m) return null;
            return (
              <g key={site.id}>
                {m.points.map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r={7} fill="none" stroke={C_ORGAN_ON} strokeWidth={2} strokeDasharray="3 2" />)}
                <text x={m.lx} y={m.ly} fontSize={8} fill={C_ORGAN_ON} textAnchor={m.anchor}>{m.label}</text>
              </g>
            );
          })}
        </g>

        {/* the parts that can be chosen */}
        {view === 'regions'
          ? REGIONS.map((r) => (
            <g key={r.id} {...hot(r.id)}>
              <rect x={XS[r.col]} y={YS[r.row]} width={XS[r.col + 1] - XS[r.col]} height={YS[r.row + 1] - YS[r.row]} fill="transparent" stroke={selected === r.id ? C_SELECTED : focused === r.id ? '#ffffff' : 'none'} strokeWidth={selected === r.id ? 2.5 : 2} strokeDasharray={focused === r.id ? '5 3' : undefined} />
            </g>
          ))
          : QUADRANTS.map((q) => (
            <g key={q.id} {...hot(q.id)}>
              <rect x={QUADRANT_BOX[q.id].x} y={QUADRANT_BOX[q.id].y} width={QUADRANT_BOX[q.id].w} height={QUADRANT_BOX[q.id].h} fill="transparent" stroke={selected === q.id ? C_SELECTED : focused === q.id ? '#ffffff' : 'none'} strokeWidth={selected === q.id ? 2.5 : 2} strokeDasharray={focused === q.id ? '5 3' : undefined} />
            </g>
          ))}

        <g aria-hidden fontSize={8.5} fill={C_LINE}>
          <text x={4} y={368}>Patient’s right</text>
          <text x={296} y={368} textAnchor="end">Patient’s left</text>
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

        <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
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
              <p className="text-[11px] leading-snug text-slate-400">
                Schematic, not to scale. Organs under the highlighted site are drawn in amber; dashed amber rings mark referred-pain sites that can be seen from the front (shoulder tips, groin). The same information is listed in words beside the map.
              </p>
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

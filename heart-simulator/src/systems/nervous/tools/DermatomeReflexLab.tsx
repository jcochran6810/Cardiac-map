'use client';

import React, { useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import {
  KEY_MUSCLE_ROOTS, LESION_KINDS, MAP_HEIGHT, MAP_MIDLINE, MAP_REGIONS, MAP_WIDTH, NEUROPATHY_GRADES, QUIZ_CASES, REFLEXES, RELATED_IDS, ROOTS,
  ROOT_BY_ID, ROOT_INDEX, SIDES, VARIATION_NOTE,
  FACE_NOTE, MAP_LABELS, MAP_LANDMARKS, MAP_SADDLE_INSET,
  describeFindings, isPartial, lesionLabel, lesionNotes, predictFindings, quizOptions, reflexesForRoot, regionSensation, senseClass,
  type Findings, type Lesion, type LesionKind, type MapRegion, type MapView, type MotorFinding, type NeuropathyGrade, type Phase,
  type ReflexGrade, type RootId, type SenseClass, type Side,
} from '../lib/dermatomeReflex';

type Mode = 'explore' | 'lesion' | 'quiz';
const MODES: { id: Mode; title: string }[] = [
  { id: 'explore', title: 'Explore' },
  { id: 'lesion', title: 'Set a lesion' },
  { id: 'quiz', title: 'Quiz' },
];

// Map colours. Each affected class also has its own texture (solid, diagonal stripes, horizontal lines) and every
// finding is listed in words beside the map, so colour is never the only cue.
const C_NORMAL = '#1e293b';
const C_OUTLINE = '#64748b';
const C_ALL = '#e11d48';
const C_PAIN = '#f59e0b';
const C_VIB = '#38bdf8';
const C_PICK = '#38bdf8';

const LEGEND: { cls: Exclude<SenseClass, 'normal'>; text: string }[] = [
  { cls: 'all', text: 'All sensation affected (solid)' },
  { cls: 'pain-temp', text: 'Pain and temperature only (diagonal stripes)' },
  { cls: 'vibration', text: 'Vibration and joint position only (horizontal lines)' },
];

/** x of a half-body rectangle on the canvas. Front view: the patient's left is on the viewer's right. */
function regionX(r: MapRegion, side: Side): number {
  const viewerRight = r.view === 'front' ? side === 'left' : side === 'right';
  return viewerRight ? MAP_MIDLINE + r.x : MAP_MIDLINE - r.x - r.w;
}

/** Which side of the patient a point on the viewer's right (or left) of a view belongs to. */
const sideAt = (view: MapView, viewerRight: boolean): Side => ((view === 'front') === viewerRight ? 'left' : 'right');

/**
 * Outline of the viewer's-right half of the body: standing, arms by the sides, palms forward (thumbs outward).
 * Written with x measured from the midline; the other half is its mirror image. Head about one eighth of the height,
 * nipples on the T4 band, navel on the T10 band, wrists level with the crotch, knees at MAP_LANDMARKS.knee.
 */
const HALF_BODY: [string, ...number[]][] = [
  ['M', 0, 4],
  ['C', 7.5, 4, 11.5, 11, 11.5, 21], ['C', 11.5, 30, 9.5, 36, 6, 40], ['L', 6, 45],
  ['C', 6, 48.5, 12, 50, 21, 51.5], ['C', 31, 53, 38, 56, 38, 67], ['L', 37.6, 104],
  ['C', 37.6, 108, 37.2, 111, 37, 114], ['L', 36.6, 150],
  ['C', 38.5, 152, 41.8, 157, 42.3, 162.5], ['C', 42.6, 166, 40, 167, 38.8, 164.5], ['L', 37.6, 162], ['L', 37.6, 175],
  ['C', 37.6, 180, 34.5, 182, 32.3, 182], ['C', 29.5, 182, 27, 180, 27, 175.5], ['L', 27, 150], ['L', 26.6, 114], ['L', 26.2, 74],
  ['C', 26.2, 69.5, 25, 67, 24.6, 67], ['C', 24, 67, 23.6, 69, 23.4, 72],
  ['C', 22.6, 84, 19.5, 100, 19, 112], ['C', 18.8, 122, 22.8, 130, 23.3, 142],
  ['C', 23.8, 152, 23.6, 165, 22.8, 182], ['C', 22, 200, 19.5, 212, 18.8, 222],
  ['C', 18.6, 228, 20.2, 236, 20, 246], ['C', 19.8, 262, 16, 280, 15.5, 290],
  ['C', 15.5, 294, 20.5, 298, 20.5, 303], ['L', 20.5, 306], ['C', 20.5, 307.5, 19.5, 308, 18.5, 308], ['L', 6, 308],
  ['C', 5, 308, 4.5, 307.5, 4.5, 306], ['C', 4.5, 300, 7.5, 296, 7.5, 290],
  ['C', 7.3, 276, 5.4, 262, 5.5, 246], ['C', 5.6, 236, 7, 228, 6.6, 222],
  ['C', 6, 205, 3.5, 175, 2, 158], ['C', 1.5, 153, 0.8, 150.5, 0, 150],
];
const halfBodyPath = (sign: 1 | -1): string => HALF_BODY.map(([cmd, ...n]) => `${cmd}${n.map((v, i) => (i % 2 === 0 ? MAP_MIDLINE + sign * v : v)).join(' ')}`).join(' ');
const BODY_RIGHT = halfBodyPath(1);
const BODY_LEFT = halfBodyPath(-1);

// the enlarged saddle view (back view only): its own small drawing below the two body views
const SADDLE_VIEWBOX = `${MAP_MIDLINE - MAP_SADDLE_INSET.x} ${MAP_SADDLE_INSET.y} ${2 * MAP_SADDLE_INSET.x} ${MAP_SADDLE_INSET.h}`;
const SADDLE_LABEL_SIZE = 2.6;

function BodyView({ view, findings, picked, onPick, patternId, saddle = false }: {
  view: MapView; findings: Findings | null; picked: RootId | null; onPick?: (r: RootId) => void; patternId: string;
  /** draw only the enlarged saddle area of this view */
  saddle?: boolean;
}) {
  const regions = useMemo(() => MAP_REGIONS.filter((r) => r.view === view), [view]);
  const labels = useMemo(() => MAP_LABELS.filter((l) => l.view === view), [view]);
  const fillFor = (cls: SenseClass) => (cls === 'all' ? C_ALL : cls === 'pain-temp' ? `url(#${patternId}-pt)` : cls === 'vibration' ? `url(#${patternId}-vib)` : C_NORMAL);
  const lookOf = (r: MapRegion, side: Side) => {
    let fill = C_NORMAL;
    let opacity = 1;
    let dark = false;
    if (findings) {
      const s = regionSensation(findings, r, side);
      const cls = senseClass(s);
      fill = fillFor(cls);
      if (isPartial(s)) opacity = 0.5;
      dark = cls !== 'normal' && cls !== 'all' && !isPartial(s);
    } else if (picked) {
      if (r.root === picked) { fill = C_PICK; dark = true; } else opacity = 0.75;
    }
    return { fill, opacity, dark };
  };
  /** the region drawn on top at a point of one half of the body */
  const regionAt = (x: number, y: number): MapRegion | null => {
    let found: MapRegion | null = null;
    for (const r of regions) if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) found = r;
    return found;
  };
  const clip = `${patternId}-body`;
  const body = (keyPrefix: string) => (
    <g>
      <g clipPath={`url(#${clip})`}>
        <rect x={0} y={0} width={MAP_WIDTH} height={MAP_HEIGHT} fill={C_NORMAL} />
        {SIDES.map((side) => regions.map((r, i) => {
          const look = lookOf(r, side);
          return (
            <rect
              key={`${keyPrefix}${side}-${i}`} x={regionX(r, side)} y={r.y} width={r.w} height={r.h} fill={look.fill} fillOpacity={look.opacity}
              stroke={findings === null && r.root === picked ? '#e0f2fe' : C_OUTLINE} strokeWidth={saddle ? 0.25 : 0.5}
              onClick={onPick ? () => onPick(r.root) : undefined} style={onPick ? { cursor: 'pointer' } : undefined}
            >
              <title>{`${r.root}, patient's ${side} side`}</title>
            </rect>
          );
        }))}
      </g>
      <path d={BODY_RIGHT} fill="none" stroke="#94a3b8" strokeWidth={saddle ? 0.4 : 0.9} strokeLinejoin="round" pointerEvents="none" />
      <path d={BODY_LEFT} fill="none" stroke="#94a3b8" strokeWidth={saddle ? 0.4 : 0.9} strokeLinejoin="round" pointerEvents="none" />
    </g>
  );
  const labelText = (key: string, root: RootId, x: number, y: number, size: number, dark: boolean) => (
    <text
      key={key} x={x} y={y} textAnchor="middle" fontSize={size} pointerEvents="none"
      fill={dark ? '#0f172a' : '#e2e8f0'} fontWeight={dark ? 700 : 400}
      stroke={dark ? '#f8fafc' : '#0f172a'} strokeWidth={dark ? size * 0.3 : size * 0.12} paintOrder="stroke"
    >{root}</text>
  );
  const defs = (
    <defs>
      <pattern id={`${patternId}-pt`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="4" height="4" fill="#422006" /><rect width="2" height="4" fill={C_PAIN} />
      </pattern>
      <pattern id={`${patternId}-vib`} width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" fill="#082f49" /><rect width="4" height="2" fill={C_VIB} />
      </pattern>
      <clipPath id={clip}><path d={BODY_RIGHT} /><path d={BODY_LEFT} /></clipPath>
    </defs>
  );
  if (saddle) {
    return (
      <svg viewBox={SADDLE_VIEWBOX} className="h-auto w-full rounded border border-slate-500" aria-hidden focusable="false">
        {defs}
        {body('i')}
        {labels.filter((l) => l.inset).map((l) => {
          const region = regionAt(l.x, l.y);
          const dark = region ? lookOf(region, sideAt(view, true)).dark || lookOf(region, sideAt(view, false)).dark : false;
          return labelText(`in-${l.root}`, l.root, MAP_MIDLINE + l.x, l.y, SADDLE_LABEL_SIZE, dark);
        })}
      </svg>
    );
  }
  return (
    <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="h-auto w-full" aria-hidden focusable="false">
      {defs}
      {body('m')}
      {view === 'front' && (
        <g pointerEvents="none">
          <text x={MAP_MIDLINE} y={20} textAnchor="middle" fontSize={4.3} fill="#94a3b8">face:</text>
          <text x={MAP_MIDLINE} y={25.5} textAnchor="middle" fontSize={4.3} fill="#94a3b8">trigeminal</text>
          {/* landmarks: the nipples lie in T4 and the navel in T10 */}
          <circle cx={MAP_MIDLINE - MAP_LANDMARKS.nippleX} cy={MAP_LANDMARKS.nippleY} r={1.1} fill="none" stroke="#cbd5e1" strokeWidth={0.6} />
          <circle cx={MAP_MIDLINE + MAP_LANDMARKS.nippleX} cy={MAP_LANDMARKS.nippleY} r={1.1} fill="none" stroke="#cbd5e1" strokeWidth={0.6} />
          <circle cx={MAP_MIDLINE} cy={MAP_LANDMARKS.navelY} r={1.2} fill="none" stroke="#cbd5e1" strokeWidth={0.6} />
        </g>
      )}
      {labels.filter((l) => !l.inset).map((l, i) => (l.sides === 'both' ? [true, false] : [true]).map((viewerRight) => {
        const sign = viewerRight ? 1 : -1;
        const pointer = l.tx !== undefined && l.ty !== undefined;
        const region = pointer ? null : regionAt(l.x, l.y);
        const dark = region ? lookOf(region, sideAt(view, viewerRight)).dark : false;
        const small = l.root === 'L1' || l.root === 'L2' || l.root === 'C2' || l.root === 'C3';
        return (
          <g key={`${i}-${sign}`} pointerEvents="none">
            {pointer && <line x1={MAP_MIDLINE + sign * l.x} y1={l.y - (l.ty! < l.y - 4 ? 4.2 : 1.6)} x2={MAP_MIDLINE + sign * l.tx!} y2={l.ty} stroke="#94a3b8" strokeWidth={0.45} />}
            {labelText('t', l.root, MAP_MIDLINE + sign * l.x, l.y, small && view === 'back' && l.root.charAt(0) === 'L' ? 4 : small && view === 'front' ? 4 : 4.6, dark)}
          </g>
        );
      }))}
      {view === 'back' && (
        <rect
          x={MAP_MIDLINE - MAP_SADDLE_INSET.x} y={MAP_SADDLE_INSET.y} width={2 * MAP_SADDLE_INSET.x} height={MAP_SADDLE_INSET.h}
          fill="none" stroke="#cbd5e1" strokeWidth={0.5} strokeDasharray="1.6 1.2" pointerEvents="none"
        />
      )}
      <text x={view === 'front' ? 6 : MAP_WIDTH - 6} y={MAP_HEIGHT - 1} textAnchor={view === 'front' ? 'start' : 'end'} fontSize={7} fill="#94a3b8">R</text>
      <text x={view === 'front' ? MAP_WIDTH - 6 : 6} y={MAP_HEIGHT - 1} textAnchor={view === 'front' ? 'end' : 'start'} fontSize={7} fill="#94a3b8">L</text>
    </svg>
  );
}

function BodyMap({ findings, picked, onPick, description }: {
  findings: Findings | null; picked: RootId | null; onPick?: (r: RootId) => void; description: string;
}) {
  const patternId = `drl${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <figure className="rounded-xl border border-slate-600 bg-cardiac-panel p-2" role="group" aria-label="Body map, front and back">
      <p className="sr-only">{description}</p>
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
        {(['front', 'back'] as MapView[]).map((view) => (
          <div key={view}>
            <p className="text-center text-xs uppercase tracking-wider text-slate-400" aria-hidden>{view}</p>
            <BodyView view={view} findings={findings} picked={picked} onPick={onPick} patternId={`${patternId}${view}`} />
          </div>
        ))}
      </div>
      <div className="mx-auto mt-1 flex max-w-md items-center gap-3">
        <div className="w-24 shrink-0">
          <BodyView view="back" findings={findings} picked={picked} onPick={onPick} patternId={`${patternId}saddle`} saddle />
        </div>
        <p className="text-[11px] leading-snug text-slate-400">Saddle area, enlarged (the dashed box on the back view): S3 on the inner buttock, S4 and S5 around the anus.</p>
      </div>
      <figcaption className="mt-1 space-y-1 text-[11px] leading-snug text-slate-400">
        <p>R and L are the patient&apos;s right and left. In the front view the patient&apos;s right is on your left; in the back view it is on your right. The body stands with the palms forward, so the thumbs point outward.</p>
        <p>On the front view the two small circles are the nipples (T4) and the single circle is the navel (T10). {FACE_NOTE}</p>
        {findings && (
          <ul className="grid gap-x-3 gap-y-0.5 sm:grid-cols-2">
            {LEGEND.map((l) => (
              <li key={l.cls} className="flex items-center gap-1.5">
                <svg viewBox="0 0 12 12" className="h-3 w-3 shrink-0" aria-hidden focusable="false">
                  <rect width="12" height="12" fill={l.cls === 'all' ? C_ALL : l.cls === 'pain-temp' ? `url(#${patternId}front-pt)` : `url(#${patternId}front-vib)`} />
                </svg>
                {l.text}
              </li>
            ))}
            <li>Paler: reduced, not lost</li>
          </ul>
        )}
        <p>{VARIATION_NOTE}</p>
      </figcaption>
    </figure>
  );
}

function Choice<T extends string | number>({ label, options, value, onChange }: {
  label: string; options: { value: T; title: string }[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1 text-xs uppercase tracking-wider text-slate-400" aria-hidden>{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <Button key={String(o.value)} variant="outline" active={o.value === value} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.title}</Button>
        ))}
      </div>
    </div>
  );
}

function RootSelect({ label, value, onChange }: { label: string; value: RootId; onChange: (r: RootId) => void }) {
  const id = useId();
  const i = ROOT_INDEX[value];
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs uppercase tracking-wider text-slate-400">{label}</label>
      <div className="flex flex-wrap items-center gap-1.5">
        <Button variant="outline" disabled={i === 0} aria-label={`${label}: one segment higher`} onClick={() => onChange(ROOTS[i - 1])}>↑ Higher</Button>
        <select
          id={id} value={value} onChange={(e) => onChange(e.target.value as RootId)}
          className="min-h-[2.5rem] rounded-md border border-slate-600 bg-slate-900 px-2 text-sm text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          {ROOTS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <Button variant="outline" disabled={i === ROOTS.length - 1} aria-label={`${label}: one segment lower`} onClick={() => onChange(ROOTS[i + 1])}>↓ Lower</Button>
      </div>
    </div>
  );
}

const Panel = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label={title}>
    <h2 className="text-sm font-semibold text-white">{title}</h2>
    <div className="mt-2 space-y-3 text-sm text-slate-200">{children}</div>
  </section>
);

const Sub = ({ children }: { children: React.ReactNode }) => <h3 className="text-xs uppercase tracking-wider text-slate-400">{children}</h3>;

/* ------------------------------------------------------------------ explore */

function Explore() {
  const [root, setRoot] = useState<RootId>('C6');
  const info = ROOT_BY_ID[root];
  const reflexes = reflexesForRoot(root);
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="space-y-3">
        <div className="rounded-xl border border-slate-600 bg-cardiac-panel p-3">
          <RootSelect label="Nerve root" value={root} onChange={setRoot} />
          <p className="mt-2 text-xs text-slate-400">Choose a root here, or tap an area of the map.</p>
        </div>
        <BodyMap findings={null} picked={root} onPick={setRoot} description={`The ${root} dermatome is highlighted: ${info.dermatome}.`} />
      </div>
      <div className="space-y-3">
        <div aria-live="polite">
          <Panel title={`Root ${root}`}>
            <div><Sub>Dermatome (skin)</Sub><p className="mt-0.5">{info.dermatome}.</p></div>
            <div>
              <Sub>Myotome (key muscle)</Sub>
              <p className="mt-0.5">{info.myotome ? `${info.myotome.action}: ${info.myotome.muscles}.` : 'No single key muscle is routinely tested for this root.'}</p>
            </div>
            <div>
              <Sub>Reflex</Sub>
              {reflexes.length === 0
                ? <p className="mt-0.5">No routinely tested deep tendon reflex uses this root.</p>
                : <ul className="mt-0.5 space-y-1">{reflexes.map((r) => <li key={r.id}>{r.title} ({r.roots.join(', ')}; mainly {r.mainRoot}).</li>)}</ul>}
            </div>
            {info.note && <p className="rounded-lg border border-slate-700 bg-slate-950/50 p-2 text-slate-300">{info.note}</p>}
          </Panel>
        </div>
        <Panel title="The deep tendon reflexes">
          <ul className="space-y-2">
            {REFLEXES.map((r) => (
              <li key={r.id}>
                <span className="font-medium text-white">{r.title}: {r.roots.join(', ')}</span>
                <span className="block text-slate-300">{r.how}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-slate-400">Sources quote slightly different roots for some reflexes (for example L2 to L4 for the knee). A memory aid counts up the body: ankle S1, S2; knee L3, L4; biceps C5, C6; triceps C7, C8.</p>
        </Panel>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ findings display */

const STRENGTH_WORDS = (m: MotorFinding | undefined) =>
  !m || m.strength === 'normal' ? 'normal' : `${m.strength === 'none' ? 'no movement' : 'weak'} (${m.sign === 'umn' ? 'UMN' : 'LMN'})`;
const REFLEX_WORDS: Record<ReflexGrade, string> = { absent: 'absent', reduced: 'reduced', normal: 'normal', brisk: 'brisk' };
const cell = (abnormal: boolean) => `px-2 py-1 align-top ${abnormal ? 'font-medium text-amber-200' : 'text-slate-300'}`;

function FindingsText({ findings }: { findings: Findings }) {
  const d = describeFindings(findings);
  const list = (items: string[]) => <ul className="mt-0.5 list-disc space-y-0.5 pl-5">{items.map((t) => <li key={t}>{t}</li>)}</ul>;
  return (
    <>
      <div><Sub>Sensation</Sub>{list(d.sensory)}</div>
      <div><Sub>Strength and tone</Sub>{list(d.motor)}</div>
      <div><Sub>Reflexes</Sub>{list(d.reflex)}</div>
    </>
  );
}

function FindingsTables({ findings }: { findings: Findings }) {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <table className="w-full border-collapse text-left text-xs">
        <caption className="pb-1 text-left text-xs uppercase tracking-wider text-slate-400">Key muscles</caption>
        <thead><tr className="border-b border-slate-600 text-slate-400"><th scope="col" className="px-2 py-1 font-normal">Root and action</th><th scope="col" className="px-2 py-1 font-normal">Right</th><th scope="col" className="px-2 py-1 font-normal">Left</th></tr></thead>
        <tbody>
          {KEY_MUSCLE_ROOTS.map((r) => (
            <tr key={r} className="border-b border-slate-800">
              <th scope="row" className="px-2 py-1 align-top font-normal text-slate-200">{r}: {(ROOT_BY_ID[r].myotome as { action: string }).action.split(' (')[0].toLowerCase()}</th>
              <td className={cell(findings.right.muscles[r]?.strength !== 'normal')}>{STRENGTH_WORDS(findings.right.muscles[r])}</td>
              <td className={cell(findings.left.muscles[r]?.strength !== 'normal')}>{STRENGTH_WORDS(findings.left.muscles[r])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <table className="w-full border-collapse self-start text-left text-xs">
        <caption className="pb-1 text-left text-xs uppercase tracking-wider text-slate-400">Reflexes and tone</caption>
        <thead><tr className="border-b border-slate-600 text-slate-400"><th scope="col" className="px-2 py-1 font-normal">Test</th><th scope="col" className="px-2 py-1 font-normal">Right</th><th scope="col" className="px-2 py-1 font-normal">Left</th></tr></thead>
        <tbody>
          {REFLEXES.map((r) => (
            <tr key={r.id} className="border-b border-slate-800">
              <th scope="row" className="px-2 py-1 align-top font-normal text-slate-200">{r.title.replace(' reflex', '')} ({r.roots.join(', ')})</th>
              <td className={cell(findings.right.reflexes[r.id] !== 'normal')}>{REFLEX_WORDS[findings.right.reflexes[r.id]]}</td>
              <td className={cell(findings.left.reflexes[r.id] !== 'normal')}>{REFLEX_WORDS[findings.left.reflexes[r.id]]}</td>
            </tr>
          ))}
          <tr className="border-b border-slate-800">
            <th scope="row" className="px-2 py-1 align-top font-normal text-slate-200">Plantar response</th>
            {(['right', 'left'] as Side[]).map((s) => <td key={s} className={cell(findings[s].plantar !== 'down')}>{findings[s].plantar === 'down' ? 'down (normal)' : findings[s].plantar === 'up' ? 'up (Babinski)' : 'no response'}</td>)}
          </tr>
          <tr className="border-b border-slate-800">
            <th scope="row" className="px-2 py-1 align-top font-normal text-slate-200">Arm tone</th>
            {(['right', 'left'] as Side[]).map((s) => <td key={s} className={cell(findings[s].tone.arm !== 'normal')}>{findings[s].tone.arm}</td>)}
          </tr>
          <tr>
            <th scope="row" className="px-2 py-1 align-top font-normal text-slate-200">Leg tone</th>
            {(['right', 'left'] as Side[]).map((s) => <td key={s} className={cell(findings[s].tone.leg !== 'normal')}>{findings[s].tone.leg}</td>)}
          </tr>
        </tbody>
      </table>
      <p className="text-[11px] text-slate-400 lg:col-span-2">UMN: upper motor neuron pattern (the pathway from the brain is cut; the reflex arc is intact). LMN: lower motor neuron pattern (the root, the motor neuron or the nerve itself is damaged).</p>
    </div>
  );
}

/* ------------------------------------------------------------------ lesion */

function LesionMode({ graph }: { graph: KnowledgeGraph }) {
  const [kind, setKind] = useState<LesionKind>('cord-complete');
  const [level, setLevel] = useState<RootId>('T10');
  const [root, setRoot] = useState<RootId>('L5');
  const [side, setSide] = useState<Side>('right');
  const [phase, setPhase] = useState<Phase>('established');
  const [grade, setGrade] = useState<NeuropathyGrade>(2);
  const lesion: Lesion = useMemo(() => (
    kind === 'cord-complete' ? { kind, level, phase }
      : kind === 'hemisection' ? { kind, level, side, phase }
        : kind === 'root' ? { kind, root, side }
          : { kind, grade }
  ), [kind, level, root, side, phase, grade]);
  const findings = useMemo(() => predictFindings(lesion), [lesion]);
  const summary = describeFindings(findings);
  const cordKind = kind === 'cord-complete' || kind === 'hemisection';
  return (
    <div className="space-y-3">
      <div className="space-y-3 rounded-xl border border-slate-600 bg-cardiac-panel p-3">
        <Choice label="Kind of lesion" options={LESION_KINDS.map((k) => ({ value: k.kind, title: k.title }))} value={kind} onChange={setKind} />
        <p className="text-sm text-slate-300">{LESION_KINDS.filter((k) => k.kind === kind)[0].short}</p>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          {cordKind && <RootSelect label="Cord segment (highest damaged)" value={level} onChange={setLevel} />}
          {kind === 'root' && <RootSelect label="Nerve root" value={root} onChange={setRoot} />}
          {(kind === 'hemisection' || kind === 'root') && (
            <Choice<Side> label="Side of the lesion" options={[{ value: 'right', title: 'Right' }, { value: 'left', title: 'Left' }]} value={side} onChange={setSide} />
          )}
          {cordKind && (
            <Choice<Phase> label="Time since a sudden injury" options={[{ value: 'established', title: 'Established' }, { value: 'acute', title: 'First days (spinal shock)' }]} value={phase} onChange={setPhase} />
          )}
          {kind === 'neuropathy' && (
            <Choice<NeuropathyGrade> label="Severity" options={NEUROPATHY_GRADES.map((g) => ({ value: g.grade, title: g.title }))} value={grade} onChange={setGrade} />
          )}
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <BodyMap findings={findings} picked={null} description={`Sensory map for: ${lesionLabel(lesion)}. ${summary.sensory.join('. ')}.`} />
        <div className="space-y-3">
          <div aria-live="polite">
            <Panel title={`Predicted findings: ${lesionLabel(lesion)}`}>
              <FindingsText findings={findings} />
            </Panel>
          </div>
          <Panel title="Why">
            <LinkedBullets items={lesionNotes(lesion)} graph={graph} />
          </Panel>
        </div>
      </div>
      <Panel title="Examination in detail">
        <FindingsTables findings={findings} />
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ quiz */

function Quiz({ graph }: { graph: KnowledgeGraph }) {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, done: 0 });
  const c = QUIZ_CASES[index];
  const findings = useMemo(() => predictFindings(c.answer), [c]);
  const options = useMemo(() => quizOptions(index), [index]);
  const summary = describeFindings(findings);
  const answered = chosen !== null;
  const pick = (i: number) => {
    if (answered) return;
    setChosen(i);
    setScore((s) => ({ right: s.right + (options[i].correct ? 1 : 0), done: s.done + 1 }));
  };
  const next = () => { setIndex((index + 1) % QUIZ_CASES.length); setChosen(null); };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Case {index + 1} of {QUIZ_CASES.length}: where is the lesion?</h2>
        <span className="text-sm text-slate-300">{score.right} right of {score.done} answered</span>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <BodyMap findings={findings} picked={null} description={`Sensory map of a synthetic patient. ${summary.sensory.join('. ')}.`} />
        <div className="space-y-3">
          <Panel title="Examination findings (synthetic patient)">
            <FindingsText findings={findings} />
          </Panel>
          <section className="rounded-xl border border-slate-600 bg-cardiac-panel p-3" aria-label="Your answer">
            <div className="grid gap-2" role="group" aria-label="Choose the lesion that fits">
              {options.map((o, i) => (
                <Button
                  key={o.label} variant="outline" active={chosen === i} aria-pressed={chosen === i} disabled={answered && chosen !== i}
                  className="justify-start whitespace-normal text-left" onClick={() => pick(i)}
                >{o.label}{answered && o.correct ? ' (correct)' : ''}</Button>
              ))}
            </div>
            <div aria-live="polite">
              {chosen !== null && (
                <div className="mt-3 space-y-2 rounded-lg border border-slate-700 bg-slate-950/60 p-3 text-sm">
                  <p className="font-semibold text-white">{options[chosen].correct ? 'Correct.' : 'Not this one.'}</p>
                  {!options[chosen].correct && <p className="text-slate-300">{options[chosen].feedback}</p>}
                  <p className="text-slate-300">
                    <span className="text-slate-100">Answer: {lesionLabel(c.answer)}. </span>
                    <LinkedText text={c.explanation} graph={graph} />
                  </p>
                  {options[chosen].correct && (
                    <ul className="list-disc space-y-0.5 pl-5 text-slate-400">
                      {c.distractors.map((d) => <li key={lesionLabel(d.lesion)}>{lesionLabel(d.lesion)}: {d.whyNot}</li>)}
                    </ul>
                  )}
                </div>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" onClick={next}>{answered ? 'Next case' : 'Skip'}</Button>
              <Button onClick={() => { setIndex(0); setChosen(null); setScore({ right: 0, done: 0 }); }}>Start again</Button>
            </div>
          </section>
        </div>
      </div>
      {answered && (
        <Panel title="Examination in detail">
          <FindingsTables findings={findings} />
        </Panel>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ page */

export default function DermatomeReflexLab() {
  const graph = useGraph();
  const [mode, setMode] = useState<Mode>('explore');
  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-6xl space-y-3 p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Dermatome and reflex lab</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Test sensation, strength and reflexes on a body map and work out the level of a spinal cord or nerve root lesion. Background: [[anat.dermatomes-and-myotomes]], [[phys.spinal-reflexes]] and [[proc.neurological-examination]]." graph={graph} />
          </p>
        </header>
        <p role="note" className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">
          Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.
        </p>
        <div role="group" aria-label="Mode" className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <Button key={m.id} variant="outline" active={mode === m.id} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.title}</Button>
          ))}
        </div>
        {mode === 'explore' && <Explore />}
        {mode === 'lesion' && <LesionMode graph={graph} />}
        {mode === 'quiz' && <Quiz graph={graph} />}
        <footer className="space-y-2 pb-4">
          <NodeChips ids={RELATED_IDS} graph={graph} label="Related pages" />
          <p className="text-[11px] leading-snug text-slate-500">
            The lesion patterns are rules for learning, with synthetic findings. Real injuries are often incomplete or mixed, and the examination changes over time. This tool cannot locate a lesion in a real person.
          </p>
        </footer>
      </div>
    </div>
  );
}

'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  BACKGROUND_SOURCES, CBC_CASES, EMPTY_ANSWER, FIELD_RADIUS, FIELD_SIZE, FILM_FINDINGS, FILM_FINDING_BY_ID, INTERVAL_NOTE, KEY_ANALYTES,
  LARGE_PLATELET_RADIUS, LYMPHOCYTE_NUCLEUS_FRACTION, NO_DIAGNOSIS_NOTE, PATTERN_BY_ID, PATTERN_POINTS, PLATELET_RADIUS, RBC_BASE_RADIUS, SHAPE_LABEL, SHAPE_VARIANTS, STORAGE_KEY,
  TEACHING_BANNER, TEST_LABEL, WHITE_CELL_RADIUS,
  cbcRows, filmDescription, filmParams, layoutFilm, markAttempt, parseRecord, patternOptions, readingSteps, recordSummary, seedOf, testOptions,
  type Answer, type AnalyteId, type AttemptMark, type CbcCase, type CbcRow, type DrawnCell, type FilmFindingId, type FilmParams, type Flag,
  type PatternId, type PracticeRecord,
} from '../lib/cbcSmear';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3 sm:p-4';
const HEADING = 'text-sm font-semibold text-white';
const SUBHEAD = 'text-[11px] font-semibold uppercase tracking-wider text-slate-400';
const FLAGS: Flag[] = ['low', 'normal', 'high'];
const FLAG_WORD: Record<Flag, string> = { low: 'Low', normal: 'Normal', high: 'High' };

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

/* ───────────────────────────── the drawing ───────────────────────────── */

// Stain-like colors on a pale slide. Color is never the only cue: every cell type also differs in shape, and the film is described in words.
const C = {
  slide: '#f4ece0', red: '#de837b', redEdge: '#b65f5a', pallor: '#f6dcd5', dense: '#c4514c', young: '#a493c6', youngEdge: '#7d6ca6',
  cyto: '#f1dfe6', cytoBlue: '#cfd6ee', cytoEdge: '#9a8fb0', nucleus: '#56398f', blastNucleus: '#7c62bd', nucleolus: '#cbbff0',
  eosin: '#e0762f', baso: '#2e1f5c', platelet: '#8a56a6',
};
const CLUMP_OFFSETS: [number, number][] = [[0, 0], [3.4, 1.2], [-3, 2.2], [1.2, -3.4], [-2.6, -2.4], [4.6, -2.6], [-5, 0.2], [1.4, 4.2], [5.6, 3.2]];

function RedCell({ variant, r, pallor }: { variant: DrawnCell['variant']; r: number; pallor: number }) {
  switch (variant) {
    case 'spherocyte':
      return <circle r={r} fill={C.dense} stroke={C.redEdge} strokeWidth={0.6} />;
    case 'polychromatic':
      return <circle r={r} fill={C.young} stroke={C.youngEdge} strokeWidth={0.6} />;
    case 'target':
      return (<>
        <circle r={r} fill={C.red} stroke={C.redEdge} strokeWidth={0.6} />
        <circle r={r * 0.62} fill={C.pallor} />
        <circle r={r * 0.26} fill={C.red} />
      </>);
    case 'oval':
      return (<>
        <ellipse rx={r * 1.18} ry={r * 0.82} fill={C.red} stroke={C.redEdge} strokeWidth={0.6} />
        <ellipse rx={r * 1.18 * pallor} ry={r * 0.82 * pallor} fill={C.pallor} />
      </>);
    case 'pencil':
      return (<>
        <ellipse rx={r * 1.55} ry={r * 0.42} fill={C.red} stroke={C.redEdge} strokeWidth={0.6} />
        <ellipse rx={r * 0.9} ry={r * 0.16} fill={C.pallor} />
      </>);
    case 'sickle':
      return <path d={`M${-1.7 * r} 0Q0 ${-1.25 * r} ${1.7 * r} 0Q0 ${-0.4 * r} ${-1.7 * r} 0Z`} fill={C.dense} stroke={C.redEdge} strokeWidth={0.6} strokeLinejoin="round" />;
    case 'fragment':
      return <path d={`M${-1.3 * r} ${0.7 * r}L${-0.2 * r} ${-1.3 * r}L${1.4 * r} ${0.8 * r}Q${0.1 * r} ${0.1 * r} ${-1.3 * r} ${0.7 * r}Z`} fill={C.dense} stroke={C.redEdge} strokeWidth={0.6} strokeLinejoin="round" />;
    default:
      return (<>
        <circle r={r} fill={C.red} stroke={C.redEdge} strokeWidth={0.6} />
        <circle r={r * pallor} fill={C.pallor} />
      </>);
  }
}

function WhiteCell({ variant, r, hypersegmented, toxic }: { variant: DrawnCell['variant']; r: number; hypersegmented: boolean; toxic: boolean }) {
  const body = (fill: string) => <circle r={r} fill={fill} stroke={C.cytoEdge} strokeWidth={0.7} />;
  switch (variant) {
    case 'lymphocytes':
      return (<>{body(C.cytoBlue)}<circle cx={r * 0.08} cy={-r * 0.05} r={r * LYMPHOCYTE_NUCLEUS_FRACTION} fill={C.nucleus} /></>);
    case 'monocytes':
      return (<>{body(C.cytoBlue)}<path d={`M${-0.5 * r} ${-0.25 * r}Q0 ${0.75 * r} ${0.5 * r} ${-0.25 * r}`} fill="none" stroke={C.nucleus} strokeWidth={r * 0.62} strokeLinecap="round" /></>);
    case 'bands':
      return (<>
        {body(C.cyto)}
        <path d={`M${-0.52 * r} ${-0.38 * r}Q0 ${0.95 * r} ${0.52 * r} ${-0.38 * r}`} fill="none" stroke={C.nucleus} strokeWidth={r * 0.34} strokeLinecap="round" />
        {toxic && <ToxicGranules r={r} />}
      </>);
    case 'eosinophils':
      return (<>
        {body(C.cyto)}
        {[[-0.5, 0.45], [0.5, 0.45], [0, 0.62], [-0.66, -0.1], [0.66, -0.1], [0, -0.66], [-0.3, 0.16], [0.3, 0.16], [-0.25, 0.7], [0.25, 0.7], [-0.7, 0.2], [0.7, 0.2], [-0.42, -0.58], [0.42, -0.58], [0, 0.3]].map(([x, y], i) => <circle key={i} cx={x * r} cy={y * r} r={r * 0.1} fill={C.eosin} />)}
        <circle cx={-0.28 * r} cy={-0.2 * r} r={r * 0.3} fill={C.nucleus} /><circle cx={0.28 * r} cy={-0.2 * r} r={r * 0.3} fill={C.nucleus} />
      </>);
    case 'basophils':
      return (<>
        {body(C.cyto)}
        <circle cx={-0.24 * r} cy={-0.08 * r} r={r * 0.32} fill={C.nucleus} /><circle cx={0.24 * r} cy={-0.08 * r} r={r * 0.32} fill={C.nucleus} />
        {[[-0.5, 0.4], [0.5, 0.4], [0, 0.6], [-0.62, -0.15], [0.62, -0.15], [0, -0.6], [-0.25, 0.12], [0.25, -0.22], [0.1, 0.3], [-0.38, -0.42], [0.42, -0.45], [-0.1, -0.2], [0.4, 0.08], [-0.3, 0.62], [0.3, 0.64]].map(([x, y], i) => <circle key={i} cx={x * r} cy={y * r} r={r * 0.13} fill={C.baso} />)}
      </>);
    case 'blasts':
      return (<>{body(C.cytoBlue)}<circle r={r * 0.86} fill={C.blastNucleus} /><circle cx={r * 0.25} cy={-r * 0.2} r={r * 0.2} fill={C.nucleolus} /></>);
    default: {
      // segmented neutrophil: three lobes joined by a thread, or six when hypersegmented
      const lobes: [number, number][] = hypersegmented
        ? [0, 1, 2, 3, 4, 5].map((i) => [Math.cos((i * Math.PI) / 3) * 0.48, Math.sin((i * Math.PI) / 3) * 0.48] as [number, number])
        : [[-0.4, -0.12], [0, 0.32], [0.4, -0.14]];
      const lobeR = hypersegmented ? 0.21 : 0.29;
      return (<>
        {body(C.cyto)}
        <path d={`M${lobes.map(([x, y]) => `${(x * r).toFixed(2)} ${(y * r).toFixed(2)}`).join('L')}`} fill="none" stroke={C.nucleus} strokeWidth={r * 0.1} />
        {lobes.map(([x, y], i) => <circle key={i} cx={x * r} cy={y * r} r={r * lobeR} fill={C.nucleus} />)}
        {toxic && <ToxicGranules r={r} />}
      </>);
    }
  }
}

function ToxicGranules({ r }: { r: number }) {
  return <>{[[-0.7, 0.3], [0.7, 0.3], [0, 0.75], [-0.4, 0.62], [0.42, 0.6], [-0.72, -0.25], [0.72, -0.25], [0, -0.7]].map(([x, y], i) => <circle key={i} cx={x * r} cy={y * r} r={r * 0.07} fill={C.baso} />)}</>;
}

function Cell({ d, p }: { d: DrawnCell; p: Pick<FilmParams, 'pallor' | 'hypersegmented' | 'toxicGranulation'> }) {
  let inner: React.ReactNode;
  if (d.kind === 'red') inner = <RedCell variant={d.variant} r={d.r} pallor={p.pallor} />;
  else if (d.kind === 'white') inner = <WhiteCell variant={d.variant} r={d.r} hypersegmented={p.hypersegmented} toxic={p.toxicGranulation} />;
  else if (d.kind === 'clump') inner = <>{CLUMP_OFFSETS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.3} fill={C.platelet} stroke="#5d3873" strokeWidth={0.4} />)}</>;
  else inner = <circle r={d.r} fill={C.platelet} />;
  return <g transform={`translate(${d.x} ${d.y}) rotate(${d.rot})`}>{inner}</g>;
}

function Film({ c }: { c: CbcCase }) {
  const p = useMemo(() => filmParams(c), [c]);
  const cells = useMemo(() => layoutFilm(p, seedOf(c.id)), [p, c.id]);
  const words = useMemo(() => filmDescription(c), [c]);
  const mid = FIELD_SIZE / 2;
  const clipId = useId();
  return (
    <svg
      viewBox={`0 0 ${FIELD_SIZE} ${FIELD_SIZE}`} role="img" className="mx-auto block h-auto w-full max-w-[400px]"
      aria-label={`Schematic drawing of the blood film, as one round microscope field. ${words.join(' ')}`}
    >
      <defs><clipPath id={clipId}><circle cx={mid} cy={mid} r={FIELD_RADIUS + 4} /></clipPath></defs>
      <circle cx={mid} cy={mid} r={FIELD_RADIUS + 4} fill={C.slide} stroke="#475569" strokeWidth={2} />
      <g clipPath={`url(#${clipId})`}>
        {cells.map((d, i) => <Cell key={i} d={d} p={p} />)}
      </g>
    </svg>
  );
}

/** One labelled sample of each cell the drawings use, all at the scale of the film (one unit of radius is about one micrometre of diameter) */
function FilmKey() {
  const p = { pallor: 0.34, hypersegmented: false, toxicGranulation: false };
  const sample = (label: string, d: Pick<DrawnCell, 'kind' | 'variant' | 'r'>, extra: Partial<typeof p> = {}) => (
    <li key={label} className="flex items-center gap-2">
      <svg width={40} height={40} viewBox="-20 -20 40 40" aria-hidden="true" focusable="false" className="shrink-0 rounded bg-[#f4ece0]">
        <Cell d={{ ...d, x: 0, y: 0, rot: d.variant === 'sickle' ? 20 : 0 }} p={{ ...p, ...extra }} />
      </svg>
      <span className="min-w-0 text-xs leading-snug text-slate-300">{label}</span>
    </li>
  );
  const white = (label: string, variant: keyof typeof WHITE_CELL_RADIUS, extra: Partial<typeof p> = {}) => sample(label, { kind: 'white', variant, r: WHITE_CELL_RADIUS[variant] }, extra);
  return (
    <>
      <p className="text-xs leading-snug text-slate-400">
        All the samples are drawn at one scale. A normal red cell is about 7 to 8 µm across and a platelet about 2 to 4 µm. A small lymphocyte is only a little wider than a red cell, and its nucleus is about the width of one. Neutrophils, eosinophils and basophils are roughly one and a half times as wide as a red cell. The monocyte, up to 20 µm, is the largest normal blood cell. Exact figures differ a little between books.
      </p>
      <ul className="mt-2 grid grid-cols-1 gap-1.5 min-[420px]:grid-cols-2">
        {sample('Normal red cell: a disc with a pale center about a third of its width', { kind: 'red', variant: 'disc', r: RBC_BASE_RADIUS })}
        {sample('Pale (hypochromic) red cell: a wide pale center', { kind: 'red', variant: 'disc', r: RBC_BASE_RADIUS * 0.8 }, { pallor: 0.62 })}
        {SHAPE_VARIANTS.map((v) => sample(SHAPE_LABEL[v].charAt(0).toUpperCase() + SHAPE_LABEL[v].slice(1), { kind: 'red', variant: v, r: v === 'spherocyte' ? 5.8 : v === 'fragment' ? 4.5 : v === 'polychromatic' ? 9 : 7 }))}
        {white('Neutrophil: nucleus in three to five lobes joined by thin strands', 'neutrophils')}
        {white('Hypersegmented neutrophil: six lobes', 'neutrophils', { hypersegmented: true })}
        {white('Band form with toxic granules: a curved nucleus not yet divided into lobes', 'bands', { toxicGranulation: true })}
        {white('Lymphocyte: a round nucleus that nearly fills the cell and is about as wide as a normal red cell', 'lymphocytes')}
        {white('Monocyte: the largest cell, with a folded or kidney-shaped nucleus and gray-blue cytoplasm', 'monocytes')}
        {white('Eosinophil: two lobes and many orange-red granules', 'eosinophils')}
        {white('Basophil: coarse dark purple granules that partly hide a two-lobed nucleus (rare: under 1 in 100 white cells)', 'basophils')}
        {white('Blast: a large cell, mostly nucleus, with a pale nucleolus', 'blasts')}
        {sample('Platelet: a small purple dot between the cells', { kind: 'platelet', variant: 'platelet', r: PLATELET_RADIUS })}
        {sample('Large platelet: clearly bigger than the others, still smaller than a red cell', { kind: 'platelet', variant: 'large-platelet', r: LARGE_PLATELET_RADIUS })}
        {sample('Platelet clump: platelets stuck together', { kind: 'clump', variant: 'clump', r: 9 })}
      </ul>
    </>
  );
}

/* ───────────────────────────── the count ───────────────────────────── */

function CbcTable({ rows, showFlags }: { rows: CbcRow[]; showFlags: boolean }) {
  const groups: [CbcRow['group'], string][] = [['red', 'Red cells'], ['white', 'White cells and differential'], ['platelet', 'Platelets']];
  return (
    <table className="mt-2 w-full border-collapse text-left text-[13px]">
      <caption className="sr-only">Complete blood count with indices and differential. Columns: test, result with unit, and the illustrative reference interval.</caption>
      <thead>
        <tr className="border-b border-slate-600 text-[11px] uppercase tracking-wider text-slate-400">
          <th scope="col" className="py-1 pr-2 font-semibold">Test</th>
          <th scope="col" className="py-1 pr-2 text-right font-semibold">Result</th>
          <th scope="col" className="py-1 text-right font-semibold">Interval</th>
        </tr>
      </thead>
      {groups.map(([g, title]) => (
        <tbody key={g}>
          <tr><th scope="colgroup" colSpan={3} className="pb-0.5 pt-2 text-[11px] font-semibold uppercase tracking-wider text-sky-300">{title}</th></tr>
          {rows.filter((r) => r.group === g).map((r) => {
            const off = showFlags && r.flag !== 'normal';
            return (
              <tr key={r.id} className="border-b border-slate-800 align-top">
                <th scope="row" className="py-1 pr-2 font-normal text-slate-300">
                  {r.label}
                  {r.percent !== undefined && <span className="text-slate-400"> ({r.percent}%)</span>}
                </th>
                <td className={`whitespace-nowrap py-1 pr-2 text-right tabular-nums ${off ? 'font-bold text-amber-200' : 'font-semibold text-white'}`}>
                  {r.text}{off && <span> {r.flag === 'low' ? '↓ low' : '↑ high'}</span>}
                  <span className="block text-[10px] font-normal text-slate-400">{r.unit}</span>
                </td>
                <td className="whitespace-nowrap py-1 text-right tabular-nums text-slate-400">{r.interval}</td>
              </tr>
            );
          })}
        </tbody>
      ))}
    </table>
  );
}

/* ───────────────────────────── feedback ───────────────────────────── */

function Feedback({ c, mark, answer, graph }: { c: CbcCase; mark: AttemptMark; answer: Answer; graph: KnowledgeGraph }) {
  const pattern = PATTERN_BY_ID[c.pattern];
  const steps = useMemo(() => readingSteps(c), [c]);
  const present = mark.findings.filter((f) => f.present);
  const overcalled = mark.findings.filter((f) => !f.present);
  const tick = (ok: boolean) => (ok ? '✓' : '✗');
  return (
    <div className="space-y-4">
      <div className={`rounded-lg border p-3 text-sm ${mark.patternCorrect ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-100' : 'border-amber-500/60 bg-amber-500/10 text-amber-100'}`}>
        <p className="font-semibold">{mark.patternCorrect ? '✓ Correct pattern: ' : '✗ Not the best fit. The pattern is: '}{pattern.title}.</p>
        <p className="mt-1">
          Score {mark.points} of {mark.max}: key values {mark.keyPoints} of {mark.keyMax}, film {mark.findingPoints} of {mark.findingMax}, pattern {mark.patternPoints} of {PATTERN_POINTS}, next tests {mark.testPoints} of {mark.testMax}.
        </p>
        {!mark.patternCorrect && answer.pattern && (
          <p className="mt-1">
            You chose “{PATTERN_BY_ID[answer.pattern].title}”. {mark.fellForTrap ? <LinkedText text={c.trap.why} graph={graph} /> : 'Follow the seven steps below, in order, to see why another pattern comes first.'}
          </p>
        )}
      </div>

      <div>
        <h3 className={HEADING}>Your reading of the key values</h3>
        <ul className="mt-1 space-y-1 text-sm">
          {mark.keys.map((k) => (
            <li key={k.id} className={k.correct ? 'text-emerald-200' : 'text-amber-200'}>
              {tick(k.correct)} {k.label}: {k.expected}{k.correct ? '' : ` (you said ${k.given ?? 'nothing'})`}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className={HEADING}>The stepwise reading</h3>
        <ol className="mt-1 space-y-2">
          {steps.map((s) => (
            <li key={s.title} className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
              <h4 className="text-sm font-semibold text-slate-100">{s.title}</h4>
              <p className="mt-0.5 text-sm leading-relaxed text-slate-300"><LinkedText text={s.text} graph={graph} /></p>
            </li>
          ))}
        </ol>
      </div>

      <div>
        <h3 className={HEADING}>What the film shows</h3>
        {present.length === 0 && <p className="mt-1 text-sm text-slate-300">Nothing abnormal is drawn on this film.{overcalled.length === 0 ? ' ✓ You ticked nothing.' : ''}</p>}
        <ul className="mt-1 space-y-2">
          {present.map((f) => (
            <li key={f.id} className="text-sm">
              <span className={`font-semibold ${f.ticked ? 'text-emerald-200' : 'text-amber-200'}`}>{tick(f.ticked)} {f.label} ({f.ticked ? 'you found it' : 'missed'}). </span>
              <span className="leading-relaxed text-slate-300"><LinkedText text={FILM_FINDING_BY_ID[f.id].meaning} graph={graph} /></span>
            </li>
          ))}
          {overcalled.map((f) => (
            <li key={f.id} className="text-sm text-amber-200">✗ {f.label}: ticked, but not drawn on this film.</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className={HEADING}>What the pattern means</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-300"><LinkedText text={pattern.meaning} graph={graph} /></p>
        {mark.patternCorrect && (
          <p className="mt-1 text-sm leading-relaxed text-slate-300">
            <span className="font-semibold text-slate-100">The tempting wrong answer, {PATTERN_BY_ID[c.trap.pattern].title}: </span><LinkedText text={c.trap.why} graph={graph} />
          </p>
        )}
      </div>

      <div>
        <h3 className={HEADING}>Next tests</h3>
        {c.nextTests.length === 0 && <p className="mt-1 text-sm text-slate-300">No further test is needed on the strength of this count.</p>}
        <ul className="mt-1 space-y-1.5">
          {mark.tests.map((t) => {
            const ok = t.sensible === t.chosen;
            return (
              <li key={t.id} className="text-sm">
                <span className={`font-semibold ${ok ? 'text-emerald-200' : 'text-amber-200'}`}>
                  {tick(ok)} {t.label}: {t.sensible ? 'sensible' : 'not a first step'}{t.chosen ? ', chosen' : ', not chosen'}.{' '}
                </span>
                <span className="leading-relaxed text-slate-300"><LinkedText text={t.why} graph={graph} /></span>
              </li>
            );
          })}
        </ul>
        <p className="mt-1.5 text-xs text-slate-400">Which tests are sensible depends on the history and on local practice; this list is one reasonable teaching answer, not a protocol.</p>
      </div>

      <div className="rounded-lg border border-sky-500/50 bg-sky-500/10 p-3 text-sm text-sky-50">
        <span className="font-semibold">Take away: </span><LinkedText text={c.takeaway} graph={graph} />
      </div>
      <p className="text-xs text-slate-400">{NO_DIAGNOSIS_NOTE}</p>
      <NodeChips ids={c.links.concat(pattern.links.filter((id) => c.links.indexOf(id) < 0))} graph={graph} label="Pages for this case" />
    </div>
  );
}

/* ───────────────────────────── the tool ───────────────────────────── */

export default function CbcSmearTrainer() {
  const graph = useGraph();
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer>(EMPTY_ANSWER);
  const [checked, setChecked] = useState(false);
  const [record, setRecord] = useState<PracticeRecord>({});
  const feedbackRef = useRef<HTMLElement>(null);
  const caseSelectId = useId();
  const group = useId();

  useEffect(() => { setRecord(loadRecord()); }, []);

  const c = CBC_CASES[index];
  const rows = useMemo(() => cbcRows(c), [c]);
  const options = useMemo(() => patternOptions(c), [c]);
  const tests = useMemo(() => testOptions(c), [c]);
  const words = useMemo(() => filmDescription(c), [c]);
  const mark = useMemo(() => markAttempt(c, answer), [c, answer]);
  const summary = recordSummary(record);
  const keyRows = rows.filter((r) => KEY_ANALYTES.indexOf(r.id) >= 0);

  const go = useCallback((i: number) => {
    setIndex((i + CBC_CASES.length) % CBC_CASES.length);
    setAnswer(EMPTY_ANSWER); setChecked(false);
  }, []);
  const check = () => {
    if (answer.pattern === null) return;
    setChecked(true);
    // the record keeps the FIRST check of each case
    if (record[c.id] === undefined) {
      const next = { ...record, [c.id]: mark.patternCorrect };
      setRecord(next);
      saveRecord(next);
    }
    window.setTimeout(() => feedbackRef.current?.focus(), 0);
  };
  const retry = () => { setAnswer(EMPTY_ANSWER); setChecked(false); };
  const resetRecord = () => { setRecord({}); saveRecord({}); };
  const setFlag = (id: AnalyteId, f: Flag) => setAnswer((a) => ({ ...a, flags: { ...a.flags, [id]: f } }));
  const toggle = <T extends string>(list: T[], id: T, on: boolean): T[] => (on ? (list.indexOf(id) >= 0 ? list : list.concat(id)) : list.filter((x) => x !== id));
  const setFinding = (id: FilmFindingId, on: boolean) => setAnswer((a) => ({ ...a, findings: toggle(a.findings, id, on) }));
  const setTest = (id: string, on: boolean) => setAnswer((a) => ({ ...a, tests: toggle(a.tests, id, on) }));
  const setPattern = (id: PatternId) => setAnswer((a) => ({ ...a, pattern: id }));

  const CHOICE = 'flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm touch:min-h-[44px]';
  const choiceTone = (on: boolean, right: boolean, wrong: boolean) =>
    (right ? 'border-emerald-500/70 bg-emerald-500/10' : wrong ? 'border-amber-500/70 bg-amber-500/10' : on ? 'border-sky-400 bg-sky-500/10' : 'border-slate-700 bg-slate-950/50 hover:border-slate-500');

  return (
    <div className="text-slate-200">
      <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
        <LinkedText
          text="Read an invented [[panel.cbc|complete blood count]] beside a drawn [[lab.blood-smear|blood film]]: grade the key values, tick what the film shows, name the pattern and choose the next tests. Background: [[anat.blood-composition]], [[find.anemia]], [[anat.leukocyte-lineages]], [[find.thrombocytopenia]] and [[find.spurious-results]]. Every test offered is in the [[tool.lab-explorer|Lab Explorer]]."
          graph={graph}
        />
      </p>
      <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs font-medium text-amber-100">
        {TEACHING_BANNER} All counts are invented and the cells are schematic drawings, not micrographs. {INTERVAL_NOTE} The trainer names a pattern; it never gives a diagnosis and must not be used on real results.
      </p>

      <section className={`mt-3 ${PANEL}`} aria-label="Choose a case">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1 basis-40">
            <label htmlFor={caseSelectId} className="block text-xs text-slate-400">Case</label>
            <select
              id={caseSelectId} value={index} onChange={(e) => go(Number(e.target.value))}
              className={`mt-0.5 w-full rounded-md border border-slate-600 bg-slate-900 px-2 py-1.5 text-sm text-slate-100 touch:min-h-[44px] ${FOCUS}`}
            >
              {CBC_CASES.map((u, i) => (
                <option key={u.id} value={i}>Case {i + 1} of {CBC_CASES.length}{record[u.id] === undefined ? '' : record[u.id] ? ' (correct first time)' : ' (attempted)'}</option>
              ))}
            </select>
          </div>
          <Button variant="outline" onClick={() => go(index - 1)}>Previous</Button>
          <Button variant="outline" onClick={() => go(index + 1)}>Next</Button>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Record on this device: {summary.attempted} of {summary.total} attempted, {summary.correct} with the pattern right at the first check.{' '}
          {summary.attempted > 0 && <button type="button" onClick={resetRecord} className={`rounded-sm text-sky-300 underline underline-offset-2 touch:min-h-[44px] ${FOCUS}`}>Clear record</button>}
        </p>
      </section>

      <section className={`mt-3 ${PANEL}`} aria-label="History">
        <h2 className={HEADING}>History</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-200">{c.history}</p>
      </section>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <section className={`min-w-0 ${PANEL}`} aria-label="Complete blood count">
          <h2 className={HEADING}>Complete blood count</h2>
          <p className="mt-1 text-xs text-slate-400">
            Adult {c.sex}, {c.age} years. Illustrative intervals. White cell types are absolute counts, with the differential percentage in brackets.
            {checked ? ' Values outside the interval are now marked.' : ' Flags are hidden until you check your reading.'}
          </p>
          <CbcTable rows={rows} showFlags={checked} />
        </section>

        <section className={`min-w-0 ${PANEL}`} aria-label="Blood film">
          <h2 className={HEADING}>Blood film (schematic drawing)</h2>
          <p className="mt-1 text-xs text-slate-400">
            One drawn microscope field. Size differences are exaggerated and far more white cells are shown than a real field would hold. Compare red cells with the dark nucleus of a small lymphocyte: a normal red cell is about that wide.
          </p>
          <div className="mt-2"><Film c={c} /></div>
          <details className="mt-2 rounded-lg border border-slate-700 bg-slate-950/50">
            <summary className={`cursor-pointer rounded-lg p-2 text-sm text-slate-200 touch:min-h-[44px] ${FOCUS}`}>The film in words</summary>
            <ul className="space-y-1 border-t border-slate-700 p-2 text-sm leading-relaxed text-slate-300">{words.map((w) => <li key={w}>{w}</li>)}</ul>
          </details>
          <details className="mt-2 rounded-lg border border-slate-700 bg-slate-950/50">
            <summary className={`cursor-pointer rounded-lg p-2 text-sm text-slate-200 touch:min-h-[44px] ${FOCUS}`}>Key to the drawing</summary>
            <div className="border-t border-slate-700 p-2"><FilmKey /></div>
          </details>
        </section>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <section className={`min-w-0 ${PANEL}`} aria-label="Step 1: grade the key values">
          <h2 className={HEADING}>1. Grade the four key values</h2>
          <p className="mt-1 text-xs text-slate-400">Against the intervals printed on this report.</p>
          <div className="mt-2 space-y-2">
            {keyRows.map((r) => (
              <fieldset key={r.id} disabled={checked} className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
                <legend className="px-1 text-sm text-slate-200">{r.label}: <span className="font-semibold tabular-nums text-white">{r.text} {r.unit}</span></legend>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {FLAGS.map((f) => (
                    <label key={f} className="flex cursor-pointer items-center gap-1.5 text-sm text-slate-200 touch:min-h-[44px]">
                      <input type="radio" name={`${group}-${r.id}`} className={`h-4 w-4 accent-sky-500 ${FOCUS}`} checked={answer.flags[r.id] === f} onChange={() => setFlag(r.id, f)} />
                      {FLAG_WORD[f]}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        </section>

        <section className={`min-w-0 ${PANEL}`} aria-label="Step 2: what the film shows">
          <fieldset disabled={checked}>
            <legend className={HEADING}>2. What does the film show?</legend>
            <p className="mt-1 text-xs text-slate-400">Tick every feature you can see. Tick nothing if the film looks normal.</p>
            <div className="mt-2 grid grid-cols-1 gap-x-3 gap-y-1 min-[480px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {FILM_FINDINGS.map((f) => (
                <label key={f.id} className="flex cursor-pointer items-start gap-2 text-sm text-slate-200 touch:min-h-[44px] touch:items-center">
                  <input type="checkbox" className={`mt-0.5 h-4 w-4 shrink-0 accent-sky-500 touch:mt-0 ${FOCUS}`} checked={answer.findings.indexOf(f.id) >= 0} onChange={(e) => setFinding(f.id, e.target.checked)} />
                  <span className="min-w-0">{f.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <section className={`min-w-0 ${PANEL}`} aria-label="Step 3: name the pattern">
          <fieldset disabled={checked}>
            <legend className={HEADING}>3. Which pattern fits best?</legend>
            <div className="mt-2 space-y-1.5">
              {options.map((id) => {
                const p = PATTERN_BY_ID[id];
                const on = answer.pattern === id;
                const right = checked && id === c.pattern;
                const wrong = checked && on && id !== c.pattern;
                return (
                  <label key={id} className={`${CHOICE} ${choiceTone(on, right, wrong)}`}>
                    <input type="radio" name={`${group}-pattern`} className={`mt-1 h-4 w-4 shrink-0 accent-sky-500 ${FOCUS}`} checked={on} onChange={() => setPattern(id)} />
                    <span className="min-w-0">
                      <span className="block font-semibold text-white">{p.title}{right ? ' ✓ (best fit)' : wrong ? ' ✗ (your answer)' : ''}</span>
                      <span className="block text-xs text-slate-400">{p.short}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </section>

        <section className={`min-w-0 ${PANEL}`} aria-label="Step 4: choose the next tests">
          <fieldset disabled={checked}>
            <legend className={HEADING}>4. Which tests would you ask for next?</legend>
            <p className="mt-1 text-xs text-slate-400">Tick the sensible first steps. Tick nothing if no further test is needed. Unhelpful choices lose a point.</p>
            <div className="mt-2 space-y-1">
              {tests.map((t) => (
                <label key={t.id} className="flex cursor-pointer items-start gap-2 text-sm text-slate-200 touch:min-h-[44px] touch:items-center">
                  <input type="checkbox" className={`mt-0.5 h-4 w-4 shrink-0 accent-sky-500 touch:mt-0 ${FOCUS}`} checked={answer.tests.indexOf(t.id) >= 0} onChange={(e) => setTest(t.id, e.target.checked)} />
                  <span className="min-w-0">{TEST_LABEL[t.id]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {!checked ? (
              <>
                <Button variant="outline" onClick={check} disabled={answer.pattern === null}>Check my reading</Button>
                {answer.pattern === null && <span className="text-xs text-slate-400">Choose a pattern in step 3 to check.</span>}
              </>
            ) : (
              <>
                <Button variant="outline" onClick={retry}>Try again</Button>
                <Button variant="outline" onClick={() => go(index + 1)}>Next case</Button>
              </>
            )}
          </div>
        </section>
      </div>

      {checked && (
        <section ref={feedbackRef} tabIndex={-1} className={`mt-3 ${PANEL} ${FOCUS}`} aria-label="Feedback">
          <h2 className={HEADING}>Feedback</h2>
          <div className="mt-2"><Feedback c={c} mark={mark} answer={answer} graph={graph} /></div>
        </section>
      )}

      <footer className="mt-6 border-t border-slate-800 pt-3 text-xs leading-relaxed text-slate-400">
        <p>Education only. An ordered rule set names the pattern in synthetic data; it does not diagnose and does not recommend treatment.</p>
        <p className={`mt-2 ${SUBHEAD}`}>Background reading</p>
        <LinkedBullets items={BACKGROUND_SOURCES.filter((id) => SOURCE_BY_ID[id]).map((id) => `${SOURCE_BY_ID[id].title} (${SOURCE_BY_ID[id].year}).`)} graph={graph} />
        <p className="mt-1">The counts, intervals and thresholds in this trainer are teaching values chosen for the exercise; they are not taken from these sources.</p>
      </footer>
    </div>
  );
}

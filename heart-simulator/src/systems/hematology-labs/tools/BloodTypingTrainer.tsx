'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips, NodeLink } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  ABO_ANTIBODIES, ABO_GROUPS, ALL_GROUPS, ANTIGENS, BEDSIDE_BY_ID, BEDSIDE_RULES, BEDSIDE_START_ORDER, INTRO, NEVER_USE_NOTICE, PRODUCTS, PRODUCT_BY_ID,
  RECIPIENTS, RELATED_IDS, RHD_LABEL, RHD_TYPES, SAMPLE_ORDER, SCENARIOS, SOURCE_IDS, STORAGE_KEY, TEACHING_BANNER, WELLS,
  antibodiesOf, antigensOf, donorChoices, emergencyRedCells, emptyRecord, expectedDonors, explainChoice, explainGrouping, groupLabel, groupShort,
  groupingReactions, markGrouping, markOrder, markSelection, moveStep, parseGroup, parseRecord, plateletTier, redCellStatus, rowRevealed, plasmaCompatible,
  type Abo, type AboAntibody, type Antigen, type GroupId, type PracticeRecord, type Product, type Reactions, type RhD, type WellId,
} from '../lib/bloodTyping';

const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';
const HEADING = 'text-sm font-semibold text-white';
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';
const CHECK_ROW = 'flex items-center gap-2 rounded-md border border-slate-600 bg-slate-900/60 px-2 py-1.5 text-sm text-slate-200 touch:min-h-[44px]';

function loadRecord(): PracticeRecord {
  try {
    return parseRecord(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return emptyRecord();
  }
}
function saveRecord(r: PracticeRecord) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
  } catch {
    // private browsing or a full store: the record simply is not kept
  }
}

const toggle = <T extends string>(items: T[], item: T): T[] => (items.indexOf(item) >= 0 ? items.filter((x) => x !== item) : items.concat(item));
const mark = (ok: boolean) => (ok ? '✓' : '✗');

/* ───────────────────────────── the wells ───────────────────────────── */

// clump positions inside a well (offsets from its center, radius): a fixed schematic pattern
const CLUMPS: [number, number, number][] = [[-10, -7, 4.5], [3, -12, 3.5], [12, -3, 4], [-3, 1, 5], [8, 9, 4.5], [-12, 7, 3.5], [-2, 13, 3], [14, -13, 2.5], [-15, -1, 2.5]];
const WELL_X: Record<WellId, number> = { antiA: 34, antiB: 96, antiD: 158, aCells: 234, bCells: 296 };

// By convention the anti-A grouping reagent is dyed blue and the anti-B reagent yellow; anti-D is left colorless. The dye names the
// bottle, not the result, so it is also written under each well. Reagent red cells and plasma carry no dye (plasma is pale straw).
const REAGENT: Record<WellId, { fluid: string; drop: string | null; dye: string }> = {
  antiA: { fluid: '#bfdbfe', drop: '#60a5fa', dye: 'blue dye' },
  antiB: { fluid: '#fef08a', drop: '#facc15', dye: 'yellow dye' },
  antiD: { fluid: '#f1f5f9', drop: null, dye: 'no dye' },
  aCells: { fluid: '#f5efdc', drop: null, dye: '' },
  bCells: { fluid: '#f5efdc', drop: null, dye: '' },
};

/**
 * Schematic drawing (original): five round wells on a white tile. No clumping is drawn as an even red suspension; clumping as separate
 * red clumps lying in clear fluid, which shows the color of the reagent. The result is also written under each well.
 */
function Wells({ reactions, sample }: { reactions: Reactions; sample: string }) {
  const description = `${sample}. ${WELLS.map((w) => `${w.label}: ${reactions[w.id] ? 'clumping (agglutination)' : 'smooth, no clumping'}`).join('. ')}.`;
  return (
    <svg viewBox="0 0 330 144" className="mx-auto h-auto w-full max-w-md" role="img" aria-label={`Grouping wells. ${description}`}>
      <g fontSize={10} fill="#94a3b8" textAnchor="middle">
        <text x={96} y={11}>Forward: patient red cells</text>
        <text x={265} y={11}>Reverse: patient plasma</text>
      </g>
      <g stroke="#64748b" strokeWidth={1} fill="none">
        <path d="M12 17h168M212 17h106" />
        <path d="M196 4v136" strokeDasharray="3 3" />
      </g>
      {WELLS.map((w) => {
        const x = WELL_X[w.id], y = 54, on = reactions[w.id], reagent = REAGENT[w.id];
        const dyeWidth = reagent.dye.length * 4.4;
        return (
          <g key={w.id}>
            <circle cx={x} cy={y} r={25} fill={on ? reagent.fluid : '#b91c1c'} fillOpacity={on ? 1 : 0.85} stroke="#cbd5e1" strokeWidth={1.5} />
            {on && CLUMPS.map((c, i) => <circle key={i} cx={x + c[0]} cy={y + c[1]} r={c[2]} fill="#dc2626" stroke="#7f1d1d" strokeWidth={0.75} />)}
            <text x={x} y={97} fontSize={11} fontWeight={600} fill="#e2e8f0" textAnchor="middle">{w.label}</text>
            {reagent.dye && (
              <g>
                {/* a drop of the reagent, in its conventional color (an empty outline when it has none) */}
                <path
                  d={`M${x - dyeWidth / 2 - 4} 101.5q3.4 4.4 3.4 6.6a3.4 3.4 0 0 1-6.8 0q0-2.2 3.4-6.6z`}
                  fill={reagent.drop ?? 'none'} stroke={reagent.drop ?? '#cbd5e1'} strokeWidth={0.8}
                />
                <text x={x + 3} y={110} fontSize={9} fill="#94a3b8" textAnchor="middle">{reagent.dye}</text>
              </g>
            )}
            <text x={x} y={124} fontSize={10} fill={on ? '#fcd34d' : '#94a3b8'} textAnchor="middle">{on ? 'clumps' : 'smooth'}</text>
            <text x={x} y={137} fontSize={10} fill="#94a3b8" textAnchor="middle">{on ? '(+)' : '(0)'}</text>
          </g>
        );
      })}
    </svg>
  );
}

// where the antigens sit on the drawn red cell (degrees around its edge)
const ANTIGEN_ANGLES = [-90, -45, 0, 45, 90, 135, 180, 225];

/** Schematic drawing (original): one red cell of the group with its A, B and D antigens, and the ABO antibodies carried in the plasma. */
function GroupPicture({ group }: { group: GroupId }) {
  const antigens = antigensOf(group);
  const antibodies = antibodiesOf(parseGroup(group).abo);
  const cx = 58, cy = 54, r = 30;
  const words = `Drawing of one red cell and the plasma of group ${groupLabel(group)}. On the red cell: ${antigens.length ? antigens.map((a) => `${a} antigen`).join(', ') : 'none of the A, B or D antigens'}. In the plasma: ${antibodies.length ? antibodies.join(' and ') : 'neither anti-A nor anti-B'}.`;
  const antigenShape = (a: Antigen) => {
    // A: triangle, B: circle, D: square, so the three can be told apart without color
    if (a === 'A') return <path d="M0-7L6.5 4.5H-6.5z" fill="#1e3a8a" stroke="#93c5fd" strokeWidth={1} strokeLinejoin="round" />;
    if (a === 'B') return <circle r={5.6} fill="#713f12" stroke="#fde047" strokeWidth={1} />;
    return <rect x={-5} y={-5} width={10} height={10} fill="#334155" stroke="#e2e8f0" strokeWidth={1} />;
  };
  const antibody = (label: AboAntibody, x: number, y: number) => (
    <g key={label} transform={`translate(${x} ${y})`}>
      {[-16, 0, 16].map((dx) => <path key={dx} d={`M${dx} 12V2M${dx} 2l-5-8M${dx} 2l5-8`} fill="none" stroke={label === 'anti-A' ? '#93c5fd' : '#fde047'} strokeWidth={2} strokeLinecap="round" />)}
      <text x={0} y={25} fontSize={10} fill="#e2e8f0" textAnchor="middle">{label}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 260 112" className="h-auto w-full max-w-sm" role="img" aria-label={words}>
      <text x={cx} y={10} fontSize={9.5} fill="#94a3b8" textAnchor="middle">Red cell: antigens</text>
      <text x={189} y={10} fontSize={9.5} fill="#94a3b8" textAnchor="middle">Plasma: ABO antibodies</text>
      <path d="M118 4v104" stroke="#64748b" strokeWidth={1} strokeDasharray="3 3" />
      <circle cx={cx} cy={cy} r={r} fill="#b91c1c" stroke="#fca5a5" strokeWidth={1.2} />
      <circle cx={cx} cy={cy} r={r * 0.34} fill="#dc2626" opacity={0.7} />
      {antigens.length === 0
        ? <text x={cx} y={cy + 47} fontSize={9.5} fill="#e2e8f0" textAnchor="middle">no A, B or D antigen</text>
        : ANTIGEN_ANGLES.map((deg, i) => {
          const a = antigens[i % antigens.length];
          const t = (deg * Math.PI) / 180;
          return (
            <g key={deg} transform={`translate(${(cx + Math.cos(t) * (r + 3)).toFixed(1)} ${(cy + Math.sin(t) * (r + 3)).toFixed(1)})`}>
              {/* only the triangle is turned, so that it points away from the cell */}
              <g transform={a === 'A' ? `rotate(${deg + 90})` : undefined}>{antigenShape(a)}</g>
              <text y={2.6} fontSize={7} fontWeight={700} fill="#f8fafc" textAnchor="middle">{a}</text>
            </g>
          );
        })}
      {antibodies.length === 0
        ? <text x={189} y={58} fontSize={10} fill="#e2e8f0" textAnchor="middle">neither anti-A nor anti-B</text>
        : antibodies.map((ab, i) => antibody(ab, antibodies.length === 1 ? 189 : 157 + i * 64, 40))}
      <text x={189} y={98} fontSize={8.5} fill="#94a3b8" textAnchor="middle">Anti-D is not naturally present;</text>
      <text x={189} y={108} fontSize={8.5} fill="#94a3b8" textAnchor="middle">it forms only after exposure.</text>
    </svg>
  );
}

/* ───────────────────────────── 1. read the group ───────────────────────────── */

function Grouping({ record, update }: { record: PracticeRecord; update: (r: PracticeRecord) => void }) {
  const [index, setIndex] = useState(0);
  const [abo, setAbo] = useState<Abo | null>(null);
  const [rhd, setRhd] = useState<RhD | null>(null);
  const [antigens, setAntigens] = useState<Antigen[]>([]);
  const [antibodies, setAntibodies] = useState<AboAntibody[]>([]);
  const [checked, setChecked] = useState(false);
  const selectId = useId();
  const feedbackRef = useRef<HTMLDivElement>(null);

  const group = SAMPLE_ORDER[index];
  const reactions = useMemo(() => groupingReactions(group), [group]);
  const result = markGrouping(group, { abo, rhd, antigens, antibodies });
  const go = (i: number) => {
    setIndex((i + SAMPLE_ORDER.length) % SAMPLE_ORDER.length);
    setAbo(null); setRhd(null); setAntigens([]); setAntibodies([]); setChecked(false);
  };
  const check = () => {
    setChecked(true);
    if (result.allCorrect && record.grouped.indexOf(group) < 0) update({ ...record, grouped: record.grouped.concat(group) });
    window.setTimeout(() => feedbackRef.current?.focus(), 0);
  };
  const g = parseGroup(group);

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <section className={PANEL} aria-label="Grouping reactions">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1">
            <label htmlFor={selectId} className="block text-xs text-slate-400">Sample</label>
            <select
              id={selectId} value={index} onChange={(e) => go(Number(e.target.value))}
              className={`mt-0.5 w-full rounded-md border border-slate-600 bg-slate-900 px-2 py-1.5 text-sm text-slate-100 touch:min-h-[44px] ${FOCUS}`}
            >
              {SAMPLE_ORDER.map((s, i) => <option key={s} value={i}>Sample {i + 1} of {SAMPLE_ORDER.length}{record.grouped.indexOf(s) >= 0 ? ' (named correctly)' : ''}</option>)}
            </select>
          </div>
          <Button variant="outline" onClick={() => go(index - 1)}>Previous</Button>
          <Button variant="outline" onClick={() => go(index + 1)}>Next</Button>
        </div>
        <div className="mt-3"><Wells reactions={reactions} sample={`Sample ${index + 1}`} /></div>
        <ul className="mt-2 space-y-0.5 text-xs text-slate-400">
          <li>Forward group: the patient’s red cells are mixed with a reagent antibody. Clumping means the cells carry that antigen.</li>
          <li>Reverse group: the patient’s plasma is mixed with reagent red cells. Clumping means the plasma contains the antibody to those cells.</li>
          <li>By convention the anti-A reagent is dyed blue and the anti-B reagent yellow; anti-D is colorless. The dye only tells the bottles apart: the result is read from the clumping, never from the color.</li>
          <li>Invented sample. Real tests include controls and may use tubes, gel cards or analyzers rather than wells.</li>
        </ul>
      </section>

      <section className={PANEL} aria-label="Your reading">
        <h2 className={HEADING}>Your reading</h2>
        <div className="mt-2 text-sm text-slate-200" id={`${selectId}-abo`}>ABO group</div>
        <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby={`${selectId}-abo`}>
          {ABO_GROUPS.map((a) => <Button key={a} variant="outline" active={abo === a} aria-pressed={abo === a} disabled={checked} onClick={() => setAbo(a)} className="min-w-[3rem]">{a}</Button>)}
        </div>
        <div className="mt-3 text-sm text-slate-200" id={`${selectId}-rhd`}>RhD type</div>
        <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby={`${selectId}-rhd`}>
          {RHD_TYPES.map((r) => <Button key={r} variant="outline" active={rhd === r} aria-pressed={rhd === r} disabled={checked} onClick={() => setRhd(r)}>{RHD_LABEL[r]}</Button>)}
        </div>
        <fieldset className="mt-3">
          <legend className="text-sm text-slate-200">Antigens on the red cells (tick all present)</legend>
          <div className="mt-1 grid grid-cols-3 gap-1.5">
            {ANTIGENS.map((a) => (
              <label key={a} className={CHECK_ROW}>
                <input type="checkbox" className="h-4 w-4 accent-sky-500" disabled={checked} checked={antigens.indexOf(a) >= 0} onChange={() => setAntigens((x) => toggle(x, a))} />
                {a}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-3">
          <legend className="text-sm text-slate-200">ABO antibodies in the plasma (tick all present; leave both empty for none)</legend>
          <div className="mt-1 grid grid-cols-2 gap-1.5">
            {ABO_ANTIBODIES.map((a) => (
              <label key={a} className={CHECK_ROW}>
                <input type="checkbox" className="h-4 w-4 accent-sky-500" disabled={checked} checked={antibodies.indexOf(a) >= 0} onChange={() => setAntibodies((x) => toggle(x, a))} />
                {a}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-3 flex flex-wrap gap-2">
          {!checked && <Button active disabled={abo === null || rhd === null} onClick={check}>Check my reading</Button>}
          {checked && <Button variant="outline" onClick={() => go(index)}>Try this sample again</Button>}
          {checked && <Button active onClick={() => go(index + 1)}>Next sample</Button>}
        </div>
        {!checked && (abo === null || rhd === null) && <p className="mt-1 text-xs text-slate-400">Choose an ABO group and an RhD type to check.</p>}
        <div ref={feedbackRef} tabIndex={-1} aria-live="polite" className={`outline-none ${FOCUS}`}>
          {checked && (
            <div className="mt-3 space-y-2 rounded-lg border border-slate-600 bg-slate-950/60 p-3 text-sm">
              <p className="font-semibold text-white">{result.allCorrect ? 'All four parts correct.' : 'Not all correct yet.'} This sample is {groupLabel(group)}.</p>
              <GroupPicture group={group} />
              <ul className="space-y-0.5 text-slate-300">
                <li>{mark(result.aboCorrect)} ABO group: {g.abo}</li>
                <li>{mark(result.rhdCorrect)} RhD type: {RHD_LABEL[g.rhd]}</li>
                <li>{mark(result.antigensCorrect)} Antigens on the red cells: {antigensOf(group).join(', ') || 'none of A, B or D'}</li>
                <li>{mark(result.antibodiesCorrect)} ABO antibodies in the plasma: {antibodiesOf(g.abo).join(', ') || 'neither'}</li>
              </ul>
              <ul className="list-disc space-y-1 pl-5 leading-relaxed text-slate-300">
                {explainGrouping(group).map((line) => <li key={line}>{line}</li>)}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/* ───────────────────────────── 2. compatibility ───────────────────────────── */

type Cell = { symbol: string; words: string; tone: string };
function matrixCell(product: Product, donor: string, row: string): Cell {
  if (product === 'red-cells') {
    const s = redCellStatus(donor as GroupId, row as GroupId);
    return s === 'compatible' ? { symbol: '✓', words: 'compatible', tone: 'text-emerald-300' }
      : s === 'rhd-mismatch' ? { symbol: 'Rh', words: 'ABO compatible, but RhD positive cells are avoided', tone: 'text-amber-300' }
        : { symbol: '✗', words: 'ABO incompatible', tone: 'text-rose-300' };
  }
  if (product === 'plasma') {
    return plasmaCompatible(donor as Abo, row as Abo) ? { symbol: '✓', words: 'compatible', tone: 'text-emerald-300' } : { symbol: '✗', words: 'incompatible', tone: 'text-rose-300' };
  }
  const t = plateletTier(donor as Abo, row as Abo);
  return t === 'identical' ? { symbol: '1', words: 'first choice, same group', tone: 'text-emerald-300' }
    : t === 'plasma-compatible' ? { symbol: '2', words: 'second choice, plasma compatible', tone: 'text-sky-300' }
      : { symbol: '3', words: 'plasma-incompatible, local policy', tone: 'text-amber-300' };
}
const LEGEND: Record<Product, string> = {
  'red-cells': '✓ compatible · Rh = ABO compatible, but RhD positive cells are avoided in an RhD negative recipient · ✗ ABO incompatible · ? not worked out yet',
  plasma: '✓ compatible · ✗ incompatible · ? not worked out yet. RhD is ignored for plasma.',
  platelets: '1 = same group, first choice · 2 = plasma compatible, second choice · 3 = plasma-incompatible, used only under local policy · ? not worked out yet',
};

function Matrix({ product, answered, current, showAll }: { product: Product; answered: GroupId[]; current: GroupId; showAll: boolean }) {
  const cols = donorChoices(product);
  const rows = cols;
  const short = (x: string) => (product === 'red-cells' ? groupShort(x as GroupId).replace(' pos', '+').replace(' neg', '−') : x);
  const long = (x: string) => (product === 'red-cells' ? groupLabel(x as GroupId) : `group ${x}`);
  const currentRow = product === 'red-cells' ? current : parseGroup(current).abo;
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-center text-xs tabular-nums">
          <caption className="mb-1 text-left text-xs text-slate-400">{PRODUCT_BY_ID[product].label}: recipient in each row, donor in each column. A row fills in when you answer its recipient correctly.</caption>
          <thead>
            <tr>
              <th scope="col" className="border border-slate-700 bg-slate-900 px-1 py-1 text-left font-normal text-slate-400">Recipient ↓ / Donor →</th>
              {cols.map((c) => <th key={c} scope="col" className="border border-slate-700 bg-slate-900 px-1 py-1 font-semibold text-slate-200"><span aria-hidden>{short(c)}</span><span className="sr-only">{long(c)}</span></th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const open = showAll || rowRevealed(product, r, answered);
              return (
                <tr key={r} className={r === currentRow ? 'bg-sky-500/10' : ''}>
                  <th scope="row" className="border border-slate-700 bg-slate-900 px-1 py-1 text-left font-semibold text-slate-200">
                    <span aria-hidden>{short(r)}</span><span className="sr-only">{long(r)}</span>{r === currentRow && <span className="sr-only"> (the recipient you are working on)</span>}
                  </th>
                  {cols.map((c) => {
                    const cell = matrixCell(product, c, r);
                    return (
                      <td key={c} className={`border border-slate-700 px-1 py-1 font-semibold ${open ? cell.tone : 'text-slate-500'}`}>
                        <span aria-hidden>{open ? cell.symbol : '?'}</span><span className="sr-only">{open ? cell.words : 'not worked out yet'}</span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-[11px] leading-snug text-slate-400">{LEGEND[product]}</p>
    </div>
  );
}

function Compatibility({ record, update }: { record: PracticeRecord; update: (r: PracticeRecord) => void }) {
  const graph = useGraph();
  const [product, setProduct] = useState<Product>('red-cells');
  const [recipientIndex, setRecipientIndex] = useState(0);
  const [chosen, setChosen] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const selectId = useId();
  const feedbackRef = useRef<HTMLDivElement>(null);

  const info = PRODUCT_BY_ID[product];
  const recipient = RECIPIENTS[recipientIndex];
  const choices = donorChoices(product);
  const expected = expectedDonors(product, recipient.group);
  const result = markSelection(expected, chosen);
  const answered = record.matrix[product];
  const emergency = emergencyRedCells(recipient.couldBecomePregnant);
  const reset = () => { setChosen([]); setChecked(false); };
  const check = () => {
    setChecked(true);
    if (result.correct && answered.indexOf(recipient.group) < 0) update({ ...record, matrix: { ...record.matrix, [product]: answered.concat(recipient.group) } });
    window.setTimeout(() => feedbackRef.current?.focus(), 0);
  };
  const name = (c: string) => (product === 'red-cells' ? groupLabel(c as GroupId) : `Group ${c}`);

  return (
    <div className="space-y-3">
      <section className={PANEL} aria-label="Choose a product and a recipient">
        <div className="text-sm text-slate-200" id={`${selectId}-product`}>Product</div>
        <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby={`${selectId}-product`}>
          {PRODUCTS.map((p) => <Button key={p.id} variant="outline" active={product === p.id} aria-pressed={product === p.id} onClick={() => { setProduct(p.id); reset(); }}>{p.label}</Button>)}
        </div>
        <label htmlFor={selectId} className="mt-3 block text-xs text-slate-400">Synthetic recipient</label>
        <select
          id={selectId} value={recipientIndex} onChange={(e) => { setRecipientIndex(Number(e.target.value)); reset(); }}
          className={`mt-0.5 w-full rounded-md border border-slate-600 bg-slate-900 px-2 py-1.5 text-sm text-slate-100 touch:min-h-[44px] ${FOCUS}`}
        >
          {RECIPIENTS.map((r, i) => <option key={r.id} value={i}>{r.label}: {groupLabel(r.group)}{answered.indexOf(r.group) >= 0 ? ' (answered correctly)' : ''}</option>)}
        </select>
        <p className="mt-2 text-sm leading-relaxed text-slate-200">{recipient.context} <span className="font-semibold text-white">Blood group: {groupLabel(recipient.group)}.</span></p>
        <p className="mt-1 text-xs text-slate-400">Invented patient. The rule for this product: {info.rule} <NodeLink id={info.linkId} graph={graph}>About this product</NodeLink></p>
      </section>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <section className={PANEL} aria-label="Your answer">
          <fieldset>
            <legend className="text-sm text-slate-200">{info.ask}</legend>
            <div className={`mt-2 grid gap-1.5 ${product === 'red-cells' ? 'grid-cols-1 min-[420px]:grid-cols-2' : 'grid-cols-2'}`}>
              {choices.map((c) => {
                const should = expected.indexOf(c) >= 0;
                const ticked = chosen.indexOf(c) >= 0;
                return (
                  <label key={c} className={`${CHECK_ROW} ${checked ? (should ? '!border-emerald-400/70' : ticked ? '!border-rose-400/70' : '') : ''}`}>
                    <input type="checkbox" className="h-4 w-4 shrink-0 accent-sky-500" disabled={checked} checked={ticked} onChange={() => setChosen((x) => toggle(x, c))} />
                    <span>{name(c)}{checked && <span className="text-slate-400"> {should ? (ticked ? '✓ correct' : '· missed') : ticked ? '✗ not this one' : ''}</span>}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="mt-3 flex flex-wrap gap-2">
            {!checked && <Button active onClick={check}>Check my answer</Button>}
            {checked && <Button variant="outline" onClick={reset}>Try again</Button>}
            {checked && <Button active onClick={() => { setRecipientIndex((recipientIndex + 1) % RECIPIENTS.length); reset(); }}>Next recipient</Button>}
          </div>
          <div ref={feedbackRef} tabIndex={-1} aria-live="polite" className={`outline-none ${FOCUS}`}>
            {checked && (
              <div className="mt-3 space-y-2 rounded-lg border border-slate-600 bg-slate-950/60 p-3 text-sm">
                <p className="font-semibold text-white">
                  {result.correct ? 'Correct: the row for this recipient is now filled in.' : `Not quite: ${result.missed.length} missed, ${result.wrong.length} ticked that should not be.`}
                </p>
                <ul className="list-disc space-y-1 pl-5 leading-relaxed text-slate-300">
                  {choices.map((c) => <li key={c}>{explainChoice(product, c, recipient.group)}</li>)}
                </ul>
                {product === 'red-cells' && (
                  <p className="leading-relaxed text-slate-300"><span className="text-slate-100">If the group had not been known in an emergency: </span>{emergency.note}</p>
                )}
              </div>
            )}
          </div>
        </section>

        <section className={PANEL} aria-label="Compatibility table">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={HEADING}>Compatibility table</h2>
            <Button variant="outline" aria-pressed={showAll} active={showAll} onClick={() => setShowAll((v) => !v)}>{showAll ? 'Hide unanswered rows' : 'Show the whole table'}</Button>
          </div>
          <div className="mt-2"><Matrix product={product} answered={answered} current={recipient.group} showAll={showAll} /></div>
          <div className="mt-3 text-sm"><LinkedBullets items={info.notes} graph={graph} /></div>
        </section>
      </div>
    </div>
  );
}

/* ───────────────────────────── 3. scenarios ───────────────────────────── */

function Scenarios({ record, update }: { record: PracticeRecord; update: (r: PracticeRecord) => void }) {
  const graph = useGraph();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const s = SCENARIOS[index];
  const chosen = answers[s.id];
  const answered = chosen !== undefined;
  const best = s.options.filter((o) => o.correct)[0];
  const pick = (i: number) => {
    if (answered) return;
    setAnswers((a) => ({ ...a, [s.id]: i }));
    // the record keeps the FIRST answer to each scenario
    if (record.scenarios[s.id] === undefined) update({ ...record, scenarios: { ...record.scenarios, [s.id]: s.options[i].correct } });
  };
  return (
    <section className={PANEL} aria-label="Scenarios">
      <h2 className="text-base font-semibold text-white">Scenario {index + 1} of {SCENARIOS.length}: {s.title}</h2>
      <p className="mt-2 leading-relaxed text-slate-200">{s.stem}</p>
      <p className="mt-2 text-sm font-medium text-slate-100" id={`scenario-q-${s.id}`}>{s.question}</p>
      <div className="mt-2 grid gap-2 md:grid-cols-2" role="group" aria-labelledby={`scenario-q-${s.id}`}>
        {s.options.map((o, i) => {
          const picked = chosen === i;
          const reveal = answered && o.correct;
          return (
            <Button
              key={o.label} variant="outline" aria-pressed={picked} disabled={answered && !picked && !reveal}
              onClick={() => pick(i)}
              className={`!h-auto !whitespace-normal !justify-start py-2 text-left ${reveal ? '!border-emerald-400 !text-emerald-200' : picked ? '!border-rose-400 !text-rose-200' : ''}`}
            >
              {answered && (reveal ? '✓ ' : picked ? '✗ ' : '')}{o.label}
            </Button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <div className="mt-3 space-y-2 rounded-lg border border-slate-600 bg-slate-950/60 p-3 text-sm">
            <p className="font-semibold text-white">{s.options[chosen].correct ? 'Correct.' : 'Not the best answer.'}</p>
            <p className="leading-relaxed text-slate-300"><LinkedText text={s.options[chosen].feedback} graph={graph} /></p>
            {!s.options[chosen].correct && (
              <p className="leading-relaxed text-slate-300"><span className="text-slate-100">Better: {best.label}. </span><LinkedText text={best.feedback} graph={graph} /></p>
            )}
            <p className="leading-relaxed text-slate-300"><span className="text-slate-100">Take away: </span><LinkedText text={s.takeaway} graph={graph} /></p>
            <p className="text-[11px] text-slate-400">General principles only. Emergency release, electronic issue and two-sample rules differ between services.</p>
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</Button>
        <Button variant="outline" disabled={index === SCENARIOS.length - 1} onClick={() => setIndex(index + 1)}>Next scenario</Button>
        {Object.keys(answers).length > 0 && <Button variant="outline" onClick={() => { setAnswers({}); setIndex(0); }}>Start again</Button>}
      </div>
    </section>
  );
}

/* ───────────────────────────── 4. bedside check ───────────────────────────── */

function Bedside({ record, update }: { record: PracticeRecord; update: (r: PracticeRecord) => void }) {
  const [order, setOrder] = useState<string[]>(BEDSIDE_START_ORDER);
  const [checked, setChecked] = useState(false);
  const [announce, setAnnounce] = useState('');
  const uid = useId();
  const focusNext = useRef<string | null>(null);
  const result = markOrder(order);

  // after a move, keep keyboard focus on the same step's button (or its partner when that one is now disabled)
  useEffect(() => {
    const want = focusNext.current;
    if (!want) return;
    focusNext.current = null;
    const [id, dir] = want.split('|');
    const first = document.getElementById(`${uid}-${id}-${dir}`) as HTMLButtonElement | null;
    const other = document.getElementById(`${uid}-${id}-${dir === 'up' ? 'down' : 'up'}`) as HTMLButtonElement | null;
    if (first && !first.disabled) first.focus();
    else if (other) other.focus();
  }, [order, uid]);

  const move = (i: number, direction: -1 | 1) => {
    const id = order[i];
    focusNext.current = `${id}|${direction === -1 ? 'up' : 'down'}`;
    setOrder(moveStep(order, i, direction));
    setChecked(false);
    setAnnounce(`Moved to position ${i + direction + 1} of ${order.length}.`);
  };
  const check = () => {
    setChecked(true);
    setAnnounce(result.allCorrect ? 'All steps are in order.' : `${result.correctCount} of ${order.length} steps are in the right place.`);
    if (result.allCorrect && !record.bedsideDone) update({ ...record, bedsideDone: true });
  };
  const done = checked && result.allCorrect;

  return (
    <section className={PANEL} aria-label="Bedside identity check">
      <h2 className={HEADING}>Put the bedside check in order</h2>
      <p className="mt-1 text-sm text-slate-300">The unit has arrived on the ward. Use the Up and Down buttons to arrange the steps from first to last, then check.</p>
      <ol className="mt-3 space-y-1.5">
        {order.map((id, i) => {
          const step = BEDSIDE_BY_ID[id];
          const ok = checked && result.inPlace[i];
          return (
            <li key={id} className={`flex items-start gap-2 rounded-md border bg-slate-900/60 p-2 ${checked ? (ok ? 'border-emerald-400/70' : 'border-rose-400/70') : 'border-slate-600'}`}>
              <span className="mt-0.5 w-5 shrink-0 text-sm font-semibold tabular-nums text-slate-400">{i + 1}.</span>
              <div className="min-w-0 flex-1 text-sm text-slate-200">
                {step.title}
                {checked && <span className={`block text-xs ${ok ? 'text-emerald-300' : 'text-rose-300'}`}>{ok ? '✓ in the right place' : '✗ not in the right place'}</span>}
                {done && <span className="mt-0.5 block text-xs text-slate-400">{step.why}</span>}
              </div>
              <div className="flex shrink-0 flex-col gap-1">
                <Button id={`${uid}-${id}-up`} variant="outline" disabled={i === 0 || done} aria-label={`Move step ${i + 1} up: ${step.title}`} onClick={() => move(i, -1)}>Up</Button>
                <Button id={`${uid}-${id}-down`} variant="outline" disabled={i === order.length - 1 || done} aria-label={`Move step ${i + 1} down: ${step.title}`} onClick={() => move(i, 1)}>Down</Button>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="sr-only" aria-live="polite">{announce}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {!done && <Button active onClick={check}>Check the order</Button>}
        <Button variant="outline" onClick={() => { setOrder(BEDSIDE_START_ORDER); setChecked(false); setAnnounce('Steps reset.'); }}>Start again</Button>
      </div>
      {checked && (
        <p className="mt-2 text-sm text-slate-200">
          {result.allCorrect ? 'All steps are in order.' : `${result.correctCount} of ${order.length} steps are in the right place. Move the ones marked ✗ and check again.`}
        </p>
      )}
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-300">
        {BEDSIDE_RULES.map((r) => <li key={r}>{r}</li>)}
      </ul>
    </section>
  );
}

/* ───────────────────────────── the tool ───────────────────────────── */

type Mode = 'grouping' | 'compatibility' | 'scenarios' | 'bedside';
const MODES: { id: Mode; label: string }[] = [
  { id: 'grouping', label: '1. Read the group' },
  { id: 'compatibility', label: '2. Compatibility' },
  { id: 'scenarios', label: '3. Scenarios' },
  { id: 'bedside', label: '4. Bedside check' },
];

export default function BloodTypingTrainer() {
  const graph = useGraph();
  const [mode, setMode] = useState<Mode>('grouping');
  const [record, setRecord] = useState<PracticeRecord>(emptyRecord);
  useEffect(() => { setRecord(loadRecord()); }, []);
  const update = (r: PracticeRecord) => { setRecord(r); saveRecord(r); };

  const rows = PRODUCTS.reduce((n, p) => n + donorChoices(p.id).filter((row) => rowRevealed(p.id, row, record.matrix[p.id])).length, 0);
  const totalRows = ALL_GROUPS.length + ABO_GROUPS.length * 2;
  const scenarioIds = Object.keys(record.scenarios);
  const anyRecord = record.grouped.length > 0 || rows > 0 || scenarioIds.length > 0 || record.bedsideDone;
  const sources = SOURCE_IDS.map((s) => SOURCE_BY_ID[s]).filter(Boolean).map((s) => `${s.title} (${s.year})`).join(' · ');

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-5xl p-3 sm:p-4">
        <p className="max-w-3xl text-sm text-slate-300"><LinkedText text={INTRO} graph={graph} /></p>
        <p role="note" className="mt-2 rounded-md border-2 border-amber-400 bg-amber-500/10 p-2.5 text-sm font-semibold leading-snug text-amber-100">
          {TEACHING_BANNER} {NEVER_USE_NOTICE}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Part of the trainer">
          {MODES.map((m) => <Button key={m.id} variant="outline" active={mode === m.id} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.label}</Button>)}
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Practice record on this device: {record.grouped.length} of {SAMPLE_ORDER.length} samples named, {rows} of {totalRows} table rows filled,{' '}
          {scenarioIds.filter((k) => record.scenarios[k]).length} of {SCENARIOS.length} scenarios right first time, bedside check {record.bedsideDone ? 'ordered' : 'not yet ordered'}.{' '}
          {anyRecord && <button type="button" onClick={() => update(emptyRecord())} className={`rounded-sm text-sky-300 underline underline-offset-2 touch:min-h-[44px] ${FOCUS}`}>Clear record</button>}
        </p>

        <div className="mt-3">
          {mode === 'grouping' && <Grouping record={record} update={update} />}
          {mode === 'compatibility' && <Compatibility record={record} update={update} />}
          {mode === 'scenarios' && <Scenarios record={record} update={update} />}
          {mode === 'bedside' && <Bedside record={record} update={update} />}
        </div>

        <section className={`mt-3 ${PANEL}`} aria-label="What this model leaves out">
          <h2 className={HEADING}>What this model leaves out</h2>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-300">
            <li>Only ABO and RhD. Real compatibility also depends on other red cell antigens (such as Kell), found by the antibody screen.</li>
            <li>Every sample here is clear-cut. Weak or partial D, ABO subgroups, newborns (who have not yet made ABO antibodies), recent transfusion and transplants can all blur a real result.</li>
            <li>Special requirements (irradiated, washed, antigen-negative units), product volumes, rates and thresholds are not covered.</li>
            <li>Rules for platelets, emergency group O and electronic issue vary between services; local policy decides.</li>
          </ul>
          <div className="mt-3"><NodeChips ids={RELATED_IDS} graph={graph} label="Related pages" /></div>
          {sources && <p className="mt-2 text-[11px] text-slate-400">Source for ABO and RhD antigens and antibodies: {sources}. Transfusion policy points are general teaching statements, not taken from a guideline.</p>}
        </section>
      </div>
    </div>
  );
}

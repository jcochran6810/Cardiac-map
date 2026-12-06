'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { LabDomain, LabPanelDefinition, LabTestDefinition } from '@/platform/labs/types';
import { convert, formatInterval, formatValue, type UnitSystem } from '@/platform/labs/units';
import { usePlatformLibrary, usePlatformLibraryStore, type PlatformLibrary } from '@/platform/library';
import { RELATION_LABEL, sectionsOf, type KnowledgeGraph } from '@/platform/knowledge/registry';
import type { KnowledgeEdge } from '@/platform/knowledge/types';
import { LinkedBullets, LinkedText, NodeChips, NodeLink } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';

/** Human names of the laboratory disciplines (shared with the Lab Explorer's filter) */
export const DOMAIN_LABEL: Record<LabDomain, string> = {
  hematology: 'Hematology',
  coagulation: 'Coagulation',
  chemistry: 'Chemistry & electrolytes',
  'blood-gas': 'Blood gases',
  'renal-urinary': 'Kidney & urine',
  'liver-gi': 'Liver, pancreas & gut',
  cardiac: 'Cardiac markers',
  'endocrine-metabolic': 'Endocrine & metabolic',
  'inflammation-infection': 'Inflammation & infection',
  'iron-nutrition-hemolysis': 'Iron, vitamins & hemolysis',
  transfusion: 'Transfusion',
  'toxicology-tdm': 'Toxicology & drug levels',
  'oncology-immunology': 'Oncology & immunology',
  'other-specimens': 'Body fluids & other specimens',
};

const RESULT_TYPE_LABEL: Record<LabTestDefinition['resultType'], string> = {
  quantitative: 'Quantitative (a number)',
  qualitative: 'Qualitative (positive / negative or a description)',
  'semi-quantitative': 'Semi-quantitative (graded)',
  morphology: 'Morphology (what the cells look like)',
  culture: 'Culture (what grows)',
};

const LIMIT_BADGE: Record<NonNullable<LabTestDefinition['limits']>[number]['kind'], string> = {
  'critical value': 'border-red-400/60 bg-red-500/10 text-red-200',
  'diagnostic threshold': 'border-amber-400/60 bg-amber-500/10 text-amber-200',
  'treatment target': 'border-emerald-400/60 bg-emerald-500/10 text-emerald-200',
  'decision limit': 'border-sky-400/60 bg-sky-500/10 text-sky-200',
};

const REVIEW_NOTICE: Record<string, string> = {
  draft: 'Draft — not yet reviewed by a laboratory professional.',
  'technical-review': 'In technical review — not yet reviewed by a laboratory professional.',
  'clinical-review': 'In clinical review — not yet approved by a laboratory professional.',
  retired: 'Retired — kept for reference only and no longer maintained.',
};

const H2 = 'text-base font-semibold text-white scroll-mt-4';
const SECTION = 'mt-6';
const BADGE = 'inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium';
const TH = 'px-2 py-1.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap';
const TD = 'px-2 py-1.5 align-top text-slate-300';

function ReviewNotice({ review }: { review: string }) {
  const text = REVIEW_NOTICE[review];
  if (!text) return null;
  return (
    <p role="note" className="mt-3 rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-100">
      {text} For learning with synthetic patients only; not for patient care.
    </p>
  );
}

/** Short citations: who, title, where — linked when the record has an address */
function SourceList({ ids }: { ids: string[] }) {
  const seen: Record<string, true> = {};
  const unique = ids.filter((id) => (seen[id] ? false : (seen[id] = true)));
  if (!unique.length) return null;
  return (
    <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-slate-400">
      {unique.map((id) => {
        const s = SOURCE_BY_ID[id];
        if (!s) return <li key={id}>Source record not found ({id})</li>;
        const href = s.url ?? (s.doi ? `https://doi.org/${s.doi}` : s.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${s.pmid}/` : undefined);
        const where = s.where.indexOf(String(s.year)) >= 0 ? s.where : `${s.where}, ${s.year}`;
        return (
          <li key={id}>
            {s.by}.{' '}
            {href
              ? <a href={href} target="_blank" rel="noopener noreferrer" className="rounded-sm text-sky-300 underline decoration-sky-300/40 underline-offset-2 hover:decoration-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400">{s.title}</a>
              : <span className="text-slate-300">{s.title}</span>}
            . {where}.
          </li>
        );
      })}
    </ol>
  );
}

/** "Tietz 2022"-style inline tag for a table cell or a limit */
function ShortSources({ ids }: { ids: string[] }) {
  const parts = ids.map((id) => SOURCE_BY_ID[id]).filter(Boolean).map((s) => `${s.by.split(/[,(;]/)[0].trim()} ${s.year}`);
  if (!parts.length) return null;
  return <span className="text-[11px] text-slate-500"> ({parts.join('; ')})</span>;
}

function UnitConverter({ test }: { test: LabTestDefinition }) {
  const c = test.conversion;
  const [raw, setRaw] = useState('');
  const [from, setFrom] = useState<UnitSystem>('conventional');
  useEffect(() => { setRaw(''); setFrom('conventional'); }, [test.id]);
  const inputId = `convert-${test.id.replace(/[^a-z0-9]/g, '-')}`;

  if (!c) {
    return (
      <p className="mt-2 text-sm leading-relaxed text-slate-300">
        {test.noConversionReason
          ?? (test.units.length
            ? `No conversion is offered: this test reports more than one kind of result (${test.units.map((u) => u.unit).join(', ')}), and no single factor applies to all of them.`
            : 'No conversion is offered: the result is not reported as a number with a unit.')}
      </p>
    );
  }

  const text = raw.trim().replace(',', '.');
  const value = text === '' ? NaN : Number(text);
  const valid = text !== '' && isFinite(value);
  const to: UnitSystem = from === 'conventional' ? 'SI' : 'conventional';
  const result = valid ? convert(test, value, to) : null;
  const fromUnit = from === 'conventional' ? c.conventional : c.si;
  const toUnit = from === 'conventional' ? c.si : c.conventional;
  const toggle = (active: boolean) => `min-h-[40px] touch:min-h-[44px] px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${active ? 'bg-sky-500/20 text-sky-100' : 'bg-slate-800/60 text-slate-300 hover:text-white'}`;

  return (
    <div className="mt-2 rounded-lg border border-slate-600 bg-slate-900/40 p-3">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={inputId} className="block text-[11px] uppercase tracking-wider text-slate-400">Value</label>
          <input
            id={inputId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            aria-invalid={text !== '' && !valid}
            placeholder="e.g. 4.2"
            className="mt-1 h-10 touch:h-11 w-32 rounded-lg border border-slate-600 bg-cardiac-dark px-3 text-sm text-white placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
          />
        </div>
        <div role="group" aria-label="Unit of the value you typed" className="inline-flex overflow-hidden rounded-lg border border-slate-600">
          <button type="button" aria-pressed={from === 'conventional'} onClick={() => setFrom('conventional')} className={toggle(from === 'conventional')}>{c.conventional}</button>
          <button type="button" aria-pressed={from === 'SI'} onClick={() => setFrom('SI')} className={`border-l border-slate-600 ${toggle(from === 'SI')}`}>{c.si}</button>
        </div>
      </div>
      <p className="mt-3 text-sm text-slate-200" aria-live="polite">
        {result
          ? <><span className="text-slate-400">{formatValue(value, fromUnit, 6)} =</span> <span className="font-semibold text-white">{formatValue(result.value, result.unit)}</span></>
          : text !== '' && !valid
            ? <span className="text-amber-200">Type a number, for example 4.2.</span>
            : <span className="text-slate-400">Type a value in {fromUnit} to see it in {toUnit}.</span>}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-slate-400">
        {c.conventional} × {c.factor} = {c.si}. {c.basis}
      </p>
    </div>
  );
}

function groupIncoming(edges: KnowledgeEdge[], graph: KnowledgeGraph, skip: Record<string, true>): { label: string; ids: string[] }[] {
  const order: string[] = [];
  const by: Record<string, string[]> = {};
  edges.forEach((e) => {
    if (skip[e.from] || !graph.nodes[e.from]) return;
    const label = RELATION_LABEL[e.relation].in;
    if (!by[label]) { by[label] = []; order.push(label); }
    if (by[label].indexOf(e.from) < 0) by[label].push(e.from);
  });
  return order.map((label) => ({ label, ids: by[label] }));
}

function Backlinks({ id, graph, hide = [] }: { id: string; graph: KnowledgeGraph; hide?: string[] }) {
  const skip: Record<string, true> = {};
  hide.forEach((h) => { skip[h] = true; });
  const mentioned: string[] = [];
  (graph.mentionedIn[id] ?? []).forEach((m) => { if (!skip[m.from] && mentioned.indexOf(m.from) < 0) mentioned.push(m.from); });
  const groups = groupIncoming(graph.incoming[id] ?? [], graph, skip);
  const anyMentioned = mentioned.some((m) => graph.nodes[m]);
  if (!anyMentioned && !groups.length) return null;
  return (
    <section className={SECTION} aria-labelledby={`${id}-backlinks`}>
      <h2 id={`${id}-backlinks`} className={H2}>Where it comes up</h2>
      <NodeChips ids={mentioned} graph={graph} label="Mentioned in" />
      {groups.map((g) => <NodeChips key={g.label} ids={g.ids} graph={graph} label={g.label} />)}
    </section>
  );
}

function TestPage({ test, lib, graph }: { test: LabTestDefinition; lib: PlatformLibrary; graph: KnowledgeGraph }) {
  // decision limits get their own block (kind badge + source), so the plain-text copy of them is not repeated
  const sections = useMemo(() => sectionsOf(lib, test.id).filter((s) => s.id !== 'limits'), [lib, test.id]);
  const panels = useMemo(() => {
    const out: LabPanelDefinition[] = [];
    Object.keys(lib.panels).forEach((k) => { if (lib.panels[k].tests.indexOf(test.id) >= 0) out.push(lib.panels[k]); });
    return out;
  }, [lib, test.id]);
  const limits = test.limits ?? [];

  return (
    <>
      <header>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${BADGE} border-sky-400/50 bg-sky-500/10 text-sky-200`}>{DOMAIN_LABEL[test.domain]}</span>
          <span className={`${BADGE} border-slate-600 bg-slate-800/60 text-slate-300`}>Lab test</span>
        </div>
        <h1 className="mt-2 text-xl font-semibold leading-tight text-white sm:text-2xl">{test.name}</h1>
        {test.aliases.length > 0 && <p className="mt-1 text-sm text-slate-400"><span className="sr-only">Also called: </span>{test.aliases.join(' · ')}</p>}
        <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-slate-400">Result type</dt>
            <dd className="text-slate-200">{RESULT_TYPE_LABEL[test.resultType]}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-slate-400">{test.specimens.length === 1 ? 'Specimen' : 'Specimens'}</dt>
            <dd className="text-slate-200">{test.specimens.join(', ') || 'Not specified'}</dd>
          </div>
          {test.units.length > 0 && (
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-slate-400">Reported in</dt>
              <dd className="text-slate-200">{test.units.map((u) => `${u.unit} (${u.system === 'SI' ? 'SI' : 'conventional'})`).join(', ')}</dd>
            </div>
          )}
        </dl>
        <ReviewNotice review={test.review} />
        <p className="mt-4 text-[15px] leading-relaxed text-slate-200">{test.summary}</p>
      </header>

      <section className={SECTION} aria-labelledby="intervals">
        <h2 id="intervals" className={H2}>Illustrative reference intervals</h2>
        <p role="note" className="mt-2 rounded-lg border border-slate-600 bg-slate-800/50 px-3 py-2 text-xs leading-relaxed text-slate-300">
          <strong className="font-semibold text-white">Each laboratory sets its own intervals</strong> for its method, analyzer and population: always read a result
          against the interval printed on that report. A reference interval describes most healthy people; it is{' '}
          <strong className="font-semibold text-white">not a diagnostic threshold</strong>, a treatment target or a critical value.
        </p>
        {test.intervals.length === 0
          ? <p className="mt-2 text-sm text-slate-300">No numeric reference interval is given for this test{test.resultType === 'quantitative' ? '' : ': the result is not a single number'}.</p>
          : (
            <div className="mt-2 overflow-x-auto rounded-lg border border-slate-700" tabIndex={0} role="region" aria-label={`Illustrative reference intervals for ${test.name}`}>
              <table className="w-full min-w-[30rem] border-collapse text-sm">
                <thead className="bg-slate-800/70">
                  <tr>
                    <th scope="col" className={TH}>Who</th>
                    <th scope="col" className={TH}>Interval</th>
                    <th scope="col" className={TH}>Unit</th>
                    <th scope="col" className={TH}>Conditions</th>
                    <th scope="col" className={TH}>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {test.intervals.map((i, n) => (
                    <tr key={n} className="border-t border-slate-700">
                      <th scope="row" className={`${TD} text-left font-medium text-slate-200`}>{i.context}</th>
                      <td className={`${TD} whitespace-nowrap font-mono text-white`}>{formatInterval(i, false)}</td>
                      <td className={`${TD} whitespace-nowrap`}>{i.unit || '—'}</td>
                      <td className={TD}>{i.conditions ?? '—'}</td>
                      <td className={`${TD} text-xs leading-relaxed`}>{i.note ?? '—'}<ShortSources ids={i.sourceIds} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </section>

      {limits.length > 0 && (
        <section className={SECTION} aria-labelledby="limits">
          <h2 id="limits" className={H2}>Decision limits</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">Numbers that carry a decision are a different thing from the reference interval, and come from guidelines or from each laboratory’s own policy.</p>
          <ul className="mt-2 space-y-2">
            {limits.map((l, n) => (
              <li key={n} className="rounded-lg border border-slate-700 bg-slate-800/40 px-3 py-2">
                <span className={`${BADGE} ${LIMIT_BADGE[l.kind]} capitalize`}>{l.kind}</span>
                <p className="mt-1 text-sm leading-relaxed text-slate-300"><LinkedText text={l.text} graph={graph} self={test.id} /><ShortSources ids={l.sourceIds} /></p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={SECTION} aria-labelledby="units">
        <h2 id="units" className={H2}>Unit converter for learning — not for patient care</h2>
        <UnitConverter test={test} />
      </section>

      {sections.map((s) => (
        <section key={s.id} className={SECTION} aria-labelledby={s.id}>
          <h2 id={s.id} className={H2}>{s.title}</h2>
          <div className="mt-2 text-sm"><LinkedBullets items={s.body} graph={graph} self={test.id} /></div>
        </section>
      ))}

      {test.related.some((r) => graph.nodes[r]) && (
        <section className={SECTION} aria-labelledby={`${test.id}-related`}>
          <h2 id={`${test.id}-related`} className={H2}>Read together with</h2>
          <NodeChips ids={test.related} graph={graph} />
        </section>
      )}

      {panels.length > 0 && (
        <section className={SECTION} aria-labelledby={`${test.id}-panels`}>
          <h2 id={`${test.id}-panels`} className={H2}>Panels that include it</h2>
          <NodeChips ids={panels.map((p) => p.id)} graph={graph} />
        </section>
      )}

      <Backlinks id={test.id} graph={graph} />

      <section className={SECTION} aria-labelledby={`${test.id}-sources`}>
        <h2 id={`${test.id}-sources`} className={H2}>Sources</h2>
        {test.sourceIds.length ? <SourceList ids={test.sourceIds} /> : <p className="mt-2 text-sm text-slate-400">No sources are recorded for this page yet.</p>}
      </section>
    </>
  );
}

function PanelPage({ panel, lib, graph }: { panel: LabPanelDefinition; lib: PlatformLibrary; graph: KnowledgeGraph }) {
  const calculated = panel.calculated ?? [];
  return (
    <>
      <header>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${BADGE} border-sky-400/50 bg-sky-500/10 text-sky-200`}>Panel</span>
          <span className={`${BADGE} border-slate-600 bg-slate-800/60 text-slate-300`}>{panel.tests.length} tests</span>
        </div>
        <h1 className="mt-2 text-xl font-semibold leading-tight text-white sm:text-2xl">{panel.name}</h1>
        {panel.aliases.length > 0 && <p className="mt-1 text-sm text-slate-400"><span className="sr-only">Also called: </span>{panel.aliases.join(' · ')}</p>}
        <ReviewNotice review={panel.review} />
        <p className="mt-4 text-[15px] leading-relaxed text-slate-200">{panel.summary}</p>
      </header>

      <section className={SECTION} aria-labelledby="tests">
        <h2 id="tests" className={H2}>Tests in this panel</h2>
        <p role="note" className="mt-2 rounded-lg border border-slate-600 bg-slate-800/50 px-3 py-2 text-xs leading-relaxed text-slate-300">
          The intervals are <strong className="font-semibold text-white">illustrative adult values for teaching</strong>. Each laboratory sets its own, and which
          tests a panel holds differs a little between laboratories. A reference interval is not a diagnostic threshold.
        </p>
        <div className="mt-2 overflow-x-auto rounded-lg border border-slate-700" tabIndex={0} role="region" aria-label={`Tests in the ${panel.name}`}>
          <table className="w-full min-w-[26rem] border-collapse text-sm">
            <thead className="bg-slate-800/70">
              <tr>
                <th scope="col" className={TH}>Test</th>
                <th scope="col" className={TH}>Units</th>
                <th scope="col" className={TH}>Illustrative adult interval</th>
              </tr>
            </thead>
            <tbody>
              {panel.tests.map((tid) => {
                const t = lib.labs[tid];
                if (!t) {
                  return (
                    <tr key={tid} className="border-t border-slate-700">
                      <th scope="row" className={`${TD} text-left font-medium`}>{tid}</th>
                      <td className={TD} colSpan={2}>This test’s page is not available.</td>
                    </tr>
                  );
                }
                // every interval written for adults (male / female, arterial / venous …): none is chosen for the reader
                const adult = t.intervals.filter((i) => /^adult\b/i.test(i.context));
                return (
                  <tr key={tid} className="border-t border-slate-700">
                    <th scope="row" className={`${TD} text-left font-medium`}><NodeLink id={tid} graph={graph}>{t.name}</NodeLink></th>
                    <td className={`${TD} whitespace-nowrap`}>{t.units.map((u) => u.unit).join(' · ') || '—'}</td>
                    <td className={TD}>
                      {adult.length === 0 ? '—' : (
                        <ul className="space-y-0.5">
                          {adult.map((i, n) => {
                            const who = [i.context.replace(/^adult\b[\s,:—-]*/i, ''), i.conditions].filter(Boolean).join(', ');
                            return (
                              <li key={n}>
                                <span className="whitespace-nowrap font-mono text-white">{formatInterval(i)}</span>
                                {who && <span className="text-xs text-slate-400"> ({who})</span>}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {calculated.length > 0 && (
        <section className={SECTION} aria-labelledby="calculated">
          <h2 id="calculated" className={H2}>Calculated values</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">Worked out from the measured results, so an error in any of them carries through.</p>
          <dl className="mt-2 space-y-2">
            {calculated.map((c) => (
              <div key={c.name} className="rounded-lg border border-slate-700 bg-slate-800/40 px-3 py-2">
                <dt className="text-sm font-semibold text-white">{c.name}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-300"><span className="text-[11px] uppercase tracking-wider text-slate-400">How it is worked out: </span><LinkedText text={c.formula} graph={graph} self={panel.id} /></dd>
                <dd className="mt-1 text-sm leading-relaxed text-slate-300"><span className="text-[11px] uppercase tracking-wider text-amber-300">Caveat: </span><LinkedText text={c.caveat} graph={graph} self={panel.id} /></dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* the member tests are the table above, so they are not repeated as "Includes" */}
      <Backlinks id={panel.id} graph={graph} hide={panel.tests} />

      <section className={SECTION} aria-labelledby={`${panel.id}-sources`}>
        <h2 id={`${panel.id}-sources`} className={H2}>Sources</h2>
        {panel.sourceIds.length ? <SourceList ids={panel.sourceIds} /> : <p className="mt-2 text-sm text-slate-400">No sources are recorded for this page yet.</p>}
      </section>
    </>
  );
}

/**
 * The canonical page of one lab test ('lab.*') or one panel ('panel.*'). It is plain block content: whoever mounts
 * it provides the scrolling container. `anchor` names a section to bring into view (its heading carries that id).
 */
export default function LabTestView({ id, anchor }: { id: string; anchor?: string }) {
  const lib = usePlatformLibrary();
  const error = usePlatformLibraryStore((s) => s.error);
  const graph = useGraph();
  const root = useRef<HTMLElement>(null);
  const ready = !!lib;

  useEffect(() => {
    if (!ready || !anchor || !root.current) return;
    const headings = root.current.querySelectorAll('[id]');
    let target: Element | null = null;
    for (let i = 0; i < headings.length; i++) if (headings[i].id === anchor) { target = headings[i]; break; }
    if (!target) return;
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }, [id, anchor, ready]);

  if (!lib) {
    return (
      <article className="mx-auto w-full max-w-3xl px-4 py-6 text-sm text-slate-300" aria-busy={!error}>
        {error
          ? <p role="alert">The lab catalog could not be loaded ({error}). Check your connection and reload the page.</p>
          : <p role="status">Loading the lab catalog…</p>}
      </article>
    );
  }

  const test = lib.labs[id];
  const panel = lib.panels[id];
  return (
    <article ref={root} className="mx-auto w-full max-w-3xl px-4 py-5 text-slate-300 sm:px-6" aria-label={test ? test.name : panel ? panel.name : 'Lab test not found'}>
      {test
        ? <TestPage test={test} lib={lib} graph={graph} />
        : panel
          ? <PanelPage panel={panel} lib={lib} graph={graph} />
          : (
            <>
              <h1 className="text-xl font-semibold text-white">Lab test not found</h1>
              <p className="mt-2 text-sm leading-relaxed">
                There is no lab test or panel with the id <code className="rounded bg-slate-800 px-1 text-slate-200">{id}</code>. Browse the full catalog in the{' '}
                <NodeLink id="tool.lab-explorer" graph={graph}>Lab Explorer</NodeLink>.
              </p>
            </>
          )}
    </article>
  );
}

'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { LabDomain, LabPanelDefinition, LabTestDefinition } from '@/platform/labs/types';
import { usePlatformLibrary, usePlatformLibraryStore } from '@/platform/library';
import { SYSTEM_IDS, type SystemId } from '@/platform/registry/types';
import { SYSTEM_BY_ID } from '@/platform/registry/systems';
import { hrefOfNode, openNode } from '@/platform/nav';
import { LinkedText } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { IconSearch } from '@/components/ui/icons';
import LabTestView, { DOMAIN_LABEL } from './LabTestView';

/** The order the disciplines are listed in */
const DOMAIN_ORDER: LabDomain[] = [
  'hematology', 'coagulation', 'iron-nutrition-hemolysis', 'transfusion', 'chemistry', 'blood-gas', 'renal-urinary', 'liver-gi',
  'cardiac', 'endocrine-metabolic', 'inflammation-infection', 'toxicology-tdm', 'oncology-immunology', 'other-specimens',
];

/** Two columns (list + page) from this width; below it a row opens the test's own page */
const WIDE_QUERY = '(min-width: 1024px)';

const HOW_TO_READ: { title: string; text: string }[] = [
  {
    title: 'Three different kinds of number',
    text: 'A reference interval describes most healthy people. A decision limit or diagnostic threshold comes from a guideline, and a critical value is the laboratory’s own “phone the team now” limit. Compare the [[lab.potassium#intervals|interval]] and the [[lab.potassium#limits|decision limits]] of potassium.',
  },
  {
    title: 'Check the sample first',
    text: 'Most laboratory errors happen before the analyzer: the wrong tube, hemolysis, a draw above an infusion, a delayed sample. See how [[lab.potassium#preanalytical|collection changes a potassium result]] before believing a surprising one.',
  },
  {
    title: 'Trends beat single values',
    text: 'A result describes the patient when the sample was drawn. The direction and speed of change often say more than one number, as with a [[lab.troponin#trends|rising or falling troponin]] or a [[lab.creatinine#trends|creeping creatinine]].',
  },
  {
    title: 'Units matter',
    text: 'The same result is a different number in conventional and SI units, and some results cannot be converted at all. Always read the unit; try the [[lab.glucose#units|glucose converter]].',
  },
  {
    title: 'Never diagnose from one isolated value',
    text: 'A result means something only with the patient, the history, the medications and the other tests. Every page here has a section on [[lab.d-dimer#context|reading it in context]] and on what the test cannot tell you.',
  },
];

const norm = (s: string) => s.toLowerCase().replace(/[‐-―]/g, '-').replace(/\s+/g, ' ').trim();

function matches(q: string, id: string, name: string, aliases: string[]): boolean {
  if (!q) return true;
  if (norm(name).indexOf(q) >= 0 || id.toLowerCase().indexOf(q) >= 0) return true;
  for (let i = 0; i < aliases.length; i++) if (norm(aliases[i]).indexOf(q) >= 0) return true;
  return false;
}

const plainClick = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);

const CHIP = 'shrink-0 rounded-full border px-3 py-1 touch:min-h-[40px] text-xs font-medium whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';
const chipClass = (active: boolean) => `${CHIP} ${active ? 'border-sky-400 bg-sky-500/20 text-sky-100' : 'border-slate-600 bg-slate-800/60 text-slate-300 hover:border-slate-400 hover:text-white'}`;

function Row({ id, name, summary, meta, selected, onOpen }: {
  id: string; name: string; summary: string; meta: string; selected: boolean; onOpen: (id: string, e: React.MouseEvent) => void;
}) {
  return (
    <li>
      <a
        href={hrefOfNode(id)}
        onClick={(e) => onOpen(id, e)}
        aria-current={selected ? 'true' : undefined}
        className={`block rounded-lg border px-3 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${selected ? 'border-sky-400 bg-sky-500/10' : 'border-slate-700 bg-cardiac-panel hover:border-slate-500'}`}
      >
        <span className="block text-sm font-semibold text-sky-300">{name}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-slate-300 line-clamp-2">{summary}</span>
        <span className="mt-1 block text-[11px] text-slate-400">{meta}</span>
      </a>
    </li>
  );
}

/** The lab catalog: every panel and test, searchable and filterable, with the selected page beside it on wide screens */
export default function LabExplorer() {
  const lib = usePlatformLibrary();
  const error = usePlatformLibraryStore((s) => s.error);
  const graph = useGraph();
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState<LabDomain | null>(null);
  const [system, setSystem] = useState<SystemId | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [wide, setWide] = useState(false);
  const pagePane = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(WIDE_QUERY);
    const update = () => setWide(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  const tests = useMemo<LabTestDefinition[]>(() => (lib ? Object.keys(lib.labs).map((k) => lib.labs[k]) : []), [lib]);
  const panels = useMemo<LabPanelDefinition[]>(() => (lib ? Object.keys(lib.panels).map((k) => lib.panels[k]) : []), [lib]);

  // only the filters that have something behind them
  const domains = useMemo(() => DOMAIN_ORDER.filter((d) => tests.some((t) => t.domain === d)), [tests]);
  const systems = useMemo(
    () => (SYSTEM_IDS as readonly SystemId[]).filter((s) => s !== 'hematology-labs' && tests.some((t) => t.systemIds.indexOf(s) >= 0)),
    [tests],
  );

  const q = norm(query);
  const shownTests = useMemo(
    () => tests.filter((t) => (!domain || t.domain === domain) && (!system || t.systemIds.indexOf(system) >= 0) && matches(q, t.id, t.name, t.aliases)),
    [tests, domain, system, q],
  );
  const shownPanels = useMemo(() => {
    if (!lib) return [];
    return panels.filter((p) => {
      if (!matches(q, p.id, p.name, p.aliases)) return false;
      if (!domain && !system) return true;
      // a panel has no discipline of its own: it passes a filter when one of its tests does
      return p.tests.some((tid) => {
        const t = lib.labs[tid];
        return !!t && (!domain || t.domain === domain) && (!system || t.systemIds.indexOf(system) >= 0);
      });
    });
  }, [lib, panels, domain, system, q]);
  const groups = useMemo(
    () => DOMAIN_ORDER.map((d) => ({ domain: d, tests: shownTests.filter((t) => t.domain === d) })).filter((g) => g.tests.length > 0),
    [shownTests],
  );

  const open = (id: string, e: React.MouseEvent) => {
    if (!plainClick(e)) return; // new tab / window: the browser's own
    e.preventDefault();
    if (window.matchMedia?.(WIDE_QUERY).matches) {
      setSelected(id);
      if (pagePane.current) pagePane.current.scrollTop = 0;
    } else {
      openNode(id);
    }
  };
  const clear = () => { setQuery(''); setDomain(null); setSystem(null); };
  const filtered = !!q || !!domain || !!system;
  const total = shownPanels.length + shownTests.length;

  const selectedTitle = selected && lib ? (lib.labs[selected]?.name ?? lib.panels[selected]?.name ?? '') : '';

  return (
    <div className="h-full min-h-0 w-full overflow-y-auto bg-cardiac-dark text-slate-300 lg:flex lg:overflow-hidden">
      <section aria-label="Lab catalog" className="w-full lg:h-full lg:w-[27rem] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-slate-700">
        <header className="px-4 pt-4">
          <h1 className="text-xl font-semibold text-white">Lab Explorer</h1>
          <p className="mt-1 text-sm leading-relaxed text-slate-300">
            Every lab test in one place: what it measures, how samples go wrong, units and how to read a result in context.
          </p>
          <p role="note" className="mt-2 rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-100">
            For learning with synthetic patients. Intervals are illustrative and the pages are drafts not yet reviewed by a laboratory professional — not for patient care.
          </p>
        </header>

        <section aria-labelledby="lab-how-to-read" className="mx-4 mt-3 rounded-lg border border-slate-700 bg-cardiac-panel p-3">
          <h2 id="lab-how-to-read" className="text-sm font-semibold text-white">How to read a lab result</h2>
          <ol className="mt-2 space-y-2">
            {HOW_TO_READ.map((p, i) => (
              <li key={p.title} className="flex gap-2 text-xs leading-relaxed">
                <span aria-hidden className="mt-[1px] inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-700 text-[11px] font-semibold text-white">{i + 1}</span>
                <span className="text-slate-300"><strong className="font-semibold text-slate-100">{p.title}. </strong><LinkedText text={p.text} graph={graph} /></span>
              </li>
            ))}
          </ol>
        </section>

        <div className="sticky top-0 z-10 mt-3 border-b border-slate-700 bg-cardiac-dark px-4 py-2">
          <label htmlFor="lab-explorer-search" className="sr-only">Search lab tests by name, abbreviation or id</label>
          <div className="relative">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              id="lab-explorer-search"
              type="search"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape' && query) { e.preventDefault(); setQuery(''); } }}
              placeholder="Search tests: potassium, K+, INR, troponin…"
              aria-describedby="lab-explorer-count"
              className="h-10 touch:h-11 w-full rounded-lg border border-slate-600 bg-cardiac-panel pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
            />
          </div>
          <p id="lab-explorer-count" role="status" aria-live="polite" className="mt-1 text-[11px] text-slate-400">
            {!lib ? 'Loading…' : filtered ? `${total} of ${panels.length + tests.length} shown` : `${panels.length} panels · ${tests.length} tests`}
          </p>
        </div>

        {lib && (
          <div className="px-4 pt-3">
            <div role="group" aria-labelledby="lab-filter-domain">
              <div id="lab-filter-domain" className="text-[10px] uppercase tracking-wider text-slate-400">Discipline</div>
              <div className="-mx-4 mt-1 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                <button type="button" aria-pressed={!domain} onClick={() => setDomain(null)} className={chipClass(!domain)}>All</button>
                {domains.map((d) => (
                  <button key={d} type="button" aria-pressed={domain === d} onClick={() => setDomain(domain === d ? null : d)} className={chipClass(domain === d)}>{DOMAIN_LABEL[d]}</button>
                ))}
              </div>
            </div>
            <div role="group" aria-labelledby="lab-filter-system" className="mt-2">
              <div id="lab-filter-system" className="text-[10px] uppercase tracking-wider text-slate-400">Body system</div>
              <div className="-mx-4 mt-1 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                <button type="button" aria-pressed={!system} onClick={() => setSystem(null)} className={chipClass(!system)}>All</button>
                {systems.map((s) => (
                  <button key={s} type="button" aria-pressed={system === s} onClick={() => setSystem(system === s ? null : s)} className={chipClass(system === s)}>{SYSTEM_BY_ID[s].short}</button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="px-4 pb-8 pt-2">
          {!lib && (error
            ? <p role="alert" className="mt-3 text-sm text-amber-200">The lab catalog could not be loaded ({error}). Check your connection and reload the page.</p>
            : <p className="mt-3 text-sm text-slate-400">Loading the lab catalog…</p>)}

          {lib && total === 0 && (
            <div className="mt-4 rounded-lg border border-slate-700 bg-cardiac-panel p-4 text-sm">
              <p className="text-slate-200">No test or panel matches{query.trim() ? ` “${query.trim()}”` : ''} with these filters.</p>
              <p className="mt-1 text-xs text-slate-400">Try an abbreviation (K, Hb, INR), fewer letters, or clear the filters.</p>
              <button type="button" onClick={clear} className="mt-3 min-h-[40px] rounded-lg border border-slate-600 px-3 text-sm text-slate-200 hover:border-sky-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400">
                Clear search and filters
              </button>
            </div>
          )}

          {shownPanels.length > 0 && (
            <section aria-labelledby="lab-group-panels" className="mt-3">
              <h2 id="lab-group-panels" className="text-xs font-semibold uppercase tracking-wider text-slate-400">Panels <span className="font-normal">({shownPanels.length})</span></h2>
              <ul className="mt-2 space-y-1.5">
                {shownPanels.map((p) => (
                  <Row key={p.id} id={p.id} name={p.name} summary={p.summary} meta={`Panel · ${p.tests.length} tests${p.aliases.length ? ` · ${p.aliases[0]}` : ''}`} selected={wide && selected === p.id} onOpen={open} />
                ))}
              </ul>
            </section>
          )}

          {groups.map((g) => (
            <section key={g.domain} aria-labelledby={`lab-group-${g.domain}`} className="mt-5">
              <h2 id={`lab-group-${g.domain}`} className="text-xs font-semibold uppercase tracking-wider text-slate-400">{DOMAIN_LABEL[g.domain]} <span className="font-normal">({g.tests.length})</span></h2>
              <ul className="mt-2 space-y-1.5">
                {g.tests.map((t) => (
                  <Row key={t.id} id={t.id} name={t.name} summary={t.summary} meta={`Specimen: ${t.specimens.join(', ') || 'not specified'}`} selected={wide && selected === t.id} onOpen={open} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      {wide && (
        <section ref={pagePane} aria-label={selectedTitle ? `${selectedTitle}: test page` : 'Selected test'} className="hidden h-full min-w-0 flex-1 overflow-y-auto lg:block">
          {selected
            ? (
              <>
                <div className="mx-auto flex w-full max-w-3xl justify-end px-6 pt-3">
                  <a
                    href={hrefOfNode(selected)}
                    onClick={(e) => { if (!plainClick(e)) return; e.preventDefault(); openNode(selected); }}
                    className="rounded-sm text-xs text-sky-300 underline decoration-sky-300/40 underline-offset-2 hover:decoration-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    Open as its own page
                  </a>
                </div>
                <LabTestView key={selected} id={selected} />
              </>
            )
            : (
              <div className="mx-auto max-w-md px-6 py-16 text-center">
                <h2 className="text-base font-semibold text-white">Choose a test or a panel</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Its page opens here: illustrative intervals, decision limits, a unit converter, how samples go wrong, what high and low results mean, and where else it comes up.
                </p>
              </div>
            )}
        </section>
      )}
    </div>
  );
}

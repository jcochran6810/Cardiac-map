'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { SYSTEM_BY_ID } from '@/platform/registry/systems';
import type { SystemId } from '@/platform/registry/types';
import { TOOLS } from '@/platform/knowledge/tools';
import { KIND_LABEL } from '@/platform/knowledge/registry';
import { usePlatformLibrary } from '@/platform/library';
import type { Article } from '@/platform/content/types';
import type { ModuleCase, ModuleCourse, Question } from '@/platform/learning/types';
import { goBody, hrefOfNode, openNode } from '@/platform/nav';
import { MODULES } from '@/systems/modules';
import { CourseList } from './CoursePlayer';
import { CaseList } from './CasePlayer';
import QuizPlayer from './QuizPlayer';
import SexDifferences from './SexDifferences';
import { Crumbs, DraftBanner, Page, READY_TEXT } from './PlatformScreen';

interface Learning { courses: ModuleCourse[]; cases: ModuleCase[]; questions: Question[] }
const EMPTY: Learning = { courses: [], cases: [], questions: [] };

/** A module's courses, cases and question bank (each module's own chunk) */
function useLearning(id: SystemId): Learning | null {
  const [data, setData] = useState<Learning | null>(null);
  useEffect(() => {
    let live = true;
    setData(null);
    if (id === 'respiratory') {
      void import('@/systems/respiratory/learning').then((m) => {
        if (live) setData({ courses: m.RESPIRATORY_COURSES, cases: m.RESPIRATORY_CASES, questions: m.RESPIRATORY_QUESTIONS });
      });
    } else if (MODULES[id]) {
      void MODULES[id]!.learning().then((m) => {
        if (live) setData({ courses: m.COURSES, cases: m.CASES, questions: m.QUESTIONS });
      });
    } else setData(EMPTY);
    return () => { live = false; };
  }, [id]);
  return data;
}

const KIND_ORDER: Article['kind'][] = ['anatomy', 'physiology', 'finding', 'condition', 'procedure', 'device', 'drug'];
const plain = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0);
type Tab = 'start' | 'courses' | 'cases' | 'practice' | 'library';

function Card({ id, kind, title, summary }: { id: string; kind: string; title: string; summary: string }) {
  return (
    <a href={hrefOfNode(id)} onClick={(e) => { if (!plain(e)) return; e.preventDefault(); openNode(id); }} className="block h-full rounded-xl border border-slate-700 bg-cardiac-panel p-3 hover:border-sky-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400">
      <span className="block text-[10px] uppercase tracking-wider text-slate-400">{kind}</span>
      <span className="block text-sm font-semibold text-white">{title}</span>
      <span className="mt-1 block text-xs leading-relaxed text-slate-300">{summary}</span>
    </a>
  );
}

function Library({ articles }: { articles: Article[] }) {
  const [q, setQ] = useState('');
  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const hit = (a: Article) => !needle || a.title.toLowerCase().indexOf(needle) >= 0 || a.aliases.some((x) => x.toLowerCase().indexOf(needle) >= 0);
    return KIND_ORDER.map((kind) => {
      const of = articles.filter((a) => a.kind === kind && hit(a));
      const names: string[] = [];
      of.forEach((a) => { if (names.indexOf(a.group) < 0) names.push(a.group); });
      return { kind, groups: names.map((g) => ({ name: g, items: of.filter((a) => a.group === g).sort((x, y) => x.title.localeCompare(y.title)) })) };
    }).filter((k) => k.groups.length);
  }, [articles, q]);
  return (
    <div>
      <label className="sr-only" htmlFor="module-library-filter">Filter the library</label>
      <input id="module-library-filter" type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.stopPropagation()} placeholder={`Filter ${articles.length} pages…`} className="mb-4 h-11 w-full max-w-sm rounded-lg border border-slate-600 bg-slate-900 px-3 text-sm text-slate-100 placeholder:text-slate-500" />
      {groups.length === 0 && <p className="text-sm text-slate-400">No page matches.</p>}
      {groups.map((k) => (
        <section key={k.kind} className="mb-6" aria-label={KIND_LABEL[k.kind]}>
          <h3 className="mb-2 text-base font-semibold text-white">{KIND_LABEL[k.kind]}</h3>
          {k.groups.map((g) => (
            <div key={g.name} className="mb-3">
              <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{g.name}</h4>
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((a) => <li key={a.id}><Card id={a.id} kind={a.group} title={a.title} summary={a.summary} /></li>)}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

/** The home of a built module: where to start, its tools, courses, cases, practice and library */
export default function ModuleHome({ id }: { id: SystemId }) {
  const s = SYSTEM_BY_ID[id];
  const lib = usePlatformLibrary();
  const learning = useLearning(id);
  const [tab, setTab] = useState<Tab>('start');
  useEffect(() => { setTab('start'); }, [id]);
  const articles = useMemo(() => (lib ? Object.keys(lib.articles).map((k) => lib.articles[k]).filter((a) => a.systemIds[0] === id) : []), [lib, id]);
  const tools = TOOLS.filter((t) => t.systems.indexOf(id) >= 0 || (id === 'hematology-labs' && t.home === 'labs'));
  const labCount = lib ? Object.keys(lib.labs).length : 0;
  const panelCount = lib ? Object.keys(lib.panels).length : 0;
  const L = learning ?? EMPTY;
  const tabs: [Tab, string, number | null][] = [
    ['start', 'Start', null], ['courses', 'Courses', L.courses.length], ['cases', 'Cases', L.cases.length],
    ['practice', 'Practice questions', L.questions.length], ['library', 'Library', articles.length],
  ];
  const shown = tabs.filter(([t, , n]) => t === 'start' || (n ?? 0) > 0);
  const flowcharts = lib ? articles.filter((a) => lib.graphs[a.id]).length : 0;

  return (
    <Page wide>
      <Crumbs items={[{ label: 'Body', go: () => goBody(), href: '/' }, { label: s.short }]} />
      <h2 className="text-2xl font-semibold tracking-tight text-white">{s.label}</h2>
      <p className="mt-1 max-w-3xl text-[15px] leading-relaxed text-slate-200">{s.description}</p>
      <p className="mt-2 mb-3 text-xs text-slate-400">{READY_TEXT[s.readiness]}.</p>
      <DraftBanner what="module" />

      <div className="flex gap-1 overflow-x-auto border-b border-slate-700" role="tablist" aria-label={`${s.short} sections`}>
        {shown.map(([t, label, n]) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`min-h-[44px] shrink-0 rounded-t-lg px-3 text-sm font-semibold ${tab === t ? 'border-b-2 border-sky-400 text-white' : 'text-slate-400 hover:text-slate-200'}`}>
            {label}{n !== null ? <span className="ml-1.5 text-xs font-normal text-slate-400">{n}</span> : null}
          </button>
        ))}
      </div>

      <div className="pt-4" role="tabpanel">
        {tab === 'start' && (
          <div className="space-y-6">
            <SexDifferences id={id} className="max-w-3xl rounded-xl border border-slate-700 bg-cardiac-panel p-3" />
            <section aria-label="Interactive tools">
              <h3 className="mb-2 text-base font-semibold text-white">Interactive tools</h3>
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {tools.map((t) => <li key={t.id}><Card id={t.id} kind="Tool" title={t.title} summary={t.summary} /></li>)}
                <li><Card id="tool.body-atlas" kind="Tool" title="Body atlas" summary="See where this system sits in the whole body, layer by layer." /></li>
              </ul>
            </section>
            <section aria-label="What is in this module">
              <h3 className="mb-2 text-base font-semibold text-white">In this module</h3>
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {shown.filter(([t]) => t !== 'start').map(([t, label, n]) => (
                  <li key={t}>
                    <button type="button" onClick={() => setTab(t)} className="w-full rounded-xl border border-slate-700 bg-cardiac-panel p-3 text-left hover:border-sky-400">
                      <span className="block text-2xl font-semibold text-white">{n}</span>
                      <span className="block text-xs text-slate-300">{label}</span>
                    </button>
                  </li>
                ))}
                {id === 'hematology-labs' && (
                  <li>
                    <a href={hrefOfNode('tool.lab-explorer')} onClick={(e) => { if (!plain(e)) return; e.preventDefault(); openNode('tool.lab-explorer'); }} className="block w-full rounded-xl border border-slate-700 bg-cardiac-panel p-3 hover:border-sky-400">
                      <span className="block text-2xl font-semibold text-white">{labCount}</span>
                      <span className="block text-xs text-slate-300">Lab tests in {panelCount} panels</span>
                    </a>
                  </li>
                )}
                {flowcharts > 0 && (
                  <li className="rounded-xl border border-slate-700 bg-cardiac-panel p-3">
                    <span className="block text-2xl font-semibold text-white">{flowcharts}</span>
                    <span className="block text-xs text-slate-300">Conditions with a Multisystem effects flowchart</span>
                  </li>
                )}
              </ul>
              {!lib || !learning ? <p className="mt-2 text-xs text-slate-400" role="status">Loading the module…</p> : null}
            </section>
            {id === 'hematology-labs' && (
              <section aria-label="Still to come" className="rounded-xl border border-slate-700 bg-cardiac-panel p-3 text-sm leading-relaxed text-slate-300">
                <b className="text-white">Built so far:</b> the lab catalog and the Lab Explorer. <b className="text-white">Not built yet:</b> blood-cell and coagulation anatomy and physiology pages, hematology conditions, courses, cases and the question bank. They are on the roadmap (phase {s.phase}).
              </section>
            )}
            <section aria-label="Scope">
              <h3 className="mb-2 text-base font-semibold text-white">What this module covers</h3>
              <dl className="grid gap-3 sm:grid-cols-2">
                {([['Anatomy', s.scope.anatomy], ['Physiology', s.scope.physiology], ['Conditions', s.scope.conditions], ['Tools', s.scope.tools]] as [string, string][]).map(([k, v]) => (
                  <div key={k}><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{k}</dt><dd className="mt-1 text-sm leading-relaxed text-slate-300">{v}</dd></div>
                ))}
              </dl>
            </section>
          </div>
        )}
        {tab === 'courses' && <CourseList courses={L.courses} system={id} />}
        {tab === 'cases' && <CaseList cases={L.cases} system={id} />}
        {tab === 'practice' && <QuizPlayer bank={L.questions} system={id} onExit={() => setTab('start')} />}
        {tab === 'library' && <Library articles={articles} />}
      </div>
    </Page>
  );
}

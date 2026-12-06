'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { parseLoc, usePlatformStore } from '@/store/usePlatformStore';
import { usePlatformLibrary, usePlatformLibraryStore } from '@/platform/library';
import { SYSTEM_BY_ID, SYSTEMS } from '@/platform/registry/systems';
import { SPECIALTY_BY_ID } from '@/platform/registry/specialties';
import { PLATFORM_ROLES, type Readiness, type SystemId } from '@/platform/registry/types';
import { TOOLS, TOOL_BY_ID } from '@/platform/knowledge/tools';
import { KIND_LABEL, RELATION_LABEL, type KnowledgeGraph } from '@/platform/knowledge/registry';
import type { KnowledgeEdge } from '@/platform/knowledge/types';
import type { Article } from '@/platform/content/types';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import { goBody, hrefOf, hrefOfNode, openNode, openSystem } from '@/platform/nav';
import { useGraph } from './useGraph';
import { LinkedBullets, LinkedText, NodeChips, NodeLink } from './LinkedText';

const BodyAtlas = dynamic(() => import('@/platform/atlas/BodyAtlas'), { ssr: false });
const LabExplorer = dynamic(() => import('@/platform/labs/ui/LabExplorer'), { ssr: false });
const LabTestView = dynamic(() => import('@/platform/labs/ui/LabTestView'), { ssr: false });
const MultisystemEffects = dynamic(() => import('./MultisystemEffects'), { ssr: false });
const ModuleHome = dynamic(() => import('./ModuleHome'), { ssr: false });
const ToolHost = dynamic(() => import('./ToolHost'), { ssr: false });

const plain = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0);

export const READY_TEXT: Record<Readiness, string> = {
  released: 'Released',
  preview: 'Preview: built and software-tested, not yet checked by a qualified clinical reviewer',
  planned: 'Planned: not built yet',
};

export function Page({ children, wide }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <main className="flex-1 min-h-0 overflow-y-auto bg-cardiac-dark">
      <div className={`mx-auto ${wide ? 'max-w-6xl' : 'max-w-3xl'} px-3 pb-12 pt-4 sm:px-5`}>{children}</div>
    </main>
  );
}

export function Crumbs({ items }: { items: { label: string; href?: string; go?: () => void }[] }) {
  return (
    <nav aria-label="You are here" className="mb-3 flex flex-wrap items-center gap-1 text-xs text-slate-400">
      {items.map((it, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span aria-hidden>›</span>}
          {it.go ? (
            <a href={it.href ?? '/'} onClick={(e) => { if (!plain(e)) return; e.preventDefault(); it.go?.(); }} className="rounded px-1 py-1 text-sky-300 hover:underline">{it.label}</a>
          ) : <span className="px-1 text-slate-300" aria-current="page">{it.label}</span>}
        </React.Fragment>
      ))}
    </nav>
  );
}

export function DraftBanner({ what = 'page' }: { what?: string }) {
  return (
    <p className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-100" role="note">
      <b>Draft for education.</b> This {what} has not yet been checked by a qualified clinical reviewer. It does not replace training, supervision, local protocols or clinical judgment, and it is not for use in patient care.
    </p>
  );
}

function Loading({ what }: { what: string }) {
  const error = usePlatformLibraryStore((s) => s.error);
  return <Page><p className="py-10 text-center text-sm text-slate-400" role="status">{error ? `The ${what} could not be loaded (${error}). Check your connection and try again.` : `Loading the ${what}…`}</p></Page>;
}

function NotFound({ id }: { id: string }) {
  return (
    <Page>
      <Crumbs items={[{ label: 'Body', go: () => goBody(), href: '/' }, { label: 'Not found' }]} />
      <h2 className="text-xl font-semibold text-white">This page does not exist</h2>
      <p className="mt-2 text-sm text-slate-300">Nothing is published under “{id}”. It may have been renamed, or the link may be mistyped.</p>
      <button type="button" className="ui-button ui-button--active mt-4 px-3" onClick={() => goBody()}>Go to the body atlas</button>
    </Page>
  );
}

// ─── Article ──────────────────────────────────────────────────────────────

function Relations({ id, graph }: { id: string; graph: KnowledgeGraph }) {
  const out = graph.outgoing[id] ?? [];
  const inc = graph.incoming[id] ?? [];
  const mentions = (graph.mentionedIn[id] ?? []).map((m) => m.from);
  const group = (edges: KnowledgeEdge[], dir: 'out' | 'in') => {
    const by: Record<string, KnowledgeEdge[]> = {};
    edges.forEach((e) => {
      const other = dir === 'out' ? e.to : e.from;
      if (!graph.nodes[other]) return;
      const label = RELATION_LABEL[e.relation][dir];
      (by[label] = by[label] ?? []).push(e);
    });
    return Object.keys(by).map((label) => ({ label, edges: by[label] }));
  };
  const linked: Record<string, boolean> = {};
  out.forEach((e) => { linked[e.to] = true; });
  inc.forEach((e) => { linked[e.from] = true; });
  const seen: Record<string, boolean> = {};
  const backlinks = mentions.filter((m) => m !== id && !linked[m] && !seen[m] && (seen[m] = true) && graph.nodes[m]);
  const groups = [...group(out, 'out'), ...group(inc, 'in')];
  if (!groups.length && !backlinks.length) return null;
  return (
    <section id="related" aria-label="Related pages" className="mt-8 border-t border-slate-700 pt-5">
      <h3 className="text-base font-semibold text-white">Related</h3>
      <dl className="mt-2 space-y-3">
        {groups.map((g, gi) => (
          <div key={`${gi}-${g.label}`}>
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{g.label}</dt>
            <dd className="mt-1">
              <ul className="space-y-1">
                {g.edges.map((e, i) => {
                  const other = e.from === id ? e.to : e.from;
                  return (
                    <li key={i} className="text-sm text-slate-300">
                      <NodeLink id={other} graph={graph}>{graph.nodes[other].title}</NodeLink>
                      {e.context ? <span className="text-slate-400"> — {e.context}</span> : null}
                      {e.qualifiers && e.qualifiers.length ? <span className="text-slate-500"> ({e.qualifiers.join('; ')})</span> : null}
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
      <NodeChips ids={backlinks} graph={graph} label="Also mentioned in" />
    </section>
  );
}

function Sources({ ids }: { ids: string[] }) {
  if (!ids.length) return null;
  return (
    <section id="sources" aria-label="Sources" className="mt-8 border-t border-slate-700 pt-5">
      <h3 className="text-base font-semibold text-white">Sources</h3>
      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-300">
        {ids.map((sid) => {
          const s = SOURCE_BY_ID[sid];
          if (!s) return null;
          return (
            <li key={sid}>
              {s.by}. <i>{s.title}</i>. {s.where}.
              {s.url ? <> · <a href={s.url} target="_blank" rel="noreferrer noopener" className="text-sky-300 underline">open</a></> : null}
              {s.pmid ? <> · <a href={`https://pubmed.ncbi.nlm.nih.gov/${s.pmid}/`} target="_blank" rel="noreferrer noopener" className="text-sky-300 underline">PubMed {s.pmid}</a></> : null}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[11px] text-slate-500">Sources are listed for a reviewer to check the page against. A PubMed link means the citation itself was found; the page has not yet been compared with it line by line.</p>
    </section>
  );
}

function ArticleView({ article, anchor, graph }: { article: Article; anchor?: string; graph: KnowledgeGraph }) {
  const role = usePlatformStore((s) => s.role);
  const lib = usePlatformLibrary();
  const sys = SYSTEM_BY_ID[article.systemIds[0]];
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = anchor ? document.getElementById(`sec-${anchor}`) ?? document.getElementById(anchor) : null;
    if (el) el.scrollIntoView({ block: 'start' });
    else top.current?.scrollIntoView({ block: 'start' });
  }, [article.id, anchor]);
  const roleNote = article.roleNotes?.[role];
  const otherNotes = PLATFORM_ROLES.filter((r) => r.id !== role && article.roleNotes?.[r.id]);
  const hasGraph = !!lib?.graphs[article.id];
  return (
    <Page>
      <div ref={top} />
      <Crumbs items={[
        { label: 'Body', go: () => goBody(), href: '/' },
        { label: sys.short, go: () => openSystem(sys.id), href: hrefOf(`sys/${sys.id}`) },
        { label: article.title },
      ]} />
      <article aria-labelledby="article-title">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{KIND_LABEL[article.kind]} · {article.group}{article.population ? ` · ${article.population}` : ''}</p>
        <h2 id="article-title" className="mt-1 text-2xl font-semibold tracking-tight text-white">{article.title}</h2>
        {article.aliases.length > 0 && <p className="mt-1 text-xs text-slate-400">Also called: {article.aliases.join(', ')}</p>}
        <p className="mt-3 text-[15px] leading-relaxed text-slate-200">{article.summary}</p>
        <div className="mt-4"><DraftBanner /></div>

        {article.redFlags && article.redFlags.length > 0 && (
          <section id="sec-red-flags" aria-label="Red flags" className="mb-5 rounded-lg border border-red-500/50 bg-red-500/10 p-3">
            <h3 className="text-sm font-semibold text-red-200">Red flags: escalate immediately</h3>
            <div className="mt-2 text-sm"><LinkedBullets items={article.redFlags} graph={graph} self={article.id} /></div>
          </section>
        )}

        <nav aria-label="On this page" className="mb-5 flex flex-wrap gap-1.5">
          {article.sections.map((s) => (
            <a key={s.id} href={`#sec-${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`sec-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="rounded border border-slate-600 px-2 py-1 text-xs text-slate-300 hover:border-sky-400 touch:min-h-[40px] touch:px-3 touch:py-2.5">{s.title}</a>
          ))}
          {hasGraph && <a href="#multisystem-effects" onClick={(e) => { e.preventDefault(); usePlatformStore.getState().setEffectsOpen(article.id); document.getElementById('multisystem-effects')?.scrollIntoView({ behavior: 'smooth' }); }} className="rounded border border-slate-600 px-2 py-1 text-xs text-slate-300 hover:border-sky-400 touch:min-h-[40px] touch:px-3 touch:py-2.5">Multisystem effects</a>}
        </nav>

        {roleNote && (
          <p className="mb-5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-sm leading-relaxed text-sky-100">
            <b>For your role ({PLATFORM_ROLES.filter((r) => r.id === role)[0].label}):</b> <LinkedText text={roleNote} graph={graph} self={article.id} />
          </p>
        )}

        {article.sections.map((s) => (
          <section key={s.id} id={`sec-${s.id}`} aria-labelledby={`h-${s.id}`} className="mb-6 scroll-mt-4">
            <h3 id={`h-${s.id}`} className="mb-2 text-base font-semibold text-white">{s.title}</h3>
            <div className="text-sm"><LinkedBullets items={s.body} graph={graph} self={article.id} /></div>
          </section>
        ))}

        {hasGraph && <div id="multisystem-effects" className="scroll-mt-4"><MultisystemEffects conditionId={article.id} title={article.title} /></div>}

        {otherNotes.length > 0 && (
          <details className="mt-6 rounded-lg border border-slate-700 bg-cardiac-panel">
            <summary className="min-h-[44px] cursor-pointer px-3 py-3 text-sm text-slate-200">Notes for other roles</summary>
            <dl className="space-y-2 px-3 pb-3">
              {otherNotes.map((r) => (
                <div key={r.id}>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{r.label}</dt>
                  <dd className="text-sm leading-relaxed text-slate-300"><LinkedText text={article.roleNotes?.[r.id] ?? ''} graph={graph} self={article.id} /></dd>
                </div>
              ))}
            </dl>
            <p className="px-3 pb-3 text-[11px] text-slate-500">Scope of practice varies by jurisdiction, agency, credential and supervision.</p>
          </details>
        )}

        <Relations id={article.id} graph={graph} />
        <Sources ids={article.sources} />
      </article>
    </Page>
  );
}

// ─── Specialty pathway ───────────────────────────────────────────────────

function SpecialtyPage({ id, graph }: { id: string; graph: KnowledgeGraph }) {
  const s = SPECIALTY_BY_ID[id];
  if (!s) return <NotFound id={id} />;
  const curated = s.curated.filter((c) => graph.nodes[c]);
  return (
    <Page>
      <Crumbs items={[{ label: 'Body', go: () => goBody(), href: '/' }, { label: 'Specialties', go: () => goBody('specialties'), href: hrefOf('body/specialties') }, { label: s.name }]} />
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{s.discipline} · {s.group}</p>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">{s.name}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-slate-200">{s.description}</p>
      <p className="mt-3 rounded-lg border border-slate-600 bg-cardiac-panel px-3 py-2 text-xs text-slate-300">{READY_TEXT[s.readiness]}. A specialty pathway gathers pages from the body systems; it does not copy them.</p>
      <section className="mt-5" aria-label="Learning objectives">
        <h3 className="text-base font-semibold text-white">What this pathway teaches</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-300">{s.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
        {s.limits && <p className="mt-3 text-sm text-slate-400"><b className="text-slate-300">Limits:</b> {s.limits}</p>}
      </section>
      <section className="mt-5" aria-label="Body systems">
        <h3 className="text-base font-semibold text-white">Body systems it draws on</h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {s.systems.map((sid) => {
            const sys = SYSTEM_BY_ID[sid];
            return <a key={sid} href={sid === 'cardiovascular' ? hrefOf('cardio') : hrefOf(`sys/${sid}`)} onClick={(e) => { if (!plain(e)) return; e.preventDefault(); openSystem(sid); }} className="rounded border border-slate-600 bg-slate-800/60 px-2 py-1 text-xs text-slate-200 hover:border-sky-400 touch:min-h-[40px] touch:px-3 touch:py-2.5">{sys.label} · {sys.readiness}</a>;
          })}
        </div>
      </section>
      <section className="mt-5" aria-label="Pages in this pathway">
        <h3 className="text-base font-semibold text-white">Start here</h3>
        {curated.length ? (
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {curated.map((c) => (
              <li key={c}>
                <a href={hrefOfNode(c)} onClick={(e) => { if (!plain(e)) return; e.preventDefault(); openNode(c); }} className="block h-full rounded-lg border border-slate-700 bg-cardiac-panel p-3 hover:border-sky-400">
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400">{KIND_LABEL[graph.nodes[c].kind]}</span>
                  <span className="block text-sm font-semibold text-white">{graph.nodes[c].title}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-300">{graph.nodes[c].summary}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : <p className="mt-2 text-sm text-slate-400">No pages are published for this pathway yet. It will fill as the body systems it draws on are built.</p>}
      </section>
    </Page>
  );
}

// ─── A module that is planned but not built ──────────────────────────────

function PlannedModule({ id }: { id: SystemId }) {
  const s = SYSTEM_BY_ID[id];
  const rows: [string, string][] = [['Anatomy', s.scope.anatomy], ['Physiology', s.scope.physiology], ['Conditions', s.scope.conditions], ['Interactive tools', s.scope.tools], ['Cases', s.scope.cases]];
  return (
    <Page>
      <Crumbs items={[{ label: 'Body', go: () => goBody(), href: '/' }, { label: s.short }]} />
      <h2 className="text-2xl font-semibold tracking-tight text-white">{s.label}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-slate-200">{s.description}</p>
      <p className="mt-3 rounded-lg border border-slate-600 bg-cardiac-panel px-3 py-2 text-sm text-slate-200"><b>Planned (roadmap phase {s.phase}).</b> This module is not built yet. Nothing below is available to study today; it is what the module will hold when it is released.</p>
      <dl className="mt-5 space-y-4">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{k}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-slate-300">{v}</dd>
          </div>
        ))}
      </dl>
      <section className="mt-6" aria-label="Available now">
        <h3 className="text-base font-semibold text-white">Available now</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {SYSTEMS.filter((x) => x.readiness !== 'planned').map((x) => (
            <a key={x.id} href={x.id === 'cardiovascular' ? hrefOf('cardio') : hrefOf(`sys/${x.id}`)} onClick={(e) => { if (!plain(e)) return; e.preventDefault(); openSystem(x.id); }} className="ui-button ui-button--outline px-3 text-[13px]">{x.label}</a>
          ))}
        </div>
      </section>
    </Page>
  );
}

// ─── Router ───────────────────────────────────────────────────────────────

/** Every platform screen outside CardioSim's own: the body atlas, module homes, articles, labs, tools, pathways */
export default function PlatformScreen() {
  const loc = usePlatformStore((s) => s.loc);
  const p = useMemo(() => parseLoc(loc), [loc]);
  const lib = usePlatformLibrary();
  const graph = useGraph();

  // remember where the learner was, for "Continue" on the atlas
  useEffect(() => {
    if (p.kind === 'body') return;
    let title = '';
    if (p.kind === 'sys') title = SYSTEM_BY_ID[p.id as SystemId]?.label ?? '';
    else if (p.kind === 'spec') title = SPECIALTY_BY_ID[p.id]?.name ?? '';
    else if (p.kind === 'tool') title = TOOL_BY_ID[p.id]?.title ?? '';
    else if (p.kind === 'labs') title = 'Lab Explorer';
    else title = graph.nodes[p.id]?.title ?? '';
    if (title) usePlatformStore.getState().remember(loc, title);
  }, [loc, p, graph]);

  if (p.kind === 'body') return <BodyAtlas />;
  if (p.kind === 'labs') return <div className="flex-1 min-h-0 bg-cardiac-dark"><LabExplorer /></div>;
  if (p.kind === 'spec') return <SpecialtyPage id={p.id} graph={graph} />;
  if (p.kind === 'tool') return TOOLS.some((t) => t.id === p.id) ? <ToolHost id={p.id} /> : <NotFound id={p.id} />;
  if (p.kind === 'sys') {
    const s = SYSTEM_BY_ID[p.id as SystemId];
    if (!s) return <NotFound id={p.id} />;
    return s.readiness === 'planned' ? <PlannedModule id={s.id} /> : <ModuleHome id={s.id} />;
  }
  if (!lib) return <Loading what="library" />;
  if (lib.articles[p.id]) return <ArticleView article={lib.articles[p.id]} anchor={p.anchor} graph={graph} />;
  if (lib.labs[p.id] || lib.panels[p.id]) {
    return (
      <Page>
        <Crumbs items={[{ label: 'Body', go: () => goBody(), href: '/' }, { label: 'Lab Explorer', go: () => openNode('tool.lab-explorer'), href: hrefOf('labs') }, { label: graph.nodes[p.id]?.title ?? 'Lab test' }]} />
        <DraftBanner what="lab page" />
        <LabTestView id={p.id} anchor={p.anchor} />
      </Page>
    );
  }
  return <NotFound id={p.id} />;
}

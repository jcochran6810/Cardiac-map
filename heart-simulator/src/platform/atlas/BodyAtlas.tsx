'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { LAYER_IDS, PLATFORM_ROLES, type LayerId, type PlatformRole, type Readiness, type SystemId } from '@/platform/registry/types';
import { SYSTEMS, SYSTEM_BY_ID } from '@/platform/registry/systems';
import { SPECIALTIES } from '@/platform/registry/specialties';
import { parseLoc, usePlatformStore } from '@/store/usePlatformStore';
import { goBody, hrefOf, hrefOfNode, openLoc, openNode, openSystem } from '@/platform/nav';
import { useGraph } from '@/platform/ui/useGraph';
import { searchNodes } from '@/platform/search';
import { KIND_LABEL } from '@/platform/knowledge/registry';
import { useMediaQuery, PHONE_QUERY } from '@/lib/device';
import { BODIES, LAYERS_OF_SYSTEM, LAYER_LABEL, LAYER_PRESETS, type BodySex, type LayerSet } from './atlasData';
import type { AnchorScreen, AtlasView, BodySceneApi } from './BodyScene';

const BodyScene = dynamic(() => import('./BodyScene'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">Loading the 3D body…</div>,
});

const READY_LABEL: Record<Readiness, string> = { released: 'Open', preview: 'Preview', planned: 'Planned' };
const READY_CLASS: Record<Readiness, string> = {
  released: 'border-emerald-500/60 text-emerald-300',
  preview: 'border-sky-500/60 text-sky-300',
  planned: 'border-slate-600 text-slate-400',
};
const READY_HELP: Record<Readiness, string> = {
  released: 'Ready to study',
  preview: 'Built and tested, not yet checked by a clinical reviewer',
  planned: 'Planned: its page says what it will hold',
};

const sysHref = (id: SystemId) => (id === 'cardiovascular' ? hrefOf('cardio') : hrefOf(`sys/${id}`));
const plain = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0);

function Badge({ r }: { r: Readiness }) {
  return <span className={`shrink-0 rounded border px-1 py-px text-[9px] font-semibold uppercase tracking-wide ${READY_CLASS[r]}`} title={READY_HELP[r]}>{READY_LABEL[r]}</span>;
}

function webglWorks(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

// ─── Search ───────────────────────────────────────────────────────────────

function PlatformSearch() {
  const graph = useGraph();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const results = useMemo(() => searchNodes(graph, q, 10), [graph, q]);
  const go = (id: string) => { setQ(''); openNode(id); };
  return (
    <div className="relative w-full sm:max-w-sm" role="search">
      <label htmlFor="atlas-search" className="sr-only">Search the whole platform</label>
      <input
        id="atlas-search"
        type="search"
        value={q}
        autoComplete="off"
        placeholder="Search systems, conditions, lab tests, tools…"
        role="combobox"
        aria-expanded={results.length > 0}
        aria-controls="atlas-search-results"
        aria-autocomplete="list"
        onChange={(e) => { setQ(e.target.value); setActive(0); }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          else if (e.key === 'Enter' && results[active]) go(results[active].id);
          else if (e.key === 'Escape') setQ('');
        }}
        className="w-full h-11 rounded-lg border border-slate-600 bg-slate-900 px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline focus:outline-2 focus:outline-sky-400"
      />
      {q.trim().length >= 2 && (
        <ul id="atlas-search-results" role="listbox" className="absolute left-0 right-0 top-full z-40 mt-1 max-h-[50dvh] overflow-y-auto rounded-lg border border-slate-600 bg-slate-900 shadow-xl">
          {results.length === 0 && <li className="px-3 py-3 text-sm text-slate-400">Nothing found for “{q.trim()}”.</li>}
          {results.map((n, i) => (
            <li key={n.id} role="option" aria-selected={i === active}>
              <a
                href={hrefOfNode(n.id)}
                onClick={(e) => { if (!plain(e)) return; e.preventDefault(); go(n.id); }}
                onMouseEnter={() => setActive(i)}
                className={`block px-3 py-2.5 ${i === active ? 'bg-slate-800' : ''}`}
              >
                <span className="block text-[10px] uppercase tracking-wider text-slate-400">{KIND_LABEL[n.kind]}</span>
                <span className="block text-sm text-slate-100">{n.title}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── The 3D stage with its labels ────────────────────────────────────────

function Stage({ sex, layers, focus, setHover, onPick }: {
  sex: BodySex; layers: LayerSet; focus: SystemId | null; setHover: (s: SystemId | null) => void; onPick: (s: SystemId) => void;
}) {
  const phone = useMediaQuery(PHONE_QUERY);
  const stage = useRef<HTMLDivElement>(null);
  const api = useRef<BodySceneApi>(null);
  const anchors = useRef({} as AnchorScreen);
  const lines = useRef<Record<string, SVGLineElement | null>>({});
  const dots = useRef<Record<string, SVGCircleElement | null>>({});
  const labels = useRef<Record<string, HTMLAnchorElement | null>>({});

  // every rendered frame: redraw the leader lines from each label to its organ
  const onFrame = useCallback(() => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    SYSTEMS.forEach((s) => {
      const a = anchors.current[s.id];
      const el = labels.current[s.id];
      const line = lines.current[s.id];
      const dot = dots.current[s.id];
      if (!a || !el || !line || !dot) return;
      const r = el.getBoundingClientRect();
      const left = r.left + r.width / 2 < box.left + box.width / 2;
      line.setAttribute('x1', String((left ? r.right : r.left) - box.left));
      line.setAttribute('y1', String(r.top + r.height / 2 - box.top));
      line.setAttribute('x2', String(a.x));
      line.setAttribute('y2', String(a.y));
      dot.setAttribute('cx', String(a.x));
      dot.setAttribute('cy', String(a.y));
    });
  }, []);

  const column = (ids: SystemId[], side: 'left' | 'right') => (
    <ul className={`pointer-events-none absolute inset-y-2 ${side === 'left' ? 'left-1 sm:left-3 items-start' : 'right-1 sm:right-3 items-end'} z-10 flex flex-col justify-evenly`}>
      {ids.map((id) => {
        const s = SYSTEM_BY_ID[id];
        return (
          <li key={id}>
            <a
              ref={(el) => { labels.current[id] = el; }}
              href={sysHref(id)}
              onClick={(e) => { if (!plain(e)) return; e.preventDefault(); openSystem(id); }}
              onMouseEnter={() => setHover(id)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(id)}
              onBlur={() => setHover(null)}
              aria-label={`${s.label}: ${READY_HELP[s.readiness]}`}
              className={`pointer-events-auto flex min-h-[44px] max-w-[30vw] sm:max-w-[13rem] items-center gap-1.5 rounded-lg border bg-slate-900/85 px-2 py-1 text-left backdrop-blur-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 ${focus === id ? 'border-sky-400 text-white' : 'border-slate-600 text-slate-200 hover:border-sky-400'}`}
            >
              <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/40" style={{ background: s.accent }} aria-hidden />
              <span className="min-w-0">
                <span className="block text-[11px] sm:text-[13px] font-semibold leading-tight">{phone ? s.short : s.label}</span>
                <span className="mt-0.5 block"><Badge r={s.readiness} /></span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );

  const views: [AtlasView, string][] = [['front', 'Front'], ['back', 'Back'], ['left', 'Left side'], ['right', 'Right side']];
  return (
    <div>
      <div ref={stage} className="relative overflow-hidden rounded-xl border border-slate-700 bg-[#0b1220]" style={{ height: 'clamp(420px, 70dvh, 780px)' }}>
        <div className="absolute inset-0 touch-none">
          <BodyScene
            sex={sex}
            layers={layers}
            focus={focus}
            onPick={onPick}
            api={api}
            anchors={anchors}
            onFrame={onFrame}
            label={`3D model of the ${sex} human body. The same systems are listed as links beside it and on the Systems tab.`}
          />
        </div>
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          {SYSTEMS.map((s) => (
            <g key={s.id} opacity={focus && focus !== s.id ? 0.25 : 0.9}>
              <line ref={(el) => { lines.current[s.id] = el; }} stroke={focus === s.id ? '#38bdf8' : '#94a3b8'} strokeWidth={focus === s.id ? 1.6 : 1} />
              <circle ref={(el) => { dots.current[s.id] = el; }} r={focus === s.id ? 4.5 : 3} fill={s.accent} stroke="#fff" strokeWidth={1} />
            </g>
          ))}
        </svg>
        <nav aria-label="Body systems">
          {column(BODIES[sex].columns.left, 'left')}
          {column(BODIES[sex].columns.right, 'right')}
        </nav>
        <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 gap-1 rounded-lg border border-slate-700 bg-slate-900/85 p-1 backdrop-blur-sm" role="group" aria-label="View">
          {views.map(([v, label]) => (
            <button key={v} type="button" onClick={() => api.current?.view(v)} className="ui-button px-2 text-[12px]" title={`${label} view`}>{phone ? label.split(' ')[0] : label}</button>
          ))}
          <button type="button" onClick={() => api.current?.zoom(0.8)} className="ui-button px-2.5 text-base" aria-label="Zoom in">+</button>
          <button type="button" onClick={() => api.current?.zoom(1.25)} className="ui-button px-2.5 text-base" aria-label="Zoom out">−</button>
        </div>
      </div>
      <p className="mt-1.5 text-[11px] text-slate-500">Drag to turn · pinch or scroll to zoom · two fingers or right-drag to move · tap an organ or a label.</p>
    </div>
  );
}

// ─── Lists ────────────────────────────────────────────────────────────────

function SystemList() {
  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {SYSTEMS.map((s) => (
        <li key={s.id}>
          <a
            href={sysHref(s.id)}
            onClick={(e) => { if (!plain(e)) return; e.preventDefault(); openSystem(s.id); }}
            className="flex h-full min-h-[64px] gap-3 rounded-xl border border-slate-700 bg-cardiac-panel p-3 hover:border-sky-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <span className="mt-1 h-3 w-3 shrink-0 rounded-full border border-white/40" style={{ background: s.accent }} aria-hidden />
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-white">{s.label}</span><Badge r={s.readiness} /></span>
              <span className="mt-1 block text-xs leading-relaxed text-slate-300">{s.description}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function SpecialtyList() {
  const groups = useMemo(() => {
    const out: { group: string; items: typeof SPECIALTIES }[] = [];
    SPECIALTIES.forEach((s) => {
      let g = out.filter((x) => x.group === s.group)[0];
      if (!g) { g = { group: s.group, items: [] }; out.push(g); }
      g.items.push(s);
    });
    return out;
  }, []);
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-300">A specialty is a pathway across the body systems: it gathers the pages, tools and cases that discipline uses. Nothing is copied: every pathway links to the same canonical pages.</p>
      {groups.map((g) => (
        <section key={g.group} aria-label={g.group}>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{g.group}</h3>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((s) => (
              <li key={s.id}>
                <a
                  href={hrefOf(`spec/${s.id}`)}
                  onClick={(e) => { if (!plain(e)) return; e.preventDefault(); openNode(s.id); }}
                  className="block h-full min-h-[56px] rounded-xl border border-slate-700 bg-cardiac-panel p-3 hover:border-sky-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <span className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-white">{s.name}</span><Badge r={s.readiness} /></span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-300">{s.description}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// ─── The landing page ────────────────────────────────────────────────────

type Tab = 'body' | 'systems' | 'specialties';
/** which body the learner last looked at */
const BODY_KEY = 'cardiosim.platform.body';

export default function BodyAtlas() {
  const loc = usePlatformStore((s) => s.loc);
  const role = usePlatformStore((s) => s.role);
  const last = usePlatformStore((s) => s.last);
  const wantsSpecialties = parseLoc(loc).tab === 'specialties';
  const [listTab, setListTab] = useState(false);
  const [gl, setGl] = useState<boolean | null>(null);
  const [preset, setPreset] = useState('overview');
  const [layers, setLayers] = useState<LayerSet>(LAYER_PRESETS[0].layers);
  const [hover, setHover] = useState<SystemId | null>(null);
  const [picked, setPicked] = useState<SystemId | null>(null);
  const [sex, setSexState] = useState<BodySex>('male');
  useEffect(() => {
    setGl(webglWorks());
    try { if (window.localStorage.getItem(BODY_KEY) === 'female') setSexState('female'); } catch { /* storage unavailable */ }
  }, []);
  const setSex = (next: BodySex) => {
    setSexState(next);
    try { window.localStorage.setItem(BODY_KEY, next); } catch { /* storage unavailable */ }
  };
  const body = BODIES[sex];

  const tab: Tab = wantsSpecialties ? 'specialties' : listTab || gl === false ? 'systems' : 'body';
  const setTab = (t: Tab) => {
    setListTab(t === 'systems');
    if (t === 'specialties') goBody('specialties');
    else if (wantsSpecialties) goBody();
  };

  const focus = hover ?? picked;
  // a system whose layer is hidden (the muscles, by default) shows it while it is in focus
  const shown = useMemo(() => {
    if (!focus) return layers;
    const need = LAYERS_OF_SYSTEM[focus].filter((l) => !layers[l]);
    if (!need.length || focus !== picked) return layers;
    const next = { ...layers };
    need.forEach((l) => { next[l] = true; });
    return next;
  }, [layers, focus, picked]);

  const tabs: [Tab, string][] = [['body', '3D body'], ['systems', 'Systems list'], ['specialties', 'Specialties']];
  const pickedSys = picked ? SYSTEM_BY_ID[picked] : null;

  return (
    <main className="flex-1 min-h-0 overflow-y-auto bg-cardiac-dark" aria-label="The human body">
      <div className="mx-auto max-w-6xl px-3 pb-10 pt-4 sm:px-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">Explore the human body</h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">Pick a system from the body, the list or a specialty. The heart opens CardioSim. Every other system is open as a preview: drafts written for learning and not yet checked by a clinical reviewer.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <PlatformSearch />
            <label className="flex items-center gap-2 text-xs text-slate-400">
              <span className="shrink-0">I am a</span>
              <select
                value={role}
                onChange={(e) => usePlatformStore.getState().setRole(e.target.value as PlatformRole)}
                className="h-11 rounded-lg border border-slate-600 bg-slate-900 px-2 text-sm text-slate-100"
                aria-label="Your role"
              >
                {PLATFORM_ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </label>
          </div>
        </div>

        {last && (
          <a
            href={hrefOf(last.loc)}
            onClick={(e) => { if (!plain(e)) return; e.preventDefault(); openLoc(last.loc); }}
            className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-sky-500/50 bg-sky-500/10 px-3 text-sm text-sky-200 hover:border-sky-400"
          >
            <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">Continue</span>
            <span className="truncate">{last.title}</span>
          </a>
        )}

        <div className="mt-4 flex gap-1 border-b border-slate-700" role="tablist" aria-label="Ways to browse">
          {tabs.map(([t, label]) => (
            <button
              key={t}
              type="button"
              role="tab"
              id={`atlas-tab-${t}`}
              aria-selected={tab === t}
              aria-controls="atlas-panel"
              disabled={t === 'body' && gl === false}
              onClick={() => setTab(t)}
              className={`min-h-[44px] rounded-t-lg px-3 text-sm font-semibold ${tab === t ? 'border-b-2 border-sky-400 text-white' : 'text-slate-400 hover:text-slate-200'} disabled:opacity-40`}
            >
              {label}
            </button>
          ))}
        </div>

        <div id="atlas-panel" role="tabpanel" aria-labelledby={`atlas-tab-${tab}`} className="pt-4">
          {tab === 'body' && gl && (
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
              <Stage sex={sex} layers={shown} focus={focus} setHover={setHover} onPick={setPicked} />
              <aside className="space-y-4" aria-label="Layers and selection">
                <section>
                  <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Body</h3>
                  <div className="flex gap-1.5" role="group" aria-label="Which body to show">
                    {(['male', 'female'] as BodySex[]).map((id) => (
                      <button key={id} type="button" aria-pressed={sex === id} onClick={() => setSex(id)} className={`ui-button ui-button--outline flex-1 px-3 text-[13px] ${sex === id ? 'ui-button--active' : ''}`}>
                        {BODIES[id].label}
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Layers</h3>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Layer presets">
                    {LAYER_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={preset === p.id}
                        title={p.hint}
                        onClick={() => { setPreset(p.id); setLayers(p.layers); }}
                        className={`ui-button ui-button--outline px-3 text-[13px] ${preset === p.id ? 'ui-button--active' : ''}`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <details className="mt-2 rounded-lg border border-slate-700 bg-cardiac-panel">
                    <summary className="min-h-[44px] cursor-pointer px-3 py-3 text-sm text-slate-200">Choose layers one by one</summary>
                    <ul className="grid grid-cols-2 gap-x-2 px-3 pb-3 lg:grid-cols-1">
                      {LAYER_IDS.map((id: LayerId) => (
                        <li key={id}>
                          <label className="flex min-h-[40px] items-center gap-2 text-sm text-slate-200">
                            <input
                              type="checkbox"
                              checked={layers[id] && body.layers.indexOf(id) >= 0}
                              disabled={body.layers.indexOf(id) < 0}
                              onChange={(e) => { setPreset(''); setLayers({ ...layers, [id]: e.target.checked }); }}
                              className="h-4 w-4"
                            />
                            {LAYER_LABEL[id]}{body.layers.indexOf(id) < 0 ? ' (not in this model)' : ''}
                          </label>
                        </li>
                      ))}
                    </ul>
                  </details>
                </section>

                <section aria-live="polite">
                  <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Selected</h3>
                  {pickedSys ? (
                    <div className="rounded-xl border border-slate-700 bg-cardiac-panel p-3">
                      <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-white">{pickedSys.label}</span><Badge r={pickedSys.readiness} /></div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{pickedSys.description}</p>
                      <div className="mt-3 flex gap-2">
                        <a
                          href={sysHref(pickedSys.id)}
                          onClick={(e) => { if (!plain(e)) return; e.preventDefault(); openSystem(pickedSys.id); }}
                          className="ui-button ui-button--active px-3 text-[13px] font-semibold"
                        >
                          Open {pickedSys.module}
                        </a>
                        <button type="button" className="ui-button px-3 text-[13px]" onClick={() => setPicked(null)}>Clear</button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Tap an organ on the body to see its system here, or use a label to open it straight away.</p>
                  )}
                </section>

                <details className="rounded-lg border border-slate-700 bg-cardiac-panel">
                  <summary className="min-h-[44px] cursor-pointer px-3 py-3 text-sm text-slate-200">About this model</summary>
                  <div className="space-y-2 px-3 pb-3 text-xs leading-relaxed text-slate-300">
                    <p>Anatomy ({body.label.toLowerCase()} body): {body.source}. {body.attribution.replace('(c)', '©')}. Meshes were simplified for the web; shapes and positions are unchanged.</p>
                    <ul className="list-disc space-y-1 pl-4">
                      {body.gaps.map((g) => <li key={g}>{g}</li>)}
                    </ul>
                    <p>The model has not yet been checked by an anatomist for this app. It is for learning, not for clinical use.</p>
                  </div>
                </details>
              </aside>
            </div>
          )}
          {tab === 'systems' && (
            <>
              {gl === false && <p className="mb-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">This device cannot show the 3D body, so the systems are listed instead. Everything else works the same.</p>}
              <SystemList />
            </>
          )}
          {tab === 'specialties' && <SpecialtyList />}
        </div>
      </div>
    </main>
  );
}

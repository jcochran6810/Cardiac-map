'use client';

import { useEffect } from 'react';
import { create } from 'zustand';
import type { Article } from '@/platform/content/types';
import type { LabPanelDefinition, LabTestDefinition } from '@/platform/labs/types';
import type { ConditionImpactGraph } from '@/platform/impact/types';
import { MODULES, type ModuleLoaders } from '@/systems/modules';

/**
 * Everything the platform teaches outside CardioSim's own library: articles, the lab catalog and the multisystem
 * flowcharts. It is large, so it is its own chunk, loaded when a module page, a link preview or a flowchart needs it.
 */
export interface PlatformLibrary {
  articles: Record<string, Article>;
  labs: Record<string, LabTestDefinition>;
  panels: Record<string, LabPanelDefinition>;
  /** by canonical condition id */
  graphs: Record<string, ConditionImpactGraph>;
}

export const usePlatformLibraryStore = create<{ lib: PlatformLibrary | null; error: string | null }>(() => ({ lib: null, error: null }));

let pending: Promise<void> | null = null;

export function loadPlatformLibrary(): Promise<void> {
  if (usePlatformLibraryStore.getState().lib) return Promise.resolve();
  if (pending) return pending;
  const mods = Object.values(MODULES).filter((m): m is ModuleLoaders => !!m);
  pending = Promise.all([
    import('@/systems/respiratory/content'), import('@/platform/labs/catalog'), import('@/data/impact'),
    Promise.all(mods.map((m) => m.content())), Promise.all(mods.map((m) => m.impact())),
  ])
    .then(([resp, labs, impact, contents, impacts]) => {
      const articles: Record<string, Article> = {};
      resp.RESPIRATORY_ARTICLES.forEach((a) => { articles[a.id] = a; });
      contents.forEach((c) => c.ARTICLES.forEach((a) => { articles[a.id] = a; }));
      const graphs: Record<string, ConditionImpactGraph> = { ...impact.IMPACT_GRAPHS };
      impacts.forEach((i) => i.GRAPHS.forEach((g) => { graphs[g.conditionId] = g; }));
      usePlatformLibraryStore.setState({
        lib: { articles, labs: labs.LAB_TEST_BY_ID, panels: labs.LAB_PANEL_BY_ID, graphs },
        error: null,
      });
    })
    .catch((e: unknown) => {
      pending = null;
      usePlatformLibraryStore.setState({ error: e instanceof Error ? e.message : 'The library could not be loaded' });
    });
  return pending;
}

/** The platform library (null until loaded); triggers loading on first use */
export function usePlatformLibrary(): PlatformLibrary | null {
  const lib = usePlatformLibraryStore((s) => s.lib);
  useEffect(() => {
    if (!lib) void loadPlatformLibrary();
  }, [lib]);
  return lib;
}

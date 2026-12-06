'use client';

import { useMemo } from 'react';
import { useContent } from '@/lib/content';
import { usePlatformLibrary } from '@/platform/library';
import { buildGraph, type KnowledgeGraph } from '@/platform/knowledge/registry';

/** The knowledge graph of everything loaded so far (it fills in as CardioSim's library and the platform's arrive) */
export function useGraph(): KnowledgeGraph {
  const cardio = useContent();
  const plat = usePlatformLibrary();
  return useMemo(() => buildGraph(cardio, plat), [cardio, plat]);
}

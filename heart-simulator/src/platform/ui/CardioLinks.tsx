'use client';

import React, { useMemo } from 'react';
import { useGraph } from './useGraph';
import { NodeChips } from './LinkedText';

/**
 * On a CardioSim page: the pages elsewhere on the platform that link to it or that it links to (respiratory pages,
 * lab tests, tools, specialty pathways). CardioSim's own cross-links stay where they were, above this.
 */
export default function CardioLinks({ id }: { id: string }) {
  const graph = useGraph();
  const ids = useMemo(() => {
    const out: string[] = [];
    const add = (other: string) => {
      const n = graph.nodes[other];
      if (n && n.home !== 'cardio' && n.kind !== 'system' && other !== id && out.indexOf(other) < 0) out.push(other);
    };
    (graph.outgoing[id] ?? []).forEach((e) => add(e.to));
    (graph.incoming[id] ?? []).forEach((e) => add(e.from));
    (graph.mentionedIn[id] ?? []).forEach((m) => add(m.from));
    graph.mentions.forEach((m) => { if (m.from === id) add(m.to); });
    return out.sort((a, b) => graph.nodes[a].title.localeCompare(graph.nodes[b].title)).slice(0, 24);
  }, [graph, id]);
  return <NodeChips ids={ids} graph={graph} label="Across the body: lab tests, other systems and pathways" />;
}

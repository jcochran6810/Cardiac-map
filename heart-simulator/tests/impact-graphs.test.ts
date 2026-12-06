import { describe, expect, it } from 'vitest';
import { IMPACT_GRAPH_LIST } from '@/data/impact';
import { validateGraph } from '@/platform/impact/validate';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import { CATHLAB } from '@/data/content/cathlab';

const ctx = { knows: (id: string) => (id.startsWith('cl-') ? !!CATHLAB[id] : knownId(id)), source: (id: string) => !!SOURCE_BY_ID[id] };

describe('multisystem flowcharts', () => {
  it('each condition has at most one graph', () => {
    const ids = IMPACT_GRAPH_LIST.map((g) => g.conditionId);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });
  it('every graph is valid: schema, ids, links, sources, reachability', () => {
    expect(IMPACT_GRAPH_LIST.flatMap((g) => validateGraph(g, ctx))).toEqual([]);
  });
  it('no graph is a stock graph: no two conditions share the same node titles', () => {
    const sig = IMPACT_GRAPH_LIST.map((g) => g.nodes.map((n) => n.title).sort().join('|'));
    expect(sig.filter((s, i) => sig.indexOf(s) !== i)).toEqual([]);
  });
  it('no graph claims a review nobody has done', () => {
    // clinical review needs a real, qualified person; until one is recorded in CLINICAL_REVIEW_QUEUE.md every graph is a draft
    expect(IMPACT_GRAPH_LIST.filter((g) => g.reviewStatus !== 'draft' && g.reviewStatus !== 'technical-review').map((g) => g.graphId)).toEqual([]);
  });
});

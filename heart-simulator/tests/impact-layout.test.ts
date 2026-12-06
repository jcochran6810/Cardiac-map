import { describe, expect, it } from 'vitest';
import { IMPACT_GRAPH_LIST as CORE_GRAPHS } from '@/data/impact';
import { BUILT } from '@/systems/all';
import {
  describeGraph, layoutGraph, visibleGraph, wrapText, NODE_METRICS,
  type GraphLayout, type ImpactOrientation, type ImpactTier,
} from '@/platform/impact/layout';
import type { ConditionImpactGraph, ImpactEdge, ImpactNode } from '@/platform/impact/types';

/** CardioSim's and respiratory's flowcharts plus every body-system module's */
const IMPACT_GRAPH_LIST: ConditionImpactGraph[] = CORE_GRAPHS.concat(...BUILT.map((m) => m.graphs));

const TIERS: ImpactTier[] = ['overview', 'advanced'];
const ORIENTATIONS: ImpactOrientation[] = ['vertical', 'horizontal'];
const WIDTHS: Record<ImpactOrientation, number[]> = { vertical: [320, 375, 600], horizontal: [768, 1280] };

/** every problem with one layout, as sentences (empty = clean) */
function problems(g: ConditionImpactGraph, layout: GraphLayout, tier: ImpactTier): string[] {
  const out: string[] = [];
  const { nodes, edges } = visibleGraph(g, tier);
  const boxes = layout.nodes;
  if (boxes.length !== nodes.length) out.push(`${boxes.length} boxes for ${nodes.length} nodes`);
  nodes.forEach((n) => { if (boxes.filter((b) => b.id === n.id).length !== 1) out.push(`node ${n.id} has no single box`); });
  if (![layout.width, layout.height].every(Number.isFinite)) out.push('size is not finite');
  boxes.forEach((b) => {
    if (![b.x, b.y, b.w, b.h].every(Number.isFinite)) out.push(`box ${b.id} is not finite`);
    if (b.w <= 0 || b.h <= 0) out.push(`box ${b.id} is empty`);
    if (b.x < 0 || b.y < 0 || b.x + b.w > layout.width || b.y + b.h > layout.height) out.push(`box ${b.id} is outside the chart`);
    // the wrapped title fits the box
    const room = Math.floor((b.w - NODE_METRICS.stripe - NODE_METRICS.padX - NODE_METRICS.padRight) / NODE_METRICS.charWidth);
    if (b.lines.some((l) => l.length > room)) out.push(`box ${b.id}: a title line is wider than the box`);
    if (b.lines.join(' ').replace(/- /g, '').replace(/\s+/g, ' ') !== b.node.title.trim().replace(/\s+/g, ' ') && !b.lines.some((l) => l.endsWith('-'))) out.push(`box ${b.id}: the title lost words`);
    if (NODE_METRICS.titleBaseline + (b.lines.length - 1) * NODE_METRICS.lineHeight + 4 > b.h) out.push(`box ${b.id}: the title runs below the box`);
  });
  for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
    const p = boxes[a]; const q = boxes[b];
    if (p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h) out.push(`boxes ${p.id} and ${q.id} overlap`);
  }
  if (layout.edges.length !== edges.length) out.push(`${layout.edges.length} paths for ${edges.length} edges`);
  edges.forEach((e) => {
    const drawn = layout.edges.filter((x) => x.edge === e);
    if (drawn.length !== 1) { out.push(`edge ${e.from}>${e.to} has no single path`); return; }
    const path = drawn[0];
    const name = `edge ${e.from}>${e.to}`;
    if (path.points.length < 4 || (path.points.length - 1) % 3 !== 0) out.push(`${name}: not a cubic path`);
    if (!path.d.startsWith('M') || /NaN|Infinity/.test(path.d)) out.push(`${name}: bad path data`);
    path.points.forEach((p) => {
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) out.push(`${name}: a point is not finite`);
      else if (p.x < 0 || p.y < 0 || p.x > layout.width || p.y > layout.height) out.push(`${name}: a point is outside the chart`);
    });
    // it starts on the source box and ends on the target box
    const touches = (id: string, p: { x: number; y: number }) => {
      const b = boxes.find((x) => x.id === id);
      return !!b && p.x >= b.x - 0.5 && p.x <= b.x + b.w + 0.5 && p.y >= b.y - 0.5 && p.y <= b.y + b.h + 0.5;
    };
    if (!touches(e.from, path.points[0])) out.push(`${name}: does not start at its source`);
    if (!touches(e.to, path.points[path.points.length - 1])) out.push(`${name}: does not end at its target`);
    if (!Number.isFinite(path.arrow.angle)) out.push(`${name}: no arrow direction`);
    const l = path.label;
    if (![l.x, l.y, l.w, l.h].every(Number.isFinite) || !l.lines.length) out.push(`${name}: no label`);
    else {
      if (l.x < 0 || l.y < 0 || l.x + l.w > layout.width || l.y + l.h > layout.height) out.push(`${name}: label outside the chart`);
      boxes.forEach((b) => { if (l.x < b.x + b.w && b.x < l.x + l.w && l.y < b.y + b.h && b.y < l.y + l.h) out.push(`${name}: label covers box ${b.id}`); });
    }
    if ((e.relation !== 'causes') !== !!l.tag) out.push(`${name}: relation is not written in the label`);
  });
  // the middle of an edge never runs through a box (only its two ends touch one)
  layout.edges.forEach((path) => {
    for (let k = 3; k + 3 < path.points.length; k += 3) {
      const p = path.points[k];
      boxes.forEach((b) => { if (p.x > b.x + 1 && p.x < b.x + b.w - 1 && p.y > b.y + 1 && p.y < b.y + b.h - 1) out.push(`edge ${path.key} runs through box ${b.id}`); });
    }
  });
  return out;
}

/** how many pairs of edge labels overlap */
function labelOverlaps(layout: GraphLayout): number {
  let count = 0;
  const l = layout.edges.map((e) => e.label);
  for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) {
    if (l[a].x < l[b].x + l[b].w && l[b].x < l[a].x + l[a].w && l[a].y < l[b].y + l[b].h && l[b].y < l[a].y + l[a].h) count++;
  }
  return count;
}

const hasCycle = (g: ConditionImpactGraph): boolean => {
  const next = new Map<string, string[]>();
  g.edges.forEach((e) => { const l = next.get(e.from); if (l) l.push(e.to); else next.set(e.from, [e.to]); });
  const state = new Map<string, number>();
  const visit = (id: string): boolean => {
    if (state.get(id) === 1) return true;
    if (state.get(id) === 2) return false;
    state.set(id, 1);
    const found = (next.get(id) ?? []).some(visit);
    state.set(id, 2);
    return found;
  };
  return g.nodes.some((n) => visit(n.id));
};

const node = (id: string, system: ImpactNode['system'] = 'cardiovascular', tier: ImpactNode['tier'] = 'overview'): ImpactNode =>
  ({ id, system, kind: 'mechanism', title: `Node ${id} with a title that needs to wrap over lines`, plain: 'A plain sentence about this node.', tier });
const edge = (from: string, to: string, relation: ImpactEdge['relation'] = 'causes'): ImpactEdge => ({ from, to, relation, label: 'leads over time to more of' });
const synthetic = (nodes: ImpactNode[], edges: ImpactEdge[], entryNodeIds: string[]): ConditionImpactGraph => ({
  graphId: 'impact.test', conditionId: 'test', version: 1, reviewStatus: 'draft', population: 'Adults', sourceRefs: ['src.test'],
  nodes, edges, entryNodeIds, accessibleSummary: 'A synthetic graph used only by the layout tests.',
});

describe('flowchart layout: every authored graph', () => {
  it('there are graphs to lay out', () => {
    expect(IMPACT_GRAPH_LIST.length).toBeGreaterThan(0);
  });

  for (const tier of TIERS) for (const orientation of ORIENTATIONS) {
    it(`${tier} / ${orientation}: one box per node, nothing overlapping, everything inside, every edge drawn`, () => {
      const bad: string[] = [];
      for (const g of IMPACT_GRAPH_LIST) for (const width of WIDTHS[orientation]) {
        const layout = layoutGraph(g, { tier, width, orientation });
        problems(g, layout, tier).forEach((p) => bad.push(`${g.conditionId} @${width}: ${p}`));
      }
      expect(bad).toEqual([]);
    });
  }

  it('is deterministic', () => {
    for (const g of IMPACT_GRAPH_LIST.slice(0, 12)) {
      const a = layoutGraph(g, { tier: 'advanced', width: 375, orientation: 'vertical' });
      const b = layoutGraph(g, { tier: 'advanced', width: 375, orientation: 'vertical' });
      expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    }
  });

  it('a phone-width chart stays close to the screen width (it grows downwards, not sideways)', () => {
    const wide = IMPACT_GRAPH_LIST
      .map((g) => ({ id: g.conditionId, width: layoutGraph(g, { tier: 'overview', width: 375, orientation: 'vertical' }).width }))
      .filter((r) => r.width > 375 * 1.6);
    expect(wide).toEqual([]);
  });

  it('edge labels rarely collide (each has its own slot)', () => {
    let pairs = 0; let labels = 0;
    for (const g of IMPACT_GRAPH_LIST) for (const tier of TIERS) for (const orientation of ORIENTATIONS) {
      const layout = layoutGraph(g, { tier, width: orientation === 'vertical' ? 375 : 1280, orientation });
      pairs += labelOverlaps(layout);
      labels += layout.edges.length;
    }
    expect(pairs / Math.max(1, labels)).toBeLessThan(0.01);
  });

  it('graphs with feedback loops lay out, with the loop drawn as a return edge', () => {
    const cyclic = IMPACT_GRAPH_LIST.filter(hasCycle);
    for (const g of cyclic) {
      const layout = layoutGraph(g, { tier: 'advanced', width: 1280, orientation: 'horizontal' });
      expect(layout.edges.some((e) => e.back), g.conditionId).toBe(true);
      expect(problems(g, layout, 'advanced'), g.conditionId).toEqual([]);
    }
  });

  it('describeGraph mentions every visible node and edge', () => {
    for (const g of IMPACT_GRAPH_LIST) for (const tier of TIERS) {
      const { nodes, edges } = visibleGraph(g, tier);
      const lines = describeGraph(g, tier);
      const text = lines.join('\n');
      expect(nodes.filter((n) => !text.includes(n.title)).map((n) => `${g.conditionId}/${n.id}`)).toEqual([]);
      expect(lines.filter((l) => l.includes(' → ')).length, g.conditionId).toBe(edges.length);
      expect(lines[0].startsWith('Starts with: ')).toBe(true);
    }
  });

  it('the overview hides advanced nodes and every edge that touches one', () => {
    for (const g of IMPACT_GRAPH_LIST) {
      const { nodes, edges } = visibleGraph(g, 'overview');
      expect(nodes.every((n) => n.tier === 'overview')).toBe(true);
      const ids = nodes.map((n) => n.id);
      expect(edges.every((e) => ids.includes(e.from) && ids.includes(e.to))).toBe(true);
      expect(visibleGraph(g, 'advanced').nodes.length).toBe(g.nodes.length);
    }
  });
});

describe('flowchart layout: awkward graphs', () => {
  it('a simple cycle (A → B → C → A) does not hang and draws one return edge', () => {
    const g = synthetic([node('a'), node('b', 'renal'), node('c', 'respiratory')], [edge('a', 'b'), edge('b', 'c'), edge('c', 'a', 'compensates')], ['a']);
    for (const orientation of ORIENTATIONS) {
      const layout = layoutGraph(g, { tier: 'overview', width: 375, orientation });
      expect(problems(g, layout, 'overview')).toEqual([]);
      expect(layout.edges.filter((e) => e.back).map((e) => e.key)).toEqual(['c>a>compensates']);
    }
  });

  it('two nodes that cause each other, a fully connected graph and nested loops all lay out', () => {
    const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
    const every: ImpactEdge[] = [];
    ids.forEach((x) => ids.forEach((y) => { if (x !== y) every.push(edge(x, y, 'contributes')); }));
    const graphs = [
      synthetic([node('a'), node('b')], [edge('a', 'b'), edge('b', 'a', 'compensates')], ['a']),
      synthetic(ids.map((id) => node(id)), every, ['a']),
      synthetic(ids.map((id, i) => node(id, i % 2 ? 'renal' : 'cardiovascular')), [edge('a', 'b'), edge('b', 'c'), edge('c', 'b'), edge('c', 'd'), edge('d', 'a'), edge('d', 'e'), edge('e', 'f'), edge('f', 'c')], ['a']),
    ];
    for (const g of graphs) for (const orientation of ORIENTATIONS) for (const width of [320, 1280]) {
      expect(problems(g, layoutGraph(g, { tier: 'overview', width, orientation }), 'overview')).toEqual([]);
    }
  });

  it('a very wide graph (one cause, 24 effects) wraps into layers and stays near the phone width', () => {
    const leaves = Array.from({ length: 24 }, (_, i) => `leaf-${i}`);
    const g = synthetic([node('root'), ...leaves.map((id, i) => node(id, i % 3 ? 'renal' : 'nervous'))], leaves.map((id) => edge('root', id)), ['root']);
    const layout = layoutGraph(g, { tier: 'overview', width: 375, orientation: 'vertical' });
    expect(problems(g, layout, 'overview')).toEqual([]);
    expect(layout.layerCount).toBeGreaterThan(5);
  });

  it('a long chain, a single node, an empty tier and odd widths are all handled', () => {
    const ids = Array.from({ length: 30 }, (_, i) => `n${i}`);
    const chain = synthetic(ids.map((id) => node(id)), ids.slice(1).map((id, i) => edge(ids[i], id)), ['n0']);
    expect(problems(chain, layoutGraph(chain, { tier: 'overview', width: 1280, orientation: 'horizontal' }), 'overview')).toEqual([]);
    const one = synthetic([node('only')], [], ['only']);
    for (const width of [0, 100, NaN, 5000]) {
      const layout = layoutGraph(one, { tier: 'overview', width, orientation: 'vertical' });
      expect(problems(one, layout, 'overview')).toEqual([]);
    }
    const none = synthetic([node('adv', 'cardiovascular', 'advanced')], [], []);
    const empty = layoutGraph(none, { tier: 'overview', width: 375, orientation: 'vertical' });
    expect(empty.nodes).toEqual([]);
    expect(Number.isFinite(empty.width) && Number.isFinite(empty.height)).toBe(true);
    expect(describeGraph(none, 'advanced')).toEqual(['Also shown: Node adv with a title that needs to wrap over lines']);
  });

  it('nodes of one body system sit together within a layer', () => {
    const g = synthetic(
      [node('root'), node('k1', 'renal'), node('h1'), node('k2', 'renal'), node('h2'), node('k3', 'renal')],
      ['k1', 'h1', 'k2', 'h2', 'k3'].map((id) => edge('root', id)), ['root'],
    );
    const layout = layoutGraph(g, { tier: 'overview', width: 1280, orientation: 'vertical' });
    const row = layout.nodes.filter((b) => b.layer === 1).sort((a, b) => a.x - b.x).map((b) => b.node.system);
    expect(row.length).toBe(5);
    expect(row.filter((s, i) => i > 0 && s !== row[i - 1]).length).toBe(1);
  });

  it('wrapText keeps every word and never exceeds the line length', () => {
    expect(wrapText('ECG: P waves flatten, QRS widens', 12)).toEqual(['ECG: P waves', 'flatten, QRS', 'widens']);
    expect(wrapText('Pseudopseudohypoparathyroidism', 10).every((l) => l.length <= 10)).toBe(true);
    expect(wrapText('', 10)).toEqual(['']);
  });
});

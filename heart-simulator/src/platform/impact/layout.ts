/**
 * A pure, deterministic layout for a multisystem flowchart (no DOM, no dependencies; the same input always gives the
 * same picture, so it can be tested and rendered on the server).
 *
 * The method is a small layered ("Sugiyama") layout:
 *  1. feedback loops are broken by a depth-first walk from the entry nodes: an edge that points back at a node still
 *     being walked is a "back" edge. It is laid out reversed and drawn as a curved return edge, so a cycle can never
 *     hang the layout;
 *  2. every node gets a layer by its longest path from the entry nodes, with a cap on nodes per layer so a wide graph
 *     grows along the reading direction (which scrolls with the page) and not across it;
 *  3. an edge that spans several layers gets a waypoint in every layer it passes, so it runs between boxes, never
 *     through them;
 *  4. nodes in a layer are ordered by barycenter sweeps to reduce crossings, keeping each body system together;
 *  5. positions across the layer are a least-squares fit to the neighbours that keeps order and spacing;
 *  6. each edge label gets its own slot in the gap between two layers; a gap grows until its labels fit.
 */
import type { ConditionImpactGraph, ImpactEdge, ImpactNode, ImpactRelation } from './types';

export type ImpactTier = 'overview' | 'advanced';
export type ImpactOrientation = 'horizontal' | 'vertical';

export interface LayoutOptions {
  tier: ImpactTier;
  /** the width available to the chart, in CSS pixels */
  width: number;
  /** 'vertical': read top to bottom (phones) · 'horizontal': read left to right */
  orientation: ImpactOrientation;
}

export interface LayoutPoint { x: number; y: number }

export interface LayoutNode {
  id: string;
  node: ImpactNode;
  x: number;
  y: number;
  w: number;
  h: number;
  layer: number;
  /** the title, wrapped to fit the box */
  lines: string[];
}

export interface LayoutEdgeLabel {
  /** top-left corner and size of the label's box */
  x: number;
  y: number;
  w: number;
  h: number;
  /** a relation word for every relation except 'causes' (line style is never the only cue) */
  tag: string | null;
  lines: string[];
}

export interface LayoutEdge {
  /** `${from}>${to}>${relation}`: unique within a graph */
  key: string;
  edge: ImpactEdge;
  from: string;
  to: string;
  relation: ImpactRelation;
  /** part of a feedback loop: drawn as a return edge, against the reading direction */
  back: boolean;
  /** a cubic path from the source to the target: the start point, then (control, control, point) triples */
  points: LayoutPoint[];
  /** the same path as an SVG path `d` */
  d: string;
  /** the arrowhead: its tip, and its direction in degrees (0 = pointing right, 90 = pointing down) */
  arrow: { x: number; y: number; angle: number };
  label: LayoutEdgeLabel;
}

export interface GraphLayout {
  tier: ImpactTier;
  orientation: ImpactOrientation;
  width: number;
  height: number;
  nodes: LayoutNode[];
  edges: LayoutEdge[];
  layerCount: number;
}

/** Where text sits inside a node box (shared with the renderer) */
export const NODE_METRICS = {
  stripe: 5, padX: 9, padRight: 8, systemBaseline: 17, titleBaseline: 34, lineHeight: 15, padBottom: 9,
  /** estimated width of one character of the 12 px title (deliberately generous: text must never be clipped) */
  charWidth: 6.9,
  /** room kept free at the top right for the kind glyph */
  glyph: 16,
} as const;

/** Where text sits inside an edge label (shared with the renderer) */
export const LABEL_METRICS = { padX: 5, padY: 4, lineHeight: 12, charWidth: 5.9 } as const;

export const RELATION_TAG: Record<ImpactRelation, string | null> = {
  causes: null,
  contributes: 'contributes',
  compensates: 'compensates',
  associated: 'associated',
  conditional: 'if…',
};

const PAD = 10;
const NODE_GAP = 14;
const WAYPOINT_GAP = 9;
const WAYPOINT_SIZE = 6;
const LABEL_MARGIN = 16;
const LABEL_SLOT_GAP = 6;
const MAX_TRACKS = 5;

/** Break text into lines of at most `maxChars` characters (long words are split) */
export function wrapText(text: string, maxChars: number): string[] {
  const max = Math.max(4, Math.floor(maxChars));
  const lines: string[] = [];
  let cur = '';
  text.trim().split(/\s+/).forEach((raw) => {
    let word = raw;
    while (word.length > max) {
      if (cur) { lines.push(cur); cur = ''; }
      lines.push(`${word.slice(0, max - 1)}-`);
      word = word.slice(max - 1);
    }
    if (!cur) cur = word;
    else if (cur.length + 1 + word.length <= max) cur = `${cur} ${word}`;
    else { lines.push(cur); cur = word; }
  });
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

/** The nodes of a tier and the edges between them ('overview' hides advanced nodes and every edge touching one) */
export function visibleGraph(graph: ConditionImpactGraph, tier: ImpactTier): { nodes: ImpactNode[]; edges: ImpactEdge[] } {
  const nodes = tier === 'advanced' ? graph.nodes.slice() : graph.nodes.filter((n) => n.tier === 'overview');
  const ids = new Map<string, true>();
  nodes.forEach((n) => ids.set(n.id, true));
  const edges = graph.edges.filter((e) => ids.has(e.from) && ids.has(e.to) && e.from !== e.to);
  return { nodes, edges };
}

const RELATION_WORDS: Record<ImpactRelation, string> = {
  causes: 'causes',
  contributes: 'contributes to',
  compensates: 'compensates',
  associated: 'is associated with',
  conditional: 'in some circumstances',
};

/**
 * The chart as an ordered outline, for the text alternative: a first line naming where reading starts, then one line
 * per edge ("A → causes (raises) → B (when …; over hours)"), walking breadth-first from the entry nodes.
 */
export function describeGraph(graph: ConditionImpactGraph, tier: ImpactTier, titleOf: (node: ImpactNode) => string = (n) => n.title): string[] {
  const { nodes, edges } = visibleGraph(graph, tier);
  const byId = new Map<string, ImpactNode>();
  nodes.forEach((n) => byId.set(n.id, n));
  const name = (id: string) => { const n = byId.get(id); return n ? titleOf(n) : id; };
  const out = new Map<string, ImpactEdge[]>();
  edges.forEach((e) => { const l = out.get(e.from); if (l) l.push(e); else out.set(e.from, [e]); });
  const line = (e: ImpactEdge) => {
    const extra: string[] = [];
    if (e.qualifiers && e.qualifiers.length) extra.push(e.qualifiers.join('; '));
    if (e.timeScale) extra.push(e.timeScale === 'chronic' ? 'over the long term' : `over ${e.timeScale}`);
    return `${name(e.from)} → ${RELATION_WORDS[e.relation]} (${e.label.replace(/:$/, '')}) → ${name(e.to)}${extra.length ? ` (${extra.join('; ')})` : ''}`;
  };
  const lines: string[] = [];
  const entries = graph.entryNodeIds.filter((id) => byId.has(id));
  if (entries.length) lines.push(`Starts with: ${entries.map(name).join('; ')}`);
  const seen = new Map<string, true>();
  const walk = (start: string[]) => {
    const queue = start.filter((id) => !seen.has(id));
    queue.forEach((id) => seen.set(id, true));
    while (queue.length) {
      const id = queue.shift() as string;
      (out.get(id) ?? []).forEach((e) => {
        lines.push(line(e));
        if (!seen.has(e.to)) { seen.set(e.to, true); queue.push(e.to); }
      });
    }
  };
  walk(entries);
  // anything the entry nodes do not reach (a validated graph has none) still gets said
  nodes.forEach((n) => {
    if (seen.has(n.id)) return;
    if (!(out.get(n.id) ?? []).length) lines.push(`Also shown: ${name(n.id)}`);
    walk([n.id]);
  });
  return lines;
}

/* ------------------------------------------------------------------ internals */

interface Vertex {
  /** index into the visible nodes, or -1 for a waypoint of a long edge */
  nodeIndex: number;
  layer: number;
  /** size across the layer and along the reading direction */
  cs: number;
  ms: number;
  /** centre across the layer */
  c: number;
  group: string;
  /** neighbours in the layer before and after */
  up: number[];
  down: number[];
}

interface Chain {
  edgeIndex: number;
  back: boolean;
  /** vertices from the earlier layer to the later one */
  verts: number[];
  portLo: number;
  portHi: number;
  labelGap: number;
  track: number;
}

/** Weighted least squares for `x` close to `want`, subject to x[i+1] ≥ x[i] (pool adjacent violators) */
function isotonic(want: number[], weight: number[]): number[] {
  const value: number[] = [];
  const total: number[] = [];
  const count: number[] = [];
  for (let i = 0; i < want.length; i++) {
    value.push(want[i]); total.push(weight[i]); count.push(1);
    while (value.length > 1 && value[value.length - 2] > value[value.length - 1]) {
      const v = value.pop() as number; const w = total.pop() as number; const n = count.pop() as number;
      const k = value.length - 1;
      value[k] = (value[k] * total[k] + v * w) / (total[k] + w);
      total[k] += w;
      count[k] += n;
    }
  }
  const out: number[] = [];
  value.forEach((v, k) => { for (let j = 0; j < count[k]; j++) out.push(v); });
  return out;
}

/** eased position across the gap at parameter t of a cubic whose controls sit at the middle of the gap */
const easeCross = (t: number) => t * t * (3 - 2 * t);
/** fraction of the gap covered at parameter t of that cubic */
const easeMain = (t: number) => 1.5 * t * (1 - t) + t * t * t;
function paramAt(fraction: number): number {
  let lo = 0; let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (easeMain(mid) < fraction) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

const round = (v: number) => Math.round(v * 10) / 10;

export function layoutGraph(graph: ConditionImpactGraph, options: LayoutOptions): GraphLayout {
  const { tier, orientation } = options;
  const vertical = orientation === 'vertical';
  const width = Math.max(240, Number.isFinite(options.width) ? options.width : 0);
  const { nodes, edges } = visibleGraph(graph, tier);
  const n = nodes.length;
  if (!n) return { tier, orientation, width: 2 * PAD, height: 2 * PAD, nodes: [], edges: [], layerCount: 0 };

  const indexOf = new Map<string, number>();
  nodes.forEach((node, i) => indexOf.set(node.id, i));
  const from = edges.map((e) => indexOf.get(e.from) as number);
  const to = edges.map((e) => indexOf.get(e.to) as number);
  const outEdges: number[][] = nodes.map(() => []);
  edges.forEach((_, i) => outEdges[from[i]].push(i));

  /* 1 ─ back edges: a depth-first walk from the entry nodes (iterative, so deep graphs cannot overflow the stack) */
  const state: number[] = nodes.map(() => 0); // 0 new · 1 on the walk · 2 done
  const discovered: number[] = nodes.map(() => -1);
  const back: boolean[] = edges.map(() => false);
  let clock = 0;
  const roots: number[] = [];
  graph.entryNodeIds.forEach((id) => { const i = indexOf.get(id); if (i !== undefined) roots.push(i); });
  nodes.forEach((_, i) => roots.push(i));
  roots.forEach((root) => {
    if (state[root]) return;
    const stack: { v: number; next: number }[] = [{ v: root, next: 0 }];
    state[root] = 1; discovered[root] = clock++;
    while (stack.length) {
      const top = stack[stack.length - 1];
      if (top.next >= outEdges[top.v].length) { state[top.v] = 2; stack.pop(); continue; }
      const e = outEdges[top.v][top.next++];
      const w = to[e];
      if (state[w] === 1) back[e] = true;
      else if (state[w] === 0) { state[w] = 1; discovered[w] = clock++; stack.push({ v: w, next: 0 }); }
    }
  });
  // every edge as it is laid out: from the earlier layer (lo) to the later one (hi)
  const lo = edges.map((_, i) => (back[i] ? to[i] : from[i]));
  const hi = edges.map((_, i) => (back[i] ? from[i] : to[i]));

  /* 2 ─ layers: longest path, with a cap on real nodes per layer */
  const perLayer = vertical ? Math.max(1, Math.min(6, Math.floor((width - 2 * PAD + NODE_GAP) / (150 + NODE_GAP)))) : 5;
  const preds: number[][] = nodes.map(() => []);
  const succs: number[][] = nodes.map(() => []);
  edges.forEach((_, i) => { preds[hi[i]].push(lo[i]); succs[lo[i]].push(hi[i]); });
  const waiting = preds.map((p) => p.length);
  const layerOf: number[] = nodes.map(() => 0);
  const filled: number[] = [];
  const ready: number[] = [];
  nodes.forEach((_, i) => { if (!waiting[i]) ready.push(i); });
  const order: number[] = [];
  while (ready.length) {
    // earliest discovered first: the entry nodes, then what follows them
    let pick = 0;
    for (let k = 1; k < ready.length; k++) if (discovered[ready[k]] < discovered[ready[pick]]) pick = k;
    const v = ready.splice(pick, 1)[0];
    order.push(v);
    let layer = 0;
    preds[v].forEach((p) => { layer = Math.max(layer, layerOf[p] + 1); });
    while ((filled[layer] ?? 0) >= perLayer) layer++;
    layerOf[v] = layer;
    filled[layer] = (filled[layer] ?? 0) + 1;
    succs[v].forEach((s) => { if (--waiting[s] === 0) ready.push(s); });
  }
  // a starting node whose effects begin further along sits just before them (shorter edges)
  order.forEach((v) => {
    if (preds[v].length || !succs[v].length) return;
    let target = Infinity;
    succs[v].forEach((s) => { target = Math.min(target, layerOf[s] - 1); });
    for (let layer = target; layer > layerOf[v]; layer--) {
      if ((filled[layer] ?? 0) < perLayer) {
        filled[layerOf[v]]--; layerOf[v] = layer; filled[layer] = (filled[layer] ?? 0) + 1;
        break;
      }
    }
  });
  // close any layer the move emptied
  const used: number[] = [];
  layerOf.forEach((l) => { used[l] = 1; });
  const renumber: number[] = [];
  let layerCount = 0;
  for (let l = 0; l < used.length; l++) if (used[l]) renumber[l] = layerCount++;
  for (let i = 0; i < n; i++) layerOf[i] = renumber[layerOf[i]];

  /* node sizes */
  const M = NODE_METRICS;
  let nodeW: number;
  if (vertical) {
    const avail = width - 2 * PAD;
    nodeW = Math.floor((avail - (perLayer - 1) * NODE_GAP - (perLayer > 1 ? 36 : 0)) / perLayer);
    nodeW = Math.max(perLayer === 1 ? Math.min(avail, 180) : 144, Math.min(210, nodeW));
  } else {
    nodeW = Math.max(150, Math.min(200, Math.floor((width - 2 * PAD - (layerCount - 1) * 120) / layerCount)));
  }
  const titleChars = Math.floor((nodeW - M.stripe - M.padX - M.padRight) / M.charWidth);
  const titleLines = nodes.map((node) => wrapText(node.title, titleChars));
  const nodeH = titleLines.map((l) => M.titleBaseline - 11 + l.length * M.lineHeight + M.padBottom - 3);

  /* 3 ─ vertices: the nodes, plus a waypoint in every layer a long edge passes */
  const verts: Vertex[] = nodes.map((node, i) => ({
    nodeIndex: i, layer: layerOf[i], cs: vertical ? nodeW : nodeH[i], ms: vertical ? nodeH[i] : nodeW, c: 0, group: `s:${node.system}`, up: [], down: [],
  }));
  const layers: number[][] = [];
  for (let l = 0; l < layerCount; l++) layers.push([]);
  nodes.map((_, i) => i).sort((a, b) => discovered[a] - discovered[b]).forEach((i) => layers[layerOf[i]].push(i));
  const chains: Chain[] = edges.map((_, i) => {
    const chain: Chain = { edgeIndex: i, back: back[i], verts: [lo[i]], portLo: 0, portHi: 0, labelGap: 0, track: 0 };
    for (let l = layerOf[lo[i]] + 1; l < layerOf[hi[i]]; l++) {
      verts.push({ nodeIndex: -1, layer: l, cs: WAYPOINT_SIZE, ms: 0, c: 0, group: `w:${verts.length}`, up: [], down: [] });
      layers[l].push(verts.length - 1);
      chain.verts.push(verts.length - 1);
    }
    chain.verts.push(hi[i]);
    for (let k = 1; k < chain.verts.length; k++) {
      verts[chain.verts[k - 1]].down.push(chain.verts[k]);
      verts[chain.verts[k]].up.push(chain.verts[k - 1]);
    }
    return chain;
  });

  /* 4 ─ order within layers: barycenter sweeps, each body system kept together */
  const place: number[] = verts.map(() => 0);
  const index = () => layers.forEach((layer) => layer.forEach((v, k) => { place[v] = k; }));
  const sortLayer = (l: number, side: 'up' | 'down' | 'none') => {
    const layer = layers[l];
    const ref = side === 'up' ? layers[l - 1] : side === 'down' ? layers[l + 1] : undefined;
    const scale = ref && layer.length > 1 ? Math.max(0, ref.length - 1) / (layer.length - 1) : 1;
    const bary = new Map<number, number>();
    layer.forEach((v, k) => {
      const near = side === 'none' ? [] : verts[v][side];
      let sum = 0;
      near.forEach((u) => { sum += place[u]; });
      bary.set(v, near.length ? sum / near.length : k * scale);
    });
    const groupSum = new Map<string, number>();
    const groupSize = new Map<string, number>();
    const groupFirst = new Map<string, number>();
    layer.forEach((v, k) => {
      const g = verts[v].group;
      groupSum.set(g, (groupSum.get(g) ?? 0) + (bary.get(v) as number));
      groupSize.set(g, (groupSize.get(g) ?? 0) + 1);
      if (!groupFirst.has(g)) groupFirst.set(g, k);
    });
    const was = layer.slice();
    layer.sort((a, b) => {
      const ga = verts[a].group; const gb = verts[b].group;
      if (ga !== gb) {
        const d = (groupSum.get(ga) as number) / (groupSize.get(ga) as number) - (groupSum.get(gb) as number) / (groupSize.get(gb) as number);
        return d || (groupFirst.get(ga) as number) - (groupFirst.get(gb) as number);
      }
      return ((bary.get(a) as number) - (bary.get(b) as number)) || was.indexOf(a) - was.indexOf(b);
    });
    layer.forEach((v, k) => { place[v] = k; });
  };
  const crossings = () => {
    let total = 0;
    for (let l = 0; l + 1 < layers.length; l++) {
      const segs: number[][] = [];
      layers[l].forEach((v) => verts[v].down.forEach((w) => segs.push([place[v], place[w]])));
      for (let a = 0; a < segs.length; a++) for (let b = a + 1; b < segs.length; b++) {
        if ((segs[a][0] - segs[b][0]) * (segs[a][1] - segs[b][1]) < 0) total++;
      }
    }
    return total;
  };
  index();
  for (let l = 0; l < layers.length; l++) sortLayer(l, 'none');
  let best = layers.map((layer) => layer.slice());
  let bestCount = crossings();
  for (let sweep = 0; sweep < 14 && bestCount > 0; sweep++) {
    if (sweep % 2 === 0) for (let l = 1; l < layers.length; l++) sortLayer(l, 'up');
    else for (let l = layers.length - 2; l >= 0; l--) sortLayer(l, 'down');
    const count = crossings();
    if (count < bestCount) { bestCount = count; best = layers.map((layer) => layer.slice()); }
  }
  best.forEach((layer, l) => { layers[l] = layer; });
  index();

  /* 5 ─ positions across the layer */
  const gapAfter = (a: number, b: number) => (verts[a].nodeIndex < 0 || verts[b].nodeIndex < 0 ? WAYPOINT_GAP : NODE_GAP);
  const offsets: number[][] = layers.map((layer) => {
    const cum: number[] = [0];
    for (let k = 1; k < layer.length; k++) cum.push(cum[k - 1] + verts[layer[k - 1]].cs / 2 + gapAfter(layer[k - 1], layer[k]) + verts[layer[k]].cs / 2);
    return cum;
  });
  const extentOf = (l: number) => {
    const layer = layers[l];
    return offsets[l][layer.length - 1] + verts[layer[0]].cs / 2 + verts[layer[layer.length - 1]].cs / 2;
  };
  let span = vertical ? width - 2 * PAD : 0;
  for (let l = 0; l < layers.length; l++) span = Math.max(span, extentOf(l));
  layers.forEach((layer, l) => {
    const start = (span - extentOf(l)) / 2 + verts[layer[0]].cs / 2;
    layer.forEach((v, k) => { verts[v].c = start + offsets[l][k]; });
  });
  const align = (l: number, side: 'up' | 'down' | 'both') => {
    const layer = layers[l];
    const cum = offsets[l];
    const want: number[] = [];
    const weight: number[] = [];
    layer.forEach((v, k) => {
      const near = side === 'both' ? verts[v].up.concat(verts[v].down) : verts[v][side];
      let sum = 0; let w = 0;
      near.forEach((u) => {
        // a long edge should run straight: waypoints pull hardest on each other
        const pull = verts[v].nodeIndex < 0 && verts[u].nodeIndex < 0 ? 4 : 1;
        sum += verts[u].c * pull; w += pull;
      });
      want.push((w ? sum / w : verts[v].c) - cum[k]);
      weight.push(w ? (verts[v].nodeIndex < 0 ? 2 : 1) : 0.05);
    });
    const fit = isotonic(want, weight);
    const min = verts[layer[0]].cs / 2;
    const max = span - cum[layer.length - 1] - verts[layer[layer.length - 1]].cs / 2;
    layer.forEach((v, k) => { verts[v].c = Math.min(Math.max(fit[k], min), Math.max(min, max)) + cum[k]; });
  };
  for (let pass = 0; pass < 4; pass++) {
    for (let l = 1; l < layers.length; l++) align(l, 'up');
    for (let l = layers.length - 2; l >= 0; l--) align(l, 'down');
  }
  for (let pass = 0; pass < 2; pass++) for (let l = 0; l < layers.length; l++) align(l, 'both');

  /* ports: edges leaving or entering a node are spread along its side, in the order of where they go */
  const leaving: number[][] = nodes.map(() => []);
  const entering: number[][] = nodes.map(() => []);
  chains.forEach((chain, ci) => { leaving[chain.verts[0]].push(ci); entering[chain.verts[chain.verts.length - 1]].push(ci); });
  const spread = (v: number, list: number[], other: (c: Chain) => number, set: (c: Chain, at: number) => void) => {
    list.sort((a, b) => (verts[other(chains[a])].c - verts[other(chains[b])].c) || a - b);
    const step = list.length > 1 ? Math.min(18, (verts[v].cs - 26) / (list.length - 1)) : 0;
    list.forEach((ci, k) => set(chains[ci], verts[v].c + (k - (list.length - 1) / 2) * step));
  };
  for (let v = 0; v < n; v++) {
    spread(v, leaving[v], (c) => c.verts[1], (c, at) => { c.portLo = at; });
    spread(v, entering[v], (c) => c.verts[c.verts.length - 2], (c, at) => { c.portHi = at; });
  }

  /* 6 ─ labels: one slot per label in a gap between two layers; the gap grows until they fit */
  const L = LABEL_METRICS;
  const labelChars = vertical ? 18 : 15;
  const labels: LayoutEdgeLabel[] = edges.map((e) => {
    const tag = RELATION_TAG[e.relation];
    const lines = wrapText(e.label, labelChars);
    let longest = tag ? tag.length : 0;
    lines.forEach((l) => { longest = Math.max(longest, l.length); });
    return { x: 0, y: 0, w: Math.ceil(longest * L.charWidth + 2 * L.padX), h: (lines.length + (tag ? 1 : 0)) * L.lineHeight + 2 * L.padY, tag, lines };
  });
  const labelCross = (ci: number) => (vertical ? labels[chains[ci].edgeIndex].w : labels[chains[ci].edgeIndex].h);
  const labelMain = (ci: number) => (vertical ? labels[chains[ci].edgeIndex].h : labels[chains[ci].edgeIndex].w);
  const crossIn = (chain: Chain, gap: number): [number, number] => {
    const first = verts[chain.verts[0]].layer;
    const k = gap - first;
    const a = k === 0 ? chain.portLo : verts[chain.verts[k]].c;
    const b = k + 1 === chain.verts.length - 1 ? chain.portHi : verts[chain.verts[k + 1]].c;
    return [a, b];
  };
  const gapCount = Math.max(0, layerCount - 1);
  const inGap: number[][] = [];
  for (let g = 0; g < gapCount; g++) inGap.push([]);
  // short edges have no choice of gap, so they go first; a long edge takes its emptiest gap
  chains.map((_, ci) => ci).sort((a, b) => (chains[a].verts.length - chains[b].verts.length) || a - b).forEach((ci) => {
    const chain = chains[ci];
    const first = verts[chain.verts[0]].layer;
    let pick = first;
    for (let g = first; g < first + chain.verts.length - 1; g++) if (inGap[g].length < inGap[pick].length) pick = g;
    chain.labelGap = pick;
    inGap[pick].push(ci);
  });
  const minGap = vertical ? 46 : 64;
  const gapSize: number[] = [];
  const slotSize: number[] = [];
  const trackCount: number[] = [];
  for (let g = 0; g < gapCount; g++) {
    const list = inGap[g];
    let slot = 0;
    list.forEach((ci) => { slot = Math.max(slot, labelMain(ci)); });
    slot += LABEL_SLOT_GAP;
    list.sort((a, b) => {
      const pa = crossIn(chains[a], g); const pb = crossIn(chains[b], g);
      return (pa[0] + pa[1] - pb[0] - pb[1]) || a - b;
    });
    let tracks = 1;
    for (; tracks <= MAX_TRACKS; tracks++) {
      const size = Math.max(minGap, 2 * LABEL_MARGIN + tracks * slot);
      const taken: number[][][] = [];
      for (let t = 0; t < tracks; t++) taken.push([]);
      let clean = true;
      list.forEach((ci) => {
        const [a, b] = crossIn(chains[ci], g);
        const half = labelCross(ci) / 2;
        let bestTrack = 0; let bestOverlap = Infinity; let bestAt = 0;
        for (let t = 0; t < tracks && bestOverlap > 0; t++) {
          const centre = (size - tracks * slot) / 2 + (t + 0.5) * slot;
          const at = a + (b - a) * easeCross(paramAt(centre / size));
          let overlap = 0;
          taken[t].forEach((box) => { overlap += Math.max(0, Math.min(at + half, box[1]) - Math.max(at - half, box[0]) + 5); });
          if (overlap < bestOverlap) { bestOverlap = overlap; bestTrack = t; bestAt = at; }
        }
        if (bestOverlap > 0) clean = false;
        taken[bestTrack].push([bestAt - half, bestAt + half]);
        chains[ci].track = bestTrack;
      });
      if (clean || tracks === MAX_TRACKS) break;
    }
    trackCount.push(list.length ? tracks : 0);
    slotSize.push(slot);
    gapSize.push(list.length ? Math.max(minGap, 2 * LABEL_MARGIN + tracks * slot) : minGap);
  }

  /* positions along the reading direction */
  const layerStart: number[] = [];
  const layerEnd: number[] = [];
  let cursor = 0;
  layers.forEach((layer, l) => {
    let thick = 0;
    layer.forEach((v) => { thick = Math.max(thick, verts[v].ms); });
    layerStart.push(cursor);
    layerEnd.push(cursor + thick);
    cursor += thick + (l < gapCount ? gapSize[l] : 0);
  });

  /* map (across, along) to the page, then shift everything into view */
  const P = (c: number, m: number): LayoutPoint => (vertical ? { x: c, y: m } : { x: m, y: c });
  let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
  const grow = (x: number, y: number) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); };

  const outNodes: LayoutNode[] = nodes.map((node, i) => {
    const at = P(verts[i].c - verts[i].cs / 2, layerStart[layerOf[i]]);
    grow(at.x, at.y); grow(at.x + nodeW, at.y + nodeH[i]);
    return { id: node.id, node, x: at.x, y: at.y, w: nodeW, h: nodeH[i], layer: layerOf[i], lines: titleLines[i] };
  });

  const outEdgesList: LayoutEdge[] = chains.map((chain) => {
    const i = chain.edgeIndex;
    const e = edges[i];
    const first = chain.verts[0];
    const last = chain.verts[chain.verts.length - 1];
    const pts: LayoutPoint[] = [];
    const lineTo = (c: number, m0: number, m1: number) => {
      if (Math.abs(m1 - m0) < 0.5) return;
      pts.push(P(c, m0 + (m1 - m0) / 3), P(c, m0 + ((m1 - m0) * 2) / 3), P(c, m1));
    };
    let c = chain.portLo;
    pts.push(P(c, layerStart[verts[first].layer] + verts[first].ms));
    lineTo(c, layerStart[verts[first].layer] + verts[first].ms, layerEnd[verts[first].layer]);
    for (let k = 1; k < chain.verts.length; k++) {
      const v = chain.verts[k];
      const l = verts[v].layer;
      const next = v === last ? chain.portHi : verts[v].c;
      const m0 = layerEnd[l - 1]; const m1 = layerStart[l];
      pts.push(P(c, (m0 + m1) / 2), P(next, (m0 + m1) / 2), P(next, m1));
      c = next;
      if (v !== last) lineTo(c, m1, layerEnd[l]);
    }
    if (chain.back) pts.reverse();
    // the label sits on the curve, in its slot of the chosen gap
    const g = chain.labelGap;
    const [a, b] = crossIn(chain, g);
    const size = gapSize[g];
    const centre = (size - trackCount[g] * slotSize[g]) / 2 + (chain.track + 0.5) * slotSize[g];
    const mid = P(a + (b - a) * easeCross(paramAt(centre / size)), layerEnd[g] + centre);
    const label = labels[i];
    label.x = mid.x - label.w / 2;
    label.y = mid.y - label.h / 2;
    grow(label.x, label.y); grow(label.x + label.w, label.y + label.h);
    pts.forEach((p) => grow(p.x, p.y));
    return { key: `${e.from}>${e.to}>${e.relation}`, edge: e, from: e.from, to: e.to, relation: e.relation, back: chain.back, points: pts, d: '', arrow: { x: 0, y: 0, angle: 0 }, label };
  });

  const dx = PAD - minX; const dy = PAD - minY;
  outNodes.forEach((box) => { box.x = round(box.x + dx); box.y = round(box.y + dy); });
  outEdgesList.forEach((edge) => {
    edge.points.forEach((p) => { p.x = round(p.x + dx); p.y = round(p.y + dy); });
    edge.label.x = round(edge.label.x + dx);
    edge.label.y = round(edge.label.y + dy);
    const p = edge.points;
    let d = `M${p[0].x} ${p[0].y}`;
    for (let k = 1; k + 2 < p.length; k += 3) d += `C${p[k].x} ${p[k].y} ${p[k + 1].x} ${p[k + 1].y} ${p[k + 2].x} ${p[k + 2].y}`;
    edge.d = d;
    const tip = p[p.length - 1];
    let prev = tip;
    for (let k = p.length - 2; k >= 0; k--) if (Math.abs(p[k].x - tip.x) + Math.abs(p[k].y - tip.y) > 0.5) { prev = p[k]; break; }
    edge.arrow = { x: tip.x, y: tip.y, angle: Math.round((Math.atan2(tip.y - prev.y, tip.x - prev.x) * 180) / Math.PI) };
  });

  return {
    tier, orientation, width: Math.ceil(maxX - minX + 2 * PAD), height: Math.ceil(maxY - minY + 2 * PAD),
    nodes: outNodes, edges: outEdgesList, layerCount,
  };
}

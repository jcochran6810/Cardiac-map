import { SYSTEM_IDS } from '@/platform/registry/types';
import type { ConditionImpactGraph, ImpactNode } from './types';

const KINDS = ['trigger', 'mechanism', 'compensation', 'finding', 'complication', 'intervention'];
const RELATIONS = ['causes', 'contributes', 'compensates', 'associated', 'conditional'];
const TIMES = ['seconds', 'minutes', 'hours', 'days', 'weeks', 'chronic'];
const REVIEW = ['draft', 'technical-review', 'clinical-review', 'approved', 'retired'];
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface GraphContext {
  /** does this canonical knowledge id exist? */
  knows: (id: string) => boolean;
  /** does this source id exist? */
  source: (id: string) => boolean;
}

/**
 * Every problem with a graph, as sentences (empty = valid). Checks the schema, dangling and duplicate ids, orphan
 * nodes, unknown systems, review states, citations and linked content. Cycles are allowed (feedback loops are real);
 * every node must still be reachable from an entry node.
 */
export function validateGraph(g: ConditionImpactGraph, ctx: GraphContext): string[] {
  const out: string[] = [];
  const bad = (m: string) => out.push(`${g.graphId ?? '(no id)'}: ${m}`);
  if (g.graphId !== `impact.${g.conditionId}`) bad(`graphId must be "impact.${g.conditionId}"`);
  if (!ctx.knows(g.conditionId)) bad(`unknown condition "${g.conditionId}"`);
  if (!Number.isInteger(g.version) || g.version < 1) bad('version must be a positive integer');
  if (!REVIEW.includes(g.reviewStatus)) bad(`unsupported review status "${g.reviewStatus}"`);
  if (!g.population?.trim()) bad('population is missing');
  if (!g.sourceRefs?.length) bad('a graph needs at least one source');
  for (const s of g.sourceRefs ?? []) if (!ctx.source(s)) bad(`unknown source "${s}"`);
  if ((g.accessibleSummary ?? '').trim().length < 80) bad('accessibleSummary must tell the pathway in words (80+ characters)');
  if (!g.nodes?.length) { bad('no nodes'); return out; }

  const byId = new Map<string, ImpactNode>();
  for (const n of g.nodes) {
    if (!KEBAB.test(n.id)) bad(`node id "${n.id}" is not kebab-case`);
    if (byId.has(n.id)) bad(`duplicate node "${n.id}"`);
    byId.set(n.id, n);
    if (!(SYSTEM_IDS as readonly string[]).includes(n.system)) bad(`node "${n.id}": unknown system "${n.system}"`);
    if (!KINDS.includes(n.kind)) bad(`node "${n.id}": unknown kind "${n.kind}"`);
    if (n.tier !== 'overview' && n.tier !== 'advanced') bad(`node "${n.id}": tier must be overview or advanced`);
    if (!n.title?.trim() || n.title.length > 60) bad(`node "${n.id}": title missing or over 60 characters`);
    if ((n.plain ?? '').trim().length < 20) bad(`node "${n.id}": plain explanation missing`);
    for (const r of n.refs ?? []) if (!ctx.knows(r)) bad(`node "${n.id}": linked content "${r}" does not exist`);
    for (const s of n.sources ?? []) if (!ctx.source(s)) bad(`node "${n.id}": unknown source "${s}"`);
  }
  if (!g.entryNodeIds?.length) bad('no entry node');
  for (const e of g.entryNodeIds ?? []) {
    if (!byId.has(e)) bad(`entry node "${e}" does not exist`);
    else if (byId.get(e)!.tier !== 'overview') bad(`entry node "${e}" must be in the overview`);
  }

  const seen = new Set<string>();
  const next = new Map<string, string[]>();
  const nextOverview = new Map<string, string[]>();
  for (const e of g.edges ?? []) {
    const key = `${e.from}>${e.to}>${e.relation}`;
    if (seen.has(key)) bad(`duplicate edge ${key}`);
    seen.add(key);
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a) bad(`edge from unknown node "${e.from}"`);
    if (!b) bad(`edge to unknown node "${e.to}"`);
    if (e.from === e.to) bad(`edge "${e.from}" points at itself`);
    if (!RELATIONS.includes(e.relation)) bad(`edge ${key}: unknown relation`);
    if (!e.label?.trim() || e.label.length > 48) bad(`edge ${key}: label missing or over 48 characters`);
    if (e.relation === 'conditional' && !e.qualifiers?.length) bad(`edge ${key}: a conditional edge must say when (qualifiers)`);
    if (e.timeScale && !TIMES.includes(e.timeScale)) bad(`edge ${key}: unknown time scale`);
    for (const s of e.sources ?? []) if (!ctx.source(s)) bad(`edge ${key}: unknown source "${s}"`);
    if (a && b) {
      (next.get(e.from) ?? next.set(e.from, []).get(e.from)!).push(e.to);
      if (a.tier === 'overview' && b.tier === 'overview') (nextOverview.get(e.from) ?? nextOverview.set(e.from, []).get(e.from)!).push(e.to);
    }
  }
  // every node is reachable from an entry (no orphans) — and the overview stands on its own
  const reach = (edges: Map<string, string[]>) => {
    const got = new Set<string>(g.entryNodeIds?.filter((e) => byId.has(e)));
    const todo = Array.from(got);
    while (todo.length) for (const t of edges.get(todo.pop()!) ?? []) if (!got.has(t)) { got.add(t); todo.push(t); }
    return got;
  };
  const all = reach(next);
  const overview = reach(nextOverview);
  for (const n of g.nodes) {
    if (!all.has(n.id)) bad(`node "${n.id}" is not reachable from an entry node`);
    else if (n.tier === 'overview' && !overview.has(n.id)) bad(`overview node "${n.id}" is only reachable through advanced nodes`);
  }
  const systems = new Set(g.nodes.map((n) => n.system));
  if (systems.size < 2 && !g.localizedReason?.trim()) bad('a graph within one system must give localizedReason (why no systemic branches)');
  return out;
}

/** Systems a graph touches, the primary site (the first entry node's system) first */
export function systemsOf(g: ConditionImpactGraph): string[] {
  const first = g.nodes.find((n) => n.id === g.entryNodeIds[0])?.system;
  const rest = Array.from(new Set<string>(g.nodes.map((n) => n.system))).filter((s) => s !== first);
  return first ? [first, ...rest] : rest;
}

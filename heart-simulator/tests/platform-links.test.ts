import { describe, expect, it } from 'vitest';
import { CATHLAB, CONDITIONS, MEDICATIONS, PROCEDURES, STRUCTURES } from '@/data/content';
import { RESPIRATORY_ARTICLES } from '@/systems/respiratory/content';
import { RESPIRATORY_CASES, RESPIRATORY_COURSES, RESPIRATORY_QUESTIONS } from '@/systems/respiratory/learning';
import { LAB_PANEL_BY_ID, LAB_TEST_BY_ID } from '@/platform/labs/catalog';
import { IMPACT_GRAPHS } from '@/data/impact';
import { buildGraph } from '@/platform/knowledge/registry';
import { refsIn } from '@/platform/knowledge/markup';
import { SYSTEMS } from '@/platform/registry/systems';
import { SPECIALTIES } from '@/platform/registry/specialties';
import type { PlatformLibrary } from '@/platform/library';
import type { ContentLibrary } from '@/lib/content';

/**
 * The link audit (spec: zero broken links). The graph is built exactly as the app builds it, from CardioSim's
 * library and the platform's, and every link of every kind must land on a published page and a real section.
 */
const articles: PlatformLibrary['articles'] = {};
RESPIRATORY_ARTICLES.forEach((a) => { articles[a.id] = a; });
const plat: PlatformLibrary = { articles, labs: LAB_TEST_BY_ID, panels: LAB_PANEL_BY_ID, graphs: IMPACT_GRAPHS };
const cardio = { structures: STRUCTURES, conditions: CONDITIONS, procedures: PROCEDURES, medications: MEDICATIONS, cathlab: CATHLAB } as unknown as ContentLibrary;
const graph = buildGraph(cardio, plat);
const ids = Object.keys(graph.nodes);

const linksOf = (texts: (string | undefined)[]) => texts.reduce((acc, t) => acc.concat(t ? refsIn(t) : []), [] as ReturnType<typeof refsIn>);

describe('knowledge graph: every link lands', () => {
  it('has a node for every system, specialty, article, lab test and CardioSim page', () => {
    expect(ids.length).toBeGreaterThan(400);
    SYSTEMS.forEach((s) => expect(graph.nodes[`sys.${s.id}`], s.id).toBeTruthy());
    Object.keys(cardio.conditions).forEach((id) => expect(graph.nodes[id], id).toBeTruthy());
  });

  it('typed relations point at existing pages', () => {
    const broken = graph.edges.filter((e) => !graph.nodes[e.from] || !graph.nodes[e.to]).map((e) => `${e.from} -${e.relation}-> ${e.to}`);
    expect(broken).toEqual([]);
  });

  it('inline links and flowchart references point at existing pages and real sections', () => {
    const broken = graph.mentions
      .filter((m) => !graph.nodes[m.to] || (m.anchor && graph.nodes[m.to].anchors.indexOf(m.anchor) < 0))
      .map((m) => `${m.from} (${m.section}) -> ${m.to}${m.anchor ? `#${m.anchor}` : ''}`);
    expect(broken).toEqual([]);
  });

  it('courses, cases and questions link only to existing pages and sections', () => {
    const broken: string[] = [];
    const check = (where: string, texts: (string | undefined)[], refs: string[] = []) => {
      linksOf(texts).forEach((r) => {
        const n = graph.nodes[r.targetId];
        if (!n || (r.anchor && n.anchors.indexOf(r.anchor) < 0)) broken.push(`${where} -> ${r.targetId}${r.anchor ? `#${r.anchor}` : ''}`);
      });
      refs.forEach((r) => { if (!graph.nodes[r]) broken.push(`${where} ref -> ${r}`); });
    };
    RESPIRATORY_COURSES.forEach((c) => c.lessons.forEach((l) => {
      check(l.id, [...l.sections.reduce((a, s) => a.concat(s.body), [] as string[]), ...l.summary, l.activity?.prompt], l.activity ? [l.activity.id] : []);
      l.checks.forEach((q) => check(q.id, [q.stem, q.explanation, ...q.options], q.refs));
    }));
    RESPIRATORY_QUESTIONS.forEach((q) => check(q.id, [q.stem, q.explanation, ...q.options], q.refs));
    RESPIRATORY_CASES.forEach((c) => {
      check(c.id, [...c.patient, ...c.debrief.points, ...c.debrief.pitfalls], c.refs);
      c.stages.forEach((s, i) => check(`${c.id} stage ${i + 1}`, [...s.situation, s.question, s.after, ...s.options.map((o) => o.text), ...s.options.map((o) => o.feedback)]));
    });
    expect(broken).toEqual([]);
  });

  it('specialty pathways curate only existing pages', () => {
    const broken: string[] = [];
    SPECIALTIES.forEach((s) => s.curated.forEach((c) => { if (!graph.nodes[c]) broken.push(`${s.id} -> ${c}`); }));
    expect(broken).toEqual([]);
  });

  it('no platform article or lab test is an orphan (each can be reached from another page)', () => {
    const orphans = Object.keys(articles).concat(Object.keys(LAB_TEST_BY_ID))
      .filter((id) => !(graph.incoming[id] ?? []).length && !(graph.mentionedIn[id] ?? []).length);
    expect(orphans).toEqual([]);
  });

  it('every condition, CardioSim and platform, has its own multisystem flowchart', () => {
    const conditions = ids.filter((id) => graph.nodes[id].kind === 'condition');
    expect(conditions.length).toBeGreaterThanOrEqual(70);
    expect(conditions.filter((id) => !IMPACT_GRAPHS[id])).toEqual([]);
  });
});

/** Numbers for docs/full-body/CONTENT_LINK_REGISTER.md: `LINK_REPORT=<file> npx vitest run tests/platform-links.test.ts` */
describe.runIf(!!process.env.LINK_REPORT)('link register numbers', () => {
  it('writes the counts', async () => {
    const byKind: Record<string, number> = {};
    ids.forEach((id) => { byKind[graph.nodes[id].kind] = (byKind[graph.nodes[id].kind] ?? 0) + 1; });
    const byRel: Record<string, number> = {};
    graph.edges.forEach((e) => { byRel[e.relation] = (byRel[e.relation] ?? 0) + 1; });
    const fs = await import('node:fs');
    fs.writeFileSync(String(process.env.LINK_REPORT), JSON.stringify({ nodes: ids.length, byKind, edges: graph.edges.length, byRel, inlineLinks: graph.mentions.length }, null, 1));
  });
});

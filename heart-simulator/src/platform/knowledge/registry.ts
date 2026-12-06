/**
 * The knowledge graph, built from the content itself (never a second copy of it): one node per canonical concept,
 * typed edges from each page's relations, and a "mentioned in" index from every inline link — the backlinks.
 * Pure functions: the app builds the graph once both libraries are loaded; the tests build it to audit links.
 */
import type { ContentLibrary } from '@/lib/content';
import type { PlatformLibrary } from '@/platform/library';
import type { SystemId } from '@/platform/registry/types';
import { SYSTEMS } from '@/platform/registry/systems';
import { SPECIALTIES } from '@/platform/registry/specialties';
import { TOOLS } from '@/platform/knowledge/tools';
import { refsIn } from './markup';
import type { ConceptKind, KnowledgeEdge, KnowledgeNode, Relation } from './types';

export interface Mention { from: string; to: string; anchor?: string; section: string }

export interface KnowledgeGraph {
  nodes: Record<string, KnowledgeNode>;
  edges: KnowledgeEdge[];
  mentions: Mention[];
  /** texts of each node by section id, for the link audit and the mention index */
  outgoing: Record<string, KnowledgeEdge[]>;
  incoming: Record<string, KnowledgeEdge[]>;
  mentionedIn: Record<string, Mention[]>;
}

type CardioLib = Pick<ContentLibrary, 'structures' | 'conditions' | 'procedures' | 'medications' | 'cathlab'>;

const node = (
  id: string, kind: ConceptKind, title: string, summary: string, home: KnowledgeNode['home'], systemIds: SystemId[],
  aliases: string[] = [], anchors: string[] = [], review: KnowledgeNode['review'] = 'draft', specialtyIds: string[] = [],
): KnowledgeNode => ({ id, kind, title, summary, home, systemIds, aliases, anchors, review, specialtyIds, publicationStatus: 'published' });

/** Section texts of a platform page (article or lab), by anchor */
export function sectionsOf(plat: PlatformLibrary, id: string): { id: string; title: string; body: string[] }[] {
  const a = plat.articles[id];
  if (a) return a.sections;
  const t = plat.labs[id];
  if (t) {
    const s = (sid: string, title: string, body?: string[]) => (body && body.length ? [{ id: sid, title, body }] : []);
    return [
      ...s('indications', 'When it is ordered', t.indications), ...s('preanalytical', 'Collecting the sample', t.preanalytical),
      ...s('high', 'When it is high', t.high), ...s('low', 'When it is low', t.low), ...s('abnormal', 'Abnormal results', t.abnormal),
      ...s('interferences', 'Interferences', t.interferences), ...s('limitations', 'Limits of the test', t.limitations),
      ...s('context', 'Reading it in context', t.context), ...s('trends', 'Trends over time', t.trends),
      ...s('limits', 'Decision limits', (t.limits ?? []).map((l) => `${l.kind}: ${l.text}`)),
    ];
  }
  return [];
}

export const LAB_ANCHORS = ['indications', 'preanalytical', 'high', 'low', 'abnormal', 'interferences', 'limitations', 'context', 'trends', 'limits', 'intervals', 'units'];

export function buildGraph(cardio: CardioLib | null, plat: PlatformLibrary | null): KnowledgeGraph {
  const nodes: Record<string, KnowledgeNode> = {};
  const edges: KnowledgeEdge[] = [];
  const mentions: Mention[] = [];
  const add = (n: KnowledgeNode) => { nodes[n.id] = n; };
  const edge = (from: string, to: string, relation: Relation, context?: string, sourceIds: string[] = [], qualifiers?: string[]) => {
    if (from !== to) edges.push({ from, to, relation, context, qualifiers, sourceIds, reviewStatus: 'draft' });
  };

  SYSTEMS.forEach((s) => add(node(`sys.${s.id}`, 'system', s.label, s.description, 'system', [s.id], [s.short, s.module, ...s.aliases], [], s.readiness === 'released' ? 'approved' : 'draft')));
  SPECIALTIES.forEach((s) => {
    add(node(s.id, 'specialty', s.name, s.description, 'specialty', s.systems, s.aliases));
    s.curated.forEach((to) => edge(s.id, to, 'teaches', `part of the ${s.name} pathway`));
  });
  TOOLS.forEach((t) => add(node(t.id, 'tool', t.title, t.summary, 'tool', t.systems, t.aliases)));

  if (cardio) {
    // CardioSim's library was reviewed and released with the app before this platform existed
    const cv: SystemId[] = ['cardiovascular'];
    Object.values(cardio.structures).forEach((s) => {
      add(node(s.id, 'anatomy', s.name, s.summary, 'cardio', cv, s.synonyms, [], 'approved'));
      s.relatedConditions.forEach((c) => edge(s.id, c, 'see-also', 'a condition of this structure'));
      s.relatedProcedures.forEach((p) => edge(s.id, p, 'see-also', 'a procedure on this structure'));
    });
    Object.values(cardio.conditions).forEach((c) => {
      add(node(c.id, 'condition', c.name, c.summary, 'cardio', cv, c.synonyms, ['multisystem-effects'], 'approved'));
      c.affectedStructures.forEach((s) => edge(c.id, s, 'located-in', 'a structure it involves'));
      c.relatedProcedures.forEach((p) => edge(p, c.id, 'treats', 'used in its diagnosis or treatment'));
      c.relatedMedications.forEach((m) => edge(m, c.id, 'treats', 'a drug used in its care'));
    });
    Object.values(cardio.procedures).forEach((p) => {
      add(node(p.id, 'procedure', p.name, p.summary, 'cardio', cv, [], [], 'approved'));
      p.relatedConditions.forEach((c) => edge(p.id, c, 'used-in', 'a condition it is used for'));
    });
    Object.values(cardio.medications).forEach((m) => {
      add(node(m.id, 'drug', m.name, m.summary, 'cardio', cv, [...m.brandNames, m.drugClass], [], 'approved'));
      m.relatedConditions.forEach((c) => edge(m.id, c, 'used-in', 'a condition it is used for'));
    });
    Object.values(cardio.cathlab).forEach((c) => {
      add(node(c.id, 'device', c.name, c.summary, 'cardio', cv, c.synonyms ?? [], [], 'approved'));
      (c.related ?? []).forEach((r) => edge(c.id, r, 'see-also'));
    });
  }

  if (plat) {
    Object.values(plat.articles).forEach((a) => {
      add(node(a.id, a.kind, a.title, a.summary, 'article', a.systemIds, a.aliases, [...a.sections.map((s) => s.id), ...(a.kind === 'condition' ? ['multisystem-effects'] : [])], a.review, a.specialtyIds ?? []));
      a.relations.forEach((r) => edge(a.id, r.to, r.relation, r.context, r.sourceIds ?? a.sources, r.qualifiers));
      a.sections.forEach((s) => s.body.forEach((line) => refsIn(line).forEach((r) => mentions.push({ from: a.id, to: r.targetId, anchor: r.anchor, section: s.id }))));
      (a.redFlags ?? []).forEach((line) => refsIn(line).forEach((r) => mentions.push({ from: a.id, to: r.targetId, anchor: r.anchor, section: 'red-flags' })));
    });
    Object.values(plat.labs).forEach((t) => {
      add(node(t.id, 'lab', t.name, t.summary, 'lab', t.systemIds, t.aliases, LAB_ANCHORS, t.review));
      t.related.forEach((r) => edge(t.id, r, 'see-also', 'read together with it', t.sourceIds));
      sectionsOf(plat, t.id).forEach((s) => s.body.forEach((line) => refsIn(line).forEach((r) => mentions.push({ from: t.id, to: r.targetId, anchor: r.anchor, section: s.id }))));
    });
    Object.values(plat.panels).forEach((p) => {
      add(node(p.id, 'lab', p.name, p.summary, 'lab', ['hematology-labs'], p.aliases, [], p.review));
      p.tests.forEach((t) => edge(t, p.id, 'part-of', `reported in the ${p.name}`, p.sourceIds));
    });
    Object.values(plat.graphs).forEach((g) => {
      g.nodes.forEach((n) => (n.refs ?? []).forEach((to) => { if (to !== g.conditionId) mentions.push({ from: g.conditionId, to, section: 'multisystem-effects' }); }));
    });
  }

  const outgoing: Record<string, KnowledgeEdge[]> = {};
  const incoming: Record<string, KnowledgeEdge[]> = {};
  const mentionedIn: Record<string, Mention[]> = {};
  const seen: Record<string, true> = {};
  const kept: KnowledgeEdge[] = [];
  edges.forEach((e) => {
    const key = `${e.from}>${e.relation}>${e.to}`;
    if (seen[key]) return;
    seen[key] = true;
    kept.push(e);
    (outgoing[e.from] = outgoing[e.from] ?? []).push(e);
    (incoming[e.to] = incoming[e.to] ?? []).push(e);
  });
  const seenM: Record<string, true> = {};
  mentions.forEach((m) => {
    const key = `${m.from}>${m.to}`;
    if (m.from === m.to || seenM[key]) return;
    seenM[key] = true;
    (mentionedIn[m.to] = mentionedIn[m.to] ?? []).push(m);
  });
  return { nodes, edges: kept, mentions, outgoing, incoming, mentionedIn };
}

/** How a relation reads from each end. The inverse wording never states a new medical claim. */
export const RELATION_LABEL: Record<Relation, { out: string; in: string }> = {
  causes: { out: 'Causes', in: 'Caused by' },
  'may-cause': { out: 'Can cause', in: 'Can result from' },
  'complication-of': { out: 'A complication of', in: 'Complications' },
  'associated-with': { out: 'Associated with', in: 'Associated with' },
  'differential-of': { out: 'Can look like', in: 'Can look like' },
  suggests: { out: 'One possible cause', in: 'Findings that can point to it' },
  treats: { out: 'Used in the care of', in: 'Treatments and procedures' },
  'contraindicated-in': { out: 'Avoid or use with caution in', in: 'Treatments to avoid or use with caution' },
  measures: { out: 'Measures', in: 'Measured by' },
  monitors: { out: 'Monitors', in: 'Monitored with' },
  'compensates-for': { out: 'Compensates for', in: 'Compensated by' },
  'part-of': { out: 'Part of', in: 'Includes' },
  supplies: { out: 'Supplies', in: 'Supplied by' },
  'located-in': { out: 'Involves', in: 'Conditions and pages that involve it' },
  'prerequisite-of': { out: 'Learn this before', in: 'Learn first' },
  teaches: { out: 'Teaches', in: 'Taught in' },
  'used-in': { out: 'Used in', in: 'Uses' },
  'see-also': { out: 'See also', in: 'Also referred to from' },
};

export const KIND_LABEL: Record<ConceptKind, string> = {
  condition: 'Condition', anatomy: 'Anatomy', physiology: 'Physiology', finding: 'Sign or symptom', lab: 'Lab test', drug: 'Medication',
  procedure: 'Procedure or test', device: 'Equipment', lesson: 'Lesson', case: 'Case', tool: 'Interactive tool', glossary: 'Glossary',
  specialty: 'Specialty pathway', system: 'Body system',
};

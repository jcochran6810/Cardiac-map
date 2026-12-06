import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import type { KnowledgeNode } from '@/platform/knowledge/types';

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Search every canonical page on the platform (systems, specialties, tools, articles, lab tests and CardioSim's
 * library) by title and alias. Best first: exact title, title prefix, word prefix, alias, then anywhere in the title.
 */
export function searchNodes(graph: KnowledgeGraph, query: string, limit = 12): KnowledgeNode[] {
  const q = norm(query);
  if (q.length < 2) return [];
  const scored: { n: KnowledgeNode; s: number }[] = [];
  Object.keys(graph.nodes).forEach((id) => {
    const n = graph.nodes[id];
    const title = norm(n.title);
    let s = 0;
    if (title === q) s = 100;
    else if (title.indexOf(q) === 0) s = 80;
    else if (` ${title}`.indexOf(` ${q}`) >= 0) s = 60;
    else {
      const aliases = n.aliases.map(norm);
      if (aliases.indexOf(q) >= 0) s = 70;
      else if (aliases.some((a) => ` ${a}`.indexOf(` ${q}`) >= 0)) s = 50;
      else if (title.indexOf(q) >= 0) s = 30;
    }
    if (s) scored.push({ n, s: s - Math.min(title.length, 40) / 100 });
  });
  scored.sort((a, b) => b.s - a.s || a.n.title.localeCompare(b.n.title));
  return scored.slice(0, limit).map((x) => x.n);
}

import { SYSTEM_IDS, PLATFORM_ROLES } from '@/platform/registry/types';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { ANATOMY_SECTIONS, CONDITION_SECTIONS, DRUG_SECTIONS, FINDING_SECTIONS, PHYSIOLOGY_SECTIONS, PROCEDURE_SECTIONS, type Article } from './types';

const REQUIRED: Record<Article['kind'], readonly string[]> = {
  condition: CONDITION_SECTIONS, anatomy: ANATOMY_SECTIONS, physiology: PHYSIOLOGY_SECTIONS, drug: DRUG_SECTIONS,
  procedure: PROCEDURE_SECTIONS, device: PROCEDURE_SECTIONS, finding: FINDING_SECTIONS,
};
const PREFIX: Record<Article['kind'], string> = { condition: 'cond.', anatomy: 'anat.', physiology: 'phys.', drug: 'drug.', procedure: 'proc.', device: 'dev.', finding: 'find.' };
const RELATIONS = ['causes', 'may-cause', 'complication-of', 'associated-with', 'differential-of', 'suggests', 'treats', 'contraindicated-in', 'measures', 'monitors', 'compensates-for', 'part-of', 'supplies', 'located-in', 'prerequisite-of', 'teaches', 'used-in', 'see-also'];
const ROLES = PLATFORM_ROLES.map((r) => r.id as string);

export interface ContentContext { knows: (id: string) => boolean; source: (id: string) => boolean }

/** Every problem with an article, as sentences (empty = valid) */
export function validateArticle(a: Article, ctx: ContentContext): string[] {
  const out: string[] = [];
  const bad = (m: string) => out.push(`${a.id}: ${m}`);
  if (!REQUIRED[a.kind]) { bad(`unknown kind "${a.kind}"`); return out; }
  if (!a.id.startsWith(PREFIX[a.kind])) bad(`a ${a.kind} id starts with "${PREFIX[a.kind]}"`);
  if (!a.title?.trim()) bad('no title');
  if (!a.group?.trim()) bad('no group');
  if ((a.summary ?? '').length < 40 || a.summary.length > 320) bad('summary must be 40–320 characters (it is the link preview)');
  if (a.summary.includes('[[')) bad('the summary is plain text (no links)');
  if (!a.systemIds?.length) bad('no system');
  for (const s of a.systemIds ?? []) if (!(SYSTEM_IDS as readonly string[]).includes(s)) bad(`unknown system "${s}"`);
  if (!a.sources?.length) bad('no sources');
  for (const s of a.sources ?? []) if (!ctx.source(s)) bad(`unknown source "${s}"`);
  if (a.review !== 'draft' && a.review !== 'technical-review') bad('review can only be draft or technical-review until a qualified reviewer is recorded');
  const ids = a.sections.map((s) => s.id);
  for (const need of REQUIRED[a.kind]) if (!ids.includes(need)) bad(`missing section "${need}"`);
  if (new Set(ids).size !== ids.length) bad('duplicate section ids');
  const texts: [string, string][] = [];
  for (const s of a.sections) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.id)) bad(`section id "${s.id}" is not kebab-case`);
    if (!s.body?.length) bad(`section "${s.id}" is empty`);
    for (const b of s.body ?? []) texts.push([`section ${s.id}`, b]);
  }
  for (const f of a.redFlags ?? []) texts.push(['red flags', f]);
  for (const [role, note] of Object.entries(a.roleNotes ?? {})) {
    if (!ROLES.includes(role)) bad(`unknown role "${role}"`);
    texts.push([`role note ${role}`, note ?? '']);
  }
  let links = 0;
  for (const [where, text] of texts) {
    for (const e of markupErrors(text)) bad(`${where}: ${e}`);
    for (const r of refsIn(text)) {
      links++;
      if (r.targetId === a.id) bad(`${where}: links to itself`);
      else if (!ctx.knows(r.targetId)) bad(`${where}: link to unknown id "${r.targetId}"`);
    }
  }
  if (links < 3) bad('fewer than 3 inline links: link the pertinent concepts where they are first mentioned');
  const seen = new Set<string>();
  for (const r of a.relations ?? []) {
    if (!RELATIONS.includes(r.relation)) bad(`unknown relation "${r.relation}"`);
    if (r.to === a.id) bad('a relation points at the article itself');
    else if (!ctx.knows(r.to)) bad(`relation to unknown id "${r.to}"`);
    const k = `${r.to}>${r.relation}`;
    if (seen.has(k)) bad(`duplicate relation ${k}`);
    seen.add(k);
    for (const s of r.sourceIds ?? []) if (!ctx.source(s)) bad(`relation ${k}: unknown source "${s}"`);
  }
  if (!a.relations?.length) bad('no typed relations');
  return out;
}

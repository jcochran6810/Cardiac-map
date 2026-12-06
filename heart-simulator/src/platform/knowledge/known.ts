/**
 * Every canonical id that exists, old and new, as static lists — so a link can be checked without loading content.
 * (The cath lab catalog's ids are not a static list: knownId accepts them from the loaded catalog in tests, and by
 * their 'cl-' prefix here.)
 */
import { CONDITION_IDS, MEDICATION_IDS, PROCEDURE_IDS, STRUCTURE_IDS } from '@/types/content';
import { SYSTEM_IDS } from '@/platform/registry/types';
import { LAB_PANEL_IDS, LAB_TEST_IDS, RESPIRATORY_ARTICLE_IDS, TOOL_IDS } from './ids';
import { PLANS } from '@/systems/plans';
import type { ConceptKind } from './types';

const sets: [ConceptKind, readonly string[]][] = [
  ['anatomy', STRUCTURE_IDS], ['condition', CONDITION_IDS], ['procedure', PROCEDURE_IDS], ['drug', MEDICATION_IDS],
  ['lab', LAB_TEST_IDS], ['lab', LAB_PANEL_IDS], ['tool', TOOL_IDS], ['system', SYSTEM_IDS.map((s) => `sys.${s}`)],
];
const KIND_BY_PREFIX: Record<string, ConceptKind> = {
  cond: 'condition', anat: 'anatomy', phys: 'physiology', find: 'finding', drug: 'drug', proc: 'procedure', dev: 'device',
  lab: 'lab', panel: 'lab', tool: 'tool', sys: 'system', spec: 'specialty',
};
const STATIC = new Map<string, ConceptKind>();
for (const [kind, ids] of sets) for (const id of ids) STATIC.set(id, kind);
for (const id of RESPIRATORY_ARTICLE_IDS) STATIC.set(id, KIND_BY_PREFIX[id.split('.')[0]]);
// the planned modules: their ids exist from the day they are planned, so pages can link before the target is written
PLANS.forEach((plan) => {
  plan.articles.forEach((a) => STATIC.set(a.id, KIND_BY_PREFIX[a.id.split('.')[0]]));
  plan.tools.forEach((t) => STATIC.set(t.id, 'tool'));
});

/** The kind of a canonical id, or null when no such id is registered */
export function kindOfId(id: string): ConceptKind | null {
  return STATIC.get(id) ?? (/^cl-[a-z0-9-]+$/.test(id) ? 'device' : /^spec\.[a-z0-9-]+$/.test(id) ? 'specialty' : null);
}
export const knownId = (id: string): boolean => kindOfId(id) !== null;
/** every statically registered id */
export const allStaticIds = (): string[] => Array.from(STATIC.keys());

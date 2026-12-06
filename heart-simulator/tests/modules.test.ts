import { describe, expect, it } from 'vitest';
import { BUILT } from '@/systems/all';
import { PLANS } from '@/systems/plans';
import { TOOL_LOADERS } from '@/systems/modules';
import { COMPLETE_MODULES } from '@/platform/modules/complete';
import { SYSTEM_BY_ID } from '@/platform/registry/systems';
import { validateArticle } from '@/platform/content/validate';
import { validateGraph } from '@/platform/impact/validate';
import { validateCase, validateCourse, validateQuestion } from '@/platform/learning/validate';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import { CATHLAB } from '@/data/content/cathlab';
import { TOOLS } from '@/platform/knowledge/tools';
import { RESPIRATORY_ARTICLE_IDS } from '@/platform/knowledge/ids';

const ctx = { knows: (id: string) => (id.startsWith('cl-') ? !!CATHLAB[id] : knownId(id)), source: (id: string) => !!SOURCE_BY_ID[id] };
const dup = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);
const PREFIX_KIND: Record<string, string> = { anat: 'anatomy', phys: 'physiology', find: 'finding', cond: 'condition', proc: 'procedure', dev: 'device', drug: 'drug' };

describe('module plans', () => {
  it('ids are unique across every module and the older content', () => {
    const ids = PLANS.reduce((acc, p) => acc.concat(p.articles.map((a) => a.id), p.tools.map((t) => t.id), p.courses.map((c) => c.id), p.cases.map((c) => c.id)), [] as string[]);
    expect(dup(ids)).toEqual([]);
    expect(ids.filter((id) => (RESPIRATORY_ARTICLE_IDS as readonly string[]).indexOf(id) >= 0)).toEqual([]);
    expect(dup(TOOLS.map((t) => t.id))).toEqual([]);
  });
  it('ids are well formed and match their kind', () => {
    const bad: string[] = [];
    PLANS.forEach((p) => {
      p.articles.forEach((a) => { if (!/^[a-z]+\.[a-z0-9-]+$/.test(a.id) || PREFIX_KIND[a.id.split('.')[0]] !== a.kind) bad.push(a.id); });
      p.tools.forEach((t) => { if (!/^tool\.[a-z0-9-]+$/.test(t.id) || !TOOL_LOADERS[t.id]) bad.push(t.id); });
      p.courses.forEach((c) => { if (c.id.indexOf(`${p.system}.course.`) !== 0 || c.lessons.length < 4 || c.lessons.length > 8) bad.push(c.id); });
      p.cases.forEach((c) => { if (c.id.indexOf(`${p.system}.case.`) !== 0) bad.push(c.id); });
    });
    expect(bad).toEqual([]);
  });
  it('every plan meets the floor: 25 conditions, 15 procedure / device topics, 6 courses, 10 cases, 3 tools', () => {
    const short: string[] = [];
    PLANS.forEach((p) => {
      const n = (k: string) => p.articles.filter((a) => a.kind === k).length;
      if (n('condition') < 25) short.push(`${p.system}: ${n('condition')} conditions`);
      if (n('procedure') + n('device') < 15) short.push(`${p.system}: ${n('procedure') + n('device')} procedures and devices`);
      if (p.courses.length < 6) short.push(`${p.system}: ${p.courses.length} courses`);
      if (p.cases.length < 10) short.push(`${p.system}: ${p.cases.length} cases`);
      if (p.tools.length < 3) short.push(`${p.system}: ${p.tools.length} tools`);
    });
    expect(short).toEqual([]);
  });
});

BUILT.forEach((m) => {
  const plan = PLANS.filter((p) => p.system === m.system)[0];
  const complete = COMPLETE_MODULES.indexOf(plan.system) >= 0;
  describe(`module ${m.system}`, () => {
    it('writes only planned pages, each once, each valid', () => {
      const planned = plan.articles.map((a) => a.id);
      expect(dup(m.articles.map((a) => a.id))).toEqual([]);
      expect(m.articles.map((a) => a.id).filter((id) => planned.indexOf(id) < 0)).toEqual([]);
      expect(m.articles.filter((a) => a.systemIds[0] !== plan.system).map((a) => a.id)).toEqual([]);
      expect(m.articles.reduce((acc, a) => acc.concat(validateArticle(a, ctx)), [] as string[])).toEqual([]);
    });
    it('flowcharts are valid, one per condition, none a copy, none claiming review', () => {
      expect(dup(m.graphs.map((g) => g.conditionId))).toEqual([]);
      expect(m.graphs.reduce((acc, g) => acc.concat(validateGraph(g, ctx)), [] as string[])).toEqual([]);
      const sig = m.graphs.map((g) => g.nodes.map((n) => n.title).sort().join('|'));
      expect(dup(sig)).toEqual([]);
      expect(m.graphs.filter((g) => g.reviewStatus !== 'draft').map((g) => g.graphId)).toEqual([]);
    });
    it('courses, cases and questions are valid and unique', () => {
      expect(m.courses.reduce((acc, c) => acc.concat(validateCourse(c, ctx)), [] as string[])).toEqual([]);
      expect(m.cases.reduce((acc, c) => acc.concat(validateCase(c, ctx)), [] as string[])).toEqual([]);
      expect(m.questions.reduce((acc, q) => acc.concat(validateQuestion(q, ctx)), [] as string[])).toEqual([]);
      const ids = m.courses.map((c) => c.id).concat(m.cases.map((c) => c.id), m.questions.map((q) => q.id),
        m.courses.reduce((acc, c) => acc.concat(c.lessons.reduce((a, l) => a.concat([l.id], l.checks.map((q) => q.id)), [] as string[])), [] as string[]));
      expect(dup(ids)).toEqual([]);
      expect(m.courses.map((c) => c.id).filter((id) => plan.courses.map((c) => c.id).indexOf(id) < 0)).toEqual([]);
      expect(m.cases.map((c) => c.id).filter((id) => plan.cases.map((c) => c.id).indexOf(id) < 0)).toEqual([]);
    });
    it('nothing is marked as reviewed', () => {
      expect(m.articles.filter((a) => a.review !== 'draft').map((a) => a.id)).toEqual([]);
    });
    it.runIf(complete)('is complete: every planned page, flowchart, course and case, and 100 questions', () => {
      const have = m.articles.map((a) => a.id);
      expect(plan.articles.map((a) => a.id).filter((id) => have.indexOf(id) < 0)).toEqual([]);
      const conditions = m.articles.filter((a) => a.kind === 'condition').map((a) => a.id);
      expect(conditions.filter((id) => m.graphs.map((g) => g.conditionId).indexOf(id) < 0)).toEqual([]);
      expect(plan.courses.map((c) => c.id).filter((id) => m.courses.map((c) => c.id).indexOf(id) < 0)).toEqual([]);
      expect(plan.cases.map((c) => c.id).filter((id) => m.cases.map((c) => c.id).indexOf(id) < 0)).toEqual([]);
      const items = m.questions.length + m.courses.reduce((n, c) => n + c.lessons.reduce((k, l) => k + l.checks.length, 0), 0);
      expect(items).toBeGreaterThanOrEqual(100);
      const first = m.questions.filter((q) => q.answer === 0).length / Math.max(1, m.questions.length);
      expect(first).toBeLessThan(0.45);
    });
  });
});

describe('module readiness', () => {
  it('a module is shown as a preview only when it is complete', () => {
    const early = PLANS.map((p) => p.system).filter((s) => s !== 'hematology-labs' && SYSTEM_BY_ID[s].readiness !== 'planned' && COMPLETE_MODULES.indexOf(s) < 0);
    expect(early).toEqual([]);
  });
});

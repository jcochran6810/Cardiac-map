import { describe, expect, it } from 'vitest';
import { RESPIRATORY_ARTICLES } from '@/systems/respiratory/content';
import { LAB_PANELS, LAB_TESTS, LAB_TEST_BY_ID } from '@/platform/labs/catalog';
import { validateArticle } from '@/platform/content/validate';
import { validateLabTest, validatePanel } from '@/platform/labs/validate';
import { knownId } from '@/platform/knowledge/known';
import { LAB_PANEL_IDS, LAB_TEST_IDS, RESPIRATORY_ARTICLE_IDS } from '@/platform/knowledge/ids';
import { SOURCE_BY_ID, SOURCES } from '@/platform/sources/register';
import { CATHLAB } from '@/data/content/cathlab';

const ctx = { knows: (id: string) => (id.startsWith('cl-') ? !!CATHLAB[id] : knownId(id)), source: (id: string) => !!SOURCE_BY_ID[id] };
const dup = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);

describe('source register', () => {
  it('ids are unique and well formed', () => {
    expect(dup(SOURCES.map((s) => s.id))).toEqual([]);
    expect(SOURCES.filter((s) => !/^src\.[a-z0-9-]+$/.test(s.id) || !s.title || !s.by || !s.where || !s.year).map((s) => s.id)).toEqual([]);
  });
});

describe('respiratory articles', () => {
  it('are unique and are all in the canonical id list', () => {
    const ids = RESPIRATORY_ARTICLES.map((a) => a.id);
    expect(dup(ids)).toEqual([]);
    expect(ids.filter((id) => !(RESPIRATORY_ARTICLE_IDS as readonly string[]).includes(id))).toEqual([]);
  });
  it('are valid: sections, links, relations, sources', () => {
    expect(RESPIRATORY_ARTICLES.flatMap((a) => validateArticle(a, ctx))).toEqual([]);
  });
});

describe('lab catalog', () => {
  it('tests and panels are unique and in the canonical id lists', () => {
    expect(dup(LAB_TESTS.map((t) => t.id))).toEqual([]);
    expect(LAB_TESTS.map((t) => t.id).filter((id) => !(LAB_TEST_IDS as readonly string[]).includes(id))).toEqual([]);
    expect(LAB_PANELS.map((p) => p.id).filter((id) => !(LAB_PANEL_IDS as readonly string[]).includes(id))).toEqual([]);
  });
  it('every definition is valid', () => {
    expect(LAB_TESTS.flatMap((t) => validateLabTest(t, ctx))).toEqual([]);
    expect(LAB_PANELS.flatMap((p) => validatePanel(p, ctx, (id) => !!LAB_TEST_BY_ID[id]))).toEqual([]);
  });
});

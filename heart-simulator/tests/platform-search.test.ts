import { describe, expect, it } from 'vitest';
import { searchNodes } from '@/platform/search';
import { buildGraph } from '@/platform/knowledge/registry';
import { CARDIO, PLAT } from './helpers/platformLib';

const graph = buildGraph(CARDIO, PLAT);
const first = (q: string) => searchNodes(graph, q)[0]?.id;

describe('platform search ranking', () => {
  it('a page named for the term beats a page that only lists it as an alias', () => {
    // the sarcomere page lists "troponin" as an alias; the troponin lab test is named for it
    expect(first('troponin')).toBe('lab.troponin');
  });

  it('an exact title comes first, and short queries return nothing', () => {
    expect(first('Asthma')).toBe('cond.asthma');
    expect(first('Ischemic stroke')).toBe('cond.ischemic-stroke');
    expect(searchNodes(graph, 'a')).toEqual([]);
  });

  it('finds pages from the new body-system modules by title and alias', () => {
    expect(searchNodes(graph, 'sickle cell').map((n) => n.id)).toContain('cond.sickle-cell-disease');
    expect(searchNodes(graph, 'ectopic').map((n) => n.id)).toContain('cond.ectopic-pregnancy');
  });
});

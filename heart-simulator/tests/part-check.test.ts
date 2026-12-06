import { describe, expect, it } from 'vitest';
import { validateArticle } from '@/platform/content/validate';
import { validateGraph } from '@/platform/impact/validate';
import { validateCase, validateCourse, validateQuestion } from '@/platform/learning/validate';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import { CATHLAB } from '@/data/content/cathlab';

/**
 * An author's check of single part files, without loading anyone else's:
 *   PARTS=src/systems/renal/content/anatomy.ts,src/systems/renal/impact/a.ts npx vitest run tests/part-check.test.ts
 * Without PARTS it does nothing (the whole modules are checked by tests/modules.test.ts).
 */
const ctx = { knows: (id: string) => (id.startsWith('cl-') ? !!CATHLAB[id] : knownId(id)), source: (id: string) => !!SOURCE_BY_ID[id] };
const files = (process.env.PARTS ?? '').split(',').map((f) => f.trim()).filter(Boolean);

describe.runIf(files.length > 0)('part files', () => {
  files.forEach((file) => {
    it(`${file} is valid`, async () => {
      const mod = (await import(/* @vite-ignore */ `../${file.replace(/\.ts$/, '')}`)) as { PART: unknown[] };
      const problems: string[] = [];
      const ids: string[] = [];
      mod.PART.forEach((raw) => {
        const x = raw as Record<string, unknown>;
        ids.push(String(x.id ?? x.graphId));
        /* eslint-disable @typescript-eslint/no-explicit-any */
        if ('conditionId' in x) problems.push(...validateGraph(x as any, ctx));
        else if ('lessons' in x) problems.push(...validateCourse(x as any, ctx));
        else if ('stages' in x) problems.push(...validateCase(x as any, ctx));
        else if ('stem' in x) problems.push(...validateQuestion(x as any, ctx));
        else problems.push(...validateArticle(x as any, ctx));
        /* eslint-enable @typescript-eslint/no-explicit-any */
      });
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
      expect(problems).toEqual([]);
      console.log(`${file}: ${mod.PART.length} entries`);
    });
  });
});

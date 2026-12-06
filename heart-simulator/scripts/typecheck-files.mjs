#!/usr/bin/env node
// Type-check only the given files (and what they import), with the project's settings. Much lighter than the whole
// project, so several authors can check their own files at once:  node scripts/typecheck-files.mjs src/a.ts src/b.tsx
import { spawnSync } from 'node:child_process';
import { writeFileSync, unlinkSync } from 'node:fs';

const files = process.argv.slice(2);
if (!files.length) { console.error('usage: node scripts/typecheck-files.mjs <file> [<file> ...]'); process.exit(2); }
const cfg = `tsconfig.check-${process.pid}.json`;
writeFileSync(cfg, JSON.stringify({
  extends: './tsconfig.json',
  compilerOptions: { incremental: false, plugins: [] },
  include: ['next-env.d.ts', ...files],
}));
const r = spawnSync('npx', ['tsc', '--noEmit', '-p', cfg], { stdio: 'inherit' });
unlinkSync(cfg);
process.exit(r.status ?? 1);

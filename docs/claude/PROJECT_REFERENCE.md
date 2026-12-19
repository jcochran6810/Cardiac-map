# Project reference — checks and protocol files

Moved verbatim from `CLAUDE.md` on adoption of development-standards v1 (2026-12), except the
"GitHub Actions" paragraph, which now describes the v1 CI triggers. Read on demand. The lockfile
rule is also in `CLAUDE.md`.

## Local checks

Run from `heart-simulator/` before committing or merging — `npm run check` runs all four in order:

| Command | What it checks |
| --- | --- |
| `npm run typecheck` | TypeScript (`tsc --noEmit`, includes the tests) |
| `npm run lint` | ESLint via `next lint` (non-interactive; `next lint` is removed in Next 16 — migrate before upgrading) |
| `npm test` | Vitest unit tests in `heart-simulator/tests/` (ECG lead maths, electrodes, rhythm profiles, beat engine, hemodynamics, anatomy, scope) |
| `npm run build` | Production build (`next build`, also type-checks) |
| `npm run e2e` | After a build: Playwright smoke test of the main screens on a small phone, a phone upright and on its side, a tablet and a desktop (`heart-simulator/e2e/`; not part of `npm run check`, CI runs it as its own job) |

**GitHub Actions** (`.github/workflows/ci.yml`) runs the same four checks, the browser smoke test and
the hook's own test as the gate: when end session dispatches it, on non-draft pull requests into
`main`, and as a record on pushes to `main`. A red run on a branch is fixed on that branch, never on `main`.

If a command does not exist, don't invent it — check `package.json`. If a check fails: work out
whether this session caused it, fix it if so, document it clearly if it was already broken, and
**never claim a check passed unless it ran**. Changes that can't be checked automatically (layout on
real phones, the PWA install flow) are reported as "not verified on a real device".

**Lockfile rule:** this container's npm 10 strips platform-specific packages from
`package-lock.json` and can crash on newer dependency graphs. Change dependencies with npm 11:
`npx -y npm@11 install <pkg>` (in `heart-simulator/`). Use `npm ci` (never `npm install`) just to
install; never commit a lockfile that npm 10 rewrote.

## Protocol files and commands

- **Commands** (in `heart-simulator/`): `npm run dev` · `npm run typecheck` · `npm run lint` ·
  `npm test` (Vitest, `heart-simulator/tests/`) · `npm run build` · `npm run check` (all four).
- **Protocol files:** `.claude/settings.json` (registers the hook), `.claude/hooks/session-start.sh`,
  `.claude/hooks/session-start.test.sh` (run `bash .claude/hooks/session-start.test.sh` after any hook change),
  `.claude/production-branch`, `AGENTS.md` (Codex) and `scripts/session-start.sh` (Codex's start command —
  it runs the same hook).
- **Standard v1 files:** `.claude/commands/`, `scripts/ci/verify-gate.sh`,
  `heart-simulator/vercel.json` + `heart-simulator/scripts/vercel-ignore-build.sh` (preview rule).

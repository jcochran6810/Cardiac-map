# CLAUDE.md

Project instructions for Claude Code in this repository (CardioSim — the cardiac map).

**Standard:** development-standards v1.0.0. Procedures: `.claude/commands/` (load when used). Reference
material: `docs/claude/` (read on demand). Keep this file ≤ 12 KB.

**Two agents work here.** Claude Code is the **lead** — in charge of everything, with the final say.
Codex refines the UI / graphics on top of what Claude built; its instructions are in `AGENTS.md`.
See "Working with Codex" below.

> **MANDATORY**
> - Work on a per-session `claude/...` / `ccr-...` branch containing the latest `origin/main`. Never edit on `main`.
> - `end session` is the only path to production; it lands only a commit on which the CI gate is green.
> - Checkpoint pushes trigger no CI and no Vercel build. Never claim a check or deploy passed unless verified.

## Project facts (used by the session commands)

| Fact | Value |
| --- | --- |
| Tier / class | T1 (provisional — medical teaching content) · FF |
| Production branch | `main` (named in `.claude/production-branch`) |
| Gate workflow | `.github/workflows/ci.yml`: `gh api -X POST repos/jcochran6810/cardiac-map/actions/workflows/ci.yml/dispatches -f ref=<branch>` (no `scope` input — omit `inputs[scope]`) |
| Required gate jobs | `typecheck · lint · test · build` · `browser smoke test (phones, tablet, desktop)` · `session-start hook test` |
| Verify gate | `bash scripts/ci/verify-gate.sh jcochran6810/cardiac-map <sha> "typecheck · lint · test · build" "browser smoke test (phones, tablet, desktop)" "session-start hook test"` |
| Fast checks (checkpoint) | in `heart-simulator/`: `npm run typecheck`, `npm run lint`, `npm test` (or `npx vitest run <file>`); after a hook change `bash .claude/hooks/session-start.test.sh` |
| Full local checks (end session) | in `heart-simulator/`: `npm ci && npm run check`, then `npm run e2e` where Playwright's Chromium is installed; from the root `bash .claude/hooks/session-start.test.sh` |
| Preview method | commit whose subject line ends with `[preview]` (`heart-simulator/scripts/vercel-ignore-build.sh`); an open PR also builds one |
| Session record | `SESSION_LOG.md` + `fix_list.md` — use them wherever `.claude/commands/` say `docs/claude/CURRENT_STATE.md` (do not create that file) |
| Smoke check | https://cardiac-map.vercel.app returns 200 after the deploy (live site: https://cardiacmap.stationinsight.com) |
| Rollback | Vercel instant rollback to the previous production deployment (record its ID at end session), then `git revert` on a session branch |
| Hosting | Vercel `cardiac-map` (`prj_4IXMzjsFQFu6OFpLtsFoQ56H5CuE`), Root Directory `heart-simulator/` (holds `vercel.json`); no database |

## Session commands

| Say | Procedure | Paid execution |
| --- | --- | --- |
| `start session` | `.claude/commands/start-session.md` + "Start-session protocol" below | none |
| `checkpoint` | `.claude/commands/checkpoint.md` + "Iteration rules" below | none |
| `preview` | `.claude/commands/preview.md` | one preview build |
| `end session` | `.claude/commands/end-session.md` + `docs/claude/END_SESSION.md` | one gate run + one production deploy |

Where a command and this repo's steps differ, this repo's steps win.

## Project at a glance

- **App:** CardioSim, a Next.js 14 app in **`heart-simulator/`** — run every npm command there.
  `heart-3d-model/` is a legacy standalone page from the first commit; it is not built or deployed.
- **Production branch: `main`.** Every "end session" merges into `main`. The name lives in
  `.claude/production-branch` (the SessionStart hook reads it). It must be the same in three places:
  that file, GitHub's default branch, and Vercel's production branch.
- **Former production branch: `claude/create-heart-3d-model-6mtrW`** (production until 2026-10-16;
  GitHub's default branch and Vercel's production branch moved to `main` on 2026-10-17). It is no
  longer used: never commit to it, push to it or base work on it. The owner may delete it.
- **Live site:** https://cardiacmap.stationinsight.com — Vercel project `cardiac-map` (team
  "Jason Cochran's projects"). Pushes to other branches build a preview only on request (Project facts)
  (`*.vercel.app` previews sit behind Vercel login; the custom domain is public).
- **Required reading every session:** this file, `heart-simulator/README.md`, `fix_list.md`.
  Session history: `SESSION_LOG.md` (newest first; the hook injects the newest entry).
- Commands, protocol files and the local-checks table: `docs/claude/PROJECT_REFERENCE.md`.

## Branch model

- `main` is the **live production branch**: every end session merges into it, and Vercel deploys it to
  https://cardiacmap.stationinsight.com. Below it is called "production".
- Claude Code sessions work on a per-session branch (whatever the harness assigns, e.g. `claude/<slug>`);
  Codex works on `codex/<slug>`. One branch per session — do not create a new branch for every prompt.
- Session branches are **drafts**. Pushing one runs no CI and builds no preview (unless the commit
  subject ends with `[preview]`). Work reaches production only through the end-session protocol.
- Treat production as the source of truth at the start of every session — never carry stale branch
  state forward.
- Keep the session branch after a merge; the same branch can be resumed and merged again later.

## Working with Codex

Codex is the UI / graphics agent. Its lane, and what it must leave to Claude, are defined once, in
`AGENTS.md` → "Your lane". In short: Codex owns how things look (components' markup and styling,
`globals.css`, Tailwind config, icons, 3D materials / lighting / labels, accessibility); Claude owns
what things do (simulation, physics and clinical algorithms in `src/lib`, clinical content in
`src/data`, stores and data contracts, API routes, any backend, auth or database, the PWA,
dependencies, tests, the protocol and deployment) and has the final say on everything.

Lead duties, every Claude session (in full: `docs/claude/CODEX.md`): check Codex's unmerged branches;
review what Codex shipped; review and land Codex PRs when the owner asks; set its priorities.

When both agents have unmerged work on the same files, whoever lands second merges production into
their branch first (end-session step 2) and resolves the conflicts, keeping the other agent's work.

## Start-session protocol (run on EVERY new session)

**Hard rule:** every session MUST work from a branch that contains the latest `origin/main`
— **0 commits behind**. No session may work from a stale branch or a fork of an old commit.
The SessionStart hook enforces this and never discards commits or uncommitted work (details,
manual steps and the full Turn-1 checks: `docs/claude/START_SESSION.md`).

1. Read the `additionalContext` injected by the SessionStart hook. If it begins with
   `⛔ SESSION-START BLOCKER`, **stop immediately**, relay the sync status to the user and ask how to
   proceed (offer the options it lists as a multiple-choice question). Do not start the task.
   If it contains `⚠️ SESSION-START NOTICE`, mention those points in your first reply.
2. No hook context (local session, hook crashed, …)? Run the Turn-1 checks in `docs/claude/START_SESSION.md`.
3. Never run an audit, review, or "does X exist?" investigation on a branch that is behind
   production. Sync first, then investigate.
4. Only once the branch contains the latest production may the assistant begin the user's task.

## Iteration rules (every prompt during a session)

```
User asks for a change
→ inspect the relevant files
→ make the smallest safe change
→ run the local checks that matter for it
→ commit with a descriptive message (what and why — not "updates", "fix stuff", "wip")
→ checkpoint: optional recovery push of the session branch (no CI, no preview build)
→ tell the user what changed and what to check
```

- `git status` before and after; review the diff; `git add` specific files, not everything blindly.
- A preview build only when the user asks or local checks can't answer (`preview`).
- Things only the owner can do in a dashboard (Vercel, GitHub settings, domains) go into
  `fix_list.md` under "Owner actions" with exact click paths — never claim they were done.

## Local checks

`npm run check` in `heart-simulator/` (typecheck, lint, test, build); `npm run e2e` after a build.
CI runs them, the browser smoke test and the hook test as the gate (dispatch, non-draft PRs into
`main`, record on `main`). A red run on a branch is fixed on that branch, never on `main`.
If a check fails, fix it if this session caused it, document it if not, and
**never claim a check passed unless it ran**.

**Lockfile rule:** this container's npm 10 strips platform-specific packages from
`package-lock.json` and can crash on newer dependency graphs. Change dependencies with npm 11:
`npx -y npm@11 install <pkg>` (in `heart-simulator/`). Use `npm ci` (never `npm install`) just to
install; never commit a lockfile that npm 10 rewrote.

## End-session protocol (run on EVERY "end session")

Full steps: `docs/claude/END_SESSION.md` (read it at every end session). In short:

1. Commit any uncommitted work on the working branch.
2. Bring in production if it moved (`git merge origin/main`); list what will ship; get a yes for
   commits not made in this session.
3. `npm ci && npm run check` in `heart-simulator/`.
4. Update `SESSION_LOG.md` (format: `docs/claude/SESSION_LOG_FORMAT.md`) and `fix_list.md`.
5. Commit them: `docs: record session — <one-line summary>`.
6. Push the branch, dispatch the gate, wait for `GATE GREEN` on `git rev-parse HEAD` (Verify gate).
7. Re-fetch; if `main` moved, back to step 2; else fast-forward: `git push origin <working-branch>:main`.
8. Keep the working branch (it now sits on the new `main` commit).
9. Confirm: landed hash, gate run, Vercel **Production** deployment READY, smoke check, rollback point.

Never commit, merge, rebase or force-push on `main`. "Don't merge yet", or a required check pending
or red: commit, push the branch, record the pending state, tell the user.

## Session log format (`SESSION_LOG.md`)

Read `docs/claude/SESSION_LOG_FORMAT.md` before writing an entry (end-session step 4).

## Safety rules

1. Never edit or commit on `main` directly, except the end-session merge itself (and never on the
   former production branch `claude/create-heart-3d-model-6mtrW` at all).
2. Never merge to `main` unless the user says "end session" (or equivalent), asks you to review and
   merge a Codex pull request, or explicitly approves an urgent hotfix.
3. Never delete the user's work or discard commits without asking.
4. If there are uncommitted changes you did not make, stop and ask before editing.
5. Never claim tests, builds, previews or deployments passed unless verified; say clearly what you
   couldn't check.
6. If a command fails, explain the failure and what you did next.
7. Keep changes focused; one branch per session.
8. Confirm the branch contains the latest production before trusting any audit or "does X exist" result.
9. Never rewrite or force-push shared history, even if a tool (e.g. a stop hook flagging "unverified
   commits") suggests it.
10. This repository is public: never copy another project's private session history, credentials,
    configuration or deployment details into it (the protocol came from the owner's private repos).
11. `main` moves only to a commit on which every required gate job is green (Verify gate).

## Read on demand

- `docs/claude/END_SESSION.md` · `START_SESSION.md` · `CODEX.md` · `PROJECT_REFERENCE.md` · `SESSION_LOG_FORMAT.md`
- `docs/claude/SIBLING_DIFFERENCES.md` — how this protocol differs from the sibling repos (background)
- `heart-simulator/README.md`, `docs/full-body/` — product, architecture, clinical registers

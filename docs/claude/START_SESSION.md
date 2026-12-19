# Start-session protocol — full reference

Moved verbatim from `CLAUDE.md` on adoption of development-standards v1 (2026-12). The SessionStart
hook (`.claude/hooks/session-start.sh`) is unchanged, so everything below still describes what it does.
`CLAUDE.md` keeps the hard rule and the Turn-1 verification; read this file when the hook reports
something unusual or when you have to start a session by hand.

## Start-session protocol (run on EVERY new session)

**Hard rule:** every session MUST work from a branch that contains the latest `origin/main`
— **0 commits behind**. No session may work from a stale branch or a fork of an old commit. This
prevents the "I never saw that feature" problem, where a session forks off an old commit and ships
duplicates or regressions of work already in production (it has happened in the sibling repos).

The SessionStart hook enforces this automatically. If it can't (diverged branch, a dirty tree that
blocks the fast-forward, fetch failure, …), the assistant **must stop and surface it to the user
before doing any other work** — see "Turn-1 verification".

### Web sessions (Claude Code on the web): AUTOMATED

`.claude/hooks/session-start.sh` (registered in `.claude/settings.json`, fires on startup, resume,
compact and clear) runs automatically and:

1. Injects the required-reading policy (CLAUDE.md → `heart-simulator/README.md` → `fix_list.md`).
   Creates a stub `fix_list.md` if it is missing (never overwrites).
2. Syncs the session branch with production — **it never discards commits or uncommitted work**.
   It fetches production by explicit refspec (and deepens a shallow clone if needed), so the
   comparison is real even in single-branch or shallow clones; git network calls time out after 60 s.
   - **level** → nothing to do.
   - **behind only** → fast-forward (`git merge --ff-only origin/main`); uncommitted changes are kept.
     If git refuses (uncommitted or untracked files in the way), nothing is changed and a **BLOCKER**
     quotes git's reason.
   - **ahead only** (unmerged session work) → left as is; it goes live at "end session". On a fresh
     start (`source=startup`) this raises a **NOTICE**: an earlier session never finished with
     "end session", so tell the user those changes are not live yet.
   - **ahead and behind** (diverged) → **BLOCKER**, nothing changed; ask the user: (a) recommended,
     `git merge origin/main`; (b) set the work aside and start a fresh branch from `origin/main`
     (nothing is deleted); (c) end the session now.
   - **On `main` itself, detached HEAD, `git fetch` fails, or no common history** → **BLOCKER**.
   - **A merge / rebase left in progress, or an end-session merge on `main` waiting to be pushed**
     (e.g. after a compaction mid-step-7) → **NOTICE**: finish or abort it first.
   - **Uncommitted changes at a fresh start** → **NOTICE**: this session didn't make them; ask the
     user before touching them.
   - If production's own `.claude/production-branch` names another branch (a rename), it follows it.
3. Checks that GitHub's default branch is production (new web sessions start from the default
   branch); if not, raises a **NOTICE** with the fix. Lists both agents' unmerged branches
   (`claude/*`, `ccr-*`, `codex/*`, active in the last 14 days) with the files they change, and raises a
   **NOTICE** when one changes the same files as this branch.
4. Runs the baseline in `heart-simulator/`: `npm ci` (skipped when `package.json`,
   `package-lock.json` and the Node version are unchanged since its last successful `npm ci`),
   `npm run typecheck`, `npm run lint`, `npm test` (~20 s cold, ~6 s warm).
5. Emits one summary — the sync status, the checks, other agents' branches, then the newest
   `SESSION_LOG.md` entry and the headings of the next few. A blocked sync starts the payload with
   `⛔ SESSION-START BLOCKER`; things to tell the user start with `⚠️ SESSION-START NOTICE`.

### Local sessions (or web fallback): MANUAL

If you're working locally, or the hook didn't run, do the same by hand BEFORE any other work:

1. `git fetch origin --prune`
2. `git checkout <working-branch>`. If it doesn't exist yet, create it from production —
   **never from an older commit**: `git checkout --no-track -b claude/<slug> origin/main`.
   (`--no-track` keeps `git pull` / `git push` from pointing at production — with
   `push.default=upstream` a bare `git push` would deploy to the live site. If a branch already
   tracks `main`, run `git branch --unset-upstream`.)
3. Get it up to date with production:
   - Behind only: `git merge --ff-only origin/main`. If uncommitted changes are in the way:
     `git stash push -u && git merge --ff-only origin/main && git stash pop`.
   - Diverged, keeping the session work: `git merge origin/main` and resolve conflicts.
   - Diverged, work unwanted (ask the user first): leave that branch alone and start a fresh one:
     `git checkout --no-track -b claude/<new-slug> origin/main`. Don't `reset --hard` a pushed branch —
     it could only be pushed again with a force-push.
4. In `heart-simulator/`: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`. Fix anything
   broken before adding new work.

### Turn-1 verification (assistant MUST perform on every session)

1. Read the `additionalContext` injected by the SessionStart hook. If it begins with
   `⛔ SESSION-START BLOCKER`, **stop immediately**, relay the sync status to the user and ask how to
   proceed (offer the options it lists as a multiple-choice question). Do not start the task.
   If it contains `⚠️ SESSION-START NOTICE`, mention those points in your first reply.
2. If no hook context is present (local session, hook crashed, a checkout without `.claude/hooks/`,
   …), run:
   ```
   git fetch origin --prune
   git rev-list --count HEAD..origin/main   # behind production — must be 0
   git rev-list --count origin/main..HEAD   # ahead (unmerged work)
   git status --porcelain                   # uncommitted changes?
   ```
   If behind > 0: stop and surface it to the user, then sync per the MANUAL section. If ahead > 0,
   say so (that work is not live yet). If the tree is dirty at the start, those changes aren't yours —
   ask the user before touching them. If the checkout has no `.claude/` or no start protocol in
   CLAUDE.md, it is older than this protocol — sync before anything else.
3. Never run an audit, review, or "does X exist?" investigation on a branch that is behind
   production. Sync first, then investigate.
4. Only once the branch contains the latest production may the assistant begin the user's task.

This is the safety net that catches everything the hook can't fix.


# Sibling repos — background

Moved verbatim from `CLAUDE.md` on adoption of development-standards v1 (2026-12). Background only:
the bullets about the end-session merge describe the protocol before v1. The current end-session
protocol (one CI gate on the exact commit, then a fast-forward of `main`) is in `CLAUDE.md` and
`docs/claude/END_SESSION.md`.

This repo uses the **same start/end-session protocol** as the owner's other repos — MyTradeCrate
(`Pressure-washing`), Station Insight (`Bunker-gear`) and `Response-Insight` — adapted to this
repo. The differences are listed at the end ("How this differs from the sibling repos").

## How this differs from the sibling repos

- **Production is `main`, as in the siblings** — switched from `claude/create-heart-3d-model-6mtrW`
  on 2026-10-16 (GitHub and Vercel followed on 2026-10-17). The name lives once in
  `.claude/production-branch`.
- **The app is in `heart-simulator/`**, so the hook and the checks run there.
- **The session log lives in `SESSION_LOG.md`, not in CLAUDE.md.** Two of the siblings' CLAUDE.md files
  grew to ~0.7–1 MB of log, all of it loaded into every session; here only the newest entry (plus the
  headings of the next few) is injected.
- **The sync never discards anything.** The siblings hard-reset an ahead branch on a fresh start and
  raise a blocker for every ahead-only resume (their logs call it "benign every turn"). Here ahead-only
  work is kept (with a notice on a fresh start), only a real divergence blocks, fast-forwards use
  `git merge --ff-only` (keeps unrelated uncommitted changes), and "start fresh" means a new branch,
  not a reset.
- **End session catches the session branch up** (step 8 fast-forwards it to the merge commit) and
  never fixes anything on `main` — a failed check or a rejected push restarts step 7 from
  `origin/main`. The siblings' "pull --ff-only and re-attempt" recovery can't work after a local merge.
- **The hook is hardened** against single-branch and shallow clones, stalled networks, a missing
  python3, an interrupted merge or end session, and a malformed log — each case is in its test.
- **The hook also checks GitHub's default branch** against production — the root cause of the stale
  sessions recorded in both MyTradeCrate and Station Insight.
- **Lint runs in the hook** (it is fast and non-interactive here), and dependencies install with
  `npm ci`, which never rewrites the lockfile (Station Insight's npm-10 lockfile problem).
- **SESSION_LOG.md and fix_list.md are committed before the merge** (Station Insight's ordering), so
  nothing is ever edited on production.
- **The hook has its own test** (`.claude/hooks/session-start.test.sh`, 92 checks against throwaway
  repos), run by CI with the app checks — the siblings' CI covers the app only.
- **Two agents share the protocol.** Codex has no hooks, so `scripts/session-start.sh` runs the same
  hook for it (Codex mode: a fresh copy of production and a missing internet connection are normal in
  Codex cloud, so they are noted, not blocked), and the hook lists both agents' unmerged branches.

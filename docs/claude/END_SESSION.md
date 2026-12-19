# End-session protocol — full steps (development-standards v1)

This repository's end session, in full. `CLAUDE.md` → "End-session protocol" lists the same nine
steps in short; the generic `.claude/commands/end-session.md` gives the standard's outline, and where
they differ these steps win. `AGENTS.md` (Codex) refers to these step numbers.

## End-session protocol (run on EVERY "end session")

When the user types **"end session"** (or a clear equivalent — "wrap up", "merge this", "ship it",
"make it live", etc.), the goal is to land everything on **`main`** — through one CI gate on the
exact commit that lands. In order:

1. **Commit any uncommitted work** on the working branch, with a descriptive message. No exceptions —
   no "I'll get to it later" stashes.
2. **Bring in production if it moved:** `git fetch origin --prune`; if
   `git rev-list --count HEAD..origin/main` is not 0, run `git merge origin/main`, resolve conflicts,
   and check that what this session's changes rely on still exists. Then list exactly what will ship:
   `git log --oneline origin/main..HEAD`. If any of those commits were not made in this session (the
   start report's NOTICE about unmerged commits from an earlier session), tell the user what they are
   and get a yes before going on.
   - Resolve conflicts thoughtfully — keep both sides where they don't actually overlap. In
     `SESSION_LOG.md` keep both entries with **this merge's entry on top** (it is the latest to land);
     in `fix_list.md` keep both sides' lines. If a conflict is genuinely ambiguous, **stop and ask the
     user**.
3. **Run the checks** in `heart-simulator/`: `npm ci && npm run check` (`npm ci` because production
   may have changed dependencies; then typecheck, lint, test, build). Fix what the session broke;
   document anything that was already broken. A docs-only change may skip the build — log it as
   "not run (docs only)", never as passed.
4. **Update `SESSION_LOG.md`** with a new entry at the top (format: `docs/claude/SESSION_LOG_FORMAT.md`) and **update `fix_list.md`**:
   move finished items to Done (date + this session's commit hashes), add anything new that is open
   (including owner actions with click paths).
5. **Commit those two files** on the working branch: `docs: record session — <one-line summary>`.
6. **Push and gate:** `git push -u origin <working-branch>` (runs nothing), dispatch the gate on it
   (`CLAUDE.md` → Project facts), and wait until "Verify gate" for `git rev-parse HEAD` prints `GATE GREEN`.
   Red → fix on the working branch, commit, push, dispatch again. Never call a skipped or failed job green.
7. **Land on `main` (fast-forward only):** `git fetch origin --prune`; if `origin/main` moved, go back
   to step 2 (the gate must cover exactly what lands). Else `git push origin <working-branch>:main`.
   If that push is rejected because `main` moved, go back to step 2. Never commit or merge on `main`.
8. **Nothing to catch up:** the working branch now *is* the new `main` commit; keep it, so the user can
   keep iterating on an up-to-date branch.
9. **Confirm to the user** with the landed commit hash, a one-sentence summary of what landed, the gate run link, and
   whether the Vercel **Production** deployment for that commit is READY at
   https://cardiacmap.stationinsight.com (Vercel tools: deployments of `cardiac-map`, look at the
   target). If the `main` deployment is only a Preview, Vercel's production branch is no longer `main`:
   the site did not update — tell the owner (Vercel → `cardiac-map` → Settings → Environments →
   Production → Branch Tracking). Say clearly if you couldn't check.
   Run the smoke check and record the rollback point (previous production deployment ID + commit).

**Rules:**
- Do **not** delete the working branch after the merge — keep it for reference.
- Do **not** skip the merge, even for "just a quick fix". A branch that never merges becomes the
  "lost session" problem.
- Do **not** force-push or rebase `main`. If `main` got new commits
  while you worked, go back to step 2.
- If the user explicitly says "don't merge yet" (e.g. they want a pull request for review), respect
  it — but still commit, push the working branch, update SESSION_LOG.md / fix_list.md, and remind
  them the merge is pending.
- The same applies while a required check is pending or red: do not land.

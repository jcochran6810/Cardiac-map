---
description: Start a work session (standard v1) — reconcile branch, load current state, agree scope. No paid execution.
---
Follow `start session` from the development standard. Use the **Project facts** block in CLAUDE.md for branch names and commands.

1. Read `docs/claude/CURRENT_STATE.md` (create it from the template if missing). Do not read history archives unless the task needs them.
2. Run `git status --short`, `git fetch origin --prune`, and compare the session branch with `origin/<production branch>`.
   - Uncommitted/unpushed work you did not create → STOP and ask. Never reset, discard or overwrite it.
   - Session branch behind production → `git merge --no-ff origin/<production branch>` (ask if conflicts are ambiguous).
3. Confirm you are on a non-production branch and that no production credentials are in the local env or preview tests.
4. Reply in ≤ 6 lines: branch + base SHA, anything unusual found, proposed scope, acceptance tests. Wait for agreement if scope is unclear.

Do NOT push, open PRs, dispatch workflows or request previews in this step.

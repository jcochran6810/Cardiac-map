---
description: End session (standard v1) — one authoritative gate on the exact candidate, land, deploy once, verify, record.
---
Follow `docs/session-protocol.md` §4 of the development standard exactly. Values come from Project facts in CLAUDE.md.

1. Collect: commit all in-scope work; list in/out of scope.
2. Reconcile: `git fetch origin --prune`; if `origin/<production>` moved, `git merge --no-ff origin/<production>` into the session branch.
3. Validate locally: full local check set + security review loop (if the project defines one). Fix what this session broke; document pre-existing failures.
4. Record: update `docs/claude/CURRENT_STATE.md` (dated entry, keep newest 3, archive the rest). Commit.
5. Push the session branch, then run ONE gate on the exact SHA:
   - Gate mode FF: `gh api -X POST repos/<owner>/<repo>/actions/workflows/<gate file>/dispatches -f ref=<session branch>` (the gate takes no inputs; GitHub rejects undefined ones with HTTP 422).
   - Gate mode PR: open the PR ready-for-review (or mark draft ready).
   - Gate mode MIN (no CI workflow): steps 5–6 are the full local checks from step 3, run on the exact candidate SHA; push the branch and go to step 7.
6. Wait until EVERY required job (names in Project facts) is `success` on that SHA:
   `gh api repos/<owner>/<repo>/commits/<sha>/check-runs --jq '.check_runs[]|[.name,.status,.conclusion]|@tsv'`
   Red → fix on the branch, re-run the gate. Never bypass. Never call a skipped or failed check green.
7. Land: re-fetch; if production moved since step 2, return to step 2. Else FF: `git push origin <session branch>:<production>`; PR: merge via branch protection. No force push, no admin bypass.
8. Deploy once: confirm the production deployment ID and commit (Vercel MCP `list_deployments` target=production, or provider CLI), run the smoke/health check in Project facts, record the rollback point (previous production deployment ID + SHA).
9. Report (≤ 10 lines): production SHA, gate run link, deployment ID, smoke result, rollback point, unresolved items, gate minutes used.

STOP without landing if the owner said "don't ship", or a migration/approval/required check is pending: push the branch, record the pending state, tell the owner.

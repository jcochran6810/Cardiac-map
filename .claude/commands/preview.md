---
description: Request ONE intentional preview (standard v1). Only when the user asks or local preview cannot answer.
argument-hint: "[targeted]  — add 'targeted' to also dispatch targeted checks"
---
1. Ensure the work is committed and fast checks pass (run `checkpoint` first if needed).
2. Request exactly one preview using the method in Project facts:
   - Vercel Git project: create a small real commit (or amend nothing) whose subject line (first line) ends with `[preview]`, then push. Never push an empty commit just to trigger a build.
   - PR-class repo with PR-only previews: open or refresh a **draft** PR.
   - Railway/other: deploy to the non-production preview environment named in Project facts.
3. If `$ARGUMENTS` contains `targeted`: dispatch the gate with `scope=targeted`:
   `gh api -X POST repos/<owner>/<repo>/actions/workflows/<gate file>/dispatches -f ref=<branch> -f inputs[scope]=targeted`
4. Report the preview URL / deployment ID once ready (Vercel MCP `list_deployments` filtered by branch+sha, or the provider CLI). Previews use synthetic data and are never production authorization.

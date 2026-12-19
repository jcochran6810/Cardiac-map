---
description: Request ONE intentional preview (standard v1). Only when the user asks or local preview cannot answer.
argument-hint: "[targeted <areas>]  — also dispatch targeted checks for the named areas"
---
1. Ensure the work is committed and fast checks pass (run `checkpoint` first if needed).
2. Request exactly one preview using the method in Project facts:
   - Vercel Git project: create a small real commit (or amend nothing) whose subject line (first line) ends with `[preview]`, then push. Never push an empty commit just to trigger a build.
   - PR-class repo with PR-only previews: open or refresh a **draft** PR.
   - Railway/other: deploy to the non-production preview environment named in Project facts.
3. If `$ARGUMENTS` contains `targeted` and Project facts names a targeted-checks workflow (template `checks-targeted.yml`), dispatch it:
   `gh api -X POST repos/<owner>/<repo>/actions/workflows/<targeted file>/dispatches -f ref=<branch> -f 'inputs[areas]=<areas or empty>'`
   No targeted workflow → say so; do not dispatch the full gate instead.
4. Report the preview URL / deployment ID once ready (Vercel MCP `list_deployments` filtered by branch+sha, or the provider CLI). Previews use synthetic data and are never production authorization.

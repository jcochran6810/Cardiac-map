---
description: Checkpoint (standard v1) — commit + scoped local checks + optional recovery push. Triggers no CI and no preview build.
---
1. Stage only in-scope files; commit with a descriptive message (`fix: …`, `feat: …`). Never commit secrets, `.env*`, or real patient/customer records.
2. Run the **fast checks** from Project facts on the changed area (lint/format/typecheck on changed files, relevant unit tests) and the pre-commit secret scan. Report failures honestly; fix what you broke.
3. Recovery push: in cloud/ephemeral sessions, or if interruption is likely, `git push -u origin <session branch>`. Under the standard this triggers no CI and no Vercel preview. Do NOT end the subject line with `[preview]`.
4. Do NOT open a PR, dispatch the gate, or request a preview.
5. Reply in ≤ 4 lines: commit SHA, checks run + result, pushed yes/no.

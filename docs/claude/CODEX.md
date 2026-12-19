# Working with Codex — lead duties in full

Moved verbatim from `CLAUDE.md` on adoption of development-standards v1 (2026-12); only the landing mechanics in
duty 3 were rewritten for the v1 gate. `CLAUDE.md` → "Working with Codex" keeps the summary. Codex's own
instructions are in `AGENTS.md`.

## Working with Codex

Codex is the UI / graphics agent. Its lane, and what it must leave to Claude, are defined once, in
`AGENTS.md` → "Your lane". In short: Codex owns how things look (components' markup and styling,
`globals.css`, Tailwind config, icons, 3D materials / lighting / labels, accessibility); Claude owns
what things do (simulation, physics and clinical algorithms in `src/lib`, clinical content in
`src/data`, stores and data contracts, API routes, any backend, auth or database, the PWA,
dependencies, tests, the protocol and deployment) and has the final say on everything. Codex
records changes it needs from Claude as "Requests for Claude" in `fix_list.md` instead of making them.

Lead duties, every Claude session:

1. **Check what Codex is doing.** The start report lists unmerged `codex/*` branches and raises a
   NOTICE when one changes the same files as your branch. Don't restyle UI that Codex has open work on;
   if you must touch one of those files, keep the change small and add a "For Codex" item in
   `fix_list.md` asking it to merge production in afterwards.
2. **Review what Codex shipped.** If `SESSION_LOG.md` has `**Agent:** Codex` entries newer than the last
   Claude entry, review what landed (`git log --oneline --first-parent origin/main`, then the diffs):
   lanes respected, `npm run check` green, phone / tablet / desktop layouts and the PWA still working.
   Fix small problems directly; put bigger ones under "For Codex" in `fix_list.md`; revert only if
   production is broken — and tell the owner.
3. **Review and merge Codex pull requests** when the owner asks ("review Codex PR #N"): check out the
   PR branch, merge production in if it is behind (resolve conflicts keeping both agents' behaviour),
   run `npm run check`, check the lanes and the layouts, then land it like end-session steps 6–9
   (green gate on the PR's head commit, fast-forward `main` to it, deployment check). The owner
   asking you to review and merge is the approval. Add a `SESSION_LOG.md` entry for the review.
   If something needs changing first, push the fix to the PR branch or comment on the PR, and tell the owner.
4. **Set Codex's priorities** in the "For Codex" group of `fix_list.md`, and answer its
   "Requests for Claude".

When both agents have unmerged work on the same files, whoever lands second merges production into
their branch first (end-session step 2) and resolves the conflicts, keeping the other agent's work.

# Session log format (`SESSION_LOG.md`)

Moved verbatim from `CLAUDE.md` on adoption of development-standards v1 (2026-12). Used at
end-session step 4. In this repository `SESSION_LOG.md` (with `fix_list.md`) is the session record
that `.claude/commands/` call `docs/claude/CURRENT_STATE.md`.

Newest entry first, directly under the marker comment (when two sessions land close together, the
one merging later goes on top). Each entry is one `### ` heading followed by bold-labelled
paragraphs — **no `#`, `##` or `###` headings inside an entry** (`####` is fine) and close every
code fence (the hook stops reading at the next heading and shows at most 150 lines). Leave a blank
line between the labelled paragraphs so the entry reads cleanly on GitHub.

```
### YYYY-MM-DD — <branch> (<one-line summary>)

**Agent:** Claude | Codex

**Asked:** the owner's requests, briefly quoted, in order.

**Branch:** start state (e.g. "started level with production at `abc1234`") and whether production
moved during the session (and was merged in at step 2).

**Shipped:**

- one bullet per meaningful change, with commit hashes

**Verified:** typecheck ✅ · lint ✅ · tests ✅ (N) · build ✅ — the preview and the production deploy
are reported in the step-9 reply (the entry is written before they exist). **Not verified:** anything
not run or not tried on a real device.

**Files:** A: `…` · M: `…` · D: `…`

**Follow-up:** open items added to fix_list.md; anything the next session should know.
```

A second "end session" on the same branch adds a new entry (e.g. `(continued: …)`). Sessions that
change no code (questions, verification) still get an entry and still merge it. If a session finds
the previous one's deploy actually failed, it says so in its own entry.


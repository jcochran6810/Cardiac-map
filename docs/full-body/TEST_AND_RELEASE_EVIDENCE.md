# Test and release evidence

**Release state: preview only.** Branch `ccr-fd231482-flp86o`; nothing here is merged to `main` or live. The owner
releases by saying "end session" (CLAUDE.md).

## Final run of 2026-12-06 (all eleven modules; code as committed in `719e24a`)

| Check | Command (in `heart-simulator/`) | Result |
| --- | --- | --- |
| Types | `npm run typecheck` | ✅ pass |
| Lint | `npm run lint` | ✅ no warnings or errors |
| Unit tests | `npm test` | ✅ 6733 passed, 1 skipped (the optional link-report writer), 141 files |
| Build | `npm run build` | ✅ pass; first-load JS shared 88.9 kB, `/` route 1.42 kB + lazy chunks per module |
| Browser tests | `npm run e2e` | ✅ 124 passed, 21 skipped by design, on small phone, phone, phone on its side, tablet, desktop |
| Hook test | `bash .claude/hooks/session-start.test.sh` | ✅ 92 passed, 0 failed |

What the tests now cover for the whole-body work:

- **Module floor** (`tests/modules.test.ts`, the ten modules in `src/platform/modules/complete.ts`; respiratory has its
  own tests): every plan has at least 25 conditions, 15 procedures / devices, 6 courses of 4–8 lessons, 10 cases and
  3 tools; every planned page, flowchart, course and case exists; at least 100 assessment items (bank questions plus
  lesson checks); courses, cases and questions valid and unique; flowcharts valid, one per condition.
- **Links** (`tests/platform-links.test.ts`): about 1,540 pages; every inline link, anchor and relation lands, no
  orphans, every condition (350) has its own multisystem flowchart, specialty pathways curate only existing pages.
- **Flowchart layout** (`tests/impact-layout.test.ts`): all 350 flowcharts (was 70) laid out at five widths, two tiers
  and two orientations: one box per node, no overlap, nothing outside, titles whole, every edge drawn.
- **Search** (`tests/platform-search.test.ts`, new): a page named for the term ranks above an alias-only match.
- **Models**: one test file per tool (35 tools; `SIMULATION_MODEL_REGISTER.md` M1–M39).
- **Browser** (`e2e/platform.spec.ts`): adds a newly built module with a condition's flowchart, and the atlas's
  "Female and male differences" note (tap Reproductive: both sexes listed, a link opens the Ovaries page). The Male /
  Female switch was removed on 2026-12-06.

Screenshots of the finished screens (emulated Chromium): `docs/full-body/screenshots/`.

**Not verified (in addition to the list below):** no clinician or anatomist has reviewed any of the new content; the
AI accuracy checks (`review/AI_CHECK_*.md`) opened no source documents; the Vercel preview of this branch was not
checked from here.

## Earlier run of 2026-12-06 (code as committed in `edeabe6` plus this file)

| Check | Command (in `heart-simulator/`) | Result |
| --- | --- | --- |
| Types | `npm run typecheck` | ✅ pass |
| Lint | `npm run lint` | ✅ no warnings or errors |
| Unit tests | `npm test` | ✅ 5771 passed, 1 skipped (the optional link-report writer), 108 files |
| Build | `npm run build` | ✅ pass; first-load JS shared 88.1 kB, `/` route 1.42 kB + lazy chunks |
| Browser tests | `npm run e2e` | ✅ 119 passed, 21 skipped by design, on small phone, phone, phone on its side, tablet, desktop |

What the tests cover for the new work:

- **Links** (`tests/platform-links.test.ts`): 555 pages, 4574 relations, 5443 inline links — every target and anchor
  exists, no orphan pages, every condition (27 respiratory, 43 cardiac) has a multisystem flowchart.
- **Content shape** (`platform-learning`): courses, lessons, cases and questions are well-formed and cite known ids.
- **Models**: blood gas, lung sounds, ventilator (39), spirometry (22), oxygen (18), lab units, flowchart layout,
  progress / spaced repetition, case scoring.
- **Browser** (`e2e/platform.spec.ts`): the atlas is the first screen with its 12 labels; heart → CardioSim and back;
  a planned module; the respiratory home, library, an article, a link and its flowchart; deep links to a lab test, the
  Lab Explorer, a tool and an unknown page; a CardioSim condition's flowchart and "Across the body"; platform search.
  The pre-existing CardioSim browser tests pass unchanged apart from their start address (`/?system=cardiovascular`).

## Seen by eye (emulated browser screenshots, this session)

Atlas (desktop, phone), module home, article, Lab Explorer, CardioSim menu, the five tools (desktop; ventilator also on
a phone), a CardioSim condition from a deep link (desktop, phone). Baseline screenshots of the app before the change:
`docs/full-body/baseline/`.

## Not verified

- No real phone, tablet or desktop browser other than headless Chromium; no Safari / iOS; no installed PWA.
- No screen reader, no keyboard-only pass of the new screens, no automated accessibility scan.
- Nobody has listened to the synthesized lung sounds or the ventilator alarm tone.
- No performance measurement on a low-end phone (the atlas loads 3.7 MB of models for the overview, muscles a further 3.4 MB on request).
- **No clinical or anatomical review of anything new**; no model validated against data (`SIMULATION_MODEL_REGISTER.md`).
- Source citations: 36 of 46 found in PubMed; none compared with the text citing them.
- The Vercel preview build of this branch was not checked from here.

## Known gaps against the specification

See `SYSTEM_PARITY_MATRIX.md` and `FULL_BODY_ROADMAP.md`: all eleven new modules and the 34 pathways are built as
drafts; what remains is clinical review, missing sources, anatomy assets and the owner's decisions (`fix_list.md`).

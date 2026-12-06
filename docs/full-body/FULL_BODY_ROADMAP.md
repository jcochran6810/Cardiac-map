# Full-body roadmap

What is done, what is next, and what blocks release. Order follows the specification.

## Done in this branch (not released: nothing is merged to production until the owner says "end session")

All of it was built on the session branch and recorded here on 2026-12-06; none of it is on the live site yet.

1. ✅ Audit and baseline of CardioSim (`AUDIT_BASELINE.md`, `baseline/` screenshots).
2. ✅ Architecture, contracts, validators and registries (12 modules, 34 pathways, 11 roles).
3. ✅ Graphics baseline: licensed whole-body anatomy (BodyParts3D male, HRA female) and a reproducible build.
4. ✅ Body landing page (3D, labels, layers, list fallback, specialties, search, role, Continue).
5. ✅ CardioSim integration: unchanged, opened from the heart; "Body" button; deep links.
6. ✅ Knowledge linking: graph, inline links with previews, backlinks, link audit (0 broken, 0 orphans).
7. ✅ Flowchart retrofit: 43 CardioSim conditions + 27 respiratory, one renderer.
8. ✅ Respiratory vertical slice (Phase 1): 101 pages, 6 courses, 10 cases, 110 questions, 5 tools.
9. ✅ Lab catalog (93 tests, 10 panels) and Lab Explorer.
10. ✅ **Phase 2 — hematology content** (done 2026-12-06): 95 pages (28 conditions), 28 flowcharts, 6 courses
    (38 lessons), 10 cases, 70 bank questions + 114 lesson checks, 3 tools (CBC and smear, coagulation cascade,
    blood typing and crossmatch).
11. ✅ **Phase 3 — nervous, renal, endocrine** (done 2026-12-06).
12. ✅ **Phase 4 — digestive, muscular, skeletal** (done 2026-12-06).
13. ✅ **Phase 5 — integumentary, lymphatic / immune, reproductive** (done 2026-12-06).
14. ✅ Specialty pathways curated (done 2026-12-06): all 34 have 25–52 curated pages and are *preview*.

Phases 2–5 each followed the respiratory recipe: plan (canonical ids first) → pages → flowcharts → courses → cases →
questions → 3 tools with their own unit tests → link and completeness tests → review queue. Together the ten new
modules hold 953 pages, 280 conditions with 280 flowcharts, 60 courses (369 lessons), 100 cases, 709 bank questions,
1,107 lesson checks and 30 tools (per-module numbers in `SYSTEM_PARITY_MATRIX.md`). Every module is listed in
`COMPLETE_MODULES` and passes `tests/modules.test.ts` and `tests/platform-links.test.ts`. **All of it is draft:
AI-written and AI-checked; no clinician has reviewed it.**

## Blockers to calling anything "reviewed" or "released"

| Blocker | Who | Detail |
| --- | --- | --- |
| Clinical review | Owner must appoint qualified reviewers | Every new page, lab definition, flowchart, case and question is `draft` — about ten times what existed when this table was first written. `CLINICAL_REVIEW_QUEUE.md` lists the specific points authors were unsure of. Software cannot do this step. |
| Anatomical review | Owner / an anatomist | Neither atlas body has been checked by an anatomist. |
| Source verification | Claude (next) + reviewer | Sources are `listed` (recorded from knowledge, not looked up). PubMed is available to verify citations; line-by-line agreement is the reviewer's job. Some statements have no source yet (see the review queue). |
| Missing anatomy | Owner decision | Thyroid, parathyroids, lung lobes, peripheral nerves, lymphatic vessels; male and female bodies are unmatched. See `ANATOMY_ASSET_REGISTER.md` §3. Nothing was purchased. |
| Heart model licence record | Owner | The two CardioSim heart models have no recorded source. |
| Drug doses | Owner decision | New modules teach drug classes without doses (left to label and protocol). Adding doses would need a decision and dose-level review. |
| Real devices | Owner | Nothing was tried on a real phone, tablet or screen reader; audio was never listened to. |
| Platform name | Owner | The top bar still says "CardioSim · whole body". |

## Next (in order, no dates promised)

1. **Clinical review** of the ten new modules, starting with emergencies content (flowcharts, emergency courses and
   cases) — needs reviewers the owner appoints. Clinical review is the slow step and outside software's control.
2. **Source verification**: look up every listed source, record the edition and fix or flag statements that disagree
   (`CLINICAL_SOURCE_REGISTER.md`).
3. **Curriculum backlog**: concepts authors wanted a page for (top of the list in `CONTENT_LINK_REGISTER.md`), e.g.
   hypertension, abdominal aortic aneurysm, osmotic demyelination, antiphospholipid syndrome, serotonin syndrome.
4. **Link the older content outwards**: respiratory pages have no links into the ten newer modules, and CardioSim's
   paragraph text is still not auto-linked.
5. **Flowchart layout tests for the new modules**: `tests/impact-layout.test.ts` lays out only the 70 CardioSim and
   respiratory flowcharts; the 280 module flowcharts are validated for structure but not yet laid out in a test.
6. **Owner decisions**: anatomy assets (§3 of the asset register), whether to add drug doses, the platform name, and
   whether to add accounts and a database so progress syncs across devices (today progress is local only —
   `FULL_BODY_ARCHITECTURE.md` ADR-006).
7. Tutor for the new modules; precaching module chunks for offline use; atlas depth per module (lobes, segments,
   nephron, lymph nodes).

## Honest size of what remains

The content floor is met for all twelve modules. What remains is mostly not software: clinical review of roughly
1,050 pages, 307 new flowcharts, 410 lessons, 110 cases and about 2,050 assessment items; source verification; and
anatomy assets the owner has to choose or buy. Until reviewed, every module except CardioSim stays a *preview*.

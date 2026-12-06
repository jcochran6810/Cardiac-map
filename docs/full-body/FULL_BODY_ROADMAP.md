# Full-body roadmap

What is done, what is next, and what blocks release. Order follows the specification.

## Done in this branch (not released: nothing is merged to production until the owner says "end session")

1. Audit and baseline of CardioSim (`AUDIT_BASELINE.md`, `baseline/` screenshots).
2. Architecture, contracts, validators and registries (12 modules, 34 pathways, 11 roles).
3. Graphics baseline: licensed whole-body anatomy and a reproducible build.
4. Body landing page (3D, labels, layers, list fallback, specialties, search, role, Continue).
5. CardioSim integration: unchanged, opened from the heart; "Body" button; deep links.
6. Knowledge linking: graph, inline links with previews, backlinks, link audit (0 broken).
7. Flowchart retrofit: 43 CardioSim conditions + 27 respiratory, one renderer.
8. Respiratory vertical slice: 100 pages, 6 courses, 10 cases, 110 questions, 5 tools.
9. Lab catalog (93 tests, 10 panels) and Lab Explorer.

## Blockers to calling anything "reviewed" or "released"

| Blocker | Who | Detail |
| --- | --- | --- |
| Clinical review | Owner must appoint qualified reviewers | Every new page, lab definition, flowchart, case and question is `draft`. `CLINICAL_REVIEW_QUEUE.md` lists the specific points authors were unsure of. Software cannot do this step. |
| Anatomical review | Owner / an anatomist | The atlas has not been checked by an anatomist. |
| Source verification | Claude (next) + reviewer | Sources are `listed` (recorded from knowledge, not looked up). PubMed is available to verify citations; line-by-line agreement is the reviewer's job. |
| Female and missing anatomy | Owner decision | See `ANATOMY_ASSET_REGISTER.md` §3. Nothing was purchased. |
| Heart model licence record | Owner | The three existing CardioSim models have no recorded source. |
| Real devices | Owner | Nothing was tried on a real phone, tablet or screen reader; audio was never listened to. |
| Platform name | Owner | The top bar still says "CardioSim · whole body". |

## Next (in order)

- **Phase 2 (finish):** hematology content (blood cells, coagulation, anemia, bleeding and clotting disorders,
  transfusion; courses, cases, question bank; a peripheral-smear and a coagulation-cascade tool); respiratory atlas at
  module depth (lobes and segments need new assets); auto-link CardioSim's paragraph text; tutor for new modules.
- **Phase 3:** nervous, renal, endocrine. **Phase 4:** digestive, muscular, skeletal.
  **Phase 5:** integumentary, lymphatic / immune, reproductive.
- Each module repeats the respiratory recipe: contracts → pages → flowcharts → courses → cases → questions → 3 tools →
  tests → review queue. The respiratory slice took one long session with parallel authors; clinical review is the
  slow step and is outside software's control.

## Honest size of what remains

Ten modules at the content floor is roughly 60 courses, 250 conditions with flowcharts, 150 procedure / equipment
topics, 100 cases, 1,000 questions and 30 tools, plus atlas work per module — and all of it needs clinical review.

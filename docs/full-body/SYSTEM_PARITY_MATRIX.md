# System parity matrix

Where each module stands against CardioSim, honestly. **Built** means present and software-tested in this branch;
it never means clinically reviewed. Content floor per module (specification): 6 courses × 4–8 lessons, 25 conditions,
15 diagnostic / procedure / equipment topics, 10 cases, 100 assessment items, 3 interactive tools.

Counted from the source on 2026-12-06 (plans in `heart-simulator/src/systems/<id>/plan.ts`, content in
`content/`, `impact/`, `learning/`); the floor and the completeness of every module listed in
`src/platform/modules/complete.ts` are enforced by `tests/modules.test.ts`, and every link by
`tests/platform-links.test.ts` (both pass: 62 tests).

Legend: ✅ built · 🟡 partly built · ⬜ not built. Review column: nobody qualified has reviewed any new content —
every page, flowchart, course, case and question is `draft` (AI-written, AI-checked).

## Content

Pages: A = anatomy, P = physiology, F = findings, Dx = procedures (diagnostic and therapeutic) + devices, D = drugs.
Questions: bank items + lesson check questions (the floor counts both).

| Module | Readiness | Atlas | Pages, all kinds (A / P / F) | Conditions (floor 25) | Dx + devices (floor 15) | Drugs | Courses (lessons) | Cases (10) | Questions (100) | Tools (3) | Flowcharts (nodes) | Clinical review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cardiovascular (CardioSim) | released | ✅ own 3D heart; 🟡 body atlas: heart walls, valves and vessels, simplified | ✅ CardioSim library | ✅ 43 | ✅ | ✅ medication cards with doses | ✅ 8 | ✅ 47 (simulator) | ✅ quiz + rhythm trainer | ✅ 8 | ✅ 43 | library reviewed at release; flowcharts draft |
| Respiratory | preview | 🟡 airway tree, diaphragm, five lung lobes (lobes from a second donor, fitted); no segments or pleura | 101 (13 / 14 / 15) | ✅ 27 | ✅ 18 + 8 | 6 | ✅ 6 (41) | ✅ 10 | ✅ 110 + 123 | ✅ 5 | ✅ 27 (356) | none |
| Nervous | preview | 🟡 brain, cerebellum, brainstem, ventricles, eyes, spinal cord (cord from a second donor, fitted); no peripheral nerves | 97 (14 / 14 / 15) | ✅ 28 | ✅ 16 + 2 | 8 | ✅ 6 (37) | ✅ 10 | ✅ 70 + 111 | ✅ 3 | ✅ 28 (341) | none |
| Renal / urinary | preview | 🟡 kidneys, ureters, bladder | 95 (14 / 13 / 14) | ✅ 28 | ✅ 17 + 1 | 8 | ✅ 6 (37) | ✅ 10 | ✅ 70 + 111 | ✅ 3 | ✅ 28 (379) | none |
| Digestive | preview | 🟡 organs (liver as segments) | 96 (14 / 14 / 14) | ✅ 28 | ✅ 18 + 0 | 8 | ✅ 6 (37) | ✅ 10 | ✅ 70 + 111 | ✅ 3 | ✅ 28 (358) | none |
| Muscular | preview | ✅ muscles layer | 92 (14 / 13 / 13) | ✅ 28 | ✅ 16 + 1 | 7 | ✅ 6 (36) | ✅ 10 | ✅ 79 + 108 | ✅ 3 | ✅ 28 (294) | none |
| Skeletal | preview | ✅ skeleton layer | 93 (14 / 12 / 14) | ✅ 28 | ✅ 16 + 2 | 7 | ✅ 6 (38) | ✅ 10 | ✅ 70 + 114 | ✅ 3 | ✅ 28 (283) | none |
| Integumentary | preview | 🟡 skin surface | 96 (13 / 13 / 15) | ✅ 28 | ✅ 17 + 1 | 9 | ✅ 6 (36) | ✅ 10 | ✅ 70 + 108 | ✅ 3 | ✅ 28 (267) | none |
| Endocrine | preview | 🟡 adrenals, pituitary, pineal (male only); no thyroid or parathyroids | 96 (13 / 13 / 14) | ✅ 28 | ✅ 16 + 2 | 10 | ✅ 6 (37) | ✅ 10 | ✅ 70 + 111 | ✅ 3 | ✅ 28 (353) | none |
| Lymphatic / immune | preview | 🟡 spleen, thymus; no lymph nodes | 95 (14 / 13 / 14) | ✅ 28 | ✅ 16 + 2 | 8 | ✅ 6 (36) | ✅ 10 | ✅ 70 + 108 | ✅ 3 | ✅ 28 (370) | none |
| Reproductive | preview | 🟡 male organs in 3D; female organs listed with links | 98 (14 / 14 / 14) | ✅ 28 | ✅ 18 + 0 | 10 | ✅ 6 (37) | ✅ 10 | ✅ 70 + 111 | ✅ 3 | ✅ 28 (302) | none |
| Hematology & Laboratory Medicine | preview | n/a (not anatomical) | 95 (12 / 13 / 14) + 93 lab tests, 10 panels | ✅ 28 | ✅ 16 + 2 | 10 | ✅ 6 (38) | ✅ 10 | ✅ 70 + 114 | ✅ 3 + Lab Explorer | ✅ 28 (330) | none |

**The ten new modules together:** 953 pages (280 conditions), 280 flowcharts with 3,277 nodes (2,481 overview,
796 advanced) and 3,560 edges, 60 courses with 369 lessons and 1,107 lesson checks, 100 cases, 709 bank questions,
30 tools. With respiratory: 1,054 pages, 307 flowcharts, 410 lessons, 110 cases, 2,049 assessment items, 35 tools.
Whole platform (knowledge graph): 1,538 canonical pages, 350 conditions each with its own flowchart.

## What each module still lacks compared with CardioSim

Shared by every new module (respiratory included):

- **Clinical review.** Nothing is reviewed; `CLINICAL_REVIEW_QUEUE.md` lists what authors were unsure of.
  Sources are recorded from knowledge (`CLINICAL_SOURCE_REGISTER.md`), not yet looked up and checked.
- **A dedicated 3D organ model.** CardioSim has its own beating heart; the new modules only highlight their organs in
  the shared body atlas (gaps in the Atlas column; see `ANATOMY_ASSET_REGISTER.md`).
- **Drug doses.** CardioSim's medication cards and Give meds carry doses; the new modules teach drug classes and
  principles and leave doses to the label and local protocol on purpose. Dosing content would need a decision and review.
- **A live simulator.** CardioSim's cases run on a beat-by-beat engine with a scope engine; module cases are staged
  decision cases with role tags (typical scope only), and module tools are focused trainers, not a whole-patient model.
- **A tutor.** CardioSim's tutor does not cover the new modules.
- **Real-device checks.** No module screen has been tried on a real phone, tablet or screen reader.

Module-specific gaps:

| Module | Still lacks |
| --- | --- |
| Respiratory | Lung segments and pleura (the five lobes are a second donor's, fitted to this body); outgoing links to the ten newer modules (written before they existed: 0 links into them). |
| Nervous | Peripheral nerves, nerve roots and cauda equina (the spinal cord is a second donor's, fitted to this body's canal). |
| Renal / urinary | Kidney interior (cortex, medulla, nephron) is not modelled; the nephron is drawn only inside the tools. |
| Digestive | No device topics (all 18 are procedures); liver is shown as segments only. |
| Endocrine | No thyroid or parathyroids in the model; the gonads are listed for both sexes when the system is picked. |
| Lymphatic / immune | Lymph nodes and lymphatic vessels. |
| Reproductive | One body (male donor): female organs are listed with links, not shown in 3D; no pregnancy model (owner decision, `ANATOMY_ASSET_REGISTER.md` §3). |
| Hematology & Lab Medicine | Lab definitions (93 tests, 10 panels) are draft like the rest; no reference-interval review per population. |
| Muscular, skeletal, integumentary | Atlas layers exist. The dataset has no facial or chewing muscles and lacks latissimus dorsi, rectus abdominis, internal oblique, transversus abdominis, quadratus lumborum and multifidus; no coccyx or ear ossicles. |

## Technical parity (platform features every module gets)

| Feature | CardioSim | New modules |
| --- | --- | --- |
| Deep links to every page and section | ✅ `/?go=node/<id>` (new) | ✅ |
| Phone Back button / history | ✅ | ✅ |
| Role-aware content | ✅ 7 roles, scope engine | 🟡 role notes, role-filtered questions, scope tags in cases (11 roles); no scope *engine* |
| Search | ✅ own search | ✅ platform search (titles and aliases, all modules) |
| Tutor | ✅ | ⬜ |
| Offline (PWA) | ✅ | 🟡 each module's content, flowcharts, learning and tools are their own chunks, cached once visited; not precached |
| Progress | ✅ | ✅ local, spaced repetition (no accounts or sync) |
| Phone / tablet / desktop layouts | ✅ e2e on 5 sizes | ✅ e2e on 5 sizes (`e2e/platform.spec.ts`) |
| Accessibility | ✅ | 🟡 keyboard and labels built; flowcharts have written summaries; not tested with a screen reader |

Specialty pathways: 34 registered, all *preview* (a pathway is preview once it curates at least three real pages;
each now curates 25–52). See `CURRICULUM_MAP.md`.

# Content link register

Generated from the content on 2026-12-06 with
`LINK_REPORT=<file> npx vitest run tests/platform-links.test.ts` (in `heart-simulator/`) for the knowledge-graph
numbers, and a source count of `[[…]]` links and flowchart `refs` per module for the per-system numbers. Regenerate
after content changes.

**Broken links: 0. Missing section anchors: 0. Orphan platform pages: 0** (the tests fail otherwise). All twelve
modules are complete (`COMPLETE_MODULES`), so no link is tolerated as "pending" any more.

| Measure | Count |
| --- | --- |
| Canonical pages (nodes) | 1,538 |
| Typed relations (edges) | 15,008 |
| Inline links in page text and flowchart references (graph mentions) | 32,576 |
| Links written by the ten new modules (pages, flowcharts, lessons, cases, questions) | 36,321 (29,358 `[[…]]` text links + 6,963 flowchart refs) |
| … of which land on a page owned by another system | 16,830 (46 %) |

## Pages by kind

| Kind | Count |
| --- | --- |
| system | 12 |
| specialty | 34 |
| tool | 45 |
| anatomy | 211 |
| physiology | 146 |
| finding | 156 |
| condition | 350 |
| procedure | 228 |
| device | 100 |
| drug | 153 |
| lab | 103 |

## Relations by type

| Relation | Count |
| --- | --- |
| see-also | 7,332 |
| may-cause | 1,704 |
| teaches | 1,351 |
| treats | 878 |
| used-in | 711 |
| suggests | 691 |
| differential-of | 592 |
| located-in | 427 |
| part-of | 267 |
| measures | 259 |
| associated-with | 184 |
| complication-of | 179 |
| causes | 128 |
| prerequisite-of | 128 |
| contraindicated-in | 78 |
| monitors | 74 |
| supplies | 19 |
| compensates-for | 6 |

## Links per module

Written by each module's pages, flowcharts, lessons, cases and questions. "Cross-system" = the target id is owned by a
different system (CardioSim ids → cardiovascular; respiratory ids → respiratory; `lab.` / `panel.` ids and the Lab
Explorer → hematology-labs; each plan's ids → its module).

| Module | `[[…]]` text links | Flowchart refs | Total | Cross-system | Cross-system share |
| --- | --- | --- | --- | --- | --- |
| Nervous | 3,240 | 930 | 4,170 | 1,761 | 42 % |
| Renal / urinary | 3,570 | 1,013 | 4,583 | 2,462 | 54 % |
| Digestive | 3,642 | 789 | 4,431 | 2,120 | 48 % |
| Muscular | 3,010 | 547 | 3,557 | 1,906 | 54 % |
| Skeletal | 2,705 | 521 | 3,226 | 1,391 | 43 % |
| Integumentary | 2,380 | 531 | 2,911 | 1,184 | 41 % |
| Endocrine | 2,930 | 678 | 3,608 | 1,761 | 49 % |
| Lymphatic / immune | 2,604 | 651 | 3,255 | 1,689 | 52 % |
| Reproductive | 2,387 | 596 | 2,983 | 1,394 | 47 % |
| Hematology & Lab Medicine | 2,890 | 707 | 3,597 | 1,162 | 32 % |
| Respiratory | 3,420 | 772 | 4,192 | 1,128 | 27 % |

## Cross-system link matrix

Rows: the module that writes the link. Columns: the system that owns the target page. Diagonal = links within the
module. Counts include text links and flowchart refs. CardioSim's own text is not auto-linked, so it has no row.

| from \ to | cardio | resp | nerv | renal | dig | musc | skel | integ | endo | immune | repro | heme-labs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Nervous | 247 | 232 | **2,409** | 196 | 111 | 142 | 76 | 88 | 186 | 92 | 28 | 363 |
| Renal | 402 | 163 | 169 | **2,121** | 193 | 74 | 90 | 38 | 216 | 202 | 112 | 803 |
| Digestive | 121 | 208 | 125 | 303 | **2,311** | 17 | 52 | 22 | 131 | 251 | 58 | 832 |
| Muscular | 253 | 241 | 275 | 156 | 35 | **1,651** | 265 | 87 | 98 | 72 | 7 | 417 |
| Skeletal | 84 | 119 | 187 | 74 | 30 | 209 | **1,835** | 90 | 74 | 90 | 18 | 416 |
| Integumentary | 65 | 94 | 87 | 92 | 31 | 78 | 89 | **1,727** | 84 | 305 | 13 | 246 |
| Endocrine | 209 | 110 | 184 | 309 | 123 | 30 | 73 | 55 | **1,847** | 41 | 77 | 550 |
| Lymphatic / immune | 125 | 299 | 92 | 138 | 97 | 28 | 47 | 155 | 51 | **1,566** | 17 | 640 |
| Reproductive | 95 | 63 | 82 | 214 | 112 | 7 | 49 | 31 | 121 | 112 | **1,589** | 508 |
| Hematology & Labs | 222 | 127 | 80 | 112 | 153 | 14 | 58 | 42 | 34 | 276 | 44 | **2,435** |
| Respiratory | 495 | **3,057** | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 633 |

Respiratory also links 7 times to system pages (`sys.*`). Lab tests are the most-linked shared targets (every module
links to `lab.*` pages); the weakest pair is reproductive ↔ muscular (7 links each way).

## Rules (`AUTHORING_GUIDE.md` §1.8 and §3)

- **One owner per concept.** Every id is canonical and unique across the platform; a module plans its ids
  (`src/systems/<id>/plan.ts`) before writing, so pages can link to pages not yet written. If a page exists elsewhere
  (CardioSim, respiratory, the lab catalog), link to it — never restate it as a second page.
- **Typed inline links**: `[[id]]`, `[[id|text]]` or `[[id#section|text]]`; link the first relevant mention in each
  section, never a page to itself, never an ambiguous abbreviation. A page needs at least three links.
- **Flowchart nodes** reference canonical pages through `refs`; these count as mentions (backlinks) too.
- **No fake links.** A concept with no page stays plain text and goes into the hand-off note as curriculum backlog.

## Tests that enforce them

| Test | What it checks |
| --- | --- |
| `tests/platform-links.test.ts` | Every typed relation, inline link and flowchart ref lands on an existing page, and every `#section` anchor exists; courses, cases and questions link only to existing pages; specialty pathways curate only existing pages; no platform article or lab test is an orphan; every condition (CardioSim and platform) has its own flowchart. |
| `tests/modules.test.ts` | Plan ids are unique across all modules and the older content and match their kind; a module writes only its planned pages, each once and valid; a complete module has every planned page, flowchart, course and case and at least 100 assessment items. |
| `tests/platform-content.test.ts` | Respiratory and lab content implements exactly its canonical id lists. |
| `tests/platform-registry.test.ts` | Specialty pathways curate only pages that exist. |

## Known gaps

- CardioSim's own paragraph text is not yet auto-linked (see `KNOWLEDGE_GRAPH_SPEC.md` → CardioSim retrofit), so
  nothing in CardioSim links out to the new modules except through relations and pathways.
- The respiratory module was written before the ten newer modules and has **no links into them** (0 in the matrix).
- Lessons, cases and questions are link *sources* but not link *targets* (no `lesson.` / `case.` nodes).

### Concepts with no page (curriculum backlog)

Collected from the authors' 97 hand-off notes (about 1,000 distinct names), deduplicated and ranked by how many notes
mention them. Left as plain text in the content, never as dead links. "Mentions" counts notes, not occurrences.

| # | Concept | Mentions | Raised by |
| --- | --- | --- | --- |
| 1 | Abdominal aortic aneurysm | 8 | digestive, renal, skeletal |
| 2 | Osmotic demyelination syndrome | 8 | endocrine, renal |
| 3 | Charcot foot / neuroarthropathy | 6 | endocrine, integumentary, skeletal |
| 4 | Antiphospholipid syndrome | 6 | hematology, integumentary, immune, reproductive |
| 5 | Giant cell arteritis | 6 | immune, muscular, nervous |
| 6 | Abdominal wall and inguinal hernia | 6 | digestive |
| 7 | Refeeding syndrome | 5 | digestive, muscular, renal |
| 8 | Procedural sedation | 5 | digestive, skeletal |
| 9 | Alcohol withdrawal | 5 | digestive, nervous |
| 10 | Sheehan syndrome | 5 | endocrine, reproductive |
| 11 | Uterine rupture | 5 | reproductive |
| 12 | Scaphoid fracture | 5 | skeletal |
| 13 | Hypertension / hypertensive emergency (no page anywhere, CardioSim included) | 4 | endocrine, muscular, nervous, renal |
| 14 | Serotonin syndrome | 4 | integumentary, muscular, nervous |
| 15 | Wernicke encephalopathy (and thiamine as a drug, 3) | 4 | digestive, nervous, reproductive |
| 16 | Hepatocellular carcinoma | 4 | digestive |
| 17 | Toxic megacolon | 4 | digestive |
| 18 | Hypoparathyroidism | 4 | endocrine, skeletal |
| 19 | Agranulocytosis | 4 | endocrine |
| 20 | Calcium gluconate (drug) | 4 | endocrine, reproductive |
| 21 | Methemoglobinemia | 4 | hematology, integumentary, immune |
| 22 | Hereditary spherocytosis | 4 | hematology |
| 23 | Myelodysplastic syndromes | 4 | hematology |
| 24 | Chronic venous insufficiency / venous stasis dermatitis | 4 | hematology, integumentary, immune |
| 25 | Amniotic fluid embolism | 4 | hematology, reproductive |
| 26 | CAR T-cell therapy | 4 | hematology, immune |
| 27 | Hereditary angioedema (angioedema has a page) | 4 | immune |
| 28 | Pneumocystis pneumonia | 4 | immune |
| 29 | Uterine inversion | 4 | reproductive |
| 30 | Dermoscopy | 4 | integumentary |
| 31 | Opioid analgesics as a drug class | 3 | digestive, nervous, renal |
| 32 | SGLT2 inhibitors | 3 | endocrine, renal |
| 33 | Lithium | 3 | nervous, renal |
| 34 | Ischemic colitis | 3 | digestive |
| 35 | Helicobacter pylori infection | 3 | digestive |
| 36 | Irritable bowel syndrome | 3 | digestive, reproductive |
| 37 | Hemophagocytic lymphohistiocytosis | 3 | hematology, immune |
| 38 | TRALI and TACO as their own pages (now inside transfusion reactions) | 3 | hematology |
| 39 | Hemolytic disease of the fetus and newborn | 3 | hematology, reproductive |
| 40 | Prostatitis | 3 | renal, reproductive |

Some concepts named in early hand-off notes have since got pages (for example `cond.c-difficile-infection`,
`drug.nsaids`, `drug.metformin`) and are left out of the list. Reviewer questions attached to these concepts are in
`CLINICAL_REVIEW_QUEUE.md`.

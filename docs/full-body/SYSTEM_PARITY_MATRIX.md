# System parity matrix

Where each module stands against CardioSim, honestly. **Built** means present and software-tested in this branch;
it never means clinically reviewed. Content floor per module (specification): 6 courses × 4–8 lessons, 25 conditions,
15 diagnostic / procedure / equipment topics, 10 cases, 100 assessment items, 3 interactive tools.

Legend: ✅ built · 🟡 partly built · ⬜ not built. Review column: nobody qualified has reviewed any new content.

| Module | Readiness | Atlas | Anatomy / physiology pages | Conditions (floor 25) | Dx / procedures / equipment (floor 15) | Courses (6) | Cases (10) | Questions (100) | Tools (3) | Flowcharts | Clinical review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cardiovascular (CardioSim) | released | ✅ own 3D heart; 🟡 body atlas heart has no ventricular surface | ✅ | ✅ 43 | ✅ | ✅ 8 | ✅ 47 | ✅ | ✅ 8 | ✅ 43 (draft) | flowcharts: none |
| Respiratory | preview | 🟡 airway tree only, no lung surface | ✅ 13 + 14 | ✅ 27 | ✅ 18 procedures, 8 devices, 6 drugs, 15 findings | ✅ 6 (41 lessons) | ✅ 10 | ✅ 110 (+123 lesson checks) | ✅ 5 (blood gas, ventilator, spirometry, oxygen, lung sounds) | ✅ 27 | none |
| Hematology & Laboratory Medicine | preview (labs only) | n/a | ⬜ | ⬜ 0 | 🟡 93 lab tests, 10 panels | ⬜ | ⬜ | ⬜ | 🟡 1 (Lab Explorer with unit converter) | ⬜ | none |
| Nervous | planned | 🟡 brain, eyes | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | — |
| Renal / urinary | planned | 🟡 kidneys, ureters, bladder | ⬜ | ⬜ | 🟡 kidney labs exist | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | — |
| Digestive | planned | 🟡 organs (liver as segments) | ⬜ | ⬜ | 🟡 liver / pancreas labs exist | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | — |
| Endocrine | planned | 🟡 adrenals, pituitary, pineal (no thyroid) | ⬜ | ⬜ | 🟡 endocrine labs exist | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | — |
| Muscular | planned | ✅ muscles layer | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | — |
| Skeletal | planned | ✅ skeleton layer | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | — |
| Integumentary | planned | 🟡 skin surface | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | — |
| Lymphatic / immune | planned | 🟡 spleen, thymus only | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | — |
| Reproductive | planned | 🟡 male only | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | — |

## Technical parity (platform features every module gets)

| Feature | CardioSim | New modules |
| --- | --- | --- |
| Deep links to every page and section | ✅ `/?go=node/<id>` (new) | ✅ |
| Phone Back button / history | ✅ | ✅ |
| Role-aware content | ✅ 7 roles, scope engine | 🟡 role notes, role-filtered questions, scope tags in cases (11 roles); no scope *engine* |
| Search | ✅ own search | ✅ platform search (titles and aliases, all modules) |
| Tutor | ✅ | ⬜ |
| Offline (PWA) | ✅ | 🟡 models and chunks are cached once visited; not precached |
| Progress | ✅ | ✅ local, spaced repetition |
| Phone / tablet / desktop layouts | ✅ e2e on 5 sizes | ✅ e2e on 5 sizes (`e2e/platform.spec.ts`) |
| Accessibility | ✅ | 🟡 keyboard and labels built; not tested with a screen reader |

Specialty pathways: 34 registered; those with at least three curated pages are *preview*, the rest *planned*.

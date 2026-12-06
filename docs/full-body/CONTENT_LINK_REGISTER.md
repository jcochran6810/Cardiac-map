# Content link register

Generated from the content on 2026-12-06 with
`LINK_REPORT=<file> npx vitest run tests/platform-links.test.ts` (in `heart-simulator/`). Regenerate after content changes.

**Broken links: 0. Missing section anchors: 0. Orphan platform pages: 0** (the test fails otherwise).

| Measure | Count |
| --- | --- |
| Canonical pages (nodes) | 555 |
| Typed relations (edges) | 4574 |
| Inline links in text and flowchart references | 5443 |

## Pages by kind

| Kind | Count |
| --- | --- |
| system | 12 |
| specialty | 34 |
| tool | 15 |
| anatomy | 75 |
| condition | 70 |
| procedure | 62 |
| drug | 68 |
| device | 87 |
| physiology | 14 |
| finding | 15 |
| lab | 103 |

## Relations by type

| Relation | Count |
| --- | --- |
| see-also | 2674 |
| treats | 491 |
| used-in | 451 |
| located-in | 281 |
| may-cause | 169 |
| teaches | 132 |
| part-of | 89 |
| suggests | 87 |
| differential-of | 46 |
| measures | 41 |
| complication-of | 36 |
| causes | 25 |
| associated-with | 18 |
| prerequisite-of | 16 |
| monitors | 11 |
| compensates-for | 4 |
| supplies | 2 |
| contraindicated-in | 1 |

## Known limits

- CardioSim's own paragraph text is not yet auto-linked (see KNOWLEDGE_GRAPH_SPEC.md → CardioSim retrofit).
- Lessons, cases and questions are link *sources* but are not yet link *targets* (no `lesson.` / `case.` nodes).
- Concepts that authors wanted to link but that have no page are listed as curriculum backlog in
  `CLINICAL_REVIEW_QUEUE.md`; they were left as plain text, never as dead links.

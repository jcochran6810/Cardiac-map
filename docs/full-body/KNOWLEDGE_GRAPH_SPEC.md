# Knowledge graph specification

Code: `heart-simulator/src/platform/knowledge/` (`types.ts`, `ids.ts`, `markup.ts`, `known.ts`, `registry.ts`).

## Nodes

One node per canonical concept: `{ id, kind, title, aliases, systemIds, specialtyIds, summary, anchors, review, home }`.
Kinds: system, specialty, tool, anatomy, physiology, finding, condition, procedure, device, drug, lab (tests and panels).
`home` decides how a node opens (CardioSim's library, a platform article, a lab page, a tool, a module, a pathway).

Ids are stable and unique: CardioSim's are bare slugs (`hyperkalemia`); new ones are `<prefix>.<slug>`
(`cond.asthma`, `lab.potassium`, `tool.abg-trainer`). The full lists are in `ids.ts` and `src/types/content.ts`.

## Edges (typed, directed)

`teaches`, `see-also`, `located-in`, `part-of`, `supplies`, `prerequisite-of`, `used-in`, `treats`,
`contraindicated-in`, `measures`, `monitors`, `causes`, `may-cause`, `associated-with`, `complication-of`,
`compensates-for`, `suggests`, `differential-of`. Read forwards only ("X treats Y" never implies the inverse); the UI
words each direction separately (`RELATION_LABEL`). Each edge carries optional context, qualifiers and source ids.

## Inline links

Plain text with `[[id]]`, `[[id|label]]`, `[[id#section|label]]`. Rendered by `LinkedText` as real `<a href>` links
(open in a new tab, copy, screen-reader "link") with a hover / focus preview (kind, title, summary, review state).
Every inline link is also a *mention*, which gives each page its "Also mentioned in" backlinks.

## Deep links

`/?go=node/<id>` and `/?go=node/<id>%23<section>` open any page at a section; `#multisystem-effects` opens a
condition's flowchart. Unknown ids show a "This page does not exist" page, never a blank screen.

## Rules enforced by tests (`tests/platform-links.test.ts`, `platform-content.test.ts`, `impact-graphs.test.ts`)

1. Every relation, inline link, flowchart reference, lesson, case, question and pathway entry points at a node that exists.
2. Every `#section` exists on its target.
3. No platform article or lab test is an orphan.
4. Every condition (CardioSim's and each module's) has its own multisystem flowchart.
5. A page never links to itself.

## CardioSim retrofit

CardioSim's library is read through an adapter (no content was rewritten): its structures, conditions, procedures,
drugs and cath-lab items become nodes, and its existing `related…` fields become edges. Each CardioSim page now shows
"Across the body" links to lab tests, other systems' pages and pathways, and each of its 43 conditions shows its flowchart.
**Not done yet:** CardioSim's own paragraph text is not auto-linked (its bullets are still plain text). That needs a
lexicon linker with reviewed ambiguity rules; it is on the roadmap.

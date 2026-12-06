# AI-assisted accuracy check, 2026-12-06 — hematology-labs module — not a clinical review

This is an automated check by an AI model, not a clinician. It does not make any page "reviewed":
every `review: 'draft'` / `reviewStatus: 'draft'` was left as it was. No source document was opened
during the check, so a number attributed to a source was judged only against the checker's own
knowledge of that source, never confirmed against the text.

## Scope and method

All files are under `heart-simulator/src/systems/hematology-labs/`.

| File | How it was read |
| --- | --- |
| `content/drugs.ts` | in full |
| `content/conditions-a.ts`, `content/conditions-b.ts` | in full, as text with links and role-note boilerplate filtered out |
| `content/procedures.ts`, `content/findings.ts` | skimmed in full |
| `content/physiology.ts`, `content/anatomy.ts` | every line with a number checked; the prose skimmed |
| `learning/questions-a.ts`, `learning/questions-b.ts` | in full (about 60 questions, every key worked) |
| `learning/cases-a.ts`, `learning/cases-b.ts` | in full (stages, options and grades) |
| `learning/courses-a.ts`, `learning/courses-b.ts` | all ~111 knowledge checks dumped and worked; the lesson lines that carry a number checked |
| `impact/a.ts`, `impact/b.ts` | all 330 node titles and texts read; the edge labels only skimmed |

Result: 4 fixes (5 text edits in 3 files) and 13 items for a clinician.

## Fixed

| File | Id | What | Why |
| --- | --- | --- | --- |
| `content/conditions-a.ts` | `cond.hemorrhagic-shock` (red flags) | "a negative base deficit" became "a large base deficit (negative base excess)" | Wrong sign. Hypoperfusion gives a positive base deficit, which is the same as a negative base excess. |
| `content/conditions-a.ts` | `cond.hemophilia` (management) | "at the first sign of a significant bleed, ideally within the hour" became "as early as possible" | The one-hour figure sits under WFH guidance. As the checker recalls it, WFH 2020 says "as early as possible, ideally within 2 hours", so the number was unsupported. |
| `learning/cases-a.ts` | `hematology-labs.case.trauma-hemorrhage`, stage `en-route` (`after`) | "arrives 25 minutes after injury plus transport" became "arrives about 40 minutes after injury" | The timeline contradicted itself: the scene stage is at 15 min and the en-route vitals at about 30 min after injury, so arrival could not be at 25 min. |
| `learning/courses-a.ts` | `hematology-labs.course.foundations.white-cells-and-differential.c2` | Stem white counts 2.0 / 20 became 1.5 / 15 × 10^9/L; keyed option ANC "1.6 versus 16" became "1.2 versus 12" | The key was wrong. An ANC of 1.6 × 10^9/L is not neutropenic under the module's own threshold of <1.5 (`find.neutropenia`, with 1.0–1.5 graded mild). The question's teaching point (same percentage, different absolute count) is unchanged. |

Checks run from `heart-simulator/` after the edits:

- `node scripts/typecheck-files.mjs` on the three edited files: passed (exit 0).
- `PARTS=<the three files> npx vitest run tests/part-check.test.ts`: passed (3/3).

## For a clinician

| File | Id | Question |
| --- | --- | --- |
| `learning/cases-a.ts` | `case.trauma-hemorrhage`, stage `scene` | Is "place two large-bore lines on scene" fairly graded "acceptable" for a penetrating-torso patient? Some would grade it as a delay to transport. |
| `learning/cases-a.ts` | `case.transfusion-reaction`, stage `hemolysis-results` | Is the diuretic option fairly graded "acceptable" in acute hemolysis, where the priority is fluids for urine output? |
| `learning/cases-a.ts` | `case.transfusion-reaction` (urticarial branch) | Does the case's policy for restarting a unit after isolated hives match local practice it should teach? |
| `content/drugs.ts` | `drug.tranexamic-acid` | The CRASH-2 regimen (1 g over 10 min, then 1 g over 8 h) is given, attributed to the trial. Is a dose wanted here under the authoring guide? It is arguably a widely standardised adult dose. |
| `content/conditions-a.ts` | `cond.sickle-cell-disease`, `cond.acute-chest-syndrome` | Confirm the attributions to NHLBI: fever threshold 38.5 °C, and oxygen when SpO2 is below 95%. The checker believes they are correct but did not verify them. |
| `content/conditions-a.ts` | `cond.trauma-induced-coagulopathy` | Confirm the European trauma guideline fibrinogen threshold of "about 1.5 g/L" (believed correct). |
| `content/conditions-a.ts` | `cond.von-willebrand-disease` | Confirm the 2021 ASH/ISTH/NHF/WFH thresholds of 0.30 and 0.30–0.50 IU/mL (believed correct). |
| `content/conditions-a.ts` | `cond.hemophilia` | "About a third of cases arise from a new mutation": this is commonly cited, but the checker did not verify it. |
| `content/conditions-a.ts` | `cond.hemophilia` | Confirm the replacement wording "as early as possible" (see Fixed), or restore a time figure checked against WFH 2020. |
| `learning/cases-b.ts` | `itp-low-platelets` | Confirm the statement attributed to ASH 2019 on admission below 20 × 10^3/µL (believed correct). |
| `content/procedures.ts` | `dev.rapid-infuser` | Confirm the statement that platelets are not run through a warmer or rapid infuser. |
| `learning/courses-a.ts` | lesson near line 1088 | This lesson uses g/L (95, 150 g/L) where the rest of the module uses g/dL. That is a unit inconsistency, not an error. Should one unit be used throughout? |
| whole module | — | All numbers attributed to named sources (WHO cut-offs, CLSI order of draw, PROPPR, CRASH-2, ASH, WFH, NHLBI, EU trauma guideline) need confirming against the source text, which this check could not open. |

## Not checked

- No source document was opened, and no attribution was confirmed against its source text.
- `tools/` was out of scope.
- `content/index.ts`, `impact/index.ts` and `learning/index.ts` were not opened (re-exports only).
- Impact graph edge labels and summaries were only skimmed; the node texts were read.
- The prose of `physiology.ts`, `anatomy.ts`, `procedures.ts` and `findings.ts` was skimmed, not read line by line.
- Course lesson prose without numbers was not read in full; all knowledge checks were.
- Nothing was checked against pediatric or obstetric practice beyond the module's existing caveats.

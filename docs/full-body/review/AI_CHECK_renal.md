# AI-assisted accuracy check, 2026-12-06 — renal module — not a clinical review

This is an automated check by an AI model, not a review by a clinician. It does not make any page
"reviewed": every `review: 'draft'` / `reviewStatus: 'draft'` marker was left unchanged. Statements were
compared with general medical knowledge only; **no source document was opened**, so "attributed to a
source" could not be confirmed for any number.

## Scope and method

Files under `heart-simulator/src/systems/renal/` (tools were out of scope):

| File | How it was read |
| --- | --- |
| `content/drugs.ts` (7 drug pages) | In full |
| `content/conditions-a.ts` (13 conditions), `content/conditions-b.ts` (15 conditions) | In full |
| `content/findings.ts`, `content/procedures.ts`, `content/physiology.ts` | In full (repeated boilerplate skipped) |
| `content/anatomy.ts` | Only lines with numbers or positions; role notes and other prose not read |
| `impact/a.ts`, `impact/b.ts` (28 flowcharts) | Summaries (first ~400 characters of the long ones), every node title and text, every edge label; `advanced` notes mostly not read |
| `learning/questions-a.ts`, `learning/questions-b.ts` (70 questions) | In full; every answer key and calculation checked |
| `learning/cases-a.ts`, `learning/cases-b.ts` (10 cases) | In full; every option grading and debrief checked |
| `learning/courses-a.ts`, `learning/courses-b.ts` (6 courses) | First two and a half lessons of course 1 in full; for the rest, every line containing a number or unit, and all 111 lesson check questions (stem, keyed answer, explanation) |
| `content/index.ts`, `impact/index.ts`, `learning/index.ts` | Not opened (re-exports only) |

Result: 1 fix, 10 items for a clinician. No wrong answer key, no question with two defensible keys, no
disallowed drug dose (the drug pages give no doses; the only quantities are widely standard definitions and
thresholds) and no contradiction between pages was found. Calculations checked: eGFR examples against
CKD-EPI 2021, calculated osmolality, clearance, CKD G/A staging, KDIGO AKI thresholds.

## Fixed

| File | Id | What | Why |
| --- | --- | --- | --- |
| `learning/questions-a.ts` | `renal.q.oliguria-working-definition` (explanation) | "Less than 0.5 mL/kg per hour (roughly under 400–500 mL per day)" changed to "Less than 0.5 mL/kg per hour is the usual working threshold on an hourly chart (a daily total under about 400–500 mL is the other common definition)". Key, options and links unchanged. | The two figures are not equivalent: 0.5 mL/kg/h in a 70 kg adult is about 840 mL a day. `find.oliguria` and the assessment course already give them as two separate definitions. |

Checks after the edit: `node scripts/typecheck-files.mjs src/systems/renal/learning/questions-a.ts` passed;
`PARTS=src/systems/renal/learning/questions-a.ts npx vitest run tests/part-check.test.ts` passed.

## For a clinician

Nothing below was changed.

| File | Id | Question |
| --- | --- | --- |
| `content/conditions-a.ts`, `learning/questions-b.ts` | `cond.hepatorenal-syndrome` (diagnosis); `renal.q.hepatorenal-syndrome-recognition` | Criteria are taught as no improvement after two days of diuretic withdrawal and albumin (the 2015 International Club of Ascites wording). Later consensus statements revised and shortened this. Which version should be taught? |
| `content/drugs.ts`, `content/conditions-b.ts`, `learning/cases-b.ts`, `learning/questions-b.ts` | `drug.hypertonic-saline`, `cond.hyponatremia`, the hyponatremia case, the overcorrection question | Correction limits are given as 10 mmol/L in the first 24 hours and 8 mmol/L per following 24 hours (European 2014), elsewhere "8 to 10". Consistent and caveated, but US practice and high-risk patients use lower limits. Is the wording acceptable for all intended audiences? |
| `content/conditions-b.ts` | `cond.hypernatremia` | Correction limit "about 10 to 12 mmol/L per 24 hours" (caveated). Confirm, given recent debate about faster correction in adults. |
| `content/conditions-b.ts`, `learning/cases-a.ts`, `learning/courses-a.ts` | `cond.kidney-stones`, the renal colic case, the stones lesson | "Urine volume of at least 2.5 L a day" is attributed to the AUA guideline; alpha-blocker benefit "strongest for larger stones"; NSAID as first analgesic in colic; "stones up to about 5 mm usually pass". Confirm against the cited AUA documents. |
| `content/conditions-b.ts`, `learning/cases-a.ts` | `cond.urinary-retention`, the retention case | Complete drainage is taught, with staged clamping "not shown to help". Local policies differ; confirm the wording. |
| `content/conditions-a.ts`, `impact/a.ts` | `cond.hemolytic-uremic-syndrome` | The population includes children. Statements on early isotonic fluid and on avoiding antibiotics are caveated but need a paediatric check; the cited sources (KDIGO AKI, OpenStax) may not cover HUS in this detail. |
| `content/conditions-a.ts`, `impact/a.ts`, `learning/courses-b.ts` | `cond.contrast-associated-kidney-injury` and the contrast lesson | The eGFR below 30 risk threshold, the prophylaxis statements and the time course (rise in 24–48 h, peak at 3–5 days, recovery in 1–2 weeks) are attributed to the ACR–NKF 2020 statement. Confirm that the source contains them. |
| `learning/cases-b.ts` | the rhabdomyolysis case | Intravenous calcium is graded as correct for hyperkalemia with ECG changes while serum calcium is low; the place of bicarbonate and mannitol is treated as uncertain. Confirm the wording about calcium in rhabdomyolysis (later rebound hypercalcemia). |
| `learning/cases-a.ts` | the hyperkalemia case | Calcium is given for peaked T waves, and glucose and potassium re-checks follow "local protocol". Confirm that the threshold for calcium and the monitoring advice match current practice. |
| `impact/a.ts`, `impact/b.ts` | several graphs (for example `cond.renal-tubular-acidosis`, `cond.hyponatremia`, `cond.hypernatremia`) | A few edges with relation `compensates` run from the disturbance to the compensation (for example acidosis → deeper breathing), while others run from the compensation back to the disturbance. The medical content is correct; decide which direction the flowchart should use. |

## Not checked

- No source was opened: every attribution of a number to KDIGO, AUA, IDSA, ACR–NKF, the European
  hyponatremia guideline, Tietz or OpenStax is unverified.
- `content/anatomy.ts`: prose without numbers, and the role notes, were not read.
- `learning/courses-a.ts` and `learning/courses-b.ts`: lesson prose without numbers after the first lessons
  of course 1 was not read; objectives, activities and summaries only where they contained numbers.
- `impact/a.ts`, `impact/b.ts`: most `advanced` notes, qualifiers, time scales, node `refs` and the tail of
  the longer accessible summaries were not read; graph structure (entry nodes, system tags) was not checked.
- Role notes across all content files were read only in part.
- Whether link targets (`[[...]]`, `refs`) exist and whether source ids are in the register (the part check
  covers the edited file only).
- Tools (`tools/`), 3D anatomy, layout and anything outside `src/systems/renal/`.
- Paediatric, pregnancy and transplant-specific content was not assessed beyond obvious errors.

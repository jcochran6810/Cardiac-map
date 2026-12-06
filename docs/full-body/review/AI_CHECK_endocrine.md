# AI accuracy check: endocrine system

**This is an AI check, not a clinical review.** Date: 2026-12-06. An AI accuracy checker, not a clinician, wrote it. It
does not make any page "reviewed": every `review: 'draft'` / `reviewStatus: 'draft'` stays as it was.

## Files read

All paths are under `heart-simulator/src/systems/endocrine/`.

Read in full:

- `content/conditions-a.ts`: 14 conditions (type 1, type 2 and gestational diabetes, metabolic syndrome, obesity, DKA,
  HHS, hypoglycemia, hypothyroidism, myxedema coma, hyperthyroidism, Graves disease, thyroid storm, nodules and cancer).
- `content/conditions-b.ts`: 14 conditions (adrenal insufficiency, adrenal crisis, Cushing syndrome, primary
  aldosteronism, pheochromocytoma, hypopituitarism, pituitary adenoma, apoplexy, acromegaly, DI, SIADH, hypercalcemia,
  hypocalcemia, hyperparathyroidism).
- `content/drugs.ts`: 10 drug pages.
- `learning/questions-a.ts` and `learning/questions-b.ts`: every item and its answer key.
- `learning/cases-a.ts` and `learning/cases-b.ts`: 10 cases. Every stage, option and quality grading was checked, and so
  were the synthetic lab values (osmolality, anion gap, corrected calcium).
- Quiz items in `learning/courses-a.ts` and `learning/courses-b.ts`: every item and its answer key.
- `content/procedures.ts`: read in full for capillary glucose, OGTT, insulin injection, insulin infusion, hypoglycemia
  treatment, sick-day rules, dexamethasone suppression test, ACTH stimulation test, water deprivation test, radioactive
  iodine and thyroidectomy.

Only sampled. Article lists were read, and every number, unit and dose was found by search and checked; the
surrounding prose was not read line by line:

- `content/procedures.ts`: diabetic foot and eye screening, thyroid ultrasound, FNA, pituitary MRI, CGM, insulin pump.
- `content/findings.ts`
- `content/physiology.ts`
- `content/anatomy.ts`
- `impact/a.ts` and `impact/b.ts`
- the lesson prose of `learning/courses-a.ts` and `learning/courses-b.ts` (only their quiz items were read in full).

## Fixed

| File | Id | What | Why |
| --- | --- | --- | --- |
| `content/conditions-b.ts` | `cond.adrenal-insufficiency` (diagnostics) | "The ACTH stimulation test confirms primary disease" became "confirms adrenal insufficiency, most reliably primary disease". | The test confirms adrenal insufficiency of either kind once it is established; the same page's next sentence and `proc.acth-stimulation-test` say so. The old wording implied it only diagnoses primary disease. |
| `learning/cases-a.ts` | `endocrine.case.hypoglycemia-unresponsive`, stage `scene` | "when he withdraws from the squeeze" became "when he reaches up toward the squeeze". | Eyes closed (E1), groans (V2) and withdrawal (M4) add up to GCS 7, but the vitals (`gcs: 8`) and the option feedback say GCS 8. Localizing (M5) makes the scene consistent with 8. |
| `learning/questions-b.ts` | `endocrine.q.low-albumin-check-ionized-calcium` (explanation) | "About half of blood calcium is bound to albumin" became "About 40 percent of blood calcium is bound to proteins, mostly albumin". | About half of blood calcium is free (ionized), as `content/physiology.ts` says. About 40% is protein-bound, mostly to albumin, and the rest is complexed. The old wording overstated the albumin-bound fraction. |

## For a clinician

| File | Id | Question |
| --- | --- | --- |
| `content/conditions-b.ts` | `cond.primary-aldosteronism` | Screening is described for targeted groups, following the 2016 Endocrine Society guideline (`src.aldosteronism-es-2016`). I believe a newer Endocrine Society guideline (2025) recommends screening everyone with hypertension, but I could not confirm it and it is not in the source register. Is the page outdated? |
| `content/conditions-b.ts`, `content/drugs.ts` | `cond.adrenal-crisis`, `drug.hydrocortisone` | The adult hydrocortisone dose for adrenal crisis is 100 mg IV/IM, attributed to `src.adrenal-insufficiency-es-2016`. It is widely standardised, but please confirm it meets the authoring guide's dose rule and is labelled adults only everywhere it appears. |
| `content/conditions-a.ts` | `cond.gestational-diabetes` | "Roughly doubling insulin output" in late pregnancy is an approximation. Is that acceptable for teaching? |
| `learning/courses-*.ts` | `course.common-conditions.hyperthyroidism-and-graves.c2` | It says uptake scans are "avoided during breastfeeding". Practice is usually to interrupt breastfeeding for a set time (it depends on the isotope), not to avoid the scan outright. Should this be reworded? `proc.radioactive-iodine` lists pregnancy and breastfeeding as contraindications for the procedure without separating the scan from therapy. |
| `content/conditions-a.ts`, `content/procedures.ts` | `cond.hypoglycemia`, `proc.hypoglycemia-treatment` | They say many protocols allow non-transport after an isolated insulin low. Practice varies by service. Is the wording cautious enough? |
| `content/procedures.ts` | `proc.acth-stimulation-test` | The 18 µg/dL cut-off is given with a note that newer assays use lower values. Should a lower assay-specific range (about 14–15 µg/dL) be named, or is the note enough? |

## Not checked

- `tools/`, `lib/` and `plan.ts`: out of scope for this check.
- The prose of the sampled files listed above, beyond their numbers, doses and units.
- The relations, wiki-link targets and source ids beyond what `tests/part-check.test.ts` checks.
- No source document was opened. Numbers were checked against general knowledge, not against the registered sources'
  text.

Checks run after the edits, from `heart-simulator/`:

- `node scripts/typecheck-files.mjs` on the three edited files: pass (exit 0).
- `PARTS=… npx vitest run tests/part-check.test.ts`: pass (3 / 3).

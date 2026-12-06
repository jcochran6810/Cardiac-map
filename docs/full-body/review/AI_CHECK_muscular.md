# AI-assisted accuracy check, 2026-12-06 — muscular module — not a clinical review

This is an AI accuracy check, not a review by a clinician. It does not make any page "reviewed": every
`review: 'draft'` / `reviewStatus: 'draft'` marker was left as it was. No source document was opened, so
any number credited to a source has been checked only for whether it is plausible, not against the source.

## Scope and method

Priority order, as briefed: condition pages, drug pages, case answer keys, question answer keys, then the rest.

| File (under `heart-simulator/src/systems/muscular/`) | How it was read |
| --- | --- |
| `content/conditions-a.ts` (13 conditions) | In full |
| `content/conditions-b.ts` (15 conditions) | In full |
| `content/drugs.ts` (7 drug pages) | In full |
| `learning/cases-a.ts` (5 cases) | In full, with every stage, option grade and debrief |
| `learning/cases-b.ts` (5 cases) | In full, with every stage, option grade and debrief |
| `learning/questions-a.ts` (39 questions) | In full, with every answer key and explanation |
| `learning/questions-b.ts` (49 questions) | In full, with every answer key and explanation |
| `learning/courses-a.ts` | All 54 lesson checks (stem, options, key, explanation) in full. **Lesson body text sampled only** (a search for numbers, doses and thresholds) |
| `learning/courses-b.ts` | All 54 lesson checks in full. **Lesson body text sampled only** (a search for numbers, doses and thresholds) |
| `content/procedures.ts` (16 pages) | **Partly read**: bedside respiratory muscle testing, ice pack test, electromyography, repetitive nerve stimulation, train-of-four monitoring, the entrapped limb, fasciotomy and intramuscular injection read in full. The other pages were sampled with a search for numbers and doses |
| `content/findings.ts` (13 pages) | **Sampled only** (a search for numbers, doses and thresholds) |
| `content/physiology.ts` (13 pages) | **Sampled only** (a search for numbers) |
| `content/anatomy.ts` (14 pages) | **Sampled only** (a search for numbers) |
| `impact/a.ts`, `impact/b.ts` | **Sampled only** (a search for numbers, doses and time courses) |

Result: no drug dose was found anywhere in the module. Only standard thresholds appear, for example the train-of-four
ratio of 0.9 or more, a vital capacity of about 20 mL/kg and a creatine kinase above 5 times the upper limit. All 88
question keys, 108 course-check keys and the option grades of all 10 cases were checked; none was wrong. Two small
errors were fixed.

## Fixed

| File | Id | What | Why |
| --- | --- | --- | --- |
| `learning/cases-b.ts` | `muscular.case.long-lie-older-adult`, stage `on-the-floor` | The first temperature was changed from 35.2 °C to 34.8 °C, in the vitals and in the feedback of the poor option | The case and its debrief call this "mild hypothermia", but the platform's hypothermia page (`integumentary/content/conditions-a.ts`) defines hypothermia as a core temperature below 35 °C (mild is 32–35 °C). The later readings of 35.6 and 35.9 °C still fit rewarming |
| `learning/questions-b.ts` | `muscular.q.early-movement-after-critical-illness` | `refs` no longer includes `cond.muscle-contusion`; it is now `proc.physical-therapy`, `cond.sarcopenia`, `phys.muscle-hypertrophy-and-atrophy` | A contusion page is unrelated to weakness after critical illness, so a learner who followed the link would land on the wrong topic |

Checks after the edits, run in `heart-simulator/`:

- `node scripts/typecheck-files.mjs` on the two edited files passed (exit 0).
- `PARTS=… npx vitest run tests/part-check.test.ts` on the two edited files passed (2 of 2 tests).

## For a clinician

| File | Id | Question |
| --- | --- | --- |
| `content/conditions-a.ts`, `content/drugs.ts`, `learning/questions-*.ts` | `cond.botulism`, `drug.botulism-antitoxin`, `drug.botulinum-toxin`, `muscular.q.how-therapeutic-botulinum-toxin-works`, `muscular.q.what-antitoxin-can-and-cannot-do` | The pages describe recovery from botulinum toxin in two ways. Some say new nerve endings sprout or regrow; others say the original ending recovers its release machinery. Which wording should be used everywhere (for example, sprouting first, then recovery of the original terminal)? |
| `learning/courses-b.ts` (myasthenic crisis lesson); `content/procedures.ts`; `content/conditions-*.ts` | myasthenic-crisis lesson; `proc.bedside-respiratory-muscle-testing`; `cond.myasthenic-crisis` | The lesson gives a vital capacity threshold of "around 15–20 mL/kg". The procedure and condition pages say "about 20 mL/kg". Should these be made the same? |
| `learning/cases-b.ts` | `muscular.case.malignant-hyperthermia` | The case metadata has `setting: 'intensive care'`, but the whole case takes place in the operating room. Should this be corrected, or is the setting list missing an operating-room option? |
| `content/drugs.ts` | `drug.pralidoxime` | Please confirm two statements: the label warning about myasthenic crisis, and that pralidoxime is "still widely recommended in the US". Please also confirm the statements about carbamate poisoning |
| several | various | Please confirm these numbers against the cited sources (not checked, because no source was opened): the ASA 2023 guidance on sugammadex or neostigmine by depth of block, and a train-of-four ratio of 0.9 or more; the order of the EWGSOP2 sarcopenia algorithm; morning stiffness of more than 45 minutes in polymyalgia rheumatica; an MRC sum score below 48; the 20/30/40 rule; a delta pressure of 30 mmHg or less; a creatine kinase above 5 times the upper limit for rhabdomyolysis; the ACP 2017 low back pain recommendations; and the EULAR fibromyalgia statement that exercise is the only strong recommendation |
| `content/conditions-*.ts`, `learning/cases-b.ts` | injury pages (strain, contusion, tendon rupture and others), `cond.organophosphate-poisoning`, `muscular.case.organophosphate…` | Clinical management on these pages is credited only to textbooks (OpenStax, Kandel). Should guideline sources be added? This check could not add them, because it was not allowed to add sources that are not in the register |
| `content/conditions-b.ts` | neuroleptic malignant syndrome page | The roles of dantrolene and bromocriptine, and waiting "at least two weeks" before restarting an antipsychotic, rest on case series. Please confirm the wording and the strength of the evidence |
| `learning/cases-a.ts` | `muscular.case.statin-myopathy` | Restarting the same high statin dose is graded "acceptable". That is a judgment call. Please confirm the grade, or downgrade it in favour of a lower dose or a different statin |

## Not checked

- No source document was opened, so no number credited to a source was checked against that source.
- The lesson body text in `learning/courses-a.ts` and `learning/courses-b.ts` was only sampled for numbers and doses. The prose was not read.
- In `content/procedures.ts`, 8 of the 16 pages were only sampled.
- `content/findings.ts`, `content/physiology.ts`, `content/anatomy.ts`, `impact/a.ts` and `impact/b.ts` were only sampled for numbers, doses and time courses. Their prose was not read.
- The index files (`content/index.ts`, `impact/index.ts`, `learning/index.ts`), `tools/`, `lib/` and `plan.ts` are outside the scope of this check.
- Whether the links resolve was checked only by the part check on the two edited files. No other file was link-checked.

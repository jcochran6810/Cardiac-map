# AI-assisted accuracy check, 2026-12-06 — reproductive module — not a clinical review

This is an automated check by an AI model, not a review by a clinician. It does not make any page
"reviewed": every `review: 'draft'` / `reviewStatus: 'draft'` marker was left unchanged. Statements were
compared with general medical knowledge only; **no source document was opened**, so "attributed to a
source" could not be confirmed for any number.

## Scope and method

Files under `heart-simulator/src/systems/reproductive/` (tools were out of scope):

| File | How it was read |
| --- | --- |
| `content/drugs.ts` | In full (no doses are given; every dose is "per protocol / the label") |
| `content/conditions-a.ts`, `content/conditions-b.ts` | In full |
| `content/findings.ts` | In full |
| `content/procedures.ts` | History, examination and the first screening pages (lines 1–320) and the birth, cesarean, uterine massage, newborn assessment and neonatal resuscitation pages (lines 890–1234) in full; the rest only lines containing numbers |
| `content/physiology.ts`, `content/anatomy.ts` | Only lines containing numbers, thresholds or time spans; other prose and role notes not read |
| `impact/a.ts` (14 flowcharts) | In full: summaries, every node and every edge |
| `impact/b.ts` (14 flowcharts) | Every accessible summary, every node title and text; edges and `advanced` notes only in part |
| `learning/questions-a.ts`, `learning/questions-b.ts` | In full; every answer key checked |
| `learning/cases-a.ts`, `learning/cases-b.ts` (10 cases) | In full; every option grading and debrief checked |
| `learning/courses-a.ts`, `learning/courses-b.ts` | Every lesson check question (stem, options, keyed answer, explanation) and every line containing a number or unit; the examination lesson of the assessment course read in full |
| `content/index.ts`, `impact/index.ts`, `learning/index.ts` | Not opened (re-exports only) |

Result: 2 fixes (4 small edits), 3 items for a clinician. No wrong answer key, no question with two
defensible keys after the fixes, and no disallowed drug dose was found. Numbers checked against general
knowledge included: cervical screening intervals (USPSTF 2018), mammography 40–74 every 2 years (USPSTF
2024), BI-RADS, NICHD fetal heart rate categories (baseline 110–160, moderate variability 6–25), Apgar
criteria, newborn heart rate thresholds of 100 and 60/min, LH surge to ovulation, pregnancy blood volume and
PaCO2, hypertension in pregnancy (140/90, severe 160/110), PPH definition (1000 mL / 24 h), menopause
(12 months), infertility (12 months, 6 months from 35), MEC category 4 conditions, emergency contraception
windows, anti-D within 72 hours, tocolysis window and indomethacin after 32 weeks, magnesium
neuroprotection before about 32 weeks, and 5-alpha-reductase inhibitors halving PSA.

## Fixed

| File | Id | What | Why |
| --- | --- | --- | --- |
| `learning/questions-a.ts` | `reproductive.q.late-decelerations-meaning` (stem) | "decelerations begin after the peak of each contraction" changed to "decelerations reach their lowest point after the peak of each contraction". Options, key and explanation unchanged. | Under the NICHD definition a late deceleration is defined by its nadir coming after the contraction peak, not its onset (it usually starts after the contraction starts). `find.fetal-heart-rate-patterns` and `lib/fetalMonitoring.ts` already use the nadir wording. |
| `learning/courses-a.ts` | Assessment course, examination lesson (`…examination`): "Pelvic examination" body text and check question 1 (`check(A3, 1, …)`) | Lesson text: "no digital or speculum examination is done until placenta previa has been excluded" changed to "no digital examination is done … ; a gentle speculum examination by an experienced clinician may be used". Check question: option "A digital or speculum vaginal examination" changed to "A digital vaginal examination", and "a vaginal examination can provoke heavy bleeding" to "a digital examination …" in the explanation. Key (index 1) unchanged. | Contradiction between pages: `cond.placenta-previa` (`conditions-a.ts`), `proc.pelvic-examination` (`procedures.ts`), `find.signs-of-labor` and the late-pregnancy-bleeding lesson in `courses-b.ts` all teach that only digital examination is avoided and a careful speculum examination may be done, which matches standard obstetric guidance. The parallel question in `courses-b.ts` already keys "A digital vaginal examination". |

Checks after the edits: `node scripts/typecheck-files.mjs src/systems/reproductive/learning/questions-a.ts
src/systems/reproductive/learning/courses-a.ts` passed (exit 0);
`PARTS=src/systems/reproductive/learning/questions-a.ts,src/systems/reproductive/learning/courses-a.ts npx vitest run tests/part-check.test.ts`
passed (2 tests).

## For a clinician

Nothing below was changed.

| File | Id | Question |
| --- | --- | --- |
| `learning/cases-b.ts` | `reproductive.case.imminent-birth-prehospital`, stage `newborn` (feedback on the acceptable option about cutting the cord) | Delayed cord clamping is described as "generally at least 30 seconds, per local protocol". The case cites `src.neonatal-resus-2025`; recent AHA/AAP and ILCOR wording for term and late-preterm newborns who do not need resuscitation may favour at least 60 seconds. Confirm the figure against the cited 2025 guidance. |
| `content/physiology.ts`, `content/findings.ts` | the labor / term-gestation text in physiology (line ~595); `find.signs-of-labor` | "Term is 37 to 42 weeks." ACOG defines term as 37 0/7 to 41 6/7 weeks (early, full and late term), with post-term from 42 0/7 weeks. Should the wording be "37 weeks up to 42 weeks" or follow the ACOG sub-categories? |
| `learning/cases-a.ts` | `reproductive.case.pre-eclampsia` (labs) | AST 62 U/L and ALT 70 U/L are labelled "raised"; whether they meet "twice the upper limit of normal" depends on the laboratory's range. The severe classification in the case rests on blood pressure and symptoms anyway, but confirm the numbers do not imply a liver criterion the case does not intend. |

## Not checked

- No source was opened: every attribution of a number to USPSTF, ACOG, NICHD, CDC STI 2021, US MEC 2024,
  FIGO, ESHRE, the PCOS 2023 guideline, the 2022 menopause statement, AUA, WHO, AHA/neonatal resuscitation
  2025, Williams Obstetrics or OpenStax is unverified.
- `content/physiology.ts` and `content/anatomy.ts`: prose without numbers and the role notes were not read.
- `content/procedures.ts` lines ~320–890 (STI testing, imaging, ultrasound, monitoring, antenatal care and
  other pages): only lines with numbers were read.
- `learning/courses-a.ts`, `learning/courses-b.ts`: lesson prose without numbers (apart from the
  examination lesson), objectives, activities and summaries were read only where they contained numbers.
- `impact/b.ts`: edge labels, qualifiers and `advanced` notes only in part; graph structure (entry nodes,
  system tags, edge direction) was not checked in either impact file.
- Whether link targets (`[[...]]`, `refs`) exist and whether source ids are in the register (the part check
  covers the edited files only).
- Tools (`tools/`), `lib/`, 3D anatomy, layout and anything outside `src/systems/reproductive/`.
- Paediatric and newborn content beyond the neonatal resuscitation essentials, adolescent consent and
  gender-inclusive wording were not assessed beyond obvious errors.

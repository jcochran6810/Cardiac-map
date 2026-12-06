# AI-assisted accuracy check, 2026-12-06 — lymphatic-immune module — not a clinical review

This is an automated check by an AI model, not a review by a clinician. It does not make any page
"reviewed": every `review: 'draft'` / `reviewStatus: 'draft'` marker was left unchanged. Statements were
compared with general medical knowledge only; **no source document was opened**, so no number attributed to
a source could be confirmed against that source.

## Scope and method

Files under `heart-simulator/src/systems/lymphatic-immune/` (tools and `lib/` were out of scope):

| File | How it was read |
| --- | --- |
| `content/drugs.ts` (8 drug pages) | In full |
| `content/conditions-a.ts` (14 conditions), `content/conditions-b.ts` (14 conditions) | In full |
| `content/findings.ts` | In full up to the autoantibody page; the rest (recurrent and opportunistic infections) section bodies only |
| `content/procedures.ts` | Every line with a number or time; the post-exposure prophylaxis and epinephrine autoinjector pages in full |
| `content/physiology.ts`, `content/anatomy.ts` | Every line with a number, threshold or antibody-class fact; other prose not read |
| `impact/a.ts`, `impact/b.ts` (28 flowcharts) | Graph scaffolding and the sepsis graph in full; for the rest, every node whose text has a number or a strong claim (always, never, only, first-line, dose); edges spot-checked |
| `learning/questions-a.ts`, `learning/questions-b.ts` (70 questions) | In full: every stem, option, key and explanation |
| `learning/cases-a.ts`, `learning/cases-b.ts` (10 cases) | Every stage, every option grading, the first ~200 characters of each option's feedback, and every debrief in full |
| `learning/courses-a.ts`, `learning/courses-b.ts` (6 courses, 36 lessons) | All 108 lesson check questions (stem, options, key, explanation start); every lesson line that contains a number |
| `content/index.ts`, `impact/index.ts`, `learning/index.ts`, `plan.ts` | Re-exports only; `plan.ts` read for the condition groups |

Result: 1 fix, 8 items for a clinician. No wrong answer key and no question with two defensible keys was
found. The only drug dose given is intramuscular epinephrine for adult anaphylaxis (0.5 mg of 1 mg/mL, with
the 0.3 mg device noted), which the authoring guide allows. Definitions checked: Sepsis-3 sepsis and septic
shock, qSOFA, SIRS (1992), IDSA febrile neutropenia, AIDS by CD4, classic FUO, erythema migrans size, HIV
PEP window, airborne/droplet/contact pairings, WHO hand-hygiene times.

## Fixed

| File | Id | What | Why |
| --- | --- | --- | --- |
| `learning/cases-a.ts` | `lymphatic-immune.case.anaphylaxis-food`, stage `arrival`, option "Give oxygen and help him use his own albuterol inhaler, then give epinephrine once you are in the ambulance" | Quality changed from `acceptable` to `poor`; feedback opening changed from "so nothing here is wrong in itself. But…" to "but putting epinephrine off until the ambulance is the problem." The rest of the feedback, the best option and the stage are unchanged. | The patient is hypotensive (82/50) and wheezy: delaying intramuscular epinephrine is the main avoidable factor in fatal anaphylaxis, and the platform defines `poor` as "delays or misses". The option's own feedback already said epinephrine is needed "first and immediately". |

Checks after the edit (from `heart-simulator/`): `node scripts/typecheck-files.mjs src/systems/lymphatic-immune/learning/cases-a.ts`
passed; `PARTS=src/systems/lymphatic-immune/learning/cases-a.ts npx vitest run tests/part-check.test.ts` passed.

## For a clinician

Nothing below was changed.

| File | Id | Question |
| --- | --- | --- |
| `learning/cases-a.ts` | `lymphatic-immune.case.anaphylaxis-food`, stage `partial-response`, option "Give nebulized albuterol and wait to see whether the wheeze resolves before deciding about a second dose" (graded `acceptable`) | Blood pressure is still 90/56 five minutes after the first dose. Waiting on a nebulizer delays the repeat epinephrine dose; should this be `poor`, as the first-stage option now is? |
| `content/conditions-a.ts`, `learning/cases-a.ts`, `learning/courses-b.ts` | `cond.food-allergy` (management), the anaphylaxis case, the anaphylaxis lesson | Adult IM epinephrine is taught as "usually 0.5 mg", with 0.3 mg autoinjectors noted; `dev.epinephrine-autoinjector` says adult devices "commonly deliver 0.3 mg". Consistent and caveated, but confirm the wording suits a US baseline (0.01 mg/kg up to 0.5 mg; 0.3 mg adult autoinjector). |
| `plan.ts`, `content/conditions-b.ts` | `cond.transplant-rejection`, `cond.graft-versus-host-disease`, `cond.cytokine-release-syndrome` | These three pages sit in the navigation group "Allergy". They are not allergic conditions; "Autoimmunity and transplant" (or a new group) seems more accurate. This is a plan/navigation decision, so it was not changed. |
| `content/conditions-a.ts` | `cond.septic-shock` (management) | "Guidelines suggest a weight-based initial volume" (SSC 2021 gives 30 mL/kg as a weak suggestion) and hydrocortisone "for patients with an ongoing vasopressor requirement" (SSC specifies a dose threshold and duration). Wording is intentionally vague; confirm it is acceptable. |
| `content/conditions-a.ts` | `cond.asplenia` (management) | Vaccines "at least two weeks before planned splenectomy, or after recovery from emergency surgery", plus standby antibiotics and prophylaxis "practice varies". Confirm against the current national schedule the app follows (the cited source is a 2014 review). |
| `content/conditions-b.ts` | `cond.infectious-mononucleosis` (management) | Return to contact sport "at least 3 to 4 weeks from onset, longer if the spleen remains large" is caveated as uncertain. Confirm the figure. |
| `content/conditions-b.ts` | `cond.angioedema` (management) | Use of HAE-specific drugs and fresh frozen plasma in ACE-inhibitor angioedema is described as "less certain… practice varies". Confirm the wording and whether icatibant should be named. |
| `content/conditions-b.ts`, `impact/b.ts` | `cond.splenic-injury` | "The spleen is the most commonly injured abdominal organ in blunt trauma": some series put the liver first. Confirm, or soften to "one of the most commonly injured". |

## Not checked

- No source was opened: every attribution to Sepsis-3, SSC 2021, IDSA (febrile neutropenia, Lyme, influenza,
  C. difficile, SSTI, CAUTI, catheter infection), IAS-USA HIV, ASTCT CRS, ISL lymphedema, EULAR/ACR 2019,
  Chapel Hill 2012, ATS sarcoidosis, the anaphylaxis 2020 parameter, WHO hand hygiene, CDC isolation, ATLS,
  Janeway or OpenStax is unverified.
- `content/physiology.ts`, `content/anatomy.ts`: prose without numbers was not read; role notes only in part.
- `content/procedures.ts`: pages other than post-exposure prophylaxis and the autoinjector were read only
  where lines contained numbers.
- `impact/a.ts`, `impact/b.ts`: most node text without numbers, all `advanced` notes, qualifiers, time
  scales and most edges were not read; graph structure and edge direction were not checked.
- Cases: option feedback beyond the first ~200 characters; courses: lesson prose without numbers,
  objectives and summaries without numbers.
- Whether link targets (`[[...]]`, `refs`) exist and whether source ids are in the register (the part check
  covered the edited file only).
- Tools (`tools/`), `lib/`, 3D anatomy, layout and anything outside `src/systems/lymphatic-immune/`.
- Paediatric, pregnancy and transplant-specific content was not assessed beyond obvious errors.

# AI check — digestive system module

**This is an AI accuracy check, not a clinical review.** It was done by an AI model on 2026-12-06. It does
not make any page "reviewed": every page keeps `review: 'draft'` / `reviewStatus: 'draft'` until a
clinician signs it off.

## Files read

All paths are under `heart-simulator/src/systems/digestive/`.

Read in full:

- `content/conditions-a.ts`: upper and lower GI bleed, variceal bleeding, peptic ulcer, GERD,
  appendicitis, diverticulitis, bowel obstruction, paralytic ileus, perforation, mesenteric ischemia,
  viral hepatitis, alcohol-related liver disease, steatotic liver disease.
- `content/conditions-b.ts`: cirrhosis, portal hypertension, hepatic encephalopathy, SBP, acute liver
  failure, gallstones, cholecystitis, cholangitis, pancreatitis, gastroenteritis, C. difficile, IBD,
  celiac disease, colorectal cancer.
- `content/drugs.ts`: all 8 drug pages.
- `learning/questions-a.ts` and `learning/questions-b.ts`: all answer keys.
- `learning/cases-a.ts` and `learning/cases-b.ts`: all 10 cases, including every option's rating and the
  debriefs.
- `impact/a.ts` and `impact/b.ts`: all 28 flowcharts (summaries, nodes and edges; `impact/b.ts` was read
  as node labels and details plus the summaries).

Read in part:

- `content/procedures.ts`: read in full were the NG tube, paracentesis, balloon tamponade and TIPS pages.
  For the other pages, only the contraindication, timing and dose statements were read (found by search).

Sampled only:

- `content/findings.ts`, `content/anatomy.ts`, `content/physiology.ts`, `learning/courses-a.ts` and
  `learning/courses-b.ts`. These were searched for numbers, units, timings and doses (mg, mmHg, %, L,
  hours, cm, mg/dL), and every hit was checked. A few course quiz items were also read with their keys
  (for example the cirrhosis creatinine question and the NSAID question).

## Fixed

| File | Id | What | Why |
| --- | --- | --- | --- |
| `learning/cases-b.ts` | `digestive.case.acute-pancreatitis` (debrief.diagnosis) | Removed "transient" from "with transient organ failure (lungs and kidneys)". | In the case, organ failure lasts about four days. Under the revised Atlanta classification used on `cond.acute-pancreatitis`, the course module and the flowchart, organ failure that lasts more than 48 hours is persistent, not transient. "Transient" contradicted the module's own definitions. |

## For a clinician

| File | Id | Question |
| --- | --- | --- |
| `content/conditions-b.ts` | `cond.colorectal-cancer` | The page says "US guidance recommends starting [screening] at age 45". This matches the USPSTF 2021 recommendation, but none of the page's sources covers screening, and the source register has no colorectal screening source. Should a USPSTF 2021 colorectal screening entry be added to the register, or the sentence be reworded? |
| `learning/cases-b.ts` | `digestive.case.acute-pancreatitis`, stage `organ-failure` | The option "Give oxygen and wait to see whether the saturation recovers before telling anyone" is rated **acceptable**. The patient has SpO2 89 % and oliguria. Should not escalating be rated poor? |
| `learning/cases-b.ts` | `digestive.case.acute-pancreatitis` | Organ failure lasts about 4 days, which makes this **severe** pancreatitis under revised Atlanta. The debrief no longer calls it transient, but it does not name the grade. Should it say "severe" explicitly? |
| `impact/a.ts` | `cond.alcohol-related-liver-disease`, node `ald-wernicke` | "Thiamine is given before glucose when it is suspected." Current teaching is not to delay glucose in hypoglycemia, and to give thiamine before or with it. Should this be reworded? |
| `learning/questions-a.ts` | `digestive.q.watershed-splenic-flexure` | Says the SMA supplies the colon "as far as the distal transverse colon". The usual teaching is "the proximal two-thirds of the transverse colon". Acceptable as written; tighten? |
| `content/conditions-a.ts` / `learning/questions-*.ts` / `content/procedures.ts` | `cond.variceal-bleeding`, the balloon tamponade question, `proc.balloon-tamponade` | Time limits for balloon tamponade are worded differently: "up to about a day", "hours, not days" and "generally no more than about 24 hours". They are broadly consistent. Should they be harmonised? |

Checked and found current (no change): fidaxomicin preferred for C. difficile (IDSA 2021 update); severe
C. difficile criteria (WBC at least 15 × 10⁹/L or creatinine above 1.5 mg/dL); SBP threshold of 250
neutrophils/mm³; SAAG of 1.1 g/dL or more; no routine FFP or platelets before paracentesis; albumin after
removal of more than about 5 L; endoscopy within 24 h for upper GI bleeding and within about 12 h for
variceal bleeding; HVPG of 10 mmHg or more as clinically significant; the AKI-in-cirrhosis creatinine
question; the "whoosh test" not used for NG tube position. Every drug page defers doses to the label or
local protocol, so there are no dose concerns.

## Not checked

- `content/findings.ts`, `content/anatomy.ts`, `content/physiology.ts`, `learning/courses-a.ts` and
  `learning/courses-b.ts` were only sampled, not read line by line. In particular, most course prose and
  most course quiz answer keys were not checked.
- `content/procedures.ts`: pages other than NG tube, paracentesis, balloon tamponade and TIPS were checked
  only for their contraindication, timing and dose statements.
- Whether each cited source actually contains the specific numbers attributed to it. The sources were not
  opened; only whether a page's sources plausibly cover its claims was judged.
- `tools/` and `lib/` (out of scope).

# AI check — nervous module

**AI-assisted accuracy check, 2026-12-06 — not a clinical review. A qualified clinician must still review every page.**

No `review:` / `reviewStatus:` field was changed. Everything is still `draft`.

## Result

**0 fixed, 15 flagged for a clinician.** No wrong number, dose, anatomical level, laterality, threshold or answer key was found
in what was read. No file under `src/systems/nervous/` was edited.

The module was too large to read every sentence in one pass. What was read in full and what was only sampled is listed
exactly below and under "Not checked" — the sampled parts must not be treated as checked.

## Files read

All paths are under `heart-simulator/src/systems/nervous/`.

| File | Coverage |
| --- | --- |
| `content/drugs.ts` (8 drug pages) | Read in full, including role notes and relations |
| `content/conditions-a.ts` (15 conditions) | Every section body and the red flags read in full for all pages. Role notes and relations read only for ischemic stroke |
| `content/conditions-b.ts` (13 conditions) | Every section body and the red flags read in full. Role notes and relations not read |
| `learning/questions-a.ts`, `questions-b.ts` (70 questions) | Read in full: stem, options, keyed answer, explanation |
| `learning/cases-a.ts`, `cases-b.ts` (10 cases) | Read in full: every stage, vitals, result, option, quality grade, feedback and debrief. Every Glasgow Coma Scale component sum was recomputed |
| `learning/courses-a.ts`, `courses-b.ts` (6 courses) | All 111 lesson check questions read (stem, options, key, explanation). Lesson bodies: only sentences containing numbers, levels or thresholds |
| `impact/a.ts`, `impact/b.ts` (28 flowcharts) | All 28 accessible summaries read in full. Nodes and edges: only those carrying numbers, spinal levels or time qualifiers |
| `content/procedures.ts` (18 pages) | Indications / contraindications / how-it-works / complications read in full for lumbar puncture, EEG, intracranial pressure monitoring, stroke thrombolysis, mechanical thrombectomy, external ventricular drain, craniotomy, spinal motion restriction, cervical collar and ventriculoperitoneal shunt (not their indications for the last five); how-it-works for pupil assessment, cranial nerve examination and stroke scales; every numeric statement in the file |
| `content/anatomy.ts`, `physiology.ts`, `findings.ts` | Every sentence containing a number, a spinal or root level, a side-of-body / crossing statement, or one of about 40 high-risk terms (posturing, aphasia types, pupil patterns, meningeal signs, reflex grading and so on). Not read as whole pages |

Cross-checks made across pages: Glasgow Coma Scale wording and bands; cerebral perfusion pressure arithmetic and targets;
intracranial pressure normal range and treatment threshold; status epilepticus time points and treatment steps; stroke time
windows, blood pressure limit and oxygen threshold; T6 / T1–L2 / C3–C5 / S2–S4 levels; dermatome, myotome and reflex roots;
cord ending and lumbar puncture level; cerebrospinal fluid patterns; delayed cerebral ischemia timing; migraine and
medication-overuse criteria. These agree with each other everywhere they appear.

Doses: a search of all content, impact and learning files found **no drug dose anywhere** (no mg, mcg, units, mL/kg or
concentration). Every drug mention is "per protocol / the label", which meets the authoring guide.

Sources: every `src.*` id cited in the module exists in `src/platform/sources/register.ts`. The cited documents were
**not opened**; statements were checked against established knowledge only.

## Fixed

None.

## For a clinician

| # | File | Id | Question |
| --- | --- | --- | --- |
| 1 | `content/conditions-a.ts`, `content/procedures.ts`, cases and questions | `cond.ischemic-stroke`, `proc.stroke-thrombolysis`, `proc.mechanical-thrombectomy`, `nervous.case.stroke-fast-positive` | These cite the 2026 AHA/ASA acute ischemic stroke guideline (`src.ais-aha-2026`) for: oxygen only below 94%, blood pressure below about 185/110 mm Hg before thrombolysis, the 4.5-hour window, thrombectomy "within about 6 hours … selected patients up to 24 hours". The guideline text was not opened. Please confirm each figure against the 2026 document and not the 2019 one. |
| 2 | `content/procedures.ts` | `proc.stroke-thrombolysis` (contraindications) | "A recent dose of a direct oral anticoagulant", "previous stroke within recent months" and the list of relative factors (age, seizure at onset, pregnancy): does this still match the 2026 guideline's wording, which has been changing in this area? |
| 3 | `content/conditions-a.ts` | `cond.meningitis` (presentation) | "Fewer than half of adults have all of the classic features, but nearly all have at least two." The bullet lists four features; the published "fewer than half" figure is for the triad of fever, neck stiffness and altered mental status, and "at least two" is of four. True as written, but it is a statistic: confirm it is the one in the cited ESCMID guideline and that the wording is acceptable. |
| 4 | `content/conditions-a.ts`, `learning/cases-a.ts`, `learning/courses-a.ts` | `cond.seizure`, `nervous.case.first-seizure-clinic` | The definition of epilepsy (two unprovoked seizures more than 24 hours apart, or one with high recurrence risk, or a syndrome) is sourced to `src.ilae-seizures-2017`, which is the seizure-type classification paper. The definition comes from a different ILAE report (2014) that is not in the register. Add the right source or accept the current one? |
| 5 | `learning/cases-a.ts` | `nervous.case.status-epilepticus` (stages `first-line`, `second-dose`) | First dose intramuscular midazolam, then a second benzodiazepine dose intravenously five minutes later, graded "best", with "Protocols allow one repeat dose". Repeat-dose rules differ by drug, route and agency. Is the grading right for the roles shown, or should "transport without a second dose" share "best"? |
| 6 | `learning/cases-a.ts` | `nervous.case.hypoglycemia-stroke-mimic` (stage `recurrence`) | Feedback says an intravenous dextrose bolus "can provoke" rebound insulin release in sulfonylurea hypoglycemia, and that "some physicians add octreotide". Is this the right emphasis for the listed roles, and is oral glucose correctly "best" over intravenous dextrose here? |
| 7 | `learning/cases-a.ts` | `nervous.case.thunderclap-headache` (stages `ct-normal`, `csf-result`) | Lumbar puncture graded "best" and CT angiography "acceptable" after a normal CT at about ten hours; "strict bed rest" in the best option after confirmation. Practice varies between centers (the page says so). Confirm the grading and whether "strict bed rest" is still what you would teach. |
| 8 | `learning/cases-b.ts` | `nervous.case.severe-tbi-herniation` (stage `circulation`) | "Brain Trauma Foundation guidance sets … at least 110 mmHg at his age" (a 26-year-old). This matches the 4th edition age bands as I know them (not opened). The same option gives crystalloid "to restore the systolic pressure" in a patient with a femoral fracture: is the balance with limiting fluid in uncontrolled bleeding worded safely for prehospital roles? |
| 9 | `learning/cases-b.ts` | `nervous.case.severe-tbi-herniation` (stage `scene`) and `nervous.case.status-epilepticus` (stage `arrival`) | One case calls a nasal airway "generally avoided" with possible skull-base fracture; the other recommends a soft nasal airway in a convulsing patient. Both are standard teaching, but the skull-base caution is debated. Keep as written? |
| 10 | `learning/cases-b.ts` | `nervous.case.spinal-injury-neurogenic-shock` (stage `trauma-bay`) | High-dose methylprednisolone graded "poor"; norepinephrine named as the vasopressor; "blood pressure targets after cord injury vary between centers" with no figure. Confirm the grading and that leaving the target out is preferred. |
| 11 | `content/conditions-b.ts` | `cond.autonomic-dysreflexia` (management) | Nitrates named as "one option" for persistent hypertension, with the caution about recent erectile dysfunction drugs; rectal check with anesthetic gel. Confirm the drug example is appropriate for an adult US baseline. |
| 12 | `content/conditions-b.ts`, `content/anatomy.ts`, impact graphs | `cond.neurogenic-shock`, `cond.spinal-cord-injury`, `anat.autonomic-nervous-system` | "At or above about T6" for neurogenic shock and "T1 to T4" for the cardiac sympathetic fibers are used throughout. Sources vary (T4–T6; T1–T5). Consistent across the module; confirm the chosen figures. |
| 13 | `content/anatomy.ts` | `anat.dermatomes-and-myotomes` | Landmarks chosen where maps disagree: T1 "inner forearm near the elbow", L4 "inner shin", S1 "outer edge and sole of the foot", triceps reflex C7 (the physiology page says C7–C8), ankle reflex S1 (physiology: S1–S2). The page says maps vary. Confirm the anchors and whether the two reflex statements should be made identical. |
| 14 | `content/conditions-a.ts` | `cond.concussion`, `cond.subdural-hematoma` | "Most adults recover within about two to four weeks"; "acute (within about 3 days)". Both are conventional figures attributed to general sources; confirm against the concussion consensus and your preferred subdural time bands. |
| 15 | `content/conditions-a.ts` | `cond.ischemic-stroke` (management) | "Stroke unit care: … early mobilisation". Very early, intensive mobilisation in the first 24 hours has been questioned. Should the bullet say when, or add a caution? |

## Not checked

- **The cited sources themselves.** No guideline or textbook was opened, so no number was verified against the document it is
  attributed to. Items 1, 2, 3, 4, 8 and 14 above are the attributions most worth opening.
- **Not read as whole pages:** the 13 anatomy, 14 physiology and 14 findings pages (only their numeric, level, laterality and
  high-risk-term sentences); the overview and role-limits sections of all 18 procedure / device pages; the indications of
  external ventricular drain, craniotomy, spinal motion restriction, cervical collar and shunt; all sections of
  neurological examination, Glasgow Coma Scale, NIHSS, CT head and MRI brain beyond their numeric statements.
- **Role notes** on every page except the drug pages and ischemic stroke: scope-of-practice wording per role was not checked.
- **Relations** (the knowledge-graph edges and their `context` text) on every page except the drug pages: relation type and
  direction were not checked.
- **Flowchart nodes and edges:** only the 28 summaries and the nodes with numbers or levels were read. Whether each edge uses
  `causes` / `associated` / `conditional` correctly was not checked.
- **Course lesson bodies** (teaching text, misconceptions, summaries, interactive prompts) apart from sentences with numbers.
- **Tools and libraries** (`tools/`, `lib/`, `plan.ts`): out of scope by the brief. The three lab engines hold their own
  clinical tables (dermatomes, coma scale, stroke territories) and were not compared with the pages.
- **Links** were not opened; link targets are covered by the tests.
- Children, pregnancy and kidney-impairment variations: pages state the adult baseline and defer; no pediatric content was found
  to check.
- **Spelling (style, not changed):** `content/conditions-a.ts` uses British spellings in places (centre, behaviour, recognise,
  mobilisation, stabilised) where the authoring guide asks for American spelling. Left alone because the brief says not to rewrite style.

## Checks run

- No file was edited, so `scripts/typecheck-files.mjs` had nothing to check.
- `PARTS=src/systems/nervous/content/conditions-a.ts,src/systems/nervous/content/conditions-b.ts,src/systems/nervous/content/drugs.ts npx vitest run tests/part-check.test.ts`
  — 1 file passed (3 tests), run as a sanity check on the unmodified files.

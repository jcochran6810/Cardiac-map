# AI-assisted accuracy check, 2026-12-06 — skeletal module — not a clinical review

This is an automated check by an AI model, not a review by a clinician. It does not make any page
"reviewed": every `review: 'draft'` / `reviewStatus: 'draft'` marker was left unchanged. Statements were
compared with general medical knowledge only; **no source document was opened**, so no number "attributed to
a source" could be confirmed against that source.

## Scope and method

Files under `heart-simulator/src/systems/skeletal/` (tools and `lib/` were out of scope):

| File | How it was read |
| --- | --- |
| `content/conditions-a.ts` (12 conditions), `content/conditions-b.ts` (13 conditions) | In full |
| `content/drugs.ts` (7 drug pages) | In full |
| `learning/questions-a.ts`, `learning/questions-b.ts` (70 questions) | In full; every answer key checked |
| `learning/cases-a.ts`, `learning/cases-b.ts` (10 cases) | In full; every option grading and debrief checked |
| `learning/courses-a.ts`, `learning/courses-b.ts` | **Sampled**: all 114 lesson check questions (stem, keyed answer, other options, first ~160 characters of the explanation); lesson prose **not read** |
| `content/procedures.ts` | **Sampled**: `proc.traction-splinting`, `proc.intraosseous-access`, `dev.pelvic-binder` in full; tourniquet and hemorrhage-control lines and every line with a number or unit; the rest not read |
| `content/findings.ts` | **Sampled**: `find.distal-neurovascular-compromise` in full; lines with numbers; the rest not read |
| `content/physiology.ts` | **Sampled**: `phys.bone-mass-across-lifespan` and `phys.fracture-healing` in full; lines with numbers; the rest not read |
| `content/anatomy.ts` | **Sampled**: lines with numbers only |
| `impact/a.ts` | **Sampled**: the first three flowcharts (fracture, open fracture, hip fracture) |
| `impact/b.ts` | Not read |
| `content/index.ts`, `impact/index.ts`, `learning/index.ts` | Not opened (re-exports only) |

Result: 1 fix, 6 items for a clinician. No wrong answer key, no question with two defensible keys, no
disallowed drug dose (the drug pages give no doses; the only numbers are standard thresholds such as the
DXA T-score, the ACR urate target of 6 mg/dL and Ottawa rule criteria) and no contradiction between the
pages that were read. Unit conversions checked: glucose 14 mmol/L = 252 mg/dL; urate 6.4 mg/dL = 381 µmol/L
and 8.9 mg/dL = 529 µmol/L.

## Fixed

| File | Id | What | Why |
| --- | --- | --- | --- |
| `content/conditions-b.ts` | `cond.traumatic-amputation` (role note `general`) | "keep the severed part cool and dry in a bag placed in ice water, not directly on ice" changed to "wrap the severed part in a clean, damp cloth, seal it in a bag and place the bag in ice water, never directly on ice". | "Dry" contradicted the same page's management section, `skeletal.q.amputated-part-care` and standard first aid, which all wrap the part in moistened gauze. |

Checks after the edit (from `heart-simulator/`): `node scripts/typecheck-files.mjs src/systems/skeletal/content/conditions-b.ts`
passed (exit 0); `PARTS=src/systems/skeletal/content/conditions-b.ts npx vitest run tests/part-check.test.ts` passed.

## For a clinician

Nothing below was changed.

| File | Id | Question |
| --- | --- | --- |
| `learning/cases-b.ts` | `skeletal.case.gout-flare`, stage `flare-treatment` | "Start allopurinol today on its own" is graded **acceptable**, while "Rest, ice and acetaminophen only" is graded **poor**. The allopurinol option leaves the flare untreated and without prophylaxis (its own feedback says so). Should it be **poor**, and is the ordering of these two right? |
| `learning/cases-a.ts` | `skeletal.case.shoulder-dislocation`, stage `imaging` | "No imaging at all" is graded **harmful**. For a first-time, high-energy dislocation pre-reduction films are usual, but some guidelines and experienced clinicians reduce without them in selected patients (the condition page `cond.shoulder-dislocation` says practice varies). Is "harmful" the right grade, or "poor"? |
| `learning/cases-a.ts` | `skeletal.case.femoral-shaft-fracture`, stage `after-splint` | "Increase the traction a little more ... as this usually restores pulses" is graded **acceptable** after the foot became pale following application. Given the feedback warns that excess traction itself stretches nerves and vessels, is "acceptable" right or should it be "poor"? |
| `learning/cases-b.ts` | `skeletal.case.fat-embolism-ward`, `patient` | The 22-year-old has been in skeletal traction for 40 hours awaiting delayed fixation, with enoxaparin "due to start after surgery". Many pathways start pharmacological prophylaxis before surgery when fixation is delayed and bleeding risk allows. Is this teaching detail acceptable as written? |
| `content/conditions-a.ts` | `cond.fracture` (pathophysiology) | "Trauma teaching quotes losses of up to about 750 mL for a closed tibial or humeral fracture and up to about 1,500 mL for a femoral shaft fracture." These match commonly quoted ATLS-era figures, but the current `src.atls-10` text was not checked. Confirm against the cited source. |
| `content/conditions-a.ts` / `content/conditions-b.ts` | `cond.pathological-fracture`, `cond.stress-fracture`, `cond.osteoporosis` | Aliases overlap: "Insufficiency fracture" is an alias of both `cond.stress-fracture` and `cond.pathological-fracture`, and "Fragility fracture" of both `cond.pathological-fracture` and `cond.osteoporosis`. Not a factual error, but search may land on either page; which page should own each term? |

## Not checked

- Lesson prose in `learning/courses-a.ts` and `learning/courses-b.ts` (only the check questions were read).
- Most of `content/procedures.ts`, `content/findings.ts`, `content/physiology.ts` and `content/anatomy.ts`
  (see the scope table: only the pages named there were read in full, plus lines with numbers).
- `impact/a.ts` beyond its first three flowcharts, and all of `impact/b.ts`.
- `tools/` and `lib/` (out of scope by the brief).
- No source document was opened, so attributions to `src.*` ids were not verified.

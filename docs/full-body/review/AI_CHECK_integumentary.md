# AI-assisted accuracy check, 2026-12-06 — integumentary module — not a clinical review

This is an automated check by an AI model, not a review by a clinician. It does not make any page
"reviewed": every `review: 'draft'` / `reviewStatus: 'draft'` marker was left unchanged. Statements were
compared with general medical knowledge only; **no source document was opened**, so no number "attributed to
a source" could be confirmed against that source.

## Scope and method

Files under `heart-simulator/src/systems/integumentary/` (tools and `lib/` were out of scope):

| File | How it was read |
| --- | --- |
| `content/conditions-a.ts` (14 conditions), `content/conditions-b.ts` (14 conditions) | In full |
| `content/drugs.ts` (9 drug pages) | In full |
| `learning/questions-a.ts`, `learning/questions-b.ts` (70 questions) | In full; every answer key checked |
| `learning/cases-a.ts`, `learning/cases-b.ts` (10 cases) | In full; every option grading, role scope and debrief checked |
| `learning/courses-a.ts`, `learning/courses-b.ts` | **Sampled**: all 108 lesson check questions (stem, keyed answer, other options, start of the explanation); lesson prose **not read** |
| `content/procedures.ts` | **Sampled**: `proc.burn-assessment`, `proc.burn-fluid-resuscitation`, `proc.burn-dressing`, `proc.escharotomy`, `proc.wound-irrigation`, `proc.wound-closure`, `proc.incision-and-drainage`, `proc.pressure-injury-prevention`, `proc.rewarming` in full; the NPWT pressure line; the rest (skin examination, capillary refill, skin biopsy, skin grafting, wound assessment, wound dressing, debridement, the rest of NPWT, `dev.pressure-redistribution-surfaces`) not read |
| `content/findings.ts` | **Sampled**: urticaria, blisters, pruritus and mottling in full; lines with numbers (size cut-offs, ABCDE 6 mm); the rest not read |
| `content/physiology.ts`, `content/anatomy.ts` | **Sampled**: lines with numbers only (temperatures, fever threshold, sunscreen 2 mg/cm², capillary pressure, nail growth) |
| `impact/a.ts`, `impact/b.ts` | **Sampled**: node titles and one-line summaries of the first ~110 nodes (burns through scabies), and lines with numbers; edges and longer text not read |
| `content/index.ts`, `impact/index.ts`, `learning/index.ts` | Not opened (re-exports only) |

Result: 2 fixes, 8 items for a clinician. No wrong answer key and no question with two defensible keys. No
disallowed drug dose: the drug pages give no doses, and the only numbers are standard teaching figures (rule
of nines, Parkland 4 mL/kg/%TBSA with half in 8 h and a 2–4 mL range, urine 0.5 mL/kg/h, core-temperature
thresholds 35 °C and 40 °C, sunscreen 2 mg/cm², NPWT −125 mmHg). Unit conversions checked: glucose
6.1 mmol/L = 110 mg/dL, 4.8 = 86, 6.4 = 115, 7.8 = 140; creatinine 1.3 mg/dL = 115 µmol/L, 1.8 = 159,
1.9 = 168, 2.6 = 230.

## Fixed

| File | Id | What | Why |
| --- | --- | --- | --- |
| `content/conditions-a.ts` | `cond.shingles` (management, infection-control line) | "contact precautions, and airborne precautions for disseminated disease or immunosuppressed patients" changed to "standard precautions with the lesions covered for localized shingles in an immunocompetent patient; airborne plus contact precautions for disseminated disease, or for any shingles in an immunocompromised patient, until disseminated infection is ruled out". | The CDC 2007 isolation guideline (`src.isolation-cdc-2007`, already cited on the page) uses standard precautions with covered lesions for localized zoster in an immunocompetent host, not contact precautions; the old line also implied contact-only for localized zoster in the immunocompromised. |
| `learning/cases-b.ts` | `integumentary.case.hypothermia-found-outdoors`, stage `transport`, best option (trunk-only active external warming) | Removed `scope: ADVANCED` (paramedic and ER doctor only) and the now-unused `ADVANCED` constant, so every role in the case may choose it. | Wrapped heat packs or a heating blanket on the trunk is EMT- and first-aid-level care, as `proc.rewarming`'s role limits say ("EMTs and paramedics handle gently, warm the trunk and transport"); the case is played by EMTs and ER nurses, who were marked out of scope for the best answer. |

Checks after the edits (from `heart-simulator/`):
`node scripts/typecheck-files.mjs src/systems/integumentary/content/conditions-a.ts src/systems/integumentary/learning/cases-b.ts`
passed (exit 0);
`PARTS=src/systems/integumentary/content/conditions-a.ts,src/systems/integumentary/learning/cases-b.ts npx vitest run tests/part-check.test.ts`
passed (1 file, 2 tests).

## For a clinician

Nothing below was changed.

| File | Id | Question |
| --- | --- | --- |
| `content/drugs.ts` | `drug.antibiotics-skin-soft-tissue` | "Doxycycline is generally avoided in pregnancy and young children." Current AAP and CDC guidance allows short courses (21 days or less) at any age. Should "young children" be qualified (for example "prolonged courses in children under 8")? |
| `learning/cases-a.ts` | `integumentary.case.necrotizing-infection`, stage `shock-before-theatre` | "He has had 30 mL/kg of crystalloid" contradicts the file's header comment that no fluid volumes, rates or doses are given. The figure itself is the standard Surviving Sepsis value. Keep it, or reword to "an initial fluid bolus per sepsis protocol"? |
| `learning/cases-b.ts` | `integumentary.case.laceration-clinic`, stage `wound-care`, best option | Scope `['er-nurse', 'er-doctor']` for a digital block and suturing. Nurse suturing and nerve blocks are limited to specially credentialed nurses in many places. Is the ER nurse scope right, or should it be ER doctor only (with the scope note on the file)? |
| `content/conditions-b.ts` | `cond.stevens-johnson-syndrome` (role note `general` vs management) | The role note says "stop the medicine only on medical advice", while management says "stop the suspected drug immediately". Both are defensible for their audiences, but do they read as a contradiction to a lay user? |
| `content/conditions-b.ts` | `cond.psoriasis` (clinical features) | Guttate psoriasis "a week or two after a sore throat": the usual quoted interval is 1–3 weeks (often 2–3). Widen to "one to three weeks"? |
| `content/physiology.ts` | `phys.cutaneous-blood-flow` | "A classic figure of about 32 mmHg ... capillary pressure" is the Landis figure and is framed with a caveat. Its attribution to the cited sources was not checked. |
| `learning/cases-b.ts` / `content/conditions-a.ts` | `integumentary.case.hypothermia-found-outdoors` (arrest stage), `cond.hypothermia` | Defibrillation and drugs below 30 °C differ between AHA and ERC guidance. The content already defers to protocol; mention only, confirm the wording is acceptable. |
| `learning/cases-a.ts` | `integumentary.case.house-fire-burns` | "Each arm about 9%" while the hands are spared: strictly a little less than 9% each. Approximate teaching value; acceptable as written? |

## Not checked

- Lesson prose in `learning/courses-a.ts` and `learning/courses-b.ts` (only the 108 check questions were read).
- Most of `content/procedures.ts` and `content/findings.ts` (only the pages named in the scope table were read
  in full, plus lines with numbers).
- The prose of `content/physiology.ts` and `content/anatomy.ts` (lines with numbers only).
- `impact/a.ts` and `impact/b.ts` beyond node titles, summaries and numeric lines; the edges and the later
  nodes (after scabies) were not checked.
- `tools/` and `lib/` (out of scope by the brief).
- No source document was opened, so attributions to `src.*` ids were not verified.

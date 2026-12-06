# AI-assisted accuracy check, 2026-12-06 — not a clinical review; a qualified clinician must still review every item

Scope: `heart-simulator/src/systems/respiratory/learning/*.ts`. No `review:` field was changed; every item stays `draft`.

## What was read

| File | Content | Read |
| --- | --- | --- |
| `courses-a.ts`, `courses-b.ts`, `courses-c.ts` | 6 courses, 41 lessons, 123 check questions | all |
| `cases-a.ts`, `cases-b.ts` | 10 cases, 57 stages, 228 graded options | all |
| `questions-a.ts`, `questions-b.ts` | 110 bank questions | all |

Checks made on every item: one defensible best answer and a correct keyed index; numbers, doses, thresholds and mechanisms;
case option grades and role scope; coherence of vitals and laboratory values; unsafe or over-confident wording.

Blood gases: every pH / PaCO2 / bicarbonate set in the cases (13 sets) and in the courses and bank questions (about 35 more)
was recomputed with [H+] = 24 × PaCO2 ÷ HCO3. All agree with the stated pH within 0.01, well inside the 0.03 tolerance.
Alveolar–arterial gradients, PaO2 / FiO2 ratios, anion gaps, Winters' formula, predicted body weight (175 cm man: 70.6 kg,
6 mL/kg = 423 mL), driving pressure, oxygen content, Light's ratios and the carboxyhemoglobin fall over time
(24% to 9% in about 100 minutes, a half-life of about 70 minutes on 100% oxygen) were also recomputed and are correct.

## Result

- **Fixed: 0.** Nothing was found that is clearly wrong, so no learning file was edited.
- **Flagged: 9** (2 medium, 7 low), listed below, for the clinical reviewer to decide.
- **Authors' doubts (queue C3–C6) checked: 9**, all consistent with the cited sources and with the canonical pages; listed
  after the flags. No disagreement was found between a lesson, case or question and a canonical page in
  `src/systems/respiratory/content/`.

Verification: `npx vitest run tests/platform-learning.test.ts tests/platform-links.test.ts` passes (12 passed, 1 skipped).
No source file was modified, so the type check is unchanged from the session baseline.

## Flags

| Item id | Issue | Severity | Action | Evidence |
| --- | --- | --- | --- | --- |
| `respiratory.case.anaphylaxis` / `at-the-table`, option "Give a second antihistamine and a corticosteroid and reassess in ten minutes" | Graded `poor`. The patient is hypotensive with tongue swelling and a hoarse voice; choosing this withholds epinephrine for a further ten minutes. Other cases grade a comparable wait in a shocked patient as `harmful` (radiograph before decompression, cyanide level before antidote). | medium | flagged: the grade fits the type definition ("poor: delays or misses"), so it is not clearly wrong; a clinician should decide whether `harmful` is the better teaching signal. The same applies, less strongly, to the albuterol-only option in the same stage. | Grade definitions in `src/platform/learning/types.ts`; delayed epinephrine is the consistent risk factor for fatal anaphylaxis in guideline teaching (the case's own sources). |
| `respiratory.case.pulmonary-embolism` / `risk`, option "Give full-dose systemic alteplase now" | Graded `poor` in a normotensive patient with right ventricular strain (author doubt C6). The feedback text is accurate. Some reviewers would grade routine full-dose lysis here `harmful`. | medium | flagged: left as `poor`; the feedback already says it is held as rescue. Defensible either way. | According to PubMed, the PEITHO trial found less hemodynamic decompensation (2.6% vs 5.6%) but more major extracranial bleeding (6.3% vs 1.2%) and stroke (2.4% vs 0.2%): [DOI](https://doi.org/10.1056/NEJMoa1302097). The 2019 ESC guideline keeps lysis as rescue in this group: [DOI](https://doi.org/10.1093/eurheartj/ehz405). |
| `respiratory.case.asthma-deterioration` / `silent-chest`; `respiratory.case.copd-exacerbation` / `blood-gas` and `reassessment` | The oximeter reading is 4–5 points higher than the paired PaO2 and pH predict once the curve is shifted right by acidemia (PaO2 54 at pH 7.24 gives about 80–81%, shown 86%; PaO2 58 at pH 7.27 gives about 84–85%, shown 89%; PaO2 60 at pH 7.21 gives about 83–84%, shown 88%). | low | flagged: not edited, because PaO2 58 is quoted in option text and an oximeter is only accurate to about 2–3 points; a reviewer may prefer to lower the saturations by 3–4 points or raise the PaO2 a little. | Standard oxyhemoglobin dissociation curve with a Bohr correction (West, Respiratory Physiology). |
| `respiratory.case.asthma-deterioration` / `first-treatment`, oral corticosteroid option | The role scope lists paramedic and ER doctor but not ER nurse, who commonly gives an ordered oral corticosteroid. | low | flagged: scope is "typical only" by the file's own note; reviewer to confirm. | Typical scope of practice; no reference changes this. |
| `respiratory.case.pneumonia-sepsis` / `antibiotics` | Paramedic is in scope for giving the first antibiotic dose (the "skip cultures" option) but not for the best option; in an emergency department this is unusual either way. | low | flagged: reviewer to make the two scopes match. | Internal consistency. |
| `respiratory.case.pulmonary-embolism` / `reperfusion`, best option | "with the anticoagulant infusion paused while it runs" is common practice in some regions; the European guideline allows unfractionated heparin to continue during alteplase. The option says "as agreed with the response team", which covers it. | low | flagged: wording is safe as written; reviewer may want "paused or continued per local protocol". | 2019 ESC guideline, according to PubMed: [DOI](https://doi.org/10.1093/eurheartj/ehz405). |
| Cases, grading consistency of "wait" options | A delay is graded `harmful` in some stages (procalcitonin before antibiotics; radiograph before decompression; cyanide level before antidote) and `poor` in others (hold anticoagulation until the scan; nasal cannula only if the saturation falls after a fire; antihistamine and wait in anaphylaxis). Each is individually defensible. | low | flagged: reviewer may want one rule, for example "a wait in a shocked or obstructing patient is harmful". | Grade definitions in `src/platform/learning/types.ts`. |
| `respiratory.case.ards-ventilator` / `prone` | Prone positioning is started about 13 hours after intubation with an intermittently bubbling chest drain (author doubt C6). Timing is compatible with the trial (enrolment after a 12–24 hour stabilization period); a secured drain is not a contraindication, and the feedback says it is watched. | low | flagged: no change; reviewer to confirm the drain wording. | According to PubMed, PROSEVA enrolled patients with PaO2 / FiO2 below 150 mmHg at FiO2 0.6 or more and used sessions of at least 16 hours; 28-day mortality 16.0% vs 32.8%: [DOI](https://doi.org/10.1056/NEJMoa1214103). |
| `courses-c.ts`, upper-airway lesson, check question on epiglottitis | The cited source is the resuscitation guideline (`src.aha-ecc-2025`), which supports the answer only loosely. The answer itself is standard teaching. | low | flagged: reviewer to choose a better source id from the register. | Source register. |

## Authors' doubts checked and found consistent (no change)

| Item | Doubt | Finding | Evidence |
| --- | --- | --- | --- |
| Asthma lessons, questions and case | Oxygen target 93–95% (GINA) against 94–98% (BTS) | Used consistently as 93–95% for asthma and 94–98% for other acutely ill adults; matches the canonical asthma and oxygen pages. | Canonical pages; the two guidelines differ and both are named. |
| Hemothorax question and lesson | 1,500 mL threshold | Matches standard trauma teaching and the canonical chest-tube page, which words it as "commonly taught". | Canonical page. |
| `respiratory.case.opioid-hypoventilation` / `antagonist` | Naloxone 0.04–0.4 mg intravenously every 2–3 minutes | Matches the drug page and the cardiac library; titrated low-dose reversal is standard for possible dependence. Gas 7.19 / 72 / 27 is acute respiratory acidosis with an A–a gradient of 8 mmHg, as stated. | `naloxone` page; `src/data/content/cathlab-c.ts`. |
| `respiratory.case.pulmonary-embolism` / `reperfusion` | Alteplase 100 mg over 2 hours | Matches the drug page and the ESC regimen for high-risk embolism. Wells score in the case is 7.5 (high / likely), as stated. Troponin T 48 ng/L against a 14 ng/L limit and NT-proBNP 920 pg/mL are plausible. | ESC 2019, according to PubMed: [DOI](https://doi.org/10.1093/eurheartj/ehz405). |
| `respiratory.case.ards-ventilator` / `settings` | Predicted body weight about 70 kg, 420 mL | 50 + 0.91 × (175 − 152.4) = 70.6 kg; 6 mL/kg = 423 mL. Plateau 30 cmH2O or less and 6 mL/kg match the trial. | According to PubMed, the ARDS Network trial: [DOI](https://doi.org/10.1056/NEJM200005043421801). |
| `respiratory.case.ards-ventilator` / `hypercapnia`; opioid case / `blood-gas` | Bicarbonate graded `poor` in permissive hypercapnia and `harmful` in acute opioid acidosis | Defensible: in the opioid case ventilation is depressed and the cause is untreated by it; in the ventilated patient the harm is smaller. | Physiology of bicarbonate buffering (West). |
| `respiratory.case.pneumonia-sepsis` / `drainage` | Drain on pleural pH 7.2 or below | Matches the canonical pleural effusion page and the pleural guideline; Light's ratios in the case are computed correctly (protein 0.72; LDH 4.7). CURB-65 markers are all present as the feedback lists. | Canonical page; `src.bts-pleural-2023`. |
| `respiratory.case.smoke-inhalation` | Carboxyhemoglobin half-lives; hyperbaric call `acceptable`; cyanide shock at about 2 hours | Half-lives (4–5 hours on air, 1–1.5 hours on 100% oxygen) match the canonical page and the case's own numbers. Hyperbaric grading and treating cyanide on suspicion are standard; lactate 9.8 mmol/L with shock fits. Gases 7.34 / 34 / 18 and 7.21 / 36 / 14 are consistent. | Canonical carbon monoxide and smoke inhalation pages. |
| Shunt lessons and auto-PEEP question | "About a third" shunt fraction; brief disconnection for auto-PEEP | Both are standard teaching statements and are worded as approximations; the disconnection is described as brief and for a collapsing patient. | West; canonical mechanical ventilation page. |

## Limits of this check

- It was done by an AI model from textbook knowledge and a small number of PubMed records (the four DOIs above). It is not
  a clinical review and does not replace one.
- Guideline documents themselves (GINA, GOLD, BTS, the sepsis guideline) were not opened; statements were compared with the
  canonical pages and with widely taught values.
- Role scope was judged only for obvious inconsistencies; it varies by jurisdiction.

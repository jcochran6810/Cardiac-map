# AI-assisted accuracy check, 2026-12-06 — not a clinical review; a qualified clinician / laboratorian must still review every item

Scope: the lab catalog (`heart-simulator/src/platform/labs/catalog/*.ts`) and the multisystem flowcharts
(`heart-simulator/src/data/impact/cardiac-{a,b,c}.ts`, `respiratory-{a,b}.ts`). No `review:` / `reviewStatus`
field was changed. Every item below stays in the clinical review queue (CLINICAL_REVIEW_QUEUE.md A, B, B2).

## What was read

| Content | Count read |
| --- | --- |
| Lab tests (all fields: units, conversion, intervals, limits, pre-analytical, high / low, interferences, limitations, context, trends, abnormal) | 93 of 93 |
| Lab panels | 10 of 10 |
| Flowcharts (cardiac 43, respiratory 27) | 70 of 70 |
| Flowchart nodes / edges | 858 / 957 |
| `tests/lab-units.test.ts` (independent factors) | read; no wrong factor found |

Result: 8 edits made (all in flowcharts), 14 rows flagged (5 lab, 9 flowchart). No lab catalog file was edited.

After the edits: `npx vitest run tests/platform-content.test.ts tests/impact-graphs.test.ts tests/lab-units.test.ts
tests/platform-links.test.ts` — 4 files, 51 passed, 1 skipped; `npx tsc --noEmit` — clean.

## Conversion factors recomputed (all correct, direction conventional → SI; none changed)

| Test | Factor in catalog | Recomputed from |
| --- | --- | --- |
| Glucose mg/dL → mmol/L | 0.0555 | 10 / 180.16 |
| Urea nitrogen mg/dL → urea mmol/L | 0.357 | 10 / 28.01 (2 N per urea) |
| Creatinine mg/dL → µmol/L | 88.4 | 10 000 / 113.12 |
| Calcium mg/dL → mmol/L | 0.2495 | 10 / 40.08 |
| Magnesium mg/dL → mmol/L | 0.4114 | 10 / 24.305 |
| Phosphate (as P) mg/dL → mmol/L | 0.3229 | 10 / 30.97 |
| Lactate mg/dL → mmol/L | 0.111 | 10 / 90.08 |
| Bilirubin mg/dL → µmol/L | 17.1 | 10 000 / 584.7 |
| Ammonia µg/dL → µmol/L | 0.587 | 10 / 17.03 (as NH3) |
| Beta-hydroxybutyrate mg/dL → mmol/L | 0.096 | 10 / 104.1 |
| TIBC µg/dL → µmol/L | 0.1791 | 10 / 55.845 |
| Vitamin B12 pg/mL → pmol/L | 0.738 | 1000 / 1355.4 |
| Folate ng/mL → nmol/L | 2.266 | 1000 / 441.4 |
| Free T4 ng/dL → pmol/L | 12.87 | 10 000 / 776.9 |
| Cortisol µg/dL → nmol/L | 27.59 | 10 000 / 362.5 |
| Acetaminophen µg/mL → µmol/L | 6.62 | 1000 / 151.16 |
| Salicylate mg/dL → mmol/L | 0.0724 | 10 / 138.12 |
| Urine albumin–creatinine mg/g → mg/mmol | 0.113 | 113.12 / 1000 |
| Gas pressures mmHg → kPa | 0.1333 | 101.325 / 760 |
| Hemoglobin, albumin, protein g/dL → g/L | 10 | mass scaling |
| Monovalent electrolytes mEq/L → mmol/L | 1 | valence 1 |

## Findings

| Item id | Issue | Severity | Action | Evidence |
| --- | --- | --- | --- | --- |
| `atrial-fibrillation` edge `atrial-kick-lost → appendage-clot` | Label "lets blood stagnate, leading to" read as if every patient forms a clot | Medium | fixed: label "lets blood stagnate, leading to" → "lets blood stagnate, which favors" (relation unchanged) | Stasis is a risk factor (Virchow's triad); most patients with AF have no appendage thrombus on imaging |
| `inferior-stemi` edge `inf-rca-occlusion → inf-av-node` | Typed `causes` although its own qualifier says it happens only "when the AV nodal artery arises beyond the blockage" | Medium | fixed: `causes` → `conditional` (qualifier kept) | AV nodal artery arises from the distal RCA in most, not all, hearts; a distal or left-circumflex occlusion spares or involves it accordingly. Guide §6 |
| `inferior-stemi` edge `inf-ischemia → inf-vagal` | Typed `causes`; the Bezold–Jarisch reflex is not present in every inferior infarct | Medium | fixed: `causes` → `conditional`; qualifiers `['most marked early']` → `['not in every patient', 'most marked early']` | Bradycardia-hypotension reflex is reported in a subset of inferior infarcts, mainly in the first hours |
| `wellens-pattern` edge `wel-transient → wel-reperfusion` | Typed `causes` with label "is followed by spontaneous reopening": a time sequence, not a mechanism | Low | fixed: `causes` → `associated` | A transient occlusion does not cause its own reopening; the T-wave pattern is the marker of reperfusion |
| `aortic-stenosis` edge `pressure-overload → lv-failure` | `causes` "eventually exhausts the muscle" implied every patient ends in ventricular failure | Medium | fixed: `causes` → `conditional`, label → "can eventually exhaust the muscle:", qualifiers "Late, in long-standing severe stenosis without valve replacement", "Not every patient" | Systolic failure is a late feature of untreated severe stenosis; valve replacement prevents it |
| `mitral-stenosis` edge `atrial-clot → embolic-stroke` | `causes` with label "can break off, causing": a possible outcome typed as certain | Medium | fixed: `causes` → `conditional` with qualifiers "Not every patient", "Higher without anticoagulation" | Matches the wording already used for the same edge in `atrial-fibrillation` and `atrial-flutter` |
| `asd` edge `right-heart-volume-overload → rv-failure` | `causes` "eventually ends in" implied inevitability | Medium | fixed: `causes` → `conditional`, label → "can eventually end in", qualifiers "After decades with a significant unrepaired shunt", "Not every patient" | Small defects and repaired defects do not progress to right heart failure |
| `hyperkalemia` edge `conduction-slowing → sine-wave-arrest` | `causes` "progresses to" implied every patient with a wide QRS arrests | Medium | fixed: `causes` → `conditional` with qualifier "If potassium keeps rising untreated" | Progression depends on the level and rate of rise and is reversed by treatment |
| `aortic-stenosis` edges `fixed-output → exertional-syncope`, `concentric-lvh → supply-demand-angina` | Unqualified `causes` into symptoms that only some patients have | Low | flagged: mechanism is right; whether symptom edges should be `conditional` is an editorial rule for the reviewer to set for all graphs | Guide §6 "no implication that every patient gets every complication" |
| `mitral-stenosis` edge `la-dilation-af → atrial-clot` | Unqualified `causes`; clot forms in a minority | Low | flagged: left as is because the node text may already carry the qualifier; reviewer to decide | Same reasoning as the atrial fibrillation edge above |
| `pfo` edge `paradoxical-embolism → embolic-stroke` | `causes` with label "can lodge in the brain, causing" | Low | flagged: same pattern as the mitral-stenosis fix; not changed because the upstream edge is already conditional | Consistency |
| `third-degree-av-block` edge `low-output → syncope-confusion` | Unqualified `causes` into a symptom not every patient has | Low | flagged | A stable junctional escape can be symptom-free at rest |
| `cond.copd` edge `airway-inflammation → emphysema` | `causes`; emphysema is one phenotype, not universal | Low | flagged | COPD phenotypes vary (airway-predominant vs emphysema-predominant) |
| `cond.copd` / `cond.hypercapnic-respiratory-failure` edge `hypercapnia → renal-compensation` | Typed `causes`; elsewhere the same link (e.g. sleep apnea `hypoventilation → bicarbonate`) is `compensates` | Low | flagged: inconsistent relation for the same physiology | Renal bicarbonate retention is a compensation |
| `cond.asthma` edge `narrowing → beta-agonist-labs`; `mitral-stenosis` edge `narrow-mitral → fast-rate`; `cond.tension-pneumothorax` edge `decompression -compensates-> pressure` | Arrow direction reads oddly (disease → treatment effect; lesion → an aggravating factor; treatment as "compensation") | Low | flagged: labels make the meaning recoverable; a clinician should confirm the intended direction | Guide §6 arrow direction |
| `atrial-flutter` node for 1:1 conduction (title gives a ventricular rate of 250–300) | With class IC drugs the flutter circuit slows, and 1:1 conduction is then typically near 200/min | Low | flagged: number presented without that caveat | Class IC slowing of the flutter cycle is the usual setting for 1:1 conduction |
| Class note, all 70 graphs | Many `causes` edges end in finding / complication nodes whose "not in every patient" caveat sits on the node only | Low | flagged: reviewer to decide whether the caveat must also be on the edge | Guide §6 |
| `lab.creatine-kinase` `low[]` | "In late pregnancy ... values tend to be lower" — textbooks describe the fall in early and mid pregnancy, with a rise toward term and a clear rise after labor | Medium | flagged: not changed because the trimester timing could not be confirmed from a primary source here | According to PubMed, CK is distinctly elevated immediately after labor and 24 h later (McNeely et al., Clin Chem 1977;23:1878–80, PMID 902414, no DOI listed) |
| `lab.carboxyhemoglobin` interval | Non-smoker upper limit given as < 3 %; many laboratories use < 2 % | Low | flagged: labelled illustrative, within published ranges | Laboratory-dependent |
| `lab.tibc` `high[]` | "Acute liver cell injury can release transferrin" | Low | flagged: listed in some textbooks (acute hepatitis), mechanism wording unverified | — |
| `lab.susceptibility-testing`, `lab.toxic-alcohols`, `lab.protein-electrophoresis`, `lab.csf-analysis`, `lab.pleural-fluid-analysis`, `lab.ascitic-fluid-analysis` | Neither `conversion` nor `noConversionReason` is set (queue section B2) | Low | flagged: structural, not a factual error; toxic alcohols in particular have real mg/dL ↔ mmol/L factors a laboratorian should supply | AUTHORING_GUIDE §5 |
| Thresholds presented as limits (all tests) | Checked against the named sources: WHO anemia, KDIGO AKI / CKD / albuminuria, ADA glucose and HbA1c, 2024 DKA / HHS consensus, Sepsis-3 lactate, Berlin ARDS, ESC natriuretic peptide cut-offs, Light's criteria, SAAG 1.1 g/dL, ascitic neutrophils 250 /µL, Rumack–Matthew 150 µg/mL at 4 h, INR 2–3, anti-Xa 0.3–0.7, age-adjusted D-dimer | Info | flagged for confirmation only: all matched; each is method-, population- or guideline-edition-dependent and none should be read as universal. High-sensitivity troponin and D-dimer limits are assay-specific | Sources named in each test's `limits` |

## Not checked

- Reference intervals against any specific laboratory's method (they are labelled illustrative).
- Pediatric and pregnancy-specific intervals beyond the statements in each test's `context`.
- Source citations (`sources`) were not opened; claims were compared with standard references from memory and, for
  creatine kinase, a PubMed search.

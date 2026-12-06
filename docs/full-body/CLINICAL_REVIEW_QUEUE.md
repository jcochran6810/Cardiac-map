# Clinical review queue

Everything written for the full-body expansion is **draft**: produced by AI authors from the sources in
`CLINICAL_SOURCE_REGISTER.md`, checked by software for structure and links, and **not yet reviewed by a qualified
clinician**. Software and AI cannot sign a clinical review. A named, qualified reviewer moves an item forward by
recording the review here (name, credential, date, scope) and changing the item's `review` / `reviewStatus` field; the
tests refuse `clinical-review` or `approved` without that.

Reviewers needed (owner action, see `fix_list.md`): cardiology / emergency medicine (flowcharts), pulmonology /
respiratory therapy (respiratory module), laboratory medicine / clinical pathology (lab catalog), anatomy (atlas).

## How to review

1. Open the item in the app (preview) and its source file (path below).
2. Check every statement against the cited sources; pay special attention to the points listed under it here —
   the authors flagged them as uncertain and worded them conservatively.
3. Record: reviewer, credential, date, verdict (approve / change / retire), and changes made.

## Reviews recorded

None yet.

## Queue

### A. Multisystem flowcharts — CardioSim conditions (43 graphs, `heart-simulator/src/data/impact/cardiac-*.ts`)

Conventions to confirm: upstream causes are extra entry nodes; treatments are attached to the mechanism they act on
with an `associated` edge ("is relieved by"); no probabilities or doses anywhere.

Rhythm and conduction (`cardiac-a.ts`):
- AF and dementia — shown as an association only.
- Stroke risk in AF / flutter — no figures; conditional on risk score and anticoagulation.
- Bifascicular block progression — "a minority of patients" (the library page's "~1–4 % per year" was left out).
- WPW: VF "overall risk is low"; pre-excitation cardiomyopathy "uncommon".
- Polyuria after AVNRT — attributed to natriuretic peptide (atrial), not linked to the BNP lab page.
- Pacing-induced cardiomyopathy; tachycardia-mediated cardiomyopathy ("rare" for sinus tachycardia and AVNRT).
- Hyperthyroidism named as a reversible AF trigger (not on the AF library page).
- New RBBB as a marker of PE or MI — conditional, not causal.
- Autonomic nodes filed under the nervous system as regulation, not damage.

Ventricular rhythms, infarction, cardiomyopathy (`cardiac-b.ts`):
- Takotsubo: catecholamine mechanism marked as the leading hypothesis; shock "a minority" (library's "~10 %" left out).
- SCAD triggers (hormones, pregnancy, stress) — associations, not proven causes.
- Torsades and magnesium — mechanism given as reduced inward calcium current; "does not shorten the QT".
- Lateral STEMI: anterolateral papillary muscle's dual supply; AF via mitral regurgitation.
- Inferior STEMI: AV-node ischemia qualified by the AV nodal artery's origin; nitrate caution framed as preload dependence.
- Kidney injury after VF arrest; HFrEF hyponatremia and congestive liver tests (not on the library pages).
- HCM troponin link without a claim of chronic elevation.
- NSTEMI: bleeding and contrast kidney injury shown as treatment-related.

Failure, valves, pericardium, congenital, other (`cardiac-c.ts`):
- Heyde syndrome in aortic stenosis — conditional and "uncommon".
- PE: hypoxemia "not in every patient"; ECG strain signs neither sensitive nor specific; CTEPH "a small minority".
- Hyperkalemia: classic ECG sequence plus "arrest can skip stages"; ECG insensitive; pseudohyperkalemia attachment.
- Mixed (inflammatory) shock in cardiogenic shock — advanced tier, conditional.
- Eisenmenger: uncommon in ASD; untreated large VSD only; erythrocytosis only in the VSD graph.
- Rheumatic mitral stenosis entry node filed under lymphatic / immune.
- Pacing complications all conditional; pericarditis pain referral via the phrenic nerve (not on the library page).

### B. Laboratory catalog (`heart-simulator/src/platform/labs/catalog/*.ts`)

All intervals are labelled illustrative. Result-type convention to confirm: drug concentrations (acetaminophen,
salicylate, drug levels) and multi-analyte fluid analyses are typed `semi-quantitative` because a "reference interval"
does not apply to them.

`special.ts` (20 tests):
- CRP upper limit 10 mg/L (many labs 5 mg/L) and kinetics; ESR Westergren limits 15 / 20 mm/h under 50.
- Procalcitonin upper limit 0.1 ng/mL; 0.25 and 0.5 ng/mL mentioned as published algorithm values.
- Immunoglobulins: IgG 700–1600, IgA 70–400, IgM 40–230 mg/dL.
- Acetaminophen: Rumack–Matthew treatment line 150 µg/mL at 4 h (US); conversion 6.62 (151.16 g/mol).
- Salicylate: conversion 0.0724 (138.12 g/mol); false chloride elevation on some analyzers; serial sampling interval.
- Toxic alcohols: osmolal gap in words; glycolate read as lactate is analyzer dependent.
- Ascitic fluid: SAAG ≥ 1.1 g/dL; neutrophils ≥ 250 /mm³; "1 neutrophil per 250 red cells" correction.
- Pleural fluid: Light's criteria; pH ≤ 7.2; albumin gradient > 1.2 g/dL, protein gradient > 3.1 g/dL;
  hemothorax = fluid hematocrit above half the blood's.
- CSF orientation values (≤ 5 white cells/µL, protein 15–45 mg/dL, glucose about two-thirds of blood).
- Synovial fluid bands (about 2,000 and 50,000 cells/µL) as overlapping tendencies.
- Blood culture: 8–10 mL per bottle, two sets, about five days; example contaminants and pathogens.
- Drug-level timing: digoxin ≥ 6 h after a dose; lithium about 12 h, never a lithium-heparin tube.

`chemistry-gases.ts` (21 tests):
- Intervals to confirm: anion gap 8–12 mEq/L (analyzer dependent); CK 39–308 U/L (male), 26–192 U/L (female);
  magnesium 1.7–2.2 mg/dL; ionized calcium 4.6–5.3 mg/dL; lactate venous 0.5–2.2 and arterial 0.5–1.6 mmol/L; venous
  gas pH 7.31–7.41, PCO2 41–51 mmHg; total CO2 22–29 vs calculated bicarbonate 22–26 mEq/L; carboxyhemoglobin < 3 %
  (non-smokers), methemoglobin < 1.5 %; SaO2 95–100 %; BUN 7–20 mg/dL; creatinine 0.7–1.3 / 0.6–1.1 mg/dL.
- Decision limits: no numeric potassium severity bands (deliberate); DKA / HHS 2024 consensus criteria (bicarbonate
  < 18 mmol/L or pH < 7.30, glucose ≥ 200 mg/dL; HHS glucose ≥ 600 mg/dL, osmolality thresholds) — verify against the
  paper; rhabdomyolysis "about five times the upper limit" (working definition); PaO2 < 60 mmHg convention; BTS
  saturation targets 94–98 % / 88–92 % (UK guideline, "local protocols may differ").
- Rules of thumb marked approximate: sodium correction for glucose (1.6 mEq/L per 100 mg/dL); albumin corrections for
  calcium (+0.8 mg/dL) and anion gap (+2.5 mEq/L) per 1 g/dL; osmolal gap > about 10; BUN : creatinine > about 20;
  pH change 0.08 per 10 mmHg PCO2; glycolysis 5–7 % per hour; carboxyhemoglobin half-lives; CK kinetics; onset of
  insulin and beta-agonist potassium shift 15–30 min.
- Interference statements to check with a laboratory: lipemia and enzymatic total CO2; salicylate and chloride;
  gadolinium and colorimetric calcium; liposomal amphotericin B / paraproteins and phosphate; dopamine / dobutamine
  and enzymatic creatinine; glycolate read as lactate; hydroxocobalamin, sulfhemoglobin, fetal hemoglobin and
  co-oximetry; pulse-oximeter overestimation in darker skin; iced plastic syringes.

`organ-panels.ts` (22 tests) and `panels.ts` (10 panels):
- Troponin example interval 14 ng/L (one hs-cTnT assay's published 99th percentile; US labelling differs).
- BNP 100 pg/mL and NT-proBNP 125 pg/mL "commonly reported upper limits"; ambulatory 35 / 125 and acute 100 / 300
  pg/mL rule-out values; age-stratified rule-in values deliberately omitted.
- Ammonia interval 11–32 µmol/L; factor 0.587 valid for NH3 only.
- Enzymes: AST and ALT 10–40, ALP 40–130, GGT ≤ 60, lipase 10–60 U/L; lipase ≥ 3× upper limit (revised Atlanta —
  not in the register).
- Cortisol: morning 5–25 µg/dL; post-cosyntropin peak "about 18 µg/dL with older assays".
- Urine: FENa < 1 % / > 2 %; spot sodium or chloride below about 20 mmol/L; microscopy limits; dipstick ranges.
- eGFR "young adult ≥ 90" as the interval, G-categories as limits.
- Ketones: beta-hydroxybutyrate ≤ 0.6 mmol/L; factor 0.096 (104.10 g/mol). UACR mg/g → mg/mmol 0.113.
- HbA1c 4.0–5.6 %; estimated average glucose formula (ADAG — not in the register).
- hCG: urine detection about 20–25 mIU/mL; non-pregnant < 5 mIU/mL; no discriminatory-zone number.
- TSH 0.4–4.0 mIU/L, free T4 0.8–1.8 ng/dL (no thyroid guideline in the register).
- Half-lives: ALP about a week, BNP about 20 min, NT-proBNP 1–2 h, albumin about 3 weeks.
- `panel.vbg` reuses `lab.paco2` for venous PCO2 (no venous id).

`hematology-coagulation.ts` (30 tests) — every interval was written from memory of the cited textbook and must be
checked against it:
- Hemoglobin M 13.5–17.5 / F 12.0–16.0 g/dL; hematocrit M 41–53 / F 36–46 %; RBC M 4.5–5.9 / F 4.0–5.2 ×10⁶/µL;
  MCV 80–100 fL; MCH 27–33 pg; MCHC 32–36 g/dL; RDW 11.5–14.5 %; WBC 4.5–11.0; ANC 1.8–7.7; platelets 150–400 ×10³/µL;
  differential percentages; reticulocytes 0.5–1.5 %.
- PT 11–13.5 s; INR 0.8–1.2; aPTT 25–35 s; fibrinogen 200–400 mg/dL; factor activity 50–150 %; D-dimer < 500 ng/mL
  FEU (assay specific); anti-Xa ≤ 0.1 IU/mL off anticoagulant.
- Ferritin M 20–250 / F 10–120 ng/mL; TSAT 20–50 %; TIBC 250–450 µg/dL; B12 200–900 pg/mL; folate ≥ 3 ng/mL;
  LDH 140–280 U/L; haptoglobin 30–200 mg/dL.
- Decision limits cited to a textbook stand-in because the proper source is not in the register: ferritin < about
  15 ng/mL (WHO 2020 ferritin guideline); hemophilia severity bands (WFH 2020); neutropenia < 1.5 / < 0.5 ×10³/µL
  (IDSA / ASCO); HIT timing (ASH 2018); TSAT prompts (AASLD / EASL); UFH anti-Xa 0.3–0.7 IU/mL (CHEST / CLSI H47 —
  also cited to the ESC PE guideline without checking it states the range); sample validity and electronic crossmatch
  (AABB Standards); citrate tube rules (CLSI H21); order of draw (CLSI GP41).
- Cited from memory to in-register sources: WHO anemia cut-offs; INR 2.0–3.0 for most warfarin indications;
  age-adjusted D-dimer (age × 10 µg/L FEU over 50 years).
- Approximate physiology: one red-cell unit ≈ 1 g/dL; reticulocyte response timing; half-lives of fibrinogen, D-dimer,
  transferrin; type-and-screen turnaround; Duffy-null associated neutrophil count wording.
- Type and screen / crossmatch pages state they are education only, not a tool for releasing blood.

Sources the authors wanted that are **not** in the register (to add after verification, never to invent): AASLD 2021
ascites / SBP guidance; 2023 US–Canada acetaminophen consensus statement; IDSA / SHEA C. difficile guideline; IDSA
bacterial meningitis guideline; CLSI M100 / EUCAST breakpoints; CLSI M47; IMWG myeloma criteria; AACT toxic-alcohol
guidance; WHO 2020 ferritin guideline; WFH hemophilia guidelines 2020; IDSA / ASCO febrile neutropenia; ASH 2018
HIT; CLSI H21, H47, GP41; AABB Standards; revised Atlanta classification; ADAG study; a thyroid guideline; an adrenal
insufficiency guideline.

## Curriculum backlog (concepts mentioned that have no page yet — left unlinked, never fake links)

Collected from the authors' hand-off notes; each becomes a page in the module named in `FULL_BODY_ROADMAP.md`.

- Neurology: ischemic stroke / TIA, syncope, altered mental status, hypoxic-ischemic brain injury, autonomic nervous
  system and baroreflex, raised intracranial pressure, meningitis / encephalitis, subarachnoid hemorrhage,
  Guillain–Barré syndrome, multiple sclerosis, lumbar puncture.
- Cardiovascular (new CardioSim pages): sinus node dysfunction, long QT and Brugada syndromes, asystole and PEA as
  conditions, right ventricular and posterior infarction, type 2 MI and MINOCA, mechanical complications of MI,
  aortic and tricuspid regurgitation, infective endocarditis, myocarditis, pericardial effusion, constrictive
  pericarditis, Eisenmenger syndrome, deep vein thrombosis, hypertension, pacemaker syndrome, echocardiography,
  drug-class pages (beta-blockers, ACE inhibitors, ARNI, MRA, SGLT2 inhibitors, P2Y12 inhibitors, class IC).
- Renal / endocrine: acute kidney injury, chronic kidney disease, cardiorenal syndrome, contrast-associated kidney
  injury, dialysis, RAAS, vasopressin, adrenal insufficiency, diabetic ketoacidosis, hyper- and hypothyroidism,
  nephrotic syndrome.
- Digestive: congestive hepatopathy, ischemic hepatitis, cirrhosis / portal hypertension, spontaneous bacterial
  peritonitis, mesenteric ischemia, ascites, paracentesis, acute liver failure, C. difficile infection, inflammatory
  bowel disease.
- Muscular / skeletal: rhabdomyolysis, compartment syndrome, septic arthritis, gout and pseudogout, arthrocentesis.
- Immune / infection: sepsis and septic shock, shock physiology, HIV, immune deficiency, rheumatic fever, sarcoidosis.
- Hematology: anemia, hemorrhage, coagulation cascade and platelet activation, intracardiac thrombus, thrombophilia,
  acquired von Willebrand syndrome, secondary erythrocytosis, myeloma / MGUS, leukemia and lymphoma; lab pages for
  uric acid, free light chains, IgE, total protein, triglycerides, ethanol level, cystatin C.
- Metabolic / electrolytes: hypo- and hypernatremia, hypokalemia, calcium and magnesium disorders, hypoglycemia, HHS,
  SIADH, diabetes insipidus, refeeding syndrome, renal tubular acidosis, tumor lysis syndrome, methemoglobinemia,
  cyanide poisoning; physiology pages for the A–a gradient, PaO2/FiO2 ratio and the oxyhemoglobin dissociation curve;
  lab pages for parathyroid hormone, vitamin D, myoglobin.
- Hematology module pages: iron deficiency, anemia of inflammation, thalassemia, sickle cell disease, hemolytic
  anemias, DIC, TTP, ITP, HIT, hemophilia, von Willebrand disease, transfusion reactions, blood components, massive
  transfusion; lab pages for serum iron, transferrin, mixing study, lupus anticoagulant, von Willebrand studies,
  antithrombin, hemoglobin electrophoresis, indirect antiglobulin test, methylmalonic acid, amylase, T3.
- Findings: jugular venous pressure, murmurs, S3, pulsus paradoxus, friction rub, palpitations, chest pain, edema.

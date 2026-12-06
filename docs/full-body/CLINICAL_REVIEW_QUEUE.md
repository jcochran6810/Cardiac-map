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

### C. Respiratory module articles (`heart-simulator/src/systems/respiratory/content/*.ts`)

`anatomy.ts` (13) and `physiology.ts` (14):
- Alveoli: "several hundred million", surface "roughly 50–100 m²", barrier "a few tenths of a micrometer".
- CO2 carriage shares (about 70 % bicarbonate, 20–23 % carbamino, 7–10 % dissolved) — texts differ.
- Hemoglobin oxygen capacity 1.34 mL/g (some texts 1.36 or 1.39).
- Lung volumes: healthy young adult male values; "roughly 20–25 % lower" for females.
- FEV1/FVC: lower limit of normal vs the fixed 0.70 presented as criteria that can disagree.
- Acid–base compensation rules (Winters and the per-10-mmHg rules) labelled as taught approximations — a dedicated
  acid–base reference should be added to the source register.
- A–a gradient 5–15 mmHg and "age/4 + 4"; VD/VT 0.2–0.35; PaCO2–EtCO2 gap 2–5 mmHg; normal shunt under about 5 %.
- Ventilatory response 2–3 L/min per mmHg PaCO2; central chemoreceptor share 70–80 %.
- Oxygen-induced hypercapnia attributed mainly to V/Q worsening and the Haldane effect; 88–92 % target from a UK guideline.
- Hypoxic vasoconstriction threshold roughly 60–70 mmHg alveolar PO2.
- Ventilator numbers: static compliance 50–100 mL/cmH2O, resistance 1–2 cmH2O/L/s, plateau ≤ 30 cmH2O, 6 mL/kg
  predicted body weight.
- Pulmonary pressures 25/8 mmHg, mean about 15, wedge 6–12; pulmonary hypertension mean > 20 mmHg.
- Anatomical levels all "about" (larynx C3–C6, cricoid C6, carina T4–T5, diaphragm openings T8 / T10 / T12);
  procedure sites "as local protocol specifies".
- Pediatric airway narrowest point "classically taught" at the cricoid (out of scope).
- Sourcing gap: detailed gross anatomy goes beyond the cited open textbook — add a standard anatomy text.

`conditions-a.ts` (14 conditions) with flowcharts in `src/data/impact/respiratory-a.ts`:
- The only drug dose in the module: adult IM epinephrine for anaphylaxis (0.01 mg/kg of 1 mg/mL, maximum 0.5 mg;
  auto-injector 0.3 mg; repeat every 5–15 min) — verify against the cited anaphylaxis guidance.
- ARDS ventilation targets (about 6 mL/kg predicted body weight, plateau ≤ 30 cmH2O).
- Oxygen targets: 93–95 % in asthma; 88–92 % with hypercapnia risk, 94–98 % otherwise (UK guideline — confirm for the
  US baseline).
- Corticosteroids in severe pneumonia and ARDS worded as "follow current guidelines" (newer guidance not in register).
- Asthma: NIV "limited evidence base"; pulmonary edema: morphine "no longer routine".
- Needle decompression site left to local protocol; choking sequence "as taught in current BLS courses" — check
  order and counts against the current resuscitation guideline text.
- Thresholds from standard teaching: PaO2 < 60 mmHg, PaCO2 > about 45–50 mmHg, Light's criteria, pleural pH ≤ 7.2,
  severity scores summarised only.
- Epiglottitis has no specific clinical source in the register (needs an emergency-medicine or ENT reference).

`conditions-b.ts` (13 conditions) with flowcharts in `src/data/impact/respiratory-b.ts`:
- Carbon monoxide: affinity "roughly 200 to 250 times"; half-lives; hyperbaric oxygen "debated, specialist decision".
- Smoke inhalation: hydroxocobalamin named without dose; no lactate cut-off.
- Pulmonary hypertension: mean pulmonary artery pressure > 20 mmHg is the only number.
- ILD: antifibrotics named without doses; immunosuppression harm in IPF stated without trial detail.
- Lung cancer: TNM as a concept; no survival figures, regimens or numeric screening criteria.
- Tuberculosis: four first-line drugs named, no doses or durations.
- Cystic fibrosis: sweat chloride ≥ 60 mmol/L; HbA1c may underestimate glucose in CF — confirm.
- Sleep apnea: apnea–hypopnea index bands 5 / 15 / 30.
- Hemothorax surgical thresholds (about 1,500 mL initially, roughly 200 mL/h) labelled "commonly taught" — the trauma
  source is not in the register. Flail chest: ≥ 3 adjacent ribs in ≥ 2 places.
- Atelectasis: incentive spirometry "limited evidence"; postoperative fever link "not well supported".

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
insufficiency guideline; ATLS 10th ed.; ATS 2024 ARDS guideline; ERS/ATS 2017 NIV guideline; Difficult Airway Society
/ ASA 2022 airway guidelines; ATS/CDC/IDSA 2016 TB treatment; USPSTF 2021 lung cancer screening; CF Foundation
guidelines; BTS 2019 bronchiectasis; ACEP 2017 carbon monoxide policy; AASM 2019 PAP guideline; an emergency-medicine
textbook; a toxicology textbook.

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
- Respiratory backlog: cricothyrotomy, tracheostomy, laryngospasm, angioedema, phrenic and recurrent laryngeal nerve
  palsy, rib fractures, kyphoscoliosis, obesity hypoventilation, pneumomediastinum, SVC syndrome, surfactant and
  neonatal RDS, cor pulmonale, Cheyne–Stokes and central sleep apnea, West zones, auto-PEEP, driving pressure, DLCO,
  V/Q scan, CT pulmonary angiography, high-altitude illness, long-term oxygen therapy.
- Findings: jugular venous pressure, murmurs, S3, pulsus paradoxus, friction rub, palpitations, chest pain, edema.

### C2. Respiratory findings, procedures, devices and drugs (47 pages, draft)

Files: `heart-simulator/src/systems/respiratory/content/{findings,procedures,devices-drugs}.ts`. Points the author worded
conservatively — a qualified reviewer must confirm each:

- **Compensation rules:** chronic respiratory acidosis "about 3.5 to 4 mEq/L per 10 mmHg", chronic respiratory alkalosis
  "4 to 5" (published coefficients differ); Winter's formula, the 0.7 rule for metabolic alkalosis, the albumin correction
  (about 2.5 per 1 g/dL) and the delta ratio are given as bedside estimates.
- **Cut-offs given as "about" / "commonly":** tachypnea threshold; cyanosis at about 5 g/dL deoxyhemoglobin; massive
  hemoptysis (no volume); cuff pressure 20–30 cmH2O; suction pass 10–15 s; thoracentesis / chest-drain limit of about 1.5 L;
  plateau ≤ 30 and driving pressure < 15 cmH2O; proning at PaO2/FiO2 < 150 for 12–16 h.
- **Guideline differences stated, not resolved:** spirometry obstruction (lower limit of normal vs fixed 0.70);
  bronchodilator response (12 % and 200 mL vs the newer percent-of-predicted criterion).
- **Needle decompression site:** both sites described; "local protocol decides".
- **Pulse oximetry and skin pigmentation:** direction of bias stated, no numbers.
- **Devices:** flow and FiO2 ranges approximate; Venturi colours not given (manufacturer dependent).
- **Oxygen:** BTS targets 94–98 % and 88–92 %; hyperoxia harm worded as an association.
- **Doses:** none. Steroid course lengths (about 5–7 days asthma, about 5 days COPD) and ipratropium onset / duration only.
- **Weak evidence flagged:** steroids in anaphylaxis, awake proning outside COVID-19, the modified Allen test.

Sources wanted but not in the register (nearest register entries were cited; none invented): AARC clinical practice
guidelines (suctioning, capnography, blood-gas sampling); Difficult Airway Society 2015 and ASA 2022; ATLS 10th edition;
PROSEVA (Guérin, NEJM 2013) and the ATS/ESICM/SCCM ARDS guideline; Amato NEJM 2015 (driving pressure); ERS/ATS 2017
non-invasive ventilation guideline, the ERS high-flow guideline, Roca et al. (ROX index); ERS/ATS 2021 interpretive
strategies for lung function; Sjoding NEJM 2020 and the FDA pulse-oximeter communication; Fleischner Society nodule
guidance; USPSTF lung cancer screening; BTS bronchoscopy guideline; ATS/IDSA 2016 HAP/VAP guideline; a standard acid–base
reference for compensation coefficients.

Curriculum backlog from this hand-off (no page yet, left unlinked): diabetic ketoacidosis, sepsis and septic shock, lactic
acidosis, methemoglobinemia, angioedema, croup, choking, empyema, obesity hypoventilation, neuromuscular respiratory failure,
diffuse alveolar hemorrhage, vocal cord dysfunction, sarcoidosis, COVID-19, anemia, renal tubular acidosis, ventilator-
associated pneumonia; alveolar gas equation / A–a gradient, PaO2/FiO2 ratio, Light's criteria, DOPE, ROX index, predicted
body weight; tracheostomy, cricothyrotomy, finger thoracostomy, video laryngoscopy, bougie, humidification, long-term oxygen,
airway clearance; full lung function tests, sputum culture; individual LABA / LAMA / inhaled-steroid drugs, antibiotic classes.

### C3. Respiratory question bank (110 items, draft)

Files: `heart-simulator/src/systems/respiratory/learning/questions-{a,b}.ts`. Items whose key or explanation a reviewer
must confirm (ids are `respiratory.q.<slug>`):

- `asthma-oxygen-target` — 93–95 % (GINA) vs 94–98 % (BTS oxygen guideline): reconcile on the page.
- `asthma-ventilated-sudden-hypotension` — key (brief disconnection for trapped air, then look for tension pneumothorax)
  rests on a "pearl", not a cited guideline line.
- `hemothorax-drain-output-surgery` — the 1,500 mL figure is trauma teaching (ATLS is not in the source register).
- `anaphylaxis-refractory-on-beta-blocker` — glucagon "may be considered".
- `pneumonia-procalcitonin-and-antibiotics` — ATS/IDSA 2019 position as the page states it.
- `ards-prone-positioning-threshold` — "below 150 mmHg when started early" is the page's summary of trial evidence.
- `bronchiectasis-hemoptysis-first-steps` — "bleeding side down"; no hemoptysis guideline in the register.
- `pulmonary-hypertension-prostacyclin-line`, `smoke-inhalation-voice-change`, `copd-niv-for-acidosis`,
  `osa-cpap-main-treatment` — check against the pages they cite.
- `confirm-tube-waveform-capnography` — explanation says chest rise and tube misting "are not the standard".
- `hoarse-after-neck-surgery-recurrent-laryngeal` — internal branch of the superior laryngeal nerve called purely sensory.
- `small-frc-short-safe-apnea`, `pneumothorax-broken-seal`, `wide-arterial-end-tidal-gap-dead-space` — explanations
  contain an inference beyond the page.
- `gas-chronic-respiratory-acidosis`, `gas-acute-on-chronic-hypercapnia`, `anion-gap-albumin-correction`,
  `what-lowers-oxygen-content-most`, `no-cyanosis-in-severe-anemia` — synthetic numbers consistent with the pages' rules
  of thumb; confirm.
- `deep-fast-breathing-clear-chest`, `wheeze-fading-to-silent-chest` — supporting source ids to confirm.

Not yet covered by the bank (backlog): mediastinal anatomy, control of breathing, blood-gas sample handling, base excess,
supraglottic airways, thoracentesis technique, inhaler / nebulizer technique, NIV settings and weaning.

### B2. Lab catalog: structural notes from the Lab Explorer build

Six tests list several units but carry neither a `conversion` nor a `noConversionReason`:
`lab.susceptibility-testing`, `lab.toxic-alcohols`, `lab.protein-electrophoresis`, `lab.csf-analysis`,
`lab.pleural-fluid-analysis`, `lab.ascitic-fluid-analysis`. Their pages say "no single factor applies"; a reviewer should
decide whether `lab.toxic-alcohols` (per-analyte molar mass) and `lab.protein-electrophoresis` (g/dL ↔ g/L) get one.

### C4. Respiratory courses (draft) — `learning/courses-{a,c}.ts`

- **Doses:** the only dose is adult intramuscular epinephrine (0.01 mg/kg of 1 mg/mL, maximum 0.5 mg; auto-injector 0.3 mg;
  repeat every 5–15 minutes), copied from `cond.anaphylaxis`. Everything else is "per local protocol".
- **Oxygen in chronic CO2 retention:** "commonly 88–92 %", "titrate, not withhold"; mechanism taught as mainly V/Q
  (loss of hypoxic vasoconstriction) and the Haldane effect, reduced drive a smaller part.
- **Shunt:** "once the shunt approaches about a third of cardiac output, high inspired oxygen has little effect".
- **Asthma:** "a carbon dioxide that is back to normal and rising in a tiring patient is a warning".
- **Pulmonary embolism:** kept general (heparin core; alteplase "considered for patients in shock"); cited to ESC 2019
  although CardioSim's page uses newer categories — reconcile.
- **Carbon monoxide:** no affinity figure; hyperbaric oxygen "debated, practice varies".
- **Non-invasive ventilation:** supervised trial in the drowsy COPD patient; "reassess within the first hour or two".
- **Ventilator numbers:** plateau ≤ 30 cmH2O, driving pressure "often quoted as below about 15", compliance 50–100 mL/cmH2O;
  permissive hypercapnia without a pH floor; brief disconnection for auto-PEEP hypotension stated as role-limited.
- **Choking:** "as taught in current basic life support courses", no counts. **Needle decompression site:** local protocol.
- **Teaching simplifications to vet:** spirometry worked examples (invented values); simplified A–a gradient
  (150 − PaCO2 ÷ 0.8, room air, sea level); CO2 carriage shares (~70 % / 20–23 % / 7–10 %); the spinal-cord question;
  analogies (ice in a straw, tent guy ropes, wet plastic bag, snorkel, trucks at loading docks, mixing paint).
- **Activity prompts** were written before the tools existed: check each prompt against the built tool.
- `reading-the-ventilator` has no safety-type check question.

### C5. Respiratory cases A (5 cases, 28 stages, draft) — `learning/cases-a.ts`

- Blood gases: asthma 7.37/43/24 → 7.24/58/24; COPD 7.27/72/32 → 7.21/84/33; pulmonary edema 7.38/33/19.
- Oxygen target 94–98 % "in most acutely ill adults" quoted in the pulmonary edema case (from `drug.oxygen`, BTS).
- Anaphylaxis: observation "several more hours, per local protocol"; biphasic reaction placed at 3.5 h (illustrative);
  second dose at 5 minutes; a harmful option names the 1 mg IV arrest syringe.
- Illustrative labs: lactate 2.9 (albuterol), 3.1, 3.2 mmol/L; hemoglobin 13.2 g/dL early after blood loss.
- Beyond the pages (confirm): abrupt removal of oxygen in COPD marked harmful (rebound); oxygen-driven nebulizer "kept
  brief" acceptable; IM epinephrine in asthma only "where protocol includes it"; NIV in the drowsy asthmatic marked poor;
  subcutaneous air degrading ultrasound; CPAP before the drain and intubation before decompression marked harmful;
  albuterol for "cardiac asthma" marked poor; morphine and first-line intubation in pulmonary edema marked poor;
  "pulmonary hypertension medicines" added to the nitrate cautions.
- Scope tags are "typical; varies by jurisdiction and protocol" (decompression, magnesium, steroids, nitrates, furosemide:
  paramedic, er-doctor; intubation, chest tube: er-doctor; CPAP / NIV: paramedic, er-doctor, respiratory-therapist).

Sources wanted (not in the register): ERS/ATS 2017 non-invasive ventilation guideline; ATLS; carbon monoxide and opioid
toxicology references. Backlog (no page yet): choking, angioedema, croup, cricothyrotomy, tracheostomy, finger thoracostomy,
chest seal, auto-PEEP, ventilator-induced lung injury, permissive hypercapnia, predicted body weight, asynchrony, DOPE,
bilevel vs CPAP, hyperbaric oxygen, cyanide, tryptase, ROX, obstructive and hemorrhagic shock, flash pulmonary edema,
obesity hypoventilation, neuromuscular weakness, cough and mucociliary clearance, laryngospasm, vocal cord paralysis,
surfactant / neonatal RDS, dissociation curve (own page), anemia, preoxygenation, rib fractures, altitude, emphysema,
DLCO, subcutaneous emphysema, eFAST, chest-drain care, asterixis, hypertensive emergency, orthopnea, goals of care, IV fluids.

### C6. Respiratory courses B and cases B (draft) — `learning/courses-b.ts`, `learning/cases-b.ts`

- **Henderson shortcut** ([H+] ≈ 24 × PaCO2 / HCO3, pH 7.00 = 100 … 7.60 = 25 nmol/L) is used for consistency checks
  and is not on a canonical page. All compensation rules are labelled approximations; the delta comparison has no cut-offs.
- "Intermediate" bicarbonate (PaCO2 60 / HCO3 28) described as acute-on-chronic or a day or two old.
- PaO2/FiO2 "about 450" on air is arithmetic (95 / 0.21); Berlin cut-offs are not restated.
- Carboxyhemoglobin 28 % is illustrative ("no level defines severity"). Pulse-oximetry bias and the ~85 % reading in
  methemoglobinemia follow the canonical page.
- Maxims not on a page: count the rate unobserved; new agitation is possible hypoxemia until checked.
- Venous gas adequate only "in a patient who is not in shock"; capnography in resuscitation without numeric thresholds.
- **Doses quoted in cases B:** naloxone 0.04–0.4 mg IV repeated every 2–3 minutes and alteplase 100 mg over 2 hours, both
  copied from CardioSim's pages. No sepsis fluid volume. Predicted body weight "about 70 kg" → about 420 mL at 6 mL/kg.
- **Option-quality judgments to confirm:** full-dose lysis with right-heart strain and normal pressure rated poor; lysis
  before imaging in a stable patient harmful; leg ultrasound first acceptable; drainage on pH ≤ 7.2; hyperbaric call
  acceptable; proning with a secured chest drain; bicarbonate harmful in acute opioid acidosis, poor in permissive hypercapnia.
- **Teaching devices:** a room-air gas "drawn at the door" in the opioid case; cyanide shock placed about 2 hours in;
  troponin T 48 ng/L, NT-proBNP 920 pg/mL, LDH 310 U/L illustrative. Temperatures are °C (the players must label them).

Sources wanted: 2026 AHA/ACC pulmonary embolism guideline (CardioSim's page cites it), a burn-care and a cyanide /
toxicology reference. Backlog: A–a gradient, Wells / PERC, CT pulmonary angiography, bedside echo, DVT, sepsis, CURB-65,
empyema / Light's criteria, cyanide, hyperbaric oxygen, opioid use disorder, methemoglobinemia, DKA, delta ratio,
percussion, pleural rub, flow–volume loop, salicylate poisoning, post-hypercapnic alkalosis.

### D1. Lung sounds (synthesized) — acoustic parameters for review

`src/systems/respiratory/lib/lungSounds.ts` (`ACOUSTICS`). Nobody has listened to the output yet. Synthesized, not
recorded. Vesicular noise 150–500 Hz (shifted up from the textbook 100–400 Hz for small speakers); bronchial 300–1600 Hz
with a gap; wheeze 440→400 Hz expiratory (polyphonic 340 / 480 / 650 Hz); rhonchi 150→135 Hz sawtooth with flutter; fine
crackles ~650 Hz, 5 ms, late inspiratory; coarse ~350 Hz, 15 ms, early inspiratory and expiratory; stridor 620→580 Hz
inspiratory; pleural rub creaks 150–650 Hz in both phases. Ten scenarios; pneumonia's bronchial breathing is at the
posterior right base only; edema and interstitial disease differ only in how far up the crackles reach.

### D2. Ventilator lab — numbers and statements for review (`lib/ventilator.ts`, `tools/VentilatorLab.tsx`)

Model and constants: `SIMULATION_MODEL_REGISTER.md` §M3. Statements to confirm:

- Tidal volume 6–8 mL/kg predicted body weight "usually used for lung protection"; ARDS about 6 mL/kg; range 4–8.
- Plateau pressure above 30 cmH2O "above the limit commonly used"; driving pressure "below about 15 often quoted".
- Three time constants ≈ 95 % emptying. Dead space 2.2 mL/kg; reference alveolar ventilation 4.2 L/min at 70 kg.
- Predicted body weight: men 50 + 2.3 × (inches − 60); women 45.5 + 2.3 × (inches − 60).
- Presets and fault sizes are illustrative (right main-stem "roughly half the compliance").
- DOPE first response "ventilate by hand with 100 % oxygen"; clue "tube mark 4 cm deeper than charted".
- Unnumbered: PEEP lowering blood pressure through venous return; auto-PEEP relieved by lower rate / shorter inspiration
  and by disconnection; tension pneumothorax treated clinically without imaging; pink frothy fluid (edema) and a
  saw-tooth flow curve (secretions) as clues; FiO2 lowered to the least that meets the target.
- Default pressure support with the suggested effort gives large tidal volumes on normal lungs (flagged on screen).

### D3. Spirometry lab — numbers for review (`lib/spirometry.ts`, `tools/SpirometryLab.tsx`)

- Fixed ratio 0.70 post-bronchodilator and GOLD FEV1 bands 80 / 50 / 30 % (`src.gold`); bronchodilator response ≥ 12 % and
  ≥ 200 mL (`src.gina`; the text notes newer standards use change relative to predicted — no source id yet).
- Quality: back-extrapolated volume 5 % of FVC or 0.100 L; plateau < 0.025 L in the last second; 15 s maximum; at least
  three acceptable blows (`src.spirometry-2019`).
- **Predicted values are an invented illustrative table, not a reference equation, and carry no race adjustment.** Lower
  limits are simplified. Preset values are invented teaching numbers. "Possible mixed" and "restriction not confirmed
  without total lung capacity" are deliberate.

### D4. Oxygen delivery trainer — numbers for review (`lib/oxygen.ts`, `tools/OxygenDelivery.tsx`)

All cited to `src.bts-oxygen-2017`: cannula 1–6 L/min ≈ 24–44 % (US teaching; BTS quotes up to about 50 %); simple mask
5–10 L/min ≈ 40–60 %, never below about 5; Venturi valves 24 / 28 / 31 / 35 / 40 / 60 %; non-rebreather 10–15 L/min ≈
60–90 %; high-flow nasal about 20–60 L/min; bag-valve-mask 15 L/min. Targets 94–98 % and 88–92 % (labelled UK guideline).
**"Saturation below 85 % → reservoir mask" is quoted as BTS and needs checking.** Critical illness gives a reservoir mask
first even with hypercapnia risk, then titrates down. Device facts have not been reconciled line by line with the `dev.*`
pages written in parallel.

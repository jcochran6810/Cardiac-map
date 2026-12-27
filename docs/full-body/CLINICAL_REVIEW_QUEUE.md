# Clinical review queue

Everything written for the full-body expansion is **draft**: produced by AI authors from the sources in
`CLINICAL_SOURCE_REGISTER.md`, checked by software for structure and links, and **not yet reviewed by a qualified
clinician**. Software and AI cannot sign a clinical review. A named, qualified reviewer moves an item forward by
recording the review here (name, credential, date, scope) and changing the item's `review` / `reviewStatus` field; the
tests refuse `clinical-review` or `approved` without that.

**Plainly: every page, flowchart, course, case, question, tool and model listed below was written by AI and checked
only by AI.** The AI checks in `docs/full-body/review/AI_CHECK_*.md` compared the content with the checker's own
knowledge; they opened no source documents and are not clinical reviews. Nobody has signed anything. Every item is
still `draft`.

Reviewers needed (owner action, see `fix_list.md`): cardiology / emergency medicine (flowcharts), pulmonology /
respiratory therapy (respiratory module), neurology, nephrology, gastroenterology / hepatology, orthopaedics and
musculoskeletal medicine, dermatology / burns and wound care, endocrinology, infectious diseases / immunology,
obstetrics and gynecology / neonatology, hematology and laboratory medicine / clinical pathology (hematology module and
lab catalog), anatomy (atlas).

## How to review

1. Open the item in the app (preview) and its source file (path below).
2. Check every statement against the cited sources; pay special attention to the points listed under it here —
   the authors or the AI checks flagged them as uncertain, and the authors worded them conservatively.
3. Start with each system's **Priority** list: thresholds, doses, time-critical actions and answer keys a learner could
   act on, plus everything an AI check flagged. "Other points" are shorter, lower-risk notes.
4. Record: reviewer, credential, date, verdict (approve / change / retire), and changes made.

Each point names where it came from: "hand-off" means the authors' own notes on what they were unsure of (the
letter is the module part: A anatomy and physiology, B findings and drugs, C procedures and devices, D conditions, E
courses, F cases, G questions); "AI check" means the module's report in `docs/full-body/review/`; "review notes" means
the lead's notes from building the tools; "authors' C2" and similar point to the respiratory authors' notes kept below.

## Reviews recorded

None yet.

## At a glance (2026-12-06)

| System | Pages | Flowcharts | Courses / lessons | Cases | Questions | AI check (`review/`) | Priority items |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cardiovascular (flowcharts only) | — | 43 | — | — | — | `AI_CHECK_labs_and_flowcharts.md` | 4 |
| Respiratory | 101 | 27 | 6 / 41 | 10 | 110 | `AI_CHECK_respiratory_articles.md`, `AI_CHECK_respiratory_learning.md` | 8 |
| Nervous | 97 | 28 | 6 / 37 | 10 | 70 | `AI_CHECK_nervous.md` | 10 |
| Renal | 95 | 28 | 6 / 37 | 10 | 70 | `AI_CHECK_renal.md` | 10 |
| Digestive | 96 | 28 | 6 / 37 | 10 | 70 | `AI_CHECK_digestive.md` | 13 |
| Muscular | 92 | 28 | 6 / 36 | 10 | 79 | `AI_CHECK_muscular.md` | 9 |
| Skeletal | 93 | 28 | 6 / 38 | 10 | 70 | `AI_CHECK_skeletal.md` | 9 |
| Integumentary | 96 | 28 | 6 / 36 | 10 | 70 | `AI_CHECK_integumentary.md` | 10 |
| Endocrine | 96 | 28 | 6 / 37 | 10 | 70 | `AI_CHECK_endocrine.md` | 10 |
| Lymphatic-immune | 95 | 28 | 6 / 36 | 10 | 70 | `AI_CHECK_lymphatic-immune.md` | 10 |
| Reproductive | 98 | 28 | 6 / 37 | 10 | 70 | `AI_CHECK_reproductive.md` | 10 |
| Hematology-labs, plus the lab catalog (93 tests, 10 panels) | 95 | 28 | 6 / 38 | 10 | 70 | `AI_CHECK_hematology-labs.md`; catalog in `AI_CHECK_labs_and_flowcharts.md` | 10 + 3 |
| Tools and models (30 whole-body tools) | — | — | — | — | — | none | 8 |
| Anatomy models (body atlas) | — | — | — | — | — | `AI_CHECK_anatomy_models.md` (automated tests) | — |

Total: 124 priority items. Pages are the articles in each module's `plan.ts` (anatomy, physiology, findings,
conditions, procedures, drugs, devices); questions are the question bank only (course check questions are extra).

## Queue

### Cardiovascular (multisystem flowcharts for CardioSim conditions)

**In it:** 43 multisystem flowcharts in `heart-simulator/src/data/impact/cardiac-{a,b,c}.ts` (rhythm and conduction;
ventricular rhythms, infarction and cardiomyopathy; failure, valves, pericardium, congenital and other). Only the
flowcharts are queued here; CardioSim's own library, cases and courses are outside this queue. AI check:
`review/AI_CHECK_labs_and_flowcharts.md` (all 70 flowcharts, cardiac and respiratory) — 8 edges fixed: the atrial
fibrillation stasis label; inferior STEMI AV-node and vagal edges made conditional; the Wellens reopening edge made an
association; aortic stenosis failure, mitral stenosis embolic stroke, ASD right-heart failure and hyperkalemia
sine-wave edges made conditional. No source was opened.

**Priority**

1. Confirm the 8 edges the AI check changed (listed above), since they now carry new qualifiers ("not every patient",
   "if potassium keeps rising untreated", "after decades with a significant unrepaired shunt") (AI check).
2. Set one editorial rule for edges into symptoms and complications that only some patients get, then apply it:
   `aortic-stenosis` `fixed-output → exertional-syncope` and `concentric-lvh → supply-demand-angina`,
   `mitral-stenosis` `la-dilation-af → atrial-clot`, `pfo` `paradoxical-embolism → embolic-stroke`,
   `third-degree-av-block` `low-output → syncope-confusion` are unqualified `causes`; across all 70 graphs the "not in
   every patient" caveat often sits on the node only (AI check, class note).
3. `atrial-flutter`: the 1:1 conduction node gives a ventricular rate of 250–300 without the caveat that 1:1 conduction
   typically occurs near 200/min when class IC drugs slow the circuit (AI check).
4. `mitral-stenosis` `narrow-mitral → fast-rate`: arrow direction reads as lesion → aggravating factor; confirm the
   intended direction (AI check).

**Other points (authors' notes; conventions to confirm: upstream causes are extra entry nodes; treatments attach to
the mechanism they act on with an `associated` edge, "is relieved by"; no probabilities or doses anywhere)**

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

### Respiratory (`heart-simulator/src/systems/respiratory/`)

**In it:** 101 pages (13 anatomy, 14 physiology, 27 conditions in `content/conditions-{a,b}.ts`, 47 findings,
procedures, devices and drugs); 27 flowcharts in `heart-simulator/src/data/impact/respiratory-{a,b}.ts`; 6 courses,
41 lessons; 10 cases; 110 questions; tools: lung sounds, ventilator lab, spirometry lab, oxygen delivery trainer (D1–D4
below; models M1–M5 in `SIMULATION_MODEL_REGISTER.md`, including the blood-gas model `lib/abg.ts`). AI checks:
`review/AI_CHECK_respiratory_articles.md` (all 101 pages; 2 fixed — the `phys.control-of-breathing` breath-holding
sentence and the `find.metabolic-alkalosis` → `cond.hypercapnic-respiratory-failure` relation; 5 flags; the BTS oxygen
and pleural guidelines could not be opened) and `review/AI_CHECK_respiratory_learning.md` (courses, cases, questions;
0 fixed, 9 flags); the flowcharts are in `review/AI_CHECK_labs_and_flowcharts.md`.

**Priority**

1. **The adult IM epinephrine dose** for anaphylaxis (0.01 mg/kg of 1 mg/mL, maximum 0.5 mg; auto-injector 0.3 mg;
   repeat every 5–15 min) on `cond.anaphylaxis` and copied into courses: confirm word for word against the cited WAO
   2020 guidance and local protocol (AI check, articles). Other modules word it differently (see Lymphatic-immune,
   priority item on epinephrine).
2. `respiratory.case.anaphylaxis` / `at-the-table`: "a second antihistamine and a corticosteroid, reassess in ten
   minutes" in a hypotensive patient with airway swelling is graded `poor`, not `harmful` (withholds epinephrine); the
   albuterol-only option likewise (AI check, learning — medium).
3. `respiratory.case.pulmonary-embolism` / `risk`: full-dose systemic alteplase in a normotensive patient with right
   ventricular strain graded `poor`; some would grade it `harmful` (AI check, learning — medium; authors' C6).
4. One rule for "wait" options: a delay is `harmful` in some stages (procalcitonin before antibiotics, radiograph before
   decompression, cyanide level before antidote) and `poor` in others (hold anticoagulation until the scan, nasal
   cannula only if saturation falls after a fire, antihistamine and wait) (AI check, learning).
5. Oxygen targets: `cond.asthma` gives 93–95 % while `drug.oxygen`, `cond.pneumonia` and
   `cond.hypoxemic-respiratory-failure` give 94–98 % (question `asthma-oxygen-target`); the BTS figures (94–98 %,
   88–92 %) are a UK guideline, and the oxygen trainer's "saturation below 85 % → reservoir mask" is quoted as BTS and
   needs checking (AI check, articles; authors' C, C3, D4).
6. `proc.chest-tube`: a drain for any pneumothorax "on a ventilator, or after trauma" is over-broad; small or occult
   traumatic pneumothoraces are often observed (AI check, articles).
7. Hemothorax surgical thresholds (about 1,500 mL initially, about 200 mL/h; `hemothorax-drain-output-surgery`) and
   other trauma statements: ATLS 10th edition is now in the register (`src.atls-10`) — check them against it (authors'
   C, C3).
8. Ventilator lab and pages: tidal volume 6–8 mL/kg predicted body weight, plateau ≤ 30 cmH2O, driving pressure
   < about 15, the predicted-body-weight formulas and the DOPE first response (authors' D2); the spirometry lab's
   predicted values are an invented table with no reference equation (authors' D3).

**Other points (AI checks)**

- `find.metabolic-alkalosis` → `cond.cystic-fibrosis` typed `suggests`; `associated-with` may fit better (articles).
- `proc.bronchoscopy`: wording on PEEP falling with a scope in the tube; the therapist note "expect loss of PEEP"
  (articles).
- `cond.atelectasis` has `group: 'Sleep and ventilation'` — grouping slip (articles).
- `respiratory.case.asthma-deterioration` (`silent-chest`) and `respiratory.case.copd-exacerbation` (`blood-gas`,
  `reassessment`): oximeter readings 4–5 points higher than the paired PaO2 and pH predict (learning).
- `respiratory.case.asthma-deterioration` / `first-treatment`: ER nurse missing from the oral corticosteroid scope;
  `respiratory.case.pneumonia-sepsis` / `antibiotics`: paramedic in scope for the "skip cultures" option but not the
  best option (learning).
- `respiratory.case.pulmonary-embolism` / `reperfusion`: "anticoagulant infusion paused" — perhaps "paused or continued
  per local protocol" (learning).
- `respiratory.case.ards-ventilator` / `prone`: proning at about 13 hours with a bubbling, secured chest drain (learning;
  authors' C6).
- The epiglottitis check question in `courses-c.ts` cites `src.aha-ecc-2025`, which supports it only loosely (learning).
- Flowcharts: `cond.copd` `airway-inflammation → emphysema` typed `causes` (emphysema is one phenotype); `hypercapnia →
  renal-compensation` typed `causes` where the same link elsewhere is `compensates`; arrow direction in `cond.asthma`
  `narrowing → beta-agonist-labs` and `cond.tension-pneumothorax` `decompression -compensates-> pressure` (flowchart
  check).

**Authors' notes** (written before the AI checks; kept as the detailed list of conservatively worded statements. Some
sources they call missing have since been added to the register — ATLS 10th edition, for example; the rest are in
`CLINICAL_SOURCE_REGISTER.md` → "Sources wanted".)

#### C. Respiratory module articles (`heart-simulator/src/systems/respiratory/content/*.ts`)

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
- Hemothorax surgical thresholds (about 1,500 mL initially, roughly 200 mL/h) labelled "commonly taught" (written when ATLS was
  not in the register; `src.atls-10` is now there — check against it). Flail chest: ≥ 3 adjacent ribs in ≥ 2 places.
- Atelectasis: incentive spirometry "limited evidence"; postoperative fever link "not well supported".

#### C2. Respiratory findings, procedures, devices and drugs (47 pages, draft)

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

Sources the author wanted: now in `CLINICAL_SOURCE_REGISTER.md` → "Sources wanted (not in the register)".

Curriculum backlog from this hand-off (no page yet, left unlinked): diabetic ketoacidosis, sepsis and septic shock, lactic
acidosis, methemoglobinemia, angioedema, croup, choking, empyema, obesity hypoventilation, neuromuscular respiratory failure,
diffuse alveolar hemorrhage, vocal cord dysfunction, sarcoidosis, COVID-19, anemia, renal tubular acidosis, ventilator-
associated pneumonia; alveolar gas equation / A–a gradient, PaO2/FiO2 ratio, Light's criteria, DOPE, ROX index, predicted
body weight; tracheostomy, cricothyrotomy, finger thoracostomy, video laryngoscopy, bougie, humidification, long-term oxygen,
airway clearance; full lung function tests, sputum culture; individual LABA / LAMA / inhaled-steroid drugs, antibiotic classes.

#### C3. Respiratory question bank (110 items, draft)

Files: `heart-simulator/src/systems/respiratory/learning/questions-{a,b}.ts`. Items whose key or explanation a reviewer
must confirm (ids are `respiratory.q.<slug>`):

- `asthma-oxygen-target` — 93–95 % (GINA) vs 94–98 % (BTS oxygen guideline): reconcile on the page.
- `asthma-ventilated-sudden-hypotension` — key (brief disconnection for trapped air, then look for tension pneumothorax)
  rests on a "pearl", not a cited guideline line.
- `hemothorax-drain-output-surgery` — the 1,500 mL figure is trauma teaching (ATLS is now in the register as
  `src.atls-10` — check against it).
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


#### C4. Respiratory courses (draft) — `learning/courses-{a,c}.ts`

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

#### C5. Respiratory cases A (5 cases, 28 stages, draft) — `learning/cases-a.ts`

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

Sources wanted: see `CLINICAL_SOURCE_REGISTER.md` → "Sources wanted". Backlog (no page yet): choking, angioedema, croup, cricothyrotomy, tracheostomy, finger thoracostomy,
chest seal, auto-PEEP, ventilator-induced lung injury, permissive hypercapnia, predicted body weight, asynchrony, DOPE,
bilevel vs CPAP, hyperbaric oxygen, cyanide, tryptase, ROX, obstructive and hemorrhagic shock, flash pulmonary edema,
obesity hypoventilation, neuromuscular weakness, cough and mucociliary clearance, laryngospasm, vocal cord paralysis,
surfactant / neonatal RDS, dissociation curve (own page), anemia, preoxygenation, rib fractures, altitude, emphysema,
DLCO, subcutaneous emphysema, eFAST, chest-drain care, asterixis, hypertensive emergency, orthopnea, goals of care, IV fluids.

#### C6. Respiratory courses B and cases B (draft) — `learning/courses-b.ts`, `learning/cases-b.ts`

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

Sources wanted: see `CLINICAL_SOURCE_REGISTER.md` → "Sources wanted". Backlog: A–a gradient, Wells / PERC, CT pulmonary angiography, bedside echo, DVT, sepsis, CURB-65,
empyema / Light's criteria, cyanide, hyperbaric oxygen, opioid use disorder, methemoglobinemia, DKA, delta ratio,
percussion, pleural rub, flow–volume loop, salicylate poisoning, post-hypercapnic alkalosis.

#### D1. Lung sounds (synthesized) — acoustic parameters for review

`src/systems/respiratory/lib/lungSounds.ts` (`ACOUSTICS`). Nobody has listened to the output yet. Synthesized, not
recorded. Vesicular noise 150–500 Hz (shifted up from the textbook 100–400 Hz for small speakers); bronchial 300–1600 Hz
with a gap; wheeze 440→400 Hz expiratory (polyphonic 340 / 480 / 650 Hz); rhonchi 150→135 Hz sawtooth with flutter; fine
crackles ~650 Hz, 5 ms, late inspiratory; coarse ~350 Hz, 15 ms, early inspiratory and expiratory; stridor 620→580 Hz
inspiratory; pleural rub creaks 150–650 Hz in both phases. Ten scenarios; pneumonia's bronchial breathing is at the
posterior right base only; edema and interstitial disease differ only in how far up the crackles reach.

#### D2. Ventilator lab — numbers and statements for review (`lib/ventilator.ts`, `tools/VentilatorLab.tsx`)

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

#### D3. Spirometry lab — numbers for review (`lib/spirometry.ts`, `tools/SpirometryLab.tsx`)

- Fixed ratio 0.70 post-bronchodilator and GOLD FEV1 bands 80 / 50 / 30 % (`src.gold`); bronchodilator response ≥ 12 % and
  ≥ 200 mL (`src.gina`; the text notes newer standards use change relative to predicted — no source id yet).
- Quality: back-extrapolated volume 5 % of FVC or 0.100 L; plateau < 0.025 L in the last second; 15 s maximum; at least
  three acceptable blows (`src.spirometry-2019`).
- **Predicted values are an invented illustrative table, not a reference equation, and carry no race adjustment.** Lower
  limits are simplified. Preset values are invented teaching numbers. "Possible mixed" and "restriction not confirmed
  without total lung capacity" are deliberate.

#### D4. Oxygen delivery trainer — numbers for review (`lib/oxygen.ts`, `tools/OxygenDelivery.tsx`)

All cited to `src.bts-oxygen-2017`: cannula 1–6 L/min ≈ 24–44 % (US teaching; BTS quotes up to about 50 %); simple mask
5–10 L/min ≈ 40–60 %, never below about 5; Venturi valves 24 / 28 / 31 / 35 / 40 / 60 %; non-rebreather 10–15 L/min ≈
60–90 %; high-flow nasal about 20–60 L/min; bag-valve-mask 15 L/min. Targets 94–98 % and 88–92 % (labelled UK guideline).
**"Saturation below 85 % → reservoir mask" is quoted as BTS and needs checking.** Critical illness gives a reservoir mask
first even with hypercapnia risk, then titrates down. Device facts have not been reconciled line by line with the `dev.*`
pages written in parallel.

### Nervous (`heart-simulator/src/systems/nervous/`)

**In it:** 97 pages (14 anatomy, 14 physiology, 15 findings, 28 conditions, 16 procedures, 8 drugs, 2 devices); 28
flowcharts; 6 courses, 37 lessons (111 check questions); 10 cases; 70 questions; 3 tools (dermatome and reflex lab,
GCS and pupil trainer, stroke localization lab — see "Tools and models"). AI check: `review/AI_CHECK_nervous.md` — no
fixes, 15 questions for a clinician; anatomy, physiology, findings, lesson bodies, relations and flowchart edges were
not read in full; no source was opened.

**Priority**

1. Acute ischemic stroke figures cited to `src.ais-aha-2026` but written from long-standing practice, guideline not
   opened: oxygen only below 94 %, BP below about 185/110 before thrombolysis, the 4.5-hour window, thrombectomy
   "within about 6 hours, selected patients up to 24 hours" (`cond.ischemic-stroke`, `proc.stroke-thrombolysis`,
   `proc.mechanical-thrombectomy`, `nervous.case.stroke-fast-positive`, courses). Confirm each against the 2026
   document, and the thrombolysis contraindication list (recent DOAC, stroke within recent months, relative factors)
   (AI check 1–2; review notes).
2. Raised ICP / TBI thresholds: ICP 5–15 normal, treat above ~20–22 (22 per BTF 2017); CPP 60–70 and "avoid > 70"
   attributed to `src.tbi-btf-2017`; systolic floor 110 mmHg for a 26-year-old (`nervous.case.severe-tbi-herniation`,
   which also gives crystalloid with a femoral fracture — is the fluid balance safe for prehospital roles?); brief
   hyperventilation as a herniation bridge (case and questions); mannitol vs hypertonic saline (BTF 2017 does not
   favour an agent) (AI check 8; review notes).
3. `nervous.case.status-epilepticus`: IM midazolam then a second IV benzodiazepine dose at 5 min graded **best** —
   repeat-dose rules differ by drug, route and agency; second-line drugs named without doses; "status at 5 minutes"
   in questions (AI check 5; review notes).
4. `nervous.case.hypoglycemia-stroke-mimic`: IV dextrose "can provoke" rebound insulin in sulfonylurea hypoglycemia;
   "some physicians add octreotide"; oral glucose rated best over IV dextrose (AI check 6). No hypoglycemia guideline
   among the nervous sources (review notes).
5. `nervous.case.thunderclap-headache`: LP **best**, CT angiography **acceptable** after a normal CT at ~10 h; "strict
   bed rest" after confirmation; delayed ischemia window days 4–14 (AI check 7; review notes). Same point in the
   question bank ("classically LP; some centers CT angiography").
6. `nervous.case.spinal-injury-neurogenic-shock`: high-dose methylprednisolone **poor**; norepinephrine named; no BP
   target given ("varies between centers"); steroids in TBI and cord injury elsewhere in cases (AI check 10; review
   notes).
7. `cond.autonomic-dysreflexia`: nitrates as "one option" with the erectile-dysfunction-drug caution; rectal check with
   anesthetic gel; no register source for dysreflexia (AI check 11; review notes).
8. Bacterial meningitis: dexamethasone with the first antibiotic dose; CT-before-LP criteria (ESCMID) (review notes,
   nervous cases-b, courses-b).
9. Drug label statements with no label source (`content/drugs.ts`, findings): antipsychotic mortality warning in
   dementia, **nimodipine never IV and the three-week course**, gabapentinoid respiratory warning, HLA-B*15:02,
   triptan contraindications (triptan questions cite Kandel only) (review notes).
10. GCS: "GCS ≤ 8" as an airway marker, "escalate a 2-point fall"; GCS questions cite `src.gcs-1974` but the 15-point
    scale (M2/M3 split) postdates it (review notes).

**Other points**

- `cond.meningitis`: "fewer than half have all classic features, nearly all have at least two" — confirm the statistic
  and wording against ESCMID (AI check 3).
- `cond.seizure`, `nervous.case.first-seizure-clinic`: epilepsy definition cites the 2017 seizure-type paper; the
  definition is from the ILAE 2014 report (not in register) (AI check 4). No medication after a single seizure graded
  best (review notes).
- Nasal airway "generally avoided" with possible skull-base fracture vs a soft nasal airway in a convulsing patient
  (`severe-tbi-herniation` / `status-epilepticus`) (AI check 9).
- Spinal levels: neurogenic shock "at or above about T6", cardiac sympathetic fibers "T1 to T4" (AI check 12).
- `anat.dermatomes-and-myotomes`: T1, L4, S1 landmarks; triceps C7 vs C7–C8 and ankle S1 vs S1–S2 on the physiology
  page — make them identical (AI check 13; also the dermatome tool).
- `cond.concussion` "recovery in two to four weeks"; `cond.subdural-hematoma` "acute within about 3 days" (AI check 14).
- `cond.ischemic-stroke`: "early mobilisation" — add timing or caution (AI check 15). "About one in five ischemic
  strokes cardioembolic" unsourced; DAPT after TIA; ICH systolic ~140 (review notes).
- Anatomy and physiology (review notes): autoregulation MAP ~60–150 and flow thresholds ~20 / ~10 mL/100 g/min;
  transducer levelling; SA node intrinsic ~100/min; CSF ~150 mL and ~500 mL/day; sleep figures from general texts;
  brain ~15 % of cardiac output.
- Findings and drugs (review notes): HINTS, CAM/4AT, anisocoria < ~1 mm, triptan overuse 10 days/month; delirium has no
  specific source.
- Procedures (review notes): NIHSS 0–42; spinal motion restriction and cervical collar have no source; NEXUS and
  Canadian C-spine named unsourced; no shunt source.
- Conditions with textbook-only sources (review notes): encephalitis, Bell's palsy (steroids/antivirals), Parkinson,
  dementia (Lewy body antipsychotic sensitivity), ALS (oxygen caution; "one in ten inherited"), cauda equina (surgery
  timing), hydrocephalus, brain tumor (dexamethasone, no routine antiseizure prophylaxis), GBS ("about two thirds"
  post-infection); riluzole and anti-amyloid antibodies named.
- British spellings in `content/conditions-a.ts` (centre, behaviour, mobilisation) against the authoring guide (AI check,
  style only).

### Renal (`heart-simulator/src/systems/renal/`)

**In it:** 95 pages (14 anatomy, 13 physiology, 14 findings, 28 conditions, 17 procedures, 8 drugs, 1 device); 28
flowcharts; 6 courses, 37 lessons (111 check questions); 10 cases; 70 questions; 3 tools (fluid and sodium lab, nephron
transport lab, urinalysis trainer — see "Tools and models"). AI check: `review/AI_CHECK_renal.md` — 1 fix
(`renal.q.oliguria-working-definition` no longer equates 0.5 mL/kg/h with 400–500 mL/day); no source opened; anatomy
prose, most lesson prose and most flowchart notes not read.

**Priority**

1. **Sodium correction limits**: hyponatremia 10 mmol/L in the first 24 h then 8 per 24 h (`src.hyponatremia-2014`) on
   `drug.hypertonic-saline`, `cond.hyponatremia`, the hyponatremia case and the overcorrection question; "8 to 10,
   guidelines differ" elsewhere; courses-b gives no numbers; US practice and high-risk patients use lower limits.
   Early rise "about 5 mEq/L"; re-lowering with desmopressin. Hypernatremia "about 10–12 mmol/L per 24 h" (AI check;
   review notes).
2. Hyperkalemia case (`learning/cases-a.ts`): calcium for peaked T waves; glucose / potassium rechecks "per local
   protocol"; bicarbonate graded **poor** (AI check; review notes).
3. Rhabdomyolysis case (`learning/cases-b.ts`): IV calcium **correct** for hyperkalemia with ECG changes while serum
   calcium is low (later rebound hypercalcemia); bicarbonate and mannitol "uncertain" (AI check; review notes).
4. `cond.hepatorenal-syndrome` and `renal.q.hepatorenal-syndrome-recognition`: 2015 ICA criteria (two days of diuretic
   withdrawal and albumin) vs later shortened consensus — which to teach? HRS vasoconstrictors (AI check; review notes).
5. `cond.hemolytic-uremic-syndrome` (population includes children): early isotonic fluid; avoiding antibiotics and
   antimotility drugs in Shiga-toxin infection — no HUS source in the register; needs a pediatric check (AI check;
   review notes).
6. KDIGO AKI urine-output criterion (< 0.5 mL/kg/h for 6 h) and oliguria / anuria / polyuria thresholds (`find.oliguria`,
   courses, procedures) (review notes).
7. Septic shock in renal cases: MAP ~65 (no sepsis guideline cited although `src.ssc-2021` is in the register);
   peripheral norepinephrine start and antibiotics "within the first hour" attributed to guidelines generally (review
   notes).
8. Urinary retention (`cond.urinary-retention`, retention case): complete drainage, staged clamping **poor** / "not shown
   to help"; post-obstructive diuresis "replace part of the loss" (AI check; review notes).
9. Medication thresholds: ACE inhibitor continued unless creatinine rises > 30 % in ~4 weeks (KDIGO BP); metformin at
   eGFR 43 in a case; sick-day pausing of ACE inhibitors / SGLT2 inhibitors (limited evidence); nitrofurantoin kidney
   threshold unstated; nitrofurantoin / fosfomycin unsuitable for pyelonephritis (review notes).
10. Fluids in head injury (`content/drugs.ts`): albumin harm in TBI, starch restrictions, "lactated Ringer's generally
    avoided in severe head injury"; hypertonic saline cites BTF 2017 (review notes).

**Other points**

- `cond.kidney-stones`, renal colic case, stones lesson: urine ≥ 2.5 L/day attributed to AUA; alpha-blocker benefit
  "strongest for larger stones" (mixed evidence for distal stones); NSAID first in colic; stones ≤ ~5 mm usually pass;
  AAA mimic linked to aortic dissection (no AAA page) (AI check; review notes).
- `cond.contrast-associated-kidney-injury` and the contrast lesson: eGFR < 30 risk threshold, prophylaxis statements,
  time course (24–48 h rise, 3–5 day peak, 1–2 week recovery), acetylcysteine and metformin wording — confirm the
  ACR–NKF 2020 statement contains them (AI check; review notes).
- Flowcharts (`impact/a.ts`, `impact/b.ts`): `compensates` edges run in both directions (e.g. RTA, hyponatremia,
  hypernatremia) — choose one convention (AI check).
- KDIGO systolic target < 120 (courses-a); ESA partial correction; balanced vs saline "practice varies" (review notes).
- Physiology (review notes): autoregulation MAP 80–180; FENa 1 % / 2 %; post-void residual < ~50 mL; glucose correction
  factor 1.6–2.4; osmolal gap ~10; bladder volumes; insensible losses.
- Findings and drugs (review notes): chlorthalidone in advanced CKD and the thiazide skin-cancer association unsourced;
  fluoroquinolone warnings uncited.
- Procedures (review notes): bladder-scan thresholds, hematuria criteria for cystoscopy, dialysis timing in AKI, activity
  after biopsy, kidney length 10–12 cm stated loosely.
- Conditions (review notes): renal artery stenosis stenting-trial statement unsourced; AIN steroid benefit; nephrotic
  anticoagulation thresholds; RCC and bladder cancer cite textbooks only.
- Weak source fit in questions (review notes): uremic pericarditis as a dialysis indication, painless hematuria work-up,
  post-obstructive diuresis, PD peritonitis, anemia of CKD, HUS; nitrofurantoin as cystitis-only example. Transplant
  survival, PD peritonitis and morphine metabolites cite OpenStax only (courses-b). Intradialytic hypotension case
  stage has no dedicated source.

### Digestive (`heart-simulator/src/systems/digestive/`)

**In it:** 96 pages (14 anatomy, 14 physiology, 14 findings, 28 conditions, 18 procedures, 8 drugs); 28 flowcharts
(`impact/a.ts`, `impact/b.ts`); 6 courses, 37 lessons; 10 cases; 70 questions; 3 tools (see "Tools and models").
AI check: `review/AI_CHECK_digestive.md` — 1 fix (pancreatitis debrief no longer calls 4-day organ failure
"transient"); findings, anatomy, physiology and courses were only sampled; most course quiz keys were not checked.

**Priority**

1. **All 70 questions** (`learning/questions-{a,b}.ts`) were written while the content pages were still empty stubs, from
   plan titles and general knowledge. Every keyed answer must be checked against the pages in its `refs` (hand-off G).
2. `digestive.case.acute-pancreatitis`, stage `organ-failure`: "Give oxygen and wait … before telling anyone" is rated
   **acceptable** with SpO2 89 % and oliguria — should it be poor? The debrief also does not name the grade although
   4 days of organ failure is "severe" under revised Atlanta (AI check).
3. `impact/a.ts`, `cond.alcohol-related-liver-disease` node `ald-wernicke`: "thiamine is given before glucose" —
   current teaching is not to delay glucose in hypoglycemia (AI check; same wording in hand-off D1).
4. Transfusion thresholds: upper GI bleed "about 7 g/dL, higher for some with heart disease" (`learning/courses-b.ts`,
   `digestive.case.upper-gi-bleed-shock`) and variceal bleed "about 7–8 g/dL" (`digestive.case.variceal-bleed`); the
   text says they do not apply to exsanguinating hemorrhage (hand-offs E2, F1).
5. Nasogastric tube position check is inconsistent: `proc` page (procedures.ts) deliberately gives no pH cut-off ("local
   policy"), the course lesson says "commonly 5.5" (UK figure; US practice relies on radiograph). "The whoosh test must
   not be used" and the contraindication list have no register source; question `ng-tube-position-check` cites only
   OpenStax (hand-offs C, E2, G).
6. Acetylcysteine (`drug` page in drugs.ts): "classically within about eight hours", level at ≥ 4 h on "the nomogram
   used locally", use in non-acetaminophen liver failure "benefit less certain", anaphylactoid-reaction handling
   (pause, antihistamine, restart slower) (hand-off B).
7. Acute liver failure definition (INR ≥ 1.5 + encephalopathy, no cirrhosis, < 26 weeks) in question
   `acute-liver-failure-definition` and `courses-b.ts`; "plasma is not given just to correct the INR" (hand-offs D2, E2, G).
8. `digestive.case.cholangitis-sepsis`: "antibiotics within the hour" / "each hour without antibiotics worsens outcome"
   cites only Sepsis-3 (definitions); `src.ssc-2021` is in the register and is the right source for timing
   (hand-off F2). Vasopressor and ERCP-under-vasopressors options scoped to paramedic / ER doctor.
9. Case option ratings to confirm (hand-off F1): emergency laparotomy **harmful** in variceal bleeding; intubation
   before endoscopy with altered consciousness / active hematemesis; prokinetic antiemetic **harmful** in mechanical
   obstruction; pre-endoscopy IV PPI **acceptable**; best pre-operative option for perforation includes NG tube,
   catheter and IV PPI (perhaps "as the surgical team directs"); non-operative trial in obstruction "one to three days".
10. `digestive.case.hepatic-encephalopathy`: intubation "considered" at GCS 8 in grade 3–4; lactulose titrated to "two
    to three soft stools a day" (also question `lactulose-mechanism-and-target`) (hand-offs E2, F2, G).
11. Pancreatitis fluids "moderate, goal-directed, balanced crystalloid" with no rates (cases-b, courses-b) — confirm
    against ACG 2024 (hand-offs E2, F2).
12. `digestive.case.ibd-flare-clinic`: thromboprophylaxis despite rectal bleeding stated firmly; acute severe colitis
    criteria (Truelove–Witts) described without a source (hand-off F2).
13. Mesenteric ischemia lesson (`courses-b.ts`) and flowchart rest on general teaching only: lactate normal early,
    anticoagulation "usually started", "contrast concern should not delay CT angiography" (hand-offs D1, E2).

**Other points**

- `cond.colorectal-cancer` and `courses-a.ts`: screening "from age 45" has no register source — add USPSTF 2021 or
  reword (AI check; hand-off E1).
- Balloon tamponade time limit worded three ways ("up to about a day", "hours, not days", "no more than about 24
  hours") in `cond.variceal-bleeding`, the question bank and `proc.balloon-tamponade` — harmonise (AI check).
  Device descriptions and intubation-first are general knowledge; only Baveno VII cited (hand-off C).
- `digestive.q.watershed-splenic-flexure`: SMA "as far as the distal transverse colon" vs the usual "proximal
  two-thirds" (AI check).
- C. difficile: severe criteria (WBC ≥ 15 ×10⁹/L, creatinine > 1.5 mg/dL), "only unformed stool is tested" and hand
  washing come from the 2017 IDSA/SHEA guideline, but cite the 2021 focused update; fidaxomicin vs oral vancomycin
  listed without ranking in courses/cases; isolation "at least 48 h after diarrhea stops" (hand-offs D2, E1, F2).
- Pre-endoscopy PPI "guidelines differ"; high-dose PPI after endoscopic therapy; PPI long-term harms and the
  clopidogrel interaction as associations; PPI-interacting antivirals deliberately unnamed (hand-off B).
- Ranitidine withdrawal (2020) unsourced; octreotide "two to five days", "most used in the US", sulfonylurea-overdose
  use unsourced (hand-off B).
- Antiemetics and laxatives cite only OpenStax: QT prolongation, dystonia "most often in young adults",
  metoclopramide in obstruction, promethazine extravasation, phosphate-enema harms, docusate evidence (hand-offs B, G).
- ORS: WHO/UNICEF reduced-osmolarity and "as effective as IV fluid" unsourced (hand-off B).
- Findings: jaundice visible at "two to three times the upper limit"; diarrhea duration bands; constipation "fewer
  than three a week"; unilateral asterixis; ammonia "does not track severity" (hand-off B).
- Procedures (hand-off C): paracentesis site, no routine plasma / platelets, albumin after > ~5 L with no dose
  (AI check found these current); DRE in neutropenia and trauma; "withholding analgesia is not supported" (also
  F1, E1 — no register source); CT contrast kidney risk paraphrase of `src.contrast-acr-nkf-2020`; ERCP rectal NSAID
  prophylaxis; endoscopic hemostasis details; TIPS contraindications (and `hfref` as the heart-failure target);
  cholecystectomy timing (register has the TG18 diagnostic paper, not the management paper); enteral nutrition head
  of bed 30–45°; parenteral nutrition page (OpenStax + Tietz only — weakest-sourced page) and ostomy page (OpenStax
  only); post-polypectomy bleeding "up to about two weeks".
- `phys.portal-blood-flow`: liver flow ~1.5 L/min, 75/25 split, HVPG 1–5 normal and ≥ 10 clinically significant;
  `anat.mesenteric-circulation` vertebral levels; every physiology "Numbers to know" box (hand-offs A, D2).
- Course 1 (`courses-a.ts`) figures attributed to OpenStax without opening it: ~9 L/day into the gut, 100–200 mL in
  stool, migrating motor complex ~90 min; AST:ALT "about twice" (also question `alcohol-ast-greater-than-alt`, Tietz);
  lipase "smaller rises in kidney impairment" (hand-off E1).
- Hepatitis, alcohol-related hepatitis, celiac, IBD and MASLD statements cite only the general textbook (no specialty
  guideline in the register); "heart disease is a leading cause of death" in MASLD uncited (hand-offs D1, E1).
- LGIB: "upper endoscopy may come first" in unstable hematochezia vs ACG 2023's CT-angiography-first emphasis
  (question `hematochezia-with-shock-upper-source`, courses-a) (hand-offs E1, G).
- Flowchart wording (hand-offs D1, D2): appendicitis "gangrene in about a day or two"; HE mechanism nodes (renal
  ammoniagenesis, hyperventilation); HUS shown for adults; celiac and IBD associations (eye disease folded into skin);
  hepatorenal recovery "usually" after transplant may be too strong (E2).
- Courses-b nutrition and surgery: refeeding prevention, "gastrostomy track can close within hours", anastomotic
  leak "first week or two", stress-ulcer risk factors attributed to SSC 2021 (hand-off E2).
- Relation choices: `drug.acetylcysteine differential-of cond.anaphylaxis` (maybe `see-also`) (hand-off B).

### Muscular (`heart-simulator/src/systems/muscular/`)

**In it:** 92 pages (14 anatomy, 13 physiology, 13 findings, 28 conditions, 16 procedures, 7 drugs, 1 device); 28
flowcharts; 6 courses, 36 lessons; 10 cases; **79 questions** (9 more than planned — hand-off G kept them; the lead may
cut 9 from `questions-b.ts`); 3 tools (neuromuscular junction lab, muscle action explorer, rhabdo CK trends — see
"Tools and models"). Several parts were finished by a second author who did not write them (hand-offs B, C, E1, F1, F2,
G). AI check: `review/AI_CHECK_muscular.md` — 2 fixes (long-lie case temperature 35.2 → 34.8 °C to match the platform's
hypothermia definition; wrong `refs` on `muscular.q.early-movement-after-critical-illness`); findings, physiology,
anatomy, flowcharts, lesson prose and half the procedures were only sampled.

**Priority**

1. Vital-capacity threshold for intubation in myasthenic crisis: lesson "around 15–20 mL/kg" vs "about 20 mL/kg" on
   `proc.bedside-respiratory-muscle-testing` and `cond.myasthenic-crisis`; the 20/30/40 rule; MRC sum < 48 — make
   consistent and confirm (AI check; hand-offs C, F1). Case wording "many operators intubate with little or no
   blocker", succinylcholine resistance, pyridostigmine held on the ventilator (hand-off F1).
2. Neuromuscular blockade reversal attributed to `src.nmb-asa-2023`: sugammadex preferred for rocuronium / vecuronium
   at all depths, neostigmine only at minimal depth, train-of-four ratio ≥ 0.9 before extubation; sugammadex in severe
   renal impairment and the contraceptive interaction (hand-off B; AI check).
3. Hyperkalemia in rhabdomyolysis / long lie (`muscular.case.long-lie-older-adult`, rhabdo flowchart): IV calcium +
   insulin/glucose "per local protocol" with K 6.4 and peaked T waves; low calcium treated only if symptomatic or with
   ECG changes; prehospital IV fluid "per protocol" (hand-offs D1, F2).
4. Crush injury (`muscular.case.crush-injury-entrapment`, crush flowchart): fluids before release; pre-release
   tourniquet "some services, limited evidence" (deliberately not linked to `dev.tourniquet`); potassium-free saline
   "preferred by many protocols"; bicarbonate "in some protocols"; urine alkalinisation benefit not established
   (hand-offs D1, F1).
5. Compartment syndrome: delta pressure ≤ ~30 mmHg (or absolute ~30) (`proc.compartment-pressure-measurement`); limb
   kept at heart level, not elevated (`anat.fascia-and-compartments` note, case); "pulses usually present" (question);
   cast split to skin (hand-offs A, C, F1, G; AI check).
6. Organophosphate poisoning and `drug.pralidoxime`: oxime benefit "debated", "still widely recommended in the US",
   myasthenia label warning, carbamate statements, aging times; management credited only to textbooks (AI check;
   hand-offs B, D2, G).
7. Malignant hyperthermia and neuroleptic malignant syndrome: dantrolene dose left to guideline/label; dantrolene with
   verapamil/diltiazem; dantrolene and bromocriptine in NMS and "at least two weeks" before restarting an
   antipsychotic rest on case series; `muscular.case.malignant-hyperthermia` setting says intensive care but happens in
   the operating room (AI check; hand-offs B, D2).
8. `muscular.case.statin-myopathy-clinic`: restarting the same high statin dose graded **acceptable** (AI check).
9. Rhabdomyolysis "CK above 5× the upper limit" definition (AI check).

**Other points**

- Botulinum toxin recovery described two ways (sprouting vs recovery of the original terminal) across `cond.botulism`,
  `drug.botulism-antitoxin`, `drug.botulinum-toxin` and two questions — pick one (AI check). Antitoxin "does not
  reverse paralysis already present"; US heptavalent product and the infant product (hand-offs B, D1).
- `cond.tetanus` links the antitoxin to `drug.botulism-antitoxin` (no tetanus immunoglobulin page) — make sure the
  wording separates them (hand-off D2).
- Injury pages (strain, contusion, tendon rupture) cite textbooks only (AI check).
- Physiology figures (hand-off A): muscle ~40 % of body mass; sarcomere 2.0–2.2 µm; cleft ~50 nm; block weakness after
  ~70 % receptor occupancy (may drop the number); resting potential, calcium rise; motor-unit firing rates; power at
  one third of force/velocity; energy-system durations and ATP per glucose (vary from OpenStax); phosphate rather than
  lactate in fatigue.
- Reflex and muscle root levels (biceps C5–6, triceps C7, knee L3–4, ankle S1; deltoid, femoral, hamstrings, iliopsoas)
  differ by a segment between texts; 0–4+ reflex scale (hand-off A; also the muscle action explorer).
- Injection sites: deltoid "two to three finger-breadths below the acromion", dorsogluteal sciatic risk — no register
  source covers injection technique (hand-off A); EMT second auto-injector "per protocol" (hand-off C).
- Fluoroquinolone and corticosteroid tendon associations; Achilles / supraspinatus watershed concept (hand-offs A, D1).
- Procedures (hand-off C): ice-pack test ~2 min and ≥ ~2 mm; repetitive nerve stimulation decrement > ~10 %, LEMS
  increment; cooling 10–20 min; crutch palsy "most often radial"; `proc.muscle-biopsy` cites the MH guideline.
- Myasthenia drug lists (fluoroquinolones, aminoglycosides, macrolides, IV magnesium, beta-blockers); steroid start can
  worsen weakness; neonatal myasthenia "a minority"; LEMS "many patients" paraneoplastic (hand-offs D1, F1).
- Courses (hand-offs E1, E2): EULAR fibromyalgia "exercise is the only strong recommendation"; PMR over ~50, morning
  stiffness > 45 min, GCA same-day; ACP 2017 back pain; EWGSOP2 order and the "age over 65" option; statin risk
  factors; "some troponin T assays read raised in chronic muscle disease"; succinylcholine hyperkalemia after 3 weeks'
  immobility; refeeding and respiratory muscle failure; CK-MB in regenerating muscle.
- Long-lie case: "massage of pressure-damaged skin is advised against"; CT head on apixaban even if well (hand-off F2).
- Questions not covering any page: `anat.skeletal-muscle-structure`, `cond.metabolic-myopathy`,
  `proc.musculoskeletal-ultrasound`, `proc.soft-tissue-injury-first-aid` (hand-off G).

### Skeletal (`heart-simulator/src/systems/skeletal/`)

**In it:** 93 pages (14 anatomy, 12 physiology, 14 findings, 28 conditions, 16 procedures, 7 drugs, 2 devices); 28
flowcharts; 6 courses, 38 lessons; 10 cases; 70 questions; 3 tools (bone remodeling lab, fracture description trainer,
neurovascular exam trainer — see "Tools and models"). AI check: `review/AI_CHECK_skeletal.md` — 1 fix
(`cond.traumatic-amputation` role note said keep the part "dry"; now a damp cloth, like the rest of the module); lesson
prose, most procedures / findings / physiology / anatomy, and most flowcharts not read.

**Priority**

1. Case grades (AI check): `skeletal.case.gout-flare` "start allopurinol today on its own" **acceptable** while "rest,
   ice and acetaminophen" is **poor**; `skeletal.case.shoulder-dislocation` "no imaging at all" **harmful** (practice
   varies — poor?); `skeletal.case.femoral-shaft-fracture` "increase the traction … usually restores pulses"
   **acceptable** after the foot turned pale; `skeletal.case.fat-embolism-ward` enoxaparin not started before delayed
   fixation at 40 h.
2. Hemorrhage control (hand-offs C, D1, E2, F1, G): tourniquet with no time limit, "not loosened", placement "2–3 inches
   above the wound" vs "high and tight"; pelvic binder over the greater trochanters, "do not spring the pelvis",
   lateral-compression caution (WSES 2017); permissive hypotension "not in head injury, targets vary"; tranexamic acid
   "early, per protocol" with no dose or window; `<C>ABC` vs ATLS xABCDE wording.
3. Blood loss figures in `cond.fracture` and femoral shaft pages: tibia/humerus ~750 mL, femur ~1,000–1,500 mL — check
   against `src.atls-10` (AI check; hand-offs D1, E2).
4. Intraosseous access in arrest (`proc` IO page): "guidelines differ on IV or IO first" — align with the 2025 AHA
   wording and cite the section; removal "within about 24 hours" (hand-off C).
5. Open fractures: antibiotics "as soon as practical/possible", agent by wound grade and local protocol (EAST); one
   gentle realignment of a pulseless deformed limb by advanced roles — confirm scope (hand-offs E2, F1).
6. Spinal injury: high-dose methylprednisolone graded **poor**; spinal motion restriction "selective criteria, local
   protocol" (no NEXUS / Canadian C-spine source); neurogenic shock "above about T6"; long backboards "increasingly
   avoided"; ankylosing spondylitis — immobilise in the pre-injury posture, CT the whole spine (hand-offs D1, D2, E1,
   E2, F2).
7. Septic arthritis: aspirate before antibiotics unless septic or aspiration delayed; "no synovial white-cell cut-off
   excludes infection" (no numbers); empirical MRSA cover left local (hand-offs D2, E2, F2).
8. Hip fracture surgery "within a day or two" / "ideally 24–48 h" (AAOS 2022) — confirm timing statement; no routine
   DOAC reversal; NSAIDs avoided with AKI and anticoagulant (hand-offs C, E1, E2, F1).
9. Knee dislocation: vascular assessment (ABI / imaging) "even with a palpable pulse" (hand-offs A, D1, E2, G).

**Other points**

- `cond.pathological-fracture`, `cond.stress-fracture`, `cond.osteoporosis`: overlapping aliases ("insufficiency
  fracture", "fragility fracture") — decide which page owns each term (AI check).
- Gout (ACR 2020, hand-offs B, D2, F2, G): urate target < 6 mg/dL; start during a flare; continue allopurinol during
  flares; ≥ 2 flares/year indication; prophylaxis "first months"; febuxostat switch in cardiovascular disease;
  HLA-B*58:01 testing groups (unnamed on the page); ~two thirds of urate excreted by the kidney; colchicine kidney
  dosing without numbers; urate conversions 6.4 mg/dL = 381 µmol/L, 8.9 = 529.
- Osteoporosis: T-score ≤ −2.5 and fragility fracture "after about 50" (BHOF); denosumab rebound fractures;
  bisphosphonate eGFR cut-off and drug holidays; "at least 30 minutes upright"; ONJ and atypical femoral fracture
  "rare" (hand-offs A, B, D2, E2, G).
- Drugs (hand-off B): NSAIDs avoided from ~20 weeks of pregnancy (FDA label); acetaminophen max dose not given and INR
  rise on warfarin; methoxyflurane contraindications from memory of the label and its US status; calcium supplement
  cardiovascular debate; JAK inhibitor safety signal; methotrexate daily-dosing deaths unsourced; NSAIDs and fracture
  healing "debated".
- Physiology (hand-off A): ~10 % of skeleton renewed yearly; two-thirds mineral; ~85 % of phosphate in bone; peak bone
  mass; healing 6–12 weeks; hyaluronic acid "guideline support limited" (ACR 2019 conditionally against); cartilage
  water; gait 60/40; Denis three columns unattributed; shoulder pain linked to `inferior-stemi`.
- Procedures (hand-off C): traction splint evidence and contraindications; "two or three attempts" at closed
  reduction; casting and pin-site care vague; hip precautions by approach; elevation / pressure points "not relied
  on" (no first-aid source).
- Conditions (hand-offs D1, D2): Weber classification and "dreaded black line"; VTE prophylaxis in casts; rib
  fracture scoring and fixation; pathological fracture biopsy rule; Salter–Harris descriptions and "one gentle
  reduction"; sedation drugs named without doses; vertebral osteomyelitis — hold antibiotics in a stable patient until
  a microbiological diagnosis (IDSA 2015); fat embolism criteria named not listed, no specific therapy; amputated-part
  care; disc herniation — gabapentinoids/opioids little benefit, straight-leg raise 30–70°, MRI at ~6 weeks; OA
  stiffness < 30 min, acetaminophen small benefit; RA seronegative "substantial minority", atlantoaxial caution;
  osteomalacia labs and infant vitamin D; Segond fracture and ACL; core decompression.
- Courses (hand-off E1): Ottawa ankle and knee rules paraphrased (also questions, from Stiell 1993/1996); RA
  glucocorticoid bridging "may" vs ACR 2021 conditional recommendation against; scaphoid re-imaging "local pathway";
  cauda equina same-day MRI.
- Questions (hand-off G): spiral fracture in a non-ambulatory child and non-accidental injury (in passing); TB and
  hepatitis B screening before TNF inhibitors; pelvic bleeding "mostly venous".

### Integumentary (`heart-simulator/src/systems/integumentary/`)

**In it:** 96 pages (13 anatomy, 13 physiology, 15 findings, 28 conditions, 17 procedures, 9 drugs, 1 device); 28
flowcharts; 6 courses, 36 lessons (108 check questions); 10 cases; 70 questions; 3 tools (burn surface area trainer,
wound staging trainer, skin lesion describer — see "Tools and models"). Burns, hypothermia, frostbite and heat illness
live here. AI check: `review/AI_CHECK_integumentary.md` — 2 fixes (`cond.shingles` isolation wording to the CDC 2007
categories; trunk warming in `integumentary.case.hypothermia-found-outdoors` opened to all roles); lesson prose, most
procedures and findings, and most flowchart edges not read.

**Priority**

1. **Burn fluid resuscitation** (`proc.burn-fluid-resuscitation`): Parkland 4 mL/kg/%TBSA over 24 h, half in the first 8
   h; "many centers now start lower, around 2–4 mL/kg/%" (not attributed to ABA 2023 — check what it recommends); urine
   output ~0.5 mL/kg/h; formal resuscitation from "roughly 20 % TBSA in adults" (hand-offs A, C, D1). Fluid creep
   complications (hand-off E2).
2. Burn first aid: cool running water "about 20 minutes", "still worthwhile within the first few hours" — attributed to
   ISBI 2016 in a question; check the guideline gives this duration (hand-offs A, D1, E2, F1, G).
3. Burn-centre referral criteria (ABA referral criteria, not in the register) listed as "commonly used criteria" in
   `integumentary.case.house-fire-burns` and `cond.thermal-burns` (criteria were revised) (hand-offs D1, F1).
4. Hypothermia: staging 32–35 / 28–32 / < 28 °C; pulse check "up to a minute" (ERC/WMS wording; AHA differs);
   defibrillation and drugs below ~30 °C deferred to protocol; withholding defibrillation graded only **acceptable**;
   ECLS "considered early"; potassium in decision tools (HOPE, unnamed); "rough movement linked to VF" (AI check;
   hand-offs C, D1, F2, G).
5. Heat stroke: core temperature "above about 40 °C" with CNS dysfunction; cooling stop "around 38.5–39 °C / commonly
   about 39 °C, protocols differ" vs "target in local protocol" in courses; cold-water immersion before transport;
   NSAIDs **harmful** with AKI, furosemide **harmful** in rhabdomyolysis-AKI (hand-offs A, D1, E2, F2, G).
6. `integumentary.case.necrotizing-infection`, stage `shock-before-theatre`: "30 mL/kg of crystalloid" contradicts the
   file's own no-volumes rule — keep or reword (AI check). Toxin-suppressing agent unnamed; second look "within about
   24 h"; vasopressor peripherally while central access is placed; LRINEC cannot rule out (hand-offs D1, F1).
7. Chemical burns: irrigation "20–60 minutes or more; longer for alkalis / an hour or more"; hydrofluoric acid calcium
   treatment without doses; topical anesthetic eye drops scoped to paramedic / ER doctor (hand-offs D1, F1).
8. Frostbite: rewarm in water ~37–39 °C (~30 min); thrombolysis / iloprost "may be considered … within about 24 hours";
   NSAIDs "per local protocol"; avoid thawing if refreezing is likely (hand-offs D1, E2, G).
9. SJS/TEN: BSA < 10 % / 10–30 % / > 30 % (given in some files, deliberately omitted in others); "stop the medicine only
   on medical advice" (role note) vs "stop the suspected drug immediately" (management) on
   `cond.stevens-johnson-syndrome`; no routine prophylactic antibiotics; immunomodulators "evidence uncertain"
   (AI check; hand-offs D2, E2, F2).
10. Tetanus booster rule (≥ 10 years clean minor wound, ≥ 5 years other wounds, immune globulin only for incomplete /
    unknown series) stated from CDC/ACIP general knowledge with no register source (hand-off F2).

**Other points**

- `drug.antibiotics-skin-soft-tissue`: doxycycline "avoided in young children" — AAP/CDC allow short courses at any age
  (AI check). Agent examples, clindamycin as anti-toxin, review at 2–3 days (hand-off B).
- `integumentary.case.laceration-clinic`: digital block and suturing scoped to ER nurse — credentialed nurses only in
  many places (AI check). Epinephrine in digits "safe in most healthy patients" (hand-offs B, D2, E2).
- `cond.psoriasis`: guttate "a week or two after a sore throat" — widen to one to three weeks? (AI check).
- `phys.cutaneous-blood-flow`: Landis 32 mmHg figure attribution (AI check; hand-off A).
- `integumentary.case.house-fire-burns`: "each arm about 9 %" with hands spared; chest ≈ 9 %; carboxyhemoglobin 14 %
  after 40 min; cling film strips (UK/ANZ) vs dry dressing (US) (AI check; hand-off F1).
- Pulse oximeters overestimating saturation in darker skin — stated in findings, a lesson and a question with no
  register source (hand-offs B, E1, E2).
- Mottling scores (`find` mottling page, question) cite SSC 2021 and Sepsis-3, which do not cover mottling; capillary
  refill 2 s vs 3 s, press 5 s, sternal site, refill-guided resuscitation (ANDROMEDA-SHOCK idea, not in the register)
  (hand-offs B, C, G).
- Size cut-offs for macule/papule 1 cm vs 0.5 cm; petechiae 2 mm (hand-offs B, E1, G; skin lesion tool).
- Physiology (hand-off A): skin area, epidermis thickness, surface pH, epidermal transit ~4 weeks, nail growth, UV
  bands, SPF test, vitamin D, ISTAP skin-tear types (no source), fever ≥ 38.0 °C, sweat heat loss, acclimatisation,
  wound strength (~a fifth at 3 weeks, max 70–80 %), scar maturation, keloid sites (OpenStax only).
- Drugs (hand-off B): steroid potency classes and periocular risks; topical steroid withdrawal; aqueous cream and
  paraffin-emollient fire risk (MHRA, not in register); retinoid cautions; sunscreen under 6 months; ketoconazole and
  griseofulvin; zoster 72-hour window; local anesthetic toxicity (lipid emulsion), prilocaine/benzocaine
  methemoglobinemia.
- Procedures (hand-off C): escharotomy lines; narrow-margin excision for suspected melanoma (AAD 2019 allows deep
  saucerization in some cases — hand-off G); tap water vs saline; no golden period or suture-removal days; NPWT −125 mmHg
  and contraindications (manufacturer/FDA, not in register); I&D adjunct antibiotics and packing; Braden, 30° tilt,
  ring cushions avoided; afterdrop; support surfaces.
- Conditions (hand-offs D1, D2): electrical injury monitoring and troponin; cellulitis blood cultures / MRSA triggers;
  abscess antibiotics after drainage (post-2014 trials); impetigo; shingles 72 h and vaccine; scabies permethrin
  repeat; bite-wound antibiotics; pressure injury review at ~2 weeks, heel eschar left in place, massage not
  recommended; ABPI before compression (no cut-offs); superficial venous reflux treatment (EVRA, no source); diabetic
  foot offloading, dressings, probe-to-bone, tissue cultures (IWGDF); atopic dermatitis proactive steroid; patch test
  timing; psoriasis triggers and comorbidities; acne reassessment 8–12 weeks; DRESS onset 2–8 weeks; melanoma ABCDE
  "over about 6 mm"; BCC / cSCC textbook only; eye node filed under nervous and graft rejection under renal.
- Courses (hand-offs E1, E2): rule of nines, palm ≈ 1 % (palm alone ~0.5 %); isotretinoin pregnancy prevention;
  melanoma in darker skin; angioedema on ACE inhibitors may not respond to anaphylaxis treatment; penicillin labels
  "many are wrong"; burn sepsis criteria; albumin as a weak nutrition marker.
- Questions with weak source fit (hand-off G): Hutchinson sign, scabies and tinea points, leg-ulcer arterial check,
  topical retinoids in pregnancy, diaphoresis cited to the hypoglycemia guideline.

### Endocrine (`heart-simulator/src/systems/endocrine/`)

**In it:** 96 pages (13 anatomy, 13 physiology, 14 findings, 28 conditions, 16 procedures, 10 drugs, 2 devices); 28
flowcharts; 6 courses, 37 lessons; 10 cases; 70 questions; 3 tools (thyroid axis lab, glucose–insulin lab, DKA
trainer — see "Tools and models"). AI check: `review/AI_CHECK_endocrine.md` — 3 fixes (ACTH-test wording on
`cond.adrenal-insufficiency`; GCS made consistent in `endocrine.case.hypoglycemia-unresponsive`; protein-bound calcium
fraction in `endocrine.q.low-albumin-check-ionized-calcium`); findings, physiology, anatomy, flowcharts and lesson
prose were only sampled for numbers.

**Priority**

1. **Hydrocortisone 100 mg IV/IM** for adult adrenal crisis — the module's only drug dose — on `cond.adrenal-crisis`,
   `drug.hydrocortisone` and `endocrine.case` adrenal-crisis stages: confirm it meets the authoring guide's dose rule
   and is labelled adults-only everywhere (AI check; hand-offs B, D2, F1).
2. DKA and HHS criteria attributed to `src.dka-consensus-2024`: DKA glucose ≥ 200 mg/dL or known diabetes,
   beta-hydroxybutyrate ≥ 3.0 mmol/L, pH < 7.3 and/or bicarbonate < 18; HHS glucose ≥ 600, effective osmolality > 300
   (or total > 320), pH ≥ 7.3, bicarbonate ≥ 15 (`cond.diabetic-ketoacidosis`, `cond.hhs`, `phys.ketogenesis`) —
   check against the paper (hand-offs A, D1).
3. **DKA potassium threshold for holding insulin**: pages, courses and questions give no number ("set by protocol"),
   but the cases state K < 3.5 mmol/L → replace and hold insulin; older ADA used 3.3. Decide whether to show a number
   and make the module consistent (hand-offs C, D1, E2, F1, G).
4. DKA case details (`learning/cases-*.ts`): dextrose added at ~250 mg/dL; "continue basal insulin during the
   infusion, as current consensus suggests"; bicarbonate rated **harmful** at pH 7.24; resolution ketones < 0.6
   (hand-offs F1, F2).
5. Hypoglycemia: levels < 70 / < 54 mg/dL and level 3; "15–20 g fast-acting glucose, recheck after ~15 min" (the only
   other dose-like figure); glucagon in EMT scope "where protocol allows"; non-transport after an isolated insulin low
   (`cond.hypoglycemia`, `proc.hypoglycemia-treatment`) — is the wording cautious enough? Sulfonylurea lows excluded
   from treat-and-release; octreotide has no register source (AI check; hand-offs C, D1, E2, F1, G).
6. Hyponatremia correction in SIADH: "the European guideline limits the rise to 10 mmol/L in the first 24 hours"
   (`cond.siadh`, SIADH case) while courses/questions leave the limit to local protocol; US experts often use lower
   limits in high-risk patients (hand-offs D2, E2, F2, G).
7. Thyroid storm: thionamide ≥ ~1 h before iodine, avoid aspirin, short-acting beta-blockade in heart failure,
   amiodarone "generally avoided as first choice", PTU "preferred in storm in some protocols" (`cond.thyroid-storm`,
   courses, case) (hand-offs D1, E2, F1, G).
8. Myxedema coma: hydrocortisone before or with IV thyroid hormone; passive rewarming preferred (hand-offs D1, E2, F2).
9. HHS: insulin "later or at lower intensity, once fluids stop lowering glucose" (US consensus vs UK JBDS-style
   practice); VTE prophylaxis emphasis (hand-offs E2, F1).
10. Pheochromocytoma: no beta-blocker before alpha-blockade; crisis vasodilators named without doses (phentolamine not
    mentioned); "genetic testing considered for every patient" (hand-offs A, D2).

**Other points**

- `cond.primary-aldosteronism`: targeted screening per the 2016 Endocrine Society guideline; a 2025 guideline may
  recommend screening everyone with hypertension — not confirmed, not in the register (AI check). "Many have normal
  potassium" — check wording (hand-off E2).
- `proc.acth-stimulation-test`: 18 µg/dL cut-off with a note that newer assays are lower — name ~14–15 µg/dL? (AI
  check; hand-off C). A normal result may not exclude recent pituitary failure (hand-off G).
- `cond.gestational-diabetes`: "roughly doubling insulin output" in late pregnancy (AI check); screening 24–28 weeks,
  postpartum test 4–12 weeks, insulin "usual first drug in US guidance" (hand-off D1).
- Hyperthyroidism lesson check (`courses-a.ts`, `…hyperthyroidism-and-graves.c2`): uptake scans "avoided during
  breastfeeding" — practice is to interrupt breastfeeding; `proc.radioactive-iodine` does not separate scan from
  therapy (AI check; hand-off E1).
- ADA diagnostic thresholds (HbA1c 6.5 / 5.7–6.4 %, FPG 126 / 100–125, OGTT 200 / 140–199, random 200 with symptoms)
  across `phys.glucose-homeostasis`, `proc.ogtt`, courses and cases — standard but unverified (hand-offs A, C, D1,
  E1, F2).
- `phys.ketogenesis` BHB values; `phys.thyroid-hormone-physiology` half-lives and TSH recheck "6–8 weeks" (elsewhere
  "several weeks", "often about six"); `phys.calcium-homeostasis` intervals and albumin correction; renal glucose
  threshold ~180 mg/dL; "half of daily insulin output is basal" (hand-offs A, B, E1, E2, G).
- Procedures (hand-off C): overnight DST 1 mg and ≤ 1.8 µg/dL; cosyntropin 250 µg; water deprivation stop at
  "often 3 %" weight loss; CGM time in range 70–180; eye and foot screening intervals kept vague; sick-day pause list
  (SADMANS); CGM interferences; RAI deferral after pregnancy not stated; post-thyroidectomy hematoma opening "per
  local protocol"; DI renaming "proposed".
- Drugs (hand-off B): metformin "commonly first-line" (ADA ranks by comorbidity), eGFR < 30 contraindication per US
  label; GLP-1 RA peri-anesthesia advice and MTC/MEN2 contraindication; DPP-4 heart-failure warnings; PTU/methimazole
  hepatotoxicity patterns; Graves course 12–18 months; fludrocortisone renin target; desmopressin contraindications;
  hydrocortisone in septic shock "per sepsis guidelines" without citing `src.ssc-2021`.
- ICU glucose: insulin from ~180 mg/dL attributed loosely to SSC 2021 (hand-off E2).
- `cond.hyperparathyroidism`: surgical indications listed without numbers; hypercalcemia management of malignancy has
  no register source; loop diuretic only after volume restoration; corrected-calcium example 14.2 → ~14.5 (hand-offs
  D2, E2, F2). Hypocalcemia cites the thyroid-nodule guideline for post-thyroidectomy context (hand-off D2).
- `cond.diabetes-insipidus`: 2022 AVP-deficiency renaming not in the register; copeptin "some centers" (hand-off D2, G).
- Flowcharts: DKA cerebral edema "rare in adults"; euglycemic DKA with SGLT2 inhibitors; metabolic syndrome "3 of 5"
  without cut-offs or a register source; thyrotoxic periodic paralysis wording (hand-off D1).
- Questions with no coverage: `anat.pineal-gland`, `proc.insulin-injection`, `proc.diabetic-eye-screening`,
  `find.hirsutism`, `tool.glucose-insulin-lab` (hand-off G).

### Lymphatic and immune (`heart-simulator/src/systems/lymphatic-immune/`)

**In it:** 95 pages (14 anatomy, 13 physiology, 14 findings, 28 conditions, 16 procedures, 8 drugs, 2 devices); 28
flowcharts; 6 courses, 36 lessons; 10 cases; 70 questions; 3 tools (sepsis screening trainer, immune response timeline,
antibody and vaccine lab — see "Tools and models"). Sepsis, septic shock, anaphylaxis and infection control live here.
AI check: `review/AI_CHECK_lymphatic-immune.md` — 1 fix (`lymphatic-immune.case.anaphylaxis-food`, stage `arrival`:
"epinephrine once you are in the ambulance" regraded acceptable → poor); physiology / anatomy prose, most procedures,
flowchart edges, most case feedback and lesson prose not read.

**Priority**

1. **IM epinephrine dose, across modules.** This module teaches adult 0.5 mg (0.5 mL of 1 mg/mL) repeated after ~5 min,
   with 0.3 mg "in some protocols" (`cond.food-allergy`, the anaphylaxis case, the anaphylaxis lesson);
   `dev.epinephrine-autoinjector` says adult devices "commonly 0.3 mg", repeat after "about 5 to 15 minutes";
   respiratory `cond.anaphylaxis` teaches 0.01 mg/kg up to 0.5 mg, auto-injector 0.3 mg, repeat every 5–15 min. Confirm
   one US-baseline wording for the whole platform (AI check; hand-offs C, D1, E2, F1).
2. `lymphatic-immune.case.anaphylaxis-food`, stage `partial-response`: "nebulized albuterol and wait … before deciding
   about a second dose" graded **acceptable** with BP 90/56 — should be poor? (AI check). Biphasic observation left to
   local guidance; steroids "not shown to prevent recurrence"; "many guidelines recommend two autoinjectors" (hand-off F1).
3. Septic shock management (`cond.septic-shock`, sepsis cases, lessons) against SSC 2021: "weight-based initial volume"
   with 30 mL/kg deliberately omitted; MAP ~65 mmHg; antibiotics within 1 h for possible shock / high likelihood (3-hour
   figure not stated); norepinephrine first, peripheral start, vasopressin second; hydrocortisone "for ongoing
   vasopressor requirement" (SSC gives a dose threshold); bicarbonate advised against at pH 7.29 (SSC: only pH ≤ 7.2
   with AKI) (AI check; hand-offs A, C, D1, E2, F1).
4. Sepsis-3 criteria (SOFA ≥ 2; septic shock = vasopressor for MAP ≥ 65 and lactate > 2 despite fluid) and "SSC 2021
   advises against qSOFA as the single screening tool" — `septic-shock-sepsis3-criteria`, `qsofa-items-not-temperature`
   and the pages (hand-offs A, C, D1, G). SIRS criteria (1992) are listed with numbers but cite Sepsis-3 (hand-off B).
5. Febrile neutropenia: IDSA 2010 thresholds (38.3 °C single / 38.0 °C over 1 h; ANC < 500 or expected < 500 in 48 h);
   antibiotics "within about an hour" is from later guidance, not clearly IDSA 2010; nadir 7–14 days; MASCC;
   anti-Pseudomonas cover; avoid rectal temperature / exam (hand-offs A, C, D1, E2, F1).
6. ACE-inhibitor angioedema (`cond.angioedema`, case): HAE drugs and FFP "less certain, practice varies" — name
   icatibant?; awake flexible endoscopic intubation with double setup over RSI; nebulized epinephrine as temporizing;
   cites `src.drug-allergy-2022` (check it covers ACE-inhibitor angioedema) (AI check; hand-offs D2, F1, G).
7. HIV post-exposure prophylaxis: "as soon as possible, not beyond 72 h", 28 days, cited to IAS-USA 2024 (CDC nPEP
   would fit better); first aid "do not scrub" (hand-offs C, E1, E2, G).
8. Malaria: "IV artesunate is the treatment of choice in current WHO guidance" — no malaria guideline in the register;
   severe criteria qualitative; repeat smears "up to three sets over 48–72 h"; post-artesunate hemolysis; fluid caution
   (hand-offs B, D2, E2, F2, G).
9. Asplenia (`cond.asplenia`, `proc` splenectomy page): vaccines ≥ 2 weeks before planned / after emergency splenectomy;
   standby and long-term antibiotics "practice varies"; cited source is a 2014 review (AI check; hand-offs C, D1, E2, F2).
10. Allergy testing: direct oral penicillin challenge for low-risk histories (2022 parameter); "most labelled
    penicillin-allergic are not allergic" (hand-offs C, D1).

**Other points**

- Navigation: `cond.transplant-rejection`, `cond.graft-versus-host-disease`, `cond.cytokine-release-syndrome` sit in the
  "Allergy" group — move to "Autoimmunity and transplant"? (AI check; plan decision).
- `cond.infectious-mononucleosis`: contact sport "at least 3 to 4 weeks from onset" (elsewhere no figure); splenomegaly
  "in about half" (AI check; hand-offs A, D2, E1, G).
- `cond.splenic-injury`: "most commonly injured abdominal organ in blunt trauma" — some series put the liver first
  (AI check).
- Physiology (hand-off A): thoracic duct course; testes drain to para-aortic nodes; neutropenia < 1.5 / < 0.5 ×10⁹/L;
  fever ≥ 38.0 °C; CRP kinetics; MHC peptide lengths; sibling HLA match 1 in 4; IgG half-life ~3 weeks; fourfold titre
  rise; hypersensitivity timing; Starling 20/17/3 L figures; CD4 < 200 as an AIDS criterion (CDC surveillance
  definition, not in register; Pneumocystis threshold cited to textbooks — hand-off G); tryptase; early allergen
  introduction (no source).
- Findings and drugs (hand-off B): FUO classic definition (Petersdorf & Beeson, not in register); lymph node ~1 cm;
  eosinophilia ~0.5 ×10⁹/L; low-titre ANA; antihistamines "no proven effect on airway or circulation" in anaphylaxis;
  antimalarial cautions (textbooks only); ART start for everyone with meningitis exceptions, abacavir/HLA-B*57:01;
  immunosuppressant interactions; anti-TNF in heart failure; IVIG in toxic shock "evidence limited".
- Procedures (hand-off C): WHO hand-hygiene times; isolation-harm statement from literature not in the register;
  femoral line avoidance; vaccine observation period (15 min not stated); HIV testing algorithm; skin prick and patch
  read times; compression contraindications; PPE sequence "one common sequence".
- Conditions (hand-offs D1, D2): toxic shock — clindamycin named, IVIG, no CDC case definition in the register; SLE —
  hydroxychloroquine for nearly all, 2019 criteria as classification; GCA steroids before biopsy; sarcoidosis (ACE not
  diagnostic, Löfgren); leukotriene antagonists omitted (boxed warning — decide); omalizumab for food allergy not stated;
  CRS grading and tocilizumab (question `crs-il6-fever-first` cites the grading paper for treatment); lymphedema;
  COVID-19 corticosteroids for patients on oxygen (RECOVERY/NIH/WHO, not cited — no COVID source in the register);
  Lyme EM ≥ 5 cm and single-dose prophylaxis; influenza antivirals (IDSA 2018).
- Courses and cases (hand-offs E1, E2, F2): transplant infection timeline (Fishman) cited to Janeway only; PJP
  prophylaxis at CD4 < 200; U=U "at least six months"; trimethoprim and tacrolimus raising potassium; differential time
  to positivity (~2 h not stated); S. aureus line removal and echocardiography; live vaccines in immunosuppression and
  pregnancy; COVID smell loss "earlier variants".
- Flowcharts use `compensates` for treatment → problem edges; reviewer may want a dedicated relation (hand-off D1).

### Reproductive, obstetrics and newborn (`heart-simulator/src/systems/reproductive/`)

**In it:** 98 pages (14 anatomy, 14 physiology, 14 findings, 28 conditions, 18 procedures, 10 drugs); 28 flowcharts;
6 courses, 37 lessons; 10 cases; 70 questions; 3 tools (menstrual cycle lab, fetal monitoring trainer, pregnancy
timeline — see "Tools and models"). AI check: `review/AI_CHECK_reproductive.md` — 2 fixes (late deceleration defined by
its nadir in `reproductive.q.late-decelerations-meaning`; previa lesson now avoids only digital examination, as the
other pages do); physiology / anatomy prose, half of the procedures, lesson prose and flowchart structure not read.

**Priority**

1. **Pre-eclampsia / eclampsia** (`cond.pre-eclampsia`, `reproductive.case.pre-eclampsia`, lessons): 140/90 twice ≥ 4 h
   apart, severe range 160/110 (ACOG 2020); severe BP treated "promptly" on the page but "within about 30–60 min" in
   the case (ACOG Committee Opinion 767 — not in the register); labetalol, nifedipine, hydralazine named without doses;
   **no magnesium regimen anywhere** (reviewer may want the standard ACOG regimen added); magnesium "commonly 24 h"
   after birth not stated; toxicity sequence and calcium gluconate antidote without doses; birth ≥ 34 weeks with severe
   features; planned birth "around 37 weeks" without; AST 62 / ALT 70 labelled "raised" (AI check; hand-offs D1, E2,
   F1).
2. **Postpartum hemorrhage**: ACOG definition (≥ 1000 mL or hypovolemia within 24 h); tranexamic acid "early, per
   protocol" with no 3-hour window (WOMAN / WHO 2017 not in the register); rapid undiluted IV oxytocin bolus
   **harmful**; vasopressor instead of blood **harmful**; no fundal massage before the placenta "unless local
   protocol"; uterotonic cautions (ergots / hypertension, carboprost / asthma) (hand-offs C, D1, E2, F1).
3. **Neonatal resuscitation** (`proc` neonatal resuscitation page, imminent-birth case): HR thresholds 100 and 60, PPV
   within the first minute, 3:1 with 100 % oxygen, umbilical venous epinephrine, air for term babies, no routine suction
   (2025 AHA/AAP); delayed cord clamping "generally at least 30 seconds" — 2025 wording may favour ≥ 60 s for vigorous
   term / late-preterm babies (AI check; hand-offs C, E2, F2).
4. **Maternal cardiac arrest**: manual left uterine displacement from ~20 weeks / fundus at umbilicus; resuscitative
   hysterotomy "within about 5 minutes"; question `cpr-manual-uterine-displacement` cites Williams (no maternal-arrest
   guideline in register); `phys.maternal-adaptations` cites `src.aha-ecc-2025` (hand-offs A, C, E2, G).
5. **Fetal heart rate** (NICHD 2008): baseline 110–160, moderate variability 6–25, prolonged deceleration ≥ 2 min,
   categories I–III; "continuous CTG in low-risk labor adds interventions without clear benefit" (hand-offs B, C; also
   the fetal monitoring tool).
6. **Testicular torsion**: "about six hours" salvage window; manual detorsion ("open book", "most twist inward, but
   not all") by trained clinicians; surgery without imaging when typical — no urology source in the register (hand-offs
   D2, E2, F2, G).
7. Anti-D: routine ~28 weeks and within 72 h postpartum; early pregnancy bleeding / loss "guidance has changed" (newer
   ACOG allows forgoing before 12 weeks); after surgically treated ectopic "usually offered" (hand-offs B, D1, E2, F1, G).
8. Ectopic pregnancy and early bleeding: no hCG discriminatory value; synthetic 1,100 → 2,050 IU/L rise "fits but does
   not prove"; "well over nine in ten tubal"; "leading cause of first-trimester death" (hand-offs C, D1, F1).
9. Contraception: US MEC 2024 category-4 list paraphrased from memory ("current breast cancer is MEC 4 for all hormonal
   methods" needs a check; a check question uses 20 cigarettes/day vs ≥ 15 on the page); emergency contraception windows
   (Cu-IUD / ulipristal 120 h, LNG 72 h) (hand-offs B, E1, E2, G).
10. Prehospital third stage: oxytocin after birth **acceptable** for paramedic / ER nurse / ER doctor, "protocols differ"
    (hand-off F2).

**Other points**

- "Term is 37 to 42 weeks" (physiology ~line 595, `find.signs-of-labor`) vs ACOG 37 0/7–41 6/7 (AI check).
- Physiology numbers to check against Williams (hand-offs A, E1, E2): organ sizes; vaginal pH; ovulation ~36 h after LH
  surge; implantation 6–10 days; blood volume +40–50 %, cardiac output +30–50 %, HR +10–20, PaCO2 ~30, uterine flow
  ~10 %; puberty and menopause ages; viability 22–24 weeks; cycle 21–35 days; "climbing two flights of stairs"
  comparison (may drop); lactational amenorrhea criteria not given; semen "WHO reference limits" (manual not in
  register).
- Drugs (hand-off B): amenorrhea definitions; reduced fetal movements after 26–28 weeks; misoprostol with uterine scar;
  tocolytic window 24–34 weeks, indomethacin after ~32 weeks, terbutaline boxed warning (Williams only); MHT "under 60 or
  within 10 years" (NAMS 2022); 5-ARIs halve PSA (also question `five-ari-lowers-psa`); STI drug classes per CDC 2021.
- Screening (hand-offs C, D2, E1): USPSTF 2018 cervical bands (newer draft with self-collection not in register);
  excisional treatment and preterm birth; USPSTF 2024 breast 40–74; BI-RADS from general knowledge; ultrasound first
  under ~30; GBS screening; Apgar repeat; STI screening groups, retest at ~3 months, test of cure; infertility 12 / 6
  months (ASRM, not in register); PSA "guidelines differ on ages".
- Conditions (hand-offs D1, D2): hyperemesis GDF15 link (Fejzo 2024, not in register — may remove), PUQE; shoulder
  dystocia sequence and HELPERR; cord prolapse bladder filling; mastitis spectrum model (ABM #36, not in register);
  ovarian torsion (no gyn source; Doppler does not exclude); eclampsia "a seizure alone is not an indication for
  immediate cesarean"; abruption missed on ultrasound; PID criteria and 72-h review; syphilis timing and algorithms;
  PCOS 2023 AMH; endometriosis without laparoscopy; fibroids in Black women; OHSS; ovarian cyst cites Williams.
- Courses and cases (hand-offs E1, E2, F1, F2): "five Ps"; alpha-blockers and floppy iris syndrome (check AUA BPH);
  PDE5 inhibitor + nitrate hypotension (OpenStax only); prostate cancer cord compression linked to
  `cond.spinal-cord-injury`; "all or none" and organogenesis weeks; codeine in breastfeeding; LMWH in pregnancy; trauma
  monitoring duration; third stage "up to half an hour"; BPH staged clamping **poor** and anticholinergic **harmful**;
  dry office breast aspiration **harmful**; genetic counselling criteria; "exercise, work and sex do not cause early
  loss".

### Hematology and laboratory medicine (`heart-simulator/src/systems/hematology-labs/`)

**In it:** 95 pages (12 anatomy, 13 physiology, 14 findings, 28 conditions, 16 procedures, 10 drugs, 2 devices); 28
flowcharts; 6 courses, 38 lessons; 10 cases; 70 questions; 3 tools (blood typing trainer, CBC and smear trainer,
coagulation cascade lab — see "Tools and models"). The platform lab catalog (B and B2 below) also belongs to this
reviewer. AI check: `review/AI_CHECK_hematology-labs.md` — 4 fixes (base-deficit sign in `cond.hemorrhagic-shock`;
hemophilia "within the hour" → "as early as possible"; trauma case arrival time; a wrong ANC key in
`hematology-labs.course.foundations.white-cells-and-differential.c2`) and 13 questions for a clinician; no source was
opened, edge labels and the prose of physiology, anatomy, procedures and findings were only skimmed. The lab catalog was
AI-checked separately (`review/AI_CHECK_labs_and_flowcharts.md`).

**Priority**

1. **Tranexamic acid dose** — the module's only dose: 1 g IV over 10 min then 1 g over 8 h "as used in CRASH-2; follow
   local protocol" (drug page, hand-off B). The 3-hour window and "possible harm after 3 hours" come from later CRASH-2
   analyses (separate 2011 paper, not in register) and the European trauma guideline, but are attributed to
   `src.crash2-2010` in places (question `txa-early-in-trauma`, massive transfusion page); "a large GI-bleeding trial
   showed no benefit" (HALT-IT, not in register). The AI check asks whether a dose belongs on `drug.tranexamic-acid`
   at all under the authoring guide (hand-offs B, C, D1, E2, F1, G; AI check).
2. **Red-cell transfusion threshold**: "about 7 g/dL for most stable hospitalized adults, somewhat higher in some groups"
   (AABB 2023) on the drug page, `proc.blood-transfusion` and courses, but "around 7–8 g/dL" in case 3 (anticoagulant
   bleed) — check subgroup wording and make consistent; acute MI deliberately not addressed (hand-offs B, C, E2, F1).
3. **Anticoagulant reversal** (`proc` reversal page, anticoagulant-bleeding condition, case 3): warfarin → IV vitamin K +
   4F-PCC (plasma if unavailable); Xa inhibitors → andexanet alfa or PCC per protocol; dabigatran → idarucizumab; UFH →
   protamine, partial for LMWH; heparin-containing PCC after HIT; major bleed definition Hb fall ≥ 2 g/dL (ACC 2020)
   (hand-offs B, C, D2, F1).
4. **Sickle cell disease**: fever threshold 38.5 °C (NHLBI 2014); analgesia "within about an hour of arrival" on the
   page vs "targets measured in minutes" / "a short time" in courses, cases and questions (NHLBI says 30 min of triage /
   60 min of registration); acute chest syndrome oxygen "below 95 % on room air" (verify); IV fluid and acute chest
   syndrome; exchange transfusion. The AI check believes the 38.5 °C and 95 % attributions are right but did not
   verify them (hand-offs D1, E2, F1, G; AI check).
5. **HIT**: onset 5–10 days, rapid onset with heparin within ~3 months; "fall of about half or more"; stop all heparin
   including flushes; alternatives (argatroban, bivalirudin, fondaparinux, DOACs in selected patients); no warfarin in
   acute HIT; platelet transfusion "generally avoided" (also in TTP) (hand-offs B, D2, E1, E2, G).
6. **Massive transfusion and trauma coagulopathy**: PROPPR summarised (no mortality difference, more hemostasis);
   universal plasma "AB or A per local policy" / low-titre group A; fibrinogen threshold "about 1.5 g/L" (European
   trauma guideline — verify); permissive hypotension without a number; Ca 0.88 mmol/L and fibrinogen 110 mg/dL as
   case values; interventional radiology **acceptable** for unstable penetrating trauma; "two large-bore lines on
   scene" graded acceptable in `hematology-labs.case.trauma-hemorrhage` (stage `scene`) — a delay to transport?
   (hand-offs B, C, D1, F1; AI check).
7. **Hemophilia and von Willebrand disease**: the AI check replaced "factor within the hour" on `cond.hemophilia` with
   "as early as possible" — confirm, or restore a time checked against WFH 2020 ("ideally within 2 hours" as the
   checker recalls it); "factor before imaging after head injury" (question `hemophilia-head-injury-factor-first`);
   "about a third of cases from a new mutation"; VWD levels < 0.30 and 0.30–0.50 IU/mL with bleeding (2021
   ASH/ISTH/NHF/WFH — believed correct, unverified); desmopressin in type 2B (hand-offs D1, G; AI check).
8. **Transfusion reactions** (case 4, pages): observe the first 15 minutes; TACO vs TRALI (diuretic helps TACO only);
   diuretic **acceptable** in `hematology-labs.case.transfusion-reaction` (stage `hemolysis-results`), where fluids for
   urine output come first; restarting a unit after isolated urticaria "local policy may allow"; saline as the only
   compatible fluid (hand-offs D2, E2, F1; AI check).
9. Emergency group O policy (D-negative for anyone who could become pregnant) "policies vary" (hand-offs A, E1).
10. Tumor lysis syndrome: urine alkalinisation "no longer routinely recommended"; rasburicase avoided in G6PD
    deficiency, sample on ice; treat low calcium only when symptomatic; Cairo–Bishop in words (hand-offs D2, E2).

**Other points**

- AI check, to confirm: European trauma guideline fibrinogen "about 1.5 g/L" (`cond.trauma-induced-coagulopathy`);
  admission below 20 × 10^3/µL attributed to ASH 2019 (`itp-low-platelets` in `learning/cases-b.ts`); platelets not run
  through a warmer or rapid infuser (`dev.rapid-infuser`); one lesson in `learning/courses-a.ts` (near line 1088) uses
  g/L where the module uses g/dL; every number attributed to WHO, CLSI, PROPPR, CRASH-2, ASH, WFH, NHLBI and the EU
  trauma guideline still needs the source text.
- WHO adult anemia cut-offs "about 12 / 13 g/dL" — confirm the 2024 document kept them; common flags MCV < 80 / > 100,
  ANC < 1.5 (severe < 0.5), platelets < 150 / > 450; neutropenia grading 1.0–1.5 / 0.5–1.0 / < 0.5 (hand-offs B, E1).
- Physiology (hand-off A): blood volume ~5 L; plasma proteins ~7 %; factor VIII from endothelium; TPO from the liver;
  platelet lifespan and splenic pool; Duffy-null neutrophil counts; "two million red cells per second"; reticulocyte
  timing; body iron 3–4 g; B12/folate drug lists; Wells 2003 items ("calf swelling > 3 cm", "minus two") — confirm; RCV
  formula; 64 % chance of one abnormal in 20 tests.
- Drugs (hand-off B): platelets in antiplatelet-associated brain bleeding not supported (PATCH, not in register);
  PCC for Xa inhibitors; low-titre group A and male-donor plasma; iron alternate-day dosing (BSG 2021), IV iron in the
  first trimester, hypophosphatemia with ferric carboxymaltose, IV iron in heart failure without a source; ESA targets
  "higher linked to harm" (TREAT/CHOIR and the KDIGO 2012 anemia guideline not in register; `src.kdigo-ckd-2024` cited
  instead); hydroxyurea indications; vitamin K onset.
- Procedures (hand-off C): CLSI order of draw in broad form (GP41 not in register; EFLM 2018 + Tietz cited); citrate
  9:1; EDTA carryover; lymphedema arm; red-cell exchange and TPE indications (ASFA not in register); DVT repeat scan
  "after about a week", calf DVT "debated"; Padua / Caprini / Geneva / PERC named without sources; stem cell
  transplant aplasia 2–4 weeks; marrow biopsy core 1–2 cm; blood warmer.
- Conditions A (hand-off D1): ferritin cut-offs deliberately absent; megaloblastic anemia — no B12/folate source;
  warm AIHA "about half primary", do not withhold life-saving transfusion; G6PD trigger list, methylene blue; aplastic
  anemia (no specific guideline); thalassemia chelation; hemorrhagic shock without ATLS classes; DIC (ISTH 2001 score
  without points; heparin and TXA as specialist decisions); flowchart edges typed `associated` where causation is
  uncertain.
- Conditions B (hand-off D2): ITP phases 3 / 12 months; TTP caplacizumab, pentad "incomplete in most"; DVT — DOAC
  first-line, ~3 months for provoked DVT, IVC filter only when anticoagulation impossible; APS lab criterion 12 weeks,
  DOACs avoided in triple-positive APS (2023 ACR/EULAR criteria not in register); APL treated before genetic
  confirmation; leukemia and lymphoma drug classes; myeloma CRAB and imaging; MPN hematocrit target unnamed and acquired
  vWD before aspirin.
- Courses and cases (hand-offs E1, E2, F1): INR not a bleeding predictor in liver disease; plasma before minor
  procedures in cirrhosis "generally not helpful"; chemotherapy nadir 1–2 weeks; bidirectional endoscopy and iron
  course "about three months after hemoglobin normalises" (BSG 2021); reticulocyte rise a week after iron.
- Questions (hand-off G): `unlikely-wells-negative-ddimer` (outpatients only), `g6pd-oxidant-trigger` (falsely normal
  activity in a crisis), `taco-versus-trali` (blood pressure as a typical, not absolute, discriminator); roles limited
  to prescribers for reversal and HIT items.

#### Laboratory catalog (`heart-simulator/src/platform/labs/catalog/*.ts`)

Every interval is labelled illustrative. AI check (`review/AI_CHECK_labs_and_flowcharts.md`): all 93 tests and 10
panels read; every conversion factor recomputed and found correct; no test changed.

**Priority (lab catalog)**

1. `lab.creatine-kinase` (`low[]`): "in late pregnancy … values tend to be lower" — textbooks describe the fall in early
   and mid pregnancy, with a rise toward term and after labour (AI check — medium).
2. Every interval in `hematology-coagulation.ts` (30 tests) was written from memory of the cited textbook and must be
   checked against it (hand-off).
3. Thresholds presented as limits (WHO anemia, KDIGO AKI / CKD / albuminuria, ADA glucose and HbA1c, 2024 DKA / HHS
   consensus, Sepsis-3 lactate, Berlin ARDS, ESC natriuretic peptide cut-offs, Light's criteria, SAAG 1.1 g/dL,
   ascitic neutrophils 250 /µL, Rumack–Matthew 150 µg/mL at 4 h, INR 2–3, anti-Xa 0.3–0.7, age-adjusted D-dimer)
   matched the named sources as the AI checker recalls them, but each depends on method, population or edition, and
   high-sensitivity troponin and D-dimer limits are assay-specific: confirm the wording says so (AI check).

**Other points (AI check)**

- `lab.carboxyhemoglobin`: non-smoker upper limit < 3 %; many laboratories use < 2 %.
- `lab.tibc` (`high[]`): "acute liver cell injury can release transferrin" — mechanism wording unverified.
- Six tests without a conversion (see the structural notes below).

**Authors' notes**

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
  now in the register as `src.pancreatitis-atlanta-2012`).
- Cortisol: morning 5–25 µg/dL; post-cosyntropin peak "about 18 µg/dL with older assays".
- Urine: FENa < 1 % / > 2 %; spot sodium or chloride below about 20 mmol/L; microscopy limits; dipstick ranges.
- eGFR "young adult ≥ 90" as the interval, G-categories as limits.
- Ketones: beta-hydroxybutyrate ≤ 0.6 mmol/L; factor 0.096 (104.10 g/mol). UACR mg/g → mg/mmol 0.113.
- HbA1c 4.0–5.6 %; estimated average glucose formula (ADAG — not in the register).
- hCG: urine detection about 20–25 mIU/mL; non-pregnant < 5 mIU/mL; no discriminatory-zone number.
- TSH 0.4–4.0 mIU/L, free T4 0.8–1.8 ng/dL (written before the ATA thyroid guidelines were
  added to the register).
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
  (AABB Standards); citrate tube rules (CLSI H21); order of draw (CLSI GP41). WFH 2020, ASH 2018 HIT and IDSA 2010 febrile
  neutropenia have since been added to the register; those citations can be re-pointed.
- Cited from memory to in-register sources: WHO anemia cut-offs; INR 2.0–3.0 for most warfarin indications;
  age-adjusted D-dimer (age × 10 µg/L FEU over 50 years).
- Approximate physiology: one red-cell unit ≈ 1 g/dL; reticulocyte response timing; half-lives of fibrinogen, D-dimer,
  transferrin; type-and-screen turnaround; Duffy-null associated neutrophil count wording.
- Type and screen / crossmatch pages state they are education only, not a tool for releasing blood.

The older "sources wanted" list that stood here is now in `CLINICAL_SOURCE_REGISTER.md` → "Sources wanted".

**Structural notes from the Lab Explorer build**

Six tests list several units but carry neither a `conversion` nor a `noConversionReason`:
`lab.susceptibility-testing`, `lab.toxic-alcohols`, `lab.protein-electrophoresis`, `lab.csf-analysis`,
`lab.pleural-fluid-analysis`, `lab.ascitic-fluid-analysis`. Their pages say "no single factor applies"; a reviewer should
decide whether `lab.toxic-alcohols` (per-analyte molar mass) and `lab.protein-electrophoresis` (g/dL ↔ g/L) get one.

### Tools and models (whole-body tools M10–M39)

**In it:** 30 tools, three per new system, each with a pure model in `src/systems/<system>/lib/*.ts` and its tests.
Models, constants and what each leaves out are in `SIMULATION_MODEL_REGISTER.md`; the respiratory tools (M1–M5) are in
D1–D4 above. Every model is `draft`: a simplified teaching model, not validated against patient data. **No AI accuracy
check has looked at any tool or lib** (every AI check report lists `tools/` and `lib/` as out of scope), and most tools
were not opened in a browser by their authors (review notes; register §M10–M12).

**Priority**

1. **Tables written from memory of a published rule** — check each against the original before anyone relies on the
   trainer: SIRS (1992) and NEWS2 (2017) in the sepsis screening trainer (M33; neither paper is in the register; qSOFA
   mentation coded as GCS < 15; the trainer's own NEWS2 "flags" cut-off ≥ 5 or a single 3 is not part of the rule);
   NICHD 2008 fetal heart rate definitions in the fetal monitoring trainer (M36: baseline, variability bands,
   acceleration ≥ 15 for ≥ 15 s from 32 weeks, prolonged 2–10 min, tachysystole averaging); the 2016 pressure-injury
   stage definitions in the wound staging trainer (M26; diabetic foot ulcer keyed "not staged", stage 1 on dark skin,
   heel eschar left in place); the GCS / pupil scale (M10, no source cited — Teasdale & Jennett suggested).
2. **Libs that cite no source id at all** (checked in the lib files): `nervous/lib/gcsPupil.ts`,
   `nervous/lib/dermatomeReflex.ts`, `renal/lib/fluidSodium.ts`, `renal/lib/nephronTransport.ts`,
   `renal/lib/urinalysis.ts`, `digestive/lib/giBleed.ts`, `digestive/lib/abdominalPain.ts`,
   `skeletal/lib/neurovascularExam.ts`, `skeletal/lib/boneRemodeling.ts`, `endocrine/lib/glucoseInsulin.ts`,
   `endocrine/lib/thyroidAxis.ts` (the stroke localization lib cites OpenStax only). Every threshold in them is a
   teaching choice that needs a source or a reviewer's acceptance.
3. DKA trainer (M30): anion gap = 12 + 2.2 × ketones (invented factor); K thresholds 3.5 / 5.0; dextrose at 250 mg/dL;
   osmolality fall 3/h; resolution ketones < 0.6 and pH ≥ 7.3 or HCO3 ≥ 18 — against `src.dka-consensus-2024`; all
   hourly rates invented (review notes; register).
4. GI bleed triage (M17): loss bands 15 / 30 / 40 %, heart-rate and pressure slopes, linear Hb dilution over 24 h — no
   published score; over-transfusion in variceal bleeding; colonoscopy as non-emergency in a stable diverticular bleed;
   airway not first when not vomiting blood (review notes).
5. Blood typing trainer (M39): platelet tier scheme; RhD for platelets; emergency O RhD positive "many services", no age
   cut-off (UK K-negative not mentioned); RhD mismatch marked wrong for every D− recipient; bedside check order (no
   guideline in the register); two-sample rule and electronic issue unsourced (register; hand-off).
6. CBC and smear trainer (M37): every illustrative interval; blasts ≥ 5 % as a teaching threshold; Mentzer 13;
   hypersegmentation rule; cold agglutinin, TTP, sickle aplastic-crisis and iron-deficiency statements (register).
7. Rhabdo CK trends (M20): all timing and rate constants are round teaching figures (fluid hours, compression, CK
   half-life 36 h, myoglobin 3 h); calcium rebound tied to kidney injury; compartment onset fixed at 8 h (review notes).
8. Neurovascular exam trainer (M23): capillary refill ≤ 2 s; limb level with the heart in compartment syndrome; a stable
   nerve deficit with good perfusion labelled "at risk"; dorsalis pedis absent in "a minority" (review notes).

**Other points (one line per tool; full list in the register's "Review" lines)**

- Dermatome / reflex lab (M12): triceps and knee root ranges; buttock dermatomes; spinal shock in hemisection; invented
  neuropathy grades — keep consistent with `anat.dermatomes-and-myotomes` (nervous AI check 13).
- Stroke localization lab (M11): unsourced rule weights; lacunar drawing.
- Nephron transport lab (M13): acid excretion in low perfusion; ENaC / aldosterone blockers double sodium loss while text
  says "small"; SGLT2 inhibitors listed among diuretics.
- Fluid and sodium lab (M14): litre steps; GI losses as isotonic; pseudohyponatremia; polydipsia replay.
- Urinalysis trainer (M15): RBC 3/hpf and WBC 5/hpf cut-offs; trace protein not abnormal; nitrite timing; sterile pyuria
  rule; catheter bacteriuria case; ketonuria from "small".
- Liver panel interpreter (M16): R factor ≥ 5 / ≤ 2 and bands from ACG 2017 / CIOMS (not in register); AST-only rise as
  hepatocellular; INR ≥ 1.5 ALF warning; jaundice > 2.5 mg/dL.
- Abdominal pain map (M18): quadrant = union of regions; mesenteric ischemia as vascular; hernia grouping.
- Muscle action explorer (M19): root levels (superior gluteal, FCU, teres major); supraspinatus; foot drop L5 vs
  peroneal; iliopsoas sole prime flexor.
- Neuromuscular junction lab (M21): 10 % decrement and 100 % increment (some labs ~60 %).
- Fracture description trainer (M22): tented skin scored closed; oozing puncture scored open.
- Bone remodeling lab (M24): "a tenth renewed each year"; healing weeks 1 / 3 / 16; NSAIDs debated.
- Burn surface area trainer (M25): own sub-region split (not Lund–Browder); palm with fingers 1 %; ISBI and ATLS as
  background only.
- Skin lesion describer (M27): 10 mm (alt 5) size cut-off; petechiae ≤ 2 mm; blanching assumption; redness on darker
  skin unsourced; no dermatology morphology source.
- Glucose–insulin lab (M28): 70 / 54 bands and renal threshold ~180; untreated no-insulin day 300–500; "type 2" label.
- Thyroid axis lab (M29): non-thyroidal illness as a lowered set point; "inappropriately normal" for central failure.
- Immune response timeline (M31): IgG ~day 12; neutropenia clearing untreated by ~day 12 (unrealistic); 38 °C unsourced.
- Antibody and vaccine lab (M32): vaccine-type strength (mRNA placement); passive antibody and live vaccines; IgG half-life.
- Menstrual cycle lab (M34): peak timing; implantation 8 days; hCG doubling 2 days; regression at 10 days.
- Pregnancy timeline (M35): blood volume +40–50 %, cardiac output +30–50 %, GFR +50 %; Hb nadir 28–32 weeks; marker
  spans; viability wording.
- Coagulation cascade lab (M38): DOAC, heparin and LMWH rows; fibrinogen and vWF rows; DIC; liver disease; TXA; XI / XII.
- Design note: case ids (`<system>.case.*`) cannot be linked from tools (review notes).

#### Drawings and charts: AI accuracy pass, 2026-12-27 (not a clinical review)

Every tool was opened in a browser (1280 px and 390 px) and each drawing, chart and animation was compared by an AI
reviewer with what standard references say (the reviewer's own knowledge of them; no source document was opened), and
the drawings found wrong, misleading or too crude to teach from were redrawn. What changed is in the commit messages of
2026-12-27 and in `GRAPHICS_PARITY_MATRIX.md`. **Nobody qualified has looked at the result.** The reviewers flagged
these points as ones they could not settle; a clinician should decide each:

- Burn chart (M25): how each rule-of-nines area is split into the tool's sub-regions (the 9s are standard, the splits
  are the tool's own); a palm patch drawn as about 1 %.
- Skin lesions (M27) and wound staging (M26): the colours used for redness on darker skin; the depth at which a blister
  is drawn to split (within or below the epidermis); the deep-tissue-injury zone drawn widest at the muscle–bone
  interface.
- Dermatome map (M12): one scheme is used throughout (ISNCSCI key sensory points); the L4 / L5 boundary at the big toe
  and the simplified buttock and saddle rings differ between published maps.
- Stroke views (M11): where the ACA / MCA / PCA territory borders are drawn; the size of the internal capsule and
  brainstem marks.
- Pupils (M10): the timing of the drawn light response.
- Neuromuscular junction (M21): the direction and size of the sodium and potassium arrows at the end plate.
- Rhabdomyolysis chart (M20): the rate at which CK falls (already listed above).
- Lung sounds (respiratory): the lobe outlines come from standard surface markings (lower border at the 6th, 8th and
  10th ribs; oblique fissure from T3 to the 6th rib; horizontal fissure at the 4th costal cartilage) written from
  memory and are right to about one rib; which lobe lies under the "middle zone" at the back.
- Oxygen devices (respiratory): the valve flaps drawn on the non-rebreather mask; the proportions of each device.
- Abdominal map (M18): the kidneys are listed under the regions of their surface projection (upper lumbar and
  hypochondriac); the exact course of the transpyloric, subcostal and transtubercular planes on the drawn trunk.
- Blood film (M37): each white cell's drawn size (books differ by a few micrometres); the basophil's nucleus.
- Blood typing (M39): reagent dye colours (anti-A blue, anti-B yellow, anti-D clear) as "the usual convention".
- Coagulation (M38): where the antithrombin brake is drawn to act.
- Nephron (M13): "about 4 × plasma" at the papillary tip; where thin limbs change to thick.
- Fluid compartments (M14): plasma drawn as a quarter of extracellular fluid (3.5 L in a 70 kg adult; many texts say 3 L).
- Urinalysis (M15): pad colours and the pad order are those of one common ten-pad strip and are schematic; the sediment
  sketches (14) are shape reminders, not to scale.
- DKA charts (M30): the 3 mOsm/kg per hour limit line and the glucose target band (already listed above).
- Hormone axis (M29): the log-linear pituitary response line drawn on the map (ACTH–cortisol as well as TSH–free T4).
- Antibody and vaccine lab (M32): the booster peak is drawn only a little higher than the first response (about 2.5
  against 2.2 on a linear scale); the antibody class drawings (chains, J chain, secretory component; IgE without a hinge).
- Immune response timeline (M31): the days of the drawn peaks (IgM about day 13–14, IgG plateau by about day 21).
- Sepsis screening trainer (M33): no drawings; tables read against SIRS, qSOFA and NEWS2 and left unchanged; whether
  lactate thresholds should be taught as rules.
- Fetal monitoring (M36): the grid is the North American paper (30–240 beats per minute, 3 cm per minute); the height
  and divisions of the contraction channel on real paper.
- Menstrual cycle (M34): the relative heights of the mid-cycle FSH rise and the luteal estradiol rise; the hCG rise
  rate; the redrawn ovary and lining.
- Pregnancy timeline (M35): the new fundal-height drawing (pubic symphysis about week 12, umbilicus 20, xiphoid 36,
  about 1 cm per week from 20 to 36; 20 cm and 36 cm are teaching approximations); the term bands (ACOG 2013).

**Heart module (CardioSim, released), same pass.** Checked and left unchanged: 12-lead paper and calibration, lead
derivations, electrode sites and colours, every rhythm profile against its definition, the Wiggers curves and loop, the
conduction and activation views, the 17-segment map, the C-arm diagrams and 24 of the 114 angiogram captions (the other
90 were not viewed). Corrected: the valve seen from the front of the cut-open heart was tagged aortic and is the
pulmonary valve (tags, the red ejection stream and the atrial septum tags moved); pacing spikes missing on the bedside
monitor; SYNC markers drawn on torsades. For a cardiologist or anatomist:

- Cut-open heart: confirm the two valves on the specimen (the visible one in the root of the lilac pulmonary trunk; the
  aortic cusps behind the outflow tract beside the anterior mitral leaflet) and the new atrial septum and fossa ovalis
  positions; the IVC and pulmonary vein tags sit off their structures (`lib/anatomy/landmarks.ts`).
- Activation view (`lib/anatomy/activation.ts`): the sinus legend names the left atrial appendage as the latest atrial
  region while the map lights the left atrial roof and left pulmonary veins last; the RVOT PVC legend's "latest" region
  does not match the map.
- Conduction view: the His-to-ventricle interval is drawn at about 12–18 ms (clinically 35–55 ms).
- 17-segment map (`lib/anatomy/aha17.ts`): inferoseptal wall mapped to leads II, III, aVF.
- Monitor and defibrillator (`lib/sim/defib.ts`, `DefibPanel.tsx`): the "2025 AHA" cardioversion energies (AF 200 J or
  more, flutter 200 J, narrow regular and monomorphic VT 100 J); whether a real device marks some torsades complexes;
  non-capturing pacing spikes are drawn at 2.2 mV even at 0 mA and captured ones at 1.27 mV; the rate readout averages
  four beats (Mobitz II reads 64 for a true 60).
- ECG profiles (`lib/ecg/profiles.ts`): the ASD findings name a crochetage notch that is not drawn.
- Electrode lab (`components/ecg/TorsoModel.tsx`): the lead II and aVF lines run electrode to electrode, not along +60°
  and +90°.
- Cath images: `jr4-diagnostic-rca.jpg` ("LAO cranial") and `lm-rao-caudal.jpg` take their view names from the source
  captions. S2 splitting is not modelled.

### Anatomy models (body atlas)

From `review/AI_CHECK_anatomy_models.md` (automated orientation tests plus an AI read; **not an anatomical review**):
male model BodyParts3D 4.0 and female HRA united-female v1.10 pass orientation, laterality and head-to-foot order
tests. One label was fixed (the female dataset's single "Lymph node (one reference node …)").

**For a qualified anatomist:** part names against Terminologia Anatomica; part boundaries; relations between
neighbouring organs; laterality of paired structures; whether each simplification (triangle budgets in
`ANATOMY_ASSET_REGISTER.md`) keeps the shapes teachable; the two bodies are not a matched pair.

**Rebuilt 2026-12-27** (`ANATOMY_ASSET_REGISTER.md` §1; one body is shown, the female body was withdrawn on
2026-12-06): every one of the 2,230 drawn BodyParts3D elements is now filed by its own name and type (tendons,
ligaments, cartilage, teeth, heart valves, pulmonary and portal vessels became parts of their own, coloured by what
they are or carry); lung lobes and the spinal cord were added from a second donor (the Human Reference Atlas male,
built from the Visible Human Male) and reshaped by software to fit this body. For the anatomist, in addition to the
list above: (1) the fitted lungs — lobe shapes and fissures, the lower border one to two ribs higher than the textbook
surface marking (the body was imaged breathed out), a tenth of this body's own small airways ending just outside the
fitted lung surface, and a BodyParts3D bronchus that lies below its own diaphragm; (2) the fitted spinal cord — carried
level by level into this body's canal, ending at L2, joined to the medulla by software; (3) the vessel colours
(pulmonary arteries blue, pulmonary veins red, portal vein purple). Gaps listed on screen: no pleura, thyroid or
parathyroid glands, peripheral nerves, lymph nodes or vessels, pharynx, parotid gland, coccyx, ear ossicles or facial
muscles; no breast or female reproductive organs; children, pregnancy and variation are not shown. The CardioSim heart models' individual sources and licences are still
not itemised (owner action in `fix_list.md`).

## Curriculum backlog (concepts mentioned that have no page yet — left unlinked, never fake links)

Collected from the authors' hand-off notes; each becomes a page in the module named in `FULL_BODY_ROADMAP.md`. This list
predates the ten new body-system modules, many of which now have pages for these concepts: check the module before
writing a page. Each module's own hand-offs list further concepts with no page.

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

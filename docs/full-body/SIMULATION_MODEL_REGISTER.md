# Simulation model register

Every calculating model in the whole-body platform, what it computes, its constants and what it leaves out.
**Status of every model below: `draft` — simplified teaching model, not validated against patient data, not reviewed by a
clinician, not for patient care.** Each tool shows that banner on screen. CardioSim's own models (beat engine, ECG lead
maths, hemodynamics, case simulator) are documented in `heart-simulator/README.md` and are not repeated here.

Paths are relative to `heart-simulator/`. For M10 onwards the number after the test file is the count of `it(` / `test(`
calls in it. Every constant quoted is exported from (or written in) the model file, which is the authority if the two differ.

| # | Model | Code | Tests | Used by |
| --- | --- | --- | --- | --- |
| M1 | Blood-gas interpretation | `src/systems/respiratory/lib/abg.ts` | `tests/resp-abg.test.ts` | `tool.abg-trainer` |
| M2 | Lung-sound synthesis | `src/systems/respiratory/lib/lungSounds.ts` | `tests/resp-lung-sounds.test.ts` | `tool.lung-sounds` |
| M3 | One-compartment ventilator | `src/systems/respiratory/lib/ventilator.ts` | `tests/resp-ventilator.test.ts` (39) | `tool.ventilator-lab` |
| M4 | Forced-expiration (spirometry) curve | `src/systems/respiratory/lib/spirometry.ts` | `tests/resp-spirometry.test.ts` (22) | `tool.spirometry-lab` |
| M5 | Oxygen device blending | `src/systems/respiratory/lib/oxygen.ts` | `tests/resp-oxygen.test.ts` (18) | `tool.oxygen-delivery` |
| M6 | Lab unit conversion | `src/platform/labs/units.ts` | `tests/lab-units.test.ts` | Lab Explorer, lab pages |
| M7 | Spaced repetition and progress | `src/platform/learning/progress.ts` | `tests/platform-progress.test.ts` | courses, quiz |
| M8 | Case scoring | `src/platform/learning/scoring.ts` | `tests/platform-scoring.test.ts` | case player |
| M9 | Multisystem flowchart layout | `src/platform/impact/layout.ts` | `tests/impact-layout.test.ts` | every condition page |
| M10 | GCS and pupil response | `src/systems/nervous/lib/gcsPupil.ts` | `tests/nervous-gcs-pupil.test.ts` (28) | `tool.gcs-pupil-trainer` |
| M11 | Stroke localization score | `src/systems/nervous/lib/strokeLocalization.ts` | `tests/nervous-stroke-localization.test.ts` (26) | `tool.stroke-localization-lab` |
| M12 | Dermatome, myotome and reflex lesion rules | `src/systems/nervous/lib/dermatomeReflex.ts` | `tests/nervous-dermatome-reflex.test.ts` (33) | `tool.dermatome-reflex-lab` |
| M13 | Nephron flow-through | `src/systems/renal/lib/nephronTransport.ts` | `tests/renal-nephron-transport.test.ts` (29) | `tool.nephron-transport-lab` |
| M14 | Two-compartment water and sodium | `src/systems/renal/lib/fluidSodium.ts` | `tests/renal-fluid-sodium.test.ts` (21) | `tool.fluid-sodium-lab` |
| M15 | Urinalysis pattern rules | `src/systems/renal/lib/urinalysis.ts` | `tests/renal-urinalysis.test.ts` (32) | `tool.urinalysis-trainer` |
| M16 | Liver panel pattern rules | `src/systems/digestive/lib/liverPanel.ts` | `tests/digestive-liver-panel.test.ts` (32) | `tool.liver-panel-interpreter` |
| M17 | GI bleed blood-loss state | `src/systems/digestive/lib/giBleed.ts` | `tests/digestive-gi-bleed.test.ts` (31) | `tool.gi-bleed-triage` |
| M18 | Abdominal pain region table | `src/systems/digestive/lib/abdominalPain.ts` | `tests/digestive-abdominal-pain.test.ts` (33) | `tool.abdominal-pain-map` |
| M19 | Movement-to-muscle table and pose | `src/systems/muscular/lib/muscleAction.ts` | `tests/muscular-muscle-action.test.ts` (31) | `tool.muscle-action-explorer` |
| M20 | Rhabdomyolysis trends | `src/systems/muscular/lib/rhabdoCk.ts` | `tests/muscular-rhabdo-ck.test.ts` (31) | `tool.rhabdo-ck-trends` |
| M21 | Neuromuscular junction transmission | `src/systems/muscular/lib/neuromuscularJunction.ts` | `tests/muscular-neuromuscular-junction.test.ts` (24) | `tool.neuromuscular-junction-lab` |
| M22 | Fracture drawing and description | `src/systems/skeletal/lib/fractureDescription.ts` | `tests/skeletal-fracture-description.test.ts` (31) | `tool.fracture-description-trainer` |
| M23 | Limb neurovascular exam | `src/systems/skeletal/lib/neurovascularExam.ts` | `tests/skeletal-neurovascular-exam.test.ts` (34) | `tool.neurovascular-exam-trainer` |
| M24 | Bone remodeling balance | `src/systems/skeletal/lib/boneRemodeling.ts` | `tests/skeletal-bone-remodeling.test.ts` (32) | `tool.bone-remodeling-lab` |
| M25 | Burn surface area (rule of nines) | `src/systems/integumentary/lib/burnSurfaceArea.ts` | `tests/integumentary-burn-surface-area.test.ts` (27) | `tool.burn-surface-area-trainer` |
| M26 | Pressure-injury staging rule | `src/systems/integumentary/lib/woundStaging.ts` | `tests/integumentary-wound-staging.test.ts` (32) | `tool.wound-staging-trainer` |
| M27 | Skin lesion vocabulary | `src/systems/integumentary/lib/skinLesion.ts` | `tests/integumentary-skin-lesion.test.ts` (33) | `tool.skin-lesion-describer` |
| M28 | Glucose–insulin day | `src/systems/endocrine/lib/glucoseInsulin.ts` | `tests/endocrine-glucose-insulin.test.ts` (23) | `tool.glucose-insulin-lab` |
| M29 | Hormone axis feedback (thyroid, cortisol) | `src/systems/endocrine/lib/thyroidAxis.ts` | `tests/endocrine-thyroid-axis.test.ts` (31) | `tool.thyroid-axis-lab` |
| M30 | Diabetic ketoacidosis course | `src/systems/endocrine/lib/dka.ts` | `tests/endocrine-dka.test.ts` (29) | `tool.dka-trainer` |
| M31 | Immune response timeline | `src/systems/lymphatic-immune/lib/immuneResponse.ts` | `tests/lymphatic-immune-immune-response.test.ts` (24) | `tool.immune-response-timeline` |
| M32 | Antibody, vaccine and herd protection | `src/systems/lymphatic-immune/lib/antibodyVaccine.ts` | `tests/lymphatic-immune-antibody-vaccine.test.ts` (31) | `tool.antibody-vaccine-lab` |
| M33 | Sepsis screening rules (SIRS, qSOFA, NEWS2) | `src/systems/lymphatic-immune/lib/sepsisScreening.ts` | `tests/lymphatic-immune-sepsis-screening.test.ts` (30) | `tool.sepsis-screening-trainer` |
| M34 | Menstrual cycle hormones | `src/systems/reproductive/lib/menstrualCycle.ts` | `tests/reproductive-menstrual-cycle.test.ts` (35) | `tool.menstrual-cycle-lab` |
| M35 | Pregnancy timeline trends | `src/systems/reproductive/lib/pregnancyTimeline.ts` | `tests/reproductive-pregnancy-timeline.test.ts` (27) | `tool.pregnancy-timeline` |
| M36 | Fetal heart rate strip | `src/systems/reproductive/lib/fetalMonitoring.ts` | `tests/reproductive-fetal-monitoring.test.ts` (24) | `tool.fetal-monitoring-trainer` |
| M37 | CBC and blood film patterns | `src/systems/hematology-labs/lib/cbcSmear.ts` | `tests/hematology-labs-cbc-smear.test.ts` (34) | `tool.cbc-smear-trainer` |
| M38 | Coagulation test directions | `src/systems/hematology-labs/lib/coagulationCascade.ts` | `tests/hematology-labs-coagulation-cascade.test.ts` (26) | `tool.coagulation-cascade-lab` |
| M39 | ABO / RhD grouping and compatibility | `src/systems/hematology-labs/lib/bloodTyping.ts` | `tests/hematology-labs-blood-typing.test.ts` (40) | `tool.blood-typing-trainer` |

## M1. Blood-gas interpretation

Bedside rules of thumb assuming one steady disorder, sea level and an adult. Constants live in `ABG_CONSTANTS`.

- **Internal consistency:** Henderson–Hasselbalch, pK 6.1, CO2 solubility 0.03; the pH may differ by 0.03 before the
  numbers "do not fit together" (the interpretation then stops).
- **Compensation:** Winters' formula (1.5 × HCO3 + 8, ± 2 mmHg); metabolic alkalosis 0.7 mmHg per mEq/L (± 5, ceiling 55);
  respiratory acidosis 1 (acute) or 3.5–4 (chronic) mEq/L per 10 mmHg; respiratory alkalosis 2 (acute) or 4–5 (chronic);
  tolerance ± 2 mEq/L.
- **Anion gap:** Na − Cl − HCO3 (no potassium), + 2.5 per 1 g/dL albumin below 4. Delta ratio (gap − 12) / (24 − HCO3);
  below 0.8 or above 2 suggests a second metabolic process.
- **Oxygenation:** alveolar gas equation at 760 mmHg, water vapour 47, respiratory quotient 0.8; expected A–a gradient on
  room air age / 4 + 4 (15 when age is unknown); PaO2/FiO2 bands 300 / 200 / 100.
- **Reference intervals** are the illustrative ones of the lab catalog (a test checks they agree).
- **Left out:** altitude, temperature correction, mixed venous gases, Stewart approach, children, pregnancy.
- 25 synthetic cases; answers are never stored, the engine is asked.

## M2. Lung-sound synthesis

Sounds are **synthesized, not recorded**, with the Web Audio API from the table `ACOUSTICS`. Nobody has listened to the
output critically yet. Bands and timings are listed in `CLINICAL_REVIEW_QUEUE.md` §D1 (vesicular 150–500 Hz, shifted up
from the textbook 100–400 Hz for small speakers; wheeze 440→400 Hz; fine crackles ~650 Hz, 5 ms; and so on). Every sound
has a diagram and a text description, so the tool works without audio.

## M3. One-compartment ventilator

- **Equation of motion:** `Paw + Pmus = flow × R + V / C`, V above the relaxed volume. Backward Euler, 5 ms step.
- **Modes:** volume control (square flow), pressure control and pressure support (machine flow capped at 3 L/s; support
  cycles off at 25 % of peak flow, 0.2–3 s, no backup rate). Trigger: effort in excess of recoil ≥ sensitivity, at least
  0.25 s into expiration. Expiration is passive through the expiratory resistance to an ideal PEEP valve.
- **Derived:** plateau and total PEEP from inspiratory / expiratory holds; auto-PEEP = max(0, V_end-exp / C − PEEP); time
  constant R × C (three for about 95 % emptying); alveolar ventilation (VT − dead space) × rate with dead space 2.2 mL/kg
  predicted body weight, compared with a reference 60 mL/kg/min. Only the **direction** of PaCO2 change is shown, never a
  number. **Oxygenation is not calculated.**
- **Presets (70 kg predicted weight, illustrative):** normal C 60 mL/cmH2O, R 8; ARDS C 25, R 10; asthma / COPD C 60,
  R 20 in / 30 out.
- **Faults:** bronchospasm R × 3, secretions R × 2.5, kinked tube R × 4, pulmonary edema C × 0.5, pneumothorax C × 0.45,
  right main-stem C × 0.55 and R × 1.3, leak 0.02 L/s/cmH2O, disconnection.
- **Alarm defaults:** high pressure 40, low pressure 5, low exhaled volume 250 mL, low minute ventilation 3 L/min, high
  rate 35, apnea 20 s; auto-PEEP and leak advisories (a real machine may not give these).
- **Left out:** more than one lung compartment, non-linear compliance, flow limitation and airway collapse, gas exchange,
  hemodynamics. The high-pressure limit only alarms (a real ventilator ends the breath there); volume control does not
  compensate for a leak.

## M4. Forced-expiration curve

- Expiratory flow = FVC × min(cap, rise(v) × D(r)) × notch(v), with v the exhaled fraction and r = 1 − v;
  D(r) = (1/τ)·r^0.8·((1 − s) + s·r²) + p·r^12 (s = "scooping"). τ is solved by bisection so the volume at 1 s equals the
  FEV1 asked for; a spike term or a cap makes the peak flow match. Inspiratory limb −min(limit, PIF × √(4v(1 − v))).
- Artefacts: slow start, cough notch, early stop. Blows longer than 15 s are cut there.
- `feasible` is false when the requested FVC, FEV1 and peak flow cannot belong to one blow in this model; the screen says so.
- **Predicted values are an illustrative 24-cell table** (sex × height band × age band), not a reference equation; lower
  limits are simplified to 0.8 × predicted (volumes) and predicted ratio − 0.10. The fixed 0.70 ratio is reported beside it.
- Time zero is the start of the modelled blow, not back-extrapolated.

## M5. Oxygen device blending

- FiO2 = (O2 flow × 1.0 + entrained air × 0.21) / inspiratory flow, clamped 0.21–1.0. Low-flow devices use a "reservoir
  gain" and a ceiling: cannula 1 / 0.50, simple mask 1.3 / 0.60, non-rebreather 3 / 0.90. Venturi = valve setting.
  High-flow nasal = set fraction diluted when the patient's inspiratory flow exceeds the gas flow. Closed systems = set
  fraction. The displayed range is the model value ± 0.03 (an arbitrary margin).
- The device suggestion is a fixed rule ladder, not a protocol. No drug doses appear (a test enforces it).

## M6–M9. Platform rules

- **M6 units:** linear factor conversions between conventional and SI units from each catalog entry; tests where no
  linear conversion exists carry a stated reason instead.
- **M7 spaced repetition:** wrong answer due after 10 minutes or 3 other answers; right answer due after 1 day, doubling
  with each right answer in a row up to 64 days. Progress is stored only on the device
  (`localStorage['cardiosim.platform.progress.v1']`).
- **M8 case scoring:** best 100, acceptable 60, poor 20, harmful 0 points per decision, averaged; a choice outside the
  chosen role's usual scope counts as poor (or harmful if it is). Option quality is an authored judgment, see the review queue.
- **M9 flowchart layout:** deterministic layered layout; no medical meaning.

## Nervous system tools (M10–M12)

None of the three libs cites a guideline; M11 cites only `src.openstax-ap2e`. None of the tools was opened in a browser
by its author.

### M10. GCS and pupil response

Scoring tables plus a drawn pupil. Assumes an adult scale, the best response counts, and findings are given cleanly.

- **GCS:** eye 1–4, verbal 1–5, motor 1–6 (`GCS_MAX`), total 3–15. A part recorded "not testable" (NT) gives no total.
  Head-injury bands 13–15 / 9–12 / 3–8 are shown as "commonly described as", never as an instruction.
- **Pupils:** size clamped 1–9 mm; normal at rest 2–5 mm; pinpoint below 2; dilated from 6; unequal from a 1 mm
  difference. Light shrinks a brisk pupil by 40 % in 250 ms, a sluggish one by 20 % in 1600 ms; 0.3 mm is the smallest
  visible change. Five named patterns (normal, sluggish, pinpoint, one or both fixed and dilated); anything else "other".
- Content: 11 scoring cases, 8 scoring traps, 7 pupil drills; tally in `localStorage['cardiosim.nervous.gcsPupil']`.
- **Left out:** afferent pupil defects, pupil shape, near response, eye movements, ambient light, age, drug effects, the
  children's scale, GCS-P.
- **Review:** NT handling ("1T" only mentioned); pupil cut-offs and constriction fractions are teaching choices; the
  post-arrest vignette scores verbal NT with a supraglottic airway; the bilateral fixed-dilated pattern was added beyond
  the brief; no source is cited (the author suggests the original GCS papers, not yet checked).

### M11. Stroke localization score

An additive rule score. Findings (weak side and pattern, sensory side, crossed signs, speech, vision, neglect, ataxia,
vertigo) are scored against every candidate lesion = 6 territories (MCA, ACA, PCA, lacunar, brainstem, cerebellar) × side.
Assumes one lesion in a textbook territory, language in the left hemisphere and neglect from the right.

- 45 rules (`LOCALIZATION_RULES`), each worth −4 to +6 points; a candidate's score is the sum of its matching rules. A
  one-sided brainstem candidate with no lateralising rule loses 1 (`UNLATERALISED_BRAINSTEM_PENALTY`).
- The top candidate is "confident" only at a score ≥ 4 (`MIN_CONFIDENT_SCORE`) and ≥ 2 ahead of the runner-up
  (`MIN_CONFIDENT_MARGIN`); otherwise "unclear". Contradictory findings raise plain-language warnings.
- Content: 12 practice cases, 5 stroke mimics. A test checks no text mentions thrombolysis, thrombectomy or doses.
- **Left out:** variant anatomy, watershed, multiple or carotid strokes, ischemia vs hemorrhage vs mimic, severity, time
  course, gaze, level of consciousness, stroke-scale scores, every treatment or eligibility question.
- **Review:** the rule weights are unsourced teaching weights; lacunar territory drawn as a dashed deep circle.

### M12. Dermatome, myotome and reflex lesion rules

A rule model mapping one lesion to the findings on both sides. Segments are cord segments C2–S5 (29; C1 left out); the
tables follow the commonly taught key sensory point / key muscle scheme.

- **Lesions:** complete cord lesion (loss at and below the level, lower motor neuron signs at it, upper motor neuron signs
  below, optional acute "spinal shock" phase); hemisection (Brown-Séquard: pain and temperature lost on the other side
  from 2 segments below, `SPINOTHALAMIC_CROSSING_OFFSET`); single root (sensation reduced, not lost); length-dependent
  neuropathy in 3 grades (stocking then glove, ankle reflex first).
- **Reflex roots:** biceps C5–6, brachioradialis C5–6, triceps C7–8, knee L3–4, ankle S1–2; plantar arc taken as S1.
  Phrenic C3–C5; autonomic risk level T6; sacral autonomic S2–S4.
- Content: 11 quiz cases. The map is a schematic of one scheme (`VARIATION_NOTE`).
- **Left out:** C1, the face, incomplete / central / anterior cord syndromes, conus and cauda equina, vertebral vs cord
  level, light touch, superficial reflexes, graded power, sacral sparing.
- **Review:** triceps and knee root ranges vary by source; posterior leg and buttock dermatomes simplified; spinal shock
  is also applied to hemisection; the neuropathy grades are invented teaching steps.

## Renal tools (M13–M15)

None of the three libs cites a source id.

### M13. Nephron flow-through

A qualitative steady-state model of one "average" nephron, in teaching units. Filtrate starts as 100 units of sodium and
water (`FILTERED_LOAD`), scaled by perfusion (`GFR_FACTOR` 1 / 0.85 / 0.5). Each segment reabsorbs a fraction of what
reaches it, up to a capacity, so a blocked segment overloads the next ones.

- **Fractions:** proximal tubule 0.67 / 0.72 / 0.80 by perfusion (water follows); loop 0.75 (blocked 0.3, capacity 34);
  distal tubule 0.6 (blocked 0.1, capacity 8); collecting duct 0.3 / 0.65 / 0.9 by aldosterone (capacity 1.5 / 3.5 / 5),
  ENaC block × 0.3. Carbonic anhydrase, SGLT2 and osmotic diuretics cut proximal reabsorption by 0.05 / 0.03 / 0.07.
- **Concentration:** medulla up to 4 × plasma (thick-limb activity squared, osmotic washout 0.6); final concentration =
  start + ADH permeability (0.03 / 0.5 / 1) × (medulla − start). Urine volume = solute left / final concentration.
- **Potassium and acid** secretion scale with collecting-duct sodium reabsorption (exponents 0.6, plus 0.4 on delivery for
  potassium) and aldosterone (acid factor 0.8 / 1 / 1.2). Low perfusion raises aldosterone and ADH by 0.5 / 1 step.
- Trend arrows at ratios 1.1 and 2.5; urine "isotonic" between 0.75 and 1.35 × plasma. 7 diuretic classes, 6 presets.
- **Left out** (`NEPHRON_MODEL_OMISSIONS`): every patient value and dose, time course and diuretic braking, aldosterone
  escape, pressure natriuresis, ANP, tubuloglomerular feedback, Ca / Mg / phosphate / urea, intake and thirst, kidney disease.
- **Review:** marked low perfusion shows acid excretion falling (ignores contraction alkalosis); ENaC and aldosterone
  blockers roughly double sodium loss while the text calls the effect small; SGLT2 inhibitors listed among diuretics.

### M14. Two-compartment water and sodium

Water moves freely between intracellular (ICF) and extracellular (ECF) fluid until both have the same osmolality; each
holds a fixed stock of effective solute. Events add or remove water and ECF solute only; ICF solute never changes.
Serum sodium = osmolality × 140 / 290, so the model's tonicity label always follows its sodium label.

- **Baseline:** 70 kg, 42 L water, ICF 2/3, plasma 1/4 of ECF, 290 mOsm/kg, sodium 140 mmol/L.
- **Fluids (mOsm/L):** body fluid 290, 0.9 % saline 308, 0.45 % saline 154, 3 % saline 1026. Steps of 1 L (hypertonic
  0.25 L); ADH-driven natriuresis removes 100 mOsm per step (illustrative).
- **Bands:** sodium 135–145, osmolality 275–295; ECF change mild ± 5 %, marked ± 15 %; ICF change notable ± 3 %. Steps that
  would leave 0.7–1.3 × baseline water or 245–335 mOsm/kg are refused.
- Content: 8 hyponatremia sorting scenarios (measured osmolality can differ from the model's).
- **Left out:** kidneys, thirst, time course; glucose, urea, potassium shifts, pseudohyponatremia; Starling forces,
  albumin, colloids, third spacing; the real salt content of losses; brain adaptation and correction-rate risk; body size.
- **Review:** steps in litres (labelled not clinical volumes); vomiting and diarrhea treated as isotonic loss; urine
  sodium / osmolality only as low / high words; pseudohyponatremia depends on the analyzer; the primary-polydipsia replay
  uses 2 water steps.

### M15. Urinalysis pattern rules

A synthetic 10-pad dipstick (schematic colours, every pad labelled in words) and a microscopy report, named by the first of
11 ordered rules that fits: contaminated (many squamous cells) → pigment without red cells → glomerular bleeding → tubular
injury → infection pattern → sterile pyuria → non-glomerular bleeding → heavy proteinuria → ketonuria → concentrated →
unremarkable. Mixed pictures take the first rule.

- **Cut-offs:** red cells above 3 / hpf and white cells above 5 / hpf are raised; blood pad 2+ or more without raised red
  cells = pigment; protein 3+ = heavy (1+ is abnormal, trace is not); ketones from "small"; specific gravity ≥ 1.025 =
  concentrated; 1.010 quoted as isosthenuria.
- Content: 14 synthetic cases, each with a trap answer; record in `localStorage['cardiosim.renal.urinalysis']`.
- **Left out:** colour and clarity, read timing, culture, quantified protein, sex and age limits, mixed patterns.
- **Review:** cell-count cut-offs; trace protein not abnormal; "nitrite needs hours"; false-positive and false-negative
  lists per pad; the sterile-pyuria rule ignores leukocyte esterase; a catheter-bacteriuria case is labelled infection
  pattern with a caveat; ketonuria from "small".

## Digestive tools (M16–M18)

### M16. Liver panel pattern rules

The learner sets AST, ALT, ALP, GGT and bilirubin as multiples of an illustrative upper limit, plus albumin and INR. Two
separate answers: the enzyme pattern, and whether synthetic function is abnormal. A pattern narrows causes; it is not a
diagnosis.

- **Illustrative limits:** AST 40, ALT 40, ALP 130, GGT 60 U/L; bilirubin 1.2 mg/dL; albumin low below 3.5 g/dL; INR
  raised above 1.2. "Raised" = above 1 × the limit.
- **Rules in order:** aminotransferase raised without ALP → hepatocellular; ALP without aminotransferase → cholestatic,
  or "isolated ALP" when GGT and bilirubin are normal; both raised → R = ALT multiple ÷ ALP multiple, ≥ 5 hepatocellular,
  ≤ 2 cholestatic, between mixed; bilirubin alone → isolated hyperbilirubinemia.
- **Flags:** aminotransferase grade < 5 / 5–15 / > 15 × limit; AST:ALT ≥ 2; INR ≥ 1.5 with injury → acute liver failure
  warning; visible jaundice above 2.5 mg/dL. 12 synthetic cases. Sources: `src.tietz`, `src.alf-acg-2023`, `src.openstax-ap2e`.
- **Left out:** absolute-unit input, sex and age limits, direct bilirubin, trends, platelets, CK / LDH, viral and
  autoimmune tests, imaging, MELD / Child-Pugh / FIB-4, drug causality, pregnancy, children, treatment.
- **Review:** the R factor and grade bands follow the usual liver-chemistry teaching, but no source for them is in the
  register; an AST-only rise is labelled hepatocellular; AST:ALT wording; albumin half-life statement.

### M17. GI bleed blood-loss state

One number drives everything: effective loss = blood lost − blood replaced, as % of circulating volume. Steps of 5 minutes,
6 steps per run, one action per step (a game rule; real teams act in parallel). Not a risk score; no transfusion volumes,
thresholds or doses.

- **Course:** an uncontrolled bleed adds the scenario's rate each step, multiplied by its decay; blood runs only with both
  access and blood chosen (+5 % per step); endoscopy stops the bleed 2 steps later (1 sooner with senior help); an
  unprotected at-risk airway aspirates after 2 steps (SpO2 97 → 88). Loss ≥ 45 % ends the run as a collapse.
- **Vital signs** are piecewise linear in loss, with bands < 15 / 15–30 / ≥ 30 % (drowsy from 40 %): heart rate 72 +
  1.7 per % (max 150; beta-blocked 60 + 0.45, max 88); systolic falls 0.2 / 0.8 / 3 mmHg per % across the bands (floor
  40); respiratory rate 14 + 0.45 per %.
- **Hemoglobin** = baseline × (1 − loss × dilution), dilution rising linearly to complete at 24 h.
- Content: 5 scenarios (ulcer with normal Hb, massive variceal, stable diverticular, beta-blocked, brisk upper bleed with
  red blood).
- **Left out:** IV fluids, drugs, clotting, re-bleeding, failed endoscopy, surgery and interventional radiology, urine
  output, transfusion volumes and thresholds.
- **Review:** linear Hb dilution; raised urea pointing to an upper source; over-transfusion in variceal bleeding;
  colonoscopy as non-emergency in a stable diverticular bleed; airway not first when the patient is not vomiting blood.

### M18. Abdominal pain region table

A lookup table, not a calculation: a 3 × 3 grid of named regions (column 0 is the patient's right), the organs under each,
the causes classically felt there, and referred-pain sites. A quadrant's list is the union of its two lateral regions.

- Content: 9 cause groups, 39 causes (each in exactly one group), 17 organs, 6 referred sites, 14 vignettes; the quiz asks
  for the cause group (4 choices), never a diagnosis.
- Every list is labelled "differentials to consider"; no source id is cited.
- **Left out:** probabilities, age / sex / pregnancy modifiers, variation in organ position, atypical presentations,
  children, examination and tests.
- **Review:** quadrant = union of two regions; mesenteric ischemia grouped as vascular; groin hernia grouping; pain types
  per region simplified.

## Muscular tools (M19–M21)

### M19. Movement-to-muscle table and pose

A table of 7 joints, 22 movements, 48 muscles (or groups) and 22 nerves: for each movement its prime movers and key
synergists; antagonists are derived as the prime movers of the opposite movement. Each muscle has one nerve and the root
levels commonly given. Concentric, isometric and eccentric work use the same prime movers.

- The stick figure is a drawing aid (segment lengths, two-angle linear interpolation, 2.2 s sweep); no forces, moment arms
  or real ranges of motion. Quiz: 8 questions, 4 options, seeded so a seed always gives the same quiz.
- Source: `src.openstax-ap2e` only.
- **Left out:** pronation and supination, fingers, thumb, toes, neck, jaw, scapular movements, hip rotation, trunk
  side-bending and rotation, position-dependent actions, two-joint effects, variation in nerve supply, force.
- **Review:** root levels vary between textbooks (superior gluteal L4–S1, flexor carpi ulnaris C7–C8, teres major C5–C6);
  "supraspinatus starts abduction" hedged; foot drop peroneal vs L5; iliopsoas as sole prime hip flexor; stabilisers
  illustrative.

### M20. Rhabdomyolysis trends

A deterministic model of a synthetic adult after muscle injury, 1-hour Euler steps to 120 h, in model units (no lab units),
showing direction and order of change. Never outputs a fluid rate, volume or urine-output target.

- **Injury:** exertional burden 1 at hour 0; crush 0.6 + 0.15 per hour compressed (short 2 h, prolonged 8 h); compartment
  syndrome +0.07 per hour from hour 8 until relief at 4 or 16 h. The trapped pool washes out at 0.01 / h compressed and
  0.12 / h perfused, so release gives a surge.
- **Blood:** CK enters via a tissue pool (0.05 / h), half-life 36 h, independent of the kidney; myoglobin half-life 3 h;
  potassium arrives with the flux and is cleared by filtration (0.25 / h) and cells (0.04 / h); calcium deposits in muscle
  and can overshoot on recovery. Fluids early (hour 1) or delayed (hour 18) refill the volume deficit (0.35 vs 0.02 / h).
- **Kidney:** tubular function falls with myoglobin (toxicity 0.09, worse with concentrated urine, less with fluids),
  recovers 0.006 / h; filtration = tubular function × (1 − 0.6 × deficit); creatinine gets extra load from muscle (1.5).
- Bands (model units): CK raised 0.05, marked 0.35, extreme 0.9; urine tea from 0.12, cola from 0.6. Sources:
  `src.rhabdo-2009`, `src.openstax-ap2e`; all timing and rate constants are round teaching figures, not sourced.
- **Left out:** size and sex, injury extent, acid–base, phosphate, uric acid, lactate, coagulation, temperature, drugs,
  pre-existing disease, potassium treatment, dialysis, amputation, bleeding.
- **Review:** calcium rebound tied to kidney injury; extra creatinine from muscle (debated); compartment onset fixed at
  8 h; the ECG note; a short-entrapment crush comes out milder than exertional injury by the constants.

### M21. Neuromuscular junction transmission

One average junction stands for the whole muscle; each stimulus of a train is worked out in order. Responses are fractions
of a healthy maximum. No doses; must not be used to judge reversal of a blocker or readiness for extubation.

- **Release:** fraction p = min(0.5, 0.25 × facilitation), facilitation = min(4, 1 + 1.2 × residual calcium), calcium decay
  τ 0.1 s; vesicle store refills with τ 0.6 s. **End-plate potential** = safety factor 4 × release × receptors ×
  (1 − competitive block) × (1 + 0.6 × lost cholinesterase). **Depolarisation block** grows from load 0.4 to 1.6.
  **Response** = (1 − block) × logistic around EPP 1 (spread 0.15).
- **Conditions** (mild / moderate / marked): myasthenia receptors × 0.38 / 0.33 / 0.27; Lambert-Eaton release × 0.24 /
  0.2 / 0.16; botulism sites × 0.7 / 0.5 / 0.15 and release × 0.45; organophosphate cholinesterase × 0.1 / 0.05 / 0.03;
  cholinesterase inhibitor × 0.4; non-depolarising block 0.66 / 0.74 / 0.82; depolarising load 0.7 / 1 / 1.5.
- **Protocols:** 3 Hz × 10, 30 Hz × 30, train-of-four 2 Hz × 4. Decrement significant at 10 %, increment at 100 %, TOF fade
  below ratio 0.9, response detectable from 0.05.
- **Left out:** real units, phase II block, temperature, post-tetanic count, double burst, fibre types, pharmacokinetics.
- **Review:** the 10 % decrement and 100 % increment cut-offs (labs vary; some use ~60 %); botulism vs Lambert-Eaton
  stated qualitatively.

## Skeletal tools (M22–M24)

### M22. Fracture drawing and description

Schematic long-bone fractures (flat outlines, not radiographs) are drawn from parameters, and the learner's six-field
description (site, pattern, displacement, angulated, shortened, open / closed) is compared field by field with them.

- Parameters: 5 bones, 4 sites, 7 patterns, displacement none / partial (0.4 width) / complete (1.15), angulation 0–40° in
  5° steps (visible from 5°), shortening shown as 16 drawing units. All are drawing constants, not clinical thresholds.
- Open or closed comes only from the written wound description. Content: 12 synthetic cases.
- Sources: `src.openstax-ap2e`, `src.atls-10` (vocabulary).
- **Left out** (`MODEL_LIMITS`): one generic bone, one flat view, rotation, measured displacement and angulation and their
  direction, growth-plate injuries, dislocations, classifications, open-fracture grading, neurovascular status.
- **Review:** mechanism-to-pattern statements simplified; tented skin scored closed with an urgency note; an oozing
  puncture scored open.

### M23. Limb neurovascular exam

Scripted findings, no physiology. A limb has a fixed list of 25 checks (pain, passive stretch, pulses, capillary refill,
colour and temperature, nerve sensation and movement). Each finding is flagged ok / soft / hard; any hard → "threatened",
else any soft → "at risk", else "intact". These labels are teaching words, not a validated triage scale.

- Capillary refill normal ≤ 2 s after a 5 s press. Score out of 100: checks 40 (in proportion), judgment 30 (15 for one
  level too cautious), next step 30 (15 for a reasonable one).
- Content: 6 cases over 14 time points; best scores in `localStorage['cardiosim.skeletal.neurovascularExam']`. No source id.
- **Left out:** Doppler, ankle-brachial index, compartment pressure, two-point discrimination, children, open wounds,
  polytrauma.
- **Review:** a stable nerve deficit with good perfusion labelled "at risk"; the refill cut-off; limb kept level with the
  heart in compartment syndrome; nerve recovery "days to weeks, or longer"; dorsalis pedis absent in "a minority".

### M24. Bone remodeling balance

Each setting multiplies a formation index and a resorption index (1.00 = the model's healthy adult); the difference
drives a relative "bone mass" (100 = the model's peak). Never outputs a density, T-score, Z-score, fracture risk or dose.

- **Age 20–90:** formation +0.1 at 20 tapering to 0 at 30; from 40 formation −0.03 and resorption +0.02 per decade.
- **Per step:** loading +0.1 formation and −0.03 resorption (disuse −0.08 / +0.15); estrogen lack +0.2 resorption and
  +0.08 formation; calcium / vitamin D lack +0.12 / −0.08; glucocorticoid −0.22 formation, +0.05 resorption;
  antiresorptive resorption × 0.6, formation × 0.85.
- **Mass:** changes 4 % per year per 1.00 imbalance, gains slowing toward 115, floor 40; 20-year projection. Balance band
  ± 0.02, imbalance moderate 0.1, large 0.25; turnover low < 0.85, high > 1.15. 7 presets.
- **Fracture healing:** soft callus from week 1, hard callus week 3, remodeling week 16. No source id; none of the numbers
  is fitted.
- **Left out:** bone density, fracture risk, personal history, PTH and calcium levels, anabolic drugs, cortical bone,
  site-specific healing.
- **Review:** "a tenth of the skeleton renewed each year"; cross-struts lost first; round healing weeks; NSAIDs and
  healing (debated); stacked presets fall steeply.

## Integumentary tools (M25–M27)

### M25. Burn surface area (rule of nines)

Adult rule of nines: head and neck 9, each arm 9, trunk front 18, back 18 (buttocks included), each leg 18, perineum 1.
Each area is split into sub-regions by a teaching split (one face of an arm 2 / 1.5 / 1 for upper arm / forearm / hand; of
a leg 4.5 / 3 / 1.5) that adds up to the rule but is not a Lund and Browder chart (the screen says so).

- A burn is a map of sub-regions with a depth and a fraction burned (half or all). Only partial- and full-thickness burns
  count toward the total; superficial redness does not. Patient's palm with fingers ≈ 1 %.
- Estimates within 2 points are "close", within 5 "near", beyond that "off". 6 practice cases.
- No fluid volume or rate arithmetic anywhere (a test checks names and text). Sources `src.burn-care-isbi-2016`,
  `src.atls-10` as background.
- **Left out:** children's proportions, body shape and obesity, superficial vs deep partial thickness, change in depth
  over the first days, inhalation injury, all fluid calculations.
- **Review:** the sub-region split itself; palm-with-fingers 1 % as a rough figure.

### M26. Pressure-injury staging rule

A simplification of the 2016 revised pressure-injury staging, applied to tidy synthetic findings: hidden base →
unstageable; persistent deep red / maroon / purple or blood blister → deep tissue injury; intact skin: serum blister →
stage 2, non-blanchable colour → stage 1; open skin: deepest tissue ever seen → dermis 2, fat 3, muscle or bone 4 (no
reverse staging). Only pressure (or pressure with shear) wounds are staged; 5 other wound types are named, not staged.

- Scoring per case: 2 for the classification (1 for naming the wrong non-pressure wound), 1 for the deepest tissue.
- Content: 16 staging cases, 4 prevention patients; layer thicknesses are schematic. Sources:
  `src.pressure-injury-staging-2016`, `src.pressure-injury-guideline-2019`, `src.openstax-ap2e`.
- **Left out:** fascia, tendon, ligament and cartilage (folded into muscle), mucosal and device-related injuries,
  differences between body sites, measurement, exudate, infection, risk scores, treatment.
- **Review:** the stage definitions are paraphrased from memory of the 2016 system and need checking against the text;
  diabetic foot ulcer keyed "not staged"; deep tissue injury accepts two tissue answers; stage 1 wording on dark skin; a
  stable heel eschar left in place.

### M27. Skin lesion vocabulary

Teaches words (macule, plaque, vesicle …), never diagnoses; nothing maps a described rash to a disease.

- Size words switch at 10 mm (`SIZE_CUTOFF_MM`; the 5 mm alternative is shown, not scored); petechiae up to 2 mm; a single
  wheal fades within 24 h.
- Four skin tones stand in for a continuous range, each with drawing colours for redness, pigment and blood in the skin.
  Glass pressure fades redness by 0.8 toward skin colour; blanching is reduced to three answers (fades / does not / not
  the useful test).
- Content: 14 lesions, 14 quiz items (term, distribution, blanching: 3 points each), sentence-building exercises. Source:
  `src.openstax-ap2e` only (no dermatology morphology text in the register).
- **Left out:** purpura and ecchymosis as terms, cyst, fissure, atrophy, lichenification, telangiectasia, scar,
  arrangement words, mucosa, children, causes.
- **Review:** size cut-offs vary (10 vs 5 mm; petechiae 2–4 mm); "blanches" items assume inflammatory erythema; wording
  for redness on darker skin is unsourced.

## Endocrine tools (M28–M30)

### M28. Glucose–insulin day

One glucose pool with four flows (gut, liver output, insulin-independent and insulin-dependent use), a pancreas that sets
insulin and glucagon from glucose, and fixed-shape teaching insulin profiles. 1-minute steps; the day repeats after 2
warm-up days. Hormones are relative to normal fasting (1 = fasting). Not a dosing calculator: no units, carbohydrate
amounts, correction factors or ratios.

- **Glucose:** set point 90 mg/dL; urine loss above 180; floor 20. Liver output falls 0.35 per unit insulin, rises 0.25
  per unit glucagon (and with stress and counter-regulation from 68 mg/dL).
- **Pancreas:** insulin secretion stops at 70 mg/dL, max 12 × fasting (5 when resistant), lag 12 min; glucagon 0.4–4 ×,
  lag 10 min. Insulin sensitivity 1 (resistant 0.4; stress −0.35; exercise +0.4 fading with a 240-min half-life).
- **Inputs:** meals 80 / 230 / 340 units, peak at 40 min over 6 h; rapid profile peaks at 60 min over 6 h; long profile
  ramps over 2 h to a plateau. Bands 70 (alert), 54 (significant), 180 (high after meal).
- 3 physiologies (normal, no insulin secretion, insulin resistance) and 9 presets. No source id.
- **Left out:** sensor delay, day-to-day variation, fat / protein / alcohol, ketones, potassium and acid–base (so it
  cannot show DKA), dawn rise, glycogen depletion.
- **Review:** the 70 / 54 bands and ~180 renal threshold as approximate; symptom wording; glucagon not suppressed without
  insulin; untreated no-insulin day settles at 300–500; the "picture of type 2 diabetes" label; a smaller after-meal insulin
  rise than real.

### M29. Hormone axis feedback (thyroid, cortisol)

A steady-state three-level loop in relative units (1 = middle of an illustrative interval), reporting low / within /
high only. The same equations serve the thyroid and the cortisol axis with different labels.

- level = gland output + hormone from outside; central drive = hypothalamic drive × min(60, e^(−8 × (level − set point)));
  trophic = min(pituitary ceiling, drive) + autonomous pituitary output; gland output saturates (half at trophic 1). The
  single steady state is found by bisection (0–10, 60 iterations).
- Illustrative intervals: trophic hormone 0.4–2.5 (log scale), gland hormone 0.8–1.2. Per-state parameters are exported.
- Content: 9 thyroid and 6 cortisol states. No source id.
- **Left out:** time course, rhythms and stress, T3 and T4-to-T3 conversion, binding proteins, assay interference,
  antibodies, hormone resistance, separate hypothalamic and pituitary feedback, pregnancy, children, all lab values.
- **Review:** non-thyroidal illness drawn as a lowered set point; "inappropriately normal" accepted for central failure
  and adenomas; the glucocorticoid state; feature lists uncited.

### M30. Diabetic ketoacidosis course

One step = 1 hour, up to 14 hours. Hidden state: glucose, ketones, potassium, volume deficit (0–1), chloride load from
saline, corrected sodium. Treatments are named as concepts only: no doses, rates or volumes.

- **Derived:** anion gap = 12 + 2.2 × ketones (the factor is invented to stand for unmeasured ketoacids); bicarbonate =
  24 − 2.2 × ketones − chloride load; PaCO2 by Winters' formula (full compensation assumed), pH by Henderson–Hasselbalch;
  sodium = corrected − 1.6 per 100 mg/dL glucose above 100; effective osmolality = 2 × Na + glucose / 18.
- **Hourly rates (all illustrative):** glucose −35 with fast fluids, −15 steady, −60 with insulin, +10 without; ketones
  −0.9 with insulin (× 0.75 while the trigger is untreated), +0.3 without; potassium −0.45 with insulin, +0.6 replaced.
- **Thresholds:** insulin held below K 3.5; no replacement above 5.0; glucose added at ≤ 250 (too early above 300);
  osmolality fall > 3 per hour flagged; resolved at ketones < 0.6 and pH ≥ 7.3 or HCO3 ≥ 18. Score starts at 100 with
  penalties of 15 / 6 for dangerous / cautioned choices.
- 3 scenarios (classic, low potassium, euglycemic). Sources `src.dka-consensus-2024`, `src.ada-standards` as background;
  the numbers are not taken from them.
- **Left out:** phosphate, magnesium, lactate, kidney function, body size, pregnancy, children, bicarbonate therapy,
  subcutaneous hand-over, chance.
- **Review:** every rate and the 2.2 gap factor; the thresholds against the consensus statement.

## Lymphatic and immune tools (M31–M33)

### M31. Immune response timeline

Seven state variables over 28 days, forward Euler (0.25 h steps), relative units: pathogen (logistic growth 0.12 / h,
killed by innate cells, T cells and antibody; cleared below 0.002), innate cells (τ 12 h), cytokines (τ 6 h), a two-step
antigen-presentation delay, T cells, IgM and IgG plasma-cell pools (IgG needs T-cell help), and memory.

- Kill rates: innate 0.105, T cell 0.13, antibody 0.3 (IgM at half potency; half of the antibody effect needs innate
  cells, the other half, standing for complement, does not). Antibody decay
  τ 170 h (IgM) and 730 h (IgG). Temperature = 37 + 3 × C² / (C² + 0.35²); fever from 38 °C.
- A scenario changes only host constants (seeds, delay, capacities, starting antibody): first exposure, re-exposure,
  vaccinated, absent spleen, neutropenia, T-cell deficiency. Memory responses are faster because they start bigger.
- Sources: `src.janeway-immunobiology`, `src.openstax-microbiology`, `src.openstax-ap2e`; constants hand-tuned.
- **Left out:** organism types, toxins, treatment, tissue damage, organ dysfunction, bloodstream infection.
- **Review:** IgG detectable about day 12 and clearance about day 10 are illustrative; asplenia shows only slower
  clearance; sterilising protection in the vaccinated host; neutropenia clearing untreated by about day 12 (unrealistic);
  T-cell deficiency as persistent low-grade infection; the 38 °C threshold is unsourced.

### M32. Antibody, vaccine and herd protection

Time is in arbitrary model units 0–100 (not days or months; not a schedule). Each antigen exposure is a pulse driving IgM
of roughly fixed size, IgG that is faster and larger with more memory, and memory and long-lived plasma cells. Antibody 1.0
is the lower edge of an illustrative protective band (1–2).

- Half-lives: IgM 0.8, IgG 3 (only the ratio is meant to be realistic), passive antibody = IgG, long-lived plasma cells
  150, memory 500. Lag 4 (naive) to 0.6 (full memory); memory multiplies IgG up to 1 + 6 times; passive dose peaks at 2.4.
- Five vaccine types (live attenuated, inactivated, subunit / conjugate, mRNA, toxoid) differ in strength and durability;
  7 presets.
- **Herd:** threshold = 1 − 1 / R0, R0 1.5–16 (default 4), on a 10 × 10 grid with 6 people who cannot be vaccinated.
- Sources: `src.janeway-immunobiology`, `src.openstax-microbiology`; every constant chosen for shape.
- **Left out:** real schedules and eligibility, host factors, product differences, T cells, IgA, affinity maturation,
  variants, adjuvants, adverse effects; the herd model assumes even mixing, all-or-nothing protection and no waning.
- **Review:** relative strength of the vaccine types (mRNA placement); passive antibody blunting only live vaccines; the
  live-vaccine caution; "IgG half-life about three weeks"; the named example vaccine per type.

### M33. Sepsis screening rules (SIRS, qSOFA, NEWS2)

Three published bedside rules applied to 9 synthetic patients, then a scripted judgment and first-hour priorities. No
antibiotic names, doses, fluid volumes, pressure targets or vasopressors (a test checks the text).

- **SIRS (1992):** temperature > 38 or < 36 °C; heart rate > 90; breathing > 20 or PaCO2 < 32 mmHg; white cells > 12 or
  < 4 ×10⁹/L or > 10 % immature; positive at 2. A missing value counts as not met (result marked incomplete).
- **qSOFA (`src.sepsis3-2016`):** respiratory rate ≥ 22, GCS < 15, systolic ≤ 100; positive at 2.
- **NEWS2 (2017):** band tables for breathing, SpO2 scales 1 and 2, systolic, pulse, temperature; oxygen +2, not alert +3;
  medium from 5, high from 7, any single parameter scoring 3 is a red flag. The trainer's own "flags" cut-off is ≥ 5 or a
  single 3 (`NEWS2_FLAG_AT`, not part of the published rule).
- Grading: 1 point per rule worked out fully, 2 for the judgment, 1 per priority handled right. Best points in
  `localStorage['cardiosim.lymphatic-immune.sepsisScreening']`. Sources: `src.sepsis3-2016`, `src.ssc-2021`.
- **Left out:** full SOFA, every treatment detail, time and trends (one snapshot), children, pregnancy and postpartum,
  other early-warning scores. The caught / missed counts are from nine cases written to make each rule fail; they are not
  sensitivity or specificity.
- **Review:** the SIRS and NEWS2 tables were written from memory and must be checked against the originals (neither is in
  the source register yet); qSOFA mentation as GCS < 15; scripted answers for the COPD, young-adult flu, immunosuppressed
  leg, neutropenic and post-surgical bleeding cases.

## Reproductive tools (M34–M36)

### M34. Menstrual cycle hormones

Hand-drawn curves (sums of Gaussian bumps) for FSH, LH, estradiol, progesterone and, in pregnancy, hCG, in relative
units 0–100 per hormone (heights are not comparable between hormones). Cycle length 21–35 days (default 28); luteal phase
fixed at 14, so ovulation = length − 14; menses 5 days.

- Peaks relative to ovulation: estradiol −2 days, LH −1, progesterone +7; FSH early bump on day 3. Curve shapes in
  `CURVE` (for example LH base 10, surge 88; progesterone luteal peak 90).
- Scenarios: typical, no ovulation (flat FSH / LH 12, estradiol 30 ± 6), combined contraception (all held 2–6),
  perimenopause (FSH × 2.5, LH × 1.6, progesterone peak × 0.65), early pregnancy (implantation 8 days after ovulation, hCG
  doubling every 2 days). Lining thickness 10 → 65 → 100 → 80 (relative).
- Positive feedback in the 3 days before ovulation; corpus luteum regresses from 10 days after; trend dead band 5. 10
  quiz prompts. Source `src.openstax-ap2e` for the general shapes; every number is the author's choice.
- **Left out:** concentrations and units, variation, variable luteal length, pulsatility, GnRH / inhibin / AMH /
  androgens / prolactin curves, temperature and mucus, any fertile window, causes of anovulation, contraceptive regimens,
  failing or ectopic pregnancy, perimenopausal irregularity.
- **Review:** estradiol and LH peak timing at whole-day resolution; implantation and hCG doubling figures; regression at
  10 days; contraception and pregnancy shown as full suppression of GnRH / FSH / LH.

### M35. Pregnancy timeline trends

Hand-set key points, joined by straight lines, for 13 trends from week 2 to 12 weeks after birth (birth drawn at 40).
Maternal trends (blood volume, cardiac output, heart rate, blood pressure, breathing, hemoglobin concentration, clotting
tendency, kidney filtration) are ranks −3 to +3 from the non-pregnant baseline; hormone trends (hCG, progesterone,
estrogens, placental lactogen, prolactin) are 0–3 of their own peak. No units, volumes or rates are computed.

- "Steady" below 0.04 steps per week; "at baseline" within 0.25; trimesters end at weeks 13 and 27.
- 10 fetal stages, 6 placental stages, 15 condition markers with a typical span. No dating, due date or personal input.
- Sources `src.williams-obstetrics`, `src.openstax-ap2e` as background; the lines are not fitted to data.
- **Left out:** individual variation, multiples, disease bending the lines, labour and the first postpartum days, preterm
  and post-term birth, position effects, component splits (systolic vs diastolic, plasma vs red cells), non-breastfeeding.
- **Review:** quoted magnitudes (blood volume +40–50 %, cardiac output +30–50 %, GFR +50 %); return of cardiac output after
  birth; the mid-pregnancy blood-pressure dip; hemoglobin nadir weeks 28–32; clotting peak and decay; marker spans
  (miscarriage to week 23, HELLP from 26, secondary hemorrhage to 12 weeks); the viability wording; trimester boundaries.

### M36. Fetal heart rate strip

A synthetic 10-minute strip (0.5 s samples) drawn from parameters, described one feature at a time (contractions,
baseline, variability, accelerations, decelerations). No overall category and no management (a test bans the words).
Definitions follow `src.fetal-monitoring-nichd-2008` as the author recalls it; `src.williams-obstetrics` for background.

- **Definitions:** baseline normal 110–160, read to 5 bpm; variability absent (< 0.5 in the model), minimal ≤ 5, moderate
  6–25, marked > 25; acceleration ≥ 15 bpm for ≥ 15 s (32 weeks on); abrupt = onset to nadir < 30 s; variable ≥ 15 bpm,
  15 s to < 2 min; prolonged 2–10 min; tachysystole > 5 contractions in 10 min.
- **Drawing choices:** variability amplitude 0 / 4 / 14 / 32 bpm; acceleration +20 bpm over 30 s (up to 3); contraction
  70 s, 60 units over a tone of 10, up to 7; early and late decelerations 20 bpm deep, late shifted 25 s; variable 30–40 bpm;
  prolonged 40 bpm for 180 s. 12 practice strips.
- **Left out:** signal loss, maternal pulse, mixed deceleration types, change over time, windows longer than 10 minutes,
  intermittent decelerations, sinusoidal pattern, twins, gestational-age adjustment, contraction strength.
- **Review:** every threshold against the 2008 paper (tachysystole averaging, accelerations before 32 weeks); simplified
  mechanism statements; "depth does not measure severity"; the maternal-pulse check in the bradycardia text; the shaded
  110–160 band.

## Hematology and lab tools (M37–M39)

### M37. CBC and blood film patterns

An ordered classifier on a synthetic CBC and a schematic film. Illustrative adult intervals, for example Hb F 12.0–16.0 /
M 13.5–17.5 g/dL, MCV 80–100 fL, WBC 4.0–11.0 and platelets 150–400 ×10⁹/L (`ANALYTES`). Derived: Hct = MCV × RBC / 10,
MCH = Hb / RBC × 10, MCHC = Hb / Hct × 100.

- **Order:** clumped platelets with a low count → spurious thrombocytopenia; agglutination or MCHC > 38 → spurious red
  cell indices; blasts ≥ 5 % → possible acute leukemia (a teaching threshold, not the diagnostic criterion); anemia +
  fragments + low platelets → microangiopathic; anemia + sickle cells / spherocytes / fragments → hemolysis; pancytopenia;
  anemia by MCV; left shift; isolated thrombocytopenia; normal; else unclassified.
- A shape is "present" from 3 % of cells; Mentzer cut-off 13 as a rough pointer. Film counts are exaggerated drawing
  constants. Scoring: key values, findings, pattern 3 points, tests. 14 cases.
- Background sources: `src.tietz`, `src.openstax-ap2e`, `src.iron-deficiency-bsg-2021`, `src.itp-ash-2019`,
  `src.ttp-isth-2020`, `src.sickle-cell-nhlbi-2014`; the numbers are not taken from them.
- **Left out:** age / pregnancy / ethnicity / altitude intervals, children, reticulocytes and other indices, delta checks,
  analyzer flags, mixed pictures, isolated high counts (lymphocytosis etc. are "unclassified"), real morphology.
- **Review:** plausibility of every interval; the 5 % blast threshold; hypersegmentation rule; Mentzer 13; cold agglutinin,
  TTP, sickle aplastic-crisis and iron-deficiency statements.

### M38. Coagulation test directions

A rule table on the test-tube (waterfall) model, not the cell-based model: 15 steps in 6 groups. Removing a part changes
the tests whose path contains it: PT reads tissue factor + VII, X, V, thrombin, fibrinogen; aPTT reads XII, XI, IX, VIII,
X, V, thrombin, fibrinogen; vitamin K dependent: VII, IX, X, prothrombin, proteins C and S.

- 22 interventions (12 parts, 7 drug classes, 3 clinical states); each gives a direction (normal, up, down, up-or-normal,
  down-or-normal) for PT/INR, aPTT, fibrinogen, platelets and D-dimer. Single-part rows are tested against the path rule;
  drug and state rows are hand-written.
- 10 quiz items, 4 options each, with distractors that could not give the same pattern. No numbers anywhere (tested).
  Sources `src.openstax-ap2e`, `src.tietz`.
- **Left out:** how low a factor must fall to change a test, reagent differences, mixing studies, thrombin time,
  anti-Xa and factor assays, inhibitors and lupus anticoagulant, antithrombin / protein C / S deficiency, combined
  abnormalities, time course, platelet function, sample problems, treatment.
- **Review:** direct thrombin and Xa inhibitor, heparin and LMWH rows; low fibrinogen and von Willebrand rows; DIC as the
  full acute pattern; liver disease (D-dimer, factor VIII, "rebalanced" hemostasis); tranexamic acid; factor XI and XII
  statements.

### M39. ABO / RhD grouping and compatibility

Set rules, not a simulation. Grouping: anti-A / anti-B / anti-D wells react when the antigen is present; reverse A and B
cells react with the antibodies a person has (anti-A / anti-B against the ABO antigen they lack; anti-D never "natural");
forward and reverse must agree or no group is given.

- **Red cells:** ABO-incompatible if the donor has A or B the recipient lacks; else RhD mismatch if D+ to D−; only
  "compatible" counts. **Plasma:** the mirror ABO rule, RhD ignored (AB universal). **Platelets:** identical >
  plasma-compatible > plasma-incompatible (the first two count). Emergency red cells: O− first; O+ only for someone who
  cannot become pregnant.
- Content: 8 samples, 8 recipients, 7 scenarios, a 6-step bedside check to put in order. Source `src.openstax-ap2e` only.
  A notice says it can never be used to select or check blood.
- **Left out:** other blood-group systems, antibody screen mechanics, weak / partial D, ABO subgroups, newborns, recent
  transfusion or transplant, reaction grading, electronic issue rules, special requirements, cryoprecipitate, emergency
  group A plasma or low-titre O whole blood, high-titre testing, volumes and thresholds, pediatric practice.
- **Review:** the platelet tier scheme; RhD for platelets; emergency O RhD positive ("many services", no age cut-off);
  RhD mismatch marked wrong for every D− recipient; bedside-check order; the crossmatch and two-sample statements.

## Validation status

No model has been compared with measured patient data, a commercial simulator or a reference implementation. Unit tests
check internal consistency (conservation, limits, agreement with the pages and the lab catalog) only. Clinical review
items are in `CLINICAL_REVIEW_QUEUE.md` §D.

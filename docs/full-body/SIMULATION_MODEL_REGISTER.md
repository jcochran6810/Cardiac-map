# Simulation model register

Every calculating model in the whole-body platform, what it computes, its constants and what it leaves out.
**Status of every model below: `draft` — simplified teaching model, not validated against patient data, not reviewed by a
clinician, not for patient care.** Each tool shows that banner on screen. CardioSim's own models (beat engine, ECG lead
maths, hemodynamics, case simulator) are documented in `heart-simulator/README.md` and are not repeated here.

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

## Validation status

No model has been compared with measured patient data, a commercial simulator or a reference implementation. Unit tests
check internal consistency (conservation, limits, agreement with the pages and the lab catalog) only. Clinical review
items are in `CLINICAL_REVIEW_QUEUE.md` §D.

# AI check — respiratory articles

**AI-assisted accuracy check, 2026-12-06 — not a clinical review; a qualified clinician must still review every page.**

No `review:` field was changed. Every page is still `review: 'draft'`.

## Scope and method

- **Pages read in full: 101** (the seven files in `heart-simulator/src/systems/respiratory/content/` hold 101 articles, not 100:
  anatomy 13, physiology 14, findings 15, conditions-a 14, conditions-b 13, procedures 18, devices-drugs 14).
- Each page was checked for: numbers, thresholds, doses, anatomy and mechanisms; agreement with the other respiratory pages;
  over-confident or unsafe wording; doses that should not be there; scope-of-practice statements; relation type and direction.
- Sources. PubMed was used to open the cited papers where it could. According to PubMed, the Berlin definition abstract
  ([PMID 22797452](https://doi.org/10.1001/jama.2012.5669)) gives mild 200 < PaO2/FiO2 ≤ 300, moderate 100 < PaO2/FiO2 ≤ 200 and
  severe ≤ 100 mmHg, which is what the pages say. Full text was available only for ATS/IDSA CAP
  ([PMID 31573350](https://doi.org/10.1164/rccm.201908-1581ST)), ATS/ERS spirometry
  ([PMID 31613151](https://doi.org/10.1164/rccm.201908-1590ST)) and WAO anaphylaxis
  ([PMID 33204386](https://doi.org/10.1016/j.waojou.2020.100472)).
  **The BTS oxygen guideline ([PMID 28507176](https://doi.org/10.1136/thoraxjnl-2016-209729)) and the BTS pleural guideline
  ([PMID 37433578](https://doi.org/10.1136/thorax-2022-219784)) could not be opened** (no abstract or full text through the tool);
  statements that rest on them were checked against established textbook knowledge only, and are marked so below.
- Checks after the edits: `npx vitest run tests/platform-content.test.ts tests/platform-links.test.ts` — 2 files passed
  (12 tests passed, 1 skipped); `npx tsc --noEmit` — no errors.

## Result

**2 fixed, 5 flagged for a clinician.** No wrong number, dose, anatomical level or threshold was found.

| Page id | Issue found | Severity | Action | Evidence |
| --- | --- | --- | --- | --- |
| `phys.control-of-breathing` | Overview said chemical drive "always wins in the end: no one can hold their breath until harm occurs". Over-absolute, and contradicted by the same page's own bullet on blackout after over-breathing before underwater breath-holding. | unsafe wording | **fixed:** "…but chemical drive always wins in the end: no one can hold their breath until harm occurs." → "…but in air chemical drive normally forces a breath before harm occurs. Over-breathing first, or breath-holding underwater, can defeat this safeguard." | established textbook knowledge (hypoxic blackout after hyperventilation) |
| `find.metabolic-alkalosis` | Relation to `cond.hypercapnic-respiratory-failure` was `suggests`. A metabolic alkalosis does not point to hypercapnic failure as its cause; the link (post-hypercapnic alkalosis after rapid correction) is an association. | minor (wrong relation type) | **fixed:** `suggests` → `associated-with` (context text unchanged) | established textbook knowledge |
| `find.metabolic-alkalosis` | Relation to `cond.cystic-fibrosis` is also `suggests` ("sweat salt loss with low chloride"). True as a mechanism, but metabolic alkalosis is a rare and non-specific pointer to cystic fibrosis in adults. | minor | **flagged for clinician:** decide whether `suggests` is too strong here (`associated-with` may fit better). Not changed, because the mechanism is correct and the choice is a judgment. | established textbook knowledge |
| `cond.asthma` | Oxygen target is 93–95% (two bullets), while `drug.oxygen`, `cond.pneumonia` and `cond.hypoxemic-respiratory-failure` give 94–98% for most adults. Both are real guideline figures (GINA for asthma, BTS for acutely ill adults), but a learner will see two different numbers. | inconsistent | **flagged for clinician:** choose one target for asthma or add a few words saying which guideline each comes from. Not changed, because neither number is wrong. | established textbook knowledge; BTS oxygen guideline could not be opened |
| `cond.anaphylaxis` | The page gives a dose: epinephrine 0.01 mg/kg of the 1 mg/mL solution IM, maximum 0.5 mg, auto-injector 0.3 mg, repeat every 5–15 minutes. This is the one dose the authoring guide allows, and it agrees with the WAO 2020 guidance as I know it; I did not re-read the full text line by line in this pass. | minor | **flagged for clinician:** confirm the dose line word for word against the cited source and against local protocol before it is shown as reviewed. Not changed. | PMID 33204386 (cited source); established textbook knowledge |
| `proc.chest-tube` | Indications list a chest tube for any pneumothorax that "occurs on a ventilator, or follows trauma". Small or occult traumatic pneumothoraces are often observed without a drain, including in some ventilated patients. | unsafe wording (over-broad) | **flagged for clinician:** consider "usually" or "per local protocol". Not changed, because practice differs between trauma systems. | established textbook knowledge; BTS pleural guideline could not be opened |
| `proc.bronchoscopy` | "pressures rise and delivered volume and PEEP can fall" (and the respiratory-therapist note "expect loss of PEEP"). A scope in the tube raises resistance and can raise trapped gas (auto-PEEP); set PEEP and volume fall mainly during suction through the scope. | minor | **flagged for clinician:** confirm the wording on PEEP. Not changed, because both effects occur and the right emphasis is a specialist call. | established textbook knowledge |

Also noted, not clinical: `cond.atelectasis` has `group: 'Sleep and ventilation'`, which looks like a grouping slip (it sits with
obstructive sleep apnea in the list). Left for the content lead.

## Authors' doubts (CLINICAL_REVIEW_QUEUE.md, sections C and C2) that were checked

These were compared with the cited sources where they could be opened, otherwise with established textbook knowledge, and
found consistent across pages. They still need a clinician's confirmation.

- Lung volumes (sum to about 6 L), anatomical dead space about 150 mL (about 2 mL/kg), alveolar gas equation examples,
  oxygen content arithmetic with 1.34 mL/g, carbon dioxide carriage shares.
- Compensation rules: acute and chronic respiratory acidosis and alkalosis coefficients, Winters' formula, 0.7 mmHg per mEq/L
  in metabolic alkalosis; the same figures appear on the physiology and findings pages.
- ARDS: Berlin grades and PEEP of at least 5 cmH2O (PMID 22797452); 6 mL/kg predicted body weight with the two
  predicted-body-weight formulas, plateau pressure 30 cmH2O or less, driving pressure below about 15 cmH2O, proning at
  PaO2/FiO2 below about 150 mmHg for 12 to 16 hours.
- Oxygen targets 94–98% and 88–92% (stated the same way on every page that gives them, apart from asthma, flagged above).
- Carbon monoxide: affinity about 200 to 250 times that of oxygen; half-life about 4 to 5 hours in air and about 1 to 1.5 hours
  on 100% oxygen.
- Sweat chloride 60 mmol/L or more; apnea–hypopnea index bands 5 / 15 / 30; hemothorax about 1,500 mL at insertion or about
  200 mL per hour; flail chest as three or more adjacent ribs each broken in two or more places.
- Procedures: cuff pressure 20 to 30 cmH2O; suction passes of about 10 to 15 seconds; thoracentesis and chest-drain volume
  limit of about 1.5 L; needle decompression sites (second space midclavicular, or fourth/fifth space just in front of the
  midaxillary line) and the safe triangle, which match the anatomy pages; spirometry repeatability within 0.15 L and
  bronchodilator response of 12% and 200 mL (PMID 31613151); one breath every 6 seconds for an adult with a pulse.
- Pneumonia: severe-CAP criteria, cultures and antigen tests, no routine anaerobic cover, corticosteroids not routine
  (PMID 31573350).
- Steroid course lengths (about 5 to 7 days asthma, about 5 days COPD), ipratropium onset and duration, device flows and
  oxygen fractions (all worded as approximate).

## Read and found no issue

Anatomy: `anat.upper-airway`, `anat.larynx`, `anat.trachea`, `anat.bronchial-tree`, `anat.lungs-and-lobes`, `anat.pleura`,
`anat.alveoli`, `anat.diaphragm`, `anat.respiratory-muscles`, `anat.chest-wall`, `anat.pulmonary-circulation`,
`anat.mediastinum`, `anat.respiratory-centers`

Physiology: `phys.ventilation`, `phys.lung-volumes`, `phys.compliance-and-resistance`, `phys.gas-diffusion`,
`phys.pulmonary-perfusion`, `phys.vq-matching`, `phys.dead-space`, `phys.shunt`, `phys.hypoxic-pulmonary-vasoconstriction`,
`phys.oxygen-transport`, `phys.co2-transport`, `phys.acid-base-balance`, `phys.respiratory-compensation`

Findings: `find.dyspnea`, `find.wheeze`, `find.stridor`, `find.crackles`, `find.tachypnea`, `find.kussmaul-breathing`,
`find.hemoptysis`, `find.accessory-muscle-use`, `find.hypoxemia`, `find.hypercapnia`, `find.cyanosis`,
`find.respiratory-acidosis`, `find.respiratory-alkalosis`, `find.metabolic-acidosis`

Conditions: `cond.copd`, `cond.pneumonia`, `cond.pneumothorax`, `cond.pleural-effusion`, `cond.tension-pneumothorax`,
`cond.pulmonary-edema`, `cond.upper-airway-obstruction`, `cond.epiglottitis`, `cond.aspiration`, `cond.ards`,
`cond.hypoxemic-respiratory-failure`, `cond.hypercapnic-respiratory-failure`, `cond.opioid-respiratory-depression`,
`cond.carbon-monoxide-poisoning`, `cond.smoke-inhalation`, `cond.pulmonary-hypertension`, `cond.interstitial-lung-disease`,
`cond.lung-cancer`, `cond.tuberculosis`, `cond.cystic-fibrosis`, `cond.bronchiectasis`, `cond.obstructive-sleep-apnea`,
`cond.hemothorax`, `cond.flail-chest`, `cond.atelectasis` (grouping note above only)

Procedures: `proc.pulse-oximetry`, `proc.capnography`, `proc.arterial-blood-gas-sampling`, `proc.spirometry`, `proc.peak-flow`,
`proc.auscultation`, `proc.chest-radiography`, `proc.chest-ct`, `proc.lung-ultrasound`, `proc.endotracheal-intubation`,
`proc.bag-mask-ventilation`, `proc.airway-suctioning`, `proc.mechanical-ventilation`, `proc.prone-positioning`,
`proc.needle-decompression`, `proc.thoracentesis`

Devices and drugs: `dev.nasal-cannula`, `dev.oxygen-masks`, `dev.high-flow-nasal-cannula`, `dev.mechanical-ventilator`,
`dev.bag-valve-mask`, `dev.airway-adjuncts`, `dev.supraglottic-airway`, `dev.nebulizers-and-inhalers`, `drug.oxygen`,
`drug.ipratropium`, `drug.inhaled-corticosteroids`, `drug.systemic-corticosteroids`, `drug.long-acting-bronchodilators`,
`drug.antibiotics-respiratory`

"No issue" means this AI pass found nothing wrong; it is not a statement that the page is correct or cleared for use.

# Lab test register

Generated from `heart-simulator/src/platform/labs/catalog/` on 2026-12-06. **93 tests and
10 panels, all `draft`.** One canonical definition per test, shared by every module.

Important limits, shown on every lab page:

- Intervals are **illustrative typical adult teaching values**, each with its context. Real reference intervals
  belong to each laboratory, method and population. A reference interval is kept apart from decision limits,
  treatment targets and critical values.
- Unit conversion is offered only where a factor can be derived (molar mass); assay-specific results say why not.
- No page diagnoses from one isolated value.

| Test | Id | Domain | Units | Intervals | Conversion | Review |
| --- | --- | --- | --- | --- | --- | --- |
| Hemoglobin | `lab.hemoglobin` | hematology | [object Object], [object Object] | 2 | factor | draft |
| Hematocrit | `lab.hematocrit` | hematology | [object Object], [object Object] | 2 | factor | draft |
| Red blood cell count | `lab.rbc-count` | hematology | [object Object], [object Object] | 2 | factor | draft |
| Mean corpuscular volume | `lab.mcv` | hematology | [object Object] | 1 | none (reason given) | draft |
| Mean corpuscular hemoglobin | `lab.mch` | hematology | [object Object] | 1 | none (reason given) | draft |
| Mean corpuscular hemoglobin concentration | `lab.mchc` | hematology | [object Object], [object Object] | 1 | factor | draft |
| Red cell distribution width | `lab.rdw` | hematology | [object Object] | 1 | none (reason given) | draft |
| White blood cell count | `lab.wbc-count` | hematology | [object Object], [object Object] | 1 | factor | draft |
| White blood cell differential | `lab.wbc-differential` | hematology | [object Object], [object Object], [object Object] | 5 | none (reason given) | draft |
| Absolute neutrophil count | `lab.absolute-neutrophil-count` | hematology | [object Object], [object Object] | 1 | factor | draft |
| Platelet count | `lab.platelet-count` | hematology | [object Object], [object Object] | 1 | factor | draft |
| Reticulocyte count | `lab.reticulocyte-count` | hematology | [object Object], [object Object], [object Object] | 1 | none (reason given) | draft |
| Peripheral blood smear | `lab.blood-smear` | hematology | — | 0 | none (reason given) | draft |
| Prothrombin time and INR | `lab.pt-inr` | coagulation | [object Object], [object Object] | 2 | none (reason given) | draft |
| Activated partial thromboplastin time | `lab.aptt` | coagulation | [object Object] | 1 | none (reason given) | draft |
| Fibrinogen | `lab.fibrinogen` | coagulation | [object Object], [object Object] | 1 | factor | draft |
| D-dimer | `lab.d-dimer` | coagulation | [object Object], [object Object], [object Object] | 1 | none (reason given) | draft |
| Anti-factor Xa activity | `lab.anti-xa` | coagulation | [object Object] | 1 | none (reason given) | draft |
| Clotting factor assays | `lab.factor-assays` | coagulation | [object Object], [object Object] | 1 | none (reason given) | draft |
| Viscoelastic clot testing | `lab.viscoelastic-testing` | coagulation | — | 0 | none (reason given) | draft |
| Ferritin | `lab.ferritin` | iron-nutrition-hemolysis | [object Object], [object Object] | 2 | factor | draft |
| Transferrin saturation | `lab.transferrin-saturation` | iron-nutrition-hemolysis | [object Object] | 1 | none (reason given) | draft |
| Total iron-binding capacity | `lab.tibc` | iron-nutrition-hemolysis | [object Object], [object Object] | 1 | factor | draft |
| Vitamin B12 | `lab.vitamin-b12` | iron-nutrition-hemolysis | [object Object], [object Object] | 1 | factor | draft |
| Folate | `lab.folate` | iron-nutrition-hemolysis | [object Object], [object Object] | 1 | factor | draft |
| Lactate dehydrogenase | `lab.ldh` | iron-nutrition-hemolysis | [object Object] | 1 | none (reason given) | draft |
| Haptoglobin | `lab.haptoglobin` | iron-nutrition-hemolysis | [object Object], [object Object] | 1 | factor | draft |
| Direct antiglobulin test | `lab.direct-antiglobulin-test` | iron-nutrition-hemolysis | — | 0 | none (reason given) | draft |
| Type and screen | `lab.type-and-screen` | transfusion | — | 0 | none (reason given) | draft |
| Crossmatch | `lab.crossmatch` | transfusion | — | 0 | none (reason given) | draft |
| Sodium | `lab.sodium` | chemistry | [object Object], [object Object] | 1 | factor | draft |
| Potassium | `lab.potassium` | chemistry | [object Object], [object Object] | 1 | factor | draft |
| Chloride | `lab.chloride` | chemistry | [object Object], [object Object] | 1 | factor | draft |
| Bicarbonate (total CO2) | `lab.bicarbonate` | chemistry | [object Object], [object Object] | 2 | factor | draft |
| Glucose | `lab.glucose` | chemistry | [object Object], [object Object] | 1 | factor | draft |
| Blood urea nitrogen (BUN) | `lab.bun` | chemistry | [object Object], [object Object] | 1 | factor | draft |
| Creatinine | `lab.creatinine` | chemistry | [object Object], [object Object] | 2 | factor | draft |
| Calcium (total) | `lab.calcium` | chemistry | [object Object], [object Object] | 1 | factor | draft |
| Ionized calcium | `lab.ionized-calcium` | chemistry | [object Object], [object Object] | 1 | factor | draft |
| Magnesium | `lab.magnesium` | chemistry | [object Object], [object Object] | 1 | factor | draft |
| Phosphate (inorganic phosphorus) | `lab.phosphate` | chemistry | [object Object], [object Object] | 1 | factor | draft |
| Serum osmolality | `lab.osmolality` | chemistry | [object Object] | 1 | none (reason given) | draft |
| Anion gap | `lab.anion-gap` | chemistry | [object Object], [object Object] | 1 | factor | draft |
| Creatine kinase (CK) | `lab.creatine-kinase` | chemistry | [object Object] | 2 | none (reason given) | draft |
| Blood pH | `lab.ph` | blood-gas | [object Object] | 2 | none (reason given) | draft |
| Partial pressure of carbon dioxide (PaCO2) | `lab.paco2` | blood-gas | [object Object], [object Object] | 2 | factor | draft |
| Partial pressure of oxygen (PaO2) | `lab.pao2` | blood-gas | [object Object], [object Object] | 1 | factor | draft |
| Base excess | `lab.base-excess` | blood-gas | [object Object], [object Object] | 1 | factor | draft |
| Arterial oxygen saturation (SaO2) | `lab.sao2` | blood-gas | [object Object] | 1 | none (reason given) | draft |
| Lactate | `lab.lactate` | blood-gas | [object Object], [object Object] | 3 | factor | draft |
| Co-oximetry (carboxyhemoglobin and methemoglobin) | `lab.co-oximetry` | blood-gas | [object Object] | 2 | none (reason given) | draft |
| Estimated glomerular filtration rate (eGFR) | `lab.egfr` | renal-urinary | [object Object] | 1 | none (reason given) | draft |
| Urinalysis (dipstick) | `lab.urinalysis` | renal-urinary | [object Object], [object Object] | 2 | none (reason given) | draft |
| Urine microscopy (sediment examination) | `lab.urine-microscopy` | renal-urinary | [object Object] | 2 | none (reason given) | draft |
| Urine albumin-to-creatinine ratio (UACR) | `lab.uacr` | renal-urinary | [object Object], [object Object] | 1 | factor | draft |
| Urine electrolytes (sodium, potassium, chloride) and fractional excretion | `lab.urine-electrolytes` | renal-urinary | [object Object], [object Object], [object Object] | 1 | factor | draft |
| Urine osmolality | `lab.urine-osmolality` | renal-urinary | [object Object], [object Object] | 1 | factor | draft |
| Aspartate aminotransferase (AST) | `lab.ast` | liver-gi | [object Object] | 1 | none (reason given) | draft |
| Alanine aminotransferase (ALT) | `lab.alt` | liver-gi | [object Object] | 1 | none (reason given) | draft |
| Alkaline phosphatase (ALP) | `lab.alp` | liver-gi | [object Object] | 1 | none (reason given) | draft |
| Gamma-glutamyl transferase (GGT) | `lab.ggt` | liver-gi | [object Object] | 1 | none (reason given) | draft |
| Bilirubin (total, direct and indirect) | `lab.bilirubin` | liver-gi | [object Object], [object Object] | 2 | factor | draft |
| Albumin (serum) | `lab.albumin` | liver-gi | [object Object], [object Object] | 1 | factor | draft |
| Lipase | `lab.lipase` | liver-gi | [object Object] | 1 | none (reason given) | draft |
| Ammonia (plasma) | `lab.ammonia` | liver-gi | [object Object], [object Object] | 1 | factor | draft |
| Cardiac troponin (high-sensitivity troponin I or T) | `lab.troponin` | cardiac | [object Object], [object Object] | 1 | none (reason given) | draft |
| Natriuretic peptides (BNP and NT-proBNP) | `lab.bnp` | cardiac | [object Object], [object Object] | 2 | none (reason given) | draft |
| Hemoglobin A1c (glycated hemoglobin) | `lab.hba1c` | endocrine-metabolic | [object Object], [object Object] | 1 | none (reason given) | draft |
| Ketones (blood beta-hydroxybutyrate and urine acetoacetate) | `lab.ketones` | endocrine-metabolic | [object Object], [object Object] | 1 | factor | draft |
| Thyroid-stimulating hormone (TSH) | `lab.tsh` | endocrine-metabolic | [object Object], [object Object] | 1 | none (reason given) | draft |
| Free thyroxine (free T4) | `lab.free-t4` | endocrine-metabolic | [object Object], [object Object] | 1 | factor | draft |
| Cortisol | `lab.cortisol` | endocrine-metabolic | [object Object], [object Object] | 1 | factor | draft |
| Human chorionic gonadotropin (hCG, pregnancy test) | `lab.hcg` | endocrine-metabolic | [object Object], [object Object] | 1 | none (reason given) | draft |
| C-reactive protein (CRP) | `lab.crp` | inflammation-infection | [object Object], [object Object] | 1 | none (reason given) | draft |
| Erythrocyte sedimentation rate (ESR) | `lab.esr` | inflammation-infection | [object Object] | 2 | none (reason given) | draft |
| Procalcitonin | `lab.procalcitonin` | inflammation-infection | [object Object], [object Object] | 1 | none (reason given) | draft |
| Blood culture | `lab.blood-culture` | inflammation-infection | — | 0 | — | draft |
| Antimicrobial susceptibility testing | `lab.susceptibility-testing` | inflammation-infection | [object Object], [object Object] | 0 | — | draft |
| Antigen and antibody tests (serology) | `lab.antigen-antibody-tests` | inflammation-infection | — | 0 | — | draft |
| Molecular tests (PCR / NAAT) | `lab.molecular-tests` | inflammation-infection | — | 0 | — | draft |
| Therapeutic drug monitoring (drug levels) | `lab.drug-levels` | toxicology-tdm | — | 0 | — | draft |
| Toxic alcohol testing (methanol, ethylene glycol) | `lab.toxic-alcohols` | toxicology-tdm | [object Object], [object Object] | 0 | — | draft |
| Acetaminophen (paracetamol) level | `lab.acetaminophen-level` | toxicology-tdm | [object Object], [object Object] | 0 | factor | draft |
| Salicylate level | `lab.salicylate-level` | toxicology-tdm | [object Object], [object Object] | 0 | factor | draft |
| Tumor markers | `lab.tumor-markers` | oncology-immunology | — | 0 | — | draft |
| Flow cytometry (immunophenotyping) | `lab.flow-cytometry` | oncology-immunology | — | 0 | — | draft |
| Serum protein electrophoresis and immunofixation | `lab.protein-electrophoresis` | oncology-immunology | [object Object], [object Object] | 0 | — | draft |
| Immunoglobulins (IgG, IgA, IgM) | `lab.immunoglobulins` | oncology-immunology | [object Object], [object Object] | 3 | factor | draft |
| Cerebrospinal fluid (CSF) analysis | `lab.csf-analysis` | other-specimens | [object Object], [object Object], [object Object] | 0 | — | draft |
| Pleural fluid analysis | `lab.pleural-fluid-analysis` | other-specimens | [object Object], [object Object], [object Object], [object Object] | 0 | — | draft |
| Ascitic fluid analysis | `lab.ascitic-fluid-analysis` | other-specimens | [object Object], [object Object] | 0 | — | draft |
| Synovial (joint) fluid analysis | `lab.synovial-fluid-analysis` | other-specimens | [object Object] | 0 | — | draft |
| Stool testing | `lab.stool-testing` | other-specimens | — | 0 | — | draft |

## Panels

| Panel | Id | Tests | Review |
| --- | --- | --- | --- |
| Complete blood count (CBC) with differential | `panel.cbc` | 11 | draft |
| Basic metabolic panel (BMP) | `panel.bmp` | 10 | draft |
| Comprehensive metabolic panel (CMP) | `panel.cmp` | 15 | draft |
| Coagulation screen | `panel.coagulation` | 4 | draft |
| Arterial blood gas (ABG) | `panel.abg` | 8 | draft |
| Venous blood gas (VBG) | `panel.vbg` | 5 | draft |
| Liver panel (hepatic function panel) | `panel.liver` | 7 | draft |
| Iron studies | `panel.iron-studies` | 3 | draft |
| Hemolysis work-up | `panel.hemolysis` | 7 | draft |
| Thyroid function tests | `panel.thyroid` | 2 | draft |

Open questions for a laboratory-medicine reviewer are in `CLINICAL_REVIEW_QUEUE.md` (sections B and B2).

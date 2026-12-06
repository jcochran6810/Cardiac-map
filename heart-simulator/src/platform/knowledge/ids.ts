/**
 * The canonical id lists of everything new on the platform. Content files must implement exactly these ids
 * (tests/platform-content.test.ts): the lists are the contract that lets pages link to each other before they are
 * written. Add an id here first, then write its content.
 */

/** Hematology & Laboratory Medicine: one canonical definition per test (spec §18.3) */
export const LAB_TEST_IDS = [
  // hematology
  'lab.hemoglobin', 'lab.hematocrit', 'lab.rbc-count', 'lab.mcv', 'lab.mch', 'lab.mchc', 'lab.rdw', 'lab.wbc-count',
  'lab.wbc-differential', 'lab.absolute-neutrophil-count', 'lab.platelet-count', 'lab.reticulocyte-count', 'lab.blood-smear',
  // coagulation
  'lab.pt-inr', 'lab.aptt', 'lab.fibrinogen', 'lab.d-dimer', 'lab.anti-xa', 'lab.factor-assays', 'lab.viscoelastic-testing',
  // chemistry
  'lab.sodium', 'lab.potassium', 'lab.chloride', 'lab.bicarbonate', 'lab.glucose', 'lab.bun', 'lab.creatinine', 'lab.calcium',
  'lab.ionized-calcium', 'lab.magnesium', 'lab.phosphate', 'lab.osmolality', 'lab.anion-gap', 'lab.creatine-kinase',
  // blood gases
  'lab.ph', 'lab.paco2', 'lab.pao2', 'lab.base-excess', 'lab.sao2', 'lab.lactate', 'lab.co-oximetry',
  // renal / urinary
  'lab.egfr', 'lab.urinalysis', 'lab.urine-microscopy', 'lab.uacr', 'lab.urine-electrolytes', 'lab.urine-osmolality',
  // liver / GI
  'lab.ast', 'lab.alt', 'lab.alp', 'lab.ggt', 'lab.bilirubin', 'lab.albumin', 'lab.lipase', 'lab.ammonia',
  // cardiac
  'lab.troponin', 'lab.bnp',
  // endocrine / metabolic
  'lab.hba1c', 'lab.ketones', 'lab.tsh', 'lab.free-t4', 'lab.cortisol', 'lab.hcg',
  // inflammation / infection
  'lab.crp', 'lab.esr', 'lab.procalcitonin', 'lab.blood-culture', 'lab.susceptibility-testing', 'lab.antigen-antibody-tests', 'lab.molecular-tests',
  // iron / nutrition / hemolysis
  'lab.ferritin', 'lab.transferrin-saturation', 'lab.tibc', 'lab.vitamin-b12', 'lab.folate', 'lab.ldh', 'lab.haptoglobin', 'lab.direct-antiglobulin-test',
  // transfusion
  'lab.type-and-screen', 'lab.crossmatch',
  // toxicology / therapeutic drug monitoring
  'lab.drug-levels', 'lab.toxic-alcohols', 'lab.acetaminophen-level', 'lab.salicylate-level',
  // oncology / immunology
  'lab.tumor-markers', 'lab.flow-cytometry', 'lab.protein-electrophoresis', 'lab.immunoglobulins',
  // other specimens
  'lab.csf-analysis', 'lab.pleural-fluid-analysis', 'lab.ascitic-fluid-analysis', 'lab.synovial-fluid-analysis', 'lab.stool-testing',
] as const;

export const LAB_PANEL_IDS = [
  'panel.cbc', 'panel.bmp', 'panel.cmp', 'panel.coagulation', 'panel.abg', 'panel.vbg', 'panel.liver',
  'panel.iron-studies', 'panel.hemolysis', 'panel.thyroid',
] as const;

/** Respiratory module (the first new vertical slice), by kind */
export const RESPIRATORY_ARTICLE_IDS = [
  // anatomy
  'anat.upper-airway', 'anat.larynx', 'anat.trachea', 'anat.bronchial-tree', 'anat.lungs-and-lobes', 'anat.pleura', 'anat.alveoli',
  'anat.diaphragm', 'anat.respiratory-muscles', 'anat.chest-wall', 'anat.pulmonary-circulation', 'anat.mediastinum', 'anat.respiratory-centers',
  // physiology
  'phys.ventilation', 'phys.lung-volumes', 'phys.gas-diffusion', 'phys.pulmonary-perfusion', 'phys.vq-matching', 'phys.dead-space',
  'phys.shunt', 'phys.compliance-and-resistance', 'phys.oxygen-transport', 'phys.co2-transport', 'phys.acid-base-balance',
  'phys.control-of-breathing', 'phys.hypoxic-pulmonary-vasoconstriction', 'phys.respiratory-compensation',
  // findings
  'find.dyspnea', 'find.wheeze', 'find.stridor', 'find.crackles', 'find.hypoxemia', 'find.hypercapnia', 'find.cyanosis', 'find.tachypnea',
  'find.kussmaul-breathing', 'find.hemoptysis', 'find.accessory-muscle-use', 'find.respiratory-acidosis', 'find.respiratory-alkalosis',
  'find.metabolic-acidosis', 'find.metabolic-alkalosis',
  // conditions (pulmonary embolism is CardioSim's canonical 'pulmonary-embolism': linked, not copied)
  'cond.asthma', 'cond.copd', 'cond.pneumonia', 'cond.pneumothorax', 'cond.tension-pneumothorax', 'cond.pulmonary-edema', 'cond.ards',
  'cond.aspiration', 'cond.upper-airway-obstruction', 'cond.hypoxemic-respiratory-failure', 'cond.hypercapnic-respiratory-failure',
  'cond.anaphylaxis', 'cond.pleural-effusion', 'cond.epiglottitis', 'cond.opioid-respiratory-depression', 'cond.carbon-monoxide-poisoning',
  'cond.smoke-inhalation', 'cond.pulmonary-hypertension', 'cond.interstitial-lung-disease', 'cond.lung-cancer', 'cond.tuberculosis',
  'cond.cystic-fibrosis', 'cond.obstructive-sleep-apnea', 'cond.bronchiectasis', 'cond.hemothorax', 'cond.flail-chest', 'cond.atelectasis',
  // diagnostics and procedures (CPAP / NIV and rapid sequence intubation are CardioSim's 'cpap-niv' and 'rapid-sequence-intubation')
  'proc.pulse-oximetry', 'proc.capnography', 'proc.arterial-blood-gas-sampling', 'proc.spirometry', 'proc.peak-flow', 'proc.chest-radiography',
  'proc.chest-ct', 'proc.lung-ultrasound', 'proc.auscultation', 'proc.needle-decompression', 'proc.chest-tube', 'proc.endotracheal-intubation',
  'proc.mechanical-ventilation', 'proc.bag-mask-ventilation', 'proc.airway-suctioning', 'proc.thoracentesis', 'proc.bronchoscopy', 'proc.prone-positioning',
  // equipment
  'dev.nasal-cannula', 'dev.oxygen-masks', 'dev.high-flow-nasal-cannula', 'dev.mechanical-ventilator', 'dev.bag-valve-mask',
  'dev.airway-adjuncts', 'dev.supraglottic-airway', 'dev.nebulizers-and-inhalers',
  // drugs (albuterol, epinephrine, methylprednisolone, naloxone, magnesium-sulfate, furosemide … are CardioSim's cards)
  'drug.oxygen', 'drug.ipratropium', 'drug.inhaled-corticosteroids', 'drug.systemic-corticosteroids', 'drug.long-acting-bronchodilators',
  'drug.antibiotics-respiratory',
] as const;

/** Interactive tools, old and new */
export const TOOL_IDS = [
  'tool.body-atlas', 'tool.lab-explorer',
  // CardioSim
  'tool.heart-3d', 'tool.ecg-12-lead', 'tool.electrode-lab', 'tool.defibrillator', 'tool.wiggers', 'tool.rhythm-trainer',
  'tool.give-meds', 'tool.case-simulator',
  // respiratory
  'tool.abg-trainer', 'tool.ventilator-lab', 'tool.spirometry-lab', 'tool.lung-sounds', 'tool.oxygen-delivery',
] as const;

export type LabTestId = (typeof LAB_TEST_IDS)[number];
export type LabPanelId = (typeof LAB_PANEL_IDS)[number];
export type RespiratoryArticleId = (typeof RESPIRATORY_ARTICLE_IDS)[number];
export type ToolId = (typeof TOOL_IDS)[number];

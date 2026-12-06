# Condition impact graph register

One authored "Multisystem effects" flowchart per condition (specification §17). Generated from
`heart-simulator/src/data/impact/` on 2026-12-06. **70 graphs, all `draft`: none has been checked by a
qualified clinical reviewer.** Tests (`tests/impact-graphs.test.ts`, `tests/platform-links.test.ts`) check structure
only: every node reachable from an entry, no dangling edges, references exist, every condition has a graph.

Rules the authors followed: no probabilities; `causes` only for established causation, `associated` otherwise,
`conditional` with qualifiers; an overview tier (default) and an advanced tier; a written summary for screen readers;
localized conditions carry a reason for showing few systems.

| Condition | Id | Module | Nodes (overview / all) | Edges | Systems touched | Version | Review |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Normal Sinus Rhythm | `normal-sinus-rhythm` | CardioSim | 6 / 8 | 8 | 2 (localized) | v1 | draft |
| Sinus Bradycardia | `sinus-bradycardia` | CardioSim | 6 / 11 | 10 | 4 | v1 | draft |
| Sinus Tachycardia | `sinus-tachycardia` | CardioSim | 7 / 11 | 12 | 3 | v1 | draft |
| Atrial Fibrillation | `atrial-fibrillation` | CardioSim | 9 / 13 | 16 | 4 | v1 | draft |
| Atrial Flutter | `atrial-flutter` | CardioSim | 8 / 12 | 12 | 4 | v1 | draft |
| AV Nodal Reentrant Tachycardia (AVNRT) | `avnrt` | CardioSim | 8 / 11 | 11 | 3 | v1 | draft |
| Wolff-Parkinson-White Syndrome | `wpw-syndrome` | CardioSim | 9 / 11 | 13 | 2 | v1 | draft |
| Junctional Rhythm | `junctional-rhythm` | CardioSim | 7 / 11 | 11 | 3 | v1 | draft |
| First-Degree AV Block | `first-degree-av-block` | CardioSim | 5 / 7 | 6 | 2 (localized) | v1 | draft |
| Second-Degree AV Block, Mobitz I (Wenckebach) | `mobitz-type-i` | CardioSim | 6 / 9 | 9 | 2 (localized) | v1 | draft |
| Second-Degree AV Block, Mobitz II | `mobitz-type-ii` | CardioSim | 7 / 10 | 11 | 2 | v1 | draft |
| Third-Degree (Complete) AV Block | `third-degree-av-block` | CardioSim | 7 / 14 | 15 | 5 | v1 | draft |
| Right Bundle Branch Block | `right-bundle-branch-block` | CardioSim | 6 / 7 | 6 | 1 (localized) | v1 | draft |
| Left Bundle Branch Block | `left-bundle-branch-block` | CardioSim | 7 / 11 | 10 | 2 | v1 | draft |
| Bifascicular Block | `bifascicular-block` | CardioSim | 6 / 10 | 9 | 2 | v1 | draft |
| Premature Ventricular Contractions | `pvcs` | CardioSim | 6 / 8 | 7 | 2 (localized) | v1 | draft |
| Monomorphic Ventricular Tachycardia | `monomorphic-vt` | CardioSim | 7 / 12 | 13 | 5 | v1 | draft |
| Ventricular Fibrillation | `ventricular-fibrillation` | CardioSim | 8 / 12 | 13 | 5 | v1 | draft |
| Torsades de Pointes | `torsades-de-pointes` | CardioSim | 6 / 10 | 10 | 3 | v1 | draft |
| Anterior STEMI | `anterior-stemi` | CardioSim | 9 / 15 | 15 | 6 | v1 | draft |
| Inferior STEMI | `inferior-stemi` | CardioSim | 9 / 15 | 16 | 5 | v1 | draft |
| Lateral STEMI | `lateral-stemi` | CardioSim | 7 / 12 | 12 | 3 | v1 | draft |
| NSTEMI / Unstable Angina (NSTE-ACS) | `nstemi` | CardioSim | 8 / 13 | 13 | 4 | v1 | draft |
| Wellens Syndrome | `wellens-pattern` | CardioSim | 7 / 10 | 10 | 2 | v1 | draft |
| Spontaneous Coronary Artery Dissection (SCAD) | `scad` | CardioSim | 8 / 12 | 12 | 3 | v1 | draft |
| Dilated Cardiomyopathy | `dilated-cardiomyopathy` | CardioSim | 6 / 14 | 18 | 7 | v1 | draft |
| Hypertrophic Cardiomyopathy | `hcm` | CardioSim | 6 / 13 | 16 | 3 | v1 | draft |
| Takotsubo (Stress) Cardiomyopathy | `takotsubo` | CardioSim | 8 / 12 | 12 | 5 | v1 | draft |
| Heart Failure with Reduced EF (HFrEF) | `hfref` | CardioSim | 9 / 16 | 23 | 6 | v1 | draft |
| Heart Failure with Preserved EF (HFpEF) | `hfpef` | CardioSim | 7 / 11 | 14 | 5 | v1 | draft |
| Cardiogenic Shock | `cardiogenic-shock` | CardioSim | 9 / 14 | 20 | 8 | v1 | draft |
| Aortic Stenosis | `aortic-stenosis` | CardioSim | 9 / 13 | 13 | 5 | v1 | draft |
| Mitral Regurgitation | `mitral-regurgitation` | CardioSim | 9 / 11 | 11 | 3 | v1 | draft |
| Mitral Stenosis | `mitral-stenosis` | CardioSim | 10 / 12 | 13 | 5 | v1 | draft |
| Acute Pericarditis | `acute-pericarditis` | CardioSim | 8 / 11 | 10 | 4 | v1 | draft |
| Cardiac Tamponade | `cardiac-tamponade` | CardioSim | 9 / 14 | 14 | 4 | v1 | draft |
| Atrial Septal Defect | `asd` | CardioSim | 7 / 10 | 10 | 3 | v1 | draft |
| Ventricular Septal Defect | `vsd` | CardioSim | 9 / 12 | 11 | 4 | v1 | draft |
| Patent Foramen Ovale | `pfo` | CardioSim | 5 / 7 | 6 | 4 (localized) | v1 | draft |
| Pulmonary Embolism | `pulmonary-embolism` | CardioSim | 8 / 16 | 16 | 4 | v1 | draft |
| Acute Aortic Dissection | `aortic-dissection` | CardioSim | 8 / 14 | 13 | 5 | v1 | draft |
| Hyperkalemia | `hyperkalemia` | CardioSim | 11 / 16 | 18 | 6 | v1 | draft |
| Paced Rhythm (Pacemaker) | `paced-rhythm` | CardioSim | 7 / 11 | 10 | 4 | v1 | draft |
| Asthma | `cond.asthma` | Respiratory | 11 / 15 | 17 | 6 | v1 | draft |
| Chronic obstructive pulmonary disease (COPD) | `cond.copd` | Respiratory | 13 / 16 | 21 | 7 | v1 | draft |
| Pneumonia | `cond.pneumonia` | Respiratory | 11 / 14 | 17 | 6 | v1 | draft |
| Pneumothorax | `cond.pneumothorax` | Respiratory | 9 / 11 | 12 | 4 | v1 | draft |
| Tension pneumothorax | `cond.tension-pneumothorax` | Respiratory | 11 / 13 | 18 | 4 | v1 | draft |
| Pulmonary edema | `cond.pulmonary-edema` | Respiratory | 10 / 13 | 18 | 5 | v1 | draft |
| Acute respiratory distress syndrome (ARDS) | `cond.ards` | Respiratory | 9 / 13 | 19 | 5 | v1 | draft |
| Aspiration (pneumonitis and pneumonia) | `cond.aspiration` | Respiratory | 9 / 13 | 18 | 6 | v1 | draft |
| Upper airway obstruction | `cond.upper-airway-obstruction` | Respiratory | 7 / 10 | 12 | 5 | v1 | draft |
| Hypoxemic respiratory failure (type 1) | `cond.hypoxemic-respiratory-failure` | Respiratory | 10 / 14 | 18 | 6 | v1 | draft |
| Hypercapnic respiratory failure (type 2) | `cond.hypercapnic-respiratory-failure` | Respiratory | 10 / 14 | 16 | 6 | v1 | draft |
| Anaphylaxis | `cond.anaphylaxis` | Respiratory | 11 / 14 | 19 | 7 | v1 | draft |
| Pleural effusion | `cond.pleural-effusion` | Respiratory | 9 / 12 | 14 | 5 | v1 | draft |
| Epiglottitis | `cond.epiglottitis` | Respiratory | 8 / 11 | 11 | 7 | v1 | draft |
| Opioid-induced respiratory depression | `cond.opioid-respiratory-depression` | Respiratory | 9 / 14 | 16 | 5 | v1 | draft |
| Carbon monoxide poisoning | `cond.carbon-monoxide-poisoning` | Respiratory | 9 / 12 | 14 | 6 | v1 | draft |
| Smoke inhalation injury | `cond.smoke-inhalation` | Respiratory | 12 / 14 | 18 | 5 | v1 | draft |
| Pulmonary hypertension | `cond.pulmonary-hypertension` | Respiratory | 9 / 14 | 17 | 4 | v1 | draft |
| Interstitial lung disease | `cond.interstitial-lung-disease` | Respiratory | 10 / 14 | 16 | 5 | v1 | draft |
| Lung cancer | `cond.lung-cancer` | Respiratory | 11 / 16 | 17 | 8 | v1 | draft |
| Tuberculosis | `cond.tuberculosis` | Respiratory | 9 / 14 | 14 | 5 | v1 | draft |
| Cystic fibrosis | `cond.cystic-fibrosis` | Respiratory | 10 / 15 | 17 | 9 | v1 | draft |
| Obstructive sleep apnea | `cond.obstructive-sleep-apnea` | Respiratory | 9 / 15 | 17 | 5 | v1 | draft |
| Bronchiectasis | `cond.bronchiectasis` | Respiratory | 7 / 12 | 14 | 3 | v1 | draft |
| Hemothorax | `cond.hemothorax` | Respiratory | 8 / 12 | 14 | 5 | v1 | draft |
| Flail chest | `cond.flail-chest` | Respiratory | 9 / 12 | 14 | 5 | v1 | draft |
| Atelectasis | `cond.atelectasis` | Respiratory | 6 / 9 | 11 | 1 (localized) | v1 | draft |

Reviewer notes per graph are in `CLINICAL_REVIEW_QUEUE.md` (sections A and C).

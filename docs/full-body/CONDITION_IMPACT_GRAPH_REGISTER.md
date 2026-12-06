# Condition impact graph register

One authored "Multisystem effects" flowchart per condition (specification §17). Counted on 2026-12-06 from
`heart-simulator/src/data/impact/` (CardioSim and respiratory) and `heart-simulator/src/systems/<id>/impact/{a,b}.ts`
(the ten newer modules). **350 graphs, all `draft`: none has been checked by a qualified clinical reviewer.** They are
AI-written and AI-checked; the tests check structure, never clinical truth.

Rules the authors followed: no probabilities; `causes` only for established causation, `associated` otherwise,
`conditional` with qualifiers; an overview tier (default) and an advanced tier; a written summary for screen readers;
localized conditions carry a reason for showing few systems; every node links (`refs`) to canonical pages where one exists.

## By module

| Module | Flowcharts | Nodes: overview | Nodes: all (overview + advanced) | Nodes per graph | Edges | Review |
| --- | --- | --- | --- | --- | --- | --- |
| CardioSim | 43 | 324 | 502 | 7–16 | 528 | draft |
| Respiratory | 27 | 256 | 356 | 9–16 | 429 | draft |
| Nervous | 28 | 236 | 341 | 7–15 | 380 | draft |
| Renal / urinary | 28 | 273 | 379 | 10–16 | 428 | draft |
| Digestive | 28 | 271 | 358 | 10–19 | 379 | draft |
| Muscular | 28 | 240 | 294 | 8–14 | 338 | draft |
| Skeletal | 28 | 227 | 283 | 8–12 | 298 | draft |
| Integumentary | 28 | 213 | 267 | 6–16 | 279 | draft |
| Endocrine | 28 | 272 | 353 | 10–16 | 382 | draft |
| Lymphatic / immune | 28 | 275 | 370 | 10–17 | 391 | draft |
| Reproductive | 28 | 220 | 302 | 8–15 | 319 | draft |
| Hematology & Lab Medicine | 28 | 254 | 330 | 10–16 | 366 | draft |
| **Total** | **350** | **3,061** | **4,135** | | **4,517** | all draft |

Populations: most graphs are written for adults; eight of the newer ones state another population (children and adults;
children and adolescents with open growth plates; osteomalacia in adults and rickets in children; mostly children;
all ages; pregnant people and their babies; older adults with type 2 diabetes; mostly older adults).

## How the flowcharts are validated and laid out

| Test | What it checks | Covers |
| --- | --- | --- |
| `tests/modules.test.ts` | `validateGraph` (`src/platform/impact/validate.ts`): schema, `graphId = impact.<conditionId>`, known condition, node kinds, edge relations, time scales, dangling and duplicate ids, every node reachable from an entry node (cycles allowed), known systems, sources present and registered, `refs` existing; one graph per condition; no two graphs with the same node titles (no stock graphs); `reviewStatus` is `draft`; a complete module has a graph for every condition | the 280 module graphs |
| `tests/impact-graphs.test.ts` | the same validator, one graph per condition, no stock graphs, no claimed review | the 70 CardioSim and respiratory graphs |
| `tests/platform-links.test.ts` | every condition on the platform (350) has its own flowchart; every node `ref` lands on an existing page and section | all 350 |
| `tests/impact-layout.test.ts` | `layoutGraph` (`src/platform/impact/layout.ts`) in both tiers and both orientations at 320, 375 and 600 px (vertical) and 768 and 1,280 px (horizontal): one box per node, nothing overlapping, everything inside, every edge drawn; deterministic; phone-width charts grow downwards; edge labels rarely collide; loops drawn as return edges; the written description mentions every visible node and edge; the overview hides advanced nodes; awkward synthetic graphs (cycles, 24-way fan-out, long chains, empty tiers) | **only the 70 graphs in `IMPACT_GRAPH_LIST`** |

**Gap:** `tests/impact-layout.test.ts` reads `IMPACT_GRAPH_LIST` from `src/data/impact/`, which holds only the CardioSim
and respiratory graphs; the 280 module graphs (loaded per module from `src/systems/<id>/impact/`) are validated but
not laid out in any test. They use the same renderer and the same limits, so they are expected to lay out cleanly, but
that is not verified. Next step: run the layout checks over `BUILT` from `src/systems/all.ts` as well.

## Per condition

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
| Ischemic stroke | `cond.ischemic-stroke` | Nervous | 11 / 15 | 16 | 9 | v1 | draft |
| Transient ischemic attack | `cond.transient-ischemic-attack` | Nervous | 8 / 10 | 11 | 5 | v1 | draft |
| Intracerebral hemorrhage | `cond.intracerebral-hemorrhage` | Nervous | 8 / 12 | 15 | 5 | v1 | draft |
| Subarachnoid hemorrhage | `cond.subarachnoid-hemorrhage` | Nervous | 10 / 11 | 11 | 6 | v1 | draft |
| Traumatic brain injury | `cond.traumatic-brain-injury` | Nervous | 8 / 13 | 17 | 7 | v1 | draft |
| Concussion | `cond.concussion` | Nervous | 7 / 9 | 11 | 3 (localized) | v1 | draft |
| Subdural hematoma | `cond.subdural-hematoma` | Nervous | 9 / 11 | 12 | 4 | v1 | draft |
| Epidural hematoma | `cond.epidural-hematoma` | Nervous | 9 / 10 | 11 | 4 | v1 | draft |
| Raised intracranial pressure | `cond.raised-intracranial-pressure` | Nervous | 10 / 12 | 14 | 5 | v1 | draft |
| Brain herniation | `cond.brain-herniation` | Nervous | 7 / 11 | 12 | 5 | v1 | draft |
| Hydrocephalus | `cond.hydrocephalus` | Nervous | 9 / 12 | 13 | 5 | v1 | draft |
| Brain tumors | `cond.brain-tumor` | Nervous | 9 / 14 | 17 | 6 | v1 | draft |
| Seizures and epilepsy | `cond.seizure` | Nervous | 9 / 14 | 14 | 8 | v1 | draft |
| Status epilepticus | `cond.status-epilepticus` | Nervous | 11 / 13 | 19 | 7 | v1 | draft |
| Meningitis | `cond.meningitis` | Nervous | 9 / 14 | 14 | 7 | v1 | draft |
| Encephalitis | `cond.encephalitis` | Nervous | 7 / 12 | 15 | 7 | v1 | draft |
| Spinal cord injury | `cond.spinal-cord-injury` | Nervous | 9 / 15 | 18 | 9 | v1 | draft |
| Neurogenic shock | `cond.neurogenic-shock` | Nervous | 8 / 12 | 13 | 7 | v1 | draft |
| Autonomic dysreflexia | `cond.autonomic-dysreflexia` | Nervous | 10 / 12 | 12 | 6 | v1 | draft |
| Cauda equina syndrome | `cond.cauda-equina-syndrome` | Nervous | 7 / 10 | 9 | 7 | v1 | draft |
| Guillain–Barré syndrome | `cond.guillain-barre-syndrome` | Nervous | 7 / 13 | 13 | 9 | v1 | draft |
| Peripheral neuropathy | `cond.peripheral-neuropathy` | Nervous | 8 / 14 | 15 | 9 | v1 | draft |
| Bell's palsy | `cond.bells-palsy` | Nervous | 5 / 7 | 6 | 4 | v1 | draft |
| Multiple sclerosis | `cond.multiple-sclerosis` | Nervous | 8 / 13 | 14 | 8 | v1 | draft |
| Parkinson disease | `cond.parkinson-disease` | Nervous | 9 / 14 | 14 | 7 | v1 | draft |
| Dementia | `cond.dementia` | Nervous | 10 / 13 | 16 | 8 | v1 | draft |
| Amyotrophic lateral sclerosis | `cond.amyotrophic-lateral-sclerosis` | Nervous | 8 / 13 | 15 | 7 | v1 | draft |
| Migraine | `cond.migraine` | Nervous | 6 / 12 | 13 | 6 | v1 | draft |
| Acute kidney injury | `cond.acute-kidney-injury` | Renal | 10 / 14 | 16 | 5 | v1 | draft |
| Prerenal acute kidney injury | `cond.prerenal-azotemia` | Renal | 10 / 13 | 17 | 6 | v1 | draft |
| Acute tubular necrosis | `cond.acute-tubular-necrosis` | Renal | 9 / 14 | 16 | 6 | v1 | draft |
| Acute interstitial nephritis | `cond.acute-interstitial-nephritis` | Renal | 8 / 12 | 11 | 5 | v1 | draft |
| Contrast-associated acute kidney injury | `cond.contrast-associated-kidney-injury` | Renal | 8 / 13 | 13 | 6 | v1 | draft |
| Hepatorenal syndrome | `cond.hepatorenal-syndrome` | Renal | 10 / 13 | 14 | 7 | v1 | draft |
| Hemolytic uremic syndrome | `cond.hemolytic-uremic-syndrome` | Renal | 8 / 13 | 14 | 7 | v1 | draft |
| Chronic kidney disease | `cond.chronic-kidney-disease` | Renal | 12 / 15 | 21 | 8 | v1 | draft |
| End-stage kidney disease | `cond.end-stage-kidney-disease` | Renal | 10 / 16 | 17 | 7 | v1 | draft |
| Diabetic kidney disease | `cond.diabetic-kidney-disease` | Renal | 7 / 13 | 18 | 5 | v1 | draft |
| Polycystic kidney disease | `cond.polycystic-kidney-disease` | Renal | 8 / 15 | 18 | 5 | v1 | draft |
| Renal artery stenosis | `cond.renal-artery-stenosis` | Renal | 9 / 12 | 15 | 5 | v1 | draft |
| Nephrotic syndrome | `cond.nephrotic-syndrome` | Renal | 9 / 14 | 16 | 8 | v1 | draft |
| Glomerulonephritis and the nephritic syndrome | `cond.glomerulonephritis` | Renal | 8 / 14 | 14 | 8 | v1 | draft |
| Renal tubular acidosis | `cond.renal-tubular-acidosis` | Renal | 10 / 13 | 16 | 7 | v1 | draft |
| Kidney stones | `cond.kidney-stones` | Renal | 10 / 12 | 14 | 7 | v1 | draft |
| Urinary tract obstruction and hydronephrosis | `cond.obstructive-uropathy` | Renal | 12 / 14 | 15 | 7 | v1 | draft |
| Acute urinary retention | `cond.urinary-retention` | Renal | 10 / 12 | 12 | 6 | v1 | draft |
| Neurogenic bladder | `cond.neurogenic-bladder` | Renal | 8 / 11 | 17 | 7 | v1 | draft |
| Urinary tract infection (cystitis) | `cond.urinary-tract-infection` | Renal | 8 / 10 | 10 | 7 | v1 | draft |
| Pyelonephritis | `cond.pyelonephritis` | Renal | 11 / 14 | 18 | 9 | v1 | draft |
| Hyponatremia | `cond.hyponatremia` | Renal | 11 / 14 | 13 | 9 | v1 | draft |
| Hypernatremia | `cond.hypernatremia` | Renal | 12 / 15 | 17 | 7 | v1 | draft |
| Hypokalemia | `cond.hypokalemia` | Renal | 11 / 15 | 16 | 8 | v1 | draft |
| Hypomagnesemia | `cond.hypomagnesemia` | Renal | 11 / 14 | 15 | 9 | v1 | draft |
| Hypophosphatemia | `cond.hypophosphatemia` | Renal | 12 / 15 | 15 | 9 | v1 | draft |
| Renal cell carcinoma | `cond.renal-cell-carcinoma` | Renal | 11 / 15 | 17 | 10 | v1 | draft |
| Bladder cancer | `cond.bladder-cancer` | Renal | 10 / 14 | 13 | 8 | v1 | draft |
| Upper gastrointestinal bleeding | `cond.upper-gi-bleeding` | Digestive | 10 / 13 | 13 | 6 | v1 | draft |
| Lower gastrointestinal bleeding | `cond.lower-gi-bleeding` | Digestive | 9 / 12 | 12 | 6 | v1 | draft |
| Esophageal varices and variceal bleeding | `cond.variceal-bleeding` | Digestive | 10 / 12 | 15 | 7 | v1 | draft |
| Peptic ulcer disease | `cond.peptic-ulcer-disease` | Digestive | 8 / 12 | 11 | 6 | v1 | draft |
| Gastroesophageal reflux disease | `cond.gerd` | Digestive | 9 / 12 | 11 | 5 | v1 | draft |
| Appendicitis | `cond.appendicitis` | Digestive | 8 / 12 | 12 | 6 | v1 | draft |
| Diverticulitis | `cond.diverticulitis` | Digestive | 8 / 10 | 10 | 5 | v1 | draft |
| Bowel obstruction | `cond.bowel-obstruction` | Digestive | 10 / 12 | 13 | 6 | v1 | draft |
| Paralytic ileus | `cond.paralytic-ileus` | Digestive | 9 / 11 | 12 | 6 | v1 | draft |
| Gastrointestinal perforation and peritonitis | `cond.gi-perforation` | Digestive | 9 / 12 | 12 | 6 | v1 | draft |
| Mesenteric ischemia | `cond.mesenteric-ischemia` | Digestive | 10 / 12 | 12 | 6 | v1 | draft |
| Viral hepatitis | `cond.viral-hepatitis` | Digestive | 8 / 12 | 11 | 8 | v1 | draft |
| Alcohol-related liver disease | `cond.alcohol-related-liver-disease` | Digestive | 10 / 14 | 16 | 6 | v1 | draft |
| Metabolic dysfunction-associated steatotic liver disease | `cond.steatotic-liver-disease` | Digestive | 9 / 13 | 14 | 7 | v1 | draft |
| Cirrhosis | `cond.cirrhosis` | Digestive | 14 / 19 | 25 | 10 | v1 | draft |
| Portal hypertension | `cond.portal-hypertension` | Digestive | 11 / 15 | 18 | 7 | v1 | draft |
| Hepatic encephalopathy | `cond.hepatic-encephalopathy` | Digestive | 10 / 13 | 15 | 7 | v1 | draft |
| Spontaneous bacterial peritonitis | `cond.spontaneous-bacterial-peritonitis` | Digestive | 11 / 12 | 12 | 6 | v1 | draft |
| Acute liver failure | `cond.acute-liver-failure` | Digestive | 9 / 11 | 14 | 8 | v1 | draft |
| Gallstones and biliary colic | `cond.gallstones` | Digestive | 9 / 12 | 12 | 6 | v1 | draft |
| Acute cholecystitis | `cond.acute-cholecystitis` | Digestive | 10 / 11 | 11 | 7 | v1 | draft |
| Acute cholangitis | `cond.acute-cholangitis` | Digestive | 9 / 13 | 13 | 7 | v1 | draft |
| Acute pancreatitis | `cond.acute-pancreatitis` | Digestive | 11 / 14 | 14 | 7 | v1 | draft |
| Gastroenteritis | `cond.gastroenteritis` | Digestive | 9 / 14 | 16 | 7 | v1 | draft |
| Clostridioides difficile infection | `cond.c-difficile-infection` | Digestive | 11 / 12 | 13 | 5 | v1 | draft |
| Inflammatory bowel disease (Crohn disease and ulcerative colitis) | `cond.inflammatory-bowel-disease` | Digestive | 12 / 16 | 16 | 6 | v1 | draft |
| Celiac disease | `cond.celiac-disease` | Digestive | 7 / 14 | 13 | 8 | v1 | draft |
| Colorectal cancer | `cond.colorectal-cancer` | Digestive | 11 / 13 | 13 | 7 | v1 | draft |
| Muscle strain and tear | `cond.muscle-strain` | Muscular | 9 / 12 | 14 | 6 | v1 | draft |
| Muscle contusion | `cond.muscle-contusion` | Muscular | 8 / 10 | 11 | 5 | v1 | draft |
| Delayed-onset muscle soreness | `cond.delayed-onset-muscle-soreness` | Muscular | 7 / 8 | 8 | 5 | v1 | draft |
| Tendinopathy | `cond.tendinopathy` | Muscular | 8 / 9 | 10 | 3 | v1 | draft |
| Tendon rupture | `cond.tendon-rupture` | Muscular | 8 / 10 | 10 | 5 | v1 | draft |
| Rotator cuff tear | `cond.rotator-cuff-tear` | Muscular | 8 / 10 | 10 | 3 | v1 | draft |
| Mechanical low back strain | `cond.low-back-strain` | Muscular | 7 / 9 | 10 | 4 | v1 | draft |
| Rhabdomyolysis | `cond.rhabdomyolysis` | Muscular | 10 / 14 | 20 | 4 | v1 | draft |
| Crush syndrome | `cond.crush-syndrome` | Muscular | 9 / 11 | 14 | 5 | v1 | draft |
| Acute compartment syndrome | `cond.compartment-syndrome` | Muscular | 7 / 10 | 11 | 7 | v1 | draft |
| Myasthenia gravis | `cond.myasthenia-gravis` | Muscular | 9 / 13 | 16 | 7 | v1 | draft |
| Myasthenic crisis | `cond.myasthenic-crisis` | Muscular | 10 / 13 | 17 | 6 | v1 | draft |
| Lambert–Eaton myasthenic syndrome | `cond.lambert-eaton-syndrome` | Muscular | 8 / 12 | 12 | 7 | v1 | draft |
| Botulism | `cond.botulism` | Muscular | 10 / 13 | 13 | 8 | v1 | draft |
| Organophosphate poisoning | `cond.organophosphate-poisoning` | Muscular | 11 / 14 | 19 | 4 | v1 | draft |
| Tetanus | `cond.tetanus` | Muscular | 10 / 12 | 14 | 8 | v1 | draft |
| Duchenne and Becker muscular dystrophy | `cond.muscular-dystrophy` | Muscular | 8 / 10 | 12 | 4 | v1 | draft |
| Myotonic dystrophy | `cond.myotonic-dystrophy` | Muscular | 9 / 9 | 10 | 4 | v1 | draft |
| Inflammatory myopathies (polymyositis and dermatomyositis) | `cond.inflammatory-myopathy` | Muscular | 8 / 10 | 10 | 4 | v1 | draft |
| Drug-induced myopathy | `cond.drug-induced-myopathy` | Muscular | 7 / 8 | 8 | 4 | v1 | draft |
| Metabolic myopathies | `cond.metabolic-myopathy` | Muscular | 8 / 9 | 9 | 3 | v1 | draft |
| Periodic paralysis | `cond.periodic-paralysis` | Muscular | 7 / 8 | 9 | 4 | v1 | draft |
| ICU-acquired weakness | `cond.icu-acquired-weakness` | Muscular | 9 / 10 | 12 | 5 | v1 | draft |
| Sarcopenia | `cond.sarcopenia` | Muscular | 8 / 9 | 12 | 4 | v1 | draft |
| Malignant hyperthermia | `cond.malignant-hyperthermia` | Muscular | 10 / 11 | 13 | 6 | v1 | draft |
| Neuroleptic malignant syndrome | `cond.neuroleptic-malignant-syndrome` | Muscular | 11 / 12 | 14 | 6 | v1 | draft |
| Fibromyalgia | `cond.fibromyalgia` | Muscular | 8 / 9 | 11 | 3 | v1 | draft |
| Polymyalgia rheumatica | `cond.polymyalgia-rheumatica` | Muscular | 8 / 9 | 9 | 6 | v1 | draft |
| Fractures: types and principles | `cond.fracture` | Skeletal | 10 / 12 | 12 | 6 | v1 | draft |
| Open fracture | `cond.open-fracture` | Skeletal | 9 / 11 | 13 | 6 | v1 | draft |
| Hip fracture | `cond.hip-fracture` | Skeletal | 11 / 12 | 12 | 8 | v1 | draft |
| Femoral shaft fracture | `cond.femoral-shaft-fracture` | Skeletal | 9 / 12 | 14 | 7 | v1 | draft |
| Pelvic fracture | `cond.pelvic-fracture` | Skeletal | 9 / 11 | 13 | 6 | v1 | draft |
| Distal radius fracture | `cond.distal-radius-fracture` | Skeletal | 7 / 9 | 10 | 5 | v1 | draft |
| Ankle fracture | `cond.ankle-fracture` | Skeletal | 9 / 10 | 10 | 7 | v1 | draft |
| Rib fractures | `cond.rib-fractures` | Skeletal | 9 / 11 | 13 | 5 | v1 | draft |
| Spinal fractures | `cond.spinal-fracture` | Skeletal | 9 / 12 | 11 | 8 | v1 | draft |
| Stress fracture | `cond.stress-fracture` | Skeletal | 8 / 9 | 9 | 6 | v1 | draft |
| Pathological fracture | `cond.pathological-fracture` | Skeletal | 10 / 11 | 11 | 7 | v1 | draft |
| Growth-plate injury | `cond.growth-plate-injury` | Skeletal | 6 / 8 | 7 | 4 | v1 | draft |
| Joint dislocation | `cond.dislocation` | Skeletal | 8 / 10 | 11 | 4 | v1 | draft |
| Shoulder dislocation | `cond.shoulder-dislocation` | Skeletal | 8 / 9 | 8 | 4 | v1 | draft |
| Ligament sprain | `cond.sprain` | Skeletal | 6 / 9 | 9 | 6 | v1 | draft |
| Knee ligament and meniscal injury | `cond.knee-ligament-injury` | Skeletal | 7 / 9 | 9 | 5 | v1 | draft |
| Fat embolism syndrome | `cond.fat-embolism-syndrome` | Skeletal | 8 / 11 | 12 | 6 | v1 | draft |
| Traumatic amputation | `cond.traumatic-amputation` | Skeletal | 7 / 10 | 12 | 6 | v1 | draft |
| Avascular necrosis | `cond.avascular-necrosis` | Skeletal | 8 / 8 | 7 | 5 | v1 | draft |
| Osteoporosis | `cond.osteoporosis` | Skeletal | 9 / 10 | 10 | 7 | v1 | draft |
| Osteomalacia and rickets | `cond.osteomalacia` | Skeletal | 9 / 10 | 12 | 7 | v1 | draft |
| Osteomyelitis | `cond.osteomyelitis` | Skeletal | 8 / 10 | 10 | 6 | v1 | draft |
| Septic arthritis | `cond.septic-arthritis` | Skeletal | 8 / 9 | 9 | 5 | v1 | draft |
| Osteoarthritis | `cond.osteoarthritis` | Skeletal | 7 / 10 | 12 | 6 | v1 | draft |
| Rheumatoid arthritis | `cond.rheumatoid-arthritis` | Skeletal | 8 / 10 | 10 | 6 | v1 | draft |
| Gout | `cond.gout` | Skeletal | 7 / 11 | 12 | 7 | v1 | draft |
| Ankylosing spondylitis | `cond.ankylosing-spondylitis` | Skeletal | 6 / 10 | 10 | 6 | v1 | draft |
| Disc herniation and sciatica | `cond.disc-herniation` | Skeletal | 7 / 9 | 10 | 5 | v1 | draft |
| Thermal burns | `cond.thermal-burns` | Integumentary | 14 / 16 | 17 | 8 | v1 | draft |
| Chemical burns | `cond.chemical-burns` | Integumentary | 9 / 11 | 12 | 5 | v1 | draft |
| Electrical injury | `cond.electrical-injury` | Integumentary | 8 / 10 | 10 | 7 | v1 | draft |
| Sunburn | `cond.sunburn` | Integumentary | 7 / 8 | 9 | 3 | v1 | draft |
| Frostbite | `cond.frostbite` | Integumentary | 8 / 11 | 12 | 6 | v1 | draft |
| Hypothermia | `cond.hypothermia` | Integumentary | 9 / 11 | 13 | 6 | v1 | draft |
| Heat exhaustion and heat stroke | `cond.heat-illness` | Integumentary | 12 / 14 | 18 | 8 | v1 | draft |
| Cellulitis and erysipelas | `cond.cellulitis` | Integumentary | 7 / 9 | 9 | 5 | v1 | draft |
| Skin abscess | `cond.skin-abscess` | Integumentary | 6 / 9 | 10 | 4 | v1 | draft |
| Impetigo | `cond.impetigo` | Integumentary | 7 / 8 | 8 | 3 | v1 | draft |
| Necrotizing soft-tissue infection | `cond.necrotizing-soft-tissue-infection` | Integumentary | 9 / 12 | 14 | 7 | v1 | draft |
| Shingles (herpes zoster) | `cond.shingles` | Integumentary | 7 / 9 | 10 | 4 | v1 | draft |
| Fungal skin infections | `cond.fungal-skin-infections` | Integumentary | 6 / 9 | 9 | 3 | v1 | draft |
| Scabies | `cond.scabies` | Integumentary | 7 / 9 | 8 | 5 | v1 | draft |
| Lacerations and abrasions | `cond.lacerations` | Integumentary | 8 / 9 | 8 | 6 | v1 | draft |
| Bite wounds | `cond.bite-wounds` | Integumentary | 6 / 8 | 7 | 5 | v1 | draft |
| Pressure injury | `cond.pressure-injury` | Integumentary | 7 / 8 | 8 | 7 | v1 | draft |
| Venous and arterial leg ulcers | `cond.leg-ulcers` | Integumentary | 8 / 10 | 10 | 4 | v1 | draft |
| Diabetic foot ulcer | `cond.diabetic-foot-ulcer` | Integumentary | 9 / 10 | 12 | 7 | v1 | draft |
| Atopic dermatitis (eczema) | `cond.atopic-dermatitis` | Integumentary | 7 / 8 | 9 | 4 | v1 | draft |
| Contact dermatitis | `cond.contact-dermatitis` | Integumentary | 7 / 8 | 8 | 4 | v1 | draft |
| Psoriasis | `cond.psoriasis` | Integumentary | 7 / 10 | 9 | 6 | v1 | draft |
| Acne | `cond.acne` | Integumentary | 7 / 9 | 9 | 5 | v1 | draft |
| Drug rash (exanthematous drug eruption) | `cond.drug-eruption` | Integumentary | 6 / 8 | 8 | 4 | v1 | draft |
| Stevens–Johnson syndrome and toxic epidermal necrolysis | `cond.stevens-johnson-syndrome` | Integumentary | 8 / 9 | 9 | 7 | v1 | draft |
| Melanoma | `cond.melanoma` | Integumentary | 7 / 10 | 10 | 7 | v1 | draft |
| Basal cell carcinoma | `cond.basal-cell-carcinoma` | Integumentary | 4 / 6 | 5 | 1 (localized) | v1 | draft |
| Cutaneous squamous cell carcinoma | `cond.squamous-cell-carcinoma-skin` | Integumentary | 6 / 8 | 8 | 4 | v1 | draft |
| Type 1 diabetes | `cond.type-1-diabetes` | Endocrine | 13 / 15 | 17 | 10 | v1 | draft |
| Type 2 diabetes | `cond.type-2-diabetes` | Endocrine | 11 / 14 | 16 | 8 | v1 | draft |
| Gestational diabetes | `cond.gestational-diabetes` | Endocrine | 11 / 12 | 11 | 6 | v1 | draft |
| Metabolic syndrome and prediabetes | `cond.metabolic-syndrome` | Endocrine | 9 / 13 | 13 | 9 | v1 | draft |
| Obesity | `cond.obesity` | Endocrine | 10 / 13 | 14 | 9 | v1 | draft |
| Diabetic ketoacidosis | `cond.diabetic-ketoacidosis` | Endocrine | 13 / 16 | 18 | 8 | v1 | draft |
| Hyperosmolar hyperglycemic state | `cond.hyperosmolar-hyperglycemic-state` | Endocrine | 10 / 13 | 15 | 8 | v1 | draft |
| Hypoglycemia | `cond.hypoglycemia` | Endocrine | 9 / 13 | 14 | 6 | v1 | draft |
| Hypothyroidism | `cond.hypothyroidism` | Endocrine | 11 / 16 | 15 | 10 | v1 | draft |
| Myxedema coma | `cond.myxedema-coma` | Endocrine | 10 / 13 | 18 | 8 | v1 | draft |
| Hyperthyroidism | `cond.hyperthyroidism` | Endocrine | 13 / 16 | 16 | 8 | v1 | draft |
| Graves disease | `cond.graves-disease` | Endocrine | 11 / 13 | 12 | 9 | v1 | draft |
| Thyroid storm | `cond.thyroid-storm` | Endocrine | 9 / 12 | 15 | 8 | v1 | draft |
| Thyroid nodules and thyroid cancer | `cond.thyroid-nodules-and-cancer` | Endocrine | 11 / 13 | 13 | 6 | v1 | draft |
| Adrenal insufficiency | `cond.adrenal-insufficiency` | Endocrine | 10 / 13 | 14 | 6 | v1 | draft |
| Adrenal crisis | `cond.adrenal-crisis` | Endocrine | 9 / 10 | 14 | 5 | v1 | draft |
| Cushing syndrome | `cond.cushing-syndrome` | Endocrine | 9 / 12 | 13 | 9 | v1 | draft |
| Primary aldosteronism | `cond.primary-aldosteronism` | Endocrine | 10 / 13 | 14 | 6 | v1 | draft |
| Pheochromocytoma | `cond.pheochromocytoma` | Endocrine | 10 / 12 | 14 | 4 | v1 | draft |
| Hypopituitarism | `cond.hypopituitarism` | Endocrine | 9 / 12 | 12 | 6 | v1 | draft |
| Pituitary adenoma | `cond.pituitary-adenoma` | Endocrine | 8 / 12 | 12 | 4 | v1 | draft |
| Pituitary apoplexy | `cond.pituitary-apoplexy` | Endocrine | 9 / 11 | 11 | 4 | v1 | draft |
| Acromegaly | `cond.acromegaly` | Endocrine | 7 / 10 | 10 | 6 | v1 | draft |
| Diabetes insipidus | `cond.diabetes-insipidus` | Endocrine | 8 / 11 | 12 | 5 | v1 | draft |
| Syndrome of inappropriate antidiuresis (SIADH) | `cond.siadh` | Endocrine | 8 / 11 | 11 | 6 | v1 | draft |
| Hypercalcemia | `cond.hypercalcemia` | Endocrine | 8 / 11 | 12 | 7 | v1 | draft |
| Hypocalcemia | `cond.hypocalcemia` | Endocrine | 8 / 11 | 13 | 6 | v1 | draft |
| Hyperparathyroidism | `cond.hyperparathyroidism` | Endocrine | 8 / 12 | 13 | 6 | v1 | draft |
| Sepsis | `cond.sepsis` | Lymphatic / immune | 13 / 15 | 18 | 7 | v1 | draft |
| Septic shock | `cond.septic-shock` | Lymphatic / immune | 10 / 15 | 19 | 8 | v1 | draft |
| Febrile neutropenia | `cond.febrile-neutropenia` | Lymphatic / immune | 9 / 12 | 15 | 6 | v1 | draft |
| Toxic shock syndrome | `cond.toxic-shock-syndrome` | Lymphatic / immune | 11 / 13 | 15 | 8 | v1 | draft |
| HIV infection | `cond.hiv` | Lymphatic / immune | 10 / 15 | 15 | 7 | v1 | draft |
| Primary immunodeficiency | `cond.primary-immunodeficiency` | Lymphatic / immune | 9 / 15 | 16 | 6 | v1 | draft |
| Immunosuppression from drugs and disease | `cond.secondary-immunodeficiency` | Lymphatic / immune | 11 / 14 | 16 | 8 | v1 | draft |
| Asplenia and post-splenectomy infection | `cond.asplenia` | Lymphatic / immune | 9 / 13 | 14 | 6 | v1 | draft |
| Systemic lupus erythematosus | `cond.systemic-lupus-erythematosus` | Lymphatic / immune | 12 / 15 | 15 | 8 | v1 | draft |
| Systemic vasculitis | `cond.systemic-vasculitis` | Lymphatic / immune | 11 / 14 | 14 | 9 | v1 | draft |
| Sarcoidosis | `cond.sarcoidosis` | Lymphatic / immune | 11 / 14 | 14 | 9 | v1 | draft |
| Allergic rhinitis | `cond.allergic-rhinitis` | Lymphatic / immune | 8 / 12 | 13 | 3 | v1 | draft |
| Food allergy | `cond.food-allergy` | Lymphatic / immune | 9 / 13 | 17 | 7 | v1 | draft |
| Drug allergy | `cond.drug-allergy` | Lymphatic / immune | 10 / 13 | 13 | 7 | v1 | draft |
| Angioedema | `cond.angioedema` | Lymphatic / immune | 10 / 12 | 11 | 6 | v1 | draft |
| Transplant rejection | `cond.transplant-rejection` | Lymphatic / immune | 9 / 12 | 12 | 6 | v1 | draft |
| Graft-versus-host disease | `cond.graft-versus-host-disease` | Lymphatic / immune | 9 / 12 | 13 | 6 | v1 | draft |
| Cytokine release syndrome | `cond.cytokine-release-syndrome` | Lymphatic / immune | 8 / 12 | 11 | 6 | v1 | draft |
| Lymphedema | `cond.lymphedema` | Lymphatic / immune | 8 / 10 | 10 | 5 | v1 | draft |
| Lymphadenitis and lymphangitis | `cond.lymphadenitis` | Lymphatic / immune | 9 / 12 | 11 | 7 | v1 | draft |
| Splenic injury | `cond.splenic-injury` | Lymphatic / immune | 9 / 14 | 15 | 7 | v1 | draft |
| Influenza | `cond.influenza` | Lymphatic / immune | 10 / 13 | 13 | 6 | v1 | draft |
| COVID-19 | `cond.covid-19` | Lymphatic / immune | 9 / 14 | 13 | 6 | v1 | draft |
| Infectious mononucleosis | `cond.infectious-mononucleosis` | Lymphatic / immune | 8 / 13 | 12 | 7 | v1 | draft |
| Malaria | `cond.malaria` | Lymphatic / immune | 13 / 17 | 18 | 10 | v1 | draft |
| Lyme disease | `cond.lyme-disease` | Lymphatic / immune | 9 / 11 | 10 | 5 | v1 | draft |
| Healthcare-associated infection | `cond.healthcare-associated-infection` | Lymphatic / immune | 11 / 13 | 14 | 7 | v1 | draft |
| Multidrug-resistant organisms | `cond.multidrug-resistant-organisms` | Lymphatic / immune | 10 / 12 | 14 | 7 | v1 | draft |
| Ectopic pregnancy | `cond.ectopic-pregnancy` | Reproductive | 9 / 14 | 14 | 6 | v1 | draft |
| Early pregnancy loss (miscarriage) | `cond.miscarriage` | Reproductive | 7 / 10 | 9 | 7 | v1 | draft |
| Hyperemesis gravidarum | `cond.hyperemesis-gravidarum` | Reproductive | 8 / 12 | 13 | 5 | v1 | draft |
| Pre-eclampsia | `cond.pre-eclampsia` | Reproductive | 11 / 14 | 15 | 7 | v1 | draft |
| Eclampsia | `cond.eclampsia` | Reproductive | 8 / 11 | 12 | 5 | v1 | draft |
| HELLP syndrome | `cond.hellp-syndrome` | Reproductive | 7 / 10 | 11 | 4 | v1 | draft |
| Placental abruption | `cond.placental-abruption` | Reproductive | 7 / 10 | 11 | 5 | v1 | draft |
| Placenta previa | `cond.placenta-previa` | Reproductive | 7 / 10 | 10 | 5 | v1 | draft |
| Preterm labor | `cond.preterm-labor` | Reproductive | 9 / 12 | 13 | 7 | v1 | draft |
| Postpartum hemorrhage | `cond.postpartum-hemorrhage` | Reproductive | 8 / 11 | 14 | 6 | v1 | draft |
| Shoulder dystocia | `cond.shoulder-dystocia` | Reproductive | 7 / 8 | 8 | 5 | v1 | draft |
| Umbilical cord prolapse | `cond.cord-prolapse` | Reproductive | 7 / 8 | 9 | 4 | v1 | draft |
| Mastitis | `cond.mastitis` | Reproductive | 6 / 8 | 8 | 6 | v1 | draft |
| Ovarian torsion | `cond.ovarian-torsion` | Reproductive | 7 / 9 | 10 | 5 | v1 | draft |
| Ovarian cysts | `cond.ovarian-cysts` | Reproductive | 7 / 10 | 11 | 6 | v1 | draft |
| Polycystic ovary syndrome | `cond.polycystic-ovary-syndrome` | Reproductive | 10 / 14 | 16 | 7 | v1 | draft |
| Endometriosis | `cond.endometriosis` | Reproductive | 9 / 12 | 13 | 7 | v1 | draft |
| Uterine fibroids | `cond.uterine-fibroids` | Reproductive | 7 / 10 | 11 | 6 | v1 | draft |
| Infertility | `cond.infertility` | Reproductive | 9 / 12 | 11 | 7 | v1 | draft |
| Pelvic inflammatory disease | `cond.pelvic-inflammatory-disease` | Reproductive | 7 / 9 | 9 | 4 | v1 | draft |
| Chlamydia and gonorrhea | `cond.chlamydia-and-gonorrhea` | Reproductive | 7 / 10 | 9 | 6 | v1 | draft |
| Syphilis | `cond.syphilis` | Reproductive | 8 / 11 | 10 | 6 | v1 | draft |
| Testicular torsion | `cond.testicular-torsion` | Reproductive | 8 / 9 | 9 | 5 | v1 | draft |
| Epididymitis and orchitis | `cond.epididymitis` | Reproductive | 7 / 9 | 9 | 5 | v1 | draft |
| Benign prostatic hyperplasia | `cond.benign-prostatic-hyperplasia` | Reproductive | 9 / 12 | 14 | 7 | v1 | draft |
| Breast cancer | `cond.breast-cancer` | Reproductive | 10 / 15 | 16 | 9 | v1 | draft |
| Cervical cancer | `cond.cervical-cancer` | Reproductive | 7 / 11 | 12 | 7 | v1 | draft |
| Prostate cancer | `cond.prostate-cancer` | Reproductive | 7 / 11 | 12 | 7 | v1 | draft |
| Iron deficiency anemia | `cond.iron-deficiency-anemia` | Hematology & Labs | 9 / 12 | 12 | 6 | v1 | draft |
| Megaloblastic anemia (vitamin B12 and folate deficiency) | `cond.megaloblastic-anemia` | Hematology & Labs | 10 / 13 | 13 | 6 | v1 | draft |
| Anemia of chronic disease | `cond.anemia-of-chronic-disease` | Hematology & Labs | 9 / 11 | 14 | 5 | v1 | draft |
| Autoimmune hemolytic anemia | `cond.autoimmune-hemolytic-anemia` | Hematology & Labs | 10 / 12 | 13 | 6 | v1 | draft |
| G6PD deficiency | `cond.g6pd-deficiency` | Hematology & Labs | 11 / 13 | 14 | 5 | v1 | draft |
| Aplastic anemia | `cond.aplastic-anemia` | Hematology & Labs | 11 / 13 | 14 | 5 | v1 | draft |
| Sickle cell disease | `cond.sickle-cell-disease` | Hematology & Labs | 12 / 16 | 17 | 9 | v1 | draft |
| Acute chest syndrome | `cond.acute-chest-syndrome` | Hematology & Labs | 9 / 11 | 13 | 5 | v1 | draft |
| Thalassemia | `cond.thalassemia` | Hematology & Labs | 13 / 14 | 16 | 6 | v1 | draft |
| Hemorrhagic shock | `cond.hemorrhagic-shock` | Hematology & Labs | 13 / 15 | 20 | 6 | v1 | draft |
| Trauma-induced coagulopathy | `cond.trauma-induced-coagulopathy` | Hematology & Labs | 10 / 13 | 20 | 3 | v1 | draft |
| Hemophilia | `cond.hemophilia` | Hematology & Labs | 9 / 11 | 11 | 6 | v1 | draft |
| Von Willebrand disease | `cond.von-willebrand-disease` | Hematology & Labs | 10 / 12 | 14 | 8 | v1 | draft |
| Disseminated intravascular coagulation | `cond.disseminated-intravascular-coagulation` | Hematology & Labs | 11 / 13 | 15 | 7 | v1 | draft |
| Anticoagulant-associated bleeding | `cond.anticoagulant-associated-bleeding` | Hematology & Labs | 7 / 11 | 13 | 5 | v1 | draft |
| Immune thrombocytopenia | `cond.immune-thrombocytopenia` | Hematology & Labs | 7 / 11 | 13 | 6 | v1 | draft |
| Thrombotic thrombocytopenic purpura | `cond.thrombotic-thrombocytopenic-purpura` | Hematology & Labs | 8 / 10 | 10 | 6 | v1 | draft |
| Heparin-induced thrombocytopenia | `cond.heparin-induced-thrombocytopenia` | Hematology & Labs | 9 / 12 | 12 | 8 | v1 | draft |
| Deep vein thrombosis | `cond.deep-vein-thrombosis` | Hematology & Labs | 7 / 11 | 11 | 6 | v1 | draft |
| Thrombophilia | `cond.thrombophilia` | Hematology & Labs | 7 / 10 | 9 | 7 | v1 | draft |
| Acute leukemia | `cond.acute-leukemia` | Hematology & Labs | 8 / 11 | 11 | 7 | v1 | draft |
| Chronic leukemia | `cond.chronic-leukemia` | Hematology & Labs | 6 / 10 | 11 | 4 | v1 | draft |
| Hodgkin lymphoma | `cond.hodgkin-lymphoma` | Hematology & Labs | 6 / 10 | 9 | 6 | v1 | draft |
| Non-Hodgkin lymphoma | `cond.non-hodgkin-lymphoma` | Hematology & Labs | 6 / 11 | 10 | 7 | v1 | draft |
| Multiple myeloma | `cond.multiple-myeloma` | Hematology & Labs | 9 / 10 | 11 | 7 | v1 | draft |
| Myeloproliferative neoplasms | `cond.myeloproliferative-neoplasms` | Hematology & Labs | 8 / 12 | 14 | 6 | v1 | draft |
| Tumor lysis syndrome | `cond.tumor-lysis-syndrome` | Hematology & Labs | 9 / 10 | 13 | 7 | v1 | draft |
| Transfusion reactions | `cond.transfusion-reactions` | Hematology & Labs | 10 / 12 | 13 | 6 | v1 | draft |

Reviewer notes per graph are in `CLINICAL_REVIEW_QUEUE.md`.

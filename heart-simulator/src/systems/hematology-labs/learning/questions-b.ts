import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Hematology and laboratory question bank, part B: findings, anemias, bleeding and platelet disorders, thrombosis,
 * blood cancers, transfusion and the drugs of the module. Every keyed answer rests on the canonical page(s) in `refs`
 * (draft: awaiting clinical review). No doses are given; reversal and transfusion choices follow local protocol.
 */
const q = (
  slug: string,
  topic: string,
  type: Question['type'],
  difficulty: Question['difficulty'],
  stem: string,
  options: string[],
  answer: number,
  explanation: string,
  refs: string[],
  sources: string[],
  roles?: PlatformRole[],
): Question => ({ id: `hematology-labs.q.${slug}`, topic, type, stem, options, answer, explanation, refs, ...(roles ? { roles } : {}), difficulty, sources });

const FIND = 'Blood count and bleeding findings';
const ANEMIA = 'Anemias and hemoglobin disorders';
const BLEED = 'Bleeding and platelet disorders';
const CLOT = 'Thrombosis';
const CANCER = 'Blood cancers';
const TRANSFUSION = 'Transfusion and major hemorrhage';
const DRUGS = 'Hemostatic and blood-forming drugs';

const OPENSTAX = 'src.openstax-ap2e';
const TIETZ = 'src.tietz';
const AABB = 'src.aabb-technical-manual';

const ACUTE_ROLES: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const PRESCRIBERS: PlatformRole[] = ['medical-student', 'er-doctor'];

export const PART: Question[] = [
  // ─── Blood count and bleeding findings (8) ────────────────────────────────
  q(
    'pallor-where-to-look', FIND, 'recall', 1,
    'Where is pallor from anemia most reliably looked for, including in people with darker skin?',
    ['The skin of the face', 'The soles of the feet only', 'The conjunctivae, the inner lips and the nail beds', 'The color of the urine'],
    2,
    'Skin color varies with pigment, temperature and lighting, so [[find.pallor|pallor]] is checked where the color comes mostly from blood: the conjunctivae, mucous membranes, nail beds and palmar creases. Pallor is an insensitive sign, and [[lab.hemoglobin|hemoglobin]] measurement confirms [[find.anemia|anemia]].',
    ['find.pallor', 'find.anemia', 'lab.hemoglobin'], [OPENSTAX],
  ),
  q(
    'thalassemia-trait-vs-iron-deficiency', FIND, 'interpretation', 3,
    'A well adult has a mild microcytic anemia, a red cell count at the upper end of the reference interval and a ferritin within the interval. Which cause is most suggested?',
    ['Vitamin B12 deficiency', 'Thalassemia trait', 'Iron deficiency from heavy periods', 'Aplastic anemia'],
    1,
    'Thalassemia trait typically gives very small cells with a relatively high [[lab.rbc-count|red cell count]] and normal iron stores, whereas [[cond.iron-deficiency-anemia|iron deficiency]] lowers [[lab.ferritin|ferritin]] ([[find.microcytosis]], [[cond.thalassemia]]). Hemoglobin analysis confirms it; iron does not help and can harm with repeated courses.',
    ['find.microcytosis', 'cond.thalassemia', 'cond.iron-deficiency-anemia', 'lab.mcv', 'lab.ferritin'], [TIETZ],
  ),
  q(
    'macrocytosis-alcohol', FIND, 'recall', 2,
    'Which of these is a common cause of macrocytosis (large red cells)?',
    ['Iron deficiency', 'Thalassemia trait', 'Heavy alcohol use', 'Anemia of chronic disease'],
    2,
    'Alcohol, [[cond.cirrhosis|liver disease]], vitamin B12 or folate lack, hypothyroidism, some drugs such as [[drug.hydroxyurea|hydroxyurea]] and a high reticulocyte count can all raise the [[lab.mcv|MCV]] ([[find.macrocytosis]]). Iron deficiency and thalassemia make cells small.',
    ['find.macrocytosis', 'lab.mcv', 'cond.megaloblastic-anemia', 'cond.alcohol-related-liver-disease'], [TIETZ],
  ),
  q(
    'secondary-erythrocytosis-epo', FIND, 'interpretation', 3,
    'A long-term smoker with COPD has a high hemoglobin. Which result best supports a secondary erythrocytosis rather than polycythemia vera?',
    ['A low erythropoietin level', 'A raised white cell and platelet count with splenomegaly', 'A JAK2 mutation in the blood', 'An erythropoietin level that is normal or raised'],
    3,
    'Chronic hypoxia from [[cond.copd|COPD]] or smoking drives erythropoietin up, which drives red cell production ([[find.erythrocytosis]]). In polycythemia vera, one of the [[cond.myeloproliferative-neoplasms|myeloproliferative neoplasms]], the marrow makes cells independently, so erythropoietin is usually low and a JAK2 mutation is typical.',
    ['find.erythrocytosis', 'cond.myeloproliferative-neoplasms', 'phys.erythropoiesis', 'cond.copd'], [TIETZ, 'src.who-heme-myeloid-2022'],
  ),
  q(
    'febrile-neutropenia-act-now', FIND, 'decision', 2,
    'Ten days after chemotherapy a patient has a fever and feels unwell. What is the priority?',
    ['Urgent assessment, blood cultures and empirical intravenous antibiotics without waiting for the blood count', 'Give an antipyretic and recheck the temperature in 4 hours', 'Wait for the neutrophil count before deciding on antibiotics', 'Arrange an outpatient blood count tomorrow'],
    0,
    'Fever in a patient who may be [[find.neutropenia|neutropenic]] is treated as [[cond.febrile-neutropenia|febrile neutropenia]]: infection can progress quickly with few signs, so cultures and antibiotics are started promptly per local protocol ([[lab.absolute-neutrophil-count]]). An antipyretic only hides the warning.',
    ['find.neutropenia', 'cond.febrile-neutropenia', 'lab.absolute-neutrophil-count', 'lab.blood-culture'], [TIETZ], ACUTE_ROLES,
  ),
  q(
    'pancytopenia-with-blasts', FIND, 'decision', 2,
    'A 30-year-old has bruising, mouth ulcers and fatigue. The blood count shows low hemoglobin, low platelets and low neutrophils, and the film shows blasts. What is the right next step?',
    ['Start oral iron and review in 3 months', 'Urgent same-day referral to hematology', 'Repeat the count in 6 weeks', 'Reassure, as a viral illness is the likely cause'],
    1,
    '[[find.pancytopenia|Pancytopenia]] with blasts on the [[lab.blood-smear|film]] suggests [[cond.acute-leukemia|acute leukemia]], which can deteriorate within days from bleeding or infection and needs urgent specialist assessment. Diagnosis then rests on [[proc.bone-marrow-biopsy|marrow examination]] and [[lab.flow-cytometry|flow cytometry]].',
    ['find.pancytopenia', 'cond.acute-leukemia', 'lab.blood-smear', 'proc.bone-marrow-biopsy', 'tool.cbc-smear-trainer'], [TIETZ, 'src.who-heme-myeloid-2022'],
  ),
  q(
    'fever-with-petechiae', FIND, 'safety', 1,
    'A young adult has a fever, is unwell, and has a spreading non-blanching rash of tiny red-purple spots. What should be assumed until proven otherwise?',
    ['A simple viral rash that can be reviewed in a week', 'A drug allergy that needs only an antihistamine', 'Old bruising from minor knocks', 'Serious infection such as meningococcal sepsis, needing emergency care'],
    3,
    '[[find.petechiae-and-purpura|Petechiae]] do not blanch because blood is outside the vessels. With fever and illness they raise concern for [[cond.sepsis|sepsis]] or [[cond.meningitis|meningitis]] and need emergency treatment; afebrile petechiae point more towards [[find.thrombocytopenia|a low platelet count]].',
    ['find.petechiae-and-purpura', 'cond.sepsis', 'cond.meningitis', 'find.thrombocytopenia'], [OPENSTAX],
  ),
  q(
    'bleeding-pattern-platelet-vs-factor', FIND, 'interpretation', 2,
    'Which bleeding pattern most suggests a platelet or von Willebrand problem rather than a clotting factor deficiency?',
    ['Bleeding into joints and deep muscles', 'Delayed bleeding hours after a tooth extraction', 'Nosebleeds, gum bleeding, easy bruising and heavy menstrual bleeding', 'Large spreading bruises deep in the thigh'],
    2,
    'Problems with the platelet plug cause mucosal and skin bleeding soon after injury ([[find.abnormal-bleeding]], [[phys.primary-hemostasis]]). Deep joint and muscle bleeds and delayed bleeding are more typical of factor deficiencies such as [[cond.hemophilia|hemophilia]].',
    ['find.abnormal-bleeding', 'phys.primary-hemostasis', 'cond.von-willebrand-disease', 'cond.hemophilia'], [TIETZ, 'src.vwd-diagnosis-2021'],
  ),
  // ─── Anemias and hemoglobin disorders (9) ─────────────────────────────────
  q(
    'iron-deficiency-ask-why', ANEMIA, 'decision', 2,
    'A 64-year-old man has iron deficiency anemia confirmed by a low ferritin. He has no obvious bleeding. Besides starting iron, what is essential?',
    ['Nothing more, since iron deficiency is usually dietary in adults', 'Investigation of the gut for a source of blood loss, such as a bowel cancer', 'A bone marrow biopsy', 'A blood transfusion to replace his iron'],
    1,
    'In men and in women after the menopause, [[cond.iron-deficiency-anemia|iron deficiency]] is assumed to be from gut blood loss or malabsorption until shown otherwise, so guidelines recommend gastrointestinal investigation ([[cond.lower-gi-bleeding]], [[cond.upper-gi-bleeding]]). Treating the number without finding the cause can miss a cancer.',
    ['cond.iron-deficiency-anemia', 'cond.lower-gi-bleeding', 'cond.upper-gi-bleeding', 'drug.iron-therapy'], ['src.iron-deficiency-bsg-2021'], ['medical-student', 'er-doctor', 'nursing-student'],
  ),
  q(
    'iron-studies-in-iron-deficiency', ANEMIA, 'interpretation', 2,
    'Which iron study pattern is typical of uncomplicated iron deficiency?',
    ['High ferritin, low TIBC, high transferrin saturation', 'High ferritin, high TIBC, normal transferrin saturation', 'Normal ferritin, low TIBC, low transferrin saturation', 'Low ferritin, high TIBC, low transferrin saturation'],
    3,
    'When stores are empty, [[lab.ferritin|ferritin]] falls, the liver makes more transferrin so the [[lab.tibc|total iron-binding capacity]] rises, and [[lab.transferrin-saturation|transferrin saturation]] falls ([[panel.iron-studies]]). The third pattern is closer to [[cond.anemia-of-chronic-disease|anemia of chronic disease]].',
    ['panel.iron-studies', 'cond.iron-deficiency-anemia', 'lab.ferritin', 'lab.tibc', 'lab.transferrin-saturation'], [TIETZ],
  ),
  q(
    'anemia-chronic-disease-pattern', ANEMIA, 'interpretation', 3,
    'A patient with long-standing inflammatory disease has a mild normocytic anemia. Which finding fits anemia of chronic disease?',
    ['Very low ferritin with a high TIBC', 'Many schistocytes on the film', 'Ferritin normal or raised, low TIBC, low transferrin saturation', 'A high MCV with hypersegmented neutrophils'],
    2,
    'Inflammation raises hepcidin, which locks iron in stores: ferritin is normal or high, transferrin and [[lab.tibc|TIBC]] fall and little iron reaches the marrow ([[cond.anemia-of-chronic-disease]], [[phys.iron-metabolism]]). Iron deficiency can coexist, which makes interpretation harder.',
    ['cond.anemia-of-chronic-disease', 'phys.iron-metabolism', 'panel.iron-studies', 'lab.tibc'], [TIETZ],
  ),
  q(
    'hypersegmented-neutrophils', ANEMIA, 'recall', 2,
    'Which blood film finding is characteristic of megaloblastic anemia?',
    ['Sickle-shaped red cells', 'Hypersegmented neutrophils and large oval red cells', 'Many spherocytes', 'Target cells and basophilic stippling only'],
    1,
    'Impaired DNA synthesis in vitamin B12 or folate deficiency delays nuclear maturation, giving large oval red cells and neutrophils with too many nuclear lobes ([[cond.megaloblastic-anemia]], [[lab.blood-smear]]). Spherocytes suggest hemolysis or hereditary spherocytosis.',
    ['cond.megaloblastic-anemia', 'lab.blood-smear', 'find.macrocytosis', 'tool.cbc-smear-trainer'], [TIETZ],
  ),
  q(
    'warm-aiha-dat', ANEMIA, 'interpretation', 2,
    'A patient has anemia with signs of hemolysis and many spherocytes on the film. Which test best shows that antibodies are coating the red cells?',
    ['The direct antiglobulin (Coombs) test', 'The reticulocyte count', 'Serum ferritin', 'Hemoglobin electrophoresis'],
    0,
    'A positive [[lab.direct-antiglobulin-test|direct antiglobulin test]] shows antibody or complement bound to red cells, the hallmark of [[cond.autoimmune-hemolytic-anemia|autoimmune hemolytic anemia]]. The reticulocyte count shows the marrow response but not the cause, and a positive test needs interpretation in context.',
    ['cond.autoimmune-hemolytic-anemia', 'lab.direct-antiglobulin-test', 'panel.hemolysis'], [TIETZ, AABB],
  ),
  q(
    'g6pd-oxidant-trigger', ANEMIA, 'recall', 2,
    'In G6PD deficiency, what typically triggers an episode of hemolysis?',
    ['Cold exposure', 'Iron tablets', 'High altitude', 'Oxidative stress from some drugs, fava beans or infection'],
    3,
    'G6PD protects red cells against oxidative damage; without enough of it, oxidant drugs, fava beans or infection denature hemoglobin, forming Heinz bodies and "bite cells" ([[cond.g6pd-deficiency]]). Between episodes the blood count can be normal, and activity may test falsely normal during an episode when young cells predominate.',
    ['cond.g6pd-deficiency', 'panel.hemolysis', 'lab.blood-smear'], [TIETZ],
  ),
  q(
    'acute-chest-syndrome-recognition', ANEMIA, 'interpretation', 2,
    'An adult with sickle cell disease admitted with a pain crisis develops fever, chest pain, a falling oxygen saturation and a new shadow on the chest X-ray. What is the most likely diagnosis?',
    ['Simple rib pain from the crisis', 'Pulmonary edema from fluids alone', 'Acute chest syndrome', 'Anxiety with hyperventilation'],
    2,
    'A new pulmonary infiltrate with chest pain, fever, breathlessness or hypoxia in [[cond.sickle-cell-disease|sickle cell disease]] defines [[cond.acute-chest-syndrome|acute chest syndrome]], a leading cause of death that can worsen quickly and needs senior review. [[cond.pneumonia|Pneumonia]] and [[pulmonary-embolism|pulmonary embolism]] are differentials and may coexist.',
    ['cond.acute-chest-syndrome', 'cond.sickle-cell-disease', 'cond.pneumonia', 'pulmonary-embolism'], ['src.sickle-cell-nhlbi-2014'], ACUTE_ROLES,
  ),
  q(
    'sickle-pain-prompt-analgesia', ANEMIA, 'decision', 1,
    'A person with sickle cell disease arrives with severe pain typical of their usual crises. What is the most important early action?',
    ['Wait for blood results before treating pain', 'Rapid assessment and prompt, effective analgesia, reassessed often', 'Give a blood transfusion for every pain crisis', 'Withhold opioids because of concern about dependence'],
    1,
    'The NHLBI expert panel recommends rapid assessment and prompt analgesia for vaso-occlusive pain, with frequent reassessment ([[cond.sickle-cell-disease]]). Transfusion is not routine for uncomplicated pain, and delays or assumptions about drug seeking cause real harm.',
    ['cond.sickle-cell-disease', 'cond.acute-chest-syndrome'], ['src.sickle-cell-nhlbi-2014'], ACUTE_ROLES,
  ),
  q(
    'thalassemia-iron-overload', ANEMIA, 'recall', 2,
    'A young adult with transfusion-dependent beta thalassemia has received regular red cell transfusions for years. Which long-term problem needs regular monitoring and treatment?',
    ['Iron deficiency', 'Vitamin K deficiency', 'Iron overload affecting the heart, liver and endocrine glands', 'Low platelet count from transfusion'],
    2,
    'Each red cell unit adds iron that the body cannot excrete, so chronic transfusion causes iron overload, which can damage the heart, [[anat.liver|liver]] and endocrine organs; chelation and monitoring are part of care ([[cond.thalassemia]], [[drug.packed-red-blood-cells]]). This is why iron tablets are wrong here.',
    ['cond.thalassemia', 'drug.packed-red-blood-cells', 'lab.ferritin', 'phys.iron-metabolism'], [TIETZ],
  ),

  // ─── Bleeding and platelet disorders (6) ──────────────────────────────────
  q(
    'hemophilia-head-injury-factor-first', BLEED, 'decision', 3,
    'A man with severe hemophilia A falls and hits his head. He seems well. What should happen first?',
    ['Observe at home and return if he develops a headache', 'Give factor replacement promptly per his treatment plan, then image and observe', 'Give an intramuscular injection of vitamin K', 'Wait for a CT scan result before giving any factor'],
    1,
    'The World Federation of Hemophilia advises treating a possible head bleed in hemophilia with [[drug.clotting-factor-concentrates|factor concentrate]] immediately, before investigation, because bleeding can be delayed and fatal ([[cond.hemophilia]]). Vitamin K does not help, and intramuscular injections risk muscle bleeds.',
    ['cond.hemophilia', 'drug.clotting-factor-concentrates', 'find.abnormal-bleeding'], ['src.hemophilia-wfh-2020'], ACUTE_ROLES,
  ),
  q(
    'vwd-heavy-periods', BLEED, 'recall', 2,
    'Which description best fits von Willebrand disease?',
    ['An X-linked disorder affecting almost only males with joint bleeds', 'An acquired disorder caused only by heparin', 'A cancer of the bone marrow', 'The most common inherited bleeding disorder, often with heavy periods, nosebleeds and bleeding after dental work'],
    3,
    '[[cond.von-willebrand-disease|Von Willebrand disease]] is usually autosomal and affects both sexes; it often shows as mucosal bleeding such as heavy menstrual bleeding ([[find.abnormal-bleeding]]). The first option describes [[cond.hemophilia|hemophilia]]. Diagnosis needs specialist testing that ordinary clotting tests can miss.',
    ['cond.von-willebrand-disease', 'find.abnormal-bleeding', 'cond.hemophilia'], ['src.vwd-diagnosis-2021'],
  ),
  q(
    'dic-lab-pattern', BLEED, 'interpretation', 2,
    'A patient with severe sepsis is oozing from line sites. Which set of results most supports disseminated intravascular coagulation?',
    ['Low platelets, prolonged PT, low fibrinogen and a high D-dimer', 'Normal platelets, normal PT, high fibrinogen and normal D-dimer', 'Isolated prolonged aPTT with normal platelets', 'Low platelets with normal PT, aPTT and D-dimer'],
    0,
    'In [[cond.disseminated-intravascular-coagulation|DIC]] widespread clotting consumes platelets and factors and fibrinolysis raises [[lab.d-dimer|D-dimer]]; the ISTH score combines these tests ([[panel.coagulation]], [[lab.fibrinogen]]). Treatment centres on the cause, such as [[cond.sepsis|sepsis]], with products for bleeding.',
    ['cond.disseminated-intravascular-coagulation', 'panel.coagulation', 'lab.d-dimer', 'lab.fibrinogen', 'cond.sepsis'], ['src.dic-isth-2001', TIETZ],
  ),
  q(
    'ttp-emergency-plasma-exchange', BLEED, 'decision', 3,
    'A woman has confusion, a low platelet count and anemia with many red cell fragments (schistocytes) on the film. Thrombotic thrombocytopenic purpura is suspected. What is the key emergency treatment?',
    ['Routine platelet transfusion to raise the count', 'Oral iron and review in clinic', 'Urgent hematology involvement for therapeutic plasma exchange', 'Start heparin for presumed thrombosis'],
    2,
    '[[cond.thrombotic-thrombocytopenic-purpura|TTP]] is caused by severe lack of ADAMTS13 and is a medical emergency; urgent [[proc.therapeutic-plasma-exchange|plasma exchange]] is central, often started before the ADAMTS13 result returns. Platelet transfusion is generally avoided unless bleeding is life-threatening, as it may fuel microthrombi.',
    ['cond.thrombotic-thrombocytopenic-purpura', 'proc.therapeutic-plasma-exchange', 'find.thrombocytopenia', 'lab.blood-smear'], ['src.ttp-isth-2020'], ['er-doctor', 'medical-student', 'er-nurse'],
  ),
  q(
    'hit-stop-all-heparin', BLEED, 'safety', 3,
    'Seven days after starting heparin, a patient\'s platelet count has halved and a new leg thrombosis appears. What is the correct immediate approach while testing for heparin-induced thrombocytopenia?',
    ['Continue heparin and transfuse platelets', 'Stop heparin but allow heparin line flushes', 'Stop anticoagulation entirely because the platelets are low', 'Stop all heparin, including flushes, and start a non-heparin anticoagulant'],
    3,
    '[[cond.heparin-induced-thrombocytopenia|HIT]] is a prothrombotic immune reaction typically 5–10 days after starting [[heparin]]; the ASH guideline advises stopping all heparin and giving a non-heparin anticoagulant. Stopping anticoagulation leaves a high thrombosis risk, and platelet transfusion is generally avoided.',
    ['cond.heparin-induced-thrombocytopenia', 'heparin', 'find.thrombocytopenia', 'cond.deep-vein-thrombosis'], ['src.hit-ash-2018'], PRESCRIBERS,
  ),
  q(
    'itp-isolated-low-platelets', BLEED, 'interpretation', 2,
    'An otherwise well adult has petechiae and a low platelet count. Hemoglobin, white cells and the film are otherwise normal, apart from some large platelets. Which diagnosis fits best?',
    ['Acute leukemia', 'Immune thrombocytopenia', 'Disseminated intravascular coagulation', 'Thrombotic thrombocytopenic purpura'],
    1,
    'Isolated [[find.thrombocytopenia|thrombocytopenia]] with a normal film and a well patient suggests [[cond.immune-thrombocytopenia|immune thrombocytopenia]], a diagnosis made by excluding other causes. Leukemia usually affects other cell lines, DIC changes clotting tests, and TTP shows schistocytes.',
    ['cond.immune-thrombocytopenia', 'find.thrombocytopenia', 'find.petechiae-and-purpura', 'lab.blood-smear'], ['src.itp-ash-2019'],
  ),

  // ─── Thrombosis (2) ───────────────────────────────────────────────────────
  q(
    'unlikely-wells-negative-ddimer', CLOT, 'decision', 2,
    'An outpatient with a swollen calf has a "DVT unlikely" clinical probability score and a negative D-dimer. What does this combination allow?',
    ['Immediate full anticoagulation', 'A bone marrow biopsy', 'Deep vein thrombosis to be considered excluded without ultrasound in most such patients', 'Ultrasound is still mandatory in every case'],
    2,
    'In the study by Wells and colleagues, outpatients with an unlikely score and a negative [[lab.d-dimer|D-dimer]] could safely forgo ultrasound ([[proc.vte-risk-scores]], [[cond.deep-vein-thrombosis]]). A likely score or a positive D-dimer leads to [[proc.dvt-ultrasound|compression ultrasound]].',
    ['proc.vte-risk-scores', 'lab.d-dimer', 'cond.deep-vein-thrombosis', 'proc.dvt-ultrasound', 'find.unilateral-leg-swelling'], ['src.dvt-wells-2003'],
  ),
  q(
    'd-dimer-poor-specificity', CLOT, 'interpretation', 2,
    'Why is a raised D-dimer often unhelpful in a pregnant woman or a patient two days after surgery?',
    ['D-dimer cannot be measured after surgery', 'D-dimer is lowered by pregnancy', 'A raised D-dimer always means pulmonary embolism', 'D-dimer is commonly raised in these states without any thrombosis'],
    3,
    'Pregnancy, recent surgery, infection, cancer and older age all raise [[lab.d-dimer|D-dimer]], so a positive result has low specificity there ([[phys.sensitivity-and-specificity]]). Imaging is usually needed when clinical suspicion of [[cond.deep-vein-thrombosis|DVT]] remains.',
    ['lab.d-dimer', 'phys.sensitivity-and-specificity', 'cond.deep-vein-thrombosis'], [TIETZ],
  ),

  // ─── Blood cancers (2) ────────────────────────────────────────────────────
  q(
    'tumor-lysis-electrolytes', CANCER, 'interpretation', 2,
    'A day after starting chemotherapy for a bulky lymphoma, which set of laboratory changes suggests tumor lysis syndrome?',
    ['High potassium, high phosphate, high uric acid and low calcium', 'Low potassium, low phosphate and high calcium', 'Low sodium alone', 'High glucose and ketones'],
    0,
    'Dying tumor cells release potassium, phosphate and nucleic acids (which become uric acid); phosphate binds calcium, lowering it ([[cond.tumor-lysis-syndrome]]). The risks are [[hyperkalemia]] arrhythmias and [[cond.acute-kidney-injury|acute kidney injury]].',
    ['cond.tumor-lysis-syndrome', 'lab.potassium', 'lab.phosphate', 'lab.calcium', 'cond.acute-kidney-injury', 'hyperkalemia'], ['src.tumor-lysis-2004'],
  ),
  q(
    'myeloma-crab', CANCER, 'recall', 2,
    'Which combination of features is typical of multiple myeloma?',
    ['Lymph node swelling with night sweats only', 'Microcytic anemia with a high platelet count', 'Splenomegaly with a very high white cell count', 'High calcium, kidney impairment, anemia and bone lesions or pain'],
    3,
    '[[cond.multiple-myeloma|Myeloma]] is a plasma cell cancer; its classic organ damage is summarised as hypercalcemia, renal impairment, anemia and bone lesions ([[cond.hypercalcemia]], [[lab.protein-electrophoresis]]). The film can show rouleaux, red cells stacked by excess paraprotein.',
    ['cond.multiple-myeloma', 'cond.hypercalcemia', 'lab.protein-electrophoresis', 'lab.immunoglobulins'], ['src.who-heme-lymphoid-2022', TIETZ],
  ),

  // ─── Transfusion and major hemorrhage (5) ─────────────────────────────────
  q(
    'lethal-triad', TRANSFUSION, 'recall', 1,
    'In major traumatic bleeding, which three problems make up the "lethal triad"?',
    ['Fever, hypertension and bradycardia', 'Hypothermia, acidosis and coagulopathy', 'Hyperglycemia, hypokalemia and alkalosis', 'Anemia, thrombocytosis and leukocytosis'],
    1,
    'Cold, acidosis and [[cond.trauma-induced-coagulopathy|coagulopathy]] each worsen the others and bleeding ([[cond.hemorrhagic-shock]]). Warming patients and fluids with a [[dev.rapid-infuser|blood warmer]], stopping bleeding and balanced transfusion all target it.',
    ['cond.hemorrhagic-shock', 'cond.trauma-induced-coagulopathy', 'dev.rapid-infuser', 'proc.massive-transfusion'], ['src.trauma-bleeding-eu-2023'], ACUTE_ROLES,
  ),
  q(
    'txa-early-in-trauma', TRANSFUSION, 'decision', 2,
    'Why is timing emphasised when tranexamic acid is given to a bleeding trauma patient?',
    ['Benefit in the CRASH-2 trial was seen when it was given early, within 3 hours of injury', 'It must be given only after all bleeding has stopped', 'It works only after 24 hours', 'It must be given before any blood products to avoid an interaction'],
    0,
    'In CRASH-2, [[drug.tranexamic-acid|tranexamic acid]] reduced death from bleeding when given early; analyses suggested no benefit, and possible harm, when started after 3 hours. It is an antifibrinolytic, not a substitute for stopping bleeding ([[cond.hemorrhagic-shock]]). Dose per local protocol.',
    ['drug.tranexamic-acid', 'cond.hemorrhagic-shock', 'phys.fibrinolysis', 'cond.trauma-induced-coagulopathy'], ['src.crash2-2010', 'src.trauma-bleeding-eu-2023'], ACUTE_ROLES,
  ),
  q(
    'balanced-massive-transfusion', TRANSFUSION, 'decision', 3,
    'In a massive transfusion for trauma, why are plasma and platelets given alongside red cells rather than red cells alone?',
    ['Red cells alone carry too much oxygen', 'Plasma and platelets prevent transfusion reactions', 'Large volumes of red cells alone dilute clotting factors and platelets, worsening coagulopathy', 'Platelets are needed to raise the hemoglobin'],
    2,
    'Replacing lost blood with red cells and crystalloid alone dilutes factors and platelets; balanced ratios, as tested in the PROPPR trial, aim to give back what whole blood contains ([[proc.massive-transfusion]], [[drug.plasma-and-cryoprecipitate]], [[drug.platelet-concentrate]]). Local protocols set the exact pack contents.',
    ['proc.massive-transfusion', 'drug.plasma-and-cryoprecipitate', 'drug.platelet-concentrate', 'drug.packed-red-blood-cells', 'cond.trauma-induced-coagulopathy'], ['src.proppr-2015', 'src.trauma-bleeding-eu-2023'], ACUTE_ROLES,
  ),
  q(
    'acute-hemolytic-reaction-stop', TRANSFUSION, 'safety', 1,
    'Ten minutes into a red cell transfusion the patient develops fever, back pain and a falling blood pressure. What should be done first?',
    ['Slow the transfusion and give paracetamol', 'Finish the unit quickly so the patient gets the benefit', 'Remove the cannula and discard the bag', 'Stop the transfusion, keep the IV access open with saline, check identity and call for help'],
    3,
    'These signs suggest an acute hemolytic [[cond.transfusion-reactions|transfusion reaction]], often from ABO incompatibility; stopping exposure, keeping venous access, rechecking patient and unit identity and informing the blood bank are the first steps ([[proc.blood-transfusion]]). Keep the bag for investigation.',
    ['cond.transfusion-reactions', 'proc.blood-transfusion', 'phys.blood-groups', 'tool.blood-typing-trainer'], [AABB],
  ),
  q(
    'taco-versus-trali', TRANSFUSION, 'interpretation', 3,
    'A patient becomes breathless during a transfusion. Which feature points to transfusion-associated circulatory overload (TACO) rather than transfusion-related acute lung injury (TRALI)?',
    ['Low blood pressure and fever', 'High blood pressure, raised neck veins and improvement with a diuretic', 'Normal chest X-ray', 'Onset several days after the transfusion'],
    1,
    'TACO is fluid overload, so it typically brings hypertension and signs of high venous pressure, and older age or heart or kidney disease increases risk ([[cond.transfusion-reactions]]). TRALI is an inflammatory, non-cardiogenic lung injury that often comes with hypotension and fever and resembles [[cond.ards|ARDS]].',
    ['cond.transfusion-reactions', 'cond.ards', 'proc.blood-transfusion'], [AABB],
  ),

  // ─── Hemostatic and blood-forming drugs (3) ───────────────────────────────
  q(
    'warfarin-major-bleed-reversal', DRUGS, 'decision', 3,
    'A patient taking warfarin has a life-threatening bleed and a very high INR. Which approach matches current consensus for urgent reversal?',
    ['Oral vitamin K alone and recheck the INR tomorrow', 'Protamine', 'Intravenous vitamin K together with prothrombin complex concentrate', 'Stop warfarin only'],
    2,
    'The ACC consensus pathway pairs fast replacement of factors with [[drug.prothrombin-complex-concentrate|prothrombin complex concentrate]] and IV [[drug.vitamin-k|vitamin K]], which sustains the effect over hours ([[proc.anticoagulant-reversal]]). [[protamine|Protamine]] reverses heparin; doses follow local protocol.',
    ['proc.anticoagulant-reversal', 'drug.prothrombin-complex-concentrate', 'drug.vitamin-k', 'cond.anticoagulant-associated-bleeding', 'warfarin'], ['src.anticoagulant-bleeding-acc-2020'], PRESCRIBERS,
  ),
  q(
    'hydroxyurea-monitor-counts', DRUGS, 'safety', 2,
    'A patient with sickle cell disease takes hydroxyurea. Why are regular blood counts needed?',
    ['It causes iron deficiency', 'It raises the platelet count to dangerous levels', 'It lowers the MCV to very low values', 'It can suppress the bone marrow, lowering neutrophils and platelets'],
    3,
    '[[drug.hydroxyurea|Hydroxyurea]] raises fetal hemoglobin and reduces crises, but it is myelosuppressive, so counts are monitored ([[cond.sickle-cell-disease]]). It typically raises the MCV, which is an expected effect rather than a sign of B12 deficiency.',
    ['drug.hydroxyurea', 'cond.sickle-cell-disease', 'find.neutropenia', 'find.macrocytosis'], ['src.sickle-cell-nhlbi-2014'],
  ),
  q(
    'iv-iron-observe-reactions', DRUGS, 'safety', 2,
    'What must be in place when intravenous iron is given?',
    ['Nothing, since intravenous iron has no adverse effects', 'A preceding blood transfusion', 'Observation for hypersensitivity reactions, with staff and resuscitation equipment available', 'A crossmatched unit of red cells at the bedside'],
    2,
    'Intravenous [[drug.iron-therapy|iron]] can rarely cause serious hypersensitivity reactions, so it is given where these can be recognised and treated, with observation during and after the infusion ([[cond.iron-deficiency-anemia]]). Oral iron more often causes gut upset.',
    ['drug.iron-therapy', 'cond.iron-deficiency-anemia'], ['src.iron-deficiency-bsg-2021'], ['nursing-student', 'er-nurse', 'medical-student', 'er-doctor'],
  ),
];

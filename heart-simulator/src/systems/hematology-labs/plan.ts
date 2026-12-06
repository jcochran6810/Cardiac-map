import type { ModulePlan } from '@/platform/modules/types';

/**
 * The planned content of the hematology-labs module: canonical ids only, no content. Every id is unique across the platform
 * and each concept has exactly one owner (see docs/full-body/AUTHORING_GUIDE.md §1.8).
 */
export const PLAN: ModulePlan = {
  system: 'hematology-labs',
  articles: [
    // anatomy — Blood
    { id: 'anat.blood-composition', title: 'Blood: cells and plasma', kind: 'anatomy', group: 'Blood' },
    { id: 'anat.plasma-proteins', title: 'Plasma proteins', kind: 'anatomy', group: 'Blood' },
    // anatomy — Marrow and cell lines
    { id: 'anat.bone-marrow', title: 'Bone marrow', kind: 'anatomy', group: 'Marrow and cell lines' },
    { id: 'anat.hematopoietic-stem-cells', title: 'Hematopoietic stem cells', kind: 'anatomy', group: 'Marrow and cell lines' },
    { id: 'anat.red-blood-cells', title: 'Red blood cells', kind: 'anatomy', group: 'Marrow and cell lines' },
    { id: 'anat.hemoglobin-molecule', title: 'Hemoglobin structure and types', kind: 'anatomy', group: 'Marrow and cell lines' },
    { id: 'anat.leukocyte-lineages', title: 'White cell lineages and the differential', kind: 'anatomy', group: 'Marrow and cell lines' },
    { id: 'anat.megakaryocytes', title: 'Megakaryocytes', kind: 'anatomy', group: 'Marrow and cell lines' },
    { id: 'anat.platelets', title: 'Platelets', kind: 'anatomy', group: 'Marrow and cell lines' },
    // anatomy — Clotting and vessels
    { id: 'anat.coagulation-factors', title: 'Coagulation factors', kind: 'anatomy', group: 'Clotting and vessels' },
    { id: 'anat.vascular-endothelium', title: 'Vascular endothelium', kind: 'anatomy', group: 'Clotting and vessels' },
    { id: 'anat.venous-access-sites', title: 'Veins used for blood sampling and cannulation', kind: 'anatomy', group: 'Clotting and vessels' },
    // physiology — Making blood
    { id: 'phys.hematopoiesis', title: 'Hematopoiesis', kind: 'physiology', group: 'Making blood' },
    { id: 'phys.erythropoiesis', title: 'Erythropoiesis and erythropoietin', kind: 'physiology', group: 'Making blood' },
    { id: 'phys.red-cell-lifecycle', title: 'Red cell lifespan and breakdown', kind: 'physiology', group: 'Making blood' },
    { id: 'phys.iron-metabolism', title: 'Iron absorption, transport and storage', kind: 'physiology', group: 'Making blood' },
    { id: 'phys.b12-and-folate-metabolism', title: 'Vitamin B12 and folate in blood formation', kind: 'physiology', group: 'Making blood' },
    // physiology — Hemostasis
    { id: 'phys.primary-hemostasis', title: 'Platelet plug formation', kind: 'physiology', group: 'Hemostasis' },
    { id: 'phys.coagulation-cascade', title: 'Coagulation cascade', kind: 'physiology', group: 'Hemostasis' },
    { id: 'phys.fibrinolysis', title: 'Fibrinolysis', kind: 'physiology', group: 'Hemostasis' },
    { id: 'phys.natural-anticoagulants', title: 'Natural anticoagulants', kind: 'physiology', group: 'Hemostasis' },
    { id: 'phys.virchow-triad', title: 'Virchow\'s triad', kind: 'physiology', group: 'Hemostasis' },
    // physiology — Transfusion science
    { id: 'phys.blood-groups', title: 'ABO and Rh blood groups', kind: 'physiology', group: 'Transfusion science' },
    // physiology — Laboratory principles
    { id: 'phys.reference-intervals', title: 'Reference intervals and biological variation', kind: 'physiology', group: 'Laboratory principles' },
    { id: 'phys.sensitivity-and-specificity', title: 'Sensitivity, specificity and predictive value', kind: 'physiology', group: 'Laboratory principles' },
    // finding — Red cell findings
    { id: 'find.anemia', title: 'Anemia', kind: 'finding', group: 'Red cell findings' },
    { id: 'find.pallor', title: 'Pallor', kind: 'finding', group: 'Red cell findings' },
    { id: 'find.microcytosis', title: 'Microcytosis', kind: 'finding', group: 'Red cell findings' },
    { id: 'find.macrocytosis', title: 'Macrocytosis', kind: 'finding', group: 'Red cell findings' },
    { id: 'find.erythrocytosis', title: 'Erythrocytosis', kind: 'finding', group: 'Red cell findings' },
    // finding — White cell and platelet findings
    { id: 'find.neutropenia', title: 'Neutropenia', kind: 'finding', group: 'White cell and platelet findings' },
    { id: 'find.pancytopenia', title: 'Pancytopenia', kind: 'finding', group: 'White cell and platelet findings' },
    { id: 'find.thrombocytopenia', title: 'Thrombocytopenia', kind: 'finding', group: 'White cell and platelet findings' },
    { id: 'find.thrombocytosis', title: 'Thrombocytosis', kind: 'finding', group: 'White cell and platelet findings' },
    // finding — Bleeding and clotting findings
    { id: 'find.abnormal-bleeding', title: 'Abnormal bleeding and bruising', kind: 'finding', group: 'Bleeding and clotting findings' },
    { id: 'find.petechiae-and-purpura', title: 'Petechiae and purpura', kind: 'finding', group: 'Bleeding and clotting findings' },
    { id: 'find.prolonged-clotting-times', title: 'Prolonged clotting times', kind: 'finding', group: 'Bleeding and clotting findings' },
    { id: 'find.unilateral-leg-swelling', title: 'Unilateral leg swelling', kind: 'finding', group: 'Bleeding and clotting findings' },
    // finding — Sample problems
    { id: 'find.spurious-results', title: 'Spurious results from sample problems', kind: 'finding', group: 'Sample problems' },
    // condition — Anemias and hemoglobin disorders
    { id: 'cond.iron-deficiency-anemia', title: 'Iron deficiency anemia', kind: 'condition', group: 'Anemias and hemoglobin disorders' },
    { id: 'cond.megaloblastic-anemia', title: 'Megaloblastic anemia (vitamin B12 and folate deficiency)', kind: 'condition', group: 'Anemias and hemoglobin disorders' },
    { id: 'cond.anemia-of-chronic-disease', title: 'Anemia of chronic disease', kind: 'condition', group: 'Anemias and hemoglobin disorders' },
    { id: 'cond.autoimmune-hemolytic-anemia', title: 'Autoimmune hemolytic anemia', kind: 'condition', group: 'Anemias and hemoglobin disorders' },
    { id: 'cond.g6pd-deficiency', title: 'G6PD deficiency', kind: 'condition', group: 'Anemias and hemoglobin disorders' },
    { id: 'cond.aplastic-anemia', title: 'Aplastic anemia', kind: 'condition', group: 'Anemias and hemoglobin disorders' },
    { id: 'cond.sickle-cell-disease', title: 'Sickle cell disease', kind: 'condition', group: 'Anemias and hemoglobin disorders' },
    { id: 'cond.acute-chest-syndrome', title: 'Acute chest syndrome', kind: 'condition', group: 'Anemias and hemoglobin disorders' },
    { id: 'cond.thalassemia', title: 'Thalassemia', kind: 'condition', group: 'Anemias and hemoglobin disorders' },
    // condition — Bleeding disorders
    { id: 'cond.hemorrhagic-shock', title: 'Hemorrhagic shock', kind: 'condition', group: 'Bleeding disorders' },
    { id: 'cond.trauma-induced-coagulopathy', title: 'Trauma-induced coagulopathy', kind: 'condition', group: 'Bleeding disorders' },
    { id: 'cond.hemophilia', title: 'Hemophilia', kind: 'condition', group: 'Bleeding disorders' },
    { id: 'cond.von-willebrand-disease', title: 'Von Willebrand disease', kind: 'condition', group: 'Bleeding disorders' },
    { id: 'cond.disseminated-intravascular-coagulation', title: 'Disseminated intravascular coagulation', kind: 'condition', group: 'Bleeding disorders' },
    { id: 'cond.anticoagulant-associated-bleeding', title: 'Anticoagulant-associated bleeding', kind: 'condition', group: 'Bleeding disorders' },
    // condition — Platelet disorders
    { id: 'cond.immune-thrombocytopenia', title: 'Immune thrombocytopenia', kind: 'condition', group: 'Platelet disorders' },
    { id: 'cond.thrombotic-thrombocytopenic-purpura', title: 'Thrombotic thrombocytopenic purpura', kind: 'condition', group: 'Platelet disorders' },
    { id: 'cond.heparin-induced-thrombocytopenia', title: 'Heparin-induced thrombocytopenia', kind: 'condition', group: 'Platelet disorders' },
    // condition — Thrombosis
    { id: 'cond.deep-vein-thrombosis', title: 'Deep vein thrombosis', kind: 'condition', group: 'Thrombosis' },
    { id: 'cond.thrombophilia', title: 'Thrombophilia', kind: 'condition', group: 'Thrombosis' },
    // condition — Blood cancers
    { id: 'cond.acute-leukemia', title: 'Acute leukemia', kind: 'condition', group: 'Blood cancers' },
    { id: 'cond.chronic-leukemia', title: 'Chronic leukemia', kind: 'condition', group: 'Blood cancers' },
    { id: 'cond.hodgkin-lymphoma', title: 'Hodgkin lymphoma', kind: 'condition', group: 'Blood cancers' },
    { id: 'cond.non-hodgkin-lymphoma', title: 'Non-Hodgkin lymphoma', kind: 'condition', group: 'Blood cancers' },
    { id: 'cond.multiple-myeloma', title: 'Multiple myeloma', kind: 'condition', group: 'Blood cancers' },
    { id: 'cond.myeloproliferative-neoplasms', title: 'Myeloproliferative neoplasms', kind: 'condition', group: 'Blood cancers' },
    { id: 'cond.tumor-lysis-syndrome', title: 'Tumor lysis syndrome', kind: 'condition', group: 'Blood cancers' },
    // condition — Transfusion
    { id: 'cond.transfusion-reactions', title: 'Transfusion reactions', kind: 'condition', group: 'Transfusion' },
    // procedure — Taking samples
    { id: 'proc.venipuncture', title: 'Venipuncture', kind: 'procedure', group: 'Taking samples' },
    { id: 'proc.capillary-blood-sampling', title: 'Capillary blood sampling', kind: 'procedure', group: 'Taking samples' },
    { id: 'proc.peripheral-iv-cannulation', title: 'Peripheral intravenous cannulation', kind: 'procedure', group: 'Taking samples' },
    { id: 'proc.order-of-draw', title: 'Order of draw and sample labeling', kind: 'procedure', group: 'Taking samples' },
    // procedure — Laboratory practice
    { id: 'proc.point-of-care-testing', title: 'Point-of-care testing', kind: 'procedure', group: 'Laboratory practice' },
    { id: 'proc.critical-result-communication', title: 'Communicating critical results', kind: 'procedure', group: 'Laboratory practice' },
    // procedure — Transfusion
    { id: 'proc.blood-transfusion', title: 'Blood transfusion', kind: 'procedure', group: 'Transfusion' },
    { id: 'proc.massive-transfusion', title: 'Massive transfusion', kind: 'procedure', group: 'Transfusion' },
    { id: 'proc.red-cell-exchange', title: 'Red cell exchange transfusion', kind: 'procedure', group: 'Transfusion' },
    { id: 'proc.therapeutic-plasma-exchange', title: 'Therapeutic plasma exchange', kind: 'procedure', group: 'Transfusion' },
    // procedure — Thrombosis care
    { id: 'proc.dvt-ultrasound', title: 'Compression ultrasound for deep vein thrombosis', kind: 'procedure', group: 'Thrombosis care' },
    { id: 'proc.vte-risk-scores', title: 'Clinical probability scores for venous thrombosis', kind: 'procedure', group: 'Thrombosis care' },
    { id: 'proc.vte-prophylaxis', title: 'Venous thromboembolism prophylaxis', kind: 'procedure', group: 'Thrombosis care' },
    { id: 'proc.anticoagulant-reversal', title: 'Anticoagulant reversal', kind: 'procedure', group: 'Thrombosis care' },
    // procedure — Marrow
    { id: 'proc.bone-marrow-biopsy', title: 'Bone marrow aspiration and biopsy', kind: 'procedure', group: 'Marrow' },
    { id: 'proc.stem-cell-transplant', title: 'Hematopoietic stem cell transplantation', kind: 'procedure', group: 'Marrow' },
    // device — Equipment
    { id: 'dev.blood-collection-tubes', title: 'Blood collection tubes', kind: 'device', group: 'Equipment' },
    { id: 'dev.rapid-infuser', title: 'Blood warmer and rapid infuser', kind: 'device', group: 'Equipment' },
    // drug — Blood products
    { id: 'drug.packed-red-blood-cells', title: 'Red blood cell concentrate', kind: 'drug', group: 'Blood products' },
    { id: 'drug.platelet-concentrate', title: 'Platelet concentrate', kind: 'drug', group: 'Blood products' },
    { id: 'drug.plasma-and-cryoprecipitate', title: 'Plasma and cryoprecipitate', kind: 'drug', group: 'Blood products' },
    { id: 'drug.clotting-factor-concentrates', title: 'Clotting factor concentrates', kind: 'drug', group: 'Blood products' },
    { id: 'drug.prothrombin-complex-concentrate', title: 'Prothrombin complex concentrate', kind: 'drug', group: 'Blood products' },
    // drug — Hemostatic drugs
    { id: 'drug.tranexamic-acid', title: 'Tranexamic acid', kind: 'drug', group: 'Hemostatic drugs' },
    { id: 'drug.vitamin-k', title: 'Vitamin K', kind: 'drug', group: 'Hemostatic drugs' },
    // drug — Blood formation
    { id: 'drug.iron-therapy', title: 'Oral and intravenous iron', kind: 'drug', group: 'Blood formation' },
    { id: 'drug.erythropoiesis-stimulating-agents', title: 'Erythropoiesis-stimulating agents', kind: 'drug', group: 'Blood formation' },
    { id: 'drug.hydroxyurea', title: 'Hydroxyurea', kind: 'drug', group: 'Blood formation' },
  ],
  tools: [
    {
      id: 'tool.cbc-smear-trainer',
      title: 'CBC and smear trainer',
      summary: 'Read a synthetic complete blood count and a drawn blood film, name the pattern and choose the next tests.',
      aliases: ['CBC', 'full blood count', 'blood film', 'smear', 'MCV', 'anemia workup', 'differential'],
      brief:
        'Shows a synthetic complete blood count with indices and differential beside a schematic SVG blood film in which red cells, white cells and platelets are drawn from parameters (size, color, shape variants such as sickle cells, spherocytes, fragments and target cells, blasts, platelet number). The learner states what is abnormal, classifies the pattern (for example microcytic anemia, macrocytic anemia, hemolysis, pancytopenia, isolated thrombocytopenia, leukocytosis with left shift, possible acute leukemia) and picks sensible next tests from the Lab Explorer list. Feedback walks through a stepwise reading method and flags spurious results such as platelet clumping. Case data, drawing parameters and scoring are pure TypeScript with tests; cells are schematic drawings, not micrographs. It must state that intervals are illustrative and must not give a diagnosis for real results.',
    },
    {
      id: 'tool.coagulation-cascade-lab',
      title: 'Coagulation cascade lab',
      summary: 'Switch off clotting factors or add an anticoagulant and see which pathway slows and which clotting test changes.',
      aliases: ['clotting cascade', 'PT', 'INR', 'aPTT', 'intrinsic pathway', 'extrinsic pathway', 'anticoagulants'],
      brief:
        'An interactive SVG diagram of primary hemostasis, the intrinsic, extrinsic and common pathways, natural anticoagulants and fibrinolysis. The learner removes or reduces a factor, platelets, fibrinogen or von Willebrand factor, or applies a drug class (heparins, vitamin K antagonist, direct factor Xa or thrombin inhibitors, antiplatelets, tranexamic acid) or a state (liver disease, vitamin K deficiency, disseminated intravascular coagulation, hemophilia A or B). The diagram dims the affected steps and a results panel shows the expected direction of PT, aPTT, fibrinogen, platelet count and D-dimer, with an explanation and a note on what the test does not detect. A quiz mode gives a result pattern and asks for the likely cause. Rules are a pure-TypeScript table with tests, showing directions only. It must not give reversal doses or anticoagulant dosing; education only.',
    },
    {
      id: 'tool.blood-typing-trainer',
      title: 'Blood typing and crossmatch trainer',
      summary: 'Read agglutination reactions to work out a blood group, then choose compatible products for a synthetic patient.',
      aliases: ['ABO', 'Rh', 'blood group', 'crossmatch', 'compatibility', 'universal donor', 'antibody screen'],
      brief:
        'Draws forward and reverse grouping reactions as SVG wells showing agglutination or none for anti-A, anti-B, anti-D and reagent A and B cells. The learner names the ABO and RhD group and explains which antigens and antibodies are present. A compatibility mode then asks which red cell, plasma and platelet groups could be given to a synthetic recipient, with a matrix that fills in as they answer, plus scenarios on the antibody screen, crossmatch, emergency group O use and RhD considerations in people who could become pregnant. A final step rehearses the bedside identity check as an ordered list. Grouping and compatibility logic is pure TypeScript with tests. It must carry a prominent notice that it is a teaching exercise and can never be used to select or check blood for a real transfusion.',
    },
  ],
  courses: [
    {
      id: 'hematology-labs.course.foundations',
      title: 'Foundations: blood and how it is made',
      lessons: [
        'What blood is made of',
        'Bone marrow and hematopoiesis',
        'Red cells, hemoglobin and iron',
        'White cells and the differential',
        'Platelets and the clotting system',
        'Blood groups',
      ],
    },
    {
      id: 'hematology-labs.course.lab-principles',
      title: 'Laboratory principles and safe sampling',
      lessons: [
        'From request to result: the testing cycle',
        'Venipuncture, tubes and the order of draw',
        'Preanalytical errors and spurious results',
        'Reference intervals, critical values and trends',
        'Sensitivity, specificity and using a test well',
        'Point-of-care testing',
      ],
    },
    {
      id: 'hematology-labs.course.assessment',
      title: 'Reading the blood count and clotting tests',
      lessons: [
        'A stepwise approach to the complete blood count',
        'Classifying anemia by cell size',
        'High and low white cell counts',
        'Low and high platelet counts',
        'Clotting tests and what each pathway tells you',
        'Assessing a patient who bleeds or bruises easily',
      ],
    },
    {
      id: 'hematology-labs.course.common-conditions',
      title: 'Common blood conditions',
      lessons: [
        'Iron deficiency and anemia of chronic disease',
        'Vitamin B12 and folate deficiency',
        'Sickle cell disease and thalassemia',
        'Hemolytic anemias',
        'Deep vein thrombosis and thrombophilia',
        'Leukemia, lymphoma and myeloma in outline',
      ],
    },
    {
      id: 'hematology-labs.course.emergencies',
      title: 'Hematological emergencies',
      lessons: [
        'Major hemorrhage and hemorrhagic shock',
        'Bleeding on anticoagulants',
        'Disseminated intravascular coagulation',
        'Sickle cell crisis and acute chest syndrome',
        'Thrombotic thrombocytopenic purpura and severe thrombocytopenia',
        'Transfusion reactions',
        'Tumor lysis syndrome',
      ],
    },
    {
      id: 'hematology-labs.course.treatment-and-integration',
      title: 'Transfusion, anticoagulation and blood across the body',
      lessons: [
        'Blood products and what each is for',
        'Safe transfusion from sample to bedside',
        'Anticoagulants, monitoring and reversal',
        'Preventing venous thromboembolism',
        'Blood and the kidney, liver and gut',
        'Bone marrow failure, chemotherapy and infection risk',
        'Putting it together: blood results in a multisystem patient',
      ],
    },
  ],
  cases: [
    { id: 'hematology-labs.case.trauma-hemorrhage', title: 'Stab wound with a falling blood pressure', focus: 'Hemorrhagic shock: stopping the bleeding, balanced transfusion and the lethal triad.' },
    { id: 'hematology-labs.case.sickle-cell-crisis', title: 'Severe limb and chest pain in sickle cell disease', focus: 'Prompt analgesia, oxygen when needed, and spotting acute chest syndrome.' },
    { id: 'hematology-labs.case.warfarin-bleed', title: 'Nosebleed that will not stop with a very high INR', focus: 'Anticoagulant-associated bleeding and the reversal options as concepts.' },
    { id: 'hematology-labs.case.transfusion-reaction', title: 'Fever and back pain minutes into a transfusion', focus: 'Stop the transfusion, keep the line, check identity and report.' },
    { id: 'hematology-labs.case.iron-deficiency-clinic', title: 'Tiredness with a low hemoglobin and small red cells', focus: 'Confirming iron deficiency and always asking why it happened.' },
    { id: 'hematology-labs.case.dvt-leg', title: 'Swollen, painful calf after a long flight', focus: 'Clinical probability, D-dimer, ultrasound and starting anticoagulation.' },
    { id: 'hematology-labs.case.new-leukemia', title: 'Bruising, infections and an abnormal blood film', focus: 'Pancytopenia with blasts: urgent referral and supportive care.' },
    { id: 'hematology-labs.case.itp-low-platelets', title: 'Petechiae with an isolated low platelet count', focus: 'Isolated thrombocytopenia, checking the film and judging bleeding risk.' },
    { id: 'hematology-labs.case.dic-sepsis', title: 'Oozing from line sites in a septic patient', focus: 'Disseminated intravascular coagulation: treat the cause and support with products.' },
    { id: 'hematology-labs.case.hemolyzed-sample', title: 'An unexpectedly high potassium in a well patient', focus: 'Spurious results: recognising a hemolysed sample before acting on it.' },
  ],
};

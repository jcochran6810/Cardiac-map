import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Hematology and laboratory courses A: "Foundations: blood and how it is made" (foundation), "Laboratory principles
 * and safe sampling" (core) and "Reading the blood count and clotting tests" (core). The lessons teach from the
 * canonical anatomy, physiology, finding and lab pages and link to them for the detail and the numbers.
 * Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const TIETZ = 'src.tietz';
const AABB = 'src.aabb-technical-manual';
const EFLM = 'src.venous-sampling-eflm-2018';
const WHO_ANEMIA = 'src.who-anaemia-2024';
const IRON_BSG = 'src.iron-deficiency-bsg-2021';
const WELLS = 'src.dvt-wells-2003';
const ITP = 'src.itp-ash-2019';
const VWD = 'src.vwd-diagnosis-2021';

const FOUND = 'hematology-labs.course.foundations';
const LAB = 'hematology-labs.course.lab-principles';
const ASSESS = 'hematology-labs.course.assessment';

/** A lesson check question: id '<lessonId>.c<n>' */
const check = (
  lessonId: string,
  n: number,
  topic: string,
  type: Question['type'],
  difficulty: Question['difficulty'],
  stem: string,
  options: string[],
  answer: number,
  explanation: string,
  refs: string[],
  sources: string[],
): Question => ({ id: `${lessonId}.c${n}`, topic, type, stem, options, answer, explanation, refs, difficulty, sources });

export const PART: ModuleCourse[] = [
  // ─── Course 1: Foundations: blood and how it is made ─────────────────────
  {
    id: FOUND,
    system: 'hematology-labs',
    title: 'Foundations: blood and how it is made',
    summary:
      'Learn what blood is made of, where its cells come from, what each cell line does and how blood clots and is grouped. Each lesson ties the normal biology to the blood test that measures it.',
    audience:
      'Everyone, including general learners with no clinical background. No prior physiology is assumed; technical terms are explained as they appear.',
    level: 'foundation',
    prerequisites: [],
    sources: [OPENSTAX, TIETZ, AABB],
    review: 'draft',
    lessons: [
      // 1 ─ composition
      {
        id: `${FOUND}.what-blood-is-made-of`,
        title: 'What blood is made of',
        objectives: [
          'Name the main parts of blood: plasma, red cells, white cells and platelets.',
          'Explain the difference between plasma and serum and why it matters for blood tests.',
          'Describe the main jobs of blood: transport, defense, clotting and keeping the internal environment stable.',
        ],
        minutes: 9,
        sections: [
          {
            title: 'A tube left standing',
            body: [
              'Put blood in a tube that stops it clotting and let it stand, or spin it. It separates into layers: a straw-colored liquid on top, a thin pale band in the middle and a dark red layer at the bottom.',
              'The liquid is plasma. The pale band (the buffy coat) holds the white cells and platelets. The red layer is packed red cells; the fraction of the column they fill is the [[lab.hematocrit|hematocrit]].',
              'In a typical adult, plasma makes up a little over half of the volume of blood and the cells a little under half. The detail is on [[anat.blood-composition]].',
            ],
          },
          {
            title: 'Plasma and its proteins',
            body: [
              'Plasma is mostly water carrying salts, glucose, hormones, waste products such as urea, and dissolved gases.',
              'It also carries [[anat.plasma-proteins|plasma proteins]]: [[lab.albumin|albumin]] holds water inside the vessels and carries drugs and bilirubin; globulins include antibodies ([[lab.immunoglobulins|immunoglobulins]]); fibrinogen and the other [[anat.coagulation-factors|coagulation factors]] let blood clot.',
              'Serum is what is left when blood has clotted in the tube: plasma without fibrinogen and the other consumed clotting factors. Clotting tests therefore need plasma from an anticoagulated tube, never serum.',
            ],
          },
          {
            title: 'Three cell lines, three jobs',
            body: [
              '[[anat.red-blood-cells|Red blood cells]] carry oxygen bound to [[anat.hemoglobin-molecule|hemoglobin]] and help carry carbon dioxide back to the lungs ([[phys.oxygen-transport|oxygen transport]]).',
              'White blood cells defend against infection. There are five main types, counted in the [[anat.leukocyte-lineages|differential]].',
              '[[anat.platelets|Platelets]] are small cell fragments that plug breaks in vessel walls and start clotting ([[phys.primary-hemostasis|primary hemostasis]]).',
              'Each line is measured in the [[panel.cbc|complete blood count]]: the [[lab.rbc-count|red cell count]] and [[lab.hemoglobin|hemoglobin]], the [[lab.wbc-count|white cell count]] and the [[lab.platelet-count|platelet count]].',
            ],
          },
          {
            title: 'Why it matters',
            body: [
              'Losing blood quickly removes all of these at once: volume, oxygen carriers and clotting proteins. That is why [[cond.hemorrhagic-shock|hemorrhagic shock]] is treated with blood components rather than salt water alone.',
              'Misconception: "the hematocrit falls the moment someone bleeds." Whole blood is lost in proportion, so the first hemoglobin or hematocrit can look normal; it falls as fluid moves into the vessels or is given. A normal first value does not exclude major bleeding.',
            ],
          },
        ],
        activity: {
          id: 'tool.lab-explorer',
          prompt:
            'Open the complete blood count panel in the Lab Explorer. For each line (red cells, white cells, platelets) find the test that counts it and read what a high and a low value can mean.',
        },
        checks: [
          check(`${FOUND}.what-blood-is-made-of`, 1, 'Blood composition', 'recall', 1,
            'What is the main difference between plasma and serum?',
            [
              'Serum contains the red cells; plasma does not',
              'Serum is plasma from which fibrinogen and other clotting factors have been used up by clotting',
              'Plasma is only found in arteries; serum is found in veins',
              'There is no difference; the words mean the same thing',
            ],
            1,
            'Serum is the liquid left after blood clots in the tube, so the clotting factors consumed by the clot are missing. That is why clotting tests are run on plasma from an anticoagulated tube.',
            ['anat.blood-composition', 'anat.plasma-proteins', 'anat.coagulation-factors'], [OPENSTAX, TIETZ]),
          check(`${FOUND}.what-blood-is-made-of`, 2, 'Blood composition', 'recall', 1,
            'Which plasma protein is chiefly responsible for holding water inside the blood vessels?',
            ['Fibrinogen', 'Immunoglobulin G', 'Hemoglobin', 'Albumin'],
            3,
            'Albumin is the most abundant plasma protein and provides most of the oncotic pressure that keeps fluid in the vessels. Hemoglobin is tempting but it sits inside red cells, not in plasma.',
            ['anat.plasma-proteins', 'lab.albumin'], [OPENSTAX]),
          check(`${FOUND}.what-blood-is-made-of`, 3, 'Blood composition', 'interpretation', 2,
            'Ten minutes after a deep cut that bled heavily, an adult\'s first hemoglobin is within the reference interval. What is the best interpretation?',
            [
              'Whole blood was lost in proportion, so the hemoglobin may not have fallen yet; judge blood loss from the patient\'s condition',
              'The bleeding cannot have been significant',
              'The sample must have been taken from the wrong patient',
              'The patient has a high red cell mass that protected them',
            ],
            0,
            'Early in hemorrhage cells and plasma are lost together, so the concentration changes little until fluid shifts in or is given. Clinical signs of shock matter more than one early value.',
            ['lab.hemoglobin', 'cond.hemorrhagic-shock', 'anat.blood-composition'], [OPENSTAX, TIETZ]),
        ],
        summary: [
          'Blood is plasma (water, salts, proteins) carrying red cells, white cells and platelets.',
          'Serum is plasma after clotting; clotting tests need plasma.',
          'The complete blood count measures each cell line; a normal early hemoglobin does not exclude acute bleeding.',
        ],
      },

      // 2 ─ marrow and hematopoiesis
      {
        id: `${FOUND}.marrow-and-hematopoiesis`,
        title: 'Bone marrow and hematopoiesis',
        objectives: [
          'Describe where blood cells are made in an adult.',
          'Explain how a stem cell can both renew itself and give rise to every blood cell line.',
          'Name the hormones that drive red cell and platelet production and where they come from.',
          'Predict what happens to the blood count when the marrow fails.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'A factory inside the bones',
            body: [
              'Blood cells wear out and are replaced continuously; making them is called [[phys.hematopoiesis|hematopoiesis]]. Red cells last about 120 days, platelets about a week to 10 days, and most neutrophils only hours in the blood.',
              'In adults, blood-forming (red) [[anat.bone-marrow|bone marrow]] lies mainly in the flat bones and the spine: pelvis, sternum, vertebrae, ribs and skull, plus the upper ends of the femur and humerus. Much of the marrow in limb bones turns to fat with age.',
              'The pelvis is the usual site for a [[proc.bone-marrow-biopsy|bone marrow aspiration and biopsy]].',
            ],
          },
          {
            title: 'One cell, many lines',
            body: [
              '[[anat.hematopoietic-stem-cells|Hematopoietic stem cells]] can copy themselves (self-renewal) and can mature into every type of blood cell (differentiation).',
              'They divide into two families. The myeloid line gives red cells, platelets (from [[anat.megakaryocytes|megakaryocytes]]), neutrophils, monocytes, eosinophils and basophils. The lymphoid line gives [[anat.lymphocytes|lymphocytes]].',
              'Picture a tree: one trunk, two main branches, many twigs. A disease that damages the trunk lowers every line; a disease of one twig lowers one.',
              'This is the basis of [[proc.stem-cell-transplant|stem cell transplantation]]: a small number of donor stem cells can rebuild the whole blood system.',
            ],
          },
          {
            title: 'The signals that set the pace',
            body: [
              'Erythropoietin, made mainly by the kidneys when they sense low oxygen delivery, drives red cell production ([[phys.erythropoiesis|erythropoiesis]]). This is why [[cond.chronic-kidney-disease|chronic kidney disease]] often causes anemia.',
              'Thrombopoietin, made mainly in the [[anat.liver|liver]], drives platelet production. Other growth factors, such as granulocyte colony-stimulating factor, drive white cell production.',
              'The marrow also needs raw materials: iron, vitamin B12 and folate ([[phys.iron-metabolism|iron metabolism]], [[phys.b12-and-folate-metabolism|B12 and folate]]). Shortage of any of them slows red cell production.',
            ],
          },
          {
            title: 'When the factory stops',
            body: [
              'If the marrow fails, every line falls: [[find.pancytopenia|pancytopenia]]. Shortage of red cells causes tiredness and breathlessness, of neutrophils infection, of platelets bleeding.',
              'Causes include [[cond.aplastic-anemia|aplastic anemia]], marrow filled by cancer cells such as [[cond.acute-leukemia|acute leukemia]], chemotherapy and severe B12 or folate deficiency.',
              'The [[lab.reticulocyte-count|reticulocyte count]] (young red cells) shows whether the marrow is responding: low when production fails, high when the marrow is replacing lost or destroyed cells.',
              'Misconception: "blood is made in the spleen." In healthy adults it is made in the marrow; the [[anat.spleen|spleen]] filters and removes old cells.',
            ],
          },
        ],
        checks: [
          check(`${FOUND}.marrow-and-hematopoiesis`, 1, 'Hematopoiesis', 'recall', 1,
            'In a healthy adult, where are most new blood cells made?',
            [
              'In the spleen',
              'In the liver',
              'In the red marrow of the pelvis, spine, sternum, ribs and skull',
              'In the lymph nodes',
            ],
            2,
            'Adult hematopoiesis takes place in red marrow, mainly in the axial skeleton. The liver and spleen make blood cells before birth and can do so again in some diseases, but not normally in adults.',
            ['anat.bone-marrow', 'phys.hematopoiesis'], [OPENSTAX]),
          check(`${FOUND}.marrow-and-hematopoiesis`, 2, 'Hematopoiesis', 'interpretation', 2,
            'A patient with long-standing kidney failure has a low hemoglobin, normal-sized red cells and a low reticulocyte count. Which mechanism best explains this?',
            [
              'Red cells are being destroyed in the spleen',
              'The kidneys make too little erythropoietin, so the marrow is under-stimulated',
              'Blood is being lost through the kidneys',
              'Too many stem cells are turning into white cells',
            ],
            1,
            'Erythropoietin comes mainly from the kidneys; when kidney tissue is lost, red cell production slows, giving a normocytic anemia with a low reticulocyte count. Destruction would raise, not lower, the reticulocyte count.',
            ['phys.erythropoiesis', 'cond.chronic-kidney-disease', 'lab.reticulocyte-count'], [OPENSTAX, TIETZ]),
          check(`${FOUND}.marrow-and-hematopoiesis`, 3, 'Hematopoiesis', 'interpretation', 2,
            'Why does damage to hematopoietic stem cells lower red cells, white cells and platelets together?',
            [
              'Because all three lines descend from the same stem cells',
              'Because red cells make white cells and platelets',
              'Because the spleen destroys all three when stem cells fail',
              'Because platelets are needed to release the other cells from the marrow',
            ],
            0,
            'Every blood cell line comes from the same stem cells, so damage at that level causes pancytopenia, as in aplastic anemia. A problem confined to one later stage usually lowers one line.',
            ['anat.hematopoietic-stem-cells', 'find.pancytopenia', 'cond.aplastic-anemia'], [OPENSTAX]),
        ],
        summary: [
          'Adult blood cells are made in the red marrow of the axial skeleton from stem cells that renew themselves and make every line.',
          'Erythropoietin (kidney) and thrombopoietin (liver) set the pace; iron, B12 and folate are the raw materials.',
          'Marrow failure lowers every line; the reticulocyte count shows whether red cell production is keeping up.',
        ],
      },

      // 3 ─ red cells, hemoglobin, iron
      {
        id: `${FOUND}.red-cells-hemoglobin-iron`,
        title: 'Red cells, hemoglobin and iron',
        objectives: [
          'Explain how the shape and contents of a red cell suit it to carrying oxygen.',
          'Describe the structure of hemoglobin and the main normal types.',
          'Trace iron from the diet to the red cell and back again.',
          'Explain what happens to a red cell at the end of its life and how that produces bilirubin.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'A bag of hemoglobin',
            body: [
              'A mature [[anat.red-blood-cells|red blood cell]] has no nucleus and no mitochondria. It is a flexible disc, thinner in the middle, packed with hemoglobin.',
              'The disc shape gives a large surface for gas exchange and lets the cell fold to pass through capillaries narrower than itself. Cells that lose this flexibility, such as sickled cells in [[cond.sickle-cell-disease|sickle cell disease]] or spherocytes, are trapped and destroyed early.',
              'Its average size is reported as the [[lab.mcv|mean cell volume]] and its hemoglobin content as the [[lab.mch|MCH]] and [[lab.mchc|MCHC]]. These indices are the first clue to the cause of [[find.anemia|anemia]].',
            ],
          },
          {
            title: 'Hemoglobin',
            body: [
              '[[anat.hemoglobin-molecule|Hemoglobin]] has four protein (globin) chains, each holding a heme group with an iron atom at its center; each heme binds one oxygen molecule.',
              'Adult hemoglobin (HbA) has two alpha and two beta chains. Small amounts of HbA2 (two alpha, two delta) and fetal hemoglobin (HbF, two alpha, two gamma) are also present.',
              'Faulty chains cause disease. An abnormal beta chain gives sickle hemoglobin; too few alpha or beta chains give [[cond.thalassemia|thalassemia]].',
              'How hemoglobin loads oxygen in the lungs and releases it in tissues is covered on [[phys.oxygen-transport]].',
            ],
          },
          {
            title: 'Iron: absorbed sparingly, recycled carefully',
            body: [
              'The body has no active way to excrete iron, so it controls absorption instead. Iron is absorbed in the duodenum (first part of the [[anat.small-intestine|small intestine]]); a liver hormone, hepcidin, turns absorption down when stores are full or during inflammation.',
              'In the blood iron travels on transferrin; it is stored as ferritin, mainly in the liver and in macrophages. See [[phys.iron-metabolism]].',
              'Most of the iron used each day is recycled from old red cells, not taken from food. Losing blood therefore loses iron, which is why chronic bleeding leads to [[cond.iron-deficiency-anemia|iron deficiency anemia]].',
              'The [[panel.iron-studies|iron studies]] measure these stages: [[lab.ferritin|ferritin]] for stores, [[lab.transferrin-saturation|transferrin saturation]] for supply to the marrow.',
            ],
          },
          {
            title: 'The end of a red cell',
            body: [
              'After about 120 days, old red cells are taken up by macrophages, mostly in the spleen ([[phys.red-cell-lifecycle|red cell lifespan and breakdown]]).',
              'The iron is kept. Heme is turned into [[lab.bilirubin|bilirubin]], which the liver conjugates and excretes in bile.',
              'When red cells are destroyed faster than normal (hemolysis), bilirubin and [[lab.ldh|LDH]] rise and [[lab.haptoglobin|haptoglobin]] falls: the [[panel.hemolysis|hemolysis panel]].',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Open a case with small, pale red cells and one with sickle cells. Compare the drawn cells with normal discs and note how the mean cell volume differs.',
        },
        checks: [
          check(`${FOUND}.red-cells-hemoglobin-iron`, 1, 'Red cells and iron', 'recall', 1,
            'How many oxygen molecules can one hemoglobin molecule carry when fully saturated?',
            ['One', 'Two', 'Eight', 'Four'],
            3,
            'Hemoglobin has four globin chains, each with one heme group, and each heme binds one oxygen molecule, so one hemoglobin carries up to four.',
            ['anat.hemoglobin-molecule', 'phys.oxygen-transport'], [OPENSTAX]),
          check(`${FOUND}.red-cells-hemoglobin-iron`, 2, 'Red cells and iron', 'interpretation', 2,
            'Why does long-term slow blood loss, for example from the gut, lead to iron deficiency even with a normal diet?',
            [
              'Because blood loss stops the duodenum absorbing iron',
              'Because most daily iron comes from recycling old red cells, and lost blood takes that iron out of the body',
              'Because bleeding raises hepcidin, which destroys ferritin',
              'Because the kidneys excrete extra iron after bleeding',
            ],
            1,
            'The body recycles iron from old red cells and absorbs only a small amount from food. Blood lost from the body removes its iron, and absorption cannot keep up, so stores run down.',
            ['phys.iron-metabolism', 'cond.iron-deficiency-anemia', 'cond.upper-gi-bleeding'], [OPENSTAX, IRON_BSG]),
          check(`${FOUND}.red-cells-hemoglobin-iron`, 3, 'Red cells and iron', 'interpretation', 2,
            'Which set of results fits red cells being destroyed faster than normal?',
            [
              'Raised bilirubin, raised LDH, low haptoglobin',
              'Low bilirubin, low LDH, raised haptoglobin',
              'Low ferritin, low mean cell volume, low reticulocyte count',
              'Raised ferritin, raised hemoglobin, low bilirubin',
            ],
            0,
            'Destroyed red cells release LDH and heme, which becomes bilirubin; haptoglobin binds free hemoglobin and is used up. Low ferritin with small cells points to iron deficiency instead.',
            ['panel.hemolysis', 'lab.haptoglobin', 'phys.red-cell-lifecycle'], [OPENSTAX, TIETZ]),
        ],
        summary: [
          'Red cells are flexible discs of hemoglobin; their size (MCV) is the first clue to the cause of anemia.',
          'Hemoglobin is four globin chains with four iron-containing hemes; faulty chains cause sickle cell disease and thalassemia.',
          'Iron is absorbed sparingly and recycled; blood loss means iron loss. Hemolysis raises bilirubin and LDH and lowers haptoglobin.',
        ],
      },

      // 4 ─ white cells
      {
        id: `${FOUND}.white-cells-and-differential`,
        title: 'White cells and the differential',
        objectives: [
          'Name the five main types of white cell and the main job of each.',
          'Explain why the absolute count of each type matters more than its percentage.',
          'Recognize the common causes of a raised neutrophil, lymphocyte and eosinophil count.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Five cells, five jobs',
            body: [
              'Neutrophils are the most numerous white cells in adults. They move into tissue within hours and eat bacteria and fungi; they are the backbone of [[phys.innate-immunity|innate immunity]].',
              'Lymphocytes (B cells, T cells and natural killer cells) give specific, remembered immunity; B cells make antibodies. See [[anat.lymphocytes]].',
              'Monocytes leave the blood to become macrophages, which eat microbes and debris. Eosinophils fight parasites and take part in allergy. Basophils, the rarest, release histamine.',
              'The family tree is on [[anat.leukocyte-lineages]].',
            ],
          },
          {
            title: 'Reading the differential',
            body: [
              'The [[lab.wbc-count|white cell count]] gives the total; the [[lab.wbc-differential|differential]] splits it by type.',
              'Use absolute counts, not percentages. A neutrophil percentage of 90 % can mean a high, normal or low number of neutrophils depending on the total. The [[lab.absolute-neutrophil-count|absolute neutrophil count]] is what predicts infection risk.',
              'Young neutrophils (band forms and earlier) in the blood are called a left shift. They suggest the marrow is releasing cells fast, as in severe bacterial infection; they may also appear in marrow disease.',
              'The analyzer flags unusual cells. A person then reviews a [[lab.blood-smear|blood film]], which is how blasts, the immature cells of [[cond.acute-leukemia|acute leukemia]], are confirmed.',
            ],
          },
          {
            title: 'Common patterns',
            body: [
              'Raised neutrophils: bacterial infection, inflammation, tissue injury, physical stress, corticosteroids and smoking.',
              'Raised lymphocytes: viral infections; a persistent rise in an older adult raises the possibility of [[cond.chronic-leukemia|chronic lymphocytic leukemia]].',
              'Raised eosinophils: allergy and asthma, some drug reactions and parasitic infection.',
              'Low neutrophils ([[find.neutropenia|neutropenia]]) after chemotherapy make infection hard to fight; fever with neutropenia is an emergency because signs of infection may be muted.',
              'Normal counts differ between people. Some healthy people, more often of African or Middle Eastern ancestry, have lower neutrophil counts without extra infection risk; a single value needs context.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Choose the leukocytosis case. Convert each percentage in the differential into an absolute count before you decide which cell type is raised, then find the band forms on the film.',
        },
        checks: [
          check(`${FOUND}.white-cells-and-differential`, 1, 'White cells', 'recall', 1,
            'Which white cell is the main early defense against bacterial infection?',
            ['Eosinophil', 'Basophil', 'Neutrophil', 'Lymphocyte'],
            2,
            'Neutrophils reach infected tissue within hours and ingest bacteria. Lymphocytes give specific immunity but act more slowly on first exposure.',
            ['anat.leukocyte-lineages', 'phys.innate-immunity'], [OPENSTAX]),
          check(`${FOUND}.white-cells-and-differential`, 2, 'White cells', 'interpretation', 2,
            'Two patients both have 80 % neutrophils. One has a total white count of 1.5 × 10^9/L, the other 15 × 10^9/L. What is the key point?',
            [
              'Both have the same number of neutrophils because the percentage is the same',
              'The percentage is what predicts infection risk, so both are equally protected',
              'Percentages cannot be used at all in a differential',
              'Their absolute neutrophil counts differ ten-fold: 1.2 versus 12 × 10^9/L, so only the first is neutropenic',
            ],
            3,
            'Multiplying the total by the fraction gives the absolute count, which is what matters. The same percentage can hide neutropenia in one patient and neutrophilia in the other.',
            ['lab.absolute-neutrophil-count', 'lab.wbc-differential', 'find.neutropenia'], [TIETZ]),
          check(`${FOUND}.white-cells-and-differential`, 3, 'White cells', 'safety', 2,
            'A patient on chemotherapy has a temperature of 38.5 °C and an absolute neutrophil count far below the reference interval. Why is this treated as an emergency?',
            [
              'Because with few neutrophils, infection can spread quickly and the usual signs of infection may be muted',
              'Because fever lowers the neutrophil count further',
              'Because neutropenia itself causes fever without infection',
              'Because the blood film will show blasts',
            ],
            0,
            'Without neutrophils, bacteria can enter the blood and progress to sepsis fast, and pus or redness may be absent. Assessment and treatment follow local neutropenic fever pathways without delay.',
            ['find.neutropenia', 'cond.sepsis', 'lab.absolute-neutrophil-count'], [TIETZ]),
        ],
        summary: [
          'Neutrophils fight bacteria, lymphocytes give specific immunity, monocytes become macrophages, eosinophils handle parasites and allergy, basophils release histamine.',
          'Interpret absolute counts, not percentages.',
          'Unexpected or immature cells need a blood film; fever with neutropenia is an emergency.',
        ],
      },

      // 5 ─ platelets and clotting
      {
        id: `${FOUND}.platelets-and-clotting`,
        title: 'Platelets and the clotting system',
        objectives: [
          'Describe how platelets form a plug at a break in a vessel wall.',
          'Explain how the coagulation cascade turns that plug into a stable fibrin clot.',
          'Describe how natural anticoagulants and fibrinolysis keep clotting in check.',
          'Explain how an imbalance leads to bleeding or to thrombosis.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Step one: the platelet plug',
            body: [
              'When a vessel is cut, it narrows, and collagen beneath the [[anat.vascular-endothelium|endothelium]] (the vessel lining) is exposed.',
              '[[anat.platelets|Platelets]] stick to it through von Willebrand factor, become activated, change shape and release chemicals that call in more platelets. Fibrinogen links them together. This is [[phys.primary-hemostasis|primary hemostasis]].',
              'Platelets are fragments of large marrow cells, [[anat.megakaryocytes|megakaryocytes]]. Problems at this step cause skin and mucosal bleeding: nosebleeds, gum bleeding and [[find.petechiae-and-purpura|petechiae]].',
            ],
          },
          {
            title: 'Step two: the fibrin mesh',
            body: [
              'The plug is fragile. The [[phys.coagulation-cascade|coagulation cascade]] reinforces it: a chain of [[anat.coagulation-factors|clotting factors]], each activating the next, ends with thrombin turning fibrinogen into strands of fibrin.',
              'In the body, the chain starts when tissue factor on damaged cells meets factor VII, and it is amplified on the surface of activated platelets.',
              'The textbook split into intrinsic, extrinsic and common pathways comes from how the laboratory tests behave in a tube. It is still useful for reading the [[lab.pt-inr|PT/INR]] and [[lab.aptt|aPTT]].',
              'Several factors (II, VII, IX and X) need vitamin K to work, which is how warfarin acts ([[drug.vitamin-k]]).',
            ],
          },
          {
            title: 'The brakes and the clean-up',
            body: [
              '[[phys.natural-anticoagulants|Natural anticoagulants]] such as antithrombin, protein C and protein S stop the clot spreading along healthy vessel.',
              '[[phys.fibrinolysis|Fibrinolysis]] dissolves the clot once the vessel heals: plasmin cuts fibrin into fragments, including [[lab.d-dimer|D-dimer]].',
              'Health is a balance. Too little clotting gives bleeding, as in [[cond.hemophilia|hemophilia]]; too much gives clots in the wrong place, as in [[cond.deep-vein-thrombosis|deep vein thrombosis]]. [[phys.virchow-triad|Virchow\'s triad]] (slow flow, vessel wall injury, a clot-prone blood) explains most thrombosis.',
              'Misconception: "a high D-dimer means a clot." D-dimer rises whenever fibrin is formed and broken down, including after surgery, in infection and in pregnancy.',
            ],
          },
        ],
        activity: {
          id: 'tool.coagulation-cascade-lab',
          prompt:
            'Remove von Willebrand factor, then factor VIII, then add a vitamin K antagonist. For each, note which step dims and which of PT and aPTT changes.',
        },
        checks: [
          check(`${FOUND}.platelets-and-clotting`, 1, 'Hemostasis', 'recall', 1,
            'Which protein lets platelets stick to exposed collagen at a site of vessel injury?',
            ['Antithrombin', 'Von Willebrand factor', 'Plasmin', 'Albumin'],
            1,
            'Von Willebrand factor bridges platelets to exposed collagen, starting primary hemostasis. Antithrombin and plasmin act later, as a brake and a clot dissolver.',
            ['phys.primary-hemostasis', 'anat.platelets', 'cond.von-willebrand-disease'], [OPENSTAX, VWD]),
          check(`${FOUND}.platelets-and-clotting`, 2, 'Hemostasis', 'interpretation', 2,
            'Which pattern of bleeding most suggests a problem with platelets or von Willebrand factor rather than with clotting factors?',
            [
              'Bleeding into joints and deep muscles',
              'A large blood collection appearing a day after an operation',
              'Nosebleeds, gum bleeding, heavy menstrual bleeding and petechiae',
              'A clot in a deep leg vein',
            ],
            2,
            'Platelet-type problems cause skin and mucosal bleeding soon after injury. Deep joint and muscle bleeding is typical of factor deficiencies such as hemophilia; a leg clot is thrombosis, not bleeding.',
            ['find.abnormal-bleeding', 'find.petechiae-and-purpura', 'cond.hemophilia'], [OPENSTAX, VWD]),
          check(`${FOUND}.platelets-and-clotting`, 3, 'Hemostasis', 'interpretation', 2,
            'What does a raised D-dimer show?',
            [
              'That fibrin has been formed and broken down somewhere in the body, which has many causes',
              'That a deep vein thrombosis is present',
              'That the patient\'s platelets are not working',
              'That the patient is taking warfarin',
            ],
            0,
            'D-dimer is a fibrin breakdown fragment. It rises with clots but also after surgery, in infection, inflammation and pregnancy, so it is more useful for ruling clots out than in.',
            ['lab.d-dimer', 'phys.fibrinolysis', 'cond.deep-vein-thrombosis'], [OPENSTAX, WELLS]),
        ],
        summary: [
          'Platelets stick (via von Willebrand factor) and form a plug; the coagulation cascade adds a fibrin mesh.',
          'Natural anticoagulants limit the clot and fibrinolysis removes it, releasing D-dimer.',
          'Skin and mucosal bleeding points to platelets; deep bleeding points to clotting factors.',
        ],
      },

      // 6 ─ blood groups
      {
        id: `${FOUND}.blood-groups`,
        title: 'Blood groups',
        objectives: [
          'Explain what the ABO and RhD blood groups are in terms of antigens and antibodies.',
          'Work out which red cells and which plasma each ABO group can safely receive.',
          'Explain why identification errors, not rare antibodies, cause the most dangerous transfusion reactions.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Antigens on the cell, antibodies in the plasma',
            body: [
              'The [[phys.blood-groups|ABO blood group]] depends on sugar antigens on the red cell surface: A, B, both (AB) or neither (O).',
              'From early childhood people make antibodies against the ABO antigens they lack, without ever being transfused. Group O people carry anti-A and anti-B; group AB people carry neither.',
              'RhD is a protein antigen. People who lack it (RhD negative) do not normally carry anti-D, but can make it after exposure to RhD-positive cells through transfusion or pregnancy.',
            ],
          },
          {
            title: 'Matching red cells and plasma',
            body: [
              'Red cells must not carry an antigen the recipient has antibodies against. Group O red cells carry neither A nor B, so they are used when the group is unknown in an emergency.',
              'Plasma works the other way round: it must not carry antibodies against the recipient\'s cells. Group AB plasma has no anti-A or anti-B, so it is the classic emergency plasma choice (some services use group A plasma tested for a low anti-B level instead; follow local policy).',
              'RhD-negative red cells are preferred for people who could become pregnant when their group is unknown, because anti-D formed now could harm a future RhD-positive baby (hemolytic disease of the fetus and newborn).',
              'Before planned transfusion the laboratory runs a [[lab.type-and-screen|type and screen]] (group plus a search for other antibodies) and, when needed, a [[lab.crossmatch|crossmatch]]. Details are on [[proc.blood-transfusion]].',
            ],
          },
          {
            title: 'Why identity is everything',
            body: [
              'If group A red cells are given to a group O patient, the patient\'s anti-A attacks them at once: an acute hemolytic [[cond.transfusion-reactions|transfusion reaction]], which can be fatal.',
              'This almost always follows a mistake in identification: the wrong patient sampled, a mislabeled tube or the wrong unit hung. Careful labeling at the bedside and the final identity check prevent it.',
              'Misconception: "group O is safe for everyone." Group O red cells are, for ABO; group O plasma and platelets contain anti-A and anti-B and are not universal.',
            ],
          },
        ],
        activity: {
          id: 'tool.blood-typing-trainer',
          prompt:
            'Work out the group of three synthetic samples from the agglutination wells, then fill in which red cell and plasma groups each could receive. This is a teaching exercise only.',
        },
        checks: [
          check(`${FOUND}.blood-groups`, 1, 'Blood groups', 'recall', 1,
            'Which antibodies does a person of blood group O normally have in their plasma?',
            ['Anti-A only', 'Anti-B only', 'Neither anti-A nor anti-B', 'Both anti-A and anti-B'],
            3,
            'People make antibodies against the ABO antigens they lack. Group O cells carry neither A nor B, so the plasma carries both anti-A and anti-B.',
            ['phys.blood-groups'], [AABB]),
          check(`${FOUND}.blood-groups`, 2, 'Blood groups', 'decision', 2,
            'A bleeding patient\'s blood group is unknown and plasma is needed before grouping is complete. Which plasma group is the usual emergency choice?',
            ['Group O', 'Group AB', 'Group A', 'Group B'],
            1,
            'Plasma must not contain antibodies against the recipient\'s red cells. Group AB plasma has neither anti-A nor anti-B; group O plasma has both, so it is not a universal plasma.',
            ['phys.blood-groups', 'drug.plasma-and-cryoprecipitate', 'proc.massive-transfusion'], [AABB]),
          check(`${FOUND}.blood-groups`, 3, 'Blood groups', 'safety', 1,
            'What is the most common root cause of an ABO-incompatible transfusion?',
            [
              'An identification error: the wrong patient sampled, a mislabeled tube or the wrong unit given',
              'A rare antibody the laboratory could not detect',
              'Blood stored for too long',
              'Giving the transfusion too fast',
            ],
            0,
            'ABO incompatibility is almost always a human identification error at sampling, in the laboratory or at the bedside, which is why positive patient identification and bedside checks are mandatory.',
            ['cond.transfusion-reactions', 'proc.blood-transfusion', 'proc.order-of-draw'], [AABB]),
        ],
        summary: [
          'ABO group is set by A and B antigens; people carry antibodies to the ABO antigens they lack.',
          'Emergency red cells are group O (RhD negative for those who could become pregnant); emergency plasma is group AB.',
          'Most fatal ABO reactions come from identification errors, so labeling and bedside checks matter most.',
        ],
      },
    ],
  },

  // ─── Course 2: Laboratory principles and safe sampling ───────────────────
  {
    id: LAB,
    system: 'hematology-labs',
    title: 'Laboratory principles and safe sampling',
    summary:
      'Follow a blood test from the request to the result, learn to take and label samples so the result can be trusted, and learn what reference intervals, critical values, sensitivity and specificity really tell you.',
    audience:
      'Anyone who orders, takes, transports or reads blood tests: students, EMTs and paramedics, nurses and doctors. It assumes the foundations course or equivalent basic physiology.',
    level: 'core',
    prerequisites: [FOUND],
    sources: [TIETZ, EFLM, WELLS],
    review: 'draft',
    lessons: [
      // 1 ─ testing cycle
      {
        id: `${LAB}.testing-cycle`,
        title: 'From request to result: the testing cycle',
        objectives: [
          'Name the three phases of laboratory testing and the steps in each.',
          'Explain why most laboratory errors happen before the sample reaches the analyzer.',
          'Describe what the person ordering a test owes the patient once the result is back.',
        ],
        minutes: 9,
        sections: [
          {
            title: 'A result is the end of a chain',
            body: [
              'A potassium result on a screen looks like a fact. It is really the last link in a chain: someone decided to test, identified the patient, drew the blood into the right tube, labeled it, sent it, and someone else measured and reported it.',
              'Laboratory medicine divides the chain into three phases: before analysis (preanalytical), analysis (analytical) and after analysis (postanalytical).',
            ],
          },
          {
            title: 'The three phases',
            body: [
              'Preanalytical: choosing the right test, identifying the patient with two identifiers, preparing the patient (fasting or timing when it matters), [[proc.venipuncture|collecting the sample]] into the right [[dev.blood-collection-tubes|tube]], labeling it, storing and transporting it.',
              'Analytical: the measurement itself, with calibration, quality control and checks on whether the sample is fit to test (for example, flagging [[find.spurious-results|hemolysis]]).',
              'Postanalytical: reporting, comparing with [[phys.reference-intervals|reference intervals]] and previous results, [[proc.critical-result-communication|communicating critical results]], and someone reading and acting on the result.',
              'Laboratory analyzers are tightly controlled. Most errors in the whole cycle arise in the preanalytical phase, much of it outside the laboratory, in the hands of the people who order and collect.',
            ],
          },
          {
            title: 'Closing the loop',
            body: [
              'A test that is ordered but never looked at can harm a patient as surely as a wrong result. Whoever orders a test is responsible for seeing that the result is reviewed and acted on.',
              'Before ordering, ask what you will do with each possible answer. A test that will not change management adds cost, discomfort and the chance of a false alarm (see [[phys.sensitivity-and-specificity]]).',
              'Interpret every result against the patient in front of you, not alone. A surprising value is a reason to look at the patient and check the sample before acting.',
            ],
          },
        ],
        activity: {
          id: 'tool.lab-explorer',
          prompt:
            'Open potassium in the Lab Explorer and read its preanalytical section. List every step of the chain where the result could be made falsely high.',
        },
        checks: [
          check(`${LAB}.testing-cycle`, 1, 'Testing cycle', 'recall', 1,
            'In which phase of the testing cycle do most laboratory errors arise?',
            ['The analytical phase, inside the analyzer', 'The postanalytical phase, during reporting', 'The preanalytical phase, before the sample is analyzed', 'Errors are spread evenly across the phases'],
            2,
            'Ordering, identification, collection, labeling and transport account for most errors; analyzers are tightly quality-controlled. That is why sampling technique matters so much.',
            ['proc.venipuncture', 'find.spurious-results', 'proc.order-of-draw'], [TIETZ, EFLM]),
          check(`${LAB}.testing-cycle`, 2, 'Testing cycle', 'recall', 1,
            'Which of these is a postanalytical step?',
            ['Applying the tourniquet', 'Running quality control on the analyzer', 'Labeling the tube at the bedside', 'Telephoning a critical result to the responsible clinician'],
            3,
            'Reporting and acting on results, including communicating critical values, are postanalytical. Tourniquet and labeling are preanalytical; quality control belongs to analysis.',
            ['proc.critical-result-communication'], [TIETZ]),
          check(`${LAB}.testing-cycle`, 3, 'Testing cycle', 'safety', 2,
            'A test you ordered on a patient who has since gone home comes back markedly abnormal. Whose responsibility is it to make sure it is acted on?',
            [
              'The person or team that ordered it, by the local handover route',
              'Nobody, because the patient has left',
              'Only the laboratory, which measured it',
              'The patient, who can ask for the result',
            ],
            0,
            'Ordering a test carries the duty to review and act on the result. The laboratory communicates critical results, but the ordering team must close the loop, following local processes.',
            ['proc.critical-result-communication'], [TIETZ]),
        ],
        summary: [
          'Every result is the end of a preanalytical, analytical and postanalytical chain.',
          'Most errors arise before analysis, in ordering, identification, collection and transport.',
          'Order a test only if the answer could change care, and make sure every result is seen and acted on.',
        ],
      },

      // 2 ─ venipuncture and order of draw
      {
        id: `${LAB}.venipuncture-and-order-of-draw`,
        title: 'Venipuncture, tubes and the order of draw',
        objectives: [
          'Outline the safe steps of venipuncture, including patient identification and bedside labeling.',
          'Match the common tube additives to the tests they serve.',
          'Explain why tubes are filled in a set order and why some must be filled to the line.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Before the needle',
            body: [
              'Identify the patient with at least two identifiers (for example full name and date of birth), asking them to state these where they can, and match them to the request.',
              'Choose a vein, usually in the front of the elbow ([[anat.venous-access-sites|venous access sites]]). Avoid an arm with an infusion running, a dialysis fistula, or swelling; local policies differ on the arm on the side of past breast surgery.',
              'A tourniquet helps find the vein, but leave it on as briefly as possible and do not ask the patient to pump the fist: both can change results, potassium in particular.',
            ],
          },
          {
            title: 'Tubes and what they contain',
            body: [
              'Each [[dev.blood-collection-tubes|blood collection tube]] contains an additive chosen for its tests. Cap colors are widely shared but vary between manufacturers and countries, so read the label.',
              'Sodium citrate (often light blue): clotting tests such as [[lab.pt-inr|PT/INR]] and [[lab.aptt|aPTT]]. The citrate-to-blood ratio is fixed, so the tube must be filled to the line.',
              'Plain or clot-activator tubes with or without gel (often red or gold): serum chemistry. Heparin (often green): plasma chemistry. EDTA (often lavender): the [[panel.cbc|complete blood count]] and the blood bank sample. Fluoride oxalate (often gray): [[lab.glucose|glucose]] and [[lab.lactate|lactate]].',
            ],
          },
          {
            title: 'The order of draw',
            body: [
              'A common recommended order is: blood culture bottles, citrate, serum tubes, heparin, EDTA, then fluoride oxalate. See [[proc.order-of-draw]].',
              'The reason is carry-over. A tiny amount of additive can ride on the needle into the next tube. EDTA contains potassium and binds calcium, so EDTA carried into a chemistry tube can give a falsely high [[lab.potassium|potassium]] and a falsely low [[lab.calcium|calcium]].',
              'Cultures go first to keep them sterile. When a winged (butterfly) set is used and citrate is the first tube, a discard tube is often drawn first so the air in the tubing does not under-fill it.',
            ],
          },
          {
            title: 'After the needle',
            body: [
              'Activate the needle safety device and put the sharp straight into a sharps container.',
              'Invert tubes gently the number of times the manufacturer advises; shaking damages red cells.',
              'Label every tube at the bedside, in front of the patient, before leaving them. A pre-labeled or later-labeled tube is how the wrong blood ends up in the tube, the root of [[cond.transfusion-reactions|ABO-incompatible transfusion]].',
            ],
          },
        ],
        checks: [
          check(`${LAB}.venipuncture-and-order-of-draw`, 1, 'Sampling', 'recall', 1,
            'Which tube is used for a complete blood count?',
            ['Sodium citrate', 'EDTA', 'Fluoride oxalate', 'Plain serum tube'],
            1,
            'EDTA chelates calcium to stop clotting while keeping cells intact, which suits cell counts. Citrate is for clotting tests and fluoride oxalate for glucose and lactate.',
            ['dev.blood-collection-tubes', 'panel.cbc'], [EFLM, TIETZ]),
          check(`${LAB}.venipuncture-and-order-of-draw`, 2, 'Sampling', 'interpretation', 2,
            'A well patient\'s chemistry result shows a very high potassium and a very low calcium. The EDTA tube was filled before the serum tube. What is the most likely explanation?',
            [
              'EDTA carry-over into the serum tube, giving spurious results',
              'Acute kidney injury',
              'Low parathyroid hormone',
              'Tumor lysis syndrome',
            ],
            0,
            'Potassium EDTA raises measured potassium and binds calcium, so the pair in a well patient after a wrong order of draw points to contamination. Repeat the sample correctly before acting.',
            ['proc.order-of-draw', 'find.spurious-results', 'lab.potassium', 'lab.calcium'], [EFLM, TIETZ]),
          check(`${LAB}.venipuncture-and-order-of-draw`, 3, 'Sampling', 'safety', 1,
            'When should sample tubes be labeled?',
            [
              'Before going to the patient, to save time',
              'Back at the nurses\' station after the round',
              'In the laboratory, from the request form',
              'At the bedside, immediately after filling, in front of the patient',
            ],
            3,
            'Labeling at the bedside after identifying the patient prevents the wrong-blood-in-tube error. Pre-labeling and batch labeling away from the patient are classic causes of misidentification.',
            ['proc.order-of-draw', 'proc.venipuncture'], [EFLM]),
        ],
        summary: [
          'Identify the patient with two identifiers, keep the tourniquet brief and avoid fist pumping.',
          'Each additive serves certain tests; citrate tubes must be filled to the line.',
          'Follow the order of draw to avoid carry-over, and label at the bedside.',
        ],
      },

      // 3 ─ preanalytical errors
      {
        id: `${LAB}.preanalytical-errors`,
        title: 'Preanalytical errors and spurious results',
        objectives: [
          'Recognize the common causes of spurious results: hemolysis, contamination, delay and clumping.',
          'Predict which tests each error changes and in which direction.',
          'Decide when to repeat a sample rather than treat a result.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'When the result does not fit the patient',
            body: [
              'A potassium of 7 mmol/L in someone who is talking, comfortable and has a normal ECG is more likely to be a sample problem than true [[hyperkalemia]]. The lesson: compare the number with the patient.',
              'This is the subject of [[find.spurious-results]]. A spurious result is real in the tube but does not reflect the patient\'s blood.',
              'Never ignore it, though. If the patient could have the condition, treat or monitor them while a repeat sample is taken.',
            ],
          },
          {
            title: 'Hemolysis',
            body: [
              'Red cells broken during collection release their contents. [[lab.potassium|Potassium]], [[lab.ldh|LDH]] and [[lab.ast|AST]] rise; some assays are disturbed by the red color itself.',
              'Causes include a small needle with strong suction, a difficult draw, forcing blood through a needle into a tube, vigorous shaking and drawing through some cannulas.',
              'Analyzers report a hemolysis index; the laboratory may comment on or withhold affected results.',
            ],
          },
          {
            title: 'Contamination, delay and the wrong tube',
            body: [
              'Drip-arm contamination: blood drawn above or from a line carrying fluid is diluted and takes on the fluid\'s contents, such as high [[lab.glucose|glucose]] or [[lab.sodium|sodium]].',
              'EDTA carry-over gives high potassium and low calcium (see the previous lesson).',
              'Delay: in an unseparated sample, cells keep using glucose, so glucose falls; potassium leaks out of cells, especially if the sample is chilled.',
              'An under-filled citrate tube has too much anticoagulant for the blood, which can falsely prolong the [[lab.pt-inr|PT/INR]] and [[lab.aptt|aPTT]].',
            ],
          },
          {
            title: 'Spurious blood count results',
            body: [
              'Platelets can clump in EDTA in some people, so the analyzer counts clumps as single cells or misses them: a falsely low [[lab.platelet-count|platelet count]] (pseudothrombocytopenia). A [[lab.blood-smear|blood film]] shows the clumps; a citrate sample often gives the true count.',
              'Cold agglutinins (antibodies that clump red cells at low temperature) can give a falsely high [[lab.mcv|MCV]] and MCHC and a falsely low red cell count; warming the sample helps.',
              'A partly clotted EDTA sample lowers the platelet count and can disturb other counts; it must be repeated.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Open the isolated low platelet case. Before naming any disease, look at the drawn film for platelet clumps and decide whether the count can be trusted.',
        },
        checks: [
          check(`${LAB}.preanalytical-errors`, 1, 'Spurious results', 'interpretation', 2,
            'A comfortable outpatient has a potassium of 6.8 mmol/L reported with a high hemolysis index. The ECG is normal. What is the most appropriate next step?',
            [
              'Give treatment for severe hyperkalemia at once and admit',
              'Ignore the result because it is hemolysed',
              'Repeat the sample with good technique promptly, reassessing the patient and acting if the repeat or the patient suggests true hyperkalemia',
              'Repeat the test next month',
            ],
            2,
            'Hemolysis releases potassium from red cells, so the result is probably spurious, but it cannot be dismissed. A prompt careful repeat, with the patient and ECG in mind, settles it.',
            ['find.spurious-results', 'lab.potassium', 'hyperkalemia'], [TIETZ, EFLM]),
          check(`${LAB}.preanalytical-errors`, 2, 'Spurious results', 'interpretation', 2,
            'A blood count shows a platelet count well below the reference interval in a patient with no bleeding; the analyzer flags possible clumps. What should be done first?',
            [
              'Look at the blood film for clumps and, if present, repeat the count on a citrate sample',
              'Transfuse platelets',
              'Start treatment for immune thrombocytopenia',
              'Arrange an urgent bone marrow biopsy',
            ],
            0,
            'EDTA-dependent clumping causes pseudothrombocytopenia. The film shows clumps and a citrate sample usually gives the true count, avoiding needless treatment.',
            ['find.spurious-results', 'lab.platelet-count', 'lab.blood-smear', 'find.thrombocytopenia'], [TIETZ, ITP]),
          check(`${LAB}.preanalytical-errors`, 3, 'Spurious results', 'interpretation', 2,
            'A blood glucose taken from the arm in which a glucose-containing infusion is running is very high, and the sodium is unexpectedly altered. What is the likely cause?',
            [
              'New-onset diabetes',
              'Drip-arm contamination; resample from the other arm',
              'Delay in separating the sample',
              'Hemolysis',
            ],
            1,
            'Blood drawn near an infusion is diluted by and mixed with the fluid, distorting glucose and electrolytes. Delay would lower glucose, not raise it.',
            ['find.spurious-results', 'lab.glucose', 'proc.venipuncture'], [EFLM]),
        ],
        summary: [
          'When a result does not fit the patient, suspect the sample, but keep the patient safe while you repeat it.',
          'Hemolysis and EDTA carry-over raise potassium; drip-arm samples are diluted; delay lowers glucose.',
          'Platelet clumping causes pseudothrombocytopenia; check the film before acting.',
        ],
      },

      // 4 ─ reference intervals and critical values
      {
        id: `${LAB}.reference-intervals-and-critical-values`,
        title: 'Reference intervals, critical values and trends',
        objectives: [
          'Explain how a reference interval is built and why some healthy people fall outside it.',
          'Distinguish a reference interval from a decision limit and a critical value.',
          'Use trends and previous results to interpret a single value.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'What "normal" means on a lab report',
            body: [
              'A [[phys.reference-intervals|reference interval]] usually describes the central 95 % of results from a group of healthy people. By definition about 1 in 20 healthy people fall outside it for any one test.',
              'Run many tests on a healthy person and one or more is likely to be flagged "abnormal" by chance. A flag is a reason to think, not a diagnosis.',
              'Intervals depend on the laboratory\'s method and population, and on age, sex and pregnancy. That is why each report carries its own interval; the values in this app are illustrative only.',
            ],
          },
          {
            title: 'Reference intervals, decision limits and critical values',
            body: [
              'A decision limit is a value agreed for a clinical purpose. The [[lab.hemoglobin|hemoglobin]] level that defines [[find.anemia|anemia]] in WHO guidance is one example; a treatment target is another. It is not the same as the reference interval.',
              'A critical value is a result so far from expected that it may mean immediate danger, for example a very high potassium or a very low platelet count. Each laboratory sets its own list.',
              'Critical values are phoned or otherwise actively sent to a responsible clinician and read back ([[proc.critical-result-communication]]); they are not left waiting in an inbox.',
            ],
          },
          {
            title: 'Trends beat single values',
            body: [
              'Every result varies a little with the method and with the person from day to day (biological variation). A small change between two results may be noise.',
              'A large change matters even inside the interval: a [[lab.creatinine|creatinine]] that doubles, or a [[lab.platelet-count|platelet count]] that halves after starting [[heparin]] ([[cond.heparin-induced-thrombocytopenia|heparin-induced thrombocytopenia]]).',
              'Always compare with previous results and with the clinical picture before calling a value normal or abnormal.',
            ],
          },
        ],
        checks: [
          check(`${LAB}.reference-intervals-and-critical-values`, 1, 'Reference intervals', 'recall', 1,
            'A reference interval is usually built to contain the central 95 % of healthy people\'s results. What follows?',
            [
              'Anyone outside the interval has a disease',
              'The interval is the same in every laboratory',
              'About 1 in 20 healthy people will have a result outside it for any one test',
              'Results inside the interval exclude disease',
            ],
            2,
            'By construction 5 % of healthy people fall outside a 95 % interval, and a result inside it does not exclude disease. Intervals also differ between methods and populations.',
            ['phys.reference-intervals'], [TIETZ]),
          check(`${LAB}.reference-intervals-and-critical-values`, 2, 'Reference intervals', 'interpretation', 2,
            'A patient on unfractionated heparin has a platelet count that falls from 300 to 140 × 10^9/L over a week. Both values are near or inside the reference interval. What is the key point?',
            [
              'Nothing needs doing because 140 is close to normal',
              'The drop by more than half is significant and should prompt assessment for heparin-induced thrombocytopenia',
              'The sample must have clotted',
              'The heparin dose should be increased',
            ],
            1,
            'A relative fall matters even when the absolute value is near the interval. A fall of this size during heparin treatment is a classic trigger to consider heparin-induced thrombocytopenia.',
            ['cond.heparin-induced-thrombocytopenia', 'lab.platelet-count', 'phys.reference-intervals'], [TIETZ, 'src.hit-ash-2018']),
          check(`${LAB}.reference-intervals-and-critical-values`, 3, 'Reference intervals', 'safety', 1,
            'What makes a laboratory result a critical value?',
            [
              'It is outside the reference interval',
              'It was requested urgently',
              'It differs from the previous result',
              'It is so abnormal that it may indicate immediate danger and must be actively communicated',
            ],
            3,
            'Critical values are a laboratory-defined list of results that signal possible immediate danger; they are actively communicated and read back, not just flagged.',
            ['proc.critical-result-communication', 'phys.reference-intervals'], [TIETZ]),
        ],
        summary: [
          'A reference interval covers about 95 % of healthy people; flags happen by chance.',
          'Decision limits and critical values are different things from reference intervals.',
          'Compare with previous results: a big change can matter even inside the interval.',
        ],
      },

      // 5 ─ sensitivity and specificity
      {
        id: `${LAB}.sensitivity-and-specificity`,
        title: 'Sensitivity, specificity and using a test well',
        objectives: [
          'Define sensitivity, specificity and positive and negative predictive value.',
          'Explain how the pretest probability changes what a result means.',
          'Use a highly sensitive test to rule out disease, with D-dimer as the example.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Four boxes',
            body: [
              'Any test sorts people into positive and negative; disease sorts them into present and absent. That gives four boxes: true positive, false positive, true negative, false negative.',
              'Sensitivity: of the people who have the disease, the share the test calls positive. Specificity: of the people who do not, the share the test calls negative. See [[phys.sensitivity-and-specificity]].',
              'A memory aid: a highly sensitive test, when negative, helps rule out ("SnNout"); a highly specific test, when positive, helps rule in ("SpPin"). Both are simplifications.',
            ],
          },
          {
            title: 'Predictive value depends on who you test',
            body: [
              'The questions at the bedside are different: "this result is positive; how likely is disease?" (positive predictive value) and "it is negative; how likely is no disease?" (negative predictive value).',
              'Predictive values change with how common the disease is in the group tested. The same test gives many false positives when used in people unlikely to have the disease.',
              'So estimate the probability before testing (pretest probability) from the history, examination and, where validated, a score ([[proc.vte-risk-scores|clinical probability scores]]).',
            ],
          },
          {
            title: 'D-dimer as an example',
            body: [
              '[[lab.d-dimer|D-dimer]] is very sensitive for venous clots but not specific: it also rises with age, infection, surgery, cancer and pregnancy.',
              'So it is useful in a specific way: in a patient with a low clinical probability of [[cond.deep-vein-thrombosis|deep vein thrombosis]], a negative D-dimer can make the diagnosis unlikely enough to stop testing.',
              'In a patient with a high clinical probability, a negative D-dimer is not enough; go straight to imaging such as [[proc.dvt-ultrasound|compression ultrasound]]. A positive D-dimer on its own diagnoses nothing.',
              'The same logic applies to [[pulmonary-embolism|pulmonary embolism]] pathways; follow the local, validated pathway.',
            ],
          },
        ],
        activity: {
          id: 'tool.lab-explorer',
          prompt:
            'Open D-dimer in the Lab Explorer. Read its limitations and list the conditions other than a clot that can raise it.',
        },
        checks: [
          check(`${LAB}.sensitivity-and-specificity`, 1, 'Test performance', 'recall', 1,
            'What does the sensitivity of a test describe?',
            [
              'The proportion of people with the disease whom the test correctly calls positive',
              'The proportion of people without the disease whom the test correctly calls negative',
              'The chance that a positive result is correct',
              'How quickly the result is available',
            ],
            0,
            'Sensitivity is the true positive rate among those with the disease. The chance that a positive result is correct is the positive predictive value, which also depends on how common the disease is.',
            ['phys.sensitivity-and-specificity'], [TIETZ]),
          check(`${LAB}.sensitivity-and-specificity`, 2, 'Test performance', 'decision', 2,
            'A patient with a swollen calf has a high clinical probability of deep vein thrombosis on a validated score. The D-dimer is negative. What is the best next step?',
            [
              'Exclude deep vein thrombosis and discharge',
              'Repeat the D-dimer in a week',
              'Start long-term anticoagulation without imaging',
              'Arrange compression ultrasound, because a negative D-dimer does not exclude a clot when probability is high',
            ],
            3,
            'A negative D-dimer rules out deep vein thrombosis reliably only when clinical probability is low. With high probability, imaging is still needed.',
            ['lab.d-dimer', 'proc.vte-risk-scores', 'proc.dvt-ultrasound', 'cond.deep-vein-thrombosis'], [WELLS, 'src.vte-chest-2021']),
          check(`${LAB}.sensitivity-and-specificity`, 3, 'Test performance', 'interpretation', 3,
            'The same test, with unchanged sensitivity and specificity, is used to screen a healthy population instead of symptomatic patients. What happens to its positive predictive value?',
            [
              'It rises, because more people are tested',
              'It falls, because the disease is rarer and false positives make up more of the positives',
              'It stays the same, because sensitivity and specificity are unchanged',
              'It becomes equal to the sensitivity',
            ],
            1,
            'Predictive values depend on prevalence. When disease is rare, even a specific test yields many false positives relative to true ones, so a positive result is less likely to be correct.',
            ['phys.sensitivity-and-specificity'], [TIETZ]),
        ],
        summary: [
          'Sensitivity and specificity describe the test; predictive values describe what a result means in the group tested.',
          'Estimate pretest probability before ordering.',
          'A negative D-dimer helps rule out a clot only when clinical probability is low; a positive one diagnoses nothing.',
        ],
      },

      // 6 ─ point-of-care testing
      {
        id: `${LAB}.point-of-care-testing`,
        title: 'Point-of-care testing',
        objectives: [
          'Name common point-of-care blood tests and where they are used.',
          'Explain the quality requirements that make a bedside result trustworthy.',
          'Recognize when a point-of-care result should be confirmed in the laboratory.',
        ],
        minutes: 9,
        sections: [
          {
            title: 'Results at the bedside',
            body: [
              '[[proc.point-of-care-testing|Point-of-care testing]] means a test done near the patient, by the clinical team, with a result in minutes.',
              'Common examples: capillary [[lab.glucose|glucose]], [[lab.hemoglobin|hemoglobin]], blood gases with [[lab.lactate|lactate]] ([[panel.abg]]), [[lab.pt-inr|INR]] for people on warfarin, and [[lab.viscoelastic-testing|viscoelastic tests]] of clotting in major bleeding.',
              'Speed helps when a decision cannot wait, in the ambulance, the emergency department, theatre or a remote clinic.',
            ],
          },
          {
            title: 'Quality is still required',
            body: [
              'The operator becomes the laboratory: they need training, must run quality control as the device requires and must record the result against the right patient.',
              'Sample technique matters even more. A [[proc.capillary-blood-sampling|finger-prick sample]] squeezed hard is diluted with tissue fluid; a sample from a cold, poorly perfused hand may not reflect the circulation.',
              'Devices work within stated ranges and conditions. Some are less accurate at extreme values, with a very high or low hematocrit, or in shock.',
            ],
          },
          {
            title: 'When to confirm',
            body: [
              'Confirm in the laboratory when the result is unexpected, extreme, does not fit the patient, or will lead to a major decision such as a transfusion.',
              'Bedside and laboratory methods may differ, so compare like with like when following a trend.',
              'Never delay treatment of an obviously ill patient to wait for confirmation of a result that fits the picture, such as a low glucose in a confused patient.',
            ],
          },
        ],
        checks: [
          check(`${LAB}.point-of-care-testing`, 1, 'Point-of-care testing', 'recall', 1,
            'Which statement about point-of-care testing is correct?',
            [
              'It needs no quality control because the devices are self-checking',
              'Its results are always identical to laboratory results',
              'Operators need training, quality control and correct patient identification, as in the laboratory',
              'It can be done by anyone without training',
            ],
            2,
            'Bedside devices shift laboratory responsibilities onto the clinical operator, so training, quality control and documentation are required by local governance.',
            ['proc.point-of-care-testing'], [TIETZ]),
          check(`${LAB}.point-of-care-testing`, 2, 'Point-of-care testing', 'interpretation', 2,
            'A finger-prick hemoglobin is much lower than expected; the finger was squeezed hard to get enough blood. What is the most likely explanation?',
            [
              'Dilution of the sample with tissue fluid from squeezing',
              'Sudden internal bleeding',
              'Hemolysis raising the hemoglobin',
              'The device always reads low',
            ],
            0,
            'Milking the finger draws tissue fluid into the drop and dilutes it. Repeat with good technique or confirm with a venous sample before acting.',
            ['proc.capillary-blood-sampling', 'lab.hemoglobin', 'find.spurious-results'], [TIETZ, EFLM]),
          check(`${LAB}.point-of-care-testing`, 3, 'Point-of-care testing', 'decision', 2,
            'A point-of-care hemoglobin is the main basis for a decision to transfuse a stable ward patient. What is the best approach?',
            [
              'Transfuse on the bedside value alone',
              'Repeat the bedside test until a value you expect appears',
              'Ignore the result and wait for symptoms',
              'Confirm with a laboratory hemoglobin before a non-urgent transfusion decision',
            ],
            3,
            'A major, non-urgent decision should rest on a confirmed result. In active major bleeding the decision rests on the clinical picture and does not wait for any test.',
            ['proc.point-of-care-testing', 'proc.blood-transfusion', 'lab.hemoglobin'], [TIETZ, 'src.rbc-transfusion-aabb-2023']),
        ],
        summary: [
          'Point-of-care tests give quick results near the patient but need training, quality control and identification.',
          'Technique matters: a squeezed finger dilutes the sample.',
          'Confirm unexpected, extreme or decision-making results in the laboratory, without delaying urgent care.',
        ],
      },
    ],
  },

  // ─── Course 3: Reading the blood count and clotting tests ────────────────
  {
    id: ASSESS,
    system: 'hematology-labs',
    title: 'Reading the blood count and clotting tests',
    summary:
      'Learn a stepwise way to read a complete blood count and the basic clotting tests, classify anemia by cell size, work through high and low white cell and platelet counts, and assess a patient who bleeds or bruises easily.',
    audience:
      'Students and clinicians who read blood results: nursing and medical students, paramedics, nurses and junior doctors. It assumes the foundations and laboratory principles courses.',
    level: 'core',
    prerequisites: [FOUND, LAB],
    sources: [TIETZ, WHO_ANEMIA, IRON_BSG, ITP, VWD],
    review: 'draft',
    lessons: [
      // 1 ─ stepwise CBC
      {
        id: `${ASSESS}.stepwise-cbc`,
        title: 'A stepwise approach to the complete blood count',
        objectives: [
          'Read a complete blood count in a fixed order so nothing is missed.',
          'Decide whether one cell line or several are affected and what that suggests.',
          'Know when to ask for a blood film and a reticulocyte count.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Start with the patient and the sample',
            body: [
              'Check it is the right patient, when the sample was taken, and whether the laboratory has added comments such as clotting, clumping or hemolysis ([[find.spurious-results]]).',
              'Then find the previous results. A [[lab.hemoglobin|hemoglobin]] of 95 g/L means something different in someone who was 150 g/L last week and in someone who has been 95 g/L for years.',
            ],
          },
          {
            title: 'Read each line in turn',
            body: [
              'Red cells: hemoglobin first, then [[lab.mcv|MCV]] (size), then [[lab.rdw|RDW]] (variation in size). If the hemoglobin is low, the MCV sorts the anemia (next lesson).',
              'White cells: the total [[lab.wbc-count|white count]], then the absolute count of each type in the [[lab.wbc-differential|differential]], looking for any flag about immature cells.',
              'Platelets: the [[lab.platelet-count|platelet count]], checking for a clumping flag before believing a low value.',
            ],
          },
          {
            title: 'One line or several?',
            body: [
              'One line affected usually points to a problem specific to it: bleeding or iron deficiency for red cells, infection for neutrophils, immune destruction for platelets.',
              'Several lines low together ([[find.pancytopenia|pancytopenia]]) points to the marrow or the [[anat.spleen|spleen]]: marrow failure or infiltration, B12 or folate deficiency, drugs, or an enlarged spleen trapping cells.',
              'Several lines high together suggests a [[cond.myeloproliferative-neoplasms|myeloproliferative neoplasm]] among other causes.',
              'Unexplained cytopenias, any flag for blasts, or a combination such as anemia with low platelets and fragmented red cells need a [[lab.blood-smear|blood film]] and senior review, sometimes the same day.',
            ],
          },
          {
            title: 'Two tests that extend the count',
            body: [
              'The [[lab.reticulocyte-count|reticulocyte count]] tells you whether the marrow is responding to anemia: low in production failure, raised after bleeding or in hemolysis.',
              'The blood film is a person looking at cells: shapes such as sickle cells, spherocytes, target cells and fragments, and immature cells such as blasts. It can change the diagnosis entirely.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Work through three cases using the same order every time: sample, red cells, white cells, platelets, one line or several, then the film. Note which step changed your answer.',
        },
        checks: [
          check(`${ASSESS}.stepwise-cbc`, 1, 'Reading the blood count', 'interpretation', 2,
            'A patient has low hemoglobin, low neutrophils and low platelets. Where is the problem most likely to lie?',
            [
              'In the bone marrow or the spleen, since several lines are affected together',
              'In the gut, from bleeding',
              'In the kidneys',
              'In the coagulation factors',
            ],
            0,
            'Pancytopenia suggests a shared cause: marrow failure or infiltration, B12 or folate deficiency, drugs, or splenic sequestration. Bleeding alone lowers mainly hemoglobin.',
            ['find.pancytopenia', 'anat.bone-marrow', 'anat.spleen'], [TIETZ]),
          check(`${ASSESS}.stepwise-cbc`, 2, 'Reading the blood count', 'recall', 1,
            'What does the reticulocyte count tell you about an anemia?',
            [
              'The size of the red cells',
              'How much iron is stored',
              'Whether the marrow is producing new red cells in response',
              'Whether the white cells are immature',
            ],
            2,
            'Reticulocytes are young red cells. A low count in anemia suggests a production problem; a high count suggests the marrow is replacing cells lost to bleeding or hemolysis.',
            ['lab.reticulocyte-count', 'phys.erythropoiesis'], [TIETZ]),
          check(`${ASSESS}.stepwise-cbc`, 3, 'Reading the blood count', 'safety', 2,
            'The analyzer flags possible blasts in a patient with anemia and a low platelet count. What should happen?',
            [
              'Repeat the count in a month',
              'Start iron tablets',
              'Ignore the flag because analyzers over-call blasts',
              'Have a blood film reviewed and seek prompt senior or hematology advice',
            ],
            3,
            'A blast flag with cytopenias may signal acute leukemia, which can progress fast. A film confirms or refutes it, and the combination warrants prompt expert review.',
            ['lab.blood-smear', 'cond.acute-leukemia', 'find.thrombocytopenia'], [TIETZ, 'src.who-heme-myeloid-2022']),
        ],
        summary: [
          'Check the patient, the sample and previous results first.',
          'Read red cells (Hb, MCV, RDW), white cells (absolute differential) and platelets in a fixed order.',
          'Several lines affected points to the marrow or spleen; use the reticulocyte count and the film to go further.',
        ],
      },

      // 2 ─ anemia by size
      {
        id: `${ASSESS}.anemia-by-cell-size`,
        title: 'Classifying anemia by cell size',
        objectives: [
          'Classify an anemia as microcytic, normocytic or macrocytic from the MCV.',
          'List the main causes in each group.',
          'Choose the next tests for each group, including iron studies, B12 and folate, and the reticulocyte count.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Defining anemia',
            body: [
              '[[find.anemia|Anemia]] is a hemoglobin below the level expected for age, sex and, in pregnancy, stage of pregnancy. WHO publishes cutoffs; laboratories use their own intervals.',
              'Anemia is a sign, not a diagnosis. The question is always: why? The [[lab.mcv|MCV]] is the quickest first sort.',
            ],
          },
          {
            title: 'Small cells (microcytic)',
            body: [
              '[[find.microcytosis|Microcytosis]] means the red cells are smaller than usual, mostly because hemoglobin production is short of iron or globin chains.',
              'Main causes: [[cond.iron-deficiency-anemia|iron deficiency]] (the most common), [[cond.thalassemia|thalassemia trait]], and some cases of [[cond.anemia-of-chronic-disease|anemia of chronic disease]].',
              'Next test: [[lab.ferritin|ferritin]] in the [[panel.iron-studies|iron studies]]. A low ferritin confirms low iron stores. Ferritin rises with inflammation, so a normal value does not fully exclude iron deficiency in an inflamed patient; transferrin saturation helps.',
              'Iron deficiency always needs a cause. In adult men and in women after menopause, that means looking for blood loss from the gut, as guidelines on iron deficiency anemia advise; [[cond.celiac-disease|celiac disease]] is another cause.',
            ],
          },
          {
            title: 'Normal-sized cells (normocytic)',
            body: [
              'Main causes: acute blood loss, [[cond.anemia-of-chronic-disease|anemia of chronic disease]], [[cond.chronic-kidney-disease|chronic kidney disease]], hemolysis, and early or mixed deficiencies.',
              'Next test: the [[lab.reticulocyte-count|reticulocyte count]]. High suggests bleeding or hemolysis; then check the [[panel.hemolysis|hemolysis panel]] and the [[lab.direct-antiglobulin-test|direct antiglobulin test]]. Low suggests under-production: kidney disease, inflammation or marrow disease.',
            ],
          },
          {
            title: 'Large cells (macrocytic)',
            body: [
              '[[find.macrocytosis|Macrocytosis]] has two broad groups. Megaloblastic: [[cond.megaloblastic-anemia|vitamin B12 or folate deficiency]], or drugs that block DNA synthesis such as [[drug.hydroxyurea|hydroxyurea]] and methotrexate.',
              'Non-megaloblastic: alcohol, [[cond.cirrhosis|liver disease]], an underactive thyroid, a high reticulocyte count (young cells are larger), and marrow disorders.',
              'Next tests: [[lab.vitamin-b12|vitamin B12]], [[lab.folate|folate]], liver tests, thyroid function and the film.',
              'Misconception: "a normal MCV excludes iron or B12 deficiency." Both together can average out to a normal MCV; a high [[lab.rdw|RDW]] is the clue.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Open the microcytic and macrocytic cases. Classify each from the MCV, then choose the next tests from the Lab Explorer list and compare with the feedback.',
        },
        checks: [
          check(`${ASSESS}.anemia-by-cell-size`, 1, 'Anemia', 'interpretation', 1,
            'A 60-year-old man has a low hemoglobin, a low MCV and a low ferritin. What is the most important next step after confirming iron deficiency?',
            [
              'Prescribe iron and repeat the count in a year',
              'Look for the cause, in particular blood loss from the gut',
              'Transfuse red cells',
              'Check vitamin B12',
            ],
            1,
            'Iron deficiency in an adult man is assumed to reflect blood loss, usually from the gut, until shown otherwise, so investigation of the cause is essential alongside replacement.',
            ['cond.iron-deficiency-anemia', 'lab.ferritin', 'find.microcytosis'], [IRON_BSG]),
          check(`${ASSESS}.anemia-by-cell-size`, 2, 'Anemia', 'interpretation', 2,
            'Which group of causes best fits a macrocytic anemia?',
            [
              'Iron deficiency and thalassemia trait',
              'Acute blood loss and kidney disease',
              'Sickle cell trait and lead poisoning',
              'Vitamin B12 or folate deficiency, alcohol, liver disease and hypothyroidism',
            ],
            3,
            'These all raise the MCV. Iron deficiency and thalassemia cause small cells; acute blood loss and kidney disease usually cause normal-sized cells.',
            ['find.macrocytosis', 'cond.megaloblastic-anemia', 'lab.vitamin-b12'], [TIETZ]),
          check(`${ASSESS}.anemia-by-cell-size`, 3, 'Anemia', 'interpretation', 3,
            'An inflamed patient with rheumatoid arthritis has a microcytic anemia and a ferritin in the low-normal range. Why can iron deficiency still be present?',
            [
              'Because ferritin rises with inflammation and can mask low iron stores',
              'Because ferritin falls with inflammation',
              'Because rheumatoid arthritis prevents iron absorption completely',
              'Because microcytosis never occurs in anemia of chronic disease',
            ],
            0,
            'Ferritin is an acute-phase protein, so inflammation pushes it up. A low-normal ferritin in an inflamed patient may still hide iron deficiency; transferrin saturation and the clinical picture help.',
            ['lab.ferritin', 'cond.anemia-of-chronic-disease', 'lab.transferrin-saturation'], [IRON_BSG, TIETZ]),
        ],
        summary: [
          'Anemia is a sign; the MCV gives the first sort.',
          'Small cells: check ferritin and always seek the cause of iron deficiency.',
          'Normal-sized cells: the reticulocyte count separates loss or destruction from under-production. Large cells: B12, folate, alcohol, liver, thyroid, drugs.',
        ],
      },

      // 3 ─ white cell counts
      {
        id: `${ASSESS}.white-cell-counts`,
        title: 'High and low white cell counts',
        objectives: [
          'Work through a raised white count by identifying which cell type is raised.',
          'Grade neutropenia and know when it is an emergency.',
          'Recognize findings that suggest a blood cancer and need urgent review.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'A high white count: which cell?',
            body: [
              'A raised [[lab.wbc-count|white count]] (leukocytosis) is not one thing. Look at the [[lab.wbc-differential|differential]] to see which type is raised.',
              'Neutrophilia: bacterial infection and [[cond.sepsis|sepsis]], inflammation, tissue injury, corticosteroids, stress and smoking. A left shift supports infection.',
              'Lymphocytosis: viral infection; a persistent rise in an older adult may be [[cond.chronic-leukemia|chronic lymphocytic leukemia]] and needs a film and, often, [[lab.flow-cytometry|flow cytometry]].',
              'A [[lab.crp|CRP]] can support infection or inflammation but does not say where it is.',
            ],
          },
          {
            title: 'Findings that point to a blood cancer',
            body: [
              'Blasts on the film, especially with low hemoglobin or platelets, suggest [[cond.acute-leukemia|acute leukemia]]. This is an urgent same-day referral.',
              'A very high white count of any type, raised several lines at once, or an enlarged spleen or lymph nodes ([[anat.lymph-nodes]]) suggest a leukemia, [[cond.myeloproliferative-neoplasms|myeloproliferative neoplasm]] or lymphoma.',
              'Very high counts of blasts can block small vessels (leukostasis) and cause breathlessness or confusion; starting treatment can cause [[cond.tumor-lysis-syndrome|tumor lysis syndrome]].',
            ],
          },
          {
            title: 'A low white count: neutropenia',
            body: [
              '[[find.neutropenia|Neutropenia]] is graded by the [[lab.absolute-neutrophil-count|absolute neutrophil count]]. A commonly used scheme calls 1.0–1.5 × 10^9/L mild, 0.5–1.0 moderate and below 0.5 severe; infection risk rises as the count falls.',
              'Causes: chemotherapy and other drugs, viral infection, severe sepsis, B12 or folate deficiency, autoimmune disease, marrow failure or infiltration, and an enlarged spleen.',
              'Some healthy people, more often of African or Middle Eastern ancestry, have a constitutionally lower count without extra infection risk; previous results help.',
              'Fever with severe neutropenia is an emergency: assess and start treatment by the local pathway without waiting for every result.',
            ],
          },
        ],
        checks: [
          check(`${ASSESS}.white-cell-counts`, 1, 'White cells', 'recall', 1,
            'Which of these is a common non-infective cause of a raised neutrophil count?',
            ['Vitamin B12 deficiency', 'Corticosteroid treatment', 'Aplastic anemia', 'Chemotherapy'],
            1,
            'Corticosteroids release neutrophils from the vessel walls and marrow, raising the count without infection. The other three lower the count.',
            ['lab.wbc-differential', 'lab.absolute-neutrophil-count'], [TIETZ]),
          check(`${ASSESS}.white-cell-counts`, 2, 'White cells', 'safety', 2,
            'A 35-year-old has new bruising, a low hemoglobin and platelet count, and blasts on the blood film. What is the appropriate action?',
            [
              'Repeat the count in two weeks',
              'Treat for iron deficiency',
              'Urgent same-day hematology referral',
              'Reassure, as blasts are a normal finding',
            ],
            2,
            'Blasts with cytopenias suggest acute leukemia, which needs urgent same-day assessment for diagnosis and supportive care.',
            ['cond.acute-leukemia', 'lab.blood-smear', 'find.pancytopenia'], ['src.who-heme-myeloid-2022']),
          check(`${ASSESS}.white-cell-counts`, 3, 'White cells', 'interpretation', 2,
            'A healthy adult with no infections has a slightly low neutrophil count that has been the same on every test for years. What is the most reasonable interpretation?',
            [
              'This may be a constitutionally lower count; with stable values and no illness, it often needs only review in context',
              'Acute leukemia until proven otherwise',
              'Severe neutropenia requiring admission',
              'A laboratory error that should be ignored',
            ],
            0,
            'Stable, mildly low counts in a well person, particularly of African or Middle Eastern ancestry, are often constitutional. New, falling or severe counts, or other abnormal lines, need investigation.',
            ['find.neutropenia', 'lab.absolute-neutrophil-count', 'phys.reference-intervals'], [TIETZ]),
        ],
        summary: [
          'For a high white count, find which cell is raised and why.',
          'Blasts with cytopenias, very high counts or several raised lines need urgent review.',
          'Grade neutropenia by the absolute count; fever with severe neutropenia is an emergency.',
        ],
      },

      // 4 ─ platelet counts
      {
        id: `${ASSESS}.platelet-counts`,
        title: 'Low and high platelet counts',
        objectives: [
          'Sort the causes of a low platelet count by mechanism.',
          'Recognize platelet emergencies: thrombotic thrombocytopenic purpura, heparin-induced thrombocytopenia and disseminated intravascular coagulation.',
          'Distinguish a reactive high platelet count from a primary marrow disorder.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Is the low count real?',
            body: [
              'First exclude clumping ([[find.spurious-results|pseudothrombocytopenia]]): look for a flag and at the [[lab.blood-smear|blood film]].',
              'Then ask: is it isolated, or are other lines low too? Is the patient bleeding? Is it new or old?',
            ],
          },
          {
            title: 'Causes of a low count by mechanism',
            body: [
              'Too few made: marrow failure or infiltration, chemotherapy, B12 or folate deficiency, alcohol.',
              'Destroyed: [[cond.immune-thrombocytopenia|immune thrombocytopenia]], drug-induced immune destruction, and [[cond.heparin-induced-thrombocytopenia|heparin-induced thrombocytopenia]].',
              'Used up: [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]] and [[cond.thrombotic-thrombocytopenic-purpura|thrombotic thrombocytopenic purpura]].',
              'Pooled or diluted: an enlarged spleen in [[cond.cirrhosis|liver disease]], and dilution during [[proc.massive-transfusion|massive transfusion]].',
            ],
          },
          {
            title: 'Platelet emergencies',
            body: [
              'Low platelets with fragmented red cells (schistocytes), signs of hemolysis and organ effects such as confusion or kidney injury suggest thrombotic thrombocytopenic purpura. This is an emergency needing same-day specialist care, often [[proc.therapeutic-plasma-exchange|plasma exchange]].',
              'A fall in platelets typically 5–10 days after starting heparin suggests heparin-induced thrombocytopenia, which causes clots rather than bleeding.',
              'Low platelets with prolonged clotting times, low [[lab.fibrinogen|fibrinogen]] and high [[lab.d-dimer|D-dimer]] in a very ill patient suggest disseminated intravascular coagulation.',
              'Bleeding risk rises as the count falls, but how it is judged and when platelets are transfused depend on the cause and the situation; guidelines differ. Platelet transfusion can be harmful in some conditions, such as TTP and HIT, so specialist advice comes first.',
            ],
          },
          {
            title: 'A high platelet count',
            body: [
              '[[find.thrombocytosis|Thrombocytosis]] is most often reactive: iron deficiency, infection or inflammation, recent bleeding or surgery, cancer, or after removal of the spleen.',
              'A persistently high count with no reactive cause, especially with a high red cell count or an enlarged spleen, suggests a [[cond.myeloproliferative-neoplasms|myeloproliferative neoplasm]] such as essential thrombocythemia, which can cause clots and, at very high counts, bleeding.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Open the isolated thrombocytopenia case and the case with red cell fragments. For each, decide the mechanism and say which finding makes one an emergency.',
        },
        checks: [
          check(`${ASSESS}.platelet-counts`, 1, 'Platelets', 'interpretation', 2,
            'A patient has a low platelet count, anemia with red cell fragments on the film, raised LDH and new confusion. What diagnosis must be considered urgently?',
            [
              'Immune thrombocytopenia',
              'Pseudothrombocytopenia from clumping',
              'Iron deficiency anemia',
              'Thrombotic thrombocytopenic purpura',
            ],
            3,
            'Thrombocytopenia plus microangiopathic hemolysis (fragments, raised LDH) with organ involvement suggests thrombotic thrombocytopenic purpura, an emergency needing same-day specialist care.',
            ['cond.thrombotic-thrombocytopenic-purpura', 'find.thrombocytopenia', 'lab.ldh'], ['src.ttp-isth-2020']),
          check(`${ASSESS}.platelet-counts`, 2, 'Platelets', 'recall', 2,
            'What is the main danger of heparin-induced thrombocytopenia?',
            [
              'Spontaneous bleeding into joints',
              'Arterial and venous thrombosis despite the low platelet count',
              'Marrow failure affecting all cell lines',
              'Iron deficiency',
            ],
            1,
            'Antibodies activate platelets, so the condition is prothrombotic: clots, not bleeding, are the main danger. Heparin must be stopped and a non-heparin anticoagulant considered with expert advice.',
            ['cond.heparin-induced-thrombocytopenia', 'heparin'], ['src.hit-ash-2018']),
          check(`${ASSESS}.platelet-counts`, 3, 'Platelets', 'interpretation', 1,
            'A woman with heavy menstrual bleeding has iron deficiency and a raised platelet count. What is the most likely cause of the high platelets?',
            [
              'A reactive rise linked to iron deficiency and blood loss',
              'Essential thrombocythemia',
              'Immune thrombocytopenia',
              'Spurious result from clumping',
            ],
            0,
            'Iron deficiency and bleeding commonly cause a reactive thrombocytosis that settles with treatment. A primary marrow cause is considered if the rise persists without a reactive explanation.',
            ['find.thrombocytosis', 'cond.iron-deficiency-anemia'], [TIETZ, IRON_BSG]),
        ],
        summary: [
          'Exclude clumping, then sort a low count by mechanism: too few made, destroyed, used up, pooled or diluted.',
          'Fragments with low platelets suggest TTP; a fall after heparin suggests HIT; both are emergencies.',
          'High platelets are usually reactive; a persistent unexplained rise suggests a myeloproliferative neoplasm.',
        ],
      },

      // 5 ─ clotting tests
      {
        id: `${ASSESS}.clotting-tests`,
        title: 'Clotting tests and what each pathway tells you',
        objectives: [
          'Name the factors each of PT/INR and aPTT is sensitive to.',
          'Interpret common patterns of prolonged clotting times.',
          'Explain what standard clotting tests do not detect.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'The two screening tests',
            body: [
              '[[lab.pt-inr|PT/INR]] measures the extrinsic (factor VII) and common (X, V, II, fibrinogen) pathways. The INR standardizes PT across laboratories for people on warfarin.',
              '[[lab.aptt|aPTT]] measures the intrinsic (XII, XI, IX, VIII) and common pathways. It is prolonged by unfractionated [[heparin]].',
              'These pathways describe the test tube, not the body ([[phys.coagulation-cascade]]), but they make the patterns readable. Use the [[panel.coagulation|coagulation panel]] with [[lab.fibrinogen|fibrinogen]] and the [[lab.platelet-count|platelet count]].',
            ],
          },
          {
            title: 'Common patterns',
            body: [
              'PT prolonged, aPTT normal: [[warfarin]], early vitamin K deficiency, early liver disease, factor VII deficiency.',
              'aPTT prolonged, PT normal: heparin, [[cond.hemophilia|hemophilia A or B]] (factor VIII or IX), factor XI or XII deficiency, some [[cond.von-willebrand-disease|von Willebrand disease]], or a lupus anticoagulant.',
              'Both prolonged: severe liver disease, severe vitamin K deficiency, [[cond.disseminated-intravascular-coagulation|DIC]] (with low fibrinogen and platelets), massive bleeding and dilution, or high levels of some anticoagulants.',
              'A mixing study helps: if mixing with normal plasma corrects the time, a factor is missing; if not, an inhibitor is present.',
            ],
          },
          {
            title: 'Traps',
            body: [
              'A lupus anticoagulant prolongs the aPTT in the tube but is linked with clotting, not bleeding ([[cond.thrombophilia|thrombophilia]]). Factor XII deficiency prolongs the aPTT without bleeding.',
              'Direct oral anticoagulants such as [[apixaban]] change PT and aPTT unpredictably; a normal result does not exclude drug effect. Specific tests such as [[lab.anti-xa|anti-Xa]] levels exist in some laboratories.',
              'In liver disease the INR does not reliably predict bleeding risk, because the liver also makes less of the natural anticoagulants.',
            ],
          },
          {
            title: 'What normal tests miss',
            body: [
              'Normal PT and aPTT do not exclude a bleeding disorder. They miss platelet function problems, many cases of von Willebrand disease, factor XIII deficiency and vessel-wall disorders.',
              'They also miss the effect of antiplatelet drugs such as [[aspirin]].',
              'In major bleeding, [[lab.viscoelastic-testing|viscoelastic tests]] show how a whole-blood clot forms and breaks down in real time and are used in some centers to guide products.',
            ],
          },
        ],
        activity: {
          id: 'tool.coagulation-cascade-lab',
          prompt:
            'Use quiz mode. For each result pattern, name the likely cause, then switch it on in the diagram and check which pathway dims.',
        },
        checks: [
          check(`${ASSESS}.clotting-tests`, 1, 'Clotting tests', 'interpretation', 2,
            'A boy has a prolonged aPTT, a normal PT and a normal platelet count, with a history of bleeding into a knee. Which condition fits best?',
            ['Vitamin K deficiency', 'Warfarin effect', 'Immune thrombocytopenia', 'Hemophilia A or B'],
            3,
            'Factor VIII or IX deficiency prolongs the aPTT only and causes deep joint bleeding. Warfarin and vitamin K deficiency prolong the PT first.',
            ['cond.hemophilia', 'lab.aptt', 'lab.factor-assays'], ['src.hemophilia-wfh-2020']),
          check(`${ASSESS}.clotting-tests`, 2, 'Clotting tests', 'interpretation', 2,
            'A patient with a history of heavy menstrual bleeding and nosebleeds has normal PT, aPTT and platelet count. What is the right conclusion?',
            [
              'A bleeding disorder is excluded',
              'Normal screening tests do not exclude von Willebrand disease or a platelet function disorder; further testing may be needed',
              'The bleeding must be due to anticoagulants',
              'She must have hemophilia',
            ],
            1,
            'PT and aPTT miss many mild bleeding disorders. A convincing bleeding history justifies specific tests such as von Willebrand factor studies.',
            ['cond.von-willebrand-disease', 'find.abnormal-bleeding', 'panel.coagulation'], [VWD]),
          check(`${ASSESS}.clotting-tests`, 3, 'Clotting tests', 'interpretation', 3,
            'A prolonged aPTT does not correct when the patient\'s plasma is mixed with normal plasma. What does this suggest?',
            [
              'An inhibitor, such as a lupus anticoagulant, heparin or a factor antibody',
              'A simple factor deficiency',
              'Low platelet count',
              'Vitamin K deficiency',
            ],
            0,
            'Normal plasma supplies missing factors, so a deficiency corrects. Failure to correct means something in the patient\'s plasma is blocking clotting.',
            ['lab.aptt', 'cond.thrombophilia', 'lab.factor-assays'], [TIETZ]),
        ],
        summary: [
          'PT/INR: factor VII plus common pathway; aPTT: VIII, IX, XI, XII plus common pathway.',
          'Read the pattern: PT alone, aPTT alone, or both, with fibrinogen and platelets.',
          'Normal tests do not exclude von Willebrand disease, platelet problems or drug effects.',
        ],
      },

      // 6 ─ bleeding assessment
      {
        id: `${ASSESS}.bleeding-assessment`,
        title: 'Assessing a patient who bleeds or bruises easily',
        objectives: [
          'Take a focused bleeding history, including drugs and family history.',
          'Use the pattern of bleeding to suggest a platelet or a clotting factor problem.',
          'Choose sensible first-line tests and recognize when bleeding is an emergency.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Is it abnormal?',
            body: [
              'Many people think they bruise easily. [[find.abnormal-bleeding|Abnormal bleeding]] is bleeding out of proportion to the injury, at unusual sites, prolonged, or needing treatment.',
              'Ask about nosebleeds, gum bleeding, heavy menstrual bleeding, bleeding after tooth extraction, surgery or childbirth, and joint or muscle bleeds.',
              'Structured bleeding assessment tools exist and are used in specialist practice, particularly for [[cond.von-willebrand-disease|von Willebrand disease]].',
            ],
          },
          {
            title: 'Pattern, drugs and family',
            body: [
              'Skin and mucosal bleeding, [[find.petechiae-and-purpura|petechiae]] and bleeding straight after injury suggest platelets or von Willebrand factor.',
              'Deep bleeding into joints and muscles, or bleeding that starts hours after surgery, suggests a clotting factor deficiency such as [[cond.hemophilia|hemophilia]].',
              'Drugs: anticoagulants such as [[warfarin]] and [[apixaban]], antiplatelets such as [[aspirin]], anti-inflammatory painkillers, some antidepressants and some supplements.',
              'Other illness: [[cond.cirrhosis|liver disease]], [[cond.chronic-kidney-disease|kidney disease]], and blood cancers. A family history suggests an inherited disorder.',
            ],
          },
          {
            title: 'First tests',
            body: [
              'A [[panel.cbc|complete blood count]] with a [[lab.blood-smear|film]], [[lab.pt-inr|PT/INR]], [[lab.aptt|aPTT]] and [[lab.fibrinogen|fibrinogen]] is the usual starting point ([[panel.coagulation]]).',
              'With a convincing history and normal screening tests, specific tests such as von Willebrand factor studies or [[lab.factor-assays|factor assays]] follow, usually with a hematologist.',
              'In children and vulnerable adults, unexplained bruising also raises safeguarding concerns; follow local procedures alongside the medical workup.',
            ],
          },
          {
            title: 'When bleeding is an emergency',
            body: [
              'Bleeding with signs of shock, bleeding into the head, airway or a closed space, or bleeding on an anticoagulant is an emergency ([[cond.anticoagulant-associated-bleeding|anticoagulant-associated bleeding]], [[cond.hemorrhagic-shock|hemorrhagic shock]]).',
              'Widespread purpura with fever or illness may mean sepsis with [[cond.disseminated-intravascular-coagulation|DIC]]; new petechiae with a very low platelet count needs same-day assessment.',
            ],
          },
        ],
        activity: {
          id: 'tool.coagulation-cascade-lab',
          prompt:
            'Apply an antiplatelet drug, then remove von Willebrand factor. Notice that PT and aPTT barely change, and read the panel note on what those tests do not detect.',
        },
        checks: [
          check(`${ASSESS}.bleeding-assessment`, 1, 'Bleeding assessment', 'interpretation', 1,
            'Which history most suggests a clotting factor deficiency rather than a platelet problem?',
            [
              'Frequent nosebleeds since childhood',
              'Gum bleeding when brushing teeth',
              'Recurrent bleeding into the knee and ankle joints',
              'Pinpoint red spots on the legs',
            ],
            2,
            'Deep bleeding into joints and muscles is typical of factor deficiencies such as hemophilia. Nosebleeds, gum bleeding and petechiae are typical of platelet or von Willebrand factor problems.',
            ['cond.hemophilia', 'find.abnormal-bleeding', 'find.petechiae-and-purpura'], ['src.hemophilia-wfh-2020']),
          check(`${ASSESS}.bleeding-assessment`, 2, 'Bleeding assessment', 'recall', 1,
            'Which set of tests is the usual first-line workup for a patient with abnormal bleeding?',
            [
              'Complete blood count with film, PT/INR, aPTT and fibrinogen',
              'D-dimer alone',
              'Ferritin and vitamin B12',
              'Bone marrow biopsy',
            ],
            0,
            'The count and film show platelets and other lines; PT, aPTT and fibrinogen screen the clotting factors. Specific tests follow if these are normal but the history is convincing.',
            ['panel.coagulation', 'panel.cbc', 'find.abnormal-bleeding'], [TIETZ, VWD]),
          check(`${ASSESS}.bleeding-assessment`, 3, 'Bleeding assessment', 'safety', 2,
            'A patient taking an oral anticoagulant falls and hits their head, and now has a headache. What is the right priority?',
            [
              'Advise rest at home and review in a week',
              'Wait for the INR before deciding anything',
              'Stop the anticoagulant and recheck in a month',
              'Treat as an emergency: urgent assessment and imaging per local pathway, with anticoagulant reversal considered by the treating team',
            ],
            3,
            'Head injury on an anticoagulant carries a risk of intracranial bleeding, so it is managed as an emergency. Reversal decisions are made by the treating team according to the drug and local protocol.',
            ['cond.anticoagulant-associated-bleeding', 'proc.anticoagulant-reversal'], ['src.anticoagulant-bleeding-acc-2020']),
        ],
        summary: [
          'Abnormal bleeding is out of proportion, at unusual sites, prolonged or needing treatment.',
          'Mucosal bleeding suggests platelets or von Willebrand factor; deep bleeding suggests a factor deficiency. Always review drugs.',
          'Start with count, film, PT/INR, aPTT and fibrinogen; bleeding with shock, in the head or on an anticoagulant is an emergency.',
        ],
      },
    ],
  },
];

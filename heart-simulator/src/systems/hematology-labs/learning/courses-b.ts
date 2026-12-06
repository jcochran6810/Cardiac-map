import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Hematology and labs courses B: "Common blood conditions" (core), "Hematological emergencies" (advanced) and
 * "Transfusion, anticoagulation and blood across the body" (advanced). The lessons teach from the canonical condition,
 * procedure, drug and lab pages and link to them for detail and numbers.
 * Draft: awaiting qualified clinical review. Education only; no doses, no patient-specific advice.
 */

const OPENSTAX = 'src.openstax-ap2e';
const TIETZ = 'src.tietz';
const AABB_MANUAL = 'src.aabb-technical-manual';
const WHO_ANAEMIA = 'src.who-anaemia-2024';
const IDA_BSG = 'src.iron-deficiency-bsg-2021';
const SICKLE = 'src.sickle-cell-nhlbi-2014';
const VTE_ASH = 'src.vte-treatment-ash-2020';
const VTE_CHEST = 'src.vte-chest-2021';
const WELLS = 'src.dvt-wells-2003';
const WHO_MYELOID = 'src.who-heme-myeloid-2022';
const WHO_LYMPHOID = 'src.who-heme-lymphoid-2022';
const TRAUMA_EU = 'src.trauma-bleeding-eu-2023';
const PROPPR = 'src.proppr-2015';
const CRASH2 = 'src.crash2-2010';
const OAC_BLEED = 'src.anticoagulant-bleeding-acc-2020';
const DIC_ISTH = 'src.dic-isth-2001';
const TTP_ISTH = 'src.ttp-isth-2020';
const ITP_ASH = 'src.itp-ash-2019';
const HIT_ASH = 'src.hit-ash-2018';
const TLS = 'src.tumor-lysis-2004';
const RBC_AABB = 'src.rbc-transfusion-aabb-2023';
const PLT_AABB = 'src.platelet-transfusion-aabb-2025';
const SAMPLING = 'src.venous-sampling-eflm-2018';
const KDIGO_CKD = 'src.kdigo-ckd-2024';
const FEBRILE_NEUTROPENIA = 'src.febrile-neutropenia-idsa-2010';
const SSC = 'src.ssc-2021';

const CONDITIONS = 'hematology-labs.course.common-conditions';
const EMERGENCIES = 'hematology-labs.course.emergencies';
const TREATMENT = 'hematology-labs.course.treatment-and-integration';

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
  // ─── Course 4: Common blood conditions ────────────────────────────────────
  {
    id: CONDITIONS,
    system: 'hematology-labs',
    title: 'Common blood conditions',
    summary:
      'The blood conditions most learners meet first: the common anemias, inherited hemoglobin disorders, hemolysis, venous thrombosis and an outline of blood cancers. Each lesson links the mechanism to the blood count, the key tests and the first steps of care.',
    audience:
      'Nursing and medical students, paramedics and other clinicians who can already read a complete blood count. Assumes the foundations and assessment courses of this module.',
    level: 'core',
    prerequisites: ['hematology-labs.course.foundations', 'hematology-labs.course.assessment'],
    sources: [OPENSTAX, TIETZ, WHO_ANAEMIA, IDA_BSG, SICKLE, VTE_ASH, WHO_MYELOID, WHO_LYMPHOID],
    review: 'draft',
    lessons: [
      // 1 ─ iron deficiency and anemia of chronic disease
      {
        id: `${CONDITIONS}.iron-deficiency-and-chronic-disease`,
        title: 'Iron deficiency and anemia of chronic disease',
        objectives: [
          'Explain how a lack of iron, or iron locked away by inflammation, produces anemia.',
          'Use ferritin, transferrin saturation and total iron-binding capacity to separate the two patterns.',
          'Explain why every case of iron deficiency needs a cause, and which causes must not be missed.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Two anemias that look alike',
            body: [
              'A 62-year-old man feels tired and breathless on stairs. His [[lab.hemoglobin|hemoglobin]] is low and his red cells are small ([[find.microcytosis|microcytosis]]). The two most common explanations are [[cond.iron-deficiency-anemia|iron deficiency]] and [[cond.anemia-of-chronic-disease|anemia of chronic disease]] (also called anemia of inflammation).',
              'Both starve the developing red cell of iron ([[phys.erythropoiesis|erythropoiesis]]). In iron deficiency the body has too little iron; in anemia of chronic disease there is iron in the stores, but inflammation stops it from reaching the marrow.',
              'The difference matters: the first needs iron and a search for blood loss, the second needs the underlying illness treated.',
            ],
          },
          {
            title: 'Where the iron goes',
            body: [
              'Iron is absorbed in the duodenum, carried in plasma by transferrin and stored mainly as ferritin ([[phys.iron-metabolism|iron metabolism]]). The body has no active way to excrete iron, so balance is set by absorption and loss.',
              'Iron deficiency develops in stages: stores empty first (low ferritin), then transport iron falls (low transferrin saturation), and only then do red cells become small and pale and the hemoglobin falls.',
              'In inflammation the liver makes more hepcidin, a hormone that blocks iron release from gut cells and macrophages. Iron is trapped in stores, so ferritin is normal or high while the marrow is short of iron.',
            ],
          },
          {
            title: 'Reading the iron studies',
            body: [
              'A low [[lab.ferritin|ferritin]] is the most useful single sign of absent iron stores. Ferritin is also an acute-phase protein, so inflammation, infection, liver disease or cancer can raise it and hide a true deficiency.',
              'In iron deficiency the [[lab.tibc|total iron-binding capacity]] is typically high and the [[lab.transferrin-saturation|transferrin saturation]] low. In anemia of chronic disease the saturation is also low but the binding capacity is normal or low.',
              'The [[lab.rdw|red cell distribution width]] tends to rise early in iron deficiency as new small cells mix with older normal ones. See [[panel.iron-studies]] for the full pattern; intervals are laboratory-specific.',
              'The two can coexist, for example in [[cond.chronic-kidney-disease|chronic kidney disease]] or inflammatory bowel disease. Interpretation then needs the whole picture and often specialist input.',
            ],
          },
          {
            title: 'Always ask why',
            body: [
              'Iron deficiency is a finding, not a final diagnosis. In adult men and in women after menopause, unexplained iron deficiency is investigated for blood loss from the gut, including cancer; gastroenterology guidance such as the British Society of Gastroenterology guideline sets out that work-up.',
              'Other causes: heavy menstrual bleeding, pregnancy, poor intake, malabsorption (for example [[cond.celiac-disease|celiac disease]] or gastric surgery), regular blood donation and chronic [[cond.upper-gi-bleeding|upper]] or [[cond.lower-gi-bleeding|lower gastrointestinal bleeding]].',
              'Treatment replaces iron by mouth or vein ([[drug.iron-therapy]]); the choice depends on tolerance, absorption, how quickly stores are needed and local practice. A rise in [[lab.reticulocyte-count|reticulocytes]] and hemoglobin over the following weeks shows it is working.',
              'Misconception: "a normal ferritin rules out iron deficiency." Not when inflammation is present. Read ferritin with the [[lab.crp|C-reactive protein]] and the clinical setting.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Open a microcytic anemia case. Read the indices first (MCV, RDW, red cell count), then the film. Decide which iron studies you would request next and what result would separate iron deficiency from anemia of chronic disease or thalassemia trait.',
        },
        checks: [
          check(`${CONDITIONS}.iron-deficiency-and-chronic-disease`, 1, 'Anemia', 'interpretation', 2,
            'A patient with active rheumatoid arthritis has a mild microcytic anemia, a low transferrin saturation, a low-normal total iron-binding capacity and a high ferritin. Which pattern fits best?',
            [
              'Iron deficiency anemia from gastrointestinal blood loss',
              'Anemia of chronic disease, with iron held in stores by inflammation',
              'Vitamin B12 deficiency',
              'Iron overload from repeated transfusion',
            ],
            1,
            'Inflammation raises hepcidin, which traps iron in stores: ferritin is normal or high while the marrow is short of iron. Pure iron deficiency would usually show a low ferritin and a high iron-binding capacity, although the two can coexist.',
            ['cond.anemia-of-chronic-disease', 'panel.iron-studies', 'lab.ferritin'], [TIETZ, OPENSTAX]),
          check(`${CONDITIONS}.iron-deficiency-and-chronic-disease`, 2, 'Anemia', 'decision', 2,
            'A 68-year-old man has iron deficiency anemia confirmed by a low ferritin. He has no symptoms other than tiredness. What is the most important next step besides starting iron?',
            [
              'Repeat the blood count in a year',
              'Advise a diet rich in red meat and recheck only if symptoms worsen',
              'Arrange investigation of the gastrointestinal tract for a source of blood loss',
              'Start an erythropoiesis-stimulating agent',
            ],
            2,
            'In men and postmenopausal women, unexplained iron deficiency is investigated for gastrointestinal blood loss, including cancer. Diet alone rarely explains it in this group, and treating the number without finding the cause can miss a serious diagnosis.',
            ['cond.iron-deficiency-anemia', 'cond.lower-gi-bleeding', 'drug.iron-therapy'], [IDA_BSG]),
          check(`${CONDITIONS}.iron-deficiency-and-chronic-disease`, 3, 'Anemia', 'recall', 1,
            'Which change is usually the earliest laboratory sign as iron deficiency develops?',
            [
              'A fall in ferritin as iron stores empty',
              'A fall in the mean cell volume',
              'A fall in hemoglobin below the reference interval',
              'A fall in the platelet count',
            ],
            0,
            'Stores empty before transport iron falls and long before the red cells shrink or hemoglobin falls, so ferritin drops first. The platelet count is often normal or even raised in iron deficiency, not low.',
            ['phys.iron-metabolism', 'lab.ferritin', 'lab.mcv'], [TIETZ]),
        ],
        summary: [
          'Iron deficiency means too little iron; anemia of chronic disease means iron trapped by inflammation through hepcidin.',
          'A low ferritin confirms absent stores; a normal ferritin does not exclude deficiency when inflammation is present.',
          'Every iron deficiency needs a cause, and in older adults that means looking for gastrointestinal blood loss.',
        ],
      },

      // 2 ─ B12 and folate
      {
        id: `${CONDITIONS}.b12-and-folate`,
        title: 'Vitamin B12 and folate deficiency',
        objectives: [
          'Explain why lack of vitamin B12 or folate produces large, fragile red cells.',
          'List common causes of each deficiency, including medicines and gut disease.',
          'Explain why vitamin B12 deficiency can damage the nervous system even without anemia, and why that changes treatment.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Big cells that are not working',
            body: [
              'A 70-year-old woman has numb feet, unsteady walking and a raised [[lab.mcv|mean cell volume]] ([[find.macrocytosis|macrocytosis]]). Her film shows oval macrocytes and neutrophils with too many nuclear lobes (hypersegmented neutrophils).',
              'This is the picture of [[cond.megaloblastic-anemia|megaloblastic anemia]]: the marrow cannot make DNA fast enough, so cell division lags behind cell growth and cells come out large and immature.',
            ],
          },
          {
            title: 'Why two vitamins cause one pattern',
            body: [
              'Folate and vitamin B12 are both needed to make the building blocks of DNA ([[phys.b12-and-folate-metabolism|B12 and folate metabolism]]). Without them, dividing cells in the marrow, gut lining and skin are affected first.',
              'Many of the faulty red cell precursors die inside the marrow (ineffective erythropoiesis). This can raise [[lab.ldh|lactate dehydrogenase]] and unconjugated [[lab.bilirubin|bilirubin]], so the picture can look like [[cond.autoimmune-hemolytic-anemia|hemolysis]].',
              'Severe deficiency can lower all three cell lines ([[find.pancytopenia|pancytopenia]]), which is why a smear and vitamin levels are checked before assuming a marrow disease.',
            ],
          },
          {
            title: 'Causes',
            body: [
              'Vitamin B12 needs intrinsic factor from the stomach to be absorbed in the last part of the small bowel. Autoimmune loss of intrinsic factor (pernicious anemia), gastric or ileal surgery and ileal disease cause deficiency.',
              'Other B12 causes: a strict vegan diet without supplements, and long-term use of some medicines (metformin and acid-suppressing drugs are commonly cited). Stores last years, so deficiency develops slowly.',
              'Folate stores last only months. Poor diet, heavy alcohol use, pregnancy, increased cell turnover (for example chronic hemolysis) and folate-antagonist drugs such as methotrexate can cause deficiency.',
              'Macrocytosis has other causes that are not megaloblastic: alcohol, liver disease, hypothyroidism ([[cond.hypothyroidism]]), a high reticulocyte count and some medicines. The [[lab.reticulocyte-count|reticulocyte count]] and film help sort them.',
            ],
          },
          {
            title: 'The nervous system and the order of treatment',
            body: [
              'B12 is also needed for myelin. Deficiency can cause numbness, poor position sense, unsteadiness, memory problems and mood change, sometimes before any anemia appears.',
              'Giving folate alone to someone who is B12 deficient can improve the blood count while the nerve damage continues. So [[lab.vitamin-b12|vitamin B12]] and [[lab.folate|folate]] are measured, and B12 is replaced first or together when both may be low.',
              'Laboratory B12 levels have a grey zone; additional tests are used when the result is borderline and suspicion is high. Interpretation varies between laboratories.',
              'Response to replacement shows as a rise in reticulocytes within about a week and recovery of the blood count over weeks; nerve damage recovers more slowly and may not fully recover.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Open a macrocytic anemia case. Look for oval macrocytes and hypersegmented neutrophils, then decide whether the reticulocyte count points to marrow underproduction or to blood loss or hemolysis.',
        },
        checks: [
          check(`${CONDITIONS}.b12-and-folate`, 1, 'Anemia', 'safety', 2,
            'A patient with macrocytic anemia and tingling feet has a low folate. Vitamin B12 has not been measured. Why is starting folate alone a concern?',
            [
              'Folate makes the anemia worse',
              'Folate can mask iron deficiency on the blood count',
              'Folate raises the platelet count dangerously',
              'Folate can correct the blood count while untreated B12 deficiency continues to damage the nerves',
            ],
            3,
            'Both vitamins support DNA synthesis, so folate can improve the blood count, but only B12 protects myelin. B12 is checked and replaced first or alongside when both may be low.',
            ['cond.megaloblastic-anemia', 'lab.vitamin-b12', 'lab.folate'], [TIETZ, OPENSTAX]),
          check(`${CONDITIONS}.b12-and-folate`, 2, 'Anemia', 'recall', 1,
            'Which film finding points most strongly to megaloblastic anemia?',
            [
              'Target cells',
              'Hypersegmented neutrophils with oval macrocytes',
              'Sickle-shaped red cells',
              'Platelet clumps',
            ],
            1,
            'Delayed nuclear maturation produces neutrophils with too many lobes and large oval red cells. Target cells suggest liver disease or a hemoglobin disorder; platelet clumps are a sample artefact.',
            ['cond.megaloblastic-anemia', 'lab.blood-smear', 'find.macrocytosis'], [TIETZ]),
          check(`${CONDITIONS}.b12-and-folate`, 3, 'Anemia', 'interpretation', 2,
            'A patient has a raised MCV, a normal B12 and folate, and a high reticulocyte count. Which explanation should you consider first?',
            [
              'Many large young red cells released in response to bleeding or hemolysis',
              'Pernicious anemia',
              'Aplastic anemia',
              'Iron deficiency',
            ],
            0,
            'Reticulocytes are larger than mature red cells, so a brisk marrow response can raise the MCV. Aplastic anemia gives a low reticulocyte count, and iron deficiency lowers the MCV.',
            ['find.macrocytosis', 'lab.reticulocyte-count', 'panel.hemolysis'], [TIETZ]),
        ],
        summary: [
          'Vitamin B12 or folate lack slows DNA synthesis, producing large immature cells and sometimes pancytopenia.',
          'B12 deficiency can damage nerves even without anemia; check B12 before or with folate.',
          'Not every macrocytosis is megaloblastic: think of alcohol, liver disease, hypothyroidism and reticulocytosis.',
        ],
      },

      // 3 ─ sickle cell and thalassemia
      {
        id: `${CONDITIONS}.sickle-cell-and-thalassemia`,
        title: 'Sickle cell disease and thalassemia',
        objectives: [
          'Explain how an abnormal hemoglobin (sickle cell disease) differs from too little of a normal globin chain (thalassemia).',
          'Describe the main long-term complications of sickle cell disease and why fever is an emergency.',
          'Distinguish thalassemia trait from iron deficiency on the blood count and iron studies.',
        ],
        minutes: 13,
        sections: [
          {
            title: 'Inherited hemoglobin disorders',
            body: [
              '[[anat.hemoglobin-molecule|Hemoglobin]] in adults is mostly two alpha and two beta globin chains. Two broad kinds of inherited disorder affect it: a structurally abnormal chain, as in [[cond.sickle-cell-disease|sickle cell disease]], or reduced production of normal chains, as in [[cond.thalassemia|thalassemia]].',
              'Carriers (trait) usually have few or no symptoms. Disease occurs when both inherited genes are affected, so family history and screening programs matter.',
            ],
          },
          {
            title: 'Sickle cell disease',
            body: [
              'A single change in the beta-globin gene makes hemoglobin S. When deoxygenated it polymerizes, the red cell becomes rigid and sickle-shaped, and cells block small vessels (vaso-occlusion) and break down early (hemolysis).',
              'Results: episodes of severe pain, chronic hemolytic anemia, and damage to many organs over time, including stroke ([[cond.ischemic-stroke]]), [[cond.acute-chest-syndrome|acute chest syndrome]], kidney disease, [[cond.avascular-necrosis|avascular necrosis]] of bone and retinopathy.',
              'The spleen is damaged early in life, leaving functional [[cond.asplenia|asplenia]]. Infection with encapsulated bacteria can be overwhelming, so fever in a person with sickle cell disease needs urgent assessment.',
              'Long-term care includes vaccination, preventing infection, [[drug.hydroxyurea|hydroxyurea]] for many patients (it raises fetal hemoglobin, which does not sickle), screening for stroke risk in children and transfusion in selected situations ([[proc.red-cell-exchange|red cell exchange]]).',
            ],
          },
          {
            title: 'Thalassemia',
            body: [
              'In beta-thalassemia too few beta chains are made; in alpha-thalassemia too few alpha chains. The unpaired chains damage red cell precursors, so erythropoiesis is ineffective and cells are small ([[find.microcytosis|microcytosis]]).',
              'Trait (minor): mild or no anemia, very small cells, a normal or high [[lab.rbc-count|red cell count]] and a normal [[lab.ferritin|ferritin]]. Major forms: severe anemia from early life, often needing regular transfusion.',
              'Repeated transfusion and increased gut absorption lead to iron overload, which can damage the heart, liver and endocrine glands; chelation therapy removes iron.',
              'Hemoglobin analysis (electrophoresis or chromatography) identifies most beta-thalassemia traits; alpha-thalassemia trait often needs genetic testing.',
            ],
          },
          {
            title: 'A trap in the microcytic patient',
            body: [
              'Thalassemia trait and [[cond.iron-deficiency-anemia|iron deficiency]] both give small red cells. Giving iron empirically to someone with thalassemia trait does not help and, over time, can add to iron load.',
              'Clues to trait: an MCV that is very low for the degree of anemia, a normal or high red cell count, a normal [[lab.rdw|red cell distribution width]] and normal iron studies. Iron deficiency and trait can coexist.',
              'Misconception: "sickle cell trait is a mild form of the disease." Trait is generally benign, though rare complications occur under extreme conditions such as severe dehydration or exertion.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Compare a sickle cell disease case with a microcytic case. On the film, find sickle cells and target cells; in the indices, compare the red cell count and RDW and say which next tests separate thalassemia trait from iron deficiency.',
        },
        checks: [
          check(`${CONDITIONS}.sickle-cell-and-thalassemia`, 1, 'Hemoglobin disorders', 'decision', 2,
            'An adult with sickle cell disease rings to say she has a temperature of 38.6 °C but feels otherwise well. What is the safest advice?',
            [
              'Take an antipyretic and call back if the fever lasts more than three days',
              'Rest at home because pain is absent',
              'Come for urgent assessment, because loss of spleen function makes serious bacterial infection possible',
              'Drink extra fluids and book a routine clinic appointment',
            ],
            2,
            'Functional asplenia leaves people with sickle cell disease at risk of rapidly progressive infection with encapsulated bacteria, so fever is treated as urgent. Feeling well early does not exclude it.',
            ['cond.sickle-cell-disease', 'cond.asplenia', 'cond.sepsis'], [SICKLE]),
          check(`${CONDITIONS}.sickle-cell-and-thalassemia`, 2, 'Hemoglobin disorders', 'interpretation', 3,
            'A well 25-year-old has hemoglobin slightly below the interval, MCV markedly low, red cell count above the interval, normal RDW and normal ferritin. What is the most likely explanation?',
            [
              'Severe iron deficiency',
              'Anemia of chronic disease',
              'Vitamin B12 deficiency',
              'Thalassemia trait',
            ],
            3,
            'Very small cells with a preserved or high red cell count, a normal RDW and a normal ferritin suggest thalassemia trait. Iron deficiency this marked would usually show a low ferritin and a raised RDW. Hemoglobin analysis confirms it.',
            ['cond.thalassemia', 'find.microcytosis', 'lab.rbc-count'], [TIETZ]),
          check(`${CONDITIONS}.sickle-cell-and-thalassemia`, 3, 'Hemoglobin disorders', 'recall', 1,
            'How does hydroxyurea reduce sickling in sickle cell disease?',
            [
              'It increases fetal hemoglobin, which does not polymerize with hemoglobin S',
              'It removes hemoglobin S from red cells',
              'It replaces the abnormal beta-globin gene',
              'It thins the blood like an anticoagulant',
            ],
            0,
            'Hydroxyurea raises fetal hemoglobin, which interferes with polymerization of hemoglobin S and reduces sickling. It is not an anticoagulant, and gene-based therapies are a separate approach.',
            ['drug.hydroxyurea', 'cond.sickle-cell-disease', 'anat.hemoglobin-molecule'], [SICKLE]),
        ],
        summary: [
          'Sickle cell disease is an abnormal hemoglobin; thalassemia is too little of a normal globin chain.',
          'In sickle cell disease, fever is urgent because of functional asplenia; hydroxyurea works by raising fetal hemoglobin.',
          'Thalassemia trait mimics iron deficiency; check iron studies before giving iron to a microcytic patient.',
        ],
      },

      // 4 ─ hemolytic anemias
      {
        id: `${CONDITIONS}.hemolytic-anemias`,
        title: 'Hemolytic anemias',
        objectives: [
          'Recognize the laboratory signature of hemolysis.',
          'Separate immune, enzyme, membrane and mechanical causes using the direct antiglobulin test and the blood film.',
          'Identify hemolysis patterns that are emergencies.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Red cells dying early',
            body: [
              'Red cells normally live about 120 days ([[phys.red-cell-lifecycle|red cell lifespan]]). In hemolysis they are destroyed early, either inside vessels (intravascular) or by macrophages in the spleen and liver (extravascular).',
              'The marrow responds by producing more young cells, so the [[lab.reticulocyte-count|reticulocyte count]] rises unless the marrow is also failing.',
            ],
          },
          {
            title: 'The laboratory signature',
            body: [
              'Hemolysis panel ([[panel.hemolysis]]): raised [[lab.ldh|lactate dehydrogenase]] and unconjugated [[lab.bilirubin|bilirubin]] (released from broken cells), low [[lab.haptoglobin|haptoglobin]] (used up binding free hemoglobin) and raised reticulocytes.',
              'Intravascular hemolysis can make the urine dark from hemoglobin; the urine dipstick reads positive for blood with few or no red cells on microscopy ([[lab.urinalysis]]).',
              'Caution: a hemolysed sample is different. Cells broken during or after collection raise potassium and LDH in the tube, not in the patient ([[find.spurious-results|spurious results]]).',
            ],
          },
          {
            title: 'Finding the cause',
            body: [
              'Immune: in [[cond.autoimmune-hemolytic-anemia|autoimmune hemolytic anemia]] antibodies coat red cells. The [[lab.direct-antiglobulin-test|direct antiglobulin test]] (DAT, Coombs test) detects them; the film often shows spherocytes. Transfusion reactions and some drugs are other immune causes.',
              'Enzyme: in [[cond.g6pd-deficiency|G6PD deficiency]] red cells cannot withstand oxidant stress. Infection, fava beans and certain drugs can trigger hemolysis; the film may show bite cells. A G6PD level can read falsely normal during an acute episode because the surviving young cells have more enzyme.',
              'Membrane and hemoglobin: hereditary spherocytosis, [[cond.sickle-cell-disease|sickle cell disease]] and [[cond.thalassemia|thalassemia]].',
              'Mechanical (microangiopathic): red cells shredded by small-vessel clots or devices leave fragments (schistocytes) on the [[lab.blood-smear|film]]. Think of [[cond.thrombotic-thrombocytopenic-purpura|thrombotic thrombocytopenic purpura]], hemolytic uremic syndrome, [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]] and malfunctioning heart valves.',
            ],
          },
          {
            title: 'When hemolysis is an emergency',
            body: [
              'Schistocytes plus a low [[lab.platelet-count|platelet count]] is a pattern that needs same-day senior and hematology review, because thrombotic thrombocytopenic purpura is treatable but can be fatal if missed.',
              'Fever, back pain, low blood pressure or dark urine during a transfusion suggest an acute hemolytic [[cond.transfusion-reactions|transfusion reaction]]: stop the transfusion.',
              'Rapid hemolysis can drop the hemoglobin quickly and the released contents can injure the kidney ([[cond.acute-kidney-injury]]). Brisk hemolysis in autoimmune disease also needs urgent specialist care.',
              'Transfusion in autoimmune hemolysis is possible but crossmatching is harder because the antibodies react with most donor cells; the blood bank needs to know early.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Open a hemolysis case. List the findings that prove red cell destruction, then decide which next test (direct antiglobulin test, film review for fragments, G6PD) separates the causes in this patient.',
        },
        checks: [
          check(`${CONDITIONS}.hemolytic-anemias`, 1, 'Hemolysis', 'interpretation', 2,
            'Which set of results best fits active hemolysis?',
            [
              'Low LDH, high haptoglobin, low reticulocytes',
              'Low ferritin, high total iron-binding capacity, low MCV',
              'High LDH, low haptoglobin, high unconjugated bilirubin, high reticulocytes',
              'High MCV, hypersegmented neutrophils, low B12',
            ],
            2,
            'Broken red cells release LDH and hemoglobin (metabolized to unconjugated bilirubin); haptoglobin is consumed and the marrow responds with reticulocytes. The other options describe iron deficiency and B12 deficiency.',
            ['panel.hemolysis', 'lab.haptoglobin', 'lab.ldh'], [TIETZ]),
          check(`${CONDITIONS}.hemolytic-anemias`, 2, 'Hemolysis', 'recall', 2,
            'A patient with hemolysis has spherocytes on the film. Which test best distinguishes an autoimmune cause from hereditary spherocytosis?',
            [
              'Serum ferritin',
              'Direct antiglobulin test',
              'D-dimer',
              'Hemoglobin A1c',
            ],
            1,
            'The direct antiglobulin test detects antibody or complement on red cells, which is typical of autoimmune hemolysis and absent in hereditary spherocytosis. Spherocytes appear in both, so the film alone cannot separate them.',
            ['lab.direct-antiglobulin-test', 'cond.autoimmune-hemolytic-anemia'], [AABB_MANUAL, TIETZ]),
          check(`${CONDITIONS}.hemolytic-anemias`, 3, 'Hemolysis', 'safety', 3,
            'A patient has anemia, a platelet count far below the interval, schistocytes on the film and new confusion. What is the priority?',
            [
              'Urgent senior and hematology review for possible thrombotic thrombocytopenic purpura',
              'Transfuse platelets straight away and review in the morning',
              'Start oral iron and recheck in four weeks',
              'Repeat the blood count in a week to confirm',
            ],
            0,
            'Microangiopathic hemolysis with severe thrombocytopenia and neurological signs suggests thrombotic thrombocytopenic purpura, an emergency treated with plasma exchange. Platelet transfusion is generally avoided unless bleeding is life threatening and is a specialist decision.',
            ['cond.thrombotic-thrombocytopenic-purpura', 'proc.therapeutic-plasma-exchange', 'lab.blood-smear'], [TTP_ISTH]),
        ],
        summary: [
          'Hemolysis shows as high LDH, high unconjugated bilirubin, low haptoglobin and high reticulocytes.',
          'The direct antiglobulin test identifies immune hemolysis; the film shows spherocytes, bite cells or fragments.',
          'Fragments with low platelets are an emergency until thrombotic thrombocytopenic purpura is excluded.',
        ],
      },

      // 5 ─ DVT and thrombophilia
      {
        id: `${CONDITIONS}.dvt-and-thrombophilia`,
        title: 'Deep vein thrombosis and thrombophilia',
        objectives: [
          'Explain how Virchow\'s triad leads to deep vein thrombosis.',
          'Outline the diagnostic pathway: clinical probability, D-dimer and compression ultrasound.',
          'Explain what thrombophilia testing can and cannot tell you, and when it misleads.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'A swollen leg',
            body: [
              'A 45-year-old has a painful, swollen left calf three days after a long flight ([[find.unilateral-leg-swelling|unilateral leg swelling]]). The concern is [[cond.deep-vein-thrombosis|deep vein thrombosis]] (DVT), a clot in a deep vein, most often of the leg.',
              'The main danger is that part of the clot travels to the lungs as a [[pulmonary-embolism|pulmonary embolism]]. Long term, damage to vein valves can cause chronic leg swelling and skin change.',
            ],
          },
          {
            title: 'Why clots form',
            body: [
              '[[phys.virchow-triad|Virchow\'s triad]]: slow or stagnant flow (immobility, long travel, paralysis), damage to the vessel wall (surgery, trauma, catheters) and blood that clots more easily (cancer, pregnancy, estrogen therapy, inherited or acquired [[cond.thrombophilia|thrombophilia]]).',
              'Most clots have more than one cause. A provoked DVT follows a clear, temporary trigger such as surgery; an unprovoked one has none found, which changes decisions about how long to treat.',
            ],
          },
          {
            title: 'Making the diagnosis',
            body: [
              'Symptoms and signs alone are unreliable. A structured [[proc.vte-risk-scores|clinical probability score]] (for example the Wells score for DVT) sorts patients into lower and higher probability.',
              'In lower-probability patients a normal [[lab.d-dimer|D-dimer]] makes DVT unlikely, so imaging can often be avoided. D-dimer rises in many other states (surgery, infection, pregnancy, older age, cancer), so a raised result is not a diagnosis.',
              'Higher-probability patients, or those with a raised D-dimer, have [[proc.dvt-ultrasound|compression ultrasound]]: a vein that does not collapse under the probe contains clot.',
              'Treatment is anticoagulation for most patients ([[apixaban]] and other direct oral anticoagulants are commonly used; [[heparin]], [[enoxaparin]] and [[warfarin]] in some situations). Guidelines such as the ASH 2020 and CHEST 2021 statements cover the choices and duration.',
            ],
          },
          {
            title: 'Thrombophilia: who to test and why it misleads',
            body: [
              'Inherited thrombophilias include factor V Leiden, the prothrombin gene variant and deficiencies of the [[phys.natural-anticoagulants|natural anticoagulants]] protein C, protein S and antithrombin. Antiphospholipid syndrome is an important acquired cause.',
              'Routine testing after a clearly provoked clot rarely changes management, and practice varies; testing is targeted to situations where a result would change treatment.',
              'Timing matters: an acute clot consumes proteins C and S and antithrombin, and anticoagulants interfere with several assays. Results taken at the wrong time can be falsely abnormal.',
              'Misconception: "a negative thrombophilia screen means the clot was not serious." Many people with unprovoked clots have no identifiable thrombophilia.',
            ],
          },
        ],
        activity: {
          id: 'tool.coagulation-cascade-lab',
          prompt:
            'Reduce protein C or antithrombin in the cascade and watch which steps are left unchecked. Then add a direct factor Xa inhibitor and note which clotting tests change and what they do not reliably show.',
        },
        checks: [
          check(`${CONDITIONS}.dvt-and-thrombophilia`, 1, 'Thrombosis', 'decision', 2,
            'A patient with a low clinical probability score for DVT has a normal D-dimer. What does this usually mean?',
            [
              'DVT is confirmed and anticoagulation should start',
              'Compression ultrasound is still essential',
              'Thrombophilia testing is needed',
              'DVT is unlikely and imaging can usually be avoided',
            ],
            3,
            'A normal D-dimer has high sensitivity, so combined with a low pretest probability it makes DVT unlikely. The same strategy does not work for high-probability patients, who go to imaging.',
            ['lab.d-dimer', 'proc.vte-risk-scores', 'cond.deep-vein-thrombosis'], [WELLS, VTE_CHEST]),
          check(`${CONDITIONS}.dvt-and-thrombophilia`, 2, 'Thrombosis', 'interpretation', 2,
            'A postoperative patient with no leg symptoms has a raised D-dimer. What is the best interpretation?',
            [
              'Surgery itself raises D-dimer, so the result alone does not show a clot',
              'A DVT is confirmed',
              'The patient has disseminated intravascular coagulation',
              'The sample must be hemolysed',
            ],
            0,
            'D-dimer is a breakdown product of cross-linked fibrin and rises after surgery, infection, pregnancy and in many other states. It is useful mainly to rule out clot in low-probability patients.',
            ['lab.d-dimer', 'phys.fibrinolysis'], [TIETZ]),
          check(`${CONDITIONS}.dvt-and-thrombophilia`, 3, 'Thrombosis', 'safety', 3,
            'Why can protein C, protein S and antithrombin levels mislead when measured during an acute clot or on anticoagulation?',
            [
              'They are only made during pregnancy',
              'An acute clot consumes them and anticoagulants interfere with assays, so low results may not reflect an inherited deficiency',
              'They rise sharply in every acute clot, hiding a deficiency',
              'They are unaffected by anything and are always reliable',
            ],
            1,
            'Clotting uses up these natural anticoagulants, warfarin lowers proteins C and S, and heparin lowers antithrombin, so testing at the wrong time produces false positives. Testing is timed and targeted to when a result would change care.',
            ['cond.thrombophilia', 'phys.natural-anticoagulants'], [TIETZ, VTE_ASH]),
        ],
        summary: [
          'DVT follows Virchow\'s triad: stasis, vessel wall injury and hypercoagulable blood.',
          'Probability score first; a normal D-dimer rules out DVT only in lower-probability patients; ultrasound confirms.',
          'Thrombophilia testing is targeted and timed, because acute clots and anticoagulants distort the results.',
        ],
      },

      // 6 ─ blood cancers in outline
      {
        id: `${CONDITIONS}.blood-cancers-outline`,
        title: 'Leukemia, lymphoma and myeloma in outline',
        objectives: [
          'Distinguish acute leukemia, chronic leukemia, lymphoma, myeloma and myeloproliferative neoplasms by the cell involved and where it grows.',
          'Recognize blood count and clinical patterns that need urgent referral.',
          'List the emergencies that blood cancers and their treatment can cause.',
        ],
        minutes: 13,
        sections: [
          {
            title: 'Cancers of the blood-forming system',
            body: [
              'Blood cancers arise from cells of the marrow and immune system ([[phys.hematopoiesis|hematopoiesis]], [[anat.leukocyte-lineages|white cell lineages]]). They are classified by the cell of origin and its maturity; the WHO classification, built on genetics and immunophenotype, is the reference.',
              'The basic split is myeloid versus lymphoid, and immature (acute) versus mature (chronic or indolent).',
            ],
          },
          {
            title: 'Leukemias',
            body: [
              '[[cond.acute-leukemia|Acute leukemia]]: immature blasts fill the marrow and crowd out normal cells. Patients present with anemia, infection from [[find.neutropenia|neutropenia]] and bleeding from [[find.thrombocytopenia|thrombocytopenia]]. Blasts may be seen on the [[lab.blood-smear|film]]. This is an emergency referral.',
              'Some acute leukemias, notably acute promyelocytic leukemia, can present with [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]] and life-threatening bleeding.',
              '[[cond.chronic-leukemia|Chronic leukemias]] involve more mature cells and often develop slowly. Chronic lymphocytic leukemia commonly presents as a raised lymphocyte count found by chance; chronic myeloid leukemia as a high white count with cells at all stages of maturation.',
              'Confirming the type needs [[lab.flow-cytometry|flow cytometry]], [[lab.molecular-tests|genetic tests]] and often [[proc.bone-marrow-biopsy|bone marrow examination]].',
            ],
          },
          {
            title: 'Lymphoma, myeloma and myeloproliferative neoplasms',
            body: [
              'Lymphomas grow mainly in lymph nodes and lymphoid tissue: painless node enlargement, sometimes with fevers, night sweats and weight loss. They divide into [[cond.hodgkin-lymphoma|Hodgkin]] and [[cond.non-hodgkin-lymphoma|non-Hodgkin lymphoma]]; diagnosis needs tissue (a biopsy).',
              '[[cond.multiple-myeloma|Multiple myeloma]] is a cancer of plasma cells that usually makes a single abnormal antibody (paraprotein), detected by [[lab.protein-electrophoresis|protein electrophoresis]]. Features include high [[lab.calcium|calcium]], kidney injury, anemia and bone lesions or [[find.bone-pain|bone pain]].',
              '[[cond.myeloproliferative-neoplasms|Myeloproliferative neoplasms]] overproduce mature cells: polycythemia vera ([[find.erythrocytosis|erythrocytosis]]), essential thrombocythemia ([[find.thrombocytosis|thrombocytosis]]) and myelofibrosis. Clotting and bleeding are both risks.',
            ],
          },
          {
            title: 'Emergencies to recognize',
            body: [
              'Fever in a patient with neutropenia or on chemotherapy: [[cond.febrile-neutropenia|febrile neutropenia]], treated urgently as possible sepsis.',
              'Very high blast counts can cause leukostasis (sluggish flow in small vessels of the lung and brain), and starting treatment can cause [[cond.tumor-lysis-syndrome|tumor lysis syndrome]].',
              'Other emergencies: hypercalcemia, spinal cord compression from bone disease, hyperviscosity from very high paraprotein levels and bleeding from low platelets or DIC.',
              'Misconception: "a high white count always means infection." A very high count, blasts on the film or a count with other cell lines low needs a film review and senior advice.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Open the possible acute leukemia case. Note which cell lines are low, find the blasts on the film and choose the tests that would confirm the diagnosis. Then say why this patient needs same-day referral.',
        },
        checks: [
          check(`${CONDITIONS}.blood-cancers-outline`, 1, 'Blood cancers', 'interpretation', 2,
            'A 30-year-old has bruising, mouth ulcers and fever. The blood count shows anemia, neutropenia and thrombocytopenia, and the film shows blasts. What is the most likely diagnosis?',
            [
              'Iron deficiency anemia',
              'Chronic lymphocytic leukemia',
              'Acute leukemia',
              'Hodgkin lymphoma',
            ],
            2,
            'Blasts crowding the marrow cause failure of all three cell lines, giving anemia, infection and bleeding. Chronic lymphocytic leukemia typically presents with a raised count of mature lymphocytes, not blasts.',
            ['cond.acute-leukemia', 'find.pancytopenia', 'lab.blood-smear'], [WHO_MYELOID]),
          check(`${CONDITIONS}.blood-cancers-outline`, 2, 'Blood cancers', 'recall', 2,
            'Which combination most suggests multiple myeloma?',
            [
              'High calcium, kidney injury, anemia and bone pain with a paraprotein',
              'Lymphocytosis found by chance in a well older adult',
              'Painless neck lymph node enlargement with night sweats',
              'A high hemoglobin with itching after a warm bath',
            ],
            0,
            'Myeloma plasma cells produce a paraprotein and damage bone, kidney and marrow. The other options describe chronic lymphocytic leukemia, lymphoma and polycythemia vera.',
            ['cond.multiple-myeloma', 'lab.protein-electrophoresis', 'lab.calcium'], [WHO_LYMPHOID]),
          check(`${CONDITIONS}.blood-cancers-outline`, 3, 'Blood cancers', 'safety', 2,
            'A patient two weeks after chemotherapy has a temperature of 38.4 °C and feels mildly unwell. What should happen?',
            [
              'Advise paracetamol and review in 48 hours',
              'Check the blood count next week',
              'Wait for blood cultures before deciding on antibiotics',
              'Urgent assessment as possible febrile neutropenia, with prompt empirical antibiotics per local pathway',
            ],
            3,
            'Chemotherapy can cause neutropenia, which blunts the signs of infection and allows rapid deterioration. Cultures are taken, but antibiotics should not wait for results.',
            ['cond.febrile-neutropenia', 'find.neutropenia', 'cond.sepsis'], [FEBRILE_NEUTROPENIA]),
        ],
        summary: [
          'Blood cancers are sorted by cell of origin (myeloid or lymphoid) and maturity (acute or chronic).',
          'Pancytopenia with blasts needs same-day referral; myeloma shows high calcium, kidney injury, anemia and bone disease.',
          'Fever on chemotherapy, tumor lysis, hypercalcemia and leukostasis are emergencies.',
        ],
      },
    ],
  },

  // ─── Course 5: Hematological emergencies ──────────────────────────────────
  {
    id: EMERGENCIES,
    system: 'hematology-labs',
    title: 'Hematological emergencies',
    summary:
      'Recognize and start the response to the blood emergencies that kill quickly: major bleeding, bleeding on anticoagulants, disseminated intravascular coagulation, sickle cell crises, thrombotic thrombocytopenic purpura, transfusion reactions and tumor lysis. The focus is on recognition, first actions within scope and when to escalate.',
    audience:
      'Paramedics, emergency and ward nurses, medical students and junior doctors. Assumes the assessment and common-conditions courses of this module. Reversal agents and products are taught as concepts; doses follow local protocol.',
    level: 'advanced',
    prerequisites: ['hematology-labs.course.assessment', 'hematology-labs.course.common-conditions'],
    sources: [TRAUMA_EU, PROPPR, CRASH2, OAC_BLEED, DIC_ISTH, SICKLE, TTP_ISTH, ITP_ASH, HIT_ASH, AABB_MANUAL, TLS],
    review: 'draft',
    lessons: [
      // 1 ─ major hemorrhage
      {
        id: `${EMERGENCIES}.major-hemorrhage`,
        title: 'Major hemorrhage and hemorrhagic shock',
        objectives: [
          'Recognize hemorrhagic shock early, before the blood pressure falls.',
          'Explain why stopping the bleeding comes before everything else.',
          'Describe balanced transfusion, early tranexamic acid and the lethal triad as concepts.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'A falling pressure is a late sign',
            body: [
              'A 28-year-old with a stab wound to the abdomen is pale, anxious and has a heart rate of 125/min; the blood pressure is still normal. This is [[cond.hemorrhagic-shock|hemorrhagic shock]] in its compensated phase.',
              'Vasoconstriction and a fast heart rate hold the pressure up until a large share of blood volume is lost. Anxiety, cool skin, slow capillary refill, rising breathing rate and falling urine output come first; low blood pressure means compensation is failing.',
              'The first [[lab.hemoglobin|hemoglobin]] can be near normal in acute bleeding, because whole blood is lost and dilution by tissue fluid or infusions takes time. Treat the patient, not the number.',
            ],
          },
          {
            title: 'Stop the bleeding',
            body: [
              'External bleeding: direct pressure, packing and a tourniquet for limb bleeding that pressure cannot control. Internal bleeding needs surgery or interventional radiology, so early activation of the trauma or bleeding team is the key decision.',
              'In trauma without brain injury, guidelines describe restricting fluids and accepting a lower blood pressure until bleeding is controlled (permissive hypotension), because large volumes of crystalloid dilute clotting factors and can raise pressure enough to disturb clots. Targets and exceptions are set by local protocol.',
              'Do not let tests delay control of bleeding: imaging and blood results support, but never replace, getting the patient to definitive care.',
            ],
          },
          {
            title: 'Replace what is lost',
            body: [
              '[[proc.massive-transfusion|Massive transfusion]] protocols supply [[drug.packed-red-blood-cells|red cells]], [[drug.plasma-and-cryoprecipitate|plasma]] and [[drug.platelet-concentrate|platelets]] together in a balanced ratio, aiming to replace whole blood rather than red cells alone. The PROPPR trial compared two such ratios in severe trauma.',
              'Emergency group O red cells are used until the patient\'s group is known ([[phys.blood-groups|blood groups]]); a sample for [[lab.type-and-screen|group and screen]] is taken before transfusion if at all possible.',
              '[[drug.tranexamic-acid|Tranexamic acid]] reduces clot breakdown. In the CRASH-2 trial it reduced death from bleeding in trauma when given early; guidance limits its use to early after injury, within about the first three hours.',
              'Fibrinogen falls early in major bleeding; [[lab.fibrinogen|fibrinogen]] levels or [[lab.viscoelastic-testing|viscoelastic tests]] guide cryoprecipitate or fibrinogen concentrate where available.',
            ],
          },
          {
            title: 'The lethal triad',
            body: [
              'Hypothermia, acidosis and coagulopathy reinforce each other: cold slows clotting enzymes, acidosis impairs them, and ongoing bleeding worsens both. This is why [[cond.trauma-induced-coagulopathy|trauma-induced coagulopathy]] can develop within minutes of major injury.',
              'Prevent heat loss (warm blankets, a [[dev.rapid-infuser|blood warmer]]), restore perfusion and watch [[lab.lactate|lactate]] and [[lab.base-excess|base excess]].',
              'Citrate in stored blood binds calcium. Large transfusions can lower [[lab.ionized-calcium|ionized calcium]], which impairs clotting and heart contraction, so calcium is monitored.',
              'Other settings with the same principles include [[cond.postpartum-hemorrhage|postpartum hemorrhage]] and [[cond.variceal-bleeding|variceal]] or [[cond.upper-gi-bleeding|upper gastrointestinal bleeding]], each with its own specific treatments.',
            ],
          },
        ],
        checks: [
          check(`${EMERGENCIES}.major-hemorrhage`, 1, 'Major bleeding', 'interpretation', 2,
            'Twenty minutes after a stab wound, a patient has a heart rate of 130/min, a normal blood pressure and a hemoglobin within the reference interval. How should you read this?',
            [
              'Bleeding is minor because the hemoglobin is normal',
              'The tachycardia is anxiety, since the blood pressure is normal',
              'Compensated hemorrhagic shock is likely; the early hemoglobin does not yet reflect the loss',
              'The sample must have been taken from a drip arm',
            ],
            2,
            'Whole blood loss does not change the concentration of hemoglobin until fluid shifts or infusions dilute it, and compensation keeps the pressure up early. Tachycardia after penetrating trauma is bleeding until proven otherwise.',
            ['cond.hemorrhagic-shock', 'lab.hemoglobin'], [TRAUMA_EU]),
          check(`${EMERGENCIES}.major-hemorrhage`, 2, 'Major bleeding', 'decision', 2,
            'In a bleeding trauma patient, why do massive transfusion protocols give plasma and platelets alongside red cells rather than red cells and crystalloid alone?',
            [
              'Red cells carry clotting factors, so plasma is only for volume',
              'To replace clotting factors and platelets lost and diluted, limiting coagulopathy',
              'Plasma and platelets raise the hemoglobin faster than red cells',
              'Crystalloid is contraindicated in every patient',
            ],
            1,
            'Bleeding and dilution deplete clotting factors and platelets, so replacing red cells alone worsens coagulopathy. Balanced ratios aim to replace what is lost; PROPPR compared two such ratios.',
            ['proc.massive-transfusion', 'cond.trauma-induced-coagulopathy', 'drug.plasma-and-cryoprecipitate'], [PROPPR, TRAUMA_EU]),
          check(`${EMERGENCIES}.major-hemorrhage`, 3, 'Major bleeding', 'recall', 1,
            'Which three problems make up the lethal triad in major bleeding?',
            [
              'Hypoxia, hypertension and hyperglycemia',
              'Anemia, fever and alkalosis',
              'Hyperkalemia, hypernatremia and hypocalcemia',
              'Hypothermia, acidosis and coagulopathy',
            ],
            3,
            'Cold and acid both impair clotting enzymes, and failed clotting worsens bleeding, shock, acidosis and heat loss. Warming, perfusion and balanced products all target the triad.',
            ['cond.trauma-induced-coagulopathy', 'cond.hypothermia', 'find.metabolic-acidosis'], [TRAUMA_EU]),
        ],
        summary: [
          'Tachycardia and poor perfusion come before low blood pressure; the first hemoglobin can look normal.',
          'Control the bleeding first; activate the team early; give balanced products and early tranexamic acid per protocol.',
          'Prevent the lethal triad: keep the patient warm, perfused and supported with clotting products and calcium.',
        ],
      },

      // 2 ─ bleeding on anticoagulants
      {
        id: `${EMERGENCIES}.anticoagulant-bleeding`,
        title: 'Bleeding on anticoagulants',
        objectives: [
          'Assess how serious a bleed is on an anticoagulant, including the bleeds that are always major.',
          'Match each anticoagulant class with its reversal approach as a concept.',
          'Explain why the time of the last dose and kidney function matter.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Who is bleeding, and how badly',
            body: [
              'Millions of people take anticoagulants to prevent stroke in [[atrial-fibrillation|atrial fibrillation]] or to treat [[cond.deep-vein-thrombosis|venous thrombosis]]. Bleeding is the main harm ([[cond.anticoagulant-associated-bleeding|anticoagulant-associated bleeding]]).',
              'Major bleeds include those causing shock or needing transfusion and any bleed in a critical site: inside the skull, spine, eye, pericardium or airway, or into a muscle compartment. A head injury on an anticoagulant needs a low threshold for imaging.',
              'Minor bleeds (a nosebleed that stops, bruising) are often managed by local measures and a review of the drug, not by reversal.',
            ],
          },
          {
            title: 'First steps for every bleed',
            body: [
              'Resuscitate and control the source: pressure, packing, endoscopy or surgery as needed.',
              'Find out which drug, what dose and when it was last taken. Check the blood count, [[panel.coagulation|clotting tests]], kidney function ([[lab.creatinine|creatinine]]) and group and screen.',
              'Hold the anticoagulant. Kidney injury slows clearance of several drugs (notably dabigatran and low-molecular-weight heparins), so the effect can last longer than expected.',
            ],
          },
          {
            title: 'Reversal by class (concepts only)',
            body: [
              'Vitamin K antagonists ([[warfarin]]): intravenous [[drug.vitamin-k|vitamin K]] restores factor production over hours, and [[drug.prothrombin-complex-concentrate|prothrombin complex concentrate]] (PCC) replaces factors within minutes for major bleeding. Plasma is an alternative where PCC is unavailable.',
              'Dabigatran (a direct thrombin inhibitor) has a specific antibody reversal agent, idarucizumab. Factor Xa inhibitors ([[apixaban]], rivaroxaban, edoxaban) can be reversed with andexanet alfa where available, or PCC is used; practice varies.',
              'Unfractionated [[heparin]] is largely reversed by [[protamine]]; low-molecular-weight heparin ([[enoxaparin]]) only partly.',
              'Antiplatelet drugs have no reliable reversal; platelet transfusion helps only in selected situations. All of this follows local protocol and specialist advice: see [[proc.anticoagulant-reversal|anticoagulant reversal]].',
            ],
          },
          {
            title: 'Reading the clotting tests on these drugs',
            body: [
              'Warfarin is measured by the [[lab.pt-inr|INR]]; heparin by the [[lab.aptt|aPTT]] or [[lab.anti-xa|anti-Xa level]].',
              'Direct oral anticoagulants affect the PT and aPTT unpredictably: a normal result does not exclude a clinically important drug level. Drug-specific assays exist in some laboratories.',
              'Reversal carries its own risk: it removes protection against clotting, and PCC can itself cause thrombosis. The decision to restart anticoagulation after bleeding is made deliberately, weighing both risks.',
            ],
          },
        ],
        activity: {
          id: 'tool.coagulation-cascade-lab',
          prompt:
            'Apply a vitamin K antagonist, then a direct factor Xa inhibitor, then a thrombin inhibitor. For each, note which steps dim, how PT and aPTT move and the note on what the tests do not detect.',
        },
        checks: [
          check(`${EMERGENCIES}.anticoagulant-bleeding`, 1, 'Anticoagulant bleeding', 'decision', 2,
            'A patient on warfarin has an intracranial hemorrhage and a very high INR. Which reversal approach fits, as a concept?',
            [
              'Protamine alone',
              'Platelet transfusion alone',
              'Stop warfarin and recheck the INR tomorrow',
              'Intravenous vitamin K plus prothrombin complex concentrate, per protocol',
            ],
            3,
            'PCC replaces the vitamin K-dependent factors within minutes, and vitamin K sustains the correction as the liver makes new factors. Protamine reverses heparin, not warfarin.',
            ['proc.anticoagulant-reversal', 'drug.prothrombin-complex-concentrate', 'drug.vitamin-k'], [OAC_BLEED]),
          check(`${EMERGENCIES}.anticoagulant-bleeding`, 2, 'Anticoagulant bleeding', 'interpretation', 3,
            'A bleeding patient takes a direct factor Xa inhibitor. The PT and aPTT are within their intervals. What does this mean?',
            [
              'A normal PT and aPTT do not exclude a clinically important drug level',
              'The drug has been fully cleared',
              'The patient has not taken the drug',
              'Reversal is contraindicated',
            ],
            0,
            'Standard clotting tests respond variably to direct oral anticoagulants, so normal results cannot prove the drug is gone. The time of the last dose, kidney function and drug-specific assays help.',
            ['cond.anticoagulant-associated-bleeding', 'lab.pt-inr', 'lab.anti-xa'], [OAC_BLEED, TIETZ]),
          check(`${EMERGENCIES}.anticoagulant-bleeding`, 3, 'Anticoagulant bleeding', 'safety', 2,
            'Which bleed on an anticoagulant should always be treated as major, whatever the blood count?',
            [
              'A small bruise on the shin',
              'Bleeding inside the skull after a fall',
              'Bleeding gums after tooth brushing',
              'A nosebleed that stopped with five minutes of pressure',
            ],
            1,
            'Bleeding in a critical site such as the brain is major regardless of the volume lost, because small amounts cause severe harm. The other examples are usually minor and managed with local measures.',
            ['cond.anticoagulant-associated-bleeding', 'find.abnormal-bleeding'], [OAC_BLEED]),
        ],
        summary: [
          'Judge severity by hemodynamics, transfusion need and site; critical-site bleeds are always major.',
          'Reversal is class-specific: vitamin K and PCC for warfarin, idarucizumab for dabigatran, andexanet or PCC for factor Xa inhibitors, protamine for heparin.',
          'Normal PT and aPTT do not exclude a direct oral anticoagulant effect; ask about the last dose and kidney function.',
        ],
      },

      // 3 ─ DIC
      {
        id: `${EMERGENCIES}.dic`,
        title: 'Disseminated intravascular coagulation',
        objectives: [
          'Explain how widespread clotting leads to both thrombosis and bleeding.',
          'Recognize the laboratory pattern of disseminated intravascular coagulation and how it changes over time.',
          'Explain why treating the cause is the core of management.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Clotting everywhere, then bleeding everywhere',
            body: [
              '[[cond.disseminated-intravascular-coagulation|Disseminated intravascular coagulation]] (DIC) is not a disease on its own but a complication. A strong trigger exposes tissue factor in the blood and switches on the [[phys.coagulation-cascade|coagulation cascade]] throughout the circulation.',
              'Small clots form in many vessels, injuring organs such as the kidney, lung and brain. Platelets and clotting factors are used up faster than they can be made, so the patient bleeds from line sites, wounds and mucosa.',
              'Common triggers: [[cond.sepsis|sepsis]], major trauma, obstetric emergencies (placental abruption, amniotic fluid embolism, [[cond.postpartum-hemorrhage|massive obstetric bleeding]]), some cancers including acute promyelocytic leukemia, and severe pancreatitis.',
            ],
          },
          {
            title: 'The laboratory pattern',
            body: [
              'Falling [[lab.platelet-count|platelet count]], prolonged [[lab.pt-inr|prothrombin time]], low or falling [[lab.fibrinogen|fibrinogen]] and markedly raised [[lab.d-dimer|D-dimer]] together suggest DIC.',
              'The ISTH scoring system combines these results in the right clinical setting. Trends matter more than one value: fibrinogen rises in inflammation, so a "normal" fibrinogen that is falling can be significant.',
              'The [[lab.blood-smear|film]] may show red cell fragments. In chronic DIC, as in some cancers, clotting may dominate and the tests can be only mildly abnormal.',
              'Other causes of a similar pattern need thought: liver failure, massive transfusion dilution, [[cond.heparin-induced-thrombocytopenia|heparin-induced thrombocytopenia]] and [[cond.thrombotic-thrombocytopenic-purpura|thrombotic thrombocytopenic purpura]].',
            ],
          },
          {
            title: 'Management',
            body: [
              'Treat the trigger: antibiotics and source control for sepsis, delivery and uterine control in obstetric causes, specific treatment for the leukemia.',
              'Support with products when the patient is bleeding or needs a procedure: [[drug.platelet-concentrate|platelets]], [[drug.plasma-and-cryoprecipitate|plasma and cryoprecipitate]] for low fibrinogen. Giving products only to correct numbers in a patient who is not bleeding is generally not recommended.',
              'Where clotting dominates, anticoagulation is sometimes used under specialist guidance. Decisions depend on the cause and are made with hematology and critical care.',
              'Misconception: "DIC is a bleeding disorder." It is a clotting disorder that causes bleeding through consumption.',
            ],
          },
        ],
        activity: {
          id: 'tool.coagulation-cascade-lab',
          prompt:
            'Apply the disseminated intravascular coagulation state. Note which results move (PT, aPTT, fibrinogen, platelets, D-dimer) and why fibrinolysis is active. Compare with liver disease, which can look similar.',
        },
        checks: [
          check(`${EMERGENCIES}.dic`, 1, 'Disseminated intravascular coagulation', 'interpretation', 2,
            'A septic patient is oozing from line sites. Which results best fit DIC?',
            [
              'Platelets low, PT prolonged, fibrinogen low, D-dimer very high',
              'Platelets high, PT normal, fibrinogen high, D-dimer normal',
              'Isolated low platelets with all clotting tests normal',
              'Isolated prolonged aPTT that corrects with mixing',
            ],
            0,
            'Consumption lowers platelets and fibrinogen and prolongs clotting times, while active fibrinolysis raises D-dimer. An isolated low platelet count with normal clotting suggests causes such as immune thrombocytopenia.',
            ['cond.disseminated-intravascular-coagulation', 'panel.coagulation', 'lab.d-dimer'], [DIC_ISTH]),
          check(`${EMERGENCIES}.dic`, 2, 'Disseminated intravascular coagulation', 'decision', 2,
            'What is the most important part of managing DIC?',
            [
              'Giving plasma until the PT is normal, whether or not the patient bleeds',
              'Starting tranexamic acid in every case',
              'Treating the underlying cause, with products for bleeding or procedures',
              'Transfusing platelets daily as prophylaxis',
            ],
            2,
            'DIC continues as long as its trigger does, so treating sepsis, the obstetric cause or the cancer is central. Products support bleeding patients; antifibrinolytics can worsen thrombosis in many forms of DIC and are a specialist decision.',
            ['cond.disseminated-intravascular-coagulation', 'cond.sepsis', 'drug.plasma-and-cryoprecipitate'], [DIC_ISTH, SSC]),
          check(`${EMERGENCIES}.dic`, 3, 'Disseminated intravascular coagulation', 'interpretation', 3,
            'In a septic patient, fibrinogen has fallen from well above the interval to within it over 24 hours. Why might this matter?',
            [
              'It shows recovery, because the value is now normal',
              'Fibrinogen is unaffected by sepsis, so the change is laboratory error',
              'A normal fibrinogen excludes DIC',
              'Fibrinogen rises in inflammation, so a fall into the normal range can signal consumption',
            ],
            3,
            'Fibrinogen is an acute-phase protein, so in sepsis it often starts high; a rapid fall suggests it is being consumed. Trends are more informative than single values.',
            ['lab.fibrinogen', 'cond.disseminated-intravascular-coagulation', 'phys.reference-intervals'], [DIC_ISTH, TIETZ]),
        ],
        summary: [
          'DIC is widespread clotting triggered by sepsis, trauma, obstetric events or cancer, leading to consumption and bleeding.',
          'Pattern: low platelets, prolonged PT, low or falling fibrinogen, high D-dimer; follow trends.',
          'Treat the cause; give products for bleeding or procedures, not to correct numbers alone.',
        ],
      },

      // 4 ─ sickle cell crisis and acute chest syndrome
      {
        id: `${EMERGENCIES}.sickle-crisis-and-acute-chest`,
        title: 'Sickle cell crisis and acute chest syndrome',
        objectives: [
          'Manage a painful vaso-occlusive episode with prompt, adequate analgesia and respect for the patient\'s own plan.',
          'Recognize acute chest syndrome and the other sickle cell emergencies.',
          'Explain the roles of oxygen, fluids, incentive spirometry and transfusion.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Pain is the emergency',
            body: [
              'An adult with [[cond.sickle-cell-disease|sickle cell disease]] arrives with severe pain in the back and legs. This is a vaso-occlusive episode: sickled cells block small vessels and the tissue becomes ischemic.',
              'The 2014 NHLBI expert panel recommends rapid assessment and starting analgesia quickly, with targets measured in minutes, using an individualized care plan where one exists. Opioids are usually needed for severe pain, given and reassessed per protocol.',
              'Delays and disbelief cause harm. People with sickle cell disease often report being treated as drug-seeking; their own knowledge of their pain and usual treatment is valuable.',
            ],
          },
          {
            title: 'Acute chest syndrome',
            body: [
              '[[cond.acute-chest-syndrome|Acute chest syndrome]] is a new infiltrate on the [[proc.chest-radiography|chest X-ray]] with fever and/or respiratory symptoms such as cough, chest pain, fast breathing or low oxygen saturation. It is a leading cause of death in sickle cell disease.',
              'Causes overlap: infection ([[cond.pneumonia|pneumonia]]), fat embolism from infarcted marrow and lung infarction. It often develops a day or two into a pain episode, especially after chest or abdominal pain, heavy opioid use or shallow breathing.',
              'Management: oxygen for [[find.hypoxemia|hypoxemia]], antibiotics, careful fluids, pain control, incentive spirometry and early hematology input about transfusion (simple or [[proc.red-cell-exchange|exchange]]). Deterioration needs critical care.',
              'Prevention during any admission: incentive spirometry and mobilization reduce the risk.',
            ],
          },
          {
            title: 'Other emergencies',
            body: [
              'Fever: possible overwhelming infection because of functional [[cond.asplenia|asplenia]]; cultures and prompt antibiotics.',
              'Stroke: sudden weakness, speech or vision change needs emergency stroke care ([[cond.ischemic-stroke]]); exchange transfusion is a key treatment.',
              'Sudden severe anemia: splenic sequestration (spleen enlarges and traps blood, mainly in children) or aplastic crisis (often parvovirus B19, with a very low [[lab.reticulocyte-count|reticulocyte count]]).',
              'Priapism lasting hours is also an emergency needing urological care.',
            ],
          },
          {
            title: 'Fluids, oxygen and transfusion: what helps',
            body: [
              'Fluids: correct dehydration, but avoid excess intravenous fluid, which can contribute to [[cond.pulmonary-edema|pulmonary edema]] and acute chest syndrome.',
              'Oxygen is given for hypoxemia; routine oxygen without hypoxemia has not been shown to relieve pain.',
              'Simple transfusion raises oxygen-carrying capacity; exchange transfusion lowers the proportion of hemoglobin S without raising viscosity as much. Over-transfusing to a high hemoglobin can cause hyperviscosity.',
              'Compare a recent blood count with the patient\'s usual baseline: many patients live with a low hemoglobin, so a change from baseline is what matters.',
            ],
          },
        ],
        checks: [
          check(`${EMERGENCIES}.sickle-crisis-and-acute-chest`, 1, 'Sickle cell emergencies', 'decision', 1,
            'An adult with sickle cell disease arrives in severe limb pain, describing it as a typical crisis. What should happen first?',
            [
              'Wait for blood results before giving analgesia',
              'Prompt assessment and adequate analgesia, following the patient\'s care plan if available',
              'Give oxygen to everyone and withhold analgesia until a chest X-ray is done',
              'Give a large volume of intravenous fluid before anything else',
            ],
            1,
            'Rapid analgesia is the priority in a vaso-occlusive episode. Results and imaging follow but should not delay pain relief; excess fluid can cause harm.',
            ['cond.sickle-cell-disease', 'phys.pain-pathways'], [SICKLE]),
          check(`${EMERGENCIES}.sickle-crisis-and-acute-chest`, 2, 'Sickle cell emergencies', 'interpretation', 2,
            'On day 2 of a pain admission, a patient with sickle cell disease develops fever, cough and a lower oxygen saturation. The chest X-ray shows a new infiltrate. What is the diagnosis?',
            [
              'Simple vaso-occlusive pain episode',
              'Splenic sequestration',
              'Acute chest syndrome',
              'Aplastic crisis',
            ],
            2,
            'A new infiltrate with fever or respiratory symptoms defines acute chest syndrome, which often develops during a pain admission. It needs antibiotics, oxygen, spirometry and urgent hematology input about transfusion.',
            ['cond.acute-chest-syndrome', 'proc.chest-radiography', 'proc.red-cell-exchange'], [SICKLE]),
          check(`${EMERGENCIES}.sickle-crisis-and-acute-chest`, 3, 'Sickle cell emergencies', 'safety', 3,
            'A patient with sickle cell disease has a hemoglobin far below their usual baseline and a reticulocyte count close to zero. What does this suggest?',
            [
              'Aplastic crisis, often after parvovirus infection, with the marrow temporarily not producing red cells',
              'Brisk hemolysis with a strong marrow response',
              'A normal result for sickle cell disease',
              'Iron overload',
            ],
            0,
            'In chronic hemolysis the reticulocyte count is normally high; a sudden fall with worsening anemia means the marrow has stopped, typically after parvovirus B19. Transfusion support may be needed.',
            ['cond.sickle-cell-disease', 'lab.reticulocyte-count', 'cond.aplastic-anemia'], [SICKLE]),
        ],
        summary: [
          'Treat vaso-occlusive pain quickly and adequately; respect the patient\'s plan and experience.',
          'Acute chest syndrome is a new infiltrate with fever or respiratory symptoms; it can be fatal and often follows a pain episode.',
          'Also urgent: fever, stroke, sudden severe anemia and priapism. Use fluids carefully and compare with the patient\'s baseline.',
        ],
      },

      // 5 ─ TTP and severe thrombocytopenia
      {
        id: `${EMERGENCIES}.ttp-and-severe-thrombocytopenia`,
        title: 'Thrombotic thrombocytopenic purpura and severe thrombocytopenia',
        objectives: [
          'Recognize thrombotic thrombocytopenic purpura as a medical emergency.',
          'Sort severe thrombocytopenia into causes that need different, sometimes opposite, actions.',
          'Explain why platelet transfusion is avoided in some low-platelet states.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Not every low platelet count is the same',
            body: [
              'A very low [[lab.platelet-count|platelet count]] ([[find.thrombocytopenia|thrombocytopenia]]) can mean platelets are not made (marrow failure, leukemia), destroyed (immune), consumed (clotting in small vessels) or pooled in a large spleen.',
              'First check the result is real: platelet clumping in the EDTA tube gives a falsely low count ([[find.spurious-results|pseudothrombocytopenia]]). The [[lab.blood-smear|film]] shows the clumps.',
              'Then look for bleeding ([[find.petechiae-and-purpura|petechiae and purpura]], mucosal bleeding) and for clues to thrombosis, hemolysis or organ injury.',
            ],
          },
          {
            title: 'Thrombotic thrombocytopenic purpura',
            body: [
              '[[cond.thrombotic-thrombocytopenic-purpura|Thrombotic thrombocytopenic purpura]] (TTP) results from severe deficiency of ADAMTS13, the enzyme that trims von Willebrand factor. Ultra-large von Willebrand factor strands trap platelets in small vessels.',
              'Hallmarks: severe thrombocytopenia and microangiopathic hemolysis (fragments on the film, high [[lab.ldh|LDH]], low [[lab.haptoglobin|haptoglobin]]). Neurological symptoms, kidney injury, fever and abdominal pain may occur, but the full set is often absent.',
              'Treatment is urgent: [[proc.therapeutic-plasma-exchange|therapeutic plasma exchange]] with immune-suppressing therapy, under hematology. Untreated TTP is often fatal; it is suspected clinically and treatment can start before the ADAMTS13 result returns.',
              'Platelet transfusion is generally avoided unless bleeding is life threatening, because it may feed the clotting process; this is a specialist decision.',
            ],
          },
          {
            title: 'Other causes that change the action',
            body: [
              '[[cond.heparin-induced-thrombocytopenia|Heparin-induced thrombocytopenia]] (HIT): an antibody reaction to heparin, typically 5–10 days after starting it, causing a platelet fall and new clots. Stop all heparin (including flushes) and start a non-heparin anticoagulant under specialist advice; platelet transfusion is generally avoided.',
              '[[cond.immune-thrombocytopenia|Immune thrombocytopenia]] (ITP): isolated low platelets from antibody destruction, often with surprisingly little bleeding. Treatment depends on bleeding, not the count alone.',
              'Marrow causes ([[cond.acute-leukemia|acute leukemia]], [[cond.aplastic-anemia|aplastic anemia]], chemotherapy) usually lower other cell lines too, and do respond to platelet transfusion when needed.',
              '[[cond.disseminated-intravascular-coagulation|DIC]] shows abnormal clotting tests as well; TTP and HIT usually do not.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Open the isolated thrombocytopenia case. Check the film for clumps first, then for fragments. Say which finding would turn this into an emergency and which would point to a spurious result.',
        },
        checks: [
          check(`${EMERGENCIES}.ttp-and-severe-thrombocytopenia`, 1, 'Platelet emergencies', 'safety', 2,
            'A patient\'s platelet count has fallen by more than half, seven days after starting heparin, and the leg is newly swollen. What should happen?',
            [
              'Transfuse platelets and continue heparin',
              'Switch to low-molecular-weight heparin',
              'Continue heparin and repeat the count in a week',
              'Stop all heparin, including flushes, and start a non-heparin anticoagulant with specialist advice',
            ],
            3,
            'The timing and new thrombosis suggest HIT, which is prothrombotic despite the low count. All heparin exposure stops; low-molecular-weight heparin cross-reacts and is not a safe switch.',
            ['cond.heparin-induced-thrombocytopenia', 'heparin', 'cond.deep-vein-thrombosis'], [HIT_ASH]),
          check(`${EMERGENCIES}.ttp-and-severe-thrombocytopenia`, 2, 'Platelet emergencies', 'interpretation', 2,
            'An analyzer reports a very low platelet count in a well patient with no bruising. What should be checked first?',
            [
              'The blood film for platelet clumps, and a repeat in a different anticoagulant tube if seen',
              'A bone marrow biopsy',
              'ADAMTS13 activity',
              'Immediate platelet transfusion',
            ],
            0,
            'EDTA-induced platelet clumping makes the analyzer undercount platelets. A film review and a repeat in a citrate tube confirm or exclude this before any action.',
            ['find.spurious-results', 'lab.blood-smear', 'lab.platelet-count'], [TIETZ, SAMPLING]),
          check(`${EMERGENCIES}.ttp-and-severe-thrombocytopenia`, 3, 'Platelet emergencies', 'decision', 3,
            'Severe thrombocytopenia with red cell fragments, a high LDH and normal PT and aPTT is found in a confused patient. What is the key treatment?',
            [
              'Daily platelet transfusions',
              'Urgent therapeutic plasma exchange under hematology',
              'Plasma and cryoprecipitate to correct the clotting tests',
              'Stopping all heparin',
            ],
            1,
            'Microangiopathic hemolysis with severe thrombocytopenia and normal clotting tests suggests TTP, treated with urgent plasma exchange and immune suppression. Normal PT and aPTT argue against DIC.',
            ['cond.thrombotic-thrombocytopenic-purpura', 'proc.therapeutic-plasma-exchange'], [TTP_ISTH]),
        ],
        summary: [
          'Confirm a low platelet count on the film before acting; clumping is a common artefact.',
          'Fragments plus severe thrombocytopenia: think TTP; it needs urgent plasma exchange.',
          'In TTP and HIT platelet transfusion is generally avoided; in HIT, stop every source of heparin.',
        ],
      },

      // 6 ─ transfusion reactions
      {
        id: `${EMERGENCIES}.transfusion-reactions`,
        title: 'Transfusion reactions',
        objectives: [
          'Carry out the immediate steps for any suspected transfusion reaction.',
          'Distinguish the main types of acute reaction by their signs and timing.',
          'Explain why every reaction is reported and investigated.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Stop, check, call',
            body: [
              'Twenty minutes into a red cell transfusion, a patient develops fever, chills and back pain. Any new symptom during a transfusion is a possible [[cond.transfusion-reactions|transfusion reaction]] until proven otherwise.',
              'Immediate steps: stop the transfusion; keep the intravenous line open with a new giving set; check vital signs, airway and breathing; check the patient\'s identity against the bag label and documentation; call the responsible clinician and inform the blood bank.',
              'Keep the bag and giving set for the laboratory. Samples are sent for repeat grouping, [[lab.direct-antiglobulin-test|direct antiglobulin test]] and signs of hemolysis, per local policy.',
            ],
          },
          {
            title: 'Types of acute reaction',
            body: [
              'Acute hemolytic reaction: usually ABO incompatibility, most often from a misidentification error. Fever, back or chest pain, low blood pressure, dark urine and bleeding from [[cond.disseminated-intravascular-coagulation|DIC]] can follow rapidly.',
              'Febrile non-hemolytic reaction: fever or chills without other features; common and usually mild, but it is a diagnosis made after more serious causes are excluded.',
              'Allergic reaction: itching and hives; severe cases are [[cond.anaphylaxis|anaphylaxis]], treated with [[epinephrine]] per protocol.',
              'Transfusion-associated circulatory overload (TACO): breathlessness, high blood pressure and [[cond.pulmonary-edema|pulmonary edema]] from volume, more likely in older patients and those with heart or kidney disease.',
              'Transfusion-related acute lung injury (TRALI): sudden hypoxemia with lung infiltrates within hours, not caused by fluid overload. Septic reaction: fever and shock from a contaminated unit, more likely with platelets because they are stored at room temperature.',
            ],
          },
          {
            title: 'Prevention and reporting',
            body: [
              'Most fatal hemolytic reactions start with a wrong patient identification: at sample collection ("wrong blood in tube") or at the bedside. See [[proc.blood-transfusion|blood transfusion]] for the checks.',
              'Close observation in the first 15 minutes, when severe reactions often begin, and vital signs at set times throughout, catch reactions early.',
              'Every reaction is reported to the blood bank and to the hemovigilance system. Reports find system errors and identify patients who need specially prepared products in future (for example washed or IgA-deficient components).',
              'Delayed hemolytic reactions occur days later, from antibodies made after a previous transfusion or pregnancy: falling hemoglobin, jaundice and a positive antiglobulin test.',
            ],
          },
        ],
        activity: {
          id: 'tool.blood-typing-trainer',
          prompt:
            'Rehearse the bedside identity check as an ordered list. Then, in compatibility mode, give group A red cells to a group O recipient and explain which antibodies would cause the acute hemolytic reaction described in this lesson.',
        },
        checks: [
          check(`${EMERGENCIES}.transfusion-reactions`, 1, 'Transfusion reactions', 'safety', 1,
            'During a red cell transfusion, a patient develops fever and back pain. What is the first action?',
            [
              'Slow the transfusion and give an antipyretic',
              'Finish the unit quickly so it is not wasted',
              'Stop the transfusion, keep the line open with a new giving set and assess the patient',
              'Remove the cannula',
            ],
            2,
            'Fever with back pain may be an acute hemolytic reaction; stopping limits the dose of incompatible blood. The line is kept for treatment, and identity, vital signs and the blood bank follow.',
            ['cond.transfusion-reactions', 'proc.blood-transfusion'], [AABB_MANUAL]),
          check(`${EMERGENCIES}.transfusion-reactions`, 2, 'Transfusion reactions', 'interpretation', 2,
            'An 84-year-old with heart failure becomes breathless and hypertensive during a second unit of red cells, with crackles at both bases. Which reaction is most likely?',
            [
              'Febrile non-hemolytic reaction',
              'Allergic reaction',
              'Delayed hemolytic reaction',
              'Transfusion-associated circulatory overload',
            ],
            3,
            'High blood pressure and pulmonary edema in a patient with limited cardiac reserve point to volume overload (TACO). TRALI also causes hypoxemia but is not caused by fluid overload and is not typically associated with hypertension.',
            ['cond.transfusion-reactions', 'cond.pulmonary-edema', 'hfref'], [AABB_MANUAL]),
          check(`${EMERGENCIES}.transfusion-reactions`, 3, 'Transfusion reactions', 'recall', 2,
            'What is the most common root cause of fatal acute hemolytic transfusion reactions?',
            [
              'Patient misidentification at sampling or at the bedside',
              'Bacterial contamination of red cells',
              'Allergy to plasma proteins',
              'Storing red cells too cold',
            ],
            0,
            'ABO-incompatible transfusion almost always follows an identification error, which is why identity checks at sample collection and at the bedside are strict. Contamination is a different reaction, more common with platelets.',
            ['proc.blood-transfusion', 'proc.order-of-draw', 'phys.blood-groups'], [AABB_MANUAL]),
        ],
        summary: [
          'Any new symptom during transfusion: stop, keep the line, assess, check identity, call and report.',
          'Main acute types: hemolytic, febrile, allergic or anaphylactic, TACO, TRALI and septic.',
          'Most fatal hemolytic reactions come from identification errors, so the checks are the prevention.',
        ],
      },

      // 7 ─ tumor lysis syndrome
      {
        id: `${EMERGENCIES}.tumor-lysis-syndrome`,
        title: 'Tumor lysis syndrome',
        objectives: [
          'Explain how rapid tumor cell death produces the electrolyte pattern of tumor lysis syndrome.',
          'Identify patients at high risk and the monitoring they need.',
          'Describe prevention and treatment as concepts, including one important drug caution.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Cells spilling their contents',
            body: [
              '[[cond.tumor-lysis-syndrome|Tumor lysis syndrome]] happens when large numbers of cancer cells die quickly, usually soon after treatment starts, and release their contents into the blood faster than the kidneys can clear them.',
              'The pattern: high [[lab.potassium|potassium]], high [[lab.phosphate|phosphate]], high uric acid (from broken-down nucleic acids) and low [[lab.calcium|calcium]], because phosphate binds calcium.',
              'Consequences: [[cond.acute-kidney-injury|acute kidney injury]] from uric acid and calcium phosphate crystals, [[hyperkalemia]] causing dangerous arrhythmias, and muscle cramps, tetany or seizures from low calcium ([[cond.hypocalcemia|hypocalcemia]]).',
            ],
          },
          {
            title: 'Who is at risk',
            body: [
              'Fast-growing cancers with a large burden: high-grade lymphomas such as Burkitt lymphoma ([[cond.non-hodgkin-lymphoma]]), [[cond.acute-leukemia|acute leukemias]] with very high white counts, and bulky disease.',
              'Patient factors: existing kidney impairment, dehydration and a high uric acid before treatment. It can occasionally occur spontaneously before any treatment.',
              'The Cairo–Bishop definitions separate laboratory tumor lysis (the chemical pattern) from clinical tumor lysis (with kidney injury, arrhythmia or seizure).',
            ],
          },
          {
            title: 'Prevention and treatment (concepts)',
            body: [
              'Prevention: risk assessment before treatment, generous intravenous hydration to keep urine flowing, and a drug to lower uric acid (allopurinol, which reduces its production, or rasburicase, which breaks it down), chosen by risk.',
              'Rasburicase can cause severe hemolysis and methemoglobinemia in [[cond.g6pd-deficiency|G6PD deficiency]], so G6PD status is checked when there is risk. It also keeps breaking down uric acid in the sample tube, so samples are handled as the laboratory directs (usually on ice).',
              'Monitoring: [[panel.bmp|electrolytes]], creatinine, uric acid, calcium and phosphate repeated frequently, fluid balance and cardiac monitoring for high-risk patients ([[tool.ecg-12-lead|ECG]]).',
              'Hyperkalemia is treated as for any cause. Severe or refractory cases with kidney injury may need [[proc.hemodialysis|dialysis]]; this is coordinated with oncology, nephrology and critical care.',
            ],
          },
        ],
        activity: {
          id: 'tool.lab-explorer',
          prompt:
            'Look up potassium, phosphate and calcium. For each, read the "high" or "low" mechanisms and find the tumor lysis entry. Then read the potassium interferences section and explain how a hemolysed sample could mimic this pattern for one value.',
        },
        checks: [
          check(`${EMERGENCIES}.tumor-lysis-syndrome`, 1, 'Tumor lysis syndrome', 'interpretation', 2,
            'Which electrolyte pattern fits tumor lysis syndrome?',
            [
              'Low potassium, low phosphate, high calcium',
              'High potassium, high phosphate, high uric acid, low calcium',
              'Low sodium, low potassium, high bicarbonate',
              'High calcium, high sodium, low uric acid',
            ],
            1,
            'Dying cells release potassium, phosphate and nucleic acids (metabolized to uric acid); phosphate binds calcium, lowering it. High calcium is a feature of myeloma and some solid cancers, not tumor lysis.',
            ['cond.tumor-lysis-syndrome', 'lab.phosphate', 'lab.potassium'], [TLS]),
          check(`${EMERGENCIES}.tumor-lysis-syndrome`, 2, 'Tumor lysis syndrome', 'safety', 3,
            'Before rasburicase is given, which condition should be considered because the drug can cause severe hemolysis in it?',
            [
              'Hereditary hemochromatosis',
              'Iron deficiency',
              'G6PD deficiency',
              'Von Willebrand disease',
            ],
            2,
            'Rasburicase generates hydrogen peroxide as it breaks down uric acid; red cells lacking G6PD cannot handle the oxidant stress, causing hemolysis and methemoglobinemia.',
            ['cond.g6pd-deficiency', 'cond.tumor-lysis-syndrome'], [TLS]),
          check(`${EMERGENCIES}.tumor-lysis-syndrome`, 3, 'Tumor lysis syndrome', 'decision', 2,
            'A patient with high-grade lymphoma and a high white count is about to start chemotherapy. What is the key preventive approach?',
            [
              'Restrict fluids to protect the heart',
              'Assess risk, give intravenous hydration and a uric acid-lowering drug, and monitor electrolytes frequently',
              'Give potassium supplements in advance',
              'Delay monitoring until symptoms appear',
            ],
            1,
            'Hydration keeps urine flowing, uric acid-lowering drugs prevent crystal kidney injury, and frequent bloods catch electrolyte changes before arrhythmia or seizure. Waiting for symptoms is too late.',
            ['cond.tumor-lysis-syndrome', 'cond.acute-kidney-injury', 'panel.bmp'], [TLS]),
        ],
        summary: [
          'Tumor lysis: high potassium, phosphate and uric acid with low calcium, risking kidney injury, arrhythmia and seizures.',
          'Highest risk: bulky, fast-growing lymphomas and leukemias at the start of treatment.',
          'Prevent with risk assessment, hydration, uric acid-lowering drugs and frequent monitoring; check G6PD risk before rasburicase.',
        ],
      },
    ],
  },

  // ─── Course 6: Transfusion, anticoagulation and blood across the body ─────
  {
    id: TREATMENT,
    system: 'hematology-labs',
    title: 'Transfusion, anticoagulation and blood across the body',
    summary:
      'How blood products and anticoagulants are used safely, how venous thrombosis is prevented, and how blood results change when the kidney, liver, gut or marrow fail. The last lesson puts the module together in a patient with several failing organs.',
    audience:
      'Nurses, paramedics, medical students and doctors who give products and anticoagulants or interpret blood results in complex patients. Assumes the earlier courses of this module. Doses and thresholds follow local protocol.',
    level: 'advanced',
    prerequisites: ['hematology-labs.course.assessment', 'hematology-labs.course.common-conditions', 'hematology-labs.course.emergencies'],
    sources: [AABB_MANUAL, RBC_AABB, PLT_AABB, OAC_BLEED, VTE_ASH, VTE_CHEST, HIT_ASH, KDIGO_CKD, FEBRILE_NEUTROPENIA, TIETZ, OPENSTAX],
    review: 'draft',
    lessons: [
      // 1 ─ blood products
      {
        id: `${TREATMENT}.blood-products`,
        title: 'Blood products and what each is for',
        objectives: [
          'Match each blood component to what it replaces and its main uses.',
          'Explain how storage conditions shape the risks of each component.',
          'Describe the restrictive approach to red cell transfusion and why thresholds are not the whole decision.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'One donation, several products',
            body: [
              'A whole-blood donation is usually separated into components, so each patient gets only what they need and each part is stored in the best conditions. The full set: red cells, platelets, plasma and cryoprecipitate, plus manufactured factor concentrates.',
              'Every component is a biological product from a donor: it carries risks of reactions, infection (now rare in screened supplies) and immune effects, and is a limited resource.',
            ],
          },
          {
            title: 'The components',
            body: [
              '[[drug.packed-red-blood-cells|Red cell concentrate]]: restores oxygen-carrying capacity in symptomatic anemia or bleeding. Stored refrigerated for weeks.',
              '[[drug.platelet-concentrate|Platelets]]: prevent or treat bleeding from low or poorly functioning platelets. Stored at room temperature with agitation for only days, which is why bacterial contamination is a bigger risk than with other components.',
              '[[drug.plasma-and-cryoprecipitate|Plasma]]: replaces multiple clotting factors in bleeding with complex deficiency (for example massive transfusion). Cryoprecipitate is a concentrate of fibrinogen, factor VIII, von Willebrand factor and factor XIII, used mainly to raise fibrinogen. Both are stored frozen.',
              'Manufactured concentrates: [[drug.clotting-factor-concentrates|clotting factor concentrates]] for [[cond.hemophilia|hemophilia]] and [[cond.von-willebrand-disease|von Willebrand disease]], and [[drug.prothrombin-complex-concentrate|prothrombin complex concentrate]] for warfarin reversal.',
              'Special processing: leukoreduction (fewer white cells, fewer febrile reactions), irradiation (prevents transfusion-associated graft-versus-host disease in at-risk recipients, such as after [[proc.stem-cell-transplant|stem cell transplant]]) and washing for some recurrent reactions.',
            ],
          },
          {
            title: 'When to give red cells',
            body: [
              'The 2023 AABB international guideline recommends a restrictive approach for most stable hospitalized adults, transfusing at a [[lab.hemoglobin|hemoglobin]] around 7 g/dL, with somewhat higher thresholds suggested for some groups such as cardiac or orthopedic surgery and pre-existing cardiovascular disease.',
              'Thresholds are a guide, not a trigger: symptoms, ongoing bleeding, the speed of the fall and the patient\'s heart and lungs all matter. Active major bleeding follows a different logic ([[proc.massive-transfusion|massive transfusion]]).',
              'A stable patient with [[cond.iron-deficiency-anemia|iron deficiency]] or [[cond.megaloblastic-anemia|vitamin deficiency]] usually needs the missing nutrient rather than transfusion.',
              'Platelet and plasma thresholds depend on the situation (prophylaxis, procedures, bleeding) and differ between guidelines; the 2025 AABB/ICTMG guideline covers platelets. Giving plasma only to correct a mildly raised INR before a minor procedure is generally discouraged.',
            ],
          },
        ],
        activity: {
          id: 'tool.blood-typing-trainer',
          prompt:
            'In compatibility mode, fill the matrix for red cells, plasma and platelets for a synthetic group A RhD-negative recipient. Explain why the compatible plasma groups are the reverse of the compatible red cell groups.',
        },
        checks: [
          check(`${TREATMENT}.blood-products`, 1, 'Blood products', 'recall', 1,
            'A bleeding patient has a very low fibrinogen. Which component is used mainly to raise fibrinogen?',
            [
              'Red cell concentrate',
              'Platelet concentrate',
              'Albumin',
              'Cryoprecipitate',
            ],
            3,
            'Cryoprecipitate concentrates fibrinogen (with factor VIII, von Willebrand factor and factor XIII) in a small volume; fibrinogen concentrate is an alternative in some centers. Plasma contains fibrinogen but in a much lower concentration.',
            ['drug.plasma-and-cryoprecipitate', 'lab.fibrinogen'], [AABB_MANUAL]),
          check(`${TREATMENT}.blood-products`, 2, 'Blood products', 'recall', 2,
            'Why is bacterial contamination a greater concern with platelets than with red cells?',
            [
              'Platelets are stored at room temperature, where bacteria can grow',
              'Platelets are never screened for infection',
              'Platelets come from many more donors than red cells',
              'Platelets are frozen and thawed',
            ],
            0,
            'Platelets lose function if refrigerated, so they are kept at room temperature with agitation for a few days, conditions that let bacteria grow. Red cells are refrigerated and plasma is frozen.',
            ['drug.platelet-concentrate', 'cond.transfusion-reactions'], [AABB_MANUAL]),
          check(`${TREATMENT}.blood-products`, 3, 'Blood products', 'decision', 2,
            'A stable, asymptomatic ward patient with no bleeding and no heart disease has a hemoglobin of 7.8 g/dL. What fits a restrictive approach?',
            [
              'Transfuse two units now to reach the reference interval',
              'Transfuse one unit because any value below the interval needs blood',
              'Do not transfuse for now; find and treat the cause of anemia and reassess',
              'Give plasma instead of red cells',
            ],
            2,
            'For most stable hospitalized adults, restrictive thresholds around 7 g/dL are recommended, and the cause of anemia should be treated. Symptoms, bleeding or cardiovascular disease would change the decision.',
            ['drug.packed-red-blood-cells', 'find.anemia', 'lab.hemoglobin'], [RBC_AABB]),
        ],
        summary: [
          'Red cells carry oxygen; platelets and plasma or cryoprecipitate restore clotting; concentrates replace specific factors.',
          'Storage shapes risk: platelets at room temperature carry the highest bacterial risk.',
          'Red cells: restrictive thresholds for most stable adults, but always judged with symptoms, bleeding and comorbidities.',
        ],
      },

      // 2 ─ safe transfusion
      {
        id: `${TREATMENT}.safe-transfusion`,
        title: 'Safe transfusion from sample to bedside',
        objectives: [
          'Describe each step of the transfusion chain and the error it prevents.',
          'Explain the group and screen, the crossmatch and emergency group O blood.',
          'Carry out bedside checks and monitoring within your role and local policy.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'A chain of checks',
            body: [
              'Safe [[proc.blood-transfusion|blood transfusion]] is a chain: decision and consent, sample, laboratory testing, issue, bedside check, administration and monitoring. Most serious errors happen at the two ends, where people rather than machines do the work.',
              'Consent includes the reason, the expected benefit, the risks and the alternatives, and records any objection, for example on religious grounds.',
            ],
          },
          {
            title: 'The sample',
            body: [
              'The pre-transfusion sample is labeled at the bedside, from the patient\'s identity band and by asking the patient to state their name and date of birth when able. Pre-labeled tubes and batch labeling cause "wrong blood in tube" errors ([[proc.order-of-draw|sample labeling]]).',
              'Many laboratories require two separate samples, or an electronic identification system, before issuing group-specific red cells to a new patient.',
              'A [[lab.type-and-screen|group and screen]] finds the ABO and RhD group and looks for unexpected red cell antibodies. A [[lab.crossmatch|crossmatch]] then confirms compatibility of a specific unit, by serological or electronic methods.',
            ],
          },
          {
            title: 'Groups and emergency blood',
            body: [
              'ABO compatibility for red cells follows the recipient\'s antibodies ([[phys.blood-groups|blood groups]]): group O red cells lack A and B antigens, so they can be given in an emergency before the group is known.',
              'RhD-negative red cells are preferred for people who could become pregnant when the group is unknown, to avoid making anti-D, which can harm a future pregnancy. Local policy sets who receives RhD-positive emergency blood.',
              'Plasma compatibility is the reverse: group AB plasma contains no anti-A or anti-B.',
            ],
          },
          {
            title: 'At the bedside',
            body: [
              'Immediately before starting: check the patient\'s identity (spoken and on the band) against the unit label and the prescription, the unit\'s group, number and expiry, and inspect the bag for leaks, clots or discoloration.',
              'Use a blood administration set with a filter. Do not add medicines to the bag, and do not run blood with fluids such as dextrose or calcium-containing solutions in the same line unless local policy allows; normal saline is the usual compatible fluid.',
              'Record vital signs before, early in the transfusion (severe reactions often begin within the first 15 minutes), and at the end, per policy. Each unit is completed within the time limit local policy sets.',
              'Any new symptom: stop and follow the [[cond.transfusion-reactions|transfusion reaction]] steps. Role limits apply: who may check, start or monitor a transfusion is set by local policy and training.',
            ],
          },
        ],
        activity: {
          id: 'tool.blood-typing-trainer',
          prompt:
            'Work out the ABO and RhD group from the agglutination wells, then complete the bedside identity check as an ordered list. Note which step would have caught a "wrong blood in tube" error.',
        },
        checks: [
          check(`${TREATMENT}.safe-transfusion`, 1, 'Safe transfusion', 'safety', 1,
            'Which practice causes "wrong blood in tube" errors?',
            [
              'Labeling the tube at the bedside from the identity band',
              'Asking the patient to state their name and date of birth',
              'Using an electronic identification system',
              'Pre-labeling tubes before going to the patient',
            ],
            3,
            'Pre-labeled or batch-labeled tubes can be filled from the wrong patient. Labeling at the bedside after positive identification prevents this, and the other options are safeguards.',
            ['proc.order-of-draw', 'proc.blood-transfusion', 'lab.type-and-screen'], [AABB_MANUAL, SAMPLING]),
          check(`${TREATMENT}.safe-transfusion`, 2, 'Safe transfusion', 'recall', 2,
            'Why can group O red cells be given in an emergency before the recipient\'s group is known?',
            [
              'Group O red cells lack A and B antigens, so the recipient\'s anti-A or anti-B has nothing to attack',
              'Group O red cells contain no antibodies in their plasma',
              'Group O red cells are RhD-positive in every case',
              'Group O is the rarest group and is reserved for emergencies',
            ],
            0,
            'Compatibility of red cells depends on the antigens on the donor cells and the antibodies in the recipient. Group O cells carry neither A nor B, so they avoid ABO hemolysis. RhD status is a separate choice.',
            ['phys.blood-groups', 'drug.packed-red-blood-cells', 'tool.blood-typing-trainer'], [AABB_MANUAL]),
          check(`${TREATMENT}.safe-transfusion`, 3, 'Safe transfusion', 'decision', 2,
            'A unit of red cells is due to start. Which fluid is usually considered compatible to run in the same line?',
            [
              '5% dextrose',
              'A calcium-containing solution',
              '0.9% sodium chloride',
              'The patient\'s intravenous antibiotic',
            ],
            2,
            'Dextrose can damage red cells and calcium can trigger clotting of citrated blood; drugs are never added to blood. Normal saline is the usual compatible fluid, per local policy.',
            ['proc.blood-transfusion', 'dev.rapid-infuser'], [AABB_MANUAL]),
        ],
        summary: [
          'Most serious transfusion errors are identification errors at sampling or at the bedside.',
          'Group and screen finds the group and antibodies; crossmatch confirms a specific unit; emergency red cells are group O.',
          'Bedside: check identity against the unit, use a filtered set and compatible fluid, and watch closely early on.',
        ],
      },

      // 3 ─ anticoagulants, monitoring and reversal
      {
        id: `${TREATMENT}.anticoagulants-monitoring-reversal`,
        title: 'Anticoagulants, monitoring and reversal',
        objectives: [
          'Name the main anticoagulant classes, where each acts in the cascade and how each is monitored.',
          'Identify the patient factors that raise bleeding risk on anticoagulants.',
          'Explain the reversal options for each class as concepts.',
        ],
        minutes: 13,
        sections: [
          {
            title: 'Where each drug acts',
            body: [
              'Unfractionated [[heparin]] boosts antithrombin, which inhibits thrombin and factor Xa ([[phys.natural-anticoagulants|natural anticoagulants]]). Low-molecular-weight heparin ([[enoxaparin]]) acts mainly on factor Xa.',
              '[[warfarin|Warfarin]] (a vitamin K antagonist) stops the liver from making working factors II, VII, IX and X, and proteins C and S. Its full effect takes days.',
              'Direct oral anticoagulants block one factor directly: [[apixaban]], rivaroxaban and edoxaban inhibit factor Xa; dabigatran inhibits thrombin.',
              'Antiplatelet drugs ([[aspirin]], [[clopidogrel]], [[ticagrelor]]) act on [[phys.primary-hemostasis|platelet plug formation]] instead and are not anticoagulants, though they also raise bleeding risk.',
            ],
          },
          {
            title: 'Monitoring',
            body: [
              'Unfractionated heparin: [[lab.aptt|aPTT]] or [[lab.anti-xa|anti-Xa level]], with frequent checks and a [[lab.platelet-count|platelet count]] to watch for [[cond.heparin-induced-thrombocytopenia|heparin-induced thrombocytopenia]].',
              'Warfarin: [[lab.pt-inr|INR]]. Many drugs, illness, alcohol and changes in vitamin K intake move the INR, so it is checked regularly and after any change.',
              'Low-molecular-weight heparin and direct oral anticoagulants are usually given without routine level checks, but kidney function ([[lab.creatinine|creatinine]], [[lab.egfr|eGFR]]), weight and interacting drugs determine whether a dose suits the patient; this is checked when they start and periodically.',
              'Anti-Xa levels for low-molecular-weight heparin are used in selected groups, such as kidney impairment, pregnancy or extremes of weight, under local policy.',
            ],
          },
          {
            title: 'Bleeding risk',
            body: [
              'Risk rises with older age, previous bleeding, kidney or liver disease, low platelets, uncontrolled high blood pressure, alcohol misuse, falls and combinations of antithrombotic drugs (for example an anticoagulant plus antiplatelets).',
              'Signs that need prompt review: black stools, blood in urine, a severe headache or any fall with a head injury, and unexplained bruising ([[find.abnormal-bleeding|abnormal bleeding]]).',
              'Education and adherence matter: missed doses raise clot risk; doubled doses raise bleeding risk.',
            ],
          },
          {
            title: 'Reversal at a glance',
            body: [
              'Warfarin: [[drug.vitamin-k|vitamin K]], with [[drug.prothrombin-complex-concentrate|prothrombin complex concentrate]] for major bleeding. Heparin: [[protamine]] (partial for low-molecular-weight heparin).',
              'Dabigatran: idarucizumab. Factor Xa inhibitors: andexanet alfa where available, or prothrombin complex concentrate; practice varies.',
              'Reversal is chosen by severity, site and timing ([[proc.anticoagulant-reversal]], [[cond.anticoagulant-associated-bleeding]]), and always weighed against the clotting risk that made the patient need an anticoagulant.',
            ],
          },
        ],
        activity: {
          id: 'tool.coagulation-cascade-lab',
          prompt:
            'Apply each drug class in turn: heparin, a vitamin K antagonist, a direct factor Xa inhibitor, a thrombin inhibitor and an antiplatelet. For each, note which steps dim and which test (PT, aPTT, platelet count) moves or stays normal.',
        },
        checks: [
          check(`${TREATMENT}.anticoagulants-monitoring-reversal`, 1, 'Anticoagulants', 'recall', 1,
            'Which test is used to monitor warfarin?',
            [
              'aPTT',
              'INR',
              'D-dimer',
              'Platelet count',
            ],
            1,
            'Warfarin lowers the vitamin K-dependent factors, which prolongs the prothrombin time, reported as the INR to standardize between laboratories. The aPTT is used mainly for unfractionated heparin.',
            ['lab.pt-inr', 'warfarin'], [TIETZ]),
          check(`${TREATMENT}.anticoagulants-monitoring-reversal`, 2, 'Anticoagulants', 'safety', 2,
            'A patient on a direct oral anticoagulant develops acute kidney injury. Why does this matter?',
            [
              'Kidney injury makes the drug ineffective',
              'It has no effect on direct oral anticoagulants',
              'Kidney injury causes the drug to switch to a different mechanism',
              'Several of these drugs are cleared partly by the kidney, so levels and bleeding risk can rise',
            ],
            3,
            'Reduced kidney clearance can raise drug levels, especially for dabigatran, so dosing is reviewed when kidney function changes. This is why creatinine and eGFR are checked when starting and periodically.',
            ['cond.acute-kidney-injury', 'lab.egfr', 'cond.anticoagulant-associated-bleeding'], [OAC_BLEED, KDIGO_CKD]),
          check(`${TREATMENT}.anticoagulants-monitoring-reversal`, 3, 'Anticoagulants', 'interpretation', 2,
            'A patient on unfractionated heparin has a platelet count that has halved over the past few days. Which possibility must be considered?',
            [
              'Heparin-induced thrombocytopenia',
              'Warfarin overdose',
              'Iron deficiency',
              'Vitamin K deficiency',
            ],
            0,
            'A fall in platelets during heparin therapy, especially 5–10 days in, raises concern for HIT, which carries a high risk of thrombosis. Platelet counts are monitored on heparin for this reason.',
            ['cond.heparin-induced-thrombocytopenia', 'heparin', 'lab.platelet-count'], [HIT_ASH]),
        ],
        summary: [
          'Heparins work through antithrombin; warfarin blocks vitamin K-dependent factor production; direct oral anticoagulants block factor Xa or thrombin.',
          'Monitoring: aPTT or anti-Xa for heparin, INR for warfarin, kidney function and platelets for all.',
          'Reversal is class-specific and always weighed against the clot risk.',
        ],
      },

      // 4 ─ preventing VTE
      {
        id: `${TREATMENT}.preventing-vte`,
        title: 'Preventing venous thromboembolism',
        objectives: [
          'Explain why hospital patients are at risk of venous thromboembolism.',
          'Describe risk assessment and the balance of clot and bleeding risk.',
          'Compare mechanical and drug prophylaxis and their contraindications.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Why hospitals cause clots',
            body: [
              'Venous thromboembolism (VTE) means [[cond.deep-vein-thrombosis|deep vein thrombosis]] and [[pulmonary-embolism|pulmonary embolism]]. Many cases are linked to a recent hospital stay or surgery.',
              'Hospital patients meet all of [[phys.virchow-triad|Virchow\'s triad]]: immobility, vessel injury from surgery or lines, and inflammation, cancer or dehydration that make blood clot more easily.',
            ],
          },
          {
            title: 'Assess both risks',
            body: [
              'Every admitted adult has a [[proc.vte-prophylaxis|VTE prophylaxis]] assessment on admission and when their condition changes, using the tool their hospital has adopted.',
              'Clot risk rises with major surgery (especially hip, knee and cancer surgery), reduced mobility, previous VTE, active cancer, obesity, pregnancy or recent birth, estrogen therapy and acute illness such as [[cond.sepsis|sepsis]].',
              'Bleeding risk comes from active bleeding, low platelets, recent brain or spinal surgery, severe liver disease, uncontrolled high blood pressure and current anticoagulants.',
              'The decision balances the two; it is reviewed, not set once.',
            ],
          },
          {
            title: 'Options',
            body: [
              'Mobilize early and avoid dehydration: useful for everyone, but not enough on its own for higher-risk patients.',
              'Drug prophylaxis: low-molecular-weight heparin ([[enoxaparin]]) is common; unfractionated [[heparin]] is used, for example, in severe kidney impairment; direct oral anticoagulants are used after some orthopedic operations. Choice and dose follow local protocol and kidney function.',
              'Mechanical prophylaxis: intermittent pneumatic compression devices, used when drugs are contraindicated or alongside them in some groups. Avoid them on a leg with suspected DVT, severe peripheral arterial disease or skin injury.',
              'Some patients continue prophylaxis after discharge, for example after major orthopedic or cancer surgery. Guidelines differ on details.',
            ],
          },
          {
            title: 'Safety points',
            body: [
              'Watch the [[lab.platelet-count|platelet count]] on heparins, because of [[cond.heparin-induced-thrombocytopenia|heparin-induced thrombocytopenia]].',
              'Spinal and epidural procedures need careful timing around anticoagulant doses because of the risk of a spinal hematoma; anesthesia and local policy set the intervals.',
              'Misconception: "prophylaxis is a lower dose of treatment, so it is risk-free." Any anticoagulant can cause bleeding.',
            ],
          },
        ],
        checks: [
          check(`${TREATMENT}.preventing-vte`, 1, 'Thrombosis prevention', 'decision', 2,
            'A patient admitted after an intracranial hemorrhage is immobile and at high clot risk. Drug prophylaxis is currently contraindicated. What option fits?',
            [
              'Full-dose anticoagulation',
              'No prophylaxis of any kind',
              'Aspirin as a substitute for anticoagulation',
              'Mechanical prophylaxis with intermittent pneumatic compression, reviewed as bleeding risk changes',
            ],
            3,
            'Mechanical methods reduce stasis without adding bleeding risk and are used when drugs are contraindicated. The decision is reviewed, and drug prophylaxis may start once specialists judge the bleeding risk acceptable.',
            ['proc.vte-prophylaxis', 'cond.deep-vein-thrombosis'], [VTE_CHEST, OPENSTAX]),
          check(`${TREATMENT}.preventing-vte`, 2, 'Thrombosis prevention', 'recall', 1,
            'Which parts of Virchow\'s triad does a postoperative patient in bed often have?',
            [
              'Stasis, vessel injury and increased clotting tendency',
              'Only stasis',
              'Only increased clotting tendency',
              'None, if the operation went well',
            ],
            0,
            'Immobility causes stasis, surgery and lines injure vessels, and the inflammatory response increases clotting tendency, so postoperative patients can have all three.',
            ['phys.virchow-triad', 'proc.vte-prophylaxis'], [OPENSTAX]),
          check(`${TREATMENT}.preventing-vte`, 3, 'Thrombosis prevention', 'safety', 2,
            'A patient on low-molecular-weight heparin prophylaxis has a platelet count that has fallen by 60% since day 1, on day 8. What should happen?',
            [
              'Continue and recheck next week',
              'Treat as possible heparin-induced thrombocytopenia and seek urgent senior advice before further heparin',
              'Double the heparin dose',
              'Transfuse platelets routinely',
            ],
            1,
            'A large fall at this timing on any heparin suggests HIT, a prothrombotic emergency; heparin is stopped and a non-heparin anticoagulant considered under specialist advice. Routine platelet transfusion is avoided.',
            ['cond.heparin-induced-thrombocytopenia', 'enoxaparin', 'lab.platelet-count'], [HIT_ASH]),
        ],
        summary: [
          'Hospital patients often have all of Virchow\'s triad; assess both clot and bleeding risk on admission and when things change.',
          'Drug prophylaxis is common; mechanical methods are used when drugs are contraindicated or alongside them.',
          'Watch platelets on heparin and time spinal procedures carefully.',
        ],
      },

      // 5 ─ kidney, liver and gut
      {
        id: `${TREATMENT}.kidney-liver-gut`,
        title: 'Blood and the kidney, liver and gut',
        objectives: [
          'Explain how kidney disease causes anemia and changes bleeding and drug handling.',
          'Explain why liver disease prolongs clotting tests but does not reliably protect against clots.',
          'Link gut disease to iron, vitamin B12 and folate deficiency and to blood loss.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'The kidney',
            body: [
              'The [[anat.kidneys|kidneys]] make erythropoietin, the hormone that drives red cell production ([[phys.erythropoiesis|erythropoiesis]]). In [[cond.chronic-kidney-disease|chronic kidney disease]] erythropoietin is low, so a normocytic anemia develops; iron deficiency and inflammation often add to it.',
              'Treatment combines iron and, in selected patients, [[drug.erythropoiesis-stimulating-agents|erythropoiesis-stimulating agents]], with hemoglobin targets kept moderate because higher targets have been linked to harm. KDIGO guidance covers this.',
              'Uremia impairs platelet function, so bleeding time is prolonged even with a normal platelet count. Many anticoagulants accumulate in kidney failure.',
              'Blood disorders also damage the kidney: myeloma, hemolysis, [[cond.tumor-lysis-syndrome|tumor lysis]] and thrombotic microangiopathies ([[cond.thrombotic-thrombocytopenic-purpura|TTP]], hemolytic uremic syndrome).',
            ],
          },
          {
            title: 'The liver',
            body: [
              'The [[anat.liver|liver]] makes most clotting factors and natural anticoagulants, and thrombopoietin, which drives platelet production. [[cond.cirrhosis|Cirrhosis]] lowers both pro- and anticoagulant proteins.',
              'The [[lab.pt-inr|INR]] rises, but it measures only the procoagulant side. Hemostasis is "rebalanced": patients can bleed and clot. A raised INR in cirrhosis does not protect against [[cond.deep-vein-thrombosis|DVT]] or portal vein thrombosis, and correcting it with plasma before minor procedures is generally not helpful.',
              '[[cond.portal-hypertension|Portal hypertension]] enlarges the spleen, which pools platelets and lowers the count ([[find.thrombocytopenia|thrombocytopenia]]).',
              'Blocked bile flow reduces vitamin K absorption; here the INR improves with [[drug.vitamin-k|vitamin K]]. In synthetic liver failure it does not, which helps tell the two apart.',
            ],
          },
          {
            title: 'The gut',
            body: [
              'The duodenum absorbs iron; the terminal ileum absorbs vitamin B12 bound to intrinsic factor from the stomach; folate is absorbed in the upper small bowel ([[phys.iron-metabolism]], [[phys.b12-and-folate-metabolism]]).',
              '[[cond.celiac-disease|Celiac disease]], gastric or bowel surgery and inflammatory bowel disease can cause one or more deficiencies.',
              'Slow bleeding from the gut is a leading cause of [[cond.iron-deficiency-anemia|iron deficiency]]. Acute [[cond.upper-gi-bleeding|upper gastrointestinal bleeding]] can raise the [[lab.bun|urea]] as blood proteins are digested and absorbed.',
              'The gut is also where many bleeds on anticoagulants first appear (black stools), so bowel symptoms in an anticoagulated patient need attention.',
            ],
          },
        ],
        activity: {
          id: 'tool.lab-explorer',
          prompt:
            'Open PT/INR and read the context and limitations sections. Then open hemoglobin and find the kidney and gut causes of a low value. Write one sentence on why the INR alone misjudges bleeding risk in cirrhosis.',
        },
        checks: [
          check(`${TREATMENT}.kidney-liver-gut`, 1, 'Multisystem', 'recall', 1,
            'Why does chronic kidney disease cause anemia?',
            [
              'The kidneys destroy red cells',
              'The kidneys make too much hepcidin',
              'The kidneys make less erythropoietin, the hormone that drives red cell production',
              'Dialysis removes iron from red cells',
            ],
            2,
            'Damaged kidneys produce less erythropoietin, so the marrow is under-stimulated; iron deficiency and inflammation often add to the anemia. Hepcidin is made by the liver.',
            ['cond.chronic-kidney-disease', 'phys.erythropoiesis', 'drug.erythropoiesis-stimulating-agents'], [KDIGO_CKD, OPENSTAX]),
          check(`${TREATMENT}.kidney-liver-gut`, 2, 'Multisystem', 'interpretation', 3,
            'A patient with cirrhosis has a raised INR and develops a deep vein thrombosis. How is this possible?',
            [
              'Liver disease lowers natural anticoagulants as well as clotting factors, so hemostasis is rebalanced and clots can still form',
              'The INR must be a laboratory error',
              'Cirrhosis always causes a hypercoagulable state with a normal INR',
              'The DVT must be caused by heparin',
            ],
            0,
            'The INR reflects only procoagulant factors; proteins C and S and antithrombin are also low in cirrhosis. A raised INR does not mean the patient is protected from thrombosis.',
            ['cond.cirrhosis', 'lab.pt-inr', 'phys.natural-anticoagulants'], [TIETZ]),
          check(`${TREATMENT}.kidney-liver-gut`, 3, 'Multisystem', 'interpretation', 2,
            'A patient with prolonged obstructive jaundice has a raised INR that corrects after intravenous vitamin K. What does this suggest?',
            [
              'Severe failure of liver synthetic function',
              'Disseminated intravascular coagulation',
              'Hemophilia A',
              'Vitamin K malabsorption from blocked bile flow, with liver synthesis still working',
            ],
            3,
            'Bile is needed to absorb fat-soluble vitamin K; when vitamin K is given intravenously, a working liver makes factors again and the INR corrects. In synthetic failure it would not.',
            ['drug.vitamin-k', 'lab.pt-inr', 'phys.bile-and-enterohepatic-circulation'], [TIETZ]),
        ],
        summary: [
          'Kidney failure: low erythropoietin anemia, platelet dysfunction and drug accumulation.',
          'Liver failure: raised INR with rebalanced hemostasis, low platelets from a large spleen; vitamin K corrects only malabsorption.',
          'Gut disease: iron, B12 and folate malabsorption and blood loss.',
        ],
      },

      // 6 ─ marrow failure, chemo and infection
      {
        id: `${TREATMENT}.marrow-failure-and-infection`,
        title: 'Bone marrow failure, chemotherapy and infection risk',
        objectives: [
          'Explain how marrow failure lowers each cell line and what each low count risks.',
          'Recognize febrile neutropenia and start the response within scope.',
          'Describe supportive care in marrow failure, including transfusion and special product requirements.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'When the marrow stops',
            body: [
              'The [[anat.bone-marrow|bone marrow]] can fail because it is empty ([[cond.aplastic-anemia|aplastic anemia]]), replaced (leukemia, myeloma, metastatic cancer, fibrosis), suppressed (chemotherapy, radiation, some drugs, viral infection) or short of nutrients (B12, folate).',
              'The result is [[find.pancytopenia|pancytopenia]]: anemia (tiredness, breathlessness), neutropenia (infection) and thrombocytopenia (bleeding). A low [[lab.reticulocyte-count|reticulocyte count]] confirms underproduction; [[proc.bone-marrow-biopsy|marrow examination]] often finds the cause.',
              'After most chemotherapy, counts fall to a low point (the nadir), often around one to two weeks after treatment, then recover; timing varies by regimen.',
            ],
          },
          {
            title: 'Neutropenia and infection',
            body: [
              '[[find.neutropenia|Neutropenia]] is a low [[lab.absolute-neutrophil-count|absolute neutrophil count]]; the lower and longer it is, the higher the infection risk.',
              'Without neutrophils, the usual signs of infection (pus, consolidation, a raised white count) may be absent. Fever may be the only sign, and patients can deteriorate quickly into [[cond.sepsis|sepsis]].',
              '[[cond.febrile-neutropenia|Febrile neutropenia]] is a medical emergency: assess, take [[lab.blood-culture|blood cultures]] and start broad empirical antibiotics promptly per local pathway, without waiting for the count. The IDSA guideline sets out the approach.',
              'Prevention: hand hygiene, line care, food safety advice and, for some regimens, preventive medicines or growth factors chosen by the oncology team.',
            ],
          },
          {
            title: 'Supportive care',
            body: [
              'Red cells and platelets are given to treat symptoms and prevent bleeding, using thresholds set by guidelines and the treating team ([[drug.packed-red-blood-cells]], [[drug.platelet-concentrate]]).',
              'Irradiated components are needed after [[proc.stem-cell-transplant|stem cell transplant]] and with some treatments to prevent transfusion-associated graft-versus-host disease. The blood bank needs to know these requirements.',
              'Stem cell transplant replaces the marrow. Risks include prolonged neutropenia, infection, graft-versus-host disease (donor immune cells attacking the recipient) and organ toxicity.',
              'Misconception: "a normal temperature means no infection." Corticosteroids, paracetamol and neutropenia itself can blunt fever; a patient who looks unwell needs assessment anyway.',
            ],
          },
        ],
        activity: {
          id: 'tool.cbc-smear-trainer',
          prompt:
            'Open the pancytopenia case. Calculate or read the absolute neutrophil count, check the reticulocyte count and decide which next tests would separate marrow failure from nutritional deficiency.',
        },
        checks: [
          check(`${TREATMENT}.marrow-failure-and-infection`, 1, 'Marrow failure', 'safety', 1,
            'A patient 10 days after chemotherapy has a fever and feels unwell. The blood count is not back yet. What should happen?',
            [
              'Wait for the neutrophil count before giving antibiotics',
              'Give paracetamol and review in the morning',
              'Treat as possible febrile neutropenia: assess, take cultures and start prompt empirical antibiotics per pathway',
              'Advise the patient to return if the fever persists for three days',
            ],
            2,
            'Neutropenia is likely at this point after chemotherapy, and deterioration can be rapid. Antibiotics are started promptly per the local pathway, without waiting for the count.',
            ['cond.febrile-neutropenia', 'lab.blood-culture', 'cond.sepsis'], [FEBRILE_NEUTROPENIA]),
          check(`${TREATMENT}.marrow-failure-and-infection`, 2, 'Marrow failure', 'interpretation', 2,
            'Pancytopenia with a very low reticulocyte count points to which mechanism?',
            [
              'Peripheral destruction with a strong marrow response',
              'Bleeding with a strong marrow response',
              'Spurious results from a clotted sample',
              'Reduced production by the bone marrow',
            ],
            3,
            'A low reticulocyte count means the marrow is not responding, so the cause is underproduction (aplasia, infiltration, suppression or deficiency). Destruction or bleeding would usually raise reticulocytes.',
            ['find.pancytopenia', 'lab.reticulocyte-count', 'cond.aplastic-anemia'], [TIETZ]),
          check(`${TREATMENT}.marrow-failure-and-infection`, 3, 'Marrow failure', 'recall', 2,
            'Why do recipients of stem cell transplants often need irradiated blood components?',
            [
              'To prevent transfusion-associated graft-versus-host disease from donor lymphocytes',
              'To kill viruses in plasma',
              'To make the components last longer',
              'To remove the ABO antigens',
            ],
            0,
            'Irradiation stops donor lymphocytes from dividing, so they cannot attack an immunosuppressed recipient. It does not sterilize the product or change its blood group.',
            ['proc.stem-cell-transplant', 'drug.packed-red-blood-cells', 'cond.transfusion-reactions'], [AABB_MANUAL]),
        ],
        summary: [
          'Marrow failure lowers all lines with a low reticulocyte count; the causes are empty, replaced, suppressed or deficient marrow.',
          'Fever with possible neutropenia is an emergency: cultures and prompt empirical antibiotics.',
          'Supportive care includes transfusion and, for some patients, irradiated components.',
        ],
      },

      // 7 ─ integration
      {
        id: `${TREATMENT}.multisystem-patient`,
        title: 'Putting it together: blood results in a multisystem patient',
        objectives: [
          'Apply a stepwise approach to blood results in a patient with several organ problems.',
          'Separate true changes from dilution, sampling and timing effects.',
          'Build a differential for falling platelets and abnormal clotting tests in an intensive care patient.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'The patient',
            body: [
              'A 67-year-old is in intensive care on day 6 with [[cond.sepsis|sepsis]] from a chest infection, [[cond.acute-kidney-injury|acute kidney injury]] and a central line. He receives unfractionated heparin prophylaxis and has had several liters of intravenous fluid.',
              'Today\'s results: hemoglobin lower than on admission, platelets fallen from normal to well below the interval, INR mildly raised, fibrinogen still within its interval but lower than earlier, D-dimer high and [[lab.creatinine|creatinine]] rising.',
            ],
          },
          {
            title: 'Step 1: is the result real?',
            body: [
              'Check the sample: drawn from a line with fluid running (dilution), hemolysed, clotted or from the wrong patient ([[find.spurious-results|spurious results]]). Platelet clumping can mimic thrombocytopenia.',
              'Fluids dilute the blood: part of a falling hemoglobin after resuscitation is dilution, not bleeding. Compare with fluid balance.',
              'Look at trends, not single values ([[phys.reference-intervals|reference intervals and biological variation]]): a fibrinogen falling within its interval in sepsis may mean consumption.',
            ],
          },
          {
            title: 'Step 2: build the differential',
            body: [
              'Falling platelets in an ICU patient: sepsis itself, [[cond.disseminated-intravascular-coagulation|DIC]], [[cond.heparin-induced-thrombocytopenia|heparin-induced thrombocytopenia]] (on heparin, day 5–10), drug-induced causes, dilution, and less commonly [[cond.thrombotic-thrombocytopenic-purpura|TTP]].',
              'The clotting pattern helps: DIC usually prolongs the PT and lowers fibrinogen; HIT and TTP usually do not. The [[lab.blood-smear|film]] looks for fragments and clumps.',
              'HIT needs a structured clinical probability score and laboratory testing; if suspicion is significant, heparin is stopped and a non-heparin anticoagulant considered while results are awaited, with hematology advice.',
              'The anemia: dilution, frequent blood sampling, bleeding (check the gut and line sites), hemolysis and suppressed production in inflammation ([[cond.anemia-of-chronic-disease|anemia of inflammation]]).',
            ],
          },
          {
            title: 'Step 3: act across the systems',
            body: [
              'Treat the cause: source control and antibiotics for sepsis ([[proc.sepsis-bundle]]).',
              'Kidney: review drugs that accumulate, including anticoagulants and antibiotics, and watch potassium ([[lab.potassium]]).',
              'Blood: transfuse by need and guideline, not to normalize numbers; give products for bleeding or procedures in DIC; review VTE prophylaxis against the new bleeding and clot risks.',
              'Communicate: critical results reach the responsible clinician quickly ([[proc.critical-result-communication|communicating critical results]]), and the plan is documented with who will recheck what and when.',
            ],
          },
        ],
        activity: {
          id: 'tool.lab-explorer',
          prompt:
            'Open the coagulation panel and the platelet count. For each, read the limitations and context sections, then list three non-hematological reasons, from this patient, why a value might change.',
        },
        checks: [
          check(`${TREATMENT}.multisystem-patient`, 1, 'Integration', 'interpretation', 3,
            'A septic ICU patient on unfractionated heparin since day 1 has a platelet fall of more than half on day 7, with a normal PT and normal fibrinogen. Which cause must be actively excluded?',
            [
              'Iron deficiency',
              'Vitamin B12 deficiency',
              'Heparin-induced thrombocytopenia',
              'Hemophilia A',
            ],
            2,
            'The timing on heparin and normal clotting tests (which argue against DIC) make HIT an important possibility. It needs a probability score and testing, and heparin is stopped if suspicion is significant.',
            ['cond.heparin-induced-thrombocytopenia', 'cond.disseminated-intravascular-coagulation', 'cond.sepsis'], [HIT_ASH]),
          check(`${TREATMENT}.multisystem-patient`, 2, 'Integration', 'interpretation', 2,
            'A blood sample taken from an arm with a saline infusion running shows low hemoglobin, low potassium and low creatinine compared with this morning. What is the most likely explanation?',
            [
              'Sudden recovery of kidney function with bleeding',
              'Dilution by the infusion: the sample should be repeated from the other arm',
              'Acute hemolysis',
              'Tumor lysis syndrome',
            ],
            1,
            'Contamination with infusion fluid dilutes everything that the fluid does not contain. Sampling from the opposite arm, or after stopping the infusion per policy, avoids this.',
            ['find.spurious-results', 'proc.venipuncture', 'phys.reference-intervals'], [SAMPLING, TIETZ]),
          check(`${TREATMENT}.multisystem-patient`, 3, 'Integration', 'decision', 2,
            'In a septic patient with DIC who is not bleeding and needs no procedure, what is the usual approach to the abnormal clotting tests?',
            [
              'Give plasma until the INR is normal',
              'Treat the sepsis and monitor; reserve products for bleeding or procedures',
              'Give platelets daily until the count is normal',
              'Start tranexamic acid',
            ],
            1,
            'Products are given for bleeding or before procedures; transfusing to correct numbers in a non-bleeding patient exposes them to risk without clear benefit. Treating the cause is central.',
            ['cond.disseminated-intravascular-coagulation', 'drug.plasma-and-cryoprecipitate', 'proc.sepsis-bundle'], [DIC_ISTH, SSC]),
        ],
        summary: [
          'First ask whether a result is real: dilution, sampling site, hemolysis, clumping and timing.',
          'Use trends and patterns across tests to separate sepsis, DIC, HIT and TTP.',
          'Treat the cause, adjust drugs to the kidneys and liver, give products by need and communicate critical results.',
        ],
      },
    ],
  },
];

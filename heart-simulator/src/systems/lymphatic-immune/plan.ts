import type { ModulePlan } from '@/platform/modules/types';

/**
 * The planned content of the lymphatic-immune module: canonical ids only, no content. Every id is unique across the platform
 * and each concept has exactly one owner (see docs/full-body/AUTHORING_GUIDE.md §1.8).
 */
export const PLAN: ModulePlan = {
  system: 'lymphatic-immune',
  articles: [
    // anatomy — Lymphatic system
    { id: 'anat.lymphatic-vessels', title: 'Lymphatic vessels', kind: 'anatomy', group: 'Lymphatic system' },
    { id: 'anat.thoracic-duct', title: 'Thoracic duct and lymph drainage', kind: 'anatomy', group: 'Lymphatic system' },
    { id: 'anat.lymph-nodes', title: 'Lymph nodes', kind: 'anatomy', group: 'Lymphatic system' },
    { id: 'anat.lymph-node-groups', title: 'Lymph node groups of the head, neck, axilla and groin', kind: 'anatomy', group: 'Lymphatic system' },
    // anatomy — Lymphoid organs
    { id: 'anat.spleen', title: 'Spleen', kind: 'anatomy', group: 'Lymphoid organs' },
    { id: 'anat.thymus', title: 'Thymus', kind: 'anatomy', group: 'Lymphoid organs' },
    { id: 'anat.mucosa-associated-lymphoid-tissue', title: 'Tonsils and mucosa-associated lymphoid tissue', kind: 'anatomy', group: 'Lymphoid organs' },
    { id: 'anat.mucosal-barriers', title: 'Skin and mucosal barriers', kind: 'anatomy', group: 'Lymphoid organs' },
    // anatomy — Immune cells and molecules
    { id: 'anat.phagocytes', title: 'Neutrophils, monocytes and macrophages', kind: 'anatomy', group: 'Immune cells and molecules' },
    { id: 'anat.dendritic-cells', title: 'Dendritic cells', kind: 'anatomy', group: 'Immune cells and molecules' },
    { id: 'anat.mast-cells-basophils-eosinophils', title: 'Mast cells, basophils and eosinophils', kind: 'anatomy', group: 'Immune cells and molecules' },
    { id: 'anat.natural-killer-cells', title: 'Natural killer cells', kind: 'anatomy', group: 'Immune cells and molecules' },
    { id: 'anat.lymphocytes', title: 'T and B lymphocytes', kind: 'anatomy', group: 'Immune cells and molecules' },
    { id: 'anat.antibody-structure', title: 'Antibody structure and classes', kind: 'anatomy', group: 'Immune cells and molecules' },
    // physiology — Innate defense
    { id: 'phys.innate-immunity', title: 'Innate immunity', kind: 'physiology', group: 'Innate defense' },
    { id: 'phys.inflammation', title: 'Acute inflammation', kind: 'physiology', group: 'Innate defense' },
    { id: 'phys.complement-system', title: 'Complement system', kind: 'physiology', group: 'Innate defense' },
    { id: 'phys.cytokines', title: 'Cytokines', kind: 'physiology', group: 'Innate defense' },
    // physiology — Adaptive defense
    { id: 'phys.antigen-presentation', title: 'Antigen presentation and MHC', kind: 'physiology', group: 'Adaptive defense' },
    { id: 'phys.t-cell-responses', title: 'T-cell activation and cell-mediated immunity', kind: 'physiology', group: 'Adaptive defense' },
    { id: 'phys.antibody-response', title: 'B cells and the antibody response', kind: 'physiology', group: 'Adaptive defense' },
    { id: 'phys.immune-memory', title: 'Immune memory and how vaccines work', kind: 'physiology', group: 'Adaptive defense' },
    { id: 'phys.immune-tolerance', title: 'Immune tolerance', kind: 'physiology', group: 'Adaptive defense' },
    // physiology — When immunity harms
    { id: 'phys.hypersensitivity-reactions', title: 'Hypersensitivity reactions (types I to IV)', kind: 'physiology', group: 'When immunity harms' },
    { id: 'phys.host-response-in-sepsis', title: 'The dysregulated host response in sepsis', kind: 'physiology', group: 'When immunity harms' },
    // physiology — Lymph and microbes
    { id: 'phys.lymph-flow', title: 'Lymph formation and flow', kind: 'physiology', group: 'Lymph and microbes' },
    { id: 'phys.antimicrobial-resistance', title: 'How antimicrobial resistance develops', kind: 'physiology', group: 'Lymph and microbes' },
    // finding — Systemic signs
    { id: 'find.fever', title: 'Fever', kind: 'finding', group: 'Systemic signs' },
    { id: 'find.rigors', title: 'Chills and rigors', kind: 'finding', group: 'Systemic signs' },
    { id: 'find.night-sweats', title: 'Night sweats', kind: 'finding', group: 'Systemic signs' },
    { id: 'find.systemic-inflammatory-response', title: 'Systemic inflammatory response', kind: 'finding', group: 'Systemic signs' },
    { id: 'find.fever-of-unknown-origin', title: 'Fever of unknown origin', kind: 'finding', group: 'Systemic signs' },
    // finding — Local signs
    { id: 'find.cardinal-signs-of-inflammation', title: 'Redness, heat, swelling and pain', kind: 'finding', group: 'Local signs' },
    { id: 'find.lymphadenopathy', title: 'Lymphadenopathy', kind: 'finding', group: 'Local signs' },
    { id: 'find.splenomegaly', title: 'Splenomegaly', kind: 'finding', group: 'Local signs' },
    // finding — Blood and antibody results
    { id: 'find.leukocytosis', title: 'Leukocytosis', kind: 'finding', group: 'Blood and antibody results' },
    { id: 'find.lymphopenia', title: 'Lymphopenia', kind: 'finding', group: 'Blood and antibody results' },
    { id: 'find.eosinophilia', title: 'Eosinophilia', kind: 'finding', group: 'Blood and antibody results' },
    { id: 'find.positive-autoantibodies', title: 'Positive autoantibody tests', kind: 'finding', group: 'Blood and antibody results' },
    // finding — Patterns of infection
    { id: 'find.recurrent-infections', title: 'Recurrent infections', kind: 'finding', group: 'Patterns of infection' },
    { id: 'find.opportunistic-infections', title: 'Opportunistic infections', kind: 'finding', group: 'Patterns of infection' },
    // condition — Sepsis
    { id: 'cond.sepsis', title: 'Sepsis', kind: 'condition', group: 'Sepsis' },
    { id: 'cond.septic-shock', title: 'Septic shock', kind: 'condition', group: 'Sepsis' },
    { id: 'cond.febrile-neutropenia', title: 'Febrile neutropenia', kind: 'condition', group: 'Sepsis' },
    { id: 'cond.toxic-shock-syndrome', title: 'Toxic shock syndrome', kind: 'condition', group: 'Sepsis' },
    // condition — Immunodeficiency
    { id: 'cond.hiv', title: 'HIV infection', kind: 'condition', group: 'Immunodeficiency' },
    { id: 'cond.primary-immunodeficiency', title: 'Primary immunodeficiency', kind: 'condition', group: 'Immunodeficiency' },
    { id: 'cond.secondary-immunodeficiency', title: 'Immunosuppression from drugs and disease', kind: 'condition', group: 'Immunodeficiency' },
    { id: 'cond.asplenia', title: 'Asplenia and post-splenectomy infection', kind: 'condition', group: 'Immunodeficiency' },
    // condition — Autoimmunity and transplant
    { id: 'cond.systemic-lupus-erythematosus', title: 'Systemic lupus erythematosus', kind: 'condition', group: 'Autoimmunity and transplant' },
    { id: 'cond.systemic-vasculitis', title: 'Systemic vasculitis', kind: 'condition', group: 'Autoimmunity and transplant' },
    { id: 'cond.sarcoidosis', title: 'Sarcoidosis', kind: 'condition', group: 'Autoimmunity and transplant' },
    // condition — Allergy
    { id: 'cond.allergic-rhinitis', title: 'Allergic rhinitis', kind: 'condition', group: 'Allergy' },
    { id: 'cond.food-allergy', title: 'Food allergy', kind: 'condition', group: 'Allergy' },
    { id: 'cond.drug-allergy', title: 'Drug allergy', kind: 'condition', group: 'Allergy' },
    { id: 'cond.angioedema', title: 'Angioedema', kind: 'condition', group: 'Allergy' },
    { id: 'cond.transplant-rejection', title: 'Transplant rejection', kind: 'condition', group: 'Allergy' },
    { id: 'cond.graft-versus-host-disease', title: 'Graft-versus-host disease', kind: 'condition', group: 'Allergy' },
    { id: 'cond.cytokine-release-syndrome', title: 'Cytokine release syndrome', kind: 'condition', group: 'Allergy' },
    // condition — Lymphatic and splenic disease
    { id: 'cond.lymphedema', title: 'Lymphedema', kind: 'condition', group: 'Lymphatic and splenic disease' },
    { id: 'cond.lymphadenitis', title: 'Lymphadenitis and lymphangitis', kind: 'condition', group: 'Lymphatic and splenic disease' },
    { id: 'cond.splenic-injury', title: 'Splenic injury', kind: 'condition', group: 'Lymphatic and splenic disease' },
    // condition — Infections
    { id: 'cond.influenza', title: 'Influenza', kind: 'condition', group: 'Infections' },
    { id: 'cond.covid-19', title: 'COVID-19', kind: 'condition', group: 'Infections' },
    { id: 'cond.infectious-mononucleosis', title: 'Infectious mononucleosis', kind: 'condition', group: 'Infections' },
    { id: 'cond.malaria', title: 'Malaria', kind: 'condition', group: 'Infections' },
    { id: 'cond.lyme-disease', title: 'Lyme disease', kind: 'condition', group: 'Infections' },
    { id: 'cond.healthcare-associated-infection', title: 'Healthcare-associated infection', kind: 'condition', group: 'Infections' },
    { id: 'cond.multidrug-resistant-organisms', title: 'Multidrug-resistant organisms', kind: 'condition', group: 'Infections' },
    // procedure — Recognising and treating sepsis
    { id: 'proc.sepsis-screening', title: 'Sepsis screening tools', kind: 'procedure', group: 'Recognising and treating sepsis' },
    { id: 'proc.sepsis-bundle', title: 'Initial sepsis care bundle', kind: 'procedure', group: 'Recognising and treating sepsis' },
    { id: 'proc.source-control', title: 'Infection source control', kind: 'procedure', group: 'Recognising and treating sepsis' },
    { id: 'proc.temperature-measurement', title: 'Temperature measurement', kind: 'procedure', group: 'Recognising and treating sepsis' },
    // procedure — Infection prevention
    { id: 'proc.hand-hygiene', title: 'Hand hygiene', kind: 'procedure', group: 'Infection prevention' },
    { id: 'proc.aseptic-technique', title: 'Aseptic technique', kind: 'procedure', group: 'Infection prevention' },
    { id: 'proc.isolation-precautions', title: 'Isolation and transmission-based precautions', kind: 'procedure', group: 'Infection prevention' },
    { id: 'proc.central-line-care', title: 'Central venous catheter insertion and care', kind: 'procedure', group: 'Infection prevention' },
    { id: 'proc.antimicrobial-stewardship', title: 'Antimicrobial stewardship', kind: 'procedure', group: 'Infection prevention' },
    // procedure — Immunisation and allergy
    { id: 'proc.vaccination', title: 'Vaccine administration', kind: 'procedure', group: 'Immunisation and allergy' },
    { id: 'proc.allergy-testing', title: 'Allergy testing', kind: 'procedure', group: 'Immunisation and allergy' },
    { id: 'proc.post-exposure-prophylaxis', title: 'Post-exposure prophylaxis', kind: 'procedure', group: 'Immunisation and allergy' },
    { id: 'proc.hiv-testing', title: 'HIV testing', kind: 'procedure', group: 'Immunisation and allergy' },
    // procedure — Lymphatic and splenic procedures
    { id: 'proc.lymph-node-examination', title: 'Lymph node examination', kind: 'procedure', group: 'Lymphatic and splenic procedures' },
    { id: 'proc.splenectomy', title: 'Splenectomy', kind: 'procedure', group: 'Lymphatic and splenic procedures' },
    { id: 'proc.lymphedema-compression-therapy', title: 'Compression therapy for lymphedema', kind: 'procedure', group: 'Lymphatic and splenic procedures' },
    // device — Equipment
    { id: 'dev.personal-protective-equipment', title: 'Personal protective equipment', kind: 'device', group: 'Equipment' },
    { id: 'dev.epinephrine-autoinjector', title: 'Epinephrine autoinjector', kind: 'device', group: 'Equipment' },
    // drug — Anti-infectives
    { id: 'drug.antibiotic-classes', title: 'Antibiotic classes and principles', kind: 'drug', group: 'Anti-infectives' },
    { id: 'drug.antiretroviral-therapy', title: 'Antiretroviral therapy', kind: 'drug', group: 'Anti-infectives' },
    { id: 'drug.antimalarials', title: 'Antimalarial drugs', kind: 'drug', group: 'Anti-infectives' },
    // drug — Allergy
    { id: 'drug.antihistamines', title: 'Antihistamines', kind: 'drug', group: 'Allergy' },
    // drug — Immunisation and immune modulation
    { id: 'drug.vaccines', title: 'Vaccine types', kind: 'drug', group: 'Immunisation and immune modulation' },
    { id: 'drug.immunosuppressants', title: 'Immunosuppressant drugs', kind: 'drug', group: 'Immunisation and immune modulation' },
    { id: 'drug.monoclonal-antibodies', title: 'Monoclonal antibodies and biologic therapies', kind: 'drug', group: 'Immunisation and immune modulation' },
    { id: 'drug.intravenous-immunoglobulin', title: 'Intravenous immunoglobulin', kind: 'drug', group: 'Immunisation and immune modulation' },
  ],
  tools: [
    {
      id: 'tool.immune-response-timeline',
      title: 'Immune response timeline',
      summary: 'Play an infection forward in time and watch each arm of the immune system switch on, peak and leave memory behind.',
      aliases: ['innate immunity', 'adaptive immunity', 'primary response', 'secondary response', 'inflammation'],
      brief:
        'A scrubbable timeline (hours to weeks) with stacked traces for pathogen load, innate cells, cytokines and fever, T-cell response, IgM and IgG. The learner chooses a scenario (first exposure, re-exposure, vaccinated host, absent spleen, neutropenia, T-cell deficiency) and scrubs or plays; an SVG tissue panel animates which cells are active at that moment and a caption explains what the patient would notice. Compare mode overlays two scenarios to show why memory responses are faster and larger. The curves come from a deterministic pure-TypeScript model with tests and are labeled as illustrative shapes, not measured data. Education only; it does not predict the course of any real infection.',
    },
    {
      id: 'tool.antibody-vaccine-lab',
      title: 'Antibody and vaccine lab',
      summary: 'Schedule vaccine doses and exposures and see how antibody levels and memory build, wane and boost.',
      aliases: ['vaccination', 'booster', 'IgM', 'IgG', 'herd immunity', 'passive immunity'],
      brief:
        'The learner places events on a timeline (primary dose, booster, natural infection, passive antibody such as immunoglobulin) and picks a vaccine type (live attenuated, inactivated, subunit or conjugate, mRNA, toxoid) to read what it contains and how it is presented to the immune system. A chart shows modeled IgM, IgG and memory-cell traces with a shaded illustrative protective band, demonstrating priming, boosting, waning and the difference between active and passive immunity. A second panel shows antibody classes and what each does, and a small population grid illustrates herd protection as coverage changes. The model is pure TypeScript with tests and is qualitative. It must not present a real immunisation schedule, intervals or eligibility advice; learners are pointed to national schedules.',
    },
    {
      id: 'tool.sepsis-screening-trainer',
      title: 'Sepsis screening trainer',
      summary: 'Review synthetic patients\' observations and decide who might have sepsis and what should happen in the first hour.',
      aliases: ['sepsis', 'qSOFA', 'SIRS', 'early warning score', 'lactate', 'sepsis six'],
      brief:
        'Presents a queue of synthetic patients (prehospital, emergency department and ward) with history, vital signs, mental state and a few results. The learner works through teaching versions of screening criteria (systemic inflammatory response, quick SOFA, an aggregate early-warning approach) to see what each catches and misses, then selects first-hour priorities from a fixed list (senior review, cultures before antibiotics, lactate, fluids, antibiotics, source control, urine output monitoring). Feedback explains atypical presentations (older adults, immunosuppression, beta-blockers, no fever) and non-infective mimics. Scoring rules and cases are pure TypeScript with tests. It must display an education-only notice on every screen, must not accept real patient data, and must not give antibiotic choices, doses or fluid volumes.',
    },
  ],
  courses: [
    {
      id: 'lymphatic-immune.course.foundations',
      title: 'Foundations: lymph, lymphoid organs and immune cells',
      lessons: [
        'Barriers: skin and mucosa',
        'Lymph vessels, nodes and lymph flow',
        'The spleen, thymus and mucosal lymphoid tissue',
        'Innate immunity and inflammation',
        'T cells, B cells and antibodies',
        'Memory and how vaccines work',
      ],
    },
    {
      id: 'lymphatic-immune.course.assessment',
      title: 'Assessing infection and immune problems',
      lessons: [
        'The infection history: exposure, travel, contacts and immune status',
        'Temperature, fever patterns and the septic screen',
        'Examining lymph nodes and the spleen',
        'The white cell count and inflammatory markers in context',
        'Cultures, antigen, antibody and molecular tests',
        'Recognising the immunocompromised patient',
      ],
    },
    {
      id: 'lymphatic-immune.course.common-conditions',
      title: 'Common infections and immune conditions',
      lessons: [
        'Influenza, COVID-19 and other viral illness',
        'Glandular fever and swollen glands',
        'Allergic rhinitis, food allergy and drug allergy',
        'HIV infection',
        'Lupus, vasculitis and sarcoidosis',
        'Lymphedema and swollen nodes',
      ],
    },
    {
      id: 'lymphatic-immune.course.emergencies',
      title: 'Immune and infection emergencies',
      lessons: [
        'Sepsis and septic shock',
        'Febrile neutropenia',
        'Anaphylaxis and angioedema',
        'Toxic shock syndrome',
        'The patient without a spleen and fever',
        'Malaria in the returning traveler',
      ],
    },
    {
      id: 'lymphatic-immune.course.diagnostics-and-treatment',
      title: 'Preventing and treating infection',
      lessons: [
        'Hand hygiene, aseptic technique and protective equipment',
        'Isolation precautions',
        'Antibiotic classes and stewardship',
        'Vaccines and post-exposure prophylaxis',
        'Immunosuppressants and biologic therapies',
        'Source control and line care',
      ],
    },
    {
      id: 'lymphatic-immune.course.integration',
      title: 'Immunity and the rest of the body',
      lessons: [
        'Sepsis and the circulation',
        'Sepsis and the lungs, kidneys and brain',
        'Infection and clotting',
        'Autoimmunity across the organ systems',
        'Transplantation and its complications',
        'Diabetes, age, pregnancy and immune defense',
      ],
    },
  ],
  cases: [
    { id: 'lymphatic-immune.case.sepsis-prehospital', title: 'Older adult with fever, confusion and fast breathing at home', focus: 'Suspecting sepsis in the field, pre-alerting and what can start before hospital.' },
    { id: 'lymphatic-immune.case.septic-shock-ed', title: 'Low blood pressure that does not respond to fluids', focus: 'Septic shock: cultures, antibiotics, lactate, vasopressors as a concept and source control.' },
    { id: 'lymphatic-immune.case.neutropenic-fever', title: 'Fever ten days after chemotherapy', focus: 'Febrile neutropenia is an emergency even when the patient looks well.' },
    { id: 'lymphatic-immune.case.anaphylaxis-food', title: 'Wheeze, hives and faintness after a meal', focus: 'Anaphylaxis recognition and intramuscular epinephrine first; observation for a second phase.' },
    { id: 'lymphatic-immune.case.angioedema-ace-inhibitor', title: 'Swollen tongue without a rash', focus: 'Angioedema without hives, airway watchfulness and why allergy drugs may not help.' },
    { id: 'lymphatic-immune.case.asplenic-fever', title: 'Fever in a patient whose spleen was removed', focus: 'Overwhelming post-splenectomy infection and the importance of vaccines and early antibiotics.' },
    { id: 'lymphatic-immune.case.immunocompromised-pneumonia', title: 'Breathless transplant recipient with a dry cough', focus: 'Opportunistic infection, broad thinking and involving the transplant team.' },
    { id: 'lymphatic-immune.case.returning-traveler-fever', title: 'Fever after travel to a malaria-endemic area', focus: 'Fever in a returning traveler is malaria until excluded.' },
    { id: 'lymphatic-immune.case.new-hiv-diagnosis-clinic', title: 'Recurrent infections and weight loss', focus: 'Offering HIV testing, giving a result and starting care.' },
    { id: 'lymphatic-immune.case.line-infection-ward', title: 'Rigors during an infusion through a central line', focus: 'Catheter-related bloodstream infection, cultures and line removal as source control.' },
  ],
};

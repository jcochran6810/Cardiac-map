import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Lymphatic–immune question bank, part B: sepsis and immune emergencies, immunodeficiency and HIV, autoimmunity,
 * allergy and transplant, lymphatic and splenic disease, common infections, infection prevention and immune drugs.
 * Every keyed answer rests on a statement of the canonical page(s) in `refs` (draft: awaiting clinical review).
 * No antibiotic choices, doses or fluid volumes are given.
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
): Question => ({ id: `lymphatic-immune.q.${slug}`, topic, type, stem, options, answer, explanation, refs, ...(roles ? { roles } : {}), difficulty, sources });

const SEPSIS = 'Sepsis and immune emergencies';
const IMMUNODEF = 'Immunodeficiency and HIV';
const AUTO = 'Autoimmunity, allergy and transplant';
const LYMPHDIS = 'Lymphatic and splenic disease';
const INFECT = 'Infections';
const PREVENT = 'Infection prevention';
const DRUGS = 'Vaccines and immune drugs';

const JANEWAY = 'src.janeway-immunobiology';
const MICRO = 'src.openstax-microbiology';
const SEPSIS3 = 'src.sepsis3-2016';
const SSC = 'src.ssc-2021';
const ANAPHYLAXIS = 'src.anaphylaxis-2020';
const HIV = 'src.hiv-art-ias-2024';
const DRUG_ALLERGY = 'src.drug-allergy-2022';
const ISOLATION = 'src.isolation-cdc-2007';

const ACUTE_ROLES: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student'];
const HOSPITAL_ROLES: PlatformRole[] = ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor'];

export const PART: Question[] = [
  // ─── Sepsis and immune emergencies (7) ─────────────────────────────────────
  q(
    'septic-shock-sepsis3-criteria', SEPSIS, 'recall', 2,
    'Under the Sepsis-3 definitions, which combination identifies septic shock in a patient with sepsis?',
    ['A systolic pressure below 90 mmHg on arrival, whatever happens next', 'Fever with a heart rate above 130 beats per minute', 'A vasopressor needed to keep mean arterial pressure at 65 mmHg or more, and lactate above 2 mmol/L despite adequate fluid', 'A positive blood culture with low blood pressure'],
    2,
    'Sepsis-3 identifies [[cond.septic-shock|septic shock]] by persistent hypotension needing a vasopressor to keep mean arterial pressure at 65 mmHg or more plus a lactate above 2 mmol/L after adequate fluid resuscitation ([[lab.lactate]]). A single low reading on arrival may respond to fluids and does not by itself define shock.',
    ['cond.septic-shock', 'cond.sepsis', 'lab.lactate'], [SEPSIS3],
  ),
  q(
    'qsofa-items-not-temperature', SEPSIS, 'recall', 1,
    'Which of these is NOT one of the three quick SOFA (qSOFA) items?',
    ['Respiratory rate of 22 per minute or more', 'Altered mental state', 'Systolic blood pressure of 100 mmHg or less', 'Temperature above 38 °C'],
    3,
    'qSOFA uses breathing rate, mental state and systolic pressure only; temperature is not part of it. The Surviving Sepsis Campaign 2021 advises against using qSOFA alone as a screening tool compared with systemic inflammatory response criteria or early warning scores, because it misses many patients ([[proc.sepsis-screening]]).',
    ['proc.sepsis-screening', 'cond.sepsis', 'tool.sepsis-screening-trainer'], [SEPSIS3, SSC],
  ),
  q(
    'cultures-first-but-not-delay', SEPSIS, 'decision', 2,
    'An emergency patient has probable septic shock. Blood cultures are hard to obtain because of poor veins. What is the best approach to cultures and antibiotics?',
    ['Withhold antibiotics until two sets of cultures are drawn, however long it takes', 'Take cultures first if it can be done quickly, but do not let them delay antibiotics', 'Skip cultures altogether, because antibiotics will be given anyway', 'Wait for the lactate result before deciding on either'],
    1,
    'Cultures taken before antibiotics are more likely to identify the organism, which guides later narrowing, but in probable septic shock antibiotics are urgent and should not be delayed waiting for samples ([[proc.sepsis-bundle]], [[lab.blood-culture]]). The specific antibiotic choice is outside the scope of this question.',
    ['proc.sepsis-bundle', 'lab.blood-culture', 'cond.septic-shock'], [SSC], HOSPITAL_ROLES,
  ),
  q(
    'lactate-marker-not-only-hypoperfusion', SEPSIS, 'interpretation', 3,
    'A patient with suspected sepsis has a raised blood lactate. Which interpretation is most accurate?',
    ['It is a marker of severity worth trending, but it can rise for reasons other than poor tissue perfusion', 'It proves that tissues are starved of oxygen', 'It confirms a bacterial rather than a viral cause', 'It is only meaningful if the patient also has a fever'],
    0,
    'A raised [[lab.lactate|lactate]] in sepsis is associated with worse outcomes and is used to guide and reassess resuscitation, but it can also rise from adrenaline-driven metabolism, reduced liver clearance and some drugs, so it is not proof of hypoxia ([[cond.sepsis]]). It does not tell you what organism is responsible.',
    ['lab.lactate', 'cond.sepsis', 'phys.host-response-in-sepsis'], [SSC, 'src.tietz'],
  ),
  q(
    'neutropenic-few-local-signs', SEPSIS, 'interpretation', 2,
    'A patient ten days after chemotherapy has a fever, looks well, and has a clear chest on examination. Why is that clear chest not reassuring?',
    ['Chemotherapy causes fever by itself, so infection is unlikely', 'The chest X-ray is always normal in neutropenia', 'With very few neutrophils, the usual signs of inflammation such as pus, sputum and infiltrates may be absent', 'Neutropenic patients cannot develop pneumonia'],
    2,
    'Neutrophils make much of the visible inflammation, so in [[cond.febrile-neutropenia|febrile neutropenia]] infections may show few local signs and fever may be the only clue. It is treated as an emergency with prompt assessment and antibiotics even when the patient looks well ([[lab.absolute-neutrophil-count]]).',
    ['cond.febrile-neutropenia', 'lab.absolute-neutrophil-count', 'anat.phagocytes'], ['src.febrile-neutropenia-idsa-2010'],
  ),
  q(
    'toxic-shock-superantigen', SEPSIS, 'recall', 3,
    'Toxic shock syndrome causes shock out of proportion to the visible infection. What does the bacterial toxin do?',
    ['It directly destroys the heart muscle', 'It acts as a superantigen, activating a large fraction of T cells at once and causing a surge of cytokines', 'It blocks all antibody production', 'It causes the spleen to rupture'],
    1,
    'Toxic shock toxins from staphylococci or streptococci bind MHC class II and the T-cell receptor outside the normal antigen site, activating many T cells at once; the cytokine surge causes fever, rash, leaky vessels and shock ([[cond.toxic-shock-syndrome]], [[phys.cytokines]]). The source can be small, such as a retained tampon or wound packing.',
    ['cond.toxic-shock-syndrome', 'phys.cytokines', 'phys.t-cell-responses'], [JANEWAY, MICRO],
  ),
  q(
    'asplenic-fever-emergency', SEPSIS, 'safety', 1,
    'A patient who had a splenectomy after a car crash years ago calls with a fever and feels unwell. Which advice is right?',
    ['Take fever medicine and call back if still unwell in three days', 'This is likely a minor virus because the spleen is not needed after childhood', 'Book a routine appointment with the family doctor next week', 'Seek urgent medical care now, because infection without a spleen can become overwhelming within hours'],
    3,
    'Overwhelming post-splenectomy infection, most often pneumococcal, can progress very fast, so fever in [[cond.asplenia|asplenia]] is an emergency needing prompt assessment and antibiotics ([[anat.spleen]]). Prevention includes the recommended vaccines and an action plan agreed with the patient.',
    ['cond.asplenia', 'proc.splenectomy', 'anat.spleen'], ['src.asplenia-nejm-2014'], ACUTE_ROLES,
  ),

  // ─── Immunodeficiency and HIV (5) ──────────────────────────────────────────
  q(
    'cd4-below-200-opportunistic', IMMUNODEF, 'interpretation', 2,
    'A person with untreated HIV has a CD4 count well below 200 cells per microliter. What does this mean for infection risk?',
    ['Risk is the same as in someone without HIV', 'Only bacterial skin infections become more likely', 'Opportunistic infections such as Pneumocystis pneumonia become much more likely', 'The person is no longer infectious to others'],
    2,
    'A CD4 count below 200 cells per microliter marks advanced immune suppression in [[cond.hiv|HIV infection]], when [[find.opportunistic-infections|opportunistic infections]] such as Pneumocystis pneumonia become likely and preventive treatment is considered. Infectiousness depends on viral load, not the CD4 count.',
    ['cond.hiv', 'find.opportunistic-infections', 'lab.flow-cytometry'], [JANEWAY, MICRO],
  ),
  q(
    'fourth-generation-test-window', IMMUNODEF, 'interpretation', 2,
    'A fourth-generation HIV antigen/antibody test is negative five days after a high-risk exposure. How should this be interpreted?',
    ['It does not exclude infection, because the test may not turn positive until after the window period', 'It rules out HIV infection from that exposure', 'It shows the person is immune to HIV', 'It means post-exposure prophylaxis is no longer needed'],
    0,
    'Fourth-generation tests detect the p24 antigen as well as antibody, which shortens but does not remove the window period after infection ([[proc.hiv-testing]], [[lab.antigen-antibody-tests]]). A test soon after exposure needs repeating later, and an early negative result does not replace [[proc.post-exposure-prophylaxis|post-exposure prophylaxis]] when it is indicated.',
    ['proc.hiv-testing', 'lab.antigen-antibody-tests', 'proc.post-exposure-prophylaxis'], [HIV, 'src.tietz'],
  ),
  q(
    'undetectable-untransmittable', IMMUNODEF, 'recall', 1,
    'A person with HIV has taken antiretroviral therapy and had a sustained undetectable viral load. What is the established effect on sexual transmission?',
    ['Transmission risk is unchanged until the CD4 count is normal', 'They do not transmit HIV to sexual partners', 'Transmission is prevented only if a vaccine is also given', 'They can stop treatment without any risk'],
    1,
    'Sustained viral suppression on [[drug.antiretroviral-therapy|antiretroviral therapy]] prevents sexual transmission of [[cond.hiv|HIV]] ("undetectable equals untransmittable"). This depends on continuing treatment; stopping lets the virus rebound.',
    ['drug.antiretroviral-therapy', 'cond.hiv'], [HIV],
  ),
  q(
    'pep-start-within-72-hours', IMMUNODEF, 'decision', 2,
    'A nurse has a needlestick injury from a patient known to have HIV with a detectable viral load. What is most important about post-exposure prophylaxis (PEP)?',
    ['Wait for the nurse’s own HIV test result before considering it', 'It is only useful if started a week after the exposure', 'It is only offered after sexual exposures, not needlesticks', 'Start it as soon as possible, ideally within hours and no later than 72 hours'],
    3,
    '[[proc.post-exposure-prophylaxis|Post-exposure prophylaxis]] works best when started as early as possible, and it is not recommended beyond 72 hours after exposure; a baseline test is taken but does not delay the first dose. Occupational exposures follow the local occupational health pathway.',
    ['proc.post-exposure-prophylaxis', 'cond.hiv', 'drug.antiretroviral-therapy'], [HIV], HOSPITAL_ROLES,
  ),
  q(
    'antibody-deficiency-sinopulmonary', IMMUNODEF, 'interpretation', 3,
    'A 30-year-old has had repeated pneumonias and sinus infections with pneumococcus and Haemophilus over several years. Which test best screens for the most likely class of primary immunodeficiency?',
    ['A CD4 count', 'A skin prick test for common allergens', 'Serum immunoglobulin levels (IgG, IgA, IgM)', 'An erythrocyte sedimentation rate'],
    2,
    'Recurrent sinus and chest infections with encapsulated bacteria suggest an antibody deficiency, the most commonly diagnosed group of [[cond.primary-immunodeficiency|primary immunodeficiencies]], screened with [[lab.immunoglobulins|serum immunoglobulins]] ([[find.recurrent-infections]]). Secondary causes, such as drugs or protein loss, are excluded first.',
    ['cond.primary-immunodeficiency', 'lab.immunoglobulins', 'find.recurrent-infections'], ['src.immunodeficiency-iuis-2022', JANEWAY],
  ),

  // ─── Autoimmunity, allergy and transplant (11) ─────────────────────────────
  q(
    'ana-sensitive-not-specific', AUTO, 'interpretation', 2,
    'Which statement about the antinuclear antibody (ANA) test in suspected lupus is correct?',
    ['A positive ANA confirms lupus', 'A negative ANA is common in lupus', 'ANA is more specific for lupus than anti-double-stranded DNA', 'Most people with lupus have a positive ANA, but many people with a positive ANA do not have lupus'],
    3,
    'ANA is sensitive but not specific: the 2019 classification criteria use a positive ANA as the entry criterion, and antibodies such as anti-double-stranded DNA and anti-Smith are far more specific ([[cond.systemic-lupus-erythematosus]], [[find.positive-autoantibodies]]).',
    ['cond.systemic-lupus-erythematosus', 'find.positive-autoantibodies'], ['src.sle-criteria-2019'],
  ),
  q(
    'low-titer-ana-healthy', AUTO, 'decision', 2,
    'A well 40-year-old with tiredness but no rash, joint swelling or other findings has a low-titer positive ANA. What is the most sensible next step?',
    ['Interpret it with the clinical picture; a low-titer ANA is common in healthy people and is not a diagnosis by itself', 'Tell the patient they have lupus', 'Start an immunosuppressant to prevent organ damage', 'Repeat the ANA every week until it is negative'],
    0,
    '[[find.positive-autoantibodies|Positive autoantibody tests]] at low titer are common in healthy people, especially women and older adults, so they are interpreted only alongside symptoms, examination and other results ([[cond.systemic-lupus-erythematosus]]). Treating a test rather than a disease exposes the patient to drug harm.',
    ['find.positive-autoantibodies', 'cond.systemic-lupus-erythematosus'], ['src.sle-criteria-2019', JANEWAY],
  ),
  q(
    'vasculitis-by-vessel-size', AUTO, 'recall', 2,
    'The Chapel Hill nomenclature groups vasculitis mainly by which feature?',
    ['The age of the patient', 'Whether the patient has a fever', 'The size of the blood vessels mainly affected', 'The drug used to treat it'],
    2,
    'Vasculitides are named and grouped chiefly by the size of vessel involved (large, medium, small), with further groups for variable-vessel and single-organ disease ([[cond.systemic-vasculitis]]). Giant cell arteritis, for example, is a large-vessel vasculitis.',
    ['cond.systemic-vasculitis'], ['src.vasculitis-chcc-2012'],
  ),
  q(
    'sarcoid-noncaseating-granulomas', AUTO, 'recall', 2,
    'Which finding is characteristic of sarcoidosis?',
    ['Caseating granulomas full of acid-fast bacteria', 'Non-caseating granulomas, often with enlarged lymph nodes at both lung hila', 'Antibodies against the acetylcholine receptor', 'Immune complexes deposited in the kidney'],
    1,
    '[[cond.sarcoidosis|Sarcoidosis]] forms non-caseating granulomas, and enlarged hilar nodes on both sides are a common finding; diagnosis also requires excluding other granulomatous causes such as [[cond.tuberculosis|tuberculosis]], which typically forms caseating granulomas.',
    ['cond.sarcoidosis', 'find.lymphadenopathy', 'cond.tuberculosis'], ['src.sarcoidosis-ats-2020'],
  ),
  q(
    'second-generation-antihistamine-less-sedating', DRUGS, 'recall', 1,
    'Why are second-generation antihistamines usually preferred over first-generation ones such as diphenhydramine for allergic rhinitis?',
    ['They work faster in anaphylaxis', 'They also block leukotrienes', 'They raise blood pressure', 'They cross into the brain less, so cause less drowsiness'],
    3,
    'Second-generation H1 [[drug.antihistamines|antihistamines]] enter the brain less, so they cause much less sedation and impairment than [[diphenhydramine]]; they relieve itch, sneezing and runny nose in [[cond.allergic-rhinitis|allergic rhinitis]]. Neither generation treats the airway swelling or shock of anaphylaxis.',
    ['drug.antihistamines', 'cond.allergic-rhinitis', 'diphenhydramine'], [JANEWAY, ANAPHYLAXIS],
  ),
  q(
    'anaphylaxis-epinephrine-first', AUTO, 'safety', 1,
    'An adult develops hives, wheeze and dizziness minutes after eating shellfish. What is the first-line treatment?',
    ['An oral antihistamine, then observe', 'An inhaled bronchodilator alone', 'Intramuscular epinephrine', 'An oral corticosteroid'],
    2,
    'Intramuscular [[epinephrine]] is first-line for [[cond.anaphylaxis|anaphylaxis]] because it reverses airway swelling, bronchospasm and vasodilation; antihistamines and steroids are adjuncts and must not delay it ([[cond.food-allergy]]).',
    ['cond.anaphylaxis', 'epinephrine', 'cond.food-allergy', 'dev.epinephrine-autoinjector'], [ANAPHYLAXIS], ACUTE_ROLES,
  ),
  q(
    'autoinjector-anterolateral-thigh', AUTO, 'recall', 1,
    'Where should an epinephrine autoinjector be given?',
    ['Into the upper arm muscle only, after removing clothing', 'Into the outer (anterolateral) thigh, through clothing if necessary', 'Into a vein', 'Into the buttock'],
    1,
    'An [[dev.epinephrine-autoinjector|epinephrine autoinjector]] is given into the mid outer thigh muscle and can go through clothing so treatment is not delayed. Accidental injection into a finger or a vein is a known hazard ([[cond.anaphylaxis]]).',
    ['dev.epinephrine-autoinjector', 'cond.anaphylaxis'], [ANAPHYLAXIS], ['general', 'emt', 'paramedic', 'nursing-student'],
  ),
  q(
    'ace-inhibitor-angioedema-bradykinin', AUTO, 'interpretation', 3,
    'A patient taking an ACE inhibitor for blood pressure has a swollen tongue and lips but no hives or itch. Why may antihistamines and steroids help little?',
    ['The swelling is caused by bacteria in the tongue', 'ACE inhibitors cause an IgE allergy that resists antihistamines', 'The swelling is always mild and needs no treatment', 'The swelling is driven by bradykinin, not histamine'],
    3,
    'ACE inhibitors reduce bradykinin breakdown, and bradykinin-mediated [[cond.angioedema|angioedema]] lacks hives and responds poorly to antihistamines and steroids. The airway can still become threatened, so the patient needs close airway watch and senior help, and the drug is stopped ([[cond.upper-airway-obstruction]]).',
    ['cond.angioedema', 'cond.upper-airway-obstruction', 'cond.drug-allergy'], [DRUG_ALLERGY, ANAPHYLAXIS],
  ),
  q(
    'penicillin-label-evaluate', AUTO, 'decision', 2,
    'A patient’s record says "penicillin allergy" from a childhood rash decades ago. What is the most appropriate approach?',
    ['Assess the history and consider formal evaluation, because most such labels are not true allergy on testing', 'Avoid all beta-lactam antibiotics for life', 'Ignore the label and give penicillin without assessment', 'Treat the label as proof of risk for anaphylaxis'],
    0,
    'Most people labeled penicillin-allergic tolerate penicillin when evaluated, and an unverified label pushes prescribers to broader or less effective antibiotics; risk assessment and, where appropriate, testing or a supervised challenge are recommended ([[cond.drug-allergy]], [[proc.allergy-testing]]). Low-risk does not mean no assessment.',
    ['cond.drug-allergy', 'proc.allergy-testing', 'proc.antimicrobial-stewardship'], [DRUG_ALLERGY],
  ),
  q(
    'hyperacute-rejection-preformed-antibody', AUTO, 'recall', 3,
    'Which type of transplant rejection occurs within minutes to hours and is caused by preformed antibodies against the donor organ?',
    ['Chronic rejection', 'Acute cellular rejection', 'Hyperacute rejection', 'Graft-versus-host disease'],
    2,
    'Hyperacute rejection is caused by pre-existing antibodies, for example to ABO or HLA antigens, which bind donor vessels and trigger clotting; crossmatching before transplant aims to prevent it ([[cond.transplant-rejection]]). Acute cellular rejection is T-cell driven and appears over weeks to months; [[cond.graft-versus-host-disease|graft-versus-host disease]] is the reverse direction.',
    ['cond.transplant-rejection', 'cond.graft-versus-host-disease'], [JANEWAY],
  ),
  q(
    'crs-il6-fever-first', AUTO, 'recall', 3,
    'After CAR T-cell therapy a patient develops fever, then low blood pressure. Which cytokine is a central target of treatment in cytokine release syndrome?',
    ['Interleukin-4', 'Interleukin-6', 'Interferon-alpha', 'Interleukin-10'],
    1,
    'In [[cond.cytokine-release-syndrome|cytokine release syndrome]] activated immune cells release large amounts of cytokines; fever is usually the first sign and is required for grading, and interleukin-6 is a central mediator, which is why blocking its receptor is used in treatment ([[phys.cytokines]], [[drug.monoclonal-antibodies]]).',
    ['cond.cytokine-release-syndrome', 'phys.cytokines', 'drug.monoclonal-antibodies'], ['src.crs-astct-2019', JANEWAY],
  ),

  // ─── Lymphatic and splenic disease (4) ─────────────────────────────────────
  q(
    'lymphedema-compression-and-skin-care', LYMPHDIS, 'decision', 2,
    'Which combination is the core of treatment for established limb lymphedema?',
    ['Long-term diuretics', 'Strict bed rest with the limb hanging down', 'Removing more lymph nodes', 'Compression, skin care and exercise, often with manual lymph drainage'],
    3,
    'Treatment of [[cond.lymphedema|lymphedema]] centers on [[proc.lymphedema-compression-therapy|compression therapy]] with skin care, exercise and often manual lymph drainage. Diuretics remove little protein-rich fluid and are not a standard treatment, and good skin care lowers the risk of [[cond.cellulitis|cellulitis]].',
    ['cond.lymphedema', 'proc.lymphedema-compression-therapy', 'cond.cellulitis'], ['src.lymphedema-isl-2020'],
  ),
  q(
    'kehr-sign-splenic-injury', LYMPHDIS, 'interpretation', 2,
    'After a fall onto the left side, a patient has left upper abdominal pain and pain at the tip of the left shoulder, with a rising heart rate. Which injury should be suspected?',
    ['A broken left collarbone only', 'Left shoulder dislocation', 'Splenic injury with blood irritating the diaphragm', 'A strained abdominal muscle'],
    2,
    'Blood under the diaphragm can refer pain to the left shoulder tip (Kehr sign), and with left upper quadrant pain and a rising heart rate it suggests [[cond.splenic-injury|splenic injury]] with bleeding. Hemodynamic instability calls for urgent surgical review; the [[anat.spleen|spleen]] is a vascular organ.',
    ['cond.splenic-injury', 'anat.spleen', 'proc.splenectomy'], ['src.atls-10'], ACUTE_ROLES,
  ),
  q(
    'mono-amoxicillin-rash-spleen', LYMPHDIS, 'safety', 2,
    'A 19-year-old with sore throat, fever and enlarged neck nodes is diagnosed with infectious mononucleosis. Which advice is most important?',
    ['Return to rugby the next day if the fever has gone', 'Avoid contact sports for a period advised by the clinician, because the enlarged spleen can rupture', 'Start amoxicillin to prevent complications', 'Have the spleen removed to prevent rupture'],
    1,
    'The spleen is often enlarged in [[cond.infectious-mononucleosis|infectious mononucleosis]] and can rupture with minor trauma, so contact sports are avoided during recovery ([[find.splenomegaly]]). Antibiotics do not treat this viral illness, and amoxicillin often causes a widespread rash in these patients.',
    ['cond.infectious-mononucleosis', 'find.splenomegaly', 'cond.splenic-injury'], [MICRO],
  ),
  q(
    'lymphadenopathy-red-flag-features', LYMPHDIS, 'interpretation', 2,
    'Which lymph node features raise the most concern for cancer rather than a reactive cause?',
    ['Tender, small and mobile, after a sore throat', 'Soft, under 1 cm, in the groin of a healthy adult', 'Shrinking over two weeks after a cold', 'Hard, painless, fixed and enlarging, especially above the clavicle'],
    3,
    'Hard, painless, fixed or matted nodes that keep growing, supraclavicular nodes, and nodes with weight loss or night sweats need prompt evaluation ([[find.lymphadenopathy]], [[proc.lymph-node-examination]], [[find.night-sweats]]). Small, tender, mobile nodes after an infection are usually reactive.',
    ['find.lymphadenopathy', 'proc.lymph-node-examination', 'find.night-sweats'], [JANEWAY],
  ),

  // ─── Infections (3) ────────────────────────────────────────────────────────
  q(
    'malaria-urgent-test-and-repeat', INFECT, 'safety', 1,
    'A traveler returned from sub-Saharan Africa two weeks ago with fever and headache. A first malaria blood film is negative. What is the right next step?',
    ['Repeat testing, because one negative film does not exclude malaria in a returning traveler with fever', 'Reassure and discharge, as malaria is excluded', 'Wait two weeks to see whether symptoms settle', 'Test only if a rash appears'],
    0,
    'Fever after travel to an endemic area is treated as [[cond.malaria|malaria]] until excluded; falciparum malaria can worsen quickly, and a single negative film or rapid test does not rule it out, so testing is repeated ([[lab.blood-smear]]). Other travel infections remain on the list.',
    ['cond.malaria', 'lab.blood-smear', 'find.fever'], [MICRO], ACUTE_ROLES,
  ),
  q(
    'erythema-migrans-clinical-diagnosis', INFECT, 'decision', 2,
    'A hiker in a Lyme-endemic area has an expanding red rash, now 8 cm across, a week after a tick bite. Which statement is correct?',
    ['A positive antibody test is required before diagnosis', 'Lyme disease is excluded if the patient did not see the tick attached for a day', 'Erythema migrans in an endemic area is diagnosed clinically, as antibody tests are often negative this early', 'The rash should be biopsied first'],
    2,
    'Erythema migrans in someone with possible tick exposure in an endemic area is a clinical diagnosis; antibody tests are often negative in the first weeks, so testing is not recommended for the typical rash ([[cond.lyme-disease]], [[lab.antigen-antibody-tests]]).',
    ['cond.lyme-disease', 'lab.antigen-antibody-tests'], ['src.lyme-idsa-2020'],
  ),
  q(
    'influenza-antiviral-early-or-hospitalized', INFECT, 'decision', 2,
    'When is antiviral treatment for influenza recommended regardless of how long the patient has been ill?',
    ['Never; it only works in the first 6 hours', 'When the patient is hospitalized with suspected or confirmed influenza', 'Only after the virus is confirmed by culture', 'Only in children'],
    1,
    'Antivirals help most when started early, but [[cond.influenza|influenza]] guidance recommends treating hospitalized patients and those with severe or progressive illness whatever the illness duration, and without waiting for confirmation. Antibiotics do not treat the virus but may be needed for secondary [[cond.pneumonia|bacterial pneumonia]].',
    ['cond.influenza', 'cond.pneumonia'], ['src.influenza-idsa-2018'],
  ),

  // ─── Infection prevention (3) ──────────────────────────────────────────────
  q(
    'c-difficile-soap-and-water', PREVENT, 'safety', 1,
    'When caring for a patient with Clostridioides difficile diarrhea, why is hand washing with soap and water preferred over alcohol hand rub?',
    ['Alcohol rub damages the skin more', 'Soap and water is faster', 'Soap kills the bacteria while alcohol does not', 'Alcohol does not reliably kill the spores, which are removed mechanically by washing'],
    3,
    'C. difficile forms spores that resist alcohol, so washing with soap and water physically removes them ([[proc.hand-hygiene]]); contact precautions with gloves and gowns are also used ([[proc.isolation-precautions]]). For most other care, alcohol rub is preferred because it is quick and effective.',
    ['proc.hand-hygiene', 'proc.isolation-precautions', 'cond.healthcare-associated-infection'], ['src.who-hand-hygiene-2009', ISOLATION],
  ),
  q(
    'airborne-precautions-tb-measles', PREVENT, 'recall', 1,
    'Which group of infections requires airborne precautions, with a fitted respirator (such as an N95) and an airborne infection isolation room?',
    ['Influenza, the common cold and strep throat', 'Clostridioides difficile, norovirus and scabies', 'Tuberculosis, measles and chickenpox', 'Urinary tract infection and cellulitis'],
    2,
    'Tuberculosis, measles and varicella spread by small airborne particles over distance, so they need airborne precautions and a [[dev.personal-protective-equipment|respirator]] ([[proc.isolation-precautions]], [[cond.tuberculosis]]). Influenza is managed with droplet precautions, and C. difficile and norovirus with contact precautions.',
    ['proc.isolation-precautions', 'dev.personal-protective-equipment', 'cond.tuberculosis'], [ISOLATION],
  ),
  q(
    'clabsi-prevention-insertion', PREVENT, 'decision', 2,
    'Which set of measures is part of evidence-based prevention of central line-associated bloodstream infection?',
    ['Routine replacement of the line every three days over a wire', 'Chlorhexidine skin preparation, full sterile barriers at insertion, and prompt removal when no longer needed', 'Routine prophylactic antibiotics during insertion', 'Choosing the femoral site in adults whenever possible'],
    1,
    'Chlorhexidine-based skin antisepsis, maximal sterile barriers, avoiding the femoral site in adults where possible and removing lines that are no longer needed reduce bloodstream infection ([[proc.central-line-care]], [[proc.aseptic-technique]]). Routine scheduled replacement and prophylactic antibiotics are not recommended.',
    ['proc.central-line-care', 'proc.aseptic-technique', 'cond.healthcare-associated-infection'], ['src.catheter-infection-2011'], HOSPITAL_ROLES,
  ),

  // ─── Vaccines and immune drugs (2, plus the antihistamine item above) ──────
  q(
    'live-vaccines-severe-immunosuppression', DRUGS, 'safety', 2,
    'Which type of vaccine is generally avoided in people with significant immunosuppression, such as during high-dose immunosuppressant therapy?',
    ['Live attenuated vaccines', 'Inactivated vaccines', 'Toxoid vaccines', 'Subunit or conjugate vaccines'],
    0,
    'Live attenuated [[drug.vaccines|vaccines]] contain weakened organisms that can replicate and, in a weakened immune system, may cause disease; non-live vaccines are not a safety risk but may give a weaker response ([[cond.secondary-immunodeficiency]], [[drug.immunosuppressants]]). Timing is planned around treatment, using national guidance.',
    ['drug.vaccines', 'cond.secondary-immunodeficiency', 'drug.immunosuppressants', 'proc.vaccination'], [JANEWAY, MICRO],
  ),
  q(
    'tnf-inhibitor-tb-screening', DRUGS, 'safety', 3,
    'Before a patient starts a tumor necrosis factor (TNF) inhibitor for an autoimmune disease, which infection is routinely screened for?',
    ['Influenza', 'Lyme disease', 'Latent tuberculosis', 'Malaria'],
    2,
    'TNF helps maintain the granulomas that contain tuberculosis, so blocking it can reactivate latent infection; screening and, if positive, treatment come before starting ([[drug.monoclonal-antibodies]], [[cond.tuberculosis]]). Hepatitis B screening is also standard for many [[drug.immunosuppressants|immunosuppressants]].',
    ['drug.monoclonal-antibodies', 'drug.immunosuppressants', 'cond.tuberculosis'], [JANEWAY, MICRO],
  ),
];

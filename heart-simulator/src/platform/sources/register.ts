import type { SourceRecord } from './types';

/**
 * The clinical source register (docs/full-body/CLINICAL_SOURCE_REGISTER.md is generated from it).
 * Every entry is a real, published document. `checked: 'listed'` means the citation was written from the record the
 * authors know and has not been looked up from this environment yet; 'citation-verified' means it was looked up
 * (PubMed or the publisher's record) on `accessed`. Neither means the app's wording was reviewed against it by a
 * clinician: that is tracked per item in its own `review` status.
 */
const s = (id: string, kind: SourceRecord['kind'], title: string, by: string, where: string, year: number, applies: string, extra: Partial<SourceRecord> = {}): SourceRecord =>
  ({ id, kind, title, by, where, year, applies, checked: 'listed', ...extra });

const LISTED: SourceRecord[] = [
  // ── Reference texts and datasets ──
  s('src.openstax-ap2e', 'textbook', 'Anatomy and Physiology 2e', 'Betts JG, Young KA, Wise JA, et al.', 'OpenStax, Rice University', 2022, 'General human anatomy and physiology', { url: 'https://openstax.org/details/books/anatomy-and-physiology-2e', license: 'CC BY 4.0' }),
  s('src.bodyparts3d', 'reference dataset', 'BodyParts3D: 3D structure database for anatomical concepts', 'Mitsuhashi N, Fujieda K, Tamura T, Kawamoto S, Takagi T, Okubo K', 'Nucleic Acids Res 2009;37(Database issue):D782–D785', 2009, 'Adult male anatomy model', { doi: '10.1093/nar/gkn613', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html', license: 'CC BY 4.0 (BodyParts3D, © The Database Center for Life Science)' }),
  // ── Resuscitation and cardiovascular ──
  s('src.aha-ecc-2025', 'guideline', '2025 American Heart Association Guidelines for Cardiopulmonary Resuscitation and Emergency Cardiovascular Care', 'American Heart Association', 'Circulation 2025;152(suppl 2)', 2025, 'Adults and children; US'),
  s('src.acs-2025', 'guideline', '2025 ACC/AHA/ACEP/NAEMSP/SCAI Guideline for the Management of Patients With Acute Coronary Syndromes', 'Rao SV, O’Donoghue ML, Ruel M, et al.', 'Circulation 2025;151:e771–e862', 2025, 'Adults with ACS; US'),
  s('src.udmi-2018', 'consensus', 'Fourth Universal Definition of Myocardial Infarction (2018)', 'Thygesen K, Alpert JS, Jaffe AS, et al.', 'Circulation 2018;138:e618–e651', 2018, 'Adults'),
  s('src.af-2023', 'guideline', '2023 ACC/AHA/ACCP/HRS Guideline for the Diagnosis and Management of Atrial Fibrillation', 'Joglar JA, Chung MK, Armbruster AL, et al.', 'Circulation 2024;149:e1–e156', 2023, 'Adults; US'),
  s('src.svt-2015', 'guideline', '2015 ACC/AHA/HRS Guideline for the Management of Adult Patients With Supraventricular Tachycardia', 'Page RL, Joglar JA, Caldwell MA, et al.', 'Circulation 2016;133:e506–e574', 2015, 'Adults; US'),
  s('src.brady-2018', 'guideline', '2018 ACC/AHA/HRS Guideline on the Evaluation and Management of Patients With Bradycardia and Cardiac Conduction Delay', 'Kusumoto FM, Schoenfeld MH, Barrett C, et al.', 'Circulation 2019;140:e382–e482', 2018, 'Adults; US'),
  s('src.va-scd-2017', 'guideline', '2017 AHA/ACC/HRS Guideline for Management of Patients With Ventricular Arrhythmias and the Prevention of Sudden Cardiac Death', 'Al-Khatib SM, Stevenson WG, Ackerman MJ, et al.', 'Circulation 2018;138:e272–e391', 2017, 'Adults; US'),
  s('src.hf-2022', 'guideline', '2022 AHA/ACC/HFSA Guideline for the Management of Heart Failure', 'Heidenreich PA, Bozkurt B, Aguilar D, et al.', 'Circulation 2022;145:e895–e1032', 2022, 'Adults; US'),
  s('src.vhd-2020', 'guideline', '2020 ACC/AHA Guideline for the Management of Patients With Valvular Heart Disease', 'Otto CM, Nishimura RA, Bonow RO, et al.', 'Circulation 2021;143:e72–e227', 2020, 'Adults; US'),
  s('src.hcm-2024', 'guideline', '2024 AHA/ACC/AMSSM/HRS/PACES/SCMR Guideline for the Management of Hypertrophic Cardiomyopathy', 'Ommen SR, Ho CY, Asif IM, et al.', 'Circulation 2024;149:e1239–e1311', 2024, 'Adults and children; US'),
  s('src.pericardial-2015', 'guideline', '2015 ESC Guidelines for the diagnosis and management of pericardial diseases', 'Adler Y, Charron P, Imazio M, et al.', 'Eur Heart J 2015;36:2921–2964', 2015, 'Adults; Europe'),
  s('src.aortic-2022', 'guideline', '2022 ACC/AHA Guideline for the Diagnosis and Management of Aortic Disease', 'Isselbacher EM, Preventza O, Black JH III, et al.', 'Circulation 2022;146:e334–e482', 2022, 'Adults; US'),
  s('src.achd-2018', 'guideline', '2018 AHA/ACC Guideline for the Management of Adults With Congenital Heart Disease', 'Stout KK, Daniels CJ, Aboulhosn JA, et al.', 'Circulation 2019;139:e698–e800', 2018, 'Adults with congenital heart disease; US'),
  s('src.pe-esc-2019', 'guideline', '2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism', 'Konstantinides SV, Meyer G, Becattini C, et al.', 'Eur Heart J 2020;41:543–603', 2019, 'Adults; Europe'),
  s('src.scai-shock-2022', 'consensus', 'SCAI SHOCK Stage Classification Expert Consensus Update', 'Naidu SS, Baran DA, Jentzer JC, et al.', 'J Am Coll Cardiol 2022;79:933–946', 2022, 'Adults with cardiogenic shock'),
  s('src.scad-2018', 'consensus', 'Spontaneous Coronary Artery Dissection: Current State of the Science (AHA Scientific Statement)', 'Hayes SN, Kim ESH, Saw J, et al.', 'Circulation 2018;137:e523–e557', 2018, 'Adults'),
  s('src.takotsubo-2018', 'consensus', 'International Expert Consensus Document on Takotsubo Syndrome (Part I)', 'Ghadri JR, Wittstein IS, Prasad A, et al.', 'Eur Heart J 2018;39:2032–2046', 2018, 'Adults'),
  s('src.pacing-2021', 'guideline', '2021 ESC Guidelines on cardiac pacing and cardiac resynchronization therapy', 'Glikson M, Nielsen JC, Kronborg MB, et al.', 'Eur Heart J 2021;42:3427–3520', 2021, 'Adults; Europe'),
  // ── Respiratory and critical care ──
  s('src.gina', 'guideline', 'Global Strategy for Asthma Management and Prevention', 'Global Initiative for Asthma (GINA)', 'GINA report, updated yearly (ginasthma.org)', 2024, 'Adults, adolescents and children; international', { url: 'https://ginasthma.org/reports/' }),
  s('src.gold', 'guideline', 'Global Strategy for the Diagnosis, Management and Prevention of Chronic Obstructive Pulmonary Disease', 'Global Initiative for Chronic Obstructive Lung Disease (GOLD)', 'GOLD report, updated yearly (goldcopd.org)', 2024, 'Adults; international', { url: 'https://goldcopd.org/' }),
  s('src.cap-2019', 'guideline', 'Diagnosis and Treatment of Adults with Community-acquired Pneumonia: An Official Clinical Practice Guideline of the ATS and IDSA', 'Metlay JP, Waterer GW, Long AC, et al.', 'Am J Respir Crit Care Med 2019;200:e45–e67', 2019, 'Adults; US'),
  s('src.ards-berlin-2012', 'consensus', 'Acute Respiratory Distress Syndrome: The Berlin Definition', 'ARDS Definition Task Force; Ranieri VM, Rubenfeld GD, Thompson BT, et al.', 'JAMA 2012;307:2526–2533', 2012, 'Adults'),
  s('src.ards-global-2024', 'consensus', 'A New Global Definition of Acute Respiratory Distress Syndrome', 'Matthay MA, Arabi Y, Arroliga AC, et al.', 'Am J Respir Crit Care Med 2024;209:37–47', 2024, 'Adults'),
  s('src.ardsnet-2000', 'primary study', 'Ventilation with Lower Tidal Volumes as Compared with Traditional Tidal Volumes for Acute Lung Injury and the Acute Respiratory Distress Syndrome', 'The Acute Respiratory Distress Syndrome Network', 'N Engl J Med 2000;342:1301–1308', 2000, 'Adults with ARDS'),
  s('src.spirometry-2019', 'consensus', 'Standardization of Spirometry 2019 Update: An Official ATS and ERS Technical Statement', 'Graham BL, Steenbruggen I, Miller MR, et al.', 'Am J Respir Crit Care Med 2019;200:e70–e88', 2019, 'Adults and children'),
  s('src.bts-pleural-2023', 'guideline', 'British Thoracic Society Guideline for pleural disease', 'Roberts ME, Rahman NM, Maskell NA, et al.', 'Thorax 2023;78(suppl 3):s1–s42', 2023, 'Adults; UK'),
  s('src.bts-oxygen-2017', 'guideline', 'BTS guideline for oxygen use in adults in healthcare and emergency settings', 'O’Driscoll BR, Howard LS, Earis J, Mak V', 'Thorax 2017;72(suppl 1):ii1–ii90', 2017, 'Adults; UK'),
  s('src.ssc-2021', 'guideline', 'Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021', 'Evans L, Rhodes A, Alhazzani W, et al.', 'Crit Care Med 2021;49:e1063–e1143', 2021, 'Adults; international'),
  s('src.sepsis3-2016', 'consensus', 'The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3)', 'Singer M, Deutschman CS, Seymour CW, et al.', 'JAMA 2016;315:801–810', 2016, 'Adults'),
  s('src.anaphylaxis-2020', 'guideline', 'World Allergy Organization Anaphylaxis Guidance 2020', 'Cardona V, Ansotegui IJ, Ebisawa M, et al.', 'World Allergy Organ J 2020;13:100472', 2020, 'Adults and children; international'),
  s('src.ph-esc-2022', 'guideline', '2022 ESC/ERS Guidelines for the diagnosis and treatment of pulmonary hypertension', 'Humbert M, Kovacs G, Hoeper MM, et al.', 'Eur Heart J 2022;43:3618–3731', 2022, 'Adults; Europe'),
  s('src.osa-aasm-2017', 'guideline', 'Clinical Practice Guideline for Diagnostic Testing for Adult Obstructive Sleep Apnea: An AASM Clinical Practice Guideline', 'Kapur VK, Auckley DH, Chowdhuri S, et al.', 'J Clin Sleep Med 2017;13:479–504', 2017, 'Adults; US'),
  s('src.ipf-2022', 'guideline', 'Idiopathic Pulmonary Fibrosis (an Update) and Progressive Pulmonary Fibrosis in Adults: An Official ATS/ERS/JRS/ALAT Clinical Practice Guideline', 'Raghu G, Remy-Jardin M, Richeldi L, et al.', 'Am J Respir Crit Care Med 2022;205:e18–e47', 2022, 'Adults'),
  s('src.tb-ats-2017', 'guideline', 'Official ATS/IDSA/CDC Clinical Practice Guidelines: Diagnosis of Tuberculosis in Adults and Children', 'Lewinsohn DM, Leonard MK, LoBue PA, et al.', 'Clin Infect Dis 2017;64:e1–e33', 2017, 'Adults and children; US'),
  s('src.west-respiratory', 'textbook', 'West’s Respiratory Physiology: The Essentials, 11th edition', 'West JB, Luks AM', 'Wolters Kluwer', 2021, 'General respiratory physiology'),
  // ── Laboratory medicine, renal, endocrine ──
  s('src.kdigo-aki-2012', 'guideline', 'KDIGO Clinical Practice Guideline for Acute Kidney Injury', 'Kidney Disease: Improving Global Outcomes (KDIGO) Acute Kidney Injury Work Group', 'Kidney Int Suppl 2012;2:1–138', 2012, 'Adults and children; international'),
  s('src.kdigo-ckd-2024', 'guideline', 'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease', 'Kidney Disease: Improving Global Outcomes (KDIGO) CKD Work Group', 'Kidney Int 2024;105(4S):S117–S314', 2024, 'Adults and children; international'),
  s('src.ckd-epi-2021', 'primary study', 'New Creatinine- and Cystatin C–Based Equations to Estimate GFR without Race', 'Inker LA, Eneanya ND, Coresh J, et al.', 'N Engl J Med 2021;385:1737–1749', 2021, 'Adults'),
  s('src.ada-standards', 'guideline', 'Standards of Care in Diabetes', 'American Diabetes Association Professional Practice Committee', 'Diabetes Care, January supplement, updated yearly', 2025, 'Adults and children; US'),
  s('src.dka-consensus-2024', 'consensus', 'Hyperglycemic Crises in Adults With Diabetes: A Consensus Report', 'Umpierrez GE, Davis GM, ElSayed NA, et al.', 'Diabetes Care 2024;47:1257–1275', 2024, 'Adults'),
  s('src.tietz', 'textbook', 'Tietz Textbook of Laboratory Medicine, 7th edition', 'Rifai N, Chiu RWK, Young I, Burnham CAD, Wittwer CT (eds)', 'Elsevier', 2022, 'Laboratory medicine'),
  s('src.aabb-technical-manual', 'textbook', 'Technical Manual, 20th edition', 'Cohn CS, Delaney M, Johnson ST, Katz LM (eds); AABB', 'AABB', 2020, 'Transfusion medicine; US'),
  s('src.who-anaemia-2024', 'guideline', 'Guideline on haemoglobin cutoffs to define anaemia in individuals and populations', 'World Health Organization', 'WHO, Geneva', 2024, 'All ages; international'),
  s('src.hyperkalemia-kdigo-2020', 'consensus', 'Potassium homeostasis and management of dyskalemia in kidney diseases: conclusions from a KDIGO Controversies Conference', 'Clase CM, Carrero JJ, Ellison DH, et al.', 'Kidney Int 2020;97:42–61', 2020, 'Adults'),
];


/**
 * PubMed ids found on 2026-12-06 by looking each citation up in PubMed by journal, year, volume, first page and first
 * author. That confirms the citation exists as written; it does not confirm any statement that cites it.
 */
const PMID: Record<string, string> = {
  'src.bodyparts3d': '18835852',
  'src.acs-2025': '40014670',
  'src.udmi-2018': '30571511',
  'src.af-2023': '38033089',
  'src.svt-2015': '26399663',
  'src.brady-2018': '30586772',
  'src.va-scd-2017': '29084731',
  'src.hf-2022': '35363499',
  'src.vhd-2020': '33332150',
  'src.hcm-2024': '38718139',
  'src.pericardial-2015': '26320112',
  'src.aortic-2022': '36322642',
  'src.achd-2018': '30586767',
  'src.pe-esc-2019': '31504429',
  'src.scai-shock-2022': '35115207',
  'src.scad-2018': '29472380',
  'src.takotsubo-2018': '29850871',
  'src.pacing-2021': '34455430',
  'src.cap-2019': '31573350',
  'src.ards-berlin-2012': '22797452',
  'src.ards-global-2024': '37487152',
  'src.ardsnet-2000': '10793162',
  'src.spirometry-2019': '31613151',
  'src.bts-pleural-2023': '37433578',
  'src.bts-oxygen-2017': '28507176',
  'src.ssc-2021': '34605781',
  'src.sepsis3-2016': '26903338',
  'src.anaphylaxis-2020': '33204386',
  'src.ph-esc-2022': '36017548',
  'src.osa-aasm-2017': '28162150',
  'src.ipf-2022': '35486072',
  'src.tb-ats-2017': '27932390',
  'src.kdigo-ckd-2024': '38490803',
  'src.ckd-epi-2021': '34554658',
  'src.dka-consensus-2024': '39052901',
  'src.hyperkalemia-kdigo-2020': '31706619',
};

export const SOURCES: SourceRecord[] = LISTED.map((r) =>
  PMID[r.id] ? { ...r, pmid: PMID[r.id], checked: 'citation-verified' as const, accessed: '2026-12-06' } : r);

export const SOURCE_BY_ID: Record<string, SourceRecord> = Object.fromEntries(SOURCES.map((x) => [x.id, x]));

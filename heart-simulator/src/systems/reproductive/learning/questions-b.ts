import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Reproductive question bank, part B: conditions and emergencies, examination and screening, birth and the newborn,
 * and drugs (principles only, no doses).
 * Every keyed answer rests on a statement of the canonical page(s) in `refs` (draft: awaiting clinical review).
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
): Question => ({ id: `reproductive.q.${slug}`, topic, type, stem, options, answer, explanation, refs, ...(roles ? { roles } : {}), difficulty, sources });

const EARLY = 'Early pregnancy';
const HYPERTENSION = 'Hypertension in pregnancy';
const BLEEDING = 'Bleeding and birth emergencies';
const GYN = 'Gynecological and breast conditions';
const INFECTION = 'Sexually transmitted infections';
const MALE = 'Testes and prostate';
const PROCEDURES = 'Examination, screening and birth';
const DRUGS = 'Drugs';

const OPENSTAX = 'src.openstax-ap2e';
const WILLIAMS = 'src.williams-obstetrics';
const ECTOPIC = 'src.ectopic-acog-2018';
const LOSS = 'src.pregnancy-loss-acog-2018';
const PREE = 'src.preeclampsia-acog-2020';
const PPH = 'src.pph-acog-2017';
const WHO_PPH = 'src.who-pph-2012';
const STI = 'src.sti-cdc-2021';
const MEC = 'src.contraception-mec-2024';

const ACUTE_ROLES: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor'];

export const PART: Question[] = [
  // ─── Early pregnancy (4) ─────────────────────────────────────────────────
  q(
    'ruptured-ectopic-shock', EARLY, 'decision', 2,
    'A 29-year-old with six weeks of missed period has sudden lower abdominal pain, shoulder-tip pain and fainted at home. Heart rate 128/min, blood pressure 82/50 mmHg, positive urine pregnancy test. What is the priority?',
    ['Arrange an outpatient ultrasound for the next morning', 'Repeat the pregnancy test with a blood sample before doing anything else', 'Treat as hemorrhagic shock from a ruptured ectopic pregnancy: resuscitate and get emergency gynecology and surgery involved', 'Give pain relief and observe for an hour'],
    2,
    'A positive pregnancy test, pain and shock mean a ruptured [[cond.ectopic-pregnancy|ectopic pregnancy]] until proven otherwise; blood in the abdomen can irritate the diaphragm and cause shoulder-tip pain. Resuscitation and urgent surgery come first; bedside ultrasound may show free fluid but must not delay surgery ([[proc.pelvic-ultrasound]]).',
    ['cond.ectopic-pregnancy', 'find.pelvic-pain', 'proc.pelvic-ultrasound'], [ECTOPIC, WILLIAMS], ACUTE_ROLES,
  ),
  q(
    'pregnancy-unknown-location', EARLY, 'decision', 3,
    'A stable patient with a positive pregnancy test and mild pain has a transvaginal ultrasound that shows neither an intrauterine nor an ectopic pregnancy. What is the usual next step?',
    ['Reassure that the pregnancy has ended and discharge without follow-up', 'Repeat quantitative hCG measurements over days, with repeat ultrasound, under clear safety-net advice', 'Proceed directly to laparoscopy in every case', 'Start treatment for miscarriage without further tests'],
    1,
    'This is a "pregnancy of unknown location": it may be an early intrauterine pregnancy, a [[cond.miscarriage|miscarriage]] or an [[cond.ectopic-pregnancy|ectopic pregnancy]]. In a stable patient, the trend in serial [[lab.hcg|hCG]] values together with repeat [[proc.pelvic-ultrasound|ultrasound]] usually sorts this out; the patient must know to return at once with worse pain, fainting or heavy bleeding.',
    ['cond.ectopic-pregnancy', 'lab.hcg', 'proc.pelvic-ultrasound', 'cond.miscarriage'], [ECTOPIC],
  ),
  q(
    'early-loss-rh-status', EARLY, 'decision', 2,
    'A patient with bleeding at eight weeks of pregnancy is having a miscarriage. Which blood result could change her treatment in a way unrelated to the bleeding itself?',
    ['Her serum potassium', 'Her white cell count', 'Her thyroid-stimulating hormone', 'Her Rh(D) blood group'],
    3,
    'If she is Rh(D)-negative, [[drug.anti-d-immunoglobulin|anti-D immunoglobulin]] may be offered to prevent sensitization that could harm a future pregnancy; recommendations for very early pregnancy differ between guidelines and have changed over time ([[cond.miscarriage]], [[lab.type-and-screen]]). Blood loss is assessed separately.',
    ['cond.miscarriage', 'drug.anti-d-immunoglobulin', 'lab.type-and-screen'], [LOSS, WILLIAMS],
  ),
  q(
    'hyperemesis-thiamine', EARLY, 'safety', 2,
    'A patient at 10 weeks has vomited for several weeks, has lost weight and is dehydrated. Before glucose-containing fluids are given, which vitamin is important to replace to prevent a serious neurological complication?',
    ['Thiamine (vitamin B1)', 'Vitamin C', 'Vitamin K', 'Vitamin D'],
    0,
    'Prolonged vomiting in [[cond.hyperemesis-gravidarum|hyperemesis gravidarum]] can deplete thiamine, and glucose given without it can precipitate Wernicke encephalopathy (confusion, eye movement problems, unsteadiness). Electrolytes such as [[lab.potassium|potassium]] also need checking.',
    ['cond.hyperemesis-gravidarum', 'lab.potassium'], [WILLIAMS],
  ),

  // ─── Hypertension in pregnancy (6) ───────────────────────────────────────
  q(
    'preeclampsia-definition', HYPERTENSION, 'recall', 1,
    'Which best describes pre-eclampsia?',
    ['High blood pressure that was present before pregnancy', 'Protein in the urine in the first trimester with normal blood pressure', 'New high blood pressure after 20 weeks of pregnancy with protein in the urine or signs of organ involvement', 'Seizures in a pregnant patient with a history of epilepsy'],
    2,
    '[[cond.pre-eclampsia|Pre-eclampsia]] is new hypertension after 20 weeks with proteinuria, or, without proteinuria, with features such as low platelets, impaired liver or kidney function, pulmonary edema, or new headache or visual symptoms. Hypertension before pregnancy is chronic hypertension, which can be complicated by superimposed pre-eclampsia.',
    ['cond.pre-eclampsia', 'lab.urinalysis'], [PREE],
  ),
  q(
    'preeclampsia-severe-feature', HYPERTENSION, 'interpretation', 2,
    'In a patient with pre-eclampsia at 34 weeks, which new symptom is a severe feature that needs urgent escalation?',
    ['Mild ankle swelling at the end of the day', 'A persistent headache with flashing lights in her vision', 'Heartburn after large meals', 'Needing to pass urine more often'],
    1,
    'New persistent headache or visual disturbance, and pain under the right ribs or in the upper abdomen, are severe features of [[cond.pre-eclampsia|pre-eclampsia]] and can come before [[cond.eclampsia|eclampsia]] or [[cond.hellp-syndrome|HELLP syndrome]]. Ankle swelling is common in normal pregnancy and is not used for diagnosis.',
    ['cond.pre-eclampsia', 'cond.eclampsia', 'cond.hellp-syndrome'], [PREE],
  ),
  q(
    'preeclampsia-postpartum', HYPERTENSION, 'safety', 2,
    'Five days after an uncomplicated birth, a patient calls an ambulance with a severe headache and a blood pressure of 168/112 mmHg. What should the crew keep in mind?',
    ['Pre-eclampsia cannot occur after the placenta has been delivered', 'A postpartum headache is almost always from lack of sleep', 'High blood pressure after birth needs no treatment', 'Pre-eclampsia and eclampsia can first appear in the days to weeks after birth'],
    3,
    '[[cond.pre-eclampsia|Pre-eclampsia]] and [[cond.eclampsia|eclampsia]] can present for the first time after birth, so severe hypertension with headache in the [[phys.puerperium|postpartum weeks]] needs urgent obstetric assessment. Asking every recently pregnant patient about the pregnancy and birth is part of the history.',
    ['cond.pre-eclampsia', 'cond.eclampsia', 'phys.puerperium'], [PREE], ACUTE_ROLES,
  ),
  q(
    'eclampsia-magnesium', HYPERTENSION, 'decision', 1,
    'A patient at 37 weeks has a generalized seizure that has stopped. She is on her left side with an open airway. Which drug is first-line to prevent further eclamptic seizures?',
    ['Phenytoin', 'Oral acetaminophen', 'Magnesium sulfate', 'Furosemide'],
    2,
    '[[magnesium-sulfate|Magnesium sulfate]] is the first-line drug to treat and prevent seizures in [[cond.eclampsia|eclampsia]], given per local protocol; other anticonvulsants are less effective for this purpose. Airway, left lateral positioning ([[proc.positioning-in-late-pregnancy]]), blood pressure control and planning the birth follow.',
    ['cond.eclampsia', 'magnesium-sulfate', 'proc.positioning-in-late-pregnancy'], [PREE, WILLIAMS], ['paramedic', 'er-nurse', 'er-doctor'],
  ),
  q(
    'magnesium-toxicity-reflexes', HYPERTENSION, 'safety', 3,
    'A patient is receiving a magnesium sulfate infusion for pre-eclampsia with severe features. Which bedside finding is an early sign that the magnesium level may be too high?',
    ['Loss of the patellar (knee-jerk) reflexes', 'A rise in heart rate', 'Increased urine output', 'Brisk reflexes with clonus'],
    0,
    'Rising magnesium levels first abolish deep tendon reflexes, then depress breathing and, at higher levels, cause cardiac arrest; reflexes, breathing rate and urine output (magnesium is excreted by the kidneys) are monitored ([[magnesium-sulfate]], [[lab.magnesium]]). Brisk reflexes with clonus are a feature of [[cond.pre-eclampsia|pre-eclampsia]] itself, not of toxicity.',
    ['magnesium-sulfate', 'lab.magnesium', 'cond.pre-eclampsia'], [PREE, WILLIAMS], ['er-nurse', 'er-doctor', 'nursing-student'],
  ),
  q(
    'hellp-components', HYPERTENSION, 'recall', 1,
    'What do the letters of HELLP syndrome stand for?',
    ['Hypertension, Edema, Low protein, Pain', 'Hemorrhage, Eclampsia, Liver failure, Proteinuria', 'Headache, Elevated blood pressure, Low urine output, Pulmonary edema', 'Hemolysis, Elevated Liver enzymes, Low Platelets'],
    3,
    '[[cond.hellp-syndrome|HELLP syndrome]] is hemolysis ([[lab.ldh]], [[lab.haptoglobin]]), elevated liver enzymes ([[lab.ast]]) and a low [[lab.platelet-count|platelet count]]. It is a severe form of the [[cond.pre-eclampsia|pre-eclampsia]] spectrum and can occur with normal or only mildly raised blood pressure, often with upper abdominal pain.',
    ['cond.hellp-syndrome', 'lab.platelet-count', 'lab.ast', 'lab.ldh'], [PREE, WILLIAMS],
  ),
  // ─── Bleeding and birth emergencies (5) ──────────────────────────────────
  q(
    'abruption-painful-tender-uterus', BLEEDING, 'interpretation', 2,
    'At 33 weeks a patient has sudden constant abdominal pain, a little dark vaginal bleeding and a hard, tender uterus. Her heart rate is rising. Which condition fits best, and what is the trap?',
    ['Placental abruption; the visible bleeding can underestimate the blood loss hidden behind the placenta', 'Placenta previa; the bleeding is always heavy and painless', 'Normal labor; contractions explain the pain completely', 'Urinary tract infection; the bleeding comes from the bladder'],
    0,
    '[[cond.placental-abruption|Placental abruption]] — the placenta separating before birth — classically causes pain, a firm tender uterus and bleeding that may be partly concealed, so shock and fetal distress can be out of proportion to what is seen. Severe abruption can also trigger a clotting disorder ([[lab.fibrinogen]]). Painless bright red bleeding suggests [[cond.placenta-previa|placenta previa]] instead.',
    ['cond.placental-abruption', 'cond.placenta-previa', 'find.bleeding-in-pregnancy', 'lab.fibrinogen'], [WILLIAMS], ACUTE_ROLES,
  ),
  q(
    'pph-four-ts-tone', BLEEDING, 'recall', 1,
    'The causes of postpartum hemorrhage are often remembered as the "four Ts": tone, trauma, tissue and thrombin. Which is the most common cause?',
    ['Trauma to the birth canal', 'Tone: the uterus fails to contract (atony)', 'Tissue: retained placenta', 'Thrombin: a clotting disorder'],
    1,
    'Uterine atony is the commonest cause of [[cond.postpartum-hemorrhage|postpartum hemorrhage]], which is why [[proc.uterine-massage|uterine massage]] and uterotonic drugs such as [[drug.oxytocin|oxytocin]] are first steps. The other Ts are looked for at the same time, particularly when the uterus is firm but bleeding continues.',
    ['cond.postpartum-hemorrhage', 'proc.uterine-massage', 'drug.oxytocin'], [PPH, WHO_PPH],
  ),
  q(
    'pph-vital-signs-late', BLEEDING, 'safety', 2,
    'Why can vital signs give false reassurance in a patient bleeding after birth?',
    ['Pregnancy lowers the heart rate so tachycardia cannot occur', 'Blood pressure rises with bleeding in the postpartum period', 'The expanded blood volume of pregnancy lets a healthy patient lose a large volume before blood pressure falls', 'Oxygen saturation drops first and is the only reliable sign'],
    2,
    'Pregnancy increases blood volume, so a healthy patient can compensate for considerable blood loss and hypotension may appear late ([[phys.maternal-adaptations-to-pregnancy]]). Measuring or weighing blood loss, watching the trend in heart rate and calling for help early matter in [[cond.postpartum-hemorrhage|postpartum hemorrhage]]. The [[tool.pregnancy-timeline]] shows the changes in blood volume.',
    ['cond.postpartum-hemorrhage', 'phys.maternal-adaptations-to-pregnancy', 'tool.pregnancy-timeline'], [PPH, WILLIAMS], ACUTE_ROLES,
  ),
  q(
    'shoulder-dystocia-mcroberts', BLEEDING, 'decision', 2,
    'During a birth the head delivers, then pulls back tight against the perineum and the shoulders do not follow with gentle traction. After calling for help, which first manoeuvre is commonly recommended?',
    ['Pushing hard on the top of the uterus (fundal pressure)', 'Pulling strongly on the baby\'s head', 'Asking the patient to stand and walk', 'Flexing the patient\'s thighs back onto the abdomen (McRoberts) with pressure just above the pubic bone'],
    3,
    'In [[cond.shoulder-dystocia|shoulder dystocia]] the front shoulder is caught behind the pubic bone. McRoberts positioning with suprapubic pressure is the usual first step; fundal pressure and strong traction on the head can worsen the impaction and injure the baby\'s brachial plexus ([[proc.vaginal-birth]]).',
    ['cond.shoulder-dystocia', 'proc.vaginal-birth'], ['src.shoulder-dystocia-acog-2017', WILLIAMS], ['paramedic', 'er-nurse', 'er-doctor'],
  ),
  q(
    'cord-prolapse-relieve-pressure', BLEEDING, 'decision', 2,
    'Waters break at home and a loop of umbilical cord is seen at the vaginal opening. The baby is not yet born. What is the aim of the immediate care?',
    ['Keep the presenting part off the cord (for example knee-chest position or a gloved hand lifting it) and transfer urgently', 'Push the cord back into the uterus and wait for labor', 'Clamp and cut the cord straight away', 'Ask the patient to push hard to speed up the birth at home'],
    0,
    'In [[cond.cord-prolapse|cord prolapse]] the baby\'s presenting part compresses the cord and cuts off its oxygen supply. Relieving pressure (positioning, lifting the presenting part, handling the cord as little as possible) and urgent transfer for birth are the aims; cutting the cord would remove the fetus\'s only oxygen supply. Monitoring is covered in [[proc.fetal-heart-monitoring]].',
    ['cond.cord-prolapse', 'proc.fetal-heart-monitoring'], [WILLIAMS], ACUTE_ROLES,
  ),

  // ─── Gynecological and breast conditions (7) ─────────────────────────────
  q(
    'mastitis-keep-feeding', GYN, 'decision', 1,
    'Three weeks after birth a breastfeeding patient has a painful, red, warm area on one breast and a mild fever. What advice about feeding is usually given?',
    ['Stop breastfeeding from both breasts until symptoms go', 'Stop feeding from the affected breast only, for two weeks', 'Continue breastfeeding or expressing so that the breast keeps emptying', 'Breastfeeding is unsafe for the baby while the patient has a fever'],
    2,
    'In [[cond.mastitis|mastitis]] continuing to feed or express helps resolve it, and breast milk is generally safe for the baby. A tender, fluctuant lump, worsening illness or signs of sepsis need review for an abscess ([[anat.breast]], [[phys.lactation]]).',
    ['cond.mastitis', 'phys.lactation', 'anat.breast'], [WILLIAMS],
  ),
  q(
    'ovarian-torsion-doppler', GYN, 'interpretation', 3,
    'A 22-year-old has sudden severe one-sided pelvic pain with vomiting. Ultrasound shows an enlarged ovary with a cyst, and Doppler shows some blood flow in the ovary. Does the flow rule out ovarian torsion?',
    ['Yes, flow on Doppler excludes torsion', 'Yes, but only if the pregnancy test is negative', 'No, but only in patients after menopause', 'No; flow can be present in torsion, and the clinical picture decides on surgery'],
    3,
    'Because the ovary has a dual blood supply and twisting may be partial or intermittent, Doppler flow does not exclude [[cond.ovarian-torsion|ovarian torsion]]; a strong clinical suspicion leads to surgical assessment ([[proc.pelvic-ultrasound]]). An enlarged ovary, often with a [[cond.ovarian-cysts|cyst]], is the usual setting.',
    ['cond.ovarian-torsion', 'proc.pelvic-ultrasound', 'cond.ovarian-cysts'], [WILLIAMS, OPENSTAX],
  ),
  q(
    'pcos-diagnosis', GYN, 'recall', 2,
    'In adults, polycystic ovary syndrome is diagnosed when, after other causes are excluded, two of three features are present. Which set is it?',
    ['Pelvic pain, heavy periods and infertility', 'Weight gain, acne and hair loss', 'Raised prolactin, headaches and milky nipple discharge', 'Irregular or absent ovulation, clinical or biochemical excess androgens, and polycystic ovaries on ultrasound (or a raised anti-Müllerian hormone)'],
    3,
    'The international guideline uses ovulatory dysfunction, hyperandrogenism (such as hirsutism or raised androgens) and polycystic ovarian morphology on ultrasound or raised anti-Müllerian hormone in adults, after excluding thyroid disease, high prolactin and other causes ([[cond.polycystic-ovary-syndrome]]). [[find.hirsutism|Hirsutism]] and [[find.amenorrhea|absent periods]] are common presenting features.',
    ['cond.polycystic-ovary-syndrome', 'find.hirsutism', 'find.amenorrhea'], ['src.pcos-2023'],
  ),
  q(
    'endometriosis-pattern', GYN, 'interpretation', 2,
    'Which symptom pattern most suggests endometriosis?',
    ['Painful periods that started at the first period and have stayed the same', 'Pain with periods, deep pain during intercourse and pain on bowel movements around the period', 'Painless heavy bleeding with clots', 'Fever, vaginal discharge and pain that started after a new partner'],
    1,
    '[[cond.endometriosis|Endometriosis]] — tissue like the endometrium growing outside the uterus — typically causes cyclical pelvic pain, [[find.dysmenorrhea|dysmenorrhea]], deep dyspareunia and painful bowel movements or urination around the period, and can affect fertility. Diagnosis can be delayed for years; current guidance allows treatment on clinical and imaging grounds without laparoscopy first.',
    ['cond.endometriosis', 'find.dysmenorrhea', 'cond.infertility'], ['src.endometriosis-eshre-2022'],
  ),
  q(
    'fibroids-iron-deficiency', GYN, 'interpretation', 2,
    'A 44-year-old with known fibroids has heavy periods and is tired and breathless on stairs. Which blood result would you expect?',
    ['A low hemoglobin with low ferritin (iron deficiency anemia)', 'A raised platelet count with high ferritin', 'A raised hemoglobin from dehydration', 'A raised white cell count from infection of the fibroid'],
    0,
    'Heavy menstrual bleeding from [[cond.uterine-fibroids|fibroids]] commonly causes [[cond.iron-deficiency-anemia|iron deficiency anemia]], with low [[lab.hemoglobin|hemoglobin]] and low [[lab.ferritin|ferritin]]. Fibroids are one of the structural causes in the PALM-COEIN classification of [[find.abnormal-vaginal-bleeding|abnormal uterine bleeding]].',
    ['cond.uterine-fibroids', 'cond.iron-deficiency-anemia', 'lab.ferritin', 'find.abnormal-vaginal-bleeding'], ['src.aub-figo-2011'],
  ),
  q(
    'breast-lump-triple-assessment', GYN, 'decision', 2,
    'A 48-year-old finds a new, firm lump in her breast. What is the standard approach to assessment?',
    ['Reassure her and review in a year if it is painless', 'Triple assessment: clinical examination, imaging, and a needle biopsy where indicated', 'Ultrasound alone, because mammography is not used under 50', 'A tumor marker blood test to decide whether imaging is needed'],
    1,
    'A new [[find.breast-lump|breast lump]] is assessed with clinical [[proc.breast-examination|examination]], [[proc.breast-imaging|imaging]] (mammography and/or ultrasound depending on age) and tissue sampling where needed; together these are more reliable than any single test. Tumor markers are not used to diagnose [[cond.breast-cancer|breast cancer]].',
    ['find.breast-lump', 'proc.breast-examination', 'proc.breast-imaging', 'cond.breast-cancer'], ['src.breast-screening-uspstf-2024', OPENSTAX],
  ),
  q(
    'cervical-cancer-hpv', GYN, 'recall', 1,
    'Almost all cervical cancers are caused by persistent infection with which agent?',
    ['Herpes simplex virus', 'Chlamydia trachomatis', 'High-risk types of human papillomavirus (HPV)', 'Candida albicans'],
    2,
    'Persistent infection with high-risk HPV types causes almost all [[cond.cervical-cancer|cervical cancers]], usually over years via precancerous changes in the [[anat.cervix|transformation zone]]. That long precancerous phase is what [[proc.cervical-screening|cervical screening]] and HPV vaccination target.',
    ['cond.cervical-cancer', 'proc.cervical-screening', 'anat.cervix'], ['src.cervical-screening-uspstf-2018'],
  ),
  // ─── Sexually transmitted infections (1) ─────────────────────────────────
  q(
    'pid-low-threshold-partners', INFECTION, 'decision', 2,
    'A sexually active 20-year-old has lower abdominal pain, and on examination there is cervical motion tenderness. Pregnancy test is negative and no other cause is found. What is the usual approach?',
    ['Wait for swab results before any treatment', 'Treat only if a pelvic ultrasound shows an abscess', 'Treat only the patient; partners do not need to be involved', 'Start empirical antibiotics for pelvic inflammatory disease, test for infections, and arrange partner evaluation and treatment'],
    3,
    'Because no single test confirms [[cond.pelvic-inflammatory-disease|pelvic inflammatory disease]] and delay raises the risk of tubal damage, [[cond.infertility|infertility]] and [[cond.ectopic-pregnancy|ectopic pregnancy]], guidelines advise a low threshold for empirical treatment on clinical grounds ([[drug.antibiotics-sexually-transmitted-infections]]). Testing ([[proc.sti-testing]]) and partner treatment prevent reinfection.',
    ['cond.pelvic-inflammatory-disease', 'drug.antibiotics-sexually-transmitted-infections', 'proc.sti-testing'], [STI],
  ),

  // ─── Testes and prostate (2) ─────────────────────────────────────────────
  q(
    'torsion-do-not-delay-for-imaging', MALE, 'safety', 2,
    'A 14-year-old has classic signs of testicular torsion that began three hours ago. Scrotal ultrasound is not available for several hours. What is the right course?',
    ['Wait for the ultrasound, because surgery without imaging is never justified', 'Urgent surgical (urology) assessment for exploration without waiting for imaging', 'Treat for epididymitis with antibiotics and review tomorrow', 'Send him home with pain relief and advise return if it worsens'],
    1,
    '[[cond.testicular-torsion|Testicular torsion]] is a surgical emergency in which the chance of saving the testis falls with every hour. When the clinical picture is clear, exploration should not wait for [[proc.scrotal-ultrasound|ultrasound]]; imaging helps mainly when the diagnosis is uncertain ([[find.scrotal-pain]]).',
    ['cond.testicular-torsion', 'proc.scrotal-ultrasound', 'find.scrotal-pain'], [OPENSTAX], ACUTE_ROLES,
  ),
  q(
    'bph-retention-medicines', MALE, 'safety', 2,
    'A 72-year-old with an enlarged prostate cannot pass urine after taking an over-the-counter cold remedy. Which ingredients are most likely to have contributed?',
    ['Vitamin C and zinc', 'A decongestant such as pseudoephedrine or a sedating antihistamine', 'Acetaminophen', 'Saline nasal spray'],
    1,
    'Decongestants tighten the smooth muscle of the bladder neck and prostate (alpha stimulation), and sedating antihistamines such as [[diphenhydramine]] weaken bladder contraction (anticholinergic effect); either can tip [[cond.benign-prostatic-hyperplasia|benign prostatic hyperplasia]] into acute [[cond.urinary-retention|urinary retention]], which needs bladder drainage.',
    ['cond.benign-prostatic-hyperplasia', 'cond.urinary-retention', 'anat.prostate'], ['src.bph-aua-2023'],
  ),

  // ─── Examination, screening and birth (5) ────────────────────────────────
  q(
    'cervical-screening-targets', PROCEDURES, 'recall', 1,
    'What does cervical screening look for?',
    ['Cervical cancer that is already causing symptoms', 'Chlamydia and gonorrhea infection', 'Ovarian cancer', 'High-risk HPV infection and/or precancerous cell changes, so they can be treated before cancer develops'],
    3,
    '[[proc.cervical-screening|Cervical screening]] uses cytology, HPV testing or both to find high-risk HPV and precancerous changes in people without symptoms. It does not screen for ovarian cancer, and symptoms such as bleeding after intercourse need diagnostic assessment rather than a routine screening test ([[cond.cervical-cancer]]).',
    ['proc.cervical-screening', 'cond.cervical-cancer'], ['src.cervical-screening-uspstf-2018'],
  ),
  q(
    'cpr-manual-uterine-displacement', PROCEDURES, 'safety', 2,
    'During cardiac arrest in a patient whose uterus reaches the umbilicus or higher, what is added to standard chest compressions?',
    ['Compressions are paused every minute to listen to the fetal heart', 'Compressions are done with the patient on her right side', 'Continuous manual displacement of the uterus to the left to relieve aortocaval compression', 'No change: pregnancy does not alter resuscitation'],
    2,
    'A large uterus compresses the inferior vena cava and reduces venous return, so manual left uterine displacement accompanies high-quality compressions on a firm surface; early obstetric and neonatal help is called for, and emergency delivery may be considered ([[proc.positioning-in-late-pregnancy]], [[phys.maternal-adaptations-to-pregnancy]]).',
    ['proc.positioning-in-late-pregnancy', 'phys.maternal-adaptations-to-pregnancy'], [WILLIAMS], ['emt', 'paramedic', 'er-nurse', 'er-doctor'],
  ),
  q(
    'fhr-baseline-normal-range', PROCEDURES, 'recall', 1,
    'In electronic fetal monitoring, what is the normal range for the baseline fetal heart rate?',
    ['60–100 beats per minute', '110–160 beats per minute', '160–200 beats per minute', '80–120 beats per minute'],
    1,
    'The NICHD definitions set a normal baseline of 110–160 beats per minute, assessed over a 10-minute window; below is bradycardia and above is tachycardia ([[proc.fetal-heart-monitoring]], [[find.fetal-heart-rate-patterns]]). Baseline is only one feature: variability, accelerations and decelerations are described too.',
    ['proc.fetal-heart-monitoring', 'find.fetal-heart-rate-patterns', 'tool.fetal-monitoring-trainer'], ['src.fetal-monitoring-nichd-2008'],
  ),
  q(
    'apgar-not-for-starting-resus', PROCEDURES, 'safety', 2,
    'A newborn is limp and not breathing at birth. A colleague says to wait for the 1-minute Apgar score before deciding whether to help. Why is that wrong?',
    ['The Apgar score is only valid in preterm infants', 'The Apgar score must be done by a physician', 'The Apgar score describes the newborn\'s condition and response; it is not used to decide whether to start resuscitation, which begins at once', 'The Apgar score is recorded only at 10 minutes'],
    2,
    'The [[proc.newborn-assessment|Apgar score]] (heart rate, breathing, muscle tone, reflex irritability, color, scored at 1 and 5 minutes) records condition and response. A newborn who is not breathing needs the initial steps and ventilation straight away ([[proc.neonatal-resuscitation]]).',
    ['proc.newborn-assessment', 'proc.neonatal-resuscitation'], ['src.apgar-1953', 'src.neonatal-resus-2025'], ['emt', 'paramedic', 'er-nurse', 'er-doctor'],
  ),
  q(
    'neonatal-ventilation-key', PROCEDURES, 'recall', 2,
    'In neonatal resuscitation, which single intervention is the most important for a newborn who is not breathing adequately after the initial steps?',
    ['Effective ventilation of the lungs', 'Chest compressions', 'Intravenous fluids', 'Epinephrine'],
    0,
    'Most newborns who need help have a breathing problem rather than a primary heart problem; their [[anat.fetal-circulation|fetal lungs]] must fill with air, so effective positive-pressure ventilation is the key step and usually brings the heart rate up. Compressions and [[epinephrine]] are added only if the heart rate stays low despite effective ventilation ([[proc.neonatal-resuscitation]]).',
    ['proc.neonatal-resuscitation', 'anat.fetal-circulation'], ['src.neonatal-resus-2025'],
  ),

  // ─── Drugs (5) ──────────────────────────────────────────────────────────
  q(
    'tocolytics-buy-time', DRUGS, 'recall', 2,
    'In preterm labor, what is the main purpose of a tocolytic drug?',
    ['To stop labor permanently and carry the pregnancy to term', 'To delay birth for a short time, allowing antenatal corticosteroids to act and transfer to a unit with neonatal care', 'To induce labor in a controlled way', 'To prevent infection of the membranes'],
    1,
    '[[drug.tocolytics|Tocolytics]] can suppress contractions for a limited time; their value lies in using that window for antenatal corticosteroids, magnesium for fetal neuroprotection where indicated, and in-utero transfer ([[cond.preterm-labor]]). They have not been shown to prolong pregnancy for long, and are avoided when continuing the pregnancy is unsafe.',
    ['drug.tocolytics', 'cond.preterm-labor'], [WILLIAMS],
  ),
  q(
    'five-ari-lowers-psa', DRUGS, 'interpretation', 3,
    'A man has taken a 5-alpha-reductase inhibitor for benign prostatic hyperplasia for a year. How does this affect interpretation of his prostate-specific antigen (PSA)?',
    ['It has no effect on PSA', 'It doubles PSA, so a high value is expected', 'It lowers PSA, roughly by half after several months, so values need adjusting and a rise on treatment needs attention', 'It makes PSA unmeasurable'],
    2,
    '[[drug.five-alpha-reductase-inhibitors|5-alpha-reductase inhibitors]] block conversion of testosterone to dihydrotestosterone, shrink the prostate and lower PSA ([[lab.tumor-markers]]). Ignoring this can hide [[cond.prostate-cancer|prostate cancer]]; a PSA that rises while on treatment deserves review.',
    ['drug.five-alpha-reductase-inhibitors', 'cond.prostate-cancer', 'cond.benign-prostatic-hyperplasia', 'lab.tumor-markers'], ['src.bph-aua-2023'],
  ),
  q(
    'estrogen-contraception-migraine-aura', DRUGS, 'safety', 2,
    'A 30-year-old who has migraine with aura asks about contraception. Which option is generally considered unacceptable for her because of stroke risk?',
    ['A copper intrauterine device', 'A progestogen-only implant', 'Condoms', 'A combined (estrogen-containing) pill'],
    3,
    'Under the US Medical Eligibility Criteria, combined estrogen-containing contraception carries an unacceptable risk in migraine with aura because estrogen adds to the risk of ischemic stroke ([[drug.hormonal-contraceptives]]). Progestogen-only and non-hormonal methods are generally usable.',
    ['drug.hormonal-contraceptives'], [MEC],
  ),
  q(
    'mht-progestogen-with-uterus', DRUGS, 'recall', 2,
    'Why does a menopausal patient who still has a uterus take a progestogen along with estrogen therapy?',
    ['To lower the risk of endometrial hyperplasia and cancer caused by unopposed estrogen', 'To make the estrogen work faster on hot flushes', 'To prevent breast tenderness', 'To protect against osteoporosis, which estrogen does not affect'],
    0,
    'Estrogen alone stimulates the endometrium and raises the risk of hyperplasia and cancer, so a progestogen is added when the uterus is present ([[drug.menopausal-hormone-therapy]], [[find.menopausal-symptoms]]). Estrogen itself does reduce bone loss ([[phys.puberty-and-menopause]]).',
    ['drug.menopausal-hormone-therapy', 'find.menopausal-symptoms', 'phys.puberty-and-menopause'], ['src.menopause-ht-2022'],
  ),
  q(
    'emergency-contraception-copper-iud', DRUGS, 'recall', 2,
    'Which method of emergency contraception is the most effective?',
    ['Levonorgestrel tablets taken three days later', 'A copper intrauterine device inserted within the recommended window', 'A combined pill taken the next morning', 'Douching after intercourse'],
    1,
    'A copper IUD is the most effective emergency contraception and then continues as ongoing contraception; oral methods are less effective, especially as time passes ([[drug.emergency-contraception]]). Douching does not prevent pregnancy. Emergency contraception works before implantation and does not end an established pregnancy.',
    ['drug.emergency-contraception', 'drug.hormonal-contraceptives'], [MEC],
  ),
];

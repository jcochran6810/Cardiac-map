import type { ModulePlan } from '@/platform/modules/types';

/**
 * The planned content of the reproductive module: canonical ids only, no content. Every id is unique across the platform
 * and each concept has exactly one owner (see docs/full-body/AUTHORING_GUIDE.md §1.8).
 */
export const PLAN: ModulePlan = {
  system: 'reproductive',
  articles: [
    // anatomy — Ovaries, uterus and vagina
    { id: 'anat.ovaries', title: 'Ovaries', kind: 'anatomy', group: 'Ovaries, uterus and vagina' },
    { id: 'anat.uterine-tubes', title: 'Uterine (fallopian) tubes', kind: 'anatomy', group: 'Ovaries, uterus and vagina' },
    { id: 'anat.uterus', title: 'Uterus', kind: 'anatomy', group: 'Ovaries, uterus and vagina' },
    { id: 'anat.cervix', title: 'Cervix', kind: 'anatomy', group: 'Ovaries, uterus and vagina' },
    { id: 'anat.vagina-and-vulva', title: 'Vagina and vulva', kind: 'anatomy', group: 'Ovaries, uterus and vagina' },
    // anatomy — Testes, prostate and penis
    { id: 'anat.testes', title: 'Testes and epididymis', kind: 'anatomy', group: 'Testes, prostate and penis' },
    { id: 'anat.scrotum-and-spermatic-cord', title: 'Scrotum and spermatic cord', kind: 'anatomy', group: 'Testes, prostate and penis' },
    { id: 'anat.prostate', title: 'Prostate and seminal vesicles', kind: 'anatomy', group: 'Testes, prostate and penis' },
    { id: 'anat.penis', title: 'Penis', kind: 'anatomy', group: 'Testes, prostate and penis' },
    // anatomy — Breast and pelvic support
    { id: 'anat.breast', title: 'Breast', kind: 'anatomy', group: 'Breast and pelvic support' },
    { id: 'anat.pelvic-floor', title: 'Pelvic floor', kind: 'anatomy', group: 'Breast and pelvic support' },
    // anatomy — Pregnancy
    { id: 'anat.placenta', title: 'Placenta and umbilical cord', kind: 'anatomy', group: 'Pregnancy' },
    { id: 'anat.amniotic-sac', title: 'Amniotic sac and fluid', kind: 'anatomy', group: 'Pregnancy' },
    { id: 'anat.fetal-circulation', title: 'Fetal circulation', kind: 'anatomy', group: 'Pregnancy' },
    // physiology — Hormones and gametes
    { id: 'phys.hpg-axis', title: 'Hypothalamic–pituitary–gonadal axis', kind: 'physiology', group: 'Hormones and gametes' },
    { id: 'phys.sex-hormones', title: 'Estrogen, progesterone and testosterone', kind: 'physiology', group: 'Hormones and gametes' },
    { id: 'phys.menstrual-cycle', title: 'Menstrual cycle', kind: 'physiology', group: 'Hormones and gametes' },
    { id: 'phys.oogenesis', title: 'Oogenesis and ovulation', kind: 'physiology', group: 'Hormones and gametes' },
    { id: 'phys.spermatogenesis', title: 'Spermatogenesis', kind: 'physiology', group: 'Hormones and gametes' },
    { id: 'phys.sexual-response', title: 'Sexual response, erection and ejaculation', kind: 'physiology', group: 'Hormones and gametes' },
    { id: 'phys.puberty-and-menopause', title: 'Puberty and menopause', kind: 'physiology', group: 'Hormones and gametes' },
    // physiology — Pregnancy
    { id: 'phys.fertilization-and-implantation', title: 'Fertilization and implantation', kind: 'physiology', group: 'Pregnancy' },
    { id: 'phys.maternal-adaptations-to-pregnancy', title: 'Physiological changes of pregnancy', kind: 'physiology', group: 'Pregnancy' },
    { id: 'phys.placental-function', title: 'Placental exchange and hormones', kind: 'physiology', group: 'Pregnancy' },
    { id: 'phys.fetal-development', title: 'Fetal development in outline', kind: 'physiology', group: 'Pregnancy' },
    // physiology — Birth and after
    { id: 'phys.labor', title: 'Labor and its stages', kind: 'physiology', group: 'Birth and after' },
    { id: 'phys.puerperium', title: 'Postpartum recovery', kind: 'physiology', group: 'Birth and after' },
    { id: 'phys.lactation', title: 'Lactation', kind: 'physiology', group: 'Birth and after' },
    // finding — Bleeding and pain
    { id: 'find.abnormal-vaginal-bleeding', title: 'Abnormal vaginal bleeding', kind: 'finding', group: 'Bleeding and pain' },
    { id: 'find.bleeding-in-pregnancy', title: 'Vaginal bleeding in pregnancy', kind: 'finding', group: 'Bleeding and pain' },
    { id: 'find.pelvic-pain', title: 'Acute pelvic pain', kind: 'finding', group: 'Bleeding and pain' },
    { id: 'find.dysmenorrhea', title: 'Painful periods (dysmenorrhea)', kind: 'finding', group: 'Bleeding and pain' },
    { id: 'find.amenorrhea', title: 'Amenorrhea', kind: 'finding', group: 'Bleeding and pain' },
    { id: 'find.menopausal-symptoms', title: 'Menopausal symptoms', kind: 'finding', group: 'Bleeding and pain' },
    // finding — Discharge and lesions
    { id: 'find.vaginal-discharge', title: 'Vaginal discharge', kind: 'finding', group: 'Discharge and lesions' },
    { id: 'find.urethral-discharge', title: 'Urethral discharge', kind: 'finding', group: 'Discharge and lesions' },
    { id: 'find.genital-ulcers', title: 'Genital ulcers', kind: 'finding', group: 'Discharge and lesions' },
    // finding — Scrotum and breast
    { id: 'find.scrotal-pain', title: 'Acute scrotal pain and swelling', kind: 'finding', group: 'Scrotum and breast' },
    { id: 'find.breast-lump', title: 'Breast lump', kind: 'finding', group: 'Scrotum and breast' },
    // finding — Labor and fetus
    { id: 'find.signs-of-labor', title: 'Contractions and signs of labor', kind: 'finding', group: 'Labor and fetus' },
    { id: 'find.reduced-fetal-movements', title: 'Reduced fetal movements', kind: 'finding', group: 'Labor and fetus' },
    { id: 'find.fetal-heart-rate-patterns', title: 'Fetal heart rate patterns', kind: 'finding', group: 'Labor and fetus' },
    // condition — Pregnancy
    { id: 'cond.ectopic-pregnancy', title: 'Ectopic pregnancy', kind: 'condition', group: 'Pregnancy' },
    { id: 'cond.miscarriage', title: 'Early pregnancy loss (miscarriage)', kind: 'condition', group: 'Pregnancy' },
    { id: 'cond.hyperemesis-gravidarum', title: 'Hyperemesis gravidarum', kind: 'condition', group: 'Pregnancy' },
    { id: 'cond.pre-eclampsia', title: 'Pre-eclampsia', kind: 'condition', group: 'Pregnancy' },
    { id: 'cond.eclampsia', title: 'Eclampsia', kind: 'condition', group: 'Pregnancy' },
    { id: 'cond.hellp-syndrome', title: 'HELLP syndrome', kind: 'condition', group: 'Pregnancy' },
    { id: 'cond.placental-abruption', title: 'Placental abruption', kind: 'condition', group: 'Pregnancy' },
    { id: 'cond.placenta-previa', title: 'Placenta previa', kind: 'condition', group: 'Pregnancy' },
    { id: 'cond.preterm-labor', title: 'Preterm labor', kind: 'condition', group: 'Pregnancy' },
    // condition — Birth and postpartum
    { id: 'cond.postpartum-hemorrhage', title: 'Postpartum hemorrhage', kind: 'condition', group: 'Birth and postpartum' },
    { id: 'cond.shoulder-dystocia', title: 'Shoulder dystocia', kind: 'condition', group: 'Birth and postpartum' },
    { id: 'cond.cord-prolapse', title: 'Umbilical cord prolapse', kind: 'condition', group: 'Birth and postpartum' },
    { id: 'cond.mastitis', title: 'Mastitis', kind: 'condition', group: 'Birth and postpartum' },
    // condition — Gynecological conditions
    { id: 'cond.ovarian-torsion', title: 'Ovarian torsion', kind: 'condition', group: 'Gynecological conditions' },
    { id: 'cond.ovarian-cysts', title: 'Ovarian cysts', kind: 'condition', group: 'Gynecological conditions' },
    { id: 'cond.polycystic-ovary-syndrome', title: 'Polycystic ovary syndrome', kind: 'condition', group: 'Gynecological conditions' },
    { id: 'cond.endometriosis', title: 'Endometriosis', kind: 'condition', group: 'Gynecological conditions' },
    { id: 'cond.uterine-fibroids', title: 'Uterine fibroids', kind: 'condition', group: 'Gynecological conditions' },
    { id: 'cond.infertility', title: 'Infertility', kind: 'condition', group: 'Gynecological conditions' },
    // condition — Infection
    { id: 'cond.pelvic-inflammatory-disease', title: 'Pelvic inflammatory disease', kind: 'condition', group: 'Infection' },
    { id: 'cond.chlamydia-and-gonorrhea', title: 'Chlamydia and gonorrhea', kind: 'condition', group: 'Infection' },
    { id: 'cond.syphilis', title: 'Syphilis', kind: 'condition', group: 'Infection' },
    // condition — Testes and prostate
    { id: 'cond.testicular-torsion', title: 'Testicular torsion', kind: 'condition', group: 'Testes and prostate' },
    { id: 'cond.epididymitis', title: 'Epididymitis and orchitis', kind: 'condition', group: 'Testes and prostate' },
    { id: 'cond.benign-prostatic-hyperplasia', title: 'Benign prostatic hyperplasia', kind: 'condition', group: 'Testes and prostate' },
    // condition — Cancers
    { id: 'cond.breast-cancer', title: 'Breast cancer', kind: 'condition', group: 'Cancers' },
    { id: 'cond.cervical-cancer', title: 'Cervical cancer', kind: 'condition', group: 'Cancers' },
    { id: 'cond.prostate-cancer', title: 'Prostate cancer', kind: 'condition', group: 'Cancers' },
    // procedure — History and examination
    { id: 'proc.sexual-and-reproductive-history', title: 'Taking a sexual and reproductive history', kind: 'procedure', group: 'History and examination' },
    { id: 'proc.pelvic-examination', title: 'Pelvic and speculum examination', kind: 'procedure', group: 'History and examination' },
    { id: 'proc.breast-examination', title: 'Clinical breast examination', kind: 'procedure', group: 'History and examination' },
    { id: 'proc.testicular-examination', title: 'Scrotal and testicular examination', kind: 'procedure', group: 'History and examination' },
    // procedure — Screening and testing
    { id: 'proc.cervical-screening', title: 'Cervical screening', kind: 'procedure', group: 'Screening and testing' },
    { id: 'proc.breast-imaging', title: 'Mammography and breast imaging', kind: 'procedure', group: 'Screening and testing' },
    { id: 'proc.sti-testing', title: 'Testing for sexually transmitted infections', kind: 'procedure', group: 'Screening and testing' },
    // procedure — Ultrasound
    { id: 'proc.pelvic-ultrasound', title: 'Pelvic ultrasound', kind: 'procedure', group: 'Ultrasound' },
    { id: 'proc.obstetric-ultrasound', title: 'Ultrasound in pregnancy', kind: 'procedure', group: 'Ultrasound' },
    { id: 'proc.scrotal-ultrasound', title: 'Scrotal ultrasound', kind: 'procedure', group: 'Ultrasound' },
    // procedure — Pregnancy and birth
    { id: 'proc.antenatal-assessment', title: 'Antenatal assessment', kind: 'procedure', group: 'Pregnancy and birth' },
    { id: 'proc.fetal-heart-monitoring', title: 'Fetal heart rate monitoring', kind: 'procedure', group: 'Pregnancy and birth' },
    { id: 'proc.positioning-in-late-pregnancy', title: 'Positioning in late pregnancy (left uterine displacement)', kind: 'procedure', group: 'Pregnancy and birth' },
    { id: 'proc.vaginal-birth', title: 'Assisting a vaginal birth', kind: 'procedure', group: 'Pregnancy and birth' },
    { id: 'proc.cesarean-birth', title: 'Cesarean birth', kind: 'procedure', group: 'Pregnancy and birth' },
    { id: 'proc.uterine-massage', title: 'Uterine massage and bimanual compression', kind: 'procedure', group: 'Pregnancy and birth' },
    // procedure — Newborn
    { id: 'proc.newborn-assessment', title: 'Initial newborn assessment and the Apgar score', kind: 'procedure', group: 'Newborn' },
    { id: 'proc.neonatal-resuscitation', title: 'Neonatal resuscitation in outline', kind: 'procedure', group: 'Newborn' },
    // drug — Pregnancy and birth
    { id: 'drug.oxytocin', title: 'Oxytocin', kind: 'drug', group: 'Pregnancy and birth' },
    { id: 'drug.misoprostol', title: 'Misoprostol', kind: 'drug', group: 'Pregnancy and birth' },
    { id: 'drug.tocolytics', title: 'Tocolytics', kind: 'drug', group: 'Pregnancy and birth' },
    { id: 'drug.anti-d-immunoglobulin', title: 'Anti-D immunoglobulin', kind: 'drug', group: 'Pregnancy and birth' },
    // drug — Contraception and hormones
    { id: 'drug.hormonal-contraceptives', title: 'Hormonal contraceptives', kind: 'drug', group: 'Contraception and hormones' },
    { id: 'drug.emergency-contraception', title: 'Emergency contraception', kind: 'drug', group: 'Contraception and hormones' },
    { id: 'drug.menopausal-hormone-therapy', title: 'Menopausal hormone therapy', kind: 'drug', group: 'Contraception and hormones' },
    // drug — Prostate
    { id: 'drug.alpha-blockers', title: 'Alpha-blockers', kind: 'drug', group: 'Prostate' },
    { id: 'drug.five-alpha-reductase-inhibitors', title: '5-alpha-reductase inhibitors', kind: 'drug', group: 'Prostate' },
    // drug — Infection
    { id: 'drug.antibiotics-sexually-transmitted-infections', title: 'Antibiotics for sexually transmitted infections', kind: 'drug', group: 'Infection' },
  ],
  tools: [
    {
      id: 'tool.menstrual-cycle-lab',
      title: 'Menstrual cycle hormone lab',
      summary: 'Scrub through a cycle and watch the pituitary and ovarian hormones, the follicle and the uterine lining change together.',
      aliases: ['menstrual cycle', 'ovulation', 'LH surge', 'FSH', 'estrogen', 'progesterone', 'luteal phase'],
      brief:
        'A scrubbable cycle timeline with linked panels: hormone curves (FSH, LH, estradiol, progesterone), an SVG ovary showing follicle growth, ovulation and the corpus luteum, and the endometrium thickening and shedding. The learner can change cycle length, or switch to scenarios (no ovulation, combined hormonal contraception, early pregnancy with rising hCG, perimenopause) and see which curves change and why, with the feedback arrows between hypothalamus, pituitary and ovary highlighted at each phase. Quiz prompts ask the learner to predict the next hormone change. The curves are generated by a deterministic pure-TypeScript model with tests, labeled as typical shapes that vary between people. Inclusive wording throughout; it must not be presented as a fertility, contraception or cycle-tracking tool.',
    },
    {
      id: 'tool.pregnancy-timeline',
      title: 'Pregnancy physiology timeline',
      summary: 'Move week by week through pregnancy and see how the body, the placenta and the fetus change.',
      aliases: ['pregnancy', 'trimesters', 'gestation', 'maternal physiology', 'fetal development'],
      brief:
        'A week-by-week slider from conception to the postpartum weeks with three synchronised tracks: fetal development milestones in outline, placental and hormonal changes, and maternal physiology (blood volume, cardiac output, heart rate, blood pressure trend, respiratory changes, hemoglobin dilution, clotting tendency, kidney filtration) drawn as relative trend lines against the non-pregnant baseline. Tapping a trend explains what it means for assessment, such as why vital signs can hide blood loss, why lying flat late in pregnancy can lower blood pressure, and which lab reference intervals shift. Markers show when the linked conditions typically present. Data are a pure-TypeScript table of qualitative trends with tests. It must not date a pregnancy, estimate a due date or give advice for an individual pregnancy; education only.',
    },
    {
      id: 'tool.fetal-monitoring-trainer',
      title: 'Fetal monitoring trainer',
      summary: 'Read synthetic fetal heart rate and contraction traces using a structured description.',
      aliases: ['CTG', 'cardiotocography', 'fetal heart rate', 'decelerations', 'variability', 'contractions'],
      brief:
        'Generates synthetic cardiotocograph strips as SVG: a fetal heart rate trace above a contraction trace, with set baseline rate, variability, accelerations and deceleration type and timing. The learner describes each feature in order (contractions, baseline, variability, accelerations, decelerations) from fixed options; the tool marks each against the generating parameters and explains the physiology behind early, variable, late and prolonged decelerations. Explore mode lets the learner change one parameter at a time and watch the trace. Trace generation and scoring are pure TypeScript with tests, and every strip is labeled synthetic. It teaches description only: it must not output an overall classification that directs management, and states that real interpretation needs trained staff and local guidelines.',
    },
  ],
  courses: [
    {
      id: 'reproductive.course.foundations',
      title: 'Foundations: reproductive anatomy and hormones',
      lessons: [
        'Ovaries, uterus, cervix and vagina',
        'Testes, prostate and penis',
        'The breast and the pelvic floor',
        'The hormone axis and the sex hormones',
        'The menstrual cycle and ovulation',
        'Sperm production and sexual response',
        'Puberty and menopause',
      ],
    },
    {
      id: 'reproductive.course.assessment',
      title: 'Reproductive and sexual health assessment',
      lessons: [
        'Taking a respectful sexual and reproductive history',
        'Is this patient pregnant? Testing and dating in outline',
        'Pelvic, breast and testicular examination',
        'Assessing bleeding and pelvic pain',
        'Assessing the pregnant patient',
        'Screening: cervix, breast and infection',
      ],
    },
    {
      id: 'reproductive.course.common-conditions',
      title: 'Common reproductive conditions',
      lessons: [
        'Painful and heavy periods, fibroids and endometriosis',
        'Polycystic ovary syndrome and infertility',
        'Sexually transmitted infections and pelvic inflammatory disease',
        'Benign prostate enlargement and prostate cancer',
        'Breast lumps and breast cancer',
        'Contraception and menopause care',
      ],
    },
    {
      id: 'reproductive.course.pregnancy-and-birth',
      title: 'Pregnancy and birth in outline',
      lessons: [
        'Fertilization, implantation and the placenta',
        'How the body adapts to pregnancy',
        'Fetal development and fetal circulation',
        'Normal labor and birth',
        'The first minutes of a newborn\'s life',
        'The postpartum weeks and lactation',
      ],
    },
    {
      id: 'reproductive.course.emergencies',
      title: 'Reproductive and obstetric emergencies',
      lessons: [
        'Ectopic pregnancy and bleeding in early pregnancy',
        'Pre-eclampsia, eclampsia and HELLP syndrome',
        'Bleeding in late pregnancy: abruption and previa',
        'Postpartum hemorrhage',
        'Shoulder dystocia and cord prolapse',
        'Testicular and ovarian torsion',
      ],
    },
    {
      id: 'reproductive.course.integration',
      title: 'Reproduction and the rest of the body',
      lessons: [
        'Resuscitation and trauma in pregnancy: what changes',
        'Pregnancy and the heart, lungs, kidneys and blood',
        'Diabetes and thyroid disease in pregnancy',
        'Clotting and bleeding around birth',
        'Medicines in pregnancy and breastfeeding: principles',
        'Reproductive hormones, bone and cardiovascular health',
      ],
    },
  ],
  cases: [
    { id: 'reproductive.case.ectopic-pregnancy', title: 'Lower abdominal pain and fainting with a missed period', focus: 'Every person of reproductive age with a uterus and abdominal pain needs a pregnancy test; ruptured ectopic pregnancy as hemorrhagic shock.' },
    { id: 'reproductive.case.early-pregnancy-bleeding', title: 'Light bleeding at eight weeks', focus: 'Assessing bleeding in early pregnancy with compassion; ultrasound, hCG and Rh status.' },
    { id: 'reproductive.case.pre-eclampsia', title: 'Headache and high blood pressure at 34 weeks', focus: 'Recognising severe features and the plan to prevent seizures and time the birth.' },
    { id: 'reproductive.case.eclampsia-prehospital', title: 'Seizure in late pregnancy', focus: 'Eclampsia: positioning, airway and magnesium as first-line treatment.' },
    { id: 'reproductive.case.postpartum-hemorrhage', title: 'Heavy bleeding after birth', focus: 'The four causes, uterine massage, uterotonics and calling for help early.' },
    { id: 'reproductive.case.imminent-birth-prehospital', title: 'Urge to push in the back of an ambulance', focus: 'Assisting an uncomplicated birth and the first care of the newborn.' },
    { id: 'reproductive.case.testicular-torsion', title: 'Sudden severe scrotal pain in a teenager', focus: 'Torsion is a surgical emergency: do not wait for imaging when the picture is clear.' },
    { id: 'reproductive.case.pelvic-inflammatory-disease', title: 'Pelvic pain, fever and discharge', focus: 'Diagnosis on clinical grounds, partner treatment and protecting fertility.' },
    { id: 'reproductive.case.urinary-symptoms-prostate-clinic', title: 'Slow stream and night-time urination', focus: 'Benign prostate enlargement, examination, shared decisions about PSA testing and treatment.' },
    { id: 'reproductive.case.breast-lump-clinic', title: 'A new breast lump', focus: 'Triple assessment and communicating clearly while waiting for results.' },
  ],
};

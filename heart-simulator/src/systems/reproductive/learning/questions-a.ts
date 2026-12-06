import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Reproductive question bank, part A: anatomy, hormones and gametes, pregnancy physiology, and presenting findings.
 * Every keyed answer rests on a statement of the canonical page(s) in `refs` (draft: awaiting clinical review).
 * Adults unless the stem says otherwise; no drug doses.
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

const FEMALE = 'Female reproductive anatomy';
const MALE = 'Male reproductive anatomy';
const BREAST = 'Breast and pelvic floor';
const PREG_ANAT = 'Placenta and fetal circulation';
const HORMONES = 'Hormones and gametes';
const PREG_PHYS = 'Physiology of pregnancy and birth';
const FINDINGS = 'Signs and symptoms';

const OPENSTAX = 'src.openstax-ap2e';
const WILLIAMS = 'src.williams-obstetrics';
const STI = 'src.sti-cdc-2021';
const NICHD = 'src.fetal-monitoring-nichd-2008';
const AUB = 'src.aub-figo-2011';

const ACUTE_ROLES: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor'];

export const PART: Question[] = [
  // ─── Female reproductive anatomy (4) ──────────────────────────────────────
  q(
    'ovarian-artery-from-aorta', FEMALE, 'recall', 2,
    'The ovary receives most of its blood from the ovarian artery. Where does this artery arise?',
    ['From the internal iliac artery, deep in the pelvis', 'From the uterine artery, at the side of the uterus', 'From the abdominal aorta, below the renal arteries', 'From the inferior epigastric artery, in the abdominal wall'],
    2,
    'The [[anat.ovaries|ovaries]] develop high in the abdomen and descend, so the ovarian artery arises from the abdominal aorta and reaches the ovary through the suspensory ligament. The ovary also receives branches from the uterine artery, which is why twisting of the supporting ligaments in [[cond.ovarian-torsion|ovarian torsion]] can compromise both supplies.',
    ['anat.ovaries', 'cond.ovarian-torsion'], [OPENSTAX],
  ),
  q(
    'fertilization-in-ampulla', FEMALE, 'recall', 1,
    'In which part of the female reproductive tract does fertilization usually take place?',
    ['The cavity of the uterus', 'The ampulla of the uterine tube', 'The surface of the ovary', 'The canal of the cervix'],
    1,
    'The egg is swept into the [[anat.uterine-tubes|uterine tube]] and is usually fertilized in its wide middle part, the ampulla; the embryo then travels to the uterus over several days ([[phys.fertilization-and-implantation]]). If that journey is blocked, the embryo can implant in the tube, the commonest site of [[cond.ectopic-pregnancy|ectopic pregnancy]].',
    ['anat.uterine-tubes', 'phys.fertilization-and-implantation', 'cond.ectopic-pregnancy'], [OPENSTAX, WILLIAMS],
  ),
  q(
    'transformation-zone', FEMALE, 'recall', 2,
    'Cervical screening samples the transformation zone of the cervix. Why is this zone the target?',
    ['It is the only part of the cervix with a blood supply', 'It contains the glands that produce cervical mucus at ovulation', 'It is where the cervix is attached to the vaginal wall', 'It is where cells change type and where most precancerous changes start'],
    3,
    'The transformation zone is where the glandular lining of the canal meets, and is replaced by, the squamous lining of the outer [[anat.cervix|cervix]]; these changing cells are vulnerable to persistent human papillomavirus infection. That is why [[proc.cervical-screening|cervical screening]] samples it and why most [[cond.cervical-cancer|cervical cancers]] begin there.',
    ['anat.cervix', 'proc.cervical-screening', 'cond.cervical-cancer'], [OPENSTAX],
  ),
  q(
    'uterine-layers-myometrium', FEMALE, 'recall', 1,
    'Which layer of the uterine wall contracts to push the baby out in labor and to close off bleeding vessels after the placenta separates?',
    ['The myometrium, a thick layer of smooth muscle', 'The endometrium, the inner glandular lining', 'The perimetrium, the outer covering of peritoneum', 'The decidua, the lining of pregnancy'],
    0,
    'The myometrium is the muscular middle layer of the [[anat.uterus|uterus]]; its fibers drive [[phys.labor|labor]] and, after birth, clamp the spiral arteries of the placental bed. When it fails to contract (uterine atony), the result is [[cond.postpartum-hemorrhage|postpartum hemorrhage]]. The endometrium is the lining that is shed each month.',
    ['anat.uterus', 'phys.labor', 'cond.postpartum-hemorrhage'], [OPENSTAX, WILLIAMS],
  ),

  // ─── Male reproductive anatomy (4) ────────────────────────────────────────
  q(
    'scrotal-temperature', MALE, 'recall', 1,
    'Why are the testes held in the scrotum, outside the abdominal cavity?',
    ['To keep them a few degrees cooler than core body temperature, which sperm production needs', 'To keep them warmer than the abdomen so that testosterone production can rise', 'To protect them from pressure changes during breathing', 'To allow them to drain directly into the lymph nodes of the groin'],
    0,
    '[[phys.spermatogenesis|Sperm production]] works best a few degrees below core temperature. The [[anat.scrotum-and-spermatic-cord|scrotum]], the cremaster muscle and the pampiniform venous plexus (which cools incoming arterial blood) keep the [[anat.testes|testes]] cool. Testicular lymph drains to nodes beside the aorta, not to the groin.',
    ['anat.testes', 'anat.scrotum-and-spermatic-cord', 'phys.spermatogenesis'], [OPENSTAX],
  ),
  q(
    'spermatic-cord-contents', MALE, 'recall', 2,
    'Which of these structures is NOT found in the spermatic cord?',
    ['The ductus (vas) deferens', 'The testicular artery', 'The urethra', 'The pampiniform venous plexus'],
    2,
    'The [[anat.scrotum-and-spermatic-cord|spermatic cord]] carries the ductus deferens, the testicular artery, the pampiniform plexus, lymphatics and nerves to and from the [[anat.testes|testis]]. The urethra runs through the prostate and the [[anat.penis|penis]]. Twisting of the cord cuts off the testicular blood supply in [[cond.testicular-torsion|testicular torsion]].',
    ['anat.scrotum-and-spermatic-cord', 'anat.testes', 'cond.testicular-torsion'], [OPENSTAX],
  ),
  q(
    'prostate-peripheral-zone-dre', MALE, 'interpretation', 2,
    'Why can a digital rectal examination feel many prostate cancers but often not the enlargement that causes urinary symptoms?',
    ['Cancers grow only in the seminal vesicles, which are easy to feel', 'Most cancers arise in the peripheral zone next to the rectum, while benign enlargement arises in the transition zone around the urethra', 'Benign enlargement makes the gland too soft to feel', 'The rectal wall is thinner at the front of the prostate than at the back'],
    1,
    'Most [[cond.prostate-cancer|prostate cancers]] arise in the peripheral zone, the back of the gland next to the rectum, where a finger can feel them. [[cond.benign-prostatic-hyperplasia|Benign prostatic hyperplasia]] grows from the transition zone around the urethra, so it can narrow the outflow without matching the size felt on examination ([[anat.prostate]]).',
    ['anat.prostate', 'cond.prostate-cancer', 'cond.benign-prostatic-hyperplasia'], [OPENSTAX, 'src.bph-aua-2023'],
  ),
  q(
    'corpus-spongiosum-urethra', MALE, 'recall', 1,
    'Which erectile body of the penis surrounds the urethra and expands at its tip to form the glans?',
    ['The left corpus cavernosum', 'The right corpus cavernosum', 'The bulbospongiosus muscle', 'The corpus spongiosum'],
    3,
    'The [[anat.penis|penis]] has two corpora cavernosa on top, which become rigid in erection, and one corpus spongiosum below, which surrounds the urethra and forms the glans. The spongiosum stays softer during erection, which keeps the urethra open for ejaculation ([[phys.sexual-response]]).',
    ['anat.penis', 'phys.sexual-response'], [OPENSTAX],
  ),

  // ─── Breast and pelvic floor (2) ─────────────────────────────────────────
  q(
    'breast-lymph-axilla', BREAST, 'recall', 1,
    'Most lymph from the breast drains to which group of lymph nodes, the group examined in a breast lump assessment and in breast cancer staging?',
    ['The inguinal nodes in the groin', 'The axillary nodes in the armpit', 'The cervical nodes in the neck', 'The mesenteric nodes in the abdomen'],
    1,
    'Most lymph from the [[anat.breast|breast]], especially its outer parts, drains to the axillary nodes; inner parts also drain along the internal thoracic vessels. That is why a [[proc.breast-examination|clinical breast examination]] includes the axilla and why axillary nodes matter in [[cond.breast-cancer|breast cancer]].',
    ['anat.breast', 'proc.breast-examination', 'cond.breast-cancer'], [OPENSTAX],
  ),
  q(
    'levator-ani-support', BREAST, 'interpretation', 2,
    'After a long vaginal birth a patient later develops urine leakage on coughing and a feeling of something coming down in the vagina. Damage to which structure best explains both?',
    ['The levator ani muscles and connective tissue of the pelvic floor', 'The round ligament of the uterus', 'The detrusor muscle of the bladder wall', 'The internal iliac arteries'],
    0,
    'The levator ani and the connective tissue of the [[anat.pelvic-floor|pelvic floor]] support the bladder neck, the vagina and the rectum; stretching or tearing in a [[proc.vaginal-birth|vaginal birth]] can lead to stress incontinence and prolapse. The round ligament holds the uterus forward but gives little support against prolapse.',
    ['anat.pelvic-floor', 'proc.vaginal-birth', 'anat.vagina-and-vulva'], [OPENSTAX, WILLIAMS],
  ),

  // ─── Placenta and fetal circulation (2) ──────────────────────────────────
  q(
    'umbilical-vein-oxygenated', PREG_ANAT, 'recall', 2,
    'The umbilical cord normally contains three vessels. Which one carries oxygen-rich blood from the placenta to the fetus?',
    ['Either umbilical artery', 'Both umbilical arteries together', 'The ductus venosus', 'The single umbilical vein'],
    3,
    'The single umbilical vein carries oxygenated, nutrient-rich blood from the [[anat.placenta|placenta]] to the fetus; the two umbilical arteries return deoxygenated blood. Names follow direction relative to the heart, not oxygen content. The ductus venosus is a shunt inside the fetal liver, not a cord vessel ([[anat.fetal-circulation]]).',
    ['anat.placenta', 'anat.fetal-circulation'], [OPENSTAX, WILLIAMS],
  ),
  q(
    'ductus-arteriosus', PREG_ANAT, 'recall', 2,
    'Which fetal shunt carries blood from the pulmonary trunk directly into the aorta, bypassing the lungs?',
    ['The ductus arteriosus', 'The foramen ovale', 'The ductus venosus', 'The umbilical vein'],
    0,
    'The ductus arteriosus links the pulmonary trunk to the aorta, so most right-ventricular output bypasses the fluid-filled fetal lungs. The foramen ovale is the other lung bypass, but it lies between the atria. Both normally close after birth as the lungs expand ([[anat.fetal-circulation]]; see [[proc.neonatal-resuscitation]]).',
    ['anat.fetal-circulation', 'proc.neonatal-resuscitation'], [OPENSTAX, WILLIAMS],
  ),
  // ─── Hormones and gametes (9) ─────────────────────────────────────────────
  q(
    'gnrh-pulsatile-continuous-suppresses', HORMONES, 'interpretation', 3,
    'A long-acting drug that stimulates the gonadotropin-releasing hormone (GnRH) receptor continuously is used to treat some hormone-sensitive conditions. What happens to luteinizing hormone (LH) and follicle-stimulating hormone (FSH) after the first days of treatment?',
    ['They rise steadily for as long as the drug is given', 'They fall, because continuous stimulation desensitizes the pituitary', 'They are unaffected, because GnRH acts only on the ovary and testis', 'LH rises and FSH falls in proportion'],
    1,
    'The pituitary responds to GnRH only when it arrives in pulses; after a brief initial surge, continuous stimulation down-regulates the receptors, so LH, FSH and then the sex hormones fall ([[phys.hpg-axis]]). This is how such drugs suppress [[phys.sex-hormones|estrogen and testosterone]] in conditions such as [[cond.endometriosis|endometriosis]] and [[cond.prostate-cancer|prostate cancer]].',
    ['phys.hpg-axis', 'phys.sex-hormones'], [OPENSTAX, 'src.endometriosis-eshre-2022'],
  ),
  q(
    'exogenous-testosterone-low-sperm', HORMONES, 'interpretation', 2,
    'A man who uses testosterone from a non-medical source has a very low sperm count. What is the main reason?',
    ['Testosterone damages the epididymis directly', 'Testosterone raises scrotal temperature', 'Testosterone blocks the ductus deferens', 'Negative feedback suppresses LH and FSH, so testosterone inside the testis and sperm production fall'],
    3,
    'Testosterone from outside feeds back on the hypothalamus and pituitary and suppresses LH and FSH ([[phys.hpg-axis]]). Without LH the Leydig cells make little testosterone inside the testis, and without FSH and that local testosterone the Sertoli cells cannot support [[phys.spermatogenesis|sperm production]]. This is one cause of [[cond.infertility|infertility]].',
    ['phys.hpg-axis', 'phys.spermatogenesis', 'cond.infertility'], [OPENSTAX],
  ),
  q(
    'lh-surge-triggers-ovulation', HORMONES, 'recall', 1,
    'Which hormonal event directly triggers ovulation?',
    ['A fall in estradiol at the end of the follicular phase', 'A rise in progesterone from the corpus luteum', 'A surge of luteinizing hormone from the pituitary', 'A rise in human chorionic gonadotropin from the placenta'],
    2,
    'When estradiol from the dominant follicle stays high for long enough, its feedback on the pituitary switches from negative to positive and an LH surge follows; ovulation occurs roughly a day or more later ([[phys.menstrual-cycle]], [[phys.oogenesis]]). Progesterone from the corpus luteum rises after ovulation, not before. The [[tool.menstrual-cycle-lab]] shows the sequence.',
    ['phys.menstrual-cycle', 'phys.oogenesis', 'tool.menstrual-cycle-lab'], [OPENSTAX],
  ),
  q(
    'luteal-phase-progesterone', HORMONES, 'recall', 1,
    'During which phase of the menstrual cycle is progesterone the dominant ovarian hormone, turning the endometrium into a secretory lining ready for implantation?',
    ['The luteal phase, after ovulation', 'The menstrual phase', 'The early follicular phase', 'The days just before the LH surge'],
    0,
    'After ovulation the emptied follicle becomes the corpus luteum, which secretes progesterone (with estrogen). Progesterone makes the endometrium secretory and receptive ([[phys.menstrual-cycle]]); in the follicular phase estrogen drives the lining to grow instead ([[phys.sex-hormones]]).',
    ['phys.menstrual-cycle', 'phys.sex-hormones', 'anat.uterus'], [OPENSTAX],
  ),
  q(
    'menses-progesterone-withdrawal', HORMONES, 'interpretation', 2,
    'What immediately causes the endometrium to break down and shed at menstruation?',
    ['A rise in follicle-stimulating hormone', 'A fall in progesterone (and estrogen) as the corpus luteum regresses', 'The LH surge', 'Contraction of the uterine tubes'],
    1,
    'Without the human chorionic gonadotropin of a pregnancy the corpus luteum regresses after about two weeks; the fall in progesterone and estrogen constricts the spiral arteries and the functional layer is shed ([[phys.menstrual-cycle]]). The rise in FSH that follows starts the next cycle. Prostaglandins released as the lining breaks down also drive [[find.dysmenorrhea|period pain]].',
    ['phys.menstrual-cycle', 'find.dysmenorrhea'], [OPENSTAX],
  ),
  q(
    'leydig-cells-testosterone', HORMONES, 'recall', 1,
    'Which cells of the testis make testosterone in response to luteinizing hormone?',
    ['Sertoli cells', 'Spermatogonia', 'Leydig (interstitial) cells', 'Cells of the epididymis'],
    2,
    'Leydig cells lie between the seminiferous tubules and make testosterone under LH. Sertoli cells, inside the tubules, respond to FSH and testosterone and nurse developing sperm ([[phys.spermatogenesis]], [[anat.testes]], [[phys.hpg-axis]]).',
    ['phys.spermatogenesis', 'anat.testes', 'phys.hpg-axis'], [OPENSTAX],
  ),
  q(
    'erection-nitric-oxide', HORMONES, 'recall', 2,
    'Which signaling molecule, released by nerves and blood vessel lining, relaxes the smooth muscle of the erectile tissue to produce an erection?',
    ['Norepinephrine', 'Nitric oxide', 'Testosterone', 'Oxytocin'],
    1,
    'Parasympathetic nerves and the endothelium release nitric oxide, which raises cyclic GMP in smooth muscle; the arteries and sinusoids relax and fill, and outflow veins are compressed ([[phys.sexual-response]], [[anat.penis]]). Sympathetic norepinephrine does the opposite and ends the erection. Nitrate drugs such as [[nitroglycerin]] also act through nitric oxide, which is why combining them with erectile dysfunction drugs that prolong its effect can cause severe hypotension.',
    ['phys.sexual-response', 'anat.penis'], [OPENSTAX],
  ),
  q(
    'menopause-high-fsh', HORMONES, 'interpretation', 2,
    'Which hormone pattern is typical after menopause?',
    ['Low FSH and high estradiol', 'Low FSH and low estradiol', 'High FSH and high estradiol', 'High FSH and low estradiol'],
    3,
    'When the ovaries run out of responsive follicles, estradiol and inhibin fall, negative feedback is lost, and FSH rises ([[phys.puberty-and-menopause]], [[phys.hpg-axis]]). Low FSH with low estradiol points instead to a hypothalamic or pituitary cause of [[find.amenorrhea|absent periods]].',
    ['phys.puberty-and-menopause', 'phys.hpg-axis', 'find.amenorrhea'], [OPENSTAX],
  ),
  q(
    'hcg-rescues-corpus-luteum', HORMONES, 'recall', 2,
    'In early pregnancy, what is the main job of human chorionic gonadotropin (hCG)?',
    ['To keep the corpus luteum making progesterone until the placenta takes over', 'To trigger ovulation of a second egg', 'To start milk production', 'To soften the cervix before labor'],
    0,
    'hCG made by the trophoblast acts like LH on the corpus luteum, so progesterone keeps the endometrium in place and menstruation does not happen; later the [[anat.placenta|placenta]] itself makes enough progesterone ([[phys.placental-function]]). hCG is also what a [[lab.hcg|pregnancy test]] detects.',
    ['phys.placental-function', 'phys.fertilization-and-implantation', 'lab.hcg'], [OPENSTAX, WILLIAMS],
  ),

  // ─── Physiology of pregnancy and birth (6) ───────────────────────────────
  q(
    'dilutional-anemia', PREG_PHYS, 'interpretation', 2,
    'Why does hemoglobin concentration usually fall somewhat in a healthy pregnancy?',
    ['Red cells are destroyed faster by the placenta', 'Iron is diverted entirely to the fetus from the first week', 'Plasma volume rises proportionally more than red cell mass', 'The bone marrow stops making red cells in pregnancy'],
    2,
    'Both plasma volume and red cell mass increase, but plasma rises more, so [[lab.hemoglobin|hemoglobin]] concentration falls by dilution ([[phys.maternal-adaptations-to-pregnancy]]). Pregnancy-specific reference intervals reflect this; a value below them still needs a cause looked for, such as [[cond.iron-deficiency-anemia|iron deficiency]].',
    ['phys.maternal-adaptations-to-pregnancy', 'lab.hemoglobin', 'tool.pregnancy-timeline'], [WILLIAMS],
  ),
  q(
    'aortocaval-compression', PREG_PHYS, 'safety', 1,
    'A patient at 34 weeks of pregnancy becomes lightheaded and hypotensive while lying flat on her back on the stretcher. What is the most likely cause, and the first fix?',
    ['Dehydration; sit her fully upright', 'The uterus compressing the inferior vena cava; tilt her to the left or displace the uterus to the left', 'A vasovagal faint; raise the legs while she stays flat', 'Pre-eclampsia; give oxygen and keep her supine'],
    1,
    'From about 20 weeks the uterus can compress the inferior vena cava (and aorta) when the patient lies supine, reducing venous return and cardiac output. Turning her to the left side or displacing the uterus to the left relieves it ([[proc.positioning-in-late-pregnancy]], [[phys.maternal-adaptations-to-pregnancy]]).',
    ['proc.positioning-in-late-pregnancy', 'phys.maternal-adaptations-to-pregnancy'], [WILLIAMS], ACUTE_ROLES,
  ),
  q(
    'pregnancy-lower-paco2', PREG_PHYS, 'interpretation', 3,
    'A patient at 32 weeks with a severe asthma attack has an arterial carbon dioxide (PaCO2) of 40 mmHg, a value that would be "normal" outside pregnancy. Why is this worrying?',
    ['Pregnancy raises normal PaCO2, so 40 mmHg is low', 'PaCO2 is not measured accurately in pregnancy', 'Carbon dioxide does not cross the placenta, so the value is irrelevant', 'Progesterone drives breathing so that normal PaCO2 in pregnancy is lower; 40 mmHg suggests she is tiring'],
    3,
    'Progesterone increases minute ventilation, so a healthy pregnant patient runs a lower PaCO2 with a compensated respiratory alkalosis ([[phys.maternal-adaptations-to-pregnancy]]). A "normal" value during a severe attack suggests failing ventilation and needs urgent escalation ([[lab.paco2]]). A low maternal PaCO2 also helps carbon dioxide move from fetus to mother.',
    ['phys.maternal-adaptations-to-pregnancy', 'lab.paco2'], [WILLIAMS], ['paramedic', 'er-nurse', 'er-doctor', 'respiratory-therapist'],
  ),
  q(
    'pregnancy-hypercoagulable', PREG_PHYS, 'recall', 2,
    'Pregnancy and the weeks after birth carry a higher risk of venous thrombosis. Which change contributes?',
    ['Several clotting factors and fibrinogen rise while natural anticoagulant activity falls', 'Platelet counts double in the third trimester', 'Blood flow in the leg veins speeds up', 'The liver stops making fibrinogen'],
    0,
    'Pregnancy raises fibrinogen and several clotting factors and lowers some natural anticoagulant activity, a change that limits bleeding at birth; together with slower venous flow from the legs, it raises the risk of [[cond.deep-vein-thrombosis|deep vein thrombosis]] and [[pulmonary-embolism|pulmonary embolism]] ([[phys.maternal-adaptations-to-pregnancy]], [[lab.fibrinogen]]). The risk persists into the [[phys.puerperium|postpartum weeks]].',
    ['phys.maternal-adaptations-to-pregnancy', 'phys.puerperium', 'lab.fibrinogen'], [WILLIAMS],
  ),
  q(
    'third-stage-of-labor', PREG_PHYS, 'recall', 1,
    'What does the third stage of labor cover?',
    ['From the onset of regular contractions to full dilation of the cervix', 'From full dilation to the birth of the baby', 'From the birth of the baby to the delivery of the placenta', 'The first six weeks after birth'],
    2,
    'The first stage ends at full cervical dilation, the second with the birth of the baby, and the third with delivery of the [[anat.placenta|placenta]] and membranes ([[phys.labor]]). The third stage is when [[cond.postpartum-hemorrhage|postpartum hemorrhage]] often begins, which is why uterotonic drugs such as [[drug.oxytocin|oxytocin]] are commonly given then. The six weeks after birth are the [[phys.puerperium|puerperium]].',
    ['phys.labor', 'phys.puerperium', 'cond.postpartum-hemorrhage'], [WILLIAMS],
  ),
  q(
    'prolactin-oxytocin-lactation', PREG_PHYS, 'recall', 1,
    'In breastfeeding, which hormone mainly drives milk production, and which drives milk ejection (the let-down reflex)?',
    ['Oxytocin makes milk; prolactin ejects it', 'Prolactin makes milk; oxytocin ejects it', 'Estrogen makes milk; progesterone ejects it', 'Human placental lactogen does both'],
    1,
    'Suckling stimulates prolactin, which drives milk synthesis, and oxytocin, which contracts the cells around the alveoli to eject milk ([[phys.lactation]], [[anat.breast]]). Oxytocin release during feeding also contracts the uterus, which helps involution in the [[phys.puerperium|postpartum weeks]]. High placental estrogen and progesterone hold milk production back until after birth.',
    ['phys.lactation', 'anat.breast', 'drug.oxytocin'], [OPENSTAX, WILLIAMS],
  ),

  // ─── Signs and symptoms (8) ──────────────────────────────────────────────
  q(
    'pregnancy-test-first', FINDINGS, 'safety', 1,
    'A 26-year-old with a uterus has lower abdominal pain and irregular vaginal bleeding. She says she cannot be pregnant. Which test should come first?',
    ['A pelvic ultrasound before any blood tests', 'A pregnancy test, whatever the history suggests', 'A cervical screening sample', 'A serum CA-125 level'],
    1,
    'Every person of reproductive age with a uterus and [[find.abnormal-vaginal-bleeding|abnormal bleeding]] or [[find.pelvic-pain|pelvic pain]] needs a pregnancy test ([[lab.hcg]]), because pregnancy changes the differential — above all [[cond.ectopic-pregnancy|ectopic pregnancy]] — and the choice of imaging and drugs. Histories of contraception or of no possible pregnancy are not reliable enough to skip it.',
    ['find.abnormal-vaginal-bleeding', 'find.pelvic-pain', 'lab.hcg', 'cond.ectopic-pregnancy'], [WILLIAMS, 'src.ectopic-acog-2018', AUB],
  ),
  q(
    'no-digital-exam-late-bleeding', FINDINGS, 'safety', 2,
    'A patient at 30 weeks of pregnancy has painless bright red vaginal bleeding. Her placental position is not yet known. What should be avoided until it is?',
    ['Measuring blood pressure', 'Placing a large-bore intravenous cannula', 'A digital vaginal examination', 'Listening to the fetal heart'],
    2,
    'Painless bleeding in later pregnancy raises [[cond.placenta-previa|placenta previa]]; a finger in the cervix can provoke heavy bleeding from a low-lying placenta, so ultrasound to locate the placenta comes first ([[find.bleeding-in-pregnancy]], [[proc.obstetric-ultrasound]]). Vital signs, intravenous access and fetal heart assessment are all appropriate.',
    ['find.bleeding-in-pregnancy', 'cond.placenta-previa', 'proc.obstetric-ultrasound'], [WILLIAMS],
  ),
  q(
    'secondary-amenorrhea-pregnancy', FINDINGS, 'recall', 1,
    'What is the most common cause of secondary amenorrhea (periods that stop after having been established) in a person of reproductive age?',
    ['Pregnancy', 'Menopause', 'A pituitary tumor', 'Polycystic ovary syndrome'],
    0,
    'Pregnancy is the commonest cause, so a pregnancy test ([[lab.hcg]]) comes first in [[find.amenorrhea|amenorrhea]]. After that, common causes include [[cond.polycystic-ovary-syndrome|polycystic ovary syndrome]], hypothalamic causes (low weight, stress, heavy exercise), thyroid disease, high prolactin and ovarian insufficiency.',
    ['find.amenorrhea', 'lab.hcg', 'cond.polycystic-ovary-syndrome'], [OPENSTAX, 'src.pcos-2023'],
  ),
  q(
    'primary-dysmenorrhea-prostaglandins', FINDINGS, 'recall', 2,
    'Painful periods without underlying pelvic disease (primary dysmenorrhea) are mainly caused by what?',
    ['Infection of the endometrium', 'Fibroids that have not been seen on imaging', 'Low progesterone in the luteal phase', 'Prostaglandins released from the shedding endometrium, causing strong uterine contractions'],
    3,
    'As the lining breaks down it releases prostaglandins, which cause strong, ischemic contractions of the uterus; that is why drugs that block prostaglandin synthesis help ([[find.dysmenorrhea]], [[phys.menstrual-cycle]]). Pain that starts later in life, worsens or comes with other symptoms suggests a secondary cause such as [[cond.endometriosis|endometriosis]] or [[cond.uterine-fibroids|fibroids]].',
    ['find.dysmenorrhea', 'phys.menstrual-cycle', 'cond.endometriosis'], [OPENSTAX, 'src.endometriosis-eshre-2022'],
  ),
  q(
    'urethral-discharge-naat', FINDINGS, 'decision', 2,
    'A man has a purulent urethral discharge and burning on urination. Which test is preferred to detect gonorrhea and chlamydia?',
    ['A blood culture', 'A serum antibody test', 'A nucleic acid amplification test (NAAT) on a first-catch urine or swab', 'A prostate-specific antigen level'],
    2,
    'Nucleic acid amplification tests on first-catch urine or a swab are the preferred tests for [[cond.chlamydia-and-gonorrhea|chlamydia and gonorrhea]]; culture is still used when antibiotic susceptibility is needed ([[find.urethral-discharge]], [[proc.sti-testing]]). Testing for other infections such as HIV and syphilis is usually offered at the same visit.',
    ['find.urethral-discharge', 'proc.sti-testing', 'cond.chlamydia-and-gonorrhea'], [STI],
  ),
  q(
    'painless-ulcer-syphilis', FINDINGS, 'interpretation', 2,
    'A single painless, firm, clean-based genital ulcer has appeared about three weeks after a new sexual partner. Which infection does this most suggest?',
    ['Genital herpes', 'Primary syphilis', 'Chlamydia', 'Bacterial vaginosis'],
    1,
    'A painless, indurated ulcer (chancre) is typical of primary [[cond.syphilis|syphilis]]; herpes usually causes multiple painful vesicles and shallow ulcers ([[find.genital-ulcers]]). Appearances overlap, so testing for both is usual, and syphilis is tested with blood serology ([[proc.sti-testing]]).',
    ['find.genital-ulcers', 'cond.syphilis', 'proc.sti-testing'], [STI],
  ),
  q(
    'absent-cremasteric-reflex', FINDINGS, 'decision', 2,
    'A 15-year-old has had sudden severe left testicular pain for two hours with vomiting. The testis lies high and horizontal and the cremasteric reflex is absent. What does this picture most suggest?',
    ['Epididymitis', 'Testicular torsion', 'A hydrocele', 'Testicular cancer'],
    1,
    'Sudden severe pain, vomiting, a high-riding horizontal testis and an absent cremasteric reflex point to [[cond.testicular-torsion|testicular torsion]], a surgical emergency in which time to untwisting matters ([[find.scrotal-pain]]). [[cond.epididymitis|Epididymitis]] usually builds over days, often with urinary symptoms. No single sign is perfectly reliable.',
    ['find.scrotal-pain', 'cond.testicular-torsion', 'cond.epididymitis'], [OPENSTAX], ACUTE_ROLES,
  ),
  q(
    'late-decelerations-meaning', FINDINGS, 'interpretation', 3,
    'On a fetal heart rate tracing, decelerations reach their lowest point after the peak of each contraction and recover only after the contraction ends (late decelerations). What do they reflect?',
    ['Compression of the fetal head during contractions', 'Normal fetal sleep cycles', 'Reduced oxygen delivery across the placenta during contractions', 'Compression of the umbilical cord'],
    2,
    'Late decelerations are a reflex and myocardial response to reduced uteroplacental oxygen transfer during contractions; early decelerations mirror head compression and variable ones usually reflect cord compression ([[find.fetal-heart-rate-patterns]], [[proc.fetal-heart-monitoring]]). Interpretation of a real tracing needs trained staff, local guidelines and the whole clinical picture; the [[tool.fetal-monitoring-trainer]] lets you practise description.',
    ['find.fetal-heart-rate-patterns', 'proc.fetal-heart-monitoring', 'tool.fetal-monitoring-trainer'], [NICHD, WILLIAMS],
  ),
];

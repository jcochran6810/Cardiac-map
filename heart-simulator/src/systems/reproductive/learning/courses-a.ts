import type { ModuleCourse } from '@/platform/learning/types';

/**
 * Reproductive courses A: "Foundations: reproductive anatomy and hormones" (foundation), "Reproductive and sexual
 * health assessment" (core) and "Common reproductive conditions" (core). The lessons teach from the canonical
 * anatomy, physiology, finding, condition, procedure and drug pages and link to them for detail.
 * Draft: awaiting qualified clinical review.
 */

type Question = ModuleCourse['lessons'][number]['checks'][number];

const OPENSTAX = 'src.openstax-ap2e';
const WILLIAMS = 'src.williams-obstetrics';
const STI = 'src.sti-cdc-2021';
const MEC = 'src.contraception-mec-2024';
const AUB = 'src.aub-figo-2011';
const PCOS = 'src.pcos-2023';
const ENDO = 'src.endometriosis-eshre-2022';
const MHT = 'src.menopause-ht-2022';
const CERVIX = 'src.cervical-screening-uspstf-2018';
const BREAST = 'src.breast-screening-uspstf-2024';
const BPH = 'src.bph-aua-2023';
const ECTOPIC = 'src.ectopic-acog-2018';
const LOSS = 'src.pregnancy-loss-acog-2018';
const PE = 'src.preeclampsia-acog-2020';

const FOUND = 'reproductive.course.foundations';
const ASSESS = 'reproductive.course.assessment';
const COMMON = 'reproductive.course.common-conditions';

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

// ─── Course 1: Foundations ───────────────────────────────────────────────────
const F1 = `${FOUND}.female-anatomy`;
const F2 = `${FOUND}.male-anatomy`;
const F3 = `${FOUND}.breast-and-pelvic-floor`;
const F4 = `${FOUND}.hormone-axis`;
const F5 = `${FOUND}.menstrual-cycle`;
const F6 = `${FOUND}.sperm-and-sexual-response`;
const F7 = `${FOUND}.puberty-and-menopause`;

const FOUNDATIONS: ModuleCourse = {
  id: FOUND,
  system: 'reproductive',
  title: 'Foundations: reproductive anatomy and hormones',
  summary:
    'Learn the structures of the reproductive organs, the hormone axis that drives them, and how the menstrual cycle, sperm production, sexual response, puberty and menopause work. Each lesson ties the normal to what goes wrong.',
  audience:
    'Everyone, including general learners with no clinical background. No prior anatomy is assumed; terms are explained as they appear. Anatomy is described by organ, and the lessons apply to people of any gender who have those organs.',
  level: 'foundation',
  prerequisites: [],
  sources: [OPENSTAX, WILLIAMS],
  review: 'draft',
  lessons: [
    // 1 ─ ovaries, uterus, cervix, vagina
    {
      id: F1,
      title: 'Ovaries, uterus, cervix and vagina',
      objectives: [
        'Name the internal and external structures of the female reproductive tract in order, from ovary to vulva.',
        'Describe the job of each structure, including where fertilization and implantation normally happen.',
        'Explain why a pregnancy outside the uterus or a twisted ovary causes sudden pelvic pain.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'The route of an egg',
          body: [
            'The [[anat.ovaries|ovaries]] are two almond-sized glands on either side of the uterus. They store the eggs (oocytes) and make the hormones estrogen and progesterone.',
            'An egg released at ovulation is caught by the finger-like fringe (fimbriae) of a [[anat.uterine-tubes|uterine (fallopian) tube]]. The tube is not attached to the ovary: the egg crosses a small gap.',
            'Fertilization normally happens in the outer, wider part of the tube. The early embryo then travels to the [[anat.uterus|uterus]] over several days and implants in its lining ([[phys.fertilization-and-implantation|fertilization and implantation]]).',
          ],
        },
        {
          title: 'Uterus, cervix and vagina',
          body: [
            'The uterus is a thick-walled muscular organ. Its lining (endometrium) grows and sheds each cycle; its muscle (myometrium) contracts in labor and clamps blood vessels after birth.',
            'The [[anat.cervix|cervix]] is the narrow lower part of the uterus that opens into the vagina. Its mucus changes through the cycle, and its surface is where cervical screening samples are taken ([[proc.cervical-screening|cervical screening]]).',
            'The [[anat.vagina-and-vulva|vagina]] is a muscular canal from the cervix to the outside; the vulva is the external genitalia (labia, clitoris, the openings of the urethra and vagina).',
            'The [[anat.urethra|urethra]] is short and opens just in front of the vagina, not far from the anus, which is one reason [[cond.urinary-tract-infection|bladder infections]] are common in people with this anatomy.',
          ],
        },
        {
          title: 'Why location matters clinically',
          body: [
            'If the embryo implants before it reaches the uterus, most often in the tube, the result is an [[cond.ectopic-pregnancy|ectopic pregnancy]]. A tube cannot stretch like a uterus and can rupture and bleed into the abdomen.',
            'The ovary hangs on a stalk that carries its blood vessels. If an enlarged ovary twists on that stalk ([[cond.ovarian-torsion|ovarian torsion]]), blood flow is cut off and pain is sudden and severe.',
            'Blood or pus in the pelvis collects in the lowest point, the pouch behind the uterus, which [[proc.pelvic-ultrasound|pelvic ultrasound]] can show as free fluid.',
          ],
        },
        {
          title: 'Common misconceptions',
          body: [
            'Misconception: "the egg is fertilized in the uterus." Fertilization usually happens in the tube; the uterus is where the embryo implants.',
            'Misconception: "the vagina and the urethra are the same opening." They are separate, which matters for catheterization and for interpreting [[find.vaginal-discharge|discharge]] versus urinary symptoms.',
          ],
        },
      ],
      activity: {
        id: 'tool.body-atlas',
        prompt:
          'Open the reproductive system in the body atlas. Trace the path from ovary to tube to uterus to cervix to vagina, and note how close the bladder lies in front and the rectum behind.',
      },
      checks: [
        check(F1, 1, 'Female anatomy', 'recall', 1,
          'Where does fertilization of an egg normally take place?',
          [
            'In the cavity of the uterus',
            'In the outer part of the uterine tube',
            'On the surface of the ovary',
            'In the canal of the cervix',
          ],
          1,
          'Sperm meet the egg in the outer, wider part of the uterine tube; the embryo then travels to the uterus to implant. The uterus is the tempting answer, but it is the site of implantation, not fertilization.',
          ['anat.uterine-tubes', 'phys.fertilization-and-implantation'], [OPENSTAX]),
        check(F1, 2, 'Female anatomy', 'interpretation', 2,
          'Why can a pregnancy that implants in a uterine tube cause life-threatening bleeding?',
          [
            'The tube has no blood supply, so the tissue dies and releases toxins',
            'The tube secretes hormones that stop blood clotting',
            'The tube cannot stretch like the uterus, so the growing pregnancy can rupture it and bleed into the abdomen',
            'The tube is connected directly to the aorta',
          ],
          2,
          'The uterine muscle is built to enlarge; the thin tube is not, so a growing ectopic pregnancy can tear it and bleed internally. This is why ruptured ectopic pregnancy presents as hemorrhagic shock.',
          ['cond.ectopic-pregnancy', 'anat.uterine-tubes', 'cond.hemorrhagic-shock'], [OPENSTAX, ECTOPIC]),
        check(F1, 3, 'Female anatomy', 'recall', 1,
          'Which structure is the narrow lower part of the uterus that opens into the vagina?',
          ['The cervix', 'The fimbriae', 'The myometrium', 'The vulva'],
          0,
          'The cervix is the neck of the uterus; its surface is sampled in cervical screening. The myometrium is the muscle of the uterine wall, and the vulva is the external genitalia.',
          ['anat.cervix', 'proc.cervical-screening'], [OPENSTAX]),
      ],
      summary: [
        'Ovary → uterine tube (fertilization) → uterus (implantation) → cervix → vagina → vulva.',
        'Location explains emergencies: a tube cannot hold a pregnancy, and an ovary can twist on its vascular stalk.',
        'The urethra, vagina and anus are separate openings close together.',
      ],
    },

    // 2 ─ testes, prostate, penis
    {
      id: F2,
      title: 'Testes, prostate and penis',
      objectives: [
        'Trace the path of sperm from the testis to the outside, naming each structure.',
        'Explain why the testes lie outside the body and what the spermatic cord carries.',
        'Relate the position of the prostate around the urethra to urinary symptoms in older men.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'The route of a sperm',
          body: [
            'Sperm are made in coiled tubules inside the [[anat.testes|testes]], then mature and are stored in the epididymis, a comma-shaped structure on the back of each testis.',
            'From there the vas deferens (ductus deferens) runs up through the [[anat.scrotum-and-spermatic-cord|spermatic cord]], into the pelvis and behind the bladder.',
            'Fluid from the seminal vesicles and the [[anat.prostate|prostate]] joins the sperm to make semen, which leaves through the urethra of the [[anat.penis|penis]].',
          ],
        },
        {
          title: 'Why the testes hang outside',
          body: [
            'Sperm production works best a few degrees below core body temperature. The scrotum holds the testes outside the abdomen, and its muscles draw them closer to the body in the cold.',
            'The spermatic cord carries the testicular artery and veins, nerves, lymphatics and the vas deferens. If the testis twists on its cord ([[cond.testicular-torsion|testicular torsion]]), its blood supply is cut off: a surgical emergency.',
            'Inflammation of the epididymis ([[cond.epididymitis|epididymitis]]) also causes [[find.scrotal-pain|scrotal pain and swelling]], usually more gradually, which is why the history of onset matters.',
          ],
        },
        {
          title: 'The prostate and the urethra',
          body: [
            'The prostate is a walnut-sized gland under the bladder. The urethra runs straight through it.',
            'With age the prostate often enlarges ([[cond.benign-prostatic-hyperplasia|benign prostatic hyperplasia]]) and can squeeze the urethra, giving a weak stream, hesitancy and night-time urination, and sometimes [[cond.urinary-retention|acute urinary retention]].',
            'The back of the prostate lies against the rectum, which is why it can be felt on a digital rectal examination and why [[cond.prostate-cancer|prostate cancer]] often starts in a part that can be felt there.',
          ],
        },
        {
          title: 'The penis',
          body: [
            'The penis contains three columns of spongy erectile tissue: two corpora cavernosa on top and the corpus spongiosum around the urethra.',
            'Erection happens when these spaces fill with blood; the details are in the lesson on sexual response ([[phys.sexual-response|sexual response, erection and ejaculation]]).',
            'Misconception: "urine and semen use different tubes." In males, the urethra carries both; a valve-like action of the bladder neck stops them mixing during ejaculation.',
          ],
        },
      ],
      activity: {
        id: 'tool.body-atlas',
        prompt:
          'Open the reproductive system in the body atlas. Follow the vas deferens from the scrotum up into the pelvis and find where it meets the prostate. Note how the urethra passes through the prostate.',
      },
      checks: [
        check(F2, 1, 'Male anatomy', 'recall', 1,
          'Where do sperm mature and wait before ejaculation?',
          ['In the prostate', 'In the bladder', 'In the seminal vesicles', 'In the epididymis'],
          3,
          'Sperm are made in the tubules of the testis and mature in the epididymis. The seminal vesicles and prostate add fluid to semen but do not store sperm.',
          ['anat.testes', 'phys.spermatogenesis'], [OPENSTAX]),
        check(F2, 2, 'Male anatomy', 'interpretation', 2,
          'A 70-year-old man has a weak urinary stream and wakes several times a night to urinate. Which anatomical fact best explains this?',
          [
            'The vas deferens passes through the bladder wall',
            'The urethra runs through the prostate, so an enlarging prostate narrows it',
            'The testes press on the bladder from below',
            'The seminal vesicles empty into the kidneys',
          ],
          1,
          'Benign prostatic hyperplasia narrows the urethra where it passes through the gland, causing obstructive urinary symptoms. The other options describe anatomy that does not exist.',
          ['anat.prostate', 'cond.benign-prostatic-hyperplasia', 'anat.urethra'], [OPENSTAX, BPH]),
        check(F2, 3, 'Male anatomy', 'safety', 1,
          'Why is sudden severe testicular pain treated as an emergency?',
          [
            'The testis may have twisted on its spermatic cord, cutting off its blood supply',
            'It is always caused by a sexually transmitted infection that spreads quickly',
            'Pain in the scrotum usually comes from a kidney stone that needs surgery',
            'The prostate may have burst',
          ],
          0,
          'Testicular torsion twists the cord that carries the testicular artery; without prompt treatment the testis can be lost. Infection is a cause of scrotal pain, but it is usually more gradual and is not the reason for urgency.',
          ['cond.testicular-torsion', 'anat.scrotum-and-spermatic-cord', 'find.scrotal-pain'], [OPENSTAX]),
      ],
      summary: [
        'Testis → epididymis → vas deferens (in the spermatic cord) → joins seminal vesicle and prostate fluid → urethra.',
        'The spermatic cord carries the testis’s blood supply, so a twist is an emergency.',
        'The urethra runs through the prostate, so prostate enlargement causes urinary symptoms.',
      ],
    },

    // 3 ─ breast and pelvic floor
    {
      id: F3,
      title: 'The breast and the pelvic floor',
      objectives: [
        'Describe the structure of the breast and the route of its lymph drainage.',
        'Explain how the breast changes with the cycle, pregnancy and age, and why that affects examination.',
        'Describe the pelvic floor and what happens when it is weakened.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'What the breast is made of',
          body: [
            'The [[anat.breast|breast]] is a modified sweat gland. Milk-producing lobules drain through ducts that open at the nipple; fat and fibrous bands fill the space between them.',
            'Breast tissue extends up toward the armpit (the axillary tail), so a lump there may still be breast tissue.',
            'Most lymph from the breast drains to the lymph nodes of the armpit (axilla). This is why a [[proc.breast-examination|clinical breast examination]] includes the axilla, and why [[cond.breast-cancer|breast cancer]] staging looks at these nodes.',
          ],
        },
        {
          title: 'A changing organ',
          body: [
            'Estrogen and progesterone make breast tissue swell and become tender before a period; lumpiness that comes and goes with the cycle is common.',
            'In pregnancy the lobules multiply in preparation for [[phys.lactation|lactation]]; after menopause glandular tissue is largely replaced by fat.',
            'Denser glandular tissue in younger people makes mammograms harder to read, which is one reason ultrasound is often the first test for a [[find.breast-lump|breast lump]] in younger patients ([[proc.breast-imaging|breast imaging]]).',
            'Males also have a small amount of breast tissue and can develop breast cancer, though it is uncommon.',
          ],
        },
        {
          title: 'The pelvic floor',
          body: [
            'The [[anat.pelvic-floor|pelvic floor]] is a hammock of muscles (mainly the levator ani) and connective tissue across the bottom of the pelvis. It supports the bladder, uterus or prostate, and rectum.',
            'It also helps keep continence: it tightens around the urethra and anus when pressure in the abdomen rises, as in a cough or a lift.',
            'Pregnancy and vaginal birth, aging, chronic straining and obesity can weaken it. Results include [[find.urinary-incontinence|urinary incontinence]] on coughing or sneezing and prolapse, where pelvic organs bulge into the vagina.',
          ],
        },
        {
          title: 'Putting it together',
          body: [
            'A breast lump in a 25-year-old that grows and shrinks with her cycle points to a different list of causes from a new, fixed lump in a 65-year-old; both still need assessment.',
            'Misconception: "pelvic floor problems only affect people who have given birth." Age, menopause, constipation, heavy lifting and prostate surgery all play a part.',
          ],
        },
      ],
      checks: [
        check(F3, 1, 'Breast and pelvic floor', 'recall', 1,
          'To which lymph nodes does most lymph from the breast drain?',
          ['The inguinal (groin) nodes', 'The nodes of the neck only', 'The axillary (armpit) nodes', 'The nodes beside the aorta'],
          2,
          'Most breast lymph drains to the axillary nodes, so the armpit is examined with the breast and assessed when staging breast cancer.',
          ['anat.breast', 'proc.breast-examination', 'cond.breast-cancer'], [OPENSTAX]),
        check(F3, 2, 'Breast and pelvic floor', 'interpretation', 2,
          'A woman leaks urine when she coughs or lifts her toddler. Which structure is most likely weakened?',
          ['The pelvic floor muscles', 'The detrusor muscle of the kidney', 'The uterine tubes', 'The breast suspensory ligaments'],
          0,
          'The pelvic floor tightens around the urethra when abdominal pressure rises; when it is weak, coughing or lifting can cause leakage. The detrusor is the bladder muscle, not a kidney muscle.',
          ['anat.pelvic-floor', 'find.urinary-incontinence'], [OPENSTAX]),
        check(F3, 3, 'Breast and pelvic floor', 'interpretation', 2,
          'Why is ultrasound often preferred to mammography as the first imaging test for a breast lump in a young adult?',
          [
            'Mammography cannot detect lumps at all',
            'Young breasts contain no glandular tissue',
            'Ultrasound is the only test that can confirm cancer',
            'Dense glandular tissue in younger breasts makes mammograms harder to read',
          ],
          3,
          'Younger breast tissue is denser, which lowers the usefulness of mammography; ultrasound also shows whether a lump is a fluid-filled cyst or solid. Only a tissue sample (biopsy) confirms cancer.',
          ['proc.breast-imaging', 'find.breast-lump'], [OPENSTAX, BREAST]),
      ],
      summary: [
        'The breast is lobules and ducts in fat; most of its lymph drains to the armpit.',
        'Hormones change the breast through the cycle, pregnancy and menopause, which shapes examination and imaging.',
        'The pelvic floor supports the pelvic organs and helps continence; weakness causes leakage and prolapse.',
      ],
    },

    // 4 ─ hormone axis
    {
      id: F4,
      title: 'The hormone axis and the sex hormones',
      objectives: [
        'Describe the hypothalamic–pituitary–gonadal axis and the hormones at each level.',
        'Explain negative feedback and the special positive feedback that triggers ovulation.',
        'Predict how the axis responds when the gonads fail or when hormones are taken from outside.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'Three levels, one chain',
          body: [
            'The [[anat.hypothalamus|hypothalamus]] releases gonadotropin-releasing hormone (GnRH) in pulses. Pulses matter: a steady GnRH signal switches the axis off rather than on.',
            'GnRH tells the [[anat.pituitary-gland|pituitary gland]] to release two gonadotropins: follicle-stimulating hormone (FSH) and luteinizing hormone (LH).',
            'FSH and LH act on the gonads — the [[anat.ovaries|ovaries]] or [[anat.testes|testes]] — which make gametes and sex hormones. The whole chain is the [[phys.hpg-axis|hypothalamic–pituitary–gonadal axis]].',
          ],
        },
        {
          title: 'The sex hormones',
          body: [
            'Estrogen (mainly estradiol) grows the uterine lining, breasts and bone; progesterone prepares the lining for implantation and maintains early pregnancy ([[phys.sex-hormones|estrogen, progesterone and testosterone]]).',
            'In the testis, LH drives the Leydig cells to make testosterone; FSH and testosterone together support sperm production in the Sertoli cells.',
            'All three hormones are made in every body in different amounts, and all affect tissues outside the reproductive tract: bone, blood vessels, skin, muscle and brain.',
          ],
        },
        {
          title: 'Feedback: the thermostat',
          body: [
            'Normally sex hormones feed back to the hypothalamus and pituitary to lower GnRH, FSH and LH: negative feedback, like a thermostat turning off the heating.',
            'One exception drives the [[phys.menstrual-cycle|menstrual cycle]]: when estrogen stays high for long enough in the middle of the cycle, it switches to positive feedback and causes the LH surge that triggers ovulation.',
            'When the gonads stop making hormones, as at menopause, feedback is lost and FSH and LH rise. When hormones come from outside, as in [[drug.hormonal-contraceptives|hormonal contraception]] or anabolic steroid use, FSH and LH fall.',
          ],
        },
        {
          title: 'Reading the axis',
          body: [
            'Low sex hormones with high FSH and LH point to a problem in the gonad. Low sex hormones with low or normal FSH and LH point to the hypothalamus or pituitary ([[cond.hypopituitarism|hypopituitarism]], [[cond.pituitary-adenoma|pituitary adenoma]]).',
            'Stress, low body weight and intense exercise can suppress GnRH pulses and stop periods: one cause of [[find.amenorrhea|amenorrhea]].',
            'Misconception: "testosterone is a male hormone and estrogen a female one." Both are present in everyone; it is the amounts and the balance that differ.',
          ],
        },
      ],
      activity: {
        id: 'tool.menstrual-cycle-lab',
        prompt:
          'Open the menstrual cycle hormone lab and watch the feedback arrows between hypothalamus, pituitary and ovary. Find the day the arrows switch to positive feedback and see what happens to LH next.',
      },
      checks: [
        check(F4, 1, 'Hormone axis', 'recall', 1,
          'Which hormones does the pituitary release to act on the ovaries and testes?',
          ['GnRH and oxytocin', 'FSH and LH', 'Estrogen and testosterone', 'Prolactin and cortisol'],
          1,
          'The pituitary gonadotropins are follicle-stimulating hormone and luteinizing hormone. GnRH comes from the hypothalamus, and estrogen and testosterone come from the gonads.',
          ['phys.hpg-axis', 'anat.pituitary-gland'], [OPENSTAX]),
        check(F4, 2, 'Hormone axis', 'interpretation', 2,
          'A 54-year-old has had no period for a year. Which pattern would you expect in her hormone levels?',
          ['Low FSH and low estrogen', 'High estrogen and low FSH', 'High FSH and LH with low estrogen', 'Normal FSH with very high progesterone'],
          2,
          'After menopause the ovaries make little estrogen, so negative feedback is lost and the pituitary releases more FSH and LH. Low FSH with low estrogen would instead suggest a hypothalamic or pituitary cause.',
          ['phys.hpg-axis', 'phys.puberty-and-menopause'], [OPENSTAX, MHT]),
        check(F4, 3, 'Hormone axis', 'interpretation', 3,
          'A bodybuilder takes high doses of anabolic steroids (testosterone-like drugs). What happens to his own testes?',
          [
            'Pituitary FSH and LH fall through negative feedback, so his testes make less testosterone and fewer sperm',
            'His testes enlarge because they are stimulated by the extra testosterone',
            'His pituitary releases more LH to keep up with demand',
            'Nothing changes, because external hormones do not reach the pituitary',
          ],
          0,
          'External androgens suppress GnRH, FSH and LH, so the testes shrink and sperm production falls; this is a cause of male infertility. The axis cannot tell outside hormone from its own.',
          ['phys.hpg-axis', 'phys.spermatogenesis', 'cond.infertility'], [OPENSTAX]),
      ],
      summary: [
        'Hypothalamus (pulsed GnRH) → pituitary (FSH, LH) → gonads (gametes, estrogen, progesterone, testosterone).',
        'Feedback is usually negative; sustained high estrogen mid-cycle flips it positive and causes the LH surge.',
        'High FSH and LH with low sex hormones point to the gonad; low or normal FSH and LH point higher up.',
      ],
    },

    // 5 ─ menstrual cycle
    {
      id: F5,
      title: 'The menstrual cycle and ovulation',
      objectives: [
        'Describe the ovarian and uterine phases of the cycle and the hormones that drive them.',
        'Explain why ovulation happens and why the luteal phase is fairly constant in length.',
        'Relate a missed or irregular period to pregnancy and to problems with ovulation.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Two cycles running together',
          body: [
            'The [[phys.menstrual-cycle|menstrual cycle]] is counted from the first day of bleeding. In adults it commonly lasts about 21–35 days; definitions of normal differ slightly between sources, and cycles vary within and between people.',
            'In the ovary, a follicular phase (follicles grow) is followed by ovulation and then a luteal phase (the corpus luteum). In the uterus, menstruation is followed by a proliferative phase and then a secretory phase.',
          ],
        },
        {
          title: 'Follicular phase and ovulation',
          body: [
            'FSH recruits a group of follicles; one becomes dominant and makes rising amounts of estrogen, which rebuilds the uterine lining ([[phys.oogenesis|oogenesis and ovulation]]).',
            'When estrogen has been high for long enough, feedback turns positive and the pituitary releases a surge of LH. Ovulation follows roughly a day or so later.',
            'The follicular phase is the part that varies most, so a long cycle usually means a long follicular phase, not a long luteal phase.',
          ],
        },
        {
          title: 'Luteal phase and menstruation',
          body: [
            'The emptied follicle becomes the corpus luteum, which makes progesterone (and estrogen). Progesterone turns the lining into a secretory, nutrient-rich bed ready for an embryo.',
            'The corpus luteum lasts about two weeks unless rescued. If an embryo implants, it makes human chorionic gonadotropin ([[lab.hcg|hCG]]), which keeps the corpus luteum alive — the basis of pregnancy tests.',
            'Without hCG, the corpus luteum fades, progesterone falls, the spiral arteries of the lining constrict and the lining sheds: menstruation. Prostaglandins released then cause the cramps of [[find.dysmenorrhea|dysmenorrhea]].',
          ],
        },
        {
          title: 'When the pattern changes',
          body: [
            'A missed period in anyone who could be pregnant is pregnancy until proven otherwise; [[find.amenorrhea|amenorrhea]] has many other causes, including stress, weight loss and thyroid disease.',
            'Cycles without ovulation have no luteal phase and no progesterone, so the lining can build up and shed irregularly and heavily ([[find.abnormal-vaginal-bleeding|abnormal bleeding]]), as often happens in [[cond.polycystic-ovary-syndrome|polycystic ovary syndrome]] and around puberty and menopause.',
            'Misconception: "everyone ovulates on day 14." That is only true of an idealized 28-day cycle; real timing varies.',
          ],
        },
      ],
      activity: {
        id: 'tool.menstrual-cycle-lab',
        prompt:
          'Scrub through a typical cycle in the menstrual cycle lab. Then lengthen the cycle and note which phase gets longer. Finally switch to the "no ovulation" scenario and see what happens to progesterone and the lining.',
      },
      checks: [
        check(F5, 1, 'Menstrual cycle', 'recall', 1,
          'What directly triggers ovulation?',
          ['A fall in estrogen', 'A surge of luteinizing hormone (LH)', 'A rise in progesterone', 'A drop in FSH to zero'],
          1,
          'Sustained high estrogen switches feedback to positive and causes the LH surge, which triggers ovulation. Progesterone rises after ovulation, from the corpus luteum.',
          ['phys.menstrual-cycle', 'phys.oogenesis', 'tool.menstrual-cycle-lab'], [OPENSTAX]),
        check(F5, 2, 'Menstrual cycle', 'interpretation', 2,
          'A person has regular 35-day cycles. Which phase is most likely longer than in a 28-day cycle?',
          ['The luteal phase', 'Menstruation', 'The follicular phase', 'All phases equally'],
          2,
          'The luteal phase is fairly constant at about two weeks; differences in cycle length mostly come from the follicular phase, so ovulation happens later in a longer cycle.',
          ['phys.menstrual-cycle', 'tool.menstrual-cycle-lab'], [OPENSTAX]),
        check(F5, 3, 'Menstrual cycle', 'interpretation', 2,
          'Why does a pregnancy test detect hCG?',
          [
            'hCG is made by the implanting pregnancy and keeps the corpus luteum making progesterone',
            'hCG is released by the pituitary at every ovulation',
            'hCG is produced by the uterine lining during menstruation',
            'hCG is a breakdown product of estrogen',
          ],
          0,
          'The implanting embryo makes hCG, which rescues the corpus luteum so progesterone keeps the lining in place. Its presence in urine or blood is the basis of pregnancy testing.',
          ['lab.hcg', 'phys.fertilization-and-implantation', 'phys.menstrual-cycle'], [OPENSTAX, WILLIAMS]),
      ],
      summary: [
        'Follicular phase (FSH, rising estrogen) → LH surge → ovulation → luteal phase (progesterone) → menstruation if no hCG.',
        'The luteal phase is about two weeks; cycle length varies mainly in the follicular phase.',
        'No ovulation means no progesterone, which leads to irregular, sometimes heavy bleeding.',
      ],
    },

    // 6 ─ sperm and sexual response
    {
      id: F6,
      title: 'Sperm production and sexual response',
      objectives: [
        'Outline spermatogenesis, where it happens and roughly how long it takes.',
        'Explain the nerve and blood vessel events of erection and ejaculation.',
        'Connect these mechanisms to common medicines and conditions, including why some drug combinations are dangerous.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Making sperm',
          body: [
            '[[phys.spermatogenesis|Spermatogenesis]] happens in the seminiferous tubules of the [[anat.testes|testes]], continuously from puberty onward, supported by FSH and testosterone.',
            'From stem cell to mature sperm takes roughly two and a half months, and sperm then mature further in the epididymis. A heat, illness or drug effect can therefore show up in a semen sample months later.',
            'Meiosis halves the chromosome number, so each sperm carries either an X or a Y chromosome, which sets chromosomal sex at fertilization.',
          ],
        },
        {
          title: 'Erection',
          body: [
            'Sexual arousal activates parasympathetic nerves in the pelvis. They release nitric oxide, which raises cyclic GMP in the smooth muscle of the erectile tissue, so it relaxes.',
            'Arteries widen, the spongy spaces fill with blood, and the swelling compresses the veins draining them: blood flows in faster than it can leave ([[phys.sexual-response|sexual response, erection and ejaculation]]).',
            'Similar engorgement of the clitoris and vaginal walls occurs with arousal, with lubrication from the vaginal walls.',
          ],
        },
        {
          title: 'Ejaculation and orgasm',
          body: [
            'Emission (moving sperm and fluid into the urethra) is driven mainly by sympathetic nerves; expulsion is a rhythmic contraction of pelvic floor muscles.',
            'A memory aid many learners use: "point and shoot" — parasympathetic for erection, sympathetic for ejaculation.',
            'Medicines and conditions that affect these nerves or vessels, such as [[drug.alpha-blockers|alpha-blockers]] used for the prostate, diabetes and some antidepressants, can change erection or ejaculation.',
          ],
        },
        {
          title: 'Clinical connections',
          body: [
            'Erectile problems often share causes with heart disease: narrowed arteries, smoking, diabetes and high blood pressure. They can be an early clue to vascular disease.',
            'Phosphodiesterase-5 inhibitors (such as sildenafil) prolong the nitric oxide signal. Combined with [[nitroglycerin|nitrates]], they can cause a dangerous fall in blood pressure, so this combination is avoided.',
            'Misconception: "sperm count reflects how the person was last week." Because production takes months, a semen result reflects conditions over the preceding months.',
          ],
        },
      ],
      checks: [
        check(F6, 1, 'Spermatogenesis', 'recall', 1,
          'Roughly how long does it take for a stem cell in the testis to become a mature sperm?',
          ['About two days', 'About one week', 'About one year', 'About two and a half months'],
          3,
          'Spermatogenesis takes roughly two and a half months, which is why effects of illness, heat or drugs on sperm can appear months later.',
          ['phys.spermatogenesis'], [OPENSTAX]),
        check(F6, 2, 'Sexual response', 'recall', 2,
          'Which signal mainly drives erection?',
          [
            'Parasympathetic nerves releasing nitric oxide, which relaxes smooth muscle in the erectile tissue',
            'Sympathetic nerves releasing adrenaline, which contracts the arteries',
            'Testosterone acting directly on the penile veins within seconds',
            'Contraction of the pelvic floor muscles squeezing blood into the penis',
          ],
          0,
          'Nitric oxide from parasympathetic nerves raises cyclic GMP and relaxes the smooth muscle so blood fills the erectile spaces. Sympathetic activity is linked to emission and to loss of erection.',
          ['phys.sexual-response', 'anat.penis'], [OPENSTAX]),
        check(F6, 3, 'Sexual response', 'safety', 2,
          'A patient who uses sildenafil for erectile dysfunction develops chest pain. Why must the team know about the sildenafil before giving nitroglycerin?',
          [
            'Sildenafil makes nitroglycerin ineffective',
            'The combination can cause a severe fall in blood pressure',
            'Sildenafil causes chest pain that nitroglycerin worsens',
            'Nitroglycerin causes priapism when combined with sildenafil',
          ],
          1,
          'Both drugs act through the nitric oxide pathway and together can cause profound hypotension, so recent phosphodiesterase-5 inhibitor use is asked about before nitrates are given, per local protocol.',
          ['nitroglycerin', 'phys.sexual-response'], [OPENSTAX]),
      ],
      summary: [
        'Sperm are made continuously in the testes over roughly two and a half months.',
        'Erection is parasympathetic and nitric-oxide driven; emission is mainly sympathetic.',
        'Erectile problems can signal vascular disease, and phosphodiesterase-5 inhibitors with nitrates can cause dangerous hypotension.',
      ],
    },

    // 7 ─ puberty and menopause
    {
      id: F7,
      title: 'Puberty and menopause',
      objectives: [
        'Describe how the hormone axis switches on at puberty and the usual order of changes.',
        'Explain what menopause is, why it happens and how it is recognized.',
        'Relate the fall in estrogen after menopause to symptoms and to bone and cardiovascular health.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Switching on: puberty',
          body: [
            'Through childhood GnRH pulses are suppressed. At puberty they increase, FSH and LH rise and the gonads begin making adult levels of sex hormones ([[phys.puberty-and-menopause|puberty and menopause]]).',
            'Breast development is usually the first sign in girls and testicular enlargement the first in boys. The growth spurt and the first period (menarche) come later in girls; the first cycles are often without ovulation and irregular.',
            'Puberty that starts much earlier or later than usual for the population needs assessment; exact age limits differ between guidelines and populations.',
          ],
        },
        {
          title: 'Switching off: menopause',
          body: [
            'The ovaries run out of responsive follicles. Estrogen and progesterone fall, feedback is lost, and FSH rises.',
            'Menopause is recognized after 12 months without a period, without another cause; in the US it usually happens around the early fifties. The years of irregular cycles before it are the perimenopause.',
            'Testosterone in males declines gradually with age rather than stopping abruptly; there is no direct equivalent of menopause.',
          ],
        },
        {
          title: 'What lower estrogen does',
          body: [
            'Hot flushes and night sweats (vasomotor symptoms), sleep disturbance, mood changes and vaginal dryness are common [[find.menopausal-symptoms|menopausal symptoms]]; their severity varies widely.',
            'Estrogen slows bone breakdown, so bone loss speeds up after menopause, raising the risk of [[cond.osteoporosis|osteoporosis]] ([[phys.bone-remodeling|bone remodeling]]).',
            'Cardiovascular risk rises with age after menopause; the role of estrogen in this is complex and is covered with [[drug.menopausal-hormone-therapy|menopausal hormone therapy]].',
          ],
        },
        {
          title: 'Red flags around the transition',
          body: [
            'Any bleeding after menopause (postmenopausal bleeding) needs assessment, because it can be the first sign of cancer of the uterine lining ([[find.abnormal-vaginal-bleeding|abnormal vaginal bleeding]]).',
            'Misconception: "you cannot get pregnant in the perimenopause." Ovulation still happens some months, so contraception is still needed until menopause is confirmed, per guidance.',
          ],
        },
      ],
      activity: {
        id: 'tool.menstrual-cycle-lab',
        prompt:
          'In the menstrual cycle lab, switch to the perimenopause scenario. Compare FSH and estradiol with a typical cycle and explain the difference using feedback.',
      },
      checks: [
        check(F7, 1, 'Puberty and menopause', 'recall', 1,
          'How is menopause usually recognized clinically?',
          [
            'A single high FSH result',
            'The first hot flush',
            '12 months without a period, with no other cause',
            'Reaching the age of 50',
          ],
          2,
          'Menopause is a retrospective diagnosis after 12 months of no periods without another explanation. FSH fluctuates in the perimenopause, so a single value is unreliable.',
          ['phys.puberty-and-menopause', 'find.menopausal-symptoms'], [OPENSTAX, MHT]),
        check(F7, 2, 'Puberty and menopause', 'safety', 2,
          'A 62-year-old who had her last period at 51 reports a few days of vaginal bleeding. What is the right response?',
          [
            'Reassure her that this is a normal late period',
            'Arrange assessment, because postmenopausal bleeding can be a sign of cancer of the uterine lining',
            'Advise her to start hormonal contraception',
            'Wait to see if it happens again in a year',
          ],
          1,
          'Bleeding after menopause is never assumed to be a period; it needs investigation because endometrial cancer is one cause.',
          ['find.abnormal-vaginal-bleeding', 'phys.puberty-and-menopause'], [OPENSTAX, AUB]),
        check(F7, 3, 'Puberty and menopause', 'interpretation', 2,
          'Why does the risk of osteoporosis rise after menopause?',
          [
            'Estrogen normally slows bone breakdown, and its loss speeds bone loss',
            'Menopause stops the kidneys absorbing calcium completely',
            'FSH directly dissolves bone',
            'Progesterone causes bone to grow too fast and become brittle',
          ],
          0,
          'Estrogen restrains bone resorption; when it falls, remodeling favors breakdown and bone density declines.',
          ['cond.osteoporosis', 'phys.bone-remodeling', 'phys.sex-hormones'], [OPENSTAX]),
      ],
      summary: [
        'Puberty begins when GnRH pulses increase; first signs are usually breast development or testicular enlargement.',
        'Menopause is 12 months without a period; FSH rises because estrogen feedback is lost.',
        'Lower estrogen brings vasomotor and genital symptoms and faster bone loss; postmenopausal bleeding always needs assessment.',
      ],
    },
  ],
};

// ─── Course 2: Assessment ────────────────────────────────────────────────────
const A1 = `${ASSESS}.sexual-history`;
const A2 = `${ASSESS}.pregnancy-testing`;
const A3 = `${ASSESS}.examination`;
const A4 = `${ASSESS}.bleeding-and-pelvic-pain`;
const A5 = `${ASSESS}.pregnant-patient`;
const A6 = `${ASSESS}.screening`;

const ASSESSMENT: ModuleCourse = {
  id: ASSESS,
  system: 'reproductive',
  title: 'Reproductive and sexual health assessment',
  summary:
    'How to take a respectful sexual and reproductive history, decide whether a patient could be pregnant, examine with consent, assess bleeding and pelvic pain, assess a pregnant patient and explain screening. The focus is on safe first steps and on what each role can do.',
  audience:
    'Students and clinicians from EMT to physician who assess patients. Assumes the foundations course or equivalent anatomy and hormone knowledge. Examination techniques are described in outline; they are learned under supervision.',
  level: 'core',
  prerequisites: [FOUND],
  sources: [OPENSTAX, WILLIAMS, STI, CERVIX, BREAST, ECTOPIC, LOSS, AUB, PE],
  review: 'draft',
  lessons: [
    // 1 ─ sexual history
    {
      id: A1,
      title: 'Taking a respectful sexual and reproductive history',
      objectives: [
        'Set up a private, non-judgmental conversation and explain why the questions are asked.',
        'Use a structured approach to the sexual history, covering partners, practices, protection, past infections and pregnancy intention.',
        'Recognize when a history raises safety concerns, such as coercion or abuse, and who to involve.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Why it is worth getting right',
          body: [
            'Many reproductive emergencies are missed because a question was not asked: when was the last period, could you be pregnant, is there any new discharge? The [[proc.sexual-and-reproductive-history|sexual and reproductive history]] is a clinical tool, not small talk.',
            'Patients answer more fully when they feel safe. Ask in private where possible, explain that you ask everyone these questions, and say what confidentiality means and where its limits are.',
          ],
        },
        {
          title: 'Language and approach',
          body: [
            'Use neutral words and mirror the patient’s own terms. Ask about partners without assuming their gender, and ask about the organs a person has rather than assuming from appearance or name.',
            'Ask permission before sensitive questions, keep a calm, matter-of-fact tone and avoid judgmental words such as "promiscuous".',
            'Use a professional interpreter rather than a family member for these questions; relatives can change what is said or heard.',
          ],
        },
        {
          title: 'A structure: the five Ps',
          body: [
            'US sexually transmitted infection guidance uses five areas: partners, practices (types of sex, which sites may be exposed), protection from infection (condoms, vaccination, pre-exposure prophylaxis), past history of infections, and pregnancy intention ([[proc.sti-testing|testing for sexually transmitted infections]]).',
            'Add the reproductive history: first day of the last menstrual period, cycle pattern, contraception, previous pregnancies and births, and gynecological or prostate symptoms.',
            'The answers decide which sites to test and which conditions to consider, for example a rectal swab for someone with receptive anal sex, or [[cond.chlamydia-and-gonorrhea|chlamydia and gonorrhea]] testing in a young adult with new [[find.vaginal-discharge|discharge]].',
          ],
        },
        {
          title: 'Safety and special situations',
          body: [
            'Ask about safety at home and about sex that was not wanted. Signs of coercion, abuse, trafficking or exploitation need a response under local safeguarding policy; prehospital and nursing staff report concerns along their own pathways.',
            'Adolescents are usually offered time alone with the clinician; local law sets what can be kept confidential.',
            'Misconception: "older patients do not need a sexual history." Sexually transmitted infections and sexual health problems occur at every adult age.',
          ],
        },
      ],
      checks: [
        check(A1, 1, 'History taking', 'recall', 1,
          'Which set of areas makes up the "five Ps" structure for a sexual history?',
          [
            'Pain, position, provocation, pattern and pulse',
            'Partners, practices, protection, past history of infections and pregnancy intention',
            'Pregnancy, periods, pap smears, prostate and pelvic floor',
            'Privacy, permission, partners, payment and prescriptions',
          ],
          1,
          'The five Ps in US sexually transmitted infection guidance are partners, practices, protection, past infections and pregnancy intention. The answers guide which sites to test.',
          ['proc.sexual-and-reproductive-history', 'proc.sti-testing'], [STI]),
        check(A1, 2, 'History taking', 'decision', 1,
          'A patient who speaks little English needs a sexual history. Their adult son offers to interpret. What is the best approach?',
          [
            'Accept the son’s offer, as he knows the patient best',
            'Skip the sensitive questions to avoid embarrassment',
            'Ask the questions in English slowly and loudly',
            'Use a professional interpreter and ask the questions in private',
          ],
          3,
          'Professional interpreters protect accuracy and confidentiality; family members may filter answers and the patient may not disclose in front of them. Skipping the questions risks missing pregnancy or infection.',
          ['proc.sexual-and-reproductive-history'], [STI]),
        check(A1, 3, 'History taking', 'interpretation', 2,
          'Why does the sexual history ask which types of sex a person has had?',
          [
            'Because infections can be present at the throat, rectum or genitals, and each exposed site may need testing',
            'To decide whether the patient is telling the truth',
            'Because only vaginal sex can transmit infections',
            'It is not clinically useful and is asked only for records',
          ],
          0,
          'Gonorrhea and chlamydia can infect the throat and rectum as well as the genitals, and a genital sample alone can miss them, so the history decides the sites to sample.',
          ['proc.sti-testing', 'cond.chlamydia-and-gonorrhea'], [STI]),
      ],
      summary: [
        'Privacy, permission, neutral language and a professional interpreter make the history accurate.',
        'Use the five Ps plus the menstrual, contraceptive and pregnancy history.',
        'Ask about safety; coercion or abuse needs a response under local policy.',
      ],
    },

    // 2 ─ pregnancy testing and dating
    {
      id: A2,
      title: 'Is this patient pregnant? Testing and dating in outline',
      objectives: [
        'Identify which patients need a pregnancy test and why the history alone is not enough.',
        'Compare urine and blood tests for hCG and explain what a single value can and cannot tell you.',
        'Explain how gestational age is counted and why early ultrasound is used to confirm it.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'Test, do not guess',
          body: [
            'Anyone with a uterus of reproductive age who has abdominal or pelvic pain, vaginal bleeding, fainting or unexplained shock should have a pregnancy test, whatever they report about contraception or sex.',
            'The reason is [[cond.ectopic-pregnancy|ectopic pregnancy]]: it can rupture before the person knows they are pregnant, and its treatment is urgent.',
            'A test is also needed before imaging with radiation and before some medicines; the result changes decisions.',
          ],
        },
        {
          title: 'Urine and blood hCG',
          body: [
            'Pregnancy tests detect human chorionic gonadotropin ([[lab.hcg|hCG]]), made by the developing placenta. A urine test is quick and qualitative (yes or no); modern tests are usually positive around the time of a missed period.',
            'A blood (serum) test can be quantitative, giving a number. One value cannot show where a pregnancy is or whether it is progressing; values are compared over about 48 hours, and how they are interpreted varies between guidelines.',
            'A very dilute urine sample or a test done very early can be falsely negative; when suspicion remains, repeat the test or check blood.',
          ],
        },
        {
          title: 'Locating the pregnancy',
          body: [
            'A positive test proves pregnancy, not its location. [[proc.pelvic-ultrasound|Ultrasound]] confirms a pregnancy inside the uterus.',
            'Positive hCG with no pregnancy seen on ultrasound is a "pregnancy of unknown location": it could be an early normal pregnancy, a [[cond.miscarriage|miscarriage]] or an ectopic pregnancy, and needs follow-up until it is clear.',
          ],
        },
        {
          title: 'Counting the weeks',
          body: [
            'Gestational age is counted from the first day of the last menstrual period, about two weeks before conception in a typical cycle, so "6 weeks pregnant" means about 4 weeks after fertilization.',
            'An estimated due date is about 40 weeks from that date. Because cycles vary, an early [[proc.obstetric-ultrasound|ultrasound]] measurement is used to confirm or correct the dating.',
            'Misconception: "a negative test last week means they cannot be pregnant now." Test again when the situation calls for it.',
          ],
        },
      ],
      activity: {
        id: 'tool.lab-explorer',
        prompt:
          'Open hCG in the lab explorer. Read what the test measures, its interferences and its limitations, and note why a single value cannot locate a pregnancy.',
      },
      checks: [
        check(A2, 1, 'Pregnancy testing', 'safety', 1,
          'A 27-year-old with lower abdominal pain says she cannot be pregnant because she uses condoms. What should happen?',
          [
            'Skip the test, because she has told you she uses contraception',
            'Test only if her period is more than two weeks late',
            'Do a pregnancy test anyway, because ectopic pregnancy must be excluded',
            'Ask her to buy a test at a pharmacy next week',
          ],
          2,
          'Contraception can fail and periods can be misread, so a pregnancy test is part of assessing abdominal pain in anyone who could be pregnant. Ectopic pregnancy is the dangerous diagnosis that the test helps catch.',
          ['lab.hcg', 'cond.ectopic-pregnancy', 'find.pelvic-pain'], [ECTOPIC]),
        check(A2, 2, 'Pregnancy testing', 'interpretation', 2,
          'A patient has a positive pregnancy test and the ultrasound shows no pregnancy in the uterus or elsewhere. What does this mean?',
          [
            'The test was a false positive',
            'The pregnancy is definitely ectopic',
            'The pregnancy has definitely miscarried',
            'It is a pregnancy of unknown location that needs follow-up with repeat hCG and ultrasound',
          ],
          3,
          'An early normal pregnancy, a miscarriage and an ectopic pregnancy can all look like this. Follow-up until the location is clear is the safe approach; jumping to any single conclusion can miss an ectopic pregnancy.',
          ['lab.hcg', 'proc.pelvic-ultrasound', 'cond.ectopic-pregnancy', 'cond.miscarriage'], [ECTOPIC, LOSS]),
        check(A2, 3, 'Pregnancy testing', 'recall', 1,
          'A pregnancy is described as "10 weeks" by dates. From which point are those weeks counted?',
          [
            'The first day of the last menstrual period',
            'The day of fertilization',
            'The day of the first positive pregnancy test',
            'The first ultrasound scan',
          ],
          0,
          'Gestational age is counted from the first day of the last menstrual period, about two weeks before fertilization in a typical cycle. Early ultrasound is then used to confirm the dating.',
          ['proc.obstetric-ultrasound', 'phys.fertilization-and-implantation'], [WILLIAMS]),
      ],
      summary: [
        'Test for pregnancy in anyone who could be pregnant with pain, bleeding, fainting or shock.',
        'A positive test proves pregnancy, not location; ultrasound and repeat hCG locate it.',
        'Gestational weeks are counted from the last menstrual period and confirmed by early ultrasound.',
      ],
    },

    // 3 ─ examination
    {
      id: A3,
      title: 'Pelvic, breast and testicular examination',
      objectives: [
        'Describe the consent, chaperone and privacy steps that come before an intimate examination.',
        'Outline what is looked for in a pelvic, breast and scrotal examination and why.',
        'Recognize situations where an intimate examination should be delayed or left to a specialist.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'Before you touch',
          body: [
            'Intimate examinations need explicit consent: explain what you will do, why, and that the patient can ask you to stop at any time.',
            'Offer a chaperone, record the offer and the name of the chaperone, and keep the patient covered except for the area being examined.',
            'Ask whether there is any history of trauma that would make the examination difficult; some patients need extra time or a different approach.',
          ],
        },
        {
          title: 'Pelvic examination',
          body: [
            'A [[proc.pelvic-examination|pelvic examination]] has three parts: looking at the vulva, a speculum examination to see the vaginal walls and cervix and take swabs, and a bimanual examination (two fingers in the vagina and a hand on the abdomen) to feel the uterus and ovaries.',
            'Findings that matter include the amount and source of bleeding, discharge, an open or closed cervix in early pregnancy, pain when the cervix is moved (cervical motion tenderness, seen in [[cond.pelvic-inflammatory-disease|pelvic inflammatory disease]]) and a tender mass beside the uterus.',
            'Safety: in bleeding after about 20 weeks of pregnancy, no digital examination is done until [[cond.placenta-previa|placenta previa]] has been excluded by ultrasound, because it can provoke heavy bleeding; a gentle speculum examination by an experienced clinician may be used.',
          ],
        },
        {
          title: 'Breast and testicular examination',
          body: [
            'A [[proc.breast-examination|clinical breast examination]] looks for asymmetry, skin dimpling and nipple changes, then palpates every part of each breast and the axillary and collarbone lymph nodes. A lump is described by site, size, shape, consistency, mobility and tenderness.',
            'A [[proc.testicular-examination|scrotal and testicular examination]] compares the two sides, feels the testis, epididymis and cord, and checks whether a swelling can be got above and whether light shines through it.',
            'In acute scrotal pain, a high-riding testis lying across the scrotum and a missing cremasteric reflex support [[cond.testicular-torsion|torsion]], but no single sign rules it out.',
          ],
        },
        {
          title: 'Role limits',
          body: [
            'Prehospital staff do not perform internal examinations; they look externally only when needed (for example, crowning or a prolapsed cord in labor) and record what they see.',
            'Examination never delays urgent treatment: a patient with pain and shock goes to definitive care first.',
            'Misconception: "a normal examination rules out disease." Examination misses small lesions and early ectopic pregnancies; imaging and tests remain necessary.',
          ],
        },
      ],
      checks: [
        check(A3, 1, 'Examination', 'safety', 2,
          'A patient at 32 weeks of pregnancy has painless bright red vaginal bleeding. Which action should be avoided until ultrasound has shown where the placenta lies?',
          [
            'Checking blood pressure and pulse',
            'A digital vaginal examination',
            'Asking about fetal movements',
            'Inserting an intravenous cannula',
          ],
          1,
          'Painless bleeding in late pregnancy suggests placenta previa, and a digital examination can provoke heavy bleeding. The other actions are safe and useful.',
          ['cond.placenta-previa', 'proc.pelvic-examination', 'find.bleeding-in-pregnancy'], [WILLIAMS]),
        check(A3, 2, 'Examination', 'recall', 1,
          'Which finding on bimanual examination is linked with pelvic inflammatory disease?',
          ['A soft, painless uterus', 'A closed cervix', 'Pain when the cervix is moved', 'A clear watery discharge only'],
          2,
          'Cervical motion tenderness, with uterine or adnexal tenderness, supports a clinical diagnosis of pelvic inflammatory disease. It is not specific, so pregnancy and other causes are still considered.',
          ['cond.pelvic-inflammatory-disease', 'proc.pelvic-examination'], [STI]),
        check(A3, 3, 'Examination', 'decision', 1,
          'Before an intimate examination, which step is required?',
          [
            'Explaining the examination, obtaining consent and offering a chaperone',
            'Asking a relative to stay in the room without asking the patient',
            'Starting the examination and explaining afterwards',
            'Only examining if the patient is unconscious',
          ],
          0,
          'Consent, explanation and an offered chaperone protect the patient and the examiner, and the patient may stop the examination at any time.',
          ['proc.pelvic-examination', 'proc.breast-examination', 'proc.testicular-examination'], [OPENSTAX]),
      ],
      summary: [
        'Consent, a chaperone offer and privacy come first, every time.',
        'Pelvic: inspection, speculum, bimanual; breast: look, then palpate breast and nodes; scrotum: compare, palpate, transilluminate.',
        'No vaginal examination in late-pregnancy bleeding until placenta previa is excluded; examination never delays treatment of shock.',
      ],
    },

    // 4 ─ bleeding and pelvic pain
    {
      id: A4,
      title: 'Assessing bleeding and pelvic pain',
      objectives: [
        'Apply a first sequence to vaginal bleeding or pelvic pain: stability, pregnancy, then cause.',
        'List the main reproductive and non-reproductive causes of acute pelvic pain.',
        'Use the PALM-COEIN framework to organize causes of abnormal bleeding outside pregnancy.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Three questions, in order',
          body: [
            'Is the patient stable? Look for signs of shock: fast heart rate, pale clammy skin, confusion, fainting. Young healthy adults can keep a normal blood pressure until late, so a normal reading does not exclude major bleeding ([[cond.hemorrhagic-shock|hemorrhagic shock]]).',
            'Could the patient be pregnant? Do a pregnancy test ([[lab.hcg|hCG]]). Bleeding in pregnancy follows a different path ([[find.bleeding-in-pregnancy|vaginal bleeding in pregnancy]]).',
            'What is the cause? Only then work through the history, examination and tests.',
          ],
        },
        {
          title: 'Acute pelvic pain: think wide',
          body: [
            'Reproductive causes of [[find.pelvic-pain|acute pelvic pain]] include [[cond.ectopic-pregnancy|ectopic pregnancy]], [[cond.ovarian-torsion|ovarian torsion]], a ruptured or bleeding [[cond.ovarian-cysts|ovarian cyst]] and [[cond.pelvic-inflammatory-disease|pelvic inflammatory disease]].',
            'Other systems cause the same pain: [[cond.appendicitis|appendicitis]], [[cond.kidney-stones|kidney stones]] and [[cond.urinary-tract-infection|bladder infection]].',
            'Sudden severe one-sided pain with nausea suggests torsion; fever and discharge suggest infection; pain with fainting and a positive pregnancy test suggests ectopic pregnancy until proven otherwise.',
          ],
        },
        {
          title: 'Abnormal bleeding outside pregnancy',
          body: [
            'Describe [[find.abnormal-vaginal-bleeding|abnormal bleeding]] by frequency, regularity, duration and volume. Flooding, clots and changing protection every hour or two suggest heavy bleeding; check for symptoms of [[find.anemia|anemia]].',
            'The FIGO PALM-COEIN system sorts causes into structural (polyp, adenomyosis, leiomyoma — [[cond.uterine-fibroids|fibroids]] — and malignancy or hyperplasia) and non-structural (coagulopathy, ovulatory dysfunction, endometrial, iatrogenic, not yet classified).',
            'Useful first tests often include a full blood count ([[panel.cbc|CBC]]), and, depending on the history, thyroid tests, clotting studies and [[proc.pelvic-ultrasound|pelvic ultrasound]].',
          ],
        },
        {
          title: 'Escalate when',
          body: [
            'Signs of shock, a positive pregnancy test with pain or bleeding, soaking pads rapidly, sudden severe pain, or fever with pelvic pain need urgent senior or emergency care.',
            'Misconception: "heavy bleeding is just a heavy period." Repeated heavy bleeding can cause significant iron deficiency and may have a treatable structural cause.',
          ],
        },
      ],
      checks: [
        check(A4, 1, 'Bleeding and pain', 'decision', 2,
          'A 22-year-old has sudden lower abdominal pain and fainted at home. Her pulse is 124/min and blood pressure 108/70 mmHg. What comes first?',
          [
            'A detailed menstrual history before anything else',
            'Reassurance, because her blood pressure is normal',
            'Booking a routine outpatient ultrasound',
            'Treating her as possibly shocked, calling for help, gaining intravenous access and testing for pregnancy',
          ],
          3,
          'Fainting and a fast heart rate in a young adult can mean major internal bleeding even with a normal blood pressure; ruptured ectopic pregnancy must be considered. Stability and pregnancy status come before the detailed cause.',
          ['cond.hemorrhagic-shock', 'cond.ectopic-pregnancy', 'lab.hcg', 'find.pelvic-pain'], [ECTOPIC]),
        check(A4, 2, 'Bleeding and pain', 'recall', 1,
          'In the PALM-COEIN framework for abnormal uterine bleeding, what does the "L" stand for?',
          ['Leiomyoma (fibroid)', 'Luteal phase', 'Lymphoma', 'Low iron'],
          0,
          'PALM are the structural causes: polyp, adenomyosis, leiomyoma and malignancy or hyperplasia. Fibroids are leiomyomas.',
          ['find.abnormal-vaginal-bleeding', 'cond.uterine-fibroids'], [AUB]),
        check(A4, 3, 'Bleeding and pain', 'interpretation', 2,
          'A 30-year-old has right lower abdominal pain, fever and a negative pregnancy test. Which statement is most accurate?',
          [
            'Pelvic pain with a negative pregnancy test is always gynecological',
            'Ectopic pregnancy remains the most likely cause',
            'Appendicitis, pelvic inflammatory disease and other causes remain possible, so assessment continues',
            'A negative pregnancy test means imaging is not needed',
          ],
          2,
          'A negative test makes ectopic pregnancy very unlikely, but pelvic pain has causes in several systems, including appendicitis, infection, kidney stones and ovarian problems.',
          ['find.pelvic-pain', 'cond.appendicitis', 'cond.pelvic-inflammatory-disease'], [OPENSTAX]),
      ],
      summary: [
        'Stability first, then pregnancy status, then cause.',
        'Pelvic pain can come from reproductive, bowel and urinary organs; think wide.',
        'PALM-COEIN organizes abnormal bleeding outside pregnancy; check for anemia.',
      ],
    },

    // 5 ─ the pregnant patient
    {
      id: A5,
      title: 'Assessing the pregnant patient',
      objectives: [
        'Interpret vital signs in pregnancy, knowing how normal physiology changes them.',
        'Explain why lying flat in late pregnancy can lower blood pressure and what to do about it.',
        'List the key questions and warning signs in any pregnant patient, including after birth.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Two patients, one assessment',
          body: [
            'The fetus depends on the mother’s circulation and oxygen. Treating the mother well is the best treatment for the fetus.',
            'Start with the usual airway, breathing and circulation, then ask the gestation (weeks), the number of babies, and any problems in this or earlier pregnancies ([[proc.antenatal-assessment|antenatal assessment]]).',
          ],
        },
        {
          title: 'What normal looks like now',
          body: [
            'Blood volume and cardiac output rise substantially, the resting heart rate rises a little, and blood pressure usually dips in the second trimester ([[phys.maternal-adaptations-to-pregnancy|physiological changes of pregnancy]]).',
            'Because of the extra blood volume, a pregnant patient can lose a large amount of blood before the pulse and blood pressure change; the fetus may show distress first.',
            'Hemoglobin falls a little by dilution, breathing becomes deeper so carbon dioxide levels are lower, and the blood clots more readily, which raises the risk of [[cond.deep-vein-thrombosis|deep vein thrombosis]].',
            'From about 20 weeks, lying flat lets the uterus press on the inferior vena cava, reducing blood return to the heart and lowering blood pressure. Tilt the patient or displace the uterus to the left ([[proc.positioning-in-late-pregnancy|left uterine displacement]]).',
          ],
        },
        {
          title: 'Questions and warning signs',
          body: [
            'Ask about [[find.bleeding-in-pregnancy|vaginal bleeding]], fluid leaking, abdominal pain or [[find.signs-of-labor|contractions]], and, later in pregnancy, [[find.reduced-fetal-movements|fetal movements]].',
            'Headache, visual disturbance, upper abdominal pain or swelling of the face with a blood pressure of 140/90 mmHg or more after 20 weeks suggests [[cond.pre-eclampsia|pre-eclampsia]], which can also first appear after birth.',
            'A seizure in pregnancy or soon after birth is [[cond.eclampsia|eclampsia]] until proven otherwise.',
            'Fetal well-being is checked by listening to the heart or with [[proc.fetal-heart-monitoring|fetal heart rate monitoring]] by trained staff.',
          ],
        },
        {
          title: 'Common pitfalls',
          body: [
            'Misconception: "a heart rate of 110/min is just pregnancy." The rise in resting rate is modest; a fast heart rate needs an explanation such as bleeding, sepsis or [[pulmonary-embolism|pulmonary embolism]].',
            'Do not forget pregnancy and the weeks after birth when assessing breathlessness, chest pain or collapse.',
          ],
        },
      ],
      activity: {
        id: 'tool.pregnancy-timeline',
        prompt:
          'Move the pregnancy timeline from 8 to 36 weeks. Watch blood volume, cardiac output, heart rate and blood pressure, then tap the blood pressure trend to see why lying flat late in pregnancy can lower it.',
      },
      checks: [
        check(A5, 1, 'Pregnancy assessment', 'decision', 1,
          'A patient at 34 weeks of pregnancy becomes dizzy and pale while lying flat on a stretcher. What is the first simple action?',
          [
            'Raise her legs while she stays flat',
            'Tilt her to the left or manually displace the uterus to the left',
            'Sit her fully upright and keep her there',
            'Give a large fluid bolus before changing position',
          ],
          1,
          'Lying flat late in pregnancy lets the uterus compress the inferior vena cava, so less blood returns to the heart. Left lateral tilt or manual left uterine displacement relieves it at once.',
          ['proc.positioning-in-late-pregnancy', 'phys.maternal-adaptations-to-pregnancy'], [WILLIAMS]),
        check(A5, 2, 'Pregnancy assessment', 'interpretation', 2,
          'Why can a pregnant patient lose a lot of blood before her vital signs change?',
          [
            'Pregnancy stops bleeding by making the blood unable to flow',
            'The fetus returns blood to the mother when she bleeds',
            'Her expanded blood volume lets her compensate, so pulse and blood pressure change late',
            'Pregnancy lowers the heart rate so tachycardia cannot develop',
          ],
          2,
          'The large rise in blood volume during pregnancy delays the usual signs of blood loss, so normal vital signs do not exclude major bleeding and fetal distress may appear first.',
          ['phys.maternal-adaptations-to-pregnancy', 'cond.hemorrhagic-shock'], [WILLIAMS]),
        check(A5, 3, 'Pregnancy assessment', 'safety', 2,
          'At 36 weeks, a patient has a severe headache and her blood pressure is 162/108 mmHg. What should you suspect?',
          [
            'Pre-eclampsia with severe features, needing urgent obstetric assessment',
            'A tension headache that needs only rest',
            'Normal pregnancy blood pressure',
            'Migraine, so no further checks are needed',
          ],
          0,
          'New high blood pressure after 20 weeks with headache suggests pre-eclampsia; a reading this high with symptoms is a severe feature and needs urgent obstetric care.',
          ['cond.pre-eclampsia', 'cond.eclampsia'], [PE]),
      ],
      summary: [
        'Treat the mother to treat the fetus; ask gestation, number of babies and problems.',
        'Expanded blood volume hides blood loss; after about 20 weeks, displace the uterus to the left.',
        'High blood pressure with headache, visual change or upper abdominal pain suggests pre-eclampsia, including after birth.',
      ],
    },

    // 6 ─ screening
    {
      id: A6,
      title: 'Screening: cervix, breast and infection',
      objectives: [
        'Distinguish screening of well people from testing people who have symptoms.',
        'Outline current US approaches to cervical, breast and sexually transmitted infection screening, and where they differ.',
        'Explain the benefits and harms of screening, including false positives and overdiagnosis.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'What screening is for',
          body: [
            'Screening looks for disease or its precursors in people without symptoms. Someone with symptoms, such as a lump, bleeding after sex or discharge, needs a diagnostic test now, not their next screening appointment.',
            'No screening test is perfect: false positives cause anxiety and further tests, and some cancers found would never have caused harm (overdiagnosis). Understanding [[phys.sensitivity-and-specificity|sensitivity, specificity and predictive value]] helps explain results.',
          ],
        },
        {
          title: 'Cervix and breast',
          body: [
            '[[proc.cervical-screening|Cervical screening]] looks for high-risk human papillomavirus (HPV) and abnormal cells. The 2018 US Preventive Services Task Force statement starts screening at 21 with cytology every 3 years; from 30 to 65 the options are cytology every 3 years, HPV testing every 5 years, or both every 5 years. Recommendations are updated over time.',
            'HPV vaccination prevents most [[cond.cervical-cancer|cervical cancers]] but does not replace screening ([[proc.vaccination|vaccination]]).',
            '[[proc.breast-imaging|Mammography]] screening: the 2024 Task Force statement recommends a mammogram every 2 years from 40 to 74 for women at average risk. Other organizations differ; people at higher risk follow separate plans.',
          ],
        },
        {
          title: 'Infection and prostate',
          body: [
            'US guidance advises yearly [[cond.chlamydia-and-gonorrhea|chlamydia and gonorrhea]] screening for sexually active women under 25 and for older women at increased risk, testing for [[cond.syphilis|syphilis]] and HIV in pregnancy, and [[proc.hiv-testing|HIV testing]] at least once for adolescents and adults ([[proc.sti-testing|testing for sexually transmitted infections]]).',
            'Screening for [[cond.prostate-cancer|prostate cancer]] with the prostate-specific antigen (PSA) blood test is a shared decision: it finds some cancers early but also finds slow cancers that would never cause harm. Guidelines differ on ages and approach.',
          ],
        },
        {
          title: 'Talking about results',
          body: [
            'An abnormal screening result is not a diagnosis. Explain what the next step is and when, and make sure follow-up is arranged.',
            'Misconception: "a normal smear last year means bleeding after sex is nothing." Symptoms always need assessment, whatever the last screening result.',
          ],
        },
      ],
      checks: [
        check(A6, 1, 'Screening', 'decision', 1,
          'A 34-year-old had normal cervical screening a year ago and now has bleeding after sex. What is the right approach?',
          [
            'Wait until her next routine screening',
            'Reassure her, because her last result was normal',
            'Repeat the same screening test only',
            'Assess her now, because symptoms need diagnostic evaluation rather than screening',
          ],
          3,
          'Screening is for people without symptoms. Bleeding after sex needs examination and diagnostic tests, whatever the last screening result showed.',
          ['proc.cervical-screening', 'find.abnormal-vaginal-bleeding', 'cond.cervical-cancer'], [CERVIX]),
        check(A6, 2, 'Screening', 'recall', 1,
          'Which statement about HPV vaccination and cervical screening is correct?',
          [
            'Vaccinated people still need cervical screening',
            'Vaccinated people never need screening',
            'Vaccination treats existing cervical cancer',
            'Screening is only for people who were vaccinated',
          ],
          0,
          'Vaccination prevents infection with the HPV types it covers, but not every cancer-causing type, so screening continues.',
          ['proc.cervical-screening', 'proc.vaccination', 'cond.cervical-cancer'], [CERVIX]),
        check(A6, 3, 'Screening', 'interpretation', 2,
          'Why is screening for prostate cancer with PSA presented as a shared decision?',
          [
            'Because PSA is never raised in prostate cancer',
            'Because it can find cancers early but also finds slow cancers that may never cause harm, leading to treatment side effects',
            'Because PSA testing is illegal in some countries',
            'Because it only works in men under 30',
          ],
          1,
          'PSA screening has both benefits and harms, including false positives, biopsies and overdiagnosis, so the decision depends on the person’s values and risk.',
          ['cond.prostate-cancer', 'phys.sensitivity-and-specificity'], [OPENSTAX]),
      ],
      summary: [
        'Screening is for people without symptoms; symptoms need diagnostic testing now.',
        'Cervical: HPV and cytology at set intervals; breast: mammography every 2 years from 40 to 74 in the 2024 US statement; STI screening by age and risk.',
        'Every screening test has false positives and some overdiagnosis; explain results and secure follow-up.',
      ],
    },
  ],
};

// ─── Course 3: Common conditions ─────────────────────────────────────────────
const C1 = `${COMMON}.periods-fibroids-endometriosis`;
const C2 = `${COMMON}.pcos-and-infertility`;
const C3 = `${COMMON}.sti-and-pid`;
const C4 = `${COMMON}.prostate`;
const C5 = `${COMMON}.breast`;
const C6 = `${COMMON}.contraception-and-menopause`;

const COMMON_CONDITIONS: ModuleCourse = {
  id: COMMON,
  system: 'reproductive',
  title: 'Common reproductive conditions',
  summary:
    'The everyday conditions behind most reproductive health visits: painful and heavy periods, fibroids, endometriosis, polycystic ovary syndrome, infertility, sexually transmitted infections, prostate enlargement and cancer, breast lumps, contraception and menopause care. Each lesson covers how the condition arises, how it presents and the approach to care.',
  audience:
    'Nursing and medical students and clinicians in primary, urgent and emergency care. Assumes the foundations course; the assessment course is recommended. Treatment is described as approach and reasoning, not as prescribing instructions.',
  level: 'core',
  prerequisites: [FOUND, ASSESS],
  sources: [OPENSTAX, AUB, ENDO, PCOS, STI, BPH, BREAST, MEC, MHT],
  review: 'draft',
  lessons: [
    // 1 ─ periods, fibroids, endometriosis
    {
      id: C1,
      title: 'Painful and heavy periods, fibroids and endometriosis',
      objectives: [
        'Distinguish primary dysmenorrhea from period pain caused by an underlying condition.',
        'Describe fibroids and endometriosis: what they are, how they present and the main treatment approaches.',
        'Recognize when heavy bleeding has caused anemia or needs urgent care.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Period pain',
          body: [
            'Primary [[find.dysmenorrhea|dysmenorrhea]] is cramping pain with periods in the absence of pelvic disease. As the lining sheds it releases prostaglandins, which make the uterine muscle contract strongly and reduce its blood flow.',
            'It usually starts within a few years of the first period. Anti-inflammatory painkillers (which block prostaglandin production) and hormonal contraception are common first approaches.',
            'Secondary dysmenorrhea comes from a condition such as endometriosis, adenomyosis or fibroids. Clues are pain that starts later in life, worsens over time, or comes with pain during sex, heavy bleeding or difficulty conceiving.',
          ],
        },
        {
          title: 'Fibroids',
          body: [
            '[[cond.uterine-fibroids|Uterine fibroids]] (leiomyomas) are benign growths of uterine smooth muscle. They are very common, often cause no symptoms, grow under the influence of estrogen and progesterone and usually shrink after menopause.',
            'Depending on size and position they cause [[find.abnormal-vaginal-bleeding|heavy menstrual bleeding]], pressure on the bladder or bowel, a swollen abdomen and sometimes fertility problems.',
            'Diagnosis is usually by [[proc.pelvic-ultrasound|pelvic ultrasound]]. Options range from watching and symptom relief to hormonal treatment, procedures that block their blood supply, removal of the fibroids or hysterectomy, chosen around symptoms and wishes about future pregnancy.',
          ],
        },
        {
          title: 'Endometriosis',
          body: [
            'In [[cond.endometriosis|endometriosis]], tissue similar to the uterine lining grows outside the uterus, commonly on the ovaries and pelvic lining. It responds to the hormones of the cycle and causes inflammation and scarring.',
            'Typical features are severe period pain, pain during sex, pelvic pain between periods, painful bowel movements or urination around periods, and [[cond.infertility|infertility]]. The diagnosis is often delayed for years.',
            'Recent European guidance accepts diagnosis from symptoms and imaging, without always needing surgery to confirm it. Treatment includes pain relief, hormonal therapy to suppress the cycle, and surgery for selected patients.',
          ],
        },
        {
          title: 'When heavy bleeding becomes dangerous',
          body: [
            'Repeated heavy bleeding commonly leads to [[cond.iron-deficiency-anemia|iron deficiency anemia]]: tiredness, breathlessness on exertion, pallor. A full blood count and iron studies help ([[panel.iron-studies|iron studies]]).',
            'Acute heavy bleeding with dizziness, fainting or a fast pulse needs emergency assessment. Always test for pregnancy first.',
            'Misconception: "severe period pain is normal and must be put up with." Pain that stops school, work or daily life deserves assessment.',
          ],
        },
      ],
      checks: [
        check(C1, 1, 'Periods and pelvic pain', 'recall', 1,
          'What causes the cramps of primary dysmenorrhea?',
          [
            'Infection of the uterine lining',
            'Prostaglandins released as the lining sheds, which make the uterine muscle contract strongly',
            'Twisting of the ovary each month',
            'Low estrogen at ovulation',
          ],
          1,
          'Prostaglandins from the shedding endometrium cause strong contractions and reduced blood flow in the uterine muscle, which is why anti-inflammatory painkillers help.',
          ['find.dysmenorrhea', 'phys.menstrual-cycle'], [OPENSTAX]),
        check(C1, 2, 'Fibroids and endometriosis', 'interpretation', 2,
          'A 32-year-old has worsening period pain over several years, pain during sex and has not conceived after a year of trying. Which condition best fits?',
          ['Primary dysmenorrhea', 'Polycystic ovary syndrome', 'Endometriosis', 'Testicular torsion in her partner'],
          2,
          'Progressive period pain with pain during sex and difficulty conceiving is the classic picture of endometriosis. Primary dysmenorrhea starts soon after the first periods and is not linked to infertility.',
          ['cond.endometriosis', 'cond.infertility', 'find.dysmenorrhea'], [ENDO]),
        check(C1, 3, 'Fibroids and endometriosis', 'recall', 1,
          'Which statement about uterine fibroids is correct?',
          [
            'They are benign smooth-muscle growths that often cause no symptoms and usually shrink after menopause',
            'They are a form of cancer that spreads to the lungs',
            'They are caused by infection with HPV',
            'They only occur in people who have had children',
          ],
          0,
          'Fibroids (leiomyomas) are benign, hormone-sensitive tumors of the uterine muscle; many are found incidentally, and they tend to shrink when estrogen falls after menopause.',
          ['cond.uterine-fibroids', 'find.abnormal-vaginal-bleeding'], [AUB]),
      ],
      summary: [
        'Primary dysmenorrhea is prostaglandin-driven; progressive pain or pain during sex suggests a secondary cause.',
        'Fibroids are benign, hormone-sensitive and often silent; they cause heavy bleeding and pressure.',
        'Endometriosis causes pain and infertility and is often diagnosed late; heavy bleeding can cause iron deficiency anemia.',
      ],
    },

    // 2 ─ PCOS and infertility
    {
      id: C2,
      title: 'Polycystic ovary syndrome and infertility',
      objectives: [
        'Describe how polycystic ovary syndrome is diagnosed and why it affects metabolism as well as the cycle.',
        'Define infertility and list its main causes in both partners.',
        'Outline the first assessment of a couple who have not conceived.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Polycystic ovary syndrome',
          body: [
            '[[cond.polycystic-ovary-syndrome|Polycystic ovary syndrome]] (PCOS) is a common hormonal condition. In adults it is diagnosed when two of three features are present: irregular or absent ovulation, high androgen levels or their signs (such as [[find.hirsutism|hirsutism]] or acne), and polycystic-appearing ovaries on ultrasound or a raised anti-Müllerian hormone level.',
            'Other causes of the same picture, such as thyroid disease and high prolactin, are excluded first. In adolescents, ultrasound is not used for diagnosis because many-follicled ovaries are normal in the years after the first period.',
            'The name is misleading: the "cysts" are arrested follicles, not true cysts, and they are not needed for the diagnosis.',
          ],
        },
        {
          title: 'More than the ovaries',
          body: [
            'Insulin resistance is common in PCOS and drives the ovary to make more androgen. It raises the risk of [[cond.type-2-diabetes|type 2 diabetes]], [[cond.gestational-diabetes|gestational diabetes]] and [[cond.metabolic-syndrome|metabolic syndrome]].',
            'Without ovulation there is no progesterone to balance estrogen, so the uterine lining can thicken over time; long gaps between periods may need treatment to protect it.',
            'Management is tailored to the person’s goals: lifestyle support, hormonal contraception for cycle control and androgen symptoms, metformin for metabolic features in some, and ovulation induction for those wanting pregnancy. Emotional wellbeing is part of care.',
          ],
        },
        {
          title: 'Infertility',
          body: [
            '[[cond.infertility|Infertility]] is commonly defined as no pregnancy after 12 months of regular unprotected sex, with assessment earlier (often after 6 months) when the person who would carry the pregnancy is 35 or older or has a known cause.',
            'Causes include ovulation problems (PCOS, thyroid disease, low body weight), blocked or damaged tubes (often after [[cond.pelvic-inflammatory-disease|pelvic inflammatory disease]] or [[cond.endometriosis|endometriosis]]), uterine problems, and sperm problems, which contribute in a substantial share of couples. Sometimes no cause is found.',
          ],
        },
        {
          title: 'The first assessment',
          body: [
            'Assess both partners together: history of cycles, previous infections, surgery, medicines, smoking and alcohol, and frequency of sex.',
            'Typical first tests include confirming ovulation, checking tubal patency and a semen analysis ([[phys.spermatogenesis|spermatogenesis]] explains why a repeat sample is taken months apart).',
            'Misconception: "infertility is a female problem." Male factors are common, and anabolic steroid or testosterone use can suppress sperm production.',
          ],
        },
      ],
      activity: {
        id: 'tool.menstrual-cycle-lab',
        prompt:
          'In the menstrual cycle lab, compare a typical cycle with the "no ovulation" scenario. Note what is missing in the luteal phase and explain why the lining is affected in PCOS.',
      },
      checks: [
        check(C2, 1, 'PCOS', 'recall', 2,
          'In an adult, which combination is enough for a diagnosis of polycystic ovary syndrome once other causes are excluded?',
          [
            'Polycystic-appearing ovaries alone',
            'Weight gain and acne',
            'Painful periods and heavy bleeding',
            'Irregular ovulation and clinical or biochemical signs of high androgens',
          ],
          3,
          'Two of three features (ovulatory dysfunction, hyperandrogenism, polycystic ovarian morphology or raised anti-Müllerian hormone) are needed after excluding other causes. Ovarian appearance alone is not enough.',
          ['cond.polycystic-ovary-syndrome', 'find.hirsutism'], [PCOS]),
        check(C2, 2, 'PCOS', 'interpretation', 2,
          'Why does polycystic ovary syndrome raise the risk of type 2 diabetes?',
          [
            'Insulin resistance is common in the condition',
            'The ovarian cysts destroy the pancreas',
            'High progesterone blocks insulin release',
            'It does not affect diabetes risk',
          ],
          0,
          'Insulin resistance is a core feature in many people with PCOS; it increases androgen production and the risk of type 2 and gestational diabetes.',
          ['cond.polycystic-ovary-syndrome', 'cond.type-2-diabetes', 'phys.insulin-action'], [PCOS]),
        check(C2, 3, 'Infertility', 'decision', 1,
          'A couple has not conceived after a year of trying. Who should be assessed?',
          [
            'Only the person who would carry the pregnancy',
            'Neither, until another year has passed',
            'Both partners, including a semen analysis',
            'Only the partner who produces sperm',
          ],
          2,
          'Causes of infertility can lie with either partner or both, so both are assessed from the start; semen analysis is a simple early test.',
          ['cond.infertility', 'phys.spermatogenesis'], [OPENSTAX]),
      ],
      summary: [
        'PCOS: two of irregular ovulation, high androgens and polycystic ovarian morphology, after excluding other causes.',
        'Insulin resistance links PCOS to diabetes; lack of progesterone affects the uterine lining.',
        'Infertility is usually defined at 12 months (earlier at 35 or older); assess both partners.',
      ],
    },

    // 3 ─ STIs and PID
    {
      id: C3,
      title: 'Sexually transmitted infections and pelvic inflammatory disease',
      objectives: [
        'Explain why chlamydia and gonorrhea are often silent and how they are tested.',
        'Describe pelvic inflammatory disease, its clinical diagnosis and its long-term consequences.',
        'Outline the stages of syphilis and why testing in pregnancy matters.',
      ],
      minutes: 13,
      sections: [
        {
          title: 'Chlamydia and gonorrhea',
          body: [
            '[[cond.chlamydia-and-gonorrhea|Chlamydia and gonorrhea]] infect the cervix, urethra, rectum and throat. Many infections, especially chlamydia, cause no symptoms, which is why screening exists.',
            'When there are symptoms they include [[find.vaginal-discharge|vaginal discharge]], [[find.urethral-discharge|urethral discharge]], burning on urination and bleeding after sex.',
            'Testing uses nucleic acid amplification tests on a urine sample or swabs from the sites exposed ([[proc.sti-testing|STI testing]]). Treatment follows current national guidance ([[drug.antibiotics-sexually-transmitted-infections|antibiotics for sexually transmitted infections]]).',
          ],
        },
        {
          title: 'Pelvic inflammatory disease',
          body: [
            'Infection can climb from the cervix to the uterus, tubes and pelvis: [[cond.pelvic-inflammatory-disease|pelvic inflammatory disease]] (PID). Chlamydia and gonorrhea are important causes, but other organisms are often involved.',
            'Diagnosis is clinical: lower abdominal pain with cervical motion, uterine or adnexal tenderness on examination. US guidance advises a low threshold to treat sexually active people with this picture, because delay increases damage.',
            'Scarred tubes lead to long-term consequences: [[cond.infertility|infertility]], [[cond.ectopic-pregnancy|ectopic pregnancy]] and chronic pelvic pain.',
            'Always test for pregnancy; severe illness, an abscess, pregnancy or failure to improve needs hospital care.',
          ],
        },
        {
          title: 'Syphilis and genital ulcers',
          body: [
            '[[cond.syphilis|Syphilis]] passes through stages. Primary: a usually painless ulcer (chancre) at the site of contact. Secondary: a rash that can include the palms and soles, with fever and swollen glands. Then a latent stage without symptoms, and in some untreated people, late disease of the heart, brain and other organs.',
            'Syphilis in pregnancy can infect the fetus (congenital syphilis), which is why testing in pregnancy is routine.',
            'Painful [[find.genital-ulcers|genital ulcers]] are more often genital herpes. Any genital ulcer is a reason to test for syphilis and HIV ([[proc.hiv-testing|HIV testing]]).',
          ],
        },
        {
          title: 'Partners and prevention',
          body: [
            'Recent partners need testing and treatment, otherwise reinfection is likely. Some areas allow expedited partner therapy, where the patient takes treatment to their partner.',
            'Retesting a few months after treatment is advised for some infections because reinfection is common. Condoms, vaccination against HPV and hepatitis B, and HIV pre-exposure prophylaxis reduce risk.',
            'Misconception: "no symptoms means no infection." Most chlamydia is silent and can still damage the tubes.',
          ],
        },
      ],
      checks: [
        check(C3, 1, 'STIs', 'interpretation', 1,
          'Why is screening for chlamydia offered to young sexually active people without symptoms?',
          [
            'Chlamydia always causes severe pain, so screening is a formality',
            'Screening is the only way to treat it',
            'Chlamydia only infects people over 50',
            'Most chlamydia infections are silent but can still damage the uterine tubes',
          ],
          3,
          'Chlamydia is often asymptomatic yet can ascend to cause pelvic inflammatory disease and tubal damage; screening finds and treats it before harm.',
          ['cond.chlamydia-and-gonorrhea', 'cond.pelvic-inflammatory-disease', 'proc.sti-testing'], [STI]),
        check(C3, 2, 'PID', 'decision', 2,
          'A 20-year-old has lower abdominal pain and cervical motion tenderness. Her pregnancy test is negative and no other cause is found. What is the usual approach?',
          [
            'Wait for swab results before deciding on any treatment',
            'Start treatment for pelvic inflammatory disease now, test for infections, and arrange partner treatment',
            'Reassure her that this is normal period pain',
            'Treat only her partner',
          ],
          1,
          'PID is diagnosed clinically and treatment is started without waiting for results, because delay increases the risk of tubal damage. Swabs, partner treatment and follow-up are part of the plan.',
          ['cond.pelvic-inflammatory-disease', 'drug.antibiotics-sexually-transmitted-infections'], [STI]),
        check(C3, 3, 'Syphilis', 'recall', 2,
          'Which feature is typical of primary syphilis?',
          [
            'A usually painless ulcer at the site of contact',
            'A rash on the palms and soles',
            'Multiple painful blisters that burst into shallow ulcers',
            'Heart valve disease',
          ],
          0,
          'Primary syphilis classically causes a painless chancre. A palm and sole rash is secondary syphilis; painful blisters suggest herpes; heart disease is a late feature.',
          ['cond.syphilis', 'find.genital-ulcers'], [STI]),
      ],
      summary: [
        'Chlamydia and gonorrhea are often silent; test the exposed sites with nucleic acid tests.',
        'PID is a clinical diagnosis treated promptly to protect fertility; always check for pregnancy.',
        'Syphilis passes through stages and is tested for in every pregnancy; treat partners to prevent reinfection.',
      ],
    },

    // 4 ─ prostate
    {
      id: C4,
      title: 'Benign prostate enlargement and prostate cancer',
      objectives: [
        'Explain how benign prostatic hyperplasia causes urinary symptoms and how it is assessed.',
        'Compare how alpha-blockers and 5-alpha-reductase inhibitors work and what to watch for.',
        'Describe how prostate cancer usually presents and the red flags of advanced disease.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Benign prostatic hyperplasia',
          body: [
            '[[cond.benign-prostatic-hyperplasia|Benign prostatic hyperplasia]] (BPH) is non-cancerous growth of the [[anat.prostate|prostate]], common with increasing age and driven by dihydrotestosterone, a potent form of testosterone.',
            'The enlarged gland narrows the urethra and the bladder works harder ([[phys.micturition|micturition]]). Symptoms are hesitancy, a weak or interrupted stream, dribbling, incomplete emptying, and storage symptoms such as [[find.urinary-frequency-and-urgency|frequency, urgency]] and waking at night to urinate.',
            'Assessment includes a symptom questionnaire, urine testing ([[lab.urinalysis|urinalysis]]), a digital rectal examination, sometimes a [[proc.bladder-scan|bladder scan]] after voiding, and a discussion about PSA testing.',
          ],
        },
        {
          title: 'Treatment approaches',
          body: [
            '[[drug.alpha-blockers|Alpha-blockers]] relax smooth muscle in the prostate and bladder neck and can ease symptoms within days to weeks. They can cause dizziness on standing, and can complicate cataract surgery (floppy iris), so eye surgeons should be told.',
            '[[drug.five-alpha-reductase-inhibitors|5-alpha-reductase inhibitors]] block the conversion of testosterone to dihydrotestosterone and slowly shrink the gland over months. They lower PSA, roughly by half, which must be allowed for when PSA is interpreted.',
            'Procedures and surgery are options when medicines are not enough or complications occur; the choice is shared with the patient, as US guidance emphasizes.',
          ],
        },
        {
          title: 'Acute urinary retention',
          body: [
            'Sudden inability to pass urine with a painful, swollen bladder is [[cond.urinary-retention|acute urinary retention]]. Triggers include constipation, infection and medicines with anticholinergic effects or decongestants.',
            'It is relieved by [[proc.urinary-catheterization|urinary catheterization]]. Long-standing obstruction can damage the kidneys ([[cond.obstructive-uropathy|obstructive uropathy]]).',
          ],
        },
        {
          title: 'Prostate cancer',
          body: [
            'Early [[cond.prostate-cancer|prostate cancer]] usually causes no symptoms; urinary symptoms are more often due to BPH. It is found through a raised PSA, an abnormal rectal examination, MRI and biopsy.',
            'Many prostate cancers grow slowly; options range from active surveillance to surgery, radiotherapy and hormone therapy that lowers testosterone.',
            'Advanced disease often spreads to bone. New back pain with leg weakness, numbness or bladder or bowel change in someone with prostate cancer suggests metastatic spinal cord compression: an emergency ([[cond.spinal-cord-injury|spinal cord injury]] explains why speed matters).',
            'Misconception: "urinary symptoms mean cancer." Most are due to BPH, but symptoms are still assessed.',
          ],
        },
      ],
      checks: [
        check(C4, 1, 'Prostate', 'recall', 2,
          'How do 5-alpha-reductase inhibitors relieve symptoms of benign prostatic hyperplasia?',
          [
            'They relax prostate smooth muscle within hours',
            'They kill prostate cancer cells',
            'They block conversion of testosterone to dihydrotestosterone, shrinking the gland over months',
            'They increase bladder muscle strength',
          ],
          2,
          'Blocking dihydrotestosterone production slowly shrinks the prostate; relief takes months. Fast relief through smooth-muscle relaxation is how alpha-blockers work.',
          ['drug.five-alpha-reductase-inhibitors', 'drug.alpha-blockers', 'cond.benign-prostatic-hyperplasia'], [BPH]),
        check(C4, 2, 'Prostate', 'safety', 2,
          'A man on a 5-alpha-reductase inhibitor for a year has a PSA result in the "normal" range. What should the clinician remember?',
          [
            'These drugs raise PSA, so the true value is lower',
            'These drugs lower PSA, roughly by half, so the result must be interpreted with that in mind',
            'PSA cannot be measured while on these drugs',
            'A normal PSA rules out prostate cancer',
          ],
          1,
          '5-alpha-reductase inhibitors lower PSA, so an unadjusted "normal" value can hide a rise. No PSA value rules out prostate cancer.',
          ['drug.five-alpha-reductase-inhibitors', 'cond.prostate-cancer'], [BPH]),
        check(C4, 3, 'Prostate', 'safety', 3,
          'A man with known prostate cancer develops new back pain and weakness in both legs. What is the concern?',
          [
            'Metastatic spinal cord compression, needing emergency assessment',
            'Side effects of alpha-blockers, needing a dose change at the next visit',
            'Benign prostatic hyperplasia getting worse',
            'A urinary tract infection',
          ],
          0,
          'Prostate cancer commonly spreads to the spine; new back pain with neurological symptoms suggests cord compression, where delay risks permanent loss of function.',
          ['cond.prostate-cancer', 'cond.spinal-cord-injury'], [OPENSTAX]),
      ],
      summary: [
        'BPH narrows the urethra; assess with symptoms, urine test, rectal examination and a PSA discussion.',
        'Alpha-blockers act fast on smooth muscle; 5-alpha-reductase inhibitors shrink the gland slowly and lower PSA.',
        'Early prostate cancer is often silent; back pain with neurological signs in known cancer is an emergency.',
      ],
    },

    // 5 ─ breast
    {
      id: C5,
      title: 'Breast lumps and breast cancer',
      objectives: [
        'List the common causes of a breast lump and the features that raise concern.',
        'Describe triple assessment and why all three parts are needed.',
        'Outline how breast cancer is classified and treated, and how to communicate while results are awaited.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Most lumps are not cancer',
          body: [
            'Common causes of a [[find.breast-lump|breast lump]] include fibroadenomas (smooth, mobile, often in younger people), cysts, and lumpy cyclical change. During breastfeeding, a painful red area may be [[cond.mastitis|mastitis]] or an abscess.',
            'But every new lump is assessed, because [[cond.breast-cancer|breast cancer]] cannot be excluded by touch alone.',
            'Features that raise concern: a hard, irregular or fixed lump; skin dimpling or an orange-peel look; a newly pulled-in nipple; bloody nipple discharge from one duct; or a lump in the armpit.',
          ],
        },
        {
          title: 'Triple assessment',
          body: [
            'A lump is assessed by three methods together: [[proc.breast-examination|clinical examination]], [[proc.breast-imaging|imaging]] (ultrasound, mammography or both, depending on age) and a needle biopsy for tissue when imaging or examination is not clearly benign.',
            'The three parts must agree. If one is suspicious while the others look benign, the lump is investigated further rather than dismissed.',
          ],
        },
        {
          title: 'Breast cancer in outline',
          body: [
            'Risk rises with age and is higher with a strong family history or inherited gene changes, earlier exposure to chest radiation and some hormonal factors. Males can develop breast cancer.',
            'Cancers are classified by type, grade, stage and receptors: estrogen and progesterone receptors and HER2. These receptors predict which treatments will work, such as hormone-blocking or HER2-targeted drugs.',
            'Treatment usually combines surgery, radiotherapy and drug therapy, planned by a multidisciplinary team.',
            'Breast cancer can spread to bone, liver, lung and brain; it is also one cause of high blood [[lab.calcium|calcium]] in people with advanced cancer.',
          ],
        },
        {
          title: 'Communicating while waiting',
          body: [
            'The wait for results is often the hardest part. Say what the next test is, when results are expected and who will contact them, and give a way to ask questions.',
            'Avoid false reassurance ("I am sure it is nothing") and avoid speculation. Check understanding and offer support.',
            'Misconception: "a painful lump cannot be cancer." Pain makes cancer less likely but does not exclude it.',
          ],
        },
      ],
      checks: [
        check(C5, 1, 'Breast', 'recall', 1,
          'What are the three parts of triple assessment of a breast lump?',
          [
            'Blood tests, chest X-ray and CT',
            'Self-examination, mammography and a wait of three months',
            'History, temperature and tumor markers',
            'Clinical examination, imaging and needle biopsy',
          ],
          3,
          'Triple assessment combines clinical examination, imaging and tissue sampling; the three must agree before a lump is called benign.',
          ['find.breast-lump', 'proc.breast-examination', 'proc.breast-imaging'], [BREAST]),
        check(C5, 2, 'Breast', 'interpretation', 2,
          'Which feature of a breast lump most raises concern for cancer?',
          [
            'A hard, irregular lump fixed to the skin with dimpling',
            'A smooth, very mobile lump in a 20-year-old',
            'Lumpiness that varies with the menstrual cycle',
            'A tender red area in a breastfeeding person with fever',
          ],
          0,
          'Hardness, irregularity, fixation and skin dimpling are features of cancer. A mobile lump in a young person suggests fibroadenoma, cyclical lumpiness is usually benign change, and a red, tender area while breastfeeding suggests mastitis — though all are still assessed.',
          ['cond.breast-cancer', 'find.breast-lump', 'cond.mastitis'], [OPENSTAX]),
        check(C5, 3, 'Breast', 'interpretation', 3,
          'Why are breast cancers tested for estrogen, progesterone and HER2 receptors?',
          [
            'To decide whether the patient needs a mammogram',
            'To find out the patient’s age',
            'Because the receptors predict which drug treatments are likely to work',
            'Because receptor-positive cancers never spread',
          ],
          2,
          'Hormone-receptor-positive cancers can respond to hormone-blocking treatment, and HER2-positive cancers to HER2-targeted drugs, so receptor status shapes the treatment plan.',
          ['cond.breast-cancer'], [OPENSTAX]),
      ],
      summary: [
        'Most breast lumps are benign, but every new lump is assessed.',
        'Triple assessment: examination, imaging and biopsy, and all three must agree.',
        'Receptors (estrogen, progesterone, HER2) guide breast cancer treatment; communicate clearly while results are awaited.',
      ],
    },

    // 6 ─ contraception and menopause
    {
      id: C6,
      title: 'Contraception and menopause care',
      objectives: [
        'Compare contraceptive methods by how they work and how well they work in typical use.',
        'Use the idea of medical eligibility to recognize who should avoid estrogen-containing methods.',
        'Describe emergency contraception and the principles of menopausal hormone therapy.',
      ],
      minutes: 13,
      sections: [
        {
          title: 'Methods and how they work',
          body: [
            'Long-acting reversible contraception — intrauterine devices (copper or hormonal) and the implant — is the most effective in typical use, because it does not depend on remembering.',
            'Combined [[drug.hormonal-contraceptives|hormonal contraceptives]] (estrogen plus a progestin, as a pill, patch or ring) suppress FSH and LH so ovulation does not happen, and thicken cervical mucus. Progestin-only methods mainly thicken mucus and thin the lining, and some also stop ovulation.',
            'Condoms are the only method that also reduces sexually transmitted infections.',
          ],
        },
        {
          title: 'Who should avoid estrogen',
          body: [
            'Estrogen raises the tendency to clot. The US Medical Eligibility Criteria list situations where estrogen-containing methods carry unacceptable risk, for example: migraine with aura, a history of [[cond.deep-vein-thrombosis|venous thrombosis]], smoking at age 35 or older, the first weeks after birth, and some types of heart disease or high blood pressure.',
            'In those situations progestin-only or non-hormonal methods are usually suitable. The criteria are a tool for prescribers; the full tables cover many more conditions.',
          ],
        },
        {
          title: 'Emergency contraception',
          body: [
            '[[drug.emergency-contraception|Emergency contraception]] after unprotected sex works mainly by delaying ovulation (pills) or by preventing fertilization and implantation (copper intrauterine device, the most effective option).',
            'Each method has a time window over the following few days; the sooner, the better. It does not end an established pregnancy.',
            'A visit for emergency contraception is also a chance to offer testing for sexually transmitted infections and ongoing contraception, and to ask about consent and safety.',
          ],
        },
        {
          title: 'Menopause care',
          body: [
            '[[drug.menopausal-hormone-therapy|Menopausal hormone therapy]] is the most effective treatment for hot flushes and night sweats. A 2022 position statement concludes that for healthy people under 60 or within 10 years of menopause with bothersome symptoms, benefits usually outweigh risks.',
            'A person with a uterus who takes estrogen also needs a progestogen, because estrogen alone thickens the lining and raises the risk of endometrial cancer.',
            'Risks depend on age, type and route: they include clotting, stroke and, with some combined regimens, a small rise in breast cancer risk. Low-dose vaginal estrogen for genital symptoms acts mainly locally.',
            'Misconception: "hormone therapy is dangerous for everyone." The balance of benefit and risk depends on the person, the timing and the regimen.',
          ],
        },
      ],
      activity: {
        id: 'tool.menstrual-cycle-lab',
        prompt:
          'Switch the menstrual cycle lab to the combined hormonal contraception scenario. Compare FSH, LH and the follicle with a typical cycle and explain why ovulation does not occur.',
      },
      checks: [
        check(C6, 1, 'Contraception', 'recall', 1,
          'How do combined hormonal contraceptives mainly prevent pregnancy?',
          [
            'By killing sperm in the vagina',
            'By suppressing FSH and LH so that ovulation does not happen',
            'By causing a miscarriage each month',
            'By blocking the uterine tubes permanently',
          ],
          1,
          'The estrogen and progestin feed back on the hypothalamus and pituitary, suppressing the FSH and LH needed for follicle growth and the LH surge, and also thicken cervical mucus.',
          ['drug.hormonal-contraceptives', 'phys.hpg-axis', 'tool.menstrual-cycle-lab'], [MEC]),
        check(C6, 2, 'Contraception', 'safety', 2,
          'A 38-year-old who smokes 20 cigarettes a day asks for the combined pill. What is the safest response?',
          [
            'Prescribe it, as smoking does not affect contraceptive choice',
            'Prescribe it only if she stops smoking for one week',
            'Explain that she must not use any contraception',
            'Explain that estrogen-containing methods carry high clotting risk for her and discuss progestin-only or non-hormonal methods',
          ],
          3,
          'Smoking at 35 or older is a situation where combined estrogen methods carry unacceptable cardiovascular and clotting risk under the medical eligibility criteria; effective alternatives exist.',
          ['drug.hormonal-contraceptives', 'cond.deep-vein-thrombosis'], [MEC]),
        check(C6, 3, 'Menopause', 'safety', 2,
          'A 52-year-old with a uterus starts estrogen for hot flushes. Why does she also need a progestogen?',
          [
            'Estrogen alone thickens the uterine lining and raises the risk of endometrial cancer',
            'Progestogen makes the estrogen work faster for hot flushes',
            'Estrogen alone causes the ovaries to restart ovulation',
            'Progestogen is needed to prevent osteoporosis',
          ],
          0,
          'Unopposed estrogen stimulates the endometrium; a progestogen protects it. People without a uterus can take estrogen alone.',
          ['drug.menopausal-hormone-therapy', 'phys.sex-hormones'], [MHT]),
      ],
      summary: [
        'Long-acting reversible methods are most effective in typical use; only condoms also protect against infection.',
        'Avoid estrogen-containing methods where the medical eligibility criteria show high clotting or cardiovascular risk.',
        'Emergency contraception works best early; menopausal hormone therapy needs a progestogen when a uterus is present.',
      ],
    },
  ],
};

export const PART: ModuleCourse[] = [FOUNDATIONS, ASSESSMENT, COMMON_CONDITIONS];

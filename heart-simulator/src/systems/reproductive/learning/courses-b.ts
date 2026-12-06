import type { ModuleCourse } from '@/platform/learning/types';

/**
 * Reproductive courses B: "Pregnancy and birth in outline" (core), "Reproductive and obstetric emergencies" (core)
 * and "Reproduction and the rest of the body" (advanced). The lessons teach from the canonical anatomy, physiology,
 * condition, procedure and drug pages and link to them for detail; no doses are given.
 * Draft: awaiting qualified clinical review.
 */

type Question = ModuleCourse['lessons'][number]['checks'][number];

const OPENSTAX = 'src.openstax-ap2e';
const WILLIAMS = 'src.williams-obstetrics';
const PREECLAMPSIA = 'src.preeclampsia-acog-2020';
const PPH = 'src.pph-acog-2017';
const WHO_PPH = 'src.who-pph-2012';
const ECTOPIC = 'src.ectopic-acog-2018';
const LOSS = 'src.pregnancy-loss-acog-2018';
const DYSTOCIA = 'src.shoulder-dystocia-acog-2017';
const FETAL_MON = 'src.fetal-monitoring-nichd-2008';
const NRP = 'src.neonatal-resus-2025';
const APGAR = 'src.apgar-1953';
const AHA = 'src.aha-ecc-2025';
const ATLS = 'src.atls-10';
const ADA = 'src.ada-standards';
const HYPERTHYROID = 'src.hyperthyroidism-ata-2016';
const HYPOTHYROID = 'src.hypothyroidism-ata-2014';
const MEC = 'src.contraception-mec-2024';
const MHT = 'src.menopause-ht-2022';
const OSTEO = 'src.osteoporosis-bhof-2022';
const PCOS = 'src.pcos-2023';

const PREG = 'reproductive.course.pregnancy-and-birth';
const EMERG = 'reproductive.course.emergencies';
const INTEG = 'reproductive.course.integration';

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

const L4_1 = `${PREG}.fertilization-and-placenta`;
const L4_2 = `${PREG}.maternal-adaptation`;
const L4_3 = `${PREG}.fetal-development-and-circulation`;
const L4_4 = `${PREG}.normal-labor-and-birth`;
const L4_5 = `${PREG}.first-minutes-of-life`;
const L4_6 = `${PREG}.postpartum-and-lactation`;

export const PART: ModuleCourse[] = [
  // ─── Course 4: Pregnancy and birth in outline ─────────────────────────────
  {
    id: PREG,
    system: 'reproductive',
    title: 'Pregnancy and birth in outline',
    summary:
      'Follow a pregnancy from fertilization to the weeks after birth: how the placenta works, how the pregnant body adapts, how the fetus grows and breathes through the placenta, what normal labor looks like and how a newborn makes the change to air breathing.',
    audience:
      'Learners from EMT to medical student who know basic reproductive anatomy and hormones (the foundations course). It explains normal pregnancy so that the emergencies course makes sense; it is not antenatal care advice.',
    level: 'core',
    prerequisites: ['reproductive.course.foundations'],
    sources: [OPENSTAX, WILLIAMS, NRP, APGAR, FETAL_MON],
    review: 'draft',
    lessons: [
      // 4.1 ─ fertilization, implantation and the placenta
      {
        id: L4_1,
        title: 'Fertilization, implantation and the placenta',
        objectives: [
          'Describe where fertilization happens and how the embryo reaches and implants in the uterine lining.',
          'Explain why a pregnancy test detects human chorionic gonadotropin (hCG) and what hCG does.',
          'Describe how the placenta separates maternal and fetal blood while letting gases, nutrients and some drugs cross.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'From ovulation to a fertilized egg',
            body: [
              "After [[phys.oogenesis|ovulation]] the egg is swept into the [[anat.uterine-tubes|uterine tube]], where it can be fertilized for only about a day. Sperm can survive in the reproductive tract for several days, which is why intercourse before ovulation can lead to pregnancy.",
              "[[phys.fertilization-and-implantation|Fertilization]] usually happens in the wide outer part of the tube (the ampulla). The fertilized egg (zygote) divides as cilia and muscle in the tube carry it toward the [[anat.uterus|uterus]] over several days.",
              "If the tube is damaged, for example by [[cond.pelvic-inflammatory-disease|pelvic inflammatory disease]], the embryo can stall and implant in the tube: an [[cond.ectopic-pregnancy|ectopic pregnancy]].",
            ],
          },
          {
            title: 'Implantation and the first hormone signal',
            body: [
              "About a week after fertilization the embryo, now a hollow ball (blastocyst), attaches to the progesterone-prepared lining (endometrium) and burrows in.",
              "Its outer cell layer (trophoblast) makes hCG. hCG keeps the corpus luteum in the [[anat.ovaries|ovary]] making progesterone, so the lining is not shed and no period comes ([[phys.menstrual-cycle|menstrual cycle]]).",
              "Urine and blood pregnancy tests detect [[lab.hcg|hCG]]. A positive test shows that trophoblast tissue is present; it does not show where the pregnancy is, which needs ultrasound ([[proc.obstetric-ultrasound|ultrasound in pregnancy]]).",
            ],
          },
          {
            title: 'The placenta: two circulations side by side',
            body: [
              "The [[anat.placenta|placenta]] grows from trophoblast and the lining together. Maternal blood fills spaces around fetal villi (finger-like projections containing fetal capillaries); the two bloods normally do not mix.",
              "Oxygen, carbon dioxide, glucose, water and many drugs cross the thin barrier; most large proteins do not, except maternal IgG antibodies, which are actively carried across ([[phys.placental-function|placental exchange]]).",
              "The placenta is also an endocrine organ: it takes over progesterone production from the corpus luteum during the first trimester and makes estrogens and human placental lactogen, which raises maternal insulin resistance.",
              "The [[anat.placenta|umbilical cord]] normally has two arteries carrying fetal blood to the placenta and one vein carrying oxygenated blood back.",
            ],
          },
          {
            title: 'Why it matters clinically',
            body: [
              "Small amounts of fetal blood can enter the maternal circulation during bleeding or birth. A Rh-negative parent can then make antibodies against Rh-positive fetal cells, which is why [[drug.anti-d-immunoglobulin|anti-D immunoglobulin]] is offered in defined situations.",
              "Where the placenta implants matters: low over the cervix is [[cond.placenta-previa|placenta previa]]; early separation is [[cond.placental-abruption|placental abruption]].",
              "Misconception: \"the baby breathes the parent's air.\" The fetus exchanges gas only across the placenta; its lungs are filled with fluid until birth.",
            ],
          },
        ],
        activity: {
          id: 'tool.menstrual-cycle-lab',
          prompt:
            'Run a normal cycle, then switch to the early pregnancy scenario. Watch what happens to progesterone and the lining after ovulation when hCG rises, and compare it with the cycle without pregnancy.',
        },
        checks: [
          check(L4_1, 1, 'Early pregnancy', 'recall', 1,
            'Where does fertilization normally take place?',
            [
              'In the uterine cavity',
              'In the outer part (ampulla) of the uterine tube',
              'In the ovary, before ovulation',
              'In the cervical canal',
            ],
            1,
            'Fertilization usually happens in the ampulla of the uterine tube; the embryo then travels to the uterus over several days. A tube that slows this journey predisposes to ectopic pregnancy.',
            ['phys.fertilization-and-implantation', 'anat.uterine-tubes'], [OPENSTAX, WILLIAMS]),
          check(L4_1, 2, 'Early pregnancy', 'interpretation', 2,
            'A patient has a positive urine pregnancy test. What does this result tell you on its own?',
            [
              'The pregnancy is inside the uterus',
              'The pregnancy is viable',
              'hCG-producing trophoblast tissue is present, but not where it is',
              'The patient is at least 12 weeks pregnant',
            ],
            2,
            'The test detects hCG from trophoblast. It cannot locate the pregnancy or confirm viability; that needs ultrasound and, at times, serial hCG levels.',
            ['lab.hcg', 'proc.obstetric-ultrasound', 'cond.ectopic-pregnancy'], [WILLIAMS, ECTOPIC]),
          check(L4_1, 3, 'Placenta', 'recall', 2,
            'Which statement about the placenta is correct?',
            [
              'Maternal and fetal blood mix freely in the placenta',
              'No drugs cross the placenta',
              'The umbilical cord normally contains two veins and one artery',
              'Maternal IgG antibodies are actively transported to the fetus',
            ],
            3,
            'IgG crosses by active transport, which gives the newborn some passive immunity and also explains how maternal antibodies can affect the fetus. The bloods are separated by a thin barrier, many drugs cross it, and the cord normally has two arteries and one vein.',
            ['phys.placental-function', 'anat.placenta'], [OPENSTAX, WILLIAMS]),
        ],
        summary: [
          'Fertilization happens in the uterine tube; implantation follows about a week later.',
          'hCG from trophoblast keeps progesterone up and is what pregnancy tests detect; a positive test does not locate the pregnancy.',
          'The placenta exchanges gases and nutrients without mixing the bloods and is itself a hormone-making organ.',
        ],
      },
      // 4.2 ─ maternal adaptation
      {
        id: L4_2,
        title: 'How the body adapts to pregnancy',
        objectives: [
          'Describe the main changes in blood volume, cardiac output, heart rate and blood pressure during pregnancy.',
          'Explain why a pregnant patient lying flat late in pregnancy can become hypotensive.',
          'Explain why normal pregnancy changes the breathing, kidney and clotting values you compare against.',
          'Recognize that normal vital signs can hide significant blood loss in pregnancy.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'More blood, more flow',
            body: [
              "From the first trimester, plasma volume rises more than red cell mass, so blood volume increases substantially (commonly cited as roughly 40–50% above baseline by the third trimester) ([[phys.maternal-adaptations-to-pregnancy|physiological changes of pregnancy]]).",
              "Because plasma rises more than red cells, [[lab.hemoglobin|hemoglobin]] concentration falls a little: the physiological dilution of pregnancy. Anemia in pregnancy is therefore defined with pregnancy-specific thresholds, and true [[cond.iron-deficiency-anemia|iron deficiency]] is still common and worth looking for.",
              "Cardiac output rises, through both a larger stroke volume and a resting heart rate that is often 10–20 beats/min faster. Systemic vascular resistance falls, so blood pressure usually dips in the second trimester and returns toward baseline near term.",
            ],
          },
          {
            title: 'Lying flat: aortocaval compression',
            body: [
              "From about 20 weeks the uterus is large enough to press on the inferior vena cava (and partly the aorta) when the patient lies on her back. Less blood returns to the heart, cardiac output falls and blood pressure can drop, with dizziness or fainting.",
              "The fix is to move the uterus off the vessels: a left lateral tilt or, better during resuscitation, manual [[proc.positioning-in-late-pregnancy|left uterine displacement]].",
              "This matters in every setting: on a stretcher, a spine board, an operating table and during CPR.",
            ],
          },
          {
            title: 'Breathing, kidneys and clotting',
            body: [
              "Progesterone drives breathing: tidal volume and [[phys.ventilation|minute ventilation]] rise, so arterial carbon dioxide is lower than in a non-pregnant adult. A \"normal\" carbon dioxide value can therefore mean a pregnant patient is tiring.",
              "The growing uterus pushes the diaphragm up and reduces the functional residual capacity (the air left in the lungs after a normal breath out), so oxygen stores are smaller and saturation falls faster during apnea ([[phys.lung-volumes|lung volumes]]).",
              "[[phys.glomerular-filtration|Glomerular filtration]] rises, so [[lab.creatinine|creatinine]] is normally lower; a value that looks normal for a non-pregnant adult may reflect impaired kidney function in pregnancy.",
              "Clotting factors and [[lab.fibrinogen|fibrinogen]] rise: a protection against bleeding at birth that also raises the risk of [[cond.deep-vein-thrombosis|deep vein thrombosis]].",
            ],
          },
          {
            title: 'What this means at the bedside',
            body: [
              "A healthy pregnant patient can lose a large volume of blood before the heart rate and blood pressure change. Treat bleeding in pregnancy as more serious than the vital signs suggest ([[cond.hemorrhagic-shock|hemorrhagic shock]]).",
              "Many laboratory reference intervals shift in pregnancy. Use pregnancy-specific intervals where the laboratory provides them.",
              "Misconception: \"a mild tachycardia in pregnancy is always physiological.\" It can be, but persistent tachycardia also occurs with bleeding, sepsis, thromboembolism and heart disease, so look for a cause.",
            ],
          },
        ],
        activity: {
          id: 'tool.pregnancy-timeline',
          prompt:
            'Move the slider from early pregnancy to term and watch blood volume, cardiac output and hemoglobin concentration. Tap the blood pressure trend in the second trimester and the clotting tendency near term, and note when lying flat starts to matter.',
        },
        checks: [
          check(L4_2, 1, 'Maternal physiology', 'decision', 1,
            'A patient at 32 weeks of pregnancy becomes pale and lightheaded while lying flat on her back for transport. What is the first thing to do?',
            [
              'Raise her legs and keep her flat',
              'Give a rapid fluid bolus before changing position',
              'Sit her fully upright',
              'Displace the uterus to the left (or tilt her to the left)',
            ],
            3,
            'Supine hypotension from aortocaval compression is relieved by moving the uterus off the inferior vena cava. Leg raising does not relieve the compression; look for other causes if symptoms persist.',
            ['proc.positioning-in-late-pregnancy', 'phys.maternal-adaptations-to-pregnancy'], [WILLIAMS]),
          check(L4_2, 2, 'Maternal physiology', 'interpretation', 2,
            'Why is the hemoglobin concentration normally a little lower in pregnancy?',
            [
              'Plasma volume rises more than red cell mass',
              'The fetus destroys maternal red cells',
              'The bone marrow slows down in pregnancy',
              'Iron is no longer absorbed from the gut',
            ],
            0,
            'Plasma expands more than red cell mass, diluting hemoglobin. Red cell mass actually increases; iron deficiency is common but is a separate problem to look for, not the explanation for the normal dilution.',
            ['phys.maternal-adaptations-to-pregnancy', 'lab.hemoglobin', 'find.anemia'], [WILLIAMS, OPENSTAX]),
          check(L4_2, 3, 'Maternal physiology', 'safety', 2,
            'Which statement about bleeding in late pregnancy is correct?',
            [
              'Blood loss is easy to detect because the heart rate rises early',
              'A pregnant patient can lose a large volume of blood before the vital signs change',
              'Blood pressure falls before any other sign of bleeding',
              'Pregnancy reduces the blood volume, so small losses cause shock',
            ],
            1,
            'The expanded blood volume means compensation can hide substantial loss, so normal vital signs do not exclude serious bleeding. A falling blood pressure is a late sign.',
            ['phys.maternal-adaptations-to-pregnancy', 'cond.hemorrhagic-shock', 'find.bleeding-in-pregnancy'], [WILLIAMS]),
        ],
        summary: [
          'Blood volume and cardiac output rise; hemoglobin is diluted; blood pressure dips mid-pregnancy.',
          'After about 20 weeks, lying flat compresses the vena cava: displace the uterus to the left.',
          'Lower carbon dioxide and creatinine, smaller oxygen reserve and a clotting tendency are normal; read results against pregnancy values.',
        ],
      },
      // 4.3 ─ fetal development and fetal circulation
      {
        id: L4_3,
        title: 'Fetal development and fetal circulation',
        objectives: [
          'Outline the embryonic and fetal periods and why the early weeks are the most sensitive to harm.',
          'Trace oxygenated blood from the placenta through the fetal shunts to the fetal body.',
          'Explain how the shunts close at birth and what happens when they do not.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Embryo, then fetus',
            body: [
              "Pregnancy is dated in weeks from the first day of the last menstrual period, so conception is about two weeks into \"week 1\". Clinicians speak of gestational weeks; embryologists often count from fertilization. Know which one a source uses.",
              "The embryonic period (roughly the first 8 weeks after fertilization) is when the organs form. This is when the embryo is most vulnerable to some drugs, infections and radiation ([[phys.fetal-development|fetal development]]).",
              "The fetal period that follows is mainly growth and maturation. The lungs make surfactant late; babies born early can lack enough of it, which is one reason [[cond.preterm-labor|preterm birth]] matters.",
            ],
          },
          {
            title: 'A circulation built around the placenta',
            body: [
              "Before birth the placenta, not the lungs, oxygenates the blood. Oxygen-rich blood returns in the umbilical vein, and much of it bypasses the liver through the ductus venosus into the [[ivc|inferior vena cava]] ([[anat.fetal-circulation|fetal circulation]]).",
              "In the [[right-atrium|right atrium]] much of this stream is directed through the foramen ovale (an opening in the wall between the atria) into the [[left-atrium|left atrium]], and on to the heart and brain.",
              "Blood that reaches the [[right-ventricle|right ventricle]] is pumped into the [[pulmonary-trunk|pulmonary trunk]], but the fluid-filled lungs have high resistance, so most passes through the ductus arteriosus into the aorta.",
              "Deoxygenated blood returns to the placenta through the two umbilical arteries.",
            ],
          },
          {
            title: 'Closing the shunts at birth',
            body: [
              "With the first breaths the lungs expand and pulmonary vascular resistance falls sharply; clamping the cord removes the low-resistance placenta, so systemic resistance rises.",
              "Pressure in the left atrium now exceeds the right, pushing the flap of the foramen ovale shut. It usually seals over time; when it does not, a [[pfo|patent foramen ovale]] remains, found in a sizeable minority of adults.",
              "Higher oxygen levels make the ductus arteriosus constrict over the first days. If the newborn's lungs do not open or oxygen stays low, pulmonary resistance can stay high and blood keeps bypassing the lungs; this is one reason effective first breaths matter ([[proc.neonatal-resuscitation|neonatal resuscitation]]).",
            ],
          },
          {
            title: 'Connecting it up',
            body: [
              "Congenital heart defects such as an [[asd|atrial septal defect]] or a [[vsd|ventricular septal defect]] arise in the embryonic period, when the heart is forming.",
              "Misconception: \"fetal blood is poorly oxygenated so the fetus is always short of oxygen.\" Fetal hemoglobin binds oxygen more tightly than adult hemoglobin, and the fetal circulation sends the best-oxygenated blood to the heart and brain.",
            ],
          },
        ],
        activity: {
          id: 'tool.pregnancy-timeline',
          prompt:
            'Move through the first trimester on the fetal track and note when the major organs form; then move to late pregnancy and find when lung maturation appears.',
        },
        checks: [
          check(L4_3, 1, 'Fetal circulation', 'recall', 2,
            'Which fetal structure carries most of the blood leaving the right ventricle past the lungs into the aorta?',
            [
              'Foramen ovale',
              'Ductus venosus',
              'Ductus arteriosus',
              'Umbilical vein',
            ],
            2,
            'The ductus arteriosus links the pulmonary trunk to the aorta. The foramen ovale shunts blood between the atria, and the ductus venosus lets umbilical venous blood bypass the liver.',
            ['anat.fetal-circulation', 'pulmonary-trunk'], [OPENSTAX, WILLIAMS]),
          check(L4_3, 2, 'Fetal circulation', 'interpretation', 2,
            'Why does the foramen ovale close after birth?',
            [
              'Left atrial pressure rises above right atrial pressure once the lungs open and the cord is clamped',
              'The ductus venosus contracts and pulls it shut',
              'Fetal hemoglobin is replaced by adult hemoglobin within minutes',
              'The newborn swallows air, which raises right atrial pressure',
            ],
            0,
            'Lung expansion increases blood return to the left atrium and lowers pulmonary resistance, while losing the placenta raises systemic resistance; the higher left-sided pressure closes the flap. Hemoglobin changes over months, not minutes.',
            ['anat.fetal-circulation', 'pfo'], [OPENSTAX, WILLIAMS]),
          check(L4_3, 3, 'Fetal development', 'recall', 1,
            'When is the developing embryo most sensitive to harm that causes structural birth defects?',
            [
              'In the last month of pregnancy',
              'During labor',
              'Only in the second trimester',
              'In the first weeks after fertilization, while the organs form',
            ],
            3,
            'Organs form during the embryonic period, roughly the first 8 weeks after fertilization, so exposures then are most likely to cause structural defects. Later exposures can still affect growth and function.',
            ['phys.fetal-development'], [WILLIAMS]),
        ],
        summary: [
          'Organs form in the first weeks after fertilization; later pregnancy is growth and maturation.',
          'Fetal blood bypasses the liver and lungs through the ductus venosus, foramen ovale and ductus arteriosus.',
          'First breaths and cord clamping reverse the pressures and close the shunts.',
        ],
      },
      // 4.4 ─ normal labor and birth
      {
        id: L4_4,
        title: 'Normal labor and birth',
        objectives: [
          'Name the stages of labor and what happens in each.',
          'Distinguish signs of established labor from tightenings that are not labor.',
          'Describe the steps of assisting an uncomplicated vaginal birth and delivering the placenta.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Is this labor?',
            body: [
              "Labor is regular, painful contractions that open (dilate) and thin (efface) the [[anat.cervix|cervix]]. Irregular tightenings that do not change the cervix are common in late pregnancy and are not labor ([[find.signs-of-labor|signs of labor]]).",
              "Other signs include a \"show\" (a mucus plug, sometimes blood-stained) and rupture of the membranes (a gush or trickle of fluid from the [[anat.amniotic-sac|amniotic sac]]).",
              "Heavy bleeding, constant abdominal pain, green or brown fluid, or reduced fetal movements are not features of normal labor and need prompt assessment ([[find.reduced-fetal-movements|reduced fetal movements]]).",
            ],
          },
          {
            title: 'The stages',
            body: [
              "First stage: from the onset of labor to full dilation of the cervix. It has a slower latent phase and a faster active phase; its length varies widely, and first labors are usually longer ([[phys.labor|labor and its stages]]).",
              "Second stage: from full dilation to the birth of the baby. Strong urges to push, the anus bulging and the head becoming visible (crowning) mean birth is near.",
              "Third stage: from the birth of the baby to delivery of the placenta. Giving a uterotonic such as [[drug.oxytocin|oxytocin]] at this stage is standard to reduce bleeding ([[cond.postpartum-hemorrhage|postpartum hemorrhage]]).",
              "During labor the fetal heart rate is checked at intervals or continuously ([[proc.fetal-heart-monitoring|fetal heart rate monitoring]]); the pattern is described in a structured way ([[find.fetal-heart-rate-patterns|fetal heart rate patterns]]).",
            ],
          },
          {
            title: 'Assisting the birth',
            body: [
              "If birth is imminent outside a delivery unit, stay put rather than transport during crowning, call for help, and prepare a warm area and equipment for two patients ([[proc.vaginal-birth|assisting a vaginal birth]]).",
              "Support the head as it emerges with gentle pressure to control its speed; do not pull. Check for the cord around the neck and slip it over the head if loose.",
              "The shoulders usually follow with the next contraction. If the head is born but the body will not follow, that is [[cond.shoulder-dystocia|shoulder dystocia]], an emergency.",
              "Dry and warm the baby immediately and place them skin to skin; then assess breathing and tone (next lesson). In a vigorous baby, cord clamping is usually delayed for a short period.",
            ],
          },
          {
            title: 'After the baby',
            body: [
              "Signs of placental separation are a gush of blood, lengthening of the cord and the uterus rising and firming. Never pull hard on the cord to speed this up: it can tear the cord or turn the uterus inside out.",
              "After the placenta, feel the uterus: it should be firm. A soft, boggy uterus with bleeding calls for [[proc.uterine-massage|uterine massage]] and help.",
              "Keep the placenta for inspection; a missing piece can cause bleeding later.",
            ],
          },
        ],
        activity: {
          id: 'tool.fetal-monitoring-trainer',
          prompt:
            'In explore mode, generate a strip with regular contractions and a normal baseline. Describe each feature in order (contractions, baseline, variability, accelerations, decelerations) before checking your answers.',
        },
        checks: [
          check(L4_4, 1, 'Labor', 'recall', 1,
            'Which event marks the end of the first stage of labor?',
            [
              'Rupture of the membranes',
              'Full dilation of the cervix',
              'Birth of the baby',
              'Delivery of the placenta',
            ],
            1,
            'The first stage ends at full cervical dilation; the second ends with the birth of the baby and the third with the placenta. Membranes can rupture at any point, or before labor starts.',
            ['phys.labor'], [WILLIAMS]),
          check(L4_4, 2, 'Labor', 'safety', 2,
            'After an uncomplicated prehospital birth, the placenta has not yet delivered and there is no heavy bleeding. What should you avoid?',
            [
              'Keeping the newborn warm and skin to skin',
              'Watching for a gush of blood and lengthening of the cord',
              'Pulling firmly on the cord to deliver the placenta quickly',
              'Feeling the uterus to see whether it is firm after the placenta delivers',
            ],
            2,
            'Strong cord traction outside trained management can tear the cord or invert the uterus, causing severe bleeding and shock. Waiting for signs of separation is safe while the patient is not bleeding heavily.',
            ['proc.vaginal-birth', 'cond.postpartum-hemorrhage'], [WILLIAMS, WHO_PPH]),
          check(L4_4, 3, 'Labor', 'interpretation', 2,
            'A patient at 39 weeks reports irregular tightenings for two hours that ease when she rests. There is no bleeding or fluid loss and the baby is moving normally. How are these best described?',
            [
              'The active phase of the first stage of labor',
              'Signs of placental abruption',
              'The second stage of labor',
              'Tightenings that do not, on their own, indicate established labor',
            ],
            3,
            'Irregular tightenings that settle with rest are common at term and do not mean labor until the cervix changes. Abruption typically causes constant pain and a tense, tender uterus, often with bleeding.',
            ['find.signs-of-labor', 'cond.placental-abruption'], [WILLIAMS]),
        ],
        summary: [
          'Labor means regular contractions that change the cervix; there are three stages ending with the placenta.',
          'Support, do not pull: control the head, and wait for signs that the placenta has separated.',
          'A firm uterus after birth limits bleeding; a soft uterus with bleeding needs massage and help.',
        ],
      },
      // 4.5 ─ the first minutes of a newborn's life
      {
        id: L4_5,
        title: "The first minutes of a newborn's life",
        objectives: [
          'Describe the immediate care every newborn needs: warmth, drying, stimulation and assessment.',
          'Recognize when a newborn needs help with breathing and why ventilation comes first.',
          'Explain what the Apgar score records and why it is not used to decide whether to start resuscitation.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'The change to breathing air',
            body: [
              "At birth the lungs must clear fluid and fill with air, and the circulation must switch from the placenta to the lungs ([[anat.fetal-circulation|fetal circulation]]). Most newborns do this on their own within the first minute.",
              "Newborns lose heat fast through their wet skin and large head. Cold newborns use more oxygen and glucose and do worse, so warmth comes first.",
            ],
          },
          {
            title: 'The first assessment',
            body: [
              "Three quick questions at birth: is the baby term, does the baby have good muscle tone, and is the baby breathing or crying? If yes to all, dry, keep warm skin to skin with the parent and keep watching ([[proc.newborn-assessment|newborn assessment]]).",
              "If not, bring the baby to a warm surface, dry and stimulate, position the head neutral to open the airway, and clear secretions only if they block the airway.",
              "Then check breathing and heart rate. A baby who is not breathing, or is gasping, or has a heart rate below 100 beats/min needs help with breathing.",
            ],
          },
          {
            title: 'Ventilation comes first',
            body: [
              "In newborns, a slow heart rate is almost always caused by a lack of oxygen from poor breathing. Effective ventilation with a bag and mask usually brings the heart rate up ([[proc.neonatal-resuscitation|neonatal resuscitation]]; [[proc.bag-mask-ventilation|bag-mask ventilation]]).",
              "The rising heart rate is the best sign that ventilation is working. If it does not rise, check the mask seal, head position and airway before anything else.",
              "Chest compressions and drugs are needed only rarely, after effective ventilation has failed to raise a very slow heart rate. The thresholds and steps are in the neonatal resuscitation guideline and are learned in supervised training.",
              "Pulse oximetry on the right hand (pre-ductal) is used during resuscitation; saturations rise gradually over the first minutes, so a low reading at one minute is expected.",
            ],
          },
          {
            title: 'The Apgar score',
            body: [
              "The Apgar score rates heart rate, breathing effort, muscle tone, reflex irritability and color from 0 to 2 each, usually at 1 and 5 minutes ([[proc.newborn-assessment|Apgar score]]).",
              "It describes the baby's condition and response to care over time. It is not used to decide whether to start resuscitation: that decision is made in the first seconds, before the 1-minute score exists.",
              "After birth, delayed cord clamping in a vigorous baby, early skin-to-skin contact and early breastfeeding support the transition ([[phys.lactation|lactation]]).",
            ],
          },
        ],
        checks: [
          check(L4_5, 1, 'Newborn care', 'decision', 2,
            'A term newborn is limp and not breathing after drying and stimulation. The heart rate is about 70 beats/min. What is the priority?',
            [
              'Start chest compressions straight away',
              'Wait for the 1-minute Apgar score before acting',
              'Open the airway and give effective bag-mask ventilation',
              'Give an intravenous drug before any ventilation',
            ],
            2,
            'Newborn bradycardia is almost always caused by poor ventilation, so effective ventilation is the priority and usually raises the heart rate. Compressions and drugs come later, only if ventilation fails.',
            ['proc.neonatal-resuscitation', 'proc.bag-mask-ventilation'], [NRP]),
          check(L4_5, 2, 'Newborn care', 'recall', 1,
            'What is the first thing every newborn needs after birth?',
            [
              'Suctioning of the mouth and nose',
              'Drying and keeping warm',
              'Weighing',
              'A pulse oximeter on the left foot',
            ],
            1,
            'Drying and warming come first because newborns lose heat quickly and cold harms them. Routine suctioning is not recommended unless secretions block the airway.',
            ['proc.newborn-assessment', 'proc.neonatal-resuscitation'], [NRP]),
          check(L4_5, 3, 'Newborn care', 'interpretation', 2,
            'Which statement about the Apgar score is correct?',
            [
              'It describes the newborn\'s condition over time and is not used to decide whether to start resuscitation',
              'It is used to decide whether to start ventilation at birth',
              'A low 1-minute score predicts long-term outcome reliably on its own',
              'It measures oxygen saturation',
            ],
            0,
            'Resuscitation decisions are made in the first seconds from breathing, tone and heart rate, before the 1-minute score exists. The score records the condition and response to care; it does not include oxygen saturation.',
            ['proc.newborn-assessment'], [APGAR, NRP]),
        ],
        summary: [
          'Warm, dry and assess every newborn: term? tone? breathing or crying?',
          'Not breathing or heart rate below 100 beats/min: ventilate; a rising heart rate shows it works.',
          'The Apgar score describes the baby; it does not decide resuscitation.',
        ],
      },
      // 4.6 ─ postpartum weeks and lactation
      {
        id: L4_6,
        title: 'The postpartum weeks and lactation',
        objectives: [
          'Describe the normal recovery of the uterus, bleeding and circulation after birth.',
          'Explain how prolactin and oxytocin produce and release breast milk.',
          'Recognize postpartum warning signs that need urgent assessment.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Returning toward baseline',
            body: [
              "The postpartum period (puerperium) usually means the first 6 weeks after birth, though recovery often takes longer ([[phys.puerperium|postpartum recovery]]).",
              "The [[anat.uterus|uterus]] contracts and shrinks (involution); afterpains are common, especially while breastfeeding. Vaginal discharge (lochia) is red at first, then paler, and lessens over the weeks.",
              "The extra blood volume is lost over days to weeks through bleeding and passing more urine. The cardiovascular load in the first hours and days after birth can unmask heart disease.",
            ],
          },
          {
            title: 'Making and releasing milk',
            body: [
              "In pregnancy, estrogen and progesterone prepare the [[anat.breast|breast]] but hold back full milk production. When the placenta is delivered, these hormones fall and prolactin can act ([[phys.lactation|lactation]]).",
              "Suckling stimulates prolactin (milk production) and oxytocin (the let-down reflex that squeezes milk out). Oxytocin also contracts the uterus, which is why feeding can cause cramping and helps involution ([[drug.oxytocin|oxytocin]]).",
              "Milk supply depends largely on regular removal of milk. A blocked duct or poor drainage can lead to [[cond.mastitis|mastitis]].",
            ],
          },
          {
            title: 'Warning signs after birth',
            body: [
              "Heavy bleeding (soaking pads quickly, large clots), especially with a fast heart rate or dizziness: [[cond.postpartum-hemorrhage|postpartum hemorrhage]] can occur days to weeks after birth, not only in the first hours.",
              "Severe headache, visual disturbance, high blood pressure or a seizure: [[cond.pre-eclampsia|pre-eclampsia]] and [[cond.eclampsia|eclampsia]] can present for the first time after birth.",
              "One painful swollen leg, chest pain or breathlessness: the risk of [[cond.deep-vein-thrombosis|deep vein thrombosis]] and [[pulmonary-embolism|pulmonary embolism]] is highest in the weeks after birth.",
              "Fever, foul-smelling lochia or a tender uterus suggest infection of the uterus; fever with a hot, painful breast suggests mastitis; [[cond.sepsis|sepsis]] can follow either.",
              "Low mood, anxiety or thoughts of self-harm deserve the same attention as physical symptoms; ask directly and arrange help.",
            ],
          },
        ],
        activity: {
          id: 'tool.pregnancy-timeline',
          prompt:
            'Move the slider past birth into the postpartum weeks. Watch blood volume, clotting tendency and blood pressure, and note which conditions are marked as presenting after birth.',
        },
        checks: [
          check(L4_6, 1, 'Postpartum', 'recall', 1,
            'Which hormone causes the milk let-down reflex and also contracts the uterus during breastfeeding?',
            [
              'Prolactin',
              'Progesterone',
              'Human chorionic gonadotropin',
              'Oxytocin',
            ],
            3,
            'Oxytocin is released with suckling and squeezes milk out while contracting the uterus. Prolactin drives milk production; falling progesterone after the placenta delivers allows it to act.',
            ['phys.lactation', 'drug.oxytocin'], [OPENSTAX, WILLIAMS]),
          check(L4_6, 2, 'Postpartum', 'safety', 2,
            'Ten days after birth, a patient reports a severe headache and blurred vision. Her blood pressure is 164/108 mmHg. What is the best interpretation?',
            [
              'Postpartum pre-eclampsia is possible and needs urgent assessment',
              'Pre-eclampsia cannot occur after the placenta has been delivered',
              'This is a typical tension headache from lack of sleep',
              'Blood pressure is always high for six weeks after birth',
            ],
            0,
            'Pre-eclampsia and eclampsia can present for the first time after birth, and a blood pressure of this level with neurological symptoms needs urgent assessment and treatment.',
            ['cond.pre-eclampsia', 'cond.eclampsia', 'phys.puerperium'], [PREECLAMPSIA]),
          check(L4_6, 3, 'Postpartum', 'interpretation', 2,
            'Why is the risk of venous thrombosis particularly high in the weeks after birth?',
            [
              'Breastfeeding thickens the blood',
              'The pregnancy-related rise in clotting factors persists, often with reduced mobility and vessel injury at birth',
              'Blood volume doubles after birth',
              'Platelets disappear after the placenta is delivered',
            ],
            1,
            'The clotting tendency of pregnancy continues after birth, and immobility, surgery such as cesarean birth and injury to pelvic veins add to it: all three parts of the Virchow triad.',
            ['cond.deep-vein-thrombosis', 'phys.virchow-triad', 'phys.puerperium'], [WILLIAMS]),
        ],
        summary: [
          'The uterus involutes and lochia fades over about 6 weeks; the circulation returns toward baseline.',
          'Prolactin makes milk; oxytocin releases it and contracts the uterus.',
          'Heavy bleeding, high blood pressure with headache, leg swelling or breathlessness, fever and low mood all need prompt assessment after birth.',
        ],
      },
    ],
  },

  // ─── Course 5: Reproductive and obstetric emergencies ─────────────────────
  {
    id: EMERG,
    system: 'reproductive',
    title: 'Reproductive and obstetric emergencies',
    summary:
      'Recognize and start the first care of the emergencies that threaten a pregnant patient, a newborn or fertility: ectopic pregnancy, hypertensive disorders of pregnancy, bleeding before and after birth, birth complications and torsion.',
    audience:
      'EMTs, paramedics, nurses and doctors in training who know normal pregnancy (the pregnancy and birth course) and basic assessment. Each lesson keeps to first recognition and escalation within scope; it does not replace obstetric training or local protocols.',
    level: 'core',
    prerequisites: ['reproductive.course.assessment', PREG],
    sources: [WILLIAMS, ECTOPIC, LOSS, PREECLAMPSIA, PPH, WHO_PPH, DYSTOCIA],
    review: 'draft',
    lessons: [
      // 5.1 ─ ectopic pregnancy and early pregnancy bleeding
      {
        id: `${EMERG}.ectopic-and-early-bleeding`,
        title: 'Ectopic pregnancy and bleeding in early pregnancy',
        objectives: [
          'Explain why everyone of reproductive age with a uterus and abdominal pain or collapse needs a pregnancy test.',
          'Recognize a ruptured ectopic pregnancy as hemorrhagic shock that needs surgery.',
          'Outline how ultrasound, hCG and Rh status are used to assess bleeding in early pregnancy.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Think pregnancy first',
            body: [
              "An [[cond.ectopic-pregnancy|ectopic pregnancy]] implants outside the uterine cavity, most often in the [[anat.uterine-tubes|uterine tube]]. As it grows it can rupture the tube and bleed into the abdomen.",
              "Patients may not know they are pregnant, periods can be irregular, and light bleeding can be mistaken for a period. So the rule is simple: anyone of reproductive age with a uterus who has abdominal or [[find.pelvic-pain|pelvic pain]], vaginal bleeding or fainting gets a pregnancy test ([[lab.hcg|hCG]]).",
              "Risk factors include previous ectopic pregnancy, tubal damage from [[cond.pelvic-inflammatory-disease|pelvic inflammatory disease]] or surgery, and pregnancy with an intrauterine device in place. Many patients have none.",
            ],
          },
          {
            title: 'Rupture is a bleeding emergency',
            body: [
              "Rupture causes sudden or worsening abdominal pain, sometimes shoulder-tip pain from blood irritating the diaphragm, dizziness or collapse. The young, fit patient compensates well, so a normal blood pressure does not exclude major bleeding ([[cond.hemorrhagic-shock|hemorrhagic shock]]).",
              "Prehospital and emergency department: high-flow oxygen if needed, large-bore IV access, blood for type and screen and crossmatch, early call to the gynecology team, and transport to a center that can operate. A pregnant patient in shock needs surgery, not more imaging.",
              "Point-of-care ultrasound can show free fluid in the abdomen, which supports the diagnosis while the team is mobilized.",
            ],
          },
          {
            title: 'The stable patient with early bleeding',
            body: [
              "Most bleeding in early pregnancy is not ectopic. Causes include [[cond.miscarriage|early pregnancy loss]], bleeding from a viable pregnancy, and cervical causes ([[find.bleeding-in-pregnancy|bleeding in pregnancy]]).",
              "Transvaginal ultrasound looks for a pregnancy inside the uterus. If none is seen and the pregnancy test is positive, it is a \"pregnancy of unknown location\": ectopic pregnancy has not been excluded, and serial hCG levels and repeat scans follow.",
              "Check the Rh blood group: guidance on [[drug.anti-d-immunoglobulin|anti-D immunoglobulin]] for Rh-negative patients with bleeding in early pregnancy varies by gestation and setting, so follow local guidance.",
              "Stable ectopic pregnancies may be managed with surgery, medicine (methotrexate) or, in selected cases, watchful waiting. The choice depends on hCG level, scan findings and the patient's ability to return; it is made by the specialist team.",
            ],
          },
          {
            title: 'Communication',
            body: [
              "Pregnancy loss is grief at any gestation. Use plain words, avoid blaming language such as \"incompetent\" or \"failed\", and explain what happens next and when to come back: heavy bleeding, worse pain, fever or fainting.",
            ],
          },
        ],
        checks: [
          check(`${EMERG}.ectopic-and-early-bleeding`, 1, 'Early pregnancy emergencies', 'decision', 1,
            'A 27-year-old collapses at work with lower abdominal pain. She says her period is "a bit late". Heart rate is 124 beats/min, blood pressure 92/60 mmHg. What is the priority after the primary survey?',
            [
              'Arrange an outpatient scan for the next day',
              'Give pain relief and reassess in an hour',
              'Treat as possible ruptured ectopic pregnancy: IV access, blood, early specialist call and rapid transfer to surgical care',
              'Wait for the urine test before any treatment',
            ],
            2,
            'A pregnancy-capable patient with pain and shock has a ruptured ectopic pregnancy until proven otherwise. Resuscitation and the surgical team must not wait for tests; a pregnancy test is done quickly alongside.',
            ['cond.ectopic-pregnancy', 'cond.hemorrhagic-shock', 'lab.hcg'], [ECTOPIC, WILLIAMS]),
          check(`${EMERG}.ectopic-and-early-bleeding`, 2, 'Early pregnancy emergencies', 'interpretation', 2,
            'A stable patient has a positive pregnancy test and light bleeding. Transvaginal ultrasound shows no pregnancy in the uterus and no other abnormality. What does this mean?',
            [
              'A pregnancy of unknown location: ectopic pregnancy is not excluded and follow-up is needed',
              'Miscarriage is complete and no follow-up is needed',
              'The pregnancy test is false positive',
              'Ectopic pregnancy is excluded',
            ],
            0,
            'An empty uterus with a positive test can be a very early intrauterine pregnancy, a completed miscarriage or an ectopic pregnancy. Serial hCG and repeat scanning follow, with clear advice on when to return.',
            ['cond.ectopic-pregnancy', 'cond.miscarriage', 'proc.obstetric-ultrasound'], [ECTOPIC, LOSS]),
          check(`${EMERG}.ectopic-and-early-bleeding`, 3, 'Early pregnancy emergencies', 'safety', 1,
            'Which patient needs a pregnancy test?',
            [
              'Only patients who say they might be pregnant',
              'Only patients with a missed period',
              'Only patients with vaginal bleeding',
              'Any patient of reproductive age with a uterus who has abdominal pain, bleeding or fainting',
            ],
            3,
            'Patients may not know or may not say that they are pregnant, and early bleeding can look like a period. Testing everyone in this group is the safe rule.',
            ['lab.hcg', 'cond.ectopic-pregnancy', 'find.pelvic-pain'], [ECTOPIC]),
        ],
        summary: [
          'Pregnancy test for every reproductive-age patient with a uterus and pain, bleeding or collapse.',
          'Pain plus shock in early pregnancy is a ruptured ectopic pregnancy until proven otherwise: resuscitate and get the surgeon.',
          'An empty uterus with a positive test does not exclude an ectopic pregnancy; check Rh status and follow up.',
        ],
      },
      // 5.2 ─ pre-eclampsia, eclampsia and HELLP
      {
        id: `${EMERG}.hypertensive-disorders`,
        title: 'Pre-eclampsia, eclampsia and HELLP syndrome',
        objectives: [
          'Define pre-eclampsia and list its severe features.',
          'Describe first care of an eclamptic seizure, including the role of magnesium sulfate.',
          'Recognize HELLP syndrome from symptoms and laboratory results.',
          'Explain why birth is the definitive treatment and why the disease can still appear after birth.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'A disease of the placenta that affects every organ',
            body: [
              "[[cond.pre-eclampsia|Pre-eclampsia]] is new high blood pressure after 20 weeks of pregnancy with protein in the urine or signs of organ damage. It is thought to start with abnormal development of the placenta, which releases factors that damage the lining of maternal blood vessels.",
              "Because the vessel lining is affected everywhere, it can involve the brain, liver, kidneys, blood, lungs and the fetus (poor growth, [[cond.placental-abruption|placental abruption]]).",
              "High blood pressure in pregnancy is usually defined as 140/90 mmHg or more; 160/110 mmHg or more on repeat measurement is severe-range and needs treatment promptly.",
            ],
          },
          {
            title: 'Severe features',
            body: [
              "Severe-range blood pressure; a new, persistent [[find.headache|headache]]; visual disturbance; pain in the upper right abdomen or epigastrium; breathlessness from [[cond.pulmonary-edema|pulmonary edema]]; falling platelets; rising liver enzymes or creatinine.",
              "Brisk reflexes and swelling are common but are not reliable markers on their own; swelling is normal in many pregnancies.",
              "[[cond.hellp-syndrome|HELLP syndrome]] is hemolysis, elevated liver enzymes and low platelets. It can present with epigastric pain and nausea and be mistaken for a stomach upset; blood pressure may be only mildly raised. Bloods include a [[panel.cbc|full blood count]], [[panel.liver|liver tests]], [[lab.ldh|LDH]] and creatinine.",
            ],
          },
          {
            title: 'Eclampsia: seizures',
            body: [
              "[[cond.eclampsia|Eclampsia]] is a seizure in a patient with pre-eclampsia (sometimes the first sign). Seizures can occur before, during or after birth.",
              "First care: protect from injury, place in the left lateral position, maintain the airway and give oxygen, call for help. Do not put anything in the mouth.",
              "[[magnesium-sulfate|Magnesium sulfate]] is the first-line drug to stop and prevent eclamptic seizures; it is more effective for eclampsia than standard antiseizure drugs. Doses and monitoring follow the protocol.",
              "On magnesium, check reflexes, breathing rate and urine output: loss of the knee jerk is an early sign of toxicity, and the antidote (calcium gluconate) should be at hand.",
            ],
          },
          {
            title: 'Treatment and timing',
            body: [
              "Severe-range blood pressure is lowered promptly to reduce the risk of stroke, with drugs such as [[labetalol|labetalol]], oral nifedipine or hydralazine per protocol ([[cond.intracerebral-hemorrhage|intracerebral hemorrhage]] is among the most feared complications).",
              "Birth of the baby and placenta is the only cure. The timing balances the parent's safety against fetal maturity; severe disease usually means birth after stabilization.",
              "The disease can worsen or first appear in the days after birth; blood pressure checks continue after discharge.",
              "Low-dose aspirin started in pregnancy is recommended for people at high risk to reduce the chance of pre-eclampsia, as decided at antenatal care.",
            ],
          },
        ],
        activity: {
          id: 'tool.pregnancy-timeline',
          prompt:
            'Find the markers for pre-eclampsia and HELLP syndrome on the timeline. Note the earliest week they can appear and check whether the markers extend into the postpartum weeks.',
        },
        checks: [
          check(`${EMERG}.hypertensive-disorders`, 1, 'Hypertension in pregnancy', 'decision', 2,
            'A patient at 35 weeks has a generalized seizure that stops after 90 seconds. Which drug is first-line to prevent further seizures?',
            [
              'A benzodiazepine as the only treatment',
              'Magnesium sulfate',
              'Phenytoin',
              'Oxytocin',
            ],
            1,
            'Magnesium sulfate is first-line for eclampsia and better than standard antiseizure drugs at preventing recurrence. A benzodiazepine may be used for a prolonged seizure while magnesium is prepared, per protocol.',
            ['cond.eclampsia', 'magnesium-sulfate'], [PREECLAMPSIA, WILLIAMS]),
          check(`${EMERG}.hypertensive-disorders`, 2, 'Hypertension in pregnancy', 'interpretation', 3,
            'At 33 weeks a patient has epigastric pain and nausea. Blood pressure is 146/94 mmHg. Platelets are low, liver enzymes are raised and LDH is high. What is the most likely diagnosis?',
            [
              'Gastroesophageal reflux of pregnancy',
              'Acute cholecystitis',
              'Hyperemesis gravidarum',
              'HELLP syndrome',
            ],
            3,
            'Hemolysis (high LDH), raised liver enzymes and low platelets in late pregnancy point to HELLP syndrome, which can occur with only mildly raised blood pressure. Reflux and gallbladder disease do not explain the blood results.',
            ['cond.hellp-syndrome', 'lab.ldh', 'find.thrombocytopenia'], [PREECLAMPSIA, WILLIAMS]),
          check(`${EMERG}.hypertensive-disorders`, 3, 'Hypertension in pregnancy', 'safety', 2,
            'A patient receiving magnesium sulfate for severe pre-eclampsia has lost her knee reflexes and her breathing rate is falling. What does this suggest?',
            [
              'Magnesium toxicity: stop the infusion, support breathing and call for help (calcium gluconate is the antidote)',
              'The pre-eclampsia is improving',
              'She needs a higher dose of magnesium',
              'This is normal sleepiness after a seizure',
            ],
            0,
            'Loss of deep tendon reflexes comes before respiratory depression in magnesium toxicity; stop the infusion, support breathing, call for help and follow the protocol for calcium gluconate.',
            ['magnesium-sulfate', 'cond.pre-eclampsia', 'lab.magnesium'], [PREECLAMPSIA]),
        ],
        summary: [
          'Pre-eclampsia is new hypertension after 20 weeks with proteinuria or organ involvement; know the severe features.',
          'Eclampsia: protect, left lateral, airway, oxygen, help and magnesium sulfate; watch reflexes and breathing on magnesium.',
          'HELLP can look like indigestion; birth is the cure, and disease can appear after birth.',
        ],
      },
      // 5.3 ─ abruption and previa
      {
        id: `${EMERG}.late-pregnancy-bleeding`,
        title: 'Bleeding in late pregnancy: abruption and previa',
        objectives: [
          'Distinguish the typical presentation of placental abruption from placenta previa.',
          'Explain why a digital vaginal examination is avoided until previa is excluded.',
          'Describe first care of bleeding in late pregnancy, including fetal assessment and Rh status.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Two placental causes',
            body: [
              "[[cond.placental-abruption|Placental abruption]] is separation of a normally sited placenta before birth. Bleeding happens behind the placenta: classically painful, with a hard, tender uterus and contractions. Blood may stay hidden behind the placenta, so visible loss can underestimate the bleeding.",
              "[[cond.placenta-previa|Placenta previa]] is a placenta lying over or near the cervix. Bleeding is classically painless and bright red, often recurrent, and the uterus is soft.",
              "These are the classic patterns; real presentations overlap. Other causes of [[find.bleeding-in-pregnancy|bleeding in pregnancy]] include a show at the start of labor, uterine rupture (especially after a previous cesarean) and cervical causes.",
            ],
          },
          {
            title: 'Why abruption is dangerous',
            body: [
              "Abruption cuts the fetus's oxygen supply: the fetal heart rate trace may show abnormal patterns or the baby may die ([[find.fetal-heart-rate-patterns|fetal heart rate patterns]]).",
              "Large abruptions release tissue factor into the maternal circulation and can trigger [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]] (DIC), with falling [[lab.fibrinogen|fibrinogen]] and platelets.",
              "Risk factors include hypertension and [[cond.pre-eclampsia|pre-eclampsia]], abdominal trauma, smoking and cocaine use; many patients have none.",
            ],
          },
          {
            title: 'First care',
            body: [
              "Left uterine displacement ([[proc.positioning-in-late-pregnancy|positioning in late pregnancy]]), large-bore IV access, blood for full blood count, clotting, fibrinogen and type and crossmatch, and early help from obstetrics, anesthesia and the blood bank.",
              "No digital vaginal examination until ultrasound has excluded previa: a finger in the cervix can provoke torrential bleeding from a low placenta. A gentle speculum examination by an experienced clinician may be done.",
              "Assess the fetus: heart rate and, where available, continuous monitoring ([[proc.fetal-heart-monitoring|fetal heart monitoring]]). Check the Rh group; Rh-negative patients are offered [[drug.anti-d-immunoglobulin|anti-D immunoglobulin]].",
              "Severe bleeding or fetal compromise usually means urgent birth, often by [[proc.cesarean-birth|cesarean]], with blood products guided by the clinical picture and tests ([[proc.massive-transfusion|massive transfusion]]).",
            ],
          },
          {
            title: 'Prehospital points',
            body: [
              "Estimate visible loss but remember it may be the smaller part. Treat signs of shock early, keep the patient warm, displace the uterus and transport to a hospital with obstetric and blood bank services, with a pre-alert.",
              "After any abdominal trauma in late pregnancy, even minor, the patient needs obstetric assessment because abruption can develop without much early pain.",
            ],
          },
        ],
        activity: {
          id: 'tool.fetal-monitoring-trainer',
          prompt:
            'Generate strips with late decelerations, then with a prolonged deceleration. Describe each one, and read the explanation of why reduced placental blood flow produces the late pattern.',
        },
        checks: [
          check(`${EMERG}.late-pregnancy-bleeding`, 1, 'Late pregnancy bleeding', 'interpretation', 2,
            'At 34 weeks a patient has sudden constant abdominal pain, a small amount of dark bleeding and a hard, tender uterus. Which diagnosis fits best?',
            [
              'Placenta previa',
              'Normal labor',
              'Placental abruption',
              'Cervical ectropion',
            ],
            2,
            'Pain with a hard, tender uterus suggests abruption, and the small visible loss can hide a larger concealed bleed. Previa classically bleeds painlessly with a soft uterus.',
            ['cond.placental-abruption', 'cond.placenta-previa', 'find.bleeding-in-pregnancy'], [WILLIAMS]),
          check(`${EMERG}.late-pregnancy-bleeding`, 2, 'Late pregnancy bleeding', 'safety', 2,
            'A patient at 30 weeks has painless bright red bleeding. Her scan results are unknown. Which action should be avoided?',
            [
              'Checking her pulse and blood pressure',
              'A digital vaginal examination',
              'Placing her with left uterine displacement',
              'Checking her Rh blood group',
            ],
            1,
            'Until ultrasound excludes placenta previa, a digital examination can disrupt a low-lying placenta and cause severe bleeding.',
            ['cond.placenta-previa', 'proc.pelvic-examination'], [WILLIAMS]),
          check(`${EMERG}.late-pregnancy-bleeding`, 3, 'Late pregnancy bleeding', 'recall', 3,
            'Which complication of a large placental abruption explains ongoing bleeding from IV sites and a falling fibrinogen?',
            [
              'Immune thrombocytopenia',
              'Heparin-induced thrombocytopenia',
              'Vitamin K deficiency',
              'Disseminated intravascular coagulation',
            ],
            3,
            'Tissue factor released from the placental bed can trigger DIC, consuming clotting factors, fibrinogen and platelets. Fibrinogen is checked early in obstetric bleeding.',
            ['cond.disseminated-intravascular-coagulation', 'lab.fibrinogen', 'cond.placental-abruption'], [WILLIAMS, PPH]),
        ],
        summary: [
          'Abruption: classically painful, tender hard uterus, concealed bleeding, fetal compromise and DIC.',
          'Previa: classically painless bright red bleeding; no digital vaginal examination until a scan excludes it.',
          'Displace the uterus, IV access, bloods including fibrinogen and crossmatch, fetal assessment, Rh status and early specialist help.',
        ],
      },
      // 5.4 ─ postpartum hemorrhage
      {
        id: `${EMERG}.postpartum-hemorrhage`,
        title: 'Postpartum hemorrhage',
        objectives: [
          'Define postpartum hemorrhage and explain why measured or estimated loss underestimates it.',
          'Use the four Ts (tone, trauma, tissue, thrombin) to find the cause.',
          'Describe the first steps: help, uterine massage, uterotonics, tranexamic acid, fluids and blood.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'What counts as hemorrhage',
            body: [
              "[[cond.postpartum-hemorrhage|Postpartum hemorrhage]] (PPH) is heavy bleeding after birth. A widely used US definition is a cumulative blood loss of 1000 mL or more, or any blood loss with signs of low blood volume, within 24 hours of birth.",
              "Visual estimates usually underestimate loss; weighing pads and measuring collected blood is more accurate. Because pregnancy expands the blood volume, a rising heart rate or falling blood pressure is a late sign ([[phys.maternal-adaptations-to-pregnancy|physiological changes of pregnancy]]).",
              "Most PPH happens in the first hours after birth, but bleeding can start days to weeks later (secondary PPH), often from retained tissue or infection.",
            ],
          },
          {
            title: 'The four Ts',
            body: [
              "Tone: a soft uterus that does not contract (uterine atony) is the most common cause. A long labor, overdistended uterus (twins, a large baby, excess fluid), infection and some drugs make it more likely.",
              "Trauma: tears of the perineum, vagina or cervix, uterine rupture or inversion. Suspect it when bleeding continues with a firm uterus.",
              "Tissue: retained placenta or fragments stop the uterus contracting properly; inspect the placenta.",
              "Thrombin: clotting problems, from pre-existing disorders such as [[cond.von-willebrand-disease|von Willebrand disease]] or acquired ones such as [[cond.disseminated-intravascular-coagulation|DIC]] after abruption or massive bleeding.",
            ],
          },
          {
            title: 'First steps, in parallel',
            body: [
              "Call for help early and say \"postpartum hemorrhage\" so the right team comes. Assess airway, breathing and circulation; two large-bore IV lines; bloods for full blood count, clotting, [[lab.fibrinogen|fibrinogen]] and crossmatch.",
              "Feel the uterus. If soft, rub it firmly ([[proc.uterine-massage|uterine massage]]) to make it contract; empty the bladder, since a full bladder stops the uterus contracting. If bleeding continues, trained staff may use [[proc.uterine-massage|bimanual compression]].",
              "Uterotonic drugs: [[drug.oxytocin|oxytocin]] is first-line. Others include ergot alkaloids, carboprost and [[drug.misoprostol|misoprostol]]; each has cautions (ergots are avoided with high blood pressure, carboprost with asthma). Doses follow the protocol.",
              "[[drug.tranexamic-acid|Tranexamic acid]], which slows clot breakdown, is recommended for PPH by current guidance and works best given early after bleeding starts; follow local protocol.",
              "Warm IV fluids while blood is prepared, then blood products; ongoing heavy bleeding activates the [[proc.massive-transfusion|massive transfusion]] protocol. A low fibrinogen early in PPH is a warning of severe bleeding.",
            ],
          },
          {
            title: 'When first steps fail',
            body: [
              "Options include a uterine balloon to compress the bleeding site, repair of tears in theater, removal of retained tissue, interventional radiology to block the uterine arteries, compression sutures and, as a last resort, hysterectomy.",
              "Prehospital: massage the uterus, keep the newborn skin to skin and encourage breastfeeding if possible (it releases oxytocin), give uterotonics where protocols allow, keep the patient warm and transport with a pre-alert.",
            ],
          },
        ],
        checks: [
          check(`${EMERG}.postpartum-hemorrhage`, 1, 'Postpartum hemorrhage', 'recall', 1,
            'What is the most common cause of postpartum hemorrhage?',
            [
              'A tear of the cervix',
              'A clotting disorder',
              'Uterine atony (a uterus that does not contract)',
              'Retained placenta',
            ],
            2,
            'Atony is the most common cause, which is why feeling and massaging the uterus and giving a uterotonic are the first steps. The other Ts are checked in parallel, especially when the uterus is firm.',
            ['cond.postpartum-hemorrhage', 'proc.uterine-massage'], [PPH, WHO_PPH]),
          check(`${EMERG}.postpartum-hemorrhage`, 2, 'Postpartum hemorrhage', 'decision', 2,
            'Fifteen minutes after birth, a patient is bleeding heavily and the uterus feels soft and high. Help has been called. What is the best next action?',
            [
              'Rub the uterus firmly to make it contract and give a uterotonic per protocol',
              'Wait 30 minutes to see if the bleeding settles',
              'Pull on the cord to remove the uterus contents',
              'Lay her flat with the legs raised and do nothing else until help arrives',
            ],
            0,
            'A soft uterus means atony; massage and a uterotonic such as oxytocin treat it directly. Traction on the cord risks inversion, and waiting allows ongoing loss.',
            ['proc.uterine-massage', 'drug.oxytocin', 'cond.postpartum-hemorrhage'], [PPH, WHO_PPH]),
          check(`${EMERG}.postpartum-hemorrhage`, 3, 'Postpartum hemorrhage', 'interpretation', 2,
            'After a vaginal birth bleeding continues although the uterus is firm and well contracted. Which cause should be looked for first?',
            [
              'Uterine atony',
              'Lack of oxytocin',
              'A full bladder',
              'Trauma: a tear of the genital tract',
            ],
            3,
            'Ongoing bleeding with a firm uterus points away from atony and toward trauma; the genital tract is examined for tears, and retained tissue and clotting are considered.',
            ['cond.postpartum-hemorrhage'], [PPH]),
        ],
        summary: [
          'PPH is often underestimated; heart rate and blood pressure change late.',
          'Tone, trauma, tissue, thrombin: atony is the most common cause.',
          'Call for help, rub the uterus, uterotonic, early tranexamic acid, blood and fibrinogen; escalate when first steps fail.',
        ],
      },
      // 5.5 ─ shoulder dystocia and cord prolapse
      {
        id: `${EMERG}.dystocia-and-cord-prolapse`,
        title: 'Shoulder dystocia and cord prolapse',
        objectives: [
          'Recognize shoulder dystocia and describe the first maneuvers.',
          'Explain why traction on the head and fundal pressure are avoided.',
          'Recognize umbilical cord prolapse and describe how to keep pressure off the cord until birth.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Shoulder dystocia',
            body: [
              "In [[cond.shoulder-dystocia|shoulder dystocia]] the head is born but the front shoulder catches behind the pubic bone and the body does not follow with gentle downward guidance. The head may pull back tightly against the perineum (the \"turtle sign\").",
              "Risk factors include a large baby, diabetes in pregnancy ([[cond.gestational-diabetes|gestational diabetes]]) and a previous shoulder dystocia, but most cases are not predictable.",
              "The baby cannot breathe effectively while the chest is trapped and the cord is compressed, so time matters.",
            ],
          },
          {
            title: 'First maneuvers',
            body: [
              "Call for help (including someone to care for the newborn) and note the time the head was born. Stop the patient pushing while you reposition.",
              "McRoberts maneuver: lie the patient flat and flex the thighs hard back toward the abdomen. This flattens the angle of the pelvis and frees many shoulders.",
              "Suprapubic pressure: an assistant presses just above the pubic bone, on the side of the baby's back, to push the front shoulder down and toward the baby's chest.",
              "If these fail, trained clinicians use internal maneuvers or deliver the posterior arm ([[proc.vaginal-birth|assisting a vaginal birth]]). Prepare for [[proc.neonatal-resuscitation|neonatal resuscitation]] and for [[cond.postpartum-hemorrhage|postpartum hemorrhage]].",
              "Avoid: pulling hard on the head (risk of brachial plexus injury to the baby) and pressing on the top of the uterus (fundal pressure), which jams the shoulder harder.",
            ],
          },
          {
            title: 'Umbilical cord prolapse',
            body: [
              "In [[cond.cord-prolapse|cord prolapse]] the cord slips below the presenting part after the membranes rupture. The baby's head or bottom then compresses it and cuts off the fetal blood supply; the fetal heart rate typically drops ([[find.fetal-heart-rate-patterns|fetal heart rate patterns]]).",
              "It is more likely when the presenting part does not fill the pelvis: breech or transverse lie, preterm birth, a second twin or excess amniotic fluid.",
              "Suspect it if the cord is seen or felt at the vaginal opening, or if the fetal heart rate falls sharply just after the waters break.",
            ],
          },
          {
            title: 'Keeping pressure off the cord',
            body: [
              "Call for help and prepare for an emergency birth, usually by [[proc.cesarean-birth|cesarean]] unless vaginal birth is imminent.",
              "Lift the presenting part off the cord with a gloved hand in the vagina and keep it there until birth. Position the patient knees-to-chest or lying on her side with the hips raised so gravity helps.",
              "Handle the cord as little as possible: handling and cold make its vessels go into spasm. If it is outside the vagina, cover it with warm, moist dressings; do not try to push it back in.",
              "Prehospital: keep the hand in place and the hips raised during transport, with a pre-alert to an obstetric unit.",
            ],
          },
        ],
        checks: [
          check(`${EMERG}.dystocia-and-cord-prolapse`, 1, 'Birth emergencies', 'decision', 2,
            "The baby's head is born but the body does not follow with the next contraction and gentle guidance. Help has been called. What is the first maneuver?",
            [
              'Pull firmly on the head',
              'Push hard on the top of the uterus',
              'Flex the patient\'s thighs back toward her abdomen (McRoberts) with suprapubic pressure',
              'Ask the patient to push as hard as possible without changing position',
            ],
            2,
            'McRoberts with suprapubic pressure resolves many shoulder dystocias. Hard traction on the head risks brachial plexus injury, and fundal pressure drives the shoulder further against the pubic bone.',
            ['cond.shoulder-dystocia', 'proc.vaginal-birth'], [DYSTOCIA, WILLIAMS]),
          check(`${EMERG}.dystocia-and-cord-prolapse`, 2, 'Birth emergencies', 'decision', 2,
            'At 37 weeks, after her waters break, a patient says she can feel something at the vaginal opening. You see a loop of cord. What is the immediate priority?',
            [
              'Push the cord back into the vagina',
              'Relieve pressure on the cord by lifting the presenting part and positioning her knees-to-chest or with the hips raised, and call for help',
              'Clamp and cut the cord',
              'Ask her to push so that the baby is born quickly',
            ],
            1,
            'The aim is to keep the presenting part off the cord until an emergency birth. Pushing the cord back or handling it causes vessel spasm; clamping it would cut off the baby\'s blood supply.',
            ['cond.cord-prolapse'], [WILLIAMS]),
          check(`${EMERG}.dystocia-and-cord-prolapse`, 3, 'Birth emergencies', 'recall', 1,
            'Which situation makes umbilical cord prolapse more likely?',
            [
              'A breech presentation with ruptured membranes',
              'A head-first baby whose head is engaged deep in the pelvis',
              'Intact membranes at term',
              'A previous vaginal birth',
            ],
            0,
            'When the presenting part does not fill the pelvis, as with breech or transverse lie, the cord can slip past it once the membranes rupture. An engaged head and intact membranes make prolapse unlikely.',
            ['cond.cord-prolapse'], [WILLIAMS]),
        ],
        summary: [
          'Shoulder dystocia: help, note the time, McRoberts and suprapubic pressure; no hard traction, no fundal pressure.',
          'Cord prolapse: lift the presenting part, knees-to-chest or hips raised, minimal handling, emergency birth.',
          'Prepare for newborn resuscitation and postpartum hemorrhage after both.',
        ],
      },
      // 5.6 ─ testicular and ovarian torsion
      {
        id: `${EMERG}.torsion`,
        title: 'Testicular and ovarian torsion',
        objectives: [
          'Explain why torsion is a time-critical emergency for the organ.',
          'Recognize the typical presentation of testicular and of ovarian torsion.',
          'Explain why a normal ultrasound blood flow does not exclude torsion and why surgery should not wait when the picture is clear.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Twisting cuts the blood supply',
            body: [
              "Torsion is twisting of an organ on its blood supply. Veins are squeezed first, so the organ swells; then arterial flow stops and the tissue dies. The longer the twist lasts, the less likely the organ can be saved.",
              "Both are surgical emergencies. Pain relief, nil by mouth and early referral are the first steps.",
            ],
          },
          {
            title: 'Testicular torsion',
            body: [
              "[[cond.testicular-torsion|Testicular torsion]] is most common in adolescents and in newborns. The [[anat.testes|testis]] twists on the [[anat.scrotum-and-spermatic-cord|spermatic cord]].",
              "Typical picture: sudden severe pain in one testis, often with nausea and vomiting, sometimes felt in the lower abdomen. The testis may sit high with a horizontal lie, and the cremasteric reflex (the testis lifting when the inner thigh is stroked) is often absent ([[find.scrotal-pain|acute scrotal pain]]).",
              "Teenagers may be embarrassed and report only abdominal pain: examine the scrotum in any boy or young man with lower abdominal pain ([[proc.testicular-examination|testicular examination]]).",
              "When the history and examination are typical, the patient goes to surgery without waiting for imaging. [[proc.scrotal-ultrasound|Scrotal ultrasound]] helps when the picture is unclear but must not delay surgery. At operation both testes are usually fixed to prevent future torsion.",
              "The main differential is [[cond.epididymitis|epididymitis]], which usually develops more gradually, often with urinary symptoms or fever, but the two can be hard to separate.",
            ],
          },
          {
            title: 'Ovarian torsion',
            body: [
              "[[cond.ovarian-torsion|Ovarian torsion]] usually involves an [[anat.ovaries|ovary]] enlarged by a cyst or mass ([[cond.ovarian-cysts|ovarian cysts]]), which makes it heavier and likelier to twist. It also occurs in pregnancy and after fertility treatment.",
              "Typical picture: sudden one-sided pelvic pain, often with nausea and vomiting; the pain may come and go if the ovary twists and untwists ([[find.pelvic-pain|acute pelvic pain]]).",
              "[[proc.pelvic-ultrasound|Pelvic ultrasound]] often shows an enlarged ovary, but Doppler blood flow can look normal in confirmed torsion, so a normal flow does not exclude it. The diagnosis is confirmed at laparoscopy, where the ovary can usually be untwisted and kept.",
              "Do a pregnancy test: [[cond.ectopic-pregnancy|ectopic pregnancy]] is a key differential, along with [[cond.appendicitis|appendicitis]] and a ruptured cyst.",
            ],
          },
        ],
        checks: [
          check(`${EMERG}.torsion`, 1, 'Torsion', 'decision', 2,
            'A 14-year-old has had sudden severe left testicular pain for two hours, with vomiting. The left testis is high and very tender and the cremasteric reflex is absent. What is the best next step?',
            [
              'Arrange an ultrasound for the next morning',
              'Treat with antibiotics for epididymitis',
              'Send him home with pain relief and advise scrotal support',
              'Urgent surgical referral for exploration without waiting for imaging',
            ],
            3,
            'This is the typical picture of testicular torsion. The chance of saving the testis falls with time, so surgery should not wait for imaging when the clinical picture is clear.',
            ['cond.testicular-torsion', 'find.scrotal-pain', 'proc.scrotal-ultrasound'], [OPENSTAX]),
          check(`${EMERG}.torsion`, 2, 'Torsion', 'interpretation', 3,
            'A patient with sudden right pelvic pain and vomiting has an enlarged right ovary with a cyst on ultrasound, but Doppler shows blood flow to the ovary. What is the correct interpretation?',
            [
              'Blood flow on Doppler excludes ovarian torsion',
              'Ovarian torsion is still possible; normal flow does not exclude it',
              'The cyst is the only problem and needs no follow-up',
              'Torsion can only be diagnosed by CT',
            ],
            1,
            'Doppler flow can be preserved in confirmed ovarian torsion, especially with partial or intermittent twisting. When the clinical picture fits, the gynecology team considers laparoscopy.',
            ['cond.ovarian-torsion', 'proc.pelvic-ultrasound', 'cond.ovarian-cysts'], [OPENSTAX]),
          check(`${EMERG}.torsion`, 3, 'Torsion', 'safety', 1,
            'A 16-year-old boy has lower abdominal pain and vomiting. What should the examination include?',
            [
              'An examination of the scrotum and testes',
              'Only the abdomen, since he did not mention the scrotum',
              'Nothing until blood tests are back',
              'A rectal examination only',
            ],
            0,
            'Testicular torsion can present as abdominal pain, and adolescents may not mention scrotal symptoms. Missing it can cost the testis.',
            ['cond.testicular-torsion', 'proc.testicular-examination'], [OPENSTAX]),
        ],
        summary: [
          'Torsion twists the blood supply: organ survival depends on time.',
          'Testicular torsion: sudden severe pain, high testis, absent cremasteric reflex; to surgery without waiting for imaging when typical.',
          'Ovarian torsion: sudden one-sided pain with an enlarged ovary; normal Doppler flow does not exclude it; always test for pregnancy.',
        ],
      },
    ],
  },

  // ─── Course 6: Reproduction and the rest of the body ──────────────────────
  {
    id: INTEG,
    system: 'reproductive',
    title: 'Reproduction and the rest of the body',
    summary:
      'Connect pregnancy and the reproductive hormones to the other body systems: how resuscitation and trauma care change in pregnancy, how heart, lung, kidney, blood, glucose and thyroid disease interact with pregnancy, how medicines are chosen, and how sex hormones shape bone and cardiovascular health across life.',
    audience:
      'Paramedics, nurses, medical students and doctors who have completed the pregnancy and birth course and know the basics of the other systems. It teaches principles and when to involve specialists, not individual treatment plans.',
    level: 'advanced',
    prerequisites: [PREG, EMERG],
    sources: [WILLIAMS, AHA, ATLS, ADA, HYPERTHYROID, HYPOTHYROID, PREECLAMPSIA, PPH, MEC, MHT, OSTEO, PCOS],
    review: 'draft',
    lessons: [
      // 6.1 ─ resuscitation and trauma in pregnancy
      {
        id: `${INTEG}.resuscitation-and-trauma`,
        title: 'Resuscitation and trauma in pregnancy: what changes',
        objectives: [
          'Explain how the physiology of pregnancy changes airway, breathing and circulation care.',
          'Describe the additions to cardiac arrest care in late pregnancy, including left uterine displacement and resuscitative birth.',
          'Explain why the best care for the fetus after trauma is resuscitation of the pregnant patient, and why minor trauma still needs obstetric assessment.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'Why the ABCs change',
            body: [
              "Airway: swelling of the airway lining and a higher risk of reflux and [[cond.aspiration|aspiration]] make intubation harder; [[rapid-sequence-intubation|tracheal intubation]] in late pregnancy should be done by the most experienced person available.",
              "Breathing: a smaller oxygen reserve and higher oxygen use mean saturation falls fast during apnea, so preoxygenate well and avoid long attempts ([[phys.lung-volumes|lung volumes]]).",
              "Circulation: after about 20 weeks, or when the top of the uterus reaches the umbilicus, lying flat compresses the vena cava. Use manual [[proc.positioning-in-late-pregnancy|left uterine displacement]] during CPR and on any stretcher or board.",
              "Hidden bleeding: the expanded blood volume can mask major loss until late ([[phys.maternal-adaptations-to-pregnancy|physiological changes of pregnancy]]).",
            ],
          },
          {
            title: 'Cardiac arrest in pregnancy',
            body: [
              "Standard high-quality CPR and [[defibrillation|defibrillation]] apply; energy levels are unchanged. Add continuous manual left uterine displacement and call the obstetric and newborn teams immediately.",
              "Remove or detach fetal monitors before shocks, but do not delay resuscitation to do so.",
              "When the uterus is at or above the umbilicus and there is no return of circulation within a few minutes, guidelines advise resuscitative birth (perimortem cesarean, resuscitative hysterotomy) in the place of arrest, aiming to deliver within about 5 minutes of the arrest. Emptying the uterus relieves aortocaval compression and can help the parent's resuscitation.",
              "Look for pregnancy-related causes as well as the usual ones: bleeding, [[magnesium-sulfate|magnesium]] toxicity, [[pulmonary-embolism|pulmonary embolism]], pre-eclampsia and eclampsia, cardiac disease, sepsis and complications of anesthesia.",
            ],
          },
          {
            title: 'Trauma in pregnancy',
            body: [
              "Resuscitate the pregnant patient first: the fetus depends entirely on the parent's circulation, and fetal distress can be the first sign of maternal shock ([[cond.hemorrhagic-shock|hemorrhagic shock]]).",
              "Needed imaging should not be withheld because of pregnancy; the radiation from most single diagnostic studies is low, and missing an injury is the bigger risk.",
              "After abdominal trauma, even minor, assess for [[cond.placental-abruption|placental abruption]] with a period of fetal heart rate and contraction monitoring as local protocols advise ([[proc.fetal-heart-monitoring|fetal heart monitoring]]).",
              "Rh-negative patients may need [[drug.anti-d-immunoglobulin|anti-D immunoglobulin]] after trauma because fetal blood can enter the maternal circulation.",
              "Consider intimate partner violence: it may begin or worsen in pregnancy. Ask privately and know the local referral route.",
            ],
          },
        ],
        activity: {
          id: 'tool.pregnancy-timeline',
          prompt:
            'Move to 20 weeks and then to term. Tap the blood pressure trend and the respiratory changes and explain, in one sentence each, why uterine displacement and early airway planning matter at each point.',
        },
        checks: [
          check(`${INTEG}.resuscitation-and-trauma`, 1, 'Resuscitation in pregnancy', 'decision', 2,
            'A patient at 34 weeks is in cardiac arrest. CPR is under way. What is added to standard resuscitation?',
            [
              'Lower defibrillation energy',
              'Hand position low on the abdomen for compressions',
              'Continuous manual left uterine displacement and an immediate call for the obstetric and newborn teams',
              'Delaying defibrillation until fetal monitors are removed and the baby is assessed',
            ],
            2,
            'Displacing the uterus relieves aortocaval compression so that compressions produce flow, and the teams are needed for a possible resuscitative birth. Defibrillation energy is unchanged and must not be delayed.',
            ['proc.positioning-in-late-pregnancy', 'defibrillation'], [AHA, WILLIAMS]),
          check(`${INTEG}.resuscitation-and-trauma`, 2, 'Resuscitation in pregnancy', 'interpretation', 3,
            'Why do guidelines advise resuscitative birth within minutes when a pregnant patient with a uterus at or above the umbilicus does not respond to CPR?',
            [
              'Because the fetus is always viable at that size',
              'Because emptying the uterus relieves aortocaval compression and can improve the parent\'s resuscitation',
              'Because CPR is not effective at all in pregnancy',
              'Because defibrillation cannot be used until the baby is born',
            ],
            1,
            'The main reason is to help the parent: removing the compressing uterus improves venous return and the effect of CPR. Fetal survival is a second possible benefit, depending on gestation.',
            ['proc.cesarean-birth', 'proc.positioning-in-late-pregnancy'], [AHA, WILLIAMS]),
          check(`${INTEG}.resuscitation-and-trauma`, 3, 'Trauma in pregnancy', 'safety', 2,
            'A patient at 28 weeks was a restrained driver in a low-speed collision. She feels well and has no visible injury. What is the appropriate plan?',
            [
              'Discharge at the scene, since there is no injury',
              'Ultrasound of the abdomen only, then discharge',
              'Advise her to rest and come back if she feels unwell next week',
              'Obstetric assessment with a period of fetal and contraction monitoring',
            ],
            3,
            'Placental abruption can follow minor trauma with few early symptoms, so a period of monitoring is advised. Ultrasound does not reliably exclude abruption.',
            ['cond.placental-abruption', 'proc.fetal-heart-monitoring'], [ATLS, WILLIAMS]),
        ],
        summary: [
          'Late pregnancy: hard airway, fast desaturation, aortocaval compression and hidden bleeding.',
          'Cardiac arrest: standard CPR and shocks plus manual uterine displacement, early teams and resuscitative birth within minutes if no response.',
          'In trauma, resuscitate the parent first and monitor for abruption even after minor injury; consider anti-D and safety at home.',
        ],
      },
      // 6.2 ─ heart, lungs, kidneys and blood
      {
        id: `${INTEG}.organ-systems-in-pregnancy`,
        title: 'Pregnancy and the heart, lungs, kidneys and blood',
        objectives: [
          'Explain why existing heart disease can worsen during pregnancy and in the days after birth.',
          'Distinguish normal breathlessness of pregnancy from features that suggest disease.',
          'Interpret kidney and blood results against pregnancy values and recognize when they are abnormal.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'The heart under load',
            body: [
              "Pregnancy raises cardiac output and blood volume, and labor and the hours after birth add sudden shifts of blood back into the circulation ([[phys.maternal-adaptations-to-pregnancy|physiological changes of pregnancy]]).",
              "A heart that copes at rest may fail under this load. Narrowed valves such as [[mitral-stenosis|mitral stenosis]] are poorly tolerated because the faster heart rate shortens filling time; [[hfref|reduced ejection fraction]] can worsen.",
              "Peripartum cardiomyopathy is a weakening of the heart muscle in late pregnancy or the months after birth, similar to [[dilated-cardiomyopathy|dilated cardiomyopathy]]. Suspect it with breathlessness lying flat, swelling and a fast heart rate that seem out of proportion.",
              "Pregnant patients with known heart disease are managed by a joint cardiology and obstetric team, with a plan for birth.",
            ],
          },
          {
            title: 'Breathing',
            body: [
              "Many healthy pregnant people feel breathless, driven by progesterone and a higher minute ventilation; it comes on gradually and does not limit normal activity ([[find.dyspnea|breathlessness]]).",
              "Sudden breathlessness, chest pain, low oxygen saturation, a fast breathing rate or coughing blood is not normal pregnancy: consider [[pulmonary-embolism|pulmonary embolism]], [[cond.pulmonary-edema|pulmonary edema]] (including from pre-eclampsia), [[cond.pneumonia|pneumonia]] and [[cond.asthma|asthma]].",
              "Arterial carbon dioxide is normally lower in pregnancy, so a value in the non-pregnant normal range can mean tiring ([[panel.abg|arterial blood gas]]).",
              "Asthma should be treated as usual in pregnancy: poorly controlled asthma is a greater risk to the fetus than the standard inhaled treatments.",
            ],
          },
          {
            title: 'Kidneys and urinary tract',
            body: [
              "[[phys.glomerular-filtration|Glomerular filtration]] rises, so [[lab.creatinine|creatinine]] is normally lower; a \"normal\" adult value may mean impaired function in pregnancy ([[cond.acute-kidney-injury|acute kidney injury]]).",
              "Hormones relax the ureters and the uterus presses on them, so urine flows more slowly; bacteria in the urine more often lead to [[cond.pyelonephritis|pyelonephritis]], which can trigger preterm labor and sepsis. Screening and treating bacteria in the urine in pregnancy are routine.",
              "Protein in the urine after 20 weeks with high blood pressure suggests [[cond.pre-eclampsia|pre-eclampsia]] ([[lab.urinalysis|urinalysis]]).",
            ],
          },
          {
            title: 'Blood',
            body: [
              "Hemoglobin is diluted and white cell counts rise; platelets often fall slightly (gestational thrombocytopenia), but a falling or low platelet count needs a cause: pre-eclampsia, [[cond.hellp-syndrome|HELLP]], [[cond.immune-thrombocytopenia|immune thrombocytopenia]] and others ([[find.thrombocytopenia|thrombocytopenia]]).",
              "[[cond.iron-deficiency-anemia|Iron deficiency]] is the most common true anemia in pregnancy and is worth correcting before birth, when blood loss is expected.",
              "Clotting factors rise: a later lesson in this course takes up thrombosis and bleeding.",
            ],
          },
        ],
        activity: {
          id: 'tool.pregnancy-timeline',
          prompt:
            'Open the maternal track and compare cardiac output and blood volume near term with the first postpartum days. Then tap kidney filtration and hemoglobin dilution and note which laboratory intervals shift.',
        },
        checks: [
          check(`${INTEG}.organ-systems-in-pregnancy`, 1, 'Heart and lungs in pregnancy', 'interpretation', 2,
            'Why is mitral stenosis poorly tolerated in pregnancy?',
            [
              'Blood volume falls, so the left ventricle is underfilled',
              'Progesterone narrows the mitral valve',
              'The higher heart rate and blood volume shorten filling time and raise left atrial pressure, which can cause pulmonary edema',
              'The fetus compresses the left atrium',
            ],
            2,
            'Flow across a narrowed valve needs time; a faster heart rate and larger volume raise left atrial pressure and can cause pulmonary edema, often in the second or third trimester or around birth.',
            ['mitral-stenosis', 'phys.maternal-adaptations-to-pregnancy', 'cond.pulmonary-edema'], [WILLIAMS]),
          check(`${INTEG}.organ-systems-in-pregnancy`, 2, 'Kidneys in pregnancy', 'interpretation', 3,
            'At 30 weeks a patient has a creatinine that would be normal for a non-pregnant adult. How should this be interpreted?',
            [
              'It is reassuring and needs no further thought',
              'It may reflect impaired kidney function, because creatinine is normally lower in pregnancy',
              'It proves pre-eclampsia',
              'Creatinine cannot be measured in pregnancy',
            ],
            1,
            'Filtration rises in pregnancy, lowering creatinine; a value in the non-pregnant normal range can therefore be abnormal and needs context, such as blood pressure and urine protein.',
            ['lab.creatinine', 'phys.glomerular-filtration', 'cond.acute-kidney-injury'], [WILLIAMS]),
          check(`${INTEG}.organ-systems-in-pregnancy`, 3, 'Heart and lungs in pregnancy', 'safety', 2,
            'Which feature makes breathlessness in pregnancy unlikely to be physiological?',
            [
              'Sudden onset with chest pain and low oxygen saturation',
              'Gradual onset over weeks',
              'Feeling the need to breathe more deeply at rest',
              'No limitation of normal daily activity',
            ],
            0,
            'Physiological breathlessness is gradual and does not limit activity or lower saturation. Sudden breathlessness with chest pain or hypoxemia needs assessment for pulmonary embolism and other causes.',
            ['find.dyspnea', 'pulmonary-embolism'], [WILLIAMS]),
        ],
        summary: [
          'The extra cardiac load can unmask heart disease, especially around birth; know peripartum cardiomyopathy.',
          'Gradual breathlessness can be normal; sudden breathlessness, chest pain or low saturation is not.',
          'Lower creatinine and carbon dioxide and diluted hemoglobin are normal; read results against pregnancy values.',
        ],
      },
      // 6.3 ─ diabetes and thyroid disease
      {
        id: `${INTEG}.diabetes-and-thyroid`,
        title: 'Diabetes and thyroid disease in pregnancy',
        objectives: [
          'Explain why insulin resistance rises in pregnancy and how gestational diabetes arises.',
          'Describe the risks of high glucose for the parent, the fetus and the newborn.',
          'Explain how pregnancy changes thyroid tests and thyroid hormone needs.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Glucose in pregnancy',
            body: [
              "Placental hormones, including human placental lactogen, make the parent increasingly resistant to insulin in the second half of pregnancy; this directs glucose to the fetus ([[phys.placental-function|placental hormones]], [[phys.insulin-action|insulin action]]).",
              "If the pancreas cannot raise insulin output enough, glucose rises: [[cond.gestational-diabetes|gestational diabetes]]. In the US it is commonly screened for with a glucose challenge or tolerance test around 24–28 weeks ([[proc.oral-glucose-tolerance-test|oral glucose tolerance test]]).",
              "People with pre-existing [[cond.type-1-diabetes|type 1]] or [[cond.type-2-diabetes|type 2 diabetes]] need tight glucose control before conception and in early pregnancy, because high glucose while the organs form raises the risk of birth defects and pregnancy loss ([[lab.hba1c|HbA1c]]).",
            ],
          },
          {
            title: 'Why high glucose matters',
            body: [
              "Glucose crosses the placenta, but insulin does not. The fetus makes its own extra insulin, which drives growth: a large baby, with a higher risk of [[cond.shoulder-dystocia|shoulder dystocia]] and cesarean birth.",
              "After the cord is cut, the newborn's high insulin persists while the glucose supply stops, so newborns of parents with diabetes are checked for low glucose.",
              "Diabetes also raises the risk of [[cond.pre-eclampsia|pre-eclampsia]]. Insulin needs rise through pregnancy and fall sharply after the placenta is delivered, so doses are reviewed immediately after birth ([[drug.insulin|insulin]]).",
              "[[cond.diabetic-ketoacidosis|Diabetic ketoacidosis]] can develop faster and at lower glucose levels in pregnancy and is dangerous for the fetus: check ketones in an unwell pregnant patient with diabetes even when glucose is only moderately raised.",
              "Gestational diabetes usually resolves after birth, but it marks a much higher lifetime risk of type 2 diabetes, so follow-up testing is recommended.",
            ],
          },
          {
            title: 'Thyroid',
            body: [
              "hCG resembles TSH and stimulates the thyroid in the first trimester, so [[lab.tsh|TSH]] is often lower; pregnancy-specific reference intervals should be used ([[panel.thyroid|thyroid tests]], [[phys.thyroid-hormone-physiology|thyroid hormone physiology]]).",
              "The fetus depends on maternal thyroid hormone in early pregnancy. In treated [[cond.hypothyroidism|hypothyroidism]] the [[drug.levothyroxine|levothyroxine]] requirement usually rises, and guidelines advise adjusting the dose as soon as pregnancy is confirmed and checking levels regularly.",
              "[[cond.hyperthyroidism|Hyperthyroidism]] in pregnancy needs specialist care. The choice of [[drug.antithyroid-drugs|antithyroid drug]] differs between the first trimester and later pregnancy because of different fetal risks, and radioactive iodine is not used in pregnancy.",
              "Very high hCG, as in [[cond.hyperemesis-gravidarum|hyperemesis gravidarum]] or twin pregnancy, can cause mild, temporary hyperthyroid results that usually need no antithyroid treatment.",
            ],
          },
        ],
        activity: {
          id: 'tool.glucose-insulin-lab',
          prompt:
            'Run the same meals with normal physiology and then with insulin resistance. Compare how high the insulin trace must rise to bring glucose back, and relate this to the second half of pregnancy and to the fall in insulin needs after the placenta is delivered.',
        },
        checks: [
          check(`${INTEG}.diabetes-and-thyroid`, 1, 'Diabetes in pregnancy', 'interpretation', 2,
            'Why is a newborn of a parent with poorly controlled diabetes at risk of low glucose after birth?',
            [
              'Maternal insulin crosses the placenta and lingers in the baby',
              'The newborn\'s pancreas makes too little insulin',
              'Breast milk contains no glucose',
              'The fetus adapted to high glucose by making extra insulin, which persists after the supply stops',
            ],
            3,
            'Glucose crosses the placenta but insulin does not; the fetus makes extra insulin in response, and this continues after birth when the glucose supply ends.',
            ['cond.gestational-diabetes', 'phys.insulin-action'], [ADA, WILLIAMS]),
          check(`${INTEG}.diabetes-and-thyroid`, 2, 'Thyroid in pregnancy', 'recall', 2,
            'Why is TSH often lower in the first trimester of a healthy pregnancy?',
            [
              'hCG stimulates the thyroid and suppresses TSH',
              'The pituitary shrinks in pregnancy',
              'Iodine is lost in the urine',
              'The fetus produces TSH-blocking antibodies',
            ],
            0,
            'hCG is structurally similar to TSH and stimulates the TSH receptor; free thyroid hormone rises slightly and TSH falls by feedback. Pregnancy-specific intervals avoid misdiagnosis.',
            ['lab.tsh', 'phys.thyroid-hormone-physiology'], [HYPERTHYROID, WILLIAMS]),
          check(`${INTEG}.diabetes-and-thyroid`, 3, 'Diabetes in pregnancy', 'safety', 3,
            'A pregnant patient with type 1 diabetes has vomiting and abdominal pain. Her glucose is only moderately raised. What should be checked?',
            [
              'Nothing further, as DKA needs a very high glucose',
              'Only the fetal heart rate',
              'Blood ketones and acid-base status, because DKA can occur at lower glucose in pregnancy',
              'A thyroid panel only',
            ],
            2,
            'DKA in pregnancy can develop quickly and with less extreme glucose levels, and it endangers the fetus. Ketones and a blood gas are checked early.',
            ['cond.diabetic-ketoacidosis', 'lab.ketones', 'cond.type-1-diabetes'], [ADA, WILLIAMS]),
        ],
        summary: [
          'Placental hormones raise insulin resistance; gestational diabetes appears when insulin output cannot keep up.',
          'High glucose can mean a large baby, newborn hypoglycemia and more pre-eclampsia; DKA can occur at lower glucose in pregnancy.',
          'TSH falls early in pregnancy; levothyroxine needs usually rise; hyperthyroidism needs specialist care.',
        ],
      },
      // 6.4 ─ clotting and bleeding around birth
      {
        id: `${INTEG}.clotting-and-bleeding`,
        title: 'Clotting and bleeding around birth',
        objectives: [
          'Explain why pregnancy and the postpartum weeks are a time of high thrombosis risk.',
          'Describe how venous thromboembolism is assessed and which anticoagulants are used in pregnancy, in principle.',
          'Explain how obstetric bleeding can become a clotting problem, and why fibrinogen matters.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'A protective clotting tendency',
            body: [
              "Pregnancy raises clotting factors and [[lab.fibrinogen|fibrinogen]] and lowers natural anticoagulant activity and clot breakdown ([[phys.coagulation-cascade|coagulation cascade]], [[phys.natural-anticoagulants|natural anticoagulants]]). This limits bleeding when the placenta separates.",
              "The same change, with slower venous flow from the uterus pressing on pelvic veins and vessel injury at birth, completes the [[phys.virchow-triad|Virchow triad]]. The risk of venous thrombosis is raised throughout pregnancy and is highest in the weeks after birth, especially after cesarean birth.",
              "Additional risks include previous thrombosis, [[cond.thrombophilia|thrombophilia]], obesity, immobility, infection, pre-eclampsia and postpartum hemorrhage. Formal risk assessment guides preventive anticoagulation ([[proc.vte-risk-scores|VTE risk scores]], [[proc.vte-prophylaxis|VTE prophylaxis]]).",
            ],
          },
          {
            title: 'Assessing thrombosis in pregnancy',
            body: [
              "[[cond.deep-vein-thrombosis|Deep vein thrombosis]] in pregnancy more often affects the left leg and can involve the pelvic veins, causing buttock, back or abdominal pain as well as [[find.unilateral-leg-swelling|leg swelling]].",
              "[[lab.d-dimer|D-dimer]] rises in normal pregnancy, so a raised value is less useful. Compression ultrasound of the leg is the usual first test ([[proc.dvt-ultrasound|DVT ultrasound]]).",
              "Suspected [[pulmonary-embolism|pulmonary embolism]] still needs imaging. The radiation dose of the usual chest imaging is low compared with the risk of missing a pulmonary embolism; the choice of test is made with the radiology team.",
            ],
          },
          {
            title: 'Anticoagulants in pregnancy, in principle',
            body: [
              "Heparins do not cross the placenta. Low-molecular-weight heparin such as [[enoxaparin|enoxaparin]] is generally preferred for treatment and prevention in pregnancy; unfractionated [[heparin|heparin]] is used when quick reversal may be needed, such as around birth.",
              "[[warfarin|Warfarin]] crosses the placenta and can harm the fetus, so it is generally avoided in pregnancy (some people with mechanical heart valves are a specialist exception). Direct oral anticoagulants such as [[apixaban|apixaban]] are avoided in pregnancy because of limited safety data.",
              "Timing of anticoagulant doses matters for spinal or epidural anesthesia; the plan for birth is made in advance with the anesthesia team.",
            ],
          },
          {
            title: 'When bleeding becomes a clotting problem',
            body: [
              "Massive bleeding consumes and dilutes clotting factors. Obstetric bleeding is notable for an early fall in fibrinogen, which is associated with more severe bleeding ([[cond.postpartum-hemorrhage|postpartum hemorrhage]]).",
              "[[cond.disseminated-intravascular-coagulation|Disseminated intravascular coagulation]] can follow placental abruption, amniotic fluid embolism, sepsis, HELLP syndrome and a retained dead fetus.",
              "Management combines stopping the source with blood products guided by tests such as fibrinogen, platelets and, where available, [[lab.viscoelastic-testing|viscoelastic testing]], plus [[drug.tranexamic-acid|tranexamic acid]] and the [[proc.massive-transfusion|massive transfusion]] protocol ([[drug.plasma-and-cryoprecipitate|plasma and cryoprecipitate]]).",
              "Inherited bleeding disorders, such as [[cond.von-willebrand-disease|von Willebrand disease]], need a plan for birth made before labor.",
            ],
          },
        ],
        activity: {
          id: 'tool.coagulation-cascade-lab',
          prompt:
            'Reduce fibrinogen and then the common pathway factors, and watch which clotting tests change. Then add heparin and compare the tests: why are these results hard to read in a bleeding patient after birth?',
        },
        checks: [
          check(`${INTEG}.clotting-and-bleeding`, 1, 'Thrombosis in pregnancy', 'recall', 1,
            'When is the risk of venous thromboembolism highest?',
            [
              'Before conception',
              'In the first trimester only',
              'Only during labor',
              'In the weeks after birth',
            ],
            3,
            'The risk is raised throughout pregnancy and peaks after birth, when the clotting tendency persists alongside vessel injury, immobility and, often, surgery.',
            ['cond.deep-vein-thrombosis', 'phys.virchow-triad', 'phys.puerperium'], [WILLIAMS]),
          check(`${INTEG}.clotting-and-bleeding`, 2, 'Thrombosis in pregnancy', 'decision', 2,
            'Which anticoagulant is generally preferred to treat venous thrombosis during pregnancy?',
            [
              'Warfarin',
              'Low-molecular-weight heparin',
              'A direct oral anticoagulant such as apixaban',
              'Aspirin alone',
            ],
            1,
            'Low-molecular-weight heparin does not cross the placenta and is generally preferred. Warfarin can harm the fetus, direct oral anticoagulants are avoided for lack of safety data, and aspirin is not a treatment for established thrombosis.',
            ['enoxaparin', 'warfarin', 'apixaban', 'cond.deep-vein-thrombosis'], [WILLIAMS]),
          check(`${INTEG}.clotting-and-bleeding`, 3, 'Obstetric bleeding', 'interpretation', 3,
            'During a postpartum hemorrhage, which laboratory result is a particular warning of severe, ongoing bleeding?',
            [
              'A low fibrinogen',
              'A raised white cell count',
              'A slightly low hemoglobin before birth',
              'A raised D-dimer',
            ],
            0,
            'Fibrinogen falls early in obstetric hemorrhage and a low level is associated with progression to severe bleeding, so it is measured early and replaced. D-dimer is raised in normal pregnancy and after birth.',
            ['lab.fibrinogen', 'cond.postpartum-hemorrhage', 'cond.disseminated-intravascular-coagulation'], [PPH, WILLIAMS]),
        ],
        summary: [
          'Pregnancy is a deliberate clotting tendency; thrombosis risk peaks after birth.',
          'D-dimer is less useful in pregnancy; image suspected clots. Heparins are preferred; warfarin and direct oral anticoagulants are generally avoided.',
          'Obstetric bleeding can turn into DIC: measure fibrinogen early and treat the source and the clotting together.',
        ],
      },
      // 6.5 ─ medicines in pregnancy and breastfeeding
      {
        id: `${INTEG}.medicines-in-pregnancy`,
        title: 'Medicines in pregnancy and breastfeeding: principles',
        objectives: [
          'Explain which drug properties and which timing in pregnancy affect the risk to the fetus.',
          'Name examples of medicines known to harm the fetus and explain why untreated illness is also a risk.',
          'Describe the principles for judging a medicine during breastfeeding.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Crossing the placenta',
            body: [
              "Most drugs cross the [[anat.placenta|placenta]] to some degree. Small, fat-soluble, un-ionized drugs that are not bound to proteins cross most easily; large molecules such as heparin and insulin barely cross ([[phys.placental-function|placental exchange]]).",
              "Pregnancy also changes how drugs behave in the parent: a larger volume of distribution, lower albumin, faster kidney clearance and changed liver metabolism. Levels of some drugs, such as several [[drug.antiseizure-medications|antiseizure medications]], fall and need monitoring.",
            ],
          },
          {
            title: 'Timing matters',
            body: [
              "In the first two weeks after fertilization, exposure tends to cause either loss of the pregnancy or no effect (\"all or none\").",
              "During organ formation, roughly weeks 3 to 8 after fertilization, some drugs can cause structural defects ([[phys.fetal-development|fetal development]]). Many people do not yet know they are pregnant at this time, which is why preconception review of medicines matters.",
              "Later in pregnancy, drugs can affect growth and organ function: for example, ACE inhibitors such as [[lisinopril|lisinopril]] can impair fetal kidney function, and NSAIDs ([[drug.nsaids|anti-inflammatory painkillers]]) in later pregnancy can affect the fetal ductus arteriosus and kidneys.",
              "Well-known examples of medicines that can harm the fetus include [[warfarin|warfarin]], valproate, isotretinoin and methotrexate. Drug labels in the US now describe risks in narrative form rather than the older letter categories.",
            ],
          },
          {
            title: 'Untreated illness is a risk too',
            body: [
              "Stopping a needed medicine can harm both parent and fetus: uncontrolled epilepsy ([[cond.seizure|seizures]]), [[cond.asthma|asthma]], diabetes, thyroid disease, high blood pressure and depression all carry their own risks.",
              "The usual approach is to use a medicine with the most experience in pregnancy, at the lowest effective dose, chosen with the prescriber and pharmacist, ideally before conception.",
              "Some vaccines, such as influenza and pertussis vaccines, are recommended in pregnancy to protect the parent and the newborn; live vaccines are generally avoided ([[drug.vaccines|vaccines]]).",
            ],
          },
          {
            title: 'Breastfeeding',
            body: [
              "Most medicines pass into milk only in small amounts and many are compatible with breastfeeding ([[phys.lactation|lactation]]). Stopping breastfeeding is often unnecessary.",
              "What raises the infant's exposure: high maternal levels, low protein binding, a long half-life and good absorption from the infant's gut. Newborns and preterm infants clear drugs more slowly.",
              "Some drugs need special care: for example, codeine can cause dangerous opioid levels in some breastfed infants whose parents metabolize it quickly, and US regulators warn against it. Check a dedicated lactation drug reference before advising.",
              "Hormonal contraception and some drugs interact: enzyme-inducing drugs can reduce the effect of [[drug.hormonal-contraceptives|hormonal contraceptives]], and estrogen-containing methods may reduce milk supply soon after birth.",
            ],
          },
        ],
        checks: [
          check(`${INTEG}.medicines-in-pregnancy`, 1, 'Medicines in pregnancy', 'recall', 2,
            'Which property makes a drug least likely to cross the placenta?',
            [
              'Small size',
              'High fat solubility',
              'Large molecular size, as with heparin',
              'Low protein binding',
            ],
            2,
            'Large molecules such as heparin and insulin cross very little. Small, fat-soluble, unbound drugs cross most readily.',
            ['phys.placental-function', 'heparin'], [WILLIAMS]),
          check(`${INTEG}.medicines-in-pregnancy`, 2, 'Medicines in pregnancy', 'safety', 2,
            'A patient with epilepsy finds out she is 6 weeks pregnant and asks whether to stop her antiseizure medicine at once. What is the best response?',
            [
              'Stop it immediately to protect the baby',
              'Halve the dose without telling the prescriber',
              'Switch to a herbal remedy',
              'Do not stop it suddenly; arrange an urgent review with the prescriber, because seizures are also dangerous in pregnancy',
            ],
            3,
            'Uncontrolled seizures carry risks to both parent and fetus, and stopping suddenly can provoke them. Some antiseizure drugs carry more fetal risk than others, so a prompt specialist review weighs both.',
            ['drug.antiseizure-medications', 'cond.seizure'], [WILLIAMS]),
          check(`${INTEG}.medicines-in-pregnancy`, 3, 'Breastfeeding', 'interpretation', 2,
            'Which statement about medicines and breastfeeding is correct?',
            [
              'Most medicines pass into milk in small amounts and many are compatible with breastfeeding',
              'Every medicine requires breastfeeding to stop',
              'Medicines never pass into breast milk',
              'Preterm infants clear drugs faster than adults',
            ],
            0,
            'Most drugs reach milk in small amounts, and stopping breastfeeding is often unnecessary. Each medicine is checked against a lactation reference, with extra care for newborns and preterm infants, who clear drugs slowly.',
            ['phys.lactation'], [WILLIAMS]),
        ],
        summary: [
          'Small, fat-soluble, unbound drugs cross the placenta; organ formation in early pregnancy is the most sensitive time.',
          'Some medicines are known to harm the fetus, but untreated illness is also a risk: review medicines before conception.',
          'Most medicines are compatible with breastfeeding; check a lactation reference.',
        ],
      },
      // 6.6 ─ hormones, bone and cardiovascular health
      {
        id: `${INTEG}.hormones-bone-and-heart`,
        title: 'Reproductive hormones, bone and cardiovascular health',
        objectives: [
          'Explain how estrogen and testosterone protect bone and what happens when they fall.',
          'Recognize reproductive history as part of cardiovascular and metabolic risk assessment.',
          'Describe the cardiovascular and clotting cautions of estrogen-containing contraception and menopausal hormone therapy, in principle.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Sex hormones and bone',
            body: [
              "Estrogen restrains the bone-resorbing cells (osteoclasts); testosterone supports bone directly and through its conversion to estrogen ([[phys.sex-hormones|sex hormones]], [[phys.bone-remodeling|bone remodeling]]).",
              "Peak bone mass is built in adolescence and early adulthood ([[phys.bone-mass-across-lifespan|bone mass across the lifespan]]). Long periods without periods in young people, for example from low energy availability in athletes or eating disorders, can reduce it ([[find.amenorrhea|amenorrhea]]).",
              "After menopause, bone loss speeds up for several years, which is a main reason [[cond.osteoporosis|osteoporosis]] is more common in older women ([[phys.puberty-and-menopause|puberty and menopause]]). Early menopause adds years of lower estrogen.",
              "Treatments that lower sex hormones also lower bone density: androgen deprivation therapy for [[cond.prostate-cancer|prostate cancer]] and aromatase inhibitors for [[cond.breast-cancer|breast cancer]]. Bone health is assessed and protected during these treatments ([[proc.bone-density-scan|bone density scan]]).",
            ],
          },
          {
            title: 'Reproductive history and the heart',
            body: [
              "[[cond.pre-eclampsia|Pre-eclampsia]] and other high blood pressure disorders of pregnancy are linked to a higher later risk of hypertension, heart disease and stroke. [[cond.gestational-diabetes|Gestational diabetes]] is linked to later [[cond.type-2-diabetes|type 2 diabetes]].",
              "These pregnancy complications are therefore part of a cardiovascular history, often years later; ask about them.",
              "[[cond.polycystic-ovary-syndrome|Polycystic ovary syndrome]] is associated with insulin resistance, type 2 diabetes and other cardiometabolic risk factors, so screening for these is recommended.",
            ],
          },
          {
            title: 'Estrogen, clots and the arteries',
            body: [
              "Estrogen-containing contraceptives raise the risk of venous thrombosis, and the US eligibility criteria advise against them in situations such as migraine with aura, age 35 or over with smoking, recent birth and previous thrombosis ([[drug.hormonal-contraceptives|hormonal contraceptives]]).",
              "[[drug.menopausal-hormone-therapy|Menopausal hormone therapy]] treats menopausal symptoms and prevents bone loss. It is not used to prevent heart disease. Its balance of benefit and risk depends on age, time since menopause, the type and route of hormone and the person's own risks; oral estrogen raises thrombosis risk more than estrogen through the skin.",
              "Low testosterone in men, from disease or treatment, is associated with bone loss and changes in body composition; testosterone treatment is a specialist decision.",
            ],
          },
        ],
        activity: {
          id: 'tool.bone-remodeling-lab',
          prompt:
            'Switch estrogen status from normal to postmenopausal and watch formation, resorption and modeled bone mass over the following years. Then add mechanical loading and compare the direction of change.',
        },
        checks: [
          check(`${INTEG}.hormones-bone-and-heart`, 1, 'Hormones and bone', 'interpretation', 2,
            'Why does bone loss speed up after menopause?',
            [
              'Calcium can no longer be absorbed from the gut',
              'Falling estrogen releases the brake on bone resorption by osteoclasts',
              'Bone formation stops completely',
              'Progesterone rises and dissolves bone',
            ],
            1,
            'Estrogen restrains osteoclasts; when it falls, resorption outpaces formation for several years. Bone formation continues, and calcium absorption, though often lower with age, is not the main reason.',
            ['phys.bone-remodeling', 'phys.puberty-and-menopause', 'cond.osteoporosis'], [OSTEO, OPENSTAX]),
          check(`${INTEG}.hormones-bone-and-heart`, 2, 'Hormones and the heart', 'recall', 2,
            'A 52-year-old woman had pre-eclampsia in two pregnancies. How is this relevant today?',
            [
              'It is irrelevant once the pregnancies are over',
              'It means she cannot use any medicines',
              'It means she has heart failure now',
              'It is linked to a higher later risk of hypertension and cardiovascular disease and belongs in her risk assessment',
            ],
            3,
            'Hypertensive disorders of pregnancy are associated with later cardiovascular disease, so they are part of the cardiovascular history and a reason to check blood pressure and other risk factors.',
            ['cond.pre-eclampsia'], [PREECLAMPSIA, WILLIAMS]),
          check(`${INTEG}.hormones-bone-and-heart`, 3, 'Hormones and the heart', 'safety', 2,
            'Which person would US eligibility criteria generally advise not to use an estrogen-containing contraceptive?',
            [
              'A 24-year-old with painful periods',
              'A 30-year-old who does not smoke',
              'A 29-year-old with migraine with aura',
              'A 20-year-old with acne',
            ],
            2,
            'Migraine with aura is associated with a higher stroke risk with estrogen-containing methods, and guidance advises against them; progestogen-only and non-hormonal methods remain options.',
            ['drug.hormonal-contraceptives'], [MEC]),
        ],
        summary: [
          'Estrogen and testosterone protect bone; low levels at any age, and menopause, speed bone loss.',
          'Pre-eclampsia, gestational diabetes and PCOS are part of a person\'s cardiometabolic history.',
          'Estrogen raises venous thrombosis risk; menopausal hormone therapy treats symptoms and protects bone but is not for heart disease prevention.',
        ],
      },
    ],
  },
];

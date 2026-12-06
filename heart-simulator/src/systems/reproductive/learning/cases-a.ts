import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Reproductive cases, part A (plan cases 1–5): early pregnancy and obstetric emergencies. Patients are synthetic and
 * every value is a teaching value. Each case follows its canonical condition page. Drug doses are left to local
 * protocol and the drug label. `scope` is typical only: what a role may do varies by jurisdiction, agency, credential,
 * standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const HOSPITAL_TREATMENT: PlatformRole[] = ['er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 1. Ruptured ectopic pregnancy ─────────────────────────
  {
    id: 'reproductive.case.ectopic-pregnancy',
    system: 'reproductive',
    title: 'Lower abdominal pain and fainting with a missed period',
    teaser: 'A 27-year-old who fainted at work after a morning of one-sided lower abdominal pain',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '27-year-old woman, an office worker, brought in by ambulance after fainting at her desk.',
      'History: one previous episode of [[cond.chlamydia-and-gonorrhea|chlamydia]], treated three years ago. No surgery. Periods usually regular; her last period started about seven weeks ago, but she "had some spotting two weeks ago".',
      'Medicines: none. She stopped her [[drug.hormonal-contraceptives|contraceptive pill]] four months ago. Allergies: none known.',
      'This episode: left-sided lower abdominal pain since early morning, worse in the last hour, now with pain at the tip of her right shoulder.',
    ],
    stages: [
      {
        id: 'triage',
        situation: [
          'She lies very still on the stretcher, pale and sweaty, with her knees drawn up. She says the pain is "low down on the left, and now my shoulder hurts too".',
          'She fainted ([[find.syncope|syncope]]) once at work and felt light-headed again when the crew sat her up.',
          'The triage nurse writes "probable gastroenteritis or urine infection" because she vomited once.',
        ],
        vitals: { hr: 118, bp: '96/62', rr: 22, spo2: 98, on: 'room air', temp: 36.6, gcs: 15, other: ['Cool, pale hands; capillary refill 3 seconds', 'Abdomen tender in the left lower quadrant with guarding'] },
        question: 'What matters most right now?',
        options: [
          {
            text: 'Move her to the resuscitation area, attach monitoring, send a urine or blood [[lab.hcg|pregnancy test]] now, and tell the senior clinician you suspect a ruptured [[cond.ectopic-pregnancy|ectopic pregnancy]]',
            quality: 'best',
            feedback: 'A person of reproductive age with a uterus, abdominal pain and a missed period has an ectopic pregnancy until proven otherwise, and fainting, a fast heart rate and shoulder-tip pain (blood irritating the diaphragm) suggest bleeding into the abdomen. A pregnancy test takes minutes and changes everything that follows. Her place is where she can be watched and resuscitated.',
          },
          {
            text: 'Lie her flat, place an intravenous line and draw blood for a [[panel.cbc|blood count]] and group, then ask whether she could be pregnant',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Access and blood tests are needed and lying flat helps a patient who faints. But asking "could you be pregnant?" is not a substitute for a test: people are often unaware of an early pregnancy, and her missed period is already on record. Send the pregnancy test with the bloods and escalate now.',
          },
          {
            text: 'Leave her in the waiting area with a urine pot and a plan for urinalysis and anti-sickness medication, as the triage note suggests',
            quality: 'harmful',
            feedback: 'An early label of gastroenteritis or urine infection is a known trap in ectopic pregnancy. A fainting, tachycardic, pale patient with peritoneal signs may be bleeding internally and can collapse in the waiting room. She needs monitoring and a pregnancy test now.',
          },
          {
            text: 'Arrange a formal pelvic ultrasound in the radiology department before any further assessment',
            quality: 'poor',
            feedback: '[[proc.pelvic-ultrasound|Ultrasound]] is part of the work-up, but sending a possibly bleeding patient away from monitoring is unsafe, and the pregnancy test comes first because it decides what the scan is looking for. A bedside scan in the resuscitation area answers the urgent question without moving her.',
          },
        ],
        after: 'She is moved to resuscitation and monitored. The urine pregnancy test is positive within minutes.',
      },
      {
        id: 'resuscitation',
        situation: [
          'Positive pregnancy test. She now looks greyer and says she feels faint lying down. Her abdomen is more distended and tender everywhere.',
          'One intravenous line is in. Blood has been sent for a blood count, group and crossmatch, and a quantitative [[lab.hcg|hCG]].',
        ],
        vitals: { hr: 132, bp: '82/50', rr: 26, spo2: 97, on: 'room air', gcs: 15, other: ['Cold peripheries', 'Generalized abdominal tenderness and guarding'] },
        question: 'Her blood pressure is falling. What do you do next?',
        options: [
          {
            text: 'Give a large volume of crystalloid fluid as fast as possible until her blood pressure is normal, then call gynecology',
            quality: 'poor',
            feedback: 'Some fluid may be needed while blood is prepared, but large volumes of crystalloid dilute clotting factors and do nothing to stop the bleeding. The definitive treatment is an operation, so the surgical team must be called at once, not after the numbers improve.',
          },
          {
            text: 'Call the gynecology or obstetric surgeon and the operating room now, place a second large-bore line, give blood (activating the [[proc.massive-transfusion|major hemorrhage protocol]] if needed), keep her warm and give oxygen',
            quality: 'best',
            scope: HOSPITAL_TREATMENT,
            feedback: 'This is [[cond.hemorrhagic-shock|hemorrhagic shock]] from a ruptured ectopic pregnancy. The bleeding stops only in the operating room, so the call to the surgeon is part of resuscitation, not something that waits for it. Blood rather than large volumes of crystalloid replaces what she is losing; warmth and oxygen support clotting and delivery.',
          },
          {
            text: 'Raise her legs, give oxygen, and make sure the senior clinician knows her blood pressure has dropped',
            quality: 'acceptable',
            feedback: 'For roles that cannot give blood or call theatre, this is the right contribution: support her circulation and escalate clearly with the numbers. The decisive actions (surgery and blood) still need to be started by someone within minutes, so keep escalating until they are.',
          },
          {
            text: 'Arrange admission to the gynecology ward for observation and a repeat hCG in 48 hours',
            quality: 'harmful',
            feedback: 'Serial hCG and observation belong to a stable patient with a pregnancy of unknown location, not to a shocked one with a positive test and a rigid abdomen. On a ward she could lose her circulation before anyone reaches her.',
          },
        ],
        after: 'The gynecology surgeon is on the way and the operating room is being prepared. Uncrossmatched red cells are running through the second line.',
      },
      {
        id: 'bedside-scan',
        situation: [
          'While the surgeon is on the way, the emergency physician scans her abdomen at the bedside ([[proc.fast-exam|FAST examination]]).',
          'There is free fluid around the liver and in the pelvis. No pregnancy can be seen inside the uterus.',
        ],
        vitals: { hr: 126, bp: '88/56', rr: 24, spo2: 99, on: 'oxygen by mask', gcs: 15, other: ['After one unit of red cells'] },
        results: [
          { id: 'lab.hcg', label: 'Quantitative hCG', value: '4,200 IU/L', note: 'confirms pregnancy; the number alone does not locate it' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '9.8 g/dL', note: 'drawn early; can underestimate acute blood loss' },
          { id: 'lab.type-and-screen', label: 'Blood group', value: 'O Rh(D) negative' },
        ],
        question: 'A colleague suggests the hemoglobin is "not too bad". How do you read the situation?',
        options: [
          {
            text: 'Wait for a repeat hemoglobin in an hour to see how fast it is falling before deciding on surgery',
            quality: 'poor',
            feedback: 'A trend is useful in a stable patient, but here it would only measure the bleeding rather than stop it. An hour of continued hemorrhage in a shocked patient is a serious delay.',
          },
          {
            text: 'Ask for a formal transvaginal ultrasound in radiology to confirm where the pregnancy is before surgery',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'A transvaginal scan is the usual way to locate an early pregnancy, and the surgeon may scan her at the bedside. But confirming the exact site should not delay the operating room in an unstable patient, and she must not leave the resuscitation area for it.',
          },
          {
            text: 'Give [[drug.misoprostol|misoprostol]] or start methotrexate so that she can avoid an operation',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Medical treatment of ectopic pregnancy (methotrexate) is only for stable patients with an unruptured ectopic who can be followed closely; it is contraindicated with rupture and shock. Misoprostol is used for miscarriage, not ectopic pregnancy. Neither stops intra-abdominal bleeding.',
          },
          {
            text: 'Treat her as a ruptured ectopic pregnancy with ongoing bleeding: free fluid, no intrauterine pregnancy and shock go to theatre now, whatever the hemoglobin',
            quality: 'best',
            feedback: 'In acute bleeding the hemoglobin falls only as fluid shifts into the blood vessels or is given, so an early value can look reassuring while she is still losing blood. The clinical picture (positive test, empty uterus, free fluid, shock) is what decides surgery.',
          },
        ],
        after: 'She goes to the operating room. A ruptured left tubal pregnancy is found and removed, with a large volume of blood in the abdomen.',
      },
      {
        id: 'after-surgery',
        situation: [
          'Two hours later she is awake on the recovery ward, warm and comfortable. She has had several units of blood.',
          'She asks whether she will be able to get pregnant again and whether "this happened because of the infection".',
        ],
        vitals: { hr: 92, bp: '112/70', rr: 16, spo2: 98, on: 'room air', gcs: 15 },
        results: [{ id: 'lab.type-and-screen', label: 'Blood group', value: 'O Rh(D) negative' }],
        question: 'What should not be missed before she goes home?',
        options: [
          {
            text: 'Reassure her that her fertility is unaffected because the other tube is normal, and discharge her without further follow-up',
            quality: 'poor',
            feedback: 'Many people conceive after an ectopic pregnancy, but promising an unaffected future is not honest, and a previous ectopic raises the risk of another. She needs follow-up, advice to seek an early scan in any future pregnancy, and her Rh status addressed.',
          },
          {
            text: 'Tell her the infection definitely caused it and that she should have been tested more often',
            quality: 'harmful',
            feedback: 'Past tubal infection is a recognised risk factor, but many ectopic pregnancies occur without one, and blame causes harm without changing anything. Answer honestly and without judgement: it can raise the risk, it is not her fault, and nothing she did today caused it.',
          },
          {
            text: 'Give [[drug.anti-d-immunoglobulin|anti-D immunoglobulin]] because she is Rh(D) negative (per local protocol), arrange follow-up and psychological support, and explain that an early ultrasound is advised in any future pregnancy',
            quality: 'best',
            scope: HOSPITAL_TREATMENT,
            feedback: 'An Rh(D)-negative patient with a surgically treated ectopic pregnancy is usually offered anti-D to prevent sensitization that could affect a future pregnancy; follow local guidance. Pregnancy loss is a bereavement, and a planned early scan next time lets an ectopic be found before it ruptures.',
          },
          {
            text: 'Explain what happened, answer her questions honestly and ask the gynecology team to talk about her Rh status and future pregnancies before discharge',
            quality: 'acceptable',
            feedback: 'Clear, kind communication and a hand-over of the specific questions are right for roles that do not prescribe. Make sure the anti-D decision is actually made and documented before she leaves rather than assumed.',
          },
        ],
        after: 'She receives anti-D, a follow-up appointment and written information, and goes home three days later.',
      },
    ],
    debrief: {
      diagnosis: 'Ruptured tubal [[cond.ectopic-pregnancy|ectopic pregnancy]] with [[cond.hemorrhagic-shock|hemorrhagic shock]].',
      points: [
        'Every person of reproductive age with a uterus and abdominal pain, fainting or vaginal bleeding gets a [[lab.hcg|pregnancy test]], whatever the history of contraception or periods.',
        'Fainting, a fast heart rate, shoulder-tip pain and peritoneal signs suggest blood in the abdomen; the blood pressure can stay normal until late, especially in young patients.',
        'Positive test plus shock is a surgical emergency: call the surgeon and theatre while resuscitating with blood; a bedside [[proc.fast-exam|FAST scan]] showing free fluid supports the decision but does not need to delay it.',
        'An early [[lab.hemoglobin|hemoglobin]] can be near normal in acute hemorrhage.',
        'Methotrexate is only for stable, unruptured ectopic pregnancy with reliable follow-up.',
        'Check Rh(D) status and offer [[drug.anti-d-immunoglobulin|anti-D]] per local guidance; acknowledge the loss and plan an early scan in any future pregnancy.',
      ],
      pitfalls: [
        'Labeling vomiting and abdominal pain as gastroenteritis or a urine infection without a pregnancy test.',
        'Being reassured by a single hemoglobin or by a blood pressure that is still "only a bit low".',
        'Moving an unstable patient to radiology for confirmation.',
        'Forgetting Rh status, follow-up and emotional support once the emergency is over.',
      ],
    },
    refs: [
      'cond.ectopic-pregnancy', 'cond.hemorrhagic-shock', 'find.pelvic-pain', 'find.bleeding-in-pregnancy', 'find.syncope', 'lab.hcg', 'lab.hemoglobin',
      'lab.type-and-screen', 'proc.fast-exam', 'proc.pelvic-ultrasound', 'proc.massive-transfusion', 'drug.anti-d-immunoglobulin', 'anat.uterine-tubes',
      'cond.pelvic-inflammatory-disease',
    ],
    sources: ['src.ectopic-acog-2018', 'src.williams-obstetrics'],
    review: 'draft',
  },
  // ───────────────────────── 2. Bleeding in early pregnancy ─────────────────────────
  {
    id: 'reproductive.case.early-pregnancy-bleeding',
    system: 'reproductive',
    title: 'Light bleeding at eight weeks',
    teaser: 'A 31-year-old, frightened, with spotting and mild cramps early in a wanted pregnancy',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'emt', 'er-nurse', 'er-doctor'],
    difficulty: 1,
    patient: [
      '31-year-old woman, a teacher, who walks into the emergency department with her partner.',
      'First pregnancy, planned. A home pregnancy test was positive three weeks ago. Her cycles are irregular, so she is "about eight weeks, but not sure".',
      'History: no previous pelvic infection or surgery. Medicines: a prenatal vitamin. Allergies: none known.',
      'This episode: light brown then red spotting since this morning, with mild period-like cramps low in the middle of her abdomen.',
    ],
    stages: [
      {
        id: 'first-contact',
        situation: [
          'She is tearful and says, "I think I am losing the baby." She has changed one pad, which was lightly stained.',
          'She has no dizziness, no fainting and no shoulder pain. The cramps are mild and central.',
        ],
        vitals: { hr: 84, bp: '118/74', rr: 16, spo2: 99, on: 'room air', temp: 36.8, gcs: 15, other: ['Abdomen soft, mildly tender just above the pubic bone'] },
        question: 'How do you begin?',
        options: [
          {
            text: 'Tell her firmly that spotting is normal in early pregnancy and that she can go home without tests',
            quality: 'harmful',
            feedback: 'Spotting is common and often settles, but bleeding in early pregnancy can also be the first sign of an [[cond.ectopic-pregnancy|ectopic pregnancy]] until the pregnancy has been located. False reassurance without assessment can miss a dangerous diagnosis and leaves her without a plan.',
          },
          {
            text: 'Take her to a private space, acknowledge her fear, and ask about the amount of bleeding, pain, fainting, shoulder-tip pain and her pregnancy history while checking vital signs',
            quality: 'best',
            feedback: 'Privacy and a calm acknowledgement of her worry are part of good care: early pregnancy loss is a bereavement for many people. The focused questions screen for heavy bleeding and for features of ectopic pregnancy, and normal vital signs tell you she is stable enough for a planned work-up. See [[find.bleeding-in-pregnancy]].',
          },
          {
            text: 'Record vital signs and draw blood quickly, then explain the plan once the results are back',
            quality: 'acceptable',
            feedback: 'Vital signs and bloods are needed and nothing is delayed. Leaving explanation until later misses the chance to reduce her distress and to ask the history questions that guide which tests matter. A minute of explanation now costs little.',
          },
          {
            text: 'Tell her that she is probably miscarrying and that nothing can be done at this stage',
            quality: 'poor',
            feedback: 'Many pregnancies with light bleeding continue, and nothing is known yet about where or whether the pregnancy is developing. A premature verdict causes distress and can close the door on the assessment she needs, including the search for an ectopic pregnancy.',
          },
        ],
        after: 'She settles a little once she understands the plan. Her vital signs are normal and stay normal.',
      },
      {
        id: 'work-up',
        situation: [
          'On [[proc.pelvic-examination|speculum examination]] there is a small amount of blood in the vagina. The cervical opening (os) is closed and no tissue is seen.',
          'Her urine pregnancy test is positive.',
        ],
        vitals: { hr: 80, bp: '116/72', rr: 14, spo2: 99, on: 'room air', gcs: 15 },
        question: 'Which tests do you arrange?',
        options: [
          {
            text: 'Give [[drug.misoprostol|misoprostol]] now to make sure any miscarriage completes quickly',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Misoprostol is used to manage a confirmed pregnancy loss. Nothing has yet shown that this pregnancy is failing or even where it is; giving it now could end an ongoing pregnancy and would not treat an ectopic one.',
          },
          {
            text: 'Send a single quantitative [[lab.hcg|hCG]] and decide from that number whether the pregnancy is healthy',
            quality: 'poor',
            feedback: 'A single hCG value cannot tell a healthy pregnancy from a failing or ectopic one: normal values overlap widely. hCG is interpreted together with ultrasound and, when needed, a repeat measurement about 48 hours later.',
          },
          {
            text: 'Arrange a transvaginal [[proc.obstetric-ultrasound|ultrasound]], a quantitative hCG, a [[panel.cbc|blood count]] and her blood group with Rh(D) status',
            quality: 'best',
            feedback: 'Transvaginal ultrasound locates the pregnancy and checks whether it is developing; hCG is the baseline for any repeat measurement; the blood count measures blood loss; and Rh(D) status decides whether [[drug.anti-d-immunoglobulin|anti-D]] needs to be considered. Together they answer the three questions: where is it, is it developing, and is she safe?',
          },
          {
            text: 'Send the hCG and blood group today and book an ultrasound at the early pregnancy service tomorrow, with clear advice on when to return sooner',
            quality: 'acceptable',
            feedback: 'For a stable patient with light bleeding and mild pain, a next-day scan through an early pregnancy service is a common and reasonable pathway. It is safe only if she knows exactly which symptoms (heavier bleeding, worse or one-sided pain, fainting, shoulder-tip pain) mean coming back at once.',
          },
        ],
        after: 'The scan, blood tests and blood group are done the same afternoon.',
      },
      {
        id: 'unknown-location',
        situation: [
          'The transvaginal scan shows a thickened uterine lining but no pregnancy sac inside the uterus. Both ovaries look normal; there is no mass beside the uterus and no free fluid.',
          'She is still comfortable, with light spotting only.',
        ],
        vitals: { hr: 78, bp: '118/76', rr: 14, spo2: 99, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.hcg', label: 'Quantitative hCG', value: '1,100 IU/L' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '12.9 g/dL' },
          { id: 'lab.type-and-screen', label: 'Blood group', value: 'A Rh(D) negative' },
        ],
        question: 'How do you interpret these results, and what is the plan?',
        options: [
          {
            text: 'Explain that this is a pregnancy of unknown location: it may be a very early pregnancy in the uterus, a pregnancy that is ending, or an ectopic pregnancy. Repeat hCG in about 48 hours, with written advice on warning symptoms and direct access back',
            quality: 'best',
            feedback: 'With no pregnancy seen anywhere and a stable patient, the safe plan is to follow the hCG trend and rescan as needed. Her uncertain dates make a very early intrauterine pregnancy quite possible. Honest uncertainty, a clear safety net and a fixed follow-up date are what this stage needs.',
          },
          {
            text: 'Admit her overnight for observation and repeat the tests in the morning',
            quality: 'acceptable',
            feedback: 'Admission is safe and may suit someone who lives far away or cannot return easily, but she is stable and well, and an hCG repeated after 12 hours adds little. Most stable patients are followed as outpatients with a clear plan.',
          },
          {
            text: 'Tell her the scan shows that she has already passed the pregnancy (a complete miscarriage)',
            quality: 'poor',
            feedback: 'A complete miscarriage can be diagnosed only when an intrauterine pregnancy was seen on an earlier scan, or from the hCG trend. Without that, an empty uterus also fits an ectopic pregnancy or a very early pregnancy; calling it complete can send home someone with an ectopic.',
          },
          {
            text: 'Diagnose an ectopic pregnancy from these results and start methotrexate today',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Nothing has located the pregnancy outside the uterus. Methotrexate given on one hCG and one scan could end a wanted intrauterine pregnancy. Treatment waits for a diagnosis, which here needs the trend.',
          },
        ],
        after: 'She goes home with written advice and an appointment in 48 hours. Her Rh(D)-negative status is flagged for review.',
      },
      {
        id: 'return-visit',
        situation: [
          'Two days later she returns as planned. The spotting has almost stopped and she has had no pain.',
          'The repeat transvaginal scan now shows a small gestational sac with a yolk sac inside the uterus.',
          'She asks, "Did I cause the bleeding by going to my exercise class? Should I stay in bed?"',
        ],
        vitals: { hr: 76, bp: '116/72', rr: 14, spo2: 99, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.hcg', label: 'Repeat hCG (48 hours later)', value: '2,050 IU/L', note: 'a rise that fits, but does not prove, a developing pregnancy; the scan confirms the location' },
        ],
        question: 'What do you tell her?',
        options: [
          {
            text: 'Give her the result, a leaflet and a follow-up scan date, and suggest she ask her obstetric provider about anything else',
            quality: 'acceptable',
            feedback: 'The facts and the follow-up are right. Her direct questions deserve a direct answer now, though: unanswered, the worry that she caused the bleeding often stays.',
          },
          {
            text: 'Tell her the bleeding was probably caused by the exercise and that she should rest in bed until 12 weeks',
            quality: 'harmful',
            feedback: 'Ordinary exercise, work and sex do not cause early pregnancy loss, and bed rest has not been shown to prevent it while it adds risks such as blood clots and deconditioning. Blaming her adds guilt that is not deserved.',
          },
          {
            text: 'Tell her everything is now fine and that she needs no further follow-up',
            quality: 'poor',
            feedback: 'An intrauterine pregnancy is good news and makes an ectopic pregnancy very unlikely, but it is too early to know whether this pregnancy will continue. She needs a follow-up scan and to know when to return.',
          },
          {
            text: 'Explain that the pregnancy is in the uterus, that light bleeding at this stage (threatened miscarriage) often settles, that exercise did not cause it and bed rest does not help, and arrange a follow-up scan, return advice and a decision on [[drug.anti-d-immunoglobulin|anti-D]] per local guidance',
            quality: 'best',
            feedback: 'This answers her questions honestly without promising an outcome. Whether anti-D is needed for bleeding before 12 weeks of pregnancy differs between guidelines, so follow the local policy and document the decision. A booked scan and clear warning symptoms complete the plan.',
          },
        ],
        after: 'She leaves with a follow-up scan booked for ten days later and knows what would make her come back sooner.',
      },
    ],
    debrief: {
      diagnosis: 'Threatened [[cond.miscarriage|miscarriage]], first managed as a pregnancy of unknown location until an intrauterine pregnancy was seen.',
      points: [
        'Bleeding in early pregnancy needs three answers: where is the pregnancy, is it developing, and is the patient stable? See [[find.bleeding-in-pregnancy]].',
        'Transvaginal [[proc.obstetric-ultrasound|ultrasound]] and the [[lab.hcg|hCG]] trend answer the first two together; a single hCG value cannot.',
        'An empty uterus without a previously seen intrauterine pregnancy is a pregnancy of unknown location, not a complete miscarriage: [[cond.ectopic-pregnancy|ectopic pregnancy]] stays possible until excluded.',
        'Check Rh(D) status; whether [[drug.anti-d-immunoglobulin|anti-D]] is given for early bleeding varies between guidelines, so follow local policy.',
        'Exercise, work and sex do not cause miscarriage; say so, and offer support, because early loss is a bereavement.',
      ],
      pitfalls: [
        'False reassurance ("spotting is normal") without locating the pregnancy.',
        'Calling an empty uterus a complete miscarriage.',
        'Starting misoprostol or methotrexate before the diagnosis is certain.',
        'Sending a patient home without written warning symptoms and a follow-up date.',
      ],
    },
    refs: [
      'cond.miscarriage', 'cond.ectopic-pregnancy', 'find.bleeding-in-pregnancy', 'lab.hcg', 'lab.type-and-screen', 'proc.obstetric-ultrasound',
      'proc.pelvic-examination', 'drug.anti-d-immunoglobulin', 'drug.misoprostol', 'phys.fertilization-and-implantation',
    ],
    sources: ['src.pregnancy-loss-acog-2018', 'src.ectopic-acog-2018', 'src.williams-obstetrics'],
    review: 'draft',
  },
  // ───────────────────────── 3. Pre-eclampsia with severe features ─────────────────────────
  {
    id: 'reproductive.case.pre-eclampsia',
    system: 'reproductive',
    title: 'Headache and high blood pressure at 34 weeks',
    teaser: 'A 29-year-old in her first pregnancy with a headache that will not go away and flashing lights',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '29-year-old woman in her first pregnancy, 34 weeks pregnant by an early ultrasound. Antenatal care has been routine; her blood pressure at the last visit, three weeks ago, was normal.',
      'History: no high blood pressure, kidney disease or diabetes before pregnancy. Medicines: a prenatal vitamin. Allergies: none known.',
      'This episode: a frontal headache since this morning that did not settle with acetaminophen, "sparkly lights" in her vision for an hour, and swollen hands and face since yesterday.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'She is lying on her back on the stretcher with the lights dimmed, holding her forehead. She is alert and answers clearly.',
          'Her face and hands are puffy ([[find.edema|edema]]). She has felt the baby move today. She has no vaginal bleeding and no contractions.',
          'Her blood pressure is repeated after 15 minutes on the correct cuff size and is still in the same range.',
        ],
        vitals: { hr: 96, bp: '168/112', rr: 18, spo2: 98, on: 'room air', temp: 36.9, gcs: 15, other: ['Repeat blood pressure after 15 minutes: 166/110 mmHg', 'Brisk knee reflexes'] },
        question: 'What do you do now?',
        options: [
          {
            text: 'Give acetaminophen again for the headache and recheck her blood pressure in an hour when she is more comfortable',
            quality: 'poor',
            feedback: 'Pain does not explain a blood pressure this high, and a headache with visual symptoms in late pregnancy is a feature of [[cond.pre-eclampsia|pre-eclampsia]], not a separate problem. An hour of untreated severe-range pressure is an hour of stroke risk.',
          },
          {
            text: 'Diagnose a migraine, since she is alert, and discharge her with advice to rest in a dark room',
            quality: 'harmful',
            feedback: 'A new, persistent headache with visual disturbance and severe-range blood pressure after 20 weeks of pregnancy is pre-eclampsia with severe features until proven otherwise. Sent home, she is at risk of [[cond.eclampsia|eclampsia]], stroke or [[cond.placental-abruption|placental abruption]].',
          },
          {
            text: 'Treat this as pre-eclampsia with severe features: call the obstetric team now, turn her onto her left side, and start an urgent blood pressure medicine ([[labetalol]], nifedipine or hydralazine, per protocol), with continuous fetal heart monitoring',
            quality: 'best',
            scope: HOSPITAL_TREATMENT,
            feedback: 'Severe-range blood pressure that persists for 15 minutes is treated urgently, aiming to start within about 30 to 60 minutes, to protect her from stroke. Lying on her left side ([[proc.positioning-in-late-pregnancy|left uterine displacement]]) keeps the uterus off the large veins. The obstetric team is needed because the treatment of severe pre-eclampsia ends with planning the birth.',
          },
          {
            text: 'Turn her onto her left side, attach monitoring and call the senior clinician and the obstetric team urgently with both blood pressure readings',
            quality: 'acceptable',
            feedback: 'For roles that do not give antihypertensive medicines this is exactly the right contribution: positioning, monitoring and a clear, urgent escalation with numbers and symptoms. Ask specifically for blood pressure treatment, because a delay is the danger.',
          },
        ],
        after: 'The obstetric team arrives. She is given an antihypertensive per protocol and monitored on her left side. Bloods and a urine sample are sent and the fetal heart trace is started.',
      },
      {
        id: 'seizure-prevention',
        situation: [
          'Her blood pressure has come down a little. The headache persists. The fetal heart trace is reassuring so far ([[proc.fetal-heart-monitoring]]).',
          'The first results are back.',
        ],
        vitals: { hr: 92, bp: '154/102', rr: 18, spo2: 98, on: 'room air', gcs: 15, other: ['Still has headache', 'Brisk reflexes'] },
        results: [
          { id: 'lab.platelet-count', label: 'Platelets', value: '128 ×10⁹/L', note: 'lower than at her booking visit' },
          { id: 'lab.ast', label: 'AST', value: '62 U/L', note: 'raised' },
          { id: 'lab.alt', label: 'ALT', value: '70 U/L', note: 'raised' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '0.9 mg/dL', note: 'in pregnancy the usual value is lower than outside pregnancy' },
          { id: 'lab.urinalysis', label: 'Urine protein', value: 'Raised protein-to-creatinine ratio' },
        ],
        question: 'What is the next priority?',
        options: [
          {
            text: 'Give a fluid bolus to protect her kidneys before starting any other treatment',
            quality: 'harmful',
            feedback: 'In pre-eclampsia the blood vessels are leaky, so extra fluid passes easily into the lungs and can cause pulmonary edema ([[find.fluid-overload|fluid overload]]). Fluids are restricted and carefully measured. Her creatinine is not the emergency; seizure prevention is.',
          },
          {
            text: 'Start [[magnesium-sulfate|magnesium sulfate]] for seizure prevention (loading dose then infusion, per protocol), with hourly checks of reflexes, breathing rate, consciousness and urine output',
            quality: 'best',
            scope: HOSPITAL_TREATMENT,
            feedback: 'Magnesium sulfate is the treatment of choice to prevent eclamptic seizures in pre-eclampsia with severe features. It is cleared by the kidneys and an excess depresses reflexes first, then breathing, which is why the monitoring is part of the prescription. Rising liver enzymes and falling platelets also raise the possibility of [[cond.hellp-syndrome|HELLP syndrome]], so these are repeated.',
          },
          {
            text: 'Give a benzodiazepine now to prevent seizures',
            quality: 'poor',
            scope: HOSPITAL_TREATMENT,
            feedback: '[[drug.benzodiazepines|Benzodiazepines]] are not the agent for seizure prevention in pre-eclampsia: magnesium sulfate prevents eclampsia more effectively and is first-line. Benzodiazepines are kept for seizures that continue when magnesium is not available or not working, and they add sedation and breathing risk.',
          },
          {
            text: 'Ask the obstetric team whether magnesium should be started, and prepare a urinary catheter and fluid balance chart',
            quality: 'acceptable',
            feedback: 'Asking for magnesium and preparing accurate urine output monitoring are correct for nursing and student roles; output matters because magnesium leaves through the kidneys. Make the question a prompt to act now, not later.',
          },
        ],
        after: 'Magnesium sulfate is started per protocol. A urinary catheter measures output hourly.',
      },
      {
        id: 'magnesium-toxicity',
        situation: [
          'Four hours later the night nurse finds her difficult to wake. Her speech is slurred.',
          'Her knee reflexes cannot be obtained. Her urine output has been low for the last two hours.',
        ],
        vitals: { hr: 84, bp: '146/96', rr: 9, spo2: 92, on: 'room air', gcs: 12, other: ['Absent knee reflexes', 'Urine output well below target for 2 hours'] },
        question: 'What is happening, and what do you do?',
        options: [
          {
            text: 'Slow the magnesium infusion and recheck her in an hour',
            quality: 'poor',
            feedback: 'Absent reflexes, a breathing rate of 9 and drowsiness are signs of magnesium toxicity, made likely by her falling urine output. Slowing the infusion and waiting allows breathing to fall further. The infusion is stopped and help called at once.',
          },
          {
            text: 'Give an extra magnesium bolus, because drowsiness may mean a seizure is about to start',
            quality: 'harmful',
            feedback: 'More magnesium in a patient with absent reflexes and slow breathing can cause respiratory arrest and, at higher levels, cardiac arrest. Her signs point to too much magnesium, not too little.',
          },
          {
            text: 'Stop the magnesium infusion, call for urgent medical help, support her breathing with oxygen and a [[dev.bag-valve-mask|bag-valve-mask]] if needed, give calcium gluconate (the antidote, per protocol) and send a [[lab.magnesium|magnesium level]]',
            quality: 'best',
            scope: HOSPITAL_TREATMENT,
            feedback: 'This is magnesium toxicity: reflexes are lost first, then breathing slows. Stopping the infusion and supporting ventilation treat the danger; intravenous calcium counters magnesium at the muscle and nerve. Low urine output is the usual reason the level rose, so the kidneys and fluid balance are reviewed too.',
          },
          {
            text: 'Stop the infusion, call the doctor immediately and stay with her, giving oxygen and watching her breathing',
            quality: 'acceptable',
            feedback: 'Stopping the infusion and calling for help is what any nurse can and must do. The antidote and airway support also need to arrive quickly, so state clearly "suspected magnesium toxicity, breathing rate 9".',
          },
        ],
        after: 'The infusion is stopped and calcium gluconate is given. Within minutes she breathes more deeply and wakes. Her magnesium level comes back above the therapeutic range. The infusion is restarted later at a lower rate after review.',
      },
      {
        id: 'timing-of-birth',
        situation: [
          'By morning her blood pressure is controlled with medicines and she is alert. Magnesium continues with close monitoring.',
          'Her platelets have fallen further and her liver enzymes have risen again. The fetal heart trace remains reassuring.',
          'She asks, "Can I keep the baby inside a few more weeks so it is bigger?"',
        ],
        vitals: { hr: 88, bp: '148/96', rr: 16, spo2: 98, on: 'room air', gcs: 15 },
        results: [{ id: 'lab.platelet-count', label: 'Platelets', value: '104 ×10⁹/L', note: 'falling' }],
        question: 'What is the plan for the birth?',
        options: [
          {
            text: 'Plan the birth now that she is stable, with the mode (induction of labor or [[proc.cesarean-birth|cesarean]]) chosen on obstetric grounds, and the neonatal team informed',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'At 34 weeks or later, pre-eclampsia with severe features is generally an indication for birth once the mother is stabilized, because the disease only resolves after the placenta is delivered and here it is progressing. Pre-eclampsia alone does not require a cesarean. Explaining this honestly answers her question with kindness.',
          },
          {
            text: 'Continue the pregnancy with daily blood tests and fetal monitoring until 37 weeks',
            quality: 'poor',
            feedback: 'Waiting is sometimes chosen at earlier gestations in carefully selected, stable patients, but at 34 weeks with severe features and worsening laboratory results the risks to her (and to the fetus from a failing placenta) outweigh the gain of a few more weeks.',
          },
          {
            text: 'Take her straight to the operating room for an emergency cesarean before her blood pressure is controlled',
            quality: 'harmful',
            feedback: 'Birth is planned, not rushed, while the mother is unstable: uncontrolled severe hypertension during anesthesia and surgery raises the risk of stroke. Stabilize first (blood pressure, magnesium, platelet trend), then deliver. A sudden fetal emergency would change this.',
          },
          {
            text: 'Discuss whether antenatal corticosteroids are indicated under local protocol, provided they do not delay the birth',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'Corticosteroids before birth can help the baby\'s lungs, and their use after 34 weeks differs between guidelines. They are reasonable to consider only as long as they do not delay a birth that her condition requires.',
          },
        ],
        after: 'Labor is induced. She gives birth vaginally that evening to a baby who goes to the special care nursery for observation. Magnesium continues after the birth per protocol.',
      },
      {
        id: 'after-birth',
        situation: [
          'Two days after the birth she is on the postnatal ward and hoping to go home. Magnesium has been stopped.',
          'She mentions that her headache has come back this afternoon.',
        ],
        vitals: { hr: 86, bp: '164/108', rr: 16, spo2: 98, on: 'room air', gcs: 15, other: ['Repeat after 15 minutes: 162/106 mmHg'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Discharge her as planned: pre-eclampsia ends with the birth of the placenta',
            quality: 'harmful',
            feedback: 'Pre-eclampsia can persist, worsen or even appear for the first time after birth, most often in the first days. Eclampsia and stroke can occur postpartum. A severe-range blood pressure with headache needs treatment and review, not discharge.',
          },
          {
            text: 'Give a simple analgesic and check her blood pressure again at the next routine round in four hours',
            quality: 'poor',
            feedback: 'A recurring headache with severe-range blood pressure after birth is the same warning as before birth. Waiting four hours leaves the blood pressure untreated.',
          },
          {
            text: 'Treat the severe-range blood pressure urgently per protocol, reassess for severe features (headache, vision, breathing, upper abdominal pain), repeat bloods, and ask the team to consider restarting magnesium',
            quality: 'best',
            scope: HOSPITAL_TREATMENT,
            feedback: 'Postpartum pre-eclampsia follows the same rules: severe-range pressure is treated urgently, and new severe features prompt a review of magnesium. When she does go home she needs blood pressure checks within days and clear advice on warning symptoms.',
          },
          {
            text: 'Report the readings and her headache to the obstetric team at once and keep her on the ward until reviewed',
            quality: 'acceptable',
            feedback: 'Prompt, specific escalation and stopping the discharge are right for roles that do not prescribe. Make sure the review happens quickly, because the blood pressure needs treatment, not only observation.',
          },
        ],
        after: 'Her blood pressure is treated and the headache settles. She goes home on oral medicine two days later with a blood pressure check booked within a few days, and advice about her higher long-term cardiovascular risk.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.pre-eclampsia|Pre-eclampsia]] with severe features at 34 weeks, with evolving laboratory changes that raised the possibility of [[cond.hellp-syndrome|HELLP syndrome]], complicated by magnesium toxicity and postpartum severe hypertension.',
      points: [
        'New hypertension after 20 weeks with headache, visual symptoms, upper abdominal pain, breathlessness, low platelets, raised liver enzymes or rising creatinine means pre-eclampsia with severe features.',
        'Severe-range blood pressure that persists for 15 minutes is treated urgently ([[labetalol]], nifedipine or hydralazine, per protocol) to prevent stroke.',
        '[[magnesium-sulfate|Magnesium sulfate]] prevents [[cond.eclampsia|eclampsia]]. Monitor reflexes, breathing, consciousness and urine output; toxicity is treated by stopping it, supporting breathing and giving calcium gluconate.',
        'The cure is delivery of the placenta: at 34 weeks or more with severe features, birth is planned once the mother is stable; the mode is an obstetric decision.',
        'Pre-eclampsia can worsen or start after birth; postpartum blood pressure checks and warning advice are part of discharge.',
      ],
      pitfalls: [
        'Treating the headache and not the blood pressure.',
        'Giving fluid boluses in pre-eclampsia, which risks pulmonary edema.',
        'Missing magnesium toxicity, especially when urine output falls.',
        'Assuming the disease ended with the birth.',
      ],
    },
    refs: [
      'cond.pre-eclampsia', 'cond.eclampsia', 'cond.hellp-syndrome', 'cond.placental-abruption', 'magnesium-sulfate', 'labetalol', 'lab.platelet-count',
      'lab.ast', 'lab.alt', 'lab.creatinine', 'lab.magnesium', 'lab.urinalysis', 'proc.fetal-heart-monitoring', 'proc.positioning-in-late-pregnancy',
      'proc.cesarean-birth', 'phys.maternal-adaptations-to-pregnancy', 'tool.fetal-monitoring-trainer',
    ],
    sources: ['src.preeclampsia-acog-2020', 'src.williams-obstetrics'],
    review: 'draft',
  },
  // ───────────────────────── 4. Eclampsia before hospital ─────────────────────────
  {
    id: 'reproductive.case.eclampsia-prehospital',
    system: 'reproductive',
    title: 'Seizure in late pregnancy',
    teaser: 'A call to a 22-year-old, heavily pregnant, who is "shaking all over" on the kitchen floor',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 3,
    patient: [
      '22-year-old woman, 37 weeks pregnant in her first pregnancy, according to her partner.',
      'History: no known epilepsy, diabetes or high blood pressure. She missed her last antenatal visit. Her partner says she has had "a bad headache for two days" and swollen ankles.',
      'Medicines: prenatal vitamins. Allergies: none known. No alcohol or drug use reported.',
    ],
    stages: [
      {
        id: 'seizing',
        situation: [
          'You find her on the kitchen floor having a generalized tonic-clonic seizure: rigid, then jerking of all four limbs, with frothy saliva at the mouth. Her partner says it started about a minute ago.',
          'There is a table corner close to her head. The obvious bump of late pregnancy is visible.',
        ],
        vitals: { other: ['Actively seizing; vital signs cannot be measured yet', 'Lips dusky'] },
        question: 'What do you do while she is seizing?',
        options: [
          {
            text: 'Lift her onto the stretcher straight away and start moving to the ambulance while she is still seizing',
            quality: 'poor',
            feedback: 'Moving a seizing patient risks injury to her and to the crew, and the stairway or doorway is the worst place for the airway to need attention. Most eclamptic seizures stop within a few minutes; protect her where she is, then move.',
          },
          {
            text: 'Move the table away, cushion her head, give high-flow oxygen by mask, time the seizure and, as soon as possible, tilt her onto her left side; call for advanced life support if not already on scene',
            quality: 'best',
            feedback: 'In any seizure in pregnancy after 20 weeks, think [[cond.eclampsia|eclampsia]]. Protecting her from injury and giving oxygen support both her and the fetus, and the left tilt ([[proc.positioning-in-late-pregnancy|left uterine displacement]]) lifts the uterus off the large veins and lets secretions drain. Timing the seizure guides what comes next.',
          },
          {
            text: 'Hold her arms and legs still and place a bite block between her teeth to protect her tongue',
            quality: 'harmful',
            feedback: 'Restraining a seizing patient can cause fractures and dislocations, and anything forced into the mouth can break teeth, cause bleeding or block the airway. Clear the space around her instead and support the airway once the jerking stops.',
          },
          {
            text: 'Time the seizure, clear the space around her and get suction and oxygen ready for when the seizure stops',
            quality: 'acceptable',
            feedback: 'Safe and well organized. Oxygen can be given during the seizure, and the left tilt matters in late pregnancy from the start, so add both as soon as you can.',
          },
        ],
        after: 'The seizure stops after about 90 seconds. She lies on her left side, breathing noisily, and does not respond to her name.',
      },
      {
        id: 'postictal',
        situation: [
          'She is drowsy and confused, opening her eyes to a loud voice. There are snoring breath sounds and some saliva in her mouth.',
          'Her partner keeps asking, "Is the baby okay?"',
        ],
        vitals: { hr: 118, bp: '176/114', rr: 22, spo2: 91, on: '15 L/min non-rebreather mask', gcs: 9, other: ['Capillary glucose 92 mg/dL', 'Brisk knee reflexes', 'Swollen face and ankles'] },
        question: 'What is your treatment now?',
        options: [
          {
            text: 'Give a benzodiazepine now to prevent a further seizure, as you would after a seizure in epilepsy',
            quality: 'poor',
            scope: ADVANCED,
            feedback: 'The seizure has stopped. To prevent another eclamptic seizure, magnesium sulfate works better than [[drug.benzodiazepines|benzodiazepines]], and a benzodiazepine adds sedation to a patient whose airway is already noisy. Benzodiazepines are kept for an active seizure when magnesium is not available or not working.',
          },
          {
            text: 'Keep her on her left side, suction the mouth, support the airway with a simple adjunct if she tolerates it, keep oxygen running, then give [[magnesium-sulfate|magnesium sulfate]] per protocol',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'Airway first: positioning and suction clear the snoring and the saliva, and oxygen treats her low saturation. Magnesium sulfate is the first-line drug for eclampsia, both to stop recurrence and to protect the brain. Her normal glucose rules out hypoglycemia as the cause.',
          },
          {
            text: 'Keep her on her left side, suction, give oxygen, check glucose and request an advanced life support intercept or rapid transport to the nearest obstetric unit',
            quality: 'acceptable',
            feedback: 'For a crew that cannot give magnesium, this is the right package: airway, oxygen, a glucose check and getting her quickly to someone who can treat the cause. Pre-alert the hospital with "suspected eclampsia".',
          },
          {
            text: 'Lie her flat on her back to assess her fully, and wait for her to wake up before deciding whether she needs hospital',
            quality: 'harmful',
            feedback: 'Lying flat in late pregnancy lets the uterus press on the large veins, lowering her blood pressure and the blood flow to the fetus, and makes aspiration more likely in a drowsy patient. A seizure in late pregnancy always needs hospital care; waiting loses time before a second seizure.',
          },
        ],
        after: 'Her airway is clear and her saturation rises to 97%. Magnesium is given per protocol and she is loaded into the ambulance on her left side.',
      },
      {
        id: 'destination',
        situation: [
          'She is starting to answer simple questions. Her partner wants to drive her himself "because she seems better now".',
          'The nearest emergency department, 10 minutes away, has no obstetric or neonatal service. A hospital with a labor unit and newborn intensive care is 20 minutes away.',
        ],
        vitals: { hr: 108, bp: '168/108', rr: 18, spo2: 97, on: '15 L/min non-rebreather mask', gcs: 13 },
        question: 'Where and how does she go?',
        options: [
          {
            text: 'Go to the nearest emergency department, pre-alerting them, so that she reaches a doctor sooner',
            quality: 'acceptable',
            feedback: 'If her airway were failing or seizures were not controlled, the nearest emergency department would be right. She is now stable enough for a slightly longer journey, and going first to a hospital without obstetric care usually means a second transfer for the birth that her condition requires. Follow your regional destination policy.',
          },
          {
            text: 'Agree to let her partner drive her, as she is now talking',
            quality: 'harmful',
            feedback: 'She can seize again at any time, and in a private car no one can protect her airway or give treatment. Being more awake after a seizure is not the same as being safe.',
          },
          {
            text: 'Stay on scene to place a second intravenous line and complete a full secondary survey before leaving',
            quality: 'poor',
            feedback: 'A second line can be placed on the way. Extra time on scene delays the care that treats eclampsia, and nothing in the secondary survey changes where she needs to go.',
          },
          {
            text: 'Transport by ambulance to the hospital with obstetric and newborn care, on her left side with continuous monitoring, and give a pre-alert so the obstetric team meets you',
            quality: 'best',
            feedback: 'Eclampsia is treated definitively by obstetric care: magnesium, blood pressure control and timing the birth. When the patient is stable enough to travel, going directly to that unit with a pre-alert saves time overall. Left tilt and monitoring continue throughout.',
          },
        ],
        after: 'You leave for the obstetric center with a pre-alert. Ten minutes into the journey she stiffens and starts to jerk again.',
      },
      {
        id: 'second-seizure',
        situation: [
          'A second generalized seizure starts in the ambulance. Her first magnesium dose finished a few minutes ago.',
          'She is on her left side on the stretcher, belted in. Oxygen is running.',
        ],
        vitals: { hr: 124, bp: '180/116', spo2: 90, on: '15 L/min non-rebreather mask', other: ['Actively seizing; breathing irregular'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Keep her on her left side, protect her from injury, continue oxygen and give a further dose of [[magnesium-sulfate|magnesium sulfate]] per protocol; if seizures continue despite it, a benzodiazepine per protocol. Update the receiving team',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'A recurrent eclamptic seizure is treated with further magnesium according to protocol. A benzodiazepine is the next step if seizures continue or magnesium cannot be given, accepting the extra sedation. The hospital team needs to know before arrival so that the obstetric and anesthetic staff are ready.',
          },
          {
            text: 'Give a benzodiazepine per protocol now and update the receiving team',
            quality: 'acceptable',
            scope: ADVANCED,
            feedback: 'A benzodiazepine will usually stop the seizure and is a reasonable choice if a magnesium top-up is not in your protocol. It is second-line in eclampsia and adds airway risk, so be ready to support her breathing.',
          },
          {
            text: 'Pull over and wait for the seizure to stop before continuing, without further treatment',
            quality: 'poor',
            feedback: 'Stopping to make the scene safe for a moment can be reasonable, but leaving a recurrent eclamptic seizure untreated and delaying arrival helps neither her nor the fetus.',
          },
          {
            text: 'Give repeated magnesium boluses one after another until the jerking stops, without counting the total',
            quality: 'harmful',
            scope: ADVANCED,
            feedback: 'Magnesium has a narrow margin: excess causes loss of reflexes, then slowed breathing and, at higher levels, cardiac arrest. Doses are counted and given per protocol, and a benzodiazepine is the next step if seizures continue, not unlimited magnesium.',
          },
        ],
        after: 'The seizure stops after about a minute. You hand over at the labor unit: two seizures, their times, the magnesium doses and times, blood pressures and her glucose. The fetal heart rate is slow at first and recovers as she is stabilized.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.eclampsia|Eclampsia]] complicating unrecognized [[cond.pre-eclampsia|pre-eclampsia]] at 37 weeks.',
      points: [
        'A seizure after 20 weeks of pregnancy, or in the weeks after birth, is eclampsia until proven otherwise, even without a known blood pressure problem. Check glucose to exclude hypoglycemia.',
        'During the seizure: protect from injury, oxygen, nothing in the mouth, no restraint, and tilt onto the left side ([[proc.positioning-in-late-pregnancy|left uterine displacement]]).',
        '[[magnesium-sulfate|Magnesium sulfate]] per protocol is first-line, for both prevention of recurrence and treatment; [[drug.benzodiazepines|benzodiazepines]] are second-line.',
        'Resuscitating the mother is how the fetus is treated: a slow fetal heart rate during and after a seizure often recovers as she is stabilized.',
        'Take a stable patient directly to a unit with obstetric and newborn care, with a pre-alert; the nearest emergency department is right when the airway or seizures cannot be controlled.',
      ],
      pitfalls: [
        'Assuming epilepsy and treating with benzodiazepines alone.',
        'Laying a pregnant patient flat on her back.',
        'Restraining the patient or putting objects in her mouth.',
        'Losing count of magnesium doses, or failing to hand over the times and amounts.',
      ],
    },
    refs: [
      'cond.eclampsia', 'cond.pre-eclampsia', 'cond.seizure', 'magnesium-sulfate', 'drug.benzodiazepines', 'proc.positioning-in-late-pregnancy',
      'proc.capillary-glucose-testing', 'proc.fetal-heart-monitoring', 'dev.bag-valve-mask', 'find.headache', 'find.edema',
    ],
    sources: ['src.preeclampsia-acog-2020', 'src.williams-obstetrics'],
    review: 'draft',
  },
  // ───────────────────────── 5. Postpartum hemorrhage ─────────────────────────
  {
    id: 'reproductive.case.postpartum-hemorrhage',
    system: 'reproductive',
    title: 'Heavy bleeding after birth',
    teaser: 'A 34-year-old who gave birth quickly in the emergency department twenty minutes ago',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '34-year-old woman who arrived in advanced labor with her third pregnancy at 39 weeks and gave birth on the emergency department stretcher after a very fast labor ([[proc.vaginal-birth]]).',
      'The baby cried at once and is being cared for by the newborn team. The placenta was delivered ten minutes after the baby and has been set aside in a bowl, not yet examined.',
      'History: two previous uncomplicated vaginal births. No known bleeding disorder. Blood pressure normal throughout this pregnancy. Allergies: none known.',
    ],
    stages: [
      {
        id: 'pooling',
        situation: [
          'You notice blood pooling under her buttocks and soaking through the pads. She says she feels "a bit shaky".',
          'Her abdomen feels soft; the top of the uterus (the fundus) is above her navel and feels boggy rather than firm.',
        ],
        vitals: { hr: 108, bp: '114/70', rr: 20, spo2: 98, on: 'room air', gcs: 15, other: ['Visible blood loss already more than usual after a birth, still flowing', 'Uterus soft and high'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Weigh the soaked pads and linen to measure the blood loss, then call the doctor with the total',
            quality: 'acceptable',
            feedback: 'Measuring blood loss is important, because visual estimates usually underestimate it. But a soft, high uterus with ongoing bleeding needs hands on the uterus and a call for help first; the measuring can be done by a second person.',
          },
          {
            text: 'Call for help (activating the postpartum hemorrhage protocol), start firm [[proc.uterine-massage|uterine massage]] through the abdomen, and make sure her bladder is empty',
            quality: 'best',
            feedback: 'A soft uterus that will not contract is the commonest cause of [[cond.postpartum-hemorrhage|postpartum hemorrhage]]. Massage stimulates contraction straight away, a full bladder can stop the uterus contracting, and calling early brings the people and drugs needed if massage is not enough.',
          },
          {
            text: 'Reassure her that some bleeding after birth is normal and check again in half an hour',
            quality: 'harmful',
            feedback: 'Bleeding that is still flowing with a soft uterus is not normal blood loss. Young, healthy patients keep a normal blood pressure until a large volume has been lost, so waiting for the vital signs to change wastes the time when simple measures work best.',
          },
          {
            text: 'Start an intravenous fluid infusion and observe whether the bleeding slows by itself',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'Access and fluid may be needed, but fluid does nothing to make the uterus contract, which is the cause. Without massage and a uterotonic the bleeding continues.',
          },
        ],
        after: 'Help is on the way. With massage the uterus firms under your hand, but when you stop, it softens again and the bleeding restarts.',
      },
      {
        id: 'uterotonics',
        situation: [
          'The senior doctor arrives. One intravenous line is in place. Weighing the pads so far gives a blood loss of about one liter.',
          'She is pale and says she feels thirsty.',
        ],
        vitals: { hr: 122, bp: '102/64', rr: 22, spo2: 98, on: 'room air', gcs: 15, other: ['Uterus softens whenever massage stops'] },
        question: 'What is the next step?',
        options: [
          {
            text: 'Give the [[drug.oxytocin|oxytocin]] as a rapid, undiluted intravenous bolus to work faster',
            quality: 'harmful',
            scope: HOSPITAL_TREATMENT,
            feedback: 'A rapid, undiluted intravenous bolus of oxytocin can cause a sudden fall in blood pressure and a fast heart rate, which is dangerous in a patient who is already losing blood. It is given by the route and rate in the local protocol.',
          },
          {
            text: 'Wait for the blood count and clotting results before choosing a medicine',
            quality: 'poor',
            feedback: 'The cause in front of you is a uterus that will not stay contracted, and the treatment for that does not depend on the results. Bloods are sent now, but treatment starts at the same time.',
          },
          {
            text: 'Continue massage and give [[drug.oxytocin|oxytocin]] per protocol; place a second large-bore line; send a [[panel.cbc|blood count]], [[panel.coagulation|clotting tests]] including [[lab.fibrinogen|fibrinogen]], and a [[lab.crossmatch|crossmatch]]; give [[drug.tranexamic-acid|tranexamic acid]] early per protocol; keep measuring blood loss',
            quality: 'best',
            scope: HOSPITAL_TREATMENT,
            feedback: 'Oxytocin is the first-line uterotonic, and other uterotonics ([[drug.misoprostol|misoprostol]] and others, each with its own contraindications) follow if it is not enough. Tranexamic acid reduces bleeding by slowing clot breakdown and is given early. The bloods guide replacement, and measured loss tells the team how fast she is bleeding.',
          },
          {
            text: 'Continue massage, give oxytocin per protocol and ask a colleague to set up for blood sampling',
            quality: 'acceptable',
            scope: HOSPITAL_TREATMENT,
            feedback: 'Massage and oxytocin treat the most likely cause and are the right first steps. The second line, blood tests, crossmatch and tranexamic acid should run in parallel rather than one after another; in hemorrhage, a team does several things at once.',
          },
        ],
        after: 'With oxytocin running, the uterus becomes firm and stays firm. But bright red blood keeps trickling steadily from the vagina.',
      },
      {
        id: 'four-causes',
        situation: [
          'The uterus is now firm and well contracted, at the level of the navel. Bleeding continues: steady, bright red.',
          'Measured blood loss is now about 1.4 liters.',
        ],
        vitals: { hr: 126, bp: '98/60', rr: 22, spo2: 98, on: 'oxygen by mask', gcs: 15 },
        question: 'The uterus is firm, yet she is still bleeding. What do you do?',
        options: [
          {
            text: 'Give more oxytocin, since it worked before',
            quality: 'poor',
            feedback: 'The uterus is already contracted, so tone is no longer the main problem. More uterotonic will not stop bleeding from a tear or from a clotting problem, and it delays the search for the real cause.',
          },
          {
            text: 'Work through the other causes: examine the placenta for missing pieces, inspect the vagina, cervix and perineum for tears under good light with pain relief, and review the clotting results',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Postpartum hemorrhage has four causes: tone (a soft uterus), trauma (tears), tissue (retained placenta or membranes) and thrombin (clotting problems). Steady bright red bleeding with a firm uterus after a very fast birth suggests a tear. Each cause has its own treatment, so the search is systematic.',
          },
          {
            text: 'Ask the obstetrician to examine her for tears and retained tissue, and meanwhile apply firm pressure to any visible bleeding point',
            quality: 'acceptable',
            feedback: 'Recognising that a firm uterus with continued bleeding points to another cause, and calling the right person, is exactly right for roles that do not examine and repair. Direct pressure on a visible bleeding point buys time.',
          },
          {
            text: 'Tell her the danger has passed because the uterus is firm, and move her to the postnatal ward',
            quality: 'harmful',
            feedback: 'A firm uterus does not mean the bleeding has stopped. She has already lost a large volume and is still losing blood; on a ward, with less monitoring, shock could develop unnoticed.',
          },
        ],
        after: 'The placenta looks complete. The obstetrician finds a deep tear high in the vagina extending to the cervix, bleeding briskly. While theatre is prepared, she suddenly looks worse.',
      },
      {
        id: 'shock',
        situation: [
          'She is restless and confused, cold and clammy, and asking for her mother. Measured blood loss is now over 2 liters.',
          'The laboratory calls with the first results.',
        ],
        vitals: { hr: 138, bp: '78/44', rr: 28, spo2: 97, on: 'oxygen by mask', gcs: 13, other: ['Cold peripheries, capillary refill 4 seconds'] },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '7.9 g/dL', note: 'drawn earlier; underestimates the loss' },
          { id: 'lab.fibrinogen', label: 'Fibrinogen', value: '160 mg/dL', note: 'low for late pregnancy, when fibrinogen is normally raised' },
          { id: 'lab.platelet-count', label: 'Platelets', value: '118 ×10⁹/L' },
        ],
        question: 'What now?',
        options: [
          {
            text: 'Give a vasopressor infusion to bring her blood pressure up, so that blood products can wait for the full crossmatch',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Her low blood pressure is from lost blood. A vasopressor without volume replacement squeezes empty vessels and worsens blood flow to organs; it does not replace oxygen-carrying blood or clotting factors. Blood products cannot wait.',
          },
          {
            text: 'Give uncrossmatched [[drug.packed-red-blood-cells|red cells]] immediately while the major hemorrhage protocol is being activated',
            quality: 'acceptable',
            scope: HOSPITAL_TREATMENT,
            feedback: 'Emergency red cells are right and should not wait. On their own they do not replace the fibrinogen and other clotting factors she is losing, so the full protocol, warming and surgical control must follow at once.',
          },
          {
            text: 'Give another three liters of crystalloid quickly and recheck the blood pressure',
            quality: 'poor',
            feedback: 'Large volumes of crystalloid dilute the remaining clotting factors and red cells and cool the patient, which makes bleeding worse. Blood and clotting factors are what she needs.',
          },
          {
            text: 'Activate the [[proc.massive-transfusion|major hemorrhage protocol]]: give blood components including plasma, platelets and fibrinogen replacement per protocol, keep her warm, compress the bleeding, and take her to the operating room for repair',
            quality: 'best',
            scope: HOSPITAL_TREATMENT,
            feedback: 'This is [[cond.hemorrhagic-shock|hemorrhagic shock]] with early clotting failure: a low fibrinogen in a bleeding postpartum patient is a warning of worsening coagulopathy, up to [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]]. Replacing red cells and clotting factors together, preventing hypothermia, and stopping the bleeding surgically are all needed at once.',
          },
        ],
        after: 'Blood components are given and she is taken to the operating room, where the tear is repaired. She is monitored in a high-dependency unit overnight and recovers, then meets her baby the next morning.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.postpartum-hemorrhage|Postpartum hemorrhage]], first from uterine atony and then from a genital tract tear, leading to [[cond.hemorrhagic-shock|hemorrhagic shock]] with early coagulopathy.',
      points: [
        'Call for help early. Measure blood loss (weigh pads and linen) instead of estimating by eye; the heart rate rises and the blood pressure falls late.',
        'Think of the four causes in turn: tone, trauma, tissue and thrombin. A soft uterus is the commonest; a firm uterus with continued bleeding means look for a tear, retained tissue or a clotting problem.',
        '[[proc.uterine-massage|Uterine massage]] and an empty bladder first, then [[drug.oxytocin|oxytocin]] per protocol; other uterotonics such as [[drug.misoprostol|misoprostol]] follow, each with its own contraindications.',
        'Give [[drug.tranexamic-acid|tranexamic acid]] early per protocol; send a [[panel.cbc|blood count]], [[panel.coagulation|clotting tests]] with [[lab.fibrinogen|fibrinogen]], and a crossmatch at the start.',
        'In shock, replace blood and clotting factors through the [[proc.massive-transfusion|major hemorrhage protocol]], keep the patient warm and get surgical control; avoid large crystalloid volumes.',
      ],
      pitfalls: [
        'Being reassured by a normal blood pressure in a young patient who is still bleeding.',
        'Giving oxytocin as a rapid undiluted bolus.',
        'Repeating uterotonics when the uterus is already firm instead of looking for a tear.',
        'Treating shock with crystalloid and vasopressors instead of blood products.',
      ],
    },
    refs: [
      'cond.postpartum-hemorrhage', 'cond.hemorrhagic-shock', 'cond.disseminated-intravascular-coagulation', 'proc.uterine-massage', 'proc.vaginal-birth',
      'proc.massive-transfusion', 'drug.oxytocin', 'drug.misoprostol', 'drug.tranexamic-acid', 'drug.packed-red-blood-cells', 'lab.fibrinogen',
      'lab.hemoglobin', 'lab.crossmatch', 'panel.coagulation', 'phys.puerperium', 'phys.labor',
    ],
    sources: ['src.pph-acog-2017', 'src.who-pph-2012', 'src.williams-obstetrics'],
    review: 'draft',
  },
];

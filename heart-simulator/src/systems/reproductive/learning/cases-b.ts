import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Reproductive cases, part B (plan cases 6–10): an unplanned birth in an ambulance, scrotal pain in a teenager, pelvic
 * infection, urinary symptoms from the prostate and a new breast lump. Patients are synthetic and every value is a
 * teaching value. `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing
 * order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const ADVANCED: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const PRESCRIBER: PlatformRole[] = ['er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 6. Imminent birth in an ambulance ─────────────────────────
  {
    id: 'reproductive.case.imminent-birth-prehospital',
    system: 'reproductive',
    title: 'Urge to push in the back of an ambulance',
    teaser: 'A 29-year-old at full term whose contractions are two minutes apart, twenty-five minutes from the hospital',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'nursing-student', 'medical-student', 'general'],
    difficulty: 2,
    patient: [
      '29-year-old woman in her second pregnancy, at 39 weeks by her antenatal records. Her first baby was born after a short, uncomplicated labor.',
      'Antenatal care: regular visits, one [[proc.obstetric-ultrasound|ultrasound]] that showed a single baby with the placenta away from the cervix, no high blood pressure, no known problems.',
      'Medicines: prenatal vitamins. Allergies: none known.',
      'This episode: contractions started two hours ago. Her waters broke (clear fluid) twenty minutes ago, just before the crew arrived. Her partner is with her.',
    ],
    stages: [
      {
        id: 'recognition',
        situation: [
          'Ten minutes into the transport she grips the rail and says, "I need to push, the baby is coming."',
          'Contractions come every two minutes and last about a minute. Between them she can talk. She says she feels pressure in her bottom, as she did just before her first baby was born.',
          'With her consent and her partner present, you look at the perineum during a contraction: the perineum bulges and the top of the baby\'s head is visible ([[find.signs-of-labor|crowning]]).',
        ],
        vitals: { hr: 104, bp: '124/78', rr: 22, spo2: 99, on: 'room air', gcs: 15, other: ['No bleeding beyond a little blood-stained mucus', 'Fluid on the pad is clear'] },
        question: 'What do you do now?',
        options: [
          {
            text: 'Keep driving at speed and tell her to cross her legs and hold the baby in until you reach the hospital',
            quality: 'harmful',
            feedback: 'A crowning head will be born whether or not the vehicle is moving, and trying to hold the baby back by pressing the legs together or the head in place can injure both of them. Birth in a speeding vehicle is also unsafe for everyone in the back. Once the head is crowning, the plan changes from transport to [[proc.vaginal-birth|assisting the birth]].',
          },
          {
            text: 'Ask the driver to stop somewhere safe, warm the compartment, open the obstetric kit, call for a second crew if one is available and notify the receiving obstetric unit, while you position her and explain what will happen',
            quality: 'best',
            feedback: 'Crowning in a woman who has given birth before means birth is minutes away. Stopping lets you work safely with both hands, warmth protects the newborn from [[cond.hypothermia|cooling]], and a second crew gives the baby its own caregiver. A calm explanation helps her follow your guidance during the next contractions.',
          },
          {
            text: 'Ask about her pregnancy (how many weeks, whether more than one baby is expected, any problems the midwife mentioned) while a colleague prepares the kit, then decide whether to stop',
            quality: 'acceptable',
            feedback: 'These are exactly the right questions: preterm birth, twins or a known problem would change who you call and what you prepare. Ask them quickly while you prepare, not instead of preparing, because with a crowning head the decision to stop is already made.',
          },
          {
            text: 'Do a vaginal examination with your fingers to measure how far the cervix has opened before deciding anything',
            quality: 'poor',
            feedback: 'A visible head at the opening tells you all you need. Internal examination is outside most prehospital scopes, adds infection risk after the waters have broken and gives no information that changes your plan. Look, do not probe.',
          },
        ],
        after: 'The ambulance pulls into a safe lay-by. The heater is on, the kit is open, a second crew is on its way and the obstetric unit has been told.',
      },
      {
        id: 'head-delivers',
        situation: [
          'She is lying semi-upright on the stretcher with clean pads under her. With the next contraction the head stretches the perineum.',
          'You place a flat hand gently on the head to stop it from popping out suddenly and ask her to pant through the peak of the contraction. The head is born slowly, face down, then turns to one side.',
          'You run a finger around the baby\'s neck and feel a loop of umbilical cord. It is loose.',
        ],
        vitals: { hr: 112, bp: '128/80', rr: 24, spo2: 99, on: 'room air', gcs: 15 },
        question: 'What do you do about the loop of cord?',
        options: [
          {
            text: 'Clamp the cord in two places and cut between the clamps before the shoulders are born',
            quality: 'harmful',
            scope: ADVANCED,
            feedback: 'Cutting the cord before the body is born removes the baby\'s only supply of oxygen until it can breathe. If the shoulders then get stuck ([[cond.shoulder-dystocia|shoulder dystocia]]) the baby has no reserve. Cutting is kept for the rare cord that is too tight to slip over the head, which this one is not.',
          },
          {
            text: 'Pull gently on the baby\'s head to speed up the birth of the shoulders so you can deal with the cord sooner',
            quality: 'poor',
            feedback: 'Pulling on the head can stretch the nerves of the neck and shoulder (the brachial plexus) and does not help the cord. The shoulders are usually born with the next contraction as the body rotates. Support the head and let the contraction do the work.',
          },
          {
            text: 'Leave the loop alone and support the head; a loose loop does not stop the birth',
            quality: 'acceptable',
            feedback: 'Many babies are born with a loose loop that is simply lifted away afterwards, and the body can be born through it. Easing the loop over the head first is a little better, because it stops the cord from being pulled tight as the body is born, and it takes only a moment.',
          },
          {
            text: 'Hook a finger under the loop and ease it gently over the baby\'s head, then support the head and wait for the next contraction',
            quality: 'best',
            feedback: 'A cord around the neck (a nuchal cord) is common and is usually loose. Slipping it over the head keeps blood flowing through it while the body is born. The next contraction will bring the shoulders: guide the head gently downward for the upper shoulder, then upward for the lower one, without pulling.',
          },
        ],
        after: 'You ease the loop over the head. With the next contraction the shoulders and body are born into your hands. The time is noted.',
      },
      {
        id: 'newborn',
        situation: [
          'The baby is a term-looking girl. She is wet, bluish and floppy for the first few seconds and has not yet cried.',
          'The cord is still attached and pulsating. Her mother asks, "Is she all right? Why isn\'t she crying?"',
          'The second crew has just arrived.',
        ],
        vitals: { other: ['Newborn: not yet crying, some flexion of the limbs, color bluish', 'Mother: alert, a small trickle of blood from the vagina'] },
        question: 'What is the first care of the newborn?',
        options: [
          {
            text: 'Suction the mouth and nose deeply with a catheter straight away, before drying, to clear the fluid',
            quality: 'poor',
            feedback: 'Routine suctioning is not recommended for a newborn whose airway is not blocked: it delays drying and stimulation, and deep suction at the back of the throat can slow the heart. Suction is kept for secretions that obstruct breathing or for a baby who needs ventilation. See [[proc.neonatal-resuscitation]].',
          },
          {
            text: 'Hold her upside down by the ankles and pat her back firmly to make her cry',
            quality: 'harmful',
            feedback: 'Hanging a newborn by the ankles and slapping her can injure her and wastes the minute that matters. Drying and rubbing the back is the stimulation that works; a baby who still does not breathe after that needs ventilation, not harder stimulation.',
          },
          {
            text: 'Dry her thoroughly with a warm towel on her mother\'s abdomen, swap the wet towel for a dry one, rub her back, keep her head in a neutral position and watch her breathing, tone and heart rate',
            quality: 'best',
            feedback: 'Drying warms and stimulates at the same time, and most newborns begin to breathe and cry within seconds of it. Keeping her on her mother\'s skin limits [[phys.thermoregulation|heat loss]], which newborns suffer quickly. If she were still not breathing well after drying and stimulation, the next step would be ventilation with a bag and mask, within the first minute of life.',
          },
          {
            text: 'Clamp and cut the cord at once and move her to the stretcher at the back of the ambulance to examine her properly',
            quality: 'acceptable',
            feedback: 'If she needed ventilation, moving her to a firm, warm surface where you can work would be right, and cutting the cord would be part of that. For a baby who is likely to respond to drying, early clamping is not needed: delaying it (generally at least 30 seconds, per local protocol) in a baby who does not need resuscitation is recommended. Dry and stimulate first, on her mother.',
          },
        ],
        after: 'Within twenty seconds of drying she takes a big breath, grimaces and cries. Her color pinks up and she flexes her arms and legs. She stays skin to skin under a dry towel and a hat.',
      },
      {
        id: 'third-stage',
        situation: [
          'Two minutes after birth the cord has stopped pulsating and is clamped and cut per protocol. The baby is crying, pink centrally and feeding at the breast.',
          'Five minutes later the placenta has not yet been delivered. There is a small, steady trickle of blood.',
          'The obstetric unit is twenty-five minutes away.',
        ],
        vitals: { hr: 98, bp: '120/76', rr: 18, spo2: 99, on: 'room air', gcs: 15, other: ['Newborn: crying, pink, active, breathing about 50 per minute', 'Estimated blood loss so far: small'] },
        question: 'What do you do about the placenta?',
        options: [
          {
            text: 'Stay at the roadside until the placenta has been delivered so you can check that it is complete',
            quality: 'poor',
            feedback: 'The third stage can take up to about half an hour, and nothing about waiting at the roadside makes it safer. Mother and baby are stable now; transport them together to the obstetric unit and deliver the placenta on the way if it comes.',
          },
          {
            text: 'Pull firmly on the cord to deliver the placenta now and stop the bleeding',
            quality: 'harmful',
            feedback: 'Strong traction on the cord before the placenta has separated can snap the cord or turn the uterus inside out (uterine inversion), which causes sudden, severe bleeding and shock. Controlled cord traction is a trained-staff technique; in the field the placenta is allowed to deliver by itself.',
          },
          {
            text: 'Start transport now with mother and baby together and warm; do not pull on the cord; feel the top of the uterus (the fundus) through the abdomen and watch the bleeding on the way',
            quality: 'best',
            feedback: 'Moving now gets both patients to the team that can handle any problem of the third stage. Checking the fundus tells you whether the uterus is contracting; a firm uterus clamps the vessels of the placental bed. Breastfeeding helps, because nipple stimulation releases [[drug.oxytocin|oxytocin]].',
          },
          {
            text: 'Give [[drug.oxytocin|oxytocin]] now, per local protocol, after checking there is no second baby, then transport',
            quality: 'acceptable',
            scope: ['paramedic', 'er-nurse', 'er-doctor'],
            feedback: 'Where the service carries it and protocol allows, a uterotonic after birth reduces bleeding, and feeling the abdomen first to exclude a second baby is the essential safety check. It does not replace transport and watching the fundus, and protocols differ on whether it is given before or after the placenta.',
          },
        ],
        after: 'You transport mother and baby together. On the way the cord lengthens, there is a small gush of blood and the placenta is delivered by itself into a bowl. You bag it to take to the hospital.',
      },
      {
        id: 'soft-uterus',
        situation: [
          'Ten minutes after the placenta, the bleeding has increased: the pad under her is soaked and blood is pooling between her legs.',
          'Through the abdomen the top of the uterus feels soft, bulky and above the level of the navel. She says she feels light-headed.',
          'The baby is still at the breast.',
        ],
        vitals: { hr: 118, bp: '108/66', rr: 22, spo2: 98, on: 'room air', gcs: 15, other: ['Pale and sweaty', 'Estimated blood loss now more than expected (soaked pads)'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Lay her flat, give high-flow oxygen and wait for the hospital team, since the placenta is already out',
            quality: 'poor',
            feedback: 'Delivery of the placenta does not end the risk: a soft uterus is the commonest cause of bleeding after birth ([[cond.postpartum-hemorrhage|postpartum hemorrhage]]). Oxygen does not stop the bleeding, and every minute of a soft uterus adds to the loss. Her rising heart rate is an early warning sign.',
          },
          {
            text: 'Massage the uterus firmly through the abdomen until it feels hard, keep the baby at the breast, call ahead that you are bringing a postpartum hemorrhage, and gain intravenous access with a uterotonic per protocol where your scope allows',
            quality: 'best',
            feedback: 'A soft, high uterus after birth means [[cond.postpartum-hemorrhage|uterine atony]]. [[proc.uterine-massage|Fundal massage]] makes it contract and squeeze the bleeding vessels, breastfeeding releases oxytocin, and the pre-alert lets the obstetric team prepare. A heart rate rising while blood pressure is still normal is how bleeding shows early in young, healthy patients.',
          },
          {
            text: 'Pack the vagina tightly with gauze to stop the bleeding',
            quality: 'harmful',
            feedback: 'The bleeding comes from inside the uterus, so packing the vagina only hides it: blood collects behind the pack while you think it has stopped. The treatment of atony is to make the uterus contract. External pressure on the uterus, not packing, is the prehospital tool.',
          },
          {
            text: 'Recheck her vital signs every five minutes and record the blood loss carefully while continuing transport',
            quality: 'acceptable',
            feedback: 'Repeated vital signs and an estimate of blood loss are part of the care, and transport is right. On their own they treat nothing: the soft uterus needs massage now, and the receiving team needs warning.',
          },
        ],
        after: 'Under firm massage the uterus hardens to a grapefruit-sized ball below the navel and the bleeding slows to a trickle. You hand mother, baby and placenta over to the obstetric team with a clear account of times and blood loss.',
      },
    ],
    debrief: {
      diagnosis: 'Precipitate (rapid) term birth in an ambulance, with a loose nuchal cord, a newborn who responded to drying and stimulation, and early postpartum bleeding from uterine atony that responded to fundal massage.',
      points: [
        'A crowning head in a woman who has given birth before means birth within minutes: stop, warm, prepare and call for a second crew, because there are now two patients.',
        'Support the head to control its birth, slip a loose nuchal cord over the head, and never pull on the baby or clamp the cord early without a reason.',
        'Most newborns need only warmth, drying and stimulation; a baby who still does not breathe well after that needs bag-mask ventilation within the first minute ([[proc.neonatal-resuscitation]], [[proc.newborn-assessment]]).',
        'Do not wait at the scene for the placenta and never pull on the cord; transport mother and baby together.',
        'After the placenta, a soft high uterus means [[cond.postpartum-hemorrhage|atony]]: massage it, keep the baby at the breast and call ahead.',
      ],
      pitfalls: [
        'Trying to delay a birth that is already happening.',
        'Deep routine suctioning of a newborn whose airway is clear.',
        'Forgetting the mother once the baby cries: [[phys.puerperium|the first hour after birth]] is when heavy bleeding starts.',
        'Reading a normal blood pressure as reassurance while the heart rate climbs.',
      ],
    },
    refs: [
      'proc.vaginal-birth',
      'phys.labor',
      'find.signs-of-labor',
      'proc.newborn-assessment',
      'proc.neonatal-resuscitation',
      'cond.shoulder-dystocia',
      'cond.postpartum-hemorrhage',
      'proc.uterine-massage',
      'drug.oxytocin',
      'phys.puerperium',
    ],
    sources: ['src.williams-obstetrics', 'src.neonatal-resus-2025', 'src.pph-acog-2017', 'src.who-pph-2012'],
    review: 'draft',
  },

  // ───────────────────────── 7. Testicular torsion ─────────────────────────
  {
    id: 'reproductive.case.testicular-torsion',
    system: 'reproductive',
    title: 'Sudden severe scrotal pain in a teenager',
    teaser: 'A 15-year-old who woke at dawn with pain "in his stomach" and has been sick twice',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '15-year-old boy, brought to the emergency department by his mother three hours after the pain began.',
      'History: healthy. A similar but brief episode of left-sided groin pain a few months ago that settled by itself within an hour; he told no one.',
      'Medicines: none. Allergies: none known. Not sexually active, he says when asked privately.',
      'This episode: woke at about 5 a.m. with sudden, severe pain in the lower abdomen and left groin, then vomited twice. No injury, no urinary symptoms, no fever.',
    ],
    stages: [
      {
        id: 'triage',
        situation: [
          'He lies very still on the stretcher with his knees drawn up, pale and sweating. When asked where it hurts he points to his lower abdomen and says, "My stomach."',
          'His mother thinks it is a stomach bug, because his younger sister had one last week.',
          'He looks embarrassed and avoids eye contact.',
        ],
        vitals: { hr: 112, bp: '132/78', rr: 20, spo2: 99, on: 'room air', temp: 36.9, gcs: 15, other: ['Pain 9 out of 10', 'Nauseated'] },
        question: 'What is the most important next step?',
        options: [
          {
            text: 'Explain why it matters, offer a chaperone and privacy, and examine the scrotum and testes as well as the abdomen',
            quality: 'best',
            feedback: 'Boys and young men with [[cond.testicular-torsion|testicular torsion]] often describe the pain as abdominal, because the testis shares its nerve supply with the lower abdomen. Sudden severe pain with vomiting in a teenage boy is torsion until proved otherwise, and the diagnosis is made by looking at and feeling the scrotum ([[proc.testicular-examination]]). Privacy and a plain explanation make the examination possible.',
          },
          {
            text: 'Give pain relief and an antiemetic first, then examine him once he is more comfortable',
            quality: 'acceptable',
            scope: ADVANCED,
            feedback: 'Treating pain and nausea is right and does not hide the diagnosis. The risk is that comfort becomes a reason to wait: the examination should follow straight away, because the testis loses blood supply with every hour of twisting.',
          },
          {
            text: 'Examine the abdomen, find it soft, and treat him for gastroenteritis with fluids and an antiemetic',
            quality: 'poor',
            feedback: 'A soft abdomen with severe pain should prompt a wider search, not reassurance. Gastroenteritis seldom starts with sudden severe pain before the vomiting, and an abdominal examination alone misses the scrotum, which is where the problem is.',
          },
          {
            text: 'Send him to the waiting room with oral pain relief until a doctor is free, since his vital signs are stable',
            quality: 'harmful',
            feedback: 'Stable vital signs say nothing about the blood supply of a twisted testis. Time is what decides whether it can be saved, so sudden severe scrotal or groin pain in a young male is triaged as an emergency, not a waiting-room complaint.',
          },
        ],
        after: 'With his consent, his mother waiting behind the curtain and a nurse as chaperone, you examine him.',
      },
      {
        id: 'examination',
        situation: [
          'The left side of the scrotum is swollen and red. The left testis sits higher than the right and lies horizontally rather than vertically.',
          'It is exquisitely tender all over. Stroking the inner left thigh does not make the left testis rise (the cremasteric reflex is absent on that side); on the right the reflex is present.',
          'Lifting the testis does not ease the pain. The abdomen is soft. A urine test is normal.',
        ],
        vitals: { hr: 108, bp: '130/76', rr: 18, spo2: 99, on: 'room air', temp: 36.9, gcs: 15 },
        results: [{ id: 'lab.urinalysis', label: 'Urinalysis', value: 'No leukocytes, nitrite or blood', note: 'Teaching value' }],
        question: 'The time since the pain began is now about three and a half hours. What do you do?',
        options: [
          {
            text: 'Order a formal [[proc.scrotal-ultrasound|scrotal ultrasound]] with Doppler and call urology once the report is back',
            quality: 'poor',
            feedback: 'Imaging helps when the picture is unclear. Here every classic sign is present: sudden onset, vomiting, a high-riding horizontal testis and an absent cremasteric reflex. Waiting for a scan that may not be available for hours trades away testicular tissue, and a scan showing some flow does not fully exclude torsion.',
          },
          {
            text: 'Call the urology or surgical team now for emergency scrotal exploration, keep him nil by mouth and do not delay for imaging',
            quality: 'best',
            feedback: 'When the clinical picture is this clear, torsion is a surgical diagnosis and the operation is both the test and the treatment. The chance of saving the testis falls the longer it is twisted (it is highest in the first few hours, often taught as about six), so the call to the surgeon is the most important action you take.',
          },
          {
            text: 'Diagnose [[cond.epididymitis|epididymitis]], start antibiotics and arrange review in two days',
            quality: 'harmful',
            feedback: 'Epididymitis usually builds up over a day or more, often with urinary symptoms or fever, and the cremasteric reflex is usually kept. Treating a torsion as infection sends the patient home with a dying testis. When torsion cannot be excluded, it is treated as torsion.',
          },
          {
            text: 'Ask for a bedside Doppler ultrasound by the emergency physician while the urology team is being called',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'A quick bedside scan by a skilled operator can add information without delay, as long as the call to the surgeon has already gone out and the scan does not hold anything up. A reassuring scan does not overrule a classic clinical picture.',
          },
        ],
        after: 'The urology registrar is on the way and the operating room is being prepared; they expect to start in about forty minutes.',
      },
      {
        id: 'preparation',
        situation: [
          'He is still in severe pain and has vomited again. He asks for something to drink.',
          'His mother asks why he is going to surgery without a scan.',
        ],
        vitals: { hr: 110, bp: '128/74', rr: 20, spo2: 99, on: 'room air', temp: 37.0, gcs: 15, other: ['Pain 8 out of 10'] },
        question: 'What do you do while the operating room is prepared?',
        options: [
          {
            text: 'Hold pain relief so that the surgeon can examine the testis without it',
            quality: 'poor',
            feedback: 'Withholding pain relief does not make the diagnosis safer: the findings that matter do not disappear with adequate analgesia, and severe untreated pain is harmful in itself. Give pain relief and document the examination.',
          },
          {
            text: 'Give intravenous pain relief such as [[morphine]] or [[fentanyl]] and an antiemetic such as [[ondansetron]] per protocol, keep him nil by mouth, and explain the plan to him and his mother in plain words',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'Good analgesia and an antiemetic ([[drug.antiemetics]]) make him comfortable and ready for anesthesia, and fasting lowers the risk of vomiting and aspiration under general anesthesia. A clear explanation answers his mother: when the signs are this typical, the operation is faster and more reliable than a scan, and delay is what loses testes.',
          },
          {
            text: 'Attempt manual detorsion (rotating the testis outward, toward the thigh) with analgesia, as a bridge while the operating room is prepared',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'In trained hands, manual detorsion can restore blood flow when surgery will be delayed; relief of pain and a lower, vertical testis suggest it worked. It is a bridge, not a treatment: surgery is still needed to confirm full untwisting and fix both testes. Most testes twist inward, but not all, so a rotation that worsens the pain is reversed.',
          },
          {
            text: 'Let him eat and drink, as surgery has not yet been confirmed by imaging',
            quality: 'harmful',
            feedback: 'A full stomach delays a time-critical operation or raises the risk of aspiration during anesthesia. The surgical plan is already made on clinical grounds; he stays nil by mouth.',
          },
        ],
        after: 'With intravenous analgesia his pain settles to 4 out of 10. He goes to the operating room about four and a half hours after the pain began.',
      },
      {
        id: 'operation',
        situation: [
          'At operation the left testis is twisted twice around the spermatic cord ([[anat.scrotum-and-spermatic-cord]]) and is dark. After untwisting and warm packs, its color slowly improves and it bleeds when nicked.',
          'The surgeon keeps the testis and stitches it in place, and fixes the right testis too.',
          'Back on the ward, he is drowsy but comfortable. He asks you quietly whether he will "still be normal".',
        ],
        vitals: { hr: 84, bp: '118/70', rr: 16, spo2: 98, on: 'room air', temp: 36.8, gcs: 15, other: ['Pain 3 out of 10'] },
        question: 'How do you answer him?',
        options: [
          {
            text: 'Tell him everything is now perfectly normal and nothing will ever go wrong',
            quality: 'poor',
            feedback: 'False certainty is not kind: a testis that was twisted for hours can shrink later, and the surgeon will want to check it at follow-up. He deserves an honest answer he can trust if questions come up later.',
          },
          {
            text: 'Tell him he should ask the surgeon, as it is not your place to discuss it',
            quality: 'acceptable',
            feedback: 'Pointing him to the surgeon for detail is reasonable, especially about this testis\'s long-term outlook. But a brief, honest answer now, and a promise that the surgeon will explain more, meets his worry without overstepping.',
          },
          {
            text: 'Answer honestly in plain words: the testis was saved and both sides are now fixed so this cannot easily happen again; the surgeon will check it at follow-up because a testis that was twisted can sometimes shrink, and he can ask any question in private',
            quality: 'best',
            feedback: 'Teenagers often worry about fertility and appearance but find it hard to ask. An honest, private answer, including the uncertainty, builds trust. Fixing the other side matters because the anatomy that allowed the twist (a testis that hangs freely) is usually present on both sides.',
          },
          {
            text: 'Tell him, in front of the other patients in the bay, that one testis is enough for fertility anyway',
            quality: 'harmful',
            feedback: 'Discussing his genitals within earshot of others breaches his privacy and dignity, and an unasked-for reassurance about fertility can frighten more than it helps. Private, honest conversation is the standard, whatever the age.',
          },
        ],
        after: 'He asks two more questions, which you answer, and says he feels better knowing what happened.',
      },
      {
        id: 'discharge',
        situation: [
          'The next morning he is ready to go home. His mother mentions the earlier brief episode of groin pain that he has now told her about.',
        ],
        vitals: { hr: 76, bp: '116/68', rr: 14, spo2: 99, on: 'room air', temp: 36.7, gcs: 15 },
        question: 'What is the most important discharge teaching?',
        options: [
          {
            text: 'Any future sudden, severe pain in the scrotum, groin or lower abdomen needs the emergency department straight away, not waiting to see if it settles; arrange surgical follow-up and explain wound care and activity limits',
            quality: 'best',
            feedback: 'His earlier brief episode was probably a twist that untwisted by itself; it is a common history before a full torsion. Teaching him and his family that sudden scrotal pain is an emergency is the lesson most likely to protect him and others they talk to.',
          },
          {
            text: 'Give a leaflet about wound care and follow-up only',
            quality: 'acceptable',
            feedback: 'Wound care and follow-up are needed, but the leaflet misses the point of this admission: they waited three hours because they did not know scrotal pain is an emergency. Say it, and check that they understood.',
          },
          {
            text: 'Tell them the earlier episode was unrelated and not worth mentioning to anyone',
            quality: 'poor',
            feedback: 'Short, self-settling episodes of severe testicular pain can be intermittent torsion. Dismissing it teaches the family the wrong lesson.',
          },
          {
            text: 'Advise him to treat any future testicular pain at home with ice and pain relief for a day before seeking care',
            quality: 'harmful',
            feedback: 'Although both sides are now fixed, other causes of acute scrotal pain also need prompt assessment, and a day at home is exactly the delay that costs a testis. Sudden scrotal pain is assessed the same day, urgently.',
          },
        ],
        after: 'He goes home with a follow-up appointment and his mother repeats the warning back to you in her own words.',
      },
    ],
    debrief: {
      diagnosis: 'Left testicular torsion, saved at emergency exploration about four and a half hours after onset, with fixation of both testes.',
      points: [
        'Sudden severe scrotal, groin or lower abdominal pain with vomiting in a boy or young man is [[cond.testicular-torsion|torsion]] until proved otherwise; always examine the scrotum ([[find.scrotal-pain]]).',
        'A high-riding, horizontal, very tender testis with an absent cremasteric reflex makes the diagnosis clinically; do not wait for imaging when the picture is clear.',
        'The chance of saving the testis falls with time, so the call to the surgeon is the critical action; [[proc.scrotal-ultrasound|ultrasound]] is for unclear cases and must not delay surgery.',
        'Give good analgesia and an antiemetic, keep the patient nil by mouth, and explain the plan.',
        'Brief, self-resolving episodes of testicular pain in the past can be intermittent torsion.',
      ],
      pitfalls: [
        'Examining only the abdomen of a teenager who says "stomach pain".',
        'Calling it [[cond.epididymitis|epididymitis]] without the gradual onset, urinary symptoms or fever that usually go with it.',
        'Letting a normal scan or stable vital signs overrule a classic clinical picture.',
        'Holding pain relief "for the surgeon".',
      ],
    },
    refs: [
      'cond.testicular-torsion',
      'find.scrotal-pain',
      'proc.testicular-examination',
      'proc.scrotal-ultrasound',
      'cond.epididymitis',
      'anat.testes',
      'anat.scrotum-and-spermatic-cord',
      'drug.antiemetics',
      'lab.urinalysis',
    ],
    sources: ['src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 8. Pelvic inflammatory disease ─────────────────────────
  {
    id: 'reproductive.case.pelvic-inflammatory-disease',
    system: 'reproductive',
    title: 'Pelvic pain, fever and discharge',
    teaser: 'A 22-year-old with four days of lower abdominal pain that hurts more during sex',
    setting: 'clinic',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor', 'general'],
    difficulty: 2,
    patient: [
      '22-year-old woman seen at an urgent-care clinic.',
      'History: no previous pelvic infections. Uses a combined oral contraceptive pill, and says she sometimes misses doses.',
      'Sexual history (taken in private): one new male partner for the past two months; condoms used sometimes. A previous partner earlier in the year.',
      'Medicines: the pill. Allergies: none known.',
      'This episode: four days of dull, two-sided lower abdominal pain, worse during sex (deep dyspareunia), a change in vaginal discharge and feeling feverish. Last period three weeks ago, lighter than usual.',
    ],
    stages: [
      {
        id: 'history',
        situation: [
          'She is uncomfortable but walking. She says, "I\'m on the pill, so I can\'t be pregnant."',
          'She has had some spotting between periods this month. No urinary burning. No vomiting.',
        ],
        vitals: { hr: 96, bp: '118/72', rr: 16, spo2: 99, on: 'room air', temp: 38.2, gcs: 15, other: ['Pain 6 out of 10'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Accept that she is on the pill, skip the pregnancy test and start treatment for a urinary infection',
            quality: 'harmful',
            feedback: 'Missed pills mean pregnancy is possible, and [[cond.ectopic-pregnancy|ectopic pregnancy]] can present with exactly this pain and irregular bleeding. Her symptoms do not fit a [[cond.urinary-tract-infection|urinary infection]] either. Every person who could be pregnant and has pelvic pain needs a pregnancy test, whatever contraception they use.',
          },
          {
            text: 'Do a urine [[lab.hcg|pregnancy test]] now, complete a respectful sexual and reproductive history, and examine the abdomen',
            quality: 'best',
            feedback: 'A pregnancy test comes first because it changes everything that follows: a positive test turns this into an ectopic pregnancy assessment. A private, non-judgmental [[proc.sexual-and-reproductive-history|sexual history]] (partners, practices, protection, past infections, pregnancy plans) gives the context for [[find.pelvic-pain|pelvic pain]] with fever and new discharge.',
          },
          {
            text: 'Send a urine sample for [[lab.urinalysis|urinalysis]] and ask her to return in a day if she is no better',
            quality: 'poor',
            feedback: 'Urinalysis is a reasonable part of the work-up, but sending her away with fever, pelvic pain and new discharge, without a pregnancy test or an examination, misses both an infection that can damage the tubes and a possible ectopic pregnancy.',
          },
          {
            text: 'Arrange a pelvic ultrasound as the first test',
            quality: 'acceptable',
            feedback: '[[proc.pelvic-ultrasound|Ultrasound]] is useful when an abscess, a twisted ovary or an ectopic pregnancy is suspected, but it is not the first step: the pregnancy test and the examination decide whether it is needed and how urgently.',
          },
        ],
        after: 'The pregnancy test is negative. She agrees to an examination with a chaperone.',
      },
      {
        id: 'examination',
        situation: [
          'The lower abdomen is tender on both sides without guarding or rebound. There is no tenderness in the right upper quadrant.',
          'On [[proc.pelvic-examination|speculum examination]] the cervix is red and bleeds easily, with yellow discharge from the opening. Moving the cervix on bimanual examination causes sharp pain (cervical motion tenderness), and both adnexa are tender. No mass is felt.',
          'Vaginal and cervical swabs are taken for nucleic acid amplification tests for [[cond.chlamydia-and-gonorrhea|chlamydia and gonorrhea]].',
        ],
        vitals: { hr: 94, bp: '116/70', rr: 16, spo2: 99, on: 'room air', temp: 38.1, gcs: 15 },
        results: [
          { id: 'lab.hcg', label: 'Urine pregnancy test', value: 'Negative', note: 'Teaching value' },
          { id: 'lab.urinalysis', label: 'Urinalysis', value: 'A few white cells, nitrite negative', note: 'Teaching value' },
        ],
        question: 'The swab results will take two to three days. What now?',
        options: [
          {
            text: 'Wait for the swab results before deciding whether to treat',
            quality: 'poor',
            feedback: 'A negative swab does not exclude [[cond.pelvic-inflammatory-disease|pelvic inflammatory disease]], which is often caused by several organisms, and each day of untreated infection adds to the risk of tubal scarring. The diagnosis is clinical and treatment starts on the day it is suspected.',
          },
          {
            text: 'Diagnose pelvic inflammatory disease on clinical grounds and start a broad-spectrum antibiotic regimen today that covers gonorrhea, chlamydia and anaerobes, following current guidance',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Pelvic or lower abdominal pain in a sexually active young woman with cervical motion, uterine or adnexal tenderness, and no other explanation, is enough to treat. Her fever, discharge and friable cervix make it more likely. Early empirical [[drug.antibiotics-sexually-transmitted-infections|antibiotics]] protect fertility; the swabs guide partner care and public health, not the decision to start.',
          },
          {
            text: 'Send her for a pelvic ultrasound today and start antibiotics if it shows an abscess',
            quality: 'acceptable',
            feedback: 'Ultrasound is worth doing if she is very unwell, a mass is felt or she fails to improve, because a tubo-ovarian abscess changes the plan. Treatment should not depend on it, though: a normal scan is common in pelvic inflammatory disease.',
          },
          {
            text: 'Tell her the discharge is a normal variation and that the pain is probably from her period',
            quality: 'harmful',
            feedback: 'Fever, cervical motion tenderness and purulent discharge are not normal. Missing pelvic inflammatory disease can lead to chronic pelvic pain, [[cond.infertility|infertility]] and later ectopic pregnancy.',
          },
        ],
        after: 'Antibiotics are prescribed. Next you decide where she should be treated.',
      },
      {
        id: 'setting',
        situation: [
          'She is not vomiting, can swallow tablets and has no peritoneal signs. She lives with a friend and has a phone.',
          'She asks whether she has to stay in hospital and whether she should douche to "clean it out".',
        ],
        vitals: { hr: 92, bp: '118/72', rr: 16, spo2: 99, on: 'room air', temp: 38.0, gcs: 15 },
        question: 'What is the best plan?',
        options: [
          {
            text: 'Treat her as an outpatient, review her in about three days to confirm improvement, explain the warning signs that need urgent return, and advise against douching',
            quality: 'best',
            feedback: 'Outpatient treatment is appropriate for mild to moderate disease when the patient can take tablets and be followed up. Review within about 72 hours checks that she is improving; if not, she needs re-examination and often admission. Douching can push organisms upward and is linked to pelvic infection, so it is discouraged.',
          },
          {
            text: 'Admit her for intravenous antibiotics because she has a fever',
            quality: 'acceptable',
            feedback: 'Admission is not wrong, and it is needed when a surgical emergency cannot be excluded, an abscess is present, she is pregnant, severely ill or cannot take or tolerate oral treatment. Mild to moderate disease like hers usually does as well with oral treatment at home, so admission adds cost and disruption without clear benefit here.',
          },
          {
            text: 'Give a single dose of an antibiotic and no follow-up, since she feels well enough to walk',
            quality: 'poor',
            feedback: 'A single dose treats an uncomplicated cervical infection, not an infection of the upper genital tract, which needs a full course. Without follow-up, a failing treatment or an abscess may be found too late.',
          },
          {
            text: 'Agree that douching daily will help clear the infection while she takes the tablets',
            quality: 'harmful',
            feedback: 'Douching disturbs the normal vaginal flora and may carry organisms upward; it does not treat infection and can make it worse.',
          },
        ],
        after: 'She goes home on oral treatment with a review booked and a written list of warning signs.',
      },
      {
        id: 'partners',
        situation: [
          'Before she leaves she asks what to tell her partner. She is worried he will be angry.',
          'She also asks whether she can have sex again once she feels better.',
        ],
        question: 'What do you advise?',
        options: [
          {
            text: 'Phone her partner yourself and tell him the diagnosis, so that he gets treated',
            quality: 'harmful',
            feedback: 'Telling anyone her diagnosis without her consent breaches confidentiality and can put her at risk. Partner notification is done with her agreement: by her, by the clinic with her permission, or through local partner-notification services.',
          },
          {
            text: 'Treat her only; her partners are a matter for them',
            quality: 'poor',
            feedback: 'Untreated partners re-infect the patient and spread infection to others. Treating recent partners is part of treating pelvic inflammatory disease.',
          },
          {
            text: 'Tell her to avoid sex until she feels better',
            quality: 'acceptable',
            feedback: 'Avoiding sex is right, but "until she feels better" is too early: she should wait until she has finished treatment, her symptoms have gone and her partners have been treated, or she risks re-infection.',
          },
          {
            text: 'Explain that recent sexual partners should be tested and treated for chlamydia and gonorrhea whatever their own test results, offer help to notify them (including partner therapy where it is legal), advise no sex until she and her partners have finished treatment and her symptoms have gone, and offer [[proc.hiv-testing|HIV]] and [[cond.syphilis|syphilis]] testing',
            quality: 'best',
            feedback: 'Partners are treated presumptively because tests can be negative and re-infection is common. Offering several ways to notify partners respects her safety and confidentiality. Any sexually transmitted infection is a reason to offer testing for the others ([[proc.sti-testing]]).',
          },
        ],
        after: 'She chooses to tell her partner herself and takes a partner information letter. She agrees to HIV and syphilis testing.',
      },
      {
        id: 'worse',
        situation: [
          'Two days later she phones the clinic. She has vomited her last three doses, the pain is now worse on the right side and she feels shivery and weak.',
          'The swab result has come back positive for gonorrhea.',
        ],
        vitals: { other: ['By phone: vomiting, unable to keep tablets down, worsening right-sided pain, rigors'] },
        question: 'What do you advise?',
        options: [
          {
            text: 'Ask her to come in to the emergency department now for assessment, intravenous antibiotics and an ultrasound to look for a tubo-ovarian abscess',
            quality: 'best',
            feedback: 'Failure of oral treatment, vomiting and rigors are all reasons for admission. Worsening one-sided pain raises the possibility of a tubo-ovarian abscess, which may need drainage, and rigors call for a [[proc.sepsis-screening|sepsis screen]]. Intravenous therapy fixes the absorption problem.',
          },
          {
            text: 'Prescribe an antiemetic over the phone and ask her to continue the tablets',
            quality: 'poor',
            feedback: 'An antiemetic may help her keep tablets down, but she has missed doses, her pain is worse and she has rigors: this is treatment failure until proved otherwise, and it needs examination, not a phone prescription.',
          },
          {
            text: 'Change to a different oral antibiotic now that the organism is known',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'Knowing the organism helps confirm that the regimen covers it, and her partner should be told the result. But she cannot keep tablets down and may have an abscess, so a new oral drug misses the real problem.',
          },
          {
            text: 'Reassure her that it takes time to work and advise her to wait until the planned review',
            quality: 'harmful',
            feedback: 'Vomiting all her doses means she has had almost no treatment, and rigors with worsening pain may mean an abscess or [[cond.sepsis|sepsis]]. Waiting is the dangerous choice.',
          },
        ],
        after: 'In the emergency department an ultrasound shows a small right tubo-ovarian collection. She is admitted for intravenous antibiotics under the gynecology team and improves over the next days.',
      },
    ],
    debrief: {
      diagnosis: 'Pelvic inflammatory disease due to gonorrhea, initially treated as an outpatient, complicated by vomiting, oral treatment failure and a small right tubo-ovarian collection needing admission.',
      points: [
        'Every person of reproductive age with a uterus and [[find.pelvic-pain|pelvic pain]] needs a [[lab.hcg|pregnancy test]], whatever their contraception.',
        '[[cond.pelvic-inflammatory-disease|Pelvic inflammatory disease]] is a clinical diagnosis: pelvic pain with cervical motion, uterine or adnexal tenderness in a sexually active young person, with no other cause, is enough to start treatment.',
        'Treat early with a regimen that covers gonorrhea, chlamydia and anaerobes; swab results guide partner care, not the decision to start.',
        'Review within about three days; admit when a surgical emergency cannot be excluded, an abscess is suspected, the patient is pregnant, severely ill or cannot take oral treatment.',
        'Recent partners are tested and treated presumptively, with the patient\'s consent and safety in mind; offer HIV and syphilis testing.',
      ],
      pitfalls: [
        'Waiting for swab results before treating.',
        'Calling it a [[cond.urinary-tract-infection|urinary infection]] because there are a few white cells in the urine.',
        'Forgetting that untreated or repeated infection can lead to [[cond.infertility|infertility]], chronic pain and later [[cond.ectopic-pregnancy|ectopic pregnancy]].',
        'Notifying a partner without the patient\'s consent.',
      ],
    },
    refs: [
      'cond.pelvic-inflammatory-disease',
      'cond.chlamydia-and-gonorrhea',
      'find.pelvic-pain',
      'find.vaginal-discharge',
      'proc.sexual-and-reproductive-history',
      'proc.pelvic-examination',
      'proc.sti-testing',
      'drug.antibiotics-sexually-transmitted-infections',
      'cond.ectopic-pregnancy',
      'cond.infertility',
      'lab.hcg',
    ],
    sources: ['src.sti-cdc-2021', 'src.ectopic-acog-2018'],
    review: 'draft',
  },

  // ───────────────────────── 9. Benign prostate enlargement ─────────────────────────
  {
    id: 'reproductive.case.urinary-symptoms-prostate-clinic',
    system: 'reproductive',
    title: 'Slow stream and night-time urination',
    teaser: 'A 67-year-old who gets up three times a night and takes longer and longer at the urinal',
    setting: 'clinic',
    roles: ['medical-student', 'nursing-student', 'general', 'er-nurse', 'er-doctor'],
    difficulty: 1,
    patient: [
      '67-year-old man seen by his primary care clinician.',
      'History: high blood pressure, treated with amlodipine. Seasonal hay fever, for which he buys an over-the-counter antihistamine and decongestant tablet. Cataract surgery on his right eye is planned in two months.',
      'Medicines: amlodipine; the cold-and-allergy tablet "when needed". Allergies: none known.',
      'This visit: over two years, a weaker stream, waiting to start, dribbling at the end, a feeling of not emptying fully, and getting up three times a night to pass urine. His wife sent him because he is tired.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'He says the symptoms are "just age" but that the night-time trips bother him most. He drinks three mugs of tea in the evening.',
          'No blood in the urine, no weight loss, no bone pain, no burning. He has never had a urine infection.',
        ],
        vitals: { hr: 72, bp: '138/84', rr: 14, spo2: 98, on: 'room air', temp: 36.6 },
        question: 'How do you assess him?',
        options: [
          {
            text: 'Prescribe an anticholinergic bladder tablet for the night-time urination and review in three months',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Anticholinergic bladder drugs relax the bladder muscle. In a man with a weak stream and a feeling of incomplete emptying they can tip him into [[cond.urinary-retention|urinary retention]] unless emptying has been checked first, and they treat only one symptom without an assessment.',
          },
          {
            text: 'Take a structured history with a validated symptom score and a bother question, review his medicines and evening drinks, ask for red flags, test his urine and offer an examination including a [[proc.digital-rectal-examination|digital rectal examination]]',
            quality: 'best',
            feedback: 'A symptom score measures how severe the symptoms are and how much they bother him, which drives treatment. Over-the-counter antihistamine and decongestant tablets can worsen emptying, and evening tea worsens night-time urination. [[lab.urinalysis|Urinalysis]] screens for infection and blood, and the examination estimates prostate size and feels for hard or irregular areas ([[anat.prostate]]).',
          },
          {
            text: 'Order a prostate-specific antigen (PSA) blood test straight away and decide on treatment from the result',
            quality: 'poor',
            feedback: 'PSA does not measure how bothersome his symptoms are and is not needed to treat them. Testing it without first discussing what a result might lead to (further tests, biopsy, possible overdiagnosis) skips a decision that belongs to him.',
          },
          {
            text: 'Ask him to keep a three-day bladder diary of drinks and urine volumes and return to discuss it',
            quality: 'acceptable',
            feedback: 'A frequency-volume chart is very useful when night-time urination dominates: it can show that he passes a large volume at night (nocturnal polyuria) rather than small amounts from a bladder that does not empty. It adds to the assessment but does not replace the history, the urine test and the examination.',
          },
        ],
        after: 'His symptom score is moderate and he rates the bother as high. You examine him with his consent.',
      },
      {
        id: 'findings',
        situation: [
          'Abdomen: no palpable bladder. Rectal examination: the prostate is smoothly and symmetrically enlarged, rubbery and non-tender, with no hard nodules.',
          'A [[proc.bladder-scan|bladder scan]] after he passes urine shows a small residual volume.',
          'He asks, "So do I have cancer or not? My friend had a PSA test."',
        ],
        vitals: { hr: 70, bp: '136/82' },
        results: [
          { id: 'lab.urinalysis', label: 'Urinalysis', value: 'No blood, leukocytes or nitrite', note: 'Teaching value' },
          { id: 'lab.creatinine', label: 'Creatinine', value: 'Within the laboratory\'s reference interval', note: 'Teaching value' },
        ],
        question: 'How do you answer his question about cancer and PSA?',
        options: [
          {
            text: 'Tell him that a smooth prostate on examination rules out cancer, so a PSA test is unnecessary',
            quality: 'harmful',
            feedback: 'A normal-feeling prostate does not exclude [[cond.prostate-cancer|prostate cancer]]: early cancers often cannot be felt, and many arise in parts of the gland the finger cannot reach. False reassurance takes the decision away from him.',
          },
          {
            text: 'Explain that his symptoms are typical of benign enlargement, which is not cancer, then talk through what a PSA test can and cannot tell him (possible earlier detection, but false alarms, biopsies and finding slow cancers that would never have harmed him) and decide together whether to test',
            quality: 'best',
            feedback: '[[cond.benign-prostatic-hyperplasia|Benign prostatic hyperplasia]] does not turn into cancer, although both are common in older men and can coexist. PSA testing is a shared decision because its benefits and harms are finely balanced and depend on the person\'s values and health. Recommendations differ by age and organization.',
          },
          {
            text: 'Offer the test with a brief explanation that a high result would need further assessment',
            quality: 'acceptable',
            feedback: 'Offering the test with some explanation respects his question. A fuller conversation, including the chance of a false alarm and of finding a cancer that would never have caused harm, helps him decide whether he actually wants it.',
          },
          {
            text: 'Add the PSA to his blood tests without mentioning it, to avoid worrying him',
            quality: 'poor',
            feedback: 'Testing without his knowledge removes his choice and can lead to anxiety and investigations he never agreed to. Screening tests are offered, not imposed.',
          },
        ],
        after: 'After discussion he decides to have the test; it comes back in the expected range for his age. Now he wants help with the symptoms.',
      },
      {
        id: 'treatment',
        situation: [
          'He would like to try a tablet if it will help. He reminds you about his cataract operation in two months.',
          'He takes the cold-and-allergy tablet most days in spring.',
        ],
        vitals: { hr: 72, bp: '134/82' },
        question: 'What do you advise?',
        options: [
          {
            text: 'Start a [[drug.five-alpha-reductase-inhibitors|5-alpha-reductase inhibitor]] and tell him to expect relief within a week',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'These drugs shrink the prostate slowly, over months, and help most when the gland is clearly enlarged. Promising quick relief sets him up for disappointment; they also lower PSA, which must be remembered when interpreting any future test.',
          },
          {
            text: 'Agree lifestyle steps first and review in a few weeks, without medicines for now',
            quality: 'acceptable',
            feedback: 'Watchful waiting with lifestyle changes is a reasonable choice for many men, and these steps help whatever else is chosen. Because his bother is high and he wants treatment, adding a drug option is more likely to meet his goals.',
          },
          {
            text: 'Start an [[drug.alpha-blockers|alpha-blocker]] straight away without discussing side effects; the eye surgeon will find out from the records',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Alpha-blockers, especially tamsulosin, can cause intraoperative floppy iris syndrome, which makes cataract surgery more difficult and risky. The eye surgeon must be told before the operation, and guidance suggests avoiding starting an alpha-blocker before planned cataract surgery. Dizziness on standing, added to his amlodipine, can also cause falls.',
          },
          {
            text: 'Advise fewer drinks in the evening, less tea and alcohol, and stopping the decongestant tablet; discuss an [[drug.alpha-blockers|alpha-blocker]], explaining dizziness on standing and why he should not start it before his cataract operation without talking to the eye surgeon',
            quality: 'best',
            feedback: 'Lifestyle changes and removing a decongestant (which tightens the smooth muscle at the bladder outlet) cost nothing and often help. Alpha-blockers relax prostate and bladder-neck smooth muscle and work within days to weeks. Timing around his cataract surgery is a shared decision with the eye surgeon.',
          },
        ],
        after: 'He cuts down evening tea and stops the decongestant tablet. After his cataract operation he starts an alpha-blocker, with a plan to review in a few weeks.',
      },
      {
        id: 'retention',
        situation: [
          'Four months later, on a Saturday, he phones the out-of-hours service. A heavy cold made him take a "nighttime cold remedy" from a friend, and he drank several beers at a party.',
          'He has not passed urine for ten hours despite trying, and his lower abdomen is swollen and very painful.',
        ],
        vitals: { other: ['By phone: severe lower abdominal pain, unable to pass urine for 10 hours, restless'] },
        question: 'What do you advise?',
        options: [
          {
            text: 'Suggest a warm bath and waiting until morning, as it often passes',
            quality: 'poor',
            feedback: 'A warm bath sometimes helps a man pass a little urine, but painful inability to pass any urine for ten hours is [[cond.urinary-retention|acute urinary retention]], and every hour of a distended bladder adds pain and risk to the kidneys.',
          },
          {
            text: 'Tell him to drink plenty of water to flush things through',
            quality: 'harmful',
            feedback: 'Drinking more fills a bladder that cannot empty, increasing pain and stretching the bladder further.',
          },
          {
            text: 'Tell him he needs to go to the emergency department now to have the bladder drained, and to call an ambulance if he cannot get there safely',
            quality: 'best',
            feedback: 'Acute painful retention needs bladder drainage with a [[proc.urinary-catheterization|catheter]] within hours. The likely triggers here are the anticholinergic and decongestant ingredients of the cold remedy and alcohol, on top of an enlarged prostate.',
          },
          {
            text: 'Book him the first appointment at the clinic on Monday',
            quality: 'acceptable',
            feedback: 'He does need clinic follow-up, but not instead of urgent drainage now; on its own, a Monday appointment would be unsafe. It is right as the next step after the emergency visit.',
          },
        ],
        after: 'He goes to the emergency department.',
      },
      {
        id: 'emergency-department',
        situation: [
          'In the emergency department his lower abdomen is distended and dull to percussion. A bladder scan shows a very large volume.',
          'He is restless with pain but otherwise well.',
        ],
        vitals: { hr: 102, bp: '164/94', rr: 18, spo2: 98, on: 'room air', temp: 36.8, gcs: 15, other: ['Pain 8 out of 10'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Keep forcing a standard catheter against resistance until it passes',
            quality: 'harmful',
            scope: ADVANCED,
            feedback: 'Forcing a catheter against prostatic resistance can tear the urethra and create a false passage, making later catheterization much harder. After a failed gentle attempt, call for a more experienced operator or urology.',
          },
          {
            text: 'Insert a urethral catheter using aseptic technique, measure the volume drained, send urine and a creatinine, and watch the urine output over the next hours',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'Drainage relieves the pain at once; the volume confirms the diagnosis. [[lab.creatinine|Creatinine]] checks for kidney injury from back-pressure ([[cond.acute-kidney-injury]]), and after long or chronic retention the kidneys can pour out large volumes for a time (post-obstructive diuresis), so output and fluid balance are watched.',
          },
          {
            text: 'Drain only part of the urine, clamping the catheter in stages to avoid bleeding',
            quality: 'poor',
            feedback: 'Staged clamping was once common, but there is little evidence that it prevents complications and it prolongs pain. Practice varies, so follow local guidance, but full drainage with observation is the usual approach.',
          },
          {
            text: 'Give strong pain relief and wait an hour to see whether he can pass urine by himself',
            quality: 'acceptable',
            scope: ADVANCED,
            feedback: 'Pain relief is kind and sometimes allows spontaneous voiding in mild cases, but with a very large confirmed volume and severe pain, waiting only delays the treatment that works.',
          },
        ],
        after: 'A large volume drains and his pain disappears. His creatinine is normal. He goes home with the catheter, continues the alpha-blocker, avoids the cold remedy, and has a trial without the catheter arranged in the clinic.',
      },
    ],
    debrief: {
      diagnosis: 'Lower urinary tract symptoms from benign prostatic hyperplasia, later complicated by acute urinary retention triggered by an over-the-counter cold remedy and alcohol.',
      points: [
        'Assess [[cond.benign-prostatic-hyperplasia|prostate-related urinary symptoms]] with a symptom score and a bother question, a medicine review, red-flag questions, [[lab.urinalysis|urinalysis]] and an examination including a [[proc.digital-rectal-examination|rectal examination]].',
        'PSA testing is a shared decision; a smooth prostate on examination does not exclude [[cond.prostate-cancer|cancer]].',
        'Lifestyle changes and stopping decongestants and anticholinergics come first; [[drug.alpha-blockers|alpha-blockers]] work in days to weeks, [[drug.five-alpha-reductase-inhibitors|5-alpha-reductase inhibitors]] over months.',
        'Ask about planned cataract surgery before starting an alpha-blocker, and warn about dizziness on standing.',
        'Painful inability to pass urine is [[cond.urinary-retention|acute retention]]: drain the bladder, check creatinine and watch the urine output.',
      ],
      pitfalls: [
        'Prescribing an anticholinergic bladder drug before checking how well the bladder empties.',
        'Missing over-the-counter cold and allergy remedies in the medicine history.',
        'Forcing a catheter against resistance.',
        'Ordering PSA without a conversation about what the result could lead to.',
      ],
    },
    refs: [
      'cond.benign-prostatic-hyperplasia',
      'anat.prostate',
      'proc.digital-rectal-examination',
      'drug.alpha-blockers',
      'drug.five-alpha-reductase-inhibitors',
      'cond.prostate-cancer',
      'cond.urinary-retention',
      'proc.urinary-catheterization',
      'proc.bladder-scan',
      'lab.urinalysis',
      'lab.creatinine',
    ],
    sources: ['src.bph-aua-2023'],
    review: 'draft',
  },

  // ───────────────────────── 10. A new breast lump ─────────────────────────
  {
    id: 'reproductive.case.breast-lump-clinic',
    system: 'reproductive',
    title: 'A new breast lump',
    teaser: 'A 46-year-old who felt something in the shower two weeks ago',
    setting: 'clinic',
    roles: ['medical-student', 'nursing-student', 'general'],
    difficulty: 1,
    patient: [
      '46-year-old woman seen by her primary care clinician.',
      'History: two children, both breastfed. Still has regular periods. No previous breast problems. Her last screening mammogram, 18 months ago, was reported as normal.',
      'Family history: her mother had breast cancer in her sixties; her younger sister was diagnosed with breast cancer at 41.',
      'Medicines: none. Allergies: none known.',
      'This visit: she noticed a lump in her left breast in the shower two weeks ago. It has not gone away after her period.',
    ],
    stages: [
      {
        id: 'history',
        situation: [
          'She is anxious and says she nearly did not come because "the mammogram was fine last year".',
          'The lump is painless. No nipple discharge, no skin changes she has noticed, no weight loss.',
        ],
        vitals: { hr: 88, bp: '128/80', temp: 36.7 },
        question: 'What do you do first?',
        options: [
          {
            text: 'Reassure her that a normal mammogram 18 months ago makes cancer very unlikely and suggest she watch it for three months',
            quality: 'harmful',
            feedback: 'A previous normal screening mammogram does not explain a new lump, and screening can miss cancers, especially in dense breasts. A lump that has persisted through a period in a woman in her forties needs assessment now, not watching.',
          },
          {
            text: 'Acknowledge her worry, take a focused history (how long, any change with her cycle, pain, nipple discharge, skin change, previous breast problems, hormone use, family history in detail) and ask what she is most worried about',
            quality: 'best',
            feedback: 'The history shapes how urgent the referral is and whether her family history needs specialist attention: two first-degree relatives, one diagnosed young, is a reason to consider genetic risk assessment. Asking about her worries early makes the rest of the visit easier for her.',
          },
          {
            text: 'Go straight to the examination to save time',
            quality: 'acceptable',
            feedback: 'The [[proc.breast-examination|examination]] is essential, but a short history first tells you what to look for and lets her explain her concerns. Without it you may miss the family history that changes her care.',
          },
          {
            text: 'Tell her it is probably a cyst, as most lumps are harmless, and ask her to come back if it grows',
            quality: 'poor',
            feedback: 'Many [[find.breast-lump|breast lumps]] are benign, but only assessment can tell which ones. Labeling it a cyst without examination or imaging is guesswork, and "come back if it grows" puts the burden of noticing change on her.',
          },
        ],
        after: 'She tells you about her mother and her sister. With her consent, and a chaperone offered, you examine both breasts.',
      },
      {
        id: 'examination',
        situation: [
          'In the upper outer part of the left breast there is a firm, irregular lump about 2 cm across. It is not tender and does not move freely within the breast tissue.',
          'No skin dimpling or nipple change. No lump is felt in the right breast. A small, firm lymph node is felt in the left armpit.',
        ],
        vitals: { hr: 90, bp: '130/80' },
        question: 'What is the next step?',
        options: [
          {
            text: 'Book her next routine screening mammogram',
            quality: 'poor',
            feedback: 'A screening mammogram is designed for people without symptoms. A palpable lump needs diagnostic imaging, which includes ultrasound and extra views, and a normal mammogram alone would not exclude cancer in a lump that can be felt.',
          },
          {
            text: 'Refer her to the breast clinic and let the specialists decide on tests',
            quality: 'acceptable',
            feedback: 'Referral is the right destination, but it must be marked urgent and say why: a firm, irregular, fixed lump with an armpit node is suspicious. Explaining to her what the clinic will do also reduces fear while she waits.',
          },
          {
            text: 'Aspirate the lump with a needle in the office and reassure her if no fluid comes out',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'A dry aspirate does not mean the lump is benign: it suggests it is solid, which makes tissue sampling more, not less, important. Needling a lump before imaging can also make the images harder to read.',
          },
          {
            text: 'Arrange an urgent referral for triple assessment: clinical examination, diagnostic imaging ([[proc.breast-imaging|mammography and ultrasound]], including the armpit) and a core needle biopsy of anything suspicious, and explain each step to her',
            quality: 'best',
            feedback: 'Triple assessment combines examination, imaging and tissue diagnosis because each alone can miss a cancer; agreement between all three gives confidence either way. Sampling a suspicious armpit node at the same time helps staging. A clear explanation of what will happen and when helps her through the wait.',
          },
        ],
        after: 'She is seen in the breast clinic within the urgent time frame. Diagnostic mammography and ultrasound show an irregular solid mass and an abnormal-looking armpit node. Ultrasound-guided core biopsies of both are taken.',
      },
      {
        id: 'waiting',
        situation: [
          'As the radiologist finishes, she asks you, the clinician in the room, "Just tell me. Is it cancer?"',
          'The biopsy result will take several days.',
        ],
        question: 'How do you respond?',
        options: [
          {
            text: 'Tell her honestly that the scans show an area that is concerning and needs the biopsy to be sure, explain when and how the result will come, give her a named contact, and ask what would help her most while she waits',
            quality: 'best',
            feedback: 'Honest, measured language prepares her for possible bad news without giving a diagnosis that has not been made. A clear timeline, a named person to call and attention to her immediate needs (who is with her, work, children) reduce the distress of waiting.',
          },
          {
            text: 'Tell her you cannot say anything until the biopsy is back',
            quality: 'acceptable',
            feedback: 'It is true that the biopsy decides, and it avoids guessing. Said alone, it can feel evasive: she already senses concern, and acknowledging what the scans show, with a plan, is more truthful and more supportive.',
          },
          {
            text: 'Tell her it is definitely cancer and that she will need a mastectomy',
            quality: 'harmful',
            feedback: 'No diagnosis exists until the pathology is back, and the treatment depends on the type, receptor status and stage of any cancer and on her choices. Stating both as fact can cause harm that cannot be undone if the biopsy is benign, and narrows options before they are discussed.',
          },
          {
            text: 'Reassure her that it is probably nothing to worry about',
            quality: 'poor',
            feedback: 'False reassurance may feel kind in the moment, but if the biopsy shows cancer it damages trust and leaves her unprepared. The imaging is concerning, and she deserves to know that in careful words.',
          },
        ],
        after: 'She is upset but thanks you for being straight with her. Her partner will come with her to the results appointment.',
      },
      {
        id: 'results',
        situation: [
          'The biopsy shows invasive breast cancer that is hormone-receptor positive. The armpit node also contains cancer cells.',
          'She comes to the results appointment with her partner, as arranged.',
        ],
        question: 'How is the result best shared?',
        options: [
          {
            text: 'Send the result through the patient portal with a note to book a follow-up appointment',
            quality: 'poor',
            feedback: 'Learning of a cancer diagnosis alone, from a screen, with no one to ask, is distressing and leaves her without support or a plan. Unless she has asked for it this way, a new cancer diagnosis is given in a conversation.',
          },
          {
            text: 'Give the result in a private room with her partner, give a warning that the news is serious, say it in plain words, pause, check what she has understood, and outline the next steps (team review, any staging tests, treatment options) with written information and a specialist nurse contact',
            quality: 'best',
            feedback: 'A structured approach (setting, what she already knows, how much she wants to know, clear words, response to emotion, a plan) helps people take in bad news. Most people remember little after the word "cancer", so written information and a named nurse matter. Treatment is planned by a multidisciplinary team and depends on stage and tumor biology ([[cond.breast-cancer]]).',
          },
          {
            text: 'Explain the result in detail, including all treatment options and their statistics, in one long conversation so that she can decide on surgery today',
            quality: 'acceptable',
            feedback: 'Thorough information is good, but delivered all at once it overwhelms. The decision about surgery is not made at the first conversation; she needs time, the team\'s recommendation and a chance to ask questions.',
          },
          {
            text: 'Tell her partner first in the corridor so that he can break the news to her',
            quality: 'harmful',
            feedback: 'The diagnosis belongs to her. Telling anyone else first, without her permission, breaches confidentiality and takes away her control over who knows and how.',
          },
        ],
        after: 'She cries, then asks what happens next and whether her daughter is at risk.',
      },
      {
        id: 'next-steps',
        situation: [
          'Her case will be discussed at the breast multidisciplinary meeting next week.',
          'She asks whether her 19-year-old daughter needs tests, and says a friend recommended a herbal remedy "instead of all the chemicals".',
        ],
        question: 'What do you advise?',
        options: [
          {
            text: 'Tell her daughter to start mammograms now',
            quality: 'poor',
            feedback: 'Screening a 19-year-old with mammography is not how family risk is managed, and the right plan depends on whether an inherited cause is found. Genetic assessment comes first; any screening plan for relatives follows from it.',
          },
          {
            text: 'Agree that she could try the herbal remedy first and start conventional treatment later if it does not work',
            quality: 'harmful',
            feedback: 'Delaying effective cancer treatment for an unproven remedy can let a curable cancer spread. Some herbal products also interact with cancer medicines. Supportive and complementary approaches can be discussed alongside treatment, never instead of it.',
          },
          {
            text: 'Say that genetics is a matter for later and focus only on her own treatment for now',
            quality: 'acceptable',
            feedback: 'Her own treatment is the priority, and some people need time before thinking about family. But genetic results can change her own surgical and treatment choices, so the referral is usually made early.',
          },
          {
            text: 'Explain that her family history (two close relatives, one diagnosed young) is a reason to offer genetic counseling and testing, which can guide her own treatment and her relatives\' care; ask her to bring any complementary remedies to the team so that they can check safety and interactions alongside standard treatment',
            quality: 'best',
            feedback: 'An inherited predisposition can change surgical options and the care offered to relatives, so genetic assessment is offered early to people with a strong family history. Inviting her to share her interest in complementary remedies keeps the conversation open and lets the team check for interactions, rather than driving it out of sight.',
          },
        ],
        after: 'She is referred for genetic counseling and meets the breast specialist nurse. Her treatment plan is agreed with the multidisciplinary team the following week.',
      },
    ],
    debrief: {
      diagnosis: 'Hormone-receptor-positive invasive breast cancer with spread to an armpit lymph node, found after a woman noticed a new lump, in the setting of a strong family history.',
      points: [
        'A new, persistent [[find.breast-lump|breast lump]] needs assessment now, whatever the last screening result showed.',
        'Triple assessment, [[proc.breast-examination|clinical examination]], diagnostic [[proc.breast-imaging|imaging]] and core biopsy, is the standard; each part alone can miss a cancer.',
        'While waiting, be honest that findings are concerning without giving a diagnosis before the pathology; give a timeline and a named contact.',
        'Share a [[cond.breast-cancer|cancer]] diagnosis in person and in private, in plain words, with time, written information and a plan.',
        'A strong family history is a reason to offer genetic counseling early; it can change her own treatment and her relatives\' care.',
      ],
      pitfalls: [
        'Being reassured by an old normal screening mammogram.',
        'Ordering a screening instead of a diagnostic test for a symptomatic lump.',
        'False reassurance, or a premature diagnosis, before the biopsy result.',
        'Not asking about [[anat.breast|breast]] cancer in relatives, or about complementary remedies.',
      ],
    },
    refs: [
      'find.breast-lump',
      'cond.breast-cancer',
      'proc.breast-examination',
      'proc.breast-imaging',
      'anat.breast',
      'find.lymphadenopathy',
      'proc.lymph-node-examination',
    ],
    sources: ['src.breast-screening-uspstf-2024', 'src.openstax-ap2e'],
    review: 'draft',
  },
];

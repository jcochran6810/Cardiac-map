import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Muscular cases, part B: planned cases 6–10. Patients are synthetic and every value is a teaching value.
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const VENTILATION: PlatformRole[] = ['paramedic', 'er-doctor', 'respiratory-therapist'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 6. Achilles tendon rupture ─────────────────────────
  {
    id: 'muscular.case.achilles-rupture',
    system: 'muscular',
    title: 'Sudden pop in the calf during sport',
    teaser: 'A 41-year-old who thought someone had kicked him from behind',
    setting: 'emergency department',
    roles: ['general', 'nursing-student', 'medical-student', 'emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 1,
    patient: [
      '41-year-old man, an office worker who plays recreational badminton once a week.',
      'History: a chest infection four weeks ago, treated with a fluoroquinolone antibiotic. Otherwise well.',
      'Medicines: none regular. Allergies: none known. He does not smoke.',
      'This episode: an hour ago he pushed off for a shot, heard a pop and felt a blow to the back of his left ankle. He turned round expecting to see another player. He limped off court and a friend drove him in.',
    ],
    stages: [
      {
        id: 'examination',
        situation: [
          'He walks in flat-footed on the left and cannot push off with that foot. Pain is moderate and already settling.',
          'There is swelling and early bruising at the back of the left ankle. The ankle bones are not tender and the foot is warm with normal pulses and sensation.',
          'Sitting on the stretcher he can point his left foot downward against light resistance, though weakly.',
        ],
        vitals: { hr: 82, bp: '128/78', rr: 14, spo2: 99, on: 'room air', temp: 36.7 },
        question: 'How do you examine the calf and tendon?',
        options: [
          {
            text: 'Because he can still point the foot down, record an ankle [[cond.sprain|sprain]] and move on to bandaging',
            quality: 'poor',
            feedback: 'Pointing the foot down (plantarflexion) does not rule out a rupture. The deep toe and ankle flexors behind the shin can still produce a weak movement when the Achilles tendon is completely torn. This is the usual reason a [[cond.tendon-rupture|tendon rupture]] is missed at the first visit.',
          },
          {
            text: 'Lay him face down with both feet over the end of the stretcher, compare the resting position of the two ankles, feel along the tendon for a gap and squeeze each calf to see whether the foot moves',
            quality: 'best',
            feedback: 'This is the focused examination for a [[cond.tendon-rupture|ruptured Achilles tendon]]. The injured foot hangs closer to a right angle because the calf no longer holds it pointed down. A dip can often be felt a few centimeters above the heel. Squeezing a normal calf pulls the foot down; with a complete tear the foot stays still. The history of a pop and "being kicked" fits.',
          },
          {
            text: 'Check the ankle and foot for [[find.bony-point-tenderness|bony tenderness]] and arrange a radiograph before examining the tendon',
            quality: 'acceptable',
            feedback: 'Looking for a fracture is reasonable after a sports injury, and [[proc.skeletal-radiography|radiographs]] are chosen from where the bone is tender. Here the bones are not tender and the story points at the tendon, so a radiograph will not answer the question. The calf squeeze test takes a minute and should come first.',
          },
          {
            text: 'Ask him to stand and rise onto the toes of the injured foot several times, and stretch the ankle firmly upward to test the tendon',
            quality: 'harmful',
            feedback: 'Loading a torn tendon and forcing the ankle upward can pull the torn ends further apart and is painful. The diagnosis can be made with him lying down and the calf relaxed. Tests that load the limb are for later [[proc.manual-muscle-testing|strength testing]] during recovery.',
          },
        ],
        after: 'Face down, the left foot hangs at a right angle while the right points down. There is a palpable gap about 4 cm above the heel bone, and squeezing the left calf does not move the foot.',
      },
      {
        id: 'first-care',
        situation: [
          'The examination findings point to a complete rupture of the left Achilles [[anat.tendons|tendon]].',
          'He asks whether he can strap it up and drive home, because he has a meeting in the morning.',
        ],
        question: 'What is the first care for the leg?',
        options: [
          {
            text: 'Support the ankle with the foot pointing down in a splint or walking boot with heel wedges per local practice, keep weight off it with crutches, and offer simple pain relief and elevation',
            quality: 'best',
            feedback: 'Holding the foot pointed down brings the torn tendon ends toward each other, which is the starting position for both surgical and non-surgical treatment. [[proc.splinting|Splinting]], [[dev.mobility-aids|crutches]] fitted and taught properly, and [[drug.acetaminophen|acetaminophen]] or another simple analgesic are enough for most people. Check circulation and sensation in the toes after the splint goes on.',
            scope: ['emt', 'paramedic', 'er-nurse', 'er-doctor'],
          },
          {
            text: 'Apply ice over a cloth, raise the leg and keep him off the foot until the clinician decides on the splint',
            quality: 'acceptable',
            feedback: 'This is sound [[proc.soft-tissue-injury-first-aid|first aid]] and does no harm. It does not hold the tendon ends together, so it is a holding measure only. The ankle still needs to be supported pointing down before he leaves.',
          },
          {
            text: 'Wrap the ankle in an elastic bandage and let him walk on it as pain allows',
            quality: 'poor',
            feedback: 'An elastic bandage does not control ankle position. Each step lets the ankle bend upward and separates the tendon ends, and with no push-off he is also likely to fall. This is how a rupture labelled as a sprain is usually managed, and it leads to late diagnosis with a weaker calf.',
          },
          {
            text: 'Splint the ankle bent upward past a right angle so that the calf is kept on stretch',
            quality: 'harmful',
            feedback: 'Stretching the calf pulls the torn ends apart and can widen the gap, which makes healing in a lengthened position more likely and repair more difficult. The position wanted is the opposite: foot pointing down.',
          },
        ],
        after: 'A boot with heel wedges holds the foot pointing down. He practices with crutches and his toes stay warm with normal sensation.',
      },
      {
        id: 'confirm-and-refer',
        situation: [
          'He is comfortable in the boot. He asks whether he needs a scan and whether he needs an operation.',
          'His friend mentions that he took a course of antibiotics last month and wonders whether that matters.',
        ],
        question: 'What happens next?',
        options: [
          {
            text: 'Book an outpatient magnetic resonance scan and tell him to see orthopedics once the report is available',
            quality: 'poor',
            feedback: '[[proc.musculoskeletal-mri|Magnetic resonance imaging]] is rarely needed when the examination is clear, and waiting for it delays the decision about treatment. Treatment works best when it starts in the first days, while the tendon ends still lie close together.',
          },
          {
            text: 'Arrange a [[proc.musculoskeletal-ultrasound|tendon ultrasound]] today to confirm the tear and measure the gap, then refer to orthopedics',
            quality: 'acceptable',
            feedback: 'Ultrasound can confirm the tear and show whether the ends meet when the foot points down, and some services want it before the clinic visit. With a clear history and all three examination findings the diagnosis is already made, so the scan should not hold up the referral.',
          },
          {
            text: 'Tell him the diagnosis is made from the examination, refer him to orthopedics to be seen within days, and explain that surgical repair and non-surgical treatment in a boot with early guided rehabilitation are both used',
            quality: 'best',
            feedback: 'Achilles rupture is a clinical diagnosis. Both surgical repair and non-surgical treatment with early functional rehabilitation are accepted, and the choice depends on the patient, the gap and local practice, so he needs an early specialist visit rather than a promise of one treatment. The recent fluoroquinolone is worth recording: this antibiotic class is associated with [[cond.tendinopathy|tendon disorders]] and rupture.',
            scope: PHYSICIAN,
          },
          {
            text: 'Offer a corticosteroid injection around the tendon to settle the swelling before he is referred',
            quality: 'harmful',
            feedback: 'Corticosteroid injected into or around a load-bearing tendon is associated with tendon weakening and rupture. It has no place in a fresh tear and adds risk to any later repair.',
            scope: PHYSICIAN,
          },
        ],
        after: 'He is given an orthopedic appointment in three days, written instructions for the boot and crutches, and advice on when to come back sooner.',
      },
      {
        id: 'swollen-calf',
        situation: [
          'Nine days later he returns. He was treated without surgery and has been in the boot, mostly sitting at his desk with the leg down.',
          'Since yesterday the left calf above the boot has become swollen, warm and aching, and it is larger than the right. This morning he noticed a sharp pain on the right side of his chest when he breathes in.',
        ],
        vitals: { hr: 108, bp: '124/76', rr: 22, spo2: 94, on: 'room air', temp: 37.2 },
        question: 'How do you respond to the swollen calf?',
        options: [
          {
            text: 'Explain that swelling is expected after a tendon tear, tell him to raise the leg more and keep the planned clinic visit next week',
            quality: 'harmful',
            feedback: 'A lower leg held still in a boot is a recognized setting for a clot in the deep veins. New [[find.unilateral-leg-swelling|one-sided calf swelling]] with chest pain on breathing, a fast heart rate and a lower oxygen saturation must be treated as [[cond.deep-vein-thrombosis|deep vein thrombosis]] with [[pulmonary-embolism|pulmonary embolism]] until tests say otherwise. Sending him home risks a larger embolism.',
          },
          {
            text: 'Take the boot off to look at the calf and re-fit it more loosely, then reassess the swelling in an hour',
            quality: 'poor',
            feedback: 'Checking under the boot for pressure or a tight strap is part of the examination, but a tight boot does not explain chest pain, a heart rate of 108 and a saturation of 94%. Waiting an hour delays the assessment that matters.',
          },
          {
            text: 'Give [[drug.oxygen|oxygen]] to a normal saturation target and request a [[proc.dvt-ultrasound|leg vein ultrasound]] for tomorrow morning',
            quality: 'acceptable',
            feedback: 'The suspicion is correct and the ultrasound is the right test for the leg. With chest symptoms and abnormal observations the assessment should not wait until tomorrow, and the chest needs its own evaluation. He should stay under observation and be seen by the clinician now.',
          },
          {
            text: 'Treat this as a possible clot in the leg that has travelled to the lung: monitor him, record a 12-lead electrocardiogram, and get clinician assessment now for a structured risk assessment, imaging and anticoagulation per local pathway',
            quality: 'best',
            feedback: 'Immobilisation of the leg plus one-sided swelling, pleuritic chest pain, tachycardia and mild [[find.hypoxemia|hypoxemia]] make venous thromboembolism the working diagnosis. [[proc.vte-risk-scores|Structured risk assessment]] guides the choice of tests, and anticoagulation follows the local pathway once bleeding risk is checked. Many services assess clot risk when a boot or cast is first fitted; whether to give preventive anticoagulation in that setting varies between guidelines.',
          },
        ],
        after: 'Imaging confirms a clot in the calf and thigh veins and a small pulmonary embolism. He starts anticoagulation, stays in the boot and continues tendon rehabilitation with the orthopedic team informed.',
      },
    ],
    debrief: {
      diagnosis: 'Complete rupture of the left Achilles tendon ([[cond.tendon-rupture|tendon rupture]]), later complicated by [[cond.deep-vein-thrombosis|deep vein thrombosis]] and [[pulmonary-embolism|pulmonary embolism]] in the immobilised leg.',
      points: [
        'The story is typical: a sudden push-off, a pop, and the feeling of being kicked or hit on the back of the ankle, often in a middle-aged person playing occasional sport.',
        'Examine face down with the feet hanging free: an altered resting ankle angle, a palpable gap and a calf squeeze that does not move the foot together make the diagnosis.',
        'Being able to point the foot down does not exclude a rupture, because other [[anat.muscles-of-leg-and-foot|muscles of the leg]] still flex the ankle weakly.',
        'First care is a splint or boot with the foot pointing down, no weight on the leg, and referral to orthopedics within days. Surgical and non-surgical treatment are both used.',
        'A leg held still in a boot or cast can develop a deep vein clot. New calf swelling, chest pain or breathlessness needs same-day assessment.',
      ],
      pitfalls: [
        'Calling the injury an ankle sprain because the bones are not tender and the patient can still move the foot.',
        'Splinting the ankle at a right angle or bent upward, which separates the torn ends.',
        'Waiting for a scan before referring when the examination is already clear.',
        'Explaining away a newly swollen calf as expected swelling from the injury.',
      ],
    },
    refs: [
      'cond.tendon-rupture', 'cond.tendinopathy', 'cond.sprain', 'cond.deep-vein-thrombosis', 'pulmonary-embolism', 'anat.tendons', 'anat.muscles-of-leg-and-foot',
      'proc.splinting', 'proc.soft-tissue-injury-first-aid', 'proc.musculoskeletal-ultrasound', 'proc.dvt-ultrasound', 'proc.vte-risk-scores', 'dev.mobility-aids',
    ],
    sources: ['src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 7. Malignant hyperthermia ─────────────────────────
  {
    id: 'muscular.case.malignant-hyperthermia',
    system: 'muscular',
    title: 'Rising temperature and rigid muscles under anesthesia',
    teaser: 'A healthy 24-year-old whose exhaled carbon dioxide keeps climbing in the operating room',
    setting: 'intensive care',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor', 'respiratory-therapist'],
    difficulty: 3,
    patient: [
      '24-year-old man, 80 kg, in the operating room for fixation of a broken forearm. You are part of the team called to help the anesthesiologist. The whole case takes place in the operating room.',
      'History: fit and well. This is his first general anesthetic. He does not know of any family problems with anesthesia; an uncle "nearly died having his tonsils out".',
      'Medicines: none. Allergies: none known.',
      'Anesthesia so far: induction with [[propofol]], [[succinylcholine]] to place the breathing tube, then an inhaled (volatile) anesthetic for maintenance. The anesthesiologist noticed that his jaw was unusually stiff when the tube was placed.',
    ],
    stages: [
      {
        id: 'recognition',
        situation: [
          'Thirty minutes into the operation the end-tidal carbon dioxide has risen from 38 to 61 mmHg although the ventilator rate has been increased twice.',
          'His heart rate has climbed from 78 to 132. His arms feel stiff when the surgeon tries to position the forearm, and his temperature is rising.',
          'The breathing circuit is connected, the tube is in place and both lungs are ventilating.',
        ],
        vitals: { hr: 132, bp: '146/88', rr: 18, spo2: 97, on: 'ventilator, 50% oxygen with volatile anesthetic', temp: 38.1, etco2: 61, other: ['Temperature 36.6 °C at the start of the operation', 'Muscles of the arms and jaw rigid'] },
        question: 'What is the most important next step?',
        options: [
          {
            text: 'Turn up the inhaled anesthetic, assuming the fast heart rate and stiffness mean he is too lightly anesthetized',
            quality: 'harmful',
            feedback: 'Volatile anesthetics are the trigger. In a susceptible person they cause uncontrolled calcium release inside muscle fibers (see [[phys.excitation-contraction-coupling]]), and more of the drug drives the reaction harder. Light anesthesia does not explain carbon dioxide that keeps rising despite more ventilation, or a rising temperature.',
            scope: PHYSICIAN,
          },
          {
            text: 'Say out loud that this may be [[cond.malignant-hyperthermia|malignant hyperthermia]], call for more help and send for the malignant hyperthermia kit with [[drug.dantrolene|dantrolene]]',
            quality: 'best',
            feedback: 'Carbon dioxide rising despite increased ventilation, an unexplained fast heart rate, muscle rigidity and a climbing temperature after a volatile anesthetic and succinylcholine form the pattern of malignant hyperthermia. Jaw stiffness after succinylcholine was an earlier warning. Declaring it early matters because treatment needs many hands and the antidote takes time to prepare.',
          },
          {
            text: 'Increase ventilation again, check the carbon dioxide absorber and circuit for a fault, and ask a senior anesthesiologist to come when free',
            quality: 'acceptable',
            feedback: 'Ruling out equipment causes of a high carbon dioxide reading is correct and quick, and it is done in parallel. With rigidity and a rising temperature as well, the call for help should be an emergency call, and the antidote should be on its way before the checks are finished.',
            scope: VENTILATION,
          },
          {
            text: 'Give [[drug.acetaminophen|acetaminophen]] for the temperature and recheck it in fifteen minutes before raising any alarm',
            quality: 'poor',
            feedback: 'The heat here comes from muscle metabolism running out of control, so a fever medicine acting on the brain thermostat will not help. Temperature rise is often a late sign; waiting for it to climb further gives up the time in which treatment works best.',
          },
        ],
        after: 'The team declares a malignant hyperthermia emergency. More staff arrive with the kit and tasks are allocated.',
      },
      {
        id: 'immediate-actions',
        situation: [
          'Two more anesthesia staff and two nurses are now in the room. The surgeon asks what the team needs.',
          'End-tidal carbon dioxide is 66 mmHg and his temperature has reached 38.6 °C.',
        ],
        vitals: { hr: 138, bp: '138/82', rr: 22, spo2: 96, on: 'ventilator', temp: 38.6, etco2: 66 },
        question: 'Which set of actions comes first?',
        options: [
          {
            text: 'Turn off the volatile anesthetic, ventilate with 100% [[drug.oxygen|oxygen]] at high fresh gas flow, keep him asleep with an intravenous anesthetic, give [[drug.dantrolene|dantrolene]] as soon as it is mixed, and ask the surgeon to finish or stop the operation quickly',
            quality: 'best',
            feedback: 'These steps go on at the same time with different people doing each. Removing the trigger stops further stimulation, high-flow oxygen with increased ventilation washes out the anesthetic and carbon dioxide, and intravenous agents such as [[propofol]] do not trigger the reaction. Dantrolene reduces calcium release from the muscle store and is the specific treatment; it is repeated per the protocol until the signs settle.',
            scope: PHYSICIAN,
          },
          {
            text: 'Turn off the volatile anesthetic, increase ventilation with 100% oxygen and start cooling, and give dantrolene when the senior anesthesiologist arrives',
            quality: 'acceptable',
            feedback: 'The trigger is removed and oxygen and cooling are right. Dantrolene should not wait for a particular person: mixing it is slow and someone should be assigned to nothing else. Delay in giving it is associated with more complications.',
            scope: PHYSICIAN,
          },
          {
            text: 'Replace the whole anesthesia machine and circuit with a clean one first, and start treatment once the new machine is running',
            quality: 'poor',
            feedback: 'Changing the machine takes many minutes during which nothing treats the patient. Turning the vaporizer off and using high gas flows (with activated charcoal filters on the circuit if they are available) reduces the remaining anesthetic quickly enough. Treatment comes first.',
          },
          {
            text: 'Give a second dose of [[succinylcholine]] to relax the rigid muscles so that the surgeon can continue',
            quality: 'harmful',
            feedback: 'Succinylcholine is itself a trigger and releases potassium from muscle. In muscle that is already breaking down it can cause dangerous [[hyperkalemia]] and cardiac arrest. The rigidity here starts inside the muscle fiber, beyond the [[anat.neuromuscular-junction|neuromuscular junction]], so blocking the junction does not relieve it.',
            scope: PHYSICIAN,
          },
        ],
        after: 'The vaporizer is off, he is ventilated with 100% oxygen, a propofol infusion is running and the first dose of dantrolene goes in. The surgeon closes the wound.',
      },
      {
        id: 'complications',
        situation: [
          'Ten minutes later the rigidity is easing but the monitor shows tall, narrow T waves and occasional extra beats.',
          'A urinary catheter drains a small amount of dark brown urine. Cooling with cold intravenous fluid and ice packs has started.',
        ],
        vitals: { hr: 126, bp: '118/70', rr: 22, spo2: 99, on: 'ventilator, 100% oxygen', temp: 39.2, etco2: 55 },
        results: [
          { id: 'lab.ph', label: 'Arterial pH', value: '7.16', note: 'acidemia' },
          { id: 'lab.paco2', label: 'PaCO2', value: '64 mmHg', note: 'raised despite a high minute ventilation' },
          { id: 'lab.potassium', label: 'Potassium', value: '6.5 mmol/L', note: 'raised' },
          { id: 'lab.lactate', label: 'Lactate', value: '5.8 mmol/L', note: 'raised' },
        ],
        question: 'How do you manage what the results show?',
        options: [
          {
            text: 'Continue cooling only, because the first dose of dantrolene has been given and the rigidity is easing',
            quality: 'poor',
            feedback: 'Cooling treats the temperature but not the potassium, the acidosis or the kidney risk. One dose of dantrolene is often not enough: it is repeated per protocol until carbon dioxide, heart rate, rigidity and temperature are all settling.',
          },
          {
            text: 'Give a calcium channel blocker to slow the heart rate and stop the extra beats',
            quality: 'harmful',
            feedback: 'Calcium channel blockers are avoided in this setting: given with dantrolene they have been associated with severe hyperkalemia and depression of the heart. The rhythm changes here come from potassium and acidosis, and those are what need treating.',
            scope: PHYSICIAN,
          },
          {
            text: 'Treat the [[hyperkalemia]] per protocol, continue dantrolene until the signs settle, keep cooling toward a target and stop before he becomes cold, keep urine flowing with fluids, and send [[lab.creatine-kinase|creatine kinase]] and a [[panel.coagulation|coagulation screen]]',
            quality: 'best',
            feedback: 'Damaged muscle releases potassium, acid, [[find.myoglobinuria|myoglobin]] and creatine kinase. Potassium threatens the heart now, so it is treated first with the usual measures ([[calcium-chloride|intravenous calcium]] to protect the heart and [[insulin-dextrose|insulin with glucose]] to move potassium into cells, per protocol). Fluids and a good urine output protect the kidneys from [[cond.rhabdomyolysis|rhabdomyolysis]]. Cooling is stopped before normal temperature to avoid overshoot. Severe cases can develop [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]].',
            scope: PHYSICIAN,
          },
          {
            text: 'Treat the potassium and continue dantrolene, and leave urine output and muscle enzyme tests for the recovery team',
            quality: 'acceptable',
            feedback: 'The two most urgent problems are being treated. Dark urine already shows muscle breakdown, so kidney protection with fluids and hourly urine measurement should start now, and a baseline creatine kinase is needed to follow the course. See [[tool.rhabdo-ck-trends]] for how these values move over the following days.',
            scope: PHYSICIAN,
          },
        ],
        after: 'After further dantrolene the end-tidal carbon dioxide falls to 42 mmHg, the heart rate to 96 and the temperature to 37.9 °C. Potassium is 5.1 mmol/L on the repeat sample and the urine is clearing.',
      },
      {
        id: 'after-the-crisis',
        situation: [
          'Forty minutes after the alarm he is stable, still asleep and ventilated. His muscles are soft and his temperature is 37.6 °C.',
          'The operating room coordinator asks whether he can go to the ordinary recovery area and then to the ward. His parents are in the waiting room.',
        ],
        vitals: { hr: 92, bp: '116/68', rr: 16, spo2: 99, on: 'ventilator, 40% oxygen', temp: 37.6, etco2: 40 },
        question: 'Where does he go, and what is the plan?',
        options: [
          {
            text: 'Wake him, observe him for an hour in the ordinary recovery area and send him to the surgical ward if his temperature stays normal',
            quality: 'poor',
            feedback: 'The reaction can return after it appears to have settled, usually within the first day. Potassium, creatine kinase, urine output, clotting and the limbs all need repeated checks that an ordinary ward cannot provide.',
          },
          {
            text: 'Admit him to intensive care for at least 24 hours of monitoring with repeated potassium, creatine kinase, blood gas, clotting and urine checks; tell him and his family what happened; and refer him to a malignant hyperthermia testing center',
            quality: 'best',
            feedback: 'Close monitoring catches a recurrence and the later problems: kidney injury from myoglobin, clotting failure and swollen muscle causing [[cond.compartment-syndrome|compartment syndrome]]. Susceptibility is inherited, so the patient and blood relatives need to know, his record needs a clear alert, and a specialist center arranges confirmatory testing. Future anesthetics can be given safely with non-triggering drugs.',
          },
          {
            text: 'Admit him to intensive care for monitoring and leave the explanation and referral to the surgical team at the clinic visit',
            quality: 'acceptable',
            feedback: 'The monitoring plan is right. The explanation and referral are easily lost at hand-over, and relatives may have an anesthetic before the clinic visit takes place. The team that managed the reaction should record it, tell the family and start the referral.',
          },
          {
            text: 'Since he is stable, restart a low concentration of the volatile anesthetic so that the surgeon can complete the fixation today',
            quality: 'harmful',
            feedback: 'Any further exposure to the trigger can restart the reaction. If surgery must be completed it is done with intravenous, non-triggering anesthesia and a machine prepared for a susceptible patient.',
            scope: PHYSICIAN,
          },
        ],
        after: 'He goes to intensive care on a propofol infusion. Creatine kinase peaks the next day and falls with fluids; his kidney function stays normal. He and his parents receive written information and a referral.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.malignant-hyperthermia|Malignant hyperthermia]] triggered by a volatile anesthetic and [[succinylcholine]], with [[hyperkalemia]] and early [[cond.rhabdomyolysis|rhabdomyolysis]].',
      points: [
        'Suspect it when exhaled carbon dioxide keeps rising despite more ventilation, with an unexplained fast heart rate and muscle rigidity. A rising temperature is often late.',
        'The triggers are the volatile anesthetics and succinylcholine. The fault is uncontrolled calcium release inside skeletal muscle, so the muscle contracts, burns fuel and produces heat, carbon dioxide and acid.',
        'Declare it, call for help, stop the trigger, ventilate with 100% [[drug.oxygen|oxygen]], switch to intravenous anesthesia and give [[drug.dantrolene|dantrolene]] without delay, repeating it per protocol.',
        'Treat the consequences of muscle breakdown: [[lab.potassium|potassium]], acidosis, temperature and the kidneys. Avoid calcium channel blockers.',
        'Monitor in intensive care for at least 24 hours because the reaction can return, and follow [[lab.creatine-kinase|creatine kinase]], urine and clotting.',
        'It is inherited. Tell the patient and family, mark the record and refer for testing.',
      ],
      pitfalls: [
        'Reading the fast heart rate and stiffness as light anesthesia and giving more of the trigger.',
        'Waiting for a high temperature before acting.',
        'Spending the first minutes changing the anesthesia machine instead of treating the patient.',
        'Confusing it with [[cond.neuroleptic-malignant-syndrome|neuroleptic malignant syndrome]], which follows dopamine-blocking medicines and develops over days.',
      ],
    },
    refs: [
      'cond.malignant-hyperthermia', 'cond.rhabdomyolysis', 'cond.neuroleptic-malignant-syndrome', 'cond.compartment-syndrome', 'cond.disseminated-intravascular-coagulation',
      'drug.dantrolene', 'succinylcholine', 'propofol', 'hyperkalemia', 'phys.excitation-contraction-coupling', 'find.myoglobinuria', 'find.spasticity-and-rigidity',
      'lab.creatine-kinase', 'lab.potassium', 'proc.capnography', 'tool.rhabdo-ck-trends',
    ],
    sources: ['src.malignant-hyperthermia-2020', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 8. Organophosphate exposure ─────────────────────────
  {
    id: 'muscular.case.organophosphate-exposure',
    system: 'muscular',
    title: 'Farm worker with sweating, pinpoint pupils and twitching',
    teaser: 'A 46-year-old found drenched and drooling beside a spray tank',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'respiratory-therapist', 'medical-student'],
    difficulty: 3,
    patient: [
      '46-year-old man, a farm worker, found by a co-worker sitting against a shed wall next to a spray tank he had been filling.',
      'History: none known. Medicines: none known. Allergies: none known.',
      'The co-worker says a container of concentrated insecticide tipped over him about 40 minutes ago; he carried on working, then began vomiting. The container label is on the ground beside him.',
      'His shirt and trousers are soaked and there is a strong chemical smell.',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'From a few meters away you see a man who is sweating heavily, drooling and retching. His eyes are streaming and he has been incontinent of urine.',
          'He is awake and answers slowly. His breathing is noisy and wet.',
          'Liquid from the tipped container has pooled on the ground around him.',
        ],
        question: 'What do you do before anything else?',
        options: [
          {
            text: 'Put on protective equipment, move him out of the spill into fresh air, cut off and bag all his clothing, and wash his skin and hair with plenty of water and soap while a colleague starts oxygen and suction',
            quality: 'best',
            feedback: 'Organophosphate insecticides are absorbed through skin, and soaked clothing keeps delivering the dose. Removing the clothes takes away most of the contamination, and washing removes more. Protecting yourself first keeps the crew able to treat him. Life-saving airway care goes on during decontamination; it does not wait for it. Keep the label or product name for the hospital and the poison center.',
          },
          {
            text: 'Put on protective equipment, move him to fresh air and strip his clothing, then start oxygen and suction and leave washing for the hospital',
            quality: 'acceptable',
            feedback: 'Removing the clothing is the most effective single step and the airway is being treated. Chemical left on skin and hair continues to be absorbed during transport and contaminates the ambulance and the receiving staff, so a wash at the scene is preferred when water is available and he is stable enough.',
          },
          {
            text: 'Stay back, call the hazardous materials team and wait for them before touching him',
            quality: 'poor',
            feedback: 'Calling for specialist help is right, but he is drowning in his own secretions now. With gloves, a gown or coveralls, eye protection and good ventilation, a single contaminated patient outdoors can be approached and moved. Follow your agency policy on protective equipment; waiting with no action costs him the airway.',
          },
          {
            text: 'Lift him straight onto the stretcher in his wet clothes and treat him in the closed ambulance on the way to hospital',
            quality: 'harmful',
            feedback: 'He keeps absorbing the chemical through his skin for the whole journey, and the crew, the vehicle and then the emergency department become contaminated. Staff have become ill from handling undecontaminated patients. Clothing comes off before he is loaded.',
          },
        ],
        after: 'He is moved upwind, stripped, washed and wrapped in clean blankets. His clothes are double-bagged and left outside the vehicle.',
      },
      {
        id: 'wet-lungs',
        situation: [
          'Frothy secretions keep filling his mouth. There are coarse crackles and [[find.wheeze|wheeze]] over both lungs.',
          'His pupils are pinpoint ([[find.pupil-abnormalities|small pupils]]), he is still [[find.diaphoresis|sweating]] heavily and he has had [[find.diarrhea|diarrhea]].',
        ],
        vitals: { hr: 44, bp: '92/54', rr: 30, spo2: 85, on: '15 L/min non-rebreather', gcs: 13, other: ['Pinpoint pupils', 'Copious oral and airway secretions'] },
        question: 'What does he need now?',
        options: [
          {
            text: 'Give [[furosemide]] for the wet lungs, because the crackles and low saturation suggest heart failure',
            quality: 'harmful',
            feedback: 'The fluid in his lungs is airway secretion driven by excess acetylcholine at glands, not fluid backing up from the heart. A diuretic does nothing for it and lowers the blood pressure of a man who is already losing fluid through sweat, vomit and diarrhea. The slow pulse, small pupils and secretions all point to [[cond.organophosphate-poisoning|organophosphate poisoning]].',
            scope: IV_TREATMENT,
          },
          {
            text: 'Give [[atropine]] per protocol and stop as soon as the heart rate is above 60 and the pupils begin to widen',
            quality: 'poor',
            feedback: 'Atropine is the right drug, but heart rate and pupil size are the wrong end points. Pupils can stay small for a long time, and the heart rate may rise from low oxygen or from the nicotinic effects of the poison. Stopping early leaves the lungs wet. The goal is a dry chest that is easy to ventilate.',
            scope: IV_TREATMENT,
          },
          {
            text: '[[proc.airway-suctioning|Suction]] the airway, continue high-flow [[drug.oxygen|oxygen]], and give [[atropine]] per protocol in repeated doses until the chest is clear and secretions dry up; contact the poison center',
            quality: 'best',
            feedback: 'Organophosphates block acetylcholinesterase, so acetylcholine builds up. At muscarinic receptors this causes secretions, airway narrowing, a slow pulse, small pupils, vomiting, diarrhea and urination. Atropine blocks those receptors. Large total amounts can be needed, and it is repeated until the lungs are dry and oxygenation improves. Most deaths are from respiratory failure, so the airway is the priority.',
            scope: IV_TREATMENT,
          },
          {
            text: 'Suction, give oxygen, assist his breathing with a [[proc.bag-mask-ventilation|bag-mask]] if needed, and call for advanced life support to bring the antidote',
            quality: 'acceptable',
            feedback: 'This is correct care for a crew that does not carry or may not give atropine: it keeps him oxygenated and gets the antidote on its way. Secretions will keep returning until atropine is given, so the request for advanced help is urgent and the hospital should be alerted early.',
          },
        ],
        after: 'After several doses of atropine the secretions dry, the wheeze clears, his heart rate is 96 and his saturation is 96%. His pupils are still small.',
      },
      {
        id: 'weak-and-twitching',
        situation: [
          'Ten minutes into transport you notice fine rippling movements under the skin of his thighs, shoulders and eyelids ([[find.fasciculations|fasciculations]]).',
          'He cannot lift his head from the stretcher, his voice has faded and his breaths are shallow. His chest is still dry and clear.',
        ],
        vitals: { hr: 104, bp: '128/76', rr: 28, spo2: 91, on: '15 L/min non-rebreather', etco2: 54, gcs: 12, other: ['Weak neck flexion', 'Shallow breaths, little chest movement'] },
        question: 'What is happening, and what do you do?',
        options: [
          {
            text: 'Give more atropine and wait for his strength to come back',
            quality: 'poor',
            feedback: 'Atropine works at muscarinic receptors only. Skeletal muscle uses nicotinic receptors at the [[anat.neuromuscular-junction|neuromuscular junction]], where the excess acetylcholine first causes twitching and then leaves the muscle unable to respond. More atropine will not restore the [[find.respiratory-muscle-weakness|breathing muscles]] and delays the support he needs.',
            scope: IV_TREATMENT,
          },
          {
            text: 'Assist his breathing now, prepare for a breathing tube using a non-depolarizing muscle relaxant if one is needed, and give [[drug.pralidoxime|pralidoxime]] early if the protocol or poison center advises it',
            quality: 'best',
            feedback: 'A dry chest with weak neck muscles, shallow breaths and a rising carbon dioxide means the respiratory muscles are failing ([[find.hypercapnia|hypercapnia]]). Ventilation is the treatment that keeps him alive. Pralidoxime can reactivate the blocked enzyme if it is given before the block becomes permanent; how much it helps is debated, and practice varies. [[succinylcholine]] is avoided because the poison also blocks the enzyme that breaks it down, so paralysis can last for hours.',
            scope: ADVANCED,
          },
          {
            text: 'Assist his breathing with a bag-mask and oxygen, watch the [[proc.capnography|carbon dioxide trace]], and alert the hospital that he will need ventilation on arrival',
            quality: 'acceptable',
            feedback: 'Supporting ventilation is the essential step and is within every crew member\'s reach. With a short journey this is a sound plan. Keep suction ready, because a weak [[find.bulbar-weakness|swallow and cough]] leave the airway unprotected, and ask early about the antidote.',
          },
          {
            text: 'Give an opioid for his distress, since his chest is now clear and his saturation is acceptable',
            quality: 'harmful',
            feedback: 'His distress comes from breathing muscles that are failing. An opioid depresses the drive to breathe on top of the weakness and can stop his breathing. If he has a [[cond.seizure|seizure]] or severe agitation, a [[drug.benzodiazepines|benzodiazepine]] per protocol is the usual choice, with ventilation supported.',
            scope: IV_TREATMENT,
          },
        ],
        after: 'His breathing is assisted to hospital. In the emergency department he is intubated with a non-depolarizing relaxant, ventilated and started on pralidoxime on poison center advice. Staff wear protective equipment until decontamination is confirmed.',
      },
      {
        id: 'the-days-after',
        situation: [
          'Two days later in intensive care he is awake, breathing without the ventilator, dry and comfortable with only occasional atropine. His pupils are normal.',
          'He wants to go home to his family. His employer has brought his work boots and jacket from the farm so that he has something to wear.',
        ],
        vitals: { hr: 84, bp: '122/74', rr: 16, spo2: 97, on: 'room air', gcs: 15 },
        question: 'What is the plan now?',
        options: [
          {
            text: 'Keep him in a monitored bed for the next days with regular checks of neck and shoulder strength, cough and [[proc.bedside-respiratory-muscle-testing|vital capacity]]; discard the contaminated boots and jacket; and review how the exposure happened before he returns to work',
            quality: 'best',
            feedback: 'A second phase of weakness can appear one to four days after the cholinergic crisis has settled. It affects the neck, the shoulders and hips and the breathing muscles, and it can need ventilation again. Weak neck flexion is an early sign. Leather and fabric hold the chemical and cannot be cleaned reliably. Ask also whether the exposure was accidental: deliberate ingestion is common worldwide and needs a mental health assessment.',
          },
          {
            text: 'Move him to a general ward with routine observations every four to six hours',
            quality: 'acceptable',
            feedback: 'He stays in hospital, which is right. Routine observations can miss gradual respiratory muscle weakness, because oxygen saturation falls late. The ward needs specific instructions: strength of neck flexion, cough and vital capacity at set times, and a clear trigger for calling critical care.',
          },
          {
            text: 'Discharge him today, since his chest is dry and he has needed very little atropine',
            quality: 'poor',
            feedback: 'The muscarinic signs have settled, but delayed weakness of the breathing muscles is still possible in this window and would develop at home without warning. Fat-soluble compounds can also leak back from body stores and bring the signs back.',
          },
          {
            text: 'Let him dress in the boots and jacket from the farm and go home with his employer',
            quality: 'harmful',
            feedback: 'Clothing and leather that were worn during the spill can still carry the insecticide and expose him again through the skin, and they contaminate whoever handles them. On top of that he would leave during the period when delayed respiratory weakness can appear.',
          },
        ],
        after: 'On day three his neck flexion weakens and his vital capacity falls. Because it was being measured, he is supported early with ventilation for four days and then recovers fully.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.organophosphate-poisoning|Organophosphate poisoning]] from skin exposure, with a cholinergic crisis, respiratory muscle failure and a delayed second phase of weakness.',
      points: [
        'Protect yourself, then remove the clothing and wash the skin. Decontamination stops the dose from rising; airway care continues during it.',
        'Excess acetylcholine at muscarinic receptors causes secretions, wet lungs, wheeze, a slow pulse, small pupils, vomiting, diarrhea and urination. [[atropine]] treats these, given until the chest is dry, not until the pupils or pulse change.',
        'Excess acetylcholine at the [[anat.neuromuscular-junction|neuromuscular junction]] causes [[find.fasciculations|fasciculations]] and then weakness. Atropine does not help this; ventilation does. See [[phys.neuromuscular-transmission]] and try it in [[tool.neuromuscular-junction-lab]].',
        '[[drug.pralidoxime|Pralidoxime]] can reactivate the enzyme if given early. Evidence for benefit is mixed and use follows the poison center or local protocol.',
        'Avoid [[succinylcholine]]: its breakdown is blocked too, so its effect is prolonged.',
        'Weakness of the neck, limbs and breathing can return one to four days later. Keep measuring strength and vital capacity.',
      ],
      pitfalls: [
        'Loading a contaminated patient into a closed vehicle or department without removing the clothing.',
        'Mistaking the wet lungs for heart failure.',
        'Stopping atropine because the heart rate is fast while the chest is still wet.',
        'Being reassured by a dry chest and a good saturation while the breathing muscles weaken.',
        'Confusing the picture with [[cond.botulism|botulism]] or [[cond.myasthenic-crisis|myasthenic crisis]], which cause weakness without secretions, small pupils or twitching.',
      ],
    },
    refs: [
      'cond.organophosphate-poisoning', 'cond.botulism', 'cond.myasthenic-crisis', 'atropine', 'drug.pralidoxime', 'succinylcholine', 'drug.benzodiazepines', 'drug.oxygen',
      'anat.neuromuscular-junction', 'phys.neuromuscular-transmission', 'find.fasciculations', 'find.respiratory-muscle-weakness', 'find.bulbar-weakness', 'find.pupil-abnormalities',
      'proc.airway-suctioning', 'proc.bag-mask-ventilation', 'proc.bedside-respiratory-muscle-testing', 'proc.capnography', 'tool.neuromuscular-junction-lab',
    ],
    sources: ['src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 9. ICU-acquired weakness on the ward ─────────────────────────
  {
    id: 'muscular.case.icu-weakness-ward',
    system: 'muscular',
    title: 'Unable to lift the arms after a long intensive care stay',
    teaser: 'A 63-year-old who survived septic shock and now cannot raise a cup to her mouth',
    setting: 'ward',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor', 'respiratory-therapist', 'general'],
    difficulty: 2,
    patient: [
      '63-year-old woman, a retired teacher, transferred to the medical ward yesterday after 19 days in intensive care.',
      'Intensive care course: [[cond.septic-shock|septic shock]] from [[cond.pneumonia|pneumonia]], 13 days of [[proc.mechanical-ventilation|mechanical ventilation]] with deep sedation in the first week, high blood glucose needing an insulin infusion, and several days of a [[drug.systemic-corticosteroids|corticosteroid]]. Her breathing tube was removed five days ago.',
      'History before admission: [[cond.type-2-diabetes|type 2 diabetes]] and high blood pressure. She walked two miles a day.',
      'Medicines now: insulin, a preventive anticoagulant injection, a blood pressure tablet. Allergies: none known.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'She is awake, oriented and frustrated. "My arms will not do what I tell them. I cannot even hold a cup."',
          'Her shoulders and thighs look thin ([[find.muscle-atrophy|muscle wasting]]). She can wriggle her fingers and toes but cannot lift either arm off the bed or raise either leg.',
          'Her face moves normally and her speech is clear, though quiet.',
        ],
        vitals: { hr: 88, bp: '132/76', rr: 20, spo2: 95, on: '2 L/min nasal cannula', temp: 36.9, gcs: 15 },
        question: 'How do you assess the weakness?',
        options: [
          {
            text: 'Request urgent brain imaging for a [[cond.ischemic-stroke|stroke]] before examining her further',
            quality: 'poor',
            feedback: 'A stroke typically causes weakness on one side, often with the face or speech affected. Weakness of all four limbs that is equal on both sides, with a normal face and clear thinking, does not fit. An examination comes first and tells you which tests, if any, are needed.',
            scope: PHYSICIAN,
          },
          {
            text: 'Test strength in set muscle groups on both sides and grade each one, then check tone, reflexes, sensation and the face, looking for symmetry and for anything that points to another cause',
            quality: 'best',
            feedback: '[[cond.icu-acquired-weakness|ICU-acquired weakness]] is diagnosed at the bedside in an awake, cooperative patient: [[proc.manual-muscle-testing|graded strength testing]] of shoulder, elbow, wrist, hip, knee and ankle movements on both sides shows symmetrical weakness, usually worse near the trunk ([[find.proximal-weakness|proximal weakness]]), with the face spared. Features that do not fit, such as one-sided weakness, a level below which sensation is lost, or loss of bladder control, need a search for a brain or [[anat.spinal-cord|spinal cord]] cause.',
          },
          {
            text: 'Check [[lab.potassium|potassium]], [[lab.phosphate|phosphate]], [[lab.magnesium|magnesium]], [[lab.glucose|glucose]] and [[lab.creatine-kinase|creatine kinase]] and review her medicine chart before examining her',
            quality: 'acceptable',
            feedback: 'These are useful: low potassium, phosphate or magnesium and some medicines add to weakness and are correctable. They support the examination and do not replace it. The pattern of weakness is what makes the diagnosis, and it takes a few minutes to find.',
          },
          {
            text: 'Sit her on the edge of the bed on her own and step back to see whether she can hold herself up',
            quality: 'harmful',
            feedback: 'She cannot lift her arms or legs against gravity, so she cannot save herself if she tips. A fall from the bed edge risks a fracture or head injury in someone who is also on an anticoagulant. Sitting balance is tested with hands ready to support and usually with a second person.',
          },
        ],
        after: 'Strength is reduced equally on both sides, worst at the shoulders and hips, where she cannot overcome gravity. Reflexes are reduced, sensation in the feet is dulled and her face is strong. The team diagnoses ICU-acquired weakness.',
      },
      {
        id: 'swallow-and-cough',
        situation: [
          'Her lunch tray arrives with soup, bread and a glass of water. She says she is hungry.',
          'You notice that her voice sounds wet after she swallows her saliva, and when asked to cough she produces a weak, breathy sound.',
        ],
        vitals: { hr: 90, bp: '130/74', rr: 22, spo2: 94, on: '2 L/min nasal cannula' },
        question: 'What do you do about the meal?',
        options: [
          {
            text: 'Help her drink the water with a straw while she reclines in bed, because she is hungry and needs the fluids',
            quality: 'harmful',
            feedback: 'A wet voice and a weak cough after days with a breathing tube are warning signs that food and drink may enter the airway ([[cond.aspiration|aspiration]]). Thin liquid, given reclined to someone who cannot cough it back out, is the highest-risk combination and can cause a new pneumonia.',
          },
          {
            text: 'Hold the meal, sit her upright, and ask for a swallowing assessment',
            quality: 'acceptable',
            feedback: 'This prevents the immediate danger and gets the right assessment. A weak cough also means weak breathing muscles, so her breathing needs checking at the same visit and not only her swallow.',
          },
          {
            text: 'Thicken the soup and water yourself and let her try small spoonfuls',
            quality: 'poor',
            feedback: 'Thickened fluids are prescribed after an assessment has shown which texture is safe; choosing one by guesswork gives false reassurance. She may aspirate without coughing at all. Until she has been assessed she should not eat or drink.',
          },
          {
            text: 'Hold the meal and keep her nil by mouth until a swallow screen or speech-language assessment; sit her upright; and check her cough, breathing rate and [[proc.bedside-respiratory-muscle-testing|vital capacity]]',
            quality: 'best',
            feedback: 'Weakness after critical illness often involves the throat and the breathing muscles as well as the limbs. [[find.dysphagia|Swallowing difficulty]] after a breathing tube is common and can be silent. A weak cough and a low vital capacity show [[find.respiratory-muscle-weakness|respiratory muscle weakness]], which predicts retained secretions. Nutrition continues by another route, such as [[proc.enteral-nutrition|tube feeding]], until swallowing is safe.',
          },
        ],
        after: 'The speech-language pathologist finds that thin liquids enter her airway without a cough. She is fed by a tube for now, with a plan for swallow exercises and re-testing. Her vital capacity is reduced and will be rechecked each day.',
      },
      {
        id: 'recovery-plan',
        situation: [
          'Her daughter asks: "Is this permanent? Should she rest until she gets stronger? Is there a medicine for it?"',
          'The patient has not been out of bed since arriving on the ward and her heels and tailbone are red.',
        ],
        question: 'What is the plan for recovery?',
        options: [
          {
            text: 'Refer to physical therapy and wait for their plan, leaving her to rest in bed in the meantime',
            quality: 'acceptable',
            feedback: 'The referral is essential. The time before the therapist comes should not be spent lying still: nurses can sit her up, reposition her, protect her heels and start assisted movements the same day. Every day of bed rest costs more muscle.',
          },
          {
            text: 'Keep her on bed rest until her strength returns, so that she does not exhaust herself',
            quality: 'poor',
            feedback: 'Rest makes this worse. Unused muscle shrinks quickly ([[phys.muscle-hypertrophy-and-atrophy|disuse atrophy]]), and lying still adds risks of [[cond.pressure-injury|pressure injury]], clots and chest infection. Strength returns through graded activity.',
          },
          {
            text: 'Start a high-dose corticosteroid to treat the muscle inflammation',
            quality: 'harmful',
            feedback: 'No medicine has been shown to reverse this condition. Corticosteroids are suspected of contributing to it, raise blood glucose and can themselves cause [[cond.drug-induced-myopathy|muscle weakness]]. Giving one here adds harm and no benefit.',
            scope: PHYSICIAN,
          },
          {
            text: 'Begin graded mobilisation with [[proc.physical-therapy|physical therapy]] and occupational therapy today, review nutrition and glucose control, protect her skin with regular repositioning, continue clot prevention, and tell the family that recovery usually takes weeks to months',
            quality: 'best',
            feedback: 'There is no specific drug treatment, so the plan is rehabilitation and prevention of complications: sitting, standing with support and strengthening as she tolerates; enough protein and energy; steady glucose; [[proc.pressure-injury-prevention|pressure injury prevention]]; [[proc.vte-prophylaxis|clot prevention]]; and fall precautions. Many patients improve over weeks to months, but some are left with lasting weakness, and an honest explanation helps the family plan. [[proc.electromyography|Electromyography and nerve conduction studies]] are reserved for a picture that is unusual or not improving.',
          },
        ],
        after: 'She sits in a chair for 20 minutes that afternoon with two helpers. A repositioning schedule and a heel-protection plan are started.',
      },
      {
        id: 'night-deterioration',
        situation: [
          'At 3 a.m. two nights later the nursing assistant calls you. She is breathing fast and shallowly, with a rattling sound in her throat that she cannot clear.',
          'She is drowsy and hard to rouse, and wakes only briefly to her name. Earlier in the evening she was restless and pulling at her feeding tube.',
        ],
        vitals: { hr: 112, bp: '148/84', rr: 30, spo2: 87, on: '2 L/min nasal cannula', temp: 37.9, gcs: 12 },
        results: [
          { id: 'lab.ph', label: 'Arterial pH (drawn by the night clinician)', value: '7.29', note: 'acidemia' },
          { id: 'lab.paco2', label: 'PaCO2', value: '58 mmHg', note: 'raised: she is not moving enough air' },
        ],
        question: 'What do you do?',
        options: [
          {
            text: 'Turn the oxygen up until the saturation is above 94% and review her again on the morning round',
            quality: 'poor',
            feedback: 'Oxygen will improve the number on the monitor, but her problem is that weak muscles are not moving enough air and cannot clear secretions. Carbon dioxide will keep rising, and the better saturation hides it. Drowsiness with a raised [[lab.paco2|PaCO2]] is [[cond.hypercapnic-respiratory-failure|ventilatory failure]] and cannot wait until morning.',
          },
          {
            text: 'Give a sedative for the restlessness so that she can sleep',
            quality: 'harmful',
            feedback: 'Her restlessness earlier was probably a sign of rising carbon dioxide or low oxygen. A sedative reduces the drive to breathe and the cough in someone whose breathing muscles are already failing, and can lead to respiratory arrest.',
            scope: IV_TREATMENT,
          },
          {
            text: 'Call the rapid response team, sit her upright, clear her airway with [[proc.airway-suctioning|suction]], give [[drug.oxygen|oxygen]] to a target saturation, and prepare for ventilatory support and a search for a new chest infection',
            quality: 'best',
            feedback: 'Fast shallow breaths, retained secretions, drowsiness and [[find.respiratory-acidosis|respiratory acidosis]] show that her weak respiratory muscles can no longer cope, probably tipped over by aspiration or a new [[cond.pneumonia|pneumonia]]. She needs help with breathing: the critical care team decides between [[cpap-niv|noninvasive ventilation]] and a breathing tube, and noninvasive support is often unsuitable when the patient is drowsy and cannot clear secretions.',
          },
          {
            text: 'Ask the respiratory therapist to come for airway clearance and telephone the on-call doctor',
            quality: 'acceptable',
            feedback: 'Both are the right people and airway clearance will help. With drowsiness, a saturation of 87% and a raised carbon dioxide she meets the criteria for an emergency call in most hospitals, which brings the whole team at once instead of one person at a time.',
          },
        ],
        after: 'The rapid response team arrives within minutes. After suctioning she remains drowsy, so she is taken back to intensive care for ventilatory support and treatment of an aspiration pneumonia. She returns to the ward nine days later and continues rehabilitation.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.icu-acquired-weakness|ICU-acquired weakness]] after septic shock and prolonged ventilation, with unsafe swallowing and [[find.respiratory-muscle-weakness|respiratory muscle weakness]] leading to [[cond.hypercapnic-respiratory-failure|ventilatory failure]].',
      points: [
        'Suspect it in anyone who is weak after a long critical illness, especially after [[cond.sepsis|sepsis]], prolonged ventilation and immobility. High blood glucose is a recognized risk factor; corticosteroids and muscle relaxants are suspected ones.',
        'The pattern is weakness of all four limbs, equal on both sides and often worst at the shoulders and hips, with the face spared. Diagnose it with graded [[proc.manual-muscle-testing|strength testing]] once the patient is awake.',
        'One-sided weakness, a sensory level or facial weakness point to another diagnosis.',
        'Check swallowing and breathing as well as the limbs: a wet voice, a weak cough or a falling vital capacity change the plan.',
        'There is no drug treatment. Early graded mobilisation, nutrition, skin care and clot prevention are the treatment, and recovery takes weeks to months.',
        'In a weak patient, drowsiness or restlessness with fast shallow breathing means rising carbon dioxide until shown otherwise.',
      ],
      pitfalls: [
        'Assuming that the patient is simply tired or unmotivated after a long illness.',
        'Giving food and drink before the swallow has been checked.',
        'Prescribing bed rest, which removes the only treatment.',
        'Treating a low saturation with oxygen alone while carbon dioxide rises.',
      ],
    },
    refs: [
      'cond.icu-acquired-weakness', 'cond.septic-shock', 'cond.sepsis', 'cond.pneumonia', 'cond.aspiration', 'cond.hypercapnic-respiratory-failure', 'cond.pressure-injury', 'cond.drug-induced-myopathy',
      'find.proximal-weakness', 'find.muscle-atrophy', 'find.respiratory-muscle-weakness', 'find.dysphagia', 'phys.muscle-hypertrophy-and-atrophy',
      'proc.manual-muscle-testing', 'proc.bedside-respiratory-muscle-testing', 'proc.physical-therapy', 'proc.electromyography', 'proc.pressure-injury-prevention', 'proc.vte-prophylaxis', 'proc.enteral-nutrition',
      'lab.paco2', 'lab.creatine-kinase',
    ],
    sources: ['src.icu-weakness-ats-2014', 'src.pressure-injury-guideline-2019', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 10. Long lie in an older adult ─────────────────────────
  {
    id: 'muscular.case.long-lie-older-adult',
    system: 'muscular',
    title: 'Found on the floor after a fall the night before',
    teaser: 'An 84-year-old found by her carer beside the bed in the morning',
    setting: 'prehospital',
    roles: ['general', 'nursing-student', 'medical-student', 'emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '84-year-old woman who lives alone in a ground-floor flat with a carer visiting each morning.',
      'History: high blood pressure, [[atrial-fibrillation|atrial fibrillation]], heart failure with mild symptoms, knee osteoarthritis. One fall last year without injury.',
      'Medicines: [[apixaban]] (an anticoagulant), ramipril (an ACE inhibitor, which raises potassium), [[furosemide]] and acetaminophen. Allergies: none known.',
      'This episode: the carer found her at 8 am lying on her right side on the bedroom floor in her nightdress, which is wet with urine. She says she got up to the toilet "around nine", felt light-headed and went down. She could not get up and could not reach the phone.',
    ],
    stages: [
      {
        id: 'on-the-floor',
        situation: [
          'She is awake and talking but slow to answer and unsure of the day. The room is cold and her skin feels cold to touch.',
          'She has a small bruise on the right side of her forehead. She says nothing hurts much and asks to be helped back into bed.',
        ],
        vitals: { hr: 112, bp: '104/62', rr: 20, spo2: 95, on: 'room air', temp: 34.8, gcs: 14, other: ['Pulse irregularly irregular', 'Capillary glucose 6.8 mmol/L (122 mg/dL)'] },
        question: 'How do you approach her before she is moved?',
        options: [
          {
            text: 'Check airway, breathing, circulation and her glucose and cover her with a blanket, then do the full examination once she is on the stretcher',
            quality: 'acceptable',
            feedback: 'The primary survey, the [[proc.capillary-glucose-testing|glucose check]] and covering her are right. Examining the hips, spine and limbs before moving her is better: a [[cond.hip-fracture|hip fracture]] or a hurt neck changes how she is lifted, and the skin she lay on is easiest to inspect while she is still on the floor.',
          },
          {
            text: 'Take a detailed history of why she fell and go through her medicine list first, and cover her once the history is complete',
            quality: 'poor',
            feedback: 'The cause of the fall matters and will be needed later, but she has been on a cold floor for about eleven hours, has a temperature of 34.8 °C and is confused. Protection from further cooling and the primary survey come first; the history can be taken while that happens.',
          },
          {
            text: 'Lift her by the arms into the bedside chair, and since she wants to stay home, leave her with her carer and advice to call if she feels worse',
            quality: 'harmful',
            feedback: 'Pulling a frail person up by the arms can injure the shoulders and hides a hip fracture until she tries to stand. More importantly, after a long lie she is at risk of hidden [[cond.rhabdomyolysis|muscle breakdown]], [[cond.acute-kidney-injury|kidney injury]], high potassium, [[cond.hypothermia|hypothermia]], pressure damage and, with a head bruise on an anticoagulant, bleeding inside the skull. She needs hospital assessment.',
          },
          {
            text: 'Do the primary survey and glucose check, remove the wet clothing and cover her to stop further cooling, check her head and neck given the bruise and anticoagulant, examine the hips and limbs before moving her, and look at the skin she lay on',
            quality: 'best',
            feedback: 'This covers the dangers of a long lie in the order they matter. Wet clothing and a cold room keep cooling her; mild hypothermia is treated by [[proc.rewarming|passive rewarming]]. A head bruise in someone taking [[apixaban]] needs imaging even when she seems well, because [[cond.subdural-hematoma|bleeding under the skull]] can develop slowly. Light-headedness before the fall is worth recording as possible [[find.syncope|syncope]].',
          },
        ],
        after: 'Her neck is not tender and both hips move without pain. The skin over the right hip and right shoulder is red and the right heel is purple. She is moved to the stretcher with a scoop, wrapped in dry blankets and her clothing is changed.',
      },
      {
        id: 'skin-and-muscle',
        situation: [
          'In the ambulance the red area over the right hip does not fade when pressed with a finger. The right heel has a dark purple patch with intact skin.',
          'Her right thigh, which she lay on, is swollen and tender compared with the left. The foot is warm and its pulses are present.',
          'The urine in her pad is dark brown.',
        ],
        vitals: { hr: 108, bp: '108/64', rr: 18, spo2: 95, on: 'room air', temp: 35.6, gcs: 14 },
        question: 'What do these findings mean and what do you do?',
        options: [
          {
            text: 'Record the red skin as bruising from the fall and the dark urine as concentrated urine, and transport',
            quality: 'acceptable',
            feedback: 'Transport is right and both findings get recorded, but the interpretation is wrong in a way that matters. Redness that does not blanch over a bony point is a [[cond.pressure-injury|pressure injury]], not a bruise, and brown urine after a long lie suggests [[find.myoglobinuria|myoglobin in the urine]] from muscle breakdown. Telling the receiving team this speeds up the right tests.',
          },
          {
            text: 'Offer her a large drink of water for the dark urine and leave the skin until she reaches hospital',
            quality: 'poor',
            feedback: 'A drink will not treat muscle breakdown, and her conscious level is slightly reduced, so swallowing safety is uncertain. The skin needs to be looked at now so that she is not laid on the damaged areas again during transport.',
          },
          {
            text: 'Recognize pressure damage over the hip and heel and probable muscle breakdown in the thigh she lay on: keep her off the right side and float the heels, check the thigh for tense swelling and pain on stretching, start intravenous fluids per protocol with reassessment of her chest, and tell the hospital what you suspect',
            quality: 'best',
            feedback: 'A long lie compresses the skin and the muscle beneath it. Non-blanching redness and a purple heel are pressure injuries found by [[proc.skin-examination|skin examination]]; redness is harder to see on darker skin, where warmth, firmness and a change in color matter more (see [[find.skin-tone-assessment|skin tone assessment]]). The thigh she lay on is the likely source of [[cond.rhabdomyolysis|rhabdomyolysis]]; tense swelling with [[find.pain-on-passive-stretch|pain on passive stretch]] would raise concern for [[cond.compartment-syndrome|compartment syndrome]]. Early [[proc.intravenous-fluid-therapy|intravenous fluid]] is usual, given with care in a patient with heart failure.',
            scope: IV_TREATMENT,
          },
          {
            text: 'Massage the red areas firmly to restore blood flow to the skin',
            quality: 'harmful',
            feedback: 'Rubbing or massaging pressure-damaged skin adds friction and shear to tissue that is already injured, and pressure injury guidelines advise against it. The treatment is to take pressure off the area.',
          },
        ],
        after: 'She lies tilted onto her left side with the heels off the mattress. A cannula is placed and fluid started at the rate in the protocol. At hospital the crew hand over: long lie of about eleven hours, mild hypothermia, head bruise on an anticoagulant, pressure areas, brown urine and a swollen right thigh.',
      },
      {
        id: 'first-results',
        situation: [
          'In the emergency department the right thigh is swollen but soft, and stretching the thigh muscles is not unusually painful.',
          'A 12-lead electrocardiogram shows atrial fibrillation at 104 per minute with tall, peaked T waves.',
        ],
        vitals: { hr: 104, bp: '110/66', rr: 18, spo2: 96, on: 'room air', temp: 35.9, gcs: 14 },
        results: [
          { id: 'lab.creatine-kinase', label: 'Creatine kinase', value: '18,500 U/L', note: 'teaching value; muscle breakdown' },
          { id: 'lab.potassium', label: 'Potassium', value: '6.4 mmol/L', note: 'sample not hemolysed' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '168 µmol/L (1.9 mg/dL)', note: 'baseline 80 µmol/L (0.9 mg/dL) three months ago' },
          { id: 'lab.urinalysis', label: 'Urine dipstick', value: 'Blood 3+', note: 'few red cells on microscopy' },
        ],
        question: 'What is the priority now?',
        options: [
          {
            text: 'Treat the high potassium as an emergency: continuous cardiac monitoring, intravenous calcium to protect the heart and insulin with glucose to move potassium into cells per local protocol, hold ramipril, continue fluids for the muscle breakdown with close reassessment, and measure urine output',
            quality: 'best',
            feedback: 'A potassium of 6.4 mmol/L with ECG changes can cause a dangerous rhythm at any moment. [[calcium-chloride|Intravenous calcium]] steadies the heart muscle within minutes but does not lower potassium; [[insulin-dextrose|insulin with glucose]] shifts potassium into cells, so glucose is checked afterwards. Ramipril raises potassium and stresses an injured kidney. Fluids treat the [[cond.rhabdomyolysis|rhabdomyolysis]] and the [[cond.acute-kidney-injury|acute kidney injury]], and [[proc.fluid-balance-monitoring|urine output]] shows whether they are working.',
            scope: IV_TREATMENT,
          },
          {
            text: 'Increase the intravenous fluid and repeat the potassium in two hours to see whether it falls',
            quality: 'acceptable',
            feedback: 'Fluids are part of treating the muscle breakdown and the kidney injury, and potassium should be rechecked. With ECG changes, though, the potassium needs treating now; two hours is too long to wait for fluid alone to work.',
          },
          {
            text: 'Send a repeat sample first, because a high potassium is often a laboratory error from a hemolysed sample',
            quality: 'poor',
            feedback: 'Hemolysis is a real cause of false readings and the laboratory reports it. Here the sample was not hemolysed and the [[tool.ecg-12-lead|ECG]] shows peaked T waves, which confirms that the potassium is affecting the heart. Treatment should not wait for a repeat.',
          },
          {
            text: 'Give her usual morning tablets including ramipril, and add potassium to her maintenance fluid because she has not eaten since yesterday',
            quality: 'harmful',
            feedback: 'Both steps raise an already dangerous potassium. Damaged muscle releases potassium into the blood and an injured kidney cannot clear it; adding more can trigger a fatal heart rhythm.',
            scope: PHYSICIAN,
          },
        ],
        after: 'After calcium and insulin with glucose the T waves settle and the potassium falls to 5.6 mmol/L at two hours. A [[proc.ct-head|CT scan of the head]] shows no bleeding. She is admitted to a medical ward with fluids, hourly urine output and repeat bloods.',
      },
      {
        id: 'six-hours-later',
        situation: [
          'Six hours after admission the nurse calls you. She has had several liters of fluid. Her urine output over the last two hours is below the target set by the team.',
          'She is now short of breath lying flat, and there are crackles at both lung bases. Her ankles have new pitting swelling.',
          'The repeat creatine kinase is higher than on arrival.',
        ],
        vitals: { hr: 110, bp: '138/80', rr: 26, spo2: 91, on: 'room air', temp: 36.6, gcs: 15 },
        question: 'How do you respond?',
        options: [
          {
            text: 'Keep the fluid running at the same rate because the creatine kinase is still rising and the urine output is below target',
            quality: 'poor',
            feedback: 'Creatine kinase often keeps rising for a day or more after the injury, so a higher number alone does not mean the treatment is failing. Breathlessness, crackles and new swelling show [[find.fluid-overload|fluid overload]]; more fluid will not open up an injured kidney and may cause [[cond.pulmonary-edema|pulmonary edema]].',
          },
          {
            text: 'Sit her up, give oxygen to her target saturation, stop or slow the fluid, examine her volume status, and get urgent senior review to decide on a diuretic, repeat potassium and the kidney team',
            quality: 'best',
            feedback: 'Fluid in rhabdomyolysis is a balance, especially in an older patient with heart failure. [[proc.volume-status-assessment|Volume assessment]] shows she now has too much. Stopping the fluid and getting help early lets the team choose between a trial of [[furosemide]] and referral for [[proc.continuous-renal-replacement-therapy|kidney replacement therapy]] if the kidneys do not respond or potassium climbs again.',
          },
          {
            text: 'Sit her up and give oxygen, and ask the doctor to review her on the next ward round',
            quality: 'acceptable',
            feedback: 'Sitting her up and giving [[drug.oxygen|oxygen]] are the right first steps. A breathing rate of 26 and a saturation of 91% with new crackles need a doctor now, and the fluid should be stopped while she is assessed.',
          },
          {
            text: 'Lie her flat to help her blood pressure and give a further fluid bolus to bring the urine output up to target',
            quality: 'harmful',
            feedback: 'Her blood pressure is not low. Lying flat with fluid in the lungs worsens breathlessness, and a further bolus adds to the overload that is causing it.',
          },
        ],
        after: 'The fluid is stopped and she is given furosemide by the team. Her breathing settles over two hours and urine output rises. Over the next three days the creatine kinase peaks and then falls, and the creatinine starts to return toward her baseline.',
      },
      {
        id: 'going-home',
        situation: [
          'On day five she is eating, walking short distances with a frame, and wants to go home. Her potassium and creatinine are improving.',
          'The hip area has become a shallow open wound with a blister edge. The heel still has a dark purple patch with intact skin.',
          'Lying and standing blood pressures show a large fall on standing, with light-headedness.',
        ],
        vitals: { hr: 84, bp: '132/74', rr: 16, spo2: 96, on: 'room air', temp: 36.8 },
        question: 'What should the plan before discharge include?',
        options: [
          {
            text: 'Arrange community nursing for the dressings and a pendant alarm, and discharge her today',
            quality: 'acceptable',
            feedback: 'Wound care and a way to call for help are part of the plan. On their own they leave the reason she fell untreated: the fall in blood pressure on standing is still there and she will probably fall again.',
          },
          {
            text: 'Keep her in bed until the wounds heal and the creatine kinase is normal',
            quality: 'poor',
            feedback: 'Bed rest weakens older muscles quickly, worsens [[cond.sarcopenia|sarcopenia]] and adds to pressure risk. Creatine kinase does not have to be normal before discharge, and wounds heal at home with the right support.',
          },
          {
            text: 'Restart all her usual medicines at the previous doses, since her kidney function is improving',
            quality: 'harmful',
            feedback: 'Ramipril and furosemide both lower blood pressure, and she is already light-headed on standing. Restarting them unchanged, without a check on potassium and creatinine, risks another fall and another kidney injury. Which medicines restart, and when, is a decision for the prescriber with blood tests.',
            scope: PHYSICIAN,
          },
          {
            text: 'Combine a pressure injury plan (off-loading, a pressure-redistributing mattress, heel protection, nutrition and wound care), a falls assessment with medicine review for her postural drop, physiotherapy for strength and gait including how to get up from the floor, and a way to call for help, with blood tests and follow-up arranged',
            quality: 'best',
            feedback: 'A long lie is a sign of frailty as much as an injury. [[proc.pressure-injury-prevention|Pressure injury care]] with [[dev.pressure-redistribution-surfaces|pressure-redistributing surfaces]] heals the skin; [[proc.gait-assessment|gait assessment]], [[proc.physical-therapy|physical therapy]] and a suitable [[dev.mobility-aids|walking aid]] rebuild strength; review of blood-pressure medicines treats the likely cause of the fall; and teaching her to get up or summon help shortens the next lie if one happens.',
          },
        ],
        after: 'Her medicines are adjusted and her standing blood pressure improves. She goes home on day eight with community nursing for the hip wound, a pendant alarm, a frame and physiotherapy at home. Her creatinine is back to baseline at follow-up two weeks later.',
      },
    ],
    debrief: {
      diagnosis: 'A long lie after a fall with probable [[find.syncope|orthostatic syncope]], causing [[cond.rhabdomyolysis|rhabdomyolysis]] with [[cond.acute-kidney-injury|acute kidney injury]] and high potassium, [[cond.pressure-injury|pressure injuries]] of the hip and heel, and mild [[cond.hypothermia|hypothermia]]; later [[find.fluid-overload|fluid overload]] during treatment.',
      points: [
        'Anyone found on the floor after a long lie needs hospital assessment even when they feel well: muscle breakdown, kidney injury, high potassium, hypothermia and pressure damage are often hidden at first.',
        'Look at the skin that was underneath: redness that does not blanch over a bony point, or a purple area with intact skin, is pressure damage. Take pressure off it; do not massage it.',
        'Brown urine with a dipstick positive for blood but few red cells on microscopy suggests [[find.myoglobinuria|myoglobin]]. Check [[lab.creatine-kinase|creatine kinase]], [[lab.potassium|potassium]] and [[lab.creatinine|creatinine]], and follow the trend (see [[tool.rhabdo-ck-trends]]).',
        'High potassium with ECG changes is treated at once: calcium protects the heart, insulin with glucose shifts potassium, and medicines that raise potassium are held.',
        'Fluids are the main treatment for rhabdomyolysis, but older patients and those with heart failure need frequent reassessment for overload.',
        'A head injury in someone taking an anticoagulant needs imaging, and the reason for the fall needs finding before discharge.',
      ],
      pitfalls: [
        'Helping the patient back into bed or a chair and leaving them at home because they say they are fine.',
        'Calling non-blanching redness over a bony point a bruise.',
        'Reading a still-rising creatine kinase as a reason to keep giving more fluid.',
        'Treating the injuries but not the cause of the fall.',
      ],
    },
    refs: [
      'cond.rhabdomyolysis', 'cond.pressure-injury', 'cond.acute-kidney-injury', 'cond.hypothermia', 'cond.compartment-syndrome', 'cond.hip-fracture', 'cond.subdural-hematoma', 'cond.sarcopenia', 'cond.pulmonary-edema',
      'find.myoglobinuria', 'find.pain-on-passive-stretch', 'find.fluid-overload', 'find.syncope', 'find.skin-tone-assessment', 'anat.muscles-of-hip-and-thigh', 'phys.muscle-repair',
      'proc.rewarming', 'proc.capillary-glucose-testing', 'proc.skin-examination', 'proc.intravenous-fluid-therapy', 'proc.fluid-balance-monitoring', 'proc.volume-status-assessment', 'proc.ct-head', 'proc.pressure-injury-prevention', 'proc.gait-assessment', 'proc.physical-therapy', 'proc.continuous-renal-replacement-therapy',
      'dev.pressure-redistribution-surfaces', 'dev.mobility-aids', 'calcium-chloride', 'insulin-dextrose', 'furosemide', 'apixaban',
      'lab.creatine-kinase', 'lab.potassium', 'lab.creatinine', 'lab.urinalysis', 'tool.ecg-12-lead', 'tool.rhabdo-ck-trends',
    ],
    sources: ['src.rhabdo-2009', 'src.pressure-injury-guideline-2019', 'src.pressure-injury-staging-2016', 'src.hyperkalemia-kdigo-2020', 'src.kdigo-aki-2012', 'src.hypothermia-wms-2019', 'src.openstax-ap2e'],
    review: 'draft',
  },
];

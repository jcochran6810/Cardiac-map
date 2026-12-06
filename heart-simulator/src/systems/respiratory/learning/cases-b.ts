import type { ModuleCase } from '@/platform/learning/types';

/**
 * Respiratory cases, second set: hypoventilation, embolism, pneumonia with sepsis, the ventilated patient with ARDS,
 * and smoke inhalation. Synthetic patients; every value is a teaching value. Temperatures are in °C.
 * Blood gases are internally consistent ([H+] in nmol/L ≈ 24 × PaCO2 / HCO3).
 */

/** appended to the feedback of options that are limited to some roles */
const SCOPE = 'Who may do this is typical only; it varies by jurisdiction and protocol.';

export const RESP_CASES_B: ModuleCase[] = [
  // ───────────────────────────── 1. Opioid hypoventilation ─────────────────────────────
  {
    id: 'respiratory.case.opioid-hypoventilation',
    system: 'respiratory',
    title: 'Slow breathing behind a good number',
    teaser: 'A 34-year-old man left at the emergency department door, snoring, with a saturation of 95% on a mask',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'emt', 'paramedic', 'er-nurse', 'er-doctor', 'respiratory-therapist'],
    difficulty: 2,
    patient: [
      'Man, 34 years old, about 80 kg, dropped at the ambulance entrance by a friend who then left.',
      'No records available on arrival. No medical alert jewelry. A blister strip of unlabeled tablets is in his pocket.',
      'Medicines and allergies unknown at first; later the friend reports long-term back pain treated with extended-release opioid tablets.',
      'No signs of injury to the head, chest or limbs. Skin warm and dry, no rash.',
      'Synthetic teaching patient.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'He is slumped in a wheelchair, snoring, and opens his eyes only briefly to a firm shoulder squeeze.',
          'At the door his saturation was 81% on room air. A colleague put a non-rebreather mask on him and the monitor now reads 95%.',
          'You count 6 shallow breaths in a full minute. Both pupils are pinpoint. He has a radial pulse.',
        ],
        vitals: {
          hr: 58, bp: '102/64', rr: 6, spo2: 95, on: '15 L/min non-rebreather mask (81% on room air at the door)', temp: 36.2, gcs: 7,
          other: ['pupils pinpoint, equal', 'glucose 104 mg/dL (fingerstick)', 'snoring, shallow chest movement'],
        },
        question: 'The saturation looks acceptable. What do you do first?',
        options: [
          {
            text: 'Keep the non-rebreather mask on, place an intravenous line and send blood tests, since the saturation is now 95%',
            quality: 'poor',
            feedback:
              'Oxygen has corrected the number, not the problem. He is moving too little air to clear carbon dioxide, so it keeps rising while the oximeter looks reassuring ([[cond.opioid-respiratory-depression#pathophysiology|why oxygen hides hypoventilation]]). Access and tests can follow once someone is breathing for him.',
          },
          {
            text: 'Open the airway, start [[proc.bag-mask-ventilation|bag-mask ventilation]] with oxygen, confirm the pulse and call for help',
            quality: 'best',
            feedback:
              'Six shallow breaths a minute with snoring is failing ventilation and a partly blocked airway. A jaw thrust, an [[dev.airway-adjuncts|airway adjunct]] if tolerated and assisted breaths treat both the low oxygen and the rising carbon dioxide at once, whatever the cause turns out to be.',
          },
          {
            text: 'Give [[naloxone]] by the route your protocol allows before anything else, while a colleague fetches the bag-mask',
            quality: 'acceptable',
            feedback:
              'Naloxone treats the likely cause and is reasonable when it is in your hand. It takes minutes to work and does nothing if another sedative is involved, so the airway and assisted breaths should not wait for it: ventilation works for every cause of slow breathing.',
          },
          {
            text: 'Move him to a quiet observation bay on the mask to sleep it off, with checks every 30 minutes',
            quality: 'harmful',
            feedback:
              'Left alone he is likely to breathe less, not more: carbon dioxide rises, the airway closes further and hypoxic cardiac arrest can follow between checks. Slow breathing with reduced consciousness needs continuous attention now.',
          },
        ],
        after:
          'With a jaw thrust and an oropharyngeal airway, two people ventilate him with the [[dev.bag-valve-mask|bag-valve-mask]] and oxygen. The chest rises well and help arrives.',
      },
      {
        id: 'monitoring',
        situation: [
          'After two minutes of assisted breaths the saturation is 99% and his color is good.',
          'A colleague suggests stopping: “He is at 99%, let us put the mask back on and get on with the bloods.”',
          'His own efforts are still about 6 shallow breaths a minute between the assisted ones.',
        ],
        vitals: {
          hr: 72, bp: '108/68', rr: 6, spo2: 99, on: 'bag-mask ventilation with oxygen, assisted to about 12 breaths/min', gcs: 7,
          other: ['pupils pinpoint', 'chest rises with each assisted breath'],
        },
        question: 'How do you judge whether his breathing is adequate, and what do you do meanwhile?',
        options: [
          {
            text: 'Keep ventilating at a normal rate and attach waveform [[proc.capnography|capnography]] to the bag-mask circuit',
            quality: 'best',
            feedback:
              'End-tidal carbon dioxide and the waveform show ventilation breath by breath, long before the saturation moves in a patient on oxygen. It also gives you an objective target for the next step, the antagonist.',
          },
          {
            text: 'Keep ventilating and judge by chest rise and a counted rate until a capnography adapter can be found',
            quality: 'acceptable',
            feedback:
              'Watching the chest and counting for a full minute is sound and never wrong. It is less sensitive than capnography to a slow drift back into hypoventilation, so the monitor is still worth fetching.',
          },
          {
            text: 'Stop assisting and go back to the non-rebreather mask, because 99% shows he is breathing well enough',
            quality: 'harmful',
            feedback:
              'The saturation is 99% because you are breathing for him with oxygen. His own drive is unchanged at 6 shallow breaths a minute, so carbon dioxide and acidosis would climb again within minutes of stopping.',
          },
          {
            text: 'Squeeze the bag hard and fast to blow the carbon dioxide off quickly',
            quality: 'harmful',
            feedback:
              'Large fast breaths push gas into the stomach, and a sedated patient with dulled airway reflexes can then vomit and inhale it ([[cond.aspiration]]). Gentle breaths at a normal rate, enough to see the chest rise, clear carbon dioxide safely.',
          },
        ],
        after:
          'Capnography shows an end-tidal carbon dioxide of 64 mmHg with a regular waveform on each assisted breath. An intravenous line is placed and a blood gas drawn at the door comes back.',
      },
      {
        id: 'antagonist',
        situation: [
          'Ventilation is effective and intravenous access is secure. The team agrees this is most likely [[cond.opioid-respiratory-depression|opioid-induced respiratory depression]].',
          'Nothing is known about how long he has taken opioids. The [[naloxone]] is drawn up.',
        ],
        vitals: {
          hr: 74, bp: '110/68', rr: 6, spo2: 99, on: 'bag-mask ventilation with oxygen', etco2: 64, gcs: 7,
          other: ['pupils pinpoint'],
        },
        question: 'How should the naloxone be given?',
        options: [
          {
            text: 'One large rapid intravenous dose, to wake him fully so he can give a history',
            quality: 'harmful',
            feedback:
              'Abrupt complete reversal in someone who may be opioid dependent can precipitate withdrawal: vomiting with an unprotected airway, agitation, a surge of heart rate and blood pressure and, rarely, [[cond.pulmonary-edema|pulmonary edema]]. The aim is breathing, not wakefulness.',
            scope: ['paramedic', 'er-nurse', 'er-doctor'],
          },
          {
            text: 'Give no naloxone and proceed straight to [[rapid-sequence-intubation|intubation]], since he is being ventilated anyway',
            quality: 'poor',
            feedback:
              'Intubation is the right step when naloxone fails or the airway cannot be protected, but skipping a reversible cause exposes him to the risks of induction and a ventilator he may not need. Try the antidote while ventilating.',
            scope: ['er-doctor', 'paramedic'],
          },
          {
            text: 'Small intravenous doses repeated every few minutes, titrated to his breathing and the capnogram, while ventilation continues',
            quality: 'best',
            feedback:
              `Titrating restores breathing without throwing him into withdrawal. The [[naloxone]] page gives 0.04–0.4 mg intravenously at a time, repeated every 2–3 minutes, for adults; follow your local protocol. Stop when he breathes adequately and protects his airway, not when he is wide awake. ${SCOPE}`,
            scope: ['paramedic', 'er-nurse', 'er-doctor'],
          },
          {
            text: 'A single intranasal or intramuscular dose per protocol, continuing to ventilate until it works',
            quality: 'acceptable',
            feedback:
              `These routes are widely used, especially before intravenous access exists, and they work. They are slower and cannot be titrated as finely, so with a line already in place small intravenous steps give more control. ${SCOPE}`,
            scope: ['emt', 'paramedic', 'er-nurse', 'er-doctor'],
          },
        ],
        after:
          'After two small doses he breathes 12 times a minute with good depth, the end-tidal carbon dioxide falls to 46 mmHg and he opens his eyes to voice. Assisted ventilation is stopped; oxygen continues by nasal cannula with capnography.',
      },
      {
        id: 'blood-gas',
        situation: [
          'The arterial sample was taken at the door on room air, before the mask went on. A colleague reads the low oxygen value and asks whether he needs a scan for a clot in the lungs.',
          'His chest is clear on both sides. He has not vomited.',
        ],
        vitals: {
          hr: 84, bp: '118/72', rr: 12, spo2: 97, on: '2 L/min nasal cannula', etco2: 46, gcs: 13,
          other: ['pupils small, reactive', 'chest clear'],
        },
        results: [
          { id: 'lab.ph', label: 'pH (arterial)', value: '7.19', note: 'drawn on room air at the door, before oxygen' },
          { id: 'lab.paco2', label: 'PaCO2', value: '72 mmHg' },
          { id: 'lab.pao2', label: 'PaO2', value: '52 mmHg', note: 'room air' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '27 mEq/L' },
          { id: 'lab.lactate', label: 'Lactate', value: '1.9 mmol/L' },
          { label: 'Alveolar–arterial oxygen gradient', value: 'about 8 mmHg', note: 'alveolar oxygen ≈ 150 − 72 ÷ 0.8 = 60 mmHg; 60 − 52 = 8' },
        ],
        question: 'How do you read this gas, and what follows from it?',
        options: [
          {
            text: 'Acute [[find.respiratory-acidosis|respiratory acidosis]] from hypoventilation with a normal alveolar–arterial gradient: the lungs are working, so no lung work-up is needed now',
            quality: 'best',
            feedback:
              'A high [[lab.paco2]] with a low [[lab.ph]] and a bicarbonate that has barely moved is acute carbon dioxide retention. The low oxygen is fully explained by the carbon dioxide crowding the air sacs: the gradient is normal, so there is no added problem of gas exchange. The treatment was ventilation and the antagonist. Practice more in the [[tool.abg-trainer]].',
          },
          {
            text: 'The same reading, plus a [[proc.chest-radiography|chest radiograph]] to look for aspiration',
            quality: 'acceptable',
            feedback:
              'The interpretation is right, and a radiograph is reasonable after a period of unprotected airway. With a clear chest, no vomiting and a normal gradient it is unlikely to change anything now, and it can be done if signs appear.',
          },
          {
            text: 'The low PaO2 means a lung problem: request CT pulmonary angiography for [[pulmonary-embolism]]',
            quality: 'poor',
            feedback:
              'An embolism widens the alveolar–arterial gradient and usually lowers carbon dioxide. Here the gradient is normal and carbon dioxide is very high, the pattern of pure hypoventilation, so the scan adds radiation, contrast and a trip away from monitoring without a reason.',
            scope: ['er-doctor'],
          },
          {
            text: 'Give [[sodium-bicarbonate]] to bring the pH back to normal',
            quality: 'harmful',
            feedback:
              'The acid here is carbon dioxide, and the only way out is through the lungs. Bicarbonate is converted to more carbon dioxide, which a patient with depressed breathing cannot clear, and it does nothing for the cause. Restoring ventilation corrects the pH.',
            scope: ['er-doctor'],
          },
        ],
        after:
          'No imaging is requested. He stays on continuous capnography and oximetry in the resuscitation area. The friend phones back: he takes extended-release opioid tablets and “took extra” for his back.',
      },
      {
        id: 're-sedation',
        situation: [
          'Fifty minutes after the last naloxone dose the capnography alarm sounds.',
          'He is snoring again and rouses only to a shoulder squeeze. The rate is 7 and shallow.',
          'A colleague reaches for the oxygen flowmeter to turn it up.',
        ],
        vitals: {
          hr: 66, bp: '110/66', rr: 7, spo2: 93, on: '2 L/min nasal cannula', etco2: 61, gcs: 9,
          other: ['pupils pinpoint again'],
        },
        question: 'What is happening, and what do you do?',
        options: [
          {
            text: 'Turn the oxygen up until the saturation is back above 95%',
            quality: 'poor',
            feedback:
              'More oxygen improves the saturation and nothing else: the end-tidal carbon dioxide of 61 mmHg shows the problem is ventilation. It would also silence the one alarm that is still telling the truth.',
          },
          {
            text: 'Open the airway, assist his breathing if needed, repeat titrated naloxone and start an infusion per local protocol, with continuous monitoring',
            quality: 'best',
            feedback:
              `Naloxone wears off sooner than a long-acting or extended-release opioid, so the sedation has returned. Support breathing first, re-titrate, then a continuous infusion avoids a cycle of waking and sinking. ${SCOPE}`,
            scope: ['paramedic', 'er-nurse', 'er-doctor'],
          },
          {
            text: 'Repeat a titrated naloxone dose each time he sinks, staying at the bedside with capnography',
            quality: 'acceptable',
            feedback:
              `This is safe as long as someone really is at the bedside each time. With an extended-release opioid the cycle can repeat for hours, which is why an infusion per local protocol is usually the steadier plan. ${SCOPE}`,
            scope: ['paramedic', 'er-nurse', 'er-doctor'],
          },
          {
            text: 'Silence the alarm and let him sleep: he was awake an hour ago and needs rest',
            quality: 'harmful',
            feedback:
              'This is the opioid outlasting the antidote, not ordinary sleep. The rate, the pupils and the carbon dioxide are all back where they started, and without support he can progress to apnea.',
          },
        ],
        after:
          'After airway support and two further small doses he breathes 13 times a minute; an infusion is started per protocol. An [[lab.acetaminophen-level|acetaminophen level]] is sent because many opioid tablets are combination products, and an electrocardiogram is recorded.',
      },
      {
        id: 'disposition',
        situation: [
          'Ninety minutes later he is awake, talking in full sentences and embarrassed. The infusion is running.',
          'He says he feels fine and asks to have the drip taken out so he can go home.',
        ],
        vitals: {
          hr: 82, bp: '122/74', rr: 14, spo2: 97, on: 'room air', etco2: 41, gcs: 15,
          other: ['pupils small, reactive'],
        },
        question: 'What is the safest plan?',
        options: [
          {
            text: 'Admit to a monitored bed with the infusion, and leave overdose education and take-home naloxone to the ward team',
            quality: 'acceptable',
            feedback:
              'The monitoring plan is right. Education, take-home naloxone and an offer of treatment are easy to lose at handover, so starting them now, while he is awake and listening, is better.',
            scope: ['er-doctor'],
          },
          {
            text: 'Stop the infusion and discharge him with his friend, since he is fully awake and his observations are normal',
            quality: 'harmful',
            feedback:
              'He looks well because naloxone is running. An extended-release opioid can keep being absorbed for many hours, so respiratory depression can return at home, asleep, with no monitor.',
            scope: ['er-doctor'],
          },
          {
            text: 'Give one large dose of naloxone before discharge so that it lasts through the night',
            quality: 'harmful',
            feedback:
              'A bigger dose does not make naloxone last meaningfully longer; it makes withdrawal more likely. He would be sent home agitated and vomiting, and still unprotected when the antidote wears off.',
            scope: ['er-doctor'],
          },
          {
            text: 'Explain why he looks well, keep him monitored for a period set by the opioid and its formulation, and arrange take-home naloxone, overdose education and an offer of treatment',
            quality: 'best',
            feedback:
              'How long to observe depends on the opioid involved: long-acting and extended-release products need longer, and a period after the infusion stops. An honest explanation makes it more likely he stays, and take-home naloxone with an offer of help addresses the next overdose as well as this one.',
            scope: ['er-doctor'],
          },
        ],
        after:
          'He agrees to stay. He is admitted to a monitored bed with continuous capnography, a sedation score with every set of observations, and a plan to observe after the infusion is weaned.',
      },
    ],
    debrief: {
      diagnosis:
        '[[cond.opioid-respiratory-depression|Opioid-induced respiratory depression]] from extended-release opioid tablets, with acute respiratory acidosis from pure hypoventilation and re-sedation after [[naloxone]].',
      points: [
        'Count the breaths for a full minute. Rate and depth, not the saturation on oxygen, show how sick the patient is.',
        'Ventilate first: [[proc.bag-mask-ventilation|bag-mask ventilation]] treats every cause of slow breathing, and naloxone treats one.',
        '[[proc.capnography|Capnography]] shows hypoventilation and its return earlier than [[proc.pulse-oximetry|pulse oximetry]] in a patient on oxygen.',
        'Titrate naloxone to adequate breathing and airway protection, not to full wakefulness.',
        'A high [[lab.paco2]] with a normal alveolar–arterial gradient means the lungs are normal and too little air is reaching them ([[phys.ventilation|alveolar hypoventilation]]).',
        'Naloxone is shorter-acting than many opioids: observe, expect re-sedation and plan for it.',
      ],
      pitfalls: [
        'Being reassured by a normal saturation in a patient who is breathing oxygen.',
        'Giving a large dose of naloxone to wake the patient, then managing vomiting, agitation and a patient who leaves.',
        'Discharging a patient who looks well shortly after reversal of a long-acting opioid.',
        'Treating a respiratory acidosis with bicarbonate instead of with ventilation.',
      ],
    },
    refs: [
      'cond.opioid-respiratory-depression', 'naloxone', 'proc.bag-mask-ventilation', 'proc.capnography', 'proc.pulse-oximetry',
      'find.respiratory-acidosis', 'find.hypercapnia', 'cond.hypercapnic-respiratory-failure', 'panel.abg', 'lab.paco2', 'tool.abg-trainer',
    ],
    sources: ['src.aha-ecc-2025', 'src.west-respiratory', 'src.bts-oxygen-2017'],
    review: 'draft',
  },

  // ───────────────────────────── 2. Pulmonary embolism ─────────────────────────────
  {
    id: 'respiratory.case.pulmonary-embolism',
    system: 'respiratory',
    title: 'Breathless with a clear chest',
    teaser: 'A 38-year-old woman with sharp chest pain on breathing in, three days after a long journey',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      'Woman, 38 years old, about 70 kg. Office worker, non-smoker.',
      'Two flights of about 11 hours each in the past week; she slept in her seat for most of both.',
      'Medicines: a combined (estrogen-containing) oral contraceptive. No known allergies.',
      'No previous clots, no recent surgery or injury, no bleeding problems, no history of stroke.',
      'Synthetic teaching patient.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'Six hours ago she developed sudden breathlessness and a sharp pain in the right side of the chest that catches when she breathes in.',
          'She speaks in full sentences but is visibly breathing fast. Both lungs sound clear. Her left calf is swollen and tender compared with the right.',
        ],
        vitals: {
          hr: 112, bp: '124/78', rr: 26, spo2: 91, on: 'room air', temp: 37.4, gcs: 15,
          other: ['chest clear on both sides', 'left calf swollen and tender', 'no leg swelling on the right'],
        },
        question: 'What are your first steps?',
        options: [
          {
            text: 'Oxygen to the target saturation, monitoring, a 12-lead electrocardiogram and intravenous access, then estimate the clinical probability of embolism with a structured score before choosing tests',
            quality: 'best',
            feedback:
              'Low saturation is treated first. The electrocardiogram ([[tool.ecg-12-lead]]) looks for other causes of chest pain and for right heart strain. Judging pretest probability before ordering anything decides which test is useful: the same result means different things at low and high probability.',
          },
          {
            text: 'Oxygen and monitoring, and send a broad panel of blood tests including [[lab.d-dimer]] straight away to save time',
            quality: 'acceptable',
            feedback:
              'The immediate care is right. Sending a D-dimer before thinking about probability is a common habit, but the result is only useful when probability is not high; otherwise it delays or confuses the decision to image.',
          },
          {
            text: 'Reassure her that a clear chest and full sentences make a serious cause unlikely, and give pain relief',
            quality: 'harmful',
            feedback:
              'Unexplained low oxygen with a clear chest is one of the classic settings for [[pulmonary-embolism]]. A fast heart rate, pleuritic pain, a swollen calf and recent immobility make it the diagnosis to exclude, not to dismiss.',
          },
          {
            text: 'Send her for a chest radiograph first and decide about oxygen and monitoring when she is back',
            quality: 'poor',
            feedback:
              'A radiograph is useful, mainly to look for other causes, but a patient with a saturation of 91% and a heart rate of 112 should not leave the department unmonitored and without oxygen. Stabilize, then image.',
          },
        ],
        after:
          'On 2 L/min of oxygen by [[dev.nasal-cannula|nasal cannula]] the saturation is 95%. The electrocardiogram shows sinus tachycardia. A structured score places her in the high-probability (“embolism likely”) group: signs of a leg clot, a fast heart rate and no better explanation.',
      },
      {
        id: 'choose-test',
        situation: [
          'The chest radiograph is clear. A blood gas taken on room air before oxygen has come back.',
          'A pregnancy test is negative. Kidney function is normal.',
          'A colleague asks: “Shall I add a D-dimer and see whether she needs a scan at all?”',
        ],
        vitals: { hr: 108, bp: '122/76', rr: 24, spo2: 95, on: '2 L/min nasal cannula', gcs: 15 },
        results: [
          { id: 'lab.ph', label: 'pH (arterial)', value: '7.48', note: 'room air, before oxygen' },
          { id: 'lab.paco2', label: 'PaCO2', value: '30 mmHg' },
          { id: 'lab.pao2', label: 'PaO2', value: '60 mmHg', note: 'room air' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '22 mEq/L' },
          { label: 'Alveolar–arterial oxygen gradient', value: 'about 52 mmHg', note: 'alveolar oxygen ≈ 150 − 30 ÷ 0.8 = 112 mmHg; 112 − 60 = 52: widened' },
          { label: '12-lead electrocardiogram', value: 'Sinus tachycardia, no ST elevation' },
          { label: 'Chest radiograph', value: 'Clear lung fields' },
          { id: 'lab.hcg', label: 'Pregnancy test', value: 'Negative' },
        ],
        question: 'Which test answers the question now?',
        options: [
          {
            text: 'Send a [[lab.d-dimer]] and, if it is below the cutoff, stop looking for embolism',
            quality: 'poor',
            feedback:
              'D-dimer is a rule-out test for patients whose probability is not high. At high probability a normal result does not safely exclude embolism, so it cannot change the plan; it only adds delay ([[lab.d-dimer#limits|how the cutoff is used]]).',
            scope: ['er-doctor'],
          },
          {
            text: 'Diagnose anxiety with hyperventilation, because the carbon dioxide is low and the radiograph is normal',
            quality: 'harmful',
            feedback:
              'Hyperventilation from anxiety lowers carbon dioxide but does not lower oxygen or widen the alveolar–arterial gradient. [[find.respiratory-alkalosis|Respiratory alkalosis]] with [[find.hypoxemia]] and a clear radiograph is a pattern that should raise suspicion of embolism.',
            scope: ['er-doctor'],
          },
          {
            text: 'CT pulmonary angiography now: at high clinical probability imaging is needed whatever a D-dimer would show',
            quality: 'best',
            feedback:
              'With a high pretest probability the next step is imaging, and CT pulmonary angiography ([[proc.chest-ct]]) is the primary test. The gas supports the suspicion but neither confirms nor excludes it; a normal gas would not have ruled embolism out.',
            scope: ['er-doctor'],
          },
          {
            text: 'Ultrasound of the left leg veins first, and treat as embolism if a clot is found',
            quality: 'acceptable',
            feedback:
              'Finding a leg clot in a patient with these symptoms supports the diagnosis and leads to the same anticoagulant treatment. It does not show the clot burden in the lungs or the size of the right ventricle, and a normal leg scan would not exclude embolism, so CT is the more complete test when it is available and safe.',
            scope: ['er-doctor'],
          },
        ],
        after: 'CT pulmonary angiography is requested. The scanner is busy with a trauma patient: the first slot is in about 50 minutes.',
      },
      {
        id: 'while-waiting',
        situation: [
          'She is stable on 2 L/min of oxygen and waiting for the scan.',
          'You have checked for bleeding risk: no recent surgery, injury or bleeding, no previous stroke, normal platelet count and kidney function.',
        ],
        vitals: { hr: 108, bp: '120/76', rr: 24, spo2: 95, on: '2 L/min nasal cannula', gcs: 15 },
        question: 'What do you do during the wait?',
        options: [
          {
            text: 'Give a fibrinolytic now, before the scan, in case the clot is large',
            quality: 'harmful',
            feedback:
              'Systemic fibrinolysis carries a real risk of major bleeding, including bleeding into the brain. It is reserved for embolism with circulatory failure; in a patient with a normal blood pressure and an unconfirmed diagnosis the risk is taken for no established benefit.',
            scope: ['er-doctor'],
          },
          {
            text: 'Start anticoagulation now per local protocol, keep her monitored and reassess while waiting',
            quality: 'best',
            feedback:
              `When clinical probability is high and bleeding risk is low, anticoagulation is started while imaging is awaited, because the danger in the first hours is a further clot. The choice of agent follows local protocol; [[heparin|unfractionated heparin]] is one option when later reperfusion treatment may be needed. ${SCOPE}`,
            scope: ['er-doctor'],
          },
          {
            text: 'Hold anticoagulation until the scan confirms the diagnosis, with close monitoring',
            quality: 'poor',
            feedback:
              'With a short wait this is sometimes done, but here the probability is high, the bleeding risk is low and the scan is nearly an hour away. She would spend that hour unprotected against a further embolus.',
            scope: ['er-doctor'],
          },
          {
            text: 'Start anticoagulation per local protocol and also send a D-dimer “for completeness”',
            quality: 'acceptable',
            feedback:
              `The treatment decision is right. The D-dimer adds nothing: it will not change the need for imaging at high probability, and a result nobody needs is a result somebody may misread. ${SCOPE}`,
            scope: ['er-doctor'],
          },
        ],
        after:
          'Anticoagulation is started per local protocol with an independent dose check. She goes to the scanner on a monitor with a nurse escort.',
      },
      {
        id: 'risk',
        situation: [
          'The scan shows clots in lobar arteries of both lungs. The right ventricle is larger than the left on the scan.',
          'She feels the same. Her blood pressure has been normal throughout.',
        ],
        vitals: { hr: 110, bp: '118/76', rr: 24, spo2: 95, on: '2 L/min nasal cannula', gcs: 15 },
        results: [
          { label: 'CT pulmonary angiography', value: 'Emboli in lobar arteries on both sides; right-to-left ventricular ratio above 1' },
          { id: 'lab.troponin', label: 'High-sensitivity troponin T', value: '48 ng/L', note: 'above the 99th-percentile limit printed on this report (14 ng/L for this example assay)' },
          { id: 'lab.bnp', label: 'NT-proBNP', value: '920 pg/mL', note: 'raised' },
          { id: 'lab.lactate', label: 'Lactate (venous)', value: '1.8 mmol/L' },
        ],
        question: 'How do you grade this embolism, and where should she be cared for?',
        options: [
          {
            text: 'Normal blood pressure with right heart strain on imaging and on blood tests: continue anticoagulation in a closely monitored bed, involve the embolism response team and watch for decompensation',
            quality: 'best',
            feedback:
              'Blood pressure decides the immediate category, and the [[right-ventricle|right ventricle]] decides how closely to watch. A dilated right ventricle with a raised [[lab.troponin]] and natriuretic peptide marks a patient who can decompensate in the next hours ([[pulmonary-embolism]]). Reperfusion is kept ready as rescue rather than given now.',
            scope: ['er-doctor', 'cardiologist'],
          },
          {
            text: 'Admit to intensive care on anticoagulation, without contacting the embolism response team unless she worsens',
            quality: 'acceptable',
            feedback:
              'The level of monitoring is right. Involving the multidisciplinary team early, while she is stable, means the plan for rescue treatment already exists if her pressure falls, rather than being made during a collapse.',
            scope: ['er-doctor', 'cardiologist'],
          },
          {
            text: 'Give full-dose systemic [[alteplase]] now to take the strain off the right ventricle',
            quality: 'poor',
            feedback:
              'In patients with right heart strain but a normal blood pressure, full-dose fibrinolysis reduced later decompensation in trials but increased major bleeding and stroke. Its benefit is uncertain in this group, so it is generally held as rescue or decided case by case by the response team.',
            scope: ['er-doctor', 'cardiologist'],
          },
          {
            text: 'Discharge her on an oral anticoagulant such as [[apixaban]] with a clinic appointment, since her blood pressure is normal',
            quality: 'harmful',
            feedback:
              'Early discharge is for patients at low risk. She has low oxygen, a fast heart rate and a strained right ventricle; if she decompensates at home there is nobody to recognize it or treat it.',
            scope: ['er-doctor', 'cardiologist'],
          },
        ],
        after:
          'She is admitted to a monitored bed on anticoagulation. The response team reviews the images and agrees on rescue reperfusion if her blood pressure falls. She is asked to stay in bed and call for help to use the commode.',
      },
      {
        id: 'deterioration',
        situation: [
          'Two hours later she stands to use the commode, says she feels faint and collapses back onto the bed.',
          'She is pale, clammy and drowsy but answers. Her neck veins are distended and her lungs are still clear.',
        ],
        vitals: {
          hr: 128, bp: '78/50', rr: 32, spo2: 86, on: '6 L/min simple mask', gcs: 13,
          other: ['neck veins distended', 'chest clear', 'cool hands and feet'],
        },
        question: 'What do you do in the next few minutes?',
        options: [
          {
            text: 'Intubate immediately to correct the low oxygen',
            quality: 'harmful',
            feedback:
              'Induction drugs lower blood pressure, and positive-pressure breaths reduce the blood returning to a right ventricle that is already failing. Intubation in this state can precipitate cardiac arrest; it is avoided if possible and, if unavoidable, done with the circulation supported first.',
            scope: ['er-doctor'],
          },
          {
            text: 'Run 2 liters of crystalloid quickly to bring the blood pressure up',
            quality: 'harmful',
            feedback:
              'The right ventricle is obstructed and already overfilled (distended neck veins). A large volume stretches it further, pushes the septum toward the left ventricle and lowers output more. If any fluid is given it is a small, cautious bolus.',
            scope: ['paramedic', 'er-nurse', 'er-doctor'],
          },
          {
            text: 'Call the response team, give high-concentration oxygen, start a vasopressor such as [[norepinephrine]] per protocol and prepare reperfusion; bedside echocardiography if it is immediately at hand',
            quality: 'best',
            feedback:
              `A fall in blood pressure moves her into the highest-risk category, where reperfusion is the treatment. A vasopressor supports the pressure that feeds the right ventricle while that is arranged, and an echocardiogram showing a dilated right ventricle confirms the cause without a trip to the scanner. ${SCOPE}`,
            scope: ['er-doctor', 'cardiologist'],
          },
          {
            text: 'Call for help, give high-concentration oxygen and one small, cautious fluid bolus while the vasopressor is prepared',
            quality: 'acceptable',
            feedback:
              'A small bolus is reasonable if she might be underfilled, and calling the team is right. Fluid does not relieve an obstruction, so it must not delay the vasopressor or the decision about reperfusion.',
            scope: ['paramedic', 'er-nurse', 'er-doctor'],
          },
        ],
        after:
          'On a non-rebreather mask and a norepinephrine infusion her systolic pressure is 88 mmHg. Bedside echocardiography shows a dilated, poorly moving right ventricle and a small, underfilled left ventricle. The response team is at the bedside.',
      },
      {
        id: 'reperfusion',
        situation: [
          'Her blood pressure stays low despite the vasopressor. She has two intravenous lines.',
          'The bleeding checklist is repeated: no previous bleeding in the brain, no stroke, no recent surgery or head injury, no active bleeding.',
        ],
        vitals: {
          hr: 124, bp: '88/54', rr: 28, spo2: 92, on: '15 L/min non-rebreather mask', gcs: 14,
          other: ['on norepinephrine infusion'],
        },
        results: [
          { label: 'Bedside echocardiography', value: 'Dilated right ventricle with reduced movement; small left ventricle' },
          { id: 'lab.lactate', label: 'Lactate (venous)', value: '4.1 mmol/L' },
        ],
        question: 'What is the definitive step?',
        options: [
          {
            text: 'Continue anticoagulation alone and reassess in the morning',
            quality: 'poor',
            feedback:
              'Anticoagulants stop clots growing; they do not dissolve what is already there. With persistent low blood pressure the obstruction itself has to be relieved, and waiting risks cardiac arrest.',
            scope: ['er-doctor', 'cardiologist'],
          },
          {
            text: 'Systemic fibrinolysis with [[alteplase]], with the anticoagulant infusion paused while it runs, as agreed with the response team',
            quality: 'best',
            feedback:
              `Persistent low blood pressure from a confirmed embolism, with no contraindication on the checklist, is the indication for systemic fibrinolysis. The standard adult regimen on the [[alteplase]] page is 100 mg intravenously over 2 hours. Afterwards she needs frequent neurological checks, no new punctures and a plan for bleeding. ${SCOPE}`,
            scope: ['er-doctor', 'cardiologist'],
          },
          {
            text: 'Catheter-based clot removal or catheter-directed treatment, if the team can start it without delay',
            quality: 'acceptable',
            feedback:
              `Catheter-based and surgical options are established alternatives, and the first choice when fibrinolysis is contraindicated or has failed. Where they are not immediately available, a patient in shock with no contraindication should not wait for them. ${SCOPE}`,
            scope: ['er-doctor', 'cardiologist'],
          },
          {
            text: 'Place a filter in the inferior vena cava to stop further clots',
            quality: 'poor',
            feedback:
              'A filter does nothing for the clot already obstructing the lungs. It is considered when anticoagulation is impossible or embolism recurs despite it, neither of which applies here.',
            scope: ['er-doctor', 'cardiologist'],
          },
        ],
        after:
          'During the infusion her blood pressure rises to 106/64 mmHg and the vasopressor is weaned. She is transferred to intensive care with frequent neurological and bleeding checks, and anticoagulation is restarted per protocol.',
      },
    ],
    debrief: {
      diagnosis:
        'Acute [[pulmonary-embolism|pulmonary embolism]] from a leg vein clot after prolonged immobility, at first with a normal blood pressure and right heart strain, then with circulatory failure treated by systemic fibrinolysis.',
      points: [
        'Low oxygen with a clear chest and a clear radiograph should bring embolism to mind.',
        'Estimate clinical probability first. [[lab.d-dimer|D-dimer]] helps only when probability is not high; at high probability go to imaging.',
        'When probability is high and bleeding risk low, start anticoagulation while waiting for the scan.',
        'After the diagnosis, blood pressure and the right ventricle (imaging, [[lab.troponin]], natriuretic peptide) decide the level of care.',
        'In the unstable patient: vasopressor support, avoid large fluid volumes and avoid intubation if possible, and relieve the obstruction.',
        'A [[find.respiratory-alkalosis|respiratory alkalosis]] with [[find.hypoxemia]] and a wide alveolar–arterial gradient supports the suspicion, but a normal gas or a normal electrocardiogram does not exclude embolism.',
      ],
      pitfalls: [
        'Calling it anxiety because the chest is clear and the carbon dioxide is low.',
        'Using a D-dimer to “rule out” embolism in a high-probability patient.',
        'Treating low blood pressure in embolism with liters of fluid.',
        'Sending a patient with right heart strain home because the blood pressure is normal.',
      ],
    },
    refs: [
      'pulmonary-embolism', 'lab.d-dimer', 'heparin', 'alteplase', 'tool.ecg-12-lead', 'lab.troponin', 'lab.bnp', 'proc.chest-ct',
      'find.respiratory-alkalosis', 'find.hypoxemia', 'phys.dead-space', 'phys.vq-matching', 'norepinephrine',
    ],
    sources: ['src.pe-esc-2019', 'src.aha-ecc-2025', 'src.west-respiratory'],
    review: 'draft',
  },

  // ───────────────────────────── 3. Pneumonia with sepsis ─────────────────────────────
  {
    id: 'respiratory.case.pneumonia-sepsis',
    system: 'respiratory',
    title: 'The respiratory rate that kept climbing',
    teaser: 'A 67-year-old man with four days of cough who has become muddled and is breathing fast',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'emt', 'paramedic', 'er-nurse', 'er-doctor', 'respiratory-therapist'],
    difficulty: 2,
    patient: [
      'Man, 67 years old, about 82 kg, lives alone. Brought in by his daughter.',
      'Type 2 diabetes. Stopped smoking 15 years ago; no diagnosed lung disease.',
      'Medicines: metformin. No known allergies.',
      'Four days of cough with rust-colored sputum, fever and shivering, and a sharp pain low in the right chest on breathing in.',
      'Synthetic teaching patient.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'His daughter says he was “not making sense” this morning. He knows his name but not the day or where he is.',
          'He is breathing fast and shallowly. There are coarse [[find.crackles|crackles]] and bronchial breath sounds at the right base.',
          'His skin is hot and dry.',
        ],
        vitals: {
          hr: 116, bp: '104/62', rr: 28, spo2: 88, on: 'room air', temp: 38.9, gcs: 14,
          other: ['new confusion', 'glucose 228 mg/dL (fingerstick)', 'capillary refill 3 seconds'],
        },
        question: 'What do you do first?',
        options: [
          {
            text: 'Give no oxygen for now: he is a former smoker and oxygen might stop him breathing',
            quality: 'harmful',
            feedback:
              'A saturation of 88% in an acutely ill patient is treated. Caution with oxygen applies to patients at risk of carbon dioxide retention, who are given a lower target, not left hypoxemic; he has no diagnosed lung disease, and a blood gas can check if there is doubt.',
          },
          {
            text: 'Sit him up, give oxygen titrated to the target saturation, attach monitoring, get intravenous access and treat this as possible sepsis',
            quality: 'best',
            feedback:
              'Fever, fast breathing, a fast heart rate, new confusion and a low-normal blood pressure with a chest source is possible sepsis until shown otherwise. [[drug.oxygen|Oxygen]] is titrated to 94–98% for most patients (88–92% for those at risk of carbon dioxide retention). Recognizing the pattern starts the clock for cultures, lactate and antibiotics.',
          },
          {
            text: 'High-concentration oxygen by non-rebreather mask at once, then titrate down when the saturation is known, with monitoring and intravenous access',
            quality: 'acceptable',
            feedback:
              'Starting high and titrating down is a reasonable way to correct hypoxemia quickly in a sick patient. It works as long as someone does turn it down to the target range, rather than leaving him at 100% for hours.',
          },
          {
            text: 'Send him to radiology for a chest radiograph before starting anything, so that treatment is based on a diagnosis',
            quality: 'poor',
            feedback:
              'The radiograph matters, but hypoxemia and possible sepsis are treated while the diagnosis is confirmed, not after. A confused, hypoxemic patient should not wait in a corridor without oxygen or monitoring; a portable film can come to him.',
          },
        ],
        after:
          'Sitting upright on 4 L/min by nasal cannula his saturation is 94%. Monitoring is on, two intravenous lines are in, and blood has been drawn including [[lab.lactate|lactate]]. A portable chest radiograph is taken.',
      },
      {
        id: 'antibiotics',
        situation: [
          'The radiograph shows consolidation of the right lower lobe: [[cond.pneumonia|community-acquired pneumonia]].',
          'The first results are back. He is still muddled.',
          'A colleague suggests waiting for a procalcitonin result before deciding about antibiotics.',
        ],
        vitals: { hr: 118, bp: '98/58', rr: 28, spo2: 94, on: '4 L/min nasal cannula', temp: 38.9, gcs: 14 },
        results: [
          { label: 'Chest radiograph', value: 'Right lower lobe consolidation; no large effusion' },
          { id: 'lab.lactate', label: 'Lactate (venous)', value: '3.4 mmol/L' },
          { id: 'lab.wbc-count', label: 'White blood cell count', value: '18.2 ×10³/µL' },
          { id: 'lab.bun', label: 'Urea nitrogen (BUN)', value: '34 mg/dL' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.4 mg/dL' },
          { id: 'lab.glucose', label: 'Glucose', value: '232 mg/dL' },
        ],
        question: 'How do you handle cultures and antibiotics?',
        options: [
          {
            text: 'Wait for the [[lab.procalcitonin|procalcitonin]] and a viral swab before giving any antibiotic',
            quality: 'harmful',
            feedback:
              'In confirmed pneumonia antibiotics are started regardless of the first procalcitonin value, which does not reliably separate bacterial from viral causes. In a patient with signs of sepsis, every added delay to the first dose is time for the infection to progress.',
            scope: ['er-doctor'],
          },
          {
            text: 'Give the first antibiotic dose now and skip cultures, because the first attempt at drawing them failed',
            quality: 'acceptable',
            feedback:
              `Not delaying the antibiotic is the right priority. Cultures taken beforehand give the best chance of naming the organism and narrowing treatment later, so they are worth one prompt further attempt, but not a long wait. ${SCOPE}`,
            scope: ['er-nurse', 'er-doctor', 'paramedic'],
          },
          {
            text: 'Give oral antibiotics and review him in a few hours',
            quality: 'poor',
            feedback:
              'Oral treatment suits mild pneumonia managed at home. He is confused, hypoxemic and borderline hypotensive with a raised lactate: severe disease, where the route and regimen follow the local guideline for inpatients and absorption from the gut cannot be relied on.',
            scope: ['er-doctor'],
          },
          {
            text: 'Draw [[lab.blood-culture|blood cultures]] now, collect sputum if he can produce it, and give the first antibiotic dose per local guideline without waiting for either',
            quality: 'best',
            feedback:
              `Cultures are recommended in severe pneumonia and are most useful before the first dose, as long as taking them does not delay it. The regimen comes from the local guideline for the setting and severity ([[drug.antibiotics-respiratory]]), not from this case. ${SCOPE}`,
            scope: ['er-nurse', 'er-doctor'],
          },
        ],
        after:
          'Two sets of blood cultures are drawn within minutes and the first antibiotic dose is running. His blood pressure has drifted down.',
      },
      {
        id: 'fluids',
        situation: [
          'His blood pressure is now 92/54 mmHg. His hands are cool and he has passed little urine since last night.',
          'Crackles are heard only over the right base, as before. His neck veins are not raised and his ankles are not swollen.',
        ],
        vitals: {
          hr: 122, bp: '92/54', rr: 30, spo2: 94, on: '4 L/min nasal cannula', temp: 38.7, gcs: 14,
          other: ['capillary refill 4 seconds', 'little urine since last night'],
        },
        question: 'How do you treat the low blood pressure?',
        options: [
          {
            text: 'An intravenous crystalloid bolus per the local sepsis protocol, then reassess blood pressure, heart rate, breathing, chest sounds and urine output and repeat the lactate before deciding on more',
            quality: 'best',
            feedback:
              `Low blood pressure with a raised lactate in sepsis is treated with fluid, and each bolus is a test: did perfusion improve, and did the lungs tolerate it? Reassessing after each one avoids both under-treating shock and flooding an already injured lung. ${SCOPE}`,
            scope: ['paramedic', 'er-nurse', 'er-doctor'],
          },
          {
            text: 'Smaller boluses than the protocol suggests, reassessing after each, because of his age',
            quality: 'acceptable',
            feedback:
              `Caution with careful reassessment is defensible, and the reassessment is the part that matters most. The risk is giving too little too slowly while his organs stay underperfused, so the total should still be guided by his response. ${SCOPE}`,
            scope: ['paramedic', 'er-nurse', 'er-doctor'],
          },
          {
            text: 'Give [[furosemide]], because crackles mean fluid on the lungs',
            quality: 'harmful',
            feedback:
              'These crackles are over one consolidated lobe in a feverish patient with no raised neck veins or ankle swelling: infection, not fluid overload. A diuretic removes volume from a patient whose circulation is already failing and worsens the low blood pressure and the kidney injury.',
            scope: ['er-doctor'],
          },
          {
            text: 'Run maintenance fluid slowly and recheck the blood pressure in four hours',
            quality: 'poor',
            feedback:
              'A slow infusion does not restore perfusion in sepsis, and four hours without reassessment is long enough for shock to become established. The lactate and falling urine output show the tissues are already short of blood flow.',
            scope: ['er-nurse', 'er-doctor'],
          },
        ],
        after:
          'After the fluid his blood pressure is 108/64 mmHg, his hands are warmer and he has passed urine. The repeat lactate is 2.1 mmol/L. His breathing has not settled.',
      },
      {
        id: 'site-of-care',
        situation: [
          'One hour later his circulation has improved, but he is breathing 30 times a minute and needs more oxygen than before.',
          'He is still disoriented. The medical team asks where he should be admitted.',
        ],
        vitals: {
          hr: 106, bp: '108/64', rr: 30, spo2: 93, on: '40% Venturi mask', temp: 38.4, gcs: 14,
          other: ['still disoriented in time and place', 'using neck muscles to breathe'],
        },
        results: [
          { id: 'lab.lactate', label: 'Lactate (venous, repeat)', value: '2.1 mmol/L' },
          { id: 'lab.ph', label: 'pH (arterial)', value: '7.44', note: 'on 40% oxygen' },
          { id: 'lab.paco2', label: 'PaCO2', value: '32 mmHg' },
          { id: 'lab.pao2', label: 'PaO2', value: '68 mmHg', note: 'on 40% oxygen' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '21 mEq/L' },
        ],
        question: 'How do you judge severity and decide where he is cared for?',
        options: [
          {
            text: 'Discharge him with oral antibiotics and his daughter, since the blood pressure and lactate have improved',
            quality: 'harmful',
            feedback:
              'He is confused, needs 40% oxygen and is breathing 30 times a minute. Improvement after fluid is a good sign, not recovery; at home there is no oxygen, no monitoring and nobody to notice him tiring.',
            scope: ['er-doctor'],
          },
          {
            text: 'Admit to a general ward with routine four-hourly observations',
            quality: 'poor',
            feedback:
              'Admission is right but the level of observation is not. A rising oxygen need with a respiratory rate of 30 can become [[cond.hypoxemic-respiratory-failure|respiratory failure]] between four-hourly rounds.',
            scope: ['er-doctor'],
          },
          {
            text: 'Admit to a ward bed with continuous oximetry and arrange a critical care review there later today',
            quality: 'acceptable',
            feedback:
              'Continuous monitoring and a planned review are a reasonable minimum. With this many severity markers the critical care discussion is better had now, in the department, so that the decision about a higher level of care is made before he moves.',
            scope: ['er-doctor'],
          },
          {
            text: 'Use a severity score together with clinical judgment: several markers of severe pneumonia are present, so discuss him with critical care now and admit to a higher-monitoring bed with clear triggers for escalation',
            quality: 'best',
            feedback:
              'New confusion, a raised urea, a respiratory rate of 30, age over 65 and a blood pressure that needed fluid are all severity markers. Scores such as CURB-65 support the decision but do not make it: the rising oxygen need and work of breathing matter as much. Agreed triggers (rate, oxygen need, tiring) mean escalation to [[dev.high-flow-nasal-cannula|high-flow oxygen]] or ventilation is not left to chance.',
            scope: ['er-doctor'],
          },
        ],
        after:
          'He is admitted to a step-down unit on antibiotics, with oxygen to target and continuous monitoring. Over two days his oxygen need falls to 2 L/min and his confusion clears.',
      },
      {
        id: 'effusion',
        situation: [
          'On day 3 his fever returns and the right-sided chest pain is worse. He had been improving.',
          'The right base is now stony dull to percussion with absent breath sounds, where bronchial breathing was heard before.',
          'A radiograph shows a moderate right [[cond.pleural-effusion|pleural effusion]]; bedside ultrasound confirms fluid with fine strands in it.',
        ],
        vitals: { hr: 104, bp: '116/68', rr: 24, spo2: 93, on: '2 L/min nasal cannula', temp: 38.6, gcs: 15 },
        results: [
          { label: 'Chest radiograph', value: 'Moderate right pleural effusion, new since admission' },
          { label: 'Thoracic ultrasound', value: 'Free fluid with thin septations; a safe site is identified' },
          { id: 'lab.wbc-count', label: 'White blood cell count', value: '19.6 ×10³/µL', note: 'was 13.1 yesterday' },
          { label: 'Blood cultures', value: 'No growth so far' },
        ],
        question: 'What is the next step?',
        options: [
          {
            text: 'Change to broader antibiotics and repeat the radiograph in a week',
            quality: 'poor',
            feedback:
              'Fever that returns with a new effusion next to pneumonia suggests infected fluid in the pleural space, which antibiotics alone often cannot clear. Without sampling the fluid nobody knows whether it needs draining, and infected fluid organizes and forms pockets quickly.',
            scope: ['er-doctor'],
          },
          {
            text: 'Insert a needle at the bedside by percussion alone, without ultrasound, to save time',
            quality: 'harmful',
            feedback:
              'Needle insertion without imaging guidance raises the risk of [[cond.pneumothorax|pneumothorax]] and of puncturing the liver or another organ, and may miss fluid that is partitioned. Ultrasound is already at the bedside and has shown a safe site.',
            scope: ['er-doctor'],
          },
          {
            text: 'Ultrasound-guided [[proc.thoracentesis|thoracentesis]] today, sending the fluid for [[lab.pleural-fluid-analysis|pleural fluid analysis]] including pH, with paired blood samples',
            quality: 'best',
            feedback:
              `A parapneumonic effusion of significant size is sampled, because the fluid result decides between antibiotics alone and drainage. The pH is collected without air in a blood gas syringe, and serum protein and lactate dehydrogenase are drawn the same day so that the fluid can be classified. ${SCOPE}`,
            scope: ['er-doctor'],
          },
          {
            text: 'Request a contrast [[proc.chest-ct|chest CT]] to define the collection, then sample it',
            quality: 'acceptable',
            feedback:
              'CT shows pockets, pleural thickening and the underlying lung well and is often useful in pleural infection. Ultrasound has already confirmed accessible fluid, so the scan should not push sampling to another day.',
            scope: ['er-doctor'],
          },
        ],
        after: 'Under ultrasound guidance 40 mL of cloudy yellow fluid is aspirated and sent. He tolerates the procedure and a radiograph afterwards shows no pneumothorax.',
      },
      {
        id: 'drainage',
        situation: [
          'The first fluid results are back within the hour. The fluid was cloudy but not frank pus.',
          'He remains feverish. Stain and culture of the fluid are pending.',
        ],
        vitals: { hr: 102, bp: '118/70', rr: 24, spo2: 94, on: '2 L/min nasal cannula', temp: 38.5, gcs: 15 },
        results: [
          { id: 'lab.pleural-fluid-analysis', label: 'Pleural fluid appearance', value: 'Cloudy, yellow' },
          { id: 'lab.pleural-fluid-analysis', label: 'Pleural fluid pH', value: '7.08', note: 'collected without air, measured on a blood gas analyzer' },
          { id: 'lab.pleural-fluid-analysis', label: 'Pleural fluid protein', value: '4.6 g/dL', note: 'serum total protein 6.4 g/dL: ratio 0.72' },
          { id: 'lab.ldh', label: 'Pleural fluid lactate dehydrogenase', value: '1,450 U/L', note: 'serum 310 U/L: ratio above 0.6' },
          { id: 'lab.pleural-fluid-analysis', label: 'Pleural fluid glucose', value: '32 mg/dL' },
          { id: 'lab.pleural-fluid-analysis', label: 'Pleural fluid cells', value: 'Mostly neutrophils' },
        ],
        question: 'What do these results mean for treatment?',
        options: [
          {
            text: 'Continue antibiotics and drain the space promptly with a [[proc.chest-tube|chest tube]] under imaging guidance, involving the respiratory or pleural team',
            quality: 'best',
            feedback:
              `The fluid is an exudate by Light’s criteria, and a pH of 7.2 or below in a parapneumonic effusion, with low glucose and high lactate dehydrogenase, indicates pleural infection that should be drained. Drainage and antibiotics work together; pockets that do not drain may need further treatment decided by specialists. ${SCOPE}`,
            scope: ['er-doctor'],
          },
          {
            text: 'Continue antibiotics alone and repeat the sampling in three days',
            quality: 'poor',
            feedback:
              'Waiting days to drain a parapneumonic effusion with a low pH is a recognized mistake. Infected fluid thickens and partitions, a peel forms over the lung, and a problem a tube could have solved may then need surgery.',
            scope: ['er-doctor'],
          },
          {
            text: 'Map the collection with contrast CT first, then place the drain the same day',
            quality: 'acceptable',
            feedback:
              'Imaging the pockets can help choose the drain site and shows whether one tube will be enough. It is reasonable when it happens within hours; the drain should not slip to tomorrow because of the scan.',
            scope: ['er-doctor'],
          },
          {
            text: 'Treat it as heart failure fluid with a diuretic, since effusions are usually due to the heart',
            quality: 'poor',
            feedback:
              'Heart failure causes a protein-poor transudate, usually on both sides. This is a one-sided, cloudy, acidic exudate full of neutrophils next to a pneumonia; a diuretic does nothing for infection in the pleural space.',
            scope: ['er-doctor'],
          },
        ],
        after:
          'A chest tube is placed under ultrasound guidance and drains cloudy fluid. Over the next two days the fever settles and the white cell count falls. The pleural team follows the drain output and repeat imaging.',
      },
    ],
    debrief: {
      diagnosis:
        'Severe community-acquired [[cond.pneumonia|pneumonia]] of the right lower lobe with sepsis, complicated on day 3 by an infected parapneumonic [[cond.pleural-effusion|pleural effusion]] that needed drainage.',
      points: [
        'Respiratory rate is one of the best markers of severity in pneumonia and the most neglected vital sign.',
        'Oxygen is given to a target saturation; hypoxemia is never left untreated out of caution.',
        'Cultures before antibiotics when that does not delay them; antibiotics per local guideline, started promptly and urgently when sepsis is present.',
        'Fluid for sepsis is given in boluses with reassessment after each: perfusion, breathing, chest sounds, urine output and a repeat [[lab.lactate|lactate]].',
        'Severity scores support the decision on where to treat; the trend in oxygen need and work of breathing complete it.',
        'Fever that returns or fails to settle after about three days prompts a search for a complication: a significant effusion is sampled ([[lab.pleural-fluid-analysis]]) and infected fluid is drained.',
      ],
      pitfalls: [
        'Waiting for a procalcitonin, a swab or a perfect sputum sample before the first antibiotic dose.',
        'Mistaking one-sided crackles in a septic patient for fluid overload and giving a diuretic.',
        'Reading improvement after the first fluid bolus as recovery and lowering the level of care.',
        'Leaving a parapneumonic effusion with a low pH on antibiotics alone.',
      ],
    },
    refs: [
      'cond.pneumonia', 'cond.pleural-effusion', 'proc.thoracentesis', 'lab.pleural-fluid-analysis', 'proc.chest-tube', 'lab.lactate',
      'lab.blood-culture', 'lab.procalcitonin', 'drug.antibiotics-respiratory', 'drug.oxygen', 'cond.hypoxemic-respiratory-failure',
      'proc.lung-ultrasound',
    ],
    sources: ['src.cap-2019', 'src.ssc-2021', 'src.sepsis3-2016', 'src.bts-oxygen-2017', 'src.bts-pleural-2023'],
    review: 'draft',
  },

  // ───────────────────────────── 4. ARDS on the ventilator ─────────────────────────────
  {
    id: 'respiratory.case.ards-ventilator',
    system: 'respiratory',
    title: 'Small breaths and two alarms',
    teaser: 'A ventilated 58-year-old man whose settings were chosen from the wrong weight, and whose alarm sounds twice',
    setting: 'intensive care',
    roles: ['er-doctor', 'respiratory-therapist', 'er-nurse', 'medical-student'],
    difficulty: 3,
    patient: [
      'Man, 58 years old. Height 175 cm; actual weight 104 kg; predicted body weight about 70 kg.',
      'Admitted with severe pneumonia of both lungs; intubated 6 hours ago for worsening hypoxemia and exhaustion.',
      'High blood pressure treated with one tablet a day. No heart failure; a bedside echocardiogram today showed normal left ventricular function.',
      'No known allergies. Sedated; on antibiotics; no vasopressor needed after initial fluid resuscitation.',
      'Synthetic teaching patient.',
    ],
    stages: [
      {
        id: 'settings',
        situation: [
          'You take over his care. The chest radiograph shows shadowing throughout both lungs, and his oxygenation has worsened over two days: [[cond.ards|acute respiratory distress syndrome]].',
          'The ventilator is in a volume-controlled mode with a tidal volume of 700 mL, a rate of 14, end-expiratory pressure (PEEP) of 5 cmH2O and an inspired oxygen fraction of 0.8.',
          'Plateau pressure, measured with an inspiratory pause, is 34 cmH2O.',
        ],
        vitals: {
          hr: 104, bp: '118/66', rr: 14, spo2: 90, on: 'ventilator, inspired oxygen fraction 0.8, PEEP 5 cmH2O', temp: 38.3, etco2: 34,
          other: ['tidal volume 700 mL (about 10 mL/kg predicted body weight)', 'peak pressure 38 cmH2O, plateau 34 cmH2O'],
        },
        results: [
          { id: 'lab.ph', label: 'pH (arterial)', value: '7.38' },
          { id: 'lab.paco2', label: 'PaCO2', value: '40 mmHg' },
          { id: 'lab.pao2', label: 'PaO2', value: '64 mmHg', note: 'on inspired oxygen fraction 0.8: ratio 80 mmHg' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '23 mEq/L' },
        ],
        question: 'Which change comes first?',
        options: [
          {
            text: 'Leave the settings: the pH and carbon dioxide are normal, so ventilation is adequate',
            quality: 'poor',
            feedback:
              'The gas looks tidy, but it is being bought with breaths of about 10 mL per kg of predicted weight and a plateau pressure above the protective limit. In ARDS only a small part of the lung is taking each breath, and over-stretching it adds injury that the gas does not show.',
            scope: ['er-doctor', 'respiratory-therapist'],
          },
          {
            text: 'Lower the tidal volume to about 6 mL/kg of predicted body weight (about 420 mL), raise the rate to compensate, re-measure the plateau pressure and set PEEP and oxygen by the unit protocol',
            quality: 'best',
            feedback:
              `Tidal volume is set from height and sex, never from actual weight: his lungs did not grow with the extra 34 kg. About 6 mL per kg of predicted body weight with a plateau pressure of 30 cmH2O or less is the lung-protective approach that lowered deaths in the ARDS Network trial ([[proc.mechanical-ventilation]]). ${SCOPE}`,
            scope: ['er-doctor', 'respiratory-therapist'],
          },
          {
            text: 'Lower the tidal volume to about 8 mL/kg of predicted body weight now and step down toward 6 over the next hours',
            quality: 'acceptable',
            feedback:
              `Stepping down in stages is a recognized way to reach the protective volume and is far better than leaving 700 mL. With a plateau pressure already at 34 cmH2O the remaining steps should follow quickly, with the plateau re-measured after each. ${SCOPE}`,
            scope: ['er-doctor', 'respiratory-therapist'],
          },
          {
            text: 'Raise the tidal volume to 800 mL to open more lung and improve the oxygen level',
            quality: 'harmful',
            feedback:
              'Bigger breaths go to the small part of the lung that is still open and over-stretch it, raising plateau pressure further and the risk of air leak. Oxygenation in ARDS is improved with end-expiratory pressure, inspired oxygen and position, not with larger breaths.',
            scope: ['er-doctor', 'respiratory-therapist'],
          },
        ],
        after:
          'Tidal volume is set to 420 mL and the rate to 22. PEEP is raised to 12 cmH2O and the inspired oxygen fraction lowered to 0.7 per the unit protocol. Try the same change in the [[tool.ventilator-lab]].',
      },
      {
        id: 'hypercapnia',
        situation: [
          'Thirty minutes later the plateau pressure is 27 cmH2O, so the driving pressure (plateau minus PEEP) is 15 cmH2O.',
          'A repeat gas shows that the carbon dioxide has risen. A colleague is uneasy: “We have made the gas worse. Should we go back to the old settings?”',
          'His blood pressure and heart rhythm are stable.',
        ],
        vitals: {
          hr: 100, bp: '116/64', rr: 22, spo2: 92, on: 'ventilator, inspired oxygen fraction 0.7, PEEP 12 cmH2O', etco2: 44,
          other: ['tidal volume 420 mL', 'peak pressure 32 cmH2O, plateau 27 cmH2O', 'no breath stacking on the flow waveform'],
        },
        results: [
          { id: 'lab.ph', label: 'pH (arterial)', value: '7.29' },
          { id: 'lab.paco2', label: 'PaCO2', value: '54 mmHg' },
          { id: 'lab.pao2', label: 'PaO2', value: '70 mmHg', note: 'on inspired oxygen fraction 0.7: ratio 100 mmHg' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '25 mEq/L' },
        ],
        question: 'How do you respond to the higher carbon dioxide?',
        options: [
          {
            text: 'Give [[sodium-bicarbonate]] to bring the pH back to 7.40',
            quality: 'poor',
            feedback:
              'A mild respiratory acidosis in a stable patient does not need buffering, and bicarbonate generates more carbon dioxide for lungs that are already struggling to clear it. Aiming for a normal number is the habit that protective ventilation asks you to give up.',
            scope: ['er-doctor'],
          },
          {
            text: 'Return the tidal volume to 700 mL to normalize the carbon dioxide',
            quality: 'harmful',
            feedback:
              'This trades a tolerable number for lung injury. The earlier “normal” gas came with a plateau pressure of 34 cmH2O; the higher carbon dioxide is the accepted price of keeping volumes and pressures safe.',
            scope: ['er-doctor', 'respiratory-therapist'],
          },
          {
            text: 'Accept it: keep the protective volume and pressures, and follow the pH, the circulation and the flow waveform',
            quality: 'best',
            feedback:
              `A higher-than-normal [[lab.paco2]] is accepted (permissive hypercapnia) to keep the lung protected, as long as the patient tolerates it. Common mistake: chasing a normal gas with large breaths or high pressures. How low a pH is tolerated is set by the unit protocol and the patient. ${SCOPE}`,
            scope: ['er-doctor', 'respiratory-therapist'],
          },
          {
            text: 'Raise the rate a little further, checking the flow waveform for air trapping after the change',
            quality: 'acceptable',
            feedback:
              `Rate, not volume, is the right lever for carbon dioxide during protective ventilation. Each increase shortens the time to breathe out, so the waveform is checked for breath stacking (auto-PEEP), and the gain is often small because [[phys.dead-space|dead space]] is high in ARDS. ${SCOPE}`,
            scope: ['er-doctor', 'respiratory-therapist'],
          },
        ],
        after: 'The settings are kept. Over the next hour the pH is steady at 7.29–7.30 and his circulation is unchanged.',
      },
      {
        id: 'alarm-resistance',
        situation: [
          'The high-pressure alarm sounds. Peak pressure has risen from 32 to 48 cmH2O; an inspiratory pause shows the plateau pressure unchanged at 27 cmH2O.',
          'He is coughing against the ventilator. Breath sounds are present on both sides and coarse and rattling. The flow waveform has a sawtooth pattern.',
          'The tube is at the same depth at the teeth and is not kinked.',
        ],
        vitals: {
          hr: 112, bp: '128/72', rr: 22, spo2: 89, on: 'ventilator, inspired oxygen fraction 0.7, PEEP 12 cmH2O', etco2: 47,
          other: ['peak pressure 48 cmH2O, plateau 27 cmH2O', 'chest rises on both sides', 'exhaled tidal volume 300–350 mL'],
        },
        question: 'Peak pressure is up and plateau pressure is unchanged. What do you do?',
        options: [
          {
            text: 'Look at the patient and the tube, then pass a suction catheter and clear the airway',
            quality: 'best',
            feedback:
              `A high peak with an unchanged plateau means resistance in the tube or airways, not stiffer lungs: a bitten or kinked tube, secretions or bronchospasm ([[phys.compliance-and-resistance]]). Rattling sounds and a sawtooth flow trace point to secretions, and [[proc.airway-suctioning|suctioning]] both tests and treats that. ${SCOPE}`,
            scope: ['respiratory-therapist', 'er-nurse', 'er-doctor'],
          },
          {
            text: 'Disconnect him from the ventilator and ventilate by hand with 100% oxygen while you check the tube',
            quality: 'acceptable',
            feedback:
              `Hand ventilation is part of the standard approach to sudden deterioration and lets you feel the resistance. In ARDS a disconnection drops the end-expiratory pressure and lung collapses again, so it is kept for when the cause is not quickly found, ideally with a PEEP valve on the bag. ${SCOPE}`,
            scope: ['respiratory-therapist', 'er-nurse', 'er-doctor'],
          },
          {
            text: 'Deepen sedation and give a muscle relaxant, assuming he is fighting the ventilator',
            quality: 'poor',
            feedback:
              'Coughing here is a response to something in the airway, not the problem itself. Paralysis would quiet the alarm’s trigger without removing the secretions, and takes away the cough that was helping to move them.',
            scope: ['er-doctor'],
          },
          {
            text: 'Raise the pressure alarm limit to 60 cmH2O so the breaths are delivered in full',
            quality: 'harmful',
            feedback:
              'The alarm is reporting a real obstruction. Raising the limit hides it while the tube continues to block: delivered volumes keep falling, and a completely blocked tube means no ventilation at all.',
            scope: ['respiratory-therapist', 'er-doctor'],
          },
        ],
        after:
          'Suctioning returns thick, tenacious secretions. Peak pressure falls to 33 cmH2O, exhaled tidal volume returns to 420 mL and the saturation recovers to 93%. Humidification is checked.',
      },
      {
        id: 'alarm-compliance',
        situation: [
          'Four hours later the alarm sounds again. This time peak pressure is 52 cmH2O and the plateau pressure has risen to 44 cmH2O.',
          'The saturation falls quickly and the blood pressure drops. A suction catheter passes easily and returns nothing; the tube depth is unchanged.',
          'The left side of the chest is not moving and has no breath sounds; it is hyper-resonant to percussion. The windpipe is pushed to the right and the neck veins are distended.',
        ],
        vitals: {
          hr: 136, bp: '78/44', rr: 22, spo2: 82, on: 'ventilator, inspired oxygen fraction 1.0, PEEP 12 cmH2O', etco2: 24,
          other: ['peak pressure 52 cmH2O, plateau 44 cmH2O', 'no breath sounds on the left', 'windpipe deviated to the right'],
        },
        question: 'Peak and plateau pressures are both up and he is in shock. What do you do?',
        options: [
          {
            text: 'Request an urgent portable chest radiograph to confirm before any procedure',
            quality: 'harmful',
            feedback:
              'With shock, one-sided absent breath sounds and a shifted windpipe in a ventilated patient, this is a [[cond.tension-pneumothorax|tension pneumothorax]] diagnosed at the bedside. Each positive-pressure breath adds trapped air; waiting for a film risks cardiac arrest.',
            scope: ['er-doctor'],
          },
          {
            text: 'Raise PEEP and tidal volume to treat the falling saturation',
            quality: 'harmful',
            feedback:
              'More pressure and volume push more air through the leak into the pleural space, compressing the heart and great veins further. While the chest is decompressed, ventilation uses the lowest pressures that work.',
            scope: ['er-doctor', 'respiratory-therapist'],
          },
          {
            text: 'Decompress the left chest now ([[proc.needle-decompression|needle]] or finger thoracostomy per local practice), call for help, then place a [[proc.chest-tube|chest tube]]',
            quality: 'best',
            feedback:
              `When both peak and plateau pressures rise, the lungs or chest have become stiffer; with these signs the cause is air under pressure in the left pleural space, a known complication of ventilation in ARDS. Immediate decompression restores blood return to the heart; it is temporary and can fail, so a chest tube follows. ${SCOPE}`,
            scope: ['er-doctor'],
          },
          {
            text: 'Look for lung sliding with the ultrasound probe that is already at the bedside while the decompression kit is opened',
            quality: 'acceptable',
            feedback:
              `A skilled operator can confirm absent lung sliding in seconds, and that is reasonable only because it runs alongside preparation and does not delay it. If the probe is not in your hand, or the patient is close to arrest, decompress on the clinical signs. ${SCOPE}`,
            scope: ['er-doctor'],
          },
        ],
        after:
          'There is a rush of air on decompression. Blood pressure recovers to 112/64 mmHg, the saturation to 91% and the plateau pressure to 28 cmH2O. A chest tube is placed and a radiograph confirms the lung has re-expanded.',
      },
      {
        id: 'prone',
        situation: [
          'Two hours later he is stable with the chest tube on underwater seal. Settings are protective: 420 mL, plateau 28 cmH2O, PEEP 12 cmH2O.',
          'Oxygenation remains poor despite these settings. This is day 1 of ventilation.',
          'The team discusses what to add.',
        ],
        vitals: {
          hr: 102, bp: '114/62', rr: 22, spo2: 91, on: 'ventilator, inspired oxygen fraction 0.7, PEEP 12 cmH2O', etco2: 43,
          other: ['plateau pressure 28 cmH2O', 'chest tube bubbling intermittently, secured'],
        },
        results: [
          { id: 'lab.ph', label: 'pH (arterial)', value: '7.30' },
          { id: 'lab.paco2', label: 'PaCO2', value: '53 mmHg' },
          { id: 'lab.pao2', label: 'PaO2', value: '77 mmHg', note: 'on inspired oxygen fraction 0.7: ratio 110 mmHg' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '25 mEq/L' },
        ],
        question: 'What should be added for his oxygenation?',
        options: [
          {
            text: 'Give a large fluid bolus to improve blood flow through the lungs',
            quality: 'poor',
            feedback:
              'His circulation is adequate, and in ARDS the capillaries leak: extra fluid ends up in the air sacs and worsens oxygenation. Once shock has resolved a conservative fluid strategy shortens time on the ventilator.',
            scope: ['er-doctor'],
          },
          {
            text: 'Start [[proc.prone-positioning|prone positioning]] early, for long sessions, as a planned team maneuver, keeping the protective settings',
            quality: 'best',
            feedback:
              `With a ratio of oxygen pressure to inspired fraction below 150 mmHg despite optimized settings, turning him face down re-opens the collapsed lung at the back and spreads each breath more evenly. Used early and for long sessions each day it improves survival in moderate-to-severe ARDS. The turn is rehearsed, with one person holding the tube and the chest drain secured and watched. ${SCOPE}`,
            scope: ['er-doctor'],
          },
          {
            text: 'Keep him on his back and discuss short-term muscle relaxation and referral to an ECMO center with the senior team',
            quality: 'acceptable',
            feedback:
              'Both are recognized options for hypoxemia that does not respond, and an early conversation with an expert center is reasonable. They are usually considered alongside or after prone positioning, which has the stronger evidence at this stage.',
            scope: ['er-doctor'],
          },
          {
            text: 'Raise the tidal volume to 600 mL and the inspired oxygen fraction to 1.0 to push the saturation above 97%',
            quality: 'harmful',
            feedback:
              'A saturation in the low-to-mid 90s is an accepted target in ARDS. Larger breaths over-stretch the remaining open lung, in a patient who has already had an air leak today, for a number that does not need to be reached.',
            scope: ['er-doctor', 'respiratory-therapist'],
          },
        ],
        after:
          'After a checklist and a team briefing he is turned prone. Four hours later the PaO2 is 112 mmHg on an inspired oxygen fraction of 0.6. Sessions continue daily until oxygenation stays improved when he is on his back.',
      },
    ],
    debrief: {
      diagnosis:
        'Severe [[cond.ards|acute respiratory distress syndrome]] from pneumonia, with two ventilator alarms: airway secretions (resistance) and then a [[cond.tension-pneumothorax|tension pneumothorax]] (compliance), followed by prone positioning.',
      points: [
        'Set tidal volume from predicted body weight (height and sex): about 6 mL/kg, with a plateau pressure of 30 cmH2O or less.',
        'A higher carbon dioxide is accepted to keep the lung protected; do not chase a normal gas with bigger breaths.',
        'High peak pressure with an unchanged plateau is a resistance problem: tube, secretions or bronchospasm.',
        'Peak and plateau pressures both high means stiffer lungs or chest: think pneumothorax, a tube in one bronchus, edema or collapse.',
        'A ventilated patient with shock and one-sided absent breath sounds is decompressed on clinical grounds.',
        '[[proc.prone-positioning|Prone positioning]], started early and for long sessions, is added when oxygenation stays poor on protective settings. Practice settings and alarms in the [[tool.ventilator-lab]].',
      ],
      pitfalls: [
        'Setting tidal volume from actual body weight.',
        'Silencing or widening a pressure alarm before finding its cause.',
        'Waiting for a radiograph when the signs of tension pneumothorax are present.',
        'Reaching for larger breaths or more fluid to improve oxygenation in ARDS.',
      ],
    },
    refs: [
      'cond.ards', 'proc.mechanical-ventilation', 'dev.mechanical-ventilator', 'tool.ventilator-lab', 'proc.prone-positioning',
      'phys.compliance-and-resistance', 'proc.airway-suctioning', 'cond.tension-pneumothorax', 'proc.needle-decompression', 'proc.chest-tube',
      'phys.dead-space', 'phys.shunt',
    ],
    sources: ['src.ardsnet-2000', 'src.ards-berlin-2012', 'src.ards-global-2024', 'src.ssc-2021', 'src.west-respiratory'],
    review: 'draft',
  },

  // ───────────────────────────── 5. Smoke inhalation ─────────────────────────────
  {
    id: 'respiratory.case.smoke-inhalation',
    system: 'respiratory',
    title: 'The oximeter says 99%',
    teaser: 'A 41-year-old woman brought from a house fire with a headache, a hoarse voice and a perfect oximeter reading',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'emt', 'paramedic', 'er-nurse', 'er-doctor', 'respiratory-therapist'],
    difficulty: 2,
    patient: [
      'Woman, 41 years old, about 65 kg. Woke to smoke in a closed bedroom and was led out by firefighters after an estimated 15 minutes.',
      'She walked to the ambulance and did not lose consciousness. No skin burns apart from reddened cheeks.',
      'Non-smoker. No regular medicines. No known allergies. Not pregnant (test negative on arrival).',
      'Her partner and a neighbor were also in the house and are being assessed.',
      'Synthetic teaching patient.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'She arrives sitting up, coughing black-flecked sputum. There is soot around her nostrils and on her tongue, and her nasal hairs are singed.',
          'Her voice is hoarse; she says it does not sound like her. She has a throbbing headache and feels sick.',
          'There is no noisy breathing and her chest is clear. The oximeter reads 99% on room air.',
        ],
        vitals: {
          hr: 108, bp: '132/80', rr: 22, spo2: 99, on: 'room air', temp: 36.8, gcs: 15,
          other: ['hoarse voice, no stridor', 'soot in mouth and nostrils', 'headache and nausea'],
        },
        question: 'What do you do first?',
        options: [
          {
            text: 'Give oxygen by nasal cannula only if the saturation falls below 94%',
            quality: 'poor',
            feedback:
              'Titrating to the oximeter assumes the oximeter is telling the truth. After a fire it cannot tell hemoglobin carrying carbon monoxide from hemoglobin carrying oxygen, so it reads normal while the blood carries less oxygen ([[proc.pulse-oximetry]]). Oxygen here is the treatment for the poison, not for the number.',
          },
          {
            text: 'High-concentration oxygen by a tight non-rebreather mask whatever the saturation, keep her sitting up, examine the mouth and voice, and call senior airway help early',
            quality: 'best',
            feedback:
              'Every patient exposed to smoke in an enclosed space gets high-concentration [[drug.oxygen|oxygen]], because it speeds removal of carbon monoxide. Soot in the mouth with a hoarse voice means the [[anat.upper-airway|upper airway]] was exposed to heat: swelling follows over hours, so the airway is assessed now and repeatedly, with experienced help warned before it is needed.',
          },
          {
            text: 'Non-rebreather oxygen and monitoring now, and look at her throat once the blood results are back',
            quality: 'acceptable',
            feedback:
              'The oxygen is right and treats the poisoning. Postponing the airway assessment is the weak point: voice change is one of the earliest signs of laryngeal swelling, and the examination costs a minute that the blood tests do not need.',
          },
          {
            text: 'Seat her in the waiting area without oxygen: she walked in, her chest is clear and her saturation is 99%',
            quality: 'harmful',
            feedback:
              'A normal examination and a normal oximeter reading early on do not exclude serious injury after a fire. She has symptoms of [[cond.carbon-monoxide-poisoning|carbon monoxide poisoning]] and signs of airway exposure; unobserved, both can progress.',
          },
        ],
        after:
          'She is on 15 L/min by non-rebreather mask with the reservoir bag full, sitting upright on a monitor. The senior clinician has been told about her voice. Difficult-airway equipment is brought to the bedside.',
      },
      {
        id: 'choose-test',
        situation: [
          'She asks why she needs the mask when the “finger clip says 99”.',
          'A colleague offers to send an arterial blood gas “to check her oxygen properly”.',
        ],
        vitals: { hr: 104, bp: '130/80', rr: 22, spo2: 100, on: '15 L/min non-rebreather mask', gcs: 15, other: ['hoarse voice, no stridor'] },
        question: 'Which test tells you what you need to know?',
        options: [
          {
            text: 'A blood gas sample (arterial or venous) with [[lab.co-oximetry|co-oximetry]] and lactate requested, plus a 12-lead electrocardiogram and troponin',
            quality: 'best',
            feedback:
              'Co-oximetry measures carboxyhemoglobin directly, and a venous sample is as good as an arterial one for that. [[lab.lactate|Lactate]], the electrocardiogram ([[tool.ecg-12-lead]]) and [[lab.troponin]] look for the tissues that suffer first, the heart in particular. Note the time oxygen was started: the level falls with treatment.',
          },
          {
            text: 'A fingertip pulse co-oximeter reading as a screen, while the blood sample goes to the analyzer',
            quality: 'acceptable',
            feedback:
              'A pulse co-oximeter estimates carboxyhemoglobin through the skin and can support screening, for example when several people need sorting. A blood measurement confirms the diagnosis, so the sample is still sent.',
          },
          {
            text: 'A standard arterial gas: if the PaO2 and the reported saturation are normal, carbon monoxide is excluded',
            quality: 'poor',
            feedback:
              'Carbon monoxide leaves the dissolved oxygen untouched, so [[lab.pao2]] is normal, and a saturation calculated from it is falsely normal too. Unless the analyzer has a co-oximeter and it is requested, the gas will reassure wrongly.',
          },
          {
            text: 'A chest radiograph, and stop the oxygen if it is normal',
            quality: 'harmful',
            feedback:
              'An early radiograph is often normal after smoke inhalation and is a baseline, not reassurance. Stopping oxygen on that basis would withdraw the one treatment that speeds removal of carbon monoxide.',
          },
        ],
        after: 'A sample is run on the co-oximeter about 20 minutes after oxygen was started. The electrocardiogram shows sinus tachycardia with no ischemic changes.',
      },
      {
        id: 'results',
        situation: [
          'The results are back. Her headache is easing a little on oxygen; her voice is unchanged.',
          'A colleague looks at the printout: “PaO2 of 310 and a saturation of 100%. Can we turn the oxygen down?”',
        ],
        vitals: { hr: 102, bp: '128/78', rr: 22, spo2: 100, on: '15 L/min non-rebreather mask', gcs: 15, other: ['hoarse voice, no stridor', 'headache easing'] },
        results: [
          { id: 'lab.co-oximetry', label: 'Carboxyhemoglobin', value: '24%', note: 'about 20 minutes after oxygen was started; nonsmoker' },
          { id: 'lab.co-oximetry', label: 'Oxyhemoglobin fraction (measured)', value: '75%' },
          { id: 'lab.sao2', label: 'Oxygen saturation (calculated from PaO2)', value: '100%', note: 'falsely normal: calculated, not measured' },
          { id: 'lab.pao2', label: 'PaO2', value: '310 mmHg', note: 'on non-rebreather mask' },
          { id: 'lab.ph', label: 'pH (arterial)', value: '7.34' },
          { id: 'lab.paco2', label: 'PaCO2', value: '34 mmHg' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '18 mEq/L' },
          { id: 'lab.lactate', label: 'Lactate (arterial)', value: '4.6 mmol/L' },
          { id: 'lab.troponin', label: 'High-sensitivity troponin', value: 'Below the 99th-percentile limit on this report' },
        ],
        question: 'How do you answer, and what is the plan?',
        options: [
          {
            text: 'Turn the oxygen down to 2 L/min: the PaO2 is high and the saturation is 100%',
            quality: 'harmful',
            feedback:
              'A quarter of her hemoglobin is carrying carbon monoxide instead of oxygen, and the rest releases oxygen less readily. Neither the PaO2 nor the oximeter can show that. Reducing oxygen roughly triples the time the poison takes to clear.',
          },
          {
            text: 'Continue 100% oxygen until her symptoms have gone and the level has fallen, keep cardiac monitoring on, and explain that oxygen content, not oxygen pressure, is what is low',
            quality: 'best',
            feedback:
              'PaO2 measures oxygen dissolved in plasma, which is normal because her lungs work; a two-wavelength oximeter reads carboxyhemoglobin as if it were oxyhemoglobin. The [[find.metabolic-acidosis|metabolic acidosis]] with a raised lactate shows the tissues are short of oxygen. On 100% oxygen the half-life of carboxyhemoglobin is roughly 1 to 1.5 hours, against roughly 4 to 5 hours on room air ([[phys.oxygen-transport]]).',
          },
          {
            text: 'Continue 100% oxygen and telephone a hyperbaric center for advice',
            quality: 'acceptable',
            feedback:
              'The treatment is right and asking is never wrong. Hyperbaric oxygen is usually discussed for serious poisoning (loss of consciousness, neurological signs, cardiac ischemia, pregnancy, very high levels); she has none so far, its benefit is debated and practice varies, so the answer may well be to continue as you are.',
            scope: ['er-doctor'],
          },
          {
            text: 'Treat by the number: stop oxygen and discharge as soon as a repeat level is in the nonsmoker range',
            quality: 'poor',
            feedback:
              'The level proves exposure but correlates poorly with symptoms and outcome, and it falls with time and oxygen. Decisions rest on the whole picture: her symptoms, her heart, her airway, which has yet to declare itself, and whether the source and the other occupants have been dealt with.',
            scope: ['er-doctor'],
          },
        ],
        after:
          'Oxygen continues at 15 L/min. The fire service confirms the house is sealed and her partner and neighbor are being tested. She is reassessed every 15 minutes and asked to speak each time.',
      },
      {
        id: 'airway',
        situation: [
          'An hour after arrival her voice is noticeably weaker and she is swallowing with difficulty, letting saliva pool.',
          'There is now a faint high-pitched noise when she breathes in ([[find.stridor|stridor]]). Her lips look fuller than before.',
          'Her chest is still clear and the oximeter still reads 100%.',
        ],
        vitals: {
          hr: 112, bp: '136/84', rr: 26, spo2: 100, on: '15 L/min non-rebreather mask', gcs: 15,
          other: ['faint inspiratory stridor', 'difficulty swallowing saliva', 'voice weaker'],
        },
        question: 'What do you do now?',
        options: [
          {
            text: 'Wait: the saturation is 100% and her chest is clear, so intubate only if the saturation falls',
            quality: 'harmful',
            feedback:
              'In [[cond.upper-airway-obstruction|upper airway obstruction]] the saturation is the last thing to change, and here it cannot be trusted anyway. Swelling worsens over hours; by the time oxygen falls, the cords may no longer be visible and intubation may be impossible.',
            scope: ['er-doctor'],
          },
          {
            text: 'Call the most experienced airway operator now for early [[proc.endotracheal-intubation|intubation]], keep her sitting up on oxygen, and have difficult-airway equipment ready',
            quality: 'best',
            feedback:
              `Voice change that progresses, difficulty swallowing and stridor after a fire mean the airway is swelling. Intubation is done early, by the most experienced operator available, while the anatomy can still be seen, with a plan agreed in advance in case the tube cannot be passed. ${SCOPE}`,
            scope: ['er-doctor', 'paramedic'],
          },
          {
            text: 'Ask the senior clinician to look at the vocal cords with a flexible scope first, with everything ready to intubate at once',
            quality: 'acceptable',
            feedback:
              `Direct inspection by a senior clinician is how the upper airway is assessed after smoke exposure, and it can guide timing in doubtful cases. With stridor already present it mostly confirms what the signs show, so it must not delay securing the airway. ${SCOPE}`,
            scope: ['er-doctor'],
          },
          {
            text: 'Give nebulized treatment for the noisy breathing and reassess in an hour',
            quality: 'poor',
            feedback:
              'Inhaled bronchodilators help bronchospasm lower in the lungs; this noise comes from swelling above and at the vocal cords from a heat injury, which will continue to progress. An hour of watching is an hour of narrowing.',
          },
        ],
        after:
          'An experienced operator intubates her at the first attempt; the cords are swollen and soot is seen below them. Tube position is confirmed with [[proc.capnography|capnography]] and she is ventilated with 100% oxygen on lung-protective settings.',
      },
      {
        id: 'cyanide',
        situation: [
          'Thirty minutes after intubation her blood pressure is falling and has not responded to a fluid bolus. Sedation has been reduced.',
          'A repeat gas shows that the carboxyhemoglobin is falling as expected, but the lactate has risen sharply despite 100% oxygen.',
          'The fire service reports that a foam mattress and synthetic furnishings burned in the room.',
        ],
        vitals: {
          hr: 128, bp: '84/50', rr: 18, spo2: 100, on: 'ventilator, inspired oxygen fraction 1.0', etco2: 30,
          other: ['cool hands and feet', 'tube position confirmed, breath sounds on both sides'],
        },
        results: [
          { id: 'lab.co-oximetry', label: 'Carboxyhemoglobin', value: '9%', note: 'about 2 hours after oxygen was started' },
          { id: 'lab.ph', label: 'pH (arterial)', value: '7.21' },
          { id: 'lab.paco2', label: 'PaCO2', value: '36 mmHg' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '14 mEq/L' },
          { id: 'lab.pao2', label: 'PaO2', value: '380 mmHg', note: 'on inspired oxygen fraction 1.0' },
          { id: 'lab.lactate', label: 'Lactate (arterial)', value: '9.8 mmol/L', note: 'was 4.6 mmol/L' },
        ],
        question: 'Carbon monoxide is clearing but she is getting worse. What do you consider and do?',
        options: [
          {
            text: 'Put it down to carbon monoxide and continue the same treatment',
            quality: 'poor',
            feedback:
              'The carboxyhemoglobin has fallen by more than half, yet the acidosis and the circulation are worse. A second problem has to be looked for, and in a fire victim one of them is treatable only if someone thinks of it.',
            scope: ['er-doctor'],
          },
          {
            text: 'Send a blood cyanide level and wait for the result before giving any antidote',
            quality: 'harmful',
            feedback:
              'No rapid blood test for cyanide is available; results return long after the decision was needed. Cyanide stops cells using oxygen, so shock and acidosis progress while everyone waits.',
            scope: ['er-doctor'],
          },
          {
            text: 'Suspect cyanide poisoning and give the antidote (hydroxocobalamin) per local protocol without waiting for a test, continue 100% oxygen and circulatory support, and contact the poison center and burn center',
            quality: 'best',
            feedback:
              `Low blood pressure with a very high and rising lactate despite oxygen, after a fire in an enclosed space where plastics and foams burned, is suspected cyanide poisoning ([[cond.smoke-inhalation#management|management]]). It is treated on suspicion per local protocol. Other causes of shock after intubation are checked at the same time. ${SCOPE}`,
            scope: ['er-doctor', 'paramedic'],
          },
          {
            text: 'Support the blood pressure with fluid and a vasopressor per protocol and call the poison center to ask whether an antidote is warranted',
            quality: 'acceptable',
            feedback:
              `Supporting the circulation and getting expert advice are both right, and the poison center will help with local practice. The call should run alongside fetching the antidote, not ahead of it: where the protocol provides one for shock after a fire, it is given on suspicion. ${SCOPE}`,
            scope: ['er-doctor', 'paramedic'],
          },
        ],
        after:
          'The antidote is given per local protocol. Over the next 30 minutes her blood pressure rises to 108/62 mmHg and the repeat lactate is 5.2 mmol/L. The poison center and the regional burn center have been contacted.',
      },
      {
        id: 'disposition',
        situation: [
          'She is stable on the ventilator. The carboxyhemoglobin is 4% and the lactate is falling.',
          'The first chest radiograph is clear. A relative asks whether the tube can come out tonight “now that the poison is gone”.',
        ],
        vitals: { hr: 98, bp: '112/66', rr: 18, spo2: 99, on: 'ventilator, inspired oxygen fraction 0.5', etco2: 36, other: ['sedated, comfortable'] },
        results: [
          { id: 'lab.co-oximetry', label: 'Carboxyhemoglobin', value: '4%' },
          { id: 'lab.lactate', label: 'Lactate (arterial)', value: '2.6 mmol/L' },
          { label: 'Chest radiograph', value: 'Clear lung fields; tube in good position' },
        ],
        question: 'What is the plan for the next days?',
        options: [
          {
            text: 'Remove the tube this evening, since the carbon monoxide level is nearly normal and the radiograph is clear',
            quality: 'harmful',
            feedback:
              'The tube was placed for a swelling airway, not for the poisoning, and that swelling is still developing. Removing it now risks an airway that closes and cannot be re-intubated. A clear early radiograph is a baseline; lung injury from smoke often appears over the following days.',
            scope: ['er-doctor'],
          },
          {
            text: 'Admit to the local intensive care unit tonight and discuss her with the burn center in the morning',
            quality: 'acceptable',
            feedback:
              'Intensive care with protective ventilation is appropriate tonight. Significant inhalation injury is referred to a burn center, and the conversation is better had now: they may advise on transfer timing, bronchoscopy and fluids before problems develop.',
            scope: ['er-doctor'],
          },
          {
            text: 'Start preventive antibiotics and routine corticosteroids for the airway injury',
            quality: 'poor',
            feedback:
              'Neither is recommended as routine after smoke inhalation. [[cond.pneumonia|Pneumonia]] is common in the following days and is treated when it appears; antibiotics given beforehand select resistant organisms without preventing it.',
            scope: ['er-doctor'],
          },
          {
            text: 'Keep her intubated on lung-protective settings, refer to the burn center, arrange [[proc.bronchoscopy|bronchoscopy]] to assess the lower airways, and make sure the other occupants and the source are followed up',
            quality: 'best',
            feedback:
              'Swelling of the upper airway peaks over hours, so the tube stays until an experienced team judges it safe. Bronchoscopy confirms and grades injury below the cords and clears debris; lung-protective ventilation is used because [[cond.ards|ARDS]] can develop over one to three days. She and her family are also warned about late neurological symptoms after carbon monoxide.',
            scope: ['er-doctor'],
          },
        ],
        after:
          'She is transferred to the regional burn center’s intensive care unit, ventilated on protective settings. Bronchoscopy there shows soot and reddening of the large airways. Her partner’s carboxyhemoglobin was also raised and he is treated with oxygen.',
      },
    ],
    debrief: {
      diagnosis:
        '[[cond.smoke-inhalation|Smoke inhalation injury]] with [[cond.carbon-monoxide-poisoning|carbon monoxide poisoning]], progressive thermal swelling of the upper airway needing early intubation, and suspected cyanide poisoning treated per local protocol.',
      points: [
        'After a fire in an enclosed space give high-concentration oxygen to everyone, whatever the oximeter shows.',
        'A standard pulse oximeter and a normal [[lab.pao2|PaO2]] cannot detect carbon monoxide: ask for [[lab.co-oximetry|co-oximetry]].',
        'The problem is oxygen content and delivery, not oxygen pressure: the lungs work, the hemoglobin is occupied.',
        'Voice change, difficulty swallowing and [[find.stridor|stridor]] mean a swelling airway: assess early and repeatedly, and intubate before it closes.',
        'Shock with a very high lactate despite oxygen after a fire suggests cyanide; there is no rapid test, so treatment follows local protocol on suspicion.',
        'A clear early chest radiograph is a baseline. Lower airway injury, pneumonia and ARDS can follow over days.',
      ],
      pitfalls: [
        'Withholding or reducing oxygen because the oximeter reads 99%.',
        'Waiting for the saturation to fall before securing a swelling airway.',
        'Grading carbon monoxide poisoning by the level alone.',
        'Attributing a rising lactate to carbon monoxide when the carboxyhemoglobin is falling.',
      ],
    },
    refs: [
      'cond.smoke-inhalation', 'cond.carbon-monoxide-poisoning', 'lab.co-oximetry', 'proc.pulse-oximetry', 'lab.pao2', 'lab.sao2',
      'phys.oxygen-transport', 'drug.oxygen', 'dev.oxygen-masks', 'proc.endotracheal-intubation', 'cond.upper-airway-obstruction',
      'lab.lactate', 'proc.bronchoscopy', 'tool.oxygen-delivery',
    ],
    sources: ['src.west-respiratory', 'src.bts-oxygen-2017', 'src.tietz', 'src.aha-ecc-2025', 'src.ards-global-2024'],
    review: 'draft',
  },
];

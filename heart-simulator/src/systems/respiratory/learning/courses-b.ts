/**
 * Respiratory courses, part B: "Assessing breathing" and "Blood gases and acid–base".
 * Every number is an illustrative adult teaching value that agrees with the canonical pages it links to
 * (physiology.ts, findings.ts, procedures.ts, labs/catalog/chemistry-gases.ts). Blood-gas examples are
 * internally consistent: [H+] (nmol/L) ≈ 24 × PaCO2 / HCO3, and pH = 9 − log10 [H+].
 */
import type { ModuleCourse, Question } from '@/platform/learning/types';

const WEST = 'src.west-respiratory';
const TIETZ = 'src.tietz';
const OPENSTAX = 'src.openstax-ap2e';
const BTS_O2 = 'src.bts-oxygen-2017';
const SPIRO = 'src.spirometry-2019';
const GINA = 'src.gina';
const GOLD = 'src.gold';
const DKA = 'src.dka-consensus-2024';
const BERLIN = 'src.ards-berlin-2012';

const ASSESS = 'respiratory.course.assessment';
const GASES = 'respiratory.course.blood-gases';

/** A lesson check question (keeps the long lists below readable) */
const check = (
  id: string,
  topic: string,
  type: Question['type'],
  difficulty: Question['difficulty'],
  stem: string,
  options: string[],
  answer: number,
  explanation: string,
  refs: string[],
  sources: string[],
): Question => ({ id, topic, type, stem, options, answer, explanation, refs, difficulty, sources });

const ASSESSMENT_COURSE: ModuleCourse = {
  id: ASSESS,
  system: 'respiratory',
  title: 'Assessing breathing',
  summary:
    'How to assess a breathing patient in order: look, listen, then measure. Covers observation, chest auscultation, pulse oximetry, capnography, peak flow and spirometry, and a first approach to chest imaging.',
  audience:
    'All clinical roles and students: EMTs, paramedics, nurses, respiratory therapists, medical students and physicians. Assumes the anatomy and mechanics taught in "Airway and lungs"; no prior clinical experience needed.',
  level: 'foundation',
  prerequisites: ['respiratory.course.airway-and-lungs'],
  lessons: [
    // ───────────────────────────── 1. Looking ─────────────────────────────
    {
      id: `${ASSESS}.look-first`,
      title: 'Looking before touching: rate, effort, position, speech, color, mental state',
      objectives: [
        'Count a respiratory rate accurately and explain why it is an early warning sign.',
        'Describe work of breathing from position, accessory muscle use, retractions and speech.',
        'Recognize the signs that a breathless patient is tiring rather than improving.',
        'Report an observation of breathing in one descriptive sentence.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Two patients, one number',
          body: [
            'Two adults in neighboring bays both read 95 percent on the [[proc.pulse-oximetry|pulse oximeter]]. One is chatting. The other sits bolt upright, gripping the knees, answering in single words.',
            'The number is the same; the patients are not. Most of what tells you how sick a [[find.dyspnea|breathless]] patient is can be seen from the end of the bed, before any equipment is attached.',
            'This lesson gives a fixed order for looking: rate, effort, position, speech, color, mental state. The later lessons add the stethoscope, the monitors and the images.',
            'Looking never delays treatment: it takes seconds, and it is repeated after every intervention to see which way the patient is moving.',
          ],
        },
        {
          title: 'Rate: the vital sign most often guessed',
          body: [
            'A resting adult usually breathes about 12 to 20 times per minute. A persistently higher rate is [[find.tachypnea|tachypnea]]; the exact cut-off varies between sources and scoring systems.',
            'The rate often rises before the heart rate, blood pressure or saturation change, which makes it a valuable early warning. It is also the sign most often estimated or skipped.',
            'Count for long enough to be accurate, and count while appearing to do something else, such as feeling the pulse: people change their breathing when they know it is being watched.',
            'Rate is not the same as ventilation. Fast, shallow breaths waste a larger share of each breath on [[phys.dead-space|dead space]], so a fast rate can go with too little effective ventilation.',
            'Fast, deep breathing with a clear chest and a normal saturation should prompt a search for acid in the blood: see [[find.kussmaul-breathing|Kussmaul breathing]] and [[find.metabolic-acidosis|metabolic acidosis]].',
            'A slow rate matters as much as a fast one, for example in [[cond.opioid-respiratory-depression|opioid respiratory depression]].',
          ],
        },
        {
          title: 'Effort and position',
          body: [
            'Quiet breathing uses mainly the [[anat.diaphragm|diaphragm]], and breathing out is passive. Visible work by other muscles is a sign of distress: [[find.accessory-muscle-use|accessory muscle use]].',
            'Look at the neck for the sternocleidomastoid and scalene muscles lifting the rib cage, and at the soft tissue above the collarbones, between the ribs and below the rib cage for retractions (drawing-in on inspiration).',
            'Position speaks: the tripod position (sitting forward on the arms) fixes the shoulders so the neck and chest muscles can pull on the ribs. A patient who will not lie down is telling you something.',
            'Other signs of high work: nasal flaring, pursed-lip breathing, and active squeezing of the abdomen on breathing out.',
            'Paradoxical breathing, where the abdomen moves inward as the chest rises, suggests the diaphragm is failing or exhausted. It is a late and serious sign.',
            'The mechanism is the same throughout: narrowed airways or stiff lungs need a larger pressure swing for each breath ([[phys.compliance-and-resistance|compliance and resistance]]), and extra muscles are recruited to make it.',
          ],
        },
        {
          title: 'Speech, color and mental state',
          body: [
            'Speech is a free breathing test. Ask an open question and listen to how much comes out per breath: full sentences, short phrases, or single words. Severity scales for [[cond.asthma|asthma attacks]] use exactly this.',
            'Color: central [[find.cyanosis|cyanosis]] is seen on the tongue, lips and inside the mouth. In people with darker skin look at the mouth, tongue, conjunctivae and nail beds; the color may be gray or ashen rather than blue.',
            'Cyanosis appears only at a markedly reduced saturation and depends on the amount of hemoglobin, so it can be absent in an anemic patient with dangerous [[find.hypoxemia|hypoxemia]]. Its absence rules nothing out.',
            'Mental state: treat new agitation, restlessness or confusion in a breathless patient as possible hypoxemia until it has been checked, not as anxiety.',
            'Drowsiness, headache, flushed warm skin and a flapping tremor point toward a rising carbon dioxide ([[find.hypercapnia|hypercapnia]]), which the pulse oximeter does not detect.',
          ],
        },
        {
          title: 'Three misconceptions, and how to say what you see',
          body: [
            'Misconception: "The saturation is normal, so the breathing is fine." Saturation says nothing about the work being done to achieve it, or about carbon dioxide. A patient can hold a normal number while exhausting themselves.',
            'Misconception: "The patient is quieter and breathing more slowly, so they are improving." A rate that falls in a patient who is not otherwise better may be exhaustion. Check speech, effort and alertness before feeling reassured.',
            'Misconception: "No cyanosis, no hypoxemia." Cyanosis is late and unreliable; measure the saturation.',
            'Report descriptively so the next person can compare: "Rate 32, sitting forward on the arms, using neck muscles, speaking in three-word phrases, no cyanosis, alert, 93 percent on room air."',
            'Repeat the same observations after each treatment. The trend, not a single look, tells you whether the patient is winning.',
          ],
        },
      ],
      activity: {
        id: 'find.accessory-muscle-use',
        prompt:
          'Read the Mechanism and Assessment sections of this page. Then, from memory, list the six things to look at in order and write a one-sentence description of a patient in severe distress and of the same patient when tiring. What changed between the two sentences?',
      },
      checks: [
        check(
          `${ASSESS}.look-first.c1`, 'Assessment', 'interpretation', 1,
          'A woman with an asthma attack had a rate of 34 and loud wheeze 30 minutes ago. Now her rate is 16, she is quieter and drowsy, and she speaks only single words. What is the best reading of this change?',
          [
            'She is improving: the rate has returned to the normal range',
            'She is anxious and has now calmed down',
            'She is tiring: a falling rate with drowsiness and worse speech is a danger sign',
            'The change cannot be interpreted without a peak flow reading',
          ],
          2,
          'A rate that falls in a patient who is not otherwise better may signal exhaustion. Here speech has worsened and she is drowsy, which suggests rising carbon dioxide. The tempting answer reads the rate alone: a "normal" 16 is only reassuring if effort, speech and alertness have improved with it.',
          ['find.tachypnea', 'find.hypercapnia', 'cond.asthma'], [GINA, WEST],
        ),
        check(
          `${ASSESS}.look-first.c2`, 'Assessment', 'interpretation', 2,
          'A 22-year-old is breathing 30 times a minute with deep, sighing breaths. The chest is clear and the saturation is 99 percent on room air. Which explanation should be looked for first?',
          [
            'A metabolic acidosis that the lungs are compensating for',
            'A panic attack, because the oxygen level and the chest are normal',
            'Early pneumonia that the stethoscope has missed',
            'A faulty pulse oximeter probe',
          ],
          0,
          'Fast, deep breathing with clear lungs and a normal saturation should prompt a search for metabolic acidosis: check glucose, ketones, lactate and kidney function. Labeling it anxiety is the tempting error; that is a conclusion reached only after medical causes have been excluded.',
          ['find.kussmaul-breathing', 'find.metabolic-acidosis', 'phys.respiratory-compensation'], [WEST, TIETZ],
        ),
        check(
          `${ASSESS}.look-first.c3`, 'Assessment', 'recall', 1,
          'Why can a severely anemic patient have dangerous hypoxemia without ever looking cyanosed?',
          [
            'Anemia shifts the oxygen–hemoglobin curve so that saturation cannot fall',
            'Cyanosis is only ever visible in the hands and feet',
            'Anemic blood carries more dissolved oxygen',
            'Cyanosis needs a certain absolute amount of deoxygenated hemoglobin, which a low hemoglobin may never reach',
          ],
          3,
          'Cyanosis depends on the absolute amount of deoxygenated hemoglobin in the small vessels, not on the percentage. With little hemoglobin that amount may never be reached. Dissolved oxygen is a tiny fraction of the total and does not rise in anemia.',
          ['find.cyanosis', 'phys.oxygen-transport', 'lab.hemoglobin'], [WEST, OPENSTAX],
        ),
      ],
      summary: [
        'Look in a fixed order before touching: rate, effort, position, speech, color, mental state.',
        'Count the rate properly; it changes early. Fast and deep with a clear chest suggests metabolic acidosis.',
        'A normal saturation does not measure work or carbon dioxide, and a falling rate without improvement can mean exhaustion.',
        'Describe what you see in plain words and repeat it after every treatment.',
      ],
    },

    // ───────────────────────────── 2. Listening ─────────────────────────────
    {
      id: `${ASSESS}.listening`,
      title: 'Listening to the chest',
      objectives: [
        'Auscultate the chest in a systematic pattern that compares one side with the other.',
        'Distinguish normal (vesicular) from bronchial breath sounds and say what bronchial sounds over the lung suggest.',
        'Describe wheeze, crackles, stridor and a pleural rub by their sound and timing.',
        'Explain why a quiet chest and a normal chest can both be dangerous.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'The quiet chest',
          body: [
            'A man with severe [[cond.asthma|asthma]] was wheezing loudly on arrival. Twenty minutes later the wheeze has gone. A colleague says the chest "sounds clear now".',
            'He is no better: he is moving so little air that there is nothing to make a sound. Loudness of [[find.wheeze|wheeze]] is a poor guide to severity, and a silent chest is a sign of life-threatening obstruction.',
            'The lesson of the stethoscope is that what is missing matters as much as what is added. [[proc.auscultation|Auscultation]] is always read together with what you saw in the previous lesson.',
          ],
        },
        {
          title: 'A systematic pattern',
          body: [
            'Sit the patient upright if possible, expose the skin, and ask for deep breaths through an open mouth. Listening through clothing is unreliable.',
            'Use the diaphragm of the stethoscope, pressed firmly, and listen to a full breath in and out at each position.',
            'Move in a ladder pattern, comparing the same position on each side before moving down: front, sides and back, from the apices above the collarbones to the bases.',
            'Include the right middle lobe, which is heard at the front and side, not at the back ([[anat.lungs-and-lobes|lungs and lobes]]).',
            'At each position note three things: how much air is entering, the quality of the sound, and any added sounds with their timing in the breath.',
          ],
        },
        {
          title: 'Normal sounds, and normal sounds in the wrong place',
          body: [
            'Vesicular breath sounds are soft and low-pitched, heard through inspiration and the start of expiration over most of the lungs.',
            'Bronchial breath sounds are louder and harsher, with a gap between inspiration and expiration. They are normal over the [[anat.trachea|trachea]].',
            'Bronchial sounds heard over the lung are abnormal: solid lung transmits airway sound to the chest wall, which suggests consolidation such as [[cond.pneumonia|pneumonia]].',
            'Reduced or absent sounds on one side: [[cond.pneumothorax|pneumothorax]], [[cond.pleural-effusion|pleural effusion]], [[cond.hemothorax|hemothorax]], collapse ([[cond.atelectasis|atelectasis]]) or a breathing tube in one main bronchus.',
            'Reduced sounds on both sides: severe asthma or emphysema, the "quiet chest" of the opening case.',
          ],
        },
        {
          title: 'Added sounds',
          body: [
            'Wheeze: a continuous, musical, usually expiratory sound from narrowed airways inside the chest. Many notes all over the chest suggest widespread narrowing; one note in one place suggests a single fixed narrowing.',
            '[[find.crackles|Crackles]]: brief, discontinuous sounds. Fine crackles are soft, high-pitched and late in inspiration and do not clear with coughing; coarse crackles are louder, start early and often change after a cough.',
            '[[find.stridor|Stridor]]: a harsh sound loudest over the neck, usually inspiratory, from the upper airway. It is not a kind of wheeze and it signals a threatened airway ([[cond.upper-airway-obstruction|upper airway obstruction]]).',
            'Pleural rub: a creaking sound, like leather, from inflamed [[anat.pleura|pleura]], heard in both phases of the breath and not cleared by coughing.',
            'A few fine crackles at the bases that clear after several deep breaths can be normal in an older or bed-bound person.',
            'Hear each of these in the [[tool.lung-sounds|lung sounds tool]] before reading on.',
          ],
        },
        {
          title: 'Putting the pattern together',
          body: [
            'Bronchial breathing with crackles over one area suggests consolidation. Fine crackles at both bases suggest [[cond.pulmonary-edema|pulmonary edema]] or fibrosis ([[cond.interstitial-lung-disease|interstitial lung disease]]).',
            'Percussion separates two causes of a quiet side: dull over fluid, hyper-resonant over air. Reduced sounds with a dull note suggest effusion; reduced sounds with a hyper-resonant note suggest pneumothorax.',
            'Voice sounds help: speech is heard more clearly through the stethoscope over consolidation and more faintly over effusion or pneumothorax.',
            'Describe, then label. "Reduced air entry and dull percussion at the right base, no added sounds" lets the next examiner compare; "sounds like an effusion" does not.',
          ],
        },
        {
          title: 'Limits and misconceptions',
          body: [
            'Misconception: "A clear chest rules out serious disease." A normal chest does not exclude [[pulmonary-embolism|pulmonary embolism]], early pneumonia or a small pneumothorax.',
            'Misconception: "Wheeze means asthma." Wheeze means narrowed airways, which has several causes; the cause comes from the history and the rest of the examination.',
            'Misconception: "Equal breath sounds prove the breathing tube is in the right place." Sounds transmit across the chest, so auscultation alone cannot confirm tube position: [[proc.capnography|waveform capnography]] is used as well.',
            'Agreement between examiners is moderate at best, and noise, obesity and shallow breathing hide sounds. When findings and the patient do not match, imaging is the next step.',
            'Never delay urgent treatment, such as for a suspected [[cond.tension-pneumothorax|tension pneumothorax]], to finish a full examination.',
          ],
        },
      ],
      activity: {
        id: 'tool.lung-sounds',
        prompt:
          'Play normal breath sounds first, then wheeze, fine crackles, coarse crackles, stridor and the pleural rub. For each, say aloud whether it is continuous or discontinuous and where in the breath it falls. Then cover the labels and name three at random.',
      },
      checks: [
        check(
          `${ASSESS}.listening.c1`, 'Assessment', 'interpretation', 2,
          'On the right lower chest at the back you hear reduced breath sounds, and percussion there is dull. The left side is normal. Which finding fits best?',
          [
            'A pneumothorax on the right',
            'A pleural effusion on the right',
            'Severe asthma',
            'A normal variant in a slim adult',
          ],
          1,
          'Reduced sounds with a dull percussion note point to fluid (or solid lung) under the stethoscope. A pneumothorax also reduces breath sounds, which makes it tempting, but air gives a hyper-resonant note, not a dull one. Asthma affects both sides.',
          ['proc.auscultation', 'cond.pleural-effusion', 'cond.pneumothorax'], [WEST],
        ),
        check(
          `${ASSESS}.listening.c2`, 'Assessment', 'safety', 2,
          'A patient with a severe asthma attack had loud wheeze. Now the chest is almost silent, the rate is still high and they can no longer speak. What does the change in the chest sounds mean?',
          [
            'The bronchospasm has resolved',
            'The stethoscope is over clothing and should be moved',
            'A pneumothorax has developed on both sides',
            'Airflow has fallen so low that it no longer makes a sound: life-threatening obstruction',
          ],
          3,
          'As airflow falls, wheeze can fade to a silent chest. With a high rate and loss of speech this is deterioration that needs immediate escalation. Reading it as improvement is the classic error: resolution would come with easier speech and less effort.',
          ['find.wheeze', 'cond.asthma', 'proc.auscultation'], [GINA, WEST],
        ),
        check(
          `${ASSESS}.listening.c3`, 'Assessment', 'interpretation', 1,
          'Over the left lower lobe you hear loud, harsh breath sounds with a gap between inspiration and expiration, plus crackles. The same sounds over the trachea would be normal. What do they suggest here?',
          [
            'Consolidation of the lung under the stethoscope',
            'A large pneumothorax',
            'Normal vesicular breathing',
            'Upper airway obstruction',
          ],
          0,
          'Bronchial breath sounds are normal over the trachea but abnormal over the lung, where solid (consolidated) lung transmits airway sound to the chest wall. A pneumothorax would reduce the sounds. Upper airway obstruction gives stridor, loudest over the neck.',
          ['proc.auscultation', 'cond.pneumonia', 'find.crackles'], [WEST],
        ),
      ],
      summary: [
        'Listen on bare skin in a ladder pattern, comparing side with side, a full breath at each position.',
        'Note air entry, quality (vesicular or bronchial) and added sounds with their timing.',
        'Reduced sounds matter as much as added ones: a silent chest in asthma is an emergency.',
        'A normal chest does not exclude serious disease; describe what you hear and combine it with what you see.',
      ],
    },

    // ───────────────────────────── 3. Pulse oximetry ─────────────────────────────
    {
      id: `${ASSESS}.pulse-oximetry`,
      title: 'Pulse oximetry: what it measures, when it misleads',
      objectives: [
        'Explain what SpO2 estimates and what it cannot tell you about ventilation or oxygen content.',
        'Check a reading for reliability using the waveform, the pulse rate and the inspired oxygen.',
        'List the main situations in which a pulse oximeter reads falsely high, falsely low or not at all.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'A reassuring number after a house fire',
          body: [
            'A man is carried out of a smoke-filled room, confused and with a headache. The [[proc.pulse-oximetry|pulse oximeter]] reads 99 percent.',
            'The number is false reassurance. Carboxyhemoglobin absorbs light much as oxyhemoglobin does, so a standard two-wavelength oximeter reads falsely normal in [[cond.carbon-monoxide-poisoning|carbon monoxide poisoning]].',
            'The pulse oximeter is one of the most useful monitors there is. Using it well means knowing exactly what it estimates and where it fails.',
          ],
        },
        {
          title: 'What the device does',
          body: [
            'The probe shines red and infrared light through a fingertip, earlobe or forehead. Oxygenated and deoxygenated hemoglobin absorb the two wavelengths differently.',
            'The device looks only at the pulsating part of the signal, which comes from arterial blood, and converts the absorption ratio to a saturation using a calibration curve built from healthy volunteers.',
            'The estimate is written SpO2 to separate it from the saturation measured in a blood sample ([[lab.sao2|SaO2]]).',
            'It gives two things: a number and a pulse waveform. The number is only as good as the waveform.',
            'Manufacturers generally state accuracy as within a few percentage points across roughly 70 to 100 percent, and accuracy worsens at lower saturations.',
          ],
        },
        {
          title: 'Reading it properly',
          body: [
            'Waveform first: a regular, well-formed pulse wave whose rate matches the heart rate makes the number believable.',
            'Always read the number with the inspired oxygen: 94 percent on room air and 94 percent on a non-rebreather mask describe very different lungs ([[dev.oxygen-masks|oxygen masks]]).',
            'The shape of the oxygen–hemoglobin curve matters ([[phys.oxygen-transport|oxygen transport]]). Saturation stays above about 90 percent until [[lab.pao2|PaO2]] falls to about 60 mmHg, then drops steeply.',
            'So a reading near 90 percent sits at the top of the steep part: a further small fall in oxygen pressure causes a large fall in saturation. A falling reading means the reserve has already been used.',
            'Readings lag behind events: after breathing stops, the saturation of a patient who was given oxygen first may stay normal for minutes.',
            'Targets belong to the patient. The British Thoracic Society guideline titrates [[drug.oxygen|oxygen]] to 94–98 percent for most acutely ill adults and 88–92 percent for those at risk of hypercapnic respiratory failure; local protocols may differ.',
          ],
        },
        {
          title: 'When it misleads',
          body: [
            'Poor perfusion (shock, cold, vasoconstrictor drugs, a blood pressure cuff inflated on the same arm): weak signal, delayed or absent readings.',
            'Motion and shivering create false pulses and erratic or falsely low values.',
            'Carbon monoxide: falsely normal. Methemoglobin: pulls the reading toward the mid-80s whatever the true value. Both need [[lab.co-oximetry|laboratory co-oximetry]].',
            'Skin pigmentation: studies show pulse oximeters overestimate saturation more often in people with darker skin, so low oxygen can be missed. Treat borderline readings with caution and confirm with a blood gas when it matters.',
            'Nail polish and artificial nails can reduce the signal; the effect is usually small, and turning the probe sideways or using another site avoids it.',
            'When the reading and the patient disagree, believe the patient and confirm with an [[panel.abg|arterial blood gas]].',
          ],
        },
        {
          title: 'What it never tells you',
          body: [
            'Misconception: "Good saturation means good breathing." The oximeter does not measure carbon dioxide. A patient on oxygen can hold a normal saturation while [[find.hypercapnia|carbon dioxide rises]] dangerously.',
            'Misconception: "100 percent means plenty of oxygen in the blood." Saturation is the fraction of hemoglobin carrying oxygen, not the amount of oxygen. A severely anemic patient can read 100 percent with a low oxygen content ([[lab.hemoglobin|hemoglobin]]).',
            'Misconception: "Higher is always better." The reading cannot go above 100 percent, so at the top it hides how high the oxygen pressure is, and unnecessarily high oxygen levels are avoided in most acutely ill adults.',
            'To watch ventilation, add [[proc.capnography|capnography]], the subject of the next lesson.',
          ],
        },
      ],
      activity: {
        id: 'tool.oxygen-delivery',
        prompt:
          'Pick a patient with a target of 94–98 percent and one with a target of 88–92 percent. For each, find the device that reaches the target with the least oxygen. Then ask yourself: what would you see on the oximeter if this patient stopped breathing adequately while on that device, and how soon?',
      },
      checks: [
        check(
          `${ASSESS}.pulse-oximetry.c1`, 'Assessment', 'safety', 2,
          'A sedated patient is receiving oxygen by mask after a procedure. The SpO2 is 98 percent with a good waveform, but the breaths look shallow and slow. What does the saturation tell you about ventilation?',
          [
            'Ventilation is adequate, because oxygenation is normal',
            'Ventilation is adequate as long as the waveform is good',
            'Nothing reliable: on oxygen the saturation can stay normal while carbon dioxide rises',
            'The reading must be a probe error and should be ignored',
          ],
          2,
          'Pulse oximetry does not measure carbon dioxide. Supplemental oxygen can keep the saturation normal while hypoventilation worsens, so a normal reading on oxygen does not prove adequate ventilation. The good waveform makes the number believable as a saturation, nothing more. Watch the patient and use capnography.',
          ['proc.pulse-oximetry', 'proc.capnography', 'find.hypercapnia'], [WEST, BTS_O2],
        ),
        check(
          `${ASSESS}.pulse-oximetry.c2`, 'Assessment', 'interpretation', 2,
          'A shivering patient with cold hands shows an SpO2 of 82 percent. The displayed pulse rate is 148, but the ECG monitor shows a heart rate of 92. The patient is pink, talking and comfortable. What is the best next step?',
          [
            'Start high-flow oxygen immediately and call for help',
            'Recheck with a good waveform: warm the hand or change site, since the pulse rate mismatch shows the signal is unreliable',
            'Accept the reading, since oximeters are accurate to within a few percent',
            'Remove the oximeter, since it cannot work in cold patients',
          ],
          1,
          'A displayed pulse rate that does not match the heart rate means the device is reading motion or noise, not arterial pulsation. Fix the signal first, then act on the number, and keep looking at the patient. The quoted accuracy applies only to a good signal. If the patient looked unwell, treating while rechecking would be right.',
          ['proc.pulse-oximetry'], [WEST, BTS_O2],
        ),
        check(
          `${ASSESS}.pulse-oximetry.c3`, 'Assessment', 'interpretation', 2,
          'A cyanosed patient reads 85 percent on room air. On high-concentration oxygen the reading stays at 85 percent, and an arterial sample shows a high PaO2. Which explanation fits best?',
          [
            'Severe pneumonia with shunt',
            'Carbon monoxide poisoning',
            'Anemia',
            'An abnormal hemoglobin such as methemoglobin, which needs co-oximetry to measure',
          ],
          3,
          'A reading fixed in the mid-80s that does not improve with oxygen despite a high PaO2 suggests methemoglobin, which co-oximetry measures directly. Carbon monoxide is the tempting alternative, but it makes the oximeter read falsely normal, not low. Shunt would give a low PaO2; anemia does not lower saturation.',
          ['lab.co-oximetry', 'proc.pulse-oximetry', 'lab.sao2'], [TIETZ, WEST],
        ),
      ],
      summary: [
        'SpO2 estimates the fraction of arterial hemoglobin carrying oxygen; check the waveform and the inspired oxygen before trusting it.',
        'It does not measure carbon dioxide or oxygen content, and it lags behind events.',
        'Carbon monoxide reads falsely normal, methemoglobin reads near 85 percent, and poor perfusion, motion and darker skin all reduce accuracy.',
        'When the number and the patient disagree, believe the patient and confirm with a blood gas.',
      ],
    },

    // ───────────────────────────── 4. Capnography ─────────────────────────────
    {
      id: `${ASSESS}.capnography`,
      title: 'Capnography: the waveform and what it tells you',
      objectives: [
        'Name the three body functions that must work for carbon dioxide to appear in exhaled breath.',
        'Describe the phases of a normal capnogram and what each represents.',
        'Interpret common abnormal patterns: a shark-fin shape, a raised baseline, a sudden fall to zero and a sudden fall to a low value.',
        'Explain why end-tidal carbon dioxide can differ from the arterial value.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Thirty seconds ahead of the oximeter',
          body: [
            'A patient receives sedation for a procedure, with oxygen by nasal cannula. The saturation holds at 98 percent. On the capnograph the regular waves become smaller, further apart, and then stop.',
            'The capnograph has shown apnea at once. The oximeter, on oxygen, may not fall for some time. [[proc.capnography|Capnography]] detects hypoventilation and apnea earlier than [[proc.pulse-oximetry|pulse oximetry]], particularly in patients receiving oxygen.',
            'Oximetry watches oxygenation. Capnography watches ventilation, and more: it is a breath-by-breath report on the airway, the lungs and the circulation.',
          ],
        },
        {
          title: 'Three things must work',
          body: [
            'For carbon dioxide to appear in the breath, cells must produce it (metabolism), blood must carry it to the lungs (circulation), and [[phys.ventilation|ventilation]] must clear it.',
            'So a change in the reading has three families of cause. A falling value may mean over-ventilation, but it may also mean that less blood is reaching the lungs.',
            'The highest value at the end of expiration is the end-tidal carbon dioxide. A usual range is about 35 to 45 mmHg, and in healthy lungs it sits a few mmHg below the arterial value ([[lab.paco2|PaCO2]]).',
            'Read the waveform, not only the number: its shape shows obstruction, rebreathing, leaks and apnea as they happen.',
          ],
        },
        {
          title: 'The normal waveform, phase by phase',
          body: [
            'Phase I, the flat baseline at zero: the start of expiration. This gas comes from the conducting airways ([[phys.dead-space|anatomical dead space]]) and contains no carbon dioxide.',
            'Phase II, the steep upstroke: alveolar gas arriving and mixing with the last of the dead-space gas.',
            'Phase III, the alveolar plateau: gas from the [[anat.alveoli|air sacs]], rising gently to the end-tidal point at its end.',
            'Phase 0, the sharp downstroke: inspiration of fresh gas, returning the trace to zero.',
            'A normal capnogram is therefore a row of near-rectangles standing on a zero baseline. Describe any abnormal trace by which side of the rectangle has changed.',
          ],
        },
        {
          title: 'Reading abnormal shapes',
          body: [
            'A slanted upstroke that runs into a sloping plateau (the "shark fin"): slow, uneven emptying through narrowed airways, as in bronchospasm from [[cond.asthma|asthma]] or [[cond.copd|COPD]], or a kinked tube.',
            'A baseline that does not return to zero: the patient is rebreathing exhaled gas (an exhausted absorber, a faulty valve, too little fresh gas flow).',
            'High values with a normal shape: hypoventilation, or increased production such as fever or shivering. Low values with a normal shape: hyperventilation, or low blood flow to the lungs.',
            'A sudden fall to zero: no gas is reaching the sensor. Think disconnection, a dislodged or blocked tube, or apnea, and look at the patient and the circuit at once.',
            'A sudden fall to a low but non-zero value: a leak, a large embolism ([[pulmonary-embolism|pulmonary embolism]]) or a collapse in cardiac output.',
            'During resuscitation the trace is a guide to the quality of chest compressions, and an abrupt sustained rise suggests return of circulation.',
          ],
        },
        {
          title: 'Limits and misconceptions',
          body: [
            'Misconception: "End-tidal carbon dioxide equals the arterial value." It underestimates PaCO2 when dead space is increased: pulmonary embolism, low cardiac output, severe lung disease. The gap can be large and can change.',
            'Assuming the two are equal in lung disease can hide a serious [[find.respiratory-acidosis|respiratory acidosis]]. A [[panel.abg|blood gas]] establishes the gap.',
            'Misconception: "A very low reading after intubation always means the tube is in the wrong place." In cardiac arrest or profound shock little carbon dioxide reaches the lungs, so a correctly placed tube may show a very low reading.',
            'Misconception: "The number is enough." Nasal sampling under-reads in mouth breathers, with high oxygen flows and with shallow breaths, and sampling lines block with water. A number without its waveform is easily misread.',
            'Waveform capnography is the standard way to confirm and keep monitoring a breathing tube after [[proc.endotracheal-intubation|intubation]], together with clinical checks.',
          ],
        },
      ],
      activity: {
        id: 'proc.capnography',
        prompt:
          'Read "How it works and how to read it". Then sketch from memory four traces on one time axis: normal, a shark fin, a baseline that does not return to zero, and a sudden fall to zero. Under each write the first thing you would check at the bedside.',
      },
      checks: [
        check(
          `${ASSESS}.capnography.c1`, 'Assessment', 'interpretation', 2,
          'A ventilated patient has had a normal, stable capnogram. The end-tidal value suddenly falls from 38 to 14 mmHg; the waveform is smaller but its shape is kept, and the ventilator settings are unchanged. Which explanation must be considered first?',
          [
            'The patient has started to over-breathe from anxiety',
            'A sudden fall in blood flow to the lungs, such as a collapse in cardiac output or a large embolism, or a leak',
            'Bronchospasm',
            'The carbon dioxide absorber is exhausted',
          ],
          1,
          'A sudden fall to a low but non-zero value with unchanged ventilation suggests that less carbon dioxide is reaching the lungs (low cardiac output, a large embolism) or that gas is leaking. Check the pulse, blood pressure and circuit. Bronchospasm changes the shape to a shark fin, and an exhausted absorber raises the baseline.',
          ['proc.capnography', 'pulmonary-embolism', 'phys.dead-space'], [WEST],
        ),
        check(
          `${ASSESS}.capnography.c2`, 'Assessment', 'interpretation', 1,
          'The capnogram of a wheezy patient shows a slow, slanted upstroke that merges into a steadily rising plateau, with no flat top. What does this shape mean?',
          [
            'Slow, uneven emptying of the lungs through narrowed airways',
            'Rebreathing of exhaled gas',
            'Apnea',
            'Low blood flow to the lungs',
          ],
          0,
          'The "shark fin" comes from lung units emptying at different speeds through narrowed airways, so carbon dioxide keeps rising through expiration. Rebreathing is the tempting alternative, but it shows as a baseline that fails to return to zero, with the shape of the upstroke kept.',
          ['proc.capnography', 'cond.asthma', 'cond.copd'], [WEST],
        ),
        check(
          `${ASSESS}.capnography.c3`, 'Assessment', 'interpretation', 3,
          'A patient with severe COPD has an end-tidal carbon dioxide of 44 mmHg. An arterial gas taken at the same time shows a PaCO2 of 62 mmHg. What is the best explanation?',
          [
            'The blood gas sample must have been venous',
            'The capnograph is faulty and should be replaced',
            'The two values always differ by about this much',
            'Increased dead space is widening the gap, so the end-tidal value underestimates the arterial value',
          ],
          3,
          'In severe lung disease, poorly perfused lung units dilute the exhaled carbon dioxide, so the end-tidal value can sit well below PaCO2. In healthy lungs the gap is only a few mmHg, which is why "they always differ this much" is wrong. Trend the capnogram, but use the gas for the true value.',
          ['proc.capnography', 'phys.dead-space', 'lab.paco2'], [WEST, TIETZ],
        ),
      ],
      summary: [
        'Exhaled carbon dioxide needs metabolism, circulation and ventilation; a change in the trace can come from any of the three.',
        'Normal traces are near-rectangles on a zero baseline: baseline, upstroke, plateau, downstroke.',
        'Shark fin means narrowed airways; a raised baseline means rebreathing; a sudden fall means check the patient, the tube and the circulation now.',
        'End-tidal carbon dioxide underestimates the arterial value when dead space is increased.',
      ],
    },

    // ───────────────────────────── 5. Peak flow and spirometry ─────────────────────────────
    {
      id: `${ASSESS}.peak-flow-and-spirometry`,
      title: 'Peak flow and spirometry at the bedside',
      objectives: [
        'Explain what peak expiratory flow measures and interpret a reading against a personal best.',
        'Define FEV1, FVC and their ratio, and read a spirometry result in three steps.',
        'Distinguish an obstructive pattern from a pattern that suggests restriction, and say what spirometry cannot confirm.',
        'State when a forced-breathing test should not be attempted.',
      ],
      minutes: 13,
      sections: [
        {
          title: '"I feel fine"',
          body: [
            'A woman with [[cond.asthma|asthma]] comes for a routine review and says she feels fine. Her best [[proc.peak-flow|peak flow]] is 420 L/min. Today the best of three blows is 230 L/min, about 55 percent of her best.',
            'Some people perceive their own airway narrowing poorly. A simple measurement shows what the patient cannot feel and what the stethoscope may not reveal.',
            'Two tests measure how fast air leaves the lungs: the hand-held peak flow meter, and [[proc.spirometry|spirometry]]. They answer different questions and belong in different settings.',
          ],
        },
        {
          title: 'Peak flow: one fast blow',
          body: [
            'Peak expiratory flow is the fastest flow reached in the first fraction of a second of a hard blow from full lungs, in liters per minute. It reflects the caliber of the large and medium airways.',
            'Technique: upright, marker at zero, full breath in, lips sealed around the mouthpiece, then blow as hard and fast as possible. Record the best of three.',
            'Compare with the patient’s own personal best, or failing that with a predicted value. Normal values vary widely between people and meters, so readings from different devices are not interchangeable.',
            'Action plans commonly use zones: around 80 percent or more of best (well controlled), about 50 to 80 percent (caution), below about 50 percent (seek urgent help). Individual plans set the numbers.',
            'In an acute attack, guidelines use a peak flow of about 50 percent or less of best or predicted as one marker of a severe exacerbation, alongside speech, respiratory rate, heart rate and saturation.',
            'A rise after a bronchodilator such as [[albuterol|albuterol]] supports reversible obstruction; failure to improve signals the need to escalate.',
          ],
        },
        {
          title: 'Spirometry: how much and how fast',
          body: [
            'The patient breathes in fully, then blasts the air out as hard and as long as possible. FVC (forced vital capacity) is the total volume blown out; FEV1 is the volume blown out in the first second.',
            'Their ratio, FEV1/FVC, is the fraction of the breath that leaves in one second. Results are compared with predicted values for age, height and sex and with a lower limit of normal.',
            'Step 1, quality: at least three acceptable blows with a sharp start, no cough in the first second and expiration continued to a plateau. A poor test gives misleading numbers.',
            'Step 2, the ratio: a reduced ratio means obstruction, because narrowed airways slow emptying. Step 3, the FVC: a reduced FVC with a normal or high ratio suggests restriction.',
            'Spirometry cannot measure the air left in the lungs after a full breath out, so it cannot measure total lung capacity ([[phys.lung-volumes|lung volumes]]). Restriction is confirmed only by full lung function tests.',
            'Guidelines differ on the cut-off for the ratio: technical standards favor the lower limit of normal, while the [[cond.copd|COPD]] strategy document uses a fixed post-bronchodilator ratio below 0.70, which can over-diagnose in older adults.',
          ],
        },
        {
          title: 'Two worked results',
          body: [
            'Result A: FEV1 1.6 L (50 percent of predicted), FVC 3.2 L. Ratio 1.6 / 3.2 = 0.50. The ratio is clearly reduced: an obstructive pattern, with FEV1 percent of predicted grading its severity.',
            'After a bronchodilator, FEV1 rises to 1.9 L: a gain of 300 mL, or about 19 percent of the baseline. That meets the commonly used definition of reversibility (at least 12 percent and 200 mL); newer standards express the change relative to predicted.',
            'Result B: FEV1 2.0 L, FVC 2.4 L (60 percent of predicted). Ratio 2.0 / 2.4 = 0.83. The ratio is normal and the FVC is low: this suggests restriction (small or stiff lungs, weak muscles, chest wall disease) and needs lung volumes to confirm.',
            'The flow–volume loop adds shape: a scooped-out expiratory limb in obstruction and a tall, narrow loop in restriction. See both in the [[tool.spirometry-lab|spirometry lab]].',
          ],
        },
        {
          title: 'Limits, safety and misconceptions',
          body: [
            'Misconception: "Normal spirometry rules out asthma." Asthma varies; a normal test between attacks does not exclude it.',
            'Misconception: "A low FVC means restriction." In obstruction a low FVC may reflect trapped air, not a second process. Look at the ratio first.',
            'Misconception: "A reasonable peak flow means the patient is safe." Peak flow depends on effort and never replaces the overall assessment: a fair reading in a tiring patient or one with [[find.hypercapnia|rising carbon dioxide]] is not reassuring.',
            'Do not delay treatment to obtain a reading in a patient who is too breathless to speak, exhausted or deteriorating. Spirometry is a test for stable patients, not for emergencies.',
            'Forced blowing raises pressure in the chest, abdomen, head and eyes. Relative contraindications include a recent [[cond.pneumothorax|pneumothorax]], recent eye, chest or abdominal surgery and an unstable heart or circulation ([[proc.spirometry#contraindications|full list]]).',
          ],
        },
      ],
      activity: {
        id: 'tool.spirometry-lab',
        prompt:
          'Display the normal, obstructed and restricted lungs in turn. For each, read off FEV1, FVC and the ratio, and describe the shape of the expiratory limb of the flow–volume loop in words. Which single number separates obstruction from restriction, and which pattern still needs another test to confirm?',
      },
      checks: [
        check(
          `${ASSESS}.peak-flow-and-spirometry.c1`, 'Assessment', 'interpretation', 2,
          'Spirometry of good quality shows FEV1 1.5 L (48 percent of predicted) and FVC 3.3 L (85 percent of predicted). How should this be read?',
          [
            'A restrictive pattern, because FEV1 is low',
            'A normal test, because FVC is near normal',
            'An obstructive pattern: the ratio is about 0.45, far below normal',
            'An uninterpretable test, because FEV1 and FVC disagree',
          ],
          2,
          'FEV1/FVC = 1.5 / 3.3 ≈ 0.45: the lungs hold a near-normal volume but empty slowly, which is obstruction. A low FEV1 alone tempts toward "restriction", but in restriction FEV1 and FVC fall together and the ratio stays normal or high.',
          ['proc.spirometry', 'tool.spirometry-lab', 'cond.copd'], [SPIRO, GOLD],
        ),
        check(
          `${ASSESS}.peak-flow-and-spirometry.c2`, 'Assessment', 'decision', 2,
          'A man with a severe asthma attack cannot finish a sentence and is using his neck muscles. A colleague suggests getting a peak flow reading before starting treatment "for the record". What is the right response?',
          [
            'Agree: treatment cannot be judged without a baseline',
            'Treat first: a reading must not delay treatment in a patient too breathless to speak',
            'Arrange spirometry instead, because it is more accurate',
            'Wait until he can lie flat, then measure',
          ],
          1,
          'Peak flow supports the assessment of severity when the patient can perform it, but treatment is not delayed to obtain one in a patient who is too breathless to speak, exhausted or deteriorating. A baseline is useful, which makes the first option tempting, but severity is already clear from speech and effort. Spirometry is not an emergency test.',
          ['proc.peak-flow', 'cond.asthma'], [GINA],
        ),
        check(
          `${ASSESS}.peak-flow-and-spirometry.c3`, 'Assessment', 'interpretation', 2,
          'A good-quality test shows FEV1 1.9 L, FVC 2.3 L (58 percent of predicted) and a ratio of 0.83. What is the most accurate statement?',
          [
            'The pattern suggests restriction, which needs measurement of total lung capacity to confirm',
            'Restriction is confirmed',
            'This is airflow obstruction',
            'The test is normal because the ratio is normal',
          ],
          0,
          'A low FVC with a normal or high ratio suggests restriction, but spirometry cannot measure the air left after a full breath out, so it cannot confirm small lungs: total lung capacity must be measured. "Restriction is confirmed" overstates what the test can show.',
          ['proc.spirometry', 'phys.lung-volumes', 'cond.interstitial-lung-disease'], [SPIRO, WEST],
        ),
      ],
      summary: [
        'Peak flow is one fast blow, best of three, compared with the patient’s personal best; it never replaces looking at the patient.',
        'Spirometry: check quality, then the FEV1/FVC ratio (low means obstruction), then the FVC (low with a normal ratio suggests restriction).',
        'Restriction needs lung volumes to confirm; a normal test does not exclude asthma.',
        'Forced-breathing tests are for patients who can perform them safely, never a reason to delay emergency treatment.',
      ],
    },

    // ───────────────────────────── 6. Imaging ─────────────────────────────
    {
      id: `${ASSESS}.chest-imaging`,
      title: 'Chest imaging basics: X-ray, ultrasound and CT',
      objectives: [
        'Apply a fixed order to reading a chest X-ray, starting with the patient details and image quality.',
        'Describe in words the X-ray appearance of consolidation, pleural effusion, pneumothorax and pulmonary edema.',
        'Explain what lung ultrasound and chest CT add, and what each costs.',
        'Recognize when imaging must not delay treatment.',
      ],
      minutes: 14,
      sections: [
        {
          title: 'The film that looked clear',
          body: [
            'After a road crash a patient lies flat on a trolley, breathless, with reduced breath sounds on the left. The portable [[proc.chest-radiography|chest X-ray]] is reported at the bedside as showing no pneumothorax.',
            'A trained clinician places an ultrasound probe on the front of the left chest: there is no sliding at the pleural line, and further out to the side a point where sliding lung meets non-sliding pleura. That finding confirms a [[cond.pneumothorax|pneumothorax]].',
            'The X-ray was not wrong; it was limited. In a patient lying flat, air collects at the front and base of the chest, where a single front-to-back picture shows it poorly.',
            'Every image answers some questions well and others badly. This lesson teaches the approach and the vocabulary, described in words. Skill in reading images comes only from supervised review of many examples.',
          ],
        },
        {
          title: 'How the X-ray picture forms',
          body: [
            'X-rays pass easily through air (black on the image), are partly absorbed by soft tissue and fluid (gray) and are largely blocked by bone and metal (white).',
            'The standard view is taken standing, at full inspiration, with the beam passing back to front (PA). A portable bedside view passes front to back (AP); it magnifies the heart and is harder to interpret.',
            'The image is a flat shadow of a three-dimensional chest: structures overlap, and disease can hide behind the heart, below the dome of the [[anat.diaphragm|diaphragm]] and at the apices.',
            'Disease shows as areas whiter than expected (fluid, consolidation, collapse, masses) or blacker than expected (air where it should not be, over-inflated lung).',
          ],
        },
        {
          title: 'A fixed order for every film',
          body: [
            'Basics first: right patient, date, and which view (PA or AP, erect or supine). Compare with earlier images whenever they exist.',
            'Quality: rotation (the inner ends of the collarbones equally spaced from the spine), inspiration (enough ribs visible above the diaphragm) and exposure (the spine just visible behind the heart).',
            'Then one order, every time. A common one: airway (is the [[anat.trachea|trachea]] central?), breathing (both lungs and the [[anat.pleura|pleural]] edges), cardiac outline and [[anat.mediastinum|mediastinum]], diaphragm and the angles beside it, then everything else: bones, soft tissue, tubes and lines.',
            'Finish with the review areas where disease hides: the apices, behind the heart, below the diaphragm and around the roots of the lungs.',
            'The order matters more than which order: its purpose is that an obvious finding does not stop you looking for a second one.',
          ],
        },
        {
          title: 'Four patterns in words',
          body: [
            'Consolidation: patchy or lobar whiteness, sometimes with dark branching airways visible inside it (air bronchograms), as in [[cond.pneumonia|pneumonia]].',
            '[[cond.pleural-effusion|Pleural effusion]]: on an erect film, whiteness at the base with a curved upper edge and loss of the sharp angle beside the diaphragm. Lying flat, the fluid layers behind the lung as a haze.',
            'Pneumothorax: a thin pleural line with no lung markings beyond it, best seen at the apex on an erect film and easily missed on a supine one.',
            '[[cond.pulmonary-edema|Pulmonary edema]]: an enlarged heart outline, haze spreading from the centers, fluid in the fissures and fine lines at the edges. [[cond.ards|ARDS]] gives widespread whiteness on both sides, often with a normal heart size.',
            'These are descriptions of typical appearances, not rules: early pneumonia and small pneumothoraces may not be visible at all.',
          ],
        },
        {
          title: 'What ultrasound and CT add',
          body: [
            '[[proc.lung-ultrasound|Lung ultrasound]] reads artifacts, not pictures of lung. Sliding at the pleural line shows the two pleural layers are in contact, which rules out pneumothorax at that spot.',
            'Horizontal repeating lines (A-lines) are the echo of air. Bright vertical lines from the pleura to the bottom of the screen (B-lines), several in each view on both sides, indicate fluid or thickening in the lung tissue.',
            'Fluid appears as a dark space above the diaphragm, and ultrasound guides drainage ([[proc.thoracentesis|thoracentesis]]). It is done at the bedside, repeated freely and uses no radiation, but it sees only disease that reaches the lung surface and depends on the operator.',
            '[[proc.chest-ct|Chest CT]] builds cross-sectional slices, removing the overlap of the plain film. With contrast timed to the pulmonary arteries it is the usual test for suspected [[pulmonary-embolism|pulmonary embolism]]; with thin slices it shows fine lung structure.',
            'CT costs more: a radiation dose many times that of a chest X-ray, possible contrast reactions and kidney concerns, and a journey away from the resuscitation area. An unstable patient is stabilized first.',
          ],
        },
        {
          title: 'Misconceptions',
          body: [
            'Misconception: "A normal chest X-ray rules out pulmonary embolism." The film is often normal in embolism; its role there is to look for other causes.',
            'Misconception: "No lung sliding means pneumothorax." Absent sliding also occurs with a tube in one main bronchus, pleural adhesions, apnea and dense consolidation. The meeting point of sliding and non-sliding lung is the confirming sign.',
            'Misconception: "B-lines mean heart failure." They also appear in ARDS, pneumonia, contusion and fibrosis; the distribution and the clinical picture separate them.',
            'Misconception: "Get the film first." A clinically obvious [[cond.tension-pneumothorax|tension pneumothorax]] is treated before imaging.',
            'The formal report comes from a radiologist. Bedside reading by the treating team looks for urgent findings and is always combined with the examination.',
          ],
        },
      ],
      activity: {
        id: 'proc.chest-radiography',
        prompt:
          'Read "How it works and how to read it". Close the page and write your own fixed order for a chest X-ray on one line, beginning with the patient details and quality checks. Then describe in one sentence each how an effusion and a pneumothorax would look different on a supine film compared with an erect one.',
      },
      checks: [
        check(
          `${ASSESS}.chest-imaging.c1`, 'Assessment', 'interpretation', 2,
          'A portable X-ray taken with the patient lying flat shows a faint, even haze over the whole right lung with lung markings still visible through it. The left lung looks normal. Which explanation should be considered?',
          [
            'A large pneumothorax on the right',
            'Over-inflation of the right lung',
            'A pleural effusion layering behind the lung',
            'A normal supine film',
          ],
          2,
          'Lying flat, pleural fluid spreads out behind the lung and shows as a haze, not as the curved-topped whiteness at the base seen on an erect film. A pneumothorax would make the side blacker, with no markings beyond a pleural line. Ultrasound confirms fluid quickly at the bedside.',
          ['proc.chest-radiography', 'cond.pleural-effusion', 'proc.lung-ultrasound'], [WEST],
        ),
        check(
          `${ASSESS}.chest-imaging.c2`, 'Assessment', 'interpretation', 3,
          'After intubation, ultrasound shows no lung sliding on the left and normal sliding on the right. No point where sliding meets non-sliding lung is found. Before diagnosing a left pneumothorax, which alternative must be checked?',
          [
            'A left pleural effusion',
            'Pulmonary edema',
            'Emphysema of the right lung',
            'The breathing tube lying in the right main bronchus, so the left lung is not ventilating',
          ],
          3,
          'Sliding needs the lung to move. If the tube is in the right main bronchus, the left lung is not ventilated and does not slide, which mimics pneumothorax. Absent sliding is not specific; a lung point would confirm pneumothorax. An effusion is seen directly as a dark space and is not inferred from absent sliding.',
          ['proc.lung-ultrasound', 'proc.endotracheal-intubation', 'cond.pneumothorax'], [WEST],
        ),
        check(
          `${ASSESS}.chest-imaging.c3`, 'Assessment', 'recall', 1,
          'When reading a chest X-ray, what is the main purpose of checking for rotation, inspiration and exposure before looking at the lungs?',
          [
            'A poor-quality image can create false abnormalities or hide real ones',
            'It is needed to calculate the radiation dose',
            'It identifies the patient',
            'It replaces the need to compare with earlier images',
          ],
          0,
          'A rotated, poorly inspired or badly exposed film can make normal lungs look diseased or hide disease, so quality is judged before findings. Identifying the patient is a separate first check, and earlier images are still compared whenever they exist.',
          ['proc.chest-radiography'], [WEST],
        ),
      ],
      summary: [
        'Read every chest X-ray in the same order: details, quality, then airway, breathing, cardiac outline, diaphragm, everything else and the review areas.',
        'Whiter than expected means fluid, consolidation or collapse; blacker means air where it should not be. Supine films under-show effusions and pneumothoraces.',
        'Ultrasound is fast, repeatable and good for pleural air and fluid; CT gives cross-sections at the cost of radiation, contrast and transport.',
        'No image replaces the examination, and none should delay treatment of an obvious emergency.',
      ],
    },
  ],
  sources: [WEST, OPENSTAX, TIETZ, BTS_O2, SPIRO, GINA, GOLD],
  review: 'draft',
};

const GASES_COURSE: ModuleCourse = {
  id: GASES,
  system: 'respiratory',
  title: 'Blood gases and acid–base',
  summary:
    'How to read a blood gas from the sample to the patient: what is measured, pH and the bicarbonate buffer, the four primary disorders, compensation, the anion gap and oxygenation, ending with a six-step method and three worked examples.',
  audience:
    'Students and clinicians who order, take or act on blood gases: nursing and medical students, paramedics, emergency and critical care nurses, respiratory therapists and physicians. Assumes the gas exchange course; uses only arithmetic.',
  level: 'core',
  prerequisites: ['respiratory.course.gas-exchange'],
  lessons: [
    // ───────────────────────────── 1. The sample ─────────────────────────────
    {
      id: `${GASES}.the-sample`,
      title: 'What a blood gas reports, and how the sample goes wrong',
      objectives: [
        'Separate the values a blood gas analyzer measures from those it calculates.',
        'Explain what a venous sample can and cannot replace.',
        'Predict the effect of an air bubble, a delay, excess heparin and accidental venous sampling on the result.',
        'State the information that must accompany every sample.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'An impossible result',
          body: [
            'A breathless patient on room air has a gas showing a [[lab.pao2|PaO2]] of 148 mmHg. The team is pleased. They should be suspicious.',
            'Breathing air at sea level, the oxygen pressure in the air sacs is only about 100 mmHg, and arterial blood cannot exceed it. Room air itself has an oxygen pressure of about 150 mmHg.',
            'The likeliest explanation is an air bubble left in the syringe: the sample has drifted toward the composition of air. The result describes the bubble, not the patient.',
            'A blood gas is only as good as the sample. Before interpreting any number, ask whether the sample could be believed: [[proc.arterial-blood-gas-sampling|arterial blood gas sampling]] covers the technique.',
          ],
        },
        {
          title: 'Measured and calculated',
          body: [
            'Three values are measured directly by electrodes: [[lab.ph|pH]], the carbon dioxide pressure ([[lab.paco2|PaCO2]]) and the oxygen pressure (PaO2).',
            '[[lab.bicarbonate|Bicarbonate]] on a gas is calculated from the measured pH and carbon dioxide pressure. It is not measured, so any error in those two passes into it.',
            '[[lab.base-excess|Base excess]] is also calculated; it summarizes the metabolic component. A negative value is often reported as a "base deficit".',
            'Saturation may be either. A calculated saturation is derived from the oxygen pressure assuming normal hemoglobin; a measured one comes from a co-oximeter that reads the hemoglobin forms directly ([[lab.sao2|oxygen saturation]]).',
            'Many analyzers also measure [[lab.lactate|lactate]], electrolytes and hemoglobin on the same sample ([[panel.abg|arterial blood gas panel]]).',
            'Illustrative adult arterial values at sea level: pH 7.35–7.45, PaCO2 35–45 mmHg, bicarbonate 22–26 mEq/L, PaO2 80–100 mmHg breathing air. Each laboratory reports its own intervals.',
          ],
        },
        {
          title: 'Arterial or venous?',
          body: [
            'Only arterial blood can judge oxygenation. A venous oxygen pressure (typically 30–50 mmHg) says nothing about lung function.',
            'For pH and bicarbonate, a [[panel.vbg|venous blood gas]] taken without a long tourniquet time is usually close enough in a patient who is not in shock. Venous pH is usually about 0.03–0.04 lower than arterial.',
            'Venous carbon dioxide pressure is higher than arterial by a variable amount. A normal venous value makes significant [[find.hypercapnia|hypercapnia]] unlikely, but a high one needs an arterial sample to confirm.',
            'Venous lactate is close enough for screening and trending, and for carboxyhemoglobin a venous sample is as good as an arterial one ([[lab.co-oximetry|co-oximetry]]).',
            'So the question decides the sample: oxygenation or an exact PaCO2 needs an artery; following a metabolic acidosis often does not.',
          ],
        },
        {
          title: 'Four ways the sample goes wrong',
          body: [
            'Air bubble: room air has an oxygen pressure of about 150 mmHg and almost no carbon dioxide. A bubble pulls the oxygen pressure toward 150 mmHg, lowers the carbon dioxide pressure and raises the pH. Expel bubbles at once and cap the syringe.',
            'Delay: blood cells keep using oxygen and making carbon dioxide and acid. With delay the oxygen pressure and pH fall and the carbon dioxide pressure and lactate rise, fastest when the white cell count is very high. Analyze promptly.',
            'Too much liquid heparin dilutes the sample and lowers the carbon dioxide pressure and the calculated bicarbonate. Poor mixing lets the sample clot.',
            'Accidental venous sampling: a dark, non-pulsatile sample with a low oxygen pressure and a normal [[proc.pulse-oximetry|pulse oximeter]] reading may be venous. Compare the saturations before interpreting the PaO2.',
            'Missing context: a PaO2 cannot be interpreted without the oxygen device and flow or inspired fraction. Record it, with the time and the temperature, on every sample.',
          ],
        },
        {
          title: 'Misconceptions',
          body: [
            'Misconception: "The bicarbonate on the gas is a second, independent measurement." It is arithmetic from pH and PaCO2. The chemistry panel measures total carbon dioxide instead, which reads about 1–2 mEq/L higher.',
            'Misconception: "A venous gas is worthless." It answers many acid–base questions well and spares an arterial puncture; it only fails for oxygenation and for an exact PaCO2.',
            'Misconception: "The machine printed it, so it is true." Handling errors are the commonest complication of blood gas sampling in practice. A result that does not fit the patient is rechecked, not explained away.',
            'Everything in the rest of this course assumes this first step has been done.',
          ],
        },
      ],
      activity: {
        id: 'proc.arterial-blood-gas-sampling',
        prompt:
          'Read "How it works". Then make a four-row table from memory: air bubble, delay, excess heparin, venous sample. For each, write which way PaO2, PaCO2 and pH move. Check your table against the page and against the pre-analytical notes on the pH page.',
      },
      checks: [
        check(
          `${GASES}.the-sample.c1`, 'Blood gases and acid–base', 'interpretation', 2,
          'A gas from a patient breathing room air shows pH 7.47, PaCO2 31 mmHg and PaO2 139 mmHg. The patient is breathing 16 times a minute and the pulse oximeter reads 96 percent. What is the most likely explanation?',
          [
            'Hyperventilation from anxiety',
            'The patient is secretly receiving oxygen',
            'A venous sample',
            'An air bubble in the syringe',
          ],
          3,
          'On room air at sea level arterial oxygen pressure cannot be near 140 mmHg; an air bubble pulls PO2 toward about 150 mmHg, lowers PCO2 and raises pH, which is exactly this pattern. Hyperventilation is tempting because of the low PaCO2 and high pH, but it cannot raise PaO2 this far and the rate is normal.',
          ['proc.arterial-blood-gas-sampling', 'lab.pao2', 'lab.ph'], [TIETZ, WEST],
        ),
        check(
          `${GASES}.the-sample.c2`, 'Blood gases and acid–base', 'interpretation', 2,
          'A sample sat at room temperature for well over an hour before it was analyzed. Compared with the true values, which changes are expected?',
          [
            'Lower PaO2 and pH, higher PaCO2 and lactate',
            'Higher PaO2 and pH, lower PaCO2',
            'No change, provided the syringe was capped',
            'Lower PaCO2 and lower bicarbonate only',
          ],
          0,
          'Blood cells keep metabolizing in the syringe: they consume oxygen and produce carbon dioxide and acid. A cap stops gas exchange with the air but not metabolism, which is why "no change if capped" is wrong. The second option describes an air bubble, and the last describes dilution by excess heparin.',
          ['proc.arterial-blood-gas-sampling', 'lab.lactate', 'lab.paco2'], [TIETZ],
        ),
        check(
          `${GASES}.the-sample.c3`, 'Blood gases and acid–base', 'decision', 1,
          'A young adult with known diabetes is being treated for ketoacidosis. Oxygen saturation is 99 percent on room air and breathing is unlabored. The team wants to follow the pH and bicarbonate over the next hours. Which sample is usually adequate?',
          [
            'Arterial samples only, because venous pH is meaningless',
            'Capillary glucose alone',
            'Venous blood gases',
            'No samples; the respiratory rate is enough',
          ],
          2,
          'Venous pH (usually about 0.03–0.04 lower than arterial) and bicarbonate are close enough to follow a metabolic acidosis in a patient who is not in shock, and they avoid repeated arterial punctures. Arterial blood is needed for oxygenation or an exact PaCO2, neither of which is the question here.',
          ['panel.vbg', 'lab.ph', 'lab.bicarbonate'], [TIETZ, DKA],
        ),
      ],
      summary: [
        'pH, PaCO2 and PaO2 are measured; bicarbonate, base excess and often saturation are calculated.',
        'Arterial blood is needed for oxygenation and an exact PaCO2; venous blood is often enough for pH, bicarbonate and lactate.',
        'Air bubbles, delay, excess heparin and venous sampling each distort the result in a predictable direction.',
        'A result that does not fit the patient is a reason to recheck the sample.',
      ],
    },

    // ───────────────────────────── 2. pH and the buffer ─────────────────────────────
    {
      id: `${GASES}.ph-and-buffer`,
      title: 'pH and the bicarbonate buffer',
      objectives: [
        'Explain why a small change in pH is a large change in hydrogen ion concentration.',
        'Use the bicarbonate buffer relationship to explain why pH depends on a ratio, not on either value alone.',
        'Check a set of blood gas values for internal consistency with a simple calculation.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'A small number that hides a doubling',
          body: [
            'A [[lab.ph|pH]] of 7.10 does not look far from 7.40. It is: the hydrogen ion concentration has doubled, from about 40 to about 80 nmol/L.',
            'pH is a logarithmic scale, so equal steps in pH are equal multiplications of acid. A fall of 0.3 doubles the hydrogen ion concentration; a fall of 1.0 multiplies it by ten.',
            'Proteins, enzymes and ion channels work properly only within a narrow range, which is why the body defends pH so closely ([[phys.acid-base-balance|acid–base balance]]).',
            'Words matter here. Acidemia and alkalemia describe the blood (pH below or above the reference range). Acidosis and alkalosis are the processes pushing it, and more than one can be present at once.',
          ],
        },
        {
          title: 'Three lines of defense',
          body: [
            'Buffers act immediately: chemicals that take up or release hydrogen ions. The main one in blood is the bicarbonate system; hemoglobin, other proteins and phosphate also contribute.',
            'The lungs act within minutes: the brainstem senses carbon dioxide and pH and adjusts ventilation, changing [[lab.paco2|PaCO2]] ([[phys.control-of-breathing|control of breathing]]).',
            'The kidneys act over hours to days: they reabsorb [[lab.bicarbonate|bicarbonate]], excrete hydrogen ions and so generate new bicarbonate.',
            'The scale of the task: metabolism produces on the order of 15,000 mmol of carbon dioxide a day, removed by the lungs, against roughly 1 mEq/kg of fixed acid a day, removed by the kidneys.',
          ],
        },
        {
          title: 'One equation, two controls',
          body: [
            'The bicarbonate buffer: carbon dioxide + water ⇌ carbonic acid ⇌ hydrogen ion + bicarbonate. More carbon dioxide pushes it to the right (more acid); more bicarbonate pushes it to the left (less acid) ([[phys.co2-transport|carbon dioxide transport]]).',
            'It is powerful because both ends are controlled: the lungs set carbon dioxide and the kidneys set bicarbonate.',
            'The Henderson–Hasselbalch equation states the result: pH = 6.1 + log10 ( bicarbonate / (0.03 × PaCO2) ). pH depends on the ratio of bicarbonate to dissolved carbon dioxide.',
            'Worked check: bicarbonate 24 and PaCO2 40 give 24 / (0.03 × 40) = 20, and log10 of 20 is about 1.3, so pH ≈ 7.40. A ratio of 20 to 1 means a pH of 7.40.',
            'This is why respiratory disorders begin with PaCO2 and metabolic disorders begin with bicarbonate: each is one arm of the ratio.',
          ],
        },
        {
          title: 'A bedside shortcut',
          body: [
            'The same relationship without logarithms: hydrogen ion concentration (nmol/L) ≈ 24 × PaCO2 / bicarbonate. Normal values give 24 × 40 / 24 = 40 nmol/L, which is pH 7.40.',
            'Approximate pairs worth knowing: 100 nmol/L is pH 7.00, 80 is 7.10, 63 is 7.20, 50 is 7.30, 40 is 7.40, 32 is 7.50 and 25 is 7.60.',
            'Raise carbon dioxide alone: PaCO2 60 with bicarbonate 24 gives 24 × 60 / 24 = 60 nmol/L, pH about 7.22.',
            'Lower bicarbonate alone: PaCO2 40 with bicarbonate 12 gives 24 × 40 / 12 = 80 nmol/L, pH about 7.10.',
            'Double both: PaCO2 80 with bicarbonate 48 gives 40 nmol/L again, pH 7.40. Both values are grossly abnormal and the pH is normal, because the ratio is unchanged.',
            'The shortcut is for checking that three reported numbers fit together and for building intuition. It is an approximation, used in this course to keep every example honest.',
          ],
        },
        {
          title: 'Misconceptions',
          body: [
            'Misconception: "A low bicarbonate means metabolic acidosis." Not by itself: the kidneys also lower bicarbonate to compensate for a long-standing low PaCO2. The pH and PaCO2 decide which it is.',
            'Misconception: "A normal pH means normal acid–base status." Two opposing disorders can cancel out, as the "double both" example shows. Always look at all three values.',
            'Misconception: "Acidosis and acidemia mean the same." A patient can have an acidosis (a process) with a normal or even high pH if an alkalosis is also present.',
            'Treat the cause, not the number: buffer therapy such as [[sodium-bicarbonate|sodium bicarbonate]] has specific indications set by local protocol.',
          ],
        },
      ],
      activity: {
        id: 'tool.abg-trainer',
        prompt:
          'Open the sandbox with normal values. Set PaCO2 to 60 and watch the pH; predict it first with 24 × PaCO2 / HCO3. Then raise HCO3 to 30 and watch the pH move back toward normal. Which of the two pictures is an acute problem and which is a chronic one? Finally double both values from normal and explain why the pH barely moves.',
      },
      checks: [
        check(
          `${GASES}.ph-and-buffer.c1`, 'Blood gases and acid–base', 'interpretation', 2,
          'A patient’s PaCO2 rises suddenly to 50 mmHg while the bicarbonate is still 24 mEq/L. Using hydrogen ion ≈ 24 × PaCO2 / bicarbonate, what pH is expected?',
          [
            'About 7.40',
            'About 7.30',
            'About 7.10',
            'About 7.50',
          ],
          1,
          '24 × 50 / 24 = 50 nmol/L, which corresponds to a pH of about 7.30. The pH has not stayed at 7.40 because the ratio of bicarbonate to carbon dioxide has fallen; a pH of 7.10 would need the hydrogen ion concentration to double to 80 nmol/L.',
          ['lab.ph', 'lab.paco2', 'phys.acid-base-balance'], [WEST, TIETZ],
        ),
        check(
          `${GASES}.ph-and-buffer.c2`, 'Blood gases and acid–base', 'interpretation', 2,
          'A handover note reads "pH 7.40, PaCO2 60 mmHg, bicarbonate 24 mEq/L". What should you conclude?',
          [
            'A fully compensated respiratory acidosis',
            'A normal gas, because the pH is normal',
            'The three values do not fit together; check the numbers against the original report',
            'A mixed respiratory acidosis and metabolic alkalosis',
          ],
          2,
          '24 × 60 / 24 = 60 nmol/L, a pH of about 7.22, not 7.40. An analyzer calculates bicarbonate from pH and PaCO2, so a genuine report is always self-consistent: a mismatch means a transcription error or values taken from different samples. A real compensated picture would show a raised bicarbonate, which this note does not.',
          ['lab.bicarbonate', 'lab.ph', 'panel.abg'], [TIETZ],
        ),
        check(
          `${GASES}.ph-and-buffer.c3`, 'Blood gases and acid–base', 'recall', 1,
          'Why is the bicarbonate buffer system so effective at controlling blood pH?',
          [
            'Both of its ends are regulated: the lungs set carbon dioxide and the kidneys set bicarbonate',
            'Bicarbonate is present at a higher concentration than any other substance in blood',
            'It works only inside red cells, where most acid is produced',
            'It removes hydrogen ions from the body permanently',
          ],
          0,
          'The system is "open": carbon dioxide is adjusted by ventilation within minutes and bicarbonate by the kidneys over days, so the ratio that sets pH can be restored. A buffer alone only holds hydrogen ions temporarily; removal from the body is the work of the lungs and kidneys.',
          ['phys.acid-base-balance', 'phys.co2-transport', 'lab.bicarbonate'], [WEST, OPENSTAX],
        ),
      ],
      summary: [
        'pH is logarithmic: a fall from 7.40 to 7.10 is a doubling of hydrogen ion concentration.',
        'pH depends on the ratio of bicarbonate (kidneys, days) to carbon dioxide (lungs, minutes).',
        'Hydrogen ion ≈ 24 × PaCO2 / bicarbonate is a quick check that three values fit together.',
        'A normal pH with abnormal PaCO2 and bicarbonate is not a normal gas.',
      ],
    },

    // ───────────────────────────── 3. Four disorders ─────────────────────────────
    {
      id: `${GASES}.four-disorders`,
      title: 'The four primary disorders',
      objectives: [
        'Name the primary disorder from a pH, a PaCO2 and a bicarbonate using two questions.',
        'Give the typical mechanism and two common causes for each of the four primary disorders.',
        'Explain why a low PaCO2 with a low pH is not a respiratory alkalosis.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Four gases, four patients',
          body: [
            'A man found drowsy after taking opioids. A student breathing fast and tingling after a panic. A patient with profuse diarrhea. A patient who has vomited for three days.',
            'Each has a different primary disorder, and each can be named from three numbers. The names are findings, not diagnoses: the next question is always why.',
            'This lesson gives the method and one clean example of each. Compensation, which complicates the picture, is the next lesson ([[phys.acid-base-balance|acid–base balance]]).',
          ],
        },
        {
          title: 'Two questions',
          body: [
            'Question 1: which way has the [[lab.ph|pH]] moved? Below about 7.35 is acidemia; above about 7.45 is alkalemia.',
            'Question 2: which value explains that direction? A high [[lab.paco2|PaCO2]] or a low [[lab.bicarbonate|bicarbonate]] explains acidemia. A low PaCO2 or a high bicarbonate explains alkalemia.',
            'If PaCO2 explains the pH, the primary disorder is respiratory. If bicarbonate explains it, the primary disorder is metabolic.',
            'The other value will usually have moved too, in the same direction as the first. That is compensation, and it never explains the pH: it only softens it.',
            'When the pH is in the normal range but the other two values are not, the two questions cannot be answered yet. The compensation rules of the next lesson are needed.',
          ],
        },
        {
          title: 'The respiratory pair',
          body: [
            '[[find.respiratory-acidosis|Respiratory acidosis]]: a primary rise in PaCO2 pushes pH down. The lungs are not removing carbon dioxide as fast as the body makes it.',
            'Example (the drowsy man): pH 7.26, PaCO2 60 mmHg, bicarbonate 26 mEq/L. Check: 24 × 60 / 26 ≈ 55 nmol/L, pH about 7.26.',
            'Causes fall into "won’t breathe" (depressed drive: [[cond.opioid-respiratory-depression|opioids]], sedatives) and "can’t breathe" (weak muscles, chest wall problems, or airway and lung disease such as [[cond.copd|COPD]]). Together: [[cond.hypercapnic-respiratory-failure|hypercapnic respiratory failure]].',
            '[[find.respiratory-alkalosis|Respiratory alkalosis]]: a primary fall in PaCO2 raises pH. More carbon dioxide is breathed off than is produced.',
            'Example (the tingling student): pH 7.54, PaCO2 25 mmHg, bicarbonate 21 mEq/L. Check: 24 × 25 / 21 ≈ 29 nmol/L, pH about 7.54.',
            'Causes: [[find.hypoxemia|hypoxemia]], pain, anxiety, sepsis, pregnancy, salicylates and [[pulmonary-embolism|pulmonary embolism]]. Anxiety is a diagnosis made after the others have been considered.',
          ],
        },
        {
          title: 'The metabolic pair',
          body: [
            '[[find.metabolic-acidosis|Metabolic acidosis]]: a primary fall in bicarbonate lowers pH. The body has gained acid, failed to excrete it, or lost bicarbonate.',
            'Example (the patient with diarrhea): pH 7.28, PaCO2 26 mmHg, bicarbonate 12 mEq/L. Check: 24 × 26 / 12 = 52 nmol/L, pH about 7.28.',
            'Causes are sorted by the [[lab.anion-gap|anion gap]], covered in a later lesson: added acids such as [[lab.lactate|lactate]] and [[lab.ketones|ketoacids]] on one list, bicarbonate loss such as diarrhea on the other.',
            '[[find.metabolic-alkalosis|Metabolic alkalosis]]: a primary rise in bicarbonate raises pH. It needs something that generates it and something that stops the kidneys from correcting it.',
            'Example (the vomiting patient): pH 7.49, PaCO2 48 mmHg, bicarbonate 36 mEq/L. Check: 24 × 48 / 36 = 32 nmol/L, pH about 7.49.',
            'Causes: loss of stomach acid from vomiting or suction, diuretics such as [[furosemide|furosemide]], and volume and potassium depletion.',
          ],
        },
        {
          title: 'Misconceptions',
          body: [
            'Misconception: "A low PaCO2 is a respiratory alkalosis." Only if the pH is high. In the diarrhea example PaCO2 is 26 mmHg but the pH is 7.28: the low PaCO2 is the lungs compensating for a metabolic acidosis.',
            'Misconception: "A high bicarbonate on the chemistry panel is a metabolic alkalosis." It may be the kidneys compensating for chronic carbon dioxide retention. Only a gas with the pH tells them apart.',
            'Misconception: "The gas gives the diagnosis." It gives a category. "Respiratory acidosis" is the start of the question "why has ventilation failed?", and the treatment is to improve ventilation, not to adjust the number.',
            'Potassium moves with pH: acidemia tends to shift [[lab.potassium|potassium]] out of cells and alkalemia into them, though the size of the effect varies with the cause.',
          ],
        },
      ],
      activity: {
        id: 'tool.abg-trainer',
        prompt:
          'Work through one case of each primary disorder. Before revealing each answer, say the two questions aloud: which way is the pH, and which value explains it? Then check the three numbers with 24 × PaCO2 / HCO3. Note every case where the "other" value has also moved, and in which direction.',
      },
      checks: [
        check(
          `${GASES}.four-disorders.c1`, 'Blood gases and acid–base', 'interpretation', 2,
          'A gas shows pH 7.32, PaCO2 28 mmHg and bicarbonate 14 mEq/L. What is the primary disorder?',
          [
            'Respiratory alkalosis, because the PaCO2 is low',
            'Respiratory acidosis',
            'Metabolic alkalosis',
            'Metabolic acidosis, with the low PaCO2 as compensation',
          ],
          3,
          'The pH is low, and only the low bicarbonate explains a low pH; a low PaCO2 would push pH up, so it cannot be the primary problem. It is the lungs compensating. Calling it respiratory alkalosis because of the PaCO2 is the common error: that name needs a high pH.',
          ['find.metabolic-acidosis', 'phys.respiratory-compensation', 'tool.abg-trainer'], [WEST, TIETZ],
        ),
        check(
          `${GASES}.four-disorders.c2`, 'Blood gases and acid–base', 'interpretation', 2,
          'A patient with several days of vomiting has pH 7.50, PaCO2 46 mmHg and bicarbonate 35 mEq/L. Which reading is correct?',
          [
            'Metabolic alkalosis; the slightly raised PaCO2 is the expected response',
            'Respiratory acidosis, because the PaCO2 is above 45 mmHg',
            'Respiratory alkalosis',
            'A normal gas for a dehydrated patient',
          ],
          0,
          'The pH is high and the high bicarbonate explains it: metabolic alkalosis from loss of stomach acid. Ventilation falls a little in response, so PaCO2 drifts up. A raised PaCO2 tempts toward "respiratory acidosis", but that would lower the pH, and this pH is high.',
          ['find.metabolic-alkalosis', 'lab.bicarbonate', 'phys.respiratory-compensation'], [WEST, TIETZ],
        ),
        check(
          `${GASES}.four-disorders.c3`, 'Blood gases and acid–base', 'decision', 2,
          'A drowsy patient who has received opioids has pH 7.23, PaCO2 66 mmHg and bicarbonate 27 mEq/L. What does this gas say needs correcting?',
          [
            'The bicarbonate, which is too high',
            'The ventilation: the acidemia comes from carbon dioxide that is not being breathed off',
            'The kidneys, which are failing to excrete acid',
            'Nothing yet; the bicarbonate shows the body is coping',
          ],
          1,
          'This is an acute respiratory acidosis: the PaCO2 is high and the bicarbonate has barely moved, so the problem is inadequate ventilation and its cause, managed per local protocol. The bicarbonate of 27 is the small immediate buffering response, not a sign of coping, and it is not the target.',
          ['find.respiratory-acidosis', 'cond.opioid-respiratory-depression', 'cond.hypercapnic-respiratory-failure'], [WEST],
        ),
      ],
      summary: [
        'Two questions name the primary disorder: which way is the pH, and which value explains it?',
        'High PaCO2 or low bicarbonate explains acidemia; low PaCO2 or high bicarbonate explains alkalemia.',
        'The value that moved "the wrong way to explain the pH" is compensation, not a second diagnosis.',
        'Each name is a finding with a list of causes; the patient supplies the cause.',
      ],
    },

    // ───────────────────────────── 4. Compensation ─────────────────────────────
    {
      id: `${GASES}.compensation`,
      title: 'Compensation and the taught rules',
      objectives: [
        'State the direction and time course of respiratory and renal compensation.',
        'Apply the commonly taught expected-value rules to decide whether a second disorder is present.',
        'Distinguish acute from chronic respiratory acidosis using the bicarbonate and pH.',
        'Recognize an inappropriately "normal" PaCO2 in a metabolic acidosis as a danger sign.',
      ],
      minutes: 15,
      sections: [
        {
          title: 'The most dangerous normal number',
          body: [
            'A patient with a severe metabolic acidosis has a bicarbonate of 10 mEq/L. The [[lab.paco2|PaCO2]] is 40 mmHg, and the printout marks it as normal.',
            'It is not normal for this patient. With a bicarbonate of 10 the lungs should have driven the PaCO2 down to the low 20s. A value of 40 means the patient is not ventilating enough: tired, sedated, or limited by lung disease.',
            'Check the arithmetic: 24 × 40 / 10 = 96 nmol/L, a pH of about 7.02. With the expected PaCO2 of 23 the pH would be about 7.26.',
            'Compensation rules exist for exactly this purpose: to show when a value that looks acceptable is wrong for the situation ([[phys.respiratory-compensation|respiratory and renal compensation]]).',
          ],
        },
        {
          title: 'Direction and timing',
          body: [
            'Compensation is the response of the system that is not at fault. Lungs answer metabolic disorders; kidneys answer respiratory disorders.',
            'Rule of direction: in a simple disorder PaCO2 and [[lab.bicarbonate|bicarbonate]] move the same way. If they move in opposite directions, more than one disorder is present.',
            'Compensation brings the pH back toward normal, not past it, and as a rule it is incomplete. A fully normal pH with clearly abnormal PaCO2 and bicarbonate suggests a mixed disorder.',
            'Timing: respiratory compensation begins within minutes and is fully developed in about 12–24 hours. Renal compensation has an immediate small buffering phase (acute) and then takes about 2–5 days (chronic).',
            'Compensation has a cost. Sustained high ventilation is muscular work, visible as [[find.kussmaul-breathing|Kussmaul breathing]], and it fails if the patient tires or is sedated.',
          ],
        },
        {
          title: 'The taught rules, as approximations',
          body: [
            'Metabolic acidosis (Winters formula): expected PaCO2 = (1.5 × bicarbonate) + 8, plus or minus 2 mmHg. There is a floor: PaCO2 rarely stays much below about 10–15 mmHg.',
            'Metabolic alkalosis: PaCO2 rises about 0.7 mmHg for each 1 mEq/L rise in bicarbonate, and seldom exceeds about 55 mmHg.',
            'Respiratory acidosis: bicarbonate rises about 1 mEq/L for each 10 mmHg rise in PaCO2 when acute, and about 3.5–4 mEq/L per 10 mmHg when chronic.',
            'Respiratory alkalosis: bicarbonate falls about 2 mEq/L for each 10 mmHg fall in PaCO2 when acute, and about 4–5 mEq/L per 10 mmHg when chronic.',
            'Starting points for the arithmetic: PaCO2 40 mmHg and bicarbonate 24 mEq/L.',
            'These are widely taught approximations for adults with otherwise normal lungs and kidneys. Sources differ slightly; they describe a typical response, not a diagnostic rule. A value well outside the expected range suggests a second disorder; a value just outside it does not prove one.',
          ],
        },
        {
          title: 'Worked examples',
          body: [
            'Metabolic acidosis, compensating: bicarbonate 10, so expected PaCO2 is 21–25 mmHg. Measured PaCO2 23, pH 7.26 (24 × 23 / 10 ≈ 55 nmol/L). One disorder, appropriate response.',
            'The same patient, tiring: PaCO2 now 34 mmHg, pH 7.09 (24 × 34 / 10 ≈ 82 nmol/L). PaCO2 is above the expected range: an added [[find.respiratory-acidosis|respiratory acidosis]], though 34 is "below normal". This is a warning of impending failure.',
            'PaCO2 60, acute: expected bicarbonate about 24 + 2 = 26. With 26 the pH is about 7.26. PaCO2 60, chronic: expected bicarbonate about 31–32. With 31 the pH is about 7.33.',
            'PaCO2 60 with bicarbonate 28 and pH 7.29 sits between the two: this fits an acute rise on top of chronic retention, or an acute problem a day or two old. The history decides.',
            'A normal pH that is not normal: pH 7.40, PaCO2 20 mmHg, bicarbonate 12 mEq/L (24 × 20 / 12 = 40 nmol/L). Compensation does not return pH to 7.40, so two primary disorders are present: a metabolic acidosis and a respiratory alkalosis.',
          ],
        },
        {
          title: 'What compensation tells you about the patient',
          body: [
            'A raised bicarbonate in a patient with [[cond.copd|COPD]] or obesity-related hypoventilation is the kidneys’ answer to chronic [[find.hypercapnia|hypercapnia]]: a clue to long-standing retention even before a gas is taken.',
            'In an exacerbation the pH tells how much of the PaCO2 rise is new: a low pH with a high bicarbonate means the kidneys have not had time to catch up ([[cond.hypercapnic-respiratory-failure|hypercapnic respiratory failure]]).',
            'Correcting a chronically high PaCO2 too quickly on a ventilator leaves the high bicarbonate unopposed and causes alkalemia. The target is the patient’s usual value, not 40 mmHg ([[proc.mechanical-ventilation|mechanical ventilation]]).',
            'In severe metabolic acidosis the high ventilation is protective. If such a patient is sedated and ventilated at ordinary settings, PaCO2 rises and pH can fall abruptly ([[rapid-sequence-intubation|rapid sequence intubation]]).',
            'A patient compensating by breathing hard who starts to slow down or becomes drowsy is failing, not settling.',
          ],
        },
        {
          title: 'Misconceptions',
          body: [
            'Misconception: "Compensation is a second disorder." It is a normal response. The gas is described as, for example, "metabolic acidosis with appropriate respiratory compensation", not as two diseases.',
            'Misconception: "Fully compensated means the pH is normal." Compensation is usually incomplete. A normal pH with two abnormal values should make you look for a mixed disorder.',
            'Misconception: "The rules are exact." They are rules of thumb with ranges. Use them to raise or lower suspicion, and repeat the gas when the picture does not fit the patient.',
            'Misconception: "A PaCO2 in the reference interval is fine." Normal is judged against what the PaCO2 should be for that bicarbonate, as the opening case shows.',
          ],
        },
      ],
      activity: {
        id: 'tool.abg-trainer',
        prompt:
          'In the sandbox set HCO3 to 10. Calculate the expected PaCO2 with Winters formula, set it, and note the pH. Now raise PaCO2 in steps to 40 and watch the pH fall: this is a tiring patient. Then set PaCO2 to 60 and compare the pH with HCO3 at 26 (acute) and at 31 (chronic).',
      },
      checks: [
        check(
          `${GASES}.compensation.c1`, 'Blood gases and acid–base', 'safety', 3,
          'A patient with a severe metabolic acidosis has pH 7.05, PaCO2 30 mmHg and bicarbonate 8 mEq/L, and is becoming drowsy. A colleague says the PaCO2 is "low, so the breathing is doing its job". What is the correct reading?',
          [
            'Agreed: a PaCO2 below 35 mmHg shows good compensation',
            'The PaCO2 is too low; there is an added respiratory alkalosis',
            'The PaCO2 is higher than expected (about 18–22 mmHg): ventilation is failing and this needs urgent escalation',
            'Compensation cannot be assessed when the pH is below 7.10',
          ],
          2,
          'Winters formula gives (1.5 × 8) + 8 = 20, plus or minus 2 mmHg. A measured 30 is well above that, so a respiratory acidosis has been added to the metabolic one: the patient is tiring. Judging the PaCO2 against the reference interval instead of the expected value is the trap. The numbers fit: 24 × 30 / 8 = 90 nmol/L, pH about 7.05.',
          ['phys.respiratory-compensation', 'find.metabolic-acidosis', 'find.respiratory-acidosis'], [WEST, TIETZ],
        ),
        check(
          `${GASES}.compensation.c2`, 'Blood gases and acid–base', 'interpretation', 2,
          'A patient with long-standing COPD, at their usual state in clinic, has pH 7.35, PaCO2 58 mmHg and bicarbonate 31 mEq/L. How is this best described?',
          [
            'Acute respiratory acidosis needing urgent ventilation',
            'Chronic respiratory acidosis with renal compensation',
            'Primary metabolic alkalosis',
            'A normal gas',
          ],
          1,
          'PaCO2 is 18 mmHg above 40; the chronic rule predicts a bicarbonate rise of about 6–7 mEq/L, to about 30–31, which is what is seen, and the pH is near normal. An acute rise to 58 would leave bicarbonate near 26 and pH near 7.27. A primary metabolic alkalosis would give a high pH, not one at the low end of normal.',
          ['find.respiratory-acidosis', 'cond.copd', 'phys.respiratory-compensation'], [WEST, GOLD],
        ),
        check(
          `${GASES}.compensation.c3`, 'Blood gases and acid–base', 'interpretation', 3,
          'A febrile, confused adult has pH 7.42, PaCO2 22 mmHg and bicarbonate 14 mEq/L. Which statement is correct?',
          [
            'The pH is normal, so there is no acid–base disorder',
            'A fully compensated metabolic acidosis',
            'A fully compensated respiratory alkalosis only',
            'Two primary disorders: a metabolic acidosis and a respiratory alkalosis',
          ],
          3,
          'For a bicarbonate of 14, Winters formula expects a PaCO2 of about 27–31 mmHg; 22 is lower, and compensation does not bring pH all the way back to normal. So a respiratory alkalosis accompanies a metabolic acidosis, a pattern seen for example in sepsis or salicylate poisoning. "Fully compensated" is tempting but describes something compensation does not usually achieve.',
          ['phys.respiratory-compensation', 'find.respiratory-alkalosis', 'find.metabolic-acidosis'], [WEST, TIETZ],
        ),
      ],
      summary: [
        'In a simple disorder PaCO2 and bicarbonate move the same way, and compensation never fully normalizes the pH.',
        'Winters formula and the acute and chronic respiratory rules are approximations for spotting a second disorder.',
        'A PaCO2 that is "normal" in a metabolic acidosis is too high: the patient is failing.',
        'A raised bicarbonate marks chronic carbon dioxide retention; the pH shows how much of a rise is new.',
      ],
    },

    // ───────────────────────────── 5. Anion gap ─────────────────────────────
    {
      id: `${GASES}.anion-gap`,
      title: 'The anion gap, and why albumin matters',
      objectives: [
        'Calculate the anion gap and explain what it estimates.',
        'Sort the causes of metabolic acidosis into high-gap and normal-gap groups.',
        'Correct the anion gap for a low albumin and explain why the correction matters in sick patients.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Same bicarbonate, different patients',
          body: [
            'Two patients have the same gas: pH 7.30, PaCO2 29 mmHg, bicarbonate 14 mEq/L. One has had diarrhea for a week. The other is cold, mottled and confused.',
            'The gas names the disorder ([[find.metabolic-acidosis|metabolic acidosis]] with appropriate compensation) but cannot tell the two apart. Three numbers from the chemistry panel can.',
            'First patient: sodium 138, chloride 114, bicarbonate 14. Second patient: sodium 138, chloride 100, bicarbonate 14. The difference is in the chloride, and the [[lab.anion-gap|anion gap]] makes it visible.',
          ],
        },
        {
          title: 'What the gap is',
          body: [
            'Anion gap = sodium − (chloride + bicarbonate). It is a calculation, not a measurement ([[lab.sodium|sodium]], [[lab.chloride|chloride]], [[lab.bicarbonate|bicarbonate]]).',
            'Blood is electrically neutral, so the "gap" is not a real shortage. It represents anions the panel does not measure: mostly albumin, with phosphate, sulfate and organic acids.',
            'A typical value is around 8–12 mEq/L when potassium is not in the formula, but it depends strongly on the analyzer. Use the reporting laboratory’s interval and, where known, the patient’s own earlier values.',
            'All three values must come from one sample. Do not mix a blood gas bicarbonate with electrolytes from another draw.',
            'First patient: 138 − (114 + 14) = 10, a normal gap. Second patient: 138 − (100 + 14) = 24, a high gap.',
          ],
        },
        {
          title: 'Two lists',
          body: [
            'High gap: an acid has been added that brings its own unmeasured anion. Bicarbonate falls and the gap rises.',
            'The high-gap list: lactic acidosis ([[lab.lactate|lactate]]: shock, sepsis, severe hypoxemia, seizures), ketoacidosis ([[lab.ketones|ketones]]: diabetic, alcoholic, starvation), kidney failure ([[lab.creatinine|creatinine]]), and poisons such as methanol, ethylene glycol and salicylate ([[lab.toxic-alcohols|toxic alcohols]], [[lab.salicylate-level|salicylate level]]).',
            'Normal gap: bicarbonate is lost or chloride is gained, and chloride rises to fill the space (a hyperchloremic acidosis).',
            'The normal-gap list: diarrhea and other bowel losses, some kidney tubule disorders, and large volumes of 0.9 percent saline.',
            'So the mottled patient needs a lactate at once, and the search for shock; the patient with diarrhea has an explanation already. The gap names a category, and the tests on each list name the cause.',
          ],
        },
        {
          title: 'Why albumin matters',
          body: [
            'Albumin is the main unmeasured anion, so it makes up most of the normal gap. When [[lab.albumin|albumin]] is low, the baseline gap is lower too.',
            'Correction: add about 2.5 mEq/L to the gap for each 1 g/dL that albumin is below 4 g/dL.',
            'Worked example: a septic patient has sodium 138, chloride 106, bicarbonate 18 (gas: pH 7.33, PaCO2 35 mmHg). Gap = 138 − (106 + 18) = 14, which looks nearly normal.',
            'The albumin is 2.0 g/dL, which is 2 g/dL below 4. Corrected gap = 14 + (2 × 2.5) = 19. A high-gap acidosis was hiding inside a "normal" gap, and the lactate turns out to be raised.',
            'Critically ill people usually have a low albumin. Without the correction, the patients most likely to have a lactic acidosis are the ones in whom the gap is most likely to miss it ([[lab.anion-gap#limitations|limitations of the anion gap]]).',
          ],
        },
        {
          title: 'Comparing the gap with the bicarbonate',
          body: [
            'In a pure high-gap acidosis the rise in the gap and the fall in bicarbonate are roughly similar in size. Comparing them can reveal a second metabolic process.',
            'Bicarbonate has fallen much more than the gap has risen: suspect an added normal-gap acidosis.',
            'Bicarbonate has fallen much less than the gap has risen: suspect an added [[find.metabolic-alkalosis|metabolic alkalosis]], for example a patient with ketoacidosis who has also been vomiting.',
            'Example: sodium 140, chloride 94, bicarbonate 20. Gap = 26, about 14 above a typical 12, yet bicarbonate is only 4 below 24. Something is holding the bicarbonate up.',
            'This comparison is a rough guide with wide limits. It prompts a question; it does not make a diagnosis.',
          ],
        },
        {
          title: 'Misconceptions',
          body: [
            'Misconception: "A normal gap rules out lactic acidosis or ketoacidosis." It does not, especially when they are mild or albumin is low. Measure lactate and ketones when they are suspected.',
            'Misconception: "The normal range is 8–12 everywhere." Many current analyzers give lower values, and formulas that include potassium run about 4 mEq/L higher. Know the laboratory’s formula and interval.',
            'Misconception: "A high gap gives the diagnosis." It names a list, and more than one cause is common in sick patients.',
            'Misconception: "The gap covers the whole acid–base picture." It says nothing about the respiratory side: [[lab.ph|pH]] and [[lab.paco2|PaCO2]] are still needed.',
          ],
        },
      ],
      activity: {
        id: 'tool.lab-explorer',
        prompt:
          'Open the anion gap entry and read "limitations". Then open sodium, chloride, bicarbonate and albumin in turn and find one pre-analytical error for each that would falsely raise or lower the calculated gap. Finally, calculate the corrected gap for sodium 136, chloride 104, bicarbonate 20 and albumin 2.4 g/dL.',
      },
      checks: [
        check(
          `${GASES}.anion-gap.c1`, 'Blood gases and acid–base', 'interpretation', 2,
          'A patient with a metabolic acidosis has sodium 140, chloride 104 and bicarbonate 12 mEq/L, with a normal albumin. Which pair of tests follows most directly from the anion gap?',
          [
            'Lactate and ketones, because the gap is high (24)',
            'Stool cultures, because the gap is normal (10)',
            'A repeat chloride, because the gap is negative',
            'None; the anion gap is not used in metabolic acidosis',
          ],
          0,
          '140 − (104 + 12) = 24, a high gap: an acid with an unmeasured anion has been added, so lactate and ketones are the first measurements, with kidney function and a poisoning history. A normal-gap picture (the tempting diarrhea answer) would need a higher chloride for the same bicarbonate.',
          ['lab.anion-gap', 'lab.lactate', 'lab.ketones'], [TIETZ],
        ),
        check(
          `${GASES}.anion-gap.c2`, 'Blood gases and acid–base', 'interpretation', 3,
          'A patient in intensive care has sodium 136, chloride 105, bicarbonate 19 mEq/L and albumin 2.0 g/dL. What is the best reading of the anion gap?',
          [
            'Gap 12: normal, so no added acid is present',
            'Gap 12, and albumin makes no difference to the calculation',
            'Gap 7 after correction: lower than normal',
            'Gap 12, about 17 after correcting for albumin: a high-gap acidosis may be hidden',
          ],
          3,
          '136 − (105 + 19) = 12. Albumin is 2 g/dL below 4, so about 2 × 2.5 = 5 is added: roughly 17. Albumin is the main unmeasured anion, so a low albumin lowers the baseline gap and can hide added acid. The correction is added, not subtracted, which is why 7 is wrong. Measure lactate and ketones.',
          ['lab.anion-gap', 'lab.albumin', 'find.metabolic-acidosis'], [TIETZ],
        ),
        check(
          `${GASES}.anion-gap.c3`, 'Blood gases and acid–base', 'interpretation', 3,
          'A patient with known diabetes, raised ketones and two days of vomiting has sodium 140, chloride 94 and bicarbonate 20 mEq/L. The gap is 26, but the bicarbonate is only a little low. What does the mismatch suggest?',
          [
            'A laboratory error: the gap and the bicarbonate must always change by the same amount',
            'An added normal-gap acidosis',
            'An added metabolic alkalosis, here plausibly from vomiting',
            'That the ketoacidosis is mild and needs no further assessment',
          ],
          2,
          'The gap has risen by about 14 but bicarbonate has fallen by only about 4: something is holding bicarbonate up, and loss of stomach acid from vomiting is a ready explanation. An added normal-gap acidosis would do the opposite and make bicarbonate fall more than the gap rose. The comparison is a rough guide, and a near-normal bicarbonate here must not be mistaken for mild illness.',
          ['lab.anion-gap', 'find.metabolic-alkalosis', 'lab.bicarbonate'], [TIETZ, DKA],
        ),
      ],
      summary: [
        'Anion gap = sodium − (chloride + bicarbonate), all from one sample, read against the laboratory’s own interval.',
        'High gap means added acid (lactate, ketoacids, kidney failure, poisons); normal gap means bicarbonate loss or chloride gain.',
        'Add about 2.5 mEq/L per 1 g/dL of albumin below 4 g/dL, or a high gap can hide in a sick patient.',
        'The gap names a category, never a cause, and says nothing about the respiratory side.',
      ],
    },

    // ───────────────────────────── 6. Oxygenation ─────────────────────────────
    {
      id: `${GASES}.oxygenation`,
      title: 'Oxygenation on a gas: PaO2, FiO2, the A–a gradient and saturation',
      objectives: [
        'Interpret a PaO2 in relation to the inspired oxygen fraction.',
        'Use the idea of the alveolar–arterial gradient to separate hypoventilation from a lung problem.',
        'Distinguish a calculated from a measured saturation and say when co-oximetry is needed.',
        'Explain why a normal PaO2 does not guarantee adequate oxygen content.',
      ],
      minutes: 14,
      sections: [
        {
          title: 'A "normal" PaO2',
          body: [
            'A gas shows a [[lab.pao2|PaO2]] of 85 mmHg, inside the reference interval. The patient is on a mask delivering about 60 percent oxygen.',
            'That interval (about 80–100 mmHg) applies to arterial blood at sea level breathing room air. On 60 percent oxygen, healthy lungs would give a PaO2 of several hundred mmHg. An 85 here means the lungs are seriously impaired.',
            'A PaO2 is meaningless without the inspired oxygen fraction (FiO2). Room air is 21 percent, an FiO2 of 0.21.',
            'This lesson reads the oxygen side of the gas: the pressure, what it should have been, and how much oxygen the blood is carrying.',
          ],
        },
        {
          title: 'PaO2 against FiO2',
          body: [
            'By convention, an arterial oxygen pressure below 60 mmHg breathing room air at sea level defines [[cond.hypoxemic-respiratory-failure|hypoxemic respiratory failure]]: below this point saturation falls steeply.',
            'PaO2 falls gradually with age and with altitude, so "normal" depends on who and where.',
            'The ratio of PaO2 to FiO2 is a simple way to compare gases taken on different amounts of oxygen. Normal lungs on air: about 95 / 0.21 ≈ 450 mmHg. The opening patient: 85 / 0.60 ≈ 140 mmHg.',
            'The ratio is used to grade [[cond.ards|ARDS]], but it changes with ventilator pressures and with the inspired fraction itself: a grading tool, not a precise measure.',
            'Estimating FiO2 from a mask or cannula is approximate; see the [[tool.oxygen-delivery|oxygen delivery trainer]] for what each device roughly delivers.',
          ],
        },
        {
          title: 'The A–a gradient idea',
          body: [
            'The question: given what the patient is breathing and how well they are ventilating, what should the oxygen pressure in the air sacs be, and how far short does arterial blood fall?',
            'The alveolar gas equation estimates it: alveolar oxygen = FiO2 × (barometric pressure − water vapor pressure) − PaCO2 / 0.8. At sea level on air that is about 150 − (PaCO2 / 0.8) ([[phys.gas-diffusion|gas diffusion and the alveolar gas equation]]).',
            'The A–a gradient is alveolar (calculated) minus arterial (measured). Healthy example: PaCO2 40 gives alveolar oxygen of 150 − 50 = 100 mmHg; with a PaO2 of 90 the gradient is 10 mmHg.',
            'Normal on air is roughly 5–15 mmHg in young adults and rises with age (a common rule of thumb is about age / 4 + 4). It also increases as FiO2 is raised, so it is most useful on room air.',
            'Hypoventilation example: pH 7.19, PaCO2 72, bicarbonate 27, PaO2 52 on air. Alveolar oxygen = 150 − 90 = 60; gradient 8 mmHg. Normal gradient: the lungs are transferring oxygen normally and the low PaO2 is explained by [[find.hypercapnia|under-ventilation]].',
            'Lung problem example: PaCO2 32, PaO2 55 on air. Alveolar oxygen = 150 − 40 = 110; gradient 55 mmHg. Widened: [[phys.vq-matching|ventilation–perfusion mismatch]], [[phys.shunt|shunt]] or, less often, a diffusion problem, as in [[cond.pneumonia|pneumonia]].',
          ],
        },
        {
          title: 'Saturation: measured or calculated?',
          body: [
            'Know which kind of number is on the report. A calculated saturation is derived from the measured PaO2, pH and temperature, assuming normal hemoglobin and a normal curve. A measured one comes from a co-oximeter ([[lab.sao2|oxygen saturation]]).',
            'The curve ([[phys.oxygen-transport|oxygen transport]]): about 60 mmHg corresponds to about 90 percent, and 100 mmHg to about 97–98 percent. Acidemia, fever and high carbon dioxide shift it right: a lower saturation for the same PaO2.',
            'The calculation is wrong whenever its assumptions fail: carboxyhemoglobin, methemoglobin, other abnormal hemoglobins, or a shifted curve.',
            'A difference of more than a few percentage points between the [[proc.pulse-oximetry|pulse oximeter]] and a co-oximeter-measured saturation (a "saturation gap") suggests an abnormal hemoglobin.',
            'When measured and calculated values, or the numbers and the patient, disagree, request [[lab.co-oximetry|co-oximetry]].',
          ],
        },
        {
          title: 'Carbon monoxide, and pressure versus content',
          body: [
            'A woman is found drowsy beside a faulty heater. On oxygen her PaO2 is high, the calculated saturation is 99 percent and the pulse oximeter reads 99 percent.',
            'Co-oximetry shows a carboxyhemoglobin of 28 percent. Roughly a quarter of her hemoglobin cannot carry oxygen, and none of the three "normal" numbers could show it ([[cond.carbon-monoxide-poisoning|carbon monoxide poisoning]]).',
            'PaO2 is the pressure of dissolved oxygen. It stays normal because carbon monoxide does not affect how much oxygen dissolves, only how much hemoglobin can bind. The same is true in anemia.',
            'Content is what tissues depend on: almost all oxygen travels bound to [[lab.hemoglobin|hemoglobin]], so content follows hemoglobin and its true saturation, not the PaO2.',
            'There is no carboxyhemoglobin level that by itself defines poisoning or its severity; it confirms exposure, and decisions rest on symptoms, the exposure and local protocol. Smokers commonly run higher baseline values.',
            'A rising [[lab.lactate|lactate]] is one sign that oxygen delivery is failing to meet demand, whatever the PaO2 says.',
          ],
        },
        {
          title: 'Misconceptions',
          body: [
            'Misconception: "PaO2 in the reference interval means the lungs are fine." Only on room air. Always state the FiO2.',
            'Misconception: "The saturation on the gas is always measured." Often it is calculated, and a calculated value is blind to abnormal hemoglobins.',
            'Misconception: "A normal PaO2 means the tissues are getting enough oxygen." Content also needs hemoglobin, and delivery needs cardiac output.',
            'Misconception: "A low PaO2 always means lung disease." With a normal A–a gradient the lungs are passing on what they receive; the problem is ventilation or the inspired gas.',
          ],
        },
      ],
      activity: {
        id: 'tool.oxygen-delivery',
        prompt:
          'Choose three devices and note the approximate oxygen fraction each delivers. For each, estimate the alveolar oxygen pressure with FiO2 × 713 − 50 (sea level, PaCO2 40). What PaO2 would healthy lungs achieve on that device, and what would a PaO2 of 85 mmHg on each one tell you?',
      },
      checks: [
        check(
          `${GASES}.oxygenation.c1`, 'Blood gases and acid–base', 'interpretation', 3,
          'A drowsy patient breathing room air at sea level has PaCO2 64 mmHg and PaO2 60 mmHg. Using alveolar oxygen ≈ 150 − (PaCO2 / 0.8), what does the A–a gradient show?',
          [
            'About 50 mmHg: severe lung disease',
            'About 10 mmHg: the lungs transfer oxygen normally, and hypoventilation explains the low PaO2',
            'About 90 mmHg: a large shunt',
            'It cannot be estimated on room air',
          ],
          1,
          'Alveolar oxygen ≈ 150 − 80 = 70 mmHg, so the gradient is 70 − 60 = 10 mmHg, which is normal. The raised carbon dioxide has displaced oxygen in the air sacs; the lung itself is working. A widened gradient would point to mismatch or shunt. Room air is in fact where the gradient is most useful.',
          ['phys.gas-diffusion', 'find.hypoxemia', 'lab.pao2'], [WEST],
        ),
        check(
          `${GASES}.oxygenation.c2`, 'Blood gases and acid–base', 'safety', 2,
          'A man rescued from a house fire is confused. On oxygen his pulse oximeter reads 100 percent, and the gas reports a high PaO2 with a calculated saturation of 100 percent. What should be requested?',
          [
            'Nothing further; oxygenation is proven normal by two methods',
            'A repeat pulse oximeter reading on the other hand',
            'A venous gas to confirm the PaO2',
            'Co-oximetry, to measure carboxyhemoglobin directly',
          ],
          3,
          'Neither a two-wavelength pulse oximeter nor a calculated saturation separates carboxyhemoglobin from oxyhemoglobin, and PaO2 measures only dissolved oxygen, so all three can look normal in carbon monoxide poisoning. The "two methods" share the same blind spot. Co-oximetry measures the hemoglobin forms directly; a venous sample is adequate for it.',
          ['lab.co-oximetry', 'cond.carbon-monoxide-poisoning', 'cond.smoke-inhalation'], [TIETZ, WEST],
        ),
        check(
          `${GASES}.oxygenation.c3`, 'Blood gases and acid–base', 'interpretation', 2,
          'A patient on an FiO2 of 0.50 has a PaO2 of 90 mmHg. Yesterday, on an FiO2 of 0.30, the PaO2 was also 90 mmHg. What has happened to oxygenation?',
          [
            'It has worsened: the ratio of PaO2 to FiO2 has fallen from about 300 to about 180',
            'It is unchanged, because the PaO2 is the same',
            'It has improved, because the patient is receiving more oxygen',
            'It cannot be compared across different oxygen settings',
          ],
          0,
          '90 / 0.30 = 300 and 90 / 0.50 = 180 mmHg. The same PaO2 now needs much more oxygen, so the lungs are worse. A falling ratio signals deterioration even when the PaO2 is held steady by more oxygen, which is why reading the PaO2 alone misleads. The ratio is a rough grading tool, but its direction here is clear.',
          ['lab.pao2', 'cond.hypoxemic-respiratory-failure', 'cond.ards'], [WEST, BERLIN],
        ),
      ],
      summary: [
        'Never read a PaO2 without the FiO2; the ratio of the two lets gases on different oxygen be compared.',
        'A normal A–a gradient with a low PaO2 points to hypoventilation; a widened one points to the lung.',
        'A calculated saturation and a standard pulse oximeter are both blind to carbon monoxide: ask for co-oximetry.',
        'PaO2 is a pressure, not the amount of oxygen carried; content needs hemoglobin that works.',
      ],
    },

    // ───────────────────────────── 7. Six steps ─────────────────────────────
    {
      id: `${GASES}.six-steps`,
      title: 'Putting it together: a six-step reading with three worked examples',
      objectives: [
        'Read any blood gas in six steps, in the same order every time.',
        'Identify acute-on-chronic respiratory acidosis from the pH, PaCO2 and bicarbonate.',
        'Assess compensation and the anion gap in a ketoacidosis-type picture.',
        'Recognize a "normal" PaCO2 in a tiring asthmatic as a warning sign.',
      ],
      minutes: 15,
      sections: [
        {
          title: 'The six steps',
          body: [
            'Step 1, the sample and the setting: arterial or venous, what oxygen, any reason to doubt it, and who the patient is. Check the three main numbers fit with 24 × PaCO2 / bicarbonate ([[proc.arterial-blood-gas-sampling|sampling]]).',
            'Step 2, the [[lab.ph|pH]]: acidemia, alkalemia, or in range. Step 3, the primary disorder: does [[lab.paco2|PaCO2]] or [[lab.bicarbonate|bicarbonate]] explain the pH?',
            'Step 4, compensation: is the other value where the taught rules expect it? If not, a second disorder is present ([[phys.respiratory-compensation|compensation]]).',
            'Step 5, the [[lab.anion-gap|anion gap]] in every metabolic acidosis, corrected for albumin. Step 6, oxygenation: [[lab.pao2|PaO2]] against FiO2, the A–a gradient where useful, and whether the saturation is measured.',
            'Then return to the patient: does the reading fit what you see, and what is the cause? Practice the sequence in the [[tool.abg-trainer|blood gas trainer]] until the order is automatic.',
          ],
        },
        {
          title: 'Example 1: an exacerbation of COPD',
          body: [
            'A 68-year-old with [[cond.copd|COPD]], more breathless for two days, drowsy. Arterial gas on 28 percent oxygen: pH 7.29, PaCO2 68 mmHg, bicarbonate 32 mEq/L, PaO2 62 mmHg, saturation 89 percent. Sodium 140, chloride 98.',
            'Steps 1–3: arterial, FiO2 0.28; 24 × 68 / 32 = 51 nmol/L, pH about 7.29, so the numbers fit. Acidemia, explained by the high PaCO2: a [[find.respiratory-acidosis|respiratory acidosis]].',
            'Step 4: PaCO2 is 28 above 40. A purely acute rise predicts a bicarbonate near 27; a fully chronic one predicts about 34–35. The measured 32 lies between, with a low pH: an acute rise on top of chronic retention.',
            'Step 5: no metabolic acidosis; the gap is 140 − (98 + 32) = 10. The low chloride fits long-standing renal compensation.',
            'Step 6: alveolar oxygen ≈ (0.28 × 713) − (68 / 0.8) ≈ 200 − 85 = 115 mmHg; gradient about 53 mmHg, widened even allowing for the added oxygen. The lungs, not only the under-ventilation, are lowering the PaO2. The saturation sits in the 88–92 percent range used for patients at risk of carbon dioxide retention ([[drug.oxygen|oxygen]]).',
            'Back to the patient: acidemia with a new rise in carbon dioxide and drowsiness is [[cond.hypercapnic-respiratory-failure|hypercapnic respiratory failure]] that needs urgent senior review; ventilatory support such as [[cpap-niv|non-invasive ventilation]] is considered per local protocol.',
          ],
        },
        {
          title: 'Example 2: a ketoacidosis-type picture',
          body: [
            'A 24-year-old with type 1 diabetes: two days of thirst and vomiting, now breathing deeply and fast ([[find.kussmaul-breathing|Kussmaul breathing]]). Arterial gas on room air: pH 7.16, PaCO2 20 mmHg, bicarbonate 7 mEq/L, PaO2 110 mmHg. Sodium 134, chloride 99, albumin 4.0 g/dL; glucose and [[lab.ketones|ketones]] are high.',
            'Steps 1–3: 24 × 20 / 7 ≈ 69 nmol/L, pH about 7.16: consistent. Severe acidemia explained by the very low bicarbonate: a [[find.metabolic-acidosis|metabolic acidosis]].',
            'Step 4: Winters formula expects (1.5 × 7) + 8 = 18.5, plus or minus 2 mmHg. The measured 20 is within range: appropriate compensation, and no added respiratory disorder yet.',
            'Step 5: gap = 134 − (99 + 7) = 28, with a normal albumin: a high-gap acidosis. The gap has risen by roughly as much as the bicarbonate has fallen, which fits a single added acid. With diabetes, high glucose and raised ketones, the picture is that of diabetic ketoacidosis.',
            'Step 6: alveolar oxygen ≈ 150 − (20 / 0.8) = 125 mmHg; gradient 15 mmHg. The PaO2 is above the usual interval because hyperventilation has raised alveolar oxygen; the lungs are normal.',
            'Back to the patient: the deep breathing is keeping the pH survivable. Treatment of the cause follows local protocol; the gas warns that anything that slows this breathing, including sedation or fatigue, can make the pH fall abruptly.',
          ],
        },
        {
          title: 'Example 3: a tiring asthmatic with a "normal" PaCO2',
          body: [
            'A 30-year-old with a severe [[cond.asthma|asthma attack]], respiratory rate 34, speaking in words. First gas on oxygen: pH 7.49, PaCO2 30 mmHg, bicarbonate 22 mEq/L. Check: 24 × 30 / 22 ≈ 33 nmol/L, pH about 7.49.',
            'Reading: a [[find.respiratory-alkalosis|respiratory alkalosis]] with the small acute fall in bicarbonate that the rule expects. This is what a hard-working chest produces early in an attack: the patient is over-breathing, and PaCO2 is low.',
            'An hour later the rate is still 34, the patient is quieter and the wheeze is fainter. Second gas: pH 7.39, PaCO2 41 mmHg, bicarbonate 24 mEq/L (24 × 41 / 24 = 41 nmol/L). The printout flags nothing.',
            'Read as a trend, it is alarming. Someone breathing 34 times a minute should have a low PaCO2. A value that has climbed from 30 to 41 while the effort is unchanged means the effort is no longer moving enough air: the patient is tiring.',
            'If nothing changes, the next gas might read pH 7.30, PaCO2 50 mmHg, bicarbonate 24 mEq/L (50 nmol/L): an acute respiratory acidosis. The "normal" gas was the crossing point on the way there.',
            'Back to the patient: a normal or rising PaCO2 in a severe asthma attack, with a quiet chest or drowsiness, is treated as a warning of impending respiratory failure and prompts immediate escalation.',
          ],
        },
        {
          title: 'Pitfalls when putting it together',
          body: [
            'Stopping at step 3. The primary disorder is the start; the second disorder, found at step 4 or 5, is often the dangerous one.',
            'Reading one gas without the last one. Example 3 is normal as a single result and alarming as a trend.',
            'Reading the gas without the patient. A rate of 34 with a PaCO2 of 41 and a rate of 14 with a PaCO2 of 41 are different findings.',
            'Trusting the reference flags. Analyzers flag values outside the interval; they cannot flag a value that is inappropriate for the situation.',
            'Treating the number. Each reading ends with a cause to find and treat, not a value to correct.',
          ],
        },
      ],
      activity: {
        id: 'tool.abg-trainer',
        prompt:
          'Enter each of the three worked examples and write out all six steps before revealing the answer. Then alter one value in each: lower the COPD bicarbonate to 27, raise the ketoacidosis PaCO2 to 32, raise the asthma PaCO2 to 50. Say what has changed for the patient in one sentence each.',
      },
      checks: [
        check(
          `${GASES}.six-steps.c1`, 'Blood gases and acid–base', 'interpretation', 3,
          'A patient with known COPD is admitted drowsy. Arterial gas: pH 7.25, PaCO2 75 mmHg, bicarbonate 32 mEq/L. Which description fits best?',
          [
            'Chronic, fully compensated respiratory acidosis: this is their usual state',
            'Acute respiratory acidosis in a patient with no previous retention',
            'Acute-on-chronic respiratory acidosis: the bicarbonate is raised, but not enough for this PaCO2, and the pH is low',
            'Metabolic alkalosis with respiratory compensation',
          ],
          2,
          'PaCO2 is 35 above 40. A purely acute rise predicts a bicarbonate near 27–28; a fully chronic one about 36–38 with a near-normal pH. A bicarbonate of 32 with a pH of 7.25 lies between: long-standing retention plus a new rise the kidneys have not matched. The raised bicarbonate tempts toward "their usual state", but the low pH shows the change is recent.',
          ['find.respiratory-acidosis', 'cond.copd', 'cond.hypercapnic-respiratory-failure'], [WEST, GOLD],
        ),
        check(
          `${GASES}.six-steps.c2`, 'Blood gases and acid–base', 'safety', 3,
          'A patient with a ketoacidosis-type picture had pH 7.16, PaCO2 20 mmHg and bicarbonate 7 mEq/L. Two hours later they are drowsy and breathing less deeply; the bicarbonate is still 7 and the PaCO2 is 32 mmHg. What does the new PaCO2 mean?',
          [
            'Improvement: the PaCO2 is returning toward normal',
            'Failing compensation: the pH will have fallen to about 6.96, and this needs immediate escalation',
            'A sampling error, since PaCO2 cannot rise in metabolic acidosis',
            'A new respiratory alkalosis',
          ],
          1,
          'With bicarbonate unchanged at 7, the expected PaCO2 is still about 16.5–20.5 mmHg. A rise to 32 is an added respiratory acidosis from fatigue: 24 × 32 / 7 ≈ 110 nmol/L, pH about 6.96. "Returning toward normal" is the dangerous misreading: here the reference interval is the wrong target.',
          ['phys.respiratory-compensation', 'find.metabolic-acidosis', 'find.kussmaul-breathing'], [WEST, DKA],
        ),
        check(
          `${GASES}.six-steps.c3`, 'Blood gases and acid–base', 'safety', 2,
          'A patient with a severe asthma attack still has a respiratory rate of 36 and can speak only single words. The gas shows pH 7.38 and PaCO2 42 mmHg; an earlier gas showed PaCO2 29 mmHg. How should this be read?',
          [
            'Reassuring: the pH and PaCO2 are both within the reference interval',
            'The patient was hyperventilating from anxiety and has now settled',
            'The earlier sample must have contained an air bubble',
            'A warning: PaCO2 has risen to "normal" despite unchanged effort, which suggests the patient is tiring',
          ],
          3,
          'Breathing 36 times a minute should produce a low PaCO2, as the first gas showed. A climb of 13 mmHg while the rate and distress are unchanged means ventilation is becoming ineffective: impending respiratory failure, needing immediate escalation. The values are within their intervals, which is what makes the reassuring reading tempting, but they are wrong for this patient.',
          ['cond.asthma', 'find.hypercapnia', 'lab.paco2'], [GINA, WEST],
        ),
      ],
      summary: [
        'Six steps, same order: sample and setting, pH, primary disorder, compensation, anion gap, oxygenation. Then back to the patient.',
        'COPD: a raised bicarbonate shows chronic retention; a low pH shows how much is new.',
        'Ketoacidosis-type picture: high gap, PaCO2 at its expected low value; a rising PaCO2 means failing compensation.',
        'Asthma: a normal PaCO2 in a patient still working hard is a warning, not reassurance.',
      ],
    },
  ],
  sources: [WEST, TIETZ, OPENSTAX, BTS_O2, DKA, GINA, GOLD, BERLIN],
  review: 'draft',
};

export const RESP_COURSES_B: ModuleCourse[] = [ASSESSMENT_COURSE, GASES_COURSE];

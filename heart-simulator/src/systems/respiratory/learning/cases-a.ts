import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Respiratory cases, part A: five simulated emergencies. Patients are synthetic and every value is a teaching value.
 * Each case follows its canonical condition page (same severity features, priorities and cautions).
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const NIV_START: PlatformRole[] = ['paramedic', 'er-doctor', 'respiratory-therapist'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];

export const RESP_CASES_A: ModuleCase[] = [
  // ───────────────────────── 1. Severe asthma that tires ─────────────────────────
  {
    id: 'respiratory.case.asthma-deterioration',
    system: 'respiratory',
    title: 'The wheeze that went quiet',
    teaser: 'A 24-year-old who can only get one word out at a time',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'respiratory-therapist'],
    difficulty: 2,
    patient: [
      '24-year-old woman, a graduate student, brought to the emergency department by her roommate.',
      'History: [[cond.asthma|asthma]] since childhood, with one intensive care admission for an attack two years ago (she was not intubated). Hay fever.',
      'Medicines: an [[albuterol]] reliever inhaler, used "about every hour" through the night; a prescribed [[drug.inhaled-corticosteroids|inhaled corticosteroid]] that she takes only when she feels unwell.',
      'Allergies: none known. She does not smoke.',
      'This episode: a cold for three days, with wheeze and chest tightness getting worse since yesterday evening.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'She sits hunched forward on the edge of the stretcher, hands on her knees, and answers in single words between breaths.',
          'The muscles of her neck stand out with each breath ([[find.accessory-muscle-use|accessory muscle use]]). There is loud, high-pitched expiratory [[find.wheeze|wheeze]] over both lungs and a long expiratory phase.',
          'She is agitated and frightened, but alert and following instructions. Her lips are pink.',
        ],
        vitals: { hr: 128, bp: '138/84', rr: 34, spo2: 89, on: 'room air', gcs: 15, other: ['Peak flow about 35% of her personal best (one attempt)', 'Speaks in single words'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Keep her sitting upright, start nebulized [[albuterol]] with [[drug.ipratropium|ipratropium]] straight away per protocol, give controlled [[drug.oxygen|oxygen]] to a saturation of 93–95% and call the senior clinician to the bedside',
            quality: 'best',
            feedback: 'Single-word speech, a breathing rate above 30, a heart rate above 120, a saturation below 90% and a peak flow under half of best all mark a severe attack. The bronchodilator opens the airway within minutes, and oxygen aimed at a target corrects the [[find.hypoxemia|hypoxemia]] without hiding a deterioration. Her previous intensive care admission puts her at higher risk, so senior help is called early.',
          },
          {
            text: 'Give [[albuterol]] puffs through a spacer and oxygen by [[dev.nasal-cannula|nasal cannula]] while a colleague sets up the nebulizer',
            quality: 'acceptable',
            feedback: 'An inhaler with a spacer delivers the reliever effectively and nothing is delayed, so this is a reasonable start. In a severe attack she may be too breathless to coordinate it, and ipratropium is added as well; move to the [[dev.nebulizers-and-inhalers|nebulizer]] as soon as it is ready and keep watching her saturation.',
          },
          {
            text: 'Send her for a [[proc.chest-radiography|chest radiograph]] and draw a blood gas, then start treatment once the results are back',
            quality: 'poor',
            feedback: 'Her history and examination already make the diagnosis and grade the attack, so the tests add little right now. A radiograph is not routine in asthma, and every untreated minute lets air trapping and fatigue build. Tests are for after treatment has started, when a complication or another diagnosis is suspected or the response is poor.',
          },
          {
            text: 'Put her on a non-rebreather mask at 15 L/min and wait for the physician to assess her before giving any bronchodilator',
            quality: 'poor',
            feedback: 'The oxygen raises her saturation but does nothing for the narrowed airways, so the work of breathing stays just as high. High-concentration oxygen without a target can also make her monitor look reassuring while she tires. Bronchodilator treatment is what changes the course, and most services let it start under protocol or standing order.',
          },
        ],
        after: 'She stays upright with a nebulizer mask on. Her saturation rises to 93% and the first treatment finishes after about ten minutes.',
      },
      {
        id: 'first-treatment',
        situation: [
          'After the first nebulizer she still speaks in single words and is still using her neck muscles. The wheeze is as loud as before.',
          'She can swallow sips of water. A peripheral intravenous line is in place.',
          'She pulls at the mask and says, "Can\'t... breathe... with this."',
        ],
        vitals: { hr: 130, bp: '136/82', rr: 32, spo2: 93, on: 'oxygen-driven nebulizer mask', gcs: 15, other: ['Still single words', 'Anxious, pulling at the mask'] },
        question: 'What do you add now?',
        options: [
          {
            text: 'Continue back-to-back bronchodilator nebulizers and give a [[drug.systemic-corticosteroids|systemic corticosteroid]] now (by mouth, since she can swallow; dose per local protocol), coaching her to keep the mask on',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'Corticosteroids take hours to work, which is the reason to give them early: they shorten the attack and reduce relapse. By mouth is as effective as intravenous when the patient can swallow. Repeated bronchodilator doses carry her through the hours until the corticosteroid acts, and calm coaching settles the mask better than any drug.',
          },
          {
            text: 'Continue back-to-back nebulizers, recheck peak flow and saturation after each one, and raise the corticosteroid at the next physician review',
            quality: 'acceptable',
            feedback: 'Repeating the bronchodilator and reassessing after each step is right, and for roles that cannot give a corticosteroid, asking for it is the correct move. The cost is time: its effect starts hours after the dose, so each delay is added to the end of the attack. Ask for it now, not at the next round.',
          },
          {
            text: 'Wait an hour to see how she responds to the nebulizers before deciding whether a corticosteroid is needed',
            quality: 'poor',
            feedback: 'In a severe attack the decision does not depend on the first response; a corticosteroid is part of early treatment. Waiting an hour moves its benefit an hour later, at the point where she may be tiring. Nothing is gained by holding it back.',
          },
          {
            text: 'Give a small dose of [[midazolam]] to settle her anxiety so that she tolerates the mask',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Her agitation comes from the struggle to breathe and from low oxygen, not from a problem that sedation treats. A sedative blunts the drive and muscle effort that are keeping her ventilating, and can turn a severe attack into respiratory arrest. Sedatives are avoided during an asthma attack; treat the airway and the fear settles with it.',
          },
        ],
        after: 'She takes the corticosteroid by mouth and the nebulizers continue back to back. You stay with her and reassess after each one.',
      },
      {
        id: 'poor-response',
        situation: [
          'Forty minutes after arrival she has had three bronchodilator treatments. She still manages only one or two words per breath.',
          'Wheeze is still widespread and her shoulders heave with each breath. Her hands have a fine tremor.',
          'She has not improved, but she has not worsened either.',
        ],
        vitals: { hr: 134, bp: '132/80', rr: 32, spo2: 92, on: 'oxygen-driven nebulizer mask', gcs: 15, other: ['Peak flow about 35% of best, unchanged', 'Fine tremor'] },
        question: 'She has not responded to initial treatment. What is the next step?',
        options: [
          {
            text: 'Give a single dose of intravenous [[magnesium-sulfate|magnesium sulfate]] (dose per local protocol), continue the nebulizers, ask for a blood gas and make sure senior and critical care staff know about her',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'A severe attack that has not responded to bronchodilators and a corticosteroid is the setting for one dose of intravenous magnesium, which relaxes airway smooth muscle. A blood gas ([[panel.abg]]) is useful now because the response is poor: it shows whether she is still over-breathing or starting to tire. Warning critical care early costs nothing and buys time if she fails.',
          },
          {
            text: 'Continue the nebulizers and obtain a blood gas first, then decide about magnesium once the result is back',
            quality: 'acceptable',
            feedback: 'A gas is indicated when the response is poor, and treatment continues while it is taken, so this is reasonable. The indication for magnesium is already met by her lack of response, so waiting for the result only adds minutes. Do both together when you can.',
          },
          {
            text: 'Stop the [[albuterol]] because her heart rate has reached 134 and her hands are shaking',
            quality: 'harmful',
            feedback: 'Tremor and a fast heart rate are expected effects of beta-agonists, and much of her heart rate comes from the attack itself. Taking away the bronchodilator removes the treatment that is holding her airways open, and she will tire faster. In an attack the heart rate usually falls as the obstruction is relieved.',
          },
          {
            text: 'Send her to the radiology department for a [[proc.chest-radiography|chest radiograph]] to look for a cause of the poor response',
            quality: 'poor',
            feedback: 'Looking for a [[cond.pneumothorax|pneumothorax]] or [[cond.pneumonia|pneumonia]] is reasonable when an attack is not responding, but she is too unwell to leave the resuscitation area. If a radiograph is wanted it is taken at the bedside while treatment continues. Moving her away from monitoring and help is the risk here.',
          },
        ],
        after: 'Magnesium runs in while the nebulizers continue. The respiratory therapist draws an arterial blood gas.',
      },
      {
        id: 'normal-paco2',
        situation: [
          'Twenty minutes later the room seems calmer. She has stopped pulling at the mask and her breathing rate has come down to 26.',
          'The wheeze is quieter than before. Her eyes close between breaths and she opens them when you say her name.',
          'A colleague looks at the blood gas and says, "Good, her gas is normal. She is turning the corner."',
        ],
        vitals: { hr: 126, bp: '128/78', rr: 26, spo2: 91, on: 'oxygen-driven nebulizer mask', gcs: 14, other: ['Eyes closing between breaths', 'Speaks single words only when prompted'] },
        results: [
          { id: 'lab.ph', label: 'Arterial pH', value: '7.37', note: 'inside the illustrative adult interval' },
          { id: 'lab.paco2', label: 'PaCO2', value: '43 mmHg', note: 'inside the interval, but she is breathing 26 times a minute' },
          { id: 'lab.pao2', label: 'PaO2', value: '62 mmHg', note: 'on supplemental oxygen' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '24 mEq/L' },
          { id: 'lab.lactate', label: 'Lactate', value: '2.9 mmol/L', note: 'mildly raised after repeated albuterol' },
        ],
        question: 'How do you read this, and what do you do?',
        options: [
          {
            text: 'Treat the "normal" [[lab.paco2|PaCO2]] as a warning that she is tiring: call the senior clinician and the most experienced airway operator now, keep treatment going, prepare for [[proc.endotracheal-intubation|intubation]] and repeat the gas soon',
            quality: 'best',
            feedback: 'A patient breathing fast in an asthma attack should have a low PaCO2; a value that has climbed back to normal means her ventilation is no longer keeping up. Read together with the quieter chest and the new drowsiness, this is a tiring patient close to respiratory failure, not a recovering one. Getting airway expertise to the bedside before she collapses is the safest thing you can do for her.',
          },
          {
            text: 'Stay at the bedside, continue continuous nebulization, tell the physician about the result and repeat the gas in 15 to 20 minutes',
            quality: 'acceptable',
            feedback: 'You have not been falsely reassured, treatment continues and the trend will be measured, all of which is sound. What is missing is preparation: if the next gas is worse, the airway team and equipment should already be there. Say out loud that you think she is tiring so the team escalates with you.',
          },
          {
            text: 'Give an intravenous fluid bolus for the raised [[lab.lactate|lactate]], reading it as a sign of shock',
            quality: 'poor',
            feedback: 'High-dose beta-agonists raise lactate on their own, and a mildly raised value after repeated albuterol does not by itself mean shock. Her blood pressure and perfusion are adequate. The dangerous number on this gas is the PaCO2, and a fluid bolus takes attention away from it.',
          },
          {
            text: 'Accept the gas as normal, note that the wheeze is settling and move her to an observation bay with hourly checks',
            quality: 'harmful',
            feedback: 'The quieter chest means less air is moving, not that the airways have opened, and the normal PaCO2 means she is failing to keep it low. Away from continuous monitoring, the next change would be found late, perhaps as a respiratory arrest. A quiet chest with drowsiness in asthma calls for more attention, not less.',
          },
        ],
        after: 'The senior physician and the airway team are called to the bedside and the intubation equipment is checked. Within minutes she changes again.',
      },
      {
        id: 'silent-chest',
        situation: [
          'She no longer answers and opens her eyes only to a firm voice. Her breaths are shallow and feeble.',
          'On [[proc.auscultation|auscultation]] the chest is almost silent: no wheeze and very little air entry on either side. Her lips have a blue tinge ([[find.cyanosis|cyanosis]]).',
          'The repeat gas is handed to you.',
        ],
        vitals: { hr: 108, bp: '100/60', rr: 14, spo2: 86, on: '15 L/min non-rebreather mask', gcs: 10, other: ['Silent chest', 'Heart rate falling'] },
        results: [
          { id: 'lab.ph', label: 'Arterial pH', value: '7.24', note: 'acidemia' },
          { id: 'lab.paco2', label: 'PaCO2', value: '58 mmHg', note: 'now raised: acute respiratory acidosis' },
          { id: 'lab.pao2', label: 'PaO2', value: '54 mmHg', note: 'on high-concentration oxygen' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '24 mEq/L', note: 'no time for the kidneys to compensate' },
        ],
        question: 'What now?',
        options: [
          {
            text: 'Declare a life-threatening attack: support her breathing with a [[dev.bag-valve-mask|bag-valve-mask]] at a slow rate, and proceed to [[proc.endotracheal-intubation|intubation]] by the most experienced operator',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'A silent chest, feeble effort, cyanosis, drowsiness and a slowing heart rate are the life-threatening features: she is close to arrest. Intubation is a last resort in asthma, and exhaustion with a rising PaCO2 is when it is needed. Slow, gentle breaths with a long time to breathe out limit further air trapping while the airway is secured. Roles that do not intubate support her breathing and call for this at once.',
          },
          {
            text: 'Give intramuscular [[epinephrine]] per protocol, on the grounds that she can no longer inhale medication, while the airway team prepares',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Some protocols use intramuscular epinephrine for a patient too obstructed to breathe in a nebulized drug, so this can be a reasonable bridge. It does not replace supporting her breathing or securing the airway, and it must not delay either. Use it only where your protocol includes it.',
          },
          {
            text: 'Start [[cpap-niv|noninvasive ventilation]] by mask to rest her muscles and avoid intubation',
            quality: 'poor',
            scope: NIV_START,
            feedback: 'Noninvasive ventilation has a limited evidence base in asthma and is avoided in a drowsy patient, who cannot protect her airway or work with the mask. Here it would use up minutes she does not have. If it is ever tried in asthma, it must not delay intubation.',
          },
          {
            text: 'Take the quiet chest as a sign that the wheeze has cleared, give one more nebulizer and reassess in fifteen minutes',
            quality: 'harmful',
            feedback: 'Wheeze needs airflow: a chest that goes silent while the patient becomes drowsy means almost no air is moving. Fifteen more minutes on a nebulizer she can barely inhale would likely end in respiratory and then cardiac arrest. A silent chest is worse than a noisy one.',
          },
        ],
        after: 'Her breathing is supported and she is intubated by the senior physician with the team ready. She is connected to the ventilator.',
      },
      {
        id: 'after-intubation',
        situation: [
          'Five minutes after she is connected to the ventilator, the high-pressure alarm sounds and her blood pressure falls.',
          'The respiratory therapist reports that the set rate is 20 breaths a minute and the flow tracing does not return to zero before the next breath starts.',
          'Her chest looks over-inflated and barely moves.',
        ],
        vitals: { hr: 136, bp: '78/50', rr: 20, spo2: 90, on: 'ventilator, 100% oxygen', etco2: 62, other: ['High airway pressure alarm', 'Expiratory flow does not reach zero'] },
        question: 'What is the first thing to do?',
        options: [
          {
            text: 'Briefly disconnect the ventilator to let the trapped air out, then check both sides of the chest for a [[cond.tension-pneumothorax|tension pneumothorax]] and restart with a slow rate and a long expiratory time',
            quality: 'best',
            scope: ['er-doctor', 'respiratory-therapist', 'paramedic'],
            feedback: 'Breaths stacked on top of each other trap air (auto-PEEP), which raises chest pressure enough to block blood returning to the heart. Letting her breathe out fully for a few seconds can restore the blood pressure at once, and if it does not, a tension pneumothorax is the next thing to find. A slow rate and long expiration, accepting a raised carbon dioxide for now, prevent it from happening again. You can explore this in [[tool.ventilator-lab]].',
          },
          {
            text: 'Check the position and patency of the breathing tube and listen to both sides of the chest',
            quality: 'acceptable',
            feedback: 'A displaced or blocked tube and a pneumothorax are real causes of this picture in any ventilated patient, so checking is sound. In ventilated asthma with flow that never reaches zero, trapped air is the most likely cause, and a brief disconnection both tests for it and treats it. Do that at the same time as you listen.',
          },
          {
            text: 'Give a large fluid bolus and start a vasopressor, leaving the ventilator settings as they are',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'The low blood pressure comes from pressure inside the chest blocking venous return, so fluid and vasopressors only partly offset it while the cause continues. With the same settings, more air is trapped with every breath. Treat the trapped air first; supportive drugs come second.',
          },
          {
            text: 'Increase the ventilator rate to blow off the high carbon dioxide',
            quality: 'harmful',
            scope: ['er-doctor', 'respiratory-therapist'],
            feedback: 'A faster rate shortens the time to breathe out, so even more air is trapped with each breath. Chest pressure rises further, venous return falls and cardiac arrest can follow. In ventilated asthma a raised carbon dioxide is tolerated; trapped air is not.',
          },
        ],
        after: 'After a few seconds off the ventilator her blood pressure recovers to 112/68, and breath sounds are equal on both sides. She is ventilated at a slow rate with a long expiratory time and admitted to intensive care, with bronchodilators and corticosteroids continued.',
      },
    ],
    debrief: {
      diagnosis: 'Life-threatening attack of [[cond.asthma|asthma]] progressing to [[cond.hypercapnic-respiratory-failure|hypercapnic respiratory failure]] from exhaustion, then air trapping on the ventilator.',
      points: [
        'Grade the attack from what you see: single-word speech, breathing rate above 30, heart rate above 120, saturation below 90% and peak flow at half of best or less mean severe.',
        'Start bronchodilators ([[albuterol]] with [[drug.ipratropium|ipratropium]]) and controlled [[drug.oxygen|oxygen]] to 93–95% at once, and give a [[drug.systemic-corticosteroids|systemic corticosteroid]] early because it takes hours to work.',
        'A severe attack that does not respond gets one dose of intravenous [[magnesium-sulfate|magnesium sulfate]] per protocol, a blood gas and early senior and critical care attention.',
        'A "normal" [[lab.paco2|PaCO2]] in a fast-breathing patient with asthma is abnormal: it should be low. Normal or rising means she is tiring. Practice in [[tool.abg-trainer]].',
        'A silent chest, drowsiness, feeble effort, cyanosis or a slowing heart rate are life-threatening features: support breathing and get the most experienced airway operator.',
        'After intubation use a slow rate and a long expiratory time; if the blood pressure drops, briefly disconnect the ventilator, then look for a [[cond.tension-pneumothorax|tension pneumothorax]].',
      ],
      pitfalls: [
        'Being reassured by a quieter chest or a slower breathing rate in a patient who is becoming drowsy.',
        'Sedating an agitated patient during an attack: the agitation is from the struggle to breathe.',
        'Reading a mildly raised [[lab.lactate|lactate]] after repeated albuterol as shock, or stopping albuterol for an expected fast heart rate and tremor.',
        'Sending the patient home afterwards on a reliever alone, without an inhaled corticosteroid-containing controller and a written action plan.',
      ],
    },
    refs: [
      'cond.asthma', 'cond.hypercapnic-respiratory-failure', 'cond.tension-pneumothorax', 'albuterol', 'drug.ipratropium', 'drug.systemic-corticosteroids',
      'magnesium-sulfate', 'drug.oxygen', 'proc.peak-flow', 'proc.endotracheal-intubation', 'proc.mechanical-ventilation', 'panel.abg', 'lab.paco2', 'lab.ph',
      'tool.abg-trainer', 'tool.ventilator-lab', 'tool.lung-sounds',
    ],
    sources: ['src.gina', 'src.bts-oxygen-2017', 'src.west-respiratory'],
    review: 'draft',
  },

  // ───────────────────────── 2. COPD exacerbation, drowsy on oxygen ─────────────────────────
  {
    id: 'respiratory.case.copd-exacerbation',
    system: 'respiratory',
    title: 'Sleepy on the oxygen mask',
    teaser: 'A 71-year-old whose saturation reads 99% but who keeps falling asleep',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'respiratory-therapist', 'nursing-student', 'medical-student'],
    difficulty: 3,
    patient: [
      '71-year-old man brought by ambulance from home. His daughter called because he was "fighting for breath".',
      'History: [[cond.copd|COPD]] confirmed by spirometry, two hospital admissions for flare-ups in the past year; high blood pressure. He smoked for 45 years and stopped five years ago.',
      'Medicines: a [[drug.long-acting-bronchodilators|long-acting bronchodilator]] inhaler, an [[albuterol]] reliever inhaler and a blood pressure tablet. No home oxygen. No opioids or sleeping tablets.',
      'Allergies: none known.',
      'This episode: four days of more breathlessness and more sputum, which has turned green.',
      'Wishes: at his last admission he said he would want intensive care, including a breathing machine, if it were needed.',
    ],
    stages: [
      {
        id: 'handover',
        situation: [
          'The crew found him blue-lipped and gasping with a saturation of 82%, and put him on a non-rebreather mask at 15 L/min. He has been on it for the 40 minutes since.',
          'He is now drowsy: he opens his eyes to your voice, answers in a few slurred words and drifts off again. His hands are warm, his pulse is bounding and his outstretched hands flap.',
          'His chest is barrel-shaped with quiet breath sounds and a faint [[find.wheeze|wheeze]]. Pupils are normal in size.',
        ],
        vitals: { hr: 104, bp: '152/86', rr: 12, spo2: 99, on: '15 L/min non-rebreather mask', gcs: 13, other: ['Flapping tremor', 'Temperature 37.9 °C'] },
        question: 'What do you do about his oxygen?',
        options: [
          {
            text: 'Change to controlled [[drug.oxygen|oxygen]] through a [[dev.oxygen-masks|Venturi mask]], titrate to a saturation of 88–92%, stay with him on continuous monitoring and ask for a blood gas',
            quality: 'best',
            feedback: 'The crew were right to treat a saturation of 82%: untreated hypoxemia kills faster than a raised carbon dioxide. Now that he has recovered, the drowsiness, warm hands, bounding pulse and flapping tremor point to carbon dioxide retention, which high-concentration oxygen can worsen in some patients with COPD. Stepping down to a fixed, controlled concentration aimed at 88–92% keeps him oxygenated while his carbon dioxide is measured. Compare the devices in [[tool.oxygen-delivery]].',
          },
          {
            text: 'Switch to a [[dev.nasal-cannula|nasal cannula]] at a low flow and adjust it to keep his saturation at 88–92%, watching him closely',
            quality: 'acceptable',
            feedback: 'Titrating to the right target with close observation is sound, and a nasal cannula is a recognized way to give controlled oxygen. The concentration it delivers varies with his breathing pattern, so a Venturi mask is more predictable in a patient this drowsy. A blood gas is still needed to know where his carbon dioxide stands.',
          },
          {
            text: 'Take the oxygen off completely, because oxygen is what has made him drowsy',
            quality: 'harmful',
            feedback: 'Removing oxygen abruptly lets his saturation fall back toward the 82% he started with, and it can fall quickly while his carbon dioxide is still high. Severe hypoxemia is the more immediate threat to his brain and heart. Oxygen is never withheld from a hypoxemic patient; it is controlled and the gas is rechecked.',
          },
          {
            text: 'Leave the non-rebreather mask on since the saturation is excellent, dim the lights and let him sleep in a side room',
            quality: 'harmful',
            feedback: 'A saturation of 99% in this patient is above the target, not a sign of safety. High-concentration oxygen without a target can keep raising his carbon dioxide, and drowsiness in COPD is a red flag for exactly that. Unmonitored in a side room, he could slide from sleep into coma and respiratory arrest without anyone noticing.',
          },
        ],
        after: 'On the Venturi mask his saturation settles at 90%. He is on a monitor in the resuscitation area, and a blood gas is sent.',
      },
      {
        id: 'bronchodilators',
        situation: [
          'Ten minutes later he is a little easier to rouse and tells you his name, then closes his eyes again.',
          'He breathes out through pursed lips with a long expiratory phase and uses his neck muscles. Wheeze is now easier to hear on both sides.',
          'He coughs up thick green sputum. The blood gas result is not back yet.',
        ],
        vitals: { hr: 106, bp: '148/84', rr: 16, spo2: 90, on: 'Venturi mask (controlled oxygen)', gcs: 14, other: ['Green sputum', 'Pursed-lip breathing'] },
        question: 'What treatment do you start while the gas is processed?',
        options: [
          {
            text: 'Nebulized [[albuterol]] with [[drug.ipratropium|ipratropium]], driven by air with a nasal cannula underneath to hold the saturation target, and ask for a [[drug.systemic-corticosteroids|systemic corticosteroid]] and a decision on [[drug.antibiotics-respiratory|antibiotics]]',
            quality: 'best',
            feedback: 'Short-acting bronchodilators relieve the airflow obstruction that is driving the flare-up, and running the nebulizer on air keeps his oxygen controlled while it is given. A short course of corticosteroid and, with more purulent sputum, antibiotics are the other parts of emergency treatment. None of this waits for the gas result. Medicines are ordered by the prescriber or given under protocol.',
          },
          {
            text: 'Give the nebulizer driven by oxygen because no air-driven set is at hand, keep it brief, watch his saturation and conscious level, and go straight back to the Venturi mask afterwards',
            quality: 'acceptable',
            feedback: 'He needs the bronchodilator, and a short oxygen-driven nebulizer under direct observation is a recognized fallback where air-driven sets are not available. The risk is the same one that made him drowsy: uncontrolled oxygen for the length of the treatment. Keeping it short and returning to controlled oxygen limits that; follow your local protocol.',
          },
          {
            text: 'Wait for the [[proc.chest-radiography|chest radiograph]] to exclude other causes before giving any bronchodilator',
            quality: 'poor',
            feedback: 'A radiograph matters in an exacerbation, because [[cond.pneumonia|pneumonia]], [[cond.pneumothorax|pneumothorax]] and heart failure can hide behind it. It does not need to come before the bronchodilator, which is safe to start on the clinical picture. Treat and investigate at the same time.',
          },
          {
            text: 'Give [[naloxone]], assuming an opioid explains the drowsiness',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'He takes no opioids, his pupils are normal and his story fits carbon dioxide retention, so naloxone is unlikely to help. It is not dangerous here, but it spends time on the wrong explanation while the obstruction goes untreated. Check the medication history and treat the cause you have evidence for.',
          },
        ],
        after: 'The nebulizer runs on air with his saturation held at 89–91%. A corticosteroid and antibiotics are ordered. The radiograph is taken at the bedside and the blood gas comes back.',
      },
      {
        id: 'blood-gas',
        situation: [
          'Thirty-five minutes after arrival, with controlled oxygen and two bronchodilator treatments given, he is no more awake than before.',
          'The bedside radiograph shows over-inflated lungs with flat diaphragms, no pneumothorax and no clear area of pneumonia.',
          'His airway is clear, he coughs and swallows, and he has not vomited.',
        ],
        vitals: { hr: 108, bp: '146/82', rr: 18, spo2: 89, on: 'Venturi mask (controlled oxygen)', gcs: 13, other: ['Rousable to voice', 'Accessory muscle use'] },
        results: [
          { id: 'lab.ph', label: 'Arterial pH', value: '7.27', note: 'acidemia' },
          { id: 'lab.paco2', label: 'PaCO2', value: '72 mmHg', note: 'well above the interval' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '32 mEq/L', note: 'raised: the kidneys have been compensating for some time' },
          { id: 'lab.pao2', label: 'PaO2', value: '58 mmHg', note: 'on controlled oxygen' },
          { id: 'lab.lactate', label: 'Lactate', value: '1.4 mmol/L' },
          { label: 'Bedside chest radiograph', value: 'Hyperinflation; no pneumothorax, no consolidation' },
        ],
        question: 'How do you read the gas, and what follows from it?',
        options: [
          {
            text: 'Acute-on-chronic [[find.respiratory-acidosis|respiratory acidosis]] that has persisted after initial treatment: check that nothing rules it out, then start bilevel [[cpap-niv|noninvasive ventilation]], continue treatment and recheck the gas in about an hour',
            quality: 'best',
            scope: ['er-doctor', 'respiratory-therapist'],
            feedback: 'The raised bicarbonate shows he has retained carbon dioxide for a long time, but a pH of 7.27 shows that the present level is more than his kidneys have compensated for: acute on chronic. Bilevel ventilation is the first choice for this acidosis when it persists after bronchodilators and controlled oxygen, and it lowers the chance of intubation and death. He can protect his airway, has not vomited, has an adequate blood pressure and has no pneumothorax, so nothing rules it out. Practice this pattern in [[tool.abg-trainer]].',
          },
          {
            text: 'Give one more nebulizer and repeat the gas in 30 minutes before committing to noninvasive ventilation, with the machine brought to the bedside meanwhile',
            quality: 'acceptable',
            feedback: 'Noninvasive ventilation is for acidosis that persists after initial treatment, so a short further trial with the machine ready is defensible. He has already had controlled oxygen and two treatments without waking up, and his pH is well below 7.35, so the benefit of waiting is small. Do not let the trial stretch.',
          },
          {
            text: 'Read it as his usual chronic state because the bicarbonate is high, and continue as before',
            quality: 'poor',
            feedback: 'A high bicarbonate does show chronic retention, but a chronic, compensated state has a near-normal pH. A pH of 7.27 means the carbon dioxide has risen beyond what he has adapted to, and that is what is making him drowsy. Missing the acute part leaves a failing patient without ventilatory support.',
          },
          {
            text: 'Turn the oxygen up to bring his saturation to 98%, because a PaO2 of 58 mmHg is low',
            quality: 'harmful',
            feedback: 'His saturation is inside the 88–92% target, which is adequate for him. More oxygen would not treat the real problem, which is too little ventilation, and can push his carbon dioxide higher and his pH lower. He needs help moving air, not a higher oxygen concentration.',
          },
        ],
        after: 'The respiratory therapist fits a face mask and starts bilevel ventilation with controlled oxygen added. A nurse stays at the bedside.',
      },
      {
        id: 'mask-intolerance',
        situation: [
          'Ten minutes into noninvasive ventilation he becomes restless, pulls at the mask and says, "Get it off me."',
          'Air hisses from a leak at the bridge of his nose and the machine alarms intermittently. His breaths are out of step with it.',
          'A colleague suggests "a little something to calm him down" so that he keeps the mask on.',
        ],
        vitals: { hr: 112, bp: '150/84', rr: 22, spo2: 88, on: 'bilevel noninvasive ventilation with controlled oxygen', gcs: 14, other: ['Restless, pulling at the mask', 'Mask leak'] },
        question: 'What do you do?',
        options: [
          {
            text: 'Stay with him: hold and refit the mask to stop the leak, coach his breathing, ask the respiratory therapist to adjust the settings to his effort, and check for a new reason to stop (vomiting, a falling blood pressure, one-sided breath sounds)',
            quality: 'best',
            feedback: 'The first minutes on a mask are frightening, and a leak makes the machine fall out of step with the patient, which feels like suffocating. Fixing the fit, matching the settings to his breathing and steady coaching get most patients through this stage. Restlessness can also be the first sign of a new problem, so the things that would make the mask unsafe are checked again.',
          },
          {
            text: 'Take the mask off for a few minutes on the Venturi mask to let him settle, explain what the machine does, then start again with a better fit',
            quality: 'acceptable',
            feedback: 'A short pause with controlled oxygen, an explanation and a fresh start can win his cooperation, and it is sometimes necessary. Every minute off the machine is a minute without ventilatory support in an acidotic patient, so keep the pause brief and stay with him. Reapply rather than abandon it.',
          },
          {
            text: 'Tighten the straps as far as they will go and leave him to get used to it',
            quality: 'poor',
            feedback: 'Over-tight straps cause pressure damage to the skin of the nose and usually make the leak and the fighting worse, not better. Leaving him alone removes the coaching that makes the treatment tolerable and the observer who would notice vomiting or a falling conscious level. A correct size and position matter more than tightness.',
          },
          {
            text: 'Give a sedative so that he tolerates the mask, then let him rest',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'His carbon dioxide is already high enough to make him drowsy; a sedative reduces his breathing effort and his ability to protect his airway under a sealed mask. He could stop breathing or vomit into the mask and aspirate. Sedation is never given to make a patient tolerate noninvasive ventilation without a physician order and a plan for the airway.',
          },
        ],
        after: 'With a different mask size, adjusted settings and someone holding his hand, he settles and keeps the mask on. Bronchodilators continue through the circuit.',
      },
      {
        id: 'reassessment',
        situation: [
          'One hour after starting noninvasive ventilation he is harder to wake: he opens his eyes only to a firm shoulder squeeze and does not speak.',
          'His breaths are shallow and often fail to trigger the machine despite the settings having been adjusted twice. Secretions rattle in his throat and his cough is weak.',
          'The repeat gas is back.',
        ],
        vitals: { hr: 116, bp: '132/76', rr: 10, spo2: 88, on: 'bilevel noninvasive ventilation with controlled oxygen', gcs: 9, other: ['Weak cough, pooled secretions', 'Poor synchrony with the machine'] },
        results: [
          { id: 'lab.ph', label: 'Arterial pH', value: '7.21', note: 'worse than an hour ago' },
          { id: 'lab.paco2', label: 'PaCO2', value: '84 mmHg', note: 'rising' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '33 mEq/L' },
          { id: 'lab.pao2', label: 'PaO2', value: '60 mmHg', note: 'on noninvasive ventilation with added oxygen' },
        ],
        question: 'What is the right step now?',
        options: [
          {
            text: 'Recognize that noninvasive ventilation is failing: call critical care and proceed to [[proc.endotracheal-intubation|intubation]] and [[proc.mechanical-ventilation|mechanical ventilation]], in line with his stated wishes',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'A falling pH, a rising PaCO2 and a falling conscious level after an hour of properly applied support mean it has failed. He can no longer clear secretions or protect his airway, which makes a sealed mask unsafe. Intubation follows when noninvasive support fails or is contraindicated, and he said he would want it. On the ventilator he will need a long expiratory time to limit air trapping. Other roles call for this now and prepare the equipment.',
          },
          {
            text: 'Call the senior physician and critical care to the bedside urgently, suction his airway and prepare the intubation equipment while the respiratory therapist makes one last adjustment',
            quality: 'acceptable',
            feedback: 'This gets the right people and equipment moving and is what a nurse or respiratory therapist should do. The last adjustment must not become a reason to wait: his conscious level and gas have both worsened on treatment. State clearly that you believe the mask is failing.',
          },
          {
            text: 'Continue the same settings and repeat the gas in two hours, since noninvasive ventilation can take time to work',
            quality: 'poor',
            feedback: 'Improvement on noninvasive ventilation is expected at the first reassessment; a gas that is worse with a patient who is less awake is a failure, not a slow start. Two more hours risk a respiratory arrest under the mask. Reassess early, and act on a worsening trend.',
          },
          {
            text: 'Take him off the machine and send him lying flat for a head CT to explain the drowsiness',
            quality: 'harmful',
            feedback: 'His drowsiness is explained by a PaCO2 of 84 mmHg. Removing ventilatory support and laying a patient with a weak cough and pooled secretions flat, away from the resuscitation area, invites aspiration and arrest in the scanner. Secure the airway and breathing first; other causes can be looked for afterwards if he does not wake as his carbon dioxide falls.',
          },
        ],
        after: 'He is intubated in the resuscitation area and ventilated with a slow rate and a long expiratory time. Intensive care accepts him, and his daughter is updated.',
      },
    ],
    debrief: {
      diagnosis: 'Exacerbation of [[cond.copd|COPD]] with acute-on-chronic [[cond.hypercapnic-respiratory-failure|hypercapnic respiratory failure]], worsened by prolonged high-concentration oxygen without a target, and failure of noninvasive ventilation.',
      points: [
        'Oxygen is given to a hypoxemic patient with COPD and then controlled: target 88–92%, with a device that delivers a known concentration, and a blood gas.',
        'Drowsiness, a flapping tremor, warm hands and a bounding pulse in COPD suggest carbon dioxide retention ([[find.hypercapnia|hypercapnia]]); a saturation of 99% on a non-rebreather mask is above target, not reassuring.',
        'Read the gas in three steps: [[lab.ph|pH]], [[lab.paco2|PaCO2]], [[lab.bicarbonate|bicarbonate]]. High PaCO2 with a high bicarbonate and near-normal pH is chronic; with a low pH it is acute or acute-on-chronic.',
        'Bronchodilators, a short course of corticosteroid and antibiotics when sputum is more purulent treat the flare-up; none of them waits for the gas.',
        'Bilevel [[cpap-niv|noninvasive ventilation]] is first choice for respiratory acidosis that persists after initial treatment. Check what rules it out: an unprotected airway, vomiting, a low blood pressure, an untreated pneumothorax, facial injury, or a patient who cannot cooperate.',
        'Reassess within about an hour of starting. A worse gas or a falling conscious level is failure: escalate to intubation if that fits the patient\'s wishes.',
      ],
      pitfalls: [
        'Leaving high-concentration oxygen running without a target, or taking oxygen away completely: both can harm.',
        'Calling a gas "chronic" because the bicarbonate is high without looking at the pH.',
        'Sedating a restless patient so that he tolerates the mask.',
        'Labeling every breathless smoker an exacerbation without looking for [[cond.pneumonia|pneumonia]], [[cond.pneumothorax|pneumothorax]], [[pulmonary-embolism|pulmonary embolism]] or heart failure.',
      ],
    },
    refs: [
      'cond.copd', 'cond.hypercapnic-respiratory-failure', 'find.hypercapnia', 'find.respiratory-acidosis', 'drug.oxygen', 'dev.oxygen-masks', 'dev.nasal-cannula',
      'albuterol', 'drug.ipratropium', 'drug.systemic-corticosteroids', 'drug.antibiotics-respiratory', 'cpap-niv', 'proc.endotracheal-intubation',
      'proc.mechanical-ventilation', 'panel.abg', 'lab.ph', 'lab.paco2', 'lab.bicarbonate', 'tool.abg-trainer', 'tool.oxygen-delivery',
    ],
    sources: ['src.gold', 'src.bts-oxygen-2017', 'src.west-respiratory'],
    review: 'draft',
  },

  // ───────────────────────── 3. Tension pneumothorax after chest trauma ─────────────────────────
  {
    id: 'respiratory.case.tension-pneumothorax',
    system: 'respiratory',
    title: 'A fall from a ladder',
    teaser: 'A 34-year-old with chest pain after a fall, talking on arrival and much worse minutes later',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'respiratory-therapist', 'medical-student'],
    difficulty: 2,
    patient: [
      '34-year-old man, a roofer, who fell about 3 meters from a ladder and landed on his right side. A coworker drove him in.',
      'History: previously well. Smokes ten cigarettes a day.',
      'Medicines: none. No blood thinners.',
      'Allergies: none known.',
      'He did not lose consciousness and remembers the fall. He last ate four hours ago.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'He walks in holding his right chest and says, in full sentences, that it hurts to breathe in.',
          'There is a broad graze and bruising over the right ribs. Pressing there is very painful, and the skin crackles under your fingers like bubble wrap (air under the skin).',
          'Breath sounds are quieter on the right than the left. His neck veins are not distended and his abdomen is soft.',
        ],
        vitals: { hr: 112, bp: '124/78', rr: 26, spo2: 92, on: 'room air', gcs: 15, other: ['Pain 8 out of 10 on breathing in', 'Air under the skin of the right chest'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Take him to the resuscitation area: high-concentration [[drug.oxygen|oxygen]], continuous monitoring, call the trauma team, intravenous access, a bedside [[proc.chest-radiography|chest radiograph]] and the chest drain equipment brought to the bedside',
            quality: 'best',
            feedback: 'A fall from height with rib tenderness, air under the skin and quieter breath sounds on one side means a [[cond.pneumothorax|pneumothorax]] is likely, possibly with bleeding. He is stable enough for imaging, but only where he can be watched continuously and treated at once. Having the drain equipment ready costs nothing and saves minutes if he changes.',
          },
          {
            text: 'Give oxygen and ask a trained operator to do a bedside [[proc.lung-ultrasound|lung ultrasound]] straight away in the resuscitation area',
            quality: 'acceptable',
            feedback: 'In skilled hands, ultrasound shows absent lung sliding within seconds and can be done without moving him. It is a good early test, though air under the skin can make the images hard to read. He still needs monitoring, access, the team and the drain equipment in place.',
          },
          {
            text: 'Give a strong pain medicine and ask him to wait in the waiting room for a physician',
            quality: 'poor',
            feedback: 'Pain relief is kind and will be needed, but the signs point to an injury that can worsen without warning. In the waiting room no one is watching his breathing, saturation or blood pressure. The mechanism and the chest findings make him a high-acuity patient from the moment he arrives.',
          },
          {
            text: 'Send him with a porter to the radiology department for a chest CT, to define the injuries properly',
            quality: 'harmful',
            feedback: 'A CT may well be needed later, but a patient with a probable pneumothorax should not leave the resuscitation area alone and unmonitored. If the air leak worsens in the corridor or the scanner, nobody there can treat it. Assessment and a safe place come before detailed imaging.',
          },
        ],
        after: 'He is in the resuscitation area on a non-rebreather mask with monitoring attached and an intravenous line in place. The trauma team is on the way and the portable radiograph has been requested.',
      },
      {
        id: 'deterioration',
        situation: [
          'Six minutes later, before the radiographer arrives, he sits bolt upright, tears at the mask and gasps, "I can\'t breathe."',
          'His neck veins now stand out. The right side of his chest looks over-expanded and hardly moves; it is drum-like (hyper-resonant) to percussion and you hear no breath sounds there. The windpipe looks central.',
          'He is pale, sweating and becoming confused.',
        ],
        vitals: { hr: 138, bp: '82/50', rr: 36, spo2: 84, on: '15 L/min non-rebreather mask', gcs: 14, other: ['Distended neck veins', 'No breath sounds on the right'] },
        question: 'What is happening, and what must be done?',
        options: [
          {
            text: 'This is a [[cond.tension-pneumothorax|tension pneumothorax]]: decompress the right chest immediately ([[proc.needle-decompression|needle decompression]] per protocol, or finger thoracostomy by a trained clinician) without waiting for imaging',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'Severe distress, absent breath sounds with a hyper-resonant chest on one side, distended neck veins and a falling blood pressure make the diagnosis at the bedside. Trapped air is squeezing the great veins so the heart cannot fill (obstructive shock), and only letting the air out reverses it. A central windpipe does not argue against it: deviation is a late and unreliable sign. Roles that do not decompress call for it at once, keep the oxygen on and bring the equipment.',
          },
          {
            text: 'Confirm with the ultrasound probe that is already in your hand, taking a few seconds, while a colleague opens the decompression kit',
            quality: 'acceptable',
            scope: ADVANCED,
            feedback: 'If the probe is immediately at hand and the operator is skilled, a look for absent lung sliding takes seconds and does not hold up treatment. The clinical picture is already enough, so this adds little and must not become a delay. If there is any wait for the machine, decompress.',
          },
          {
            text: 'Run in a liter of intravenous fluid for the low blood pressure and reassess',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'The blood pressure is low because pressure in the chest is blocking blood returning to the heart, not mainly because volume is missing. Fluid buys seconds at best while the pressure keeps rising. In obstructive shock the treatment is to relieve the obstruction.',
          },
          {
            text: 'Hold on for the portable chest radiograph, which is only a few minutes away, to confirm the diagnosis before putting a needle in his chest',
            quality: 'harmful',
            feedback: 'A tension pneumothorax is a clinical diagnosis, and treatment is not delayed for imaging in an unstable patient. He is minutes from cardiac arrest with pulseless electrical activity, and a radiograph taken first is usually regarded as a missed opportunity. The worry about putting a needle into a chest without a picture is understandable; the signs here are what justify it.',
          },
        ],
        after: 'The right chest is decompressed with a needle. There is a hiss of air and within a minute he is breathing more easily and his color improves.',
      },
      {
        id: 'after-needle',
        situation: [
          'He lies back against the raised head of the stretcher, breathing fast but no longer panicking, and says the tightness has eased.',
          'A catheter sits in his right chest wall. Faint breath sounds can now be heard on the right, and his neck veins are less full.',
          'Someone says, "That fixed it. Let\'s get the radiograph and see where we are."',
        ],
        vitals: { hr: 118, bp: '104/64', rr: 28, spo2: 93, on: '15 L/min non-rebreather mask', gcs: 15, other: ['Decompression catheter in the right chest'] },
        question: 'What is the next step?',
        options: [
          {
            text: 'Go on to a [[proc.chest-tube|chest tube]] on the right as definitive treatment now, with continuous monitoring and pain relief, and keep reassessing the catheter side until the drain is working',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Needle decompression is temporary: the catheter can kink, block or fall out, and the leak from the lung is still there. Every needle decompression needs a definitive drain, which lets air and any blood out continuously and allows the lung to re-expand. Other roles prepare the equipment and keep watching his breathing, saturation and blood pressure for signs that the tension is returning.',
          },
          {
            text: 'Take the bedside radiograph right now, while the chest tube set is being opened and the physician scrubs',
            quality: 'acceptable',
            feedback: 'A quick bedside film while the drain is being prepared delays nothing and may show rib fractures or blood in the chest. The decision to place a drain does not depend on it, so the film must not hold up the tube. Keep someone at the bedside watching him throughout.',
          },
          {
            text: 'Regard the catheter as the treatment, since air came out and he is better, and observe him without a drain',
            quality: 'poor',
            feedback: 'The improvement confirms the diagnosis, but it does not show that the problem is solved. A thin catheter blocks or kinks easily and the air can build up again without warning. Assuming a needle decompression has worked because a catheter is in place is a common mistake.',
          },
          {
            text: 'Start [[cpap-niv|CPAP]] by mask to bring his saturation up while he waits for the drain',
            quality: 'harmful',
            scope: NIV_START,
            feedback: 'Positive pressure pushes more air through the hole in the lung into the pleural space. With only a narrow catheter to let it out, a pneumothorax that has just been released can come under tension again within moments. An undrained pneumothorax rules out mask ventilation; oxygen by mask is enough until the tube is in.',
          },
        ],
        after: 'The chest tube set is opened and the physician prepares. Before the tube goes in, he changes again.',
      },
      {
        id: 'recurrence',
        situation: [
          'Eight minutes after the needle he becomes restless again and says the tightness is back.',
          'The catheter is bent flat against his chest wall where he has been leaning on it. Breath sounds on the right have gone again and his neck veins are filling.',
          'The monitor alarms.',
        ],
        vitals: { hr: 134, bp: '84/52', rr: 34, spo2: 86, on: '15 L/min non-rebreather mask', gcs: 14, other: ['Decompression catheter kinked', 'No breath sounds on the right'] },
        question: 'What now?',
        options: [
          {
            text: 'Treat it as the tension returning because the needle has failed: decompress again now (finger thoracostomy by the trained clinician, or a second needle at the other taught site) and place the chest tube straight after',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'A kinked catheter no longer lets air out, so the pressure has built up again. Needle decompression commonly fails or stops working, and the answer is to decompress again, not to wait. A finger thoracostomy is a rapid, reliable route in trained hands and the chest tube can follow through the same opening.',
          },
          {
            text: 'Straighten the catheter, see whether air escapes, and call the physician to decompress again immediately',
            quality: 'acceptable',
            feedback: 'Checking the device takes seconds and occasionally restores the flow, and calling for repeat decompression is the correct action for roles that do not perform it. A catheter that has kinked once will do so again and may be blocked, so it cannot be relied on. He needs a second decompression and a drain whatever the catheter does.',
          },
          {
            text: 'Give intravenous fluid and start a vasopressor to support his blood pressure until the drain can be placed',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Fluids and vasopressors do not fix an obstruction to blood returning to the heart; they buy seconds only. The signs that made the diagnosis the first time are all back. The air has to be let out again.',
          },
          {
            text: 'Intubate him and start positive-pressure ventilation first because his saturation is 86%, then deal with the chest',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'His saturation is low because the lung is collapsed and the circulation is obstructed, not because his airway has failed. Each positive-pressure breath would force more air into the pleural space, and the drugs used for intubation would remove what is left of his blood pressure. Ventilated patients with a tension pneumothorax can collapse within moments; decompress first.',
          },
        ],
        after: 'The physician performs a finger thoracostomy in the right side of the chest: air rushes out and his blood pressure recovers. A chest tube is placed through the same opening and connected to an underwater seal.',
      },
      {
        id: 'after-chest-tube',
        situation: [
          'The drain bubbles with each breath and the fluid in the tube swings. About 300 mL of blood runs into the bottle in the first minutes, then slows.',
          'He is breathing more easily, with breath sounds on both sides. His neck veins are now flat and his hands are cool.',
          'His blood pressure is better than before but has not come back to where it was on arrival.',
        ],
        vitals: { hr: 120, bp: '96/60', rr: 26, spo2: 95, on: '15 L/min non-rebreather mask', gcs: 15, other: ['Chest drain: bubbling, swinging, 300 mL of blood so far', 'Neck veins flat, cool hands'] },
        question: 'The drain is working but he still has a fast pulse and a lowish blood pressure. What do you do?',
        options: [
          {
            text: 'Reassess from the start: check the drain and its output, look for bleeding (a [[cond.hemothorax|hemothorax]] or another source) and for [[cardiac-tamponade|cardiac tamponade]] with bedside ultrasound, send a blood count and [[lab.type-and-screen|type and screen]], and confirm the drain position on a radiograph',
            quality: 'best',
            feedback: 'When decompression does not fully restore the circulation, another cause must be found. Blood in the drain with flat neck veins and cool hands suggests blood loss, and a hemothorax often travels with a traumatic pneumothorax. Tamponade is the other obstructive cause after chest trauma: there the neck veins are distended, breath sounds are equal and heart sounds are muffled, which is not his picture, and ultrasound settles it quickly. The drain output from now on is one of the most important numbers to record.',
          },
          {
            text: 'Take the bedside radiograph to confirm the drain position and lung re-expansion, and recheck his observations afterwards',
            quality: 'acceptable',
            feedback: 'A radiograph after drainage is needed and shows the tube, the lung and any remaining blood. On its own it does not explain a persisting fast pulse and low blood pressure. Pair it with a deliberate search for bleeding and a record of the drain output.',
          },
          {
            text: 'Put the remaining low blood pressure down to the pneumothorax settling, give more pain relief and wait for it to improve',
            quality: 'poor',
            feedback: 'Pain relief is needed for rib fractures, but the tension has been released and the circulation should have recovered. A fast pulse, cool hands and blood in the drain point to a second problem. Waiting lets continuing blood loss go unmeasured.',
          },
          {
            text: 'Clamp the drain so that he can be moved safely to the CT scanner',
            quality: 'harmful',
            feedback: 'A bubbling drain means air is still leaking from the lung. Clamping it closes the only way out, and the tension pneumothorax can return in the scanner, where it is hardest to treat. A drain is kept patent, on its underwater seal, below the chest and never clamped while it is bubbling.',
          },
        ],
        after: 'You reassess systematically, bloods are sent, and the ultrasound and radiograph are done at the bedside. Fluid resuscitation follows the trauma team\'s plan.',
      },
      {
        id: 'disposition',
        situation: [
          'Thirty minutes later he is comfortable enough to talk in full sentences. His hands are warmer.',
          'The drain still bubbles when he coughs. It has collected 350 mL of blood in total, with about 40 mL in the last half hour.',
          'The trauma surgeon has reviewed the results with you.',
        ],
        vitals: { hr: 102, bp: '112/70', rr: 22, spo2: 96, on: '6 L/min simple face mask', gcs: 15, other: ['Drain: 350 mL in total, about 40 mL in the last 30 minutes'] },
        results: [
          { label: 'Bedside chest radiograph', value: 'Drain in good position; right lung re-expanded; fractures of four right ribs; small amount of pleural fluid at the right base' },
          { label: 'Bedside ultrasound', value: 'No fluid around the heart; no free fluid in the abdomen; lung sliding present on both sides' },
          { id: 'lab.lactate', label: 'Lactate', value: '3.1 mmol/L', note: 'raised after a period of shock; to be repeated' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '13.2 g/dL', note: 'an early value can look normal despite blood loss; to be repeated' },
        ],
        question: 'Where does he go, and with what plan?',
        options: [
          {
            text: 'Admit him to a monitored trauma bed under the surgical team with the drain on its underwater seal and never clamped, regular recording of drain output, good pain control for the rib fractures, repeat blood tests and clear triggers for calling the surgeon',
            quality: 'best',
            feedback: 'He has had a tension pneumothorax twice within an hour, has a continuing air leak, a small hemothorax and several broken ribs. He needs continuous observation, a drain that stays patent, and pain control good enough to let him breathe deeply and cough. Brisk or continuing blood loss from the drain, or any return of instability, would prompt the surgeon to consider an operation, so the output is charted and the triggers are agreed in advance.',
          },
          {
            text: 'Arrange a chest CT now with a nurse escort, full monitoring and the drain unclamped and kept below his chest, then admit him to the monitored bed',
            quality: 'acceptable',
            feedback: 'Now that he is stable, a CT can define the lung, rib and other injuries, and moving him with monitoring, an escort and an open drain is the safe way to do it. Whether and when to scan is the trauma team\'s call. The admission plan afterwards is the same.',
          },
          {
            text: 'Admit him to a general ward bed with routine observations and no specific instructions about the drain',
            quality: 'poor',
            feedback: 'A chest drain is only as safe as the people watching it: swing, bubbling, output and position all need regular checks by staff who know what a change means. On routine observations, a blocked drain or a rise in blood loss could be missed for hours. Hand over the drain, the output so far and the triggers explicitly.',
          },
          {
            text: 'Remove the drain now, since the radiograph shows the lung is back up, and send him home with pain medicine',
            quality: 'harmful',
            feedback: 'The drain is still bubbling, so the lung is still leaking air; taking the tube out would let the pneumothorax come straight back, possibly under tension, at home. He also has a hemothorax and rib fractures that need watching. Removal is decided later by the responsible team, once the leak has stopped.',
          },
        ],
        after: 'He is admitted to a monitored trauma bed. The handover covers the two decompressions, the drain output so far and the agreed triggers for calling the surgeon.',
      },
    ],
    debrief: {
      diagnosis: 'Traumatic [[cond.tension-pneumothorax|tension pneumothorax]] of the right lung with rib fractures and a small [[cond.hemothorax|hemothorax]]; the tension returned when the decompression catheter kinked.',
      points: [
        'Tension pneumothorax is a clinical diagnosis: severe distress, absent breath sounds and a hyper-resonant chest on one side, with shock. Do not wait for imaging or for the windpipe to deviate.',
        'It is obstructive shock: the heart cannot fill. Fluids and vasopressors buy seconds; letting the air out is the treatment.',
        '[[proc.needle-decompression|Needle decompression]] is temporary and often fails. Reassess after it, be ready to repeat it or move to a finger thoracostomy, and always follow with a [[proc.chest-tube|chest tube]].',
        'Positive pressure (mask ventilation, CPAP, a ventilator) makes an undrained pneumothorax worse.',
        'If the circulation does not recover after decompression, look for another cause: a [[cond.hemothorax|hemothorax]] (dull chest, flat neck veins, blood loss) or [[cardiac-tamponade|cardiac tamponade]] (distended neck veins, equal breath sounds, muffled heart sounds).',
        'A chest drain is kept patent, on its underwater seal, below the chest and never clamped while bubbling; its output is charted.',
      ],
      pitfalls: [
        'Waiting for a radiograph in an unstable patient with the clinical signs of tension.',
        'Assuming the needle has worked because a catheter is in place.',
        'Missing tension in a bleeding patient because the neck veins are flat, or missing bleeding because the pneumothorax "explains everything".',
        'Sending a patient with a probable pneumothorax out of the resuscitation area unmonitored.',
      ],
    },
    refs: [
      'cond.tension-pneumothorax', 'cond.pneumothorax', 'cond.hemothorax', 'cardiac-tamponade', 'proc.needle-decompression', 'proc.chest-tube',
      'proc.lung-ultrasound', 'proc.chest-radiography', 'drug.oxygen', 'cpap-niv', 'lab.lactate', 'lab.hemoglobin', 'lab.type-and-screen',
    ],
    sources: ['src.aha-ecc-2025', 'src.bts-pleural-2023', 'src.west-respiratory'],
    review: 'draft',
  },

  // ───────────────────────── 4. Anaphylaxis ─────────────────────────
  {
    id: 'respiratory.case.anaphylaxis',
    system: 'respiratory',
    title: 'Dessert at the restaurant',
    teaser: 'A 27-year-old with a hoarse voice, a tight chest and a rash, fifteen minutes after dessert',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'general'],
    difficulty: 1,
    patient: [
      '27-year-old woman at a restaurant with friends. You are the ambulance crew called to the table.',
      'History: peanut allergy since childhood, with one previous reaction that needed emergency treatment; [[cond.asthma|asthma]].',
      'Medicines: an [[albuterol]] reliever inhaler and an inhaled corticosteroid. She has been prescribed an epinephrine auto-injector but left it at home.',
      'Allergies: peanuts. No known drug allergies.',
      'This episode: symptoms began about 15 minutes after a dessert. A friend gave her an antihistamine tablet ten minutes ago and they waited to see whether it would work.',
    ],
    stages: [
      {
        id: 'at-the-table',
        situation: [
          'She sits slumped at the table, pale and frightened. Raised red hives cover her neck and arms, and her lips and tongue are swollen.',
          'Her voice is hoarse and she says her throat feels tight. You hear [[find.wheeze|wheeze]] without a stethoscope. She has vomited once.',
          'Her friend says, "The allergy tablet should kick in soon, right?"',
        ],
        vitals: { hr: 124, bp: '92/58', rr: 28, spo2: 91, on: 'room air', gcs: 15, other: ['Hoarse voice, swollen lips and tongue', 'Widespread hives'] },
        question: 'What is the first treatment?',
        options: [
          {
            text: 'Intramuscular [[epinephrine]] into the mid-outer thigh now: 0.5 mg of the 1 mg/mL solution (0.01 mg per kg up to 0.5 mg) or a 0.3 mg adult auto-injector, per protocol',
            quality: 'best',
            feedback: 'Skin changes together with airway swelling, wheeze, a low blood pressure and vomiting minutes after a known allergen is [[cond.anaphylaxis|anaphylaxis]]. Epinephrine is the first-line treatment in every setting: it tightens leaky blood vessels, reduces airway swelling, supports the heart and opens the bronchi. Delay in giving it is the most consistent finding in fatal reactions, and there is no absolute contraindication to it here.',
          },
          {
            text: 'Lay her down, give high-flow [[drug.oxygen|oxygen]] and attach the monitor while your partner draws up the epinephrine',
            quality: 'acceptable',
            feedback: 'Each of these is part of good care and nothing is wasted if the epinephrine follows within moments. They support her but do not reverse the reaction, so they must not come before the injection when one person can give it now. With an auto-injector in the bag, inject first.',
          },
          {
            text: 'Give a second antihistamine and a corticosteroid and reassess in ten minutes',
            quality: 'harmful',
            feedback: 'Antihistamines such as [[diphenhydramine]] relieve itch and hives only, and corticosteroids have a slow onset and unproven benefit. Neither treats airway swelling or shock. Giving them and waiting is a common mistake, and ten minutes is a long time for a swelling airway.',
          },
          {
            text: 'Help her use her own [[albuterol]] inhaler for the wheeze and see whether that settles things',
            quality: 'poor',
            feedback: 'Albuterol can ease wheeze, but only as a second-line treatment after epinephrine. It does nothing for the swelling in her throat or for her blood pressure. Wheeze that starts suddenly after an exposure, with hives and a low blood pressure, needs epinephrine first even in a patient with asthma.',
          },
        ],
        after: 'Epinephrine is injected into her outer thigh and the time is noted. Advanced life support has been requested.',
      },
      {
        id: 'position',
        situation: [
          'A minute after the injection she says she feels faint and "weird", and that her heart is pounding.',
          'She pushes her chair back and starts to get up: "I need some air. I\'ll walk out to the ambulance."',
          'Her breathing is noisy but she is moving air, and she is speaking in short sentences.',
        ],
        vitals: { hr: 128, bp: '88/54', rr: 28, spo2: 92, on: 'room air', gcs: 15, other: ['Feels faint', 'Epinephrine given 1 minute ago'] },
        question: 'How do you position and support her?',
        options: [
          {
            text: 'Lay her flat on the floor with her legs raised, give high-flow [[drug.oxygen|oxygen]], keep her there until the stretcher comes to her, and get intravenous access; raise her head and shoulders a little only if lying flat makes her breathing worse',
            quality: 'best',
            feedback: 'Her blood vessels are wide open and leaking, so little blood is returning to her heart; lying flat with the legs up returns some of it. Oxygen treats the low saturation while the epinephrine works, and a pounding heart is an expected effect of the drug. She has both a circulation and a breathing problem, so the position is adjusted to what she tolerates, but she is not allowed to stand. Intravenous access is placed by those trained to do it.',
          },
          {
            text: 'Recline her on the stretcher with her head and shoulders partly raised and her legs up, with high-flow oxygen',
            quality: 'acceptable',
            feedback: 'This compromise suits a patient whose breathing is worse lying fully flat, and raising the legs still helps the circulation. With a systolic pressure of 88 mmHg, flatter is better if her breathing allows it. Watch both her blood pressure and her airway and adjust.',
          },
          {
            text: 'Before anything else, set up a nebulizer with [[albuterol]] for her wheeze',
            quality: 'poor',
            feedback: 'Albuterol for persisting wheeze is a reasonable adjunct after epinephrine, but it is not the priority while she feels faint with a low blood pressure. Position, oxygen and monitoring come first. The nebulizer can follow once she is lying down.',
          },
          {
            text: 'Help her stand and walk her to the ambulance, where the equipment is',
            quality: 'harmful',
            feedback: 'When a patient in anaphylactic shock stands up, the little blood returning to the heart drains toward the legs and the heart can empty. Sudden upright posture has been linked to collapse and death in anaphylaxis. Bring the stretcher and the equipment to her.',
          },
        ],
        after: 'She lies on the floor with her legs on a chair and an oxygen mask on. The stretcher is brought to the table and an intravenous line is placed.',
      },
      {
        id: 'second-dose',
        situation: [
          'Five minutes after the first dose she is still wheezy and her voice is still hoarse. She has vomited again, turned on her side.',
          'Her skin is pale and clammy between the hives. She answers questions but slowly.',
          'The paramedic unit has arrived.',
        ],
        vitals: { hr: 132, bp: '84/50', rr: 30, spo2: 94, on: '15 L/min non-rebreather mask', gcs: 14, other: ['First epinephrine dose 5 minutes ago', 'Hoarse voice and wheeze persist'] },
        question: 'She has not improved. What next?',
        options: [
          {
            text: 'Give a second dose of intramuscular [[epinephrine]] in the thigh now and run a rapid intravenous crystalloid fluid bolus (volume per protocol), keeping her flat',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Intramuscular epinephrine is repeated every 5 to 15 minutes while symptoms persist, and she still has airway, breathing and circulation problems at five minutes. A large part of her plasma has leaked out of the circulation, so rapid fluid is added for the low blood pressure. An EMT can typically give a second auto-injector dose where protocol allows and calls for the fluid.',
          },
          {
            text: 'Start the fluid bolus and a nebulizer of [[albuterol]], and give the second epinephrine dose if she is no better in a few more minutes',
            quality: 'acceptable',
            feedback: 'Fluid for the low blood pressure and albuterol for persisting wheeze are both recommended after epinephrine, and repeating the dose within 15 minutes stays inside the guidance. With her blood pressure still falling and her voice still hoarse, there is little reason to hold the second dose back. Earlier is safer.',
          },
          {
            text: 'Move on to intravenous [[methylprednisolone]] and [[diphenhydramine]] as the next line of treatment',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'These are adjuncts: the antihistamine eases itch and hives, and the corticosteroid acts slowly with unproven benefit. Neither raises her blood pressure or opens her airway. The next line of treatment after epinephrine that has not yet worked is more epinephrine, with fluid.',
          },
          {
            text: 'Push the full 1 mg cardiac arrest syringe of epinephrine into the vein to get a faster effect',
            quality: 'harmful',
            scope: ADVANCED,
            feedback: 'The dose and concentration used in cardiac arrest, given as a rapid intravenous push to a patient with a pulse, can cause dangerous heart rhythms, extreme blood pressure and injury to the heart muscle. Serious harm from epinephrine in anaphylaxis is linked mainly to intravenous bolus dosing errors. Intravenous epinephrine in anaphylaxis is a carefully titrated infusion for refractory cases, run by experienced clinicians with monitoring.',
          },
        ],
        after: 'A second intramuscular dose is given and fluid runs in quickly. Over the next few minutes her blood pressure rises and her voice begins to clear.',
      },
      {
        id: 'transport',
        situation: [
          'In the ambulance she is more alert and her color is better. Her voice is nearly normal and she can swallow.',
          'She still has an audible wheeze and says her chest feels tight, as it does with her asthma. The hives itch intensely.',
          'She asks, "I feel so much better. Do I really have to go to the hospital?"',
        ],
        vitals: { hr: 114, bp: '108/66', rr: 22, spo2: 96, on: '15 L/min non-rebreather mask', gcs: 15, other: ['Two epinephrine doses given', 'Persisting wheeze, itching'] },
        question: 'What do you do on the way?',
        options: [
          {
            text: 'Give nebulized [[albuterol]] for the persisting wheeze, keep her lying down and monitored, keep rechecking her voice, swallowing and breathing, have another epinephrine dose ready, and explain why she needs hospital observation',
            quality: 'best',
            feedback: 'After epinephrine, inhaled albuterol is the adjunct for wheeze that persists, which matters all the more in a patient with asthma. Her airway can swell again, so voice, [[find.stridor|stridor]] and swallowing are rechecked repeatedly. Symptoms can also return hours later without any new exposure (a biphasic reaction), which is why she is taken to hospital even though she feels better.',
          },
          {
            text: 'Give an antihistamine for the itching, now that epinephrine has been given, and continue monitored transport lying down',
            quality: 'acceptable',
            feedback: 'Once epinephrine has been given, an antihistamine is a reasonable second-line treatment for itch and hives, and monitored transport is right. It does nothing for her wheeze, which is the symptom that still needs treating. Add the albuterol.',
          },
          {
            text: 'Sit her fully upright, remove the monitor and oxygen since her numbers are normal, and let her walk into the department on arrival',
            quality: 'poor',
            feedback: 'She has only just recovered from shock, and standing or walking too soon can bring the low blood pressure back. Without monitoring, a return of airway swelling or a falling blood pressure would be noticed late. Keep her lying down and monitored and move her on the stretcher.',
          },
          {
            text: 'Agree that she has recovered, advise her to take antihistamines and let her go home with her friends',
            quality: 'harmful',
            feedback: 'She needed two doses of epinephrine for a reaction that affected her airway and circulation, and she has no auto-injector with her. If symptoms return at home, there would be no treatment and no one trained to give it. Everyone treated for anaphylaxis is transported for observation, even when symptoms have resolved.',
          },
        ],
        after: 'The nebulizer eases her wheeze. You pre-alert the emergency department and hand over the trigger, the time symptoms began, and the times of both epinephrine doses.',
      },
      {
        id: 'observation',
        situation: [
          'One hour after arrival in the emergency department she is sitting up in bed, comfortable, with fading hives and a clear chest.',
          'The department is full. A colleague suggests she could go home now with antihistamine tablets, since "the reaction is over".',
          'Her friends are waiting to drive her home.',
        ],
        vitals: { hr: 96, bp: '116/70', rr: 18, spo2: 98, on: 'room air', gcs: 15, other: ['Last epinephrine dose 75 minutes ago'] },
        question: 'What is the plan?',
        options: [
          {
            text: 'Keep her under observation for several more hours (the length set by local protocol, longer because the reaction was severe and needed two doses), with monitoring and epinephrine at hand',
            quality: 'best',
            feedback: 'Some patients have a second wave of symptoms hours after the first has resolved, without new exposure. Observation is longer after severe reactions or repeated epinephrine doses, and she had both; her asthma adds to her risk. If symptoms return she is in a place where epinephrine can be given within a minute. The exact period is a local decision made by the treating clinician.',
          },
          {
            text: 'Admit her overnight for observation',
            quality: 'acceptable',
            feedback: 'Admission certainly covers the period in which a biphasic reaction could occur, and some services do this after severe reactions. It may be longer than needed if she stays well, but it errs on the safe side. Local protocol and the clinician\'s judgment decide between a long observation and admission.',
          },
          {
            text: 'Give a dose of corticosteroid "to prevent a rebound" and discharge her within the hour',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Corticosteroids have a slow onset and their benefit in anaphylaxis, including in preventing a later reaction, is unproven. A dose is not a substitute for watching her. Discharge this early leaves her to face any return of symptoms away from help.',
          },
          {
            text: 'Discharge her now with antihistamine tablets, since she is well and the bed is needed',
            quality: 'poor',
            feedback: 'She looks well, and the pressure on beds is real. An hour is too soon after a severe reaction that needed two doses, and antihistamines would not treat a return of airway swelling or shock. She also still has no auto-injector, training or action plan.',
          },
        ],
        after: 'She stays in a monitored observation bed with the anaphylaxis kit beside her. The nurse asks her to call straight away if anything changes.',
      },
      {
        id: 'second-wave',
        situation: [
          'Three and a half hours after the reaction began, she presses the call bell. The hives are back over her chest and face, and her lips are swelling again.',
          'She says her throat is tightening and you hear wheeze. She has eaten and drunk nothing since she arrived.',
          'She looks frightened: "It\'s happening again."',
        ],
        vitals: { hr: 118, bp: '94/60', rr: 26, spo2: 93, on: 'room air', gcs: 15, other: ['No new exposure', 'Throat tightness has returned'] },
        question: 'What do you do, and what must happen before she eventually goes home?',
        options: [
          {
            text: 'Treat it as a biphasic reaction: intramuscular [[epinephrine]] in the thigh immediately, lay her flat, oxygen, call the physician, restart the observation period, and discharge later only with an auto-injector she has been trained to use, a written action plan and an allergy referral',
            quality: 'best',
            feedback: 'A second wave is treated exactly like the first: epinephrine first, without waiting. Airway swelling can progress quickly, so the most experienced airway clinician should know about her early. The observation period starts again, and because a further exposure is always possible, she leaves only with an auto-injector, the skill to use it, a written plan and a referral to an allergy specialist. Epinephrine is typically given by a nurse under standing orders.',
          },
          {
            text: 'Lay her flat, give oxygen, and call the physician to the bedside urgently with the epinephrine drawn up',
            quality: 'acceptable',
            feedback: 'For someone who cannot give epinephrine without an order, this is the right response: position, oxygen, help and the drug ready. Where standing orders exist, the injection should not wait for the physician to arrive. Every minute saved matters with a tightening throat.',
          },
          {
            text: 'Give an intravenous antihistamine and corticosteroid, as the reaction has already been treated with epinephrine twice',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'Earlier doses of epinephrine have long worn off and do not limit giving more. Antihistamines and corticosteroids do not treat a swelling airway or a falling blood pressure. Symptoms that return after epinephrine are a red flag that calls for epinephrine again.',
          },
          {
            text: 'Reassure her that this is anxiety after a frightening evening and coach slow breathing',
            quality: 'poor',
            feedback: 'Fear is understandable and real, but returning hives, lip swelling, wheeze and a lower blood pressure are objective signs, not panic. Coaching alone lets the reaction progress untreated. A panic attack can mimic parts of anaphylaxis; it does not cause hives or swelling.',
          },
        ],
        after: 'Epinephrine is given within a minute and her symptoms settle over the next quarter of an hour. She is observed for a further extended period and later goes home with two auto-injectors, training, a written action plan and an allergy clinic referral.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.anaphylaxis|Anaphylaxis]] to peanut with airway swelling, bronchospasm and shock, followed by a biphasic reaction.',
      points: [
        'Recognize it from the pattern: sudden skin or mucosal changes plus an airway, breathing or circulation problem after an exposure. Hives may be absent.',
        'Intramuscular [[epinephrine]] in the mid-outer thigh comes first: for adults 0.01 mg per kg of the 1 mg/mL solution up to 0.5 mg, or a 0.3 mg auto-injector. Repeat every 5 to 15 minutes if symptoms persist.',
        'Position matters: flat with legs raised for a circulation problem, more upright only if breathing demands it, and never standing or walking.',
        'Add high-flow [[drug.oxygen|oxygen]] and rapid intravenous fluid for a low blood pressure; [[albuterol]] for wheeze that persists after epinephrine.',
        'Antihistamines such as [[diphenhydramine]] and corticosteroids such as [[methylprednisolone]] are second-line: they ease skin symptoms or act slowly, and never replace epinephrine.',
        'Observe for hours afterwards, longer after a severe reaction or repeated doses, because symptoms can return. Discharge with an auto-injector, training, a written action plan and an allergy referral.',
      ],
      pitfalls: [
        'Giving an antihistamine and waiting to see whether it works.',
        'Letting a patient with a low blood pressure sit up, stand or walk.',
        'Using the wrong concentration or route of epinephrine: intramuscular dosing uses the 1 mg/mL solution, and the cardiac arrest syringe is not pushed into a vein.',
        'Treating sudden wheeze after an exposure as an asthma attack alone.',
      ],
    },
    refs: [
      'cond.anaphylaxis', 'cond.asthma', 'cond.upper-airway-obstruction', 'epinephrine', 'albuterol', 'diphenhydramine', 'methylprednisolone', 'drug.oxygen',
      'find.stridor', 'find.wheeze', 'anat.larynx',
    ],
    sources: ['src.anaphylaxis-2020', 'src.aha-ecc-2025', 'src.bts-oxygen-2017'],
    review: 'draft',
  },

  // ───────────────────────── 5. Hypertensive ("flash") cardiogenic pulmonary edema ─────────────────────────
  {
    id: 'respiratory.case.pulmonary-edema',
    system: 'respiratory',
    title: 'Drowning at three in the morning',
    teaser: 'A 68-year-old who woke gasping and cannot lie back down',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'respiratory-therapist', 'nursing-student'],
    difficulty: 2,
    patient: [
      '68-year-old woman at home. Her husband called at 3 a.m. because she woke suddenly, unable to breathe.',
      'History: high blood pressure for 20 years, type 2 diabetes, and heart failure with a "stiff heart" (see [[hfpef]]) diagnosed last year.',
      'Medicines: [[lisinopril]], a second blood pressure tablet, [[furosemide]] and metformin. She ran out of her blood pressure tablets five days ago. She takes no medicines for erectile dysfunction or pulmonary hypertension.',
      'Allergies: none known.',
      'This episode: well when she went to bed; no chest pain; onset over about 20 minutes.',
    ],
    stages: [
      {
        id: 'bedroom',
        situation: [
          'She sits on the edge of the bed, leaning forward on straight arms, drenched in sweat and gasping. She manages two or three words at a time: "Can\'t... lie... down."',
          'She coughs up pink, frothy sputum. You hear wet [[find.crackles|crackles]] to the middle of both lungs, with some [[find.wheeze|wheeze]].',
          'Her neck veins are raised. Her ankles are only slightly swollen. Her skin is clammy but her hands are warm.',
        ],
        vitals: { hr: 122, bp: '212/118', rr: 36, spo2: 84, on: 'room air', gcs: 15, other: ['Pink frothy sputum', 'Cannot lie flat'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Keep her sitting upright with her legs down, give [[drug.oxygen|oxygen]] titrated to the target saturation (94–98% in most acutely ill adults), record a 12-lead electrocardiogram while she sits, and get the [[cpap-niv|CPAP]] equipment ready',
            quality: 'best',
            feedback: 'Sudden breathlessness that is worse lying down, pink frothy sputum, crackles on both sides and a very high blood pressure are the picture of cardiogenic [[cond.pulmonary-edema|pulmonary edema]]. Sitting up with the legs down lets blood pool away from the lungs, and oxygen treats the hypoxemia. The electrocardiogram looks for a heart attack or an abnormal rhythm as the trigger and can be recorded sitting up.',
          },
          {
            text: 'Keep her upright, put on a non-rebreather mask and move quickly to the ambulance in a carry chair',
            quality: 'acceptable',
            feedback: 'Position and oxygen are right, and a carry chair keeps her upright on the way out. A saturation of 84% justifies high-concentration oxygen to start, turned down once she reaches the target. An early electrocardiogram and positive pressure are still needed, so do not let the move delay them for long.',
          },
          {
            text: 'Treat the wheeze as an asthma attack: give nebulized [[albuterol]] and reassess before doing anything else',
            quality: 'poor',
            feedback: 'Wheeze in an older adult with no asthma history is heart failure until proven otherwise: the airway walls are swollen with fluid ("cardiac asthma"). A bronchodilator does not remove that fluid and can speed up a heart that is already struggling. The crackles, frothy sputum and blood pressure point to the real cause.',
          },
          {
            text: 'Lay her flat on the stretcher so that you can record the electrocardiogram and examine her properly',
            quality: 'harmful',
            feedback: 'Lying flat sends more blood back to a heart that cannot move it forward, pushing still more fluid into her lungs. Patients with pulmonary edema can stop breathing within moments of being laid down. She has already told you what her body needs: everything can be done with her sitting up.',
          },
        ],
        after: 'She stays upright on a non-rebreather mask. Her saturation climbs to 89%. The 12-lead electrocardiogram shows a fast regular sinus rhythm with no ST-segment elevation.',
      },
      {
        id: 'positive-pressure',
        situation: [
          'In the ambulance she is still fighting for each breath and the crackles are unchanged.',
          'She is awake, follows instructions, is not vomiting, and her breath sounds are equal on both sides.',
          'She keeps saying, "I\'m drowning."',
        ],
        vitals: { hr: 124, bp: '204/112', rr: 34, spo2: 89, on: '15 L/min non-rebreather mask', gcs: 15, other: ['12-lead: sinus tachycardia, no ST elevation', 'Awake and cooperative'] },
        question: 'Oxygen alone is not enough. What do you start?',
        options: [
          {
            text: 'Start [[cpap-niv|CPAP]] by face mask (pressure per protocol), having checked that she is awake, can protect her airway, is not vomiting, has an adequate blood pressure and has no sign of a pneumothorax; hold the mask and coach her through the first minutes',
            quality: 'best',
            scope: NIV_START,
            feedback: 'Positive airway pressure reopens flooded air sacs and lowers the work of breathing. By raising pressure in the chest it also reduces the blood returning to the heart and the load the left ventricle pumps against, so it treats the lung and the heart together. She has none of the features that rule it out. An EMT applies it where trained and authorized, and otherwise calls for it.',
          },
          {
            text: 'Continue high-flow oxygen sitting up and transport rapidly with a pre-alert, because CPAP is not carried on this unit',
            quality: 'acceptable',
            feedback: 'Where CPAP is not available or not within scope, upright positioning, oxygen and fast transport with a warning to the hospital is the right plan. It supports her but does not interrupt the cycle driving the edema. Request an advanced unit that carries CPAP to meet you if that is quicker.',
          },
          {
            text: 'Give [[morphine]] to ease her distress and slow her breathing',
            quality: 'poor',
            scope: ADVANCED,
            feedback: 'Morphine was once routine here, but it is no longer, because of concerns about respiratory depression and worse outcomes in observational studies. Her distress comes from hypoxemia and flooded lungs; treating those relieves it. A drug that slows her breathing could tip a tiring patient into respiratory failure.',
          },
          {
            text: 'Move straight to [[rapid-sequence-intubation|rapid sequence intubation]], since she will probably tire',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'She is awake, cooperative and protecting her airway, which makes her a good candidate for noninvasive support, and that support often makes intubation unnecessary. Intubation is for failure of noninvasive support, exhaustion or a falling conscious level. Going to it first exposes her to the risks of the procedure and its drugs before a simpler treatment has been tried.',
          },
        ],
        after: 'The CPAP mask is on with a good seal, and you hold it with her while she finds a rhythm. Her saturation begins to rise.',
      },
      {
        id: 'vasodilator',
        situation: [
          'Five minutes into CPAP she is still breathing fast but nods when asked whether it is helping.',
          'Her blood pressure remains very high. She has no chest pain, and you have confirmed again that she takes no erectile dysfunction or pulmonary hypertension medicines.',
          'Her husband hands you the empty packets of her blood pressure tablets.',
        ],
        vitals: { hr: 118, bp: '198/108', rr: 30, spo2: 93, on: 'CPAP with oxygen', gcs: 15, other: ['No chest pain', 'Blood pressure tablets missed for 5 days'] },
        question: 'Which drug treatment comes next?',
        options: [
          {
            text: 'Give [[nitroglycerin]] per protocol under the CPAP mask, rechecking her blood pressure before each further dose',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'In cardiogenic pulmonary edema with a high blood pressure, a vasodilator lowers quickly both the pressure filling the heart and the pressure it pumps against, which is what is flooding her lungs. Her blood pressure allows it, and the cautions have been checked: no recent erectile dysfunction drug and no evidence of a heart attack affecting the right ventricle. Nitrates can drop the pressure sharply, so it is measured before each dose. Dose and route follow the local protocol.',
          },
          {
            text: 'Give intravenous [[furosemide]] per protocol as the first drug, and hold nitrates for now',
            quality: 'acceptable',
            scope: ADVANCED,
            feedback: 'A loop diuretic removes excess fluid and is part of treatment, so this is not wrong. It works more slowly than a vasodilator, and many patients with sudden hypertensive edema are not overloaded with fluid overall: the fluid is in the wrong place. With a blood pressure this high, vasodilation matters more than a large diuretic dose.',
          },
          {
            text: 'Give no drugs before hospital, since the CPAP is working and her blood pressure "is probably normal for her"',
            quality: 'poor',
            feedback: 'CPAP is helping, but the very high blood pressure is the engine of this episode, not her baseline: she has missed five days of treatment. Leaving it untreated keeps the pressure in her lung vessels high. Where protocol allows, a vasodilator is started alongside positive pressure.',
          },
          {
            text: 'Take the CPAP mask off and keep it off so that tablets can be given under her tongue more easily',
            quality: 'poor',
            feedback: 'The mask is doing a large share of the work, and her saturation will fall again without it. Medication can be given by lifting the mask for a moment and reseating it. Do not trade one effective treatment for another when she can have both.',
          },
        ],
        after: 'After two doses of nitroglycerin under the mask her blood pressure is 172/96 and she is speaking in short sentences. You pre-alert the emergency department and hand over on arrival with CPAP continuing.',
      },
      {
        id: 'fluid-question',
        situation: [
          'In the emergency department CPAP and a nitroglycerin infusion continue. She is tired but breathing more easily, with crackles now only at the lung bases.',
          'A bedside radiograph shows hazy shadowing spreading out from the center of both lungs. Her first blood results are back.',
          'A newer team member looks at the heart rate and the lactate and asks, "Shouldn\'t she get a fluid bolus?"',
        ],
        vitals: { hr: 110, bp: '164/94', rr: 26, spo2: 95, on: 'CPAP with oxygen', gcs: 15, other: ['Warm hands, alert', 'Passing urine'] },
        results: [
          { id: 'lab.ph', label: 'Arterial pH', value: '7.38' },
          { id: 'lab.paco2', label: 'PaCO2', value: '33 mmHg', note: 'low: she is still over-breathing, not tiring' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate (calculated)', value: '19 mEq/L', note: 'mildly low' },
          { id: 'lab.pao2', label: 'PaO2', value: '78 mmHg', note: 'on CPAP with added oxygen' },
          { id: 'lab.lactate', label: 'Lactate', value: '3.2 mmol/L', note: 'raised; repeat as she improves' },
          { id: 'lab.bnp', label: 'Natriuretic peptide', value: 'Raised', note: 'supports a cardiac cause; also raised by age and kidney disease' },
          { label: 'Bedside chest radiograph', value: 'Hazy central ("bat wing") shadowing on both sides; small pleural effusions' },
        ],
        question: 'How do you answer, and what is the plan?',
        options: [
          {
            text: 'No fluid bolus: continue CPAP and the vasodilator, give intravenous [[furosemide]] per protocol, repeat the lactate, and look for the trigger with a repeat electrocardiogram, [[lab.troponin|troponin]] and bedside heart ultrasound',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Her fast heart rate and raised lactate come from the work of breathing, the period of hypoxemia and a stressed circulation, not from a lack of fluid: her blood pressure is high, her hands are warm and her lungs are wet. Extra fluid would raise the pressure in her lung capillaries and refill the air sacs. The plan is to keep lowering that pressure, remove excess fluid, and find out why this happened; missed medication is likely, but a heart attack or rhythm problem must be excluded.',
          },
          {
            text: 'Hold fluids, continue the current treatment unchanged and repeat the blood gas and lactate in an hour',
            quality: 'acceptable',
            feedback: 'Withholding the bolus is correct, and rechecking the lactate will show it falling as she improves. What is missing is the next layer: a diuretic and a search for the trigger. Improvement on CPAP and nitrates is the time to look for the cause, not to stop.',
          },
          {
            text: 'Stop the CPAP now that her saturation is 95%, and continue the other treatments',
            quality: 'poor',
            scope: ['er-doctor', 'respiratory-therapist'],
            feedback: 'The saturation is 95% because of the CPAP. She is still breathing 26 times a minute with crackles, and stopping abruptly risks the air sacs flooding again. Positive pressure is weaned in steps as her breathing rate and work of breathing settle.',
          },
          {
            text: 'Give a 500 mL fluid bolus for the heart rate and lactate, as you would in sepsis',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'In this patient extra volume goes straight to a left heart that cannot handle what it already has, raising lung capillary pressure and worsening the edema she is only just clearing. Giving fluid for a fast heart rate in a patient with crackles is a common mistake. A raised lactate has many causes; it is read with the whole picture, never treated by reflex.',
          },
        ],
        after: 'No bolus is given. She receives intravenous furosemide and the nitroglycerin infusion is titrated to her blood pressure. The repeat electrocardiogram is unchanged, and bedside ultrasound shows a thick-walled left ventricle that squeezes well.',
      },
      {
        id: 'disposition',
        situation: [
          'Ninety minutes after arrival she is speaking in full sentences and asks for a drink. Crackles are heard only at the very bases.',
          'She has passed a large volume of urine. CPAP has been reduced in steps and she now manages on a nasal cannula.',
          'She says, "I feel fine now. I just need my tablets and I can go home."',
        ],
        vitals: { hr: 92, bp: '146/84', rr: 20, spo2: 96, on: '2 L/min nasal cannula', gcs: 15, other: ['Good urine output', 'Repeat lactate 1.6 mmol/L'] },
        question: 'What is the right disposition?',
        options: [
          {
            text: 'Admit her to a monitored cardiac bed: continued blood pressure control, fluid balance and daily weights, kidney function and electrolytes, a repeat troponin, and her long-term treatment restarted and reviewed before discharge with a plan so that she does not run out again',
            quality: 'best',
            feedback: 'She was close to respiratory failure two hours ago, and the edema can return as the acute treatment wears off. Monitoring catches a recurrence, a rhythm problem or a late troponin rise, and kidney function and potassium are watched after a diuretic. The cause was missed medication on top of a stiff ventricle, so long-term therapy is restarted and optimized as set out in [[hfpef]] and [[hfref]]. You can practice the cardiac side of cases like this in [[tool.case-simulator]].',
          },
          {
            text: 'Keep her in the emergency department observation unit overnight on a monitor, with cardiology review in the morning',
            quality: 'acceptable',
            feedback: 'A monitored bed with specialist review meets her immediate needs, and in some hospitals this is how such patients are managed. It works only if someone owns the tasks an admission would cover: repeat blood tests, fluid balance and restarting her medicines. Make sure that plan is written down.',
          },
          {
            text: 'Send her to an unmonitored general ward bed on oxygen, with "routine observations"',
            quality: 'poor',
            feedback: 'She needs more than routine observation tonight: blood pressure checks while vasodilators are adjusted, a watch on her heart rhythm, and urine output. On an unmonitored ward a return of the edema could be found late. Match the level of care to how sick she was, not only to how she looks now.',
          },
          {
            text: 'Give her a new supply of tablets and discharge her home, since she feels well',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Feeling well after CPAP, nitrates and a diuretic is the effect of treatments that are about to stop. The trigger has not yet been fully worked up, and a second episode at home could be worse than the first. Her wish to go home is reasonable; explain what the night in hospital is for.',
          },
        ],
        after: 'She is admitted to a monitored cardiac bed. Her usual medicines are restarted with a pharmacy plan for repeat supplies, and heart failure follow-up is arranged.',
      },
    ],
    debrief: {
      diagnosis: 'Acute cardiogenic [[cond.pulmonary-edema|pulmonary edema]] with severe hypertension ("flash" pulmonary edema) in a patient with heart failure with preserved ejection fraction ([[hfpef]]), triggered by missed blood pressure medicines.',
      points: [
        'Recognize it: sudden breathlessness that is worse lying flat, pink frothy sputum, crackles on both sides and, most often, a high blood pressure.',
        'Sit the patient up with the legs down and give [[drug.oxygen|oxygen]] to the target saturation; never lay them flat.',
        'Start [[cpap-niv|CPAP]] early in an awake patient with an adequate blood pressure: it treats the lung and unloads the heart.',
        'With a high blood pressure, a vasodilator such as [[nitroglycerin]] acts fastest; [[furosemide]] removes excess fluid. Many of these patients are not fluid overloaded overall, so vasodilation matters more than large diuretic doses.',
        'No fluid bolus for a fast heart rate or a raised [[lab.lactate|lactate]] in a patient with crackles and a high blood pressure.',
        'A low blood pressure changes everything: that is [[cardiogenic-shock|cardiogenic shock]], where vasodilators and CPAP may harm. Find the trigger every time; see [[hfref]] and [[hfpef]], and practice in [[tool.case-simulator]].',
      ],
      pitfalls: [
        'Laying the patient flat for an electrocardiogram, an examination or a move.',
        'Treating "cardiac asthma" wheeze in an older adult with bronchodilators alone.',
        'Giving nitrates without checking the blood pressure and asking about erectile dysfunction drugs, or giving them to a patient in shock.',
        'Stopping CPAP abruptly because the saturation looks good while it is on.',
      ],
    },
    refs: [
      'cond.pulmonary-edema', 'hfpef', 'hfref', 'cardiogenic-shock', 'cpap-niv', 'nitroglycerin', 'furosemide', 'drug.oxygen', 'find.crackles',
      'lab.bnp', 'lab.troponin', 'lab.lactate', 'lab.paco2', 'proc.chest-radiography', 'tool.case-simulator', 'tool.lung-sounds',
    ],
    sources: ['src.hf-2022', 'src.bts-oxygen-2017', 'src.west-respiratory'],
    review: 'draft',
  },
];

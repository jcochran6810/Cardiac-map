import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Digestive cases, part A: five simulated abdominal emergencies. Patients are synthetic and every value is a teaching value.
 * Each case follows its canonical condition page (same priorities and cautions); no drug doses are given.
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const HOSPITAL_ORDERS: PlatformRole[] = ['er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 1. Bleeding peptic ulcer with shock ─────────────────────────
  {
    id: 'digestive.case.upper-gi-bleed-shock',
    system: 'digestive',
    title: 'Vomiting blood with a fast pulse',
    teaser: 'A 58-year-old man who fainted in the bathroom after passing black stool',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '58-year-old man, a warehouse supervisor, brought in by ambulance after fainting at home.',
      'History: knee osteoarthritis. No known liver disease, and he drinks little alcohol.',
      'Medicines: an over-the-counter [[drug.nsaids|nonsteroidal anti-inflammatory drug]] several times a day for the past month. No blood thinners.',
      'Allergies: none known.',
      'This episode: two days of black, tarry stool ([[find.melena|melena]]) and upper abdominal discomfort, then two episodes of vomiting dark red blood ([[find.hematemesis|hematemesis]]) this morning.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'He lies pale and sweating on the stretcher, anxious but answering questions in full sentences.',
          'His hands are cool and his capillary refill is slow. There is dried blood around his mouth. His abdomen is soft with mild epigastric tenderness and no guarding.',
          'The crew report that he became light-headed each time they sat him up.',
        ],
        vitals: { hr: 126, bp: '88/54', rr: 24, spo2: 96, on: 'room air', temp: 36.4, gcs: 15, other: ['Cool, clammy skin', 'Capillary refill about 4 seconds'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Ask for a full set of blood tests and wait for the hemoglobin result to decide how serious the bleed is',
            quality: 'poor',
            feedback: 'In the first hours of a bleed the [[lab.hemoglobin|hemoglobin]] can look almost normal, because whole blood has been lost and the body has not yet diluted what remains. His pulse, blood pressure and skin already show [[cond.hemorrhagic-shock|hemorrhagic shock]]. Blood tests are sent, but resuscitation does not wait for them.',
          },
          {
            text: 'Call for senior help, lay him flat with monitoring, place two large-bore intravenous lines, send blood for a count, clotting tests and a [[lab.crossmatch|crossmatch]], and start a small bolus of [[drug.crystalloids|crystalloid]] while blood is requested',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'A fast pulse, low blood pressure, cool skin and fainting with [[cond.upper-gi-bleeding|upper gastrointestinal bleeding]] mean shock from blood loss. Two large lines give a route for rapid transfusion, the crossmatch starts the clock on blood, and a modest crystalloid bolus supports the circulation until blood arrives. Roles that do not cannulate get help, keep him flat, give oxygen if the saturation falls and prepare the equipment.',
          },
          {
            text: 'Place one intravenous line, give an [[drug.antiemetics|antiemetic]] and move him to a monitored bay for the physician to see',
            quality: 'acceptable',
            feedback: 'Access, monitoring and a physician review are all needed, and settling the vomiting is kind. One small line is not enough for a patient who may need blood quickly, and nobody has yet been told how sick he is. Add a second large line and escalate now.',
          },
          {
            text: 'Sit him upright and pass a [[proc.nasogastric-tube|nasogastric tube]] to wash out the stomach before anything else',
            quality: 'harmful',
            feedback: 'Sitting a patient in shock upright lowers the blood flow to the brain and he is likely to faint again. Washing out the stomach does not stop bleeding or change the outcome, and it delays access and blood. Resuscitation comes first.',
          },
        ],
        after: 'Two large lines are in, blood has gone to the laboratory and the blood bank, and a crystalloid bolus is running. Senior help arrives.',
      },
      {
        id: 'first-results',
        situation: [
          'After the first bolus his pulse and blood pressure have barely changed. He vomits another large cupful of dark red blood with clots.',
          'He remains alert and can protect his airway. The blood bank says crossmatched blood will take a while; emergency-release red cells are available now.',
        ],
        vitals: { hr: 128, bp: '86/50', rr: 26, spo2: 96, on: 'room air', gcs: 15, other: ['Ongoing hematemesis'] },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '10.4 g/dL', note: 'early value; expected to fall as fluid shifts and fluids dilute it' },
          { id: 'lab.bun', label: 'Blood urea nitrogen', value: '48 mg/dL', note: 'raised out of proportion to creatinine, as digested blood is absorbed' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.1 mg/dL' },
          { id: 'lab.lactate', label: 'Lactate', value: '4.6 mmol/L', note: 'raised: tissues are short of oxygen' },
          { id: 'lab.pt-inr', label: 'INR', value: '1.1' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '236 x10^9/L' },
        ],
        question: 'He is still in shock and still bleeding. What now?',
        options: [
          {
            text: 'Start [[proc.blood-transfusion|transfusion]] of [[drug.packed-red-blood-cells|red cells]] now with emergency-release units, and be ready to activate the [[proc.massive-transfusion|massive transfusion]] protocol if the bleeding continues',
            quality: 'best',
            scope: HOSPITAL_ORDERS,
            feedback: 'He has lost blood, remains in shock and is still bleeding, so he needs blood, not more salt water. A restrictive hemoglobin threshold applies to patients who are stable; it is not a reason to hold blood from someone who is bleeding out with a "reasonable" early hemoglobin. Emergency-release units bridge the time until crossmatched blood is ready.',
          },
          {
            text: 'Keep giving crystalloid boluses until the systolic pressure is above 110 mmHg, and transfuse only if the hemoglobin falls below 7 g/dL',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'Large volumes of crystalloid dilute red cells and clotting factors, cool the patient and can dislodge clot, while carrying no oxygen. The 7 g/dL threshold is for stable patients; in active hemorrhage with shock, waiting for a number to fall means waiting for the patient to worsen.',
          },
          {
            text: 'Give a second crystalloid bolus while waiting for fully crossmatched blood',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'A second bolus may briefly lift the pressure, but it does not replace what he has lost and the shock has already failed to respond to the first. Emergency-release blood exists for exactly this gap.',
          },
          {
            text: 'Give an intravenous [[drug.proton-pump-inhibitors|proton pump inhibitor]] and call the endoscopy team, with transfusion to follow once they have seen him',
            quality: 'acceptable',
            scope: HOSPITAL_ORDERS,
            feedback: 'Both steps belong in his care: acid suppression is commonly started before endoscopy, and the endoscopist needs to know early. Neither treats shock. Blood should be running before, or at the same moment as, these calls.',
          },
        ],
        after: 'Red cells run through both lines. Over the next half hour his pulse falls to 104 and his systolic pressure rises to 106 mmHg. The vomiting stops.',
      },
      {
        id: 'stabilised',
        situation: [
          'He is warmer, less anxious and no longer light-headed lying flat. A repeat lactate is falling.',
          'He asks whether he can have something to drink and go home once the drip has finished, since he "feels fine now".',
        ],
        vitals: { hr: 102, bp: '108/64', rr: 20, spo2: 97, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin (after two units)', value: '8.6 g/dL' },
          { id: 'lab.lactate', label: 'Lactate', value: '2.4 mmol/L', note: 'improving' },
        ],
        question: 'The bleeding has paused. What is the plan for the next hours?',
        options: [
          {
            text: 'Discharge him with a proton pump inhibitor by mouth and an outpatient endoscopy appointment',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Outpatient care is only for the lowest-risk bleeds: normal vital signs, a normal hemoglobin and no fainting or melena. He arrived in shock and needed transfusion, so his risk of bleeding again is high. Try his numbers in [[tool.gi-bleed-triage]] to see how far he is from the low-risk group.',
          },
          {
            text: 'Arrange [[proc.upper-endoscopy|upper endoscopy]] right now, before any further resuscitation, because finding the source is the priority',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Endoscopy is the key test and treatment, but it is safest and most useful after the circulation has been restored. Rushing an unstable patient to endoscopy has not been shown to improve outcomes and adds sedation and airway risk. He is now nearly ready; a little more resuscitation comes first.',
          },
          {
            text: 'Admit him to a monitored bed and keep him nil by mouth with the proton pump inhibitor running; observe overnight and decide about endoscopy if he bleeds again',
            quality: 'acceptable',
            scope: HOSPITAL_ORDERS,
            feedback: 'Monitoring, fasting and acid suppression are all correct. Leaving endoscopy until he rebleeds is the weak point: a high-risk ulcer can be treated before it bleeds again, and guidelines advise endoscopy within about 24 hours of presentation for patients admitted with an upper gastrointestinal bleed.',
          },
          {
            text: 'Keep him nil by mouth in a monitored bed, continue the intravenous proton pump inhibitor, stop the anti-inflammatory drug, repeat the blood count, and arrange upper endoscopy within 24 hours once he is resuscitated',
            quality: 'best',
            scope: HOSPITAL_ORDERS,
            feedback: 'After resuscitation, early endoscopy finds the source and allows [[proc.endoscopic-hemostasis|endoscopic treatment]] of an ulcer that is likely to bleed again. Fasting keeps the stomach empty for the procedure. Stopping the anti-inflammatory drug removes the probable cause of a [[cond.peptic-ulcer-disease|peptic ulcer]]. Every role contributes by watching the trend in pulse, pressure and stool.',
          },
        ],
        after: 'He is moved to a monitored bed with endoscopy planned for the morning. A nurse records his observations every 15 minutes.',
      },
      {
        id: 'rebleed',
        situation: [
          'Two hours later he calls out, retches and vomits a large volume of bright red blood. He becomes drowsy and his speech slurs.',
          'He is gurgling with blood in his mouth and can no longer hold the suction catheter himself.',
        ],
        vitals: { hr: 138, bp: '74/40', rr: 30, spo2: 90, on: 'room air', gcs: 11, other: ['Bright red hematemesis, large volume', 'Gurgling airway noises'] },
        question: 'He has bled again and is deteriorating. What is your priority?',
        options: [
          {
            text: 'Give a further dose of the proton pump inhibitor and an antiemetic, and recheck him in 15 minutes',
            quality: 'poor',
            scope: HOSPITAL_ORDERS,
            feedback: 'Neither drug stops a spurting vessel or clears an airway. Fifteen minutes is a long time for a drowsy patient with blood in his mouth and a systolic pressure of 74 mmHg. This is the moment to call for everyone.',
          },
          {
            text: 'Lay him flat on his back so that blood returns to the heart, and put on a high-concentration oxygen mask',
            quality: 'harmful',
            feedback: 'A drowsy patient who is vomiting blood and lying flat on his back will breathe it in ([[cond.aspiration|aspiration]]). A mask over the face hides the mouth and traps vomit. He needs to be turned on his side with suction until the airway is secured.',
          },
          {
            text: 'Turn him on his side and [[proc.airway-suctioning|suction]] the mouth, call the emergency team and an airway operator, activate the [[proc.massive-transfusion|massive transfusion]] protocol, and call the endoscopist for an emergency procedure with the airway secured',
            quality: 'best',
            feedback: 'Three things now happen together. The airway comes first: he can no longer protect it, so positioning and suction buy time until [[proc.endotracheal-intubation|intubation]]. Balanced blood products replace what he is losing. Emergency endoscopy, done once the airway is safe, is how the bleeding is stopped; surgery or interventional radiology are the back-up if it fails.',
          },
          {
            text: 'Restart rapid transfusion through both lines and call the endoscopist, leaving the airway until the endoscopy team arrives',
            quality: 'acceptable',
            scope: HOSPITAL_ORDERS,
            feedback: 'Blood and the endoscopist are both urgently needed. The gap is the airway: with a falling conscious level and blood in the mouth, he may aspirate before anyone arrives. Side positioning and suction take seconds and any role can start them.',
          },
        ],
        after: 'He is intubated by the airway team with blood products running. Emergency endoscopy shows a duodenal ulcer with a visible bleeding vessel, which is treated successfully.',
      },
      {
        id: 'after-endoscopy',
        situation: [
          'In the intensive care unit the next morning he is awake, his breathing tube has been removed and his observations are steady.',
          'The endoscopy report: a single ulcer in the first part of the duodenum with a bleeding vessel, treated with clips and thermal therapy. No varices.',
          'He asks how to stop this from happening again.',
        ],
        vitals: { hr: 88, bp: '118/70', rr: 16, spo2: 97, on: 'room air', gcs: 15 },
        results: [{ id: 'lab.hemoglobin', label: 'Hemoglobin', value: '8.9 g/dL', note: 'stable on two measurements' }],
        question: 'What matters most for preventing another bleed?',
        options: [
          {
            text: 'Continue acid suppression as the endoscopy team advises, stop anti-inflammatory painkillers and offer safer pain relief such as [[drug.acetaminophen|acetaminophen]], test for Helicobacter pylori and treat it if found, and teach him the warning signs',
            quality: 'best',
            feedback: 'Most peptic ulcers come from anti-inflammatory drugs, Helicobacter pylori infection, or both. Acid suppression lets the ulcer heal; removing the cause stops the next one. He should know that black stool, vomiting blood or fainting mean an emergency call, not a clinic appointment.',
          },
          {
            text: 'Send him home on a proton pump inhibitor and tell him to take the anti-inflammatory drug only with food',
            quality: 'harmful',
            feedback: 'Food does not protect against ulcers from anti-inflammatory drugs: the damage comes mainly from blocking the prostaglandins that maintain the stomach lining, wherever the drug is absorbed. Restarting the cause days after a life-threatening bleed invites another.',
          },
          {
            text: 'Transfuse further red cells until his hemoglobin is back in the normal range before he leaves intensive care',
            quality: 'poor',
            scope: HOSPITAL_ORDERS,
            feedback: 'He is stable and no longer bleeding, so the restrictive threshold now applies: transfusing to a normal value adds the risks of [[cond.transfusion-reactions|transfusion]] and fluid overload without benefit. His marrow will rebuild the red cells, usually with iron replacement.',
          },
          {
            text: 'Continue acid suppression and stop the anti-inflammatory drug, with follow-up left to his primary care clinician',
            quality: 'acceptable',
            feedback: 'These are the two most important steps and follow-up is needed. What is missing is the test for Helicobacter pylori, which is easily forgotten at discharge and is a treatable cause of recurrence, and a clear explanation of the warning signs.',
          },
        ],
        after: 'He goes to the ward on acid suppression with the anti-inflammatory drug stopped, Helicobacter testing sent and a written list of warning signs.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.upper-gi-bleeding|Upper gastrointestinal bleeding]] from a duodenal [[cond.peptic-ulcer-disease|peptic ulcer]] caused by a nonsteroidal anti-inflammatory drug, with [[cond.hemorrhagic-shock|hemorrhagic shock]] and a rebleed that threatened the airway.',
      points: [
        'Judge a bleed by the patient, not the first [[lab.hemoglobin|hemoglobin]]: a fast pulse, low pressure, cool skin, fainting and a raised [[lab.lactate|lactate]] mean shock even when the early hemoglobin looks acceptable.',
        'Two large intravenous lines, an early [[lab.crossmatch|crossmatch]] and a call for help come before any investigation.',
        'Shock from bleeding is treated with blood. A restrictive transfusion threshold (commonly about 7 g/dL) is for stable patients, not for someone bleeding out.',
        'A [[lab.bun|urea nitrogen]] raised out of proportion to [[lab.creatinine|creatinine]] supports an upper source, because digested blood is absorbed as protein.',
        'Resuscitate first, then [[proc.upper-endoscopy|endoscopy]] within about 24 hours; endoscopy both finds the source and treats it. Practice risk grouping in [[tool.gi-bleed-triage]].',
        'A drowsy patient vomiting blood needs side positioning, suction and an airway operator before endoscopy.',
      ],
      pitfalls: [
        'Being reassured by a near-normal first hemoglobin.',
        'Pouring in crystalloid to reach a normal blood pressure while blood is delayed.',
        'Treating a proton pump inhibitor as if it were resuscitation: it supports healing and does not replace blood or endoscopy.',
        'Discharging without removing the cause: the anti-inflammatory drug continued, Helicobacter pylori never tested.',
      ],
    },
    refs: [
      'cond.upper-gi-bleeding', 'cond.peptic-ulcer-disease', 'cond.hemorrhagic-shock', 'find.hematemesis', 'find.melena', 'proc.upper-endoscopy',
      'proc.endoscopic-hemostasis', 'proc.blood-transfusion', 'proc.massive-transfusion', 'drug.packed-red-blood-cells', 'drug.proton-pump-inhibitors',
      'drug.crystalloids', 'drug.nsaids', 'lab.hemoglobin', 'lab.bun', 'lab.lactate', 'lab.crossmatch', 'tool.gi-bleed-triage',
    ],
    sources: ['src.ugib-acg-2021', 'src.rbc-transfusion-aabb-2023', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 2. Variceal hemorrhage ─────────────────────────
  {
    id: 'digestive.case.variceal-bleed',
    system: 'digestive',
    title: 'Known cirrhosis with massive hematemesis',
    teaser: 'A 52-year-old man with a swollen abdomen who is vomiting basins of blood',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'medical-student'],
    difficulty: 3,
    patient: [
      '52-year-old man brought in by ambulance from home, where his partner found him vomiting blood.',
      'History: [[cond.cirrhosis|cirrhosis]] from [[cond.alcohol-related-liver-disease|alcohol-related liver disease]], with [[find.ascites|ascites]]. He was told a year ago that he had "swollen veins in the gullet" and missed his follow-up endoscopy.',
      'Medicines: a water tablet (diuretic) that he takes irregularly. He stopped a beta blocker months ago because it made him tired.',
      'Allergies: none known. He still drinks alcohol most days.',
      'This episode: three large vomits of fresh red blood over one hour, with no abdominal pain beforehand.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'He is pale, sweaty and drowsy, but opens his eyes to voice and gives his name. His skin and the whites of his eyes are yellow ([[find.jaundice|jaundice]]).',
          'His abdomen is distended with fluid. There are spider-like blood vessels on his chest. As you watch, he vomits about a cupful of bright red blood into a basin.',
          'The paramedics have placed one intravenous line in his hand.',
        ],
        vitals: { hr: 132, bp: '84/48', rr: 26, spo2: 93, on: 'room air', temp: 36.2, gcs: 13, other: ['Capillary glucose 82 mg/dL', 'Fresh hematemesis continuing'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Position him on his side with suction at hand, call the senior clinician and an airway operator, add large-bore intravenous access, send a [[lab.crossmatch|crossmatch]] with clotting tests and request blood urgently',
            quality: 'best',
            feedback: 'Fresh blood in large volumes from a patient with cirrhosis and known varices is [[cond.variceal-bleeding|variceal bleeding]] until proven otherwise. Two things can kill him in minutes: blood in the airway and [[cond.hemorrhagic-shock|shock]]. Side positioning and suction protect the airway while help, access and blood are organised in parallel.',
          },
          {
            text: 'Give high-concentration [[drug.oxygen|oxygen]] by mask and take a full history from his partner about his alcohol use and medicines',
            quality: 'poor',
            feedback: 'The history matters and the partner should be asked, but not ahead of airway protection, access and blood. A mask over the mouth of a patient who is vomiting blood also needs someone watching it constantly.',
          },
          {
            text: 'Run crystalloid rapidly through the existing line, aiming for a normal blood pressure, while a colleague looks for a second vein',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Using the line you have and getting a second is reasonable for the first minutes. Two cautions: he needs blood, not litres of crystalloid, and in variceal bleeding driving the pressure up to normal raises the pressure in the portal veins and can restart the bleeding. Nobody has yet called for airway help.',
          },
          {
            text: 'Pass a nasogastric tube to see how much blood is in the stomach',
            quality: 'harmful',
            feedback: 'The source and the severity are already obvious. Passing a tube makes him gag and vomit with a falling conscious level and no airway protection, and it delays everything that helps. Tubes placed for bleeding varices are a specialist decision, made with the airway secured.',
          },
        ],
        after: 'He is on his side with suction running. A second large line is placed and blood is on its way. The airway operator is two minutes away.',
      },
      {
        id: 'airway',
        situation: [
          'He vomits again, a much larger amount this time, and stops answering questions. He moans and pushes at your hands when you suction him.',
          'There are coarse, wet sounds with each breath. The endoscopist has been called and asks whether he is "safe to scope".',
        ],
        vitals: { hr: 136, bp: '80/46', rr: 30, spo2: 89, on: '15 L/min mask, repeatedly removed for suction', gcs: 9, other: ['Large fresh hematemesis', 'First unit of red cells running'] },
        question: 'How should his airway be managed?',
        options: [
          {
            text: 'Give a sedative so that he stops fighting the suction and the mask',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Sedation without a secured airway removes what is left of his cough and gag while his stomach is full of blood. His liver also clears sedatives slowly. He is agitated because he is in shock and short of oxygen.',
          },
          {
            text: 'Keep him on his side with continuous suction and go straight to endoscopy, since stopping the bleeding will solve the airway problem',
            quality: 'poor',
            feedback: 'Endoscopy needs him on his side with an instrument in his throat, often with sedation, while the stomach is full of blood. With a conscious level this low he is very likely to aspirate. Guidelines advise securing the airway before endoscopy when consciousness is impaired or blood is being vomited actively.',
          },
          {
            text: 'Continue suction and resuscitation with blood, and have the most experienced operator perform [[proc.endotracheal-intubation|intubation]] before endoscopy, with suction and a back-up plan ready',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'A falling conscious level with ongoing hematemesis is the standard reason to intubate before endoscopy. It is a high-risk intubation: blood hides the view and the drugs can drop an already low blood pressure, so blood is kept running, two suction units are ready and the most experienced person does it. See [[rapid-sequence-intubation]]. Other roles prepare equipment, keep suctioning and keep the blood running.',
          },
          {
            text: 'Insert an oral airway, keep suctioning and support his breathing with a bag and mask until the endoscopist arrives',
            quality: 'acceptable',
            feedback: 'For a role that does not intubate, opening the airway, suctioning and calling for an airway operator is the correct bridge. Bag-mask breaths push air and blood into the stomach and lungs, so use them only if he stops breathing adequately. The definitive answer is a cuffed tube in the trachea.',
          },
        ],
        after: 'He is intubated with blood running. His saturation rises to 97% and the tube is suctioned clear. Endoscopy is being set up in the resuscitation room.',
      },
      {
        id: 'before-endoscopy',
        situation: [
          'He is ventilated and sedated. Three units of red cells have been given and his blood pressure has come up.',
          'The endoscopist will be ready in 30 minutes and asks what has been started. A colleague suggests "filling him up" with more fluid and giving plasma to bring the INR down.',
        ],
        vitals: { hr: 112, bp: '98/58', spo2: 98, on: 'ventilator', temp: 36.0, other: ['No fresh blood from the mouth for 10 minutes'] },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin (after three units)', value: '7.8 g/dL' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '68 x10^9/L', note: 'low, as is common with an enlarged spleen in portal hypertension' },
          { id: 'lab.pt-inr', label: 'INR', value: '1.9', note: 'reflects reduced liver synthesis; a poor guide to bleeding risk in cirrhosis' },
          { id: 'lab.bilirubin', label: 'Total bilirubin', value: '4.2 mg/dL' },
          { id: 'lab.albumin', label: 'Albumin', value: '2.6 g/dL' },
          { id: 'lab.lactate', label: 'Lactate', value: '5.1 mmol/L' },
        ],
        question: 'What should be running before the endoscope goes in?',
        options: [
          {
            text: 'Transfuse red cells to a hemoglobin of 10–12 g/dL and give several litres of crystalloid so that he is "well filled" for the procedure',
            quality: 'harmful',
            scope: HOSPITAL_ORDERS,
            feedback: 'Varices bleed because the pressure in the portal vein is high ([[cond.portal-hypertension|portal hypertension]]). Overfilling the circulation pushes that pressure higher and can restart or worsen the bleeding, and extra fluid ends up as ascites. A restrictive strategy, with a hemoglobin target of roughly 7–8 g/dL, is advised.',
          },
          {
            text: 'Start a vasoactive drug such as [[drug.octreotide|octreotide]] and a preventive antibiotic per protocol, and transfuse red cells cautiously to a hemoglobin of about 7–8 g/dL',
            quality: 'best',
            scope: HOSPITAL_ORDERS,
            feedback: 'These three measures are started as soon as variceal bleeding is suspected, without waiting for endoscopy. The vasoactive drug narrows the gut arteries and lowers portal pressure. Antibiotics are given because bacterial infection is common after a bleed in cirrhosis and makes rebleeding and death more likely. Restrictive transfusion avoids raising portal pressure.',
          },
          {
            text: 'Give [[drug.plasma-and-cryoprecipitate|plasma]] until the INR is normal, then proceed',
            quality: 'poor',
            scope: HOSPITAL_ORDERS,
            feedback: 'In cirrhosis the liver makes less of both clotting and anti-clotting proteins, so the [[lab.pt-inr|INR]] does not measure the tendency to bleed. Plasma adds volume, which raises portal pressure, and has not been shown to help; current consensus advises against giving it to correct the INR in this setting.',
          },
          {
            text: 'Start an intravenous proton pump inhibitor and continue red cells as needed until endoscopy',
            quality: 'acceptable',
            scope: HOSPITAL_ORDERS,
            feedback: 'Before endoscopy nobody can be certain the source is not an ulcer, so acid suppression is often started and is reasonable. It does nothing for varices. The treatments that change the outcome here, the vasoactive drug and the antibiotic, are still missing.',
          },
        ],
        after: 'Octreotide and an antibiotic are running. Endoscopy shows large esophageal varices with one actively spurting; rubber bands are placed.',
      },
      {
        id: 'banding-fails',
        situation: [
          'Despite several bands the varix keeps bleeding, and blood wells up faster than it can be suctioned. The endoscopist can no longer see.',
          'His blood pressure falls again in spite of ongoing transfusion. The interventional radiology team can be ready in about an hour.',
        ],
        vitals: { hr: 140, bp: '72/40', spo2: 96, on: 'ventilator', other: ['Massive transfusion protocol active', 'Blood filling the suction canister'] },
        question: 'Endoscopic treatment has failed. What is the next step?',
        options: [
          {
            text: 'Stop the octreotide, since it has clearly not worked, and replace it with a vasopressor to raise the blood pressure',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'The vasoactive drug is still lowering portal pressure and is continued for days after a variceal bleed. A general vasopressor may be needed for the circulation, but it does not control the bleeding point. The problem is mechanical and needs a mechanical answer.',
          },
          {
            text: 'Continue balanced transfusion and wait an hour for the radiology team without further measures',
            quality: 'poor',
            scope: HOSPITAL_ORDERS,
            feedback: 'Transfusion alone cannot keep pace with a varix bleeding at this rate, and an hour of uncontrolled hemorrhage brings acidosis, cold and clotting failure. A bridging measure is needed to hold the bleeding until definitive treatment.',
          },
          {
            text: 'Take him to the operating room for an emergency [[proc.laparotomy|laparotomy]]',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Opening the abdomen does not reach esophageal varices, and major surgery in decompensated cirrhosis with active bleeding carries a very high risk of death. The rescue treatments are tamponade as a bridge and a shunt that lowers portal pressure.',
          },
          {
            text: 'With the airway already secured, have a trained operator place [[proc.balloon-tamponade|balloon tamponade]] as a temporary bridge, and arrange an emergency [[proc.tips|transjugular intrahepatic portosystemic shunt]]',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'When drugs and banding fail, a balloon pressed against the varices holds the bleeding for a limited time while rescue treatment is organised. It is only a bridge and it can injure the esophagus, so it is placed by a trained operator in an intubated patient and left in for as short a time as possible. The shunt lowers portal pressure and is the definitive rescue. Some centers use a covered esophageal stent as the bridge instead.',
          },
        ],
        after: 'The balloon controls the bleeding. A shunt is placed that evening. Over the next days the team watches for confusion ([[cond.hepatic-encephalopathy|hepatic encephalopathy]]), infection and [[cond.acute-kidney-injury|kidney injury]].',
      },
    ],
    debrief: {
      diagnosis: 'Acute [[cond.variceal-bleeding|variceal bleeding]] from esophageal varices caused by [[cond.portal-hypertension|portal hypertension]] in [[cond.cirrhosis|cirrhosis]], with [[cond.hemorrhagic-shock|hemorrhagic shock]], an unprotected airway and failure of first-line endoscopic treatment.',
      points: [
        'Large-volume fresh hematemesis in a patient with cirrhosis is variceal until proven otherwise. Look for the signs of chronic liver disease: [[find.jaundice|jaundice]], [[find.ascites|ascites]], spider-like vessels.',
        'Protect the airway first: side positioning and suction, and intubation before endoscopy when consciousness is reduced or bleeding is brisk.',
        'Start a vasoactive drug such as [[drug.octreotide|octreotide]] and a preventive antibiotic as soon as the diagnosis is suspected, before endoscopy.',
        'Transfuse restrictively (hemoglobin about 7–8 g/dL) and avoid large crystalloid volumes: overfilling raises portal pressure and restarts bleeding.',
        'The [[lab.pt-inr|INR]] is a marker of liver function in cirrhosis, not a guide to bleeding risk; plasma to "correct" it is not advised.',
        'If banding fails: [[proc.balloon-tamponade|balloon tamponade]] as a short bridge in an intubated patient, then a [[proc.tips|portosystemic shunt]].',
      ],
      pitfalls: [
        'Resuscitating to a normal blood pressure and a normal hemoglobin.',
        'Sending a drowsy patient with a stomach full of blood to endoscopy without a secured airway.',
        'Forgetting the antibiotic because there is no fever.',
        'Missing what follows the bleed: [[cond.hepatic-encephalopathy|encephalopathy]] from the protein load of blood in the gut, infection, kidney injury and alcohol withdrawal.',
      ],
    },
    refs: [
      'cond.variceal-bleeding', 'cond.cirrhosis', 'cond.portal-hypertension', 'cond.alcohol-related-liver-disease', 'cond.hemorrhagic-shock',
      'cond.hepatic-encephalopathy', 'find.hematemesis', 'find.ascites', 'find.jaundice', 'drug.octreotide', 'proc.upper-endoscopy',
      'proc.endoscopic-hemostasis', 'proc.balloon-tamponade', 'proc.tips', 'proc.endotracheal-intubation', 'proc.massive-transfusion',
      'anat.portal-venous-system', 'lab.pt-inr', 'lab.platelet-count', 'tool.gi-bleed-triage',
    ],
    sources: ['src.portal-hypertension-baveno-vii', 'src.ugib-acg-2021', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 3. Appendicitis that perforates ─────────────────────────
  {
    id: 'digestive.case.appendicitis',
    system: 'digestive',
    title: 'Migrating pain to the right lower abdomen',
    teaser: 'A 22-year-old woman whose stomach ache moved overnight',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 1,
    patient: [
      '22-year-old woman, a college student, who walked into the emergency department bent slightly forward.',
      'History: previously well. No operations.',
      'Medicines: a combined oral contraceptive pill, with a few missed tablets this month. Her last period was about five weeks ago.',
      'Allergies: none known.',
      'This episode: a dull ache around the navel began yesterday evening with loss of appetite and one vomit. Overnight the pain moved to the right lower abdomen and became sharp. Bumps in the car on the way in hurt.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'She lies still with her right hip slightly bent and winces when she coughs.',
          'Her abdomen is soft on the left. In the right lower quadrant there is marked tenderness with [[find.peritonism|guarding]], and pressing on the left side brings on pain on the right.',
          'She has had no diarrhea, no burning on passing urine and no vaginal discharge. She rates the [[find.abdominal-pain|pain]] 7 out of 10.',
        ],
        vitals: { hr: 102, bp: '118/72', rr: 18, spo2: 99, on: 'room air', temp: 37.9, gcs: 15 },
        question: 'What is the right first set of actions?',
        options: [
          {
            text: 'Withhold all pain relief until the surgeon has examined her, so that the signs are not masked',
            quality: 'poor',
            feedback: 'This is an old teaching that has not held up: appropriate analgesia does not hide the signs that matter or delay the diagnosis, and leaving a patient in pain for hours is poor care. Give pain relief per protocol and examine again afterwards.',
          },
          {
            text: 'Tell her this is most likely a stomach bug, advise fluids and rest, and discharge her to return if it gets worse',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Pain that starts around the navel, moves to the right lower quadrant and comes with loss of appetite, a low fever and guarding is the classic story of [[cond.appendicitis|appendicitis]]. [[cond.gastroenteritis|Gastroenteritis]] causes diarrhea and vomiting more than localized tenderness. Sending her home risks perforation at home.',
          },
          {
            text: 'Keep her nil by mouth, give pain relief per protocol, obtain a [[lab.hcg|pregnancy test]], [[lab.urinalysis|urinalysis]] and blood tests, and place an intravenous line',
            quality: 'best',
            feedback: 'The history and examination point strongly to appendicitis, but in a woman of reproductive age the pelvic organs can produce the same picture. A pregnancy test comes before any imaging: it screens for [[cond.ectopic-pregnancy|ectopic pregnancy]], which can be fatal, and decides which imaging is safe. Fasting keeps her ready for surgery, and pain relief is given, not withheld.',
          },
          {
            text: 'Give pain relief and send her straight for an [[proc.abdominal-ct|abdominal CT scan]]',
            quality: 'acceptable',
            scope: HOSPITAL_ORDERS,
            feedback: 'Pain relief is right, and CT is an accurate test for appendicitis. The problem is the order: a late period and missed pills mean pregnancy must be excluded before a scan that uses radiation, and a positive test would change the whole differential.',
          },
        ],
        after: 'She has pain relief and is more comfortable. On re-examination the right lower quadrant tenderness and guarding are unchanged. Results begin to come back.',
      },
      {
        id: 'results',
        situation: [
          'With the pain eased she is able to give a fuller history: the pain came on gradually, not suddenly, and she has had no fainting or shoulder-tip pain.',
          'Tenderness remains greatest about two-thirds of the way from the navel to the right hip bone.',
        ],
        vitals: { hr: 98, bp: '116/70', rr: 16, spo2: 99, on: 'room air', temp: 38.0, gcs: 15 },
        results: [
          { id: 'lab.hcg', label: 'Urine pregnancy test (hCG)', value: 'negative' },
          { id: 'lab.wbc-count', label: 'White blood cell count', value: '14.2 x10^9/L', note: 'raised, mainly neutrophils' },
          { id: 'lab.crp', label: 'C-reactive protein', value: '62 mg/L', note: 'raised' },
          { id: 'lab.urinalysis', label: 'Urinalysis', value: 'a few white cells, no nitrite, no blood', note: 'an inflamed appendix lying near the ureter or bladder can cause this' },
        ],
        question: 'What should happen next?',
        options: [
          {
            text: 'Refer to the surgical team now and arrange imaging, usually ultrasound first in a young woman with CT if the ultrasound does not give the answer',
            quality: 'best',
            scope: HOSPITAL_ORDERS,
            feedback: 'The picture is likely appendicitis, so the surgeon is involved early and not only after the scan. Imaging confirms the diagnosis and looks for the conditions that imitate it. [[proc.abdominal-ultrasound|Ultrasound]] avoids radiation and also shows the ovaries, but it depends on the operator and often fails to show the appendix; CT is the usual next step. Local practice on which test comes first varies.',
          },
          {
            text: 'Treat for a [[cond.urinary-tract-infection|urinary tract infection]] with an oral antibiotic on the basis of the white cells in the urine',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'A few white cells in the urine without urinary symptoms do not make a urinary infection, and the localized guarding is not explained by one. The antibiotic may blunt the fever for a day while the appendix goes on to perforate. This is a well-known way that appendicitis is missed.',
          },
          {
            text: 'Observe her for several hours with repeat examinations and blood tests before involving anyone else',
            quality: 'poor',
            feedback: 'Watchful waiting with repeat examination has a place when the picture is unclear. Here the history, the examination and the blood tests all agree, so waiting adds time without adding information. Risk of perforation rises as time passes.',
          },
          {
            text: 'Arrange a [[proc.pelvic-ultrasound|pelvic ultrasound]] to look for an ovarian cause first, and call the surgeon only if it is normal',
            quality: 'acceptable',
            scope: HOSPITAL_ORDERS,
            feedback: 'Keeping the ovaries in mind is good practice: [[cond.ovarian-torsion|ovarian torsion]], a ruptured [[cond.ovarian-cysts|ovarian cyst]] and [[cond.pelvic-inflammatory-disease|pelvic inflammatory disease]] all imitate appendicitis. The gradual, migrating onset fits appendicitis better than torsion, which usually starts suddenly. Refer and image in parallel, not in sequence.',
          },
        ],
        after: 'The surgical resident examines her and agrees. Ultrasound does not show the appendix clearly; CT shows a swollen appendix with inflamed fat around it, no abscess and no free air. Her ovaries look normal.',
      },
      {
        id: 'plan',
        situation: [
          'The surgical team diagnoses uncomplicated appendicitis and offers a laparoscopic appendectomy later today.',
          'She asks whether she could "just take antibiotics" because she has exams next week. Meanwhile she says she is hungry and thirsty.',
        ],
        vitals: { hr: 96, bp: '114/70', rr: 16, spo2: 99, on: 'room air', temp: 38.1, gcs: 15 },
        question: 'How should she be looked after while the decision is made?',
        options: [
          {
            text: 'Let her eat a light meal, since the operation is not until later',
            quality: 'harmful',
            feedback: 'A full stomach at the start of an anesthetic raises the risk of [[cond.aspiration|aspiration]] and usually means the operation is postponed, while the appendix stays inflamed. Thirst is treated with intravenous fluid and mouth care.',
          },
          {
            text: 'Keep her nil by mouth with [[proc.intravenous-fluid-therapy|intravenous fluids]], continue pain relief, give the antibiotics the surgical team orders, and make sure the surgeon discusses both options and their trade-offs with her',
            quality: 'best',
            scope: HOSPITAL_ORDERS,
            feedback: 'Appendectomy is the standard treatment. Antibiotics alone are an accepted alternative for selected adults with uncomplicated appendicitis on imaging, at the cost of a real chance of recurrence, and it is the surgeon who has that conversation. Either way she needs fasting, fluids, pain relief and antibiotics now. Other roles keep her comfortable and report any change.',
          },
          {
            text: 'Keep her nil by mouth and continue pain relief; hold antibiotics until she is in the operating room',
            quality: 'acceptable',
            feedback: 'Fasting and pain relief are correct, and a preoperative antibiotic dose is timed around the incision. Once the diagnosis is made, though, the surgical team usually starts antibiotics; follow their order and do not leave the question open.',
          },
          {
            text: 'Tell her that antibiotics never work for appendicitis and that she has no choice but surgery',
            quality: 'poor',
            feedback: 'This is not accurate and it removes her from a decision that is hers to make. Antibiotic treatment works for many patients with uncomplicated disease, with a higher chance of the problem returning. Surgery remains the usual recommendation; say so honestly and let the surgeon explain.',
          },
        ],
        after: 'She chooses surgery. Antibiotics and fluids are running, and she is third on the emergency operating list.',
      },
      {
        id: 'perforation',
        situation: [
          'Three hours later she presses the call bell. She says the pain "suddenly eased for a few minutes" and has now spread across her whole abdomen.',
          'She is flushed and lies rigidly still. Her abdomen is hard and tender everywhere, and she cries out when the bed is bumped.',
        ],
        vitals: { hr: 128, bp: '96/58', rr: 26, spo2: 97, on: 'room air', temp: 39.2, gcs: 15, other: ['Generalized rigidity', 'Capillary refill 3 seconds'] },
        question: 'What has happened, and what do you do?',
        options: [
          {
            text: 'Give more pain relief and record the observations again in an hour, since she is already on the operating list',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'Pain relief is needed, but a patient who was stable and now has a rigid abdomen, a high fever, a fast pulse and a falling blood pressure has changed category. Being "on the list" protects nobody unless the surgeon knows that the urgency has changed.',
          },
          {
            text: 'Call the surgeon and the senior clinician to the bedside now, start the [[proc.sepsis-bundle|sepsis bundle]] with blood cultures, a lactate and a fluid bolus, and ask for the operation to be brought forward',
            quality: 'best',
            feedback: 'Brief relief followed by pain everywhere and a rigid abdomen suggests the appendix has burst, spilling infected contents into the abdomen ([[cond.gi-perforation|perforation]] with peritonitis). She now meets the picture of [[cond.sepsis|sepsis]]. Fluids and antibiotics support her, but the cure is source control: an operation now, not later on the list.',
          },
          {
            text: 'Sit her up and give an enema in case constipation is adding to the pain',
            quality: 'harmful',
            feedback: 'A rigid abdomen is peritonitis, not constipation. An enema raises the pressure inside an inflamed and probably perforated bowel and delays the only treatment that works. Laxatives and enemas are avoided in undiagnosed acute abdominal pain with peritoneal signs.',
          },
          {
            text: 'Start a fluid bolus and repeat the blood tests, then page the surgical team with the results',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Fluid is right and the tests will be wanted. The surgeon does not need a new white cell count to act on a rigid abdomen, and waiting for results delays the decision that matters. Call first, then send the tests.',
          },
        ],
        after: 'She goes to the operating room within the hour. The appendix has perforated; it is removed and the abdomen washed out. She recovers on the ward with a longer course of antibiotics.',
      },
    ],
    debrief: {
      diagnosis: 'Acute [[cond.appendicitis|appendicitis]], uncomplicated on imaging, that perforated while awaiting surgery and caused generalized peritonitis with [[cond.sepsis|sepsis]].',
      points: [
        'The classic sequence is vague pain around the navel, loss of appetite, then sharp pain in the right lower quadrant with tenderness and guarding. Many patients do not follow it exactly.',
        'Every woman of reproductive age with abdominal pain gets a [[lab.hcg|pregnancy test]] before imaging; [[cond.ectopic-pregnancy|ectopic pregnancy]] and [[cond.ovarian-torsion|ovarian torsion]] are the dangerous mimics.',
        'Give analgesia. It does not hide the diagnosis.',
        'Blood tests support the diagnosis but cannot exclude it; imaging and an early surgical opinion settle it. Explore where pain from different organs is felt in [[tool.abdominal-pain-map]].',
        'A sudden change to generalized pain with a rigid abdomen, fever and a fast pulse means perforation: escalate at once, treat as sepsis and expedite surgery.',
      ],
      pitfalls: [
        'Labeling localized right lower quadrant pain as gastroenteritis or a urinary infection.',
        'Reading a brief easing of pain as improvement.',
        'Assuming a patient on the operating list is safe without reassessment.',
        'Feeding a patient who is waiting for an operation.',
      ],
    },
    refs: [
      'cond.appendicitis', 'cond.gi-perforation', 'cond.sepsis', 'cond.ectopic-pregnancy', 'cond.ovarian-torsion', 'cond.pelvic-inflammatory-disease',
      'cond.gastroenteritis', 'find.abdominal-pain', 'find.peritonism', 'proc.abdominal-examination', 'proc.abdominal-ultrasound', 'proc.abdominal-ct',
      'proc.sepsis-bundle', 'lab.hcg', 'lab.wbc-count', 'lab.crp', 'tool.abdominal-pain-map',
    ],
    sources: ['src.appendicitis-wses-2020', 'src.ssc-2021', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 4. Perforated peptic ulcer ─────────────────────────
  {
    id: 'digestive.case.perforated-ulcer',
    system: 'digestive',
    title: 'Sudden severe pain with a rigid abdomen',
    teaser: 'A 67-year-old man who can name the minute his pain began',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '67-year-old man brought by ambulance from his home.',
      'History: several weeks of burning upper abdominal pain that eased with food, never investigated. High blood pressure. He smokes.',
      'Medicines: a blood pressure tablet, and daily [[drug.nsaids|anti-inflammatory tablets]] for back pain.',
      'Allergies: none known.',
      'This episode: ninety minutes ago, while watching television, a sudden severe pain struck the upper abdomen "like being stabbed" and spread across the whole abdomen. He now also has pain at the tip of his right shoulder.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'He lies completely still with his knees drawn up, breathing in shallow breaths, and asks you not to touch the stretcher.',
          'His abdomen does not move with breathing. It is hard as a board all over, and even light pressure causes severe [[find.abdominal-pain|pain]]. No bowel sounds are heard.',
          'He is pale and sweating, and fully alert.',
        ],
        vitals: { hr: 116, bp: '104/66', rr: 26, spo2: 95, on: 'room air', temp: 37.4, gcs: 15, other: ['Pain 10 out of 10', 'Shallow breathing'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Give an antacid and a [[drug.proton-pump-inhibitors|proton pump inhibitor]] by mouth for presumed indigestion and reassess in an hour',
            quality: 'harmful',
            feedback: 'A sudden onset, a board-like abdomen and a patient who will not move are the signs of generalized peritonitis, not indigestion. Anything swallowed may leak through a hole in the gut into the abdomen, and an hour is lost.',
          },
          {
            text: 'Press firmly and repeatedly over each part of the abdomen and test for rebound in every quadrant to pin down the source',
            quality: 'poor',
            feedback: 'One gentle examination has already shown generalized rigidity; that is the finding that drives the next steps. Repeated deep pressure and rebound testing cause severe pain and add nothing. See [[proc.abdominal-examination]] for gentler ways to show peritoneal irritation, such as asking the patient to cough.',
          },
          {
            text: 'Record a [[tool.ecg-12-lead|12-lead ECG]] and wait for cardiac blood tests before going further, since upper abdominal pain in a smoker can be a heart attack',
            quality: 'acceptable',
            feedback: 'Thinking of the heart is correct, and an ECG takes two minutes and should be done. A heart attack does not make the abdomen rigid, though, so the ECG runs alongside resuscitation and the surgical call and does not hold them up.',
          },
          {
            text: 'Recognise generalized [[find.peritonism|peritonitis]]: keep him nil by mouth, place intravenous access and start fluids, give intravenous pain relief per protocol, send blood tests, and call the senior clinician and the surgeon early',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'He can time the onset to the minute, and the abdomen is rigid: something has burst. The steps are the same whatever the organ. Nothing by mouth, a line, fluid because inflamed peritoneum takes up large volumes, proper analgesia and an early surgical call. Roles that do not cannulate keep him still and comfortable, give nothing by mouth and escalate.',
          },
        ],
        after: 'He has a line, fluids and intravenous pain relief, which lets him breathe a little more deeply. The ECG shows a fast regular rhythm with no signs of a heart attack.',
      },
      {
        id: 'imaging',
        situation: [
          'The surgical resident is on the way. The abdomen remains rigid after pain relief.',
          'A colleague asks which test will confirm the diagnosis fastest, and suggests "a camera test to look at the ulcer".',
        ],
        vitals: { hr: 112, bp: '108/68', rr: 24, spo2: 96, on: 'room air', temp: 37.8, gcs: 15 },
        results: [
          { id: 'lab.wbc-count', label: 'White blood cell count', value: '16.8 x10^9/L', note: 'raised' },
          { id: 'lab.lipase', label: 'Lipase', value: 'about 1.5 times the upper reference limit', note: 'mildly raised; can occur with a perforated ulcer and is well below the level typical of pancreatitis' },
          { id: 'lab.lactate', label: 'Lactate', value: '2.9 mmol/L', note: 'mildly raised' },
          { id: 'lab.troponin', label: 'Troponin', value: 'within the reference interval' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.3 mg/dL' },
        ],
        question: 'Which investigation fits best now?',
        options: [
          {
            text: 'An [[proc.abdominal-ct|abdominal CT scan]] without delay while resuscitation continues; an upright chest radiograph at the bedside is a quick first look if the scanner is not immediately free',
            quality: 'best',
            scope: HOSPITAL_ORDERS,
            feedback: 'Free air outside the gut confirms [[cond.gi-perforation|perforation]]. An upright [[proc.chest-radiography|chest radiograph]] may show air under the diaphragm within minutes, but it can be normal despite a perforation. CT finds small amounts of free air and fluid and often shows the site, which helps the surgeon plan. If he were too unstable for the scanner, the surgeon might operate on the clinical picture alone.',
          },
          {
            text: 'An [[proc.upper-endoscopy|upper endoscopy]] to see the ulcer directly',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Endoscopy inflates the stomach with gas. Through a hole, that gas and stomach contents are driven into the abdomen, making the contamination worse. Suspected perforation is a reason not to perform endoscopy.',
          },
          {
            text: 'An upright chest radiograph only; if there is no air under the diaphragm, perforation is excluded',
            quality: 'poor',
            scope: HOSPITAL_ORDERS,
            feedback: 'The radiograph is a reasonable quick test, but a normal film does not exclude perforation: small leaks, or leaks sealed off by nearby tissue, may show no free air. With a rigid abdomen a normal film leads to CT, not to reassurance.',
          },
          {
            text: 'An [[proc.abdominal-ultrasound|abdominal ultrasound]] at the bedside to look for free fluid and gallstones',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'Bedside ultrasound is fast and may show free fluid, and it can point to the gallbladder or the aorta as other causes. Gas in the bowel hides much of the view and it is a weak test for free air, so it does not replace CT here.',
          },
        ],
        after: 'CT shows free air under the diaphragm and around the liver, with fluid near the first part of the duodenum: a perforated ulcer. The surgeon books the operating room.',
      },
      {
        id: 'before-surgery',
        situation: [
          'The operating room will be ready in about 45 minutes.',
          'He has started retching. His mouth is dry and he has passed no urine since arriving. He asks for a drink of water and his usual tablets.',
        ],
        vitals: { hr: 118, bp: '100/62', rr: 24, spo2: 95, on: 'room air', temp: 38.3, gcs: 15, other: ['No urine passed for 3 hours'] },
        question: 'What should be done in the 45 minutes before surgery?',
        options: [
          {
            text: 'Let him take his usual tablets with a small glass of water so that his blood pressure is controlled for the anesthetic',
            quality: 'harmful',
            feedback: 'Anything swallowed can pass through the hole into the abdomen, and his blood pressure is low, not high: a blood pressure tablet now could tip him into shock. He stays strictly nil by mouth and essential medicines are given by vein.',
          },
          {
            text: 'Continue the fluids and pain relief and let the operating room team start antibiotics when he arrives',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Fluids and analgesia are right. In peritonitis with signs of infection, though, antibiotics are part of early treatment and should not wait three-quarters of an hour for a change of room.',
          },
          {
            text: 'Hold further fluids so that his lungs are dry for the anesthetic, and send him up as he is',
            quality: 'poor',
            feedback: 'He is short of fluid: inflamed peritoneum and bowel soak up litres, and his pulse, dry mouth and absent urine show it. Anesthetic drugs relax the blood vessels, and a patient who is still volume-depleted can lose his blood pressure at induction.',
          },
          {
            text: 'Give broad-spectrum intravenous antibiotics per protocol, continue fluids guided by pulse, pressure and urine output with a [[proc.urinary-catheterization|urinary catheter]], pass a [[proc.nasogastric-tube|nasogastric tube]] to empty the stomach, and give an intravenous proton pump inhibitor',
            quality: 'best',
            scope: HOSPITAL_ORDERS,
            feedback: 'The operation closes the hole, and this preparation makes it safer. Antibiotics treat the bacteria and stomach contents already in the abdomen. Fluid restores the volume lost into the inflamed peritoneum, and urine output shows whether it is enough. The tube empties the stomach, which limits further leakage and lowers the risk of [[cond.aspiration|aspiration]] at induction.',
          },
        ],
        after: 'Antibiotics are given, the stomach is drained and a catheter shows a small volume of dark urine. Fluids continue.',
      },
      {
        id: 'shock',
        situation: [
          'Twenty minutes later he becomes confused and restless. His skin is mottled over the knees.',
          'He has received a substantial fluid volume by protocol. The operating room calls to say they are ready, and a colleague suggests postponing "until he is more stable".',
        ],
        vitals: { hr: 132, bp: '82/44', rr: 30, spo2: 93, on: '4 L/min nasal oxygen', temp: 38.9, gcs: 14, other: ['Urine output very low over the last hour', 'Mottled knees'] },
        results: [{ id: 'lab.lactate', label: 'Lactate', value: '5.2 mmol/L', note: 'rising despite fluids' }],
        question: 'What is the right decision?',
        options: [
          {
            text: 'Postpone the operation and continue fluids on the ward until his blood pressure and lactate have returned to normal',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'He is deteriorating because stomach contents are still leaking into his abdomen. Fluids and drugs cannot make him stable while that continues, and each hour of delay to source control in [[cond.septic-shock|septic shock]] makes death more likely. Resuscitation and surgery happen together.',
          },
          {
            text: 'Start a vasopressor such as [[norepinephrine]] per protocol, continue resuscitation, involve the anesthetist and critical care, and go to the operating room now',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'A low blood pressure and a rising [[lab.lactate|lactate]] despite adequate fluid define septic shock, and a vasopressor is the next step. The source has to be controlled: resuscitation continues on the way to, and during, the operation. Critical care is told now because he will need them afterwards.',
          },
          {
            text: 'Give repeated large fluid boluses until the blood pressure responds, then transfer',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'He has already had a substantial volume without a response. More and more fluid at this point tends to end up in the lungs and tissues without restoring the pressure, and it delays both the vasopressor and the operation.',
          },
          {
            text: 'Transfer him to the operating room immediately and let the anesthetist manage the blood pressure there',
            quality: 'acceptable',
            feedback: 'Not delaying surgery is the right instinct, and the anesthetist will support his circulation. Moving a patient in shock without starting vasopressor support, and without warning the receiving team, risks a collapse in the corridor. Start what you can, and call ahead.',
          },
        ],
        after: 'He goes to the operating room on a vasopressor. The surgeon finds a perforated duodenal ulcer, closes it with a patch of fatty tissue and washes out the abdomen. He recovers in intensive care.',
      },
    ],
    debrief: {
      diagnosis: 'Perforated duodenal [[cond.peptic-ulcer-disease|peptic ulcer]] ([[cond.gi-perforation|gastrointestinal perforation]]) with generalized peritonitis progressing to [[cond.septic-shock|septic shock]].',
      points: [
        'Pain that begins at an exact moment, a patient who lies still and a rigid, silent abdomen mean generalized [[find.peritonism|peritonitis]]. Shoulder-tip pain comes from irritation of the diaphragm.',
        'First steps are the same whatever the organ: nil by mouth, intravenous access and fluid, proper analgesia, an early surgical call.',
        'Free air confirms perforation. An upright chest radiograph is quick but can be normal; [[proc.abdominal-ct|CT]] is more sensitive.',
        'Do not perform endoscopy or give anything by mouth when perforation is suspected.',
        'Before surgery: antibiotics, fluids guided by urine output, a nasogastric tube and acid suppression.',
        'Shock from peritonitis is treated by resuscitation and source control together. Surgery is not postponed to wait for stability that cannot come.',
      ],
      pitfalls: [
        'Calling a board-like abdomen indigestion, or stopping at a normal chest radiograph.',
        'Stopping at a mildly raised [[lab.lipase|lipase]] and diagnosing [[cond.acute-pancreatitis|pancreatitis]] when the abdomen is rigid.',
        'Missing peritonitis in older adults and people on corticosteroids, whose abdominal signs can be muted.',
        'Forgetting the mimics above the diaphragm: an ECG is quick and belongs in every older adult with upper abdominal pain.',
      ],
    },
    refs: [
      'cond.gi-perforation', 'cond.peptic-ulcer-disease', 'cond.septic-shock', 'cond.sepsis', 'find.peritonism', 'find.abdominal-pain', 'anat.peritoneum',
      'proc.abdominal-examination', 'proc.abdominal-ct', 'proc.chest-radiography', 'proc.nasogastric-tube', 'proc.laparotomy', 'proc.urinary-catheterization',
      'drug.proton-pump-inhibitors', 'drug.nsaids', 'norepinephrine', 'lab.lactate', 'lab.lipase', 'tool.abdominal-pain-map',
    ],
    sources: ['src.ssc-2021', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 5. Adhesive small bowel obstruction ─────────────────────────
  {
    id: 'digestive.case.small-bowel-obstruction',
    system: 'digestive',
    title: 'Vomiting, distension and no bowel movements',
    teaser: 'A 71-year-old woman with waves of cramping pain and a swollen abdomen',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 2,
    patient: [
      '71-year-old woman brought in by her daughter.',
      'History: removal of the uterus through an open abdominal incision 12 years ago, and removal of the appendix as a teenager. High blood pressure.',
      'Medicines: a thiazide diuretic for blood pressure.',
      'Allergies: none known.',
      'This episode: two days of cramping pain in the middle of the abdomen that comes in waves every few minutes, with repeated vomiting that has turned green and then brown. Her abdomen has swollen. She last opened her bowels two days ago and has passed no gas since yesterday.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'She looks tired and dry, with a coated tongue and sunken eyes. Between waves of pain she is comfortable; during them she draws up her knees.',
          'Her abdomen is [[find.abdominal-distension|distended]] and drum-like, with a long midline scar. It is mildly tender all over, with no guarding. Bowel sounds are loud and high-pitched, coming in rushes with the pain.',
          'She has just vomited a large amount of brown, foul-smelling fluid.',
        ],
        vitals: { hr: 108, bp: '106/64', rr: 20, spo2: 96, on: 'room air', temp: 37.2, gcs: 15, other: ['Dry mucous membranes', 'Dizzy on sitting up'] },
        question: 'What should the first assessment and actions include?',
        options: [
          {
            text: 'Keep her nil by mouth, place an intravenous line and start fluids, send blood tests including electrolytes and a lactate, and examine both groins and the scar for a hernia',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Colicky pain, vomiting, distension and no gas or stool together describe [[cond.bowel-obstruction|bowel obstruction]]; after abdominal surgery, bands of scar tissue (adhesions) are the commonest cause in the small bowel. She is volume-depleted from vomiting and from fluid trapped in the bowel. A hernia stuck in the groin or in the scar is a cause that is found only by looking, and it needs urgent surgery.',
          },
          {
            text: 'Give an [[drug.antiemetics|antiemetic]] and intravenous fluids, and discharge her with advice if the vomiting settles',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Fluids are needed, but this is not a stomach bug: [[cond.gastroenteritis|gastroenteritis]] causes diarrhea, not two days without gas, and does not distend the abdomen like a drum. Settling the vomiting briefly does not relieve a blockage.',
          },
          {
            text: 'Give a strong [[drug.laxatives|laxative]] by mouth and an enema for constipation',
            quality: 'harmful',
            feedback: 'A stimulant laxative drives the bowel to contract against a fixed blockage, which worsens pain and vomiting and can contribute to perforation. [[find.constipation|Constipation]] with vomiting, distension and no gas is obstruction until shown otherwise.',
          },
          {
            text: 'Place an intravenous line, start fluids and send her directly for an abdominal radiograph',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Fluids and imaging are both part of the plan. The step missed is the examination of the groins and scar, which takes a minute, and the blood tests that show how much the vomiting has cost her in fluid and electrolytes.',
          },
        ],
        after: 'She is fasting with fluids running. There is no hernia in either groin or in the scar. Blood results and a radiograph are back.',
      },
      {
        id: 'results',
        situation: [
          'The radiograph shows several dilated loops of small bowel with fluid levels and very little gas in the colon.',
          'She continues to retch and brings up more brown fluid. She has passed only a small amount of dark urine.',
        ],
        vitals: { hr: 106, bp: '108/66', rr: 20, spo2: 96, on: 'room air', temp: 37.3, gcs: 15 },
        results: [
          { id: 'lab.sodium', label: 'Sodium', value: '134 mEq/L' },
          { id: 'lab.potassium', label: 'Potassium', value: '3.0 mEq/L', note: 'low: lost in vomit and urine, and she takes a diuretic' },
          { id: 'lab.chloride', label: 'Chloride', value: '90 mEq/L', note: 'low' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '32 mEq/L', note: 'raised: metabolic alkalosis from loss of stomach acid' },
          { id: 'lab.bun', label: 'Blood urea nitrogen', value: '38 mg/dL', note: 'raised' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.4 mg/dL', note: 'raised; her usual value is not known' },
          { id: 'lab.lactate', label: 'Lactate', value: '1.6 mmol/L', note: 'within the reference interval' },
          { id: 'lab.wbc-count', label: 'White blood cell count', value: '10.8 x10^9/L' },
        ],
        question: 'How do you treat her now?',
        options: [
          {
            text: 'Give a prokinetic antiemetic to get the bowel moving and encourage sips of clear fluid',
            quality: 'harmful',
            scope: HOSPITAL_ORDERS,
            feedback: 'Drugs that speed gut movement are avoided in mechanical obstruction for the same reason as stimulant laxatives: they push against a blockage. Drinking adds to the fluid trapped above it and to the vomiting. An antiemetic that does not stimulate the gut is chosen instead.',
          },
          {
            text: 'Continue fluids with [[drug.potassium-chloride|potassium replacement]] per protocol, pass a [[proc.nasogastric-tube|nasogastric tube]] to drain the stomach, measure urine output, request an [[proc.abdominal-ct|abdominal CT scan]] with intravenous contrast and refer to the surgical team',
            quality: 'best',
            scope: HOSPITAL_ORDERS,
            feedback: 'Each step has a reason. Vomiting stomach acid causes a low chloride, [[find.metabolic-alkalosis|metabolic alkalosis]] and [[cond.hypokalemia|low potassium]], so the fluid must replace salt and potassium. The tube decompresses the bowel, relieves vomiting and protects against [[cond.aspiration|aspiration]]. CT shows where and why the bowel is blocked and whether its blood supply is threatened. Surgeons lead the care of obstruction even when no operation is planned.',
          },
          {
            text: 'Continue fluids, give an antiemetic and admit her for observation, with a nasogastric tube if the vomiting continues',
            quality: 'acceptable',
            scope: HOSPITAL_ORDERS,
            feedback: 'Fluids and admission are right, and not every patient with obstruction needs a tube. She has repeated brown, foul-smelling vomiting and a distended abdomen, which is when decompression helps most, and her low potassium has not been addressed.',
          },
          {
            text: 'Wait to refer until the scan shows whether an operation is needed, and hold fluids until the kidney results are repeated',
            quality: 'poor',
            feedback: 'Her raised creatinine and urea are most likely from volume depletion, which is a reason to give fluid, not to withhold it ([[cond.acute-kidney-injury]]). The surgical team wants to know about an obstructed patient at the start so that they can follow her examination over time.',
          },
        ],
        after: 'The tube drains more than a litre of brown fluid and she feels much better. CT shows a single point of narrowing in the small bowel with collapsed bowel beyond it, consistent with an adhesion, and no signs of a threatened blood supply.',
      },
      {
        id: 'conservative-plan',
        situation: [
          'The surgical team plans a trial of treatment without an operation: fasting, drainage and intravenous fluids, with review over the next one to three days.',
          'She is admitted to the surgical ward. Her pain is now mild and still comes in waves.',
        ],
        vitals: { hr: 92, bp: '118/70', rr: 18, spo2: 97, on: 'room air', temp: 37.1, gcs: 15, other: ['Urine output improving'] },
        question: 'What does good care look like during this trial?',
        options: [
          {
            text: 'Record observations once per shift and plan for the surgeon to examine her again in two days',
            quality: 'poor',
            feedback: 'A trial without an operation is safe only because someone keeps checking that it is still safe. The bowel can lose its blood supply within hours, and observations once per shift with one examination in two days would miss it.',
          },
          {
            text: 'Give regular strong opioid pain relief by the clock so that she stays comfortable, without asking about her pain in between',
            quality: 'poor',
            scope: HOSPITAL_ORDERS,
            feedback: 'She should not be left in pain, and analgesia is appropriate. A change in the pain is, however, the earliest warning of strangulation, so each dose is paired with a question and an examination. Opioids also slow the gut and can depress breathing in an older adult.',
          },
          {
            text: 'Repeat abdominal examinations and observations regularly, chart tube drainage, urine and fluids on a [[proc.fluid-balance-monitoring|fluid balance]] chart, recheck electrolytes, and escalate at once if pain becomes constant or she develops fever, a fast pulse or new tenderness',
            quality: 'best',
            feedback: 'Many adhesive obstructions settle with decompression and time. The purpose of the trial is to notice the ones that do not: pain that changes from waves to constant, fever, a rising pulse or localized tenderness suggest the bowel is losing its blood supply. Tube losses are replaced, because they contain salt and potassium. Every role watches for the change.',
          },
          {
            text: 'Remove the nasogastric tube and start a normal diet now that she feels better, to prevent weakness',
            quality: 'harmful',
            scope: HOSPITAL_ORDERS,
            feedback: 'She feels better because the tube is working, not because the blockage has gone; no gas or stool has passed. Food and removal of the tube bring back distension and vomiting, with a risk of aspiration. Feeding restarts stepwise once the bowel shows that it has opened.',
          },
        ],
        after: 'She is examined every few hours. Her potassium is corrected. By the evening the drainage is slowing, but she has still passed no gas.',
      },
      {
        id: 'strangulation',
        situation: [
          'At 4 a.m., eighteen hours after admission, she reports that the pain has changed: it no longer comes in waves, is constant and severe, and is worst in the lower right abdomen.',
          'That area is now very tender with guarding. Bowel sounds have become scarce. She looks grey and unwell.',
        ],
        vitals: { hr: 124, bp: '98/58', rr: 24, spo2: 95, on: 'room air', temp: 38.4, gcs: 15 },
        results: [
          { id: 'lab.lactate', label: 'Lactate', value: '3.9 mmol/L', note: 'was 1.6 on admission' },
          { id: 'lab.wbc-count', label: 'White blood cell count', value: '19.4 x10^9/L', note: 'was 10.8' },
        ],
        question: 'What does this change mean, and what do you do?',
        options: [
          {
            text: 'Arrange a repeat CT scan for the morning and continue the present plan until then',
            quality: 'poor',
            scope: HOSPITAL_ORDERS,
            feedback: 'The clinical picture has already answered the question. Hours spent waiting for a scan are hours of bowel without blood. If imaging is wanted, it is the surgeon who decides, now, and only if it does not delay the operation.',
          },
          {
            text: 'Increase her pain relief, give a fluid bolus and review her again at the morning round',
            quality: 'harmful',
            scope: HOSPITAL_ORDERS,
            feedback: 'Constant pain, fever, a fast pulse, localized guarding and a rising lactate are the signs of strangulation: the trapped loop is losing its blood supply. Left until morning it can die and perforate, turning a repair into a bowel resection in a septic patient.',
          },
          {
            text: 'Give a fluid bolus and take blood cultures, then page the on-call surgeon with the results',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Fluid and cultures are appropriate. The order is the problem: the call to the surgeon comes first, because the decision to operate does not depend on any further result.',
          },
          {
            text: 'Call the on-call surgeon to the bedside now and state that she has signs of strangulation, continue fluids, give antibiotics as ordered, keep her fasting with the tube on drainage, and prepare her for an emergency operation',
            quality: 'best',
            feedback: 'The trial of non-operative treatment ends when signs of a threatened blood supply appear. Say the word "strangulation" in the call so that the urgency is clear. A raised [[lab.lactate|lactate]] supports the concern, but a normal value would not have excluded it. An urgent [[proc.laparotomy|operation]] releases the band and removes any bowel that cannot recover (compare [[cond.mesenteric-ischemia]], where the blood supply fails for a different reason).',
          },
        ],
        after: 'She is in the operating room within the hour. A band of scar tissue is divided; the trapped loop is dusky but recovers its color and does not need to be removed. She passes gas two days later.',
      },
    ],
    debrief: {
      diagnosis: 'Adhesive small [[cond.bowel-obstruction|bowel obstruction]] after previous abdominal surgery, with volume depletion, [[cond.hypokalemia|hypokalemia]] and [[find.metabolic-alkalosis|metabolic alkalosis]] from vomiting, complicated by strangulation during a trial of non-operative treatment.',
      points: [
        'The four features of obstruction are colicky pain, vomiting, [[find.abdominal-distension|distension]] and no passage of gas or stool. After previous surgery, adhesions are the commonest cause in the small bowel.',
        'Always examine the groins and scars: a trapped hernia is a cause that is treated by urgent surgery.',
        'Treat with fasting, intravenous fluid that replaces salt and potassium, and [[proc.nasogastric-tube|nasogastric]] decompression. Vomiting stomach contents causes a low chloride, a low potassium and a raised bicarbonate.',
        '[[proc.abdominal-ct|CT]] shows the site and cause and looks for a threatened blood supply; the surgical team is involved from the start.',
        'Non-operative treatment is a trial with repeated examination. Constant pain, fever, a fast pulse, localized tenderness or guarding, or a rising lactate mean strangulation and an emergency operation.',
      ],
      pitfalls: [
        'Treating obstruction as constipation or gastroenteritis, and giving stimulant laxatives or prokinetic drugs.',
        'Being reassured by a normal lactate or white cell count when the examination has changed.',
        'Mistaking the relief from a working nasogastric tube for resolution.',
        'Confusing mechanical obstruction with [[cond.paralytic-ileus|paralytic ileus]], in which the bowel is quiet from the start and the pain is not colicky.',
      ],
    },
    refs: [
      'cond.bowel-obstruction', 'cond.paralytic-ileus', 'cond.mesenteric-ischemia', 'cond.hypokalemia', 'cond.acute-kidney-injury', 'find.abdominal-distension',
      'find.nausea-and-vomiting', 'find.constipation', 'find.metabolic-alkalosis', 'find.peritonism', 'proc.nasogastric-tube', 'proc.abdominal-ct',
      'proc.abdominal-examination', 'proc.fluid-balance-monitoring', 'proc.intravenous-fluid-therapy', 'proc.laparotomy', 'drug.potassium-chloride',
      'anat.small-intestine', 'lab.potassium', 'lab.chloride', 'lab.bicarbonate', 'lab.lactate',
    ],
    sources: ['src.openstax-ap2e', 'src.tietz'],
    review: 'draft',
  },
];

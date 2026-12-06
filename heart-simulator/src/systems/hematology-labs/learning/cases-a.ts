import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Hematology and laboratory medicine cases, part A (plan cases 1–5). Patients are synthetic and every value is a
 * teaching value, not a reference interval or a treatment target. Doses are left to local protocol and the drug label.
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const PRESCRIBER: PlatformRole[] = ['er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const HOSPITAL_IV: PlatformRole[] = ['er-nurse', 'er-doctor', 'nursing-student'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 1. Penetrating trauma with hemorrhagic shock ─────────────────────────
  {
    id: 'hematology-labs.case.trauma-hemorrhage',
    system: 'hematology-labs',
    title: 'Stab wound with a falling blood pressure',
    teaser: 'A 27-year-old with a single wound to the left upper abdomen who is getting paler on the way in',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'medical-student'],
    difficulty: 3,
    patient: [
      '27-year-old man, stabbed once in the left upper abdomen about 15 minutes ago. Police have secured the scene.',
      'History: none known. Medicines: none. Allergies: none known.',
      'There is one 2 cm wound below the left lower ribs with steady dark bleeding; no other wounds are found on a quick head-to-toe check.',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'He is lying on the pavement, pale and sweaty, answering questions but anxious. The night is cold and his clothes are wet.',
          'The wound oozes steadily. His radial pulse is fast and weak; his skin is cool to the elbow.',
          'Your partner asks whether to start two intravenous lines and a fluid bolus before you move him.',
        ],
        vitals: { hr: 124, bp: '96/62', rr: 24, spo2: 96, on: 'room air', gcs: 15, other: ['Capillary refill 4 seconds', 'Skin cool and clammy'] },
        question: 'What is your priority now?',
        options: [
          {
            text: 'Put up a large-volume crystalloid bolus on scene and run it until the blood pressure is back to normal before you move him',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'Large volumes of [[drug.crystalloids|crystalloid]] dilute clotting factors and platelets, cool the patient and can push the blood pressure up enough to dislodge fresh clot. The time spent also delays the only definitive treatment, which is surgery. In uncontrolled bleeding most trauma systems accept a lower blood pressure until bleeding is controlled.',
          },
          {
            text: 'Apply firm direct pressure with a dressing, keep him warm, load him quickly and go to the nearest trauma center with a pre-alert, starting access on the way',
            quality: 'best',
            feedback: 'He has signs of [[cond.hemorrhagic-shock|hemorrhagic shock]] from a wound that cannot be fully compressed, so he needs a surgeon and blood, not a longer scene. Pressure slows the external bleeding, insulation fights hypothermia (one arm of the lethal triad), and the pre-alert lets the hospital activate its team and [[proc.massive-transfusion|massive transfusion]] pathway before he arrives.',
          },
          {
            text: 'Place two large-bore intravenous lines on scene before moving him, then transport',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Access will be needed, so this is reasonable if it is quick. In penetrating torso trauma the clock matters most, and lines can usually be placed in the moving ambulance. Do not let repeated attempts hold you on scene.',
          },
          {
            text: 'Pack the wound tightly with gauze pushed deep into the abdomen and apply a [[dev.tourniquet|tourniquet]]-style binder around the waist',
            quality: 'poor',
            feedback: 'Wound packing and tourniquets are for compressible limb and junctional bleeding ([[proc.limb-hemorrhage-control]]). Pushing gauze into an abdominal stab wound does not reach the bleeding organ and can cause harm; a tight band around the waist does not stop intra-abdominal bleeding. Firm external pressure and fast transport are what help here.',
          },
        ],
        after: 'You leave the scene within minutes with a pressure dressing in place, a blanket over him and the trauma center alerted.',
      },
      {
        id: 'en-route',
        situation: [
          'In the ambulance he becomes quieter and slower to answer. You have one intravenous line in.',
          'The dressing is soaked through. His radial pulse is now hard to feel; a carotid pulse is present.',
          'Your service carries [[drug.tranexamic-acid|tranexamic acid]] for injured adults with significant bleeding, and some services carry blood.',
        ],
        vitals: { hr: 138, bp: '82/50', rr: 28, spo2: 95, on: 'room air', gcs: 14, other: ['About 30 minutes since injury', 'Radial pulse barely palpable'] },
        question: 'What do you give, and to what target?',
        options: [
          {
            text: 'Give small fluid boluses only to keep a radial pulse and his mental state, plus tranexamic acid per protocol (it works best given early); give blood instead of crystalloid if your service carries it',
            quality: 'best',
            scope: ADVANCED,
            feedback: 'This is permissive (hypotensive) resuscitation: enough volume to keep the brain and heart perfused while avoiding dilution and clot disruption. Tranexamic acid blocks the breakdown of clot (fibrinolysis); in a large trial (CRASH-2) its benefit in bleeding trauma patients was seen when it was started early, within the first hours after injury. Where prehospital blood is available it replaces lost oxygen-carrying capacity and clotting factors, which crystalloid cannot.',
          },
          {
            text: 'Run crystalloid wide open until the systolic pressure is above 120 mmHg',
            quality: 'harmful',
            scope: IV_TREATMENT,
            feedback: 'Chasing a normal pressure with crystalloid before the bleeding is controlled worsens [[cond.trauma-induced-coagulopathy|trauma-induced coagulopathy]] and can restart bleeding from clot that has formed. A palpable radial pulse and a talking patient are the usual working targets; the details are set by local protocol and are different in head injury.',
          },
          {
            text: 'Hold all fluids and drugs, concentrate on driving fast and reassess at the hospital',
            quality: 'acceptable',
            feedback: 'Speed is the most valuable treatment he can get, so this is not unreasonable for a short journey or for a crew who cannot give drugs. But his radial pulse is disappearing and his mental state is slipping: small boluses to restore a radial pulse, and early tranexamic acid where it is in scope, are part of good care on the way.',
          },
          {
            text: 'Stop the vehicle to place a second line and a urinary catheter so you can measure his urine output',
            quality: 'poor',
            feedback: 'Urine output is a useful marker of perfusion over hours, not minutes, and stopping the ambulance adds delay for a patient who needs an operating room. Keep moving; a second line can be tried during transport if it does not distract from his airway and breathing.',
          },
        ],
        after: 'He arrives in the trauma bay 25 minutes after injury plus transport, still speaking in short phrases. The trauma team is waiting.',
      },
      {
        id: 'trauma-bay',
        situation: [
          'The trauma team takes over. A bedside [[proc.fast-exam|FAST ultrasound]] shows free fluid around the spleen and in the pelvis.',
          'A first blood sample has gone to the laboratory, including a [[lab.type-and-screen|group and screen]]. Group-specific or crossmatched blood is not yet ready.',
          'His hemoglobin is only mildly low, and a junior colleague says that means the blood loss "cannot be that much".',
        ],
        vitals: { hr: 142, bp: '78/46', rr: 30, spo2: 95, on: '15 L/min non-rebreather', gcs: 13, temp: 35.4 },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '11.6 g/dL', note: 'early value; does not yet reflect the loss' },
          { id: 'lab.lactate', label: 'Lactate', value: '6.2 mmol/L', note: 'raised' },
          { id: 'lab.base-excess', label: 'Base excess', value: '-10 mmol/L', note: 'marked base deficit' },
          { id: 'lab.ph', label: 'pH (venous)', value: '7.21' },
        ],
        question: 'How do you resuscitate him now?',
        options: [
          {
            text: 'Wait for crossmatched red cells so that the blood is fully compatible, giving crystalloid meanwhile',
            quality: 'poor',
            feedback: 'A full [[lab.crossmatch|crossmatch]] takes time he does not have. Emergency group O red cells, and group AB or group A plasma as local policy allows, exist for exactly this situation; the sample already sent lets the laboratory switch to group-specific products quickly. Crystalloid while waiting only dilutes him further.',
          },
          {
            text: 'Give emergency group O red cells only, and add plasma later if the clotting tests come back abnormal',
            quality: 'acceptable',
            scope: HOSPITAL_IV,
            feedback: 'Starting blood immediately is right. Red cells alone, however, replace oxygen carriage but not clotting factors or platelets, and laboratory clotting results lag behind events in major bleeding. Most trauma systems give plasma (and platelets) early alongside red cells rather than waiting for abnormal results.',
          },
          {
            text: 'Decide the blood loss is moderate because the hemoglobin is above 10 g/dL, and give a crystalloid bolus while you wait for a repeat value',
            quality: 'harmful',
            feedback: 'In acute bleeding whole blood is lost, so the [[lab.hemoglobin|hemoglobin]] concentration falls only as fluid shifts in or is given; an early near-normal value is expected and falsely reassuring. His heart rate, blood pressure, [[lab.lactate|lactate]] and base deficit show severe shock. Acting on the single number delays the blood he needs.',
          },
          {
            text: 'Activate the massive transfusion protocol: give emergency red cells with plasma and platelets in a balanced ratio through a [[dev.rapid-infuser|blood warmer and rapid infuser]], and call the surgeon to take him to the operating room',
            quality: 'best',
            scope: HOSPITAL_IV,
            feedback: 'He meets any reasonable trigger for [[proc.massive-transfusion|massive transfusion]]: penetrating injury, hypotension, a positive FAST and a large base deficit. Balanced resuscitation with [[drug.packed-red-blood-cells|red cells]], [[drug.plasma-and-cryoprecipitate|plasma]] and [[drug.platelet-concentrate|platelets]] treats the coagulopathy as well as the anemia (the PROPPR trial compared 1:1:1 and 1:1:2 ratios). Warming every unit protects against hypothermia, and the definitive treatment is surgical control.',
          },
        ],
        after: 'The massive transfusion pathway is running and the operating room is being prepared. After several units, a new set of results arrives.',
      },
      {
        id: 'lethal-triad',
        situation: [
          'He has had several units of red cells and plasma and one pool of platelets. His blood pressure has come up a little.',
          'The anesthetist notices fresh oozing from the intravenous sites and his skin feels cold despite blankets.',
        ],
        vitals: { hr: 128, bp: '88/54', rr: 24, spo2: 98, on: '15 L/min non-rebreather', gcs: 14, temp: 34.9 },
        results: [
          { id: 'lab.ionized-calcium', label: 'Ionized calcium', value: '0.88 mmol/L', note: 'low' },
          { id: 'lab.fibrinogen', label: 'Fibrinogen', value: '110 mg/dL', note: 'low' },
          { id: 'lab.pt-inr', label: 'INR', value: '1.8' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '88 × 10⁹/L' },
          { id: 'lab.viscoelastic-testing', label: 'Viscoelastic test', value: 'Weak, slow-forming clot', note: 'if available' },
        ],
        question: 'What do these results call for?',
        options: [
          {
            text: 'Treat the triad of cold, acidosis and coagulopathy together: give intravenous calcium per protocol, actively warm him and his products, and replace fibrinogen (cryoprecipitate or concentrate) guided by the results',
            quality: 'best',
            scope: HOSPITAL_IV,
            feedback: 'Citrate in stored blood binds calcium, and [[lab.ionized-calcium|ionized calcium]] is needed for clotting and heart contraction, so low levels are common in massive transfusion and are corrected. Hypothermia slows clotting enzymes. [[lab.fibrinogen|Fibrinogen]] is often the first factor to run low in major bleeding, and [[lab.viscoelastic-testing|viscoelastic testing]], where available, helps target which product to give.',
          },
          {
            text: 'Give [[sodium-bicarbonate|sodium bicarbonate]] to correct the acidosis before giving any more products',
            quality: 'poor',
            feedback: 'His acidosis comes from poor tissue perfusion. Restoring circulating volume and stopping the bleeding corrects it; bicarbonate does not fix the cause, can lower ionized calcium further and adds a delay.',
          },
          {
            text: 'Stop giving products now that the blood pressure has improved, and repeat the full blood count in an hour',
            quality: 'harmful',
            feedback: 'He is still bleeding, cold and coagulopathic; a slightly better blood pressure reflects the transfusion, not control of the bleeding. Stopping now invites a further fall. Products continue, guided by repeated tests, until surgery has controlled the source.',
          },
          {
            text: 'Send another full set of clotting tests and wait for them before deciding on calcium or fibrinogen',
            quality: 'acceptable',
            feedback: 'Repeated testing is part of a good massive transfusion pathway, but these results already show what is needed. Low calcium and low fibrinogen in a bleeding patient are acted on now, and the repeat tests check the response.',
          },
        ],
        after: 'Calcium and cryoprecipitate are given, warmed air blankets are on, and the surgeon is ready.',
      },
      {
        id: 'definitive-control',
        situation: [
          'The surgeon arrives. Someone suggests a CT scan of the abdomen first "to know exactly what we are dealing with".',
          'He is still transfusion-dependent: his blood pressure dips each time the products pause.',
        ],
        vitals: { hr: 124, bp: '86/52', rr: 22, spo2: 98, on: '15 L/min non-rebreather', gcs: 14, temp: 35.3 },
        question: 'Where should he go next?',
        options: [
          {
            text: 'Keep him in the trauma bay with transfusion until his blood pressure is normal, then decide',
            quality: 'poor',
            feedback: 'In ongoing internal bleeding the blood pressure may not normalise until the source is controlled. Waiting for stability that cannot come only increases the volume transfused and the depth of the coagulopathy.',
          },
          {
            text: 'Go to the CT scanner first, with the transfusion running',
            quality: 'harmful',
            feedback: 'CT is the right test for a stable patient. For a patient who stays unstable with a positive FAST, the scanner is a dangerous place to deteriorate, and the scan delays control of bleeding that has already been located to the abdomen.',
          },
          {
            text: 'Go straight to the operating room for damage-control surgery, with the massive transfusion pathway continuing',
            quality: 'best',
            feedback: 'Damage-control surgery aims to stop the bleeding and control contamination quickly, then move the patient to intensive care to rewarm and correct the coagulopathy before definitive repair. Unstable patients with a positive FAST after penetrating trauma go to theatre, not to the scanner.',
          },
          {
            text: 'Arrange interventional radiology for embolization of the bleeding vessel',
            quality: 'acceptable',
            feedback: 'Angiographic embolization is valuable in selected patients, especially some stable ones with solid-organ injury, and in some centers in hybrid suites. For an unstable patient with penetrating abdominal trauma, the operating room is usually faster and more certain; this choice depends on the center.',
          },
        ],
        after: 'At laparotomy a bleeding [[cond.splenic-injury|splenic laceration]] is controlled by splenectomy. He goes to intensive care for rewarming and correction of his clotting, and recovers.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.hemorrhagic-shock|Hemorrhagic shock]] from a penetrating splenic injury, complicated by [[cond.trauma-induced-coagulopathy|trauma-induced coagulopathy]].',
      points: [
        'The treatment of hemorrhagic shock is control of the bleeding; everything else buys time until a surgeon, radiologist or tourniquet can stop it.',
        'An early [[lab.hemoglobin|hemoglobin]] can be near normal after major blood loss. Heart rate, blood pressure, perfusion, [[lab.lactate|lactate]] and base deficit show the severity.',
        'Permissive resuscitation and early [[drug.tranexamic-acid|tranexamic acid]] limit dilution and clot breakdown; protocols set the targets and timing.',
        'Balanced [[proc.massive-transfusion|massive transfusion]] treats the coagulopathy as well as the anemia; warm every product and watch [[lab.ionized-calcium|ionized calcium]] and [[lab.fibrinogen|fibrinogen]].',
        'Cold, acidosis and coagulopathy feed each other (the lethal triad); prevent all three from the scene onward.',
      ],
      pitfalls: [
        'Chasing a normal blood pressure with crystalloid before the bleeding is controlled.',
        'Waiting for crossmatched blood or for abnormal clotting tests before giving plasma in obvious major bleeding.',
        'Sending an unstable patient to the CT scanner.',
        'Forgetting that citrate in transfused products lowers ionized calcium.',
      ],
    },
    refs: [
      'cond.hemorrhagic-shock', 'cond.trauma-induced-coagulopathy', 'proc.massive-transfusion', 'drug.tranexamic-acid',
      'drug.packed-red-blood-cells', 'drug.plasma-and-cryoprecipitate', 'drug.platelet-concentrate', 'dev.rapid-infuser',
      'lab.lactate', 'lab.ionized-calcium', 'lab.fibrinogen', 'lab.viscoelastic-testing', 'proc.fast-exam', 'cond.splenic-injury',
    ],
    sources: ['src.trauma-bleeding-eu-2023', 'src.proppr-2015', 'src.crash2-2010', 'src.aabb-technical-manual'],
    review: 'draft',
  },

  // ───────────────────────── 2. Sickle cell pain crisis turning into acute chest syndrome ─────────────────────────
  {
    id: 'hematology-labs.case.sickle-cell-crisis',
    system: 'hematology-labs',
    title: 'Severe limb and chest pain in sickle cell disease',
    teaser: 'A 22-year-old who says this pain is "like my usual crises, but worse"',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '22-year-old woman with [[cond.sickle-cell-disease|sickle cell disease]] (hemoglobin SS), a university student.',
      'History: several painful crises a year, usually managed at home; one admission with [[cond.acute-chest-syndrome|acute chest syndrome]] at age 16. Like most adults with hemoglobin SS, her spleen no longer works ([[cond.asplenia|functional asplenia]]).',
      'Medicines: folic acid; she stopped [[drug.hydroxyurea|hydroxyurea]] a year ago because of difficulty attending blood-test monitoring. She has an individualized pain plan from her hematology team on file.',
      'Allergies: none known. Her usual hemoglobin is about 8.2 g/dL.',
      'This episode: pain in both thighs and her lower back since last night, not settling with her home analgesia; she feels a little tight across the chest.',
    ],
    stages: [
      {
        id: 'triage',
        situation: [
          'She is curled on the trolley, rocking, and rates her pain 9 out of 10. She says the pain is in her thighs, back and "a bit in my chest".',
          'She has taken her usual oral analgesia at home without effect. Her chest sounds clear.',
          'A colleague comments that she "comes in a lot" and suggests waiting for the blood results before giving anything strong.',
        ],
        vitals: { hr: 112, bp: '126/74', rr: 20, spo2: 96, on: 'room air', temp: 37.6, gcs: 15 },
        question: 'What do you do first?',
        options: [
          {
            text: 'Wait until the blood results confirm a crisis before giving opioid analgesia',
            quality: 'poor',
            feedback: 'No blood test confirms or excludes a painful crisis; the diagnosis is clinical. Waiting for results only prolongs severe pain. Bloods are sent at the same time as analgesia is given.',
          },
          {
            text: 'Give paracetamol ([[drug.acetaminophen|acetaminophen]]) and reassess in two hours, since strong opioids might be misused',
            quality: 'harmful',
            feedback: 'Severe pain that has failed home treatment needs prompt parenteral analgesia, usually an opioid. Assuming misuse on the basis of frequent attendance is a well-described form of bias against people with sickle cell disease and leads to undertreated pain; it also delays the assessment for complications.',
          },
          {
            text: 'Assess her quickly and give a parenteral opioid without delay, following her individualized pain plan or local protocol, and send a blood count, reticulocytes and a group and screen',
            quality: 'best',
            scope: ['paramedic', 'er-nurse', 'er-doctor'],
            feedback: 'Guidelines for [[cond.sickle-cell-disease|sickle cell disease]] call for rapid assessment and parenteral analgesia (for example [[morphine]] or [[fentanyl]], doses per plan or protocol) within a short time of arrival, then frequent reassessment. Her personal plan reflects what has worked before. Bloods give a baseline and a [[lab.type-and-screen|group and screen]] saves time if she needs blood.',
          },
          {
            text: 'Give an opioid by mouth and reassess when the oral dose has had time to work',
            quality: 'acceptable',
            feedback: 'Some milder crises are managed with oral analgesia. She has already failed oral treatment at home and is in severe pain, so the parenteral route (intravenous or subcutaneous) works faster and is more reliable here.',
          },
        ],
        after: 'She receives a parenteral opioid within minutes of being seen and her pain is reassessed every 15–30 minutes. Her results return.',
      },
      {
        id: 'supportive-care',
        situation: [
          'After two doses her pain is 6 out of 10 and she is more settled, but drowsy between conversations.',
          'She is drinking sips of water. Her breathing is comfortable and her chest is still clear.',
        ],
        vitals: { hr: 102, bp: '122/70', rr: 16, spo2: 95, on: 'room air', temp: 37.7, gcs: 15 },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '7.1 g/dL', note: 'her usual is about 8.2 g/dL' },
          { id: 'lab.reticulocyte-count', label: 'Reticulocytes', value: '9%', note: 'raised: the marrow is responding' },
          { id: 'lab.wbc-count', label: 'White cell count', value: '14.2 × 10⁹/L' },
          { id: 'lab.bilirubin', label: 'Bilirubin', value: 'raised', note: 'ongoing hemolysis' },
          { id: 'lab.ldh', label: 'LDH', value: 'raised' },
        ],
        question: 'How do you continue her care?',
        options: [
          {
            text: 'Give a two-liter intravenous fluid bolus to "flush out" the sickled cells',
            quality: 'harmful',
            scope: HOSPITAL_IV,
            feedback: 'Hydration matters, but aggressive fluid loading in a patient who is not dehydrated can cause fluid overload and has been linked to [[cond.acute-chest-syndrome|acute chest syndrome]]. Fluids are given by mouth where possible, with intravenous fluid at a measured rate if needed.',
          },
          {
            text: 'Transfuse two units of red cells to bring her hemoglobin back above 10 g/dL',
            quality: 'poor',
            feedback: 'Her hemoglobin is a little below her usual and the reticulocytes show the marrow is keeping up. Transfusion is not routine in an uncomplicated painful crisis, and raising the hemoglobin too high in sickle cell disease increases blood viscosity and can worsen sickling. Each transfusion also adds the risk of red cell antibodies.',
          },
          {
            text: 'Continue scheduled analgesia with regular pain and sedation scores, oral fluids, [[drug.oxygen|oxygen]] only if her saturation falls below her target, and coach her to use an incentive spirometer every hour while awake',
            quality: 'best',
            feedback: 'Regular analgesia with monitoring of sedation and breathing keeps her comfortable without depressing her ventilation. Incentive spirometry (deep-breathing exercises with a device) helps prevent the shallow breathing and lung collapse that can lead to acute chest syndrome. Oxygen is a treatment for [[find.hypoxemia|hypoxemia]], not routine for pain.',
          },
          {
            text: 'Admit her for analgesia and observation and leave the rest to the ward team',
            quality: 'acceptable',
            feedback: 'Admission is right: her pain is not controlled enough to go home. The handover should still include the plan for analgesia, sedation monitoring, incentive spirometry and the warning signs of acute chest syndrome, because the next 48 hours are when it typically develops.',
          },
        ],
        after: 'She is admitted to the ward on scheduled analgesia with monitoring. On the second day the nurse calls you.',
      },
      {
        id: 'new-chest-signs',
        situation: [
          'She now has a cough, a sharper pain on the right side of her chest when she breathes in, and a fever.',
          'Her breathing is faster and shallower. There are [[find.crackles|crackles]] at the right base. A portable [[proc.chest-radiography|chest radiograph]] shows a new right lower zone opacity.',
          'She has used her incentive spirometer only twice because breathing in hurts.',
        ],
        vitals: { hr: 118, bp: '118/68', rr: 28, spo2: 90, on: 'room air', temp: 38.6, gcs: 15 },
        question: 'What is happening, and what do you do?',
        options: [
          {
            text: 'Treat it as [[cond.pneumonia|community-acquired pneumonia]] on the ward: start oral antibiotics and review her in the morning',
            quality: 'poor',
            feedback: 'Infection is one trigger, but a new chest opacity with fever, chest pain and hypoxemia in sickle cell disease defines acute chest syndrome, which can deteriorate within hours. It needs closer monitoring and senior and hematology input today, not an overnight wait.',
          },
          {
            text: 'Increase her opioid dose to control the chest pain and recheck tomorrow',
            quality: 'harmful',
            feedback: 'Pain control matters because it lets her breathe deeply, but more opioid without addressing the new lung process risks further hypoventilation and [[find.hypercapnia|CO2 retention]] in a patient who is already hypoxemic. The chest findings need treatment in their own right.',
          },
          {
            text: 'Give oxygen, take [[lab.blood-culture|blood cultures]] and call the senior clinician to review her now',
            quality: 'acceptable',
            feedback: 'These are the right first steps for a nurse or junior on the ward. The diagnosis should be named early so that antibiotics, hematology input and a decision about transfusion are not delayed.',
          },
          {
            text: 'Recognize [[cond.acute-chest-syndrome|acute chest syndrome]]: give oxygen to a target, take blood cultures, start empirical antibiotics that cover atypical organisms, keep analgesia and incentive spirometry going, and involve hematology and critical care urgently',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Acute chest syndrome is a leading cause of death in sickle cell disease. Infection, lung infarction and fat embolism from marrow can all contribute, so empirical antibiotics including atypical cover ([[drug.antibiotics-respiratory]]) are usual. Hematology input decides early whether she needs transfusion, and critical care is told because the course can be rapid.',
          },
        ],
        after: 'Antibiotics and oxygen are started and hematology is on the way. Four hours later her oxygen needs are rising.',
      },
      {
        id: 'worsening',
        situation: [
          'She needs 6 L/min of oxygen by mask to keep her saturation at 92%. The opacity on a repeat radiograph has spread to the left base.',
          'She is tiring and speaking in short sentences.',
        ],
        vitals: { hr: 126, bp: '116/66', rr: 32, spo2: 92, on: '6 L/min simple face mask', temp: 38.4, gcs: 15 },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '6.0 g/dL', note: 'falling' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '140 × 10⁹/L', note: 'falling from 310 on admission' },
        ],
        question: 'What does she need now?',
        options: [
          {
            text: 'Transfer to a high-dependency or intensive care setting and arrange urgent transfusion as directed by hematology, with [[proc.red-cell-exchange|red cell exchange]] considered for this severe, progressing illness',
            quality: 'best',
            feedback: 'Spreading opacities, rising oxygen needs, a falling hemoglobin and falling platelets mark severe, progressive acute chest syndrome. Transfusion lowers the proportion of sickle hemoglobin; exchange transfusion does this without raising viscosity or volume too far and is often used in severe cases. Units are usually matched for extra red cell antigens to reduce the risk of antibodies.',
          },
          {
            text: 'Give [[furosemide]] for possible fluid overload and recheck her saturation in an hour',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'Fluid balance should be reviewed, but nothing here points to fluid overload as the main problem, and a diuretic does nothing for the sickling process in her lungs. The hour lost matters in a patient who is tiring.',
          },
          {
            text: 'Give a simple transfusion of several units to raise her hemoglobin well above her usual level',
            quality: 'harmful',
            scope: HOSPITAL_IV,
            feedback: 'Transfusion is indicated, but overshooting her usual hemoglobin raises blood viscosity and can worsen vaso-occlusion. The target and method (simple top-up or exchange) are set by hematology for this reason.',
          },
          {
            text: 'Start [[cpap-niv|noninvasive ventilation]] support on the ward and continue current treatment',
            quality: 'acceptable',
            scope: ['er-doctor', 'respiratory-therapist'],
            feedback: 'Respiratory support may well be needed and is reasonable while help arrives. It does not treat the cause, and on a general ward she cannot be watched closely enough; transfer and transfusion are the decisions that change her course.',
          },
        ],
        after: 'She is moved to the high-dependency unit and has a red cell exchange. Over three days her oxygen needs fall and the opacities begin to clear.',
      },
      {
        id: 'discharge-planning',
        situation: [
          'A week later she is pain-free, on room air and eating well. She asks what she can do to avoid this happening again.',
        ],
        vitals: { hr: 84, bp: '118/72', rr: 14, spo2: 97, on: 'room air', temp: 36.9 },
        question: 'What do you arrange before discharge?',
        options: [
          {
            text: 'Discharge her once she is comfortable, with an analgesia prescription and advice to come back if the pain returns',
            quality: 'poor',
            feedback: 'This treats the episode but misses the chance to reduce future ones. After a serious complication, disease-modifying treatment and specialist follow-up are the priorities.',
          },
          {
            text: 'Arrange early hematology follow-up to restart [[drug.hydroxyurea|hydroxyurea]] with a monitoring plan she can manage, review her vaccinations and infection precautions for her lack of spleen function, and update her care plan',
            quality: 'best',
            feedback: 'Hydroxyurea raises fetal hemoglobin and reduces painful crises and acute chest syndrome; it needs regular blood-count monitoring, so removing the barrier that made her stop is part of the plan. [[cond.asplenia|Functional asplenia]] makes certain bacterial infections dangerous, so vaccination and fever advice matter. Her record should note the episode and the antigen-matched blood she received.',
          },
          {
            text: 'Tell her the most important thing is to drink plenty of fluids, and arrange routine follow-up in a few months',
            quality: 'acceptable',
            feedback: 'Staying hydrated is sensible general advice and follow-up is arranged, but it should be early and specific: restarting hydroxyurea after acute chest syndrome is a key step.',
          },
          {
            text: 'Book her for regular monthly top-up transfusions from now on',
            quality: 'poor',
            feedback: 'Long-term transfusion programs are used for specific indications decided by a specialist, and they carry iron overload and antibody risks. This decision belongs to her hematology team, not to the discharging clinician.',
          },
        ],
        after: 'She leaves with a hematology appointment within two weeks and an updated individualized care plan.',
      },
    ],
    debrief: {
      diagnosis: 'Vaso-occlusive pain crisis in [[cond.sickle-cell-disease|sickle cell disease]], complicated on day 2 by [[cond.acute-chest-syndrome|acute chest syndrome]].',
      points: [
        'A painful crisis is a clinical diagnosis: treat severe pain promptly with parenteral analgesia, using the patient\'s own plan, and reassess often.',
        'Watch every admitted patient with a crisis for acute chest syndrome: new chest signs or opacity, fever, chest pain and hypoxemia.',
        'Acute chest syndrome is treated with oxygen, antibiotics with atypical cover, analgesia, incentive spirometry and early hematology input about transfusion or [[proc.red-cell-exchange|exchange]].',
        'Do not overshoot the usual hemoglobin; viscosity rises and sickling can worsen.',
        '[[drug.hydroxyurea|Hydroxyurea]] reduces crises and acute chest syndrome; restarting it is part of discharge planning.',
      ],
      pitfalls: [
        'Withholding or delaying analgesia because the patient attends often.',
        'Large fluid boluses in a patient who is not dehydrated.',
        'Routine transfusion in an uncomplicated crisis.',
        'Calling acute chest syndrome "pneumonia" and managing it with an overnight wait.',
      ],
    },
    refs: [
      'cond.sickle-cell-disease', 'cond.acute-chest-syndrome', 'proc.red-cell-exchange', 'drug.hydroxyurea', 'drug.packed-red-blood-cells',
      'lab.reticulocyte-count', 'panel.hemolysis', 'drug.oxygen', 'cond.pneumonia', 'cond.asplenia', 'tool.cbc-smear-trainer',
    ],
    sources: ['src.sickle-cell-nhlbi-2014', 'src.aabb-technical-manual', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 3. Warfarin-associated bleeding ─────────────────────────
  {
    id: 'hematology-labs.case.warfarin-bleed',
    system: 'hematology-labs',
    title: 'Nosebleed that will not stop with a very high INR',
    teaser: 'A 76-year-old whose nosebleed has gone on for two hours',
    setting: 'emergency department',
    roles: ['emt', 'paramedic', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '76-year-old man brought in by his daughter with a nosebleed that started two hours ago and has not stopped.',
      'History: [[atrial-fibrillation|atrial fibrillation]], high blood pressure, a small [[cond.ischemic-stroke|ischemic stroke]] four years ago with full recovery.',
      'Medicines: [[warfarin]] (usual INR target range set by his clinic), an antihypertensive. Five days ago a walk-in clinic started an antibiotic for a chest infection; he has been eating very little since.',
      'Allergies: none known.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'Blood is running from both nostrils and he keeps swallowing. There is a bowl of blood-stained tissues on his lap.',
          'He is alert and anxious. He has been lying back in the car with his head tipped back "to stop the drip".',
        ],
        vitals: { hr: 104, bp: '152/88', rr: 18, spo2: 97, on: 'room air', gcs: 15 },
        question: 'What do you do first?',
        options: [
          {
            text: 'Lie him flat with his head tilted back and an ice pack on his forehead',
            quality: 'harmful',
            feedback: 'Tilting the head back sends blood down the throat, where it can be inhaled or swallowed and vomited, and hides how much is being lost. First aid for a nosebleed is sitting up, leaning forward, with pressure on the soft part of the nose.',
          },
          {
            text: 'Sit him up leaning forward, pinch the soft part of the nose firmly and continuously for 10–15 minutes, use gloves and eye protection, and check his vital signs, medicines and the time of his last warfarin dose',
            quality: 'best',
            feedback: 'Most nosebleeds come from the front of the septum and stop with sustained, uninterrupted pressure. Leaning forward protects his airway. Asking early about [[warfarin]] and other medicines points straight to the likely reason this bleed will not stop.',
          },
          {
            text: 'Have him pinch his nose and check every two minutes whether the bleeding has stopped',
            quality: 'poor',
            feedback: 'Releasing the pressure every two minutes lets the forming clot break away. Pressure works only if it is held without peeking for 10–15 minutes.',
          },
          {
            text: 'Apply pressure and ask the physician to pack his nose straight away',
            quality: 'acceptable',
            feedback: 'Pressure is right, and packing may well be needed if it fails. Give firm pressure a full trial first; if he needs packing, a physician or trained practitioner will place it, often after a vasoconstrictor spray.',
          },
        ],
        after: 'With firm pressure the bleeding slows but does not stop. A cannula is placed and blood is sent.',
      },
      {
        id: 'results-and-reversal',
        situation: [
          'After 20 minutes of pressure blood still trickles down the back of his throat. The physician places anterior nasal packing; it soaks through slowly.',
          'His daughter says he looks greyer than this morning.',
        ],
        vitals: { hr: 112, bp: '128/76', rr: 20, spo2: 97, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.pt-inr', label: 'INR', value: '9.4', note: 'far above his usual target range' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '10.9 g/dL', note: '13.6 g/dL at his clinic last month' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '236 × 10⁹/L' },
          { id: 'lab.creatinine', label: 'Creatinine', value: 'at his usual level' },
        ],
        question: 'How do you manage his anticoagulation now?',
        options: [
          {
            text: 'Give [[protamine]] to reverse the anticoagulant',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Protamine reverses [[heparin]], not warfarin, so it will not correct his INR, and it has its own risks including hypotension and allergic reactions. Knowing which reversal agent matches which anticoagulant is a core safety point ([[proc.anticoagulant-reversal]]).',
          },
          {
            text: 'Hold warfarin, give [[drug.vitamin-k|vitamin K]] by mouth and recheck the INR tomorrow',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'Holding warfarin and giving oral vitamin K suits a very high INR without significant bleeding. He is still bleeding and has lost more than 2 g/dL of hemoglobin, so this is a major bleed; oral vitamin K takes many hours to act.',
          },
          {
            text: 'Give plasma with intravenous vitamin K, because no prothrombin complex concentrate is available in this hospital',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: '[[drug.plasma-and-cryoprecipitate|Plasma]] contains the factors warfarin lowers and is an alternative where concentrate is not available. It needs thawing, a large volume and compatible groups, and corrects the INR more slowly, which matters in an older patient with possible heart disease.',
          },
          {
            text: 'Treat this as a major bleed: stop warfarin, give intravenous vitamin K and a [[drug.prothrombin-complex-concentrate|prothrombin complex concentrate]] per local protocol, and recheck the INR after it is given',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Ongoing bleeding with a hemoglobin fall of more than 2 g/dL meets common definitions of a major bleed ([[cond.anticoagulant-associated-bleeding]]). Four-factor concentrate replaces factors II, VII, IX and X within minutes, in a small volume. Its effect wears off over hours, so intravenous vitamin K is given with it to let the liver make new factors.',
          },
        ],
        after: 'Concentrate and intravenous vitamin K are given. Thirty minutes later the oozing has stopped and the repeat INR is 1.5.',
      },
      {
        id: 'why-so-high',
        situation: [
          'He is comfortable with the pack in place. His daughter asks why his INR "suddenly went sky-high" when he has taken the same warfarin dose for years.',
          'You review his medicines and diet.',
        ],
        vitals: { hr: 94, bp: '136/80', rr: 16, spo2: 98, on: 'room air' },
        question: 'What is the most useful explanation and action?',
        options: [
          {
            text: 'Tell her he must have taken extra tablets by mistake and leave it at that',
            quality: 'poor',
            feedback: 'Dosing errors happen, but assuming one without asking misses the two clear clues in his story and does nothing to prevent a repeat.',
          },
          {
            text: 'Explain that the new antibiotic and his poor eating can both raise the INR, record the interaction, and make sure his anticoagulation clinic and the prescriber know before any future antibiotic',
            quality: 'best',
            feedback: 'Many antibiotics raise the effect of [[warfarin]], and eating little reduces vitamin K intake; together they can push a stable INR far up within days. Medication reconciliation and a clear message to whoever manages his anticoagulation are the actions that prevent the next bleed.',
          },
          {
            text: 'Arrange a check of his liver tests as well as reviewing the antibiotic and his diet',
            quality: 'acceptable',
            feedback: 'Liver disease reduces clotting factor production and can raise the INR, so checking [[panel.liver|liver tests]] is reasonable, especially if anything else suggests it. The interaction and the poor intake are the likely causes here and should be named first.',
          },
          {
            text: 'Tell him he should never take antibiotics again while on warfarin',
            quality: 'poor',
            feedback: 'Infections still need treating. The safe approach is to choose an antibiotic with fewer interactions where possible and to check the INR more often while it is taken, as his clinic directs.',
          },
        ],
        after: 'The interaction is documented and his clinic is informed. The next morning he is reviewed on the ward.',
      },
      {
        id: 'next-morning',
        situation: [
          'He has not bled again. He feels tired but is walking to the bathroom without breathlessness or chest pain.',
          'A colleague suggests a red cell transfusion "to be safe" because of his age.',
        ],
        vitals: { hr: 86, bp: '132/78', rr: 16, spo2: 97, on: 'room air' },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '9.6 g/dL', note: 'stable on repeat' },
          { id: 'lab.pt-inr', label: 'INR', value: '1.3' },
        ],
        question: 'Does he need a transfusion?',
        options: [
          {
            text: 'No: he is stable without symptoms of anemia and his hemoglobin is above common restrictive thresholds; recheck it and look at iron status before discharge',
            quality: 'best',
            feedback: 'Current red cell transfusion guidelines favor a restrictive approach for stable hospitalized adults, transfusing at a lower threshold (around 7–8 g/dL, slightly higher in some settings such as existing heart disease) rather than to a normal value. Each unit carries risks such as [[cond.transfusion-reactions|reactions]] and circulatory overload, so he gains nothing from blood he does not need.',
          },
          {
            text: 'Yes: transfuse two units to bring his hemoglobin back to his usual 13.6 g/dL',
            quality: 'poor',
            feedback: 'Transfusing to a normal value is not supported for a stable patient and exposes him to avoidable risks, including circulatory overload in an older person. The bleeding has stopped and his marrow will restore the hemoglobin over weeks.',
          },
          {
            text: 'Give one unit and recheck, because older patients tolerate anemia less well',
            quality: 'acceptable',
            feedback: 'If he did need blood, a single unit followed by reassessment is the right pattern. At this hemoglobin with no symptoms, though, the threshold for transfusion has not been reached.',
          },
          {
            text: 'Restart warfarin at double his usual dose to get his INR back into range quickly',
            quality: 'harmful',
            scope: PRESCRIBER,
            feedback: 'Doubling the dose a day after a major bleed risks overshooting again, and the vitamin K he received will make the response unpredictable. When and how to restart anticoagulation is a deliberate decision, made next.',
          },
        ],
        after: 'He is not transfused. His family now asks whether he should stop blood thinners altogether.',
      },
      {
        id: 'restart-decision',
        situation: [
          'His daughter says, "After this, surely he should never take a blood thinner again."',
          'He had a stroke four years ago and still has [[atrial-fibrillation|atrial fibrillation]].',
        ],
        vitals: { hr: 82, bp: '134/80', rr: 14, spo2: 98, on: 'room air' },
        question: 'How do you answer?',
        options: [
          {
            text: 'Agree that anticoagulation should be stopped permanently, since he has now bled',
            quality: 'poor',
            feedback: 'A nosebleed with a clear, correctable cause does not by itself outweigh his stroke risk. Stopping for good without weighing both sides can lead to a disabling stroke.',
          },
          {
            text: 'Tell her it is not your decision and the family should take it up with their family doctor',
            quality: 'poor',
            feedback: 'The decision does involve his regular team, but the admitting team should start it, explain the reasoning and make sure the plan is handed over. Leaving the family without an answer risks him stopping or restarting on his own.',
          },
          {
            text: 'Explain that his stroke risk is high, that the bleed had a correctable cause, and that his team will decide when to restart and whether a different anticoagulant such as a direct oral agent suits him, with ENT follow-up for the nose',
            quality: 'best',
            feedback: 'Resuming anticoagulation after a bleed is usually considered once bleeding is controlled, because the risk of [[cond.ischemic-stroke|stroke]] in atrial fibrillation remains. Timing depends on the bleed site and severity. Some patients are switched to a direct oral anticoagulant (for example [[apixaban]]), which has fewer food and drug interactions, though the choice depends on kidney function and other factors.',
          },
          {
            text: 'Explain that he will restart warfarin at his old dose tomorrow, now that the INR is normal',
            quality: 'acceptable',
            feedback: 'Restarting is often right, but "tomorrow at the old dose" skips the review: the antibiotic is still running, his intake is poor, and the timing and choice of anticoagulant deserve a deliberate decision with his clinic.',
          },
        ],
        after: 'A plan is agreed with his team to resume anticoagulation once the nasal pack is out and he is eating normally, with an early INR check and ENT review.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.anticoagulant-associated-bleeding|Major warfarin-associated bleeding]] (persistent epistaxis with a hemoglobin fall) from a supratherapeutic INR caused by an antibiotic interaction and poor intake.',
      points: [
        'First aid for a nosebleed: sit up, lean forward, firm continuous pressure on the soft part of the nose for 10–15 minutes.',
        'Grade the bleed: ongoing bleeding, instability, a critical site or a fall in hemoglobin of 2 g/dL or more makes it major.',
        'For major bleeding on [[warfarin]]: stop it, give intravenous [[drug.vitamin-k|vitamin K]] and a [[drug.prothrombin-complex-concentrate|prothrombin complex concentrate]] (plasma if none is available); doses per protocol.',
        'Always ask why the INR rose: new medicines (especially antibiotics), diet, illness and liver function.',
        'Transfuse stable patients by a restrictive threshold, and plan the restart of anticoagulation deliberately.',
      ],
      pitfalls: [
        'Tilting the head back in a nosebleed.',
        'Using the reversal agent for a different anticoagulant (protamine is for heparin).',
        'Relying on oral vitamin K alone in a major bleed.',
        'Stopping anticoagulation for good without weighing the stroke risk.',
      ],
    },
    refs: [
      'cond.anticoagulant-associated-bleeding', 'proc.anticoagulant-reversal', 'drug.prothrombin-complex-concentrate', 'drug.vitamin-k',
      'drug.plasma-and-cryoprecipitate', 'lab.pt-inr', 'warfarin', 'atrial-fibrillation', 'find.abnormal-bleeding', 'drug.packed-red-blood-cells',
      'tool.coagulation-cascade-lab',
    ],
    sources: ['src.anticoagulant-bleeding-acc-2020', 'src.rbc-transfusion-aabb-2023', 'src.tietz'],
    review: 'draft',
  },

  // ───────────────────────── 4. Acute hemolytic transfusion reaction ─────────────────────────
  {
    id: 'hematology-labs.case.transfusion-reaction',
    system: 'hematology-labs',
    title: 'Fever and back pain minutes into a transfusion',
    teaser: 'A 64-year-old who starts shaking ten minutes after a unit of blood is hung',
    setting: 'ward',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '64-year-old woman on a surgical ward, two days after a bowel resection. She is recovering well.',
      'Her [[lab.hemoglobin|hemoglobin]] is 6.8 g/dL after blood loss at surgery, and two units of red cells have been prescribed.',
      'History: high blood pressure, type 2 diabetes. No previous transfusions. Allergies: none known.',
      'Another patient with the same surname is in the next bed in the same bay and is also waiting for blood.',
    ],
    stages: [
      {
        id: 'first-signs',
        situation: [
          'Ten minutes after the first unit was started she says she feels "terrible". She is shivering, flushed and complaining of pain in her lower back and a tight chest.',
          'She looks frightened and says she feels something awful is about to happen.',
        ],
        vitals: { hr: 122, bp: '102/60', rr: 24, spo2: 95, on: 'room air', temp: 38.9, gcs: 15, other: ['Baseline before the transfusion: HR 84, BP 134/78, temperature 36.8 °C'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Slow the transfusion right down and give [[drug.acetaminophen|paracetamol]] for the fever',
            quality: 'harmful',
            feedback: 'Fever with back pain, chest tightness and a falling blood pressure early in a transfusion can be an acute hemolytic reaction, in which the harm grows with every milliliter given. Slowing the unit keeps the incompatible blood flowing, and an antipyretic hides the sign you need to follow.',
          },
          {
            text: 'Stop the transfusion and take out the cannula so nothing more can enter her vein',
            quality: 'poor',
            feedback: 'Stopping is right, but removing the cannula throws away the access she may urgently need for fluids and drugs if she deteriorates. Disconnect the giving set and keep the cannula open with saline through new tubing.',
          },
          {
            text: 'Stop the transfusion, tell the doctor, and wait for instructions before doing anything else',
            quality: 'acceptable',
            feedback: 'Stopping and escalating are the key first steps. A nurse can also, without waiting, keep the line open with saline through a new set, take full observations and repeat the bedside identity check of the patient against the unit.',
          },
          {
            text: 'Stop the transfusion immediately, keep the cannula open with saline through a new giving set, call for urgent medical help, and repeat the bedside check of her identity against the blood unit and its paperwork',
            quality: 'best',
            scope: HOSPITAL_IV,
            feedback: 'In any suspected serious [[cond.transfusion-reactions|transfusion reaction]] you stop first and think second: the severity of an acute hemolytic reaction depends on how much incompatible blood is given. Keeping venous access open, getting help and checking that the right blood went to the right patient are the immediate actions in [[proc.blood-transfusion|safe transfusion]] practice.',
          },
        ],
        after: 'The transfusion is stopped and saline runs through a new set. The identity check shows a problem.',
      },
      {
        id: 'wrong-blood',
        situation: [
          'The unit and its compatibility label carry the name and hospital number of the patient in the next bed. Both patients have the same surname.',
          'She is now oozing from her cannula site. Her urine in the catheter bag looks dark red-brown.',
        ],
        vitals: { hr: 128, bp: '86/52', rr: 26, spo2: 94, on: '2 L/min nasal cannula', temp: 39.1, gcs: 15 },
        question: 'What do you do now?',
        options: [
          {
            text: 'Resuscitate her and call the rapid response team, inform the blood bank at once, send the unit and giving set back with fresh samples from her, and make sure the patient in the next bed does not receive the wrong unit',
            quality: 'best',
            feedback: 'This is a suspected ABO-incompatible acute hemolytic reaction ([[phys.blood-groups]]): her antibodies are destroying the donor red cells inside the vessels, which can cause shock, [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]] and [[cond.acute-kidney-injury|acute kidney injury]]. The blood bank must know immediately because a mix-up often affects two patients: the unit meant for her may be on its way to her neighbor.',
          },
          {
            text: 'Resuscitate her and call the doctor; send the samples to the laboratory once she is stable',
            quality: 'acceptable',
            feedback: 'Resuscitation comes first, so this is reasonable. But the blood bank needs to be told now, not later: they will stop other units issued in the same error and start the investigation, and samples taken early show the hemolysis most clearly.',
          },
          {
            text: 'Throw the bag away in clinical waste so nobody else uses it',
            quality: 'poor',
            feedback: 'The bag, its label and the giving set are the evidence the laboratory needs to confirm the reaction and investigate the error. They are sealed and returned to the blood bank, never discarded.',
          },
          {
            text: 'Restart the same unit slowly, since she needs the blood and the reaction may settle',
            quality: 'harmful',
            feedback: 'Giving more incompatible blood adds to the hemolysis and can be fatal. A unit that has caused a suspected reaction is never restarted; if she needs blood later it comes from a new, correctly identified sample.',
          },
        ],
        after: 'The rapid response team arrives and intravenous fluids are running. The blood bank stops the other unit at the issue desk. Results arrive over the next hour.',
      },
      {
        id: 'hemolysis-results',
        situation: [
          'Her blood pressure has improved with fluids. Urine output over the last hour is low and the urine is still dark.',
          'The physician reviews the results with you.',
        ],
        vitals: { hr: 116, bp: '98/58', rr: 22, spo2: 96, on: '2 L/min nasal cannula', temp: 38.4, gcs: 15, other: ['Urine output 15 mL in the last hour'] },
        results: [
          { id: 'lab.direct-antiglobulin-test', label: 'Direct antiglobulin test', value: 'positive', note: 'antibody coating red cells' },
          { id: 'lab.haptoglobin', label: 'Haptoglobin', value: 'very low' },
          { id: 'lab.ldh', label: 'LDH', value: 'raised' },
          { id: 'lab.bilirubin', label: 'Bilirubin', value: 'raised (unconjugated)' },
          { id: 'lab.urinalysis', label: 'Urine dipstick', value: 'strongly positive for blood, few red cells on microscopy', note: 'suggests free hemoglobin in the urine' },
          { id: 'lab.potassium', label: 'Potassium', value: '5.7 mmol/L' },
          { id: 'lab.creatinine', label: 'Creatinine', value: 'rising from her post-operative value' },
          { id: 'lab.fibrinogen', label: 'Fibrinogen', value: 'falling' },
        ],
        question: 'What are the priorities now?',
        options: [
          {
            text: 'Give an antihistamine and a corticosteroid, and keep observing her on the ward',
            quality: 'poor',
            scope: PRESCRIBER,
            feedback: 'Antihistamines and steroids are for allergic reactions; they do not stop antibody-mediated hemolysis. She has shock, falling urine output, rising potassium and signs of developing coagulopathy, and needs a higher level of care.',
          },
          {
            text: 'Move her to a high-dependency or intensive care setting: support her circulation and urine output with fluids, monitor for kidney injury, [[hyperkalemia]] and disseminated intravascular coagulation, and involve the transfusion medicine and kidney teams',
            quality: 'best',
            feedback: 'The [[panel.hemolysis|hemolysis tests]] and the [[lab.direct-antiglobulin-test|positive direct antiglobulin test]] confirm immune hemolysis of the transfused cells. Treatment is supportive: maintain perfusion and urine flow to protect the kidneys, treat high potassium, and watch the clotting tests; some patients need kidney replacement therapy or blood products for bleeding. A transfusion specialist guides any further transfusion.',
          },
          {
            text: 'Restrict her fluids because of the low urine output, to avoid overload',
            quality: 'harmful',
            feedback: 'Low urine output here comes from shock and from free hemoglobin damaging the kidney, and keeping her well perfused is protective. Fluid is given with careful monitoring of her lungs and fluid balance; withholding it at this stage risks worsening the [[cond.acute-kidney-injury|kidney injury]].',
          },
          {
            text: 'Give a diuretic straight away to "wash the hemoglobin through" the kidneys',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'Some protocols use a diuretic once circulating volume is restored, to maintain urine flow, so this has a place. Given before she is adequately filled it can worsen her hypotension; volume and perfusion come first.',
          },
        ],
        after: 'She is moved to the high-dependency unit. Over two days her kidney function stabilizes without dialysis and the hemolysis settles.',
      },
      {
        id: 'reporting',
        situation: [
          'She is recovering and asks what went wrong. The ward manager asks you to complete the documentation.',
          'Review shows that the blood was collected from the fridge with the next patient\'s slip and the final bedside check was done at the nurses\' station, not at her bedside.',
        ],
        vitals: { hr: 88, bp: '128/76', rr: 16, spo2: 97, on: 'room air', temp: 37.1 },
        question: 'What should happen now?',
        options: [
          {
            text: 'Document the reaction in her notes only; the incident does not need to go further since she recovered',
            quality: 'poor',
            feedback: 'A wrong-blood incident is reportable whatever the outcome. Without reporting, the system weaknesses that allowed it (similar names, a check away from the bedside) stay in place for the next patient.',
          },
          {
            text: 'Correct the time of the bedside check in the record so the documentation looks complete',
            quality: 'harmful',
            feedback: 'Altering a record after an incident is dishonest, can be a disciplinary or legal matter, and prevents the learning that protects future patients. The record should state what happened.',
          },
          {
            text: 'Report it through the hospital incident system and the hemovigilance scheme, tell her honestly what happened and apologize, record the reaction in her record, and take part in the review of the identification process',
            quality: 'best',
            feedback: 'Serious transfusion reactions and wrong-blood events are reported to the blood bank and to national hemovigilance systems. Open, honest disclosure is an ethical and often legal duty. Her record must flag the reaction, and the review should focus on the system: positive identification at the bedside with the patient and the wristband is the step that would have caught this error.',
          },
          {
            text: 'Report the incident and leave the conversation with the patient to the consultant',
            quality: 'acceptable',
            feedback: 'Reporting is done and a senior conversation is appropriate for a serious event. The nurse involved is usually part of the disclosure as well, and the patient should not be left waiting for an explanation.',
          },
        ],
        after: 'The event is reported and discussed openly with her. Five days later she needs another unit of red cells.',
      },
      {
        id: 'second-transfusion',
        situation: [
          'A new sample has been taken and checked; the correct unit is checked at the bedside with her and her wristband.',
          'Twenty minutes into this transfusion she develops itchy raised wheals on her arms and chest. She has no wheeze, no lip or tongue swelling and no breathing difficulty.',
        ],
        vitals: { hr: 86, bp: '130/76', rr: 16, spo2: 97, on: 'room air', temp: 36.9, gcs: 15 },
        question: 'What do you do?',
        options: [
          {
            text: 'Give intramuscular [[epinephrine]] straight away and call the cardiac arrest team',
            quality: 'poor',
            scope: IV_TREATMENT,
            feedback: 'Epinephrine is the treatment for [[cond.anaphylaxis|anaphylaxis]], and you should be ready to give it if airway, breathing or circulation become involved. Isolated hives with normal vital signs are a mild allergic reaction, and the arrest team is not needed.',
          },
          {
            text: 'Pause the transfusion, assess her airway, breathing and circulation and look for signs of anaphylaxis, and inform the doctor; if she has hives only with normal observations, local policy may allow an antihistamine and restarting slowly under close watch',
            quality: 'best',
            feedback: 'Mild allergic reactions to plasma proteins in the unit are among the commonest transfusion reactions. Pausing lets you check that this is skin-only ([[find.urticaria|urticaria]]) and not the start of anaphylaxis. Policies differ on whether the same unit may be resumed; any sign beyond the skin means it stays stopped and the reaction is managed as severe.',
          },
          {
            text: 'Carry on at the same rate, since it is only a rash',
            quality: 'poor',
            feedback: 'Most hives during transfusion stay mild, but a few are the first sign of anaphylaxis. The transfusion is paused and she is assessed before anything else, especially after her earlier reaction.',
          },
          {
            text: 'Stop the transfusion permanently, send the unit back and treat this exactly like her first reaction',
            quality: 'acceptable',
            feedback: 'Stopping is always safe and some hospitals require it, so this is not wrong. Her signs and the correct identity check make a hemolytic reaction unlikely, though, and a full hemolysis workup is guided by the clinical picture.',
          },
        ],
        after: 'The hives settle after an antihistamine; the transfusion is completed slowly under observation without further problems.',
      },
    ],
    debrief: {
      diagnosis: 'Acute hemolytic [[cond.transfusion-reactions|transfusion reaction]] from ABO-incompatible red cells after a patient identification error; later, a mild allergic transfusion reaction.',
      points: [
        'Any new fever, rigors, pain, breathlessness or fall in blood pressure during a transfusion: stop it, keep the line open, get help and recheck identity at the bedside.',
        'Acute hemolytic reactions are mostly caused by identification errors; positive identification at the bedside is the step that prevents them.',
        'Confirm hemolysis with the [[lab.direct-antiglobulin-test|direct antiglobulin test]] and [[panel.hemolysis|hemolysis markers]]; watch for kidney injury, [[hyperkalemia]] and disseminated intravascular coagulation.',
        'Return the unit and giving set to the blood bank, tell them immediately, and report through the hospital and hemovigilance systems.',
        'Mild allergic reactions (hives only) are common; pause, look for anaphylaxis, and follow local policy on restarting.',
      ],
      pitfalls: [
        'Slowing a transfusion or treating fever with paracetamol instead of stopping it.',
        'Removing the cannula, or discarding the bag.',
        'Doing the "bedside" check away from the bedside.',
        'Treating a hemolytic reaction with antihistamines and steroids.',
      ],
    },
    refs: [
      'cond.transfusion-reactions', 'proc.blood-transfusion', 'phys.blood-groups', 'lab.direct-antiglobulin-test', 'panel.hemolysis',
      'lab.type-and-screen', 'lab.crossmatch', 'cond.disseminated-intravascular-coagulation', 'cond.acute-kidney-injury', 'cond.anaphylaxis',
      'tool.blood-typing-trainer',
    ],
    sources: ['src.aabb-technical-manual', 'src.rbc-transfusion-aabb-2023', 'src.anaphylaxis-2020'],
    review: 'draft',
  },

  // ───────────────────────── 5. Iron deficiency anemia in clinic ─────────────────────────
  {
    id: 'hematology-labs.case.iron-deficiency-clinic',
    system: 'hematology-labs',
    title: 'Tiredness with a low hemoglobin and small red cells',
    teaser: 'A 58-year-old who has felt worn out for months and gets breathless on the stairs',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'er-doctor'],
    difficulty: 1,
    patient: [
      '58-year-old man, a delivery driver, seen in a primary care clinic.',
      'He has felt tired for about four months and now gets breathless climbing two flights of stairs. No chest pain.',
      'History: knee osteoarthritis. Medicines: an over-the-counter [[drug.nsaids|anti-inflammatory painkiller]] most days for his knee. Allergies: none known.',
      'He eats meat a few times a week, has not noticed blood in his stools or urine and has not lost weight. He has never had bowel screening.',
    ],
    stages: [
      {
        id: 'first-count',
        situation: [
          'He looks pale at the conjunctivae and palms ([[find.pallor|pallor]]). His heart and chest sound normal; the abdomen is soft without masses.',
          'His complete blood count is back.',
        ],
        vitals: { hr: 92, bp: '128/78', rr: 16, spo2: 98, on: 'room air', temp: 36.7 },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '9.8 g/dL', note: 'low' },
          { id: 'lab.mcv', label: 'Mean cell volume (MCV)', value: '71 fL', note: 'low: small red cells' },
          { id: 'lab.mch', label: 'Mean cell hemoglobin (MCH)', value: '21 pg', note: 'low' },
          { id: 'lab.rdw', label: 'Red cell distribution width', value: 'raised' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '452 × 10⁹/L', note: 'mildly raised' },
          { id: 'lab.wbc-count', label: 'White cell count', value: 'within the illustrative interval' },
        ],
        question: 'Which test do you order next?',
        options: [
          {
            text: 'Vitamin B12 and folate levels',
            quality: 'poor',
            feedback: 'B12 and folate deficiency usually give large red cells ([[find.macrocytosis|macrocytosis]]). With an MCV of 71 fL these tests are unlikely to explain his anemia and delay the useful one.',
          },
          {
            text: 'A serum [[lab.ferritin|ferritin]], ideally with transferrin saturation and a [[lab.crp|C-reactive protein]]',
            quality: 'best',
            feedback: 'Iron deficiency is the commonest cause of [[find.microcytosis|microcytic]] anemia, and a low ferritin confirms it. Ferritin rises with inflammation, so a CRP and [[lab.transferrin-saturation|transferrin saturation]] help when the ferritin looks normal but the picture suggests deficiency. A high RDW and a mildly raised platelet count also fit iron deficiency.',
          },
          {
            text: 'Hemoglobin electrophoresis to look for [[cond.thalassemia|thalassemia]] trait',
            quality: 'acceptable',
            feedback: 'Thalassemia trait is an important differential of microcytosis, especially with a normal or near-normal hemoglobin and a high red cell count. It is usually tested after iron deficiency has been excluded, because iron deficiency can alter some of its results and is much more common in a new anemia at this age.',
          },
          {
            text: 'Refer for a [[proc.bone-marrow-biopsy|bone marrow biopsy]] to assess iron stores directly',
            quality: 'poor',
            feedback: 'Marrow iron staining is the historical reference method, but a biopsy is invasive and almost never needed to diagnose iron deficiency. Blood tests answer the question.',
          },
        ],
        after: 'Iron studies are sent and he returns a week later.',
      },
      {
        id: 'confirmed',
        situation: [
          'He feels the same. He asks for "an iron tablet" so he can get on with things.',
        ],
        results: [
          { id: 'lab.ferritin', label: 'Ferritin', value: '6 ng/mL', note: 'very low' },
          { id: 'lab.transferrin-saturation', label: 'Transferrin saturation', value: '5%', note: 'low' },
          { id: 'lab.crp', label: 'C-reactive protein', value: 'not raised' },
        ],
        question: 'How do you proceed?',
        options: [
          {
            text: 'Start iron and refer him for investigation of the gut, with a celiac blood test and a urine dipstick, explaining that the cause must be found',
            quality: 'best',
            feedback: 'This confirms [[cond.iron-deficiency-anemia|iron deficiency anemia]]. In men and in women after menopause, the commonest serious cause is blood loss from the gut, including [[cond.colorectal-cancer|colorectal cancer]], so guidelines advise examining the upper and lower gut ([[proc.upper-endoscopy|upper endoscopy]] and [[proc.colonoscopy|colonoscopy]]) unless a clear cause is found. Testing for [[cond.celiac-disease|celiac disease]] looks for poor absorption, and the dipstick looks for blood in the urine. Iron starts at the same time.',
          },
          {
            text: 'Start oral iron and recheck the blood count in three months; his diet probably explains it',
            quality: 'harmful',
            feedback: 'Diet alone rarely causes iron deficiency in an adult man who eats meat. Treating the number without looking for the cause can miss a bowel cancer for months while the iron makes the blood count look better.',
          },
          {
            text: 'Arrange a red cell transfusion to correct the anemia quickly',
            quality: 'poor',
            feedback: 'He is stable and his anemia has developed slowly, so his body has adapted. Iron replacement corrects it safely; transfusion is kept for severe symptoms, instability or ongoing major bleeding.',
          },
          {
            text: 'Stop his anti-inflammatory painkiller, start iron and see whether the anemia corrects before deciding on further tests',
            quality: 'acceptable',
            feedback: 'Stopping the [[drug.nsaids|anti-inflammatory drug]] is sensible, because these drugs can cause bleeding from the stomach ([[cond.peptic-ulcer-disease|peptic ulcers]]). Assuming it is the whole story is risky; guidelines still advise investigating the gut, because a second cause may coexist.',
          },
        ],
        after: 'He starts oral iron, stops the anti-inflammatory and is referred for endoscopy and colonoscopy.',
      },
      {
        id: 'side-effects',
        situation: [
          'Three weeks later he phones: his stools have turned black and he is constipated and a little nauseated. He wants to stop the tablets.',
          'On questioning the stools are dark green-black and formed, not sticky or tar-like, and he feels no more faint or breathless than before.',
        ],
        question: 'What do you advise?',
        options: [
          {
            text: 'Tell him black stools on iron are always harmless and he need not mention them again',
            quality: 'poor',
            feedback: 'Iron does darken the stool, but you must still separate this from melena (black, sticky, tar-like, foul-smelling stool from bleeding high in the gut), especially in a man awaiting gut investigation. Teach him what would be different and when to seek help.',
          },
          {
            text: 'Double the dose so the course finishes sooner',
            quality: 'poor',
            feedback: 'Higher doses add side effects without much more absorption: a hormone called hepcidin rises after each dose and limits how much the gut absorbs. Taking more makes him more likely to stop altogether.',
          },
          {
            text: 'Explain that iron darkens the stool, describe the warning signs of melena, and reduce the side effects by taking one tablet once daily or on alternate days; consider intravenous iron if he still cannot tolerate it',
            quality: 'best',
            feedback: 'Once-daily or alternate-day dosing is often better tolerated and is absorbed about as well, because of the [[phys.iron-metabolism|hepcidin response]]. Clear advice about melena keeps him safe while he waits for investigations. Intravenous iron is an option when oral iron is not tolerated or not working ([[drug.iron-therapy]]).',
          },
          {
            text: 'Suggest he takes the tablets with his morning tea or milk to settle his stomach',
            quality: 'acceptable',
            feedback: 'Taking iron with food can ease nausea, and keeping him on treatment matters. Tea and milk, though, reduce iron absorption; water or a drink containing vitamin C is better.',
          },
        ],
        after: 'He switches to one tablet on alternate days and tolerates it. His procedures take place a few weeks later.',
      },
      {
        id: 'cause-found',
        situation: [
          'Upper endoscopy shows mild gastritis only. Colonoscopy finds a mass in the first part of the colon (the cecum); biopsies are taken.',
          'His hemoglobin has risen since starting iron and he feels a little better. He asks whether the iron has "fixed it".',
        ],
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '11.4 g/dL', note: 'rising on iron' },
          { id: 'lab.reticulocyte-count', label: 'Reticulocytes', value: 'raised a week after starting iron', note: 'the marrow responded' },
        ],
        question: 'What happens next?',
        options: [
          {
            text: 'Reassure him that the improving hemoglobin means the mass is probably harmless',
            quality: 'harmful',
            feedback: 'The response to iron shows only that iron was missing; it says nothing about the mass. A right-sided colon cancer often bleeds slowly without visible blood and shows itself as iron deficiency anemia, exactly as here.',
          },
          {
            text: 'Wait for the biopsy, then decide whether any referral is needed',
            quality: 'poor',
            feedback: 'A colonic mass in a man with iron deficiency is suspected cancer until proven otherwise. Urgent pathways exist to avoid this kind of sequential delay; staging and specialist referral normally start in parallel with the biopsy result.',
          },
          {
            text: 'Explain honestly that a growth has been found that may be a cancer, make an urgent referral to the colorectal team, and continue iron (intravenous iron may be used before surgery)',
            quality: 'best',
            feedback: 'Clear, honest communication and an urgent specialist referral are the priorities. Correcting iron deficiency before an operation can reduce the need for transfusion, and the specialist team decides on staging, [[cond.colorectal-cancer|colorectal cancer]] surgery and the route of iron.',
          },
          {
            text: 'Refer to the colorectal team and leave the discussion of the finding to them',
            quality: 'acceptable',
            feedback: 'The referral is the key action. He has asked a direct question, however, and deserves an honest answer about what was found and why it is being taken seriously, with support and a clear next step.',
          },
        ],
        after: 'The biopsy confirms an early colon cancer. He has surgery and recovers well.',
      },
      {
        id: 'after-surgery',
        situation: [
          'Two months after surgery his hemoglobin is back within the illustrative adult interval and he feels much more energetic.',
          'He asks whether he can stop his iron now.',
        ],
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '14.1 g/dL' },
          { id: 'lab.ferritin', label: 'Ferritin', value: '18 ng/mL', note: 'still low' },
        ],
        question: 'What do you advise?',
        options: [
          {
            text: 'Stop the iron now that the hemoglobin is normal',
            quality: 'poor',
            feedback: 'The hemoglobin recovers before the body\'s iron stores do. Stopping now leaves him with empty stores and a high chance of the anemia returning.',
          },
          {
            text: 'Continue for a period after the hemoglobin normalizes to refill the stores, then check the blood count and ferritin periodically for a while after stopping',
            quality: 'best',
            feedback: 'Guidelines advise continuing oral iron for around three months after the hemoglobin has normalized, to replenish stores, and then monitoring for recurrence. A low [[lab.ferritin|ferritin]] here confirms the stores are not yet full.',
          },
          {
            text: 'Continue the iron indefinitely to be safe',
            quality: 'acceptable',
            feedback: 'Continuing for now is right. Indefinite treatment is not needed once stores are refilled and the cause has been treated, and long-term iron in someone who is no longer deficient can cause iron overload.',
          },
          {
            text: 'Switch to a multivitamin instead, since it contains some iron',
            quality: 'poor',
            feedback: 'The small amount of iron in a typical multivitamin is not enough to refill depleted stores. Treatment should continue with a proper iron preparation until stores recover.',
          },
        ],
        after: 'He continues iron for three more months; his ferritin recovers and his follow-up under the colorectal team continues.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.iron-deficiency-anemia|Iron deficiency anemia]] from chronic blood loss due to a right-sided [[cond.colorectal-cancer|colon cancer]].',
      points: [
        'Microcytic anemia with a high RDW points to iron deficiency; a low [[lab.ferritin|ferritin]] confirms it (remember ferritin rises with inflammation).',
        'Iron deficiency is a finding, not a diagnosis: always ask why. In men and postmenopausal women, investigate the gut.',
        'Look also for celiac disease, anti-inflammatory drug use, other bleeding and diet.',
        'Oral iron once daily or on alternate days is often better tolerated; teach the difference between iron-darkened stool and melena.',
        'Continue iron after the hemoglobin normalizes to refill the stores, then monitor.',
      ],
      pitfalls: [
        'Treating the anemia without investigating its cause.',
        'Being reassured by a rising hemoglobin on iron.',
        'Ordering B12 and folate for a microcytic anemia.',
        'Stopping iron as soon as the hemoglobin is normal.',
      ],
    },
    refs: [
      'cond.iron-deficiency-anemia', 'find.anemia', 'find.microcytosis', 'panel.iron-studies', 'lab.ferritin', 'drug.iron-therapy',
      'phys.iron-metabolism', 'cond.colorectal-cancer', 'proc.colonoscopy', 'cond.celiac-disease', 'cond.thalassemia', 'tool.cbc-smear-trainer',
    ],
    sources: ['src.iron-deficiency-bsg-2021', 'src.who-anaemia-2024', 'src.tietz'],
    review: 'draft',
  },
];

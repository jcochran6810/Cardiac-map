import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Hematology and laboratory cases, part B (planned cases 6–10). Patients are synthetic and every value is a teaching
 * value, not a reference interval. `scope` is typical only: what a role may do varies by jurisdiction, credential,
 * standing order and local protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PRESCRIBER: PlatformRole[] = ['er-doctor'];
const NURSE_OR_DOCTOR: PlatformRole[] = ['er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 6. Deep vein thrombosis after a flight ─────────────────────────
  {
    id: 'hematology-labs.case.dvt-leg',
    system: 'hematology-labs',
    title: 'Swollen, painful calf after a long flight',
    teaser: 'A 34-year-old whose left calf has ached since she landed',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 1,
    patient: [
      '34-year-old woman, an accountant, who walks into the emergency department two days after an 11-hour flight.',
      'History: none of note. No previous clots. Her mother had a "clot in the leg" after surgery.',
      'Medicines: a combined (estrogen-containing) oral contraceptive pill for the last year. No other medicines.',
      'Allergies: none known. She does not smoke.',
      'This episode: an ache in the left calf that began the day after landing, with swelling that makes her shoe feel tight.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'The left calf is visibly fuller than the right and tender when pressed along the back of the calf and behind the knee. Pressing the shin leaves a shallow pit on the left side only.',
          'The skin is not red or hot and there is no wound or insect bite. Measured 10 cm below the tibial tuberosity, the left calf is 4 cm larger than the right.',
          'She has no chest pain, no breathlessness and no cough. She says she "probably pulled a muscle carrying bags".',
        ],
        vitals: { hr: 84, bp: '124/78', rr: 15, spo2: 99, on: 'room air', temp: 36.9, gcs: 15 },
        question: 'What is the most useful next step?',
        options: [
          {
            text: 'Tell her it is most likely a strained calf muscle from carrying bags, and advise rest and a painkiller',
            quality: 'poor',
            feedback: 'A muscle strain is possible, but [[find.unilateral-leg-swelling|swelling of one leg]] with pitting and tenderness along the deep veins needs a [[cond.deep-vein-thrombosis|deep vein thrombosis]] excluded before anyone settles on it. A missed clot can extend or travel to the lungs as a [[pulmonary-embolism|pulmonary embolism]].',
          },
          {
            text: 'Estimate her clinical probability with a structured score such as the Wells score for deep vein thrombosis, and record the findings that feed it',
            quality: 'best',
            feedback: 'The pretest probability decides which test comes next and how a result is read ([[proc.vte-risk-scores]]). Her calf tenderness along the deep veins, calf swelling of more than 3 cm and pitting confined to one leg place her in the "DVT likely" group of the two-level Wells score. Note that a long flight and estrogen are real risk factors ([[phys.virchow-triad]]) but are not items in the score.',
          },
          {
            text: 'Send a [[lab.d-dimer|D-dimer]] straight away and decide what to do from that alone',
            quality: 'acceptable',
            feedback: 'D-dimer has a place, but it is only useful once you know the clinical probability: a negative result helps rule out a clot when probability is low, and a positive result means little on its own because many things raise it. Score first, then choose the test ([[phys.sensitivity-and-specificity]]).',
          },
          {
            text: 'Massage the calf firmly to see whether the pain eases, to tell muscle pain from a clot',
            quality: 'harmful',
            feedback: 'Massage does not distinguish a strain from a thrombosis and puts pressure on a vein that may contain a fresh clot. There is no bedside maneuver that reliably makes or excludes the diagnosis; the structured probability and imaging do.',
          },
        ],
        after: 'Her two-level Wells score puts her in the "DVT likely" group. You explain to her why you want to look at the veins.',
      },
      {
        id: 'testing',
        situation: [
          'The vascular ultrasound service can scan her within the next few hours today.',
          'She asks whether "a blood test" could tell her instead and save the wait.',
        ],
        vitals: { hr: 82, bp: '122/76', rr: 14, spo2: 99, on: 'room air', gcs: 15 },
        question: 'Which test strategy fits her probability?',
        options: [
          {
            text: 'Send a D-dimer and send her home without imaging if it is negative',
            quality: 'poor',
            feedback: 'In the "likely" group a negative D-dimer alone is not enough to exclude a clot in most validated pathways; it is combined with a negative ultrasound. Using a rule-out test outside the group it was validated for is a common way to miss a thrombosis.',
          },
          {
            text: 'Request a CT pulmonary angiogram to look for clots in the lungs and legs at the same time',
            quality: 'poor',
            feedback: 'She has no chest symptoms, normal observations and a normal saturation, so there is no indication to image the lungs, and a chest CT does not examine the leg veins. It adds radiation and contrast without answering the question.',
          },
          {
            text: 'Arrange [[proc.dvt-ultrasound|compression ultrasound]] of the leg veins today; a D-dimer can be added to guide what happens if the scan is negative',
            quality: 'best',
            feedback: 'For a "likely" probability, ultrasound is the first test: a deep vein that will not compress under the probe shows the clot directly. In the pathway of Wells and colleagues, a negative scan with a positive D-dimer leads to a repeat scan about a week later, while a negative scan with a negative D-dimer makes a clot unlikely.',
          },
          {
            text: 'Start anticoagulation now and treat for three months on the score alone, without imaging',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'Guidelines allow a dose of anticoagulant while waiting for a scan that is delayed, if bleeding risk is low. Treating for months on a score alone is not acceptable, so this is reasonable only as a bridge: she still needs the ultrasound today to confirm or exclude the diagnosis.',
          },
        ],
        after: 'The scan is done that afternoon.',
      },
      {
        id: 'result-and-treatment',
        situation: [
          'The sonographer reports that the left popliteal vein does not compress and contains echogenic material, extending into the calf veins. The other veins compress normally.',
          'She is otherwise well and is keen to go home.',
        ],
        vitals: { hr: 80, bp: '124/78', rr: 14, spo2: 99, on: 'room air', gcs: 15 },
        results: [
          { label: 'Compression ultrasound', value: 'Non-compressible left popliteal vein with thrombus extending into the calf veins', note: 'a proximal deep vein thrombosis' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '13.1 g/dL' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '262 ×10³/µL' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '0.7 mg/dL' },
          { id: 'lab.pt-inr', label: 'INR', value: '1.0' },
          { id: 'lab.hcg', label: 'Urine pregnancy test', value: 'negative' },
        ],
        question: 'How do you treat her?',
        options: [
          {
            text: 'Apply a compression stocking and arrange a repeat scan in a week to see whether the clot extends, without anticoagulation',
            quality: 'harmful',
            feedback: 'A proximal deep vein thrombosis (popliteal or above) is treated with anticoagulation because it can extend and embolize to the lungs. Surveillance scanning instead of treatment is an option only for some isolated calf-vein clots, and a stocking does not treat the clot.',
          },
          {
            text: 'Admit her for an intravenous [[heparin]] infusion while the oral treatment is arranged',
            quality: 'poor',
            feedback: 'Most people with a deep vein thrombosis who are stable, have support at home and a low bleeding risk can be treated as outpatients. An infusion needs monitoring and a hospital bed and offers her no advantage over oral or subcutaneous treatment.',
          },
          {
            text: 'Start an oral anticoagulant today, for example a direct factor Xa inhibitor such as [[apixaban]] (dose per the drug label), after checking bleeding risk, kidney function, platelets, interacting drugs and pregnancy',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'For most adults without cancer, kidney failure or pregnancy, current guidelines favor a direct oral anticoagulant over a vitamin K antagonist. The checks matter: these drugs are avoided in pregnancy, depend on kidney clearance and interact with some drugs, and a low platelet count or bleeding changes the choice.',
          },
          {
            text: 'Start subcutaneous [[enoxaparin]] (dose per the drug label) and plan to change to an oral agent at follow-up',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'Low-molecular-weight heparin is effective and is the usual choice in pregnancy and in some people with cancer. For her it means daily injections and an extra step, so an oral agent from the start is usually simpler, but this is a reasonable plan.',
          },
        ],
        after: 'She takes her first dose of the anticoagulant in the department. Before she leaves you sit down to plan the next weeks with her.',
      },
      {
        id: 'discharge-planning',
        situation: [
          'She asks three things: whether she should stay in bed until the leg settles, whether she can keep taking her pill, and how long the treatment lasts.',
          'She is worried about "the clot going to my lungs".',
        ],
        vitals: { hr: 78, bp: '122/76', rr: 14, spo2: 99, on: 'room air', gcs: 15 },
        question: 'Which plan do you give her?',
        options: [
          {
            text: 'Advise strict bed rest with the leg raised for a week so that the clot does not break off',
            quality: 'poor',
            feedback: 'Once anticoagulation has started, walking does not increase the risk of a [[pulmonary-embolism|pulmonary embolism]] and helps the swelling and pain settle. Bed rest adds immobility, one of the factors that caused the clot.',
          },
          {
            text: 'Tell her the treatment lasts about a week until the swelling has gone and she can stop when the leg feels normal',
            quality: 'harmful',
            feedback: 'Stopping early is a common reason for a clot to recur. A deep vein thrombosis is treated for at least three months, and the decision about stopping or continuing after that is made at a planned review, not when symptoms settle.',
          },
          {
            text: 'Encourage walking, explain at least three months of treatment with a review before stopping, discuss stopping the estrogen-containing pill with a switch to a non-estrogen method, and teach her the warning signs of bleeding and of a clot in the lung',
            quality: 'best',
            feedback: 'This covers the points that prevent harm: early walking, a defined minimum duration with a planned decision about extending it, removing an ongoing risk factor (combined hormonal contraception raises clot risk) while keeping effective contraception, and clear return advice for breathlessness, chest pain, coughing blood or bleeding. Whether the clot counts as provoked shapes the long-term decision.',
          },
          {
            text: 'Give her written information and a follow-up appointment, and leave the contraception question for her family doctor',
            quality: 'acceptable',
            feedback: 'Written information and follow-up are good, but estrogen continues to add clot risk every day it is taken, and she needs contraception while on an anticoagulant that should be avoided in pregnancy. Raise it now and hand over clearly.',
          },
        ],
        after: 'She goes home walking, with a review booked and a written list of warning signs.',
      },
    ],
    debrief: {
      diagnosis: 'Proximal [[cond.deep-vein-thrombosis|deep vein thrombosis]] of the left leg after a long flight in a woman taking estrogen-containing contraception, treated as an outpatient with an oral anticoagulant.',
      points: [
        'Start with a structured clinical probability ([[proc.vte-risk-scores]]); it decides which test comes next and how to read it.',
        'A [[lab.d-dimer|D-dimer]] helps rule out a clot in the "unlikely" group; in the "likely" group go to [[proc.dvt-ultrasound|compression ultrasound]].',
        'A proximal clot is treated with anticoagulation; for most adults a direct oral anticoagulant such as [[apixaban]] is a common first choice, after checking kidney function, platelets, interacting drugs and pregnancy.',
        'Treatment lasts at least three months, with a planned review of whether to continue; walking is encouraged once treatment has started.',
        'Look for and remove ongoing risk factors ([[phys.virchow-triad]]) and teach the warning signs of [[pulmonary-embolism|pulmonary embolism]] and bleeding.',
      ],
      pitfalls: [
        'Calling one swollen, tender calf a muscle strain without excluding a clot.',
        'Using a negative D-dimer to exclude a clot in a patient whose clinical probability is high.',
        'Forgetting a pregnancy test and contraception before choosing an anticoagulant.',
        'Leaving estrogen-containing contraception unaddressed after a venous clot.',
      ],
    },
    refs: [
      'cond.deep-vein-thrombosis', 'find.unilateral-leg-swelling', 'proc.vte-risk-scores', 'proc.dvt-ultrasound', 'lab.d-dimer', 'phys.virchow-triad',
      'phys.sensitivity-and-specificity', 'pulmonary-embolism', 'apixaban', 'enoxaparin', 'heparin', 'cond.thrombophilia',
    ],
    sources: ['src.dvt-wells-2003', 'src.vte-treatment-ash-2020', 'src.vte-chest-2021'],
    review: 'draft',
  },

  // ───────────────────────── 7. New acute leukemia ─────────────────────────
  {
    id: 'hematology-labs.case.new-leukemia',
    system: 'hematology-labs',
    title: 'Bruising, infections and an abnormal blood film',
    teaser: 'A 58-year-old with bruises, bleeding gums and a fever after weeks of tiredness',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 3,
    patient: [
      '58-year-old man, a bus driver, sent to the emergency department by his family doctor after a blood count taken that morning.',
      'History: high blood pressure. Two courses of antibiotics in the last month for "chest infections".',
      'Medicines: amlodipine. Allergies: none known.',
      'This episode: three weeks of tiredness and breathlessness on stairs, bruises he cannot explain, and gums that bleed when he brushes. Since lunchtime he has felt shivery.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'He is pale and looks unwell. There are several bruises of different ages on his arms and legs and fine red spots on his shins ([[find.petechiae-and-purpura|petechiae]]). His gums ooze slightly.',
          'His chest is clear. There is no obvious source of infection. The family doctor\'s blood count is in the referral letter.',
        ],
        vitals: { hr: 112, bp: '118/70', rr: 20, spo2: 96, on: 'room air', temp: 38.6, gcs: 15 },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '7.6 g/dL', note: 'low' },
          { id: 'lab.mcv', label: 'MCV', value: '97 fL' },
          { id: 'lab.wbc-count', label: 'White cell count', value: '2.3 ×10³/µL', note: 'low' },
          { id: 'lab.absolute-neutrophil-count', label: 'Absolute neutrophil count', value: '0.3 ×10³/µL', note: 'severely low' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '16 ×10³/µL', note: 'very low' },
        ],
        question: 'What is your first priority?',
        options: [
          {
            text: 'Wait for the hematology team to review the blood film before starting anything, since the cause of the low counts is not yet known',
            quality: 'harmful',
            feedback: 'The cause matters, but the fever matters first. With a neutrophil count this low he has almost no defense against bacteria, and infection can progress to [[cond.septic-shock|septic shock]] within hours. Treatment of the fever does not depend on the diagnosis.',
          },
          {
            text: 'Treat this as [[cond.febrile-neutropenia|febrile neutropenia]]: take [[lab.blood-culture|blood cultures]] and start empirical broad-spectrum intravenous antibiotics without delay, per local protocol',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Fever with [[find.neutropenia|severe neutropenia]] is a medical emergency, and guidelines call for broad-spectrum antibiotics promptly after cultures; many services set a target of within an hour of arrival. The [[find.pancytopenia|pancytopenia]] still needs explaining, but in parallel, not first. Roles that cannot prescribe start the sepsis pathway and get the prescriber to the bedside now.',
          },
          {
            text: 'Take blood cultures, a chest radiograph and a urine sample, and start antibiotics if a source is found',
            quality: 'poor',
            feedback: 'The tests are right, but waiting for a source is wrong. In neutropenia the usual signs of infection are blunted because there are too few neutrophils to make pus or infiltrates, so a source is often never found. Antibiotics start on the fever and the count.',
          },
          {
            text: 'Give a platelet transfusion first, because his gums are bleeding and the count is 16',
            quality: 'acceptable',
            scope: NURSE_OR_DOCTOR,
            feedback: 'He may well need platelets, and the oozing gums count as bleeding. But this is minor mucosal bleeding, and the infection is the more immediate threat to life. Order platelets and give antibiotics; do not let one delay the other.',
          },
        ],
        after: 'Cultures are taken and the first dose of antibiotics is running within the hour. A hematologist comes down after looking at the blood film.',
      },
      {
        id: 'blood-film',
        situation: [
          'The [[lab.blood-smear|blood film]] shows many large immature cells with fine chromatin and prominent nucleoli; some contain slender red rods in the cytoplasm. Very few mature neutrophils are seen.',
          'The hematologist says this looks like an acute leukemia, probably myeloid, and asks what else has been sent.',
        ],
        vitals: { hr: 104, bp: '120/72', rr: 18, spo2: 97, on: 'room air', temp: 38.2, gcs: 15 },
        results: [
          { id: 'lab.blood-smear', label: 'Blood film', value: 'Blasts about 40% of white cells; some with Auer rods', note: 'Auer rods point to a myeloid lineage' },
        ],
        question: 'What should be done next?',
        options: [
          {
            text: 'Arrange an outpatient [[proc.bone-marrow-biopsy|bone marrow biopsy]] and a clinic appointment in two weeks once the fever settles',
            quality: 'poor',
            feedback: 'Circulating blasts with [[find.pancytopenia|pancytopenia]] and fever mean a suspected [[cond.acute-leukemia|acute leukemia]], which can deteriorate within days from infection, bleeding or metabolic upset. He needs admission under hematology now, not a clinic slot.',
          },
          {
            text: 'Admit him under hematology and send a coagulation screen (PT, aPTT, fibrinogen, D-dimer), blood group and antibody screen, and tumor lysis tests (potassium, phosphate, calcium, uric acid, creatinine, LDH)',
            quality: 'best',
            feedback: 'These tests look for the early dangers of a new acute leukemia: a consumptive coagulopathy ([[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]]), the need for blood products ([[lab.type-and-screen]]) and [[cond.tumor-lysis-syndrome|tumor lysis syndrome]] ([[lab.potassium|potassium]], [[lab.phosphate|phosphate]], [[lab.ldh|LDH]]). The diagnosis is then confirmed by [[proc.bone-marrow-biopsy|marrow examination]] and [[lab.flow-cytometry|flow cytometry]].',
          },
          {
            text: 'Admit him and send a [[panel.coagulation|coagulation screen]]; the other tests can wait for the ward team in the morning',
            quality: 'acceptable',
            feedback: 'Admission and a coagulation screen are the two most urgent steps, so this is reasonable. Potassium, phosphate and kidney function can change quickly in a new leukemia, and a group and screen avoids delay if he needs blood overnight; it is better to send them now.',
          },
          {
            text: 'Start a high-dose corticosteroid now to bring the blast count down while waiting for the specialists',
            quality: 'harmful',
            feedback: 'Treatment of an acute leukemia is decided by the hematology team once the type is known. Corticosteroids given before diagnosis can alter the marrow and lymph node findings that confirm some leukemias and lymphomas, and add to infection risk in a neutropenic patient.',
          },
        ],
        after: 'The coagulation results come back an hour later. His gums are oozing more and the cannula site is bleeding through its dressing.',
      },
      {
        id: 'coagulopathy',
        situation: [
          'There is fresh blood around the cannula and on his pillow from his gums. He has a new bruise where the blood pressure cuff was inflated.',
          'The hematologist reviews the film again and says the blasts look like abnormal promyelocytes. She is concerned about acute promyelocytic leukemia, a subtype in which early death from bleeding is a major risk.',
        ],
        vitals: { hr: 106, bp: '116/70', rr: 18, spo2: 97, on: 'room air', temp: 37.9, gcs: 15 },
        results: [
          { id: 'lab.pt-inr', label: 'INR', value: '1.8', note: 'prolonged' },
          { id: 'lab.aptt', label: 'aPTT', value: '41 s', note: 'mildly prolonged' },
          { id: 'lab.fibrinogen', label: 'Fibrinogen', value: '95 mg/dL', note: 'low' },
          { id: 'lab.d-dimer', label: 'D-dimer', value: 'markedly raised' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '14 ×10³/µL' },
        ],
        question: 'What is the right approach now?',
        options: [
          {
            text: 'Wait for the genetic test that confirms the subtype before giving any specific treatment, so the diagnosis is certain',
            quality: 'poor',
            feedback: 'Genetic confirmation can take a day or more, and in suspected acute promyelocytic leukemia the bleeding risk is highest at the start. Hematology guidance is to begin the targeted differentiating treatment as soon as the subtype is suspected from the film, while confirmation is awaited.',
          },
          {
            text: 'Give a dose of [[drug.tranexamic-acid|tranexamic acid]] to stop the oozing and hold the other blood products until the diagnosis is confirmed',
            quality: 'poor',
            feedback: 'Antifibrinolytics are not a standard part of managing this coagulopathy and can add to clot risk; the cornerstone is replacing what is consumed and treating the leukemia. Holding platelets and fibrinogen replacement while he bleeds leaves the actual deficits untouched.',
          },
          {
            text: 'Insert a central venous catheter now so that products and drugs can be given through a secure line',
            quality: 'harmful',
            feedback: 'A central line is needed eventually, but inserting one into a patient with a very low platelet count, a low fibrinogen and active oozing invites serious bleeding. Peripheral access is enough for now; procedures wait until the coagulopathy is corrected and are planned with hematology.',
          },
          {
            text: 'Support the coagulopathy with [[drug.platelet-concentrate|platelets]] and [[drug.plasma-and-cryoprecipitate|cryoprecipitate]] (and plasma as needed) to targets set by hematology, while the hematology team starts targeted treatment for suspected acute promyelocytic leukemia without waiting for confirmation',
            quality: 'best',
            scope: NURSE_OR_DOCTOR,
            feedback: 'In this subtype the leukemic cells drive both clotting and clot breakdown, so fibrinogen and platelets are used up quickly. Replacing them reduces the risk of a fatal brain or lung hemorrhage, and starting the specific treatment early is what switches the process off. Repeat the coagulation tests often; the targets are set by the treating team.',
          },
        ],
        after: 'Platelets and cryoprecipitate are given and the oozing slows. The hematology team starts treatment for suspected acute promyelocytic leukemia, and he is moved to the hematology unit with frequent blood tests.',
      },
      {
        id: 'talking-to-him',
        situation: [
          'Before he moves to the ward he asks you directly: "Is it cancer? Nobody is telling me anything."',
          'His wife is on her way in. The hematologist plans to speak with them both later this evening.',
        ],
        vitals: { hr: 98, bp: '122/74', rr: 16, spo2: 98, on: 'room air', temp: 37.6, gcs: 15 },
        question: 'How do you answer?',
        options: [
          {
            text: 'Tell him honestly that the blood tests strongly suggest a type of blood cancer called leukemia, that a marrow test will confirm the type, that treatment has already started, and that the hematologist will go through it with him and his wife this evening',
            quality: 'best',
            feedback: 'He asked a direct question and deserves an honest answer at the level he wants, without guesses about prognosis you cannot yet make. Saying what is known, what is not, what happens next and who will explain more keeps his trust. Check what he has understood and whether he wants anyone with him.',
          },
          {
            text: 'Say that you cannot discuss results and that he must wait for the specialist',
            quality: 'poor',
            feedback: 'Deferring the full discussion to the specialist is reasonable, but refusing to say anything leaves him frightened and alone. You can share what is already known in plain words and promise a fuller talk.',
          },
          {
            text: 'Reassure him that it is probably just an infection that has lowered his counts and that he will feel better once the antibiotics work',
            quality: 'harmful',
            feedback: 'False reassurance damages trust when the diagnosis is confirmed, and it can lead him to decline or delay urgent treatment. Uncertainty about the exact type is not a reason to hide what the team already strongly suspects.',
          },
          {
            text: 'Explain that his blood counts are seriously abnormal and that the specialists suspect a problem in the bone marrow, and ask what he would like to know before the hematologist comes',
            quality: 'acceptable',
            feedback: 'This is honest and invites him to set the pace, which is good practice. He has asked directly whether it is cancer, though, and a clear answer, given kindly, is usually more helpful than a softened one.',
          },
        ],
        after: 'He thanks you for being straight with him. The hematologist meets him and his wife that evening.',
      },
    ],
    debrief: {
      diagnosis: 'New [[cond.acute-leukemia|acute myeloid leukemia]], suspected acute promyelocytic subtype, presenting with [[find.pancytopenia|pancytopenia]], [[cond.febrile-neutropenia|febrile neutropenia]] and a consumptive coagulopathy.',
      points: [
        'Fever with a severely low neutrophil count is treated at once with cultures and broad-spectrum antibiotics; do not wait for a source or a diagnosis.',
        '[[find.pancytopenia|Pancytopenia]] with blasts on the [[lab.blood-smear|blood film]] means admission under hematology the same day.',
        'Send a [[panel.coagulation|coagulation screen]] (including fibrinogen and D-dimer), a group and screen, and tumor lysis tests at diagnosis.',
        'Suspected acute promyelocytic leukemia is an emergency: replace platelets and fibrinogen to targets set by hematology and start targeted treatment on suspicion.',
        'Avoid invasive procedures until the coagulopathy is corrected, and answer the patient\'s questions honestly.',
      ],
      pitfalls: [
        'Delaying antibiotics in febrile neutropenia while looking for a source.',
        'Booking a clinic appointment for a blood film with blasts.',
        'Missing the low fibrinogen because only the platelet count was checked.',
        'Giving corticosteroids or doing procedures before the hematology team has a diagnosis and a plan.',
      ],
    },
    refs: [
      'cond.acute-leukemia', 'find.pancytopenia', 'find.neutropenia', 'cond.febrile-neutropenia', 'cond.disseminated-intravascular-coagulation',
      'cond.tumor-lysis-syndrome', 'lab.blood-smear', 'panel.cbc', 'panel.coagulation', 'lab.fibrinogen', 'lab.flow-cytometry', 'proc.bone-marrow-biopsy',
      'drug.platelet-concentrate', 'drug.plasma-and-cryoprecipitate', 'tool.cbc-smear-trainer',
    ],
    sources: ['src.febrile-neutropenia-idsa-2010', 'src.who-heme-myeloid-2022', 'src.tumor-lysis-2004', 'src.platelet-transfusion-aabb-2025'],
    review: 'draft',
  },

  // ───────────────────────── 8. Immune thrombocytopenia ─────────────────────────
  {
    id: 'hematology-labs.case.itp-low-platelets',
    system: 'hematology-labs',
    title: 'Petechiae with an isolated low platelet count',
    teaser: 'A 29-year-old with a rash of tiny red dots on her legs and gums that bleed',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '29-year-old woman, a teacher, sent in by her family doctor after a blood count taken two days ago came back with a very low platelet count.',
      'History: a cold about three weeks ago. Otherwise well. Periods are regular; her last one was a little heavier than usual.',
      'Medicines: occasional ibuprofen for headaches. No herbal remedies. Allergies: none known.',
      'This episode: a rash of tiny red dots on both shins for four days, and her gums bleed when she brushes her teeth.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'She looks well. There are crops of pinpoint, flat, non-blanching red spots ([[find.petechiae-and-purpura|petechiae]]) on both lower legs and a few small bruises.',
          'Inside the mouth there is slight gum oozing but no blood blisters. There are no swollen lymph nodes and no enlarged spleen or liver. She has no headache, no blood in the urine or stool, and no fever.',
        ],
        vitals: { hr: 76, bp: '118/72', rr: 14, spo2: 99, on: 'room air', temp: 36.8, gcs: 15 },
        results: [
          { id: 'lab.platelet-count', label: 'Platelet count', value: '9 ×10³/µL', note: 'very low' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '12.8 g/dL' },
          { id: 'lab.wbc-count', label: 'White cell count', value: '6.4 ×10³/µL', note: 'normal differential' },
        ],
        question: 'What do you do first?',
        options: [
          {
            text: 'Transfuse platelets now to raise the count above a safe level before anything else',
            quality: 'poor',
            feedback: 'In an immune cause the transfused platelets are destroyed quickly, so the rise is small and brief. Platelet transfusion is kept for serious or life-threatening bleeding or an urgent procedure. She has minor bleeding and is stable, so the first job is to confirm the count and find the cause.',
          },
          {
            text: 'Advise her to keep using ibuprofen for headaches and to come back if the rash spreads',
            quality: 'harmful',
            feedback: 'Ibuprofen and other anti-inflammatory drugs, and aspirin, impair the function of the few platelets she has and raise her bleeding risk. A count of 9 ×10³/µL with mucosal bleeding needs same-day assessment, not watchful waiting at home.',
          },
          {
            text: 'Repeat the full blood count with a [[lab.blood-smear|blood film]] today, take a full bleeding and drug history, and check for pregnancy',
            quality: 'best',
            feedback: '[[find.thrombocytopenia|A low platelet count]] must be confirmed on a film: clumping in the collection tube can give a falsely low count ([[find.spurious-results|pseudothrombocytopenia]]), and the film also looks for fragmented red cells, blasts or other abnormal cells that point elsewhere. Drugs and pregnancy are common, treatable causes and change management.',
          },
          {
            text: 'Repeat the platelet count in a citrate tube to rule out clumping, and discharge her if it is normal',
            quality: 'acceptable',
            feedback: 'A citrate tube is the right way to check for clumping, and she may go home if the count is genuinely normal. The film adds more, because it also looks at the shape of red cells and the white cells, so it should be sent at the same time.',
          },
        ],
        after: 'The repeat count is the same. You stop the ibuprofen and the pregnancy test is negative. The hematology laboratory reviews the film.',
      },
      {
        id: 'film-and-plan',
        situation: [
          'The film confirms few platelets, several of them large. There is no clumping, no fragmented red cells (schistocytes) and no blasts. The red and white cells look normal.',
          'Coagulation tests are normal. Tests for HIV and hepatitis C have been sent.',
        ],
        vitals: { hr: 74, bp: '116/70', rr: 14, spo2: 99, on: 'room air', temp: 36.7, gcs: 15 },
        results: [
          { id: 'lab.blood-smear', label: 'Blood film', value: 'Few, often large platelets; no clumps, schistocytes or blasts' },
          { id: 'lab.pt-inr', label: 'INR', value: '1.0' },
          { id: 'lab.aptt', label: 'aPTT', value: '30 s' },
          { id: 'lab.fibrinogen', label: 'Fibrinogen', value: '310 mg/dL' },
        ],
        question: 'What is the most appropriate plan?',
        options: [
          {
            text: 'Discuss with hematology, who favor a short corticosteroid course (drug and dose per hematology) and admission or very close follow-up because the count is below 20 ×10³/µL, with bleeding precautions',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'An isolated low platelet count with large platelets and an otherwise normal film and clotting screen fits [[cond.immune-thrombocytopenia|immune thrombocytopenia]], a diagnosis of exclusion. For a newly diagnosed adult with a count this low, the ASH 2019 guideline favors a [[drug.systemic-corticosteroids|corticosteroid]] over observation and suggests admission rather than outpatient care below 20 ×10³/µL. Local practice varies.',
          },
          {
            text: 'Give [[drug.intravenous-immunoglobulin|intravenous immunoglobulin]] as the first treatment, through hematology',
            quality: 'acceptable',
            scope: PRESCRIBER,
            feedback: 'Immunoglobulin raises the count faster than a corticosteroid and is used when a quick rise is needed, such as significant bleeding or before surgery, or when corticosteroids are unsuitable. For a stable patient with minor bleeding it is usually kept in reserve, but it is a reasonable option if hematology prefers it.',
          },
          {
            text: 'Send her home with no treatment and recheck the count in a month, since many cases settle on their own',
            quality: 'poor',
            feedback: 'Many children recover without treatment, but adults more often have persistent disease. At 9 ×10³/µL with mucosal bleeding she is at risk of more serious bleeding, and observation alone is not what guidelines favor at this level.',
          },
          {
            text: 'Treat as [[cond.thrombotic-thrombocytopenic-purpura|thrombotic thrombocytopenic purpura]] and arrange urgent [[proc.therapeutic-plasma-exchange|plasma exchange]]',
            quality: 'poor',
            feedback: 'Thrombotic thrombocytopenic purpura is an emergency that must not be missed, but it causes a hemolytic anemia with schistocytes on the film, and often fever, confusion or kidney injury. Her hemoglobin and film are normal, so the picture does not fit, and plasma exchange carries its own risks.',
          },
        ],
        after: 'She is admitted to the hematology ward and starts a corticosteroid. The nurses explain bleeding precautions and how to report new symptoms.',
      },
      {
        id: 'headache',
        situation: [
          'On the second night she calls the nurse: a severe headache came on over an hour, and she has vomited once.',
          'She is alert and oriented, with no weakness. Her platelet count this morning was 11 ×10³/µL.',
        ],
        vitals: { hr: 88, bp: '146/88', rr: 16, spo2: 99, on: 'room air', temp: 36.9, gcs: 15, other: ['Pupils equal and reactive', 'No focal weakness'] },
        question: 'How do you respond?',
        options: [
          {
            text: 'Give a painkiller and an antiemetic and review her in the morning, since she is alert with no weakness',
            quality: 'poor',
            feedback: 'A new severe headache with vomiting in someone with a count this low is an intracranial bleed until proved otherwise. A normal examination early on does not exclude it, and a delay in imaging and treatment can be fatal.',
          },
          {
            text: 'Treat it as possible intracranial bleeding: call the senior doctor, arrange an urgent CT scan of the head, and prepare for emergency treatment together (platelet transfusion, intravenous immunoglobulin and high-dose intravenous corticosteroid, per hematology)',
            quality: 'best',
            scope: NURSE_OR_DOCTOR,
            feedback: 'For critical bleeding in immune thrombocytopenia, the treatments are given together because each works differently: transfused platelets give a short rise, immunoglobulin slows their destruction within a day or so, and the corticosteroid acts over days. Imaging should not hold up emergency treatment if there are signs of a bleed.',
          },
          {
            text: 'Arrange a CT scan of the head and decide about extra treatment once the result is back',
            quality: 'acceptable',
            feedback: 'Imaging is essential and right. If she is stable with a normal examination, waiting a short time for the scan is reasonable, but the emergency treatment should be ready to start the moment a bleed is seen or she deteriorates. Call the senior doctor now either way.',
          },
          {
            text: 'Perform a [[proc.lumbar-puncture|lumbar puncture]] to look for meningitis as the cause of the headache',
            quality: 'harmful',
            feedback: 'A lumbar puncture with a platelet count of 11 ×10³/µL risks bleeding around the spinal cord, and she has no fever or neck stiffness to suggest meningitis. Imaging comes first, and any procedure waits until the count is safe.',
          },
        ],
        after: 'The CT scan shows no bleeding. The headache settles with simple analgesia that does not affect platelets. By day four her count is rising.',
      },
      {
        id: 'discharge',
        situation: [
          'On day five her platelet count is 64 ×10³/µL. The petechiae are fading and her gums have stopped bleeding.',
          'She plays basketball twice a week and asks when she can go back.',
        ],
        vitals: { hr: 72, bp: '118/72', rr: 14, spo2: 99, on: 'room air', temp: 36.6, gcs: 15 },
        results: [
          { id: 'lab.platelet-count', label: 'Platelet count', value: '64 ×10³/µL', note: 'rising on treatment' },
        ],
        question: 'What should her discharge plan include?',
        options: [
          {
            text: 'Tell her the problem is cured now that the count is rising, and that no follow-up is needed',
            quality: 'harmful',
            feedback: 'Immune thrombocytopenia in adults often relapses when the corticosteroid is reduced, and some patients go on to persistent or chronic disease. Without planned count checks a relapse may be found only when she bleeds.',
          },
          {
            text: 'Finish the corticosteroid course as planned by hematology, arrange regular count checks, avoid aspirin and anti-inflammatory drugs, avoid contact sport until hematology advises, and return at once for bleeding, a severe headache or a new rash',
            quality: 'best',
            feedback: 'This plan protects her while the count recovers and catches a relapse early. Corticosteroid courses for this condition are kept short to limit side effects, and the timing of a return to contact sport depends on the count and on hematology advice.',
          },
          {
            text: 'Continue the corticosteroid at the full dose indefinitely to keep the count up',
            quality: 'poor',
            feedback: 'Long-term corticosteroids cause serious harm (bone loss, diabetes, infection, mood change) and are not a maintenance treatment for this condition. If the count falls again after the course, hematology considers second-line options.',
          },
          {
            text: 'Arrange a hematology clinic review in a week and give written bleeding advice',
            quality: 'acceptable',
            feedback: 'Follow-up and written advice are both needed, so this is reasonable. It leaves out specific advice about medicines that affect platelets and about sport, which she asked about directly.',
          },
        ],
        after: 'She goes home with a written plan, a count check booked and a clinic appointment with hematology.',
      },
    ],
    debrief: {
      diagnosis: 'Newly diagnosed [[cond.immune-thrombocytopenia|immune thrombocytopenia]] in an adult, possibly after a viral infection, treated with a corticosteroid; a severe headache on day two was investigated as a possible intracranial bleed and the scan was normal.',
      points: [
        'Confirm an isolated low count on a [[lab.blood-smear|blood film]]: look for clumping, schistocytes, blasts and abnormal cells before naming a cause.',
        'Immune thrombocytopenia is a diagnosis of exclusion: check drugs, pregnancy, HIV and hepatitis C, and look for features of [[cond.thrombotic-thrombocytopenic-purpura|thrombotic thrombocytopenic purpura]] and marrow disease.',
        'Bleeding risk is judged on the patient, not the number alone; wet purpura (blood blisters in the mouth), bleeding from organs and headache are warning signs.',
        'Platelet transfusion is for serious bleeding or urgent procedures; for critical bleeding it is given together with [[drug.intravenous-immunoglobulin|immunoglobulin]] and a high-dose corticosteroid.',
        'Stop aspirin and anti-inflammatory drugs, and plan follow-up because relapse is common in adults.',
      ],
      pitfalls: [
        'Acting on a falsely low count caused by clumping in the tube.',
        'Transfusing platelets routinely to "fix the number" in a stable patient.',
        'Putting a new severe headache down to stress or migraine in a patient with very low platelets.',
        'Doing a lumbar puncture or other procedure before the count is safe.',
      ],
    },
    refs: [
      'cond.immune-thrombocytopenia', 'find.thrombocytopenia', 'find.petechiae-and-purpura', 'find.spurious-results', 'lab.platelet-count', 'lab.blood-smear',
      'cond.thrombotic-thrombocytopenic-purpura', 'drug.platelet-concentrate', 'drug.intravenous-immunoglobulin', 'drug.systemic-corticosteroids', 'anat.platelets',
      'tool.cbc-smear-trainer',
    ],
    sources: ['src.itp-ash-2019', 'src.platelet-transfusion-aabb-2025', 'src.ttp-isth-2020'],
    review: 'draft',
  },

  // ───────────────────────── 9. Disseminated intravascular coagulation in sepsis ─────────────────────────
  {
    id: 'hematology-labs.case.dic-sepsis',
    system: 'hematology-labs',
    title: 'Oozing from line sites in a septic patient',
    teaser: 'A 67-year-old in intensive care whose line sites have started to bleed',
    setting: 'intensive care',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 3,
    patient: [
      '67-year-old man, a retired electrician, on his second day in intensive care with [[cond.septic-shock|septic shock]] from [[cond.pneumonia|pneumonia]].',
      'History: type 2 diabetes and high blood pressure. No known bleeding problems.',
      'Medicines before admission: metformin and lisinopril. In intensive care: broad-spectrum antibiotics, a norepinephrine infusion and prophylactic subcutaneous [[heparin]]. He is intubated and sedated.',
      'Allergies: none known.',
    ],
    stages: [
      {
        id: 'recognition',
        situation: [
          'The night nurse notices blood seeping around the central line and the arterial line, and the urine in the catheter bag has turned pink.',
          'There are new purple patches on his arms where the blood pressure cuff sits. His fingertips are cool and mottled.',
        ],
        vitals: { hr: 118, bp: '94/56', rr: 22, spo2: 94, on: 'mechanical ventilation, 50% oxygen', temp: 38.9, other: ['Norepinephrine dose increased overnight', 'Mean arterial pressure 69 mmHg'] },
        results: [
          { id: 'lab.platelet-count', label: 'Platelet count', value: '41 ×10³/µL', note: '195 ×10³/µL on admission' },
          { id: 'lab.pt-inr', label: 'INR', value: '2.0', note: 'prolonged' },
          { id: 'lab.aptt', label: 'aPTT', value: '48 s', note: 'prolonged' },
          { id: 'lab.fibrinogen', label: 'Fibrinogen', value: '88 mg/dL', note: 'low' },
          { id: 'lab.d-dimer', label: 'D-dimer', value: 'markedly raised' },
          { id: 'lab.blood-smear', label: 'Blood film', value: 'Occasional schistocytes; no platelet clumps' },
        ],
        question: 'How do you interpret this and what comes first?',
        options: [
          {
            text: 'Call it [[cond.heparin-induced-thrombocytopenia|heparin-induced thrombocytopenia]], stop all heparin and start a non-heparin anticoagulant infusion',
            quality: 'harmful',
            feedback: 'Heparin-induced thrombocytopenia usually begins 5 to 10 days after heparin is started (sooner only with recent prior exposure), causes clotting rather than bleeding, and rarely prolongs the INR or drops the fibrinogen this much. Starting a full-dose anticoagulant in a patient who is bleeding from several sites could cause a major hemorrhage.',
          },
          {
            text: 'Give [[drug.tranexamic-acid|tranexamic acid]] to stop the oozing',
            quality: 'harmful',
            feedback: 'In sepsis-associated coagulopathy, clot breakdown is usually suppressed and small vessels are already blocked by clots. Antifibrinolytic drugs are generally not recommended in this setting because they may add to organ damage from clotting.',
          },
          {
            text: 'Recognize [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]] driven by sepsis: check that the infection is being treated well (cultures, antibiotic choice, any source to drain), tell the senior doctor and score the pattern with the ISTH criteria',
            quality: 'best',
            feedback: 'A falling platelet count with prolonged [[find.prolonged-clotting-times|clotting times]], a low fibrinogen, a very high D-dimer and schistocytes in a septic patient is the classic pattern. The disorder is driven by its cause, so the most important treatment is controlling the infection. The ISTH score, built from these same tests, helps confirm overt DIC and follow its course.',
          },
          {
            text: 'Repeat the coagulation tests in six hours to make sure the results are real before acting',
            quality: 'poor',
            feedback: 'A sample taken from a heparinized line can give misleading results, so it is reasonable to check how it was drawn. But the clinical picture already matches: he is oozing from several sites and has blood in his urine. Waiting six hours while he bleeds lets the deficits deepen.',
          },
        ],
        after: 'The senior doctor reviews the antibiotics and asks for a chest CT to look for an empyema to drain. Prophylactic heparin is held while he is bleeding, and calf compression devices are fitted.',
      },
      {
        id: 'products',
        situation: [
          'He is still oozing from both line sites and the urine stays pink. A chest drain may be needed if the CT shows a collection.',
          'The resident asks whether to give a blood product, and which.',
        ],
        vitals: { hr: 114, bp: '96/58', rr: 22, spo2: 94, on: 'mechanical ventilation, 50% oxygen', temp: 38.6 },
        question: 'What is the right approach to blood products?',
        options: [
          {
            text: 'Give blood products only to correct the numbers, aiming for normal INR, fibrinogen and platelet count, then repeat until they are normal',
            quality: 'poor',
            feedback: 'In this disorder products are given to stop bleeding or to make a procedure safe, not to normalize the tests. Repeated products while the cause continues add volume, transfusion reactions and lung injury risk without stopping the consumption.',
          },
          {
            text: 'Start a full treatment-dose [[heparin]] infusion to "switch off" the clotting',
            quality: 'harmful',
            feedback: 'Treatment-dose anticoagulation has a place in DIC when clotting dominates (for example a large clot), but this patient is bleeding from several sites. Full anticoagulation now could cause a major hemorrhage.',
          },
          {
            text: 'Wait for the CT result, and give products only if a chest drain is needed',
            quality: 'acceptable',
            feedback: 'Linking products to a procedure is right, but he is already bleeding from more than one site, which is itself an indication. Products given now for bleeding will also cover the drain if it is needed.',
          },
          {
            text: 'Because he is bleeding and may need a procedure: give [[drug.platelet-concentrate|platelets]], [[drug.plasma-and-cryoprecipitate|cryoprecipitate]] (or fibrinogen concentrate) for the low fibrinogen, and plasma for the prolonged clotting times, guided by local thresholds and repeat tests',
            quality: 'best',
            scope: NURSE_OR_DOCTOR,
            feedback: 'Active bleeding and a likely procedure are the two main reasons to give products in DIC. Each product replaces a specific deficit: platelets for the count, cryoprecipitate for fibrinogen, and plasma for the clotting factors. Repeat the tests after each round, because consumption continues until the infection is controlled. Thresholds vary between units.',
          },
        ],
        after: 'Products are given and the line sites stop oozing. The CT shows a small effusion that does not need draining.',
      },
      {
        id: 'falling-hemoglobin',
        situation: [
          'Twelve hours later the bleeding has settled, but his hemoglobin has fallen from 9.4 g/dL to 6.8 g/dL. There is no fresh bleeding from the lines and the urine is clearing.',
          'His norepinephrine dose is stable and his lactate is falling.',
        ],
        vitals: { hr: 104, bp: '102/62', rr: 20, spo2: 95, on: 'mechanical ventilation, 45% oxygen', temp: 38.0 },
        results: [
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '6.8 g/dL', note: '9.4 g/dL yesterday' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '58 ×10³/µL' },
          { id: 'lab.fibrinogen', label: 'Fibrinogen', value: '146 mg/dL' },
          { id: 'lab.lactate', label: 'Lactate', value: '2.4 mmol/L', note: 'falling' },
        ],
        question: 'What do you do about the hemoglobin?',
        options: [
          {
            text: 'Give one unit of [[drug.packed-red-blood-cells|red cells]], recheck the hemoglobin, and look for a hidden bleeding source (abdomen, retroperitoneum, gut)',
            quality: 'best',
            scope: NURSE_OR_DOCTOR,
            feedback: 'For most hospitalized adults, including those in intensive care, the 2023 AABB guideline supports a restrictive threshold of about 7 g/dL, and he is now below it. One unit at a time with a recheck avoids over-transfusion. A fall this large after visible bleeding has stopped can mean hidden bleeding, which needs looking for.',
          },
          {
            text: 'Transfuse red cells to bring his hemoglobin back above 10 g/dL so that he can carry more oxygen during sepsis',
            quality: 'poor',
            feedback: 'In trials of septic and critically ill patients, aiming for a higher hemoglobin did not improve outcomes, and each extra unit adds risks such as fluid overload and lung injury. A restrictive target serves him as well with less exposure to blood.',
          },
          {
            text: 'Do not transfuse; recheck the hemoglobin in the morning, as the fall may be dilution from the fluids and products',
            quality: 'acceptable',
            feedback: 'Some of the fall may be dilution, and holding off is reasonable for a stable patient above the threshold. He is now below about 7 g/dL with a large drop, though, so transfusion is indicated and a source of bleeding should be sought rather than assumed away.',
          },
          {
            text: 'Give [[drug.erythropoiesis-stimulating-agents|an erythropoiesis-stimulating agent]] instead of transfusion to avoid blood products',
            quality: 'poor',
            feedback: 'These drugs take days to weeks to raise the hemoglobin and do not treat an acute fall. They are not used to manage acute anemia in critical illness and may add to clot risk.',
          },
        ],
        after: 'After one unit his hemoglobin is 7.7 g/dL. A CT scan shows no hidden bleeding, and over the next days it stays stable.',
      },
      {
        id: 'recovery',
        situation: [
          'Day five: the pneumonia is responding, the norepinephrine has stopped, and there has been no bleeding for over 48 hours.',
          'Platelets are 112 ×10³/µL, the INR is 1.3 and the fibrinogen is back within the interval. He is still sedated, ventilated and immobile, with calf compression devices only.',
        ],
        vitals: { hr: 92, bp: '128/70', rr: 18, spo2: 97, on: 'mechanical ventilation, 35% oxygen', temp: 37.4 },
        question: 'What do you do about prevention of venous thrombosis?',
        options: [
          {
            text: 'Keep using compression devices alone until he is walking, because he has had DIC',
            quality: 'poor',
            feedback: 'He is at high risk of [[cond.deep-vein-thrombosis|venous thrombosis]]: critically ill, immobile, ventilated and recovering from sepsis. The bleeding has stopped and his counts are recovering, so there is no longer a reason to withhold drug prophylaxis. Holding it for weeks leaves him exposed.',
          },
          {
            text: 'Restart drug [[proc.vte-prophylaxis|thromboprophylaxis]] at a prophylactic dose per local protocol, keep the compression devices, and keep monitoring the platelet count',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Once bleeding has stopped and the coagulopathy is resolving, the balance swings back towards preventing clots, which DIC itself makes more likely. Monitoring the platelet count continues, since a new fall after day five would also raise the question of [[cond.heparin-induced-thrombocytopenia|heparin-induced thrombocytopenia]].',
          },
          {
            text: 'Start a treatment-dose anticoagulant because DIC causes clots',
            quality: 'harmful',
            feedback: 'There is no clot to treat, and he bled from several sites only days ago. Treatment doses are used when a thrombosis is present, not for prevention; a prophylactic dose gives protection with far less bleeding risk.',
          },
          {
            text: 'Ask the hematology team to advise on prophylaxis before restarting it',
            quality: 'acceptable',
            feedback: 'Asking for advice is reasonable after a significant coagulopathy, and some units would. The decision is a routine one now that bleeding has stopped and the counts are recovering, so it should not wait days for an answer.',
          },
        ],
        after: 'Prophylaxis restarts. He is extubated three days later and leaves intensive care the following week.',
      },
    ],
    debrief: {
      diagnosis: 'Overt [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]] complicating [[cond.septic-shock|septic shock]] from [[cond.pneumonia|pneumonia]].',
      points: [
        'A falling platelet count with prolonged clotting times, a low fibrinogen and a very high D-dimer in a septic patient suggests DIC; the ISTH score uses these tests to confirm it and follow it.',
        'The most important treatment is control of the cause: effective antibiotics, source control and support of the circulation ([[proc.sepsis-bundle]]).',
        'Blood products are given for bleeding or before procedures, each matched to a deficit: platelets, cryoprecipitate for fibrinogen, plasma for clotting factors. They are not given to normalize numbers.',
        'Use a restrictive red cell threshold (about 7 g/dL for most hospitalized adults), one unit at a time, and look for hidden bleeding after a large fall.',
        'Restart drug thromboprophylaxis once bleeding has stopped; DIC also raises the risk of clots.',
      ],
      pitfalls: [
        'Labeling every low platelet count in a patient on heparin as heparin-induced thrombocytopenia.',
        'Giving tranexamic acid in sepsis-associated DIC.',
        'Transfusing plasma and platelets to correct numbers in a patient who is not bleeding and needs no procedure.',
        'Forgetting thromboprophylaxis once the coagulopathy has resolved.',
      ],
    },
    refs: [
      'cond.disseminated-intravascular-coagulation', 'cond.septic-shock', 'cond.sepsis', 'proc.sepsis-bundle', 'find.prolonged-clotting-times', 'panel.coagulation',
      'lab.fibrinogen', 'lab.d-dimer', 'lab.platelet-count', 'drug.platelet-concentrate', 'drug.plasma-and-cryoprecipitate', 'drug.packed-red-blood-cells',
      'cond.heparin-induced-thrombocytopenia', 'proc.vte-prophylaxis', 'phys.coagulation-cascade', 'phys.fibrinolysis', 'tool.coagulation-cascade-lab',
    ],
    sources: ['src.dic-isth-2001', 'src.ssc-2021', 'src.rbc-transfusion-aabb-2023', 'src.platelet-transfusion-aabb-2025', 'src.hit-ash-2018'],
    review: 'draft',
  },

  // ───────────────────────── 10. A hemolysed sample ─────────────────────────
  {
    id: 'hematology-labs.case.hemolyzed-sample',
    system: 'hematology-labs',
    title: 'An unexpectedly high potassium in a well patient',
    teaser: 'The laboratory calls about a routine blood test from a man who feels fine',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 1,
    patient: [
      '54-year-old man, a delivery driver, seen in a primary care clinic this morning for a routine check of his blood pressure treatment.',
      'History: high blood pressure. Kidney function was normal a year ago.',
      'Medicines: lisinopril, started eight months ago. No potassium supplements.',
      'The sample: a trainee took it after two failed attempts, with a narrow needle, the tourniquet on for several minutes while he clenched and pumped his fist. The tubes sat in the clinic until the afternoon courier.',
    ],
    stages: [
      {
        id: 'phone-call',
        situation: [
          'At 4 pm the laboratory phones the clinic with a [[proc.critical-result-communication|critical result]]: potassium 6.9 mmol/L. The report carries a comment that the sample is markedly hemolysed.',
          'The patient has gone home. On the phone he says he feels completely well: no palpitations, no weakness, no breathlessness.',
        ],
        results: [
          { id: 'lab.potassium', label: 'Potassium', value: '6.9 mmol/L', note: 'critical; sample markedly hemolysed' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '0.9 mg/dL', note: 'unchanged from last year' },
          { id: 'lab.ldh', label: 'LDH', value: 'raised', note: 'also released from broken red cells' },
        ],
        question: 'What do you do?',
        options: [
          {
            text: 'Ignore it: the sample was hemolysed, so the result is wrong',
            quality: 'poor',
            feedback: 'Hemolysis makes the result unreliable, not necessarily wrong. He takes lisinopril, which can raise potassium, so a true [[hyperkalemia]] hidden behind a hemolysed sample is possible. An unreliable critical result is repeated, not discarded.',
          },
          {
            text: 'Ask him to come back today for a carefully taken repeat sample and an ECG, and document the call and the plan',
            quality: 'best',
            feedback: 'He is well and his kidney function is normal, so true severe [[hyperkalemia]] is unlikely but not excluded. A repeat sample taken properly, and an ECG to look for the changes of a high potassium, settle the question quickly and safely. Documenting the call closes the loop that [[proc.critical-result-communication|critical result communication]] requires.',
          },
          {
            text: 'Tell him to stop his lisinopril and repeat the test next week',
            quality: 'acceptable',
            feedback: 'Pausing a drug that can raise potassium is cautious, but it may be unnecessary, and a week is too long to leave a critical result unconfirmed. If the potassium really is 6.9 mmol/L he needs an ECG and treatment today.',
          },
          {
            text: 'Send him to the emergency department for intravenous [[calcium-chloride|calcium]] and [[insulin-dextrose|insulin with glucose]] based on this result',
            quality: 'harmful',
            feedback: 'Emergency treatment of potassium has its own risks, including low blood glucose from the insulin. Giving it on the strength of a hemolysed sample in a well patient, without a repeat or an ECG, risks treating a number that is not real. Confirm first; if he were unwell or the ECG were abnormal, the threshold to treat would be very different.',
          },
        ],
        after: 'He agrees to come back to the clinic within the hour.',
      },
      {
        id: 'repeat-sample',
        situation: [
          'You are about to take the repeat sample yourself. His veins are small and he is nervous after the morning.',
          'The request includes a serum chemistry tube and a full blood count tube.',
        ],
        vitals: { hr: 76, bp: '138/84', rr: 14, spo2: 98, on: 'room air', gcs: 15 },
        question: 'How do you take the sample to avoid a spurious result?',
        options: [
          {
            text: 'Leave the tourniquet on while you hunt for a vein, ask him to pump his fist, then fill the full blood count tube first',
            quality: 'harmful',
            feedback: 'Fist pumping and a long tourniquet time push potassium out of muscle cells and raise the measured value. Filling the EDTA (full blood count) tube first can carry over potassium EDTA into the chemistry tube, giving a falsely very high potassium and a falsely low calcium. This repeats every error of the first sample.',
          },
          {
            text: '[[proc.venipuncture|Venipuncture]] with a suitable needle, tourniquet released within about a minute, no fist pumping, tubes in the correct [[proc.order-of-draw|order of draw]], gently inverted, and sent to the laboratory promptly',
            quality: 'best',
            feedback: 'Each step removes a cause of spurious potassium: short tourniquet time and a relaxed hand, a needle that does not shear the cells, the chemistry tube filled before the EDTA tube, gentle mixing rather than shaking, and quick delivery. Samples left for hours, or kept in the cold before separation, also leak potassium from the cells.',
          },
          {
            text: 'Take the sample from the back of the hand with a small butterfly needle, pulling hard on a syringe to speed it up, then squirt it into the tubes through the needle',
            quality: 'poor',
            feedback: 'Small veins are reasonable, but strong suction through a narrow needle and forcing blood back through it break red cells, which is exactly what you are trying to avoid. Let the vacuum tube fill at its own rate or draw gently.',
          },
          {
            text: 'Measure potassium on a blood gas analyzer with a whole-blood sample for a quick answer, and send the laboratory sample as well',
            quality: 'acceptable',
            feedback: 'A [[proc.point-of-care-testing|point-of-care]] whole-blood potassium is fast and useful when the result is urgent. Most blood gas analyzers cannot detect hemolysis in whole blood, though, so a careful draw still matters. Sending the laboratory sample as well gives a check with a hemolysis index.',
          },
        ],
        after: 'The repeat sample goes straight to the laboratory, and you record an ECG while you wait.',
      },
      {
        id: 'results',
        situation: [
          'The ECG is normal, with no peaked T waves or broad QRS complexes.',
          'The laboratory reports the repeat sample within the hour.',
        ],
        vitals: { hr: 74, bp: '136/82', rr: 14, spo2: 98, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.potassium', label: 'Potassium', value: '4.6 mmol/L', note: 'no hemolysis detected' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '0.9 mg/dL' },
          { id: 'lab.platelet-count', label: 'Platelet count', value: '248 ×10³/µL' },
          { id: 'lab.wbc-count', label: 'White cell count', value: '7.1 ×10³/µL' },
        ],
        question: 'What do you do now?',
        options: [
          {
            text: 'Stop his lisinopril anyway in case the potassium rises again',
            quality: 'poor',
            feedback: 'His true potassium is normal, so there is no reason to stop a drug that is controlling his blood pressure. Changing treatment because of a spurious result is one of the harms a hemolysed sample can cause.',
          },
          {
            text: 'Accept the repeat result, record the first as spurious from hemolysis, tell him the outcome, and feed back on the sampling problems so they are not repeated',
            quality: 'best',
            feedback: 'The repeat was taken properly, shows no hemolysis and fits a normal ECG and normal kidney function. Normal platelet and white cell counts also exclude pseudohyperkalemia from very high cell counts ([[find.thrombocytosis]]). Recording why the first result was wrong prevents someone acting on it later, and feedback fixes the cause.',
          },
          {
            text: 'Repeat the potassium again tomorrow to be certain',
            quality: 'acceptable',
            feedback: 'A third test is not harmful, but it adds little: the second sample was good quality and agrees with everything else. Usual monitoring for a patient on lisinopril is enough.',
          },
          {
            text: 'Give a dose of a [[drug.potassium-binders|potassium binder]] to bring the level down a little further as a precaution',
            quality: 'harmful',
            feedback: 'His potassium is normal. Lowering it further without a reason risks [[cond.hypokalemia|low potassium]], which can itself cause arrhythmias. Treat the patient and a reliable result, not the earlier spurious one.',
          },
        ],
        after: 'You explain to him what happened and he goes home. The clinic adds sampling technique to the next staff teaching session.',
      },
      {
        id: 'second-pattern',
        situation: [
          'A week later, another well patient at the same clinic has a sample reported with potassium 9.2 mmol/L and total calcium 3.9 mg/dL. The sample is not hemolysed.',
          'The patient is chatting in the waiting room with normal observations. The sample was taken by drawing blood into a syringe and then filling the tubes, starting with the purple-top (EDTA) tube.',
        ],
        vitals: { hr: 72, bp: '128/78', rr: 14, spo2: 99, on: 'room air', gcs: 15 },
        results: [
          { id: 'lab.potassium', label: 'Potassium', value: '9.2 mmol/L', note: 'critical; no hemolysis' },
          { id: 'lab.calcium', label: 'Total calcium', value: '3.9 mg/dL', note: 'critically low' },
        ],
        question: 'What is the most likely explanation, and what do you do?',
        options: [
          {
            text: 'The sample is not hemolysed, so the result must be real: call an ambulance for emergency treatment of both the potassium and the calcium',
            quality: 'poor',
            feedback: 'A potassium of 9.2 mmol/L and a calcium this low in a patient who is chatting with normal observations would be very unusual, and hemolysis is not the only cause of a spurious result. Check the patient and the ECG, and think about contamination before treating.',
          },
          {
            text: 'Suspect contamination of the sample with potassium EDTA from the [[dev.blood-collection-tubes|EDTA tube]]: check the patient and an ECG, then repeat the sample with the correct order of draw',
            quality: 'best',
            feedback: 'EDTA tubes contain a potassium salt of EDTA, and EDTA binds calcium. Carry-over into the chemistry tube gives this signature: a very high potassium with a very low calcium in a well patient. A quick ECG and a check of the patient cover the small chance it is real, and a properly taken repeat confirms it. Many laboratories also measure EDTA or flag the pattern.',
          },
          {
            text: 'Ask the laboratory to rerun the same sample on another analyzer',
            quality: 'acceptable',
            feedback: 'Rerunning excludes an analyzer fault, which is reasonable, but the problem is in the tube, so the same sample will give the same answer. A fresh sample taken correctly is what resolves it.',
          },
          {
            text: 'Report it as a laboratory error and take no further action',
            quality: 'poor',
            feedback: 'The error happened at the collection, not in the laboratory, and a critical result still needs a documented response: confirm the patient is well, repeat the sample and correct the cause. Blaming the laboratory without checking leaves the patient and the process unaddressed.',
          },
        ],
        after: 'The ECG is normal, and the repeat sample, taken with the chemistry tube first, shows a normal potassium and calcium.',
      },
    ],
    debrief: {
      diagnosis: '[[find.spurious-results|Spurious results]]: pseudohyperkalemia from a hemolysed sample (poor sampling technique and delayed delivery), then a potassium EDTA contamination pattern from the wrong order of draw.',
      points: [
        'A result that does not fit the patient is checked before it is acted on: is the patient well, is the ECG normal, and how was the sample taken?',
        'Hemolysis releases potassium and LDH from red cells; a long tourniquet time, fist pumping, narrow needles, forceful syringe use and delays before separation all raise the measured potassium.',
        'A very high potassium with a very low calcium in a well patient suggests EDTA contamination; follow the [[proc.order-of-draw|order of draw]] and fill chemistry tubes before EDTA tubes.',
        'An unreliable critical result is repeated urgently with good technique, never simply ignored or blindly treated ([[proc.critical-result-communication]]).',
        'Very high platelet or white cell counts can also cause a falsely high potassium in serum; check the blood count.',
      ],
      pitfalls: [
        'Giving emergency potassium-lowering treatment for a hemolysed result in a well patient with a normal ECG.',
        'Dismissing a hemolysed critical result when the patient takes a drug that can raise potassium.',
        'Changing long-term treatment because of a spurious result.',
        'Assuming that a sample without hemolysis cannot be contaminated.',
      ],
    },
    refs: [
      'find.spurious-results', 'lab.potassium', 'lab.calcium', 'hyperkalemia', 'proc.venipuncture', 'proc.order-of-draw', 'dev.blood-collection-tubes',
      'proc.critical-result-communication', 'proc.point-of-care-testing', 'phys.reference-intervals', 'tool.ecg-12-lead', 'tool.lab-explorer',
    ],
    sources: ['src.venous-sampling-eflm-2018', 'src.tietz', 'src.hyperkalemia-kdigo-2020'],
    review: 'draft',
  },
];

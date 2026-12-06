import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Renal cases, part B: five simulated patients (planned cases 6–10). Patients are synthetic and every value is a
 * teaching value. Each case follows its canonical condition page.
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const ORDERED_TREATMENT: PlatformRole[] = ['er-nurse', 'er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 6. Thiazide hyponatremia with a seizure and overcorrection ─────────────────────────
  {
    id: 'renal.case.hyponatremia-confusion',
    system: 'renal',
    title: 'Confusion with a low sodium',
    teaser: 'A 72-year-old who has been "not herself" for three days',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 3,
    patient: [
      '72-year-old woman brought to the emergency department by her daughter. She lives alone and is normally independent and sharp.',
      'History: high blood pressure. No diabetes, no liver, heart or kidney disease, no seizures. She drinks no alcohol.',
      'Medicines: a [[drug.thiazide-diuretics|thiazide diuretic]] started three weeks ago for blood pressure. Nothing else.',
      'Allergies: none known.',
      'This episode: three days of nausea, headache and unsteadiness. Today she could not remember her daughter\'s visit yesterday. She has been drinking "plenty of water and tea" because she felt unwell, and eating very little.',
    ],
    stages: [
      {
        id: 'arrival',
        situation: [
          'She is awake but slow to answer, gets the month wrong and repeats the same question. She walks with a wide, unsteady gait.',
          'Her face and limbs move equally and her speech is clear. Her mouth is moist, her neck veins are not distended and she has no [[find.edema|ankle swelling]].',
          'Her daughter asks whether this is "a urine infection, like last time".',
        ],
        vitals: { hr: 78, bp: '136/78', rr: 16, spo2: 97, on: 'room air', temp: 36.7, gcs: 14, other: ['Confused about time', 'No drop in blood pressure on standing'] },
        question: 'What do you do first?',
        options: [
          {
            text: 'Check a fingerstick [[lab.glucose|glucose]], do a brief neurological examination, list every medicine and when it was started, send a basic metabolic panel ([[panel.bmp]]) and keep her from walking alone',
            quality: 'best',
            feedback: 'New confusion ([[find.altered-mental-status|altered mental status]]) has many causes, and the fast, treatable ones are checked first: glucose at the bedside, then electrolytes. A medicine started three weeks ago is a strong clue, because thiazides are a common cause of [[cond.hyponatremia|low sodium]] in older adults. She is unsteady, so preventing a fall is part of the first assessment.',
          },
          {
            text: 'Run a stroke scale and ask for a brain scan, with blood tests sent at the same time',
            quality: 'acceptable',
            feedback: 'Considering [[cond.ischemic-stroke|stroke]] is reasonable in a 72-year-old with new confusion, and the bloods are not delayed. Her examination shows no one-sided weakness or speech problem and the illness built up over days, which points to a whole-brain (metabolic or toxic) cause. The glucose and the sodium are likely to answer the question before the scan does.',
          },
          {
            text: 'Dip her urine and, if it shows white cells, treat a urinary infection and let her go home',
            quality: 'poor',
            feedback: 'A positive dipstick is common in older women without infection, and she has no fever, [[find.dysuria|burning]] or urgency. Blaming confusion on the urine closes the search too early and leaves the real cause untreated. A [[cond.urinary-tract-infection|urinary infection]] is diagnosed from symptoms plus testing, not from a dipstick alone.',
          },
          {
            text: 'Assume she is dehydrated from the nausea, encourage her to drink two liters of water over the afternoon and reassess later',
            quality: 'harmful',
            feedback: 'Nothing on examination suggests [[find.hypovolemia|volume depletion]]. If her sodium is low, plain water adds free water that her kidneys cannot get rid of while the thiazide is acting, so the sodium falls further and the brain swells more. Water is not a harmless default in a confused patient whose electrolytes are unknown.',
          },
        ],
        after: 'Her fingerstick glucose is normal. Blood is sent, she is placed on a monitored stretcher with the rails up, and the results return within the hour.',
      },
      {
        id: 'classify',
        situation: [
          'The laboratory telephones a critical result: sodium 116 mEq/L.',
          'She is unchanged: confused, nauseated, no seizure. On repeat examination she still looks neither dry nor overloaded.',
          'A colleague says, "Low sodium, so she needs salt. Let\'s hang a couple of liters of normal saline."',
        ],
        vitals: { hr: 80, bp: '134/76', rr: 16, spo2: 97, on: 'room air', gcs: 14 },
        results: [
          { id: 'lab.sodium', label: 'Sodium', value: '116 mEq/L', note: 'severely low' },
          { id: 'lab.potassium', label: 'Potassium', value: '3.1 mEq/L', note: 'low' },
          { id: 'lab.glucose', label: 'Glucose', value: '104 mg/dL' },
          { id: 'lab.bun', label: 'Urea nitrogen (BUN)', value: '9 mg/dL' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '0.7 mg/dL' },
        ],
        question: 'How do you work out what kind of hyponatremia this is?',
        options: [
          {
            text: 'Start two liters of 0.9% saline now and recheck the sodium tomorrow morning',
            quality: 'poor',
            scope: ORDERED_TREATMENT,
            feedback: 'Saline is the right fluid only when the body is short of volume, and she does not look volume depleted. Given without a diagnosis it can do either harm: too little effect if she is retaining water, or a sudden, uncontrolled rise once the kidneys start to pass dilute urine. No sodium check until morning means nobody would see either happen.',
          },
          {
            text: 'Restrict her fluids and stop the thiazide, and send the urine tests if the sodium has not improved by tomorrow',
            quality: 'acceptable',
            feedback: 'Stopping the thiazide and avoiding extra water are both sound. Urine tests are most useful before treatment changes the urine, so sending them late throws away information. A sodium this low with confusion also needs repeat measurements within hours, not the next day.',
          },
          {
            text: 'Confirm that the blood is truly dilute with a serum [[lab.osmolality|osmolality]], judge her volume status at the bedside, send [[lab.urine-osmolality|urine osmolality]] and [[lab.urine-electrolytes|urine sodium]] before any treatment, stop the thiazide and repeat the sodium in a few hours',
            quality: 'best',
            feedback: 'Hyponatremia is classified in three steps. First tonicity: a low serum osmolality with a normal glucose confirms hypotonic hyponatremia, see [[phys.osmolality-and-tonicity]]. Second volume, from [[proc.volume-status-assessment|bedside assessment]]. Third the urine: concentrated urine shows the kidneys are holding water when they should be dumping it. The thiazide is stopped because it blocks urine dilution in the [[anat.distal-tubule|distal tubule]].',
          },
          {
            text: 'Treat the result as a laboratory error, because she is awake and talking, and repeat it with the routine morning bloods',
            quality: 'harmful',
            feedback: 'Her confusion, nausea, headache and unsteady gait are exactly what a sodium of 116 mEq/L produces, so the result fits the patient. Waiting until morning leaves swelling brain cells untreated and unmonitored overnight. A surprising result is repeated at once, not ignored; here it is not even surprising.',
          },
        ],
        after: 'The thiazide is stopped and the extra tests are sent. Serum osmolality is 244 mOsm/kg (low), urine osmolality 420 mOsm/kg (concentrated) and urine sodium 48 mEq/L: hypotonic hyponatremia with urine that should be dilute and is not.',
      },
      {
        id: 'seizure',
        situation: [
          'While waiting for a bed she vomits, then becomes rigid and has a generalized convulsion lasting about a minute.',
          'Afterwards she is drowsy and opens her eyes only to voice. A colleague is supporting her airway and giving oxygen.',
          'The repeat sodium, taken just before the convulsion, is 115 mEq/L.',
        ],
        vitals: { hr: 104, bp: '152/88', rr: 20, spo2: 95, on: 'oxygen by face mask', gcs: 10, other: ['Glucose 110 mg/dL', 'Drowsy after a one-minute convulsion'] },
        question: 'What is the treatment now?',
        options: [
          {
            text: 'Protect her airway and give a benzodiazepine such as [[midazolam]] per the seizure protocol if she convulses again, while a senior clinician is called',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Airway care and a ready benzodiazepine are correct for any [[cond.seizure|seizure]], and calling for help is right. They do not treat the cause: her brain is swollen because the blood is too dilute, and convulsions from low sodium tend to recur until the sodium rises. Ask for hypertonic saline in the same breath.',
          },
          {
            text: 'Give a small bolus of 3% [[drug.hypertonic-saline|hypertonic saline]] now (volume and rate per local protocol), protect her airway, and recheck the sodium soon after the bolus',
            quality: 'best',
            scope: ORDERED_TREATMENT,
            feedback: 'A seizure, vomiting and falling consciousness mean severe symptoms from brain swelling: an emergency whatever the cause of the low sodium. A small bolus of hypertonic saline pulls water out of brain cells within minutes, and a rise of only about 5 mEq/L is usually enough to stop the symptoms. The aim is that small early rise, not a normal sodium, so the level is rechecked after each bolus.',
          },
          {
            text: 'Send her for a brain scan before any treatment, to rule out a bleed as the cause of the seizure',
            quality: 'poor',
            feedback: 'The cause is already measured: a sodium of 115 mEq/L explains the seizure. Moving her to the scanner, drowsy and untreated, delays the one treatment that reduces the swelling. Imaging can follow once she is treated and stable if anything remains unexplained.',
          },
          {
            text: 'Run hypertonic saline as a continuous infusion overnight, aiming for a normal sodium of 135 mEq/L by morning',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Her brain has adapted to low sodium over days by giving up solutes. Raising the sodium by about 20 mEq/L in a night shrinks those adapted cells and can cause osmotic demyelination, a delayed and sometimes permanent brain injury. Commonly quoted limits are a rise of about 8 to 10 mEq/L in 24 hours, lower in high-risk patients; guidelines differ on the exact figure.',
          },
        ],
        after: 'After one bolus she has no further convulsions and wakes over the next half hour. The sodium is 120 mEq/L. She is admitted to a monitored bed with the thiazide stopped and potassium replacement prescribed.',
      },
      {
        id: 'overcorrection',
        situation: [
          'Ten hours after the bolus she is alert, oriented and asking for breakfast.',
          'The nurse reports that she has passed 1.4 liters of pale, watery urine in the last four hours. No more hypertonic saline has been given.',
          'The latest sodium is 127 mEq/L: a rise of 11 mEq/L from the starting value of 116, in about eleven hours.',
        ],
        vitals: { hr: 76, bp: '128/74', rr: 14, spo2: 98, on: 'room air', gcs: 15, other: ['Urine output about 350 mL per hour', 'Urine osmolality 88 mOsm/kg (very dilute)'] },
        results: [
          { id: 'lab.sodium', label: 'Sodium', value: '127 mEq/L', note: '116 → 120 → 127 mEq/L' },
          { id: 'lab.potassium', label: 'Potassium', value: '3.6 mEq/L', note: 'after replacement' },
          { id: 'lab.urine-osmolality', label: 'Urine osmolality', value: '88 mOsm/kg', note: 'was 420 mOsm/kg on arrival' },
        ],
        question: 'She looks much better. What does this picture mean, and what do you do?',
        options: [
          {
            text: 'Give another bolus of hypertonic saline to finish the job, since she responded so well to the first',
            quality: 'harmful',
            scope: ORDERED_TREATMENT,
            feedback: 'Hypertonic saline was for the seizure, and that emergency is over. Her sodium is already rising faster than the limit without any help; adding more pushes an adapted brain further toward osmotic demyelination. A patient who feels well gives no protection: the injury shows itself days later.',
          },
          {
            text: 'Record the result as good progress and recheck the sodium with tomorrow\'s morning bloods',
            quality: 'poor',
            feedback: 'The number looks better, but the rate is the problem: 11 mEq/L in eleven hours already exceeds the usual daily limit, and she is still pouring out dilute urine. By morning the sodium could be far higher. Rapid correction is a complication to act on, not a success to file.',
          },
          {
            text: 'Measure the sodium every few hours and the urine output hourly, hold the potassium replacement for now and tell the team at the next ward round',
            quality: 'acceptable',
            feedback: 'Close measurement is right, and you have noticed that [[drug.potassium-chloride|potassium replacement]] also raises the sodium. The gap is timing: the limit has already been passed, so a senior decision is needed now, not at the next round. Monitoring shows an overcorrection but does not stop it.',
          },
          {
            text: 'Recognize overcorrection from a water diuresis and call the senior clinician now: stop everything that raises the sodium, check the sodium every two hours or so, chart urine output hourly, and expect a decision to slow or reverse the rise',
            quality: 'best',
            feedback: 'Once the thiazide wore off, her kidneys began to pass large volumes of dilute urine, losing water and driving the sodium up on its own, see [[phys.water-balance]]. This is the usual way overcorrection happens. A senior clinician may replace the water being lost with a sodium-free fluid or give [[drug.desmopressin|desmopressin]] to stop the diuresis, and may bring the sodium back down. Her low potassium on arrival put her at higher risk of demyelination.',
          },
        ],
        after: 'The senior clinician replaces her urinary water losses and gives desmopressin. The sodium settles at 124 mEq/L and then climbs slowly over the next three days. She goes home on a different blood pressure medicine, with the thiazide recorded as the cause.',
      },
    ],
    debrief: {
      diagnosis: 'Severe hypotonic [[cond.hyponatremia|hyponatremia]] caused by a [[drug.thiazide-diuretics|thiazide diuretic]] with high water intake and low food intake, complicated by a seizure and then by overcorrection during a water diuresis.',
      points: [
        'New confusion gets a bedside [[lab.glucose|glucose]], electrolytes and a medicine history; a drug started in the last few weeks is a prime suspect.',
        'Classify before treating: tonicity (serum [[lab.osmolality|osmolality]] and glucose), then volume at the bedside, then [[lab.urine-osmolality|urine osmolality]] and [[lab.urine-electrolytes|urine sodium]], sent before fluids change them. Practice in [[tool.fluid-sodium-lab]].',
        'Severe symptoms (seizure, vomiting, falling consciousness) are treated with small boluses of [[drug.hypertonic-saline|hypertonic saline]] per protocol, aiming for a rise of only about 5 mEq/L.',
        'Low sodium that developed over days must be corrected slowly. Commonly quoted limits are about 8 to 10 mEq/L in 24 hours, lower in high-risk patients; guidelines differ.',
        'Removing the cause (stopping a thiazide, treating volume depletion) can trigger a brisk dilute diuresis and an overshoot. Hourly urine output and frequent sodium checks are how it is caught.',
        'Replacing [[lab.potassium|potassium]] raises the sodium too, and low potassium is a risk factor for osmotic demyelination.',
      ],
      pitfalls: [
        'Blaming confusion in an older adult on a positive urine dipstick.',
        'Giving liters of saline, or encouraging water, before the type of hyponatremia is known.',
        'Aiming for a normal sodium instead of a small, safe rise.',
        'Treating a rapidly improving number and a patient who feels well as proof that all is going well.',
      ],
    },
    refs: [
      'cond.hyponatremia', 'drug.thiazide-diuretics', 'drug.hypertonic-saline', 'drug.desmopressin', 'cond.seizure', 'cond.siadh',
      'phys.osmolality-and-tonicity', 'phys.water-balance', 'proc.volume-status-assessment', 'lab.sodium', 'lab.osmolality', 'lab.urine-osmolality',
      'lab.urine-electrolytes', 'lab.potassium', 'find.altered-mental-status', 'tool.fluid-sodium-lab',
    ],
    sources: ['src.hyponatremia-2014', 'src.tietz', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 7. Chronic kidney disease in clinic ─────────────────────────
  {
    id: 'renal.case.ckd-clinic',
    system: 'renal',
    title: 'Routine review with a falling eGFR',
    teaser: 'A 58-year-old who feels fine and wonders why he was called in',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '58-year-old man, a delivery driver, called to a primary care clinic after routine blood tests.',
      'History: type 2 diabetes for 11 years, high blood pressure for 8 years, osteoarthritis of both knees. He has never been told he has kidney disease.',
      'Medicines: metformin, amlodipine, and ibuprofen from the pharmacy "most days" for his knees.',
      'Allergies: none known. He does not smoke.',
      'Today: no symptoms. He passes urine normally, has no swelling and is not short of breath.',
    ],
    stages: [
      {
        id: 'first-look',
        situation: [
          'His creatinine today is 1.8 mg/dL, giving an [[lab.egfr|estimated glomerular filtration rate (eGFR)]] of 43 mL/min/1.73 m².',
          'Looking back through the record: 18 months ago the creatinine was 1.5 mg/dL (eGFR 54), and five months ago 1.7 mg/dL (eGFR 46). No urine test has been sent in the last three years.',
          'He says, "I feel fine. Is something wrong with my kidneys?"',
        ],
        vitals: { hr: 74, bp: '152/88', rr: 14, spo2: 98, on: 'room air', other: ['Body mass index 31 kg/m²', 'No ankle swelling'] },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.8 mg/dL', note: '1.5 mg/dL 18 months ago' },
          { id: 'lab.egfr', label: 'eGFR', value: '43 mL/min/1.73 m²', note: '54 → 46 → 43 over 18 months' },
          { id: 'lab.hba1c', label: 'HbA1c', value: '7.9%' },
          { id: 'lab.potassium', label: 'Potassium', value: '4.6 mEq/L' },
        ],
        question: 'What is needed to say whether he has chronic kidney disease, and how severe it is?',
        options: [
          {
            text: 'Repeat the creatinine in three months; nothing can be concluded until then',
            quality: 'poor',
            feedback: 'The record already answers the time question: the eGFR has been below 60 for well over three months, which is the duration that defines [[cond.chronic-kidney-disease|chronic kidney disease]]. What is missing is the second half of staging, the urine albumin. Waiting three more months adds nothing and delays treatment that slows the decline.',
          },
          {
            text: 'Send a [[lab.uacr|urine albumin-to-creatinine ratio]] and a [[lab.urinalysis|urinalysis]], confirm the blood pressure with repeat and home readings, and go through every medicine he takes, including those bought without a prescription',
            quality: 'best',
            feedback: 'Chronic kidney disease is staged by two measures, not one: the eGFR (how much filtering is left) and albumin in the urine (how leaky the filters are). Albuminuria predicts progression and heart disease independently of the eGFR, see [[find.proteinuria]]. The urinalysis looks for blood, which would suggest another diagnosis. The medicine review matters because he takes a drug that harms kidneys.',
          },
          {
            text: 'Order a [[proc.renal-ultrasound|kidney ultrasound]] today and refer him to a kidney specialist, leaving the other tests to the specialist',
            quality: 'acceptable',
            feedback: 'Imaging is a reasonable part of the first assessment, since it shows kidney size, [[cond.obstructive-uropathy|obstruction]] and cysts, and referral may well follow. Without a urine albumin result the stage, the risk and even the urgency of referral are unknown. The urine test is cheap, quick and should come first.',
          },
          {
            text: 'Reassure him that a creatinine of 1.8 mg/dL is common at his age and review him in a year',
            quality: 'harmful',
            feedback: 'An eGFR of 43 at 58 years is not normal aging, and it has fallen by about 11 points in 18 months. A year with uncontrolled blood pressure, daily ibuprofen and unmeasured albuminuria is a year of avoidable kidney loss. Chronic kidney disease is silent until late; "feels fine" is the usual presentation.',
          },
        ],
        after: 'He gives a urine sample before leaving and borrows a home blood pressure monitor. He returns two weeks later with his readings.',
      },
      {
        id: 'staging',
        situation: [
          'The urine albumin-to-creatinine ratio is 420 mg/g, confirmed on a second early-morning sample. The urinalysis shows protein but no blood.',
          'His home blood pressure readings average 148/86 mmHg.',
          'He asks what the numbers mean and what he can do about them.',
        ],
        vitals: { hr: 72, bp: '150/86', rr: 14, spo2: 98, on: 'room air', other: ['Home average 148/86 mmHg'] },
        results: [
          { id: 'lab.uacr', label: 'Urine albumin-to-creatinine ratio', value: '420 mg/g', note: 'severely increased (category A3, above 300 mg/g)' },
          { id: 'lab.egfr', label: 'eGFR', value: '43 mL/min/1.73 m²', note: 'category G3b (30 to 44)' },
          { id: 'lab.urinalysis', label: 'Urinalysis', value: 'Protein 2+, blood negative, glucose 1+' },
        ],
        question: 'How do you stage him, and what treatment changes the course of the disease?',
        options: [
          {
            text: 'Stage it as G3b A3, most likely [[cond.diabetic-kidney-disease|diabetic kidney disease]]: start an ACE inhibitor such as [[lisinopril]] (or an angiotensin receptor blocker) with a potassium and creatinine check within weeks, plan an SGLT2 inhibitor such as [[empagliflozin]] and a statin, and arrange a kidney specialist referral',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Category G3b with A3 albuminuria is a high-risk combination. Blocking the [[phys.raas|renin-angiotensin system]] lowers both blood pressure and the pressure inside the [[anat.glomerulus|glomerulus]], which reduces albumin leak. SGLT2 inhibitors slow the fall in eGFR in diabetic kidney disease, and a statin addresses his raised heart risk. Severe albuminuria with a falling eGFR is a usual reason for specialist review.',
          },
          {
            text: 'Increase the amlodipine to bring the blood pressure down and recheck in three months',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'Lower blood pressure does protect the kidneys, so this helps. It leaves out the drug classes chosen first when albuminuria is present, because they reduce the albumin leak and slow progression beyond their effect on blood pressure. Amlodipine can stay; it should not be the only change.',
          },
          {
            text: 'Tell him that the kidneys are affected but nothing changes the course, so the plan is to watch the numbers and prepare for [[proc.hemodialysis|dialysis]]',
            quality: 'poor',
            feedback: 'This is wrong and discouraging. Blood pressure control, renin-angiotensin blockade, SGLT2 inhibitors, glucose control and avoiding kidney-toxic drugs all slow progression, and many people at this stage never reach [[cond.end-stage-kidney-disease|kidney failure]]. Most of the risk he carries now is heart disease and stroke, which is also treatable.',
          },
          {
            text: 'Stop his metformin immediately because his kidneys are impaired, and make no other change today',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Metformin is reviewed and its dose adjusted as kidney function falls, per the drug label and local guidance, but an eGFR of 43 does not by itself call for stopping it at once. Removing it with no replacement lets his glucose climb, and nothing here treats the kidney disease. The medicine that should stop today is the ibuprofen.',
          },
        ],
        after: 'He starts lisinopril, with blood tests booked for two weeks. The plan for an SGLT2 inhibitor and a statin is agreed, and the referral is sent.',
      },
      {
        id: 'creatinine-bump',
        situation: [
          'Two weeks after starting lisinopril he returns for his blood results. He feels well and has had no dizziness.',
          'His creatinine has gone from 1.8 to 2.0 mg/dL (eGFR 43 to 38), a rise of about 11%. His potassium is 5.1 mEq/L.',
          'He is worried: "The new tablet has made my kidneys worse. Should I stop it?"',
        ],
        vitals: { hr: 70, bp: '136/80', rr: 14, spo2: 98, on: 'room air' },
        results: [
          { id: 'lab.creatinine', label: 'Creatinine', value: '2.0 mg/dL', note: 'was 1.8 mg/dL: a rise of about 11%' },
          { id: 'lab.egfr', label: 'eGFR', value: '38 mL/min/1.73 m²' },
          { id: 'lab.potassium', label: 'Potassium', value: '5.1 mEq/L', note: 'was 4.6 mEq/L' },
        ],
        question: 'What do you tell him, and what do you do?',
        options: [
          {
            text: 'Stop the lisinopril and record it as an intolerance, because the creatinine has risen',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'This takes away the drug with the best evidence for protecting his kidneys because of an expected effect. The small early rise reflects lower pressure in the glomerulus, which is the mechanism of benefit, not damage. An "intolerance" label would also keep future clinicians from offering the class again.',
          },
          {
            text: 'Send him to the emergency department for urgent treatment of [[hyperkalemia]]',
            quality: 'poor',
            feedback: 'A potassium of 5.1 mEq/L in a well patient is a mild rise that calls for a diet and medicine review and a repeat test, not emergency treatment. Emergency care is for high levels, a rapid rise, symptoms or ECG changes. Over-reacting to a mild value often ends with a protective drug being stopped.',
          },
          {
            text: 'Halve the lisinopril dose as a precaution and recheck the bloods in two weeks',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'This keeps him on the drug and under review, which is far better than stopping. It gives up some benefit without need, though: the changes are within the expected range, and the protective effect on albuminuria depends on dose. Reducing the dose is the fallback if potassium stays high despite other measures.',
          },
          {
            text: 'Explain that a small early rise is expected and continue the lisinopril: recheck creatinine and potassium in one to two weeks, review potassium in his diet and medicines, and make sure the ibuprofen has stopped',
            quality: 'best',
            feedback: 'Renin-angiotensin blockers relax the vessel leaving the glomerulus, so filtration pressure and the eGFR dip a little at the start; see [[phys.renal-autoregulation]]. Kidney guidelines advise continuing unless the creatinine rises by more than 30% within about four weeks, which would prompt a search for volume depletion, an NSAID or [[cond.renal-artery-stenosis|renal artery stenosis]]. A mild potassium rise is managed first by diet and medicine review, with [[drug.potassium-binders|potassium binders]] an option if it persists.',
          },
        ],
        after: 'He continues lisinopril. The repeat creatinine is stable at 2.0 mg/dL and the potassium is 4.8 mEq/L. Then he mentions his knees.',
      },
      {
        id: 'medicines-and-sick-days',
        situation: [
          'He admits he went back to ibuprofen last week because his knees "were killing me", and asks what he is allowed to take.',
          'He also mentions that his whole family had a vomiting illness last month, and asks whether he should do anything different if he catches it.',
          'He has started the SGLT2 inhibitor and remains on lisinopril and metformin.',
        ],
        vitals: { hr: 72, bp: '134/78', rr: 14, spo2: 98, on: 'room air' },
        question: 'What advice protects his kidneys from here?',
        options: [
          {
            text: 'Tell him that occasional ibuprofen is fine as long as he drinks plenty of water with it',
            quality: 'harmful',
            feedback: 'NSAIDs narrow the vessel bringing blood into the glomerulus while his lisinopril widens the vessel leaving it, so together they can drop filtration sharply; a diuretic or dehydration on top makes it worse. In a man with an eGFR of 38 this is a classic route to [[cond.acute-kidney-injury|acute kidney injury]]. Extra water does not cancel the effect.',
          },
          {
            text: 'Advise him to avoid NSAIDs but leave the choice of pain relief and any illness plan to the kidney specialist in three months',
            quality: 'acceptable',
            feedback: 'The key message, no NSAIDs, is given. Without an alternative he is likely to go back to ibuprofen when the pain returns, and a vomiting illness could arrive before the appointment. Practical advice today is what makes the rule workable.',
          },
          {
            text: 'Agree a plan: no NSAIDs, with alternatives for his knees (acetaminophen per the label, topical treatments, physiotherapy, weight loss); written "sick day" advice to contact the clinic early in an illness with vomiting, diarrhea or poor drinking, when some of his medicines may need to be paused; and regular eGFR, urine albumin and blood pressure checks',
            quality: 'best',
            feedback: 'Avoiding kidney-toxic drugs is as much a treatment as the new tablets. During a dehydrating illness, renin-angiotensin blockers, SGLT2 inhibitors, metformin and diuretics can each cause harm, and many services give "sick day" guidance to pause them temporarily; practice varies, so he should know to call. Regular checks of eGFR and [[lab.uacr|urine albumin]] show whether treatment is working. This is [[cond.prerenal-azotemia|prerenal injury]] prevented, not treated.',
          },
          {
            text: 'Advise him to drink at least four liters of water a day to "flush" his kidneys',
            quality: 'poor',
            feedback: 'Forcing large volumes of water does not slow chronic kidney disease, and diseased kidneys are less able to excrete a water load, which risks [[cond.hyponatremia|low sodium]]. Drinking to thirst and avoiding dehydration is the usual advice. The measures that change the course are the ones already in place.',
          },
        ],
        after: 'He leaves with a written medicine list, sick day advice and a physiotherapy referral. At six months his blood pressure is 128/76 mmHg, the urine albumin-to-creatinine ratio has fallen to 190 mg/g and the eGFR is steady at 39.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.chronic-kidney-disease|Chronic kidney disease]] category G3b A3, most likely [[cond.diabetic-kidney-disease|diabetic kidney disease]] with high blood pressure and regular NSAID use contributing.',
      points: [
        'Chronic kidney disease means abnormal kidney function or structure for more than three months, and is staged by both [[lab.egfr|eGFR]] (G1 to G5) and [[lab.uacr|urine albumin]] (A1 to A3). An eGFR alone is half a stage.',
        'It is usually silent. It is found by testing people at risk: diabetes, high blood pressure, heart disease, a family history.',
        'Progression is slowed by blood pressure control, an ACE inhibitor or angiotensin receptor blocker when albuminuria is present, an SGLT2 inhibitor, glucose control and avoiding kidney-toxic drugs.',
        'A small early rise in [[lab.creatinine|creatinine]] after starting a renin-angiotensin blocker is expected. Guidelines advise continuing unless the rise exceeds 30% within about four weeks.',
        'Check [[lab.potassium|potassium]] and creatinine within weeks of starting or increasing these drugs.',
        'Most people with chronic kidney disease are harmed by heart disease and stroke before they reach kidney failure, so heart risk is treated too.',
      ],
      pitfalls: [
        'Staging on the eGFR without ever sending a urine albumin.',
        'Calling a low eGFR "normal for age" in a 58-year-old with diabetes.',
        'Stopping a renin-angiotensin blocker for an expected small rise in creatinine or a mild rise in potassium.',
        'Forgetting medicines bought without a prescription, especially NSAIDs.',
      ],
    },
    refs: [
      'cond.chronic-kidney-disease', 'cond.diabetic-kidney-disease', 'cond.end-stage-kidney-disease', 'cond.acute-kidney-injury', 'lab.egfr', 'lab.uacr',
      'lab.creatinine', 'lab.potassium', 'lab.urinalysis', 'find.proteinuria', 'phys.raas', 'phys.renal-autoregulation', 'phys.glomerular-filtration',
      'lisinopril', 'empagliflozin', 'drug.potassium-binders', 'proc.renal-ultrasound',
    ],
    sources: ['src.kdigo-ckd-2024', 'src.kdigo-bp-ckd-2021', 'src.kdigo-diabetes-ckd-2022', 'src.ckd-epi-2021'],
    review: 'draft',
  },

  // ───────────────────────── 8. Nephrotic syndrome with a clot ─────────────────────────
  {
    id: 'renal.case.nephrotic-edema',
    system: 'renal',
    title: 'Swollen legs and foamy urine',
    teaser: 'A 45-year-old whose shoes stopped fitting three weeks ago',
    setting: 'clinic',
    roles: ['general', 'nursing-student', 'medical-student', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '45-year-old man, a school teacher, seen in a primary care clinic.',
      'History: previously well. No diabetes, heart disease or liver disease. He drinks little alcohol.',
      'Medicines: none regularly; no NSAIDs or herbal products recently.',
      'Allergies: none known.',
      'This episode: three weeks of swelling in both legs, worse by evening, and puffy eyelids in the morning. He has gained 7 kg. His urine has become frothy "like beer". No breathlessness, chest pain or change in urine color.',
    ],
    stages: [
      {
        id: 'first-look',
        situation: [
          'Both legs are swollen to the knees and a thumb pressed over the shin leaves a deep pit ([[find.edema|pitting edema]]). His eyelids are puffy.',
          'His neck veins are not raised, his heart sounds are normal and his chest is clear. His abdomen is soft, with no enlarged liver and no signs of long-standing liver disease.',
          'He asks whether his heart is failing, because his father had "fluid on the legs" from heart failure.',
        ],
        vitals: { hr: 82, bp: '138/84', rr: 14, spo2: 98, on: 'room air', temp: 36.6, other: ['Weight up 7 kg in three weeks'] },
        question: 'Which first step best separates the causes of his swelling?',
        options: [
          {
            text: 'Prescribe a diuretic for the swelling and review him in a month',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'The swelling may shrink, but no cause has been found and nobody has looked at his urine. Generalized edema is a sign of a disorder in the heart, liver or kidneys, or of low blood protein, and a month is a long time to leave heavy protein loss undiagnosed. Treat the symptom after the first tests, not instead of them.',
          },
          {
            text: 'Arrange an echocardiogram and a [[lab.bnp|natriuretic peptide (BNP)]] test to look for heart failure, and review him with the results',
            quality: 'acceptable',
            feedback: 'Heart failure is a fair concern and these tests would answer it. The examination already argues against it: flat neck veins, clear lungs and no breathlessness. Puffy eyelids and frothy urine point to the kidneys, and a urine dipstick takes two minutes. Start with the cheapest test that fits the clues.',
          },
          {
            text: 'Dip his urine now, and send blood for [[lab.albumin|albumin]], [[lab.creatinine|creatinine]] and liver tests',
            quality: 'best',
            feedback: 'Edema that affects the eyelids, with frothy urine and no signs of heart or liver disease, suggests protein loss through the kidneys; see [[find.proteinuria]]. The dipstick detects it at once, the albumin shows how low the blood protein has fallen, and the creatinine shows whether filtering is impaired. Together they sort kidney, liver and heart causes at the first visit.',
          },
          {
            text: 'Advise him to drink more water and raise his legs, since the swelling is probably from standing all day at work',
            quality: 'poor',
            feedback: 'Swelling from standing does not reach the eyelids, does not add 7 kg in three weeks and does not make urine froth. Reassurance here delays the diagnosis of a condition that carries a real risk of clots and infection. Rapid weight gain with edema always deserves a urine test.',
          },
        ],
        after: 'The dipstick shows protein 4+ with no blood. Blood is sent and he returns for the results the next day.',
      },
      {
        id: 'results',
        situation: [
          'The results are back. The urine protein is very high, the blood albumin is low and the kidney function is normal.',
          'The swelling is unchanged. He remains comfortable at rest.',
          'He asks what is wrong with him and what happens next.',
        ],
        vitals: { hr: 80, bp: '136/82', rr: 14, spo2: 98, on: 'room air' },
        results: [
          { id: 'lab.urinalysis', label: 'Urinalysis', value: 'Protein 4+, blood negative, glucose negative' },
          { label: 'Urine protein-to-creatinine ratio', value: '6.8 g/g', note: 'nephrotic range (more than about 3.5 g per day)' },
          { id: 'lab.albumin', label: 'Albumin', value: '2.1 g/dL', note: 'low' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '0.9 mg/dL' },
          { label: 'Total cholesterol', value: '340 mg/dL', note: 'high' },
          { id: 'lab.hba1c', label: 'HbA1c', value: '5.4%' },
        ],
        question: 'What is the diagnosis so far, and what is the next step?',
        options: [
          {
            text: 'Tell him he has [[cond.glomerulonephritis|glomerulonephritis]] and that he will need dialysis soon',
            quality: 'poor',
            feedback: 'This mislabels the pattern and overstates the outlook. Heavy protein with no blood and normal kidney function is the nephrotic pattern; the nephritic pattern has blood in the urine, high blood pressure and a falling filtration rate. Several causes of nephrotic syndrome respond well to treatment, and the cause is not yet known.',
          },
          {
            text: 'Start a high-protein diet and protein supplements to replace what he is losing, and recheck the albumin in six weeks',
            quality: 'poor',
            feedback: 'The logic sounds sensible but does not work: extra dietary protein does not correct the albumin and may increase the leak through the [[anat.glomerulus|glomerulus]]. Six weeks without a cause or a specialist opinion delays treatments that can stop the leak. Normal protein intake is the usual advice.',
          },
          {
            text: 'Start treatment for the swelling and send a routine letter to the kidney clinic, without further tests',
            quality: 'acceptable',
            feedback: 'Treating the edema and referring are both right. An adult with newly found nephrotic syndrome is usually seen promptly, not routinely, and the referral is far more useful if the tests for secondary causes go with it. Send them now so the first specialist visit can move straight to decisions.',
          },
          {
            text: 'Name it [[cond.nephrotic-syndrome|nephrotic syndrome]] and look for the cause: prompt kidney specialist referral, where a [[proc.kidney-biopsy|kidney biopsy]] is usually considered in adults, plus tests for secondary causes (diabetes, lupus, viral hepatitis and HIV, medicines) and a check for symptoms of a clot',
            quality: 'best',
            feedback: 'Heavy proteinuria, low albumin, edema and high cholesterol together make nephrotic syndrome, a pattern with many causes. Some start in the kidney and some come from elsewhere, such as [[cond.systemic-lupus-erythematosus|lupus]], diabetes, infections and drugs, so both are sought. In adults the cause usually cannot be told without tissue, which is why biopsy is considered. He is also told the warning signs of a clot, because the risk starts now.',
          },
        ],
        after: 'Tests for secondary causes are sent and the kidney clinic gives him an appointment within the week.',
      },
      {
        id: 'edema-management',
        situation: [
          'While the specialist appointment is arranged, he asks for help with the swelling: his legs ache and he cannot fasten his shoes.',
          'His blood pressure and kidney function are unchanged. He is drinking normally and eats a lot of processed and salty food.',
        ],
        vitals: { hr: 80, bp: '138/84', rr: 14, spo2: 98, on: 'room air', other: ['Weight 91 kg (usual 84 kg)'] },
        question: 'How is the swelling treated?',
        options: [
          {
            text: 'Restrict salt in his diet, start a loop diuretic such as [[furosemide]] adjusted for gradual weight loss, and have him weigh himself daily, with potassium and creatinine checks and a specialist decision on an ACE inhibitor or angiotensin receptor blocker for the protein leak',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'The kidneys in nephrotic syndrome hold on to sodium, so less salt in and more salt out is the treatment; see [[phys.sodium-balance]]. Fluid is removed gradually because the low albumin leaves his circulation less able to refill from the tissues. Daily weight is the simplest measure of fluid loss, see [[proc.fluid-balance-monitoring]]. Blocking the renin-angiotensin system reduces proteinuria and is usually added.',
          },
          {
            text: 'Give an infusion of [[drug.albumin-and-colloids|albumin]] to bring the blood level back to normal',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Infused albumin leaks into the urine within hours, so the level does not stay up and the swelling returns. It is not routine treatment for nephrotic edema; specialists reserve it for selected patients, for example with severe, resistant edema and signs of a depleted circulation. The lasting fix is to stop the leak.',
          },
          {
            text: 'Aim to remove the 7 kg within two days with a strict fluid ban and the highest diuretic dose',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'The fluid is in his tissues, not his bloodstream. Pulling it off faster than it can move back into the vessels empties the circulation: low blood pressure, [[cond.acute-kidney-injury|acute kidney injury]] and thicker blood in a patient already prone to clots. Edema that took three weeks to gather comes off over days to weeks.',
          },
          {
            text: 'Advise compression stockings and leg elevation only, and leave all drug treatment to the specialist',
            quality: 'acceptable',
            feedback: 'These measures are safe and ease the ache, and waiting a few days for the specialist is not unreasonable. They do not remove sodium, so the weight will not change. Salt restriction at least can begin today, and it makes any later diuretic work better.',
          },
        ],
        after: 'He cuts down on salt, starts the diuretic and loses about half a kilogram a day. The biopsy is booked. Ten days later he comes back unexpectedly.',
      },
      {
        id: 'clot',
        situation: [
          'He walks in holding the left side of his chest. Since this morning he has had sharp pain there on breathing in, and he is breathless on the stairs.',
          'His left calf has been more swollen and more tender than the right for three days; he assumed it was "the same swelling".',
          'His chest is clear on listening. The left calf is 3 cm larger around than the right.',
        ],
        vitals: { hr: 112, bp: '124/78', rr: 24, spo2: 92, on: 'room air', temp: 37.2, other: ['Left calf larger and tender', 'Pain on deep breathing'] },
        question: 'What is the most likely explanation, and what do you do?',
        options: [
          {
            text: 'Put the leg down to worsening edema, increase the diuretic and see him in a week',
            quality: 'harmful',
            scope: PHYSICIAN,
            feedback: 'Nephrotic edema is symmetrical; one calf that is larger and tender is a clot until shown otherwise. With chest pain on breathing, a fast heart rate and a low saturation, a clot has probably traveled to the lungs. More diuretic thickens the blood further, and a week of delay risks a larger, possibly fatal embolism.',
          },
          {
            text: 'Treat it as a suspected [[pulmonary-embolism|pulmonary embolism]] from a [[cond.deep-vein-thrombosis|deep vein thrombosis]]: give [[drug.oxygen|oxygen]] to a normal saturation, call for emergency transfer, record an ECG, and expect urgent imaging and an early physician decision on anticoagulation',
            quality: 'best',
            feedback: 'Nephrotic syndrome makes blood clot more easily: the kidneys lose natural anticoagulant proteins in the urine while the liver makes more clotting factors, and the risk rises as the albumin falls. Clots form in leg veins and in the renal veins and can travel to the lungs. A one-sided swollen calf with chest pain on breathing, a fast heart rate and low oxygen needs same-day emergency assessment.',
          },
          {
            text: 'Arrange a leg vein ultrasound for later this week and ask him to return if the breathing gets worse',
            quality: 'poor',
            feedback: 'The ultrasound is the right test for the leg, but the timing ignores the chest. His breathing has already worsened: he has pain on breathing, a heart rate of 112 and a saturation of 92%. Once a lung clot is suspected, assessment happens today in an emergency department.',
          },
          {
            text: 'Send him to the emergency department by his own transport with a letter asking them to exclude a clot',
            quality: 'acceptable',
            feedback: 'You have recognized the danger and chosen the right destination. A patient with a low saturation and a fast heart rate from a suspected lung clot can deteriorate on the way, so monitored transport with oxygen is safer than a car or bus. The letter should say why his risk is high: nephrotic syndrome with a low albumin.',
          },
        ],
        after: 'Imaging in the emergency department confirms clots in the left leg and both lungs. He is anticoagulated and recovers. The biopsy, delayed until it is safe, later shows a primary glomerular disease, and his treatment continues under the kidney team.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.nephrotic-syndrome|Nephrotic syndrome]] in an adult, complicated by [[cond.deep-vein-thrombosis|deep vein thrombosis]] and [[pulmonary-embolism|pulmonary embolism]].',
      points: [
        'Nephrotic syndrome is a pattern: heavy [[find.proteinuria|proteinuria]], low [[lab.albumin|albumin]], [[find.edema|edema]] and usually high cholesterol. It is not a single disease.',
        'Edema with puffy eyelids, frothy urine, flat neck veins and clear lungs points to the kidneys; a [[lab.urinalysis|urine dipstick]] at the first visit finds it.',
        'Nephrotic (protein, little or no blood, kidney function often normal at first) differs from nephritic (blood, high blood pressure, falling filtration); see [[cond.glomerulonephritis]].',
        'Look for the cause, in the kidney and elsewhere. In adults a [[proc.kidney-biopsy|kidney biopsy]] is usually considered.',
        'Edema is treated with salt restriction and a loop diuretic, removing fluid gradually and following daily weight.',
        'Nephrotic syndrome raises the risk of clots (legs, renal veins, lungs) and of infection. One leg more swollen than the other, or new chest pain or breathlessness, is an emergency.',
      ],
      pitfalls: [
        'Treating generalized edema with a diuretic without ever testing the urine.',
        'Assuming every change in leg swelling is "more of the same edema".',
        'Removing fluid too fast from a patient whose circulation is already underfilled.',
        'Using albumin infusions or a high-protein diet to "replace" the losses.',
      ],
    },
    refs: [
      'cond.nephrotic-syndrome', 'cond.glomerulonephritis', 'cond.deep-vein-thrombosis', 'pulmonary-embolism', 'find.proteinuria', 'find.edema',
      'lab.albumin', 'lab.urinalysis', 'lab.creatinine', 'proc.kidney-biopsy', 'proc.fluid-balance-monitoring', 'phys.sodium-balance', 'anat.glomerulus',
      'furosemide', 'drug.albumin-and-colloids', 'tool.urinalysis-trainer',
    ],
    sources: ['src.kdigo-glomerular-2021', 'src.openstax-ap2e', 'src.tietz'],
    review: 'draft',
  },

  // ───────────────────────── 9. Low blood pressure during hemodialysis ─────────────────────────
  {
    id: 'renal.case.dialysis-hypotension',
    system: 'renal',
    title: 'Dizziness during hemodialysis',
    teaser: 'A 67-year-old who turns pale and yawns two hours into her session',
    setting: 'clinic',
    roles: ['nursing-student', 'medical-student', 'emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '67-year-old woman in an outpatient dialysis unit, having [[proc.hemodialysis|hemodialysis]] three times a week for [[cond.end-stage-kidney-disease|kidney failure]] from diabetes.',
      'History: type 2 diabetes, high blood pressure, [[hfpef|heart failure with preserved ejection fraction]]. She passes almost no urine.',
      'Access: an arteriovenous fistula in the left forearm, used for two years; see [[proc.dialysis-access]].',
      'Medicines: amlodipine and [[metoprolol]], both taken this morning; insulin; a [[drug.phosphate-binders|phosphate binder]].',
      'Today: she arrived 4.5 kg above her target ("dry") weight after a weekend of family meals. Her target weight was lowered by 1 kg last week. The machine is set to remove 4.5 liters over 3.5 hours.',
    ],
    stages: [
      {
        id: 'the-drop',
        situation: [
          'Two hours into the session she says she feels dizzy and sick. She is pale, sweaty and yawning, and complains of [[find.muscle-cramps|cramp]] in both calves.',
          'The machine\'s automatic cuff, on her right arm, reads 82/48 mmHg. At the start of the session it was 148/82 mmHg.',
          'She is awake and talking. About 2.9 liters have been removed so far.',
        ],
        vitals: { hr: 96, bp: '82/48', rr: 18, spo2: 96, on: 'room air', gcs: 15, other: ['Pale, sweaty, yawning', 'Calf cramps'] },
        question: 'What is done first?',
        options: [
          {
            text: 'Give her a sweet drink and a snack, and recheck the blood pressure in 15 minutes',
            quality: 'poor',
            feedback: 'A glucose check is worthwhile in a patient with diabetes, but a pressure of 82/48 mmHg is not treated with food. Eating during dialysis draws blood to the gut and can lower the pressure further, and a patient about to faint may choke. Fifteen minutes of continued fluid removal is the real danger.',
          },
          {
            text: 'Give a small saline bolus through the circuit and leave the fluid removal running so that she still reaches her target',
            quality: 'acceptable',
            scope: ORDERED_TREATMENT,
            feedback: 'The bolus refills the circulation and usually restores the pressure, so she is safer for the moment. With removal still running, the machine takes the fluid straight back out and the fall repeats. Stopping the removal comes first; the target is a goal for the week, not for this hour.',
          },
          {
            text: 'Speed up the fluid removal so the session, and her discomfort, finish sooner',
            quality: 'harmful',
            feedback: 'Her pressure is falling because fluid is leaving the bloodstream faster than it refills from the tissues. Removing it faster deepens the fall and can lead to fainting, a heart rhythm problem, reduced blood flow to the heart, gut or brain, or a clotted fistula. Cramps and yawning are warnings to slow down.',
          },
          {
            text: 'Call the dialysis nurse and stop the fluid removal (ultrafiltration), lay her back with her legs raised, recheck the pressure by hand, and give a small saline bolus through the circuit per unit protocol if it stays low',
            quality: 'best',
            feedback: 'A fall in pressure during dialysis is most often from fluid removal outpacing refilling of the vessels. Stopping ultrafiltration removes the cause, lying back with the legs up returns blood to the heart, and a small bolus through the circuit corrects it within minutes if needed. A manual reading confirms the number. The [[dev.dialysis-machine|machine]] settings are changed by dialysis staff; other roles call for them.',
          },
        ],
        after: 'Ultrafiltration is stopped and she is reclined. After a small saline bolus her pressure is 104/60 mmHg, the nausea settles and the cramps ease.',
      },
      {
        id: 'look-for-other-causes',
        situation: [
          'She feels better and wants to carry on. Blood is still flowing through the circuit with fluid removal paused.',
          'The pressure has recovered, but its cause has only been assumed.',
        ],
        vitals: { hr: 88, bp: '104/60', rr: 16, spo2: 97, on: 'room air', gcs: 15 },
        question: 'Before the session continues, what should be checked?',
        options: [
          {
            text: 'Ask about chest pain, breathlessness and palpitations; record an ECG; take her temperature; check a fingerstick glucose; inspect the fistula, needle sites and lines for bleeding or infection; and review today\'s weights, fluid removal target and morning medicines',
            quality: 'best',
            feedback: 'Most episodes are from fluid removal, but the same fall can be the first sign of a heart attack or rhythm problem, infection (the access is a common source of [[cond.sepsis|sepsis]]), bleeding, or rarely a reaction to the dialyzer or fluid around the heart. A few minutes of targeted checks separates the common from the dangerous. The review also finds the fixable contributors: a large weight gain, a lowered target and blood pressure tablets taken before the session.',
          },
          {
            text: 'Restart fluid removal at the same rate now that the pressure is back above 100 mmHg',
            quality: 'poor',
            feedback: 'Nothing has changed except a little saline, so the same rate will produce the same fall, probably sooner. No other cause has been looked for either. A recovered number is a chance to reassess, not permission to repeat the experiment.',
          },
          {
            text: 'End the session immediately, return her blood and send her home to rest',
            quality: 'poor',
            feedback: 'Stopping looks cautious but leaves her 1.6 liters above target with two days until the next session, a real risk of [[find.fluid-overload|fluid overload]] in someone with heart failure, and it sends her home without anyone having looked for a serious cause. Ending early can be right, but as a decision made after assessment.',
          },
          {
            text: 'Recheck the blood pressure every five minutes and ask how she feels, then decide with the dialysis nurse',
            quality: 'acceptable',
            feedback: 'Close observation is appropriate and the decision is shared with the person responsible for the session. It would still miss a silent problem: a rhythm change or a low-grade fever does not announce itself, and people with diabetes may have a heart attack without chest pain. Add the ECG, temperature and access check.',
          },
        ],
        after: 'She has no chest pain. The ECG shows her usual rhythm with no new changes, she has no fever, her glucose is 142 mg/dL and the fistula sites are clean and dry. The review confirms the large weight gain, the lowered target weight and both blood pressure tablets taken at 7 a.m.',
      },
      {
        id: 'fluid-target',
        situation: [
          'There are 90 minutes left. About 1.6 liters remain to reach the target set this morning.',
          'She says, "Just take it all off. I don\'t want to come back heavy on Wednesday."',
          'The dialysis nurse asks what you think the plan should be.',
        ],
        vitals: { hr: 86, bp: '110/64', rr: 16, spo2: 97, on: 'room air', gcs: 15 },
        question: 'What is the safest plan for the rest of this session and the ones after it?',
        options: [
          {
            text: 'Remove the remaining 1.6 liters in the 90 minutes left, with saline boluses each time the pressure falls',
            quality: 'harmful',
            scope: ORDERED_TREATMENT,
            feedback: 'That is a faster removal rate than the one that just made her collapse. Repeated low pressure during dialysis starves the heart and brain of blood flow session after session, and each saline bolus puts back the fluid and salt that the session was meant to remove. Chasing the number harms her without reaching it.',
          },
          {
            text: 'Leave the plan as it is, and tell her firmly that she must drink less between sessions',
            quality: 'poor',
            feedback: 'Fluid gain between sessions does matter, but blame without a plan changes little. It also ignores two contributors that are the team\'s to fix: a target weight lowered last week and blood pressure tablets taken just before dialysis. Thirst is driven mainly by salt, so advice about salt works better than orders about water.',
          },
          {
            text: 'Restart fluid removal at a gentler rate and accept finishing above target today; ask the kidney team to reassess her target weight, the timing of her blood pressure tablets and whether a longer or extra session is needed; and talk with her about salt and fluid between sessions',
            quality: 'best',
            feedback: 'How fast fluid can be removed is limited by how fast the vessels refill, so a large gain in a short session leaves no safe rate. The durable answers are less to remove (lower salt intake, smaller gains), more time to remove it (longer or extra sessions) and a target weight that is right: hers was lowered last week and may now be too low. Tablets that lower blood pressure are often timed away from dialysis; the prescriber decides. See [[phys.body-fluid-compartments]].',
          },
          {
            text: 'Remove no more fluid today, complete the session for blood cleaning only, and book her next session as usual',
            quality: 'acceptable',
            feedback: 'This avoids another fall and still clears potassium and waste, so it is safe for today. It leaves her 1.6 liters over with heart failure and no change to the plan, so Wednesday will repeat today. If no more fluid is taken now, an earlier extra session and a review of the target should be arranged.',
          },
        ],
        after: 'Fluid removal restarts gently and she finishes 0.9 liters above target with a stable pressure. An extra session is booked for tomorrow and the kidney team will review her target weight and medicine timing.',
      },
      {
        id: 'coming-off',
        situation: [
          'The session ends and her blood is returned. The needles are removed from the fistula and she presses on the sites with gauze.',
          'After eight minutes one site is still oozing. A colleague suggests wrapping a tight bandage around the forearm so she can leave, and reaches to check her blood pressure on the left arm because it is nearer.',
        ],
        vitals: { hr: 84, bp: '118/66', rr: 16, spo2: 97, on: 'room air', gcs: 15, other: ['Sitting, before standing'] },
        question: 'What needs to be right before she goes home?',
        options: [
          {
            text: 'Apply a tight bandage all the way around the forearm and send her home with it on until morning',
            quality: 'harmful',
            feedback: 'A tight wrap around the limb stops flow through the fistula, and a fistula without flow clots; today\'s low pressure has already raised that risk. Losing it means an operation and often a temporary catheter, with its higher infection risk. Pressure belongs on the needle site itself, with flow still felt beyond it.',
          },
          {
            text: 'Hold firm fingertip pressure on the site without stopping flow until the bleeding stops; then feel the fistula for its vibration (thrill) and listen for its whoosh (bruit); take all blood pressures on the right arm; check her sitting and then standing before she walks; and remind her to check the thrill daily and report any loss',
            quality: 'best',
            feedback: 'The fistula is her lifeline, and a session with low blood pressure is when it is most likely to clot. A thrill and bruit show that blood is flowing; their loss is urgent and reported at once. The access arm is never used for blood pressure cuffs, blood draws or intravenous lines. A standing pressure before she walks catches the patient who would faint in the car park.',
          },
          {
            text: 'Wait until the oozing stops, check the standing blood pressure and let her go',
            quality: 'acceptable',
            feedback: 'Bleeding control and a standing pressure cover the immediate risks of going home. The fistula check is missing: after a hypotensive session, confirming the thrill takes ten seconds and catches a clot while it may still be salvageable. Make it part of every disconnection.',
          },
          {
            text: 'Take the blood pressure on the left arm this once, since the cuff is already there, then discharge her',
            quality: 'poor',
            feedback: 'An inflated cuff squeezes the fistula shut for the length of the reading, which can start a clot, most easily in a vessel that has just been needled and has had low flow. "Just this once" is how access is lost. Use the other arm every time.',
          },
        ],
        after: 'The bleeding stops with fingertip pressure, the thrill is strong and her standing pressure is 112/64 mmHg without dizziness. She goes home with an extra session booked for the morning.',
      },
    ],
    debrief: {
      diagnosis: 'Intradialytic hypotension (a fall in blood pressure during [[proc.hemodialysis|hemodialysis]]) from fluid removal faster than the circulation could refill, with a large weight gain, a target weight set too low and blood pressure tablets taken before the session contributing.',
      points: [
        'First actions: stop fluid removal (ultrafiltration), lay the patient back with legs raised, confirm the pressure, and give a small saline bolus through the circuit per unit protocol if needed.',
        'Fluid removal is the usual cause, not the only one. Check for chest pain, rhythm change, fever, bleeding and access infection before carrying on.',
        'The safe rate of removal is limited by how fast fluid moves from tissues into the vessels. Large gains between sessions and short sessions force unsafe rates.',
        'Prevention is a team plan: salt restriction to limit thirst and weight gain, a regularly reassessed target weight, longer or extra sessions, and review of when blood pressure medicines are taken.',
        'Protect the access: no cuffs, needles or tight wraps on the fistula arm, and check the thrill and bruit after every session. See [[proc.dialysis-access]].',
        'Check a standing blood pressure before the patient walks out.',
      ],
      pitfalls: [
        'Chasing the fluid target with repeated saline boluses.',
        'Assuming every fall is "just fluid" in a patient with diabetes and heart disease.',
        'Blaming the patient for weight gain while leaving the target weight and medicine timing unreviewed.',
        'Occluding the fistula with a tight bandage or a blood pressure cuff.',
      ],
    },
    refs: [
      'proc.hemodialysis', 'proc.dialysis-access', 'dev.dialysis-machine', 'cond.end-stage-kidney-disease', 'find.fluid-overload', 'find.hypovolemia',
      'find.muscle-cramps', 'cond.sepsis', 'phys.body-fluid-compartments', 'proc.fluid-balance-monitoring', 'proc.volume-status-assessment', 'hfpef',
    ],
    sources: ['src.kdoqi-access-2019', 'src.kdigo-ckd-2024', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 10. Rhabdomyolysis and the kidney ─────────────────────────
  {
    id: 'renal.case.rhabdomyolysis-aki',
    system: 'renal',
    title: 'Dark urine after a long lie on the floor',
    teaser: 'A 79-year-old found by a neighbor after a night on the kitchen floor',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student', 'medical-student'],
    difficulty: 3,
    patient: [
      '79-year-old man who lives alone. A neighbor found him on the kitchen floor and called an ambulance.',
      'History: high blood pressure, raised cholesterol, an enlarged prostate. No heart failure and no known kidney disease.',
      'Medicines: [[lisinopril]], [[atorvastatin]], and ibuprofen for back pain.',
      'Allergies: none known.',
      'This episode: he tripped yesterday evening, could not get up and lay on his right side on a tiled floor for about 18 hours. He did not hit his head or pass out. He has had nothing to drink since.',
    ],
    stages: [
      {
        id: 'on-scene',
        situation: [
          'He is awake, oriented and shivering, lying on his right side. He says his right thigh and buttock are painful and "feel like wood".',
          'The skin over his right hip and shoulder is red and blistered where he lay ([[cond.pressure-injury|pressure injury]]). His right thigh is swollen and firm, but he can move his toes, feels touch normally and has a foot pulse.',
          'His trousers are wet with a small amount of dark brown urine. His mouth is dry.',
        ],
        vitals: { hr: 108, bp: '104/62', rr: 20, spo2: 96, on: 'room air', temp: 35.4, gcs: 15, other: ['Glucose 112 mg/dL', 'Dry mouth, dark brown urine'] },
        question: 'What matters most before and during transport?',
        options: [
          {
            text: 'Help him to his feet, check that he can walk and offer to leave him at home with his neighbor, since he has no fracture or head injury',
            quality: 'harmful',
            feedback: 'The injury that threatens him is not a fracture. Eighteen hours of pressure crushes muscle, and its contents, including potassium and myoglobin, reach the blood when he is moved and blood returns to the muscle. Left at home he risks a dangerous heart rhythm from potassium and [[cond.acute-kidney-injury|kidney failure]] within a day. A long lie always goes to hospital.',
          },
          {
            text: 'Attach a cardiac monitor and record a 12-lead ECG, start intravenous isotonic fluid early per protocol, warm him, recheck the right leg\'s pulse, movement and feeling, and tell the hospital about the long lie and the dark urine',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'A long lie with swollen, firm muscle and dark urine suggests [[cond.rhabdomyolysis|rhabdomyolysis]]: muscle breakdown that releases potassium and myoglobin. The ECG looks for signs of [[hyperkalemia|high potassium]], the earliest killer. Early fluid protects the kidneys by restoring their blood flow and diluting the pigment; see [[proc.intravenous-fluid-therapy]]. Repeated limb checks watch for [[cond.compartment-syndrome|compartment syndrome]]. Roles that cannot start a line monitor, warm and transport without delay.',
          },
          {
            text: 'Warm him with blankets, give oxygen, splint the leg for comfort and transport him without further delay',
            quality: 'acceptable',
            feedback: 'Warming and prompt transport are right, and for roles without intravenous access this is close to the best available. The cardiac monitor is what is missing: it costs seconds and is the only way to see a potassium problem before it becomes an arrest. Oxygen is not needed at a saturation of 96%. Hand over "long lie, dark urine" in those words.',
          },
          {
            text: 'Spend time on scene dressing the pressure areas carefully and taking a full history from the neighbor before moving him',
            quality: 'poor',
            feedback: 'The skin needs care, but not now. Every extra half hour without fluid is added to a kidney that has already gone 18 hours without it, and his potassium is unmonitored meanwhile. Cover the wounds simply, monitor, and take the history on the way.',
          },
        ],
        after: 'On the monitor his rhythm is regular and fast. Fluid is running as he arrives in the emergency department, where blood and urine are sent.',
      },
      {
        id: 'results',
        situation: [
          'In the emergency department he is more comfortable and warmer. A urinary catheter drains 60 mL of brown urine.',
          'The urine dipstick is strongly positive for blood, but the laboratory finds almost no red cells under the microscope.',
          'The right thigh is still swollen and firm, with normal pulses, movement and feeling.',
        ],
        vitals: { hr: 102, bp: '110/64', rr: 18, spo2: 97, on: 'room air', temp: 36.3, gcs: 15 },
        results: [
          { id: 'lab.creatine-kinase', label: 'Creatine kinase (CK)', value: '48,000 U/L', note: 'very high' },
          { id: 'lab.potassium', label: 'Potassium', value: '5.9 mEq/L', note: 'high' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '2.4 mg/dL', note: '1.0 mg/dL a year ago' },
          { id: 'lab.bun', label: 'Urea nitrogen (BUN)', value: '46 mg/dL' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '17 mEq/L', note: 'low' },
          { id: 'lab.urinalysis', label: 'Urine dipstick', value: 'Blood 3+, protein 1+' },
          { id: 'lab.urine-microscopy', label: 'Urine microscopy', value: '0 to 2 red cells per field; pigmented granular casts' },
        ],
        question: 'How do you read the urine, and what treatment protects the kidneys?',
        options: [
          {
            text: 'Read the urine as bleeding from his prostate or a [[cond.kidney-stones|stone]] and arrange a scan with intravenous contrast',
            quality: 'poor',
            scope: PHYSICIAN,
            feedback: 'Bleeding would put many red cells under the microscope, and there are almost none, so [[find.hematuria|hematuria]] does not explain the dipstick. A scan delays the fluid he needs, and contrast is an extra stress on kidneys that are already injured; see [[cond.contrast-associated-kidney-injury]]. The diagnosis is already in the results.',
          },
          {
            text: 'Give a strong diuretic such as [[furosemide]] now to "flush" the kidneys, and limit fluids because his creatinine is high',
            quality: 'harmful',
            scope: ORDERED_TREATMENT,
            feedback: 'His kidneys are failing partly because they are short of blood flow after 18 hours without water, with fluid also trapped in the injured muscle. A diuretic and fluid restriction deepen that shortage and concentrate the pigment in the tubules. A high creatinine from too little flow is treated by restoring flow.',
          },
          {
            text: 'Recognize [[find.myoglobinuria|myoglobin in the urine]]: continue generous isotonic [[drug.crystalloids|crystalloid]] with hourly urine output and regular checks for overload, stop the ibuprofen, lisinopril and statin, repeat potassium and CK, and keep him on a cardiac monitor',
            quality: 'best',
            scope: ORDERED_TREATMENT,
            feedback: 'A dipstick reacts to heme, so it reads "blood" for myoglobin as well as for red cells; positive blood with no cells and a very high [[lab.creatine-kinase|CK]] is the signature of pigment injury. Myoglobin harms the [[anat.proximal-tubule|tubules]] most when urine is scant and acidic, so early, generous fluid is the main treatment; protocols often aim for a brisk urine output, and targets vary. NSAIDs and ACE inhibitors reduce filtration and are paused; the statin is stopped as a possible contributor. Adding bicarbonate or mannitol has uncertain benefit and practice differs.',
          },
          {
            text: 'Continue the fluid at a slow maintenance rate and repeat the blood tests in the morning',
            quality: 'poor',
            scope: ORDERED_TREATMENT,
            feedback: 'The direction is right and the amount is not. Fluid protects the kidneys in the first hours, in volumes well above maintenance, and a potassium of 5.9 mEq/L with muscle still breaking down can rise quickly. Overnight without a repeat potassium or a urine count is too long.',
          },
        ],
        after: 'Generous fluid continues with hourly urine measurements, and the three medicines are stopped. An ECG is recorded with the repeat potassium.',
      },
      {
        id: 'potassium',
        situation: [
          'One hour later the repeat potassium is 6.6 mEq/L, from a sample that was not hemolyzed.',
          'The ECG shows tall, narrow, pointed T waves across the chest leads that were not there on the ambulance tracing. The rhythm is regular and the QRS is narrow.',
          'He feels weak but has no chest pain. Urine output over the last hour was 35 mL.',
        ],
        vitals: { hr: 96, bp: '116/66', rr: 18, spo2: 97, on: 'room air', gcs: 15, other: ['ECG: new peaked T waves'] },
        results: [
          { id: 'lab.potassium', label: 'Potassium', value: '6.6 mEq/L', note: 'was 5.9 mEq/L an hour ago' },
          { id: 'lab.calcium', label: 'Calcium', value: '7.6 mg/dL', note: 'low' },
        ],
        question: 'What is done now?',
        options: [
          {
            text: 'Treat as a potassium emergency per protocol: intravenous calcium to protect the heart, [[insulin-dextrose|insulin with glucose]] and nebulized [[albuterol]] to move potassium into cells, a repeat potassium and glucose within the hour, and an early call to the kidney team because the potassium has to leave the body',
            quality: 'best',
            scope: ORDERED_TREATMENT,
            feedback: 'A rising potassium with new ECG changes is treated at once. Calcium steadies the heart\'s electrical membrane within minutes but does not lower the potassium; insulin and albuterol push it into cells for a few hours. None of them removes it, and his kidneys are passing little urine while muscle keeps releasing more, so [[proc.hemodialysis|dialysis]] may be needed. The pathway is on the [[hyperkalemia]] page.',
          },
          {
            text: 'Repeat the sample to rule out a laboratory error before giving any treatment',
            quality: 'poor',
            feedback: 'A falsely high result from a hemolyzed sample is worth considering when the number does not fit the patient. Here it fits everything: crushed muscle, failing kidneys, a rising trend and new ECG changes. The ECG is the confirmation, and waiting for another tube risks an arrest in the meantime.',
          },
          {
            text: 'Give a [[drug.potassium-binders|potassium binder]] by mouth and recheck the level in four hours',
            quality: 'poor',
            scope: ORDERED_TREATMENT,
            feedback: 'Binders remove potassium through the gut over hours to days, which suits a mild, stable rise. They do nothing for the heart now, and four hours is too long to leave a level that climbed 0.7 mEq/L in one hour. Slow treatments are added to the emergency ones, not used in their place.',
          },
          {
            text: 'Give insulin with glucose and albuterol now, and hold the calcium unless the QRS widens',
            quality: 'acceptable',
            scope: ORDERED_TREATMENT,
            feedback: 'The shifting treatments are right and will lower the level within the hour. Peaked T waves are already an ECG change, and many protocols give calcium at this point because it works in minutes and the next change can be sudden. Local protocols differ on the threshold; with a level still rising, most would not wait.',
          },
        ],
        after: 'After calcium, insulin with glucose and albuterol the T waves flatten and the potassium falls to 5.7 mEq/L. The kidney team reviews him and he moves to a monitored bed with fluid continuing.',
      },
      {
        id: 'fluid-limit',
        situation: [
          'Twelve hours after arrival he has received about 6 liters of fluid. Urine output has been 20 mL per hour for the last four hours despite it.',
          'He is now breathless lying flat. There are fine crackles at both lung bases, his neck veins are raised and both legs are swollen.',
          'The right thigh is unchanged, with a good foot pulse and normal feeling.',
        ],
        vitals: { hr: 104, bp: '148/86', rr: 26, spo2: 91, on: '2 L/min oxygen by nasal cannula', gcs: 15, other: ['Fluid balance about 5.5 liters positive', 'Urine 20 mL per hour'] },
        results: [
          { id: 'lab.potassium', label: 'Potassium', value: '6.3 mEq/L', note: 'rising again' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '3.9 mg/dL', note: 'was 2.4 mg/dL' },
          { id: 'lab.bicarbonate', label: 'Bicarbonate', value: '14 mEq/L' },
          { id: 'lab.creatine-kinase', label: 'Creatine kinase (CK)', value: '61,000 U/L' },
        ],
        question: 'The urine has not come. What now?',
        options: [
          {
            text: 'Give another liter of fluid quickly: the urine output is low, so he must still be dry',
            quality: 'harmful',
            scope: ORDERED_TREATMENT,
            feedback: 'Low urine output now means the kidneys are injured, not that they are short of fluid: his neck veins, lungs and legs all show he is overfilled. More fluid goes to the lungs and causes [[cond.pulmonary-edema|pulmonary edema]]. Fluid helps only while the kidneys can still respond to it; [[find.oliguria|oliguria]] with overload is the signal to stop.',
          },
          {
            text: 'Stop the fluid, sit him up, give oxygen and wait to see whether the kidneys recover overnight',
            quality: 'poor',
            feedback: 'Stopping the fluid and sitting him up are right. Waiting is not: with almost no urine he has no way to lose potassium, acid or water, and all three are getting worse. Overnight is long enough for a fatal rhythm or severe pulmonary edema. Someone who can provide dialysis needs to know now.',
          },
          {
            text: 'Stop the fluid and try a dose of [[furosemide]] while repeating the potassium treatment, then call the kidney team if there is no urine in a couple of hours',
            quality: 'acceptable',
            scope: ORDERED_TREATMENT,
            feedback: 'A diuretic is a reasonable trial for the overload and the temporary potassium measures buy time. Diuretics do not repair injured kidneys, though, and often fail when output is this low. Make the call at the same time as the trial; the team can always be stood down if he responds.',
          },
          {
            text: 'Stop the fluid, sit him upright with oxygen to target, repeat the emergency potassium treatment and ask for urgent kidney and critical care review for renal replacement therapy',
            quality: 'best',
            feedback: 'He now has the classic reasons for urgent dialysis in [[cond.acute-kidney-injury|acute kidney injury]]: potassium that keeps returning, [[find.fluid-overload|fluid overload]] that the kidneys cannot clear and worsening acidosis. [[proc.hemodialysis|Hemodialysis]], or [[proc.continuous-renal-replacement-therapy|continuous renal replacement therapy]] if he is unstable, removes all three. Fluids were right early and are wrong now; the skill is seeing the moment the plan must change.',
          },
        ],
        after: 'He starts dialysis that evening. His breathing and potassium settle. He needs dialysis for nine days, after which his urine output returns and his creatinine falls. The cause was [[cond.acute-tubular-necrosis|tubular injury]] from muscle pigment, and most such patients recover kidney function.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.rhabdomyolysis|Rhabdomyolysis]] after a long lie, causing pigment-related [[cond.acute-kidney-injury|acute kidney injury]] ([[cond.acute-tubular-necrosis|acute tubular necrosis]]) with [[hyperkalemia]], then fluid overload requiring dialysis.',
      points: [
        'A long lie, a crush, a seizure, extreme exertion or certain drugs can break down muscle. Suspect it from the story, swollen painful muscle and dark urine; a very high [[lab.creatine-kinase|CK]] confirms it.',
        'A dipstick positive for blood with few or no red cells on [[lab.urine-microscopy|microscopy]] suggests [[find.myoglobinuria|myoglobin]] (or hemoglobin), not bleeding. Practice in [[tool.urinalysis-trainer]].',
        '[[lab.potassium|Potassium]] is the early threat: monitor the heart from first contact, record an ECG and repeat the level often, because muscle keeps releasing it.',
        'Early, generous isotonic fluid is the main kidney protection, guided by hourly urine output and repeated checks for overload. The value of bicarbonate and mannitol is uncertain.',
        'Stop drugs that reduce kidney blood flow or injure muscle (NSAIDs, ACE inhibitors, statins) while the injury evolves.',
        'When urine does not come and overload, potassium or acidosis worsen, stop the fluid and call for dialysis. See how CK and creatinine move in [[tool.rhabdo-ck-trends]].',
        'Recheck the injured limb repeatedly for [[cond.compartment-syndrome|compartment syndrome]].',
      ],
      pitfalls: [
        'Leaving a long-lie patient at home because nothing is broken.',
        'Reading "blood" on a dipstick as bleeding without looking at the microscopy.',
        'Continuing to pour in fluid after the kidneys have stopped responding.',
        'Waiting for a repeat sample when a high potassium fits the patient and the ECG.',
      ],
    },
    refs: [
      'cond.rhabdomyolysis', 'cond.acute-kidney-injury', 'cond.acute-tubular-necrosis', 'hyperkalemia', 'cond.compartment-syndrome', 'cond.crush-syndrome',
      'find.myoglobinuria', 'find.oliguria', 'find.fluid-overload', 'lab.creatine-kinase', 'lab.potassium', 'lab.creatinine', 'lab.urine-microscopy',
      'drug.crystalloids', 'proc.intravenous-fluid-therapy', 'proc.hemodialysis', 'proc.continuous-renal-replacement-therapy', 'insulin-dextrose',
      'tool.urinalysis-trainer', 'tool.rhabdo-ck-trends',
    ],
    sources: ['src.rhabdo-2009', 'src.kdigo-aki-2012', 'src.hyperkalemia-kdigo-2020'],
    review: 'draft',
  },
];

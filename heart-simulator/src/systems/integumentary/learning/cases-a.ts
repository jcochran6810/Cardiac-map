import type { ModuleCase } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Integumentary cases, part A (plan cases 1–5): burns, a scald, a chemical splash and two soft-tissue infections.
 * Patients are synthetic and every value is a teaching value. Each case follows its canonical condition page.
 * `scope` is typical only: what a role may do varies by jurisdiction, agency, credential, standing order and protocol.
 * No fluid volumes, rates or drug doses are given: those belong to the burn-center formula, the local protocol or the label.
 */

/** Typical scope groups (typical; varies by jurisdiction and protocol) */
const ADVANCED: PlatformRole[] = ['paramedic', 'er-doctor'];
const PHYSICIAN: PlatformRole[] = ['er-doctor'];
const IV_TREATMENT: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const PRESCRIBER: PlatformRole[] = ['er-doctor'];

export const PART: ModuleCase[] = [
  // ───────────────────────── 1. House-fire burns ─────────────────────────
  {
    id: 'integumentary.case.house-fire-burns',
    system: 'integumentary',
    title: 'Burns to the chest and arms from a house fire',
    teaser: 'A 38-year-old carried out of a smoke-filled kitchen by firefighters',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'medical-student'],
    difficulty: 3,
    patient: [
      '38-year-old man, about 80 kg, carried out of his burning house by firefighters after a pan fire spread through the kitchen.',
      'He was inside for "a few minutes" trying to put the fire out. His cotton shirt caught fire.',
      'History: none known; he takes no regular medicines and has no known allergies. Tetanus vaccination status unknown.',
      'Synthetic patient; all values are teaching values.',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'He is sitting on the lawn, coughing, with the remains of a shirt still smoldering on his arms and chest. He is wearing a metal watch and a wedding ring.',
          'His chest and both arms are red and blistered, with paler patches on the right forearm. He is in severe pain and talking in full sentences.',
          'It is a cool evening, about 12 °C.',
        ],
        vitals: { hr: 118, bp: '142/88', rr: 24, spo2: 97, on: 'room air', gcs: 15 },
        question: 'What do you do first?',
        options: [
          {
            text: 'Wrap him in a dry blanket to keep him warm and drive straight to the nearest emergency department',
            quality: 'acceptable',
            feedback: 'Keeping him warm and moving quickly are both right, and a short transport matters. But the smoldering cloth and the metal jewelry keep burning and constricting, and you have missed the minutes when cooling still helps. Stop the burning first; it takes seconds.',
          },
          {
            text: 'Stop the burning: remove the smoldering clothing, watch and ring; cool the burns with cool running water for up to about 20 minutes while keeping the rest of him covered and warm; give high-flow [[drug.oxygen|oxygen]] because he was in smoke',
            quality: 'best',
            feedback: 'Smoldering fabric and hot metal keep adding to the injury, and swelling soon makes rings impossible to remove. Cool (not cold) running water limits the [[phys.burn-response|zone of stasis]] from turning into dead tissue and eases pain. In a large burn the risk is [[cond.hypothermia|hypothermia]], so cool the burns, not the patient, and stop if he shivers. Smoke exposure means [[cond.carbon-monoxide-poisoning|carbon monoxide]] is possible, so oxygen goes on early.',
          },
          {
            text: 'Before anything else, estimate the burned body surface area so that the receiving hospital can be told',
            quality: 'poor',
            feedback: 'The [[proc.burn-assessment|area estimate]] matters, but it is a secondary-survey task. While you count percentages the clothing keeps burning and the cooling window passes. Stop the burning, cool, cover and keep warm first; the estimate can be phoned through en route.',
          },
          {
            text: 'Pack the burned areas with ice from the neighbor\'s freezer to take the heat out fast',
            quality: 'harmful',
            feedback: 'Ice constricts skin blood vessels and can deepen the burn, and packing a large area in ice can make him dangerously cold. Hypothermia worsens bleeding and outcome after major burns. Cool running water, never ice, and only for the burned area.',
          },
        ],
        after: 'The clothing, watch and ring come off. A firefighter runs a garden hose at low pressure over the burns while you keep his legs and back covered. Oxygen is on by non-rebreather mask.',
      },
      {
        id: 'airway',
        situation: [
          'In the ambulance you look more closely. His eyebrows and the hairs inside his nose are singed and there is black soot on his tongue and around his mouth.',
          'His voice has become hoarse in the last ten minutes. He keeps coughing up dark sputum. There is no stridor yet.',
          'The pulse oximeter reads 98%.',
        ],
        vitals: { hr: 116, bp: '138/86', rr: 24, spo2: 98, on: '15 L/min non-rebreather mask', gcs: 15, other: ['Hoarse voice, new', 'Soot in mouth, singed nasal hair'] },
        question: 'How do you read this and what do you do?',
        options: [
          {
            text: 'The saturation is 98%, so carbon monoxide is unlikely; turn the oxygen down to a nasal cannula',
            quality: 'harmful',
            feedback: 'A standard [[proc.pulse-oximetry|pulse oximeter]] cannot tell carboxyhemoglobin from oxyhemoglobin, so it reads falsely normal in [[cond.carbon-monoxide-poisoning|carbon monoxide poisoning]]. High-concentration oxygen shortens the time carbon monoxide stays bound, so it continues until [[lab.co-oximetry|co-oximetry]] is available.',
          },
          {
            text: 'Wait to see whether stridor develops before asking for airway help, since he is talking well now',
            quality: 'poor',
            feedback: 'Stridor is a late sign. By the time it appears the upper airway may already be so swollen that [[proc.endotracheal-intubation|intubation]] is very difficult, and swelling usually increases over the following hours, especially once fluids start.',
          },
          {
            text: 'Keep high-flow oxygen on and transport promptly, monitoring his voice and breathing on the way',
            quality: 'acceptable',
            feedback: 'Oxygen and fast transport are correct and nothing is delayed. What is missing is the warning: the receiving team needs to know now that this is a likely airway burn, so that the most experienced airway operator is waiting when he arrives.',
          },
          {
            text: 'Treat this as a likely [[cond.smoke-inhalation|inhalation injury]]: keep high-flow oxygen on, sit him up, pre-alert the hospital that an early airway assessment by the most experienced operator is needed, and take him to a center able to manage burns if your system allows',
            quality: 'best',
            feedback: 'Singed nasal hair, soot in the mouth, facial burns and a new hoarse voice after an enclosed-space fire point to thermal and chemical injury of the airway. Swelling can close it over hours, so the decision about early [[rapid-sequence-intubation|intubation]] belongs to an experienced operator before it becomes an emergency. Sitting up reduces facial and airway swelling.',
          },
        ],
        after: 'The hospital is pre-alerted. On arrival the emergency physician and an anesthetist examine his airway with a flexible scope and see swelling and soot above the vocal cords; they intubate him early, before the swelling worsens.',
      },
      {
        id: 'area-and-depth',
        situation: [
          'In the emergency department he is intubated and sedated. You examine the burns with the team.',
          'Front of the chest: red, blistered, moist, blanches and refills when pressed. Both arms from shoulder to wrist: the left is blistered and moist; the right forearm and upper arm are white and leathery all the way round, dry and do not blanch.',
          'His face is red without blisters. His abdomen, back and legs are not burned. The hands are spared.',
        ],
        vitals: { hr: 112, bp: '128/78', rr: 16, spo2: 98, on: 'ventilator, FiO2 0.6', temp: 36.1, other: ['Intubated and sedated'] },
        results: [
          { id: 'lab.co-oximetry', label: 'Carboxyhemoglobin (co-oximetry)', value: '14%', note: 'raised; measured after about 40 minutes of high-flow oxygen' },
          { id: 'lab.lactate', label: 'Lactate', value: '2.6 mmol/L' },
          { id: 'lab.hemoglobin', label: 'Hemoglobin', value: '16.4 g/dL', note: 'concentrated as plasma leaks out' },
        ],
        question: 'How large is the burn, and what does that mean?',
        options: [
          {
            text: 'About 31%: the front of the chest about 9%, each arm 9% and the face 4%; he needs burn-center care',
            quality: 'poor',
            feedback: 'Superficial burns (red skin without blisters, like his face) are not counted in the burned area. Adding them overestimates the burn, and every formula that starts from the area then overestimates the fluid. The face still matters for the airway, but not for the percentage.',
          },
          {
            text: 'About 27% of the body surface by the [[proc.burn-assessment|rule of nines]] (front of the chest about 9%, each arm about 9%), mixed partial and full thickness, with the reddened face left out; this is a major burn that needs intravenous fluid resuscitation and transfer to a burn center',
            quality: 'best',
            feedback: 'In an adult each arm is about 9% and the front of the trunk about 18%, so the front of the chest is about half of that. Blistered, moist, blanching skin is partial thickness; white, leathery, dry, non-blanching skin is full thickness. A burn of this size, a circumferential full-thickness arm and an airway injury all meet common burn-center referral criteria. Try it in the [[tool.burn-surface-area-trainer]].',
          },
          {
            text: 'Measure each burned area with his own palm (about 1% of body surface each) and add them up',
            quality: 'acceptable',
            feedback: 'The palm method (his palm and fingers, about 1%) is useful for patchy or scattered burns and gives a similar answer here. For large confluent areas it is slower and errors add up, so the rule of nines is usually quicker, with the palm used for the irregular edges.',
          },
          {
            text: 'Under 20% if you count only the full-thickness areas; give oral fluids and observe',
            quality: 'harmful',
            feedback: 'Partial-thickness burns count fully in the area, and they leak plasma just as full-thickness burns do. Undercounting leads to under-resuscitation, with [[find.hypovolemia|hypovolemia]], poor organ perfusion and burn wounds that deepen. An intubated patient also cannot drink.',
          },
        ],
        after: 'The team records about 27% total body surface area, with the right arm full thickness and circumferential. The burn center accepts him for transfer once he is stabilized.',
      },
      {
        id: 'fluids',
        situation: [
          'Two intravenous lines are in, one through unburned skin of the foot and one in the left arm through a burned area. A urinary catheter is in place.',
          'The burn center asks you to start fluids and keep him warm and comfortable for the transfer.',
        ],
        vitals: { hr: 114, bp: '124/76', rr: 16, spo2: 98, on: 'ventilator, FiO2 0.4', temp: 35.9, other: ['Urine output since catheter placed: being measured hourly'] },
        question: 'How do you manage fluids and comfort?',
        options: [
          {
            text: 'Give large repeated boluses of fluid to "stay ahead" of the losses, whatever the urine output',
            quality: 'harmful',
            feedback: 'Giving more fluid than needed ("fluid creep") is a recognized harm in burn care: it worsens swelling of the burns, the airway, the abdomen and the limbs and can cause [[cond.compartment-syndrome|compartment syndromes]] and [[cond.pulmonary-edema|pulmonary edema]]. Fluids are adjusted to the response, not pushed blindly.',
          },
          {
            text: 'Start warmed isotonic [[drug.crystalloids|crystalloid]] at the rate the [[proc.burn-fluid-resuscitation|burn formula]] gives as a starting point, then adjust hourly to urine output and perfusion; keep the room and fluids warm and give titrated intravenous analgesia such as [[fentanyl]] per protocol',
            quality: 'best',
            scope: IV_TREATMENT,
            feedback: 'Formulas based on weight and burned area only estimate the starting rate; the hourly urine output and signs of perfusion decide whether to go up or down, which is why the catheter matters. Burned patients lose heat fast. Pain is severe even when sedated, and small intravenous doses can be titrated, whereas intramuscular absorption is unreliable in shock.',
          },
          {
            text: 'Run the fluid at a fixed rate and leave the calculation and adjustment to the burn center after transfer',
            quality: 'acceptable',
            scope: IV_TREATMENT,
            feedback: 'Starting fluid is better than none, and the burn center may give you a rate by phone. But a fixed rate is not reviewed against urine output for several hours, so he may drift into under- or over-resuscitation during transport. Agree a target and an hourly check before he leaves.',
          },
          {
            text: 'Give the analgesia by intramuscular injection to save the intravenous lines for fluid',
            quality: 'poor',
            feedback: 'Absorption from muscle is unpredictable when skin and muscle blood flow are reduced, so relief is delayed and doses can accumulate and act all at once later. Intravenous lines can carry both fluid and analgesia.',
          },
        ],
        after: 'Warmed fluid runs at the burn formula starting rate and is adjusted to urine output. An hour later the nurse checking his right hand calls you.',
      },
      {
        id: 'limb-at-risk',
        situation: [
          'The right hand, below the circumferential full-thickness burn, is cool and pale. Capillary refill in the fingertips is slow compared with the left.',
          'The radial pulse on the right is now hard to feel. The burned skin of the arm feels tight and hard like a cast.',
        ],
        vitals: { hr: 110, bp: '122/74', rr: 16, spo2: 98, on: 'ventilator, FiO2 0.4', temp: 36.4 },
        question: 'What is happening and what do you do?',
        options: [
          {
            text: 'Give more analgesia and sedation and recheck the hand in four hours',
            quality: 'poor',
            feedback: 'He cannot tell you about pain or numbness, so the hand examination is the only warning. Four hours of poor blood flow can cost muscle and nerves in the forearm and hand.',
          },
          {
            text: 'Wrap the arm more firmly to reduce the swelling',
            quality: 'harmful',
            feedback: 'The problem is already an unyielding band of dead skin squeezing a swelling limb; anything tight around it adds to the pressure and cuts flow further. Dressings on a burned limb are kept loose.',
          },
          {
            text: 'Loosen all dressings, raise the arm on pillows and reassess in 30 minutes before calling anyone',
            quality: 'acceptable',
            feedback: 'Loosening and elevating are right and should be done now. The delay is the issue: a circumferential full-thickness burn with falling distal perfusion is the classic indication for escharotomy, so call the surgeon at the same time as you elevate.',
          },
          {
            text: 'Recognize that the rigid circumferential [[find.skin-necrosis-and-eschar|eschar]] is constricting the swelling limb: loosen dressings, elevate, check flow with a Doppler, and call the burn surgeon for urgent [[proc.escharotomy|escharotomy]]',
            quality: 'best',
            feedback: 'Full-thickness burned skin cannot stretch. As fluid leaks into the tissue under it, pressure rises and blood flow to the hand falls, as in [[cond.compartment-syndrome|compartment syndrome]]. Escharotomy cuts through the dead skin to release it. Repeated [[proc.limb-neurovascular-assessment|neurovascular checks]] of burned limbs are part of the first hours of care.',
          },
        ],
        after: 'The burn surgeon performs an escharotomy of the right arm at the bedside. Color and capillary refill in the hand improve within minutes, and he is transferred to the burn center.',
      },
    ],
    debrief: {
      diagnosis: 'Major [[cond.thermal-burns|thermal burn]] (about 27% of the body surface, mixed partial and full thickness) with [[cond.smoke-inhalation|inhalation injury]], raised carboxyhemoglobin and a circumferential full-thickness arm burn needing escharotomy.',
      points: [
        'Stop the burning first: remove smoldering clothing and jewelry, cool the burn (not the patient) with cool running water, and keep the patient warm.',
        'Enclosed-space fire, facial burns, soot, singed hair and a hoarse voice mean a likely airway burn: involve the most experienced airway operator early, before swelling peaks.',
        'Pulse oximetry is falsely reassuring in carbon monoxide poisoning; keep high-flow oxygen until [[lab.co-oximetry|co-oximetry]] is available.',
        'Count partial- and full-thickness burns, not simple redness, using the rule of nines or the palm method ([[proc.burn-assessment]]).',
        'A burn formula only gives a starting rate; titrate to hourly urine output and perfusion, and avoid both under- and over-resuscitation ([[proc.burn-fluid-resuscitation]]).',
        'Check circulation beyond every circumferential full-thickness burn; [[proc.escharotomy|escharotomy]] restores it.',
      ],
      pitfalls: [
        'Ice or prolonged cooling of a large burn, causing hypothermia.',
        'Counting superficial redness in the burned area.',
        'Waiting for stridor before securing a burned airway.',
        'Trusting a normal pulse-oximeter reading after smoke exposure.',
      ],
    },
    refs: [
      'cond.thermal-burns', 'cond.smoke-inhalation', 'cond.carbon-monoxide-poisoning', 'proc.burn-assessment', 'proc.burn-fluid-resuscitation',
      'proc.burn-dressing', 'proc.escharotomy', 'phys.burn-response', 'lab.co-oximetry', 'tool.burn-surface-area-trainer', 'cond.compartment-syndrome',
    ],
    sources: ['src.burn-resus-aba-2023', 'src.burn-care-isbi-2016', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 2. Kitchen scald ─────────────────────────
  {
    id: 'integumentary.case.scald-first-aid',
    system: 'integumentary',
    title: 'Hot-water scald in a kitchen',
    teaser: 'A 46-year-old who tipped a pan of boiling pasta water over one hand',
    setting: 'prehospital',
    roles: ['general', 'emt', 'paramedic', 'er-nurse', 'nursing-student'],
    difficulty: 1,
    patient: [
      '46-year-old woman, right-handed, who knocked a pan of boiling water over the back of her right hand and forearm about five minutes ago.',
      'History: [[cond.type-2-diabetes|type 2 diabetes]] treated with tablets. No other illness.',
      'Medicines: metformin. Allergies: none known. Last tetanus booster: she is not sure, "probably more than ten years ago".',
      'Synthetic patient; all values are teaching values.',
    ],
    stages: [
      {
        id: 'first-minutes',
        situation: [
          'Her partner has called for help. When you arrive she is holding her hand in the air and her partner is reaching for a tub of butter "to take the sting out".',
          'The back of the right hand and the lower half of the forearm are bright red and very painful. She is wearing a ring and a bracelet.',
        ],
        vitals: { hr: 104, bp: '146/90', rr: 20, spo2: 99, on: 'room air', gcs: 15, other: ['Pain 9 out of 10'] },
        question: 'What do you do now?',
        options: [
          {
            text: 'Put an ice pack on the hand for fast relief',
            quality: 'harmful',
            feedback: 'Ice narrows the skin\'s blood vessels and can deepen the injury, causing a cold injury on top of the burn. It may numb the pain, but it does the tissue harm. Cool running water is the treatment.',
          },
          {
            text: 'Spread the butter over the burn as the partner suggests, then cover it',
            quality: 'harmful',
            feedback: 'Butter, oils and household remedies hold heat in, are not sterile and have to be scraped off later, which hurts and damages the wound. They have no place in burn first aid.',
          },
          {
            text: 'Take off the ring and bracelet, then hold the hand and forearm under cool running tap water for about 20 minutes, keeping the rest of her warm',
            quality: 'best',
            feedback: 'Cooling with running water is most useful in the first minutes and is still worth doing for up to a few hours after the burn. It reduces pain and limits how deep the burn becomes ([[phys.burn-response]]). Jewelry comes off before the hand swells. Cooling a small area like this does not risk [[cond.hypothermia|hypothermia]] in an adult.',
          },
          {
            text: 'Lay towels soaked in cool water over the burn and change them every minute or two',
            quality: 'acceptable',
            feedback: 'Cool wet compresses help when running water is not available, but they warm up quickly and must be replaced often. Running water cools more evenly. Remove the jewelry as well.',
          },
        ],
        after: 'After 20 minutes under the tap the pain has eased to 5 out of 10. The ring and bracelet are off.',
      },
      {
        id: 'cover',
        situation: [
          'You look at the burn. The back of the hand and the lower forearm are pink and moist with several thin-walled [[find.blisters|blisters]], the largest about 3 cm across. The skin blanches when pressed and refills quickly, and it is very tender.',
          'The fingers move fully. The palm is not burned. You estimate the burned area at about 2% of her body surface using her palm.',
        ],
        vitals: { hr: 92, bp: '138/86', rr: 18, spo2: 99, on: 'room air', gcs: 15, other: ['Pain 5 out of 10'] },
        question: 'How do you cover it for the journey?',
        options: [
          {
            text: 'Leave it uncovered so that the air can dry it',
            quality: 'poor',
            feedback: 'Air moving over exposed nerve endings increases the pain, and an open wound is exposed to dirt. A loose clean covering keeps it moist and protected.',
          },
          {
            text: 'Lay plastic cling film over the burn in loose strips rather than wrapping it round, raise the hand, and give pain relief within your scope',
            quality: 'best',
            feedback: 'Cling film is clean, does not stick, keeps the wound moist and lets the next clinician see the burn without removing it. Laying it on rather than winding it round avoids a tourniquet effect as the hand swells. Elevation limits swelling ([[proc.burn-dressing]]).',
          },
          {
            text: 'Cover it with a clean, dry, non-adherent dressing held loosely in place',
            quality: 'acceptable',
            feedback: 'A non-adherent dressing protects the burn and does not stick, which is reasonable. Cling film has the advantage that the burn can be inspected through it without removal, so it is often preferred for transport.',
          },
          {
            text: 'Wind cling film tightly round the hand and forearm several times so that it stays on',
            quality: 'harmful',
            feedback: 'Burned tissue keeps swelling for hours. A tight wrap around a limb acts like a tourniquet and can reduce the blood flow to the hand ([[find.distal-neurovascular-compromise]]). Burn coverings are laid on loosely.',
          },
        ],
        after: 'The burn is covered with loosely laid cling film and the hand is raised on a pillow. She asks whether she really needs to go to hospital "for a small burn".',
      },
      {
        id: 'where-to',
        situation: [
          'She would prefer to stay at home and see her own doctor next week. She works as a hairdresser.',
          'The burn is about 2% of her body surface, partial thickness, on the back of her dominant hand.',
        ],
        question: 'Where should she be seen?',
        options: [
          {
            text: 'Arrange assessment today by a service experienced in burns (the emergency department or a burn service, per local pathway), because the burn involves the hand',
            quality: 'best',
            feedback: 'The size is small, but hands are one of the special areas (with the face, feet, genitals, perineum and major joints) where commonly used criteria advise specialist burn assessment. Scarring or contracture here can affect grip and her work. Her [[cond.type-2-diabetes|diabetes]] can also slow healing.',
          },
          {
            text: 'Let her stay home and see her own doctor next week, since 2% is a small burn',
            quality: 'poor',
            feedback: 'Area is only one of the criteria. A week is long enough for infection or for a deeper burn than it first looked to become obvious, and the hand needs early advice on movement and dressings.',
          },
          {
            text: 'Take her to the nearest emergency department and let them decide about referral',
            quality: 'acceptable',
            feedback: 'This is a safe choice, and many systems work exactly this way. Where a direct burn-service pathway exists, using it saves time and a second assessment.',
          },
          {
            text: 'Pop the blisters with a sterile needle now so that they do not burst later, then leave her at home',
            quality: 'poor',
            feedback: 'Deciding whether to leave, drain or remove blisters is part of the burn assessment and depends on their size and site; doing it at home, outside a clean setting, adds infection risk. It also does not answer the real question, which is where the hand burn should be assessed.',
          },
        ],
        after: 'She agrees to go. In the emergency department the nurse cleans the burn and the doctor discusses it with the regional burn service, who will see her in clinic in two days.',
      },
      {
        id: 'discharge',
        situation: [
          'The burn has been cleaned and dressed with a non-adherent dressing. The burn service will review her in 48 hours.',
          'She asks what she should do at home and what to watch for. Her tetanus status is uncertain.',
        ],
        vitals: { hr: 84, bp: '134/82', rr: 16, temp: 36.8, other: ['Pain 3 out of 10 after oral analgesia'] },
        question: 'What do you advise?',
        options: [
          {
            text: 'Start a routine course of oral antibiotics "to be safe"',
            quality: 'poor',
            feedback: 'Routine antibiotics do not prevent burn wound infection in a clean minor burn and add side effects and resistance. Antibiotics are for a [[find.wound-infection-signs|wound that becomes infected]], which is why safety-net advice matters.',
          },
          {
            text: 'Keep the hand still in a sling for two weeks so it heals without being disturbed',
            quality: 'poor',
            feedback: 'Elevation for the first day or two helps swelling, but keeping a burned hand still for weeks risks stiffness and contracture. Gentle finger movement is encouraged within the limits the burn team sets.',
          },
          {
            text: 'Keep the dressing dry and in place, raise the hand for the first day or two and move the fingers gently; take regular simple analgesia; return sooner for spreading redness, fever, increasing pain, smell or pus; update [[cond.tetanus|tetanus]] protection per local policy; keep the burn-clinic appointment, because burn depth can change over the first days',
            quality: 'best',
            feedback: 'This covers what matters: comfort, function, infection warning signs, tetanus prevention ([[drug.vaccines]]) and follow-up. Burn depth often becomes clearer over 48 to 72 hours, which is why the review is planned rather than optional. Good glucose control also supports [[phys.wound-healing|healing]].',
          },
          {
            text: 'Tell her the clinic visit is optional if the hand feels better',
            quality: 'harmful',
            feedback: 'A partial-thickness burn can look better on the surface while turning out deeper than first thought. Missing the review risks a delayed decision about grafting, infection or hand therapy, which can affect long-term hand function.',
          },
        ],
        after: 'She goes home with written advice. At the burn clinic two days later the burn is confirmed as superficial partial thickness and heals with dressings in under two weeks.',
      },
    ],
    debrief: {
      diagnosis: 'Superficial partial-thickness [[cond.thermal-burns|scald]] of about 2% of the body surface on the dominant hand and forearm.',
      points: [
        'First aid is cool running water for about 20 minutes, started as early as possible; remove jewelry and keep the patient warm.',
        'No ice, butter, oils or creams on a fresh burn.',
        'Lay cling film or a non-adherent dressing on loosely; never wrap a limb tightly.',
        'Size is not the only criterion: burns of the hands, face, feet, genitals, perineum and major joints usually need specialist assessment ([[proc.burn-assessment]]).',
        'Burn depth evolves over the first days, so planned review matters; give clear infection warning signs and check tetanus status.',
      ],
      pitfalls: [
        'Household remedies (butter, toothpaste, ice).',
        'Calling a hand burn "minor" because it is small.',
        'Circumferential tight dressings on a limb.',
        'Routine antibiotics instead of safety-net advice.',
      ],
    },
    refs: ['cond.thermal-burns', 'proc.burn-dressing', 'proc.burn-assessment', 'phys.burn-response', 'find.blisters', 'cond.tetanus', 'find.wound-infection-signs', 'tool.burn-surface-area-trainer'],
    sources: ['src.burn-care-isbi-2016', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 3. Alkali splash ─────────────────────────
  {
    id: 'integumentary.case.chemical-splash',
    system: 'integumentary',
    title: 'Alkali splash to the forearm at work',
    teaser: 'A 29-year-old cleaner splashed by a drum of industrial degreaser',
    setting: 'prehospital',
    roles: ['emt', 'paramedic', 'er-nurse', 'er-doctor'],
    difficulty: 2,
    patient: [
      '29-year-old man working in a food-processing plant, splashed on the left forearm when a hose came off a drum of concentrated sodium hydroxide (caustic soda) degreaser about four minutes ago.',
      'He was wearing safety glasses but no gloves or long sleeves.',
      'History: none. Medicines: none. Allergies: none known. Tetanus vaccination up to date.',
      'Synthetic patient; all values are teaching values.',
    ],
    stages: [
      {
        id: 'scene',
        situation: [
          'He is standing at a sink in the plant with his wet sleeve still on. A coworker is about to pour vinegar over the arm "to neutralize it".',
          'The forearm has a slippery, soapy feel when he rubs it. The skin is only slightly red and he says it "stings a bit".',
          'The plant has an emergency shower nearby. The safety data sheet for the product is posted on the wall.',
        ],
        vitals: { hr: 96, bp: '132/80', rr: 18, spo2: 99, on: 'room air', gcs: 15 },
        question: 'What do you do first?',
        options: [
          {
            text: 'Let the coworker pour the vinegar on to neutralize the alkali, then rinse',
            quality: 'harmful',
            feedback: 'Neutralizing a strong alkali with an acid releases heat on the skin and wastes time that should be spent diluting and washing it away. Neutralizing agents are not used for skin decontamination; water is.',
          },
          {
            text: 'Put on gloves and eye protection, remove his wet sleeve and any jewelry without spreading the chemical, brush off any solid residue, and start irrigating the arm with large amounts of running water at once using the shower or tap',
            quality: 'best',
            feedback: 'Your own protection comes first ([[dev.personal-protective-equipment]]), or you become a second casualty. Contaminated clothing keeps the chemical on the skin. Large volumes of running water dilute and remove the alkali, and it should start within seconds ([[proc.wound-irrigation]]). The safety data sheet confirms what it is.',
          },
          {
            text: 'Irrigate the arm with the bottles of saline from the ambulance',
            quality: 'acceptable',
            feedback: 'Saline is fine for irrigation, but a few bottles run out quickly and alkali needs prolonged washing. An emergency shower or running tap gives an unlimited volume, so use that first and keep the saline for transport.',
          },
          {
            text: 'Cover the arm with a dry dressing and transport quickly so that the hospital can decontaminate him properly',
            quality: 'poor',
            feedback: 'Alkali keeps penetrating and destroying tissue for as long as it is on the skin. Every minute without irrigation deepens the burn, and the best place to start is where the water is, which is here.',
          },
        ],
        after: 'He stands under the emergency shower with the arm in the water stream. You wear gloves and glasses and keep the water running.',
      },
      {
        id: 'how-long',
        situation: [
          'After 15 minutes he says the stinging is much better. The skin still feels slippery when he touches it.',
          'He asks whether he can stop now and go to hospital.',
        ],
        vitals: { hr: 88, bp: '128/78', rr: 16, spo2: 99, on: 'room air', gcs: 15, other: ['Pain 3 out of 10'] },
        question: 'How long should irrigation continue?',
        options: [
          {
            text: 'Stop now, since the pain has settled; that means the chemical is gone',
            quality: 'poor',
            feedback: 'Pain is a poor guide in alkali burns: alkali damages nerve endings and the pain can fade while the injury goes deeper. The slippery feeling shows that alkali is still on the skin.',
          },
          {
            text: 'Continue running-water irrigation for a long time, often an hour or more for a strong alkali, until the slippery feeling is gone, and keep irrigating during transport if it can be done safely; the hospital may test the skin surface pH',
            quality: 'best',
            feedback: 'Strong alkalis bind to tissue and keep penetrating (they dissolve fat and protein), so they need much longer irrigation than most acids. Practice on the exact duration varies; common guidance is to continue until the soapy feel is gone and, in hospital, until a skin surface pH test is near neutral ([[cond.chemical-burns]]).',
          },
          {
            text: 'Stop irrigating, apply an antibiotic ointment and a dressing',
            quality: 'harmful',
            feedback: 'Covering skin that is still contaminated traps the alkali against it, and ointment adds nothing to decontamination. Dressings come after irrigation is complete.',
          },
          {
            text: 'Continue irrigating until the ambulance is ready, then stop for the journey and restart in hospital',
            quality: 'acceptable',
            feedback: 'Extending the irrigation is right. The gap during transport is the weakness: if it can be continued safely on the way (with saline or water), the burn keeps being diluted.',
          },
        ],
        after: 'Irrigation continues during the short transport with saline. On the way he says his left eye has started to sting.',
      },
      {
        id: 'eye',
        situation: [
          'He thinks some spray went round the side of his safety glasses. The left eye is red and watering and he is blinking repeatedly.',
          'He can see your fingers with that eye but says it is "blurry".',
        ],
        vitals: { hr: 98, bp: '130/80', rr: 18, spo2: 99, on: 'room air', gcs: 15, other: ['Left eye red, watering, blurred vision'] },
        question: 'What now?',
        options: [
          {
            text: 'Irrigate the eye immediately and continuously with saline or water, holding the lids open, and tell the hospital that he needs urgent eye assessment on arrival; keep the arm irrigation going if hands allow',
            quality: 'best',
            feedback: 'An alkali in the eye is a true emergency because it can penetrate the cornea within minutes and threaten sight. Irrigation starts at once and is not delayed for an eye specialist, an examination or anesthetic drops. In hospital the eye pH is checked and irrigation continues until it is near neutral.',
          },
          {
            text: 'Tape a pad over the eye to rest it until an eye specialist sees him',
            quality: 'harmful',
            feedback: 'Covering an eye with chemical in it holds the alkali against the surface. The delay to the specialist can cost his sight. Irrigate first, always.',
          },
          {
            text: 'Ask him to rinse the eye himself at the next opportunity while you continue with the arm',
            quality: 'poor',
            feedback: 'The eye now takes priority over the arm, and self-rinsing in a moving ambulance is unlikely to be effective. It needs direct, continuous irrigation with the lids held open.',
          },
          {
            text: 'Give him a few drops of local anesthetic eye drops if carried, then irrigate',
            quality: 'acceptable',
            scope: ADVANCED,
            feedback: 'Anesthetic drops make irrigation far more tolerable and are used where protocols allow ([[drug.local-anesthetics]]). They are only worth it if they do not delay irrigation; if they are not immediately to hand, start with water.',
          },
        ],
        after: 'The eye is irrigated continuously for the rest of the journey. In the emergency department the eye team takes over the eye, and you turn to the arm with the emergency physician.',
      },
      {
        id: 'depth-and-disposition',
        situation: [
          'After more than an hour of irrigation the forearm no longer feels slippery and a pH strip on the skin is near neutral.',
          'There is a patch about 6 by 9 cm that is gray-white, firm and leathery, and he cannot feel a pinprick on it. The skin around it is red and blistered. It does not hurt much.',
          'The area is well under 1% of his body surface.',
        ],
        vitals: { hr: 86, bp: '126/78', rr: 16, temp: 36.7, gcs: 15, other: ['Pain 2 out of 10'] },
        question: 'What do you conclude and arrange?',
        options: [
          {
            text: 'It hardly hurts and is very small, so it is superficial: dress it and discharge with no follow-up',
            quality: 'harmful',
            feedback: 'Little pain and loss of pinprick sensation in a gray, leathery patch suggest a deep burn that has destroyed nerve endings, not a mild one. Alkali burns are often deeper than they look at first and keep developing. Without specialist review the wound may need [[proc.debridement|debridement]] or [[proc.skin-grafting|grafting]] that is never offered.',
          },
          {
            text: 'Ask for a skin biopsy to establish the depth before deciding anything',
            quality: 'poor',
            feedback: 'Burn depth is judged clinically and by watching how the wound evolves; a biopsy is not part of the initial assessment and only delays referral.',
          },
          {
            text: 'Phone the poison center for advice about the product before deciding on referral',
            quality: 'acceptable',
            feedback: 'Poison centers give useful product-specific advice, and for some chemicals (for example hydrofluoric acid) that advice changes treatment. For a known alkali that has already been irrigated, the key step is burn-service referral; the call can happen alongside it.',
          },
          {
            text: 'Treat it as a likely deep partial- to full-thickness [[cond.chemical-burns|chemical burn]]: refer to the burn service (chemical burns are a common referral criterion whatever the size), dress it, document the agent and the irrigation, and make sure the eye is being followed up',
            quality: 'best',
            feedback: 'A gray-white, leathery, insensate area is the appearance of a deep burn ([[proc.burn-assessment]]). Chemical burns are commonly referred for specialist assessment because they progress and are hard to judge early. Recording what the chemical was and how long it was washed helps the burn team.',
          },
        ],
        after: 'The burn service sees him the next day and plans excision and grafting of the central patch. The eye has a superficial injury that heals with treatment from the eye team.',
      },
    ],
    debrief: {
      diagnosis: 'Alkali (sodium hydroxide) [[cond.chemical-burns|chemical burn]] of the forearm, deep centrally, with an alkali splash to the eye.',
      points: [
        'Protect yourself, remove contaminated clothing, brush off solids, then irrigate with large volumes of running water straight away.',
        'Do not neutralize; dilution and removal with water is the treatment for most chemicals on skin.',
        'Alkalis penetrate deeply and need prolonged irrigation, often an hour or more; pain is not a reliable guide to when to stop.',
        'A chemical in the eye is irrigated immediately and continuously, before any other assessment.',
        'Chemical burns are often deeper than they look and are referred to a burn service whatever their size; a few agents (such as hydrofluoric acid) need specific treatment, so identify the product and seek poison-center advice.',
      ],
      pitfalls: [
        'Pouring an acid or other "neutralizer" on the skin.',
        'Stopping irrigation when the pain eases.',
        'Covering a contaminated eye.',
        'Judging depth by pain alone.',
      ],
    },
    refs: ['cond.chemical-burns', 'proc.wound-irrigation', 'dev.personal-protective-equipment', 'proc.burn-assessment', 'proc.burn-dressing', 'proc.skin-grafting', 'drug.local-anesthetics'],
    sources: ['src.burn-care-isbi-2016', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 4. Cellulitis of the leg ─────────────────────────
  {
    id: 'integumentary.case.cellulitis-leg',
    system: 'integumentary',
    title: 'Red, hot, swollen lower leg',
    teaser: 'A 61-year-old whose shin has turned red and painful over two days',
    setting: 'emergency department',
    roles: ['nursing-student', 'medical-student', 'er-nurse', 'er-doctor', 'paramedic'],
    difficulty: 2,
    patient: [
      '61-year-old man who drives a delivery truck. His right lower leg became red, warm and painful two days ago and the redness has spread.',
      'History: [[cond.type-2-diabetes|type 2 diabetes]], [[cond.obesity|obesity]], itchy cracked skin between his toes for months.',
      'Medicines: metformin. Allergies: none known.',
      'He felt shivery last night.',
      'Synthetic patient; all values are teaching values.',
    ],
    stages: [
      {
        id: 'assessment',
        situation: [
          'The front and side of the right shin are red, warm, swollen and tender, with a poorly defined edge. There are no blisters and no dusky or black areas.',
          'There is no fluctuant lump and no pus. The left leg looks normal.',
          'He winces when you press on the red area, but the pain matches what you see.',
        ],
        vitals: { hr: 102, bp: '138/84', rr: 18, spo2: 97, on: 'room air', temp: 38.4, gcs: 15 },
        question: 'What do you do in your first assessment?',
        options: [
          {
            text: 'Send him straight for a leg ultrasound before anyone examines his feet',
            quality: 'acceptable',
            feedback: '[[cond.deep-vein-thrombosis|Deep vein thrombosis]] is a real mimic and can be checked with [[proc.dvt-ultrasound|ultrasound]] when the picture is unclear. But the examination comes first: it finds the portal of entry, any abscess and the systemic signs that decide treatment and setting.',
          },
          {
            text: 'Tell him it is an allergic reaction, give an antihistamine and discharge him',
            quality: 'harmful',
            feedback: 'A hot, tender, spreading area with fever is an infection until shown otherwise, not an allergy (which is usually itchy rather than painful and does not cause fever). Sending him home untreated risks spread to the blood and [[cond.sepsis|sepsis]].',
          },
          {
            text: 'Examine both legs and the feet, including between the toes, feel for a fluctuant collection, screen for sepsis, and mark the edge of the redness with a skin pen and the time',
            quality: 'best',
            feedback: 'Comparing legs helps separate one-sided [[cond.cellulitis|cellulitis]] from two-sided problems such as venous stasis changes. Cracked toe webs from [[cond.fungal-skin-infections|athlete\'s foot]] are a common entry point for bacteria. A fluctuant lump means a [[cond.skin-abscess|skin abscess]] that needs drainage. Fever with a fast pulse prompts [[proc.sepsis-screening|sepsis screening]]. A marked edge lets everyone see whether the [[find.erythema|redness]] spreads or recedes.',
          },
          {
            text: 'Start antibiotics now and examine the rest of him later when the department is quieter',
            quality: 'poor',
            feedback: 'Antibiotics will be needed, but starting without examining the feet and looking for an abscess or a sign of deeper infection risks choosing the wrong treatment and missing a source.',
          },
        ],
        after: 'Between the fourth and fifth toes the skin is white, macerated and cracked. The edge of the redness is marked with the time. He meets two sepsis-screening criteria (temperature and heart rate) but is alert with a normal blood pressure.',
      },
      {
        id: 'results-and-treatment',
        situation: [
          'Blood results are back. A colleague wonders aloud whether it could be gout or a clot, but the pain is in the shin, not a joint.',
        ],
        vitals: { hr: 98, bp: '136/82', rr: 18, spo2: 97, on: 'room air', temp: 38.2, gcs: 15 },
        results: [
          { id: 'lab.wbc-count', label: 'White cell count', value: '13.6 × 10⁹/L', note: 'raised' },
          { id: 'lab.crp', label: 'C-reactive protein', value: '96 mg/L', note: 'raised' },
          { id: 'lab.glucose', label: 'Glucose', value: '248 mg/dL', note: 'high' },
          { id: 'lab.lactate', label: 'Lactate', value: '1.4 mmol/L', note: 'not raised' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '0.9 mg/dL' },
        ],
        question: 'What treatment do you start?',
        options: [
          {
            text: 'Make a small incision in the reddest area to let the infection out',
            quality: 'harmful',
            feedback: 'There is no collection to drain. Cutting into cellulitis without an abscess adds a wound, pain and a route for further infection without helping. [[proc.incision-and-drainage|Incision and drainage]] is for an abscess.',
          },
          {
            text: 'Give broad-spectrum antibiotics that cover resistant staphylococci and Pseudomonas as well, to be safe',
            quality: 'poor',
            feedback: 'For non-purulent cellulitis without special risk factors, guidelines target streptococci first, and broad cover adds side effects, [[cond.c-difficile-infection|Clostridioides difficile]] risk and resistance. Broader cover is reserved for specific situations (for example a penetrating injury, purulence, known colonization or severe infection) per local guidance.',
          },
          {
            text: 'Start an intravenous antibiotic chosen per local guideline for non-purulent cellulitis (mainly against streptococci), raise the leg, treat the toe-web infection, and manage his glucose',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Non-purulent cellulitis with systemic signs (fever, fast pulse) is commonly treated with an intravenous [[drug.antibiotics-skin-soft-tissue|antibiotic]] at first, with the choice set by local guidance and allergies. Elevation reduces swelling and speeds improvement. Treating the [[drug.antifungals|athlete\'s foot]] removes the entry point and lowers the chance of recurrence. High glucose impairs white cell function and [[phys.wound-healing|healing]].',
          },
          {
            text: 'Give an oral antibiotic and arrange review in 48 hours',
            quality: 'acceptable',
            feedback: 'Oral treatment works for many people with cellulitis, and with good follow-up this is reasonable in milder cases. With fever, a fast pulse and high glucose, many clinicians would start intravenously and observe him for a day; agree a low threshold for return.',
          },
        ],
        after: 'He is admitted to a short-stay ward on an intravenous antibiotic, with the leg raised, an antifungal for the toe webs and glucose monitoring.',
      },
      {
        id: 'next-day',
        situation: [
          'Twenty hours later the redness has spread about 1 cm beyond the pen line in one place. The leg is less painful and less swollen.',
          'His temperature is now 37.4 °C and he is eating well. There are no blisters, no dusky areas, no crackling under the skin and no numbness.',
        ],
        vitals: { hr: 84, bp: '132/80', rr: 16, spo2: 98, on: 'room air', temp: 37.4, gcs: 15 },
        question: 'How do you interpret this?',
        options: [
          {
            text: 'Switch to a broader-spectrum antibiotic, because the redness has crossed the line',
            quality: 'poor',
            feedback: 'In the first day or two of treatment, redness can still spread a little because the inflammation lags behind the killing of bacteria. With fever settling and pain improving, the current antibiotic is working. Changing it now adds harm without benefit.',
          },
          {
            text: 'Recognize that slight spread in the first 24 to 48 hours can happen while the patient is otherwise improving; continue the same treatment, keep the leg raised and recheck for warning signs of deeper infection',
            quality: 'best',
            feedback: 'Judge the response on the whole picture: fever, pulse, pain and swelling, not the edge alone. What would change the plan is a sign of [[cond.necrotizing-soft-tissue-infection|necrotizing infection]] (pain out of proportion, rapid spread, bullae, dusky skin, [[find.soft-tissue-crepitus|crepitus]], numbness) or a new abscess.',
          },
          {
            text: 'Ask for an ultrasound of the area to look for a hidden abscess',
            quality: 'acceptable',
            feedback: 'Bedside ultrasound can find a collection that the hand cannot, and is reasonable if there is a firm lump or no improvement. Here he is improving, so it is not essential.',
          },
          {
            text: 'Stop the antibiotic, since the infection is not responding, and watch him',
            quality: 'harmful',
            feedback: 'He is responding: the fever is falling and pain is easing. Stopping treatment now risks the infection returning and spreading.',
          },
        ],
        after: 'By 48 hours he has no fever and the redness is fading inside the pen line. The team plans discharge.',
      },
      {
        id: 'discharge',
        situation: [
          'The redness is fainter and the swelling is down. He asks how to stop it coming back; his father "had this every year".',
          'His HbA1c, sent on admission, has come back high.',
        ],
        vitals: { hr: 78, bp: '130/78', rr: 14, temp: 36.9 },
        results: [{ id: 'lab.hba1c', label: 'HbA1c', value: '8.9%', note: 'above his target' }],
        question: 'What is the best discharge plan?',
        options: [
          {
            text: 'Keep him on intravenous antibiotics until every trace of redness has gone',
            quality: 'poor',
            feedback: 'Redness can take days to fade after the infection is controlled. Once he is clinically better and can take tablets, switching to oral treatment to complete the course is usual and gets him home sooner.',
          },
          {
            text: 'Switch to an oral antibiotic to complete the course, and give him written advice to return if it worsens',
            quality: 'acceptable',
            feedback: 'This finishes treatment safely. It misses the chance to prevent the next episode: his toe webs, leg swelling and diabetes are the risk factors he can change.',
          },
          {
            text: 'Tell him to soak the leg in hot water each evening to "draw out" any remaining infection',
            quality: 'harmful',
            feedback: 'Hot soaks soften skin, and in a person with diabetes who may have reduced foot sensation ([[cond.peripheral-neuropathy|neuropathy]]) they can cause an unnoticed burn. They do not treat infection.',
          },
          {
            text: 'Switch to an oral antibiotic to finish the course; continue the antifungal and teach daily foot and toe-web care and skin moisturizing; advise leg elevation; arrange diabetes follow-up for the high HbA1c; explain warning signs of recurrence or spread',
            quality: 'best',
            feedback: 'Recurrent cellulitis is common, and treating the risk factors (broken skin between the toes, swelling and [[find.edema|edema]] or [[cond.lymphedema|lymphedema]], poor glucose control) lowers it. [[drug.emollients|Moisturizers]] keep the skin barrier intact ([[phys.skin-barrier]]).',
          },
        ],
        after: 'He goes home on oral antibiotics with a foot-care plan and a diabetes clinic appointment.',
      },
    ],
    debrief: {
      diagnosis: 'Non-purulent [[cond.cellulitis|cellulitis]] of the right lower leg with systemic signs, entry through [[cond.fungal-skin-infections|tinea pedis]], in a man with poorly controlled diabetes.',
      points: [
        'Cellulitis is usually one-sided; red legs on both sides suggest a mimic such as venous stasis changes.',
        'Look for the portal of entry (toe webs, ulcers, wounds) and for an abscess, which needs drainage rather than antibiotics alone.',
        'Mark the edge with the time, but judge progress on fever, pain, pulse and swelling; slight early spread is common.',
        'Non-purulent cellulitis is treated mainly against streptococci; broader cover is for specific risk factors, per local guidance.',
        'Pain out of proportion, bullae, dusky skin, crepitus or numbness mean possible necrotizing infection: escalate at once.',
        'Prevent recurrence: treat tinea, control edema and glucose, care for the skin barrier.',
      ],
      pitfalls: [
        'Labelling both-sided red legs as cellulitis.',
        'Changing antibiotics because the redness crossed the line in the first day.',
        'Missing an abscess or a necrotizing infection.',
        'Forgetting the toe webs.',
      ],
    },
    refs: [
      'cond.cellulitis', 'cond.skin-abscess', 'cond.deep-vein-thrombosis', 'cond.fungal-skin-infections', 'cond.necrotizing-soft-tissue-infection',
      'drug.antibiotics-skin-soft-tissue', 'drug.antifungals', 'find.erythema', 'proc.sepsis-screening', 'proc.skin-examination',
    ],
    sources: ['src.ssti-idsa-2014', 'src.openstax-ap2e'],
    review: 'draft',
  },

  // ───────────────────────── 5. Necrotizing soft-tissue infection ─────────────────────────
  {
    id: 'integumentary.case.necrotizing-infection',
    system: 'integumentary',
    title: 'Severe pain and a small dusky patch after a minor wound',
    teaser: 'A 54-year-old whose graze on the shin hurts far more than it looks',
    setting: 'emergency department',
    roles: ['paramedic', 'er-nurse', 'er-doctor', 'medical-student'],
    difficulty: 3,
    patient: [
      '54-year-old man who grazed his left shin on a garden fence three days ago. Since last night the leg has become extremely painful.',
      'History: [[cond.type-2-diabetes|type 2 diabetes]], high blood pressure. Drinks about four beers most days.',
      'Medicines: metformin, lisinopril. Allergies: none known.',
      'He took ibuprofen at home for the pain without relief.',
      'Synthetic patient; all values are teaching values.',
    ],
    stages: [
      {
        id: 'triage',
        situation: [
          'He is pale, sweating and groaning, and rates the pain 10 out of 10. He flinches when the sheet touches his leg.',
          'Around the healing graze there is an area of faint redness about 8 cm across, with a small dusky purple patch in the middle. The swelling and tenderness extend well beyond the redness, up toward the knee.',
          'There is no pus and no obvious collection.',
        ],
        vitals: { hr: 122, bp: '104/64', rr: 24, spo2: 96, on: 'room air', temp: 38.7, gcs: 15, other: ['Pain 10 out of 10, much worse than the skin appearance suggests'] },
        question: 'What is your first move?',
        options: [
          {
            text: 'Treat it as cellulitis: give an oral antibiotic and a stronger painkiller, and review in the morning',
            quality: 'harmful',
            feedback: 'Pain far out of proportion to the skin, tenderness beyond the redness, a dusky center and signs of [[cond.sepsis|sepsis]] are the warning features of [[cond.necrotizing-soft-tissue-infection|necrotizing infection]], which spreads along the fascia faster than it shows on the skin. Hours of delay can cost the limb or his life.',
          },
          {
            text: 'Give strong analgesia and wait an hour to see whether the pain settles before deciding',
            quality: 'poor',
            feedback: 'Relieving pain is right, but waiting to see whether it settles misses the point: pain out of proportion is itself the warning sign. The hour is better spent starting sepsis treatment and getting a surgeon.',
          },
          {
            text: 'Start sepsis care, give analgesia and ask the emergency physician to see him within minutes, flagging that the pain is out of proportion',
            quality: 'acceptable',
            feedback: 'This gets the right things moving and puts the key observation into words, which is what nurses, paramedics and students should do. The step that most changes outcome, calling the surgeon, still depends on someone else noticing; name the concern of necrotizing infection explicitly.',
          },
          {
            text: 'Suspect a necrotizing soft-tissue infection: escalate to the senior emergency physician and call the surgical team now, start the [[proc.sepsis-bundle|sepsis bundle]] (blood cultures, lactate, intravenous access and fluids), mark the edges of redness and swelling with the time, and give analgesia',
            quality: 'best',
            feedback: 'Pain out of proportion, swelling beyond the redness and systemic toxicity are the early clues, often before the skin shows bullae, necrosis or [[find.soft-tissue-crepitus|crepitus]]. The treatment is surgical, so the surgeon is called at the moment of suspicion, not after tests confirm it. Sepsis care runs in parallel.',
          },
        ],
        after: 'The senior physician agrees and phones the on-call surgeon. Blood cultures are drawn and fluids started.',
      },
      {
        id: 'results',
        situation: [
          'Within 40 minutes the dusky area has grown and the swelling has reached the knee.',
          'The blood results come back.',
        ],
        vitals: { hr: 126, bp: '94/58', rr: 26, spo2: 95, on: 'room air', temp: 38.9, gcs: 15, other: ['First liter of fluid running'] },
        results: [
          { id: 'lab.wbc-count', label: 'White cell count', value: '21.4 × 10⁹/L', note: 'high' },
          { id: 'lab.sodium', label: 'Sodium', value: '129 mmol/L', note: 'low' },
          { id: 'lab.creatinine', label: 'Creatinine', value: '1.9 mg/dL', note: 'raised from his usual 0.9' },
          { id: 'lab.glucose', label: 'Glucose', value: '310 mg/dL', note: 'high' },
          { id: 'lab.lactate', label: 'Lactate', value: '3.9 mmol/L', note: 'raised' },
          { id: 'lab.creatine-kinase', label: 'Creatine kinase', value: '1,850 U/L', note: 'raised: muscle damage' },
          { id: 'lab.crp', label: 'C-reactive protein', value: '280 mg/L', note: 'very high' },
        ],
        question: 'What do you do now?',
        options: [
          {
            text: 'Wait for a CT scan to confirm the diagnosis before giving antibiotics, so that cultures are not affected',
            quality: 'poor',
            feedback: 'Blood cultures are already drawn, and delaying antibiotics in septic shock increases harm. Imaging must never delay either antibiotics or surgery when the clinical picture fits.',
          },
          {
            text: 'Give a single narrow-spectrum antibiotic for cellulitis and admit him to a general ward',
            quality: 'harmful',
            feedback: 'Necrotizing infections can be caused by mixed bacteria or by toxin-producing streptococci or clostridia, so narrow cover is unsafe. A general ward does not provide the monitoring a patient in early shock needs, and the definitive treatment, surgery, is missing.',
          },
          {
            text: 'Give broad-spectrum intravenous antibiotics now per local guideline for necrotizing infection (usually a combination that includes an agent that suppresses toxin production), continue fluid resuscitation, and have the surgeon assess him at the bedside now for theatre',
            quality: 'best',
            scope: PRESCRIBER,
            feedback: 'Antibiotics are started within the hour in suspected septic shock and must cover the range of organisms involved; the exact combination follows local guidance ([[drug.antibiotics-skin-soft-tissue]]). Raised lactate, low blood pressure, kidney injury and raised [[lab.creatine-kinase|creatine kinase]] show the infection is already affecting muscle, kidneys and circulation. Antibiotics alone cannot reach dead tissue: surgical [[proc.debridement|debridement]] is the treatment.',
          },
          {
            text: 'Give the antibiotics and fluids now, and arrange a CT scan while the surgeon is on the way',
            quality: 'acceptable',
            feedback: 'Antibiotics and fluids are right. Imaging can help define the extent, but only if it does not delay surgery; if the surgeon is ready, theatre comes first. Do not let the scanner become the bottleneck.',
          },
        ],
        after: 'Antibiotics run in. The surgeon examines him and asks for a quick CT while theatre is being prepared, because the scanner is next door.',
      },
      {
        id: 'ct-twist',
        situation: [
          'The CT report says: "Marked subcutaneous swelling and fluid along the fascia of the lower leg. No gas seen."',
          'A junior doctor says, "No gas, so it is probably not necrotizing. Maybe we can hold off on theatre."',
          'Meanwhile a tense blister has appeared on the dusky patch, and the skin there no longer feels a pinprick.',
        ],
        vitals: { hr: 128, bp: '92/56', rr: 26, spo2: 95, on: '2 L/min nasal cannula', temp: 38.8, gcs: 15 },
        question: 'How do you respond?',
        options: [
          {
            text: 'Explain that no gas on CT does not rule out necrotizing infection; the new bulla, skin numbness and rapid spread make it more likely, so he goes to theatre now',
            quality: 'best',
            feedback: 'Gas is present in only some necrotizing infections, especially early or with streptococcal disease. Bullae, [[find.skin-necrosis-and-eschar|skin necrosis]], loss of sensation (nerves dying in the tissue) and fast spread are clinical signs that outweigh a negative scan. The diagnosis is confirmed in theatre by what the surgeon finds.',
          },
          {
            text: 'Cancel theatre and continue antibiotics, since the scan shows no gas',
            quality: 'harmful',
            feedback: 'This is the dangerous trap: a reassuring scan overriding a deteriorating patient. Without debridement the infection keeps spreading along the fascia and his shock deepens.',
          },
          {
            text: 'Repeat the CT in 12 hours to see whether gas appears',
            quality: 'poor',
            feedback: 'Twelve hours of untreated necrotizing infection can be the difference between debridement and amputation or death. Waiting for gas waits for a late sign.',
          },
          {
            text: 'Ask the surgeon to make a small exploratory incision at the bedside to look at the fascia before deciding',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'Some surgeons do a small bedside exploration (looking for gray fascia, thin dishwater-like fluid and tissue that separates easily) when the diagnosis is in doubt. Here the signs are already clear, so it adds a step; the operating room is where exploration and debridement happen together.',
          },
        ],
        after: 'He is booked for immediate surgery. While theatre is prepared his blood pressure falls further.',
      },
      {
        id: 'shock-before-theatre',
        situation: [
          'He has had 30 mL/kg of crystalloid. He is now confused about where he is and his feet are mottled.',
          'The anesthetist asks whether to delay surgery "until he is more stable".',
        ],
        vitals: { hr: 134, bp: '82/48', rr: 28, spo2: 94, on: '4 L/min nasal cannula', temp: 38.9, gcs: 14, other: ['[[find.mottling|Mottled]] knees and feet', 'Urine output low'] },
        question: 'What do you recommend?',
        options: [
          {
            text: 'Keep giving fluid boluses until his blood pressure is normal, and only then go to theatre',
            quality: 'poor',
            feedback: 'Fluid alone has not restored his pressure, and more boluses risk overload while the source of the shock keeps growing. Stability will not come before source control.',
          },
          {
            text: 'Treat this as [[cond.septic-shock|septic shock]]: start a vasopressor such as [[norepinephrine]] per protocol (peripherally if needed while central access is placed), involve critical care, and take him to theatre without waiting for full stability, because source control is the treatment',
            quality: 'best',
            scope: PHYSICIAN,
            feedback: 'Low blood pressure after adequate fluid, with confusion and mottling, is septic shock. A vasopressor supports perfusion while the anesthetist manages him in theatre. In necrotizing infection the dead, infected tissue drives the shock, so waiting to stabilize before debridement can mean never stabilizing.',
          },
          {
            text: 'Postpone surgery until the morning list when a senior surgeon and full team are available',
            quality: 'harmful',
            feedback: 'Necrotizing infection is a surgical emergency. Every hour of delay increases the tissue lost and the risk of death; the operation happens now with the team that is available.',
          },
          {
            text: 'Start the vasopressor and transfer him to the intensive care unit to stabilize first, then reconsider theatre',
            quality: 'acceptable',
            scope: PHYSICIAN,
            feedback: 'Vasopressor support and critical care are right. Making theatre conditional on stabilization in intensive care is the weakness: it risks the same delay. Intensive care is where he goes after the debridement.',
          },
        ],
        after: 'He goes to theatre on norepinephrine. The surgeon finds gray, dead fascia and thin, cloudy fluid along the lower leg and removes all dead tissue back to bleeding, healthy tissue. Samples go to the laboratory.',
      },
      {
        id: 'after-surgery',
        situation: [
          'He is in intensive care after surgery, ventilated, with a large open wound on the left leg dressed by the surgeon.',
          'His vasopressor dose is already lower. His creatinine is 2.2 mg/dL and creatine kinase is still raised.',
        ],
        vitals: { hr: 108, bp: '106/62', rr: 16, spo2: 97, on: 'ventilator, FiO2 0.35', temp: 38.1, other: ['Norepinephrine running, being reduced'] },
        question: 'What is the plan for the next 24 hours?',
        options: [
          {
            text: 'Stop the antibiotics now that the dead tissue has been removed',
            quality: 'harmful',
            feedback: 'Surgery removes the bulk of infection, but antibiotics continue until no further debridement is needed and he has improved clinically; the regimen is then narrowed using the culture results.',
          },
          {
            text: 'Close the wound primarily as soon as possible to reduce fluid loss',
            quality: 'poor',
            feedback: 'Infected wounds are left open after debridement so that they can be inspected and drained. Closing early can trap infection. Closure or [[proc.skin-grafting|skin grafting]] comes later, once the wound is clean.',
          },
          {
            text: 'Plan a return to theatre for a second look within about 24 hours, continue broad antibiotics and narrow them when cultures return, watch the kidneys and muscle enzymes, and start nutrition early',
            quality: 'best',
            feedback: 'Necrotizing infection often needs repeated debridement, so a planned second look is standard. Culture results allow the antibiotics to be focused. [[cond.acute-kidney-injury|Acute kidney injury]] from shock and muscle breakdown ([[cond.rhabdomyolysis|rhabdomyolysis]]) needs close monitoring, and large wounds increase protein needs for [[phys.wound-healing|healing]].',
          },
          {
            text: 'Watch the wound and return to theatre only if the redness spreads again',
            quality: 'acceptable',
            feedback: 'Re-operating on clinical worsening is reasonable, but because hidden spread is common, most teams plan a second look rather than waiting for skin signs. Discuss the plan with the surgeon.',
          },
        ],
        after: 'At the second look a small further area is debrided. After several days his kidneys recover. Weeks later the wound is managed with [[proc.negative-pressure-wound-therapy|negative-pressure therapy]] and then grafted.',
      },
    ],
    debrief: {
      diagnosis: '[[cond.necrotizing-soft-tissue-infection|Necrotizing soft-tissue infection]] of the lower leg after a minor graze, with [[cond.septic-shock|septic shock]], acute kidney injury and muscle involvement.',
      points: [
        'Pain out of proportion to the skin, tenderness or swelling beyond the redness, and systemic toxicity are the early clues; bullae, necrosis, crepitus and numbness come later.',
        'Call the surgeon at the moment of suspicion; surgery is both the diagnosis and the treatment.',
        'Give broad-spectrum antibiotics per local guideline and run the [[proc.sepsis-bundle|sepsis bundle]] in parallel, never instead of surgery.',
        'A CT without gas does not exclude necrotizing infection; imaging must never delay theatre.',
        'Do not wait for full stability: source control is what reverses the shock. Plan a second look and narrow antibiotics on culture results.',
      ],
      pitfalls: [
        'Calling it cellulitis because the skin looks mild.',
        'Waiting for gas on imaging or for the morning list.',
        'Treating the pain without asking why it is so severe.',
        'Ignoring a raised creatine kinase, low sodium or rising creatinine in a "skin" infection.',
      ],
    },
    refs: [
      'cond.necrotizing-soft-tissue-infection', 'cond.cellulitis', 'cond.septic-shock', 'cond.sepsis', 'proc.sepsis-bundle', 'proc.debridement',
      'drug.antibiotics-skin-soft-tissue', 'find.soft-tissue-crepitus', 'find.skin-necrosis-and-eschar', 'cond.acute-kidney-injury', 'cond.toxic-shock-syndrome',
    ],
    sources: ['src.ssti-idsa-2014', 'src.ssc-2021', 'src.sepsis3-2016'],
    review: 'draft',
  },
];

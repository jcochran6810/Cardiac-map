import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Integumentary courses B: "Skin emergencies", "Skin diagnostics and treatment" and "The skin and the rest of the
 * body". The lessons teach from the canonical pages and link to them for detail; no patient-specific doses or fluid
 * volumes are given. Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const BURN_RESUS = 'src.burn-resus-aba-2023';
const ISBI = 'src.burn-care-isbi-2016';
const PI_STAGING = 'src.pressure-injury-staging-2016';
const PI_GUIDE = 'src.pressure-injury-guideline-2019';
const SSTI = 'src.ssti-idsa-2014';
const IWGDF = 'src.diabetic-foot-iwgdf-2023';
const FROSTBITE = 'src.frostbite-wms-2024';
const HYPOTHERMIA = 'src.hypothermia-wms-2019';
const HEAT = 'src.heat-illness-wms-2024';
const SJS = 'src.sjs-ten-uk-2016';
const MELANOMA = 'src.melanoma-aad-2019';
const ATOPIC = 'src.atopic-dermatitis-aad-2023';
const PSORIASIS = 'src.psoriasis-topical-aad-2021';
const ACNE = 'src.acne-aad-2024';
const AHA = 'src.aha-ecc-2025';
const SSC = 'src.ssc-2021';
const SEPSIS3 = 'src.sepsis3-2016';
const ANAPHYLAXIS = 'src.anaphylaxis-2020';
const DRUG_ALLERGY = 'src.drug-allergy-2022';
const ADA = 'src.ada-standards';
const STEWARDSHIP = 'src.stewardship-idsa-2016';

const EMERG = 'integumentary.course.emergencies';
const TREAT = 'integumentary.course.diagnostics-and-treatment';
const INTEG = 'integumentary.course.integration';

/** A lesson check question: id '<lessonId>.c<n>' */
const check = (
  lessonId: string,
  n: number,
  topic: string,
  type: Question['type'],
  difficulty: Question['difficulty'],
  stem: string,
  options: string[],
  answer: number,
  explanation: string,
  refs: string[],
  sources: string[],
): Question => ({ id: `${lessonId}.c${n}`, topic, type, stem, options, answer, explanation, refs, difficulty, sources });

export const PART: ModuleCourse[] = [
  // ─── Course 4: Skin emergencies ───────────────────────────────────────────
  {
    id: EMERG,
    system: 'integumentary',
    title: 'Skin emergencies',
    summary:
      'Recognize the skin conditions that threaten life or limb: major burns, chemical and electrical injury, necrotizing infection, severe drug reactions, heat stroke, hypothermia and frostbite. Each lesson names the first actions and the reasons for urgency.',
    audience:
      'EMTs, paramedics, nurses, students and doctors who meet emergencies. It assumes the foundations course (skin layers, thermoregulation, wound healing) and basic first aid.',
    level: 'core',
    prerequisites: ['integumentary.course.foundations', 'integumentary.course.assessment'],
    sources: [OPENSTAX, BURN_RESUS, ISBI, SSTI, SJS, HEAT, HYPOTHERMIA, FROSTBITE, AHA],
    review: 'draft',
    lessons: [
      // 1 ─ major burns
      {
        id: `${EMERG}.major-burns`,
        title: 'Major burns',
        objectives: [
          'Describe the first actions for a major burn in order: stop the burning, airway, breathing, circulation, cooling and covering.',
          'Explain why a large burn causes shock hours after the injury even without bleeding.',
          'Recognize the features that make a burn "major" and call for a burn service.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'A burn is a whole-body injury',
            body: [
              'A [[cond.thermal-burns|thermal burn]] destroys skin, the organ that holds in water and heat and keeps out microbes. A large burn therefore threatens the whole body, not just the burned area.',
              'Heat damage follows a pattern of zones ([[phys.burn-response|burn zones]]): a dead centre, a surrounding zone of poor blood flow that can still be saved or lost, and an outer zone of inflammation.',
              'What you do in the first hours decides whether the middle zone survives. Cooling, warmth for the rest of the body and good perfusion all help.',
            ],
          },
          {
            title: 'First actions, in order',
            body: [
              'Safety first, then stop the burning: remove the person from the source, put out flames, remove clothing and jewelry that are not stuck to the skin.',
              'Airway: soot around the mouth, singed nasal hair, hoarseness, [[find.stridor|stridor]] or a burn in an enclosed space suggest [[cond.smoke-inhalation|smoke inhalation]]. Airway swelling can worsen over hours, so senior airway help is needed early.',
              'Breathing: think of [[cond.carbon-monoxide-poisoning|carbon monoxide poisoning]]; a normal [[proc.pulse-oximetry|pulse oximeter]] reading does not exclude it.',
              'Circulation: a burn does not cause shock in the first minutes. Early shock points to another injury, such as bleeding from a fall or blast.',
              'Cool the burn wound with cool running water, then cover it loosely with clean non-stick film or dressing ([[proc.burn-dressing|burn first aid]]). Keep the rest of the patient warm: large burns lose heat fast and [[cond.hypothermia|hypothermia]] worsens outcome.',
            ],
          },
          {
            title: 'Burn shock',
            body: [
              'Over the following hours, inflammation makes capillaries leaky throughout the body. Plasma moves out of the vessels into the tissues, causing swelling and [[find.hypovolemia|loss of circulating volume]].',
              'In larger burns this needs planned intravenous fluids ([[proc.burn-fluid-resuscitation|burn fluid resuscitation]]). Formulas give a starting estimate from body weight and burn size; the rate is then adjusted to urine output and perfusion.',
              'Too little fluid risks [[cond.acute-kidney-injury|acute kidney injury]] and deepening of the burn; too much causes swelling, [[cond.compartment-syndrome|compartment syndrome]] and lung edema. Both errors are dangerous.',
            ],
          },
          {
            title: 'Which burns are major',
            body: [
              'Size: an accurate estimate of the percentage of body surface area that is partial or full thickness ([[proc.burn-assessment|burn assessment]]). Superficial (red, unblistered) skin is not counted.',
              'Site: face, hands, feet, genitals, perineum and major joints, because of function and airway risk.',
              'Type: [[cond.chemical-burns|chemical]], [[cond.electrical-injury|electrical]] and inhalation injury; circumferential full-thickness burns that may need [[proc.escharotomy|escharotomy]].',
              'Patient: very young or old, pregnancy, serious illness, or suspected non-accidental injury. Exact referral criteria differ between burn services; follow local guidance.',
            ],
          },
        ],
        activity: {
          id: 'tool.burn-surface-area-trainer',
          prompt:
            'In practice mode, estimate the total area of three synthetic burns before you see the answer. Note which areas you counted that were only superficial, and how your estimate changed after the regional breakdown.',
        },
        checks: [
          check(`${EMERG}.major-burns`, 1, 'Burns', 'decision', 2,
            'Ten minutes after a house fire an adult with burns to the chest and arms has a heart rate of 130/min and a blood pressure of 78/40 mmHg. What is the most important conclusion?',
            [
              'This is expected burn shock and needs a larger fluid formula',
              'Shock this early is unlikely to come from the burn; look for another cause such as bleeding or carbon monoxide',
              'The burn must be full thickness and needs immediate grafting',
              'The patient is in pain and needs only analgesia',
            ],
            1,
            'Burn shock develops over hours as capillaries leak; early hypotension suggests another injury (bleeding, a fall, a blast) or poisoning. Assuming it is burn shock risks missing a treatable cause.',
            ['cond.thermal-burns', 'phys.burn-response', 'cond.hemorrhagic-shock'], [ISBI, BURN_RESUS]),
          check(`${EMERG}.major-burns`, 2, 'Burns', 'safety', 1,
            'Which first-aid action for a large burn is harmful?',
            [
              'Removing jewelry from a burned hand',
              'Covering the burn loosely with clean film',
              'Packing the whole body in ice to cool the burns',
              'Keeping the unburned parts of the patient warm',
            ],
            2,
            'Ice narrows skin vessels, can deepen the injury and makes [[cond.hypothermia|hypothermia]] likely in large burns. Cool the wound with cool running water and keep the patient warm.',
            ['proc.burn-dressing', 'cond.hypothermia'], [ISBI]),
          check(`${EMERG}.major-burns`, 3, 'Burns', 'interpretation', 2,
            'A burn patient has a hoarse voice, soot in the nostrils and was trapped in a closed room. Why does this matter even if they are talking normally now?',
            [
              'Airway swelling can increase over the next hours and may block the airway',
              'Hoarseness shows the burn is full thickness',
              'It means the burn area must be counted twice',
              'It rules out carbon monoxide poisoning',
            ],
            0,
            'Heat and smoke injure the upper airway, and swelling tends to increase over hours, especially once fluids are given. Early senior airway assessment is needed; talking now does not guarantee a safe airway later.',
            ['cond.smoke-inhalation', 'cond.upper-airway-obstruction', 'find.stridor'], [ISBI]),
        ],
        summary: [
          'Stop the burning, then airway, breathing and circulation; cool the wound, cover it and keep the patient warm.',
          'Burn shock comes from capillary leak over hours; early shock means look for another cause.',
          'Size, site, type and patient factors decide referral to a burn service.',
        ],
      },

      // 2 ─ chemical and electrical
      {
        id: `${EMERG}.chemical-and-electrical`,
        title: 'Chemical and electrical injury',
        objectives: [
          'Explain why chemical burns need prolonged irrigation and why alkalis are often worse than acids.',
          'Explain why a small skin wound after electrical injury can hide deep muscle damage.',
          'List the heart, muscle and kidney problems to look for after electrical injury.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Chemicals keep burning',
            body: [
              'A heat source stops when it is removed. A chemical keeps damaging tissue until it is removed or diluted, so the injury can deepen for minutes to hours ([[cond.chemical-burns|chemical burns]]).',
              'Acids tend to coagulate tissue, which forms a crust that limits penetration. Alkalis (cement, drain cleaners, oven cleaners) dissolve tissue (liquefactive necrosis) and penetrate deeper, so they are often more serious than they look.',
              'Some chemicals also poison the whole body. Hydrofluoric acid, for example, binds calcium and can cause dangerous changes in blood calcium and heart rhythm; it needs specialist advice.',
            ],
          },
          {
            title: 'Decontaminate first',
            body: [
              'Protect yourself with gloves and eye protection; staff can be burned by the same chemical.',
              'Remove contaminated clothing. Brush off dry powder before wetting the skin, then irrigate with large volumes of water for a long time ([[proc.wound-irrigation|irrigation]]). Alkalis often need longer irrigation than acids.',
              'Do not try to neutralize an acid with an alkali or the reverse: the reaction produces heat and delays irrigation.',
              'Eyes take priority: a chemical in the eye is an emergency that needs continuous irrigation and urgent eye assessment.',
              'Identify the product (label, safety data sheet) and contact a poison center for specific antidotes or treatments.',
            ],
          },
          {
            title: 'Electricity travels inside',
            body: [
              'Current flows through the body between the contact points ([[cond.electrical-injury|electrical injury]]). Skin has high resistance; once current passes it, it runs through nerves, vessels and muscle and generates heat deep in the limb.',
              'So the entry and exit wounds may be small while muscle along the path is badly damaged. Judging the injury by the skin wound underestimates it.',
              'High-voltage injury carries the highest risk of deep tissue damage. Lightning is different again: a very brief, very high current that often causes cardiac or respiratory arrest with relatively little skin burn.',
            ],
          },
          {
            title: 'Heart, muscle and kidneys',
            body: [
              'Heart: current can cause [[ventricular-fibrillation|ventricular fibrillation]] or other arrhythmias. An ECG ([[tool.ecg-12-lead|12-lead ECG]]) is part of the assessment; monitoring decisions depend on voltage, symptoms and the ECG.',
              'Muscle: damaged muscle releases myoglobin and potassium ([[cond.rhabdomyolysis|rhabdomyolysis]]). Dark urine ([[find.myoglobinuria|myoglobinuria]]) and a rising [[lab.creatine-kinase|creatine kinase]] are warnings.',
              'Kidneys: myoglobin can injure the kidneys ([[cond.acute-kidney-injury|acute kidney injury]]); fluids are given with that in mind.',
              'Limbs: swelling of deep muscle inside its fascia can cause [[cond.compartment-syndrome|compartment syndrome]]. Check limbs repeatedly for pain on passive stretch and for neurovascular change.',
            ],
          },
        ],
        activity: {
          id: 'tool.rhabdo-ck-trends',
          prompt:
            'Follow a synthetic muscle-injury course and watch how creatine kinase and potassium change over the first days. Note when the kidney markers start to move compared with creatine kinase.',
        },
        checks: [
          check(`${EMERG}.chemical-and-electrical`, 1, 'Chemical injury', 'decision', 1,
            'A worker has dry cement powder on the forearm, which is starting to sting. What is the best first action after protecting yourself?',
            [
              'Apply vinegar to neutralize the alkali',
              'Cover with a dry dressing and transport',
              'Wash briefly with water and then apply a cream',
              'Brush off the dry powder, remove contaminated clothing, then irrigate with large volumes of water for a prolonged time',
            ],
            3,
            'Cement is alkaline and keeps penetrating; dry powder is brushed off first and the skin then irrigated for a long time. Neutralizing produces heat and delays irrigation.',
            ['cond.chemical-burns', 'proc.wound-irrigation'], [ISBI]),
          check(`${EMERG}.chemical-and-electrical`, 2, 'Electrical injury', 'interpretation', 2,
            'After a high-voltage contact, an adult has a small burn on the hand and another on the foot, but the calf is tense and very painful. What best explains this?',
            [
              'Current passed through deep tissue and heated muscle along its path, which is now swelling',
              'The skin burns are full thickness, so the pain is referred from them',
              'Electrical injury only affects the skin at the contact points',
              'This is anxiety after the event',
            ],
            0,
            'Skin resistance is overcome and current runs through muscle, heating it; the swollen calf suggests deep muscle injury and possible compartment syndrome, which needs urgent senior review.',
            ['cond.electrical-injury', 'cond.compartment-syndrome', 'find.pain-on-passive-stretch'], [ISBI]),
          check(`${EMERG}.chemical-and-electrical`, 3, 'Electrical injury', 'recall', 2,
            'Which finding after electrical injury most suggests muscle breakdown that threatens the kidneys?',
            [
              'Pale skin around the entry wound',
              'Dark, cola-colored urine',
              'Tingling in the fingers that settles within minutes',
              'A blister at the exit wound',
            ],
            1,
            'Dark urine suggests myoglobin from broken-down muscle ([[cond.rhabdomyolysis|rhabdomyolysis]]), which can cause [[cond.acute-kidney-injury|acute kidney injury]]; creatine kinase and kidney function are checked.',
            ['find.myoglobinuria', 'cond.rhabdomyolysis', 'lab.creatine-kinase'], [OPENSTAX]),
        ],
        summary: [
          'Chemicals keep burning: protect yourself, brush off powder, irrigate long and do not neutralize.',
          'Alkalis penetrate deeper than most acids; eyes are an emergency.',
          'Electrical injury is deeper than it looks: check the heart rhythm, muscle, urine and kidneys, and limb compartments.',
        ],
      },

      // 3 ─ necrotizing infection
      {
        id: `${EMERG}.necrotizing-infection`,
        title: 'Necrotizing soft-tissue infection',
        objectives: [
          'Recognize the early warning signs of necrotizing soft-tissue infection, especially pain out of proportion to what is seen.',
          'Explain why surgery, not antibiotics alone, is the key treatment.',
          'Distinguish it from ordinary cellulitis at the bedside.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'An infection that spreads along the fascia',
            body: [
              '[[cond.necrotizing-soft-tissue-infection|Necrotizing soft-tissue infection]] (often called necrotizing fasciitis) spreads quickly along the deep fascia and fat, killing tissue as it goes.',
              'Bacteria and their toxins clot small vessels. Tissue dies faster than the skin shows, and antibiotics cannot reach dead tissue well.',
              'It can follow a minor cut, an injection site, surgery or have no obvious entry point. Diabetes, immune suppression and injecting drug use increase risk, but healthy people are also affected.',
            ],
          },
          {
            title: 'Warning signs',
            body: [
              'Pain out of proportion to what you can see is the classic early clue: severe pain with only mild redness.',
              'Rapid spread over hours, tense swelling beyond the red area, and skin that turns dusky, purple or gray.',
              'Later signs: [[find.blisters|blisters]] (sometimes with dark fluid), numbness of the skin as nerves die, [[find.soft-tissue-crepitus|crepitus]] from gas, and [[find.skin-necrosis-and-eschar|skin necrosis]].',
              'Systemic illness: fever, fast heart rate, low blood pressure, confusion. This is [[cond.sepsis|sepsis]] and may progress to [[cond.septic-shock|septic shock]] or [[cond.toxic-shock-syndrome|toxic shock syndrome]].',
            ],
          },
          {
            title: 'Not just a bad cellulitis',
            body: [
              '[[cond.cellulitis|Cellulitis]] is tender and red but the pain matches the redness, and it improves within a day or two of antibiotics.',
              'Suspect a necrotizing infection when pain is severe, the patient looks unwell, the skin changes color or blisters, or a "cellulitis" worsens despite antibiotics.',
              'Blood tests and scoring systems can support suspicion but cannot rule it out. Imaging must not delay surgical review when suspicion is high.',
            ],
          },
          {
            title: 'Treatment: time is tissue',
            body: [
              'Urgent surgical exploration and removal of dead tissue ([[proc.debridement|debridement]]) is the main treatment, often repeated over several days. Surgery confirms the diagnosis.',
              'Broad-spectrum intravenous antibiotics are started at once, usually including an agent that suppresses bacterial toxin production ([[drug.antibiotics-skin-soft-tissue|antibiotics for skin infection]]); choices follow local guidance.',
              'Resuscitation follows sepsis principles ([[proc.sepsis-bundle|sepsis bundle]]): fluids, blood cultures, [[lab.lactate|lactate]], and intensive care when needed.',
              'After surgery, large wounds may need [[proc.negative-pressure-wound-therapy|negative-pressure therapy]] and [[proc.skin-grafting|skin grafting]].',
            ],
          },
        ],
        activity: {
          id: 'tool.sepsis-screening-trainer',
          prompt:
            'Screen a synthetic patient with a rapidly spreading soft-tissue infection. Note which findings trigger escalation and where the skin findings fit in the screen.',
        },
        checks: [
          check(`${EMERG}.necrotizing-infection`, 1, 'Soft-tissue infection', 'interpretation', 2,
            'A patient has a small graze on the thigh with mild redness, but describes severe pain and has a heart rate of 125/min. What is the main concern?',
            [
              'Simple cellulitis that will respond to oral antibiotics',
              'An allergic reaction to the dressing',
              'A pulled muscle unrelated to the graze',
              'A necrotizing soft-tissue infection, because pain is out of proportion and the patient is systemically unwell',
            ],
            3,
            'Pain out of proportion with tachycardia is a classic early warning; it needs urgent surgical review. Treating it as simple cellulitis delays the operation that removes dead tissue.',
            ['cond.necrotizing-soft-tissue-infection', 'cond.cellulitis', 'cond.sepsis'], [SSTI]),
          check(`${EMERG}.necrotizing-infection`, 2, 'Soft-tissue infection', 'decision', 2,
            'Necrotizing infection is strongly suspected. Which plan is best?',
            [
              'Start antibiotics and arrange an MRI tomorrow before calling the surgeons',
              'Start broad-spectrum antibiotics and resuscitation now, and get urgent surgical exploration',
              'Mark the edge of redness and review in 24 hours',
              'Apply a topical antibiotic and a compression bandage',
            ],
            1,
            'Dead tissue must be removed surgically; antibiotics cannot reach it. Imaging must not delay surgery when suspicion is high, and waiting a day can cost limb or life.',
            ['proc.debridement', 'drug.antibiotics-skin-soft-tissue', 'proc.sepsis-bundle'], [SSTI, SSC]),
          check(`${EMERG}.necrotizing-infection`, 3, 'Soft-tissue infection', 'recall', 1,
            'Which skin finding is a late sign of necrotizing soft-tissue infection?',
            [
              'Crackling under the skin (crepitus) and numb, dusky skin',
              'A sharp edge of redness that matches the pain',
              'Itchy wheals that come and go',
              'Fine scale at the edge of a ring-shaped patch',
            ],
            0,
            'Gas in the tissue and numbness from dying nerves appear late; waiting for them delays surgery. A sharply edged red area with matching tenderness is more typical of erysipelas or cellulitis.',
            ['find.soft-tissue-crepitus', 'find.skin-necrosis-and-eschar'], [SSTI]),
        ],
        summary: [
          'Severe pain with little to see, rapid spread and systemic illness suggest necrotizing infection.',
          'Late signs (crepitus, numbness, necrosis) should not be waited for.',
          'Urgent surgery plus antibiotics and sepsis care; imaging must not delay the operation.',
        ],
      },

      // 4 ─ SJS / TEN
      {
        id: `${EMERG}.sjs-ten`,
        title: 'Stevens–Johnson syndrome and toxic epidermal necrolysis',
        objectives: [
          'Recognize the early features of Stevens–Johnson syndrome and toxic epidermal necrolysis, including mucosal involvement.',
          'Explain why stopping the culprit drug and early specialist care matter most.',
          'Describe why these patients are managed like burn patients.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'When the epidermis lets go',
            body: [
              '[[cond.stevens-johnson-syndrome|Stevens–Johnson syndrome and toxic epidermal necrolysis]] (SJS/TEN) are one rare, severe reaction, usually to a medicine. Immune cells kill keratinocytes, and the [[anat.epidermis|epidermis]] separates from the [[anat.dermis|dermis]].',
              'They are graded by the area of skin that detaches: a smaller area is called SJS, a larger area TEN, with an overlap group between.',
              'Medicines often linked include some anticonvulsants, allopurinol, sulfonamide antibiotics and some anti-inflammatory drugs, but many others are reported. Onset is typically days to a few weeks after starting the drug.',
            ],
          },
          {
            title: 'Early recognition',
            body: [
              'It often starts like a viral illness: fever, sore throat, sore eyes, then painful skin.',
              'The rash spreads quickly: dusky red or purple patches, atypical target lesions, then [[find.blisters|blisters]] and sheets of peeling skin. Pain out of proportion to the rash is a warning.',
              'Mucosa: painful erosions of the mouth and lips, eyes (red, gritty), and genitals. Mucosal involvement at two or more sites strongly raises concern.',
              'Gentle sideways pressure may make the top layer of skin slide off (Nikolsky sign).',
              'Contrast this with an ordinary [[cond.drug-eruption|drug rash]]: itchy, widespread, no blistering, no mucosal erosions, and the patient is not systemically unwell.',
            ],
          },
          {
            title: 'First actions',
            body: [
              'Stop every possible culprit drug at once and record exactly what was taken and when. Delay in stopping the drug is linked to worse outcomes.',
              'Get urgent dermatology input and early transfer to a burn unit or intensive care for extensive skin loss.',
              'Confirmation is usually by [[proc.skin-biopsy|skin biopsy]], but treatment does not wait for it.',
              'Specific immune-modifying treatments are used in some centres; evidence is limited and practice varies.',
            ],
          },
          {
            title: 'Managed like a burn',
            body: [
              'Lost epidermis means the same problems as a [[cond.thermal-burns|burn]]: fluid and protein loss, heat loss, pain and infection.',
              'Care includes warm room, careful non-adherent dressings ([[proc.wound-dressing|wound dressings]]), fluid balance, nutrition, pain control and watching for [[cond.sepsis|sepsis]].',
              'Eyes need daily specialist review; scarring can threaten vision. Mouth, genital and airway involvement are also checked.',
              'After recovery, the culprit drug and related drugs are recorded as a [[cond.drug-allergy|drug allergy]] and should not be given again.',
            ],
          },
        ],
        checks: [
          check(`${EMERG}.sjs-ten`, 1, 'Drug reactions', 'interpretation', 2,
            'Two weeks after starting a new anticonvulsant, a patient has fever, sore eyes, mouth ulcers and painful dusky patches that are beginning to blister. What is the most likely problem?',
            [
              'A simple exanthematous drug rash',
              'Contact dermatitis',
              'Stevens–Johnson syndrome or toxic epidermal necrolysis',
              'Chickenpox',
            ],
            2,
            'Painful dusky skin, blistering, mucosal erosions at more than one site and a new high-risk drug point to SJS/TEN. A simple drug rash is itchy, not blistering, and spares the mucosa.',
            ['cond.stevens-johnson-syndrome', 'cond.drug-eruption'], [SJS]),
          check(`${EMERG}.sjs-ten`, 2, 'Drug reactions', 'decision', 1,
            'SJS/TEN is suspected. Which action comes first?',
            [
              'Wait for the biopsy result before changing medicines',
              'Stop all possible culprit drugs now and arrange urgent specialist care',
              'Halve the dose of the suspected drug',
              'Apply a potent topical steroid to the blisters and review in a week',
            ],
            1,
            'Early withdrawal of the culprit drug is the single most important step; biopsy confirms but must not delay it. Reducing the dose keeps the trigger going.',
            ['cond.stevens-johnson-syndrome', 'proc.skin-biopsy'], [SJS]),
          check(`${EMERG}.sjs-ten`, 3, 'Drug reactions', 'safety', 2,
            'Why is a patient with extensive TEN often cared for in a burn unit?',
            [
              'Because the condition is caused by heat',
              'Because burn units can give skin grafts to every patient immediately',
              'Because the drug must be washed off the skin',
              'Because loss of epidermis causes the same fluid loss, heat loss, pain and infection risk as a burn',
            ],
            3,
            'The skin barrier is lost in both, so the nursing, dressings, warmth, fluid balance and infection control of burn care fit TEN. It is an immune drug reaction, not a heat injury.',
            ['cond.stevens-johnson-syndrome', 'cond.thermal-burns', 'phys.skin-barrier'], [SJS]),
        ],
        summary: [
          'Fever and sore eyes, then painful dusky skin, blistering and mucosal erosions after a new drug: think SJS/TEN.',
          'Stop all possible culprit drugs at once and get urgent specialist care.',
          'Treat the lost skin like a burn: warmth, dressings, fluids, eyes and infection watch.',
        ],
      },

      // 5 ─ heat stroke
      {
        id: `${EMERG}.heat-stroke`,
        title: 'Heat stroke',
        objectives: [
          'Distinguish heat exhaustion from heat stroke by mental state and core temperature.',
          'Explain why rapid cooling comes before transport and why antipyretic drugs do not help.',
          'Name the organs at risk in heat stroke.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'When heat loss fails',
            body: [
              'The body loses heat through [[phys.cutaneous-blood-flow|skin blood flow]] and [[phys.sweating|sweating]]. Hot humid weather, heavy exercise, dehydration, some medicines and older age can overwhelm these routes ([[phys.thermoregulation|thermoregulation]]).',
              '[[cond.heat-illness|Heat illness]] is a spectrum. In heat exhaustion the patient is weak, dizzy, sweaty and nauseated but thinking clearly. In heat stroke the core temperature is very high and the brain is affected.',
              'Exertional heat stroke happens in fit people during exercise; classic heat stroke affects older or ill people during heat waves, often over days.',
            ],
          },
          {
            title: 'Recognize it',
            body: [
              'The key sign is [[find.altered-mental-status|altered mental status]]: confusion, odd behavior, collapse, seizures or coma in a hot setting.',
              'Measure core (rectal) temperature where possible; skin, mouth and ear readings can be falsely low. A very high core temperature with brain dysfunction defines heat stroke.',
              'The skin may be hot and dry, but many people with exertional heat stroke are still sweating. Sweating does not exclude heat stroke.',
              'Low blood sugar, infection such as [[cond.meningitis|meningitis]], and drug toxicity can look similar and are checked once cooling is under way.',
            ],
          },
          {
            title: 'Cool first, transport second',
            body: [
              'The damage depends on how high and how long the temperature stays. Cooling is the treatment, and it should start on scene.',
              'Cold-water immersion is the fastest field method where it is available and safe. Otherwise use continuous dousing with cold water plus fanning, and ice packs or cold wet towels over as much skin as possible.',
              'Stop active cooling when the core temperature falls to the target in local protocol, to avoid overshooting into [[cond.hypothermia|hypothermia]].',
              'Antipyretic drugs such as [[drug.acetaminophen|acetaminophen]] do not work: the hypothalamic set point is normal; heat loss has failed.',
            ],
          },
          {
            title: 'Organs at risk',
            body: [
              'Brain: confusion, seizures, coma; lasting damage is possible.',
              'Muscle and kidneys: [[cond.rhabdomyolysis|rhabdomyolysis]] and [[cond.acute-kidney-injury|acute kidney injury]].',
              'Liver: enzyme rise and, in severe cases, liver failure ([[cond.acute-liver-failure|acute liver failure]]).',
              'Blood: clotting can fail ([[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]]). Electrolytes, [[lab.glucose|glucose]], [[lab.creatine-kinase|creatine kinase]], liver tests and [[panel.coagulation|clotting]] are checked in hospital.',
            ],
          },
        ],
        activity: {
          id: 'tool.case-simulator',
          prompt:
            'Run a synthetic collapse in the heat. Decide what you would measure first and when cooling should start, then compare with the case debrief.',
        },
        checks: [
          check(`${EMERG}.heat-stroke`, 1, 'Heat illness', 'interpretation', 1,
            'A runner collapses near the finish line on a hot day, is confused and is still sweating. What should you conclude?',
            [
              'Sweating rules out heat stroke, so this is heat exhaustion',
              'Confusion in the heat suggests heat stroke until proved otherwise, sweating or not',
              'This is simple fainting and needs only rest',
              'This is low blood sugar and cooling is not needed',
            ],
            1,
            'Altered mental status in the heat is the defining warning sign; many people with exertional heat stroke still sweat. Glucose is checked, but cooling must not wait.',
            ['cond.heat-illness', 'find.altered-mental-status', 'phys.sweating'], [HEAT]),
          check(`${EMERG}.heat-stroke`, 2, 'Heat illness', 'decision', 2,
            'Heat stroke is suspected at an outdoor event with a cold-water tub available and a hospital 30 minutes away. What is best?',
            [
              'Load immediately and start cooling in hospital',
              'Give acetaminophen and transport',
              'Cool on scene with cold-water immersion while monitoring, then transport',
              'Wrap the patient in a blanket to prevent shivering and transport',
            ],
            2,
            'Damage depends on how long the core temperature stays high, so rapid cooling on scene comes first. Antipyretics do not work because the set point is normal.',
            ['cond.heat-illness', 'phys.thermoregulation'], [HEAT]),
          check(`${EMERG}.heat-stroke`, 3, 'Heat illness', 'recall', 2,
            'Which complication of heat stroke shows itself by dark urine and a high creatine kinase?',
            [
              'Muscle breakdown (rhabdomyolysis)',
              'Hypothyroidism',
              'Sunburn',
              'Contact dermatitis',
            ],
            0,
            'Heat injures muscle, which releases myoglobin and creatine kinase; the kidneys are then at risk.',
            ['cond.rhabdomyolysis', 'lab.creatine-kinase', 'find.myoglobinuria'], [HEAT]),
        ],
        summary: [
          'Heat stroke = very high core temperature with brain dysfunction; sweating does not exclude it.',
          'Cool first, fast and on scene; antipyretics do not help.',
          'Watch the brain, muscle, kidneys, liver and clotting.',
        ],
      },

      // 6 ─ hypothermia and frostbite
      {
        id: `${EMERG}.hypothermia-and-frostbite`,
        title: 'Hypothermia and frostbite',
        objectives: [
          'Recognize the stages of accidental hypothermia from shivering and mental state.',
          'Explain why gentle handling and horizontal positioning matter in hypothermia.',
          'Describe safe field care of frostbite, including why a thawed part must not refreeze.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Losing heat faster than making it',
            body: [
              '[[cond.hypothermia|Hypothermia]] is a core temperature below normal because heat loss exceeds heat production ([[phys.thermoregulation|thermoregulation]]). Wind, wet clothing and cold water speed heat loss.',
              'Older adults, people who are intoxicated, injured, unwell or unable to move (for example after a fall at home) are at particular risk, even indoors.',
              'Mild hypothermia: shivering and clumsiness with clear thinking. As it deepens, shivering stops, consciousness falls and heart rate and breathing slow.',
            ],
          },
          {
            title: 'The cold heart',
            body: [
              'A cold heart is irritable: rough handling or sudden movement can trigger [[ventricular-fibrillation|ventricular fibrillation]]. Move patients gently and keep them horizontal.',
              'Pulses and breathing can be very slow and hard to feel; take longer to check. Resuscitation in hypothermic cardiac arrest follows modified rules in resuscitation guidelines (for example on defibrillation and drugs at very low temperatures), and prolonged efforts are sometimes successful.',
              'Remove wet clothing (cutting it off avoids moving limbs), insulate from the ground, cover the head and wrap in a vapor barrier and blankets.',
            ],
          },
          {
            title: 'Rewarming',
            body: [
              '[[proc.rewarming|Rewarming]] is matched to severity: passive (insulation, the body makes its own heat) for mild cases; active external warming (heat packs to the trunk, forced warm air) when shivering has stopped; active internal methods, up to extracorporeal warming, in hospital for severe cases or arrest.',
              'As the patient warms, cold blood from the limbs returns to the core and the core temperature can drop further for a time ("afterdrop"); this is one reason to warm the trunk first.',
              'Check [[lab.glucose|glucose]] and [[lab.potassium|potassium]]; also think of the cause (a stroke, a fall, an overdose, sepsis).',
            ],
          },
          {
            title: 'Frostbite',
            body: [
              '[[cond.frostbite|Frostbite]] is freezing of tissue, usually fingers, toes, ears and nose. Ice crystals and clotting in small vessels damage tissue, and further injury happens on thawing.',
              'The part is pale or gray-blue, hard and numb. After rewarming, [[find.blisters|blisters]] appear; clear blisters suggest more superficial injury than blood-filled ones.',
              'Treat hypothermia first. Rewarm the part rapidly in warm (not hot) water only if it can be kept thawed; thawing and refreezing causes worse damage than staying frozen until definitive care.',
              'Do not rub the part or warm it near a fire: numb tissue burns easily. Pad and protect it, and refer early; some severe cases are eligible for hospital treatment that restores blood flow if given soon.',
              'Final tissue loss can take weeks to declare itself, so early amputation is avoided.',
            ],
          },
        ],
        checks: [
          check(`${EMERG}.hypothermia-and-frostbite`, 1, 'Cold injury', 'safety', 2,
            'An older adult found on the floor is very cold, drowsy and no longer shivering. Which handling is safest?',
            [
              'Sit them up and walk them to the ambulance to generate heat',
              'Rub the arms and legs vigorously to restore circulation',
              'Place them in a hot bath straight away',
              'Move them gently, keep them horizontal, remove wet clothing and insulate them',
            ],
            3,
            'A cold heart is prone to ventricular fibrillation with rough handling; walking and rubbing also return cold blood to the core. Gentle horizontal handling and insulation are safest.',
            ['cond.hypothermia', 'proc.rewarming'], [HYPOTHERMIA]),
          check(`${EMERG}.hypothermia-and-frostbite`, 2, 'Cold injury', 'decision', 2,
            'A hiker has frostbitten toes and a long walk out over snow before reaching shelter. What is the best advice about thawing?',
            [
              'Thaw the toes now in a warm-water bath, then walk out',
              'Rub the toes with snow to thaw them gradually',
              'Do not thaw the toes until they can be kept thawed; protect them and walk out',
              'Warm the toes close to the campfire',
            ],
            2,
            'Thawing then refreezing causes more damage than staying frozen until definitive care. Rubbing with snow injures tissue, and numb tissue burns easily near a fire.',
            ['cond.frostbite'], [FROSTBITE]),
          check(`${EMERG}.hypothermia-and-frostbite`, 3, 'Cold injury', 'recall', 1,
            'What does "afterdrop" refer to during rewarming?',
            [
              'A further fall in core temperature as cold blood from the limbs returns to the core',
              'A drop in blood sugar after the patient eats',
              'The loss of frostbitten tissue weeks later',
              'A fall in blood pressure from dehydration',
            ],
            0,
            'Cold blood returning from the limbs can lower core temperature for a time after rewarming starts; warming the trunk first and gentle handling reduce it.',
            ['proc.rewarming', 'cond.hypothermia'], [HYPOTHERMIA]),
        ],
        summary: [
          'Hypothermia deepens from shivering with clear thinking to no shivering, drowsiness and slow vital signs.',
          'Handle gently and horizontally; rewarm the trunk first and match the method to severity.',
          'Frostbite: treat hypothermia first, never thaw a part that may refreeze, never rub or use direct heat.',
        ],
      },
    ],
  },

  // ─── Course 5: Skin diagnostics and treatment ─────────────────────────────
  {
    id: TREAT,
    system: 'integumentary',
    title: 'Skin diagnostics and treatment',
    summary:
      'Learn the reasoning behind the common treatments for skin and wounds: cleaning and closing wounds, dressings, burn first aid, topical and systemic medicines, and the procedures that sample or rebuild skin.',
    audience:
      'Nurses, paramedics, students and junior doctors who treat wounds and skin disease. It assumes the foundations and assessment courses. It teaches principles, not local protocols or doses.',
    level: 'core',
    prerequisites: ['integumentary.course.foundations', 'integumentary.course.assessment'],
    sources: [OPENSTAX, SSTI, ISBI, BURN_RESUS, PI_GUIDE, ATOPIC, PSORIASIS, ACNE, MELANOMA, STEWARDSHIP],
    review: 'draft',
    lessons: [
      // 1 ─ wound cleaning, closure, local anesthesia
      {
        id: `${TREAT}.cleaning-closure-anesthesia`,
        title: 'Wound cleaning, closure and local anesthesia',
        objectives: [
          'Explain why irrigation is the most important step in preventing wound infection.',
          'Choose between sutures, staples, adhesive strips and tissue adhesive based on the wound.',
          'Recognize the early signs of local anesthetic toxicity.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Before the needle: assess',
            body: [
              'Every [[cond.lacerations|laceration]] starts with [[proc.wound-assessment|wound assessment]]: mechanism, time since injury, contamination, and what lies under the cut.',
              'Check function beyond the wound before giving anesthetic: sensation (nerves), movement against resistance (tendons) and circulation. On the hand, a small cut can divide a tendon.',
              'Ask about tetanus immunization, and think of a foreign body (glass) when the mechanism suggests it; an X-ray can find many.',
              '[[cond.bite-wounds|Bite wounds]] are a special case: high infection risk, and many are left open or closed only after specialist judgment.',
            ],
          },
          {
            title: 'Cleaning: dilution is the solution',
            body: [
              '[[proc.wound-irrigation|Irrigation]] with a large volume of clean fluid under moderate pressure washes out bacteria and debris. Volume matters more than which fluid; drinkable tap water and sterile saline both work in many settings.',
              'Remove visible debris; dead tissue may need [[proc.debridement|debridement]].',
              'Strong antiseptics poured into the wound can damage healthy tissue; local policy guides their use around, rather than inside, the wound.',
            ],
          },
          {
            title: 'Closure choices',
            body: [
              '[[proc.wound-closure|Wound closure]] aims to bring edges together without tension. The choice depends on site, depth, tension and contamination.',
              'Sutures: deep or gaping wounds, wounds under tension, and areas where precision matters (lip edge, eyelid).',
              'Staples: fast for straight scalp and trunk wounds. Tissue adhesive and adhesive strips: small, clean, low-tension wounds.',
              'Placing closure along [[anat.skin-tension-lines|skin tension lines]] gives a better scar ([[phys.scar-formation|scar formation]]).',
              'Heavily contaminated or old wounds may be left open to heal or closed later (delayed primary closure). The time limit for primary closure varies by site and contamination; follow local guidance.',
            ],
          },
          {
            title: 'Local anesthesia safely',
            body: [
              '[[drug.local-anesthetics|Local anesthetics]] block sodium channels in nerves. Each has a maximum safe dose based on body weight, which is higher when combined with epinephrine; calculate it before you start, using the drug label.',
              'Aspirate before injecting to avoid a vessel. Inject slowly through the wound edge.',
              'Toxicity (local anesthetic systemic toxicity) starts with tingling around the mouth, metallic taste, ringing in the ears and dizziness, and can progress to seizures and heart rhythm collapse. Stop injecting and call for help; specific treatment follows local protocol.',
              'Anesthetic with epinephrine in fingers and toes was long avoided. Current evidence suggests it is safe in healthy digits for most patients, but practice varies; follow local policy.',
            ],
          },
        ],
        checks: [
          check(`${TREAT}.cleaning-closure-anesthesia`, 1, 'Wound care', 'decision', 1,
            'Before injecting local anesthetic into a cut on the palm, what must be done first?',
            [
              'Apply tissue adhesive',
              'Irrigate the wound with antiseptic',
              'Test sensation, movement and circulation of the fingers beyond the cut',
              'Give a tetanus vaccine',
            ],
            2,
            'Anesthetic abolishes sensation, so nerve and tendon function must be tested first. Tetanus status is checked, but that does not need to come before the examination.',
            ['proc.wound-assessment', 'cond.lacerations'], [OPENSTAX]),
          check(`${TREAT}.cleaning-closure-anesthesia`, 2, 'Wound care', 'recall', 1,
            'What does most to prevent infection in a contaminated laceration?',
            [
              'Thorough irrigation with a large volume of clean fluid',
              'Pouring strong antiseptic into the wound',
              'Closing it as tightly as possible',
              'Covering it with an occlusive dressing at once',
            ],
            0,
            'Dilution removes bacteria and debris; volume matters more than the fluid chosen. Strong antiseptics inside the wound can harm healthy tissue.',
            ['proc.wound-irrigation'], [SSTI]),
          check(`${TREAT}.cleaning-closure-anesthesia`, 3, 'Local anesthesia', 'safety', 2,
            'While injecting lidocaine into a large wound, the patient says their lips are tingling and their ears are ringing. What should you do?',
            [
              'Continue, because these are normal effects of the injection',
              'Stop injecting, call for help and monitor for seizures and arrhythmia',
              'Inject faster to finish before the effects build',
              'Switch to a different local anesthetic and continue',
            ],
            1,
            'Perioral tingling and tinnitus are early signs of local anesthetic systemic toxicity, which can progress to seizures and cardiac arrest. Switching drugs adds to the total dose.',
            ['drug.local-anesthetics'], [OPENSTAX]),
        ],
        summary: [
          'Assess nerve, tendon and blood supply before anesthetic; ask about tetanus and foreign bodies.',
          'Irrigation volume prevents infection; closure choice follows depth, tension, site and contamination.',
          'Calculate the maximum local anesthetic dose before starting and know the early signs of toxicity.',
        ],
      },

      // 2 ─ dressings and NPWT
      {
        id: `${TREAT}.dressings-and-npwt`,
        title: 'Dressings and negative-pressure therapy',
        objectives: [
          'Explain the principle of moist wound healing.',
          'Match the main dressing families to the wound they suit.',
          'Describe how negative-pressure wound therapy works and when it must not be used.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Why a moist wound heals faster',
            body: [
              'Cells that close a wound migrate across a moist surface; a dry scab slows them ([[phys.wound-healing|wound healing]]).',
              'The goal is balance: moist but not wet. Too much fluid softens and breaks down the surrounding skin (maceration).',
              'A dressing should also protect the wound, manage exudate, keep it warm and be removed without stripping new tissue.',
            ],
          },
          {
            title: 'Dressing families',
            body: [
              'Films: thin, see-through, for shallow wounds with little fluid or to cover a cannula site.',
              'Hydrocolloids and hydrogels: add or hold moisture; suit dry or lightly exuding wounds and help soften slough.',
              'Foams: absorb moderate fluid and cushion; common for [[cond.pressure-injury|pressure injuries]] and leg ulcers.',
              'Alginates and fibers: absorb heavy fluid and can help with minor bleeding; they need a secondary dressing.',
              'Antimicrobial dressings (silver, iodine, honey) are for wounds with local infection signs, for a limited time, not routine use ([[find.wound-infection-signs|wound infection signs]]).',
              'The right [[proc.wound-dressing|dressing]] changes as the wound changes: reassess at each change ([[proc.wound-assessment|wound assessment]]).',
            ],
          },
          {
            title: 'Negative-pressure wound therapy',
            body: [
              '[[proc.negative-pressure-wound-therapy|Negative-pressure wound therapy]] seals foam or gauze into the wound with a film and connects it to a pump that applies controlled suction.',
              'It removes exudate, draws wound edges together, reduces swelling and encourages granulation tissue. It is used for large open wounds, some surgical wounds, and to prepare beds for [[proc.skin-grafting|skin grafting]].',
              'It must not be used over exposed blood vessels or organs, untreated bone infection, cancer in the wound, or untreated dead tissue; bleeding risk needs special care.',
              'Watch for: a broken seal (alarm), bleeding into the canister (stop and escalate), pain, and the foam being left behind at changes.',
            ],
          },
          {
            title: 'What is under the dressing',
            body: [
              'A dressing does not fix the cause. Leg ulcers need their circulation assessed ([[cond.leg-ulcers|leg ulcers]]); pressure injuries need offloading ([[proc.pressure-injury-prevention|prevention]]); diabetic ulcers need offloading and blood-flow checks ([[cond.diabetic-foot-ulcer|diabetic foot ulcer]]).',
              'Stable dry eschar on a heel or an ischemic limb is often left intact and kept dry, because removing it can open a wound that cannot heal.',
            ],
          },
        ],
        activity: {
          id: 'tool.wound-staging-trainer',
          prompt:
            'Stage three synthetic wounds and, for each, name the wound bed (granulation, slough or eschar). Then say which dressing family would fit that bed and how much exudate you expect.',
        },
        checks: [
          check(`${TREAT}.dressings-and-npwt`, 1, 'Dressings', 'recall', 1,
            'Why are most open wounds kept moist rather than left to dry?',
            [
              'A moist wound grows fewer bacteria in every case',
              'Moisture removes the need to treat the cause',
              'Dry wounds always become infected',
              'Cells migrate across a moist surface more easily, so the wound closes faster',
            ],
            3,
            'Epithelial cells move across a moist bed; a scab slows them. Moisture must be balanced, because too much fluid macerates the surrounding skin.',
            ['phys.wound-healing', 'proc.wound-dressing'], [OPENSTAX]),
          check(`${TREAT}.dressings-and-npwt`, 2, 'Dressings', 'decision', 2,
            'A deep cavity wound produces large amounts of fluid. Which dressing family fits best as the primary layer?',
            [
              'An alginate or fiber dressing with a secondary cover',
              'A thin transparent film alone',
              'A hydrogel to add moisture',
              'No dressing, to let it dry',
            ],
            0,
            'Alginates and fibers absorb heavy exudate and fill cavities; a film alone would let fluid pool and macerate the skin, and a hydrogel adds moisture the wound does not need.',
            ['proc.wound-dressing'], [PI_GUIDE]),
          check(`${TREAT}.dressings-and-npwt`, 3, 'Negative-pressure therapy', 'safety', 2,
            'A patient on negative-pressure wound therapy suddenly has bright red blood filling the tubing and canister. What should you do?',
            [
              'Increase the suction so the blood is removed faster',
              'Turn off the pump, apply pressure, and escalate urgently',
              'Change the canister and continue therapy',
              'Ignore it, because some blood-stained fluid is expected',
            ],
            1,
            'Fresh bleeding under suction can be large and rapid; therapy is stopped, pressure applied and help called. Some blood-stained fluid after a change is common, but active bleeding is an emergency.',
            ['proc.negative-pressure-wound-therapy'], [OPENSTAX]),
        ],
        summary: [
          'Moist but not wet: dressings balance moisture, absorb exudate and protect.',
          'Match the dressing family to the wound bed and exudate, and reassess at each change.',
          'Negative-pressure therapy helps large wounds but not over exposed vessels, cancer, untreated bone infection or dead tissue; bleeding is an emergency.',
        ],
      },

      // 3 ─ burn first aid, dressings, fluid concepts
      {
        id: `${TREAT}.burn-care-and-fluids`,
        title: 'Burn first aid, dressings and fluid resuscitation concepts',
        objectives: [
          'Describe effective first aid for a burn and the common harmful remedies to avoid.',
          'Explain the aims of burn dressings by depth.',
          'Explain in principle how burn fluid resuscitation is estimated and why it is adjusted, without calculating a volume.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'First aid that works',
            body: [
              'Cool the burn with cool or lukewarm running water as soon as possible, for about 20 minutes; cooling still helps if started some time after the injury ([[proc.burn-dressing|burn first aid]]).',
              'Do not use ice, butter, toothpaste or oils: they deepen the injury or trap heat and contaminate the wound.',
              'Keep the patient warm while the burn is cooled; children and large burns lose heat quickly.',
              'Cover loosely with clean cling film laid in strips (not wrapped round a limb) or a clean non-stick dressing. Relieve pain.',
            ],
          },
          {
            title: 'Dressings by depth',
            body: [
              'Depth is judged by appearance, sensation and capillary refill ([[proc.burn-assessment|burn assessment]]) and often changes over the first days.',
              'Superficial burns (like [[cond.sunburn|sunburn]]) need only moisturizer and pain relief.',
              'Partial-thickness burns need a dressing that keeps the wound moist, prevents infection and is changed without damaging new tissue; blister management varies between services.',
              'Deep partial and full-thickness burns usually need surgery: removal of dead tissue and [[proc.skin-grafting|skin grafting]]. Tight circumferential eschar may need [[proc.escharotomy|escharotomy]].',
              'Antimicrobial dressings and creams ([[drug.topical-antimicrobials|topical antimicrobials]]) are chosen by the burn service.',
            ],
          },
          {
            title: 'Fluid resuscitation: the concept',
            body: [
              'In larger burns, capillary leak moves plasma out of the circulation for many hours ([[phys.burn-response|burn response]]). Intravenous [[drug.crystalloids|crystalloid]] replaces it ([[proc.burn-fluid-resuscitation|burn fluid resuscitation]]).',
              'Formulas give a starting estimate from body weight and the percentage of body surface burned. They are a starting point, not a prescription.',
              'The rate is then adjusted hour by hour to the patient: urine output, perfusion, heart rate, blood pressure and [[lab.lactate|lactate]].',
              'Over-resuscitation ("fluid creep") is a recognized problem. It causes swelling, compartment syndromes of limbs and abdomen, and lung edema. Under-resuscitation risks [[cond.acute-kidney-injury|kidney injury]] and burn deepening.',
            ],
          },
          {
            title: 'Why the burn size must be right',
            body: [
              'Every estimate starts with the burned area, so an error in counting flows straight into the fluid plan. Counting superficial redness is a common cause of overestimation.',
              'Adult charts (the rule of nines) do not fit children, whose heads are proportionally larger; use an age-adjusted chart.',
              'Children also need maintenance fluid with glucose in addition to resuscitation fluid, and their thresholds for fluids and referral are lower. This lesson does not cover pediatric volumes.',
            ],
          },
        ],
        activity: {
          id: 'tool.burn-surface-area-trainer',
          prompt:
            'In build mode, paint a burn that includes some superficial redness. Compare the total with and without the superficial area and explain how that difference would affect a fluid estimate. The tool does not calculate fluids.',
        },
        checks: [
          check(`${TREAT}.burn-care-and-fluids`, 1, 'Burn care', 'safety', 1,
            'A relative has put butter on a scald to the forearm five minutes ago. What is the best next step?',
            [
              'Leave the butter to seal the wound',
              'Apply ice over the butter',
              'Wipe off the butter and apply toothpaste',
              'Gently wash it off and cool the burn under running water',
            ],
            3,
            'Fats trap heat and contaminate the wound; cool running water is the effective first aid, and ice can deepen the injury.',
            ['proc.burn-dressing', 'cond.thermal-burns'], [ISBI]),
          check(`${TREAT}.burn-care-and-fluids`, 2, 'Burn resuscitation', 'interpretation', 3,
            'A burn patient receiving formula-guided fluids has a urine output well above target, increasing facial and limb swelling and rising airway pressures. What is the likely problem?',
            [
              'Too little fluid; the rate should be increased',
              'Too much fluid (fluid creep); the rate needs reassessment by the burn team',
              'The burn was underestimated, so the formula should be recalculated upward',
              'An allergic reaction to the dressings',
            ],
            1,
            'Excess fluid leaks into tissues, causing edema and raised pressure in compartments and the chest. Formula estimates are only a start; the rate is titrated to urine output and perfusion.',
            ['proc.burn-fluid-resuscitation', 'cond.compartment-syndrome'], [BURN_RESUS]),
          check(`${TREAT}.burn-care-and-fluids`, 3, 'Burn assessment', 'recall', 1,
            'Which part of a burn is NOT counted when estimating the area for fluid planning?',
            [
              'Superficial burn (red skin without blisters)',
              'Superficial partial-thickness burn',
              'Deep partial-thickness burn',
              'Full-thickness burn',
            ],
            0,
            'Superficial burns, like sunburn, do not cause significant fluid loss and are excluded; counting them overestimates the area and the fluid estimate.',
            ['proc.burn-assessment', 'tool.burn-surface-area-trainer'], [ISBI]),
        ],
        summary: [
          'Cool running water for about 20 minutes, cover loosely, keep the patient warm; no ice or home remedies.',
          'Dressings follow depth; deep burns usually need surgery.',
          'Fluid formulas estimate from weight and burned area, then the rate is titrated to the patient; both too little and too much harm.',
        ],
      },

      // 4 ─ topical treatments
      {
        id: `${TREAT}.topical-treatments`,
        title: 'Topical treatments: steroids, emollients and antimicrobials',
        objectives: [
          'Explain how emollients restore the skin barrier and why they are the base of eczema care.',
          'Match topical corticosteroid potency to site and severity, and name the main adverse effects.',
          'Describe the limited, targeted role of topical antimicrobials.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Treating the barrier first',
            body: [
              'Many inflammatory skin diseases, especially [[cond.atopic-dermatitis|atopic dermatitis]], start with a leaky [[phys.skin-barrier|skin barrier]]: water escapes and irritants and allergens get in.',
              '[[drug.emollients|Emollients]] (moisturizers) cover the skin and hold water in. They are used generously and often, including when the skin looks well, and after washing.',
              'Use soap substitutes instead of soap, which strips the barrier.',
              'Safety: paraffin-based emollients soaked into clothing, bedding or dressings make them burn easily. Patients who smoke or use open flames need this warning.',
            ],
          },
          {
            title: 'Topical corticosteroids',
            body: [
              '[[drug.topical-corticosteroids|Topical corticosteroids]] reduce inflammation and itch. They are grouped by potency, from mild to very potent.',
              'Match potency to site and severity: thin skin (face, eyelids, skin folds, genitals) absorbs more and needs milder preparations; thick skin (palms, soles) needs stronger ones.',
              'The fingertip unit (a line of cream from the tip to the first crease of an adult finger) is a practical way to teach how much to apply.',
              'Adverse effects with prolonged potent use: skin thinning, stretch marks, easy bruising, acne-like rash around the mouth, and, with large areas or occlusion, absorption into the body.',
              'Undertreatment from "steroid phobia" is also common. Short courses of the right potency, then stepping down, are safer than weak creams used for months.',
              'Steroids can make fungal infection look different and spread ([[cond.fungal-skin-infections|fungal infection]]); a ring-shaped rash should be checked before treating.',
            ],
          },
          {
            title: 'Topical antimicrobials',
            body: [
              '[[drug.topical-antimicrobials|Topical antimicrobials]] include antibiotics, antiseptics and antifungals applied to skin.',
              'Antibiotic creams have narrow uses, for example localized [[cond.impetigo|impetigo]]. Wide or long use breeds resistance, and some (such as neomycin) commonly cause [[cond.contact-dermatitis|contact allergy]].',
              'Antifungal creams treat most localized fungal infections of skin; nails and scalp usually need oral treatment ([[drug.antifungals|antifungal drugs]]).',
              'Antiseptic washes and antimicrobial dressings have a role in some wounds and in burns; local policy guides them.',
            ],
          },
          {
            title: 'Other topicals in brief',
            body: [
              '[[drug.retinoids|Retinoids]] normalize skin cell turnover and are a mainstay for [[cond.acne|acne]]; they irritate and make skin sun-sensitive, and oral forms cause birth defects.',
              '[[drug.sunscreen|Sunscreen]] protects against ultraviolet damage; it works only if enough is applied and re-applied.',
              'Treatments for [[cond.psoriasis|psoriasis]] often combine a steroid with another agent; see the condition page.',
            ],
          },
        ],
        checks: [
          check(`${TREAT}.topical-treatments`, 1, 'Topical treatments', 'decision', 2,
            'An adult with eczema has a flare on the eyelids. Which steroid choice is most appropriate?',
            [
              'A very potent steroid under occlusion for several weeks',
              'No treatment, because steroids are never used on the face',
              'A mild steroid for a short course, with emollients',
              'The same strong ointment that is used on the palms',
            ],
            2,
            'Eyelid skin is thin and absorbs more, so a mild preparation for a short time is used. Refusing all steroids leaves the flare untreated, and potent ones risk atrophy.',
            ['drug.topical-corticosteroids', 'cond.atopic-dermatitis'], [ATOPIC]),
          check(`${TREAT}.topical-treatments`, 2, 'Topical treatments', 'safety', 1,
            'Which warning should a patient using large amounts of a paraffin-based emollient receive?',
            [
              'Clothing and bedding soaked with it can catch fire easily, so keep away from flames and do not smoke',
              'It will make the skin more sensitive to the sun',
              'It must be stopped as soon as the skin looks normal',
              'It contains steroid and must be used sparingly',
            ],
            0,
            'Paraffin residue in fabric makes it flammable. Emollients are steroid-free and are continued when the skin looks well, to maintain the barrier.',
            ['drug.emollients'], [ATOPIC]),
          check(`${TREAT}.topical-treatments`, 3, 'Topical treatments', 'interpretation', 2,
            'A red, itchy, ring-shaped rash spread and lost its scaly edge after weeks of a potent steroid cream. What is the most likely explanation?',
            [
              'Psoriasis responding to treatment',
              'A fungal infection modified and spread by the steroid',
              'Steroid allergy',
              'Normal healing',
            ],
            1,
            'Steroids suppress the inflammation that limits a fungal infection and change its look; this is why a ring-shaped scaly rash is checked for fungus before steroid treatment.',
            ['cond.fungal-skin-infections', 'drug.topical-corticosteroids', 'drug.antifungals'], [OPENSTAX]),
        ],
        summary: [
          'Emollients restore the barrier and are used generously and continuously; warn about flammability.',
          'Match steroid potency to site and severity, then step down; both overuse and underuse cause harm.',
          'Topical antibiotics have narrow uses; nails and scalp fungus usually need oral treatment.',
        ],
      },

      // 5 ─ systemic anti-infectives
      {
        id: `${TREAT}.anti-infectives`,
        title: 'Antibiotics, antifungals and antivirals for skin infection',
        objectives: [
          'Explain why drainage, not antibiotics, is the main treatment for an abscess.',
          'Relate the likely organism in cellulitis to the choice of antibiotic class.',
          'Describe the timing and the special situations for antiviral treatment of shingles, and the main cautions of antifungal drugs.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Pus or no pus',
            body: [
              'Skin infections are commonly sorted by whether there is pus ([[drug.antibiotics-skin-soft-tissue|antibiotics for skin infection]]).',
              'Non-purulent infection ([[cond.cellulitis|cellulitis]], erysipelas) is most often streptococcal. Treatment is an antibiotic active against streptococci, with elevation of the limb and treatment of the entry point (for example athlete\'s foot between the toes).',
              'Purulent infection ([[cond.skin-abscess|abscess]], furuncle) is most often staphylococcal, sometimes methicillin-resistant. The key treatment is [[proc.incision-and-drainage|incision and drainage]]; antibiotics are added for larger abscesses, systemic signs or higher-risk patients.',
              'Local resistance patterns and guidelines decide the exact drug; the stewardship principle is the narrowest effective agent for the shortest effective course.',
            ],
          },
          {
            title: 'When oral is not enough',
            body: [
              'Intravenous antibiotics and admission are considered for [[cond.sepsis|sepsis]] signs, rapid spread, failure of oral treatment, immune suppression, or when the patient cannot take oral medicine.',
              'Marking the edge of redness helps judge progress, but redness often looks a little worse in the first day even when treatment is working.',
              'Pain out of proportion, blistering or dusky skin should prompt urgent review for [[cond.necrotizing-soft-tissue-infection|necrotizing infection]].',
              'A red, hot leg is not always infection: [[cond.deep-vein-thrombosis|deep vein thrombosis]], venous stasis dermatitis and gout are common mimics; both legs red at once is rarely cellulitis.',
            ],
          },
          {
            title: 'Antifungals',
            body: [
              'Most localized skin [[cond.fungal-skin-infections|fungal infections]] respond to topical treatment. Scalp infection, extensive disease and nail infection usually need oral [[drug.antifungals|antifungal drugs]], often for weeks to months.',
              'Oral azoles interact with many medicines because they inhibit liver drug-metabolizing enzymes; check interactions. Some oral antifungals can affect the liver, and monitoring follows the drug label.',
              'Confirm the diagnosis (scraping or nail sample) before long courses, because many nail changes are not fungal ([[find.nail-changes|nail changes]]).',
            ],
          },
          {
            title: 'Antivirals for shingles',
            body: [
              '[[drug.antivirals-herpes|Antiviral drugs for herpes viruses]] shorten [[cond.shingles|shingles]] and reduce complications when started early, ideally within a few days of the rash appearing.',
              'They are also given later in higher-risk situations: shingles near the eye (risk to vision, needs urgent eye assessment), immune suppression, or widespread disease.',
              'These drugs are cleared by the kidneys, so doses are adjusted for kidney function, and older patients need care.',
              'Shingles can spread chickenpox to people who are not immune; cover lesions and keep away from pregnant people, newborns and the immune-suppressed.',
            ],
          },
        ],
        checks: [
          check(`${TREAT}.anti-infectives`, 1, 'Skin infection', 'decision', 2,
            'A well adult has a 3 cm fluctuant abscess on the thigh with a little surrounding redness and no fever. What is the main treatment?',
            [
              'A long course of oral antibiotics without drainage',
              'A topical antibiotic cream',
              'Waiting until it bursts by itself',
              'Incision and drainage, with antibiotics only if specific features make them necessary',
            ],
            3,
            'Antibiotics penetrate pus poorly; drainage removes it. Antibiotics are added for larger abscesses, systemic signs or higher-risk patients.',
            ['cond.skin-abscess', 'proc.incision-and-drainage', 'drug.antibiotics-skin-soft-tissue'], [SSTI]),
          check(`${TREAT}.anti-infectives`, 2, 'Skin infection', 'interpretation', 2,
            'Both lower legs are red, warm and scaly in an older adult with varicose veins and swollen ankles. There is no fever. What is most likely?',
            [
              'Venous stasis dermatitis rather than bilateral cellulitis',
              'Bilateral cellulitis needing intravenous antibiotics',
              'Necrotizing soft-tissue infection',
              'Frostbite',
            ],
            0,
            'Cellulitis is usually one-sided; symmetrical red scaly legs with venous disease suggest stasis dermatitis. Treating it as cellulitis exposes the patient to unneeded antibiotics.',
            ['cond.cellulitis', 'cond.leg-ulcers', 'drug.antibiotics-skin-soft-tissue'], [SSTI, STEWARDSHIP]),
          check(`${TREAT}.anti-infectives`, 3, 'Antivirals', 'safety', 2,
            'Shingles involves the forehead and the tip of the nose. Why is this urgent?',
            [
              'It means the patient has chickenpox for the first time',
              'It suggests eye involvement, which can threaten vision and needs urgent eye assessment and antiviral treatment',
              'Facial shingles is always caused by a drug reaction',
              'Antivirals cannot be given for facial shingles',
            ],
            1,
            'The nose tip is supplied by a branch of the same nerve as the eye; involvement there suggests the eye may be affected and needs urgent review.',
            ['cond.shingles', 'drug.antivirals-herpes'], [OPENSTAX]),
        ],
        summary: [
          'Non-purulent cellulitis: treat streptococci; purulent infection: drain first.',
          'Escalate for sepsis signs, rapid spread or features of necrotizing infection; consider mimics.',
          'Antifungal tablets need interaction checks; antivirals for shingles work best early and are kidney-dose-adjusted.',
        ],
      },

      // 6 ─ biopsy, debridement, grafting
      {
        id: `${TREAT}.biopsy-debridement-grafting`,
        title: 'Biopsy, debridement and grafting',
        objectives: [
          'Compare shave, punch and excisional biopsy and say when each is used.',
          'Name the methods of debridement and when dead tissue should be left in place.',
          'Explain the difference between split- and full-thickness grafts and why a graft can fail.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Skin biopsy',
            body: [
              'A [[proc.skin-biopsy|skin biopsy]] removes tissue for a pathologist to examine under the microscope.',
              'Shave biopsy takes the top layers with a blade: quick, for raised lesions confined to the epidermis and upper dermis.',
              'Punch biopsy takes a small full-thickness cylinder: useful for rashes and inflammatory disease, where the deeper layers matter.',
              'Excisional biopsy removes the whole lesion with a margin: preferred when [[cond.melanoma|melanoma]] is suspected, because the thickness of the tumor determines staging and treatment.',
              'The clinical description and the question sent with the sample matter; choose the most typical, established lesion, and for blistering diseases special samples may be needed.',
            ],
          },
          {
            title: 'Debridement',
            body: [
              '[[proc.debridement|Debridement]] removes dead tissue, slough and debris, which feed bacteria and block healing.',
              'Methods: surgical or sharp (fastest, for large or infected dead tissue), autolytic (moist dressings let the body\'s own enzymes work), enzymatic, mechanical, and biological (sterile larvae).',
              'Emergency debridement is life-saving in [[cond.necrotizing-soft-tissue-infection|necrotizing infection]].',
              'Stable, dry, non-infected [[find.skin-necrosis-and-eschar|eschar]] on a heel or an ischemic limb is usually left alone: without blood supply the wound beneath will not heal. Vascular assessment comes first.',
            ],
          },
          {
            title: 'Skin grafts and flaps',
            body: [
              '[[proc.skin-grafting|Skin grafting]] moves skin from a donor site to cover a wound that cannot close on its own, such as a deep [[cond.thermal-burns|burn]].',
              'Split-thickness grafts take the epidermis and part of the dermis: they cover larger areas and the donor site heals by itself, but they contract more and look different.',
              'Full-thickness grafts take the whole dermis: better color and less contraction for the face and hands, but the donor site must be closed.',
              'A graft has no blood supply at first; it survives on fluid from the wound bed until new vessels grow in. Blood or fluid under it, shear (movement), infection and a poor bed make it fail.',
              'A flap carries its own blood supply and is used when the bed cannot support a graft (exposed bone, tendon or hardware).',
            ],
          },
          {
            title: 'After the procedure',
            body: [
              'Donor sites are wounds too: they are painful and need dressing ([[proc.wound-dressing|wound dressings]]).',
              'Scars from grafts and deep burns remodel over many months ([[phys.scar-formation|scar formation]]); pressure garments, therapy and sun protection help.',
            ],
          },
        ],
        checks: [
          check(`${TREAT}.biopsy-debridement-grafting`, 1, 'Diagnostics', 'decision', 2,
            'A changing pigmented mole is suspicious for melanoma. Which biopsy is generally preferred?',
            [
              'A superficial shave of the top only',
              'Freezing it without a sample',
              'Excision of the whole lesion with a narrow margin',
              'A blood test instead of a biopsy',
            ],
            2,
            'Melanoma staging depends on tumor thickness, so the whole lesion is removed when practical. A superficial shave can cut through the base and make the thickness impossible to measure.',
            ['proc.skin-biopsy', 'cond.melanoma', 'find.changing-mole'], [MELANOMA]),
          check(`${TREAT}.biopsy-debridement-grafting`, 2, 'Wound care', 'safety', 2,
            'A patient with poor foot pulses has a dry, black, stable eschar on the heel with no signs of infection. What is usually right?',
            [
              'Cut away the eschar today to expose the wound',
              'Apply wet dressings to soften it quickly',
              'Ignore it entirely',
              'Keep it dry and intact and arrange vascular assessment',
            ],
            3,
            'Without enough blood flow, removing stable eschar opens a wound that cannot heal and invites infection. Blood supply is assessed first.',
            ['proc.debridement', 'find.skin-necrosis-and-eschar', 'cond.leg-ulcers'], [PI_GUIDE]),
          check(`${TREAT}.biopsy-debridement-grafting`, 3, 'Grafting', 'recall', 1,
            'Why is a fresh skin graft immobilized and protected from fluid collecting underneath?',
            [
              'It has no blood supply at first and survives on contact with the wound bed until vessels grow in',
              'Movement makes the donor site heal faster',
              'Fluid under the graft prevents scarring',
              'Grafts only take if they are kept completely dry',
            ],
            0,
            'A graft depends on close contact with the bed for nourishment; shear, blood or fluid lift it away and it fails.',
            ['proc.skin-grafting', 'phys.wound-healing'], [OPENSTAX]),
        ],
        summary: [
          'Shave for superficial lesions, punch for rashes, excision for suspected melanoma.',
          'Debridement removes dead tissue, but stable dry eschar on an ischemic limb is left until blood flow is assessed.',
          'Grafts need a good bed and no shear or fluid underneath; flaps bring their own blood supply.',
        ],
      },
    ],
  },

  // ─── Course 6: The skin and the rest of the body ──────────────────────────
  {
    id: INTEG,
    system: 'integumentary',
    title: 'The skin and the rest of the body',
    summary:
      'Use the skin as a window on the circulation, the immune system, metabolism and medicines. Each lesson links a skin finding or injury to the other body systems it reveals or affects.',
    audience:
      'Learners who have finished the earlier integumentary courses: nursing and medical students, paramedics, emergency nurses and doctors. It connects to the cardiovascular, immune, endocrine and renal modules.',
    level: 'advanced',
    prerequisites: ['integumentary.course.assessment', 'integumentary.course.common-conditions', 'integumentary.course.emergencies'],
    sources: [OPENSTAX, SSC, SEPSIS3, BURN_RESUS, ISBI, IWGDF, ADA, PI_GUIDE, PI_STAGING, ANAPHYLAXIS, DRUG_ALLERGY, SJS],
    review: 'draft',
    lessons: [
      // 1 ─ perfusion and shock
      {
        id: `${INTEG}.perfusion-and-shock`,
        title: 'The skin as a window on perfusion and shock',
        objectives: [
          'Explain why the skin shows poor perfusion early in shock.',
          'Interpret capillary refill, mottling, skin temperature and sweating as signs of perfusion, including on darker skin.',
          'Recognize the shock states in which the skin is warm rather than cold.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'The first organ to be sacrificed',
            body: [
              'When blood pressure or flow falls, the sympathetic nervous system narrows skin vessels to send blood to the brain, heart and kidneys ([[phys.cutaneous-blood-flow|skin blood flow]]).',
              'So the skin becomes cool, pale and slow to refill before blood pressure falls. Skin signs can show shock early, while the blood pressure is still normal.',
              'Sympathetic activation also causes cold sweat ([[find.diaphoresis|diaphoresis]]): cool, pale, clammy skin is a classic sign of [[cond.hemorrhagic-shock|hemorrhagic]] and [[cardiogenic-shock|cardiogenic shock]].',
            ],
          },
          {
            title: 'Reading the skin',
            body: [
              '[[proc.capillary-refill-test|Capillary refill]]: press a fingertip or the skin over the sternum and count how long color takes to return. Cold surroundings, age and lighting affect it; trends matter more than one value.',
              '[[find.mottling|Mottling]]: a lace-like purple pattern, usually starting at the knees, reflects patchy small-vessel flow. Mottling that spreads up the thighs is a sign of severe shock.',
              'Temperature gradient: cool hands and feet with a warm trunk suggest vasoconstriction. Feel with the back of your hand moving from the toes upward.',
              'Color: pallor and [[find.cyanosis|cyanosis]] are harder to see on darker skin. Look at lips, gums, conjunctiva, nail beds, palms and soles ([[find.skin-tone-assessment|color change across skin tones]]), and compare with the patient\'s usual color.',
            ],
          },
          {
            title: 'Warm shock',
            body: [
              'In early [[cond.septic-shock|septic shock]] and in [[cond.anaphylaxis|anaphylaxis]], vessels widen: the skin may be warm and flushed despite shock. Later, septic shock can turn cold and mottled.',
              'In [[cond.neurogenic-shock|neurogenic shock]] after spinal cord injury, the sympathetic outflow is lost: warm, dry skin below the injury with low blood pressure and often a slow heart rate.',
              'Warm skin therefore does not exclude shock; blood pressure, mental state, urine output and [[lab.lactate|lactate]] complete the picture.',
            ],
          },
          {
            title: 'Using skin signs in practice',
            body: [
              'Skin signs are part of [[proc.sepsis-screening|sepsis screening]] and of reassessment after fluids: improving refill and shrinking mottling suggest better perfusion.',
              'Combine them with heart rate, blood pressure and [[find.altered-mental-status|mental state]]; no single skin sign is diagnostic.',
            ],
          },
        ],
        activity: {
          id: 'tool.sepsis-screening-trainer',
          prompt:
            'Work through a synthetic sepsis screen and note every point where a skin finding (temperature, mottling, refill, rash) changes your assessment.',
        },
        checks: [
          check(`${INTEG}.perfusion-and-shock`, 1, 'Perfusion', 'interpretation', 2,
            'After a car crash, an adult has a blood pressure of 112/70 mmHg, a heart rate of 118/min, and cool, pale, clammy hands with slow capillary refill. What does the skin suggest?',
            [
              'Perfusion is normal because the blood pressure is normal',
              'The patient is cold from the weather only',
              'Compensated shock: vessels in the skin are constricted to protect blood pressure',
              'Anxiety, which needs reassurance only',
            ],
            2,
            'Skin vasoconstriction and sweating can preserve blood pressure early in blood loss; cool clammy skin with tachycardia is a warning of compensated shock.',
            ['cond.hemorrhagic-shock', 'phys.cutaneous-blood-flow', 'find.diaphoresis'], [OPENSTAX]),
          check(`${INTEG}.perfusion-and-shock`, 2, 'Perfusion', 'recall', 2,
            'Which shock state classically produces warm, dry skin below the level of injury with a low blood pressure and slow heart rate?',
            [
              'Neurogenic shock',
              'Hemorrhagic shock',
              'Cardiogenic shock',
              'Hypovolemia from burns',
            ],
            0,
            'Loss of sympathetic outflow after spinal cord injury removes vasoconstriction and the heart rate response; the other states cause cool, constricted skin.',
            ['cond.neurogenic-shock', 'cond.spinal-cord-injury'], [OPENSTAX]),
          check(`${INTEG}.perfusion-and-shock`, 3, 'Perfusion', 'decision', 2,
            'You are assessing perfusion in a patient with very dark skin. Which approach is best?',
            [
              'Skip color assessment because it cannot be done on dark skin',
              'Rely only on the pulse oximeter',
              'Use pallor of the forearm as the main sign',
              'Look at the lips, conjunctiva, nail beds, palms and soles, and use capillary refill, temperature and mottling at the knees',
            ],
            3,
            'Color change is easier to see where pigment is lighter, and non-color signs (refill, temperature, mottling) work across skin tones. Pulse oximeters can overestimate saturation in darker skin.',
            ['find.skin-tone-assessment', 'proc.capillary-refill-test', 'find.mottling', 'proc.pulse-oximetry'], [OPENSTAX]),
        ],
        summary: [
          'The skin constricts early in shock: cool, pale, clammy skin and slow refill can come before low blood pressure.',
          'Mottling and its spread, refill trends and temperature gradients track perfusion; adapt color assessment to skin tone.',
          'Warm skin does not exclude shock (early sepsis, anaphylaxis, neurogenic shock).',
        ],
      },

      // 2 ─ rashes in systemic illness
      {
        id: `${INTEG}.rashes-in-systemic-illness`,
        title: 'Rashes in systemic illness',
        objectives: [
          'Recognize a non-blanching rash with fever as a medical emergency.',
          'Link typical skin signs to systemic diseases of the immune, endocrine, liver and kidney systems.',
          'Use the rash description to guide, not replace, assessment of the whole patient.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Non-blanching rash and fever',
            body: [
              '[[find.petechiae-and-purpura|Petechiae and purpura]] are bleeding into the skin: they do not fade when pressed (press a clear glass against them).',
              'With fever and an unwell patient, a non-blanching rash suggests meningococcal [[cond.sepsis|sepsis]] or [[cond.meningitis|meningitis]] until proved otherwise. This needs immediate antibiotics and escalation per local protocol; do not wait for the rash to spread.',
              'Other causes include low platelets ([[find.thrombocytopenia|thrombocytopenia]], [[cond.immune-thrombocytopenia|immune thrombocytopenia]]), [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]] and vasculitis. A [[panel.cbc|blood count]] and [[panel.coagulation|clotting tests]] help.',
            ],
          },
          {
            title: 'Red skin and shock',
            body: [
              '[[cond.toxic-shock-syndrome|Toxic shock syndrome]] causes a diffuse sunburn-like redness with fever and low blood pressure; the skin of the hands and feet often peels later.',
              'Widespread redness of most of the skin (erythroderma) from any cause behaves like a burn: heat and fluid loss and infection risk.',
              'Sudden [[find.urticaria|hives]] with breathing difficulty or low blood pressure is [[cond.anaphylaxis|anaphylaxis]].',
            ],
          },
          {
            title: 'Skin signs of chronic disease',
            body: [
              'Immune: a butterfly rash over the cheeks and sun-sensitive rashes in [[cond.systemic-lupus-erythematosus|lupus]]; raised, palpable purpura on the legs in [[cond.systemic-vasculitis|vasculitis]]; an expanding red ring (erythema migrans) in early [[cond.lyme-disease|Lyme disease]].',
              'Infection: a rash on the palms and soles can be secondary [[cond.syphilis|syphilis]]; recurrent or unusual infections and shingles in a young person may point to [[cond.hiv|HIV]].',
              'Endocrine: increased pigment in skin creases and gums in [[cond.adrenal-insufficiency|adrenal insufficiency]] ([[find.addisonian-hyperpigmentation|hyperpigmentation]]); thin skin, easy bruising and wide purple stretch marks in [[cond.cushing-syndrome|Cushing syndrome]]; dry, coarse skin in [[cond.hypothyroidism|hypothyroidism]].',
              'Liver and kidney: [[find.jaundice|jaundice]] and spider veins in [[cond.cirrhosis|cirrhosis]]; generalized [[find.pruritus|itch]] in liver disease or [[cond.chronic-kidney-disease|chronic kidney disease]].',
            ],
          },
          {
            title: 'Describe first, then think wide',
            body: [
              'Describe the rash precisely ([[find.rash-morphology|rash morphology]]): lesion type, color, blanching, distribution and mucosal involvement. A good description lets others recognize the pattern.',
              'Then examine the whole patient: vital signs, lymph nodes ([[find.lymphadenopathy|lymphadenopathy]]), joints, eyes and mouth. Many systemic diseases show in the skin first.',
            ],
          },
        ],
        activity: {
          id: 'tool.skin-lesion-describer',
          prompt:
            'In quiz mode, practice whether each lesion blanches and name its distribution. Then build a one-sentence description of a non-blanching rash on a darker skin tone.',
        },
        checks: [
          check(`${INTEG}.rashes-in-systemic-illness`, 1, 'Systemic rashes', 'decision', 1,
            'A feverish, drowsy young adult has scattered purple spots on the legs that do not fade under a pressed glass. What is the priority?',
            [
              'Treat as possible meningococcal sepsis: escalate immediately and give antibiotics per local protocol',
              'Arrange a skin biopsy and review the result next week',
              'Apply a steroid cream and reassess tomorrow',
              'Wait to see if the rash spreads before acting',
            ],
            0,
            'Fever with a non-blanching rash is meningococcal disease until proved otherwise and can kill within hours; treatment must not wait for spread or tests.',
            ['find.petechiae-and-purpura', 'cond.sepsis', 'cond.meningitis'], [SSC]),
          check(`${INTEG}.rashes-in-systemic-illness`, 2, 'Systemic rashes', 'recall', 2,
            'Increased pigmentation of the skin creases, scars and gums with tiredness and low blood pressure suggests which condition?',
            [
              'Cushing syndrome',
              'Hypothyroidism',
              'Primary adrenal insufficiency',
              'Psoriasis',
            ],
            2,
            'In primary adrenal insufficiency high ACTH and related peptides stimulate melanocytes, causing hyperpigmentation; Cushing syndrome causes thin skin and purple striae instead.',
            ['cond.adrenal-insufficiency', 'find.addisonian-hyperpigmentation'], [OPENSTAX]),
          check(`${INTEG}.rashes-in-systemic-illness`, 3, 'Systemic rashes', 'interpretation', 2,
            'A patient with fever and low blood pressure has a diffuse red rash like sunburn; a week later the skin of the palms peels. Which diagnosis fits best?',
            [
              'Contact dermatitis',
              'Toxic shock syndrome',
              'Scabies',
              'Basal cell carcinoma',
            ],
            1,
            'Bacterial toxins in toxic shock syndrome cause diffuse erythema, shock and later peeling of the hands and feet.',
            ['cond.toxic-shock-syndrome', 'find.erythema'], [OPENSTAX]),
        ],
        summary: [
          'Fever plus a non-blanching rash is an emergency: act on suspicion of meningococcal sepsis.',
          'Skin signs point to lupus, vasculitis, Lyme disease, syphilis, endocrine, liver and kidney disease.',
          'Describe precisely, then examine the whole patient.',
        ],
      },

      // 3 ─ burns and the whole body
      {
        id: `${INTEG}.burns-whole-body`,
        title: 'Burns and the whole body: fluid, airway and infection',
        objectives: [
          'Trace how a large burn affects circulation, lungs, kidneys, metabolism and immunity.',
          'Explain why carbon monoxide and airway injury change management regardless of burn size.',
          'Explain why burn patients are at high risk of infection and sepsis, and how sepsis looks different after burns.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'From local injury to body-wide inflammation',
            body: [
              'A large burn releases inflammatory signals into the blood ([[phys.burn-response|burn response]]). Capillaries leak everywhere, not just at the burn, so unburned tissues swell too.',
              'Plasma loss reduces circulating volume ([[find.hypovolemia|hypovolemia]]) and can reduce the heart\'s output; this is burn shock, managed with [[proc.burn-fluid-resuscitation|fluid resuscitation]].',
              'The kidneys suffer from low flow and, after deep or electrical injury, from myoglobin ([[cond.acute-kidney-injury|acute kidney injury]], [[cond.rhabdomyolysis|rhabdomyolysis]]). Urine output is the bedside guide.',
              'Swelling inside tight compartments can cause [[cond.compartment-syndrome|compartment syndrome]] of limbs or abdomen; circumferential eschar of the chest can restrict breathing until [[proc.escharotomy|escharotomy]].',
            ],
          },
          {
            title: 'Airway and breathing',
            body: [
              'Heat injures the upper airway, which swells over hours ([[cond.upper-airway-obstruction|upper airway obstruction]]); smoke chemicals injure the lower airways and lungs ([[cond.smoke-inhalation|smoke inhalation]]), sometimes leading to [[cond.ards|ARDS]].',
              '[[cond.carbon-monoxide-poisoning|Carbon monoxide]] binds hemoglobin and blocks oxygen delivery. A standard pulse oximeter cannot tell it from oxygen; [[lab.co-oximetry|co-oximetry]] measures it. High-flow [[drug.oxygen|oxygen]] speeds its removal.',
              'Fires involving plastics can also release cyanide, which blocks cell oxygen use; a high [[lab.lactate|lactate]] with shock after smoke exposure raises the question.',
            ],
          },
          {
            title: 'Metabolism and infection',
            body: [
              'After the first days, large burns cause a long hypermetabolic state: high heart rate, high temperature set point, muscle wasting and high energy needs. Early feeding ([[proc.enteral-nutrition|enteral nutrition]]) is part of treatment ([[phys.nutrition-and-energy-balance|energy balance]]).',
              'Without a skin barrier, and with immune function disturbed, burn wounds are easily colonized and infected. Lines, catheters and breathing tubes add risk.',
              '[[cond.sepsis|Sepsis]] is a leading cause of late death after burns. Because burn patients already have fever, fast heart rate and high white cell counts, general sepsis criteria fit poorly; burn teams look for change from the patient\'s own baseline, feeding intolerance and new confusion.',
              'Antibiotics are not given routinely to prevent infection; they are used for confirmed or strongly suspected infection, guided by cultures ([[lab.blood-culture|blood culture]]).',
            ],
          },
          {
            title: 'Temperature and the long view',
            body: [
              'Burned skin cannot hold heat; [[cond.hypothermia|hypothermia]] worsens clotting and outcome, so rooms and fluids are warmed.',
              'Recovery includes scars and contractures ([[phys.scar-formation|scar formation]]), itch, psychological effects and rehabilitation; burn care is a team effort over months.',
            ],
          },
        ],
        activity: {
          id: 'tool.lab-explorer',
          prompt:
            'Look up lactate, creatine kinase and co-oximetry. For each, write one sentence on why it might be abnormal in a patient rescued from a house fire.',
        },
        checks: [
          check(`${INTEG}.burns-whole-body`, 1, 'Burns', 'interpretation', 2,
            'A patient rescued from a smoky room has a pulse oximeter reading of 99% but a headache, confusion and vomiting. What is most likely being missed?',
            [
              'Simple anxiety',
              'Low blood sugar from fasting',
              'An allergic reaction to the smoke',
              'Carbon monoxide poisoning, which a standard pulse oximeter cannot detect',
            ],
            3,
            'Carboxyhemoglobin reads like oxyhemoglobin on standard oximeters, so saturation looks normal; co-oximetry measures it, and high-flow oxygen is given.',
            ['cond.carbon-monoxide-poisoning', 'lab.co-oximetry', 'proc.pulse-oximetry'], [ISBI]),
          check(`${INTEG}.burns-whole-body`, 2, 'Burns', 'recall', 2,
            'Why do unburned tissues swell in a patient with a large burn?',
            [
              'Inflammatory mediators make capillaries leak throughout the body',
              'The patient has been given too little fluid',
              'Burned skin pulls water out of the healthy skin',
              'Swelling only ever happens at the burn itself',
            ],
            0,
            'A large burn triggers a body-wide inflammatory response with generalized capillary leak; excess fluid can worsen it, but the leak is the root cause.',
            ['phys.burn-response', 'proc.burn-fluid-resuscitation'], [BURN_RESUS]),
          check(`${INTEG}.burns-whole-body`, 3, 'Burns', 'interpretation', 3,
            'On day 8 after a large burn, a patient who was stable becomes newly confused, stops tolerating tube feeds and needs more fluid to keep the blood pressure up. Fever and a fast heart rate have been present since admission. What is the concern?',
            [
              'Normal hypermetabolism that needs no action',
              'Sepsis, recognized by change from the patient\'s own baseline',
              'Recovery of the burn wound',
              'Heat stroke',
            ],
            1,
            'Fever and tachycardia are baseline after major burns, so new confusion, feeding intolerance and rising fluid needs are the warning signs of sepsis; cultures and urgent review follow.',
            ['cond.sepsis', 'cond.thermal-burns', 'lab.blood-culture'], [ISBI, SEPSIS3]),
        ],
        summary: [
          'A large burn is a body-wide inflammatory illness: capillary leak, burn shock, kidney and compartment risk.',
          'Think of airway swelling, smoke injury, carbon monoxide and cyanide whatever the burn size.',
          'Hypermetabolism, infection and sepsis dominate later; judge sepsis by change from the patient\'s baseline.',
        ],
      },

      // 4 ─ diabetes, vessels and the skin
      {
        id: `${INTEG}.diabetes-vessels-skin`,
        title: 'Diabetes, vessels and the skin',
        objectives: [
          'Explain how nerve damage, poor blood flow and infection combine to cause diabetic foot ulcers.',
          'Distinguish venous from arterial leg ulcers by their features and underlying cause.',
          'Describe the routine foot check that prevents ulcers and amputations.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Three problems that meet in the foot',
            body: [
              'Neuropathy: long-standing high glucose ([[cond.type-2-diabetes|type 2]] or [[cond.type-1-diabetes|type 1 diabetes]]) damages nerves ([[cond.peripheral-neuropathy|peripheral neuropathy]]). Loss of protective sensation means a stone in a shoe or a burn from a hot water bottle goes unnoticed; damage to nerves that control sweating leaves the skin dry and cracked.',
              'Ischemia: diabetes speeds atherosclerosis of leg arteries, so wounds receive less oxygen and heal slowly.',
              'Infection: high glucose impairs white cell function, and small wounds become infected; infection can spread to bone ([[cond.osteomyelitis|osteomyelitis]]).',
              'Together they produce the [[cond.diabetic-foot-ulcer|diabetic foot ulcer]], typically under pressure points such as the ball of the foot, often painless.',
            ],
          },
          {
            title: 'Reading a leg ulcer',
            body: [
              'Venous ulcers ([[cond.leg-ulcers|leg ulcers]]) usually sit near the inner ankle, are shallow with irregular edges and a lot of fluid, and come with swelling ([[find.edema|edema]]), brown staining and hardened skin from long-standing high vein pressure.',
              'Arterial ulcers are on the toes, heel or shin, look "punched out" with a pale base, and come with cool, hairless skin, weak pulses and pain that worsens when the leg is raised.',
              'Compression treats venous disease but can harm a leg with poor arterial supply, so arterial flow (often an ankle–brachial pressure comparison) is checked before compression.',
              'Neuropathic ulcers are painless and surrounded by thick callus; many diabetic ulcers are a mix of neuropathic and ischemic.',
            ],
          },
          {
            title: 'Prevention is the treatment',
            body: [
              'A regular [[proc.diabetic-foot-examination|diabetic foot examination]] checks sensation (monofilament), pulses, skin, nails, deformity and footwear, and sets the patient\'s risk level.',
              'Daily self-inspection, well-fitting shoes, care with nails and never walking barefoot are taught to every person at risk.',
              'Glucose control ([[lab.hba1c|HbA1c]]), stopping smoking and treating blood pressure and lipids slow nerve and vessel damage.',
            ],
          },
          {
            title: 'When an ulcer appears',
            body: [
              'Offloading (removing pressure from the ulcer, for example with a cast or special boot) is central: an ulcer under pressure will not heal.',
              'Assess blood flow and infection depth; a probe that reaches bone, or [[find.wound-infection-signs|infection signs]] spreading from the ulcer, needs urgent specialist review.',
              'A hot, red, swollen foot without an ulcer in a person with neuropathy can be acute Charcot foot (bone and joint destruction), which is easily mistaken for [[cond.cellulitis|cellulitis]] and also needs urgent offloading.',
              'Care is multidisciplinary: podiatry, vascular surgery, diabetes team, wound care and infection specialists.',
            ],
          },
        ],
        activity: {
          id: 'tool.glucose-insulin-lab',
          prompt:
            'Explore how sustained high glucose changes over time in the glucose–insulin lab, then list which of those changes damage nerves and vessels in the foot.',
        },
        checks: [
          check(`${INTEG}.diabetes-vessels-skin`, 1, 'Diabetic foot', 'recall', 1,
            'Why are many diabetic foot ulcers painless?',
            [
              'Diabetes numbs only the skin of the hands',
              'Ulcers in diabetes never become infected',
              'High glucose acts as a local anesthetic',
              'Nerve damage removes protective sensation, so injury goes unnoticed',
            ],
            3,
            'Peripheral neuropathy removes the pain that would normally make a person protect an injured foot, so pressure and trauma continue.',
            ['cond.diabetic-foot-ulcer', 'cond.peripheral-neuropathy'], [IWGDF]),
          check(`${INTEG}.diabetes-vessels-skin`, 2, 'Leg ulcers', 'safety', 2,
            'Before applying strong compression bandages to a leg ulcer, what must be checked?',
            [
              'The patient\'s HbA1c',
              'Arterial blood supply to the leg',
              'Whether the ulcer is painful',
              'The color of the wound fluid',
            ],
            1,
            'Compression treats venous disease but can cause tissue death in a leg with poor arterial flow; arterial assessment comes first.',
            ['cond.leg-ulcers'], [OPENSTAX]),
          check(`${INTEG}.diabetes-vessels-skin`, 3, 'Diabetic foot', 'interpretation', 3,
            'A person with diabetes and neuropathy has a hot, red, swollen midfoot with no break in the skin and no fever. What should not be missed?',
            [
              'Acute Charcot foot, which needs urgent offloading and specialist review',
              'Simple sprain that needs no follow-up',
              'Athlete\'s foot',
              'Sunburn',
            ],
            0,
            'Acute Charcot neuroarthropathy causes a warm, swollen foot and is often mistaken for cellulitis or a sprain; delay can leave a permanently deformed foot that ulcerates.',
            ['cond.diabetic-foot-ulcer', 'proc.diabetic-foot-examination', 'cond.cellulitis'], [IWGDF]),
        ],
        summary: [
          'Neuropathy, ischemia and infection combine in the diabetic foot.',
          'Venous ulcers: inner ankle, wet, swollen leg; arterial ulcers: punched out, pale, cold, painful; check arteries before compression.',
          'Regular foot checks, footwear and offloading prevent ulcers and amputations.',
        ],
      },

      // 5 ─ immobility, nutrition, pressure injury
      {
        id: `${INTEG}.immobility-nutrition-pressure`,
        title: 'Immobility, nutrition and pressure injury',
        objectives: [
          'Explain how pressure, shear, moisture and poor perfusion cause pressure injury.',
          'Identify patients from other specialties who are at high risk (spinal cord injury, hip fracture, intensive care, sedation).',
          'Describe how nutrition and continence care fit into prevention.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'How pressure injures skin',
            body: [
              'Pressure over a bony point squeezes capillaries shut; if it lasts long enough, the tissue dies ([[cond.pressure-injury|pressure injury]]). Muscle and fat near bone are more sensitive than skin, so damage can start deep and show late.',
              'Shear (skin held still while the body slides, for example when a patient slips down the bed) distorts vessels and adds to the injury.',
              'Moisture from sweat or incontinence ([[find.urinary-incontinence|urinary incontinence]]) softens skin and makes it break down more easily.',
              'Low blood pressure, vasopressor drugs, [[find.edema|edema]] and [[find.anemia|anemia]] reduce oxygen delivery and lower the time needed to injure tissue.',
            ],
          },
          {
            title: 'Who is at risk',
            body: [
              'People who cannot feel or move: [[cond.spinal-cord-injury|spinal cord injury]], stroke, sedation and anesthesia, [[find.delirium|delirium]] and advanced [[cond.dementia|dementia]].',
              'Older adults after [[cond.hip-fracture|hip fracture]], who may lie on a hard surface before and after surgery.',
              'Intensive care patients: immobility, low blood pressure, edema and devices.',
              'Medical devices (masks, tubes, collars, splints, catheters) cause device-related pressure injury in the skin beneath them; check under and around them.',
              'A structured risk assessment ([[proc.pressure-injury-prevention|pressure injury risk assessment]]) is combined with clinical judgment; no tool replaces looking at the skin.',
            ],
          },
          {
            title: 'Nutrition and the skin',
            body: [
              'Healing needs energy, protein and micronutrients ([[phys.nutrition-and-energy-balance|nutrition and energy balance]]); malnutrition raises risk and slows healing.',
              'Screen for malnutrition with a validated screening tool and weight history, and involve a dietitian. Feeding support ([[proc.enteral-nutrition|enteral nutrition]]) may be needed when intake is poor.',
              'Serum [[lab.albumin|albumin]] falls with inflammation and illness as well as poor intake, so it is a weak measure of nutrition on its own.',
            ],
          },
          {
            title: 'Prevention as a team task',
            body: [
              'Repositioning on a schedule set by the patient\'s risk and skin response, avoiding lying on reddened areas.',
              'A suitable support surface ([[dev.pressure-redistribution-surfaces|pressure-redistributing mattresses and cushions]]); heels lifted off the bed.',
              'Skin care: keep skin clean and dry, use barrier products for incontinence, avoid friction when moving.',
              'Early mobilization with physiotherapy, and regular skin checks, including on darker skin where early injury may show as a darker, warmer or firmer area rather than redness.',
            ],
          },
        ],
        activity: {
          id: 'tool.wound-staging-trainer',
          prompt:
            'Use prevention mode: for each synthetic patient, mark every risk factor that applies. Then stage one sacral wound and name the deepest tissue involved.',
        },
        checks: [
          check(`${INTEG}.immobility-nutrition-pressure`, 1, 'Pressure injury', 'recall', 2,
            'Why can a deep pressure injury appear days after a patient lay on the floor, with intact skin at first?',
            [
              'Pressure only affects the epidermis',
              'Muscle and fat near the bone are more sensitive to pressure than skin, so damage starts deep and appears late',
              'The patient was given too much fluid in hospital',
              'Pressure injuries are caused by infection, which takes days to grow',
            ],
            1,
            'Tissue near the bone is damaged first; it can show as a deep tissue injury that later opens. This is why stages are not "reversed" as the wound evolves.',
            ['cond.pressure-injury', 'tool.wound-staging-trainer'], [PI_STAGING, PI_GUIDE]),
          check(`${INTEG}.immobility-nutrition-pressure`, 2, 'Pressure injury', 'safety', 1,
            'Which patient is at particularly high risk of a device-related pressure injury?',
            [
              'A walking outpatient with a wrist watch',
              'A patient with a mild rash on the arm',
              'A sedated intensive care patient with a tight face mask and a cervical collar',
              'A healthy adult wearing glasses for reading',
            ],
            2,
            'Sedation removes the ability to feel and move away from pressure, and masks and collars press on skin for long periods; the skin under them is checked regularly.',
            ['cond.pressure-injury', 'proc.pressure-injury-prevention'], [PI_GUIDE]),
          check(`${INTEG}.immobility-nutrition-pressure`, 3, 'Nutrition', 'interpretation', 2,
            'An inpatient has a low serum albumin during a severe infection. What is the best interpretation for nutrition?',
            [
              'Albumin falls with inflammation, so it does not on its own show malnutrition; use a screening tool, weight history and intake',
              'Albumin proves severe protein malnutrition and is the main guide to feeding',
              'A low albumin rules out pressure injury risk',
              'Albumin infusion will heal the pressure injury',
            ],
            0,
            'Albumin is a negative acute-phase protein; nutrition is judged with structured screening, weight change and intake, with dietitian input.',
            ['lab.albumin', 'phys.nutrition-and-energy-balance'], [PI_GUIDE]),
        ],
        summary: [
          'Pressure, shear, moisture and poor perfusion cause pressure injury, often starting deep.',
          'High-risk patients come from every specialty; check under devices.',
          'Nutrition, continence care, repositioning, surfaces and mobilization are shared tasks.',
        ],
      },

      // 6 ─ allergy, drugs and the skin
      {
        id: `${INTEG}.allergy-drugs-skin`,
        title: 'Allergy, drugs and the skin',
        objectives: [
          'Distinguish immediate (hives, angioedema, anaphylaxis) from delayed drug reactions by timing and appearance.',
          'Recognize the warning signs that turn a drug rash into an emergency.',
          'Explain why an accurate allergy record matters, including removing wrong labels.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Two clocks',
            body: [
              'Immediate reactions start within minutes to a few hours of a dose. Mast cells release histamine: [[find.urticaria|hives]], [[cond.angioedema|angioedema]] (deeper swelling of lips, tongue, eyelids) and, when other systems are involved, [[cond.anaphylaxis|anaphylaxis]].',
              'Delayed reactions are driven by T cells and appear days to weeks after starting a drug. The commonest is the itchy, widespread [[cond.drug-eruption|exanthematous drug rash]]; rarer are severe reactions such as [[cond.stevens-johnson-syndrome|SJS/TEN]] and drug reaction with eosinophilia and systemic symptoms.',
              'Timing is the most useful history: when the drug was started, when the rash began and which other drugs changed recently.',
            ],
          },
          {
            title: 'Anaphylaxis is a whole-body reaction',
            body: [
              'Skin signs are present in most cases of anaphylaxis but not all; their absence does not exclude it.',
              'Look for airway swelling, wheeze, low blood pressure, collapse or gut symptoms alongside the skin.',
              'Intramuscular [[epinephrine|epinephrine]] is the first-line treatment; [[drug.antihistamines|antihistamines]] relieve itch and hives but do not treat airway swelling or shock.',
              'Angioedema without hives, especially with some blood pressure medicines (ACE inhibitors), can be bradykinin-driven and may not respond to anaphylaxis treatment; airway risk is the same.',
            ],
          },
          {
            title: 'When a drug rash is dangerous',
            body: [
              'Warning signs: skin pain, blistering or peeling; mucosal erosions; dusky or purple skin; fever and feeling unwell; facial swelling; swollen lymph nodes; abnormal liver or kidney tests or a high eosinophil count.',
              'Any of these: stop the suspected drug, escalate urgently, and check [[panel.cbc|blood count]], [[panel.liver|liver]] and kidney function.',
              'A simple exanthematous rash in a well patient often settles after the drug is stopped, with [[drug.emollients|emollients]] and a mild [[drug.topical-corticosteroids|topical steroid]] for itch.',
            ],
          },
          {
            title: 'Other ways drugs affect skin',
            body: [
              'Photosensitivity (some antibiotics, diuretics, antiarrhythmics) causes exaggerated [[cond.sunburn|sunburn]] on exposed skin.',
              'Long-term systemic steroids thin the skin and slow [[phys.wound-healing|wound healing]]; anticoagulants increase bruising; some cancer drugs cause hand and foot reactions.',
              'Fixed drug eruption: a round dusky patch that recurs at the same spot each time the drug is taken.',
            ],
          },
          {
            title: 'The allergy record',
            body: [
              'Record the drug, the reaction, its timing and severity ([[cond.drug-allergy|drug allergy]]). "Rash" alone is not enough to guide future prescribing.',
              'Many penicillin allergy labels are wrong; an inaccurate label pushes prescribers to broader, less effective antibiotics. Specialist evaluation ([[proc.allergy-testing|allergy testing]]) can remove labels safely.',
              'After SJS/TEN or another severe reaction, the drug must never be re-challenged.',
            ],
          },
        ],
        checks: [
          check(`${INTEG}.allergy-drugs-skin`, 1, 'Drug reactions', 'interpretation', 2,
            'Nine days after starting an antibiotic, a well patient develops an itchy, widespread pink rash of small spots and patches with no blisters or mouth sores. What is most likely?',
            [
              'Anaphylaxis',
              'Toxic epidermal necrolysis',
              'Meningococcal sepsis',
              'An exanthematous (morbilliform) drug eruption',
            ],
            3,
            'A delayed, itchy, widespread rash without warning signs in a well patient fits a simple drug eruption; anaphylaxis starts within minutes to hours.',
            ['cond.drug-eruption', 'cond.drug-allergy'], [DRUG_ALLERGY]),
          check(`${INTEG}.allergy-drugs-skin`, 2, 'Anaphylaxis', 'decision', 1,
            'Minutes after an injection, a patient has widespread hives, a hoarse voice and wheeze. What is the first-line treatment?',
            [
              'An oral antihistamine and observation',
              'Intramuscular epinephrine, with help called and the airway watched',
              'A topical steroid on the hives',
              'Stopping the drug next time only',
            ],
            1,
            'This is anaphylaxis with airway involvement; intramuscular epinephrine is first-line. Antihistamines help the skin but not the airway or circulation.',
            ['cond.anaphylaxis', 'epinephrine', 'drug.antihistamines'], [ANAPHYLAXIS]),
          check(`${INTEG}.allergy-drugs-skin`, 3, 'Drug reactions', 'safety', 2,
            'Which feature turns a drug rash into an emergency?',
            [
              'Painful skin with blistering and mouth erosions',
              'Mild itch that responds to an emollient',
              'A rash that faded after the drug was stopped',
              'A few spots on the trunk in a well patient',
            ],
            0,
            'Skin pain, blistering and mucosal erosions suggest SJS/TEN; the drug is stopped and urgent specialist care arranged.',
            ['cond.stevens-johnson-syndrome', 'find.blisters'], [SJS]),
        ],
        summary: [
          'Immediate reactions (hives, angioedema, anaphylaxis) come in minutes to hours; delayed rashes in days to weeks.',
          'Skin pain, blistering, mucosal erosions, fever or organ involvement make a drug rash an emergency.',
          'Record allergies precisely and remove wrong labels through specialist evaluation.',
        ],
      },
    ],
  },
];

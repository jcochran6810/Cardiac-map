import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Integumentary question bank, part B: findings at the bedside, burns and environmental injury, skin and soft-tissue
 * infection, wounds and ulcers, drug reactions, procedures and topical and anti-infective drugs.
 * Every keyed answer rests on a statement of the canonical page(s) in `refs` (draft: awaiting clinical review).
 * No drug doses: dosing belongs to the drug label and local protocol.
 */
const q = (
  slug: string,
  topic: string,
  type: Question['type'],
  difficulty: Question['difficulty'],
  stem: string,
  options: string[],
  answer: number,
  explanation: string,
  refs: string[],
  sources: string[],
  roles?: PlatformRole[],
): Question => ({ id: `integumentary.q.${slug}`, topic, type, stem, options, answer, explanation, refs, ...(roles ? { roles } : {}), difficulty, sources });

const SIGNS = 'Bedside skin findings';
const BURNS = 'Burns and environmental injury';
const INFECTION = 'Skin and soft-tissue infection';
const WOUNDS = 'Wounds and ulcers';
const REACTIONS = 'Drug reactions and skin cancer';
const PROCEDURES = 'Procedures and burn care';
const DRUGS = 'Skin drugs';

const OPENSTAX = 'src.openstax-ap2e';
const ISBI = 'src.burn-care-isbi-2016';
const ABA = 'src.burn-resus-aba-2023';
const NPIAP = 'src.pressure-injury-staging-2016';
const PI_GUIDE = 'src.pressure-injury-guideline-2019';
const IDSA = 'src.ssti-idsa-2014';
const IWGDF = 'src.diabetic-foot-iwgdf-2023';
const MELANOMA = 'src.melanoma-aad-2019';
const ATLS = 'src.atls-10';

const ACUTE_ROLES: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor'];

export const PART: Question[] = [
  // ─── Bedside skin findings (6) ────────────────────────────────────────────
  q(
    'hives-wheeze-anaphylaxis', SIGNS, 'safety', 1,
    'Minutes after a bee sting an adult has widespread hives, a wheeze and feels lightheaded. What is the priority?',
    ['Give an oral antihistamine and observe the hives', 'Treat as anaphylaxis: intramuscular epinephrine and emergency help', 'Apply a cold compress to the sting and reassess in an hour', 'Mark the edge of the hives to watch for spread'],
    1,
    '[[find.urticaria|Hives]] with breathing or circulation problems after an exposure is [[cond.anaphylaxis|anaphylaxis]], and [[epinephrine]] given intramuscularly is the first treatment. Antihistamines may ease itch but do not treat airway swelling or shock.',
    ['find.urticaria', 'cond.anaphylaxis', 'epinephrine'], ['src.anaphylaxis-2020'], ACUTE_ROLES,
  ),
  q(
    'knee-mottling-perfusion', SIGNS, 'interpretation', 2,
    'A febrile patient being treated for infection develops a lacy purple pattern spreading from the knees, with cool feet. What does this suggest?',
    ['A harmless reaction to a cold room in every case', 'An allergic drug rash', 'Poor skin perfusion, a warning sign of shock that needs urgent reassessment', 'Normal venous pooling from lying flat'],
    2,
    '[[find.mottling|Mottling]] reflects patchy constriction of small skin vessels and, in an ill patient, is a sign of poor perfusion; spreading mottling in suspected [[cond.septic-shock|septic shock]] needs prompt escalation. A [[proc.capillary-refill-test|capillary refill test]] adds information at the same time.',
    ['find.mottling', 'cond.septic-shock', 'proc.capillary-refill-test'], [OPENSTAX, 'src.ssc-2021'], ACUTE_ROLES,
  ),
  q(
    'sweaty-confused-check-glucose', SIGNS, 'decision', 1,
    'A person with diabetes is pale, sweating heavily and confused. Which quick bedside test should come first?',
    ['A capillary blood glucose', 'A skin scraping', 'A 12-lead ECG before anything else', 'Measuring the temperature in both armpits'],
    0,
    'Sympathetic activation in [[cond.hypoglycemia|hypoglycemia]] causes [[find.diaphoresis|diaphoresis]], and low glucose can quickly cause confusion; a fingerstick [[lab.glucose|glucose]] is fast and changes treatment at once. Sweating with chest pain or shock has other causes that still need assessment.',
    ['find.diaphoresis', 'cond.hypoglycemia', 'lab.glucose'], [OPENSTAX, 'src.hypoglycemia-es-2023'],
  ),
  q(
    'crepitus-gas-in-tissue', SIGNS, 'interpretation', 2,
    'Pressing around a painful, rapidly spreading thigh infection gives a crackling feeling under the fingers. What does this finding indicate?',
    ['Fluid collecting in an abscess', 'Gas in the soft tissue, which raises concern for necrotizing infection', 'Normal swelling of cellulitis', 'Calcium deposits from an old injury'],
    1,
    '[[find.soft-tissue-crepitus|Soft-tissue crepitus]] means gas in the tissues; with infection it suggests gas-forming organisms in [[cond.necrotizing-soft-tissue-infection|necrotizing soft-tissue infection]]. Its absence does not exclude that infection. In the chest wall it can instead come from air leak, as with a [[cond.pneumothorax|pneumothorax]].',
    ['find.soft-tissue-crepitus', 'cond.necrotizing-soft-tissue-infection', 'cond.pneumothorax'], [IDSA],
  ),
  q(
    'abcde-evolving', SIGNS, 'recall', 1,
    'In the ABCDE features of a mole that may be melanoma, what does "E" stand for?',
    ['Erythema around the mole', 'Elevation above the skin', 'Erosion of the surface', 'Evolving: change in size, shape, color or symptoms'],
    3,
    'ABCDE is asymmetry, border irregularity, color variation, diameter and evolving; change over time is one of the most important warning features ([[find.changing-mole]], [[cond.melanoma]]). Some melanomas do not fit the list, so any changing or unusual lesion deserves review.',
    ['find.changing-mole', 'cond.melanoma'], [MELANOMA],
  ),
  q(
    'wound-infection-spreading-redness', SIGNS, 'interpretation', 2,
    'Which finding on day 4 after a laceration repair most suggests wound infection rather than normal healing?',
    ['A thin pink rim along the wound edge', 'Mild itching around the sutures', 'Redness spreading beyond the wound edge with rising pain and pus', 'A small amount of clear fluid on the first day'],
    2,
    'Some redness and swelling at the edge is part of the inflammatory phase of [[phys.wound-healing|healing]]; spreading redness, increasing pain, warmth and pus are [[find.wound-infection-signs|signs of infection]]. Fever or red streaks toward the body suggest spread beyond the wound.',
    ['find.wound-infection-signs', 'phys.wound-healing', 'cond.lacerations'], [IDSA, OPENSTAX],
  ),

  // ─── Burns and environmental injury (7) ───────────────────────────────────
  q(
    'burn-first-aid-cool-water', BURNS, 'decision', 1,
    'A child’s forearm has just been scalded by hot water. Which first aid is most appropriate?',
    ['Cover with butter or oil to seal the skin', 'Apply ice directly to the burn', 'Cool the burn under cool running water for about 20 minutes and keep the child warm', 'Pop any blisters and leave the burn open'],
    2,
    'Cool running water soon after the injury limits the depth of a [[cond.thermal-burns|burn]]; ice can deepen the injury and oily remedies trap heat and contaminate the wound ([[proc.burn-dressing]]). Cooling large areas risks [[cond.hypothermia|hypothermia]], especially in children.',
    ['cond.thermal-burns', 'proc.burn-dressing', 'cond.hypothermia'], [ISBI],
  ),
  q(
    'inhalation-injury-airway', BURNS, 'safety', 2,
    'A man rescued from a burning house has soot in his mouth, singed nasal hair and a hoarse voice that is getting worse. Why is early airway assessment by an experienced clinician a priority?',
    ['Hoarseness is a normal effect of anxiety', 'His oxygen saturation will reliably warn of the problem first', 'Soot alone always requires a tracheostomy', 'Swelling of the upper airway can progress over hours and make later intubation very difficult'],
    3,
    'Heat and smoke can cause [[cond.smoke-inhalation|inhalation injury]] with upper airway swelling that worsens with time and fluids. Pulse oximetry can also read falsely normal in [[cond.carbon-monoxide-poisoning|carbon monoxide poisoning]], so it is not a safe guide here ([[cond.thermal-burns]]).',
    ['cond.smoke-inhalation', 'cond.carbon-monoxide-poisoning', 'cond.thermal-burns'], [ISBI, ATLS], ACUTE_ROLES,
  ),
  q(
    'dry-chemical-brush-then-irrigate', BURNS, 'decision', 2,
    'A worker has dry lime (an alkali) powder on the forearm, which is starting to burn. What should be done first?',
    ['Apply a weak acid to neutralize the alkali', 'Brush off the dry powder, remove contaminated clothing, then irrigate with large volumes of water', 'Cover with a dry dressing and transport without irrigation', 'Irrigate briefly for one minute, then dress'],
    1,
    'Removing dry chemical first avoids spreading it, and prolonged copious irrigation is the core of treatment for [[cond.chemical-burns|chemical burns]]; alkalis penetrate deeply by liquefying tissue. Neutralizing agents can produce heat and delay irrigation ([[proc.wound-irrigation]]).',
    ['cond.chemical-burns', 'proc.wound-irrigation'], [ISBI],
  ),
  q(
    'electrical-hidden-damage', BURNS, 'interpretation', 2,
    'After a high-voltage electrical injury a patient has only small entry and exit wounds. Why is this reassuring appearance misleading?',
    ['Electrical burns heal faster than thermal burns', 'Electrical injury only affects the skin', 'The skin wounds are always full thickness', 'Current can destroy deep muscle and nerves under intact skin, causing rhabdomyolysis, compartment syndrome and arrhythmias'],
    3,
    'In [[cond.electrical-injury|electrical injury]] the visible skin wound underestimates damage along the current path through deeper tissues, which can cause [[cond.rhabdomyolysis|rhabdomyolysis]] and [[cond.compartment-syndrome|compartment syndrome]]. Burn surface-area estimates are therefore not reliable for these patients.',
    ['cond.electrical-injury', 'cond.rhabdomyolysis', 'cond.compartment-syndrome'], [ISBI, ATLS],
  ),
  q(
    'frostbite-refreeze-risk', BURNS, 'decision', 2,
    'A climber has frostbitten toes and still faces a long walk out in freezing conditions. What do frostbite guidelines advise about thawing?',
    ['Thaw immediately by rubbing the toes with snow', 'Thaw over an open fire as soon as possible', 'Avoid thawing if there is a real risk that the tissue will refreeze', 'Always walk on the toes after thawing to restore blood flow'],
    2,
    'Thawing followed by refreezing causes more tissue damage than delaying thawing, so field thawing is avoided when refreezing is likely ([[cond.frostbite]]). Rubbing damages tissue, and dry heat sources can burn numb skin ([[proc.rewarming]]).',
    ['cond.frostbite', 'proc.rewarming'], ['src.frostbite-wms-2024'],
  ),
  q(
    'hypothermia-gentle-handling', BURNS, 'safety', 2,
    'Why should a severely hypothermic patient be moved gently and kept horizontal?',
    ['Rough handling can trigger ventricular fibrillation in a cold heart', 'Movement raises the core temperature too fast', 'It stops the patient from shivering', 'Gentle handling prevents frostbite'],
    0,
    'A very cold myocardium is irritable, and rough movement has been linked to [[ventricular-fibrillation|ventricular fibrillation]] in severe [[cond.hypothermia|hypothermia]]. Wet clothing is removed and the patient insulated as [[proc.rewarming|rewarming]] begins.',
    ['cond.hypothermia', 'proc.rewarming', 'ventricular-fibrillation'], ['src.hypothermia-wms-2019'], ACUTE_ROLES,
  ),
  q(
    'heat-stroke-cool-first', BURNS, 'decision', 2,
    'At an outdoor race a runner collapses, is confused and feels very hot. Core temperature is markedly raised. What is the most important first step?',
    ['Transport first and cool on arrival at hospital', 'Give oral fluids and let the runner rest in the shade', 'Give an antipyretic such as acetaminophen', 'Start rapid cooling at once, ideally by cold-water immersion'],
    3,
    'Confusion with a high core temperature is [[cond.heat-illness|heat stroke]]; the time spent overheated drives organ damage, so rapid cooling on scene comes first. Antipyretics act on a raised set point and do not help when [[phys.thermoregulation|thermoregulation]] has been overwhelmed.',
    ['cond.heat-illness', 'phys.thermoregulation'], ['src.heat-illness-wms-2024'], ACUTE_ROLES,
  ),

  // ─── Skin and soft-tissue infection (6) ───────────────────────────────────
  q(
    'bilateral-red-legs-not-cellulitis', INFECTION, 'interpretation', 2,
    'An older adult has red, scaly, mildly itchy skin on both lower legs, with no fever, and the redness is similar on each side. Which statement is most accurate?',
    ['This is classic bilateral cellulitis needing intravenous antibiotics', 'Cellulitis is usually one-sided, so a mimic such as stasis dermatitis is more likely', 'Redness on both legs proves necrotizing infection', 'Antibiotics are needed whenever a leg is red'],
    1,
    '[[cond.cellulitis|Cellulitis]] is usually unilateral, and symmetrical redness of both legs suggests a mimic, often related to venous disease ([[cond.leg-ulcers]], [[find.erythema]]). Mistaking these for infection leads to unnecessary antibiotics.',
    ['cond.cellulitis', 'find.erythema', 'cond.leg-ulcers'], [IDSA],
  ),
  q(
    'abscess-drainage', INFECTION, 'decision', 1,
    'A healthy adult has a fluctuant, tender skin abscess on the thigh with no spreading redness or fever. What is the main treatment?',
    ['Incision and drainage', 'Topical antibiotic cream alone', 'A warm compress and review in two weeks', 'Antibiotics alone without drainage'],
    0,
    'Pus in a [[cond.skin-abscess|skin abscess]] is walled off from the bloodstream, so drainage is the key treatment ([[proc.incision-and-drainage]]); antibiotics are added in some situations, such as systemic signs or spreading cellulitis ([[drug.antibiotics-skin-soft-tissue]]).',
    ['cond.skin-abscess', 'proc.incision-and-drainage', 'drug.antibiotics-skin-soft-tissue'], [IDSA],
  ),
  q(
    'nsti-pain-out-of-proportion', INFECTION, 'safety', 2,
    'Two days after a small leg scratch, a patient has severe pain far beyond what the faint, dusky skin change explains, and a fast heart rate. What is the key next step?',
    ['Mark the edge and review in 48 hours', 'Urgent surgical assessment for necrotizing infection, alongside resuscitation and intravenous antibiotics', 'Oral antibiotics and discharge', 'A topical steroid for inflammation'],
    1,
    'Pain out of proportion to the skin findings is an early warning of [[cond.necrotizing-soft-tissue-infection|necrotizing soft-tissue infection]]; survival depends on early surgical [[proc.debridement|debridement]], and imaging must not delay surgery when suspicion is high. Skin changes often lag behind the deep spread.',
    ['cond.necrotizing-soft-tissue-infection', 'proc.debridement', 'cond.sepsis'], [IDSA], ['paramedic', 'er-nurse', 'er-doctor', 'medical-student'],
  ),
  q(
    'zoster-nose-tip-eye', INFECTION, 'interpretation', 3,
    'A patient with a painful band of blisters on one side of the forehead also has blisters on the tip of the nose. Why does this matter?',
    ['It means the rash has crossed the midline and is not shingles', 'It means antivirals are no longer useful', 'It shows the infection is bacterial', 'It suggests the nasociliary branch is involved, raising the risk of eye involvement that needs urgent eye assessment'],
    3,
    'Lesions on the tip of the nose (Hutchinson sign) point to involvement of the nasociliary branch of the ophthalmic nerve, which also supplies the eye; [[cond.shingles|shingles]] near the eye needs urgent eye assessment. [[drug.antivirals-herpes|Antivirals]] work best when started early.',
    ['cond.shingles', 'drug.antivirals-herpes'], [OPENSTAX],
  ),
  q(
    'scabies-treat-contacts', INFECTION, 'decision', 2,
    'An adult is diagnosed with scabies; the itch is worst at night and family members are also itching. Which advice is most important?',
    ['Treat only the patient and see whether others improve', 'Expect the itch to stop on the day of treatment', 'Use a strong topical steroid instead of a scabicide', 'Treat close contacts at the same time and wash bedding and clothing'],
    3,
    'Close contacts can carry mites before they itch, so treating everyone together prevents reinfection ([[cond.scabies]]). Itch ([[find.pruritus|pruritus]]) is a hypersensitivity reaction and can persist for some weeks after successful treatment, which is not by itself a sign of failure.',
    ['cond.scabies', 'find.pruritus'], [OPENSTAX],
  ),

  q(
    'tinea-steroid-worsens', INFECTION, 'safety', 2,
    'A red, ring-shaped, scaly patch with a raised edge has spread after weeks of a strong topical steroid. What is the likely problem?',
    ['Psoriasis responding normally', 'An allergic contact dermatitis that will clear soon', 'A fungal infection worsened and disguised by the steroid', 'Normal skin aging'],
    2,
    'Topical steroids reduce inflammation but let dermatophytes grow, which can spread and blur a [[cond.fungal-skin-infections|fungal infection]] (sometimes called tinea incognito). Scrapings confirm the diagnosis and treatment is with an [[drug.antifungals|antifungal]], not a [[drug.topical-corticosteroids|topical corticosteroid]].',
    ['cond.fungal-skin-infections', 'drug.antifungals', 'drug.topical-corticosteroids'], ['src.openstax-microbiology'],
  ),
  // ─── Wounds and ulcers (3) ────────────────────────────────────────────────
  q(
    'pressure-injury-stage-3', WOUNDS, 'interpretation', 2,
    'A sacral wound shows full-thickness skin loss with visible fat and granulation tissue, but no exposed muscle, tendon or bone, and the base is clearly seen. Which stage is this?',
    ['Stage 2', 'Stage 3', 'Stage 4', 'Unstageable'],
    1,
    'Visible fat without exposed fascia, muscle, tendon, ligament, cartilage or bone is stage 3 in the NPIAP system ([[cond.pressure-injury]]); stage 2 is partial-thickness loss with exposed dermis, and a base hidden by slough or eschar is unstageable. Practice in the [[tool.wound-staging-trainer]].',
    ['cond.pressure-injury', 'tool.wound-staging-trainer'], [NPIAP],
  ),
  q(
    'leg-ulcer-check-arterial-before-compression', WOUNDS, 'safety', 2,
    'Before starting compression bandaging for a lower-leg ulcer, what should be checked first?',
    ['That the ulcer is free of all bacteria', 'Arterial circulation, for example pulses and the ankle–brachial pressure index', 'That the patient has stopped all creams', 'Serum albumin'],
    1,
    'Compression helps venous ulcers but can cause tissue damage in a leg with poor arterial supply, so arterial disease is assessed before it is applied ([[cond.leg-ulcers]]). Venous ulcers are typically shallow near the inner ankle; arterial ulcers tend to be painful and punched out on the toes or foot.',
    ['cond.leg-ulcers', 'proc.wound-dressing'], [OPENSTAX],
  ),
  q(
    'probe-to-bone-osteomyelitis', WOUNDS, 'interpretation', 3,
    'A sterile metal probe passed into a diabetic foot ulcer touches hard, gritty bone. What does this finding raise concern for?',
    ['Underlying osteomyelitis', 'A healing ulcer ready for closure', 'Gout', 'Normal ulcer depth'],
    0,
    'A positive probe-to-bone test in an infected [[cond.diabetic-foot-ulcer|diabetic foot ulcer]] raises the likelihood of [[cond.osteomyelitis|osteomyelitis]] and prompts imaging and further testing. It is one part of the assessment, combined with clinical findings, not a diagnosis by itself.',
    ['cond.diabetic-foot-ulcer', 'cond.osteomyelitis'], [IWGDF],
  ),

  // ─── Drug reactions and skin cancer (2) ───────────────────────────────────
  q(
    'sjs-mucosa-stop-drug', REACTIONS, 'safety', 2,
    'A week after starting a new anticonvulsant, a patient has fever, painful dusky skin with blisters, and sores in the mouth and eyes. What matters most first?',
    ['Continue the drug and add an antihistamine', 'Apply a strong topical steroid and discharge', 'Treat as viral illness and review in a week', 'Stop the suspected drug and arrange urgent transfer to a specialist or burn unit'],
    3,
    'Skin pain, blistering and mucosal involvement after a new drug suggest [[cond.stevens-johnson-syndrome|Stevens–Johnson syndrome or toxic epidermal necrolysis]]; stopping the culprit early and specialist supportive care matter most. A simple [[cond.drug-eruption|drug rash]] does not usually cause mucosal erosions or skin pain.',
    ['cond.stevens-johnson-syndrome', 'cond.drug-eruption'], ['src.sjs-ten-uk-2016'], ['er-nurse', 'er-doctor', 'medical-student', 'paramedic'],
  ),
  q(
    'bcc-local-destruction', REACTIONS, 'recall', 2,
    'Which statement best describes basal cell carcinoma?',
    ['It spreads to distant organs early in most patients', 'It usually grows slowly and invades locally, rarely spreading to distant sites', 'It arises from melanocytes', 'It occurs only on skin never exposed to the sun'],
    1,
    '[[cond.basal-cell-carcinoma|Basal cell carcinoma]], often a pearly papule with fine surface vessels on sun-exposed skin, grows slowly and destroys tissue locally but rarely metastasizes. [[cond.melanoma|Melanoma]] arises from [[anat.melanocytes|melanocytes]].',
    ['cond.basal-cell-carcinoma', 'cond.melanoma', 'anat.melanocytes'], [OPENSTAX],
  ),

  // ─── Procedures and burn care (7) ─────────────────────────────────────────
  q(
    'rule-of-nines-arm-chest', PROCEDURES, 'interpretation', 1,
    'Using the adult rule of nines, about what percentage of body surface is burned if the whole of one arm and the whole front of the trunk have partial-thickness burns?',
    ['18 %', '27 %', '36 %', '45 %'],
    1,
    'In adults each arm is about 9 % and the front of the trunk about 18 %, giving 27 % ([[proc.burn-assessment]]). Superficial (epidermal-only) burns such as [[cond.sunburn|sunburn]] are not counted. Practice with the [[tool.burn-surface-area-trainer]]; adult proportions do not apply to children.',
    ['proc.burn-assessment', 'tool.burn-surface-area-trainer', 'cond.sunburn'], [ISBI, ATLS],
  ),
  q(
    'palmar-method-one-percent', PROCEDURES, 'recall', 1,
    'For a patchy burn, the area of the patient’s own palm including the fingers represents about what proportion of body surface?',
    ['0.1 %', '5 %', '1 %', '10 %'],
    2,
    'The palmar method uses the patient’s palm with fingers as roughly 1 % of total body surface area, useful for scattered burns ([[proc.burn-assessment]]). It is the patient’s hand, not the examiner’s, that is used ([[tool.burn-surface-area-trainer]]).',
    ['proc.burn-assessment', 'tool.burn-surface-area-trainer'], [ISBI],
  ),
  q(
    'burn-fluids-titrate-urine', PROCEDURES, 'decision', 3,
    'After burn fluid resuscitation has been started from a formula estimate, what mainly guides changes to the rate?',
    ['The formula volume, which must be given unchanged', 'The patient’s thirst', 'Skin color of the burned area', 'Hourly urine output and the patient’s overall response, aiming to avoid both under- and over-resuscitation'],
    3,
    'Formulas give only a starting estimate; the rate is then adjusted to urine output and clinical response, because too much fluid can cause harmful swelling and [[cond.compartment-syndrome|compartment syndrome]] ([[proc.burn-fluid-resuscitation]], [[find.oliguria]]). Volumes and rates follow local burn protocols.',
    ['proc.burn-fluid-resuscitation', 'find.oliguria', 'cond.compartment-syndrome'], [ABA], ['er-nurse', 'er-doctor', 'medical-student'],
  ),
  q(
    'escharotomy-circumferential', PROCEDURES, 'interpretation', 3,
    'A patient with a circumferential full-thickness burn of the chest needs rising ventilation pressures and has poor chest movement. Which procedure addresses the cause?',
    ['Escharotomy', 'Skin grafting at once', 'Needle decompression of both sides', 'Applying a tighter dressing'],
    0,
    'Rigid [[find.skin-necrosis-and-eschar|eschar]] around the chest can restrict breathing, and around a limb can cut off circulation; cutting through it ([[proc.escharotomy]]) releases the constriction. [[proc.skin-grafting|Grafting]] comes later, after the dead tissue is removed.',
    ['proc.escharotomy', 'find.skin-necrosis-and-eschar', 'proc.skin-grafting', 'anat.chest-wall'], [ISBI],
  ),
  q(
    'capillary-refill-cold-limitation', PROCEDURES, 'interpretation', 2,
    'A capillary refill test on the finger of a patient who has been outside in cold weather is prolonged. What is an important limitation of this result?',
    ['Cold skin alone can prolong capillary refill, so it must be read in context', 'It proves the patient is in shock', 'Capillary refill is unaffected by temperature', 'It shows the hemoglobin level'],
    0,
    'A cold environment constricts skin vessels and slows refill even with normal circulation ([[proc.capillary-refill-test]], [[phys.cutaneous-blood-flow]]). Lighting and pressing time also matter, so the test is one sign among several.',
    ['proc.capillary-refill-test', 'phys.cutaneous-blood-flow'], [OPENSTAX, 'src.ssc-2021'],
  ),
  q(
    'suspected-melanoma-excision-biopsy', PROCEDURES, 'decision', 3,
    'For a mole suspected to be melanoma, which biopsy approach is generally preferred?',
    ['A superficial shave that removes only the top of the lesion', 'Excision of the whole lesion with a narrow margin, to the depth needed to measure thickness', 'No biopsy; watch for one year', 'Freezing the lesion without a sample'],
    1,
    'Complete removal with a narrow margin lets the pathologist measure the full thickness (Breslow depth), which guides staging and further surgery ([[proc.skin-biopsy]], [[cond.melanoma]]). A partial shave can cut through the lesion and underestimate depth; destruction leaves no tissue to examine.',
    ['proc.skin-biopsy', 'cond.melanoma'], [MELANOMA],
  ),
  q(
    'pressure-prevention-repositioning', PROCEDURES, 'decision', 1,
    'Which combination best helps prevent pressure injury in a patient who cannot move in bed?',
    ['A single daily skin check and a thicker gown', 'Massaging red bony areas firmly', 'Regular repositioning, a pressure-redistributing surface, skin care and attention to nutrition', 'Raising the head of the bed as high as possible all day'],
    2,
    'Prevention combines risk assessment, regular repositioning, [[dev.pressure-redistribution-surfaces|pressure-redistributing surfaces]], moisture management and nutrition ([[proc.pressure-injury-prevention]]). Massaging reddened areas can add damage, and a high head-of-bed position increases shear on the sacrum.',
    ['proc.pressure-injury-prevention', 'dev.pressure-redistribution-surfaces', 'cond.pressure-injury'], [PI_GUIDE], ['nursing-student', 'er-nurse', 'general'],
  ),

  // ─── Skin drugs (4) ───────────────────────────────────────────────────────
  q(
    'potent-steroid-face-folds', DRUGS, 'safety', 2,
    'Where should a high-potency topical corticosteroid generally be avoided or used only with specialist advice?',
    ['On thick plaques on the elbows', 'On the face and in skin folds such as the groin and armpits', 'On the palms and soles', 'On the scalp'],
    1,
    'Thin skin and occluded folds absorb more steroid, so the risk of thinning (atrophy), stretch marks and other effects is higher there ([[drug.topical-corticosteroids]]). Thick skin on the palms, soles and elbow plaques often needs a stronger product to work.',
    ['drug.topical-corticosteroids', 'anat.skin-overview'], ['src.psoriasis-topical-aad-2021', 'src.atopic-dermatitis-aad-2023'],
  ),
  q(
    'emollients-mainstay-eczema', DRUGS, 'recall', 1,
    'In atopic dermatitis, what is the role of emollients (moisturizers)?',
    ['Used only during flares and stopped when skin is clear', 'Avoided because they trap bacteria', 'Applied regularly, even when skin is clear, to repair the barrier and reduce flares', 'A replacement for every other treatment in severe disease'],
    2,
    '[[drug.emollients|Emollients]] restore the damaged [[phys.skin-barrier|skin barrier]] in [[cond.atopic-dermatitis|atopic dermatitis]] and are used every day as maintenance; anti-inflammatory treatment is added for flares.',
    ['drug.emollients', 'cond.atopic-dermatitis', 'phys.skin-barrier'], ['src.atopic-dermatitis-aad-2023'],
  ),
  q(
    'isotretinoin-teratogenic', DRUGS, 'safety', 2,
    'Why must pregnancy be prevented in a patient taking oral isotretinoin for severe acne?',
    ['It causes severe birth defects', 'It stops ovulation permanently', 'It reduces the effect of all contraceptives', 'It causes hair loss in the fetus only'],
    0,
    'Oral isotretinoin, a [[drug.retinoids|retinoid]], is strongly teratogenic, so prescribing programs require reliable pregnancy prevention and testing ([[cond.acne]]). Topical retinoids are also generally avoided in pregnancy.',
    ['drug.retinoids', 'cond.acne'], ['src.acne-aad-2024'],
  ),
  q(
    'purulent-ssti-mrsa', DRUGS, 'interpretation', 3,
    'When antibiotics are needed for a skin infection, how does the presence of pus change the usual target organism?',
    ['Pus means a fungal cause', 'Purulent and non-purulent infections have the same organisms', 'Pus rules out bacterial infection', 'Purulent infections are more often staphylococcal, so methicillin-resistant Staphylococcus aureus is considered; non-purulent cellulitis is more often streptococcal'],
    3,
    'Abscesses and purulent cellulitis are usually caused by Staphylococcus aureus, including resistant strains in many areas, while typical non-purulent [[cond.cellulitis|cellulitis]] is mostly streptococcal ([[drug.antibiotics-skin-soft-tissue]]). Choice of drug follows local resistance patterns and guidance.',
    ['drug.antibiotics-skin-soft-tissue', 'cond.cellulitis', 'cond.skin-abscess'], [IDSA],
  ),
];

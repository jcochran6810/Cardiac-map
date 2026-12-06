import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Integumentary question bank, part A: skin layers, appendages, cells and nerves, barrier and renewal, temperature,
 * healing and the burn response, and the vocabulary of skin findings.
 * Every keyed answer rests on a statement of the canonical page(s) in `refs` (draft: awaiting clinical review).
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

const LAYERS = 'Skin layers';
const APPENDAGES = 'Hair, nails and glands';
const CELLS = 'Cells, vessels and nerves';
const BARRIER = 'Barrier and renewal';
const TEMP = 'Temperature and sensation';
const HEALING = 'Injury and healing';
const DESCRIBING = 'Describing skin';

const OPENSTAX = 'src.openstax-ap2e';
const MICRO = 'src.openstax-microbiology';
const ISBI = 'src.burn-care-isbi-2016';
const ABA = 'src.burn-resus-aba-2023';
const NPIAP = 'src.pressure-injury-staging-2016';
const PI_GUIDE = 'src.pressure-injury-guideline-2019';
const HEAT = 'src.heat-illness-wms-2024';

const ACUTE_ROLES: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor'];

export const PART: Question[] = [
  // ─── Skin layers (7) ──────────────────────────────────────────────────────
  q(
    'epidermis-avascular', LAYERS, 'recall', 1,
    'How do the living cells of the epidermis receive oxygen and nutrients?',
    ['From capillary loops that run up into the stratum basale', 'By diffusion from blood vessels in the underlying dermis', 'From arteries that open into the stratum corneum', 'Directly from vessels in the subcutaneous fat'],
    1,
    'The [[anat.epidermis|epidermis]] has no blood vessels of its own; its deepest cells are fed by diffusion from capillaries in the papillary [[anat.dermis|dermis]]. This is why a wound that bleeds has reached at least the dermis.',
    ['anat.epidermis', 'anat.dermis'], [OPENSTAX],
  ),
  q(
    'stratum-basale-divides', LAYERS, 'recall', 1,
    'In which layer of the epidermis do keratinocytes divide to renew the skin?',
    ['Stratum corneum', 'Stratum granulosum', 'Stratum lucidum', 'Stratum basale'],
    3,
    'Stem cells in the single-cell-thick stratum basale divide, and their daughters are pushed upward, mature and die as they reach the stratum corneum ([[phys.epidermal-turnover|epidermal turnover]]). The stratum corneum is made of dead, flattened cells that cannot divide.',
    ['anat.epidermis', 'phys.epidermal-turnover'], [OPENSTAX],
  ),
  q(
    'stratum-lucidum-thick-skin', LAYERS, 'recall', 2,
    'The stratum lucidum, a thin clear layer of the epidermis, is normally present only in which skin?',
    ['The scalp', 'The eyelids and face', 'The palms of the hands and soles of the feet', 'The skin of the back'],
    2,
    'Thick skin, found on the palms and soles, has five epidermal layers including the stratum lucidum; thin skin over the rest of the body has four ([[anat.skin-overview]]). The eyelids have some of the thinnest skin on the body.',
    ['anat.skin-overview', 'anat.epidermis'], [OPENSTAX],
  ),
  q(
    'blister-at-basement-membrane', LAYERS, 'interpretation', 2,
    'A tense blister forms because the anchoring at the basement membrane zone has failed. Between which two structures has the skin split?',
    ['The stratum corneum and the stratum granulosum', 'The epidermis and the dermis', 'The dermis and the subcutaneous tissue', 'The papillary and reticular layers of the dermis'],
    1,
    'The [[anat.dermal-epidermal-junction|dermal–epidermal junction]] (basement membrane zone) holds the epidermis to the dermis; when it fails the whole epidermis forms the roof of the [[find.blisters|blister]], which therefore tends to be tense rather than flaccid. A split high in the epidermis gives a thin roof that breaks easily.',
    ['anat.dermal-epidermal-junction', 'find.blisters'], [OPENSTAX],
  ),
  q(
    'reticular-dermis-strength', LAYERS, 'recall', 1,
    'Which layer gives the skin most of its strength and elasticity?',
    ['The stratum spinosum of the epidermis', 'The stratum corneum', 'The reticular layer of the dermis', 'The subcutaneous fat'],
    2,
    'The reticular [[anat.dermis|dermis]] is dense irregular connective tissue packed with collagen and elastic fibers made by fibroblasts; it resists tearing and lets skin stretch and recoil. The stratum corneum is a water barrier, not a source of tensile strength.',
    ['anat.dermis', 'anat.skin-overview'], [OPENSTAX],
  ),
  q(
    'subcutaneous-injection-hypodermis', LAYERS, 'recall', 1,
    'A subcutaneous injection, such as insulin, places the medicine in which tissue?',
    ['The hypodermis: loose connective tissue and fat beneath the dermis', 'The papillary dermis just under the epidermis', 'The skeletal muscle beneath the deep fascia', 'The living layers of the epidermis'],
    0,
    'The [[anat.hypodermis|hypodermis]] (subcutaneous tissue) lies under the dermis and is mostly fat and loose connective tissue; drugs placed there are absorbed more slowly than from muscle. An intradermal injection, used for some skin tests, stays in the dermis.',
    ['anat.hypodermis', 'anat.dermis'], [OPENSTAX], ['general', 'nursing-student', 'medical-student'],
  ),
  q(
    'incision-along-tension-lines', LAYERS, 'decision', 2,
    'A surgeon plans an elective incision on the face. Which orientation is most likely to leave a narrow, less visible scar?',
    ['Perpendicular to the relaxed skin tension lines', 'Diagonally across the tension lines', 'In any direction, since orientation does not affect scarring', 'Parallel to the relaxed skin tension lines'],
    3,
    'Cuts parallel to [[anat.skin-tension-lines|skin tension lines]] are pulled apart less, so they gape less and tend to [[phys.scar-formation|heal]] with a finer scar. A wound across the lines is held open by the pull of collagen fibers and usually scars more widely.',
    ['anat.skin-tension-lines', 'phys.scar-formation', 'proc.wound-closure'], [OPENSTAX],
  ),

  // ─── Hair, nails and glands (4) ───────────────────────────────────────────
  q(
    'arrector-pili-goosebumps', APPENDAGES, 'recall', 1,
    'Which structure contracts to raise the hairs and produce "goose bumps" in cold or fear?',
    ['The sebaceous gland', 'The hair bulb matrix', 'The arrector pili muscle', 'The dermal papilla'],
    2,
    'The arrector pili is a small smooth muscle attached to each [[anat.hair-follicles|hair follicle]]; sympathetic nerves make it contract. The hair bulb matrix is where the hair grows, and the sebaceous gland empties oil into the follicle.',
    ['anat.hair-follicles', 'anat.sebaceous-glands'], [OPENSTAX],
  ),
  q(
    'nail-matrix-damage', APPENDAGES, 'interpretation', 2,
    'After a crush injury to a fingertip, the new nail grows back split and deformed. Damage to which part best explains this?',
    ['The nail bed under the distal plate', 'The cuticle (eponychium)', 'The nail matrix under the proximal nail fold', 'The hyponychium under the free edge'],
    2,
    'The nail matrix, partly visible as the pale lunula, makes the nail plate, so scarring there produces a permanently abnormal [[anat.nails|nail]]. The nail bed anchors the plate as it grows forward but does not form it ([[find.nail-changes]]).',
    ['anat.nails', 'find.nail-changes'], [OPENSTAX],
  ),
  q(
    'apocrine-glands-location', APPENDAGES, 'recall', 2,
    'Which statement about apocrine sweat glands is correct?',
    ['They are the main glands that cool the body', 'They are densest on the palms and soles', 'They are fully active from birth', 'They lie mainly in the armpits and groin and open into hair follicles'],
    3,
    'Apocrine [[anat.sweat-glands|sweat glands]] in the axillae and anogenital skin open into hair follicles and become active at puberty; bacteria acting on their secretion cause body odor. Cooling depends on the eccrine glands spread over almost all of the skin ([[phys.sweating]]).',
    ['anat.sweat-glands', 'phys.sweating'], [OPENSTAX],
  ),
  q(
    'sebaceous-androgens', APPENDAGES, 'recall', 1,
    'Sebaceous glands enlarge and make more sebum at puberty mainly in response to which hormones?',
    ['Thyroid hormones', 'Androgens', 'Insulin', 'Cortisol'],
    1,
    'Androgens drive [[anat.sebaceous-glands|sebaceous gland]] growth and sebum output, which is one reason [[cond.acne|acne]] usually begins in adolescence. Sebum reaches the skin through the hair follicle.',
    ['anat.sebaceous-glands', 'cond.acne'], [OPENSTAX, 'src.acne-aad-2024'],
  ),

  // ─── Cells, vessels and nerves (4) ────────────────────────────────────────
  q(
    'melanocyte-number-similar', CELLS, 'recall', 2,
    'What mainly explains the difference between darker and lighter natural skin tones?',
    ['Darker skin contains many more melanocytes', 'Lighter skin has no melanocytes in the stratum basale', 'Melanocytes in darker skin lie in the dermis rather than the epidermis', 'The amount, type and packaging of melanin that melanocytes make and pass to keratinocytes'],
    3,
    'People of all skin tones have broadly similar numbers of [[anat.melanocytes|melanocytes]]; skin tone depends on how much melanin is made, its type (eumelanin or pheomelanin) and how it is packaged and spread among keratinocytes ([[phys.melanin-and-uv-protection]]).',
    ['anat.melanocytes', 'phys.melanin-and-uv-protection'], [OPENSTAX],
  ),
  q(
    'av-anastomoses-acral', CELLS, 'recall', 2,
    'Arteriovenous anastomoses that let blood bypass capillaries and pass close to the surface to lose heat are most plentiful where?',
    ['The back and abdomen', 'The fingers, toes, ears and nose', 'The upper arms and thighs', 'The scalp only'],
    1,
    'Exposed acral skin has many arteriovenous anastomoses under sympathetic control, so these areas can change their blood flow, and heat loss, a great deal ([[anat.skin-blood-supply]], [[phys.cutaneous-blood-flow]]). The same rich vascular control is why the fingers and toes are the first to suffer in [[cond.frostbite|frostbite]].',
    ['anat.skin-blood-supply', 'phys.cutaneous-blood-flow', 'cond.frostbite'], [OPENSTAX],
  ),
  q(
    'pacinian-vibration', CELLS, 'recall', 1,
    'Which receptor in the skin detects vibration and deep pressure?',
    ['Lamellated (Pacinian) corpuscles in the deep dermis and hypodermis', 'Merkel cells in the stratum basale', 'Free nerve endings', 'Meissner corpuscles in the dermal papillae'],
    0,
    'Lamellated corpuscles are large onion-like [[anat.cutaneous-receptors|receptors]] deep in the skin that respond to vibration and pressure. Meissner corpuscles sense light touch, Merkel cells sustained touch, and free nerve endings pain and temperature ([[phys.cutaneous-sensation]]).',
    ['anat.cutaneous-receptors', 'phys.cutaneous-sensation'], [OPENSTAX],
  ),
  q(
    'insensate-full-thickness-burn', CELLS, 'interpretation', 2,
    'Part of a burn is white, leathery and does not feel a pinprick, while the red, blistered skin around it is very painful. What best explains the difference?',
    ['The painless area is the more superficial part of the burn', 'The patient has an unrelated nerve injury in that limb', 'Nerve endings in the dermis of the painless area have been destroyed by a full-thickness burn', 'Pain relief has worked only in the center of the burn'],
    2,
    'A full-thickness burn destroys the dermis and the free nerve endings in it, so the area is insensate, while partial-thickness burns leave nerve endings exposed and painful ([[phys.cutaneous-sensation]], [[proc.burn-assessment]]). Lack of pain therefore points to a deeper, not a milder, [[cond.thermal-burns|burn]].',
    ['phys.cutaneous-sensation', 'proc.burn-assessment', 'cond.thermal-burns'], [OPENSTAX, ISBI],
  ),

  // ─── Barrier and renewal (6) ──────────────────────────────────────────────
  q(
    'stratum-corneum-barrier', BARRIER, 'recall', 1,
    'Which layer forms the main barrier that stops water leaving the body through the skin?',
    ['The dermis', 'The subcutaneous tissue', 'The stratum basale', 'The stratum corneum'],
    3,
    'The [[phys.skin-barrier|skin barrier]] lies mainly in the stratum corneum: flattened dead keratinocytes set in a lipid matrix, often described as bricks and mortar. When it is lost, as in a large [[cond.thermal-burns|burn]], water and heat escape quickly.',
    ['phys.skin-barrier', 'anat.epidermis', 'cond.thermal-burns'], [OPENSTAX],
  ),
  q(
    'psoriasis-fast-turnover', BARRIER, 'interpretation', 2,
    'In plaque psoriasis, how does epidermal turnover differ from normal skin?',
    ['It stops, so dead cells pile up', 'It slows by several months', 'It speeds up greatly, so cells reach the surface before they mature fully', 'It moves from the epidermis into the dermis'],
    2,
    'In [[cond.psoriasis|psoriasis]] keratinocytes divide much faster and reach the surface in days rather than weeks; immature cells that keep their nuclei form the thick silvery scale ([[phys.epidermal-turnover]]).',
    ['phys.epidermal-turnover', 'cond.psoriasis'], [OPENSTAX, 'src.psoriasis-topical-aad-2021'],
  ),
  q(
    'microbiome-competition', BARRIER, 'recall', 2,
    'How does the normal resident skin microbiome help protect the body?',
    ['It digests keratin and thins the stratum corneum', 'It occupies niches, competes with harmful organisms and some members make substances that inhibit them', 'It makes the skin surface alkaline, which kills most pathogens', 'It produces vitamin D in the dermis'],
    1,
    'Resident organisms such as coagulase-negative staphylococci take up space and nutrients and can produce antimicrobial substances, which limits colonization by pathogens ([[phys.skin-microbiome]]). The healthy skin surface is mildly acidic, not alkaline ([[phys.skin-barrier]]).',
    ['phys.skin-microbiome', 'phys.skin-barrier'], [MICRO, OPENSTAX],
  ),
  q(
    'uvb-sunburn-vitamin-d', BARRIER, 'recall', 1,
    'Which ultraviolet band is the main cause of sunburn and also drives vitamin D synthesis in the skin?',
    ['UVB', 'UVA', 'UVC', 'Visible violet light'],
    0,
    'UVB is absorbed mainly in the epidermis, where it causes [[cond.sunburn|sunburn]] and converts 7-dehydrocholesterol to previtamin D3 ([[phys.vitamin-d-synthesis]]). UVA penetrates deeper and contributes to aging and skin cancer; UVC is absorbed by the atmosphere.',
    ['phys.melanin-and-uv-protection', 'phys.vitamin-d-synthesis', 'cond.sunburn'], [OPENSTAX],
  ),
  q(
    'vitamin-d-liver-then-kidney', BARRIER, 'recall', 2,
    'Vitamin D made in the skin becomes the active hormone calcitriol after hydroxylation in which organs, in order?',
    ['The kidney, then the liver', 'The liver, then the intestine', 'The skin, then bone', 'The liver, then the kidney'],
    3,
    'Cholecalciferol from the skin is hydroxylated first in the liver (to 25-hydroxyvitamin D) and then in the [[anat.kidneys|kidney]] (to 1,25-dihydroxyvitamin D, calcitriol) ([[phys.vitamin-d-synthesis]]). This is why advanced kidney disease can cause calcitriol deficiency despite plenty of sun.',
    ['phys.vitamin-d-synthesis', 'anat.kidneys'], [OPENSTAX],
  ),
  q(
    'aging-skin-tears', BARRIER, 'interpretation', 2,
    'Why does the skin of a frail older adult tear and blister so easily with friction, such as when sliding up a bed?',
    ['The dermal–epidermal junction flattens and the dermis thins, so the epidermis is less firmly anchored', 'Melanocytes multiply and stiffen the epidermis', 'Sebaceous glands overproduce oil, making the surface slippery', 'The stratum corneum becomes many times thicker'],
    0,
    'With [[phys.skin-aging|aging]] the interlocking ridges of the [[anat.dermal-epidermal-junction|dermal–epidermal junction]] flatten and dermal collagen falls, so shear separates the layers more easily. Lifting rather than dragging is part of [[proc.pressure-injury-prevention|pressure injury prevention]].',
    ['phys.skin-aging', 'anat.dermal-epidermal-junction', 'proc.pressure-injury-prevention'], [OPENSTAX, PI_GUIDE],
  ),

  // ─── Temperature and sensation (4) ────────────────────────────────────────
  q(
    'hypothalamus-thermostat', TEMP, 'recall', 1,
    'Which part of the brain integrates temperature information and acts as the body’s thermostat?',
    ['The cerebellum', 'The hypothalamus', 'The medulla oblongata', 'The thalamus'],
    1,
    'The hypothalamus compares core and skin temperature signals with its set point and adjusts skin blood flow, sweating and shivering ([[phys.thermoregulation]]). In fever the set point is raised; in [[cond.heat-illness|heat stroke]] heat gain overwhelms an intact control system.',
    ['phys.thermoregulation', 'cond.heat-illness'], [OPENSTAX],
  ),
  q(
    'humid-heat-evaporation', TEMP, 'interpretation', 2,
    'On a hot, humid day the air is warmer than the skin. Why is a person exercising outdoors at particular risk of heat illness?',
    ['Sweating stops completely once air temperature exceeds skin temperature', 'Shivering is triggered and adds heat', 'The skin gains heat by radiation and convection, and humid air limits evaporation of sweat, the only remaining route of loss', 'Skin vessels constrict and trap heat in the core'],
    2,
    'When the surroundings are warmer than the skin, radiation and convection add heat, so [[phys.sweating|evaporation of sweat]] is the only way left to lose it, and humid air slows evaporation. Sweat that drips off without evaporating removes little heat ([[cond.heat-illness]]).',
    ['phys.sweating', 'phys.thermoregulation', 'cond.heat-illness'], [OPENSTAX, HEAT],
  ),
  q(
    'shock-skin-vasoconstriction', TEMP, 'interpretation', 2,
    'In early hemorrhagic shock a patient’s skin becomes cool and pale while the blood pressure is still normal. What is the mechanism?',
    ['Sweat evaporation has lowered the core temperature', 'Sympathetic vasoconstriction reduces skin blood flow to preserve flow to vital organs', 'Blood has pooled in dilated skin veins', 'The thermostat set point has fallen'],
    1,
    'Sympathetic activation constricts skin vessels early, redirecting blood toward the brain and heart, so cool pale skin can precede a fall in blood pressure ([[phys.cutaneous-blood-flow]], [[cond.hemorrhagic-shock]]). Normal blood pressure does not rule out shock.',
    ['phys.cutaneous-blood-flow', 'cond.hemorrhagic-shock', 'find.mottling'], [OPENSTAX, 'src.atls-10'], ACUTE_ROLES,
  ),
  q(
    'protective-sensation-foot', TEMP, 'interpretation', 2,
    'A person with long-standing diabetes walks all day in new shoes and finds a deep blister on the foot that evening, though it never hurt. What does this mainly show?',
    ['Loss of protective sensation from peripheral neuropathy, so injury goes unnoticed', 'Normal adaptation of the foot to new shoes', 'Overactive sweat glands softening the skin', 'A primary blistering disease of the basement membrane'],
    0,
    'Damage to the small nerve fibers that carry pain removes the warning that normally makes a person stop or change shoes ([[phys.cutaneous-sensation]], [[cond.peripheral-neuropathy]]). Repeated painless injury is a main pathway to a [[cond.diabetic-foot-ulcer|diabetic foot ulcer]].',
    ['phys.cutaneous-sensation', 'cond.peripheral-neuropathy', 'cond.diabetic-foot-ulcer'], [OPENSTAX, 'src.diabetic-foot-iwgdf-2023'],
  ),

  // ─── Injury and healing (6) ───────────────────────────────────────────────
  q(
    'healing-phase-order', HEALING, 'recall', 1,
    'What is the usual order of the overlapping phases of wound healing?',
    ['Inflammation, hemostasis, remodeling, proliferation', 'Proliferation, inflammation, hemostasis, remodeling', 'Hemostasis, proliferation, inflammation, remodeling', 'Hemostasis, inflammation, proliferation, remodeling'],
    3,
    'Bleeding is controlled first (hemostasis), then white cells clear debris (inflammation), new tissue fills the wound (proliferation) and collagen is reorganized over months (remodeling) ([[phys.wound-healing]], [[phys.scar-formation]]). The phases overlap rather than switching cleanly.',
    ['phys.wound-healing', 'phys.scar-formation'], [OPENSTAX],
  ),
  q(
    'granulation-tissue', HEALING, 'interpretation', 1,
    'A wound bed is filled with moist, red, bumpy tissue that bleeds easily when touched. What does this most likely show?',
    ['Slough, which should be removed', 'Granulation tissue of the proliferative phase', 'Eschar from full-thickness necrosis', 'Exposed muscle'],
    1,
    'Granulation tissue is new capillaries and fibroblasts in a fresh matrix; its granular red look is a sign of healthy [[phys.wound-healing|healing]]. Slough is yellow or tan and stringy, and eschar is dry, black or brown dead tissue ([[proc.wound-assessment]], [[find.skin-necrosis-and-eschar]]).',
    ['phys.wound-healing', 'proc.wound-assessment', 'find.skin-necrosis-and-eschar'], [OPENSTAX, NPIAP],
  ),
  q(
    'scar-never-full-strength', HEALING, 'recall', 2,
    'Which statement about a mature scar compared with uninjured skin is correct?',
    ['It regains full strength within about six weeks', 'It never regains the full strength of uninjured skin', 'It contains normal hair follicles and sweat glands', 'It is stronger because its collagen is denser'],
    1,
    'Remodeling realigns and cross-links collagen for months, but a [[phys.scar-formation|scar]] stays weaker than the skin it replaced and lacks appendages such as [[anat.hair-follicles|hair follicles]] and [[anat.sweat-glands|sweat glands]].',
    ['phys.scar-formation', 'anat.hair-follicles', 'anat.sweat-glands'], [OPENSTAX],
  ),
  q(
    'keloid-beyond-border', HEALING, 'interpretation', 2,
    'Which feature distinguishes a keloid from a hypertrophic scar?',
    ['A keloid is flat and pale', 'A keloid always fades within a year', 'A keloid grows beyond the edges of the original wound', 'A keloid only follows burns'],
    2,
    'Both have excess collagen and are raised, but a hypertrophic scar stays within the wound margins and often settles, while a keloid extends into surrounding skin ([[phys.scar-formation]]). Keloids are more common in people with darker skin and on the chest, shoulders and ear lobes.',
    ['phys.scar-formation', 'phys.wound-healing'], [OPENSTAX],
  ),
  q(
    'burn-zone-of-stasis', HEALING, 'interpretation', 3,
    'In the classic three-zone model of a burn, which zone can either recover or progress to dead tissue depending on early care?',
    ['The zone of stasis', 'The zone of coagulation', 'The zone of hyperemia', 'All three zones equally'],
    0,
    'The central zone of coagulation is already dead; the surrounding zone of stasis has poor blood flow and can recover or become necrotic, and poor perfusion, infection or swelling push it toward necrosis ([[phys.burn-response]]). The outer zone of hyperemia usually recovers.',
    ['phys.burn-response', 'cond.thermal-burns', 'proc.burn-fluid-resuscitation'], [ISBI],
  ),
  q(
    'burn-capillary-leak', HEALING, 'interpretation', 2,
    'Why does a patient with a large burn develop low circulating volume during the first day, even without bleeding?',
    ['Fluid is lost only by evaporation from the burn surface', 'Plasma proteins rise and draw water into the vessels', 'A widespread rise in capillary permeability moves fluid and protein from the vessels into tissues, including unburned tissue', 'The kidneys stop producing urine and retain all fluid'],
    2,
    'Large burns trigger an inflammatory response that makes capillaries leaky well beyond the wound, so plasma moves into the tissues and [[find.hypovolemia|hypovolemia]] (burn shock) develops ([[phys.burn-response]]). Evaporative loss adds to it but is not the main cause in the first hours; this is why [[proc.burn-fluid-resuscitation|fluid resuscitation]] is needed.',
    ['phys.burn-response', 'proc.burn-fluid-resuscitation', 'find.hypovolemia'], [ABA, ISBI],
  ),

  // ─── Describing skin (4) ──────────────────────────────────────────────────
  q(
    'macule-flat', DESCRIBING, 'recall', 1,
    'A flat, 4 mm area of color change that cannot be felt with the fingertip is called what?',
    ['A papule', 'A plaque', 'A macule', 'A nodule'],
    2,
    'A macule is a small flat change in color; a papule is a small raised lesion, a plaque a raised lesion wider than it is tall, and a nodule a deeper solid lump ([[find.rash-morphology]]). Size cut-offs (0.5 or 1 cm) differ between textbooks; try them in the [[tool.skin-lesion-describer]].',
    ['find.rash-morphology', 'tool.skin-lesion-describer'], [OPENSTAX],
  ),
  q(
    'plaque-with-scale', DESCRIBING, 'interpretation', 2,
    'On both elbows there are sharply bordered, raised, flat-topped red areas several centimeters wide, covered with silvery scale. Which description fits best?',
    ['Macules with crust', 'Plaques with scale', 'Vesicles with erosion', 'Wheals'],
    1,
    'Raised, flat-topped lesions larger than about 1 cm are plaques, and loose silvery flakes are scale, a secondary feature ([[find.rash-morphology]]). This pattern on extensor surfaces is typical of [[cond.psoriasis|plaque psoriasis]]. Wheals come and go within hours ([[find.urticaria]]).',
    ['find.rash-morphology', 'cond.psoriasis', 'find.urticaria'], [OPENSTAX, 'src.psoriasis-topical-aad-2021'],
  ),
  q(
    'stage-1-darker-skin', DESCRIBING, 'decision', 2,
    'You are checking the sacrum of a bed-bound patient with darkly pigmented skin for an early pressure injury. Which approach is most reliable?',
    ['Look only for bright redness, as in lighter skin', 'Assume pressure injury cannot be seen in darker skin and skip the check', 'Use the blanching test alone', 'Compare warmth, firmness or bogginess, pain and any color change with the surrounding skin'],
    3,
    'Redness can be hard to see on darker skin, where early damage may look purple, gray or darker than nearby skin, so touch and the patient’s report add information ([[find.skin-tone-assessment]], [[cond.pressure-injury]]). Blanching is harder to judge on deeply pigmented skin.',
    ['find.skin-tone-assessment', 'cond.pressure-injury', 'find.erythema'], [NPIAP, PI_GUIDE], ['nursing-student', 'er-nurse', 'general'],
  ),
  q(
    'non-blanching-means-extravasation', DESCRIBING, 'interpretation', 2,
    'A clear glass slide is pressed firmly on a red rash. Which finding suggests the color comes from blood that has leaked out of the vessels?',
    ['The color fades completely under pressure', 'The color does not fade under pressure', 'The skin under the slide becomes warm', 'The rash itches more after pressure'],
    1,
    '[[find.erythema|Erythema]] from dilated vessels fades when pressure empties them; blood outside the vessels (petechiae, purpura) cannot be pushed away, so it does not blanch ([[find.rash-morphology]]). A new non-blanching rash with fever needs urgent assessment for [[cond.sepsis|sepsis]].',
    ['find.erythema', 'find.rash-morphology', 'cond.sepsis'], [OPENSTAX],
  ),
];

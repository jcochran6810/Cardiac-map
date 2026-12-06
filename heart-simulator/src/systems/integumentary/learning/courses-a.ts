import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Integumentary courses A: "Foundations: the structure and work of the skin" (foundation), "Assessing skin and
 * wounds" (core) and "Common skin conditions" (core). The lessons teach from the canonical pages and link to them
 * for detail. Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const MICRO = 'src.openstax-microbiology';
const HAND = 'src.who-hand-hygiene-2009';
const HEAT = 'src.heat-illness-wms-2024';
const COLD = 'src.hypothermia-wms-2019';
const BURN_ISBI = 'src.burn-care-isbi-2016';
const BURN_ABA = 'src.burn-resus-aba-2023';
const PI_STAGE = 'src.pressure-injury-staging-2016';
const PI_GUIDE = 'src.pressure-injury-guideline-2019';
const SSTI = 'src.ssti-idsa-2014';
const FOOT = 'src.diabetic-foot-iwgdf-2023';
const MELANOMA = 'src.melanoma-aad-2019';
const AD = 'src.atopic-dermatitis-aad-2023';
const ACNE = 'src.acne-aad-2024';
const PSO = 'src.psoriasis-topical-aad-2021';

const FOUND = 'integumentary.course.foundations';
const ASSESS = 'integumentary.course.assessment';
const COMMON = 'integumentary.course.common-conditions';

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
  // ─── Course 1: Foundations ────────────────────────────────────────────────
  {
    id: FOUND,
    system: 'integumentary',
    title: 'Foundations: the structure and work of the skin',
    summary:
      'Learn how the skin is built, layer by layer, and what each part does: barrier, pigment, temperature control and repair. Every lesson ties the structure to what goes wrong in burns, wounds and common skin disease.',
    audience:
      'Everyone, including general learners with no clinical background. No prior anatomy is assumed; technical terms are explained as they appear.',
    level: 'foundation',
    prerequisites: [],
    sources: [OPENSTAX, MICRO, HAND, HEAT],
    review: 'draft',
    lessons: [
      // 1 ─ layers
      {
        id: `${FOUND}.layers`,
        title: 'The layers of the skin',
        objectives: [
          'Name the three layers of the skin and what each contains.',
          'Explain why the epidermis can renew itself but a wound through the whole dermis cannot heal from its base.',
          'Link the depth of an injury to how it looks, how it feels and how it heals.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Why depth matters',
            body: [
              'Two people spill the same hot drink. One has a red, painful patch that settles in days; the other has a pale, leathery patch that does not hurt and needs surgery. The difference is how deep the heat went.',
              'Almost every skin injury, from a graze to a [[cond.thermal-burns|burn]] or a [[cond.pressure-injury|pressure injury]], is described by the deepest layer it reaches. This lesson gives you the map ([[anat.skin-overview]]).',
            ],
          },
          {
            title: 'Epidermis: the renewing surface',
            body: [
              'The [[anat.epidermis|epidermis]] is the outer layer: sheets of cells called keratinocytes, stacked in layers, with no blood vessels of its own. It is fed by diffusion from the dermis below.',
              'New cells are made in the deepest (basal) layer and move up, flatten, fill with the tough protein keratin and die. The outermost dead layer, the stratum corneum, is the main [[phys.skin-barrier|barrier]] ([[phys.epidermal-turnover|epidermal turnover]]).',
              'The epidermis is thickest on the palms and soles and thinnest on the eyelids.',
              'Because the basal layer keeps dividing, a wound confined to the epidermis heals without a scar.',
            ],
          },
          {
            title: 'The junction and the dermis',
            body: [
              'The epidermis is anchored to the dermis by a thin, wavy basement membrane: the [[anat.dermal-epidermal-junction|dermal–epidermal junction]]. When fluid separates the layers at or above it, a [[find.blisters|blister]] forms.',
              'The [[anat.dermis|dermis]] is the strong, flexible layer: collagen for strength, elastin for recoil, and the cells (fibroblasts) that make them. It carries the [[anat.skin-blood-supply|blood vessels and lymphatics]], [[anat.cutaneous-receptors|sensory receptors]], hair follicles and glands.',
              'Hair follicles and sweat glands dip deep into the dermis and are lined by epidermal cells. After a partial-thickness injury, these islands of cells regrow the surface. If the whole dermis is destroyed they are gone, so the wound can only close from its edges or with a graft ([[proc.skin-grafting]]).',
            ],
          },
          {
            title: 'Subcutaneous tissue and the lines of the skin',
            body: [
              'Below the dermis lies the [[anat.hypodermis|subcutaneous tissue (hypodermis)]]: fat and loose connective tissue that insulates, cushions and stores energy. Larger vessels and nerves run here.',
              'Collagen in the dermis lies mostly in preferred directions. These [[anat.skin-tension-lines|skin tension lines]] explain why a cut along them gapes less and a surgical incision placed along them usually leaves a finer scar.',
              'Misconception: "a burn that does not hurt is a minor burn." Pain fibers sit in the dermis; when it is destroyed the area can be numb, which usually means a deeper, not a milder, injury.',
            ],
          },
        ],
        activity: {
          id: 'tool.wound-staging-trainer',
          prompt:
            'Open the trainer and look at the layered cross-sections. Name each layer from the surface down, then note the deepest layer involved in two of the wounds before reading the feedback.',
        },
        checks: [
          check(`${FOUND}.layers`, 1, 'Skin structure', 'recall', 1,
            'Which layer of the skin has no blood vessels of its own and is nourished by diffusion from below?',
            ['The dermis', 'The epidermis', 'The subcutaneous tissue', 'The dermal–epidermal junction'],
            1,
            'The epidermis is avascular and relies on diffusion from capillaries in the dermis. The dermis is the tempting choice because it is so close, but it is where the vessels actually run.',
            ['anat.epidermis', 'anat.dermis', 'anat.skin-blood-supply'], [OPENSTAX]),
          check(`${FOUND}.layers`, 2, 'Skin structure', 'interpretation', 2,
            'A partial-thickness burn heals over two weeks from many small islands of new skin scattered across the wound. Where did those islands come from?',
            [
              'Fat cells in the subcutaneous tissue changing into skin cells',
              'Scar tissue laid down by fibroblasts in the wound edge only',
              'Epidermal cells lining surviving hair follicles and sweat glands deep in the dermis',
              'Blood clot on the surface hardening into new epidermis',
            ],
            2,
            'Appendages are lined by epidermal cells and survive when part of the dermis survives; they resurface the wound from within. When the whole dermis is lost, closure can only come from the edges or a graft.',
            ['anat.hair-follicles', 'anat.dermis', 'phys.wound-healing', 'proc.skin-grafting'], [OPENSTAX, BURN_ISBI]),
          check(`${FOUND}.layers`, 3, 'Skin structure', 'safety', 2,
            'A patient has a pale, leathery burn on the forearm and says it does not hurt, while the red edge around it is very painful. What is the safest reading?',
            [
              'The painless center is probably the deepest part, because the nerve endings in the dermis may have been destroyed',
              'The painless center is a superficial burn and needs no further assessment',
              'Pain is the best guide to depth, so only the red edge needs care',
              'Lack of pain means the burn has already started to heal',
            ],
            0,
            'Loss of sensation in a burn suggests the dermis, which carries the pain fibers, has been destroyed; that is a deeper injury. Assuming painless means minor is a classic error in [[proc.burn-assessment|burn assessment]].',
            ['anat.cutaneous-receptors', 'cond.thermal-burns', 'proc.burn-assessment'], [OPENSTAX, BURN_ISBI]),
        ],
        summary: [
          'Skin has three layers: a self-renewing, avascular epidermis; a strong, vascular dermis; and fatty subcutaneous tissue.',
          'Injuries are described by the deepest layer reached; surviving appendages in the dermis let partial-thickness wounds resurface.',
          'Numbness in an injured area can mean the dermis is gone: deeper, not milder.',
        ],
      },

      // 2 ─ appendages
      {
        id: `${FOUND}.hair-nails-glands`,
        title: 'Hair, nails and glands',
        objectives: [
          'Describe the parts of a hair follicle and the gland that opens into it.',
          'Compare eccrine and apocrine sweat glands by site, control and purpose.',
          'Explain why nails are useful to examine and why their changes appear slowly.',
        ],
        minutes: 9,
        sections: [
          {
            title: 'Small structures, big clues',
            body: [
              'Hair, nails and glands are the skin\'s appendages: structures that grow from the epidermis down into the dermis. They help with temperature, protection and touch, and they often show the first signs of disease elsewhere in the body.',
              'A patient\'s nails, the sweat on their forehead or a patch of hair loss can all be part of the assessment, long before any test is run.',
            ],
          },
          {
            title: 'Hair follicles and sebaceous glands',
            body: [
              'A [[anat.hair-follicles|hair follicle]] is a tube of epidermal cells reaching into the dermis. At its base, the bulb, dividing cells build the hair shaft. A small muscle, the arrector pili, raises the hair when cold or frightened (goosebumps).',
              'Hair grows in cycles of growth, transition and rest. Stress, illness, some medicines or nutritional problems can push many hairs into the resting phase at once, causing shedding weeks later ([[find.hair-loss|hair loss]]).',
              '[[anat.sebaceous-glands|Sebaceous glands]] open into the follicle and release sebum, an oily mix that softens the skin and hair. The follicle and its gland work as one unit; when this unit becomes blocked and inflamed the result is [[cond.acne|acne]].',
            ],
          },
          {
            title: 'Two kinds of sweat gland',
            body: [
              'Eccrine [[anat.sweat-glands|sweat glands]] are spread over almost all of the skin and open directly onto the surface. Their watery sweat cools the body by evaporation ([[phys.sweating]]). They are driven by sympathetic nerves that, unusually, release acetylcholine.',
              'Apocrine glands sit mainly in the armpits and groin, open into hair follicles and become active at puberty. Their secretion has no smell itself; odor comes from bacteria breaking it down.',
              'A cold, sweaty patient ([[find.diaphoresis|diaphoresis]]) is showing sympathetic activation; in someone who is unwell this can be a sign of shock, pain or low blood glucose and should prompt a search for the cause.',
            ],
          },
          {
            title: 'Nails',
            body: [
              '[[anat.nails|Nails]] are plates of hard keratin made by the nail matrix under the skin fold at the base. The pale half-moon (lunula) is the visible edge of the matrix. The plate rests on the nail bed, whose capillaries give the pink color.',
              'Nails grow slowly: a fingernail takes several months to regrow fully and a toenail longer. A line or dent across the nail therefore records an illness from weeks or months ago ([[find.nail-changes|nail changes]]).',
              'The nail bed is a convenient site to watch perfusion, which is why it is used for the [[proc.capillary-refill-test|capillary refill test]].',
              'Misconception: "hair and nails keep growing after death." The skin around them dries and retracts, which only makes them look longer.',
            ],
          },
        ],
        checks: [
          check(`${FOUND}.hair-nails-glands`, 1, 'Appendages', 'recall', 1,
            'Which gland releases its oily secretion into the hair follicle rather than directly onto the skin surface?',
            ['Eccrine sweat gland', 'Mammary gland', 'Lacrimal gland', 'Sebaceous gland'],
            3,
            'Sebaceous glands empty sebum into the follicle; together they form the unit involved in acne. Eccrine glands open directly onto the surface.',
            ['anat.sebaceous-glands', 'anat.hair-follicles', 'cond.acne'], [OPENSTAX]),
          check(`${FOUND}.hair-nails-glands`, 2, 'Appendages', 'recall', 1,
            'Which sweat glands do most of the work of cooling the body?',
            [
              'Eccrine glands spread over most of the skin',
              'Apocrine glands in the armpits and groin',
              'Sebaceous glands on the face and scalp',
              'Glands of the nail bed',
            ],
            0,
            'Eccrine sweat is watery and widespread, so its evaporation removes heat. Apocrine glands are tempting because armpits sweat noticeably, but they are few and are not the main cooling system.',
            ['anat.sweat-glands', 'phys.sweating', 'phys.thermoregulation'], [OPENSTAX]),
          check(`${FOUND}.hair-nails-glands`, 3, 'Appendages', 'interpretation', 2,
            'A patient notices a groove across all fingernails, a few millimeters above the cuticle. What is the most useful way to think about it?',
            [
              'It is caused by the current illness and will vanish within a few days',
              'It records a disturbance of nail growth some weeks earlier, so ask what happened then',
              'It shows that the nail bed has lost its blood supply today',
              'It is always a sign of a fungal infection',
            ],
            1,
            'Nails grow slowly from the matrix, so a groove that has moved out from the cuticle marks an event in the past, such as a severe illness. It grows out over months rather than days.',
            ['anat.nails', 'find.nail-changes'], [OPENSTAX]),
        ],
        summary: [
          'Hair follicles and sebaceous glands work as one unit; blocked units underlie acne.',
          'Eccrine glands cool the body by evaporation; apocrine glands in the armpits and groin do not.',
          'Nails grow slowly, so nail changes record illness from weeks or months ago.',
        ],
      },

      // 3 ─ pigment and sun
      {
        id: `${FOUND}.pigment-and-sun`,
        title: 'Pigment and protection from the sun',
        objectives: [
          'Explain how melanocytes make and pass on melanin, and why skin tones differ.',
          'Distinguish the effects of ultraviolet B and ultraviolet A light on skin.',
          'Describe the skin\'s first step in making vitamin D and the trade-off with sun damage.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'One cell type, many skin tones',
            body: [
              '[[anat.melanocytes|Melanocytes]] sit in the basal layer of the epidermis. They make the pigment melanin, pack it into small granules (melanosomes) and pass them through long branches to the surrounding keratinocytes.',
              'People of all skin tones have broadly similar numbers of melanocytes. Skin tone depends mainly on how much melanin is made, which type (darker eumelanin or redder pheomelanin) and how the granules are spread through the cells.',
              'In keratinocytes, melanin collects like a cap over the nucleus, shielding the DNA from ultraviolet light ([[phys.melanin-and-uv-protection]]).',
            ],
          },
          {
            title: 'Ultraviolet light: two kinds of harm',
            body: [
              'Ultraviolet B (UVB) acts mainly in the epidermis. It damages DNA directly and is the main cause of [[cond.sunburn|sunburn]].',
              'Ultraviolet A (UVA) reaches deeper into the dermis, damages collagen and elastin and drives much of the visible [[phys.skin-aging|aging]] of sun-exposed skin. It passes through window glass and cloud.',
              'Both contribute to skin cancers: [[cond.basal-cell-carcinoma|basal cell carcinoma]], [[cond.squamous-cell-carcinoma-skin|cutaneous squamous cell carcinoma]] and [[cond.melanoma|melanoma]].',
              'A tan is the skin\'s response to DNA damage that has already happened. It adds only modest protection and is not a sign of healthy skin.',
              'Misconception: "people with dark skin cannot burn or get skin cancer." Melanin lowers the risk but does not remove it, and cancers in darker skin are often found later, sometimes on the palms, soles or under the nails.',
            ],
          },
          {
            title: 'Vitamin D: the useful part of UVB',
            body: [
              'The same UVB light converts a cholesterol-derived molecule in the epidermis into previtamin D3. The liver and then the kidney convert it, in two steps, into the active hormone ([[phys.vitamin-d-synthesis]]).',
              'Active vitamin D raises gut absorption of calcium and phosphate, which bone needs ([[phys.calcium-homeostasis]]).',
              'Production falls with darker skin, older age, high latitude in winter, covering clothing and sunscreen. Whether to rely on sun or on diet and [[drug.calcium-and-vitamin-d-supplements|supplements]] is a question for individual advice; guidance on sun exposure differs.',
            ],
          },
          {
            title: 'Protection in practice',
            body: [
              'Shade, clothing, hats and [[drug.sunscreen|sunscreen]] all reduce exposure. Sun protection factor (SPF) mainly reflects protection against UVB; "broad-spectrum" products also cover UVA.',
              'Sunscreen protects only when enough is applied and it is reapplied after swimming or sweating; most people apply less than the amount used in testing.',
              'Children\'s skin and some medicines increase sensitivity to light; check medicine labels when a rash appears only on sun-exposed skin.',
            ],
          },
        ],
        activity: {
          id: 'tool.skin-lesion-describer',
          prompt:
            'Switch between skin tones in the describer and watch how the same patch of redness and the same area of increased pigment look on each. Note which change is harder to see on darker skin.',
        },
        checks: [
          check(`${FOUND}.pigment-and-sun`, 1, 'Pigment and sun', 'recall', 1,
            'What mainly explains the difference in skin tone between people?',
            [
              'Very different numbers of melanocytes in each person\'s skin',
              'Differences in the thickness of the dermis',
              'The amount and type of melanin made and how it is distributed, with broadly similar melanocyte numbers',
              'The number of blood vessels in the epidermis',
            ],
            2,
            'Melanocyte numbers are broadly similar; their output and the packaging of melanin differ. The epidermis has no blood vessels at all, which rules out the last option.',
            ['anat.melanocytes', 'phys.melanin-and-uv-protection'], [OPENSTAX]),
          check(`${FOUND}.pigment-and-sun`, 2, 'Pigment and sun', 'recall', 2,
            'Which statement about ultraviolet light is correct?',
            [
              'Only ultraviolet A causes sunburn',
              'Ultraviolet B causes most sunburn, and ultraviolet A reaches deeper and contributes to aging; both contribute to skin cancer',
              'Ultraviolet A is fully blocked by window glass and cloud',
              'A tan shows the skin is fully protected from further damage',
            ],
            1,
            'Sunburn is mainly a UVB effect; UVA penetrates into the dermis, passes through glass and adds to aging and cancer risk. A tan signals damage, not full protection.',
            ['cond.sunburn', 'phys.melanin-and-uv-protection', 'phys.skin-aging', 'drug.sunscreen'], [OPENSTAX, MELANOMA]),
          check(`${FOUND}.pigment-and-sun`, 3, 'Pigment and sun', 'interpretation', 2,
            'An older adult with dark skin, who rarely goes outdoors and wears covering clothing, is found to have low vitamin D. Which explanation fits best?',
            [
              'Dark skin cannot make any vitamin D',
              'Vitamin D is made only in the liver, so the skin is irrelevant',
              'Low vitamin D always means kidney failure',
              'More melanin, older age and little exposure of skin to UVB all reduce how much vitamin D the skin makes',
            ],
            3,
            'Several factors add up: melanin and clothing reduce UVB reaching the epidermis, and aging skin makes less previtamin D3. Darker skin still makes vitamin D; it simply needs more exposure.',
            ['phys.vitamin-d-synthesis', 'anat.melanocytes', 'phys.skin-aging'], [OPENSTAX]),
        ],
        summary: [
          'Melanocytes pass melanin to keratinocytes, where it shields DNA; skin tone reflects melanin output, not melanocyte numbers.',
          'UVB causes most sunburn and starts vitamin D synthesis; UVA reaches deeper and ages skin; both contribute to cancer.',
          'Every skin tone can burn and develop skin cancer.',
        ],
      },

      // 4 ─ barrier and microbiome
      {
        id: `${FOUND}.barrier-and-microbiome`,
        title: 'The skin barrier and its microbiome',
        objectives: [
          'Describe the "bricks and mortar" structure of the outer skin barrier.',
          'Explain what happens to water, heat and microbes when the barrier is lost.',
          'Describe how resident skin microbes help defense and when they become a problem.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Keeping water in and microbes out',
            body: [
              'Without its outer layer the body would lose water rapidly and be open to infection. That is exactly what happens in a large [[cond.thermal-burns|burn]] or in [[cond.stevens-johnson-syndrome|toxic epidermal necrolysis]], where the epidermis is lost over wide areas.',
              'The main barrier is the stratum corneum, the dead outer layer of the [[anat.epidermis|epidermis]] ([[phys.skin-barrier]]).',
            ],
          },
          {
            title: 'Bricks and mortar',
            body: [
              'Picture a brick wall: flattened dead cells full of keratin are the bricks, and a mix of lipids (ceramides, cholesterol and fatty acids) between them is the mortar. Water cannot easily pass through it.',
              'Tight seals between living cells just below add a second line. The surface is mildly acidic, which favors friendly microbes and the enzymes that build the lipids.',
              'The wall is constantly rebuilt from below as cells move up and shed ([[phys.epidermal-turnover]]).',
              'Soaps, frequent washing, low humidity and some inherited defects strip or weaken the mortar. Dry, cracked skin lets irritants and allergens in, a key step in [[cond.atopic-dermatitis|atopic dermatitis]] and [[cond.contact-dermatitis|irritant contact dermatitis]]. [[drug.emollients|Emollients]] restore part of it.',
            ],
          },
          {
            title: 'A living defense',
            body: [
              'The skin is also part of [[phys.innate-immunity|innate immunity]]: its cells release antimicrobial peptides, and immune cells in the epidermis and dermis sample anything that crosses.',
              'The surface carries a community of bacteria, fungi and viruses: the [[phys.skin-microbiome|skin microbiome]]. Common residents include Staphylococcus epidermidis and Cutibacterium acnes, and yeasts in oily areas.',
              'Residents compete with harmful organisms for space and food and help train local immunity. Some people also carry Staphylococcus aureus, often in the nose, without illness.',
              'Problems arise when the balance or the barrier changes: a cut, a burn, an intravenous line or eczema can let organisms reach deeper tissue and cause [[cond.cellulitis|cellulitis]], [[cond.impetigo|impetigo]] or a [[cond.skin-abscess|skin abscess]].',
            ],
          },
          {
            title: 'Barrier care in health care',
            body: [
              'Hand hygiene protects patients from microbes carried on staff hands. Alcohol-based hand rubs, which usually contain moisturizers, are generally gentler on skin than repeated soap-and-water washing, which is still needed when hands are visibly soiled.',
              'Keeping patients\' skin clean, dry where it should be and moisturized helps prevent breakdown, especially where moisture and pressure combine ([[proc.pressure-injury-prevention]]).',
              'Misconception: "all bacteria on the skin are germs to be removed." Scrubbing the skin bare damages the barrier and the useful residents with it.',
            ],
          },
        ],
        checks: [
          check(`${FOUND}.barrier-and-microbiome`, 1, 'Barrier', 'recall', 1,
            'In the "bricks and mortar" model of the outer skin barrier, what is the mortar?',
            [
              'Lipids such as ceramides, cholesterol and fatty acids between the dead cells',
              'Collagen fibers from the dermis',
              'Sweat drying on the surface',
              'Melanin granules',
            ],
            0,
            'The bricks are keratin-filled dead cells and the mortar is the lipid mix between them; together they slow water loss. Collagen belongs to the dermis and is not part of the outer barrier.',
            ['phys.skin-barrier', 'anat.epidermis'], [OPENSTAX]),
          check(`${FOUND}.barrier-and-microbiome`, 2, 'Barrier', 'interpretation', 2,
            'Why does a patient who has lost the epidermis over a large area need close attention to fluids, temperature and infection?',
            [
              'Because the dermis starts producing too much sweat',
              'Because the skin\'s resident bacteria disappear and stop competing',
              'Because loss of the outer barrier lets water and heat escape and lets microbes in',
              'Because melanocytes stop making pigment',
            ],
            2,
            'The stratum corneum is the main barrier to water loss and microbial entry; without it the patient loses fluid and heat and is open to infection. This is why large burns and toxic epidermal necrolysis are managed like a whole-body illness.',
            ['phys.skin-barrier', 'cond.thermal-burns', 'cond.stevens-johnson-syndrome'], [OPENSTAX, BURN_ISBI]),
          check(`${FOUND}.barrier-and-microbiome`, 3, 'Microbiome', 'safety', 1,
            'A nurse with sore, cracked hands asks whether to stop using the alcohol hand rub and wash with soap and water instead every time. Which reply is most accurate?',
            [
              'Yes: soap and water is always gentler and works equally well in every situation',
              'Alcohol rubs with moisturizers are generally gentler than repeated washing; wash with soap and water when hands are visibly soiled, and use hand cream between shifts',
              'Hand hygiene is unnecessary if gloves are worn',
              'Cracked skin is protective because it sheds bacteria faster',
            ],
            1,
            'Repeated washing strips barrier lipids; alcohol rubs with emollients are usually better tolerated, and damaged skin carries more organisms. Gloves do not replace hand hygiene.',
            ['phys.skin-barrier', 'phys.skin-microbiome', 'drug.emollients'], [HAND]),
        ],
        summary: [
          'The stratum corneum is a "bricks and mortar" wall of dead cells and lipids that keeps water in and microbes out.',
          'Resident microbes are part of the defense; infection follows when the barrier or the balance breaks down.',
          'Loss of large areas of epidermis is a whole-body problem: fluid, heat and infection.',
        ],
      },

      // 5 ─ temperature
      {
        id: `${FOUND}.temperature-control`,
        title: 'Temperature control',
        objectives: [
          'Name the four ways the body exchanges heat with its surroundings.',
          'Explain how skin blood flow and sweating are adjusted to hold core temperature steady.',
          'Distinguish fever from heat illness and explain why the difference matters for treatment.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'A thermostat and a radiator',
            body: [
              'Core temperature is held within a narrow range by a control center in the [[anat.hypothalamus|hypothalamus]]. It reads temperature sensors in the core and the skin and adjusts heat production and heat loss ([[phys.thermoregulation]]).',
              'The skin is the radiator: by changing how much warm blood flows near the surface, and by sweating, the body controls how much heat it gives off.',
            ],
          },
          {
            title: 'Four routes of heat exchange',
            body: [
              'Radiation: heat given off to, or taken from, cooler or warmer surroundings. Conduction: direct contact, as when lying on cold ground. Convection: moving air or water carrying heat away. Evaporation: sweat turning to vapor.',
              'When the air is hotter than the skin, the first three routes add heat, and evaporation of sweat is the only way left to lose it ([[phys.sweating]]).',
              'High humidity slows evaporation; sweat that drips off without evaporating cools very little. This is why hot, humid conditions are dangerous.',
              'Water conducts heat away far faster than air, which is why immersion in cold water chills the body so quickly ([[cond.hypothermia|hypothermia]]).',
            ],
          },
          {
            title: 'Adjusting skin blood flow',
            body: [
              'In the cold, sympathetic nerves narrow skin vessels, keeping warm blood in the core. Hands, feet, ears and nose have special shunts between arteries and veins that can almost shut off; this is why they are the first parts to suffer [[cond.frostbite|frostbite]].',
              'In the heat, skin vessels widen and skin blood flow can rise many-fold ([[phys.cutaneous-blood-flow]]). The heart must pump more to supply both skin and muscles, which strains people with heart disease or dehydration.',
              'Shivering raises heat production; it fades as hypothermia deepens, so a cold patient who has stopped shivering is not necessarily getting better.',
            ],
          },
          {
            title: 'Fever is not heat illness',
            body: [
              'In [[find.fever|fever]] the hypothalamic set point is raised, usually by infection or inflammation; the body deliberately conserves heat (shivering, cold hands) to reach it. Fever-reducing medicines lower the set point.',
              'In [[cond.heat-illness|heat stroke]] the set point is normal but heat gain overwhelms heat loss. Fever-reducing medicines do not work; rapid cooling of the body is what helps.',
              'Older adults, young children, people with chronic illness and people taking medicines that reduce sweating or thirst are more vulnerable to both heat and cold.',
              'Misconception: "a sweaty patient cannot have heat stroke." Many people with exertional heat stroke are still sweating; altered mental state with a high temperature is the key warning.',
            ],
          },
        ],
        checks: [
          check(`${FOUND}.temperature-control`, 1, 'Thermoregulation', 'recall', 1,
            'On a day when the air temperature is higher than skin temperature, which route of heat loss is still available to the body?',
            ['Radiation', 'Conduction to the air', 'Convection', 'Evaporation of sweat'],
            3,
            'When the surroundings are hotter than the skin, radiation, conduction and convection add heat; only evaporation removes it, and humidity limits even that.',
            ['phys.sweating', 'phys.thermoregulation', 'cond.heat-illness'], [OPENSTAX, HEAT]),
          check(`${FOUND}.temperature-control`, 2, 'Thermoregulation', 'decision', 2,
            'A runner collapses on a hot day, is confused and has a very high core temperature. A bystander suggests giving a fever-reducing tablet. Why is that the wrong priority?',
            [
              'The tablet works but takes too long to swallow',
              'In heat stroke the set point is normal and heat gain has overwhelmed heat loss; rapid physical cooling is what lowers the temperature',
              'Fever-reducing medicines raise blood pressure dangerously',
              'The runner has a fever from infection, which should be allowed to run its course',
            ],
            1,
            'Fever-reducing medicines act by lowering a raised set point, which is not the problem in heat stroke. Rapid cooling and urgent help are the priorities; a confused patient also should not be given anything by mouth.',
            ['cond.heat-illness', 'find.fever', 'phys.thermoregulation'], [HEAT]),
          check(`${FOUND}.temperature-control`, 3, 'Thermoregulation', 'interpretation', 2,
            'Why are fingers, toes, ears and nose most at risk of frostbite?',
            [
              'Their skin has no sensory nerves',
              'They contain no blood vessels',
              'They have a large surface for their size and vessel shunts that can almost shut off skin blood flow in the cold',
              'They have the thickest epidermis in the body',
            ],
            2,
            'Narrow parts lose heat fast, and in the cold the body sacrifices their blood flow to protect core temperature. They do have nerves and vessels, which is why frostbite causes numbness and tissue injury.',
            ['cond.frostbite', 'phys.cutaneous-blood-flow', 'anat.skin-blood-supply'], [OPENSTAX]),
        ],
        summary: [
          'The hypothalamus adjusts skin blood flow, sweating and shivering to keep core temperature steady.',
          'When the air is hotter than the skin, evaporation is the only cooling route, and humidity blunts it.',
          'Fever is a raised set point; heat stroke is overwhelmed heat loss and needs rapid cooling, not fever-reducing medicine.',
        ],
      },

      // 6 ─ wound healing
      {
        id: `${FOUND}.wound-healing`,
        title: 'How wounds heal',
        objectives: [
          'Describe the four overlapping phases of wound healing.',
          'Compare healing by primary and secondary intention.',
          'Name common factors that delay healing and explain why each matters.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'From cut to scar',
            body: [
              'Every wound, from a paper cut to a surgical incision, heals through the same overlapping phases ([[phys.wound-healing]]). Knowing them helps you judge whether a wound is healing normally or is stuck.',
            ],
          },
          {
            title: 'Four phases',
            body: [
              'Hemostasis (minutes): vessels narrow, platelets plug the gap and a fibrin clot forms ([[phys.primary-hemostasis]]). The clot also releases signals that call in the next cells.',
              'Inflammation (first few days): white blood cells clear bacteria and debris. Mild redness, warmth and swelling at the edges are normal at this stage ([[phys.inflammation]]).',
              'Proliferation (days to weeks): fibroblasts lay down new collagen, new capillaries grow and the wound fills with moist, red, bumpy granulation tissue. Epidermal cells migrate across the surface, and the wound edges pull together (contraction).',
              'Remodeling (months to a year or more): collagen is reorganized and strengthened, and the scar flattens and pales ([[phys.scar-formation]]). A scar never fully regains the strength or structure of uninjured skin.',
            ],
          },
          {
            title: 'Primary and secondary intention',
            body: [
              'Primary intention: clean edges brought together, as with sutures or adhesive strips ([[proc.wound-closure]]). Little tissue needs to be made and the scar is usually fine.',
              'Secondary intention: the wound is left open and fills from the base with granulation tissue, then contracts and is resurfaced. This is slower and leaves a larger scar, but is safer for contaminated wounds, abscess cavities and many [[cond.bite-wounds|bite wounds]].',
              'Delayed primary closure: a contaminated wound is cleaned and left open for a few days, then closed once infection risk has fallen.',
              'Wounds generally heal faster in a moist, protected environment than under a dry scab, which is the logic behind modern [[proc.wound-dressing|dressings]].',
            ],
          },
          {
            title: 'What slows healing',
            body: [
              'Poor blood supply or oxygen: arterial disease, smoking, pressure or swelling ([[cond.leg-ulcers]], [[cond.pressure-injury]]).',
              'Infection and dead tissue: bacteria and debris keep the wound inflamed ([[find.wound-infection-signs]], [[proc.debridement]]).',
              'Diabetes, poor nutrition, older age, corticosteroids and some cancer treatments slow cell division and collagen formation ([[cond.diabetic-foot-ulcer]], [[phys.skin-aging]]).',
              'Abnormal healing goes the other way too: a hypertrophic scar stays within the wound edges, whereas a keloid spreads beyond them.',
              'Misconception: "redness at a wound edge always means infection." Some redness is normal early on; spreading redness, increasing pain, pus or fever suggest infection.',
            ],
          },
        ],
        activity: {
          id: 'tool.wound-staging-trainer',
          prompt:
            'In the trainer, find wounds whose bed shows granulation tissue, slough and eschar. For each, decide which phase of healing it is in or what is stopping it from progressing.',
        },
        checks: [
          check(`${FOUND}.wound-healing`, 1, 'Wound healing', 'recall', 1,
            'Which is the correct order of the phases of wound healing?',
            [
              'Hemostasis, inflammation, proliferation, remodeling',
              'Inflammation, hemostasis, remodeling, proliferation',
              'Proliferation, hemostasis, inflammation, remodeling',
              'Hemostasis, proliferation, inflammation, remodeling',
            ],
            0,
            'Bleeding is stopped first, then cleanup by white cells, then rebuilding with granulation tissue, then months of remodeling. The phases overlap, but the order is fixed.',
            ['phys.wound-healing', 'phys.primary-hemostasis', 'phys.scar-formation'], [OPENSTAX]),
          check(`${FOUND}.wound-healing`, 2, 'Wound healing', 'decision', 2,
            'A heavily contaminated wound is cleaned and deliberately left open to heal from the base. What is the main reason for this choice?',
            [
              'Open wounds always heal faster than closed ones',
              'It avoids any scar',
              'Closing a contaminated wound can trap bacteria and lead to infection, so healing by secondary intention or delayed closure is safer',
              'Sutures cannot be placed in contaminated skin for legal reasons',
            ],
            2,
            'Closing a dirty wound can seal in bacteria; leaving it open or closing it later lowers that risk at the cost of slower healing and a larger scar.',
            ['proc.wound-closure', 'phys.wound-healing', 'proc.wound-irrigation'], [OPENSTAX, SSTI]),
          check(`${FOUND}.wound-healing`, 3, 'Wound healing', 'interpretation', 2,
            'Which patient\'s wound is most likely to heal slowly?',
            [
              'A healthy 25-year-old with a clean, sutured cut on the forearm',
              'A 70-year-old who smokes, has diabetes and takes long-term corticosteroids, with a shin wound',
              'A child with a superficial graze on the knee',
              'A 30-year-old with a closed surgical incision kept clean and covered',
            ],
            1,
            'Smoking reduces oxygen delivery, diabetes impairs circulation and immune function, steroids slow inflammation and collagen formation, and older skin heals more slowly. The shin also has a thin, poorly padded blood supply.',
            ['phys.wound-healing', 'phys.skin-aging', 'cond.diabetic-foot-ulcer', 'cond.leg-ulcers'], [OPENSTAX]),
        ],
        summary: [
          'Wounds heal through overlapping phases: hemostasis, inflammation, proliferation and remodeling.',
          'Primary intention closes clean edges; secondary intention fills from the base and is safer for contaminated wounds.',
          'Poor blood supply, infection, diabetes, smoking, malnutrition and steroids slow healing.',
        ],
      },
    ],
  },

  // ─── Course 2: Assessing skin and wounds ──────────────────────────────────
  {
    id: ASSESS,
    system: 'integumentary',
    title: 'Assessing skin and wounds',
    summary:
      'Build a systematic way to look at skin: a full examination, the vocabulary of rashes, color change on every skin tone, and structured assessment of wounds, burns and pressure injuries.',
    audience:
      'Students and clinicians in nursing, paramedicine, emergency and general medicine. Assumes the foundations course or basic knowledge of the skin layers.',
    level: 'core',
    prerequisites: [FOUND],
    sources: [OPENSTAX, BURN_ISBI, BURN_ABA, PI_STAGE, PI_GUIDE, SSTI],
    review: 'draft',
    lessons: [
      // 1 ─ skin examination
      {
        id: `${ASSESS}.skin-examination`,
        title: 'A head-to-toe skin examination',
        objectives: [
          'Prepare for and carry out a systematic skin examination with privacy and good light.',
          'List the areas most often missed and why they matter.',
          'Combine inspection with touch to judge temperature, moisture, texture and swelling.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'The organ you can see',
            body: [
              'The skin is the one organ you can examine directly from end to end. A full [[proc.skin-examination|skin examination]] finds pressure damage, early skin cancer, signs of systemic illness and injuries that patients may not mention.',
              'It is also the examination most often done in a hurry. A system makes it complete.',
            ],
          },
          {
            title: 'Set up',
            body: [
              'Explain what you will do and why, offer a chaperone according to local policy and uncover one area at a time to keep the patient warm and covered.',
              'Use good, ideally natural or bright white, light. Poor light hides redness on darker skin and subtle color change on any skin ([[find.skin-tone-assessment]]).',
              'Wear gloves when touching broken skin, rashes of unknown cause or body fluids; otherwise touch is part of the examination.',
            ],
          },
          {
            title: 'A sequence that misses nothing',
            body: [
              'Work in a fixed order, for example scalp and face, ears (including behind them), neck, arms and hands, chest and abdomen, back, buttocks and natal cleft, legs, feet, soles and between the toes.',
              'Commonly missed: the scalp, behind the ears, under the breasts and skin folds, the soles, between the toes and under the nails. These are typical places for missed [[find.changing-mole|changing moles]], fungal infection and pressure damage.',
              'In patients who are bedbound, turn them (with help) to see the sacrum, buttocks, hips and heels, the classic sites of [[cond.pressure-injury|pressure injury]].',
              'Look in the mouth and at the eyes: sores on the lips, mouth, eyes or genitals with a new rash can signal [[cond.stevens-johnson-syndrome|a severe drug reaction]].',
              'Check the nails ([[find.nail-changes]]) and hair ([[find.hair-loss]]).',
            ],
          },
          {
            title: 'Feel as well as look',
            body: [
              'Temperature: compare with the back of your hand and with the other side; a warm, tender area suggests inflammation, a cold one poor blood flow.',
              'Moisture: dry skin, clammy skin ([[find.diaphoresis]]) or skin wet from incontinence, which raises the risk of breakdown.',
              'Texture and thickness: scale, roughness, thinning in older skin, hardness (induration) around an infection.',
              'Swelling ([[find.edema]]): press for several seconds over a bony area and look for pitting. Skin turgor (a pinch of skin returning slowly) is unreliable in older adults.',
              'Perfusion: [[proc.capillary-refill-test|capillary refill]], color and [[find.mottling|mottling]] add to the vital signs.',
            ],
          },
        ],
        checks: [
          check(`${ASSESS}.skin-examination`, 1, 'Skin examination', 'recall', 1,
            'Which set of sites is most often missed in a skin examination?',
            [
              'Forearms, shins and cheeks',
              'Scalp, behind the ears, soles, between the toes and under the nails',
              'Backs of the hands and the front of the neck',
              'The chest and abdomen',
            ],
            1,
            'Hidden sites are where pressure damage, fungal infection and missed melanomas tend to be found. Exposed sites are usually looked at even in a brief examination.',
            ['proc.skin-examination', 'find.changing-mole', 'cond.fungal-skin-infections'], [OPENSTAX]),
          check(`${ASSESS}.skin-examination`, 2, 'Skin examination', 'safety', 2,
            'A patient with a new widespread rash after starting a medicine has sore red eyes and ulcers inside the mouth. Why does this combination matter?',
            [
              'It is typical of a mild drug rash and can be ignored',
              'Mouth ulcers are unrelated to skin disease',
              'Eye involvement means a viral conjunctivitis only',
              'Mucosal involvement with a new rash can signal Stevens–Johnson syndrome or toxic epidermal necrolysis, which needs urgent escalation',
            ],
            3,
            'Rash plus involvement of the mouth, eyes or genitals is a red flag for a severe drug reaction; the drug should be stopped and senior help sought urgently. This is why the examination includes the mucous membranes.',
            ['cond.stevens-johnson-syndrome', 'cond.drug-eruption', 'proc.skin-examination'], [OPENSTAX]),
          check(`${ASSESS}.skin-examination`, 3, 'Skin examination', 'interpretation', 2,
            'In an 85-year-old, a pinch of skin on the back of the hand stays tented for several seconds. What is the best interpretation?',
            [
              'Slow skin recoil is common with aging skin, so turgor alone is a poor guide to hydration at this age',
              'It proves severe dehydration',
              'It is a sign of a fungal infection',
              'It means the patient is fluid overloaded',
            ],
            0,
            'Loss of elastin with age makes skin recoil slowly regardless of hydration. Assess fluid status from several findings together rather than turgor alone.',
            ['proc.skin-examination', 'phys.skin-aging', 'find.hypovolemia'], [OPENSTAX]),
        ],
        summary: [
          'Examine the whole skin in a fixed order, in good light, uncovering one area at a time.',
          'Check hidden sites, pressure areas, the mouth, eyes and nails.',
          'Touch adds temperature, moisture, texture, swelling and perfusion to what you see.',
        ],
      },

      // 2 ─ describing a rash
      {
        id: `${ASSESS}.describing-a-rash`,
        title: 'Describing a rash',
        objectives: [
          'Name the common primary and secondary skin lesions and their size cut-offs.',
          'Test whether a red lesion blanches and explain why non-blanching matters.',
          'Assemble a one-sentence description of a rash that a colleague could picture.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'A shared language',
            body: [
              '"A rash on the arm" tells a colleague almost nothing. "Multiple pink, raised, blanching, itchy wheals on both arms and the trunk, appearing over an hour" tells them a great deal. The vocabulary of [[find.rash-morphology|rash morphology]] makes that possible.',
              'Describing comes before naming a diagnosis. A good description is useful even when the cause is unknown.',
            ],
          },
          {
            title: 'Primary lesions',
            body: [
              'Flat: a macule (small) or patch (larger) is a change in color you cannot feel.',
              'Raised and solid: a papule (small) or plaque (larger, flat-topped); a nodule is deeper and rounder.',
              'Fluid-filled: a vesicle (small) or bulla (larger) contains clear fluid ([[find.blisters]]); a pustule contains pus.',
              'A wheal is a raised, swollen, short-lived lesion that comes and goes within hours: the lesion of [[find.urticaria|hives]].',
              'Size cut-offs differ between textbooks: many use 1 cm between macule and patch or papule and plaque, and some use 0.5 cm. Measure and write the size.',
            ],
          },
          {
            title: 'Secondary changes and color',
            body: [
              'Secondary changes follow on from the first lesion or from scratching: scale (flakes), crust (dried fluid), erosion (loss of part of the epidermis), [[find.skin-ulcer|ulcer]] (loss into or beyond the dermis), excoriation (scratch marks) and lichenification (thickened skin from long rubbing, common with [[find.pruritus|itch]]).',
              'Redness from widened vessels ([[find.erythema]]) fades when pressed. Bleeding into the skin ([[find.petechiae-and-purpura|petechiae and purpura]]) does not.',
              'Press with a clear glass or slide and watch: if the color does not fade, the lesion is non-blanching.',
              'A non-blanching rash in someone who is unwell or has a fever is a red flag for serious infection such as [[cond.sepsis|sepsis]] and needs immediate escalation.',
            ],
          },
          {
            title: 'Putting it together',
            body: [
              'Number (single, few, multiple), color, primary lesion, size, secondary change, blanching, distribution and arrangement, and how it has changed over time.',
              'Distribution words: localized or widespread; symmetrical; dermatomal (following one nerve\'s band of skin, as in [[cond.shingles|shingles]]); photodistributed (sun-exposed skin); in skin folds; on extensor or flexor surfaces.',
              'Add the symptoms: itch, pain, burning, and whether the skin is painful to touch. Skin pain out of proportion to what you see is a warning sign of serious conditions such as [[cond.necrotizing-soft-tissue-infection|necrotizing infection]] and toxic epidermal necrolysis.',
              'Misconception: "all redness on dark skin is easy to see." Many lesions look violet, brown or gray rather than red; describe what you see and feel.',
            ],
          },
        ],
        activity: {
          id: 'tool.skin-lesion-describer',
          prompt:
            'Use explore mode to compare macule, papule, plaque, vesicle and bulla, then try quiz mode. Finish with the exercise that asks for a one-sentence rash description and check it includes blanching and distribution.',
        },
        checks: [
          check(`${ASSESS}.describing-a-rash`, 1, 'Rash description', 'recall', 1,
            'A raised, solid, flat-topped lesion 3 cm across is best called:',
            ['A macule', 'A vesicle', 'A plaque', 'A wheal'],
            2,
            'A plaque is raised, solid and larger than a papule. A macule is flat, a vesicle contains fluid, and a wheal is a swollen lesion that comes and goes within hours.',
            ['find.rash-morphology', 'tool.skin-lesion-describer'], [OPENSTAX]),
          check(`${ASSESS}.describing-a-rash`, 2, 'Rash description', 'safety', 2,
            'A feverish, unwell adult has small dark-red spots on the legs that do not fade when pressed with a glass. What should happen next?',
            [
              'Reassure, as small spots are almost always harmless',
              'Treat it as a red flag for serious infection such as sepsis and escalate immediately',
              'Apply a topical steroid and review in a week',
              'Wait for the spots to blanch before deciding',
            ],
            1,
            'A non-blanching rash in an unwell or feverish person can signal sepsis and needs immediate escalation. Non-blanching spots in a well person have many causes but still need assessment.',
            ['find.petechiae-and-purpura', 'cond.sepsis', 'find.rash-morphology'], [OPENSTAX]),
          check(`${ASSESS}.describing-a-rash`, 3, 'Rash description', 'interpretation', 2,
            'A painful band of grouped vesicles on a red base runs from the spine around one side of the chest and stops at the midline. Which distribution word fits best?',
            ['Photodistributed', 'Symmetrical', 'Flexural', 'Dermatomal'],
            3,
            'A band on one side that follows the skin supplied by one spinal nerve is dermatomal, the classic pattern of shingles. Symmetrical rashes appear on both sides.',
            ['cond.shingles', 'anat.dermatomes-and-myotomes', 'find.blisters'], [OPENSTAX]),
        ],
        summary: [
          'Describe before you diagnose: number, color, lesion type, size, secondary change, blanching, distribution, time course.',
          'Size cut-offs vary between textbooks, so measure and record.',
          'Non-blanching rash with fever, mucosal involvement or skin pain out of proportion are red flags.',
        ],
      },

      // 3 ─ skin tones
      {
        id: `${ASSESS}.color-across-skin-tones`,
        title: 'Color change across skin tones',
        objectives: [
          'Describe how redness, pallor, cyanosis and jaundice can look on darker skin.',
          'Use sites with less pigment and non-color signs to confirm a finding.',
          'Explain why early pressure injury and some devices can be missed or misread in darker skin.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Why this matters',
            body: [
              'Much of clinical teaching describes skin signs as they look on light skin. On darker skin the same process can look different, and relying on "redness" alone can delay the diagnosis of infection, pressure injury or poor perfusion ([[find.skin-tone-assessment]]).',
              'The fix is not guesswork: use good light, compare sites, and use signs that do not depend on color.',
            ],
          },
          {
            title: 'Inflammation and redness',
            body: [
              'On darker skin, [[find.erythema|erythema]] may look purple, violet, darker brown or gray rather than red, or may be hard to see at all.',
              'Confirm with touch: warmth, swelling, firmness (induration) and tenderness compared with the same area on the other side.',
              'This applies to [[cond.cellulitis|cellulitis]] and to stage 1 [[cond.pressure-injury|pressure injury]], where the first sign may be a change in temperature or firmness rather than color.',
              'After inflammation settles, darker skin often keeps patches of increased or decreased pigment for months.',
            ],
          },
          {
            title: 'Perfusion and oxygen',
            body: [
              '[[find.pallor|Pallor]]: look where pigment is least, such as the inside of the lower eyelid, the lips and gums, the nail beds and the palms. Pale or ashen gray skin can be the sign on darker skin.',
              '[[find.cyanosis|Cyanosis]] (a blue tint from low blood oxygen): check the lips, tongue and inside the mouth, where it is easier to see on every skin tone.',
              '[[find.jaundice|Jaundice]]: look at the whites of the eyes and under the tongue rather than the skin.',
              '[[find.mottling|Mottling]] on darker skin may be harder to see on the legs; look at the knees and compare skin temperature and [[proc.capillary-refill-test|capillary refill]].',
              '[[proc.pulse-oximetry|Pulse oximeters]] have been reported to overestimate oxygen saturation in some people with darker skin. Interpret a reading alongside the patient\'s breathing and appearance, and consider a blood gas if they do not match.',
            ],
          },
          {
            title: 'Good practice',
            body: [
              'Ask the patient what their usual skin color looks like and whether the area looks different to them.',
              'Use consistent, bright light and document what you see in plain words ("darker than the surrounding skin, warm and firm") rather than only "red".',
              'Teaching photographs should include many skin tones; when they do not, be aware of the gap.',
            ],
          },
        ],
        activity: {
          id: 'tool.skin-lesion-describer',
          prompt:
            'Change the skin-tone selector while viewing an area of erythema and a patch of purpura. Write how each one looks on the darkest setting and which non-color sign you would use to confirm it.',
        },
        checks: [
          check(`${ASSESS}.color-across-skin-tones`, 1, 'Skin tone', 'interpretation', 2,
            'A bedbound patient with dark skin has an area over the sacrum that looks slightly darker than the surrounding skin, with no obvious redness. What best helps confirm early pressure damage?',
            [
              'Waiting until the area turns red',
              'Pressing hard on the area for one minute',
              'Comparing warmth, firmness and tenderness with nearby skin, and asking about pain',
              'Measuring the area with a pulse oximeter',
            ],
            2,
            'Early pressure injury on darker skin may show as a change in color, temperature, firmness or pain rather than redness. Waiting for redness delays recognition.',
            ['cond.pressure-injury', 'find.skin-tone-assessment', 'proc.pressure-injury-prevention'], [PI_GUIDE, PI_STAGE]),
          check(`${ASSESS}.color-across-skin-tones`, 2, 'Skin tone', 'recall', 1,
            'Where is cyanosis most reliably seen across all skin tones?',
            [
              'The lips, tongue and inside of the mouth',
              'The skin of the forearm',
              'The back',
              'The soles of the feet only',
            ],
            0,
            'Mucous membranes have little pigment, so a blue tint shows there on every skin tone. Skin over the trunk or limbs is far less reliable.',
            ['find.cyanosis', 'find.skin-tone-assessment'], [OPENSTAX]),
          check(`${ASSESS}.color-across-skin-tones`, 3, 'Skin tone', 'safety', 2,
            'A breathless patient with dark skin has an oxygen saturation reading of 95% on a pulse oximeter but looks unwell and is working hard to breathe. What is the safest approach?',
            [
              'Accept the reading; the device cannot be wrong',
              'Ignore the reading and the breathing; the patient is anxious',
              'Repeat the reading until it is lower',
              'Treat the patient\'s appearance as important, escalate, and consider a blood gas, because oximeters may overestimate saturation in some people with darker skin',
            ],
            3,
            'Pulse oximetry has been reported to overestimate saturation in some people with darker skin; a reading that does not match the patient should prompt escalation and a confirmatory test.',
            ['proc.pulse-oximetry', 'find.cyanosis', 'lab.sao2'], [OPENSTAX]),
        ],
        summary: [
          'Redness may look purple, brown or gray on darker skin; confirm with warmth, swelling, firmness and pain.',
          'Look for pallor, cyanosis and jaundice in low-pigment sites: eyelids, lips, mouth, nail beds, sclera.',
          'Interpret pulse oximetry alongside the patient, not instead of them.',
        ],
      },

      // 4 ─ assessing a wound
      {
        id: `${ASSESS}.assessing-a-wound`,
        title: 'Assessing a wound',
        objectives: [
          'Take a focused wound history including mechanism, timing, contamination and tetanus status.',
          'Describe a wound by site, size, bed, exudate, edges and surrounding skin.',
          'Recognize signs of infection and of damage to deeper structures that need escalation.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Start with the story',
            body: [
              'How and when did it happen, with what, and where? A clean kitchen-knife cut, a crush injury, a dog bite and a wound contaminated with soil carry very different risks ([[cond.lacerations]], [[cond.bite-wounds]]).',
              'Ask about tetanus vaccination ([[cond.tetanus]]), diabetes, circulation problems, immune suppression, blood thinners and allergies, including to local anesthetics and dressings.',
              'For chronic wounds, ask how long it has been present, what has been tried and whether it is getting better or worse ([[find.skin-ulcer]]).',
            ],
          },
          {
            title: 'Describe it systematically',
            body: [
              'Site, and size as length × width × depth in the same orientation each time; measuring consistently is what lets you tell whether it is healing ([[proc.wound-assessment]]).',
              'Wound bed: red granulation tissue (healthy), yellow slough (soft dead tissue), black or brown [[find.skin-necrosis-and-eschar|eschar]] (dry dead tissue), or pink new epithelium. Estimate each as a proportion.',
              'Exudate: amount, color and smell. Edges: flat, rolled, undermined or tunneling. Surrounding skin: redness, warmth, swelling, maceration (white, waterlogged skin).',
              'Pain: a rise in pain in a wound that had been settling is an important change.',
              'Photograph only with consent and according to local policy.',
            ],
          },
          {
            title: 'What lies beneath',
            body: [
              'In acute wounds, check function beyond the wound before any local anesthetic: pulses, capillary refill, sensation and movement. A hand wound needs each tendon and nerve tested.',
              'Look for foreign bodies; glass and metal may show on an X-ray, while wood and plastic often do not.',
              'Exposed tendon, bone or joint, pulsatile bleeding, loss of sensation or movement and wounds over joints need senior or specialist review.',
            ],
          },
          {
            title: 'Is it infected?',
            body: [
              '[[find.wound-infection-signs|Signs of infection]]: spreading redness or warmth, increasing pain, swelling, pus, a bad smell, wound breakdown and fever.',
              'Chronic wounds may show subtler signs: delayed healing, fragile bleeding granulation tissue or new pain.',
              'Red flags: pain out of proportion to appearance, rapid spread, dusky or blistered skin, [[find.soft-tissue-crepitus|crackling under the skin (crepitus)]] or a patient who looks systemically unwell. These point to [[cond.necrotizing-soft-tissue-infection|necrotizing infection]] or [[cond.sepsis|sepsis]] and need emergency escalation.',
              'Misconception: "a wound swab tells you whether a wound is infected." Every wound carries bacteria; infection is a clinical diagnosis, and swabs guide treatment once it is made.',
            ],
          },
        ],
        activity: {
          id: 'tool.wound-staging-trainer',
          prompt:
            'Work through the non-pressure wounds in the trainer. For each, describe the wound bed in words before choosing the tissue involved, and note any sign that would need escalation.',
        },
        checks: [
          check(`${ASSESS}.assessing-a-wound`, 1, 'Wound assessment', 'decision', 2,
            'A patient has a deep cut across the palm from a knife. Before giving any local anesthetic, what should you check?',
            [
              'Only whether the bleeding has stopped',
              'Circulation, sensation and movement of each finger, including each tendon',
              'The patient\'s blood glucose',
              'Nothing; the anesthetic makes examination easier',
            ],
            1,
            'Local anesthetic removes sensation, so nerve and tendon function must be tested and recorded first. Missed tendon and nerve injuries in the hand cause lasting disability.',
            ['proc.wound-assessment', 'cond.lacerations', 'drug.local-anesthetics'], [OPENSTAX]),
          check(`${ASSESS}.assessing-a-wound`, 2, 'Wound assessment', 'recall', 1,
            'In a wound bed, soft yellow dead tissue is called:',
            ['Granulation tissue', 'Epithelium', 'Eschar', 'Slough'],
            3,
            'Slough is soft, yellow, moist dead tissue; eschar is dry, black or brown dead tissue. Granulation tissue is red and healthy.',
            ['proc.wound-assessment', 'find.skin-necrosis-and-eschar'], [OPENSTAX]),
          check(`${ASSESS}.assessing-a-wound`, 3, 'Wound assessment', 'safety', 3,
            'Two days after a small cut on the thigh, a patient has severe pain, a small dusky area, and a crackling feeling when the skin is pressed. What is the priority?',
            [
              'Emergency escalation for possible necrotizing soft-tissue infection',
              'Take a wound swab and wait for the result',
              'Apply a dressing and review in a week',
              'Give reassurance; crackling is normal in healing wounds',
            ],
            0,
            'Pain out of proportion, dusky skin and crepitus (gas in the tissue) are red flags for necrotizing infection, which needs urgent surgical assessment. Waiting for a swab delays life-saving treatment.',
            ['cond.necrotizing-soft-tissue-infection', 'find.soft-tissue-crepitus', 'find.wound-infection-signs'], [SSTI]),
        ],
        summary: [
          'Wound history: mechanism, time, contamination, tetanus status and conditions that slow healing.',
          'Describe site, size, bed, exudate, edges, surrounding skin and pain the same way each time.',
          'Check function beyond the wound before anesthesia; escalate red flags such as crepitus or pain out of proportion.',
        ],
      },

      // 5 ─ assessing a burn
      {
        id: `${ASSESS}.assessing-a-burn`,
        title: 'Assessing a burn: depth and surface area',
        objectives: [
          'Classify burn depth from appearance, sensation and capillary refill.',
          'Estimate burned body surface area with the rule of nines and the palm method, knowing their limits.',
          'Name the burn features that need escalation or a burn service.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Safety first, then the burn',
            body: [
              'Stop the burning process, then assess airway, breathing and circulation before looking at the skin. An airway injury or another injury can kill sooner than the burn ([[cond.thermal-burns]]).',
              'Clues to airway or inhalation injury: burns in an enclosed space, facial burns, singed nasal hair, soot in the mouth, a hoarse voice or noisy breathing ([[cond.smoke-inhalation]]). These need urgent senior help.',
              'Cooling and covering are covered in [[proc.burn-dressing|burn first aid]]. This lesson is about [[proc.burn-assessment|assessment]].',
            ],
          },
          {
            title: 'Depth',
            body: [
              'Superficial (epidermal): red, dry, painful, blanches, no blisters; like most [[cond.sunburn|sunburn]]. Not counted in burn area.',
              'Superficial partial thickness: blisters, moist pink base, very painful, blanches with brisk refill.',
              'Deep partial thickness: blotchy red and white, less painful, slow or absent capillary refill.',
              'Full thickness: white, waxy, leathery, brown or charred; insensate; does not blanch.',
              'Depth often evolves over the first days as injured tissue dies ([[phys.burn-response|burn zones]]), so it must be reassessed. Burns are often mixed in depth.',
            ],
          },
          {
            title: 'Surface area',
            body: [
              'Total body surface area (TBSA) burned counts partial- and full-thickness burns only.',
              'Rule of nines (adults): head and neck 9%, each arm 9%, front of trunk 18%, back of trunk 18%, each leg 18%, perineum 1%.',
              'Palm method for scattered burns: the patient\'s palm with fingers together is roughly 1% of their body surface.',
              'Children have a larger head and smaller legs in proportion, so adult figures do not apply; a chart such as the Lund and Browder chart adjusts for age.',
              'Errors are common: superficial redness is often counted, which overestimates the area. Reassess once the burn has been cleaned.',
            ],
          },
          {
            title: 'Why the numbers matter',
            body: [
              'Burned area and depth guide [[proc.burn-fluid-resuscitation|fluid resuscitation]], which is usually started for larger burns. Thresholds and formulas differ between guidelines and are set by local protocol; this course does not teach volumes.',
              'Deep burns that go all the way around a limb or the chest can act like a tight band as swelling builds, cutting off circulation or breathing; this may need [[proc.escharotomy|escharotomy]] by a trained clinician.',
              'Features that usually prompt discussion with a burn service include larger area, full-thickness burns, burns to the face, hands, feet, genitals or major joints, circumferential burns, inhalation injury, [[cond.chemical-burns|chemical]] or [[cond.electrical-injury|electrical]] burns, and the very young or old. Referral criteria vary by region.',
            ],
          },
        ],
        activity: {
          id: 'tool.burn-surface-area-trainer',
          prompt:
            'Do three practice cases. Estimate the burned area before looking at the regional breakdown, and choose the depth from the description. Then read the debrief on the palm method and children.',
        },
        checks: [
          check(`${ASSESS}.assessing-a-burn`, 1, 'Burns', 'interpretation', 1,
            'An adult has partial-thickness burns covering the whole front of the trunk. Using the rule of nines, roughly what percentage of body surface is burned?',
            ['9%', '18%', '27%', '36%'],
            1,
            'The front of the trunk is 18% in the adult rule of nines; the back is another 18%.',
            ['proc.burn-assessment', 'tool.burn-surface-area-trainer'], [BURN_ISBI]),
          check(`${ASSESS}.assessing-a-burn`, 2, 'Burns', 'interpretation', 2,
            'A burn is blistered with a moist pink base, very painful, and blanches with brisk capillary refill. What depth is it most likely to be?',
            ['Superficial (epidermal)', 'Full thickness', 'Superficial partial thickness', 'Deep partial thickness'],
            2,
            'Blisters, moist pink base, severe pain and brisk refill describe a superficial partial-thickness burn. A superficial burn has no blisters; deeper burns lose sensation and refill.',
            ['proc.burn-assessment', 'cond.thermal-burns', 'phys.burn-response'], [BURN_ISBI]),
          check(`${ASSESS}.assessing-a-burn`, 3, 'Burns', 'safety', 2,
            'Why should the adult rule of nines not be used as it stands for a young child?',
            [
              'A child\'s head is proportionally larger and the legs smaller, so adult percentages misjudge the area',
              'Children\'s burns are always superficial',
              'Children do not need burn area estimated',
              'The rule of nines overestimates every burn in every age group by half',
            ],
            0,
            'Body proportions change with age; age-adjusted charts such as the Lund and Browder chart correct for the larger head and smaller legs of children.',
            ['proc.burn-assessment', 'tool.burn-surface-area-trainer'], [BURN_ISBI]),
        ],
        summary: [
          'Airway and circulation before skin; look for inhalation injury.',
          'Depth from appearance, sensation and capillary refill; reassess as it evolves.',
          'Count only partial- and full-thickness burns; use the rule of nines or palm method in adults and an age-adjusted chart in children.',
        ],
      },

      // 6 ─ pressure injury
      {
        id: `${ASSESS}.pressure-injury`,
        title: 'Pressure injury risk and staging',
        objectives: [
          'Explain how pressure, shear and moisture cause pressure injury and where it occurs.',
          'Identify risk factors and the role and limits of risk assessment tools.',
          'Stage a pressure injury using the defining feature of each stage.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Damage from the inside out',
            body: [
              'A [[cond.pressure-injury|pressure injury]] is damage to skin and the tissue beneath it from sustained pressure, often combined with shear (layers sliding over each other, as when a patient slides down the bed).',
              'Pressure squeezes small vessels between bone and surface. Deep tissue near the bone, such as muscle, can be damaged before the skin shows much, which is why some injuries look small at first and then open up.',
              'Typical sites are bony prominences: sacrum, coccyx, heels, hips, elbows and the back of the head. Medical devices (masks, tubes, splints, catheters) cause injuries under or around them.',
            ],
          },
          {
            title: 'Who is at risk',
            body: [
              'Immobility (sedation, paralysis, critical illness, frailty), reduced sensation (diabetes, spinal cord injury), poor perfusion, malnutrition, moisture from sweat or incontinence, and older age.',
              'Structured risk tools, such as the Braden scale, help teams assess risk consistently. They support but do not replace clinical judgment and skin inspection ([[proc.pressure-injury-prevention]]).',
              'Prevention is a team task: regular repositioning, [[dev.pressure-redistribution-surfaces|pressure-redistributing surfaces]], lifting heels off the bed, skin care and nutrition.',
            ],
          },
          {
            title: 'The stages',
            body: [
              'Stage 1: intact skin with non-blanchable redness. On darker skin it may look different; check temperature, firmness and pain ([[find.skin-tone-assessment]]).',
              'Stage 2: partial-thickness loss with exposed dermis: a shallow, pink, moist wound or an intact or broken serum-filled blister. No fat visible.',
              'Stage 3: full-thickness skin loss; fat is visible and slough or eschar may be present, but no fascia, muscle, tendon or bone.',
              'Stage 4: full-thickness loss with exposed or directly palpable fascia, muscle, tendon, ligament, cartilage or bone.',
              'Unstageable: the base is hidden by slough or [[find.skin-necrosis-and-eschar|eschar]], so depth cannot be judged. Stable, dry eschar on a heel is usually left in place unless a specialist advises otherwise.',
              'Deep tissue pressure injury: persistent non-blanchable deep red, maroon or purple discoloration, or a dark blood-filled blister, from damage below the surface.',
            ],
          },
          {
            title: 'Staging pitfalls',
            body: [
              'Do not reverse-stage. A stage 4 injury that is filling in is a healing stage 4, not a stage 2, because lost muscle and fat are replaced by scar, not the original tissue.',
              'Moisture damage from incontinence (diffuse, shallow, irregular, often in skin folds) is not a pressure injury and is managed differently; the two can coexist.',
              'Injuries on mucous membranes from devices are not staged with this system.',
              'Arterial, venous and diabetic ulcers have their own assessment ([[cond.leg-ulcers]], [[cond.diabetic-foot-ulcer]]).',
            ],
          },
        ],
        activity: {
          id: 'tool.wound-staging-trainer',
          prompt:
            'Stage each pressure-injury case in the trainer and name the deepest tissue involved. Then try prevention mode and list the risk factors for the synthetic patient.',
        },
        checks: [
          check(`${ASSESS}.pressure-injury`, 1, 'Pressure injury', 'interpretation', 2,
            'A sacral wound shows visible fat in its base but no muscle, tendon or bone, and part of the base has yellow slough. What stage is it?',
            ['Stage 2', 'Stage 4', 'Deep tissue pressure injury', 'Stage 3'],
            3,
            'Full-thickness skin loss with visible fat, without exposed fascia, muscle, tendon or bone, is stage 3; slough may be present as long as it does not hide the depth.',
            ['cond.pressure-injury', 'tool.wound-staging-trainer'], [PI_STAGE]),
          check(`${ASSESS}.pressure-injury`, 2, 'Pressure injury', 'recall', 2,
            'A stage 4 sacral pressure injury is filling in with granulation tissue and is now shallow. How should it be documented?',
            [
              'As a stage 2, because it is now shallow',
              'As a healing stage 4',
              'As unstageable',
              'As moisture damage',
            ],
            1,
            'Stages are not reversed: lost tissue is replaced by scar, not the original layers. The injury is recorded as a healing stage 4.',
            ['cond.pressure-injury', 'phys.wound-healing'], [PI_STAGE]),
          check(`${ASSESS}.pressure-injury`, 3, 'Pressure injury', 'decision', 2,
            'A patient\'s risk score on a structured pressure-injury risk tool is low, but they are heavily sedated in intensive care and their heels already look discolored. What should guide care?',
            [
              'Clinical judgment and the skin findings: start prevention, including heel offloading, despite the low score',
              'The score alone: low risk means no prevention is needed',
              'Wait for the next scheduled score',
              'Massage the discolored heels to restore blood flow',
            ],
            0,
            'Risk tools support but do not replace judgment; heavy sedation and early heel changes demand prevention now. Massaging reddened or discolored areas is not recommended because it can add to tissue damage.',
            ['proc.pressure-injury-prevention', 'dev.pressure-redistribution-surfaces', 'cond.pressure-injury'], [PI_GUIDE]),
        ],
        summary: [
          'Pressure and shear damage tissue from the bone outward, mostly over bony prominences and under devices.',
          'Risk tools support judgment; prevention is repositioning, support surfaces, heel offloading, skin care and nutrition.',
          'Stage by the deepest tissue seen; never reverse-stage; unstageable means the base is hidden.',
        ],
      },
    ],
  },

  // ─── Course 3: Common skin conditions ─────────────────────────────────────
  {
    id: COMMON,
    system: 'integumentary',
    title: 'Common skin conditions',
    summary:
      'Recognize and understand the skin conditions seen most often in clinics, emergency departments and wards: eczema, psoriasis, acne, skin infections, infestations, leg and foot ulcers, and skin cancer, with the red flags that change the plan.',
    audience:
      'Students and clinicians in nursing, paramedicine and medicine. Assumes the foundations course and the lesson on describing a rash.',
    level: 'core',
    prerequisites: [FOUND, ASSESS],
    sources: [OPENSTAX, MICRO, AD, ACNE, PSO, SSTI, FOOT, MELANOMA],
    review: 'draft',
    lessons: [
      // 1 ─ eczema and contact dermatitis
      {
        id: `${COMMON}.eczema-and-contact-dermatitis`,
        title: 'Eczema and contact dermatitis',
        objectives: [
          'Explain how a weak barrier and an overactive immune response drive atopic dermatitis.',
          'Distinguish irritant from allergic contact dermatitis.',
          'Describe the roles of emollients and topical corticosteroids and recognize infected eczema.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'The itch that rashes',
            body: [
              '[[cond.atopic-dermatitis|Atopic dermatitis]] (atopic eczema) is a long-term condition of dry, itchy, inflamed skin that comes and goes in flares. It often starts in childhood and is common in people and families with [[cond.asthma|asthma]] and [[cond.allergic-rhinitis|hay fever]].',
              'Itch ([[find.pruritus]]) comes first. Scratching damages the skin further, which causes more inflammation and more itch: the itch–scratch cycle. Long-term rubbing thickens the skin (lichenification).',
            ],
          },
          {
            title: 'Why it happens',
            body: [
              'Barrier: many people with atopic dermatitis have a weaker [[phys.skin-barrier|skin barrier]], in some cases from inherited changes in a barrier protein called filaggrin. Water escapes and irritants and allergens get in.',
              'Immune response: the immune system in the skin overreacts, driving inflammation and itch.',
              'Microbes: Staphylococcus aureus colonizes eczematous skin more often and can worsen flares ([[phys.skin-microbiome]]).',
              'Where it appears: in infants often the face and outer limbs; in older children and adults the creases of the elbows and knees, the neck and the hands.',
            ],
          },
          {
            title: 'Contact dermatitis: irritant or allergic',
            body: [
              '[[cond.contact-dermatitis|Contact dermatitis]] is inflammation caused by something touching the skin.',
              'Irritant contact dermatitis is direct damage, for example from repeated hand washing, wet work, detergents or solvents. Anyone can get it with enough exposure; it is especially common on the hands of health workers.',
              'Allergic contact dermatitis is a delayed immune reaction ([[phys.hypersensitivity-reactions|type IV hypersensitivity]]) in someone already sensitized, for example to nickel, fragrances, rubber chemicals, hair dye or poison ivy. It usually appears one to a few days after contact and can spread beyond the contact area.',
              'The shape of the rash often gives it away: a watch strap, a waistband, a dressing edge. Patch testing by a specialist identifies the allergen; avoiding it is the main treatment.',
            ],
          },
          {
            title: 'Treatment and red flags',
            body: [
              '[[drug.emollients|Emollients]] used generously every day, including between flares, repair the barrier and reduce flares. Use them in place of soap.',
              '[[drug.topical-corticosteroids|Topical corticosteroids]] treat flares. Potency is matched to the site and severity: weaker on the face and skin folds, stronger on thick skin. Used as directed they are effective; fear of steroids often leads to undertreatment.',
              'Moderate to severe disease may need specialist treatments, which are outside this lesson.',
              'Infected eczema: weeping, crusting or pustules suggest bacterial infection. Clusters of painful, punched-out erosions or blisters suggest eczema herpeticum (herpes simplex infection of eczema), which needs same-day medical review.',
              'Misconception: "eczema is caused by poor hygiene." Over-washing usually makes it worse.',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.eczema-and-contact-dermatitis`, 1, 'Eczema', 'recall', 1,
            'Which daily treatment forms the foundation of atopic dermatitis care, both during and between flares?',
            ['Oral antibiotics', 'Frequent soap washing', 'Emollients used generously in place of soap', 'Topical antifungals'],
            2,
            'Emollients restore the weakened barrier and reduce flares; soap strips barrier lipids. Antibiotics are only for infection.',
            ['drug.emollients', 'cond.atopic-dermatitis', 'phys.skin-barrier'], [AD]),
          check(`${COMMON}.eczema-and-contact-dermatitis`, 2, 'Eczema', 'interpretation', 2,
            'A patient develops an itchy, blistering rash exactly under a new adhesive dressing two days after it was applied, and it spreads a little beyond the edge. What is the most likely mechanism?',
            [
              'Allergic contact dermatitis, a delayed type IV reaction in a sensitized person',
              'Irritant contact dermatitis from a single brief exposure',
              'Urticaria from histamine release within minutes',
              'Cellulitis spreading from the wound',
            ],
            0,
            'A rash in the shape of the contact, appearing after a day or more and spreading beyond it, fits allergic contact dermatitis. Urticaria appears within minutes and comes and goes within hours.',
            ['cond.contact-dermatitis', 'phys.hypersensitivity-reactions', 'find.urticaria'], [OPENSTAX]),
          check(`${COMMON}.eczema-and-contact-dermatitis`, 3, 'Eczema', 'safety', 2,
            'A child with long-standing eczema suddenly develops clusters of painful, punched-out erosions on the face and is miserable and feverish. What is the right response?',
            [
              'Increase the emollient and review in a month',
              'Arrange same-day medical review for possible eczema herpeticum',
              'Apply a stronger topical steroid and wait',
              'Reassure that this is a normal eczema flare',
            ],
            1,
            'Clusters of punched-out erosions with fever in eczema suggest herpes simplex infection, which can spread and needs urgent antiviral treatment. A stronger steroid alone could make it worse.',
            ['cond.atopic-dermatitis', 'drug.antivirals-herpes', 'drug.topical-corticosteroids'], [AD]),
        ],
        summary: [
          'Atopic dermatitis combines a weak barrier, an overactive immune response and the itch–scratch cycle.',
          'Irritant contact dermatitis is direct damage; allergic contact dermatitis is a delayed reaction in a sensitized person.',
          'Daily emollients plus topical steroids for flares; punched-out painful erosions need same-day review.',
        ],
      },

      // 2 ─ psoriasis and acne
      {
        id: `${COMMON}.psoriasis-and-acne`,
        title: 'Psoriasis and acne',
        objectives: [
          'Describe the typical plaques of psoriasis and the conditions linked with it.',
          'Explain the four processes that produce acne lesions.',
          'Outline how topical and systemic treatments target these processes, including the key safety issue with oral isotretinoin.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Psoriasis: skin that renews too fast',
            body: [
              '[[cond.psoriasis|Psoriasis]] is a long-term immune-mediated condition. Immune signals in the skin speed up [[phys.epidermal-turnover|epidermal turnover]] so that cells reach the surface in days rather than weeks and pile up as scale.',
              'Typical lesions are well-defined, raised, red or salmon plaques with silvery scale on the elbows, knees, scalp and lower back. On darker skin they may look purple, gray or dark brown.',
              'Nails may show pitting or lifting from the bed ([[find.nail-changes]]). New plaques can appear at sites of injury.',
              'Psoriasis is more than skin: some people develop psoriatic arthritis (joint pain, swelling and stiffness), and psoriasis is linked with heart and metabolic disease and with depression. Ask about joints and mood.',
              'Flares can follow infections such as streptococcal sore throat, stress and some medicines.',
            ],
          },
          {
            title: 'Treating psoriasis',
            body: [
              'Mild disease is treated on the skin: emollients, [[drug.topical-corticosteroids|topical corticosteroids]] and vitamin D analogues, often combined.',
              'More extensive disease may need light therapy or systemic and biologic treatments chosen by a specialist ([[drug.immunosuppressants]]).',
              'Red flag: red, inflamed skin over most of the body (erythroderma) or widespread pustules with fever is a dermatological emergency, with the same risks to fluid, temperature and infection as other loss of the [[phys.skin-barrier|skin barrier]].',
            ],
          },
          {
            title: 'Acne: four processes',
            body: [
              '[[cond.acne|Acne]] arises in the hair follicle and its [[anat.sebaceous-glands|sebaceous gland]].',
              'Androgen hormones increase sebum production; abnormal shedding of cells blocks the follicle opening, forming comedones (blackheads when open, whiteheads when closed); the skin bacterium Cutibacterium acnes multiplies in the blocked follicle; and inflammation produces papules, pustules and, in severe acne, deep nodules that can scar.',
              'Acne often leaves dark marks on darker skin after lesions settle; treating early reduces scarring and marks.',
            ],
          },
          {
            title: 'Treating acne',
            body: [
              'Topical [[drug.retinoids|retinoids]] unblock follicles; benzoyl peroxide reduces bacteria without causing antibiotic resistance; [[drug.topical-antimicrobials|topical antibiotics]] reduce bacteria and inflammation.',
              'Antibiotics, topical or oral, should not be used alone: combining them with benzoyl peroxide helps limit resistance, and courses are kept limited.',
              'Severe or scarring acne may be treated with oral isotretinoin, a retinoid that is highly harmful to an unborn baby. It is prescribed by specialists under a strict pregnancy-prevention program, with monitoring that includes mood.',
              'Misconception: "acne is caused by dirt." Blackheads are dark from oxidized material in the follicle, not dirt; scrubbing irritates the skin.',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.psoriasis-and-acne`, 1, 'Psoriasis and acne', 'recall', 1,
            'What is the main reason psoriatic plaques are covered with thick scale?',
            [
              'A fungal infection of the surface',
              'Dryness from too little sebum',
              'Excess melanin in the epidermis',
              'Greatly accelerated epidermal turnover, so cells pile up at the surface',
            ],
            3,
            'Immune signals speed up keratinocyte production so cells reach the surface in days and accumulate as scale. Psoriasis is not an infection.',
            ['cond.psoriasis', 'phys.epidermal-turnover'], [PSO, OPENSTAX]),
          check(`${COMMON}.psoriasis-and-acne`, 2, 'Psoriasis and acne', 'decision', 2,
            'A patient with psoriasis mentions morning stiffness and swelling in several finger joints. What is the most appropriate response?',
            [
              'Explain that psoriasis only affects the skin',
              'Recognize possible psoriatic arthritis and arrange assessment',
              'Advise increasing the topical steroid on the hands',
              'Suggest the swelling is from the emollient',
            ],
            1,
            'Psoriatic arthritis affects a proportion of people with psoriasis and can damage joints if untreated; joint symptoms should prompt assessment rather than more skin treatment.',
            ['cond.psoriasis', 'find.joint-pain'], [PSO]),
          check(`${COMMON}.psoriasis-and-acne`, 3, 'Psoriasis and acne', 'safety', 2,
            'Why is oral isotretinoin for severe acne prescribed only within a strict pregnancy-prevention program?',
            [
              'It causes severe birth defects if taken during pregnancy',
              'It stops ovulation permanently',
              'It makes contraceptive pills more effective',
              'It is only effective in pregnancy',
            ],
            0,
            'Isotretinoin is highly teratogenic, so pregnancy must be excluded and prevented during and after treatment as the program specifies. Mood is also monitored.',
            ['drug.retinoids', 'cond.acne'], [ACNE]),
        ],
        summary: [
          'Psoriasis: well-defined scaly plaques from accelerated turnover; ask about joints, heart and mood.',
          'Acne: sebum, blocked follicles, Cutibacterium acnes and inflammation; treat early to limit scarring.',
          'Avoid antibiotics alone for acne; isotretinoin needs a pregnancy-prevention program.',
        ],
      },

      // 3 ─ cellulitis, abscess and impetigo
      {
        id: `${COMMON}.bacterial-skin-infections`,
        title: 'Cellulitis, abscess and impetigo',
        objectives: [
          'Distinguish cellulitis, abscess and impetigo by depth and appearance.',
          'Name common mimics of cellulitis, especially in the legs.',
          'Recognize when a skin infection needs escalation, drainage or admission.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Three depths of infection',
            body: [
              '[[cond.impetigo|Impetigo]] is the most superficial: infection of the upper epidermis, most often in children, with honey-colored crusts around the nose and mouth, or sometimes blisters. It spreads easily by touch.',
              '[[cond.cellulitis|Cellulitis]] is spreading infection of the deeper dermis and subcutaneous tissue: a warm, tender, swollen area of redness with a poorly defined edge, usually on one leg. Erysipelas is a more superficial form with a raised, sharply defined edge, often on the face or leg.',
              'A [[cond.skin-abscess|skin abscess]] is a walled-off collection of pus: a tender, swollen lump that may feel fluctuant (fluid moving under the finger), sometimes with a central point.',
            ],
          },
          {
            title: 'Organisms and ways in',
            body: [
              'Non-purulent cellulitis and erysipelas are usually caused by streptococci; abscesses and bullous impetigo usually by Staphylococcus aureus, including methicillin-resistant strains in some areas.',
              'Look for the way in: cracked skin between the toes from athlete\'s foot ([[cond.fungal-skin-infections]]), a cut, an insect bite, eczema, swollen legs ([[find.edema]]) or [[cond.lymphedema|lymphedema]].',
              'Marking the edge of the redness with a pen, with the date and time, makes spread or improvement easy to judge.',
            ],
          },
          {
            title: 'Mimics',
            body: [
              'Red legs on both sides are rarely cellulitis. Common mimics include venous stasis dermatitis, contact dermatitis, gout ([[cond.gout]]) and [[cond.deep-vein-thrombosis|deep vein thrombosis]].',
              'Clues against cellulitis: both legs, little warmth or tenderness, long duration, itch rather than pain, and no fever. Misdiagnosis leads to unnecessary antibiotics and missed diagnoses.',
            ],
          },
          {
            title: 'Treatment and escalation',
            body: [
              'An abscess is treated mainly by [[proc.incision-and-drainage|incision and drainage]]; whether antibiotics are added depends on its size, systemic features and the patient, and guidelines differ.',
              'Cellulitis is treated with [[drug.antibiotics-skin-soft-tissue|antibiotics]] chosen by local protocol, plus elevation of the limb and treatment of the way in. Redness may look worse in the first day or two before improving.',
              'Limited impetigo may be treated with [[drug.topical-antimicrobials|topical antimicrobials]], more extensive disease with oral antibiotics; hygiene and avoiding shared towels limit spread. Streptococcal skin infection can rarely be followed by kidney inflammation ([[cond.glomerulonephritis]]).',
              'Escalate urgently for signs of [[cond.sepsis|sepsis]], rapid spread, pain out of proportion, dusky or blistered skin or crepitus ([[cond.necrotizing-soft-tissue-infection]]), infection near the eye, or a patient who is immunosuppressed.',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.bacterial-skin-infections`, 1, 'Skin infection', 'interpretation', 2,
            'An older adult has red, scaly, itchy skin on both lower legs for several months, with swelling and brown discoloration, no fever and little tenderness. What is most likely?',
            [
              'Bilateral cellulitis needing intravenous antibiotics',
              'Necrotizing soft-tissue infection',
              'Venous stasis dermatitis, a common mimic of cellulitis',
              'Impetigo',
            ],
            2,
            'Long-standing, bilateral, itchy redness with swelling and brown staining fits venous stasis dermatitis. Cellulitis is usually one-sided, warm and tender.',
            ['cond.cellulitis', 'cond.leg-ulcers', 'find.edema'], [SSTI]),
          check(`${COMMON}.bacterial-skin-infections`, 2, 'Skin infection', 'decision', 2,
            'A patient has a tender, fluctuant swelling 3 cm across on the thigh with surrounding redness, and is otherwise well. What is the main treatment?',
            [
              'Incision and drainage',
              'Topical steroid',
              'Antifungal cream',
              'Observation only, as abscesses never need treatment',
            ],
            0,
            'Drainage removes the pus, which antibiotics alone penetrate poorly. Whether to add antibiotics depends on size, systemic features and patient factors.',
            ['cond.skin-abscess', 'proc.incision-and-drainage', 'drug.antibiotics-skin-soft-tissue'], [SSTI]),
          check(`${COMMON}.bacterial-skin-infections`, 3, 'Skin infection', 'safety', 2,
            'A patient with leg cellulitis has a rising heart rate, low blood pressure and new confusion. What does this mean?',
            [
              'The cellulitis is improving',
              'The antibiotic is causing an allergy',
              'The redness should be re-marked tomorrow',
              'Possible sepsis or a deeper infection; escalate urgently',
            ],
            3,
            'Signs of organ dysfunction in a patient with a skin infection suggest sepsis or necrotizing infection and need emergency assessment.',
            ['cond.sepsis', 'cond.cellulitis', 'cond.necrotizing-soft-tissue-infection'], [SSTI]),
        ],
        summary: [
          'Impetigo is superficial with honey crusts; cellulitis is deeper spreading redness; an abscess is a pus collection.',
          'Bilateral red legs are rarely cellulitis; think of venous dermatitis, DVT and gout.',
          'Drain abscesses; treat cellulitis per protocol and escalate for sepsis or necrotizing features.',
        ],
      },

      // 4 ─ fungal, scabies, shingles
      {
        id: `${COMMON}.fungal-scabies-shingles`,
        title: 'Fungal infections, scabies and shingles',
        objectives: [
          'Recognize common fungal skin infections and why steroids alone can worsen them.',
          'Explain the itch of scabies and why all close contacts are treated together.',
          'Describe how shingles arises and which presentations need urgent review.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Fungal skin infections',
            body: [
              '[[cond.fungal-skin-infections|Fungal skin infections]] are common. Dermatophytes (ringworm fungi) feed on keratin and cause tinea: a ring with a scaly, active edge on the body, itchy scaling between the toes (athlete\'s foot), groin rashes, scalp infection and thickened nails.',
              'Candida yeast thrives in warm, moist folds such as under the breasts and in the groin: bright red skin with small separate spots (satellite lesions) beyond the main edge.',
              'Skin scrapings examined under the microscope or cultured confirm the diagnosis when it is uncertain.',
              'Topical steroids alone can make tinea spread and look atypical. Most skin infections respond to topical [[drug.antifungals|antifungals]]; scalp and nail infection usually need oral treatment.',
              'Athlete\'s foot is a common way in for leg [[cond.cellulitis|cellulitis]], so it is worth treating.',
            ],
          },
          {
            title: 'Scabies',
            body: [
              '[[cond.scabies|Scabies]] is caused by a tiny mite that burrows into the epidermis. It spreads by prolonged skin-to-skin contact, within households, care homes and between partners.',
              'The intense itch ([[find.pruritus]]), often worse at night, comes from an immune reaction to the mites and their products; in a first infestation it may take a few weeks to appear.',
              'Look for short, wavy burrows and small papules in the finger webs, wrists, waist, armpits and genitals.',
              'All close contacts are treated at the same time, even without itch, with bedding and clothing washed, or reinfection follows. Itch can persist for weeks after successful treatment.',
              'Crusted scabies, with thick crusts and huge numbers of mites, occurs mainly in people who are immunosuppressed or frail and is very contagious; it needs specialist and infection-control input.',
            ],
          },
          {
            title: 'Shingles',
            body: [
              'After chickenpox, the varicella-zoster virus stays dormant in sensory nerve cells. Years later it can reactivate and travel down one nerve: [[cond.shingles|shingles (herpes zoster)]].',
              'Pain, burning or tingling in one band of skin often comes first; then grouped blisters on a red base appear in that [[anat.dermatomes-and-myotomes|dermatome]], on one side, not crossing the midline.',
              '[[drug.antivirals-herpes|Antiviral drugs]] work best when started early in the course of the rash.',
              'Urgent review: rash on the forehead, around the eye or on the tip of the nose (risk to the eye); widespread rash or immunosuppression; or neurological symptoms.',
              'Pain that persists after the rash heals (postherpetic neuralgia) is more common in older adults. A vaccine to reduce shingles is available for older adults ([[proc.vaccination]]).',
              'Fluid from the blisters can give chickenpox to someone who has never had it or been vaccinated; cover the rash until it crusts.',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.fungal-scabies-shingles`, 1, 'Infestation and infection', 'decision', 2,
            'A patient is diagnosed with scabies. Who should be treated?',
            [
              'Only the patient, as contacts without itch are not infested',
              'Only contacts who have a rash',
              'The patient and all close contacts at the same time, with bedding and clothing washed',
              'No one; scabies settles without treatment',
            ],
            2,
            'Contacts may be infested before itch develops, so treating everyone together prevents passing the mites back and forth.',
            ['cond.scabies', 'find.pruritus'], [MICRO]),
          check(`${COMMON}.fungal-scabies-shingles`, 2, 'Infestation and infection', 'safety', 2,
            'An older adult has a painful blistering rash over one side of the forehead and the tip of the nose. What is the priority?',
            [
              'Reassurance; shingles always settles without harm',
              'Urgent review because the eye may be involved, and early antiviral treatment',
              'A topical steroid to the forehead',
              'Antifungal cream to the rash',
            ],
            1,
            'Shingles in the ophthalmic division, especially with involvement of the tip of the nose, can affect the eye and threaten sight; it needs urgent assessment and early antivirals.',
            ['cond.shingles', 'drug.antivirals-herpes', 'anat.dermatomes-and-myotomes'], [MICRO]),
          check(`${COMMON}.fungal-scabies-shingles`, 3, 'Infestation and infection', 'interpretation', 2,
            'A ring-shaped scaly rash was treated with a topical steroid alone and has spread and become less typical. What is the most likely explanation?',
            [
              'The rash is psoriasis and needs a stronger steroid',
              'It is scabies',
              'It is shingles',
              'It is a fungal infection (tinea) that the steroid has allowed to spread',
            ],
            3,
            'Steroids suppress the inflammation that limits fungal spread and change the rash\'s appearance. Skin scrapings can confirm tinea, which needs an antifungal.',
            ['cond.fungal-skin-infections', 'drug.antifungals', 'drug.topical-corticosteroids'], [MICRO]),
        ],
        summary: [
          'Tinea has a scaly active edge; candida favors moist folds; steroids alone can make tinea worse.',
          'Scabies itch is an immune reaction; treat all close contacts together.',
          'Shingles follows one dermatome; eye-area rash and immunosuppression need urgent review.',
        ],
      },

      // 5 ─ leg ulcers and the diabetic foot
      {
        id: `${COMMON}.leg-ulcers-and-diabetic-foot`,
        title: 'Leg ulcers and the diabetic foot',
        objectives: [
          'Distinguish venous from arterial leg ulcers by site, appearance and associated signs.',
          'Explain why arterial disease must be excluded before compression.',
          'Describe how neuropathy and poor circulation combine to cause diabetic foot ulcers, and the red flags.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Wounds that will not heal',
            body: [
              'A leg or foot wound that has not healed in several weeks is a chronic [[find.skin-ulcer|ulcer]]. The cause, usually veins, arteries, nerves or a combination, decides the treatment ([[cond.leg-ulcers]]).',
            ],
          },
          {
            title: 'Venous and arterial ulcers',
            body: [
              'Venous ulcers come from high pressure in the leg veins when valves fail. They sit around the inner ankle (the "gaiter" area), are shallow with irregular edges and a lot of exudate, and come with leg swelling ([[find.edema]]), brown staining, varicose veins and eczema-like skin.',
              'Arterial ulcers come from too little blood flow. They sit on the toes, heel or pressure points, look "punched out", often with a pale base, and are painful, especially at night or with the leg raised. The foot is cool with weak or absent pulses and shiny, hairless skin.',
              'Compression is the main treatment for venous ulcers but can be dangerous with significant arterial disease. Arterial supply is checked first, usually with an ankle-to-arm blood pressure comparison by a trained clinician.',
              'Arterial ulcers need assessment by a vascular team; they rarely heal without better blood flow.',
            ],
          },
          {
            title: 'The diabetic foot',
            body: [
              'In diabetes ([[cond.type-2-diabetes]], [[cond.type-1-diabetes]]), [[cond.peripheral-neuropathy|nerve damage]] removes the protective feeling of pain, so a stone in a shoe or a tight shoe can wound the foot unnoticed. Poor circulation and foot deformity add to the risk.',
              '[[cond.diabetic-foot-ulcer|Diabetic foot ulcers]] often form under callus at pressure points on the sole. Infection may show few signs because the patient feels little pain and the immune response is blunted.',
              'Prevention: daily foot checks, suitable footwear, nail and callus care by trained staff, and regular [[proc.diabetic-foot-examination|foot examinations]] that test protective sensation and pulses.',
              'Treatment rests on taking pressure off the wound (offloading), treating infection, restoring blood flow where possible and controlling glucose.',
            ],
          },
          {
            title: 'Red flags',
            body: [
              'Spreading redness, a systemically unwell patient, gas in tissue or black skin (gangrene) need emergency assessment.',
              'A wound where a probe reaches bone, or that will not heal over bone, raises concern for [[cond.osteomyelitis|bone infection]].',
              'A hot, red, swollen foot without a wound in someone with neuropathy may be Charcot foot (inflammation that can collapse the foot bones) and needs urgent specialist review and offloading.',
              'Any non-healing ulcer that looks unusual should be considered for [[proc.skin-biopsy|biopsy]]; skin cancer can arise in chronic wounds.',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.leg-ulcers-and-diabetic-foot`, 1, 'Ulcers', 'interpretation', 2,
            'A shallow, wet ulcer above the inner ankle sits in swollen skin with brown staining and varicose veins. What type is it most likely to be?',
            ['Arterial ulcer', 'Venous ulcer', 'Pressure injury', 'Diabetic neuropathic ulcer'],
            1,
            'Site in the gaiter area, shallow irregular shape, heavy exudate, swelling, brown staining and varicose veins all point to a venous cause.',
            ['cond.leg-ulcers', 'find.skin-ulcer', 'find.edema'], [OPENSTAX]),
          check(`${COMMON}.leg-ulcers-and-diabetic-foot`, 2, 'Ulcers', 'safety', 3,
            'Before compression bandaging is applied to a leg ulcer, what must be established?',
            [
              'That the patient has diabetes',
              'That the ulcer is infected',
              'That the wound has been swabbed',
              'That there is no significant arterial disease, because compression can cut off a poor blood supply',
            ],
            3,
            'Compression helps venous ulcers but can cause tissue loss when arterial supply is poor, so arterial assessment comes first.',
            ['cond.leg-ulcers', 'proc.wound-assessment'], [OPENSTAX]),
          check(`${COMMON}.leg-ulcers-and-diabetic-foot`, 3, 'Ulcers', 'decision', 2,
            'A person with diabetes and reduced foot sensation has a painless ulcer under the ball of the foot surrounded by callus. Which treatment principle matters most for healing?',
            [
              'Taking pressure off the ulcer (offloading), alongside managing infection and circulation',
              'Keeping the person walking more to improve circulation',
              'Applying compression bandaging',
              'Leaving the callus untouched to protect the wound',
            ],
            0,
            'Neuropathic plantar ulcers are driven by repeated pressure; offloading is central, with infection control, revascularization where needed and glucose control.',
            ['cond.diabetic-foot-ulcer', 'cond.peripheral-neuropathy', 'proc.diabetic-foot-examination'], [FOOT]),
        ],
        summary: [
          'Venous ulcers: inner ankle, shallow, wet, swollen leg. Arterial ulcers: distal, punched out, painful, cold foot.',
          'Check arterial supply before compression.',
          'Diabetic foot ulcers come from neuropathy, pressure and poor circulation; offload, treat infection, restore flow, and act fast on red flags.',
        ],
      },

      // 6 ─ moles, sun damage and skin cancer
      {
        id: `${COMMON}.moles-and-skin-cancer`,
        title: 'Moles, sun damage and skin cancer',
        objectives: [
          'Use the ABCDE features and the "ugly duckling" sign to judge a pigmented lesion.',
          'Compare melanoma, basal cell carcinoma and cutaneous squamous cell carcinoma.',
          'Describe prevention and when a lesion needs referral or biopsy.',
        ],
        minutes: 11,
        sections: [
          {
            title: 'Why it is worth looking',
            body: [
              'Skin cancers are among the most common cancers, and most are linked to ultraviolet exposure ([[phys.melanin-and-uv-protection]]). Because they are visible, many can be found early by patients and clinicians who know what to look for.',
            ],
          },
          {
            title: 'A changing mole',
            body: [
              'Most moles are harmless clusters of [[anat.melanocytes|melanocytes]]. The ABCDE features help pick out a [[find.changing-mole|mole that needs review]]: Asymmetry, Border irregular, Color uneven (several shades), Diameter larger than about 6 mm, and Evolving (changing in size, shape, color, or new bleeding or itch).',
              'Evolution is the most important feature; small melanomas exist. The "ugly duckling" sign, a mole that looks different from the person\'s other moles, also prompts review.',
              'In people with darker skin, melanoma is less common but is more often found on the palms, soles and under the nails, and is often diagnosed later. A new dark streak in a nail deserves review.',
            ],
          },
          {
            title: 'Three common cancers',
            body: [
              '[[cond.melanoma|Melanoma]] arises from melanocytes. It can spread early, and the outlook depends mainly on how deep it has grown, so early removal matters.',
              '[[cond.basal-cell-carcinoma|Basal cell carcinoma]] is the most common skin cancer: a pearly, shiny bump with small surface vessels and a rolled edge, sometimes with a central ulcer, usually on the face. It grows slowly and rarely spreads, but can destroy nearby tissue.',
              '[[cond.squamous-cell-carcinoma-skin|Cutaneous squamous cell carcinoma]] arises from keratinocytes: a scaly, crusted or tender lump or a sore that does not heal, on sun-exposed skin. It can spread, and the risk is higher in people who are immunosuppressed, such as organ transplant recipients. Rough scaly patches from sun damage (actinic keratoses) can be precursors.',
            ],
          },
          {
            title: 'Prevention, referral and biopsy',
            body: [
              'Shade, clothing, hats and broad-spectrum [[drug.sunscreen|sunscreen]], and avoiding sunburn ([[cond.sunburn]]) and indoor tanning, reduce risk.',
              'Teach skin self-examination, and include the whole skin in clinical examinations ([[proc.skin-examination]]).',
              'A suspicious lesion is referred according to local pathways. Diagnosis is by [[proc.skin-biopsy|biopsy]]; for a suspected melanoma, removal of the whole lesion with a narrow margin is usually preferred so the full depth can be measured.',
              'Misconception: "a mole that does not hurt is fine." Most early skin cancers are painless.',
            ],
          },
        ],
        activity: {
          id: 'tool.skin-lesion-describer',
          prompt:
            'In explore mode, review nodule, plaque, crust and ulcer. Then practice writing a one-sentence description of a lesion that includes size, color, surface change and how it has changed over time.',
        },
        checks: [
          check(`${COMMON}.moles-and-skin-cancer`, 1, 'Skin cancer', 'recall', 1,
            'In the ABCDE features of a mole, which one is generally considered the most important warning sign?',
            ['Evolving: change in size, shape, color or new symptoms', 'Asymmetry', 'Border', 'Diameter'],
            0,
            'Change over time is the strongest single warning feature, and small melanomas exist, so a lesion below 6 mm that is changing still needs review.',
            ['find.changing-mole', 'cond.melanoma'], [MELANOMA]),
          check(`${COMMON}.moles-and-skin-cancer`, 2, 'Skin cancer', 'interpretation', 2,
            'A pearly, shiny bump with small visible vessels and a rolled edge has grown slowly on the side of the nose. What is it most likely to be?',
            ['Melanoma', 'Cutaneous squamous cell carcinoma', 'Basal cell carcinoma', 'A sebaceous gland cyst'],
            2,
            'Pearly appearance, surface vessels and a rolled edge on sun-exposed facial skin are typical of basal cell carcinoma. Biopsy confirms it.',
            ['cond.basal-cell-carcinoma', 'proc.skin-biopsy'], [OPENSTAX]),
          check(`${COMMON}.moles-and-skin-cancer`, 3, 'Skin cancer', 'safety', 2,
            'A kidney transplant recipient has a tender, crusted lump on the back of the hand that has grown over two months. What is the most appropriate response?',
            [
              'Reassure that skin cancer is rare after transplant',
              'Apply an antifungal and review in six months',
              'Treat it as a wart without examination',
              'Arrange prompt assessment for possible cutaneous squamous cell carcinoma, which is more common with immunosuppression',
            ],
            3,
            'Immunosuppression raises the risk of cutaneous squamous cell carcinoma, which can spread; a growing, tender, crusted lump needs prompt review and usually a biopsy.',
            ['cond.squamous-cell-carcinoma-skin', 'proc.kidney-transplant', 'proc.skin-biopsy'], [OPENSTAX]),
        ],
        summary: [
          'ABCDE and the "ugly duckling" sign flag moles for review; evolution matters most.',
          'Melanoma can spread early; basal cell carcinoma is common and locally destructive; squamous cell carcinoma can spread, more so with immunosuppression.',
          'Sun protection, whole-skin examination and early biopsy of suspicious lesions.',
        ],
      },
    ],
  },
];

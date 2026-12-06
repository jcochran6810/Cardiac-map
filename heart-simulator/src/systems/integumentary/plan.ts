import type { ModulePlan } from '@/platform/modules/types';

/**
 * The planned content of the integumentary module: canonical ids only, no content. Every id is unique across the platform
 * and each concept has exactly one owner (see docs/full-body/AUTHORING_GUIDE.md §1.8).
 */
export const PLAN: ModulePlan = {
  system: 'integumentary',
  articles: [
    // anatomy — Layers
    { id: 'anat.skin-overview', title: 'Skin: layers and regional differences', kind: 'anatomy', group: 'Layers' },
    { id: 'anat.epidermis', title: 'Epidermis', kind: 'anatomy', group: 'Layers' },
    { id: 'anat.dermal-epidermal-junction', title: 'Dermal–epidermal junction', kind: 'anatomy', group: 'Layers' },
    { id: 'anat.dermis', title: 'Dermis', kind: 'anatomy', group: 'Layers' },
    { id: 'anat.hypodermis', title: 'Subcutaneous tissue (hypodermis)', kind: 'anatomy', group: 'Layers' },
    { id: 'anat.skin-tension-lines', title: 'Skin tension lines', kind: 'anatomy', group: 'Layers' },
    // anatomy — Appendages
    { id: 'anat.hair-follicles', title: 'Hair and hair follicles', kind: 'anatomy', group: 'Appendages' },
    { id: 'anat.nails', title: 'Nails', kind: 'anatomy', group: 'Appendages' },
    { id: 'anat.sweat-glands', title: 'Sweat glands', kind: 'anatomy', group: 'Appendages' },
    { id: 'anat.sebaceous-glands', title: 'Sebaceous glands', kind: 'anatomy', group: 'Appendages' },
    // anatomy — Cells, vessels and nerves
    { id: 'anat.melanocytes', title: 'Melanocytes and skin pigment', kind: 'anatomy', group: 'Cells, vessels and nerves' },
    { id: 'anat.skin-blood-supply', title: 'Skin blood vessels and lymphatics', kind: 'anatomy', group: 'Cells, vessels and nerves' },
    { id: 'anat.cutaneous-receptors', title: 'Cutaneous sensory receptors', kind: 'anatomy', group: 'Cells, vessels and nerves' },
    // physiology — Barrier and renewal
    { id: 'phys.skin-barrier', title: 'The skin barrier', kind: 'physiology', group: 'Barrier and renewal' },
    { id: 'phys.epidermal-turnover', title: 'Epidermal turnover', kind: 'physiology', group: 'Barrier and renewal' },
    { id: 'phys.skin-microbiome', title: 'Skin microbiome', kind: 'physiology', group: 'Barrier and renewal' },
    { id: 'phys.melanin-and-uv-protection', title: 'Melanin and protection from ultraviolet light', kind: 'physiology', group: 'Barrier and renewal' },
    { id: 'phys.vitamin-d-synthesis', title: 'Vitamin D synthesis in skin', kind: 'physiology', group: 'Barrier and renewal' },
    { id: 'phys.skin-aging', title: 'Skin aging', kind: 'physiology', group: 'Barrier and renewal' },
    // physiology — Temperature and sensation
    { id: 'phys.thermoregulation', title: 'Thermoregulation', kind: 'physiology', group: 'Temperature and sensation' },
    { id: 'phys.sweating', title: 'Sweating and evaporative heat loss', kind: 'physiology', group: 'Temperature and sensation' },
    { id: 'phys.cutaneous-blood-flow', title: 'Skin blood flow', kind: 'physiology', group: 'Temperature and sensation' },
    { id: 'phys.cutaneous-sensation', title: 'Touch, temperature and pain sensation in skin', kind: 'physiology', group: 'Temperature and sensation' },
    // physiology — Injury and healing
    { id: 'phys.wound-healing', title: 'Phases of wound healing', kind: 'physiology', group: 'Injury and healing' },
    { id: 'phys.scar-formation', title: 'Scar formation and remodeling', kind: 'physiology', group: 'Injury and healing' },
    { id: 'phys.burn-response', title: 'Burn injury zones and the body\'s response', kind: 'physiology', group: 'Injury and healing' },
    // finding — Describing skin
    { id: 'find.rash-morphology', title: 'Describing a rash: primary and secondary lesions', kind: 'finding', group: 'Describing skin' },
    { id: 'find.skin-tone-assessment', title: 'Assessing color change across skin tones', kind: 'finding', group: 'Describing skin' },
    { id: 'find.erythema', title: 'Erythema', kind: 'finding', group: 'Describing skin' },
    { id: 'find.urticaria', title: 'Hives (urticaria)', kind: 'finding', group: 'Describing skin' },
    { id: 'find.blisters', title: 'Blisters and bullae', kind: 'finding', group: 'Describing skin' },
    { id: 'find.pruritus', title: 'Itch (pruritus)', kind: 'finding', group: 'Describing skin' },
    // finding — Perfusion and sweating
    { id: 'find.mottling', title: 'Mottled skin', kind: 'finding', group: 'Perfusion and sweating' },
    { id: 'find.diaphoresis', title: 'Diaphoresis', kind: 'finding', group: 'Perfusion and sweating' },
    // finding — Wounds and tissue loss
    { id: 'find.skin-ulcer', title: 'Skin ulcer', kind: 'finding', group: 'Wounds and tissue loss' },
    { id: 'find.skin-necrosis-and-eschar', title: 'Skin necrosis and eschar', kind: 'finding', group: 'Wounds and tissue loss' },
    { id: 'find.wound-infection-signs', title: 'Signs of wound infection', kind: 'finding', group: 'Wounds and tissue loss' },
    { id: 'find.soft-tissue-crepitus', title: 'Soft-tissue crepitus', kind: 'finding', group: 'Wounds and tissue loss' },
    // finding — Hair, nails and moles
    { id: 'find.changing-mole', title: 'A changing mole (ABCDE features)', kind: 'finding', group: 'Hair, nails and moles' },
    { id: 'find.nail-changes', title: 'Nail changes', kind: 'finding', group: 'Hair, nails and moles' },
    { id: 'find.hair-loss', title: 'Hair loss', kind: 'finding', group: 'Hair, nails and moles' },
    // condition — Burns and environmental injury
    { id: 'cond.thermal-burns', title: 'Thermal burns', kind: 'condition', group: 'Burns and environmental injury' },
    { id: 'cond.chemical-burns', title: 'Chemical burns', kind: 'condition', group: 'Burns and environmental injury' },
    { id: 'cond.electrical-injury', title: 'Electrical injury', kind: 'condition', group: 'Burns and environmental injury' },
    { id: 'cond.sunburn', title: 'Sunburn', kind: 'condition', group: 'Burns and environmental injury' },
    { id: 'cond.frostbite', title: 'Frostbite', kind: 'condition', group: 'Burns and environmental injury' },
    { id: 'cond.hypothermia', title: 'Hypothermia', kind: 'condition', group: 'Burns and environmental injury' },
    { id: 'cond.heat-illness', title: 'Heat exhaustion and heat stroke', kind: 'condition', group: 'Burns and environmental injury' },
    // condition — Skin and soft-tissue infection
    { id: 'cond.cellulitis', title: 'Cellulitis and erysipelas', kind: 'condition', group: 'Skin and soft-tissue infection' },
    { id: 'cond.skin-abscess', title: 'Skin abscess', kind: 'condition', group: 'Skin and soft-tissue infection' },
    { id: 'cond.impetigo', title: 'Impetigo', kind: 'condition', group: 'Skin and soft-tissue infection' },
    { id: 'cond.necrotizing-soft-tissue-infection', title: 'Necrotizing soft-tissue infection', kind: 'condition', group: 'Skin and soft-tissue infection' },
    { id: 'cond.shingles', title: 'Shingles (herpes zoster)', kind: 'condition', group: 'Skin and soft-tissue infection' },
    { id: 'cond.fungal-skin-infections', title: 'Fungal skin infections', kind: 'condition', group: 'Skin and soft-tissue infection' },
    { id: 'cond.scabies', title: 'Scabies', kind: 'condition', group: 'Skin and soft-tissue infection' },
    // condition — Wounds
    { id: 'cond.lacerations', title: 'Lacerations and abrasions', kind: 'condition', group: 'Wounds' },
    { id: 'cond.bite-wounds', title: 'Bite wounds', kind: 'condition', group: 'Wounds' },
    { id: 'cond.pressure-injury', title: 'Pressure injury', kind: 'condition', group: 'Wounds' },
    { id: 'cond.leg-ulcers', title: 'Venous and arterial leg ulcers', kind: 'condition', group: 'Wounds' },
    { id: 'cond.diabetic-foot-ulcer', title: 'Diabetic foot ulcer', kind: 'condition', group: 'Wounds' },
    // condition — Inflammatory skin disease
    { id: 'cond.atopic-dermatitis', title: 'Atopic dermatitis (eczema)', kind: 'condition', group: 'Inflammatory skin disease' },
    { id: 'cond.contact-dermatitis', title: 'Contact dermatitis', kind: 'condition', group: 'Inflammatory skin disease' },
    { id: 'cond.psoriasis', title: 'Psoriasis', kind: 'condition', group: 'Inflammatory skin disease' },
    { id: 'cond.acne', title: 'Acne', kind: 'condition', group: 'Inflammatory skin disease' },
    // condition — Drug reactions
    { id: 'cond.drug-eruption', title: 'Drug rash (exanthematous drug eruption)', kind: 'condition', group: 'Drug reactions' },
    { id: 'cond.stevens-johnson-syndrome', title: 'Stevens–Johnson syndrome and toxic epidermal necrolysis', kind: 'condition', group: 'Drug reactions' },
    // condition — Skin cancer
    { id: 'cond.melanoma', title: 'Melanoma', kind: 'condition', group: 'Skin cancer' },
    { id: 'cond.basal-cell-carcinoma', title: 'Basal cell carcinoma', kind: 'condition', group: 'Skin cancer' },
    { id: 'cond.squamous-cell-carcinoma-skin', title: 'Cutaneous squamous cell carcinoma', kind: 'condition', group: 'Skin cancer' },
    // procedure — Examination
    { id: 'proc.skin-examination', title: 'Skin examination', kind: 'procedure', group: 'Examination' },
    { id: 'proc.capillary-refill-test', title: 'Capillary refill test', kind: 'procedure', group: 'Examination' },
    { id: 'proc.skin-biopsy', title: 'Skin biopsy', kind: 'procedure', group: 'Examination' },
    // procedure — Burn care
    { id: 'proc.burn-assessment', title: 'Burn depth and surface-area assessment', kind: 'procedure', group: 'Burn care' },
    { id: 'proc.burn-fluid-resuscitation', title: 'Burn fluid resuscitation', kind: 'procedure', group: 'Burn care' },
    { id: 'proc.burn-dressing', title: 'Burn first aid and dressings', kind: 'procedure', group: 'Burn care' },
    { id: 'proc.escharotomy', title: 'Escharotomy', kind: 'procedure', group: 'Burn care' },
    { id: 'proc.skin-grafting', title: 'Skin grafting', kind: 'procedure', group: 'Burn care' },
    // procedure — Wound care
    { id: 'proc.wound-assessment', title: 'Wound assessment', kind: 'procedure', group: 'Wound care' },
    { id: 'proc.wound-irrigation', title: 'Wound cleaning and irrigation', kind: 'procedure', group: 'Wound care' },
    { id: 'proc.wound-closure', title: 'Wound closure (sutures, staples, adhesive)', kind: 'procedure', group: 'Wound care' },
    { id: 'proc.wound-dressing', title: 'Wound dressings', kind: 'procedure', group: 'Wound care' },
    { id: 'proc.debridement', title: 'Wound debridement', kind: 'procedure', group: 'Wound care' },
    { id: 'proc.negative-pressure-wound-therapy', title: 'Negative-pressure wound therapy', kind: 'procedure', group: 'Wound care' },
    { id: 'proc.incision-and-drainage', title: 'Incision and drainage', kind: 'procedure', group: 'Wound care' },
    // procedure — Prevention and temperature
    { id: 'proc.pressure-injury-prevention', title: 'Pressure injury risk assessment and prevention', kind: 'procedure', group: 'Prevention and temperature' },
    { id: 'proc.rewarming', title: 'Rewarming in hypothermia', kind: 'procedure', group: 'Prevention and temperature' },
    // device — Equipment
    { id: 'dev.pressure-redistribution-surfaces', title: 'Pressure-redistributing mattresses and cushions', kind: 'device', group: 'Equipment' },
    // drug — Topical treatments
    { id: 'drug.topical-corticosteroids', title: 'Topical corticosteroids', kind: 'drug', group: 'Topical treatments' },
    { id: 'drug.topical-antimicrobials', title: 'Topical antimicrobials', kind: 'drug', group: 'Topical treatments' },
    { id: 'drug.emollients', title: 'Emollients', kind: 'drug', group: 'Topical treatments' },
    { id: 'drug.retinoids', title: 'Retinoids', kind: 'drug', group: 'Topical treatments' },
    { id: 'drug.sunscreen', title: 'Sunscreen', kind: 'drug', group: 'Topical treatments' },
    // drug — Anti-infectives
    { id: 'drug.antibiotics-skin-soft-tissue', title: 'Antibiotics for skin and soft-tissue infection', kind: 'drug', group: 'Anti-infectives' },
    { id: 'drug.antifungals', title: 'Antifungal drugs', kind: 'drug', group: 'Anti-infectives' },
    { id: 'drug.antivirals-herpes', title: 'Antiviral drugs for herpes viruses', kind: 'drug', group: 'Anti-infectives' },
    // drug — Anesthesia
    { id: 'drug.local-anesthetics', title: 'Local anesthetics', kind: 'drug', group: 'Anesthesia' },
  ],
  tools: [
    {
      id: 'tool.burn-surface-area-trainer',
      title: 'Burn surface-area trainer',
      summary: 'Paint a burn onto a body chart and estimate the percentage of body surface involved and its depth.',
      aliases: ['rule of nines', 'TBSA', 'burn depth', 'Lund and Browder', 'palmar method'],
      brief:
        'An SVG front-and-back adult body chart divided into the rule-of-nines regions with finer sub-regions. In practice mode the learner estimates the percentage for a pre-drawn synthetic burn and the tool shows the regional breakdown; in build mode the learner taps regions to paint a burn and sees the running total. Each case also asks for depth (superficial, partial thickness, full thickness) from described appearance, sensation and capillary refill, and notes that superficial burns are not counted. The debrief explains the palmar method for patchy burns and why adult proportions do not apply to children. Area arithmetic is pure TypeScript with tests. It must not calculate fluid volumes or rates for any patient; resuscitation formulas are described only as concepts on the linked page.',
    },
    {
      id: 'tool.wound-staging-trainer',
      title: 'Wound and pressure-injury staging trainer',
      summary: 'Read a description and schematic of a wound and choose its stage and the tissue involved.',
      aliases: ['pressure ulcer', 'pressure injury stages', 'unstageable', 'deep tissue injury', 'wound bed'],
      brief:
        'Shows schematic layered SVG cross-sections of skin (epidermis, dermis, fat, muscle, bone) with a wound drawn to a given depth and bed (granulation, slough, eschar), plus a text description including site and skin-tone-aware signs. The learner assigns the pressure-injury stage (1 to 4, unstageable, deep tissue injury) or classifies a non-pressure wound, and names the deepest tissue involved. Feedback explains the defining feature of each stage, why stages are not reversed as a wound heals, and how early injury can look different on darker skin. A prevention mode asks which risk factors apply to a synthetic patient. Case data and scoring are pure TypeScript with tests; drawings are schematic, not photographs. Education only; it does not replace a validated risk tool or local wound-care policy.',
    },
    {
      id: 'tool.skin-lesion-describer',
      title: 'Skin lesion describer',
      summary: 'Learn the vocabulary of rashes by matching schematic lesions to their names, shown on several skin tones.',
      aliases: ['macule', 'papule', 'vesicle', 'plaque', 'wheal', 'rash description', 'dermatology terms'],
      brief:
        'Draws schematic primary and secondary lesions (macule, patch, papule, plaque, nodule, vesicle, bulla, pustule, wheal, scale, crust, erosion, ulcer, petechiae) as inline SVG cross-sections and surface views, with a skin-tone selector that changes how redness and pigment change appear. Explore mode defines each term with size cut-offs; quiz mode shows a lesion or a short description and asks for the term, the distribution word (localized, dermatomal, symmetrical, photodistributed) and whether it blanches. A final exercise asks the learner to assemble a one-sentence rash description. Content and scoring are pure TypeScript with tests; no photographs. It must not suggest a diagnosis from a described rash; education only.',
    },
  ],
  courses: [
    {
      id: 'integumentary.course.foundations',
      title: 'Foundations: the structure and work of the skin',
      lessons: [
        'The layers of the skin',
        'Hair, nails and glands',
        'Pigment and protection from the sun',
        'The skin barrier and its microbiome',
        'Temperature control',
        'How wounds heal',
      ],
    },
    {
      id: 'integumentary.course.assessment',
      title: 'Assessing skin and wounds',
      lessons: [
        'A head-to-toe skin examination',
        'Describing a rash',
        'Color change across skin tones',
        'Assessing a wound',
        'Assessing a burn: depth and surface area',
        'Pressure injury risk and staging',
      ],
    },
    {
      id: 'integumentary.course.common-conditions',
      title: 'Common skin conditions',
      lessons: [
        'Eczema and contact dermatitis',
        'Psoriasis and acne',
        'Cellulitis, abscess and impetigo',
        'Fungal infections, scabies and shingles',
        'Leg ulcers and the diabetic foot',
        'Moles, sun damage and skin cancer',
      ],
    },
    {
      id: 'integumentary.course.emergencies',
      title: 'Skin emergencies',
      lessons: [
        'Major burns',
        'Chemical and electrical injury',
        'Necrotizing soft-tissue infection',
        'Stevens–Johnson syndrome and toxic epidermal necrolysis',
        'Heat stroke',
        'Hypothermia and frostbite',
      ],
    },
    {
      id: 'integumentary.course.diagnostics-and-treatment',
      title: 'Skin diagnostics and treatment',
      lessons: [
        'Wound cleaning, closure and local anesthesia',
        'Dressings and negative-pressure therapy',
        'Burn first aid, dressings and fluid resuscitation concepts',
        'Topical treatments: steroids, emollients and antimicrobials',
        'Antibiotics, antifungals and antivirals for skin infection',
        'Biopsy, debridement and grafting',
      ],
    },
    {
      id: 'integumentary.course.integration',
      title: 'The skin and the rest of the body',
      lessons: [
        'The skin as a window on perfusion and shock',
        'Rashes in systemic illness',
        'Burns and the whole body: fluid, airway and infection',
        'Diabetes, vessels and the skin',
        'Immobility, nutrition and pressure injury',
        'Allergy, drugs and the skin',
      ],
    },
  ],
  cases: [
    { id: 'integumentary.case.house-fire-burns', title: 'Burns to the chest and arms from a house fire', focus: 'Stopping the burning, estimating area and depth, airway risk and early fluids.' },
    { id: 'integumentary.case.scald-first-aid', title: 'Hot-water scald in a kitchen', focus: 'Cooling, covering and deciding which burns need a burn service.' },
    { id: 'integumentary.case.chemical-splash', title: 'Alkali splash to the forearm at work', focus: 'Decontamination and prolonged irrigation before anything else.' },
    { id: 'integumentary.case.cellulitis-leg', title: 'Red, hot, swollen lower leg', focus: 'Cellulitis versus its mimics, marking the edge and when to admit.' },
    { id: 'integumentary.case.necrotizing-infection', title: 'Severe pain and a small dusky patch after a minor wound', focus: 'Pain out of proportion, rapid spread and why surgery cannot wait.' },
    { id: 'integumentary.case.pressure-injury-ward', title: 'Sacral skin damage in an immobile patient', focus: 'Staging, offloading, nutrition and prevention as a team task.' },
    { id: 'integumentary.case.heat-stroke-field', title: 'Collapse and confusion at an outdoor event in a heat wave', focus: 'Heat stroke: rapid cooling first and the organs at risk.' },
    { id: 'integumentary.case.hypothermia-found-outdoors', title: 'Older adult found cold and drowsy', focus: 'Gentle handling, rewarming methods and cardiac risk.' },
    { id: 'integumentary.case.laceration-clinic', title: 'Deep cut to the hand from a kitchen knife', focus: 'Tendon and nerve checks, irrigation, closure choices and tetanus status.' },
    { id: 'integumentary.case.drug-rash-mucosal', title: 'Widespread rash with mouth sores after a new medicine', focus: 'Recognising a severe drug reaction, stopping the drug and urgent referral.' },
  ],
};

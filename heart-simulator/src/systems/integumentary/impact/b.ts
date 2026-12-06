import type { ConditionImpactGraph, ImpactEdge, ImpactNode } from '@/platform/impact/types';

type NodeExtra = Pick<ImpactNode, 'advanced' | 'qualifiers' | 'refs' | 'sources'>;
type EdgeExtra = Pick<ImpactEdge, 'qualifiers' | 'timeScale' | 'sources'>;

/** overview node */
const o = (id: string, system: ImpactNode['system'], kind: ImpactNode['kind'], title: string, plain: string, x: NodeExtra = {}): ImpactNode =>
  ({ id, system, kind, title, plain, tier: 'overview', ...x });
/** advanced node (shown with "Show advanced mechanisms") */
const a = (id: string, system: ImpactNode['system'], kind: ImpactNode['kind'], title: string, plain: string, x: NodeExtra = {}): ImpactNode =>
  ({ id, system, kind, title, plain, tier: 'advanced', ...x });
const e = (from: string, to: string, relation: ImpactEdge['relation'], label: string, x: EdgeExtra = {}): ImpactEdge =>
  ({ from, to, relation, label, ...x });
const graph = (
  conditionId: string, sourceRefs: string[], entryNodeIds: string[], accessibleSummary: string, nodes: ImpactNode[], edges: ImpactEdge[],
  extra: Partial<ConditionImpactGraph> = {},
): ConditionImpactGraph =>
  ({ graphId: `impact.${conditionId}`, conditionId, version: 1, reviewStatus: 'draft', population: 'Adults', sourceRefs, nodes, edges, entryNodeIds, accessibleSummary, ...extra });

/** Integumentary multisystem flowcharts, part b (plan conditions 15–28) */
export const PART: ConditionImpactGraph[] = [
  // ───────────────────────── Lacerations and abrasions ─────────────────────────
  graph(
    'cond.lacerations', ['src.openstax-ap2e', 'src.openstax-microbiology', 'src.ssti-idsa-2014'], ['cut'],
    'A cut or scrape breaks the skin barrier and small blood vessels. Bleeding is stopped by platelets and clotting, and heavy bleeding from a large vessel can reduce circulating volume. A deep cut can also divide tendons or nerves beneath the skin, causing loss of movement or feeling beyond the wound. Bacteria enter through the break; dirt, dead tissue and foreign bodies help them grow, causing local infection that can spread as cellulitis. In people who are not immunized, spores of the tetanus organism can germinate in the wound and release a toxin that causes painful muscle spasms. The wound then heals through inflammation, new tissue and scar remodeling.',
    [
      o('cut', 'integumentary', 'trigger', 'Cut or scrape through the skin', 'A sharp or blunt force divides or abrades the epidermis and dermis.', { refs: ['cond.lacerations', 'anat.dermis'] }),
      o('vessel-bleed', 'hematology-labs', 'mechanism', 'Bleeding and clot formation', 'Cut vessels bleed until platelets and clotting factors seal them, the first step of healing.', { refs: ['phys.primary-hemostasis', 'phys.coagulation-cascade'] }),
      o('volume-loss', 'cardiovascular', 'complication', 'Blood loss from a cut vessel', 'A cut artery or large vein can bleed enough to lower circulating volume.', { qualifiers: ['arterial or large-vessel injury'], refs: ['proc.limb-hemorrhage-control', 'dev.tourniquet', 'cond.hemorrhagic-shock'] }),
      o('tendon-nerve', 'muscular', 'complication', 'Divided tendon under the cut', 'A deep cut, especially in the hand, can divide a tendon, so a finger cannot bend or straighten fully.', { qualifiers: ['deep wounds over tendons'], refs: ['anat.tendons', 'cond.tendon-rupture', 'anat.muscles-of-forearm-and-hand'] }),
      o('nerve-cut', 'nervous', 'complication', 'Cut nerve: numbness beyond the wound', 'A divided sensory or motor nerve causes loss of feeling or weakness beyond the wound.', { qualifiers: ['deep wounds along nerve paths'], refs: ['anat.peripheral-nerves', 'proc.limb-neurovascular-assessment', 'find.distal-neurovascular-compromise'] }),
      o('bacteria-enter', 'lymphatic-immune', 'mechanism', 'Bacteria enter through the break', 'Skin and environmental bacteria enter the wound; debris and dead tissue help them multiply.', { refs: ['phys.skin-barrier', 'proc.wound-irrigation'] }),
      o('wound-infection', 'integumentary', 'complication', 'Infected cut', 'Pain, redness, swelling and pus appear from the second day or later; infection can spread as cellulitis.', { refs: ['find.wound-infection-signs', 'cond.cellulitis', 'drug.antibiotics-skin-soft-tissue'] }),
      o('tetanus-toxin', 'nervous', 'complication', 'Tetanus toxin from a contaminated cut', 'In people not immunized, tetanus spores germinate in the wound and the toxin blocks inhibitory nerves, causing spasms.', { qualifiers: ['incomplete tetanus immunization'], refs: ['cond.tetanus', 'proc.vaccination', 'drug.vaccines'] }),
      a('healing-phases', 'integumentary', 'mechanism', 'Granulation, new epidermis and scar', 'New tissue fills the gap, epidermis covers it and collagen remodels for months.', { refs: ['phys.wound-healing', 'phys.scar-formation', 'proc.wound-closure'] }),
    ],
    [
      e('cut', 'vessel-bleed', 'causes', 'opens small vessels', { timeScale: 'seconds' }),
      e('cut', 'volume-loss', 'conditional', 'opens a large vessel', { qualifiers: ['arterial or large-vein injury'], timeScale: 'minutes' }),
      e('cut', 'tendon-nerve', 'conditional', 'divides a tendon', { qualifiers: ['deep cut over a tendon'] }),
      e('cut', 'nerve-cut', 'conditional', 'divides a nerve', { qualifiers: ['deep cut along a nerve path'] }),
      e('cut', 'bacteria-enter', 'causes', 'breaches the skin barrier'),
      e('bacteria-enter', 'wound-infection', 'contributes', 'multiply in debris and dead tissue', { timeScale: 'days' }),
      e('bacteria-enter', 'tetanus-toxin', 'conditional', 'tetanus spores germinate', { qualifiers: ['not fully immunized', 'contaminated wound'], timeScale: 'days' }),
      e('vessel-bleed', 'healing-phases', 'causes', 'clot starts the healing cascade', { timeScale: 'weeks' }),
    ],
  ),

  // ───────────────────────── Bite wounds ─────────────────────────
  graph(
    'cond.bite-wounds', ['src.ssti-idsa-2014', 'src.openstax-microbiology', 'src.asplenia-nejm-2014'], ['bite'],
    'An animal or human bite punctures and crushes tissue and injects mouth bacteria. Crushed tissue has a poor blood supply, so infection develops within a day or two. Small deep punctures, typical of cat bites and the clenched-fist injury, can carry bacteria into tendon sheaths and joints, causing tendon-sheath infection, septic arthritis or bone infection. Infection can spread along lymphatics and into the blood. In people without a working spleen or with liver disease, some animal-mouth bacteria can cause overwhelming sepsis. A bite is also a route for tetanus in people not immunized and, from some animals, for the rabies virus, which travels along nerves to the brain; prompt post-exposure prophylaxis prevents it.',
    [
      o('bite', 'integumentary', 'trigger', 'Teeth puncture and crush the skin', 'A dog, cat or human bite tears or punctures skin and crushes the tissue beneath.', { refs: ['cond.bite-wounds'] }),
      o('oral-flora', 'lymphatic-immune', 'mechanism', 'Mouth bacteria injected deep', 'Mixed mouth bacteria are inoculated into crushed tissue with poor blood supply.', { refs: ['proc.wound-irrigation', 'proc.debridement'] }),
      o('bite-infection', 'integumentary', 'complication', 'Infected bite within one to two days', 'Pain, redness, swelling and discharge develop quickly; lymphatic streaks and swollen nodes may follow.', { refs: ['find.wound-infection-signs', 'cond.cellulitis', 'cond.lymphadenitis', 'drug.antibiotics-skin-soft-tissue'] }),
      o('joint-tendon', 'skeletal', 'complication', 'Joint or tendon-sheath infection', 'Punctures over a joint or tendon seed bacteria inside it, causing septic arthritis, tendon-sheath infection or osteomyelitis.', { qualifiers: ['cat bites', 'clenched-fist injuries', 'hand bites'], refs: ['cond.septic-arthritis', 'cond.osteomyelitis', 'proc.skeletal-radiography'] }),
      o('bite-sepsis', 'lymphatic-immune', 'complication', 'Overwhelming infection without a spleen', 'Some animal-mouth bacteria can cause rapid sepsis in people with asplenia, liver disease or immunosuppression.', { qualifiers: ['asplenia', 'alcohol-related liver disease', 'immunosuppression'], refs: ['cond.sepsis', 'cond.asplenia', 'cond.septic-shock'] }),
      o('rabies-route', 'nervous', 'complication', 'Rabies virus travels along nerves', 'From an infected animal, the virus moves along peripheral nerves to the brain; once symptoms start it is almost always fatal.', { qualifiers: ['bites from rabies-risk animals', 'no post-exposure prophylaxis'], refs: ['proc.post-exposure-prophylaxis', 'cond.encephalitis', 'anat.peripheral-nerves'] }),
      a('bite-tetanus', 'nervous', 'complication', 'Tetanus from a bite wound', 'Bites are tetanus-prone wounds; toxin causes muscle spasms in people not immunized.', { qualifiers: ['incomplete immunization'], refs: ['cond.tetanus', 'proc.vaccination'] }),
      a('hand-stiffness', 'muscular', 'complication', 'Lasting hand stiffness', 'Missed joint or tendon infection scars the gliding tissues of the hand, leaving stiffness and weakness.', { qualifiers: ['delayed treatment of deep hand infection'], refs: ['anat.muscles-of-forearm-and-hand', 'anat.tendons'] }),
    ],
    [
      e('bite', 'oral-flora', 'causes', 'inoculates mouth bacteria', { timeScale: 'seconds' }),
      e('oral-flora', 'bite-infection', 'contributes', 'multiply in crushed tissue', { timeScale: 'days' }),
      e('oral-flora', 'joint-tendon', 'conditional', 'seeds joint or tendon sheath', { qualifiers: ['deep puncture over a joint or tendon'] }),
      e('bite-infection', 'bite-sepsis', 'conditional', 'spreads into the bloodstream', { qualifiers: ['asplenia, liver disease or immunosuppression'], timeScale: 'hours' }),
      e('bite', 'rabies-route', 'conditional', 'transmits virus in saliva', { qualifiers: ['rabies-risk animal', 'no prophylaxis'], timeScale: 'weeks' }),
      e('oral-flora', 'bite-tetanus', 'conditional', 'tetanus spores germinate', { qualifiers: ['not fully immunized'] }),
      e('joint-tendon', 'hand-stiffness', 'conditional', 'scars gliding structures', { qualifiers: ['missed or delayed treatment'], timeScale: 'weeks' }),
    ],
  ),

  // ───────────────────────── Pressure injury ─────────────────────────
  graph(
    'cond.pressure-injury', ['src.pressure-injury-staging-2016', 'src.pressure-injury-guideline-2019', 'src.openstax-ap2e'], ['immobility'],
    'Pressure injury begins when a person cannot move or feel enough to shift weight, because of weakness, sedation, spinal cord injury or neuropathy. Sustained pressure and shear over a bony point close small vessels, and muscle and fat near the bone become ischemic first; damage then reaches the skin, which can open into a deep wound. Moisture, poor nutrition and poor perfusion add to the injury and slow healing. Open wounds lose fluid and protein, which worsens malnutrition. Deep wounds can become infected and reach bone, causing osteomyelitis, and infection can spread to cause sepsis. In people with high spinal cord injury, a pressure injury below the level of injury can trigger autonomic dysreflexia with a dangerous rise in blood pressure.',
    [
      o('immobility', 'nervous', 'trigger', 'Cannot move or feel to shift weight', 'Sedation, weakness, spinal cord injury or neuropathy removes the discomfort and movement that normally relieve pressure.', { refs: ['cond.spinal-cord-injury', 'cond.peripheral-neuropathy', 'phys.cutaneous-sensation'] }),
      o('pressure-shear', 'integumentary', 'mechanism', 'Sustained pressure and shear over bone', 'Tissue is squeezed between bone and a surface or device, and shear distorts deep vessels.', { refs: ['cond.pressure-injury', 'dev.pressure-redistribution-surfaces', 'proc.pressure-injury-prevention'] }),
      o('deep-ischemia', 'muscular', 'mechanism', 'Muscle and fat die first near the bone', 'Deep tissues are more sensitive to pressure than skin, so injury can start deep and surface days later.', { advanced: 'Reperfusion after pressure relief adds oxidative injury; this explains deep tissue injury evolving over days.', refs: ['anat.hypodermis', 'anat.skin-blood-supply'] }),
      o('open-wound', 'integumentary', 'finding', 'Stage 1 to 4 or unstageable wound', 'Skin redness progresses to partial- or full-thickness loss, sometimes covered by slough or eschar.', { refs: ['find.skin-ulcer', 'find.skin-necrosis-and-eschar', 'tool.wound-staging-trainer'] }),
      o('malnutrition', 'digestive', 'mechanism', 'Protein-energy deficit slows healing', 'Poor intake plus protein loss from an exudating wound slows repair and thins tissue over bones.', { refs: ['phys.nutrition-and-energy-balance', 'lab.albumin', 'proc.enteral-nutrition'] }),
      o('bone-infection', 'skeletal', 'complication', 'Osteomyelitis beneath a deep wound', 'Bacteria in a stage 4 wound can invade the bone beneath, often the sacrum or heel.', { qualifiers: ['stage 4 wounds', 'exposed or palpable bone'], refs: ['cond.osteomyelitis', 'lab.crp', 'lab.esr'] }),
      o('wound-sepsis', 'lymphatic-immune', 'complication', 'Sepsis from an infected pressure wound', 'Infection spreading from the wound can cause sepsis, a common hidden source in frail, immobile patients.', { qualifiers: ['infected deep wounds'], refs: ['cond.sepsis', 'lab.blood-culture', 'proc.source-control'] }),
      a('dysreflexia', 'cardiovascular', 'complication', 'Blood pressure surge from a pressure sore', 'Painful stimuli below a high spinal cord injury trigger an uncontrolled sympathetic surge with severe hypertension.', { qualifiers: ['spinal cord injury at or above about T6'], refs: ['cond.autonomic-dysreflexia'] }),
    ],
    [
      e('immobility', 'pressure-shear', 'causes', 'leaves pressure unrelieved', { timeScale: 'hours' }),
      e('pressure-shear', 'deep-ischemia', 'causes', 'closes small vessels'),
      e('deep-ischemia', 'open-wound', 'causes', 'necrosis reaches the surface', { timeScale: 'days' }),
      e('malnutrition', 'open-wound', 'contributes', 'slows repair of'),
      e('open-wound', 'malnutrition', 'contributes', 'protein lost in exudate worsens'),
      e('open-wound', 'bone-infection', 'conditional', 'bacteria invade bone', { qualifiers: ['deep stage 4 wound'], timeScale: 'weeks' }),
      e('open-wound', 'wound-sepsis', 'conditional', 'infection spreads systemically', { qualifiers: ['infected wound'] }),
      e('open-wound', 'dysreflexia', 'conditional', 'painful stimulus triggers', { qualifiers: ['high spinal cord injury'], timeScale: 'minutes' }),
    ],
  ),
  // ───────────────────────── Venous and arterial leg ulcers ─────────────────────────
  graph(
    'cond.leg-ulcers', ['src.openstax-ap2e', 'src.ssti-idsa-2014', 'src.lymphedema-isl-2020'], ['venous-hypertension', 'arterial-narrowing'],
    'Leg ulcers start from one of two vascular problems. In venous disease, faulty valves or past deep vein thrombosis keep pressure high in the leg veins; fluid and protein leak into the tissues, causing swelling, inflammation and fragile skin that breaks down above the ankle. Swelling overloads the lymphatics and can cause secondary lymphedema. In arterial disease, atherosclerosis narrows the leg arteries, so minor injuries on the foot or shin cannot heal and become deep, painful ulcers; severe narrowing threatens the limb. Either type of ulcer can become infected and spread as cellulitis. A long-standing ulcer rarely turns into a skin cancer. Chronic pain and poor mobility weaken the calf muscle pump, which worsens venous pressure further.',
    [
      o('venous-hypertension', 'cardiovascular', 'trigger', 'High pressure in the leg veins', 'Faulty vein valves or damage from past deep vein thrombosis keep pressure high when standing.', { refs: ['cond.deep-vein-thrombosis', 'proc.dvt-ultrasound'] }),
      o('arterial-narrowing', 'cardiovascular', 'trigger', 'Narrowed leg arteries', 'Atherosclerosis reduces blood flow to the lower leg and foot, worse with smoking and diabetes.', { refs: ['peripheral-angiography', 'peripheral-intervention', 'atorvastatin'] }),
      o('leak-edema', 'integumentary', 'mechanism', 'Fluid and protein leak into the skin', 'Raised capillary pressure pushes fluid, protein and red cells out, causing swelling, brown staining and inflamed, fragile skin.', { refs: ['find.edema', 'phys.body-fluid-compartments'] }),
      o('venous-ulcer', 'integumentary', 'finding', 'Shallow ulcer above the inner ankle', 'A moist, shallow, irregular ulcer forms in the gaiter area and heals slowly while edema persists.', { refs: ['cond.leg-ulcers', 'find.skin-ulcer', 'proc.wound-dressing'] }),
      o('arterial-ulcer', 'integumentary', 'finding', 'Deep punched-out ulcer on foot or shin', 'Minor injuries cannot heal with low blood flow, so they deepen into painful ulcers with a pale base.', { refs: ['proc.capillary-refill-test', 'find.skin-necrosis-and-eschar'] }),
      o('limb-threat', 'cardiovascular', 'complication', 'Critical limb ischemia', 'Severe narrowing causes rest pain, tissue loss and gangrene, threatening the limb.', { qualifiers: ['severe arterial disease'], refs: ['peripheral-intervention'] }),
      o('lymph-overload', 'lymphatic-immune', 'complication', 'Secondary lymphedema of the leg', 'Long-standing edema overloads and damages lymphatics, so swelling becomes harder to clear.', { qualifiers: ['chronic venous disease'], refs: ['cond.lymphedema', 'proc.lymphedema-compression-therapy', 'phys.lymph-flow'] }),
      o('ulcer-cellulitis', 'lymphatic-immune', 'complication', 'Infected ulcer and spreading cellulitis', 'Bacteria invade the ulcer bed and surrounding skin, causing increasing pain, redness and exudate.', { refs: ['cond.cellulitis', 'find.wound-infection-signs', 'drug.antibiotics-skin-soft-tissue'] }),
      a('calf-pump', 'muscular', 'mechanism', 'Weak calf muscle pump', 'Pain, stiff ankles and immobility reduce calf muscle contraction, which normally empties the leg veins.', { refs: ['anat.muscles-of-leg-and-foot'] }),
      a('marjolin', 'integumentary', 'complication', 'Cancer arising in an old ulcer', 'A very long-standing ulcer rarely develops a squamous cell carcinoma at its edge.', { qualifiers: ['uncommon', 'non-healing atypical ulcers'], refs: ['cond.squamous-cell-carcinoma-skin', 'proc.skin-biopsy'] }),
    ],
    [
      e('venous-hypertension', 'leak-edema', 'causes', 'raises capillary pressure', { timeScale: 'chronic' }),
      e('leak-edema', 'venous-ulcer', 'causes', 'breaks down fragile skin', { timeScale: 'weeks' }),
      e('leak-edema', 'lymph-overload', 'conditional', 'overloads lymphatics', { qualifiers: ['long-standing edema'], timeScale: 'chronic' }),
      e('arterial-narrowing', 'arterial-ulcer', 'causes', 'prevents healing of minor wounds'),
      e('arterial-narrowing', 'limb-threat', 'conditional', 'starves tissue of oxygen', { qualifiers: ['severe narrowing'] }),
      e('venous-ulcer', 'ulcer-cellulitis', 'conditional', 'admits bacteria', { qualifiers: ['clinical infection'] }),
      e('arterial-ulcer', 'ulcer-cellulitis', 'conditional', 'admits bacteria', { qualifiers: ['clinical infection'] }),
      e('venous-ulcer', 'calf-pump', 'contributes', 'pain and immobility weaken'),
      e('calf-pump', 'venous-hypertension', 'contributes', 'fails to empty veins, worsening'),
      e('venous-ulcer', 'marjolin', 'conditional', 'chronic inflammation transforms', { qualifiers: ['very long-standing ulcer', 'rare'], timeScale: 'chronic' }),
    ],
  ),

  // ───────────────────────── Diabetic foot ulcer ─────────────────────────
  graph(
    'cond.diabetic-foot-ulcer', ['src.diabetic-foot-iwgdf-2023', 'src.ada-standards', 'src.ssti-idsa-2014'], ['hyperglycemia'],
    'Years of high blood glucose damage the peripheral nerves and arteries. Sensory neuropathy removes pain as a warning, motor neuropathy deforms the foot and autonomic neuropathy dries the skin, so repeated pressure on an insensate foot builds callus that breaks down into an ulcer. Narrowed arteries slow healing. High glucose impairs white cell function, so infection spreads easily and can reach bone, causing osteomyelitis, or cause sepsis. Infection and stress raise glucose further, closing a vicious circle. Untreated infection and ischemia can lead to gangrene and amputation. Neuropathy can also cause Charcot foot, a collapse of foot bones that creates new pressure points.',
    [
      o('hyperglycemia', 'endocrine', 'trigger', 'Years of high blood glucose', 'Poorly controlled diabetes damages small and large vessels and nerves over time.', { refs: ['cond.type-2-diabetes', 'cond.type-1-diabetes', 'lab.hba1c', 'find.hyperglycemia'] }),
      o('neuropathy', 'nervous', 'mechanism', 'Loss of protective sensation in the feet', 'Sensory, motor and autonomic nerve damage removes pain, deforms the foot and dries the skin.', { refs: ['cond.peripheral-neuropathy', 'proc.diabetic-foot-examination'] }),
      o('foot-pad', 'cardiovascular', 'mechanism', 'Below-knee arterial disease', 'Atherosclerosis, often in arteries below the knee, reduces blood flow to the foot.', { refs: ['peripheral-angiography', 'peripheral-intervention'] }),
      o('callus-ulcer', 'integumentary', 'finding', 'Ulcer under callus on a pressure point', 'Repeated unfelt pressure builds callus that breaks down into a wound, often under the forefoot.', { refs: ['cond.diabetic-foot-ulcer', 'find.skin-ulcer', 'proc.debridement'] }),
      o('immune-impair', 'lymphatic-immune', 'mechanism', 'Glucose-blunted white cell defense', 'High glucose impairs neutrophil movement and killing, so infection spreads with few signs.', { refs: ['phys.innate-immunity', 'cond.secondary-immunodeficiency'] }),
      o('foot-osteomyelitis', 'skeletal', 'complication', 'Infection reaching foot bones', 'Infection tracks from the ulcer into bone; a probe that touches bone suggests it.', { qualifiers: ['deep or long-standing ulcers'], refs: ['cond.osteomyelitis', 'proc.skeletal-radiography', 'proc.musculoskeletal-mri'] }),
      o('foot-sepsis', 'lymphatic-immune', 'complication', 'Limb-threatening infection and sepsis', 'Severe foot infection, sometimes necrotizing, can cause sepsis and needs urgent surgery.', { qualifiers: ['moderate or severe infection'], refs: ['cond.sepsis', 'cond.necrotizing-soft-tissue-infection', 'proc.source-control'] }),
      o('glucose-rise', 'endocrine', 'complication', 'Infection drives glucose higher', 'Stress hormones and inflammation raise glucose, which further impairs immunity and healing.', { refs: ['lab.glucose', 'drug.insulin', 'phys.counterregulatory-hormones'] }),
      o('amputation', 'muscular', 'complication', 'Gangrene and amputation', 'Combined ischemia and infection can kill tissue, leading to minor or major amputation.', { qualifiers: ['untreated or severe ischemia with infection'], refs: ['cond.traumatic-amputation'] }),
      a('charcot', 'skeletal', 'complication', 'Charcot foot collapse', 'Inflammation in an insensate foot fragments and collapses bones and joints, deforming the foot and creating new pressure points.', { qualifiers: ['neuropathy'], refs: ['anat.bones-of-lower-limb'] }),
    ],
    [
      e('hyperglycemia', 'neuropathy', 'causes', 'damages peripheral nerves', { timeScale: 'chronic' }),
      e('hyperglycemia', 'foot-pad', 'contributes', 'accelerates atherosclerosis in', { timeScale: 'chronic' }),
      e('hyperglycemia', 'immune-impair', 'causes', 'impairs neutrophils'),
      e('neuropathy', 'callus-ulcer', 'causes', 'lets unfelt pressure break skin', { timeScale: 'weeks' }),
      e('foot-pad', 'callus-ulcer', 'contributes', 'prevents healing of'),
      e('callus-ulcer', 'foot-osteomyelitis', 'conditional', 'infection tracks to bone', { qualifiers: ['deep or infected ulcer'] }),
      e('immune-impair', 'foot-sepsis', 'contributes', 'lets infection spread'),
      e('callus-ulcer', 'foot-sepsis', 'conditional', 'portal for severe infection', { qualifiers: ['infected ulcer'], timeScale: 'days' }),
      e('foot-sepsis', 'glucose-rise', 'causes', 'stress hormones raise glucose'),
      e('glucose-rise', 'immune-impair', 'contributes', 'further blunts defense'),
      e('foot-sepsis', 'amputation', 'conditional', 'destroys tissue, forcing', { qualifiers: ['severe infection with ischemia'] }),
      e('neuropathy', 'charcot', 'conditional', 'unfelt injury collapses bones', { qualifiers: ['some patients with neuropathy'], timeScale: 'weeks' }),
    ],
  ),

  // ───────────────────────── Atopic dermatitis ─────────────────────────
  graph(
    'cond.atopic-dermatitis', ['src.atopic-dermatitis-aad-2023', 'src.janeway-immunobiology', 'src.openstax-ap2e'], ['barrier-defect'],
    'Atopic dermatitis begins with a weak skin barrier that lets water out and allergens, irritants and microbes in. The immune system responds with type 2 inflammation, which damages the barrier further and drives intense itch. Scratching injures the skin and releases more inflammatory signals, completing the itch–scratch cycle, and night-time itch disturbs sleep, affecting mood and concentration. Inflamed skin is colonized by Staphylococcus aureus, which can cause secondary infection, and herpes simplex virus can spread widely over eczema as an emergency. Allergen entry through damaged skin is associated with the later development of food allergy, asthma and allergic rhinitis, the so-called atopic march.',
    [
      o('barrier-defect', 'integumentary', 'trigger', 'Leaky skin barrier', 'Changes in barrier proteins and lipids let water escape and irritants and allergens enter.', { refs: ['cond.atopic-dermatitis', 'phys.skin-barrier', 'drug.emollients'] }),
      o('type2', 'lymphatic-immune', 'mechanism', 'Type 2 skin inflammation', 'T-helper 2 cells release cytokines (interleukin-4, -13 and -31) that inflame skin and weaken the barrier further.', { advanced: 'These cytokines reduce barrier protein expression and directly stimulate itch nerves; they are the targets of biologic therapy.', refs: ['phys.hypersensitivity-reactions', 'drug.topical-corticosteroids', 'drug.monoclonal-antibodies'] }),
      o('eczema-itch', 'nervous', 'mechanism', 'Itch signals from inflamed skin', 'Cytokines and mediators activate itch nerve fibers, producing intense itch, worse at night.', { refs: ['find.pruritus', 'phys.cutaneous-sensation'] }),
      o('scratching', 'integumentary', 'mechanism', 'Scratching injures the skin', 'Scratching breaks the surface and releases more inflammatory signals: the itch–scratch cycle.', { refs: ['find.erythema'] }),
      o('sleep-mood', 'nervous', 'complication', 'Broken sleep and low mood', 'Night-time itch disrupts sleep, with fatigue, poor concentration, anxiety and depression.', { refs: ['phys.sleep', 'drug.antihistamines'] }),
      o('staph-infection', 'lymphatic-immune', 'complication', 'Staphylococcal infection of eczema', 'Staphylococcus aureus overgrows on inflamed skin and can cause weeping, crusted infection.', { refs: ['cond.impetigo', 'phys.skin-microbiome', 'drug.topical-antimicrobials'] }),
      o('herpeticum', 'lymphatic-immune', 'complication', 'Eczema herpeticum', 'Herpes simplex spreads rapidly over eczema, causing painful punched-out sores and fever; it can involve the eye.', { qualifiers: ['uncommon', 'an emergency'], refs: ['drug.antivirals-herpes'] }),
      a('atopic-march', 'respiratory', 'complication', 'Asthma and hay fever later on', 'Allergen sensitization through damaged skin is associated with later food allergy, asthma and allergic rhinitis.', { qualifiers: ['association, mainly from childhood eczema'], refs: ['cond.asthma', 'cond.allergic-rhinitis', 'cond.food-allergy'] }),
    ],
    [
      e('barrier-defect', 'type2', 'causes', 'lets allergens activate'),
      e('type2', 'barrier-defect', 'contributes', 'cytokines further weaken'),
      e('type2', 'eczema-itch', 'causes', 'stimulates itch nerves'),
      e('eczema-itch', 'scratching', 'causes', 'provokes'),
      e('scratching', 'type2', 'contributes', 'releases more inflammatory signals'),
      e('eczema-itch', 'sleep-mood', 'contributes', 'wakes the person at night', { timeScale: 'chronic' }),
      e('barrier-defect', 'staph-infection', 'contributes', 'lets bacteria colonize'),
      e('scratching', 'herpeticum', 'conditional', 'lets herpes virus spread', { qualifiers: ['herpes simplex exposure'], timeScale: 'days' }),
      e('barrier-defect', 'atopic-march', 'associated', 'skin sensitization is linked to', { timeScale: 'chronic' }),
    ],
  ),

  // ───────────────────────── Contact dermatitis ─────────────────────────
  graph(
    'cond.contact-dermatitis', ['src.janeway-immunobiology', 'src.openstax-ap2e', 'src.who-hand-hygiene-2009'], ['contact-substance'],
    'Contact dermatitis starts when a substance touches the skin. Irritants such as water, soap and detergents directly strip skin lipids and damage surface cells, producing dry, cracked, inflamed skin, mostly on the hands. Allergens are small molecules that bind skin proteins; skin dendritic cells carry them to lymph nodes, where T cells are primed. On later contact these T cells return to the skin and cause an itchy, sometimes blistering rash one to three days afterward. Cracked skin can become infected. Chronic hand dermatitis can force a change of job, especially in health care, cleaning and hairdressing. Contact with latex can instead cause an immediate IgE reaction, which in rare cases is systemic.',
    [
      o('contact-substance', 'integumentary', 'trigger', 'Substance repeatedly touching skin', 'Water, detergents, solvents, metals, fragrances, rubber chemicals or plants contact the skin.', { refs: ['cond.contact-dermatitis', 'dev.personal-protective-equipment'] }),
      o('irritant-damage', 'integumentary', 'mechanism', 'Irritant strips lipids and damages cells', 'Repeated wet work and detergents dissolve barrier lipids and injure surface cells directly.', { refs: ['phys.skin-barrier', 'drug.emollients', 'proc.hand-hygiene'] }),
      o('hapten-priming', 'lymphatic-immune', 'mechanism', 'Hapten carried to lymph nodes', 'Small molecules bind skin proteins; dendritic cells carry them to lymph nodes and prime T cells.', { advanced: 'Sensitization takes days to weeks and is usually lifelong.', refs: ['anat.dendritic-cells', 'anat.lymph-nodes', 'phys.antigen-presentation'] }),
      o('t-cell-rash', 'lymphatic-immune', 'mechanism', 'Delayed T-cell reaction on re-exposure', 'Primed T cells return to the skin and cause inflammation 24 to 72 hours after contact.', { refs: ['phys.hypersensitivity-reactions', 'proc.allergy-testing'] }),
      o('dermatitis-rash', 'integumentary', 'finding', 'Itchy rash shaped like the contact', 'Red or darker, scaly, sometimes blistering skin matching the area of contact.', { refs: ['find.erythema', 'find.pruritus', 'drug.topical-corticosteroids'] }),
      o('cracked-infection', 'lymphatic-immune', 'complication', 'Infected cracks in dermatitis', 'Fissured, weeping skin lets bacteria in, causing secondary infection.', { qualifiers: ['chronic or severe dermatitis'], refs: ['find.wound-infection-signs'] }),
      o('work-loss', 'nervous', 'complication', 'Work loss from chronic hand dermatitis', 'Persistent hand dermatitis affects function, sleep and mood, and can force a change of occupation.', { qualifiers: ['occupational exposure'], refs: ['find.pruritus'] }),
      a('latex-ige', 'respiratory', 'complication', 'Immediate latex reaction', 'A separate IgE-mediated contact urticaria can occur within minutes; rarely it spreads with wheeze or anaphylaxis.', { qualifiers: ['latex or protein allergens', 'rare systemic reactions'], refs: ['find.urticaria', 'cond.anaphylaxis'] }),
    ],
    [
      e('contact-substance', 'irritant-damage', 'causes', 'repeated exposure injures'),
      e('contact-substance', 'hapten-priming', 'conditional', 'sensitizes', { qualifiers: ['allergen in a susceptible person'], timeScale: 'weeks' }),
      e('hapten-priming', 't-cell-rash', 'causes', 're-exposure activates primed T cells', { timeScale: 'days' }),
      e('irritant-damage', 'dermatitis-rash', 'causes', 'inflames the skin'),
      e('t-cell-rash', 'dermatitis-rash', 'causes', 'produces'),
      e('dermatitis-rash', 'cracked-infection', 'conditional', 'cracks let bacteria in', { qualifiers: ['fissured or weeping skin'] }),
      e('dermatitis-rash', 'work-loss', 'conditional', 'persists and limits work', { qualifiers: ['chronic occupational dermatitis'], timeScale: 'chronic' }),
      e('contact-substance', 'latex-ige', 'conditional', 'triggers IgE in sensitized people', { qualifiers: ['latex or protein contact allergy'], timeScale: 'minutes' }),
    ],
  ),
  // ───────────────────────── Psoriasis ─────────────────────────
  graph(
    'cond.psoriasis', ['src.psoriasis-topical-aad-2021', 'src.janeway-immunobiology', 'src.openstax-ap2e'], ['psoriasis-trigger'],
    'Psoriasis starts when genetic susceptibility meets a trigger such as a streptococcal throat infection, skin injury, certain drugs or stress. Skin dendritic cells release interleukin-23, which drives T cells to produce interleukin-17 and other cytokines. These make keratinocytes divide much faster than normal, forming thick, scaly plaques, and also change nails. The same inflammation can affect joints and tendon attachments as psoriatic arthritis. Chronic systemic inflammation is associated with insulin resistance, fatty liver disease and atherosclerosis, raising cardiovascular risk, and with depression. In rare severe forms the whole skin becomes inflamed, with fluid, protein and heat loss. Systemic treatments that suppress immunity raise infection risk.',
    [
      o('psoriasis-trigger', 'lymphatic-immune', 'trigger', 'Susceptible person meets a trigger', 'A streptococcal throat infection, skin injury, some drugs, stress or smoking sets off disease in genetically susceptible people.', { refs: ['cond.psoriasis'] }),
      o('il23-il17', 'lymphatic-immune', 'mechanism', 'Interleukin-23 and interleukin-17 axis', 'Dendritic cells release interleukin-23, which drives T cells to make interleukin-17 and tumor necrosis factor.', { refs: ['phys.cytokines', 'phys.t-cell-responses', 'drug.monoclonal-antibodies'] }),
      o('fast-turnover', 'integumentary', 'mechanism', 'Keratinocytes multiply too fast', 'Epidermal turnover shortens from weeks to days; immature cells pile up as scale.', { refs: ['phys.epidermal-turnover', 'drug.topical-corticosteroids'] }),
      o('plaques', 'integumentary', 'finding', 'Scaly plaques and nail pitting', 'Well-defined scaly plaques on elbows, knees and scalp, with nail pits and lifting.', { refs: ['find.nail-changes', 'find.pruritus'] }),
      o('psa', 'skeletal', 'complication', 'Psoriatic arthritis', 'Inflammation of joints, tendon attachments and sometimes the spine causes pain, swelling and stiffness.', { qualifiers: ['a minority of patients'], refs: ['find.joint-pain', 'drug.dmards', 'anat.synovial-joints'] }),
      o('cardiometabolic', 'cardiovascular', 'complication', 'Higher cardiovascular risk', 'Systemic inflammation is associated with insulin resistance, atherosclerosis and heart disease, especially in severe psoriasis.', { qualifiers: ['association', 'more marked in severe disease'], refs: ['cond.metabolic-syndrome', 'atorvastatin'] }),
      o('fatty-liver', 'digestive', 'complication', 'Fatty liver disease', 'Metabolic dysfunction-associated fatty liver disease is more common and matters when choosing liver-toxic drugs.', { qualifiers: ['association'], refs: ['cond.steatotic-liver-disease', 'panel.liver'] }),
      a('mood', 'nervous', 'complication', 'Depression and anxiety', 'Visible disease, itch and stigma, and possibly inflammation itself, are associated with depression.', { qualifiers: ['association'], refs: ['phys.cytokines'] }),
      a('erythroderma', 'cardiovascular', 'complication', 'Whole-skin inflammation', 'Erythrodermic psoriasis causes heat, fluid and protein loss and can strain the heart.', { qualifiers: ['rare', 'often after stopping systemic steroids'], refs: ['find.hypovolemia', 'cond.hypothermia'] }),
      a('biologic-infection', 'lymphatic-immune', 'intervention', 'Infection risk on immune-suppressing drugs', 'Systemic and biologic treatments lower defense against some infections, including reactivation of tuberculosis.', { qualifiers: ['systemic therapy'], refs: ['cond.tuberculosis', 'cond.secondary-immunodeficiency', 'drug.immunosuppressants'] }),
    ],
    [
      e('psoriasis-trigger', 'il23-il17', 'causes', 'activates'),
      e('il23-il17', 'fast-turnover', 'causes', 'drives keratinocyte proliferation'),
      e('fast-turnover', 'plaques', 'causes', 'builds up as'),
      e('il23-il17', 'psa', 'conditional', 'inflames joints and entheses', { qualifiers: ['some patients'], timeScale: 'chronic' }),
      e('il23-il17', 'cardiometabolic', 'associated', 'systemic inflammation linked to', { timeScale: 'chronic' }),
      e('il23-il17', 'fatty-liver', 'associated', 'linked to'),
      e('plaques', 'mood', 'associated', 'visible disease linked to'),
      e('plaques', 'erythroderma', 'conditional', 'spreads to the whole skin', { qualifiers: ['rare severe flare'] }),
      e('il23-il17', 'biologic-infection', 'conditional', 'treatment to block it raises', { qualifiers: ['systemic or biologic therapy'] }),
    ],
  ),

  // ───────────────────────── Acne ─────────────────────────
  graph(
    'cond.acne', ['src.acne-aad-2024', 'src.openstax-ap2e', 'src.stewardship-idsa-2016'], ['androgens'],
    'Acne begins when androgens, which rise at puberty or are in excess in conditions such as polycystic ovary syndrome, enlarge the sebaceous glands and increase oil production. Cells at the follicle opening stick together and block it, forming comedones. Skin bacteria multiply in the oily, blocked follicle and trigger inflammation, producing papules, pustules and, when the follicle wall ruptures, nodules that scar. Visible acne and scarring are associated with anxiety and depression. Treatment has effects beyond the skin: long antibiotic courses promote resistance, and oral isotretinoin causes severe birth defects, so pregnancy must be prevented, and it can change lipids and liver tests.',
    [
      o('androgens', 'endocrine', 'trigger', 'Androgens stimulate oil glands', 'At puberty, or with androgen excess, androgens enlarge sebaceous glands and increase sebum.', { refs: ['cond.acne', 'phys.sex-hormones', 'anat.sebaceous-glands'] }),
      o('pcos-link', 'reproductive', 'mechanism', 'Androgen excess in polycystic ovaries', 'In some women, acne with irregular periods and excess hair reflects polycystic ovary syndrome.', { qualifiers: ['some women with acne'], refs: ['cond.polycystic-ovary-syndrome', 'find.hirsutism', 'drug.hormonal-contraceptives'] }),
      o('comedone', 'integumentary', 'mechanism', 'Blocked follicle opening', 'Sticky cells plug the follicle, forming blackheads and whiteheads.', { refs: ['anat.hair-follicles', 'drug.retinoids'] }),
      o('cacnes', 'lymphatic-immune', 'mechanism', 'Bacteria trigger follicle inflammation', 'Cutibacterium acnes multiplies in the oily follicle and activates innate immunity.', { refs: ['phys.skin-microbiome', 'phys.innate-immunity', 'drug.topical-antimicrobials'] }),
      o('inflamed-lesions', 'integumentary', 'finding', 'Papules, pustules and nodules', 'Inflamed spots form; rupture of the follicle wall causes deep nodules.', { refs: ['find.rash-morphology'] }),
      o('acne-scars', 'integumentary', 'complication', 'Acne scars and dark marks', 'Deep inflammation leaves pitted or raised scars and, on darker skin, long-lasting dark marks.', { refs: ['phys.scar-formation', 'find.skin-tone-assessment'] }),
      o('acne-mood', 'nervous', 'complication', 'Anxiety and depression with acne', 'Visible acne and scars are associated with low self-esteem, anxiety and depression.', { qualifiers: ['association'] }),
      a('antibiotic-resistance', 'lymphatic-immune', 'intervention', 'Antibiotic resistance from long courses', 'Prolonged or single-agent antibiotic use selects resistant skin and gut bacteria.', { qualifiers: ['long or antibiotic-only treatment'], refs: ['phys.antimicrobial-resistance', 'proc.antimicrobial-stewardship'] }),
      a('isotretinoin-effects', 'reproductive', 'intervention', 'Isotretinoin harms a fetus', 'Oral isotretinoin causes severe birth defects and can raise lipids and change liver tests, so strict pregnancy prevention and monitoring apply.', { qualifiers: ['oral isotretinoin treatment'], refs: ['drug.retinoids', 'lab.hcg', 'panel.liver'] }),
    ],
    [
      e('androgens', 'comedone', 'contributes', 'increases sebum and plugging'),
      e('pcos-link', 'androgens', 'contributes', 'raises androgen levels'),
      e('androgens', 'pcos-link', 'associated', 'excess may point to'),
      e('comedone', 'cacnes', 'causes', 'traps bacteria in'),
      e('cacnes', 'inflamed-lesions', 'causes', 'inflames the follicle'),
      e('inflamed-lesions', 'acne-scars', 'conditional', 'deep inflammation leaves', { qualifiers: ['nodular or untreated acne'], timeScale: 'chronic' }),
      e('inflamed-lesions', 'acne-mood', 'associated', 'visible disease linked to'),
      e('cacnes', 'antibiotic-resistance', 'conditional', 'treating with antibiotics selects', { qualifiers: ['prolonged antibiotic use'] }),
      e('inflamed-lesions', 'isotretinoin-effects', 'conditional', 'severe acne treated with isotretinoin', { qualifiers: ['severe or scarring acne'] }),
    ],
    { population: 'Adolescents and adults' },
  ),

  // ───────────────────────── Drug rash ─────────────────────────
  graph(
    'cond.drug-eruption', ['src.drug-allergy-2022', 'src.janeway-immunobiology'], ['new-drug'],
    'An exanthematous drug eruption starts when a person takes a new drug. Over about one to two weeks, drug-specific T cells are activated and then home to the skin, where they release cytokines that cause a widespread red rash of spots and bumps with itch and sometimes mild fever. When the drug is stopped the rash fades over days to weeks. Viral infections such as infectious mononucleosis make this reaction more likely. In a minority of people the same type of immune reaction is more severe: DRESS involves fever, eosinophilia and inflammation of internal organs such as the liver and kidneys, and Stevens–Johnson syndrome causes skin and mucosal necrosis. An inaccurate allergy label can later lead to less effective or more toxic alternative drugs.',
    [
      o('new-drug', 'lymphatic-immune', 'trigger', 'Starting a new drug', 'Antibiotics, anticonvulsants, allopurinol and many other drugs can cause a delayed rash.', { refs: ['cond.drug-eruption', 'cond.drug-allergy'] }),
      o('drug-t-cells', 'lymphatic-immune', 'mechanism', 'Drug-specific T cells activated', 'Over one to two weeks, T cells that recognize the drug expand and travel to the skin.', { refs: ['phys.hypersensitivity-reactions', 'phys.t-cell-responses'] }),
      o('viral-cofactor', 'lymphatic-immune', 'mechanism', 'Viral infection as a co-factor', 'A concurrent viral infection, such as infectious mononucleosis, makes a drug rash more likely.', { qualifiers: ['concurrent viral infection'], refs: ['cond.infectious-mononucleosis'] }),
      o('morbilliform', 'integumentary', 'finding', 'Widespread itchy red spots', 'Symmetric macules and papules spread from the trunk; mucous membranes are spared.', { refs: ['find.rash-morphology', 'find.pruritus', 'drug.antihistamines', 'drug.topical-corticosteroids'] }),
      o('dress', 'digestive', 'complication', 'DRESS with liver inflammation', 'Drug reaction with eosinophilia and systemic symptoms adds fever, facial swelling, nodes and inflammation of the liver and other organs.', { qualifiers: ['uncommon', 'onset usually two to eight weeks after starting'], refs: ['find.eosinophilia', 'find.lymphadenopathy', 'panel.liver', 'lab.alt'] }),
      a('dress-kidney', 'renal', 'complication', 'Kidney inflammation in DRESS', 'Interstitial nephritis can reduce kidney function in some patients with DRESS.', { qualifiers: ['some DRESS cases'], refs: ['cond.acute-interstitial-nephritis', 'lab.creatinine'] }),
      o('sjs-progression', 'integumentary', 'complication', 'Severe blistering reaction', 'A small minority of drug reactions cause skin and mucosal necrosis (SJS/TEN).', { qualifiers: ['rare'], refs: ['cond.stevens-johnson-syndrome'] }),
      a('label-harm', 'lymphatic-immune', 'intervention', 'Inaccurate allergy label', 'A vague or wrong allergy label leads to broader or more toxic alternative drugs later.', { refs: ['drug.antibiotic-classes', 'proc.allergy-testing'] }),
    ],
    [
      e('new-drug', 'drug-t-cells', 'causes', 'sensitizes', { timeScale: 'days' }),
      e('viral-cofactor', 'drug-t-cells', 'contributes', 'lowers the threshold for'),
      e('new-drug', 'viral-cofactor', 'associated', 'often given during'),
      e('drug-t-cells', 'morbilliform', 'causes', 'release cytokines in skin'),
      e('drug-t-cells', 'dress', 'conditional', 'inflame internal organs', { qualifiers: ['DRESS phenotype'], timeScale: 'weeks' }),
      e('dress', 'dress-kidney', 'conditional', 'also inflames', { qualifiers: ['some patients'] }),
      e('drug-t-cells', 'sjs-progression', 'conditional', 'cytotoxic attack on keratinocytes', { qualifiers: ['rare', 'specific drugs and genetic risk'] }),
      e('morbilliform', 'label-harm', 'conditional', 'recorded vaguely becomes', { qualifiers: ['imprecise documentation'] }),
    ],
  ),

  // ───────────────────────── SJS / TEN ─────────────────────────
  graph(
    'cond.stevens-johnson-syndrome', ['src.sjs-ten-uk-2016', 'src.drug-allergy-2022', 'src.burn-care-isbi-2016'], ['culprit-drug'],
    'Stevens–Johnson syndrome and toxic epidermal necrolysis usually begin with a culprit drug in a susceptible person, sometimes with a genetic risk type. Cytotoxic T cells and natural killer cells kill keratinocytes throughout the skin and mucous membranes, and the epidermis detaches like a partial-thickness burn. Loss of the skin barrier causes fluid and protein loss, which can lead to low blood volume and acute kidney injury, and heat loss with hypothermia. The raw skin and intravenous lines are portals for bacteria, and sepsis is the leading cause of death. Mucosal necrosis affects the eyes, causing lasting scarring, the mouth, limiting eating, and sometimes the airway and lungs, causing respiratory failure.',
    [
      o('culprit-drug', 'lymphatic-immune', 'trigger', 'Culprit drug in a susceptible person', 'Allopurinol, aromatic anticonvulsants, lamotrigine, sulfonamides and others; certain HLA types raise risk for specific drugs.', { refs: ['cond.stevens-johnson-syndrome', 'cond.drug-allergy'] }),
      o('keratinocyte-death', 'lymphatic-immune', 'mechanism', 'T cells kill keratinocytes', 'Cytotoxic T cells and natural killer cells release proteins such as granulysin that kill epidermal cells.', { refs: ['phys.hypersensitivity-reactions', 'anat.natural-killer-cells', 'drug.intravenous-immunoglobulin'] }),
      o('epidermal-detachment', 'integumentary', 'finding', 'Epidermis peels off like a burn', 'Dead epidermis separates at the dermal–epidermal junction, leaving raw dermis.', { refs: ['anat.dermal-epidermal-junction', 'find.blisters', 'proc.burn-assessment', 'tool.burn-surface-area-trainer'] }),
      o('fluid-heat-loss', 'cardiovascular', 'complication', 'Fluid, protein and heat loss', 'Raw skin leaks fluid and protein and loses heat, causing low blood volume and low body temperature.', { refs: ['find.hypovolemia', 'cond.hypothermia', 'proc.fluid-balance-monitoring'] }),
      o('kidney-hit', 'renal', 'complication', 'Kidney injury from fluid loss', 'Low blood volume and sepsis reduce kidney perfusion.', { qualifiers: ['severe or extensive disease'], refs: ['cond.acute-kidney-injury', 'lab.creatinine', 'lab.bun'] }),
      o('skin-sepsis', 'lymphatic-immune', 'complication', 'Sepsis through raw skin', 'Bacteria invade the denuded skin and lines; sepsis is the leading cause of death.', { refs: ['cond.sepsis', 'lab.blood-culture'] }),
      o('eye-mucosa', 'nervous', 'complication', 'Eye surface necrosis and scarring', 'Necrosis of the conjunctiva and cornea can cause lasting dry eye, scarring and vision loss.', { refs: ['anat.cranial-nerves'] }),
      o('airway-lung', 'respiratory', 'complication', 'Airway sloughing and respiratory failure', 'The lining of the airway can slough, and pneumonia or lung injury can cause respiratory failure.', { qualifiers: ['some patients'], refs: ['cond.ards', 'proc.mechanical-ventilation'] }),
      a('mouth-gut', 'digestive', 'complication', 'Painful mouth and poor intake', 'Oral and esophageal erosions limit eating and drinking; nutritional support is often needed.', { refs: ['anat.oral-cavity', 'proc.enteral-nutrition'] }),
    ],
    [
      e('culprit-drug', 'keratinocyte-death', 'causes', 'activates cytotoxic cells against', { timeScale: 'days' }),
      e('keratinocyte-death', 'epidermal-detachment', 'causes', 'separates the epidermis'),
      e('keratinocyte-death', 'eye-mucosa', 'causes', 'also strips mucosa of'),
      e('keratinocyte-death', 'airway-lung', 'conditional', 'strips the airway lining', { qualifiers: ['respiratory mucosal involvement'] }),
      e('keratinocyte-death', 'mouth-gut', 'causes', 'erodes oral mucosa'),
      e('epidermal-detachment', 'fluid-heat-loss', 'causes', 'removes the barrier, losing', { timeScale: 'hours' }),
      e('fluid-heat-loss', 'kidney-hit', 'contributes', 'reduces kidney perfusion'),
      e('epidermal-detachment', 'skin-sepsis', 'contributes', 'opens a portal for bacteria', { timeScale: 'days' }),
      e('skin-sepsis', 'kidney-hit', 'contributes', 'worsens'),
    ],
  ),
  // ───────────────────────── Melanoma ─────────────────────────
  graph(
    'cond.melanoma', ['src.melanoma-aad-2019', 'src.openstax-ap2e'], ['uv-melanocyte'],
    'Melanoma begins when ultraviolet radiation and inherited risk damage the DNA of melanocytes, activating growth genes. The tumor first spreads sideways within the epidermis and then invades the dermis, where its thickness predicts the risk of spread. From the dermis, cells enter lymphatic vessels to reach regional lymph nodes and the bloodstream to reach the lungs, liver, brain and bone. Brain metastases can cause headache, seizures or weakness. Treatment itself has systemic effects: removing lymph nodes can cause lymphedema, and immune checkpoint inhibitors can inflame almost any organ, including the bowel, liver, lungs and endocrine glands such as the pituitary and thyroid.',
    [
      o('uv-melanocyte', 'integumentary', 'trigger', 'UV damage to melanocyte DNA', 'Intermittent intense sun exposure, sunburn and inherited risk cause mutations in melanocytes.', { refs: ['cond.melanoma', 'anat.melanocytes', 'phys.melanin-and-uv-protection', 'cond.sunburn', 'drug.sunscreen'] }),
      o('radial-vertical', 'integumentary', 'mechanism', 'Sideways then downward tumor growth', 'The tumor spreads within the epidermis, then invades the dermis; depth (Breslow thickness) predicts spread.', { refs: ['find.changing-mole', 'proc.skin-biopsy', 'proc.skin-examination', 'tool.skin-lesion-describer'] }),
      o('nodal-spread', 'lymphatic-immune', 'complication', 'Melanoma in regional lymph nodes', 'Tumor cells travel in lymphatics to the nearest nodes, detected by examination or sentinel node biopsy.', { refs: ['anat.lymph-nodes', 'anat.lymphatic-vessels', 'proc.lymph-node-examination', 'find.lymphadenopathy'] }),
      o('lung-liver-mets', 'respiratory', 'complication', 'Lung and liver metastases', 'Blood-borne spread commonly reaches the lungs and liver, often without early symptoms.', { qualifiers: ['advanced disease'], refs: ['proc.chest-ct', 'panel.liver'] }),
      o('brain-mets', 'nervous', 'complication', 'Brain metastases from melanoma', 'Melanoma has a particular tendency to spread to the brain, causing headache, seizures or focal weakness.', { qualifiers: ['advanced disease'], refs: ['cond.brain-tumor', 'proc.mri-brain', 'find.headache', 'cond.seizure'] }),
      a('bone-mets', 'skeletal', 'complication', 'Bone metastases', 'Spread to bone can cause pain and fractures.', { qualifiers: ['advanced disease'], refs: ['find.bone-pain', 'cond.pathological-fracture'] }),
      o('checkpoint-tx', 'lymphatic-immune', 'intervention', 'Immune checkpoint inhibitor therapy', 'Antibodies release the brakes on T cells so they attack the tumor; they can also attack healthy organs.', { qualifiers: ['high-risk or advanced disease'], refs: ['drug.monoclonal-antibodies', 'phys.immune-tolerance'] }),
      o('irae-endocrine', 'endocrine', 'complication', 'Immune attack on pituitary or thyroid', 'Checkpoint inhibitors can inflame the pituitary or thyroid, causing lasting hormone deficiency.', { qualifiers: ['some treated patients'], refs: ['cond.hypopituitarism', 'cond.hypothyroidism', 'lab.tsh', 'lab.cortisol'] }),
      a('irae-gut', 'digestive', 'complication', 'Immune colitis and hepatitis', 'Checkpoint inhibitors can cause diarrhea from colitis and liver inflammation.', { qualifiers: ['some treated patients'], refs: ['find.diarrhea', 'panel.liver'] }),
      a('node-lymphedema', 'lymphatic-immune', 'complication', 'Lymphedema after node surgery', 'Removing regional nodes can impair lymph drainage of the limb.', { qualifiers: ['after lymph node dissection'], refs: ['cond.lymphedema'] }),
    ],
    [
      e('uv-melanocyte', 'radial-vertical', 'causes', 'drives malignant growth', { timeScale: 'chronic' }),
      e('radial-vertical', 'nodal-spread', 'conditional', 'invades lymphatics', { qualifiers: ['deeper or ulcerated tumors'] }),
      e('radial-vertical', 'lung-liver-mets', 'conditional', 'spreads through the blood to', { qualifiers: ['advanced disease'] }),
      e('nodal-spread', 'lung-liver-mets', 'contributes', 'precedes distant spread'),
      e('radial-vertical', 'brain-mets', 'conditional', 'seeds the brain', { qualifiers: ['advanced disease'] }),
      e('radial-vertical', 'bone-mets', 'conditional', 'seeds bone', { qualifiers: ['advanced disease'] }),
      e('nodal-spread', 'checkpoint-tx', 'conditional', 'high-risk disease treated with', { qualifiers: ['specialist decision'] }),
      e('checkpoint-tx', 'irae-endocrine', 'conditional', 'unleashed T cells attack', { qualifiers: ['some patients'], timeScale: 'weeks' }),
      e('checkpoint-tx', 'irae-gut', 'conditional', 'unleashed T cells attack', { qualifiers: ['some patients'], timeScale: 'weeks' }),
      e('nodal-spread', 'node-lymphedema', 'conditional', 'node surgery can cause', { qualifiers: ['after lymph node dissection'] }),
    ],
  ),

  // ───────────────────────── Basal cell carcinoma ─────────────────────────
  graph(
    'cond.basal-cell-carcinoma', ['src.openstax-ap2e'], ['cumulative-uv'],
    'Basal cell carcinoma develops after years of cumulative ultraviolet exposure, especially in fair skin, when DNA damage activates the hedgehog growth pathway in basal keratinocytes. The tumor grows slowly into the dermis and spreads sideways beneath intact-looking skin, forming a pearly nodule that may ulcerate and bleed. Untreated, it invades and destroys nearby tissue, including cartilage and bone of the nose, ears and eyelids, and occasionally spreads along nerves. Distant spread is very rare. Because the same sun damage affects the surrounding skin, further skin cancers are common.',
    [
      o('cumulative-uv', 'integumentary', 'trigger', 'Decades of cumulative UV exposure', 'Long-term sun exposure in fair skin, prior radiation or immunosuppression damage basal keratinocyte DNA.', { refs: ['cond.basal-cell-carcinoma', 'phys.melanin-and-uv-protection', 'drug.sunscreen'] }),
      o('hedgehog', 'integumentary', 'mechanism', 'Hedgehog pathway switched on', 'Mutations (often in PTCH1) keep the hedgehog growth signal permanently on in basal cells.', { advanced: 'Hedgehog pathway inhibitor drugs are used for locally advanced or metastatic disease.' }),
      o('pearly-nodule', 'integumentary', 'finding', 'Pearly nodule with rolled edge', 'A shiny papule with fine vessels and a rolled edge that may ulcerate, bleed and crust.', { refs: ['find.skin-ulcer', 'proc.skin-examination', 'proc.skin-biopsy'] }),
      o('local-destruction', 'integumentary', 'complication', 'Slow destruction of nose, ear or eyelid', 'Untreated tumor invades skin, cartilage and bone, causing disfigurement.', { qualifiers: ['untreated or recurrent tumors'], refs: ['anat.dermis'] }),
      a('perineural', 'integumentary', 'complication', 'Rare spread along nerves', 'Aggressive subtypes occasionally track along cutaneous nerves, causing numbness or pain.', { qualifiers: ['rare', 'aggressive or recurrent subtypes'], refs: ['anat.cutaneous-receptors'] }),
      a('field-damage', 'integumentary', 'complication', 'New skin cancers in sun-damaged skin', 'Surrounding sun-damaged skin is at risk of further basal and squamous cell cancers.', { refs: ['cond.squamous-cell-carcinoma-skin'] }),
    ],
    [
      e('cumulative-uv', 'hedgehog', 'causes', 'mutates and activates', { timeScale: 'chronic' }),
      e('hedgehog', 'pearly-nodule', 'causes', 'drives slow tumor growth', { timeScale: 'chronic' }),
      e('pearly-nodule', 'local-destruction', 'conditional', 'invades deeper tissue', { qualifiers: ['untreated'], timeScale: 'chronic' }),
      e('local-destruction', 'perineural', 'conditional', 'tracks along nerves', { qualifiers: ['rare'] }),
      e('cumulative-uv', 'field-damage', 'contributes', 'also damages surrounding skin'),
    ],
    { localizedReason: 'Basal cell carcinoma is a local disease: it destroys nearby tissue but almost never spreads beyond the skin, so no other body systems are shown. Nerve involvement is rare and stays local.' },
  ),

  // ───────────────────────── Cutaneous squamous cell carcinoma ─────────────────────────
  graph(
    'cond.squamous-cell-carcinoma-skin', ['src.openstax-ap2e', 'src.janeway-immunobiology'], ['uv-keratinocyte', 'immunosuppression'],
    'Cutaneous squamous cell carcinoma develops when ultraviolet radiation damages keratinocyte DNA, including the TP53 gene, producing actinic keratoses and in-situ carcinoma that can become invasive. Immunosuppression, especially drugs taken after organ transplant, weakens immune surveillance and greatly increases the number and aggressiveness of tumors. Chronic wounds, burn scars and long-standing ulcers can also give rise to these cancers. Invasive tumors can spread along nerves, causing numbness, pain or facial weakness, and through lymphatics to regional lymph nodes; distant spread is uncommon. In transplant recipients, treating advanced disease with immunotherapy carries a risk of organ rejection.',
    [
      o('uv-keratinocyte', 'integumentary', 'trigger', 'UV mutations in keratinocytes', 'Cumulative sun exposure damages keratinocyte DNA, including the TP53 tumor-suppressor gene.', { refs: ['cond.squamous-cell-carcinoma-skin', 'phys.melanin-and-uv-protection', 'drug.sunscreen'] }),
      o('immunosuppression', 'lymphatic-immune', 'trigger', 'Weakened immune surveillance', 'Drugs after organ transplant and other immunosuppression let damaged keratinocytes escape immune control.', { refs: ['drug.immunosuppressants', 'cond.secondary-immunodeficiency', 'proc.kidney-transplant'] }),
      a('chronic-wound-origin', 'integumentary', 'trigger', 'Cancer in a chronic wound or scar', 'Long-standing ulcers, burn scars and chronic inflammation can transform into squamous cell carcinoma.', { qualifiers: ['uncommon'], refs: ['cond.leg-ulcers', 'cond.thermal-burns'] }),
      o('ak-to-invasive', 'integumentary', 'mechanism', 'Actinic keratosis to invasive tumor', 'Damaged cells form scaly precursors and in-situ carcinoma that can break through into the dermis.', { refs: ['proc.skin-biopsy', 'proc.skin-examination'] }),
      o('scc-nodule', 'integumentary', 'finding', 'Crusted, tender, growing nodule', 'A firm, scaly or ulcerated nodule on sun-exposed skin, growing over weeks to months.', { refs: ['find.skin-ulcer'] }),
      o('scc-nerve', 'nervous', 'complication', 'Tumor spread along nerves', 'Perineural invasion causes pain, numbness or facial weakness and raises recurrence risk.', { qualifiers: ['high-risk tumors'], refs: ['anat.cranial-nerves', 'anat.peripheral-nerves'] }),
      o('scc-nodes', 'lymphatic-immune', 'complication', 'Squamous cancer in regional nodes', 'Some high-risk tumors spread through lymphatics to the nodes of the neck, armpit or groin.', { qualifiers: ['high-risk features', 'more often in immunosuppressed people'], refs: ['find.lymphadenopathy', 'proc.lymph-node-examination', 'anat.lymph-nodes'] }),
      a('rejection-risk', 'renal', 'intervention', 'Graft rejection risk with immunotherapy', 'In transplant recipients, checkpoint inhibitors for advanced cancer can trigger rejection of the transplanted organ.', { qualifiers: ['transplant recipients with advanced disease'], refs: ['cond.transplant-rejection', 'drug.monoclonal-antibodies'] }),
    ],
    [
      e('uv-keratinocyte', 'ak-to-invasive', 'causes', 'drives malignant change', { timeScale: 'chronic' }),
      e('immunosuppression', 'ak-to-invasive', 'contributes', 'lets damaged cells escape control'),
      e('uv-keratinocyte', 'chronic-wound-origin', 'associated', 'an alternative pathway is'),
      e('chronic-wound-origin', 'ak-to-invasive', 'contributes', 'chronic inflammation promotes'),
      e('ak-to-invasive', 'scc-nodule', 'causes', 'presents as', { timeScale: 'weeks' }),
      e('scc-nodule', 'scc-nerve', 'conditional', 'invades along nerves', { qualifiers: ['high-risk tumors'] }),
      e('scc-nodule', 'scc-nodes', 'conditional', 'spreads via lymphatics', { qualifiers: ['high-risk tumors'] }),
      e('immunosuppression', 'rejection-risk', 'conditional', 'immunotherapy in transplant recipients risks', { qualifiers: ['advanced disease treated with checkpoint inhibitors'] }),
    ],
  ),
];

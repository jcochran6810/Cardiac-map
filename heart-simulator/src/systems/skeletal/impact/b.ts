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
  population = 'Adults',
): ConditionImpactGraph =>
  ({ graphId: `impact.${conditionId}`, conditionId, version: 1, reviewStatus: 'draft', population, sourceRefs, nodes, edges, entryNodeIds, accessibleSummary });

/** Multisystem flowcharts of the skeletal module, part b (plan conditions 15–28). Draft: awaiting clinical review. */
export const PART: ConditionImpactGraph[] = [
  // ───────────────────────── Ligament sprain ─────────────────────────
  graph(
    'cond.sprain', ['src.openstax-ap2e', 'src.ottawa-ankle-1993'], ['inversion'],
    'A sprain starts when a joint, usually the ankle, is forced past its range and ligament fibers tear. Bleeding and inflammation in the torn ligament cause pain, swelling and bruising. Pain and swelling make the person limp or stop bearing weight, and nearby muscles guard the joint. Damage to position sensors in the ligament reduces balance and joint position sense, which, together with weaker healed ligament, makes re-injury more likely. Prolonged immobilization weakens and stiffens muscles and, rarely after lower-limb immobilization, contributes to a vein clot. Pain relief with anti-inflammatory drugs can, in people at risk, affect the stomach or kidneys.',
    [
      o('inversion', 'skeletal', 'trigger', 'Joint forced past its range', 'Typically the foot rolls inward on uneven ground or a landing, stretching the ligaments on the outside of the ankle.', { refs: ['cond.sprain', 'anat.ligaments'] }),
      o('fiber-tear', 'skeletal', 'mechanism', 'Ligament fibers stretch and tear', 'Collagen fibers fail in sequence, from microscopic tears (grade I) to complete rupture (grade III).', { refs: ['phys.ligament-healing', 'find.joint-instability'] }),
      o('local-inflammation', 'lymphatic-immune', 'mechanism', 'Bleeding and inflammation at the tear', 'Torn vessels bleed and inflammatory cells arrive, causing swelling, warmth and pain within hours.', { refs: ['phys.inflammation', 'find.joint-pain'] }),
      o('guarding', 'muscular', 'compensation', 'Muscle guarding and limping', 'Surrounding muscles tighten and the person shifts weight off the joint, protecting it but altering gait.', { refs: ['phys.gait-cycle', 'find.inability-to-bear-weight'] }),
      o('proprioception', 'nervous', 'complication', 'Lost joint position sense', 'Damaged ligament sensors send less information about joint position, so balance and reflex protection of the joint are reduced.', { qualifiers: ['until balance training restores it'], refs: ['phys.sensory-pathways'] }),
      o('re-injury', 'skeletal', 'complication', 'Recurrent sprains and instability', 'Weaker healed ligament plus poor position sense make the ankle give way again.', { qualifiers: ['some patients, especially without rehabilitation'], refs: ['proc.physical-therapy'] }),
      a('disuse', 'muscular', 'complication', 'Disuse weakness after immobilization', 'Long rest in a cast or boot wastes calf and ankle muscles and stiffens the joint.', { qualifiers: ['prolonged immobilization'], refs: ['phys.muscle-hypertrophy-and-atrophy'] }),
      a('dvt', 'hematology-labs', 'complication', 'Leg vein clot after immobilization', 'Reduced calf-muscle pumping slows venous flow; a deep vein thrombosis can occasionally follow.', { qualifiers: ['rare', 'lower-limb immobilization'], refs: ['cond.deep-vein-thrombosis', 'phys.virchow-triad'] }),
      a('nsaid-effects', 'digestive', 'complication', 'Anti-inflammatory drug side effects', 'NSAIDs used for pain can irritate the stomach and, with dehydration or kidney disease, reduce kidney blood flow.', { qualifiers: ['people at risk', 'longer courses'], refs: ['drug.nsaids'] }),
    ],
    [
      e('inversion', 'fiber-tear', 'causes', 'overstretches', { timeScale: 'seconds' }),
      e('fiber-tear', 'local-inflammation', 'causes', 'bleeds and inflames', { timeScale: 'hours' }),
      e('local-inflammation', 'guarding', 'causes', 'pain triggers'),
      e('fiber-tear', 'proprioception', 'causes', 'damages position sensors'),
      e('proprioception', 're-injury', 'contributes', 'raises risk of'),
      e('fiber-tear', 're-injury', 'conditional', 'leaves a lax joint prone to', { qualifiers: ['high-grade tears'] }),
      e('guarding', 'disuse', 'conditional', 'prolonged unloading leads to', { qualifiers: ['prolonged immobilization'], timeScale: 'weeks' }),
      e('disuse', 'dvt', 'conditional', 'slows venous return, rarely', { qualifiers: ['lower-limb immobilization'] }),
      e('local-inflammation', 'nsaid-effects', 'conditional', 'treated with NSAIDs, which may cause', { qualifiers: ['at-risk patients'] }),
    ],
  ),

  // ───────────────────────── Knee ligament and meniscal injury ─────────────────────────
  graph(
    'cond.knee-ligament-injury', ['src.ottawa-knee-1996', 'src.atls-10', 'src.openstax-ap2e'], ['knee-twist'],
    'A twisting, pivoting or direct blow to the knee tears ligaments or the menisci. A torn anterior cruciate ligament bleeds into the joint and causes rapid swelling, and the knee may later give way. A displaced meniscal fragment can lock the joint. The thigh muscles quickly weaken and waste because the swollen knee inhibits them. In a high-energy injury the knee may dislocate, stretching the artery behind the knee, which can block blood flow to the leg, and the peroneal nerve, causing foot drop. Over years, instability and meniscal loss lead to earlier osteoarthritis.',
    [
      o('knee-twist', 'skeletal', 'trigger', 'Pivot, valgus blow or dashboard impact', 'Rotation on a planted foot, a blow to the side of the knee or a blow to the front of the shin loads ligaments beyond their strength.', { refs: ['cond.knee-ligament-injury', 'anat.knee-joint'] }),
      o('cruciate-tear', 'skeletal', 'mechanism', 'Cruciate or collateral ligament tear', 'The knee loses a restraint against the tibia sliding or rotating, so it may give way during turning.', { refs: ['find.joint-instability', 'phys.joint-mechanics'] }),
      o('meniscal-tear', 'skeletal', 'mechanism', 'Meniscal tear', 'A torn meniscus spreads load less well and a loose flap can catch in the joint.', { refs: ['find.joint-locking'] }),
      o('hemarthrosis', 'hematology-labs', 'finding', 'Blood in the knee joint', 'The torn ligament’s vessel bleeds into the joint, causing tense swelling within hours.', { refs: ['find.joint-effusion', 'proc.joint-aspiration'] }),
      o('quad-inhibition', 'muscular', 'compensation', 'Thigh muscle shutdown and wasting', 'Swelling and pain reflexly switch off the quadriceps; it protects the knee briefly but wastes quickly.', { refs: ['anat.muscles-of-hip-and-thigh', 'proc.physical-therapy'] }),
      o('knee-dislocation', 'skeletal', 'complication', 'Knee dislocation', 'With several ligaments torn the tibia and femur separate; the joint often slips back before arrival.', { qualifiers: ['high-energy injury'], refs: ['cond.dislocation', 'proc.closed-reduction'] }),
      o('popliteal-artery', 'cardiovascular', 'complication', 'Popliteal artery stretch or occlusion', 'The artery behind the knee can tear on its inner lining and clot, cutting blood flow to the lower leg.', { qualifiers: ['knee dislocation'], refs: ['find.distal-neurovascular-compromise', 'proc.limb-neurovascular-assessment'] }),
      a('peroneal-nerve', 'nervous', 'complication', 'Peroneal nerve palsy and foot drop', 'The nerve winding around the fibular neck is stretched, weakening ankle and toe lifting and numbing the top of the foot.', { qualifiers: ['lateral and multi-ligament injuries'], refs: ['anat.peripheral-nerves'] }),
      a('early-oa', 'skeletal', 'complication', 'Earlier knee osteoarthritis', 'Repeated giving way and loss of meniscal tissue increase cartilage stress over years.', { qualifiers: ['years later', 'not every patient'], refs: ['cond.osteoarthritis'] }),
    ],
    [
      e('knee-twist', 'cruciate-tear', 'causes', 'ruptures', { timeScale: 'seconds' }),
      e('knee-twist', 'meniscal-tear', 'causes', 'shears'),
      e('cruciate-tear', 'hemarthrosis', 'causes', 'bleeds into the joint', { timeScale: 'hours' }),
      e('hemarthrosis', 'quad-inhibition', 'causes', 'reflexly inhibits'),
      e('knee-twist', 'knee-dislocation', 'conditional', 'with high energy causes', { qualifiers: ['high-energy or multi-ligament injury'] }),
      e('knee-dislocation', 'popliteal-artery', 'conditional', 'stretches and may occlude', { qualifiers: ['knee dislocation'], timeScale: 'hours' }),
      e('knee-dislocation', 'peroneal-nerve', 'conditional', 'stretches', { qualifiers: ['lateral-sided injury'] }),
      e('cruciate-tear', 'early-oa', 'contributes', 'unstable loading accelerates', { timeScale: 'chronic' }),
      e('meniscal-tear', 'early-oa', 'contributes', 'lost load sharing accelerates', { timeScale: 'chronic' }),
    ],
  ),

  // ───────────────────────── Fat embolism syndrome ─────────────────────────
  graph(
    'cond.fat-embolism-syndrome', ['src.atls-10', 'src.ards-berlin-2012', 'src.west-respiratory'], ['marrow-fat'],
    'After a long-bone or pelvic fracture, fat from the bone marrow enters torn veins and travels to the lungs. Fat droplets block lung capillaries, and their breakdown into free fatty acids injures the capillary lining, causing leak, ventilation–perfusion mismatch and low blood oxygen, which in severe cases resembles ARDS. Some droplets pass into the systemic circulation, for example through a patent foramen ovale, and lodge in the brain, causing confusion or coma, and in skin capillaries, causing a petechial rash. Platelets are consumed. High lung vascular resistance can strain the right ventricle. Early fracture stabilization reduces the release of fat.',
    [
      o('marrow-fat', 'skeletal', 'trigger', 'Marrow fat released by a long-bone fracture', 'Raised pressure in the broken marrow cavity, made worse by moving unsplinted fragments or reaming, forces fat into torn veins.', { refs: ['cond.femoral-shaft-fracture', 'cond.pelvic-fracture', 'anat.bone-marrow'] }),
      o('lung-capillaries', 'respiratory', 'mechanism', 'Fat droplets lodge in lung capillaries', 'The lung filters the droplets, blocking small vessels.', { refs: ['anat.pulmonary-circulation', 'phys.vq-matching'] }),
      a('fatty-acids', 'respiratory', 'mechanism', 'Free fatty acids injure capillaries', 'Lipase breaks fat into free fatty acids that damage the capillary lining and trigger inflammation, which explains the delay of a day or more.', { refs: ['phys.inflammation'] }),
      o('fes-hypoxemia', 'respiratory', 'finding', 'Hypoxemia one to three days after fracture', 'Blocked and leaky capillaries cause mismatch and edema, lowering arterial oxygen and making the patient breathless.', { refs: ['find.hypoxemia', 'find.dyspnea', 'proc.pulse-oximetry', 'drug.oxygen'] }),
      o('ards-like', 'respiratory', 'complication', 'ARDS-like respiratory failure', 'Severe, widespread capillary leak stiffens the lungs and may need ventilatory support.', { qualifiers: ['severe cases'], refs: ['cond.ards', 'proc.mechanical-ventilation'] }),
      o('paradoxical', 'cardiovascular', 'mechanism', 'Droplets reach the systemic circulation', 'Small droplets pass through lung capillaries or across a patent foramen ovale into arterial blood.', { refs: ['pfo'] }),
      o('cerebral-fat', 'nervous', 'finding', 'Confusion from cerebral fat emboli', 'Microemboli and swelling in the brain cause agitation, confusion, focal signs, seizures or coma.', { refs: ['find.altered-mental-status', 'proc.mri-brain'] }),
      o('petechiae', 'integumentary', 'finding', 'Petechial rash on chest and armpits', 'Damaged skin capillaries leak red cells, causing pinpoint spots on the upper body and conjunctivae.', { refs: ['find.petechiae-and-purpura'] }),
      a('platelets', 'hematology-labs', 'finding', 'Falling platelets and hemoglobin', 'Platelets aggregate on fat droplets and are consumed; anemia may develop.', { refs: ['lab.platelet-count', 'lab.hemoglobin', 'find.thrombocytopenia'] }),
      a('rv-strain', 'cardiovascular', 'complication', 'Right ventricular strain', 'Widespread blockage raises lung vascular resistance, overloading the right ventricle and lowering blood pressure.', { qualifiers: ['severe pulmonary involvement'], refs: ['right-ventricle'] }),
      o('fixation', 'skeletal', 'intervention', 'Early splinting and fracture fixation', 'Stabilizing the fracture early limits further release of marrow fat.', { refs: ['proc.traction-splinting', 'proc.open-reduction-internal-fixation'] }),
    ],
    [
      e('marrow-fat', 'lung-capillaries', 'causes', 'travels in veins to', { timeScale: 'hours' }),
      e('lung-capillaries', 'fatty-acids', 'causes', 'is broken down into'),
      e('lung-capillaries', 'fes-hypoxemia', 'causes', 'blocks perfusion, lowering oxygen', { timeScale: 'days' }),
      e('fatty-acids', 'fes-hypoxemia', 'contributes', 'capillary leak worsens'),
      e('fes-hypoxemia', 'ards-like', 'conditional', 'progresses to', { qualifiers: ['severe cases'] }),
      e('lung-capillaries', 'paradoxical', 'conditional', 'droplets pass through to', { qualifiers: ['small droplets or a patent foramen ovale'] }),
      e('paradoxical', 'cerebral-fat', 'causes', 'embolizes the brain'),
      e('paradoxical', 'petechiae', 'causes', 'damages skin capillaries'),
      e('lung-capillaries', 'platelets', 'associated', 'consumes platelets on droplets'),
      e('lung-capillaries', 'rv-strain', 'conditional', 'raises resistance, straining', { qualifiers: ['severe obstruction'] }),
      e('marrow-fat', 'fixation', 'associated', 'is limited by early'),
      e('fixation', 'marrow-fat', 'compensates', 'limits further release of'),
    ],
  ),

  // ───────────────────────── Traumatic amputation ─────────────────────────
  graph(
    'cond.traumatic-amputation', ['src.atls-10', 'src.trauma-bleeding-eu-2023', 'src.crash2-2010'], ['limb-loss'],
    'A traumatic amputation cuts or tears through bone, muscle, vessels and nerves. Bleeding from cut arteries reduces circulating volume, so the heart rate rises and vessels constrict to maintain blood pressure; if bleeding continues, hemorrhagic shock follows, with poor tissue perfusion and rising lactate. Blood loss, tissue injury, low temperature and acidosis impair clotting, which feeds further bleeding. A tourniquet or direct pressure stops the bleeding. Crushed muscle can release potassium and myoglobin that injure the kidneys. Contaminated tissue and bone can become infected. Cut nerves later cause phantom and stump pain, and the injury has lasting psychological effects.',
    [
      o('limb-loss', 'skeletal', 'trigger', 'Limb or digit severed by injury', 'Machinery, crush, blast or road trauma divides bone and soft tissue completely or partly.', { refs: ['cond.traumatic-amputation'] }),
      o('arterial-bleed', 'cardiovascular', 'mechanism', 'Bleeding from cut limb arteries', 'Cut arteries pour blood out; partly cut vessels cannot retract and may bleed more.', { refs: ['proc.limb-hemorrhage-control', 'dev.tourniquet'] }),
      o('tourniquet', 'cardiovascular', 'intervention', 'Tourniquet and direct pressure', 'Pressure, packing or a tourniquet stops limb bleeding; the time of application is recorded.', { refs: ['dev.tourniquet', 'proc.limb-hemorrhage-control'] }),
      o('sympathetic', 'cardiovascular', 'compensation', 'Tachycardia and vasoconstriction after limb loss', 'Baroreceptors sense falling pressure; the heart speeds up and vessels to skin and gut constrict to protect the brain and heart.', { refs: ['sinus-tachycardia', 'phys.autonomic-control'] }),
      o('hemorrhagic-shock', 'cardiovascular', 'complication', 'Hemorrhagic shock from the stump', 'When losses outrun compensation, blood pressure falls and organs are underperfused.', { qualifiers: ['uncontrolled bleeding'], refs: ['cond.hemorrhagic-shock', 'proc.massive-transfusion'] }),
      o('shock-lactate', 'hematology-labs', 'finding', 'Rising lactate and base deficit in limb loss', 'Underperfused tissues switch to anaerobic metabolism, raising lactate and lowering base excess.', { refs: ['lab.lactate', 'lab.base-excess', 'find.metabolic-acidosis'] }),
      o('coagulopathy', 'hematology-labs', 'complication', 'Trauma-induced coagulopathy', 'Loss and consumption of clotting factors, with cold and acidosis, impair clotting and worsen bleeding.', { refs: ['cond.trauma-induced-coagulopathy', 'lab.fibrinogen', 'lab.viscoelastic-testing', 'drug.tranexamic-acid'] }),
      a('crush-release', 'renal', 'complication', 'Myoglobin and potassium from crushed muscle', 'Crushed muscle in the stump releases myoglobin and potassium; myoglobin can injure the kidneys.', { qualifiers: ['crush mechanisms'], refs: ['cond.crush-syndrome', 'cond.rhabdomyolysis', 'lab.creatine-kinase', 'lab.potassium'] }),
      a('wound-infection', 'lymphatic-immune', 'complication', 'Contaminated stump infection', 'Soil and debris in exposed bone and muscle can lead to deep infection or osteomyelitis.', { refs: ['cond.osteomyelitis', 'drug.antibiotic-classes'] }),
      a('phantom-pain', 'nervous', 'complication', 'Phantom limb and stump pain', 'Cut nerves and changes in the spinal cord and brain produce pain felt in the missing part.', { qualifiers: ['some patients', 'weeks to years after'], refs: ['phys.pain-pathways'] }),
    ],
    [
      e('limb-loss', 'arterial-bleed', 'causes', 'divides vessels', { timeScale: 'seconds' }),
      e('tourniquet', 'arterial-bleed', 'compensates', 'stops'),
      e('limb-loss', 'tourniquet', 'associated', 'is treated first with'),
      e('arterial-bleed', 'sympathetic', 'causes', 'falling volume triggers', { timeScale: 'minutes' }),
      e('sympathetic', 'arterial-bleed', 'compensates', 'maintains pressure despite'),
      e('arterial-bleed', 'hemorrhagic-shock', 'conditional', 'outruns compensation, causing', { qualifiers: ['uncontrolled bleeding'] }),
      e('hemorrhagic-shock', 'shock-lactate', 'causes', 'underperfusion raises'),
      e('hemorrhagic-shock', 'coagulopathy', 'contributes', 'acidosis and cold drive'),
      e('coagulopathy', 'arterial-bleed', 'contributes', 'worsens'),
      e('limb-loss', 'crush-release', 'conditional', 'crushed muscle releases', { qualifiers: ['crush or avulsion injuries'], timeScale: 'hours' }),
      e('limb-loss', 'wound-infection', 'conditional', 'contamination leads to', { qualifiers: ['contaminated wounds'], timeScale: 'days' }),
      e('limb-loss', 'phantom-pain', 'conditional', 'nerve division leads to', { qualifiers: ['some patients'], timeScale: 'chronic' }),
    ],
  ),

  // ───────────────────────── Avascular necrosis ─────────────────────────
  graph(
    'cond.avascular-necrosis', ['src.openstax-ap2e', 'src.hip-fracture-aaos-2022', 'src.sickle-cell-nhlbi-2014'], ['supply-loss', 'trauma-vessels', 'sickling', 'steroid-fat'],
    'Avascular necrosis starts when the blood supply to part of a bone is cut off. Injury such as a displaced femoral neck fracture or hip dislocation can tear the supplying vessels; without injury, sickled red cells, fat emboli or swollen marrow fat cells from glucocorticoids or alcohol can block or compress small vessels. Bone cells die, and the repair process removes dead bone before new bone forms, weakening it. The surface under the joint can then fracture and collapse, causing pain, a limp and secondary osteoarthritis that may need joint replacement.',
    [
      o('supply-loss', 'skeletal', 'mechanism', 'Blood supply to bone cut off', 'A segment of bone with a single, end-on blood supply, like the femoral head or scaphoid pole, loses its flow.', { refs: ['cond.avascular-necrosis', 'anat.bone-tissue', 'anat.hip-joint'] }),
      o('trauma-vessels', 'cardiovascular', 'trigger', 'Torn retinacular vessels after injury', 'A displaced femoral neck fracture or hip dislocation tears or kinks the vessels along the femoral neck.', { qualifiers: ['traumatic cases'], refs: ['cond.hip-fracture', 'cond.dislocation'] }),
      o('sickling', 'hematology-labs', 'trigger', 'Sickled cells block bone vessels', 'In sickle cell disease, rigid red cells occlude small vessels in bone.', { qualifiers: ['sickle cell disease'], refs: ['cond.sickle-cell-disease'] }),
      o('steroid-fat', 'endocrine', 'trigger', 'Glucocorticoids or alcohol swell marrow fat', 'Glucocorticoids and heavy alcohol use are associated with swollen marrow fat cells and fat emboli that compress or block vessels.', { qualifiers: ['nontraumatic cases'], refs: ['drug.systemic-corticosteroids', 'anat.bone-marrow'] }),
      o('osteocyte-death', 'skeletal', 'mechanism', 'Bone cells die', 'Osteocytes and marrow cells die within hours of ischemia, though the bone keeps its shape at first.', { refs: ['phys.bone-remodeling'] }),
      o('collapse', 'skeletal', 'complication', 'Subchondral fracture and collapse', 'Repair removes dead bone before replacing it; the weakened surface fractures and flattens under load.', { qualifiers: ['months after the insult'], refs: ['proc.musculoskeletal-mri', 'proc.skeletal-radiography'] }),
      o('groin-pain', 'nervous', 'finding', 'Groin pain and a limp', 'Collapse and joint irritation cause pain with weight bearing, later at rest, and a limp.', { refs: ['find.joint-pain', 'find.bone-pain'] }),
      o('secondary-oa', 'skeletal', 'complication', 'Secondary osteoarthritis of the hip', 'An incongruent joint surface wears the cartilage on both sides.', { refs: ['cond.osteoarthritis', 'proc.joint-replacement'] }),
    ],
    [
      e('trauma-vessels', 'supply-loss', 'causes', 'interrupts flow, producing'),
      e('sickling', 'supply-loss', 'causes', 'occludes vessels, producing'),
      e('steroid-fat', 'supply-loss', 'associated', 'compresses vessels, linked to'),
      e('supply-loss', 'osteocyte-death', 'causes', 'kills', { timeScale: 'hours' }),
      e('osteocyte-death', 'collapse', 'conditional', 'weakens bone until', { qualifiers: ['weight-bearing bone', 'larger lesions'], timeScale: 'weeks' }),
      e('collapse', 'groin-pain', 'causes', 'produces'),
      e('collapse', 'secondary-oa', 'causes', 'leads to', { timeScale: 'chronic' }),
    ],
  ),

  // ───────────────────────── Osteoporosis ─────────────────────────
  graph(
    'cond.osteoporosis', ['src.osteoporosis-bhof-2022', 'src.hip-fracture-aaos-2022', 'src.openstax-ap2e'], ['remodeling-imbalance', 'estrogen-loss', 'endocrine-causes', 'calcium-vitd', 'fall'],
    'Osteoporosis develops when bone resorption outpaces formation over years. Estrogen loss after menopause, aging, glucocorticoids, low calcium and vitamin D, inactivity and endocrine diseases such as hyperparathyroidism and hyperthyroidism tip the balance. Bone becomes thin and porous and breaks with little force. A fall from standing then causes a hip, wrist or vertebral fracture. Hip fracture leads to immobility, with risks of delirium, pneumonia, venous clots and loss of independence. Multiple vertebral fractures cause kyphosis, which can reduce lung capacity and cause early fullness when eating. Treatments such as bisphosphonates slow resorption.',
    [
      o('remodeling-imbalance', 'skeletal', 'trigger', 'Resorption outpaces formation', 'Osteoclasts remove more bone than osteoblasts replace, year after year.', { refs: ['cond.osteoporosis', 'phys.bone-remodeling', 'tool.bone-remodeling-lab'] }),
      o('estrogen-loss', 'reproductive', 'mechanism', 'Estrogen loss after menopause', 'Falling estrogen releases the brake on osteoclasts, speeding loss of spongy bone.', { refs: ['phys.puberty-and-menopause', 'phys.sex-hormones'] }),
      o('endocrine-causes', 'endocrine', 'mechanism', 'Glucocorticoid and hormone excess', 'Glucocorticoids suppress bone formation; excess parathyroid or thyroid hormone speeds resorption.', { refs: ['cond.cushing-syndrome', 'cond.hyperparathyroidism', 'cond.hyperthyroidism', 'drug.systemic-corticosteroids'] }),
      o('calcium-vitd', 'digestive', 'mechanism', 'Low calcium and vitamin D absorption', 'Poor intake, malabsorption or little sunlight reduce calcium absorption; parathyroid hormone rises and draws calcium from bone.', { refs: ['phys.calcium-homeostasis', 'cond.celiac-disease', 'drug.calcium-and-vitamin-d-supplements'] }),
      o('porous-bone', 'skeletal', 'mechanism', 'Thin, disconnected trabeculae', 'Bone mass falls and its internal architecture weakens, so strength drops more than density.', { refs: ['proc.bone-density-scan', 'anat.bone-tissue'] }),
      o('fall', 'nervous', 'trigger', 'Fall from standing height', 'Poor balance, weak muscles, sedating medicines and poor vision make falls more likely in older adults.', { refs: ['cond.sarcopenia', 'phys.gait-cycle'] }),
      o('fragility-fracture', 'skeletal', 'complication', 'Hip, wrist or spine fragility fracture', 'Weak bone breaks under forces that a healthy skeleton would withstand.', { refs: ['cond.hip-fracture', 'cond.distal-radius-fracture', 'cond.spinal-fracture'] }),
      o('immobility', 'cardiovascular', 'complication', 'Immobility after hip fracture', 'Bed rest and surgery bring risks of venous clots, pneumonia, pressure injury and delirium.', { qualifiers: ['hip fracture', 'older adults'], refs: ['cond.deep-vein-thrombosis', 'cond.pneumonia', 'find.delirium', 'cond.pressure-injury'] }),
      a('kyphosis-lungs', 'respiratory', 'complication', 'Kyphosis reduces lung capacity', 'Multiple wedge-shaped vertebrae bend the spine forward, compressing the chest and abdomen.', { qualifiers: ['multiple vertebral fractures'], refs: ['find.spinal-curvature', 'phys.lung-volumes'] }),
      o('antiresorptive', 'skeletal', 'intervention', 'Bisphosphonates slow bone resorption', 'Antiresorptive drugs reduce osteoclast activity and lower the risk of further fractures.', { refs: ['drug.bisphosphonates'] }),
    ],
    [
      e('estrogen-loss', 'remodeling-imbalance', 'causes', 'accelerates'),
      e('endocrine-causes', 'remodeling-imbalance', 'contributes', 'tips the balance toward'),
      e('calcium-vitd', 'remodeling-imbalance', 'contributes', 'raised PTH increases resorption'),
      e('remodeling-imbalance', 'porous-bone', 'causes', 'thins bone', { timeScale: 'chronic' }),
      e('porous-bone', 'fragility-fracture', 'contributes', 'lowers the force needed for'),
      e('fall', 'fragility-fracture', 'causes', 'triggers', { timeScale: 'seconds' }),
      e('fragility-fracture', 'immobility', 'conditional', 'leads to', { qualifiers: ['hip fracture'], timeScale: 'days' }),
      e('fragility-fracture', 'kyphosis-lungs', 'conditional', 'bends the spine, reducing', { qualifiers: ['multiple vertebral fractures'], timeScale: 'chronic' }),
      e('remodeling-imbalance', 'antiresorptive', 'associated', 'is treated with'),
      e('antiresorptive', 'remodeling-imbalance', 'compensates', 'slows'),
    ],
  ),

  // ───────────────────────── Osteomalacia and rickets ─────────────────────────
  graph(
    'cond.osteomalacia', ['src.openstax-ap2e', 'src.tietz', 'src.kdigo-ckd-2024'], ['unmineralized-osteoid', 'low-vitamin-d', 'malabsorption', 'kidney-activation'],
    'Osteomalacia and rickets usually begin with too little vitamin D, from limited sunlight on the skin, poor diet or malabsorption in the gut, or with failed activation of vitamin D or phosphate loss in the kidney. Less active vitamin D means less calcium and phosphate absorbed from the gut. Parathyroid hormone rises to keep blood calcium up, which makes the kidneys lose phosphate. With too little calcium and phosphate, new bone matrix cannot mineralize, so bone softens, causing pain, pseudofractures and, in children, bowed legs and widened growth plates. Low phosphate weakens muscles. In severe cases low calcium causes tetany and seizures.',
    [
      o('low-vitamin-d', 'integumentary', 'trigger', 'Too little vitamin D made or eaten', 'Little sunlight on the skin, covered or dark skin at high latitude, or a poor diet leave vitamin D low.', { refs: ['cond.osteomalacia', 'phys.vitamin-d-synthesis'] }),
      o('malabsorption', 'digestive', 'trigger', 'Malabsorption of vitamin D and calcium', 'Gut diseases such as celiac disease, or surgery, reduce absorption of fat-soluble vitamin D and of calcium.', { qualifiers: ['some patients'], refs: ['cond.celiac-disease', 'phys.digestion-and-absorption'] }),
      o('kidney-activation', 'renal', 'trigger', 'Kidney fails to activate vitamin D or keep phosphate', 'Chronic kidney disease reduces activation of vitamin D; some inherited or tumor-related disorders make the kidney waste phosphate.', { qualifiers: ['kidney disease or phosphate-wasting disorders'], refs: ['cond.chronic-kidney-disease', 'cond.hypophosphatemia'] }),
      o('gut-absorption', 'digestive', 'mechanism', 'Less calcium and phosphate absorbed', 'Without enough active vitamin D the gut absorbs much less calcium and phosphate.', { refs: ['phys.calcium-homeostasis'] }),
      o('secondary-hpt', 'endocrine', 'compensation', 'Secondary hyperparathyroidism from low vitamin D', 'The parathyroid glands sense low calcium and release more hormone, which keeps blood calcium near normal but wastes phosphate in urine.', { refs: ['anat.parathyroid-glands', 'lab.calcium', 'lab.phosphate'] }),
      o('unmineralized-osteoid', 'skeletal', 'mechanism', 'Bone matrix fails to mineralize', 'Osteoid is laid down but not hardened, so bone becomes soft and bends or cracks.', { refs: ['phys.bone-mineralization', 'lab.alp'] }),
      o('pseudofractures', 'skeletal', 'finding', 'Bone pain and pseudofractures', 'Soft bone aches and develops lucent bands (Looser zones) that can progress to true fractures.', { refs: ['find.bone-pain', 'proc.skeletal-radiography'] }),
      o('rickets-growth', 'skeletal', 'complication', 'Bowed legs and widened growth plates', 'In children the growth-plate cartilage fails to mineralize, so the ends of bones splay and legs bow.', { qualifiers: ['children'], refs: ['anat.growth-plate', 'find.limb-deformity'] }),
      o('phosphate-weakness', 'muscular', 'finding', 'Proximal weakness and waddling gait', 'Low phosphate and vitamin D impair muscle function, especially hip and shoulder muscles.', { refs: ['find.proximal-weakness'] }),
      a('tetany', 'nervous', 'complication', 'Tetany and seizures from low calcium', 'When compensation fails, low blood calcium makes nerves fire too easily, causing cramps, spasms and seizures.', { qualifiers: ['severe deficiency'], refs: ['cond.hypocalcemia', 'find.tetany', 'lab.ionized-calcium'] }),
    ],
    [
      e('low-vitamin-d', 'gut-absorption', 'causes', 'reduces'),
      e('malabsorption', 'gut-absorption', 'causes', 'reduces'),
      e('kidney-activation', 'gut-absorption', 'contributes', 'less active vitamin D reduces'),
      e('gut-absorption', 'secondary-hpt', 'causes', 'low calcium stimulates', { timeScale: 'weeks' }),
      e('secondary-hpt', 'gut-absorption', 'compensates', 'holds blood calcium up despite'),
      e('secondary-hpt', 'unmineralized-osteoid', 'contributes', 'phosphate loss worsens'),
      e('gut-absorption', 'unmineralized-osteoid', 'causes', 'starves mineralization', { timeScale: 'chronic' }),
      e('kidney-activation', 'unmineralized-osteoid', 'contributes', 'phosphate wasting impairs'),
      e('unmineralized-osteoid', 'pseudofractures', 'causes', 'leads to'),
      e('unmineralized-osteoid', 'rickets-growth', 'conditional', 'deforms the growing skeleton', { qualifiers: ['before growth plates close'] }),
      e('gut-absorption', 'phosphate-weakness', 'contributes', 'low phosphate weakens muscle'),
      e('gut-absorption', 'tetany', 'conditional', 'when compensation fails, causes', { qualifiers: ['severe deficiency'] }),
    ],
    'Adults (osteomalacia) and children (rickets)',
  ),

  // ───────────────────────── Osteomyelitis ─────────────────────────
  graph(
    'cond.osteomyelitis', ['src.vertebral-osteomyelitis-idsa-2015', 'src.diabetic-foot-iwgdf-2023', 'src.openstax-microbiology'], ['bone-seeding', 'foot-ulcer-source'],
    'Osteomyelitis begins when bacteria reach bone through the blood, from a nearby diabetic foot ulcer or pressure injury, or directly through an open fracture or surgery. In bone, bacteria form biofilm and set off inflammation inside a rigid space, raising pressure and cutting blood flow, so pieces of bone die and shelter bacteria from antibiotics. Inflammation raises CRP and ESR, and bacteria may enter the blood, causing bacteremia and sepsis, and sometimes infecting heart valves. In the spine, infection can spread to the epidural space and compress the spinal cord, causing weakness and bladder dysfunction. Chronic infection can cause pathological fractures. Treatment combines long antibiotic courses with surgical removal of dead bone.',
    [
      o('bone-seeding', 'skeletal', 'trigger', 'Bacteria reach bone', 'Through the blood, from a nearby wound or ulcer, or directly in an open fracture or operation.', { refs: ['cond.osteomyelitis', 'cond.open-fracture'] }),
      o('foot-ulcer-source', 'integumentary', 'trigger', 'Spread from a diabetic foot ulcer', 'Neuropathy and poor blood flow let an ulcer deepen until it reaches bone.', { qualifiers: ['diabetes with neuropathy or ischemia'], refs: ['cond.diabetic-foot-ulcer', 'proc.diabetic-foot-examination'] }),
      o('biofilm', 'lymphatic-immune', 'mechanism', 'Biofilm and inflammation in bone', 'Bacteria stick to bone or implants in a protective film; neutrophils and cytokines inflame the marrow.', { refs: ['phys.innate-immunity', 'phys.antimicrobial-resistance'] }),
      o('bone-ischemia', 'skeletal', 'mechanism', 'Pressure cuts blood flow; bone dies', 'Inflammation in rigid bone compresses vessels and dead bone (sequestrum) forms, which antibiotics penetrate poorly.', { refs: ['find.bone-pain', 'proc.debridement'] }),
      o('inflammatory-markers', 'hematology-labs', 'finding', 'Raised CRP and ESR', 'Inflammatory markers rise and are used to follow response; the white cell count may be normal.', { refs: ['lab.crp', 'lab.esr', 'lab.wbc-count'] }),
      o('bacteremia', 'cardiovascular', 'complication', 'Bacteremia and sepsis from infected bone', 'Bacteria in the blood can cause a dysregulated host response with low blood pressure and organ dysfunction.', { qualifiers: ['acute hematogenous or severe infection'], refs: ['cond.sepsis', 'lab.blood-culture'] }),
      a('endocarditis', 'cardiovascular', 'complication', 'Seeding of heart valves', 'Staphylococcal bacteremia can infect heart valves, and a valve infection can also seed the spine.', { qualifiers: ['Staphylococcus aureus bacteremia'] }),
      o('epidural-abscess', 'nervous', 'complication', 'Epidural abscess compressing the cord', 'Vertebral infection spreads into the spinal canal, compressing the cord or nerve roots: weakness, numbness, bladder dysfunction.', { qualifiers: ['vertebral osteomyelitis'], refs: ['cond.spinal-cord-injury', 'cond.cauda-equina-syndrome', 'proc.musculoskeletal-mri'] }),
      a('chronic-sinus', 'integumentary', 'complication', 'Draining sinus and pathological fracture', 'Chronic infection tracks to the skin as a sinus and weakens the bone so it can break.', { qualifiers: ['chronic osteomyelitis'], refs: ['cond.pathological-fracture'] }),
      o('treatment', 'lymphatic-immune', 'intervention', 'Long antibiotics and debridement', 'Weeks of organism-directed antibiotics, with surgery to drain pus and remove dead bone.', { refs: ['drug.antibiotic-classes', 'proc.debridement', 'proc.antimicrobial-stewardship'] }),
    ],
    [
      e('foot-ulcer-source', 'bone-seeding', 'causes', 'spreads contiguously to'),
      e('bone-seeding', 'biofilm', 'causes', 'establishes', { timeScale: 'days' }),
      e('biofilm', 'bone-ischemia', 'causes', 'raises pressure, killing bone'),
      e('biofilm', 'inflammatory-markers', 'causes', 'cytokines raise'),
      e('biofilm', 'bacteremia', 'conditional', 'releases bacteria into blood', { qualifiers: ['acute or severe infection'] }),
      e('bacteremia', 'endocarditis', 'conditional', 'may seed', { qualifiers: ['Staphylococcus aureus'] }),
      e('biofilm', 'epidural-abscess', 'conditional', 'spreads into the spinal canal', { qualifiers: ['vertebral infection'], timeScale: 'days' }),
      e('bone-ischemia', 'chronic-sinus', 'conditional', 'sequestrum sustains', { qualifiers: ['chronic infection'], timeScale: 'chronic' }),
      e('bone-seeding', 'treatment', 'associated', 'is treated with'),
      e('treatment', 'biofilm', 'compensates', 'clears'),
    ],
  ),

  // ───────────────────────── Septic arthritis ─────────────────────────
  graph(
    'cond.septic-arthritis', ['src.septic-arthritis-jama-2007', 'src.ssc-2021', 'src.sepsis3-2016'], ['joint-seeding'],
    'Septic arthritis starts when bacteria reach a joint through the blood, from nearby bone, or directly through an injection, surgery or a wound. The synovium is quickly inflamed and neutrophils fill the joint with pus. Their enzymes and bacterial toxins digest the joint cartilage within days, leading to permanent damage and later osteoarthritis. The infected joint is hot, swollen and extremely painful. Inflammation raises blood markers, and bacteria may spread into the blood, causing sepsis with low blood pressure, kidney injury and confusion, especially in older adults. Drainage of the joint and antibiotics stop the process.',
    [
      o('joint-seeding', 'skeletal', 'trigger', 'Bacteria enter a joint', 'Through the blood, from adjacent bone, or directly by injection, surgery or a penetrating wound.', { refs: ['cond.septic-arthritis', 'anat.synovial-joints'] }),
      o('synovitis-pus', 'lymphatic-immune', 'mechanism', 'Pus fills the joint', 'Neutrophils pour into the synovial fluid and release proteases; the joint fills with purulent fluid.', { refs: ['lab.synovial-fluid-analysis', 'proc.joint-aspiration'] }),
      o('hot-joint', 'skeletal', 'finding', 'Hot, swollen joint painful to move', 'The joint is warm, swollen and too painful for even small passive movement.', { refs: ['find.joint-effusion', 'find.joint-pain'] }),
      o('cartilage-loss', 'skeletal', 'complication', 'Cartilage digested within days', 'Proteases and toxins break down articular cartilage, which cannot regenerate well.', { refs: ['anat.articular-cartilage', 'phys.cartilage-physiology'] }),
      o('septic-oa', 'skeletal', 'complication', 'Post-infective joint destruction', 'Damaged cartilage leads to stiffness, deformity and secondary osteoarthritis.', { qualifiers: ['delayed or severe infection'], refs: ['cond.osteoarthritis'] }),
      o('blood-markers', 'hematology-labs', 'finding', 'Raised CRP, white cells, bacteremia', 'CRP, ESR and often the white cell count rise; blood cultures may grow the organism.', { refs: ['lab.crp', 'lab.wbc-count', 'lab.blood-culture'] }),
      o('joint-sepsis', 'cardiovascular', 'complication', 'Sepsis from an infected joint', 'Spread to the blood can cause vasodilation, low blood pressure and organ dysfunction.', { qualifiers: ['some patients', 'older adults and immunosuppressed at higher risk'], refs: ['cond.sepsis', 'cond.septic-shock', 'lab.lactate'] }),
      a('kidney-confusion', 'renal', 'complication', 'Kidney injury in septic arthritis', 'Low blood pressure and inflammation reduce kidney function.', { qualifiers: ['sepsis'], refs: ['cond.acute-kidney-injury', 'lab.creatinine'] }),
      o('drainage', 'skeletal', 'intervention', 'Joint drainage and antibiotics', 'Needle, arthroscopic or open washout removes pus; antibiotics treat the organism.', { refs: ['proc.joint-aspiration', 'drug.antibiotic-classes'] }),
    ],
    [
      e('joint-seeding', 'synovitis-pus', 'causes', 'triggers', { timeScale: 'hours' }),
      e('synovitis-pus', 'hot-joint', 'causes', 'produces'),
      e('synovitis-pus', 'cartilage-loss', 'causes', 'enzymes digest', { timeScale: 'days' }),
      e('cartilage-loss', 'septic-oa', 'causes', 'leads to', { timeScale: 'chronic' }),
      e('synovitis-pus', 'blood-markers', 'causes', 'raises'),
      e('synovitis-pus', 'joint-sepsis', 'conditional', 'spreads to the blood, causing', { qualifiers: ['bacteremia'] }),
      e('joint-sepsis', 'kidney-confusion', 'conditional', 'underperfuses the kidneys', { qualifiers: ['sepsis with hypotension'] }),
      e('hot-joint', 'drainage', 'associated', 'prompts aspiration and'),
      e('drainage', 'synovitis-pus', 'compensates', 'removes'),
    ],
  ),

  // ───────────────────────── Osteoarthritis ─────────────────────────
  graph(
    'cond.osteoarthritis', ['src.osteoarthritis-acr-2019', 'src.openstax-ap2e'], ['joint-loading'],
    'Osteoarthritis develops when joint loading, from age, obesity, previous injury or malalignment, exceeds the ability of cartilage to repair. Cartilage thins and the bone beneath thickens and grows spurs, while low-grade synovial inflammation adds to pain. Pain comes from bone, synovium and capsule, and in some people the nervous system amplifies it. Pain leads to less activity, which weakens muscles, adds weight and raises cardiovascular risk, and weak muscles and stiff joints contribute to falls. Treatment with oral anti-inflammatory drugs can cause gut bleeding and kidney injury in people at risk. Exercise and weight loss break this cycle, and joint replacement helps end-stage hip and knee disease.',
    [
      o('joint-loading', 'skeletal', 'trigger', 'Load exceeds cartilage repair', 'Age, obesity, past injury, malalignment and repetitive loading stress the joint beyond what cartilage can repair.', { refs: ['cond.osteoarthritis', 'phys.joint-mechanics', 'cond.obesity'] }),
      o('cartilage-thinning', 'skeletal', 'mechanism', 'Cartilage fibrillates and thins', 'Chondrocytes lose the balance of matrix building and breakdown; the surface roughens and thins.', { refs: ['anat.articular-cartilage', 'phys.cartilage-physiology'] }),
      o('osteophytes', 'skeletal', 'mechanism', 'Subchondral sclerosis and osteophytes', 'The bone under the cartilage thickens and bony spurs grow at the joint edges.', { refs: ['proc.skeletal-radiography', 'find.bony-crepitus'] }),
      a('synovitis-oa', 'lymphatic-immune', 'mechanism', 'Low-grade synovial inflammation', 'Cartilage fragments and stress signals inflame the synovium, causing effusions and pain.', { refs: ['find.joint-effusion', 'phys.inflammation'] }),
      o('use-pain', 'nervous', 'finding', 'Use-related pain and brief stiffness', 'Pain worsens with activity and eases with rest; stiffness after rest lasts minutes.', { refs: ['find.joint-pain', 'find.morning-stiffness'] }),
      a('sensitization', 'nervous', 'mechanism', 'Central pain sensitization', 'Long-standing pain input can make the spinal cord and brain amplify pain signals.', { qualifiers: ['some patients'], refs: ['phys.pain-pathways'] }),
      o('inactivity', 'muscular', 'complication', 'Inactivity and muscle weakness', 'Avoiding painful activity weakens the muscles that protect the joint, worsening load on cartilage.', { refs: ['phys.muscle-hypertrophy-and-atrophy', 'proc.physical-therapy'] }),
      o('oa-cardiometabolic', 'cardiovascular', 'complication', 'Weight gain and cardiovascular risk', 'Less activity is associated with weight gain, poorer fitness and higher cardiovascular risk.', { qualifiers: ['associated, not inevitable'] }),
      a('nsaid-harm', 'digestive', 'complication', 'Gut bleeding and kidney injury from NSAIDs', 'Oral NSAIDs can cause ulcers and bleeding and reduce kidney blood flow, especially in older adults.', { qualifiers: ['oral NSAIDs', 'older or at-risk patients'], refs: ['drug.nsaids', 'cond.upper-gi-bleeding', 'cond.acute-kidney-injury'] }),
      o('exercise-replacement', 'muscular', 'intervention', 'Exercise, weight loss, joint replacement', 'Strengthening and weight loss reduce pain and load; replacement treats end-stage hip and knee disease.', { refs: ['proc.joint-replacement', 'dev.mobility-aids'] }),
    ],
    [
      e('joint-loading', 'cartilage-thinning', 'causes', 'wears and degrades', { timeScale: 'chronic' }),
      e('cartilage-thinning', 'osteophytes', 'causes', 'unloads stress onto bone, causing'),
      e('cartilage-thinning', 'synovitis-oa', 'contributes', 'fragments inflame'),
      e('osteophytes', 'use-pain', 'causes', 'bone and capsule generate'),
      e('synovitis-oa', 'use-pain', 'contributes', 'adds to'),
      e('use-pain', 'sensitization', 'conditional', 'can amplify through', { qualifiers: ['long-standing pain'] }),
      e('use-pain', 'inactivity', 'causes', 'discourages activity, leading to'),
      e('inactivity', 'joint-loading', 'contributes', 'weak muscles worsen'),
      e('inactivity', 'oa-cardiometabolic', 'associated', 'is linked with'),
      e('use-pain', 'nsaid-harm', 'conditional', 'treated with oral NSAIDs, risks', { qualifiers: ['at-risk patients'] }),
      e('use-pain', 'exercise-replacement', 'associated', 'is managed by'),
      e('exercise-replacement', 'inactivity', 'compensates', 'reverses'),
    ],
  ),

  // ───────────────────────── Rheumatoid arthritis ─────────────────────────
  graph(
    'cond.rheumatoid-arthritis', ['src.ra-acr-2021', 'src.janeway-immunobiology', 'src.openstax-ap2e'], ['autoimmunity'],
    'Rheumatoid arthritis begins with a loss of immune tolerance, often with anti-CCP antibodies and rheumatoid factor. Immune cells inflame the synovium and release cytokines such as tumor necrosis factor and interleukin-6. In the joints, an invasive pannus and activated osteoclasts erode cartilage and bone, causing swelling, long morning stiffness and deformity, and loose ligaments can destabilize the upper neck and threaten the spinal cord. The same cytokines circulate: they raise CRP and ESR, cause anemia of chronic disease and fatigue, speed atherosclerosis, and promote bone loss. Lungs can develop interstitial disease. Disease-modifying drugs damp the inflammation but raise infection risk.',
    [
      o('autoimmunity', 'lymphatic-immune', 'trigger', 'Loss of tolerance to citrullinated proteins', 'Genetic risk and smoking promote autoantibodies (anti-CCP, rheumatoid factor) years before joint symptoms.', { refs: ['cond.rheumatoid-arthritis', 'phys.immune-tolerance', 'find.positive-autoantibodies'] }),
      o('synovitis-ra', 'skeletal', 'mechanism', 'Symmetrical small-joint synovitis', 'T cells, B cells and macrophages inflame the synovium of hands, wrists and feet, which swells and thickens.', { refs: ['anat.synovial-joints', 'find.morning-stiffness', 'find.joint-effusion'] }),
      o('cytokines-ra', 'lymphatic-immune', 'mechanism', 'TNF and interleukin-6 released', 'Inflammatory cytokines drive joint damage locally and act throughout the body.', { refs: ['phys.cytokines', 'drug.dmards'] }),
      o('erosions', 'skeletal', 'complication', 'Pannus erodes cartilage and bone', 'Invasive synovium and activated osteoclasts erode joint margins, leading to deformity.', { refs: ['proc.skeletal-radiography', 'find.limb-deformity'] }),
      a('atlantoaxial', 'nervous', 'complication', 'Atlantoaxial instability and cord risk', 'Erosion of ligaments in the upper neck lets C1 slip on C2, which can compress the spinal cord.', { qualifiers: ['long-standing disease'], refs: ['anat.spinal-cord', 'anat.vertebral-column'] }),
      o('acute-phase', 'hematology-labs', 'finding', 'Raised CRP and ESR; anemia', 'Interleukin-6 drives the liver to make CRP and traps iron, causing anemia of chronic disease.', { refs: ['lab.crp', 'lab.esr', 'cond.anemia-of-chronic-disease'] }),
      o('ra-atherosclerosis', 'cardiovascular', 'complication', 'Accelerated atherosclerosis', 'Chronic inflammation is associated with higher rates of heart attack and stroke.', { qualifiers: ['associated with disease activity'] }),
      o('ra-lung', 'respiratory', 'complication', 'Rheumatoid interstitial lung disease', 'Inflammation and scarring of lung tissue cause breathlessness and cough.', { qualifiers: ['some patients'], refs: ['cond.interstitial-lung-disease'] }),
      a('ra-bone-loss', 'skeletal', 'complication', 'Generalized bone loss', 'Cytokines, inactivity and glucocorticoid treatment reduce bone mass.', { refs: ['cond.osteoporosis'] }),
      o('dmard-infection', 'lymphatic-immune', 'intervention', 'DMARDs damp inflammation, raise infection risk', 'Methotrexate and biologic drugs control disease but increase the risk of serious and opportunistic infections.', { refs: ['drug.dmards', 'drug.immunosuppressants', 'cond.secondary-immunodeficiency'] }),
    ],
    [
      e('autoimmunity', 'synovitis-ra', 'causes', 'inflames', { timeScale: 'chronic' }),
      e('synovitis-ra', 'cytokines-ra', 'causes', 'releases'),
      e('cytokines-ra', 'erosions', 'causes', 'activates osteoclasts and pannus'),
      e('erosions', 'atlantoaxial', 'conditional', 'loosens upper neck ligaments', { qualifiers: ['long-standing disease'] }),
      e('cytokines-ra', 'acute-phase', 'causes', 'drives liver and iron changes'),
      e('cytokines-ra', 'ra-atherosclerosis', 'contributes', 'promotes'),
      e('cytokines-ra', 'ra-lung', 'conditional', 'can inflame lung tissue', { qualifiers: ['some patients'] }),
      e('cytokines-ra', 'ra-bone-loss', 'contributes', 'promotes'),
      e('cytokines-ra', 'dmard-infection', 'associated', 'is targeted by'),
      e('dmard-infection', 'cytokines-ra', 'compensates', 'suppresses'),
    ],
  ),

  // ───────────────────────── Gout ─────────────────────────
  graph(
    'cond.gout', ['src.gout-acr-2020', 'src.openstax-ap2e'], ['high-urate'],
    'Gout rests on persistently high serum urate, usually because the kidneys excrete too little, made worse by chronic kidney disease, diuretics, alcohol, obesity and metabolic syndrome. Urate crystallizes as needles in cool peripheral joints. Crystals shed into a joint activate macrophages, which release interleukin-1 and call in neutrophils, causing a sudden, very painful, hot joint with raised inflammatory markers and sometimes fever. Without urate lowering, crystals build up as tophi that erode bone, and urate can form kidney stones. Gout is associated with cardiovascular disease. Flare treatment with NSAIDs or colchicine can harm the gut and kidneys in some patients.',
    [
      o('high-urate', 'renal', 'trigger', 'Persistently high serum urate', 'Usually reduced kidney excretion of uric acid, worsened by kidney disease, diuretics, alcohol and obesity.', { refs: ['cond.gout', 'cond.chronic-kidney-disease', 'drug.thiazide-diuretics', 'phys.tubular-reabsorption-and-secretion'] }),
      a('metabolic-links', 'endocrine', 'mechanism', 'Obesity and insulin resistance', 'Insulin resistance reduces kidney urate excretion; obesity and metabolic syndrome cluster with gout.', { refs: ['cond.metabolic-syndrome', 'cond.obesity'] }),
      o('urate-crystals', 'skeletal', 'mechanism', 'Needle-shaped urate crystals form', 'Above saturation, monosodium urate crystallizes in and around joints, favored by cool peripheral joints.', { refs: ['lab.synovial-fluid-analysis', 'proc.joint-aspiration'] }),
      o('inflammasome', 'lymphatic-immune', 'mechanism', 'Crystals trigger interleukin-1 release', 'Macrophages engulf crystals and activate the inflammasome; interleukin-1 recruits neutrophils.', { refs: ['phys.innate-immunity', 'phys.cytokines', 'colchicine'] }),
      o('podagra', 'skeletal', 'finding', 'Sudden hot, swollen big toe', 'Intense pain, swelling and redness peak within about a day, classically at the base of the big toe.', { refs: ['find.joint-pain', 'find.joint-effusion'] }),
      a('flare-labs', 'hematology-labs', 'finding', 'Raised CRP and white cells in a flare', 'Inflammatory markers and sometimes temperature rise, mimicking infection.', { refs: ['lab.crp', 'lab.wbc-count', 'find.fever'] }),
      o('tophi', 'skeletal', 'complication', 'Tophi and bone erosion', 'Untreated, crystal deposits accumulate as tophi that erode bone and deform joints.', { qualifiers: ['years of untreated hyperuricemia'] }),
      o('urate-stones', 'renal', 'complication', 'Uric acid kidney stones', 'Concentrated, acidic urine lets uric acid crystallize in the urinary tract.', { qualifiers: ['some patients'], refs: ['cond.kidney-stones'] }),
      a('gout-cv', 'cardiovascular', 'complication', 'Association with cardiovascular disease', 'People with gout have more hypertension and cardiovascular disease; causation is not established.', { qualifiers: ['association'] }),
      o('urate-lowering', 'renal', 'intervention', 'Urate-lowering therapy to target', 'Lowering urate over time dissolves crystals and prevents flares and tophi.', { refs: ['drug.urate-lowering-therapy'] }),
      a('flare-drug-harm', 'digestive', 'complication', 'NSAID and colchicine side effects', 'Flare drugs can cause gut upset or bleeding and, with kidney disease or interacting drugs, toxicity.', { qualifiers: ['kidney disease', 'interacting drugs'], refs: ['drug.nsaids', 'colchicine'] }),
    ],
    [
      e('high-urate', 'metabolic-links', 'associated', 'clusters with'),
      e('metabolic-links', 'high-urate', 'contributes', 'reduces urate excretion, raising'),
      e('high-urate', 'urate-crystals', 'causes', 'supersaturates, forming', { timeScale: 'chronic' }),
      e('urate-crystals', 'inflammasome', 'causes', 'activates', { timeScale: 'hours' }),
      e('inflammasome', 'podagra', 'causes', 'produces a flare'),
      e('inflammasome', 'flare-labs', 'causes', 'raises'),
      e('urate-crystals', 'tophi', 'conditional', 'accumulate as', { qualifiers: ['untreated for years'] }),
      e('high-urate', 'urate-stones', 'conditional', 'crystallizes in urine as', { qualifiers: ['acidic, concentrated urine'] }),
      e('high-urate', 'gout-cv', 'associated', 'is associated with'),
      e('high-urate', 'urate-lowering', 'associated', 'is treated with'),
      e('urate-lowering', 'high-urate', 'compensates', 'lowers'),
      e('podagra', 'flare-drug-harm', 'conditional', 'treated with drugs that may cause', { qualifiers: ['at-risk patients'] }),
    ],
  ),

  // ───────────────────────── Ankylosing spondylitis ─────────────────────────
  graph(
    'cond.ankylosing-spondylitis', ['src.axial-spa-2022', 'src.atls-10', 'src.openstax-ap2e'], ['hla-b27'],
    'Ankylosing spondylitis arises in genetically susceptible people, often HLA-B27 positive, through the interleukin-23 and interleukin-17 pathway and tumor necrosis factor. Inflammation at the sacroiliac joints, vertebral corners and tendon attachments causes inflammatory back pain and stiffness. Healing lays down new bone that bridges the vertebrae, fusing the spine, while bone inside the vertebrae thins, so the spine is rigid and fragile and can fracture after minor trauma, threatening the spinal cord. The same inflammatory process can affect the eye (anterior uveitis), skin (psoriasis) and gut (inflammatory bowel disease), and rarely the aortic valve and heart conduction. Fused rib joints limit chest expansion.',
    [
      o('hla-b27', 'lymphatic-immune', 'trigger', 'HLA-B27 and IL-23/IL-17 inflammation', 'Genetic susceptibility, especially HLA-B27, and gut and mechanical factors activate the interleukin-23/interleukin-17 axis.', { refs: ['cond.ankylosing-spondylitis', 'phys.cytokines'] }),
      o('enthesitis', 'skeletal', 'mechanism', 'Sacroiliitis and enthesitis', 'Inflammation at the sacroiliac joints, vertebral corners and tendon insertions causes pain and stiffness.', { refs: ['proc.musculoskeletal-mri', 'find.back-pain', 'find.morning-stiffness'] }),
      o('new-bone', 'skeletal', 'mechanism', 'Syndesmophytes fuse the spine', 'Healing inflammation lays down bone that bridges vertebrae; the spine stiffens and may stoop.', { refs: ['anat.vertebral-column', 'find.spinal-curvature'] }),
      a('trabecular-loss', 'skeletal', 'mechanism', 'Bone loss inside vertebrae', 'Inflammation and reduced movement thin the internal bone even as the outside fuses.', { refs: ['cond.osteoporosis'] }),
      o('rigid-fracture', 'skeletal', 'complication', 'Unstable fracture of a fused spine', 'A rigid, brittle spine breaks through all columns after minor trauma, often at the neck.', { qualifiers: ['after even minor falls'], refs: ['cond.spinal-fracture', 'proc.spinal-motion-restriction'] }),
      o('cord-injury-as', 'nervous', 'complication', 'Spinal cord injury after fracture', 'Displacement or bleeding into the canal can compress the cord, sometimes hours after the fall.', { qualifiers: ['unstable fracture'], refs: ['cond.spinal-cord-injury'] }),
      o('uveitis', 'nervous', 'complication', 'Acute anterior uveitis', 'A painful red eye with light sensitivity and blurred vision; it needs urgent eye care.', { qualifiers: ['some patients', 'recurrent'] }),
      a('gut-skin', 'digestive', 'complication', 'Inflammatory bowel disease and psoriasis', 'The same immune pathways can inflame the gut and skin.', { qualifiers: ['some patients'], refs: ['cond.inflammatory-bowel-disease', 'cond.psoriasis'] }),
      a('aortic-conduction', 'cardiovascular', 'complication', 'Aortic valve leak and conduction block', 'Inflammation of the aortic root and conducting tissue can cause valve regurgitation or heart block.', { qualifiers: ['rare'], refs: ['third-degree-av-block'] }),
      a('chest-restriction', 'respiratory', 'complication', 'Reduced chest expansion', 'Fused costovertebral joints limit rib movement; breathing relies more on the diaphragm.', { qualifiers: ['advanced disease'], refs: ['anat.chest-wall', 'phys.lung-volumes'] }),
    ],
    [
      e('hla-b27', 'enthesitis', 'causes', 'inflames', { timeScale: 'chronic' }),
      e('enthesitis', 'new-bone', 'causes', 'heals with new bone that'),
      e('enthesitis', 'trabecular-loss', 'contributes', 'thins vertebral bone'),
      e('new-bone', 'rigid-fracture', 'contributes', 'concentrates force, allowing'),
      e('trabecular-loss', 'rigid-fracture', 'contributes', 'weakens bone, allowing'),
      e('rigid-fracture', 'cord-injury-as', 'conditional', 'displaces and compresses the cord', { qualifiers: ['unstable fracture or epidural bleed'], timeScale: 'hours' }),
      e('hla-b27', 'uveitis', 'associated', 'is associated with'),
      e('hla-b27', 'gut-skin', 'associated', 'shares pathways with'),
      e('hla-b27', 'aortic-conduction', 'associated', 'rarely involves'),
      e('new-bone', 'chest-restriction', 'conditional', 'fuses rib joints, limiting', { qualifiers: ['advanced disease'] }),
    ],
  ),

  // ───────────────────────── Disc herniation and sciatica ─────────────────────────
  graph(
    'cond.disc-herniation', ['src.disc-herniation-nass-2014', 'src.low-back-pain-acp-2017', 'src.openstax-ap2e'], ['disc-degeneration'],
    'A disc herniation starts with an aging, fissured disc whose soft center is pushed out by bending and lifting loads. The displaced material presses on a nerve root and releases inflammatory chemicals, causing radiating leg pain, numbness in a dermatome, weakness and reduced reflexes. Pain changes posture and gait and is often associated with reduced activity and sleep. A large central herniation can compress the cauda equina, the bundle of nerve roots below the spinal cord, disturbing bladder, bowel and sexual function, which is an emergency. In most people the herniated material is resorbed over weeks to months and symptoms settle; surgery is reserved for persistent or dangerous compression.',
    [
      o('disc-degeneration', 'skeletal', 'trigger', 'Fissured disc under bending load', 'An aging disc with tears in its fibrous ring lets the soft center bulge or extrude, often after bending and lifting.', { refs: ['cond.disc-herniation', 'anat.intervertebral-discs', 'phys.spinal-biomechanics'] }),
      o('extrusion', 'skeletal', 'mechanism', 'Nucleus extrudes toward the nerve root', 'Disc material moves backward and to the side, into the space where the nerve root exits.', { refs: ['anat.vertebral-column', 'proc.musculoskeletal-mri'] }),
      o('root-irritation', 'nervous', 'mechanism', 'Nerve root compression and inflammation', 'Pressure and chemical inflammation from the nucleus irritate the root.', { refs: ['anat.peripheral-nerves', 'phys.pain-pathways'] }),
      o('radicular-signs', 'nervous', 'finding', 'Sciatica, dermatomal numbness, weakness', 'Shooting leg pain below the knee, numbness in a dermatome, weak muscles and reduced reflexes of that root.', { refs: ['anat.dermatomes-and-myotomes', 'proc.neurological-examination', 'find.muscle-weakness'] }),
      a('antalgic', 'muscular', 'compensation', 'Muscle spasm and antalgic posture', 'Back muscles tighten and the person leans or limps to unload the root; this eases pain but strains other tissues.', { refs: ['phys.gait-cycle'] }),
      o('cauda-compression', 'nervous', 'complication', 'Cauda equina compression', 'A large central herniation compresses several roots: saddle numbness and bladder, bowel or sexual dysfunction.', { qualifiers: ['large central herniation', 'uncommon'], refs: ['cond.cauda-equina-syndrome', 'proc.bladder-scan'] }),
      o('urinary-retention', 'renal', 'complication', 'Painless urinary retention', 'Loss of bladder nerve supply causes retention, then overflow incontinence.', { qualifiers: ['cauda equina syndrome'], refs: ['cond.urinary-retention', 'cond.neurogenic-bladder'] }),
      o('resorption', 'lymphatic-immune', 'compensation', 'Herniated material is resorbed', 'Immune cells remove extruded disc material over weeks to months, and symptoms usually settle.', { refs: ['proc.physical-therapy'] }),
      a('decompression', 'skeletal', 'intervention', 'Surgical discectomy', 'Removing the fragment relieves persistent or dangerous compression.', { qualifiers: ['cauda equina syndrome, progressive deficit or persistent disabling pain'] }),
    ],
    [
      e('disc-degeneration', 'extrusion', 'causes', 'allows', { timeScale: 'seconds' }),
      e('extrusion', 'root-irritation', 'causes', 'compresses and inflames'),
      e('root-irritation', 'radicular-signs', 'causes', 'produces'),
      e('radicular-signs', 'antalgic', 'causes', 'provokes'),
      e('extrusion', 'cauda-compression', 'conditional', 'compresses the cauda equina', { qualifiers: ['large central herniation'], timeScale: 'hours' }),
      e('cauda-compression', 'urinary-retention', 'causes', 'denervates the bladder, causing'),
      e('extrusion', 'resorption', 'causes', 'provokes immune clearance', { timeScale: 'weeks' }),
      e('resorption', 'root-irritation', 'compensates', 'relieves'),
      e('cauda-compression', 'decompression', 'conditional', 'needs urgent', { qualifiers: ['cauda equina syndrome or progressive deficit'] }),
      e('decompression', 'root-irritation', 'compensates', 'relieves'),
    ],
  ),
];

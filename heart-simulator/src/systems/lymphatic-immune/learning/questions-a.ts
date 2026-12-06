import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Lymphatic–immune question bank, part A: lymphatic anatomy, lymphoid organs, immune cells and antibodies, innate and
 * adaptive immunity, hypersensitivity, the host response, and the systemic and local signs of infection.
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
): Question => ({ id: `lymphatic-immune.q.${slug}`, topic, type, stem, options, answer, explanation, refs, ...(roles ? { roles } : {}), difficulty, sources });

const LYMPH = 'Lymphatic system and lymphoid organs';
const CELLS = 'Immune cells and antibodies';
const INNATE = 'Innate immunity and inflammation';
const ADAPT = 'Adaptive immunity and memory';
const HARM = 'Hypersensitivity and the host response';
const SIGNS = 'Signs of infection and inflammation';

const OPENSTAX = 'src.openstax-ap2e';
const JANEWAY = 'src.janeway-immunobiology';
const MICRO = 'src.openstax-microbiology';
const SEPSIS3 = 'src.sepsis3-2016';
const SSC = 'src.ssc-2021';
const LYMPHEDEMA = 'src.lymphedema-isl-2020';
const ASPLENIA = 'src.asplenia-nejm-2014';

const ACUTE_ROLES: PlatformRole[] = ['emt', 'paramedic', 'er-nurse', 'er-doctor', 'nursing-student'];

export const PART: Question[] = [
  // ─── Lymphatic system and lymphoid organs (9) ──────────────────────────────
  q(
    'thoracic-duct-drains-left-venous-angle', LYMPH, 'recall', 1,
    'Where does the thoracic duct, the largest lymphatic vessel, return its lymph to the blood?',
    ['Directly into the right atrium', 'Into the junction of the left subclavian and left internal jugular veins', 'Into the portal vein, alongside absorbed nutrients', 'Into the inferior vena cava at the level of the kidneys'],
    1,
    'The [[anat.thoracic-duct|thoracic duct]] carries lymph from both legs, the abdomen and the left upper body and empties into the venous angle where the left subclavian and left internal jugular veins meet. The right upper body drains by a separate, smaller right lymphatic duct on the other side.',
    ['anat.thoracic-duct', 'anat.lymphatic-vessels'], [OPENSTAX],
  ),
  q(
    'node-removal-protein-rich-swelling', LYMPH, 'interpretation', 2,
    'Months after removal of axillary lymph nodes for breast cancer, a patient develops slowly progressive swelling of the arm on that side. Which mechanism best explains it?',
    ['Venous clots blocking the deep veins of the arm', 'Low blood albumin pulling fluid out of the vessels', 'Reduced lymph drainage, so protein-rich tissue fluid builds up', 'Heart failure raising capillary pressure in the arm'],
    2,
    'Lymph vessels return the fluid and protein that leak from capillaries; when nodes and vessels are removed or scarred, protein-rich fluid accumulates in the tissue ([[cond.lymphedema|secondary lymphedema]]). A clot and heart failure are important differentials, but they do not follow node removal on one side, and low albumin causes swelling everywhere.',
    ['phys.lymph-flow', 'cond.lymphedema', 'anat.lymph-node-groups'], [OPENSTAX, LYMPHEDEMA],
  ),
  q(
    'lymph-propulsion-valves-and-muscle', LYMPH, 'recall', 1,
    'The lymphatic system has no central pump. What mainly moves lymph toward the heart?',
    ['Gravity draining fluid from the head and arms only', 'Arterial pulse pressure transmitted through the capillaries', 'The osmotic pull of albumin inside the lymph vessels', 'Contraction of the vessel walls and nearby skeletal muscle, with valves preventing backflow'],
    3,
    'Lymph moves because the walls of collecting lymph vessels contract rhythmically and surrounding muscles and breathing squeeze them, while one-way valves stop it flowing back ([[phys.lymph-flow]]). This is why movement and elevation help limbs with [[cond.lymphedema|lymphedema]].',
    ['phys.lymph-flow', 'anat.lymphatic-vessels'], [OPENSTAX],
  ),
  q(
    'node-cortex-b-paracortex-t', LYMPH, 'recall', 2,
    'In a lymph node, where are B cells mainly found?',
    ['In the medullary sinuses, near the efferent vessel', 'In the paracortex, between the follicles and the medulla', 'In the capsule, which they line', 'In the follicles of the outer cortex'],
    3,
    'B cells sit in the follicles of the outer cortex, where germinal centers form during a response; T cells sit mainly in the deeper paracortex ([[anat.lymph-nodes]]). Lymph enters through afferent vessels and leaves through the medulla and an efferent vessel.',
    ['anat.lymph-nodes', 'anat.lymphocytes'], [OPENSTAX, JANEWAY],
  ),
  q(
    'spleen-clears-encapsulated-bacteria', LYMPH, 'interpretation', 2,
    'Why are people without a working spleen especially vulnerable to bacteria with a polysaccharide capsule, such as pneumococcus?',
    ['The spleen is the only organ that makes neutrophils', 'The spleen is the main site of T-cell maturation', 'The spleen filters antibody-coated bacteria from the blood and supports early antibody responses to capsules', 'The spleen produces most of the body’s complement proteins'],
    2,
    'The [[anat.spleen|spleen]] removes opsonized bacteria from the bloodstream and its marginal-zone B cells make early antibody against capsular polysaccharides, so [[cond.asplenia|asplenia]] leaves encapsulated organisms poorly cleared. Neutrophils come from the bone marrow, T cells mature in the thymus, and complement is made mainly by the liver.',
    ['anat.spleen', 'cond.asplenia'], [JANEWAY, ASPLENIA],
  ),
  q(
    'thymus-where-t-cells-mature', LYMPH, 'recall', 1,
    'Which organ is the site where T lymphocytes mature and are tested against the body’s own molecules?',
    ['The thymus', 'The spleen', 'The tonsils', 'The bone marrow'],
    0,
    'T-cell precursors leave the bone marrow and mature in the [[anat.thymus|thymus]], where cells that cannot recognize self-MHC die and many strongly self-reactive cells are deleted ([[phys.immune-tolerance|central tolerance]]). B cells, by contrast, mature in the bone marrow.',
    ['anat.thymus', 'anat.lymphocytes', 'phys.immune-tolerance'], [JANEWAY, OPENSTAX],
  ),
  q(
    'palpable-spleen-features', LYMPH, 'interpretation', 2,
    'A mass is felt in the left upper quadrant. Which feature most supports that it is an enlarged spleen rather than an enlarged left kidney?',
    ['It is felt best from behind, in the loin', 'The examining hand can get above it, under the ribs', 'It moves down with breathing in and may have a palpable notch', 'It is dull to percussion only in the flank'],
    2,
    'An enlarged spleen moves down with inspiration, enlarges toward the right lower quadrant, may have a notch on its front edge, and the hand cannot get above it ([[find.splenomegaly]]). A kidney is ballotable from behind and usually lies under a band of bowel resonance.',
    ['find.splenomegaly', 'anat.spleen'], [OPENSTAX],
  ),
  q(
    'superficial-inguinal-not-testis', LYMPH, 'recall', 2,
    'Superficial inguinal lymph nodes drain much of the leg, lower abdominal wall and perineum. Which structure do they NOT normally drain?',
    ['The skin of the lower leg', 'The skin of the lower abdominal wall', 'The skin of the scrotum', 'The testis'],
    3,
    'The testis develops in the abdomen and keeps its lymph drainage to nodes beside the aorta, so testicular cancer spreads to para-aortic nodes, not inguinal ones; scrotal skin drains to the inguinal nodes ([[anat.lymph-node-groups]]). Knowing drainage areas tells you where to look for a source when a node is enlarged.',
    ['anat.lymph-node-groups', 'find.lymphadenopathy'], [OPENSTAX],
  ),
  q(
    'left-supraclavicular-node-concern', LYMPH, 'interpretation', 2,
    'A firm, painless node is found above the left clavicle in a 62-year-old with weight loss. Why is this site of particular concern?',
    ['It is the usual site of reactive nodes after a sore throat', 'It lies near the end of the thoracic duct and can signal cancer spread from the chest or abdomen', 'It drains only the left arm, so the cause is in the hand', 'It is the main site of tonsillar lymphoid tissue'],
    1,
    'The left supraclavicular node sits near where the [[anat.thoracic-duct|thoracic duct]] ends, so an enlarged node here can reflect spread from the chest or abdomen; supraclavicular nodes are a recognized red flag ([[find.lymphadenopathy]]). Reactive nodes after a sore throat are usually in the anterior neck, below the jaw.',
    ['anat.lymph-node-groups', 'find.lymphadenopathy', 'proc.lymph-node-examination'], [OPENSTAX],
  ),

  // ─── Immune cells and antibodies (8) ───────────────────────────────────────
  q(
    'secretory-iga-mucosa', CELLS, 'recall', 1,
    'Which antibody class is the main one in tears, saliva, breast milk and the secretions of the gut?',
    ['IgE', 'IgG', 'IgA', 'IgD'],
    2,
    'IgA, usually as a dimer carried across the lining cells, is the main antibody of mucosal secretions and helps stop microbes attaching to the [[anat.mucosal-barriers|mucosal surface]] ([[anat.antibody-structure]]). IgG is the main antibody in blood and tissue fluid.',
    ['anat.antibody-structure', 'anat.mucosal-barriers', 'anat.mucosa-associated-lymphoid-tissue'], [JANEWAY, OPENSTAX],
  ),
  q(
    'igg-crosses-placenta', CELLS, 'recall', 1,
    'Which antibody class crosses the placenta and gives the newborn temporary protection?',
    ['IgM', 'IgA', 'IgE', 'IgG'],
    3,
    'IgG is actively carried across the placenta, giving the baby passive protection that fades over the first months ([[anat.antibody-structure]], [[phys.immune-memory]]). IgM is a large pentamer that does not cross, so IgM in a newborn’s blood suggests the baby made it in response to an infection.',
    ['anat.antibody-structure', 'phys.immune-memory'], [JANEWAY],
  ),
  q(
    'neutrophils-first-responders', CELLS, 'recall', 1,
    'In an acute bacterial skin infection, which white cells arrive first and in the largest numbers?',
    ['Eosinophils', 'Neutrophils', 'Plasma cells', 'Natural killer cells'],
    1,
    '[[anat.phagocytes|Neutrophils]] leave the blood within hours of injury or infection, ingest and kill bacteria, and die in large numbers to form pus; monocytes follow and become macrophages. Plasma cells make antibody and belong to the later, adaptive response.',
    ['anat.phagocytes', 'phys.inflammation', 'phys.innate-immunity'], [JANEWAY, OPENSTAX],
  ),
  q(
    'mast-cell-ige-crosslinking', CELLS, 'recall', 2,
    'What triggers a mast cell to release histamine within minutes in an allergic reaction?',
    ['Allergen cross-linking IgE already bound to the mast cell surface', 'Complement membrane attack complexes punching holes in the mast cell', 'Cytotoxic T cells recognizing the allergen on MHC class I', 'IgM binding allergen in the blood and activating complement'],
    0,
    '[[anat.mast-cells-basophils-eosinophils|Mast cells]] carry IgE on high-affinity receptors from earlier sensitization; when an allergen bridges two IgE molecules the cell releases histamine and other mediators within minutes, the basis of [[phys.hypersensitivity-reactions|type I hypersensitivity]] and [[cond.anaphylaxis|anaphylaxis]].',
    ['anat.mast-cells-basophils-eosinophils', 'phys.hypersensitivity-reactions', 'cond.anaphylaxis'], [JANEWAY],
  ),
  q(
    'eosinophilia-traveler-helminth', CELLS, 'interpretation', 2,
    'A well adult who returned from a long stay in the tropics has a clearly raised eosinophil count on a routine blood test. Which group of causes is it most important to consider first in this setting?',
    ['Acute bacterial infections such as pneumonia', 'Viral infections such as influenza', 'Parasitic worm (helminth) infections', 'Recent corticosteroid treatment'],
    2,
    '[[find.eosinophilia|Eosinophilia]] has many causes, including allergy, asthma and drug reactions, but after tropical travel helminth infection is a leading cause to look for ([[anat.mast-cells-basophils-eosinophils|eosinophils]] help defend against worms). Corticosteroids lower the eosinophil count rather than raise it, and acute bacterial infection usually does too.',
    ['find.eosinophilia', 'anat.mast-cells-basophils-eosinophils', 'lab.wbc-differential'], [JANEWAY, MICRO],
  ),
  q(
    'nk-cells-missing-self', CELLS, 'recall', 2,
    'Natural killer (NK) cells kill some virus-infected and tumor cells without prior sensitization. What feature of a target cell commonly triggers them?',
    ['A high level of MHC class II on the cell surface', 'Coating with IgE antibody', 'Presence of a polysaccharide capsule', 'Loss or reduction of MHC class I on the cell surface'],
    3,
    'Many viruses and tumors reduce MHC class I to hide from cytotoxic T cells; [[anat.natural-killer-cells|NK cells]] detect this "missing self" and kill the cell. NK cells also kill antibody-coated cells through their Fc receptors (antibody-dependent cytotoxicity), but that uses IgG, not IgE.',
    ['anat.natural-killer-cells', 'phys.innate-immunity'], [JANEWAY],
  ),
  q(
    'dendritic-cells-carry-antigen-to-nodes', CELLS, 'recall', 1,
    'Which cell captures antigen in the tissues, travels to a lymph node and is the most effective at starting a response in naive T cells?',
    ['Neutrophil', 'Dendritic cell', 'Mast cell', 'Plasma cell'],
    1,
    '[[anat.dendritic-cells|Dendritic cells]] sample antigen at barrier sites, migrate through lymph vessels to the [[anat.lymph-nodes|nodes]] and present it with co-stimulatory signals that naive T cells need ([[phys.antigen-presentation]]). Neutrophils kill microbes but are not the cells that prime T cells.',
    ['anat.dendritic-cells', 'phys.antigen-presentation', 'anat.lymph-nodes'], [JANEWAY],
  ),
  q(
    'cd4-loss-impairs-antibody', CELLS, 'interpretation', 3,
    'In advanced HIV infection, CD4 helper T cells fall. Why do antibody responses to new vaccines also weaken, even though B cells are not the virus’s main target?',
    ['Most B cells need help from CD4 T cells to switch class and make high-affinity antibody', 'B cells are made in the thymus, which HIV destroys', 'CD4 T cells are the cells that secrete antibody', 'Antibodies are broken down by HIV protease'],
    0,
    'For most protein antigens, B cells need signals from CD4 helper T cells to switch from IgM to IgG and to improve antibody affinity in germinal centers ([[phys.antibody-response]], [[phys.t-cell-responses]]). In [[cond.hiv|HIV infection]] the loss of help blunts these responses; plasma cells, not T cells, secrete antibody.',
    ['phys.antibody-response', 'phys.t-cell-responses', 'cond.hiv'], [JANEWAY],
  ),

  // ─── Innate immunity and inflammation (4; the MHC item is filed under adaptive) ──────────────────────────────────
  q(
    'mhc-class-i-to-cd8', ADAPT, 'recall', 2,
    'Cytotoxic CD8 T cells kill virus-infected cells. On which molecule do they recognize viral peptides?',
    ['MHC class II, found mainly on antigen-presenting cells', 'Complement C3b on the cell surface', 'MHC class I, found on almost all nucleated cells', 'IgM bound to the infected cell'],
    2,
    'Peptides made inside a cell, including viral proteins, are shown on MHC class I, which nearly all nucleated cells carry, and CD8 T cells recognize them ([[phys.antigen-presentation]]). MHC class II on dendritic cells, macrophages and B cells presents engulfed antigen to CD4 helper T cells.',
    ['phys.antigen-presentation', 'phys.t-cell-responses'], [JANEWAY],
  ),
  q(
    'terminal-complement-neisseria', INNATE, 'interpretation', 3,
    'A young adult has had two episodes of meningococcal meningitis. A deficiency of which part of the immune system is a recognized cause of recurrent Neisseria infections?',
    ['IgE antibody', 'Eosinophils', 'Natural killer cells', 'The terminal complement components (C5 to C9)'],
    3,
    'The terminal [[phys.complement-system|complement]] proteins form the membrane attack complex, which is especially important against Neisseria; deficiency is a recognized cause of recurrent [[cond.meningitis|meningococcal disease]] ([[cond.primary-immunodeficiency]]). Drugs that block C5 carry the same risk, which is why vaccination is advised before them.',
    ['phys.complement-system', 'cond.primary-immunodeficiency', 'cond.meningitis'], [JANEWAY, 'src.immunodeficiency-iuis-2022'],
  ),
  q(
    'pyrogens-reset-hypothalamus', INNATE, 'recall', 2,
    'How do cytokines such as interleukin-1, interleukin-6 and tumor necrosis factor produce fever?',
    ['They raise the hypothalamic temperature set point, mainly through prostaglandin E2', 'They directly increase heat production in skeletal muscle', 'They block sweating by acting on the skin', 'They damage the hypothalamus so it cannot regulate temperature'],
    0,
    'These [[phys.cytokines|cytokines]] act as endogenous pyrogens: they induce prostaglandin E2 near the hypothalamus, raising the set point, so the body conserves and makes heat until it reaches the new level ([[find.fever]]). This is why drugs that block prostaglandin synthesis lower fever; hyperthermia from heat stroke is different, with an unchanged set point.',
    ['phys.cytokines', 'find.fever', 'phys.inflammation'], [JANEWAY, OPENSTAX],
  ),
  q(
    'swelling-from-leaky-venules', INNATE, 'recall', 1,
    'In acute inflammation, what mainly causes the local swelling?',
    ['Blockage of the local arteries', 'Increased permeability of small vessels, letting fluid and protein into the tissue', 'Rapid division of tissue cells at the site', 'Leakage of lymph from damaged lymph nodes'],
    1,
    'Mediators such as histamine make the small venules leaky, so protein-rich fluid (exudate) enters the tissue; widening of the arterioles adds redness and heat ([[phys.inflammation]], [[find.cardinal-signs-of-inflammation]]). Pain comes from mediators and tissue pressure acting on nerve endings.',
    ['phys.inflammation', 'find.cardinal-signs-of-inflammation'], [OPENSTAX, JANEWAY],
  ),
  q(
    'barrier-breach-iv-cannula', INNATE, 'safety', 1,
    'Which is the best explanation of why an intravenous cannula left in place longer than needed raises infection risk?',
    ['It lowers the white cell count in the arm', 'It blocks lymph drainage from the hand', 'It causes fever that suppresses immunity', 'It breaches the skin barrier, giving skin bacteria a path into the blood'],
    3,
    'Intact skin is the first line of [[phys.innate-immunity|innate defense]]; any device crossing it gives skin organisms a route in, so lines are inserted aseptically and removed when no longer needed ([[anat.mucosal-barriers]], [[proc.aseptic-technique]]). The same principle drives [[proc.central-line-care|central line care]].',
    ['anat.mucosal-barriers', 'proc.aseptic-technique', 'cond.healthcare-associated-infection'], [OPENSTAX, 'src.catheter-infection-2011'],
  ),

  // ─── Adaptive immunity and memory (5, plus the MHC item above) ──────────────────────────────────────
  q(
    'secondary-response-faster-larger', ADAPT, 'recall', 1,
    'Compared with the first (primary) response to an antigen, how does the response on a second exposure usually differ?',
    ['It is slower but lasts longer', 'It is about the same size, but mostly IgM', 'It is faster and larger, mostly IgG with higher affinity', 'It no longer involves T cells'],
    2,
    'Memory B and T cells made in the first response let a second response start sooner, rise higher and produce mainly high-affinity IgG ([[phys.immune-memory]]). This is the principle behind booster doses; the [[tool.immune-response-timeline|immune response timeline]] lets you compare the two curves.',
    ['phys.immune-memory', 'phys.antibody-response', 'tool.immune-response-timeline'], [JANEWAY],
  ),
  q(
    'igm-suggests-recent-infection', ADAPT, 'interpretation', 2,
    'A serology result shows specific IgM against a virus, with low or absent specific IgG. How is this pattern usually interpreted?',
    ['Immunity from a vaccine given years ago', 'Antibody passed from mother to child', 'Proof that the patient cannot make IgG', 'A recent or current infection, early in the antibody response'],
    3,
    'IgM is the first class made in a primary response, so specific IgM with little IgG suggests a recent infection ([[phys.antibody-response]]). Results still need the clinical picture: IgM can persist or cross-react, which is why the test page lists its limits ([[lab.antigen-antibody-tests]]).',
    ['phys.antibody-response', 'lab.antigen-antibody-tests'], [JANEWAY, 'src.tietz'],
  ),
  q(
    'passive-immunity-immediate-no-memory', ADAPT, 'recall', 1,
    'How does passive immunity, for example from an injection of immunoglobulin, differ from immunity after vaccination?',
    ['It takes several weeks to develop', 'It works at once but fades over weeks to months and leaves no memory', 'It produces lifelong memory cells', 'It works only against bacteria, not viruses'],
    1,
    'Passive immunity transfers ready-made antibody, so protection is immediate but lasts only as long as the antibody survives; no memory cells form ([[phys.immune-memory]], [[drug.intravenous-immunoglobulin]]). Vaccination is active immunity: slower to start but leaves memory.',
    ['phys.immune-memory', 'drug.intravenous-immunoglobulin', 'drug.vaccines'], [JANEWAY],
  ),
  q(
    'regulatory-t-cells-peripheral-tolerance', ADAPT, 'recall', 2,
    'Which cells actively suppress self-reactive immune responses outside the thymus, as part of peripheral tolerance?',
    ['Natural killer cells', 'Mast cells', 'Regulatory T cells', 'Plasma cells'],
    2,
    'Regulatory T cells (marked by the transcription factor FOXP3) restrain self-reactive lymphocytes in the tissues ([[phys.immune-tolerance]]). Failure of central or peripheral tolerance underlies autoimmune diseases such as [[cond.systemic-lupus-erythematosus|lupus]].',
    ['phys.immune-tolerance', 'anat.lymphocytes', 'cond.systemic-lupus-erythematosus'], [JANEWAY],
  ),
  q(
    'cell-mediated-for-intracellular', ADAPT, 'interpretation', 3,
    'Defense against intracellular organisms such as Mycobacterium tuberculosis depends most on which arm of immunity?',
    ['Cell-mediated immunity, with T-cell help activating macrophages', 'IgE and mast cells', 'IgA in mucosal secretions', 'Neutrophils alone'],
    0,
    'Organisms that live inside macrophages are controlled by T cells that release cytokines such as interferon-gamma, activating macrophages to kill them and form granulomas ([[phys.t-cell-responses]]). This is why loss of T-cell function, as in [[cond.hiv|HIV infection]], raises the risk of [[cond.tuberculosis|tuberculosis]].',
    ['phys.t-cell-responses', 'cond.tuberculosis', 'cond.hiv'], [JANEWAY],
  ),

  // ─── Hypersensitivity and the host response (6) ────────────────────────────
  q(
    'hives-minutes-after-peanut-type-i', HARM, 'interpretation', 1,
    'Ten minutes after eating a peanut snack, a teenager develops hives and lip swelling. Which hypersensitivity type is this?',
    ['Type IV, delayed T-cell mediated', 'Type I, immediate IgE mediated', 'Type III, immune-complex mediated', 'Type II, antibody against cell surfaces'],
    1,
    'Onset within minutes after a known allergen, with hives and swelling, is type I (IgE and mast cell) hypersensitivity ([[phys.hypersensitivity-reactions]], [[cond.food-allergy]]). The same mechanism can progress to [[cond.anaphylaxis|anaphylaxis]], so breathing and circulation are watched closely.',
    ['phys.hypersensitivity-reactions', 'cond.food-allergy', 'cond.anaphylaxis'], [JANEWAY, 'src.anaphylaxis-2020'],
  ),
  q(
    'type-ii-hemolytic-transfusion', HARM, 'recall', 2,
    'An ABO-incompatible transfusion causes rapid destruction of the transfused red cells. Which hypersensitivity type does this illustrate?',
    ['Type I', 'Type III', 'Type IV', 'Type II'],
    3,
    'In type II hypersensitivity, antibodies bind antigens on cell surfaces, here ABO antigens on red cells, and trigger complement and destruction ([[phys.hypersensitivity-reactions]]). Type III involves circulating immune complexes deposited in tissues, and type IV is T-cell mediated and delayed.',
    ['phys.hypersensitivity-reactions', 'phys.complement-system'], [JANEWAY, 'src.aabb-technical-manual'],
  ),
  q(
    'type-iii-immune-complex', HARM, 'recall', 2,
    'Which condition is a classic example of type III (immune-complex) hypersensitivity?',
    ['Serum sickness and lupus nephritis', 'Poison ivy contact dermatitis', 'Hay fever', 'Hemolysis after an ABO-incompatible transfusion'],
    0,
    'Type III reactions occur when antigen–antibody complexes deposit in vessels, kidneys and joints and activate complement; serum sickness and the kidney disease of [[cond.systemic-lupus-erythematosus|lupus]] are classic examples ([[phys.hypersensitivity-reactions]]). Poison ivy is type IV and hay fever type I.',
    ['phys.hypersensitivity-reactions', 'cond.systemic-lupus-erythematosus'], [JANEWAY],
  ),
  q(
    'type-iv-delayed-contact', HARM, 'interpretation', 2,
    'Two days after wearing a new watch with a nickel buckle, a patient develops an itchy, blistering rash exactly under the buckle. What mechanism explains the delay?',
    ['IgE on mast cells, which takes two days to bind', 'Immune complexes that take two days to form', 'Sensitized T cells that must gather and release cytokines, typically over 48 to 72 hours', 'Complement activation by IgM'],
    2,
    'Contact dermatitis is type IV hypersensitivity: memory T cells recognize the hapten, are recruited and release cytokines, which takes about two to three days ([[phys.hypersensitivity-reactions]], [[phys.t-cell-responses]]). The tuberculin skin test works on the same delayed principle.',
    ['phys.hypersensitivity-reactions', 'phys.t-cell-responses'], [JANEWAY],
  ),
  q(
    'sepsis-definition-organ-dysfunction', HARM, 'recall', 1,
    'Which statement matches the current consensus definition of sepsis (Sepsis-3)?',
    ['Any infection with a fever above 38 °C', 'Life-threatening organ dysfunction caused by a dysregulated host response to infection', 'A positive blood culture', 'Two or more systemic inflammatory response criteria with a suspected infection'],
    1,
    'Sepsis-3 defines sepsis as life-threatening organ dysfunction caused by a dysregulated host response to infection ([[cond.sepsis]], [[phys.host-response-in-sepsis]]). The older definition based on [[find.systemic-inflammatory-response|systemic inflammatory response]] criteria was dropped because those criteria are common in uncomplicated infection; many patients with sepsis have negative cultures.',
    ['cond.sepsis', 'phys.host-response-in-sepsis', 'find.systemic-inflammatory-response'], [SEPSIS3],
  ),
  q(
    'resistance-selection-pressure', HARM, 'recall', 2,
    'How does antibiotic use drive the rise of resistant bacteria?',
    ['Antibiotics directly change the genes of each bacterium they touch', 'Antibiotics weaken the immune system, letting resistant strains in', 'Resistance appears only in patients who stop their course early', 'Antibiotics kill susceptible bacteria, so resistant ones survive, multiply and can pass resistance genes on'],
    3,
    'Resistance arises from random mutation or acquired genes (for example on plasmids); antibiotic exposure removes susceptible competitors, selecting resistant organisms that can spread their genes to other bacteria ([[phys.antimicrobial-resistance]]). Unnecessary antibiotic use adds selection pressure, the reason for [[proc.antimicrobial-stewardship|stewardship]].',
    ['phys.antimicrobial-resistance', 'proc.antimicrobial-stewardship', 'cond.multidrug-resistant-organisms'], [MICRO, 'src.stewardship-idsa-2016'],
  ),

  // ─── Signs of infection and inflammation (2) ───────────────────────────
  q(
    'no-fever-does-not-exclude-sepsis', SIGNS, 'safety', 1,
    'An 88-year-old nursing-home resident is newly confused and breathing fast, with a temperature of 36.0 °C. Which statement is correct?',
    ['A normal temperature makes sepsis unlikely', 'Confusion in older adults is usually due to age, so observe overnight', 'Older and immunosuppressed adults may have no fever in sepsis, and a low temperature can be a sign of severe illness', 'Fever must be present before screening for sepsis'],
    2,
    'Older adults and people on immunosuppressants may not mount a [[find.fever|fever]], and a low temperature in infection can mark severe illness; new confusion and fast breathing are warning signs that call for [[proc.sepsis-screening|sepsis screening]] and escalation ([[cond.sepsis]]).',
    ['find.fever', 'cond.sepsis', 'proc.sepsis-screening'], [SSC, SEPSIS3], ACUTE_ROLES,
  ),
  q(
    'rigors-rising-set-point', SIGNS, 'interpretation', 2,
    'A patient with pyelonephritis has a bout of violent shaking and feels cold, while their temperature is climbing. What is happening?',
    ['The body is losing heat because of a falling set point', 'Shivering muscles generate heat to reach a newly raised set point, a pattern seen with bacteria in the blood', 'This is a seizure caused by the fever', 'This is an allergic reaction to the infection'],
    1,
    '[[find.rigors|Rigors]] occur when the set point rises abruptly: the body feels cold and shivers violently to generate heat. They are associated with bacteremia, so blood cultures are usually taken ([[lab.blood-culture]], [[cond.pyelonephritis]]). A seizure involves loss of awareness, which a rigor does not.',
    ['find.rigors', 'find.fever', 'lab.blood-culture', 'cond.pyelonephritis'], [MICRO, OPENSTAX],
  ),
];

import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Lymphatic and immune courses A: "Foundations" (foundation), "Assessing infection and immune problems" (core) and
 * "Common infections and immune conditions" (core). The lessons teach from the canonical pages and link to them for
 * detail. Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const MICRO = 'src.openstax-microbiology';
const JANEWAY = 'src.janeway-immunobiology';
const SEPSIS3 = 'src.sepsis3-2016';
const SSC = 'src.ssc-2021';
const ASPLENIA = 'src.asplenia-nejm-2014';
const IUIS = 'src.immunodeficiency-iuis-2022';
const FN = 'src.febrile-neutropenia-idsa-2010';
const ISOLATION = 'src.isolation-cdc-2007';
const HAND = 'src.who-hand-hygiene-2009';
const CATHETER = 'src.catheter-infection-2011';
const FLU = 'src.influenza-idsa-2018';
const LYME = 'src.lyme-idsa-2020';
const HIV = 'src.hiv-art-ias-2024';
const DRUG_ALLERGY = 'src.drug-allergy-2022';
const ANAPHYLAXIS = 'src.anaphylaxis-2020';
const SLE = 'src.sle-criteria-2019';
const VASCULITIS = 'src.vasculitis-chcc-2012';
const SARCOID = 'src.sarcoidosis-ats-2020';
const LYMPHEDEMA = 'src.lymphedema-isl-2020';
const STEWARDSHIP = 'src.stewardship-idsa-2016';

const FOUND = 'lymphatic-immune.course.foundations';
const ASSESS = 'lymphatic-immune.course.assessment';
const COMMON = 'lymphatic-immune.course.common-conditions';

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
    system: 'lymphatic-immune',
    title: 'Foundations: lymph, lymphoid organs and immune cells',
    summary:
      'Learn how the body keeps microbes out, how lymph is collected and filtered, where immune cells are made and trained, and how innate and adaptive defenses work together and leave memory behind.',
    audience:
      'Everyone, including general learners with no clinical background. No prior immunology is assumed; terms are explained as they appear.',
    level: 'foundation',
    prerequisites: [],
    sources: [OPENSTAX, JANEWAY, MICRO],
    review: 'draft',
    lessons: [
      // 1 ─ barriers
      {
        id: `${FOUND}.barriers`,
        title: 'Barriers: skin and mucosa',
        objectives: [
          'Describe how intact skin and mucous membranes keep microbes out.',
          'Name the chemical and microbial parts of the barrier, not only the physical wall.',
          'Explain why burns, lines, tubes and catheters raise the risk of infection.',
        ],
        minutes: 8,
        sections: [
          {
            title: 'The first line is a wall',
            body: [
              'Most microbes never meet an immune cell because they cannot get in. Intact [[anat.mucosal-barriers|skin and mucous membranes]] are the first line of defense.',
              'Skin has a dry, tough outer layer of dead, keratin-filled cells that is constantly shed, taking attached microbes with it. Its surface is slightly acidic and coated with oily sebum.',
              'Mucous membranes line the airways, gut and urinary and genital tracts. They are thin and moist, so they rely on mucus, flow and chemicals instead of thickness.',
            ],
          },
          {
            title: 'Chemistry, movement and friendly microbes',
            body: [
              'Mucus traps particles; in the airway, beating cilia sweep it upward to be swallowed. Tears, saliva and urine wash surfaces, and coughing and sneezing expel invaders.',
              'Chemicals help: lysozyme in tears and saliva breaks bacterial walls, stomach acid kills many swallowed organisms, and small antimicrobial peptides (defensins) damage microbial membranes.',
              'Secretory IgA, an antibody made in [[anat.mucosa-associated-lymphoid-tissue|mucosal lymphoid tissue]], coats mucosal surfaces and blocks microbes from attaching ([[anat.antibody-structure|antibody classes]]).',
              'The normal microbial flora competes with harmful organisms for space and food. Broad-spectrum antibiotics can disturb it, one reason [[proc.antimicrobial-stewardship|stewardship]] matters.',
            ],
          },
          {
            title: 'When the barrier is breached',
            body: [
              'Cuts, bites, burns and skin disease open a door: skin bacteria can then cause [[cond.cellulitis|cellulitis]] or [[cond.lymphadenitis|lymphangitis]].',
              'Health care breaches barriers on purpose. An IV cannula, a [[proc.central-line-care|central line]], a urinary catheter or a breathing tube gives microbes a direct route past the wall, which is why [[cond.healthcare-associated-infection|healthcare-associated infection]] is common.',
              '[[proc.hand-hygiene|Hand hygiene]] and [[proc.aseptic-technique|aseptic technique]] exist to stop clinicians carrying organisms through those doors.',
              'Misconception: "the immune system is only white cells." The barriers are part of innate defense, and losing them, as in extensive burns, raises infection risk even when white cells are normal.',
            ],
          },
        ],
        checks: [
          check(`${FOUND}.barriers`, 1, 'Barriers', 'recall', 1,
            'Which of the following is a chemical, rather than physical, part of the body\'s surface defenses?',
            [
              'The tough keratin layer of the skin',
              'Beating cilia in the airway',
              'Lysozyme in tears and saliva',
              'Shedding of the outer skin cells',
            ],
            2,
            'Lysozyme is an enzyme that breaks down bacterial cell walls. The keratin layer, cilia and skin shedding are physical or mechanical defenses.',
            ['anat.mucosal-barriers', 'phys.innate-immunity'], [OPENSTAX, JANEWAY]),
          check(`${FOUND}.barriers`, 2, 'Barriers', 'interpretation', 2,
            'A ward patient has a central venous catheter, a urinary catheter and a normal white cell count. Why is their infection risk still raised?',
            [
              'The devices bypass the skin and mucosal barriers, giving microbes a direct route in',
              'A normal white cell count means their immune cells are not working',
              'Devices release antibiotics that select for resistant organisms',
              'Catheters lower the body temperature, which slows immune cells',
            ],
            0,
            'Lines and catheters breach the barrier that normally keeps microbes out, whatever the white cell count. This is the basis of line-care and catheter bundles.',
            ['proc.central-line-care', 'cond.healthcare-associated-infection', 'anat.mucosal-barriers'], [OPENSTAX, CATHETER]),
          check(`${FOUND}.barriers`, 3, 'Barriers', 'recall', 1,
            'Which antibody coats mucosal surfaces and helps stop microbes attaching to them?',
            ['IgE', 'IgM', 'IgD', 'Secretory IgA'],
            3,
            'Secretory IgA is made in mucosal lymphoid tissue and transported across the lining onto the surface. IgE is tempting because it acts at mucosa in allergy, but its main role is triggering mast cells.',
            ['anat.antibody-structure', 'anat.mucosa-associated-lymphoid-tissue'], [JANEWAY]),
        ],
        summary: [
          'Intact skin and mucosa are the first line of defense: a physical wall plus mucus, flow, chemicals and friendly microbes.',
          'Wounds, burns and medical devices breach the barrier; hand hygiene and asepsis protect those breaches.',
        ],
      },

      // 2 ─ lymph vessels, nodes and flow
      {
        id: `${FOUND}.lymph-vessels-nodes-flow`,
        title: 'Lymph vessels, nodes and lymph flow',
        objectives: [
          'Explain where lymph comes from and how it returns to the blood.',
          'Describe how lymph moves without a central pump.',
          'Describe how a lymph node filters lymph and why nodes swell in infection.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Where lymph comes from',
            body: [
              'Blood pressure pushes fluid out of capillaries into the tissues. Most of it is drawn back into the capillaries, but a smaller amount, a few liters a day in an adult, is left behind.',
              'That leftover fluid, with proteins and cells that have escaped from the blood, enters blind-ended lymphatic capillaries and is then called lymph ([[phys.lymph-flow|lymph formation and flow]]).',
              'Without this return route, fluid and protein would collect in the tissues. That is what happens in [[cond.lymphedema|lymphedema]].',
            ],
          },
          {
            title: 'The vessel network',
            body: [
              'Lymphatic capillaries have overlapping lining cells that act like one-way flaps: fluid gets in but cannot easily get out ([[anat.lymphatic-vessels|lymphatic vessels]]).',
              'They join into collecting vessels with valves, which pass through chains of lymph nodes and merge into larger trunks.',
              'Most lymph drains through the [[anat.thoracic-duct|thoracic duct]] into the great veins at the base of the left side of the neck. The right lymphatic duct drains the right arm and the right side of the head, neck and chest.',
              'In the gut, lymphatics called lacteals absorb dietary fat, which makes lymph from the intestine milky (chyle).',
            ],
          },
          {
            title: 'Moving lymph without a heart',
            body: [
              'There is no lymph pump. Lymph moves because the walls of the larger vessels contract rhythmically and valves stop it running backward.',
              'Squeezing by nearby skeletal muscles and the pressure changes of breathing also push it along, much as squeezing a tube of toothpaste in short sections moves the paste forward.',
              'This is why immobility worsens limb swelling and why [[proc.lymphedema-compression-therapy|compression and exercise]] help lymphedema.',
            ],
          },
          {
            title: 'Nodes: filters and meeting places',
            body: [
              '[[anat.lymph-nodes|Lymph nodes]] sit along the vessels. Lymph enters through several vessels, trickles through the node and leaves at one side (the hilum).',
              'Inside, macrophages trap particles and microbes, and [[anat.dendritic-cells|dendritic cells]] bring antigen (molecules the immune system recognizes) from the tissues to meet T and B lymphocytes.',
              'When a node is responding to infection, its lymphocytes multiply and it enlarges, often becoming tender: [[find.lymphadenopathy|lymphadenopathy]]. A tender node draining an infected area is the usual pattern; a hard, fixed, painless node is a different concern.',
              'Nodes sit in groups that drain particular regions ([[anat.lymph-node-groups|node groups]]), so the site of a swollen node points to where the problem may be.',
            ],
          },
        ],
        activity: {
          id: 'tool.body-atlas',
          prompt:
            'Open the body atlas and find the main lymph node groups of the neck, armpit and groin. For each group, name one area of the body it drains.',
        },
        checks: [
          check(`${FOUND}.lymph-vessels-nodes-flow`, 1, 'Lymph and nodes', 'recall', 1,
            'Where does most lymph re-enter the bloodstream?',
            [
              'Into the portal vein, through the liver',
              'Into the great veins at the base of the left side of the neck, through the thoracic duct',
              'Directly into the right atrium of the heart',
              'Into the capillaries of each tissue where it was formed',
            ],
            1,
            'The thoracic duct carries lymph from most of the body to the junction of the left internal jugular and subclavian veins. The right lymphatic duct drains a smaller region on the right.',
            ['anat.thoracic-duct', 'phys.lymph-flow'], [OPENSTAX]),
          check(`${FOUND}.lymph-vessels-nodes-flow`, 2, 'Lymph and nodes', 'interpretation', 2,
            'Why does leg swelling from poor lymph drainage often get worse when a person sits still for many hours?',
            [
              'Sitting raises blood pressure in the legs, which stops lymph forming',
              'Lymph is pumped by the heart, which slows when resting',
              'Without muscle contraction, one of the main forces moving lymph is lost',
              'Lymph nodes close when the body is at rest',
            ],
            2,
            'Lymph has no central pump; muscle squeezing, breathing and the vessels\' own contractions move it. Immobility removes the muscle pump, so fluid collects.',
            ['phys.lymph-flow', 'cond.lymphedema', 'proc.lymphedema-compression-therapy'], [OPENSTAX, LYMPHEDEMA]),
          check(`${FOUND}.lymph-vessels-nodes-flow`, 3, 'Lymph and nodes', 'interpretation', 1,
            'A child has an infected cut on the hand and a tender lump in the armpit on the same side. What best explains the lump?',
            [
              'A lymph node draining the hand is enlarged because it is mounting an immune response',
              'A blood clot has formed in the armpit vein',
              'The infection has spread to the thymus',
              'A sweat gland has become blocked by the infection',
            ],
            0,
            'Lymph from the hand drains to the axillary nodes, where lymphocytes respond and multiply. A tender node draining an infected area is the expected pattern.',
            ['find.lymphadenopathy', 'anat.lymph-node-groups', 'cond.lymphadenitis'], [OPENSTAX]),
        ],
        summary: [
          'Lymph is tissue fluid that capillaries leave behind; it returns to the blood mainly through the thoracic duct.',
          'Lymph moves by vessel contraction, valves, muscle squeezing and breathing, not by a pump.',
          'Nodes filter lymph and host immune responses, and swell when they are working.',
        ],
      },

      // 3 ─ spleen, thymus, MALT
      {
        id: `${FOUND}.spleen-thymus-malt`,
        title: 'The spleen, thymus and mucosal lymphoid tissue',
        objectives: [
          'Describe the two jobs of the spleen and why people without one are at risk.',
          'Explain what the thymus does for T cells.',
          'Describe where mucosal lymphoid tissue sits and what it protects.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'The spleen: a filter for blood',
            body: [
              'The [[anat.spleen|spleen]] lies in the left upper abdomen, under the lower ribs. Where lymph nodes filter lymph, the spleen filters blood.',
              'Its red pulp removes old or damaged red cells and particles. Its white pulp is lymphoid tissue that responds to antigens carried in the blood.',
              'It is especially good at clearing bacteria with a slippery sugar coat (capsule), such as pneumococcus, and at making antibodies against them.',
            ],
          },
          {
            title: 'Life without a spleen',
            body: [
              'After removal ([[proc.splenectomy|splenectomy]]) or when the spleen no longer works (for example in [[cond.sickle-cell-disease|sickle cell disease]]), people are at lifelong risk of severe infection with encapsulated bacteria ([[cond.asplenia|asplenia]]).',
              'Overwhelming post-splenectomy infection can progress from mild fever to septic shock within hours, so fever in such a person is treated as an emergency.',
              'Protection rests on vaccines, education and early antibiotics; the exact plan follows national guidance.',
              'The spleen is also easily injured: blunt trauma to the left lower ribs can cause [[cond.splenic-injury|splenic injury]] with internal bleeding, and an enlarged spleen ([[find.splenomegaly|splenomegaly]]) ruptures more easily.',
            ],
          },
          {
            title: 'The thymus: where T cells go to school',
            body: [
              'The [[anat.thymus|thymus]] sits in the upper chest, behind the breastbone. It is large in childhood and gradually shrinks and is replaced by fat after puberty.',
              'Immature T cells from the [[anat.bone-marrow|bone marrow]] mature there. Cells that cannot recognize the body\'s own MHC molecules die, and most that react strongly to self are deleted.',
              'This selection is a key part of [[phys.immune-tolerance|immune tolerance]]: it explains why we do not normally attack our own tissues.',
            ],
          },
          {
            title: 'Lymphoid tissue in the linings',
            body: [
              'The tonsils, the patches of lymphoid tissue in the small bowel wall (Peyer\'s patches) and scattered clusters in the airways make up [[anat.mucosa-associated-lymphoid-tissue|mucosa-associated lymphoid tissue]].',
              'Special surface cells sample what is in the gut or airway and pass it to the immune cells beneath, so responses start where microbes arrive.',
              'Much of the body\'s antibody production is IgA made in these tissues for secretion onto mucosal surfaces.',
            ],
          },
        ],
        checks: [
          check(`${FOUND}.spleen-thymus-malt`, 1, 'Lymphoid organs', 'safety', 2,
            'An adult who had a splenectomy years ago calls with a new fever and feels unwell. What is the most important message?',
            [
              'Rest at home; fever without a spleen is usually viral',
              'Take an antipyretic and call again in two days if no better',
              'Wait for a rash before seeking care',
              'Seek urgent medical assessment now, because infection can become overwhelming within hours',
            ],
            3,
            'People without a working spleen are at risk of overwhelming infection with encapsulated bacteria that can progress very fast. Fever needs urgent assessment and often early antibiotics.',
            ['cond.asplenia', 'anat.spleen', 'cond.sepsis'], [ASPLENIA]),
          check(`${FOUND}.spleen-thymus-malt`, 2, 'Lymphoid organs', 'recall', 1,
            'What is the main job of the thymus?',
            [
              'Filtering old red cells from the blood',
              'Maturing and selecting T cells',
              'Producing antibodies onto mucosal surfaces',
              'Storing platelets',
            ],
            1,
            'T cells mature in the thymus, where cells that cannot work with self MHC or that react strongly to self are removed. Filtering red cells is the spleen\'s job.',
            ['anat.thymus', 'phys.immune-tolerance', 'anat.lymphocytes'], [JANEWAY]),
          check(`${FOUND}.spleen-thymus-malt`, 3, 'Lymphoid organs', 'interpretation', 2,
            'A young adult with infectious mononucleosis and an enlarged spleen asks about returning to rugby. Why is caution advised?',
            [
              'An enlarged spleen can rupture with a blow to the abdomen or left ribs',
              'Exercise spreads the virus to the thymus',
              'The spleen stops filtering blood while enlarged',
              'Rugby lowers the white cell count',
            ],
            0,
            'An enlarged spleen sits below the protection of the ribs and is more fragile, so contact sport risks splenic rupture. The timing of return is a clinician\'s decision.',
            ['find.splenomegaly', 'cond.splenic-injury', 'cond.infectious-mononucleosis'], [OPENSTAX]),
        ],
        summary: [
          'The spleen filters blood and clears encapsulated bacteria; without it, fever is an emergency.',
          'The thymus matures and selects T cells, which underpins tolerance to self.',
          'Mucosal lymphoid tissue starts responses where microbes arrive and makes secretory IgA.',
        ],
      },

      // 4 ─ innate immunity and inflammation
      {
        id: `${FOUND}.innate-and-inflammation`,
        title: 'Innate immunity and inflammation',
        objectives: [
          'Name the main cells and molecules of innate immunity and what each does.',
          'Explain the cardinal signs of inflammation from what happens in the blood vessels.',
          'Link cytokines to fever and to the dangerous whole-body response in sepsis.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Fast, ready and not specific',
            body: [
              '[[phys.innate-immunity|Innate immunity]] is present from birth and acts within minutes to hours. It recognizes broad patterns shared by many microbes rather than one exact target.',
              'Its cells carry pattern-recognition receptors that detect molecules common to bacteria, viruses and fungi, and signs of damaged tissue.',
              'It does not improve with repeated exposure in the way adaptive immunity does, but it buys time and switches the adaptive response on.',
            ],
          },
          {
            title: 'The cells and the molecules',
            body: [
              'Neutrophils arrive first and engulf and kill bacteria; macrophages engulf microbes and debris and release signals ([[anat.phagocytes|phagocytes]]).',
              '[[anat.natural-killer-cells|Natural killer cells]] kill virus-infected and some tumor cells. [[anat.mast-cells-basophils-eosinophils|Mast cells and eosinophils]] act against parasites and drive allergy.',
              'The [[phys.complement-system|complement system]] is a cascade of blood proteins that coats microbes for engulfing, attracts cells and can punch holes in some bacteria.',
              '[[anat.dendritic-cells|Dendritic cells]] pick up antigen and carry it to lymph nodes, the bridge to adaptive immunity.',
            ],
          },
          {
            title: 'Inflammation: the local response',
            body: [
              'In [[phys.inflammation|acute inflammation]], local blood vessels widen and become leaky, and white cells stick to the vessel wall and move into the tissue.',
              'That explains the [[find.cardinal-signs-of-inflammation|cardinal signs]]: redness and heat from extra blood flow, swelling from leaked fluid, pain from chemical mediators and pressure, and loss of function.',
              'Inflammation is protective when it is local and short. Pus is mostly dead neutrophils, microbes and tissue debris.',
            ],
          },
          {
            title: 'Cytokines: from fever to sepsis',
            body: [
              'Macrophages release [[phys.cytokines|cytokines]] such as interleukin-1, interleukin-6 and tumor necrosis factor. They reset the brain\'s thermostat, causing [[find.fever|fever]], and drive the liver to make acute-phase proteins such as [[lab.crp|C-reactive protein]].',
              'They also release neutrophils from the bone marrow, which is one cause of [[find.leukocytosis|leukocytosis]].',
              'When the response spreads through the whole body and becomes dysregulated, it can damage the circulation and organs: [[phys.host-response-in-sepsis|the host response in sepsis]] and [[cond.sepsis|sepsis]].',
              'Misconception: "fever is the infection hurting you." Fever is the body\'s own response; it can be uncomfortable, but the danger signs in infection are organ dysfunction, not the number on the thermometer alone.',
            ],
          },
        ],
        activity: {
          id: 'tool.immune-response-timeline',
          prompt:
            'Choose the first-exposure scenario and play it. Note how soon the innate traces (innate cells, cytokines and fever) rise compared with T cells and antibody, then switch to neutropenia and see what changes.',
        },
        checks: [
          check(`${FOUND}.innate-and-inflammation`, 1, 'Innate immunity', 'recall', 1,
            'Which cell type usually arrives first in large numbers at a site of acute bacterial infection?',
            ['Plasma cells', 'Neutrophils', 'Memory T cells', 'Eosinophils'],
            1,
            'Neutrophils are recruited within hours and are the main cell of acute bacterial inflammation. Plasma cells and memory T cells belong to the slower adaptive response.',
            ['anat.phagocytes', 'phys.inflammation'], [JANEWAY]),
          check(`${FOUND}.innate-and-inflammation`, 2, 'Innate immunity', 'interpretation', 2,
            'Why does an inflamed area of skin become swollen?',
            [
              'Bacteria multiply until they fill the tissue',
              'Lymph vessels close to keep the infection in',
              'Fat cells enlarge in response to cytokines',
              'Local vessels become leaky, so fluid and proteins move into the tissue',
            ],
            3,
            'Inflammatory mediators make small vessels leaky, so fluid leaves the blood and collects in the tissue. Lymph vessels actually carry more fluid away during inflammation.',
            ['phys.inflammation', 'find.cardinal-signs-of-inflammation'], [OPENSTAX, JANEWAY]),
          check(`${FOUND}.innate-and-inflammation`, 3, 'Innate immunity', 'interpretation', 2,
            'Which link best explains how a chest infection causes fever?',
            [
              'Cytokines from immune cells act on the brain to raise the temperature set point',
              'Bacteria release heat directly into the blood',
              'The lungs stop cooling the blood',
              'Antibodies bind to the temperature center in the brain',
            ],
            0,
            'Cytokines such as interleukin-1, interleukin-6 and tumor necrosis factor reset the hypothalamic set point, so the body generates and conserves heat. Fever is a host response, not heat from the microbe.',
            ['phys.cytokines', 'find.fever'], [JANEWAY]),
        ],
        summary: [
          'Innate immunity is fast and pattern-based: barriers, phagocytes, natural killer cells, complement and cytokines.',
          'Leaky, widened vessels and recruited white cells cause the cardinal signs of inflammation.',
          'Cytokines cause fever and acute-phase changes; spread through the whole body they can drive sepsis.',
        ],
      },

      // 5 ─ T cells, B cells and antibodies
      {
        id: `${FOUND}.t-cells-b-cells-antibodies`,
        title: 'T cells, B cells and antibodies',
        objectives: [
          'Explain how antigen presentation switches on T cells.',
          'Distinguish the work of helper T cells, cytotoxic T cells and B cells.',
          'Name the main antibody classes and one job of each.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Showing the antigen',
            body: [
              'T cells cannot see a whole microbe. They recognize small fragments of it held up on cell-surface molecules called MHC ([[phys.antigen-presentation|antigen presentation]]).',
              'Dendritic cells carry fragments from the tissues to lymph nodes on MHC class II, where a rare T cell whose receptor fits is activated and multiplies into many copies (clonal expansion).',
              'Almost every body cell shows fragments of what it is making on MHC class I. This lets cytotoxic T cells find cells infected with a virus.',
            ],
          },
          {
            title: 'Two kinds of T cell',
            body: [
              'Helper T cells (CD4) direct the response: they release cytokines that help B cells make antibody, activate macrophages and support cytotoxic T cells ([[phys.t-cell-responses|T-cell responses]]).',
              'Cytotoxic T cells (CD8) kill infected or abnormal cells directly.',
              'Loss of CD4 cells in [[cond.hiv|HIV infection]] cripples many arms of the response at once, which is why [[find.opportunistic-infections|opportunistic infections]] appear as CD4 counts fall.',
            ],
          },
          {
            title: 'B cells and antibody',
            body: [
              'A B cell recognizes intact antigen with its surface antibody. With T-cell help it multiplies and becomes a plasma cell that secretes large amounts of antibody ([[phys.antibody-response|the antibody response]]).',
              'Antibodies neutralize toxins and viruses, coat microbes so phagocytes can engulf them (opsonization) and switch on complement.',
              'Each antibody is Y-shaped: two arms bind antigen and the stem tells other cells what to do ([[anat.antibody-structure|antibody structure]]).',
            ],
          },
          {
            title: 'The classes, in one line each',
            body: [
              'IgM: the first antibody made in a new response; a large five-unit molecule that activates complement well. A positive IgM often points to recent infection.',
              'IgG: the main antibody of later and repeat responses and the one that crosses the placenta to protect the newborn.',
              'IgA: guards mucosal surfaces and is found in breast milk. IgE: binds mast cells and drives allergy and anti-parasite responses ([[phys.hypersensitivity-reactions|hypersensitivity]]). IgD: mainly a receptor on naive B cells.',
              'Measured levels of these classes are reported as [[lab.immunoglobulins|immunoglobulins]]; low levels suggest an antibody deficiency ([[cond.primary-immunodeficiency|primary immunodeficiency]]).',
            ],
          },
        ],
        activity: {
          id: 'tool.antibody-vaccine-lab',
          prompt:
            'Open the antibody classes panel and match each class to its job. Then place a single primary dose on the timeline and note which antibody trace rises first.',
        },
        checks: [
          check(`${FOUND}.t-cells-b-cells-antibodies`, 1, 'Adaptive immunity', 'recall', 1,
            'Which antibody class is usually the first made in a new (primary) immune response?',
            ['IgG', 'IgA', 'IgM', 'IgE'],
            2,
            'IgM is made first in a primary response; class switching to IgG follows. That is why IgM serology is used as a marker of recent infection, with caveats.',
            ['anat.antibody-structure', 'phys.antibody-response'], [JANEWAY]),
          check(`${FOUND}.t-cells-b-cells-antibodies`, 2, 'Adaptive immunity', 'interpretation', 2,
            'Which cell is best placed to recognize and kill a body cell that is infected with a virus?',
            [
              'A plasma cell',
              'A cytotoxic (CD8) T cell recognizing viral fragments on MHC class I',
              'A mast cell',
              'A helper (CD4) T cell recognizing fragments on MHC class II',
            ],
            1,
            'Infected cells display viral fragments on MHC class I, which cytotoxic T cells recognize. Helper T cells coordinate the response but do not usually kill infected cells themselves.',
            ['phys.t-cell-responses', 'phys.antigen-presentation'], [JANEWAY]),
          check(`${FOUND}.t-cells-b-cells-antibodies`, 3, 'Adaptive immunity', 'recall', 1,
            'Which antibody class crosses the placenta and protects a newborn in the first months of life?',
            ['IgM', 'IgD', 'IgE', 'IgG'],
            3,
            'IgG is actively transported across the placenta, giving the baby temporary passive protection. IgM is too large to cross.',
            ['anat.antibody-structure', 'phys.immune-memory'], [JANEWAY, OPENSTAX]),
        ],
        summary: [
          'T cells see antigen fragments on MHC; helper T cells coordinate and cytotoxic T cells kill infected cells.',
          'B cells become plasma cells that make antibodies, which neutralize, coat and activate complement.',
          'IgM comes first, IgG dominates later and crosses the placenta, IgA guards mucosa and IgE drives allergy.',
        ],
      },

      // 6 ─ memory and vaccines
      {
        id: `${FOUND}.memory-and-vaccines`,
        title: 'Memory and how vaccines work',
        objectives: [
          'Compare a first (primary) and a repeat (secondary) immune response.',
          'Describe the main vaccine types and what each contains.',
          'Distinguish active from passive immunity and explain herd protection.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'The second time is faster',
            body: [
              'After a first response, a population of long-lived memory T and B cells remains ([[phys.immune-memory|immune memory]]).',
              'On re-exposure, the secondary response starts sooner, rises higher and is mostly IgG with a better fit to the antigen. Often the microbe is cleared before the person feels ill.',
              'Memory varies: some infections and vaccines leave protection for decades, others wane, and some microbes change their surface so memory no longer fits, as with [[cond.influenza|influenza]].',
            ],
          },
          {
            title: 'Vaccines: teaching without the disease',
            body: [
              'A vaccine presents antigen in a safe form so that memory forms without the illness ([[drug.vaccines|vaccine types]]).',
              'Live attenuated vaccines contain weakened organisms that replicate a little; they give strong responses but are generally avoided in people with significantly weakened immunity and in pregnancy.',
              'Inactivated, subunit and conjugate vaccines contain killed organisms or selected parts; toxoids contain inactivated toxins; mRNA vaccines instruct the body\'s cells to make one antigen for a short time.',
              'Many non-live vaccines need several doses or boosters. Timing and eligibility follow national schedules; [[proc.vaccination|vaccine administration]] covers safe practice.',
            ],
          },
          {
            title: 'Active, passive and herd',
            body: [
              'Active immunity is made by the person\'s own immune system, after infection or vaccination, and includes memory.',
              'Passive immunity is borrowed antibody: maternal IgG across the placenta, or given products such as [[drug.intravenous-immunoglobulin|immunoglobulin]]. It works at once but fades over weeks to months and leaves no memory.',
              'When enough of a population is immune, an infection struggles to spread, which protects people who cannot be vaccinated or respond poorly. The coverage needed differs between diseases.',
              'Misconception: "vaccines overload the immune system." The immune system meets many new antigens every day; vaccines add a small, targeted number.',
            ],
          },
        ],
        activity: {
          id: 'tool.antibody-vaccine-lab',
          prompt:
            'Place a primary dose and then a booster, and compare the IgG trace after each. Then replace the vaccine with a passive antibody event and note what happens to memory cells.',
        },
        checks: [
          check(`${FOUND}.memory-and-vaccines`, 1, 'Memory and vaccines', 'interpretation', 2,
            'Compared with the first response to an antigen, a secondary response is typically:',
            [
              'Faster, larger and mainly IgG',
              'Slower and mainly IgM',
              'The same size but shorter',
              'Made only by innate cells',
            ],
            0,
            'Memory B and T cells allow a quicker, bigger response dominated by IgG. Mainly IgM describes a primary response.',
            ['phys.immune-memory', 'phys.antibody-response'], [JANEWAY]),
          check(`${FOUND}.memory-and-vaccines`, 2, 'Memory and vaccines', 'recall', 1,
            'Which of these gives passive, not active, immunity?',
            [
              'A toxoid vaccine',
              'Recovering from chickenpox',
              'Receiving an mRNA vaccine',
              'Receiving an infusion of immunoglobulin',
            ],
            3,
            'Immunoglobulin is ready-made antibody from donors: protection is immediate but temporary and no memory forms. The others make the person\'s own immune system respond.',
            ['drug.intravenous-immunoglobulin', 'phys.immune-memory'], [JANEWAY]),
          check(`${FOUND}.memory-and-vaccines`, 3, 'Memory and vaccines', 'safety', 2,
            'Why are live attenuated vaccines generally avoided in people with significantly weakened immunity?',
            [
              'They contain no antigen, so they would not work',
              'They contain too much aluminum',
              'The weakened organism can replicate and, in a poorly controlled host, may cause disease',
              'They only produce IgE',
            ],
            2,
            'Live vaccines replicate a little; a healthy immune system controls them, but a severely weakened one may not. Decisions for an individual follow national guidance and specialist advice.',
            ['drug.vaccines', 'cond.secondary-immunodeficiency', 'proc.vaccination'], [JANEWAY, MICRO]),
        ],
        summary: [
          'Memory cells make the secondary response faster, larger and mostly IgG.',
          'Vaccines build memory without the disease; live vaccines need care in weakened immunity and pregnancy.',
          'Passive antibody protects at once but briefly; herd protection shields those who cannot respond well.',
        ],
      },
    ],
  },

  // ─── Course 2: Assessing infection and immune problems ────────────────────
  {
    id: ASSESS,
    system: 'lymphatic-immune',
    title: 'Assessing infection and immune problems',
    summary:
      'Take an infection history, measure and interpret temperature, screen for sepsis, examine nodes and spleen, read the white cell count and microbiology tests in context, and spot the patient whose defenses are down.',
    audience:
      'Learners with some clinical contact (EMT, nursing and medical students onward). Assumes the foundations course or equivalent knowledge of innate and adaptive immunity.',
    level: 'core',
    prerequisites: [FOUND],
    sources: [OPENSTAX, MICRO, JANEWAY, SEPSIS3, SSC, FN, ASPLENIA, IUIS, LYME, ISOLATION, HAND, CATHETER],
    review: 'draft',
    lessons: [
      // 1 ─ infection history
      {
        id: `${ASSESS}.infection-history`,
        title: 'The infection history: exposure, travel, contacts and immune status',
        objectives: [
          'Take a structured infection history that covers source, exposure, travel, contacts and immune status.',
          'Recognize history clues that change the likely organisms.',
          'Identify patients whose history makes a serious infection more likely or harder to spot.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Where is the infection?',
            body: [
              'Start with timing and localizing symptoms: cough and breathlessness, urinary burning, abdominal pain, headache with neck stiffness, a painful red area of skin, or pain at a line site.',
              'Many patients, especially older adults, have no clear source at first. New confusion, falls or not eating can be the only clue.',
              'Ask about devices and recent procedures: lines, catheters, implants and recent surgery are common sources ([[cond.healthcare-associated-infection|healthcare-associated infection]]).',
            ],
          },
          {
            title: 'Exposure, travel and contacts',
            body: [
              'Sick contacts at home, work, school or in care homes point to spread between people, as with [[cond.influenza|influenza]] and [[cond.covid-19|COVID-19]].',
              'Travel matters: fever after travel to a malaria-endemic area is [[cond.malaria|malaria]] until shown otherwise, even weeks or months later.',
              'Outdoor activity and tick bites raise [[cond.lyme-disease|Lyme disease]] in endemic regions; animals, food, water, sexual history and injecting drug use each bring their own organisms.',
              'Recent hospital stays or antibiotic courses raise the chance of [[cond.multidrug-resistant-organisms|multidrug-resistant organisms]] and of Clostridioides difficile diarrhea.',
            ],
          },
          {
            title: 'Immune status and background',
            body: [
              'Ask directly about chemotherapy, steroids and other [[drug.immunosuppressants|immunosuppressant drugs]], organ or stem-cell transplant, [[cond.hiv|HIV]], diabetes and kidney or liver disease ([[cond.secondary-immunodeficiency|secondary immunodeficiency]]).',
              'Ask whether the spleen has been removed or does not work ([[cond.asplenia|asplenia]]), and about vaccination history.',
              'Record allergies carefully, with what actually happened, because a vague label can push treatment toward less effective drugs ([[cond.drug-allergy|drug allergy]]).',
              'A history of repeated, severe or unusual infections suggests an immune problem in its own right ([[find.recurrent-infections|recurrent infections]]).',
            ],
          },
        ],
        checks: [
          check(`${ASSESS}.infection-history`, 1, 'Infection history', 'safety', 1,
            'A patient has fever two months after returning from a malaria-endemic country. What is the safest working assumption?',
            [
              'Malaria is unlikely because too much time has passed',
              'Malaria must be considered and tested for urgently',
              'Only a rash would make malaria possible',
              'Malaria matters only if the patient took no preventive tablets',
            ],
            1,
            'Malaria can present weeks to months after travel, and preventive tablets reduce but do not remove the risk. Fever after travel to an endemic area needs urgent testing.',
            ['cond.malaria', 'find.fever'], [MICRO]),
          check(`${ASSESS}.infection-history`, 2, 'Infection history', 'interpretation', 2,
            'Which history item most changes how quickly a new fever must be assessed?',
            [
              'A hay fever allergy',
              'A family history of high blood pressure',
              'Chemotherapy given ten days ago',
              'A sedentary job',
            ],
            2,
            'Chemotherapy commonly lowers neutrophils in the following one to two weeks; fever then may be febrile neutropenia, which is treated as an emergency.',
            ['cond.febrile-neutropenia', 'cond.secondary-immunodeficiency'], [FN]),
          check(`${ASSESS}.infection-history`, 3, 'Infection history', 'recall', 1,
            'Why is it worth recording what actually happened when a patient reports a penicillin allergy?',
            [
              'Many labels describe side effects or unclear old reactions, and an inaccurate label can lead to less suitable antibiotics',
              'All penicillin allergies are lifelong and severe',
              'The detail decides whether the patient needs a blood transfusion',
              'It is only needed for children',
            ],
            0,
            'Many penicillin allergy labels do not reflect true allergy on evaluation. Recording the reaction lets clinicians judge risk and allows later assessment.',
            ['cond.drug-allergy', 'proc.allergy-testing', 'proc.antimicrobial-stewardship'], [DRUG_ALLERGY]),
        ],
        summary: [
          'Look for the source, then ask about exposures, travel, contacts, devices and recent health care.',
          'Immune status (drugs, transplant, HIV, spleen, chemotherapy) changes both the organisms and the urgency.',
        ],
      },

      // 2 ─ temperature, fever patterns and the septic screen
      {
        id: `${ASSESS}.temperature-and-septic-screen`,
        title: 'Temperature, fever patterns and the septic screen',
        objectives: [
          'Choose and interpret a temperature measurement, knowing the limits of each site.',
          'Explain why the height or pattern of fever rarely makes the diagnosis.',
          'Apply a screening approach that looks for organ dysfunction, not only fever.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Measuring temperature',
            body: [
              'Core temperature is best reflected by sites close to central blood: a bladder or esophageal probe in intensive care, or rectal measurement ([[proc.temperature-measurement|temperature measurement]]).',
              'Oral, ear (tympanic), forehead (temporal) and armpit readings are convenient but can read low or vary with technique, recent drinks, sweating and the room.',
              'A common working definition of [[find.fever|fever]] is a temperature of 38.0 °C or higher, but definitions differ between settings and guidelines; follow local policy.',
            ],
          },
          {
            title: 'What fever patterns can and cannot tell you',
            body: [
              'The height of fever does not reliably separate bacterial from viral infection or serious from trivial illness.',
              'Shaking [[find.rigors|rigors]] suggest bacteria or toxins in the blood and deserve attention. [[find.night-sweats|Night sweats]] and weight loss raise tuberculosis, lymphoma and other chronic causes.',
              'Some patients cannot mount a fever: older adults, people on steroids or other immunosuppressants, and those with severe infection, who may even become cold. A low temperature in a sick patient is a warning sign.',
              'Antipyretics such as acetaminophen can lower the reading without treating the cause; note when they were last taken.',
            ],
          },
          {
            title: 'Screening for sepsis',
            body: [
              '[[cond.sepsis|Sepsis]] is life-threatening organ dysfunction caused by a dysregulated response to infection. Screening looks for infection plus signs that organs are struggling ([[proc.sepsis-screening|sepsis screening tools]]).',
              'Teaching tools include the [[find.systemic-inflammatory-response|systemic inflammatory response]] criteria, quick SOFA (fast breathing, new confusion, low systolic pressure) and aggregate early warning scores. Each catches some patients and misses others; no score rules sepsis out.',
              'Signs that should prompt escalation include new confusion, fast breathing, low blood pressure, mottled or cold skin, low urine output, low oxygen saturation and a raised [[lab.lactate|lactate]].',
              'If sepsis is suspected, the next step is urgent senior review and the [[proc.sepsis-bundle|initial sepsis care bundle]] within the team\'s scope and local protocol.',
            ],
          },
        ],
        activity: {
          id: 'tool.sepsis-screening-trainer',
          prompt:
            'Work through the first three patients. For each, note which screening approach flags them and which misses them, and find the patient with sepsis who has no fever.',
        },
        checks: [
          check(`${ASSESS}.temperature-and-septic-screen`, 1, 'Temperature and screening', 'safety', 2,
            'An 84-year-old care-home resident is newly confused, breathing fast and has a temperature of 35.8 °C. What is the best interpretation?',
            [
              'No fever, so infection is unlikely',
              'Confusion in older adults is expected and needs no action',
              'The low reading must be a measurement error and can be ignored',
              'Sepsis is possible; a low temperature with new confusion and fast breathing needs urgent assessment',
            ],
            3,
            'Older adults may not mount a fever, and a low temperature can accompany severe sepsis. New confusion and fast breathing are signs of organ dysfunction that need escalation.',
            ['cond.sepsis', 'proc.sepsis-screening', 'find.fever'], [SEPSIS3, SSC]),
          check(`${ASSESS}.temperature-and-septic-screen`, 2, 'Temperature and screening', 'recall', 1,
            'Which statement about sepsis screening scores is correct?',
            [
              'A negative quick SOFA score rules sepsis out',
              'Each tool catches some patients and misses others, so clinical concern overrides a low score',
              'A screening score is needed before antibiotics can be given',
              'Only the temperature criterion matters',
            ],
            1,
            'Screening tools differ in what they detect; none excludes sepsis. Clinical judgment and senior review take priority when concern is high.',
            ['proc.sepsis-screening', 'find.systemic-inflammatory-response'], [SEPSIS3, SSC]),
          check(`${ASSESS}.temperature-and-septic-screen`, 3, 'Temperature and screening', 'interpretation', 1,
            'Which measurement site best reflects core temperature in a critically ill adult?',
            [
              'A bladder or esophageal probe',
              'A forehead strip',
              'The armpit',
              'The temperature of the hand',
            ],
            0,
            'Probes in the bladder or esophagus sit close to central blood temperature. Armpit and forehead readings are convenient but less reliable.',
            ['proc.temperature-measurement'], [OPENSTAX]),
        ],
        summary: [
          'Use the most reliable temperature site available and know each site\'s limits; definitions of fever vary.',
          'Absent or low fever does not exclude serious infection, especially in older or immunosuppressed patients.',
          'Sepsis screening looks for organ dysfunction; no score rules it out, and concern means escalation.',
        ],
      },

      // 3 ─ examining lymph nodes and the spleen
      {
        id: `${ASSESS}.examining-nodes-and-spleen`,
        title: 'Examining lymph nodes and the spleen',
        objectives: [
          'Examine the main lymph node groups in a systematic order.',
          'Describe a node by site, size, consistency, tenderness and mobility.',
          'Recognize features of enlarged nodes and spleen that need prompt further assessment.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'A systematic sweep',
            body: [
              'Examine with the pads of the fingers in gentle circles, comparing both sides ([[proc.lymph-node-examination|lymph node examination]]).',
              'In the neck, work through the groups in a fixed order: under the chin, under the jaw, in front of and behind the ear, the back of the head, along the front and back of the neck muscle, and above the collarbone ([[anat.lymph-node-groups|node groups]]).',
              'Then the armpits, with the arm supported so the muscles relax, and the groin.',
              'For each enlarged node, look at the area it drains: a sore throat, a skin wound or a breast lump may explain it.',
            ],
          },
          {
            title: 'Describing what you feel',
            body: [
              'Site and whether it is localized (one region) or generalized (two or more regions) ([[find.lymphadenopathy|lymphadenopathy]]).',
              'Size: many sources take about 1 cm as the upper limit of normal for most sites, with differences by region and age.',
              'Consistency and tenderness: soft, tender nodes suggest infection ([[cond.lymphadenitis|lymphadenitis]]); hard, rubbery or matted nodes raise concern for cancer such as [[cond.hodgkin-lymphoma|Hodgkin]] or [[cond.non-hodgkin-lymphoma|non-Hodgkin lymphoma]].',
              'Mobility: a node fixed to skin or deeper tissue is more concerning than one that moves freely.',
            ],
          },
          {
            title: 'The spleen',
            body: [
              'A normal [[anat.spleen|spleen]] is usually not felt. Start palpating low in the right lower abdomen and move toward the left costal margin while the patient breathes in, so a very large spleen is not missed.',
              'An enlarged spleen moves down with breathing and may have a notch. Percussion over the lower left ribs can support the finding; ultrasound confirms it ([[find.splenomegaly|splenomegaly]]).',
              'Causes include infection such as [[cond.infectious-mononucleosis|infectious mononucleosis]] and [[cond.malaria|malaria]], blood cancers, liver disease with portal hypertension and some blood disorders.',
            ],
          },
          {
            title: 'When to worry',
            body: [
              'Features that need prompt further assessment include a node above the collarbone, hard or fixed nodes, nodes that keep growing or persist for several weeks without explanation, and generalized nodes or splenomegaly with fever, [[find.night-sweats|night sweats]] or weight loss.',
              'These do not make a diagnosis; they decide who needs blood tests, imaging or a biopsy arranged by a clinician.',
              'An enlarged spleen is fragile: avoid deep, repeated palpation and advise against contact sport until a clinician says otherwise ([[cond.splenic-injury|splenic injury]]).',
            ],
          },
        ],
        activity: {
          id: 'tool.body-atlas',
          prompt:
            'In the body atlas, locate the supraclavicular nodes and the spleen. Note which ribs overlie the spleen and how close the left supraclavicular region is to the end of the thoracic duct.',
        },
        checks: [
          check(`${ASSESS}.examining-nodes-and-spleen`, 1, 'Nodes and spleen', 'interpretation', 2,
            'Which lymph node finding is most concerning and most clearly needs prompt further assessment?',
            [
              'A soft, tender 1 cm node under the jaw during a sore throat',
              'A hard, painless node above the left collarbone in a patient with weight loss',
              'Small, mobile nodes in the groin of a healthy adult',
              'A tender armpit node next to an infected finger cut',
            ],
            1,
            'Supraclavicular nodes, hardness, painlessness and weight loss are concerning features that can indicate cancer. The other options describe common reactive patterns.',
            ['find.lymphadenopathy', 'proc.lymph-node-examination', 'anat.lymph-node-groups'], [OPENSTAX]),
          check(`${ASSESS}.examining-nodes-and-spleen`, 2, 'Nodes and spleen', 'recall', 1,
            'Why is palpation for the spleen started low in the right lower abdomen?',
            [
              'The spleen lies on the right side of the body',
              'It is more comfortable for the patient',
              'Lymph nodes there must be checked first',
              'A very large spleen can extend that far, and starting higher would miss its edge',
            ],
            3,
            'The spleen enlarges down and toward the right lower abdomen. Starting low ensures that the lower edge of a massive spleen is felt.',
            ['find.splenomegaly', 'anat.spleen'], [OPENSTAX]),
          check(`${ASSESS}.examining-nodes-and-spleen`, 3, 'Nodes and spleen', 'decision', 2,
            'A student finds a soft, tender, mobile node under the jaw in a patient with a dental abscess. What is the most appropriate next step?',
            [
              'Arrange an urgent biopsy of the node',
              'Ignore the node and the abscess',
              'Treat it as a reactive node, address the dental source and reassess that the node settles',
              'Start chemotherapy',
            ],
            2,
            'A tender node draining an obvious infection is usually reactive. It should settle after the source is treated; one that persists or grows needs review.',
            ['cond.lymphadenitis', 'find.lymphadenopathy'], [OPENSTAX]),
        ],
        summary: [
          'Examine node groups in a fixed order and describe site, size, consistency, tenderness and mobility.',
          'Supraclavicular, hard, fixed, growing or persistent nodes, or nodes with systemic symptoms, need further assessment.',
          'Palpate for the spleen from the right lower abdomen upward; an enlarged spleen is fragile.',
        ],
      },

      // 4 ─ white cell count and inflammatory markers
      {
        id: `${ASSESS}.white-cells-and-markers`,
        title: 'The white cell count and inflammatory markers in context',
        objectives: [
          'Interpret the white cell count by looking at which cell type is high or low.',
          'Describe the timing and limits of CRP, ESR and procalcitonin.',
          'Explain why no single result confirms or excludes infection.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Look at the differential, not just the total',
            body: [
              'The [[lab.wbc-count|white cell count]] is a total; the [[lab.wbc-differential|differential]] says which cells are driving it ([[panel.cbc|complete blood count]]).',
              'High neutrophils occur in bacterial infection, but also with steroids, stress, surgery and smoking ([[find.leukocytosis|leukocytosis]]). Immature neutrophils (a left shift) suggest marrow is releasing cells early.',
              'High lymphocytes are common in viral infection; reactive (atypical) lymphocytes suggest [[cond.infectious-mononucleosis|infectious mononucleosis]] among other causes. Low lymphocytes occur with steroids, severe illness and [[cond.hiv|HIV]] ([[find.lymphopenia|lymphopenia]]).',
              'High eosinophils point toward allergy, drug reactions or parasites ([[find.eosinophilia|eosinophilia]]).',
            ],
          },
          {
            title: 'Low counts are often the more dangerous finding',
            body: [
              'A low [[lab.absolute-neutrophil-count|absolute neutrophil count]] ([[find.neutropenia|neutropenia]]) removes the main defense against bacteria and fungi; with fever it is an emergency ([[cond.febrile-neutropenia|febrile neutropenia]]).',
              'In overwhelming sepsis the white count can be low because cells are used up faster than they are made.',
              'A normal white count does not exclude serious infection.',
            ],
          },
          {
            title: 'Inflammatory markers',
            body: [
              '[[lab.crp|C-reactive protein]] is made by the liver in response to cytokines. It starts to rise within hours and peaks after about one to two days, so a very early result can be falsely reassuring.',
              'The [[lab.esr|erythrocyte sedimentation rate]] rises and falls slowly and is affected by anemia, age and blood proteins; it is used more in chronic inflammation such as vasculitis.',
              '[[lab.procalcitonin|Procalcitonin]] tends to rise more in bacterial than viral infection and is used by some teams to support decisions about stopping antibiotics; it is not perfect and practice varies.',
              'All of these rise in non-infective inflammation too: surgery, trauma, autoimmune flares and some cancers.',
            ],
          },
          {
            title: 'Trends and the whole patient',
            body: [
              'A single number rarely decides anything. A trend, read alongside the patient\'s observations, is more useful: a falling CRP with improving vital signs supports recovery.',
              'Treat the patient, not the number: a sick patient with normal markers still needs assessment and, if sepsis is suspected, a [[lab.lactate|lactate]] and cultures.',
            ],
          },
        ],
        activity: {
          id: 'tool.lab-explorer',
          prompt:
            'Open the white cell differential and C-reactive protein in the lab explorer. List three non-infective causes of a raised neutrophil count and note how long CRP takes to rise.',
        },
        checks: [
          check(`${ASSESS}.white-cells-and-markers`, 1, 'White cells and markers', 'interpretation', 2,
            'A patient with fever is seen four hours after symptoms began. CRP is normal. What is the best interpretation?',
            [
              'Bacterial infection is excluded',
              'The patient can be discharged without review',
              'Fever must be due to a drug reaction',
              'CRP may not have risen yet; clinical assessment and repeat testing are needed',
            ],
            3,
            'CRP rises over hours and peaks after about one to two days, so an early normal value cannot exclude infection.',
            ['lab.crp', 'find.fever'], [JANEWAY]),
          check(`${ASSESS}.white-cells-and-markers`, 2, 'White cells and markers', 'recall', 1,
            'Which result most suggests a patient is at high risk from bacterial infection?',
            [
              'A low absolute neutrophil count',
              'A mildly raised eosinophil count',
              'A raised ESR in an older adult',
              'A normal lymphocyte count',
            ],
            0,
            'Neutrophils are the main defense against bacteria and fungi, so neutropenia, particularly with fever, is an emergency.',
            ['lab.absolute-neutrophil-count', 'find.neutropenia', 'cond.febrile-neutropenia'], [FN]),
          check(`${ASSESS}.white-cells-and-markers`, 3, 'White cells and markers', 'interpretation', 2,
            'A patient on high-dose steroids has a raised neutrophil count but no fever or symptoms. What is the most likely explanation?',
            [
              'Hidden bacterial sepsis',
              'Steroids release neutrophils into the blood and reduce their exit into tissues',
              'A viral infection',
              'A laboratory error',
            ],
            1,
            'Corticosteroids commonly raise the neutrophil count. Infection still needs to be considered if the patient is unwell, but the count alone does not prove it.',
            ['find.leukocytosis', 'lab.wbc-differential', 'drug.immunosuppressants'], [JANEWAY]),
        ],
        summary: [
          'Read the differential: which cell is high or low matters more than the total.',
          'Neutropenia with fever is an emergency; a normal count never excludes serious infection.',
          'CRP lags by hours; ESR is slow; procalcitonin helps some decisions; all rise in non-infective inflammation.',
        ],
      },

      // 5 ─ microbiology tests
      {
        id: `${ASSESS}.microbiology-tests`,
        title: 'Cultures, antigen, antibody and molecular tests',
        objectives: [
          'Explain how to take blood cultures well and why timing matters.',
          'Compare what culture, antigen, antibody and molecular tests detect.',
          'Recognize false positives from contamination and false negatives from timing.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Cultures: growing the organism',
            body: [
              '[[lab.blood-culture|Blood cultures]] grow bacteria or fungi from the blood. Usually at least two sets are taken from separate sites, with careful [[proc.aseptic-technique|aseptic technique]].',
              'Take them before antibiotics when this does not cause a meaningful delay; antibiotics can stop organisms growing. In suspected septic shock, antibiotics are not held back for cultures.',
              'Skin organisms growing in only one of two sets often mean contamination, which can lead to unnecessary antibiotics and longer stays.',
              'Once grown, [[lab.susceptibility-testing|susceptibility testing]] shows which antibiotics work, allowing treatment to be narrowed ([[proc.antimicrobial-stewardship|stewardship]]).',
            ],
          },
          {
            title: 'Antigen and antibody tests',
            body: [
              'Antigen tests detect part of the microbe itself, such as rapid tests for influenza or COVID-19 on a nose swab ([[lab.antigen-antibody-tests|antigen and antibody tests]]). They are fast but may miss low amounts.',
              'Antibody tests (serology) detect the patient\'s response. IgM suggests recent infection and IgG past infection or vaccination, with exceptions.',
              'Antibody tests have a window period after infection before antibodies appear, and people with weak immunity may not make antibodies at all.',
              'Some tests combine both: fourth-generation [[proc.hiv-testing|HIV tests]] detect antibody and a viral antigen to shorten the window.',
            ],
          },
          {
            title: 'Molecular tests',
            body: [
              '[[lab.molecular-tests|Molecular tests]] such as PCR detect the genetic material of an organism. They are very sensitive and often fast.',
              'They can stay positive after the organism is dead, and they can detect organisms that are present without causing disease (colonization).',
              'A positive result answers "is it there?", not always "is it causing this illness?". The clinical picture decides.',
            ],
          },
          {
            title: 'Reading results',
            body: [
              'Every test has false positives and false negatives; how much a result changes the picture depends on how likely the disease was beforehand ([[phys.sensitivity-and-specificity|sensitivity and specificity]]).',
              'A negative test in a patient who looks septic does not stop treatment; a positive test in a well patient does not always mean treatment is needed.',
            ],
          },
        ],
        checks: [
          check(`${ASSESS}.microbiology-tests`, 1, 'Microbiology tests', 'interpretation', 2,
            'One of two blood culture sets grows a common skin organism; the patient is well and improving. What is the most likely explanation?',
            [
              'Contamination of that set during collection',
              'Overwhelming sepsis',
              'Antibiotic resistance',
              'A failed molecular test',
            ],
            0,
            'A skin organism in only one of two sets often reflects contamination during collection. Careful asepsis reduces this, and results are interpreted with the patient\'s condition.',
            ['lab.blood-culture', 'proc.aseptic-technique'], [MICRO]),
          check(`${ASSESS}.microbiology-tests`, 2, 'Microbiology tests', 'recall', 1,
            'What does an antibody (serology) test detect?',
            [
              'The organism\'s genetic material',
              'Live organisms growing in a bottle',
              'The patient\'s immune response to the organism',
              'A toxin released by the organism',
            ],
            2,
            'Serology measures antibodies made by the patient. Genetic material is detected by molecular tests and growing organisms by culture.',
            ['lab.antigen-antibody-tests', 'phys.antibody-response'], [MICRO]),
          check(`${ASSESS}.microbiology-tests`, 3, 'Microbiology tests', 'safety', 2,
            'A patient in suspected septic shock is waiting for a phlebotomist who will not arrive for an hour to draw blood cultures. What is best?',
            [
              'Wait for cultures before giving any antibiotic',
              'Skip antibiotics until cultures result',
              'Give an antipyretic only',
              'Do not delay antibiotics; obtain cultures as soon as possible by whoever is trained',
            ],
            3,
            'Cultures before antibiotics are preferred only when they do not cause a meaningful delay. In septic shock, delaying antibiotics is harmful.',
            ['lab.blood-culture', 'proc.sepsis-bundle', 'cond.septic-shock'], [SSC]),
        ],
        summary: [
          'Take two sets of blood cultures with careful asepsis, ideally before antibiotics, but never delay antibiotics in shock.',
          'Antigen tests find the microbe, antibody tests the response, molecular tests its genes; each has blind spots.',
          'Interpret every result alongside how likely the disease was and how the patient looks.',
        ],
      },

      // 6 ─ recognising the immunocompromised patient
      {
        id: `${ASSESS}.immunocompromised-patient`,
        title: 'Recognising the immunocompromised patient',
        objectives: [
          'Match each type of immune defect to the infections it typically allows.',
          'Explain why signs of infection may be muted in weakened immunity.',
          'Describe the first safe actions when such a patient becomes unwell.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Who is immunocompromised?',
            body: [
              'Primary causes are inborn errors of immunity, usually found in childhood but sometimes in adults ([[cond.primary-immunodeficiency|primary immunodeficiency]]).',
              'Secondary causes are far more common: chemotherapy, steroids and other [[drug.immunosuppressants|immunosuppressants]], [[drug.monoclonal-antibodies|biologic therapies]], transplant, [[cond.hiv|HIV]], blood cancers such as [[cond.chronic-leukemia|chronic leukemia]] and [[cond.multiple-myeloma|myeloma]], diabetes, kidney failure, malnutrition and older age ([[cond.secondary-immunodeficiency|secondary immunodeficiency]]).',
              'Absence of the spleen is a specific defect with its own risks ([[cond.asplenia|asplenia]]).',
            ],
          },
          {
            title: 'The defect predicts the bug',
            body: [
              'Low neutrophils (after chemotherapy): bacteria, including gut organisms, and later fungi ([[cond.febrile-neutropenia|febrile neutropenia]]).',
              'Weak T cells (HIV, transplant drugs, long-term steroids): viruses, fungi such as Pneumocystis, and organisms such as tuberculosis ([[find.opportunistic-infections|opportunistic infections]]).',
              'Low antibodies or complement, or no spleen: repeated chest and sinus infections and severe infection with encapsulated bacteria ([[find.recurrent-infections|recurrent infections]]).',
            ],
          },
          {
            title: 'Muted signs, fast decline',
            body: [
              'With few neutrophils there may be little pus, redness or sputum, and chest X-ray changes may lag. Steroids blunt fever and abdominal tenderness.',
              'A patient can look well and deteriorate within hours. Fever, or a low temperature, may be the only early sign.',
              'Ask, do not assume: patients often carry an alert card or know their treatment plan.',
            ],
          },
          {
            title: 'First safe actions',
            body: [
              'Escalate early and assess promptly; febrile neutropenia and fever without a spleen are treated as emergencies, with antibiotics given quickly per local protocol.',
              'Take cultures and bloods, including a [[panel.cbc|complete blood count]] with neutrophil count, without delaying antibiotics in a sick patient.',
              'Protect the patient from others\' infections with [[proc.hand-hygiene|hand hygiene]] and, where policy requires, protective [[proc.isolation-precautions|isolation precautions]]. Involve the specialist team (oncology, transplant, HIV) early.',
            ],
          },
        ],
        activity: {
          id: 'tool.immune-response-timeline',
          prompt:
            'Compare the neutropenia, T-cell deficiency and absent-spleen scenarios with first exposure. For each, note which trace is missing or delayed and which kind of organism that would favor.',
        },
        checks: [
          check(`${ASSESS}.immunocompromised-patient`, 1, 'Immunocompromise', 'interpretation', 2,
            'A kidney transplant recipient on long-term immunosuppression develops breathlessness and a dry cough. Which group of infections should be added to the usual list?',
            [
              'Only common bacterial pneumonias',
              'Opportunistic infections such as Pneumocystis and viruses, because T-cell defenses are weakened',
              'Allergic reactions only',
              'Infections caused only by encapsulated bacteria',
            ],
            1,
            'Transplant drugs mainly suppress T cells, which favors viruses, fungi and other opportunistic organisms. Common bacteria remain possible as well.',
            ['find.opportunistic-infections', 'drug.immunosuppressants', 'cond.secondary-immunodeficiency'], [JANEWAY, IUIS]),
          check(`${ASSESS}.immunocompromised-patient`, 2, 'Immunocompromise', 'safety', 2,
            'A patient eight days after chemotherapy has a temperature of 38.4 °C but says she feels fine. What is the safest response?',
            [
              'Advise rest and fluids at home',
              'Recheck the temperature tomorrow',
              'Wait for the blood count before deciding anything',
              'Treat as possible febrile neutropenia and arrange urgent assessment',
            ],
            3,
            'Neutropenic patients may look well before rapid deterioration, so fever after chemotherapy needs urgent assessment and antibiotics without waiting for the count.',
            ['cond.febrile-neutropenia', 'find.fever'], [FN]),
          check(`${ASSESS}.immunocompromised-patient`, 3, 'Immunocompromise', 'recall', 1,
            'Which immune defect most typically leads to repeated chest and sinus infections with encapsulated bacteria?',
            [
              'Low antibody levels',
              'Low natural killer cells',
              'High eosinophils',
              'High IgE',
            ],
            0,
            'Antibodies coat encapsulated bacteria so they can be cleared; without them, repeated sinopulmonary infections are typical.',
            ['cond.primary-immunodeficiency', 'lab.immunoglobulins', 'find.recurrent-infections'], [IUIS, JANEWAY]),
        ],
        summary: [
          'Secondary immunocompromise (drugs, transplant, HIV, cancer, no spleen) is common; ask about it every time.',
          'The type of defect predicts the type of infection.',
          'Signs may be muted; escalate early and do not let investigations delay treatment.',
        ],
      },
    ],
  },

  // ─── Course 3: Common infections and immune conditions ────────────────────
  {
    id: COMMON,
    system: 'lymphatic-immune',
    title: 'Common infections and immune conditions',
    summary:
      'Meet the infections and immune conditions most learners will see: respiratory viruses, glandular fever, allergy, HIV, autoimmune and granulomatous disease, and lymphedema, each linked back to the immunology behind it.',
    audience:
      'Learners with some clinical contact (EMT, nursing and medical students onward). Assumes the foundations course; the assessment course helps.',
    level: 'core',
    prerequisites: [FOUND, ASSESS],
    sources: [OPENSTAX, MICRO, JANEWAY, FLU, HIV, DRUG_ALLERGY, ANAPHYLAXIS, SLE, VASCULITIS, SARCOID, LYMPHEDEMA, STEWARDSHIP],
    review: 'draft',
    lessons: [
      // 1 ─ viral illness
      {
        id: `${COMMON}.influenza-covid-viral-illness`,
        title: 'Influenza, COVID-19 and other viral illness',
        objectives: [
          'Describe how respiratory viruses spread and typically present.',
          'Identify patients at higher risk of severe illness and the warning signs of complications.',
          'Explain why antibiotics do not treat viral infection and where antivirals and vaccines fit.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'How they spread and present',
            body: [
              'Respiratory viruses spread through droplets and smaller airborne particles from coughs, talking and breathing, and through contaminated hands and surfaces.',
              '[[cond.influenza|Influenza]] classically starts suddenly with fever, muscle aches, headache, tiredness and a dry cough.',
              '[[cond.covid-19|COVID-19]] ranges from no symptoms to severe pneumonia; loss of smell or taste was a distinctive feature of earlier variants.',
              'Many other viruses cause colds and flu-like illness; for most healthy adults the illness is self-limited.',
            ],
          },
          {
            title: 'Who gets seriously ill, and how',
            body: [
              'Higher risk groups include older adults, pregnancy, young children, chronic heart, lung, kidney or liver disease, diabetes, obesity and weakened immunity ([[cond.secondary-immunodeficiency|secondary immunodeficiency]]).',
              'Complications include viral or secondary bacterial [[cond.pneumonia|pneumonia]], worsening of [[cond.asthma|asthma]] or [[cond.copd|COPD]], [[cond.ards|acute respiratory distress syndrome]], heart inflammation and [[cond.sepsis|sepsis]].',
              'Warning signs: breathlessness at rest, low oxygen saturation, chest pain, confusion, dehydration, or improvement followed by a new fever and worse cough.',
            ],
          },
          {
            title: 'Testing and treatment',
            body: [
              'Antigen and [[lab.molecular-tests|molecular tests]] on nose or throat swabs confirm the virus when the result will change care or infection control.',
              'Antibiotics do not kill viruses. Giving them for a simple viral illness adds side effects and resistance without benefit ([[proc.antimicrobial-stewardship|stewardship]]).',
              'Antiviral drugs exist for influenza and COVID-19 and are mainly offered to people at higher risk or with severe illness, ideally early; choice and timing follow current guidance.',
              'Supportive care, oxygen when saturation is low and treatment of complications are the core of hospital management.',
            ],
          },
          {
            title: 'Prevention',
            body: [
              'Vaccines against influenza and COVID-19 reduce severe illness; influenza vaccines are updated each season because the virus changes its surface ([[drug.vaccines|vaccines]]).',
              'In health care, [[proc.isolation-precautions|transmission-based precautions]], [[dev.personal-protective-equipment|protective equipment]] and [[proc.hand-hygiene|hand hygiene]] protect other patients and staff.',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.influenza-covid-viral-illness`, 1, 'Viral illness', 'interpretation', 2,
            'A patient with influenza improves for three days, then develops a new high fever and a productive cough. What should be suspected?',
            [
              'Normal recovery from influenza',
              'A secondary bacterial pneumonia',
              'An allergic reaction to the virus',
              'Lymphedema',
            ],
            1,
            'A relapse of fever with a worse, productive cough after initial improvement suggests secondary bacterial pneumonia, which needs assessment.',
            ['cond.influenza', 'cond.pneumonia'], [FLU]),
          check(`${COMMON}.influenza-covid-viral-illness`, 2, 'Viral illness', 'recall', 1,
            'Why are antibiotics not given for an uncomplicated viral cold?',
            [
              'They are too expensive',
              'They make the virus multiply faster',
              'They only work against fungi',
              'They do not act on viruses and add side effects and resistance without benefit',
            ],
            3,
            'Antibiotics target bacterial structures and processes that viruses lack. Unnecessary use drives resistance and causes harm.',
            ['proc.antimicrobial-stewardship', 'phys.antimicrobial-resistance'], [STEWARDSHIP]),
          check(`${COMMON}.influenza-covid-viral-illness`, 3, 'Viral illness', 'recall', 1,
            'Why is the influenza vaccine updated each season?',
            [
              'The influenza virus changes its surface proteins, so earlier memory may no longer fit',
              'Vaccine memory always disappears after one year in everyone',
              'The previous vaccine becomes toxic',
              'Influenza is caused by a bacterium',
            ],
            0,
            'Influenza surface proteins drift over time, so the vaccine is matched to the strains expected to circulate.',
            ['cond.influenza', 'drug.vaccines', 'phys.immune-memory'], [FLU, JANEWAY]),
        ],
        summary: [
          'Respiratory viruses spread by droplets, airborne particles and hands; most healthy adults recover.',
          'Know the high-risk groups and warning signs of pneumonia and sepsis.',
          'Antibiotics do not treat viruses; antivirals and vaccines target those at higher risk.',
        ],
      },

      // 2 ─ glandular fever and swollen glands
      {
        id: `${COMMON}.glandular-fever-swollen-glands`,
        title: 'Glandular fever and swollen glands',
        objectives: [
          'Recognize the typical picture of infectious mononucleosis.',
          'Explain the blood test findings and their limits.',
          'Give safety advice about the spleen and know the wider differential of swollen glands.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'The classic picture',
            body: [
              '[[cond.infectious-mononucleosis|Infectious mononucleosis]] (glandular fever) is most often caused by Epstein–Barr virus and is common in teenagers and young adults.',
              'Typical features are fever, a sore throat with large tonsils, swollen nodes especially at the back of the neck, and marked tiredness that can last weeks.',
              'The spleen is often enlarged ([[find.splenomegaly|splenomegaly]]), and liver tests may be mildly raised.',
            ],
          },
          {
            title: 'Tests and their limits',
            body: [
              'The [[panel.cbc|blood count]] often shows raised lymphocytes with reactive (atypical) forms ([[lab.blood-smear|blood smear]]).',
              'A rapid heterophile antibody test is commonly used but can be negative early in the illness and in young children; specific Epstein–Barr antibody tests help when doubt remains ([[lab.antigen-antibody-tests|antibody tests]]).',
              'A mononucleosis-like illness can also be caused by other viruses and by early [[cond.hiv|HIV infection]], so HIV testing is worth considering when the story fits.',
            ],
          },
          {
            title: 'Safety points',
            body: [
              'An enlarged spleen can rupture, rarely, even with minor trauma. Patients are usually advised to avoid contact sport and heavy lifting for a period set by their clinician ([[cond.splenic-injury|splenic injury]]).',
              'Sudden left upper abdominal or left shoulder-tip pain, faintness or a fast pulse need emergency care.',
              'Severe tonsil swelling can threaten the airway; drooling, inability to swallow or noisy breathing need urgent assessment.',
              'A rash commonly appears if amoxicillin or ampicillin is given during the illness; this is not always a true drug allergy and should be recorded carefully ([[cond.drug-allergy|drug allergy]]).',
            ],
          },
          {
            title: 'Other causes of swollen glands',
            body: [
              'Local infection draining to a node is the commonest cause ([[cond.lymphadenitis|lymphadenitis]]).',
              'Others include [[cond.tuberculosis|tuberculosis]], HIV, [[cond.sarcoidosis|sarcoidosis]], [[cond.systemic-lupus-erythematosus|lupus]], drugs, and cancers such as [[cond.hodgkin-lymphoma|lymphoma]] or spread from a solid tumor.',
              'Nodes that persist, grow, are hard or fixed, or come with night sweats and weight loss need further assessment ([[find.lymphadenopathy|lymphadenopathy]]).',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.glandular-fever-swollen-glands`, 1, 'Glandular fever', 'safety', 2,
            'A 19-year-old recovering from glandular fever wants to play football next weekend. What is the key safety advice?',
            [
              'Sport is encouraged to speed recovery',
              'Only avoid sport if the throat is still sore',
              'Avoid contact sport until a clinician advises it is safe, because an enlarged spleen can rupture',
              'Wear a face mask while playing',
            ],
            2,
            'Splenomegaly is common in infectious mononucleosis, and a blow to the abdomen can rupture the spleen. Return to contact sport is a clinician\'s decision.',
            ['cond.infectious-mononucleosis', 'cond.splenic-injury', 'find.splenomegaly'], [OPENSTAX]),
          check(`${COMMON}.glandular-fever-swollen-glands`, 2, 'Glandular fever', 'interpretation', 2,
            'A teenager has a classic picture of glandular fever on day 3, but the rapid heterophile test is negative. What is the best interpretation?',
            [
              'The test can be negative early; repeat it later or use specific antibody tests if needed',
              'Glandular fever is ruled out',
              'The patient must have lymphoma',
              'The patient needs antibiotics',
            ],
            0,
            'Heterophile antibodies may not have formed yet early in the illness. A negative early test does not exclude the diagnosis.',
            ['cond.infectious-mononucleosis', 'lab.antigen-antibody-tests'], [MICRO]),
          check(`${COMMON}.glandular-fever-swollen-glands`, 3, 'Glandular fever', 'interpretation', 2,
            'Which feature in a patient with swollen neck nodes most strongly suggests a cause other than a simple viral infection?',
            [
              'Nodes that are tender during a cold',
              'Nodes that shrink over two weeks',
              'Small, soft nodes in a child with a sore throat',
              'Hard, painless nodes with night sweats and weight loss',
            ],
            3,
            'Hard, painless nodes with systemic symptoms raise concern for lymphoma or tuberculosis and need further assessment.',
            ['find.lymphadenopathy', 'find.night-sweats', 'cond.hodgkin-lymphoma'], [OPENSTAX]),
        ],
        summary: [
          'Glandular fever: fever, sore throat, neck nodes, tiredness and often an enlarged spleen.',
          'Early heterophile tests can be negative; consider HIV in a mononucleosis-like illness.',
          'Avoid contact sport while the spleen may be enlarged; persistent or hard nodes need review.',
        ],
      },

      // 3 ─ allergy
      {
        id: `${COMMON}.allergy`,
        title: 'Allergic rhinitis, food allergy and drug allergy',
        objectives: [
          'Explain IgE-mediated allergy and how it differs from delayed drug reactions.',
          'Recognize when an allergic reaction has become anaphylaxis.',
          'Describe why accurate allergy labels matter.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'How allergy works',
            body: [
              'In immediate (type I) [[phys.hypersensitivity-reactions|hypersensitivity]], a first exposure leads to IgE antibodies that sit on [[anat.mast-cells-basophils-eosinophils|mast cells]].',
              'On re-exposure, the allergen cross-links the IgE and mast cells release histamine and other mediators within minutes, causing itch, hives, swelling, wheeze and, in severe cases, low blood pressure.',
              'Delayed reactions are different: they are often driven by T cells (type IV), appear hours to days later and include most drug rashes.',
            ],
          },
          {
            title: 'Allergic rhinitis and food allergy',
            body: [
              '[[cond.allergic-rhinitis|Allergic rhinitis]] causes sneezing, itch, a runny or blocked nose and itchy eyes after exposure to pollen, dust mite, animal dander or mold. It often coexists with [[cond.asthma|asthma]].',
              'Treatment combines avoiding triggers where practical, [[drug.antihistamines|antihistamines]] and nasal corticosteroids.',
              '[[cond.food-allergy|Food allergy]] can cause anything from mouth itch to [[cond.anaphylaxis|anaphylaxis]]. Common triggers include peanut, tree nuts, milk, egg, fish and shellfish.',
              'People at risk of anaphylaxis are usually prescribed an [[dev.epinephrine-autoinjector|epinephrine autoinjector]] and taught when and how to use it.',
            ],
          },
          {
            title: 'Recognizing anaphylaxis',
            body: [
              'Anaphylaxis is a severe, rapid, potentially life-threatening reaction involving the airway, breathing or circulation, usually with skin or gut features, though the skin can be normal.',
              'Intramuscular [[epinephrine]] is the first treatment; antihistamines treat itch and hives but do not treat airway swelling, wheeze or shock and must not delay epinephrine.',
              'Swelling of lips, tongue or throat without hives may be [[cond.angioedema|angioedema]] from other causes, such as ACE inhibitors, which responds poorly to allergy drugs.',
            ],
          },
          {
            title: 'Drug allergy labels',
            body: [
              'Not every reaction is allergy: nausea, diarrhea or a headache are side effects. Recording what happened, when, and how it was treated lets the risk be judged ([[cond.drug-allergy|drug allergy]]).',
              'Many people labeled penicillin-allergic can take it safely after evaluation; [[proc.allergy-testing|allergy testing]] and supervised challenge remove inaccurate labels.',
              'Severe delayed reactions with blistering, skin peeling, mouth sores, fever or organ involvement are emergencies and the drug should not be given again.',
            ],
          },
        ],
        activity: {
          id: 'tool.give-meds',
          prompt:
            'Find intramuscular epinephrine for adult anaphylaxis and note the route and site. Then compare with an antihistamine and list what each does and does not treat.',
        },
        checks: [
          check(`${COMMON}.allergy`, 1, 'Allergy', 'safety', 2,
            'Minutes after eating, a patient has hives, a hoarse voice, wheeze and feels faint. What is the first drug treatment?',
            [
              'An oral antihistamine',
              'A nasal corticosteroid',
              'Intramuscular epinephrine',
              'An antibiotic',
            ],
            2,
            'Airway and breathing involvement with faintness after a food trigger is anaphylaxis; intramuscular epinephrine is first-line. Antihistamines do not treat airway swelling or shock.',
            ['cond.anaphylaxis', 'epinephrine', 'cond.food-allergy'], [ANAPHYLAXIS]),
          check(`${COMMON}.allergy`, 2, 'Allergy', 'recall', 1,
            'Which cell, coated with IgE, releases histamine in an immediate allergic reaction?',
            ['Neutrophil', 'Mast cell', 'Natural killer cell', 'Cytotoxic T cell'],
            1,
            'IgE binds mast cells; cross-linking by allergen triggers immediate release of histamine and other mediators.',
            ['anat.mast-cells-basophils-eosinophils', 'phys.hypersensitivity-reactions'], [JANEWAY]),
          check(`${COMMON}.allergy`, 3, 'Allergy', 'interpretation', 2,
            'A patient says they are "allergic" to an antibiotic because it gave them mild nausea. How is this best recorded?',
            [
              'As a side effect (intolerance) with a description of what happened, not as allergy',
              'As a severe allergy so it is never used again',
              'As anaphylaxis',
              'It should not be recorded',
            ],
            0,
            'Nausea is a common side effect rather than an immune reaction. Accurate labels avoid unnecessary use of less suitable alternatives.',
            ['cond.drug-allergy', 'proc.antimicrobial-stewardship'], [DRUG_ALLERGY]),
        ],
        summary: [
          'Immediate allergy is IgE on mast cells; delayed drug reactions are mostly T-cell driven.',
          'Anaphylaxis is treated first with intramuscular epinephrine; antihistamines do not treat shock or airway swelling.',
          'Record what a reaction actually was; many allergy labels can be safely removed after evaluation.',
        ],
      },

      // 4 ─ HIV
      {
        id: `${COMMON}.hiv-infection`,
        title: 'HIV infection',
        objectives: [
          'Explain how HIV damages the immune system and how it is transmitted.',
          'Describe the stages of untreated infection and the role of testing.',
          'Explain what effective antiretroviral therapy achieves, including prevention.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'The virus and its target',
            body: [
              'HIV is a retrovirus that infects cells carrying the CD4 receptor, mainly helper T cells ([[anat.lymphocytes|lymphocytes]]). Over years, untreated infection depletes them ([[cond.hiv|HIV infection]]).',
              'Because helper T cells coordinate both antibody and cell-mediated responses, their loss weakens the whole adaptive system ([[phys.t-cell-responses|T-cell responses]]).',
              'It is transmitted by sexual contact, blood (shared injecting equipment, needlestick injury) and from parent to child in pregnancy, birth or breastfeeding. It is not spread by everyday contact.',
            ],
          },
          {
            title: 'The course without treatment',
            body: [
              'Acute infection, two to four weeks after exposure, may cause a flu-like or mononucleosis-like illness with fever, rash, sore throat and swollen nodes, or no symptoms.',
              'A long phase without symptoms follows while CD4 counts fall slowly; persistent [[find.lymphadenopathy|lymphadenopathy]] may be present.',
              'Advanced HIV (AIDS) is defined by a CD4 count below 200 cells/µL or an AIDS-defining illness, such as Pneumocystis pneumonia or certain cancers ([[find.opportunistic-infections|opportunistic infections]]).',
            ],
          },
          {
            title: 'Testing',
            body: [
              '[[proc.hiv-testing|HIV testing]] is offered widely, not only to people judged to be at risk, because many infections are found late.',
              'Combined antigen and antibody tests shorten the window period after exposure; a reactive screen is confirmed with further tests ([[lab.antigen-antibody-tests|antigen and antibody tests]]).',
              'Consider testing in anyone with a mononucleosis-like illness, unexplained [[find.lymphopenia|lymphopenia]], recurrent or unusual infections, or another sexually transmitted infection.',
            ],
          },
          {
            title: 'Treatment and prevention',
            body: [
              '[[drug.antiretroviral-therapy|Antiretroviral therapy]] combines drugs that block different steps of the viral life cycle. Taken consistently, it suppresses the virus so CD4 counts recover.',
              'People with a sustained undetectable viral load do not transmit HIV sexually, a principle often summarized as undetectable equals untransmittable.',
              'After a possible exposure, [[proc.post-exposure-prophylaxis|post-exposure prophylaxis]] should start as soon as possible and within 72 hours. Pre-exposure prophylaxis protects people at ongoing risk.',
              'Drug choice, interactions and monitoring belong to specialist care and current guidelines.',
            ],
          },
        ],
        activity: {
          id: 'tool.immune-response-timeline',
          prompt:
            'Run the T-cell deficiency scenario next to first exposure. Note how the antibody response changes when T-cell help is missing, and relate that to why HIV weakens both arms of adaptive immunity.',
        },
        checks: [
          check(`${COMMON}.hiv-infection`, 1, 'HIV', 'recall', 1,
            'Which cells does HIV mainly infect and deplete?',
            ['Neutrophils', 'Red blood cells', 'Platelets', 'Helper T cells carrying CD4'],
            3,
            'HIV enters cells through the CD4 receptor, mainly helper T cells, whose loss weakens adaptive immunity.',
            ['cond.hiv', 'anat.lymphocytes'], [JANEWAY, HIV]),
          check(`${COMMON}.hiv-infection`, 2, 'HIV', 'safety', 2,
            'A health worker sustains a needlestick injury from a patient with HIV. What is the key time-critical action?',
            [
              'Wait for an antibody test in three months before doing anything',
              'Report it at once and be assessed for post-exposure prophylaxis, ideally within hours and no later than 72 hours',
              'Squeeze the wound and take no further action',
              'Start a course of antibiotics',
            ],
            1,
            'Post-exposure prophylaxis works best when started as early as possible and is not recommended after 72 hours. Local occupational health procedures guide the rest.',
            ['proc.post-exposure-prophylaxis', 'cond.hiv'], [HIV]),
          check(`${COMMON}.hiv-infection`, 3, 'HIV', 'interpretation', 2,
            'What does a sustained undetectable viral load on antiretroviral therapy mean?',
            [
              'The person is cured and can stop treatment',
              'The person can no longer make antibodies',
              'The virus is suppressed, the immune system can recover, and HIV is not transmitted sexually',
              'The test failed',
            ],
            2,
            'Suppression allows CD4 recovery and prevents sexual transmission, but HIV persists in reservoirs, so treatment continues.',
            ['drug.antiretroviral-therapy', 'cond.hiv'], [HIV]),
        ],
        summary: [
          'HIV depletes CD4 helper T cells, weakening the whole adaptive system and allowing opportunistic infections.',
          'Test widely; combined antigen-antibody tests shorten the window period.',
          'Effective therapy suppresses the virus, restores immunity and prevents sexual transmission; post-exposure prophylaxis is time-critical.',
        ],
      },

      // 5 ─ lupus, vasculitis, sarcoidosis
      {
        id: `${COMMON}.lupus-vasculitis-sarcoidosis`,
        title: 'Lupus, vasculitis and sarcoidosis',
        objectives: [
          'Explain how a loss of tolerance or abnormal inflammation can affect many organs at once.',
          'Recognize typical features of lupus, vasculitis and sarcoidosis.',
          'Interpret a positive autoantibody test in context and recognize infection risk on treatment.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'When the immune system turns on the body',
            body: [
              'Autoimmunity follows a failure of [[phys.immune-tolerance|immune tolerance]]: lymphocytes and antibodies attack the body\'s own molecules.',
              'Antibody bound to antigen forms immune complexes, which can lodge in kidneys, joints, skin and vessels and trigger inflammation (type III [[phys.hypersensitivity-reactions|hypersensitivity]]).',
              'These diseases are multisystem, relapse and remit, and are often diagnosed by combining clinical features with tests rather than by one result.',
            ],
          },
          {
            title: 'Systemic lupus erythematosus',
            body: [
              '[[cond.systemic-lupus-erythematosus|Lupus]] is most common in women of childbearing age. Features include tiredness, fever, joint pain, a facial or light-sensitive rash, mouth ulcers, inflammation of the lining of the lungs or heart, and low blood counts.',
              'Kidney inflammation (lupus nephritis) can be silent; a [[lab.urinalysis|urine test]] for blood and protein is part of routine assessment.',
              'Antinuclear antibodies are positive in nearly all patients but also in many healthy people, so a positive result alone does not make the diagnosis ([[find.positive-autoantibodies|positive autoantibodies]]).',
            ],
          },
          {
            title: 'Vasculitis',
            body: [
              '[[cond.systemic-vasculitis|Vasculitis]] is inflammation of blood vessel walls, classified by the size of vessel involved.',
              'Large vessels: giant cell arteritis in older adults causes new headache, scalp tenderness and jaw pain on chewing, and can cause sudden vision loss, so it is treated urgently; it overlaps with [[cond.polymyalgia-rheumatica|polymyalgia rheumatica]].',
              'Small vessels: some forms, often with antineutrophil cytoplasmic antibodies, can cause coughing blood, kidney failure, a purpuric rash and nerve damage.',
              'Raised [[lab.esr|ESR]] and [[lab.crp|CRP]] are common but not specific.',
            ],
          },
          {
            title: 'Sarcoidosis and treatment risks',
            body: [
              '[[cond.sarcoidosis|Sarcoidosis]] forms clusters of immune cells (granulomas) in many organs, most often the lungs and the nodes at the root of the lungs. It can also affect skin, eyes, heart and nerves.',
              'It is a diagnosis made after other causes of granulomas, such as [[cond.tuberculosis|tuberculosis]] and lymphoma, have been considered.',
              'Many of these conditions are treated with corticosteroids and other [[drug.immunosuppressants|immunosuppressants]] or [[drug.monoclonal-antibodies|biologics]]. That raises infection risk, so new fever in these patients needs careful assessment.',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.lupus-vasculitis-sarcoidosis`, 1, 'Autoimmune disease', 'interpretation', 2,
            'A healthy 30-year-old with no symptoms has a low-level positive antinuclear antibody test on a screening panel. What is the best interpretation?',
            [
              'A positive result alone does not diagnose lupus; many healthy people test positive',
              'Lupus is confirmed',
              'The test must be wrong',
              'Immunosuppressant treatment should start',
            ],
            0,
            'Antinuclear antibodies are sensitive but not specific. Diagnosis rests on clinical features combined with tests.',
            ['find.positive-autoantibodies', 'cond.systemic-lupus-erythematosus'], [SLE]),
          check(`${COMMON}.lupus-vasculitis-sarcoidosis`, 2, 'Autoimmune disease', 'safety', 3,
            'A 74-year-old has a new headache, scalp tenderness and jaw pain on chewing. Why is this urgent?',
            [
              'It is likely a migraine that needs rest',
              'It may be giant cell arteritis, which can cause sudden, permanent vision loss',
              'It suggests sarcoidosis of the skin',
              'It indicates allergic rhinitis',
            ],
            1,
            'These features suggest giant cell arteritis, a large-vessel vasculitis. Urgent assessment and treatment aim to prevent vision loss.',
            ['cond.systemic-vasculitis', 'cond.polymyalgia-rheumatica'], [VASCULITIS]),
          check(`${COMMON}.lupus-vasculitis-sarcoidosis`, 3, 'Autoimmune disease', 'recall', 1,
            'What is the characteristic tissue finding in sarcoidosis?',
            [
              'Immune complexes in the skin',
              'Absent lymph nodes',
              'Pus-filled abscesses',
              'Granulomas: organized clusters of immune cells',
            ],
            3,
            'Sarcoidosis is defined by granulomas, most often in the lungs and hilar nodes; other granulomatous causes such as tuberculosis must be considered.',
            ['cond.sarcoidosis', 'cond.tuberculosis'], [SARCOID]),
        ],
        summary: [
          'Autoimmune and granulomatous diseases affect many organs and are diagnosed from patterns, not one test.',
          'A positive antinuclear antibody alone does not diagnose lupus; check urine for silent kidney disease.',
          'Giant cell arteritis threatens vision; treatment with immunosuppressants raises infection risk.',
        ],
      },

      // 6 ─ lymphedema and swollen nodes
      {
        id: `${COMMON}.lymphedema-swollen-nodes`,
        title: 'Lymphedema and swollen nodes',
        objectives: [
          'Explain how lymphedema develops and how it differs from other causes of limb swelling.',
          'Describe the mainstays of lymphedema care and the infection risk.',
          'Decide which swollen nodes or swollen limbs need urgent assessment.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'Why the limb swells',
            body: [
              '[[cond.lymphedema|Lymphedema]] is swelling caused by fluid and protein that the [[anat.lymphatic-vessels|lymphatic vessels]] cannot carry away ([[phys.lymph-flow|lymph flow]]).',
              'Primary lymphedema comes from lymph vessels that developed abnormally. Secondary lymphedema follows damage: removal of lymph nodes or radiotherapy for cancer (for example [[cond.breast-cancer|breast cancer]]), infection, trauma or, in some parts of the world, parasitic infection.',
              'Over time, trapped protein causes fat deposition and scarring, so early swelling that pits on pressure becomes firm and harder to reverse.',
            ],
          },
          {
            title: 'Telling it apart',
            body: [
              'A newly swollen, painful leg needs [[cond.deep-vein-thrombosis|deep vein thrombosis]] considered first ([[find.unilateral-leg-swelling|unilateral leg swelling]]).',
              'Both legs swelling suggests heart, kidney or liver disease, low albumin or medicines, rather than lymphedema.',
              'Lymphedema often involves the hand or foot, with thickened skin over the toes or fingers that is hard to pinch.',
            ],
          },
          {
            title: 'Care and complications',
            body: [
              'Care rests on skin care, exercise, manual lymphatic drainage and [[proc.lymphedema-compression-therapy|compression therapy]], led by trained therapists; the exact program varies by setting.',
              'Diuretics do not treat lymphedema and are not a substitute for compression.',
              'Affected skin is prone to [[cond.cellulitis|cellulitis]]: a hot, red, painful area, often with fever, needs prompt treatment, and repeated episodes worsen the swelling.',
              'Compression must be checked against arterial disease before use, because tight compression on a poorly perfused limb can cause harm.',
            ],
          },
          {
            title: 'Swollen nodes: a recap',
            body: [
              'Most swollen nodes are reactive to nearby infection ([[cond.lymphadenitis|lymphadenitis]]); red streaks running up a limb from a wound suggest lymphangitis, which can spread quickly and needs prompt care.',
              'Nodes that are hard, fixed, above the collarbone, growing or persisting, or accompanied by fever, night sweats or weight loss need further assessment ([[find.lymphadenopathy|lymphadenopathy]], [[proc.lymph-node-examination|lymph node examination]]).',
            ],
          },
        ],
        checks: [
          check(`${COMMON}.lymphedema-swollen-nodes`, 1, 'Lymphedema', 'decision', 2,
            'A patient with long-standing arm lymphedema after breast cancer treatment develops a hot, red, painful arm and fever. What is most likely and what should happen?',
            [
              'Worsening lymphedema; increase compression and review in a month',
              'An allergic reaction; give an antihistamine',
              'Cellulitis; seek prompt assessment and treatment',
              'Normal post-cancer change; no action needed',
            ],
            2,
            'Lymphedematous skin is prone to cellulitis, which needs prompt treatment. Compression is usually paused while the arm is acutely infected and painful, per clinician advice.',
            ['cond.cellulitis', 'cond.lymphedema'], [LYMPHEDEMA]),
          check(`${COMMON}.lymphedema-swollen-nodes`, 2, 'Lymphedema', 'recall', 1,
            'Which treatment is a mainstay of lymphedema care?',
            [
              'Compression therapy with skin care and exercise',
              'Long-term diuretics',
              'Strict bed rest',
              'Repeated needle drainage of the limb',
            ],
            0,
            'Compression, skin care, exercise and manual lymphatic drainage form the core of care. Diuretics do not remove the protein-rich fluid of lymphedema.',
            ['proc.lymphedema-compression-therapy', 'cond.lymphedema'], [LYMPHEDEMA]),
          check(`${COMMON}.lymphedema-swollen-nodes`, 3, 'Lymphedema', 'safety', 2,
            'A patient has a newly swollen, painful calf on one side for two days. What must be considered first?',
            [
              'Primary lymphedema',
              'Allergic rhinitis',
              'Lymphadenitis of the neck',
              'Deep vein thrombosis',
            ],
            3,
            'Acute one-sided leg swelling with pain needs deep vein thrombosis excluded. Lymphedema usually develops gradually.',
            ['cond.deep-vein-thrombosis', 'find.unilateral-leg-swelling', 'cond.lymphedema'], [OPENSTAX]),
        ],
        summary: [
          'Lymphedema is protein-rich swelling from failed lymph drainage; early care prevents hardening.',
          'Exclude deep vein thrombosis in acute one-sided swelling; diuretics do not treat lymphedema.',
          'Watch for cellulitis and for nodes or streaks that need prompt assessment.',
        ],
      },
    ],
  },
];
